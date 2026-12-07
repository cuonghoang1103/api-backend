/**
 * WDP301 — chương 1 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WDP301) 2026-12-06T21:34.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 1,
  lessons: [
    {
      title: "1.3 — Forming the team & project environment: GitLab, OneDrive, roles & agreement|||1.3 — Lập nhóm & môi trường dự án: GitLab, OneDrive, vai trò & thoả thuận",
      slug: "wdp301-d1-3-lap-nhom-moi-truong",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Bầu trưởng nhóm, lập ma trận RACI, cấu hình GitLab (@fpt.edu.vn) với nhánh main bảo vệ, dựng cây thư mục OneDrive, chốt thoả thuận nhóm và khởi tạo monorepo MERN bằng Git.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 1 · Lesson 1.3 · Initiation (FLM Sessions 1–4 · CLO4 · CQ1.3)</span>
<h2>Set up your team&#39;s digital workshop on Day 1: roles, RACI, GitLab, OneDrive, working agreement, and a clean MERN monorepo</h2>
<p class="lead">Many WDP301 teams run into trouble not in Week 9 because Express or React is too hard, but right from Week 1 when teammates start coding without clear ownership, an unprotected <code>main</code> branch, random document filenames in chat, and zero agreement on what "done" means. In this lesson you will build the exact collaboration environment FPT University&#39;s FLM syllabus requires: a clear Team Leader and RACI matrix, a properly configured private GitLab group with protected <code>main</code> and an Iteration board, a versioned OneDrive folder tree, a signed Team Working Agreement, and a real Git-initialized MERN monorepo verified by live commands.</p>

<div class="callout ok"><strong>Where this lesson fits in the WDP301 syllabus (FLM):</strong> This lesson maps directly to <strong>Sessions 1–4 (INITIATION phase — forming the team and preparing the project environment)</strong> of FPTU syllabus <strong>sylID 12037</strong>. It builds <strong>CLO4</strong> (professional working attitude in a software team) and lays the operational foundation for <strong>CLO1</strong> and <strong>CLO5</strong>, answering Constructive Question <strong>CQ1.3</strong> (<em>"How does your team assign and track tasks?"</em>). If you have not yet picked your capstone topic or reviewed the 6 team roles and Solo Mode schedule, review <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7 (Start here)</a> and verify your local Node/Git installation in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-cong-cu">Lesson 0.4 (Tools &amp; Setup)</a>. For basic Git commands from scratch, see <a href="/courses/git/learn?lessonSlug=git-kd-1-kiem-tra-cai-dat">Git Course KĐ.1</a> and <a href="/courses/git/learn?lessonSlug=git-kd-2-danh-tinh">KĐ.2</a>; here we focus on running a real WDP301 team environment.</div>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d1-3-lap-nhom-moi-truong-a1.webp" alt="Five software engineering students connected around a unified project workspace combining a protected Git repository, a Kanban issue board, and an organized cloud document tree"></p>

<h3>1. Electing a Team Leader, clarifying roles, and locking accountability with RACI</h3>
<p>Think of organizing a five-person group trip to Da Lat. If everyone says "yeah, someone will book the homestay", nobody actually clicks Confirm — and you end up sleeping in the lobby. Conversely, if two people both think they are in charge of booking, you end up paying for two homestays and arguing over whose fault it is. Software teams solve this classic failure mode on Day 1 in two steps: electing the right <strong>Team Leader</strong> and writing down a <strong>RACI matrix</strong>.</p>

<p><strong>How to elect the right Team Leader (avoid a common student mistake):</strong> Many student groups automatically push the strongest coder into the Team Leader seat. That often backfires: the strongest coder gets buried in backend architecture and forgets to schedule meetings, chase SRS deadlines, or check whether a quiet teammate is stuck. Instead, elect the teammate who demonstrates four habits:</p>
<ul>
  <li><strong>Reliable follow-through:</strong> Shows up on time, replies predictably, and keeps track of FLM dates (On-going 1/2/3 and Final Presentation).</li>
  <li><strong>Clear, fair communication:</strong> Comfortable asking the lecturer clarifying questions, nudging late teammates politely, and recording facts rather than drama.</li>
  <li><strong>Organized coordination:</strong> Willing to maintain the GitLab Issue Board, Milestones, and OneDrive folders every week.</li>
  <li><strong>Still codes a real vertical slice:</strong> Remember the golden rule from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a> — in WDP301, <em>management never replaces code</em>. The Team Leader still owns a full feature slice (e.g., Auth + Doctor Management) to work toward maximum LOC credit (under FLM, maximum LOC requires <strong>180 rated LOC</strong> per On-going Assessment and <strong>720 rated LOC</strong> at Final; LOC is graded by complexity and quality rather than raw line count — ask your lecturer for your class&#39;s conversion scale) and pass individual Q&amp;A.</li>
</ul>

<p><strong>Locking ownership with a RACI matrix:</strong> In <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a> you met the six project hats (Leader, BA, BE, FE, QA, Doc/Release — also covered in depth in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-0-1-vai-tro">Agile Teamwork Lesson 0.1</a>). Now turn those hats into an unambiguous responsibility grid called <strong>RACI</strong>:</p>
<ul>
  <li><strong>R — Responsible (Does the work):</strong> The person(s) who actually write the document, code the feature, or run the tests.</li>
  <li><strong>A — Accountable (Final owner &amp; approver):</strong> The single person who signs off before submission and answers to the lecturer if this deliverable is missing or broken.</li>
  <li><strong>C — Consulted (Two-way input):</strong> Teammates whose technical or domain feedback must be gathered before finalizing (e.g., BE and FE review the SRS before locking scope).</li>
  <li><strong>I — Informed (One-way update):</strong> Teammates kept up to date after a decision or milestone is completed.</li>
</ul>

<div class="callout warn"><strong>Two Iron Rules of RACI (violate either and confusion is guaranteed):</strong><br>
1. Every row (deliverable) must have <strong>EXACTLY ONE <code>A</code></strong>. Zero <code>A</code>s means nobody checks the deliverable before the deadline; two <code>A</code>s means conflicting approvals and finger-pointing.<br>
2. Every row must have <strong>AT LEAST ONE <code>R</code></strong> (a person can hold <code>A/R</code> when they both do the work and own final sign-off).</div>

<p>Here is a complete RACI matrix pre-filled for our course running sample project, <strong>Clinic Appointment Booking (Group 03 — 5 members)</strong>:</p>

<table>
<thead>
<tr><th>Deliverable / Activity</th><th>Dev A (Leader)</th><th>Dev B (BA)</th><th>Dev C (BE Lead)</th><th>Dev D (FE / QA)</th><th>Dev E (Doc / Release)</th></tr>
</thead>
<tbody>
<tr><td>GitLab setup, Milestones &amp; Protected <code>main</code></td><td><strong>A/R</strong></td><td>I</td><td>C</td><td>I</td><td>I</td></tr>
<tr><td>Requirements gathering &amp; SRS document</td><td>A</td><td><strong>R</strong></td><td>C</td><td>C</td><td>C</td></tr>
<tr><td>SDS (Architecture, MongoDB Schema, API Contract)</td><td>C</td><td>C</td><td><strong>A/R</strong></td><td>C</td><td>I</td></tr>
<tr><td>Shared React UI Kit &amp; Theme setup</td><td>I</td><td>C</td><td>C</td><td><strong>A/R</strong></td><td>I</td></tr>
<tr><td>Test Cases &amp; GitLab Bug Log</td><td>I</td><td>C</td><td>C</td><td><strong>A/R</strong></td><td>C</td></tr>
<tr><td>OneDrive archive, Meeting Minutes &amp; Release Doc</td><td>A</td><td>C</td><td>C</td><td>I</td><td><strong>R</strong></td></tr>
<tr><td>On-time On-going 1/2/3 &amp; Final submission pack</td><td><strong>A/R</strong></td><td>R</td><td>R</td><td>R</td><td>R</td></tr>
</tbody>
</table>

<p><strong>What if you are self-studying WDP301 solo right now?</strong> In Solo Mode, you are both <code>A</code> and <code>R</code> on every row — yet do <em>not</em> skip the structure. Still create the private GitLab repo, protect <code>main</code>, log every task as an Issue in a Milestone, open real Merge Requests to review your own diff, and keep your SRS/SDS/Meeting-Notes inside the exact OneDrive folder tree below. That way, when your real semester or <a href="/academy/courses/ojt202-on-the-job-training">OJT202</a> starts, the workflow is already second nature (pair with <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project: 5 Roles</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — electing the strongest coder as Leader and leaving two people (or nobody) as Accountable (<code>A</code>).</strong> When the strongest coder disappears into complex features, nobody tracks milestones or prepares On-going folders. And when a RACI row says "everyone is responsible for submitting SRS", each student assumes another teammate already uploaded the latest version to OneDrive — until 5 minutes before the 45-minute review starts. Always put ONE name in the <code>A</code> slot for every graded artifact.</p></div>

<h3>2. Setting up GitLab with <code>@fpt.edu.vn</code>: Group, Project, 5 permission roles, and protected <code>main</code></h3>
<p>FPTU&#39;s WDP301 FLM syllabus explicitly mandates using your <code>@fpt.edu.vn</code> account to set up project management on <strong>GitLab</strong> (source code, tasks, issues, milestones) and collaborating there across every phase. While <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Lesson 6.1</a> gave a quick sketch of feature branches, let us configure GitLab properly from scratch so it protects your team for all 60 sessions.</p>

<p><strong>Step-by-step GitLab setup in Sessions 3–4 (done by the Team Leader):</strong></p>
<ol>
  <li><strong>Sign in with your <code>@fpt.edu.vn</code> account</strong> on <code>gitlab.com</code> and verify all 3–5 teammates have also activated their account with <code>@fpt.edu.vn</code> (also verify each student configured <code>git config --global user.name</code> and <code>user.email</code> matching their GitLab email so commits link properly to their profile — see <a href="/courses/git/learn?lessonSlug=git-kd-2-danh-tinh">Git Course KĐ.2</a>).</li>
  <li><strong>Create a GitLab Group</strong> (e.g., <code>wdp301-se18xx-g03</code>) with Visibility Level set to <strong>Private</strong>. Why create a <em>Group</em> instead of putting the project under the Leader&#39;s personal username? Because a Group lets you manage team permissions cleanly in one place, add a second repository later if needed (for instance, a separate React Native mobile app in Iteration 3), and share Group Milestones across repos.</li>
  <li><strong>Create a Project inside that Group</strong> (e.g., <code>clinic-booking</code>), keeping Visibility = <strong>Private</strong>. If you initialize the repository locally first (Section 7 below), uncheck "Initialize repository with a README" on GitLab so your first push succeeds without an unrelated-histories conflict.</li>
  <li><strong>Invite teammates with the right role</strong> under <em>Manage &rarr; Members</em>. Never blindly click <code>Owner</code> or <code>Maintainer</code> for all five students! Understand GitLab&#39;s <strong>5 standard roles</strong> first:</li>
</ol>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Owner (Level 50)</span><span class="lz-v">Full Group/Project control: delete project, manage billing/settings, promote/remove Maintainers. <strong>Assign to:</strong> Team Leader only (creator of the Group).</span></div>
  <div class="lz-layer"><span class="lz-k">Maintainer (Level 40)</span><span class="lz-v">Merge Merge Requests into protected <code>main</code>, configure Protected Branches, Labels, Milestones, and CI/CD. <strong>Assign to:</strong> Team Leader + 1 Backup Tech Lead (e.g., BE Lead) so merges never stall if the Leader is sick.</span></div>
  <div class="lz-layer"><span class="lz-k">Developer (Level 30)</span><span class="lz-v">Clone repo, create feature branches (<code>feat/...</code>), push to non-protected branches, open Merge Requests, manage Issues &amp; Board. <strong>Cannot</strong> push directly to or force-push protected <code>main</code>. <strong>Assign to:</strong> Standard role for all other teammates.</span></div>
  <div class="lz-layer"><span class="lz-k">Reporter (Level 20)</span><span class="lz-v">Read/clone source code, view Issue Boards &amp; Milestones, open and comment on Issues — cannot push code. <strong>Assign to:</strong> Lecturer (if they request read-only visibility into your GitLab progress) or an external reviewer.</span></div>
  <div class="lz-layer"><span class="lz-k">Guest (Level 10)</span><span class="lz-v">Can view public/permitted issues and leave comments, but cannot view or pull Private repository source code by default. <strong>Not suitable</strong> for teammates coding the project.</span></div>
</div>

<p><strong>Locking the <code>main</code> branch (Protected Branch):</strong> Right after your first commit lands on <code>main</code>, open <em>Settings &rarr; Repository &rarr; Protected branches</em> on GitLab and configure <code>main</code> with three rules (the Git concepts behind branch protection are explored deeply in <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git Course Lesson 6.4</a> and <a href="/courses/git/learn?lessonSlug=git-16-1-khoi-tao-repo-nhom">Lesson 16.1</a>):</p>
<ul>
  <li><strong>Allowed to merge:</strong> <code>Maintainers</code> (note: Protected Branch only restricts <em>who</em> can push/merge — it does not automatically block merging without peer approvals; mandatory Merge Request approval rules are a paid GitLab Premium/Ultimate feature, while GitLab Free provides an optional Approve button. Requiring peer review is therefore a <strong>team rule</strong>: the Maintainer manually checks that &ge; 1 teammate has reviewed the MR before clicking Merge).</li>
  <li><strong>Allowed to push and merge:</strong> <code>No one</code> (not even the Team Leader can push straight to <code>main</code> — every change must pass through a Merge Request!).</li>
  <li><strong>Allowed to force push:</strong> <strong>OFF (disabled)</strong> — guarantees nobody can rewrite or wipe team commit history.</li>
</ul>

<p><strong>What-if scenario:</strong> Imagine it is 10 PM Thursday, the night before On-going Assessment 1. A tired teammate fixes a typo directly on their local <code>main</code> and runs <code>git push --force</code>. Without branch protection, four days of teammates&#39; commits vanish from remote <code>main</code> and panic erupts. With <code>main</code> protected, GitLab instantly rejects the direct push and prints a clear error — forcing the teammate to push to a short <code>fix/...</code> branch and open a 1-minute Merge Request instead. (We cover full team Git branching, rebasing, conflict resolution, Merge Request reviews, and CI pipelines in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Lesson 6.2</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — making every teammate an <code>Owner</code> or turning off Protected Branch "to save time in Week 1".</strong> Skipping branch protection feels 30 seconds faster on Day 1 and costs 10 hours in Week 4 when broken code lands straight on <code>main</code>, blocking all teammates from pulling. Even worse, direct pushes leave zero Merge Request review trail — and lecturers can inspect your MR/commit history directly during Q&amp;A.</p></div>

<h3>3. Running work on GitLab: Issues, Labels, Milestones (= Iterations), and the Issue Board</h3>
<p>In FLM, every On-going Assessment and the Final Presentation explicitly grade your <strong>Tasks/Issues Log</strong>, and Constructive Question <strong>CQ1.3</strong> asks: <em>"How do you assign and track tasks in your team?"</em> If your answer is "we message each other on Zalo", you have zero auditable evidence. GitLab gives you four built-in tools that link your task board straight to your code:</p>

<ol>
  <li><strong>Milestones (= Iterations in WDP301):</strong> Go to <em>Plan &rarr; Milestones</em> and create all four WDP301 iterations upfront matching FLM&#39;s session rhythm (Sessions 7–18, 19–30, 31–42, and Final Sessions 43–52) with your class&#39;s real start and due dates. The scope descriptions below are <strong>illustrative suggestions</strong> — finalize the actual deliverables for each iteration with your lecturer in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>:
    <ul>
      <li><code>Iteration 1 (OA1 · Sessions 7–18)</code> — <em>Suggested:</em> Core foundation, SRS/SDS v1, first thin vertical slice (adjust to your lecturer&#39;s plan).</li>
      <li><code>Iteration 2 (OA2 · Sessions 19–30)</code> — <em>Suggested:</em> Auth/roles, core "jewel" business logic, shared UI (adjust to your lecturer&#39;s plan).</li>
      <li><code>Iteration 3 (OA3 · Sessions 31–42)</code> — <em>Suggested:</em> Full integration, tests, bug fixes, optional React Native (adjust to your lecturer&#39;s plan).</li>
      <li><code>Final Iteration (Sessions 43–52)</code> — <em>Suggested:</em> Hardening, deployment, Release Document, final defense rehearsal (adjust to your lecturer&#39;s plan).</li>
    </ul>
  </li>
  <li><strong>Labels (clean 3-axis color tags):</strong> Go to <em>Manage &rarr; Labels</em> and create a small, consistent set of labels (avoid creating 40 random tags nobody uses):
    <ul>
      <li><strong>Type:</strong> <code>type::feat</code> (new feature), <code>type::bug</code> (defect), <code>type::docs</code> (SRS/SDS/README), <code>type::chore</code> (setup/refactor).</li>
      <li><strong>Area:</strong> <code>area::backend</code>, <code>area::frontend</code>, <code>area::mobile</code>, <code>area::db</code>.</li>
      <li><strong>Priority &amp; Workflow Status:</strong> <code>priority::high</code>, <code>priority::medium</code>, <code>priority::low</code>; plus workflow columns <code>status::doing</code>, <code>status::in-review</code>, <code>status::blocked</code>.</li>
    </ul>
  </li>
  <li><strong>Issues (atomic tasks &amp; bugs):</strong> Every piece of work — coding an endpoint, building a screen, fixing a bug, or writing a use case — is one numbered GitLab Issue (e.g., <code>#12</code>) scoped to <strong>0.5–1 day</strong> with an <strong>Assignee</strong>, <strong>Milestone</strong>, <strong>Labels</strong>, and clear <strong>Acceptance Criteria</strong> (how we break requirements into issues is covered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>).</li>
  <li><strong>Issue Board (Kanban view):</strong> Go to <em>Plan &rarr; Issue boards</em>, filter by the active Milestone (<code>Iteration 1 (OA1)</code>), and add columns: <code>Open</code> (Backlog) &rarr; <code>status::doing</code> &rarr; <code>status::in-review</code> &rarr; <code>Closed</code>. In every stand-up meeting, the Team Leader simply shares this one screen — everyone sees instantly who is working on what and which card is stuck in <code>status::blocked</code>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Plan</span><span class="lz-t">Create Issue #12</span><span class="lz-d">Assign 1 owner, tag <code>type::feat</code> + <code>area::backend</code>, attach to <code>Iteration 1 (OA1)</code> Milestone.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Code</span><span class="lz-t">Branch <code>feat/12-...</code></span><span class="lz-d">Drag card to <code>status::doing</code>. Developer branches from updated <code>main</code> and commits referencing <code>#12</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Review</span><span class="lz-t">Open Merge Request</span><span class="lz-d">Drag card to <code>status::in-review</code>. Write <code>Closes #12</code> in MR description; peer reviews code and test proof.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Done</span><span class="lz-t">Merge to <code>main</code></span><span class="lz-d">Maintainer merges approved MR into protected <code>main</code>. GitLab automatically moves Issue #12 to <code>Closed</code>.</span></div>
</div>

<p><strong>Pro tip — add a GitLab Issue Template right inside your repo:</strong> Create a file at <code>.gitlab/issue_templates/feature.md</code> in your repository. Whenever any teammate clicks <em>New issue</em> on GitLab, they can pick the <code>feature</code> template and get a structured checklist automatically:</p>

<pre><code class="language-text">## Goal (User Story)
As a &lt;actor&gt;, I want &lt;action&gt;, so that &lt;benefit&gt;.

## Acceptance Criteria
- [ ] Happy path works as specified in SRS
- [ ] Invalid input / unauthorized access returns unified error format
- [ ] Automated or manual test proof attached to Merge Request

## Traceability
- SRS Use Case: UC-xx
- Milestone: Iteration 1 (OA1)</code></pre>

<div class="note-ct"><strong>Real-world parallel on cuongthai.com:</strong> The exact workflow above — Milestone (Sprint), numbered Issues, Kanban Board columns, and linking code merges back to cards — is how <strong>CT Work</strong> (the built-in Jira-style board on <code>cuongthai.com</code>) tracks real development work. If you want to practice running a full board end-to-end, see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">Agile Teamwork Lesson 2.4 (Operating on CT Work)</a>.</div>

<h3>4. Organizing OneDrive documents: folder tree, version naming, and "one place for each thing"</h3>
<p>Students frequently ask: <em>"We already have GitLab — why does FLM also require OneDrive for documents?"</em> Think about the difference between a <strong>code workshop</strong> and a <strong>filing cabinet</strong>. Git is engineered to track line-by-line diffs of plain-text source files (<code>.js</code>, <code>.jsx</code>, <code>.json</code>, <code>.md</code>). Binary Office files (<code>.docx</code>, <code>.xlsx</code>, <code>.pptx</code>) cannot be merged line by line in Git, bloat repository history rapidly, and force teammates to edit sequentially instead of simultaneously. OneDrive (using your <code>@fpt.edu.vn</code> Microsoft 365 account) lets five teammates co-edit Word/Excel files live, preserves built-in Version History, and lets you hand your lecturer one permanent read-only folder link for every assessment.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GitLab (Code, Tasks &amp; Review)</div><div class="lz-nsub">Source code (<code>client/</code>, <code>server/</code>), Issues, Labels, Milestones, Issue Board, Merge Requests, CI checks, and Markdown engineering notes (<code>README.md</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">OneDrive (Graded Docs &amp; Archive)</div><div class="lz-nsub">Official FU Word/Excel templates: SRS, SDS, Meeting Minutes, Test Case sheets, exported Tasks/Issues Logs, Release Documents, and Final Presentation slides/demo backup video.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Team Chat — Zalo / Discord / Teams (Fast Sync Only)</div><div class="lz-nsub">Quick questions, meeting reminders, and "I am blocked on #14" pings. <strong>Rule:</strong> Never store final requirements, task assignments, or submission files only in chat!</div></div></div>
</div>

<p><strong>Standard OneDrive folder tree for WDP301 (copy this exact layout for your group):</strong></p>
<pre><code class="language-text">WDP301_SE18xx_G03_ClinicBooking/
├── 00_Initiation/
│   ├── G03_ProjectCharter_v1.0_20261208.docx
│   └── G03_WorkingAgreement_RACI_v1.0_20261208.docx
├── 01_SRS/
│   ├── G03_SRS_v1.0_20261215.docx          &lt;-- Current latest version at folder root
│   └── Archive/                            &lt;-- Move older versions here, never delete
│       └── G03_SRS_v0.2_20261212.docx
├── 02_SDS/
│   ├── G03_SDS_v1.0_20261218.docx
│   ├── G03_API_Contract_v1.0_20261218.xlsx
│   └── Archive/
├── 03_Meeting_Minutes/
│   ├── G03_MeetingMinutes_20261208.docx
│   └── G03_MeetingMinutes_20261211.docx
├── 04_Testing_And_Logs/
│   ├── G03_TestCases_Iter1_v1.0_20261222.xlsx
│   └── G03_TasksIssuesLog_OA1_20261224.xlsx
└── 05_Releases/
    ├── Iteration1_OA1/                     &lt;-- Frozen snapshot submitted for OA1
    ├── Iteration2_OA2/
    ├── Iteration3_OA3/
    └── Final_Release/                      &lt;-- Release Doc, Final SRS/SDS, Slides, Backup Demo Video</code></pre>

<p><strong>File naming &amp; versioning rules (goodbye <code>SRS_final_final_REAL_v2.docx</code>):</strong> Every team file follows one clean pattern: <code>[Group]_[DocumentName]_v[Major].[Minor]_[YYYYMMDD].[ext]</code> (ASCII letters, underscores, no Vietnamese accents or spaces so links never break across Windows/macOS). Notice why dates use <code>YYYYMMDD</code>: alphabetical sorting in OneDrive automatically sorts chronologically from oldest to newest!</p>

<table>
<thead>
<tr><th>Version pattern</th><th>Meaning</th><th>Example</th><th>When to bump</th></tr>
</thead>
<tbody>
<tr><td><code>v0.1</code>, <code>v0.2</code>…</td><td>Internal draft in progress</td><td><code>G03_SRS_v0.2_20261212.docx</code></td><td>Before lecturer review; teammates are still filling sections</td></tr>
<tr><td><code>v1.0</code></td><td>Frozen baseline for On-going 1</td><td><code>G03_SRS_v1.0_20261215.docx</code></td><td>Ready for OA1 submission; copy a frozen snapshot into <code>05_Releases/Iteration1_OA1/</code></td></tr>
<tr><td><code>v1.1</code>, <code>v1.2</code></td><td>Minor fixes / clarifications</td><td><code>G03_SRS_v1.1_20261220.docx</code></td><td>Fixing typos or clarifying business rules after lecturer feedback</td></tr>
<tr><td><code>v2.0</code>, <code>v3.0</code></td><td>Major iteration expansion</td><td><code>G03_SRS_v2.0_20270110.docx</code></td><td>Adding Iteration 2 / Iteration 3 screens and use cases</td></tr>
</tbody>
</table>

<p>Inside page 2 of every SRS, SDS, and Release Document, keep a small <strong>Change Log (Revision History)</strong> table recording <em>Version | Date | Author | Summary of changes</em>. Note that FPTU distributes its own official Word/Excel templates in <em>Guides &amp; Templates</em> — ask your lecturer for those templates in Week 1 and store them right inside this folder tree (we dive deep into writing SRS in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a>, SDS in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>, and Release Document in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-2-trien-khai-release">Lesson 7.2</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — exchanging Word files over Zalo chat, or sharing OneDrive with "Anyone with the link can edit".</strong> Files sent in chat expire, split into conflicting copies across laptops, and lose lecturer feedback. Meanwhile, setting OneDrive to "Anyone with the link can edit" lets an accidental click from outside your team wipe or overwrite your SRS hours before On-going Assessment. Always restrict OneDrive edit rights to your 3–5 <code>@fpt.edu.vn</code> teammates and grant <strong>Can view</strong> to your lecturer.</p></div>

<h3>5. The Team Working Agreement: meetings, chat rules, Definition of Done, and handling inactive teammates</h3>
<p>Think of a <strong>Team Working Agreement</strong> like a roommate contract signed on the day you move into an apartment. On Day 1, everyone is polite and excited — nobody wants to imagine conflict. Yet by Week 5, when exams pile up and one teammate goes silent for four days, having a written agreement everyone already agreed to turns an emotional argument into a calm, objective procedure.</p>

<p>A practical WDP301 Working Agreement fits on one page and locks down four operational rules:</p>
<ol>
  <li><strong>Meeting rhythm &amp; response SLA:</strong> Pick two fixed 15-minute online stand-up slots per week (for example, Tuesday &amp; Thursday 21:00) plus one pre-assessment review rehearsal. Set a reasonable chat reply commitment (e.g., reply within 12 hours outside 23:00–07:00) and require advance notice if someone has an exam or emergency.</li>
  <li><strong>Channel discipline ("Single Source of Truth"):</strong> Chat is for quick pings; <strong>GitLab Issues</strong> are for every task and bug; <strong>OneDrive</strong> is for every graded document and meeting minute. Anything decided only in chat must be copied into the relevant GitLab Issue or Meeting Minute within 24 hours.</li>
  <li><strong>Definition of Done (DoD — shared completion bar):</strong> A teammate cannot say "my feature is done" just because it runs once on their laptop. Every Issue must clear a concrete 6-point checklist (branched from <code>main</code>, tested on happy + sad paths, zero secrets/debug logs, MR with <code>Closes #id</code> + test evidence, reviewed &amp; approved by &ge; 1 peer as a team rule — checked manually by the Maintainer on GitLab Free before merging into protected <code>main</code> — and docs updated if API/DB changed).</li>
  <li><strong>3-step evidence-based escalation for inactive teammates:</strong> Never suffer in silence until the night before Final Presentation, and never attack someone personally in group chat. Follow three calm steps:
    <ul>
      <li><em>Step 1 (24h late or missed stand-up):</em> Leader messages privately to check whether they are stuck technically or facing a personal issue; offer a 30-minute pair session or split the issue smaller.</li>
      <li><em>Step 2 (no commit/update after 48h):</em> Raise transparently in the team meeting, log the missed commitment objectively in <code>03_Meeting_Minutes/</code> on OneDrive, and set one concrete 48-hour micro-deadline.</li>
      <li><em>Step 3 (still silent or zero delivery):</em> Leader notifies the lecturer <strong>at least 1 week before On-going Assessment</strong> with objective evidence (GitLab Issue Board, <code>git shortlog</code>, OneDrive meeting minutes) so the lecturer can intervene fairly. (We go deeper into running sprints, retros, and difficult teammates in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Lesson 6.4</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-5-thanh-vien">Agile Teamwork Lesson 6.5</a>.)</li>
    </ul>
  </li>
</ol>

<p><strong>Ready-to-submit deliverable template (copy straight into OneDrive <code>00_Initiation/</code> and GitLab <code>docs/TEAM_WORKING_AGREEMENT.md</code>):</strong></p>

<pre><code class="language-text"># Team Working Agreement &amp; RACI — WDP301 (Group 03 · Clinic Booking)

## 1. Project Environment
- GitLab Group (@fpt.edu.vn, Private): https://gitlab.com/wdp301-se18xx-g03
- GitLab Project: https://gitlab.com/wdp301-se18xx-g03/clinic-booking
- Protected Branch: main (Merge: Maintainers | Push: No one | Force push: Off)
- OneDrive Folder: WDP301_SE18xx_G03_ClinicBooking/ (Edit: 5 members | View: Lecturer)

## 2. GitLab Roles
- Owner: Dev A (Team Leader)
- Maintainers: Dev A (Leader), Dev C (BE Lead — backup merger)
- Developers: Dev B (BA), Dev D (FE/QA), Dev E (Doc/Release)
- Reporter: Lecturer (read-only progress access if requested)

## 3. Meetings &amp; Communication
- Stand-up: Tue &amp; Thu 21:00 (15 min max — Done / Doing / Blocked)
- Chat SLA: Reply within 12h (quiet hours 23:00–07:00); notify &gt;= 4h before missing a meeting
- Single Source of Truth: Tasks/Bugs -&gt; GitLab Issues | Docs/Minutes -&gt; OneDrive

## 4. Definition of Done (DoD) for Every GitLab Issue
1. Coded on feature branch (feat/&lt;id&gt;-... or fix/&lt;id&gt;-...), never directly on main.
2. Self-tested locally on both happy path and error/sad paths.
3. No .env files, real secrets, node_modules/, or leftover console.log debugging.
4. Merge Request opened with "Closes #&lt;id&gt;", test steps, and screenshot/log proof.
5. Reviewed &amp; approved by &gt;= 1 teammate (team rule: Maintainer checks review before merging on GitLab Free), then merged cleanly into main.
6. SRS / SDS / README updated if API contract, schema, or setup changed.

## 5. Handling Late / Inactive Teammates
- Level 1 (24h late): Private check-in by Leader -&gt; unblock or split task smaller.
- Level 2 (48h still stuck/silent): Document in OneDrive Meeting Minutes + set 48h micro-deadline.
- Level 3 (no delivery): Escalate to Lecturer &gt;= 1 week before On-going with GitLab + Minutes evidence.

## 6. Sign-off
- [x] Dev A (Leader)  [x] Dev B (BA)  [x] Dev C (BE)  [x] Dev D (FE/QA)  [x] Dev E (Doc/Release)</code></pre>

<div class="callout ok"><strong>Checklist — what your lecturer checks at the end of Sessions 1–4:</strong>
<ul>
  <li>Team of 3–5 members formed, Team Leader elected, and every member owns both a process role and a coding slice.</li>
  <li>Private GitLab Group &amp; Project created with <code>@fpt.edu.vn</code> accounts, all members invited with proper roles (<code>Developer</code> / <code>Maintainer</code>), and <code>main</code> protected.</li>
  <li>Four Iteration Milestones, consistent Labels, and an active Issue Board ready to capture Tasks/Issues Logs.</li>
  <li>OneDrive folder tree created with clear version naming and read-only share link ready for the lecturer.</li>
  <li>Initial monorepo pushed to <code>main</code> cleanly — containing <code>README.md</code>, <code>.gitignore</code>, <code>.env.example</code>, <code>client/</code>, and <code>server/</code>, with zero leaked secrets or <code>node_modules/</code>.</li>
</ul>
</div>

<h3>6. Security &amp; attacker&#39;s view on Day 1: what can go wrong before you write a single feature</h3>
<p>Security is not a feature you bolt on in Week 8 — three dangerous failures happen right during Sessions 3–4 if a team sets up its environment carelessly:</p>
<ul>
  <li><strong>Failure 1 — Committing <code>.env</code> secrets to Git:</strong> Automated scanners continuously scrape public repositories looking for <code>MONGODB_URI</code> passwords, <code>JWT_SECRET</code> keys, and third-party API tokens within minutes of a push. Worse, beginners often try to "fix" the mistake by deleting <code>.env</code> in the next commit — <em>that does not erase the secret!</em> Anyone who clones the repository can run <code>git log -p</code> and read the old commit forever. <strong>Defense:</strong> follow <strong>The Twelve-Factor App — Factor III (Config)</strong> (<a href="https://12factor.net/config" target="_blank" rel="noopener">12factor.net/config</a>): keep all secrets strictly in environment variables outside Git, block <code>.env</code> in <code>.gitignore</code> from commit #1, commit only a placeholder <code>.env.example</code>, and if a real credential ever leaks, rotate (revoke and replace) it immediately before scrubbing history (see <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git Course Lesson 8.3</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">WDP301 Lesson 3.2</a>).</li>
  <li><strong>Failure 2 — Violating the Principle of Least Privilege on GitLab:</strong> Giving all five teammates <code>Owner</code> permission and leaving <code>main</code> unprotected creates two hazards: (a) an accidental <code>git push --force</code> destroys teammates&#39; commits, and (b) if one student&#39;s laptop or password is compromised, an attacker with <code>Owner</code> rights can delete the entire GitLab project right before defense week. <strong>Defense:</strong> grant <code>Developer</code> to members, limit <code>Maintainer</code> to 2 people, protect <code>main</code>, and turn on <strong>2FA (Two-Factor Authentication)</strong> on GitLab.</li>
  <li><strong>Failure 3 — Leaving the GitLab Project Public or OneDrive world-editable:</strong> Making your repo Public invites students from other classes to copy your code — putting your team at risk under FLM&#39;s zero-cheating disqualification gate — while an open OneDrive edit link invites accidental or malicious deletion of your SRS/SDS. <strong>Defense:</strong> keep GitLab <strong>Private</strong> and lock OneDrive permissions strictly to your team + lecturer view-only.</li>
</ul>

<h3>7. Bootstrapping a real MERN monorepo with Git (real commands + real output)</h3>
<p>In <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-2-mvc-structure">Lesson 1.2</a>, you saw why a two-folder monorepo (<code>server/</code> for Express + Mongoose, <code>client/</code> for React) keeps a full-stack team sane. Now let us actually <strong>create that repository from scratch using real Git commands</strong> and verify with our own eyes that <code>.gitignore</code> blocks both <code>server/.env</code> and <code>server/node_modules/</code> while still tracking <code>.env.example</code>!</p>

<p><strong>Look closely at three subtle details in <code>.gitignore</code> and <code>.env.example</code></strong> (for a deep dive on <code>.gitignore</code> pattern rules, see <a href="/courses/git/learn?lessonSlug=git-1-5-gitignore">Git Course Lesson 1.5</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-1-readme">Agile Teamwork Lesson 5.1</a> for writing a runnable README):</p>
<ul>
  <li><code>node_modules/</code> (with trailing slash) ignores every <code>node_modules</code> directory at any depth — both <code>server/node_modules/</code> and <code>client/node_modules/</code>.</li>
  <li>The order of these three lines matters: <code>.env</code>, then <code>.env.*</code>, then <code>!.env.example</code>. Because Git evaluates rules top-to-bottom, putting <code>!.env.example</code> <em>after</em> <code>.env.*</code> explicitly un-ignores the safe template while blocking <code>.env</code>, <code>.env.local</code>, and <code>.env.production</code>!</li>
  <li><code>.env.example</code> contains <strong>key names and safe local placeholders only</strong> — never real MongoDB Atlas passwords or production JWT secrets.</li>
</ul>

<p><strong>A. Isolated demo script (<code>01-khoi-tao-monorepo-git.sh</code> — full script &amp; exact output):</strong> Below is the <em>complete</em> script run in an isolated scratch directory using Git 2.51. It creates a temporary folder <code>repo-clinic-booking</code> and passes <code>-c user.name="Dev A"</code> + fixed timestamps <em>only</em> so the demo stays reproducible without touching your global Git identity. <strong>Terminal note:</strong> On Windows, run bash commands in <strong>Git Bash</strong> (installed with Git for Windows) or use macOS/Linux Terminal — commands like <code>mkdir -p</code> and <code>cat &lt;&lt;&#39;EOF&#39;</code> do not work in Windows CMD/PowerShell. Also note that this Day-0 skeleton <strong>cannot run yet</strong> (<code>server/src/server.js</code> does not exist yet and <code>vite</code> is not installed yet — you build the runnable Express backend in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Lesson 2.1</a> and React/Vite frontend in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Lesson 4.1</a>):</p>

<pre><code class="language-bash"><span class="tok-comment">#!/usr/bin/env bash</span>
<span class="tok-comment"># 01-khoi-tao-monorepo-git.sh — Isolated demo bootstrapping a clean MERN monorepo with real Git</span>
set -euo pipefail

BASE_DIR="chay/wdp301-d1-3-lap-nhom-moi-truong"
REPO_DIR="$BASE_DIR/repo-clinic-booking"

rm -rf "$REPO_DIR"
mkdir -p "$REPO_DIR"
cd "$REPO_DIR"

export GIT_AUTHOR_DATE="2026-12-08T09:00:00+0700"
export GIT_COMMITTER_DATE="2026-12-08T09:00:00+0700"

echo "=== 1. Khoi tao repo voi nhanh mac dinh main ==="
git -c init.defaultBranch=main init -q
echo "Git repo san sang (is-inside-work-tree: $(git rev-parse --is-inside-work-tree))"

echo ""
echo "=== 2. Tao cau truc monorepo (client/ server/ docs/ .gitlab/) ==="
mkdir -p server/src/routes server/src/controllers server/src/services server/src/models server/src/middlewares
mkdir -p client/src/pages client/src/components client/src/services
mkdir -p docs .gitlab/issue_templates

cat &lt;&lt;'EOF' &gt; README.md
# Clinic Appointment Booking — WDP301 (Group 03)

Khung monorepo MERN khoi tao Ngay 0 (CHUA cai goi va chua chay duoc; Express o Bai 2.1, React/Vite o Bai 4.1):
- &#96;server/&#96;: Express 5 REST API + Mongoose (MongoDB)
- &#96;client/&#96;: React SPA (Vite + React-Bootstrap)
- &#96;docs/&#96;: Working Agreement, RACI va ghi chu kien truc

## TODO: Huong dan cai dat &amp; chay (cap nhat sau Bai 2.1 va Bai 4.1)
1. Copy &#96;.env.example&#96; thanh &#96;server/.env&#96; va dien bien moi truong local.
2. Sau Bai 2.1 (cai Express &amp; tao &#96;server/src/server.js&#96;): &#96;cd server &amp;&amp; npm install &amp;&amp; npm run dev&#96;
3. Sau Bai 4.1 (khoi tao React/Vite trong &#96;client/&#96;): &#96;cd client &amp;&amp; npm install &amp;&amp; npm run dev&#96;
EOF

cat &lt;&lt;'EOF' &gt; .gitignore
# Dependencies
node_modules/

# Environment secrets (never commit real .env files)
.env
.env.*
!.env.example

# Build outputs &amp; logs
dist/
build/
coverage/
*.log

# OS &amp; editor files
.DS_Store
Thumbs.db
.vscode/*
!.vscode/extensions.json
EOF

cat &lt;&lt;'EOF' &gt; .env.example
# Copy file nay thanh server/.env roi dien gia tri local (KHONG commit file .env)
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/clinic_booking_dev
JWT_SECRET=replace_with_a_long_random_local_secret
CLIENT_ORIGIN=http://localhost:5173
EOF

cat &lt;&lt;'EOF' &gt; server/package.json
{
  "name": "clinic-booking-server",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "node --watch src/server.js",
    "start": "node src/server.js",
    "test": "node --test"
  }
}
EOF

cat &lt;&lt;'EOF' &gt; server/src/app.js
// Express app entry placeholder (chua chay duoc; cai Express va tao server.js o Bai 2.1)
export const serviceName = 'clinic-booking-api';
EOF

cat &lt;&lt;'EOF' &gt; client/package.json
{
  "name": "clinic-booking-client",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  }
}
EOF

cat &lt;&lt;'EOF' &gt; client/src/App.jsx
// React SPA root placeholder (chua chay duoc; cai Vite &amp; React o Bai 4.1)
export default function App() {
  return null;
}
EOF

cat &lt;&lt;'EOF' &gt; docs/TEAM_WORKING_AGREEMENT.md
# Team Working Agreement — WDP301 Group 03
- Stand-up: 21:00 thu Ba &amp; thu Nam (15 phut)
- Kenh: Zalo (hoi nhanh), GitLab Issues (giao viec/bug), OneDrive (SRS/SDS/bien ban)
- Branch main: protected (push: No one, merge: Maintainers); luat nhom: Maintainer chi merge MR sau khi co &gt;= 1 dong doi review
EOF

cat &lt;&lt;'EOF' &gt; .gitlab/issue_templates/feature.md
## Muc tieu (User Story)
As a &lt;actor&gt;, I want &lt;action&gt;, so that &lt;benefit&gt;.

## Tieu chi chap nhan (Acceptance Criteria)
- [ ] Happy path hoat dong dung
- [ ] Validate du lieu sai va tra ma loi thong nhat

## Lien ket
- SRS Use Case: UC-xx
- Milestone: Iteration 1
EOF

<span class="tok-comment"># Create dummy local server/.env and server/node_modules/ to prove .gitignore blocks them</span>
printf "PORT=3000&#92;nMONGODB_URI=mongodb://127.0.0.1:27017/clinic_dev&#92;nJWT_SECRET=dummy_local_only&#92;n" &gt; server/.env
mkdir -p server/node_modules/demo-pkg
printf "module.exports = {};&#92;n" &gt; server/node_modules/demo-pkg/index.js

echo "=== 3. Kiem tra git status --ignored -s (thay !! la da chan an toan) ==="
git status --ignored -s

echo ""
echo "=== 4. Kiem chung quy tac .gitignore nao dang chan server/.env va node_modules ==="
git check-ignore -v server/.env server/node_modules/demo-pkg/index.js

echo ""
echo "=== 5. Commit khoi tao dau tien len main ==="
git add .
git -c user.name="Dev A" -c user.email=dev.a@example.com commit -m "chore: bootstrap MERN monorepo with gitignore and env template"

echo ""
echo "=== 6. Danh sach tep thuc su duoc Git theo doi (sach .env va node_modules) ==="
git ls-files

echo ""
echo "=== 7. Xem tom tat commit dau tien ==="
git log --stat -1</code></pre>

<div class="out">=== 1. Khoi tao repo voi nhanh mac dinh main ===
Git repo san sang (is-inside-work-tree: true)

=== 2. Tao cau truc monorepo (client/ server/ docs/ .gitlab/) ===
=== 3. Kiem tra git status --ignored -s (thay !! la da chan an toan) ===
?? .env.example
?? .gitignore
?? .gitlab/
?? README.md
?? client/
?? docs/
?? server/
!! server/.env
!! server/node_modules/

=== 4. Kiem chung quy tac .gitignore nao dang chan server/.env va node_modules ===
.gitignore:5:.env	server/.env
.gitignore:2:node_modules/	server/node_modules/demo-pkg/index.js

=== 5. Commit khoi tao dau tien len main ===
[main (root-commit) e8f70ed] chore: bootstrap MERN monorepo with gitignore and env template
 9 files changed, 76 insertions(+)
 create mode 100644 .env.example
 create mode 100644 .gitignore
 create mode 100644 .gitlab/issue_templates/feature.md
 create mode 100644 README.md
 create mode 100644 client/package.json
 create mode 100644 client/src/App.jsx
 create mode 100644 docs/TEAM_WORKING_AGREEMENT.md
 create mode 100644 server/package.json
 create mode 100644 server/src/app.js

=== 6. Danh sach tep thuc su duoc Git theo doi (sach .env va node_modules) ===
.env.example
.gitignore
.gitlab/issue_templates/feature.md
README.md
client/package.json
client/src/App.jsx
docs/TEAM_WORKING_AGREEMENT.md
server/package.json
server/src/app.js

=== 7. Xem tom tat commit dau tien ===
commit e8f70ed4c29ac4593c0f8e5304c95bfce39e3011
Author: Dev A &lt;dev.a@example.com&gt;
Date:   Tue Dec 8 09:00:00 2026 +0700

    chore: bootstrap MERN monorepo with gitignore and env template

 .env.example                       |  5 +++++
 .gitignore                         | 19 +++++++++++++++++++
 .gitlab/issue_templates/feature.md | 10 ++++++++++
 README.md                          | 11 +++++++++++
 client/package.json                | 10 ++++++++++
 client/src/App.jsx                 |  4 ++++
 docs/TEAM_WORKING_AGREEMENT.md     |  4 ++++
 server/package.json                | 11 +++++++++++
 server/src/app.js                  |  2 ++
 9 files changed, 76 insertions(+)</div>

<p>Read sections 3, 4, and 6 of that real output closely! <code>!! server/.env</code> and <code>!! server/node_modules/</code> prove Git ignored both dangerous paths automatically — and <code>git check-ignore -v</code> even pinpoints the exact lines (<code>.gitignore:5:.env</code> and <code>.gitignore:2:node_modules/</code>) responsible. Meanwhile, <code>git ls-files</code> confirms <code>.env.example</code> <em>was</em> committed cleanly so teammates know every environment variable required once the backend is built.</p>

<p><strong>B. Commands for your team&#39;s real repository (do NOT copy the demo&#39;s <code>mkdir/cd</code> or fake <code>-c user.*</code>!):</strong> When creating your actual WDP301 repo on your laptop, open <strong>Git Bash</strong> (Windows) or Terminal (macOS/Linux) <em>inside</em> your empty team project folder, omit <code>mkdir repo-clinic-booking &amp;&amp; cd</code> (so you do not nest a repo inside a repo), and omit <code>-c user.name="Dev A" -c user.email=dev.a@example.com</code> so the initial commit uses your real <code>@fpt.edu.vn</code> Git identity from Section 2 (keeping <code>git shortlog</code> and contribution evidence accurate):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run inside your team&#39;s empty project folder (Git Bash on Windows, or macOS/Linux Terminal)</span>
git config --global user.name  "Nguyen Van A"
git config --global user.email "an.nv@fpt.edu.vn"

git -c init.defaultBranch=main init
mkdir -p server/src/routes server/src/controllers server/src/services server/src/models server/src/middlewares
mkdir -p client/src/pages client/src/components client/src/services
mkdir -p docs .gitlab/issue_templates

<span class="tok-comment"># Create README.md, .gitignore, .env.example, package.json files, Working Agreement, and Issue Template</span>
<span class="tok-comment"># Verify .gitignore blocks a dummy server/.env before staging:</span>
git status --ignored -s
git check-ignore -v server/.env

git add .
git commit -m "chore: bootstrap MERN monorepo with gitignore and env template"

<span class="tok-comment"># Link to your empty Private GitLab project and push main</span>
git remote add origin https://gitlab.com/wdp301-se18xx-g03/clinic-booking.git
git push -u origin main</code></pre>

<div class="callout warn"><strong>First-time push authentication on GitLab (avoid <code>Authentication failed</code>!):</strong><br>
<code>gitlab.com</code> does <strong>not</strong> accept your account password (or Google/FPT SSO password) over HTTPS Git pushes. Choose one of two official authentication methods before running <code>git push -u origin main</code>:
<ul>
  <li><strong>Option 1 — Personal Access Token (PAT, fastest over HTTPS):</strong> On GitLab, open <em>Avatar &rarr; Edit profile &rarr; Access tokens &rarr; Add new token</em>. Name it (e.g., <code>wdp301-laptop</code>), pick an expiry date, check scopes <strong><code>write_repository</code></strong> and <code>read_repository</code>, click <em>Create personal access token</em>, and copy it immediately. When <code>git push</code> prompts for Username/Password, enter your GitLab username and paste the <strong>PAT</strong> as the password.</li>
  <li><strong>Option 2 — SSH Key (recommended long-term, no password prompt every push):</strong> Run <code>ssh-keygen -t ed25519 -C "your.name@fpt.edu.vn"</code>, copy the contents of <code>~/.ssh/id_ed25519.pub</code> into GitLab <em>Avatar &rarr; Edit profile &rarr; SSH keys</em>, verify with <code>ssh -T git@gitlab.com</code>, and use the SSH remote URL (<code>git@gitlab.com:wdp301-se18xx-g03/clinic-booking.git</code>).</li>
  <li><strong>Common first-push errors:</strong> (1) <code>HTTP Basic: Access denied</code> / <code>Authentication failed</code> &rarr; you typed your login password instead of a PAT, or forgot scope <code>write_repository</code>; (2) <code>Permission denied (publickey)</code> &rarr; SSH remote URL used without uploading <code>id_ed25519.pub</code> to GitLab; (3) <code>! [rejected] main -&gt; main (fetch first)</code> &rarr; you forgot to uncheck <em>Initialize repository with a README</em> when creating the project on GitLab; (4) <code>You are not allowed to push code to protected branches</code> &rarr; push your initial commit first, then set <code>Allowed to push and merge: No one</code>.</li>
</ul>
</div>

<p><strong>C. Automated Day-0 hygiene &amp; RACI validator (run this Node.js script on your own repo!):</strong> Instead of eyeballing your setup manually, here is a zero-dependency Node.js script (<code>02-kiem-tra-ve-sinh-repo.mjs</code>) that uses <code>git check-ignore -q</code> to verify <code>.gitignore</code> actually blocks <code>server/.env</code> and <code>server/node_modules/</code> (while still tracking <code>.env.example</code>), scans <code>.env.example</code> for both <code>mongodb://</code> and <code>mongodb+srv://</code> credentials, and validates your RACI matrix against the Two Iron Rules:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-kiem-tra-ve-sinh-repo.mjs</span>
<span class="tok-comment">// Automatically audits Day-0 MERN monorepo hygiene and validates a team RACI matrix.</span>

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const repoDir = path.resolve('chay/wdp301-d1-3-lap-nhom-moi-truong/repo-clinic-booking');

const requiredFiles = [
  'README.md',
  '.gitignore',
  '.env.example',
  'server/package.json',
  'client/package.json',
  'docs/TEAM_WORKING_AGREEMENT.md',
  '.gitlab/issue_templates/feature.md',
];

function isGitIgnored(rootDir, relPath) {
  try {
    execFileSync('git', ['check-ignore', '-q', relPath], { cwd: rootDir, stdio: 'ignore' });
    return true;
  } catch (err) {
    if (err.status === 1) return false;
    throw err;
  }
}

function auditRepoHygiene(rootDir) {
  const issues = [];
  const passed = [];

  for (const rel of requiredFiles) {
    const full = path.join(rootDir, rel);
    if (fs.existsSync(full)) {
      passed.push(&#96;OK: co tep &#36;{rel}&#96;);
    } else {
      issues.push(&#96;THIEU: &#36;{rel}&#96;);
    }
  }

  if (fs.existsSync(path.join(rootDir, '.git'))) {
    for (const mustIgnore of ['server/.env', 'server/node_modules/demo-pkg/index.js']) {
      if (isGitIgnored(rootDir, mustIgnore)) {
        passed.push(&#96;OK: git check-ignore xac nhan da chan "&#36;{mustIgnore}"&#96;);
      } else {
        issues.push(&#96;NGUY HIEM: Git KHONG chan "&#36;{mustIgnore}"&#96;);
      }
    }

    if (!isGitIgnored(rootDir, '.env.example')) {
      passed.push('OK: git check-ignore xac nhan ".env.example" van duoc theo doi');
    } else {
      issues.push('LOI: ".env.example" dang bi .gitignore chan nham');
    }
  } else {
    issues.push('THIEU: thu muc chua khoi tao Git (.git)');
  }

  const envExamplePath = path.join(rootDir, '.env.example');
  if (fs.existsSync(envExamplePath)) {
    const text = fs.readFileSync(envExamplePath, 'utf8');
    if (/mongodb(&#92;+srv)?:&#92;/&#92;/[^:&#92;s]+:[^@&#92;s]+@/i.test(text)) {
      issues.push('NGUY HIEM: .env.example co chuoi MongoDB chua user:password that');
    } else {
      passed.push('OK: .env.example khong phat hien user:password trong MONGODB_URI');
    }
  }

  return { passed, issues };
}

function validateRaciMatrix(matrix) {
  const errors = [];
  for (const row of matrix) {
    const values = Object.values(row.roles);
    const aCount = values.filter((v) =&gt; v === 'A' || v === 'A/R').length;
    const rCount = values.filter((v) =&gt; v === 'R' || v === 'A/R').length;

    if (aCount !== 1) {
      errors.push(&#96;[&#36;{row.deliverable}] Phai co DUNG 1 nguoi A (Accountable), hien co &#36;{aCount}&#96;);
    }
    if (rCount &lt; 1) {
      errors.push(&#96;[&#36;{row.deliverable}] Phai co it nhat 1 nguoi R (Responsible), hien co 0&#96;);
    }
  }
  return errors;
}

console.log('=== 1. KIEM TRA VE SINH MONOREPO NGAY 0 ===');
const audit = auditRepoHygiene(repoDir);
for (const line of audit.passed) console.log('  [PASS]', line);
for (const line of audit.issues) console.log('  [FAIL]', line);
console.log(&#96;Ket luan repo: &#36;{audit.issues.length === 0 ? 'DAT CHUAN KHOI TAO' : 'CAN SUA TRUOC KHI PUSH'}&#96;);

console.log('&#92;n=== 2. KIEM TRA MA TRAN RACI NHOM WDP301 ===');
const goodRaci = [
  { deliverable: 'GitLab &amp; Protected main', roles: { Leader: 'A/R', BA: 'I', BE: 'C', FE: 'I', QA: 'I' } },
  { deliverable: 'SRS &amp; Use Cases', roles: { Leader: 'A', BA: 'R', BE: 'C', FE: 'C', QA: 'C' } },
  { deliverable: 'API &amp; DB Schema (SDS)', roles: { Leader: 'C', BA: 'C', BE: 'A/R', FE: 'C', QA: 'I' } },
  { deliverable: 'Test Cases &amp; Bug Log', roles: { Leader: 'I', BA: 'C', BE: 'C', FE: 'C', QA: 'A/R' } },
];

const badRaci = [
  { deliverable: 'Nop ho so On-going 1', roles: { Leader: 'R', BA: 'R', BE: 'I', FE: 'I', QA: 'I' } },
  { deliverable: 'Merge MR vao main', roles: { Leader: 'A', BA: 'I', BE: 'A', FE: 'R', QA: 'I' } },
];

const goodErrors = validateRaciMatrix(goodRaci);
console.log(&#96;Bang RACI chuan (nhom G03): &#36;{goodErrors.length === 0 ? 'HOP LE (0 loi)' : goodErrors.join('; ')}&#96;);

const badErrors = validateRaciMatrix(badRaci);
console.log(&#96;Bang RACI loi (de thu bat bay): phat hien &#36;{badErrors.length} loi:&#96;);
for (const err of badErrors) console.log('  [WARN]', err);</code></pre>

<div class="out">=== 1. KIEM TRA VE SINH MONOREPO NGAY 0 ===
  [PASS] OK: co tep README.md
  [PASS] OK: co tep .gitignore
  [PASS] OK: co tep .env.example
  [PASS] OK: co tep server/package.json
  [PASS] OK: co tep client/package.json
  [PASS] OK: co tep docs/TEAM_WORKING_AGREEMENT.md
  [PASS] OK: co tep .gitlab/issue_templates/feature.md
  [PASS] OK: git check-ignore xac nhan da chan "server/.env"
  [PASS] OK: git check-ignore xac nhan da chan "server/node_modules/demo-pkg/index.js"
  [PASS] OK: git check-ignore xac nhan ".env.example" van duoc theo doi
  [PASS] OK: .env.example khong phat hien user:password trong MONGODB_URI
Ket luan repo: DAT CHUAN KHOI TAO

=== 2. KIEM TRA MA TRAN RACI NHOM WDP301 ===
Bang RACI chuan (nhom G03): HOP LE (0 loi)
Bang RACI loi (de thu bat bay): phat hien 2 loi:
  [WARN] [Nop ho so On-going 1] Phai co DUNG 1 nguoi A (Accountable), hien co 0
  [WARN] [Merge MR vao main] Phai co DUNG 1 nguoi A (Accountable), hien co 2</div>

<h3>🎯 What the lecturer asks</h3>
<p>During Sessions 3–4 (Environment Review) and On-going Assessment 1, lecturers test whether your team truly runs an organized workflow or just created an empty repo five minutes before class. Practice these four questions (centered on FLM <strong>CQ1.3</strong>):</p>
<ol>
  <li><strong>CQ1.3 — "How does your team assign, track, and verify tasks across an iteration?"</strong><br>
    <em>Good answer:</em> "We break features into 0.5–1 day Issues on our private <code>@fpt.edu.vn</code> GitLab project, each with one Assignee, Type/Area/Priority Labels, and the active Iteration Milestone. Every Issue is tracked on our Issue Board (<code>Open &rarr; status::doing &rarr; status::in-review &rarr; Closed</code>), coded on a branch <code>feat/&lt;id&gt;-...</code>, and only closed automatically when its peer-reviewed Merge Request containing <code>Closes #&lt;id&gt;</code> merges into protected <code>main</code>."<br>
    <em>Weak answer:</em> "We discuss in our Zalo group and write down who does which screen in a pinned message."<br>
    <em>Why:</em> Chat messages cannot be audited, produce no Tasks/Issues Log for On-going Assessments, and leave no link between tasks and commits.</li>
  <li><strong>"Why are three teammates set to <code>Developer</code> instead of <code>Maintainer</code> on GitLab, and why is <code>main</code> protected?"</strong><br>
    <em>Good answer:</em> "Following the Principle of Least Privilege, <code>Developer</code> lets every teammate create feature branches, push code, and open Merge Requests without accidentally pushing untested code or force-pushing onto <code>main</code>. We have two <code>Maintainers</code> (Leader + Backup BE Lead) who check that a peer has reviewed each MR before merging, so work stays safe yet never stalls if one person is unavailable."<br>
    <em>Weak answer:</em> "Because the Leader wanted to control everything, or we left everyone as Owner so we wouldn&#39;t get permission errors."<br>
    <em>Why:</em> Branch protection is a safety net for the whole team, not a distrust signal — and having a backup Maintainer shows mature risk planning.</li>
  <li><strong>"Why did you commit <code>.env.example</code> to GitLab while excluding <code>.env</code> and <code>node_modules/</code>?"</strong><br>
    <em>Good answer:</em> "<code>.env</code> holds local database URLs and secrets that must never enter Git history, while <code>node_modules/</code> contains thousands of generated files that belong in <code>package-lock.json</code> + <code>npm install</code>. Committing <code>.env.example</code> documents every required key name safely so any teammate can boot the app in two minutes."<br>
    <em>Weak answer:</em> "I copied a <code>.gitignore</code> from the internet so Git would push faster."<br>
    <em>Why:</em> Lecturers check whether you understand <em>security hygiene</em> and reproducibility, not copy-paste habits.</li>
  <li><strong>"What will your team do if one member stops replying or fails to deliver their assigned issues in Iteration 1?"</strong><br>
    <em>Good answer:</em> "Our signed Working Agreement defines a 3-step ladder: first a private check-in after 24h to see if they are blocked technically; if still silent after 48h, we record the gap in OneDrive Meeting Minutes with a 48h micro-deadline; if unresolved, we report to you at least one week before On-going Assessment with GitLab Issue and commit evidence."<br>
    <em>Weak answer:</em> "We will cover their part ourselves and tell you at the Final Presentation."<br>
    <em>Why:</em> Hiding an inactive member wrecks team workload, creates unfair LOC gaps, and leaves the lecturer unable to intervene on time.</li>
</ol>

<div class="callout warn"><strong>Quick scenario self-check:</strong> Your team creates a private GitLab project for WDP301 and wants to invite your lecturer solely so they can read your source code, browse your Issue Board, and comment on issues — without accidentally pushing commits. Which GitLab role should you assign to the lecturer?<br>
<strong>A.</strong> <code>Guest</code><br>
<strong>B.</strong> <code>Reporter</code><br>
<strong>C.</strong> <code>Developer</code><br>
<strong>D.</strong> <code>Maintainer</code><br>
<strong>Correct answer: B (<code>Reporter</code>).</strong> In a Private GitLab project, <code>Guest</code> cannot view or pull source code by default, while <code>Developer</code> and <code>Maintainer</code> grant write/push permissions. <code>Reporter</code> gives exact read-only code access plus issue/board visibility.</div>

<h3>How software companies do it</h3>
<p>Setting up GitLab, OneDrive, RACI, and a Working Agreement in Sessions 1–4 is not classroom bureaucracy — it mirrors your exact Day-1 onboarding at FPT Software or any modern product company:</p>
<ul>
  <li><strong>Least Privilege &amp; Protected Main by default:</strong> On your first day of OJT, you are typically granted <code>Developer</code> access (rarely <code>Owner</code>), and <code>main</code>/<code>release</code> branches are strictly locked behind mandatory code reviews and automated CI status checks.</li>
  <li><strong>Repository templates &amp; Issue/MR templates:</strong> Real engineering teams maintain starter repos with pre-configured <code>.gitignore</code>, <code>.env.example</code>, <code>README.md</code>, and <code>.gitlab/issue_templates/</code> so every new service starts clean on Day 1.</li>
  <li><strong>Explicit Definition of Done &amp; Single Source of Truth:</strong> Whether the board is Jira, GitLab Boards, or <strong>CT Work</strong> on <code>cuongthai.com</code>, a task is never considered finished because someone said "done" in Slack or Teams — it is done when the ticket links to a merged, tested pull/merge request.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>When applying for <a href="/academy/courses/ojt202-on-the-job-training">OJT202</a> or Junior developer roles, interviewers frequently probe how you collaborate in a team. Below are <strong>4-sentence STAR templates</strong> (<em>Situation &rarr; Task &rarr; Action &rarr; Result</em>) written as hypothetical drafts ("once your team has practiced this workflow...") — after On-going 1–3 and Final, replace every <code>[...]</code> bracket with your team&#39;s real facts and numbers:</p>
<ol>
  <li><strong>"How did your university project team organize Git, tasks, and documentation so 3–5 people didn&#39;t step on each other?"</strong><br>
    <em>Draft STAR template (if your team ran this setup):</em><br>
    <strong>S (Situation):</strong> In our <code>[3–5]</code>-member WDP301 MERN project (<code>[project name]</code>), everyone coded features and edited SRS/SDS documents across 4 iterations.<br>
    <strong>T (Task):</strong> As <code>[your role]</code>, I needed to help set up a workflow so nobody overwrote <code>main</code> or lost document revisions.<br>
    <strong>A (Action):</strong> We created a private <code>@fpt.edu.vn</code> GitLab monorepo with <code>Developer</code>/<code>Maintainer</code> roles, protected <code>main</code>, 4 Iteration Milestones + Kanban Board, and a 6-folder versioned OneDrive tree.<br>
    <strong>R (Result — fill in your real outcome):</strong> <code>[e.g., We merged ___ MRs across ___ iterations with ___ rollbacks to main, and submitted all ___ assessment packs on time.]</code></li>
  <li><strong>"Have you ever dealt with unclear responsibilities or a teammate falling behind?"</strong><br>
    <em>Draft STAR template (if your team used RACI + Working Agreement):</em><br>
    <strong>S (Situation):</strong> During <code>[Iteration X]</code>, <code>[describe a real delay or ownership gap, e.g., an API/SRS task slipped past its planned date]</code>.<br>
    <strong>T (Task):</strong> We needed to clarify ownership and unblock delivery before On-going Assessment without personal conflict.<br>
    <strong>A (Action):</strong> Following our RACI matrix (one <code>A</code> per deliverable) and 3-step Working Agreement, we checked in privately after 24h, paired for 30 minutes to split the task into 48h GitLab sub-issues, and logged the revised commitment in OneDrive Meeting Minutes.<br>
    <strong>R (Result — fill in your real outcome):</strong> <code>[e.g., The teammate closed ___ issues before OA___ / or we reported objectively to the lecturer ___ days early with GitLab evidence so the team stayed on schedule.]</code></li>
  <li><strong>"What goes into your very first commit when starting a new Node.js/React repository?"</strong><br>
    <em>Draft STAR template (if you bootstrapped the repo):</em><br>
    <strong>S (Situation):</strong> On Day 1 of our <code>[3–5]</code>-member MERN capstone (<code>[project name]</code>), teammates needed a clean shared repository baseline to clone.<br>
    <strong>T (Task):</strong> My task was to structure the monorepo and prevent secrets or <code>node_modules/</code> from ever entering Git history.<br>
    <strong>A (Action):</strong> I initialized <code>main</code> with <code>server/</code> + <code>client/</code> folders, a strict <code>.gitignore</code> (<code>node_modules/</code>, <code>.env</code>, <code>.env.*</code>, <code>!.env.example</code>) verified via <code>git check-ignore -v</code>, a placeholder-only <code>.env.example</code>, a <code>README.md</code>, and a GitLab issue template.<br>
    <strong>R (Result — fill in your real outcome):</strong> <code>[e.g., All ___ teammates cloned and configured their local env in ___ minutes, with 0 leaked secrets across ___ commits.]</code></li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Create your real GitLab workspace (<code>@fpt.edu.vn</code>):</strong> Create a <strong>Private</strong> Group (e.g., <code>wdp301-&lt;class&gt;-g&lt;nn&gt;</code>) and a <strong>Private</strong> Project for the capstone topic you chose in Lesson 0.7. Invite teammates with <code>Developer</code> (plus 1 backup <code>Maintainer</code>); if studying solo, create the private project under your own group and still enable every rule below.</li>
  <li><strong>Configure Milestones, Labels &amp; Board:</strong> Create the 4 Milestones (<code>Iteration 1 (OA1)</code> through <code>Final Iteration</code>), create at least 8 core Labels (<code>type::feat</code>, <code>type::bug</code>, <code>type::docs</code>, <code>area::backend</code>, <code>area::frontend</code>, <code>status::doing</code>, <code>status::in-review</code>, <code>status::blocked</code>), and configure your Issue Board columns.</li>
  <li><strong>Bootstrap your monorepo locally with Git:</strong> Following Section 7, initialize <code>main</code>, create <code>README.md</code>, <code>.gitignore</code>, <code>.env.example</code>, <code>server/</code>, <code>client/</code>, <code>docs/TEAM_WORKING_AGREEMENT.md</code>, and <code>.gitlab/issue_templates/feature.md</code>. Create a dummy <code>server/.env</code> and run <code>git status --ignored -s</code> + <code>git check-ignore -v server/.env</code> to verify it is blocked before pushing your first commit to GitLab.</li>
  <li><strong>Protect <code>main</code> on GitLab:</strong> Immediately after the initial push, set <em>Settings &rarr; Repository &rarr; Protected branches &rarr; main</em> to <code>Allowed to merge: Maintainers</code>, <code>Allowed to push and merge: No one</code>, and <code>Allowed to force push: Off</code>.</li>
  <li><strong>Set up OneDrive &amp; run the hygiene script:</strong> Create the 6-folder OneDrive tree (<code>00_Initiation</code> through <code>05_Releases</code>), copy your customized Working Agreement + RACI matrix into <code>00_Initiation/</code>, and run <code>02-kiem-tra-ve-sinh-repo.mjs</code> (pointing <code>repoDir</code> at your own repo) to verify zero hygiene errors and valid RACI rules.</li>
</ol>
<p><strong>Done when:</strong> <code>git ls-files</code> on your pushed repo lists <code>.gitignore</code> and <code>.env.example</code> with zero <code>.env</code> or <code>node_modules/</code> files; <code>main</code> rejects a direct <code>git push</code> on GitLab; <em>Plan &rarr; Milestones</em> lists all 4 Iteration Milestones and your Issue Board filters cleanly by the active Milestone; your OneDrive <code>00_Initiation/</code> holds your versioned Working Agreement + RACI; and <code>02-kiem-tra-ve-sinh-repo.mjs</code> prints <code>DAT CHUAN KHOI TAO</code> and <code>HOP LE (0 loi)</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">RACI Matrix</span><span class="v">Ownership table assigning Responsible (does work), Accountable (single final owner), Consulted (gives input), and Informed (kept updated) per deliverable.</span></div>
  <div class="kv"><span class="k">Protected Branch</span><span class="v">GitLab rule locking <code>main</code> against direct pushes and force-pushes so every change must enter through a Merge Request (and by team rule, a Maintainer checks for peer review before merging).</span></div>
  <div class="kv"><span class="k">Principle of Least Privilege</span><span class="v">Granting each member only the minimum permissions needed (<code>Developer</code> for teammates, <code>Reporter</code> for read-only lecturer access).</span></div>
  <div class="kv"><span class="k">Milestone (GitLab)</span><span class="v">Time-boxed goal grouping Issues and Merge Requests — maps 1-to-1 to WDP301&#39;s four FLM Iterations.</span></div>
  <div class="kv"><span class="k">Issue Board</span><span class="v">Kanban view of GitLab Issues filtered by Milestone and status labels (<code>Open &rarr; doing &rarr; in-review &rarr; Closed</code>).</span></div>
  <div class="kv"><span class="k">Team Working Agreement</span><span class="v">Written Day-1 contract defining meeting cadence, communication SLA, Definition of Done, and 3-step escalation for missed work.</span></div>
  <div class="kv"><span class="k">Monorepo</span><span class="v">Single Git repository housing related sub-projects (<code>client/</code> and <code>server/</code>) with independent <code>package.json</code> files and one shared history.</span></div>
  <div class="kv"><span class="k">.env.example</span><span class="v">Version-controlled template listing required environment variable names with safe placeholders — committed while real <code>.env</code> files stay ignored.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Elect a Team Leader for reliability, fairness, and coordination — not just raw coding speed — and lock accountability with a RACI matrix that has <strong>exactly one <code>A</code></strong> and at least one <code>R</code> per deliverable.</li>
  <li>Build your GitLab workspace under <code>@fpt.edu.vn</code> as a <strong>Private</strong> Group + Project, assign <code>Developer</code> to teammates (with 2 <code>Maintainers</code> for resilience and <code>Reporter</code> if the lecturer wants read-only access), and lock <code>main</code> with Protected Branches.</li>
  <li>Connect <strong>Issues + 3-axis Labels + 4 Iteration Milestones + Issue Board</strong> so every commit and Merge Request builds your graded Tasks/Issues Log automatically (directly answering FLM CQ1.3).</li>
  <li>Keep <strong>one place for each thing</strong>: GitLab for code/issues, OneDrive (with a 6-folder tree and <code>[Group]_[Doc]_vX.Y_YYYYMMDD</code> naming) for SRS/SDS/Minutes/Releases, and Chat strictly for quick syncs.</li>
  <li>Sign a one-page <strong>Team Working Agreement</strong> in Sessions 1–4 covering stand-ups, a 6-point Definition of Done, and a calm 3-step evidence-based escalation ladder for inactive teammates.</li>
  <li>Bootstrap your MERN monorepo cleanly from commit #1: verify with <code>git check-ignore -v</code> and <code>git ls-files</code> that <code>.env</code> and <code>node_modules/</code> are blocked while <code>.env.example</code>, <code>README.md</code>, and issue templates are tracked.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation</span><span class="lc-sub">Reference for Groups, Permissions (Guest to Owner), Protected Branches, Issues, Labels, Milestones, and Issue Boards.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/gitignore" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Git Official Reference — .gitignore Pattern Format</span><span class="lc-sub">Exact rules for directory matching, wildcards, and negation patterns like <code>!.env.example</code> so secrets never enter Git.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Pro Git Book (2nd Edition — Free Official Guide)</span><span class="lc-sub">Comprehensive guide to initializing repositories, inspecting status/history, branching, and collaborating cleanly in teams.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — Factor III: Config</span><span class="lc-sub">Why modern web engineering strictly separates secrets and environment configuration from source code repositories.</span></span>
</a>
<a class="link-card" href="https://www.conventionalcommits.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Conventional Commits 1.0.0 Specification</span><span class="lc-sub">Clean commit message standard (<code>chore:</code>, <code>feat:</code>, <code>fix:</code>, <code>docs:</code>) that keeps your WDP301 Git history readable for teammates and lecturers.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 1 · Bài 1.3 · Khởi tạo (Buổi 1–4 FLM · CLO4 · CQ1.3)</span>
<h2>Dựng "xưởng làm việc số" cho nhóm ngay Ngày 1: vai trò, RACI, GitLab, OneDrive, thoả thuận nhóm và monorepo MERN sạch</h2>
<p class="lead">Nhiều nhóm WDP301 gặp khó không phải ở Tuần 9 vì Express hay React quá khó, mà ngay từ Tuần 1 khi các thành viên lao vào code lúc chưa rõ ai chịu trách nhiệm hạng mục nào, nhánh <code>main</code> (nhánh chính) không được bảo vệ, tài liệu gửi trôi trong nhóm chat và không ai thống nhất thế nào mới tính là "xong việc". Trong bài này, bạn sẽ dựng trọn bộ môi trường cộng tác đúng yêu cầu giáo trình FLM Đại học FPT: bầu Trưởng nhóm và lập <strong>ma trận RACI</strong>, cấu hình <strong>GitLab</strong> riêng tư với nhánh <code>main</code> bảo vệ và bảng công việc theo Iteration, dựng cây thư mục <strong>OneDrive</strong> chuẩn phiên bản, ký <strong>Thoả thuận làm việc nhóm (Team Working Agreement)</strong>, và tự tay khởi tạo một <strong>monorepo</strong> (kho mã đơn chứa cả frontend lẫn backend) MERN thật bằng lệnh Git kiểm chứng được.</p>

<div class="callout ok"><strong>Bài này nằm ở đâu trong giáo trình FLM của WDP301?</strong> Bài học này ứng trực tiếp với <strong>Buổi 1–4 (Pha INITIATION — lập nhóm và chuẩn bị môi trường dự án)</strong> theo syllabus FLM mã <strong>sylID 12037</strong>. Bài rèn <strong>CLO4</strong> (thái độ làm việc chuyên nghiệp trong nhóm phần mềm) và tạo nền vận hành cho <strong>CLO1</strong>, <strong>CLO5</strong>, đồng thời giải đáp trọn vẹn câu hỏi kiến tạo <strong>CQ1.3</strong> (<em>"Nhóm giao và theo dõi task (nhiệm vụ) như thế nào?"</em>). Nếu bạn chưa chọn đề tài xuyên suốt hoặc chưa xem bảng 6 vai trò và lịch tự học một mình, hãy xem lại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7 (Bắt đầu tại đây)</a> và kiểm tra bộ công cụ máy cá nhân ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-cong-cu">Bài 0.4 (Công cụ &amp; cài đặt)</a>. Phần lệnh Git cơ bản từ số 0 đã có ở <a href="/courses/git/learn?lessonSlug=git-kd-1-kiem-tra-cai-dat">Khoá Git bài KĐ.1</a> và <a href="/courses/git/learn?lessonSlug=git-kd-2-danh-tinh">KĐ.2</a>; ở đây ta dồn toàn lực vào cách dựng và vận hành môi trường nhóm WDP301 thật.</div>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d1-3-lap-nhom-moi-truong-a1.webp" alt="Năm sinh viên kỹ thuật phần mềm kết nối quanh không gian làm việc dự án thống nhất gồm kho mã Git có nhánh bảo vệ, bảng quản lý issue kiểu Kanban và cây thư mục tài liệu đám mây gọn gàng"></p>

<h3>1. Bầu trưởng nhóm, chốt vai trò và khoá trách nhiệm bằng ma trận RACI</h3>
<p>Hãy tưởng tượng nhóm 5 đứa rủ nhau đi du lịch Đà Lạt. Nếu ai cũng bảo "ừ để đứa nào đặt phòng homestay nhé", kết quả là không ai bấm nút đặt — tới nơi cả nhóm ngồi ngoài sảnh. Ngược lại, nếu hai người cùng tưởng mình là người quyết định, cả hai đều đặt cọc hai căn khác nhau rồi cãi nhau xem lỗi tại ai. Các đội làm phần mềm tránh cảnh này ngay Ngày 1 bằng hai việc: chọn đúng <strong>Trưởng nhóm (Team Leader)</strong> và viết rõ <strong>ma trận RACI</strong>.</p>

<p><strong>Cách bầu đúng Trưởng nhóm (tránh sai lầm phổ biến của sinh viên):</strong> Nhiều nhóm sinh viên tự động đẩy bạn code giỏi nhất lên làm Trưởng nhóm. Cách này hay phản tác dụng: bạn code giỏi thường cắm đầu vào kiến trúc backend rồi quên đặt lịch họp, quên nhắc hạn nộp SRS (đặc tả yêu cầu phần mềm), và không để ý có thành viên im lặng đang bị kẹt. Thay vào đó, hãy chọn người hội tụ 4 thói quen sau:</p>
<ul>
  <li><strong>Giữ nhịp và đúng hẹn:</strong> Có mặt đúng giờ, phản hồi tin nhắn đều đặn, nắm chắc lịch 3 lần On-going Assessment và Final Presentation (thuyết trình cuối).</li>
  <li><strong>Giao tiếp rõ ràng, công bằng:</strong> Dám hỏi giảng viên để làm rõ yêu cầu, biết nhắc đồng đội trễ hạn một cách lịch sự và ghi nhận dựa trên sự thật thay vì cảm tính.</li>
  <li><strong>Gọn gàng trong điều phối:</strong> Sẵn sàng giữ cho GitLab Issue Board (bảng công việc), Milestone (cột mốc) và cây thư mục OneDrive luôn ngăn nắp mỗi tuần.</li>
  <li><strong>Vẫn trực tiếp code một lát cắt dọc (vertical slice):</strong> Nhớ nguyên tắc vàng từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a> — trong WDP301, <em>vai quản lý không bao giờ thay thế code</em>. Trưởng nhóm vẫn phải sở hữu ít nhất một lát cắt tính năng trọn vẹn (ví dụ: Đăng nhập/Xác thực + Quản lý Bác sĩ) để hướng tới điểm LOC tối đa (theo FLM, để đạt LOC tối đa mỗi sinh viên cần <strong>180 LOC quy đổi</strong> mỗi lần On-going và <strong>720 LOC quy đổi</strong> ở Final; LOC được chấm theo độ phức tạp và chất lượng chứ không phải đếm số dòng thô — hãy hỏi giảng viên bảng quy đổi của lớp) và trả lời vấn đáp Q&amp;A.</li>
</ul>

<p><strong>Khoá trách nhiệm bằng ma trận RACI:</strong> Ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a> bạn đã nắm 6 vai trò trong nhóm (Trưởng nhóm, BA, BE, FE, QA, Doc/Release — muốn đọc sâu hơn về từng vai khi đi làm xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-0-1-vai-tro">Khoá Agile Teamwork bài 0.1</a>). Bây giờ ta biến 6 vai đó thành một bảng phân trách nhiệm không thể chối cãi gọi là <strong>RACI</strong>:</p>
<ul>
  <li><strong>R — Responsible (Người trực tiếp làm):</strong> Người (hoặc những người) xắn tay viết tài liệu, lập trình hoặc chạy kiểm thử cho hạng mục đó.</li>
  <li><strong>A — Accountable (Người chịu trách nhiệm cuối cùng / Người chốt):</strong> ĐÚNG MỘT người kiểm tra lần cuối trước khi nộp và đứng ra giải trình với giảng viên nếu hạng mục bị thiếu hoặc hỏng.</li>
  <li><strong>C — Consulted (Người được hỏi ý kiến):</strong> Các thành viên cần góp ý hai chiều trước khi chốt (ví dụ: dev BE và FE cùng xem SRS trước khi khoá phạm vi).</li>
  <li><strong>I — Informed (Người được thông báo):</strong> Các thành viên được cập nhật một chiều sau khi quyết định hoặc sản phẩm đã xong.</li>
</ul>

<div class="callout warn"><strong>Hai luật thép của RACI (phá một trong hai là chắc chắn rối):</strong><br>
1. Mỗi dòng (mỗi hạng mục) phải có <strong>ĐÚNG 1 chữ <code>A</code></strong>. Không có chữ <code>A</code> nào ⇒ "cha chung không ai khóc", sát hạn không ai kiểm tra bài nộp; có từ 2 chữ <code>A</code> trở lên ⇒ ai cũng tưởng người kia đã duyệt rồi đổ lỗi cho nhau.<br>
2. Mỗi dòng phải có <strong>ÍT NHẤT 1 chữ <code>R</code></strong> (một người có thể giữ <code>A/R</code> khi vừa trực tiếp làm vừa là người chịu trách nhiệm chốt cuối).</div>

<p>Dưới đây là bảng RACI mẫu điền sẵn cho đề tài xuyên suốt của khoá học — <strong>Hệ thống Đặt lịch Phòng khám (Clinic Appointment Booking — Nhóm G03, 5 thành viên)</strong>:</p>

<table>
<thead>
<tr><th>Hạng mục / Công việc (Deliverable)</th><th>Dev A (Leader)</th><th>Dev B (BA)</th><th>Dev C (BE Lead)</th><th>Dev D (FE / QA)</th><th>Dev E (Doc / Release)</th></tr>
</thead>
<tbody>
<tr><td>Cấu hình GitLab, Milestones &amp; Protected <code>main</code></td><td><strong>A/R</strong></td><td>I</td><td>C</td><td>I</td><td>I</td></tr>
<tr><td>Thu thập yêu cầu &amp; viết tài liệu SRS</td><td>A</td><td><strong>R</strong></td><td>C</td><td>C</td><td>C</td></tr>
<tr><td>Thiết kế SDS (Kiến trúc, Schema MongoDB, Hợp đồng API)</td><td>C</td><td>C</td><td><strong>A/R</strong></td><td>C</td><td>I</td></tr>
<tr><td>Dựng bộ UI dùng chung &amp; Theme React</td><td>I</td><td>C</td><td>C</td><td><strong>A/R</strong></td><td>I</td></tr>
<tr><td>Viết Test Cases (ca kiểm thử) &amp; quản lý Bug Log (nhật ký lỗi)</td><td>I</td><td>C</td><td>C</td><td><strong>A/R</strong></td><td>C</td></tr>
<tr><td>Quản lý OneDrive, Biên bản họp &amp; Release Document</td><td>A</td><td>C</td><td>C</td><td>I</td><td><strong>R</strong></td></tr>
<tr><td>Đóng gói &amp; nộp đúng hạn hồ sơ On-going 1/2/3 &amp; Final</td><td><strong>A/R</strong></td><td>R</td><td>R</td><td>R</td><td>R</td></tr>
</tbody>
</table>

<p><strong>Nếu bạn đang tự học WDP301 một mình thì sao?</strong> Ở chế độ tự học (Solo Mode), bạn giữ cả <code>A</code> lẫn <code>R</code> ở mọi dòng — nhưng tuyệt đối <em>đừng</em> bỏ qua cấu trúc! Hãy vẫn tạo kho GitLab riêng tư, khoá nhánh <code>main</code>, mở Issue gắn Milestone cho từng tính năng, tự mở Merge Request (yêu cầu hợp nhất mã) để duyệt diff của chính mình và cất tài liệu SRS/SDS vào đúng cây thư mục OneDrive bên dưới. Làm vậy để tới lúc vào kỳ học thật hoặc đi thực tập <a href="/academy/courses/ojt202-on-the-job-training">OJT202</a>, tay bạn đã quen phản xạ chuyên nghiệp (học kèm khoá <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bầu bạn code giỏi nhất làm Trưởng nhóm rồi bỏ trống khâu điều phối, hoặc để 2 người (hay 0 người) cùng là <code>A</code>.</strong> Khi bạn code giỏi chìm vào tính năng khó, không ai nhắc lịch nộp hồ sơ On-going. Còn khi dòng "Nộp SRS" ghi "cả nhóm cùng lo", ai cũng đinh ninh bạn kia đã tải bản mới nhất lên OneDrive — cho tới đúng 5 phút trước giờ chấm 45 phút mới tá hoả thấy bản cũ rích. Luôn ghi rõ ĐÚNG MỘT tên cho chữ <code>A</code> ở mọi tài liệu được chấm điểm.</p></div>

<h3>2. Dựng GitLab bằng tài khoản <code>@fpt.edu.vn</code>: Group, Project, 5 cấp quyền và khoá nhánh <code>main</code></h3>
<p>Giáo trình FLM của WDP301 yêu cầu rõ: nhóm dùng tài khoản <code>@fpt.edu.vn</code> dựng môi trường quản lý dự án trên <strong>GitLab</strong> (mã nguồn, task, issue, milestone) và mọi thành viên phải cộng tác trên đó ở tất cả các pha. Bài cũ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Bài 6.1</a> đã giới thiệu nhanh nhánh tính năng; bây giờ ta cấu hình GitLab bài bản ngay Buổi 3–4 để bảo vệ nhóm suốt 60 buổi.</p>

<p><strong>Các bước dựng GitLab trong Buổi 3–4 (do Trưởng nhóm thực hiện):</strong></p>
<ol>
  <li><strong>Đăng nhập <code>gitlab.com</code> bằng email <code>@fpt.edu.vn</code></strong> và đảm bảo cả 3–5 thành viên đều đã kích hoạt tài khoản <code>@fpt.edu.vn</code> (đồng thời mỗi người cấu hình <code>git config --global user.name</code> và <code>user.email</code> trùng email GitLab trên máy mình để commit gắn đúng tên — xem <a href="/courses/git/learn?lessonSlug=git-kd-2-danh-tinh">Khoá Git bài KĐ.2</a>).</li>
  <li><strong>Tạo một Group (Nhóm dự án)</strong> trên GitLab (ví dụ: <code>wdp301-se18xx-g03</code>) với chế độ hiển thị (Visibility Level) là <strong>Private (Riêng tư)</strong>. Vì sao nên tạo <em>Group</em> thay vì tạo Project trực tiếp dưới tài khoản cá nhân của Trưởng nhóm? Vì Group giúp quản lý phân quyền cả nhóm tập trung một chỗ, sau này dễ thêm kho thứ hai nếu cần (chẳng hạn app di động React Native ở Iteration 3), và dùng chung Milestone cấp Group.</li>
  <li><strong>Tạo Project (Kho dự án) bên trong Group đó</strong> (ví dụ: <code>clinic-booking</code>), giữ nguyên chế độ <strong>Private</strong>. Nếu bạn khởi tạo kho ở máy local trước rồi mới đẩy lên (Mục 7 bên dưới), hãy <em>bỏ chọn</em> ô "Initialize repository with a README" trên GitLab để lần push đầu tiên trơn tru, không bị xung đột lịch sử.</li>
  <li><strong>Mời thành viên với đúng cấp quyền</strong> trong mục <em>Manage &rarr; Members</em>. Tuyệt đối không tiện tay gán cả 5 người là <code>Owner</code> hay <code>Maintainer</code>! Hãy nắm chắc <strong>5 cấp quyền chuẩn của GitLab</strong>:</li>
</ol>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Owner (Chủ sở hữu · cấp 50)</span><span class="lz-v">Toàn quyền cao nhất cấp Group/Project: xoá dự án, đổi cấu hình bảo mật, nâng/hạ quyền Maintainer. <strong>Gán cho:</strong> Chỉ mình Trưởng nhóm (người tạo Group).</span></div>
  <div class="lz-layer"><span class="lz-k">Maintainer (Người bảo trì · cấp 40)</span><span class="lz-v">Duyệt và merge (hợp nhất) Merge Request vào nhánh <code>main</code> được bảo vệ, cài Protected Branches, Labels, Milestones, CI/CD. <strong>Gán cho:</strong> Trưởng nhóm + 1 Phó nhóm/Tech Lead dự phòng (vd BE Lead) để nếu Trưởng nhóm bận/ốm thì nhóm không bị tắc merge.</span></div>
  <div class="lz-layer"><span class="lz-k">Developer (Lập trình viên · cấp 30)</span><span class="lz-v">Clone (tải bản sao) repo, tạo nhánh tính năng (<code>feat/...</code>), push lên nhánh thường, mở Merge Request, tạo/kéo thẻ Issue. <strong>Không</strong> được push thẳng hay force-push lên nhánh <code>main</code> bảo vệ. <strong>Gán cho:</strong> Quyền chuẩn cho toàn bộ thành viên còn lại.</span></div>
  <div class="lz-layer"><span class="lz-k">Reporter (Người báo cáo · cấp 20)</span><span class="lz-v">Xem và clone mã nguồn, xem Issue Board và Milestone, mở hoặc bình luận Issue — không được đẩy code. <strong>Gán cho:</strong> Giảng viên hướng dẫn (nếu giảng viên yêu cầu xem tiến độ chỉ-đọc) hoặc người kiểm thử ngoài nhóm.</span></div>
  <div class="lz-layer"><span class="lz-k">Guest (Khách · cấp 10)</span><span class="lz-v">Chỉ xem được các Issue được phép và bình luận cơ bản, mặc định không xem/kéo được mã nguồn của kho Private. <strong>Không phù hợp</strong> cho thành viên tham gia lập trình.</span></div>
</div>

<p><strong>Khoá nhánh <code>main</code> (Protected Branch — Nhánh được bảo vệ):</strong> Ngay sau khi commit khởi tạo đầu tiên được đẩy lên <code>main</code>, Trưởng nhóm vào <em>Settings &rarr; Repository &rarr; Protected branches</em> và đặt đúng 3 luật cho nhánh <code>main</code> (muốn hiểu sâu cơ chế bảo vệ nhánh xem thêm <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Khoá Git bài 6.4</a> và <a href="/courses/git/learn?lessonSlug=git-16-1-khoi-tao-repo-nhom">bài 16.1</a>):</p>
<ul>
  <li><strong>Allowed to merge (Được phép hợp nhất):</strong> <code>Maintainers</code> (lưu ý quan trọng: Protected Branch chỉ giới hạn <em>ai</em> được push/merge, chứ không tự động chặn merge khi thiếu người approve; tính năng bắt buộc tối thiểu số lượt approve thuộc gói trả phí Premium/Ultimate, còn gói Free của GitLab chỉ có nút Approve tuỳ chọn. Vì vậy, yêu cầu có đồng đội review là <strong>luật của nhóm</strong> — Maintainer tự kiểm tra đã có &ge; 1 đồng đội review xong rồi mới bấm Merge).</li>
  <li><strong>Allowed to push and merge (Được phép push thẳng):</strong> <code>No one</code> (không ai — kể cả Trưởng nhóm — được đẩy code thẳng lên <code>main</code>; mọi thay đổi đều phải đi qua Merge Request!).</li>
  <li><strong>Allowed to force push (Cho phép ghi đè lịch sử):</strong> <strong>TẮT (OFF)</strong> — chặn đứng nguy cơ xoá nhầm lịch sử commit của cả nhóm.</li>
</ul>

<p><strong>Tình huống giả định "nếu… thì sao":</strong> Thử hình dung 10 giờ tối Thứ Năm, ngay trước sáng hôm sau chấm On-going Assessment 1. Một thành viên buồn ngủ sửa vội lỗi chính tả ngay trên nhánh <code>main</code> ở máy mình rồi gõ nhầm <code>git push --force</code>. Nếu không khoá <code>main</code>, bốn ngày code của cả nhóm bốc hơi khỏi server và cả đội hoảng loạn. Còn khi <code>main</code> đã bật Protected Branch, GitLab lập tức từ chối lệnh đẩy trực tiếp và báo lỗi rõ ràng — buộc bạn ấy tạo nhánh <code>fix/...</code> và mở Merge Request trong 1 phút cho đồng đội kiểm tra. (Kỹ thuật phân nhánh Git, rebase, giải xung đột, quy trình Merge Request và CI pipeline sẽ được học chuyên sâu ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Bài 6.2</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gán cả 5 bạn làm <code>Owner</code> hoặc tắt Protected Branch "cho nhanh ở Tuần 1".</strong> Tắt bảo vệ nhánh giúp bạn tiết kiệm 30 giây hôm nay nhưng sẽ trả giá bằng cả buổi tối ở Tuần 4 khi một commit hỏng nằm thẳng trên <code>main</code> làm đồng đội kéo code về không chạy nổi. Tệ hơn nữa, push thẳng không để lại dấu vết Merge Request và code review — trong khi giảng viên có thể mở lịch sử MR/commit ra hỏi trực tiếp lúc vấn đáp.</p></div>

<h3>3. Quản lý công việc trên GitLab: Issue, Label, Milestone (= Iteration) và Issue Board</h3>
<p>Trong FLM, cả 3 lần On-going Assessment và Final Presentation đều chấm trực tiếp tài liệu <strong>Tasks/Issues Log (Nhật ký công việc/lỗi)</strong>, còn câu hỏi kiến tạo <strong>CQ1.3</strong> hỏi thẳng: <em>"Nhóm bạn giao và theo dõi task như thế nào?"</em> Nếu câu trả lời là "bọn em nhắn tin chia việc trên Zalo", bạn gần như không có bằng chứng gì để chấm điểm. GitLab tích hợp sẵn bốn mảnh ghép nối liền bảng việc với từng dòng code:</p>

<ol>
  <li><strong>Milestone (Cột mốc = Iteration trong WDP301):</strong> Vào <em>Plan &rarr; Milestones</em> và tạo sẵn cả 4 iteration theo nhịp buổi của FLM (Buổi 7–18, 19–30, 31–42 và Final Buổi 43–52) kèm ngày bắt đầu và hạn nộp thật của lớp. Phần nội dung công việc dưới đây chỉ là <strong>gợi ý minh hoạ</strong> — phạm vi cụ thể từng iteration sẽ do giảng viên giao và nhóm chốt ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>:
    <ul>
      <li><code>Iteration 1 (OA1 · Buổi 7–18)</code> — <em>Gợi ý:</em> Khởi tạo nền móng, SRS/SDS bản 1, lát cắt dọc đầu tiên chạy được (điều chỉnh theo kế hoạch giảng viên giao).</li>
      <li><code>Iteration 2 (OA2 · Buổi 19–30)</code> — <em>Gợi ý:</em> Xác thực/phân quyền, tính năng "viên ngọc", giao diện dùng chung (điều chỉnh theo kế hoạch giảng viên giao).</li>
      <li><code>Iteration 3 (OA3 · Buổi 31–42)</code> — <em>Gợi ý:</em> Tích hợp đầy đủ, kiểm thử, sửa lỗi, app React Native nếu có (điều chỉnh theo kế hoạch giảng viên giao).</li>
      <li><code>Final Iteration (Buổi 43–52)</code> — <em>Gợi ý:</em> Hoàn thiện, tối ưu, triển khai (deploy), viết Release Document và diễn tập bảo vệ (điều chỉnh theo kế hoạch giảng viên giao).</li>
    </ul>
  </li>
  <li><strong>Label (Nhãn phân loại gọn 3 trục):</strong> Vào <em>Manage &rarr; Labels</em> tạo bộ nhãn ít nhưng sắc (tránh tạo 40 nhãn linh tinh rồi không ai gắn):
    <ul>
      <li><strong>Loại việc (Type):</strong> <code>type::feat</code> (tính năng mới), <code>type::bug</code> (lỗi), <code>type::docs</code> (SRS/SDS/README), <code>type::chore</code> (cấu hình/dọn mã).</li>
      <li><strong>Khu vực (Area):</strong> <code>area::backend</code>, <code>area::frontend</code>, <code>area::mobile</code>, <code>area::db</code>.</li>
      <li><strong>Ưu tiên &amp; Trạng thái bảng (Priority &amp; Status):</strong> <code>priority::high</code>, <code>priority::medium</code>, <code>priority::low</code>; cộng 3 nhãn kéo cột <code>status::doing</code> (đang làm), <code>status::in-review</code> (chờ duyệt MR), <code>status::blocked</code> (đang bị kẹt).</li>
    </ul>
  </li>
  <li><strong>Issue (Thẻ việc / thẻ lỗi):</strong> Mọi đầu việc — viết 1 API, làm 1 màn hình, sửa 1 lỗi, viết 1 use case — đều là một Issue có số thứ tự trên GitLab (ví dụ <code>#12</code>), kích thước gọn trong <strong>0,5–1 ngày</strong>, luôn có đủ <strong>Assignee (Người nhận)</strong>, <strong>Milestone</strong>, <strong>Label</strong> và <strong>Acceptance Criteria (Tiêu chí chấp nhận)</strong> (cách tách yêu cầu thành backlog và issue sẽ học kỹ ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>).</li>
  <li><strong>Issue Board (Bảng công việc kiểu Kanban):</strong> Vào <em>Plan &rarr; Issue boards</em>, lọc theo Milestone hiện tại (<code>Iteration 1 (OA1)</code>), và dựng 4 cột: <code>Open</code> (Việc chờ) &rarr; <code>status::doing</code> (Đang làm) &rarr; <code>status::in-review</code> (Đang review) &rarr; <code>Closed</code> (Đã xong). Mỗi buổi họp stand-up 15 phút, Trưởng nhóm chỉ cần chia sẻ đúng một màn hình này là cả nhóm thấy ngay ai đang làm gì và thẻ nào đang bị kẹt ở <code>status::blocked</code>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Giao việc</span><span class="lz-t">Mở Issue #12</span><span class="lz-d">Gán 1 Assignee, gắn nhãn <code>type::feat</code> + <code>area::backend</code>, đưa vào Milestone <code>Iteration 1 (OA1)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Lập trình</span><span class="lz-t">Nhánh <code>feat/12-...</code></span><span class="lz-d">Kéo thẻ sang <code>status::doing</code>. Dev tạo nhánh mới từ <code>main</code> mới nhất và commit gắn mã <code>#12</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Duyệt mã</span><span class="lz-t">Mở Merge Request</span><span class="lz-d">Kéo thẻ sang <code>status::in-review</code>. Ghi <code>Closes #12</code> trong mô tả MR; đồng đội đọc code và bằng chứng test.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Hoàn tất</span><span class="lz-t">Merge vào <code>main</code></span><span class="lz-d">Maintainer bấm merge MR đã được duyệt vào nhánh <code>main</code> bảo vệ. GitLab tự động chuyển Issue #12 sang <code>Closed</code>.</span></div>
</div>

<p><strong>Mẹo thực chiến — tạo sẵn mẫu Issue (Issue Template) ngay trong kho mã:</strong> Chỉ cần đặt một tệp Markdown ở đường dẫn <code>.gitlab/issue_templates/feature.md</code> trong repo, mỗi lần thành viên bấm <em>New issue</em> trên GitLab sẽ chọn được ngay mẫu chuẩn để không bao giờ quên tiêu chí kiểm thử hay mã Use Case trong SRS:</p>

<pre><code class="language-text">## Muc tieu (User Story)
As a &lt;actor&gt;, I want &lt;action&gt;, so that &lt;benefit&gt;.

## Tieu chi chap nhan (Acceptance Criteria)
- [ ] Luong dung (happy path) hoat dong khop SRS
- [ ] Du lieu sai / sai quyen tra ve dung dinh dang loi thong nhat
- [ ] Co anh chup hoac log kiem thu dinh kem trong Merge Request

## Truy vet (Traceability)
- SRS Use Case: UC-xx
- Milestone: Iteration 1 (OA1)</code></pre>

<div class="note-ct"><strong>Liên hệ thực tế ngay trên cuongthai.com:</strong> Đúng vòng đời 4 bước này — Milestone (Sprint), Issue đánh số, bảng cột trạng thái kiểu Kanban và nối lịch sử merge code ngược lại thẻ việc — chính là cách công cụ quản lý dự án tự làm <strong>CT Work</strong> trên <code>cuongthai.com</code> vận hành hằng ngày. Bạn muốn luyện thao tác bảng việc hoàn chỉnh có thể xem thêm <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">Khoá Agile Teamwork bài 2.4 (Vận hành trên CT Work)</a>.</div>

<h3>4. Tổ chức tài liệu trên OneDrive: cây thư mục, quy ước tên tệp/phiên bản và "một nơi cho mỗi thứ"</h3>
<p>Nhiều bạn thắc mắc: <em>"Có GitLab rồi sao giáo trình FLM vẫn bắt dùng OneDrive để quản lý tài liệu?"</em> Hãy phân biệt <strong>xưởng cơ khí (code)</strong> và <strong>tủ hồ sơ (tài liệu văn phòng)</strong>. Git sinh ra để so sánh từng dòng văn bản thuần (<code>.js</code>, <code>.jsx</code>, <code>.json</code>, <code>.md</code>). Các tệp nhị phân của Office (<code>.docx</code>, <code>.xlsx</code>, <code>.pptx</code>) không thể merge theo dòng trong Git, làm phình dung lượng lịch sử rất nhanh và buộc từng người phải sửa lần lượt. Trong khi đó, OneDrive (bằng tài khoản Microsoft 365 <code>@fpt.edu.vn</code>) cho phép cả 5 bạn cùng gõ chung một file Word/Excel trực tuyến, tự động lưu lịch sử phiên bản (Version History) và chỉ cần chia sẻ duy nhất 1 link cho giảng viên xem xuyên suốt kỳ học.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GitLab (Mã nguồn, Công việc &amp; Duyệt mã)</div><div class="lz-nsub">Toàn bộ mã nguồn (<code>client/</code>, <code>server/</code>), Issue, Label, Milestone, Issue Board, Merge Request, CI và tài liệu kỹ thuật dạng Markdown (<code>README.md</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">OneDrive (Hồ sơ chấm điểm &amp; Lưu trữ)</div><div class="lz-nsub">Bộ mẫu Word/Excel của trường: SRS, SDS, Biên bản họp, Bảng Test Case, file xuất Tasks/Issues Log, Release Document, Slide thuyết trình và video demo dự phòng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm Chat — Zalo / Discord / Teams (Trao đổi nhanh)</div><div class="lz-nsub">Chỉ dùng để hỏi nhanh, nhắc giờ họp và báo "tôi đang kẹt ở #14". <strong>Luật sắt:</strong> Không bao giờ chỉ lưu yêu cầu chốt, giao task hay file bài nộp trong khung chat!</div></div></div>
</div>

<p><strong>Cây thư mục OneDrive chuẩn cho WDP301 (nhóm bạn tạo đúng y hệt cấu trúc này):</strong></p>
<pre><code class="language-text">WDP301_SE18xx_G03_ClinicBooking/
├── 00_Initiation/
│   ├── G03_ProjectCharter_v1.0_20261208.docx
│   └── G03_WorkingAgreement_RACI_v1.0_20261208.docx
├── 01_SRS/
│   ├── G03_SRS_v1.0_20261215.docx          &lt;-- Chi de ban MOI NHAT o thu muc goc
│   └── Archive/                            &lt;-- Cat cac ban cu vao day, khong xoa han
│       └── G03_SRS_v0.2_20261212.docx
├── 02_SDS/
│   ├── G03_SDS_v1.0_20261218.docx
│   ├── G03_API_Contract_v1.0_20261218.xlsx
│   └── Archive/
├── 03_Meeting_Minutes/
│   ├── G03_MeetingMinutes_20261208.docx
│   └── G03_MeetingMinutes_20261211.docx
├── 04_Testing_And_Logs/
│   ├── G03_TestCases_Iter1_v1.0_20261222.xlsx
│   └── G03_TasksIssuesLog_OA1_20261224.xlsx
└── 05_Releases/
    ├── Iteration1_OA1/                     &lt;-- Ban chot dong bang de nop On-going 1
    ├── Iteration2_OA2/
    ├── Iteration3_OA3/
    └── Final_Release/                      &lt;-- Release Doc, SRS/SDS cuoi, Slide, Video demo du phong</code></pre>

<p><strong>Quy ước đặt tên tệp và số phiên bản (tạm biệt thảm hoạ <code>SRS_final_final_THAT_v2.docx</code>):</strong> Mọi tệp trên OneDrive tuân theo đúng một khuôn: <code>[MaNhom]_[TenTaiLieu]_v[Chinh].[Phu]_[YYYYMMDD].[duoi]</code> (không dấu tiếng Việt, không khoảng trắng, dùng gạch dưới để không vỡ đường dẫn giữa Windows và macOS). Để ý vì sao ngày viết kiểu <code>YYYYMMDD</code> (năm-tháng-ngày): khi OneDrive sắp xếp theo bảng chữ cái, các tệp sẽ tự động xếp chuẩn theo dòng thời gian từ cũ tới mới!</p>

<table>
<thead>
<tr><th>Mức phiên bản</th><th>Ý nghĩa</th><th>Ví dụ tên tệp</th><th>Khi nào tăng số</th></tr>
</thead>
<tbody>
<tr><td><code>v0.1</code>, <code>v0.2</code>…</td><td>Bản nháp đang viết nội bộ</td><td><code>G03_SRS_v0.2_20261212.docx</code></td><td>Trước khi nộp giảng viên; các thành viên đang điền từng phần</td></tr>
<tr><td><code>v1.0</code></td><td>Bản chốt nộp On-going 1</td><td><code>G03_SRS_v1.0_20261215.docx</code></td><td>Đã duyệt nội bộ để chấm OA1; chép 1 bản đóng băng vào <code>05_Releases/Iteration1_OA1/</code></td></tr>
<tr><td><code>v1.1</code>, <code>v1.2</code></td><td>Sửa nhỏ / làm rõ sau góp ý</td><td><code>G03_SRS_v1.1_20261220.docx</code></td><td>Sửa lỗi câu chữ, bổ sung luật nghiệp vụ sau nhận xét của giảng viên</td></tr>
<tr><td><code>v2.0</code>, <code>v3.0</code></td><td>Mở rộng lớn cho Iteration mới</td><td><code>G03_SRS_v2.0_20270110.docx</code></td><td>Thêm các màn hình và use case của Iteration 2 / Iteration 3</td></tr>
</tbody>
</table>

<p>Ở trang 2 của mỗi tài liệu SRS, SDS và Release Document, hãy giữ một bảng nhỏ <strong>Change Log (Nhật ký thay đổi)</strong> gồm 4 cột: <em>Phiên bản | Ngày | Người sửa | Tóm tắt thay đổi</em>. Lưu ý rằng các mẫu Word/Excel chính thức thuộc bộ <em>Guides &amp; Templates</em> do trường cung cấp — hãy xin giảng viên ngay Tuần 1 và cất đúng vào cây thư mục này (cách viết chi tiết SRS học ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a>, SDS ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a> và Release Document ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-2-trien-khai-release">Bài 7.2</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gửi file Word qua Zalo cho nhau sửa, hoặc chia sẻ link OneDrive kiểu "Bất kỳ ai có liên kết đều chỉnh sửa được".</strong> File gửi qua Zalo nhanh hết hạn, tách thành nhiều bản khác nhau trên các laptop và mất sạch nhận xét cũ. Còn mở quyền sửa công khai trên OneDrive có thể khiến chỉ một cú bấm nhầm từ bên ngoài làm xoá hoặc ghi đè mất file SRS trước giờ chấm. Luôn giới hạn quyền <strong>Chỉnh sửa (Edit)</strong> cho đúng 3–5 email <code>@fpt.edu.vn</code> trong nhóm và cấp quyền <strong>Chỉ xem (View)</strong> cho giảng viên.</p></div>

<h3>5. Thoả thuận làm việc nhóm: lịch họp, kênh chat, Definition of Done và xử lý thành viên không làm</h3>
<p>Hãy liên tưởng <strong>Thoả thuận làm việc nhóm (Team Working Agreement)</strong> như bản nội quy phòng trọ ký ngay ngày đầu dọn vào ở chung. Ngày đầu ai cũng vui vẻ dễ tính, chẳng ai muốn nghĩ chuyện cãi vã. Nhưng tới Tuần 5, khi dồn lịch thi các môn khác và một bạn trong nhóm biến mất 4 ngày không nhắn tin, có sẵn tờ thoả thuận cả nhóm đã đồng ý từ đầu sẽ biến một cuộc cãi tay đôi đầy cảm xúc thành một quy trình xử lý bình tĩnh, khách quan.</p>

<p>Một bản Thoả thuận làm việc nhóm WDP301 hiệu quả chỉ cần gói gọn trong 1 trang nhưng chốt rõ 4 trụ cột:</p>
<ol>
  <li><strong>Nhịp họp &amp; cam kết phản hồi (SLA):</strong> Chốt cố định 2 buổi họp nhanh (stand-up) 15 phút mỗi tuần (ví dụ 21:00 tối Thứ Ba &amp; Thứ Năm) cộng 1 buổi tổng duyệt trước mỗi lần On-going. Thống nhất thời gian phản hồi tin nhắn (vd trong 12 giờ, trừ khung 23:00–07:00) và quy tắc báo vắng trước ít nhất 4 giờ khi bận thi hay có việc gấp.</li>
  <li><strong>Kỷ luật kênh giao tiếp ("Một nguồn sự thật"):</strong> Chat nhóm chỉ để hỏi nhanh; <strong>GitLab Issues</strong> lưu mọi giao việc &amp; lỗi; <strong>OneDrive</strong> lưu mọi tài liệu chấm &amp; biên bản họp. Bất kỳ thỏa thuận nào phát sinh trên chat đều phải chuyển thành Issue hoặc ghi vào Biên bản trong vòng 24 giờ ("không có trên GitLab/OneDrive = coi như chưa chốt").</li>
  <li><strong>Definition of Done (DoD — Định nghĩa "Hoàn thành"):</strong> Chấm dứt câu nói kinh điển "em xong rồi nhưng chạy trên máy em thôi". Mỗi Issue chỉ được tính là xong khi qua đủ 6 cổng kiểm tra (code trên nhánh riêng từ <code>main</code>, đã tự test cả luồng đúng và luồng lỗi, sạch bí mật và <code>console.log</code> thừa, có Merge Request ghi <code>Closes #id</code> kèm bằng chứng test, được &ge; 1 bạn review &amp; approve theo luật nhóm — trên GitLab Free, Maintainer tự kiểm tra đã có đồng đội review rồi mới bấm merge vào <code>main</code> — và đã cập nhật tài liệu nếu đổi API/CSDL).</li>
  <li><strong>Quy trình 3 bậc xử lý thành viên không làm / trễ hạn (dựa trên bằng chứng):</strong> Tuyệt đối không im lặng gánh hộ tới đêm trước bảo vệ, cũng không công kích cá nhân trên nhóm chat. Đi đúng 3 bậc bình tĩnh:
    <ul>
      <li><em>Bậc 1 (trễ 24 giờ hoặc vắng họp không báo):</em> Trưởng nhóm nhắn riêng hỏi thăm xem bạn đang vướng kỹ thuật hay kẹt việc cá nhân; hỗ trợ ghép đôi (pair) 30 phút hoặc chia nhỏ Issue hơn.</li>
      <li><em>Bậc 2 (sau 48 giờ vẫn không có commit/cập nhật):</em> Nhắc công khai trong buổi họp nhóm, ghi nhận khách quan vào Biên bản họp trên OneDrive (<code>03_Meeting_Minutes/</code>), và chốt lại một mốc nhỏ trong 48 giờ.</li>
      <li><em>Bậc 3 (vẫn im lặng hoặc không giao được sản phẩm):</em> Trưởng nhóm chủ động báo <strong>Giảng viên hướng dẫn sớm ít nhất 1 tuần trước hạn On-going</strong> kèm bằng chứng cụ thể (GitLab Issue Board, <code>git shortlog</code>, Biên bản họp) để giảng viên xử lý công bằng. (Vận hành sprint, họp retro và xử lý đồng đội khó học sâu thêm ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Bài 6.4</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-5-thanh-vien">Khoá Agile Teamwork bài 6.5</a>.)</li>
    </ul>
  </li>
</ol>

<p><strong>Sản phẩm nộp được — mẫu điền sẵn cho đề tài Clinic Booking (chép thẳng vào OneDrive <code>00_Initiation/</code> và <code>docs/TEAM_WORKING_AGREEMENT.md</code> trong repo):</strong></p>

<pre><code class="language-text"># Team Working Agreement &amp; RACI — WDP301 (Nhom G03 · Clinic Booking)

## 1. Moi truong du an
- GitLab Group (@fpt.edu.vn, Private): https://gitlab.com/wdp301-se18xx-g03
- GitLab Project: https://gitlab.com/wdp301-se18xx-g03/clinic-booking
- Protected Branch: main (Merge: Maintainers | Push: No one | Force push: Off)
- Thu muc OneDrive: WDP301_SE18xx_G03_ClinicBooking/ (Edit: 5 thanh vien | View: Giang vien)

## 2. Phan quyen GitLab
- Owner: Dev A (Truong nhom)
- Maintainers: Dev A (Truong nhom), Dev C (BE Lead — du phong merge)
- Developers: Dev B (BA), Dev D (FE/QA), Dev E (Doc/Release)
- Reporter: Giang vien huong dan (quyen chi-doc neu giang vien yeu cau)

## 3. Lich hop &amp; Kênh giao tiep
- Stand-up: 21:00 thu Ba &amp; thu Nam (toi da 15 phut — Da xong / Dang lam / Dang ket)
- SLA chat: Phan hoi trong 12h (tru 23:00–07:00); bao vang truoc &gt;= 4h
- Mot nguon su that: Task/Bug -&gt; GitLab Issues | Tai lieu/Bien ban -&gt; OneDrive

## 4. Definition of Done (DoD) cho moi GitLab Issue
1. Code nam tren nhanh tinh nang (feat/&lt;id&gt;-... hoac fix/&lt;id&gt;-...), khong push thang len main.
2. Da tu kiem thu tren may local ca luong dung (happy path) lan luong loi (sad path).
3. Khong chua tep .env, khoa bi mat that, node_modules/, hoac console.log go loi thua.
4. Da mo Merge Request ghi ro "Closes #&lt;id&gt;", buoc test va anh chup/log minh chung.
5. Duoc it nhat 1 thanh vien khac review &amp; approve (luat nhom: tren GitLab Free, Maintainer tu kiem tra review truoc khi bam merge), sau do merge sach vao main.
6. Da cap nhat SRS / SDS / README neu co thay doi hop dong API, schema hay cach cai dat.

## 5. Xu ly thanh vien tre han / khong dong gop
- Bac 1 (tre 24h): Truong nhom nhan rieng hoi kho khan -&gt; go vuong hoac chia nho task.
- Bac 2 (qua 48h van chua co cap nhat): Ghi ro vao Bien ban hop OneDrive + chot han nho 48h.
- Bac 3 (van khong lam): Bao Giang vien truoc han On-going &gt;= 1 tuan kem bang chung GitLab &amp; Bien ban.

## 6. Dong thuan cua ca nhom
- [x] Dev A (Leader)  [x] Dev B (BA)  [x] Dev C (BE)  [x] Dev D (FE/QA)  [x] Dev E (Doc/Release)</code></pre>

<div class="callout ok"><strong>Checklist — giảng viên chấm gì ở cuối Buổi 1–4?</strong>
<ul>
  <li>Đã chốt nhóm 3–5 thành viên, có Trưởng nhóm, có ma trận RACI và mọi thành viên đều giữ cả vai quy trình lẫn lát cắt code.</li>
  <li>Group và Project trên GitLab (<code>@fpt.edu.vn</code>) ở chế độ <strong>Private</strong>, mời đủ thành viên đúng vai (<code>Developer</code> / <code>Maintainer</code>) và đã khoá nhánh <code>main</code>.</li>
  <li>Đã dựng sẵn 4 Milestone tương ứng 4 Iteration, bộ Label rõ ràng và Issue Board sẵn sàng ghi nhận Tasks/Issues Log.</li>
  <li>Đã dựng cây thư mục OneDrive 6 mục chuẩn quy ước đặt tên phiên bản và có link Chỉ xem cho giảng viên.</li>
  <li>Đã khởi tạo xong monorepo trên <code>main</code> gồm <code>README.md</code>, <code>.gitignore</code>, <code>.env.example</code>, <code>client/</code>, <code>server/</code> — hoàn toàn sạch bí mật và <code>node_modules/</code>.</li>
</ul>
</div>

<h3>6. Góc kẻ xấu &amp; rủi ro bảo mật ngay Ngày 1: những lỗi làm hỏng dự án trước khi kịp code tính năng</h3>
<p>Bảo mật không phải món đồ trang trí lắp thêm ở Tuần 8 — có ba sự cố rất thật xảy ra ngay trong Buổi 3–4 nếu nhóm dựng môi trường cẩu thả:</p>
<ul>
  <li><strong>Rủi ro 1 — Đẩy nhầm tệp <code>.env</code> chứa bí mật lên Git:</strong> Các bot quét tự động liên tục rà các kho công khai để săn chuỗi kết nối <code>MONGODB_URI</code> (có mật khẩu MongoDB Atlas), khoá ký <code>JWT_SECRET</code> và mật khẩu email chỉ vài phút sau khi bạn bấm push. Nguy hiểm hơn, người mới hay "chữa cháy" bằng cách xoá <code>.env</code> ở commit thứ 2 — <em>cách đó KHÔNG hề xoá bí mật khỏi kho Git!</em> Bất kỳ ai clone repo về đều gõ <code>git log -p</code> là đọc nguyên văn mật khẩu ở commit cũ. <strong>Cách phòng:</strong> tuân thủ nguyên tắc <strong>The Twelve-Factor App — Factor III (Config)</strong> (<a href="https://12factor.net/config" target="_blank" rel="noopener">12factor.net/config</a>): tách cấu hình bí mật ra biến môi trường ngoài mã nguồn, chặn <code>.env</code> trong <code>.gitignore</code> ngay từ commit #1, chỉ commit bản mẫu <code>.env.example</code>, và nếu lỡ lộ bí mật thật thì <strong>đổi (rotate) mật khẩu/khoá ngay lập tức</strong> rồi mới dọn lịch sử Git (xem <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Khoá Git bài 8.3</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">WDP301 Bài 3.2</a>).</li>
  <li><strong>Rủi ro 2 — Cấp quyền thừa trên GitLab (vi phạm Nguyên tắc đặc quyền tối thiểu — Principle of Least Privilege):</strong> Gán cả 5 sinh viên làm <code>Owner</code> và bỏ trống Protected Branch tạo ra hai lỗ hổng: (a) một lệnh <code>git push --force</code> nhầm xoá sạch công sức cả tuần của đồng đội, và (b) nếu tài khoản một bạn bị lộ mật khẩu, kẻ xấu cầm quyền <code>Owner</code> có thể xoá sạch cả Project ngay tuần bảo vệ. <strong>Cách phòng:</strong> gán <code>Developer</code> cho thành viên, chỉ giữ tối đa 2 <code>Maintainer</code>, khoá <code>main</code> và bật xác thực hai lớp <strong>2FA (Two-Factor Authentication)</strong> trên GitLab.</li>
  <li><strong>Rủi ro 3 — Để GitLab Public hoặc link OneDrive mở quyền chỉnh sửa công khai:</strong> Repo để Public khiến nhóm lớp khác có thể sao chép code của bạn — kéo cả hai nhóm vào rủi ro vi phạm quy chế chống gian lận của FLM (mất quyền vào thuyết trình cuối!); còn link OneDrive ai cũng sửa được dễ bị xoá nhầm SRS/SDS sát giờ nộp. <strong>Cách phòng:</strong> GitLab luôn để <strong>Private</strong>; OneDrive chỉ cấp Edit cho đúng email <code>@fpt.edu.vn</code> trong nhóm và View cho giảng viên.</li>
</ul>

<h3>7. Khởi tạo monorepo MERN thật bằng Git (chạy lệnh thật + output thật)</h3>
<p>Ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-2-mvc-structure">Bài 1.2</a>, bạn đã biết vì sao cấu trúc monorepo hai thư mục (<code>server/</code> chứa Express + Mongoose, <code>client/</code> chứa React) giúp nhóm full-stack dễ quản lý. Bây giờ ta sẽ <strong>chạy lệnh Git thật từ con số 0</strong> để khởi tạo đúng kho mã đó và tận mắt thấy <code>.gitignore</code> chặn đứng cả <code>server/.env</code> lẫn <code>server/node_modules/</code>, trong khi vẫn lưu gọn <code>.env.example</code>!</p>

<p><strong>Chú ý kỹ 3 chi tiết nhỏ nhưng cực quan trọng trong <code>.gitignore</code> và <code>.env.example</code></strong> (muốn nắm trọn luật khớp mẫu của <code>.gitignore</code> xem <a href="/courses/git/learn?lessonSlug=git-1-5-gitignore">Khoá Git bài 1.5</a>, và cách viết README giúp đồng đội chạy được ngay ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-1-readme">Khoá Agile Teamwork bài 5.1</a>):</p>
<ul>
  <li>Dòng <code>node_modules/</code> (có dấu <code>/</code> ở cuối) chặn mọi thư mục <code>node_modules</code> ở mọi độ sâu — bao gồm cả <code>server/node_modules/</code> lẫn <code>client/node_modules/</code>.</li>
  <li>Thứ tự 3 dòng <code>.env</code> &rarr; <code>.env.*</code> &rarr; <code>!.env.example</code> bắt buộc phải đúng: vì Git đọc từ trên xuống, đặt dấu phủ định <code>!.env.example</code> <em>sau</em> <code>.env.*</code> sẽ mở ngoại lệ duy nhất cho bản mẫu an toàn, đồng thời vẫn chặn sạch <code>.env</code>, <code>.env.local</code>, <code>.env.production</code>!</li>
  <li><code>.env.example</code> chỉ chứa <strong>tên biến và giá trị mẫu giả</strong> — tuyệt đối không ghi mật khẩu MongoDB Atlas hay <code>JWT_SECRET</code> thật.</li>
</ul>

<p><strong>A. Bản demo cô lập chạy thật (<code>01-khoi-tao-monorepo-git.sh</code> — in trọn vẹn script &amp; output khớp 100%):</strong> Dưới đây là <em>toàn bộ</em> kịch bản đã chạy bằng Git 2.51 trong một thư mục tạm cô lập. Script tự tạo thư mục <code>repo-clinic-booking</code> và dùng cờ <code>-c user.name="Dev A"</code> cùng ngày giờ cố định <em>chỉ nhằm</em> chạy demo tái lập được mà không đụng cấu hình Git cá nhân trên máy. <strong>Lưu ý về cửa sổ lệnh:</strong> Trên Windows, hãy chạy chuỗi lệnh bash này trong <strong>Git Bash</strong> (cài sẵn cùng Git for Windows) hoặc Terminal trên macOS/Linux — không chạy <code>mkdir -p</code> hay <code>cat &lt;&lt;&#39;EOF&#39;</code> trong CMD/PowerShell. Ngoài ra, <strong>khung khởi tạo Ngày 0 này chưa cài gói và chưa chạy được</strong> (chưa có <code>server/src/server.js</code> và chưa cài <code>vite</code> — bạn sẽ dựng Express chạy thật ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-2-1-express-crud">Bài 2.1</a> và React/Vite ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Bài 4.1</a>):</p>

<pre><code class="language-bash"><span class="tok-comment">#!/usr/bin/env bash</span>
<span class="tok-comment"># 01-khoi-tao-monorepo-git.sh — Ban demo co lap khoi tao monorepo MERN mau (Clinic Booking) bang Git that</span>
set -euo pipefail

BASE_DIR="chay/wdp301-d1-3-lap-nhom-moi-truong"
REPO_DIR="$BASE_DIR/repo-clinic-booking"

rm -rf "$REPO_DIR"
mkdir -p "$REPO_DIR"
cd "$REPO_DIR"

export GIT_AUTHOR_DATE="2026-12-08T09:00:00+0700"
export GIT_COMMITTER_DATE="2026-12-08T09:00:00+0700"

echo "=== 1. Khoi tao repo voi nhanh mac dinh main ==="
git -c init.defaultBranch=main init -q
echo "Git repo san sang (is-inside-work-tree: $(git rev-parse --is-inside-work-tree))"

echo ""
echo "=== 2. Tao cau truc monorepo (client/ server/ docs/ .gitlab/) ==="
mkdir -p server/src/routes server/src/controllers server/src/services server/src/models server/src/middlewares
mkdir -p client/src/pages client/src/components client/src/services
mkdir -p docs .gitlab/issue_templates

cat &lt;&lt;'EOF' &gt; README.md
# Clinic Appointment Booking — WDP301 (Group 03)

Khung monorepo MERN khoi tao Ngay 0 (CHUA cai goi va chua chay duoc; Express o Bai 2.1, React/Vite o Bai 4.1):
- &#96;server/&#96;: Express 5 REST API + Mongoose (MongoDB)
- &#96;client/&#96;: React SPA (Vite + React-Bootstrap)
- &#96;docs/&#96;: Working Agreement, RACI va ghi chu kien truc

## TODO: Huong dan cai dat &amp; chay (cap nhat sau Bai 2.1 va Bai 4.1)
1. Copy &#96;.env.example&#96; thanh &#96;server/.env&#96; va dien bien moi truong local.
2. Sau Bai 2.1 (cai Express &amp; tao &#96;server/src/server.js&#96;): &#96;cd server &amp;&amp; npm install &amp;&amp; npm run dev&#96;
3. Sau Bai 4.1 (khoi tao React/Vite trong &#96;client/&#96;): &#96;cd client &amp;&amp; npm install &amp;&amp; npm run dev&#96;
EOF

cat &lt;&lt;'EOF' &gt; .gitignore
# Dependencies
node_modules/

# Environment secrets (never commit real .env files)
.env
.env.*
!.env.example

# Build outputs &amp; logs
dist/
build/
coverage/
*.log

# OS &amp; editor files
.DS_Store
Thumbs.db
.vscode/*
!.vscode/extensions.json
EOF

cat &lt;&lt;'EOF' &gt; .env.example
# Copy file nay thanh server/.env roi dien gia tri local (KHONG commit file .env)
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/clinic_booking_dev
JWT_SECRET=replace_with_a_long_random_local_secret
CLIENT_ORIGIN=http://localhost:5173
EOF

cat &lt;&lt;'EOF' &gt; server/package.json
{
  "name": "clinic-booking-server",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "node --watch src/server.js",
    "start": "node src/server.js",
    "test": "node --test"
  }
}
EOF

cat &lt;&lt;'EOF' &gt; server/src/app.js
// Express app entry placeholder (chua chay duoc; cai Express va tao server.js o Bai 2.1)
export const serviceName = 'clinic-booking-api';
EOF

cat &lt;&lt;'EOF' &gt; client/package.json
{
  "name": "clinic-booking-client",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  }
}
EOF

cat &lt;&lt;'EOF' &gt; client/src/App.jsx
// React SPA root placeholder (chua chay duoc; cai Vite &amp; React o Bai 4.1)
export default function App() {
  return null;
}
EOF

cat &lt;&lt;'EOF' &gt; docs/TEAM_WORKING_AGREEMENT.md
# Team Working Agreement — WDP301 Group 03
- Stand-up: 21:00 thu Ba &amp; thu Nam (15 phut)
- Kenh: Zalo (hoi nhanh), GitLab Issues (giao viec/bug), OneDrive (SRS/SDS/bien ban)
- Branch main: protected (push: No one, merge: Maintainers); luat nhom: Maintainer chi merge MR sau khi co &gt;= 1 dong doi review
EOF

cat &lt;&lt;'EOF' &gt; .gitlab/issue_templates/feature.md
## Muc tieu (User Story)
As a &lt;actor&gt;, I want &lt;action&gt;, so that &lt;benefit&gt;.

## Tieu chi chap nhan (Acceptance Criteria)
- [ ] Happy path hoat dong dung
- [ ] Validate du lieu sai va tra ma loi thong nhat

## Lien ket
- SRS Use Case: UC-xx
- Milestone: Iteration 1
EOF

<span class="tok-comment"># Tao thu file nhay cam va node_modules gia de kiem chung .gitignore chan thanh cong</span>
printf "PORT=3000&#92;nMONGODB_URI=mongodb://127.0.0.1:27017/clinic_dev&#92;nJWT_SECRET=dummy_local_only&#92;n" &gt; server/.env
mkdir -p server/node_modules/demo-pkg
printf "module.exports = {};&#92;n" &gt; server/node_modules/demo-pkg/index.js

echo "=== 3. Kiem tra git status --ignored -s (thay !! la da chan an toan) ==="
git status --ignored -s

echo ""
echo "=== 4. Kiem chung quy tac .gitignore nao dang chan server/.env va node_modules ==="
git check-ignore -v server/.env server/node_modules/demo-pkg/index.js

echo ""
echo "=== 5. Commit khoi tao dau tien len main ==="
git add .
git -c user.name="Dev A" -c user.email=dev.a@example.com commit -m "chore: bootstrap MERN monorepo with gitignore and env template"

echo ""
echo "=== 6. Danh sach tep thuc su duoc Git theo doi (sach .env va node_modules) ==="
git ls-files

echo ""
echo "=== 7. Xem tom tat commit dau tien ==="
git log --stat -1</code></pre>

<div class="out">=== 1. Khoi tao repo voi nhanh mac dinh main ===
Git repo san sang (is-inside-work-tree: true)

=== 2. Tao cau truc monorepo (client/ server/ docs/ .gitlab/) ===
=== 3. Kiem tra git status --ignored -s (thay !! la da chan an toan) ===
?? .env.example
?? .gitignore
?? .gitlab/
?? README.md
?? client/
?? docs/
?? server/
!! server/.env
!! server/node_modules/

=== 4. Kiem chung quy tac .gitignore nao dang chan server/.env va node_modules ===
.gitignore:5:.env	server/.env
.gitignore:2:node_modules/	server/node_modules/demo-pkg/index.js

=== 5. Commit khoi tao dau tien len main ===
[main (root-commit) e8f70ed] chore: bootstrap MERN monorepo with gitignore and env template
 9 files changed, 76 insertions(+)
 create mode 100644 .env.example
 create mode 100644 .gitignore
 create mode 100644 .gitlab/issue_templates/feature.md
 create mode 100644 README.md
 create mode 100644 client/package.json
 create mode 100644 client/src/App.jsx
 create mode 100644 docs/TEAM_WORKING_AGREEMENT.md
 create mode 100644 server/package.json
 create mode 100644 server/src/app.js

=== 6. Danh sach tep thuc su duoc Git theo doi (sach .env va node_modules) ===
.env.example
.gitignore
.gitlab/issue_templates/feature.md
README.md
client/package.json
client/src/App.jsx
docs/TEAM_WORKING_AGREEMENT.md
server/package.json
server/src/app.js

=== 7. Xem tom tat commit dau tien ===
commit e8f70ed4c29ac4593c0f8e5304c95bfce39e3011
Author: Dev A &lt;dev.a@example.com&gt;
Date:   Tue Dec 8 09:00:00 2026 +0700

    chore: bootstrap MERN monorepo with gitignore and env template

 .env.example                       |  5 +++++
 .gitignore                         | 19 +++++++++++++++++++
 .gitlab/issue_templates/feature.md | 10 ++++++++++
 README.md                          | 11 +++++++++++
 client/package.json                | 10 ++++++++++
 client/src/App.jsx                 |  4 ++++
 docs/TEAM_WORKING_AGREEMENT.md     |  4 ++++
 server/package.json                | 11 +++++++++++
 server/src/app.js                  |  2 ++
 9 files changed, 76 insertions(+)</div>

<p>Hãy đọc kỹ mục 3, 4 và 6 trong kết quả chạy thật ở trên! Hai dòng <code>!! server/.env</code> và <code>!! server/node_modules/</code> chứng minh Git đã tự động chặn cả hai đường dẫn nguy hiểm — và lệnh <code>git check-ignore -v</code> chỉ ra tận dòng luật (<code>.gitignore:5:.env</code> và <code>.gitignore:2:node_modules/</code>) đang bảo vệ bạn. Trong khi đó, <code>git ls-files</code> xác nhận <code>.env.example</code> <em>đã</em> được theo dõi gọn gàng để mọi đồng đội biết chính xác cần điền biến môi trường nào khi dựng backend.</p>

<p><strong>B. Lệnh chạy thật cho kho dự án của nhóm (KHÔNG chép phần <code>mkdir/cd</code> hay <code>-c user.*</code> giả của bản demo!):</strong> Khi dựng kho thật cho đồ án WDP301, hãy mở <strong>Git Bash</strong> (Windows) hoặc Terminal (macOS/Linux) <em>ngay bên trong</em> thư mục dự án trống của nhóm, bỏ bước <code>mkdir repo-clinic-booking &amp;&amp; cd</code> (để không tạo repo lồng trong repo), và bỏ <code>-c user.name="Dev A" -c user.email=dev.a@example.com</code> để commit đầu mang đúng danh tính <code>@fpt.edu.vn</code> bạn đã cấu hình ở Mục 2 (tránh làm sai <code>git shortlog</code> và bằng chứng đóng góp cá nhân):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chay ngay trong thu muc du an trong cua nhom (dung Git Bash tren Windows, hoac Terminal tren macOS/Linux)</span>
git config --global user.name  "Nguyen Van A"
git config --global user.email "an.nv@fpt.edu.vn"

git -c init.defaultBranch=main init
mkdir -p server/src/routes server/src/controllers server/src/services server/src/models server/src/middlewares
mkdir -p client/src/pages client/src/components client/src/services
mkdir -p docs .gitlab/issue_templates

<span class="tok-comment"># Tao cac tep README.md, .gitignore, .env.example, package.json, Working Agreement va Issue Template</span>
<span class="tok-comment"># Kiem tra .gitignore chan thu server/.env truoc khi stage:</span>
git status --ignored -s
git check-ignore -v server/.env

git add .
git commit -m "chore: bootstrap MERN monorepo with gitignore and env template"

<span class="tok-comment"># Noi voi Project Private trong tren GitLab va push nhanh main</span>
git remote add origin https://gitlab.com/wdp301-se18xx-g03/clinic-booking.git
git push -u origin main</code></pre>

<div class="callout warn"><strong>Xác thực lần push đầu lên GitLab (tránh lỗi <code>Authentication failed</code>!):</strong><br>
<code>gitlab.com</code> <strong>không</strong> nhận mật khẩu đăng nhập tài khoản (hay mật khẩu Google/FPT SSO) khi bạn push bằng HTTPS. Trước khi chạy <code>git push -u origin main</code>, hãy chọn 1 trong 2 cách xác thực chính thức:
<ul>
  <li><strong>Cách 1 — Personal Access Token (PAT, nhanh nhất cho HTTPS):</strong> Trên GitLab, vào <em>Avatar &rarr; Edit profile &rarr; Access tokens &rarr; Add new token</em>. Đặt tên (vd <code>wdp301-laptop</code>), chọn ngày hết hạn, tích quyền <strong><code>write_repository</code></strong> (và <code>read_repository</code>), bấm <em>Create personal access token</em> rồi sao chép ngay. Khi lệnh <code>git push</code> hỏi Username/Password, nhập username GitLab và dán <strong>mã PAT</strong> vào ô Password.</li>
  <li><strong>Cách 2 — SSH Key (khuyên dùng lâu dài, không phải gõ lại mỗi lần push):</strong> Chạy <code>ssh-keygen -t ed25519 -C "ten.ban@fpt.edu.vn"</code>, chép nội dung tệp <code>~/.ssh/id_ed25519.pub</code> dán vào GitLab mục <em>Avatar &rarr; Edit profile &rarr; SSH keys</em>, kiểm tra bằng <code>ssh -T git@gitlab.com</code>, rồi dùng URL SSH (<code>git@gitlab.com:wdp301-se18xx-g03/clinic-booking.git</code>).</li>
  <li><strong>4 lỗi lần push đầu hay gặp nhất:</strong> (1) <code>HTTP Basic: Access denied</code> / <code>Authentication failed</code> &rarr; bạn gõ nhầm mật khẩu đăng nhập thay vì mã PAT, hoặc quên tích quyền <code>write_repository</code>; (2) <code>Permission denied (publickey)</code> &rarr; dùng URL SSH nhưng chưa dán khoá <code>id_ed25519.pub</code> lên GitLab; (3) <code>! [rejected] main -&gt; main (fetch first)</code> &rarr; quên bỏ tick <em>Initialize repository with a README</em> lúc tạo Project trên GitLab; (4) <code>You are not allowed to push code to protected branches</code> &rarr; hãy push commit khởi tạo trước rồi mới khoá <code>Allowed to push and merge: No one</code>.</li>
</ul>
</div>

<p><strong>C. Script Node.js kiểm tra tự động vệ sinh repo Ngày 0 &amp; ma trận RACI:</strong> Thay vì tự nhìn bằng mắt thường dễ sót, dưới đây là đoạn script Node.js không cần cài thêm gói (<code>02-kiem-tra-ve-sinh-repo.mjs</code>) dùng trực tiếp <code>git check-ignore -q</code> để chứng minh <code>.gitignore</code> thực sự chặn <code>server/.env</code> và <code>server/node_modules/</code> (nhưng vẫn cho theo dõi <code>.env.example</code>), quét cả chuỗi <code>mongodb://</code> lẫn <code>mongodb+srv://</code> có chứa <code>user:password@</code> trong <code>.env.example</code>, và tự bắt lỗi ma trận RACI vi phạm Hai Luật Thép (0 chữ <code>A</code> hoặc 2 chữ <code>A</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-kiem-tra-ve-sinh-repo.mjs</span>
<span class="tok-comment">// Kiem tra tu dong "ve sinh khoi tao Ngay 0" cua monorepo MERN va tinh hop le cua ma tran RACI.</span>

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const repoDir = path.resolve('chay/wdp301-d1-3-lap-nhom-moi-truong/repo-clinic-booking');

const requiredFiles = [
  'README.md',
  '.gitignore',
  '.env.example',
  'server/package.json',
  'client/package.json',
  'docs/TEAM_WORKING_AGREEMENT.md',
  '.gitlab/issue_templates/feature.md',
];

function isGitIgnored(rootDir, relPath) {
  try {
    execFileSync('git', ['check-ignore', '-q', relPath], { cwd: rootDir, stdio: 'ignore' });
    return true;
  } catch (err) {
    if (err.status === 1) return false;
    throw err;
  }
}

function auditRepoHygiene(rootDir) {
  const issues = [];
  const passed = [];

  for (const rel of requiredFiles) {
    const full = path.join(rootDir, rel);
    if (fs.existsSync(full)) {
      passed.push(&#96;OK: co tep &#36;{rel}&#96;);
    } else {
      issues.push(&#96;THIEU: &#36;{rel}&#96;);
    }
  }

  if (fs.existsSync(path.join(rootDir, '.git'))) {
    for (const mustIgnore of ['server/.env', 'server/node_modules/demo-pkg/index.js']) {
      if (isGitIgnored(rootDir, mustIgnore)) {
        passed.push(&#96;OK: git check-ignore xac nhan da chan "&#36;{mustIgnore}"&#96;);
      } else {
        issues.push(&#96;NGUY HIEM: Git KHONG chan "&#36;{mustIgnore}"&#96;);
      }
    }

    if (!isGitIgnored(rootDir, '.env.example')) {
      passed.push('OK: git check-ignore xac nhan ".env.example" van duoc theo doi');
    } else {
      issues.push('LOI: ".env.example" dang bi .gitignore chan nham');
    }
  } else {
    issues.push('THIEU: thu muc chua khoi tao Git (.git)');
  }

  const envExamplePath = path.join(rootDir, '.env.example');
  if (fs.existsSync(envExamplePath)) {
    const text = fs.readFileSync(envExamplePath, 'utf8');
    if (/mongodb(&#92;+srv)?:&#92;/&#92;/[^:&#92;s]+:[^@&#92;s]+@/i.test(text)) {
      issues.push('NGUY HIEM: .env.example co chuoi MongoDB chua user:password that');
    } else {
      passed.push('OK: .env.example khong phat hien user:password trong MONGODB_URI');
    }
  }

  return { passed, issues };
}

function validateRaciMatrix(matrix) {
  const errors = [];
  for (const row of matrix) {
    const values = Object.values(row.roles);
    const aCount = values.filter((v) =&gt; v === 'A' || v === 'A/R').length;
    const rCount = values.filter((v) =&gt; v === 'R' || v === 'A/R').length;

    if (aCount !== 1) {
      errors.push(&#96;[&#36;{row.deliverable}] Phai co DUNG 1 nguoi A (Accountable), hien co &#36;{aCount}&#96;);
    }
    if (rCount &lt; 1) {
      errors.push(&#96;[&#36;{row.deliverable}] Phai co it nhat 1 nguoi R (Responsible), hien co 0&#96;);
    }
  }
  return errors;
}

console.log('=== 1. KIEM TRA VE SINH MONOREPO NGAY 0 ===');
const audit = auditRepoHygiene(repoDir);
for (const line of audit.passed) console.log('  [PASS]', line);
for (const line of audit.issues) console.log('  [FAIL]', line);
console.log(&#96;Ket luan repo: &#36;{audit.issues.length === 0 ? 'DAT CHUAN KHOI TAO' : 'CAN SUA TRUOC KHI PUSH'}&#96;);

console.log('&#92;n=== 2. KIEM TRA MA TRAN RACI NHOM WDP301 ===');
const goodRaci = [
  { deliverable: 'GitLab &amp; Protected main', roles: { Leader: 'A/R', BA: 'I', BE: 'C', FE: 'I', QA: 'I' } },
  { deliverable: 'SRS &amp; Use Cases', roles: { Leader: 'A', BA: 'R', BE: 'C', FE: 'C', QA: 'C' } },
  { deliverable: 'API &amp; DB Schema (SDS)', roles: { Leader: 'C', BA: 'C', BE: 'A/R', FE: 'C', QA: 'I' } },
  { deliverable: 'Test Cases &amp; Bug Log', roles: { Leader: 'I', BA: 'C', BE: 'C', FE: 'C', QA: 'A/R' } },
];

const badRaci = [
  { deliverable: 'Nop ho so On-going 1', roles: { Leader: 'R', BA: 'R', BE: 'I', FE: 'I', QA: 'I' } },
  { deliverable: 'Merge MR vao main', roles: { Leader: 'A', BA: 'I', BE: 'A', FE: 'R', QA: 'I' } },
];

const goodErrors = validateRaciMatrix(goodRaci);
console.log(&#96;Bang RACI chuan (nhom G03): &#36;{goodErrors.length === 0 ? 'HOP LE (0 loi)' : goodErrors.join('; ')}&#96;);

const badErrors = validateRaciMatrix(badRaci);
console.log(&#96;Bang RACI loi (de thu bat bay): phat hien &#36;{badErrors.length} loi:&#96;);
for (const err of badErrors) console.log('  [WARN]', err);</code></pre>

<div class="out">=== 1. KIEM TRA VE SINH MONOREPO NGAY 0 ===
  [PASS] OK: co tep README.md
  [PASS] OK: co tep .gitignore
  [PASS] OK: co tep .env.example
  [PASS] OK: co tep server/package.json
  [PASS] OK: co tep client/package.json
  [PASS] OK: co tep docs/TEAM_WORKING_AGREEMENT.md
  [PASS] OK: co tep .gitlab/issue_templates/feature.md
  [PASS] OK: git check-ignore xac nhan da chan "server/.env"
  [PASS] OK: git check-ignore xac nhan da chan "server/node_modules/demo-pkg/index.js"
  [PASS] OK: git check-ignore xac nhan ".env.example" van duoc theo doi
  [PASS] OK: .env.example khong phat hien user:password trong MONGODB_URI
Ket luan repo: DAT CHUAN KHOI TAO

=== 2. KIEM TRA MA TRAN RACI NHOM WDP301 ===
Bang RACI chuan (nhom G03): HOP LE (0 loi)
Bang RACI loi (de thu bat bay): phat hien 2 loi:
  [WARN] [Nop ho so On-going 1] Phai co DUNG 1 nguoi A (Accountable), hien co 0
  [WARN] [Merge MR vao main] Phai co DUNG 1 nguoi A (Accountable), hien co 2</div>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Ở Buổi 3–4 (kiểm tra môi trường) và buổi chấm On-going Assessment 1, giảng viên sẽ dò xem nhóm bạn thực sự vận hành quy trình hay chỉ tạo vội một cái repo trống trước giờ học 5 phút. Hãy luyện 4 câu hỏi sau (trọng tâm là <strong>CQ1.3</strong> của FLM):</p>
<ol>
  <li><strong>CQ1.3 — "Nhóm bạn giao, theo dõi và kiểm chứng task trong một iteration như thế nào?"</strong><br>
    <em>Trả lời tốt:</em> "Bọn em tách chức năng thành các Issue 0,5–1 ngày trên kho GitLab riêng tư dùng tài khoản <code>@fpt.edu.vn</code>, mỗi Issue có đúng 1 Assignee, đủ Label (Type/Area/Priority) và gắn vào Milestone của Iteration hiện tại. Việc được theo dõi trực tiếp trên Issue Board (<code>Open &rarr; status::doing &rarr; status::in-review &rarr; Closed</code>), code trên nhánh <code>feat/&lt;id&gt;-...</code> và chỉ tự đóng khi Merge Request ghi <code>Closes #&lt;id&gt;</code> đã có đồng đội duyệt và được merge vào <code>main</code> bảo vệ."<br>
    <em>Trả lời kém:</em> "Bọn em họp trên Zalo rồi ghim tin nhắn chia xem ai làm màn hình nào ạ."<br>
    <em>Vì sao:</em> Tin nhắn chat không kiểm chứng được, không sinh ra Tasks/Issues Log để nộp On-going và không gắn kết được việc với lịch sử commit.</li>
  <li><strong>"Vì sao nhóm em chỉ gán 3 bạn là <code>Developer</code> chứ không cho hết làm <code>Maintainer</code>, và vì sao lại khoá nhánh <code>main</code>?"</strong><br>
    <em>Trả lời tốt:</em> "Theo nguyên tắc đặc quyền tối thiểu, quyền <code>Developer</code> đủ để mọi bạn tạo nhánh tính năng, đẩy code và mở Merge Request mà không thể vô tình đẩy code chưa test hay force-push lên <code>main</code>. Bọn em để 2 <code>Maintainer</code> (Trưởng nhóm + BE Lead dự phòng) tự kiểm tra MR đã có đồng đội review trước khi bấm merge, vừa an toàn vừa không bị tắc khi một người bận."<br>
    <em>Trả lời kém:</em> "Vì nhóm trưởng muốn quản hết, hoặc bọn em để cả nhóm làm Owner cho đỡ bị báo lỗi quyền."<br>
    <em>Vì sao:</em> Khoá <code>main</code> là lưới an toàn cho cả nhóm chứ không phải thiếu tin tưởng — và có người dự phòng Maintainer thể hiện tư duy quản trị rủi ro chuyên nghiệp.</li>
  <li><strong>"Tại sao trong repo có file <code>.env.example</code> nhưng lại chặn <code>.env</code> và <code>node_modules/</code>?"</strong><br>
    <em>Trả lời tốt:</em> "File <code>.env</code> chứa chuỗi kết nối CSDL và khoá bí mật tuyệt đối không được vào lịch sử Git; còn <code>node_modules/</code> chứa hàng nghìn file phụ thuộc đã được mô tả trong <code>package.json</code>/<code>package-lock.json</code> và cài lại bằng <code>npm install</code>. Đưa <code>.env.example</code> lên Git giúp bất kỳ thành viên nào clone về cũng biết đủ tên biến môi trường cần điền để chạy trong 2 phút."<br>
    <em>Trả lời kém:</em> "Em chép file <code>.gitignore</code> trên mạng cho push đỡ nặng thôi ạ."<br>
    <em>Vì sao:</em> Giảng viên kiểm tra xem bạn có hiểu thật về vệ sinh bảo mật và khả năng tái lập môi trường hay không.</li>
  <li><strong>"Nếu trong Iteration 1 có một bạn không trả lời tin nhắn hoặc không giao task đúng hạn thì nhóm xử lý thế nào?"</strong><br>
    <em>Trả lời tốt:</em> "Bản Working Agreement cả nhóm đã ký có quy trình 3 bậc: trễ 24h Trưởng nhóm nhắn riêng hỏi xem bạn có kẹt kỹ thuật không để hỗ trợ; quá 48h vẫn không cập nhật thì ghi rõ vào Biên bản họp trên OneDrive kèm hạn nhỏ 48h; nếu vẫn không hoàn thành thì bọn em báo thầy/cô trước hạn On-going ít nhất 1 tuần kèm bằng chứng GitLab và Biên bản."<br>
    <em>Trả lời kém:</em> "Bọn em tự làm gánh hộ bạn ấy rồi tới buổi thuyết trình cuối mới báo thầy ạ."<br>
    <em>Vì sao:</em> Che giấu thành viên không làm phá vỡ khối lượng công việc, gây lệch LOC cá nhân và khiến giảng viên không kịp can thiệp.</li>
</ol>

<div class="callout warn"><strong>Trắc nghiệm tình huống nhanh:</strong> Nhóm bạn vừa tạo một Project <strong>Private</strong> trên GitLab cho môn WDP301 và muốn mời giảng viên vào chỉ để xem mã nguồn, xem bảng Issue Board và nhận xét trên Issue — tuyệt đối không vô tình đẩy code lên repo. Bạn nên chọn cấp quyền GitLab nào cho giảng viên?<br>
<strong>A.</strong> <code>Guest</code><br>
<strong>B.</strong> <code>Reporter</code><br>
<strong>C.</strong> <code>Developer</code><br>
<strong>D.</strong> <code>Maintainer</code><br>
<strong>Đáp án đúng: B (<code>Reporter</code>).</strong> Trong kho Private trên GitLab, quyền <code>Guest</code> mặc định không xem/kéo được mã nguồn; quyền <code>Developer</code> và <code>Maintainer</code> lại cho phép đẩy nhánh/mã. Chỉ có <code>Reporter</code> cấp đúng quyền xem mã chỉ-đọc cùng khả năng xem bảng việc và bình luận Issue.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Dựng GitLab, OneDrive, RACI và Thoả thuận nhóm trong Buổi 1–4 không phải thủ tục "làm màu cho thầy chấm" — đó chính xác là ngày đầu tiên (Day-1 onboarding) khi bạn đi thực tập ở FPT Software hay các công ty sản phẩm:</p>
<ul>
  <li><strong>Đặc quyền tối thiểu &amp; khoá <code>main</code> mặc định:</strong> Ngày đầu vào dự án OJT, bạn thường được cấp quyền <code>Developer</code> (hiếm khi là <code>Owner</code>), còn nhánh <code>main</code>/<code>release</code> thường khoá cứng sau quy định duyệt mã và chạy kiểm tra tự động CI.</li>
  <li><strong>Kho mẫu khởi tạo (Repository &amp; Issue Templates):</strong> Đội kỹ thuật chuyên nghiệp luôn có mẫu sẵn <code>.gitignore</code>, <code>.env.example</code>, <code>README.md</code> và <code>.gitlab/issue_templates/</code> để mọi dịch vụ mới khởi tạo đều sạch ngay từ commit đầu tiên.</li>
  <li><strong>Definition of Done &amp; Một nguồn sự thật:</strong> Dù công ty dùng Jira, GitLab Boards hay <strong>CT Work</strong> trên <code>cuongthai.com</code>, không một task nào được tính là hoàn thành chỉ vì ai đó nhắn "xong rồi" trên Slack/Teams — nó chỉ xong khi thẻ việc gắn liền với một Merge/Pull Request đã được review, test xanh và merge sạch.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Khi phỏng vấn thực tập <a href="/academy/courses/ojt202-on-the-job-training">OJT202</a> hoặc vị trí Junior, nhà tuyển dụng rất hay hỏi về cách bạn làm việc nhóm trong đồ án. Dưới đây là <strong>3 mẫu trả lời STAR 4 câu</strong> (<em>Situation / Bối cảnh &rarr; Task / Nhiệm vụ &rarr; Action / Hành động &rarr; Result / Kết quả</em>) viết theo tình huống giả định ("nếu nhóm bạn đã vận hành quy trình này...") — sau các đợt On-going 1–3 và Final, hãy thay các ô <code>[...]</code> bằng con số và kết quả thật của chính bạn:</p>
<ol>
  <li><strong>"Trong đồ án nhóm 3–5 người ở trường, các bạn tổ chức Git, task và tài liệu thế nào để không giẫm chân nhau?"</strong><br>
    <em>Mẫu STAR giả định (nếu nhóm bạn áp dụng quy trình bài này):</em><br>
    <strong>S (Bối cảnh):</strong> Trong đồ án WDP301 MERN gồm <code>[3–5]</code> thành viên (đề tài <code>[tên đề tài]</code>), cả nhóm cùng code song song và cập nhật SRS/SDS qua 4 iteration.<br>
    <strong>T (Nhiệm vụ):</strong> Với vai trò <code>[vai của bạn]</code>, em cần dựng (hoặc cùng nhóm dựng) quy trình để không ai ghi đè nhánh <code>main</code> hay thất lạc phiên bản tài liệu.<br>
    <strong>A (Hành động):</strong> Nhóm dựng monorepo riêng tư trên GitLab (<code>@fpt.edu.vn</code>) phân quyền <code>Developer</code>/<code>Maintainer</code>, khoá nhánh <code>main</code>, tạo 4 Milestone + Issue Board kiểu Kanban và cây 6 thư mục OneDrive chuẩn tên phiên bản.<br>
    <strong>R (Kết quả — điền số liệu thật sau kỳ học):</strong> <code>[vd: Nhóm đã merge ___ MR qua ___ iteration với ___ lần phải sửa lỗi trên main, nộp đúng hạn đủ ___ đợt đánh giá.]</code></li>
  <li><strong>"Em đã bao giờ gặp cảnh phân công chồng chéo hoặc một thành viên làm chậm tiến độ chưa? Em xử lý sao?"</strong><br>
    <em>Mẫu STAR giả định (nếu nhóm bạn dùng RACI + Working Agreement):</em><br>
    <strong>S (Bối cảnh):</strong> Giữa <code>[Iteration X]</code>, <code>[mô tả tình huống thật của nhóm, vd: một task API/SRS bị trễ hạn hoặc chưa rõ ai chốt cuối]</code>.<br>
    <strong>T (Nhiệm vụ):</strong> Nhóm cần chốt rõ đầu mối và gỡ vướng kịp trước hạn On-going mà không gây căng thẳng cá nhân.<br>
    <strong>A (Hành động):</strong> Dựa trên ma trận RACI (mỗi hạng mục đúng 1 chữ <code>A</code>) và thoả thuận nhóm 3 bậc, em nhắn hỏi riêng sau 24h, ghép đôi 30 phút chia nhỏ Issue thành mốc 48h trên GitLab và ghi rõ cam kết mới vào Biên bản họp trên OneDrive.<br>
    <strong>R (Kết quả — điền số liệu thật sau kỳ học):</strong> <code>[vd: Bạn ấy hoàn thành ___ Issue kịp trước hạn OA___ / hoặc nhóm báo giảng viên sớm ___ ngày kèm bằng chứng GitLab để điều chỉnh kịp thời.]</code></li>
  <li><strong>"Khi khởi tạo một repo Node.js/React mới cho nhóm, commit đầu tiên của em sẽ gồm những gì?"</strong><br>
    <em>Mẫu STAR giả định (nếu bạn là người khởi tạo repo):</em><br>
    <strong>S (Bối cảnh):</strong> Ngay Ngày 1 của đồ án MERN <code>[3–5]</code> người (<code>[tên đề tài]</code>), cả nhóm cần một bộ khung repo chuẩn để clone về làm việc.<br>
    <strong>T (Nhiệm vụ):</strong> Em chịu trách nhiệm dựng cấu trúc monorepo sao cho tệp bí mật và <code>node_modules/</code> tuyệt đối không lọt vào lịch sử Git.<br>
    <strong>A (Hành động):</strong> Em khởi tạo nhánh <code>main</code> gồm khung <code>server/</code> + <code>client/</code>, tệp <code>.gitignore</code> chặn <code>node_modules/</code> và <code>.env*</code> kèm ngoại lệ <code>!.env.example</code> (đã kiểm chứng bằng <code>git check-ignore -v</code>), tệp <code>.env.example</code> chỉ chứa giá trị mẫu, <code>README.md</code> và mẫu Issue template.<br>
    <strong>R (Kết quả — điền số liệu thật sau kỳ học):</strong> <code>[vd: Cả ___ thành viên clone và thiết lập biến môi trường local trong ___ phút, không để lộ bí mật nào qua suốt ___ commit.]</code></li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tạo không gian GitLab thật (<code>@fpt.edu.vn</code>):</strong> Tạo một Group <strong>Private</strong> (vd <code>wdp301-&lt;lop&gt;-g&lt;so&gt;</code>) và một Project <strong>Private</strong> cho đề tài xuyên suốt bạn đã chọn ở Bài 0.7. Mời các thành viên với quyền <code>Developer</code> (cộng 1 bạn dự phòng <code>Maintainer</code>); nếu đang tự học một mình, bạn vẫn tạo Project Private trong Group riêng và bật đầy đủ các luật bên dưới.</li>
  <li><strong>Cấu hình Milestones, Labels &amp; Issue Board:</strong> Tạo đủ 4 Milestone (từ <code>Iteration 1 (OA1)</code> đến <code>Final Iteration</code>), tạo tối thiểu 8 nhãn cốt lõi (<code>type::feat</code>, <code>type::bug</code>, <code>type::docs</code>, <code>area::backend</code>, <code>area::frontend</code>, <code>status::doing</code>, <code>status::in-review</code>, <code>status::blocked</code>) và thiết lập các cột trên Issue Board.</li>
  <li><strong>Khởi tạo monorepo thật trên máy bằng Git:</strong> Làm theo Mục 7: khởi tạo nhánh <code>main</code>, tạo <code>README.md</code>, <code>.gitignore</code>, <code>.env.example</code>, <code>server/</code>, <code>client/</code>, <code>docs/TEAM_WORKING_AGREEMENT.md</code> và <code>.gitlab/issue_templates/feature.md</code>. Tạo thử tệp giả <code>server/.env</code>, chạy <code>git status --ignored -s</code> và <code>git check-ignore -v server/.env</code> để chắc chắn bị chặn rồi mới đẩy commit đầu lên GitLab.</li>
  <li><strong>Bật Protected Branch cho <code>main</code> trên GitLab:</strong> Ngay sau lần push đầu tiên, vào <em>Settings &rarr; Repository &rarr; Protected branches &rarr; main</em> đặt <code>Allowed to merge: Maintainers</code>, <code>Allowed to push and merge: No one</code> và tắt <code>Allowed to force push</code>.</li>
  <li><strong>Dựng cây thư mục OneDrive &amp; chạy script kiểm vệ sinh:</strong> Tạo đủ 6 thư mục OneDrive (<code>00_Initiation</code> đến <code>05_Releases</code>), đặt bản Thoả thuận nhóm + RACI của bạn vào <code>00_Initiation/</code>, rồi chạy <code>02-kiem-tra-ve-sinh-repo.mjs</code> (trỏ <code>repoDir</code> vào thư mục dự án thật của bạn) để xác nhận sạch lỗi và hợp lệ RACI.</li>
</ol>
<p><strong>Đạt khi:</strong> Lệnh <code>git ls-files</code> trên repo đã push có <code>.gitignore</code> và <code>.env.example</code> nhưng hoàn toàn không có <code>.env</code> hay <code>node_modules/</code>; GitLab từ chối lệnh <code>git push</code> thẳng vào <code>main</code>; trang <em>Plan &rarr; Milestones</em> có đủ 4 Iteration Milestone và Issue Board lọc được theo Milestone hiện tại; thư mục OneDrive <code>00_Initiation/</code> có tệp Working Agreement + RACI đúng quy ước tên; và chạy <code>02-kiem-tra-ve-sinh-repo.mjs</code> in ra <code>DAT CHUAN KHOI TAO</code> cùng <code>HOP LE (0 loi)</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">RACI Matrix (Ma trận trách nhiệm RACI)</span><span class="v">Bảng phân công gồm Responsible (người làm), Accountable (đúng 1 người chốt cuối), Consulted (góp ý) và Informed (được báo) cho mỗi hạng mục.</span></div>
  <div class="kv"><span class="k">Protected Branch (Nhánh được bảo vệ)</span><span class="v">Luật trên GitLab khoá nhánh <code>main</code> khỏi push thẳng và force-push, buộc mọi thay đổi đi qua Merge Request (và theo luật nhóm, Maintainer kiểm tra đã có đồng đội review trước khi bấm merge).</span></div>
  <div class="kv"><span class="k">Principle of Least Privilege (Nguyên tắc đặc quyền tối thiểu)</span><span class="v">Chỉ cấp đúng quyền thấp nhất cần cho công việc (<code>Developer</code> cho thành viên, <code>Reporter</code> cho giảng viên xem chỉ-đọc).</span></div>
  <div class="kv"><span class="k">Milestone (Cột mốc GitLab)</span><span class="v">Mốc thời gian gom các Issue và Merge Request — ánh xạ 1-1 với 4 Iteration của môn WDP301.</span></div>
  <div class="kv"><span class="k">Issue Board (Bảng công việc Kanban)</span><span class="v">Bảng trực quan gom Issue theo Milestone và cột trạng thái (<code>Open &rarr; doing &rarr; in-review &rarr; Closed</code>).</span></div>
  <div class="kv"><span class="k">Team Working Agreement (Thoả thuận làm việc nhóm)</span><span class="v">Văn bản ký từ Ngày 1 chốt lịch họp, kênh giao tiếp, Definition of Done và quy trình 3 bậc xử lý thành viên trễ hạn.</span></div>
  <div class="kv"><span class="k">Monorepo (Kho mã đơn đa mô-đun)</span><span class="v">Một kho Git duy nhất chứa cả <code>client/</code> và <code>server/</code> với <code>package.json</code> riêng nhưng chung một lịch sử phiên bản.</span></div>
  <div class="kv"><span class="k">.env.example (Tệp biến môi trường mẫu)</span><span class="v">Tệp mẫu an toàn được đẩy lên Git liệt kê tên các biến cấu hình cần thiết, trong khi tệp <code>.env</code> thật luôn bị chặn trong <code>.gitignore</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bầu Trưởng nhóm dựa trên sự tin cậy, công bằng và khả năng giữ nhịp (không chỉ vì code giỏi nhất), và khoá trách nhiệm bằng ma trận RACI có <strong>đúng 1 chữ <code>A</code></strong> cùng ít nhất 1 chữ <code>R</code> ở mỗi hạng mục.</li>
  <li>Dựng môi trường GitLab bằng tài khoản <code>@fpt.edu.vn</code> với Group + Project <strong>Private</strong>, gán quyền <code>Developer</code> cho thành viên (kèm 2 <code>Maintainer</code> để không tắc merge và <code>Reporter</code> nếu mời giảng viên xem), và khoá nhánh <code>main</code> bằng Protected Branch.</li>
  <li>Kết nối <strong>Issue + Label 3 trục + 4 Iteration Milestone + Issue Board</strong> để từng commit và Merge Request tự động tạo ra bằng chứng Tasks/Issues Log chấm điểm (trả lời thẳng câu hỏi kiến tạo CQ1.3).</li>
  <li>Giữ kỷ luật <strong>"một nơi cho mỗi thứ"</strong>: GitLab cho code và việc, OneDrive (cây 6 thư mục + tên tệp chuẩn <code>[MaNhom]_[Ten]_vX.Y_YYYYMMDD</code>) cho SRS/SDS/Biên bản/Release, và Chat chỉ để trao đổi nhanh.</li>
  <li>Ký <strong>Thoả thuận làm việc nhóm</strong> ngay Buổi 1–4 gồm lịch stand-up, Definition of Done 6 điểm và quy trình 3 bậc có bằng chứng để xử lý thành viên không làm trước khi quá muộn.</li>
  <li>Khởi tạo monorepo MERN sạch ngay từ commit #1: dùng <code>git check-ignore -v</code> và <code>git ls-files</code> kiểm chứng rằng <code>.env</code> và <code>node_modules/</code> đã bị chặn hoàn toàn, còn <code>.env.example</code>, <code>README.md</code> và mẫu Issue đã được lưu gọn.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab (GitLab Docs)</span><span class="lc-sub">Tra cứu chi tiết về Group, 5 cấp quyền (Guest tới Owner), Protected Branches, Issue, Label, Milestone và Issue Board.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/gitignore" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Git — Quy tắc .gitignore</span><span class="lc-sub">Giải thích chuẩn cách khớp thư mục, ký tự đại diện và dòng phủ định <code>!.env.example</code> để bí mật không bao giờ lọt vào Git.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Sách Pro Git (Ấn bản 2 — Tài liệu gốc miễn phí)</span><span class="lc-sub">Cẩm nang đầy đủ về khởi tạo kho mã, đọc trạng thái/lịch sử, phân nhánh và cộng tác Git trong nhóm phần mềm.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — Nguyên tắc III: Config</span><span class="lc-sub">Lý do kỹ thuật buộc mọi hệ thống web hiện đại phải tách cấu hình bí mật ra biến môi trường ngoài kho mã nguồn.</span></span>
</a>
<a class="link-card" href="https://www.conventionalcommits.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Chuẩn Conventional Commits 1.0.0</span><span class="lc-sub">Quy ước đặt lời nhắn commit (<code>chore:</code>, <code>feat:</code>, <code>fix:</code>, <code>docs:</code>) giúp lịch sử Git nhóm WDP301 gọn gàng, dễ tra cứu.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — Eliciting requirements: actors, user stories, acceptance criteria & screen flow|||1.4 — Thu thập yêu cầu: actor, user story, tiêu chí chấp nhận & luồng màn hình",
      slug: "wdp301-d1-4-thu-thap-yeu-cau",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Phỏng vấn giảng viên làm rõ yêu cầu (CQ1.1–CQ2.2), phân tích actor và đối thủ, viết User Story + Given/When/Then, tách FR/NFR, ưu tiên MoSCoW, vẽ screen flow và chạy script Node kiểm ma trận.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 1 · Lesson 1.4 · Initiation &amp; Early Iteration 1 (FLM Sessions 5–10 · CLO1 · CQ1.1, CQ1.2, CQ2.1, CQ2.2)</span>
<h2>Turn a vague project idea into testable requirements: actors, user stories, acceptance criteria, MoSCoW, and a verified screen flow</h2>
<p class="lead">Writing code before your team agrees on <em>who uses the app</em>, <em>what each screen does</em>, and <em>how a feature is proven done</em> is the fastest way to fail On-going Assessment 1. In this lesson you will walk step by step through how to interview your lecturer like a real client, map actors and features, articulate what makes your product different from existing apps, write testable User Stories with Given/When/Then Acceptance Criteria, separate functional from non-functional requirements, prioritize with MoSCoW, design a role-gated Screen Flow for our sample <strong>Clinic Appointment Booking (ClinicBook)</strong> project, and run real Node.js audit scripts that automatically catch orphan features, ghost screens, and permission mismatches.</p>

<div class="callout ok"><strong>Where this lesson fits in the WDP301 syllabus (FLM):</strong> This lesson covers <strong>Sessions 5–10</strong> of FPT University syllabus <strong>sylID 12037</strong> — bridging the end of the <strong>INITIATION phase</strong> (Sessions 5–6: introducing project requirements) and the start of <strong>CONSTRUCTION — Iteration 1</strong> (Sessions 7–10: clarifying requirements and software design). It directly builds <strong>CLO1</strong> (researching and analyzing project requirements, proactively asking clarifying questions) and lays the groundwork for <strong>CLO2</strong> and <strong>CLO5</strong>, directly answering four FLM Constructive Questions: <strong>CQ1.1</strong> (actors and features per actor), <strong>CQ1.2</strong> (how your product differs from similar market products), <strong>CQ2.1</strong> (eliciting, clarifying, and defining requirements for your own screens/features), and <strong>CQ2.2</strong> (what screens/features exist, their purpose, and how they connect). For a quick 3-minute recap of actors and use cases, see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-1-requirements">Lesson 1.1</a>; for the 12-topic bank and the "jewel" concept, see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-ngan-hang-de-tai">Lesson 0.5</a>; and for the GitLab/OneDrive workspace this lesson feeds into, see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>. If you want academic depth on requirements engineering, pair this with <a href="/academy/courses/software-requirements">SWR302 (Software Requirements)</a>; for real-company BA/PO collaboration, see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-2-ba-po">Agile Teamwork 7.2</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-4-khach-hang">7.4</a>.</div>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d1-4-thu-thap-yeu-cau-a1.webp" alt="Four-stage software requirements pipeline from stakeholder interviews to system actors, prioritized checklist cards, and an interconnected screen wireframe flow with role padlocks"></p>

<h3>1. Interviewing your "customer" (the lecturer) and the 6-group clarifying question kit (CQ2.1)</h3>
<p>Imagine ordering a tailored suit for a wedding. If the tailor never measures your shoulders, never asks whether the ceremony is outdoors in summer heat or indoors with air conditioning, and just guesses "size L, dark wool", you will throw the suit away on fitting day. Software requirements work the exact same way. In WDP301, your <strong>lecturer plays the role of Customer / Product Owner</strong>. Notice how FLM defines <strong>CLO1</strong>: you are graded not on passively waiting for a PDF specification, but on <em>proactively asking questions</em> to turn a two-sentence topic into unambiguous rules.</p>

<p><strong>The 5-step elicitation interview loop (for Sessions 5–8):</strong> Do not walk up to the lecturer empty-handed and ask "Teacher, what should we build?" Follow this five-step professional rhythm instead:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Prepare</span><span class="lz-t">Draft a structured question list</span><span class="lz-d">Before class, write 8–12 specific questions grouped by scope, business rules, and edge cases. Propose a default option for each question.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Ask</span><span class="lz-t">Probe happy path AND edge cases</span><span class="lz-d">Do not only ask what happens when things succeed. Ask what happens on double bookings, late cancellations, or wrong roles.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Mirror</span><span class="lz-t">Paraphrase back in your own words</span><span class="lz-d">Say "So to confirm, patients can cancel up to 2 hours before the slot, and the slot immediately reopens — correct?" Catch misunderstandings live.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Log</span><span class="lz-t">Record decisions in a Q&amp;A Log</span><span class="lz-d">Write every answer with date and impact into <code>01_SRS/QA_LOG</code> on OneDrive (see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-5-qa-cr">Agile Teamwork 9.5</a> for real outsourcing Q&amp;A sheets).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Freeze</span><span class="lz-t">Lock Iteration 1 scope before coding</span><span class="lz-d">Get a verbal or written nod on what is IN (Must) and OUT (Won&#39;t) so your team builds on solid ground.</span></div>
</div>

<p><strong>The 6-group clarifying question kit (weak vs. strong questions):</strong> Notice how strong questions always present concrete scenarios instead of pushing the thinking onto the lecturer (also see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-2-hoi">Agile Teamwork 8.2 — Asking good questions</a>):</p>

<table>
<thead>
<tr><th>Question group</th><th>Weak student question</th><th>Strong BA-style question (ClinicBook example)</th></tr>
</thead>
<tbody>
<tr><td>1. Scope &amp; Actors</td><td>"Does our app need login?"</td><td>"Should unauthenticated <code>Guest</code> users browse doctors and free slots freely, and only get redirected to <code>/login</code> when clicking Book?"</td></tr>
<tr><td>2. Core "Jewel" Logic</td><td>"How does booking work?"</td><td>"Can one doctor&#39;s 30-minute slot accept at most 1 active booking (<code>PENDING</code> or <code>CONFIRMED</code>), and must simultaneous clicks reject the second request?"</td></tr>
<tr><td>3. Edge Cases &amp; Rules</td><td>"Can patients cancel?"</td><td>"What is the cancellation cutoff — e.g., 2 hours before start time — and if cancelled in time, should the slot reopen immediately for others?"</td></tr>
<tr><td>4. Roles &amp; Security</td><td>"What can the receptionist do?"</td><td>"Can a Receptionist create walk-in appointments and check in patients, while only Admin creates doctors and configures weekly shifts?"</td></tr>
<tr><td>5. Data &amp; Non-Functional</td><td>"How many items per page?"</td><td>"Should doctor search and daily appointment queues support pagination and filtering by date/specialty so lists stay fast as records grow?"</td></tr>
<tr><td>6. Iteration Boundaries</td><td>"Is this enough for OA1?"</td><td>"We plan to leave online bank payment and video consultations in <code>Won&#39;t have</code> so we deliver solid booking, roles, and tests — does that match expectations?"</td></tr>
</tbody>
</table>

<p><strong>What if you are self-studying WDP301 solo right now?</strong> In Solo Mode (see <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project: 5 Roles</a>), wear two hats on the same day: in the morning, put on your <strong>BA hat</strong> and write 10 tough clarifying questions about your capstone topic; in the afternoon, put on the <strong>Clinic Owner / Customer hat</strong> and answer every question realistically (choosing strict, defensible business rules instead of "everything is allowed"), then save the table in your <code>QA_LOG.md</code>.</p>

<h3>2. Actors and the Actor &times; Feature matrix (CQ1.1)</h3>
<p>Constructive Question <strong>CQ1.1</strong> asks: <em>"Who interacts with the system? List the actors and detailed functions for each actor."</em> An <strong>Actor</strong> is a <strong>role</strong> (human role or external system) that initiates actions or receives value from the system. Keep two distinctions crystal clear:</p>
<ul>
  <li><strong>An Actor is a role, not a person&#39;s name:</strong> Write <code>Patient</code> or <code>Receptionist</code>, never "Minh" or "Nguyen Van A". One real person might even hold two roles on different days, yet each role has its own permissions.</li>
  <li><strong>An Actor is not the same as a database table:</strong> <code>Guest</code> (an unauthenticated visitor) has NO row in your MongoDB <code>users</code> collection, yet <code>Guest</code> is still a vital Actor because you must design public screens and login redirects for them. Conversely, <code>Appointment</code> or <code>MongoDB</code> is a data entity/component, <em>not</em> an Actor.</li>
</ul>

<p>For our course running sample project — <strong>ClinicBook (Clinic Appointment Booking — Group G03)</strong> from the 12-topic bank (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-ngan-hang-de-tai">Lesson 0.5</a>) — we define four clean, non-overlapping actors arranged by privilege tier:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 0 · Guest</span><span class="lz-v">Unauthenticated visitor. Browses doctors, specialties, and available time slots; registers a Patient account or logs in. Cannot book or view any patient data.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 1 · Patient</span><span class="lz-v">Logged-in end user. Books an available slot (core "jewel" logic), views only <em>their own</em> appointment history, and cancels their own upcoming slot before the 2-hour cutoff.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Receptionist</span><span class="lz-v">Front-desk staff. Views the daily clinic appointment queue across doctors, confirms/checks in/reschedules/cancels appointments, and creates walk-in bookings at the desk.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Admin</span><span class="lz-v">Clinic manager. Manages doctor profiles and specialties, configures weekly doctor shift schedules (generating bookable slots), and manages staff/user accounts and lock status.</span></div>
</div>

<p><em>Scope note:</em> Some teams ask whether to add a fifth actor, <code>Doctor</code> (to view their personal schedule and add visit notes). That is a valid <code>Could have</code> extension for Iteration 3, but keeping 4 sharp actors for Iteration 1–2 keeps every member&#39;s slice focused and prevents half-built dashboards.</p>

<p>Next, map every actor to concrete, uniquely numbered features (<code>F-01</code> to <code>F-14</code>). Assigning IDs early is a superpower: later you can trace every feature directly to a screen (Section 7), an SRS Use Case (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a>), a MongoDB collection (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>), and a GitLab Issue (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>):</p>

<table>
<thead>
<tr><th>ID</th><th>Feature description</th><th>Actor(s)</th><th>MoSCoW</th><th>Target Iter</th></tr>
</thead>
<tbody>
<tr><td><code>F-01</code></td><td>Browse list of doctors and specialties</td><td>Guest, Patient</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-02</code></td><td>View a doctor&#39;s profile and available 30-min slots by date</td><td>Guest, Patient</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-03</code></td><td>Register a new Patient account</td><td>Guest</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-04</code></td><td>Log in and redirect to role-appropriate home screen</td><td>Guest</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-05</code></td><td><strong>Book an appointment — prevent double-booking ("Jewel")</strong></td><td>Patient</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-06</code></td><td>View "My Appointments" list and live status</td><td>Patient</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-07</code></td><td>Cancel own upcoming appointment (&ge; 2 hours before start)</td><td>Patient</td><td>Must</td><td>Iter 2</td></tr>
<tr><td><code>F-08</code></td><td>Search and filter doctors by specialty, name, or date</td><td>Guest, Patient</td><td>Should</td><td>Iter 2</td></tr>
<tr><td><code>F-09</code></td><td>View daily clinic queue filtered by date/doctor/status</td><td>Receptionist</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-10</code></td><td>Confirm, check in, reschedule, or cancel patient bookings</td><td>Receptionist</td><td>Must</td><td>Iter 2</td></tr>
<tr><td><code>F-11</code></td><td>Create a walk-in appointment at the front desk</td><td>Receptionist</td><td>Should</td><td>Iter 2</td></tr>
<tr><td><code>F-12</code></td><td>Create, edit, and deactivate doctors and specialties</td><td>Admin</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-13</code></td><td>Configure weekly doctor shifts &amp; bookable time slots</td><td>Admin</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-14</code></td><td>Manage staff/user accounts (create Receptionist, lock/unlock)</td><td>Admin</td><td>Should</td><td>Iter 2</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — listing database tables as Actors or forgetting the <code>Guest</code> actor.</strong> Many first-time teams write "Actors: Patient, Doctor, Appointment, Database". An Appointment cannot click a button! Just as common is omitting <code>Guest</code>, which causes developers to build only logged-in pages and forget what happens when an unauthenticated visitor opens the home page or clicks Book.</p></div>

<h3>3. Comparing against existing market products: your differentiation (CQ1.2)</h3>
<p>Constructive Question <strong>CQ1.2</strong> is one of the most frequent panel questions: <em>"How is your product different from similar products already on the market?"</em> If your team answers "Ours is basically BookingCare or Medpro, just simpler and uglier", the lecturer immediately sees you have not understood the real problem domain. You do <strong>not</strong> need to invent a billion-dollar AI feature to answer CQ1.2 well — you need to pick a <strong>realistic target segment</strong> and solve one concrete pain point cleanly within a single semester.</p>

<table>
<thead>
<tr><th>Dimension</th><th>Paper notebook / Zalo messages (common at small clinics)</th><th>Large multi-hospital booking marketplaces</th><th>ClinicBook (WDP301 — Group G03)</th></tr>
</thead>
<tbody>
<tr><td><strong>Target user</strong></td><td>One small private clinic</td><td>Patients searching across dozens of large hospitals</td><td>One small-to-medium private clinic running its own web desk</td></tr>
<tr><td><strong>Real-time slot visibility</strong></td><td>None — patient texts and waits for staff reply</td><td>High, but tied to marketplace listing rules</td><td>Direct live slot view generated from the clinic Admin&#39;s own shift schedule</td></tr>
<tr><td><strong>Double-booking prevention</strong></td><td>Error-prone manual checking in chat/Excel</td><td>Handled by large platform infrastructure</td><td>Hard backend + DB partial unique index on <code>(doctorId, slotDate, slotTime)</code> with <code>partialFilterExpression</code> for <code>status &isin; {PENDING, CONFIRMED}</code> (our "Jewel")</td></tr>
<tr><td><strong>Front-desk check-in &amp; walk-ins</strong></td><td>Separate notebook, out of sync with online chats</td><td>Marketplace rarely owns the clinic&#39;s internal desk queue</td><td>Unified queue where Receptionist confirms online bookings AND adds walk-in patients on the same slot pool</td></tr>
<tr><td><strong>Cancellation &amp; slot recovery</strong></td><td>Staff often forgets to reopen cancelled slots</td><td>Rigid platform policies</td><td>Automated 2-hour cutoff rule that immediately frees cancelled slots back to the public calendar</td></tr>
</tbody>
</table>

<p>Notice how honest and defensible that comparison is: no fabricated pricing numbers, no made-up market share percentages — just clear operational differences that your 3-to-5-student team can genuinely build and demo live in 45 minutes.</p>

<h3>4. User Stories and Given/When/Then Acceptance Criteria</h3>
<p>Think of a restaurant kitchen. A <strong>User Story</strong> is the order slip sent to the chef (<em>who</em> wants <em>what dish</em> and <em>why</em>). <strong>Acceptance Criteria (AC)</strong> are the plating checklist the head chef inspects before the plate leaves the pass (broth steaming hot, zero scallions, two slices of pork). Without Acceptance Criteria, the backend dev codes one behavior, the frontend dev expects another, QA tests a third, and the lecturer grades a fourth.</p>

<p><strong>Standard User Story syntax:</strong></p>
<blockquote><p><strong>As a</strong> &lt;actor&gt;, <strong>I want</strong> &lt;concrete goal/action&gt;, <strong>so that</strong> &lt;real business benefit&gt;.</p></blockquote>

<p>Always test every story against the <strong>INVEST</strong> mnemonic:</p>
<ul>
  <li><strong>I — Independent:</strong> Can be developed and tested without waiting for three unrelated features.</li>
  <li><strong>N — Negotiable:</strong> Describes the user&#39;s goal, leaving UI/implementation details open for team discussion — for example, <code>US-01</code> asks to <em>"book an available 30-minute time slot"</em> without forcing the frontend into a dropdown vs. a clickable calendar grid, so FE and BE can negotiate the cleanest design.</li>
  <li><strong>V — Valuable:</strong> Delivers visible value to an actor — never write <em>"so that I can use this feature"</em> (circular) or <em>"As a Developer, I want to create a Mongoose model"</em> (that is a technical subtask, not a User Story).</li>
  <li><strong>E — Estimable:</strong> Clear enough for the team to estimate effort in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a> — for example, once <code>US-01</code> locks the 30-minute slot size, symptom note field, and single-active-booking rule, BE and FE can estimate the slice realistically instead of guessing.</li>
  <li><strong>S — Small:</strong> Fits comfortably inside a single WDP301 iteration (split giant epics like "Manage all appointments" into Book, View, Cancel, and Check-in).</li>
  <li><strong>T — Testable:</strong> Paired with concrete <strong>Given / When / Then</strong> Acceptance Criteria so anyone can pass/fail it objectively.</li>
</ul>

<div class="callout warn"><strong>Example of a story violating INVEST — and how to split it:</strong><br>
<em>Bad story:</em> <code>"As a User, I want to manage all appointments, so that the clinic works smoothly."</code><br>
<strong>Why it fails:</strong> Breaks <strong>S (Small)</strong> by packing four workflows across two roles into one giant epic; breaks <strong>E (Estimable)</strong> because nobody can tell if it takes 2 days or 3 weeks; breaks <strong>T (Testable)</strong> because "works smoothly" cannot be tested; and mixes roles under a vague "User".<br>
<strong>How to split it cleanly:</strong> Break it into four focused stories — <code>US-01 (F-05)</code> Patient books an available 30-min slot without double-booking · <code>F-06</code> Patient views their own appointments · <code>US-02 (F-07)</code> Patient cancels their own appointment (&ge; 2 hours before start) · <code>US-03 (F-10)</code> Receptionist confirms or checks in an appointment from the daily queue. Each slice has one actor, fits one iteration, and has objective pass/fail rules.</div>

<p><strong>Writing bulletproof Acceptance Criteria (Given / When / Then):</strong> Every <code>Must</code> User Story needs at least <strong>three angles</strong> — not just the happy path (see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-1-ticket">Agile Teamwork 2.1 — Writing tickets anyone can pick up</a>):</p>
<ol>
  <li><strong>Happy Path:</strong> Normal valid input succeeds and produces an observable state change.</li>
  <li><strong>Validation / Business Rule Path:</strong> Invalid input or violated rule (like double booking or cancelling 30 minutes before start) is rejected with a clear status code and message, leaving data intact.</li>
  <li><strong>Authorization / Ownership Path:</strong> Wrong role or attempting to modify another user&#39;s resource is blocked (<code>401</code> or <code>403</code>).</li>
</ol>

<div class="callout ok"><strong>Quick reference for beginners — HTTP status codes &amp; security terms used below:</strong>
<ul>
  <li><strong><code>401</code> vs. <code>403</code>:</strong> <code>401</code> = not logged in (missing/expired session or token); <code>403</code> = already logged in, but lacks the required role or does not own the target record.</li>
  <li><strong><code>409</code> vs. <code>422</code>:</strong> <code>409</code> = state/business-rule conflict with current server data (slot already booked, or cancelling within 2 hours of start); <code>422</code> = valid JSON syntax, but invalid field values (e.g., shift <code>endTime</code> earlier than <code>startTime</code>).</li>
  <li><strong><code>JWT</code> &amp; <code>IDOR</code> (preview):</strong> A <code>JWT</code> is the signed login token proving who called the API; <code>IDOR</code> is the flaw where a backend forgets to verify record ownership on an ID parameter. Full details are taught in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3 (REST API Contract)</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2 (Securing the API)</a>.</li>
</ul></div>

<p>Here is how Group G03 writes <strong>US-01 (Core Jewel: Book an available slot)</strong> and <strong>US-02 (Cancel own appointment)</strong> directly inside a GitLab Issue so BE, FE, and QA read one single source of truth:</p>

<pre><code class="language-text">### US-01 (Feature F-05 · Priority: Must · Iteration 1)
As a Patient,
I want to book an available 30-minute time slot with a doctor,
so that my examination slot is reserved without double-booking.

Acceptance Criteria (Given / When / Then):
1. [Happy Path]
   Given Dr. An has slot 08:30 tomorrow available and I am logged in as a Patient,
   When I submit the booking form with a valid symptom note,
   Then the system creates a PENDING appointment, shows a confirmation code,
   and marks 08:30 unavailable for all other users.

2. [Business Rule — Double Booking]
   Given another patient already holds a PENDING or CONFIRMED booking for Dr. An at 08:30 tomorrow,
   When I submit a booking request for that exact same slot,
   Then the backend rejects it with HTTP 409 Conflict ("Slot already booked")
   and keeps strictly one active appointment in the database.

3. [Authorization — Guest Redirect]
   Given I am a Guest who has not logged in,
   When I open /book/:doctorId or click Confirm Booking,
   Then the app redirects me to /login and preserves my return URL.

---

### US-02 (Feature F-07 · Priority: Must · Iteration 2)
As a Patient,
I want to cancel my own upcoming appointment before the cutoff time,
so that the slot is freed for other patients.

Acceptance Criteria (Given / When / Then):
1. [Happy Path]
   Given my CONFIRMED appointment starts more than 2 hours from now,
   When I click Cancel and provide a cancellation reason,
   Then the appointment status updates to CANCELLED and the time slot reopens immediately.

2. [Business Rule — Cutoff Violation]
   Given my appointment starts in 30 minutes (less than the 2-hour cutoff),
   When I attempt to cancel it,
   Then the backend returns HTTP 409 Conflict explaining that late cancellations require contacting Reception.

3. [Authorization — Ownership / Anti-IDOR]
   Given I am logged in as Patient B,
   When I send a cancel request targeting Patient A&#39;s appointment ID,
   Then the backend returns HTTP 403 Forbidden and leaves Patient A&#39;s record untouched.</code></pre>

<p>Notice how every single <code>Given / When / Then</code> block later converts 1-to-1 into an automated API test in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a> and a formal Use Case alternative/exception flow in your SRS (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — writing vague Acceptance Criteria like "booking works smoothly and fast" or testing only the Happy Path.</strong> When an AC says "works well", QA has no objective pass/fail rule and developers skip edge cases like concurrent booking or ownership checks. Every <code>Must</code> story in WDP301 MUST explicitly define what happens when input is bad, when a business rule is broken, and when an unauthorized user calls the endpoint.</p></div>

<h3>5. Functional vs. Non-Functional Requirements — and the attacker&#39;s angle</h3>
<p>Imagine buying a motorbike. <strong>Functional Requirements (FR)</strong> describe <em>what the bike does</em>: starts the engine, accelerates, brakes, flashes turn signals. <strong>Non-Functional Requirements (NFR)</strong> describe <em>how well, how safely, and under what constraints</em> it does those things: anti-theft lock, brake stopping quality, weather durability, fuel efficiency. A student app with only FR works on a quiet laptop demo and collapses the moment a lecturer opens DevTools or tests a wrong role.</p>

<table>
<thead>
<tr><th>Category</th><th>Type</th><th>Vague / Untestable (Avoid)</th><th>Concrete &amp; Verifiable for ClinicBook (Use this)</th></tr>
</thead>
<tbody>
<tr><td>Booking slot</td><td>FR</td><td>Users can book doctors</td><td>Patient selects doctor + date + free 30-min slot and submits symptom note to create a <code>PENDING</code> appointment.</td></tr>
<tr><td>Security &amp; Auth</td><td>NFR</td><td>The system must be secure</td><td>Passwords hashed with <code>bcrypt</code>; JWT verified on every protected Express route; role guard blocks cross-role calls (<code>403</code>); ownership check ensures Patient only reads/cancels records where <code>appointment.patientId === req.user.id</code> (implemented in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>).</td></tr>
<tr><td>Data Integrity</td><td>NFR</td><td>No duplicate bookings</td><td>A <strong>partial unique index</strong> on <code>(doctorId, slotDate, slotTime)</code> with <code>partialFilterExpression</code> for <code>status &isin; {PENDING, CONFIRMED}</code> (or explicitly releasing the slot document back to free on cancellation) guarantees at most one active booking per slot even under simultaneous requests. Why a <em>partial</em> index? A plain unique index would permanently block re-booking a slot after a cancellation, contradicting our AC that cancelled slots reopen immediately.</td></tr>
<tr><td>Usability &amp; Responsive</td><td>NFR</td><td>Pretty and easy to use</td><td>Responsive layout (React + Bootstrap/React-Bootstrap per FLM) usable on both desktop and mobile viewports without horizontal overflow; every form displays clear field-level validation messages.</td></tr>
<tr><td>Performance / Scalability</td><td>NFR</td><td>The site loads very fast</td><td>List endpoints (doctors, daily queue, appointment history) support server-side pagination (<code>page</code>, <code>limit</code>) instead of returning unbounded collections in a single response.</td></tr>
<tr><td>Auditability</td><td>NFR</td><td>Keep history of changes</td><td>Every appointment stores <code>createdAt</code>, <code>updatedAt</code>, status transition timestamps, and cancellation reason so Receptionist and Admin can trace changes.</td></tr>
</tbody>
</table>

<p><strong>Attacker&#39;s angle &amp; "What-if" scenario right at requirements time:</strong> Suppose your team writes only the functional requirement <em>"Patient opens <code>/my-appointments/:id</code> to view details and cancel the appointment"</em> and forgets the NFR/AC ownership rule. Three weeks later, the backend dev writes <code>Appointment.findById(req.params.id)</code> without checking who owns it. That creates a classic <strong>IDOR (Insecure Direct Object Reference)</strong> vulnerability — <strong>IDOR is BOLA (Broken Object Level Authorization), ranked #1 in the OWASP API Security Top 10</strong>: any attacker can register a free Patient account, log in, grab a valid JWT, and simply change the <code>:id</code> in the URL or API call to read private patient symptoms and cancel other people&#39;s appointments! Writing the ownership constraint into your Acceptance Criteria and Permission Matrix <em>today</em> prevents the bug before a single line of Express code is written.</p>

<h3>6. MoSCoW prioritization: protecting your 4 iterations from scope creep</h3>
<p>At the start of <strong>Iteration 1</strong> (FLM Sessions 7–18), student teams often get ambitious: "Let&#39;s add VNPay payment, an AI symptom checker, live video calls, SMS OTP, and a dark-mode mobile app!" By the end of <strong>Iteration 1</strong>, nothing integrates and On-going Assessment 1 is in trouble. Professional teams prevent scope creep using <strong>MoSCoW prioritization</strong> — sorting every requirement into four strict buckets:</p>

<table>
<thead>
<tr><th>Bucket</th><th>Meaning</th><th>Role in WDP301 (60 sessions / 4 iterations)</th><th>ClinicBook (Group G03) examples</th></tr>
</thead>
<tbody>
<tr><td><strong>M — Must have</strong></td><td>Non-negotiable core</td><td>Without these, the app cannot deliver its core value or "jewel". Target <strong>Iteration 1–2</strong>.</td><td>Browse doctors/slots (<code>F-01/02</code>), Auth (<code>F-03/04</code>), Book without double-booking (<code>F-05</code>), My Appointments &amp; Cancel (<code>F-06/07</code>), Receptionist queue &amp; check-in (<code>F-09/10</code>), Admin doctors &amp; shifts (<code>F-12/13</code>).</td></tr>
<tr><td><strong>S — Should have</strong></td><td>Important, not day-1 blocking</td><td>High value; scheduled right after Must-haves stabilize (<strong>Iteration 2</strong>).</td><td>Search &amp; filter doctors (<code>F-08</code>), Walk-in booking at front desk (<code>F-11</code>), Manage staff/user lock status (<code>F-14</code>).</td></tr>
<tr><td><strong>C — Could have</strong></td><td>Nice-to-have polish</td><td>Only built in <strong>Iteration 3</strong> if all Must + Should features are tested and green.</td><td>Doctor post-visit rating, CSV export of daily appointments, React Native mobile companion for Patients.</td></tr>
<tr><td><strong>W — Won&#39;t have (this release)</strong></td><td>Explicitly out of scope</td><td>Agreed with the lecturer in Sessions 5–6 to shield the team from scope creep at Final Defense.</td><td>Live bank/card payment gateway, WebRTC video consultation, AI diagnosis, national EHR integration.</td></tr>
</tbody>
</table>

<div class="callout warn"><strong>Golden rule for WDP301 defense:</strong> Always write the <strong>Won&#39;t have</strong> list down and confirm it with your lecturer during Initiation. When a defense panelist asks "Why didn&#39;t you build online payment?", pointing to your agreed MoSCoW table shows mature project scoping rather than an accidental omission.</div>

<h3>7. Screen List, Screen Flow, and Role Permission Matrix (CQ2.2)</h3>
<p>Constructive Question <strong>CQ2.2</strong> asks: <em>"What screens and features does your system have, what is the purpose of each, and how are they related?"</em> Listing features without screens leaves frontend and backend misaligned; drawing screens without a flow creates dead-end pages.</p>

<p><strong>First, build the complete Screen List (<code>SCR-01</code> to <code>SCR-11</code>) for ClinicBook:</strong></p>

<table>
<thead>
<tr><th>Screen ID</th><th>React Route</th><th>Screen Name &amp; Purpose</th><th>Features served</th><th>Entry?</th></tr>
</thead>
<tbody>
<tr><td><code>SCR-01</code></td><td><code>/</code></td><td>Home &amp; Doctor Directory — browse and filter clinic doctors</td><td><code>F-01</code>, <code>F-08</code></td><td>Yes</td></tr>
<tr><td><code>SCR-02</code></td><td><code>/doctors/:id</code></td><td>Doctor Detail &amp; Available Slots — pick date and open 30-min slot</td><td><code>F-02</code></td><td>No</td></tr>
<tr><td><code>SCR-03</code></td><td><code>/login</code></td><td>Login &amp; Patient Registration — authenticate and route by role</td><td><code>F-03</code>, <code>F-04</code></td><td>Yes</td></tr>
<tr><td><code>SCR-04</code></td><td><code>/book/:doctorId</code></td><td>Booking Confirmation — enter symptom note and lock slot ("Jewel")</td><td><code>F-05</code></td><td>No</td></tr>
<tr><td><code>SCR-05</code></td><td><code>/my-appointments</code></td><td>My Appointments — list personal bookings and live status</td><td><code>F-06</code></td><td>No</td></tr>
<tr><td><code>SCR-06</code></td><td><code>/my-appointments/:id</code></td><td>Appointment Detail &amp; Cancel — inspect own booking and cancel (&ge; 2h)</td><td><code>F-07</code></td><td>No</td></tr>
<tr><td><code>SCR-07</code></td><td><code>/staff/queue</code></td><td>Receptionist Daily Queue — filter today&#39;s bookings &amp; add walk-in</td><td><code>F-09</code>, <code>F-11</code></td><td>No</td></tr>
<tr><td><code>SCR-08</code></td><td><code>/staff/appointments/:id</code></td><td>Receptionist Process &amp; Check-in — confirm, check in, reschedule, cancel</td><td><code>F-10</code></td><td>No</td></tr>
<tr><td><code>SCR-09</code></td><td><code>/admin/doctors</code></td><td>Admin Doctor &amp; Specialty CRUD — add/edit/deactivate doctors</td><td><code>F-12</code></td><td>No</td></tr>
<tr><td><code>SCR-10</code></td><td><code>/admin/schedules</code></td><td>Admin Shift Configuration — define weekly shifts &amp; bookable slots</td><td><code>F-13</code></td><td>No</td></tr>
<tr><td><code>SCR-11</code></td><td><code>/admin/users</code></td><td>Admin User &amp; Role Management — create Receptionist, lock accounts</td><td><code>F-14</code></td><td>No</td></tr>
</tbody>
</table>

<p><strong>Second, map the Screen Flow across all three actor journeys</strong> so every screen is reachable from an entry screen (<code>SCR-01</code> or <code>SCR-03</code>) and has a clear next step:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Public &rarr; Patient Booking Journey</div><div class="lz-nsub"><code>SCR-01</code> (Home/Doctors) &rarr; <code>SCR-02</code> (Doctor &amp; Slots) &rarr; if Guest, redirect to <code>SCR-03</code> (Login/Register) &rarr; <code>SCR-04</code> (Confirm Booking) &rarr; <code>SCR-05</code> (My Appointments) &harr; <code>SCR-06</code> (Detail &amp; Cancel).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Receptionist Operations Journey</div><div class="lz-nsub"><code>SCR-03</code> (Login as Receptionist) &rarr; <code>SCR-07</code> (Daily Queue &amp; Walk-in Creation) &harr; <code>SCR-08</code> (Confirm / Check-in / Reschedule / Cancel).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Admin Configuration Journey</div><div class="lz-nsub"><code>SCR-03</code> (Login as Admin) &rarr; <code>SCR-09</code> (Doctors &amp; Specialties) &harr; <code>SCR-10</code> (Weekly Shifts &amp; Slots) &harr; <code>SCR-11</code> (Staff &amp; User Accounts).</div></div></div>
</div>

<p><strong>Third, lock down the Screen &times; Role Permission Matrix</strong> (this feeds directly into React Protected Routes in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Lesson 4.2</a> and Express role middleware in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>):</p>

<table>
<thead>
<tr><th>Screen</th><th>Guest</th><th>Patient</th><th>Receptionist</th><th>Admin</th></tr>
</thead>
<tbody>
<tr><td><code>SCR-01</code> Home &amp; Doctors (<code>/</code>)</td><td>Allow</td><td>Allow</td><td>Allow</td><td>Allow</td></tr>
<tr><td><code>SCR-02</code> Doctor &amp; Slots (<code>/doctors/:id</code>)</td><td>Allow (view only)</td><td>Allow</td><td>Allow (view)</td><td>Allow (view)</td></tr>
<tr><td><code>SCR-03</code> Login / Register (<code>/login</code>)</td><td>Allow</td><td>Redirect <code>/my-appointments</code></td><td>Redirect <code>/staff/queue</code></td><td>Redirect <code>/admin/doctors</code></td></tr>
<tr><td><code>SCR-04</code> Confirm Booking (<code>/book/:doctorId</code>)</td><td>Redirect <code>/login</code></td><td><strong>Allow</strong></td><td>Deny (<code>403</code>)</td><td>Deny (<code>403</code>)</td></tr>
<tr><td><code>SCR-05 / SCR-06</code> My Appointments &amp; Cancel</td><td>Redirect <code>/login</code></td><td><strong>Allow (own records only)</strong></td><td>Deny (<code>403</code>)</td><td>Deny (<code>403</code>)</td></tr>
<tr><td><code>SCR-07 / SCR-08</code> Staff Queue &amp; Check-in</td><td>Redirect <code>/login</code></td><td>Deny (<code>403</code>)</td><td><strong>Allow</strong></td><td>Deny (<code>403</code>)</td></tr>
<tr><td><code>SCR-09 / SCR-10 / SCR-11</code> Admin Console</td><td>Redirect <code>/login</code></td><td>Deny (<code>403</code>)</td><td>Deny (<code>403</code>)</td><td><strong>Allow</strong></td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Real-world connection on <code>cuongthai.com</code>:</strong> In full-stack web apps with a separate frontend and backend — like <code>cuongthai.com</code> (which runs a Next.js frontend, a Node.js + Express backend, and an internal Jira-like project tool called <strong>CT Work</strong>) — frontend routing keeps the interface organized, while real access control must always be enforced on the Express backend so no one can bypass permissions by typing a URL or calling API endpoints directly.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Security by hiding buttons" (only hiding sidebar links in React without guarding routes and backend APIs).</strong> If you only hide the "Admin" menu link from a Patient, anyone can type <code>/admin/doctors</code> into the browser address bar or send <code>POST /api/v1/doctors</code> from Postman and succeed. Your Permission Matrix must be enforced at <em>both</em> layers: React Router Protected Routes for user experience, and Express <code>requireAuth</code> + <code>requireRole</code> + ownership checks for real security.</p></div>

<h3>8. Deliverable template: Requirements Discovery &amp; Q&amp;A Pack + Self-check against FLM&#39;s 4 CQs</h3>
<p>Before moving on to writing the full SRS document in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a>, save this filled-in discovery pack inside <code>01_SRS/</code> on OneDrive (a standalone Markdown copy is also saved at <code>chay/wdp301-d1-4-thu-thap-yeu-cau/mau-bo-thu-thap-yeu-cau-clinic.md</code>). These confirmed requirements, User Stories, Q&amp;A entries, and Screen List are not extra busywork — they serve as direct input to your <strong>On-going Assessment</strong> deliverables (SRS, SDS, Tasks/Issues Log) and define the screens and features evaluated for each student&#39;s <strong>LOC</strong> (per FLM, LOC is graded by screen/feature complexity and quality — up to 180 rated LOC per student per On-going Assessment and 720 rated LOC at Final Presentation — not raw line count). Copy the pack below and replace the ClinicBook details with your own capstone topic:</p>

<pre><code class="language-text"># Requirements Discovery &amp; Q&amp;A Pack — Group G03 (ClinicBook)
- Course: WDP301 (FPT University) | Phase: Sessions 5-10 (Initiation -&gt; Iteration 1)
- Responsible (R): Dev B (BA) | Accountable (A): Dev A (Leader) | Consulted (C): BE, FE/QA, Doc

## 1. Customer (Lecturer) Q&amp;A Log
| ID    | Topic | Question asked                                             | Confirmed answer                                   | Impact on system                                                                                          |
|-------|-------|------------------------------------------------------------|----------------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| QA-01 | Scope | Can Guest browse doctors and free slots before logging in? | Yes; require login only when clicking Book.        | SCR-01/02 public; SCR-04 redirects to /login.                                                             |
| QA-02 | Jewel | Max active patients per 30-min doctor slot?                | Strictly 1 active (PENDING or CONFIRMED).          | Partial unique index on (doctorId, date, time) with partialFilterExpression: status in {PENDING,CONFIRMED}|
|       |       |                                                            |                                                    | (a plain unique index would block re-booking after cancellation, breaking the AC).                        |
| QA-03 | Rule  | Latest time a Patient may self-cancel an appointment?      | At least 2 hours before start; else call desk.     | F-07 returns HTTP 409 Conflict if &lt; 2 hours left.                                                         |
| QA-04 | Scope | Include online bank payment or full medical records (EHR)? | No; list under Won&#39;t have to protect 1-term scope. | Frozen in MoSCoW Won&#39;t have column.                                                                       |

## 2. Market Differentiation Summary (CQ1.2)
- Paper/Zalo: high double-booking risk, no live slot view, manual status tracking.
- Large marketplaces: built for multi-hospital listing, not internal front-desk queues.
- ClinicBook G03: unifies online patient self-booking + walk-in front-desk queue on one
  live slot pool, backed by a partial unique index for active bookings and 4-role access control.

## 3. MoSCoW Scope Snapshot
- Must (Iter 1-2): F-01..F-07, F-09, F-10, F-12, F-13
- Should (Iter 2): F-08 (search/filter), F-11 (walk-in), F-14 (user/staff management)
- Could (Iter 3 if time allows): Doctor rating, CSV export, React Native Patient view
- Won&#39;t (out of scope): Bank payment gateway, video call, AI diagnosis</code></pre>

<div class="callout ok"><strong>Self-check checklist based on FLM&#39;s 4 CQs (input to On-going docs &amp; LOC):</strong>
<ul>
  <li><strong>Complete, logical Actors (CQ1.1):</strong> Every user role is distinct (including <code>Guest</code> if public browsing exists), with no data entities mistakenly listed as actors.</li>
  <li><strong>Honest differentiation (CQ1.2):</strong> Clear comparison against existing tools plus at least one concrete "jewel" business rule.</li>
  <li><strong>Clear, testable User Stories &amp; AC (CQ2.1):</strong> Proper <code>As a / I want / so that</code> plus <code>Given / When / Then</code> covering error and authorization cases.</li>
  <li><strong>Zero gaps in Screen Flow &amp; Permissions (CQ2.2):</strong> Every feature maps to a screen, every screen is reachable from entry points, and every screen specifies which roles are allowed or blocked.</li>
  <li><strong>Realistic MoSCoW boundaries:</strong> Clear <code>Must</code> slice for Iteration 1 and an agreed <code>Won&#39;t have</code> list so the team ships working code on schedule.</li>
  <li><strong>Templates &amp; LOC rules:</strong> Cross-check against the SRS and document templates distributed by your lecturer, and ask your lecturer for your class&#39;s LOC conversion table.</li>
</ul></div>

<h3>9. Automate the consistency check: Node.js scripts auditing the Actor &times; Feature &times; Screen matrix (live code &amp; real output)</h3>
<p>In real projects — and especially in WDP301 groups of 3–5 students — someone adds a feature in the Actor table ("Export monthly revenue report") and forgets to draw a screen for it, or someone draws a screen and gives it the wrong <code>allowedRoles</code>. Instead of hunting through 15 pages of Word tables by eye at 1 AM before review, let Node.js check your entire requirements model in 50 milliseconds!</p>

<p><strong>Step 1 — Represent your requirements matrix in structured JSON (<code>clinic-requirements.json</code>):</strong> Below is an excerpt of the exact JSON file used by our live scripts (full file at <code>chay/wdp301-d1-4-thu-thap-yeu-cau/clinic-requirements.json</code>):</p>

<pre><code class="language-json">{
  "project": "ClinicBook — Dat lich kham phong kham (Nhom G03)",
  "actors": [
    { "id": "guest", "name": "Khach vang lai (Guest)" },
    { "id": "patient", "name": "Benh nhan (Patient)" },
    { "id": "receptionist", "name": "Le tan (Receptionist)" },
    { "id": "admin", "name": "Quan tri vien (Admin)" }
  ],
  "features": [
    { "id": "F-05", "name": "Dat lich kham (chong trung khung gio — Vien ngoc)", "actors": ["patient"], "moscow": "Must", "iteration": 1 }
  ],
  "screens": [
    {
      "id": "SCR-04",
      "route": "/book/:doctorId",
      "name": "Xac nhan dat lich kham",
      "entry": false,
      "allowedRoles": ["patient"],
      "features": ["F-05"],
      "next": ["SCR-05"]
    }
  ]
}</code></pre>

<p><strong>Required JSON fields for your own project:</strong> When adapting this file for your capstone, include these fields so both audit scripts can parse every rule cleanly:</p>

<table>
<thead>
<tr><th>JSON field</th><th>Meaning &amp; how the scripts use it</th></tr>
</thead>
<tbody>
<tr><td><code>actors[]</code> (<code>id</code>, <code>name</code>)</td><td>Master list of system roles; every feature&#39;s <code>actors</code> and screen&#39;s <code>allowedRoles</code> must match an ID here.</td></tr>
<tr><td><code>features[]</code> (<code>id</code>, <code>name</code>, <code>actors</code>, <code>moscow</code>, <code>iteration</code>)</td><td>Numbered feature list linked to owning actors, MoSCoW priority, and target iteration.</td></tr>
<tr><td><code>screens[].entry</code></td><td>Boolean (<code>true</code>/<code>false</code>) marking entry screens (e.g., <code>/</code>, <code>/login</code>) where Script 02 starts BFS traversal.</td></tr>
<tr><td><code>screens[].allowedRoles</code></td><td>Actor IDs permitted to open the screen; Script 01 verifies every actor of each feature on the screen is listed here.</td></tr>
<tr><td><code>screens[].features</code></td><td>Feature IDs (<code>F-xx</code>) served by this screen; an empty list triggers a ghost screen error, and any unreferenced feature triggers an orphan feature error.</td></tr>
<tr><td><code>screens[].next</code></td><td>Target screen IDs (<code>SCR-xx</code>) navigable from this screen; Script 02 walks these edges with BFS to catch isolated screens and broken links.</td></tr>
<tr><td><code>userStories[]</code></td><td>List of stories (<code>id</code>, <code>featureId</code>, <code>moscow</code>, <code>statement</code>, <code>acceptanceCriteria</code>) checked for <code>As a/an ..., I want ..., so that ...</code> and <code>Given / When / Then</code>.</td></tr>
<tr><td><code>userStories[].acceptanceCriteria[].kind</code></td><td>Scenario tag: <code>"happy"</code>, <code>"error"</code>, or <code>"auth"</code>. Every <code>Must</code> story must include at least one <code>"error"</code> or <code>"auth"</code> criterion.</td></tr>
</tbody>
</table>

<div class="callout ok"><strong>How to run both scripts on your machine:</strong> Install <strong>Node.js 22 LTS</strong> (zero <code>npm install</code> required), place <code>clinic-requirements.json</code> in the <strong>same folder</strong> right next to both <code>.mjs</code> scripts, open a terminal in that folder, and run:<br>
<code>node 01-kiem-ma-tran-yeu-cau.mjs</code><br>
<code>node 02-kiem-screen-flow-va-story.mjs</code></div>

<p><strong>Step 2 — Run Script 1 (<code>01-kiem-ma-tran-yeu-cau.mjs</code>) to audit Actor &times; Feature &times; Screen consistency:</strong> This script uses only built-in Node.js modules (works on Node 22 LTS with zero npm packages). It checks four classic errors: <em>orphan features</em> (features with no screen), <em>ghost screens</em> (screens serving zero features), <em>idle actors</em>, and <em>permission mismatches</em> (an actor owns a feature, yet is missing from the screen&#39;s <code>allowedRoles</code>). To prove the checker actually catches mistakes, the script runs twice — first on our clean ClinicBook G03 spec, then on a deliberately broken copy:</p>

<pre><code class="language-javascript">import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(__dirname, &#39;clinic-requirements.json&#39;);
const spec = JSON.parse(fs.readFileSync(dataPath, &#39;utf8&#39;));

function auditMatrix(model) {
  const errors = [];
  const actorIds = new Set(model.actors.map((a) =&gt; a.id));
  const featureById = new Map(model.features.map((f) =&gt; [f.id, f]));
  const screensByFeature = new Map(model.features.map((f) =&gt; [f.id, []]));
  const featuresByActor = new Map(model.actors.map((a) =&gt; [a.id, []]));

  <span class="tok-comment">// 1. Map features to actors and verify every actor exists</span>
  for (const feat of model.features) {
    if (!feat.actors || feat.actors.length === 0) {
      errors.push(&#96;[&#36;{feat.id}] Khong co actor nao so huu chuc nang "&#36;{feat.name}"&#96;);
      continue;
    }
    for (const actorId of feat.actors) {
      if (!actorIds.has(actorId)) {
        errors.push(&#96;[&#36;{feat.id}] Tro toi actor khong ton tai "&#36;{actorId}"&#96;);
      } else {
        featuresByActor.get(actorId).push(feat.id);
      }
    }
  }

  <span class="tok-comment">// 2. Detect declared actors that own zero features</span>
  for (const [actorId, list] of featuresByActor.entries()) {
    if (list.length === 0) {
      errors.push(&#96;[ACTOR:&#36;{actorId}] Khai bao actor nhung khong co chuc nang nao&#96;);
    }
  }

  <span class="tok-comment">// 3. Inspect screens: ghost screens, unknown feature IDs, and role mismatches</span>
  for (const scr of model.screens) {
    if (!scr.features || scr.features.length === 0) {
      errors.push(&#96;[&#36;{scr.id}] Man hinh ma ("&#36;{scr.name}") khong phuc vu chuc nang nao&#96;);
      continue;
    }
    const allowed = new Set(scr.allowedRoles);
    for (const fid of scr.features) {
      const feat = featureById.get(fid);
      if (!feat) {
        errors.push(&#96;[&#36;{scr.id}] Gan ma chuc nang khong ton tai "&#36;{fid}"&#96;);
        continue;
      }
      screensByFeature.get(fid).push(scr.id);
      for (const actorId of feat.actors) {
        if (!allowed.has(actorId)) {
          errors.push(
            &#96;[&#36;{scr.id} &lt;-&gt; &#36;{fid}] Lech quyen: actor "&#36;{actorId}" can dung &#36;{fid} nhung khong co trong allowedRoles cua &#36;{scr.id}&#96;
          );
        }
      }
    }
  }

  <span class="tok-comment">// 4. Detect orphan features (no screen implements them)</span>
  for (const feat of model.features) {
    const linkedScreens = screensByFeature.get(feat.id) ?? [];
    if (linkedScreens.length === 0) {
      errors.push(
        &#96;[&#36;{feat.id}] Chuc nang mo coi (&#36;{feat.moscow}): "&#36;{feat.name}" khong co man hinh nao phuc vu&#96;
      );
    }
  }

  return { errors, screensByFeature, featuresByActor };
}

console.log(&#39;=== 1. MA TRAN ACTOR x CHUC NANG x MAN HINH (CLINICBOOK G03) ===&#39;);
const clean = auditMatrix(spec);
for (const feat of spec.features) {
  const scrs = clean.screensByFeature.get(feat.id).join(&#39;, &#39;) || &#39;(KHONG CO MAN)&#39;;
  console.log(
    &#96;&#36;{feat.id} | &#36;{feat.moscow.padEnd(6)} | Iter &#36;{feat.iteration} | Actors: &#36;{feat.actors.join(&#39;,&#39;).padEnd(13)} | Screens: &#36;{scrs}&#96;
  );
}
console.log(
  &#96;Tong ket ClinicBook G03: &#36;{spec.actors.length} actors, &#36;{spec.features.length} chuc nang, &#36;{spec.screens.length} man hinh -&gt; &#36;{clean.errors.length === 0 ? &#39;HOP LE (0 loi)&#39; : clean.errors.length + &#39; loi&#39;}&#96;
);

<span class="tok-comment">// Build a simulated broken spec with 3 classic student bugs to test trap detection</span>
const buggySpec = structuredClone(spec);
buggySpec.features.push({
  id: &#39;F-15&#39;,
  name: &#39;Xuat bao cao doanh thu theo thang&#39;,
  actors: [&#39;admin&#39;],
  moscow: &#39;Must&#39;,
  iteration: 2,
});
buggySpec.screens.push({
  id: &#39;SCR-12&#39;,
  route: &#39;/about-clinic&#39;,
  name: &#39;Trang gioi thieu tinh&#39;,
  entry: false,
  allowedRoles: [&#39;guest&#39;],
  features: [],
  next: [],
});
const scr04 = buggySpec.screens.find((s) =&gt; s.id === &#39;SCR-04&#39;);
scr04.allowedRoles = [&#39;admin&#39;];

console.log(&#39;&#92;n=== 2. THU BAT BAY TREN MA TRAN CO LOI (MO PHONG NHOM CHUA SOAT) ===&#39;);
const buggy = auditMatrix(buggySpec);
console.log(&#96;Phat hien &#36;{buggy.errors.length} loi:&#96;);
for (const err of buggy.errors) {
  console.log(&#96;  [FAIL] &#36;{err}&#96;);
}</code></pre>

<p>Real execution output (<code>node chay/wdp301-d1-4-thu-thap-yeu-cau/01-kiem-ma-tran-yeu-cau.mjs</code>):</p>
<div class="out">=== 1. MA TRAN ACTOR x CHUC NANG x MAN HINH (CLINICBOOK G03) ===
F-01 | Must   | Iter 1 | Actors: guest,patient | Screens: SCR-01
F-02 | Must   | Iter 1 | Actors: guest,patient | Screens: SCR-02
F-03 | Must   | Iter 1 | Actors: guest         | Screens: SCR-03
F-04 | Must   | Iter 1 | Actors: guest         | Screens: SCR-03
F-05 | Must   | Iter 1 | Actors: patient       | Screens: SCR-04
F-06 | Must   | Iter 1 | Actors: patient       | Screens: SCR-05
F-07 | Must   | Iter 2 | Actors: patient       | Screens: SCR-06
F-08 | Should | Iter 2 | Actors: guest,patient | Screens: SCR-01
F-09 | Must   | Iter 1 | Actors: receptionist  | Screens: SCR-07
F-10 | Must   | Iter 2 | Actors: receptionist  | Screens: SCR-08
F-11 | Should | Iter 2 | Actors: receptionist  | Screens: SCR-07
F-12 | Must   | Iter 1 | Actors: admin         | Screens: SCR-09
F-13 | Must   | Iter 1 | Actors: admin         | Screens: SCR-10
F-14 | Should | Iter 2 | Actors: admin         | Screens: SCR-11
Tong ket ClinicBook G03: 4 actors, 14 chuc nang, 11 man hinh -&gt; HOP LE (0 loi)

=== 2. THU BAT BAY TREN MA TRAN CO LOI (MO PHONG NHOM CHUA SOAT) ===
Phat hien 3 loi:
  [FAIL] [SCR-04 &lt;-&gt; F-05] Lech quyen: actor "patient" can dung F-05 nhung khong co trong allowedRoles cua SCR-04
  [FAIL] [SCR-12] Man hinh ma ("Trang gioi thieu tinh") khong phuc vu chuc nang nao
  [FAIL] [F-15] Chuc nang mo coi (Must): "Xuat bao cao doanh thu theo thang" khong co man hinh nao phuc vu</div>

<p><strong>Step 3 — Run Script 2 (<code>02-kiem-screen-flow-va-story.mjs</code>) to verify Screen Flow reachability and User Story quality:</strong> Using Breadth-First Search (BFS) from entry screens (<code>SCR-01</code>, <code>SCR-03</code>), this script checks that no screen is isolated and no navigation link points to a non-existent screen ID (note: BFS checks graph reachability from entry screens, not per-role navigation paths). It also audits every User Story for <code>As a/an ... I want ... so that ...</code> structure, <code>Given / When / Then</code> syntax, and ensures every <code>Must</code> story includes at least one error or authorization scenario:</p>

<pre><code class="language-javascript">import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const spec = JSON.parse(
  fs.readFileSync(path.join(__dirname, &#39;clinic-requirements.json&#39;), &#39;utf8&#39;)
);

function auditScreenFlow(screens) {
  const errors = [];
  const byId = new Map(screens.map((s) =&gt; [s.id, s]));
  const visited = new Set();
  const queue = [];

  for (const s of screens) {
    for (const target of s.next ?? []) {
      if (!byId.has(target)) {
        errors.push(&#96;[FLOW:&#36;{s.id}] Tro toi man hinh khong ton tai "&#36;{target}"&#96;);
      }
    }
    if (s.entry) {
      visited.add(s.id);
      queue.push(s.id);
    }
  }

  while (queue.length &gt; 0) {
    const id = queue.shift();
    const cur = byId.get(id);
    for (const target of cur.next ?? []) {
      if (!byId.has(target)) continue;
      if (!visited.has(target)) {
        visited.add(target);
        queue.push(target);
      }
    }
  }

  for (const s of screens) {
    if (!visited.has(s.id)) {
      errors.push(&#96;[FLOW:&#36;{s.id}] Man hinh bi co lap ("&#36;{s.name}") — khong co duong di tu entry screen&#96;);
    }
  }
  return { errors, reachableCount: visited.size, total: screens.length };
}

function auditUserStories(stories) {
  const errors = [];
  const storyPattern = /^As an? .+, I want .+, so that .+&#92;.&#36;/i;
  const gwtPattern = /Given .+, When .+, Then .+/i;

  for (const us of stories) {
    if (!storyPattern.test(us.statement)) {
      errors.push(&#96;[&#36;{us.id}] Sai mau "As a ..., I want ..., so that ..."&#96;);
    }
    const acList = us.acceptanceCriteria ?? [];
    if (acList.length &lt; 2) {
      errors.push(&#96;[&#36;{us.id}] Qua it Acceptance Criteria (can &gt;= 2 kich ban)&#96;);
    }
    let hasNegativeOrAuth = false;
    for (const ac of acList) {
      if (!gwtPattern.test(ac.text)) {
        errors.push(&#96;[&#36;{us.id}] AC khong dung cau truc Given / When / Then: "&#36;{ac.text.slice(0, 45)}..."&#96;);
      }
      if (ac.kind === &#39;error&#39; || ac.kind === &#39;auth&#39;) hasNegativeOrAuth = true;
    }
    if (us.moscow === &#39;Must&#39; &amp;&amp; !hasNegativeOrAuth) {
      errors.push(&#96;[&#36;{us.id}] Story Must-have chi co Happy Path, thieu kich ban loi hoac kiem quyen&#96;);
    }
  }
  return errors;
}

console.log(&#39;=== 1. KIEM SCREEN FLOW &amp; USER STORY (CLINICBOOK G03) ===&#39;);
const flowOk = auditScreenFlow(spec.screens);
const storyOk = auditUserStories(spec.userStories);
console.log(
  &#96;Screen Flow: di toi duoc &#36;{flowOk.reachableCount}/&#36;{flowOk.total} man hinh -&gt; &#36;{flowOk.errors.length === 0 ? &#39;HOP LE (0 loi)&#39; : flowOk.errors.length + &#39; loi&#39;}&#96;
);
console.log(
  &#96;User Stories: kiem &#36;{spec.userStories.length} story -&gt; &#36;{storyOk.length === 0 ? &#39;HOP LE (0 loi)&#39; : storyOk.length + &#39; loi&#39;}&#96;
);

<span class="tok-comment">// Simulate common student mistakes: isolated screen + broken edge + weak story/AC</span>
const badScreens = structuredClone(spec.screens);
badScreens.push({
  id: &#39;SCR-99&#39;,
  route: &#39;/admin/audit-logs&#39;,
  name: &#39;Nhat ky he thong (quen gan link)&#39;,
  entry: false,
  allowedRoles: [&#39;admin&#39;],
  features: [&#39;F-14&#39;],
  next: [&#39;SCR-404&#39;],
});
const badStories = [
  {
    id: &#39;US-99&#39;,
    featureId: &#39;F-05&#39;,
    moscow: &#39;Must&#39;,
    statement: &#39;Patient can book doctor slot.&#39;,
    acceptanceCriteria: [
      { kind: &#39;happy&#39;, text: &#39;Booking works fast and looks nice.&#39; }
    ]
  }
];

console.log(&#39;&#92;n=== 2. THU BAT BAY SCREEN FLOW &amp; USER STORY KEM ===&#39;);
const badFlowRes = auditScreenFlow(badScreens);
const badStoryRes = auditUserStories(badStories);
for (const e of [...badFlowRes.errors, ...badStoryRes]) {
  console.log(&#96;  [FAIL] &#36;{e}&#96;);
}</code></pre>

<p>Real execution output (<code>node chay/wdp301-d1-4-thu-thap-yeu-cau/02-kiem-screen-flow-va-story.mjs</code>):</p>
<div class="out">=== 1. KIEM SCREEN FLOW &amp; USER STORY (CLINICBOOK G03) ===
Screen Flow: di toi duoc 11/11 man hinh -&gt; HOP LE (0 loi)
User Stories: kiem 4 story -&gt; HOP LE (0 loi)

=== 2. THU BAT BAY SCREEN FLOW &amp; USER STORY KEM ===
  [FAIL] [FLOW:SCR-99] Tro toi man hinh khong ton tai "SCR-404"
  [FAIL] [FLOW:SCR-99] Man hinh bi co lap ("Nhat ky he thong (quen gan link)") — khong co duong di tu entry screen
  [FAIL] [US-99] Sai mau "As a ..., I want ..., so that ..."
  [FAIL] [US-99] Qua it Acceptance Criteria (can &gt;= 2 kich ban)
  [FAIL] [US-99] AC khong dung cau truc Given / When / Then: "Booking works fast and looks nice...."
  [FAIL] [US-99] Story Must-have chi co Happy Path, thieu kich ban loi hoac kiem quyen</div>

<h3>🎯 What the lecturer asks</h3>
<p>During Sessions 5–10 and On-going Assessment 1, your lecturer tests whether your team actually analyzed the problem or just copied a template. Practice these four exact FLM Constructive Questions (<strong>CQ1.1, CQ1.2, CQ2.1, CQ2.2</strong>):</p>
<ol>
  <li><strong>CQ1.1 — "Who interacts with your system? List every actor and their specific features."</strong><br>
    <em>Good answer:</em> "Our ClinicBook system has four distinct actors: <code>Guest</code> (browses doctors and free slots, registers/logs in), <code>Patient</code> (books a 30-min slot without double-booking, views own appointments, cancels &ge; 2 hours before start), <code>Receptionist</code> (views the daily queue, confirms/checks in/cancels, adds walk-in appointments), and <code>Admin</code> (manages doctors, specialties, weekly shifts, and staff accounts). Every feature has an ID from <code>F-01</code> to <code>F-14</code> mapped to screens."<br>
    <em>Weak answer:</em> "We have Users, Admin, and Appointments — users can book and Admin manages everything."<br>
    <em>Why:</em> Calling Appointments an actor mixes data with roles, omitting Guest misses public routing, and "manages everything" hides undefined scope.</li>
  <li><strong>CQ1.2 — "How does your product differ from similar booking apps already on the market?"</strong><br>
    <em>Good answer:</em> "Instead of competing with multi-hospital marketplaces, we focus on a single private clinic&#39;s internal workflow: patients self-book online and receptionists manage walk-ins and check-ins on the exact same live slot pool, backed by a hard anti-double-booking rule and automatic slot reopening when cancelled at least 2 hours ahead."<br>
    <em>Weak answer:</em> "It&#39;s like BookingCare, just smaller for a student project."<br>
    <em>Why:</em> Saying "smaller clone" shows zero product analysis; naming a concrete operational gap and your "jewel" rule proves real engineering judgment.</li>
  <li><strong>CQ2.1 — "How did you clarify and define requirements for the feature/screen you own?"</strong><br>
    <em>Good answer:</em> "Before coding <code>SCR-04</code> (Book Appointment), I prepared clarifying questions on slot capacity, cutoff time, and guest redirects, confirmed them in our Q&amp;A Log, and wrote <code>US-01</code> with three Given/When/Then Acceptance Criteria covering happy path, HTTP 409 double-booking rejection, and Guest login redirect."<br>
    <em>Weak answer:</em> "My teammate told me to build the booking form so I coded three input fields."<br>
    <em>Why:</em> CLO1 grades your personal ability to elicit and verify requirements for your own vertical slice — not blindly typing UI fields.</li>
  <li><strong>CQ2.2 — "What screens exist in your app, what is each screen&#39;s purpose, and how are they connected?"</strong><br>
    <em>Good answer:</em> "We have 11 screens (<code>SCR-01</code> to <code>SCR-11</code>) split across three role journeys — Public/Patient, Receptionist, and Admin — starting from entry screens <code>/</code> and <code>/login</code>. We verified the model with two Node.js scripts: Script 02 runs BFS from the entry screens to confirm there are no isolated screens or broken links (checking graph reachability, not per-role paths), and Script 01 audits the matrix to confirm zero orphan features, zero ghost screens, and no mismatch between feature actors and each screen&#39;s <code>allowedRoles</code>."<br>
    <em>Weak answer:</em> "We have Home, Login, Booking, and Admin pages — we&#39;ll add more screens later if needed."<br>
    <em>Why:</em> Unplanned screens lead to broken navigation, inconsistent routes between FE and BE, and missing features right before On-going review.</li>
</ol>

<div class="callout warn"><strong>Quick scenario quiz:</strong> Your team adds feature <code>F-15: Admin views monthly cancellation statistics</code> to the Actor &times; Feature table one day before On-going Assessment 1, and lists it as <code>Must have</code>, but no screen in the Screen List links to <code>F-15</code>. What problem does this create?<br>
<strong>A.</strong> A Ghost Screen<br>
<strong>B.</strong> An Orphan Feature (unmapped requirement with no UI entry point)<br>
<strong>C.</strong> An IDOR security flaw<br>
<strong>D.</strong> A broken BFS navigation edge<br>
<strong>Correct answer: B.</strong> An Orphan Feature appears in your requirements table (promising the lecturer you built it) while having zero screens or user journey attached — our Node script <code>01-kiem-ma-tran-yeu-cau.mjs</code> catches this automatically before review.</div>

<h3>How teams do this in industry</h3>
<p>Nothing in this lesson is "academic paperwork just to pass WDP301" — you will run this exact cycle during your <a href="/academy/courses/ojt202-on-the-job-training">OJT202</a> internship at FPT Software or any product company:</p>
<ul>
  <li><strong>Backlog Refinement (Grooming):</strong> Before each sprint, the Product Owner / Business Analyst walks developers and QA through upcoming User Stories. Developers challenge missing edge cases ("What if two people click Book at the same millisecond?") and agree on Given/When/Then Acceptance Criteria <em>before</em> estimating.</li>
  <li><strong>Q&amp;A Sheet &amp; Change Request (CR) in outsourcing:</strong> At companies like FPT Software working with Japanese or US clients, every ambiguity is logged in an official Q&amp;A Excel/Confluence sheet (covered deeply in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-5-qa-cr">Agile Teamwork 9.5</a>). No developer silently guesses a business rule because guessing wrong costs rework and contract disputes.</li>
  <li><strong>Tracking stories and tasks on an issue board:</strong> Product teams track User Stories, tasks, and reviews on Jira-like tools (such as GitLab Issues in WDP301, or the custom Jira-like tool <strong>CT Work</strong> on <code>cuongthai.com</code>) so frontend, backend, and QA stay aligned on scope and role boundaries before writing code.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>In OJT and Junior Fullstack interviews, hiring managers love checking whether you actually think about requirements before jumping into VS Code. Practice these three <strong>4-sentence STAR templates</strong> (<em>Situation &rarr; Task &rarr; Action &rarr; Result</em>) — after your WDP301 iterations, replace the <code>[...]</code> placeholders with your real numbers and outcomes:</p>
<ol>
  <li><strong>"Tell me about a time requirements in your team project were unclear. How did you handle it?"</strong><br>
    <em>Hypothetical STAR template:</em><br>
    <strong>S:</strong> During Iteration 1 of our <code>[3–5]</code>-member WDP301 MERN project (<code>[topic name]</code>), our initial topic description left cancellation cutoffs and concurrent booking behavior undefined.<br>
    <strong>T:</strong> As <code>[your role]</code>, I needed to clarify the exact business rules before our backend and frontend teammates diverged.<br>
    <strong>A:</strong> I prepared a 6-category list of edge-case questions, interviewed our lecturer acting as Product Owner, logged every confirmed answer in a Q&amp;A Log, and converted them into Given/When/Then Acceptance Criteria.<br>
    <strong>R (fill in your real result):</strong> <code>[e.g., Both BE and FE implemented the ___ core feature on the first pass with ___ rework bugs during On-going ___.]</code></li>
  <li><strong>"How do you decide what to build first when a project has too many ideas and a tight deadline?"</strong><br>
    <em>Hypothetical STAR template:</em><br>
    <strong>S:</strong> In our one-semester WDP301 project, the team initially wanted to include payments, chat, and analytics alongside core booking.<br>
    <strong>T:</strong> We had to lock a realistic scope that delivered a working vertical slice by Iteration 1 while protecting code quality.<br>
    <strong>A:</strong> I facilitated a MoSCoW prioritization session, isolating the core "jewel" workflow as <code>Must have</code>, moving filters and walk-in handling to <code>Should have</code>, and explicitly confirming <code>Won&#39;t have</code> items with our lecturer.<br>
    <strong>R (fill in your real result):</strong> <code>[e.g., We shipped ___/___ Must-have features on time across ___ iterations and passed Final Presentation without scope gaps.]</code></li>
  <li><strong>"How do you make sure frontend screens, backend APIs, and role permissions stay aligned in a team?"</strong><br>
    <em>Hypothetical STAR template:</em><br>
    <strong>S:</strong> With <code>[3–5]</code> students splitting features across multiple roles in our MERN project, missing screens or mismatched role checks could easily slip through.<br>
    <strong>T:</strong> I wanted an objective way to verify that every feature mapped to a reachable screen with matching <code>allowedRoles</code>.<br>
    <strong>A:</strong> We maintained an Actor &times; Feature &times; Screen matrix and Screen Flow in JSON and ran two lightweight Node.js scripts — BFS to catch isolated screens and a matrix audit to flag orphan features, ghost screens, and <code>allowedRoles</code> mismatches before writing SRS and code.<br>
    <strong>R (fill in your real result):</strong> <code>[e.g., The check caught ___ missing screen/permission mismatches early and kept all ___ screens consistent through Final Defense.]</code></li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Draft your Q&amp;A Log for your own capstone topic:</strong> Using the topic you picked in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a>, write at least 6 clarifying questions covering all 6 categories (scope, jewel logic, edge cases, roles, NFR, iteration boundary). Ask your lecturer (or answer with your Customer hat in Solo Mode) and save the table in OneDrive <code>01_SRS/</code>.</li>
  <li><strong>Build your Actor &times; Feature table + MoSCoW:</strong> List all actors (remember <code>Guest</code> if applicable), assign 10–14 numbered features (<code>F-01</code>..<code>F-14</code>), mark your core "jewel", and explicitly list at least 3 <code>Won&#39;t have</code> items.</li>
  <li><strong>Write 3 complete User Stories with Given/When/Then AC:</strong> Pick your top 3 <code>Must</code> features (including your "jewel"). Each story must follow <code>As a/an ..., I want ..., so that ...</code> and include at least 1 Happy Path + 1 Error/Business Rule or Authorization AC.</li>
  <li><strong>Create your project&#39;s <code>requirements.json</code>:</strong> Copy <code>chay/wdp301-d1-4-thu-thap-yeu-cau/clinic-requirements.json</code> into your repo&#39;s <code>docs/</code> folder and replace the actors, features, screens (with <code>entry</code>, <code>allowedRoles</code>, <code>next</code>), and user stories with your own capstone project.</li>
  <li><strong>Run both Node.js audit scripts against your JSON:</strong> Point <code>01-kiem-ma-tran-yeu-cau.mjs</code> and <code>02-kiem-screen-flow-va-story.mjs</code> at your JSON file, deliberately break one screen permission or drop one feature link to verify it catches the bug, then fix it back to clean zero errors.</li>
</ol>
<p><strong>Done when:</strong> Your OneDrive <code>01_SRS/</code> folder contains your filled Q&amp;A Log and MoSCoW table; your capstone <code>requirements.json</code> passes both scripts with <code>HOP LE (0 loi)</code> across Actor &times; Feature &times; Screen, 100% BFS Screen Flow reachability, and all <code>Must</code> User Stories passing Given/When/Then + negative/auth checks.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Requirements Elicitation</span><span class="v">The proactive process of interviewing stakeholders (your lecturer in WDP301) and asking targeted questions to uncover exact business rules and edge cases.</span></div>
  <div class="kv"><span class="k">Actor</span><span class="v">A distinct user role (such as Guest, Patient, Receptionist, Admin) or external system that interacts with the application — never a database table.</span></div>
  <div class="kv"><span class="k">User Story (INVEST)</span><span class="v">A short requirement written from an actor&#39;s viewpoint (<code>As a ..., I want ..., so that ...</code>) that is Independent, Negotiable, Valuable, Estimable, Small, and Testable.</span></div>
  <div class="kv"><span class="k">Acceptance Criteria (Given/When/Then)</span><span class="v">Objective, testable pass/fail conditions for a User Story covering happy paths, business-rule violations, and authorization checks.</span></div>
  <div class="kv"><span class="k">Functional vs. Non-Functional (FR / NFR)</span><span class="v">FR defines <em>what</em> the system does (book a slot); NFR defines <em>how well and how safely</em> it operates (anti-IDOR security, data integrity, responsiveness, pagination).</span></div>
  <div class="kv"><span class="k">MoSCoW Prioritization</span><span class="v">Scoping framework dividing requirements into Must have, Should have, Could have, and Won&#39;t have (this release) to stop scope creep across 4 iterations.</span></div>
  <div class="kv"><span class="k">Screen Flow</span><span class="v">Directed navigation map showing every screen, entry point, and transition across user journeys so no page becomes unreachable.</span></div>
  <div class="kv"><span class="k">Orphan Feature / Ghost Screen</span><span class="v">Consistency defects where a listed feature has no screen implementing it (orphan) or a designed screen serves zero requirements (ghost).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Treat your lecturer as a real Customer / Product Owner (CLO1, CQ2.1): prepare a 6-category clarifying question kit covering happy paths and edge cases, mirror answers back, and lock decisions in a written Q&amp;A Log.</li>
  <li>Define clean, non-overlapping Actors (including <code>Guest</code> when public browsing exists) and map every Actor to uniquely numbered features (<code>F-01</code>..<code>F-14</code>) highlighting your core "jewel" logic (CQ1.1).</li>
  <li>Prepare an honest, operational comparison against manual workflows and existing market apps to answer CQ1.2 cleanly without inventing unrealistic features.</li>
  <li>Write every requirement as an INVEST User Story paired with testable <code>Given / When / Then</code> Acceptance Criteria covering happy path, validation/business rules, and authorization/ownership (stopping IDOR at design time).</li>
  <li>Separate Functional from Non-Functional Requirements and freeze a clear <strong>MoSCoW</strong> table — especially the <code>Won&#39;t have</code> list — so your team ships cleanly across 4 iterations.</li>
  <li>Link features to a complete Screen List, Screen Flow, and Role Permission Matrix (CQ2.2), and verify zero orphan features, ghost screens, or broken paths using the automated Node.js audit scripts before writing your SRS in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a>.</li>
</ul>

<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (Official)</span><span class="lc-sub">Read how Product Backlog items, refinement, and clear acceptance expectations align with WDP301&#39;s iterative delivery rhythm.</span></span>
</a>
<a class="link-card" href="https://agilemanifesto.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Manifesto for Agile Software Development</span><span class="lc-sub">Understand why ongoing customer collaboration (interviewing your lecturer early and often) beats guessing requirements in isolation.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation</span><span class="lc-sub">Learn how to store User Stories and Given/When/Then Acceptance Criteria directly inside GitLab Issues and Milestones.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Official security baseline for turning authentication, role checks, and object-level ownership (anti-IDOR) into verifiable NFRs.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for the built-in <code>node:fs</code> and <code>node:path</code> modules powering our zero-dependency requirements audit scripts.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 1 · Bài 1.4 · Khởi tạo &amp; Đầu Iteration 1 (FLM Buổi 5–10 · CLO1 · CQ1.1, CQ1.2, CQ2.1, CQ2.2)</span>
<h2>Biến ý tưởng mơ hồ thành yêu cầu kiểm chứng được: actor, user story, tiêu chí chấp nhận, MoSCoW và luồng màn hình đã soát lỗi</h2>
<p class="lead">Lao vào code khi cả nhóm chưa thống nhất <em>ai dùng hệ thống</em>, <em>mỗi màn hình làm việc gì</em> và <em>khi nào một chức năng được coi là xong</em> là cách nhanh nhất khiến On-going Assessment 1 trượt nhịp. Trong bài này, bạn sẽ đi từng bước từ việc phỏng vấn giảng viên như một khách hàng thật, lập bảng actor (tác nhân) và chức năng, chỉ ra điểm khác biệt so với sản phẩm trên thị trường, viết User Story (câu chuyện người dùng) kèm tiêu chí chấp nhận Given/When/Then, tách yêu cầu chức năng với phi chức năng, ưu tiên hóa bằng MoSCoW, vẽ sơ đồ luồng màn hình (screen flow) kèm phân quyền cho đề tài mẫu <strong>Đặt lịch khám phòng khám (ClinicBook)</strong>, rồi chạy script Node.js thật để máy tự bắt chức năng mồ côi, màn hình ma và lỗi lệch quyền.</p>

<div class="callout ok"><strong>Vị trí bài này trong chương trình WDP301 (FLM):</strong> Bài phủ trực tiếp <strong>Buổi 5–10</strong> của đề cương FLM <strong>sylID 12037</strong> (FPT University) — nối phần cuối pha <strong>INITIATION</strong> (Buổi 5–6: giới thiệu yêu cầu dự án) sang phần đầu pha <strong>CONSTRUCTION — Iteration 1</strong> (Buổi 7–10: làm rõ yêu cầu và thiết kế phần mềm). Bài rèn trực tiếp <strong>CLO1</strong> (nghiên cứu, phân tích yêu cầu dự án, chủ động đặt câu hỏi làm rõ), tạo nền cho <strong>CLO2</strong> và <strong>CLO5</strong>, đồng thời trả lời thẳng bốn câu hỏi kiến tạo FLM: <strong>CQ1.1</strong> (actor và chức năng từng actor), <strong>CQ1.2</strong> (sản phẩm khác sản phẩm tương tự trên thị trường chỗ nào), <strong>CQ2.1</strong> (thu thập, làm rõ, định nghĩa yêu cầu cho màn hình/chức năng mình phụ trách) và <strong>CQ2.2</strong> (hệ thống có những màn hình/chức năng nào, mục đích và quan hệ ra sao). Để ôn nhanh khái niệm actor/use case trong 3 phút, xem lại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-1-requirements">Bài 1.1</a>; xem lại ngân hàng 12 đề tài và khái niệm "viên ngọc" ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-ngan-hang-de-tai">Bài 0.5</a>; và xem môi trường GitLab/OneDrive làm nền cho bài này ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>. Nếu muốn học sâu lý thuyết kỹ thuật yêu cầu phần mềm, xem thêm môn <a href="/academy/courses/software-requirements">SWR302 (Software Requirements)</a>; còn cách phối hợp BA/PO và nói chuyện khách hàng khi đi làm, xem sâu ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-2-ba-po">Agile Teamwork bài 7.2</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-4-khach-hang">bài 7.4</a>.</div>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d1-4-thu-thap-yeu-cau-a1.webp" alt="Quy trình thu thập yêu cầu phần mềm bốn giai đoạn từ phỏng vấn khách hàng sang xác định các vai trò người dùng, danh sách tiêu chí ưu tiên và sơ đồ luồng màn hình có biểu tượng phân quyền"></p>

<h3>1. Phỏng vấn "khách hàng" (giảng viên) và bộ 6 nhóm câu hỏi làm rõ (CQ2.1)</h3>
<p>Hãy tưởng tượng bạn đi may một bộ vest cưới. Nếu thợ may không đo vai, không hỏi bạn cưới ngoài trời nắng gắt hay trong phòng điều hòa mà tự đoán bừa "chắc mặc cỡ L, vải dày tối màu", thì tới ngày thử đồ chỉ còn nước bỏ đi. Làm dự án phần mềm cũng y hệt vậy. Trong môn WDP301, <strong>giảng viên đóng vai Khách hàng / Product Owner (Chủ sản phẩm)</strong>. Hãy nhìn lại <strong>CLO1</strong> trong FLM: bạn được chấm điểm nhờ khả năng <em>chủ động đặt câu hỏi làm rõ</em> để biến một đề tài vỏn vẹn hai dòng thành bộ quy tắc rõ ràng, không đoán mò.</p>

<p><strong>Quy trình phỏng vấn thu thập yêu cầu 5 bước (áp ngay ở Buổi 5–8):</strong> Đừng đi tay không lên bàn giảng viên rồi hỏi "Thầy ơi nhóm em cần làm những gì ạ?". Hãy đi theo nhịp 5 bước chuyên nghiệp sau:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Chuẩn bị</span><span class="lz-t">Soạn sẵn danh sách câu hỏi</span><span class="lz-d">Trước giờ lên lớp, viết 8–12 câu hỏi cụ thể chia theo phạm vi, luật nghiệp vụ và ca biên. Mỗi câu kèm sẵn một phương án nhóm đề xuất.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Hỏi sâu</span><span class="lz-t">Hỏi cả luồng chính lẫn ngoại lệ</span><span class="lz-d">Đừng chỉ hỏi khi mọi thứ suôn sẻ. Hãy hỏi kỹ khi đặt trùng giờ, khi hủy sát giờ khám, hay khi người dùng sai quyền.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Nhắc lại</span><span class="lz-t">Tóm tắt lại bằng lời của mình</span><span class="lz-d">Nói "Vậy để em chốt lại: bệnh nhân được tự hủy trước giờ khám ít nhất 2 tiếng, và khung giờ đó mở trống lại ngay — đúng không thầy?" để bắt hiểu nhầm ngay tại chỗ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Ghi nhật ký</span><span class="lz-t">Lưu mọi quyết định vào Q&amp;A Log</span><span class="lz-d">Ghi câu hỏi, câu trả lời, ngày chốt và tác động vào tệp <code>01_SRS/QA_LOG</code> trên OneDrive (xem cách làm Q&amp;A Sheet ở công ty tại <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-5-qa-cr">Agile Teamwork bài 9.5</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Khoá phạm vi</span><span class="lz-t">Chốt phạm vi Iteration 1 trước khi code</span><span class="lz-d">Xin xác nhận phần NÀO LÀM (Must) và phần NÀO KHÔNG LÀM (Won&#39;t) để cả nhóm dựng kiến trúc trên nền chắc chắn.</span></div>
</div>

<p><strong>Bộ 6 nhóm câu hỏi làm rõ (so sánh câu hỏi dở vs. câu hỏi chuyên nghiệp):</strong> Câu hỏi tốt luôn đưa tình huống cụ thể kèm phương án đề xuất thay vì đẩy việc suy nghĩ sang giảng viên (xem thêm cách đặt câu hỏi tốt khi đi làm ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-2-hoi">Agile Teamwork bài 8.2</a>):</p>

<table>
<thead>
<tr><th>Nhóm câu hỏi</th><th>Câu hỏi dở sinh viên hay hỏi</th><th>Câu hỏi chuẩn kiểu BA (ví dụ ClinicBook)</th></tr>
</thead>
<tbody>
<tr><td>1. Phạm vi &amp; Actor</td><td>"Thầy ơi app có cần đăng nhập không ạ?"</td><td>"Khách chưa đăng nhập (<code>Guest</code>) có được xem danh sách bác sĩ và khung giờ trống trước, rồi chỉ chuyển sang <code>/login</code> khi bấm Đặt lịch không ạ?"</td></tr>
<tr><td>2. Logic lõi ("Viên ngọc")</td><td>"Chức năng đặt lịch chạy sao thầy?"</td><td>"Mỗi khung giờ 30 phút của một bác sĩ chỉ nhận tối đa 1 lịch đang hoạt động (<code>PENDING</code> hoặc <code>CONFIRMED</code>), và nếu 2 người bấm cùng lúc thì hệ thống từ chối người thứ hai đúng không ạ?"</td></tr>
<tr><td>3. Ngoại lệ &amp; Luật nghiệp vụ</td><td>"Bệnh nhân có được hủy lịch không ạ?"</td><td>"Mốc chặn hủy lịch nên đặt là bao lâu — ví dụ ít nhất 2 giờ trước giờ khám — và khi hủy hợp lệ thì khung giờ đó có tự mở trống lại cho người khác ngay không ạ?"</td></tr>
<tr><td>4. Phân quyền &amp; Bảo mật</td><td>"Lễ tân làm được những gì ạ?"</td><td>"Lễ tân được tạo lịch tại quầy và check-in/đổi lịch cho bệnh nhân, còn chỉ Admin mới được thêm bác sĩ và cấu hình ca trực hàng tuần — phân ranh vậy hợp lý chưa ạ?"</td></tr>
<tr><td>5. Dữ liệu &amp; Phi chức năng</td><td>"Trang danh sách hiện mấy dòng ạ?"</td><td>"Danh sách bác sĩ và bảng hàng chờ khám trong ngày nên có lọc theo ngày/chuyên khoa kèm phân trang phía server để không bị nặng khi dữ liệu tăng đúng không ạ?"</td></tr>
<tr><td>6. Ranh giới Iteration</td><td>"Làm từng này đủ qua OA1 chưa ạ?"</td><td>"Nhóm em đưa thanh toán cổng ngân hàng và khám video call vào mục <code>Won&#39;t have</code> để tập trung làm chắc đặt lịch, phân quyền và test — phạm vi vậy phù hợp 4 iteration chưa ạ?"</td></tr>
</tbody>
</table>

<p><strong>Nếu bạn đang tự học WDP301 một mình (Solo Mode) thì sao?</strong> Khi học một mình (xem thêm <a href="/courses/du-an-mot-minh-5-vai">Khoá Dự án một mình 5 vai</a>), hãy tự đóng 2 vai trong cùng một ngày: buổi sáng đội mũ <strong>BA (Business Analyst — Chuyên viên phân tích nghiệp vụ)</strong> viết ra 10 câu hỏi hóc búa về đề tài bạn đã chọn ở Bài 0.7; buổi chiều đổi sang mũ <strong>Chủ phòng khám / Khách hàng</strong> trả lời thực tế từng câu (chọn luật nghiệp vụ chặt chẽ, bảo vệ được chứ không chọn "cho phép hết cho dễ code"), rồi lưu gọn vào <code>QA_LOG.md</code>.</p>

<h3>2. Actor (tác nhân) và bảng chức năng theo actor (CQ1.1)</h3>
<p>Câu hỏi kiến tạo <strong>CQ1.1</strong> của FLM hỏi thẳng: <em>"Ai tương tác với hệ thống? Liệt kê các actor cùng chức năng chi tiết của từng actor."</em> <strong>Actor (Tác nhân)</strong> là một <strong>vai trò</strong> (vai người dùng hoặc hệ thống bên ngoài) chủ động thao tác hoặc nhận giá trị từ hệ thống. Hãy nhớ thật kỹ hai ranh giới sau:</p>
<ul>
  <li><strong>Actor là VAI TRÒ, không phải tên một người cụ thể:</strong> Luôn ghi <code>Patient (Bệnh nhân)</code>, <code>Receptionist (Lễ tân)</code> — tuyệt đối không ghi "Bạn Minh" hay "Nguyễn Văn A". Một người ngoài đời có thể mang hai vai khác nhau vào hai thời điểm, nhưng mỗi vai trò có một bộ quyền riêng.</li>
  <li><strong>Actor KHÔNG đồng nhất với bảng/collection CSDL:</strong> <code>Guest (Khách vãng lai)</code> chưa hề có bản ghi nào trong collection <code>users</code> của MongoDB, nhưng vẫn là một Actor cực kỳ quan trọng vì bạn phải thiết kế màn hình công khai và luồng chuyển hướng đăng nhập cho họ. Ngược lại, <code>Appointment (Lịch hẹn)</code> hay <code>MongoDB</code> là dữ liệu/thành phần kỹ thuật, <em>không phải</em> Actor.</li>
</ul>

<p>Với đề tài mẫu xuyên suốt môn học — <strong>ClinicBook (Đặt lịch khám phòng khám — Nhóm G03)</strong> lấy từ ngân hàng 12 đề tài (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-ngan-hang-de-tai">Bài 0.5</a>) — ta tách rạch ròi 4 actor theo bốn tầng quyền tăng dần:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 0 · Guest (Khách vãng lai)</span><span class="lz-v">Người chưa đăng nhập. Xem danh sách bác sĩ, chuyên khoa và khung giờ trống; đăng ký tài khoản bệnh nhân hoặc đăng nhập. Không được đặt lịch hay xem dữ liệu bệnh nhân nào.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Patient (Bệnh nhân)</span><span class="lz-v">Người dùng cuối đã đăng nhập. Đặt khung giờ trống (tính năng lõi "Viên ngọc"), chỉ xem lịch hẹn <em>của chính mình</em> và tự hủy lịch trước mốc chặn 2 giờ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Receptionist (Lễ tân)</span><span class="lz-v">Nhân viên vận hành quầy. Xem bảng điều phối lịch hẹn theo ngày của mọi bác sĩ, xác nhận/check-in/đổi giờ/hủy lịch và tạo lịch cho khách đi thẳng tới quầy (walk-in).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Admin (Quản trị viên)</span><span class="lz-v">Quản lý phòng khám. Quản lý hồ sơ bác sĩ và chuyên khoa, cấu hình ca trực hàng tuần (sinh khung giờ cho bệnh nhân đặt), quản lý tài khoản nhân viên và khoá/mở tài khoản.</span></div>
</div>

<p><em>Lưu ý phạm vi:</em> Một số nhóm hay hỏi có nên thêm Actor thứ 5 là <code>Doctor (Bác sĩ)</code> để xem lịch riêng và ghi kết luận khám hay không. Đó là phần mở rộng <code>Could have</code> hợp lý cho Iteration 3 nếu nhóm dư sức; còn trong Iteration 1–2, giữ gọn 4 actor sắc nét giúp từng thành viên làm trọn lát cắt dọc thay vì dàn trải nửa vời.</p>

<p>Tiếp theo, ánh xạ từng actor sang danh sách chức năng được đánh mã duy nhất (<code>F-01</code> đến <code>F-14</code>). Việc gắn mã ngay từ bước này là thói quen cực kỳ lợi hại: về sau bạn truy vết thẳng từ mã <code>F-xx</code> sang màn hình (Mục 7), sang Use Case trong SRS (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a>), sang collection MongoDB (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>) và sang Issue GitLab (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>):</p>

<table>
<thead>
<tr><th>Mã</th><th>Mô tả chức năng</th><th>Actor sử dụng</th><th>MoSCoW</th><th>Iteration mục tiêu</th></tr>
</thead>
<tbody>
<tr><td><code>F-01</code></td><td>Xem danh sách bác sĩ và chuyên khoa</td><td>Guest, Patient</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-02</code></td><td>Xem hồ sơ bác sĩ và khung giờ trống 30 phút theo ngày</td><td>Guest, Patient</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-03</code></td><td>Đăng ký tài khoản Bệnh nhân mới</td><td>Guest</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-04</code></td><td>Đăng nhập và điều hướng về màn hình đúng vai trò</td><td>Guest</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-05</code></td><td><strong>Đặt lịch khám — chống đặt trùng khung giờ ("Viên ngọc")</strong></td><td>Patient</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-06</code></td><td>Xem danh sách "Lịch hẹn của tôi" và trạng thái hiện tại</td><td>Patient</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-07</code></td><td>Tự hủy lịch hẹn của chính mình (trước giờ khám &ge; 2 giờ)</td><td>Patient</td><td>Must</td><td>Iter 2</td></tr>
<tr><td><code>F-08</code></td><td>Tìm kiếm và lọc bác sĩ theo chuyên khoa, tên hoặc ngày</td><td>Guest, Patient</td><td>Should</td><td>Iter 2</td></tr>
<tr><td><code>F-09</code></td><td>Xem bảng điều phối lịch hẹn theo ngày/bác sĩ/trạng thái</td><td>Receptionist</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-10</code></td><td>Xác nhận, check-in, đổi giờ hoặc hủy lịch hẹn tại quầy</td><td>Receptionist</td><td>Must</td><td>Iter 2</td></tr>
<tr><td><code>F-11</code></td><td>Tạo lịch khám cho khách vãng lai đến trực tiếp tại quầy</td><td>Receptionist</td><td>Should</td><td>Iter 2</td></tr>
<tr><td><code>F-12</code></td><td>Thêm, sửa, tạm ẩn hồ sơ bác sĩ và danh mục chuyên khoa</td><td>Admin</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-13</code></td><td>Cấu hình ca trực tuần &amp; khung giờ cho từng bác sĩ</td><td>Admin</td><td>Must</td><td>Iter 1</td></tr>
<tr><td><code>F-14</code></td><td>Quản lý tài khoản nhân viên (tạo Lễ tân, khoá/mở tài khoản)</td><td>Admin</td><td>Should</td><td>Iter 2</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — liệt kê thực thể dữ liệu thành Actor hoặc quên mất Actor <code>Guest</code>.</strong> Rất nhiều nhóm lần đầu làm đồ án ghi "Actor: Bệnh nhân, Bác sĩ, Lịch hẹn, Cơ sở dữ liệu". Một "Lịch hẹn" không thể tự bấm nút! Lỗi phổ biến không kém là bỏ quên <code>Guest</code>, khiến lập trình viên chỉ vẽ màn hình sau khi đăng nhập mà quên hẳn trang chủ công khai và luồng chuyển hướng về <code>/login</code> khi khách bấm Đặt lịch.</p></div>

<h3>3. So với sản phẩm tương tự trên thị trường: chỉ ra điểm khác biệt (CQ1.2)</h3>
<p>Câu hỏi kiến tạo <strong>CQ1.2</strong> là câu hội đồng và giảng viên hỏi rất đều: <em>"Sản phẩm của nhóm em khác gì so với các sản phẩm tương tự đã có trên thị trường?"</em> Nếu nhóm bạn trả lời "Dạ giống BookingCare hay Medpro nhưng bọn em làm bản nhỏ hơn cho kịp đồ án ạ", giảng viên thấy ngay nhóm chưa hiểu bài toán thực tế. Bạn <strong>không cần</strong> bịa ra một tính năng AI vĩ đại để trả lời CQ1.2 hay — điều cần làm là chọn đúng <strong>phân khúc người dùng thực tế</strong> và giải gọn một nỗi đau vận hành trong đúng một học kỳ.</p>

<table>
<thead>
<tr><th>Tiêu chí so sánh</th><th>Sổ giấy / Nhắn Zalo thủ công (phòng khám nhỏ hay dùng)</th><th>Sàn đặt lịch đa bệnh viện lớn trên thị trường</th><th>ClinicBook (Đồ án WDP301 — Nhóm G03)</th></tr>
</thead>
<tbody>
<tr><td><strong>Đối tượng phục vụ</strong></td><td>Một phòng khám tư nhỏ</td><td>Bệnh nhân tìm khám trên hàng loạt bệnh viện lớn</td><td>Một phòng khám tư quy mô nhỏ–vừa vận hành web riêng</td></tr>
<tr><td><strong>Thấy khung giờ trống tức thì</strong></td><td>Không — bệnh nhân nhắn tin chờ lễ tân trả lời</td><td>Có, nhưng phụ thuộc quy trình duyệt của sàn trung gian</td><td>Hiển thị trực tiếp theo ca trực do chính Admin phòng khám cấu hình</td></tr>
<tr><td><strong>Chống đặt trùng khung giờ</strong></td><td>Dễ nhầm khi hai nhân viên ghi đè trong chat/Excel</td><td>Xử lý ở hạ tầng sàn lớn</td><td>Khoá cứng tầng backend + <strong>partial unique index</strong> trong CSDL theo <code>(doctorId, slotDate, slotTime)</code> với <code>partialFilterExpression</code> cho <code>status &isin; {PENDING, CONFIRMED}</code> ("Viên ngọc")</td></tr>
<tr><td><strong>Điều phối quầy &amp; khách walk-in</strong></td><td>Ghi sổ riêng, lệch pha với lịch nhắn Zalo</td><td>Sàn ngoài ít quản lý hàng chờ trực tiếp tại quầy phòng khám</td><td>Gộp chung một bảng điều phối: lễ tân duyệt lịch online VÀ thêm khách walk-in trên cùng nguồn khung giờ</td></tr>
<tr><td><strong>Hủy lịch &amp; thu hồi slot trống</strong></td><td>Nhân viên dễ quên mở lại giờ vừa bị hủy</td><td>Quy định cố định theo sàn</td><td>Luật chặn 2 giờ tự động; hủy hợp lệ là mở trống khung giờ lại ngay lập tức</td></tr>
</tbody>
</table>

<p>Nhìn kỹ bảng trên: hoàn toàn trung thực, không bịa giá tiền hay tỉ lệ thị phần — chỉ nêu những khác biệt vận hành có thật mà một nhóm 3–5 sinh viên xây được trọn vẹn bằng MERN và demo thuyết phục trong 45 phút.</p>

<h3>4. User Story (Câu chuyện người dùng) và Tiêu chí chấp nhận Given/When/Then</h3>
<p>Hãy liên tưởng tới căn bếp nhà hàng. <strong>User Story (Câu chuyện người dùng)</strong> giống như <strong>phiếu gọi món</strong> gửi vào bếp (<em>ai ăn</em>, <em>muốn món gì</em>, <em>để đạt điều gì</em>). Còn <strong>Acceptance Criteria (AC — Tiêu chí chấp nhận)</strong> là <strong>bảng kiểm đĩa</strong> mà bếp trưởng soi trước khi cho bưng ra bàn (nước dùng nóng, không bỏ hành, đủ 2 miếng chả). Thiếu tiêu chí chấp nhận thì lập trình viên backend code một kiểu, frontend chờ một kiểu, người test chấm một kiểu và giảng viên hỏi một kiểu khác.</p>

<p><strong>Cú pháp chuẩn của một User Story:</strong></p>
<blockquote><p><strong>As a</strong> &lt;actor / vai trò&gt;, <strong>I want</strong> &lt;hành động cụ thể&gt;, <strong>so that</strong> &lt;giá trị nghiệp vụ thực sự&gt;.</p></blockquote>

<p>Hãy soi từng User Story qua bộ 6 tiêu chuẩn <strong>INVEST</strong> để kiểm chất lượng:</p>
<ul>
  <li><strong>I — Independent (Độc lập):</strong> Có thể code và kiểm thử tương đối độc lập, không bị trói chéo vào hàng loạt tính năng chưa làm.</li>
  <li><strong>N — Negotiable (Thảo luận được):</strong> Nêu rõ mục tiêu người dùng, để mở chi tiết giao diện/kỹ thuật cho nhóm bàn với nhau — ví dụ <code>US-01</code> chỉ nêu <em>"đặt khung giờ 30 phút còn trống"</em> chứ không ép cứng FE phải vẽ dropdown hay lưới lịch bấm chọn, để FE và BE cùng thảo luận cách thể hiện gọn nhất.</li>
  <li><strong>V — Valuable (Có giá trị thật):</strong> Mang lại lợi ích nhìn thấy cho một actor — cấm viết vòng vo <em>"so that I can use this feature"</em> và cấm viết việc kỹ thuật như <em>"As a Developer, I want to create a Mongoose schema"</em> (đó là task kỹ thuật, không phải User Story).</li>
  <li><strong>E — Estimable (Ước lượng được):</strong> Đủ rõ để cả nhóm ước lượng khối lượng công việc ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a> — ví dụ với <code>US-01</code>, khi đã chốt rõ khung 30 phút, trường ghi chú triệu chứng và luật chặn trùng 1 lịch đang hoạt động, BE và FE mới ước lượng công sức sát thực tế thay vì đoán mò.</li>
  <li><strong>S — Small (Đủ nhỏ):</strong> Hoàn thành gọn trong một iteration của WDP301 (chẻ nhỏ những yêu cầu khổng lồ như "Quản lý toàn bộ lịch hẹn" thành Đặt lịch, Xem lịch, Hủy lịch, Check-in).</li>
  <li><strong>T — Testable (Kiểm chứng được):</strong> Đi kèm các tiêu chí chấp nhận <strong>Given / When / Then (Cho rằng / Khi / Thì)</strong> để ai kiểm cũng ra cùng một kết quả Đạt/Chưa đạt.</li>
</ul>

<div class="callout warn"><strong>Ví dụ một story vi phạm INVEST — và cách chẻ nhỏ cho chuẩn:</strong><br>
<em>Story sai:</em> <code>"As a User, I want to manage all appointments, so that the clinic works smoothly."</code> (<em>"Là Người dùng, tôi muốn quản lý toàn bộ lịch hẹn để phòng khám chạy mượt."</em>)<br>
<strong>Vì sao vi phạm:</strong> Phá chữ <strong>S (Small)</strong> vì nhồi tới 4 luồng nghiệp vụ của 2 vai trò khác nhau vào một cục quá lớn; phá chữ <strong>E (Estimable)</strong> vì không ai đoán nổi mất 2 ngày hay 3 tuần; phá chữ <strong>T (Testable)</strong> vì "chạy mượt" không có tiêu chí Đạt/Trượt; lại còn gọi chung chung là "User" làm mờ ranh giới vai trò.<br>
<strong>Cách chẻ nhỏ đúng chuẩn:</strong> Tách thành 4 story gọn — <code>US-01 (F-05)</code> Bệnh nhân đặt khung giờ 30 phút còn trống chống trùng · <code>F-06</code> Bệnh nhân xem danh sách lịch hẹn của chính mình · <code>US-02 (F-07)</code> Bệnh nhân tự hủy lịch của mình (&ge; 2 giờ trước giờ khám) · <code>US-03 (F-10)</code> Lễ tân xác nhận/check-in lịch từ hàng chờ ngày. Mỗi lát cắt có đúng 1 actor, làm gọn trong 1 iteration và kiểm thử được rạch ròi.</div>

<p><strong>Cách viết Acceptance Criteria Given/When/Then không hở sườn:</strong> Mọi User Story mức <code>Must</code> phải có tối thiểu <strong>3 góc nhìn</strong> thay vì chỉ viết mỗi trường hợp thành công (xem thêm cách viết ticket rõ ràng ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-1-ticket">Agile Teamwork bài 2.1</a>):</p>
<ol>
  <li><strong>Happy Path (Luồng thành công):</strong> Đầu vào hợp lệ tạo ra thay đổi trạng thái cụ thể, nhìn thấy được.</li>
  <li><strong>Validation / Business Rule Path (Luồng sai dữ liệu hoặc vi phạm luật nghiệp vụ):</strong> Đặt trùng khung giờ, hủy sát giờ khám dưới 2 tiếng… phải bị từ chối với mã HTTP và thông báo rõ, không làm hỏng dữ liệu.</li>
  <li><strong>Authorization / Ownership Path (Luồng kiểm quyền &amp; quyền sở hữu):</strong> Sai vai trò hoặc cố thao tác bản ghi của người khác phải bị chặn (<code>401</code> hoặc <code>403</code>).</li>
</ol>

<div class="callout ok"><strong>Bảng tra nhanh cho người mới — các mã HTTP &amp; thuật ngữ bảo mật xuất hiện ngay dưới đây:</strong>
<ul>
  <li><strong><code>401</code> vs. <code>403</code>:</strong> <code>401</code> = chưa đăng nhập (thiếu hoặc hết hạn phiên/token); <code>403</code> = đã đăng nhập nhưng không đủ quyền vai trò hoặc không phải chủ sở hữu bản ghi.</li>
  <li><strong><code>409</code> vs. <code>422</code>:</strong> <code>409</code> = xung đột trạng thái hoặc luật nghiệp vụ với dữ liệu hiện tại trên server (trùng khung giờ đã có người đặt, hủy sát giờ dưới 2 tiếng); <code>422</code> = dữ liệu không hợp lệ dù đúng cú pháp JSON (vd giờ kết thúc ca sớm hơn giờ bắt đầu).</li>
  <li><strong><code>JWT</code> &amp; <code>IDOR</code> (làm quen trước):</strong> <code>JWT</code> là thẻ xác thực đã ký số giúp API biết ai đang gửi yêu cầu; <code>IDOR</code> là lỗi server quên kiểm tra quyền sở hữu khi người dùng đổi mã <code>:id</code>. Chi tiết hợp đồng mã HTTP ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a> và bảo mật JWT/chống IDOR ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>.</li>
</ul></div>

<p>Dưới đây là cách Nhóm G03 viết hoàn chỉnh <strong>US-01 (Viên ngọc: Đặt lịch chống trùng)</strong> và <strong>US-02 (Bệnh nhân tự hủy lịch của mình)</strong> để dán thẳng vào GitLab Issue làm một nguồn sự thật duy nhất cho BE, FE và QA:</p>

<pre><code class="language-text">### US-01 (Feature F-05 · Priority: Must · Iteration 1)
As a Patient,
I want to book an available 30-minute time slot with a doctor,
so that my examination slot is reserved without double-booking.

Acceptance Criteria (Given / When / Then):
1. [Happy Path]
   Given Dr. An has slot 08:30 tomorrow available and I am logged in as a Patient,
   When I submit the booking form with a valid symptom note,
   Then the system creates a PENDING appointment, shows a confirmation code,
   and marks 08:30 unavailable for all other users.

2. [Business Rule — Double Booking]
   Given another patient already holds a PENDING or CONFIRMED booking for Dr. An at 08:30 tomorrow,
   When I submit a booking request for that exact same slot,
   Then the backend rejects it with HTTP 409 Conflict ("Slot already booked")
   and keeps strictly one active appointment in the database.

3. [Authorization — Guest Redirect]
   Given I am a Guest who has not logged in,
   When I open /book/:doctorId or click Confirm Booking,
   Then the app redirects me to /login and preserves my return URL.

---

### US-02 (Feature F-07 · Priority: Must · Iteration 2)
As a Patient,
I want to cancel my own upcoming appointment before the cutoff time,
so that the slot is freed for other patients.

Acceptance Criteria (Given / When / Then):
1. [Happy Path]
   Given my CONFIRMED appointment starts more than 2 hours from now,
   When I click Cancel and provide a cancellation reason,
   Then the appointment status updates to CANCELLED and the time slot reopens immediately.

2. [Business Rule — Cutoff Violation]
   Given my appointment starts in 30 minutes (less than the 2-hour cutoff),
   When I attempt to cancel it,
   Then the backend returns HTTP 409 Conflict explaining that late cancellations require contacting Reception.

3. [Authorization — Ownership / Anti-IDOR]
   Given I am logged in as Patient B,
   When I send a cancel request targeting Patient A&#39;s appointment ID,
   Then the backend returns HTTP 403 Forbidden and leaves Patient A&#39;s record untouched.</code></pre>

<p>Bạn sẽ thấy ngay giá trị của từng khối <code>Given / When / Then</code> này ở các chương sau: mỗi khối ánh xạ 1-1 thành một ca kiểm thử API tự động ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a> và thành luồng phụ/ngoại lệ trong đặc tả Use Case của tài liệu SRS ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết tiêu chí chấp nhận mơ hồ kiểu "đặt lịch mượt mà, nhanh chóng" hoặc chỉ kiểm mỗi Happy Path.</strong> Khi AC ghi "chạy tốt", người kiểm thử không có ranh giới Đạt/Trượt rõ ràng và lập trình viên dễ bỏ qua hết các ca biên như đặt trùng giờ hay gọi nhầm ID người khác. Mọi User Story mức <code>Must</code> trong WDP301 bắt buộc phải nêu rõ hệ thống phản ứng thế nào khi sai luật nghiệp vụ và khi người dùng không đủ quyền.</p></div>

<h3>5. Yêu cầu chức năng (FR) vs. Yêu cầu phi chức năng (NFR) — và góc nhìn kẻ xấu</h3>
<p>Hãy tưởng tượng bạn đi mua một chiếc xe máy. <strong>Yêu cầu chức năng (Functional Requirements — FR)</strong> là xe <em>làm được việc gì</em>: nổ máy, chạy tiến, phanh dừng, bật đèn xi-nhan. Còn <strong>Yêu cầu phi chức năng (Non-Functional Requirements — NFR)</strong> là xe làm việc đó <em>tốt, an toàn và bền tới mức nào</em>: có khoá chống trộm không, phanh ăn cỡ nào, đi trời mưa có chết máy không. Một đồ án chỉ viết FR sẽ chạy đẹp khi tự bấm trên laptop, nhưng vỡ ngay lúc giảng viên mở DevTools hoặc thử đăng nhập tài khoản khác.</p>

<table>
<thead>
<tr><th>Hạng mục</th><th>Loại</th><th>Viết mơ hồ (Tránh)</th><th>Viết cụ thể, kiểm được cho ClinicBook (Nên dùng)</th></tr>
</thead>
<tbody>
<tr><td>Đặt lịch khám</td><td>FR</td><td>Người dùng đặt được lịch</td><td>Bệnh nhân chọn bác sĩ + ngày + khung giờ 30 phút còn trống và nhập ghi chú triệu chứng để tạo lịch hẹn trạng thái <code>PENDING</code>.</td></tr>
<tr><td>Bảo mật &amp; Phân quyền</td><td>NFR</td><td>Hệ thống phải bảo mật tốt</td><td>Mật khẩu băm bằng <code>bcrypt</code>; mọi route API bảo vệ đều kiểm tra JWT ở Express; middleware kiểm vai trò trả <code>403</code> khi trái quyền; kiểm quyền sở hữu để Bệnh nhân chỉ đọc/hủy bản ghi có <code>appointment.patientId === req.user.id</code> (triển khai chi tiết ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>).</td></tr>
<tr><td>Toàn vẹn dữ liệu</td><td>NFR</td><td>Không bị trùng lịch</td><td><strong>Unique index có <code>partialFilterExpression: status &isin; {PENDING, CONFIRMED}</code></strong> (partial unique index) trên <code>(doctorId, slotDate, slotTime)</code> — hoặc chuyển bản ghi slot về trạng thái trống khi hủy — đảm bảo tối đa 1 lịch đang hoạt động cho mỗi khung giờ kể cả khi hai yêu cầu đến đồng thời. Vì sao phải dùng <em>partial</em> unique index? Vì một unique index thông thường sẽ chặn vĩnh viễn việc đặt lại khung giờ sau khi lịch cũ bị hủy, mâu thuẫn trực tiếp với tiêu chí chấp nhận "hủy xong slot mở lại ngay".</td></tr>
<tr><td>Khả năng sử dụng &amp; Responsive</td><td>NFR</td><td>Giao diện đẹp, dễ dùng</td><td>Bố cục thích ứng (React + Bootstrap/React-Bootstrap theo FLM) hiển thị gọn trên cả máy tính và điện thoại không vỡ ngang; mọi biểu mẫu báo lỗi rõ từng trường nhập sai.</td></tr>
<tr><td>Hiệu năng &amp; Mở rộng</td><td>NFR</td><td>Web tải thật nhanh</td><td>Các endpoint danh sách (bác sĩ, hàng chờ ngày, lịch sử khám) hỗ trợ phân trang phía server (<code>page</code>, <code>limit</code>) thay vì trả toàn bộ collection trong một phản hồi duy nhất.</td></tr>
<tr><td>Khả năng truy vết</td><td>NFR</td><td>Lưu lại lịch sử</td><td>Mỗi lịch hẹn lưu <code>createdAt</code>, <code>updatedAt</code>, mốc đổi trạng thái và lý do hủy để Lễ tân và Admin đối chiếu khi có khiếu nại.</td></tr>
</tbody>
</table>

<p><strong>Góc kẻ xấu &amp; tình huống "Nếu… thì sao" ngay từ bước viết yêu cầu:</strong> Giả sử nhóm chỉ ghi yêu cầu chức năng <em>"Bệnh nhân mở <code>/my-appointments/:id</code> để xem chi tiết và bấm Hủy lịch"</em> mà quên viết dòng NFR/AC kiểm quyền sở hữu. Ba tuần sau, lập trình viên backend code đúng câu <code>Appointment.findById(req.params.id)</code> mà không kiểm lịch đó có phải của <code>req.user.id</code> hay không. Thế là hệ thống dính ngay lỗ hổng kinh điển <strong>IDOR (Insecure Direct Object Reference — Tham chiếu đối tượng trực tiếp không an toàn)</strong> — <strong>IDOR chính là BOLA (Broken Object Level Authorization), đứng #1 trong OWASP API Security Top 10</strong>: kẻ xấu chỉ cần tự đăng ký một tài khoản Bệnh nhân bình thường, đăng nhập lấy JWT hợp lệ, rồi thay tham số <code>:id</code> trên URL hoặc request API là đọc sạch thông tin triệu chứng bệnh án và bấm hủy toàn bộ lịch khám của người khác! Ghi sẵn ràng buộc quyền sở hữu trong AC và Ma trận phân quyền ngay <em>hôm nay</em> giúp cả nhóm chặn lỗ hổng này trước khi viết dòng code Express đầu tiên.</p>

<h3>6. Ưu tiên hóa theo MoSCoW: bảo vệ 4 iteration khỏi "phình phạm vi"</h3>
<p>Ở đầu <strong>Iteration 1</strong> (Buổi 7–18 theo FLM), nhiều nhóm sinh viên rất dễ hào hứng ôm đồm: "Mình làm thêm thanh toán VNPay, AI chẩn đoán triệu chứng, gọi video trực tiếp, gửi SMS OTP và thêm app di động luôn nhé!". Tới cuối <strong>Iteration 1</strong> thì không tính năng nào ghép được với nhau và On-going Assessment 1 rơi vào khủng hoảng. Các đội sản phẩm chặn bệnh <strong>scope creep (phình phạm vi)</strong> bằng kỹ thuật <strong>ưu tiên hóa MoSCoW</strong> — xếp mọi yêu cầu vào 4 ngăn rõ ràng:</p>

<table>
<thead>
<tr><th>Mức MoSCoW</th><th>Nghĩa tiếng Việt</th><th>Vai trò trong WDP301 (60 buổi / 4 iteration)</th><th>Ví dụ áp vào ClinicBook (Nhóm G03)</th></tr>
</thead>
<tbody>
<tr><td><strong>M — Must have</strong></td><td>Bắt buộc phải có</td><td>Thiếu là hệ thống vô nghĩa hoặc mất "viên ngọc". Ưu tiên hoàn thiện ở <strong>Iteration 1–2</strong>.</td><td>Xem bác sĩ/slot (<code>F-01/02</code>), Đăng ký/Đăng nhập (<code>F-03/04</code>), Đặt lịch chống trùng (<code>F-05</code>), Lịch của tôi &amp; Hủy lịch (<code>F-06/07</code>), Bảng điều phối &amp; Check-in Lễ tân (<code>F-09/10</code>), Admin quản lý bác sĩ &amp; ca trực (<code>F-12/13</code>).</td></tr>
<tr><td><strong>S — Should have</strong></td><td>Nên có</td><td>Rất giá trị nhưng không làm tắc luồng cốt lõi ngày đầu; xếp ngay sau khi nhóm Must chạy ổn (<strong>Iteration 2</strong>).</td><td>Tìm kiếm &amp; lọc bác sĩ (<code>F-08</code>), Lễ tân tạo lịch walk-in tại quầy (<code>F-11</code>), Admin quản lý/khoá tài khoản nhân viên (<code>F-14</code>).</td></tr>
<tr><td><strong>C — Could have</strong></td><td>Có thì tốt</td><td>Chỉ làm ở <strong>Iteration 3</strong> nếu toàn bộ nhóm Must + Should đã test xanh sạch sẽ.</td><td>Đánh giá bác sĩ sau khám, xuất danh sách lịch ngày ra CSV, app di động React Native tra cứu lịch cho Bệnh nhân.</td></tr>
<tr><td><strong>W — Won&#39;t have</strong></td><td>Không làm trong phiên bản này</td><td>Thống nhất thẳng với giảng viên ở Buổi 5–6 để làm lá chắn bảo vệ nhóm lúc thuyết trình cuối.</td><td>Cổng thanh toán ngân hàng thật, khám video call WebRTC, chẩn đoán bệnh bằng AI, liên thông hồ sơ y tế quốc gia.</td></tr>
</tbody>
</table>

<div class="callout warn"><strong>Mẹo vàng khi bảo vệ cuối kỳ WDP301:</strong> Luôn viết rõ cột <strong>Won&#39;t have</strong> và chốt với giảng viên từ Pha Khởi tạo. Khi hội đồng hỏi "Sao hệ thống không có thanh toán trực tuyến?", bạn chỉ thẳng vào bảng MoSCoW đã thống nhất để chứng minh đó là quyết định khoá phạm vi có chủ đích chứ không phải làm thiếu.</div>

<h3>7. Danh sách màn hình, Sơ đồ luồng màn hình (Screen Flow) &amp; Ma trận phân quyền (CQ2.2)</h3>
<p>Câu hỏi kiến tạo <strong>CQ2.2</strong> hỏi trực tiếp: <em>"Hệ thống có những màn hình/chức năng nào, mục đích từng màn là gì và quan hệ giữa chúng ra sao?"</em> Liệt kê chức năng mà không gắn màn hình sẽ khiến FE và BE mỗi người tưởng tượng một kiểu; vẽ màn hình rời rạc không có luồng sẽ đẻ ra những trang "đường cụt" không ai bấm tới được.</p>

<p><strong>Bước 1 — Lập Danh sách màn hình (Screen List: <code>SCR-01</code> đến <code>SCR-11</code>) cho ClinicBook:</strong></p>

<table>
<thead>
<tr><th>Mã màn</th><th>Đường dẫn React Router</th><th>Tên màn hình &amp; Mục đích</th><th>Chức năng phục vụ</th><th>Điểm vào?</th></tr>
</thead>
<tbody>
<tr><td><code>SCR-01</code></td><td><code>/</code></td><td>Trang chủ &amp; Danh sách bác sĩ — xem và lọc bác sĩ phòng khám</td><td><code>F-01</code>, <code>F-08</code></td><td>Có</td></tr>
<tr><td><code>SCR-02</code></td><td><code>/doctors/:id</code></td><td>Chi tiết bác sĩ &amp; Khung giờ trống — chọn ngày và ô 30 phút trống</td><td><code>F-02</code></td><td>Không</td></tr>
<tr><td><code>SCR-03</code></td><td><code>/login</code></td><td>Đăng nhập &amp; Đăng ký — xác thực và điều hướng đúng vai trò</td><td><code>F-03</code>, <code>F-04</code></td><td>Có</td></tr>
<tr><td><code>SCR-04</code></td><td><code>/book/:doctorId</code></td><td>Xác nhận đặt lịch khám — nhập triệu chứng &amp; khoá slot ("Viên ngọc")</td><td><code>F-05</code></td><td>Không</td></tr>
<tr><td><code>SCR-05</code></td><td><code>/my-appointments</code></td><td>Lịch hẹn của tôi — theo dõi danh sách lịch cá nhân &amp; trạng thái</td><td><code>F-06</code></td><td>Không</td></tr>
<tr><td><code>SCR-06</code></td><td><code>/my-appointments/:id</code></td><td>Chi tiết &amp; Hủy lịch hẹn — xem chi tiết lịch của mình &amp; hủy (&ge; 2h)</td><td><code>F-07</code></td><td>Không</td></tr>
<tr><td><code>SCR-07</code></td><td><code>/staff/queue</code></td><td>Bảng điều phối Lễ tân — lọc lịch hẹn trong ngày &amp; thêm khách walk-in</td><td><code>F-09</code>, <code>F-11</code></td><td>Không</td></tr>
<tr><td><code>SCR-08</code></td><td><code>/staff/appointments/:id</code></td><td>Xử lý &amp; Check-in lịch hẹn — xác nhận, check-in, đổi giờ, hủy lịch</td><td><code>F-10</code></td><td>Không</td></tr>
<tr><td><code>SCR-09</code></td><td><code>/admin/doctors</code></td><td>Quản lý bác sĩ &amp; Chuyên khoa — thêm/sửa/ẩn bác sĩ</td><td><code>F-12</code></td><td>Không</td></tr>
<tr><td><code>SCR-10</code></td><td><code>/admin/schedules</code></td><td>Cấu hình ca trực &amp; Khung giờ — thiết lập ca khám tuần</td><td><code>F-13</code></td><td>Không</td></tr>
<tr><td><code>SCR-11</code></td><td><code>/admin/users</code></td><td>Quản lý tài khoản &amp; Phân quyền — tạo Lễ tân, khoá tài khoản</td><td><code>F-14</code></td><td>Không</td></tr>
</tbody>
</table>

<p><strong>Bước 2 — Vẽ Sơ đồ luồng màn hình (Screen Flow) theo 3 hành trình vai trò</strong> để đảm bảo mọi màn đều đi tới được từ hai điểm vào (<code>SCR-01</code>, <code>SCR-03</code>) và luôn có bước tiếp theo rõ ràng:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hành trình Khách vãng lai &rarr; Bệnh nhân đặt lịch</div><div class="lz-nsub"><code>SCR-01</code> (Trang chủ/Bác sĩ) &rarr; <code>SCR-02</code> (Chi tiết bác sĩ &amp; Giờ trống) &rarr; nếu là Guest thì chuyển sang <code>SCR-03</code> (Đăng nhập/Đăng ký) &rarr; <code>SCR-04</code> (Xác nhận đặt lịch) &rarr; <code>SCR-05</code> (Lịch hẹn của tôi) &harr; <code>SCR-06</code> (Chi tiết &amp; Hủy lịch).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hành trình Vận hành của Lễ tân</div><div class="lz-nsub"><code>SCR-03</code> (Đăng nhập vai Lễ tân) &rarr; <code>SCR-07</code> (Bảng điều phối ngày &amp; Tạo lịch walk-in) &harr; <code>SCR-08</code> (Xác nhận / Check-in / Đổi giờ / Hủy lịch).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hành trình Cấu hình của Quản trị viên (Admin)</div><div class="lz-nsub"><code>SCR-03</code> (Đăng nhập vai Admin) &rarr; <code>SCR-09</code> (Quản lý bác sĩ &amp; Chuyên khoa) &harr; <code>SCR-10</code> (Cấu hình ca trực tuần) &harr; <code>SCR-11</code> (Quản lý tài khoản &amp; Phân quyền).</div></div></div>
</div>

<p><strong>Bước 3 — Khoá chặt Ma trận phân quyền Màn hình &times; Role</strong> (bảng này chuyển thẳng thành React Protected Routes ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Bài 4.2</a> và middleware phân quyền Express ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>):</p>

<table>
<thead>
<tr><th>Màn hình</th><th>Guest</th><th>Patient</th><th>Receptionist</th><th>Admin</th></tr>
</thead>
<tbody>
<tr><td><code>SCR-01</code> Trang chủ &amp; Bác sĩ (<code>/</code>)</td><td>Cho vào</td><td>Cho vào</td><td>Cho vào</td><td>Cho vào</td></tr>
<tr><td><code>SCR-02</code> Chi tiết bác sĩ &amp; Slot (<code>/doctors/:id</code>)</td><td>Cho vào (chỉ xem)</td><td>Cho vào</td><td>Cho vào (chỉ xem)</td><td>Cho vào (chỉ xem)</td></tr>
<tr><td><code>SCR-03</code> Đăng nhập / Đăng ký (<code>/login</code>)</td><td>Cho vào</td><td>Chuyển <code>/my-appointments</code></td><td>Chuyển <code>/staff/queue</code></td><td>Chuyển <code>/admin/doctors</code></td></tr>
<tr><td><code>SCR-04</code> Xác nhận đặt lịch (<code>/book/:doctorId</code>)</td><td>Chuyển <code>/login</code></td><td><strong>Cho vào</strong></td><td>Chặn (<code>403</code>)</td><td>Chặn (<code>403</code>)</td></tr>
<tr><td><code>SCR-05 / SCR-06</code> Lịch của tôi &amp; Hủy lịch</td><td>Chuyển <code>/login</code></td><td><strong>Cho vào (chỉ bản ghi của mình)</strong></td><td>Chặn (<code>403</code>)</td><td>Chặn (<code>403</code>)</td></tr>
<tr><td><code>SCR-07 / SCR-08</code> Bảng Lễ tân &amp; Check-in</td><td>Chuyển <code>/login</code></td><td>Chặn (<code>403</code>)</td><td><strong>Cho vào</strong></td><td>Chặn (<code>403</code>)</td></tr>
<tr><td><code>SCR-09 / SCR-10 / SCR-11</code> Khu quản trị Admin</td><td>Chuyển <code>/login</code></td><td>Chặn (<code>403</code>)</td><td>Chặn (<code>403</code>)</td><td><strong>Cho vào</strong></td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Liên hệ thực tế trên <code>cuongthai.com</code>:</strong> Ở các ứng dụng web tách biệt frontend và backend — như chính <code>cuongthai.com</code> (frontend Next.js, backend Node.js + Express và có công cụ quản lý dự án kiểu Jira tên <strong>CT Work</strong>) — điều hướng phía frontend giúp giao diện gọn gàng, còn ranh giới kiểm soát truy cập thật luôn phải nằm ở backend Express để không ai vượt rào được bằng cách gõ thẳng URL hay gọi API trực tiếp.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "bảo mật bằng cách giấu nút" (chỉ ẩn menu trên React mà không khoá route và không chặn ở API backend).</strong> Nếu bạn chỉ giấu dòng chữ "Quản trị" khỏi thanh menu của Bệnh nhân, kẻ xấu chỉ cần gõ thẳng <code>/admin/doctors</code> lên thanh địa chỉ trình duyệt hoặc bắn lệnh <code>POST /api/v1/doctors</code> bằng Postman là vượt qua ngon ơ. Ma trận phân quyền phải được thực thi ở <em>cả hai tầng</em>: React Router Protected Route cho giao diện, và middleware <code>requireAuth</code> + <code>requireRole</code> + kiểm sở hữu ở Express cho bảo mật thật.</p></div>

<h3>8. Sản phẩm nộp được: Mẫu Bộ Thu Thập Yêu Cầu &amp; Q&amp;A Pack điền sẵn + Checklist tự soát theo 4 CQ của FLM</h3>
<p>Trước khi viết tài liệu SRS hoàn chỉnh ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a>, hãy chép mẫu dưới đây lưu vào thư mục <code>01_SRS/</code> trên OneDrive (bản Markdown đầy đủ đã để sẵn tại <code>chay/wdp301-d1-4-thu-thap-yeu-cau/mau-bo-thu-thap-yeu-cau-clinic.md</code>). Bộ yêu cầu, Q&amp;A Log và danh sách màn hình này không phải giấy tờ nháp — đây chính là <strong>đầu vào trực tiếp cho bộ tài liệu nộp On-going Assessment</strong> (SRS, SDS, Tasks/Issues Log) và làm cơ sở xác định màn hình/chức năng cho phần <strong>đánh giá LOC</strong> (theo FLM, giảng viên chấm LOC theo độ phức tạp và chất lượng màn/chức năng — mốc tối đa 180 LOC quy đổi mỗi sinh viên mỗi đợt On-going và 720 LOC quy đổi ở Final Presentation — không phải đếm dòng code thô). Hãy sao chép và thay thông tin ClinicBook bằng chính đề tài nhóm bạn:</p>

<pre><code class="language-text"># Requirements Discovery &amp; Q&amp;A Pack — Group G03 (ClinicBook)
- Course: WDP301 (FPT University) | Phase: Sessions 5-10 (Initiation -&gt; Iteration 1)
- Responsible (R): Dev B (BA) | Accountable (A): Dev A (Leader) | Consulted (C): BE, FE/QA, Doc

## 1. Customer (Lecturer) Q&amp;A Log
| ID    | Topic | Question asked                                             | Confirmed answer                                   | Impact on system                                                                                          |
|-------|-------|------------------------------------------------------------|----------------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| QA-01 | Scope | Can Guest browse doctors and free slots before logging in? | Yes; require login only when clicking Book.        | SCR-01/02 public; SCR-04 redirects to /login.                                                             |
| QA-02 | Jewel | Max active patients per 30-min doctor slot?                | Strictly 1 active (PENDING or CONFIRMED).          | Partial unique index on (doctorId, date, time) with partialFilterExpression: status in {PENDING,CONFIRMED}|
|       |       |                                                            |                                                    | (a plain unique index would block re-booking after cancellation, breaking the AC).                        |
| QA-03 | Rule  | Latest time a Patient may self-cancel an appointment?      | At least 2 hours before start; else call desk.     | F-07 returns HTTP 409 Conflict if &lt; 2 hours left.                                                         |
| QA-04 | Scope | Include online bank payment or full medical records (EHR)? | No; list under Won&#39;t have to protect 1-term scope. | Frozen in MoSCoW Won&#39;t have column.                                                                       |

## 2. Market Differentiation Summary (CQ1.2)
- Paper/Zalo: high double-booking risk, no live slot view, manual status tracking.
- Large marketplaces: built for multi-hospital listing, not internal front-desk queues.
- ClinicBook G03: unifies online patient self-booking + walk-in front-desk queue on one
  live slot pool, backed by a partial unique index for active bookings and 4-role access control.

## 3. MoSCoW Scope Snapshot
- Must (Iter 1-2): F-01..F-07, F-09, F-10, F-12, F-13
- Should (Iter 2): F-08 (search/filter), F-11 (walk-in), F-14 (user/staff management)
- Could (Iter 3 if time allows): Doctor rating, CSV export, React Native Patient view
- Won&#39;t (out of scope): Bank payment gateway, video call, AI diagnosis</code></pre>

<div class="callout ok"><strong>Checklist tự soát theo 4 CQ của FLM (đầu vào cho tài liệu On-going &amp; phần LOC):</strong>
<ul>
  <li><strong>Actor đầy đủ, hợp lý (CQ1.1):</strong> Tách rõ từng vai trò (có cả <code>Guest</code> nếu hệ thống có trang công khai), không ghi nhầm thực thể dữ liệu thành actor.</li>
  <li><strong>Điểm khác biệt thuyết phục (CQ1.2):</strong> So sánh trung thực với cách làm cũ/ứng dụng hiện có và nêu rõ tối thiểu 1 luật nghiệp vụ lõi ("viên ngọc").</li>
  <li><strong>User Story &amp; AC kiểm chứng được (CQ2.1):</strong> Đúng cấu trúc <code>As a / I want / so that</code> kèm <code>Given / When / Then</code> phủ cả ca lỗi lẫn kiểm quyền.</li>
  <li><strong>Luồng màn hình &amp; phân quyền không lỗ hổng (CQ2.2):</strong> Mọi chức năng đều có màn hình phục vụ, mọi màn đều đi tới được từ điểm vào và rõ quyền từng role.</li>
  <li><strong>MoSCoW thực tế:</strong> Rõ lát cắt <code>Must</code> cho Iteration 1 và có danh sách <code>Won&#39;t have</code> đã chốt để tránh phình phạm vi.</li>
  <li><strong>Đối chiếu mẫu lớp &amp; quy đổi LOC:</strong> Đối chiếu mẫu SRS/tài liệu giảng viên phát; hỏi giảng viên bảng quy đổi LOC của lớp để nắm cách tính LOC quy đổi theo độ phức tạp và chất lượng màn/chức năng.</li>
</ul></div>

<h3>9. Tự động soát lỗi bằng Node.js: script kiểm Ma trận Actor &times; Chức năng &times; Màn hình (chạy thật + output thật)</h3>
<p>Khi nhóm 3–5 người cùng chỉnh sửa tài liệu, lỗi hay gặp nhất là một bạn thêm chức năng <code>F-15 Xuất báo cáo doanh thu</code> vào bảng Actor nhưng quên vẽ màn hình, hoặc một bạn vẽ màn hình mới rồi gán nhầm <code>allowedRoles</code>. Thay vì 1 giờ sáng ngồi căng mắt dò từng trang Word trước buổi review, hãy để Node.js quét sạch toàn bộ ma trận chỉ trong tích tắc!</p>

<p><strong>Bước 1 — Lưu cấu trúc yêu cầu thành tệp JSON gọn (<code>clinic-requirements.json</code>):</strong> Dưới đây là phần trích mẫu của tệp dữ liệu thật được hai script đọc vào (tệp đầy đủ nằm ở <code>chay/wdp301-d1-4-thu-thap-yeu-cau/clinic-requirements.json</code>):</p>

<pre><code class="language-json">{
  "project": "ClinicBook — Dat lich kham phong kham (Nhom G03)",
  "actors": [
    { "id": "guest", "name": "Khach vang lai (Guest)" },
    { "id": "patient", "name": "Benh nhan (Patient)" },
    { "id": "receptionist", "name": "Le tan (Receptionist)" },
    { "id": "admin", "name": "Quan tri vien (Admin)" }
  ],
  "features": [
    { "id": "F-05", "name": "Dat lich kham (chong trung khung gio — Vien ngoc)", "actors": ["patient"], "moscow": "Must", "iteration": 1 }
  ],
  "screens": [
    {
      "id": "SCR-04",
      "route": "/book/:doctorId",
      "name": "Xac nhan dat lich kham",
      "entry": false,
      "allowedRoles": ["patient"],
      "features": ["F-05"],
      "next": ["SCR-05"]
    }
  ]
}</code></pre>

<p><strong>Giải nghĩa từng trường JSON cần có khi áp sang đề tài nhóm bạn:</strong></p>

<table>
<thead>
<tr><th>Trường JSON</th><th>Ý nghĩa &amp; cách hai script sử dụng</th></tr>
</thead>
<tbody>
<tr><td><code>actors[]</code> (<code>id</code>, <code>name</code>)</td><td>Danh sách vai trò gốc; mọi mã trong <code>features[].actors</code> và <code>screens[].allowedRoles</code> phải nằm trong danh sách này.</td></tr>
<tr><td><code>features[]</code> (<code>id</code>, <code>name</code>, <code>actors</code>, <code>moscow</code>, <code>iteration</code>)</td><td>Danh sách chức năng đánh mã <code>F-xx</code>, gắn actor sở hữu, mức MoSCoW và iteration dự kiến.</td></tr>
<tr><td><code>screens[].entry</code></td><td>Kiểu <code>true</code>/<code>false</code>: đánh dấu màn hình điểm vào (vd <code>/</code>, <code>/login</code>) để Script 02 bắt đầu duyệt BFS từ đây.</td></tr>
<tr><td><code>screens[].allowedRoles</code></td><td>Mảng mã actor được phép vào màn hình; Script 01 đối chiếu xem mọi actor sở hữu chức năng trên màn đều có mặt trong mảng này chưa.</td></tr>
<tr><td><code>screens[].features</code></td><td>Mảng mã chức năng (<code>F-xx</code>) đặt trên màn hình; mảng rỗng bị báo màn hình ma, còn chức năng không nằm ở màn nào bị báo chức năng mồ côi.</td></tr>
<tr><td><code>screens[].next</code></td><td>Mảng mã màn hình (<code>SCR-xx</code>) có thể chuyển tới từ màn hiện tại; Script 02 duyệt BFS theo các cạnh này để bắt màn cô lập và liên kết gãy.</td></tr>
<tr><td><code>userStories[]</code></td><td>Danh sách User Story (<code>id</code>, <code>featureId</code>, <code>moscow</code>, <code>statement</code>, <code>acceptanceCriteria</code>) được soát khuôn <code>As a/an ..., I want ..., so that ...</code> và <code>Given / When / Then</code>.</td></tr>
<tr><td><code>userStories[].acceptanceCriteria[].kind</code></td><td>Loại kịch bản AC: <code>"happy"</code>, <code>"error"</code> hoặc <code>"auth"</code>. Với story mức <code>Must</code>, Script 02 bắt buộc phải có ít nhất 1 kịch bản <code>"error"</code> hoặc <code>"auth"</code>.</td></tr>
</tbody>
</table>

<div class="callout ok"><strong>Cách chạy ngay trên máy của bạn:</strong> Cần <strong>Node.js 22 LTS</strong> (không cần cài gói npm nào), đặt tệp <code>clinic-requirements.json</code> <strong>nằm cùng thư mục</strong> cạnh hai tệp <code>.mjs</code>, mở terminal tại thư mục đó rồi chạy:<br>
<code>node 01-kiem-ma-tran-yeu-cau.mjs</code><br>
<code>node 02-kiem-screen-flow-va-story.mjs</code></div>

<p><strong>Bước 2 — Chạy Script 1 (<code>01-kiem-ma-tran-yeu-cau.mjs</code>) kiểm Ma trận Actor &times; Chức năng &times; Màn hình:</strong> Script chỉ dùng thư viện chuẩn của Node.js (chạy ngay trên Node 22 LTS, không cần cài gói ngoài). Nó tự bắt 4 lỗi kinh điển: <em>chức năng mồ côi</em> (có trong bảng nhưng không có màn hình), <em>màn hình ma</em> (vẽ ra nhưng không phục vụ chức năng nào), <em>actor rảnh rỗi</em> và <em>lệch quyền</em> (actor sở hữu chức năng nhưng thiếu tên trong <code>allowedRoles</code> của màn hình). Script chạy hai lượt — lượt 1 trên bản chuẩn ClinicBook G03, lượt 2 trên bản cố tình gài 3 lỗi để chứng minh máy bắt trúng bẫy:</p>

<pre><code class="language-javascript">import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(__dirname, &#39;clinic-requirements.json&#39;);
const spec = JSON.parse(fs.readFileSync(dataPath, &#39;utf8&#39;));

function auditMatrix(model) {
  const errors = [];
  const actorIds = new Set(model.actors.map((a) =&gt; a.id));
  const featureById = new Map(model.features.map((f) =&gt; [f.id, f]));
  const screensByFeature = new Map(model.features.map((f) =&gt; [f.id, []]));
  const featuresByActor = new Map(model.actors.map((a) =&gt; [a.id, []]));

  <span class="tok-comment">// 1. Gắn chức năng theo actor và kiểm actor có tồn tại không</span>
  for (const feat of model.features) {
    if (!feat.actors || feat.actors.length === 0) {
      errors.push(&#96;[&#36;{feat.id}] Khong co actor nao so huu chuc nang "&#36;{feat.name}"&#96;);
      continue;
    }
    for (const actorId of feat.actors) {
      if (!actorIds.has(actorId)) {
        errors.push(&#96;[&#36;{feat.id}] Tro toi actor khong ton tai "&#36;{actorId}"&#96;);
      } else {
        featuresByActor.get(actorId).push(feat.id);
      }
    }
  }

  <span class="tok-comment">// 2. Phát hiện actor khai báo nhưng không sở hữu chức năng nào</span>
  for (const [actorId, list] of featuresByActor.entries()) {
    if (list.length === 0) {
      errors.push(&#96;[ACTOR:&#36;{actorId}] Khai bao actor nhung khong co chuc nang nao&#96;);
    }
  }

  <span class="tok-comment">// 3. Duyệt màn hình: phát hiện màn ma, mã chức năng lạ và lệch quyền actor &lt;-&gt; màn</span>
  for (const scr of model.screens) {
    if (!scr.features || scr.features.length === 0) {
      errors.push(&#96;[&#36;{scr.id}] Man hinh ma ("&#36;{scr.name}") khong phuc vu chuc nang nao&#96;);
      continue;
    }
    const allowed = new Set(scr.allowedRoles);
    for (const fid of scr.features) {
      const feat = featureById.get(fid);
      if (!feat) {
        errors.push(&#96;[&#36;{scr.id}] Gan ma chuc nang khong ton tai "&#36;{fid}"&#96;);
        continue;
      }
      screensByFeature.get(fid).push(scr.id);
      for (const actorId of feat.actors) {
        if (!allowed.has(actorId)) {
          errors.push(
            &#96;[&#36;{scr.id} &lt;-&gt; &#36;{fid}] Lech quyen: actor "&#36;{actorId}" can dung &#36;{fid} nhung khong co trong allowedRoles cua &#36;{scr.id}&#96;
          );
        }
      }
    }
  }

  <span class="tok-comment">// 4. Phát hiện chức năng mồ côi (không có màn hình nào thực hiện)</span>
  for (const feat of model.features) {
    const linkedScreens = screensByFeature.get(feat.id) ?? [];
    if (linkedScreens.length === 0) {
      errors.push(
        &#96;[&#36;{feat.id}] Chuc nang mo coi (&#36;{feat.moscow}): "&#36;{feat.name}" khong co man hinh nao phuc vu&#96;
      );
    }
  }

  return { errors, screensByFeature, featuresByActor };
}

console.log(&#39;=== 1. MA TRAN ACTOR x CHUC NANG x MAN HINH (CLINICBOOK G03) ===&#39;);
const clean = auditMatrix(spec);
for (const feat of spec.features) {
  const scrs = clean.screensByFeature.get(feat.id).join(&#39;, &#39;) || &#39;(KHONG CO MAN)&#39;;
  console.log(
    &#96;&#36;{feat.id} | &#36;{feat.moscow.padEnd(6)} | Iter &#36;{feat.iteration} | Actors: &#36;{feat.actors.join(&#39;,&#39;).padEnd(13)} | Screens: &#36;{scrs}&#96;
  );
}
console.log(
  &#96;Tong ket ClinicBook G03: &#36;{spec.actors.length} actors, &#36;{spec.features.length} chuc nang, &#36;{spec.screens.length} man hinh -&gt; &#36;{clean.errors.length === 0 ? &#39;HOP LE (0 loi)&#39; : clean.errors.length + &#39; loi&#39;}&#96;
);

<span class="tok-comment">// Tạo bản mô phỏng có 3 lỗi hay gặp của sinh viên để thử bắt bẫy</span>
const buggySpec = structuredClone(spec);
buggySpec.features.push({
  id: &#39;F-15&#39;,
  name: &#39;Xuat bao cao doanh thu theo thang&#39;,
  actors: [&#39;admin&#39;],
  moscow: &#39;Must&#39;,
  iteration: 2,
});
buggySpec.screens.push({
  id: &#39;SCR-12&#39;,
  route: &#39;/about-clinic&#39;,
  name: &#39;Trang gioi thieu tinh&#39;,
  entry: false,
  allowedRoles: [&#39;guest&#39;],
  features: [],
  next: [],
});
const scr04 = buggySpec.screens.find((s) =&gt; s.id === &#39;SCR-04&#39;);
scr04.allowedRoles = [&#39;admin&#39;];

console.log(&#39;&#92;n=== 2. THU BAT BAY TREN MA TRAN CO LOI (MO PHONG NHOM CHUA SOAT) ===&#39;);
const buggy = auditMatrix(buggySpec);
console.log(&#96;Phat hien &#36;{buggy.errors.length} loi:&#96;);
for (const err of buggy.errors) {
  console.log(&#96;  [FAIL] &#36;{err}&#96;);
}</code></pre>

<p>Kết quả chạy thật (<code>node chay/wdp301-d1-4-thu-thap-yeu-cau/01-kiem-ma-tran-yeu-cau.mjs</code>):</p>
<div class="out">=== 1. MA TRAN ACTOR x CHUC NANG x MAN HINH (CLINICBOOK G03) ===
F-01 | Must   | Iter 1 | Actors: guest,patient | Screens: SCR-01
F-02 | Must   | Iter 1 | Actors: guest,patient | Screens: SCR-02
F-03 | Must   | Iter 1 | Actors: guest         | Screens: SCR-03
F-04 | Must   | Iter 1 | Actors: guest         | Screens: SCR-03
F-05 | Must   | Iter 1 | Actors: patient       | Screens: SCR-04
F-06 | Must   | Iter 1 | Actors: patient       | Screens: SCR-05
F-07 | Must   | Iter 2 | Actors: patient       | Screens: SCR-06
F-08 | Should | Iter 2 | Actors: guest,patient | Screens: SCR-01
F-09 | Must   | Iter 1 | Actors: receptionist  | Screens: SCR-07
F-10 | Must   | Iter 2 | Actors: receptionist  | Screens: SCR-08
F-11 | Should | Iter 2 | Actors: receptionist  | Screens: SCR-07
F-12 | Must   | Iter 1 | Actors: admin         | Screens: SCR-09
F-13 | Must   | Iter 1 | Actors: admin         | Screens: SCR-10
F-14 | Should | Iter 2 | Actors: admin         | Screens: SCR-11
Tong ket ClinicBook G03: 4 actors, 14 chuc nang, 11 man hinh -&gt; HOP LE (0 loi)

=== 2. THU BAT BAY TREN MA TRAN CO LOI (MO PHONG NHOM CHUA SOAT) ===
Phat hien 3 loi:
  [FAIL] [SCR-04 &lt;-&gt; F-05] Lech quyen: actor "patient" can dung F-05 nhung khong co trong allowedRoles cua SCR-04
  [FAIL] [SCR-12] Man hinh ma ("Trang gioi thieu tinh") khong phuc vu chuc nang nao
  [FAIL] [F-15] Chuc nang mo coi (Must): "Xuat bao cao doanh thu theo thang" khong co man hinh nao phuc vu</div>

<p><strong>Bước 3 — Chạy Script 2 (<code>02-kiem-screen-flow-va-story.mjs</code>) kiểm đồ thị Screen Flow &amp; chất lượng User Story:</strong> Dùng duyệt theo chiều rộng (BFS — Breadth-First Search) xuất phát từ các màn hình điểm vào (<code>SCR-01</code>, <code>SCR-03</code>), script kiểm 11/11 màn hình đều đi tới được và không có liên kết gãy (lưu ý: BFS chỉ kiểm tính liên thông từ entry screen, không kiểm đường đi theo từng role); đồng thời kiểm từng User Story có đúng khuôn <code>As a/an ... I want ... so that ...</code>, có chuẩn <code>Given / When / Then</code> và các story <code>Must</code> không bị thiếu kịch bản lỗi/kiểm quyền:</p>

<pre><code class="language-javascript">import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const spec = JSON.parse(
  fs.readFileSync(path.join(__dirname, &#39;clinic-requirements.json&#39;), &#39;utf8&#39;)
);

function auditScreenFlow(screens) {
  const errors = [];
  const byId = new Map(screens.map((s) =&gt; [s.id, s]));
  const visited = new Set();
  const queue = [];

  for (const s of screens) {
    for (const target of s.next ?? []) {
      if (!byId.has(target)) {
        errors.push(&#96;[FLOW:&#36;{s.id}] Tro toi man hinh khong ton tai "&#36;{target}"&#96;);
      }
    }
    if (s.entry) {
      visited.add(s.id);
      queue.push(s.id);
    }
  }

  while (queue.length &gt; 0) {
    const id = queue.shift();
    const cur = byId.get(id);
    for (const target of cur.next ?? []) {
      if (!byId.has(target)) continue;
      if (!visited.has(target)) {
        visited.add(target);
        queue.push(target);
      }
    }
  }

  for (const s of screens) {
    if (!visited.has(s.id)) {
      errors.push(&#96;[FLOW:&#36;{s.id}] Man hinh bi co lap ("&#36;{s.name}") — khong co duong di tu entry screen&#96;);
    }
  }
  return { errors, reachableCount: visited.size, total: screens.length };
}

function auditUserStories(stories) {
  const errors = [];
  const storyPattern = /^As an? .+, I want .+, so that .+&#92;.&#36;/i;
  const gwtPattern = /Given .+, When .+, Then .+/i;

  for (const us of stories) {
    if (!storyPattern.test(us.statement)) {
      errors.push(&#96;[&#36;{us.id}] Sai mau "As a ..., I want ..., so that ..."&#96;);
    }
    const acList = us.acceptanceCriteria ?? [];
    if (acList.length &lt; 2) {
      errors.push(&#96;[&#36;{us.id}] Qua it Acceptance Criteria (can &gt;= 2 kich ban)&#96;);
    }
    let hasNegativeOrAuth = false;
    for (const ac of acList) {
      if (!gwtPattern.test(ac.text)) {
        errors.push(&#96;[&#36;{us.id}] AC khong dung cau truc Given / When / Then: "&#36;{ac.text.slice(0, 45)}..."&#96;);
      }
      if (ac.kind === &#39;error&#39; || ac.kind === &#39;auth&#39;) hasNegativeOrAuth = true;
    }
    if (us.moscow === &#39;Must&#39; &amp;&amp; !hasNegativeOrAuth) {
      errors.push(&#96;[&#36;{us.id}] Story Must-have chi co Happy Path, thieu kich ban loi hoac kiem quyen&#96;);
    }
  }
  return errors;
}

console.log(&#39;=== 1. KIEM SCREEN FLOW &amp; USER STORY (CLINICBOOK G03) ===&#39;);
const flowOk = auditScreenFlow(spec.screens);
const storyOk = auditUserStories(spec.userStories);
console.log(
  &#96;Screen Flow: di toi duoc &#36;{flowOk.reachableCount}/&#36;{flowOk.total} man hinh -&gt; &#36;{flowOk.errors.length === 0 ? &#39;HOP LE (0 loi)&#39; : flowOk.errors.length + &#39; loi&#39;}&#96;
);
console.log(
  &#96;User Stories: kiem &#36;{spec.userStories.length} story -&gt; &#36;{storyOk.length === 0 ? &#39;HOP LE (0 loi)&#39; : storyOk.length + &#39; loi&#39;}&#96;
);

<span class="tok-comment">// Bản mô phỏng có lỗi hay gặp: màn hình bị cô lập + liên kết gãy + story thiếu chuẩn</span>
const badScreens = structuredClone(spec.screens);
badScreens.push({
  id: &#39;SCR-99&#39;,
  route: &#39;/admin/audit-logs&#39;,
  name: &#39;Nhat ky he thong (quen gan link)&#39;,
  entry: false,
  allowedRoles: [&#39;admin&#39;],
  features: [&#39;F-14&#39;],
  next: [&#39;SCR-404&#39;],
});
const badStories = [
  {
    id: &#39;US-99&#39;,
    featureId: &#39;F-05&#39;,
    moscow: &#39;Must&#39;,
    statement: &#39;Patient can book doctor slot.&#39;,
    acceptanceCriteria: [
      { kind: &#39;happy&#39;, text: &#39;Booking works fast and looks nice.&#39; }
    ]
  }
];

console.log(&#39;&#92;n=== 2. THU BAT BAY SCREEN FLOW &amp; USER STORY KEM ===&#39;);
const badFlowRes = auditScreenFlow(badScreens);
const badStoryRes = auditUserStories(badStories);
for (const e of [...badFlowRes.errors, ...badStoryRes]) {
  console.log(&#96;  [FAIL] &#36;{e}&#96;);
}</code></pre>

<p>Kết quả chạy thật (<code>node chay/wdp301-d1-4-thu-thap-yeu-cau/02-kiem-screen-flow-va-story.mjs</code>):</p>
<div class="out">=== 1. KIEM SCREEN FLOW &amp; USER STORY (CLINICBOOK G03) ===
Screen Flow: di toi duoc 11/11 man hinh -&gt; HOP LE (0 loi)
User Stories: kiem 4 story -&gt; HOP LE (0 loi)

=== 2. THU BAT BAY SCREEN FLOW &amp; USER STORY KEM ===
  [FAIL] [FLOW:SCR-99] Tro toi man hinh khong ton tai "SCR-404"
  [FAIL] [FLOW:SCR-99] Man hinh bi co lap ("Nhat ky he thong (quen gan link)") — khong co duong di tu entry screen
  [FAIL] [US-99] Sai mau "As a ..., I want ..., so that ..."
  [FAIL] [US-99] Qua it Acceptance Criteria (can &gt;= 2 kich ban)
  [FAIL] [US-99] AC khong dung cau truc Given / When / Then: "Booking works fast and looks nice...."
  [FAIL] [US-99] Story Must-have chi co Happy Path, thieu kich ban loi hoac kiem quyen</div>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Trong Buổi 5–10 và buổi chấm On-going Assessment 1, giảng viên sẽ dò xem nhóm bạn có thật sự phân tích bài toán hay chỉ chép khuôn. Hãy tập trả lời trơn tru đúng 4 câu hỏi kiến tạo FLM sau (<strong>CQ1.1, CQ1.2, CQ2.1, CQ2.2</strong>):</p>
<ol>
  <li><strong>CQ1.1 — "Ai tương tác với hệ thống? Hãy liệt kê các actor và chức năng chi tiết của từng actor."</strong><br>
    <em>Trả lời tốt:</em> "Hệ thống ClinicBook của nhóm em có 4 actor tách biệt: <code>Guest</code> (xem bác sĩ và khung giờ trống, đăng ký/đăng nhập), <code>Patient</code> (đặt lịch chống trùng giờ, xem lịch của chính mình, hủy lịch trước ít nhất 2 giờ), <code>Receptionist</code> (xem bảng điều phối ngày, xác nhận/check-in/đổi giờ/hủy lịch, tạo lịch walk-in tại quầy) và <code>Admin</code> (quản lý bác sĩ, chuyên khoa, ca trực tuần và tài khoản nhân viên). Toàn bộ 14 chức năng <code>F-01</code> đến <code>F-14</code> đều gắn rõ mã và màn hình."<br>
    <em>Trả lời kém:</em> "Dạ hệ thống có User, Admin với Lịch hẹn — User vào đặt còn Admin quản lý hết ạ."<br>
    <em>Vì sao:</em> Gọi "Lịch hẹn" là actor là nhầm lẫn dữ liệu với vai trò, bỏ quên <code>Guest</code> khiến thiếu luồng công khai, còn "quản lý hết" cho thấy chưa hề xác định phạm vi cụ thể.</li>
  <li><strong>CQ1.2 — "Sản phẩm của nhóm khác gì với các sản phẩm tương tự trên thị trường?"</strong><br>
    <em>Trả lời tốt:</em> "Thay vì làm một sàn đa bệnh viện dàn trải, bọn em tập trung cho luồng vận hành khép kín của một phòng khám tư: bệnh nhân tự đặt online và lễ tân nhập khách walk-in/check-in trên cùng một quỹ khung giờ thực, khoá cứng chống đặt trùng ở backend/CSDL và tự động mở lại slot khi hủy trước mốc 2 giờ."<br>
    <em>Trả lời kém:</em> "Dạ giống BookingCare nhưng bản nhỏ hơn để bọn em làm đồ án môn học ạ."<br>
    <em>Vì sao:</em> Nói "bản nhỏ hơn" cho thấy không phân tích được nhu cầu thật; chỉ ra đúng nỗi đau vận hành và "viên ngọc" nghiệp vụ mới ăn điểm phân tích.</li>
  <li><strong>CQ2.1 — "Em đã thu thập, làm rõ và định nghĩa yêu cầu cho màn hình/chức năng em phụ trách như thế nào?"</strong><br>
    <em>Trả lời tốt:</em> "Trước khi code màn <code>SCR-04</code> (Xác nhận đặt lịch), em soạn câu hỏi về sức chứa mỗi khung giờ 30 phút, mốc hủy lịch và luồng chuyển hướng cho Guest, xác nhận với giảng viên rồi ghi vào Q&amp;A Log, sau đó viết <code>US-01</code> kèm 3 tiêu chí chấp nhận Given/When/Then phủ cả luồng đúng, lỗi trùng lịch HTTP 409 và chặn Guest chuyển về <code>/login</code>."<br>
    <em>Trả lời kém:</em> "Trưởng nhóm bảo em làm form đặt lịch nên em vẽ mấy ô input rồi gửi API ạ."<br>
    <em>Vì sao:</em> CLO1 chấm năng lực tự phân tích yêu cầu của chính cá nhân bạn trên phần việc mình phụ trách, không phải ngồi gõ máy theo lời bảo.</li>
  <li><strong>CQ2.2 — "Hệ thống có những màn hình/chức năng nào, mục đích từng màn và quan hệ giữa chúng ra sao?"</strong><br>
    <em>Trả lời tốt:</em> "Nhóm em có 11 màn hình (<code>SCR-01</code> đến <code>SCR-11</code>) chia thành 3 hành trình theo vai trò (Khách/Bệnh nhân, Lễ tân, Admin), xuất phát từ hai điểm vào <code>/</code> và <code>/login</code>. Bọn em kiểm chéo bằng 2 script Node.js: BFS (script 02) kiểm không có màn hình cô lập hay liên kết gãy từ điểm vào (lưu ý chỉ kiểm đồ thị đi tới được, chưa kiểm đường đi riêng theo từng role); còn script 01 kiểm chức năng mồ côi, màn hình ma và độ khớp giữa actor của chức năng với <code>allowedRoles</code> trên từng màn."<br>
    <em>Trả lời kém:</em> "Bọn em có trang chủ, đăng nhập, đặt lịch với trang admin — thiếu trang nào lúc code thêm sau ạ."<br>
    <em>Vì sao:</em> Thêm màn tùy hứng giữa chừng gây đứt luồng điều hướng, lệch hợp đồng giữa FE và BE, và thiếu sót khi tới hạn On-going.</li>
</ol>

<div class="callout warn"><strong>Trắc nghiệm tình huống nhanh:</strong> Trước buổi On-going Assessment 1 một ngày, nhóm bạn thêm chức năng <code>F-15: Admin xem thống kê tỷ lệ hủy lịch theo tháng</code> vào bảng Actor &times; Chức năng ở mức <code>Must have</code>, nhưng không có bất kỳ màn hình nào trong Screen List gắn với <code>F-15</code>. Lỗi này thuộc loại nào?<br>
<strong>A.</strong> Màn hình ma (Ghost Screen)<br>
<strong>B.</strong> Chức năng mồ côi (Orphan Feature — yêu cầu có trong bảng nhưng không có màn hình thực hiện)<br>
<strong>C.</strong> Lỗ hổng bảo mật IDOR<br>
<strong>D.</strong> Liên kết điều hướng gãy trong BFS<br>
<strong>Đáp án đúng: B.</strong> Chức năng mồ côi xuất hiện trong bảng yêu cầu (như lời hứa với giảng viên) nhưng lại không có giao diện hay đường dẫn nào để người dùng thực hiện — script <code>01-kiem-ma-tran-yeu-cau.mjs</code> sẽ bắt ngay lỗi này trước khi nhóm nộp hồ sơ.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Mọi bước trong bài này đều không phải "giấy tờ học thuật cho đủ bài chấm" — đó chính là quy trình bạn sẽ gặp hằng ngày khi đi thực tập <a href="/academy/courses/ojt202-on-the-job-training">OJT202</a> ở FPT Software hoặc các công ty sản phẩm:</p>
<ul>
  <li><strong>Phiên Refinement / Backlog Grooming (Tinh chỉnh backlog):</strong> Trước mỗi sprint, PO/BA ngồi cùng lập trình viên và QA soi từng User Story. Lập trình viên chủ động chất vấn các ca biên ("Hai người bấm đặt cùng một mili-giây thì sao?") và chốt tiêu chí chấp nhận Given/When/Then <em>trước khi</em> ước lượng thời gian.</li>
  <li><strong>Q&amp;A Sheet &amp; Change Request (CR) trong dự án outsourcing:</strong> Ở các dự án FPT Software làm cho khách Nhật hoặc Mỹ, mọi chỗ chưa rõ đều được ghi lên bảng Q&amp;A chính thức (học kỹ ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-5-qa-cr">Agile Teamwork bài 9.5</a>). Không lập trình viên nào tự ý đoán luật nghiệp vụ, vì đoán sai là mất công làm lại và phát sinh tranh chấp hợp đồng.</li>
  <li><strong>Theo dõi User Story và đầu việc trên bảng công việc:</strong> Các đội sản phẩm quản lý story, task và review trên công cụ kiểu Jira (như GitLab Issues trong WDP301, hoặc công cụ kiểu Jira tên <strong>CT Work</strong> trên <code>cuongthai.com</code>) để FE, BE và QA thống nhất trước phạm vi màn hình cùng ranh giới phân quyền trước khi mở trình soạn mã.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Khi phỏng vấn OJT hoặc vị trí Fullstack Junior, người phỏng vấn rất thích hỏi cách bạn làm rõ yêu cầu trước khi code. Dưới đây là <strong>3 mẫu trả lời STAR 4 câu</strong> (<em>Situation / Bối cảnh &rarr; Task / Nhiệm vụ &rarr; Action / Hành động &rarr; Result / Kết quả</em>) viết theo tình huống giả định — sau các đợt On-going và Final của WDP301, hãy điền số liệu thật của bạn vào các ô <code>[...]</code>:</p>
<ol>
  <li><strong>"Hãy kể một lần yêu cầu trong đồ án nhóm em bị mơ hồ. Em đã làm rõ nó thế nào?"</strong><br>
    <em>Mẫu STAR giả định:</em><br>
    <strong>S (Bối cảnh):</strong> Ở đầu Iteration 1 đồ án MERN WDP301 gồm <code>[3–5]</code> thành viên (đề tài <code>[tên đề tài]</code>), mô tả đề tài ban đầu chưa chốt mốc thời gian hủy lịch và cách xử lý khi hai người đặt trùng giờ.<br>
    <strong>T (Nhiệm vụ):</strong> Với vai trò <code>[vai của bạn]</code>, em cần chốt rõ luật nghiệp vụ trước khi FE và BE code lệch nhau.<br>
    <strong>A (Hành động):</strong> Em soạn bộ câu hỏi theo 6 nhóm phủ cả ca biên, phỏng vấn giảng viên đóng vai khách hàng, ghi lại toàn bộ quyết định vào Q&amp;A Log và chuyển thành User Story kèm tiêu chí chấp nhận Given/When/Then.<br>
    <strong>R (Kết quả — điền số thật sau kỳ học):</strong> <code>[vd: Cả BE và FE hoàn thành tính năng ___ ngay lượt đầu, giảm còn ___ lỗi hiểu nhầm yêu cầu ở đợt On-going ___.]</code></li>
  <li><strong>"Khi nhóm có quá nhiều ý tưởng mà thời gian làm đồ án rất gấp, em chọn làm cái gì trước?"</strong><br>
    <em>Mẫu STAR giả định:</em><br>
    <strong>S (Bối cảnh):</strong> Trong kỳ học WDP301 giới hạn 4 iteration, ban đầu nhóm muốn nhồi thêm thanh toán, chat và thống kê phức tạp bên cạnh luồng đặt lịch chính.<br>
    <strong>T (Nhiệm vụ):</strong> Nhóm phải khoá một phạm vi thực tế để Iteration 1 có sản phẩm chạy thật, không bị vỡ tiến độ.<br>
    <strong>A (Hành động):</strong> Em cùng nhóm phân loại toàn bộ chức năng theo bảng MoSCoW, ưu tiên luồng lõi "viên ngọc" vào nhóm <code>Must have</code>, đẩy bộ lọc và tạo lịch tại quầy sang <code>Should have</code>, đồng thời xác nhận rõ cột <code>Won&#39;t have</code> với giảng viên.<br>
    <strong>R (Kết quả — điền số thật sau kỳ học):</strong> <code>[vd: Nhóm bàn giao đủ ___/___ chức năng Must-have đúng hạn qua ___ iteration và bảo vệ cuối kỳ không bị hụt phạm vi.]</code></li>
  <li><strong>"Làm sao em đảm bảo danh sách màn hình frontend, API backend và phân quyền trong nhóm không bị sót hay lệch nhau?"</strong><br>
    <em>Mẫu STAR giả định:</em><br>
    <strong>S (Bối cảnh):</strong> Khi <code>[3–5]</code> thành viên cùng chia màn hình cho nhiều vai trò trong dự án MERN, rất dễ xảy ra cảnh có chức năng mà quên màn hình hoặc gán sai <code>allowedRoles</code>.<br>
    <strong>T (Nhiệm vụ):</strong> Em muốn có cách kiểm tra khách quan thay vì dò thủ công bằng mắt trước mỗi buổi nộp SRS.<br>
    <strong>A (Hành động):</strong> Nhóm lưu ma trận Actor &times; Chức năng &times; Màn hình và đồ thị Screen Flow dưới dạng JSON, rồi chạy 2 script Node.js: BFS kiểm không có màn cô lập và script kiểm ma trận bắt chức năng mồ côi, màn hình ma cùng lệch <code>allowedRoles</code> trước khi viết SRS và code.<br>
    <strong>R (Kết quả — điền số thật sau kỳ học):</strong> <code>[vd: Script bắt sớm ___ lỗi thiếu màn/lệch quyền và giữ đồng bộ toàn bộ ___ màn hình xuyên suốt tới buổi thuyết trình cuối.]</code></li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Lập Q&amp;A Log cho chính đề tài dự án xuyên suốt của bạn:</strong> Dựa trên đề tài bạn đã chọn ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a>, viết ít nhất 6 câu hỏi làm rõ phủ đủ 6 nhóm (phạm vi, logic lõi, ca biên, phân quyền, NFR, ranh giới iteration). Mang hỏi giảng viên (hoặc tự đóng vai Khách hàng trả lời nếu đang học Solo Mode) rồi lưu vào <code>01_SRS/</code> trên OneDrive.</li>
  <li><strong>Lập bảng Actor &times; Chức năng kèm MoSCoW:</strong> Liệt kê đủ các actor (nhớ kiểm xem có cần <code>Guest</code> không), đánh mã 10–14 chức năng (<code>F-01</code>..<code>F-14</code>), đánh dấu rõ "viên ngọc" và ghi rõ tối thiểu 3 mục <code>Won&#39;t have</code>.</li>
  <li><strong>Viết trọn 3 User Story kèm Given/When/Then:</strong> Chọn 3 chức năng <code>Must</code> quan trọng nhất (trong đó có "viên ngọc"). Mỗi story phải đúng khuôn <code>As a/an ..., I want ..., so that ...</code> và có ít nhất 1 nhánh Happy Path + 1 nhánh Lỗi nghiệp vụ hoặc Kiểm quyền.</li>
  <li><strong>Tạo tệp <code>requirements.json</code> cho dự án của bạn:</strong> Chép <code>chay/wdp301-d1-4-thu-thap-yeu-cau/clinic-requirements.json</code> vào thư mục <code>docs/</code> của repo nhóm rồi thay toàn bộ actor, chức năng, màn hình (có <code>entry</code>, <code>allowedRoles</code>, <code>next</code>) và user story sang đề tài của bạn.</li>
  <li><strong>Chạy cả hai script Node.js để kiểm tệp JSON của bạn:</strong> Trỏ <code>01-kiem-ma-tran-yeu-cau.mjs</code> và <code>02-kiem-screen-flow-va-story.mjs</code> vào tệp JSON vừa viết; thử cố tình xoá 1 quyền trên 1 màn hoặc thêm 1 chức năng không có màn để thấy máy báo <code>[FAIL]</code>, rồi sửa lại cho sạch lỗi.</li>
</ol>
<p><strong>Đạt khi:</strong> Thư mục OneDrive <code>01_SRS/</code> có đủ Q&amp;A Log và bảng MoSCoW; tệp <code>requirements.json</code> của dự án bạn chạy qua cả hai script đều in ra <code>HOP LE (0 loi)</code> cho ma trận Actor &times; Chức năng &times; Màn hình, BFS đi tới 100% số màn hình và mọi story <code>Must</code> đều vượt qua kiểm tra Given/When/Then + nhánh lỗi/kiểm quyền.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Requirements Elicitation (Thu thập yêu cầu)</span><span class="v">Quá trình chủ động phỏng vấn khách hàng (giảng viên trong WDP301) và đặt câu hỏi sắc bén để làm rõ luật nghiệp vụ cùng các ca biên.</span></div>
  <div class="kv"><span class="k">Actor (Tác nhân)</span><span class="v">Vai trò người dùng (như Guest, Patient, Receptionist, Admin) hoặc hệ thống ngoài tương tác với ứng dụng — không phải bảng CSDL.</span></div>
  <div class="kv"><span class="k">User Story (Câu chuyện người dùng — INVEST)</span><span class="v">Yêu cầu viết theo góc nhìn người dùng (<code>As a ..., I want ..., so that ...</code>) đạt 6 tiêu chuẩn Độc lập, Thảo luận được, Có giá trị, Ước lượng được, Nhỏ và Kiểm chứng được.</span></div>
  <div class="kv"><span class="k">Acceptance Criteria (Tiêu chí chấp nhận Given/When/Then)</span><span class="v">Bộ điều kiện Đạt/Trượt khách quan cho một User Story, phủ đủ luồng đúng, vi phạm luật nghiệp vụ và kiểm quyền.</span></div>
  <div class="kv"><span class="k">Functional vs. Non-Functional (Yêu cầu chức năng &amp; phi chức năng)</span><span class="v">FR nói hệ thống <em>làm được gì</em> (đặt lịch); NFR nói hệ thống làm <em>an toàn và tốt cỡ nào</em> (chống IDOR, toàn vẹn dữ liệu, responsive, phân trang).</span></div>
  <div class="kv"><span class="k">MoSCoW Prioritization (Ưu tiên hóa MoSCoW)</span><span class="v">Khung phân loại yêu cầu thành Must, Should, Could và Won&#39;t have để chặn phình phạm vi qua 4 iteration.</span></div>
  <div class="kv"><span class="k">Screen Flow (Sơ đồ luồng màn hình)</span><span class="v">Bản đồ điều hướng có hướng chỉ rõ điểm vào và mọi đường chuyển giữa các màn hình để không trang nào bị cô lập.</span></div>
  <div class="kv"><span class="k">Orphan Feature / Ghost Screen (Chức năng mồ côi / Màn hình ma)</span><span class="v">Hai lỗi lệch ma trận kinh điển: chức năng liệt kê trong bảng nhưng không có màn hình thực hiện (mồ côi), hoặc màn hình vẽ ra mà không phục vụ chức năng nào (ma).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Coi giảng viên là Khách hàng / Product Owner thật (CLO1, CQ2.1): chuẩn bị sẵn bộ 6 nhóm câu hỏi phủ cả luồng chính lẫn ca biên, nhắc lại bằng lời mình để xác nhận và ghi chép đầy đủ vào Q&amp;A Log.</li>
  <li>Tách rạch ròi các Actor theo tầng quyền (đừng bỏ quên <code>Guest</code> nếu có trang công khai) và đánh mã duy nhất từng chức năng (<code>F-01</code>..<code>F-14</code>) làm nổi bật tính năng lõi "viên ngọc" (CQ1.1).</li>
  <li>Chuẩn bị bảng so sánh trung thực với cách làm thủ công và sản phẩm hiện có để trả lời CQ1.2 thuyết phục bằng khác biệt vận hành thật thay vì bịa tính năng viển vông.</li>
  <li>Viết yêu cầu thành User Story đạt chuẩn INVEST đi kèm tiêu chí chấp nhận <code>Given / When / Then</code> đủ 3 nhánh (luồng đúng, luật nghiệp vụ, kiểm quyền/chống IDOR).</li>
  <li>Tách rõ yêu cầu chức năng (FR) và phi chức năng (NFR), đồng thời chốt chặt bảng <strong>MoSCoW</strong> — đặc biệt là danh sách <code>Won&#39;t have</code> — để bảo vệ tiến độ 4 iteration.</li>
  <li>Ánh xạ trọn vẹn sang Danh sách màn hình, Sơ đồ luồng màn hình và Ma trận phân quyền (CQ2.2), rồi chạy script Node.js soát sạch 0 lỗi trước khi chuyển sang viết SRS hoàn chỉnh ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a>.</li>
</ul>

<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Scrum Guide (Tài liệu gốc chính thức)</span><span class="lc-sub">Hiểu cách Product Backlog, tinh chỉnh yêu cầu và ranh giới hoàn thành khớp với nhịp làm việc theo iteration của WDP301.</span></span>
</a>
<a class="link-card" href="https://agilemanifesto.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Tuyên ngôn Agile (Agile Manifesto)</span><span class="lc-sub">Lý do cộng tác thường xuyên với khách hàng (hỏi rõ giảng viên sớm và đều) luôn hiệu quả hơn việc tự đoán yêu cầu một mình.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab (GitLab Docs)</span><span class="lc-sub">Hướng dẫn đưa trực tiếp User Story và tiêu chí chấp nhận Given/When/Then vào GitLab Issues và Milestones.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Chuẩn bảo mật chính thống giúp chuyển hóa xác thực, phân quyền role và chống IDOR thành các yêu cầu phi chức năng kiểm chứng được.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tra cứu hai mô-đun tích hợp sẵn <code>node:fs</code> và <code>node:path</code> dùng cho hai script tự kiểm ma trận yêu cầu không cần gói ngoài.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — Writing the SRS your lecturer will actually grade|||1.5 — Viết SRS đúng thứ giảng viên chấm",
      slug: "wdp301-d1-5-viet-srs",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Cấu trúc SRS kiểu template FU, viết đặc tả Use Case hoàn chỉnh, chuẩn hóa luật nghiệp vụ BR-xx, đặc tả màn hình & field, NFR kiểm chứng được, Change Log và script Node kiểm truy vết.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 1 · Lesson 1.5 · Initiation &amp; Iteration 1 (FLM Sessions 7–10 · CLO1, CLO2, CLO4 · CQ2.1, CQ2.2, CQ6.1–6.2)</span>
<h2>Write an SRS your lecturer actually grades: use cases, BR-xx rules, screen specs, traceability, and automated Node audits</h2>
<p class="lead">Many WDP301 teams collect great notes during interviews, then lose half their documentation points on On-going Assessment 1 because they hand in a wall of vague paragraphs where screens, rules, and code do not match. In this lesson you will learn what an <strong>SRS (Software Requirements Specification)</strong> really is, who reads it, how to organize it along the common FPT University structure (while following the exact template your lecturer distributes), how to write a complete <strong>Use Case Specification</strong>, how to catalog testable <strong>Business Rules (BR-xx)</strong>, how to specify screen fields and measurable <strong>NFRs</strong>, how to maintain document versions and a <strong>Change Log</strong> across four iterations, and how to run real Node.js scripts that auto-number every ID and audit <code>UC &harr; BR &harr; Screen</code> traceability automatically.</p>

<div class="callout ok"><strong>Where this lesson fits in the WDP301 syllabus (FLM):</strong> This lesson aligns with <strong>Sessions 7–10</strong> of FPT University syllabus <strong>sylID 12037</strong> (start of <strong>CONSTRUCTION — Iteration 1</strong>: clarifying requirements and documenting them before coding) and directly feeds every graded submission across the semester: <strong>On-going Assessments 1, 2, and 3</strong> (20% each, 45 minutes per team) and the <strong>Final Project Presentation</strong> (40%, 45 minutes per team), where the FLM explicitly grades your <em>SRS, SDS, Codes, Tasks/Issues Log, and rated LOC</em>. It cements <strong>CLO1</strong> (analyzing and defining clear project requirements), supplies exact field inputs for <strong>CLO2</strong> (database &amp; module design in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>), builds <strong>CLO4</strong> (team documentation discipline), and prepares you for Constructive Questions <strong>CQ2.1</strong>, <strong>CQ2.2</strong>, and <strong>CQ6.1–6.2</strong> (screen data, components, events, and business rules). If you have not yet gathered actors, user stories, and screen flows for your project, finish <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a> first; for a quick recap of actors and use cases, see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-1-requirements">Lesson 1.1</a>. For deeper academic theory on requirements engineering, pair this with <a href="/academy/courses/software-requirements">SWR302 (Software Requirements)</a>.</div>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d1-5-viet-srs-a1.webp" alt="Five-stage SRS traceability blueprint connecting user role silhouettes to use case ovals, business rule shields, screen wireframe field panels, and an automated verification matrix grid"></p>

<h3>1. What an SRS is, why it is not a rough note dump, and the 5 readers who depend on it</h3>
<p>Think of building a house. Before anyone buys bricks or pours concrete, the owner and the contractor sign a <strong>construction blueprint and specification contract</strong>: exact room dimensions, wall thickness, outlet locations, load limits, and what counts as a defective handover. Without that document, the electrician drills through the plumber&#39;s pipes, and on handover day the owner refuses to pay because "that is not what I asked for."</p>
<p>In software engineering, the <strong>SRS (Software Requirements Specification)</strong> is that contract. In <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a>, you used interviews, a Q&amp;A Log, User Stories, and a Screen Flow to <em>discover</em> what the clinic needs. The SRS turns those raw discoveries into one structured, uniquely numbered, testable baseline stored in your team&#39;s OneDrive folder (<code>01_SRS/</code> from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>). Notice a vital rule: an SRS specifies <strong>WHAT</strong> the system must do and <strong>WHAT constraints</strong> it must obey — it does <em>not</em> specify how you write React hooks or Mongoose schemas (that belongs in the <strong>SDS — Software Design Specification</strong> in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>).</p>

<p>Students often treat the SRS as paperwork written solely to please the lecturer. In reality, <strong>five distinct readers</strong> open your SRS across all 4 project iterations:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Your lecturer &amp; defense panel</div><div class="lz-nsub">Opens the SRS during every 45-minute On-going Assessment and the Final Presentation to check whether your live demo matches what you promised, whether business rules are non-trivial, and whether each member owns a real slice.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Frontend developers (React / React Native)</div><div class="lz-nsub">Reads Screen Specifications, field constraints, and Alternative/Exception Flows to build forms, disable buttons during submission, display exact error messages, and guard role-restricted routes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Backend developers (Node / Express / MongoDB)</div><div class="lz-nsub">Reads Business Rules (<code>BR-xx</code>) and Exception Flows to enforce server-side validation, database indexes, ownership checks, and exact HTTP status codes (<code>401</code>/<code>403</code>/<code>409</code>/<code>422</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Testers / QA (or teammates doing self-testing)</div><div class="lz-nsub">Converts Pre-conditions, Main/Exception Flows, and <code>BR-xx</code> thresholds directly into automated tests and manual Test Cases in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a> — no guessing required.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Future you (6 weeks later) &amp; new teammates</div><div class="lz-nsub">Before the final defense, when you forget why cancellation was locked at 2 hours instead of 24 hours, the SRS Change Log and <code>BR-xx</code> table answer in ten seconds without digging through old chat messages.</div></div></div>
</div>

<h3>2. Anatomy of an FU-style SRS (common structure vs. your lecturer&#39;s official template)</h3>
<div class="callout warn"><strong>Important note on the official FPT University template:</strong> According to the WDP301 FLM syllabus, the official <em>Guides &amp; Templates (for Students &amp; Teachers)</em> are distributed directly by your lecturer or FU LMS. Different classes may order sections slightly differently (for example, placing Screen Mockups before or inside Functional Requirements, or combining Functional Requirements with Use Cases). This lesson teaches the <strong>8-layer industry &amp; FU-style standard structure</strong> so you master the substance of every section and can slot it cleanly into the exact Word/Google Docs template your lecturer gives your class.</div>

<p>Read the 8 layers from top to bottom. Each layer narrows the zoom from business context down to verifiable fields and traceability:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Cover &amp; Change Log</span><span class="lz-v">Project name, team code (e.g., <code>G03</code>), document version (<code>v1.0</code>), author list, and Revision History table showing every update across iterations.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Product Overview</span><span class="lz-v">Problem statement, project goals, comparison with existing solutions (CQ1.2), and crisp <strong>In-Scope vs. Out-of-Scope</strong> boundaries (from your <strong>MoSCoW</strong> table — Must / Should / Could / Won&#39;t have — built in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Actors &amp; Permissions</span><span class="lz-v">Every user role (<code>Guest</code>, <code>Patient</code>, <code>Receptionist</code>, <code>Admin</code>), responsibilities, and role-level access summary (CQ1.1).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Use Case Overview</span><span class="lz-v">High-level <strong>Use Case Diagram</strong> (grouped by actor/subsystem) plus a numbered Use Case Catalog (<code>UC-01</code>..<code>UC-08</code>) mapped to features and iterations.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Use Case Specs</span><span class="lz-v">Detailed step-by-step specifications for core use cases: Pre/Post-conditions, Main Flow, Alternative Flows, and Exception Flows linked to <code>BR-xx</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">6. Business Rules</span><span class="lz-v">Centralized <code>BR-01</code>..<code>BR-10</code> catalog and state transition rules (e.g., appointment lifecycle) — written once, referenced everywhere.</span></div>
  <div class="lz-layer"><span class="lz-k">7. Screen &amp; Field Specs</span><span class="lz-v">Screen list, Screen Flow, wireframe reference, detailed <strong>Field Table</strong> (type, required, validation, source), and <strong>Events/Actions</strong> (CQ2.2, CQ6.1–6.2).</span></div>
  <div class="lz-layer"><span class="lz-k">8. NFRs &amp; RTM</span><span class="lz-v">Measurable Non-Functional Requirements (<code>NFR-01</code>..<code>NFR-06</code>) and the <strong>Requirements Traceability Matrix</strong> linking <code>UC &harr; Feature &harr; BR &harr; Screen</code>.</span></div>
</div>

<p>Notice how smoothly the SRS connects your previous work to the rest of WDP301:</p>

<table>
<thead>
<tr><th>SRS section</th><th>Direct input from Lesson 1.4</th><th>Downstream artifact it feeds</th></tr>
</thead>
<tbody>
<tr><td>Product Overview &amp; Scope</td><td>Q&amp;A Log, Market Comparison (CQ1.2), MoSCoW</td><td>Iteration Backlog &amp; Scope Shield (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>)</td></tr>
<tr><td>Actors &amp; Use Cases</td><td>Actor list (CQ1.1), Features <code>F-01..14</code>, User Stories</td><td>GitLab Issues &amp; Milestones (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>)</td></tr>
<tr><td>Business Rules (<code>BR-xx</code>)</td><td>Q&amp;A edge cases, Given/When/Then error rules</td><td>Express validation, Mongoose indexes &amp; Unit Tests (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">2.3</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">5.2</a>)</td></tr>
<tr><td>Screen &amp; Field Specs</td><td>Screen list <code>SCR-01..11</code>, Screen Flow (CQ2.2)</td><td>MongoDB Schema &amp; CRUD Matrix in SDS (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>)</td></tr>
<tr><td>NFRs &amp; Traceability Matrix</td><td>Quality constraints &amp; role matrix</td><td>Security hardening (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>) &amp; Defense Q&amp;A</td></tr>
</tbody>
</table>

<p>If you already took <a href="/academy/courses/software-development-project">SWP391</a>, you will recognize this backbone — the difference in WDP301 is that you are building a real MERN (and optionally React Native) web project in 4 fast iterations, so your SRS must stay lean, synchronized with GitLab Issues, and laser-focused on testable rules rather than 80 pages of filler.</p>

<h3>3. Use Case Diagrams and writing one complete Use Case Specification (ClinicBook sample: UC-03)</h3>
<p>Before writing detailed prose, your SRS needs a bird&#39;s-eye <strong>Use Case Diagram</strong>. It has only four core visual elements:</p>
<ul>
  <li><strong>System Boundary (rectangle):</strong> The perimeter of your application (e.g., <em>ClinicBook System</em>). Everything inside is what your team builds; everything outside is an Actor.</li>
  <li><strong>Actor (stick figure):</strong> Placed <em>outside</em> the boundary. Primary actors (those who trigger value, like <code>Patient</code>) go on the left; secondary external systems (if any, such as an SMTP email gateway) go on the right.</li>
  <li><strong>Use Case (oval):</strong> A complete user goal phrased as <em>Verb + Noun</em> (e.g., <em>Book Appointment</em>, <em>Cancel Appointment</em>, <em>Configure Weekly Shifts</em>). Never name an oval after a single button click like "Click Submit" or a database query like "Insert Document".</li>
  <li><strong>Relationships (arrows):</strong>
    <ul>
      <li><strong>Association (solid line):</strong> Connects an Actor to a Use Case they participate in.</li>
      <li><strong><code>&lt;&lt;include&gt;&gt;</code> (dashed arrow pointing FROM base UC TO included UC):</strong> Mandatory shared sub-behavior that <em>always</em> runs. Example: <code>Book Appointment</code> <code>--&lt;&lt;include&gt;&gt;--&gt;</code> <code>Verify Slot Availability</code>.</li>
      <li><strong><code>&lt;&lt;extend&gt;&gt;</code> (dashed arrow pointing FROM extension UC TO base UC):</strong> Optional or conditional behavior that only triggers under a specific condition. Example: <code>Suggest Nearest Free Slot</code> <code>--&lt;&lt;extend&gt;&gt;--&gt;</code> <code>Book Appointment</code> (only when the chosen slot is already taken).</li>
    </ul>
  </li>
</ul>

<p>To picture how those four symbols fit together on a canvas (e.g., Draw.io or Lucidchart), read the compact <strong>ClinicBook Use Case Diagram blueprint</strong> below — the outer frame is the <em>System Boundary</em> rectangle, the four roles stand on the left as stick-figure <em>Actors</em>, each <code>UC-xx</code> is an <em>oval</em> inside the rectangle, solid lines connect Actors to their ovals, and dashed arrows wire <code>&lt;&lt;include&gt;&gt;</code> / <code>&lt;&lt;extend&gt;&gt;</code> inside:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">System Boundary</span><span class="lz-v"><strong>Rectangle: ClinicBook System</strong> — 4 stick-figure Actors stand outside on the left; all <code>UC-01..UC-08</code> ovals live inside the rectangle.</span></div>
  <div class="lz-layer"><span class="lz-k">Actor: Guest</span><span class="lz-v">Solid line &rarr; oval <code>UC-01: Browse Doctors &amp; Free Slots</code> · oval <code>UC-02: Register / Login</code></span></div>
  <div class="lz-layer"><span class="lz-k">Actor: Patient</span><span class="lz-v">Solid line &rarr; oval <code>UC-01</code> · oval <code>UC-03: Book Appointment</code> · oval <code>UC-04: View My Appointments</code> · oval <code>UC-06: Cancel Appointment</code></span></div>
  <div class="lz-layer"><span class="lz-k">UC-03 Sub-links</span><span class="lz-v"><code>(UC-03: Book Appointment) --&lt;&lt;include&gt;&gt;--&gt; (Verify Slot Availability)</code> (mandatory, arrow points to helper)<br><code>(Suggest Nearest Free Slot) --&lt;&lt;extend&gt;&gt;--&gt; (UC-03: Book Appointment)</code> (conditional on 409 conflict, arrow points back to base)</span></div>
  <div class="lz-layer"><span class="lz-k">Actor: Receptionist</span><span class="lz-v">Solid line &rarr; oval <code>UC-07: Manage Daily Queue, Check-in &amp; Walk-in</code></span></div>
  <div class="lz-layer"><span class="lz-k">Actor: Admin</span><span class="lz-v">Solid line &rarr; oval <code>UC-05: Manage Doctors &amp; Weekly Shifts</code> · oval <code>UC-08: Manage Accounts &amp; Lock/Unlock</code></span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Reversing <code>&lt;&lt;include&gt;&gt;</code> and <code>&lt;&lt;extend&gt;&gt;</code> arrows, or putting database operations in Use Cases.</strong> Students routinely draw the arrow from <em>Book Appointment</em> to <em>Suggest Nearest Free Slot</em> as <code>&lt;&lt;extend&gt;&gt;</code> — backwards! Remember the simple rule: <strong><code>&lt;&lt;include&gt;&gt;</code> points toward the helper</strong> ("Base needs Helper"), while <strong><code>&lt;&lt;extend&gt;&gt;</code> points back toward the base</strong> ("Extension plugs into Base when condition holds"). Equally fatal: drawing ovals like "Hash Password with bcrypt" or "Connect to MongoDB". Users do not have a goal called "Connect to MongoDB" — keep technical internals out of the Use Case Diagram and save them for the SDS.</p></div>

<p><strong>Now zoom in on a single Use Case Specification.</strong> Think of an airline flight operations manual: the <strong>Main Flow</strong> is a normal takeoff-to-landing flight; an <strong>Alternative Flow</strong> is a routine runway change due to wind (still reaches the destination); an <strong>Exception Flow</strong> is a warning light forcing an abort or emergency procedure (does not complete the booking, safely preserves state). Every high-value Use Case in your WDP301 SRS follows this 5-stage anatomy:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Header &amp; Links</span><span class="lz-d">Unique ID (<code>UC-03</code>), linked Feature (<code>F-05</code>), Actor(s), Screens (<code>SCR-02/04/05</code>), and Trigger.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Pre / Post-conditions</span><span class="lz-d">What must be true <em>before</em> step 1, and exact system state after both <strong>success</strong> and <strong>failure</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Main Flow</span><span class="lz-d">Numbered ping-pong steps (Actor acts &rarr; System validates &amp; responds) for the clean Happy Path.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Alternative Flows</span><span class="lz-d">Valid branches (<code>AF-01</code>, <code>AF-02</code>) anchored to an exact step number (e.g., Guest redirected to login and returned).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Exception Flows</span><span class="lz-d">Failure branches (<code>EF-01..04</code>) anchored to exact steps, citing <code>BR-xx</code> codes and HTTP responses.</span></div>
</div>

<p>Below is a <strong>complete, copy-ready Use Case Specification</strong> for our running sample project <strong>ClinicBook (Group G03)</strong> — covering the core "Jewel" feature <code>F-05</code> (<code>UC-03: Book Appointment</code>, using the exact auto-generated numbering from Section 10):</p>

<pre><code class="language-text">### Use Case Specification: UC-03 — Book Appointment (Prevent Double-Booking)

- Use Case ID   : UC-03 (Linked Feature: F-05 · User Story: US-01 · Target: Iteration 1)
- Primary Actor : Patient (Guest is redirected through SCR-03 Login first)
- Screens       : SCR-02 (/doctors/:id) -&gt; SCR-04 (/book/:doctorId) -&gt; SCR-05 (/my-appointments)
- Business Rules: BR-01, BR-02, BR-03, BR-04
- Trigger       : Patient clicks an available 30-minute time slot on SCR-02.

#### Pre-conditions
1. Patient has an active, unlocked account (isLocked = false) and a valid login session.
2. Selected doctor is active (isActive = true) and has a configured shift on slotDate.

#### Post-conditions
- Success: A new Appointment record is saved with status = PENDING and patientId from the
  authenticated token; the chosen (doctorId, slotDate, slotTime) slot immediately disappears
  from the available list on SCR-02.
- Failure: Zero records are inserted; no existing booking is overwritten; the UI displays
  a clear, actionable error message.

#### Main Flow (Happy Path)
1. [Actor]  On SCR-02, Patient selects a date (slotDate) and clicks an available 30-min slot.
2. [System] Navigates to SCR-04 (/book/:doctorId), showing read-only doctor name, slotDate,
            slotTime, and input fields for patientPhone and symptomNote.
3. [Actor]  Patient enters/confirms patientPhone and types symptomNote, then clicks "Confirm Booking".
4. [System] Frontend disables the submit button while pending (preventing accidental double-click)
            and sends the booking request with the patient&#39;s JWT to the backend.
5. [System] Backend validates input format (BR-04), checks slotDate + slotTime is at least 30
            minutes in the future (BR-02), and verifies Patient has &lt; 3 active bookings (BR-03).
6. [System] Backend inserts the Appointment with status = PENDING; the database partial unique
            index on (doctorId, slotDate, slotTime) for status in {PENDING, CONFIRMED} enforces
            single occupancy atomically (BR-01).
7. [System] Backend returns HTTP 201 Created; frontend redirects to SCR-05 (/my-appointments)
            and displays the new booking at the top of the list.

#### Alternative Flows
- AF-01 (At Step 1 — Unauthenticated Guest):
  If the user is not logged in, System redirects to SCR-03 (/login?returnUrl=/book/:doctorId).
  After successful login, System returns to SCR-04 with the selected slot preserved.
- AF-02 (At Step 2 — Change Slot):
  Patient clicks "Choose another slot"; System navigates back to SCR-02 without saving anything.

#### Exception Flows
- EF-01 (At Step 6 — Slot Already Taken, violates BR-01):
  Another patient booked the same slot milliseconds earlier. Database rejects the duplicate key;
  Backend returns HTTP 409 Conflict (code: SLOT_ALREADY_BOOKED). Frontend shows an alert and
  refreshes available slots so Patient can pick another time.
- EF-02 (At Step 5 — Slot Too Close / In Past, violates BR-02):
  Requested slot starts in less than 30 minutes. Backend returns HTTP 422 Unprocessable Content;
  Frontend highlights the slot error and prompts Patient to pick a later time.
- EF-03 (At Step 5 — Too Many Active Bookings, violates BR-03):
  Patient already has 3 PENDING/CONFIRMED appointments. Backend returns HTTP 409 Conflict
  (code: MAX_ACTIVE_BOOKINGS) with a link to SCR-05 to review or cancel an existing slot.
- EF-04 (At Step 5 — Invalid Input, violates BR-04):
  patientPhone is not 10 digits starting with 0, or symptomNote is outside 5–500 characters.
  Backend returns HTTP 422 with per-field details; Frontend marks the invalid inputs inline.</code></pre>

<p>Look at how clean that is: a Frontend dev, a Backend dev, and a Tester can read those 45 lines and build <strong>the exact same behavior</strong> without a single messy argument on chat (and if <em>partial unique index</em> in Step 6 looks unfamiliar, we unpack it with a concrete everyday analogy right below in Section 4).</p>

<h3>4. Cataloging Business Rules with <code>BR-xx</code> IDs (and the attacker&#39;s angle)</h3>
<p>Why should you pull business rules out into a numbered table (<code>BR-01</code>, <code>BR-02</code>…) instead of burying them inside Use Case paragraphs? Imagine your lecturer reviews Iteration 2 and says: <em>"2 hours before cancellation is too loose — tighten it to 4 hours."</em> If that rule was copied into five different pages of prose, you will change three places and miss two — creating a self-contradictory SRS. With <code>BR-xx</code> IDs, you maintain a <strong>Single Source of Truth</strong>: edit <code>BR-07</code> once, then look up the Traceability Matrix to update every UC, screen, and test case that cites <code>BR-07</code>.</p>

<p>Here is the full <strong>10-rule Business Rules Catalog (<code>BR-01</code>..<code>BR-10</code>)</strong> for ClinicBook G03 (matching the exact IDs auto-numbered by Script 1 in Section 10):</p>

<table>
<thead>
<tr><th>ID</th><th>Rule name</th><th>Testable condition</th><th>Violation behavior</th><th>Applies to</th></tr>
</thead>
<tbody>
<tr><td><code>BR-01</code></td><td>Single-occupancy 30-min slot</td><td>At most 1 active appointment (<code>status &isin; {PENDING, CONFIRMED}</code>) per <code>(doctorId, slotDate, slotTime)</code>, enforced via partial unique index</td><td><code>HTTP 409 Conflict</code> (<code>SLOT_ALREADY_BOOKED</code>)</td><td><code>UC-03</code>, <code>UC-07</code></td></tr>
<tr><td><code>BR-02</code></td><td>30-minute future booking cutoff</td><td>Requested <code>slotDate + slotTime</code> must be &ge; <code>now + 30 minutes</code> (clinic timezone)</td><td><code>HTTP 422 Unprocessable Content</code></td><td><code>UC-01</code>, <code>UC-03</code></td></tr>
<tr><td><code>BR-03</code></td><td>Max 3 active bookings per patient</td><td>One <code>patientId</code> may hold at most 3 appointments in <code>PENDING</code> or <code>CONFIRMED</code> simultaneously</td><td><code>HTTP 409 Conflict</code> (<code>MAX_ACTIVE_BOOKINGS</code>)</td><td><code>UC-03</code></td></tr>
<tr><td><code>BR-04</code></td><td>Phone &amp; symptom format</td><td><code>patientPhone</code> = 10 digits starting with <code>0</code>; <code>symptomNote</code> trimmed length between 5 and 500 chars</td><td><code>HTTP 422</code> with field-level details</td><td><code>UC-03</code></td></tr>
<tr><td><code>BR-05</code></td><td>Record ownership (Anti-IDOR)</td><td><code>Patient</code> may only read or cancel appointments where <code>appointment.patientId === req.user.id</code></td><td><code>HTTP 403 Forbidden</code></td><td><code>UC-04</code>, <code>UC-06</code></td></tr>
<tr><td><code>BR-06</code></td><td>Valid doctor shift interval</td><td><code>startTime &lt; endTime</code>, duration divisible by 30 minutes, no overlap with another shift of the same doctor on the same weekday</td><td><code>HTTP 422</code> (format) / <code>HTTP 409</code> (overlap)</td><td><code>UC-05</code></td></tr>
<tr><td><code>BR-07</code></td><td>2-hour self-cancellation cutoff</td><td><code>Patient</code> may cancel online only when remaining time until appointment start is &ge; 120 minutes</td><td><code>HTTP 409 Conflict</code> + show front-desk hotline</td><td><code>UC-06</code></td></tr>
<tr><td><code>BR-08</code></td><td>Auto-reopen cancelled slot</td><td>Transitioning to <code>CANCELLED</code> removes the booking from the partial unique index filter, making the slot bookable immediately</td><td>Slot remains bookable on next query</td><td><code>UC-06</code>, <code>UC-07</code></td></tr>
<tr><td><code>BR-09</code></td><td>Strict status state machine</td><td>Allowed transitions only: <code>PENDING &rarr; CONFIRMED / CANCELLED</code>, <code>CONFIRMED &rarr; CHECKED_IN / CANCELLED</code>, <code>CHECKED_IN &rarr; COMPLETED</code>; terminal states cannot revert</td><td><code>HTTP 409 Conflict</code> (<code>INVALID_TRANSITION</code>)</td><td><code>UC-07</code></td></tr>
<tr><td><code>BR-10</code></td><td>Locked account rejection</td><td>Accounts with <code>isLocked = true</code> are blocked at login and rejected on protected API endpoints</td><td><code>HTTP 403 Forbidden</code> (<code>ACCOUNT_LOCKED</code>)</td><td><code>UC-02</code>, <code>UC-08</code></td></tr>
</tbody>
</table>

<div class="callout ok"><strong>Quick explainer — What is a Partial Unique Index (used in <code>BR-01</code> and <code>BR-08</code>)?</strong> Think of a <strong>parking bay</strong>: the rule "at most one car per bay" only counts <em>cars currently parked there</em>; once a car leaves (<code>CANCELLED</code>), the bay is free for the next driver immediately. A plain <em>unique index</em> on <code>(doctorId, slotDate, slotTime)</code> would permanently forbid re-booking a cancelled slot forever, whereas a <strong>partial unique index</strong> enforces uniqueness only on records matching a filter (<code>status &isin; {PENDING, CONFIRMED}</code>). As soon as a booking becomes <code>CANCELLED</code>, it drops out of the index filter so the slot reopens while the historical record stays preserved in the database. <em>Implementation note for <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>:</em> using the <code>$in</code> operator inside MongoDB&#39;s <code>partialFilterExpression</code> requires <strong>MongoDB 6.0+</strong>; if your environment runs an older MongoDB version (or when in doubt), verify your MongoDB version or use an equivalent filter supported across versions (such as a boolean field <code>isActiveSlot: true</code> matched with <code>$eq: true</code>).</div>

<p><strong>What if… &amp; the Attacker&#39;s Perspective (Business Logic Abuse):</strong> Notice how <code>BR-03</code>, <code>BR-05</code>, and <code>BR-09</code> are not "nice-to-have" paragraphs — they are your first line of security defense. What if your SRS omitted <code>BR-03</code> (max 3 active bookings)? A malicious competitor or prankster could script 50 requests in 2 seconds and reserve every single slot of every doctor for the entire month — a classic <strong>Denial of Inventory</strong> (business-logic exhaustion) attack where every single HTTP request looks "syntactically valid." What if your SRS omitted <code>BR-05</code> (ownership check)? An attacker logs in as Patient B, loops through appointment IDs, and cancels Patient A&#39;s visits — <strong>IDOR / Broken Object Level Authorization</strong> (covered deeply in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>). When you write these defenses straight into <code>BR-xx</code> during Week 2, Backend developers know they must enforce them and Testers know they must write automated tests to prove them (see <a href="/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan">Testing 1.4</a>).</p>

<h3>5. Screen Specifications: fields, constraints, events, and the bridge to SDS (CQ6.1–6.2)</h3>
<p>Constructive Questions <strong>CQ6.1 and CQ6.2</strong> ask you to explain the <em>data, UI components, events, and business rules of each screen you own</em>. A pretty Figma wireframe alone fails that question: looking at an empty text box labeled "Symptom", nobody knows whether it is required, what its max length is, whether leading spaces are trimmed, or what happens when the API returns <code>409 Conflict</code>.</p>
<p>Solve this by pairing every key screen with two crisp tables — a <strong>Field Specification Table</strong> and an <strong>Events &amp; Actions Table</strong>. Here is the complete sample for <code>SCR-04 — Confirm Appointment Booking</code> (<code>/book/:doctorId</code>):</p>

<table>
<thead>
<tr><th>Field key</th><th>UI label</th><th>Control type</th><th>Required</th><th>Validation / Rules</th><th>Data source / FE–BE note</th></tr>
</thead>
<tbody>
<tr><td><code>doctorId</code></td><td>Doctor</td><td>Read-only card</td><td>Yes</td><td>Valid ObjectId, doctor <code>isActive = true</code></td><td>From route param <code>:doctorId</code> + doctor detail API</td></tr>
<tr><td><code>slotDate</code></td><td>Appointment Date</td><td>Read-only text (<code>YYYY-MM-DD</code>)</td><td>Yes</td><td>Valid date, satisfies <code>BR-02</code></td><td>Passed from selected slot on <code>SCR-02</code></td></tr>
<tr><td><code>slotTime</code></td><td>Time Slot</td><td>Read-only badge (<code>HH:mm</code>)</td><td>Yes</td><td>Belongs to doctor shift, not booked (<code>BR-01</code>, <code>BR-02</code>)</td><td>Passed from selected slot on <code>SCR-02</code></td></tr>
<tr><td><code>patientPhone</code></td><td>Contact Phone</td><td>Text input</td><td>Yes</td><td>10 digits starting with <code>0</code> (<code>BR-04</code>)</td><td>Pre-filled from logged-in profile; editable before submit</td></tr>
<tr><td><code>symptomNote</code></td><td>Symptoms / Reason</td><td>Textarea + char counter</td><td>Yes</td><td>Trimmed length 5–500 chars (<code>BR-04</code>)</td><td>User input; escaped on render to prevent XSS</td></tr>
</tbody>
</table>

<table>
<thead>
<tr><th>Event / Button</th><th>Allowed role</th><th>UI &amp; API action</th><th>Success / Error handling</th></tr>
</thead>
<tbody>
<tr><td>Page load (<code>/book/:doctorId</code>)</td><td><code>Patient</code> (<code>Guest</code> &rarr; <code>/login</code>)</td><td>Fetch doctor summary &amp; verify chosen slot is still free</td><td>If doctor inactive or slot vanished, show warning banner + button back to <code>SCR-02</code></td></tr>
<tr><td>Click <strong>Confirm Booking</strong></td><td><code>Patient</code></td><td>Run client validation, set <code>isSubmitting = true</code> (disable button), call <code>POST /api/v1/appointments</code></td><td><code>201</code>: toast success &rarr; redirect <code>SCR-05</code>; <code>409</code>: alert + refresh slots; <code>422</code>: inline field errors</td></tr>
<tr><td>Click <strong>Choose Another Slot</strong></td><td><code>Patient</code></td><td>Navigate back to <code>SCR-02</code> (<code>/doctors/:id</code>)</td><td>Discard unsaved form text cleanly</td></tr>
</tbody>
</table>

<p>Notice the payoff for Chapter 2: when you move to <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2 (SDS &amp; MongoDB Schema)</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3 (REST API Contract)</a>, the exact <code>Field key</code> column above becomes your JSON request body and Mongoose schema fields — zero guesswork and zero mismatched field names between FE and BE!</p>

<h3>6. Testable Non-Functional Requirements (NFRs) and the Requirements Traceability Matrix (RTM)</h3>
<p><strong>Rule for NFRs:</strong> Never write an NFR you cannot test on your team&#39;s laptops. Students love copying lines like <em>"System must achieve 99.99% uptime and support 100,000 concurrent users"</em> from random internet PDFs. The lecturer immediately asks: <em>"Show me how you tested 100,000 concurrent users on your laptop."</em> Silence. Instead, write <strong>realistic, verifiable NFRs</strong> that your team will actually prove before On-going Assessments:</p>

<table>
<thead>
<tr><th>ID</th><th>Category</th><th>Verifiable requirement (ClinicBook G03)</th><th>How our team verifies it</th></tr>
</thead>
<tbody>
<tr><td><code>NFR-01</code></td><td>Security</td><td>All passwords hashed with <code>bcrypt</code> (cost &ge; 10) before saving to MongoDB; <code>passwordHash</code> never returned in any API JSON response.</td><td>Inspect user document in MongoDB Compass and assert <code>passwordHash === undefined</code> in API tests.</td></tr>
<tr><td><code>NFR-02</code></td><td>Security</td><td>All private/write APIs enforce JWT authentication, role guards, and record ownership server-side (returning <code>401</code> or <code>403</code>).</td><td>Run automated API tests for missing token (<code>401</code>), wrong role (<code>403</code>), and cross-patient access (<code>403</code>).</td></tr>
<tr><td><code>NFR-03</code></td><td>Data Integrity</td><td>Partial unique index on <code>(doctorId, slotDate, slotTime)</code> for <code>status &isin; {PENDING, CONFIRMED}</code> ensures two concurrent bookings yield exactly one created record.</td><td>Fire two parallel requests via <code>Promise.all</code> in integration test: assert one <code>201</code> and one <code>409</code>.</td></tr>
<tr><td><code>NFR-04</code></td><td>Performance</td><td>All list APIs (doctors, appointments, daily queue) support <code>page</code> &amp; <code>limit</code> with default <code>limit=10</code> and strict cap <code>limit &le; 50</code>.</td><td>Request <code>GET /api/v1/appointments?limit=200</code> and verify server caps or rejects above 50 items.</td></tr>
<tr><td><code>NFR-05</code></td><td>Usability</td><td>Core screens (<code>SCR-01..SCR-06</code>) built with responsive grid (Bootstrap / React-Bootstrap) show zero horizontal overflow at <code>375px</code> mobile and <code>1280px</code> desktop widths.</td><td>Check every screen in Chrome DevTools Device Toolbar at <code>375&times;812</code> and <code>1280&times;800</code> before each assessment.</td></tr>
<tr><td><code>NFR-06</code></td><td>Maintainability</td><td>Every API error follows one uniform JSON envelope <code>{ success: false, error: { code, message } }</code> and never exposes stack traces when <code>NODE_ENV=production</code>.</td><td>Trigger validation (<code>422</code>) and simulated internal error (<code>500</code>) with <code>NODE_ENV=production</code> in tests.</td></tr>
</tbody>
</table>

<p><strong>Requirements Traceability Matrix (RTM):</strong> The RTM is the single table that proves your SRS is internally consistent. Every row links <code>Use Case (UC-xx) &harr; Feature (F-xx) &harr; Actor &harr; Business Rules (BR-xx) &harr; Screens (SCR-xx)</code> (and later in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a> you append a column for <code>Test Case ID</code> and <code>GitLab Issue #</code>). When a lecturer points at the screen during a 45-minute defense and asks, <em>"Where is the rule preventing double-booking specified, and which screens touch it?"</em> you point straight at row <code>UC-03</code> and <code>UC-07</code> &rarr; <code>BR-01</code> &rarr; <code>SCR-02, SCR-04, SCR-05, SCR-07</code>. In Section 10 you will generate this exact table automatically from JSON so it can never go stale.</p>

<h3>7. Six SRS mistakes that cost students the most points (and how to fix them)</h3>
<p>Before submitting any SRS draft on OneDrive, scan it against these six classic grade-killers:</p>

<table>
<thead>
<tr><th>Mistake</th><th>Bad SRS line (loses points)</th><th>Fixed SRS line (passes review)</th></tr>
</thead>
<tbody>
<tr><td>1. Vague wording</td><td>"The booking page must load <em>fast</em>, look <em>user-friendly</em>, and handle errors <em>appropriately</em>, <em>etc.</em>"</td><td>"If a slot is taken, backend returns <code>HTTP 409</code>; UI displays an error banner and refreshes available slots (<code>EF-01</code>, <code>BR-01</code>)."</td></tr>
<tr><td>2. Untestable rules</td><td>"Patients cannot cancel too close to the appointment."</td><td>"<code>BR-07</code>: Patients may cancel online only when &ge; 120 minutes remain before slot start; &lt; 120 minutes returns <code>HTTP 409</code>."</td></tr>
<tr><td>3. Screen–UC mismatch</td><td><code>UC-03</code> says "Patient enters Insurance Code", but <code>SCR-04</code> field table and React form have no <code>insuranceCode</code> input.</td><td>Synchronize every field in <code>UC-03</code> with <code>SCR-04</code> and verify via the Node audit script (Section 10).</td></tr>
<tr><td>4. Happy Path only</td><td>Use case stops at "Patient clicks Confirm &rarr; Booking saved." Zero Alternative or Exception Flows.</td><td>Document guest redirect (<code>AF-01</code>) plus all 4 failure branches (<code>EF-01..04</code>) with exact <code>BR-xx</code> and HTTP codes.</td></tr>
<tr><td>5. Mixing SRS with SDS</td><td>Writing Mongoose schema code, JWT library names, or React <code>useEffect</code> hooks inside Use Case steps.</td><td>Keep SRS focused on actor-observable behavior &amp; rules; move architecture, collections, and modules to SDS (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>).</td></tr>
<tr><td>6. Copy-paste leftovers</td><td>A clinic booking SRS still mentions "Shopping Cart", "Shipping Address", or "Product SKU" from a senior&#39;s old sample.</td><td>Search the entire Word/Markdown file for foreign domain terms and verify every actor/screen ID against your project.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "Write Once in Week 2, Forget Forever" SRS.</strong> Many teams write a decent SRS for On-going Assessment 1, then change three screens and add two business rules while coding Iteration 2 and Iteration 3 — without updating the SRS. On Final Presentation day, the panel opens your SRS side-by-side with your live web app, sees buttons that do not exist in the SRS and screens in the SRS that were never built, and deducts points from both Documentation and Professional Attitude (CLO4). Treat the SRS as a <strong>living contract</strong>: allocate 20 minutes at the end of every iteration to sync the SRS and log a new version in the Change Log.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Hidden field drift between Use Cases, Screen Tables, and Backend Validation.</strong> This happens silently when Member A edits the <code>UC-03</code> text while Member B designs <code>SCR-04</code> in React. One person calls the field <code>note</code> (optional), another calls it <code>symptomNote</code> (required, 5–500 chars), and a third adds <code>insuranceCode</code>. The bug does not blow up until integration night before OA1! Using one shared <code>Field key</code> vocabulary in the SRS and running an automated field-check script (Section 10) kills this drift before a single line of React is written.</p></div>

<h3>8. Document Versioning and Change Log across 4 iterations</h3>
<p>In <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a> you established the OneDrive file naming convention <code>[TeamCode]_[DocName]_v[Major].[Minor]_[YYYYMMDD].[ext]</code> (for example, <code>G03_SRS_v1.0_20261207.docx</code>). Pair that filename with a <strong>Revision History (Change Log)</strong> table on Page 2 of your SRS so the lecturer sees disciplined evolution from Iteration 1 to Final Presentation:</p>

<ul>
  <li><strong><code>v0.x</code> (Drafts before approval):</strong> Internal team drafts (<code>v0.1</code> initial skeleton, <code>v0.2</code> after teammates add screen field tables).</li>
  <li><strong><code>v1.0</code> (Iteration 1 baseline — On-going Assessment 1):</strong> Approved baseline locking Iteration 1 scope, actors, core Use Cases (<code>UC-01..05</code>), and <code>BR-01..06</code>.</li>
  <li><strong><code>v1.1</code> (Minor revision — clarifications/fixes):</strong> Fixing lecturer feedback from OA1 (e.g., tightening <code>BR-02</code>&#39;s 30-minute booking cutoff or clarifying an error message) without changing major iteration scope.</li>
  <li><strong><code>v2.0</code> / <code>v3.0</code> / <code>v4.0</code> (Major iteration milestones):</strong> Adding Iteration 2 use cases (<code>UC-06..08</code> and <code>BR-07..10</code> for OA2), Iteration 3 refinements (OA3), and the final synchronized release document for Final Presentation.</li>
</ul>

<table>
<thead>
<tr><th>Version</th><th>Date</th><th>Author</th><th>Sections changed</th><th>Summary &amp; reference (Q&amp;A / Review)</th></tr>
</thead>
<tbody>
<tr><td><code>v0.1</code></td><td>01/12/2026</td><td>Dev B (BA)</td><td>Sections 1–4</td><td>Initial SRS structure from Q&amp;A Pack (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a>)</td></tr>
<tr><td><code>v0.2</code></td><td>04/12/2026</td><td>Dev C, Dev D</td><td>Sections 5–7</td><td>Added <code>SCR-04</code> Field Table and <code>UC-03</code> Exception Flows <code>EF-01..04</code></td></tr>
<tr><td><code>v1.0</code></td><td>07/12/2026</td><td>Dev A (Leader)</td><td>All sections</td><td>Baseline for OA1 (<code>UC-01..05</code>, <code>BR-01..06</code>) after lecturer Q&amp;A (<code>QA-02</code>, <code>QA-03</code>); Node audit passed (0 errors)</td></tr>
<tr><td><code>v2.0</code></td><td>21/12/2026</td><td>Dev B, Dev D</td><td>Sections 4–8</td><td>Added Iteration 2 Use Cases (<code>UC-06..08</code>), rules <code>BR-07..10</code>, updated RTM</td></tr>
</tbody>
</table>

<p><strong>Team vs. Solo workflow:</strong> In a 3–5 student WDP301 group (such as the 4-member team Dev A–D in the Change Log above, assigned by the lecturer per FLM), do <em>not</em> dump the entire SRS onto one unlucky teammate! Each developer drafts the Use Case spec and Screen Field Table for the exact screens they will code (so they own their slice end-to-end and can answer CQ2.1/CQ6.1 during defense), while the BA/Doc owner merges sections, enforces consistent <code>BR-xx</code> IDs, and bumps the Change Log version. <strong>Studying solo?</strong> Follow <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project: 5 Roles</a>: draft your SRS wearing the BA hat today, sleep on it for 24 hours, then put on the Reviewer/Lecturer hat tomorrow to run the 6-mistake audit and log <code>v1.0</code> in your Change Log.</p>

<h3>9. Ready-to-submit deliverable: Shortened SRS Template (ClinicBook G03) &amp; Lecturer Grading Checklist</h3>
<p>Copy the Markdown skeleton below (also saved in full in <code>chay/wdp301-d1-5-viet-srs/mau-srs-clinicbook-g03.md</code>) into your GitLab <code>docs/SRS.md</code> or transfer each section into the official Word/Google Docs template your lecturer distributes on OneDrive:</p>

<pre><code class="language-text"># Software Requirements Specification (SRS) — ClinicBook (Group G03)
&gt; Note: Adapt section numbers to match your lecturer&#39;s official FU Guides &amp; Templates file.

## 0. Document Control &amp; Change Log
- Project: ClinicBook — Clinic Appointment Booking System · Team: G03 · Course: WDP301
- Current Version: v1.0 (Iteration 1 Baseline) · OneDrive: 01_SRS/G03_SRS_v1.0_20261207.docx
| Version | Date       | Author | Sections | Summary / Reference |
| v0.1    | 01/12/2026 | Dev B  | 1-4      | Initial draft from Q&amp;A Pack |
| v1.0    | 07/12/2026 | Dev A  | All      | OA1 baseline; QA-02/QA-03 locked; RTM audit 0 errors |

## 1. Product Overview &amp; Scope
- Goal: Replace paper/chat clinic scheduling with a unified MERN patient-booking &amp; front-desk queue web app.
- In-Scope (v1.0 — Iteration 1): Doctors &amp; weekly shifts (UC-05), slot lookup (UC-01), patient auth (UC-02), double-booking-proof booking (UC-03), view own bookings (UC-04).
- Planned for v2.0 (Iteration 2): 2h self-cancellation (UC-06), receptionist queue &amp; check-in (UC-07), account lock (UC-08), rules BR-07..BR-10.
- Out-of-Scope (Won&#39;t have): Online bank payment, video telemedicine, full EHR clinical charting.

## 2. Actors
- Guest | Patient | Receptionist | Admin (with non-overlapping role boundaries)

## 3. Core Use Case Specification (UC-03 — Book Appointment)
- Linked: F-05, US-01 · Screens: SCR-02 -&gt; SCR-04 -&gt; SCR-05 · Rules: BR-01..BR-04
- Pre-conditions, Post-conditions (Success/Failure), Main Flow (7 steps), AF-01..02, EF-01..04.

## 4. Business Rules Catalog (v1.0: BR-01..BR-06)
- BR-01 (Partial unique index slot lock) ... BR-06 (Valid non-overlapping doctor shifts).
- Note: BR-07..BR-10 (2h cancel cutoff, auto-reopen slot, status machine, locked account) are added in v2.0 (Iteration 2).

## 5. Screen &amp; Field Specification (SCR-04 — /book/:doctorId)
- Fields: doctorId, slotDate, slotTime, patientPhone (10 digits), symptomNote (5-500 chars) + Events table.

## 6. Measurable NFRs (NFR-01..NFR-06) &amp; Traceability Matrix (RTM)
- Generated &amp; verified automatically via node 01-danh-so-va-sinh-rtm.mjs and node 02-kiem-truy-vet-srs.mjs.</code></pre>

<div class="callout ok"><strong>10-point Pre-Submission SRS Checklist (what lecturers inspect at OA1/OA2/OA3 &amp; Final):</strong>
<ol>
  <li>Matches the exact section structure of the template your lecturer distributed (plus a filled Change Log with current version &amp; date).</li>
  <li>Clear <strong>In-Scope vs. Out-of-Scope</strong> section so the panel knows what you intentionally excluded.</li>
  <li>All actors are <em>roles</em> (including <code>Guest</code>), never database tables or student names.</li>
  <li>Use Case Diagram uses clean <em>Verb + Noun</em> ovals and correct <code>&lt;&lt;include&gt;&gt;</code> / <code>&lt;&lt;extend&gt;&gt;</code> arrow directions.</li>
  <li>Every high-priority Use Case has Pre/Post-conditions, Main Flow, Alternative Flows, and Exception Flows with HTTP/error behavior.</li>
  <li>All business rules live in a numbered <code>BR-xx</code> table with testable thresholds (no vague adjectives).</li>
  <li>Every key screen has a Field Table (type, required, validation, source) matching the fields mentioned in its Use Cases.</li>
  <li>Every NFR specifies <em>how</em> the team verifies it on their real stack (no fabricated uptime/user claims).</li>
  <li>The Requirements Traceability Matrix links every <code>UC &harr; Feature &harr; BR &harr; Screen</code> with zero orphans.</li>
  <li>Updated and version-bumped at the end of Iteration 2, Iteration 3, and Final Iteration so it always matches your live demo.</li>
</ol>
</div>

<h3>10. Auto-numbering &amp; auditing <code>UC &harr; BR &harr; Screen</code> traceability with Node.js (real code + real output)</h3>
<p>Humans are terrible at renumbering 30 cross-references manually. Imagine inserting one new Business Rule in Iteration 2: if you renumber <code>BR-05</code> to <code>BR-06</code> by hand inside Word, three Use Cases and two Screen Tables will silently point to the wrong rule! And when five teammates edit sections in parallel, field names drift apart overnight.</p>
<p>The engineering solution: store your SRS structure metadata in one clean JSON source of truth (<code>clinic-srs-source.json</code> — shown in full below for the complete Iteration 1–2 <code>v2.0</code> baseline) using stable semantic keys (like <code>slot-unique</code> and <code>cancel-cutoff-2h</code>), then run two lightweight Node.js scripts (using built-in <code>node:fs</code>, <code>node:path</code>, and <code>node:url</code> — works on Node 22 LTS with zero npm installs):</p>
<ul>
  <li><strong>Script 1 (<code>01-danh-so-va-sinh-rtm.mjs</code>):</strong> Sorts rules and use cases by Iteration, deterministically auto-numbers <code>UC-01..UC-08</code>, <code>BR-01..BR-10</code>, and <code>NFR-01..NFR-06</code>, and outputs a ready-to-paste Markdown Traceability Matrix (RTM).</li>
  <li><strong>Script 2 (<code>02-kiem-truy-vet-srs.mjs</code>):</strong> Audits the entire SRS for <strong>6 machine-checkable traceability and vagueness defect groups</strong>: broken <code>actor</code>/<code>BR</code>/<code>SCR</code> references (or UCs missing BR/SCR links), orphan Business Rules, orphan Screens, <strong>field mismatches between Use Cases and Screen Field Tables</strong>, missing Exception Flows, and banned vague wording / unverified NFRs (<code>nhanh chong</code>, <code>than thien</code>, <code>phu hop</code>, <code>etc.</code>). Note that semantic mistakes from Section 7 — mixing SDS internals into SRS (#5), copy-paste leftovers from another domain (#6), and checking Alternative Flow completeness (#4) — still require human peer review.</li>
</ul>

<p>First, copy the full <code>clinic-srs-source.json</code> file (all 11 screens, 10 business rules, 8 use cases, and 6 NFRs — identical to <code>chay/wdp301-d1-5-viet-srs/clinic-srs-source.json</code> so you can run both scripts right away):</p>

<pre><code class="language-json">{
  "project": "ClinicBook — Dat lich kham phong kham (Nhom G03)",
  "version": "2.0",
  "actors": ["guest", "patient", "receptionist", "admin"],
  "screens": [
    { "id": "SCR-01", "route": "/", "name": "Trang chu &amp; Danh sach bac si", "fields": ["searchKeyword", "specialtyFilter", "dateFilter"] },
    { "id": "SCR-02", "route": "/doctors/:id", "name": "Chi tiet bac si &amp; Khung gio trong", "fields": ["doctorId", "slotDate", "slotTime"] },
    { "id": "SCR-03", "route": "/login", "name": "Dang nhap &amp; Dang ky", "fields": ["email", "password", "fullName", "phone"] },
    { "id": "SCR-04", "route": "/book/:doctorId", "name": "Xac nhan dat lich kham", "fields": ["doctorId", "slotDate", "slotTime", "patientPhone", "symptomNote"] },
    { "id": "SCR-05", "route": "/my-appointments", "name": "Lich hen cua toi", "fields": ["statusFilter", "page", "limit"] },
    { "id": "SCR-06", "route": "/my-appointments/:id", "name": "Chi tiet &amp; Huy lich hen", "fields": ["appointmentId", "cancelReason"] },
    { "id": "SCR-07", "route": "/staff/queue", "name": "Bang dieu phoi lich hen (Le tan)", "fields": ["queueDate", "doctorFilter", "statusFilter", "walkInPhone", "walkInName"] },
    { "id": "SCR-08", "route": "/staff/appointments/:id", "name": "Xu ly &amp; Check-in lich hen", "fields": ["appointmentId", "nextStatus", "staffNote"] },
    { "id": "SCR-09", "route": "/admin/doctors", "name": "Quan ly bac si &amp; Chuyen khoa", "fields": ["doctorName", "specialtyId", "bio", "isActive"] },
    { "id": "SCR-10", "route": "/admin/schedules", "name": "Cau hinh ca truc &amp; Khung gio", "fields": ["doctorId", "dayOfWeek", "startTime", "endTime", "slotMinutes"] },
    { "id": "SCR-11", "route": "/admin/users", "name": "Quan ly tai khoan &amp; Phan quyen", "fields": ["userId", "role", "isLocked"] }
  ],
  "businessRules": [
    {
      "key": "slot-unique",
      "title": "Chong dat trung khung gio 30 phut",
      "rule": "Moi bac si chi co toi da 1 lich hen o trang thai PENDING hoac CONFIRMED cho cung (doctorId, slotDate, slotTime); vi pham tra HTTP 409 Conflict.",
      "iteration": 1
    },
    {
      "key": "future-cutoff",
      "title": "Chi dat khung gio tuong lai truoc 30 phut",
      "rule": "Khung gio dat phai lon hon thoi diem hien tai it nhat 30 phut; vi pham tra HTTP 422.",
      "iteration": 1
    },
    {
      "key": "max-active-bookings",
      "title": "Gioi han toi da 3 lich hen dang mo moi benh nhan",
      "rule": "Mot benh nhan giu toi da 3 lich o trang thai PENDING hoac CONFIRMED cung luc; vi pham tra HTTP 409.",
      "iteration": 1
    },
    {
      "key": "input-format",
      "title": "Rang buoc dinh dang so dien thoai va ghi chu trieu chung",
      "rule": "patientPhone gom 10 chu so bat dau bang 0; symptomNote tu 5 den 500 ky tu; vi pham tra HTTP 422.",
      "iteration": 1
    },
    {
      "key": "cancel-cutoff-2h",
      "title": "Benh nhan tu huy lich truoc gio kham it nhat 2 gio",
      "rule": "Benh nhan chi duoc tu huy lich khi con &gt;= 120 phut truoc gio kham; duoi 120 phut tra HTTP 409 va huong dan goi le tan.",
      "iteration": 2
    },
    {
      "key": "cancel-reopen-slot",
      "title": "Huy lich hop le tu dong mo lai khung gio",
      "rule": "Khi trang thai chuyen sang CANCELLED, khung gio khong con thuoc partial unique index va duoc mo lai ngay lap tuc.",
      "iteration": 2
    },
    {
      "key": "status-lifecycle",
      "title": "Vong doi chuyen trang thai lich hen hop le",
      "rule": "Chi cho phep PENDING-&gt;CONFIRMED/CANCELLED, CONFIRMED-&gt;CHECKED_IN/CANCELLED, CHECKED_IN-&gt;COMPLETED; cam chuyen nguoc tu CANCELLED (HTTP 409).",
      "iteration": 2
    },
    {
      "key": "ownership-idor",
      "title": "Kiem tra quyen so huu ban ghi chong IDOR",
      "rule": "Patient chi doc hoac huy lich co patientId trung voi req.user.id; khac chu so huu tra HTTP 403 Forbidden.",
      "iteration": 1
    },
    {
      "key": "shift-valid-interval",
      "title": "Ca truc bac si hop le va khong chong lan",
      "rule": "startTime &lt; endTime, do dai chia het cho 30 phut va khong giao voi ca truc khac cung bac si trong cung ngay (HTTP 422/409).",
      "iteration": 1
    },
    {
      "key": "locked-account",
      "title": "Tai khoan bi khoa khong the dang nhap hoac thao tac",
      "rule": "Tai khoan co isLocked = true bi tu choi dang nhap va thu hoi truy cap API voi HTTP 403 Forbidden.",
      "iteration": 2
    }
  ],
  "useCases": [
    {
      "key": "browse-doctors",
      "name": "Xem danh sach &amp; loc bac si theo chuyen khoa",
      "featureIds": ["F-01", "F-02", "F-08"],
      "actors": ["guest", "patient"],
      "screenIds": ["SCR-01", "SCR-02"],
      "ruleKeys": ["future-cutoff"],
      "requiredFields": ["specialtyFilter", "slotDate"],
      "exceptionFlows": ["EF-01: Khong tim thay bac si khop dieu kien loc -&gt; hien thi trang thai rong va nut dat lai bo loc."],
      "iteration": 1
    },
    {
      "key": "register-login",
      "name": "Dang ky tai khoan benh nhan &amp; Dang nhap",
      "featureIds": ["F-03", "F-04"],
      "actors": ["guest"],
      "screenIds": ["SCR-03"],
      "ruleKeys": ["locked-account"],
      "requiredFields": ["email", "password", "fullName", "phone"],
      "exceptionFlows": [
        "EF-01: Email da ton tai khi dang ky -&gt; tra HTTP 409 Conflict.",
        "EF-02: Tai khoan bi khoa (BR-10) -&gt; tra HTTP 403 Forbidden."
      ],
      "iteration": 1
    },
    {
      "key": "book-appointment",
      "name": "Dat lich kham chong trung khung gio (Vien ngoc)",
      "featureIds": ["F-05"],
      "actors": ["patient"],
      "screenIds": ["SCR-02", "SCR-04", "SCR-05"],
      "ruleKeys": ["slot-unique", "future-cutoff", "max-active-bookings", "input-format"],
      "requiredFields": ["doctorId", "slotDate", "slotTime", "patientPhone", "symptomNote"],
      "exceptionFlows": [
        "EF-01: Khung gio vua duoc benh nhan khac dat -&gt; tra HTTP 409 Conflict va goi y khung gio gan nhat.",
        "EF-02: Khung gio qua sat (&lt; 30 phut) -&gt; tra HTTP 422 Unprocessable Content.",
        "EF-03: Vuot qua 3 lich dang mo -&gt; tra HTTP 409 Conflict.",
        "EF-04: So dien thoai hoac ghi chu sai dinh dang -&gt; tra HTTP 422 Unprocessable Content."
      ],
      "iteration": 1
    },
    {
      "key": "view-my-appointments",
      "name": "Xem lich hen cua toi va trang thai hien tai",
      "featureIds": ["F-06"],
      "actors": ["patient"],
      "screenIds": ["SCR-05"],
      "ruleKeys": ["ownership-idor"],
      "requiredFields": ["statusFilter", "page", "limit"],
      "exceptionFlows": ["EF-01: Token het han hoac khong hop le -&gt; tra HTTP 401 va chuyen ve /login."],
      "iteration": 1
    },
    {
      "key": "cancel-appointment",
      "name": "Huy lich hen cua chinh minh truoc 2 gio",
      "featureIds": ["F-07"],
      "actors": ["patient"],
      "screenIds": ["SCR-06"],
      "ruleKeys": ["cancel-cutoff-2h", "cancel-reopen-slot", "ownership-idor"],
      "requiredFields": ["appointmentId", "cancelReason"],
      "exceptionFlows": [
        "EF-01: Con duoi 2 gio truoc gio kham -&gt; tra HTTP 409 Conflict va hien thi so hotline le tan.",
        "EF-02: Benh nhan gui ID lich cua nguoi khac -&gt; tra HTTP 403 Forbidden."
      ],
      "iteration": 2
    },
    {
      "key": "manage-daily-queue",
      "name": "Dieu phoi hang doi, xac nhan, check-in va tao lich tai quay",
      "featureIds": ["F-09", "F-10", "F-11"],
      "actors": ["receptionist"],
      "screenIds": ["SCR-07", "SCR-08"],
      "ruleKeys": ["slot-unique", "status-lifecycle", "cancel-reopen-slot"],
      "requiredFields": ["queueDate", "appointmentId", "nextStatus", "walkInPhone"],
      "exceptionFlows": [
        "EF-01: Chuyen trang thai sai vong doi (vd CANCELLED -&gt; CHECKED_IN) -&gt; tra HTTP 409 Conflict.",
        "EF-02: Tao lich tai quay trung khung gio da co nguoi dat -&gt; tra HTTP 409 Conflict."
      ],
      "iteration": 2
    },
    {
      "key": "manage-doctors-shifts",
      "name": "Quan ly ho so bac si va cau hinh ca truc tuan",
      "featureIds": ["F-12", "F-13"],
      "actors": ["admin"],
      "screenIds": ["SCR-09", "SCR-10"],
      "ruleKeys": ["shift-valid-interval"],
      "requiredFields": ["doctorName", "specialtyId", "dayOfWeek", "startTime", "endTime", "slotMinutes"],
      "exceptionFlows": [
        "EF-01: endTime &lt;= startTime hoac khong chia het cho 30 phut -&gt; tra HTTP 422.",
        "EF-02: Ca truc chong lan voi ca da ton tai -&gt; tra HTTP 409."
      ],
      "iteration": 1
    },
    {
      "key": "manage-accounts",
      "name": "Quan ly tai khoan nhan vien va khoa/mo tai khoan",
      "featureIds": ["F-14"],
      "actors": ["admin"],
      "screenIds": ["SCR-11"],
      "ruleKeys": ["locked-account"],
      "requiredFields": ["userId", "role", "isLocked"],
      "exceptionFlows": [
        "EF-01: Admin co tinh tu khoa tai khoan cua chinh minh -&gt; tra HTTP 400 Bad Request."
      ],
      "iteration": 2
    }
  ],
  "nfrs": [
    {
      "key": "password-bcrypt",
      "category": "Security",
      "requirement": "Moi mat khau nguoi dung duoc bam bang bcrypt (cost &gt;= 10) truoc khi luu MongoDB va khong bao gio tra passwordHash trong JSON API.",
      "verification": "Kiem tra ban ghi trong MongoDB Compass va chay test API POST /auth/register, GET /users/me."
    },
    {
      "key": "server-side-rbac",
      "category": "Security",
      "requirement": "Moi endpoint ghi/doc du lieu rieng tu kiem tra JWT, vai tro (role) va quyen so huu ban ghi o tang backend; tu choi voi HTTP 401 hoac 403.",
      "verification": "Chay bo test API tu dong cho 3 tinh huong: khong token (401), sai role (403), sai patientId (403)."
    },
    {
      "key": "double-booking-integrity",
      "category": "Data Integrity",
      "requirement": "Partial unique index tren (doctorId, slotDate, slotTime) voi dieu kien status in [PENDING, CONFIRMED] dam bao 2 request dat cung luc chi tao dung 1 lich.",
      "verification": "Gui 2 request song song qua Promise.all trong test tich hop: 1 request tra 201, 1 request tra 409."
    },
    {
      "key": "list-pagination",
      "category": "Performance",
      "requirement": "Moi API danh sach (bac si, lich hen, hang doi) ho tro page &amp; limit voi mac dinh limit=10 va gioi han toi da limit&lt;=50.",
      "verification": "Goi GET /api/v1/appointments?limit=200 va xac nhan server chan hoac ep ve toi da 50 ban ghi."
    },
    {
      "key": "responsive-layout",
      "category": "Usability",
      "requirement": "Cac man hinh chinh (SCR-01..SCR-06) hien thi khong vo layout va khong thanh cuon ngang o do rong 375px (di dong) va 1280px (desktop).",
      "verification": "Kiem tra bang Chrome DevTools Device Toolbar tai 375x812 va 1280x800 truoc moi lan On-going."
    },
    {
      "key": "safe-error-payload",
      "category": "Maintainability",
      "requirement": "Moi phan hoi loi API theo dung 1 khuon JSON { success: false, error: { code, message } } va khong lo stack trace o moi truong production.",
      "verification": "Kich hoat loi validation (422) va loi server gia lap (500) voi NODE_ENV=production trong test."
    }
  ]
}</code></pre>

<p>Now look at the shared helper <code>srs-numbering.mjs</code> and Script 1 (<code>01-danh-so-va-sinh-rtm.mjs</code>) that auto-numbers every ID and builds the Markdown RTM:</p>

<pre><code class="language-javascript"><span class="tok-comment">// srs-numbering.mjs — Auto-number UC-xx, BR-xx, NFR-xx deterministically by Iteration</span>
export function pad2(n) {
  return String(n).padStart(2, &#39;0&#39;);
}

export function numberSrs(raw) {
  const sortedRules = [...raw.businessRules].sort((a, b) =&gt; a.iteration - b.iteration);
  const brIdByKey = new Map();
  const businessRules = sortedRules.map((rule, idx) =&gt; {
    const id = &#96;BR-&#36;{pad2(idx + 1)}&#96;;
    brIdByKey.set(rule.key, id);
    return { ...rule, id };
  });

  const sortedUcs = [...raw.useCases].sort((a, b) =&gt; a.iteration - b.iteration);
  const useCases = sortedUcs.map((uc, idx) =&gt; ({
    ...uc,
    id: &#96;UC-&#36;{pad2(idx + 1)}&#96;,
    ruleIds: uc.ruleKeys.map((k) =&gt; brIdByKey.get(k) ?? &#96;MISSING:&#36;{k}&#96;),
  }));

  const nfrs = raw.nfrs.map((item, idx) =&gt; ({
    ...item,
    id: &#96;NFR-&#36;{pad2(idx + 1)}&#96;,
  }));

  return {
    project: raw.project,
    version: raw.version,
    actors: raw.actors,
    screens: raw.screens,
    businessRules,
    useCases,
    nfrs,
    brIdByKey,
  };
}

<span class="tok-comment">// 01-danh-so-va-sinh-rtm.mjs — Print numbered BR/NFR index + Markdown RTM table</span>
import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;
import { numberSrs } from &#39;./srs-numbering.mjs&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raw = JSON.parse(
  fs.readFileSync(path.join(__dirname, &#39;clinic-srs-source.json&#39;), &#39;utf8&#39;)
);

const srs = numberSrs(raw);

console.log(&#96;=== DANH SO TU DONG SRS: &#36;{srs.project} (v&#36;{srs.version}) ===&#96;);
console.log(&#39;&#92;n1. DANH MUC LUAT NGHIEP VU (BR-xx):&#39;);
for (const br of srs.businessRules) {
  console.log(&#96;  &#36;{br.id} [Iter &#36;{br.iteration}] (&#36;{br.key}): &#36;{br.title}&#96;);
}

console.log(&#39;&#92;n2. DANH MUC YEU CAU PHI CHUC NANG (NFR-xx):&#39;);
for (const nfr of srs.nfrs) {
  console.log(&#96;  &#36;{nfr.id} [&#36;{nfr.category}]: &#36;{nfr.key}&#96;);
}

console.log(&#39;&#92;n3. MA TRAN TRUY VET TU DONG (RTM: UC &lt;-&gt; Feature &lt;-&gt; BR &lt;-&gt; Screen):&#39;);
console.log(&#39;| UC | Iter | Features | Actors | Business Rules | Screens |&#39;);
console.log(&#39;|---|---|---|---|---|---|&#39;);
for (const uc of srs.useCases) {
  console.log(
    &#96;| &#36;{uc.id} | Iter &#36;{uc.iteration} | &#36;{uc.featureIds.join(&#39;, &#39;)} | &#36;{uc.actors.join(&#39;, &#39;)} | &#36;{uc.ruleIds.join(&#39;, &#39;)} | &#36;{uc.screenIds.join(&#39;, &#39;)} |&#96;
  );
}

console.log(
  &#96;&#92;nTong ket danh so: &#36;{srs.useCases.length} UC, &#36;{srs.businessRules.length} BR, &#36;{srs.screens.length} Screen, &#36;{srs.nfrs.length} NFR.&#96;
);</code></pre>

<p>Real output from running <code>node chay/wdp301-d1-5-viet-srs/01-danh-so-va-sinh-rtm.mjs</code>:</p>

<div class="out">=== DANH SO TU DONG SRS: ClinicBook — Dat lich kham phong kham (Nhom G03) (v2.0) ===

1. DANH MUC LUAT NGHIEP VU (BR-xx):
  BR-01 [Iter 1] (slot-unique): Chong dat trung khung gio 30 phut
  BR-02 [Iter 1] (future-cutoff): Chi dat khung gio tuong lai truoc 30 phut
  BR-03 [Iter 1] (max-active-bookings): Gioi han toi da 3 lich hen dang mo moi benh nhan
  BR-04 [Iter 1] (input-format): Rang buoc dinh dang so dien thoai va ghi chu trieu chung
  BR-05 [Iter 1] (ownership-idor): Kiem tra quyen so huu ban ghi chong IDOR
  BR-06 [Iter 1] (shift-valid-interval): Ca truc bac si hop le va khong chong lan
  BR-07 [Iter 2] (cancel-cutoff-2h): Benh nhan tu huy lich truoc gio kham it nhat 2 gio
  BR-08 [Iter 2] (cancel-reopen-slot): Huy lich hop le tu dong mo lai khung gio
  BR-09 [Iter 2] (status-lifecycle): Vong doi chuyen trang thai lich hen hop le
  BR-10 [Iter 2] (locked-account): Tai khoan bi khoa khong the dang nhap hoac thao tac

2. DANH MUC YEU CAU PHI CHUC NANG (NFR-xx):
  NFR-01 [Security]: password-bcrypt
  NFR-02 [Security]: server-side-rbac
  NFR-03 [Data Integrity]: double-booking-integrity
  NFR-04 [Performance]: list-pagination
  NFR-05 [Usability]: responsive-layout
  NFR-06 [Maintainability]: safe-error-payload

3. MA TRAN TRUY VET TU DONG (RTM: UC &lt;-&gt; Feature &lt;-&gt; BR &lt;-&gt; Screen):
| UC | Iter | Features | Actors | Business Rules | Screens |
|---|---|---|---|---|---|
| UC-01 | Iter 1 | F-01, F-02, F-08 | guest, patient | BR-02 | SCR-01, SCR-02 |
| UC-02 | Iter 1 | F-03, F-04 | guest | BR-10 | SCR-03 |
| UC-03 | Iter 1 | F-05 | patient | BR-01, BR-02, BR-03, BR-04 | SCR-02, SCR-04, SCR-05 |
| UC-04 | Iter 1 | F-06 | patient | BR-05 | SCR-05 |
| UC-05 | Iter 1 | F-12, F-13 | admin | BR-06 | SCR-09, SCR-10 |
| UC-06 | Iter 2 | F-07 | patient | BR-07, BR-08, BR-05 | SCR-06 |
| UC-07 | Iter 2 | F-09, F-10, F-11 | receptionist | BR-01, BR-09, BR-08 | SCR-07, SCR-08 |
| UC-08 | Iter 2 | F-14 | admin | BR-10 | SCR-11 |

Tong ket danh so: 8 UC, 10 BR, 11 Screen, 6 NFR.</div>

<p>Next, run Script 2 (<code>02-kiem-truy-vet-srs.mjs</code>). It validates the clean ClinicBook G03 spec first, then deliberately injects typical student SRS errors (a missing screen field <code>insuranceCode</code>, a nonexistent rule <code>discount-vip-code</code>, empty Exception Flows, an orphan rule, an orphan screen <code>SCR-12</code>, and a vague NFR) to prove the linter catches every single one:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-kiem-truy-vet-srs.mjs — Audit UC &lt;-&gt; BR &lt;-&gt; Screen links, field parity, exceptions &amp; vague terms</span>
import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;
import { numberSrs } from &#39;./srs-numbering.mjs&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raw = JSON.parse(
  fs.readFileSync(path.join(__dirname, &#39;clinic-srs-source.json&#39;), &#39;utf8&#39;)
);

const VAGUE_TERMS = [
  &#39;nhanh chong&#39;,
  &#39;than thien&#39;,
  &#39;dep mat&#39;,
  &#39;phu hop&#39;,
  &#39;v.v.&#39;,
  &#39;fast&#39;,
  &#39;user-friendly&#39;,
  &#39;appropriate&#39;,
  &#39;etc.&#39;,
];

function findVagueTerms(text) {
  const lower = String(text ?? &#39;&#39;).toLowerCase();
  return VAGUE_TERMS.filter((term) =&gt; lower.includes(term));
}

function auditSrs(rawSpec) {
  const srs = numberSrs(rawSpec);
  const errors = [];
  const actorSet = new Set(srs.actors);
  const screenMap = new Map(srs.screens.map((s) =&gt; [s.id, s]));
  const usedRuleKeys = new Set();
  const usedScreenIds = new Set();

  <span class="tok-comment">// 1. Audit each Use Case: actor, BR, screen, field drift, exception flow, vague terms</span>
  for (const uc of srs.useCases) {
    for (const actor of uc.actors) {
      if (!actorSet.has(actor)) {
        errors.push(&#96;[&#36;{uc.id}] Tro toi actor khong khai bao "&#36;{actor}"&#96;);
      }
    }

    if (!uc.ruleKeys || uc.ruleKeys.length === 0) {
      errors.push(&#96;[&#36;{uc.id}] Khong gan bat ky luat nghiep vu BR-xx nao&#96;);
    } else {
      for (const rk of uc.ruleKeys) {
        if (!srs.brIdByKey.has(rk)) {
          errors.push(&#96;[&#36;{uc.id}] Tham chieu luat nghiep vu khong ton tai "&#36;{rk}"&#96;);
        } else {
          usedRuleKeys.add(rk);
        }
      }
    }

    const availableFields = new Set();
    if (!uc.screenIds || uc.screenIds.length === 0) {
      errors.push(&#96;[&#36;{uc.id}] Khong gan man hinh SCR-xx nao&#96;);
    } else {
      for (const sid of uc.screenIds) {
        const scr = screenMap.get(sid);
        if (!scr) {
          errors.push(&#96;[&#36;{uc.id}] Tro toi man hinh khong ton tai "&#36;{sid}"&#96;);
        } else {
          usedScreenIds.add(sid);
          for (const f of scr.fields) availableFields.add(f);
        }
      }
    }

    <span class="tok-comment">// Check field parity between UC spec and linked Screen Field Tables</span>
    for (const field of uc.requiredFields ?? []) {
      if (!availableFields.has(field)) {
        errors.push(
          &#96;[&#36;{uc.id} &lt;-&gt; &#36;{uc.screenIds.join(&#39;/&#39;)}] Lech field: UC yeu cau "&#36;{field}" nhung khong co tren bang field man hinh&#96;
        );
      }
    }

    if (!uc.exceptionFlows || uc.exceptionFlows.length === 0) {
      errors.push(&#96;[&#36;{uc.id}] Thieu luong ngoai le (Exception Flow)&#96;);
    }

    const vagueInUc = findVagueTerms(uc.name + &#39; &#39; + (uc.exceptionFlows ?? []).join(&#39; &#39;));
    if (vagueInUc.length &gt; 0) {
      errors.push(&#96;[&#36;{uc.id}] Chua tu ngu mo ho khong kiem chung duoc: &#36;{vagueInUc.join(&#39;, &#39;)}&#96;);
    }
  }

  <span class="tok-comment">// 2. Audit orphan BRs and vague terms in BRs</span>
  for (const br of srs.businessRules) {
    if (!usedRuleKeys.has(br.key)) {
      errors.push(&#96;[&#36;{br.id}] Luat nghiep vu mo coi (&#36;{br.key}): khong duoc gan vao Use Case nao&#96;);
    }
    const vague = findVagueTerms(br.rule);
    if (vague.length &gt; 0) {
      errors.push(&#96;[&#36;{br.id}] Noi dung luat chua tu ngu mo ho: &#36;{vague.join(&#39;, &#39;)}&#96;);
    }
  }

  <span class="tok-comment">// 3. Audit orphan screens (no UC references them)</span>
  for (const scr of srs.screens) {
    if (!usedScreenIds.has(scr.id)) {
      errors.push(&#96;[&#36;{scr.id}] Man hinh mo coi ("&#36;{scr.name}"): khong thuoc Use Case nao&#96;);
    }
  }

  <span class="tok-comment">// 4. Audit NFR verification criteria and vague wording</span>
  for (const nfr of srs.nfrs) {
    if (!nfr.verification || nfr.verification.trim().length &lt; 15) {
      errors.push(&#96;[&#36;{nfr.id}] Thieu cach kiem chung cu the cho yeu cau phi chuc nang&#96;);
    }
    const vague = findVagueTerms(nfr.requirement);
    if (vague.length &gt; 0) {
      errors.push(&#96;[&#36;{nfr.id}] Yeu cau phi chuc nang mo ho: &#36;{vague.join(&#39;, &#39;)}&#96;);
    }
  }

  return errors;
}

console.log(&#39;=== 1. KIEM TRA SRS CHUAN CLINICBOOK G03 ===&#39;);
const cleanErrors = auditSrs(raw);
console.log(
  &#96;Ket qua: &#36;{cleanErrors.length === 0 ? &#39;DAT (0 loi truy vet, 0 lech field, 0 tu mo ho)&#39; : cleanErrors.length + &#39; loi&#39;}&#96;
);

<span class="tok-comment">// Simulate a draft SRS with 6 typical machine-checkable defect groups</span>
const buggy = structuredClone(raw);
buggy.useCases[2].requiredFields.push(&#39;insuranceCode&#39;); <span class="tok-comment">// UC requires insuranceCode missing from SCR-04</span>
buggy.useCases[2].ruleKeys.push(&#39;discount-vip-code&#39;); <span class="tok-comment">// points to a nonexistent BR</span>
buggy.useCases[3].exceptionFlows = []; <span class="tok-comment">// forgot to write Exception Flows</span>
buggy.businessRules.push({
  key: &#39;orphan-sms-rule&#39;,
  title: &#39;Gui SMS nhac lich&#39;,
  rule: &#39;He thong gui SMS nhac lich mot cach phu hop truoc gio kham.&#39;,
  iteration: 2,
});
buggy.screens.push({
  id: &#39;SCR-12&#39;,
  route: &#39;/promo&#39;,
  name: &#39;Trang khuyen mai&#39;,
  fields: [&#39;bannerId&#39;],
});
buggy.nfrs.push({
  key: &#39;vague-speed&#39;,
  category: "Performance",
  requirement: &#39;He thong phai phan hoi nhanh chong va giao dien than thien.&#39;,
  verification: &#39;Tu xem&#39;,
});

console.log(&#39;&#92;n=== 2. THU BAT LOI TREN SRS MO PHONG NHOM CHUA SOAT ===&#39;);
const buggyErrors = auditSrs(buggy);
console.log(&#96;Phat hien &#36;{buggyErrors.length} loi:&#96;);
for (const err of buggyErrors) {
  console.log(&#96;  [FAIL] &#36;{err}&#96;);
}</code></pre>

<p>Real output from running <code>node chay/wdp301-d1-5-viet-srs/02-kiem-truy-vet-srs.mjs</code>:</p>

<div class="out">=== 1. KIEM TRA SRS CHUAN CLINICBOOK G03 ===
Ket qua: DAT (0 loi truy vet, 0 lech field, 0 tu mo ho)

=== 2. THU BAT LOI TREN SRS MO PHONG NHOM CHUA SOAT ===
Phat hien 8 loi:
  [FAIL] [UC-03] Tham chieu luat nghiep vu khong ton tai "discount-vip-code"
  [FAIL] [UC-03 &lt;-&gt; SCR-02/SCR-04/SCR-05] Lech field: UC yeu cau "insuranceCode" nhung khong co tren bang field man hinh
  [FAIL] [UC-04] Thieu luong ngoai le (Exception Flow)
  [FAIL] [BR-11] Luat nghiep vu mo coi (orphan-sms-rule): khong duoc gan vao Use Case nao
  [FAIL] [BR-11] Noi dung luat chua tu ngu mo ho: phu hop
  [FAIL] [SCR-12] Man hinh mo coi ("Trang khuyen mai"): khong thuoc Use Case nao
  [FAIL] [NFR-07] Thieu cach kiem chung cu the cho yeu cau phi chuc nang
  [FAIL] [NFR-07] Yeu cau phi chuc nang mo ho: nhanh chong, than thien</div>

<p>To run both scripts on your own laptop (Node 22 LTS), place <code>clinic-srs-source.json</code>, <code>srs-numbering.mjs</code>, <code>01-danh-so-va-sinh-rtm.mjs</code>, and <code>02-kiem-truy-vet-srs.mjs</code> in one folder and execute:</p>

<pre><code class="language-bash">node 01-danh-so-va-sinh-rtm.mjs
node 02-kiem-truy-vet-srs.mjs</code></pre>

<h3>🎯 What the lecturer asks</h3>
<p>Expect these questions during On-going Assessments (45 minutes/team) and the Final Presentation — directly aligned with FLM Constructive Questions <strong>CQ2.1</strong>, <strong>CQ2.2</strong>, and <strong>CQ6.1–6.2</strong>:</p>
<ol>
  <li><strong>Q1 (CQ6.1–6.2): "Open your SRS for the screen you built. What fields does it accept, what happens on invalid input, and which Business Rule governs it?"</strong>
    <ul>
      <li><em>Strong answer:</em> "I built <code>SCR-04</code> (<code>/book/:doctorId</code>), which implements <code>UC-03</code>. It takes <code>patientPhone</code> (10 digits starting with <code>0</code>) and <code>symptomNote</code> (5–500 chars) per <code>BR-04</code>, enforces the 30-minute future cutoff per <code>BR-02</code>, caps active bookings at 3 per <code>BR-03</code>, and prevents double-booking via a partial unique index per <code>BR-01</code>. Invalid format returns <code>422</code> with inline errors; a concurrent collision returns <code>409</code> and reloads free slots."</li>
      <li><em>Weak answer:</em> "It has a phone box and a note box. If the user types something wrong, the frontend shows an error."</li>
      <li><em>Why it matters:</em> The panel checks whether you actually engineered the requirements for your slice (CLO1) or just copied a form template without understanding the rules.</li>
    </ul>
  </li>
  <li><strong>Q2: "What is the difference between your SRS and your SDS? Why do we require both?"</strong>
    <ul>
      <li><em>Strong answer:</em> "The SRS defines <strong>what</strong> the clinic needs from the user&#39;s perspective — actors, use cases, <code>BR-xx</code> business rules, screen fields, and measurable NFRs — so the customer/lecturer can verify scope without reading code. The SDS (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>) defines <strong>how</strong> our MERN architecture implements it — MVC layers, MongoDB collections, indexes, and REST endpoints."</li>
      <li><em>Weak answer:</em> "SRS is written in Week 2 and SDS is written in Week 3; SDS is just longer."</li>
      <li><em>Why it matters:</em> Mixing implementation details into the SRS makes it brittle whenever libraries change; keeping them distinct shows real software engineering literacy (CLO1 &amp; CLO2).</li>
    </ul>
  </li>
  <li><strong>Q3: "Your demo has a &#39;Reschedule&#39; button on the Receptionist screen, but I don&#39;t see it in your SRS v1.0. Why?"</strong>
    <ul>
      <li><em>Strong answer:</em> "We added front-desk rescheduling in Iteration 2 after OA1 feedback. In <code>SRS v2.0</code> (or <code>v2.1</code>), we extended <code>UC-07</code> with a Reschedule step, added a new rule <code>BR-11</code> (or updated <code>BR-09</code>&#39;s status transition rules) to govern valid rescheduling, recorded the reason in the Revision History table, and re-synced the RTM."</li>
      <li><em>Weak answer:</em> "Oh, we coded that last night and forgot to update the Word file."</li>
      <li><em>Why it matters:</em> Unsynced documents signal poor team process (CLO4) and make the panel wonder whether other features were added ad hoc without review or testing.</li>
    </ul>
  </li>
  <li><strong>Q4: "How do you prove your SRS does not contain orphan rules or missing screen fields?"</strong>
    <ul>
      <li><em>Strong answer:</em> "We maintain a Requirements Traceability Matrix mapping every <code>UC &harr; Feature &harr; BR &harr; Screen</code>, and we run our Node.js audit script before every On-going submission to verify zero broken links, zero field mismatches between UC specs and Screen tables, and zero vague wording."</li>
      <li><em>Weak answer:</em> "Our team leader read through the 30-page Word file the night before submission."</li>
      <li><em>Why it matters:</em> Automated verification demonstrates engineering discipline and directly mirrors how QA/BA teams validate specifications at real companies.</li>
    </ul>
  </li>
</ol>

<div class="callout warn"><strong>Quick scenario check (multiple choice):</strong> During Iteration 2, the lecturer asks your team to change ClinicBook&#39;s cancellation window from 2 hours to 4 hours. Which action is the <em>most professional</em> sequence?
<ul>
  <li>A. Edit the backend <code>if</code> statement only — the SRS was already graded in OA1.</li>
  <li>B. Update <code>BR-07</code> in the SRS, check the RTM to update linked Use Case (<code>UC-06</code>), Screen message (<code>SCR-06</code>), and Test Case, bump the SRS version + Change Log, then update code &amp; tests.</li>
  <li>C. Delete <code>BR-07</code> and write "patients cancel appropriately" so future changes never break the SRS.</li>
  <li>D. Create a brand-new Word file named <code>SRS_final_v2_REAL_FINAL.docx</code> without a Change Log.</li>
</ul>
<p><strong>Answer: B.</strong> Updating the single source of truth (<code>BR-07</code>), tracing impact through the RTM, logging the version change, and syncing code + tests keeps SRS, UI, backend, and tests 100% aligned. Option A causes SRS–code drift; Option C introduces untestable vagueness; Option D ruins document version control.</p></div>

<h3>How real software teams do this</h3>
<p>When you start your OJT at FPT Software or join a product tech company, you will rarely see the exact university Word template — yet <strong>100% of the thinking you just practiced</strong> shows up under two real-world formats:</p>
<ul>
  <li><strong>Outsourcing projects (e.g., Japanese / enterprise clients at FPT Software):</strong> Specifications often take the form of a <strong>Basic Design (BD) / Detail Design (DD)</strong> workbook in Excel plus a formal <strong>Q&amp;A Sheet</strong> and <strong>Change Request (CR)</strong> log (learn how to read real BD/DD workbooks in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-tai-lieu-bd-dd">Agile Teamwork 9.3</a> and manage CRs in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-5-qa-cr">Agile Teamwork 9.5</a>). Every screen item has a numbered Item ID, control type, max length, and linked error message ID — identical in spirit to your <code>SCR-04</code> Field Table and <code>BR-xx</code> catalog!</li>
  <li><strong>Product companies &amp; Agile teams:</strong> Instead of one massive Word file, teams write a concise <strong>PRD (Product Requirements Document)</strong> or engineering <strong>RFC</strong> on Confluence/Notion (see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">Agile Teamwork 5.3</a>) and break it into tracked tickets linked to Acceptance Criteria and PRs, collaborating daily between BA/PO, Dev, and QA (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Agile Teamwork 7.1</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-2-ba-po">7.2</a>).</li>
</ul>

<div class="note-ct"><strong>Real-world note from <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code> (Next.js frontend + Node.js/Express/TypeScript backend), work is tracked on our in-house Jira-style tool <strong>CT Work</strong> (boards, sprints, issues, and reviews). Even in a lean engineering workflow, every non-trivial feature still starts with clear scope boundaries, edge-case rules, and issue-level traceability so code reviews check against agreed behavior instead of guesswork.</div>

<h3>What interviewers will ask</h3>
<p>OJT and Junior Fullstack interviewers frequently ask how you handle requirements in a team project to spot candidates who blindly code without reading specs. Practice these three questions:</p>
<ol>
  <li><strong>"Tell me about a time a requirement was vague or changed mid-project. How did you handle it?"</strong> — Use the <strong>STAR</strong> frame (swap the bracketed parts with your real capstone details):
    <ul>
      <li><strong>Situation:</strong> "In our [3/4/5]-person WDP301 MERN project ([your topic]), our initial brief only said &#39;patients can cancel appointments&#39;, which caused FE and BE teammates to assume different rules."</li>
      <li><strong>Task:</strong> "As the owner of the booking/cancellation slice, I needed to lock down exact business rules and keep the SRS, UI, and API synchronized before On-going Assessment [1/2]."</li>
      <li><strong>Action:</strong> "I drafted clarifying edge-case questions for our lecturer, formalized the 2-hour cutoff and slot-reopen rules as numbered <code>BR-xx</code> entries in our SRS, mapped every field to the screen spec, and ran a Node traceability script to verify zero field drift."</li>
      <li><strong>Result:</strong> "Both FE and BE integrated cleanly on the first merge, our automated tests covered the <code>409</code>/<code>403</code> edge cases, and we defended our requirements clearly in the 45-minute review."</li>
    </ul>
  </li>
  <li><strong>"How do you make sure Frontend and Backend don&#39;t disagree on field names or validation rules?"</strong> — Short answer: "We agree on one SRS Screen Field Table (exact field keys, types, lengths, and <code>BR-xx</code> error codes) before coding, turn it into our REST API contract, and run automated checks so no field exists in a Use Case without matching the Screen and API."</li>
  <li><strong>"What makes a good Non-Functional Requirement?"</strong> — Short answer: "It has to be measurable and verifiable by the team — for example, capping list pagination at 50 items or testing concurrent booking collision with <code>Promise.all</code> — instead of vague wishes like &#39;must be fast and secure&#39;."</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p>Apply this lesson directly to the <strong>capstone topic you registered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a></strong> (works both in a 3–5 student WDP301 team and in Solo Mode):</p>
<ol>
  <li>Copy the shortened SRS Markdown template (Section 9) or open your lecturer&#39;s official FU SRS template on OneDrive, and fill in <strong>Section 0 (Version <code>v1.0</code> + Change Log)</strong> and <strong>Section 1 (In-Scope vs. Out-of-Scope)</strong> for your project.</li>
  <li>Write <strong>one complete Use Case Specification</strong> for your project&#39;s core "Jewel" feature — including Pre/Post-conditions, a numbered Actor &harr; System Main Flow, at least 1 Alternative Flow, and at least 3 Exception Flows citing <code>BR-xx</code> and HTTP status codes.</li>
  <li>Build a <strong>Business Rules table</strong> with at least <strong>5 testable <code>BR-xx</code> rules</strong> (including at least 1 security/ownership rule against IDOR) and a <strong>Screen Field &amp; Events table</strong> for your primary action screen.</li>
  <li>Copy <code>clinic-srs-source.json</code>, <code>srs-numbering.mjs</code>, <code>01-danh-so-va-sinh-rtm.mjs</code>, and <code>02-kiem-truy-vet-srs.mjs</code> into your local project&#39;s <code>docs/</code> folder, replace the JSON entries with your project&#39;s screens, rules, use cases, and NFRs, and run both scripts with Node 22 LTS.</li>
  <li><em>Team check:</em> Have one teammate review your Use Case for vague words and field mismatches before merging into GitLab; <em>Solo check:</em> Re-read your JSON after a break and deliberately inject 1 fake missing field to verify your audit script catches it, then revert the fake bug.</li>
</ol>
<p><strong>Done when:</strong> <code>node 01-danh-so-va-sinh-rtm.mjs</code> outputs a clean Markdown RTM table for your capstone topic, AND <code>node 02-kiem-truy-vet-srs.mjs</code> prints <code>DAT (0 loi truy vet, 0 lech field, 0 tu mo ho)</code> on your project&#39;s JSON file.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SRS (Software Requirements Specification)</span><span class="v">The structured baseline contract defining what the system must do, its rules, screens, and constraints — without prescribing code internals.</span></div>
  <div class="kv"><span class="k">Use Case Specification</span><span class="v">Step-by-step specification of one user goal: Pre/Post-conditions, Main Flow, Alternative Flows, and Exception Flows.</span></div>
  <div class="kv"><span class="k">&lt;&lt;include&gt;&gt; vs. &lt;&lt;extend&gt;&gt;</span><span class="v">UML Use Case links: <code>&lt;&lt;include&gt;&gt;</code> is mandatory shared behavior (arrow to helper); <code>&lt;&lt;extend&gt;&gt;</code> is conditional add-on behavior (arrow to base).</span></div>
  <div class="kv"><span class="k">Pre-condition / Post-condition</span><span class="v">What must hold before a Use Case starts, and the guaranteed system state after success or failure.</span></div>
  <div class="kv"><span class="k">Business Rule (BR-xx)</span><span class="v">A uniquely numbered, testable domain constraint stored once and referenced across Use Cases, screens, code, and tests.</span></div>
  <div class="kv"><span class="k">Screen Specification</span><span class="v">Detailed definition of a screen&#39;s fields (type, required, validation, source) and user events — bridging SRS to SDS.</span></div>
  <div class="kv"><span class="k">RTM (Requirements Traceability Matrix)</span><span class="v">Cross-reference table connecting <code>UC &harr; Feature &harr; BR &harr; Screen</code> (and later Issues/Tests) to catch orphans and assess change impact.</span></div>
  <div class="kv"><span class="k">Document Versioning &amp; Change Log</span><span class="v">Structured version numbers (<code>v0.x</code>, <code>v1.0</code>, <code>v1.1</code>, <code>v2.0</code>) and revision history keeping the SRS synchronized across all 4 iterations.</span></div>
  <div class="kv"><span class="k">MoSCoW (Must / Should / Could / Won&#39;t have)</span><span class="v">Four-tier prioritization method from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a>; <em>Won&#39;t have</em> items go straight into the SRS Out-of-Scope section to block scope creep.</span></div>
  <div class="kv"><span class="k">Q&amp;A Log / Q&amp;A Pack</span><span class="v">Structured log of edge-case questions asked to the lecturer (e.g., <code>QA-02</code>, <code>QA-03</code> from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a>) with locked answers that justify <code>BR-xx</code> rules and Change Log entries.</span></div>
  <div class="kv"><span class="k">Single Source of Truth</span><span class="v">Principle of defining each business rule or field metadata in exactly one authoritative place (<code>BR-xx</code> table or source JSON) and referencing it elsewhere to prevent contradictions.</span></div>
  <div class="kv"><span class="k">IDOR / BOLA (Broken Object Level Authorization)</span><span class="v">Security flaw where a user swaps an object ID (like <code>appointmentId</code>) to read or modify someone else&#39;s record (introduced in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a>, enforced in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>An SRS is a shared contract read by your lecturer, Frontend, Backend, QA, and future self — it defines <strong>WHAT</strong> and <strong>WHAT constraints</strong>, never code implementation (that belongs in SDS, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>).</li>
  <li>Master the 8-layer SRS backbone (Change Log, Overview/Scope, Actors, Use Case Diagram, Use Case Specs, <code>BR-xx</code> Rules, Screen &amp; Field Specs, Measurable NFRs + RTM) and map it onto the exact official template your WDP301 lecturer provides.</li>
  <li>A strong Use Case Specification covers not just the Happy Path, but also Alternative Flows and concrete Exception Flows tied to numbered <code>BR-xx</code> rules and HTTP status codes.</li>
  <li>Centralize domain and security constraints (like double-booking prevention, active-booking caps, and Anti-IDOR ownership checks) into <code>BR-xx</code> so rules never contradict each other.</li>
  <li>Keep your SRS alive across all four iterations with disciplined version numbers and a Change Log, and eliminate manual numbering mistakes and screen-field drift with automated Node.js traceability scripts.</li>
  <li>Next step: turn your finalized SRS Use Cases into a concrete Iteration 1 Backlog, GitLab Issues, and a balanced LOC plan in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation — Issues &amp; Milestones</span><span class="lc-sub">Learn how to link every SRS Use Case ID and Business Rule directly to GitLab Issues and Iteration Milestones.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Response Status Codes</span><span class="lc-sub">Reference exact meanings of 201, 401, 403, 409, and 422 when specifying SRS Exception Flows and BR-xx violations.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Concrete, verifiable security controls to turn vague "must be secure" lines into testable NFRs and Business Rules.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference built-in modules like node:fs, node:path, and node:url used to build zero-dependency SRS numbering and audit scripts.</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (Official)</span><span class="lc-sub">Understand how living requirements and iterative refinement keep your SRS and Product Backlog aligned across all 4 iterations.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 1 · Bài 1.5 · Khởi tạo &amp; Đầu Iteration 1 (FLM Buổi 7–10 · CLO1, CLO2, CLO4 · CQ2.1, CQ2.2, CQ6.1–6.2)</span>
<h2>Viết SRS đúng thứ giảng viên chấm: Use Case, luật BR-xx, đặc tả màn hình, truy vết và script Node tự kiểm</h2>
<p class="lead">Rất nhiều nhóm WDP301 hỏi giảng viên khá kỹ ở tuần đầu, nhưng tới ngày <strong>On-going Assessment 1</strong> vẫn bị trừ nặng điểm tài liệu vì nộp một tệp Word dài toàn chữ mơ hồ: màn hình ghi một đằng, Use Case tả một nẻo, còn code chạy ra lại khác hẳn. Trong bài này bạn sẽ hiểu rõ <strong>SRS (Software Requirements Specification — Đặc tả yêu cầu phần mềm)</strong> là gì và ai đọc nó, nắm trọn cấu trúc 8 phần phổ biến theo kiểu template FPTU (kèm nguyên tắc bám đúng mẫu giảng viên lớp phát), tự tay viết trọn vẹn một <strong>Đặc tả Use Case</strong> hoàn chỉnh, đánh mã <strong>Luật nghiệp vụ (<code>BR-xx</code>)</strong>, lập bảng <strong>Màn hình + Field</strong> và <strong>NFR kiểm chứng được</strong>, quản lý <strong>Version + Change Log</strong> qua 4 iteration, và chạy thật bộ script Node.js tự động đánh số + bắt lỗi truy vết <code>UC &harr; BR &harr; Màn hình</code>.</p>

<div class="callout ok"><strong>Vị trí bài học trong giáo trình WDP301 (FLM):</strong> Bài học này ứng với <strong>Buổi 7–10</strong> trong syllabus FPT University <strong>sylID 12037</strong> (đầu Pha <strong>CONSTRUCTION — Iteration 1</strong>: làm rõ và đặc tả yêu cầu trước khi thiết kế/code), đồng thời là tài liệu sống được cập nhật và nộp lại ở cả <strong>3 lần On-going Assessment</strong> (20%/lần, 45 phút/nhóm) lẫn <strong>Final Project Presentation</strong> (40%, 45 phút/nhóm) — nơi FLM chấm trực tiếp bộ hồ sơ <em>SRS, SDS, Mã nguồn, Nhật ký Task/Issue và LOC quy đổi</em>. Bài xây trực tiếp <strong>CLO1</strong> (phân tích yêu cầu rõ ràng), cấp đầu vào trường dữ liệu cho <strong>CLO2</strong> (thiết kế SDS/CSDL ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>), rèn kỷ luật tài liệu <strong>CLO4</strong>, và trả lời thẳng các câu hỏi kiến tạo <strong>CQ2.1</strong>, <strong>CQ2.2</strong> và <strong>CQ6.1–6.2</strong> (dữ liệu, thành phần giao diện, sự kiện từng màn và luật nghiệp vụ). Nếu bạn chưa thu thập actor, user story và luồng màn hình cho đề tài của mình, hãy hoàn thành <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a> trước; muốn xem tóm tắt nhanh về actor và use case, xem lại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-1-requirements">Bài 1.1</a>. Muốn đào sâu lý thuyết học thuật về kỹ nghệ yêu cầu, học kèm môn Academy <a href="/academy/courses/software-requirements">SWR302 (Software Requirements)</a>.</div>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d1-5-viet-srs-a1.webp" alt="Sơ đồ chuỗi truy vết SRS năm bước nối từ các vai trò người dùng sang nút use case, huy hiệu luật nghiệp vụ, khung màn hình cùng các trường nhập liệu và lưới ma trận kiểm tra tự động"></p>

<h3>1. SRS là gì, khác gì bản ghi chép nháp, và 5 nhóm người đọc thực sự dùng nó</h3>
<p>Hãy tưởng tượng bạn thuê đội thợ xây một căn nhà. Trước khi mua gạch hay đổ móng, chủ nhà và nhà thầu phải ký một <strong>bộ bản vẽ thiết kế kèm hợp đồng quy cách thi công</strong>: ghi rõ kích thước từng phòng, độ dày tường, vị trí ổ điện, tải trọng trần, và tiêu chuẩn thế nào là đạt nghiệm thu. Nếu chỉ nói miệng "xây cho anh căn nhà rộng rãi, đẹp mắt", thợ điện sẽ đục trúng ống nước của thợ nước, còn tới ngày bàn giao chủ nhà từ chối trả tiền vì "không đúng ý tôi".</p>
<p>Trong phát triển phần mềm, <strong>SRS (Software Requirements Specification — Tài liệu đặc tả yêu cầu phần mềm)</strong> chính là bản hợp đồng kỹ thuật đó. Ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a>, nhóm bạn dùng phỏng vấn, Q&amp;A Log (nhật ký hỏi đáp), User Story (câu chuyện người dùng) và Screen Flow (luồng màn hình) để <em>khai phá</em> xem phòng khám cần gì. Sang Bài 1.5, SRS gom toàn bộ kết quả khai phá đó thành một tài liệu chuẩn hóa, đánh mã duy nhất, kiểm chứng được, lưu tập trung trong thư mục OneDrive <code>01_SRS/</code> (đã dựng ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>). Ghi nhớ ranh giới vàng: SRS mô tả hệ thống <strong>LÀM CÁI GÌ (WHAT)</strong> và tuân theo <strong>LUẬT GÌ</strong> — tuyệt đối <em>không</em> kể chi tiết dùng React hook nào hay viết Mongoose schema ra sao (phần <strong>LÀM THẾ NÀO — HOW</strong> nằm ở tài liệu <strong>SDS — Software Design Specification / Đặc tả thiết kế phần mềm</strong> trong <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>).</p>

<p>Sinh viên hay nghĩ SRS chỉ là "tờ giấy làm cho có để nộp giảng viên". Thực tế, suốt 4 iteration của đồ án có tới <strong>5 nhóm người đọc</strong> mở SRS của bạn hằng tuần:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Giảng viên &amp; Hội đồng chấm thi</div><div class="lz-nsub">Mở SRS trong mỗi buổi On-going Assessment 45 phút và buổi thuyết trình cuối 45 phút để đối chiếu app demo có khớp những gì nhóm cam kết không, luật nghiệp vụ có chiều sâu không, và mỗi thành viên có sở hữu phần việc thật không.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dev Frontend (React / React Native)</div><div class="lz-nsub">Đọc Đặc tả màn hình, bảng ràng buộc trường (field) và Luồng phụ/ngoại lệ để dựng form, khóa nút khi đang gửi, hiện đúng thông báo lỗi và chặn route theo vai trò.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dev Backend (Node / Express / MongoDB)</div><div class="lz-nsub">Đọc bảng Luật nghiệp vụ (<code>BR-xx</code>) và Luồng ngoại lệ để viết tầng validate ở server, tạo index chống trùng dữ liệu, kiểm tra quyền sở hữu và trả đúng mã HTTP (<code>401</code>/<code>403</code>/<code>409</code>/<code>422</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tester / QA (hoặc thành viên tự kiểm)</div><div class="lz-nsub">Chuyển thẳng Tiền điều kiện, Luồng chính/ngoại lệ và các mốc giá trị biên trong <code>BR-xx</code> thành unit test và bộ Test Case ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a> mà không cần đoán mò.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chính bạn (6 tuần sau) &amp; Đồng đội mới</div><div class="lz-nsub">Trước ngày bảo vệ cuối kỳ, khi quên mất vì sao lúc trước chốt hủy lịch trước 2 giờ thay vì 24 giờ, mở Change Log và bảng <code>BR-xx</code> là ra câu trả lời trong 10 giây, không cần lội hàng nghìn tin nhắn chat cũ.</div></div></div>
</div>

<h3>2. Cấu trúc một bộ SRS kiểu template FU (lưu ý dùng đúng mẫu giảng viên phát)</h3>
<div class="callout warn"><strong>Lưu ý bắt buộc về mẫu chính thức của Đại học FPT:</strong> Trong học liệu FLM WDP301 có bộ <em>Guides &amp; Templates (for Students &amp; Teachers)</em> do FU biên soạn, nhưng mỗi giảng viên lớp có thể phát file Word/Google Docs với thứ tự đề mục hơi khác nhau (ví dụ gộp mục Screen Mockup vào trong Functional Requirements hoặc tách riêng). Bài học này dạy <strong>cấu trúc 8 tầng phổ biến nhất</strong> trong công nghiệp và các lớp FU để bạn nắm chắc <em>bản chất từng phần</em>, từ đó điền khớp mượt mà vào <strong>đúng mẫu chính thức giảng viên lớp bạn phát</strong>.</div>

<p>Đọc 8 tầng dưới đây từ trên xuống dưới — mỗi tầng thu hẹp dần ống kính từ bức tranh tổng quan xuống tới từng ô nhập liệu và bảng truy vết:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Bìa &amp; Change Log</span><span class="lz-v">Tên dự án, mã nhóm (vd <code>G03</code>), phiên bản tài liệu (<code>v1.0</code>), danh sách tác giả và bảng Lịch sử sửa đổi (Revision History) qua từng iteration.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Tổng quan &amp; Phạm vi</span><span class="lz-v">Bài toán thực tế, mục tiêu sản phẩm, so sánh với sản phẩm tương tự (CQ1.2) và ranh giới rõ ràng <strong>Trong phạm vi (In-Scope) vs. Ngoài phạm vi (Out-of-Scope)</strong> từ bảng <strong>MoSCoW</strong> (Must / Should / Could / Won&#39;t have — đã lập ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Actor &amp; Phân quyền</span><span class="lz-v">Danh sách mọi tác nhân (<code>Guest</code>, <code>Patient</code>, <code>Receptionist</code>, <code>Admin</code>), trách nhiệm và ma trận quyền tổng quan (CQ1.1).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Tổng quan Use Case</span><span class="lz-v"><strong>Use Case Diagram (Sơ đồ ca sử dụng)</strong> theo nhóm vai trò/phân hệ kèm bảng danh mục đánh số <code>UC-01</code>..<code>UC-08</code> ánh xạ tới tính năng và iteration.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Đặc tả Use Case</span><span class="lz-v">Mô tả chi tiết từng ca sử dụng cốt lõi: Tiền/Hậu điều kiện, Luồng chính, Luồng phụ và Luồng ngoại lệ gắn trực tiếp mã <code>BR-xx</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">6. Luật nghiệp vụ</span><span class="lz-v">Danh mục tập trung <code>BR-01</code>..<code>BR-10</code> và luật chuyển trạng thái (vd vòng đời lịch hẹn) — định nghĩa đúng 1 nơi, gọi lại ở mọi nơi.</span></div>
  <div class="lz-layer"><span class="lz-k">7. Mô tả Màn hình &amp; Field</span><span class="lz-v">Danh sách màn hình, Screen Flow, wireframe tham chiếu, <strong>Bảng Field (trường nhập liệu)</strong> chi tiết và <strong>Bảng Sự kiện/Hành động</strong> (CQ2.2, CQ6.1–6.2).</span></div>
  <div class="lz-layer"><span class="lz-k">8. NFR &amp; Ma trận truy vết</span><span class="lz-v">Yêu cầu phi chức năng kiểm chứng được (<code>NFR-01</code>..<code>NFR-06</code>) và <strong>Ma trận truy vết (RTM)</strong> nối chặt <code>UC &harr; Feature &harr; BR &harr; Screen</code>.</span></div>
</div>

<p>Nhìn bảng dưới để thấy SRS chính là "trạm trung chuyển" biến đầu ra của Bài 1.4 thành đầu vào cho toàn bộ các chương kỹ thuật phía sau:</p>

<table>
<thead>
<tr><th>Mục trong SRS</th><th>Lấy đầu vào từ Bài 1.4</th><th>Nuôi trực tiếp bài/sản phẩm phía sau</th></tr>
</thead>
<tbody>
<tr><td>Tổng quan &amp; Phạm vi</td><td>Q&amp;A Log, So sánh đối thủ (CQ1.2), MoSCoW</td><td>Backlog Iteration &amp; Lá chắn phạm vi (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>)</td></tr>
<tr><td>Actor &amp; Use Case</td><td>Bảng Actor (CQ1.1), Chức năng <code>F-01..14</code>, User Story</td><td>GitLab Issue &amp; Milestone (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>)</td></tr>
<tr><td>Luật nghiệp vụ (<code>BR-xx</code>)</td><td>Các ca biên từ Q&amp;A, luật lỗi trong Given/When/Then</td><td>Validate Express, Index Mongoose &amp; Unit Test (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">2.3</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">5.2</a>)</td></tr>
<tr><td>Mô tả Màn hình &amp; Field</td><td>Danh sách màn <code>SCR-01..11</code>, Screen Flow (CQ2.2)</td><td>Schema MongoDB &amp; Ma trận CRUD trong SDS (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>)</td></tr>
<tr><td>NFR &amp; Ma trận truy vết</td><td>Yêu cầu chất lượng &amp; Ma trận phân quyền</td><td>Bảo mật API (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>) &amp; Hỏi đáp hội đồng</td></tr>
</tbody>
</table>

<p>Nếu bạn đã học <a href="/academy/courses/software-development-project">SWP391</a>, bộ khung này sẽ rất quen thuộc — điểm khác ở WDP301 là nhóm bạn xây hệ thống MERN (có thể kèm React Native) theo 4 iteration rất nhanh, nên SRS cần gọn sắc, kiểm chứng được và đồng bộ liên tục với GitLab Issue chứ không viết dàn trải 80 trang lý thuyết suông.</p>

<h3>3. Use Case Diagram và cách viết một Đặc tả Use Case hoàn chỉnh (mẫu UC-03 của ClinicBook)</h3>
<p>Trước khi đi vào từng trang đặc tả chi tiết, SRS cần một <strong>Use Case Diagram (Sơ đồ ca sử dụng)</strong> cho cái nhìn toàn cảnh. Sơ đồ này chỉ xoay quanh 4 ký hiệu cốt lõi:</p>
<ul>
  <li><strong>System Boundary (Khung ranh giới hệ thống — hình chữ nhật):</strong> Đường biên của ứng dụng (vd <em>ClinicBook System</em>). Thứ bên trong là thứ nhóm bạn code; thứ bên ngoài là Actor.</li>
  <li><strong>Actor (Tác nhân — hình que):</strong> Đặt <em>ngoài</em> khung chữ nhật. Tác nhân chính (chủ động kích hoạt nghiệp vụ, như <code>Patient</code>) đặt bên trái; hệ thống bên ngoài phụ trợ (nếu có, như máy chủ gửi email SMTP) đặt bên phải.</li>
  <li><strong>Use Case (Ca sử dụng — hình oval):</strong> Một mục tiêu trọn vẹn của người dùng, đặt tên dạng <em>Động từ + Danh từ</em> (vd <em>Đặt lịch khám</em>, <em>Hủy lịch hẹn</em>, <em>Cấu hình ca trực</em>). Tuyệt đối không đặt tên kiểu thao tác nhỏ lẻ ("Bấm nút Lưu") hay thao tác kỹ thuật ("Ghi vào MongoDB").</li>
  <li><strong>Quan hệ (Đường nối &amp; Mũi tên):</strong>
    <ul>
      <li><strong>Association (Đường liền):</strong> Nối Actor với Use Case mà vai trò đó tham gia.</li>
      <li><strong><code>&lt;&lt;include&gt;&gt;</code> (Mũi tên nét đứt chĩa TỪ UC gốc SANG UC được dùng chung):</strong> Hành vi con <em>bắt buộc</em> luôn chạy kèm. Ví dụ: <code>Đặt lịch khám</code> <code>--&lt;&lt;include&gt;&gt;--&gt;</code> <code>Kiểm tra khung giờ trống</code>.</li>
      <li><strong><code>&lt;&lt;extend&gt;&gt;</code> (Mũi tên nét đứt chĩa TỪ UC mở rộng VỀ UC gốc):</strong> Hành vi mở rộng chỉ chạy khi <em>đúng điều kiện</em>. Ví dụ: <code>Gợi ý khung giờ gần nhất</code> <code>--&lt;&lt;extend&gt;&gt;--&gt;</code> <code>Đặt lịch khám</code> (chỉ xảy ra khi khung giờ chọn đã kín).</li>
    </ul>
  </li>
</ul>

<p>Để dễ hình dung 4 ký hiệu trên khớp với nhau thế nào khi vẽ trên giấy hay Draw.io/Lucidchart, xem <strong>bản đồ Use Case Diagram thu gọn của ClinicBook</strong> dưới đây — khung bao ngoài là hình chữ nhật <em>System Boundary</em>, 4 vai trò đứng bên trái là <em>Actor</em> hình que, mỗi <code>UC-xx</code> là một hình <em>oval</em> bên trong khung, đường liền nối Actor tới oval, còn mũi tên nét đứt nối <code>&lt;&lt;include&gt;&gt;</code> / <code>&lt;&lt;extend&gt;&gt;</code> bên trong:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">System Boundary</span><span class="lz-v"><strong>Khung chữ nhật: ClinicBook System</strong> — 4 Actor hình que đứng ngoài bên trái; mọi hình oval <code>UC-01..UC-08</code> nằm bên trong khung.</span></div>
  <div class="lz-layer"><span class="lz-k">Actor: Guest</span><span class="lz-v">Đường liền &rarr; oval <code>UC-01: Xem &amp; lọc bác sĩ, giờ trống</code> · oval <code>UC-02: Đăng ký / Đăng nhập</code></span></div>
  <div class="lz-layer"><span class="lz-k">Actor: Patient</span><span class="lz-v">Đường liền &rarr; oval <code>UC-01</code> · oval <code>UC-03: Đặt lịch khám</code> · oval <code>UC-04: Xem lịch hẹn của tôi</code> · oval <code>UC-06: Hủy lịch hẹn</code></span></div>
  <div class="lz-layer"><span class="lz-k">Nhánh con UC-03</span><span class="lz-v"><code>(UC-03: Đặt lịch khám) --&lt;&lt;include&gt;&gt;--&gt; (Kiểm tra khung giờ trống)</code> (bắt buộc luôn chạy, mũi tên chĩa sang UC phụ)<br><code>(Gợi ý khung giờ gần nhất) --&lt;&lt;extend&gt;&gt;--&gt; (UC-03: Đặt lịch khám)</code> (chỉ chạy khi trùng 409, mũi tên chĩa ngược về UC gốc)</span></div>
  <div class="lz-layer"><span class="lz-k">Actor: Receptionist</span><span class="lz-v">Đường liền &rarr; oval <code>UC-07: Điều phối hàng đợi, Check-in &amp; Đặt tại quầy</code></span></div>
  <div class="lz-layer"><span class="lz-k">Actor: Admin</span><span class="lz-v">Đường liền &rarr; oval <code>UC-05: Quản lý bác sĩ &amp; Ca trực tuần</code> · oval <code>UC-08: Quản lý &amp; Khóa/Mở tài khoản</code></span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vẽ ngược chiều mũi tên <code>&lt;&lt;include&gt;&gt;</code> và <code>&lt;&lt;extend&gt;&gt;</code>, hoặc nhồi thao tác CSDL vào Use Case Diagram.</strong> Rất nhiều nhóm vẽ mũi tên từ <em>Đặt lịch khám</em> sang <em>Gợi ý khung giờ gần nhất</em> rồi gắn nhãn <code>&lt;&lt;extend&gt;&gt;</code> — bị ngược chiều! Mẹo nhớ một lần không quên: <strong><code>&lt;&lt;include&gt;&gt;</code> chĩa về phía thằng bị gọi</strong> ("Gốc cần Phụ"), còn <strong><code>&lt;&lt;extend&gt;&gt;</code> chĩa ngược về phía thằng gốc</strong> ("Phần mở rộng cắm thêm vào Gốc khi thỏa điều kiện"). Lỗi nặng thứ hai là vẽ hình oval tên "Băm mật khẩu bcrypt" hay "Truy vấn bảng Users" — người dùng cuối không bao giờ có mục tiêu "Truy vấn bảng Users"; hãy giữ mọi chi tiết kỹ thuật lại cho tài liệu SDS ở Bài 2.2.</p></div>

<p><strong>Bây giờ phóng to vào một Đặc tả Use Case (Use Case Specification) hoàn chỉnh.</strong> Hãy liên tưởng tới sổ tay vận hành của phi công: <strong>Luồng chính (Main Flow)</strong> là chuyến bay cất cánh – hạ cánh suôn sẻ; <strong>Luồng phụ (Alternative Flow)</strong> là đổi sang đường băng dự phòng vì gió ngược (vẫn hoàn thành mục tiêu hạ cánh); <strong>Luồng ngoại lệ (Exception Flow)</strong> là đèn báo lỗi động cơ buộc phải hủy cất cánh hoặc xử lý khẩn (không tạo giao dịch, giữ nguyên trạng thái an toàn). Mọi Use Case trọng tâm trong SRS của bạn đều đi theo khung 5 phần rõ ràng này:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phần 1</span><span class="lz-t">Đầu mục &amp; Truy vết</span><span class="lz-d">Mã duy nhất (<code>UC-03</code>), ánh xạ <code>F-05</code>, Actor, Màn hình (<code>SCR-02/04/05</code>) và Tác nhân kích hoạt (Trigger).</span></div>
  <div class="lz-step"><span class="lz-k">Phần 2</span><span class="lz-t">Tiền / Hậu điều kiện</span><span class="lz-d">Điều phải đúng <em>trước</em> bước 1 (Pre-condition), và trạng thái hệ thống chắc chắn sau khi <strong>thành công</strong> lẫn <strong>thất bại</strong> (Post-condition).</span></div>
  <div class="lz-step"><span class="lz-k">Phần 3</span><span class="lz-t">Luồng chính (Main)</span><span class="lz-d">Các bước đánh số đối đáp từng nhịp (Actor thao tác &rarr; System kiểm tra &amp; phản hồi) cho kịch bản thành công.</span></div>
  <div class="lz-step"><span class="lz-k">Phần 4</span><span class="lz-t">Luồng phụ (Alt)</span><span class="lz-d">Các nhánh hợp lệ (<code>AF-01</code>, <code>AF-02</code>) neo đúng số bước (vd Guest bị chuyển qua đăng nhập rồi quay lại).</span></div>
  <div class="lz-step"><span class="lz-k">Phần 5</span><span class="lz-t">Luồng ngoại lệ (Exc)</span><span class="lz-d">Các nhánh lỗi (<code>EF-01..04</code>) neo đúng số bước, dẫn thẳng mã <code>BR-xx</code> và mã trạng thái HTTP.</span></div>
</div>

<p>Dưới đây là <strong>bản Đặc tả Use Case hoàn chỉnh điền sẵn</strong> cho đề tài xuyên suốt <strong>ClinicBook (Nhóm G03)</strong> — tính năng "Viên ngọc" <code>F-05</code> (<code>UC-03: Đặt lịch khám chống trùng khung giờ</code>, khớp đúng mã do Script 1 ở Mục 10 sinh ra):</p>

<pre><code class="language-text">### Dac ta Use Case: UC-03 — Dat lich kham (Chong dat trung khung gio)

- Ma Use Case   : UC-03 (Anh xa: F-05 · User Story: US-01 · Muc tieu: Iteration 1)
- Actor chinh   : Patient (Guest se duoc dieu huong qua SCR-03 Dang nhap truoc)
- Man hinh      : SCR-02 (/doctors/:id) -&gt; SCR-04 (/book/:doctorId) -&gt; SCR-05 (/my-appointments)
- Luat nghiep vu: BR-01, BR-02, BR-03, BR-04
- Trigger       : Benh nhan nhap vao mot khung gio 30 phut con trong tren SCR-02.

#### Tien dieu kien (Pre-conditions)
1. Benh nhan da dang nhap bang tai khoan hop le, chua bi khoa (isLocked = false).
2. Bac si duoc chon dang hoat dong (isActive = true) va da co ca truc cho ngay slotDate.

#### Hau dieu kien (Post-conditions)
- Thanh cong: Mot ban ghi Appointment moi duoc luu voi status = PENDING va patientId lay tu
  JWT; khung gio (doctorId, slotDate, slotTime) do bien mat ngay khoi danh sach gio trong SCR-02.
- That bai  : Khong ban ghi nao duoc tao; lich hen cua nguoi khac khong bi ghi de; giao dien
  hien thong bao loi ro rang va huong dan thao tac tiep.

#### Luong chinh (Main Flow — Happy Path)
1. [Actor]  Tai SCR-02, Benh nhan chon ngay kham (slotDate) va nhap vao mot khung gio 30 phut trong.
2. [System] Chuyen sang SCR-04 (/book/:doctorId), hien thong tin doc-only (ten bac si, slotDate,
            slotTime) va bieu mau nhap patientPhone, symptomNote.
3. [Actor]  Benh nhan kiem tra/nhap patientPhone va symptomNote, roi bam nut "Xac nhan dat lich".
4. [System] Frontend khoa nut gui (disabled) trong luc cho phan hoi (chong bam dup) va gui
            yeu cau dat lich kem JWT len backend.
5. [System] Backend kiem dinh dang du lieu (BR-04), kiem moc thoi gian toi thieu truoc 30 phut
            (BR-02), va kiem Benh nhan dang co &lt; 3 lich PENDING/CONFIRMED (BR-03).
6. [System] Backend ghi ban ghi Appointment voi status = PENDING; partial unique index tren
            (doctorId, slotDate, slotTime) voi status in {PENDING, CONFIRMED} dam bao duy nhat
            1 nguoi dat thanh cong (BR-01).
7. [System] Backend tra HTTP 201 Created; Frontend chuyen sang SCR-05 (/my-appointments) va
            hien lich hen moi nhat len dau danh sach.

#### Luong phu (Alternative Flows)
- AF-01 (Tai Buoc 1 — Khach chua dang nhap):
  Neu Actor la Guest, He thong chuyen sang SCR-03 (/login?returnUrl=/book/:doctorId).
  Sau khi dang nhap xong, He thong dua lai SCR-04 va giu nguyen khung gio da chon.
- AF-02 (Tai Buoc 2 — Doi khung gio khac):
  Benh nhan bam "Chon gio khac"; He thong quay ve SCR-02 ma khong luu du lieu nao.

#### Luong ngoai le (Exception Flows)
- EF-01 (Tai Buoc 6 — Khung gio vua bi dat truoc, vi pham BR-01):
  Benh nhan khac da dat cung khung gio truoc vai mili-giay. CSDL tu choi trung khoa; Backend
  tra HTTP 409 Conflict (code: SLOT_ALREADY_BOOKED). UI bao loi va tai lai danh sach gio trong.
- EF-02 (Tai Buoc 5 — Qua sat gio hoac qua khu, vi pham BR-02):
  Khung gio con duoi 30 phut. Backend tra HTTP 422 Unprocessable Content; UI bao loi ngay tai
  khung gio va yeu cau chon gio muon hon.
- EF-03 (Tai Buoc 5 — Vuot qua 3 lich dang mo, vi pham BR-03):
  Benh nhan da co 3 lich PENDING/CONFIRMED. Backend tra HTTP 409 Conflict (code: MAX_ACTIVE_BOOKINGS)
  kem nut chuyen sang SCR-05 de xem hoac huy bot lich cu.
- EF-04 (Tai Buoc 5 — Du lieu sai dinh dang, vi pham BR-04):
  patientPhone khac 10 chu so bat dau bang 0 hoac symptomNote ngoai 5-500 ky tu. Backend tra
  HTTP 422 kem chi tiet tung truong; UI to do va hien loi ngay duoi o nhap sai.</code></pre>

<p>Đọc thử 45 dòng trên: Dev Frontend, Dev Backend và Tester chỉ cần mở đúng bảng này là code ra <strong>cùng một hành vi thống nhất</strong> mà không phải nhắn tin hỏi qua lại cả buổi tối (nếu thuật ngữ <em>partial unique index</em> ở Bước 6 nghe còn mới, chúng ta sẽ giải thích rõ bằng ví dụ đời thường ngay ở Mục 4 bên dưới).</p>

<h3>4. Luật nghiệp vụ đánh mã <code>BR-xx</code> (Business Rules) — và góc nhìn kẻ xấu</h3>
<p>Vì sao phải tách luật nghiệp vụ thành danh mục đánh mã riêng <code>BR-01</code>, <code>BR-02</code>… thay vì viết rải rác trong từng đoạn văn Use Case? Hãy thử tình huống <em>"Nếu… thì sao"</em>: cuối buổi review Iteration 2, giảng viên góp ý <em>"Hủy trước 2 giờ gấp quá cho bác sĩ — đổi thành hủy trước 4 giờ đi em!"</em> Nếu con số "2 giờ" nằm rải rác ở 5 trang Word khác nhau, bạn sẽ sửa được 3 chỗ và sót 2 chỗ — khiến tài liệu tự mâu thuẫn với chính nó. Khi gom về bảng <code>BR-xx</code> theo nguyên lý <strong>Single Source of Truth (Một nguồn sự thật duy nhất)</strong>, bạn chỉ sửa đúng 1 dòng <code>BR-07</code> rồi tra Ma trận truy vết để cập nhật chính xác mọi UC, màn hình và test case có liên quan.</p>

<p>Dưới đây là trọn bộ <strong>10 Luật nghiệp vụ (<code>BR-01</code>..<code>BR-10</code>)</strong> của ClinicBook G03 (khớp chính xác mã do Script 1 ở Mục 10 tự đánh số):</p>

<table>
<thead>
<tr><th>Mã</th><th>Tên luật</th><th>Điều kiện kiểm chứng được</th><th>Hành vi khi vi phạm</th><th>Áp dụng tại</th></tr>
</thead>
<tbody>
<tr><td><code>BR-01</code></td><td>Chống đặt trùng khung giờ 30 phút</td><td>Tối đa 1 lịch đang hoạt động (<code>status &isin; {PENDING, CONFIRMED}</code>) cho cùng <code>(doctorId, slotDate, slotTime)</code>, khóa bằng partial unique index</td><td><code>HTTP 409 Conflict</code> (<code>SLOT_ALREADY_BOOKED</code>)</td><td><code>UC-03</code>, <code>UC-07</code></td></tr>
<tr><td><code>BR-02</code></td><td>Ngưỡng đặt trước 30 phút</td><td>Thời điểm <code>slotDate + slotTime</code> phải &ge; <code>hiện tại + 30 phút</code> (theo múi giờ phòng khám)</td><td><code>HTTP 422 Unprocessable Content</code></td><td><code>UC-01</code>, <code>UC-03</code></td></tr>
<tr><td><code>BR-03</code></td><td>Giới hạn 3 lịch đang mở/bệnh nhân</td><td>Mỗi <code>patientId</code> chỉ được giữ tối đa 3 lịch ở trạng thái <code>PENDING</code> hoặc <code>CONFIRMED</code> cùng lúc</td><td><code>HTTP 409 Conflict</code> (<code>MAX_ACTIVE_BOOKINGS</code>)</td><td><code>UC-03</code></td></tr>
<tr><td><code>BR-04</code></td><td>Định dạng SĐT &amp; ghi chú triệu chứng</td><td><code>patientPhone</code> gồm đúng 10 chữ số bắt đầu bằng <code>0</code>; <code>symptomNote</code> sau khi cắt khoảng trắng dài 5–500 ký tự</td><td><code>HTTP 422</code> kèm lỗi chi tiết từng trường</td><td><code>UC-03</code></td></tr>
<tr><td><code>BR-05</code></td><td>Kiểm quyền sở hữu (Chống IDOR)</td><td><code>Patient</code> chỉ được đọc hoặc hủy lịch hẹn có <code>appointment.patientId === req.user.id</code></td><td><code>HTTP 403 Forbidden</code></td><td><code>UC-04</code>, <code>UC-06</code></td></tr>
<tr><td><code>BR-06</code></td><td>Ca trực bác sĩ hợp lệ</td><td><code>startTime &lt; endTime</code>, độ dài chia hết cho 30 phút và không chồng lấn với ca trực khác của cùng bác sĩ trong cùng ngày</td><td><code>HTTP 422</code> (định dạng) / <code>HTTP 409</code> (trùng ca)</td><td><code>UC-05</code></td></tr>
<tr><td><code>BR-07</code></td><td>Hủy lịch trước ít nhất 2 giờ</td><td><code>Patient</code> chỉ tự hủy trực tuyến khi còn &ge; 120 phút trước giờ khám</td><td><code>HTTP 409 Conflict</code> + hiện số hotline lễ tân</td><td><code>UC-06</code></td></tr>
<tr><td><code>BR-08</code></td><td>Tự mở lại khung giờ sau khi hủy</td><td>Khi chuyển sang <code>CANCELLED</code>, bản ghi thoát khỏi điều kiện partial unique index và khung giờ mở đặt lại ngay lập tức</td><td>Khung giờ xuất hiện lại ở lần truy vấn tiếp theo</td><td><code>UC-06</code>, <code>UC-07</code></td></tr>
<tr><td><code>BR-09</code></td><td>Máy trạng thái (State Machine) chặt</td><td>Chỉ cho phép <code>PENDING &rarr; CONFIRMED / CANCELLED</code>, <code>CONFIRMED &rarr; CHECKED_IN / CANCELLED</code>, <code>CHECKED_IN &rarr; COMPLETED</code>; cấm quay ngược từ trạng thái kết thúc</td><td><code>HTTP 409 Conflict</code> (<code>INVALID_TRANSITION</code>)</td><td><code>UC-07</code></td></tr>
<tr><td><code>BR-10</code></td><td>Chặn tài khoản bị khóa</td><td>Tài khoản có <code>isLocked = true</code> bị từ chối đăng nhập và thu hồi quyền gọi mọi API bảo vệ</td><td><code>HTTP 403 Forbidden</code> (<code>ACCOUNT_LOCKED</code>)</td><td><code>UC-02</code>, <code>UC-08</code></td></tr>
</tbody>
</table>

<div class="callout ok"><strong>Giải thích nhanh — Partial Unique Index là gì (dùng ở <code>BR-01</code> và <code>BR-08</code>)?</strong> Hãy tưởng tượng một <strong>chỗ đỗ xe trong bãi</strong>: luật "mỗi ô chỉ chứa tối đa 1 xe" chỉ tính <em>những xe đang đỗ trong ô</em>; một khi xe cũ đã rời bãi (<code>CANCELLED</code>), ô đó trống lại ngay cho xe khác vào. Nếu dùng <em>unique index</em> thông thường trên <code>(doctorId, slotDate, slotTime)</code>, lịch đã hủy vẫn chiếm khóa mãi mãi và không ai đặt lại được khung giờ đó — còn <strong>partial unique index (chỉ mục duy nhất có điều kiện lọc)</strong> chỉ ép tính duy nhất lên tập con bản ghi thỏa điều kiện (<code>status &isin; {PENDING, CONFIRMED}</code>). Khi lịch chuyển sang <code>CANCELLED</code>, bản ghi thoát khỏi bộ lọc nên khung giờ mở lại ngay trong khi lịch sử hủy vẫn được giữ nguyên. <em>Lưu ý khi cài ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>:</em> toán tử <code>$in</code> trong <code>partialFilterExpression</code> cần <strong>MongoDB 6.0 trở lên</strong>; nếu máy chạy bản MongoDB cũ hơn hoặc không chắc phiên bản, hãy kiểm tra phiên bản MongoDB hoặc dùng cách tương đương được hỗ trợ rộng rãi (như thêm trường boolean <code>isActiveSlot: true</code> với điều kiện lọc <code>$eq: true</code>).</div>

<p><strong>Góc kẻ xấu &amp; Tình huống "Nếu… thì sao" (Lạm dụng logic nghiệp vụ — Business Logic Abuse):</strong> Đừng nghĩ <code>BR-03</code>, <code>BR-05</code>, <code>BR-09</code> chỉ là luật cho vui — chúng là lá chắn bảo mật đầu tiên của hệ thống! Điều gì xảy ra nếu SRS của bạn <em>quên viết</em> <code>BR-03</code> (tối đa 3 lịch đang mở)? Một kẻ phá hoại chỉ cần viết vòng lặp gửi 50 request trong 2 giây để đặt kín sạch mọi khung giờ của tất cả bác sĩ trong cả tháng — kiểu tấn công <strong>Denial of Inventory (Chiếm dụng cạn tài nguyên nghiệp vụ)</strong> mà nhìn bề ngoài mọi request đều hợp lệ cú pháp! Còn nếu quên <code>BR-05</code> (kiểm quyền sở hữu)? Kẻ xấu đăng nhập bằng tài khoản Bệnh nhân B, thử lần lượt các mã <code>appointmentId</code> để xem hoặc hủy lịch khám của Bệnh nhân A — lỗ hổng <strong>IDOR / BOLA (Broken Object Level Authorization — Truy cập trái phép đối tượng người khác)</strong> sẽ được lập trình chặn chi tiết ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>. Ghi thẳng các luật này vào bảng <code>BR-xx</code> từ Tuần 2 giúp Dev Backend chắc chắn viết middleware chặn và Tester chắc chắn viết test kiểm chứng (xem thêm kỹ thuật phân vùng giá trị biên ở <a href="/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan">Testing 1.4</a>).</p>

<h3>5. Mô tả màn hình (Screen Specification), bảng Field &amp; Sự kiện — cầu nối sang SDS (CQ6.1–6.2)</h3>
<p>Hai câu hỏi kiến tạo <strong>CQ6.1 và CQ6.2</strong> yêu cầu bạn giải thích rõ <em>dữ liệu, thành phần giao diện (component), sự kiện và luật nghiệp vụ của từng màn hình mình phụ trách</em>. Một bức ảnh wireframe (khung dây giao diện) vẽ trên Figma trông đẹp mắt đến mấy vẫn KHÔNG đủ để trả lời: nhìn ô "Triệu chứng", không ai biết nó có bắt buộc hay không, tối đa bao nhiêu ký tự, có cắt khoảng trắng đầu cuối không, hay bấm nút "Xác nhận" khi server trả <code>409</code> thì màn hình làm gì tiếp.</p>
<p>Cách giải quyết gọn sạch: đi kèm mỗi màn hình quan trọng bằng đúng 2 bảng — <strong>Bảng đặc tả Field (trường dữ liệu)</strong> và <strong>Bảng Sự kiện &amp; Hành động (Events &amp; Actions)</strong>. Xem mẫu hoàn chỉnh cho màn <code>SCR-04 — Xác nhận đặt lịch khám</code> (<code>/book/:doctorId</code>):</p>

<table>
<thead>
<tr><th>Mã trường (Field key)</th><th>Nhãn hiển thị</th><th>Kiểu điều khiển</th><th>Bắt buộc</th><th>Ràng buộc / Luật áp dụng</th><th>Nguồn dữ liệu / Ghi chú FE–BE</th></tr>
</thead>
<tbody>
<tr><td><code>doctorId</code></td><td>Bác sĩ</td><td>Thẻ chỉ đọc (Read-only)</td><td>Có</td><td>ObjectId hợp lệ, bác sĩ <code>isActive = true</code></td><td>Lấy từ tham số URL <code>:doctorId</code> + API chi tiết bác sĩ</td></tr>
<tr><td><code>slotDate</code></td><td>Ngày khám</td><td>Chữ chỉ đọc (<code>YYYY-MM-DD</code>)</td><td>Có</td><td>Ngày hợp lệ, thỏa <code>BR-02</code></td><td>Truyền từ khung giờ đã chọn ở <code>SCR-02</code></td></tr>
<tr><td><code>slotTime</code></td><td>Khung giờ</td><td>Nhãn chỉ đọc (<code>HH:mm</code>)</td><td>Có</td><td>Thuộc ca trực bác sĩ &amp; chưa kín (<code>BR-01</code>, <code>BR-02</code>)</td><td>Truyền từ khung giờ đã chọn ở <code>SCR-02</code></td></tr>
<tr><td><code>patientPhone</code></td><td>Số điện thoại liên hệ</td><td>Ô nhập chữ (Text input)</td><td>Có</td><td>Đúng 10 chữ số, bắt đầu bằng <code>0</code> (<code>BR-04</code>)</td><td>Tự điền từ hồ sơ bệnh nhân; cho phép sửa trước khi gửi</td></tr>
<tr><td><code>symptomNote</code></td><td>Triệu chứng / Lý do khám</td><td>Ô văn bản (Textarea) + bộ đếm ký tự</td><td>Có</td><td>Sau cắt khoảng trắng dài 5–500 ký tự (<code>BR-04</code>)</td><td>Người dùng nhập; hiển thị dạng chữ thuần tránh XSS</td></tr>
</tbody>
</table>

<table>
<thead>
<tr><th>Sự kiện / Nút bấm</th><th>Vai trò được gọi</th><th>Hành động giao diện &amp; API</th><th>Xử lý thành công / Lỗi</th></tr>
</thead>
<tbody>
<tr><td>Tải trang (<code>/book/:doctorId</code>)</td><td><code>Patient</code> (<code>Guest</code> &rarr; <code>/login</code>)</td><td>Tải thông tin bác sĩ &amp; kiểm tra lại khung giờ còn trống</td><td>Nếu bác sĩ ngừng hoạt động hoặc khung giờ vừa mất, hiện cảnh báo + nút về <code>SCR-02</code></td></tr>
<tr><td>Bấm <strong>Xác nhận đặt lịch</strong></td><td><code>Patient</code></td><td>Validate nhanh phía client, đặt <code>isSubmitting = true</code> (khóa nút), gọi <code>POST /api/v1/appointments</code></td><td><code>201</code>: báo thành công &rarr; chuyển <code>SCR-05</code>; <code>409</code>: hiện cảnh báo + tải lại giờ trống; <code>422</code>: hiện lỗi dưới từng ô</td></tr>
<tr><td>Bấm <strong>Chọn giờ khác</strong></td><td><code>Patient</code></td><td>Điều hướng về <code>SCR-02</code> (<code>/doctors/:id</code>)</td><td>Hủy dữ liệu đang gõ dở, không gửi request</td></tr>
</tbody>
</table>

<p>Cái lợi lớn nhất nằm ở Chương 2: khi sang <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2 (SDS &amp; Schema MongoDB)</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3 (Hợp đồng REST API)</a>, chính cột <code>Mã trường (Field key)</code> này sẽ biến thẳng thành tên trường trong body JSON và schema Mongoose — loại bỏ triệt để cảnh Frontend gửi <code>phone</code> còn Backend chờ <code>patientPhone</code>!</p>

<h3>6. Yêu cầu phi chức năng (NFR) kiểm chứng được &amp; Ma trận truy vết (RTM)</h3>
<p><strong>Nguyên tắc vàng khi viết NFR (Non-Functional Requirements — Yêu cầu phi chức năng):</strong> Không bao giờ viết câu nào mà nhóm bạn không tự kiểm được trên máy tính của mình. Rất nhiều nhóm chép bừa từ mạng câu <em>"Hệ thống đạt uptime 99,99% và chịu tải 100.000 người dùng đồng thời"</em>. Tới buổi review, giảng viên chỉ cần hỏi nhẹ: <em>"Em mở log đo 100.000 người dùng đồng thời lên thầy xem nào?"</em> — cả nhóm im bặt! Thay vào đó, hãy viết những <strong>NFR thực tế, có cách nghiệm thu rõ ràng</strong> ngay trên stack MERN của lớp:</p>

<table>
<thead>
<tr><th>Mã</th><th>Nhóm chất lượng</th><th>Yêu cầu kiểm chứng được (ClinicBook G03)</th><th>Cách nhóm tự nghiệm thu</th></tr>
</thead>
<tbody>
<tr><td><code>NFR-01</code></td><td>Bảo mật (Security)</td><td>Mọi mật khẩu được băm bằng <code>bcrypt</code> (cost &ge; 10) trước khi lưu MongoDB; trường <code>passwordHash</code> không bao giờ xuất hiện trong bất kỳ JSON phản hồi nào.</td><td>Mở bản ghi trên MongoDB Compass và kiểm <code>passwordHash === undefined</code> trong test API.</td></tr>
<tr><td><code>NFR-02</code></td><td>Bảo mật (Security)</td><td>Mọi API đọc/ghi dữ liệu riêng tư đều kiểm tra JWT, vai trò (role) và quyền sở hữu ở tầng backend, từ chối bằng <code>401</code> hoặc <code>403</code>.</td><td>Chạy bộ test API tự động cho 3 ca: thiếu token (<code>401</code>), sai role (<code>403</code>), sai chủ sở hữu (<code>403</code>).</td></tr>
<tr><td><code>NFR-03</code></td><td>Toàn vẹn dữ liệu</td><td>Partial unique index trên <code>(doctorId, slotDate, slotTime)</code> với <code>status &isin; {PENDING, CONFIRMED}</code> đảm bảo 2 yêu cầu đặt cùng lúc chỉ tạo đúng 1 lịch.</td><td>Bắn 2 request song song bằng <code>Promise.all</code> trong test tích hợp: kiểm 1 mã <code>201</code> và 1 mã <code>409</code>.</td></tr>
<tr><td><code>NFR-04</code></td><td>Hiệu năng (Performance)</td><td>Mọi API danh sách (bác sĩ, lịch hẹn, hàng đợi ngày) hỗ trợ <code>page</code> &amp; <code>limit</code> với mặc định <code>limit=10</code> và trần cứng <code>limit &le; 50</code>.</td><td>Gọi <code>GET /api/v1/appointments?limit=200</code> và xác nhận server chặn hoặc ép về tối đa 50 bản ghi.</td></tr>
<tr><td><code>NFR-05</code></td><td>Khả dụng (Usability)</td><td>Các màn hình chính (<code>SCR-01..SCR-06</code>) dựng theo lưới co giãn (Bootstrap / React-Bootstrap) không vỡ bố cục và không tràn cuộn ngang ở chiều rộng <code>375px</code> (di động) và <code>1280px</code> (desktop).</td><td>Soi từng màn hình bằng Chrome DevTools Device Toolbar ở <code>375&times;812</code> và <code>1280&times;800</code> trước mỗi buổi On-going.</td></tr>
<tr><td><code>NFR-06</code></td><td>Bảo trì (Maintainability)</td><td>Mọi phản hồi lỗi API theo đúng một khuôn JSON <code>{ success: false, error: { code, message } }</code> và không lộ stack trace khi <code>NODE_ENV=production</code>.</td><td>Kích hoạt lỗi validate (<code>422</code>) và lỗi server giả lập (<code>500</code>) ở chế độ <code>NODE_ENV=production</code> trong test.</td></tr>
</tbody>
</table>

<p><strong>Ma trận truy vết (Requirements Traceability Matrix — RTM):</strong> Đây là bảng duy nhất chứng minh toàn bộ bộ SRS của bạn khớp chặt như bánh răng đồng hồ. Mỗi dòng nối 5 mắt xích: <code>Use Case (UC-xx) &harr; Chức năng (F-xx) &harr; Actor &harr; Luật nghiệp vụ (BR-xx) &harr; Màn hình (SCR-xx)</code> (tới <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a> bạn nối thêm cột <code>Test Case ID</code> và <code>GitLab Issue #</code>). Trong 45 phút bảo vệ, khi giảng viên hỏi bất chợt <em>"Luật chống đặt trùng giờ nằm ở đâu, ảnh hưởng những màn hình nào?"</em>, bạn chỉ thẳng vào dòng <code>UC-03</code> và <code>UC-07</code> &rarr; <code>BR-01</code> &rarr; <code>SCR-02, SCR-04, SCR-05, SCR-07</code>. Ở Mục 10 bạn sẽ sinh tự động chính bảng RTM này bằng Node.js để không bao giờ bị sai lệch khi cập nhật.</p>

<h3>7. 6 lỗi SRS hay bị giảng viên trừ điểm nhất (và cách sửa ngay)</h3>
<p>Trước khi xuất file nộp lên OneDrive, rà toàn bộ tài liệu theo 6 "mỏ trừ điểm" quen mặt dưới đây:</p>

<table>
<thead>
<tr><th>Lỗi hay gặp</th><th>Câu SRS yếu (dễ bị gạch đỏ)</th><th>Câu SRS chuẩn (ăn trọn điểm)</th></tr>
</thead>
<tbody>
<tr><td>1. Từ ngữ mơ hồ</td><td>"Trang đặt lịch phải tải <em>nhanh chóng</em>, giao diện <em>thân thiện</em>, báo lỗi <em>phù hợp</em>, <em>v.v.</em>"</td><td>"Khi khung giờ đã kín, backend trả <code>HTTP 409</code>; UI hiện cảnh báo và tải lại danh sách giờ trống (<code>EF-01</code>, <code>BR-01</code>)."</td></tr>
<tr><td>2. Không kiểm chứng được</td><td>"Bệnh nhân không được hủy lịch quá sát giờ khám."</td><td>"<code>BR-07</code>: Bệnh nhân chỉ tự hủy khi còn &ge; 120 phút trước giờ hẹn; dưới 120 phút trả <code>HTTP 409</code>."</td></tr>
<tr><td>3. Lệch màn hình &harr; UC</td><td><code>UC-03</code> ghi "Bệnh nhân nhập Mã BHYT", nhưng bảng field <code>SCR-04</code> và form React không hề có ô <code>insuranceCode</code>.</td><td>Đồng bộ từng mã field giữa <code>UC-03</code> với <code>SCR-04</code> và chạy script kiểm tự động ở Mục 10.</td></tr>
<tr><td>4. Chỉ có Happy Path</td><td>Đặc tả Use Case chỉ ghi "Bệnh nhân bấm Xác nhận &rarr; Lưu xong", bỏ trắng Luồng phụ và Luồng ngoại lệ.</td><td>Bổ sung đủ nhánh chuyển đăng nhập (<code>AF-01</code>) và cả 4 nhánh lỗi (<code>EF-01..04</code>) kèm mã <code>BR-xx</code> &amp; HTTP.</td></tr>
<tr><td>5. Nhầm SRS sang SDS</td><td>Đưa code <code>mongoose.Schema</code>, tên gói <code>jsonwebtoken</code> hay React <code>useEffect</code> vào bước của Use Case.</td><td>Giữ SRS ở góc nhìn hành vi &amp; luật nghiệp vụ; chuyển kiến trúc, collection, module sang SDS (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>).</td></tr>
<tr><td>6. Quên sửa chữ copy-paste</td><td>Làm đề tài đặt lịch phòng khám nhưng trong SRS vẫn sót chữ "Giỏ hàng", "Địa chỉ giao hàng", "Sản phẩm" từ bài khóa trước.</td><td>Dùng Ctrl+F rà toàn bộ từ khóa lạ miền nghiệp vụ và đối chiếu mọi mã actor/screen với dự án của nhóm.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết SRS một lần ở Tuần 2 rồi "cất tủ" tới cuối kỳ.</strong> Đây là lỗi phổ biến nhất ở WDP301: nhóm nộp bản SRS khá ổn ở On-going Assessment 1, nhưng sang Iteration 2 và 3 lại thêm màn hình, đổi nút bấm, thêm luật nghiệp vụ trong code mà KHÔNG hề cập nhật lại SRS. Tới ngày thuyết trình cuối, hội đồng mở SRS đặt cạnh web demo, thấy hàng loạt nút mới không có trong đặc tả còn vài màn hình cũ trong SRS đã bị xóa — hậu quả là trừ nặng cả điểm tài liệu lẫn thái độ làm việc chuyên nghiệp (CLO4). Hãy coi SRS là <strong>tài liệu sống</strong>: dành cố định 20 phút cuối mỗi iteration để đồng bộ SRS và tăng phiên bản trong Change Log.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Trôi" tên trường (field drift) âm thầm giữa Use Case, Màn hình và Backend.</strong> Lỗi này nảy sinh khi Bạn A viết đặc tả <code>UC-03</code>, Bạn B dựng màn <code>SCR-04</code> bằng React, còn Bạn C viết route Express. Người gọi là <code>note</code> (tùy chọn), người gọi là <code>symptomNote</code> (bắt buộc 5–500 ký tự), người lại thêm ô <code>insuranceCode</code>. Tai nạn chỉ bùng nổ vào đêm trước buổi chấm khi ghép FE với BE! Dùng thống nhất một bộ <code>Field key</code> ngay trong bảng màn hình SRS và chạy script kiểm khớp ở Mục 10 sẽ dập lỗi này từ trước khi gõ dòng code React đầu tiên.</p></div>

<h3>8. Quản lý phiên bản (Version) và Nhật ký thay đổi (Change Log) suốt 4 iteration</h3>
<p>Ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a> bạn đã nắm quy ước đặt tên tệp trên OneDrive dạng <code>[MaNhom]_[TenTaiLieu]_v[Chinh].[Phu]_[YYYYMMDD].[duoi]</code> (ví dụ <code>G03_SRS_v1.0_20261207.docx</code>). Hãy đi kèm tên tệp đó với bảng <strong>Revision History / Change Log (Nhật ký thay đổi)</strong> ngay trang 2 của SRS để giảng viên nhìn thấy quá trình trưởng thành kỷ luật của nhóm:</p>

<ul>
  <li><strong><code>v0.x</code> (Bản nháp nội bộ trước khi chốt):</strong> Các vòng nháp giữa thành viên (<code>v0.1</code> khung đầu, <code>v0.2</code> sau khi các bạn điền đủ bảng Field màn hình).</li>
  <li><strong><code>v1.0</code> (Bản chốt Iteration 1 — nộp On-going Assessment 1):</strong> Khóa phạm vi Iteration 1, bảng Actor, các Use Case cốt lõi (<code>UC-01..05</code>) và <code>BR-01..06</code>.</li>
  <li><strong><code>v1.1</code> (Sửa nhỏ / làm rõ):</strong> Cập nhật theo góp ý sau OA1 (vd chỉnh ngưỡng đặt trước 30 phút của <code>BR-02</code> hay làm rõ câu thông báo lỗi) mà chưa mở rộng phạm vi iteration mới.</li>
  <li><strong><code>v2.0</code> / <code>v3.0</code> / <code>v4.0</code> (Các mốc iteration lớn):</strong> Bổ sung nhóm Use Case Iteration 2 (<code>UC-06..08</code> và <code>BR-07..10</code> cho OA2), hoàn thiện Iteration 3 (OA3), và bản đồng bộ cuối cùng nộp cho Final Presentation.</li>
</ul>

<table>
<thead>
<tr><th>Phiên bản</th><th>Ngày</th><th>Tác giả</th><th>Mục thay đổi</th><th>Tóm tắt &amp; tham chiếu (Q&amp;A / Review)</th></tr>
</thead>
<tbody>
<tr><td><code>v0.1</code></td><td>01/12/2026</td><td>Dev B (BA)</td><td>Mục 1–4</td><td>Bản nháp đầu tiên chuyển từ Bộ Thu Thập Yêu Cầu / Q&amp;A Pack (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a>)</td></tr>
<tr><td><code>v0.2</code></td><td>04/12/2026</td><td>Dev C, Dev D</td><td>Mục 5–7</td><td>Bổ sung Bảng Field <code>SCR-04</code> và Luồng ngoại lệ <code>UC-03</code> (<code>EF-01..04</code>)</td></tr>
<tr><td><code>v1.0</code></td><td>07/12/2026</td><td>Dev A (Leader)</td><td>Toàn bộ</td><td>Bản chốt OA1 (<code>UC-01..05</code>, <code>BR-01..06</code>) sau Q&amp;A giảng viên (<code>QA-02</code>, <code>QA-03</code>); script kiểm RTM đạt 0 lỗi</td></tr>
<tr><td><code>v2.0</code></td><td>21/12/2026</td><td>Dev B, Dev D</td><td>Mục 4–8</td><td>Thêm Use Case Iteration 2 (<code>UC-06..08</code>), luật <code>BR-07..10</code>, cập nhật lại RTM</td></tr>
</tbody>
</table>

<p><strong>Cách làm theo nhóm vs. Tự học một mình (Solo Mode):</strong> Trong nhóm 3–5 sinh viên WDP301 (chẳng hạn nhóm 4 thành viên Dev A–D ở bảng Change Log trên, do giảng viên xếp theo FLM), <em>đừng bao giờ đẩy cả cuốn SRS cho một người viết một mình!</em> Mỗi thành viên phải tự viết Đặc tả Use Case và Bảng Field màn hình cho đúng phần mình sẽ code (như vậy khi bảo vệ ai cũng thuộc lòng CQ2.1 và CQ6.1 của phần mình), còn bạn phụ trách BA/Doc sẽ ghép bản, giữ thống nhất mã <code>BR-xx</code> và nâng số phiên bản trong Change Log. <strong>Nếu bạn đang tự học một mình:</strong> áp dụng mô hình <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai</a> — hôm nay đội mũ BA viết nháp <code>v0.1</code>, để sang hôm sau đội mũ Giảng viên/Reviewer đọc lại bằng cặp mắt khắt khe, rà 6 lỗi mục 7 rồi chốt <code>v1.0</code> trong Change Log.</p>

<h3>9. Sản phẩm nộp được: Mẫu SRS rút gọn điền sẵn (ClinicBook G03) &amp; Checklist chấm điểm</h3>
<p>Chép khung Markdown dưới đây (bản đầy đủ lưu tại <code>chay/wdp301-d1-5-viet-srs/mau-srs-clinicbook-g03.md</code>) vào <code>docs/SRS.md</code> trên GitLab hoặc điền từng mục sang file Word/Google Docs theo đúng mẫu chính thức giảng viên lớp phát trên OneDrive:</p>

<pre><code class="language-text"># Software Requirements Specification (SRS) — ClinicBook (Nhom G03)
&gt; Luu y: Dieu chinh lai thu tu de muc theo dung mau Guides &amp; Templates giang vien lop phat.

## 0. Thong tin tai lieu &amp; Change Log
- Du an: ClinicBook — Dat lich kham phong kham · Nhom: G03 · Mon: WDP301
- Phien ban: v1.0 (Chot Iteration 1) · OneDrive: 01_SRS/G03_SRS_v1.0_20261207.docx
| Phien ban | Ngay       | Tac gia | Muc thay doi | Ly do / Tham chieu |
| v0.1      | 01/12/2026 | Dev B   | Muc 1-4      | Ban nhap dau tu Q&amp;A Pack |
| v1.0      | 07/12/2026 | Dev A   | Toan bo      | Ban chot OA1; khoa QA-02/QA-03; kiem RTM 0 loi |

## 1. Tong quan san pham &amp; Pham vi
- Muc tieu: Thay the so giay/Zalo bang web MERN thong nhat dat lich truc tuyen &amp; dieu phoi quay le tan.
- Trong pham vi (v1.0 — Iteration 1): Bac si &amp; ca truc (UC-05), xem gio trong (UC-01), dang ky/dang nhap (UC-02), dat lich chong trung (UC-03), xem lich cua toi (UC-04).
- Du kien bo sung o v2.0 (Iteration 2): Tu huy truoc 2h (UC-06), hang doi le tan &amp; check-in (UC-07), khoa tai khoan (UC-08), luat BR-07..BR-10.
- Ngoai pham vi (Won&#39;t have): Thanh toan cong ngan hang, kham video tu xa, ho so benh an dien tu chuyen sau.

## 2. Danh sach Actor
- Guest | Patient | Receptionist | Admin (ranh gioi quyen khong chong cheo)

## 3. Dac ta Use Case mau (UC-03 — Dat lich kham)
- Anh xa: F-05, US-01 · Man hinh: SCR-02 -&gt; SCR-04 -&gt; SCR-05 · Luat: BR-01..BR-04
- Du Tien/Hau dieu kien, Luong chinh (7 buoc), AF-01..02, EF-01..04.

## 4. Danh muc Luat nghiep vu (v1.0: BR-01..BR-06)
- BR-01 (Partial unique index chong trung gio) ... BR-06 (Ca truc bac si hop le).
- Ghi chu: BR-07..BR-10 (huy truoc 2h, mo lai gio, may trang thai, chan tai khoan bi khoa) se bo sung o ban v2.0 (Iteration 2).

## 5. Dac ta Man hinh &amp; Field (SCR-04 — /book/:doctorId)
- Cac truong: doctorId, slotDate, slotTime, patientPhone (10 so), symptomNote (5-500 ky tu) + Bang Su kien.

## 6. NFR kiem chung duoc (NFR-01..NFR-06) &amp; Ma tran truy vet (RTM)
- Sinh va kiem tra tu dong bang node 01-danh-so-va-sinh-rtm.mjs va node 02-kiem-truy-vet-srs.mjs.</code></pre>

<div class="callout ok"><strong>Checklist 10 điểm trước khi nộp SRS (giảng viên soi đúng những ý này ở OA1/OA2/OA3 &amp; Final):</strong>
<ol>
  <li>Đúng cấu trúc đề mục theo mẫu chính thức giảng viên lớp phát, có đủ trang bìa + bảng Change Log ghi rõ phiên bản &amp; ngày nộp.</li>
  <li>Phân rạch ròi <strong>Trong phạm vi (In-Scope)</strong> và <strong>Ngoài phạm vi (Out-of-Scope)</strong> để làm lá chắn khi hội đồng hỏi mở rộng.</li>
  <li>Mọi Actor đều là <em>vai trò người dùng</em> (không bỏ sót <code>Guest</code>), không nhầm sang bảng CSDL hay tên sinh viên.</li>
  <li>Use Case Diagram dùng tên dạng <em>Động từ + Danh từ</em>, mũi tên <code>&lt;&lt;include&gt;&gt;</code> và <code>&lt;&lt;extend&gt;&gt;</code> đúng chiều.</li>
  <li>Mọi Use Case cốt lõi có đủ Tiền/Hậu điều kiện, Luồng chính, Luồng phụ và Luồng ngoại lệ gắn mã HTTP/mã lỗi cụ thể.</li>
  <li>Toàn bộ luật nghiệp vụ gom trong bảng <code>BR-xx</code> có ngưỡng đo kiểm chứng được (sạch tính từ mơ hồ).</li>
  <li>Mỗi màn hình chính có Bảng Field (kiểu, bắt buộc, ràng buộc, nguồn) khớp từng tên trường với Use Case liên quan.</li>
  <li>Mọi <code>NFR-xx</code> đều ghi rõ <em>cách nhóm tự kiểm chứng</em> trên hệ thống thật (không bịa % uptime hay tải ảo).</li>
  <li>Ma trận truy vết (RTM) nối kín <code>UC &harr; Feature &harr; BR &harr; Screen</code>, không có mục mồ côi.</li>
  <li>Được cập nhật và nâng số phiên bản cuối mỗi iteration (OA2, OA3, Final) để khớp 100% với bản demo thật.</li>
</ol>
</div>

<h3>10. Script Node tự động đánh số + kiểm truy vết <code>UC &harr; BR &harr; Màn hình</code> (chạy thật + output thật)</h3>
<p>Con người rất dễ nhầm khi đánh số lại hàng chục tham chiếu chéo bằng tay. Thử tưởng tượng sang Iteration 2 nhóm bạn chèn thêm 1 luật nghiệp vụ mới ở giữa bảng: nếu sửa tay trong Word khiến <code>BR-05</code> trượt thành <code>BR-06</code>, sẽ có 3 Use Case và 2 bảng màn hình âm thầm trỏ nhầm luật! Tệ hơn nữa, khi 5 người cùng sửa SRS, tên trường (field) ở đặc tả UC và bảng màn hình rất dễ lệch nhau mà mắt thường đọc lướt không thấy.</p>
<p>Cách làm chuẩn kỹ sư: giữ cấu trúc dữ liệu đặc tả SRS ở một tệp JSON trung tâm (<code>clinic-srs-source.json</code> — bản đầy đủ bên dưới cho phạm vi Iteration 1–2 <code>v2.0</code>) dùng khóa ngữ nghĩa ổn định (như <code>slot-unique</code>, <code>cancel-cutoff-2h</code>), rồi chạy 2 script Node.js siêu gọn (chỉ dùng các module có sẵn <code>node:fs</code>, <code>node:path</code> và <code>node:url</code> trên Node 22 LTS, không cần cài bất kỳ gói npm nào):</p>
<ul>
  <li><strong>Script 1 (<code>01-danh-so-va-sinh-rtm.mjs</code>):</strong> Sắp xếp theo Iteration, tự động đánh số chuẩn <code>UC-01..UC-08</code>, <code>BR-01..BR-10</code>, <code>NFR-01..NFR-06</code> và in sẵn bảng Markdown <strong>Ma trận truy vết (RTM)</strong> để dán thẳng vào SRS.</li>
  <li><strong>Script 2 (<code>02-kiem-truy-vet-srs.mjs</code>):</strong> Tự động quét <strong>6 nhóm lỗi truy vết và từ ngữ mơ hồ mà máy bắt được</strong>: tham chiếu tới <code>actor</code>/<code>BR</code>/<code>SCR</code> không tồn tại (hoặc UC bỏ trống BR/SCR), luật <code>BR</code> mồ côi, màn hình <code>SCR</code> mồ côi, <strong>lệch tên trường (field) giữa UC và bảng field màn hình</strong>, UC thiếu Luồng ngoại lệ, và từ ngữ mơ hồ / NFR thiếu cách kiểm chứng (<code>nhanh chong</code>, <code>than thien</code>, <code>phu hop</code>, <code>v.v.</code>). Lưu ý: các lỗi ngữ nghĩa ở Mục 7 như nhầm SRS sang SDS (#5), sót chữ copy-paste từ đề tài khác (#6) hay kiểm chất lượng Luồng phụ (#4) vẫn phải rà bằng mắt cùng đồng đội.</li>
</ul>

<p>Trước tiên chép nguyên văn tệp nguồn <code>clinic-srs-source.json</code> đầy đủ (11 màn hình, 10 luật nghiệp vụ, 8 Use Case và 6 NFR — khớp 100% tệp <code>chay/wdp301-d1-5-viet-srs/clinic-srs-source.json</code> để bạn chạy được ngay không bị lỗi thiếu mảng):</p>

<pre><code class="language-json">{
  "project": "ClinicBook — Dat lich kham phong kham (Nhom G03)",
  "version": "2.0",
  "actors": ["guest", "patient", "receptionist", "admin"],
  "screens": [
    { "id": "SCR-01", "route": "/", "name": "Trang chu &amp; Danh sach bac si", "fields": ["searchKeyword", "specialtyFilter", "dateFilter"] },
    { "id": "SCR-02", "route": "/doctors/:id", "name": "Chi tiet bac si &amp; Khung gio trong", "fields": ["doctorId", "slotDate", "slotTime"] },
    { "id": "SCR-03", "route": "/login", "name": "Dang nhap &amp; Dang ky", "fields": ["email", "password", "fullName", "phone"] },
    { "id": "SCR-04", "route": "/book/:doctorId", "name": "Xac nhan dat lich kham", "fields": ["doctorId", "slotDate", "slotTime", "patientPhone", "symptomNote"] },
    { "id": "SCR-05", "route": "/my-appointments", "name": "Lich hen cua toi", "fields": ["statusFilter", "page", "limit"] },
    { "id": "SCR-06", "route": "/my-appointments/:id", "name": "Chi tiet &amp; Huy lich hen", "fields": ["appointmentId", "cancelReason"] },
    { "id": "SCR-07", "route": "/staff/queue", "name": "Bang dieu phoi lich hen (Le tan)", "fields": ["queueDate", "doctorFilter", "statusFilter", "walkInPhone", "walkInName"] },
    { "id": "SCR-08", "route": "/staff/appointments/:id", "name": "Xu ly &amp; Check-in lich hen", "fields": ["appointmentId", "nextStatus", "staffNote"] },
    { "id": "SCR-09", "route": "/admin/doctors", "name": "Quan ly bac si &amp; Chuyen khoa", "fields": ["doctorName", "specialtyId", "bio", "isActive"] },
    { "id": "SCR-10", "route": "/admin/schedules", "name": "Cau hinh ca truc &amp; Khung gio", "fields": ["doctorId", "dayOfWeek", "startTime", "endTime", "slotMinutes"] },
    { "id": "SCR-11", "route": "/admin/users", "name": "Quan ly tai khoan &amp; Phan quyen", "fields": ["userId", "role", "isLocked"] }
  ],
  "businessRules": [
    {
      "key": "slot-unique",
      "title": "Chong dat trung khung gio 30 phut",
      "rule": "Moi bac si chi co toi da 1 lich hen o trang thai PENDING hoac CONFIRMED cho cung (doctorId, slotDate, slotTime); vi pham tra HTTP 409 Conflict.",
      "iteration": 1
    },
    {
      "key": "future-cutoff",
      "title": "Chi dat khung gio tuong lai truoc 30 phut",
      "rule": "Khung gio dat phai lon hon thoi diem hien tai it nhat 30 phut; vi pham tra HTTP 422.",
      "iteration": 1
    },
    {
      "key": "max-active-bookings",
      "title": "Gioi han toi da 3 lich hen dang mo moi benh nhan",
      "rule": "Mot benh nhan giu toi da 3 lich o trang thai PENDING hoac CONFIRMED cung luc; vi pham tra HTTP 409.",
      "iteration": 1
    },
    {
      "key": "input-format",
      "title": "Rang buoc dinh dang so dien thoai va ghi chu trieu chung",
      "rule": "patientPhone gom 10 chu so bat dau bang 0; symptomNote tu 5 den 500 ky tu; vi pham tra HTTP 422.",
      "iteration": 1
    },
    {
      "key": "cancel-cutoff-2h",
      "title": "Benh nhan tu huy lich truoc gio kham it nhat 2 gio",
      "rule": "Benh nhan chi duoc tu huy lich khi con &gt;= 120 phut truoc gio kham; duoi 120 phut tra HTTP 409 va huong dan goi le tan.",
      "iteration": 2
    },
    {
      "key": "cancel-reopen-slot",
      "title": "Huy lich hop le tu dong mo lai khung gio",
      "rule": "Khi trang thai chuyen sang CANCELLED, khung gio khong con thuoc partial unique index va duoc mo lai ngay lap tuc.",
      "iteration": 2
    },
    {
      "key": "status-lifecycle",
      "title": "Vong doi chuyen trang thai lich hen hop le",
      "rule": "Chi cho phep PENDING-&gt;CONFIRMED/CANCELLED, CONFIRMED-&gt;CHECKED_IN/CANCELLED, CHECKED_IN-&gt;COMPLETED; cam chuyen nguoc tu CANCELLED (HTTP 409).",
      "iteration": 2
    },
    {
      "key": "ownership-idor",
      "title": "Kiem tra quyen so huu ban ghi chong IDOR",
      "rule": "Patient chi doc hoac huy lich co patientId trung voi req.user.id; khac chu so huu tra HTTP 403 Forbidden.",
      "iteration": 1
    },
    {
      "key": "shift-valid-interval",
      "title": "Ca truc bac si hop le va khong chong lan",
      "rule": "startTime &lt; endTime, do dai chia het cho 30 phut va khong giao voi ca truc khac cung bac si trong cung ngay (HTTP 422/409).",
      "iteration": 1
    },
    {
      "key": "locked-account",
      "title": "Tai khoan bi khoa khong the dang nhap hoac thao tac",
      "rule": "Tai khoan co isLocked = true bi tu choi dang nhap va thu hoi truy cap API voi HTTP 403 Forbidden.",
      "iteration": 2
    }
  ],
  "useCases": [
    {
      "key": "browse-doctors",
      "name": "Xem danh sach &amp; loc bac si theo chuyen khoa",
      "featureIds": ["F-01", "F-02", "F-08"],
      "actors": ["guest", "patient"],
      "screenIds": ["SCR-01", "SCR-02"],
      "ruleKeys": ["future-cutoff"],
      "requiredFields": ["specialtyFilter", "slotDate"],
      "exceptionFlows": ["EF-01: Khong tim thay bac si khop dieu kien loc -&gt; hien thi trang thai rong va nut dat lai bo loc."],
      "iteration": 1
    },
    {
      "key": "register-login",
      "name": "Dang ky tai khoan benh nhan &amp; Dang nhap",
      "featureIds": ["F-03", "F-04"],
      "actors": ["guest"],
      "screenIds": ["SCR-03"],
      "ruleKeys": ["locked-account"],
      "requiredFields": ["email", "password", "fullName", "phone"],
      "exceptionFlows": [
        "EF-01: Email da ton tai khi dang ky -&gt; tra HTTP 409 Conflict.",
        "EF-02: Tai khoan bi khoa (BR-10) -&gt; tra HTTP 403 Forbidden."
      ],
      "iteration": 1
    },
    {
      "key": "book-appointment",
      "name": "Dat lich kham chong trung khung gio (Vien ngoc)",
      "featureIds": ["F-05"],
      "actors": ["patient"],
      "screenIds": ["SCR-02", "SCR-04", "SCR-05"],
      "ruleKeys": ["slot-unique", "future-cutoff", "max-active-bookings", "input-format"],
      "requiredFields": ["doctorId", "slotDate", "slotTime", "patientPhone", "symptomNote"],
      "exceptionFlows": [
        "EF-01: Khung gio vua duoc benh nhan khac dat -&gt; tra HTTP 409 Conflict va goi y khung gio gan nhat.",
        "EF-02: Khung gio qua sat (&lt; 30 phut) -&gt; tra HTTP 422 Unprocessable Content.",
        "EF-03: Vuot qua 3 lich dang mo -&gt; tra HTTP 409 Conflict.",
        "EF-04: So dien thoai hoac ghi chu sai dinh dang -&gt; tra HTTP 422 Unprocessable Content."
      ],
      "iteration": 1
    },
    {
      "key": "view-my-appointments",
      "name": "Xem lich hen cua toi va trang thai hien tai",
      "featureIds": ["F-06"],
      "actors": ["patient"],
      "screenIds": ["SCR-05"],
      "ruleKeys": ["ownership-idor"],
      "requiredFields": ["statusFilter", "page", "limit"],
      "exceptionFlows": ["EF-01: Token het han hoac khong hop le -&gt; tra HTTP 401 va chuyen ve /login."],
      "iteration": 1
    },
    {
      "key": "cancel-appointment",
      "name": "Huy lich hen cua chinh minh truoc 2 gio",
      "featureIds": ["F-07"],
      "actors": ["patient"],
      "screenIds": ["SCR-06"],
      "ruleKeys": ["cancel-cutoff-2h", "cancel-reopen-slot", "ownership-idor"],
      "requiredFields": ["appointmentId", "cancelReason"],
      "exceptionFlows": [
        "EF-01: Con duoi 2 gio truoc gio kham -&gt; tra HTTP 409 Conflict va hien thi so hotline le tan.",
        "EF-02: Benh nhan gui ID lich cua nguoi khac -&gt; tra HTTP 403 Forbidden."
      ],
      "iteration": 2
    },
    {
      "key": "manage-daily-queue",
      "name": "Dieu phoi hang doi, xac nhan, check-in va tao lich tai quay",
      "featureIds": ["F-09", "F-10", "F-11"],
      "actors": ["receptionist"],
      "screenIds": ["SCR-07", "SCR-08"],
      "ruleKeys": ["slot-unique", "status-lifecycle", "cancel-reopen-slot"],
      "requiredFields": ["queueDate", "appointmentId", "nextStatus", "walkInPhone"],
      "exceptionFlows": [
        "EF-01: Chuyen trang thai sai vong doi (vd CANCELLED -&gt; CHECKED_IN) -&gt; tra HTTP 409 Conflict.",
        "EF-02: Tao lich tai quay trung khung gio da co nguoi dat -&gt; tra HTTP 409 Conflict."
      ],
      "iteration": 2
    },
    {
      "key": "manage-doctors-shifts",
      "name": "Quan ly ho so bac si va cau hinh ca truc tuan",
      "featureIds": ["F-12", "F-13"],
      "actors": ["admin"],
      "screenIds": ["SCR-09", "SCR-10"],
      "ruleKeys": ["shift-valid-interval"],
      "requiredFields": ["doctorName", "specialtyId", "dayOfWeek", "startTime", "endTime", "slotMinutes"],
      "exceptionFlows": [
        "EF-01: endTime &lt;= startTime hoac khong chia het cho 30 phut -&gt; tra HTTP 422.",
        "EF-02: Ca truc chong lan voi ca da ton tai -&gt; tra HTTP 409."
      ],
      "iteration": 1
    },
    {
      "key": "manage-accounts",
      "name": "Quan ly tai khoan nhan vien va khoa/mo tai khoan",
      "featureIds": ["F-14"],
      "actors": ["admin"],
      "screenIds": ["SCR-11"],
      "ruleKeys": ["locked-account"],
      "requiredFields": ["userId", "role", "isLocked"],
      "exceptionFlows": [
        "EF-01: Admin co tinh tu khoa tai khoan cua chinh minh -&gt; tra HTTP 400 Bad Request."
      ],
      "iteration": 2
    }
  ],
  "nfrs": [
    {
      "key": "password-bcrypt",
      "category": "Security",
      "requirement": "Moi mat khau nguoi dung duoc bam bang bcrypt (cost &gt;= 10) truoc khi luu MongoDB va khong bao gio tra passwordHash trong JSON API.",
      "verification": "Kiem tra ban ghi trong MongoDB Compass va chay test API POST /auth/register, GET /users/me."
    },
    {
      "key": "server-side-rbac",
      "category": "Security",
      "requirement": "Moi endpoint ghi/doc du lieu rieng tu kiem tra JWT, vai tro (role) va quyen so huu ban ghi o tang backend; tu choi voi HTTP 401 hoac 403.",
      "verification": "Chay bo test API tu dong cho 3 tinh huong: khong token (401), sai role (403), sai patientId (403)."
    },
    {
      "key": "double-booking-integrity",
      "category": "Data Integrity",
      "requirement": "Partial unique index tren (doctorId, slotDate, slotTime) voi dieu kien status in [PENDING, CONFIRMED] dam bao 2 request dat cung luc chi tao dung 1 lich.",
      "verification": "Gui 2 request song song qua Promise.all trong test tich hop: 1 request tra 201, 1 request tra 409."
    },
    {
      "key": "list-pagination",
      "category": "Performance",
      "requirement": "Moi API danh sach (bac si, lich hen, hang doi) ho tro page &amp; limit voi mac dinh limit=10 va gioi han toi da limit&lt;=50.",
      "verification": "Goi GET /api/v1/appointments?limit=200 va xac nhan server chan hoac ep ve toi da 50 ban ghi."
    },
    {
      "key": "responsive-layout",
      "category": "Usability",
      "requirement": "Cac man hinh chinh (SCR-01..SCR-06) hien thi khong vo layout va khong thanh cuon ngang o do rong 375px (di dong) va 1280px (desktop).",
      "verification": "Kiem tra bang Chrome DevTools Device Toolbar tai 375x812 va 1280x800 truoc moi lan On-going."
    },
    {
      "key": "safe-error-payload",
      "category": "Maintainability",
      "requirement": "Moi phan hoi loi API theo dung 1 khuon JSON { success: false, error: { code, message } } va khong lo stack trace o moi truong production.",
      "verification": "Kich hoat loi validation (422) va loi server gia lap (500) voi NODE_ENV=production trong test."
    }
  ]
}</code></pre>

<p>Tiếp theo là module dùng chung <code>srs-numbering.mjs</code> và Script 1 (<code>01-danh-so-va-sinh-rtm.mjs</code>) tự động đánh số và sinh bảng RTM:</p>

<pre><code class="language-javascript"><span class="tok-comment">// srs-numbering.mjs — Tu dong danh so UC-xx, BR-xx, NFR-xx on dinh theo thu tu Iteration</span>
export function pad2(n) {
  return String(n).padStart(2, &#39;0&#39;);
}

export function numberSrs(raw) {
  const sortedRules = [...raw.businessRules].sort((a, b) =&gt; a.iteration - b.iteration);
  const brIdByKey = new Map();
  const businessRules = sortedRules.map((rule, idx) =&gt; {
    const id = &#96;BR-&#36;{pad2(idx + 1)}&#96;;
    brIdByKey.set(rule.key, id);
    return { ...rule, id };
  });

  const sortedUcs = [...raw.useCases].sort((a, b) =&gt; a.iteration - b.iteration);
  const useCases = sortedUcs.map((uc, idx) =&gt; ({
    ...uc,
    id: &#96;UC-&#36;{pad2(idx + 1)}&#96;,
    ruleIds: uc.ruleKeys.map((k) =&gt; brIdByKey.get(k) ?? &#96;MISSING:&#36;{k}&#96;),
  }));

  const nfrs = raw.nfrs.map((item, idx) =&gt; ({
    ...item,
    id: &#96;NFR-&#36;{pad2(idx + 1)}&#96;,
  }));

  return {
    project: raw.project,
    version: raw.version,
    actors: raw.actors,
    screens: raw.screens,
    businessRules,
    useCases,
    nfrs,
    brIdByKey,
  };
}

<span class="tok-comment">// 01-danh-so-va-sinh-rtm.mjs — In danh muc BR/NFR da danh so + bang RTM dang Markdown</span>
import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;
import { numberSrs } from &#39;./srs-numbering.mjs&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raw = JSON.parse(
  fs.readFileSync(path.join(__dirname, &#39;clinic-srs-source.json&#39;), &#39;utf8&#39;)
);

const srs = numberSrs(raw);

console.log(&#96;=== DANH SO TU DONG SRS: &#36;{srs.project} (v&#36;{srs.version}) ===&#96;);
console.log(&#39;&#92;n1. DANH MUC LUAT NGHIEP VU (BR-xx):&#39;);
for (const br of srs.businessRules) {
  console.log(&#96;  &#36;{br.id} [Iter &#36;{br.iteration}] (&#36;{br.key}): &#36;{br.title}&#96;);
}

console.log(&#39;&#92;n2. DANH MUC YEU CAU PHI CHUC NANG (NFR-xx):&#39;);
for (const nfr of srs.nfrs) {
  console.log(&#96;  &#36;{nfr.id} [&#36;{nfr.category}]: &#36;{nfr.key}&#96;);
}

console.log(&#39;&#92;n3. MA TRAN TRUY VET TU DONG (RTM: UC &lt;-&gt; Feature &lt;-&gt; BR &lt;-&gt; Screen):&#39;);
console.log(&#39;| UC | Iter | Features | Actors | Business Rules | Screens |&#39;);
console.log(&#39;|---|---|---|---|---|---|&#39;);
for (const uc of srs.useCases) {
  console.log(
    &#96;| &#36;{uc.id} | Iter &#36;{uc.iteration} | &#36;{uc.featureIds.join(&#39;, &#39;)} | &#36;{uc.actors.join(&#39;, &#39;)} | &#36;{uc.ruleIds.join(&#39;, &#39;)} | &#36;{uc.screenIds.join(&#39;, &#39;)} |&#96;
  );
}

console.log(
  &#96;&#92;nTong ket danh so: &#36;{srs.useCases.length} UC, &#36;{srs.businessRules.length} BR, &#36;{srs.screens.length} Screen, &#36;{srs.nfrs.length} NFR.&#96;
);</code></pre>

<p>Output chạy thật từ lệnh <code>node chay/wdp301-d1-5-viet-srs/01-danh-so-va-sinh-rtm.mjs</code>:</p>

<div class="out">=== DANH SO TU DONG SRS: ClinicBook — Dat lich kham phong kham (Nhom G03) (v2.0) ===

1. DANH MUC LUAT NGHIEP VU (BR-xx):
  BR-01 [Iter 1] (slot-unique): Chong dat trung khung gio 30 phut
  BR-02 [Iter 1] (future-cutoff): Chi dat khung gio tuong lai truoc 30 phut
  BR-03 [Iter 1] (max-active-bookings): Gioi han toi da 3 lich hen dang mo moi benh nhan
  BR-04 [Iter 1] (input-format): Rang buoc dinh dang so dien thoai va ghi chu trieu chung
  BR-05 [Iter 1] (ownership-idor): Kiem tra quyen so huu ban ghi chong IDOR
  BR-06 [Iter 1] (shift-valid-interval): Ca truc bac si hop le va khong chong lan
  BR-07 [Iter 2] (cancel-cutoff-2h): Benh nhan tu huy lich truoc gio kham it nhat 2 gio
  BR-08 [Iter 2] (cancel-reopen-slot): Huy lich hop le tu dong mo lai khung gio
  BR-09 [Iter 2] (status-lifecycle): Vong doi chuyen trang thai lich hen hop le
  BR-10 [Iter 2] (locked-account): Tai khoan bi khoa khong the dang nhap hoac thao tac

2. DANH MUC YEU CAU PHI CHUC NANG (NFR-xx):
  NFR-01 [Security]: password-bcrypt
  NFR-02 [Security]: server-side-rbac
  NFR-03 [Data Integrity]: double-booking-integrity
  NFR-04 [Performance]: list-pagination
  NFR-05 [Usability]: responsive-layout
  NFR-06 [Maintainability]: safe-error-payload

3. MA TRAN TRUY VET TU DONG (RTM: UC &lt;-&gt; Feature &lt;-&gt; BR &lt;-&gt; Screen):
| UC | Iter | Features | Actors | Business Rules | Screens |
|---|---|---|---|---|---|
| UC-01 | Iter 1 | F-01, F-02, F-08 | guest, patient | BR-02 | SCR-01, SCR-02 |
| UC-02 | Iter 1 | F-03, F-04 | guest | BR-10 | SCR-03 |
| UC-03 | Iter 1 | F-05 | patient | BR-01, BR-02, BR-03, BR-04 | SCR-02, SCR-04, SCR-05 |
| UC-04 | Iter 1 | F-06 | patient | BR-05 | SCR-05 |
| UC-05 | Iter 1 | F-12, F-13 | admin | BR-06 | SCR-09, SCR-10 |
| UC-06 | Iter 2 | F-07 | patient | BR-07, BR-08, BR-05 | SCR-06 |
| UC-07 | Iter 2 | F-09, F-10, F-11 | receptionist | BR-01, BR-09, BR-08 | SCR-07, SCR-08 |
| UC-08 | Iter 2 | F-14 | admin | BR-10 | SCR-11 |

Tong ket danh so: 8 UC, 10 BR, 11 Screen, 6 NFR.</div>

<p>Giờ chạy tiếp Script 2 (<code>02-kiem-truy-vet-srs.mjs</code>). Script kiểm tra bản SRS chuẩn của ClinicBook G03 trước, rồi cố tình cấy các lỗi sinh viên hay mắc (thêm field <code>insuranceCode</code> không có trên <code>SCR-04</code>, trỏ tới mã luật ảo <code>discount-vip-code</code>, xóa Luồng ngoại lệ, tạo luật và màn hình mồ côi <code>SCR-12</code>, viết NFR mơ hồ) để bạn thấy máy bắt trọn từng lỗi ra sao:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-kiem-truy-vet-srs.mjs — Kiem truy vet UC &lt;-&gt; BR &lt;-&gt; Screen, lech field, ngoai le &amp; tu mo ho</span>
import fs from &#39;node:fs&#39;;
import path from &#39;node:path&#39;;
import { fileURLToPath } from &#39;node:url&#39;;
import { numberSrs } from &#39;./srs-numbering.mjs&#39;;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raw = JSON.parse(
  fs.readFileSync(path.join(__dirname, &#39;clinic-srs-source.json&#39;), &#39;utf8&#39;)
);

const VAGUE_TERMS = [
  &#39;nhanh chong&#39;,
  &#39;than thien&#39;,
  &#39;dep mat&#39;,
  &#39;phu hop&#39;,
  &#39;v.v.&#39;,
  &#39;fast&#39;,
  &#39;user-friendly&#39;,
  &#39;appropriate&#39;,
  &#39;etc.&#39;,
];

function findVagueTerms(text) {
  const lower = String(text ?? &#39;&#39;).toLowerCase();
  return VAGUE_TERMS.filter((term) =&gt; lower.includes(term));
}

function auditSrs(rawSpec) {
  const srs = numberSrs(rawSpec);
  const errors = [];
  const actorSet = new Set(srs.actors);
  const screenMap = new Map(srs.screens.map((s) =&gt; [s.id, s]));
  const usedRuleKeys = new Set();
  const usedScreenIds = new Set();

  <span class="tok-comment">// 1. Kiem tung Use Case: actor, BR, screen, lech field, exception flow, tu mo ho</span>
  for (const uc of srs.useCases) {
    for (const actor of uc.actors) {
      if (!actorSet.has(actor)) {
        errors.push(&#96;[&#36;{uc.id}] Tro toi actor khong khai bao "&#36;{actor}"&#96;);
      }
    }

    if (!uc.ruleKeys || uc.ruleKeys.length === 0) {
      errors.push(&#96;[&#36;{uc.id}] Khong gan bat ky luat nghiep vu BR-xx nao&#96;);
    } else {
      for (const rk of uc.ruleKeys) {
        if (!srs.brIdByKey.has(rk)) {
          errors.push(&#96;[&#36;{uc.id}] Tham chieu luat nghiep vu khong ton tai "&#36;{rk}"&#96;);
        } else {
          usedRuleKeys.add(rk);
        }
      }
    }

    const availableFields = new Set();
    if (!uc.screenIds || uc.screenIds.length === 0) {
      errors.push(&#96;[&#36;{uc.id}] Khong gan man hinh SCR-xx nao&#96;);
    } else {
      for (const sid of uc.screenIds) {
        const scr = screenMap.get(sid);
        if (!scr) {
          errors.push(&#96;[&#36;{uc.id}] Tro toi man hinh khong ton tai "&#36;{sid}"&#96;);
        } else {
          usedScreenIds.add(sid);
          for (const f of scr.fields) availableFields.add(f);
        }
      }
    }

    <span class="tok-comment">// Kiem lech field giua dac ta UC va bang field cua cac man hinh lien quan</span>
    for (const field of uc.requiredFields ?? []) {
      if (!availableFields.has(field)) {
        errors.push(
          &#96;[&#36;{uc.id} &lt;-&gt; &#36;{uc.screenIds.join(&#39;/&#39;)}] Lech field: UC yeu cau "&#36;{field}" nhung khong co tren bang field man hinh&#96;
        );
      }
    }

    if (!uc.exceptionFlows || uc.exceptionFlows.length === 0) {
      errors.push(&#96;[&#36;{uc.id}] Thieu luong ngoai le (Exception Flow)&#96;);
    }

    const vagueInUc = findVagueTerms(uc.name + &#39; &#39; + (uc.exceptionFlows ?? []).join(&#39; &#39;));
    if (vagueInUc.length &gt; 0) {
      errors.push(&#96;[&#36;{uc.id}] Chua tu ngu mo ho khong kiem chung duoc: &#36;{vagueInUc.join(&#39;, &#39;)}&#96;);
    }
  }

  <span class="tok-comment">// 2. Kiem BR mo coi va tu mo ho trong BR</span>
  for (const br of srs.businessRules) {
    if (!usedRuleKeys.has(br.key)) {
      errors.push(&#96;[&#36;{br.id}] Luat nghiep vu mo coi (&#36;{br.key}): khong duoc gan vao Use Case nao&#96;);
    }
    const vague = findVagueTerms(br.rule);
    if (vague.length &gt; 0) {
      errors.push(&#96;[&#36;{br.id}] Noi dung luat chua tu ngu mo ho: &#36;{vague.join(&#39;, &#39;)}&#96;);
    }
  }

  <span class="tok-comment">// 3. Kiem man hinh mo coi (khong co UC nao di qua)</span>
  for (const scr of srs.screens) {
    if (!usedScreenIds.has(scr.id)) {
      errors.push(&#96;[&#36;{scr.id}] Man hinh mo coi ("&#36;{scr.name}"): khong thuoc Use Case nao&#96;);
    }
  }

  <span class="tok-comment">// 4. Kiem NFR co tieu chi kiem chung va khong mo ho</span>
  for (const nfr of srs.nfrs) {
    if (!nfr.verification || nfr.verification.trim().length &lt; 15) {
      errors.push(&#96;[&#36;{nfr.id}] Thieu cach kiem chung cu the cho yeu cau phi chuc nang&#96;);
    }
    const vague = findVagueTerms(nfr.requirement);
    if (vague.length &gt; 0) {
      errors.push(&#96;[&#36;{nfr.id}] Yeu cau phi chuc nang mo ho: &#36;{vague.join(&#39;, &#39;)}&#96;);
    }
  }

  return errors;
}

console.log(&#39;=== 1. KIEM TRA SRS CHUAN CLINICBOOK G03 ===&#39;);
const cleanErrors = auditSrs(raw);
console.log(
  &#96;Ket qua: &#36;{cleanErrors.length === 0 ? &#39;DAT (0 loi truy vet, 0 lech field, 0 tu mo ho)&#39; : cleanErrors.length + &#39; loi&#39;}&#96;
);

<span class="tok-comment">// Mo phong 1 ban SRS sinh vien hay bi tru diem (6 nhom loi may bat duoc)</span>
const buggy = structuredClone(raw);
buggy.useCases[2].requiredFields.push(&#39;insuranceCode&#39;); <span class="tok-comment">// UC dat lich doi ma BHYT nhung SCR-04 khong co</span>
buggy.useCases[2].ruleKeys.push(&#39;discount-vip-code&#39;); <span class="tok-comment">// tro toi BR khong ton tai</span>
buggy.useCases[3].exceptionFlows = []; <span class="tok-comment">// quen viet luong ngoai le</span>
buggy.businessRules.push({
  key: &#39;orphan-sms-rule&#39;,
  title: &#39;Gui SMS nhac lich&#39;,
  rule: &#39;He thong gui SMS nhac lich mot cach phu hop truoc gio kham.&#39;,
  iteration: 2,
});
buggy.screens.push({
  id: &#39;SCR-12&#39;,
  route: &#39;/promo&#39;,
  name: &#39;Trang khuyen mai&#39;,
  fields: [&#39;bannerId&#39;],
});
buggy.nfrs.push({
  key: &#39;vague-speed&#39;,
  category: "Performance",
  requirement: &#39;He thong phai phan hoi nhanh chong va giao dien than thien.&#39;,
  verification: &#39;Tu xem&#39;,
});

console.log(&#39;&#92;n=== 2. THU BAT LOI TREN SRS MO PHONG NHOM CHUA SOAT ===&#39;);
const buggyErrors = auditSrs(buggy);
console.log(&#96;Phat hien &#36;{buggyErrors.length} loi:&#96;);
for (const err of buggyErrors) {
  console.log(&#96;  [FAIL] &#36;{err}&#96;);
}</code></pre>

<p>Output chạy thật từ lệnh <code>node chay/wdp301-d1-5-viet-srs/02-kiem-truy-vet-srs.mjs</code>:</p>

<div class="out">=== 1. KIEM TRA SRS CHUAN CLINICBOOK G03 ===
Ket qua: DAT (0 loi truy vet, 0 lech field, 0 tu mo ho)

=== 2. THU BAT LOI TREN SRS MO PHONG NHOM CHUA SOAT ===
Phat hien 8 loi:
  [FAIL] [UC-03] Tham chieu luat nghiep vu khong ton tai "discount-vip-code"
  [FAIL] [UC-03 &lt;-&gt; SCR-02/SCR-04/SCR-05] Lech field: UC yeu cau "insuranceCode" nhung khong co tren bang field man hinh
  [FAIL] [UC-04] Thieu luong ngoai le (Exception Flow)
  [FAIL] [BR-11] Luat nghiep vu mo coi (orphan-sms-rule): khong duoc gan vao Use Case nao
  [FAIL] [BR-11] Noi dung luat chua tu ngu mo ho: phu hop
  [FAIL] [SCR-12] Man hinh mo coi ("Trang khuyen mai"): khong thuoc Use Case nao
  [FAIL] [NFR-07] Thieu cach kiem chung cu the cho yeu cau phi chuc nang
  [FAIL] [NFR-07] Yeu cau phi chuc nang mo ho: nhanh chong, than thien</div>

<p>Để tự chạy trên máy bạn (Node 22 LTS), chỉ cần đặt 4 tệp <code>clinic-srs-source.json</code>, <code>srs-numbering.mjs</code>, <code>01-danh-so-va-sinh-rtm.mjs</code> và <code>02-kiem-truy-vet-srs.mjs</code> trong cùng một thư mục rồi gõ:</p>

<pre><code class="language-bash">node 01-danh-so-va-sinh-rtm.mjs
node 02-kiem-truy-vet-srs.mjs</code></pre>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Chuẩn bị sẵn câu trả lời cho 4 câu hỏi kinh điển trong các buổi On-going Assessment (45 phút/nhóm) và Thuyết trình cuối — bám sát bộ câu hỏi kiến tạo FLM <strong>CQ2.1</strong>, <strong>CQ2.2</strong> và <strong>CQ6.1–6.2</strong>:</p>
<ol>
  <li><strong>Câu 1 (CQ6.1–6.2): "Em mở phần SRS cho màn hình em tự code. Màn hình đó nhận những trường gì, nhập sai thì sao, và tuân theo Luật nghiệp vụ nào?"</strong>
    <ul>
      <li><em>Trả lời tốt:</em> "Em phụ trách màn <code>SCR-04</code> (<code>/book/:doctorId</code>) phục vụ <code>UC-03</code>. Form nhận <code>patientPhone</code> (10 số bắt đầu bằng <code>0</code>) và <code>symptomNote</code> (5–500 ký tự) theo <code>BR-04</code>, kiểm mốc đặt trước 30 phút theo <code>BR-02</code>, giới hạn tối đa 3 lịch đang mở theo <code>BR-03</code>, và khóa trùng giờ bằng partial unique index theo <code>BR-01</code>. Sai định dạng server trả <code>422</code> hiện lỗi dưới từng ô; trùng lịch trả <code>409</code> và tự tải lại danh sách khung giờ trống."</li>
      <li><em>Trả lời kém:</em> "Màn em có ô nhập số điện thoại với ghi chú ạ. Nhập sai thì frontend hiện thông báo lỗi."</li>
      <li><em>Vì sao ăn điểm:</em> Giảng viên kiểm ngay bạn có thực sự phân tích yêu cầu cho phần mình làm (CLO1) hay chỉ chép form mẫu mà không nắm luật nghiệp vụ.</li>
    </ul>
  </li>
  <li><strong>Câu 2: "SRS khác gì SDS? Vì sao môn này bắt nộp cả hai?"</strong>
    <ul>
      <li><em>Trả lời tốt:</em> "SRS đặc tả <strong>hệ thống làm cái gì (WHAT)</strong> ở góc nhìn người dùng và khách hàng — gồm actor, use case, luật <code>BR-xx</code>, bảng field màn hình và NFR đo được — để giảng viên chốt phạm vi mà không cần đọc code. Còn SDS (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>) thiết kế <strong>hệ thống xây thế nào (HOW)</strong> — kiến trúc phân lớp MVC, collection MongoDB, index và hợp đồng API."</li>
      <li><em>Trả lời kém:</em> "SRS viết tuần 2 còn SDS viết tuần 3 ạ; SDS thì dài hơn."</li>
      <li><em>Vì sao ăn điểm:</em> Tách rạch ròi bài toán nghiệp vụ khỏi giải pháp kỹ thuật chứng tỏ tư duy kỹ sư phần mềm bài bản (CLO1 &amp; CLO2).</li>
    </ul>
  </li>
  <li><strong>Câu 3: "Trên màn hình Lễ tân lúc demo thầy thấy có nút Đổi lịch, nhưng trong SRS v1.0 không có. Tại sao?"</strong>
    <ul>
      <li><em>Trả lời tốt:</em> "Tính năng đổi lịch tại quầy được nhóm bổ sung ở Iteration 2 sau góp ý OA1 ạ. Nhóm đã cập nhật vào bản <code>SRS v2.0</code> (hoặc <code>v2.1</code>): mở rộng <code>UC-07</code> bổ sung bước Đổi lịch, thêm luật <code>BR-11</code> (hoặc cập nhật luật chuyển trạng thái <code>BR-09</code>) quy định điều kiện đổi lịch hợp lệ, ghi rõ lý do trong bảng Change Log trang 2 và đồng bộ lại bảng RTM."</li>
      <li><em>Trả lời kém:</em> "Dạ tối qua bạn em mới code thêm cho đẹp nên chưa kịp sửa file Word ạ."</li>
      <li><em>Vì sao ăn điểm:</em> Tài liệu lệch code bị trừ thẳng điểm quy trình làm việc nhóm (CLO4) vì cho thấy nhóm làm tự phát, không kiểm soát phạm vi và kiểm thử.</li>
    </ul>
  </li>
  <li><strong>Câu 4: "Làm sao nhóm chứng minh bộ SRS không có luật mồ côi hay lệch tên trường giữa Use Case với Màn hình?"</strong>
    <ul>
      <li><em>Trả lời tốt:</em> "Nhóm lập Ma trận truy vết RTM nối <code>UC &harr; Feature &harr; BR &harr; Screen</code> và chạy script kiểm tự động bằng Node.js trước mỗi kỳ nộp On-going để đảm bảo 0 liên kết gãy, 0 lệch field giữa đặc tả UC với bảng màn hình và không sót từ ngữ mơ hồ."</li>
      <li><em>Trả lời kém:</em> "Tối hôm trước trưởng nhóm em ngồi đọc lướt lại cả file Word 30 trang rồi ạ."</li>
      <li><em>Vì sao ăn điểm:</em> Tự động hóa khâu soát lỗi cho thấy tư duy kỹ thuật chuyên nghiệp thay vì rà thủ công dễ sót.</li>
    </ul>
  </li>
</ol>

<div class="callout warn"><strong>Câu hỏi trắc nghiệm tình huống:</strong> Sang Iteration 2, giảng viên yêu cầu đổi mốc tự hủy lịch của ClinicBook từ 2 giờ thành 4 giờ trước giờ khám. Trình tự xử lý nào là <em>chuyên nghiệp nhất</em>?
<ul>
  <li>A. Chỉ sửa câu lệnh <code>if</code> trong code backend — SRS đã nộp ở OA1 rồi không cần đụng vào.</li>
  <li>B. Sửa <code>BR-07</code> trong SRS, tra bảng RTM để cập nhật <code>UC-06</code>, thông báo màn <code>SCR-06</code> và Test Case liên quan, tăng phiên bản + ghi Change Log, rồi sửa code &amp; test.</li>
  <li>C. Xóa luôn mốc giờ ở <code>BR-07</code>, sửa thành "hủy trước thời gian phù hợp" để sau này đỡ phải sửa SRS.</li>
  <li>D. Tạo file Word mới tên <code>SRS_final_v2_CHOT_CUOI.docx</code> không cần ghi Change Log.</li>
</ul>
<p><strong>Đáp án: B.</strong> Sửa đúng một nguồn sự thật (<code>BR-07</code>), truy vết ảnh hưởng qua RTM, ghi Change Log rồi đồng bộ code &amp; test giúp SRS, UI, API và bộ kiểm thử khớp 100%. Phương án A làm tài liệu lệch code; C tạo câu chữ mơ hồ không test được; D phá hỏng quản lý phiên bản.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Khi đi OJT ở FPT Software hoặc gia nhập công ty sản phẩm, bạn sẽ ít gặp nguyên xi mẫu Word ở trường — nhưng <strong>100% tư duy bạn vừa học</strong> xuất hiện hằng ngày dưới hai hình thức thực chiến:</p>
<ul>
  <li><strong>Dự án gia công phần mềm (Outsourcing — vd khách hàng Nhật / doanh nghiệp lớn tại FPT Software):</strong> Tài liệu đặc tả thường ở dạng bảng Excel <strong>Basic Design (BD — Thiết kế cơ bản) / Detail Design (DD — Thiết kế chi tiết)</strong> đi kèm <strong>Q&amp;A Sheet</strong> và <strong>Change Request (CR — Yêu cầu thay đổi)</strong> (xem cách đọc file BD/DD thật ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-tai-lieu-bd-dd">Agile Teamwork 9.3</a> và quản lý Q&amp;A/CR ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-5-qa-cr">Agile Teamwork 9.5</a>). Mỗi mục trên màn hình đều có mã Item ID, kiểu nhập, độ dài tối đa và mã thông báo lỗi — giống hệt Bảng Field <code>SCR-04</code> và danh mục <code>BR-xx</code> bạn vừa viết!</li>
  <li><strong>Công ty sản phẩm (Product) &amp; đội Agile:</strong> Thay vì file Word nặng nề, nhóm viết <strong>PRD (Product Requirements Document — Tài liệu yêu cầu sản phẩm)</strong> hoặc <strong>RFC</strong> ngắn gọn trên Confluence/Notion (xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-3-rfc">Agile Teamwork 5.3</a>) rồi chẻ thành ticket gắn Tiêu chí chấp nhận và Merge Request, phối hợp hằng ngày giữa BA/PO, Dev và Tester (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Agile Teamwork 7.1</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-2-ba-po">7.2</a>).</li>
</ul>

<div class="note-ct"><strong>Ghi chú thực tế từ <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code> (frontend Next.js + backend Node.js/Express/TypeScript), công việc được theo dõi qua công cụ quản lý dự án kiểu Jira tự làm tên <strong>CT Work</strong> (board, sprint, issue, review). Dù vận hành tinh gọn, mọi tính năng lớn vẫn chốt rõ ranh giới phạm vi, ca biên và truy vết gắn liền với issue để lúc code review có căn cứ đối chiếu rõ ràng thay vì đoán ý nhau.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Nhà tuyển dụng OJT và Fresher Fullstack rất hay hỏi về cách bạn làm việc với tài liệu yêu cầu để loại ứng viên "đọc lướt rồi cắm đầu code sai". Luyện trước 3 câu này:</p>
<ol>
  <li><strong>"Kể một lần yêu cầu trong dự án nhóm bị mơ hồ hoặc đổi giữa chừng. Bạn xử lý thế nào?"</strong> — Trả lời gọn theo khung <strong>STAR</strong> (thay các ô trong ngoặc bằng chi tiết thật của đồ án bạn):
    <ul>
      <li><strong>Situation (Bối cảnh):</strong> "Trong đồ án WDP301 nhóm [3/4/5] người làm hệ thống [tên đề tài của bạn] bằng MERN, mô tả ban đầu chỉ ghi &#39;bệnh nhân được hủy lịch&#39;, khiến bạn làm FE và bạn làm BE hiểu khác nhau về thời hạn hủy."</li>
      <li><strong>Task (Nhiệm vụ):</strong> "Là người phụ trách luồng đặt và hủy lịch, em cần chốt rõ luật nghiệp vụ và đảm bảo SRS, giao diện và API khớp nhau trước buổi chấm On-going [1/2]."</li>
      <li><strong>Action (Hành động):</strong> "Em chuẩn bị câu hỏi ca biên gửi giảng viên, chuẩn hóa mốc hủy trước 2 giờ và luật tự mở lại khung giờ thành các mã <code>BR-xx</code> trong SRS, lập bảng Field màn hình rõ ràng và chạy script Node kiểm truy vết để chắc chắn không lệch trường."</li>
      <li><strong>Result (Kết quả):</strong> "FE và BE ghép nối chạy trơn ngay lần merge đầu, bộ test bao phủ hết các ca <code>409</code>/<code>403</code> và nhóm bảo vệ trôi chảy phần yêu cầu trong buổi review 45 phút."</li>
    </ul>
  </li>
  <li><strong>"Làm sao bạn tránh cảnh Frontend và Backend lệch tên trường hay lệch luật validate?"</strong> — Trả lời ngắn: "Cả nhóm chốt chung một Bảng Field màn hình trong SRS (thống nhất tên khóa trường, kiểu dữ liệu, độ dài và mã lỗi <code>BR-xx</code>) trước khi code, biến bảng đó thành hợp đồng REST API và dùng script tự động kiểm tra để không có trường nào trong Use Case bị thiếu trên màn hình."</li>
  <li><strong>"Một Yêu cầu phi chức năng (NFR) viết tốt cần tiêu chí gì?"</strong> — Trả lời ngắn: "Phải đo và kiểm chứng được thật — ví dụ khóa kích thước phân trang tối đa 50 bản ghi hoặc kiểm chống trùng lịch đồng thời bằng <code>Promise.all</code> — thay vì viết chung chung kiểu &#39;web phải nhanh và bảo mật&#39;."</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p>Áp dụng ngay vào <strong>đề tài dự án xuyên suốt bạn đã chọn ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a></strong> (làm được cả khi có nhóm 3–5 sinh viên lẫn khi tự học một mình):</p>
<ol>
  <li>Chép mẫu SRS rút gọn (Mục 9) hoặc mở mẫu Word chính thức giảng viên lớp phát trên OneDrive, điền đầy đủ <strong>Mục 0 (Phiên bản <code>v1.0</code> + Change Log)</strong> và <strong>Mục 1 (Trong phạm vi vs. Ngoài phạm vi)</strong> cho đề tài của bạn.</li>
  <li>Viết trọn vẹn <strong>1 Đặc tả Use Case hoàn chỉnh</strong> cho tính năng "Viên ngọc" của đề tài — đủ Tiền/Hậu điều kiện, Luồng chính đánh số đối đáp Actor &harr; System, ít nhất 1 Luồng phụ và ít nhất 3 Luồng ngoại lệ gắn mã <code>BR-xx</code> + mã HTTP.</li>
  <li>Lập bảng <strong>ít nhất 5 Luật nghiệp vụ <code>BR-xx</code></strong> kiểm chứng được (trong đó có ít nhất 1 luật bảo mật chống IDOR) cùng <strong>Bảng Field &amp; Sự kiện</strong> cho màn hình thao tác chính của tính năng đó.</li>
  <li>Chép 4 tệp <code>clinic-srs-source.json</code>, <code>srs-numbering.mjs</code>, <code>01-danh-so-va-sinh-rtm.mjs</code> và <code>02-kiem-truy-vet-srs.mjs</code> vào thư mục <code>docs/</code> của dự án, sửa nội dung JSON thành các màn hình, luật, Use Case và NFR của đề tài bạn rồi chạy bằng Node 22 LTS.</li>
  <li><em>Làm cùng nhóm:</em> Đổi chéo cho 1 thành viên soi từ mơ hồ và lệch field trước khi đẩy lên GitLab; <em>Tự học một mình:</em> Sau khi kiểm đạt, thử cố tình cấy 1 field ảo vào JSON để chắc chắn script bắt được lỗi, rồi hoàn tác lại.</li>
</ol>
<p><strong>Đạt khi:</strong> Lệnh <code>node 01-danh-so-va-sinh-rtm.mjs</code> in ra bảng RTM Markdown hoàn chỉnh cho đề tài của bạn, VÀ lệnh <code>node 02-kiem-truy-vet-srs.mjs</code> trả về đúng dòng <code>DAT (0 loi truy vet, 0 lech field, 0 tu mo ho)</code> trên tệp JSON của dự án.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SRS (Đặc tả yêu cầu phần mềm)</span><span class="v">Tài liệu hợp đồng chuẩn hóa mô tả hệ thống làm gì, các luật nghiệp vụ, màn hình và ràng buộc chất lượng — không đi vào chi tiết code.</span></div>
  <div class="kv"><span class="k">Use Case Specification (Đặc tả ca sử dụng)</span><span class="v">Bản mô tả chi tiết từng mục tiêu người dùng: Tiền/Hậu điều kiện, Luồng chính, Luồng phụ và Luồng ngoại lệ.</span></div>
  <div class="kv"><span class="k">&lt;&lt;include&gt;&gt; vs. &lt;&lt;extend&gt;&gt; (Bao gồm vs. Mở rộng)</span><span class="v">Quan hệ UML: <code>&lt;&lt;include&gt;&gt;</code> là hành vi dùng chung bắt buộc (mũi tên tới UC phụ); <code>&lt;&lt;extend&gt;&gt;</code> là hành vi có điều kiện (mũi tên về UC gốc).</span></div>
  <div class="kv"><span class="k">Pre-condition / Post-condition (Tiền / Hậu điều kiện)</span><span class="v">Điều kiện bắt buộc trước khi ca sử dụng chạy và trạng thái hệ thống được đảm bảo sau khi thành công hoặc thất bại.</span></div>
  <div class="kv"><span class="k">Business Rule — BR-xx (Luật nghiệp vụ)</span><span class="v">Quy tắc miền nghiệp vụ được đánh mã duy nhất, có ngưỡng kiểm chứng rõ ràng, lưu một nơi và tham chiếu ở mọi nơi.</span></div>
  <div class="kv"><span class="k">Screen Specification (Đặc tả màn hình)</span><span class="v">Bảng mô tả chi tiết các trường dữ liệu (kiểu, bắt buộc, ràng buộc, nguồn) và sự kiện trên từng màn — cầu nối trực tiếp sang SDS.</span></div>
  <div class="kv"><span class="k">RTM (Ma trận truy vết yêu cầu)</span><span class="v">Bảng ánh xạ chéo <code>UC &harr; Feature &harr; BR &harr; Screen</code> (và sau này tới Issue/Test Case) giúp phát hiện mục mồ côi và đánh giá tác động khi đổi yêu cầu.</span></div>
  <div class="kv"><span class="k">Change Log (Nhật ký thay đổi tài liệu)</span><span class="v">Bảng lịch sử ghi phiên bản (<code>v0.x</code>, <code>v1.0</code>, <code>v1.1</code>, <code>v2.0</code>), ngày, tác giả và lý do sửa giúp SRS luôn khớp với code qua 4 iteration.</span></div>
  <div class="kv"><span class="k">MoSCoW (Phân mức ưu tiên Must / Should / Could / Won&#39;t have)</span><span class="v">Phương pháp phân nhóm yêu cầu thành 4 mức độ ưu tiên đã học ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a>; nhóm <em>Won&#39;t have</em> được ghi rõ vào mục Ngoài phạm vi (Out-of-Scope) của SRS để chặn phình phạm vi.</span></div>
  <div class="kv"><span class="k">Q&amp;A Log / Q&amp;A Pack (Nhật ký hỏi đáp yêu cầu)</span><span class="v">Bảng ghi lại các câu hỏi ca biên đã hỏi giảng viên (ví dụ <code>QA-02</code>, <code>QA-03</code> từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a>) kèm câu trả lời đã chốt, làm căn cứ viết luật <code>BR-xx</code> và ghi vào Change Log.</span></div>
  <div class="kv"><span class="k">Single Source of Truth (Một nguồn sự thật duy nhất)</span><span class="v">Nguyên tắc định nghĩa mỗi luật nghiệp vụ hay siêu dữ liệu trường tại đúng một nơi duy nhất (bảng <code>BR-xx</code> hoặc tệp JSON nguồn) rồi tham chiếu lại để tránh tự mâu thuẫn khi cập nhật.</span></div>
  <div class="kv"><span class="k">IDOR / BOLA (Truy cập trái phép đối tượng người khác)</span><span class="v">Lỗ hổng bảo mật khi người dùng đổi mã đối tượng (như <code>appointmentId</code>) để đọc hoặc sửa dữ liệu không thuộc quyền sở hữu của mình (đã giới thiệu ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a> và chặn chi tiết ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>SRS là bản hợp đồng kỹ thuật chung cho Giảng viên, Frontend, Backend, Tester và chính bạn sau 6 tuần — chỉ tả <strong>LÀM GÌ (WHAT)</strong> và luật gì, giữ phần thiết kế kiến trúc/CSDL cho SDS (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>).</li>
  <li>Nắm chắc bộ khung 8 tầng phổ biến (Change Log, Tổng quan/Phạm vi, Actor, Use Case Diagram, Đặc tả Use Case, Luật <code>BR-xx</code>, Bảng Màn hình &amp; Field, NFR đo được + RTM) rồi điền đúng theo mẫu chính thức giảng viên lớp WDP301 phát.</li>
  <li>Một Đặc tả Use Case ăn điểm không dừng ở Luồng chính mà phải có đủ Luồng phụ và Luồng ngoại lệ gắn chặt mã <code>BR-xx</code> và mã HTTP cụ thể.</li>
  <li>Gom mọi luật nghiệp vụ và lá chắn chống lạm dụng (khóa trùng giờ, giới hạn lịch đang mở, chống IDOR) vào bảng <code>BR-xx</code> duy nhất để tránh mâu thuẫn khi yêu cầu thay đổi.</li>
  <li>Giữ SRS sống xuyên suốt 4 iteration bằng Version + Change Log, và dùng script Node.js tự đánh số + bắt lỗi truy vết để triệt tiêu cảnh lệch field, mục mồ côi và từ ngữ mơ hồ.</li>
  <li>Bước tiếp theo: biến các Use Case trong SRS thành Product Backlog, GitLab Issue và kế hoạch Iteration 1 kèm luật LOC ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab — Issues &amp; Milestones</span><span class="lc-sub">Hướng dẫn gắn mã Use Case và Luật nghiệp vụ SRS trực tiếp vào GitLab Issue và Milestone của từng Iteration.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Bảng mã trạng thái HTTP</span><span class="lc-sub">Tra cứu chính xác ngữ nghĩa 201, 401, 403, 409 và 422 khi viết Luồng ngoại lệ và phản hồi vi phạm BR-xx trong SRS.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Bộ tiêu chí bảo mật cụ thể, kiểm chứng được để chuyển câu "phải bảo mật" mơ hồ thành NFR và Luật nghiệp vụ chặt chẽ.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tra cứu các module sẵn có như node:fs, node:path và node:url dùng để viết script đánh số và kiểm truy vết SRS không cần cài gói ngoài.</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (Bản chính thức)</span><span class="lc-sub">Hiểu cách giữ tài liệu yêu cầu và Product Backlog sống theo từng Iteration/Sprint thay vì viết một lần rồi cất tủ.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — Planning Iteration 1: backlog, estimation, task split and the LOC rule|||1.6 — Lập kế hoạch Iteration 1: backlog, ước lượng, chia task và luật LOC",
      slug: "wdp301-d1-6-lap-ke-hoach-iteration",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Xây Product Backlog từ User Story, chọn phạm vi Iteration 1 (giá trị, phụ thuộc, rủi ro), ước lượng Story Point/Planning Poker/T-shirt, chia task ≤ 1 ngày trên GitLab, hiểu đúng luật 180/720 LOC và chạy script Node cân tải.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 1 · Lesson 1.6 · Initiation &amp; Iteration 1 Planning (FLM Sessions 5–6 · CLO1, CLO4, CLO5 · CQ2.3)</span>
<h2>Plan Iteration 1 like a real engineering team: backlog, estimation, 1-day GitLab tasks, the 180 LOC rule, and automated load balancing</h2>
<p class="lead">Having a crisp SRS does not automatically ship working software. Most first-time project teams fail On-going Assessment 1 for a planning mistake, not a coding mistake: they bite off too much, write vague 4-day tasks, dump all core code on the strongest member while leaving the documentation owner with zero code, and realize two nights before the review that nothing integrates. In this lesson you will learn how to turn User Stories into a prioritized <strong>Product Backlog</strong>, select a defensible <strong>Iteration 1 scope</strong> using value, dependency, and risk (answering Constructive Question <strong>CQ2.3</strong>), estimate work with <strong>T-shirt Sizing</strong>, <strong>Story Points</strong>, and <strong>Planning Poker</strong>, slice stories into <strong>1-day GitLab Issues</strong> with Assignee, Milestone, and Labels, understand the <strong>180/720 rated LOC</strong> rule exactly as written in the FPT University FLM syllabus, build a copy-ready <strong>Iteration 1 Plan &amp; Risk Register</strong>, and run real Node.js scripts that detect overload, oversized tasks, and LOC risk before balancing your team automatically.</p>

<div class="callout ok"><strong>Where this lesson fits in the WDP301 syllabus (FLM):</strong> This lesson directly covers <strong>Sessions 5–6</strong> of FPT University syllabus <strong>sylID 12037</strong> (end of <strong>INITIATION</strong>: project requirements briefing and <strong>Iteration 1 planning</strong>) and governs how your team executes <strong>Sessions 7–18</strong> (<strong>CONSTRUCTION — Iteration 1</strong>, with Iteration 1 review and Iteration 2 planning scheduled at <strong>Sessions 17–18</strong>; <strong>On-going Assessment 1</strong> — 20% of your grade, 45 minutes per team — takes place around Sessions 17–18, so confirm the exact grading date with your lecturer). It strengthens <strong>CLO1</strong> (scoping requirements realistically), <strong>CLO4</strong> (professional planning, task ownership, and GitLab tracking), and <strong>CLO5</strong> (defending scope choices and open questions). It answers Constructive Question <strong>CQ2.3</strong> (<em>"What is your Iteration 1 plan: which features did you pick, why, and what remains unclear?"</em>) while connecting to <strong>CQ1.3</strong> (assigning and tracking tasks) and <strong>CQ7.1</strong> (which screens are demo-ready). Make sure you have finished <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a> (GitLab Milestones &amp; Labels), <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a> (User Stories &amp; MoSCoW), and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a> (SRS). For deeper theory on Scrum ceremonies and estimation across industry teams, explore <a href="/courses/agile-teamwork/learn?lessonSlug=agl-1-2-scrum">Agile Teamwork Lesson 1.2 (Scrum)</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-3-uoc-luong">Lesson 2.3 (Story Points &amp; Planning Poker)</a>.</div>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d1-6-lap-ke-hoach-iteration-a1.webp" alt="Four-stage agile iteration planning illustration showing stacked backlog cards filtered by value, dependency, and risk into a sprint box, sliced into small uniform task cards, and evenly distributed across five team members on a balanced scale"></p>

<h3>1. From User Stories to Product Backlog — choosing Iteration 1 scope by value, dependency, and risk (CQ2.3)</h3>
<p>Imagine cooking a five-course dinner for guests arriving at 7:00 PM. You do not walk into the kitchen, chop every vegetable for all five dishes at once, and hope everything finishes together. Instead, you write down the complete menu (everything the party needs), pick the essential starter and main course that guests can actually eat first, verify which ingredients must be prepped before others can cook, and test the trickiest sauce early so a burnt sauce does not ruin the entire evening.</p>
<p>Software teams follow the exact same discipline using two living lists (in the <strong>Scrum Guide</strong>, 11/2020 edition, an iteration is called a <strong>Sprint</strong>; FPT University&#39;s WDP301 FLM syllabus calls the same time-boxed cycle an <strong>Iteration</strong> — both terms refer to the same short build-and-review loop):</p>
<ul>
  <li><strong>Product Backlog:</strong> The single, ordered master list of every User Story, feature, bug, and technical foundation needed for the entire project across all 4 iterations. Items at the top are sharp and ready to build; items at the bottom remain coarse until a later iteration.</li>
  <li><strong>Iteration Backlog (Sprint Backlog):</strong> The realistic subset of top-priority Product Backlog items that your team commits to finishing and demoing in <em>this</em> iteration (for Iteration 1: Sessions 7–18; On-going Assessment 1 takes place around Sessions 17–18 during the Iteration 1 review — ask your lecturer for the exact grading date), broken down into concrete daily tasks on GitLab.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Collect Stories &amp; SRS</span><span class="lz-d">Gather all <code>US-xx</code>, <code>F-xx</code>, <code>UC-xx</code>, and MoSCoW tags from Lessons 1.4–1.5 into one ordered Product Backlog.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Filter by 3 Lenses</span><span class="lz-d">Evaluate every candidate item through <strong>Value</strong>, <strong>Dependency</strong>, and <strong>Risk</strong> to lock the Iteration 1 Goal.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Estimate &amp; Slice</span><span class="lz-d">Size stories relatively (T-shirt / Story Points), then slice every selected story into concrete tasks of at most 1 day.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Balance &amp; Commit</span><span class="lz-d">Assign each task as a GitLab Issue under Milestone <code>Iteration 1</code>, verify capacity and LOC fairness, and log Open Questions.</span></div>
</div>

<p>When your lecturer asks <strong>CQ2.3</strong> (<em>"Which features did you choose for Iteration 1, why those, and what is still unclear?"</em>), never answer "we picked them randomly" or "we picked the easiest ones." Justify your scope with the <strong>Three Scoping Lenses</strong>:</p>
<ol>
  <li><strong>User &amp; Demo Value (Vertical Slice):</strong> Iteration 1 must produce a <em>runnable end-to-end journey</em> on screen for the 45-minute On-going Assessment 1 demo — not ten disconnected half-finished forms. As introduced in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Lesson 6.1</a>, cut <strong>vertically</strong> (Database &rarr; Express API &rarr; React screen working together for one complete user flow) rather than horizontally ("Iteration 1 = Backend only, Iteration 2 = Frontend only").</li>
  <li><strong>Technical &amp; Data Dependencies:</strong> Build foundations before dependents. In our ongoing sample project <strong>ClinicBook (Group G03)</strong>, a Patient cannot book an appointment (<code>F-05</code>) until doctors and 30-minute shifts exist (<code>F-12</code>, <code>F-13</code>), free slots can be viewed (<code>F-01</code>, <code>F-02</code>), and authentication identifies <code>req.user.id</code> (<code>F-03</code>, <code>F-04</code>).</li>
  <li><strong>Risk First (Tackle the "Gem" Early):</strong> Do not postpone your hardest business logic until Week 9. In ClinicBook, preventing double-booking under concurrent requests (<code>F-05</code> / <code>UC-03</code> — our project&#39;s "Gem") is the riskiest piece of engineering. Putting it in Iteration 1 forces the team to prove the database constraint and API behavior early, while there are still three iterations left to polish.</li>
</ol>

<p>Below is the prioritized <strong>Product Backlog</strong> for <strong>ClinicBook (Group G03)</strong>, continuing directly from the 14 features (<code>F-01..F-14</code>) and 8 Use Cases (<code>UC-01..UC-08</code>) built in Lessons 1.4 and 1.5:</p>

<table>
<thead>
<tr><th>Rank</th><th>UC / Features</th><th>User Story summary</th><th>MoSCoW</th><th>T-shirt</th><th>SP</th><th>Target Iteration</th><th>Why this iteration? (Value / Dependency / Risk)</th></tr>
</thead>
<tbody>
<tr><td>1</td><td><code>UC-05</code> (<code>F-12</code>, <code>F-13</code>)</td><td>Admin manages doctors and configures 30-min weekly shifts (<code>BR-06</code>)</td><td>Must</td><td>M</td><td>6</td><td><strong>Iter 1</strong></td><td><strong>Dependency:</strong> Without doctors and shifts, no public slots exist to browse or book.</td></tr>
<tr><td>2</td><td><code>UC-02</code> (<code>F-03</code>, <code>F-04</code>)</td><td>Guest registers/logs in with bcrypt + JWT and role-based routing</td><td>Must</td><td>M</td><td>6</td><td><strong>Iter 1</strong></td><td><strong>Dependency:</strong> Supplies authenticated <code>patientId</code> and <code>role</code> guards for every private route.</td></tr>
<tr><td>3</td><td><code>UC-01</code> (<code>F-01</code>, <code>F-02</code>)</td><td>Guest/Patient browses doctors and views free 30-min slots (<code>BR-02</code>)</td><td>Must</td><td>M</td><td>6</td><td><strong>Iter 1</strong></td><td><strong>Value + Dependency:</strong> Public entry point of the app and direct feeder into booking.</td></tr>
<tr><td>4</td><td><code>UC-03</code> (<code>F-05</code>)</td><td>Patient books an available slot without double-booking (<code>BR-01..04</code> — Gem)</td><td>Must</td><td>L</td><td>11*</td><td><strong>Iter 1</strong></td><td><strong>Core Value + High Risk:</strong> Proves the hardest concurrency constraint early (*sliced into 3 tasks: <code>T-05A</code> 5 SP + <code>T-05B</code> 3 SP + <code>T-05C</code> 3 SP = 11 SP, covering backend concurrency risk, UI double-click risk, and <code>Promise.all</code> testing).</td></tr>
<tr><td>5</td><td><code>UC-04</code> (<code>F-06</code>)</td><td>Patient views own appointments list with anti-IDOR ownership check (<code>BR-05</code>)</td><td>Must</td><td>S</td><td>4</td><td><strong>Iter 1</strong></td><td><strong>Demo Closure:</strong> Lets the reviewer see the newly booked appointment immediately after booking.</td></tr>
<tr><td>6</td><td><code>UC-06</code> (<code>F-07</code>)</td><td>Patient cancels own appointment at least 2 hours before start (<code>BR-07</code>, <code>BR-08</code>)</td><td>Must</td><td>M</td><td>5</td><td>Iter 2</td><td>Depends on <code>UC-03</code>/<code>UC-04</code> being stable; cleanly opens Iteration 2.</td></tr>
<tr><td>7</td><td><code>UC-07</code> (<code>F-09</code>, <code>F-10</code>, <code>F-11</code>)</td><td>Receptionist manages daily queue, confirms, checks in, and creates walk-ins</td><td>Must/Should</td><td>L</td><td>13</td><td>Iter 2</td><td>Requires active appointments from Iter 1; will be split into 2–3 smaller stories before Iter 2 planning.</td></tr>
<tr><td>8</td><td><code>UC-08</code> (<code>F-14</code>) + <code>F-08</code></td><td>Admin manages/locks accounts (<code>BR-10</code>) &amp; advanced doctor search/filter</td><td>Should</td><td>M</td><td>8</td><td>Iter 2–3</td><td>Important operational control and usability once core booking + counter workflow run cleanly.</td></tr>
<tr><td>9</td><td>Hardening &amp; Extra</td><td>Automated test suite expansion, optional React Native client, deployment &amp; Release Doc</td><td>Could</td><td>M–L</td><td>—</td><td>Iter 3–Final</td><td>Refined after On-going Assessment 2 feedback from the lecturer.</td></tr>
</tbody>
</table>

<div class="callout ok"><strong>Technical terms you will study in depth in Chapters 2, 3, and 5 (one-sentence preview so the backlog and task tables make sense right now):</strong>
<ul>
  <li><strong>Anti-IDOR (Insecure Direct Object Reference — Chapter 3):</strong> Prevents user A from viewing or modifying user B&#39;s appointment by changing an ID in the URL when an API forgets to check resource ownership.</li>
  <li><strong>Partial unique index (MongoDB conditional uniqueness — Chapter 2):</strong> A database rule allowing only one active booking record (<code>PENDING</code> or <code>CONFIRMED</code>) per <code>(doctor, date, time slot)</code>, while still allowing cancelled records in history.</li>
  <li><strong><code>Promise.all</code> (concurrent request testing — Chapter 5):</strong> Fires two booking requests for the same slot at the same instant to prove the server accepts only one (<code>201</code>) and rejects the other (<code>409</code>).</li>
  <li><strong>Kahn&#39;s topological sort (dependency wave ordering — used inside Section 6&#39;s script):</strong> Groups tasks into waves by prerequisites — tasks with no prerequisites go into Wave 1, tasks depending only on Wave 1 go into Wave 2, and so on (you do not have to implement it yourself).</li>
</ul>
</div>

<p>Notice the final third of <strong>CQ2.3</strong> that students almost always forget: <strong>"What points are still unclear (Open Questions)?"</strong> Admitting what is still ambiguous <em>before</em> writing code is a sign of maturity, not weakness. Group G03 brings four crisp Open Questions to the lecturer in Session 5–6: (<code>OQ-01</code>) how the class maps screens/features to the 180 rated LOC target; (<code>OQ-02</code>) whether On-going Assessment 1 requires a deployed URL or local demo; (<code>OQ-03</code>) whether doctor sudden leave overrides belong in Iteration 1 or Iteration 2; and (<code>OQ-04</code>) the exact grading session/date for On-going Assessment 1 around Sessions 17–18.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Iteration 1 = all Backend, Iteration 2 = all Frontend" (horizontal slicing).</strong> Beginners often split Iteration 1 horizontally so nobody has to wait on UI. Around the Iteration 1 review / On-going Assessment 1 (around Sessions 17–18), the team has only Postman responses, no working user screens, and discovers in Iteration 2 that half the API payloads do not match what React forms actually need. Always cut a thin <strong>vertical slice</strong> (DB &rarr; API &rarr; React screen) for a small set of core Use Cases so your team demos real end-to-end software at every single checkpoint.</p></div>

<h3>2. Estimating work: T-shirt Sizing, Story Points, and Planning Poker</h3>
<p>Suppose a friend asks you: <em>"How many exact minutes will it take you to reorganize a messy warehouse you have never stepped inside?"</em> Any exact minute count you blurt out is pure fiction. Yet if you look at two rooms side by side, you can tell immediately: <em>"Room B is roughly twice as messy and tricky as Room A."</em></p>
<p>Human brains are bad at absolute time guessing for unfamiliar software work, but surprisingly reliable at <strong>relative comparison</strong>. That is why Agile teams combine three complementary estimation tools (covered in greater industry depth in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-3-uoc-luong">Agile Teamwork Lesson 2.3</a>):</p>

<table>
<thead>
<tr><th>Technique</th><th>Scale</th><th>When to use it in WDP301</th><th>Strength &amp; limitation</th></tr>
</thead>
<tbody>
<tr><td><strong>T-shirt Sizing</strong></td><td><code>XS, S, M, L, XL</code></td><td>Early Product Backlog triage (Sessions 5–6) when requirements are still high-level</td><td>Fast, avoids fake mathematical precision; cannot be summed directly into velocity.</td></tr>
<tr><td><strong>Story Points (Fibonacci)</strong></td><td><code>1, 2, 3, 5, 8, 13</code></td><td>Refining stories chosen for the upcoming Iteration Backlog</td><td>Captures <strong>effort + complexity + uncertainty</strong> together; gaps widen on purpose as uncertainty grows. Any story rated <code>&gt;= 8</code> or <code>13</code> signals: <em>split it smaller</em>.</td></tr>
<tr><td><strong>Planning Poker</strong></td><td>Simultaneous card reveal</td><td>Team estimation session (4–6 members) during Iteration Planning</td><td>Prevents <strong>Anchoring Bias</strong> (following whoever spoke first) and surfaces hidden edge cases when two teammates disagree sharply.</td></tr>
</tbody>
</table>

<p>How do you anchor Story Points so <code>3 SP</code> means the same thing to everyone in Group G03? Pick one small, well-understood story as your team&#39;s <strong>Reference Story (Baseline = 2 SP)</strong> — for example, <em>"Read-only Patient Appointment List API with ownership filter (<code>T-06</code> = 2 SP)"</em>. Then judge every other item relative to that baseline: does it have heavier validation, concurrency, or unknown library setup? If it feels slightly harder, call it <code>3</code>; if it carries real concurrency risk like <code>BR-01</code> double-booking prevention, call it <code>5</code> or <code>8</code>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Round 1</span><span class="lz-t">Read Story &amp; AC</span><span class="lz-d">The BA or story owner reads the User Story, Business Rules (<code>BR-xx</code>), and Given/When/Then criteria aloud.</span></div>
  <div class="lz-step"><span class="lz-k">Round 2</span><span class="lz-t">Pick Silently</span><span class="lz-d">Each member privately picks a Fibonacci number (paper card, fingers behind back, or chat countdown) without speaking.</span></div>
  <div class="lz-step"><span class="lz-k">Round 3</span><span class="lz-t">Reveal Together</span><span class="lz-d">Everyone reveals on "3-2-1" at the exact same instant so no one copies the Team Leader&#39;s number.</span></div>
  <div class="lz-step"><span class="lz-k">Round 4</span><span class="lz-t">Discuss Extremes</span><span class="lz-d">Only the highest and lowest voters explain why (e.g., Dev A remembers concurrency test; Dev D forgot partial unique index).</span></div>
  <div class="lz-step"><span class="lz-k">Round 5</span><span class="lz-t">Re-vote &amp; Slice</span><span class="lz-d">Vote once more to converge. If the agreed score is <code>8</code> or <code>13</code>, slice the story into smaller pieces before committing.</span></div>
</div>

<p><strong>What if a discrepancy happens?</strong> That moment is pure gold. Suppose for <code>UC-03</code> (Book Appointment), Dev D shows <code>3</code> while Dev A shows <code>8</code>. Dev D explains: <em>"It is just one POST endpoint and one form."</em> Dev A replies: <em>"Wait — SRS <code>BR-01</code> requires a partial unique index to survive two simultaneous clicks, <code>BR-03</code> caps active bookings at 3, and we need a concurrency test."</em> After two minutes of discussion, the team agrees <code>UC-03</code> is too big for one card and splits it into three concrete tasks — <code>T-05A</code> (5 SP backend &amp; rules), <code>T-05B</code> (3 SP booking UI), and <code>T-05C</code> (3 SP concurrency tests) — converging on <code>5 + 3 + 3 = 11 SP</code> as shown in the Product Backlog table in Section 1, preventing a Week-3 integration disaster.</p>

<p><strong>Studying solo (Solo Mode)?</strong> You can still avoid naive optimism by splitting the session into two hats (see <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project: 5 Roles</a>): first wear the <em>Optimistic Dev hat</em> and estimate the happy path; then switch to the <em>Skeptical QA / Reviewer hat</em>, list every validation, auth, and edge case in your SRS, and re-score. Always record the higher, safer estimate.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — converting Story Points rigidly into hours or letting the Team Leader vote first.</strong> Telling teammates "1 Story Point = 2 hours" destroys the entire point of relative sizing: a senior dev and a beginner take different hours on the exact same complexity, so people start inflating or hiding hours instead of discussing complexity. Worse, if the Team Leader says "I think this is a 2" before voting, quieter teammates nod along due to <strong>Anchoring Bias</strong> and stay silent about edge cases they spotted. Keep Story Points for <em>story sizing</em>, and estimate concrete <em>hours</em> only after you slice the story into small 1-day tasks.</p></div>

<h3>3. Slicing User Stories into tasks &lt;= 1 day and creating GitLab Issues (Assignee + Milestone + Label)</h3>
<p>Think about moving apartments. If your to-do list has one giant line saying <em>"Move everything to the new apartment (5 days)"</em>, you cannot tell on Day 3 whether you are on track or horribly behind. If instead you write <em>"Pack kitchen boxes (3h)"</em>, <em>"Disassemble desk (2h)"</em>, and <em>"Transfer internet router (2h)"</em>, you see progress every single evening and catch blockers within hours.</p>
<p>In WDP301, apply the <strong>1-Day Task Rule (roughly 2–8 focused hours per task)</strong> — explored further in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-2-chia-nho">Agile Teamwork Lesson 2.2 (Breaking Down Work)</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-1-ticket">Lesson 2.1 (Writing Clear Tickets)</a>. Every task must be small enough that one student can finish it in one or two study sessions, open a clean Merge Request that a teammate can review in 15 minutes, and move its card across the GitLab Issue Board so progress is visible before every stand-up.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Product Backlog</span><span class="lz-v">High-level Feature / Use Case (e.g., <code>UC-03 / F-05</code>: Book Appointment without double-booking).</span></div>
  <div class="lz-layer"><span class="lz-k">2. User Story</span><span class="lz-v">User-facing value + Given/When/Then Acceptance Criteria (<code>US-01</code>, linked to <code>BR-01..04</code> and <code>SCR-04</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Iteration Task</span><span class="lz-v"><strong>One GitLab Issue &lt;= 8h</strong> (e.g., <code>T-05A</code> BE booking API &amp; partial unique index; <code>T-05B</code> React <code>SCR-04</code>; <code>T-05C</code> concurrency test).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Branch &amp; MR</span><span class="lz-v">One feature branch (<code>feat/14-booking-api</code>) &rarr; Merge Request with <code>Closes #14</code> &rarr; review &rarr; merge into protected <code>main</code>.</span></div>
</div>

<p>Every task in your Iteration 1 plan MUST become a real <strong>GitLab Issue</strong> (remember: FLM grades your <em>Tasks/Issues Log</em> on GitLab at every On-going Assessment and the Final Presentation). Never leave any of these four GitLab fields blank:</p>
<ol>
  <li><strong>Assignee (exactly ONE owner):</strong> One person is responsible for moving the issue to <code>Closed</code>. If two people are assigned to the same issue, each assumes the other is coding it ("shared ownership = no ownership"). If two people collaborate, split into two issues (e.g., BE issue + FE issue) or pair while keeping one clear primary owner.</li>
  <li><strong>Milestone:</strong> Attach every Iteration 1 issue to <code>Iteration 1 (B7-B18)</code> (created in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>). Filtering the GitLab Issue Board by this Milestone gives your lecturer an instant dashboard of done vs. remaining work.</li>
  <li><strong>Labels (3 consistent naming axes from Lesson 1.3):</strong> Tag type (<code>type::feature</code>, <code>type::bug</code>, <code>type::test</code>, <code>type::docs</code>), layer (<code>area::backend</code>, <code>area::frontend</code>, <code>area::qa</code>, <code>area::doc</code>), and priority/status (<code>priority::must</code>, <code>status::todo</code> / <code>in-progress</code> / <code>in-review</code>). Note that GitLab&#39;s automatic mutually-exclusive <em>Scoped Labels</em> feature requires a paid tier (Premium or higher); on <strong>GitLab Free</strong>, labels named <code>type::…</code> still work cleanly as <strong>regular labels</strong>, and your team simply enforces the "one label per axis" rule by convention.</li>
  <li><strong>Estimate &amp; Definition of Done (GitLab Free tip):</strong> Use GitLab&#39;s built-in <strong>Time Tracking</strong> quick actions (<code>/estimate 7h</code> and <code>/spend 3h</code> inside issue descriptions or comments) together with a regular Story Point label (such as <code>sp::5</code>) so every student project tracks both hours and relative size consistently on GitLab Free (for optional tier-specific fields such as Issue Weight or auto-exclusive Scoped Labels, check current tier details on <code>docs.gitlab.com</code>).</li>
</ol>

<p>Here is a copy-ready <strong>GitLab Issue</strong> for task <code>T-05A</code> (the backend slice of <code>UC-03</code> / <code>US-01</code>). Paste this structure directly when creating issues in GitLab:</p>

<pre><code class="language-text">Title: [T-05A][BE] Appointment booking API with double-booking guard (UC-03 / BR-01..04)

Metadata (set in GitLab sidebar or via quick actions):
/assign @dev-a
/milestone %"Iteration 1 (B7-B18)"
/label ~"type::feature" ~"area::backend" ~"priority::must" ~"sp::5" ~"status::todo"
/estimate 7h
/due 2026-12-18

## Context &amp; Traceability
- Story / Use Case: US-01 / UC-03 (F-05 — Core Gem)
- SRS Reference: SRS v1.0 Section 3 (UC-03) &amp; Section 4 (BR-01, BR-02, BR-03, BR-04)
- Depends on: #12 (T-03 Auth JWT middleware), #13 (T-04 Available slots API)

## Scope (Backend only — &lt;= 1 day)
1. Create Mongoose Appointment schema with partial unique index on (doctorId, slotDate, slotTime)
   for active statuses (PENDING, CONFIRMED) to enforce BR-01.
2. Implement POST /api/v1/appointments protected by requireAuth + requireRole('patient').
3. Validate patientPhone (10 digits starting with 0) and symptomNote (5..500 chars) -&gt; 422 (BR-04).
4. Reject bookings less than 30 minutes ahead -&gt; 422 (BR-02) and &gt;= 3 active bookings -&gt; 409 (BR-03).
5. Catch duplicate key error (Mongo code 11000) and return unified 409 SLOT_ALREADY_BOOKED JSON.

## Acceptance Criteria &amp; Definition of Done
- [ ] Happy path returns HTTP 201 with appointment JSON linked to req.user.id.
- [ ] Duplicate slot returns HTTP 409 Conflict with standard error format (Lesson 2.3).
- [ ] Code pushed on branch feat/14-booking-api with MR containing "Closes #14".
- [ ] At least 1 teammate reviewed and verified no .env / debug logs remain.</code></pre>

<h3>4. The WDP301 LOC rule (180 LOC/student/iteration &amp; 720 LOC at Final) — and the "LOC hacking" trap</h3>
<p>One of the biggest sources of anxiety — and misinformation — among FPT University WDP301 students is the <strong>LOC (Lines of Code)</strong> requirement. Let us state the exact, verified facts from FPT University syllabus <strong>sylID 12037</strong> (see also <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-thang-diem">Lesson 0.2</a>):</p>

<table>
<thead>
<tr><th>Assessment checkpoint</th><th>Weight &amp; duration</th><th>Graded deliverables (FLM)</th><th>Rated LOC target for maximum LOC score</th></tr>
</thead>
<tbody>
<tr><td><strong>On-going Assessment 1</strong> (end of Iter 1)</td><td>20% · 45&#39;/team · pass condition <code>&gt; 0</code></td><td>SRS, SDS, Source Code, Tasks/Issues Log + rated LOC</td><td><strong>180 rated LOC</strong> / student</td></tr>
<tr><td><strong>On-going Assessment 2</strong> (end of Iter 2)</td><td>20% · 45&#39;/team · pass condition <code>&gt; 0</code></td><td>Updated SRS, SDS, Source Code, Tasks/Issues Log + rated LOC</td><td><strong>180 rated LOC</strong> / student</td></tr>
<tr><td><strong>On-going Assessment 3</strong> (end of Iter 3)</td><td>20% · 45&#39;/team · pass condition <code>&gt; 0</code></td><td>Updated SRS, SDS, Source Code, Tasks/Issues Log + rated LOC</td><td><strong>180 rated LOC</strong> / student</td></tr>
<tr><td><strong>Final Project Presentation</strong> (Final exam)</td><td>40% · 45&#39;/team · pass condition <code>&gt;= 5</code> (panel &gt;= 2 lecturers)</td><td>Release Document, SRS, SDS, Source Code, Tasks/Issues Log + rated LOC (complexity, quality &amp; practicality)</td><td><strong>720 rated LOC</strong> / student (full project)</td></tr>
</tbody>
</table>

<p>Read the crucial phrase in the FLM syllabus twice: <strong>"rated LOC" (LOC quy đổi — evaluated by the complexity and quality of screens/functions)</strong>. It is <strong>NOT</strong> a raw text line count from <code>wc -l</code> or VS Code&#39;s line counter! Imagine grading a chef: you do not score a dish by weighing how many kilograms of water were poured into the pot; you score the culinary difficulty and execution quality of the dishes they cooked.</p>

<div class="callout warn"><strong>Ask your lecturer in Sessions 5–6 for your class&#39;s exact LOC conversion sheet!</strong> The FLM syllabus establishes the <strong>180 rated LOC/iteration</strong> and <strong>720 rated LOC/final</strong> ceilings and states that LOC is rated based on <em>screen/function complexity and quality</em> (plus practicality at the final presentation). However, the detailed conversion table (for example, how many rated LOC a simple CRUD screen, a medium screen with validation/filters, or a complex business-logic workflow earns) is defined in the class guidelines distributed by your lecturer. <strong>Never guess a conversion formula from internet rumors — ask your lecturer directly in Session 5–6 before finalizing Iteration 1 task assignments.</strong></div>

<p><strong>What if a student tries to "game" or "hack" LOC? (The adversary / bad-actor angle):</strong> Every semester, a few students try shortcuts that backfire catastrophically:</p>
<ul>
  <li><strong>Boilerplate bloating &amp; copy-paste:</strong> Duplicating the same 200-line CRUD component five times instead of building one reusable component, inserting pointless blank lines, or committing generated files / <code>package-lock.json</code> / third-party templates to inflate Git line counters. <em>Why it fails:</em> Lecturers inspect feature complexity and code quality — bloated copy-paste lowers your quality multiplier and hurts maintainability.</li>
  <li><strong>"Free-riding" on documentation only:</strong> One member writes Word documents and PowerPoint slides all semester while writing zero code. <em>Why it fails:</em> Rated LOC is an <strong>individual</strong> metric, and during reviews or the Final Presentation, lecturers or the panel may ask individual members directly about the part they built (so every member should be prepared). Zero code risks losing your individual LOC score and struggling if asked to explain code.</li>
  <li><strong>Outsourcing code or blind AI copy-paste:</strong> Asking someone else or pasting code you cannot explain line by line. <em>Why it fails:</em> According to the Final Presentation eligibility condition in the WDP301 syllabus, students must achieve an average On-going score <code>&gt;= 5/10</code> <strong>AND have no cheating during the process</strong>. In addition, during the 45-minute presentation, a lecturer or panel member may ask an individual student directly: <em>"Modify this validation rule on screen or explain why you chose this index"</em> — blind copy-pasters collapse in thirty seconds.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Let the strongest coder build all core features; the weakest member just makes slides and static pages."</strong> That split looks fast in Week 2 and destroys the team by Week 6. The strongest coder burns out and bottlenecks every Merge Request; the documentation member gets flagged for missing rated LOC and may struggle if a lecturer asks technical questions about their own slice. Fix this during Iteration 1 planning: <strong>every single member — including the Team Leader, BA, and Doc owner — MUST own at least one meaningful coding/testing slice</strong> (with real screens, validation, or API logic) in every iteration.</p></div>

<h3>5. Deliverable template: Iteration 1 Plan, FLM Session Schedule, Risk Register &amp; Lecturer Checklist</h3>
<p>Your Iteration 1 Plan belongs in OneDrive (<code>02_Planning/G03_Iteration1_Plan_v1.0_YYYYMMDD.md</code> or <code>.docx</code>) and must mirror your GitLab Milestone <code>Iteration 1 (B7-B18)</code> one-to-one. First, map your work onto the actual <strong>FLM session cadence</strong> so integration is never crammed into the night before review:</p>

<div class="callout warn"><strong>Note on submission templates:</strong> Always <strong>use the template distributed by your class lecturer if one is provided</strong> (for example, inside the class <em>Guides &amp; Templates</em> pack). The Markdown plan and Risk Register below are a <strong>reference framework for practice, not an official mandatory FPT University template</strong> — keep the same engineering content and adapt the columns to your lecturer&#39;s form.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sessions 5–6 (End of Initiation): Scope &amp; Plan Freeze</div><div class="lz-nsub">Confirm Product Backlog, answer Open Questions (<code>OQ-01..04</code>) with lecturer, ask for the class LOC conversion sheet and exact OA1 date, slice tasks &lt;= 8h, and create GitLab Issues under Milestone <code>Iteration 1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sessions 7–10 (Iter 1 Design): SRS v1.0, SDS &amp; API Contract</div><div class="lz-nsub">Lock SRS <code>v1.0</code> (Lesson 1.5), design MongoDB schema &amp; REST JSON contract (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>), and finish Wave 1 tasks (<code>T-01</code>, <code>T-11</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sessions 11–14 (Iter 1 Build): Vertical Slice Coding &amp; Self-Test</div><div class="lz-nsub">Execute Waves 2–5 in parallel (BE builds real endpoints while FE builds screens against the locked JSON contract), opening small reviewed MRs daily.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sessions 15–16 (Iter 1 Integration): Merge, Cross-Test &amp; Feature Freeze</div><div class="lz-nsub">Finish Wave 6 (<code>T-09</code>), run end-to-end demo script and concurrency test (<code>T-05C</code>), fix integration bugs, freeze new features 24h before OA1, and verify OneDrive deliverables.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Sessions 17–18 (Review &amp; Next Plan): Iter 1 Review &amp; Iter 2 Plan (OA1 around this window)</div><div class="lz-nsub">FLM schedules Iteration 1 review and Iteration 2 planning here; On-going Assessment 1 (20%, 45&#39;/team) takes place around Sessions 17–18 — ask your lecturer for the exact grading date. Demo the working vertical slice, present SRS/SDS/GitLab Issues Log, gather feedback, and plan Iteration 2.</div></div></div>
</div>

<p>Next, a real engineering plan never assumes everything will go smoothly. Build a concise <strong>Risk Register</strong> during planning so your team spots trouble early instead of panicking on Session 16:</p>

<table>
<thead>
<tr><th>ID</th><th>Risk event</th><th>Likelihood</th><th>Impact</th><th>Early warning sign</th><th>Mitigation &amp; Contingency plan</th><th>Owner</th></tr>
</thead>
<tbody>
<tr><td><code>R-01</code></td><td>Two patients click Book simultaneously and create duplicate bookings</td><td>Medium</td><td>High</td><td><code>Promise.all</code> test inserts 2 active docs for the same slot</td><td>Enforce MongoDB partial unique index in <code>T-05A</code>; run automated concurrency test (<code>T-05C</code>) before Session 15.</td><td>Dev A</td></tr>
<tr><td><code>R-02</code></td><td>FE and BE field names drift (e.g., <code>slotDate</code> vs <code>date</code>), breaking integration</td><td>High</td><td>Medium</td><td>Repeated HTTP <code>422</code> errors when connecting React forms to Express</td><td>Freeze field names from SRS <code>SCR-04</code> and JSON API contract by Session 10; FE mocks follow the exact contract.</td><td>Dev C</td></tr>
<tr><td><code>R-03</code></td><td>A member gets overloaded by exams in other courses or hits a technical blocker</td><td>Medium</td><td>High</td><td>No commits for 24h or an issue stays in <code>In Progress</code> past 2 days</td><td>Cap tasks at &lt;= 8h, run 15-min stand-ups; if Dev C is blocked, backend-capable Dev A or Dev B takes <code>T-03</code>/<code>T-05C</code>, while Dev D (67%, FE/QA) absorbs <code>T-07</code> or <code>T-09</code> from Dev E (or <code>T-10</code> from Dev A) to free hours; escalate to lecturer early if unresolved.</td><td>Dev A</td></tr>
<tr><td><code>R-04</code></td><td>Documentation owner ends Iteration 1 with zero meaningful code (LOC risk)</td><td>High</td><td>High</td><td>Audit script flags <code>LOC_RISK</code> (<code>0</code> coding tasks)</td><td>Guarantee every member owns at least 2 real coding/test tasks per iteration; verify class LOC conversion sheet in Session 6.</td><td>Dev A &amp; Dev E</td></tr>
<tr><td><code>R-05</code></td><td>Scope creep: teammates start coding Iteration 2 features before <code>UC-03</code> works</td><td>Medium</td><td>High</td><td>Branches or issues appear outside Milestone <code>Iteration 1</code></td><td>Lock In-Scope vs. Out-of-Scope table; park every new idea in the Product Backlog for Iteration 2.</td><td>Dev B</td></tr>
<tr><td><code>R-06</code></td><td>Accidental <code>.env</code> commit or MongoDB Atlas IP block right before OA1 demo</td><td>Low</td><td>High</td><td><code>git status</code> lists <code>.env</code> or API fails DB ping during rehearsal</td><td>Maintain strict <code>.gitignore</code> (Lesson 1.3), rehearse demo 24h early with seeded demo accounts and local fallback plan.</td><td>Dev C</td></tr>
</tbody>
</table>

<p>Below is the copy-ready Markdown template (identical to <code>chay/wdp301-d1-6-lap-ke-hoach-iteration/mau-ke-hoach-iteration-1-clinicbook-g03.md</code>) showing the balanced 13-task Iteration 1 plan produced by our Node.js balancer in Section 6:</p>

<pre><code class="language-text"># Iteration 1 Plan — ClinicBook (Group G03)
- Milestone: Iteration 1 (B7-B18) | Review Iter 1 &amp; Plan Iter 2: B17-B18 (OA1 around B17-B18 — confirm exact date with lecturer)
- Iteration Goal: End-to-end vertical slice UC-05 -&gt; UC-01 -&gt; UC-02 -&gt; UC-03 (Gem) -&gt; UC-04.
- Out of Scope for Iter 1 (deferred to Iter 2): UC-06 Cancel, UC-07 Receptionist Queue, UC-08 Accounts, F-08 Search.

| Task  | UC    | GitLab Issue Summary (&lt;= 1 day)                      | Area     | Owner | Hrs | SP | Depends On | Wave |
|-------|-------|------------------------------------------------------|----------|-------|----:|---:|------------|:----:|
| T-01  | UC-05 | MongoDB schemas &amp; doctor/specialty seed script       | backend  | Dev C |  5h |  3 | -          |  1   |
| T-11  | ALL   | Lock SRS v1.0, OA1 checklist &amp; GitLab Milestone sync | doc      | Dev E |  4h |  2 | -          |  1   |
| T-02  | UC-05 | Doctor CRUD &amp; 30-min shift config API (BR-06)        | backend  | Dev B |  6h |  3 | T-01       |  2   |
| T-03  | UC-02 | Register/Login bcrypt + JWT &amp; role middleware        | backend  | Dev C |  6h |  3 | T-01       |  2   |
| T-04  | UC-01 | Doctor list &amp; available slot calculator API (BR-02)  | backend  | Dev B |  6h |  3 | T-02       |  3   |
| T-08  | UC-02 | SCR-03 Login/Register screens &amp; protected routes     | frontend | Dev D |  6h |  3 | T-03       |  3   |
| T-10  | UC-05 | SCR-09, SCR-10 Admin doctor &amp; shift management UI    | frontend | Dev A |  6h |  3 | T-02       |  3   |
| T-05A | UC-03 | BE booking API, partial unique index &amp; BR-01..04     | backend  | Dev A |  7h |  5 | T-03, T-04 |  4   |
| T-07  | UC-01 | SCR-01, SCR-02 Doctor catalog &amp; free slot picker UI  | frontend | Dev E |  6h |  3 | T-04       |  4   |
| T-05B | UC-03 | SCR-04 Booking confirmation UI &amp; double-click guard  | frontend | Dev D |  6h |  3 | T-05A      |  5   |
| T-05C | UC-03 | Concurrency Promise.all test (201 vs 409) &amp; edge API | qa       | Dev C |  5h |  3 | T-05A      |  5   |
| T-06  | UC-04 | My Appointments API with anti-IDOR filter (BR-05)    | backend  | Dev B |  4h |  2 | T-03,T-05A |  5   |
| T-09  | UC-04 | SCR-05 Patient My Appointments list screen           | frontend | Dev E |  5h |  2 | T-06       |  6   |</code></pre>

<div class="callout ok"><strong>Checklist — What your lecturer checks when grading your Iteration 1 Plan (CQ2.3 &amp; OA1):</strong>
<ol>
  <li><strong>Clear Iteration Goal:</strong> Can the team state in two sentences what complete user journey will run live on screen at On-going Assessment 1?</li>
  <li><strong>Defensible scope rationale:</strong> Did you justify why these features are in Iteration 1 using <em>Value, Dependency, and Risk</em> (not "we guessed")?</li>
  <li><strong>Explicit Open Questions:</strong> Did you list unresolved business or grading questions (including your class LOC conversion guide) to clarify early?</li>
  <li><strong>Granular tasks (&lt;= 1 day):</strong> Are giant features split into reviewable tasks rather than vague 1-week blocks like "Do Frontend"?</li>
  <li><strong>1-to-1 GitLab Issue sync:</strong> Does every row in your plan table match a real GitLab Issue with exactly one <strong>Assignee</strong>, the right <strong>Milestone</strong>, and clear <strong>Labels</strong>?</li>
  <li><strong>Realistic load balance:</strong> Is workload distributed across all 4–6 members without overloading one star coder?</li>
  <li><strong>Fair coding slices for rated LOC:</strong> Does every member own concrete code/screens toward the 180 rated LOC expectation and feel prepared if lecturers or the panel ask individual questions about their part?</li>
  <li><strong>Proactive Risk Register:</strong> Have you named concrete technical, integration, and people risks with early warning signs and owners?</li>
</ol>
</div>

<h3>6. Real Node.js scripts: audit overload &amp; LOC risk, then auto-balance tasks across team members (run for real + real output)</h3>
<p>Talking about "balanced workload" on paper is easy until you actually sum the hours, check skill fit, verify dependencies, and catch who has zero coding tasks. Let us automate this audit with pure Node.js (runs on Node 22 LTS using only built-in <code>node:fs</code>, <code>node:path</code>, and <code>node:url</code> — zero third-party packages required).</p>
<p>Place the four files below in the same folder on your machine (in this workspace they live in <code>chay/wdp301-d1-6-lap-ke-hoach-iteration/</code>). First, here is the data file <code>iteration1-plan-data.json</code> containing our 5 ClinicBook G03 members, their available coding/testing hours for Iteration 1 (illustrative capacities for the build window), a naive <code>draftTasks</code> plan full of classic beginner mistakes, and a cleaned <code>refinedTasks</code> backlog ready for automated balancing:</p>

<pre><code class="language-json">{
  "project": "ClinicBook — Dat lich kham phong kham (Nhom G03)",
  "milestone": "Iteration 1 (B7-B18)",
  "maxTaskHours": 8,
  "overloadRatio": 1.0,
  "nearLimitRatio": 0.9,
  "minCodingTasksPerMember": 1,
  "members": [
    { "id": "dev-a", "name": "Dev A (Leader)",  "skills": ["backend", "frontend", "doc"], "capacityHours": 16 },
    { "id": "dev-b", "name": "Dev B (BA/Dev)",  "skills": ["frontend", "backend", "doc"], "capacityHours": 18 },
    { "id": "dev-c", "name": "Dev C (BE Lead)", "skills": ["backend", "qa"],              "capacityHours": 18 },
    { "id": "dev-d", "name": "Dev D (FE/QA)",   "skills": ["frontend", "qa"],             "capacityHours": 18 },
    { "id": "dev-e", "name": "Dev E (Doc/Dev)", "skills": ["frontend", "qa", "doc"],      "capacityHours": 16 }
  ],
  "draftTasks": [
    { "id": "T-01", "uc": "UC-05", "title": "Schema MongoDB &amp; seed du lieu bac si, chuyen khoa", "area": "backend", "isCoding": true, "hours": 5, "points": 3, "assignee": "dev-c", "dependsOn": [] },
    { "id": "T-02", "uc": "UC-05", "title": "API CRUD bac si &amp; cau hinh ca truc 30 phut (BR-06)", "area": "backend", "isCoding": true, "hours": 6, "points": 3, "assignee": "dev-c", "dependsOn": ["T-01"] },
    { "id": "T-03", "uc": "UC-02", "title": "API dang ky, dang nhap bcrypt/JWT &amp; middleware role", "area": "backend", "isCoding": true, "hours": 6, "points": 3, "assignee": "dev-c", "dependsOn": ["T-01"] },
    { "id": "T-04", "uc": "UC-01", "title": "API danh sach bac si &amp; tinh khung gio trong (BR-02)", "area": "backend", "isCoding": true, "hours": 7, "points": 5, "assignee": "dev-c", "dependsOn": ["T-02"] },
    { "id": "T-05", "uc": "UC-03", "title": "Lam tron bo Dat lich chong trung (BE + FE + test)", "area": "backend", "isCoding": true, "hours": 12, "points": 8, "assignee": "dev-a", "dependsOn": ["T-03", "T-04"] },
    { "id": "T-06", "uc": "UC-04", "title": "API xem lich hen cua toi &amp; chong IDOR (BR-05)", "area": "backend", "isCoding": true, "hours": 4, "points": 2, "assignee": "dev-b", "dependsOn": ["T-03", "T-05"] },
    { "id": "T-07", "uc": "UC-01", "title": "Man hinh SCR-01, SCR-02 xem bac si &amp; gio trong", "area": "frontend", "isCoding": true, "hours": 6, "points": 3, "assignee": "dev-d", "dependsOn": ["T-04"] },
    { "id": "T-08", "uc": "UC-02", "title": "Man hinh SCR-03 dang nhap/dang ky &amp; route bao ve", "area": "frontend", "isCoding": true, "hours": 6, "points": 3, "assignee": "dev-d", "dependsOn": ["T-03", "T-99"] },
    { "id": "T-09", "uc": "UC-04", "title": "Man hinh SCR-05 lich hen cua toi (Patient)", "area": "frontend", "isCoding": true, "hours": 5, "points": 2, "assignee": "dev-b", "dependsOn": ["T-06"] },
    { "id": "T-10", "uc": "ALL",   "title": "Tong hop SRS v1.0 &amp; bien ban hop tren OneDrive", "area": "doc", "isCoding": false, "hours": 4, "points": 2, "assignee": "dev-e", "dependsOn": [] }
  ],
  "refinedTasks": [
    { "id": "T-01",  "uc": "UC-05", "title": "Schema MongoDB &amp; seed du lieu bac si, chuyen khoa", "area": "backend",  "isCoding": true,  "hours": 5, "points": 3, "assignee": "dev-c", "dependsOn": [] },
    { "id": "T-02",  "uc": "UC-05", "title": "API CRUD bac si &amp; cau hinh ca truc 30 phut (BR-06)", "area": "backend",  "isCoding": true,  "hours": 6, "points": 3, "assignee": null,    "dependsOn": ["T-01"] },
    { "id": "T-03",  "uc": "UC-02", "title": "API dang ky, dang nhap bcrypt/JWT &amp; middleware role", "area": "backend",  "isCoding": true,  "hours": 6, "points": 3, "assignee": null,    "dependsOn": ["T-01"] },
    { "id": "T-04",  "uc": "UC-01", "title": "API danh sach bac si &amp; tinh khung gio trong (BR-02)", "area": "backend",  "isCoding": true,  "hours": 6, "points": 3, "assignee": null,    "dependsOn": ["T-02"] },
    { "id": "T-05A", "uc": "UC-03", "title": "BE dat lich chong trung khung gio &amp; BR-01..04 (Vien ngoc)", "area": "backend", "isCoding": true, "hours": 7, "points": 5, "assignee": "dev-a", "dependsOn": ["T-03", "T-04"] },
    { "id": "T-05B", "uc": "UC-03", "title": "Man hinh SCR-04 xac nhan dat lich &amp; chong bam dup", "area": "frontend", "isCoding": true,  "hours": 6, "points": 3, "assignee": null,    "dependsOn": ["T-05A"] },
    { "id": "T-05C", "uc": "UC-03", "title": "Test dong thoi Promise.all (201 vs 409) &amp; bo test ca bien", "area": "qa", "isCoding": true, "hours": 5, "points": 3, "assignee": null, "dependsOn": ["T-05A"] },
    { "id": "T-06",  "uc": "UC-04", "title": "API xem lich hen cua toi &amp; chong IDOR (BR-05)", "area": "backend",  "isCoding": true,  "hours": 4, "points": 2, "assignee": null,    "dependsOn": ["T-03", "T-05A"] },
    { "id": "T-07",  "uc": "UC-01", "title": "Man hinh SCR-01, SCR-02 xem bac si &amp; gio trong", "area": "frontend", "isCoding": true,  "hours": 6, "points": 3, "assignee": null,    "dependsOn": ["T-04"] },
    { "id": "T-08",  "uc": "UC-02", "title": "Man hinh SCR-03 dang nhap/dang ky &amp; route bao ve", "area": "frontend", "isCoding": true,  "hours": 6, "points": 3, "assignee": null,    "dependsOn": ["T-03"] },
    { "id": "T-09",  "uc": "UC-04", "title": "Man hinh SCR-05 lich hen cua toi (Patient)", "area": "frontend", "isCoding": true,  "hours": 5, "points": 2, "assignee": null,    "dependsOn": ["T-06"] },
    { "id": "T-10",  "uc": "UC-05", "title": "Man hinh SCR-09, SCR-10 Admin quan ly bac si &amp; ca truc", "area": "frontend", "isCoding": true, "hours": 6, "points": 3, "assignee": null, "dependsOn": ["T-02"] },
    { "id": "T-11",  "uc": "ALL",   "title": "Chot SRS v1.0, Checklist OA1 &amp; dong bo Milestone GitLab", "area": "doc", "isCoding": false, "hours": 4, "points": 2, "assignee": "dev-e", "dependsOn": [] }
  ]
}</code></pre>

<p>Second, here is the shared planning module <code>planner-engine.mjs</code>. Before looking at the code, here is how it works in three plain sentences:</p>
<ul>
  <li><strong>Ordering tasks into waves (Kahn&#39;s topological sort):</strong> Tasks that depend on nothing go into Wave 1, tasks that depend only on Wave 1 go into Wave 2, and so on — if any tasks wait on each other in a loop, the script flags a circular dependency immediately.</li>
  <li><strong>Auditing the plan (<code>auditPlan</code>):</strong> Checks every task and member for tasks over <code>8h</code>, members over <code>100%</code> capacity (or near limit <code>&gt;= 90%</code> / underloaded <code>&lt; 50%</code>), skill mismatches, and zero-coding <code>LOC_RISK</code>.</li>
  <li><strong>Balancing workload biggest-first (LPT — Longest Processing Time first in <code>balanceTasks</code>):</strong> Assigns the longest coding tasks first, prioritizing anyone who still has zero coding tasks, then picking the skill-matched member with the lowest projected utilization.</li>
</ul>
<div class="callout ok"><strong>Note for beginners:</strong> You do <strong>not</strong> need to read every line of or rewrite <code>planner-engine.mjs</code> below. To run this check on your own WDP301 project, simply copy the files as-is, <strong>edit only <code>iteration1-plan-data.json</code></strong> above with your team&#39;s members and tasks, and run the two Node.js commands.</div>

<pre><code class="language-javascript"><span class="tok-comment">// planner-engine.mjs — Iteration plan auditor, overload detector &amp; skill-aware load balancer</span>
export function checkDependencies(tasks) {
  const byId = new Map(tasks.map((t) =&gt; [t.id, t]));
  const errors = [];
  const inDegree = new Map();
  const dependents = new Map();

  for (const t of tasks) {
    inDegree.set(t.id, 0);
    dependents.set(t.id, []);
  }

  for (const t of tasks) {
    for (const depId of t.dependsOn || []) {
      if (!byId.has(depId)) {
        errors.push(&#96;Task &#36;{t.id} phu thuoc vao ma khong ton tai: &#36;{depId}&#96;);
        continue;
      }
      inDegree.set(t.id, inDegree.get(t.id) + 1);
      dependents.get(depId).push(t.id);
    }
  }

  <span class="tok-comment">// Group tasks into valid execution waves (Kahn topological sort)</span>
  const waves = [];
  let ready = tasks.filter((t) =&gt; inDegree.get(t.id) === 0).map((t) =&gt; t.id);
  let visited = 0;

  while (ready.length &gt; 0) {
    waves.push([...ready]);
    const nextReady = [];
    for (const id of ready) {
      visited++;
      for (const childId of dependents.get(id)) {
        inDegree.set(childId, inDegree.get(childId) - 1);
        if (inDegree.get(childId) === 0) nextReady.push(childId);
      }
    }
    ready = nextReady;
  }

  if (visited !== tasks.length &amp;&amp; errors.length === 0) {
    errors.push('Phat hien vong lap phu thuoc (circular dependency) giua cac task');
  }

  return { errors, waves };
}

export function auditPlan(config, tasks) {
  const memberMap = new Map(
    config.members.map((m) =&gt; [
      m.id,
      { ...m, assignedHours: 0, assignedPoints: 0, taskIds: [], codingCount: 0 },
    ])
  );
  const alerts = [];

  for (const t of tasks) {
    if (t.hours &gt; config.maxTaskHours) {
      alerts.push({
        level: 'ERROR',
        code: 'OVERSIZED_TASK',
        message: &#96;&#36;{t.id} (&#36;{t.hours}h) vuot nguong &#36;{config.maxTaskHours}h/task — can che nho&#96;,
      });
    }
    if (!t.assignee) {
      alerts.push({ level: 'ERROR', code: 'UNASSIGNED_TASK', message: &#96;&#36;{t.id} chua co Assignee&#96; });
      continue;
    }
    const m = memberMap.get(t.assignee);
    if (!m) {
      alerts.push({ level: 'ERROR', code: 'UNKNOWN_MEMBER', message: &#96;&#36;{t.id} gan cho thanh vien khong ton tai: &#36;{t.assignee}&#96; });
      continue;
    }
    if (!m.skills.includes(t.area)) {
      alerts.push({ level: 'WARN', code: 'SKILL_MISMATCH', message: &#96;&#36;{t.id} (&#36;{t.area}) gan cho &#36;{m.name} chua dang ky ky nang nay&#96; });
    }
    m.assignedHours += t.hours;
    m.assignedPoints += t.points;
    m.taskIds.push(t.id);
    if (t.isCoding) m.codingCount++;
  }

  const depResult = checkDependencies(tasks);
  for (const err of depResult.errors) {
    alerts.push({ level: 'ERROR', code: 'BROKEN_DEPENDENCY', message: err });
  }

  const summary = [];
  for (const m of memberMap.values()) {
    const ratio = m.assignedHours / m.capacityHours;
    let status = 'OK';
    if (ratio &gt; config.overloadRatio) {
      status = 'OVERLOAD';
      alerts.push({
        level: 'ERROR',
        code: 'MEMBER_OVERLOAD',
        message: &#96;&#36;{m.name}: &#36;{m.assignedHours}h / &#36;{m.capacityHours}h (&#36;{Math.round(ratio * 100)}%) — QUA TAI&#96;,
      });
    } else if (ratio &gt;= config.nearLimitRatio) {
      status = 'NEAR_LIMIT';
      alerts.push({
        level: 'WARN',
        code: 'NEAR_LIMIT',
        message: &#96;&#36;{m.name}: &#36;{m.assignedHours}h / &#36;{m.capacityHours}h (&#36;{Math.round(ratio * 100)}%) — sat tran&#96;,
      });
    } else if (ratio &lt; 0.5) {
      status = 'UNDERLOAD';
      alerts.push({
        level: 'WARN',
        code: 'MEMBER_UNDERLOAD',
        message: &#96;&#36;{m.name}: &#36;{m.assignedHours}h / &#36;{m.capacityHours}h (&#36;{Math.round(ratio * 100)}%) — thieu tai&#96;,
      });
    }

    if (m.codingCount &lt; config.minCodingTasksPerMember) {
      alerts.push({
        level: 'ERROR',
        code: 'LOC_RISK',
        message: &#96;&#36;{m.name} co &#36;{m.codingCount} task code — RUI RO THIEU LOC (muc tieu 180 LOC quy doi/iteration)&#96;,
      });
    }

    summary.push({
      id: m.id,
      name: m.name,
      assignedHours: m.assignedHours,
      capacityHours: m.capacityHours,
      utilizationPct: Math.round(ratio * 100),
      assignedPoints: m.assignedPoints,
      taskCount: m.taskIds.length,
      codingCount: m.codingCount,
      taskIds: m.taskIds,
      status,
    });
  }

  return { summary, alerts, waves: depResult.waves };
}

export function balanceTasks(config, rawTasks) {
  const tasks = rawTasks.map((t) =&gt; ({ ...t }));
  const state = new Map(config.members.map((m) =&gt; [m.id, { ...m, hours: 0, codingCount: 0 }]));

  <span class="tok-comment">// Account for pre-pinned tasks first</span>
  for (const t of tasks) {
    if (t.assignee &amp;&amp; state.has(t.assignee)) {
      const m = state.get(t.assignee);
      m.hours += t.hours;
      if (t.isCoding) m.codingCount++;
    }
  }

  <span class="tok-comment">// Sort unassigned tasks: coding tasks first, then largest hours first (LPT heuristic)</span>
  const unassigned = tasks
    .filter((t) =&gt; !t.assignee)
    .sort((a, b) =&gt; Number(b.isCoding) - Number(a.isCoding) || b.hours - a.hours);

  const decisions = [];

  for (const task of unassigned) {
    const candidates = [...state.values()].filter(
      (m) =&gt; m.skills.includes(task.area) &amp;&amp; m.hours + task.hours &lt;= m.capacityHours
    );

    if (candidates.length === 0) {
      decisions.push(&#96;&#36;{task.id} (&#36;{task.area}, &#36;{task.hours}h) -&gt; KHONG TIM THAY NGUOI DU TAI&#96;);
      continue;
    }

    candidates.sort((a, b) =&gt; {
      if (task.isCoding) {
        const aNeedCode = a.codingCount &lt; config.minCodingTasksPerMember ? 0 : 1;
        const bNeedCode = b.codingCount &lt; config.minCodingTasksPerMember ? 0 : 1;
        if (aNeedCode !== bNeedCode) return aNeedCode - bNeedCode;
      }
      const aRatio = (a.hours + task.hours) / a.capacityHours;
      const bRatio = (b.hours + task.hours) / b.capacityHours;
      return aRatio - bRatio;
    });

    const chosen = candidates[0];
    const beforePct = Math.round((chosen.hours / chosen.capacityHours) * 100);
    task.assignee = chosen.id;
    chosen.hours += task.hours;
    if (task.isCoding) chosen.codingCount++;
    const afterPct = Math.round((chosen.hours / chosen.capacityHours) * 100);

    decisions.push(&#96;&#36;{task.id} [&#36;{task.area}, &#36;{task.hours}h] -&gt; &#36;{chosen.name} (&#36;{beforePct}% -&gt; &#36;{afterPct}%)&#96;);
  }

  return { tasks, decisions };
}</code></pre>

<p>Third, run Script 1 (<code>node 01-kiem-can-tai-va-canh-bao.mjs</code>) against the naive <code>draftTasks</code> plan to see every hidden planning failure exposed immediately:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-kiem-can-tai-va-canh-bao.mjs — Audit the initial draft Iteration 1 plan</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditPlan } from './planner-engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'iteration1-plan-data.json'), 'utf8')
);

const result = auditPlan(data, data.draftTasks);

console.log(&#96;=== KIEM TRA KE HOACH NHAP: &#36;{data.project} ===&#96;);
console.log(&#96;Milestone: &#36;{data.milestone} | Nguong task &lt;= &#36;{data.maxTaskHours}h&#92;n&#96;);

console.log('Thanh vien        | Gio giao | Ty le | SP | Task (Code) | Trang thai');
console.log('------------------+----------+-------+----+-------------+-----------');
for (const m of result.summary) {
  const row = [
    m.name.padEnd(17),
    &#96;&#36;{m.assignedHours}h/&#36;{m.capacityHours}h&#96;.padStart(8),
    &#96;&#36;{m.utilizationPct}%&#96;.padStart(5),
    String(m.assignedPoints).padStart(2),
    &#96;&#36;{m.taskCount} (&#36;{m.codingCount} code)&#96;.padEnd(11),
    m.status,
  ];
  console.log(row.join(' | '));
}

console.log(&#96;&#92;nCanh bao phat hien (&#36;{result.alerts.length}):&#96;);
for (const a of result.alerts) {
  console.log(&#96;- [&#36;{a.level}] &#36;{a.code}: &#36;{a.message}&#96;);
}

const errorCount = result.alerts.filter((a) =&gt; a.level === 'ERROR').length;
console.log(&#96;&#92;nKet luan: &#36;{errorCount &gt; 0 ? &#96;CHUA DAT (&#36;{errorCount} loi nang can sua truoc khi chot)&#96; : 'DAT'}&#96;);</code></pre>

<div class="out">=== KIEM TRA KE HOACH NHAP: ClinicBook — Dat lich kham phong kham (Nhom G03) ===
Milestone: Iteration 1 (B7-B18) | Nguong task &lt;= 8h

Thanh vien        | Gio giao | Ty le | SP | Task (Code) | Trang thai
------------------+----------+-------+----+-------------+-----------
Dev A (Leader)    |  12h/16h |   75% |  8 | 1 (1 code)  | OK
Dev B (BA/Dev)    |   9h/18h |   50% |  4 | 2 (2 code)  | OK
Dev C (BE Lead)   |  24h/18h |  133% | 14 | 4 (4 code)  | OVERLOAD
Dev D (FE/QA)     |  12h/18h |   67% |  6 | 2 (2 code)  | OK
Dev E (Doc/Dev)   |   4h/16h |   25% |  2 | 1 (0 code)  | UNDERLOAD

Canh bao phat hien (5):
- [ERROR] OVERSIZED_TASK: T-05 (12h) vuot nguong 8h/task — can che nho
- [ERROR] BROKEN_DEPENDENCY: Task T-08 phu thuoc vao ma khong ton tai: T-99
- [ERROR] MEMBER_OVERLOAD: Dev C (BE Lead): 24h / 18h (133%) — QUA TAI
- [WARN] MEMBER_UNDERLOAD: Dev E (Doc/Dev): 4h / 16h (25%) — thieu tai
- [ERROR] LOC_RISK: Dev E (Doc/Dev) co 0 task code — RUI RO THIEU LOC (muc tieu 180 LOC quy doi/iteration)

Ket luan: CHUA DAT (4 loi nang can sua truoc khi chot)</div>

<p>Look at how four silent disasters jumped out in one second: <code>T-05 (12h)</code> exceeded the 1-day limit, <code>T-08</code> pointed at a phantom dependency <code>T-99</code>, <code>Dev C</code> was overloaded at <code>133%</code>, and <code>Dev E</code> had <code>0</code> coding tasks (guaranteed <code>LOC_RISK</code>!). Now slice <code>T-05</code> into <code>T-05A</code> (7h BE), <code>T-05B</code> (6h FE), and <code>T-05C</code> (5h QA), fix <code>T-08</code>&#39;s dependency, pin only three anchor tasks, and run Script 2 (<code>node 02-phan-bo-can-tai-tu-dong.mjs</code>) to balance the remaining 10 tasks automatically:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-phan-bo-can-tai-tu-dong.mjs — Auto-balance refined Iteration 1 tasks &amp; verify waves</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditPlan, balanceTasks } from './planner-engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'iteration1-plan-data.json'), 'utf8')
);

const { tasks, decisions } = balanceTasks(data, data.refinedTasks);
const result = auditPlan(data, tasks);

console.log(&#96;=== PHAN BO CAN TAI TU DONG: &#36;{data.project} ===&#96;);
console.log(&#96;Milestone: &#36;{data.milestone} | Tong task sau khi che nho: &#36;{tasks.length}&#92;n&#96;);

console.log('Nhat ky phan bo task chua co chu:');
for (const line of decisions) {
  console.log(&#96;  * &#36;{line}&#96;);
}

console.log('&#92;nBang tai sau khi can bang:');
console.log('Thanh vien        | Gio giao | Ty le | SP | Task (Code) | Danh sach ma task');
console.log('------------------+----------+-------+----+-------------+------------------');
for (const m of result.summary) {
  const row = [
    m.name.padEnd(17),
    &#96;&#36;{m.assignedHours}h/&#36;{m.capacityHours}h&#96;.padStart(8),
    &#96;&#36;{m.utilizationPct}%&#96;.padStart(5),
    String(m.assignedPoints).padStart(2),
    &#96;&#36;{m.taskCount} (&#36;{m.codingCount} code)&#96;.padEnd(11),
    m.taskIds.join(', '),
  ];
  console.log(row.join(' | '));
}

console.log('&#92;nThu tu thuc thi theo phu thuoc (Dependency Waves):');
result.waves.forEach((wave, idx) =&gt; {
  console.log(&#96;  Dot &#36;{idx + 1}: &#36;{wave.join(', ')}&#96;);
});

const errorCount = result.alerts.filter((a) =&gt; a.level === 'ERROR').length;
const warnCount = result.alerts.filter((a) =&gt; a.level === 'WARN').length;
console.log(&#96;&#92;nKiem tra lai: &#36;{errorCount} loi nang, &#36;{warnCount} canh bao nhe.&#96;);
for (const a of result.alerts) {
  console.log(&#96;- [&#36;{a.level}] &#36;{a.code}: &#36;{a.message}&#96;);
}
console.log(&#96;Ket luan: &#36;{errorCount === 0 ? 'DAT — san sang tao Issue tren GitLab cho Milestone Iteration 1' : 'CHUA DAT'}&#96;);</code></pre>

<div class="out">=== PHAN BO CAN TAI TU DONG: ClinicBook — Dat lich kham phong kham (Nhom G03) ===
Milestone: Iteration 1 (B7-B18) | Tong task sau khi che nho: 13

Nhat ky phan bo task chua co chu:
  * T-02 [backend, 6h] -&gt; Dev B (BA/Dev) (0% -&gt; 33%)
  * T-03 [backend, 6h] -&gt; Dev C (BE Lead) (28% -&gt; 61%)
  * T-04 [backend, 6h] -&gt; Dev B (BA/Dev) (33% -&gt; 67%)
  * T-05B [frontend, 6h] -&gt; Dev D (FE/QA) (0% -&gt; 33%)
  * T-07 [frontend, 6h] -&gt; Dev E (Doc/Dev) (25% -&gt; 63%)
  * T-08 [frontend, 6h] -&gt; Dev D (FE/QA) (33% -&gt; 67%)
  * T-10 [frontend, 6h] -&gt; Dev A (Leader) (44% -&gt; 81%)
  * T-05C [qa, 5h] -&gt; Dev C (BE Lead) (61% -&gt; 89%)
  * T-09 [frontend, 5h] -&gt; Dev E (Doc/Dev) (63% -&gt; 94%)
  * T-06 [backend, 4h] -&gt; Dev B (BA/Dev) (67% -&gt; 89%)

Bang tai sau khi can bang:
Thanh vien        | Gio giao | Ty le | SP | Task (Code) | Danh sach ma task
------------------+----------+-------+----+-------------+------------------
Dev A (Leader)    |  13h/16h |   81% |  8 | 2 (2 code)  | T-05A, T-10
Dev B (BA/Dev)    |  16h/18h |   89% |  8 | 3 (3 code)  | T-02, T-04, T-06
Dev C (BE Lead)   |  16h/18h |   89% |  9 | 3 (3 code)  | T-01, T-03, T-05C
Dev D (FE/QA)     |  12h/18h |   67% |  6 | 2 (2 code)  | T-05B, T-08
Dev E (Doc/Dev)   |  15h/16h |   94% |  7 | 3 (2 code)  | T-07, T-09, T-11

Thu tu thuc thi theo phu thuoc (Dependency Waves):
  Dot 1: T-01, T-11
  Dot 2: T-02, T-03
  Dot 3: T-04, T-10, T-08
  Dot 4: T-05A, T-07
  Dot 5: T-05B, T-05C, T-06
  Dot 6: T-09

Kiem tra lai: 0 loi nang, 1 canh bao nhe.
- [WARN] NEAR_LIMIT: Dev E (Doc/Dev): 15h / 16h (94%) — sat tran
Ket luan: DAT — san sang tao Issue tren GitLab cho Milestone Iteration 1</div>

<p>Read that result like a real Team Leader: <strong>0 critical errors</strong>, every single member now owns <strong>2–3 concrete coding/testing tasks</strong> (removing the zero-code LOC hazard), every task is <code>&lt;= 7h</code>, and the 6 Dependency Waves tell the team immediately that <code>T-01</code> (Schema) and <code>T-02/T-03</code> (Doctor Shifts &amp; Auth) must merge first so nobody sits blocked. Even better, the soft warning <code>NEAR_LIMIT: Dev E (94%)</code> reminds the Leader to keep <code>Dev D</code> (currently at <code>67%</code>) ready as a safety buffer if OA1 documentation edits grow heavier.</p>

<h3>🎯 What the lecturer asks</h3>
<p>In Sessions 5–6 and during the 45-minute On-going Assessment 1 review, lecturers test whether your team planned with engineering judgment instead of copying a schedule. Study these four real review questions (anchored on <strong>CQ2.3</strong> and <strong>CQ1.3</strong>) plus two scenario checks:</p>

<ol>
  <li><strong>Question 1 (CQ2.3 — Scope selection &amp; open questions): "Why did you choose these 5 Use Cases for Iteration 1 instead of including Receptionist check-in or Patient cancellation? And what is still unclear?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "We filtered our Product Backlog by three criteria: Value, Dependency, and Risk. <code>UC-05</code> (doctors &amp; shifts) and <code>UC-02</code> (auth) are mandatory dependencies; <code>UC-01</code>, <code>UC-03</code>, and <code>UC-04</code> complete a vertical slice so we can demo a real end-to-end booking flow at OA1. We pulled <code>UC-03</code> (preventing double-booking) into Iteration 1 because it carries our highest concurrency risk. Cancellation (<code>UC-06</code>) and Receptionist queue (<code>UC-07</code>) depend on stable booking records, so they move cleanly to Iteration 2. Four points remain open for your confirmation today: our class LOC conversion table, whether OA1 requires cloud deployment, whether doctor sudden leave belongs in Iter 1 or Iter 2, and the exact grading date for OA1 around Sessions 17–18."</li>
      <li><strong>Weak answer:</strong> "We picked the first 5 features on our list because they seemed quick. Everything is clear, we have no questions."</li>
      <li><strong>Why:</strong> Saying "no questions" signals shallow analysis, and picking "easy" items leaves the riskiest core feature unbuilt until it is too late to fix.</li>
    </ul>
  </li>
  <li><strong>Question 2 (CQ1.3 — Task granularity &amp; GitLab tracking): "How do you split work and track whether someone is falling behind before it hurts the demo?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "Every User Story is sliced into tasks of at most 1 day (4–7 hours). Each task is one GitLab Issue with exactly one Assignee, attached to Milestone <code>Iteration 1</code>, tagged by <code>type::</code>, <code>area::</code>, and <code>priority::</code>, plus an hour estimate. On our GitLab Issue Board, if any card stays in <code>In Progress</code> past 2 days without commits or an MR, we surface it in our 15-minute stand-up and pair or reassign early."</li>
      <li><strong>Weak answer:</strong> "We divided the modules in Zalo chat: A does backend, B does frontend, and we will merge everything two days before OA1."</li>
      <li><strong>Why:</strong> Chat assignments leave no auditable Tasks/Issues Log (which FLM explicitly grades) and hide blockers until the final 48 hours.</li>
    </ul>
  </li>
  <li><strong>Question 3 (LOC fairness &amp; individual readiness): "How does your Iteration 1 plan make sure your Documentation owner and Team Leader still meet the 180 rated LOC expectation?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "We understand rated LOC is assessed on screen/function complexity and quality, not raw line counts, and we will follow your exact conversion sheet. Because lecturers or the panel may ask any member directly about the code they wrote, our plan requires every member — including our Leader (<code>T-05A</code> booking backend + <code>T-10</code> Admin UI) and Doc owner (<code>T-07</code> doctor/slot screens + <code>T-09</code> My Appointments screen) — to own at least two real coding tasks and be ready to explain their own Merge Requests."</li>
      <li><strong>Weak answer:</strong> "Our Doc member writes SRS and slides in Iteration 1 and will code later in Iteration 3."</li>
      <li><strong>Why:</strong> Deferring a member&#39;s coding to Iteration 3 leaves them with zero rated LOC at OA1 and OA2, and forces rushed, low-quality code right before the final defense.</li>
    </ul>
  </li>
  <li><strong>Question 4 (Mid-iteration overload &amp; risk response): "What happens if Dev C gets sick or faces two exams during Sessions 11–14 while holding critical backend tasks?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "Because our dependency wave check shows <code>T-01</code> and <code>T-03</code> unlock downstream screens, we track them first in Waves 1–2. If Dev C gets sick or flags a delay in stand-up, Dev A or Dev B (both have backend skills) steps in to take <code>T-03</code> or <code>T-05C</code>, while Dev D (currently at 67% with frontend/QA skills) takes <code>T-07</code> or <code>T-09</code> from Dev E (or <code>T-10</code> from Dev A) so the rest of the team frees hours for critical tasks — and if total team capacity still drops, we de-scope a lower-priority screen rather than merging untested code."</li>
      <li><strong>Weak answer:</strong> "We will wait until Dev C finishes their exams and pull an all-nighter before OA1."</li>
      <li><strong>Why:</strong> Hoping for a last-minute miracle violates risk management and usually breaks integration on demo day.</li>
    </ul>
  </li>
</ol>

<p><strong>Quick scenario self-check (2 questions):</strong></p>
<ul>
  <li><strong>Scenario A:</strong> During Planning Poker for "Receptionist Daily Queue &amp; Check-in (<code>UC-07</code>)", four members reveal <code>13</code> and one reveals <code>8</code>. What is the <em>best</em> next action? <em>(1) Put <code>13</code> on the board and assign it to one person for the whole week · (2) Force everyone to change their vote to <code>5</code> so it looks smaller · (3) Discuss the high/low reasoning, then split <code>UC-07</code> into smaller stories such as View Daily Queue, Confirm/Check-in, and Create Walk-in before assigning &lt;= 1-day tasks.)</em> <strong>Answer: (3)</strong> — a score of <code>8</code> or <code>13</code> is a structural signal that the story is too big and hides multiple workflows.</li>
  <li><strong>Scenario B:</strong> Two days before OA1, a student copies a 150-line form file four times with minor label tweaks instead of extracting one shared component so their Git diff looks larger for LOC. What is the real consequence? <em>(1) Guaranteed maximum 180 LOC · (2) Lower quality rating because WDP301 evaluates rated LOC by complexity and quality, plus risk of struggling if a lecturer asks you to explain the design.)</em> <strong>Answer: (2)</strong> — raw line inflation hurts quality and never replaces genuine feature complexity.</li>
</ul>

<h3>How companies do this in practice</h3>
<p>The workflow you just practiced in WDP301 maps almost directly onto how software companies run real deliveries — with two common flavors you will meet in OJT and your first job:</p>
<ul>
  <li><strong>Product teams (Scrum / Agile):</strong> Before each 2-week Sprint, the Product Owner and engineers hold a <em>Backlog Refinement</em> session to clarify Acceptance Criteria and estimate Story Points via Planning Poker. Instead of guessing how many hours the team can handle forever, product teams measure actual <strong>Velocity</strong> (how many Story Points the team truly finished in previous Sprints) to set realistic capacity for the next Sprint (learn more in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-2-planning-retro">Agile Teamwork Lesson 6.2</a>). Everything lives on a board — Jira, Linear, GitLab Boards, or custom internal tools.</li>
  <li><strong>Outsourcing &amp; enterprise delivery (such as FPT Software projects):</strong> Fixed-price or client-milestone projects often pair Agile iterations with a <strong>WBS (Work Breakdown Structure)</strong> estimated in <strong>man-days</strong> (including explicit buffers for code review, bug fixing, and Q&amp;A with the client). Learning both Story Points and concrete hour/man-day task splits right now prepares you smoothly for OJT — see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-6-uoc-luong-man-day">Agile Teamwork Lesson 9.6 (Man-day Estimation &amp; WBS)</a>.</li>
</ul>
<div class="note-ct"><strong>Real-world connection on cuongthai.com:</strong> On <code>cuongthai.com</code>, development tasks are organized in a custom Jira-style tool called <strong>CT Work</strong> (with boards, sprints, issues, and reviews) rather than scattered chat messages. Keeping every task scoped to one issue with a clear owner and status makes it obvious what is ready to review and what is blocked — the exact habit you are practicing with GitLab Milestones and Issue Boards here (see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">Agile Teamwork Lesson 2.4 — Operating on CT Work</a>).</div>

<h3>What interviewers will ask</h3>
<p>During OJT interviews at FPT Software or junior fullstack interviews, interviewers love asking about project planning because it reveals whether you actually collaborated or just watched teammates work. Prepare concise answers using the <strong>STAR</strong> framework (<em>Situation &rarr; Task &rarr; Action &rarr; Result</em> — replace the placeholders below with real facts from your own project):</p>
<ol>
  <li><strong>"How did your team estimate and split tasks in your university web project?"</strong>
    <br><em>Sample STAR answer:</em> <strong>(S)</strong> In our WDP301 MERN project with [5] teammates across 4 iterations, our first draft plan had one giant 12-hour task and overloaded our backend lead. <strong>(T)</strong> As [role], I needed to make Iteration 1 predictable and ensure every member owned real code. <strong>(A)</strong> We ran Planning Poker anchored on a 2-point reference story, sliced every feature into &lt;= 1-day GitLab Issues with single assignees and labels, and audited workload and dependencies with a Node script before starting. <strong>(R)</strong> Everyone shipped their slice on time and we demoed the full booking vertical slice cleanly at our first review.</li>
  <li><strong>"Tell me about a time your team realized a task was underestimated or someone fell behind."</strong>
    <br><em>Sample STAR answer:</em> <strong>(S)</strong> Midway through Iteration 1, our core booking concurrency task took longer than expected because edge-case validation surfaced extra rules. <strong>(T)</strong> We had to protect our demo deadline without sacrificing test quality. <strong>(A)</strong> Because we tracked small issues on our GitLab Board and spotted the blocker within 24 hours, we moved one lower-priority UI polish item to Iteration 2 and reallocated a teammate with buffer capacity to write the concurrency tests in parallel. <strong>(R)</strong> The core feature merged cleanly with automated tests before feature freeze.</li>
  <li><strong>"Why do you prefer vertical slicing over building the entire backend before touching the frontend?"</strong>
    <br><em>Sample STAR answer:</em> Building a thin vertical slice exposes API contract mismatches, auth issues, and UX gaps in Week 2 instead of Week 8, guarantees a live runnable demo at every checkpoint, and ensures every teammate understands how their code connects end-to-end.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Build your real Iteration 1 Backlog:</strong> Open the ongoing project you chose in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a> (and your SRS from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a>). Select 3–5 Use Cases that form one runnable <strong>vertical slice</strong> for Iteration 1, and list 2–3 <strong>Open Questions</strong> to ask your lecturer (including your class LOC conversion sheet).</li>
  <li><strong>Run a 10-minute estimation &amp; slicing pass:</strong> Pick one small Reference Story (<code>2 SP</code>), score your Iteration 1 stories, and split every story rated <code>&gt;= 8 SP</code> into concrete tasks of <code>&lt;= 8h</code>. <em>(Solo Mode: first estimate with your Dev hat, then re-check every edge case with your QA/Reviewer hat and keep the safer estimate.)</em></li>
  <li><strong>Audit and auto-balance with Node.js:</strong> Copy <code>planner-engine.mjs</code>, <code>01-kiem-can-tai-va-canh-bao.mjs</code>, and <code>02-phan-bo-can-tai-tu-dong.mjs</code> into your project&#39;s <code>scripts/</code> or planning folder, replace <code>iteration1-plan-data.json</code> with your own team&#39;s members (or 3–4 virtual role buckets if working solo) and tasks, then run both scripts.</li>
  <li><strong>Create real GitLab Issues:</strong> Turn your balanced task table into real Issues on your GitLab repo, each with exactly one <strong>Assignee</strong>, Milestone <code>Iteration 1</code>, 3-axis <strong>Labels</strong>, and <code>/estimate</code>.</li>
  <li><strong>Save your Risk Register to OneDrive:</strong> Adapt <code>mau-ke-hoach-iteration-1-clinicbook-g03.md</code> with at least 4 project-specific risks and store it under <code>02_Planning/</code>.</li>
</ol>
<p><strong>Done when:</strong> Running <code>node 02-phan-bo-can-tai-tu-dong.mjs</code> on your own project JSON prints <code>0 loi nang</code> (0 oversized tasks, 0 broken dependencies, 0 overloaded members, 0 <code>LOC_RISK</code> members), and your GitLab Milestone <code>Iteration 1</code> displays all balanced issues with Assignee and Labels set. You are then ready to consolidate everything in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Lesson 1.7 (Chapter 1 Lab &amp; Project Milestone 1)</a> and monitor execution later in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Lesson 6.4</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Product Backlog</span><span class="v">The single prioritized master list of all User Stories, features, and fixes planned across the entire project.</span></div>
  <div class="kv"><span class="k">Iteration / Sprint Backlog</span><span class="v">The realistic subset of top-priority backlog items and &lt;= 1-day tasks committed for the current iteration.</span></div>
  <div class="kv"><span class="k">Vertical Slice</span><span class="v">Building a thin end-to-end user flow (DB + API + UI) so every iteration produces real demoable software.</span></div>
  <div class="kv"><span class="k">T-shirt Sizing</span><span class="v">Fast, coarse relative sizing (<code>XS, S, M, L, XL</code>) used for early backlog prioritization before detailed breakdown.</span></div>
  <div class="kv"><span class="k">Story Point</span><span class="v">A relative Fibonacci measure (<code>1, 2, 3, 5, 8, 13</code>) combining effort, complexity, and uncertainty against a baseline story.</span></div>
  <div class="kv"><span class="k">Planning Poker</span><span class="v">A team estimation technique using simultaneous card reveals to eliminate Anchoring Bias and uncover hidden edge cases.</span></div>
  <div class="kv"><span class="k">Anchoring Bias</span><span class="v">The cognitive trap where the first number spoken aloud pulls everyone else&#39;s estimate toward it.</span></div>
  <div class="kv"><span class="k">Rated LOC (180 / 720)</span><span class="v">FPTU WDP301&#39;s quality- and complexity-adjusted LOC target per student (180 per On-going, 720 for Final — ask your lecturer for the conversion sheet).</span></div>
  <div class="kv"><span class="k">Dependency Wave</span><span class="v">A topological execution layer showing which tasks can run in parallel once their prerequisites merge.</span></div>
  <div class="kv"><span class="k">Risk Register</span><span class="v">A living table tracking project risks, likelihood, impact, early warning signs, mitigation actions, and owners.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Scope Iteration 1 with three lenses (CQ2.3):</strong> Pick a thin <strong>vertical slice</strong> justified by <em>Value</em>, <em>Dependency</em>, and <em>Risk</em> (pulling your hardest "Gem" early), and explicitly list <strong>Open Questions</strong> for your lecturer.</li>
  <li><strong>Estimate relatively, never fake precision:</strong> Use <strong>T-shirt Sizing</strong> for rough triage, <strong>Story Points (Fibonacci)</strong> anchored on a <code>2 SP</code> reference story, and <strong>Planning Poker</strong> to prevent Anchoring Bias; split any story rated <code>&gt;= 8 SP</code>.</li>
  <li><strong>Keep every task &lt;= 1 day on GitLab:</strong> Every task is one GitLab Issue with one <strong>Assignee</strong>, Milestone <code>Iteration 1</code>, 3-axis regular <strong>Labels</strong> (keeping one label per axis by team convention on GitLab Free), and <code>/estimate</code>.</li>
  <li><strong>Respect the real FLM LOC rule:</strong> The 180/720 LOC ceiling is <em>rated LOC</em> based on screen/function complexity and quality — never raw copy-paste line inflation. Ask your lecturer for the class conversion sheet and guarantee every member owns real code every iteration.</li>
  <li><strong>Manage risks before they explode:</strong> Pair your task plan with a <strong>Risk Register</strong> and an FLM session schedule that reserves Sessions 15–16 for integration, cross-testing, and feature freeze.</li>
  <li><strong>Automate sanity checks:</strong> Run your Node.js audit &amp; balancer script before locking the plan to eliminate oversized tasks, broken dependencies, overloaded stars, and zero-code LOC traps.</li>
</ul>

<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (Ken Schwaber &amp; Jeff Sutherland)</span><span class="lc-sub">Official reference for Product Backlog, Sprint/Iteration Planning, and Increment goals (11/2020 edition).</span></span>
</a>
<a class="link-card" href="https://agilemanifesto.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Manifesto for Agile Software Development</span><span class="lc-sub">The foundational 2001 values explaining why working software in short iterations beats rigid upfront plans.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation — Plan (Issues, Milestones &amp; Boards)</span><span class="lc-sub">How to configure Milestones, Labels, quick actions (/estimate, /assign), and Issue Boards on GitLab (and verify tier availability).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in node:fs, node:path, and node:url modules used in the automated load-balancing scripts.</span></span>
</a>
<a class="link-card" href="/courses/agile-teamwork/learn?lessonSlug=agl-2-3-uoc-luong">
  <span class="lc-ico">🃏</span>
  <span class="lc-body"><span class="lc-title">Deep dive: Story Points &amp; Planning Poker (Agile Teamwork 2.3)</span><span class="lc-sub">Practice estimation trade-offs, velocity, and real team planning scenarios in the dedicated /courses track.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 1 · Bài 1.6 · Khởi tạo &amp; Lập kế hoạch Iteration 1 (FLM Buổi 5–6 · CLO1, CLO4, CLO5 · CQ2.3)</span>
<h2>Lập kế hoạch Iteration 1 như một đội phần mềm thật: backlog, ước lượng, chia task ≤ 1 ngày, luật 180 LOC và cân tải bằng Node.js</h2>
<p class="lead">Có một bản SRS gọn gàng chưa tự động biến thành phần mềm chạy được. Phần lớn nhóm sinh viên lần đầu làm đồ án mất điểm ở On-going Assessment 1 không phải vì code dở, mà vì lập kế hoạch sai ngay từ Tuần 2: ôm quá nhiều tính năng, viết task mơ hồ kéo dài 4 ngày, dồn hết phần lõi cho bạn code giỏi nhất còn bạn làm tài liệu thì không có dòng code nào, để rồi hai đêm trước buổi chấm ghép mãi không chạy. Trong bài này bạn sẽ học cách biến User Story thành <strong>Product Backlog</strong> (danh sách việc sản phẩm) có thứ tự ưu tiên, chốt <strong>phạm vi Iteration 1</strong> theo 3 tiêu chí giá trị · phụ thuộc · rủi ro (trả lời thẳng câu hỏi kiến tạo <strong>CQ2.3</strong>), ước lượng bằng <strong>T-shirt Sizing</strong> (cỡ áo), <strong>Story Point</strong> (điểm câu chuyện) và <strong>Planning Poker</strong> (bài poker ước lượng), chẻ story thành <strong>task ≤ 1 ngày</strong> gắn <strong>GitLab Issue</strong> đủ Assignee + Milestone + Label, hiểu đúng luật <strong>180/720 LOC quy đổi</strong> theo FLM, lập <strong>Kế hoạch Iteration 1 + Ma trận rủi ro</strong> nộp được ngay, và chạy thật bộ script Node.js tự động bắt quá tải, task quá khổ, rủi ro thiếu LOC rồi phân bổ cân tải cho cả nhóm.</p>

<div class="callout ok"><strong>Vị trí bài này trong giáo trình WDP301 (FLM):</strong> Bài bám trực tiếp <strong>Buổi 5–6</strong> của syllabus <strong>sylID 12037</strong> (cuối pha <strong>INITIATION</strong>: giới thiệu yêu cầu dự án và <strong>lập kế hoạch Iteration 1</strong>) và điều phối toàn bộ <strong>Buổi 7–18</strong> (pha <strong>CONSTRUCTION — Iteration 1</strong>, với mốc review Iteration 1 &amp; lập kế hoạch Iteration 2 ở <strong>Buổi 17–18</strong>; <strong>On-going Assessment 1</strong> — 20% điểm môn, 45 phút/nhóm — diễn ra quanh Buổi 17–18, cần hỏi giảng viên ngày chấm cụ thể). Bài rèn trực tiếp <strong>CLO1</strong> (chốt phạm vi yêu cầu thực tế), <strong>CLO4</strong> (kỷ luật lập kế hoạch, chia việc và theo dõi trên GitLab) và <strong>CLO5</strong> (giải trình phạm vi và điểm chưa rõ trước giảng viên). Bài trả lời thẳng câu hỏi kiến tạo <strong>CQ2.3</strong> (<em>"Kế hoạch Iteration 1 của nhóm là gì: chọn chức năng nào, vì sao chọn, và còn điểm nào chưa rõ?"</em>), đồng thời nối liền <strong>CQ1.3</strong> (giao &amp; theo dõi task) và <strong>CQ7.1</strong> (màn hình nào xong để demo). Bạn nên hoàn thành <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a> (GitLab Milestone &amp; Label), <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a> (User Story &amp; MoSCoW) và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a> (SRS) trước khi đọc bài này. Muốn học sâu thêm về nghi thức Scrum và kỹ thuật ước lượng ngoài doanh nghiệp, bạn học tiếp ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-1-2-scrum">khoá Agile Teamwork Bài 1.2 (Scrum)</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-3-uoc-luong">Bài 2.3 (Story Point &amp; Planning Poker)</a>.</div>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d1-6-lap-ke-hoach-iteration-a1.webp" alt="Minh họa quy trình lập kế hoạch iteration gồm bốn chặng: cột thẻ backlog được lọc theo giá trị, phụ thuộc và rủi ro vào khung iteration, chẻ nhỏ thành các thẻ task đồng đều và phân bổ cân bằng cho năm thành viên trên cân đĩa cân đối"></p>

<h3>1. Từ User Story sang Product Backlog — chọn phạm vi Iteration 1 theo giá trị, phụ thuộc và rủi ro (CQ2.3)</h3>
<p>Hãy hình dung bạn nấu một bữa tiệc 5 món cho khách tới lúc 7 giờ tối. Bạn không lao vào bếp thái nguyên liệu của cả 5 món cùng một lúc rồi cầu mong tất cả chín đúng giờ. Thay vào đó, bạn ghi trọn <em>thực đơn cả bữa</em> (mọi món cần nấu), chọn trước món khai vị và món chính quan trọng nhất để khách ăn được ngay đợt đầu, kiểm tra món nào phải sơ chế trước (phụ thuộc), và nấu thử trước phần nước sốt khó nhất (rủi ro) để nếu hỏng còn kịp cứu.</p>
<p>Đội phần mềm làm y hệt như vậy bằng hai danh sách sống. Lưu ý thuật ngữ: trong <strong>Scrum Guide</strong> (bản hiện hành 11/2020), mỗi vòng lặp ngắn gọi là <strong>Sprint</strong> (chặng nước rút), còn giáo trình FLM WDP301 gọi là <strong>Iteration</strong> (vòng lặp) — hai từ này tương ứng nhau, đều chỉ một chu kỳ ngắn xây dựng → kiểm thử → demo lấy góp ý:</p>
<ul>
  <li><strong>Product Backlog (danh sách việc toàn sản phẩm):</strong> Một danh sách tổng duy nhất, sắp theo thứ tự ưu tiên từ cao xuống thấp, chứa toàn bộ User Story (câu chuyện người dùng), chức năng, lỗi cần sửa và nền kỹ thuật cho cả 4 iteration. Các mục ở trên cùng phải rõ ràng, sẵn sàng code; các mục ở dưới có thể để ở mức khái quát rồi làm rõ dần ở iteration sau.</li>
  <li><strong>Iteration Backlog (danh sách việc của riêng vòng lặp này — tương đương Sprint Backlog):</strong> Tập con thực tế rút từ phần trên cùng của Product Backlog mà nhóm cam kết hoàn thành và demo được ở <em>riêng</em> iteration hiện tại (Iteration 1: Buổi 7–18; On-going Assessment 1 diễn ra quanh Buổi 17–18 khi review Iteration 1 — hỏi giảng viên ngày chấm cụ thể), được chẻ nhỏ thành từng task cụ thể trên GitLab.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gom Story &amp; SRS</span><span class="lz-d">Đưa toàn bộ <code>US-xx</code>, <code>F-xx</code>, <code>UC-xx</code> và nhãn MoSCoW từ Bài 1.4–1.5 vào một Product Backlog có thứ tự.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lọc qua 3 thấu kính</span><span class="lz-d">Soi từng mục ứng viên qua <strong>Giá trị</strong>, <strong>Phụ thuộc</strong> và <strong>Rủi ro</strong> để chốt Mục tiêu Iteration 1 (Iteration Goal).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ước lượng &amp; chẻ nhỏ</span><span class="lz-d">Định cỡ tương đối (T-shirt / Story Point), rồi chẻ mỗi story được chọn thành các task cụ thể tối đa 1 ngày.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cân tải &amp; chốt Issue</span><span class="lz-d">Tạo GitLab Issue gắn Milestone <code>Iteration 1</code>, kiểm tra quá tải &amp; công bằng LOC, ghi rõ danh sách Điểm chưa rõ.</span></div>
</div>

<p>Khi giảng viên hỏi <strong>CQ2.3</strong> (<em>"Nhóm chọn chức năng nào cho Iteration 1, vì sao chọn, và còn điểm nào chưa rõ?"</em>), đừng bao giờ trả lời "nhóm chọn đại mấy màn đầu" hay "chọn mấy chức năng dễ nhất". Hãy bảo vệ phạm vi bằng <strong>3 thấu kính chọn phạm vi</strong>:</p>
<ol>
  <li><strong>Giá trị sử dụng &amp; khả năng demo (Vertical Slice — lát cắt dọc):</strong> Iteration 1 phải tạo ra một <em>luồng người dùng chạy thật từ đầu tới cuối</em> trên màn hình cho buổi chấm On-going Assessment 1 dài 45 phút, thay vì 10 màn hình dở dang không bấm được. Như đã nhắc ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Bài 6.1</a>, hãy cắt theo <strong>lát cắt dọc</strong> (CSDL &rarr; Express API &rarr; màn hình React chạy thông suốt cho một hành trình hoàn chỉnh) thay vì cắt ngang ("Iteration 1 làm hết Backend, Iteration 2 mới làm Frontend").</li>
  <li><strong>Phụ thuộc kỹ thuật &amp; dữ liệu (Dependency):</strong> Phải làm nền trước rồi mới làm tính năng đứng trên nó. Với đề tài mẫu xuyên suốt Chương 1 là <strong>ClinicBook (Nhóm G03)</strong>, Bệnh nhân không thể đặt lịch khám (<code>F-05</code>) nếu chưa có danh sách bác sĩ &amp; ca trực 30 phút (<code>F-12</code>, <code>F-13</code>), chưa xem được khung giờ trống (<code>F-01</code>, <code>F-02</code>) và chưa đăng nhập để backend biết <code>req.user.id</code> (<code>F-03</code>, <code>F-04</code>).</li>
  <li><strong>Xử lý rủi ro sớm (kéo "Viên ngọc" lên đầu):</strong> Đừng đẩy phần nghiệp vụ khó nhất tới Tuần 9. Ở ClinicBook, cơ chế chống đặt trùng khung giờ khi 2 người bấm cùng lúc (<code>F-05</code> / <code>UC-03</code> — "Viên ngọc" của đồ án) là chỗ rủi ro kỹ thuật cao nhất. Đưa nó vào ngay Iteration 1 giúp nhóm chứng minh được ràng buộc CSDL (partial unique index) và hành vi API từ sớm, khi vẫn còn 3 iteration để tinh chỉnh.</li>
</ol>

<p>Dưới đây là <strong>Product Backlog</strong> hoàn chỉnh của <strong>ClinicBook (Nhóm G03)</strong>, nối thẳng từ 14 chức năng (<code>F-01..F-14</code>) và 8 Use Case (<code>UC-01..UC-08</code>) đã xây ở Bài 1.4 và Bài 1.5:</p>

<table>
<thead>
<tr><th>Hạng</th><th>UC / Chức năng</th><th>Tóm tắt User Story</th><th>MoSCoW</th><th>T-shirt</th><th>SP</th><th>Iteration mục tiêu</th><th>Vì sao xếp vào đây? (Giá trị / Phụ thuộc / Rủi ro)</th></tr>
</thead>
<tbody>
<tr><td>1</td><td><code>UC-05</code> (<code>F-12</code>, <code>F-13</code>)</td><td>Admin quản lý bác sĩ &amp; cấu hình ca trực tuần 30 phút (<code>BR-06</code>)</td><td>Must</td><td>M</td><td>6</td><td><strong>Iter 1</strong></td><td><strong>Phụ thuộc:</strong> Không có bác sĩ và ca trực thì không sinh ra khung giờ trống nào.</td></tr>
<tr><td>2</td><td><code>UC-02</code> (<code>F-03</code>, <code>F-04</code>)</td><td>Khách đăng ký/đăng nhập bằng bcrypt + JWT và phân luồng theo vai trò</td><td>Must</td><td>M</td><td>6</td><td><strong>Iter 1</strong></td><td><strong>Phụ thuộc:</strong> Cung cấp <code>patientId</code> và middleware chặn quyền cho mọi API riêng tư.</td></tr>
<tr><td>3</td><td><code>UC-01</code> (<code>F-01</code>, <code>F-02</code>)</td><td>Khách/Bệnh nhân xem danh sách bác sĩ &amp; khung giờ trống (<code>BR-02</code>)</td><td>Must</td><td>M</td><td>6</td><td><strong>Iter 1</strong></td><td><strong>Giá trị + Phụ thuộc:</strong> Điểm vào công khai của web và bước dẫn trực tiếp sang đặt lịch.</td></tr>
<tr><td>4</td><td><code>UC-03</code> (<code>F-05</code>)</td><td>Bệnh nhân đặt khung giờ trống, chống đặt trùng (<code>BR-01..04</code> — Viên ngọc)</td><td>Must</td><td>L</td><td>11*</td><td><strong>Iter 1</strong></td><td><strong>Giá trị lõi + Rủi ro cao:</strong> Chứng minh sớm bài toán đồng thời khó nhất (*chẻ 3 task: <code>T-05A</code> 5 SP + <code>T-05B</code> 3 SP + <code>T-05C</code> 3 SP = 11 SP, phủ rủi ro đồng thời BE, bấm đúp UI và test <code>Promise.all</code>).</td></tr>
<tr><td>5</td><td><code>UC-04</code> (<code>F-06</code>)</td><td>Bệnh nhân xem danh sách lịch hẹn của chính mình, chống IDOR (<code>BR-05</code>)</td><td>Must</td><td>S</td><td>4</td><td><strong>Iter 1</strong></td><td><strong>Khép vòng demo:</strong> Đặt xong thấy ngay lịch mới xuất hiện trên màn hình ở buổi OA1.</td></tr>
<tr><td>6</td><td><code>UC-06</code> (<code>F-07</code>)</td><td>Bệnh nhân tự hủy lịch trước giờ khám tối thiểu 2 giờ (<code>BR-07</code>, <code>BR-08</code>)</td><td>Must</td><td>M</td><td>5</td><td>Iter 2</td><td>Phụ thuộc dữ liệu lịch hẹn ổn định từ Iter 1; mở đầu gọn gàng cho Iter 2.</td></tr>
<tr><td>7</td><td><code>UC-07</code> (<code>F-09</code>, <code>F-10</code>, <code>F-11</code>)</td><td>Lễ tân xem hàng đợi theo ngày, xác nhận, check-in và tạo lịch tại quầy</td><td>Must/Should</td><td>L</td><td>13</td><td>Iter 2</td><td>Cần lịch hẹn từ Iter 1; sẽ chẻ thành 2–3 story nhỏ trước buổi lập kế hoạch Iter 2.</td></tr>
<tr><td>8</td><td><code>UC-08</code> (<code>F-14</code>) + <code>F-08</code></td><td>Admin quản lý/khóa tài khoản (<code>BR-10</code>) &amp; tìm kiếm, lọc bác sĩ nâng cao</td><td>Should</td><td>M</td><td>8</td><td>Iter 2–3</td><td>Tăng kiểm soát vận hành &amp; trải nghiệm sau khi luồng đặt lịch và quầy lễ tân chạy mượt.</td></tr>
<tr><td>9</td><td>Hoàn thiện &amp; mở rộng</td><td>Mở rộng test tự động, thêm app React Native (nếu chọn), triển khai &amp; Release Doc</td><td>Could</td><td>M–L</td><td>—</td><td>Iter 3–Final</td><td>Chốt chi tiết sau khi nhận góp ý của giảng viên ở On-going Assessment 2.</td></tr>
</tbody>
</table>

<div class="callout ok"><strong>Thuật ngữ kỹ thuật sẽ học sâu ở Chương 2, 3 và 5 (đọc nhanh 1 câu mỗi ý để hiểu bảng backlog &amp; task):</strong>
<ul>
  <li><strong>Chống IDOR (Insecure Direct Object Reference — học ở Chương 3):</strong> Chặn lỗi người dùng A xem hoặc sửa được lịch của người dùng B chỉ bằng cách đổi ID vì API quên kiểm tra chủ sở hữu.</li>
  <li><strong>Partial unique index (chỉ mục duy nhất có điều kiện trong MongoDB — học ở Chương 2):</strong> Ràng buộc ở CSDL chỉ cho phép tồn tại một bản ghi lịch hẹn "đang hiệu lực" (<code>PENDING</code> hoặc <code>CONFIRMED</code>) cho mỗi bộ <code>(bác sĩ, ngày, giờ)</code>, còn lịch đã hủy thì không chặn.</li>
  <li><strong><code>Promise.all</code> (gửi yêu cầu đồng thời trong JavaScript — học ở Chương 5):</strong> Gửi hai yêu cầu đặt cùng một khung giờ tại cùng thời điểm để chứng minh server chỉ cho 1 yêu cầu thành công (<code>201</code>) và từ chối yêu cầu còn lại (<code>409</code>).</li>
  <li><strong>Kahn topological sort (sắp xếp việc theo thứ tự phụ thuộc — dùng trong script Mục 6):</strong> Thuật toán gom các task thành từng đợt chạy song song — việc không phụ thuộc ai vào Đợt 1, việc chỉ phụ thuộc Đợt 1 vào Đợt 2… (bạn không cần tự viết thuật toán này).</li>
</ul>
</div>

<p>Đừng quên vế thứ ba của <strong>CQ2.3</strong> mà sinh viên rất hay bỏ sót: <strong>"Còn điểm nào chưa rõ (Open Questions — câu hỏi mở)?"</strong> Chủ động liệt kê điểm chưa rõ <em>trước</em> khi viết code là dấu hiệu của kỹ sư nghiêm túc, không phải yếu kém. Nhóm G03 mang đúng 4 câu hỏi mở lên hỏi giảng viên ở Buổi 5–6: (<code>OQ-01</code>) bảng quy đổi 180 LOC quy đổi của lớp áp dụng thế nào cho từng mức độ phức tạp màn hình/chức năng; (<code>OQ-02</code>) On-going Assessment 1 demo cục bộ trên laptop hay yêu cầu có đường dẫn deploy; (<code>OQ-03</code>) ca bác sĩ nghỉ đột xuất để ở Iteration 1 hay Iteration 2; và (<code>OQ-04</code>) ngày/buổi chấm cụ thể của On-going Assessment 1 quanh Buổi 17–18.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Iteration 1 làm hết Backend, Iteration 2 mới làm Frontend" (cắt ngang tầng kỹ thuật).</strong> Nhiều nhóm mới làm đồ án chia ngang như vậy để khỏi phải chờ nhau. Hậu quả là tới buổi review Iteration 1 / On-going Assessment 1 (quanh Buổi 17–18), cả nhóm chỉ có màn hình Postman đen trắng, không có luồng giao diện nào chạy thật, rồi sang Iteration 2 mới phát hiện nửa số API trả sai tên trường so với form React cần. Hãy luôn chọn một <strong>lát cắt dọc (vertical slice)</strong> mỏng (CSDL &rarr; API &rarr; React) cho một nhóm nhỏ Use Case cốt lõi để buổi review nào cũng có sản phẩm bấm chạy được trên trình duyệt.</p></div>

<h3>2. Ước lượng công việc: T-shirt Sizing, Story Point và Planning Poker</h3>
<p>Giả sử có người hỏi bạn: <em>"Dọn sạch một nhà kho lộn xộn mà bạn chưa từng bước vào mất chính xác bao nhiêu phút?"</em> Con số phút chính xác bạn đoán ra gần như chắc chắn sai. Nhưng nếu đặt hai căn phòng cạnh nhau, bạn sẽ nói được ngay: <em>"Phòng B rắc rối và nặng việc gấp đôi phòng A."</em></p>
<p>Não người ước lượng <em>thời gian tuyệt đối</em> cho việc chưa từng làm rất tệ, nhưng <strong>so sánh tương đối</strong> lại rất khá. Vì thế các đội Agile kết hợp ba công cụ ước lượng bổ trợ nhau (bạn có thể luyện thêm nhiều tình huống thực tế hơn ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-3-uoc-luong">khoá Agile Teamwork Bài 2.3</a>):</p>

<table>
<thead>
<tr><th>Kỹ thuật</th><th>Thang đo</th><th>Dùng lúc nào trong WDP301</th><th>Điểm mạnh &amp; giới hạn</th></tr>
</thead>
<tbody>
<tr><td><strong>T-shirt Sizing</strong> (cỡ áo)</td><td><code>XS, S, M, L, XL</code></td><td>Lọc nhanh Product Backlog ở đầu kỳ (Buổi 5–6) khi chi tiết chưa chốt hết</td><td>Nhanh, tránh cảm giác "chính xác giả"; không cộng dồn trực tiếp thành vận tốc (velocity).</td></tr>
<tr><td><strong>Story Point</strong> (điểm câu chuyện — dãy Fibonacci cải biên)</td><td><code>1, 2, 3, 5, 8, 13</code></td><td>Định cỡ các story chuẩn bị đưa vào Iteration Backlog</td><td>Đo gộp <strong>khối lượng + độ phức tạp + độ bất định</strong>; khoảng cách giữa các số giãn dần theo rủi ro. Story nào chấm <code>&gt;= 8</code> hoặc <code>13</code> là đèn đỏ báo <em>cần chẻ nhỏ</em>.</td></tr>
<tr><td><strong>Planning Poker</strong> (bài poker ước lượng)</td><td>Lật số đồng thời</td><td>Họp lập kế hoạch Iteration của cả nhóm (4–6 người)</td><td>Chặn <strong>Anchoring Bias</strong> (thiên kiến mỏ neo — hùa theo người nói trước) và lôi ra các ca biên bị sót khi điểm hai bạn lệch nhau.</td></tr>
</tbody>
</table>

<p>Làm sao để số <code>3 SP</code> mang cùng một ý nghĩa với cả 5 thành viên Nhóm G03? Hãy chọn một story nhỏ, ai cũng hiểu rõ làm <strong>Reference Story (câu chuyện chuẩn = 2 SP)</strong> — ví dụ: <em>"API đọc danh sách lịch hẹn của chính mình có lọc quyền sở hữu (<code>T-06</code> = 2 SP)"</em>. Mọi story khác đều đặt lên bàn cân so với chuẩn <code>2 SP</code> đó: có nhiều luật kiểm tra dữ liệu hơn không, có xung đột đồng thời không, có thư viện chưa từng dùng không? Hơi phức tạp hơn thì chấm <code>3</code>; có rủi ro đồng thời như chống đặt trùng <code>BR-01</code> thì chấm <code>5</code> hoặc <code>8</code>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Vòng 1</span><span class="lz-t">Đọc Story &amp; AC</span><span class="lz-d">BA hoặc chủ story đọc to User Story, các luật <code>BR-xx</code> liên quan và tiêu chí chấp nhận Given/When/Then.</span></div>
  <div class="lz-step"><span class="lz-k">Vòng 2</span><span class="lz-t">Chọn kín trong đầu</span><span class="lz-d">Từng thành viên tự chọn một số Fibonacci (giấy, giơ tay sau lưng hoặc gõ sẵn vào ô chat nhưng chưa nhấn gửi).</span></div>
  <div class="lz-step"><span class="lz-k">Vòng 3</span><span class="lz-t">Lật bài cùng lúc</span><span class="lz-d">Cả nhóm đếm "3-2-1" rồi lật đồng thời để không ai bị ảnh hưởng bởi con số của Trưởng nhóm.</span></div>
  <div class="lz-step"><span class="lz-k">Vòng 4</span><span class="lz-t">Hỏi người cao &amp; thấp nhất</span><span class="lz-d">Chỉ người chấm cao nhất và thấp nhất giải thích lý do — đây là lúc ca biên bị quên lộ ra rõ nhất.</span></div>
  <div class="lz-step"><span class="lz-k">Vòng 5</span><span class="lz-t">Chấm lại &amp; chẻ nhỏ</span><span class="lz-d">Lật thêm một vòng để hội tụ. Nếu chốt ở <code>8</code> hoặc <code>13</code>, chẻ story thành nhiều phần nhỏ hơn trước khi giao việc.</span></div>
</div>

<p><strong>Nếu hai thành viên lệch điểm nhau thì sao?</strong> Đừng sốt ruột — đó chính là khoảnh khắc giá trị nhất của Planning Poker. Ví dụ với <code>UC-03</code> (Đặt lịch khám), Dev D giơ <code>3</code> còn Dev A giơ <code>8</code>. Dev D nói: <em>"Chỉ có 1 API POST và 1 form thôi mà."</em> Dev A đáp: <em>"Khoan — SRS <code>BR-01</code> bắt có partial unique index chống 2 người đặt trùng mili-giây, <code>BR-03</code> giới hạn tối đa 3 lịch đang mở, và ta còn phải viết test đồng thời."</em> Sau tranh luận, cả nhóm thống nhất <code>UC-03</code> quá lớn cho một thẻ nên chốt <code>5 + 3 + 3 = 11 SP</code> và chẻ thành 3 task: <code>T-05A</code> (5 SP backend &amp; luật nghiệp vụ), <code>T-05B</code> (3 SP màn hình đặt lịch) và <code>T-05C</code> (3 SP test đồng thời) — khớp đúng con số <code>11*</code> ở bảng Product Backlog Mục 1 và cứu được một tai nạn tích hợp ở Tuần 3.</p>

<p><strong>Nếu bạn đang tự học một mình (Solo Mode)?</strong> Bạn vẫn tránh được bệnh lạc quan quá mức bằng cách tách hai chiếc mũ (xem thêm khoá <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai</a>): lượt 1 đội mũ <em>Dev lạc quan</em> ước lượng luồng đúng (happy path); lượt 2 đổi sang mũ <em>QA / Reviewer khó tính</em>, soi từng luật <code>BR-xx</code>, mã lỗi <code>401/403/409/422</code> và ca biên trong SRS rồi chấm lại — luôn lấy mức ước lượng cao hơn, an toàn hơn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quy đổi cứng Story Point sang số giờ hoặc để Trưởng nhóm đọc số trước.</strong> Đặt luật "1 Story Point = 2 giờ" phá hỏng hoàn toàn ý nghĩa ước lượng tương đối: người code quen và người mới làm mất số giờ khác nhau cho cùng một độ khó, khiến thành viên ngại nói thật độ phức tạp. Tệ hơn, nếu Trưởng nhóm nói "cái này chắc 2 điểm thôi" trước khi bỏ phiếu, các bạn còn lại dễ hùa theo do <strong>Anchoring Bias (thiên kiến mỏ neo)</strong> và nuốt luôn những rủi ro mình vừa nghĩ ra. Hãy dùng Story Point để định cỡ <em>story</em>, và chỉ ước lượng <em>giờ làm cụ thể</em> sau khi đã chẻ story thành các task nhỏ ≤ 1 ngày.</p></div>

<h3>3. Chia User Story → Task ≤ 1 ngày, mỗi Task một GitLab Issue (Assignee + Milestone + Label)</h3>
<p>Hãy nghĩ tới chuyện chuyển phòng trọ. Nếu danh sách việc của bạn chỉ có đúng một dòng khổng lồ: <em>"Chuyển hết đồ sang phòng mới (5 ngày)"</em>, sang ngày thứ 3 bạn sẽ không tài nào biết mình đang đúng tiến độ hay trễ nặng. Ngược lại, nếu bạn ghi <em>"Đóng thùng đồ bếp (3h)"</em>, <em>"Tháo bàn học (2h)"</em>, <em>"Chuyển mạng Internet (2h)"</em>, tối nào bạn cũng nhìn thấy phần nào đã xong và phát hiện chỗ kẹt chỉ sau vài tiếng.</p>
<p>Trong WDP301, hãy giữ kỷ luật <strong>Task ≤ 1 ngày (khoảng 2–8 giờ làm tập trung)</strong> — bạn có thể đọc sâu hơn cách tách việc và viết phiếu việc chuẩn ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-2-chia-nho">Agile Teamwork Bài 2.2 (Chia nhỏ công việc)</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-1-ticket">Bài 2.1 (Viết ticket ai cũng nhận làm được)</a>. Một task ≤ 1 ngày giúp sinh viên làm trọn trong 1–2 buổi tự học, mở được một Merge Request gọn gàng để đồng đội review trong 15 phút, và đẩy thẻ qua lại trên GitLab Issue Board rõ ràng trước mỗi buổi stand-up.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Product Backlog</span><span class="lz-v">Chức năng / Use Case cấp cao (vd <code>UC-03 / F-05</code>: Đặt lịch khám chống trùng khung giờ).</span></div>
  <div class="lz-layer"><span class="lz-k">2. User Story</span><span class="lz-v">Giá trị người dùng + Tiêu chí chấp nhận Given/When/Then (<code>US-01</code>, gắn <code>BR-01..04</code> và <code>SCR-04</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Iteration Task</span><span class="lz-v"><strong>Đúng 1 GitLab Issue ≤ 8h</strong> (vd <code>T-05A</code> BE đặt lịch &amp; partial unique index; <code>T-05B</code> màn <code>SCR-04</code>; <code>T-05C</code> test đồng thời).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Branch &amp; MR</span><span class="lz-v">Một nhánh tính năng (<code>feat/14-booking-api</code>) &rarr; Merge Request ghi <code>Closes #14</code> &rarr; review &rarr; merge vào nhánh bảo vệ <code>main</code>.</span></div>
</div>

<p>Mọi task trong kế hoạch Iteration 1 PHẢI được tạo thành <strong>GitLab Issue</strong> thật (nhớ rằng FLM chấm trực tiếp <em>Tasks/Issues Log</em> trên GitLab ở cả 3 lần On-going và thuyết trình cuối). Không bao giờ để trống 4 trường bắt buộc này:</p>
<ol>
  <li><strong>Assignee (đúng MỘT người chịu trách nhiệm chính):</strong> Một người chịu trách nhiệm đưa issue đó về trạng thái <code>Closed</code>. Nếu gắn 2 người vào chung 1 issue, người này sẽ nghĩ người kia đang làm ("cha chung không ai khóc"). Khi 2 bạn phối hợp, hãy tách thành 2 issue (vd 1 issue BE + 1 issue FE) hoặc pair-programming nhưng vẫn giữ đúng 1 người đứng tên chính.</li>
  <li><strong>Milestone (Cột mốc = Iteration):</strong> Gắn toàn bộ issue của Iteration 1 vào Milestone <code>Iteration 1 (B7-B18)</code> (đã tạo ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>). Khi lọc Issue Board theo Milestone này, giảng viên nhìn phát thấy ngay tỷ lệ xong và phần đang tồn.</li>
  <li><strong>Labels (Nhãn theo đúng 3 trục quy ước của Bài 1.3):</strong> Gắn loại việc (<code>type::feature</code>, <code>type::bug</code>, <code>type::test</code>, <code>type::docs</code>), mảng kỹ thuật (<code>area::backend</code>, <code>area::frontend</code>, <code>area::qa</code>, <code>area::doc</code>), và mức ưu tiên / trạng thái (<code>priority::must</code>, <code>status::todo</code> / <code>in-progress</code> / <code>in-review</code>). Lưu ý: tính năng <em>Scoped Labels</em> (nhãn có phạm vi tự động loại trừ nhau) thuộc gói GitLab Premium trở lên; trên <strong>GitLab Free</strong>, bạn vẫn tạo và gắn nhãn dạng <code>type::…</code> bình thường như <strong>nhãn thường</strong>, và nhóm tự giữ quy ước "mỗi trục chỉ gắn một nhãn".</li>
  <li><strong>Ước lượng giờ &amp; Definition of Done (mẹo dùng GitLab Free):</strong> Dùng tính năng <strong>Time Tracking</strong> có sẵn trên GitLab Free (gõ lệnh nhanh <code>/estimate 7h</code> và <code>/spend 3h</code> trong mô tả/bình luận) kết hợp nhãn thường cho Story Point (vd <code>sp::5</code>) để mọi nhóm sinh viên theo dõi đủ cả độ phức tạp lẫn giờ dự kiến (còn các trường phụ thuộc gói như Issue Weight hay Scoped Labels tự loại trừ, bạn kiểm lại bảng tính năng hiện hành trên <code>docs.gitlab.com</code>).</li>
</ol>

<p>Dưới đây là mẫu <strong>GitLab Issue</strong> điền sẵn cho task <code>T-05A</code> (phần backend của <code>UC-03</code> / <code>US-01</code>). Bạn có thể dán nguyên khung này khi tạo Issue trên GitLab:</p>

<pre><code class="language-text">Title: [T-05A][BE] Appointment booking API with double-booking guard (UC-03 / BR-01..04)

Metadata (set in GitLab sidebar or via quick actions):
/assign @dev-a
/milestone %"Iteration 1 (B7-B18)"
/label ~"type::feature" ~"area::backend" ~"priority::must" ~"sp::5" ~"status::todo"
/estimate 7h
/due 2026-12-18

## Context &amp; Traceability
- Story / Use Case: US-01 / UC-03 (F-05 — Core Gem)
- SRS Reference: SRS v1.0 Section 3 (UC-03) &amp; Section 4 (BR-01, BR-02, BR-03, BR-04)
- Depends on: #12 (T-03 Auth JWT middleware), #13 (T-04 Available slots API)

## Scope (Backend only — &lt;= 1 day)
1. Create Mongoose Appointment schema with partial unique index on (doctorId, slotDate, slotTime)
   for active statuses (PENDING, CONFIRMED) to enforce BR-01.
2. Implement POST /api/v1/appointments protected by requireAuth + requireRole('patient').
3. Validate patientPhone (10 digits starting with 0) and symptomNote (5..500 chars) -&gt; 422 (BR-04).
4. Reject bookings less than 30 minutes ahead -&gt; 422 (BR-02) and &gt;= 3 active bookings -&gt; 409 (BR-03).
5. Catch duplicate key error (Mongo code 11000) and return unified 409 SLOT_ALREADY_BOOKED JSON.

## Acceptance Criteria &amp; Definition of Done
- [ ] Happy path returns HTTP 201 with appointment JSON linked to req.user.id.
- [ ] Duplicate slot returns HTTP 409 Conflict with standard error format (Lesson 2.3).
- [ ] Code pushed on branch feat/14-booking-api with MR containing "Closes #14".
- [ ] At least 1 teammate reviewed and verified no .env / debug logs remain.</code></pre>

<h3>4. Luật LOC trong WDP301 (180 LOC/sinh viên/iteration &amp; 720 LOC ở Final) — và bẫy "hack LOC"</h3>
<p>Một trong những thứ khiến sinh viên WDP301 hoang mang — và truyền tai nhau sai lệch nhiều nhất — là yêu cầu về <strong>LOC (Lines of Code — dòng mã quy đổi)</strong>. Hãy nắm đúng tuyệt đối quy định đã kiểm chứng trong syllabus FLM <strong>sylID 12037</strong> của Đại học FPT (xem thêm <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-thang-diem">Bài 0.2</a>):</p>

<table>
<thead>
<tr><th>Mốc đánh giá</th><th>Trọng số &amp; thời lượng</th><th>Hạng mục chấm chính (FLM)</th><th>Mức LOC quy đổi để đạt tối đa điểm LOC</th></tr>
</thead>
<tbody>
<tr><td><strong>On-going Assessment 1</strong> (cuối Iter 1)</td><td>20% · 45&#39;/nhóm · điều kiện <code>&gt; 0</code></td><td>SRS, SDS, Mã nguồn, Nhật ký Task/Issue + đánh giá LOC</td><td><strong>180 LOC quy đổi</strong> / sinh viên</td></tr>
<tr><td><strong>On-going Assessment 2</strong> (cuối Iter 2)</td><td>20% · 45&#39;/nhóm · điều kiện <code>&gt; 0</code></td><td>SRS, SDS cập nhật, Mã nguồn, Nhật ký Task/Issue + đánh giá LOC</td><td><strong>180 LOC quy đổi</strong> / sinh viên</td></tr>
<tr><td><strong>On-going Assessment 3</strong> (cuối Iter 3)</td><td>20% · 45&#39;/nhóm · điều kiện <code>&gt; 0</code></td><td>SRS, SDS cập nhật, Mã nguồn, Nhật ký Task/Issue + đánh giá LOC</td><td><strong>180 LOC quy đổi</strong> / sinh viên</td></tr>
<tr><td><strong>Thuyết trình đồ án cuối</strong> (Final exam)</td><td>40% · 45&#39;/nhóm · điều kiện <code>&gt;= 5</code> (hội đồng ≥ 2 GV)</td><td>Release Document, SRS, SDS, Mã nguồn, Nhật ký Task/Issue + LOC (độ phức tạp, chất lượng &amp; tính thực tế)</td><td><strong>720 LOC quy đổi</strong> / sinh viên (toàn dự án)</td></tr>
</tbody>
</table>

<p>Hãy đọc thật kỹ cụm từ cốt lõi trong FLM: <strong>"rated LOC" (LOC quy đổi — đánh giá dựa trên độ phức tạp và chất lượng của màn hình/chức năng)</strong>. Nó <strong>KHÔNG</strong> phải là đếm số dòng chữ thô bằng <code>wc -l</code> hay thanh đếm dòng của VS Code! Hãy liên tưởng tới việc chấm thi nấu ăn: ban giám khảo không chấm điểm món ăn bằng cách cân xem bạn đổ bao nhiêu ký nước vào nồi; họ chấm <em>độ khó kỹ thuật</em> và <em>chất lượng hoàn thiện</em> của những món bạn thực sự nấu ra.</p>

<div class="callout warn"><strong>Bắt buộc hỏi giảng viên ở Buổi 5–6 về bảng quy đổi LOC của lớp!</strong> FLM chốt rõ mốc tối đa <strong>180 LOC quy đổi/sinh viên/iteration</strong> và <strong>720 LOC quy đổi ở Final</strong>, đồng thời nêu nguyên tắc đánh giá theo <em>độ phức tạp &amp; chất lượng màn hình/chức năng</em> (thêm <em>tính thực tế</em> ở thuyết trình cuối). Tuy nhiên, chi tiết cách quy đổi (chẳng hạn một màn hình CRUD đơn giản, một màn có lọc/phân trang/validate phức tạp, hay một luồng nghiệp vụ có ràng buộc được quy đổi ra bao nhiêu LOC) thuộc hướng dẫn chi tiết do <strong>giảng viên lớp phát</strong>. <strong>Đừng bao giờ tin bảng quy đổi truyền miệng trên mạng — hãy hỏi thẳng giảng viên ngay Buổi 5–6 trước khi chốt phân công Iteration 1.</strong></div>

<p><strong>Góc kẻ xấu / Gian lận "hack LOC" (và vì sao nó tự đánh sập điểm của bạn):</strong> Kỳ nào cũng có sinh viên thử những mẹo gian lận ngắn hạn dẫn tới hậu quả rất nặng:</p>
<ul>
  <li><strong>Bơm dòng bằng copy-paste &amp; mã rác:</strong> Nhân bản cùng một component form 200 dòng thành 5 tệp gần giống hệt nhau thay vì tách component dùng chung, xuống dòng vô tội vạ, hoặc commit thư viện / tệp sinh tự động / <code>package-lock.json</code> để biểu đồ dòng trên Git trông dày cộp. <em>Vì sao phản tác dụng:</em> Giảng viên chấm theo độ phức tạp chức năng và chất lượng mã — code lặp thừa vừa không cộng thêm chức năng thật, vừa bị đánh tụt điểm chất lượng bảo trì.</li>
  <li><strong>"Ôm Word/Slide cả kỳ" không code:</strong> Một bạn chỉ làm biên bản, chỉnh định dạng SRS và làm slide thuyết trình, không viết chức năng nào. <em>Vì sao sập:</em> LOC quy đổi được tính theo <strong>từng cá nhân</strong>, và trong các buổi review hay thuyết trình cuối, giảng viên/hội đồng có thể hỏi riêng từng thành viên về phần code mình làm (nên mỗi người cần chuẩn bị sẵn). Không có code đồng nghĩa hụt điểm LOC cá nhân và lúng túng khi bị hỏi trực tiếp.</li>
  <li><strong>Thuê người viết hộ hoặc dán code AI mà không hiểu:</strong> Theo điều kiện vào thuyết trình cuối ghi trong syllabus WDP301, sinh viên cần trung bình On-going <code>&gt;= 5/10</code> <strong>VÀ không gian lận trong quá trình</strong>. Ngoài ra, ở buổi bảo vệ 45 phút, giảng viên hoặc hội đồng có thể hỏi riêng từng thành viên: <em>"Giải thích dòng điều kiện này và thử sửa luật kiểm tra ngay trên máy"</em> — người dán code mù sẽ đứng hình ngay lập tức.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Để bạn giỏi nhất code hết phần lõi, bạn yếu hơn chỉ làm slide và trang tĩnh."</strong> Cách chia này nghe có vẻ nhanh ở Tuần 2 nhưng sẽ phá hỏng cả nhóm ở Tuần 6: bạn giỏi kiệt sức và thành nút cổ chai ở mọi Merge Request; bạn còn lại bị kẹt ở mốc 180 LOC quy đổi và dễ lúng túng nếu giảng viên/hội đồng hỏi riêng về phần mình làm. Hãy khóa nguyên tắc ngay từ bước lập kế hoạch Iteration 1: <strong>mọi thành viên — kể cả Trưởng nhóm, BA lẫn người phụ trách tài liệu — đều phải sở hữu ít nhất một lát cắt code/test có chức năng thật</strong> trong mỗi iteration.</p></div>

<h3>5. Sản phẩm nộp được: Kế hoạch Iteration 1, Lịch trình nhịp FLM, Ma trận rủi ro &amp; Checklist chấm điểm</h3>
<p>Bản Kế hoạch Iteration 1 của nhóm được lưu trên OneDrive (<code>02_Planning/G03_Iteration1_Plan_v1.0_YYYYMMDD.md</code> hoặc <code>.docx</code>) và phải khớp 1-đối-1 với Milestone <code>Iteration 1 (B7-B18)</code> trên GitLab. Trước hết, hãy gắn toàn bộ công việc vào <strong>nhịp buổi FLM thật</strong> để khâu ghép nhánh (integration) không bao giờ bị dồn vào đêm trước buổi review:</p>

<div class="callout warn"><strong>Lưu ý về biểu mẫu nộp bài:</strong> Hãy <strong>dùng đúng mẫu giảng viên lớp phát nếu có</strong> (chẳng hạn trong bộ <em>Guides &amp; Templates</em> của lớp). Bản Kế hoạch Markdown và Ma trận rủi ro dưới đây là <strong>khung tham khảo thực hành, không phải mẫu chính thức bắt buộc của FU</strong> — bạn giữ nguyên các cột thông tin cốt lõi rồi điều chỉnh vào đúng biểu mẫu của lớp mình.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Buổi 5–6 (Cuối pha Khởi tạo): Chốt phạm vi &amp; Kế hoạch</div><div class="lz-nsub">Thống nhất Product Backlog, hỏi giảng viên bộ câu hỏi mở (<code>OQ-01..04</code>), bảng quy đổi LOC và ngày chấm OA1 cụ thể, chẻ task ≤ 8h, tạo đủ GitLab Issue gắn Milestone <code>Iteration 1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Buổi 7–10 (Thiết kế Iter 1): SRS v1.0, SDS &amp; Hợp đồng API</div><div class="lz-nsub">Khóa SRS <code>v1.0</code> (Bài 1.5), thiết kế schema MongoDB &amp; hợp đồng REST JSON (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>), hoàn tất Đợt 1 (<code>T-01</code>, <code>T-11</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Buổi 11–14 (Xây dựng Iter 1): Code lát cắt dọc &amp; Tự kiểm</div><div class="lz-nsub">Chạy song song Đợt 2–5 (BE xây API thật trong khi FE dựng màn hình bám đúng hợp đồng JSON đã khóa), mở MR nhỏ và review mỗi ngày.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Buổi 15–16 (Tích hợp Iter 1): Ghép nhánh, Test chéo &amp; Đóng băng</div><div class="lz-nsub">Hoàn tất Đợt 6 (<code>T-09</code>), chạy kịch bản demo từ đầu tới cuối và test đồng thời (<code>T-05C</code>), sửa lỗi tích hợp, đóng băng tính năng mới trước OA1 ít nhất 24h và rà hồ sơ OneDrive.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Buổi 17–18 (Review &amp; Chuyển nhịp): Review Iter 1 &amp; Kế hoạch Iter 2 (OA1 quanh mốc này)</div><div class="lz-nsub">FLM ghi Buổi 17–18 là review Iteration 1 và lập kế hoạch Iteration 2; On-going Assessment 1 (20%, 45&#39;/nhóm) diễn ra quanh Buổi 17–18 — hỏi giảng viên ngày chấm cụ thể. Demo lát cắt dọc chạy thật, trình SRS/SDS/Tasks-Issues Log, nhận góp ý rồi lập kế hoạch Iteration 2.</div></div></div>
</div>

<p>Tiếp theo, một kế hoạch kỹ thuật nghiêm túc không bao giờ giả định mọi thứ sẽ suôn sẻ. Hãy lập <strong>Ma trận quản lý rủi ro (Risk Register)</strong> ngay lúc lập kế hoạch để nhóm nhận ra dấu hiệu xấu từ sớm thay vì hoảng loạn ở Buổi 16:</p>

<table>
<thead>
<tr><th>Mã</th><th>Rủi ro</th><th>Xác suất</th><th>Tác động</th><th>Dấu hiệu nhận sớm</th><th>Phòng ngừa &amp; Dự phòng (Mitigation &amp; Contingency)</th><th>Chủ theo dõi</th></tr>
</thead>
<tbody>
<tr><td><code>R-01</code></td><td>Hai bệnh nhân bấm đặt cùng một khung giờ cùng lúc vẫn tạo ra 2 lịch trùng</td><td>Trung bình</td><td>Cao</td><td>Test <code>Promise.all</code> chèn được 2 bản ghi đang mở cho cùng slot</td><td>Tạo partial unique index trong MongoDB ngay ở <code>T-05A</code>; chạy test đồng thời (<code>T-05C</code>) trước Buổi 15.</td><td>Dev A</td></tr>
<tr><td><code>R-02</code></td><td>Lệch tên trường giữa FE và BE (vd <code>slotDate</code> vs <code>date</code>) làm tích hợp vỡ</td><td>Cao</td><td>Trung bình</td><td>FE gọi API bị trả lỗi <code>422</code> liên tục khi nối nhánh</td><td>Khóa tên trường theo bảng Field SRS <code>SCR-04</code> và hợp đồng JSON API từ Buổi 10; dữ liệu mock của FE bám đúng hợp đồng.</td><td>Dev C</td></tr>
<tr><td><code>R-03</code></td><td>Thành viên quá tải do trùng lịch thi môn khác hoặc kẹt kỹ thuật</td><td>Trung bình</td><td>Cao</td><td>Quá 24h không có commit hoặc thẻ Issue đứng yên ở <code>In Progress</code> quá 2 ngày</td><td>Giới hạn task ≤ 8h, họp stand-up 15 phút; nếu Dev C vướng thì Dev A hoặc Dev B (có kỹ năng backend) nhận <code>T-03</code>/<code>T-05C</code>, còn Dev D (67%, kỹ năng FE/QA) nhận <code>T-07</code> hoặc <code>T-09</code> từ Dev E (hoặc <code>T-10</code> từ Dev A) để nhả giờ cho việc khác; báo giảng viên sớm nếu kéo dài.</td><td>Dev A</td></tr>
<tr><td><code>R-04</code></td><td>Thành viên lo tài liệu kết thúc Iteration 1 mà không có code thật (rủi ro LOC)</td><td>Cao</td><td>Cao</td><td>Script kiểm tra báo lỗi <code>LOC_RISK</code> (<code>0</code> task code)</td><td>Ép mỗi thành viên sở hữu tối thiểu 2 task code/test có ý nghĩa mỗi iteration; hỏi rõ bảng quy đổi LOC ở Buổi 6.</td><td>Dev A &amp; Dev E</td></tr>
<tr><td><code>R-05</code></td><td>Phình phạm vi (Scope Creep): tự ý code tính năng Iteration 2 trước khi xong <code>UC-03</code></td><td>Trung bình</td><td>Cao</td><td>Xuất hiện nhánh hoặc issue ngoài Milestone <code>Iteration 1</code></td><td>Khóa bảng In-Scope / Out-of-Scope; đẩy mọi ý tưởng mới vào Product Backlog cho Iteration 2.</td><td>Dev B</td></tr>
<tr><td><code>R-06</code></td><td>Lộ tệp <code>.env</code> hoặc lỗi IP whitelist trên MongoDB Atlas sát buổi OA1</td><td>Thấp</td><td>Cao</td><td><code>git status</code> hiện <code>.env</code> hoặc API báo lỗi kết nối DB lúc tổng duyệt</td><td>Giữ <code>.gitignore</code> chuẩn (Bài 1.3), tổng duyệt trước 24h với tài khoản demo và dữ liệu seed dự phòng cục bộ.</td><td>Dev C</td></tr>
</tbody>
</table>

<p>Dưới đây là bản mẫu Markdown rút gọn (khớp trọn với tệp <code>chay/wdp301-d1-6-lap-ke-hoach-iteration/mau-ke-hoach-iteration-1-clinicbook-g03.md</code>) chứa bảng 13 task Iteration 1 đã được cân tải bằng script Node.js ở Mục 6 — bạn có thể chép sang OneDrive/GitLab rồi thay bằng đề tài của nhóm mình:</p>

<pre><code class="language-text"># Iteration 1 Plan — ClinicBook (Group G03)
- Milestone: Iteration 1 (B7-B18) | Review Iter 1 &amp; Plan Iter 2: B17-B18 (OA1 around B17-B18 — confirm exact date with lecturer)
- Iteration Goal: End-to-end vertical slice UC-05 -&gt; UC-01 -&gt; UC-02 -&gt; UC-03 (Gem) -&gt; UC-04.
- Out of Scope for Iter 1 (deferred to Iter 2): UC-06 Cancel, UC-07 Receptionist Queue, UC-08 Accounts, F-08 Search.

| Task  | UC    | GitLab Issue Summary (&lt;= 1 day)                      | Area     | Owner | Hrs | SP | Depends On | Wave |
|-------|-------|------------------------------------------------------|----------|-------|----:|---:|------------|:----:|
| T-01  | UC-05 | MongoDB schemas &amp; doctor/specialty seed script       | backend  | Dev C |  5h |  3 | -          |  1   |
| T-11  | ALL   | Lock SRS v1.0, OA1 checklist &amp; GitLab Milestone sync | doc      | Dev E |  4h |  2 | -          |  1   |
| T-02  | UC-05 | Doctor CRUD &amp; 30-min shift config API (BR-06)        | backend  | Dev B |  6h |  3 | T-01       |  2   |
| T-03  | UC-02 | Register/Login bcrypt + JWT &amp; role middleware        | backend  | Dev C |  6h |  3 | T-01       |  2   |
| T-04  | UC-01 | Doctor list &amp; available slot calculator API (BR-02)  | backend  | Dev B |  6h |  3 | T-02       |  3   |
| T-08  | UC-02 | SCR-03 Login/Register screens &amp; protected routes     | frontend | Dev D |  6h |  3 | T-03       |  3   |
| T-10  | UC-05 | SCR-09, SCR-10 Admin doctor &amp; shift management UI    | frontend | Dev A |  6h |  3 | T-02       |  3   |
| T-05A | UC-03 | BE booking API, partial unique index &amp; BR-01..04     | backend  | Dev A |  7h |  5 | T-03, T-04 |  4   |
| T-07  | UC-01 | SCR-01, SCR-02 Doctor catalog &amp; free slot picker UI  | frontend | Dev E |  6h |  3 | T-04       |  4   |
| T-05B | UC-03 | SCR-04 Booking confirmation UI &amp; double-click guard  | frontend | Dev D |  6h |  3 | T-05A      |  5   |
| T-05C | UC-03 | Concurrency Promise.all test (201 vs 409) &amp; edge API | qa       | Dev C |  5h |  3 | T-05A      |  5   |
| T-06  | UC-04 | My Appointments API with anti-IDOR filter (BR-05)    | backend  | Dev B |  4h |  2 | T-03,T-05A |  5   |
| T-09  | UC-04 | SCR-05 Patient My Appointments list screen           | frontend | Dev E |  5h |  2 | T-06       |  6   |</code></pre>

<div class="callout ok"><strong>Checklist — Giảng viên chấm gì ở Kế hoạch Iteration 1 (CQ2.3 &amp; OA1):</strong>
<ol>
  <li><strong>Mục tiêu Iteration rõ ràng:</strong> Nhóm có nói gọn trong 2 câu luồng người dùng hoàn chỉnh nào sẽ chạy sống trên màn hình ở On-going Assessment 1 không?</li>
  <li><strong>Lý do chọn phạm vi thuyết phục:</strong> Có giải trình bằng <em>Giá trị, Phụ thuộc và Rủi ro</em> thay vì "nhóm đoán đại" không?</li>
  <li><strong>Có danh sách Điểm chưa rõ (Open Questions):</strong> Nhóm có chủ động liệt kê các câu hỏi nghiệp vụ &amp; quy định chấm (kể cả bảng quy đổi LOC của lớp) để hỏi sớm không?</li>
  <li><strong>Task đủ nhỏ (≤ 1 ngày):</strong> Các chức năng lớn đã được chẻ thành việc cụ thể 4–8 giờ thay vì những dòng chung chung kiểu "Làm Frontend (1 tuần)" chưa?</li>
  <li><strong>Khớp 1-đối-1 với GitLab Issues:</strong> Mọi dòng trong bảng kế hoạch có tương ứng với một Issue thật trên GitLab, đủ đúng 1 <strong>Assignee</strong>, gắn đúng <strong>Milestone</strong> và bộ <strong>Label</strong> không?</li>
  <li><strong>Tải công việc cân đối:</strong> Khối lượng giờ có chia đều hợp lý cho cả nhóm 4–6 người, không dồn quá tải lên một người giỏi nhất không?</li>
  <li><strong>Công bằng lát cắt code cho LOC:</strong> Mọi thành viên có sở hữu phần code/màn hình thực sự hướng tới mốc 180 LOC quy đổi và chuẩn bị sẵn nếu giảng viên/hội đồng hỏi riêng từng thành viên về phần mình làm không?</li>
  <li><strong>Có Ma trận rủi ro chủ động:</strong> Nhóm đã chỉ mặt đặt tên các rủi ro kỹ thuật, tích hợp, con người cùng dấu hiệu nhận sớm và người theo dõi chưa?</li>
</ol>
</div>

<h3>6. Tự động soát quá tải &amp; phân bổ cân tải bằng Node.js (chạy thật + output thật)</h3>
<p>Nói "nhóm chia việc đều lắm" trên giấy rất dễ, cho tới khi bạn cộng tổng giờ, đối chiếu kỹ năng, kiểm tra dây chuyền phụ thuộc và phát hiện ra có thành viên bị dồn 133% tải còn bạn khác lại có <code>0</code> task code. Hãy tự động hóa khâu soát kế hoạch này bằng Node.js thuần (chạy chuẩn trên Node 22 LTS, chỉ dùng <code>node:fs</code>, <code>node:path</code>, <code>node:url</code> — không cần cài bất kỳ gói ngoài nào).</p>
<p>Đặt 4 tệp dưới đây vào cùng một thư mục trên máy bạn (trong kho mẫu nằm ở <code>chay/wdp301-d1-6-lap-ke-hoach-iteration/</code>). Tệp đầu tiên là <code>iteration1-plan-data.json</code> mô tả 5 thành viên Nhóm G03 cùng quỹ giờ khả dụng minh họa cho giai đoạn code &amp; test Iteration 1, kèm hai danh sách: <code>draftTasks</code> (bản nháp ngây thơ chứa đủ lỗi kinh điển của sinh viên) và <code>refinedTasks</code> (bản đã chẻ nhỏ task quá khổ, sửa phụ thuộc lỗi và để trống người nhận để thuật toán tự cân tải):</p>

<pre><code class="language-json">{
  "project": "ClinicBook — Dat lich kham phong kham (Nhom G03)",
  "milestone": "Iteration 1 (B7-B18)",
  "maxTaskHours": 8,
  "overloadRatio": 1.0,
  "nearLimitRatio": 0.9,
  "minCodingTasksPerMember": 1,
  "members": [
    { "id": "dev-a", "name": "Dev A (Leader)",  "skills": ["backend", "frontend", "doc"], "capacityHours": 16 },
    { "id": "dev-b", "name": "Dev B (BA/Dev)",  "skills": ["frontend", "backend", "doc"], "capacityHours": 18 },
    { "id": "dev-c", "name": "Dev C (BE Lead)", "skills": ["backend", "qa"],              "capacityHours": 18 },
    { "id": "dev-d", "name": "Dev D (FE/QA)",   "skills": ["frontend", "qa"],             "capacityHours": 18 },
    { "id": "dev-e", "name": "Dev E (Doc/Dev)", "skills": ["frontend", "qa", "doc"],      "capacityHours": 16 }
  ],
  "draftTasks": [
    { "id": "T-01", "uc": "UC-05", "title": "Schema MongoDB &amp; seed du lieu bac si, chuyen khoa", "area": "backend", "isCoding": true, "hours": 5, "points": 3, "assignee": "dev-c", "dependsOn": [] },
    { "id": "T-02", "uc": "UC-05", "title": "API CRUD bac si &amp; cau hinh ca truc 30 phut (BR-06)", "area": "backend", "isCoding": true, "hours": 6, "points": 3, "assignee": "dev-c", "dependsOn": ["T-01"] },
    { "id": "T-03", "uc": "UC-02", "title": "API dang ky, dang nhap bcrypt/JWT &amp; middleware role", "area": "backend", "isCoding": true, "hours": 6, "points": 3, "assignee": "dev-c", "dependsOn": ["T-01"] },
    { "id": "T-04", "uc": "UC-01", "title": "API danh sach bac si &amp; tinh khung gio trong (BR-02)", "area": "backend", "isCoding": true, "hours": 7, "points": 5, "assignee": "dev-c", "dependsOn": ["T-02"] },
    { "id": "T-05", "uc": "UC-03", "title": "Lam tron bo Dat lich chong trung (BE + FE + test)", "area": "backend", "isCoding": true, "hours": 12, "points": 8, "assignee": "dev-a", "dependsOn": ["T-03", "T-04"] },
    { "id": "T-06", "uc": "UC-04", "title": "API xem lich hen cua toi &amp; chong IDOR (BR-05)", "area": "backend", "isCoding": true, "hours": 4, "points": 2, "assignee": "dev-b", "dependsOn": ["T-03", "T-05"] },
    { "id": "T-07", "uc": "UC-01", "title": "Man hinh SCR-01, SCR-02 xem bac si &amp; gio trong", "area": "frontend", "isCoding": true, "hours": 6, "points": 3, "assignee": "dev-d", "dependsOn": ["T-04"] },
    { "id": "T-08", "uc": "UC-02", "title": "Man hinh SCR-03 dang nhap/dang ky &amp; route bao ve", "area": "frontend", "isCoding": true, "hours": 6, "points": 3, "assignee": "dev-d", "dependsOn": ["T-03", "T-99"] },
    { "id": "T-09", "uc": "UC-04", "title": "Man hinh SCR-05 lich hen cua toi (Patient)", "area": "frontend", "isCoding": true, "hours": 5, "points": 2, "assignee": "dev-b", "dependsOn": ["T-06"] },
    { "id": "T-10", "uc": "ALL",   "title": "Tong hop SRS v1.0 &amp; bien ban hop tren OneDrive", "area": "doc", "isCoding": false, "hours": 4, "points": 2, "assignee": "dev-e", "dependsOn": [] }
  ],
  "refinedTasks": [
    { "id": "T-01",  "uc": "UC-05", "title": "Schema MongoDB &amp; seed du lieu bac si, chuyen khoa", "area": "backend",  "isCoding": true,  "hours": 5, "points": 3, "assignee": "dev-c", "dependsOn": [] },
    { "id": "T-02",  "uc": "UC-05", "title": "API CRUD bac si &amp; cau hinh ca truc 30 phut (BR-06)", "area": "backend",  "isCoding": true,  "hours": 6, "points": 3, "assignee": null,    "dependsOn": ["T-01"] },
    { "id": "T-03",  "uc": "UC-02", "title": "API dang ky, dang nhap bcrypt/JWT &amp; middleware role", "area": "backend",  "isCoding": true,  "hours": 6, "points": 3, "assignee": null,    "dependsOn": ["T-01"] },
    { "id": "T-04",  "uc": "UC-01", "title": "API danh sach bac si &amp; tinh khung gio trong (BR-02)", "area": "backend",  "isCoding": true,  "hours": 6, "points": 3, "assignee": null,    "dependsOn": ["T-02"] },
    { "id": "T-05A", "uc": "UC-03", "title": "BE dat lich chong trung khung gio &amp; BR-01..04 (Vien ngoc)", "area": "backend", "isCoding": true, "hours": 7, "points": 5, "assignee": "dev-a", "dependsOn": ["T-03", "T-04"] },
    { "id": "T-05B", "uc": "UC-03", "title": "Man hinh SCR-04 xac nhan dat lich &amp; chong bam dup", "area": "frontend", "isCoding": true,  "hours": 6, "points": 3, "assignee": null,    "dependsOn": ["T-05A"] },
    { "id": "T-05C", "uc": "UC-03", "title": "Test dong thoi Promise.all (201 vs 409) &amp; bo test ca bien", "area": "qa", "isCoding": true, "hours": 5, "points": 3, "assignee": null, "dependsOn": ["T-05A"] },
    { "id": "T-06",  "uc": "UC-04", "title": "API xem lich hen cua toi &amp; chong IDOR (BR-05)", "area": "backend",  "isCoding": true,  "hours": 4, "points": 2, "assignee": null,    "dependsOn": ["T-03", "T-05A"] },
    { "id": "T-07",  "uc": "UC-01", "title": "Man hinh SCR-01, SCR-02 xem bac si &amp; gio trong", "area": "frontend", "isCoding": true,  "hours": 6, "points": 3, "assignee": null,    "dependsOn": ["T-04"] },
    { "id": "T-08",  "uc": "UC-02", "title": "Man hinh SCR-03 dang nhap/dang ky &amp; route bao ve", "area": "frontend", "isCoding": true,  "hours": 6, "points": 3, "assignee": null,    "dependsOn": ["T-03"] },
    { "id": "T-09",  "uc": "UC-04", "title": "Man hinh SCR-05 lich hen cua toi (Patient)", "area": "frontend", "isCoding": true,  "hours": 5, "points": 2, "assignee": null,    "dependsOn": ["T-06"] },
    { "id": "T-10",  "uc": "UC-05", "title": "Man hinh SCR-09, SCR-10 Admin quan ly bac si &amp; ca truc", "area": "frontend", "isCoding": true, "hours": 6, "points": 3, "assignee": null, "dependsOn": ["T-02"] },
    { "id": "T-11",  "uc": "ALL",   "title": "Chot SRS v1.0, Checklist OA1 &amp; dong bo Milestone GitLab", "area": "doc", "isCoding": false, "hours": 4, "points": 2, "assignee": "dev-e", "dependsOn": [] }
  ]
}</code></pre>

<p>Tệp thứ hai là module dùng chung <code>planner-engine.mjs</code>. Trước khi nhìn vào mã, hãy nắm 3 ý chính bằng lời thường:</p>
<ul>
  <li><strong>Xếp việc theo đợt (Kahn topological sort):</strong> việc không phụ thuộc ai vào Đợt 1, việc chỉ phụ thuộc Đợt 1 vào Đợt 2, cứ thế tới hết — nếu có hai việc đợi vòng tròn lẫn nhau, máy báo lỗi ngay.</li>
  <li><strong>Soát lỗi kế hoạch (<code>auditPlan</code>):</strong> quét mọi task vượt <code>8h</code>, thành viên bị giao quá <code>100%</code> quỹ giờ (hoặc sát trần <code>&gt;= 90%</code> / thiếu tải <code>&lt; 50%</code>), lệch kỹ năng và rủi ro <code>LOC_RISK</code> khi ai đó có <code>0</code> task code.</li>
  <li><strong>Chia việc nặng trước (LPT — Longest Processing Time first trong <code>balanceTasks</code>):</strong> lấy các task code dài nhất chia trước, ưu tiên người chưa có task code nào, sau đó giao cho người đúng kỹ năng và có tỷ lệ tải dự kiến thấp nhất.</li>
</ul>
<div class="callout ok"><strong>Dặn người mới:</strong> Bạn <strong>không cần</strong> đọc hiểu hết hay tự viết lại tệp <code>planner-engine.mjs</code> dưới đây. Khi áp dụng cho nhóm mình, bạn chỉ cần chép nguyên bộ tệp, <strong>chỉ sửa duy nhất tệp <code>iteration1-plan-data.json</code></strong> ở trên rồi chạy 2 lệnh Node.js — phần mã engine chỉ để tham khảo thêm nếu bạn tò mò cách máy tính toán.</div>

<pre><code class="language-javascript"><span class="tok-comment">// planner-engine.mjs — Kiem tra ke hoach iteration, canh bao qua tai &amp; phan bo can tai</span>
export function checkDependencies(tasks) {
  const byId = new Map(tasks.map((t) =&gt; [t.id, t]));
  const errors = [];
  const inDegree = new Map();
  const dependents = new Map();

  for (const t of tasks) {
    inDegree.set(t.id, 0);
    dependents.set(t.id, []);
  }

  for (const t of tasks) {
    for (const depId of t.dependsOn || []) {
      if (!byId.has(depId)) {
        errors.push(&#96;Task &#36;{t.id} phu thuoc vao ma khong ton tai: &#36;{depId}&#96;);
        continue;
      }
      inDegree.set(t.id, inDegree.get(t.id) + 1);
      dependents.get(depId).push(t.id);
    }
  }

  <span class="tok-comment">// Sap xep theo tung dot (Kahn topological waves)</span>
  const waves = [];
  let ready = tasks.filter((t) =&gt; inDegree.get(t.id) === 0).map((t) =&gt; t.id);
  let visited = 0;

  while (ready.length &gt; 0) {
    waves.push([...ready]);
    const nextReady = [];
    for (const id of ready) {
      visited++;
      for (const childId of dependents.get(id)) {
        inDegree.set(childId, inDegree.get(childId) - 1);
        if (inDegree.get(childId) === 0) nextReady.push(childId);
      }
    }
    ready = nextReady;
  }

  if (visited !== tasks.length &amp;&amp; errors.length === 0) {
    errors.push('Phat hien vong lap phu thuoc (circular dependency) giua cac task');
  }

  return { errors, waves };
}

export function auditPlan(config, tasks) {
  const memberMap = new Map(
    config.members.map((m) =&gt; [
      m.id,
      { ...m, assignedHours: 0, assignedPoints: 0, taskIds: [], codingCount: 0 },
    ])
  );
  const alerts = [];

  for (const t of tasks) {
    if (t.hours &gt; config.maxTaskHours) {
      alerts.push({
        level: 'ERROR',
        code: 'OVERSIZED_TASK',
        message: &#96;&#36;{t.id} (&#36;{t.hours}h) vuot nguong &#36;{config.maxTaskHours}h/task — can che nho&#96;,
      });
    }
    if (!t.assignee) {
      alerts.push({ level: 'ERROR', code: 'UNASSIGNED_TASK', message: &#96;&#36;{t.id} chua co Assignee&#96; });
      continue;
    }
    const m = memberMap.get(t.assignee);
    if (!m) {
      alerts.push({ level: 'ERROR', code: 'UNKNOWN_MEMBER', message: &#96;&#36;{t.id} gan cho thanh vien khong ton tai: &#36;{t.assignee}&#96; });
      continue;
    }
    if (!m.skills.includes(t.area)) {
      alerts.push({ level: 'WARN', code: 'SKILL_MISMATCH', message: &#96;&#36;{t.id} (&#36;{t.area}) gan cho &#36;{m.name} chua dang ky ky nang nay&#96; });
    }
    m.assignedHours += t.hours;
    m.assignedPoints += t.points;
    m.taskIds.push(t.id);
    if (t.isCoding) m.codingCount++;
  }

  const depResult = checkDependencies(tasks);
  for (const err of depResult.errors) {
    alerts.push({ level: 'ERROR', code: 'BROKEN_DEPENDENCY', message: err });
  }

  const summary = [];
  for (const m of memberMap.values()) {
    const ratio = m.assignedHours / m.capacityHours;
    let status = 'OK';
    if (ratio &gt; config.overloadRatio) {
      status = 'OVERLOAD';
      alerts.push({
        level: 'ERROR',
        code: 'MEMBER_OVERLOAD',
        message: &#96;&#36;{m.name}: &#36;{m.assignedHours}h / &#36;{m.capacityHours}h (&#36;{Math.round(ratio * 100)}%) — QUA TAI&#96;,
      });
    } else if (ratio &gt;= config.nearLimitRatio) {
      status = 'NEAR_LIMIT';
      alerts.push({
        level: 'WARN',
        code: 'NEAR_LIMIT',
        message: &#96;&#36;{m.name}: &#36;{m.assignedHours}h / &#36;{m.capacityHours}h (&#36;{Math.round(ratio * 100)}%) — sat tran&#96;,
      });
    } else if (ratio &lt; 0.5) {
      status = 'UNDERLOAD';
      alerts.push({
        level: 'WARN',
        code: 'MEMBER_UNDERLOAD',
        message: &#96;&#36;{m.name}: &#36;{m.assignedHours}h / &#36;{m.capacityHours}h (&#36;{Math.round(ratio * 100)}%) — thieu tai&#96;,
      });
    }

    if (m.codingCount &lt; config.minCodingTasksPerMember) {
      alerts.push({
        level: 'ERROR',
        code: 'LOC_RISK',
        message: &#96;&#36;{m.name} co &#36;{m.codingCount} task code — RUI RO THIEU LOC (muc tieu 180 LOC quy doi/iteration)&#96;,
      });
    }

    summary.push({
      id: m.id,
      name: m.name,
      assignedHours: m.assignedHours,
      capacityHours: m.capacityHours,
      utilizationPct: Math.round(ratio * 100),
      assignedPoints: m.assignedPoints,
      taskCount: m.taskIds.length,
      codingCount: m.codingCount,
      taskIds: m.taskIds,
      status,
    });
  }

  return { summary, alerts, waves: depResult.waves };
}

export function balanceTasks(config, rawTasks) {
  const tasks = rawTasks.map((t) =&gt; ({ ...t }));
  const state = new Map(config.members.map((m) =&gt; [m.id, { ...m, hours: 0, codingCount: 0 }]));

  <span class="tok-comment">// Ghi nhan truoc cac task da co dinh (pinned)</span>
  for (const t of tasks) {
    if (t.assignee &amp;&amp; state.has(t.assignee)) {
      const m = state.get(t.assignee);
      m.hours += t.hours;
      if (t.isCoding) m.codingCount++;
    }
  }

  <span class="tok-comment">// Sap xep task chua giao: uu tien task code truoc, gio lon truoc (LPT heuristic)</span>
  const unassigned = tasks
    .filter((t) =&gt; !t.assignee)
    .sort((a, b) =&gt; Number(b.isCoding) - Number(a.isCoding) || b.hours - a.hours);

  const decisions = [];

  for (const task of unassigned) {
    const candidates = [...state.values()].filter(
      (m) =&gt; m.skills.includes(task.area) &amp;&amp; m.hours + task.hours &lt;= m.capacityHours
    );

    if (candidates.length === 0) {
      decisions.push(&#96;&#36;{task.id} (&#36;{task.area}, &#36;{task.hours}h) -&gt; KHONG TIM THAY NGUOI DU TAI&#96;);
      continue;
    }

    candidates.sort((a, b) =&gt; {
      if (task.isCoding) {
        const aNeedCode = a.codingCount &lt; config.minCodingTasksPerMember ? 0 : 1;
        const bNeedCode = b.codingCount &lt; config.minCodingTasksPerMember ? 0 : 1;
        if (aNeedCode !== bNeedCode) return aNeedCode - bNeedCode;
      }
      const aRatio = (a.hours + task.hours) / a.capacityHours;
      const bRatio = (b.hours + task.hours) / b.capacityHours;
      return aRatio - bRatio;
    });

    const chosen = candidates[0];
    const beforePct = Math.round((chosen.hours / chosen.capacityHours) * 100);
    task.assignee = chosen.id;
    chosen.hours += task.hours;
    if (task.isCoding) chosen.codingCount++;
    const afterPct = Math.round((chosen.hours / chosen.capacityHours) * 100);

    decisions.push(&#96;&#36;{task.id} [&#36;{task.area}, &#36;{task.hours}h] -&gt; &#36;{chosen.name} (&#36;{beforePct}% -&gt; &#36;{afterPct}%)&#96;);
  }

  return { tasks, decisions };
}</code></pre>

<p>Tệp thứ ba là Script 1 (<code>node 01-kiem-can-tai-va-canh-bao.mjs</code>) dùng để soi bản kế hoạch nháp <code>draftTasks</code> trước khi chốt:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-kiem-can-tai-va-canh-bao.mjs — Kiem tra ke hoach nhap Iteration 1 truoc khi can chinh</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditPlan } from './planner-engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'iteration1-plan-data.json'), 'utf8')
);

const result = auditPlan(data, data.draftTasks);

console.log(&#96;=== KIEM TRA KE HOACH NHAP: &#36;{data.project} ===&#96;);
console.log(&#96;Milestone: &#36;{data.milestone} | Nguong task &lt;= &#36;{data.maxTaskHours}h&#92;n&#96;);

console.log('Thanh vien        | Gio giao | Ty le | SP | Task (Code) | Trang thai');
console.log('------------------+----------+-------+----+-------------+-----------');
for (const m of result.summary) {
  const row = [
    m.name.padEnd(17),
    &#96;&#36;{m.assignedHours}h/&#36;{m.capacityHours}h&#96;.padStart(8),
    &#96;&#36;{m.utilizationPct}%&#96;.padStart(5),
    String(m.assignedPoints).padStart(2),
    &#96;&#36;{m.taskCount} (&#36;{m.codingCount} code)&#96;.padEnd(11),
    m.status,
  ];
  console.log(row.join(' | '));
}

console.log(&#96;&#92;nCanh bao phat hien (&#36;{result.alerts.length}):&#96;);
for (const a of result.alerts) {
  console.log(&#96;- [&#36;{a.level}] &#36;{a.code}: &#36;{a.message}&#96;);
}

const errorCount = result.alerts.filter((a) =&gt; a.level === 'ERROR').length;
console.log(&#96;&#92;nKet luan: &#36;{errorCount &gt; 0 ? &#96;CHUA DAT (&#36;{errorCount} loi nang can sua truoc khi chot)&#96; : 'DAT'}&#96;);</code></pre>

<div class="out">=== KIEM TRA KE HOACH NHAP: ClinicBook — Dat lich kham phong kham (Nhom G03) ===
Milestone: Iteration 1 (B7-B18) | Nguong task &lt;= 8h

Thanh vien        | Gio giao | Ty le | SP | Task (Code) | Trang thai
------------------+----------+-------+----+-------------+-----------
Dev A (Leader)    |  12h/16h |   75% |  8 | 1 (1 code)  | OK
Dev B (BA/Dev)    |   9h/18h |   50% |  4 | 2 (2 code)  | OK
Dev C (BE Lead)   |  24h/18h |  133% | 14 | 4 (4 code)  | OVERLOAD
Dev D (FE/QA)     |  12h/18h |   67% |  6 | 2 (2 code)  | OK
Dev E (Doc/Dev)   |   4h/16h |   25% |  2 | 1 (0 code)  | UNDERLOAD

Canh bao phat hien (5):
- [ERROR] OVERSIZED_TASK: T-05 (12h) vuot nguong 8h/task — can che nho
- [ERROR] BROKEN_DEPENDENCY: Task T-08 phu thuoc vao ma khong ton tai: T-99
- [ERROR] MEMBER_OVERLOAD: Dev C (BE Lead): 24h / 18h (133%) — QUA TAI
- [WARN] MEMBER_UNDERLOAD: Dev E (Doc/Dev): 4h / 16h (25%) — thieu tai
- [ERROR] LOC_RISK: Dev E (Doc/Dev) co 0 task code — RUI RO THIEU LOC (muc tieu 180 LOC quy doi/iteration)

Ket luan: CHUA DAT (4 loi nang can sua truoc khi chot)</div>

<p>Chỉ trong 1 giây, bốn quả bom nổ chậm đã lộ nguyên hình: <code>T-05 (12h)</code> vượt ngưỡng 1 ngày, <code>T-08</code> trỏ vào mã phụ thuộc ma <code>T-99</code>, <code>Dev C</code> bị quá tải <code>133%</code>, còn <code>Dev E</code> có <code>0</code> task code (chắc chắn dính <code>LOC_RISK</code>!). Giờ ta chẻ <code>T-05</code> thành <code>T-05A</code> (7h BE), <code>T-05B</code> (6h FE), <code>T-05C</code> (5h QA), sửa phụ thuộc của <code>T-08</code>, chỉ ghim cố định 3 task mỏ neo rồi chạy Script 2 (<code>node 02-phan-bo-can-tai-tu-dong.mjs</code>) để máy phân bổ cân tải tự động 10 task còn lại:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-phan-bo-can-tai-tu-dong.mjs — Phan bo task can tai theo ky nang &amp; kiem tra lai Iteration 1</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditPlan, balanceTasks } from './planner-engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'iteration1-plan-data.json'), 'utf8')
);

const { tasks, decisions } = balanceTasks(data, data.refinedTasks);
const result = auditPlan(data, tasks);

console.log(&#96;=== PHAN BO CAN TAI TU DONG: &#36;{data.project} ===&#96;);
console.log(&#96;Milestone: &#36;{data.milestone} | Tong task sau khi che nho: &#36;{tasks.length}&#92;n&#96;);

console.log('Nhat ky phan bo task chua co chu:');
for (const line of decisions) {
  console.log(&#96;  * &#36;{line}&#96;);
}

console.log('&#92;nBang tai sau khi can bang:');
console.log('Thanh vien        | Gio giao | Ty le | SP | Task (Code) | Danh sach ma task');
console.log('------------------+----------+-------+----+-------------+------------------');
for (const m of result.summary) {
  const row = [
    m.name.padEnd(17),
    &#96;&#36;{m.assignedHours}h/&#36;{m.capacityHours}h&#96;.padStart(8),
    &#96;&#36;{m.utilizationPct}%&#96;.padStart(5),
    String(m.assignedPoints).padStart(2),
    &#96;&#36;{m.taskCount} (&#36;{m.codingCount} code)&#96;.padEnd(11),
    m.taskIds.join(', '),
  ];
  console.log(row.join(' | '));
}

console.log('&#92;nThu tu thuc thi theo phu thuoc (Dependency Waves):');
result.waves.forEach((wave, idx) =&gt; {
  console.log(&#96;  Dot &#36;{idx + 1}: &#36;{wave.join(', ')}&#96;);
});

const errorCount = result.alerts.filter((a) =&gt; a.level === 'ERROR').length;
const warnCount = result.alerts.filter((a) =&gt; a.level === 'WARN').length;
console.log(&#96;&#92;nKiem tra lai: &#36;{errorCount} loi nang, &#36;{warnCount} canh bao nhe.&#96;);
for (const a of result.alerts) {
  console.log(&#96;- [&#36;{a.level}] &#36;{a.code}: &#36;{a.message}&#96;);
}
console.log(&#96;Ket luan: &#36;{errorCount === 0 ? 'DAT — san sang tao Issue tren GitLab cho Milestone Iteration 1' : 'CHUA DAT'}&#96;);</code></pre>

<div class="out">=== PHAN BO CAN TAI TU DONG: ClinicBook — Dat lich kham phong kham (Nhom G03) ===
Milestone: Iteration 1 (B7-B18) | Tong task sau khi che nho: 13

Nhat ky phan bo task chua co chu:
  * T-02 [backend, 6h] -&gt; Dev B (BA/Dev) (0% -&gt; 33%)
  * T-03 [backend, 6h] -&gt; Dev C (BE Lead) (28% -&gt; 61%)
  * T-04 [backend, 6h] -&gt; Dev B (BA/Dev) (33% -&gt; 67%)
  * T-05B [frontend, 6h] -&gt; Dev D (FE/QA) (0% -&gt; 33%)
  * T-07 [frontend, 6h] -&gt; Dev E (Doc/Dev) (25% -&gt; 63%)
  * T-08 [frontend, 6h] -&gt; Dev D (FE/QA) (33% -&gt; 67%)
  * T-10 [frontend, 6h] -&gt; Dev A (Leader) (44% -&gt; 81%)
  * T-05C [qa, 5h] -&gt; Dev C (BE Lead) (61% -&gt; 89%)
  * T-09 [frontend, 5h] -&gt; Dev E (Doc/Dev) (63% -&gt; 94%)
  * T-06 [backend, 4h] -&gt; Dev B (BA/Dev) (67% -&gt; 89%)

Bang tai sau khi can bang:
Thanh vien        | Gio giao | Ty le | SP | Task (Code) | Danh sach ma task
------------------+----------+-------+----+-------------+------------------
Dev A (Leader)    |  13h/16h |   81% |  8 | 2 (2 code)  | T-05A, T-10
Dev B (BA/Dev)    |  16h/18h |   89% |  8 | 3 (3 code)  | T-02, T-04, T-06
Dev C (BE Lead)   |  16h/18h |   89% |  9 | 3 (3 code)  | T-01, T-03, T-05C
Dev D (FE/QA)     |  12h/18h |   67% |  6 | 2 (2 code)  | T-05B, T-08
Dev E (Doc/Dev)   |  15h/16h |   94% |  7 | 3 (2 code)  | T-07, T-09, T-11

Thu tu thuc thi theo phu thuoc (Dependency Waves):
  Dot 1: T-01, T-11
  Dot 2: T-02, T-03
  Dot 3: T-04, T-10, T-08
  Dot 4: T-05A, T-07
  Dot 5: T-05B, T-05C, T-06
  Dot 6: T-09

Kiem tra lai: 0 loi nang, 1 canh bao nhe.
- [WARN] NEAR_LIMIT: Dev E (Doc/Dev): 15h / 16h (94%) — sat tran
Ket luan: DAT — san sang tao Issue tren GitLab cho Milestone Iteration 1</div>

<p>Hãy đọc kết quả đó bằng con mắt Trưởng nhóm: <strong>0 lỗi nặng</strong>, cả 5 thành viên đều có <strong>2–3 task code/test thật</strong> (gỡ sạch nguy cơ trắng LOC), không có task nào vượt <code>7h</code>, và 6 Đợt phụ thuộc (Dependency Waves) chỉ ra ngay rằng <code>T-01</code> (Schema) và <code>T-02/T-03</code> (Ca trực &amp; Auth) phải merge trước để không ai ngồi chờ. Đáng giá hơn nữa, cảnh báo nhẹ <code>NEAR_LIMIT: Dev E (94%)</code> nhắc Trưởng nhóm giữ <code>Dev D</code> (đang ở <code>67%</code>) làm vùng đệm an toàn nếu việc chỉnh sửa hồ sơ OA1 phát sinh thêm.</p>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Ở Buổi 5–6 và trong 45 phút chấm On-going Assessment 1, giảng viên sẽ kiểm tra xem nhóm lập kế hoạch bằng tư duy kỹ thuật hay chỉ vẽ bảng cho có. Hãy nắm chắc 4 câu hỏi vấn đáp sát <strong>CQ2.3</strong> &amp; <strong>CQ1.3</strong> cùng 2 câu trắc nghiệm tình huống sau:</p>

<ol>
  <li><strong>Câu 1 (CQ2.3 — Chọn phạm vi &amp; điểm chưa rõ): "Vì sao nhóm chọn 5 Use Case này cho Iteration 1 mà chưa làm màn check-in của Lễ tân hay hủy lịch của Bệnh nhân? Và nhóm còn điểm nào chưa rõ?"</strong>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Nhóm lọc Product Backlog qua 3 tiêu chí: Giá trị, Phụ thuộc và Rủi ro. <code>UC-05</code> (bác sĩ &amp; ca trực) và <code>UC-02</code> (đăng nhập/phân quyền) là phụ thuộc bắt buộc; ghép cùng <code>UC-01</code>, <code>UC-03</code>, <code>UC-04</code> tạo thành lát cắt dọc chạy trọn quy trình đặt lịch để demo sống ở OA1. Nhóm kéo <code>UC-03</code> (chống đặt trùng) lên Iteration 1 vì đó là rủi ro kỹ thuật lớn nhất. Hủy lịch (<code>UC-06</code>) và hàng đợi Lễ tân (<code>UC-07</code>) cần dữ liệu lịch hẹn ổn định từ Iter 1 nên để sang Iter 2. Hiện nhóm có 4 điểm chưa rõ cần thầy/cô chốt: bảng quy đổi 180 LOC của lớp, yêu cầu demo cục bộ hay deploy cho OA1, ca bác sĩ nghỉ đột xuất để ở Iter 1 hay Iter 2, và ngày/buổi chấm cụ thể của OA1 quanh Buổi 17–18."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Nhóm thấy 5 chức năng đầu ngắn dễ làm nên chọn trước. Mọi thứ rõ hết rồi ạ, nhóm không có câu hỏi nào."</li>
      <li><strong>Vì sao:</strong> Nói "không có câu hỏi nào" chứng tỏ nhóm chưa phân tích sâu, còn chọn việc dễ trước sẽ đẩy rủi ro lớn nhất tới cuối kỳ khi không còn thời gian sửa.</li>
    </ul>
  </li>
  <li><strong>Câu 2 (CQ1.3 — Chia task &amp; theo dõi trên GitLab): "Nhóm chia việc thế nào và làm sao phát hiện sớm một bạn đang bị kẹt trước khi làm hỏng buổi demo?"</strong>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Nhóm chẻ mọi User Story thành task tối đa 1 ngày (4–7 giờ). Mỗi task là đúng 1 GitLab Issue có 1 Assignee duy nhất, gắn Milestone <code>Iteration 1</code>, bộ Label 3 trục (<code>type::</code>, <code>area::</code>, <code>priority::</code>) và <code>/estimate</code> giờ. Trên GitLab Issue Board, thẻ nào đứng yên ở cột <code>In Progress</code> quá 2 ngày mà chưa có commit/MR sẽ được nêu ngay trong buổi stand-up 15 phút để pair hỗ trợ hoặc san tải sớm."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Nhóm nhắn trên Zalo chia bạn A làm backend, bạn B làm frontend, rồi trước OA1 hai ngày gom code ghép lại."</li>
      <li><strong>Vì sao:</strong> Giao việc bằng tin nhắn chat không tạo ra <em>Tasks/Issues Log</em> (hạng mục FLM chấm điểm) và giấu kín mọi sự cố tới tận 48 giờ cuối.</li>
    </ul>
  </li>
  <li><strong>Câu 3 (Công bằng LOC &amp; chuẩn bị giải trình từng người): "Kế hoạch Iteration 1 của nhóm đảm bảo thế nào để bạn làm tài liệu và Trưởng nhóm vẫn đạt mục tiêu 180 LOC quy đổi?"</strong>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Nhóm hiểu LOC trong WDP301 là LOC quy đổi theo độ phức tạp và chất lượng màn/chức năng chứ không phải đếm dòng thô, và sẽ bám đúng bảng quy đổi thầy/cô hướng dẫn. Vì giảng viên/hội đồng có thể hỏi riêng từng thành viên về phần mình làm nên bảng phân bổ của nhóm bắt buộc mọi thành viên — gồm Trưởng nhóm (<code>T-05A</code> BE đặt lịch + <code>T-10</code> UI Admin) và bạn phụ trách tài liệu (<code>T-07</code> màn xem bác sĩ/giờ trống + <code>T-09</code> màn Lịch của tôi) — đều sở hữu ít nhất 2 task code thật và nắm chắc để giải trình Merge Request của mình."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Bạn làm tài liệu lo SRS và slide ở Iteration 1, tới Iteration 3 bạn ấy mới bắt đầu code."</li>
      <li><strong>Vì sao:</strong> Đẩy việc code của một thành viên sang Iteration 3 sẽ khiến bạn đó trắng LOC ở OA1/OA2 và phải code gấp, chất lượng thấp sát ngày bảo vệ cuối.</li>
    </ul>
  </li>
  <li><strong>Câu 4 (Ứng phó quá tải giữa Iteration): "Nếu giữa Buổi 11–14 bạn Dev C bị ốm hoặc trùng lịch thi môn khác khi đang cầm các task backend quan trọng, nhóm xử lý ra sao?"</strong>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Nhờ bảng Đợt phụ thuộc (Dependency Waves), nhóm ưu tiên chốt <code>T-01</code> và <code>T-03</code> ngay Đợt 1–2. Nếu Dev C bị ốm hay báo vướng ở stand-up, Dev A hoặc Dev B (đều có kỹ năng backend) sẽ nhận <code>T-03</code>/<code>T-05C</code>, còn Dev D đang có quỹ đệm (67%, kỹ năng FE/QA) sẽ nhận <code>T-07</code> hoặc <code>T-09</code> của Dev E (hoặc <code>T-10</code> của Dev A) để nhả giờ cho việc khác — nếu tổng quỹ giờ cả nhóm vẫn hụt, nhóm chủ động cắt bớt phần phụ kém ưu tiên sang Iter 2 thay vì merge code chưa test."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Nhóm đợi bạn C thi xong rồi thức trắng đêm trước OA1 làm bù."</li>
      <li><strong>Vì sao:</strong> Đánh cược vào đêm cuối phá vỡ kỷ luật quản trị rủi ro và gần như luôn làm vỡ tích hợp ngay ngày demo.</li>
    </ul>
  </li>
</ol>

<p><strong>Tự kiểm nhanh qua 2 câu trắc nghiệm tình huống:</strong></p>
<ul>
  <li><strong>Tình huống A:</strong> Khi chơi Planning Poker cho <code>UC-07</code> (Hàng đợi Lễ tân &amp; check-in), 4 bạn lật <code>13</code> còn 1 bạn lật <code>8</code>. Bước tiếp theo <em>đúng nhất</em> là gì? <em>(1) Ghi <code>13</code> rồi giao trọn cho 1 bạn làm cả tuần · (2) Ép cả nhóm hạ xuống <code>5</code> cho gọn · (3) Nghe người chấm 13 và 8 giải thích, sau đó chẻ <code>UC-07</code> thành các story nhỏ hơn như Xem hàng đợi, Xác nhận/Check-in, Tạo lịch tại quầy rồi mới tách task ≤ 1 ngày.)</em> <strong>Đáp án: (3)</strong> — điểm <code>8</code> hay <code>13</code> là tín hiệu cấu trúc cho thấy story đang quá lớn và gom nhiều luồng vào một chỗ.</li>
  <li><strong>Tình huống B:</strong> Hai ngày trước OA1, một sinh viên sao chép cùng một tệp form 150 dòng thành 4 tệp khác nhau chỉ đổi nhãn tiêu đề thay vì tách component dùng chung để diff Git nhìn dài hơn cho LOC. Hệ quả thật là gì? <em>(1) Chắc chắn đạt tối đa 180 LOC · (2) Bị đánh giá thấp chất lượng mã vì WDP301 chấm LOC quy đổi theo độ phức tạp &amp; chất lượng chức năng, kèm rủi ro lúng túng nếu giảng viên hỏi riêng về thiết kế mã.)</em> <strong>Đáp án: (2)</strong> — bơm dòng thô chỉ làm giảm chất lượng mã, không bao giờ thay thế được độ phức tạp chức năng thật.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Quy trình bạn vừa làm trong WDP301 gần như trùng khớp với cách doanh nghiệp phần mềm vận hành dự án thật, chia theo hai sắc thái phổ biến bạn sẽ gặp khi đi OJT và đi làm:</p>
<ul>
  <li><strong>Công ty sản phẩm (Product — Scrum/Agile):</strong> Trước mỗi Sprint 2 tuần, Product Owner và đội kỹ thuật họp <em>Backlog Refinement</em> (tinh chỉnh backlog) để chốt tiêu chí chấp nhận và ước lượng Story Point bằng Planning Poker. Thay vì đoán mò mãi sức chứa của nhóm, đội đo <strong>Velocity (vận tốc thực tế)</strong> — số Story Point nhóm thực sự hoàn thành ở các Sprint trước — để chốt tải an toàn cho Sprint kế tiếp (xem sâu ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-2-planning-retro">Agile Teamwork Bài 6.2</a>). Toàn bộ thẻ việc nằm trên Jira, Linear, GitLab Boards hoặc công cụ nội bộ.</li>
  <li><strong>Dự án gia công / doanh nghiệp lớn (Outsourcing như FPT Software):</strong> Các dự án ký mốc bàn giao với khách hàng thường kết hợp vòng lặp Agile với bảng <strong>WBS (Work Breakdown Structure — cấu trúc phân rã công việc)</strong> ước lượng bằng <strong>man-day (ngày công)</strong>, trong đó tính rõ phần đệm cho code review, sửa bug và Q&amp;A với khách. Tập thạo cả Story Point lẫn chẻ task theo giờ ngay từ WDP301 sẽ giúp bạn bắt nhịp rất nhanh khi đi OJT — đọc thêm ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-6-uoc-luong-man-day">Agile Teamwork Bài 9.6 (Ước lượng bằng man-day &amp; WBS)</a>.</li>
</ul>
<div class="note-ct"><strong>Liên hệ thực tế trên cuongthai.com:</strong> Ngay trên <code>cuongthai.com</code>, công việc phát triển được vận hành bằng công cụ quản lý dự án kiểu Jira tự làm tên <strong>CT Work</strong> (có board, sprint, issue, review) chứ không giao miệng qua tin nhắn. Giữ mỗi việc gọn trong một issue có chủ rõ ràng và trạng thái minh bạch giúp nhìn phát biết cái gì sẵn sàng review, cái gì đang bị chặn — đúng thói quen bạn đang luyện bằng GitLab Milestone và Issue Board ở bài này (xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">Agile Teamwork Bài 2.4 — Vận hành trên CT Work</a>).</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Khi phỏng vấn OJT ở FPT Software hay vị trí Fresher/Junior Fullstack, nhà tuyển dụng rất thích hỏi về cách nhóm lập kế hoạch và chia việc để kiểm tra xem bạn có thật sự làm việc nhóm hay chỉ đứng nhìn. Hãy chuẩn bị câu trả lời ngắn theo khung <strong>STAR</strong> (<em>Situation / Hoàn cảnh &rarr; Task / Nhiệm vụ &rarr; Action / Hành động &rarr; Result / Kết quả</em> — thay phần trong ngoặc vuông bằng số liệu thật từ đồ án của bạn):</p>
<ol>
  <li><strong>"Trong đồ án web nhóm ở trường, nhóm bạn ước lượng và chia task như thế nào?"</strong>
    <br><em>Gợi ý STAR:</em> <strong>(S)</strong> Ở đồ án MERN môn WDP301 gồm [5] thành viên chạy qua 4 iteration, bản kế hoạch nháp đầu tiên của nhóm dính một task 12 giờ quá lớn và làm bạn phụ trách backend bị quá tải. <strong>(T)</strong> Ở vai [vai trò của bạn], tôi cần làm cho Iteration 1 dự đoán được tiến độ và đảm bảo ai cũng có phần code thật. <strong>(A)</strong> Nhóm chơi Planning Poker neo theo một story chuẩn 2 điểm, chẻ mọi tính năng thành GitLab Issue ≤ 1 ngày có đúng 1 Assignee và nhãn rõ ràng, rồi chạy script Node rà quá tải và thứ tự phụ thuộc trước khi bắt đầu code. <strong>(R)</strong> Cả nhóm giao kịp phần việc của mình và demo mượt trọn lát cắt đặt lịch ngay buổi review đầu tiên.</li>
  <li><strong>"Kể về một lần nhóm bạn ước lượng thiếu hoặc có người bị trễ tiến độ giữa chừng."</strong>
    <br><em>Gợi ý STAR:</em> <strong>(S)</strong> Giữa Iteration 1, task đặt lịch chống trùng tốn nhiều thời gian hơn dự kiến vì khi viết test ca biên phát sinh thêm ràng buộc. <strong>(T)</strong> Nhóm cần giữ hạn demo mà không bỏ qua chất lượng kiểm thử. <strong>(A)</strong> Nhờ theo dõi task nhỏ trên GitLab Board và phát hiện vướng chỉ sau 24 giờ, nhóm thống nhất đẩy một màn chỉnh giao diện phụ sang Iteration 2 và điều một bạn còn quỹ đệm sang viết song song bộ test đồng thời. <strong>(R)</strong> Tính năng lõi được merge sạch kèm test tự động trước mốc đóng băng tính năng.</li>
  <li><strong>"Vì sao bạn chọn làm theo lát cắt dọc (vertical slice) thay vì code xong sạch backend rồi mới làm frontend?"</strong>
    <br><em>Gợi ý trả lời gọn:</em> Cắt dọc giúp phơi bày sớm mọi lệch tên trường JSON, lỗi phân quyền và lỗi UX ngay từ Tuần 2 thay vì Tuần 8, đảm bảo mốc chấm nào cũng có sản phẩm chạy sống để demo, và giúp mỗi thành viên hiểu trọn đường đi dữ liệu từ CSDL tới giao diện.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chốt Backlog Iteration 1 cho dự án của bạn:</strong> Mở đề tài xuyên suốt bạn đã chọn ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a> (và bản SRS từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a>). Chọn 3–5 Use Case tạo thành một <strong>lát cắt dọc</strong> chạy được cho Iteration 1, kèm 2–3 <strong>Câu hỏi mở (Open Questions)</strong> cần hỏi giảng viên (nhớ có câu hỏi về bảng quy đổi LOC của lớp).</li>
  <li><strong>Ước lượng &amp; chẻ nhỏ trong 10 phút:</strong> Chọn 1 Reference Story (<code>2 SP</code>), chấm Story Point cho các story của Iteration 1, và chẻ mọi story có điểm <code>&gt;= 8 SP</code> thành các task cụ thể <code>&lt;= 8h</code>. <em>(Chế độ tự học một mình: lượt 1 ước lượng theo mũ Dev, lượt 2 soi lại toàn bộ luật BR &amp; ca biên theo mũ QA/Reviewer và giữ mức an toàn hơn.)</em></li>
  <li><strong>Chạy thật script Node soát tải &amp; cân tải:</strong> Chép <code>planner-engine.mjs</code>, <code>01-kiem-can-tai-va-canh-bao.mjs</code> và <code>02-phan-bo-can-tai-tu-dong.mjs</code> vào thư mục dự án của bạn, sửa <code>iteration1-plan-data.json</code> thành danh sách thành viên (hoặc 3–4 vai ảo nếu tự học) và danh sách task của chính đề tài bạn, rồi chạy cả hai script.</li>
  <li><strong>Tạo GitLab Issues thật:</strong> Chuyển toàn bộ bảng task sau khi cân tải thành các Issue thật trên repo GitLab nhóm, mỗi Issue có đúng 1 <strong>Assignee</strong>, Milestone <code>Iteration 1</code>, đủ 3 trục <strong>Label</strong> và <code>/estimate</code>.</li>
  <li><strong>Lưu Kế hoạch &amp; Ma trận rủi ro lên OneDrive:</strong> Chỉnh mẫu <code>mau-ke-hoach-iteration-1-clinicbook-g03.md</code> với ít nhất 4 rủi ro sát đề tài của bạn và lưu vào thư mục <code>02_Planning/</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Lệnh <code>node 02-phan-bo-can-tai-tu-dong.mjs</code> chạy trên JSON đề tài của bạn in ra <code>0 loi nang</code> (0 task vượt 8h, 0 lỗi phụ thuộc, 0 thành viên quá tải, 0 cảnh báo <code>LOC_RISK</code>), và trang Milestone <code>Iteration 1</code> trên GitLab hiển thị đủ toàn bộ Issue đã gắn Assignee &amp; Label. Sau bước này bạn đã sẵn sàng gom trọn bộ hồ sơ khởi tạo ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Bài 1.7 (Lab Chương 1 + Mốc dự án 1)</a> và theo dõi tiến độ thực thi sau này ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Bài 6.4</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Product Backlog (Danh sách việc sản phẩm)</span><span class="v">Danh sách tổng duy nhất, xếp theo độ ưu tiên, chứa mọi User Story, tính năng và lỗi của cả dự án.</span></div>
  <div class="kv"><span class="k">Iteration / Sprint Backlog (Danh sách việc vòng lặp)</span><span class="v">Tập con ưu tiên cao nhất và các task ≤ 1 ngày mà nhóm cam kết hoàn thành trong riêng iteration hiện tại.</span></div>
  <div class="kv"><span class="k">Vertical Slice (Lát cắt dọc)</span><span class="v">Xây trọn một luồng người dùng mỏng từ CSDL → API → giao diện React để mỗi iteration đều demo sống được.</span></div>
  <div class="kv"><span class="k">T-shirt Sizing (Ước lượng cỡ áo)</span><span class="v">Định cỡ nhanh, tương đối (<code>XS, S, M, L, XL</code>) để lọc Product Backlog từ sớm trước khi chẻ chi tiết.</span></div>
  <div class="kv"><span class="k">Story Point (Điểm câu chuyện)</span><span class="v">Thang đo tương đối theo dãy Fibonacci (<code>1, 2, 3, 5, 8, 13</code>) gộp khối lượng, độ phức tạp và độ bất định so với một story chuẩn.</span></div>
  <div class="kv"><span class="k">Planning Poker (Bài poker ước lượng)</span><span class="v">Kỹ thuật cả nhóm lật điểm đồng thời để tránh thiên kiến mỏ neo và phát hiện sớm các ca biên bị sót.</span></div>
  <div class="kv"><span class="k">Anchoring Bias (Thiên kiến mỏ neo)</span><span class="v">Hiệu ứng tâm lý khiến con số đầu tiên được nói to kéo ước lượng của mọi người còn lại lệch theo nó.</span></div>
  <div class="kv"><span class="k">Rated LOC (LOC quy đổi 180 / 720)</span><span class="v">Mức LOC tối đa mỗi sinh viên trong WDP301 đánh giá theo độ phức tạp &amp; chất lượng màn/chức năng (180/On-going, 720/Final — hỏi giảng viên bảng quy đổi).</span></div>
  <div class="kv"><span class="k">Dependency Wave (Đợt phụ thuộc)</span><span class="v">Tầng sắp xếp tô-pô cho biết nhóm task nào có thể chạy song song ngay khi các task tiền đề đã merge.</span></div>
  <div class="kv"><span class="k">Risk Register (Ma trận quản lý rủi ro)</span><span class="v">Bảng sống theo dõi các rủi ro dự án, xác suất, tác động, dấu hiệu nhận sớm, cách phòng/cứu và người phụ trách.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Chốt phạm vi Iteration 1 bằng 3 thấu kính (CQ2.3):</strong> Chọn một <strong>lát cắt dọc</strong> giải trình rõ theo <em>Giá trị</em>, <em>Phụ thuộc</em> và <em>Rủi ro</em> (kéo "Viên ngọc" khó nhất lên sớm), kèm danh sách <strong>Điểm chưa rõ</strong> để hỏi giảng viên.</li>
  <li><strong>Ước lượng tương đối, không đoán giờ ảo:</strong> Dùng <strong>T-shirt Sizing</strong> để lọc nhanh, <strong>Story Point (Fibonacci)</strong> neo theo câu chuyện chuẩn <code>2 SP</code> và <strong>Planning Poker</strong> để tránh thiên kiến mỏ neo; story nào <code>&gt;= 8 SP</code> phải chẻ nhỏ.</li>
  <li><strong>Giữ mỗi task ≤ 1 ngày trên GitLab:</strong> Mỗi task là đúng 1 GitLab Issue có 1 <strong>Assignee</strong>, Milestone <code>Iteration 1</code>, bộ <strong>Label</strong> thường 3 trục (tự giữ quy ước mỗi trục một nhãn trên GitLab Free) và <code>/estimate</code>.</li>
  <li><strong>Hiểu đúng luật LOC của FLM:</strong> Mốc 180/720 là <em>LOC quy đổi</em> theo độ phức tạp &amp; chất lượng chức năng — tuyệt đối không bơm dòng copy-paste; hỏi giảng viên bảng quy đổi của lớp và đảm bảo ai cũng có lát cắt code thật mỗi iteration.</li>
  <li><strong>Quản trị rủi ro trước khi sự cố xảy ra:</strong> Luôn đính kèm <strong>Ma trận rủi ro</strong> và lịch trình theo nhịp buổi FLM (dành riêng Buổi 15–16 để tích hợp, test chéo và đóng băng tính năng).</li>
  <li><strong>Tự động kiểm tra bằng script Node.js:</strong> Chạy bộ kiểm quá tải &amp; phân bổ cân tải trước khi khóa kế hoạch để diệt sạch task quá khổ, phụ thuộc lỗi, quá tải cục bộ và rủi ro trắng LOC.</li>
</ul>

<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (Ken Schwaber &amp; Jeff Sutherland)</span><span class="lc-sub">Tài liệu gốc về Product Backlog, Sprint/Iteration Planning và mục tiêu mỗi vòng lặp (bản 11/2020).</span></span>
</a>
<a class="link-card" href="https://agilemanifesto.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tuyên ngôn Phát triển Phần mềm Linh hoạt (Agile Manifesto)</span><span class="lc-sub">Bốn giá trị nền tảng năm 2001 lý giải vì sao phần mềm chạy được qua từng vòng lặp ngắn hiệu quả hơn kế hoạch cứng nhắc.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab — Plan (Issues, Milestones &amp; Boards)</span><span class="lc-sub">Hướng dẫn chi tiết tạo Milestone, Labels, lệnh nhanh (/estimate, /assign) và Issue Board trên GitLab (kèm kiểm tra phạm vi gói).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Tra cứu module chuẩn node:fs, node:path, node:url dùng để viết bộ script soát quá tải và cân tải task.</span></span>
</a>
<a class="link-card" href="/courses/agile-teamwork/learn?lessonSlug=agl-2-3-uoc-luong">
  <span class="lc-ico">🃏</span>
  <span class="lc-body"><span class="lc-title">Học sâu thêm: Ước lượng Story Point &amp; Planning Poker (Agile Teamwork 2.3)</span><span class="lc-sub">Thực hành sâu hơn về ước lượng tương đối, velocity và tình huống lập kế hoạch nhóm thực chiến ở khoá /courses.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.7 — 🧪 Lab 1 + 🛠 Project Milestone 1: Initiation Package|||1.7 — 🧪 Lab 1 + 🛠 Mốc dự án 1: Bộ hồ sơ khởi tạo",
      slug: "wdp301-d1-7-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp thực chiến Chương 1: dùng Git và Node.js kiểm toán sửa 16 lỗi hồ sơ khởi tạo của nhóm mẫu, chấm theo rubric 10 điểm và đóng gói Mốc dự án 1 cho đề tài bạn đã chọn.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 1 · Lesson 1.7 · Lab &amp; Project Milestone 1</span>
<h2>Rescue a broken initiation package — then assemble a submission-ready Project Milestone 1 for your own topic</h2>
<p class="lead">Reading about GitLab, RACI, User Stories, SRS, and Iteration Planning separately feels easy until you have to make them agree with one another before your lecturer reviews the project. In this hands-on Lab + Project Milestone 1 (aligned with FLM Sessions 1–10, INITIATION + early Iteration 1, CLO1, CLO2, CLO4, CLO5, and Constructive Questions CQ1.1–CQ2.3), you will first audit and repair a broken 5-member team's initiation package using real Git and Node.js checks, then build the complete Initiation Package for the capstone topic you registered in Lesson 0.7.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d1-7-lab-a1.webp" alt="Four-pillar initiation package audit illustration showing team governance, screen flow, traceability specification, and balanced iteration tasks converging through an automated quality check into a verified Project Milestone 1 dossier"></p>

<h3>1. The real-world scenario: 48 hours before the initiation review</h3>
<p>Think of starting a software project like applying for a building permit before pouring concrete. You need four papers that match down to every millimeter: who is legally accountable on the site, the floor plan showing how every room connects, the structural blueprint with safety rules, and the weekly work schedule so no mason is buried in three walls while another stands idle. If the floor plan says 3 rooms, the blueprint says 4, and the schedule forgets the plumbing, the crew ends up tearing down concrete two weeks later.</p>
<p>In WDP301, <strong>Group G07</strong> is building <strong>CourtBook</strong> — a campus badminton court booking system on the MERN stack. Notice that CourtBook is intentionally <em>not</em> one of the 6 suggested capstone topics in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a>: just like a real workshop example, it shows every move you need without handing out the answer to your own project. Forty-eight hours before the team's self-imposed cutoff to move into Iteration 1 coding (the FLM schedule places requirements clarification &amp; design in Sessions 7–10 and Iteration 1 review + Iteration 2 planning in Sessions 17–18, while the exact On-going Assessment 1 grading schedule and dossier submission deadline are announced by your class lecturer), Group G07 hands you their repository and initiation data file. They think they are "90% done." Your job is to run an automated 4-pillar audit, uncover every hidden defect across <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a>, and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>, fix all of them cleanly, and then apply the exact same discipline to your own registered project.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillar 1 · L1.3</span><span class="lz-t">Team, GitLab &amp; Repo</span><span class="lz-d">Valid RACI (1 A, &ge; 1 R), protected <code>main</code>, 4 FLM milestones, clean <code>.gitignore</code> and zero <code>.env</code> leaks.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 2 · L1.4</span><span class="lz-t">Requirements &amp; Flow</span><span class="lz-d">No orphan Iteration 1 features, every screen reachable by BFS from an entry screen, and 3-angle Acceptance Criteria.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 3 · L1.5</span><span class="lz-t">SRS &amp; Traceability</span><span class="lz-d">Every Use Case traces to real Features, Screens, and <code>BR-xx</code> rules; zero orphan rules; zero vague NFR wording.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 4 · L1.6</span><span class="lz-t">Iter 1 Plan &amp; LOC</span><span class="lz-d">Tasks &le; 8h, valid acyclic dependencies (Kahn waves), no overloaded teammate, and every member owns code tasks for rated LOC.</span></div>
</div>

<p>If you need a quick refresher before jumping in, review the earlier overview lessons <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-1-requirements">Lesson 1.1</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-2-mvc-structure">Lesson 1.2</a>, or sharpen your standalone workflow skills in <a href="/courses/git/learn?lessonSlug=git-moc-1">Git Milestone 1</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-1-5-lab">Agile Teamwork Lab 1.5 (Sprint 0)</a>.</p>

<h3>2. Lab requirements: 6 tasks to fix Group G07's package</h3>
<p>Before peeking at the reference solution at the bottom of this lesson, complete these six numbered deliverables on your machine (Node.js 22 LTS + Git):</p>
<ol>
  <li><strong>Inspect and clean the Git repository (Lesson 1.3):</strong> Run the starter repo script to see why <code>.env</code> and <code>node_modules/</code> are exposed. Repair <code>.gitignore</code> in the exact rule order (<code>.env</code>, <code>.env.*</code>, then negation <code>!.env.example</code>), create a placeholder-only <code>.env.example</code>, remove tracked <code>.env</code> from the index, and explain why the leaked credentials must still be rotated.</li>
  <li><strong>Fix governance &amp; RACI (Lesson 1.3):</strong> Enable protected <code>main</code>, define all 4 FLM milestones (Iteration 1, 2, 3, Final Iteration), and resolve the dual-Accountable conflict in the RACI matrix so every deliverable has exactly one <code>A</code> and at least one <code>R</code>.</li>
  <li><strong>Repair Requirements, Screen Flow &amp; User Stories (Lesson 1.4):</strong> Eliminate the orphan Iteration 1 feature <code>F-04</code> by mapping it to the right screen, connect the isolated screen <code>SCR-05</code> into the navigation graph from entry screens, and complete <code>US-03</code> with all three required Acceptance Criteria angles (<code>happy_path</code>, <code>business_rule</code>, <code>auth_or_idor</code>).</li>
  <li><strong>Close SRS traceability &amp; rewrite vague NFRs (Lesson 1.5):</strong> Replace the phantom business rule <code>BR-99</code> in <code>UC-03</code>, link the orphan rule <code>BR-02</code> into the right Use Case, and rewrite <code>NFR-01</code> into concrete, laptop-verifiable requirements (pagination cap, Bootstrap responsive widths, unified JSON error envelope).</li>
  <li><strong>Rebalance Iteration 1 tasks &amp; protect LOC fairness (Lesson 1.6):</strong> Split oversized task <code>T-04</code> (14h) into small tasks &le; 8h, eliminate the phantom dependency <code>T-88</code>, relieve overloaded <code>Dev C</code> (22h/16h), and ensure <code>Dev E</code> owns real vertical-slice code tasks instead of 0 code tasks.</li>
  <li><strong>Verify with the automated auditor:</strong> Run the Node.js auditor against your fixed JSON and clean repo until it prints <code>Tong so loi nang: 0</code> and <code>KET QUA: DAT (PASS — san sang nop Moc 1)</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Polishing the Word document while ignoring GitLab and the actual repository.</strong> Many student teams spend an entire Sunday formatting a pretty SRS cover page on OneDrive while leaving <code>main</code> unprotected, committing <code>.env</code> into Git, or forgetting to mirror their Iteration 1 tasks into GitLab Issues. In WDP301, lecturers grade the whole evidence chain — SRS, SDS, Codes, and Tasks/Issues Log — together. One leaked secret or one teammate with zero code commits can sink an entire On-going Assessment.</p></div>

<h3>3. Starter code &amp; running the auditor to expose 16 red failures</h3>
<p>Create a working folder on your laptop (for example <code>lab1-courtbook/</code>) and place the four starter files below inside it. All scripts use Node.js built-in modules only (<code>node:fs</code>, <code>node:path</code>, <code>node:url</code>, <code>node:child_process</code>) — no <code>npm install</code> required. Open Git Bash (Windows) or Terminal (macOS/Linux) inside <code>lab1-courtbook/</code> and run the Bash script first so the broken sample repository exists next to the scripts before Node.js audits it.</p>

<p><strong>Starter file 1 — <code>01-khoi-tao-repo-va-soi-loi.sh</code></strong> (recreates Group G07's broken starter repository in an isolated subfolder next to this script with fake placeholder values only — never put real passwords in any demo):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# 01-khoi-tao-repo-va-soi-loi.sh
# Recreates Group G07's broken starter repo inside a temp folder to inspect repo hygiene.
set -euo pipefail

BASE="$(dirname "$0")/repo-courtbook-loi"
rm -rf "$BASE"
mkdir -p "$BASE/server/src" "$BASE/client/src"

cd "$BASE"
git -c init.defaultBranch=main init -q

# Broken .gitignore: forgot to block .env and node_modules/
cat &gt; .gitignore &lt;&lt; 'EOF'
.DS_Store
*.log
EOF

# Simulated .env (DEMO PLACEHOLDERS ONLY — NOT REAL CREDENTIALS)
cat &gt; .env &lt;&lt; 'EOF'
PORT=3000
MONGODB_URI=mongodb+srv://demo_user:FAKE_DEMO_ONLY@cluster0.example.net/courtbook_demo
JWT_SECRET=FAKE_DEMO_SECRET_DO_NOT_USE
EOF

cat &gt; README.md &lt;&lt; 'EOF'
# CourtBook G07
TODO
EOF

cat &gt; server/package.json &lt;&lt; 'EOF'
{
  "name": "courtbook-server",
  "version": "0.1.0",
  "type": "module"
}
EOF

git add .
GIT_AUTHOR_DATE="2026-10-05T09:00:00+07:00" &#92;
GIT_COMMITTER_DATE="2026-10-05T09:00:00+07:00" &#92;
  git -c user.name="Dev A" -c user.email="dev.a@example.com" &#92;
  commit -q -m "first commit"

echo "=== TEP DANG BI GIT THEO DOI (repo loi) ==="
git ls-files
echo ""
echo "=== KIEM TRA .gitignore VOI .env VA node_modules ==="
git check-ignore -v .env || echo "CANH BAO: .env KHONG bi chan boi .gitignore!"
git check-ignore -v server/node_modules/pkg/index.js || echo "CANH BAO: server/node_modules/ KHONG bi chan boi .gitignore!"
echo ""
echo "=== LICH SU COMMIT ==="
git log --oneline</code></pre>

<p>Real output when running <code>bash 01-khoi-tao-repo-va-soi-loi.sh</code> inside <code>lab1-courtbook/</code>:</p>
<div class="out">=== TEP DANG BI GIT THEO DOI (repo loi) ===
.env
.gitignore
README.md
server/package.json

=== KIEM TRA .gitignore VOI .env VA node_modules ===
CANH BAO: .env KHONG bi chan boi .gitignore!
CANH BAO: server/node_modules/ KHONG bi chan boi .gitignore!

=== LICH SU COMMIT ===
e86d439 first commit</div>

<p><strong>Starter file 2 — <code>ho-so-khoi-tao-loi.json</code></strong> (Group G07's broken initiation dossier spanning Governance/RACI, Requirements/Screen Flow, SRS/RTM, and Iteration 1 Plan — edit a copy of this file to solve the lab):</p>
<pre><code class="language-json">{
  "project": {
    "code": "G07",
    "name": "CourtBook — He thong Dat san Cau long Khuon vien Truong",
    "iteration": "Iteration 1 (B7-B18)"
  },
  "governance": {
    "gitlabGroup": "fptu-wdp301-g07",
    "mainProtected": false,
    "milestones": ["Iteration 1 (B7-B18)"],
    "oneDriveFolders": ["00_Initiation", "01_SRS", "02_SDS", "03_Meeting_Minutes", "04_Testing_QA", "05_Releases"],
    "raci": [
      { "deliverable": "GitLab &amp; Protected main", "roles": { "Dev A": "A/R", "Dev B": "I", "Dev C": "C", "Dev D": "I", "Dev E": "I" } },
      { "deliverable": "Chot SRS &amp; pham vi Iteration 1", "roles": { "Dev A": "A", "Dev B": "A", "Dev C": "C", "Dev D": "C", "Dev E": "R" } },
      { "deliverable": "Ke hoach Iteration 1 &amp; GitLab Issues", "roles": { "Dev A": "A/R", "Dev B": "C", "Dev C": "C", "Dev D": "C", "Dev E": "C" } }
    ]
  },
  "actors": ["Guest", "Player", "Staff", "Admin"],
  "features": [
    { "id": "F-01", "name": "Xem danh sach san va khung gio trong", "actors": ["Guest", "Player"], "moscow": "Must", "iteration": 1 },
    { "id": "F-02", "name": "Dang ky va dang nhap tai khoan", "actors": ["Guest"], "moscow": "Must", "iteration": 1 },
    { "id": "F-03", "name": "Dat khung gio san (chong trung khung gio)", "actors": ["Player"], "moscow": "Must", "iteration": 1 },
    { "id": "F-04", "name": "Huy lich dat san truoc 2 gio", "actors": ["Player"], "moscow": "Must", "iteration": 1 },
    { "id": "F-05", "name": "Check-in nguoi choi va doi trang thai san", "actors": ["Staff"], "moscow": "Should", "iteration": 2 },
    { "id": "F-06", "name": "Quan ly danh muc san va khung gia", "actors": ["Admin"], "moscow": "Must", "iteration": 1 }
  ],
  "screens": [
    { "id": "SCR-01", "name": "Trang chu &amp; Lich san trong", "route": "/courts", "entry": true, "allowedRoles": ["Guest", "Player", "Staff", "Admin"], "features": ["F-01"], "next": ["SCR-02", "SCR-03"] },
    { "id": "SCR-02", "name": "Dang nhap / Dang ky", "route": "/auth", "entry": true, "allowedRoles": ["Guest"], "features": ["F-02"], "next": ["SCR-01", "SCR-03"] },
    { "id": "SCR-03", "name": "Dat san theo khung gio", "route": "/courts/:id/book", "entry": false, "allowedRoles": ["Player"], "features": ["F-03"], "next": ["SCR-04"] },
    { "id": "SCR-04", "name": "Lich dat cua toi", "route": "/my-bookings", "entry": false, "allowedRoles": ["Player"], "features": ["F-01"], "next": ["SCR-01"] },
    { "id": "SCR-05", "name": "Quan tri danh muc san", "route": "/admin/courts", "entry": false, "allowedRoles": ["Admin"], "features": ["F-06"], "next": ["SCR-01"] }
  ],
  "userStories": [
    {
      "id": "US-01",
      "featureId": "F-01",
      "story": "As a Player, I want to filter open badminton courts by date so that I can pick an available slot quickly.",
      "acceptanceCriteria": [
        { "kind": "happy_path", "text": "Given courts exist, when filtering by date, then available slots return HTTP 200." },
        { "kind": "business_rule", "text": "Given invalid date format, when querying, then API returns HTTP 422." },
        { "kind": "auth_or_idor", "text": "Given unauthenticated Guest, when viewing open slots, then public slot list is visible without player personal data." }
      ]
    },
    {
      "id": "US-03",
      "featureId": "F-03",
      "story": "As a Player, I want to book an available 1-hour court slot so that my group has a reserved court.",
      "acceptanceCriteria": [
        { "kind": "happy_path", "text": "Given slot is free, when Player submits booking, then booking is created with HTTP 201." }
      ]
    }
  ],
  "srs": {
    "businessRules": [
      { "id": "BR-01", "text": "Moi khung gio (courtId, date, slotStart) chi co toi da 1 don trang thai PENDING hoac CONFIRMED (partial unique index); trung tra HTTP 409." },
      { "id": "BR-02", "text": "Moi Player chi duoc giu toi da 2 don trang thai PENDING hoac CONFIRMED trong cung mot ngay; vuot qua tra HTTP 409." },
      { "id": "BR-03", "text": "Player chi duoc huy don cua chinh minh (ownerId === req.user.id, sai tra HTTP 403) va truoc gio bat dau it nhat 2 gio (tre tra HTTP 409)." }
    ],
    "useCases": [
      { "id": "UC-01", "name": "Xem lich san trong", "featureId": "F-01", "screenIds": ["SCR-01"], "brIds": [] },
      { "id": "UC-02", "name": "Dang ky va dang nhap", "featureId": "F-02", "screenIds": ["SCR-02"], "brIds": [] },
      { "id": "UC-03", "name": "Dat khung gio san", "featureId": "F-03", "screenIds": ["SCR-03"], "brIds": ["BR-01", "BR-99"] },
      { "id": "UC-04", "name": "Huy lich dat san", "featureId": "F-04", "screenIds": ["SCR-04"], "brIds": ["BR-03"] }
    ],
    "nfrs": [
      { "id": "NFR-01", "text": "He thong phai chay nhanh, giao dien dep va bao mat tot." },
      { "id": "NFR-02", "text": "Mat khau nguoi dung duoc bam bang bcrypt truoc khi luu, khong bao gio tra passwordHash trong JSON response." }
    ]
  },
  "iterationPlan": {
    "members": [
      { "name": "Dev A", "role": "Leader / Backend", "capacityHours": 16 },
      { "name": "Dev B", "role": "BA / Fullstack", "capacityHours": 16 },
      { "name": "Dev C", "role": "Backend Lead", "capacityHours": 16 },
      { "name": "Dev D", "role": "Frontend Lead", "capacityHours": 16 },
      { "name": "Dev E", "role": "QA / Docs", "capacityHours": 16 }
    ],
    "tasks": [
      { "id": "T-01", "title": "Khoi tao monorepo, .gitignore, .env.example", "assignee": "Dev A", "hours": 4, "type": "code", "dependsOn": [] },
      { "id": "T-02", "title": "API dang ky &amp; dang nhap JWT", "assignee": "Dev C", "hours": 8, "type": "code", "dependsOn": ["T-01"] },
      { "id": "T-03", "title": "API danh sach san &amp; loc khung gio", "assignee": "Dev C", "hours": 6, "type": "code", "dependsOn": ["T-01"] },
      { "id": "T-04", "title": "Xay toan bo luong dat san BE + FE + chong trung", "assignee": "Dev B", "hours": 14, "type": "code", "dependsOn": ["T-02", "T-88"] },
      { "id": "T-05", "title": "API huy lich dat san &amp; kiem quyen so huu", "assignee": "Dev C", "hours": 8, "type": "code", "dependsOn": ["T-02"] },
      { "id": "T-06", "title": "Giao dien danh sach san &amp; dang nhap React", "assignee": "Dev D", "hours": 8, "type": "code", "dependsOn": ["T-01"] },
      { "id": "T-07", "title": "Viet SRS v1.0 va slide bao cao", "assignee": "Dev E", "hours": 6, "type": "docs", "dependsOn": [] }
    ]
  }
}</code></pre>

<p><strong>Starter file 3 — <code>initiation-auditor.mjs</code></strong> (checks all 4 pillars automatically — GitLab/RACI/repo hygiene, orphan features &amp; BFS screen reachability &amp; 3-angle AC, SRS traceability &amp; vague wording, and Iteration 1 sizing/dependencies/capacity/LOC risk with Kahn wave ordering — and exports both <code>auditInitiationPackage</code> and <code>printAuditReport</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// initiation-auditor.mjs — Automated Chapter 1 Initiation Package Auditor (Node 22 LTS)</span>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const VAGUE_WORDS = [
  'chay nhanh', 'giao dien dep', 'bao mat tot', 'than thien',
  'de su dung', 'hieu nang cao', 'fast', 'user-friendly', 'secure enough',
];

function isGitIgnored(repoDir, relPath) {
  try {
    execFileSync('git', ['check-ignore', '-q', relPath], { cwd: repoDir, stdio: 'ignore' });
    return true;
  } catch (err) {
    if (err.status === 1) return false;
    throw err;
  }
}

function getTrackedFiles(repoDir) {
  return execFileSync('git', ['ls-files'], { cwd: repoDir, encoding: 'utf8' })
    .split('&#92;n').map((s) =&gt; s.trim()).filter(Boolean);
}

export function auditInitiationPackage(pkg, repoDir) {
  const errors = [];
  const warnings = [];

  <span class="tok-comment">// Pillar 1 (Lesson 1.3): Governance, RACI &amp; Repo hygiene</span>
  const gov = pkg.governance ?? {};
  if (!gov.mainProtected) errors.push('[1.3-GITLAB] Nhanh main chua bat Protected Branch (mainProtected=false).');
  if (!Array.isArray(gov.milestones) || gov.milestones.length &lt; 4) {
    errors.push(&#96;[1.3-GITLAB] Phai tao du 4 Milestone tuong ung 4 iteration FLM, hien co &#36;{gov.milestones?.length ?? 0}.&#96;);
  }
  for (const row of gov.raci ?? []) {
    const vals = Object.values(row.roles);
    const aCount = vals.filter((v) =&gt; v === 'A' || v === 'A/R').length;
    const rCount = vals.filter((v) =&gt; v === 'R' || v === 'A/R').length;
    if (aCount !== 1) errors.push(&#96;[1.3-RACI] "&#36;{row.deliverable}" phai co DUNG 1 nguoi A (Accountable), hien co &#36;{aCount}.&#96;);
    if (rCount &lt; 1) errors.push(&#96;[1.3-RACI] "&#36;{row.deliverable}" phai co it nhat 1 nguoi R (Responsible), hien co 0.&#96;);
  }
  if (repoDir) {
    if (!fs.existsSync(path.join(repoDir, '.git'))) {
      errors.push(&#96;[1.3-REPO] Khong tim thay thu muc Git (.git) tai "&#36;{repoDir}" — hay chay script khoi tao repo truoc khi kiem toan.&#96;);
    } else {
      const tracked = getTrackedFiles(repoDir);
      if (tracked.some((f) =&gt; /(^|&#92;/)&#92;.env(&#92;.|$)/.test(f) &amp;&amp; !f.endsWith('.env.example'))) {
        errors.push('[1.3-REPO] NGUY HIEM: Tep .env dang bi Git theo doi (git ls-files). Can go va xoay mat khau!');
      }
      if (!fs.existsSync(path.join(repoDir, '.env.example'))) errors.push('[1.3-REPO] Thieu tep .env.example cho dong doi cau hinh moi truong.');
      if (!isGitIgnored(repoDir, 'server/node_modules/pkg/index.js')) errors.push('[1.3-REPO] .gitignore chua chan thu muc node_modules/.');
    }
  }

  <span class="tok-comment">// Pillar 2 (Lesson 1.4): Orphan features, BFS screen flow, 3-angle AC</span>
  const featureById = new Map(pkg.features.map((f) =&gt; [f.id, f]));
  const screenById = new Map(pkg.screens.map((s) =&gt; [s.id, s]));
  const mappedFeatures = new Set(pkg.screens.flatMap((s) =&gt; s.features));
  for (const f of pkg.features) {
    if (f.iteration === 1 &amp;&amp; !mappedFeatures.has(f.id)) {
      errors.push(&#96;[1.4-ORPHAN] Chuc nang &#36;{f.id} ("&#36;{f.name}") thuoc Iteration 1 nhung chua gan vao man hinh nao.&#96;);
    }
  }
  const visited = new Set();
  const queue = [];
  for (const s of pkg.screens) { if (s.entry) { visited.add(s.id); queue.push(s.id); } }
  while (queue.length &gt; 0) {
    const cur = screenById.get(queue.shift());
    for (const nxt of cur?.next ?? []) {
      if (screenById.has(nxt) &amp;&amp; !visited.has(nxt)) { visited.add(nxt); queue.push(nxt); }
    }
  }
  for (const s of pkg.screens) {
    if (!visited.has(s.id)) errors.push(&#96;[1.4-FLOW] Man hinh &#36;{s.id} ("&#36;{s.name}") bi co lap — khong the di toi tu man entry nao.&#96;);
  }
  for (const us of pkg.userStories) {
    const kinds = new Set(us.acceptanceCriteria.map((a) =&gt; a.kind));
    const missing = ['happy_path', 'business_rule', 'auth_or_idor'].filter((k) =&gt; !kinds.has(k));
    if (missing.length &gt; 0) errors.push(&#96;[1.4-STORY] &#36;{us.id} thieu Acceptance Criteria loai: &#36;{missing.join(', ')}.&#96;);
  }

  <span class="tok-comment">// Pillar 3 (Lesson 1.5): SRS traceability UC &lt;-&gt; Feature &lt;-&gt; BR &lt;-&gt; Screen &amp; vague NFRs</span>
  const brIds = new Set(pkg.srs.businessRules.map((b) =&gt; b.id));
  const usedBrs = new Set();
  for (const uc of pkg.srs.useCases) {
    if (!featureById.has(uc.featureId)) errors.push(&#96;[1.5-RTM] &#36;{uc.id} tro toi feature ma &#36;{uc.featureId}.&#96;);
    for (const sid of uc.screenIds) if (!screenById.has(sid)) errors.push(&#96;[1.5-RTM] &#36;{uc.id} tro toi man hinh ma &#36;{sid}.&#96;);
    for (const bid of uc.brIds) {
      if (!brIds.has(bid)) errors.push(&#96;[1.5-RTM] &#36;{uc.id} tham chieu luat nghiep vu khong ton tai: &#36;{bid}.&#96;);
      else usedBrs.add(bid);
    }
  }
  for (const br of pkg.srs.businessRules) {
    if (!usedBrs.has(br.id)) errors.push(&#96;[1.5-ORPHAN-BR] Luat &#36;{br.id} chua duoc gan vao bat ky Use Case nao.&#96;);
  }
  for (const nfr of pkg.srs.nfrs) {
    const found = VAGUE_WORDS.filter((w) =&gt; nfr.text.toLowerCase().includes(w));
    if (found.length &gt; 0) errors.push(&#96;[1.5-VAGUE] &#36;{nfr.id} chua tu ngu mo ho khong kiem duoc: "&#36;{found.join('", "')}".&#96;);
  }

  <span class="tok-comment">// Pillar 4 (Lesson 1.6): Task &lt;= 8h, Dependencies + Kahn waves, Capacity &amp; LOC fairness</span>
  const taskById = new Map(pkg.iterationPlan.tasks.map((t) =&gt; [t.id, t]));
  const loadByMember = new Map(pkg.iterationPlan.members.map((m) =&gt; [m.name, { hours: 0, codeTasks: 0, cap: m.capacityHours }]));
  for (const t of pkg.iterationPlan.tasks) {
    if (t.hours &gt; 8) errors.push(&#96;[1.6-SIZE] Task &#36;{t.id} ("&#36;{t.title}") dai &#36;{t.hours}h &gt; 8h (can che nho &lt;= 1 ngay).&#96;);
    for (const dep of t.dependsOn) if (!taskById.has(dep)) errors.push(&#96;[1.6-DEP] Task &#36;{t.id} phu thuoc vao task khong ton tai: &#36;{dep}.&#96;);
    const st = loadByMember.get(t.assignee);
    if (!st) errors.push(&#96;[1.6-ASSIGNEE] Task &#36;{t.id} giao cho nguoi khong co trong nhom: &#36;{t.assignee}.&#96;);
    else { st.hours += t.hours; if (t.type === 'code') st.codeTasks += 1; }
  }
  for (const [name, st] of loadByMember.entries()) {
    const pct = Math.round((st.hours / st.cap) * 100);
    if (st.hours &gt; st.cap) errors.push(&#96;[1.6-OVERLOAD] &#36;{name} bi qua tai: &#36;{st.hours}h/&#36;{st.cap}h (&#36;{pct}%).&#96;);
    else if (pct &gt;= 90) warnings.push(&#96;[1.6-NEAR-LIMIT] &#36;{name} gan cham tran tai: &#36;{st.hours}h/&#36;{st.cap}h (&#36;{pct}%).&#96;);
    if (st.codeTasks === 0) errors.push(&#96;[1.6-LOC-RISK] &#36;{name} co 0 task code — nguy co khong co LOC quy doi o On-going 1.&#96;);
  }
  const inDeg = new Map(pkg.iterationPlan.tasks.map((t) =&gt; [t.id, 0]));
  const adj = new Map(pkg.iterationPlan.tasks.map((t) =&gt; [t.id, []]));
  for (const t of pkg.iterationPlan.tasks) {
    for (const dep of t.dependsOn) if (taskById.has(dep)) { adj.get(dep).push(t.id); inDeg.set(t.id, inDeg.get(t.id) + 1); }
  }
  const waves = []; let ready = pkg.iterationPlan.tasks.filter((t) =&gt; inDeg.get(t.id) === 0).map((t) =&gt; t.id); let placed = 0;
  while (ready.length &gt; 0) {
    waves.push(ready); placed += ready.length; const next = [];
    for (const id of ready) for (const nxt of adj.get(id)) { inDeg.set(nxt, inDeg.get(nxt) - 1); if (inDeg.get(nxt) === 0) next.push(nxt); }
    ready = next;
  }
  if (placed &lt; pkg.iterationPlan.tasks.length) errors.push('[1.6-CYCLE] Phat hien vong lap phu thuoc (circular dependency) giua cac task.');
  return { errors, warnings, loadByMember, waves };
}

export function printAuditReport(title, pkg, result) {
  console.log(&#96;=== &#36;{title} ===&#96;);
  console.log(&#96;Du an: &#36;{pkg.project.code} — &#36;{pkg.project.name} | &#36;{pkg.project.iteration}&#96;);
  console.log(&#96;Tong so loi nang: &#36;{result.errors.length} | Canh bao nhe: &#36;{result.warnings.length}&#96;);
  if (result.errors.length &gt; 0) {
    console.log('&#92;n--- DANH SACH LOI NANG CAN SUA ---');
    result.errors.forEach((e, idx) =&gt; console.log(&#96;  &#36;{idx + 1}. [FAIL] &#36;{e}&#96;));
  }
  if (result.warnings.length &gt; 0) {
    console.log('&#92;n--- CANH BAO NHE ---');
    result.warnings.forEach((w) =&gt; console.log(&#96;  [WARN] &#36;{w}&#96;));
  }
  console.log('&#92;n--- TAI CONG VIEC &amp; SO TASK CODE THEO THANH VIEN ---');
  for (const [name, st] of result.loadByMember.entries()) {
    const pct = Math.round((st.hours / st.cap) * 100);
    console.log(&#96;  - &#36;{name}: &#36;{st.hours}h/&#36;{st.cap}h (&#36;{pct}%) | &#36;{st.codeTasks} task code&#96;);
  }
  console.log('&#92;n--- THU TU DOT CHAY PHU THUOC (KAHN WAVES) ---');
  result.waves.forEach((w, i) =&gt; console.log(&#96;  Dot &#36;{i + 1}: &#36;{w.join(', ')}&#96;));
  console.log(&#96;&#92;nKET QUA: &#36;{result.errors.length === 0 ? 'DAT (PASS — san sang nop Moc 1)' : 'KHONG DAT (FAIL — phai sua het loi nang truoc khi nop)'}&#96;);
}</code></pre>

<p><strong>Starter file 4 — <code>02-kiem-toan-ban-loi.mjs</code></strong> (standalone runner that loads <code>ho-so-khoi-tao-loi.json</code> and <code>repo-courtbook-loi/</code> sitting in the same folder):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-kiem-toan-ban-loi.mjs — Runner for the broken starter package</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditInitiationPackage, printAuditReport } from './initiation-auditor.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(fs.readFileSync(path.join(here, 'ho-so-khoi-tao-loi.json'), 'utf8'));
const repoDir = path.join(here, 'repo-courtbook-loi');

const result = auditInitiationPackage(pkg, repoDir);
printAuditReport('KIEM TOAN HO SO KHOI TAO — BAN KHOI DAU (CO LOI)', pkg, result);</code></pre>

<p>Real output when running <code>node 02-kiem-toan-ban-loi.mjs</code> inside <code>lab1-courtbook/</code> (16 severe failures caught in under one second):</p>
<div class="out">=== KIEM TOAN HO SO KHOI TAO — BAN KHOI DAU (CO LOI) ===
Du an: G07 — CourtBook — He thong Dat san Cau long Khuon vien Truong | Iteration 1 (B7-B18)
Tong so loi nang: 16 | Canh bao nhe: 0

--- DANH SACH LOI NANG CAN SUA ---
  1. [FAIL] [1.3-GITLAB] Nhanh main chua bat Protected Branch (mainProtected=false).
  2. [FAIL] [1.3-GITLAB] Phai tao du 4 Milestone tuong ung 4 iteration FLM, hien co 1.
  3. [FAIL] [1.3-RACI] "Chot SRS &amp; pham vi Iteration 1" phai co DUNG 1 nguoi A (Accountable), hien co 2.
  4. [FAIL] [1.3-REPO] NGUY HIEM: Tep .env dang bi Git theo doi (git ls-files). Can go va xoay mat khau!
  5. [FAIL] [1.3-REPO] Thieu tep .env.example cho dong doi cau hinh moi truong.
  6. [FAIL] [1.3-REPO] .gitignore chua chan thu muc node_modules/.
  7. [FAIL] [1.4-ORPHAN] Chuc nang F-04 ("Huy lich dat san truoc 2 gio") thuoc Iteration 1 nhung chua gan vao man hinh nao.
  8. [FAIL] [1.4-FLOW] Man hinh SCR-05 ("Quan tri danh muc san") bi co lap — khong the di toi tu man entry nao.
  9. [FAIL] [1.4-STORY] US-03 thieu Acceptance Criteria loai: business_rule, auth_or_idor.
  10. [FAIL] [1.5-RTM] UC-03 tham chieu luat nghiep vu khong ton tai: BR-99.
  11. [FAIL] [1.5-ORPHAN-BR] Luat BR-02 chua duoc gan vao bat ky Use Case nao.
  12. [FAIL] [1.5-VAGUE] NFR-01 chua tu ngu mo ho khong kiem duoc: "chay nhanh", "giao dien dep", "bao mat tot".
  13. [FAIL] [1.6-SIZE] Task T-04 ("Xay toan bo luong dat san BE + FE + chong trung") dai 14h &gt; 8h (can che nho &lt;= 1 ngay).
  14. [FAIL] [1.6-DEP] Task T-04 phu thuoc vao task khong ton tai: T-88.
  15. [FAIL] [1.6-OVERLOAD] Dev C bi qua tai: 22h/16h (138%).
  16. [FAIL] [1.6-LOC-RISK] Dev E co 0 task code — nguy co khong co LOC quy doi o On-going 1.

--- TAI CONG VIEC &amp; SO TASK CODE THEO THANH VIEN ---
  - Dev A: 4h/16h (25%) | 1 task code
  - Dev B: 14h/16h (88%) | 1 task code
  - Dev C: 22h/16h (138%) | 3 task code
  - Dev D: 8h/16h (50%) | 1 task code
  - Dev E: 6h/16h (38%) | 0 task code

--- THU TU DOT CHAY PHU THUOC (KAHN WAVES) ---
  Dot 1: T-01, T-07
  Dot 2: T-02, T-03, T-06
  Dot 3: T-04, T-05

KET QUA: KHONG DAT (FAIL — phai sua het loi nang truoc khi nop)</div>

<div class="callout danger"><strong>Attacker's view — what happens if Group G07 ships this broken initiation package?</strong> Three security and integrity disasters are already baked in before a single API line is written: (1) <strong>Credential leak in Git history</strong> — committing <code>.env</code> exposes the database URI and <code>JWT_SECRET</code> to anyone who clones the repo (or the entire Internet if visibility is flipped to Public); simply deleting <code>.env</code> in a later commit does <em>not</em> erase it from older commits, so the credentials must be rotated immediately (see Factor III of the Twelve-Factor App and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>). (2) <strong>IDOR / BOLA (Broken Object Level Authorization)</strong> — because <code>US-03</code> lacks an <code>auth_or_idor</code> acceptance criterion, a backend developer can accidentally trust <code>req.body.playerId</code> instead of <code>req.user.id</code> from the verified JWT, letting Player A book or cancel slots on behalf of Player B. (3) <strong>Double booking &amp; slot hoarding</strong> — because <code>BR-02</code> is orphaned and <code>BR-01</code> is missing from the story AC, two simultaneous requests can reserve the same badminton court slot, or one malicious user can hoard every evening slot on campus.</div>

<h3>4. Three-tier hints — read one tier at a time</h3>
<p>Try fixing all 16 errors yourself first by editing a copy of <code>ho-so-khoi-tao-loi.json</code> and re-running the auditor. Read Tier 1 if you feel lost, Tier 2 if a specific error resists, and Tier 3 only when you are stuck on exact changes:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v">Fix from the outside in, following the four prefixes printed by the auditor: <code>[1.3-*]</code> locks your team process and repo safety first; <code>[1.4-*]</code> makes sure every Iteration 1 feature lives on a reachable screen and every core story covers happy path + rule + auth; <code>[1.5-*]</code> closes broken links in the SRS; <code>[1.6-*]</code> splits giant tasks and spreads real code work fairly across all five teammates.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Pinpoint</span><span class="lz-v"><strong>Governance:</strong> <code>mainProtected: true</code>, 4 FLM milestones, change Dev B from <code>A</code> to <code>R</code> on SRS sign-off. <strong>Requirements:</strong> put <code>F-04</code> onto <code>SCR-04</code> ("My Bookings"), add <code>SCR-05</code> into <code>next</code> of <code>SCR-01</code>/<code>SCR-02</code>, and add <code>business_rule</code> + <code>auth_or_idor</code> ACs to <code>US-03</code>. <strong>SRS:</strong> replace <code>BR-99</code> with <code>BR-02</code> inside <code>UC-03</code>, and replace the three vague phrases in <code>NFR-01</code> with measurable checks. <strong>Plan:</strong> break <code>T-04</code> (14h) into 3 smaller tasks (&le; 8h), delete <code>T-88</code>, move <code>T-03</code> from Dev C to Dev A, and assign vertical-slice code tasks to Dev E.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Near solution</span><span class="lz-v">Exact Iteration 1 task plan across 5 Kahn waves: <strong>Wave 1</strong>: <code>T-01</code> (4h, Dev A, <code>dependsOn: []</code>) and <code>T-09</code> (4h docs, Dev E, <code>dependsOn: []</code>). <strong>Wave 2</strong>: <code>T-02</code> (8h, Dev C, <code>["T-01"]</code>), <code>T-03</code> (6h, moved to Dev A, <code>["T-01"]</code>), and <code>T-06</code> (8h, Dev D, <code>["T-01"]</code>). <strong>Wave 3</strong>: <code>T-08</code> (6h Admin courts <code>SCR-05</code>, Dev B, <code>["T-02"]</code>), <code>T-04A</code> (6h BE booking + <code>BR-01</code>/<code>BR-02</code>, Dev B, <code>["T-02", "T-03"]</code>), and <code>T-04B</code> (6h FE screen <code>SCR-03</code>, Dev D, <code>["T-03"]</code>). <strong>Wave 4</strong>: <code>T-04C</code> (4h API integration tests for 409/403, Dev E, <code>["T-04A"]</code>) and <code>T-05</code> (reduced from 8h to <strong>6h</strong>, Dev C, <code>dependsOn: ["T-04A"]</code> so Dev C lands at 14h/16h). <strong>Wave 5</strong>: <code>T-07</code> (6h FE <code>SCR-04</code> cancel booking, Dev E, <code>["T-05"]</code>). For the repo, put <code>node_modules/</code>, <code>.env</code>, <code>.env.*</code>, then <code>!.env.example</code> in <code>.gitignore</code> and verify with <code>git check-ignore -v</code>.</span></div>
</div>

<h3>5. Grading rubric (10-point scale) — grade yourself like the lecturer</h3>
<p>Use this exact 10-point rubric to self-grade both your Lab rescue of Group G07 and your own Project Milestone 1 dossier before submitting:</p>

<table>
<thead>
<tr><th>Criterion</th><th>Max</th><th>Full marks (90–100%)</th><th>Partial (50–80%)</th><th>Weak (&lt; 50%)</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Governance, RACI &amp; Repo Hygiene (L1.3)</strong></td><td>2.0</td><td>Protected <code>main</code>, 4 FLM milestones, clean RACI (1 A, &ge; 1 R), proper <code>.gitignore</code> order, placeholder-only <code>.env.example</code>, zero tracked <code>.env</code>.</td><td>Repo clean but missing 1 milestone or minor RACI ambiguity.</td><td><code>.env</code> tracked, <code>main</code> unprotected, or no OneDrive/GitLab setup.</td></tr>
<tr><td><strong>2. Requirements, Screen Flow &amp; Stories (L1.4)</strong></td><td>2.0</td><td>Clear Actors + MoSCoW, 0 orphan Iteration 1 features, all screens reachable by BFS, every core User Story has 3-angle Given/When/Then AC.</td><td>All screens connected, but 1–2 stories miss edge/IDOR criteria.</td><td>Orphan features, isolated screens, or only happy-path bullets.</td></tr>
<tr><td><strong>3. SRS, Business Rules &amp; RTM (L1.5)</strong></td><td>2.5</td><td>Full Use Case spec for core feature, numbered <code>BR-xx</code> with 0 orphans/0 phantoms, laptop-testable NFRs, complete RTM + Revision History.</td><td>Valid RTM, but 1 NFR remains vague or missing exception flows.</td><td>Copy-pasted boilerplate, broken IDs, or SRS mixed with DB implementation.</td></tr>
<tr><td><strong>4. Iteration 1 Plan, Dependencies &amp; LOC (L1.6)</strong></td><td>2.5</td><td>All tasks &le; 8h mapped to GitLab Issues, valid acyclic dependencies, all members &le; 100% load, every member owns &ge; 2 code tasks for rated LOC + Risk Matrix + Open Questions.</td><td>Tasks &le; 8h and acyclic, but load skewed or missing risk mitigations.</td><td>Giant 12–16h tasks, broken deps, overloaded dev, or member with 0 code tasks.</td></tr>
<tr><td><strong>5. CQ Readiness &amp; Auditor Evidence</strong></td><td>1.0</td><td>Automated Node.js auditor outputs <code>0 errors / PASS</code> plus crisp written answers to CQ1.1–CQ2.3.</td><td>Auditor passes, but CQ answers lack concrete justification.</td><td>No verification output or unable to explain scope choices.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assigning one teammate "only SRS and slides" with zero code tasks.</strong> In WDP301 (FLM sylID 12037), every student is graded individually on <strong>rated LOC</strong> (180 rated LOC per student for max LOC score at each On-going Assessment, 720 rated LOC at the Final Presentation, evaluated by screen/feature complexity and quality — ask your lecturer for your class's conversion table) plus individual Q&amp;A. Leaving even one teammate with zero code tasks in Iteration 1 puts them at immediate risk of failing the individual assessment — and creates an unfair bottleneck later.</p></div>

<h3>6. 🛠 Project Milestone 1: Assemble the Initiation Package for your own topic</h3>
<p>Now turn the exact same four-pillar checklist onto the <strong>capstone topic you registered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a></strong>. The table below translates what Milestone 1 means for each of the 6 suggested topics (and the self-chosen Option 7):</p>

<table>
<thead>
<tr><th>#</th><th>Your registered topic (L0.7)</th><th>Actors &amp; core "Gem" rule (<code>BR-01</code>)</th><th>Core Iteration 1 vertical slice</th></tr>
</thead>
<tbody>
<tr><td><strong>1</strong></td><td><strong>Clinic Appointment Booking</strong> <em>(course sample)</em></td><td>Guest, Patient, Receptionist/Doctor, Admin · <code>BR-01</code>: no double-booked doctor slot (partial unique index on <code>PENDING</code>/<code>CONFIRMED</code>)</td><td>Login &rarr; Browse doctors/slots &rarr; Book slot (<code>409</code> on clash) &rarr; Cancel &ge; 2h early</td></tr>
<tr><td><strong>2</strong></td><td><strong>Event Ticketing System</strong></td><td>Guest, Buyer, Organizer, Admin · <code>BR-01</code>: atomic seat/ticket stock decrement — never oversell past capacity</td><td>Login &rarr; Browse events &rarr; Reserve &amp; checkout tickets (<code>409</code> when sold out) &rarr; My tickets</td></tr>
<tr><td><strong>3</strong></td><td><strong>Homestay Booking</strong></td><td>Guest, Renter, Host, Admin · <code>BR-01</code>: reject overlapping date ranges (<code>checkIn &lt; existing.checkOut &amp;&amp; checkOut &gt; existing.checkIn</code>)</td><td>Login &rarr; Search listings &rarr; Request stay with weekend pricing &rarr; Host approve/reject</td></tr>
<tr><td><strong>4</strong></td><td><strong>Internal Helpdesk / Ticketing</strong></td><td>Reporter, Support Agent, Shift Lead, Admin · <code>BR-01</code>: strict state machine (<code>NEW &rarr; ASSIGNED &rarr; IN_PROGRESS &rarr; RESOLVED &rarr; CLOSED</code>) + SLA clock</td><td>Login &rarr; Create ticket &rarr; Assign agent &rarr; Legal status transitions + audit log</td></tr>
<tr><td><strong>5</strong></td><td><strong>Mini E-Commerce Store</strong></td><td>Guest, Buyer, Warehouse Staff, Admin · <code>BR-01</code>: atomic stock decrement on checkout (never negative) + auto-restock on cancel</td><td>Login &rarr; Product catalog &rarr; Cart &rarr; Place order (<code>409</code> if out of stock) &rarr; Cancel &amp; restore stock</td></tr>
<tr><td><strong>6</strong></td><td><strong>Mini E-Learning &amp; Quiz</strong></td><td>Guest, Learner, Instructor, Admin · <code>BR-01</code>: server-side grading, attempt limit, and server-checked timer (client cannot forge score)</td><td>Login &rarr; Enroll course &rarr; Start &amp; submit timed quiz &rarr; Server score &amp; review</td></tr>
<tr><td><strong>7</strong></td><td><strong>Self-chosen topic</strong></td><td>2–4 distinct roles · at least 1 non-CRUD domain invariant written as a testable <code>BR-01</code> with HTTP status codes</td><td>Auth + 1 complete end-to-end vertical slice demonstrating <code>BR-01</code> in Iteration 1</td></tr>
</tbody>
</table>

<p>Where does each deliverable live so nothing gets lost between chat messages, Word files, and Git commits?</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GitLab Repository (<code>@fpt.edu.vn</code>, Private)</div><div class="lz-nsub">Monorepo skeleton (<code>client/</code>, <code>server/</code>, <code>docs/</code>), clean <code>.gitignore</code>, placeholder <code>.env.example</code>, <code>README.md</code>, <code>docs/TEAM_WORKING_AGREEMENT.md</code>, <code>.gitlab/issue_templates/feature.md</code>, Protected <code>main</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">GitLab Plan (Issues, Labels, Milestones, Board)</div><div class="lz-nsub">4 FLM Milestones (Iter 1–3 + Final), 3-axis labels (<code>type::</code>, <code>area::</code>, <code>priority::</code>), Iteration 1 tasks &le; 8h with single Assignee + Milestone, Issue Board filtered by Iteration 1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">OneDrive <code>00_Initiation/</code></div><div class="lz-nsub">Topic Registration &amp; RACI Matrix, Q&amp;A Log with lecturer, Competitor Comparison (CQ1.2), and Iteration 1 Plan + Risk Matrix named with version convention (<code>[Group]_[Doc]_v1.0_YYYYMMDD</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">OneDrive <code>01_SRS/</code></div><div class="lz-nsub">SRS v1.0 following your lecturer's official FU template: Actors, Feature list + MoSCoW, Screen Flow + Field/Event tables, full core Use Case spec, <code>BR-xx</code>, testable NFRs, RTM, and Revision History.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Automated Audit Proof (<code>docs/initiation-audit.json</code>)</div><div class="lz-nsub">Your topic's JSON model validated by <code>initiation-auditor.mjs</code> with <code>0</code> severe errors — proving every document and GitLab task stays synchronized.</div></div></div>
</div>

<p><strong>Team Mode (3–5 teammates per FLM) vs. Solo Mode (self-studying alone):</strong></p>
<ul>
  <li><strong>In a real WDP301 team (3–5 students):</strong> The Team Leader holds <code>A</code> for GitLab governance and Milestone 1 sign-off, the BA drafts the SRS/RTM, every developer reviews the Screen Flow and estimates tasks together in <strong>Planning Poker</strong> (each person privately picks an hour or point card and flips it simultaneously to avoid anchoring; large gaps trigger a short discussion before agreeing — see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>), and everyone submits at least one setup/docs branch via <strong>Merge Request</strong> (a GitLab request to merge a branch into <code>main</code> only after at least one teammate peer-reviews it — see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>) before Iteration 1 coding starts.</li>
  <li><strong>In Solo Mode (self-studying alone):</strong> Do <em>not</em> skip RACI, structured estimation, or peer-style self-review (reading your own diff and SRS critically from a reviewer's perspective before merging). Wear the five hats by role (<code>Leader</code>, <code>BA</code>, <code>BE</code>, <code>FE</code>, <code>QA</code>) across separate sessions — write the SRS in the morning as BA, then challenge it in the afternoon as QA/Lecturer — and keep your single developer capacity realistic while still breaking every task &le; 8h. For a full solo-team cadence, see <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project (5 Roles)</a>.</li>
</ul>

<div class="callout ok"><p><strong>🎯 Done when (Project Milestone 1 acceptance checklist)</strong></p><ul><li>Your private GitLab repo has Protected <code>main</code>, 4 FLM milestones, clean <code>.gitignore</code> (<code>git check-ignore -v .env</code> matches), and <code>.env.example</code> with zero real passwords.</li><li>Your OneDrive folder holds versioned <code>v1.0</code> Initiation + SRS files formatted according to your lecturer's template, with a valid RACI matrix (1 <code>A</code>, &ge; 1 <code>R</code> per row).</li><li>Every Iteration 1 feature maps to a reachable screen, every core User Story has 3-angle Acceptance Criteria, and every <code>BR-xx</code> traces to a real Use Case.</li><li>All Iteration 1 tasks are &le; 8h, logged as GitLab Issues, balanced across teammates with zero overload, and every member owns real code tasks.</li><li>Running <code>initiation-auditor.mjs</code> on your own topic's JSON file outputs <code>Tong so loi nang: 0</code> and <code>KET QUA: DAT (PASS — san sang nop Moc 1)</code>.</li></ul><p><strong>What to submit for Milestone 1:</strong> GitLab repository URL + commit hash/tag <code>m1-initiation-v1.0</code>, screenshot of GitLab Milestones + Protected <code>main</code>, OneDrive link to SRS v1.0 &amp; Iteration 1 Plan, and the terminal output of your green audit run.</p></div>

<h3>7. 🎯 Pre-submission review check: 3 questions lecturers ask about Milestone 1</h3>
<p>Before submitting Milestone 1, rehearse these three real questions lecturers ask during initiation reviews (tied directly to CQ1.1–CQ2.3):</p>
<ol>
  <li><strong>Question 1 (CQ2.3 — Scope vs. Risk):</strong> <em>"Why did your team put the double-booking rule (your 'gem') into Iteration 1 instead of leaving it for Iteration 3?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "Because the non-overlap rule (<code>BR-01</code>) defines our core data schema and API contract. Proving it early in a thin vertical slice prevents us from rewriting models and UI forms in Iteration 3, and gives us a real non-CRUD feature to demo at On-going Assessment 1."</li>
      <li><strong>Weak answer:</strong> "We put it in Iteration 1 because we want to finish fast." <em>(Why weak: shows no understanding of technical risk or architectural dependency.)</em></li>
    </ul>
  </li>
  <li><strong>Question 2 (CQ1.1 &amp; CQ2.2 — Consistency):</strong> <em>"How do you guarantee your SRS Use Cases, Screen Flow, and GitLab Issues do not contradict each other?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "We use consistent IDs (<code>F-xx</code>, <code>SCR-xx</code>, <code>UC-xx</code>, <code>BR-xx</code>, <code>T-xx</code>) across the SRS Requirements Traceability Matrix and GitLab Issues, and we run our Node.js audit script before every milestone review to catch orphan features, unreachable screens, and broken rule references."</li>
      <li><strong>Weak answer:</strong> "Each person wrote their own section and we combined the Word files last night." <em>(Why weak: guarantees field drift and mismatched screens.)</em></li>
    </ul>
  </li>
  <li><strong>Question 3 (CQ1.3 &amp; LOC fairness):</strong> <em>"One teammate is weaker at Express/React — how did you plan Iteration 1 so they still contribute real code and pass individual Q&amp;A?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "We assigned them well-scoped tasks &le; 6h with clear acceptance criteria — such as API integration tests for edge cases (<code>T-04C</code>) and the My Bookings &amp; Cancel UI (<code>T-07</code>) — paired with mandatory Merge Request reviews from the backend/frontend leads so they build real rated LOC and understand every line they submit."</li>
      <li><strong>Weak answer:</strong> "They will handle SRS, OneDrive, and slides so the strong coders can go faster." <em>(Why weak: directly breaks WDP301 individual LOC and Q&amp;A expectations.)</em></li>
    </ul>
  </li>
</ol>
<div class="note-ct"><strong>At a real company &amp; OJT interviews:</strong> On many real-world software teams, this preparation phase before feature coding is commonly called a "kickoff readiness" step (<strong>Sprint 0</strong>): agreeing on repository protection, environment templates, requirement baselines, and putting the first sprint's tickets onto a project board (such as GitLab Issues, Jira, or an in-house Jira-style tool like <strong>CT Work</strong> on <code>cuongthai.com</code>). In an OJT interview, recounting how you caught 16 initiation defects (including a tracked <code>.env</code> and an uneven workload) before Iteration 1 using the STAR format immediately sets you apart from candidates who only talk about syntax. See <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">Agile Teamwork 2.4 (CT Work)</a> for how a daily task board runs.</div>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Only compare your work with the reference solution below after you have attempted to fix Group G07's 16 failures yourself.</p>

<p><strong>Summary of all 16 fixes applied to Group G07 (CourtBook):</strong></p>
<table>
<thead>
<tr><th>Error group</th><th>Broken starter state</th><th>Fixed reference state</th></tr>
</thead>
<tbody>
<tr><td><code>[1.3-GITLAB]</code> (#1–#2)</td><td><code>mainProtected: false</code>; only 1 milestone.</td><td><code>mainProtected: true</code>; all 4 FLM milestones (<code>Iteration 1 (B7-B18)</code> &hellip; <code>Final Iteration (B43-B52)</code>).</td></tr>
<tr><td><code>[1.3-RACI]</code> (#3)</td><td>SRS sign-off had 2 <code>A</code> (Dev A &amp; Dev B).</td><td>Dev A = <code>A</code> (final sign-off), Dev B = <code>R</code> (author), Dev C/D/E = <code>C</code>.</td></tr>
<tr><td><code>[1.3-REPO]</code> (#4–#6)</td><td><code>.env</code> tracked, no <code>.env.example</code>, <code>node_modules/</code> unignored.</td><td>Clean <code>.gitignore</code> (<code>node_modules/</code>, <code>.env</code>, <code>.env.*</code>, <code>!.env.example</code>), placeholder <code>.env.example</code>, tracked <code>.env</code> removed + credentials rotated.</td></tr>
<tr><td><code>[1.4-ORPHAN/FLOW/STORY]</code> (#7–#9)</td><td><code>F-04</code> unmapped; <code>SCR-05</code> isolated; <code>US-03</code> missing 2 AC kinds.</td><td>Mapped <code>F-04</code> onto <code>SCR-04</code>; linked <code>SCR-04</code> &amp; <code>SCR-05</code> from <code>SCR-01</code>/<code>SCR-02</code>; added <code>business_rule</code> (<code>409</code>) &amp; <code>auth_or_idor</code> (<code>401/403</code> + JWT <code>playerId</code>) to <code>US-03</code>.</td></tr>
<tr><td><code>[1.5-RTM/VAGUE]</code> (#10–#12)</td><td><code>UC-03</code> cited phantom <code>BR-99</code>; <code>BR-02</code> orphaned; <code>NFR-01</code> vague.</td><td><code>UC-03</code> now cites <code>["BR-01", "BR-02"]</code>; <code>NFR-01</code> specifies pagination <code>limit &lt;= 50</code>, Bootstrap <code>375px/1280px</code>, and one unified JSON error shape.</td></tr>
<tr><td><code>[1.6-PLAN/LOC]</code> (#13–#16)</td><td><code>T-04</code> = 14h &amp; dep <code>T-88</code>; Dev C 22h/16h; Dev E 0 code tasks.</td><td>Split into <code>T-04A</code> (6h), <code>T-04B</code> (6h), <code>T-04C</code> (4h); removed <code>T-88</code>; rebalanced all 5 members to 63%–88% capacity with <strong>2 code tasks each</strong> across 5 clean Kahn waves.</td></tr>
</tbody>
</table>

<p><strong>Reference fix 1 — Clean repository script (<code>04-sua-repo-sach.sh</code>):</strong> Notice that if a real team already pushed <code>.env</code> to GitLab, running <code>git rm --cached .env</code> + committing only removes it from <em>future</em> commits — you must ALSO rotate the database password and <code>JWT_SECRET</code> immediately (and scrub Git history if needed, see <a href="/courses/git/learn?lessonSlug=git-1-5-gitignore">Git 1.5 .gitignore</a>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# 04-sua-repo-sach.sh — Builds the clean Group G07 monorepo and verifies .gitignore rules.
set -euo pipefail

BASE="$(dirname "$0")/repo-courtbook-chuan"
rm -rf "$BASE"
mkdir -p "$BASE/server/src/models" "$BASE/server/src/controllers" "$BASE/server/src/services" &#92;
         "$BASE/server/src/routes" "$BASE/server/src/middlewares" "$BASE/client/src" &#92;
         "$BASE/docs" "$BASE/.gitlab/issue_templates"

cd "$BASE"
git -c init.defaultBranch=main init -q

cat &gt; .gitignore &lt;&lt; 'EOF'
node_modules/
dist/
build/
.DS_Store
*.log
.env
.env.*
!.env.example
EOF

cat &gt; .env.example &lt;&lt; 'EOF'
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/courtbook_dev
JWT_SECRET=change-me-in-local-env
JWT_EXPIRES_IN=15m
EOF

cat &gt; README.md &lt;&lt; 'EOF'
# CourtBook — Nhom G07 (WDP301)

He thong dat san cau long khuon vien truong theo stack MERN (MongoDB, Express, React, Node.js).

## Cau truc thu muc
- &#96;server/&#96;: Express REST API theo phan lop routes -&gt; controllers -&gt; services -&gt; models
- &#96;client/&#96;: React SPA
- &#96;docs/&#96;: Thoa thuan nhom, RACI, checklist nop Moc 1

## Cau hinh moi truong (Ngay 0)
1. Sao chep &#96;.env.example&#96; thanh &#96;.env&#96; (khong bao gio commit &#96;.env&#96;).
2. Cai dat va chay &#96;server/&#96; (tu Chuong 2) va &#96;client/&#96; (tu Chuong 4).
EOF

cat &gt; docs/TEAM_WORKING_AGREEMENT.md &lt;&lt; 'EOF'
# Team Working Agreement — Group G07 (CourtBook)
- Daily check-in: 21:00 (10 phut) tren kenh nhom.
- Protected branch &#96;main&#96;: moi thay doi phai qua Merge Request co it nhat 1 thanh vien review.
- Definition of Done: khong loi lint/test, cap nhat GitLab Issue, khong commit &#96;.env&#96;.
EOF

cat &gt; .gitlab/issue_templates/feature.md &lt;&lt; 'EOF'
## User Story &amp; UC/BR lien quan
- UC / BR:

## Acceptance Criteria (Given / When / Then)
- [ ] Happy path:
- [ ] Business rule / Validation:
- [ ] Auth / Anti-IDOR:

## Definition of Done
- [ ] Code qua self-test va MR da duoc review
EOF

cat &gt; server/package.json &lt;&lt; 'EOF'
{
  "name": "courtbook-server",
  "version": "0.1.0",
  "type": "module"
}
EOF

cat &gt; client/package.json &lt;&lt; 'EOF'
{
  "name": "courtbook-client",
  "version": "0.1.0",
  "private": true
}
EOF

git add .
GIT_AUTHOR_DATE="2026-10-06T09:00:00+07:00" &#92;
GIT_COMMITTER_DATE="2026-10-06T09:00:00+07:00" &#92;
  git -c user.name="Dev A" -c user.email="dev.a@example.com" &#92;
  commit -q -m "chore: initialize clean MERN monorepo with gitignore and env example"

# Simulate a teammate creating a local .env after cloning
cat &gt; .env &lt;&lt; 'EOF'
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/courtbook_dev
JWT_SECRET=local-dev-only
EOF

echo "=== TEP DANG BI GIT THEO DOI (repo chuan) ==="
git ls-files
echo ""
echo "=== KIEM TRA .gitignore ==="
git check-ignore -v .env
git check-ignore -v server/node_modules/pkg/index.js
git check-ignore -v .env.example || echo "OK: .env.example KHONG bi chan (duoc theo doi dung)"
echo ""
echo "=== TRANG THAI GIT SAU KHI TAO .env CUC BO ==="
git status --short || true
echo "(Trong nghia la .env cuc bo da duoc an khoi Git an toan)"
echo ""
echo "=== LICH SU COMMIT ==="
git log --oneline</code></pre>

<p>Real output of <code>bash 04-sua-repo-sach.sh</code> inside <code>lab1-courtbook/</code>:</p>
<div class="out">=== TEP DANG BI GIT THEO DOI (repo chuan) ===
.env.example
.gitignore
.gitlab/issue_templates/feature.md
README.md
client/package.json
docs/TEAM_WORKING_AGREEMENT.md
server/package.json

=== KIEM TRA .gitignore ===
.gitignore:6:.env	.env
.gitignore:1:node_modules/	server/node_modules/pkg/index.js
OK: .env.example KHONG bi chan (duoc theo doi dung)

=== TRANG THAI GIT SAU KHI TAO .env CUC BO ===
(Trong nghia la .env cuc bo da duoc an khoi Git an toan)

=== LICH SU COMMIT ===
dfde2ca chore: initialize clean MERN monorepo with gitignore and env example</div>

<p><strong>Reference fix 2 — Complete repaired initiation JSON (<code>ho-so-khoi-tao-chuan.json</code>):</strong> Save this file inside <code>lab1-courtbook/</code> to compare line-by-line with your own fixes (or copy it as the starting template for the Practice section below):</p>
<pre><code class="language-json">{
  "project": {
    "code": "G07",
    "name": "CourtBook — He thong Dat san Cau long Khuon vien Truong",
    "iteration": "Iteration 1 (B7-B18)"
  },
  "governance": {
    "gitlabGroup": "fptu-wdp301-g07",
    "mainProtected": true,
    "milestones": [
      "Iteration 1 (B7-B18)",
      "Iteration 2 (B19-B30)",
      "Iteration 3 (B31-B42)",
      "Final Iteration (B43-B52)"
    ],
    "oneDriveFolders": ["00_Initiation", "01_SRS", "02_SDS", "03_Meeting_Minutes", "04_Testing_QA", "05_Releases"],
    "raci": [
      { "deliverable": "GitLab &amp; Protected main", "roles": { "Dev A": "A/R", "Dev B": "I", "Dev C": "C", "Dev D": "I", "Dev E": "I" } },
      { "deliverable": "Chot SRS &amp; pham vi Iteration 1", "roles": { "Dev A": "A", "Dev B": "R", "Dev C": "C", "Dev D": "C", "Dev E": "C" } },
      { "deliverable": "Ke hoach Iteration 1 &amp; GitLab Issues", "roles": { "Dev A": "A/R", "Dev B": "C", "Dev C": "C", "Dev D": "C", "Dev E": "C" } }
    ]
  },
  "actors": ["Guest", "Player", "Staff", "Admin"],
  "features": [
    { "id": "F-01", "name": "Xem danh sach san va khung gio trong", "actors": ["Guest", "Player"], "moscow": "Must", "iteration": 1 },
    { "id": "F-02", "name": "Dang ky va dang nhap tai khoan", "actors": ["Guest"], "moscow": "Must", "iteration": 1 },
    { "id": "F-03", "name": "Dat khung gio san (chong trung khung gio)", "actors": ["Player"], "moscow": "Must", "iteration": 1 },
    { "id": "F-04", "name": "Huy lich dat san truoc 2 gio", "actors": ["Player"], "moscow": "Must", "iteration": 1 },
    { "id": "F-05", "name": "Check-in nguoi choi va doi trang thai san", "actors": ["Staff"], "moscow": "Should", "iteration": 2 },
    { "id": "F-06", "name": "Quan ly danh muc san va khung gia", "actors": ["Admin"], "moscow": "Must", "iteration": 1 }
  ],
  "screens": [
    { "id": "SCR-01", "name": "Trang chu &amp; Lich san trong", "route": "/courts", "entry": true, "allowedRoles": ["Guest", "Player", "Staff", "Admin"], "features": ["F-01"], "next": ["SCR-02", "SCR-03", "SCR-04", "SCR-05"] },
    { "id": "SCR-02", "name": "Dang nhap / Dang ky", "route": "/auth", "entry": true, "allowedRoles": ["Guest"], "features": ["F-02"], "next": ["SCR-01", "SCR-03", "SCR-05"] },
    { "id": "SCR-03", "name": "Dat san theo khung gio", "route": "/courts/:id/book", "entry": false, "allowedRoles": ["Player"], "features": ["F-03"], "next": ["SCR-04"] },
    { "id": "SCR-04", "name": "Lich dat cua toi", "route": "/my-bookings", "entry": false, "allowedRoles": ["Player"], "features": ["F-01", "F-04"], "next": ["SCR-01"] },
    { "id": "SCR-05", "name": "Quan tri danh muc san", "route": "/admin/courts", "entry": false, "allowedRoles": ["Admin"], "features": ["F-06"], "next": ["SCR-01"] }
  ],
  "userStories": [
    {
      "id": "US-01",
      "featureId": "F-01",
      "story": "As a Player, I want to filter open badminton courts by date so that I can pick an available slot quickly.",
      "acceptanceCriteria": [
        { "kind": "happy_path", "text": "Given courts exist, when filtering by date, then available slots return HTTP 200." },
        { "kind": "business_rule", "text": "Given invalid date format, when querying, then API returns HTTP 422." },
        { "kind": "auth_or_idor", "text": "Given unauthenticated Guest, when viewing open slots, then public slot list is visible without player personal data." }
      ]
    },
    {
      "id": "US-03",
      "featureId": "F-03",
      "story": "As a Player, I want to book an available 1-hour court slot so that my group has a reserved court.",
      "acceptanceCriteria": [
        { "kind": "happy_path", "text": "Given slot is free, when Player submits booking, then booking is created with HTTP 201." },
        { "kind": "business_rule", "text": "Given slot already has PENDING/CONFIRMED booking or Player holds 2 active bookings that day, when submitting, then API returns HTTP 409 (BR-01, BR-02)." },
        { "kind": "auth_or_idor", "text": "Given unauthenticated request or Guest/Staff role, when calling POST /api/v1/bookings, then API returns HTTP 401/403 and derives playerId strictly from JWT." }
      ]
    }
  ],
  "srs": {
    "businessRules": [
      { "id": "BR-01", "text": "Moi khung gio (courtId, date, slotStart) chi co toi da 1 don trang thai PENDING hoac CONFIRMED (partial unique index); trung tra HTTP 409." },
      { "id": "BR-02", "text": "Moi Player chi duoc giu toi da 2 don trang thai PENDING hoac CONFIRMED trong cung mot ngay; vuot qua tra HTTP 409." },
      { "id": "BR-03", "text": "Player chi duoc huy don cua chinh minh (ownerId === req.user.id, sai tra HTTP 403) va truoc gio bat dau it nhat 2 gio (tre tra HTTP 409)." }
    ],
    "useCases": [
      { "id": "UC-01", "name": "Xem lich san trong", "featureId": "F-01", "screenIds": ["SCR-01"], "brIds": [] },
      { "id": "UC-02", "name": "Dang ky va dang nhap", "featureId": "F-02", "screenIds": ["SCR-02"], "brIds": [] },
      { "id": "UC-03", "name": "Dat khung gio san", "featureId": "F-03", "screenIds": ["SCR-03"], "brIds": ["BR-01", "BR-02"] },
      { "id": "UC-04", "name": "Huy lich dat san", "featureId": "F-04", "screenIds": ["SCR-04"], "brIds": ["BR-03"] }
    ],
    "nfrs": [
      { "id": "NFR-01", "text": "Danh sach san tra ve dung trang theo ?page=&amp;limit= (limit &lt;= 50), giao dien Bootstrap khong vo ngang o 375px va 1280px, va loi API dung 1 khuon JSON thong nhat." },
      { "id": "NFR-02", "text": "Mat khau nguoi dung duoc bam bang bcrypt truoc khi luu, khong bao gio tra passwordHash trong JSON response." }
    ]
  },
  "iterationPlan": {
    "members": [
      { "name": "Dev A", "role": "Leader / Backend", "capacityHours": 16 },
      { "name": "Dev B", "role": "BA / Fullstack", "capacityHours": 16 },
      { "name": "Dev C", "role": "Backend Lead", "capacityHours": 16 },
      { "name": "Dev D", "role": "Frontend Lead", "capacityHours": 16 },
      { "name": "Dev E", "role": "QA / Fullstack", "capacityHours": 16 }
    ],
    "tasks": [
      { "id": "T-01", "title": "Khoi tao monorepo, .gitignore, .env.example", "assignee": "Dev A", "hours": 4, "type": "code", "dependsOn": [] },
      { "id": "T-02", "title": "API dang ky &amp; dang nhap JWT", "assignee": "Dev C", "hours": 8, "type": "code", "dependsOn": ["T-01"] },
      { "id": "T-03", "title": "API danh sach san &amp; loc khung gio", "assignee": "Dev A", "hours": 6, "type": "code", "dependsOn": ["T-01"] },
      { "id": "T-04A", "title": "API dat san + rang buoc chong trung khung gio (BR-01, BR-02)", "assignee": "Dev B", "hours": 6, "type": "code", "dependsOn": ["T-02", "T-03"] },
      { "id": "T-04B", "title": "Giao dien chon khung gio &amp; form dat san (SCR-03)", "assignee": "Dev D", "hours": 6, "type": "code", "dependsOn": ["T-03"] },
      { "id": "T-04C", "title": "Test tich hop API dat san &amp; ca bien 409/403", "assignee": "Dev E", "hours": 4, "type": "code", "dependsOn": ["T-04A"] },
      { "id": "T-05", "title": "API huy lich dat san &amp; kiem quyen so huu (BR-03)", "assignee": "Dev C", "hours": 6, "type": "code", "dependsOn": ["T-04A"] },
      { "id": "T-06", "title": "Giao dien danh sach san &amp; dang nhap React (SCR-01, SCR-02)", "assignee": "Dev D", "hours": 8, "type": "code", "dependsOn": ["T-01"] },
      { "id": "T-07", "title": "Giao dien Lich dat cua toi &amp; nut huy san (SCR-04)", "assignee": "Dev E", "hours": 6, "type": "code", "dependsOn": ["T-05"] },
      { "id": "T-08", "title": "API + man hinh Quan tri danh muc san (SCR-05)", "assignee": "Dev B", "hours": 6, "type": "code", "dependsOn": ["T-02"] },
      { "id": "T-09", "title": "Chot SRS v1.0 &amp; Change Log tren OneDrive", "assignee": "Dev E", "hours": 4, "type": "docs", "dependsOn": [] }
    ]
  }
}</code></pre>

<p><strong>Reference fix 3 — Running the auditor on the repaired package (<code>03-kiem-toan-ban-chuan.mjs</code>):</strong></p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-kiem-toan-ban-chuan.mjs — Audits the fixed JSON + clean repository</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditInitiationPackage, printAuditReport } from './initiation-auditor.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(fs.readFileSync(path.join(here, 'ho-so-khoi-tao-chuan.json'), 'utf8'));
const repoDir = path.join(here, 'repo-courtbook-chuan');

const result = auditInitiationPackage(pkg, repoDir);
printAuditReport('KIEM TOAN HO SO KHOI TAO — BAN CHUAN (SAU KHI SUA)', pkg, result);</code></pre>

<p>Real output of <code>node 03-kiem-toan-ban-chuan.mjs</code> inside <code>lab1-courtbook/</code>:</p>
<div class="out">=== KIEM TOAN HO SO KHOI TAO — BAN CHUAN (SAU KHI SUA) ===
Du an: G07 — CourtBook — He thong Dat san Cau long Khuon vien Truong | Iteration 1 (B7-B18)
Tong so loi nang: 0 | Canh bao nhe: 0

--- TAI CONG VIEC &amp; SO TASK CODE THEO THANH VIEN ---
  - Dev A: 10h/16h (63%) | 2 task code
  - Dev B: 12h/16h (75%) | 2 task code
  - Dev C: 14h/16h (88%) | 2 task code
  - Dev D: 14h/16h (88%) | 2 task code
  - Dev E: 14h/16h (88%) | 2 task code

--- THU TU DOT CHAY PHU THUOC (KAHN WAVES) ---
  Dot 1: T-01, T-09
  Dot 2: T-02, T-03, T-06
  Dot 3: T-08, T-04A, T-04B
  Dot 4: T-04C, T-05
  Dot 5: T-07

KET QUA: DAT (PASS — san sang nop Moc 1)</div>

<p><strong>Reference fix 4 — Submission-ready Milestone 1 Dossier Cover Sheet (copy to OneDrive/GitLab and adapt to your lecturer's official FU template):</strong></p>
<pre><code class="language-text"># INITIATION PACKAGE SUMMARY — MILESTONE 1 (v1.0)
- Group / Mode: [Group code, 3-5 members] (or Solo Mode — 5 hats)
- Project Topic: [Your registered topic from Lesson 0.7]
- GitLab Repo (Private, @fpt.edu.vn): https://gitlab.com/[group]/[repo]
- Protected main: Enabled | Milestones: Iter 1, Iter 2, Iter 3, Final Iter
- OneDrive Root: 00_Initiation/, 01_SRS/, 02_SDS/, 03_Meeting_Minutes/, 04_Testing_QA/, 05_Releases/

## Core "Gem" &amp; Traceability Snapshot
- Gem Feature: [F-xx] -&gt; Use Case [UC-xx] -&gt; Screen [SCR-xx] -&gt; Business Rules [BR-01, BR-02]
- Security Rule: Auth (401/403) + Anti-IDOR ownership check derived strictly from JWT

## Iteration 1 Open Questions for Lecturer (CQ2.3)
1. Exact On-going Assessment 1 grading schedule and dossier submission deadline announced by the lecturer (FLM places Iteration 1 review in Sessions 17-18)?
2. Class-specific rated LOC conversion rules for CRUD vs. core domain flows?
3. Any domain rule adjustments required before freezing SRS v1.0?

## Automated Audit Verification
- Command: node 03-kiem-toan-ban-chuan.mjs
- Result: Tong so loi nang: 0 | KET QUA: DAT (PASS — san sang nop Moc 1)</code></pre>

<h3>🚀 Stretch challenges</h3>
<p>Finished early and want to push to company-grade rigor? Try these three upgrades:</p>
<ol>
  <li><strong>Trigger and inspect a circular dependency:</strong> Temporarily make <code>T-02</code> depend on <code>T-05</code> inside a copy of <code>ho-so-khoi-tao-chuan.json</code>, run the auditor, confirm <code>[1.6-CYCLE]</code> fires, and upgrade <code>initiation-auditor.mjs</code> to print the exact task IDs stuck in the cycle (every task whose remaining <code>inDegree &gt; 0</code> after Kahn's loop).</li>
  <li><strong>Add two deeper cross-checks to the auditor:</strong> (a) Verify that every actor listed on a feature also appears in <code>allowedRoles</code> of at least one screen hosting that feature (catching role-drift bugs from Lesson 1.4); (b) Verify that every <code>.env.example</code> file is scanned by regex so no real <code>mongodb+srv://user:pass@</code> string ever sneaks in.</li>
  <li><strong>Draft the full Use Case specification for <code>UC-04</code> (Cancel Booking):</strong> Write Preconditions, Postconditions, Main Flow, Alternative Flows, and Exception Flows (<code>401</code>, <code>403</code> IDOR, <code>404</code>, <code>409</code> late cancel &lt; 2 hours) — this becomes your direct input when designing the MongoDB schema and REST API contract in Chapter 2 (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Copy <code>ho-so-khoi-tao-chuan.json</code> into a new file named after your own registered project from Lesson 0.7 (for example <code>my-project-initiation.json</code>).</li>
  <li>Replace the project name, RACI matrix, Actors, Iteration 1 Features, Screens (with <code>entry</code> and <code>next</code> links), at least 2 core User Stories (3-angle AC), SRS Use Cases + <code>BR-xx</code> + testable NFRs, and Iteration 1 tasks (&le; 8h each) with your own topic's real details.</li>
  <li>Point <code>03-kiem-toan-ban-chuan.mjs</code> to your JSON file and your real local Git repository folder, then run <code>node 03-kiem-toan-ban-chuan.mjs</code>.</li>
  <li>Fix every reported <code>[FAIL]</code> line until the report prints zero severe errors and balanced workload across your teammates (or realistic solo capacity if working in Solo Mode).</li>
</ol>
<p><strong>Done when:</strong> Running the auditor against your own project's JSON + local Git repo outputs <code>Tong so loi nang: 0</code>, <code>KET QUA: DAT (PASS — san sang nop Moc 1)</code>, and <code>git check-ignore -v .env</code> confirms <code>.env</code> is blocked while <code>.env.example</code> is tracked.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Initiation Package</span><span class="v">The complete Milestone 1 dossier combining team governance, repo hygiene, requirements, SRS v1.0, and the Iteration 1 plan.</span></div>
  <div class="kv"><span class="k">RACI Matrix</span><span class="v">Responsibility grid ensuring every deliverable has exactly one Accountable (A) owner and at least one Responsible (R) doer.</span></div>
  <div class="kv"><span class="k">Protected Branch</span><span class="v">A GitLab rule blocking direct pushes and force-pushes to <code>main</code> so changes enter only through reviewed Merge Requests.</span></div>
  <div class="kv"><span class="k">BFS Screen Reachability</span><span class="v">Graph traversal from entry screens verifying that no designed screen is stranded without navigation paths.</span></div>
  <div class="kv"><span class="k">3-Angle Acceptance Criteria</span><span class="v">Given/When/Then test checks covering Happy Path, Business Rule/Validation, and Authentication/Anti-IDOR.</span></div>
  <div class="kv"><span class="k">RTM (Traceability Matrix)</span><span class="v">Cross-reference table linking Use Cases, Features, Screens, and Business Rules so nothing is orphaned or forgotten.</span></div>
  <div class="kv"><span class="k">Kahn Topological Sort</span><span class="v">Algorithm that orders dependent tasks into parallel execution waves and detects impossible circular dependencies.</span></div>
  <div class="kv"><span class="k">Rated LOC</span><span class="v">Complexity- and quality-adjusted lines of code evaluated per student in WDP301 (180 per On-going, 720 at Final — not raw line count).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 1 is one connected chain: Governance &amp; Repo (L1.3) &rarr; Requirements &amp; Screen Flow (L1.4) &rarr; SRS &amp; RTM (L1.5) &rarr; Iteration 1 Plan &amp; LOC Fairness (L1.6).</li>
  <li>Auditing initiation artifacts with a small Node.js + Git script catches 16+ silent defects in one second — long before they turn into broken code at On-going Assessment 1.</li>
  <li>A leaked <code>.env</code> file is a security incident even in a private repo: remove it from tracking, fix <code>.gitignore</code> ordering, add <code>.env.example</code>, and rotate the exposed credentials.</li>
  <li>Every teammate (3–5 members in FLM, or you across 5 hats in Solo Mode) must own realistic vertical-slice code tasks &le; 8h so rated LOC and individual Q&amp;A stay fair and defensible.</li>
  <li>Always cross-check your Milestone 1 Word/Excel files against the official <em>Guides &amp; Templates</em> handed out by your class lecturer.</li>
  <li>Next step: test your Chapter 1 judgment in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-8-quiz">Lesson 1.8 (Chapter 1 Quiz)</a>, then turn your verified SRS screens into a MongoDB schema and SDS in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation</span><span class="lc-sub">Reference for Protected Branches, Milestones, Issues, Labels, and repository permissions used throughout WDP301.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/gitignore" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Git .gitignore Pattern Rules</span><span class="lc-sub">Official specification explaining top-to-bottom rule order and negation patterns like <code>!.env.example</code>.</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (2020)</span><span class="lc-sub">Concise reference on Product Backlog, Sprint/Iteration Planning, and Definition of Done.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Practical checklist for access control, anti-IDOR ownership checks, and safe API error handling from Day 1.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — Factor III: Config</span><span class="lc-sub">Why environment secrets must live strictly outside source control and never enter Git history.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 1 · Bài 1.7 · Lab &amp; Mốc dự án 1</span>
<h2>Cứu một bộ hồ sơ khởi tạo lỗi — rồi đóng gói Mốc dự án 1 đạt chuẩn cho đề tài của chính bạn</h2>
<p class="lead">Đọc riêng lẻ từng bài về GitLab, RACI, User Story, SRS hay Kế hoạch Iteration thì thấy khá dễ hiểu, nhưng khi gom lại thành một bộ hồ sơ nộp thật trước giảng viên thì mọi thứ lại hay "đá nhau". Trong bài Lab thực chiến + Mốc dự án 1 này (tổng hợp <strong>Buổi 1–10 của FLM</strong>, Pha <strong>INITIATION + đầu Iteration 1</strong>, phủ <strong>CLO1, CLO2, CLO4, CLO5</strong> và các câu hỏi kiến tạo <strong>CQ1.1–CQ2.3</strong>), bạn sẽ tự tay dùng Git và Node.js kiểm toán để "cứu" bộ hồ sơ lỗi của một nhóm 5 người, rồi đóng gói trọn vẹn <strong>Bộ hồ sơ khởi tạo (Initiation Package)</strong> cho chính đề tài xuyên suốt bạn đã đăng ký ở Bài 0.7.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d1-7-lab-a1.webp" alt="Minh họa bộ hồ sơ khởi tạo bốn trụ cột gồm quản trị nhóm, luồng màn hình, đặc tả truy vết và kế hoạch iteration cân tải đi qua cổng kiểm toán tự động để đóng gói thành Mốc dự án 1 đạt chuẩn"></p>

<h3>1. Bối cảnh thực chiến: 48 giờ trước buổi chốt hồ sơ khởi tạo</h3>
<p>Hãy liên tưởng việc khởi tạo một dự án phần mềm nhóm giống như <strong>xin giấy phép xây dựng và chốt hồ sơ thi công trước khi đổ móng nhà</strong>. Bạn cần bốn tập giấy khớp nhau từng milimét: giấy phân quyền ai chịu trách nhiệm cao nhất trên công trường, sơ đồ mặt bằng các phòng thông cửa ra sao, bản vẽ kết cấu kèm quy chuẩn an toàn, và lịch phân công thợ theo từng ngày để không có chuyện một người xây ba bức tường còn người khác ngồi không. Nếu mặt bằng vẽ 3 phòng, bản vẽ ghi 4 phòng, còn lịch thợ quên mất đường ống nước, hai tuần sau cả đội chỉ có nước đập tường xây lại.</p>
<p>Trong bài Lab này, <strong>Nhóm G07</strong> đang làm đề tài <strong>CourtBook — Hệ thống Đặt sân Cầu lông Khuôn viên Trường</strong> theo stack MERN. Cố ý chọn CourtBook <em>không nằm trong</em> 6 đề tài gợi ý ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a> để bạn nhìn thấy trọn vẹn đường đi nước bước mà không bị lộ lời giải cho đề tài của chính mình. Còn đúng 48 giờ nữa là tới hạn nhóm tự đặt trước khi bước sang giai đoạn code chính của Iteration 1 (khung FLM xếp B7–10 là làm rõ yêu cầu + thiết kế phần mềm, B17–18 là review Iteration 1 và lập kế hoạch Iteration 2; còn lịch chấm <strong>On-going Assessment 1</strong> và hạn nộp hồ sơ cụ thể do giảng viên lớp công bố), Nhóm G07 gửi bạn kho mã và tệp hồ sơ khởi tạo với tâm thế "nhóm em làm xong 90% rồi". Nhiệm vụ của bạn là chạy bộ kiểm toán 4 trụ cột nối toàn bộ kiến thức từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a> đến <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>, vá sạch mọi lỗi ẩn, sau đó áp đúng chuẩn này vào đề tài dự án xuyên suốt của bạn.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ cột 1 · Bài 1.3</span><span class="lz-t">Nhóm, GitLab &amp; Repo</span><span class="lz-d">Ma trận RACI hợp lệ (đúng 1 <code>A</code>, &ge; 1 <code>R</code>), khoá nhánh <code>main</code>, đủ 4 milestone FLM, <code>.gitignore</code> sạch và tuyệt đối không lộ <code>.env</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 2 · Bài 1.4</span><span class="lz-t">Yêu cầu &amp; Luồng màn</span><span class="lz-d">Không có chức năng mồ côi ở Iter 1, mọi màn hình đều đi tới được bằng BFS từ màn hình vào, và User Story đủ 3 góc Tiêu chí chấp nhận.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 3 · Bài 1.5</span><span class="lz-t">SRS &amp; Truy vết RTM</span><span class="lz-d">Mọi Use Case truy vết về đúng Feature, Màn hình và luật <code>BR-xx</code> có thật; không có luật mồ côi; không còn NFR mơ hồ.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 4 · Bài 1.6</span><span class="lz-t">Kế hoạch Iter 1 &amp; LOC</span><span class="lz-d">Mọi task &le; 8 giờ, phụ thuộc đúng và không vòng lặp (xếp đợt Kahn), không ai quá tải, và ai cũng có task code để tích lũy LOC quy đổi.</span></div>
</div>

<p>Nếu cần ôn nhanh phần nền tổng quan trước khi vào bài, bạn có thể xem lại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-1-requirements">Bài 1.1</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-2-mvc-structure">Bài 1.2</a>, hoặc luyện thêm tay nghề quy trình ở khoá <a href="/courses/git/learn?lessonSlug=git-moc-1">Git — Mốc dự án 1</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-1-5-lab">Agile Teamwork — Lab 1.5 (Sprint 0)</a>.</p>

<h3>2. Yêu cầu bài Lab: 6 việc cần hoàn thành cho Nhóm G07</h3>
<p>Trước khi kéo xuống xem phần lời giải tham khảo ở cuối bài, hãy tự tay hoàn thành đủ 6 yêu cầu đánh số dưới đây ngay trên máy của bạn (cần Node.js 22 LTS và Git):</p>
<ol>
  <li><strong>Soi và làm sạch kho Git (Bài 1.3):</strong> Chạy script dựng repo lỗi để tận mắt thấy <code>.env</code> và <code>node_modules/</code> đang bị lọt qua <code>.gitignore</code>. Sửa lại <code>.gitignore</code> đúng thứ tự (<code>.env</code>, <code>.env.*</code>, rồi mới tới ngoại lệ <code>!.env.example</code>), tạo tệp <code>.env.example</code> chỉ chứa giá trị giữ chỗ, gỡ <code>.env</code> khỏi chỉ mục theo dõi của Git và giải thích vì sao vẫn bắt buộc phải xoay (đổi mới) mật khẩu đã lộ.</li>
  <li><strong>Chuẩn hoá quản trị GitLab &amp; RACI (Bài 1.3):</strong> Bật <em>Protected Branch</em> (nhánh được bảo vệ) cho <code>main</code>, bổ sung đủ 4 Milestone khớp 4 iteration của FLM, và sửa lỗi hai người cùng giữ chữ <code>A</code> trong bảng RACI sao cho mỗi hạng mục có đúng 1 người <code>A</code> và ít nhất 1 người <code>R</code>.</li>
  <li><strong>Vá Yêu cầu, Luồng màn hình &amp; User Story (Bài 1.4):</strong> Xoá sổ chức năng mồ côi <code>F-04</code> của Iteration 1 bằng cách gắn nó vào đúng màn hình, nối màn hình cô lập <code>SCR-05</code> vào đồ thị điều hướng từ màn hình vào (<em>entry screen</em>), và bổ sung đủ 3 góc Tiêu chí chấp nhận (<em>Acceptance Criteria</em>: <code>happy_path</code>, <code>business_rule</code>, <code>auth_or_idor</code>) cho <code>US-03</code>.</li>
  <li><strong>Khép kín truy vết SRS &amp; viết lại NFR kiểm chứng được (Bài 1.5):</strong> Thay luật ma <code>BR-99</code> trong <code>UC-03</code> bằng luật thật, gắn luật mồ côi <code>BR-02</code> vào đúng Use Case, và viết lại <code>NFR-01</code> thành tiêu chí đo/kiểm chứng được ngay trên laptop (giới hạn phân trang, độ rộng responsive Bootstrap, một khuôn JSON lỗi thống nhất).</li>
  <li><strong>Cân tải Kế hoạch Iteration 1 &amp; bảo vệ công bằng LOC (Bài 1.6):</strong> Chẻ nhỏ task khổng lồ <code>T-04</code> (14 giờ) thành các task &le; 8 giờ, loại bỏ phụ thuộc ma <code>T-88</code>, giảm tải cho <code>Dev C</code> đang bị quá tải (22h/16h), và chia task code thực chất theo lát cắt dọc cho <code>Dev E</code> (đang có 0 task code).</li>
  <li><strong>Kiểm chứng bằng bộ kiểm toán tự động:</strong> Chạy lại script Node.js trên tệp JSON đã sửa và repo sạch cho đến khi màn hình in ra đúng <code>Tong so loi nang: 0</code> và <code>KET QUA: DAT (PASS — san sang nop Moc 1)</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chăm chút file Word thật đẹp rồi bỏ mặc GitLab và kho mã thật.</strong> Rất nhiều nhóm sinh viên dành cả ngày Chủ nhật căn lề bìa SRS trên OneDrive cho thật bóng bẩy, nhưng nhánh <code>main</code> trên GitLab lại không bật bảo vệ, tệp <code>.env</code> nằm chình ình trong lịch sử commit, còn GitLab Issues thì trống trơn. Trong WDP301, giảng viên chấm cả chuỗi bằng chứng — SRS, SDS, mã nguồn và nhật ký Task/Issue — đi liền nhau. Chỉ một tệp bí mật bị lộ hoặc một thành viên không có commit code nào cũng đủ kéo điểm cả buổi On-going Assessment xuống đáy.</p></div>

<h3>3. Mã khởi đầu &amp; chạy bộ kiểm toán thấy 16 lỗi đỏ ngay trên máy</h3>
<p>Tạo một thư mục thực hành trên máy bạn (ví dụ <code>lab1-courtbook/</code>) rồi đặt đủ 4 tệp khởi đầu dưới đây vào cùng thư mục đó. Toàn bộ script chỉ dùng thư viện có sẵn của Node.js (<code>node:fs</code>, <code>node:path</code>, <code>node:url</code>, <code>node:child_process</code>) — không cần chạy <code>npm install</code>. Hãy mở Git Bash (Windows) hoặc Terminal (macOS/Linux) ngay bên trong <code>lab1-courtbook/</code>, chạy script Bash trước để dựng kho Git lỗi mẫu cạnh các tệp script, rồi chạy script Node.js để xem báo cáo kiểm toán đỏ rực.</p>

<p><strong>Tệp khởi đầu 1 — <code>01-khoi-tao-repo-va-soi-loi.sh</code></strong> (tái dựng repo khởi tạo bị lỗi của Nhóm G07 trong thư mục con ngay cạnh script này với chuỗi giả lập — tuyệt đối không dùng mật khẩu thật trong bất kỳ demo nào):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# 01-khoi-tao-repo-va-soi-loi.sh
# Dung lai repo khoi tao BI LOI cua Nhom G07 (CourtBook) trong thu muc tam de soi ve sinh repo.
set -euo pipefail

BASE="$(dirname "$0")/repo-courtbook-loi"
rm -rf "$BASE"
mkdir -p "$BASE/server/src" "$BASE/client/src"

cd "$BASE"
git -c init.defaultBranch=main init -q

# .gitignore loi: quen chan .env va quen chan node_modules/
cat &gt; .gitignore &lt;&lt; 'EOF'
.DS_Store
*.log
EOF

# Tao .env gia lap (CHI LA CHUOI MINH HOA, KHONG PHAI BI MAT THAT)
cat &gt; .env &lt;&lt; 'EOF'
PORT=3000
MONGODB_URI=mongodb+srv://demo_user:FAKE_DEMO_ONLY@cluster0.example.net/courtbook_demo
JWT_SECRET=FAKE_DEMO_SECRET_DO_NOT_USE
EOF

cat &gt; README.md &lt;&lt; 'EOF'
# CourtBook G07
TODO
EOF

cat &gt; server/package.json &lt;&lt; 'EOF'
{
  "name": "courtbook-server",
  "version": "0.1.0",
  "type": "module"
}
EOF

git add .
GIT_AUTHOR_DATE="2026-10-05T09:00:00+07:00" &#92;
GIT_COMMITTER_DATE="2026-10-05T09:00:00+07:00" &#92;
  git -c user.name="Dev A" -c user.email="dev.a@example.com" &#92;
  commit -q -m "first commit"

echo "=== TEP DANG BI GIT THEO DOI (repo loi) ==="
git ls-files
echo ""
echo "=== KIEM TRA .gitignore VOI .env VA node_modules ==="
git check-ignore -v .env || echo "CANH BAO: .env KHONG bi chan boi .gitignore!"
git check-ignore -v server/node_modules/pkg/index.js || echo "CANH BAO: server/node_modules/ KHONG bi chan boi .gitignore!"
echo ""
echo "=== LICH SU COMMIT ==="
git log --oneline</code></pre>

<p>Output chạy thật khi gõ <code>bash 01-khoi-tao-repo-va-soi-loi.sh</code> ngay trong <code>lab1-courtbook/</code>:</p>
<div class="out">=== TEP DANG BI GIT THEO DOI (repo loi) ===
.env
.gitignore
README.md
server/package.json

=== KIEM TRA .gitignore VOI .env VA node_modules ===
CANH BAO: .env KHONG bi chan boi .gitignore!
CANH BAO: server/node_modules/ KHONG bi chan boi .gitignore!

=== LICH SU COMMIT ===
e86d439 first commit</div>

<p><strong>Tệp khởi đầu 2 — <code>ho-so-khoi-tao-loi.json</code></strong> (toàn bộ dữ liệu hồ sơ khởi tạo bị lỗi của Nhóm G07 phủ đủ Quản trị/RACI, Yêu cầu/Luồng màn hình, SRS/RTM và Kế hoạch Iteration 1 — hãy sao chép tệp này rồi tự sửa để giải Lab):</p>
<pre><code class="language-json">{
  "project": {
    "code": "G07",
    "name": "CourtBook — He thong Dat san Cau long Khuon vien Truong",
    "iteration": "Iteration 1 (B7-B18)"
  },
  "governance": {
    "gitlabGroup": "fptu-wdp301-g07",
    "mainProtected": false,
    "milestones": ["Iteration 1 (B7-B18)"],
    "oneDriveFolders": ["00_Initiation", "01_SRS", "02_SDS", "03_Meeting_Minutes", "04_Testing_QA", "05_Releases"],
    "raci": [
      { "deliverable": "GitLab &amp; Protected main", "roles": { "Dev A": "A/R", "Dev B": "I", "Dev C": "C", "Dev D": "I", "Dev E": "I" } },
      { "deliverable": "Chot SRS &amp; pham vi Iteration 1", "roles": { "Dev A": "A", "Dev B": "A", "Dev C": "C", "Dev D": "C", "Dev E": "R" } },
      { "deliverable": "Ke hoach Iteration 1 &amp; GitLab Issues", "roles": { "Dev A": "A/R", "Dev B": "C", "Dev C": "C", "Dev D": "C", "Dev E": "C" } }
    ]
  },
  "actors": ["Guest", "Player", "Staff", "Admin"],
  "features": [
    { "id": "F-01", "name": "Xem danh sach san va khung gio trong", "actors": ["Guest", "Player"], "moscow": "Must", "iteration": 1 },
    { "id": "F-02", "name": "Dang ky va dang nhap tai khoan", "actors": ["Guest"], "moscow": "Must", "iteration": 1 },
    { "id": "F-03", "name": "Dat khung gio san (chong trung khung gio)", "actors": ["Player"], "moscow": "Must", "iteration": 1 },
    { "id": "F-04", "name": "Huy lich dat san truoc 2 gio", "actors": ["Player"], "moscow": "Must", "iteration": 1 },
    { "id": "F-05", "name": "Check-in nguoi choi va doi trang thai san", "actors": ["Staff"], "moscow": "Should", "iteration": 2 },
    { "id": "F-06", "name": "Quan ly danh muc san va khung gia", "actors": ["Admin"], "moscow": "Must", "iteration": 1 }
  ],
  "screens": [
    { "id": "SCR-01", "name": "Trang chu &amp; Lich san trong", "route": "/courts", "entry": true, "allowedRoles": ["Guest", "Player", "Staff", "Admin"], "features": ["F-01"], "next": ["SCR-02", "SCR-03"] },
    { "id": "SCR-02", "name": "Dang nhap / Dang ky", "route": "/auth", "entry": true, "allowedRoles": ["Guest"], "features": ["F-02"], "next": ["SCR-01", "SCR-03"] },
    { "id": "SCR-03", "name": "Dat san theo khung gio", "route": "/courts/:id/book", "entry": false, "allowedRoles": ["Player"], "features": ["F-03"], "next": ["SCR-04"] },
    { "id": "SCR-04", "name": "Lich dat cua toi", "route": "/my-bookings", "entry": false, "allowedRoles": ["Player"], "features": ["F-01"], "next": ["SCR-01"] },
    { "id": "SCR-05", "name": "Quan tri danh muc san", "route": "/admin/courts", "entry": false, "allowedRoles": ["Admin"], "features": ["F-06"], "next": ["SCR-01"] }
  ],
  "userStories": [
    {
      "id": "US-01",
      "featureId": "F-01",
      "story": "As a Player, I want to filter open badminton courts by date so that I can pick an available slot quickly.",
      "acceptanceCriteria": [
        { "kind": "happy_path", "text": "Given courts exist, when filtering by date, then available slots return HTTP 200." },
        { "kind": "business_rule", "text": "Given invalid date format, when querying, then API returns HTTP 422." },
        { "kind": "auth_or_idor", "text": "Given unauthenticated Guest, when viewing open slots, then public slot list is visible without player personal data." }
      ]
    },
    {
      "id": "US-03",
      "featureId": "F-03",
      "story": "As a Player, I want to book an available 1-hour court slot so that my group has a reserved court.",
      "acceptanceCriteria": [
        { "kind": "happy_path", "text": "Given slot is free, when Player submits booking, then booking is created with HTTP 201." }
      ]
    }
  ],
  "srs": {
    "businessRules": [
      { "id": "BR-01", "text": "Moi khung gio (courtId, date, slotStart) chi co toi da 1 don trang thai PENDING hoac CONFIRMED (partial unique index); trung tra HTTP 409." },
      { "id": "BR-02", "text": "Moi Player chi duoc giu toi da 2 don trang thai PENDING hoac CONFIRMED trong cung mot ngay; vuot qua tra HTTP 409." },
      { "id": "BR-03", "text": "Player chi duoc huy don cua chinh minh (ownerId === req.user.id, sai tra HTTP 403) va truoc gio bat dau it nhat 2 gio (tre tra HTTP 409)." }
    ],
    "useCases": [
      { "id": "UC-01", "name": "Xem lich san trong", "featureId": "F-01", "screenIds": ["SCR-01"], "brIds": [] },
      { "id": "UC-02", "name": "Dang ky va dang nhap", "featureId": "F-02", "screenIds": ["SCR-02"], "brIds": [] },
      { "id": "UC-03", "name": "Dat khung gio san", "featureId": "F-03", "screenIds": ["SCR-03"], "brIds": ["BR-01", "BR-99"] },
      { "id": "UC-04", "name": "Huy lich dat san", "featureId": "F-04", "screenIds": ["SCR-04"], "brIds": ["BR-03"] }
    ],
    "nfrs": [
      { "id": "NFR-01", "text": "He thong phai chay nhanh, giao dien dep va bao mat tot." },
      { "id": "NFR-02", "text": "Mat khau nguoi dung duoc bam bang bcrypt truoc khi luu, khong bao gio tra passwordHash trong JSON response." }
    ]
  },
  "iterationPlan": {
    "members": [
      { "name": "Dev A", "role": "Leader / Backend", "capacityHours": 16 },
      { "name": "Dev B", "role": "BA / Fullstack", "capacityHours": 16 },
      { "name": "Dev C", "role": "Backend Lead", "capacityHours": 16 },
      { "name": "Dev D", "role": "Frontend Lead", "capacityHours": 16 },
      { "name": "Dev E", "role": "QA / Docs", "capacityHours": 16 }
    ],
    "tasks": [
      { "id": "T-01", "title": "Khoi tao monorepo, .gitignore, .env.example", "assignee": "Dev A", "hours": 4, "type": "code", "dependsOn": [] },
      { "id": "T-02", "title": "API dang ky &amp; dang nhap JWT", "assignee": "Dev C", "hours": 8, "type": "code", "dependsOn": ["T-01"] },
      { "id": "T-03", "title": "API danh sach san &amp; loc khung gio", "assignee": "Dev C", "hours": 6, "type": "code", "dependsOn": ["T-01"] },
      { "id": "T-04", "title": "Xay toan bo luong dat san BE + FE + chong trung", "assignee": "Dev B", "hours": 14, "type": "code", "dependsOn": ["T-02", "T-88"] },
      { "id": "T-05", "title": "API huy lich dat san &amp; kiem quyen so huu", "assignee": "Dev C", "hours": 8, "type": "code", "dependsOn": ["T-02"] },
      { "id": "T-06", "title": "Giao dien danh sach san &amp; dang nhap React", "assignee": "Dev D", "hours": 8, "type": "code", "dependsOn": ["T-01"] },
      { "id": "T-07", "title": "Viet SRS v1.0 va slide bao cao", "assignee": "Dev E", "hours": 6, "type": "docs", "dependsOn": [] }
    ]
  }
}</code></pre>

<p><strong>Tệp khởi đầu 3 — <code>initiation-auditor.mjs</code></strong> (bộ kiểm toán tự động 4 trụ cột: Quản trị/RACI/vệ sinh repo, Chức năng mồ côi &amp; BFS luồng màn hình &amp; 3 góc AC, Truy vết SRS &amp; từ ngữ mơ hồ, và Kích thước task/phụ thuộc theo đợt Kahn/tải làm việc/rủi ro LOC — export đủ cả <code>auditInitiationPackage</code> lẫn <code>printAuditReport</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// initiation-auditor.mjs — Bo kiem toan tu dong Ho so Khoi tao Chuong 1 (Node 22 LTS)</span>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const VAGUE_WORDS = [
  'chay nhanh', 'giao dien dep', 'bao mat tot', 'than thien',
  'de su dung', 'hieu nang cao', 'fast', 'user-friendly', 'secure enough',
];

function isGitIgnored(repoDir, relPath) {
  try {
    execFileSync('git', ['check-ignore', '-q', relPath], { cwd: repoDir, stdio: 'ignore' });
    return true;
  } catch (err) {
    if (err.status === 1) return false;
    throw err;
  }
}

function getTrackedFiles(repoDir) {
  return execFileSync('git', ['ls-files'], { cwd: repoDir, encoding: 'utf8' })
    .split('&#92;n').map((s) =&gt; s.trim()).filter(Boolean);
}

export function auditInitiationPackage(pkg, repoDir) {
  const errors = [];
  const warnings = [];

  <span class="tok-comment">// Tru cot 1 (Bai 1.3): Quan tri nhom, RACI &amp; Ve sinh repo</span>
  const gov = pkg.governance ?? {};
  if (!gov.mainProtected) errors.push('[1.3-GITLAB] Nhanh main chua bat Protected Branch (mainProtected=false).');
  if (!Array.isArray(gov.milestones) || gov.milestones.length &lt; 4) {
    errors.push(&#96;[1.3-GITLAB] Phai tao du 4 Milestone tuong ung 4 iteration FLM, hien co &#36;{gov.milestones?.length ?? 0}.&#96;);
  }
  for (const row of gov.raci ?? []) {
    const vals = Object.values(row.roles);
    const aCount = vals.filter((v) =&gt; v === 'A' || v === 'A/R').length;
    const rCount = vals.filter((v) =&gt; v === 'R' || v === 'A/R').length;
    if (aCount !== 1) errors.push(&#96;[1.3-RACI] "&#36;{row.deliverable}" phai co DUNG 1 nguoi A (Accountable), hien co &#36;{aCount}.&#96;);
    if (rCount &lt; 1) errors.push(&#96;[1.3-RACI] "&#36;{row.deliverable}" phai co it nhat 1 nguoi R (Responsible), hien co 0.&#96;);
  }
  if (repoDir) {
    if (!fs.existsSync(path.join(repoDir, '.git'))) {
      errors.push(&#96;[1.3-REPO] Khong tim thay thu muc Git (.git) tai "&#36;{repoDir}" — hay chay script khoi tao repo truoc khi kiem toan.&#96;);
    } else {
      const tracked = getTrackedFiles(repoDir);
      if (tracked.some((f) =&gt; /(^|&#92;/)&#92;.env(&#92;.|$)/.test(f) &amp;&amp; !f.endsWith('.env.example'))) {
        errors.push('[1.3-REPO] NGUY HIEM: Tep .env dang bi Git theo doi (git ls-files). Can go va xoay mat khau!');
      }
      if (!fs.existsSync(path.join(repoDir, '.env.example'))) errors.push('[1.3-REPO] Thieu tep .env.example cho dong doi cau hinh moi truong.');
      if (!isGitIgnored(repoDir, 'server/node_modules/pkg/index.js')) errors.push('[1.3-REPO] .gitignore chua chan thu muc node_modules/.');
    }
  }

  <span class="tok-comment">// Tru cot 2 (Bai 1.4): Chuc nang mo coi, BFS luong man hinh &amp; 3 goc AC</span>
  const featureById = new Map(pkg.features.map((f) =&gt; [f.id, f]));
  const screenById = new Map(pkg.screens.map((s) =&gt; [s.id, s]));
  const mappedFeatures = new Set(pkg.screens.flatMap((s) =&gt; s.features));
  for (const f of pkg.features) {
    if (f.iteration === 1 &amp;&amp; !mappedFeatures.has(f.id)) {
      errors.push(&#96;[1.4-ORPHAN] Chuc nang &#36;{f.id} ("&#36;{f.name}") thuoc Iteration 1 nhung chua gan vao man hinh nao.&#96;);
    }
  }
  const visited = new Set();
  const queue = [];
  for (const s of pkg.screens) { if (s.entry) { visited.add(s.id); queue.push(s.id); } }
  while (queue.length &gt; 0) {
    const cur = screenById.get(queue.shift());
    for (const nxt of cur?.next ?? []) {
      if (screenById.has(nxt) &amp;&amp; !visited.has(nxt)) { visited.add(nxt); queue.push(nxt); }
    }
  }
  for (const s of pkg.screens) {
    if (!visited.has(s.id)) errors.push(&#96;[1.4-FLOW] Man hinh &#36;{s.id} ("&#36;{s.name}") bi co lap — khong the di toi tu man entry nao.&#96;);
  }
  for (const us of pkg.userStories) {
    const kinds = new Set(us.acceptanceCriteria.map((a) =&gt; a.kind));
    const missing = ['happy_path', 'business_rule', 'auth_or_idor'].filter((k) =&gt; !kinds.has(k));
    if (missing.length &gt; 0) errors.push(&#96;[1.4-STORY] &#36;{us.id} thieu Acceptance Criteria loai: &#36;{missing.join(', ')}.&#96;);
  }

  <span class="tok-comment">// Tru cot 3 (Bai 1.5): Truy vet SRS UC &lt;-&gt; Feature &lt;-&gt; BR &lt;-&gt; Screen &amp; tu ngu mo ho</span>
  const brIds = new Set(pkg.srs.businessRules.map((b) =&gt; b.id));
  const usedBrs = new Set();
  for (const uc of pkg.srs.useCases) {
    if (!featureById.has(uc.featureId)) errors.push(&#96;[1.5-RTM] &#36;{uc.id} tro toi feature ma &#36;{uc.featureId}.&#96;);
    for (const sid of uc.screenIds) if (!screenById.has(sid)) errors.push(&#96;[1.5-RTM] &#36;{uc.id} tro toi man hinh ma &#36;{sid}.&#96;);
    for (const bid of uc.brIds) {
      if (!brIds.has(bid)) errors.push(&#96;[1.5-RTM] &#36;{uc.id} tham chieu luat nghiep vu khong ton tai: &#36;{bid}.&#96;);
      else usedBrs.add(bid);
    }
  }
  for (const br of pkg.srs.businessRules) {
    if (!usedBrs.has(br.id)) errors.push(&#96;[1.5-ORPHAN-BR] Luat &#36;{br.id} chua duoc gan vao bat ky Use Case nao.&#96;);
  }
  for (const nfr of pkg.srs.nfrs) {
    const found = VAGUE_WORDS.filter((w) =&gt; nfr.text.toLowerCase().includes(w));
    if (found.length &gt; 0) errors.push(&#96;[1.5-VAGUE] &#36;{nfr.id} chua tu ngu mo ho khong kiem duoc: "&#36;{found.join('", "')}".&#96;);
  }

  <span class="tok-comment">// Tru cot 4 (Bai 1.6): Task &lt;= 8h, Phu thuoc + xep dot Kahn, Tai lam viec &amp; cong bang LOC</span>
  const taskById = new Map(pkg.iterationPlan.tasks.map((t) =&gt; [t.id, t]));
  const loadByMember = new Map(pkg.iterationPlan.members.map((m) =&gt; [m.name, { hours: 0, codeTasks: 0, cap: m.capacityHours }]));
  for (const t of pkg.iterationPlan.tasks) {
    if (t.hours &gt; 8) errors.push(&#96;[1.6-SIZE] Task &#36;{t.id} ("&#36;{t.title}") dai &#36;{t.hours}h &gt; 8h (can che nho &lt;= 1 ngay).&#96;);
    for (const dep of t.dependsOn) if (!taskById.has(dep)) errors.push(&#96;[1.6-DEP] Task &#36;{t.id} phu thuoc vao task khong ton tai: &#36;{dep}.&#96;);
    const st = loadByMember.get(t.assignee);
    if (!st) errors.push(&#96;[1.6-ASSIGNEE] Task &#36;{t.id} giao cho nguoi khong co trong nhom: &#36;{t.assignee}.&#96;);
    else { st.hours += t.hours; if (t.type === 'code') st.codeTasks += 1; }
  }
  for (const [name, st] of loadByMember.entries()) {
    const pct = Math.round((st.hours / st.cap) * 100);
    if (st.hours &gt; st.cap) errors.push(&#96;[1.6-OVERLOAD] &#36;{name} bi qua tai: &#36;{st.hours}h/&#36;{st.cap}h (&#36;{pct}%).&#96;);
    else if (pct &gt;= 90) warnings.push(&#96;[1.6-NEAR-LIMIT] &#36;{name} gan cham tran tai: &#36;{st.hours}h/&#36;{st.cap}h (&#36;{pct}%).&#96;);
    if (st.codeTasks === 0) errors.push(&#96;[1.6-LOC-RISK] &#36;{name} co 0 task code — nguy co khong co LOC quy doi o On-going 1.&#96;);
  }
  const inDeg = new Map(pkg.iterationPlan.tasks.map((t) =&gt; [t.id, 0]));
  const adj = new Map(pkg.iterationPlan.tasks.map((t) =&gt; [t.id, []]));
  for (const t of pkg.iterationPlan.tasks) {
    for (const dep of t.dependsOn) if (taskById.has(dep)) { adj.get(dep).push(t.id); inDeg.set(t.id, inDeg.get(t.id) + 1); }
  }
  const waves = []; let ready = pkg.iterationPlan.tasks.filter((t) =&gt; inDeg.get(t.id) === 0).map((t) =&gt; t.id); let placed = 0;
  while (ready.length &gt; 0) {
    waves.push(ready); placed += ready.length; const next = [];
    for (const id of ready) for (const nxt of adj.get(id)) { inDeg.set(nxt, inDeg.get(nxt) - 1); if (inDeg.get(nxt) === 0) next.push(nxt); }
    ready = next;
  }
  if (placed &lt; pkg.iterationPlan.tasks.length) errors.push('[1.6-CYCLE] Phat hien vong lap phu thuoc (circular dependency) giua cac task.');
  return { errors, warnings, loadByMember, waves };
}

export function printAuditReport(title, pkg, result) {
  console.log(&#96;=== &#36;{title} ===&#96;);
  console.log(&#96;Du an: &#36;{pkg.project.code} — &#36;{pkg.project.name} | &#36;{pkg.project.iteration}&#96;);
  console.log(&#96;Tong so loi nang: &#36;{result.errors.length} | Canh bao nhe: &#36;{result.warnings.length}&#96;);
  if (result.errors.length &gt; 0) {
    console.log('&#92;n--- DANH SACH LOI NANG CAN SUA ---');
    result.errors.forEach((e, idx) =&gt; console.log(&#96;  &#36;{idx + 1}. [FAIL] &#36;{e}&#96;));
  }
  if (result.warnings.length &gt; 0) {
    console.log('&#92;n--- CANH BAO NHE ---');
    result.warnings.forEach((w) =&gt; console.log(&#96;  [WARN] &#36;{w}&#96;));
  }
  console.log('&#92;n--- TAI CONG VIEC &amp; SO TASK CODE THEO THANH VIEN ---');
  for (const [name, st] of result.loadByMember.entries()) {
    const pct = Math.round((st.hours / st.cap) * 100);
    console.log(&#96;  - &#36;{name}: &#36;{st.hours}h/&#36;{st.cap}h (&#36;{pct}%) | &#36;{st.codeTasks} task code&#96;);
  }
  console.log('&#92;n--- THU TU DOT CHAY PHU THUOC (KAHN WAVES) ---');
  result.waves.forEach((w, i) =&gt; console.log(&#96;  Dot &#36;{i + 1}: &#36;{w.join(', ')}&#96;));
  console.log(&#96;&#92;nKET QUA: &#36;{result.errors.length === 0 ? 'DAT (PASS — san sang nop Moc 1)' : 'KHONG DAT (FAIL — phai sua het loi nang truoc khi nop)'}&#96;);
}</code></pre>

<p><strong>Tệp khởi đầu 4 — <code>02-kiem-toan-ban-loi.mjs</code></strong> (tệp chạy độc lập đọc <code>ho-so-khoi-tao-loi.json</code> và thư mục <code>repo-courtbook-loi/</code> nằm cùng chỗ):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-kiem-toan-ban-loi.mjs — Chay kiem toan ban khoi dau bi loi</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditInitiationPackage, printAuditReport } from './initiation-auditor.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(fs.readFileSync(path.join(here, 'ho-so-khoi-tao-loi.json'), 'utf8'));
const repoDir = path.join(here, 'repo-courtbook-loi');

const result = auditInitiationPackage(pkg, repoDir);
printAuditReport('KIEM TOAN HO SO KHOI TAO — BAN KHOI DAU (CO LOI)', pkg, result);</code></pre>

<p>Output chạy thật khi gõ <code>node 02-kiem-toan-ban-loi.mjs</code> ngay trong <code>lab1-courtbook/</code> (bắt trọn 16 lỗi nặng trong chưa đầy 1 giây):</p>
<div class="out">=== KIEM TOAN HO SO KHOI TAO — BAN KHOI DAU (CO LOI) ===
Du an: G07 — CourtBook — He thong Dat san Cau long Khuon vien Truong | Iteration 1 (B7-B18)
Tong so loi nang: 16 | Canh bao nhe: 0

--- DANH SACH LOI NANG CAN SUA ---
  1. [FAIL] [1.3-GITLAB] Nhanh main chua bat Protected Branch (mainProtected=false).
  2. [FAIL] [1.3-GITLAB] Phai tao du 4 Milestone tuong ung 4 iteration FLM, hien co 1.
  3. [FAIL] [1.3-RACI] "Chot SRS &amp; pham vi Iteration 1" phai co DUNG 1 nguoi A (Accountable), hien co 2.
  4. [FAIL] [1.3-REPO] NGUY HIEM: Tep .env dang bi Git theo doi (git ls-files). Can go va xoay mat khau!
  5. [FAIL] [1.3-REPO] Thieu tep .env.example cho dong doi cau hinh moi truong.
  6. [FAIL] [1.3-REPO] .gitignore chua chan thu muc node_modules/.
  7. [FAIL] [1.4-ORPHAN] Chuc nang F-04 ("Huy lich dat san truoc 2 gio") thuoc Iteration 1 nhung chua gan vao man hinh nao.
  8. [FAIL] [1.4-FLOW] Man hinh SCR-05 ("Quan tri danh muc san") bi co lap — khong the di toi tu man entry nao.
  9. [FAIL] [1.4-STORY] US-03 thieu Acceptance Criteria loai: business_rule, auth_or_idor.
  10. [FAIL] [1.5-RTM] UC-03 tham chieu luat nghiep vu khong ton tai: BR-99.
  11. [FAIL] [1.5-ORPHAN-BR] Luat BR-02 chua duoc gan vao bat ky Use Case nao.
  12. [FAIL] [1.5-VAGUE] NFR-01 chua tu ngu mo ho khong kiem duoc: "chay nhanh", "giao dien dep", "bao mat tot".
  13. [FAIL] [1.6-SIZE] Task T-04 ("Xay toan bo luong dat san BE + FE + chong trung") dai 14h &gt; 8h (can che nho &lt;= 1 ngay).
  14. [FAIL] [1.6-DEP] Task T-04 phu thuoc vao task khong ton tai: T-88.
  15. [FAIL] [1.6-OVERLOAD] Dev C bi qua tai: 22h/16h (138%).
  16. [FAIL] [1.6-LOC-RISK] Dev E co 0 task code — nguy co khong co LOC quy doi o On-going 1.

--- TAI CONG VIEC &amp; SO TASK CODE THEO THANH VIEN ---
  - Dev A: 4h/16h (25%) | 1 task code
  - Dev B: 14h/16h (88%) | 1 task code
  - Dev C: 22h/16h (138%) | 3 task code
  - Dev D: 8h/16h (50%) | 1 task code
  - Dev E: 6h/16h (38%) | 0 task code

--- THU TU DOT CHAY PHU THUOC (KAHN WAVES) ---
  Dot 1: T-01, T-07
  Dot 2: T-02, T-03, T-06
  Dot 3: T-04, T-05

KET QUA: KHONG DAT (FAIL — phai sua het loi nang truoc khi nop)</div>

<div class="callout danger"><strong>Góc kẻ xấu — điều gì xảy ra nếu Nhóm G07 giữ nguyên bộ hồ sơ này đi code?</strong> Ba thảm hoạ bảo mật và toàn vẹn dữ liệu đã nằm sẵn trong thiết kế ngay cả khi chưa gõ dòng API nào: (1) <strong>Lộ bí mật trong lịch sử Git</strong> — commit tệp <code>.env</code> làm lộ chuỗi kết nối CSDL và <code>JWT_SECRET</code> cho bất kỳ ai clone repo (hoặc cả Internet nếu vô tình bật Public); xoá <code>.env</code> ở commit sau <em>không</em> xoá nó khỏi commit cũ nên bắt buộc phải đổi mật khẩu/bí mật ngay lập tức (xem Factor III của Twelve-Factor App và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>). (2) <strong>Lỗ hổng IDOR / BOLA (vượt quyền sở hữu tài nguyên)</strong> — vì <code>US-03</code> thiếu tiêu chí <code>auth_or_idor</code>, lập trình viên backend rất dễ tin vào <code>req.body.playerId</code> thay vì lấy từ JWT đã xác thực (<code>req.user.id</code>), mở cửa cho Người chơi A đặt hoặc hủy sân hộ Người chơi B. (3) <strong>Đặt trùng sân &amp; ôm sạch khung giờ</strong> — vì <code>BR-02</code> bị bỏ mồ côi và <code>BR-01</code> thiếu trong tiêu chí chấp nhận của story, hai request gửi cùng lúc có thể đặt trúng một sân một giờ, hoặc một tài khoản xấu có thể đặt hết mọi sân buổi tối khiến sinh viên khác không còn sân chơi.</div>

<h3>4. Gợi ý theo 3 bậc — chỉ đọc bậc sau khi bị kẹt</h3>
<p>Hãy tự tay sửa bản sao của <code>ho-so-khoi-tao-loi.json</code> và chạy lại script trước. Kẹt hướng đi mới đọc Bậc 1, kẹt lỗi cụ thể mới đọc Bậc 2, và chỉ xem Bậc 3 khi cần đối chiếu cấu trúc sửa:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v">Đi sửa lần lượt theo đúng 4 tiền tố mà bộ kiểm toán in ra: <code>[1.3-*]</code> khoá quy trình nhóm và an toàn kho mã trước; <code>[1.4-*]</code> bảo đảm mọi chức năng Iteration 1 đều có màn hình đi tới được và story lõi đủ 3 góc kiểm chứng; <code>[1.5-*]</code> nối kín các mã tham chiếu trong SRS; <code>[1.6-*]</code> chẻ nhỏ task khổng lồ và rải đều việc code thật cho cả 5 thành viên.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Khoanh vùng</span><span class="lz-v"><strong>Quản trị:</strong> đổi <code>mainProtected: true</code>, thêm đủ 4 milestone FLM, đổi vai của Dev B ở dòng chốt SRS từ <code>A</code> thành <code>R</code>. <strong>Yêu cầu:</strong> gắn <code>F-04</code> vào màn <code>SCR-04</code> ("Lịch đặt của tôi"), thêm <code>SCR-05</code> vào mảng <code>next</code> của <code>SCR-01</code>/<code>SCR-02</code>, bổ sung <code>business_rule</code> + <code>auth_or_idor</code> cho <code>US-03</code>. <strong>SRS:</strong> thay <code>BR-99</code> thành <code>BR-02</code> trong <code>UC-03</code> và viết lại 3 cụm mơ hồ trong <code>NFR-01</code> bằng số đo kiểm được. <strong>Kế hoạch:</strong> chẻ <code>T-04</code> (14h) thành 3 task &le; 8h, bỏ <code>T-88</code>, chuyển <code>T-03</code> từ Dev C sang Dev A, và giao task code lát cắt dọc cho Dev E.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Gần lời giải</span><span class="lz-v">Chi tiết toàn bộ task Iteration 1 chia thành 5 đợt Kahn: <strong>Đợt 1</strong>: <code>T-01</code> (4h, Dev A, <code>dependsOn: []</code>) và <code>T-09</code> (4h docs, Dev E, <code>dependsOn: []</code>). <strong>Đợt 2</strong>: <code>T-02</code> (8h, Dev C, <code>["T-01"]</code>), <code>T-03</code> (6h, chuyển sang Dev A, <code>["T-01"]</code>) và <code>T-06</code> (8h, Dev D, <code>["T-01"]</code>). <strong>Đợt 3</strong>: <code>T-08</code> (6h Quản trị sân <code>SCR-05</code>, Dev B, <code>["T-02"]</code>), <code>T-04A</code> (6h API đặt sân + <code>BR-01</code>/<code>BR-02</code>, Dev B, <code>["T-02", "T-03"]</code>) và <code>T-04B</code> (6h giao diện <code>SCR-03</code>, Dev D, <code>["T-03"]</code>). <strong>Đợt 4</strong>: <code>T-04C</code> (4h test tích hợp API ca biên 409/403, Dev E, <code>["T-04A"]</code>) và <code>T-05</code> (giảm từ 8h xuống <strong>6h</strong>, Dev C, đổi <code>dependsOn</code> thành <code>["T-04A"]</code> để Dev C về 14h/16h). <strong>Đợt 5</strong>: <code>T-07</code> (6h giao diện <code>SCR-04</code> hủy sân, Dev E, <code>["T-05"]</code>). Với kho Git, đặt <code>node_modules/</code>, <code>.env</code>, <code>.env.*</code> rồi mới tới <code>!.env.example</code> trong <code>.gitignore</code> và kiểm lại bằng <code>git check-ignore -v</code>.</span></div>
</div>

<h3>5. Rubric chấm điểm (thang 10) — tự chấm như giảng viên</h3>
<p>Dùng đúng bảng tiêu chí 10 điểm dưới đây để tự chấm cả phần Lab sửa hồ sơ Nhóm G07 lẫn bộ hồ sơ Mốc dự án 1 cho đề tài của chính bạn trước khi nộp:</p>

<table>
<thead>
<tr><th>Tiêu chí chấm</th><th>Điểm</th><th>Đạt tối đa (90–100%)</th><th>Đạt một phần (50–80%)</th><th>Chưa đạt (&lt; 50%)</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Quản trị nhóm, RACI &amp; Vệ sinh Repo (Bài 1.3)</strong></td><td>2,0</td><td>Khoá nhánh <code>main</code>, đủ 4 milestone FLM, RACI chuẩn (1 <code>A</code>, &ge; 1 <code>R</code>), <code>.gitignore</code> đúng thứ tự, <code>.env.example</code> sạch, không lộ <code>.env</code>.</td><td>Repo sạch nhưng thiếu 1 milestone hoặc còn 1 dòng RACI chưa rõ.</td><td>Commit <code>.env</code>, mở toang nhánh <code>main</code>, hoặc chưa dựng GitLab/OneDrive.</td></tr>
<tr><td><strong>2. Yêu cầu, Luồng màn hình &amp; User Story (Bài 1.4)</strong></td><td>2,0</td><td>Actor + MoSCoW rõ, 0 chức năng mồ côi Iter 1, BFS đi tới mọi màn hình, mọi User Story lõi đủ 3 góc Given/When/Then.</td><td>Các màn nối được nhưng 1–2 story thiếu ca biên hoặc góc bảo mật/IDOR.</td><td>Còn chức năng mồ côi, màn cô lập, hoặc chỉ viết luồng đẹp.</td></tr>
<tr><td><strong>3. SRS, Luật BR-xx &amp; Truy vết RTM (Bài 1.5)</strong></td><td>2,5</td><td>Đặc tả Use Case lõi đủ luồng chính/phụ/ngoại lệ, <code>BR-xx</code> đánh số không mồ côi/không mã ma, NFR kiểm được trên máy, đủ RTM + Change Log.</td><td>RTM khớp nhưng còn 1 NFR mơ hồ hoặc thiếu luồng ngoại lệ.</td><td>Chép mẫu máy móc, mã tham chiếu gãy, hoặc trộn thiết kế CSDL vào SRS.</td></tr>
<tr><td><strong>4. Kế hoạch Iter 1, Phụ thuộc &amp; LOC (Bài 1.6)</strong></td><td>2,5</td><td>Mọi task &le; 8h gắn GitLab Issue, phụ thuộc không vòng lặp, không ai quá tải, ai cũng có &ge; 2 task code cho LOC quy đổi + Bảng rủi ro + Câu hỏi mở.</td><td>Task &le; 8h và không vòng lặp nhưng tải hơi lệch hoặc thiếu cách ứng phó rủi ro.</td><td>Task 12–16h, phụ thuộc ma, quá tải thành viên, hoặc có bạn 0 task code.</td></tr>
<tr><td><strong>5. Sẵn sàng Q&amp;A (CQ1.1–2.3) &amp; Bằng chứng chạy script</strong></td><td>1,0</td><td>Bộ kiểm toán Node.js in <code>0 lỗi / DAT</code> kèm câu trả lời sắc nét cho CQ1.1–CQ2.3.</td><td>Script báo đạt nhưng trả lời CQ còn chung chung.</td><td>Không có bằng chứng kiểm tự động hoặc không giải thích được phạm vi.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phân một thành viên "chỉ viết SRS và làm slide", có 0 task code.</strong> Theo FLM WDP301 (sylID 12037), mỗi sinh viên được chấm cá nhân theo <strong>LOC quy đổi (rated LOC)</strong> — cần <strong>180 LOC quy đổi</strong> để đạt điểm LOC tối đa ở mỗi lần On-going Assessment và <strong>720 LOC quy đổi</strong> ở buổi thuyết trình cuối (đánh giá theo độ phức tạp và chất lượng màn hình/chức năng, không phải đếm dòng thô — nhớ hỏi giảng viên lớp bảng quy đổi cụ thể) — đi kèm vấn đáp Q&amp;A từng người. Để một bạn đứng ngoài phần code ngay từ Iteration 1 là đẩy bạn đó vào rủi ro trượt cá nhân và khiến cả nhóm hụt tiến độ về sau.</p></div>

<h3>6. 🛠 Mốc dự án 1: Đóng gói Bộ hồ sơ khởi tạo cho đề tài của chính bạn</h3>
<p>Bây giờ hãy áp trọn bộ 4 trụ cột vừa luyện vào chính <strong>đề tài dự án xuyên suốt bạn đã đăng ký ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a></strong>. Bảng dưới đây chỉ rõ Mốc dự án 1 nghĩa là gì với từng đề tài gợi ý #1–#6 (và Ô tự chọn #7):</p>

<table>
<thead>
<tr><th>#</th><th>Đề tài bạn đăng ký (Bài 0.7)</th><th>Actors &amp; Luật "Viên ngọc" lõi (<code>BR-01</code>)</th><th>Lát cắt dọc cốt lõi cho Iteration 1</th></tr>
</thead>
<tbody>
<tr><td><strong>1</strong></td><td><strong>Đặt lịch khám phòng khám</strong> <em>(đề tài mẫu của khoá)</em></td><td>Khách, Bệnh nhân, Lễ tân/Bác sĩ, Admin · <code>BR-01</code>: không bao giờ đặt trùng khung giờ bác sĩ (partial unique index theo <code>PENDING</code>/<code>CONFIRMED</code>)</td><td>Đăng nhập &rarr; Xem bác sĩ/khung giờ &rarr; Đặt lịch (trùng trả <code>409</code>) &rarr; Hủy trước 2 giờ</td></tr>
<tr><td><strong>2</strong></td><td><strong>Hệ thống bán vé sự kiện</strong></td><td>Khách, Người mua vé, Ban tổ chức, Admin · <code>BR-01</code>: giữ vé và trừ tồn vé nguyên tử — tuyệt đối không bán vượt số chỗ</td><td>Đăng nhập &rarr; Xem sự kiện &rarr; Chọn loại vé &amp; chốt đơn (hết vé trả <code>409</code>) &rarr; Vé của tôi</td></tr>
<tr><td><strong>3</strong></td><td><strong>Đặt phòng homestay</strong></td><td>Khách, Người thuê, Chủ nhà, Admin · <code>BR-01</code>: chặn đặt chồng khoảng ngày (<code>checkIn &lt; existing.checkOut &amp;&amp; checkOut &gt; existing.checkIn</code>)</td><td>Đăng nhập &rarr; Tìm phòng trống &rarr; Gửi đặt phòng kèm giá cuối tuần &rarr; Chủ nhà duyệt/từ chối</td></tr>
<tr><td><strong>4</strong></td><td><strong>Helpdesk / Ticketing nội bộ</strong></td><td>Người báo lỗi, Nhân viên hỗ trợ, Trưởng ca, Admin · <code>BR-01</code>: máy trạng thái chặt (<code>NEW &rarr; ASSIGNED &rarr; IN_PROGRESS &rarr; RESOLVED &rarr; CLOSED</code>) + hạn SLA</td><td>Đăng nhập &rarr; Tạo ticket &rarr; Phân công nhân viên &rarr; Chuyển trạng thái hợp lệ + lưu lịch sử</td></tr>
<tr><td><strong>5</strong></td><td><strong>Cửa hàng TMĐT quy mô nhỏ</strong></td><td>Khách, Người mua, Nhân viên kho, Admin · <code>BR-01</code>: chốt đơn trừ tồn kho nguyên tử (không để kho âm) + hủy đơn tự hoàn kho</td><td>Đăng nhập &rarr; Danh mục sản phẩm &rarr; Giỏ hàng &rarr; Chốt đơn (thiếu hàng trả <code>409</code>) &rarr; Hủy &amp; hoàn kho</td></tr>
<tr><td><strong>6</strong></td><td><strong>Nền tảng e-learning &amp; thi nhỏ</strong></td><td>Khách, Học viên, Giảng viên, Admin · <code>BR-01</code>: chấm điểm hoàn toàn phía server, giới hạn số lần làm &amp; đếm giờ phía server</td><td>Đăng nhập &rarr; Ghi danh khoá học &rarr; Bắt đầu &amp; nộp bài quiz &rarr; Server chấm điểm &amp; xem lại</td></tr>
<tr><td><strong>7</strong></td><td><strong>Đề tài tự chọn</strong></td><td>2–4 vai trò tách biệt · tối thiểu 1 luật nghiệp vụ thật ngoài CRUD viết thành <code>BR-01</code> kiểm chứng được kèm mã HTTP</td><td>Đăng nhập + 1 lát cắt dọc chạy trọn đường đẹp lẫn ca biên của <code>BR-01</code> trong Iteration 1</td></tr>
</tbody>
</table>

<p>Mỗi sản phẩm của Mốc dự án 1 nên nằm đúng ở đâu để không bị thất lạc giữa tin nhắn chat, file Word và lịch sử Git?</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kho GitLab (<code>@fpt.edu.vn</code>, chế độ Private)</div><div class="lz-nsub">Khung monorepo (<code>client/</code>, <code>server/</code>, <code>docs/</code>), <code>.gitignore</code> đúng chuẩn, <code>.env.example</code> không chứa mật khẩu thật, <code>README.md</code>, <code>docs/TEAM_WORKING_AGREEMENT.md</code>, <code>.gitlab/issue_templates/feature.md</code> và bật Protected <code>main</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">GitLab Plan (Issues, Labels, Milestones, Board)</div><div class="lz-nsub">Đủ 4 Milestone theo FLM (Iter 1–3 + Final), bộ nhãn 3 trục (<code>type::</code>, <code>area::</code>, <code>priority::</code>), toàn bộ task Iteration 1 &le; 8h gắn 1 Assignee + Milestone, Issue Board lọc theo Iteration 1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">OneDrive <code>00_Initiation/</code></div><div class="lz-nsub">Phiếu đăng ký đề tài &amp; Ma trận RACI, Nhật ký hỏi đáp (Q&amp;A Log) với giảng viên, Bảng so sánh sản phẩm cùng loại (CQ1.2), và Kế hoạch Iteration 1 + Bảng rủi ro đặt tên đúng quy ước phiên bản (<code>[MaNhom]_[TenTaiLieu]_v1.0_YYYYMMDD</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">OneDrive <code>01_SRS/</code></div><div class="lz-nsub">Tài liệu SRS v1.0 xếp theo đúng mẫu giảng viên lớp phát: Actors, Bảng chức năng + MoSCoW, Luồng màn hình + Bảng Field/Sự kiện, Đặc tả chi tiết Use Case lõi, <code>BR-xx</code>, NFR kiểm được, Ma trận truy vết RTM và Lịch sử thay đổi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bằng chứng kiểm toán tự động (<code>docs/initiation-audit.json</code>)</div><div class="lz-nsub">Tệp JSON mô hình hoá đề tài của bạn đã chạy qua <code>initiation-auditor.mjs</code> với <code>0</code> lỗi nặng — chứng minh tài liệu, màn hình và kế hoạch khớp nhau 100%.</div></div></div>
</div>

<p><strong>Cách làm theo Chế độ Nhóm (3–5 thành viên, đúng FLM) vs. Chế độ Tự học một mình (Solo Mode):</strong></p>
<ul>
  <li><strong>Khi làm cùng nhóm trên lớp (3–5 sinh viên):</strong> Trưởng nhóm giữ vai <code>A</code> cho quản trị GitLab và chốt Mốc 1, bạn BA soạn khung SRS/RTM, cả nhóm cùng rà Luồng màn hình và ước lượng task bằng <strong>Planning Poker</strong> (mỗi người úp lá bài ghi số giờ/điểm của riêng mình rồi lật cùng lúc để tránh bị ảnh hưởng lẫn nhau; nếu chênh lệch lớn thì trao đổi lý do rồi thống nhất lại — xem chi tiết ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>), rồi mỗi thành viên đẩy ít nhất một nhánh khởi tạo/tài liệu qua <strong>Merge Request</strong> (yêu cầu gộp nhánh trên GitLab để ít nhất 1 đồng đội đọc mã và duyệt chéo trước khi gộp vào <code>main</code> — xem <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>) trước khi bước sang viết API.</li>
  <li><strong>Khi tự học một mình (Solo Mode):</strong> Đừng bỏ qua RACI, ước lượng có cơ sở hay bước tự rà soát chéo (tự đọc lại diff mã và SRS dưới góc nhìn người kiểm duyệt trước khi gộp). Hãy đổi mũ theo từng vai (<code>Leader</code>, <code>BA</code>, <code>BE</code>, <code>FE</code>, <code>QA</code>) lệch buổi trong ngày — sáng đội mũ BA viết SRS, chiều đội mũ QA/Giảng viên tự phản biện lại chính SRS đó — và đặt quỹ giờ phù hợp với sức 1 người nhưng vẫn chẻ mọi task &le; 8h. Xem thêm nhịp vận hành 5 vai cho một người ở khoá <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai</a>.</li>
</ul>

<div class="callout ok"><p><strong>🎯 Đạt khi (Tiêu chí hoàn thành Mốc dự án 1)</strong></p><ul><li>Kho GitLab Private đã bật Protected <code>main</code>, có đủ 4 Milestone FLM, <code>git check-ignore -v .env</code> xác nhận chặn đúng <code>.env</code>, và <code>.env.example</code> hoàn toàn không chứa mật khẩu thật.</li><li>Thư mục OneDrive chứa đủ bộ tài liệu Khởi tạo &amp; SRS bản <code>v1.0</code> trình bày theo đúng mẫu giảng viên phát, kèm bảng RACI hợp lệ (đúng 1 <code>A</code>, &ge; 1 <code>R</code> mỗi hàng).</li><li>Mọi chức năng Iteration 1 đều gắn với màn hình đi tới được, mọi User Story lõi đủ 3 góc Tiêu chí chấp nhận, và mọi luật <code>BR-xx</code> đều truy vết tới Use Case có thật.</li><li>Toàn bộ task Iteration 1 đều &le; 8 giờ, đã lên GitLab Issue, phân bổ không ai quá tải, và mọi thành viên đều có task code thực chất.</li><li>Chạy <code>initiation-auditor.mjs</code> trên tệp JSON của chính đề tài bạn in ra <code>Tong so loi nang: 0</code> và <code>KET QUA: DAT (PASS — san sang nop Moc 1)</code>.</li></ul><p><strong>Hồ sơ nộp cho Mốc dự án 1:</strong> đường dẫn kho GitLab + mã commit hoặc tag <code>m1-initiation-v1.0</code>, ảnh chụp trang Milestones + Protected <code>main</code>, đường dẫn OneDrive tới SRS v1.0 &amp; Kế hoạch Iteration 1, và đoạn kết quả terminal báo kiểm toán ĐẠT.</p></div>

<h3>7. 🎯 Kiểm duyệt nhanh trước khi nộp Mốc 1: 3 câu giảng viên hay hỏi</h3>
<p>Trước khi chốt hồ sơ Mốc 1, hãy tự tập trả lời 3 câu hỏi cực hay gặp ở buổi review cuối pha Khởi tạo (bám sát CQ1.1–CQ2.3):</p>
<ol>
  <li><strong>Câu 1 (CQ2.3 — Phạm vi &amp; Rủi ro):</strong> <em>"Vì sao nhóm em đưa tính năng 'viên ngọc' (chống đặt trùng) ngay vào Iteration 1 mà không để tới Iteration 3 mới làm?"</em>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Thưa thầy/cô, vì luật chống trùng (<code>BR-01</code>) quyết định trực tiếp thiết kế collection, index và hợp đồng API lõi. Làm sớm trong lát cắt dọc Iteration 1 giúp nhóm phát hiện rủi ro kỹ thuật ngay từ đầu, tránh phải đập CSDL viết lại ở Iteration 3, đồng thời có tính năng nghiệp vụ thật để demo ở On-going Assessment 1."</li>
      <li><strong>Trả lời kém:</strong> "Vì nhóm em muốn code nhanh cho xong sớm ạ." <em>(Vì sao kém: không cho thấy tư duy ưu tiên theo rủi ro và phụ thuộc kỹ thuật.)</em></li>
    </ul>
  </li>
  <li><strong>Câu 2 (CQ1.1 &amp; CQ2.2 — Tính nhất quán):</strong> <em>"Làm sao em chắc chắn bảng Use Case trong SRS, Luồng màn hình và GitLab Issues của nhóm không bị lệch nhau?"</em>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Nhóm em thống nhất một bộ mã định danh xuyên suốt (<code>F-xx</code>, <code>SCR-xx</code>, <code>UC-xx</code>, <code>BR-xx</code>, <code>T-xx</code>) từ Ma trận truy vết RTM sang tiêu đề GitLab Issue, và chạy script kiểm toán Node.js trước mỗi mốc review để máy tự bắt chức năng mồ côi, màn hình cô lập và mã luật bị gãy."</li>
      <li><strong>Trả lời kém:</strong> "Mỗi bạn làm một phần rồi tối qua bọn em ghép file Word lại ạ." <em>(Vì sao kém: gần như chắc chắn sẽ lệch tên trường, lệch màn hình và thiếu quy tắc.)</em></li>
    </ul>
  </li>
  <li><strong>Câu 3 (CQ1.3 &amp; Công bằng LOC):</strong> <em>"Một bạn trong nhóm còn yếu Express/React — nhóm chia kế hoạch Iteration 1 thế nào để bạn ấy vẫn có code thật và qua được phần hỏi đáp cá nhân?"</em>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Nhóm em giao cho bạn ấy các task gọn &le; 6 giờ, tiêu chí chấp nhận rất rõ — ví dụ viết test tích hợp API ca biên (<code>T-04C</code>) và màn hình Lịch đặt của tôi + nút hủy (<code>T-07</code>) — đi kèm quy định review Merge Request bắt buộc với lead BE/FE để bạn ấy tích lũy LOC quy đổi thật và hiểu từng dòng mã mình nộp."</li>
      <li><strong>Trả lời kém:</strong> "Bạn ấy làm SRS, giữ OneDrive và làm slide để các bạn code giỏi chạy cho nhanh ạ." <em>(Vì sao kém: vi phạm trực tiếp tinh thần chấm LOC cá nhân và Q&amp;A của WDP301.)</em></li>
    </ul>
  </li>
</ol>
<div class="note-ct"><strong>Ở công ty làm thế nào &amp; góc phỏng vấn OJT:</strong> Ở nhiều đội phần mềm thực tế, giai đoạn chuẩn bị trước khi bắt đầu code tính năng thường được gọi là bước "sẵn sàng khởi động" (<strong>Sprint 0</strong>): thống nhất bảo vệ kho mã, mẫu cấu hình môi trường, tài liệu yêu cầu và đưa các đầu việc của sprint đầu lên bảng công việc (chẳng hạn GitLab Issues, Jira hay một công cụ quản lý dự án kiểu Jira tự xây như <strong>CT Work</strong> trên <code>cuongthai.com</code>). Khi phỏng vấn OJT, việc kể lại theo khung STAR cách bạn tự viết script bắt 16 lỗi hồ sơ khởi tạo (từ lộ <code>.env</code> đến lệch tải thành viên) trước khi bắt đầu Iteration 1 sẽ ghi điểm vượt trội so với câu trả lời chỉ nói về cú pháp code. Xem thêm cách vận hành bảng việc hằng ngày tại <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">Agile Teamwork 2.4 (CT Work)</a>.</div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đối chiếu phần lời giải này sau khi bạn đã tự tay sửa bộ hồ sơ lỗi của Nhóm G07 và tự chạy lại bộ kiểm toán.</p>

<p><strong>Bảng tóm tắt 16 lỗi đã vá sạch cho Nhóm G07 (CourtBook):</strong></p>
<table>
<thead>
<tr><th>Nhóm lỗi</th><th>Trạng thái bản khởi đầu (lỗi)</th><th>Cách sửa ở bản chuẩn</th></tr>
</thead>
<tbody>
<tr><td><code>[1.3-GITLAB]</code> (#1–#2)</td><td><code>mainProtected: false</code>; mới có 1 milestone.</td><td>Đổi <code>mainProtected: true</code>; tạo đủ 4 milestone FLM (<code>Iteration 1 (B7-B18)</code> &hellip; <code>Final Iteration (B43-B52)</code>).</td></tr>
<tr><td><code>[1.3-RACI]</code> (#3)</td><td>Hạng mục chốt SRS có tới 2 người <code>A</code> (Dev A &amp; Dev B).</td><td>Dev A giữ <code>A</code> (duyệt cuối), Dev B giữ <code>R</code> (soạn chính), Dev C/D/E giữ <code>C</code>.</td></tr>
<tr><td><code>[1.3-REPO]</code> (#4–#6)</td><td><code>.env</code> bị Git theo dõi, thiếu <code>.env.example</code>, chưa chặn <code>node_modules/</code>.</td><td>Sửa <code>.gitignore</code> đúng thứ tự (<code>node_modules/</code>, <code>.env</code>, <code>.env.*</code>, <code>!.env.example</code>), thêm <code>.env.example</code> giữ chỗ, gỡ <code>.env</code> và xoay mật khẩu mới.</td></tr>
<tr><td><code>[1.4-ORPHAN/FLOW/STORY]</code> (#7–#9)</td><td><code>F-04</code> mồ côi; <code>SCR-05</code> cô lập; <code>US-03</code> thiếu 2 loại AC.</td><td>Gắn <code>F-04</code> vào <code>SCR-04</code>; nối <code>SCR-04</code> &amp; <code>SCR-05</code> từ <code>SCR-01</code>/<code>SCR-02</code>; thêm <code>business_rule</code> (<code>409</code>) &amp; <code>auth_or_idor</code> (<code>401/403</code> + lấy <code>playerId</code> từ JWT) cho <code>US-03</code>.</td></tr>
<tr><td><code>[1.5-RTM/VAGUE]</code> (#10–#12)</td><td><code>UC-03</code> gọi luật ma <code>BR-99</code>; <code>BR-02</code> mồ côi; <code>NFR-01</code> mơ hồ.</td><td>Sửa <code>UC-03</code> dùng <code>["BR-01", "BR-02"]</code>; viết lại <code>NFR-01</code> có phân trang <code>limit &lt;= 50</code>, responsive Bootstrap <code>375px/1280px</code> và 1 khuôn JSON lỗi.</td></tr>
<tr><td><code>[1.6-PLAN/LOC]</code> (#13–#16)</td><td><code>T-04</code> 14h &amp; phụ thuộc <code>T-88</code>; Dev C 22h/16h; Dev E 0 task code.</td><td>Chẻ thành <code>T-04A</code> (6h), <code>T-04B</code> (6h), <code>T-04C</code> (4h); bỏ <code>T-88</code>; cân tải cả 5 người về 63%–88% với đúng <strong>2 task code mỗi người</strong> qua 5 đợt Kahn sạch sẽ.</td></tr>
</tbody>
</table>

<p><strong>Lời giải phần 1 — Script dựng repo chuẩn sạch (<code>04-sua-repo-sach.sh</code>):</strong> Lưu ý quan trọng nếu nhóm bạn ngoài đời đã lỡ push <code>.env</code> lên GitLab: chạy <code>git rm --cached .env</code> và commit mới chỉ gỡ tệp khỏi các commit <em>tương lai</em>, còn mật khẩu cũ vẫn nằm trong lịch sử Git ⇒ bắt buộc phải đổi mật khẩu CSDL và <code>JWT_SECRET</code> ngay (xem thêm <a href="/courses/git/learn?lessonSlug=git-1-5-gitignore">Git 1.5 — .gitignore</a>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# 04-sua-repo-sach.sh — Dung ban repo CHUAN SACH cua Nhom G07 (CourtBook) va kiem .gitignore.
set -euo pipefail

BASE="$(dirname "$0")/repo-courtbook-chuan"
rm -rf "$BASE"
mkdir -p "$BASE/server/src/models" "$BASE/server/src/controllers" "$BASE/server/src/services" &#92;
         "$BASE/server/src/routes" "$BASE/server/src/middlewares" "$BASE/client/src" &#92;
         "$BASE/docs" "$BASE/.gitlab/issue_templates"

cd "$BASE"
git -c init.defaultBranch=main init -q

cat &gt; .gitignore &lt;&lt; 'EOF'
node_modules/
dist/
build/
.DS_Store
*.log
.env
.env.*
!.env.example
EOF

cat &gt; .env.example &lt;&lt; 'EOF'
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/courtbook_dev
JWT_SECRET=change-me-in-local-env
JWT_EXPIRES_IN=15m
EOF

cat &gt; README.md &lt;&lt; 'EOF'
# CourtBook — Nhom G07 (WDP301)

He thong dat san cau long khuon vien truong theo stack MERN (MongoDB, Express, React, Node.js).

## Cau truc thu muc
- &#96;server/&#96;: Express REST API theo phan lop routes -&gt; controllers -&gt; services -&gt; models
- &#96;client/&#96;: React SPA
- &#96;docs/&#96;: Thoa thuan nhom, RACI, checklist nop Moc 1

## Cau hinh moi truong (Ngay 0)
1. Sao chep &#96;.env.example&#96; thanh &#96;.env&#96; (khong bao gio commit &#96;.env&#96;).
2. Cai dat va chay &#96;server/&#96; (tu Chuong 2) va &#96;client/&#96; (tu Chuong 4).
EOF

cat &gt; docs/TEAM_WORKING_AGREEMENT.md &lt;&lt; 'EOF'
# Team Working Agreement — Group G07 (CourtBook)
- Daily check-in: 21:00 (10 phut) tren kenh nhom.
- Protected branch &#96;main&#96;: moi thay doi phai qua Merge Request co it nhat 1 thanh vien review.
- Definition of Done: khong loi lint/test, cap nhat GitLab Issue, khong commit &#96;.env&#96;.
EOF

cat &gt; .gitlab/issue_templates/feature.md &lt;&lt; 'EOF'
## User Story &amp; UC/BR lien quan
- UC / BR:

## Acceptance Criteria (Given / When / Then)
- [ ] Happy path:
- [ ] Business rule / Validation:
- [ ] Auth / Anti-IDOR:

## Definition of Done
- [ ] Code qua self-test va MR da duoc review
EOF

cat &gt; server/package.json &lt;&lt; 'EOF'
{
  "name": "courtbook-server",
  "version": "0.1.0",
  "type": "module"
}
EOF

cat &gt; client/package.json &lt;&lt; 'EOF'
{
  "name": "courtbook-client",
  "version": "0.1.0",
  "private": true
}
EOF

git add .
GIT_AUTHOR_DATE="2026-10-06T09:00:00+07:00" &#92;
GIT_COMMITTER_DATE="2026-10-06T09:00:00+07:00" &#92;
  git -c user.name="Dev A" -c user.email="dev.a@example.com" &#92;
  commit -q -m "chore: initialize clean MERN monorepo with gitignore and env example"

# Gia lap truong hop mot thanh vien tao .env cuc bo sau khi clone
cat &gt; .env &lt;&lt; 'EOF'
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/courtbook_dev
JWT_SECRET=local-dev-only
EOF

echo "=== TEP DANG BI GIT THEO DOI (repo chuan) ==="
git ls-files
echo ""
echo "=== KIEM TRA .gitignore ==="
git check-ignore -v .env
git check-ignore -v server/node_modules/pkg/index.js
git check-ignore -v .env.example || echo "OK: .env.example KHONG bi chan (duoc theo doi dung)"
echo ""
echo "=== TRANG THAI GIT SAU KHI TAO .env CUC BO ==="
git status --short || true
echo "(Trong nghia la .env cuc bo da duoc an khoi Git an toan)"
echo ""
echo "=== LICH SU COMMIT ==="
git log --oneline</code></pre>

<p>Output chạy thật khi gõ <code>bash 04-sua-repo-sach.sh</code> ngay trong <code>lab1-courtbook/</code>:</p>
<div class="out">=== TEP DANG BI GIT THEO DOI (repo chuan) ===
.env.example
.gitignore
.gitlab/issue_templates/feature.md
README.md
client/package.json
docs/TEAM_WORKING_AGREEMENT.md
server/package.json

=== KIEM TRA .gitignore ===
.gitignore:6:.env	.env
.gitignore:1:node_modules/	server/node_modules/pkg/index.js
OK: .env.example KHONG bi chan (duoc theo doi dung)

=== TRANG THAI GIT SAU KHI TAO .env CUC BO ===
(Trong nghia la .env cuc bo da duoc an khoi Git an toan)

=== LICH SU COMMIT ===
dfde2ca chore: initialize clean MERN monorepo with gitignore and env example</div>

<p><strong>Lời giải phần 2 — Toàn văn tệp JSON hồ sơ khởi tạo chuẩn (<code>ho-so-khoi-tao-chuan.json</code>):</strong> Lưu tệp này vào <code>lab1-courtbook/</code> để đối chiếu từng dòng với bản bạn tự sửa (và dùng làm mẫu sao chép ở mục Thực hành bên dưới):</p>
<pre><code class="language-json">{
  "project": {
    "code": "G07",
    "name": "CourtBook — He thong Dat san Cau long Khuon vien Truong",
    "iteration": "Iteration 1 (B7-B18)"
  },
  "governance": {
    "gitlabGroup": "fptu-wdp301-g07",
    "mainProtected": true,
    "milestones": [
      "Iteration 1 (B7-B18)",
      "Iteration 2 (B19-B30)",
      "Iteration 3 (B31-B42)",
      "Final Iteration (B43-B52)"
    ],
    "oneDriveFolders": ["00_Initiation", "01_SRS", "02_SDS", "03_Meeting_Minutes", "04_Testing_QA", "05_Releases"],
    "raci": [
      { "deliverable": "GitLab &amp; Protected main", "roles": { "Dev A": "A/R", "Dev B": "I", "Dev C": "C", "Dev D": "I", "Dev E": "I" } },
      { "deliverable": "Chot SRS &amp; pham vi Iteration 1", "roles": { "Dev A": "A", "Dev B": "R", "Dev C": "C", "Dev D": "C", "Dev E": "C" } },
      { "deliverable": "Ke hoach Iteration 1 &amp; GitLab Issues", "roles": { "Dev A": "A/R", "Dev B": "C", "Dev C": "C", "Dev D": "C", "Dev E": "C" } }
    ]
  },
  "actors": ["Guest", "Player", "Staff", "Admin"],
  "features": [
    { "id": "F-01", "name": "Xem danh sach san va khung gio trong", "actors": ["Guest", "Player"], "moscow": "Must", "iteration": 1 },
    { "id": "F-02", "name": "Dang ky va dang nhap tai khoan", "actors": ["Guest"], "moscow": "Must", "iteration": 1 },
    { "id": "F-03", "name": "Dat khung gio san (chong trung khung gio)", "actors": ["Player"], "moscow": "Must", "iteration": 1 },
    { "id": "F-04", "name": "Huy lich dat san truoc 2 gio", "actors": ["Player"], "moscow": "Must", "iteration": 1 },
    { "id": "F-05", "name": "Check-in nguoi choi va doi trang thai san", "actors": ["Staff"], "moscow": "Should", "iteration": 2 },
    { "id": "F-06", "name": "Quan ly danh muc san va khung gia", "actors": ["Admin"], "moscow": "Must", "iteration": 1 }
  ],
  "screens": [
    { "id": "SCR-01", "name": "Trang chu &amp; Lich san trong", "route": "/courts", "entry": true, "allowedRoles": ["Guest", "Player", "Staff", "Admin"], "features": ["F-01"], "next": ["SCR-02", "SCR-03", "SCR-04", "SCR-05"] },
    { "id": "SCR-02", "name": "Dang nhap / Dang ky", "route": "/auth", "entry": true, "allowedRoles": ["Guest"], "features": ["F-02"], "next": ["SCR-01", "SCR-03", "SCR-05"] },
    { "id": "SCR-03", "name": "Dat san theo khung gio", "route": "/courts/:id/book", "entry": false, "allowedRoles": ["Player"], "features": ["F-03"], "next": ["SCR-04"] },
    { "id": "SCR-04", "name": "Lich dat cua toi", "route": "/my-bookings", "entry": false, "allowedRoles": ["Player"], "features": ["F-01", "F-04"], "next": ["SCR-01"] },
    { "id": "SCR-05", "name": "Quan tri danh muc san", "route": "/admin/courts", "entry": false, "allowedRoles": ["Admin"], "features": ["F-06"], "next": ["SCR-01"] }
  ],
  "userStories": [
    {
      "id": "US-01",
      "featureId": "F-01",
      "story": "As a Player, I want to filter open badminton courts by date so that I can pick an available slot quickly.",
      "acceptanceCriteria": [
        { "kind": "happy_path", "text": "Given courts exist, when filtering by date, then available slots return HTTP 200." },
        { "kind": "business_rule", "text": "Given invalid date format, when querying, then API returns HTTP 422." },
        { "kind": "auth_or_idor", "text": "Given unauthenticated Guest, when viewing open slots, then public slot list is visible without player personal data." }
      ]
    },
    {
      "id": "US-03",
      "featureId": "F-03",
      "story": "As a Player, I want to book an available 1-hour court slot so that my group has a reserved court.",
      "acceptanceCriteria": [
        { "kind": "happy_path", "text": "Given slot is free, when Player submits booking, then booking is created with HTTP 201." },
        { "kind": "business_rule", "text": "Given slot already has PENDING/CONFIRMED booking or Player holds 2 active bookings that day, when submitting, then API returns HTTP 409 (BR-01, BR-02)." },
        { "kind": "auth_or_idor", "text": "Given unauthenticated request or Guest/Staff role, when calling POST /api/v1/bookings, then API returns HTTP 401/403 and derives playerId strictly from JWT." }
      ]
    }
  ],
  "srs": {
    "businessRules": [
      { "id": "BR-01", "text": "Moi khung gio (courtId, date, slotStart) chi co toi da 1 don trang thai PENDING hoac CONFIRMED (partial unique index); trung tra HTTP 409." },
      { "id": "BR-02", "text": "Moi Player chi duoc giu toi da 2 don trang thai PENDING hoac CONFIRMED trong cung mot ngay; vuot qua tra HTTP 409." },
      { "id": "BR-03", "text": "Player chi duoc huy don cua chinh minh (ownerId === req.user.id, sai tra HTTP 403) va truoc gio bat dau it nhat 2 gio (tre tra HTTP 409)." }
    ],
    "useCases": [
      { "id": "UC-01", "name": "Xem lich san trong", "featureId": "F-01", "screenIds": ["SCR-01"], "brIds": [] },
      { "id": "UC-02", "name": "Dang ky va dang nhap", "featureId": "F-02", "screenIds": ["SCR-02"], "brIds": [] },
      { "id": "UC-03", "name": "Dat khung gio san", "featureId": "F-03", "screenIds": ["SCR-03"], "brIds": ["BR-01", "BR-02"] },
      { "id": "UC-04", "name": "Huy lich dat san", "featureId": "F-04", "screenIds": ["SCR-04"], "brIds": ["BR-03"] }
    ],
    "nfrs": [
      { "id": "NFR-01", "text": "Danh sach san tra ve dung trang theo ?page=&amp;limit= (limit &lt;= 50), giao dien Bootstrap khong vo ngang o 375px va 1280px, va loi API dung 1 khuon JSON thong nhat." },
      { "id": "NFR-02", "text": "Mat khau nguoi dung duoc bam bang bcrypt truoc khi luu, khong bao gio tra passwordHash trong JSON response." }
    ]
  },
  "iterationPlan": {
    "members": [
      { "name": "Dev A", "role": "Leader / Backend", "capacityHours": 16 },
      { "name": "Dev B", "role": "BA / Fullstack", "capacityHours": 16 },
      { "name": "Dev C", "role": "Backend Lead", "capacityHours": 16 },
      { "name": "Dev D", "role": "Frontend Lead", "capacityHours": 16 },
      { "name": "Dev E", "role": "QA / Fullstack", "capacityHours": 16 }
    ],
    "tasks": [
      { "id": "T-01", "title": "Khoi tao monorepo, .gitignore, .env.example", "assignee": "Dev A", "hours": 4, "type": "code", "dependsOn": [] },
      { "id": "T-02", "title": "API dang ky &amp; dang nhap JWT", "assignee": "Dev C", "hours": 8, "type": "code", "dependsOn": ["T-01"] },
      { "id": "T-03", "title": "API danh sach san &amp; loc khung gio", "assignee": "Dev A", "hours": 6, "type": "code", "dependsOn": ["T-01"] },
      { "id": "T-04A", "title": "API dat san + rang buoc chong trung khung gio (BR-01, BR-02)", "assignee": "Dev B", "hours": 6, "type": "code", "dependsOn": ["T-02", "T-03"] },
      { "id": "T-04B", "title": "Giao dien chon khung gio &amp; form dat san (SCR-03)", "assignee": "Dev D", "hours": 6, "type": "code", "dependsOn": ["T-03"] },
      { "id": "T-04C", "title": "Test tich hop API dat san &amp; ca bien 409/403", "assignee": "Dev E", "hours": 4, "type": "code", "dependsOn": ["T-04A"] },
      { "id": "T-05", "title": "API huy lich dat san &amp; kiem quyen so huu (BR-03)", "assignee": "Dev C", "hours": 6, "type": "code", "dependsOn": ["T-04A"] },
      { "id": "T-06", "title": "Giao dien danh sach san &amp; dang nhap React (SCR-01, SCR-02)", "assignee": "Dev D", "hours": 8, "type": "code", "dependsOn": ["T-01"] },
      { "id": "T-07", "title": "Giao dien Lich dat cua toi &amp; nut huy san (SCR-04)", "assignee": "Dev E", "hours": 6, "type": "code", "dependsOn": ["T-05"] },
      { "id": "T-08", "title": "API + man hinh Quan tri danh muc san (SCR-05)", "assignee": "Dev B", "hours": 6, "type": "code", "dependsOn": ["T-02"] },
      { "id": "T-09", "title": "Chot SRS v1.0 &amp; Change Log tren OneDrive", "assignee": "Dev E", "hours": 4, "type": "docs", "dependsOn": [] }
    ]
  }
}</code></pre>

<p><strong>Lời giải phần 3 — Chạy kiểm toán trên bản chuẩn đã sửa (<code>03-kiem-toan-ban-chuan.mjs</code>):</strong></p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-kiem-toan-ban-chuan.mjs — Kiem toan ban JSON da sua + repo sach</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditInitiationPackage, printAuditReport } from './initiation-auditor.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(fs.readFileSync(path.join(here, 'ho-so-khoi-tao-chuan.json'), 'utf8'));
const repoDir = path.join(here, 'repo-courtbook-chuan');

const result = auditInitiationPackage(pkg, repoDir);
printAuditReport('KIEM TOAN HO SO KHOI TAO — BAN CHUAN (SAU KHI SUA)', pkg, result);</code></pre>

<p>Output chạy thật khi gõ <code>node 03-kiem-toan-ban-chuan.mjs</code> ngay trong <code>lab1-courtbook/</code>:</p>
<div class="out">=== KIEM TOAN HO SO KHOI TAO — BAN CHUAN (SAU KHI SUA) ===
Du an: G07 — CourtBook — He thong Dat san Cau long Khuon vien Truong | Iteration 1 (B7-B18)
Tong so loi nang: 0 | Canh bao nhe: 0

--- TAI CONG VIEC &amp; SO TASK CODE THEO THANH VIEN ---
  - Dev A: 10h/16h (63%) | 2 task code
  - Dev B: 12h/16h (75%) | 2 task code
  - Dev C: 14h/16h (88%) | 2 task code
  - Dev D: 14h/16h (88%) | 2 task code
  - Dev E: 14h/16h (88%) | 2 task code

--- THU TU DOT CHAY PHU THUOC (KAHN WAVES) ---
  Dot 1: T-01, T-09
  Dot 2: T-02, T-03, T-06
  Dot 3: T-08, T-04A, T-04B
  Dot 4: T-04C, T-05
  Dot 5: T-07

KET QUA: DAT (PASS — san sang nop Moc 1)</div>

<p><strong>Lời giải phần 4 — Tờ bìa tóm tắt nộp Mốc dự án 1 (chép sang OneDrive/GitLab và điều chỉnh theo đúng bộ <em>Guides &amp; Templates</em> giảng viên lớp bạn phát):</strong></p>
<pre><code class="language-text"># TOM TAT BO HO SO KHOI TAO — MOC DU AN 1 (v1.0)
- Nhom / Che do: [Ma nhom, 3-5 thanh vien] (hoac Solo Mode — 5 vai)
- De tai: [De tai ban da dang ky o Bai 0.7]
- GitLab Repo (Private, @fpt.edu.vn): https://gitlab.com/[nhom]/[repo]
- Protected main: Da bat | Milestones: Iter 1, Iter 2, Iter 3, Final Iter
- Thu muc OneDrive: 00_Initiation/, 01_SRS/, 02_SDS/, 03_Meeting_Minutes/, 04_Testing_QA/, 05_Releases/

## Tom tat tinh nang "Vien ngoc" &amp; Truy vet
- Tinh nang loi: [F-xx] -&gt; Use Case [UC-xx] -&gt; Man hinh [SCR-xx] -&gt; Luat nghiep vu [BR-01, BR-02]
- Bao mat: Kiem xac thuc (401/403) + chong IDOR lay chu so huu tu JWT da xac thuc

## Cau hoi mo can chot voi giang vien (CQ2.3)
1. Lich cham On-going Assessment 1 va han nop ho so cu the do giang vien lop cong bo (khung FLM xep review Iteration 1 o Buoi 17-18)?
2. Bang quy doi LOC cua lop ap cho man hinh CRUD va luong nghiep vu "vien ngoc"?
3. Co dieu chinh luat nghiep vu nao truoc khi chot cung SRS v1.0 khong?

## Bang chung kiem toan tu dong
- Lenh chay: node 03-kiem-toan-ban-chuan.mjs
- Ket qua: Tong so loi nang: 0 | KET QUA: DAT (PASS — san sang nop Moc 1)</code></pre>

<h3>🚀 Thử thách thêm</h3>
<p>Hoàn thành sớm và muốn luyện lên mức chuẩn kỹ sư đi làm? Thử 3 bài nâng cao sau:</p>
<ol>
  <li><strong>Cố tình tạo vòng lặp phụ thuộc và bắt tận tay:</strong> Trong bản sao của <code>ho-so-khoi-tao-chuan.json</code>, thử cho <code>T-02</code> phụ thuộc ngược vào <code>T-05</code> rồi chạy bộ kiểm toán để thấy cảnh báo <code>[1.6-CYCLE]</code> bật lên; sau đó nâng cấp <code>initiation-auditor.mjs</code> để in đích danh các mã task đang kẹt trong chu trình (mọi task còn <code>inDegree &gt; 0</code> sau vòng lặp Kahn).</li>
  <li><strong>Thêm 2 phép kiểm chéo sâu hơn vào bộ kiểm toán:</strong> (a) Kiểm mọi actor khai báo ở từng Feature đều có mặt trong <code>allowedRoles</code> của ít nhất một màn hình chứa Feature đó (bắt lỗi lệch phân quyền từ Bài 1.4); (b) Quét tệp <code>.env.example</code> bằng biểu thức chính quy để chắc chắn không ai vô tình dán chuỗi <code>mongodb+srv://user:pass@</code> thật vào tệp mẫu.</li>
  <li><strong>Viết Đặc tả Use Case hoàn chỉnh cho <code>UC-04</code> (Hủy lịch đặt sân):</strong> Viết đủ Tiền điều kiện, Hậu điều kiện, Luồng chính, Luồng phụ và Luồng ngoại lệ (<code>401</code> chưa đăng nhập, <code>403</code> IDOR hủy hộ người khác, <code>404</code> không thấy đơn, <code>409</code> hủy sát giờ dưới 2 tiếng) — đây chính là đầu vào trực tiếp để bạn thiết kế schema MongoDB và hợp đồng REST API ở Chương 2 (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Sao chép <code>ho-so-khoi-tao-chuan.json</code> thành tệp mới mang tên đề tài bạn đã đăng ký ở Bài 0.7 (ví dụ <code>my-project-initiation.json</code>).</li>
  <li>Thay toàn bộ tên dự án, bảng RACI, Actors, các Feature Iteration 1, Màn hình (có đủ cờ <code>entry</code> và mảng <code>next</code>), ít nhất 2 User Story lõi (đủ 3 góc AC), danh sách Use Case + <code>BR-xx</code> + NFR kiểm được và các task Iteration 1 (&le; 8h/task) bằng dữ liệu thật của đề tài bạn.</li>
  <li>Trỏ <code>03-kiem-toan-ban-chuan.mjs</code> vào tệp JSON vừa tạo và thư mục repo Git thật trên máy bạn, rồi chạy lệnh <code>node 03-kiem-toan-ban-chuan.mjs</code>.</li>
  <li>Sửa sạch từng dòng <code>[FAIL]</code> cho tới khi báo cáo in 0 lỗi nặng và tải công việc phân bổ hợp lý cho từng thành viên (hoặc phù hợp sức 1 người nếu học theo chế độ Solo Mode).</li>
</ol>
<p><strong>Đạt khi:</strong> Lần chạy bộ kiểm toán trên chính đề tài và repo thật của bạn in ra <code>Tong so loi nang: 0</code>, <code>KET QUA: DAT (PASS — san sang nop Moc 1)</code>, đồng thời lệnh <code>git check-ignore -v .env</code> xác nhận <code>.env</code> đã bị chặn còn <code>.env.example</code> vẫn được Git theo dõi.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Initiation Package (Bộ hồ sơ khởi tạo)</span><span class="v">Gói sản phẩm Mốc dự án 1 gồm quản trị nhóm, repo sạch, yêu cầu, SRS v1.0 và kế hoạch Iteration 1 khớp nhau hoàn toàn.</span></div>
  <div class="kv"><span class="k">RACI Matrix (Ma trận phân trách nhiệm)</span><span class="v">Bảng chốt rõ mỗi đầu việc có đúng 1 người chịu trách nhiệm cuối (A) và ít nhất 1 người trực tiếp làm (R).</span></div>
  <div class="kv"><span class="k">Protected Branch (Nhánh được bảo vệ)</span><span class="v">Luật trên GitLab chặn push trực tiếp và force-push vào <code>main</code> để mọi thay đổi bắt buộc đi qua Merge Request có review.</span></div>
  <div class="kv"><span class="k">BFS Screen Reachability (Kiểm đi tới màn hình)</span><span class="v">Duyệt đồ thị từ các màn hình vào để bảo đảm không có màn hình nào bị cô lập không ai bấm tới được.</span></div>
  <div class="kv"><span class="k">3-Angle Acceptance Criteria (Tiêu chí chấp nhận 3 góc)</span><span class="v">Bộ tiêu chí Given/When/Then phủ đủ Luồng đẹp, Luật nghiệp vụ/Validate và Xác thực/Chống IDOR.</span></div>
  <div class="kv"><span class="k">RTM (Ma trận truy vết yêu cầu)</span><span class="v">Bảng nối chéo Use Case, Feature, Màn hình và Luật <code>BR-xx</code> để không có yêu cầu nào bị bỏ quên hoặc tham chiếu ma.</span></div>
  <div class="kv"><span class="k">Kahn Topological Sort (Xếp đợt phụ thuộc)</span><span class="v">Thuật toán gom các task có thể làm song song theo từng đợt và bắt sớm lỗi vòng lặp phụ thuộc giữa các task.</span></div>
  <div class="kv"><span class="k">Rated LOC (LOC quy đổi)</span><span class="v">Chỉ số đánh giá cá nhân trong WDP301 theo độ phức tạp và chất lượng màn hình/chức năng (180/On-going, 720/Final — không đếm dòng thô).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chương 1 là một dây chuyền khép kín: Quản trị &amp; Repo (Bài 1.3) &rarr; Yêu cầu &amp; Luồng màn hình (Bài 1.4) &rarr; SRS &amp; RTM (Bài 1.5) &rarr; Kế hoạch Iteration 1 &amp; Công bằng LOC (Bài 1.6).</li>
  <li>Kiểm toán bộ hồ sơ bằng script Node.js + Git giúp bắt trọn hơn chục lỗi ngầm chỉ trong 1 giây — trước khi chúng biến thành lỗi code và trừ điểm ở On-going Assessment 1.</li>
  <li>Lộ tệp <code>.env</code> vào Git là sự cố bảo mật ngay cả với repo Private: phải gỡ khỏi tracking, sửa thứ tự <code>.gitignore</code>, tạo <code>.env.example</code> và xoay (đổi mới) ngay bí mật đã lộ.</li>
  <li>Mọi thành viên trong nhóm (3–5 người theo FLM, hoặc một người đóng đủ 5 vai ở Solo Mode) đều phải có task code lát cắt dọc &le; 8h để công bằng LOC quy đổi và tự tin trả lời Q&amp;A cá nhân.</li>
  <li>Luôn đối chiếu mục lục tệp Word/Excel nộp Mốc 1 với bộ <em>Guides &amp; Templates</em> chính thức do giảng viên lớp bạn phát.</li>
  <li>Bước tiếp theo: kiểm tra nhanh độ chắc tay của Chương 1 tại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-8-quiz">Bài 1.8 (Kiểm tra Chương 1)</a>, rồi chuyển các màn hình và luật <code>BR-xx</code> đã chốt sang thiết kế SDS &amp; CSDL MongoDB ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab</span><span class="lc-sub">Tra cứu cấu hình Protected Branch, Milestones, Issues, Labels và phân quyền nhóm dùng xuyên suốt WDP301.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/gitignore" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chuẩn .gitignore của Git</span><span class="lc-sub">Giải thích quy tắc đánh giá từ trên xuống và dấu phủ định <code>!.env.example</code> để chặn sạch tệp bí mật.</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Scrum Guide chính thức (2020)</span><span class="lc-sub">Tài liệu gốc về Product Backlog, lập kế hoạch Sprint/Iteration và Definition of Done.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Bảng kiểm thực chiến về phân quyền, chống lỗi IDOR và bảo vệ API ngay từ khâu viết tiêu chí chấp nhận.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — Mục III: Config</span><span class="lc-sub">Nguyên tắc tách cấu hình bí mật ra khỏi mã nguồn và không bao giờ đưa <code>.env</code> vào lịch sử Git.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.8 — Chapter 1 quiz|||1.8 — Kiểm tra Chương 1",
      slug: "wdp301-d1-8-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 1 (Bài 1.1–1.7): MVC phân lớp, GitLab/RACI/.gitignore, AC 3 góc chống IDOR, SRS/BR/RTM, lát cắt dọc Iteration 1 và luật LOC.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 1 · Lesson 1.8 · Quiz (Sessions 1–10 · CLO1, CLO2, CLO4 · CQ1.1–CQ2.3)</span>
<h2>Check if your team is truly ready to start coding Iteration 1</h2>
<p class="lead">Eight scenario-based questions (12 minutes) covering the core engineering decisions of Chapter 1 from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-1-requirements">Lesson 1.1</a> through <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Lesson 1.7</a>. Every question puts you inside a realistic team review or On-going Assessment 1 situation — reading a controller snippet, fixing a leaked <code>.env</code> in Git, resolving a RACI conflict, spotting an IDOR/BOLA gap (swapping an <code>id</code> in the URL to access another user&#39;s data), auditing an SRS excerpt, or fixing a Milestone 1 plan — so you verify real judgment rather than memorizing definitions.</p>

<div class="callout ok"><strong>Target score: 7/8 or higher.</strong> Pay special attention to two high-cost mistake groups in real WDP301 projects: (1) <strong>process &amp; security blind spots</strong> (thinking a later delete commit erases a leaked <code>.env</code>, hiding a React button instead of enforcing server-side ownership, or putting three people as <code>A</code> in RACI) and (2) <strong>specification &amp; planning traps</strong> (vague untestable SRS wording, horizontal Backend-first slicing, or leaving one teammate with zero coding tasks in Iteration 1). Studying solo? Answer every question as if you are wearing both the Team Leader and Code Reviewer hats.</div>

<h3>Self-check before you start</h3>
<p>Every item below is directly tested by one or more of the 8 questions. Scan all six checkpoints first — if any item feels shaky, jump back to its lesson for five minutes:</p>
<ul>
  <li><strong>I can</strong> explain why a layered MERN backend keeps business rules and Mongoose calls in <code>services/</code> instead of <code>controllers/</code> — and why a compound unique index plus field whitelisting are still needed to prevent race-condition double bookings and mass assignment (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-2-mvc-structure">Lesson 1.2</a>).</li>
  <li><strong>I can</strong> enforce the two iron rules of RACI (exact one <code>A</code>, at least one <code>R</code>), distinguish what Protected Branches guard from what they do not hide, and follow the right incident order when a <code>.env</code> file is accidentally pushed to GitLab (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>).</li>
  <li><strong>I can</strong> explain why hiding a UI button never stops IDOR/BOLA (changing an <code>id</code> in the URL to read or mutate someone else&#39;s record) and write Given/When/Then Acceptance Criteria across all three angles: Happy Path, Business Rule (<code>409</code>), and server-side Authorization/Anti-IDOR (<code>403</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a>).</li>
  <li><strong>I can</strong> separate SRS (<em>WHAT</em> — observable behavior) from SDS (<em>HOW</em> — libraries, methods, algorithms), write measurable behavioral NFRs, point <code>&lt;&lt;include&gt;&gt;</code> and <code>&lt;&lt;extend&gt;&gt;</code> arrows correctly, and lock one shared <code>Field key</code> to prevent <em>field drift</em> (naming the same piece of data differently across Use Cases, Screen tables, APIs, and React forms) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a>).</li>
  <li><strong>I can</strong> slice Iteration 1 vertically by Value, Dependency, and Risk (pulling the core feature early), prepare Open Questions for <code>CQ2.3</code>, and avoid estimation traps such as rigid Story-Point-to-hours conversion or <em>Anchoring Bias</em> (when the first spoken number pulls everyone else&#39;s estimate toward it) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>).</li>
  <li><strong>I can</strong> resolve the three red Milestone 1 audit errors: split oversized or multi-assignee tasks into &lt;= 1-day single-Assignee Issues, give every member a real coding/testing slice toward <em>rated LOC</em> (LOC evaluated by the lecturer on feature complexity and quality — 180 max per On-going / 720 max at Final — rather than raw line counts), and break circular dependencies by extracting a shared prerequisite (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Lesson 1.7</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating Chapter 1 artifacts as "paperwork for the lecturer" instead of the team&#39;s engineering contract.</strong> The most missed quiz items — and the fastest way teams lose points at On-going Assessment 1 — come from disconnecting documents from real code: assuming hiding a UI button blocks <code>curl</code> (leaving an <strong>IDOR/BOLA</strong> hole where a user swaps an <code>id</code> in the URL to touch another user&#39;s record), assuming deleting <code>.env</code> in a new commit wipes Git history, allowing <strong>field drift</strong> (mismatched field names between Use Cases and Screen tables), or assigning zero code to the documentation owner. Every shortcut taken during Initiation rebounds as a painful integration bug or an awkward individual Q&amp;A moment in Chapters 2–7.</p></div>

<h3>Chapter 1 roadmap at a glance</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">1.1–1.2 · Foundation</span>
    <span class="lz-t">Analysis &amp; layered MVC</span>
    <span class="lz-d">Identify actors, model data cleanly, and isolate Route &rarr; Controller &rarr; Service &rarr; Model inside a clean monorepo.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.3 · Setup (B1–4)</span>
    <span class="lz-t">Team, GitLab &amp; OneDrive</span>
    <span class="lz-d">Lock RACI with exact one <code>A</code> (single final owner), protect <code>main</code>, set 4 Milestones + Labels, keep <code>.env</code> out of Git, and agree on Definition of Done (<code>CQ1.3</code>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.4 · Discovery (B5–10)</span>
    <span class="lz-t">Requirements &amp; Screen Flow</span>
    <span class="lz-d">Interview the lecturer, compare market alternatives, write 3-angle AC including Anti-IDOR/BOLA (blocking URL <code>id</code> tampering on server), prioritize scope, and map screens &times; roles (<code>CQ1.1–2.2</code>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.5 · Specification</span>
    <span class="lz-t">Verifiable SRS &amp; RTM</span>
    <span class="lz-d">Write Use Case specs with <code>BR-xx</code>, lock shared <code>Field key</code> names to stop field drift (mismatched field names across docs and code), write measurable behavioral NFRs, and trace <code>UC &harr; BR &harr; Screen</code> in an RTM (Requirements Traceability Matrix).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.6–1.8 · Plan &amp; Gate</span>
    <span class="lz-t">Iteration 1 plan &amp; check</span>
    <span class="lz-d">Cut a vertical slice with Open Questions (<code>CQ2.3</code>), balance &lt;= 1-day Issues and rated LOC (lecturer-assessed complexity/quality, not raw line count), pass this quiz, then move into <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2 (SDS &amp; MongoDB schema)</a>.</span>
  </div>
</div>

<h3>🎯 What the lecturer asks</h3>
<p>Beyond choosing the right multiple-choice answers, be ready to answer these three live defense questions at On-going Assessment 1 (45 minutes/team):</p>
<ol>
  <li><strong>CQ2.3 — "Which features did your team pick for Iteration 1, why, and what is still unclear?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "We selected 4–5 core Use Cases as a thin vertical slice (DB &rarr; API &rarr; React screen) so we can demo a working end-to-end flow at OA1 instead of building 100% Backend with no UI. We pulled our highest-risk core feature — preventing double-booked slots — into Iteration 1 rather than deferring it to Iteration 3, while leaving secondary flows for Iteration 2. Our Open Questions for you today cover edge-case business rules and the exact rated-LOC conversion rubric used for our class."</li>
    </ul>
  </li>
  <li><strong>CQ1.3 — "How does your team assign and track tasks?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "Every User Story is split into GitLab Issues of at most 1 day, each with exact one Assignee, a Milestone (<code>Iteration 1</code>), Labels (<code>type::</code>, <code>area::</code>, <code>priority::</code>), and an hour estimate. We track progress on the GitLab Issue Board, keep SRS/meeting minutes versioned on OneDrive with exact one <code>A</code> owner in RACI, and enforce our Definition of Done (reviewed MR, passing self-tests, no leaked <code>.env</code>) before closing any Issue."</li>
    </ul>
  </li>
  <li><strong>CQ2.1 &amp; CQ2.2 — "How do you prove your SRS matches your screens and blocks unauthorized API calls?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "Every critical User Story specifies three Acceptance Criteria angles: Happy Path, Business Rule (<code>409 Conflict</code>), and server-side Authorization/Anti-IDOR (<code>403 Forbidden</code> when a user targets another user&#39;s record ID via <code>curl</code>). We keep SRS focused on observable behavior (WHAT) and save libraries/algorithms for SDS (HOW), lock one shared <code>Field key</code> across Use Cases and Screen tables, and verify every link in our <code>UC &harr; BR &harr; Screen</code> Traceability Matrix."</li>
    </ul>
  </li>
</ol>

<p>Want to reinforce your team workflow or Git fundamentals alongside WDP301? Revisit the deep-dive tracks in <a href="/courses/git">Git</a> and <a href="/courses/agile-teamwork">Agile Teamwork</a> whenever a quiz explanation highlights a weak spot.</p>

<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation</span><span class="lc-sub">Reference for project roles (Guest to Owner), Protected Branches, Issues, Labels, and Milestones used throughout WDP301.</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (2020)</span><span class="lc-sub">Official reference for Product Backlog, Sprint/Iteration planning, vertical increments, and Definition of Done.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Verify server-side access control, Anti-IDOR/BOLA checks, and input validation principles right from the requirements phase.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 1 · Bài 1.8 · Kiểm tra (Buổi 1–10 · CLO1, CLO2, CLO4 · CQ1.1–CQ2.3)</span>
<h2>Kiểm tra xem nhóm bạn đã thực sự sẵn sàng bước vào code Iteration 1 chưa</h2>
<p class="lead">Tám câu hỏi tình huống (12 phút) kiểm tra các quyết định kỹ thuật cốt lõi của Chương 1 từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-1-requirements">Bài 1.1</a> đến <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Bài 1.7</a>. Mỗi câu đặt bạn thẳng vào một tình huống review nhóm hoặc buổi chấm On-going Assessment 1 thật — đọc đoạn mã controller, xử lý sự cố đẩy nhầm <code>.env</code> lên Git, gỡ rối RACI, bắt lỗ hổng IDOR/BOLA (đổi <code>id</code> trong URL để xem hoặc sửa dữ liệu của người khác), soi câu chữ SRS hay sửa lỗi kiểm toán kế hoạch Mốc 1 — để đo phản xạ kỹ thuật chứ không hỏi thuộc lòng định nghĩa.</p>

<div class="callout ok"><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Hãy chú ý đặc biệt tới hai nhóm bẫy đắt giá nhất ở đồ án WDP301 thật: (1) <strong>điểm mù quy trình &amp; bảo mật</strong> (tưởng commit xóa tệp sẽ xóa sạch <code>.env</code> khỏi lịch sử Git, tưởng giấu nút trên React là chặn được gọi API trái phép, hay để 3 người cùng làm <code>A</code> trong RACI) và (2) <strong>bẫy đặc tả &amp; lập kế hoạch</strong> (viết SRS mơ hồ không kiểm chứng được, cắt ngang Backend–Frontend, hay để một thành viên trắng task code ở Iteration 1). Nếu bạn đang tự học một mình, hãy trả lời như khi tự đóng đồng thời hai vai Trưởng nhóm và Người review mã.</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Mọi gạch đầu dòng dưới đây đều được kiểm tra trực tiếp trong 8 câu hỏi. Hãy tự rà trước khi bấm bắt đầu — thấy ý nào còn lơ mơ, mở lại đúng bài đó xem nhanh 5 phút:</p>
<ul>
  <li><strong>Tôi làm được:</strong> giải thích vì sao backend MERN phân lớp phải đặt luật nghiệp vụ và lệnh Mongoose ở <code>services/</code> thay vì <code>controllers/</code> — đồng thời vì sao vẫn cần compound unique index và lọc trường được phép để chống đặt trùng do race condition và lỗi mass assignment (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-1-2-mvc-structure">Bài 1.2</a>).</li>
  <li><strong>Tôi làm được:</strong> giữ 2 luật thép RACI (đúng 1 <code>A</code>, ít nhất 1 <code>R</code>), phân biệt điều Protected Branch bảo vệ được với điều nó không ẩn được, và xử lý đúng thứ tự sự cố khi lỡ đẩy tệp <code>.env</code> lên GitLab (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>).</li>
  <li><strong>Tôi làm được:</strong> giải thích vì sao ẩn nút trên giao diện không chặn được IDOR/BOLA (đổi <code>id</code> trong URL để xem hoặc sửa dữ liệu của người khác) và viết Tiêu chí chấp nhận Given/When/Then đủ 3 góc: Luồng chuẩn (Happy Path), Luật nghiệp vụ (<code>409</code>) và Phân quyền phía server/Chống IDOR (<code>403</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a>).</li>
  <li><strong>Tôi làm được:</strong> tách rạch ròi SRS (<em>WHAT — hành vi quan sát được</em>) với SDS (<em>HOW — thư viện, hàm, thuật toán</em>), viết NFR đo được theo hành vi, vẽ đúng chiều mũi tên <code>&lt;&lt;include&gt;&gt;</code> và <code>&lt;&lt;extend&gt;&gt;</code>, và khóa chung một <code>Field key</code> để chặn <em>field drift</em> (lệch trường — đặt tên khác nhau cho cùng một dữ liệu giữa Use Case, bảng màn hình, API và form React) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a>).</li>
  <li><strong>Tôi làm được:</strong> chọn phạm vi Iteration 1 theo lát cắt dọc (Giá trị + Phụ thuộc + Rủi ro, kéo tính năng lõi lên sớm), chuẩn bị Câu hỏi mở cho <code>CQ2.3</code>, và tránh các bẫy ước lượng như quy đổi cứng Story Point ra giờ hay <em>Anchoring Bias</em> (thiên lệch neo — con số nói ra đầu tiên vô tình kéo ước lượng của cả nhóm bám theo) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>).</li>
  <li><strong>Tôi làm được:</strong> xử lý 3 lỗi đỏ kiểm toán Mốc dự án 1: chẻ task quá lớn/nhiều Assignee thành Issue &lt;= 1 ngày có đúng 1 Assignee, chia lát cắt code/test thật hướng tới <em>rated LOC</em> (LOC quy đổi — được giảng viên đánh giá theo độ phức tạp và chất lượng, mốc tối đa 180 mỗi On-going / 720 ở Final, không phải đếm dòng thô) cho mọi thành viên, và phá chu trình phụ thuộc bằng cách tách task tiền đề dùng chung (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Bài 1.7</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi hồ sơ Chương 1 là "giấy tờ đối phó cho giảng viên chấm" thay vì hợp đồng kỹ thuật của cả nhóm.</strong> Các câu hay sai nhất trong bài kiểm tra — và cũng là lý do nhóm mất điểm nhanh nhất ở On-going Assessment 1 — đều xuất phát từ việc tách rời tài liệu khỏi mã nguồn thật: nghĩ ẩn nút trên React là chặn được <code>curl</code> (để hở <strong>IDOR/BOLA</strong> — người dùng đổi <code>id</code> trong URL để đụng dữ liệu người khác), nghĩ xóa <code>.env</code> ở commit mới là sạch lịch sử Git, để xảy ra <strong>field drift</strong> (lệch tên trường giữa Use Case và Bảng màn hình), hay giao bạn làm tài liệu 0 task code. Mọi bước làm tắt ở pha Khởi tạo đều quay lại thành lỗi tích hợp đau đầu hoặc pha lúng túng khi vấn đáp cá nhân ở Chương 2–7.</p></div>

<h3>Ôn nhanh mạch Chương 1 trước khi bấm làm bài</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">1.1–1.2 · Nền tảng</span>
    <span class="lz-t">Phân tích &amp; MVC phân lớp</span>
    <span class="lz-d">Xác định actor, mô hình hóa dữ liệu gọn gàng và tách rõ Route &rarr; Controller &rarr; Service &rarr; Model trong monorepo.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.3 · Môi trường (B1–4)</span>
    <span class="lz-t">Nhóm, GitLab &amp; OneDrive</span>
    <span class="lz-d">Chốt RACI đúng 1 <code>A</code> (duy nhất 1 người chịu trách nhiệm cuối), khóa nhánh <code>main</code>, dựng 4 Milestone + Label, giữ <code>.env</code> ngoài Git và thống nhất Definition of Done (<code>CQ1.3</code>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.4 · Khám phá (B5–10)</span>
    <span class="lz-t">Yêu cầu &amp; Luồng màn hình</span>
    <span class="lz-d">Phỏng vấn giảng viên, so sánh sản phẩm thị trường, viết AC 3 góc có chống IDOR/BOLA (chặn đổi <code>id</code> trên URL phía server), chốt phạm vi và lập ma trận màn hình &times; vai trò (<code>CQ1.1–2.2</code>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.5 · Đặc tả</span>
    <span class="lz-t">SRS kiểm chứng được &amp; RTM</span>
    <span class="lz-d">Viết đặc tả Use Case gắn mã <code>BR-xx</code>, khóa chung <code>Field key</code> để chặn field drift (lệch tên trường giữa tài liệu và mã), viết NFR hành vi đo được và truy vết sạch <code>UC &harr; BR &harr; Màn hình</code> qua RTM (Ma trận truy vết yêu cầu).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.6–1.8 · Kế hoạch &amp; Chốt</span>
    <span class="lz-t">Iteration 1 &amp; kiểm tra</span>
    <span class="lz-d">Cắt dọc phạm vi kèm Câu hỏi mở (<code>CQ2.3</code>), cân tải Issue &lt;= 1 ngày và rated LOC (LOC quy đổi đánh giá theo độ phức tạp &amp; chất lượng, không đếm dòng thô), vượt qua bài kiểm tra này rồi bước sang <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2 (Thiết kế SDS &amp; CSDL MongoDB)</a>.</span>
  </div>
</div>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Ngoài việc chọn đúng 8 câu trắc nghiệm, hãy chuẩn bị sẵn câu trả lời ngắn gọn cho 3 câu hỏi vấn đáp rất hay gặp ở buổi chấm On-going Assessment 1 (45 phút/nhóm):</p>
<ol>
  <li><strong>CQ2.3 — "Nhóm chọn Iteration 1 những chức năng nào, vì sao và còn điểm gì chưa rõ?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Nhóm chọn 4–5 Use Case cốt lõi theo lát cắt dọc (DB &rarr; API &rarr; màn hình React) để demo được luồng chạy sống hoàn chỉnh ở OA1 thay vì làm 100% Backend chưa có giao diện. Nhóm kéo luôn tính năng rủi ro lõi — chống đặt trùng khung giờ — lên làm ngay ở Iteration 1 thay vì đẩy sang Iteration 3, còn các luồng phụ chuyển sang Iteration 2. Nhóm chuẩn bị sẵn danh sách Câu hỏi mở xin thầy/cô chốt về một số luật nghiệp vụ biên và bảng quy đổi LOC cụ thể của lớp."</li>
    </ul>
  </li>
  <li><strong>CQ1.3 — "Nhóm giao và theo dõi task thế nào?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Mỗi User Story được chẻ thành các GitLab Issue tối đa 1 ngày, mỗi Issue có đúng 1 Assignee, gắn Milestone (<code>Iteration 1</code>), bộ Label (<code>type::</code>, <code>area::</code>, <code>priority::</code>) và ước lượng giờ. Nhóm theo dõi tiến độ trên GitLab Issue Board, quản lý SRS và biên bản theo phiên bản trên OneDrive với đúng 1 người <code>A</code> trong bảng RACI, và chỉ đóng Issue khi đạt Definition of Done (MR đã review, tự kiểm xanh, không lộ <code>.env</code>)."</li>
    </ul>
  </li>
  <li><strong>CQ2.1 &amp; CQ2.2 — "Nhóm chứng minh thế nào rằng SRS khớp màn hình và chặn được gọi API trái phép?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Mọi User Story trọng yếu đều có đủ 3 góc Tiêu chí chấp nhận: Happy Path, Luật nghiệp vụ (<code>409 Conflict</code>) và Phân quyền phía server/Chống IDOR (<code>403 Forbidden</code> khi người dùng đổi ID của người khác qua <code>curl</code>). Nhóm giữ SRS ở tầng hành vi (WHAT), tách tên thư viện/thuật toán sang SDS (HOW), khóa đúng 1 <code>Field key</code> chung giữa Use Case và Bảng màn hình, rồi đối chiếu đầy đủ qua Ma trận truy vết <code>UC &harr; BR &harr; Màn hình</code>."</li>
    </ul>
  </li>
</ol>

<p>Muốn củng cố sâu thêm kỹ năng làm việc nhóm Agile hoặc Git thực chiến song song với WDP301? Bạn có thể xem thêm khoá <a href="/courses/git">Git</a> và khoá <a href="/courses/agile-teamwork">Agile Teamwork</a> mỗi khi phần giải thích đáp án chỉ ra mảng bạn còn yếu.</p>

<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab</span><span class="lc-sub">Tra cứu phân quyền 5 cấp (Guest đến Owner), Protected Branches, Issues, Labels và Milestones dùng xuyên suốt WDP301.</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (2020)</span><span class="lc-sub">Tài liệu gốc về Product Backlog, lập kế hoạch Sprint/Iteration, lát cắt sản phẩm chạy được và Definition of Done.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Đối chiếu nguyên tắc kiểm soát truy cập phía server, chống IDOR/BOLA và kiểm tra đầu vào ngay từ khâu viết yêu cầu.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "While reviewing Iteration 1 backend code, you see this inside controllers/appointment.controller.js: const exists = await Appointment.findOne({ doctorId: req.body.doctorId, slotId: req.body.slotId }); if (exists) return res.status(409).json({ error: 'Slot taken' }); const saved = await Appointment.create(req.body); res.status(201).json(saved); Under the layered MVC structure from Lesson 1.2, what is the BEST critique?|||Khi review mã backend Iteration 1 của một bạn trong nhóm, bạn thấy đoạn mã này nằm trong controllers/appointment.controller.js: const exists = await Appointment.findOne({ doctorId: req.body.doctorId, slotId: req.body.slotId }); if (exists) return res.status(409).json({ error: 'Slot taken' }); const saved = await Appointment.create(req.body); res.status(201).json(saved); Theo kiến trúc MVC phân lớp ở Bài 1.2, nhận xét nào ĐÚNG NHẤT?",
            "options": [
              "The code already fits layered MVC well because the handler stays under ten lines and returns the right 409 and 201 HTTP status codes cleanly to the React client.|||Đoạn mã đã đạt chuẩn MVC phân lớp vì hàm xử lý ngắn gọn dưới mười dòng và trả đúng mã trạng thái HTTP 409 cùng 201 rõ ràng cho phía React.",
              "Move both Appointment.findOne and Appointment.create directly into routes/appointment.routes.js so the team can drop the controller folder and shrink the repo.|||Nên dời cả Appointment.findOne và Appointment.create thẳng lên routes/appointment.routes.js để bỏ luôn thư mục controllers và làm gọn cây thư mục.",
              "The controller mixes HTTP I/O with Mongoose queries and the duplicate-slot rule; move lookup and booking logic into a service so it can be tested without req/res.|||Controller đang ôm cả HTTP lẫn truy vấn Mongoose và luật chống đặt trùng; cần tách sang tầng service để kiểm thử luật nghiệp vụ không cần giả lập req/res.",
              "Replace Appointment.create with Appointment.insertMany and wrap it in a try/catch block inside the same controller file so you avoid creating a services/ folder.|||Chỉ cần đổi Appointment.create sang Appointment.insertMany kèm khối try/catch ngay trong tệp controller đó là sạch sẽ mà không cần tạo thư mục services/."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "In a layered MERN backend (Lesson 1.2), the controller only reads req, calls a service, and sends res; the service owns business rules and talks to models/repositories so logic stays testable without HTTP. Option A is the most tempting trap: short code with correct 409/201 status codes still tightly couples Express to Mongoose inside the controller. Note that moving findOne + create into a service alone is still not enough in production (a favorite lecturer follow-up around CQ3.2): two concurrent patients can both pass findOne and double-book the slot (race condition), and Appointment.create(req.body) allows mass assignment. The real fix adds a compound unique index { doctorId, slotId } on the Mongoose schema, catches duplicate-key error E11000 in the service to return 409, and passes only explicitly allowed fields instead of all of req.body.|||Ở backend MERN phân lớp (Bài 1.2), controller chỉ đọc req, gọi service và trả res; tầng service giữ luật nghiệp vụ và gọi model/repository để kiểm thử độc lập không cần HTTP. Phương án A là bẫy hấp dẫn nhất: mã ngắn và trả đúng mã 409/201 không có nghĩa là tách lớp đúng — nhồi Mongoose và luật nghiệp vụ vào controller khiến nhóm khó tự kiểm và khó chia việc. Ngoài ra, chỉ chuyển findOne + create sang service vẫn để lọt hai lỗ hổng giảng viên hay hỏi ở CQ3.2: hai bệnh nhân đặt cùng lúc vẫn có thể cùng vượt qua findOne rồi đặt đôi một khung giờ (race condition), và truyền thẳng req.body vào Appointment.create(req.body) dính lỗi mass assignment. Cách làm đúng phải thêm unique index { doctorId, slotId } ở schema, để service bắt lỗi trùng khóa E11000 rồi trả 409, và chỉ nhận đúng các trường được phép thay vì cả req.body."
          },
          {
            "question": "On Day 1, a teammate runs 'git add .' and pushes server/.env (containing the MongoDB URI with a live password) to GitLab. Realizing the mistake, they delete server/.env, add .env to .gitignore, and push a second commit to main. What is the real state of the secret, and what must the team do?|||Ngày đầu dựng repo, một bạn lỡ chạy 'git add .' và đẩy tệp server/.env (chứa chuỗi kết nối MongoDB có mật khẩu thật) lên GitLab. Phát hiện ra, bạn ấy xóa server/.env, thêm .env vào .gitignore rồi đẩy thêm một commit mới lên main. Tình trạng thật của bí mật đó là gì và nhóm phải làm gì?",
            "options": [
              "The password still lives in the earlier Git commit history; rotate the DB password immediately, scrub .env from history, and keep only .env.example.|||Mật khẩu vẫn nằm nguyên trong lịch sử commit cũ trên GitLab; phải đổi (rotate) mật khẩu CSDL ngay, dọn .env khỏi lịch sử Git và chỉ giữ .env.example.",
              "Because the latest commit removed server/.env and .gitignore now blocks .env, GitLab automatically purges the old file from earlier commits safely.|||Vì commit mới nhất đã xóa tệp server/.env và .gitignore đã chặn .env, GitLab tự động xóa sạch nội dung tệp đó khỏi mọi commit cũ nên mật khẩu vẫn an toàn.",
              "Turning on Protected Branch for main hides older commit snapshots from Reporter and Developer accounts, so rotating the database password is unnecessary.|||Chỉ cần bật Protected Branch (bảo vệ nhánh) cho main là tài khoản Reporter và Developer không xem được lịch sử commit cũ nữa, nên không cần đổi mật khẩu.",
              "Moving server/.env into the shared 00_Initiation/ folder on the team OneDrive keeps credentials out of Git while letting every member download them safely.|||Chuyển tệp server/.env sang lưu trong thư mục 00_Initiation/ trên OneDrive chung của nhóm giúp tách mật khẩu khỏi Git mà cả nhóm vẫn tải về an toàn."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Git keeps full snapshots of every historical commit; deleting a file in a later commit only removes it from the latest tree, and .gitignore never removes already-tracked history (Lesson 1.3). Follow the right incident order: (1) rotate (change) the database password immediately — this step is the real protection, while scrubbing history is only secondary cleanup; (2) rewrite history with 'git filter-repo --path server/.env --invert-paths' (or BFG Repo-Cleaner); (3) force-push the cleaned history, keep only a secret-free .env.example, and require every teammate to re-clone the repo; (4) remember that old local clones on teammates' machines and cached objects on GitLab can still retain the leaked data, which is why step 1 (rotating the secret) is mandatory. Option B is the classic trap because beginners assume a delete commit erases old Git history.|||Git lưu ảnh chụp đầy đủ của mọi commit cũ; xóa tệp ở commit sau chỉ gỡ tệp khỏi trạng thái mới nhất, còn .gitignore không tự xóa tệp đã từng nằm trong lịch sử (Bài 1.3). Hãy xử lý đúng thứ tự: (1) đổi (rotate) mật khẩu CSDL ngay — đây mới là bước bảo vệ thật, còn xóa lịch sử chỉ là dọn dẹp phụ; (2) viết lại lịch sử bằng lệnh 'git filter-repo --path server/.env --invert-paths' (hoặc công cụ BFG Repo-Cleaner); (3) force-push lịch sử đã dọn, chỉ giữ tệp mẫu .env.example không chứa bí mật và yêu cầu mọi thành viên clone lại repo mới; (4) lưu ý rằng bản sao cũ trên máy thành viên hoặc dữ liệu lưu vết trên GitLab vẫn có thể còn tệp cũ, nên bước đổi mật khẩu ở (1) là bắt buộc. Phương án B là bẫy kinh điển vì người mới hay tưởng commit xóa tệp sẽ xóa sạch dấu vết cũ."
          },
          {
            "question": "Five minutes before On-going Assessment 1, the lecturer opens your team's OneDrive folder and finds last week's outdated SRS missing three new Use Cases. All three teammates explain: 'Our RACI table listed all three of us as A (Accountable) for submitting the SRS, so each of us assumed someone else uploaded the latest copy.' Which RACI rule was broken, and how do you fix it?|||Năm phút trước buổi chấm On-going Assessment 1, giảng viên mở thư mục OneDrive của nhóm thì thấy bản SRS cũ từ tuần trước, thiếu 3 Use Case mới. Cả 3 bạn cùng giải thích: 'Bảng RACI ghi cả 3 đứa đều là A (Accountable — Người chịu trách nhiệm cuối) cho việc nộp SRS nên em tưởng bạn kia đã tải bản mới lên rồi.' Nhóm đã vi phạm luật nào của RACI và sửa ra sao?",
            "options": [
              "Every deliverable may have at most one R (Responsible) member, so only one student is allowed to write or edit any section of the SRS document.|||Mỗi đầu việc chỉ được có tối đa một người R (Responsible — Người trực tiếp làm), nên chỉ được để duy nhất một sinh viên soạn và sửa toàn bộ SRS.",
              "The A role must always be assigned to the course lecturer, while students in the team should only hold C (Consulted) or I (Informed) slots on OneDrive.|||Vai trò A luôn phải gán cho giảng viên hướng dẫn, còn sinh viên trong nhóm chỉ được giữ vai trò C (Tham vấn) hoặc I (Được thông báo) trên OneDrive.",
              "RACI is only meant for backend code reviews; for Word documents, dropping the newest .docx file into the group chat keeps every teammate synchronized.|||RACI chỉ dùng cho review mã nguồn backend; với tài liệu Word, chỉ cần gửi tệp .docx mới nhất vào nhóm chat là cả nhóm tự đồng bộ được bản cuối.",
              "Every RACI row must have EXACTLY ONE A owner who signs off and verifies submission, while multiple teammates can share R to co-author sections.|||Mỗi hàng RACI bắt buộc chỉ có ĐÚNG MỘT người A ký chốt và kiểm tra nộp bài, trong khi nhiều thành viên có thể cùng là R để chia nhau viết từng phần."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "One of the two iron rules of RACI (Lesson 1.3) is exactly ONE A (Accountable) per deliverable — when multiple people are A, accountability diffuses and nobody verifies the upload. Multiple people can be R (Responsible) to divide writing work. Option A is the common mix-up that confuses R (doers) with A (single final owner).|||Một trong hai luật thép của RACI (Bài 1.3) là mỗi đầu việc chỉ có ĐÚNG MỘT A (người chịu trách nhiệm cuối cùng) — khi để nhiều người cùng là A, trách nhiệm bị pha loãng và không ai kiểm tra việc tải bản cuối lên OneDrive. Ngược lại, một đầu việc có thể có nhiều người R cùng chia phần viết. Phương án A là lỗi nhầm phổ biến giữa R (người trực tiếp làm) và A (người ký chốt duy nhất)."
          },
          {
            "question": "In a clinic booking app, the Frontend team hides the 'Cancel appointment' button on other patients' records, and User Story US-02 lists only one Happy Path Acceptance Criterion: 'Given a patient clicks Cancel on their own appointment, When confirmed, Then status becomes CANCELLED.' If an attacker logs in as Patient A and runs 'curl -X PATCH /api/v1/appointments/<Patient-B-id>/cancel', what is the core requirement gap?|||Trong ứng dụng đặt lịch phòng khám, đội Frontend đã ẩn nút 'Hủy lịch' trên lịch hẹn của bệnh nhân khác, còn User Story US-02 chỉ ghi đúng một Tiêu chí chấp nhận Happy Path: 'Given bệnh nhân bấm Hủy lịch của mình, When xác nhận, Then trạng thái đổi sang CANCELLED.' Nếu kẻ xấu đăng nhập bằng tài khoản Bệnh nhân A rồi chạy 'curl -X PATCH /api/v1/appointments/<id-Benh-nhan-B>/cancel', lỗ hổng yêu cầu cốt lõi nằm ở đâu?",
            "options": [
              "There is no security gap because hiding the button in React already stops normal browsers from rendering the control or exposing the cancel API path.|||Không có lỗ hổng bảo mật nào vì ẩn nút trên giao diện React đã ngăn trình duyệt thông thường hiển thị nút bấm hay để lộ đường dẫn API hủy lịch.",
              "Hiding UI buttons does not block IDOR/BOLA; US-02 must add server-side Authorization AC (403 on others' records) and business-rule AC (409 on late cancel).|||Giấu nút UI không chặn được IDOR/BOLA; US-02 phải bổ sung AC phân quyền phía server (trả 403 nếu hủy lịch người khác) và AC luật nghiệp vụ (trả 409 khi hủy sát giờ).",
              "Renaming the React screen route to a secret path and disabling browser right-click is enough to block unauthorized requests sent from curl or Postman.|||Chỉ cần đổi tên route màn hình React sang một đường dẫn khó đoán và khóa chuột phải trên trình duyệt là đủ chặn yêu cầu trái phép từ curl hay Postman.",
              "Cross-patient cancellation is strictly a backend performance Non-Functional Requirement, so it does not belong in Chapter 1 User Story acceptance criteria.|||Việc hủy nhầm lịch bệnh nhân khác thuần túy thuộc Yêu cầu phi chức năng về hiệu năng backend, nên không cần đưa vào tiêu chí chấp nhận của User Story ở Chương 1."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Hiding a UI button is never security (Lesson 1.4, Trap #3): any logged-in user can call the API directly with curl or Postman. Every critical User Story needs all three AC angles — Happy Path, Validation/Business Rule (e.g., 409 Conflict on late cancel), and Authorization/Anti-IDOR (403 Forbidden when Patient A targets Patient B's record). Option A is the most dangerous beginner misconception ('security by hiding buttons').|||Giấu nút trên giao diện không bao giờ là bảo mật (Bài 1.4, Bẫy #3): bất kỳ người dùng nào có token hợp lệ đều gọi thẳng API bằng curl hoặc Postman được. Mỗi User Story quan trọng cần đủ 3 góc Tiêu chí chấp nhận — Happy Path (luồng chuẩn), Validation/Business Rule (như 409 Conflict khi hủy sát giờ) và Authorization/Anti-IDOR (403 Forbidden khi Bệnh nhân A đụng lịch Bệnh nhân B). Phương án A là ngộ nhận nguy hiểm nhất ở đồ án sinh viên."
          },
          {
            "question": "Before On-going Assessment 1, your lecturer highlights two sentences in your draft SRS in red:\n1) 'The system must be highly secure, fast, and user-friendly for everyone.'\n2) 'When a patient submits a booking, the system calls Appointment.create() in Mongoose and validates input with express-validator.'\nWhich pair of SRS mistakes did the team make?|||Trước buổi chấm On-going Assessment 1, giảng viên gạch đỏ hai câu trong bản nháp SRS của nhóm:\n1) 'Hệ thống phải bảo mật cao, chạy nhanh và giao diện thân thiện với mọi người dùng.'\n2) 'Khi bệnh nhân gửi yêu cầu đặt lịch, hệ thống gọi hàm Appointment.create() của Mongoose và kiểm tra dữ liệu bằng thư viện express-validator.'\nNhóm đã mắc đúng cặp lỗi SRS nào?",
            "options": [
              "Sentence 1 is vague and untestable (NFRs must be verifiable); Sentence 2 leaks SDS implementation details (HOW) into the SRS, which specifies behavior (WHAT).|||Câu 1 dùng từ ngữ mơ hồ, không kiểm chứng được (NFR phải kiểm đạt/trượt được); Câu 2 đưa chi tiết cài đặt của SDS (HOW) vào SRS vốn chỉ đặc tả hành vi (WHAT).",
              "Sentence 1 is wrong because an SRS must never include Non-Functional Requirements; Sentence 2 is wrong because Mongoose method names cannot stay in English.|||Câu 1 sai vì tài liệu SRS tuyệt đối không được chứa Yêu cầu phi chức năng (NFR); Câu 2 sai vì tên phương thức của Mongoose không được giữ nguyên tiếng Anh.",
              "Sentence 1 becomes passable if you simply write '99.999% uptime' without testing it; Sentence 2 is ideal SRS style because naming npm packages speeds up coding.|||Câu 1 sẽ đạt chuẩn ngay nếu thêm cụm '99,999% uptime' dù không đo trên máy; Câu 2 rất chuẩn cho SRS vì ghi rõ tên gói npm giúp lập trình viên code nhanh hơn.",
              "Both sentences only fail because they omit BR-xx rule prefixes at the start, while their technical scope and testability already meet SRS grading standards.|||Cả hai câu chỉ thiếu mã định danh BR-xx ở đầu dòng, còn phạm vi phân tách tài liệu và khả năng kiểm chứng kỹ thuật đều đã đạt chuẩn chấm SRS của giảng viên."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Lesson 1.5 highlights both classic SRS deductions: vague adjectives ('fast', 'secure', 'user-friendly') cannot be tested pass/fail, so replace them with measurable behavioral NFRs — such as 'passwords are never stored or returned in plaintext', 'accessing another user's record returns 403 Forbidden', 'paginated lists return <= 20 items with p95 response time < 2s on sample data', and 'layouts stay usable at 375px and 1280px'. Naming specific libraries or algorithms (like Appointment.create(), express-validator, or even bcrypt) belongs in the SDS (HOW, Chapter 2), never in the SRS (WHAT). Option C is a tempting trap — inventing fake SLA numbers like 99.999% uptime that cannot be measured on a student project immediately triggers tough lecturer follow-ups.|||Bài 1.5 chỉ rõ hai lỗi trừ điểm kinh điển của SRS: tính từ mơ hồ ('nhanh', 'bảo mật cao', 'thân thiện') không thể kiểm đạt/trượt, nên phải đổi sang NFR đo được theo hành vi — ví dụ 'mật khẩu không bao giờ lưu hay trả về dạng rõ', 'truy cập bản ghi của người khác trả 403', 'danh sách phân trang <= 20 mục, phản hồi p95 < 2s trên dữ liệu mẫu', và 'không vỡ bố cục ở màn 375px và 1280px'. Việc chọn thư viện, tên hàm hay thuật toán cụ thể (như Appointment.create(), express-validator hay cả tên bcrypt) chỉ thuộc về SDS (HOW — Chương 2), không thuộc SRS (WHAT). Phương án C là bẫy rất dễ dính: bịa con số SLA kiểu '99,999% uptime' không đo nổi trên đồ án sinh viên sẽ bị giảng viên hỏi vặn ngay."
          },
          {
            "question": "In your ClinicBook SRS v1.0, UC-03 (Book appointment) connects to two sub-use cases: (1) Check slot availability (always required on every booking) and (2) Suggest nearest available slots (runs only when the chosen slot is full). Meanwhile, UC-03 names the note field 'symptomNote', while the SCR-04 Screen Field table names it 'note'. Which fix is CORRECT?|||Trong bản SRS v1.0 của ClinicBook, UC-03 (Đặt lịch khám) nối với hai Use Case phụ: (1) Kiểm tra khung giờ trống (luôn bắt buộc chạy trong mọi lần đặt lịch) và (2) Gợi ý khung giờ gần nhất (chỉ chạy khi khung giờ đã kín). Đồng thời, đặc tả UC-03 gọi trường ghi chú là 'symptomNote', còn Bảng Field màn hình SCR-04 ghi là 'note'. Cách sửa nào ĐÚNG?",
            "options": [
              "Draw both arrows as <<extend>> pointing outward from UC-03, and leave symptomNote vs. note alone since Frontend and Backend can rename fields freely later.|||Vẽ cả hai mũi tên đều là <<extend>> hướng từ UC-03 ra ngoài, và giữ nguyên symptomNote với note vì Frontend và Backend tự đổi tên biến khi bắt đầu code.",
              "Point <<extend>> from UC-03 to Check slot availability and <<include>> from Suggest nearest available slots back to UC-03, while dropping the Field key column.|||Vẽ <<extend>> từ UC-03 sang Kiểm tra khung giờ trống và <<include>> từ Gợi ý khung giờ gần nhất về UC-03, đồng thời bỏ hẳn cột Field key khỏi màn SCR-04.",
              "Point <<include>> from UC-03 to Check slot availability, point <<extend>> from Suggest nearest slots back to UC-03, and lock ONE shared Field key across both.|||Vẽ <<include>> từ UC-03 tới Kiểm tra khung giờ trống, vẽ <<extend>> từ Gợi ý khung giờ gần nhất về UC-03, và khóa ĐÚNG MỘT Field key chung ở cả hai nơi.",
              "Move both sub-use cases into the Non-Functional Requirements table, and wait until React forms are coded in Chapter 4 before picking exact JSON field names.|||Chuyển cả hai Use Case phụ sang bảng Yêu cầu phi chức năng (NFR), và đợi đến khi code form React ở Chương 4 mới thống nhất tên trường JSON chính thức."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "In UML Use Case diagrams (Lesson 1.5), mandatory steps use <<include>> pointing FROM the base Use Case TO the included one, while optional/conditional branches use <<extend>> pointing FROM the extension BACK TO the base Use Case. Locking one identical Field key between UC specs and Screen tables prevents last-minute FE/BE integration crashes (field drift). Option A reverses the <<extend>> direction and invites integration failures.|||Trong Use Case Diagram (Bài 1.5), bước luôn chạy dùng <<include>> hướng TỪ Use Case gốc TỚI Use Case phụ, còn nhánh tùy chọn/điều kiện dùng <<extend>> hướng TỪ nhánh mở rộng VỀ Use Case gốc. Khóa đúng một Field key thống nhất giữa đặc tả UC và Bảng màn hình chặn lỗi lệch trường (field drift) khi ghép FE–BE. Phương án A vừa vẽ sai chiều mũi tên vừa để mặc lỗi tích hợp bùng nổ sát ngày chấm."
          },
          {
            "question": "During Sessions 5–6 (Iteration 1 planning), your 5-person team compares two proposals:\n- Proposal X: Build 100% of Backend APIs for all 14 features in Iteration 1, start React screens in Iteration 2, and leave the hardest feature (preventing double-booked slots) for Iteration 3.\n- Proposal Y: Pick 4–5 core Use Cases — pulling double-booking prevention into Iteration 1 — build a thin vertical slice (DB -> API -> React screen) to demo live, and list Open Questions (including the class LOC conversion rubric) for the lecturer.\nWhich judgment aligns with WDP301 and CQ2.3?|||Ở Buổi 5–6 (lập kế hoạch Iteration 1), nhóm 5 người so sánh hai phương án:\n- Phương án X: Iteration 1 code sạch 100% API Backend cho cả 14 chức năng, sang Iteration 2 mới làm màn hình React, còn tính năng khó nhất (chống đặt trùng khung giờ) để Iteration 3 làm sau.\n- Phương án Y: Chọn 4–5 Use Case cốt lõi — kéo luôn tính năng chống đặt trùng lên Iteration 1 — làm theo lát cắt dọc (DB -> API -> màn hình React) để demo chạy sống, và liệt kê sẵn các Câu hỏi mở (gồm bảng quy đổi LOC của lớp) để hỏi giảng viên.\nNhận định nào ĐÚNG với WDP301 và CQ2.3?",
            "options": [
              "Proposal X is safer because completing the entire Backend layer first maximizes the number of Postman endpoints ready for On-going Assessment 1 without UI work.|||Phương án X an toàn hơn vì hoàn thành trọn tầng Backend trước giúp có nhiều endpoint Postman nhất cho buổi chấm On-going Assessment 1 mà chưa cần UI.",
              "Proposal Y fits Iteration planning: vertical slicing demos runnable software early, tackling core risk first prevents late crashes, and Open Questions answer CQ2.3.|||Phương án Y đúng chuẩn Iteration: cắt dọc giúp demo phần mềm chạy sống sớm, kéo rủi ro lõi lên trước để tránh vỡ tiến độ, và Câu hỏi mở trả lời đúng CQ2.3.",
              "Proposal X is stronger if the Team Leader converts 1 Story Point strictly to 2 hours and announces their estimate first in Planning Poker to speed up agreement.|||Phương án X tốt hơn nếu Trưởng nhóm quy đổi cứng 1 Story Point = 2 giờ và đọc số ước lượng trước trong buổi Planning Poker để cả nhóm chốt nhanh hơn.",
              "Both proposals are wrong because Iteration 1 in the FLM only allows writing Word documents on OneDrive, while GitLab setup and coding must wait until Iteration 2.|||Cả hai phương án đều sai vì theo FLM, Iteration 1 chỉ được viết tài liệu Word trên OneDrive, còn dựng repo GitLab và viết mã phải đợi sang Iteration 2."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Lesson 1.6 teaches filtering Iteration 1 scope by Value (thin vertical slice), Dependency, and Risk (pulling the core 'gem' early) while recording Open Questions for CQ2.3. Option A falls into the horizontal-slicing trap (no real user workflow to demo and hidden FE/BE payload mismatches), and Option C adds two classic estimation traps (rigid SP-to-hours conversion and Anchoring Bias — letting the leader's first spoken number bias everyone else's estimate).|||Bài 1.6 nhấn mạnh chọn phạm vi Iteration 1 theo 3 tiêu chí: Giá trị (lát cắt dọc chạy sống), Phụ thuộc và Rủi ro (kéo 'viên ngọc' lõi lên làm sớm) kèm danh sách Câu hỏi mở cho CQ2.3. Phương án A dính bẫy cắt ngang (không có luồng người dùng thật để demo, giấu lỗi lệch payload FE–BE sang kỳ sau), còn phương án C chồng thêm hai bẫy ước lượng (quy đổi cứng SP ra giờ và thiên lệch neo Anchoring Bias — để con số trưởng nhóm nói trước kéo ước lượng của cả nhóm bám theo)."
          },
          {
            "question": "Before submitting Project Milestone 1 (Lesson 1.7), your Node.js audit script flags three red errors in your Iteration 1 plan:\n1) OVERSIZED_TASK: Task T-04 is estimated at 14h and assigned jointly to Dev B, Dev C.\n2) LOC_RISK: Dev E owns SRS and slides with 0 coding/testing tasks in Iteration 1.\n3) CYCLE_DEPENDENCY: T-02 depends on T-05 and T-05 depends on T-02.\nWhat is the MOST complete, WDP301-compliant fix?|||Trước khi nộp Mốc dự án 1 (Bài 1.7), script kiểm toán Node.js báo 3 lỗi đỏ trong kế hoạch Iteration 1 của nhóm:\n1) OVERSIZED_TASK: Task T-04 ước lượng 14h và giao chung cho Dev B, Dev C.\n2) LOC_RISK: Thành viên Dev E làm SRS và slide nhưng có 0 task code/test trong Iteration 1.\n3) CYCLE_DEPENDENCY: T-02 phụ thuộc T-05 và T-05 lại phụ thuộc ngược T-02.\nPhương án sửa ĐẦY ĐỦ và đúng chuẩn WDP301 nhất là gì?",
            "options": [
              "Turn off those three rules in the audit script because submitting a clean SRS satisfies On-going Assessment 1, and Dev E can make up all rated LOC in Iteration 3.|||Tắt 3 luật kiểm tra đó trong script vì nộp bản SRS chỉn chu là đủ điểm On-going Assessment 1, còn điểm LOC của Dev E có thể code bù toàn bộ ở Iteration 3.",
              "Split T-04 into two 7h tasks while keeping both Dev B and Dev C as shared Assignees, and ask Dev E to add long explanatory comments to teammates' files for LOC.|||Tách T-04 thành hai task 7h nhưng giữ cả Dev B và Dev C cùng là Assignee, đồng thời nhờ Dev E viết thêm nhiều chú thích dài trong tệp mã của bạn khác để lấy LOC.",
              "Remove the dependsOn array from every task so the cycle warning disappears immediately, and leave T-04 at 14h because two developers sharing it spend 7h each.|||Xóa sạch trường dependsOn khỏi mọi task để hết báo chu trình ngay lập tức, và giữ nguyên T-04 dài 14h vì hai thành viên làm chung thì mỗi người chỉ tốn 7h.",
              "Split T-04 into <= 1-day Issues with ONE Assignee each, give Dev E a real coding/testing slice for rated LOC, and extract a shared prerequisite to break the cycle.|||Chẻ T-04 thành các Issue <= 1 ngày có ĐÚNG MỘT Assignee, giao Dev E lát cắt code/test thật cho LOC quy đổi, và tách phần dùng chung thành task tiền đề phá chu trình."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Lessons 1.6 and 1.7 tie these three checks directly to WDP301 survival: tasks > 1 day hide stalls and shared Assignees blur ownership; in WDP301, rated LOC (180 max per On-going / 720 max at Final) does NOT mean 'each student must write 180 raw lines of code' — per FLM, LOC is evaluated by the lecturer on screen/feature complexity and quality, and the exact conversion rubric is set by your class lecturer (ask your lecturer), so leaving a teammate with zero coding tasks in Iteration 1 creates serious assessment risk. To break a circular dependency (T-02 <-> T-05), extract the shared prerequisite into an earlier task — for example, pull the shared 'Slot' schema (or API contract) into task T-00 done first so both T-02 and T-05 depend on T-00 instead of blocking each other. Option B is a classic trap because comments never count as quality LOC and joint Assignees weaken accountability.|||Bài 1.6 và 1.7 gắn cả 3 phép kiểm này với sự sống còn của đồ án WDP301: task > 1 ngày che giấu việc bị kẹt còn giao chung Assignee làm mờ trách nhiệm; trong WDP301, LOC quy đổi (rated LOC — mốc tối đa 180 mỗi On-going / 720 ở Final) KHÔNG có nghĩa là 'mỗi người phải gõ đủ 180 dòng mã thô' — theo FLM, LOC được giảng viên đánh giá theo độ phức tạp và chất lượng màn hình/chức năng, còn bảng quy đổi cụ thể do giảng viên của lớp quy định (hãy hỏi giảng viên), nên để 1 bạn trắng task code ở Iteration 1 cực kỳ rủi ro khi chấm OA1. Để phá chu trình phụ thuộc (T-02 <-> T-05), hãy tách phần dùng chung thành task tiền đề làm trước — ví dụ tách 'schema Slot' (hoặc hợp đồng API chung) thành task T-00 để cả T-02 lẫn T-05 cùng phụ thuộc T-00 thay vì chặn chéo nhau. Phương án B là bẫy điển hình vì viết thêm comment không bao giờ tạo ra LOC chất lượng."
          }
        ]
      },
    },
  ],
};
