/**
 * azure-devops — Chapter 8 — Azure Boards and Azure Repos / Chương 8 — Azure Boards và Azure Repos
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-azure-devops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T05:37. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 8 — Azure Boards and Azure Repos|||Chương 8 — Azure Boards và Azure Repos",
  description: "Làm việc như một đội outsourcing thật.",
  lessons: [
    {
      title: "8.1 — Azure Boards: work items, backlogs, sprints, queries|||8.1 — Azure Boards: work item, backlog, sprint, truy vấn",
      slug: "azd-8-1-boards",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu Epic/Feature/User Story/Task/Bug, chọn quy trình Agile/Scrum/Basic, dựng backlog và sprint, viết truy vấn WIQL, và đặt Azure Boards cạnh Jira và CT Work để làm quen việc truy vết như đội outsourcing.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1 · Azure Boards</span>
<h2>A work board the client can read: work items, backlogs, sprints and queries</h2>
<p class="lead">On an outsourcing project the client does not ask "does the code run?" — they ask "is requirement 123 done, who did it, which sprint was it in?". This lesson teaches <strong>Azure Boards</strong> (the work-tracking part of Azure DevOps): five work item types, the Agile/Scrum/Basic processes, backlogs (lists of waiting work) and sprints (a time-boxed stretch of work), WIQL queries, and a side-by-side with Jira and CT Work so your first week of an internship holds no surprises.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-8-1-boards/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-8-1-boards/</code>. The program text is in Vietnamese.</p></div>

<h3>First week of an internship: the client asks something you cannot answer (hypothetical)</h3>
<p>You are a DevOps intern added to a client's Azure DevOps project. On Monday the project manager writes: "The client asks whether room booking is in production, who built it, and how many bugs were fixed." If the work lives in scattered chat messages, you have to ask everyone one by one. If it lives in Azure Boards, you open a <strong>query</strong> (a saved question asked of the work data) and have the answer in a minute. This lesson shows how to set Boards up so that question can be answered.</p>

<h3>Analogy: the team's assignment board</h3>
<p>Picture a big board in the team room. Each sticky note is a <strong>work item</strong>: what the job is, who took it, which step it is at. The biggest note is the "construction project" (Epic), a medium one is a "section" (Feature), a small one is a "user need" (User Story), the smallest is "today's job" (Task), and a red one is "something broke" (Bug). Azure Boards is that board, plus search, filters, statistics, a history of who changed what, and strings from a note to a commit (one save of code in Git) and a pull request (a proposal to merge code).</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-1-2-scrum">1.2 — Scrum events and artifacts</a> (agile-teamwork course): what a sprint, a backlog and the Scrum meetings are. This lesson does not teach them again; it only shows <em>where</em> they live in Azure Boards. For writing a good ticket see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-1-ticket">2.1 — Writing a ticket anyone can pick up</a>.</p></div>

<h3>Four "screens" over one store of data</h3>
<p>The commonest beginner mix-up: Boards, Backlogs, Sprints and Queries are not four separate stores. There is <strong>one store of work items</strong>; the four are four ways of looking at it. According to the what-is-azure-boards page (read 10 December 2026) the hubs are: Work items, Boards (Kanban-style drag-and-drop columns), Backlogs, Sprints (with a Taskboard — the sprint's task board), Queries, Delivery Plans (a calendar across teams) and Analytics views (data for reports).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Backlog — the priority list</div><div class="lz-nsub">All waiting work in order of importance. Three levels: Epic, Feature, and the "requirement" level (User Story / Product Backlog Item / Requirement).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sprint — pick work for this stretch</div><div class="lz-nsub">Drag stories from the backlog into an iteration (a time slot). The Taskboard lists tasks under each story, with columns matching the Task states of the process (Agile: New / Active / Closed; Basic: To Do / Doing / Done; Scrum: To Do / In Progress / Done).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Board — watch the flow</div><div class="lz-nsub">Each work item is a card; dragging it to another column changes its <em>state</em>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Query — ask anything</div><div class="lz-nsub">Filter by person, state, sprint, tag… then pin it on a dashboard or export it.</div></div></div>
</div>

<h3>Five work item types, stacked in layers</h3>
<p>The <strong>work item type</strong> decides which fields a card has and which states it passes through. The five you meet most:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Epic</span><span class="v">A business goal spanning several sprints, e.g. "Lab booking and equipment loans". Contains several Features.</span></div>
<div class="kv"><span class="k">Feature</span><span class="v">A capability the customer can see, e.g. "Book a lab room". Contains several stories. Usually finishes within a few sprints.</span></div>
<div class="kv"><span class="k">User Story</span><span class="v">"As a student I want to book a room by time slot so that…". Small enough to finish inside one sprint.</span></div>
<div class="kv"><span class="k">Task</span><span class="v">A job one person does in a few hours to a day or two: "Write the POST /bookings API". A child of a story.</span></div>
<div class="kv"><span class="k">Bug</span><span class="v">Something that behaves wrongly against the requirement. Unlike the others it has no fixed layer (see below).</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Epic</span><span class="lz-v">Lab booking and equipment loans — one "construction project"</span></div>
<div class="lz-layer"><span class="lz-k">Feature</span><span class="lz-v">Book a lab room · Borrow equipment · Collect IoT data</span></div>
<div class="lz-layer"><span class="lz-k">User Story</span><span class="lz-v">Student books a room by time slot · Block double bookings</span></div>
<div class="lz-layer"><span class="lz-k">Task / Bug</span><span class="lz-v">Write POST /bookings · Write the double-booking test · Fix the 500 error at 23:59</span></div>
</div>
<p>They are joined by <strong>parent–child</strong> links: a Task is a child of a Story, a Story of a Feature, a Feature of an Epic. That lets a machine answer "how much work is left in the booking Feature" instead of asking people. About Bug: the inheritance-process-model page says the Bug type <em>does not belong to any specific backlog level by default</em>; each team chooses whether bugs show alongside stories or alongside tasks. In practice two teams in one organization may handle bugs differently, so on day one ask "does our team treat Bugs like stories or like tasks?".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — an orphan Task vanishes from reports.</strong> A task with no parent cannot be added to any Feature. A report saying "Feature Booking is 70% done" (a hypothetical figure for illustration) then misses your work and nobody notices. Good habit: create tasks <em>from inside the story</em> (the add-child-task button) and run a periodic query for tasks without a parent. The run below finds exactly this kind of defect.</p></div>

<h3>Kanban board, Taskboard, Delivery Plans and the link types</h3>
<p>The <strong>Kanban board</strong> (under Boards) and the <strong>Taskboard</strong> (under Sprints) are both card boards but hold different things. The Kanban board shows the requirement-level work items (story/PBI/Issue) of the team backlog, <em>regardless of sprint</em>; its default columns are that type's states (Agile: New / Active / Resolved / Closed), and you can add columns and swimlanes. The Taskboard shows the work of <em>one sprint</em>: each row is a story, the cards in the row are its Tasks, and the columns are Task states. Both share one rule: dragging a card to another column changes that work item's state.</p>
<table>
<thead><tr><th></th><th>Kanban board</th><th>Taskboard</th></tr></thead>
<tbody>
<tr><td>What a card is</td><td>Story / PBI / Issue (Feature or Epic can also be chosen)</td><td>Task (grouped under its parent story)</td></tr>
<tr><td>Scope</td><td>The whole team backlog, continuous</td><td>One sprint (iteration)</td></tr>
<tr><td>LabFlow example</td><td>Story "Sinh viên đặt phòng theo khung giờ" dragged from Active to Resolved</td><td>Task "Viết API POST /bookings" dragged from New to Active in Sprint 1</td></tr>
</tbody>
</table>
<p>A <strong>WIP limit</strong> (work-in-progress limit) is the maximum number of cards allowed in one Kanban column; going over turns the column to a warning colour. Its purpose is to force the team to <em>finish before starting something new</em>, instead of ten cards all "in progress" and none done. <strong>Delivery Plans</strong> is a multi-team calendar: it lays the Features/Epics of several teams on one time axis (by iteration) so you can see who delivers what when, and whether they overlap.</p>
<p>Dragging a card changes only the <em>state</em>. Relationships between tickets live in <strong>links</strong>. Parent–child is the most used, but three more types turn up when you tidy a backlog:</p>
<table>
<thead><tr><th>Link type</th><th>Meaning</th><th>Use when</th></tr></thead>
<tbody>
<tr><td>Parent / Child</td><td>Hierarchy: Epic → Feature → Story → Task. Each item has only <em>one</em> parent.</td><td>You want progress to roll up</td></tr>
<tr><td>Related</td><td>"Is connected to": no order, no hierarchy, can link many items.</td><td>One task serves two stories; two bugs share a cause</td></tr>
<tr><td>Predecessor / Successor</td><td>Dependency order: A must finish before B can start.</td><td>"Build pipeline" (#10) before "Double-booking test" (#9) — a hypothetical example</td></tr>
<tr><td>Duplicate Of / Duplicate</td><td>Marks a ticket as a copy of an original.</td><td>Two people report the same defect; close the copy, keep the original</td></tr>
</tbody>
</table>
<p>The full list (also Tests / Tested By, Affects / Affected By, links to commits, PRs, branches…) depends on version and process; run <code>az boards work-item relation list-type</code> to see the exact names in your organization (this lesson could not run it because the authoring machine has no extension). The name shown on the web and the name used in <code>--relation-type</code> can differ, so take it from that command.</p>

<h3>Agile, Scrum, Basic (and CMMI): the process fixes type names and states</h3>
<p>A <strong>process</strong> is the template for a whole project: which work item types exist and which states each one has. You choose it when creating the project; in lesson 0.1 the LabFlow project chose Agile. According to the choose-process page (updated 3 Nov 2026, read 10 Dec 2026):</p>
<table>
<thead><tr><th>Process</th><th>Work item types</th><th>States</th><th>Fits when</th></tr></thead>
<tbody>
<tr><td>Basic</td><td>Epic, Issue, Task</td><td>To Do / Doing / Done</td><td>Small team, fewest rituals; no separate Bug type</td></tr>
<tr><td>Agile</td><td>Epic, Feature, User Story, Task, Bug, Issue</td><td>New / Active / Resolved / Closed / Removed</td><td>Teams doing Agile in general; common at clients</td></tr>
<tr><td>Scrum</td><td>Epic, Feature, Product Backlog Item, Task, Bug, Impediment</td><td>New / Approved / Committed / Done / Removed</td><td>Teams running real Scrum (a Product Owner, fixed sprints)</td></tr>
<tr><td>CMMI</td><td>Epic, Feature, Requirement, Task, Bug, Change Request, Issue, Risk, Review</td><td>Proposed / Active / Resolved / Closed</td><td>Projects needing a formal process, change and risk tracking (common in tightly governed fields)</td></tr>
</tbody>
</table>
<p>Three things to read off the table. One: <strong>names change but the layers stay</strong> — User Story (Agile), Product Backlog Item (Scrum) and Requirement (CMMI) are all the "requirement" level; Basic calls that level <em>Issue</em>. Two: <strong>states differ</strong>, so a query written for Agile (<code>[System.State] = 'Active'</code>) matches nothing in Scrum — which is why, in week one, you ask which process the project uses before copying anyone's query. Three: <strong>Basic has no Feature and no Bug</strong>, so the LabFlow backlog built for Agile does not "fit" Basic.</p>
<p>Estimation also depends on the process: per the choose-process page a Task in Agile has Original Estimate, Remaining Work and Completed Work; a Task in Scrum and Basic has only Remaining Work (hours left). For stories, Agile uses the Story Points field and Scrum the Effort field — the same idea of "relative size" (estimation itself is in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-3-uoc-luong">2.3</a>); the Velocity chart (how much is finished per sprint) is measured with one of the two.</p>
<p>On customization: the four above are <em>system processes</em> and are locked. To add a field or change a column you create an <strong>inherited process</strong> from one of the four and edit that. The inheritance-process-model page states some limits: you cannot rename an existing field or change its type, you cannot reorder backlog levels, and there are at most 5 portfolio backlogs. Consequence: <em>pick the closest process from the start</em>; do not create a custom process before you need one.</p>

<h3>Run it 1 — one backlog, two processes (a simulation you can see)</h3>
<p>The file <code>work-items.json</code> holds 16 LabFlow work items (made-up data built for this lesson). The program <code>02-quy-trinh.mjs</code> reads that file and <code>processes.json</code> (types and states copied from the choose-process page) and checks: does the type exist, is the state valid, does each task have a parent on the right layer.</p>
<p>This is a <strong>simulation</strong>, not real Azure DevOps: it applies the backlog-level convention Epic &gt; Feature &gt; Story &gt; Task, it does <em>not</em> simulate whether the API would block a link, and it ignores every other Azure rule. Run: <code>node chay/azd-8-1-boards/02-quy-trinh.mjs</code>.</p>
<div class="out">Basic  | loại: Epic, Issue, Task 
       | trạng thái: To Do / Doing / Done
Agile  | loại: Epic, Feature, User Story, Task, Bug, Issue 
       | trạng thái: New / Active / Resolved / Closed / Removed
Scrum  | loại: Epic, Feature, Product Backlog Item, Task, Bug, Impediment 
       | trạng thái: New / Approved / Committed / Done / Removed
CMMI   | loại: Epic, Feature, Requirement, Task, Bug, Change Request, Issue, Risk, Review 
       | trạng thái: Proposed / Active / Resolved / Closed

== Kiểm backlog LabFlow theo quy trình Agile: 2 vấn đề
  - #13 (Task) mồ côi — chưa có cha
  - #16 (Task) nằm dưới #2 (Feature) — nhảy cấp</div>
<p>Two problems under Agile: <strong>#13</strong> has no parent, and <strong>#16</strong> jumps from Task straight to Feature. Switching to Basic reports 17 problems (the full output is in the .txt file), because Feature, User Story and Bug do not exist there and the states Active/New/Closed are missing. The tail of the output adds up unfinished story points per Feature:</p>
<div class="out">== Story Points chưa xong theo Feature:
  Đặt phòng lab: 8
  Mượn thiết bị: 5</div>
<p>The 8 and the 5 were added up by the machine from the parent–child links — that is why the layered structure is worth keeping tidy.</p>

<h3>See it directly: does the Azure CLI ship "az boards"? (real run)</h3>
<p>The <code>az boards</code> command belongs to the <code>azure-devops</code> extension (an add-on package for the Azure CLI), not to the core. The authoring machine does not have it, and the program below (run without signing in, with <code>AZURE_CONFIG_DIR</code> pointing at an empty folder) shows exactly that:</p>
<div class="out">az version → azure-cli 2.93.0

$ az boards --help   (máy soạn CHƯA cài extension azure-devops)
ERROR: 'boards' is misspelled or not recognized by the system.

extension đang có: application-insights, scheduled-query, storage-blob-preview, storage-preview
có azure-devops? false</div>
<p>For you: sign in with <code>az login</code> (the same account that joined the Azure DevOps organization; without it the first <code>az boards</code> command fails with an authentication error), then <code>az extension add --name azure-devops</code> (per the Azure DevOps CLI quickstart) and <code>az devops configure --defaults organization=https://dev.azure.com/YOUR-ORG project=LabFlow</code> so you do not retype the organization and project on every command. If your organization does not accept <code>az login</code>, use <code>az devops login</code> and type the PAT (personal access token) when asked — never paste a PAT into a script, a ticket or your shell history (see the "pasting a secret" trap below). That page adds: the CLI is for Azure DevOps Services (the cloud service) only, not Server.</p>

<h3>Backlog, sprint, area and iteration: "what, whose, when"</h3>
<p>Every work item has two "address" fields that people mix up:</p>
<ul>
<li><strong>Area Path</strong> = <em>which part of the product / which team</em>, e.g. <code>LabFlow&#92;Booking</code>, <code>LabFlow&#92;Iot</code>. Like the floor and room in a building.</li>
<li><strong>Iteration Path</strong> = <em>when</em>, e.g. <code>LabFlow&#92;Sprint 1</code>. Like the work calendar.</li>
</ul>
<p>A team owns one or more Area Paths and picks the iterations it uses; the team backlog is the work items under the team's Area. To set up sprints in the UI: <em>Project settings → Boards → Project configuration → Iterations</em> to create Sprint 1, 2…, then in team settings choose which iterations the team uses; then in <em>Boards → Backlogs</em> drag stories into an iteration, or use the Sprints page. (Menu names can shift between UI versions — if they differ, search for "Iterations".)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Epic/Feature</span><span class="lz-d">The Product Owner (who owns product priority) writes and orders them.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Split into stories</span><span class="lz-d">Each story small enough for one sprint, with acceptance criteria.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pull into a Sprint</span><span class="lz-d">Set the Iteration Path; the team picks a load it can carry.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Split tasks, take work</span><span class="lz-d">Assign people, set Remaining Work; the Taskboard shows columns.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Work → Done</span><span class="lz-d">Drag the card; commits/PRs link to the work item (lesson 8.2).</span></div>
</div>

<h3>Queries: asking the data with WIQL</h3>
<p>The query UI lets you pick fields with the mouse, but underneath is <strong>WIQL</strong> (Work Item Query Language), a trimmed-down SQL. Per the wiql-syntax page: a statement has <code>SELECT</code>, <code>FROM</code>, <code>WHERE</code>, <code>ORDER BY</code> and an optional <code>ASOF</code> (see the data as of a past date); it is case-insensitive; <code>FROM workitems</code> gives a list while <code>FROM workitemLinks</code> queries relationships. Operators include <code>=</code>, <code>&lt;&gt;</code>, <code>IN</code>, <code>CONTAINS</code>, <code>UNDER</code> (for tree paths like Area/Iteration) and <code>WAS EVER</code>. Common macros (values substituted for you): <code>@Me</code> (the person running it), <code>@Project</code>, <code>@CurrentIteration</code>, <code>@Today</code>. The page notes that <code>@CurrentIteration</code> only works from the web portal, not in Visual Studio or Excel. The page does not mention <code>GROUP BY</code> — grouping is done with query charts or a dashboard, not inside WIQL.</p>
<pre><code class="language-sql">SELECT [System.Id], [System.Title], [System.State]
FROM workitems
WHERE [System.TeamProject] = @Project
  AND [System.AssignedTo] = @Me
  AND [System.IterationPath] = @CurrentIteration
  AND [System.State] &lt;&gt; 'Closed'
ORDER BY [System.WorkItemType]</code></pre>
<p>Read it top to bottom: take three fields; from the work item store; in the current project; assigned to me; in the current sprint; not closed. Field names like <code>System.State</code> are <strong>reference names</strong> (the fixed internal name of a field, unlike its display label). The query types in the UI are <strong>flat list</strong>, <strong>tree</strong> (shows parent–child too) and <strong>direct links</strong>. Personal queries live under <em>My Queries</em>; queries the team shares live under <em>Shared Queries</em> and need higher permission to create.</p>

<h3>Run it 2 — a minimal WIQL filter (a simulation)</h3>
<p><code>03-wiql.mjs</code> is a filter rewritten in Node, a <strong>simulation</strong> of the rules on the wiql-syntax page: it supports <code>=</code>, <code>&lt;&gt;</code>, <code>IN</code>, <code>CONTAINS</code>, <code>UNDER</code>, <code>&gt;</code>, the macros <code>@Me</code>/<code>@CurrentIteration</code>/<code>@Project</code>, <code>AND</code> and <code>ORDER BY</code>. It <em>ignores</em> <code>OR</code>, parentheses, <code>workitemLinks</code>, <code>ASOF</code>, <code>WAS EVER</code> and permissions. The aim is to let you see how each condition narrows the result, not to replace Azure DevOps. <code>@Me</code> is fixed to "An".</p>
<div class="out">MÔ PHỎNG (không phải Azure DevOps thật) — quy tắc theo trang wiql-syntax; dữ liệu: work-items.json; @Me = An, @CurrentIteration = LabFlow&#92;Sprint 1

# Việc của tôi trong sprint hiện tại (chưa đóng)  → 2 kết quả
  #8   Task       Active  An  Viết API POST /bookings
  #5   User Story Active  An  Sinh viên đặt phòng theo khung giờ</div>
<p>Two results: An's work in Sprint 1 is task #8 and story #5; #12 is absent because it is unassigned and belongs to the root iteration. The second query finds bugs nobody has picked up:</p>
<div class="out"># Bug đang mở chưa có người nhận  → 1 kết quả
  #12  Bug        New     (chưa gán)  Email xác nhận gửi hai lần</div>
<p>And <code>UNDER</code> — take the whole branch of a tree — — nine results here — is useful when an Area has sub-areas:</p>
<div class="out"># Mọi thứ dưới nhánh khu vực Booking  → 9 kết quả
  #2   Feature    Active  Cường  Đặt phòng lab
  #5   User Story Active  An  Sinh viên đặt phòng theo khung giờ
  #6   User Story New     Bình  Chặn đặt trùng giờ
  #8   Task       Active  An  Viết API POST /bookings
  #9   Task       New     Bình  Viết test chống đặt trùng
  #10  Task       Active  Cường  Dựng pipeline build cho API
  #11  Bug        Active  Cường  Đặt phòng lúc 23:59 báo lỗi 500
  #12  Bug        New     (chưa gán)  Email xác nhận gửi hai lần
  #16  Task       New     Bình  Thiết kế bảng phòng</div>
<p>The last two queries are in the demo too: tags containing <code>api</code> (4 results: #11, #8, #6, #5, sorted by id descending) and stories above 3 points (2 results: #5 and #7). Everything is in <code>03-wiql.txt</code>:</p>
<div class="out"># Thẻ chứa "api"  → 4 kết quả
  #11  Bug        Active  Cường  Đặt phòng lúc 23:59 báo lỗi 500
  #8   Task       Active  An  Viết API POST /bookings
  #6   User Story New     Bình  Chặn đặt trùng giờ
  #5   User Story Active  An  Sinh viên đặt phòng theo khung giờ
# Story trên 3 điểm  → 2 kết quả
  #5   User Story Active  An  Sinh viên đặt phòng theo khung giờ
  #7   User Story New     (chưa gán)  Quản trị duyệt yêu cầu mượn</div>
<p>Queries real teams use: "open unassigned bugs" (triage meeting), "my work this sprint" (top of the daily stand-up), "tasks with no parent" (backlog cleanup), "Closed stories with no commit" (traceability, below).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying a query from another project without changing the states.</strong> A query with <code>[System.State] = 'Active'</code> works in an Agile project and returns <em>nothing</em> in a Scrum project (the type name changes too, <code>'User Story'</code> becomes <code>'Product Backlog Item'</code>, and the state becomes Committed) — and an empty list looks just like "no work", with no error. Before trusting an empty query, check <em>both</em> the type and state names against the project's process.</p></div>

<h3>Dashboards: a control panel for people who do not want to open every ticket</h3>
<p>A dashboard is a page of <strong>widgets</strong> (small information tiles), each fed by a query or by Analytics. The what-is-azure-boards page says you add widgets to a configurable dashboard and that Analytics data can flow to Power BI. Typical use: a tile counting "open bugs", a list of "blocked work", and sprint progress charts (burndown — work left by day; velocity — points finished per sprint; cumulative flow — how work accumulates across columns). The exact widget set changes over time: open the widget catalog in the Azure DevOps docs for the current list. Client-facing dashboards come in <a href="/courses/azure-devops/learn?lessonSlug=azd-8-4-wiki-dashboard">lesson 8.4</a>; for now know that a dashboard is <em>a saved query plus a way to draw it</em>.</p>
<p>On permissions: the stakeholder-access page says <strong>Stakeholder</strong> (a free, limited access level) can view, add and edit work items but cannot create or edit shared queries, cannot create query charts and cannot use Azure Repos. The what-is-azure-boards page states the free tier: up to five free users and unlimited stakeholders. If you are an intern and cannot open Repos, ask whether you are Basic or Stakeholder before assuming something is misconfigured.</p>

<h3>Linking work items to commits: the base of "traceability"</h3>
<p>Outsourcing clients often require <strong>traceability</strong>: from a requirement, find the code that fixed it; from a commit, know which requirement it belongs to. The common method is to write the work item number in the commit and PR message. In Azure Repos the usual convention is <code>#123</code> in the message (for a GitHub repo wired into Boards it is <code>AB#123</code>); how this works in detail and how to make it mandatory at merge is lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2</a>, and the path from ticket to production is <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">8.3</a>.</p>
<p>To see the usual mistakes, <code>04-truy-vet.mjs</code> <strong>runs real git</strong> in a temporary repo (<code>tmp/</code>): it makes seven commits, reads <code>git log</code>, then <strong>simulates</strong> matching <code>#id</code> against <code>work-items.json</code>. Note that the matching is this lesson's convention (find a <code>#number</code> pattern in the message), not Azure Repos' own link feature.</p>
<div class="out">git log (7 commit, kho tạm):
  #5 API đặt phòng theo khung giờ
  #8 POST /bookings kiểm đầu vào
  #6 chặn đặt trùng giờ
  sửa lỗi múi giờ
  #11 sửa 500 lúc 23:59
  #99 sửa chính tả
  #10 build ảnh API trong pipeline

MÔ PHỎNG đối chiếu #id ↔ work item (quy ước đội, không phải tính năng liên kết của Azure Repos):
- Commit KHÔNG gắn work item: sửa lỗi múi giờ
- Commit gắn #id KHÔNG tồn tại: #99 (#99 sửa chính tả)
- Đang Active mà chưa có commit nào: #13 Viết tài liệu cài đặt
- Đã Closed mà không có commit (cần giải thích): #14 Xem thống kê phòng | #15 Chuẩn bị dữ liệu mẫu</div>
<p>Three findings: a commit with no ticket, a commit pointing at a non-existent #99 (a typo), and task #13 Active with no commit at all. And two Closed tickets have no commit — that may be fine (the work was not code) or a sign of closing tickets without doing the work; a query only raises the question, a person answers it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — pasting a secret into a work item.</strong> A work item's description, comments and edit history are kept and visible to every project member; deleting the line later does not erase the history. Never paste passwords, connection strings or tokens into a ticket or commit message — use Key Vault (<a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>) and write "the secret is in Key Vault named X" in the ticket. If you already pasted one, treat it as leaked: rotate (replace) the secret.</p></div>

<h3>Mapping to Jira and CT Work</h3>
<p>If you have used Jira, almost everything has a counterpart; the differences are names and the fact that Boards sits <em>in the same organization</em> as Repos and Pipelines. CT Work is cuongthai.com's own project tool (see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">2.4 — Running work on CT Work</a>).</p>
<table>
<thead><tr><th>Idea</th><th>Azure Boards</th><th>Jira (Software)</th><th>CT Work</th></tr></thead>
<tbody>
<tr><td>A unit of work</td><td>Work item (Epic, Feature, User Story, Task, Bug)</td><td>Issue (Epic, Story, Task, Bug, Sub-task)</td><td>Project task/ticket</td></tr>
<tr><td>Query language</td><td>WIQL</td><td>JQL (Jira Query Language)</td><td>Filters in the tool</td></tr>
<tr><td>Work stretch</td><td>Iteration / Sprint</td><td>Sprint</td><td>As in the agile-teamwork course</td></tr>
<tr><td>State template</td><td>Process (Basic/Agile/Scrum/CMMI) + inherited process</td><td>Customizable workflow</td><td>Defined by cuongthai.com itself</td></tr>
<tr><td>Link to code</td><td>Commit/PR/build links inside Azure DevOps</td><td>Via integrations (Bitbucket, GitHub…)</td><td>Depends on configuration</td></tr>
</tbody>
</table>
<p>One detail of CT Work is worth noting because it is the same "time-boxed work" family: an AI agent is a member and takes work through a <strong>lease</strong> (work rented for a limited time, with a heartbeat — a "still alive" signal); a sweeper runs every 60 seconds, and when a lease expires it flags the item Blocked and notifies the owner. That is precisely the "Active but nobody is working on it" query from above, run by a machine on a schedule. In Azure Boards you build the same with a saved query plus an alert — but there is <em>no</em> built-in lease concept.</p>

<h3>A lab on your own account: build the LabFlow backlog from the command line</h3>
<p>You need to be signed in (<code>az login</code>, same account that joined the organization), plus an Azure DevOps organization and the LabFlow project (Agile process) from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>. Work items <strong>do not cost money</strong> on the free tier; Boards is not inside a resource group, so there is no <code>az group delete</code> in this lesson. Cleanup is deleting the work items in the last step.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Needed first: az login   (same account that joined the organization; do NOT paste a PAT into this script)
#               az extension add --name azure-devops
#               az devops configure --defaults organization=https://dev.azure.com/YOUR-ORG project=LabFlow
set -euo pipefail

epic=$(az boards work-item create --type Epic --title "Đặt phòng lab và mượn thiết bị" --query id --output tsv)
feature=$(az boards work-item create --type Feature --title "Đặt phòng lab" --query id --output tsv)
story=$(az boards work-item create --type "User Story" --title "Sinh viên đặt phòng theo khung giờ" --query id --output tsv)
task=$(az boards work-item create --type Task --title "Viết API POST /bookings" --query id --output tsv)
bug=$(az boards work-item create --type Bug --title "Đặt phòng lúc 23:59 báo lỗi 500" --query id --output tsv)

# link parent-child: Task → Story → Feature → Epic
az boards work-item relation add --id "$feature" --relation-type parent --target-id "$epic" --output none
az boards work-item relation add --id "$story" --relation-type parent --target-id "$feature" --output none
az boards work-item relation add --id "$task" --relation-type parent --target-id "$story" --output none

echo "ids: epic=$epic feature=$feature story=$story task=$task bug=$bug"
az boards work-item show --id "$task" --expand relations --output json

# To see the Task under Sprints → Taskboard: set the team's Iteration on the story AND the task (uncomment once the iteration exists)
# az boards work-item update --id "$story" --iteration "LabFlow&#92;&#92;Sprint 1" --output none
# az boards work-item update --id "$task"  --iteration "LabFlow&#92;&#92;Sprint 1" --output none</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no azure-devops extension and no organization) — on your machine you should see:</strong> a line <code>ids: epic=… feature=… story=… task=… bug=…</code> with five integers, then the task's JSON with a <code>relations</code> entry holding a Parent link to the story. The parameter names <code>--type</code>, <code>--title</code>, <code>--query</code>, <code>--expand</code> follow the az boards work-item reference page; if <code>relation add</code> complains about the link type name, run <code>az boards work-item relation list-type</code> to see the right names. If you get a permission error, ask about your access level. <strong>Done when:</strong> Boards → Work items on the web shows five items; open the task → Related Work tab shows the story as Parent, and open the story to see the task as Child. On Backlogs, choose the Epic or Feature level, then Stories, to see the Epic → Feature → Story tree (Task is <em>not</em> a backlog level). To see Tasks: set the team's Iteration (for example Sprint 1) on the story <em>and</em> the task (uncomment the last two <code>update</code> lines in the script), then open Sprints → Taskboard. Newly created items carry the default Iteration, the project root, so they do not show in Sprints yet.</p></div>
<p>Then ask with a query: the bugs not yet closed in the project.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Needs: lab-1-tao.sh already run (work items exist in project LabFlow)
set -euo pipefail

az boards query --output table --wiql "SELECT [System.Id], [System.WorkItemType], [System.State], [System.Title] FROM workitems WHERE [System.TeamProject] = 'LabFlow' AND [System.WorkItemType] = 'Bug' AND [System.State] &lt;&gt; 'Closed' ORDER BY [System.Id]"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no azure-devops extension) — on your machine you should see:</strong> a table with exactly one row: the bug "Đặt phòng lúc 23:59 báo lỗi 500". <strong>Done when:</strong> the table lists only bugs; change <code>'Bug'</code> to <code>'Task'</code> and tasks appear. Use <code>az boards query --help</code> to check parameter names on your version.</p></div>
<p>Cleanup — pass the ids printed in step 1:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./lab-3-don.sh ID1 ID2 ...   (the ids printed by lab-1-tao.sh)
# No --destroy: the work item goes to the project recycle bin and can be restored.
set -euo pipefail

for id in "$@"; do
  az boards work-item delete --id "$id" --yes --output none
  echo "deleted #$id"
done</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (needs your Azure DevOps organization) — on your machine you should see:</strong> one "deleted #…" line per id. Without <code>--destroy</code> the items go to the project's recycle bin (restorable); add <code>--destroy</code> only when you are sure. <strong>Done when:</strong> Work items no longer lists those five.</p></div>

<h3>What if…?</h3>
<ul>
<li><strong>You picked the wrong process and noticed late?</strong> System processes are locked; a project's process can be changed, but types and states must be mapped again and old queries may return nothing. Do it while the project has few items, and ask the organization admin.</li>
<li><strong>Your team uses Jira but the client uses Azure Boards?</strong> Do not double-enter by hand. Export a query result and agree on one "source of truth"; real companies sometimes use an integration or an id mapping table.</li>
<li><strong>One task belongs to two stories?</strong> A work item has only one parent. Split the task in two, or use a Related link instead of parent–child — see the link-type table above.</li>
<li><strong>You want a "Client requirement" field?</strong> Create an inherited process and add the field to the work item type; check the limits on the inheritance-process-model page first.</li>
</ul>

<h3>Incident corner: "what actually reached production?" (cuongthai.com, 23 Sep 2026)</h3>
<p>On 23 September 2026 cuongthai.com's deploy script pushed <code>HEAD</code> <em>at push time</em> instead of exactly the commit that was deployed, so 26 undeployed commits slipped onto GitHub. The fix was to pin the commit hash (SHA) at the start and push only that SHA. The link to this lesson: when every commit points at a ticket and tickets have states, "which requirements do these 26 commits belong to, and which are in production" is a query, not an afternoon of digging through history. What saved the day was still the technical pin (a fixed SHA); Boards only makes the consequences <em>visible</em> faster. (The "ticket → build → release" chain is completed in lesson 8.3 and chapter 9.)</p>

<h3>With cuongthai.com (one VPS + Compose + a script): how is this done today, and when is Azure Boards worth it?</h3>
<p>cuongthai.com is run by one person; the work lives in CT Work (its own tool) and in the owner's head; traceability comes from Git history and a deploy script with a fixed order. For one person, one VPS and no auditing client, Boards is overkill. It pays off when: several people work together, a client asks "is requirement X done?", you must show <em>evidence</em> (ticket ↔ commit ↔ release), or the company already uses the whole Azure DevOps suite (Repos, Pipelines) so Boards comes along with no extra tool. You learn Boards not to use it on cuongthai.com but to read how other teams operate.</p>

<h3>How a company does it</h3>
<ul>
<li><strong>Every change tied to a ticket</strong>: branches named after the ticket, commits/PRs carry the ticket number; a PR with no ticket is blocked by a branch policy (lesson 8.2).</li>
<li><strong>Tickets written completely</strong>: description, acceptance criteria, owner, iteration, estimate — the client can read it without asking.</li>
<li><strong>Permissions by group</strong>: assign groups (Contributors, Readers), not individuals; Stakeholder for people who only need to look.</li>
<li><strong>One standard process across the organization</strong>: one shared inherited process; add a field such as "client requirement id" instead of every team inventing its own.</li>
<li><strong>Saved shared queries</strong> for the daily meeting, bug triage and "tasks with no parent"; dashboards pinned to the wiki/sprint report (lesson 8.4).</li>
<li><strong>The intern's first week</strong>: usually added with narrow permissions; first jobs are reading the backlog, taking a small task, updating state steadily and <em>writing notes in the ticket</em> rather than in private chat.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1. (intern/fresher) "How do Epic, Feature, User Story and Task differ? Where does Bug sit?"</strong><br>Model answer: four layers from big to small joined parent–child: Epic is the big goal, Feature is what the customer sees, User Story is a requirement finished within a sprint, Task is a concrete job for one person. Bug has no fixed layer; the team shows it like a story or like a task.<br>Follow-up: "Why parent–child?" — so a machine can roll progress up to Feature/Epic.<br>Common mistake: wrong layer sizes (a Task as big as a story), or saying a Bug is just a kind of task.</p>
<p><strong>2. (intern/fresher) "How does an Agile project differ from Scrum and Basic?"</strong><br>Model answer: the type names and states differ: Agile has User Story with New/Active/Resolved/Closed; Scrum has Product Backlog Item with New/Approved/Committed/Done; Basic has only Epic/Issue/Task with To Do/Doing/Done.<br>Follow-up: "Why does that matter for queries?" — queries hard-code state names, so copying one to another process returns empty.<br>Common mistake: thinking the process changes how the team works; it only changes the ticket template and states.</p>
<p><strong>3. (1–2 years) "Write a query for open unassigned bugs, and say when you would use a tree query."</strong><br>Model answer: <code>WHERE [System.WorkItemType] = 'Bug' AND [System.State] IN ('New','Active') AND [System.AssignedTo] = ''</code>; a tree query when you need parent–child too, such as stories with their child tasks, while a flat list is enough for a filtered list.<br>Follow-up: "Why won't <code>@CurrentIteration</code> work in Excel?" — per the docs this macro only runs from the web portal.<br>Common mistake: forgetting bugs that are Resolved but not yet Closed.</p>
<p><strong>4. (3+ years) "An auditing client wants proof that every production change had an approved requirement. How do you design it?"</strong><br>Model answer: a branch policy requiring a linked work item on the PR, build validation, a production environment with approval, then a ticket → commit → build → release query/report; store the evidence durably (lessons 8.2–8.3 and chapter 9).<br>Follow-up: "What about an emergency hotfix?" — it still gets a ticket (a high-severity Bug), approval is recorded afterwards, the linking is not skipped.<br>Common mistake: relying on human discipline alone, with no technical gate.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Reopen <code>work-items.json</code>, add a new Bug assigned to "Cường", then run <code>node chay/azd-8-1-boards/03-wiql.mjs</code> and confirm the "open bugs nobody has" query still returns exactly 1 result (you assigned yours).</li>
<li>Edit ticket #16 in <code>work-items.json</code> so its parent is story #6; run <code>02-quy-trinh.mjs</code> and watch the Agile problem count drop from 2 to 1.</li>
<li>Write one more WIQL query in your own notes: "Active stories in the current sprint", and say in words why moving to Scrum means changing <em>both the type and the state</em>: for a PBI, <code>'User Story'</code> becomes <code>'Product Backlog Item'</code> and <code>'Active'</code> becomes <code>'Committed'</code>; for a Task (Scrum has only To Do / In Progress / Done) use <code>'In Progress'</code>, there is no Committed.</li>
<li>If you already have an Azure DevOps organization, run <code>lab-1-tao.sh</code> → <code>lab-2-truy-van.sh</code> → <code>lab-3-don.sh</code> as above.</li>
</ol><p><strong>Done when:</strong> the re-run of <code>02-quy-trinh.mjs</code> reports exactly 1 problem for Agile (#13 orphan) and you can explain why an Agile query returns nothing in Scrum.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Work item</span><span class="v">One unit of work in Boards: Epic, Feature, Story, Task, Bug…</span></div>
<div class="kv"><span class="k">Process</span><span class="v">The template of work item types and states for a whole project: Basic, Agile, Scrum, CMMI.</span></div>
<div class="kv"><span class="k">Inherited process</span><span class="v">An editable copy of a system process.</span></div>
<div class="kv"><span class="k">Area Path / Iteration Path</span><span class="v">The path for which part/team, and the path for when.</span></div>
<div class="kv"><span class="k">Backlog</span><span class="v">All waiting work in priority order, in three levels Epic/Feature/requirement.</span></div>
<div class="kv"><span class="k">WIQL</span><span class="v">The work item query language, a trimmed-down SQL.</span></div>
<div class="kv"><span class="k">Dashboard / widget</span><span class="v">A control-panel page made of tiles fed by queries.</span></div>
<div class="kv"><span class="k">Traceability</span><span class="v">Being able to go from a requirement to the code and from the code back to the requirement.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>One store of work items, four views: backlog, sprint, board, query — a searchable assignment board.</li>
<li>Epic → Feature → User Story → Task are joined parent–child so a machine can roll up progress; Bug has no fixed layer and the team chooses.</li>
<li>The process (Basic/Agile/Scrum/CMMI) fixes type names and states; queries hard-code them, so copying across processes tends to return empty.</li>
<li>Area Path answers "which part/team", Iteration Path answers "when"; WIQL is trimmed SQL with macros like <code>@Me</code> and <code>@CurrentIteration</code>.</li>
<li>Traceability needs tickets linked into commits/PRs as a habit from day one; never paste secrets into a ticket.</li>
<li>One person on one VPS does not need Boards yet; many people plus a client asking for evidence does.</li>
</ul>
<p>To learn more: the <a href="/roadmap/devops">DevOps roadmap</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Azure Boards documentation</span><span class="lc-sub">The root page: work items, backlogs, sprints, queries, dashboards — look up the current version of everything in this lesson.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/work-items/guidance/choose-process" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Choose a process</span><span class="lc-sub">Source of the Basic/Agile/Scrum/CMMI table: work item types, states and estimation fields.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/queries/wiql-syntax" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">WIQL syntax reference</span><span class="lc-sub">Official operators, macros and examples; compare with the lesson's simulated filter.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/organizations/settings/work/inheritance-process-model" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Process customization and inheritance</span><span class="lc-sub">Customizing an inherited process and the limits to read before making your own.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/boards/work-item?view=azure-cli-latest" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">az boards work-item</span><span class="lc-sub">Command reference for create/show/update/delete used in the lab.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/organizations/security/stakeholder-access" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Stakeholder access</span><span class="lc-sub">What Stakeholder users can and cannot do; useful when you cannot open Repos.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1 · Azure Boards</span>
<h2>Một bảng việc mà khách hàng đọc được: work item, backlog, sprint và truy vấn</h2>
<p class="lead">Ở dự án outsourcing, khách không hỏi "code chạy chưa" — họ hỏi "yêu cầu số 123 xong chưa, ai làm, nằm trong sprint nào". Bài này dạy <strong>Azure Boards</strong> (bảng quản lý công việc của Azure DevOps): năm loại work item (phiếu việc), ba quy trình Agile/Scrum/Basic, backlog (danh sách việc chờ làm) và sprint (một chặng làm việc có hạn), viết truy vấn WIQL, và đặt cạnh Jira và CT Work để bạn không bỡ ngỡ ngày đầu thực tập.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-8-1-boards/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-8-1-boards/</code> rồi gõ.</p></div>

<h3>Tuần đầu thực tập: khách hỏi một câu mà bạn không trả lời nổi (tình huống giả định)</h3>
<p>Bạn là intern DevOps, được thêm vào một project Azure DevOps của khách. Sáng thứ Hai anh quản lý dự án nhắn: "Khách hỏi tính năng đặt phòng đã lên production chưa, ai làm, sửa mấy lỗi rồi?". Nếu công việc nằm trong tin nhắn chat rải rác, bạn phải đi hỏi từng người. Nếu công việc nằm trong Azure Boards, bạn mở một <strong>truy vấn</strong> (query — câu hỏi viết sẵn đặt lên dữ liệu công việc) và có câu trả lời trong một phút. Bài này dạy cách dựng Boards sao cho câu hỏi đó trả lời được.</p>

<h3>Liên tưởng: bảng phân công của đội</h3>
<p>Hãy hình dung một tấm bảng lớn trong phòng làm việc của đội. Mỗi tấm giấy dán là một <strong>work item</strong> (phiếu việc): ghi việc gì, ai nhận, đang ở bước nào. Tấm giấy lớn là "công trình" (Epic), tấm vừa là "hạng mục" (Feature), tấm nhỏ là "yêu cầu của người dùng" (User Story), tấm nhỏ nhất là "việc làm trong ngày" (Task), tấm màu đỏ là "hỏng hóc" (Bug). Azure Boards chính là tấm bảng đó, nhưng có thêm: tìm kiếm, lọc, thống kê, lịch sử ai sửa gì, và dây nối từ phiếu việc tới commit (một lần lưu mã vào Git) và pull request (đề nghị gộp mã).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-1-2-scrum">1.2 — Sự kiện và sản phẩm của Scrum</a> (khoá agile-teamwork): sprint, backlog và các buổi họp của Scrum là gì. Bài này không giảng lại; nó chỉ chỉ ra chúng nằm <em>ở đâu</em> trong Azure Boards. Cách viết một ticket tốt xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-1-ticket">2.1 — Viết ticket ai cũng nhận làm được</a>.</p></div>

<h3>Bốn "màn hình" của cùng một kho dữ liệu</h3>
<p>Điều dễ hiểu nhầm nhất khi mới học: Boards, Backlogs, Sprints, Queries không phải bốn kho khác nhau. Chỉ có <strong>một kho work item</strong>; bốn thứ là bốn cách nhìn vào nó. Theo trang what-is-azure-boards (đọc 10/12/2026), các trung tâm này gồm: Work items, Boards (bảng kiểu Kanban kéo-thả cột), Backlogs, Sprints (có Taskboard — bảng việc của sprint), Queries, Delivery Plans (lịch nhiều đội) và Analytics views (dữ liệu cho báo cáo).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Backlog — danh sách ưu tiên</div><div class="lz-nsub">Mọi việc chờ làm, xếp theo thứ tự quan trọng. Có ba cấp: Epic, Feature, và cấp "yêu cầu" (User Story / Product Backlog Item / Requirement).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sprint — chọn việc cho chặng này</div><div class="lz-nsub">Kéo story từ backlog vào một iteration (chặng thời gian). Taskboard liệt kê task theo từng story, cột tương ứng trạng thái của Task trong quy trình (Agile: New / Active / Closed; Basic: To Do / Doing / Done; Scrum: To Do / In Progress / Done).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Board — nhìn dòng chảy</div><div class="lz-nsub">Mỗi work item là một thẻ; kéo sang cột khác thì <em>trạng thái</em> đổi theo.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Query — hỏi bất cứ điều gì</div><div class="lz-nsub">Lọc theo người, trạng thái, sprint, thẻ… rồi gắn vào dashboard hoặc xuất ra.</div></div></div>
</div>

<h3>Năm loại work item, và chúng xếp thành tầng</h3>
<p><strong>Work item type</strong> (loại phiếu việc) quyết định phiếu có những ô nào và đi qua những trạng thái nào. Năm loại bạn gặp nhiều nhất:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Epic (công trình lớn)</span><span class="v">Một mục tiêu kinh doanh kéo dài nhiều sprint, ví dụ "Đặt phòng lab và mượn thiết bị". Chứa nhiều Feature.</span></div>
<div class="kv"><span class="k">Feature (hạng mục / tính năng)</span><span class="v">Một khả năng khách hàng nhìn thấy, ví dụ "Đặt phòng lab". Chứa nhiều story. Thường xong trong vài sprint.</span></div>
<div class="kv"><span class="k">User Story (yêu cầu của người dùng)</span><span class="v">"Là sinh viên, tôi muốn đặt phòng theo khung giờ để…". Đủ nhỏ để làm xong trong một sprint.</span></div>
<div class="kv"><span class="k">Task (việc cụ thể)</span><span class="v">Việc một người làm trong vài giờ đến một hai ngày: "Viết API POST /bookings". Là con của story.</span></div>
<div class="kv"><span class="k">Bug (lỗi)</span><span class="v">Một chỗ chạy sai so với yêu cầu. Khác các loại kia ở chỗ không nằm cố định ở một tầng (xem dưới).</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Epic</span><span class="lz-v">Đặt phòng lab và mượn thiết bị — một "công trình"</span></div>
<div class="lz-layer"><span class="lz-k">Feature</span><span class="lz-v">Đặt phòng lab · Mượn thiết bị · Thu dữ liệu IoT</span></div>
<div class="lz-layer"><span class="lz-k">User Story</span><span class="lz-v">Sinh viên đặt phòng theo khung giờ · Chặn đặt trùng giờ</span></div>
<div class="lz-layer"><span class="lz-k">Task / Bug</span><span class="lz-v">Viết API POST /bookings · Viết test chống đặt trùng · Sửa lỗi 500 lúc 23:59</span></div>
</div>
<p>Nối bằng quan hệ <strong>cha–con</strong> (parent–child): Task là con của Story, Story là con của Feature, Feature là con của Epic. Nhờ vậy câu "Feature Đặt phòng còn bao nhiêu việc chưa xong" tính được bằng máy, không phải hỏi người. Về Bug: trang inheritance-process-model ghi rằng loại Bug <em>mặc định không thuộc cấp backlog cụ thể nào</em>; mỗi đội tự chọn hiển thị bug cùng hàng với story hoặc cùng hàng với task. Hệ quả thực tế: hai đội trong cùng một tổ chức có thể xử lý bug khác nhau, nên ngày đầu hãy hỏi "đội mình đối xử với Bug như story hay như task?".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Task mồ côi biến mất khỏi báo cáo.</strong> Task không có cha thì không cộng được vào Feature nào. Báo cáo kiểu "Feature Đặt phòng đã xong 70%" (con số ví dụ giả định) lúc đó thiếu việc của bạn mà không ai thấy. Thói quen tốt: tạo task <em>từ trong story</em> (nút thêm task con), và định kỳ chạy một truy vấn tìm task không có cha. Phần chạy thử bên dưới tìm đúng loại lỗi này.</p></div>

<h3>Kanban board, Taskboard, Delivery Plans và các loại liên kết</h3>
<p><strong>Kanban board</strong> (mục Boards) và <strong>Taskboard</strong> (mục Sprints) đều là bảng thẻ, nhưng chứa thứ khác nhau. Kanban board hiện các work item cấp "yêu cầu" (story/PBI/Issue) của backlog đội, <em>không phân biệt sprint</em>; cột mặc định là các trạng thái của loại đó (Agile: New / Active / Resolved / Closed), bạn có thể thêm cột và làn (swimlane). Taskboard chỉ hiện việc của <em>một sprint</em>: mỗi hàng là một story, các thẻ trong hàng là Task của nó, cột là trạng thái của Task. Cả hai đều có chung quy tắc: kéo thẻ sang cột khác thì trạng thái của work item đổi theo.</p>
<table>
<thead><tr><th></th><th>Kanban board</th><th>Taskboard</th></tr></thead>
<tbody>
<tr><td>Thẻ là gì</td><td>Story / PBI / Issue (cũng có thể chọn Feature, Epic)</td><td>Task (gom dưới story cha)</td></tr>
<tr><td>Phạm vi</td><td>Cả backlog của đội, liên tục</td><td>Một sprint (iteration)</td></tr>
<tr><td>Ví dụ LabFlow</td><td>Story "Sinh viên đặt phòng theo khung giờ" kéo từ Active sang Resolved</td><td>Task "Viết API POST /bookings" kéo từ New sang Active trong Sprint 1</td></tr>
</tbody>
</table>
<p><strong>WIP limit</strong> (giới hạn việc đang làm) là con số tối đa thẻ được phép nằm trong một cột Kanban; vượt thì cột đổi màu cảnh báo. Mục đích: ép đội <em>làm xong trước khi bắt đầu việc mới</em>, tránh mười thẻ cùng "đang làm" mà không thẻ nào xong. <strong>Delivery Plans</strong> là lịch nhiều đội: xếp Feature/Epic của nhiều đội lên cùng một trục thời gian (theo iteration) để thấy ai giao gì khi nào và có chồng chéo không.</p>
<p>Kéo thẻ chỉ đổi <em>trạng thái</em>. Quan hệ giữa các phiếu nằm ở <strong>liên kết</strong> (link). Cha–con là loại hay dùng nhất, nhưng còn ba loại nữa mà bạn sẽ gặp khi dọn backlog:</p>
<table>
<thead><tr><th>Loại liên kết</th><th>Ý nghĩa</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td>Parent / Child</td><td>Cấp bậc: Epic → Feature → Story → Task. Mỗi phiếu chỉ có <em>một</em> cha.</td><td>Muốn tiến độ cộng dồn lên cấp trên</td></tr>
<tr><td>Related</td><td>"Có liên quan", không thứ tự, không cấp bậc, nối được nhiều phiếu.</td><td>Một task phục vụ hai story; hai bug cùng nguồn gốc</td></tr>
<tr><td>Predecessor / Successor</td><td>Thứ tự phụ thuộc: A phải xong trước thì B mới bắt đầu được.</td><td>"Dựng pipeline build" (#10) trước "Viết test chống đặt trùng" (#9) — ví dụ giả định</td></tr>
<tr><td>Duplicate Of / Duplicate</td><td>Đánh dấu phiếu trùng với một phiếu gốc.</td><td>Hai người báo cùng một lỗi; đóng phiếu trùng, giữ phiếu gốc</td></tr>
</tbody>
</table>
<p>Danh sách đầy đủ (còn Tests / Tested By, Affects / Affected By, liên kết tới commit, PR, nhánh…) phụ thuộc phiên bản và quy trình; chạy <code>az boards work-item relation list-type</code> để xem tên chính xác trên tổ chức của bạn (bài không chạy được lệnh này vì máy soạn không có extension). Tên hiển thị trên web và tên dùng trong <code>--relation-type</code> có thể khác nhau, nên hãy lấy tên từ lệnh đó.</p>

<h3>Agile, Scrum, Basic (và CMMI): quy trình quyết định tên loại và trạng thái</h3>
<p><strong>Process</strong> (quy trình) là bộ khuôn của cả project: có những loại work item nào và mỗi loại có những trạng thái nào. Bạn chọn khi tạo project; ở bài 0.1 project LabFlow đã chọn Agile. Theo trang choose-process (cập nhật 03/11/2026, đọc 10/12/2026):</p>
<table>
<thead><tr><th>Quy trình</th><th>Loại work item</th><th>Trạng thái</th><th>Hợp khi</th></tr></thead>
<tbody>
<tr><td>Basic</td><td>Epic, Issue, Task</td><td>To Do / Doing / Done</td><td>Đội nhỏ, muốn ít nghi thức nhất; không có loại Bug riêng</td></tr>
<tr><td>Agile</td><td>Epic, Feature, User Story, Task, Bug, Issue</td><td>New / Active / Resolved / Closed / Removed</td><td>Đội làm Agile nói chung, hay gặp ở khách hàng</td></tr>
<tr><td>Scrum</td><td>Epic, Feature, Product Backlog Item, Task, Bug, Impediment</td><td>New / Approved / Committed / Done / Removed</td><td>Đội chạy đúng Scrum (có Product Owner, sprint cố định)</td></tr>
<tr><td>CMMI</td><td>Epic, Feature, Requirement, Task, Bug, Change Request, Issue, Risk, Review</td><td>Proposed / Active / Resolved / Closed</td><td>Dự án cần quy trình chính thức, truy vết thay đổi, rủi ro (hay gặp ở lĩnh vực quản lý chặt)</td></tr>
</tbody>
</table>
<p>Đọc bảng để thấy ba điều. Một: <strong>tên gọi đổi nhưng tầng giữ nguyên</strong> — User Story (Agile), Product Backlog Item (Scrum), Requirement (CMMI) đều là cấp "yêu cầu"; Basic gọi cấp này là <em>Issue</em>. Hai: <strong>trạng thái khác nhau</strong> nên truy vấn viết cho Agile (<code>[System.State] = 'Active'</code>) sẽ không khớp gì ở Scrum — đó là lý do tuần đầu bạn phải hỏi project dùng quy trình nào trước khi sao chép truy vấn của người khác. Ba: <strong>Basic không có Feature và Bug</strong>, nên backlog LabFlow dựng cho Agile không "ngồi vừa" Basic.</p>
<p>Ước lượng cũng đổi theo quy trình: theo trang choose-process, Task trong Agile có Original Estimate, Remaining Work và Completed Work; Task trong Scrum và Basic chỉ có Remaining Work (giờ còn lại). Với story, Agile dùng ô Story Points còn Scrum dùng ô Effort — cùng ý "độ lớn tương đối" (cách ước lượng xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-3-uoc-luong">2.3</a>); biểu đồ Velocity (tốc độ làm xong mỗi sprint) đo bằng một trong hai.</p>
<p>Còn chuyện tuỳ biến: bốn quy trình trên là <em>quy trình hệ thống</em>, bị khoá. Muốn thêm ô hay đổi cột, bạn tạo một <strong>inherited process</strong> (quy trình kế thừa) từ một trong bốn rồi chỉnh trên đó. Trang inheritance-process-model nêu rõ vài giới hạn: không đổi tên hay kiểu của ô đã tạo, không đổi thứ tự các cấp backlog, tối đa 5 portfolio backlog. Hệ quả: <em>chọn quy trình gần đúng nhất ngay từ đầu</em>, đừng tạo quy trình riêng khi chưa cần.</p>

<h3>Chạy thử 1 — cùng một backlog, hai quy trình (mô phỏng, nhìn thấy)</h3>
<p>Tệp <code>work-items.json</code> chứa 16 work item của LabFlow (dữ liệu giả, dựng cho bài). Chương trình <code>02-quy-trinh.mjs</code> đọc chính tệp đó và <code>processes.json</code> (loại và trạng thái chép từ trang choose-process), kiểm: loại có tồn tại không, trạng thái có hợp lệ không, task có cha đúng tầng không.</p>
<p>Đây là <strong>mô phỏng</strong>, không phải Azure DevOps thật: nó áp quy ước cấp backlog Epic &gt; Feature &gt; Story &gt; Task, <em>không</em> mô phỏng việc API có chặn hay không, và bỏ qua mọi quy tắc khác của Azure. Chạy: <code>node chay/azd-8-1-boards/02-quy-trinh.mjs</code>.</p>
<div class="out">Basic  | loại: Epic, Issue, Task 
       | trạng thái: To Do / Doing / Done
Agile  | loại: Epic, Feature, User Story, Task, Bug, Issue 
       | trạng thái: New / Active / Resolved / Closed / Removed
Scrum  | loại: Epic, Feature, Product Backlog Item, Task, Bug, Impediment 
       | trạng thái: New / Approved / Committed / Done / Removed
CMMI   | loại: Epic, Feature, Requirement, Task, Bug, Change Request, Issue, Risk, Review 
       | trạng thái: Proposed / Active / Resolved / Closed

== Kiểm backlog LabFlow theo quy trình Agile: 2 vấn đề
  - #13 (Task) mồ côi — chưa có cha
  - #16 (Task) nằm dưới #2 (Feature) — nhảy cấp</div>
<p>Hai vấn đề với Agile: <strong>#13</strong> không có cha, <strong>#16</strong> nhảy từ Task lên thẳng Feature. Đổi sang Basic thì báo 17 vấn đề (đầu ra đầy đủ nằm trong tệp .txt), vì Feature, User Story, Bug đều không tồn tại và trạng thái Active/New/Closed không có. Phần cuối của đầu ra cộng điểm story chưa xong theo từng Feature:</p>
<div class="out">== Story Points chưa xong theo Feature:
  Đặt phòng lab: 8
  Mượn thiết bị: 5</div>
<p>Con số 8 và 5 do máy cộng từ quan hệ cha–con — đó là lý do cấu trúc tầng đáng công giữ gìn.</p>

<h3>Xem trực tiếp: Azure CLI có sẵn "az boards" không? (chạy thật)</h3>
<p>Lệnh <code>az boards</code> thuộc phần mở rộng <code>azure-devops</code> (extension — gói thêm cho Azure CLI), không nằm trong lõi. Máy soạn không cài, và chương trình dưới đây (chạy không đăng nhập, <code>AZURE_CONFIG_DIR</code> trỏ vào thư mục rỗng) cho thấy đúng như vậy:</p>
<div class="out">az version → azure-cli 2.93.0

$ az boards --help   (máy soạn CHƯA cài extension azure-devops)
ERROR: 'boards' is misspelled or not recognized by the system.

extension đang có: application-insights, scheduled-query, storage-blob-preview, storage-preview
có azure-devops? false</div>
<p>Với bạn: đăng nhập bằng <code>az login</code> (cùng tài khoản đã vào tổ chức Azure DevOps; chưa đăng nhập thì lệnh <code>az boards</code> đầu tiên báo lỗi xác thực), rồi <code>az extension add --name azure-devops</code> (theo trang quickstart của Azure DevOps CLI) và <code>az devops configure --defaults organization=https://dev.azure.com/TEN-TO-CHUC project=LabFlow</code> để khỏi gõ lại tổ chức và project mỗi lệnh. Nếu tổ chức không cho đăng nhập bằng <code>az login</code>, dùng <code>az devops login</code> và nhập PAT (token truy cập cá nhân) khi lệnh hỏi — đừng dán PAT vào script, vào phiếu hay vào lịch sử lệnh (xem bẫy "dán bí mật" ở dưới). Trang này nói thêm: CLI chỉ dành cho Azure DevOps Services (dịch vụ đám mây), không dùng cho Server.</p>

<h3>Backlog, sprint, area và iteration: "việc gì, của ai, khi nào"</h3>
<p>Mỗi work item có hai ô "địa chỉ" hay bị lẫn:</p>
<ul>
<li><strong>Area Path</strong> (đường dẫn khu vực) = <em>phần nào của sản phẩm / đội nào</em>, ví dụ <code>LabFlow&#92;Booking</code>, <code>LabFlow&#92;Iot</code>. Giống tầng và phòng trong toà nhà.</li>
<li><strong>Iteration Path</strong> (đường dẫn chặng) = <em>khi nào</em>, ví dụ <code>LabFlow&#92;Sprint 1</code>. Giống lịch làm việc.</li>
</ul>
<p>Một đội (team) nhận một hay nhiều Area Path và chọn những Iteration nó dùng; backlog của đội là các work item thuộc Area của đội. Lập sprint trên giao diện: vào <em>Project settings → Boards → Project configuration → Iterations</em> để tạo Sprint 1, 2…, rồi ở cài đặt đội chọn những iteration cho đội dùng; sau đó trong <em>Boards → Backlogs</em> kéo story sang iteration, hoặc dùng trang Sprints. (Tên menu có thể đổi theo phiên bản giao diện — nếu lệch, tìm theo tên "Iterations".)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Epic/Feature</span><span class="lz-d">Product Owner (người giữ ưu tiên sản phẩm) viết, xếp thứ tự.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chia thành story</span><span class="lz-d">Mỗi story đủ nhỏ cho một sprint, có tiêu chí chấp nhận.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kéo vào Sprint</span><span class="lz-d">Gán Iteration Path; đội chọn lượng việc vừa sức.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chia task, nhận việc</span><span class="lz-d">Gán người, ghi Remaining Work; Taskboard hiện cột.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Làm → Done</span><span class="lz-d">Kéo thẻ; commit/PR gắn vào work item (bài 8.2).</span></div>
</div>

<h3>Truy vấn: hỏi dữ liệu bằng WIQL</h3>
<p>Giao diện truy vấn cho bạn chọn ô bằng chuột, nhưng bên dưới là <strong>WIQL</strong> (Work Item Query Language — ngôn ngữ truy vấn work item), giống SQL rút gọn. Theo trang wiql-syntax: câu có <code>SELECT</code>, <code>FROM</code>, <code>WHERE</code>, <code>ORDER BY</code> và tuỳ chọn <code>ASOF</code> (xem dữ liệu tại một ngày quá khứ); không phân biệt hoa thường; <code>FROM workitems</code> cho danh sách còn <code>FROM workitemLinks</code> cho truy vấn theo quan hệ. Toán tử gồm <code>=</code>, <code>&lt;&gt;</code>, <code>IN</code>, <code>CONTAINS</code>, <code>UNDER</code> (dùng cho đường dẫn cây như Area/Iteration), <code>WAS EVER</code>. Macro (giá trị tự thay) thường dùng: <code>@Me</code> (người đang chạy), <code>@Project</code>, <code>@CurrentIteration</code>, <code>@Today</code>. Trang ghi chú <code>@CurrentIteration</code> chỉ chạy được từ web portal, không chạy trong Visual Studio hay Excel. Trang không đề cập <code>GROUP BY</code> — việc gom nhóm làm bằng biểu đồ của truy vấn hoặc dashboard, không phải trong WIQL.</p>
<pre><code class="language-sql">SELECT [System.Id], [System.Title], [System.State]
FROM workitems
WHERE [System.TeamProject] = @Project
  AND [System.AssignedTo] = @Me
  AND [System.IterationPath] = @CurrentIteration
  AND [System.State] &lt;&gt; 'Closed'
ORDER BY [System.WorkItemType]</code></pre>
<p>Đọc từ trên xuống: lấy ba ô; từ kho work item; trong project hiện tại; của tôi; ở sprint hiện tại; chưa đóng. Tên ô như <code>System.State</code> là <strong>reference name</strong> (tên tham chiếu — tên cố định của ô, khác nhãn hiển thị). Các loại truy vấn trên giao diện: <strong>flat list</strong> (danh sách phẳng), <strong>tree</strong> (cây — hiện cả cha-con) và <strong>direct links</strong> (nối trực tiếp). Truy vấn cá nhân nằm ở <em>My Queries</em>; truy vấn cả đội dùng nằm ở <em>Shared Queries</em> và cần quyền cao hơn để tạo.</p>

<h3>Chạy thử 2 — một bộ lọc WIQL tối giản (mô phỏng)</h3>
<p><code>03-wiql.mjs</code> là bộ lọc viết lại bằng Node, <strong>mô phỏng</strong> theo quy tắc trang wiql-syntax: hỗ trợ <code>=</code>, <code>&lt;&gt;</code>, <code>IN</code>, <code>CONTAINS</code>, <code>UNDER</code>, <code>&gt;</code>, macro <code>@Me</code>/<code>@CurrentIteration</code>/<code>@Project</code>, <code>AND</code>, <code>ORDER BY</code>. Nó <em>bỏ qua</em> <code>OR</code>, ngoặc, <code>workitemLinks</code>, <code>ASOF</code>, <code>WAS EVER</code> và phân quyền. Mục đích là để bạn nhìn thấy mỗi điều kiện thu hẹp kết quả thế nào, không phải thay Azure DevOps. <code>@Me</code> được gán cố định là "An".</p>
<div class="out">MÔ PHỎNG (không phải Azure DevOps thật) — quy tắc theo trang wiql-syntax; dữ liệu: work-items.json; @Me = An, @CurrentIteration = LabFlow&#92;Sprint 1

# Việc của tôi trong sprint hiện tại (chưa đóng)  → 2 kết quả
  #8   Task       Active  An  Viết API POST /bookings
  #5   User Story Active  An  Sinh viên đặt phòng theo khung giờ</div>
<p>Hai kết quả: việc của An trong Sprint 1 là task #8 và story #5, không có #12 vì #12 chưa gán và thuộc iteration gốc. Truy vấn thứ hai tìm bug chưa ai nhận:</p>
<div class="out"># Bug đang mở chưa có người nhận  → 1 kết quả
  #12  Bug        New     (chưa gán)  Email xác nhận gửi hai lần</div>
<p>Còn <code>UNDER</code> — lấy cả nhánh cây, chín kết quả — hữu ích khi một Area có nhiều khu con:</p>
<div class="out"># Mọi thứ dưới nhánh khu vực Booking  → 9 kết quả
  #2   Feature    Active  Cường  Đặt phòng lab
  #5   User Story Active  An  Sinh viên đặt phòng theo khung giờ
  #6   User Story New     Bình  Chặn đặt trùng giờ
  #8   Task       Active  An  Viết API POST /bookings
  #9   Task       New     Bình  Viết test chống đặt trùng
  #10  Task       Active  Cường  Dựng pipeline build cho API
  #11  Bug        Active  Cường  Đặt phòng lúc 23:59 báo lỗi 500
  #12  Bug        New     (chưa gán)  Email xác nhận gửi hai lần
  #16  Task       New     Bình  Thiết kế bảng phòng</div>
<p>Hai truy vấn cuối cũng có trong demo: thẻ chứa <code>api</code> (4 kết quả: #11, #8, #6, #5, xếp giảm dần theo id) và story trên 3 điểm (2 kết quả: #5 và #7). Toàn bộ nằm trong <code>03-wiql.txt</code>:</p>
<div class="out"># Thẻ chứa "api"  → 4 kết quả
  #11  Bug        Active  Cường  Đặt phòng lúc 23:59 báo lỗi 500
  #8   Task       Active  An  Viết API POST /bookings
  #6   User Story New     Bình  Chặn đặt trùng giờ
  #5   User Story Active  An  Sinh viên đặt phòng theo khung giờ
# Story trên 3 điểm  → 2 kết quả
  #5   User Story Active  An  Sinh viên đặt phòng theo khung giờ
  #7   User Story New     (chưa gán)  Quản trị duyệt yêu cầu mượn</div>
<p>Truy vấn hay dùng ở đội thật: "bug đang mở chưa gán" (họp phân loại — triage), "việc của tôi sprint này" (đứng đầu buổi họp ngắn hằng ngày), "task không có cha" (dọn backlog), "story Closed nhưng chưa có commit" (truy vết, xem dưới).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sao chép truy vấn từ project khác mà không đổi trạng thái.</strong> Truy vấn <code>[System.State] = 'Active'</code> chạy tốt ở project Agile, trả về <em>rỗng</em> ở project Scrum (loại phiếu cũng đổi, <code>'User Story'</code> thành <code>'Product Backlog Item'</code>, và trạng thái thành Committed) — và rỗng trông giống "không có việc nào", không báo lỗi. Trước khi tin một truy vấn trống, kiểm <em>cả</em> tên loại lẫn trạng thái theo quy trình của project.</p></div>

<h3>Dashboard: bảng điều khiển cho người không muốn mở từng phiếu</h3>
<p>Dashboard là trang gồm các <strong>widget</strong> (ô thông tin nhỏ), mỗi ô lấy dữ liệu từ một truy vấn hoặc từ Analytics. Trang what-is-azure-boards nói bạn thêm widget vào dashboard cấu hình được, và dữ liệu Analytics có thể đi sang Power BI. Cách dùng thực tế: một ô đếm "bug đang mở", một ô danh sách "việc đang bị chặn", và các biểu đồ tiến độ sprint (burndown — việc còn lại theo ngày; velocity — điểm xong mỗi sprint; cumulative flow — dòng chảy tích luỹ giữa các cột). Tên và bộ widget cụ thể thay đổi theo thời gian: mở trang widget catalog trong tài liệu Azure DevOps để tra bản hiện hành. Dashboard chi tiết cho khách nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-8-4-wiki-dashboard">bài 8.4</a>; ở đây bạn chỉ cần biết dashboard là <em>truy vấn đã lưu cộng cách vẽ</em>.</p>
<p>Về quyền: trang stakeholder-access cho biết <strong>Stakeholder</strong> (mức truy cập miễn phí, hạn chế) xem, thêm và sửa work item được, nhưng không tạo hay sửa shared query, không tạo biểu đồ truy vấn, không dùng Azure Repos. Trang what-is-azure-boards ghi gói miễn phí: tới năm người dùng miễn phí và Stakeholder không giới hạn. Nếu bạn là intern và không vào được Repos, hãy hỏi mình đang ở mức Basic hay Stakeholder trước khi nghĩ mình bị cấu hình sai.</p>

<h3>Gắn work item với commit: nền của "truy vết"</h3>
<p>Khách outsourcing hay yêu cầu <strong>truy vết</strong> (traceability): từ một yêu cầu, lần ra mã đã sửa nó; từ một commit, biết nó thuộc yêu cầu nào. Cách phổ biến là viết mã work item vào thông điệp commit và PR. Với Azure Repos, quy ước thường dùng là <code>#123</code> trong thông điệp (với kho GitHub nối vào Boards là <code>AB#123</code>); chi tiết cách hoạt động và bắt buộc gắn ở bước merge là bài <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2</a>, luồng từ phiếu tới production là <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">8.3</a>.</p>
<p>Để thấy lỗi thường gặp, <code>04-truy-vet.mjs</code> <strong>chạy git thật</strong> trong kho tạm (<code>tmp/</code>): tạo bảy commit, đọc <code>git log</code>, rồi <strong>mô phỏng</strong> bước đối chiếu <code>#id</code> với <code>work-items.json</code>. Lưu ý phần đối chiếu là quy ước của bài (tìm mẫu <code>#số</code> trong thông điệp), không phải tính năng liên kết của Azure Repos.</p>
<div class="out">git log (7 commit, kho tạm):
  #5 API đặt phòng theo khung giờ
  #8 POST /bookings kiểm đầu vào
  #6 chặn đặt trùng giờ
  sửa lỗi múi giờ
  #11 sửa 500 lúc 23:59
  #99 sửa chính tả
  #10 build ảnh API trong pipeline

MÔ PHỎNG đối chiếu #id ↔ work item (quy ước đội, không phải tính năng liên kết của Azure Repos):
- Commit KHÔNG gắn work item: sửa lỗi múi giờ
- Commit gắn #id KHÔNG tồn tại: #99 (#99 sửa chính tả)
- Đang Active mà chưa có commit nào: #13 Viết tài liệu cài đặt
- Đã Closed mà không có commit (cần giải thích): #14 Xem thống kê phòng | #15 Chuẩn bị dữ liệu mẫu</div>
<p>Ba phát hiện: một commit không gắn phiếu, một commit trỏ tới #99 không tồn tại (gõ nhầm), task #13 đang Active mà chưa có commit nào. Và hai phiếu Closed không có commit — có thể hợp lý (công việc không phải mã) hoặc là dấu hiệu đóng phiếu mà không làm; truy vấn chỉ nêu câu hỏi, người mới trả lời.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dán bí mật vào work item.</strong> Mô tả, bình luận và lịch sử chỉnh sửa của work item được giữ lại và mọi thành viên project nhìn thấy; xoá dòng sau đó không xoá được lịch sử. Mật khẩu, chuỗi kết nối, token đừng bao giờ dán vào phiếu hay thông điệp commit — dùng Key Vault (<a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>) và ghi trong phiếu "bí mật nằm ở Key Vault tên X". Nếu lỡ dán, coi như đã lộ: xoay (đổi) bí mật.</p></div>

<h3>Đối chiếu Jira và CT Work</h3>
<p>Nếu bạn từng dùng Jira, gần như mọi thứ đều có phiên bản tương ứng; điều khác nhau là tên gọi và việc Boards nằm <em>chung một tổ chức</em> với Repos và Pipelines. CT Work là công cụ quản lý dự án của chính cuongthai.com (xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">2.4 — Vận hành trên CT Work</a>).</p>
<table>
<thead><tr><th>Ý</th><th>Azure Boards</th><th>Jira (Software)</th><th>CT Work</th></tr></thead>
<tbody>
<tr><td>Phiếu việc</td><td>Work item (Epic, Feature, User Story, Task, Bug)</td><td>Issue (Epic, Story, Task, Bug, Sub-task)</td><td>Task/ticket của dự án</td></tr>
<tr><td>Ngôn ngữ truy vấn</td><td>WIQL</td><td>JQL (Jira Query Language)</td><td>Bộ lọc trong công cụ</td></tr>
<tr><td>Chặng làm việc</td><td>Iteration / Sprint</td><td>Sprint</td><td>Theo bài agile-teamwork</td></tr>
<tr><td>Bộ khuôn trạng thái</td><td>Process (Basic/Agile/Scrum/CMMI) + inherited process</td><td>Workflow tuỳ biến</td><td>Do cuongthai.com tự định nghĩa</td></tr>
<tr><td>Nối với mã</td><td>Liên kết commit/PR/build ngay trong Azure DevOps</td><td>Qua tích hợp (Bitbucket, GitHub…)</td><td>Tuỳ cấu hình</td></tr>
</tbody>
</table>
<p>Một chi tiết riêng của CT Work đáng nhắc vì nó cùng họ "việc có hạn": agent AI là thành viên, nhận việc bằng <strong>lease</strong> (thuê việc có hạn, phải gửi heartbeat — tín hiệu "tôi còn sống"); một bộ quét chạy mỗi 60 giây, lease hết hạn thì gắn cờ Blocked và báo người phụ trách. Đó chính là kiểu truy vấn "việc đang Active mà không ai làm" ở trên, được chạy bằng máy theo lịch. Với Azure Boards, bạn dựng điều tương tự bằng truy vấn đã lưu cộng cảnh báo — nhưng nó <em>không</em> có sẵn khái niệm lease.</p>

<h3>Lab trên tài khoản của bạn: dựng backlog LabFlow bằng dòng lệnh</h3>
<p>Cần: đã đăng nhập (<code>az login</code>, cùng tài khoản đã vào tổ chức), tổ chức Azure DevOps và project LabFlow (quy trình Agile) từ <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>. Work item <strong>không tính tiền</strong> trong gói miễn phí; Boards không nằm trong resource group nên không có lệnh <code>az group delete</code> ở bài này. Dọn dẹp bằng cách xoá work item ở bước cuối.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cần trước: az login   (cùng tài khoản đã vào tổ chức; KHÔNG dán PAT vào script)
#               az extension add --name azure-devops
#               az devops configure --defaults organization=https://dev.azure.com/TEN-TO-CHUC project=LabFlow
set -euo pipefail

epic=$(az boards work-item create --type Epic --title "Đặt phòng lab và mượn thiết bị" --query id --output tsv)
feature=$(az boards work-item create --type Feature --title "Đặt phòng lab" --query id --output tsv)
story=$(az boards work-item create --type "User Story" --title "Sinh viên đặt phòng theo khung giờ" --query id --output tsv)
task=$(az boards work-item create --type Task --title "Viết API POST /bookings" --query id --output tsv)
bug=$(az boards work-item create --type Bug --title "Đặt phòng lúc 23:59 báo lỗi 500" --query id --output tsv)

# nối cha-con: Task → Story → Feature → Epic
az boards work-item relation add --id "$feature" --relation-type parent --target-id "$epic" --output none
az boards work-item relation add --id "$story" --relation-type parent --target-id "$feature" --output none
az boards work-item relation add --id "$task" --relation-type parent --target-id "$story" --output none

echo "ids: epic=$epic feature=$feature story=$story task=$task bug=$bug"
az boards work-item show --id "$task" --expand relations --output json

# Muốn thấy Task ở Sprints → Taskboard: gán Iteration của đội cho story VÀ task (bỏ dấu # nếu iteration đã có)
# az boards work-item update --id "$story" --iteration "LabFlow&#92;&#92;Sprint 1" --output none
# az boards work-item update --id "$task"  --iteration "LabFlow&#92;&#92;Sprint 1" --output none</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có extension azure-devops và không có tổ chức) — trên máy bạn, cần thấy:</strong> dòng <code>ids: epic=… feature=… story=… task=… bug=…</code> với năm số nguyên, rồi JSON của task có mục <code>relations</code> chứa một liên kết cha (Parent) trỏ tới story. Tên tham số <code>--type</code>, <code>--title</code>, <code>--query</code>, <code>--expand</code> theo trang tham chiếu az boards work-item; nếu lệnh <code>relation add</code> báo sai tên kiểu liên kết, chạy <code>az boards work-item relation list-type</code> để xem tên đúng. Nếu báo không có quyền, hỏi mức truy cập của bạn. <strong>Đạt khi:</strong> mở Boards → Work items trên web thấy năm phiếu; mở task → tab Related Work thấy Parent là story, mở story thấy Child là task. Trên Backlogs chọn cấp Epic hoặc Feature rồi Stories, bạn thấy cây Epic → Feature → Story (Task <em>không</em> phải một cấp backlog). Muốn thấy Task: gán Iteration của đội (ví dụ Sprint 1) cho story <em>và</em> task (bỏ dấu <code>#</code> hai dòng <code>update</code> cuối script), rồi mở Sprints → Taskboard. Phiếu vừa tạo mang Iteration mặc định là gốc project nên chưa hiện ở Sprints.</p></div>
<p>Rồi hỏi bằng truy vấn: bug chưa đóng trong project.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cần: đã chạy lab-1-tao.sh (có work item trong project LabFlow)
set -euo pipefail

az boards query --output table --wiql "SELECT [System.Id], [System.WorkItemType], [System.State], [System.Title] FROM workitems WHERE [System.TeamProject] = 'LabFlow' AND [System.WorkItemType] = 'Bug' AND [System.State] &lt;&gt; 'Closed' ORDER BY [System.Id]"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có extension azure-devops) — trên máy bạn, cần thấy:</strong> một bảng có đúng một dòng: bug "Đặt phòng lúc 23:59 báo lỗi 500". <strong>Đạt khi:</strong> bảng chỉ liệt kê bug; thử đổi <code>'Bug'</code> thành <code>'Task'</code> thì ra task. Dùng <code>az boards query --help</code> để kiểm tên tham số trên phiên bản của bạn.</p></div>
<p>Dọn dẹp — truyền các id đã in ở bước 1:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./lab-3-don.sh ID1 ID2 ...   (các id in ra ở lab-1-tao.sh)
# Không có --destroy: work item vào thùng rác của project, khôi phục được.
set -euo pipefail

for id in "$@"; do
  az boards work-item delete --id "$id" --yes --output none
  echo "đã xoá #$id"
done</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (cần tổ chức Azure DevOps của bạn) — trên máy bạn, cần thấy:</strong> mỗi id một dòng "đã xoá #…". Không có <code>--destroy</code> nên phiếu vào thùng rác của project (khôi phục được); thêm <code>--destroy</code> chỉ khi chắc chắn. <strong>Đạt khi:</strong> Work items không còn năm phiếu đó.</p></div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Chọn nhầm quy trình rồi mới nhận ra?</strong> Quy trình hệ thống bị khoá; đổi quy trình của project có thể làm, nhưng loại và trạng thái phải ánh xạ lại và truy vấn cũ có thể trả rỗng. Làm khi project còn ít phiếu, và hỏi người quản trị tổ chức.</li>
<li><strong>Đội dùng Jira còn khách dùng Azure Boards?</strong> Đừng nhập đôi tay. Xuất danh sách theo truy vấn và thống nhất một "nguồn sự thật"; công ty thật có khi dùng tích hợp hoặc bảng ánh xạ id.</li>
<li><strong>Một task thuộc hai story?</strong> Mỗi work item chỉ có một cha. Chia task làm hai, hoặc dùng liên kết Related (liên quan) thay vì cha–con — xem bảng các loại liên kết ở trên.</li>
<li><strong>Muốn một trường "Khách hàng yêu cầu"?</strong> Tạo inherited process và thêm ô vào loại phiếu; kiểm giới hạn trang inheritance-process-model trước.</li>
</ul>

<h3>Góc sự cố: "cái gì đã thật sự lên production?" (cuongthai.com, 23/09/2026)</h3>
<p>Ngày 23/09/2026, script deploy của cuongthai.com đẩy <code>HEAD</code> <em>tại lúc đẩy</em> thay vì đúng commit đã deploy, nên 26 commit chưa deploy lọt lên GitHub. Cách sửa là chốt mã commit (SHA) ngay lúc bắt đầu và chỉ đẩy đúng SHA đó. Liên hệ với bài này: khi mỗi commit đều gắn phiếu và phiếu có trạng thái, câu hỏi "26 commit này thuộc những yêu cầu nào, cái nào đã lên production" là một truy vấn chứ không phải một buổi lục lại lịch sử. Cái cứu bạn vẫn là chốt kỹ thuật (SHA cố định); Boards chỉ làm cho hậu quả <em>nhìn thấy được</em> nhanh. (Phần "phiếu → build → release" nối liền ở bài 8.3 và chương 9.)</p>

<h3>Với cuongthai.com (một VPS + Compose + script): việc này đang làm thế nào, và khi nào đáng dùng Azure Boards?</h3>
<p>cuongthai.com do một người vận hành, công việc nằm ở CT Work (công cụ của chính nó) và trong đầu chủ kênh; truy vết nhờ lịch sử Git và script deploy có trình tự cố định. Với một người, một VPS và không có khách kiểm toán, Boards là thừa. Nó đáng giá khi: nhiều người cùng làm, có khách hàng hỏi "yêu cầu X xong chưa", có yêu cầu <em>bằng chứng</em> (phiếu ↔ commit ↔ release), hoặc công ty đã dùng cả hệ Azure DevOps (Repos, Pipelines) nên Boards đi kèm không tốn thêm công cụ. Bạn học Boards không phải để dùng cho cuongthai.com mà để đọc được cách đội khác vận hành.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mọi thay đổi gắn một phiếu</strong>: nhánh đặt tên theo phiếu, commit/PR có mã phiếu; PR không gắn phiếu bị chặn bằng chính sách nhánh (bài 8.2).</li>
<li><strong>Phiếu viết đủ ý</strong>: mô tả, tiêu chí chấp nhận, người nhận, iteration, ước lượng — khách đọc được không cần hỏi lại.</li>
<li><strong>Quyền theo nhóm</strong>: gán nhóm (Contributor, Readers) chứ không gán từng người; Stakeholder cho người chỉ cần xem.</li>
<li><strong>Quy trình chuẩn hoá toàn tổ chức</strong>: một inherited process dùng chung; thêm ô như "mã yêu cầu của khách" thay vì mỗi đội tự bày.</li>
<li><strong>Truy vấn chung đã lưu</strong> cho họp hằng ngày, triage bug, và "task không có cha"; dashboard gắn vào wiki/báo cáo sprint (bài 8.4).</li>
<li><strong>Intern tuần đầu</strong>: thường được thêm vào project với quyền hẹp; việc đầu là đọc backlog, nhận task nhỏ, cập nhật trạng thái đều đặn và <em>ghi nhận xét trong phiếu</em> thay vì chat riêng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (intern/fresher) "Epic, Feature, User Story, Task khác nhau thế nào? Bug nằm ở đâu?"</strong><br>Trả lời mẫu: bốn tầng từ lớn xuống nhỏ nối bằng cha–con: Epic là mục tiêu lớn, Feature là tính năng khách thấy, User Story là yêu cầu làm xong trong một sprint, Task là việc cụ thể một người làm. Bug không thuộc tầng cố định; đội chọn hiển thị như story hay như task.<br>Hỏi tiếp: "Vì sao cần cha–con?" — để máy cộng tiến độ lên Feature/Epic.<br>Lỗi hay gặp: chia sai tầng (Task to bằng cả story), hoặc nói Bug là một loại task.</p>
<p><strong>2. (intern/fresher) "Project Agile khác Scrum và Basic ở đâu?"</strong><br>Trả lời mẫu: khác tên loại và trạng thái: Agile có User Story, trạng thái New/Active/Resolved/Closed; Scrum có Product Backlog Item, New/Approved/Committed/Done; Basic chỉ Epic/Issue/Task với To Do/Doing/Done.<br>Hỏi tiếp: "Sao điều đó quan trọng với truy vấn?" — truy vấn gắn tên trạng thái nên chép sang quy trình khác trả rỗng.<br>Lỗi hay gặp: nghĩ quy trình đổi cách làm việc của đội; thật ra nó chỉ là khuôn phiếu và trạng thái.</p>
<p><strong>3. (1–2 năm) "Viết truy vấn lấy bug chưa gán đang mở; và nói khi nào dùng tree query."</strong><br>Trả lời mẫu: <code>WHERE [System.WorkItemType] = 'Bug' AND [System.State] IN ('New','Active') AND [System.AssignedTo] = ''</code>; tree query khi cần xem cả cha–con, ví dụ story kèm task con, còn flat list đủ cho danh sách lọc.<br>Hỏi tiếp: "Sao <code>@CurrentIteration</code> không dùng được trong Excel?" — theo tài liệu macro này chỉ chạy từ web portal.<br>Lỗi hay gặp: quên bug đã Resolved nhưng chưa Closed.</p>
<p><strong>4. (3+ năm) "Khách kiểm toán yêu cầu chứng minh mọi thay đổi trên production đều có yêu cầu được duyệt. Bạn thiết kế thế nào?"</strong><br>Trả lời mẫu: chính sách nhánh bắt buộc gắn work item ở PR, build validation, environment production có duyệt, rồi truy vấn/báo cáo từ phiếu → commit → build → release; lưu bằng chứng cố định (bài 8.2–8.3 và chương 9).<br>Hỏi tiếp: "Lọt khẩn cấp (hotfix) thì sao?" — vẫn có phiếu loại Bug mức khẩn, duyệt sau có ghi lại, không bỏ gắn phiếu.<br>Lỗi hay gặp: chỉ dựa vào kỷ luật con người, không có chốt kỹ thuật chặn.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Mở lại <code>work-items.json</code>, tự thêm một Bug mới gán cho "Cường", rồi chạy <code>node chay/azd-8-1-boards/03-wiql.mjs</code> và xác nhận truy vấn "Bug đang mở chưa có người nhận" vẫn trả đúng 1 kết quả (vì bạn đã gán).</li>
<li>Sửa phiếu #16 trong <code>work-items.json</code> sao cho cha là story #6; chạy <code>02-quy-trinh.mjs</code> và xem số vấn đề của Agile giảm từ 2 xuống 1.</li>
<li>Viết thêm một truy vấn WIQL trong tệp ghi chú của bạn: "story đang Active trong sprint hiện tại" và nói bằng lời vì sao khi chuyển sang Scrum phải đổi <em>cả loại phiếu lẫn trạng thái</em>: với PBI, <code>'User Story'</code> thành <code>'Product Backlog Item'</code> và <code>'Active'</code> thành <code>'Committed'</code>; với Task (Scrum chỉ có To Do / In Progress / Done) thì dùng <code>'In Progress'</code>, không có Committed.</li>
<li>Nếu đã có tổ chức Azure DevOps, chạy <code>lab-1-tao.sh</code> → <code>lab-2-truy-van.sh</code> → <code>lab-3-don.sh</code> như trên.</li>
</ol><p><strong>Đạt khi:</strong> lần chạy lại của <code>02-quy-trinh.mjs</code> báo đúng 1 vấn đề cho Agile (#13 mồ côi) và bạn giải thích được vì sao truy vấn Agile trả rỗng ở Scrum.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Work item (phiếu việc)</span><span class="v">Một đơn vị công việc trong Boards: Epic, Feature, Story, Task, Bug…</span></div>
<div class="kv"><span class="k">Process (quy trình)</span><span class="v">Bộ khuôn loại phiếu và trạng thái của cả project: Basic, Agile, Scrum, CMMI.</span></div>
<div class="kv"><span class="k">Inherited process (quy trình kế thừa)</span><span class="v">Bản sao tuỳ chỉnh được của một quy trình hệ thống.</span></div>
<div class="kv"><span class="k">Area Path / Iteration Path</span><span class="v">Đường dẫn khu vực (phần nào, đội nào) / đường dẫn chặng (khi nào).</span></div>
<div class="kv"><span class="k">Backlog (danh sách việc chờ)</span><span class="v">Mọi việc xếp theo ưu tiên, chia ba cấp Epic/Feature/yêu cầu.</span></div>
<div class="kv"><span class="k">WIQL</span><span class="v">Ngôn ngữ truy vấn work item, giống SQL rút gọn.</span></div>
<div class="kv"><span class="k">Dashboard / widget</span><span class="v">Trang bảng điều khiển gồm các ô thông tin lấy từ truy vấn.</span></div>
<div class="kv"><span class="k">Traceability (truy vết)</span><span class="v">Lần được từ yêu cầu ra mã và từ mã về yêu cầu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một kho work item, bốn cách nhìn: backlog, sprint, board, query — như một tấm bảng phân công có tìm kiếm.</li>
<li>Epic → Feature → User Story → Task nối cha–con để máy cộng tiến độ; Bug không thuộc tầng cố định, đội tự chọn.</li>
<li>Quy trình (Basic/Agile/Scrum/CMMI) quyết định tên loại và trạng thái; truy vấn gắn tên đó nên sao chép giữa quy trình dễ trả rỗng.</li>
<li>Area Path trả lời "phần nào/đội nào", Iteration Path trả lời "khi nào"; WIQL là SQL rút gọn với macro <code>@Me</code>, <code>@CurrentIteration</code>.</li>
<li>Truy vết cần gắn phiếu vào commit/PR ngay từ thói quen; đừng dán bí mật vào phiếu.</li>
<li>Một người một VPS thì chưa cần Boards; nhiều người và có khách hỏi bằng chứng thì cần.</li>
</ul>
<p>Muốn học thêm: <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Azure Boards documentation</span><span class="lc-sub">Trang gốc: work item, backlog, sprint, truy vấn, dashboard — tra bản hiện hành của mọi mục trong bài.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/work-items/guidance/choose-process" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Choose a process</span><span class="lc-sub">Nguồn của bảng Basic/Agile/Scrum/CMMI: loại work item, trạng thái và trường ước lượng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/queries/wiql-syntax" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">WIQL syntax reference</span><span class="lc-sub">Toán tử, macro và ví dụ chính thức; đối chiếu với bộ lọc mô phỏng của bài.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/organizations/settings/work/inheritance-process-model" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Process customization and inheritance</span><span class="lc-sub">Tuỳ biến quy trình kế thừa và các giới hạn nên đọc trước khi tạo quy trình riêng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/boards/work-item?view=azure-cli-latest" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">az boards work-item</span><span class="lc-sub">Tham chiếu lệnh create/show/update/delete dùng trong lab.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/organizations/security/stakeholder-access" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Stakeholder access</span><span class="lc-sub">Người dùng Stakeholder làm được và không làm được gì; hữu ích khi bạn không vào được Repos.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.2 — Azure Repos: branch policies, pull requests, required reviewers|||8.2 — Azure Repos: chính sách nhánh, pull request, người review bắt buộc",
      slug: "azd-8-2-repos",
      type: "LESSON",
      isFreePreview: true,
      description: "Bảo vệ nhánh main bằng branch policy trong Azure Repos: người duyệt, build validation, work item bắt buộc, người review theo đường dẫn, và đối chiếu với GitHub.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2 · Azure Repos</span>
<h2>Nobody writes straight to main: branch policies, pull requests and required reviewers</h2>
<p class="lead">On an outsourcing project the code on <code>main</code> is what the client signs off, so nobody pushes there directly. This lesson teaches how <strong>Azure Repos</strong> (the Git hosting of Azure DevOps) protects <code>main</code> with <strong>branch policies</strong>: enough approvals, a green build, a linked work item, no dangling comments. When you finish you can set these policies from the command line, read why a pull request is blocked, and compare it with GitHub.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-8-2-repos/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-8-2-repos/</code>. The program text is in Vietnamese.</p></div>

<h3>Your first week as an intern: your first pull request is blocked (hypothetical)</h3>
<p>You are a DevOps intern. You change one line of configuration and open a <strong>pull request</strong> (PR — a request to merge your branch into the main branch after others have looked at it). The <em>Complete</em> button is grey, with four red lines under it: "needs 2 approvals", "build failed", "no linked work item", "2 comments unresolved". If you do not understand each line, you will ask the lead exactly when they are busy. If you do, you fix it yourself in ten minutes. This lesson explains where each red line comes from and why almost every team sets them.</p>

<h3>Analogy: the ledger only takes entries that are signed</h3>
<p>Think of <code>main</code> as the company <strong>ledger</strong>. Staff draft on private paper (branches), then submit a "proposal" (the PR). Before the chief accountant writes into the ledger there are rules: two signatures, the checking department's "pass" stamp, the original request number on the proposal, and every reader's question answered. A <strong>branch policy</strong> is that rulebook, but enforced by the server, so nobody can "forget" it.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">6.4 — Branch protection, CODEOWNERS and required checks</a> (git course) and <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">14.1 — Quality gate: required checks, rulesets and merge queue</a> (github-actions course): why <code>main</code> must be locked and required checks set on GitHub. How to open a PR that is easy to review: <a href="/courses/agile-teamwork/learn?lessonSlug=agl-3-2-pr-tot">3.2 — Opening reviewable PRs</a>. This lesson does not repeat the idea; it shows how Azure Repos does the same job and where it differs from GitHub.</p></div>

<h3>How a change gets to main</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Branch + commits</span><span class="lz-d">You work on your own branch, for example <code>feature/dat-phong</code>, and reference the work item.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Open a pull request</span><span class="lz-d">Target is <code>main</code>. The branch policies of <code>main</code> switch on for this PR.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Server checks</span><span class="lz-d">Runs build validation, counts approvals, adds required reviewers, checks work item and comments.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Complete</span><span class="lz-d">Only when every "Required" policy is green. You can turn on auto-complete so the server merges once the conditions are met.</span></div>
</div>
<p><strong>How is auto-complete different from clicking Complete?</strong> Complete means you merge <em>now</em>, and you can only click it once every Required policy is green. Auto-complete is a standing order you place first: the PR stays open, the server watches it, and when every Required policy passes (enough approvals, green build, no open comments…) it merges with the options you chose when enabling it (squash, delete source branch). On the CLI: <code>--auto-complete true</code> (the <code>--help</code> text says "complete automatically when all policies have passed and the source branch can be merged"). Optional policies do not hold it back. Auto-complete cannot get past a policy: it only <em>waits</em> for them, so a PR missing an approval just sits there until the approval arrives. Example: you enable auto-complete at 5 pm while the build is still running; at 5:20 the build goes green and the second reviewer clicks Approve, and the PR merges by itself without you watching. (The simulation below <em>skips</em> auto-complete; this section rests on <code>--help</code> and the CLI docs.)</p>

<h3>The seven kinds of branch policy</h3>
<p>According to the branch policies overview page (read 10 Dec 2026, page updated 7 May 2026), Azure Repos has seven kinds. Menu: <strong>Repos → Branches → More options (three dots) next to the branch → Branch policies</strong>. To edit policies you must be a Project Administrator or hold the repository-level "Edit policies" permission.</p>
<table>
<thead><tr><th>Policy (UI name)</th><th>What it blocks</th><th>Matching CLI command</th></tr></thead>
<tbody>
<tr><td>Require a minimum number of reviewers</td><td>A PR without enough approvals</td><td><code>az repos policy approver-count create</code></td></tr>
<tr><td>Check for linked work items</td><td>A PR attached to no work item</td><td><code>az repos policy work-item-linking create</code></td></tr>
<tr><td>Check for comment resolution</td><td>A PR with open comments</td><td><code>az repos policy comment-required create</code></td></tr>
<tr><td>Limit merge types</td><td>A merge type outside the allowed list</td><td><code>az repos policy merge-strategy create</code></td></tr>
<tr><td>Build validation</td><td>A PR whose pipeline has not passed</td><td><code>az repos policy build create</code></td></tr>
<tr><td>Status checks (from an outside service)</td><td>An outside service has not reported "pass"</td><td>(this lesson does not teach the CLI)</td></tr>
<tr><td>Automatically included reviewers</td><td>A missing designated reviewer for a path</td><td><code>az repos policy required-reviewer create</code></td></tr>
</tbody></table>
<p>Each policy is either <strong>Required</strong> (blocks the merge; on the CLI <code>--blocking true</code>) or <strong>Optional</strong> (warns only). Merge types have four choices in the UI: Basic merge (no fast-forward), Squash merge, Rebase and fast-forward, Rebase with merge commit. The main merge strategies were taught in <a href="/courses/git/learn?lessonSlug=git-6-3-chien-luoc-merge">6.3 — Three merge strategies</a>.</p>

<p>The four red lines from your first week map to policies like this:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">"needs 2 approvals" → minimum reviewers policy</div><div class="lz-nsub">Invite more reviewers; remember your own vote does not count and a new commit clears old votes.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">"build failed" → build validation</div><div class="lz-nsub">Open the pipeline log, fix the real error (lint, typecheck, tests), push a new commit so the build re-runs.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">"no linked work item" → work item check</div><div class="lz-nsub">Attach a Boards item to the PR (Work items section or <code>--work-items</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">"comments unresolved" → comment resolution check</div><div class="lz-nsub">Answer each comment then press Resolve; do not close them in bulk without fixing.</div></div></div>
</div>

<h3>See the rules at work: simulating six PRs</h3>
<p>The authoring machine has no Azure DevOps organization, so the program below is a <strong>simulation</strong>: it reads the real policy file for <code>main</code> (JSON) and six fake PRs, then applies the rules from the branch-policies page. It keeps: counting valid approvals, the PR creator's vote not counting, votes being cleared by a new commit, wait/reject blocking when downvotes are not allowed, work item, comments, merge type, build expiry, path-based required reviewers. It skips: bypass permission, status checks, auto-complete, real build details. The policy file:</p>
<pre><code class="language-json">{
  "branch": "main",
  "minReviewers": { "count": 2, "creatorVoteCounts": false, "allowDownvotes": false, "resetOnSourcePush": true },
  "linkedWorkItems": { "blocking": true },
  "commentResolution": { "blocking": true },
  "mergeTypes": ["squash"],
  "buildValidation": { "name": "labflow-ci", "blocking": true, "expiration": "immediately" },
  "requiredReviewers": [
    { "path": "/infra/", "reviewers": ["infra-lead"], "blocking": true }
  ]
}</code></pre>
<p>Run <code>node 02-mo-phong-chinh-sach.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure DevOps thật) — quy tắc theo learn.microsoft.com/azure/devops/repos/git/branch-policies
BỎ QUA: quyền bypass, status check, auto-complete, chi tiết build thật.

A. PR đủ điều kiện
  KẾT QUẢ: được merge

B. Tự duyệt PR của mình
  KẾT QUẢ: CHẶN merge
   - cần 2 phiếu duyệt hợp lệ, mới có 1

C. Đẩy thêm commit sau khi đã được duyệt
  KẾT QUẢ: CHẶN merge
   - cần 2 phiếu duyệt hợp lệ, mới có 0 (2 phiếu bị xoá vì có commit mới)

D. Không work item, còn bình luận chưa giải quyết, merge kiểu khác
  KẾT QUẢ: CHẶN merge
   - chưa liên kết work item
   - 2 bình luận chưa giải quyết
   - kiểu merge rebase không nằm trong ["squash"]

E. Sửa thư mục /infra/ mà thiếu người review bắt buộc
  KẾT QUẢ: CHẶN merge
   - thiếu người review bắt buộc infra-lead cho /infra/

F. Có người chọn Wait for author, và main đã đổi sau lần build
  KẾT QUẢ: CHẶN merge
   - cần 2 phiếu duyệt hợp lệ, mới có 1
   - minh chọn wait-for-author
   - build labflow-ci hết hạn vì main đã đổi (m9 → m10)</div>
<p>Reading the result: B shows that approving your own PR does not count (<code>creatorVoteCounts: false</code>); C shows that an extra commit clears the two old votes (<code>resetOnSourcePush</code>, on the CLI <code>--reset-on-source-push</code>); F shows that a single "Wait for author" blocks even with an approval, and that a build "expires" once <code>main</code> has changed.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — requiring "2 approvals" on a one-person repo.</strong> The PR creator's vote does not count (when <code>--creator-vote-counts</code> is off), so alone you can never merge your own PR. For a one-person team, either keep it Optional, invite someone, or use bypass with a reason. Do not enable "allow self-approval" just to get out of the lock: the policy then becomes decoration.</p></div>

<h3>Build validation: the PR must pass a green pipeline</h3>
<p><strong>Build validation</strong> is a policy that links a pipeline to a branch. Whenever a PR into <code>main</code> gets a new commit, Azure runs that pipeline on the trial merge result; the PR can merge only when the pipeline is green. The settings (per the branch-policies page): Trigger (Automatic/Manual), Policy requirement (Required/Optional), <strong>Build expiration</strong> (when a green result goes stale: "Immediately when main is updated", "After n hours", or "Never"), Display name, Path filter (run only when the PR touches that path).</p>
<p><strong>Setting "Immediately" in the UI:</strong> <em>Repos → Branches → ⋯ next to <code>main</code> → Branch policies → click the build validation row → Build expiration box → choose "Immediately when main is updated" → Save</em>. An everyday example: the build goes green at 9:00, and at 10:00 someone merges another PR into <code>main</code>; with "Immediately" your PR loses its green mark and must re-run on the new <code>main</code> (exactly scenario F in the simulation); with "After 12 hours" the green mark stays valid until 21:00 even though <code>main</code> changed; with "Never" it stays forever. The CLI command <code>az repos policy build create</code> only takes <code>--valid-duration</code> (minutes) and <code>--queue-on-source-update-only</code>; these do <strong>not</strong> map exactly onto the three UI choices "Immediately / After n hours / Never". So the lab below sets <code>720</code> (12 hours, close to "After 12 hours") and tells you to switch to "Immediately" in the UI to see scenario F's behaviour.</p>
<p>A point that confuses people coming from GitHub Actions: the Pipelines page for Azure Repos Git says that for an Azure Repos Git repo you <strong>cannot configure a PR trigger in the YAML file; you must use branch policies</strong>. So the pipeline file has no <code>pr:</code> block:</p>
<pre><code class="language-yaml"># Pipeline dùng cho build validation. Không có khối pr: — với Azure Repos Git, PR kích hoạt qua branch policy.
trigger: none
pool:
  vmImage: ubuntu-latest
steps:
  - checkout: self
  - task: NodeTool@0
    inputs:
      versionSpec: '22.x'
  - script: npm ci
    displayName: Cài phụ thuộc
  - script: npm run lint &amp;&amp; npm run typecheck &amp;&amp; npm test
    displayName: Lint, typecheck, test</code></pre>
<p>Run <code>node 04-doc-yaml.mjs</code> (reads the file with js-yaml to check the syntax; it does not run the pipeline):</p>
<div class="out">khoá cấp cao: trigger, pool, steps
trigger = none | có khối pr: ? false
số step: 4
 - checkout self
 - NodeTool@0
 - Cài phụ thuộc
 - Lint, typecheck, test</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>pr:</code> in the YAML and waiting.</strong> On GitHub Actions, <code>on: pull_request</code> in the workflow is enough. On Azure Repos Git, declaring it in YAML does not replace the policy: if you have not created Build validation on <code>main</code>, your PR runs no build and looks "unblocked". Check by opening a test PR and looking for a build line under Policies. A GitHub repo connected to Azure Pipelines is different — see <a href="/courses/azure-devops/learn?lessonSlug=azd-9-8-github-actions-azure">9.8</a>.</p></div>
<p>Full pipeline YAML (stages, jobs, templates) is in <a href="/courses/azure-devops/learn?lessonSlug=azd-9-2-yaml">9.2</a>; here you only need to know the pipeline plays the "checker" for the policy.</p>

<h3>Required reviewers by path</h3>
<p>The <strong>Automatically included reviewers</strong> policy adds people or a group to a PR when it touches a path matching a filter, for example <code>/infra/*</code> always needs the infrastructure owner. It can be Required (must approve to merge) or Optional (only invited). The command <code>az repos policy required-reviewer create</code> takes <code>--required-reviewer-ids</code> (email addresses separated by <code>;</code>), <code>--message</code> (the line shown in the activity feed) and <code>--path-filter</code>. Where the UI allows it, prefer a <strong>group</strong> over single people so someone on leave does not block the whole project; this CLI command takes emails, so the lab below uses a teammate's email.</p>
<p>Reviewer votes have these values (CLI of <code>az repos pr set-vote</code>): <code>approve</code>, <code>approve-with-suggestions</code>, <code>wait-for-author</code>, <code>reject</code>, and <code>reset</code> to withdraw a vote. The simulation above counts the first two as approvals.</p>

<h3>Linking work items: tracing from requirement to code</h3>
<p>The "Check for linked work items" policy, when Required, blocks a PR with no work item from Azure Boards (<a href="/courses/azure-devops/learn?lessonSlug=azd-8-1-boards">lesson 8.1</a>). Outsourcing clients often demand this so they know which requirement each line of code came from; the full traceability flow is in <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">lesson 8.3</a>. Three ways to link that you can verify:</p>
<ul>
<li>On the PR page, the <strong>Work items</strong> section, pick the item to attach.</li>
<li>When creating a PR from the CLI: <code>az repos pr create … --work-items 1</code> (IDs separated by spaces); <code>--transition-work-items</code> moves the item to its next state after the merge (for example Active → Resolved).</li>
<li>Type <code>#ID</code> in a commit message or PR description of an <strong>Azure Repos</strong> repo (see right below).</li>
<li>For a <strong>GitHub</strong> repo connected to Boards: write <code>AB#125</code> in a commit, PR description or issue (Microsoft's page states that writing it in a comment or a PR title does <em>not</em> create a link).</li>
</ul>
<p><strong>Does <code>#ID</code> link automatically?</strong> Yes for Azure Repos repos, according to two Microsoft Learn pages (read 10 Dec 2026): the "Azure Boards and Azure Repos integration" table on the <a href="https://learn.microsoft.com/en-us/azure/devops/cross-service/cross-service-overview" target="_blank" rel="noopener">cross-service overview</a> says "Commit mention linking: turn on to link commits to work items with <code>#WorkItemID</code> in commit messages", and the <a href="https://learn.microsoft.com/en-us/azure/devops/boards/backlogs/add-link" target="_blank" rel="noopener">Link work items to objects</a> page gives an example: commit with <code>#35 Catch null exception</code>, and after the push the system creates a Commit link to work item 35; for PRs, "in the description of your pull request, enter <code>#</code> to trigger the work item picker". Three conditions to know: (1) it is a <strong>repository option</strong> (commit mention linking), and Azure turns it off automatically when you <em>import</em> a repo from elsewhere; (2) the person linking needs permission to edit work items in that area path; (3) <code>Fixes #ID</code> (closing an item from a commit) is a separate option, and the pages I read state it for commits only, not for PR descriptions. The <code>AB#ID</code> syntax is for GitHub repos. The old page <code>repos/git/link-work-items-to-commits</code> returns 404, so do not rely on it. You should still verify once on your own project: commit with <code>#1</code>, push, open work item 1 and look for the commit under Development; if it is missing, check the repo settings (Project settings → Repositories → your repo → Settings) and your permissions.</p>
<p>Besides the Azure-side link, you can build a check <strong>on your own machine</strong> with Git's <code>commit-msg</code> hook: it catches exactly the <code>#number</code> form Azure Repos recognises. A hook is a script Git runs before recording a commit; a non-zero exit rejects the commit:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Móc commit-msg phía máy bạn: bắt buộc thông điệp có mã work item dạng #123
set -euo pipefail
msg_file="$1"
if ! grep -Eq '#[0-9]+' "$msg_file"; then
  echo "TỪ CHỐI: thông điệp commit chưa có mã work item (ví dụ: 'Thêm API đặt phòng #123')" &gt;&amp;2
  exit 1
fi</code></pre>
<p>Run it for real with <code>node 03-git-that.mjs</code> (real git, temporary repo, deleted afterwards):</p>
<div class="out">git commit -m "Thêm API đặt phòng" -&gt; mã thoát 1
  TỪ CHỐI: thông điệp commit chưa có mã work item (ví dụ: 'Thêm API đặt phòng #123')
git commit -m "Thêm API đặt phòng #123" -&gt; mã thoát 0
git commit -m "Sửa lỗi trùng giờ #124 #123" -&gt; mã thoát 0

git log --format="%h %s":
  &lt;sha&gt; Sửa lỗi trùng giờ #124 #123
  &lt;sha&gt; Thêm API đặt phòng #123

work item -&gt; commit (đối chiếu từ lịch sử):
  #123: 2 commit
  #124: 1 commit</div>
<div class="callout warn"><p>The hook lives in <code>.git/hooks</code> on <strong>your machine</strong> and anyone can skip it with <code>git commit --no-verify</code>. It is an early courtesy, not a policy. The real policy must live on the server (branch policy), because that is the place nobody can walk around.</p></div>

<h3>Lab on your organization: set the whole policy set from the command line</h3>
<p>You need the lab built in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (organization, project LabFlow, its repo with <code>azure-pipelines.yml</code> on <code>main</code>), plus <code>az extension add --name azure-devops</code>. First look at the real parameters with <code>--help</code> (run for real on the authoring machine, Azure CLI 2.93.0, help text only):</p>
<div class="out">Arguments
    --blocking                    [Required] : Whether the policy should be blocking or not.
                                               Allowed values: false, true.
    --branch                      [Required] : Branch on which this policy should be applied. For
                                               example: master.
    --build-definition-id         [Required] : Build Definition Id.
    --display-name                [Required] : Display name for this build policy to identify the
                                               policy. For example: 'Manual queue policy'.
    --enabled                     [Required] : Whether the policy is enabled or not.  Allowed
                                               values: false, true.
    --manual-queue-only           [Required] : Whether to allow only manual queue of builds.
                                               Allowed values: false, true.</div>
<div class="out">== az repos policy approver-count create
    --allow-downvotes        [Required] : Whether to allow downvotes or not.  Allowed values: false,
    --creator-vote-counts    [Required] : Whether the creator's vote counts or not.  Allowed values:
    --minimum-approver-count [Required] : Minimum number of approvers required. For example: 2.
    --reset-on-source-push   [Required] : Whether to reset source on push.  Allowed values: false,
== az repos pr create
    --auto-complete                  : Set the pull request to complete automatically when all
    --delete-source-branch           : Delete the source branch after the pull request has been
    --required-reviewers             : Additional users or groups to include as required reviewers
    --squash                         : Squash the commits in the source branch when merging into the
    --transition-work-items          : Transition any work items linked to the pull request into the
    --work-items                     : IDs of the work items to link to the new pull request. Space
== az repos pr set-vote
                             with-suggestions, reject, reset, wait-for-author.
== cờ bypass: có ở pr create và pr update không?
-- az repos pr create
    --bypass-policy                  : Bypass required policies (if any) and completes the pull
    --bypass-policy-reason           : Reason for bypassing the required policies.
-- az repos pr update
    --bypass-policy         : Bypass required policies (if any) and completes the pull request once
    --bypass-policy-reason  : Reason for bypassing the required policies.</div>
<p>Then run this script (file <code>lab-1-chinh-sach.sh</code>; change <code>TEN-TO-CHUC</code>; before step 6, push a <code>feature/dat-phong</code> branch with at least one commit and have work item 1). The script creates the <code>labflow-ci</code> pipeline if it does not exist yet. With a teammate, set <code>INFRA_REVIEWER</code> to their email. <strong>Studying alone</strong>, run it as <code>MIN_APPROVERS=1 CREATOR_VOTE=true ./lab-1-chinh-sach.sh</code>: with "2 approvals, creator does not count" you could never merge your own PRs, and lessons 8.3 and 8.4 need you to merge. That relaxed setting is for the lab only. Make sure you are signed in (<code>az devops login</code> asks for a PAT — Personal Access Token; type it when prompted, never paste it into the script):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab trên tổ chức Azure DevOps của BẠN (dựng ở azd-0-1-lab). Cần: az extension add --name azure-devops
set -euo pipefail
az devops configure --defaults organization=https://dev.azure.com/TEN-TO-CHUC project=LabFlow
REPO=labflow
REPO_ID=$(az repos show --repository "$REPO" --query id -o tsv)
# Pipeline labflow-ci: có rồi thì dùng lại, chưa có thì tạo từ azure-pipelines.yml đã đưa lên main ở bài 0.1
PIPE_ID=$(az pipelines list --name labflow-ci --query "[0].id" -o tsv)
if [ -z "$PIPE_ID" ]; then
  PIPE_ID=$(az pipelines create --name labflow-ci --repository "$REPO" --repository-type tfsgit --branch main &#92;
    --yml-path azure-pipelines.yml --skip-first-run --query id -o tsv)
fi
# Học MỘT MÌNH thì chạy: MIN_APPROVERS=1 CREATOR_VOTE=true ./lab-1-chinh-sach.sh  (không thì không gộp nổi PR của chính mình)
MIN_APPROVERS="&#36;{MIN_APPROVERS:-2}"
CREATOR_VOTE="&#36;{CREATOR_VOTE:-false}"
INFRA_REVIEWER="&#36;{INFRA_REVIEWER:-}"   # email đồng đội; để trống thì bỏ qua bước 5

# 1. tối thiểu 2 người duyệt, phiếu của người tạo PR không tính, commit mới xoá phiếu cũ
az repos policy approver-count create --repository-id "$REPO_ID" --branch main &#92;
  --blocking true --enabled true --minimum-approver-count "$MIN_APPROVERS" &#92;
  --creator-vote-counts "$CREATOR_VOTE" --allow-downvotes false --reset-on-source-push true

# 2. bắt buộc liên kết work item, và giải quyết hết bình luận
az repos policy work-item-linking create --repository-id "$REPO_ID" --branch main --blocking true --enabled true
az repos policy comment-required create --repository-id "$REPO_ID" --branch main --blocking true --enabled true

# 3. chỉ cho squash merge
az repos policy merge-strategy create --repository-id "$REPO_ID" --branch main --blocking true --enabled true &#92;
  --allow-squash true --allow-no-fast-forward false --allow-rebase false --allow-rebase-merge false

# 4. build validation: chạy pipeline labflow-ci cho mỗi PR vào main.
#    --valid-duration 720 (phút) = hết hạn sau 12 giờ ("After n hours"), CHỈ gần đúng; muốn "Immediately when main is updated"
#    thì đổi ô Build expiration trên giao diện (Branch policies → labflow-ci) rồi Save.
az repos policy build create --repository-id "$REPO_ID" --branch main --blocking true --enabled true &#92;
  --build-definition-id "$PIPE_ID" --display-name "labflow-ci" &#92;
  --manual-queue-only false --queue-on-source-update-only true --valid-duration 720

# 5. thư mục /infra/ cần một người cụ thể (phải là thành viên thật của tổ chức)
if [ -n "$INFRA_REVIEWER" ]; then
  az repos policy required-reviewer create --repository-id "$REPO_ID" --branch main --blocking true --enabled true &#92;
    --required-reviewer-ids "$INFRA_REVIEWER" --message "Thay đổi hạ tầng cần người phụ trách duyệt" &#92;
    --path-filter "/infra/*"
fi

# 6. mở một PR thử, gắn work item 1, tự hoàn tất khi đủ điều kiện
az repos pr create --repository "$REPO" --source-branch feature/dat-phong --target-branch main &#92;
  --title "Thêm API đặt phòng" --work-items 1 --squash true --delete-source-branch true --auto-complete true</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization) — on your machine you should see:</strong> each <code>create</code> command prints a JSON object describing the policy; under <em>Repos → Branches → Branch policies</em> of <code>main</code> you see all of them: minimum reviewers, work item, comments, merge type, build validation <code>labflow-ci</code>, required reviewer for <code>/infra/*</code>. The test PR shows a Policies section with the matching lines; if the PR touches <code>/infra/</code> you also see the required reviewer. <strong>Done when:</strong> your PR cannot be completed while one of the conditions is missing, and can be completed once all are met. <strong>About cost:</strong> the policies themselves are free, but <em>build validation runs a real pipeline</em>, so every PR (and every new commit pushed to it) uses build minutes on a Microsoft-hosted parallel job. According to the <a href="https://learn.microsoft.com/en-us/azure/devops/pipelines/licensing/concurrent-jobs" target="_blank" rel="noopener">Parallel jobs page</a> (updated 3 Dec 2026), the free tier for private projects is one job, up to 60 minutes per run and 1,800 minutes (30 hours) per month, and to receive the free grant you must link the organization to a valid Azure subscription (set up billing); new organizations may also have a cap on parallel jobs. In a new organization, check your quota in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> and <a href="/courses/azure-devops/learn?lessonSlug=azd-9-3-agent">lesson 9.3</a> before opening many test PRs. <strong>Lab step 4 is only an approximation:</strong> <code>--valid-duration 720</code> means expiry after 12 hours ("After n hours"), not "Immediately"; to see scenario F's behaviour, open the <code>labflow-ci</code> policy in the UI, change Build expiration to "Immediately when main is updated" and Save. Clean up with <code>az repos policy list --repository-id "$REPO_ID" --branch main</code> then <code>az repos policy delete --id &lt;ID&gt; --yes</code> for each one.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — policies are on, but you are the one bypassing them without knowing.</strong> The permissions <em>Bypass policies when completing pull requests</em> and <em>Bypass policies when pushing</em> (branch-policies page) let their holder skip every policy. If you own the project you may see everything "work" without realising it is only because of that permission. Test with an ordinary member account, and keep bypass for very few people, each use with a reason.</p>
<p><strong>A policy is only airtight if the permissions on the branch are tight too.</strong> Adjust the <em>Branch security</em> of <code>main</code> at the same time as the policy: remove <em>Force push</em> (rewriting history), do not grant <em>Bypass policies when pushing</em> / <em>when completing pull requests</em> to a broad group, and review who holds <em>Contribute</em> directly. Then test with an ordinary account: <code>git push origin main</code> must be rejected. If a direct push still gets through, your PR policy is only a nice road next to an open door. (I do not claim what each group gets by default; read the real permissions on your repo.)</p></div>

<h3>Comparing with GitHub</h3>
<p>If the client uses GitHub instead of Azure Repos, the mechanisms are close but not identical. The table is a map for quick reading; check the GitHub option names on your own repo because the interface changes over time.</p>
<table>
<thead><tr><th>Need</th><th>Azure Repos</th><th>GitHub</th></tr></thead>
<tbody>
<tr><td>Enough approvals</td><td>Minimum reviewers (with creator-vote and reset-on-new-commit options)</td><td>Required approvals in branch protection or a ruleset</td></tr>
<tr><td>Green pipeline before merge</td><td>Build validation (a branch policy, declared outside the YAML)</td><td>Required status checks (workflow jobs)</td></tr>
<tr><td>Owner per folder</td><td>Automatically included reviewers + path filter</td><td>CODEOWNERS file + "require review from code owners"</td></tr>
<tr><td>Must have a work item</td><td>Check for linked work items (built in)</td><td>No equivalent option in this lesson; use <code>AB#</code> + the Boards integration, or a custom check</td></tr>
<tr><td>No dangling comments</td><td>Check for comment resolution</td><td>An option to require conversation resolution (verify on your repo)</td></tr>
<tr><td>Limit merge types</td><td>Limit merge types (per branch)</td><td>Choose allowed merge methods in repository settings</td></tr>
</tbody></table>
<p>The biggest difference: Azure Repos separates the <em>policy</em> (on the branch) from the <em>pipeline</em> (a YAML file); GitHub ties a check to a job name. When the client uses GitHub but deploys to Azure, see <a href="/courses/azure-devops/learn?lessonSlug=azd-9-8-github-actions-azure">9.8</a>.</p>

<h3>What if…?</h3>
<ul>
<li><strong>The policy should cover many branches?</strong> The CLI has <code>--branch-match-type</code> (<code>exact</code> or <code>prefix</code>): <code>prefix</code> applies to every branch matching the prefix, for example <code>release/</code>.</li>
<li><strong>The build was green yesterday and <code>main</code> changed today?</strong> It depends on "Build expiration": "Immediately" makes the result stale and it must re-run (scenario F in the simulation); "After n hours" (the lab sets about 12 hours via <code>--valid-duration 720</code>) keeps the result valid for n hours; "Never" trusts the old result.</li>
<li><strong>A policy is Optional?</strong> It only warns; anyone can merge. Do not use Optional for something you really need to block.</li>
<li><strong>An emergency at midnight?</strong> Use bypass through the proper process (with a reason — the CLI has <code>--bypass-policy</code> and <code>--bypass-policy-reason</code>, on both <code>az repos pr create</code> and <code>az repos pr update</code>; real <code>--help</code> evidence in the Lab section, azure-devops extension 1.0.12), then add a review afterwards.</li>
</ul>

<h3>Incident corner: when main is a deploy button (cuongthai.com, 03 Jul 2026)</h3>
<p>According to cuongthai.com's own operations notes: on 03 Jul 2026 two deploy runs started automatically on a push to <code>main</code> and raced each other; the feed returned 500 errors because the database schema lagged behind the new image. On 06 Jul 2026 they raced again while recreating the backend container, and a container died as <code>Exited (137)</code>. The site owner's fix: remove deploy-on-push and deploy only with a script run by hand. The lesson for this topic: when <code>main</code> is a trigger, every write to it is a risk, so you need a gate (PR + policy) <em>before</em> the write and a deploy gate <em>after</em> it. <strong>Another public case — PHP, 28 Mar 2021:</strong> two malicious commits were pushed to the php-src repo under the names of two maintainers (Rasmus Lerdorf and Nikita Popov). According to <a href="https://news-web.php.net/php.internals/113838" target="_blank" rel="noopener">Nikita Popov's announcement on php.internals</a>, everything pointed to a compromise of the <code>git.php.net</code> server (not of one individual account); the PHP team retired git.php.net, made GitHub the canonical home, moved write access to GitHub organization membership with 2FA required, and allowed merging PRs from the web interface. The lesson matches this lesson: a "push straight in, nobody looks" path is the path an attacker (or a careless person) uses. Prevent it with exactly what this lesson teaches: close direct pushes to <code>main</code>, require PRs with at least one approver who is not the author, let build validation check the code, and keep bypass for very few people. A limit worth stating: Azure Repos policies cannot save you if your own git server is taken over; they stop process mistakes and ordinary accounts. "Merging your own change without review" in teams is covered in <a href="/courses/git/learn?lessonSlug=git-18-5-tu-merge-khong-review">18.5 — Accident: merging without review</a>.</p>

<h3>With cuongthai.com (one VPS + Compose + a script): when is it worth it?</h3>
<p>Today cuongthai.com runs with one person, GitHub Actions only lints and type-checks, and deploys go through <code>deploy-nha.sh</code>. With one person, "2 approvals" just locks yourself out; the reasonable gate is green CI plus a deploy script that refuses when conditions are not met. The mechanisms in this lesson become worth it when: (1) two or more people write to the same branch; (2) the client demands traceability from requirement → code → release, or an audit; (3) someone owns a part (infrastructure, security) and you want the server to enforce it instead of reminding by mouth.</p>

<h3>How it is done at a company</h3>
<ul>
<li>Policies sit on <code>main</code> and <code>release/*</code>; nobody pushes directly. Bypass is limited to a few people.</li>
<li>Build validation calls one shared pipeline template (see <a href="/courses/azure-devops/learn?lessonSlug=azd-9-2-yaml">9.2</a>) so every repo in the project is checked to the same standard.</li>
<li>Required reviewers are <strong>groups</strong> per folder (infrastructure, security), not individuals.</li>
<li>Every PR carries a work item; in a sprint review the client can trace from item to PR.</li>
<li>Interns usually can create branches and open PRs but cannot edit policies or bypass. Week-one job: open a small PR, understand why it is blocked, fix it and push again.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1. (Intern/fresher) What are branch policies for?</strong> Sample: so every change to the main branch goes through a PR with enough approvals, a green build and a work item; the server enforces it instead of reminders. Follow-up: "why not just tell the team not to push directly?" — everyone forgets or rushes sometimes; rules must be enforced by a machine. Common mistake: answering "to protect the code" without naming a single concrete policy.</p>
<p><strong>2. (Fresher) A PR is blocked even with 2 approvals. What do you check?</strong> Sample: did a new commit clear votes (reset on push), is there a wait/reject vote, has the build expired, are comments still open, is a required reviewer missing, was the author's own vote counted by mistake. Follow-up: "build green but still red?" — build expiration when the target branch has changed. Mistake: only saying "call an admin to bypass".</p>
<p><strong>3. (1–2 years) How does build validation differ from a YAML trigger on Azure Repos?</strong> Sample: with Azure Repos Git the PR trigger is not declared in YAML but through a branch policy; GitHub declares <code>on: pull_request</code> and sets a required check. Follow-up: "why split them?" — the policy is branch/admin configuration, so whoever edits the YAML cannot remove the gate. Mistake: saying the two places are identical.</p>
<p><strong>4. (3+ years) Design policies for a multi-team monorepo.</strong> Sample: per-branch policies (<code>main</code>, <code>release/*</code> with <code>prefix</code>), build validation with a path filter to avoid pointless builds, required reviewers as groups per folder, squash for a tidy history, mandatory work items, logged bypass rights. Follow-up: "how do you measure whether policies slow the team down?" — time from PR open to merge, share of red builds caused by infrastructure. Mistake: making every policy Required and then watching the team bypass.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Re-run <code>node 02-mo-phong-chinh-sach.mjs</code>, then edit <code>chinh-sach-main.json</code>: set <code>"creatorVoteCounts": true</code> and run again. Which scenario changes result?</li>
<li>Add a scenario G to <code>kich-ban-pr.json</code> that fails only on unresolved comments; predict the printed line before running.</li>
<li>Run <code>node 03-git-that.mjs</code>; edit <code>commit-msg</code> so it also accepts the <code>AB#123</code> form, and try again.</li>
<li>If you have an Azure DevOps organization: run <code>lab-1-chinh-sach.sh</code> and open a test PR; name the policy that blocks it.</li>
</ol><p><strong>Done when:</strong> you can explain why scenarios B and C are blocked, <code>03-git-that.mjs</code> prints <code>mã thoát 1</code> for the commit without a work item code, and (if you did step 4) the test PR is blocked while a condition is missing and merges once all are met.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Branch policy</span><span class="v">A set of rules the server forces on every PR into a branch.</span></div>
<div class="kv"><span class="k">Pull request</span><span class="v">A request to merge your branch into the target branch after others review it.</span></div>
<div class="kv"><span class="k">Build validation</span><span class="v">A policy that runs a pipeline for the PR; green is needed to merge.</span></div>
<div class="kv"><span class="k">Required reviewer</span><span class="v">A person or group who must approve when a PR touches certain paths.</span></div>
<div class="kv"><span class="k">Linked work item</span><span class="v">A Boards item attached to the PR to trace the requirement.</span></div>
<div class="kv"><span class="k">Auto-complete</span><span class="v">The PR merges itself the moment all required policies pass.</span></div>
<div class="kv"><span class="k">Bypass</span><span class="v">A special permission to merge even when policies have not passed.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A branch policy is a server-enforced rule on <code>main</code>; spoken reminders cannot replace it.</li>
<li>Azure Repos has seven kinds of policy, each Required (blocks) or Optional (warns).</li>
<li>Build validation is configured in the policy, not in a <code>pr:</code> block of the YAML, for Azure Repos Git.</li>
<li>The creator's vote may not count, a new commit may clear old votes, and a build may expire.</li>
<li>Linking a work item to the PR is the basis of traceability; a hook on your own machine is only an early check.</li>
<li>GitHub does the equivalent with branch protection/rulesets, required checks and CODEOWNERS.</li>
</ul>
<p>📌 Read the originals:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/repos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Repos — Microsoft documentation</span><span class="lc-sub">The Git section: branch policies, pull requests, permissions and repo settings.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines — Microsoft documentation</span><span class="lc-sub">Pipeline YAML and how a repo triggers a pipeline.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — command reference</span><span class="lc-sub">Look up the <code>az repos</code> group after adding the azure-devops extension.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2 · Azure Repos</span>
<h2>Không ai ghi thẳng vào main: branch policy, pull request và người review bắt buộc</h2>
<p class="lead">Ở dự án outsourcing, mã trên nhánh <code>main</code> là thứ khách hàng nghiệm thu, nên không ai được "đẩy thẳng" vào đó. Bài này dạy <strong>Azure Repos</strong> (kho Git của Azure DevOps) bảo vệ <code>main</code> bằng <strong>branch policy</strong> (chính sách nhánh): đủ người duyệt, build xanh, có work item, hết bình luận treo. Học xong bạn đặt được các chính sách này bằng dòng lệnh, đọc được vì sao một pull request bị chặn, và đối chiếu được với GitHub.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-8-2-repos/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-8-2-repos/</code> rồi gõ.</p></div>

<h3>Tuần đầu thực tập: pull request đầu tiên bị chặn (tình huống giả định)</h3>
<p>Bạn là intern DevOps, sửa một dòng cấu hình, mở <strong>pull request</strong> (PR — đề nghị gộp nhánh của bạn vào nhánh chính để người khác xem trước). Nút <em>Complete</em> (hoàn tất) bị xám, bên dưới là bốn dòng đỏ: "needs 2 approvals", "build failed", "no linked work item", "2 comments unresolved". Nếu không hiểu từng dòng, bạn sẽ hỏi anh lead đúng lúc anh đang bận. Nếu hiểu, bạn tự xử lý trong mười phút. Bài này giải thích từng dòng đỏ đó từ đâu ra và vì sao đội nào cũng đặt.</p>

<h3>Liên tưởng: sổ cái chỉ ghi khi có chữ ký</h3>
<p>Hãy xem <code>main</code> như <strong>sổ cái</strong> của công ty. Nhân viên nháp vào giấy riêng (nhánh), rồi nộp "tờ trình" (PR). Trước khi kế toán trưởng ghi vào sổ cái, có quy định: cần hai chữ ký, bộ phận kiểm tra phải đóng dấu "đạt", tờ trình phải ghi số yêu cầu gốc, và mọi câu hỏi của người đọc phải được trả lời. <strong>Branch policy</strong> chính là cuốn quy định đó, nhưng do máy chủ thi hành nên không ai "quên" được.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">6.4 — Bảo vệ nhánh, CODEOWNERS &amp; kiểm tra bắt buộc</a> (khoá git) và <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">14.1 — Cổng chất lượng: check bắt buộc, ruleset và merge queue</a> (khoá github-actions): vì sao phải khoá <code>main</code> và đặt check bắt buộc ở GitHub. Cách mở một PR dễ review xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-3-2-pr-tot">3.2 — Mở PR dễ review</a>. Bài này không giảng lại ý tưởng đó; nó dạy cách Azure Repos làm cùng việc, và chỗ khác GitHub.</p></div>

<h3>Đường đi của một thay đổi tới main</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhánh + commit</span><span class="lz-d">Bạn làm trên nhánh riêng, ví dụ <code>feature/dat-phong</code>, gắn mã work item.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Mở pull request</span><span class="lz-d">Đích là <code>main</code>. Branch policy của <code>main</code> tự bật cho PR này.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Máy chủ kiểm</span><span class="lz-d">Chạy build validation, đếm phiếu duyệt, thêm người review bắt buộc, kiểm work item và bình luận.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Complete</span><span class="lz-d">Mọi policy "Required" xanh mới hoàn tất được. Có thể bật auto-complete để máy tự gộp khi đủ điều kiện.</span></div>
</div>
<p><strong>Auto-complete (tự hoàn tất) khác "bấm Complete" thế nào?</strong> Complete là bạn bấm gộp <em>ngay</em>, và chỉ bấm được khi mọi policy Required đã xanh. Auto-complete là bạn "đặt lệnh chờ" trước: PR vẫn mở, máy chủ theo dõi, và khi mọi policy Required đạt (đủ phiếu, build xanh, hết bình luận treo...) thì tự gộp theo tuỳ chọn bạn chọn lúc bật (squash, xoá nhánh nguồn). Trên CLI: <code>--auto-complete true</code> (mô tả trong <code>--help</code>: "complete automatically when all policies have passed and the source branch can be merged"). Policy Optional không chặn nó. Auto-complete không vượt được policy: nó chỉ <em>đợi</em> policy, nên PR thiếu người duyệt sẽ nằm đó cho tới khi có đủ. Ví dụ: bạn bật auto-complete lúc 17h khi build còn chạy; 17h20 build xanh và người duyệt thứ hai bấm Approve, PR tự gộp, bạn không cần ngồi canh. (Mô phỏng ở dưới <em>bỏ qua</em> auto-complete; mục này dựa trên <code>--help</code> và tài liệu CLI.)</p>

<h3>Bảy loại branch policy</h3>
<p>Theo trang tổng quan branch policy (đọc ngày 10/12/2026, trang cập nhật 07/05/2026), Azure Repos có bảy loại. Menu: <strong>Repos → Branches → More options (dấu ba chấm) cạnh nhánh → Branch policies</strong>. Để chỉnh policy bạn cần là Project Administrator hoặc có quyền "Edit policies" ở cấp repo.</p>
<table>
<thead><tr><th>Policy (tên giao diện)</th><th>Chặn cái gì</th><th>Tham số CLI tương ứng</th></tr></thead>
<tbody>
<tr><td>Require a minimum number of reviewers (số người duyệt tối thiểu)</td><td>PR chưa đủ phiếu duyệt</td><td><code>az repos policy approver-count create</code></td></tr>
<tr><td>Check for linked work items (kiểm có work item liên kết)</td><td>PR không gắn phiếu việc nào</td><td><code>az repos policy work-item-linking create</code></td></tr>
<tr><td>Check for comment resolution (kiểm bình luận đã giải quyết)</td><td>Còn bình luận chưa đóng</td><td><code>az repos policy comment-required create</code></td></tr>
<tr><td>Limit merge types (giới hạn kiểu gộp)</td><td>Kiểu gộp ngoài danh sách cho phép</td><td><code>az repos policy merge-strategy create</code></td></tr>
<tr><td>Build validation (kiểm bằng build)</td><td>PR mà pipeline chưa chạy xanh</td><td><code>az repos policy build create</code></td></tr>
<tr><td>Status checks (kiểm trạng thái từ dịch vụ ngoài)</td><td>Dịch vụ ngoài chưa báo "đạt"</td><td>(bài này không dạy CLI)</td></tr>
<tr><td>Automatically included reviewers (tự thêm người review)</td><td>Thiếu người được chỉ định cho một đường dẫn</td><td><code>az repos policy required-reviewer create</code></td></tr>
</tbody></table>
<p>Mỗi policy có chế độ <strong>Required</strong> (bắt buộc — chặn gộp, trên CLI là <code>--blocking true</code>) hoặc <strong>Optional</strong> (tuỳ chọn — chỉ cảnh báo). Merge type có bốn lựa chọn trên giao diện: Basic merge (no fast-forward), Squash merge, Rebase and fast-forward, Rebase with merge commit. Ba cách gộp chính đã học ở <a href="/courses/git/learn?lessonSlug=git-6-3-chien-luoc-merge">6.3 — Ba chiến lược merge</a>.</p>

<p>Bốn dòng đỏ của tuần đầu thực tập khớp với các policy như sau:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">"needs 2 approvals" → policy số người duyệt</div><div class="lz-nsub">Mời thêm người duyệt; nhớ phiếu của chính bạn không tính, commit mới xoá phiếu cũ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">"build failed" → build validation</div><div class="lz-nsub">Mở log pipeline, sửa lỗi thật (lint, typecheck, test), đẩy commit mới để build chạy lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">"no linked work item" → kiểm work item</div><div class="lz-nsub">Gắn phiếu Boards vào PR (mục Work items hoặc <code>--work-items</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">"comments unresolved" → kiểm bình luận</div><div class="lz-nsub">Trả lời từng bình luận rồi bấm Resolve; đừng đóng hàng loạt khi chưa sửa.</div></div></div>
</div>

<h3>Xem bộ quy tắc hoạt động: mô phỏng sáu PR</h3>
<p>Máy soạn không có tổ chức Azure DevOps, nên chương trình dưới đây là <strong>mô phỏng</strong>: nó đọc chính tệp chính sách của <code>main</code> (JSON) và sáu PR giả, rồi áp các quy tắc ở trang branch-policies. Nó giữ: đếm phiếu duyệt hợp lệ, phiếu của người tạo PR không tính, xoá phiếu khi có commit mới, wait/reject chặn khi không cho phép downvote, work item, bình luận, kiểu merge, build hết hạn, người review bắt buộc theo đường dẫn. Nó bỏ qua: quyền bypass, status check, auto-complete, chi tiết build thật. Tệp chính sách:</p>
<pre><code class="language-json">{
  "branch": "main",
  "minReviewers": { "count": 2, "creatorVoteCounts": false, "allowDownvotes": false, "resetOnSourcePush": true },
  "linkedWorkItems": { "blocking": true },
  "commentResolution": { "blocking": true },
  "mergeTypes": ["squash"],
  "buildValidation": { "name": "labflow-ci", "blocking": true, "expiration": "immediately" },
  "requiredReviewers": [
    { "path": "/infra/", "reviewers": ["infra-lead"], "blocking": true }
  ]
}</code></pre>
<p>Chạy <code>node 02-mo-phong-chinh-sach.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Azure DevOps thật) — quy tắc theo learn.microsoft.com/azure/devops/repos/git/branch-policies
BỎ QUA: quyền bypass, status check, auto-complete, chi tiết build thật.

A. PR đủ điều kiện
  KẾT QUẢ: được merge

B. Tự duyệt PR của mình
  KẾT QUẢ: CHẶN merge
   - cần 2 phiếu duyệt hợp lệ, mới có 1

C. Đẩy thêm commit sau khi đã được duyệt
  KẾT QUẢ: CHẶN merge
   - cần 2 phiếu duyệt hợp lệ, mới có 0 (2 phiếu bị xoá vì có commit mới)

D. Không work item, còn bình luận chưa giải quyết, merge kiểu khác
  KẾT QUẢ: CHẶN merge
   - chưa liên kết work item
   - 2 bình luận chưa giải quyết
   - kiểu merge rebase không nằm trong ["squash"]

E. Sửa thư mục /infra/ mà thiếu người review bắt buộc
  KẾT QUẢ: CHẶN merge
   - thiếu người review bắt buộc infra-lead cho /infra/

F. Có người chọn Wait for author, và main đã đổi sau lần build
  KẾT QUẢ: CHẶN merge
   - cần 2 phiếu duyệt hợp lệ, mới có 1
   - minh chọn wait-for-author
   - build labflow-ci hết hạn vì main đã đổi (m9 → m10)</div>
<p>Đọc kết quả: B cho thấy tự duyệt PR của mình không tính (<code>creatorVoteCounts: false</code>); C cho thấy commit đẩy thêm xoá hai phiếu cũ (<code>resetOnSourcePush</code>, trên CLI là <code>--reset-on-source-push</code>); F cho thấy một phiếu "Wait for author" chặn dù đã có phiếu duyệt, và build "hết hạn" khi <code>main</code> đã đổi.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt "2 người duyệt" cho kho chỉ có một người.</strong> Phiếu của người tạo PR không tính (khi tắt <code>--creator-vote-counts</code>), nên một mình bạn không bao giờ merge được PR của chính mình. Với đội một người, hoặc để Optional, hoặc mời thêm người, hoặc dùng quyền bypass có lý do. Đừng bật "cho phép tự duyệt" chỉ để thoát khoá: lúc đó chính sách chỉ còn là hình thức.</p></div>

<h3>Build validation: PR phải qua pipeline xanh</h3>
<p><strong>Build validation</strong> là policy nối một pipeline với nhánh. Mỗi khi PR vào <code>main</code> có commit mới, Azure chạy pipeline đó trên kết quả gộp thử; PR chỉ gộp được khi pipeline xanh. Các ô cấu hình (theo trang branch-policies): Trigger (Automatic/Manual), Policy requirement (Required/Optional), <strong>Build expiration</strong> (kết quả xanh hết hạn: "Immediately when main is updated", "After n hours", hoặc "Never"), Display name, Path filter (chỉ chạy khi PR đụng đường dẫn đó).</p>
<p><strong>Đặt "Immediately" trên giao diện:</strong> <em>Repos → Branches → ⋯ cạnh <code>main</code> → Branch policies → bấm vào dòng build validation → ô Build expiration → chọn "Immediately when main is updated" → Save</em>. Ví dụ đời thường: build xanh lúc 9h, 10h có người gộp PR khác vào <code>main</code>; với "Immediately", PR của bạn mất dấu xanh và phải chạy lại trên <code>main</code> mới (đúng như kịch bản F ở mô phỏng); với "After 12 hours" thì dấu xanh còn giá trị tới 21h dù <code>main</code> đã đổi; với "Never" thì còn mãi. Lệnh CLI <code>az repos policy build create</code> chỉ nhận <code>--valid-duration</code> (phút) và <code>--queue-on-source-update-only</code>; hai tham số này <strong>không</strong> ánh xạ chính xác sang ba lựa chọn "Immediately / After n hours / Never" trên giao diện. Vì thế lab bên dưới đặt <code>720</code> (12 giờ, gần với "After 12 hours") và dặn bạn chuyển sang "Immediately" trên giao diện để thấy hành vi như kịch bản F.</p>
<p>Điểm hay gây hiểu lầm cho người từ GitHub Actions đến: trang tài liệu Pipelines với Azure Repos Git ghi rằng với kho Azure Repos Git <strong>không cấu hình PR trigger trong tệp YAML được, phải dùng branch policy</strong>. Tệp pipeline vì thế không có khối <code>pr:</code>:</p>
<pre><code class="language-yaml"># Pipeline dùng cho build validation. Không có khối pr: — với Azure Repos Git, PR kích hoạt qua branch policy.
trigger: none
pool:
  vmImage: ubuntu-latest
steps:
  - checkout: self
  - task: NodeTool@0
    inputs:
      versionSpec: '22.x'
  - script: npm ci
    displayName: Cài phụ thuộc
  - script: npm run lint &amp;&amp; npm run typecheck &amp;&amp; npm test
    displayName: Lint, typecheck, test</code></pre>
<p>Chạy <code>node 04-doc-yaml.mjs</code> (đọc tệp bằng js-yaml, kiểm cú pháp, không chạy pipeline):</p>
<div class="out">khoá cấp cao: trigger, pool, steps
trigger = none | có khối pr: ? false
số step: 4
 - checkout self
 - NodeTool@0
 - Cài phụ thuộc
 - Lint, typecheck, test</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>pr:</code> trong YAML rồi chờ.</strong> Ở GitHub Actions, <code>on: pull_request</code> trong workflow là đủ. Ở Azure Repos Git, khai báo trong YAML không thay được policy: nếu chưa tạo Build validation trên <code>main</code>, PR của bạn sẽ không có build nào chạy và nhìn như "không bị chặn". Kiểm bằng cách mở PR thử và xem mục Policies có dòng build hay không. Kho GitHub nối với Azure Pipelines thì khác — xem <a href="/courses/azure-devops/learn?lessonSlug=azd-9-8-github-actions-azure">9.8</a>.</p></div>
<p>Cú pháp pipeline YAML đầy đủ (stage, job, template) học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-9-2-yaml">9.2</a>; ở đây chỉ cần biết pipeline đóng vai "người kiểm" cho policy.</p>

<h3>Người review bắt buộc theo đường dẫn</h3>
<p>Policy <strong>Automatically included reviewers</strong> tự thêm người hoặc nhóm vào PR khi PR đụng đường dẫn khớp bộ lọc, ví dụ <code>/infra/*</code> luôn cần người phụ trách hạ tầng. Có thể đặt Required (phải duyệt mới gộp) hoặc Optional (chỉ được mời). Lệnh <code>az repos policy required-reviewer create</code> nhận <code>--required-reviewer-ids</code> (địa chỉ email, cách nhau dấu <code>;</code>), <code>--message</code> (dòng hiện ở luồng hoạt động) và <code>--path-filter</code>. Bạn nên gán <strong>nhóm</strong> thay vì từng người khi giao diện cho phép, để người nghỉ phép không làm kẹt cả dự án; riêng lệnh CLI này nhận email nên lab bên dưới dùng email của một đồng đội.</p>
<p>Phiếu của người duyệt gồm bốn mức (giá trị CLI của <code>az repos pr set-vote</code>): <code>approve</code>, <code>approve-with-suggestions</code> (duyệt kèm gợi ý), <code>wait-for-author</code> (chờ tác giả sửa), <code>reject</code>, và <code>reset</code> để rút phiếu. Mô phỏng ở trên coi hai mức đầu là phiếu duyệt.</p>

<h3>Liên kết với work item: truy vết từ yêu cầu tới mã</h3>
<p>Policy "Check for linked work items" ở chế độ Required chặn PR không gắn phiếu việc từ Azure Boards (<a href="/courses/azure-devops/learn?lessonSlug=azd-8-1-boards">bài 8.1</a>). Khách hàng outsourcing hay đòi điều này để biết mỗi dòng mã sinh ra từ yêu cầu nào; luồng truy vết đầy đủ ở <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">bài 8.3</a>. Ba cách gắn mà bạn kiểm chứng được:</p>
<ul>
<li>Trên trang PR, mục <strong>Work items</strong>, chọn phiếu để gắn.</li>
<li>Lúc tạo PR bằng CLI: <code>az repos pr create … --work-items 1</code> (mã cách nhau bằng dấu cách); <code>--transition-work-items</code> đẩy phiếu sang trạng thái kế tiếp sau khi gộp (ví dụ Active → Resolved).</li>
<li>Gõ <code>#ID</code> trong thông điệp commit hoặc mô tả PR của kho <strong>Azure Repos</strong> (xem ngay dưới).</li>
<li>Với kho <strong>GitHub</strong> nối Boards: ghi <code>AB#125</code> trong commit, mô tả PR hoặc issue (trang Microsoft nêu rõ: ghi trong bình luận hoặc tiêu đề PR thì <em>không</em> tạo liên kết).</li>
</ul>
<p><strong><code>#ID</code> có tự liên kết không?</strong> Có, với kho Azure Repos, theo hai trang Microsoft Learn (đọc ngày 10/12/2026): bảng "Azure Boards and Azure Repos integration" ở <a href="https://learn.microsoft.com/en-us/azure/devops/cross-service/cross-service-overview" target="_blank" rel="noopener">trang tổng quan cross-service</a> ghi "Commit mention linking: turn on to link commits to work items with <code>#WorkItemID</code> in commit messages", và trang <a href="https://learn.microsoft.com/en-us/azure/devops/boards/backlogs/add-link" target="_blank" rel="noopener">Link work items to objects</a> cho ví dụ: commit với dòng <code>#35 Catch null exception</code>, sau khi push hệ thống tạo liên kết Commit tới work item 35; với PR thì "trong mô tả PR, gõ <code>#</code> để mở bộ chọn work item". Ba điều kiện cần biết: (1) đó là một <strong>tuỳ chọn của kho</strong> (commit mention linking), và Azure tự tắt nó khi bạn <em>import</em> kho từ nơi khác; (2) người liên kết cần quyền sửa work item ở area path đó; (3) <code>Fixes #ID</code> (đóng phiếu bằng commit) là tuỳ chọn riêng, và các trang tôi đọc chỉ nói điều này cho commit, không nói cho mô tả PR. Cú pháp <code>AB#ID</code> dành cho kho GitHub. Trang cũ <code>repos/git/link-work-items-to-commits</code> trả 404, đừng dựa vào nó. Bạn vẫn nên tự kiểm một lần trên project của mình: commit thử với <code>#1</code>, đẩy lên, mở phiếu 1 xem mục Development có commit không; nếu không, kiểm cài đặt kho (Project settings → Repositories → tên kho → Settings) và quyền của bạn.</p>
<p>Ngoài liên kết phía Azure, bạn dựng được chốt <strong>phía máy mình</strong> bằng hook <code>commit-msg</code> của Git: hook bắt đúng dạng <code>#số</code> mà Azure Repos nhận ra. Hook là script Git chạy trước khi ghi commit; nếu trả mã khác 0 thì commit bị từ chối:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Móc commit-msg phía máy bạn: bắt buộc thông điệp có mã work item dạng #123
set -euo pipefail
msg_file="$1"
if ! grep -Eq '#[0-9]+' "$msg_file"; then
  echo "TỪ CHỐI: thông điệp commit chưa có mã work item (ví dụ: 'Thêm API đặt phòng #123')" &gt;&amp;2
  exit 1
fi</code></pre>
<p>Chạy thật bằng <code>node 03-git-that.mjs</code> (git thật, kho tạm, tự xoá sau khi xong):</p>
<div class="out">git commit -m "Thêm API đặt phòng" -&gt; mã thoát 1
  TỪ CHỐI: thông điệp commit chưa có mã work item (ví dụ: 'Thêm API đặt phòng #123')
git commit -m "Thêm API đặt phòng #123" -&gt; mã thoát 0
git commit -m "Sửa lỗi trùng giờ #124 #123" -&gt; mã thoát 0

git log --format="%h %s":
  &lt;sha&gt; Sửa lỗi trùng giờ #124 #123
  &lt;sha&gt; Thêm API đặt phòng #123

work item -&gt; commit (đối chiếu từ lịch sử):
  #123: 2 commit
  #124: 1 commit</div>
<div class="callout warn"><p>Hook nằm trong <code>.git/hooks</code> của <strong>máy bạn</strong>, ai cũng gỡ được bằng <code>git commit --no-verify</code>. Nó chỉ là chốt sớm cho vui lòng người, không phải chính sách. Chính sách thật phải nằm trên máy chủ (branch policy), vì đó là nơi không ai vòng qua được.</p></div>

<h3>Lab trên tổ chức của bạn: đặt cả bộ policy bằng dòng lệnh</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (tổ chức, project LabFlow, kho của nó đã có <code>azure-pipelines.yml</code> trên <code>main</code>), cùng <code>az extension add --name azure-devops</code>. Trước tiên xem tham số thật bằng <code>--help</code> (chạy thật ở máy soạn, Azure CLI 2.93.0, chỉ đọc trợ giúp):</p>
<div class="out">Arguments
    --blocking                    [Required] : Whether the policy should be blocking or not.
                                               Allowed values: false, true.
    --branch                      [Required] : Branch on which this policy should be applied. For
                                               example: master.
    --build-definition-id         [Required] : Build Definition Id.
    --display-name                [Required] : Display name for this build policy to identify the
                                               policy. For example: 'Manual queue policy'.
    --enabled                     [Required] : Whether the policy is enabled or not.  Allowed
                                               values: false, true.
    --manual-queue-only           [Required] : Whether to allow only manual queue of builds.
                                               Allowed values: false, true.</div>
<div class="out">== az repos policy approver-count create
    --allow-downvotes        [Required] : Whether to allow downvotes or not.  Allowed values: false,
    --creator-vote-counts    [Required] : Whether the creator's vote counts or not.  Allowed values:
    --minimum-approver-count [Required] : Minimum number of approvers required. For example: 2.
    --reset-on-source-push   [Required] : Whether to reset source on push.  Allowed values: false,
== az repos pr create
    --auto-complete                  : Set the pull request to complete automatically when all
    --delete-source-branch           : Delete the source branch after the pull request has been
    --required-reviewers             : Additional users or groups to include as required reviewers
    --squash                         : Squash the commits in the source branch when merging into the
    --transition-work-items          : Transition any work items linked to the pull request into the
    --work-items                     : IDs of the work items to link to the new pull request. Space
== az repos pr set-vote
                             with-suggestions, reject, reset, wait-for-author.
== cờ bypass: có ở pr create và pr update không?
-- az repos pr create
    --bypass-policy                  : Bypass required policies (if any) and completes the pull
    --bypass-policy-reason           : Reason for bypassing the required policies.
-- az repos pr update
    --bypass-policy         : Bypass required policies (if any) and completes the pull request once
    --bypass-policy-reason  : Reason for bypassing the required policies.</div>
<p>Rồi chạy script sau (tệp <code>lab-1-chinh-sach.sh</code>; sửa <code>TEN-TO-CHUC</code>; trước bước 6, đẩy lên một nhánh <code>feature/dat-phong</code> có ít nhất một commit và có sẵn phiếu số 1). Script tự tạo pipeline <code>labflow-ci</code> nếu chưa có. Có đồng đội thì đặt <code>INFRA_REVIEWER</code> là email của họ. <strong>Học một mình</strong> thì chạy <code>MIN_APPROVERS=1 CREATOR_VOTE=true ./lab-1-chinh-sach.sh</code>: với "2 phiếu, phiếu người tạo không tính" bạn không bao giờ gộp được PR của mình, mà bài 8.3 và 8.4 đều cần gộp. Mức nới này chỉ dành cho lab. Nhớ đã đăng nhập (<code>az devops login</code> hỏi PAT — Personal Access Token, mã truy cập cá nhân; nhập khi được hỏi, không dán vào script):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab trên tổ chức Azure DevOps của BẠN (dựng ở azd-0-1-lab). Cần: az extension add --name azure-devops
set -euo pipefail
az devops configure --defaults organization=https://dev.azure.com/TEN-TO-CHUC project=LabFlow
REPO=labflow
REPO_ID=$(az repos show --repository "$REPO" --query id -o tsv)
# Pipeline labflow-ci: có rồi thì dùng lại, chưa có thì tạo từ azure-pipelines.yml đã đưa lên main ở bài 0.1
PIPE_ID=$(az pipelines list --name labflow-ci --query "[0].id" -o tsv)
if [ -z "$PIPE_ID" ]; then
  PIPE_ID=$(az pipelines create --name labflow-ci --repository "$REPO" --repository-type tfsgit --branch main &#92;
    --yml-path azure-pipelines.yml --skip-first-run --query id -o tsv)
fi
# Học MỘT MÌNH thì chạy: MIN_APPROVERS=1 CREATOR_VOTE=true ./lab-1-chinh-sach.sh  (không thì không gộp nổi PR của chính mình)
MIN_APPROVERS="&#36;{MIN_APPROVERS:-2}"
CREATOR_VOTE="&#36;{CREATOR_VOTE:-false}"
INFRA_REVIEWER="&#36;{INFRA_REVIEWER:-}"   # email đồng đội; để trống thì bỏ qua bước 5

# 1. tối thiểu 2 người duyệt, phiếu của người tạo PR không tính, commit mới xoá phiếu cũ
az repos policy approver-count create --repository-id "$REPO_ID" --branch main &#92;
  --blocking true --enabled true --minimum-approver-count "$MIN_APPROVERS" &#92;
  --creator-vote-counts "$CREATOR_VOTE" --allow-downvotes false --reset-on-source-push true

# 2. bắt buộc liên kết work item, và giải quyết hết bình luận
az repos policy work-item-linking create --repository-id "$REPO_ID" --branch main --blocking true --enabled true
az repos policy comment-required create --repository-id "$REPO_ID" --branch main --blocking true --enabled true

# 3. chỉ cho squash merge
az repos policy merge-strategy create --repository-id "$REPO_ID" --branch main --blocking true --enabled true &#92;
  --allow-squash true --allow-no-fast-forward false --allow-rebase false --allow-rebase-merge false

# 4. build validation: chạy pipeline labflow-ci cho mỗi PR vào main.
#    --valid-duration 720 (phút) = hết hạn sau 12 giờ ("After n hours"), CHỈ gần đúng; muốn "Immediately when main is updated"
#    thì đổi ô Build expiration trên giao diện (Branch policies → labflow-ci) rồi Save.
az repos policy build create --repository-id "$REPO_ID" --branch main --blocking true --enabled true &#92;
  --build-definition-id "$PIPE_ID" --display-name "labflow-ci" &#92;
  --manual-queue-only false --queue-on-source-update-only true --valid-duration 720

# 5. thư mục /infra/ cần một người cụ thể (phải là thành viên thật của tổ chức)
if [ -n "$INFRA_REVIEWER" ]; then
  az repos policy required-reviewer create --repository-id "$REPO_ID" --branch main --blocking true --enabled true &#92;
    --required-reviewer-ids "$INFRA_REVIEWER" --message "Thay đổi hạ tầng cần người phụ trách duyệt" &#92;
    --path-filter "/infra/*"
fi

# 6. mở một PR thử, gắn work item 1, tự hoàn tất khi đủ điều kiện
az repos pr create --repository "$REPO" --source-branch feature/dat-phong --target-branch main &#92;
  --title "Thêm API đặt phòng" --work-items 1 --squash true --delete-source-branch true --auto-complete true</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> mỗi lệnh <code>create</code> in ra một đối tượng JSON mô tả policy; trong <em>Repos → Branches → Branch policies</em> của <code>main</code> hiện đủ: số người duyệt tối thiểu, work item, bình luận, kiểu merge, build validation <code>labflow-ci</code>, người review bắt buộc cho <code>/infra/*</code>. PR thử hiện mục Policies với các dòng tương ứng; nếu PR đụng <code>/infra/</code> thì thấy thêm người review bắt buộc. <strong>Đạt khi:</strong> PR của bạn không Complete được khi thiếu một trong các điều kiện, và Complete được khi đủ. <strong>Về chi phí:</strong> bản thân policy không tính tiền, nhưng <em>build validation chạy pipeline thật</em>, nên mỗi PR (và mỗi commit mới đẩy lên PR) ăn phút build trên parallel job của Microsoft-hosted agent. Theo <a href="https://learn.microsoft.com/en-us/azure/devops/pipelines/licensing/concurrent-jobs" target="_blank" rel="noopener">trang Parallel jobs</a> (cập nhật 03/12/2026), gói miễn phí cho project private là một job, tối đa 60 phút mỗi lần chạy, 1.800 phút (30 giờ) mỗi tháng, và muốn nhận grant miễn phí bạn phải gắn tổ chức với một Azure subscription hợp lệ (thiết lập billing); tổ chức mới cũng có thể bị giới hạn số parallel job. Tổ chức mới hãy kiểm hạn mức ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> và <a href="/courses/azure-devops/learn?lessonSlug=azd-9-3-agent">bài 9.3</a> trước khi mở nhiều PR thử. <strong>Bước 4 của lab chỉ gần đúng:</strong> <code>--valid-duration 720</code> là hết hạn sau 12 giờ ("After n hours"), chưa phải "Immediately"; để thấy hành vi kịch bản F, mở policy <code>labflow-ci</code> trên giao diện, đổi Build expiration sang "Immediately when main is updated" rồi Save. Dọn bằng <code>az repos policy list --repository-id "$REPO_ID" --branch main</code> rồi <code>az repos policy delete --id &lt;ID&gt; --yes</code> cho từng policy.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — policy có hiệu lực nhưng bạn lại là người "bypass" mà không biết.</strong> Quyền <em>Bypass policies when completing pull requests</em> và <em>Bypass policies when pushing</em> (trang branch-policies) cho phép người được cấp vòng qua toàn bộ chính sách. Nếu bạn là chủ project, bạn có thể thấy mọi thứ "chạy được" mà không biết đó chỉ là nhờ quyền ấy. Kiểm bằng một tài khoản thành viên thường, và để quyền bypass cho rất ít người, mỗi lần dùng phải có lý do.</p>
<p><strong>Policy chỉ đủ kín khi quyền trên nhánh cũng chặt.</strong> Hãy chỉnh <em>Branch security</em> của <code>main</code> cùng lúc với policy: bỏ <em>Force push</em> (viết lại lịch sử), không cấp <em>Bypass policies when pushing</em> / <em>when completing pull requests</em> cho nhóm rộng, và xem lại ai đang có <em>Contribute</em> trực tiếp. Rồi thử bằng tài khoản thường: <code>git push origin main</code> phải bị từ chối. Nếu push thẳng vẫn lọt, policy PR của bạn chỉ là đường đẹp bên cạnh một cánh cửa mở. (Tôi không khẳng định mặc định của từng nhóm; hãy đọc quyền thật trên kho của bạn.)</p></div>

<h3>Đối chiếu GitHub</h3>
<p>Nếu khách của bạn dùng GitHub thay vì Azure Repos, các cơ chế gần giống nhưng không trùng khít. Bảng dưới là bản đồ để đọc nhanh; tên ô trên GitHub bạn nên tự kiểm trên kho của mình vì giao diện đổi theo thời gian.</p>
<table>
<thead><tr><th>Việc cần</th><th>Azure Repos</th><th>GitHub</th></tr></thead>
<tbody>
<tr><td>Đủ người duyệt</td><td>Minimum reviewers (có tuỳ chọn phiếu người tạo, reset khi có commit mới)</td><td>Required approvals trong branch protection hoặc ruleset</td></tr>
<tr><td>Pipeline xanh trước khi gộp</td><td>Build validation (policy gắn nhánh, khai ngoài YAML)</td><td>Required status checks (job của workflow)</td></tr>
<tr><td>Người phụ trách theo thư mục</td><td>Automatically included reviewers + path filter</td><td>Tệp CODEOWNERS + "require review from code owners"</td></tr>
<tr><td>Phải có phiếu việc</td><td>Check for linked work items (có sẵn)</td><td>Không có tuỳ chọn tương đương trong bài này; dùng <code>AB#</code> + tích hợp Boards, hoặc một check riêng</td></tr>
<tr><td>Hết bình luận treo</td><td>Check for comment resolution</td><td>Có tuỳ chọn yêu cầu giải quyết cuộc hội thoại (kiểm trên kho của bạn)</td></tr>
<tr><td>Giới hạn kiểu gộp</td><td>Limit merge types (theo nhánh)</td><td>Chọn kiểu gộp được phép ở cài đặt kho</td></tr>
</tbody></table>
<p>Khác biệt lớn nhất: Azure Repos tách <em>chính sách</em> (trên nhánh) khỏi <em>pipeline</em> (tệp YAML); GitHub gắn check vào tên job. Khi khách dùng GitHub nhưng deploy lên Azure, xem <a href="/courses/azure-devops/learn?lessonSlug=azd-9-8-github-actions-azure">9.8</a>.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Policy áp cho nhiều nhánh?</strong> CLI có <code>--branch-match-type</code> (<code>exact</code> hoặc <code>prefix</code>): <code>prefix</code> áp cho mọi nhánh khớp tiền tố, ví dụ <code>release/</code>.</li>
<li><strong>Build xanh hôm qua, hôm nay <code>main</code> đã đổi?</strong> Tuỳ "Build expiration": đặt "Immediately" thì kết quả hết hạn và phải chạy lại (như kịch bản F ở mô phỏng); đặt "After n hours" (lab đặt gần 12 giờ qua <code>--valid-duration 720</code>) thì kết quả còn giá trị tới hết n giờ; đặt "Never" thì tin kết quả cũ.</li>
<li><strong>Policy để Optional?</strong> Chỉ cảnh báo, ai cũng gộp được. Đừng dùng Optional cho thứ bạn thực sự cần chặn.</li>
<li><strong>Khẩn cấp lúc nửa đêm?</strong> Dùng quyền bypass đúng quy trình (ghi lý do — CLI có <code>--bypass-policy</code> và <code>--bypass-policy-reason</code>, cả ở <code>az repos pr create</code> lẫn <code>az repos pr update</code>; bằng chứng <code>--help</code> thật ở mục Lab, extension azure-devops 1.0.12), rồi bổ sung PR review sau.</li>
</ul>

<h3>Góc sự cố: khi main là nút bấm deploy (cuongthai.com, 03/07/2026)</h3>
<p>Theo tài liệu vận hành của chính cuongthai.com: ngày 03/07/2026 hai quy trình deploy tự chạy khi có push lên <code>main</code> và đua nhau; feed trả lỗi 500 vì schema CSDL đi sau ảnh mới. Ngày 06/07/2026 lại đua khi tạo lại container backend và có container chết <code>Exited (137)</code>. Cách sửa của chủ kênh: bỏ deploy-khi-push, chỉ deploy bằng một script chạy tay. Bài học liên quan bài này: <code>main</code> mà là điểm kích hoạt thì mỗi lần ghi vào đó là một lần rủi ro, nên cần cổng (PR + policy) <em>trước</em> khi ghi, và cổng deploy <em>sau</em> khi ghi. <strong>Một vụ công khai khác — PHP, 28/03/2021:</strong> hai commit độc hại được đẩy vào kho php-src dưới tên hai người duy trì (Rasmus Lerdorf và Nikita Popov). Theo <a href="https://news-web.php.net/php.internals/113838" target="_blank" rel="noopener">thông báo của Nikita Popov trên php.internals</a>, mọi dấu hiệu chỉ về việc máy chủ <code>git.php.net</code> bị xâm nhập (không phải một tài khoản riêng lẻ); đội PHP ngừng git.php.net, lấy GitHub làm nơi chính, cấp quyền ghi qua thành viên tổ chức GitHub bắt buộc 2FA, và cho phép gộp PR trên giao diện web. Bài học khớp bài này: đường "push thẳng, không ai xem" là đường kẻ xấu (hoặc người nhầm) dùng. Phòng bằng đúng thứ trong bài: đóng quyền push thẳng vào <code>main</code>, bắt PR với ít nhất một người duyệt không phải tác giả, build validation để máy kiểm, và giữ quyền bypass cho rất ít người. Giới hạn cần nói rõ: policy trên Azure Repos không cứu được trường hợp chính máy chủ git của bạn bị chiếm; nó chặn lỗi quy trình và tài khoản thường. Chuyện "tự merge không review" ở đội nhóm có ở <a href="/courses/git/learn?lessonSlug=git-18-5-tu-merge-khong-review">18.5 — Tai nạn: tự merge không review</a>.</p>

<h3>Với cuongthai.com (một VPS + Compose + script): khi nào mới đáng dùng?</h3>
<p>Hiện nay cuongthai.com chạy một người, GitHub Actions chỉ lint/typecheck, deploy bằng <code>deploy-nha.sh</code>. Với một người, "2 người duyệt" chỉ tự khoá mình; chốt hợp lý là CI xanh + script deploy từ chối khi chưa đủ điều kiện. Cơ chế của bài đáng dùng khi: (1) có từ hai người trở lên cùng ghi vào một nhánh; (2) khách hàng đòi truy vết yêu cầu → mã → bản phát hành, hoặc kiểm toán; (3) có người chịu trách nhiệm riêng cho một phần (hạ tầng, bảo mật) và bạn muốn máy chủ ép việc đó thay vì nhắc miệng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Policy đặt trên <code>main</code> và <code>release/*</code>; đội không có ai push thẳng. Quyền bypass chỉ cho vài người.</li>
<li>Build validation gọi chung một template pipeline (xem <a href="/courses/azure-devops/learn?lessonSlug=azd-9-2-yaml">9.2</a>), để mọi repo của dự án kiểm cùng một chuẩn.</li>
<li>Required reviewers gán <strong>nhóm</strong> theo thư mục (hạ tầng, bảo mật), không gán từng cá nhân.</li>
<li>Mỗi PR gắn work item; sprint review của khách có thể truy từ phiếu sang PR.</li>
<li>Intern thường có quyền đủ để tạo nhánh và mở PR, không đủ để sửa policy hay bypass. Việc tuần đầu: mở PR nhỏ, hiểu vì sao bị chặn, sửa và đẩy lại.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) Branch policy dùng để làm gì?</strong> Mẫu: để mọi thay đổi vào nhánh chính phải qua PR, đủ người duyệt, build xanh, có phiếu việc; máy chủ ép, không dựa vào lời nhắc. Đào sâu: "vì sao không chỉ dặn cả đội đừng push thẳng?" — vì ai cũng có lúc quên hoặc vội; quy tắc phải do máy thi hành. Lỗi hay gặp: trả lời "để bảo vệ code" mà không nêu được policy cụ thể nào.</p>
<p><strong>2. (Fresher) Một PR bị chặn dù đã có 2 approve. Bạn kiểm gì?</strong> Mẫu: xem commit mới có xoá phiếu không (reset on push), có phiếu wait/reject, build có hết hạn không, còn bình luận chưa đóng, có thiếu người review bắt buộc, có phiếu của chính tác giả bị tính nhầm. Đào sâu: "build xanh nhưng vẫn đỏ?" — build expiration khi nhánh đích đã đổi. Lỗi: chỉ nói "gọi admin bypass".</p>
<p><strong>3. (1–2 năm) Build validation khác trigger trong YAML thế nào ở Azure Repos?</strong> Mẫu: với Azure Repos Git, PR trigger không khai trong YAML mà qua branch policy; GitHub thì khai <code>on: pull_request</code> và đặt required check. Đào sâu: "vì sao tách?" — policy là cấu hình của nhánh/quản trị, nên người sửa YAML không tự gỡ được cổng. Lỗi: nói hai nơi giống hệt nhau.</p>
<p><strong>4. (3+ năm) Thiết kế chính sách cho một monorepo nhiều đội.</strong> Mẫu: policy theo nhánh (<code>main</code>, <code>release/*</code> với <code>prefix</code>), build validation có path filter để không build thừa, required reviewers theo nhóm theo thư mục, squash để lịch sử gọn, work item bắt buộc, quyền bypass ghi vết. Đào sâu: "đo xem policy có làm chậm đội không bằng gì?" — thời gian PR mở tới khi gộp, tỉ lệ build đỏ do hạ tầng. Lỗi: bật mọi policy Required rồi đội lách bằng bypass.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại <code>node 02-mo-phong-chinh-sach.mjs</code>, rồi sửa <code>chinh-sach-main.json</code>: đặt <code>"creatorVoteCounts": true</code> và chạy lại. Kịch bản nào đổi kết quả?</li>
<li>Thêm một kịch bản G trong <code>kich-ban-pr.json</code> chỉ lỗi ở bình luận chưa giải quyết; dự đoán dòng in ra trước khi chạy.</li>
<li>Chạy <code>node 03-git-that.mjs</code>; sửa <code>commit-msg</code> để chấp nhận thêm dạng <code>AB#123</code> và thử lại.</li>
<li>Nếu có tổ chức Azure DevOps: chạy <code>lab-1-chinh-sach.sh</code> và mở một PR thử, kể tên policy đang chặn.</li>
</ol><p><strong>Đạt khi:</strong> bạn giải thích được vì sao kịch bản B và C bị chặn, <code>03-git-that.mjs</code> in <code>mã thoát 1</code> cho commit thiếu mã work item, và (nếu làm bước 4) PR thử bị chặn khi thiếu điều kiện rồi gộp được khi đủ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Branch policy (chính sách nhánh)</span><span class="v">Bộ quy tắc máy chủ ép mọi PR vào một nhánh phải qua.</span></div>
<div class="kv"><span class="k">Pull request (đề nghị gộp)</span><span class="v">Yêu cầu gộp nhánh của bạn vào nhánh đích sau khi người khác xem.</span></div>
<div class="kv"><span class="k">Build validation (kiểm bằng build)</span><span class="v">Policy chạy một pipeline cho PR; xanh mới được gộp.</span></div>
<div class="kv"><span class="k">Required reviewer (người review bắt buộc)</span><span class="v">Người hoặc nhóm phải duyệt khi PR đụng đường dẫn nhất định.</span></div>
<div class="kv"><span class="k">Linked work item (phiếu việc liên kết)</span><span class="v">Phiếu Boards gắn với PR để truy vết yêu cầu.</span></div>
<div class="kv"><span class="k">Auto-complete (tự hoàn tất)</span><span class="v">PR tự gộp ngay khi mọi policy bắt buộc đạt.</span></div>
<div class="kv"><span class="k">Bypass (vòng qua policy)</span><span class="v">Quyền đặc biệt cho phép gộp dù policy chưa đạt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Branch policy là quy tắc do máy chủ ép trên <code>main</code>; lời dặn miệng không thay được.</li>
<li>Azure Repos có bảy loại policy, mỗi loại Required (chặn) hoặc Optional (cảnh báo).</li>
<li>Build validation cấu hình ở policy, không ở <code>pr:</code> trong YAML với Azure Repos Git.</li>
<li>Phiếu người tạo PR có thể không tính, commit mới có thể xoá phiếu cũ, build có thể hết hạn.</li>
<li>Gắn work item vào PR là nền của truy vết; hook phía máy bạn chỉ là chốt sớm.</li>
<li>Ở GitHub làm việc tương tự bằng branch protection/ruleset, required checks và CODEOWNERS.</li>
</ul>
<p>📌 Đọc thêm bản gốc:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/repos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Repos — tài liệu Microsoft</span><span class="lc-sub">Mục Git: branch policy, pull request, quyền và cài đặt kho.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines — tài liệu Microsoft</span><span class="lc-sub">Pipeline YAML và cách repo kích hoạt pipeline.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — tham chiếu lệnh</span><span class="lc-sub">Tra nhóm <code>az repos</code> sau khi thêm extension azure-devops.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.3 — From work item to production: the traceable flow clients ask for|||8.3 — Từ work item tới production: luồng truy vết khách hàng yêu cầu",
      slug: "azd-8-3-quy-trinh",
      type: "LESSON",
      isFreePreview: true,
      description: "Nối Boards, Repos và Pipelines thành chuỗi truy vết từ work item tới production, lấy bằng chứng kiểm toán và báo cáo sprint từ chính chuỗi đó.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.3 · Tracing from requirement to production</span>
<h2>A line of code in production must answer: who asked, who approved, which build, when</h2>
<p class="lead">Clients of an outsourcing company rarely ask only "is it done yet". They ask "which requirement is this change for, who approved it, and when did it reach production". This lesson joins three things you learned separately — Boards, Repos, Pipelines — into one traceability chain, shows where Azure DevOps links things for you and where you must be disciplined, and shows how to pull audit evidence and a sprint report out of that same chain.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-8-3-quy-trinh/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-8-3-quy-trinh/</code>. The program text is in Vietnamese.</p></div>

<h3>First week of an internship: the client asks a question at 4 p.m. (hypothetical)</h3>
<p>You are a DevOps intern in your first week on a client project. The PM messages: "The client's auditors ask: what changes were in the production build of 17 Nov? Which requirement was each one for? Who approved before it went to production? We need the answer this afternoon." If the team has only code and a deploy button, you dig through chat history and guess. If the team has wired the traceability chain, you open one page and read the answer. The difference is not the tool — it is that someone typed <code>#101</code> into commits and turned on the mandatory policy in the first week of the project.</p>

<h3>Analogy: a parcel receipt with a tracking number</h3>
<p>When you send a valuable parcel you get a <strong>tracking number</strong>. Every stop — sending depot, hub, courier — scans it and signs. If the parcel is lost, people follow the signatures backwards. The work item is the tracking number: every later stop (commit, pull request, build, deployment) carries it. Traceability is being able to follow <em>from production back to the requirement</em> and <em>from a requirement forward to where it runs</em> without relying on memory.</p>

<div class="callout ok"><p>Recap from the two previous lessons of this chapter — <a href="/courses/azure-devops/learn?lessonSlug=azd-8-1-boards">8.1 Azure Boards</a>: work items, backlog, sprint, WIQL queries, and typing the work item ID into commits. And <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2 Azure Repos</a>: branch policies, build validation, required reviewers, the "check for linked work items" policy. This lesson does <strong>not</strong> reteach them; it connects them to the pipeline and to reporting.</p></div>

<h3>Map: the traceability chain from work item to production</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Work item</span><span class="lz-d">A numbered requirement, e.g. 101 — the source of the "why".</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Branch + commit</span><span class="lz-d">Branch name and commit message carry <code>#101</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pull request</span><span class="lz-d">Linked to the item, through build validation and reviewers (8.2).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Build / run</span><span class="lz-d">The pipeline runs on that exact commit; the run page lists related items.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Environment</span><span class="lz-d">A deployment job records the commits and items that entered each environment.</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Production</span><span class="lz-d">Someone approves before entry; the history stays readable.</span></div>
</div>
<p>The chain is only as strong as its weakest link. Each link is created by something different, and some links are made by <em>people</em>, not machines:</p>

<table>
<thead><tr><th>Link</th><th>Who creates it</th><th>Condition for it to exist</th></tr></thead>
<tbody>
<tr><td>Item ↔ commit</td><td>You, by typing the ID in the commit message</td><td>Discipline + a commit-msg hook (8.2) or team convention</td></tr>
<tr><td>Item ↔ pull request</td><td>You when creating the PR (<code>--work-items</code>) or linking on the web</td><td>With "Check for linked work items" set to On, a PR without a link cannot merge</td></tr>
<tr><td>PR ↔ build</td><td>Branch policy build validation</td><td>Configured in 8.2</td></tr>
<tr><td>Build ↔ commit</td><td>The pipeline, automatically</td><td>The variable <code>Build.SourceVersion</code> is the commit ID (for Git)</td></tr>
<tr><td>Build ↔ item</td><td>Azure DevOps, inferred from linked commits</td><td>The build page has an <strong>Associated work items</strong> section (per Microsoft docs)</td></tr>
<tr><td>Environment ↔ commit/item</td><td>Azure DevOps, when a <em>deployment job</em> with <code>environment:</code> runs</td><td>The environment's <strong>Changes</strong> and <strong>Work items</strong> tabs</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking a pipeline automatically means traceability.</strong> The "item ↔ commit" link is entirely yours. A commit without an ID gives the build and the environment nothing to list for that commit. A machine cannot guess which requirement "chỉnh lại cấu hình cors" belongs to. How to avoid it: a mandatory linked-item policy on the PR (8.2) <em>and</em> the habit of typing the ID from the first commit.</p></div>

<h3>See the real commands: how the Azure CLI links items, PRs and runs</h3>
<p>The <code>azure-devops</code> extension of the Azure CLI has commands for these links. Below is real <code>--help</code> output of Azure CLI 2.93.0 with the azure-devops extension (help text only — no login, no account call):</p>
<pre><code class="language-bash">az repos pr work-item --help
az repos pr create --help
az pipelines runs tag add --help
az boards work-item relation --help</code></pre>
<p>Output (relevant lines, from the script <code>01-az-help.sh</code>):</p>
<div class="out">== az repos pr work-item (nhóm lệnh)
    az repos pr work-item : Manage work items associated with pull requests.
    add    : Link one or more work items to a pull request.
    list   : List linked work items for a pull request.
    remove : Unlink one or more work items from a pull request.
== az repos pr create: cờ liên quan work item
    --transition-work-items          : Transition any work items linked to the pull request into the
    --work-items                     : IDs of the work items to link to the new pull request. Space
== az pipelines runs tag add
    --run-id    [Required] : ID of the pipeline run.
    --tags      [Required] : Tag(s) to be added to the pipeline run. [Comma separated values].
== az pipelines runs list
    --branch             : Filter by builds for this branch.
    --pipeline-ids       : IDs (space separated) of definitions to list builds for. For multiple
    --query-order        : Order of pipeline runs.  Allowed values: FinishTimeAsc, FinishTimeDesc,
    --result             : Limit to builds with this result.  Allowed values: canceled, failed,
    --status             : Limit to builds with this status.  Allowed values: all, cancelling,
    --top                : Maximum number of builds to list.
== az boards work-item relation
    az boards work-item relation : Manage work item relations.
    add       : Add relation(s) to work item.
    list-type : List work item relations supported in the organization.
    remove    : Remove relation(s) from work item.
    show      : Get work item, fill relations with friendly name.</div>
<p>Three things to read: a PR has its own command group to <code>add</code>/<code>list</code>/<code>remove</code> items; <code>az repos pr create</code> has <code>--work-items</code> (link on creation) and <code>--transition-work-items</code> (move linked items to their next state when the PR completes); a pipeline run can be tagged with <code>az pipelines runs tag add</code>.</p>

<h3>Run it 1 — trace backwards from production to the item (a simulation you can see)</h3>
<p>The authoring machine has no Azure DevOps organization, so this is a <strong>simulation</strong>: a Node program reads <code>du-lieu.json</code> (fake LabFlow data: 5 items, 6 commits, 5 PRs, 2 production deployments) and does what you would do by hand on the environment page — for each deployment it lists the batch of commits and each commit's item — then applies a few <strong>self-made audit rules</strong> (not an Azure feature): a commit without an item, a PR merged by bypass, self-approval, a deploy approver who also wrote the code, an item Closed but not in production.</p>
<pre><code class="language-bash">node chay/azd-8-3-quy-trinh/02-truy-vet.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure DevOps thật) — dữ liệu giả trong du-lieu.json; quy tắc kiểm toán là quy tắc TỰ ĐẶT của bài, không phải tính năng có sẵn

Deploy run 201 (2026-11-10) tới labflow-production, duyệt bởi Hà (PO): 3 commit mới
  a1b2c01  PR 11  Linh  -&gt; #101 Đặt phòng lab theo khung giờ [Closed]
  a1b2c02  PR 11  Linh  -&gt; #101 Đặt phòng lab theo khung giờ [Closed]
  b3c4d03  PR 12  Minh  -&gt; #102 Huỷ đặt phòng trước 1 giờ [Closed]

Deploy run 207 (2026-11-17) tới labflow-production, duyệt bởi Cường: 2 commit mới
  c5d6e04  PR 13  Cường -&gt; #103 Đặt trùng giờ vẫn được chấp nhận [Closed]
  d7e8f05  PR 14  Cường -&gt; (KHÔNG có work item)

Phát hiện cần giải trình:
  1. commit d7e8f05 ("chỉnh lại cấu hình cors") không gắn work item
  2. PR 14 được merge bằng bypass, 0 người duyệt
  3. run 207: người duyệt deploy (Cường) cũng là tác giả commit trong lô
  4. work item #104 đã Closed nhưng chưa có commit nào lên production</div>
<p>Look at the four "Phát hiện" (findings) lines at the end. They are real auditor questions:</p>
<ol>
<li><strong>A commit without an item</strong> — a CORS (cross-origin resource sharing: letting another website call the API) config tweak reached production and nobody knows why. This "small" kind of change causes many incidents.</li>
<li><strong>A PR merged by bypass</strong> — policies skipped. Bypass can be legitimate (urgent incident) but needs a recorded reason; lesson 8.2 covered the <code>--bypass-policy-reason</code> flag.</li>
<li><strong>The deploy approver also wrote the code</strong> — the four-eyes principle (at least two people) has a hole. This is a rule your team sets itself; lesson 9.5 teaches configuring approvals on an environment so the approver is a separate group.</li>
<li><strong>Item #104 is Closed but not in production</strong> — "done" in Boards does not mean "running for users".</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Trap — equating "item Closed" with "released".</strong> Item state is changed by people (or by the PR-completion option that transitions linked items), not by the deployment. Item #104 in the example: the code is merged into main but not in production. A sprint report saying "4 of 5 items done" is about work, not about release. To know about release, look at the environment's Work items tab.</p></div>

<h3>Run it 2 — release notes from real git</h3>
<p>This part is <strong>real git</strong> (git 2.51.1 on the authoring machine): the program builds a temporary repository from the same 6 commits, tags <code>prod-201</code> and <code>prod-207</code> at the two production deployments, then runs <code>git log prod-201..prod-207</code> — "every commit reachable from tag 207 but not from tag 201" — and joins it with the items. That is the simplest way to get <em>release notes</em> (the list of changes in a release) with no extra tooling.</p>
<pre><code class="language-bash">node chay/azd-8-3-quy-trinh/03-git-ghi-chu-phat-hanh.mjs</code></pre>
<div class="out">Tag trong kho tạm: prod-201, prod-207

Ghi chú phát hành prod-201 -&gt; prod-207 (từ git log prod-201..prod-207):
  - #103 Đặt trùng giờ vẫn được chấp nhận (Bug)

Commit không có mã work item: 1
  ! chỉnh lại cấu hình cors</div>
<p>The second batch has two commits; one carries item #103, one has no ID and is listed separately at the bottom. This way "what was in the 17 Nov build" is answered with one command — provided you tagged <strong>exactly the commit that was deployed</strong>. In Azure Pipelines, a tag on the run (<code>##vso[build.addbuildtag]…</code>) and a Git tag are two different things; this lesson uses both in the next section.</p>

<h3>A pipeline that leaves a trail: deployment job and environment</h3>
<p>The key point: only a <strong>deployment job</strong> (a job of kind <code>deployment:</code>, unlike a plain <code>job:</code>) with <code>environment:</code> is written into the environment's history. A plain job running <code>kubectl apply</code> or <code>az webapp deploy</code> still deploys, but the environment knows nothing — its Changes and Work items tabs stay empty. The sample below has three stages: Build, Staging, Production.</p>
<pre><code class="language-yaml"># LabFlow: build một lần, đưa lên staging rồi production. Mỗi lần lên production để lại dấu vết trong environment.
trigger:
  branches:
    include:
      - main
pr: none

pool:
  vmImage: ubuntu-latest

stages:
  - stage: Build
    jobs:
      - job: BuildApp
        steps:
          - script: npm ci &amp;&amp; npm test
            displayName: Cài và kiểm thử
          - script: echo "##vso[build.addbuildtag]sha-$(Build.SourceVersion)"
            displayName: Gắn thẻ commit vào lần chạy
          - publish: $(System.DefaultWorkingDirectory)
            artifact: labflow-app

  - stage: Staging
    dependsOn: Build
    jobs:
      - deployment: DeployStaging
        environment: labflow-staging
        strategy:
          runOnce:
            deploy:
              steps:
                - script: echo "triển khai bản $(Build.BuildNumber) lên staging"

  - stage: Production
    dependsOn: Staging
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: DeployProd
        environment: labflow-production
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureWebApp@1
                  inputs:
                    azureSubscription: sc-labflow-prod
                    appType: webAppLinux
                    appName: labflow-web-prod
                    package: $(Pipeline.Workspace)/labflow-app</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization, no service connection <code>sc-labflow-prod</code>, no real App Service) — on your machine you should see:</strong> after creating environments <code>labflow-staging</code> and <code>labflow-production</code>, one run on main goes through all three stages; the Production stage waits if you added an approval on the <code>labflow-production</code> environment (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">9.5</a>); afterwards the environment page has Changes and Work items tabs listing the commits and items of that deployment. <strong>Done when</strong> both tabs are non-empty. You must check the task name <code>AzureWebApp@1</code> and its inputs against Microsoft's docs before using them (service connection in <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4</a>).</p></div>
<p>The syntax part really runs: js-yaml reads the exact file above and checks five things (the lesson's own rules, not an Azure linter):</p>
<div class="out">Khoá cấp cao: trigger, pr, pool, stages
stage Build: dependsOn=(không); job BuildApp
stage Staging: dependsOn=Build; deployment DeployStaging -&gt; environment labflow-staging
stage Production: dependsOn=Staging; deployment DeployProd -&gt; environment labflow-production

Kiểm tra (quy tắc tự đặt của bài):
  ĐẠT   Production dùng deployment job (để có lịch sử environment)
  ĐẠT   Production nhắm environment có tên
  ĐẠT   Production chạy sau Staging
  ĐẠT   Build gắn thẻ commit vào lần chạy
  ĐẠT   Pipeline không có khối pr: nhận PR (PR đi qua branch policy)</div>
<p>Two details in the YAML: the line <code>##vso[build.addbuildtag]sha-…</code> is a <em>logging command</em> (a log line the agent interprets — Microsoft's docs list <code>build.addbuildtag</code> and note that a tag cannot contain a colon), so we join <code>sha-</code> with the commit ID; and <code>pr: none</code>, because with Azure Repos Git a PR triggers a pipeline through a branch policy (said in 8.2), not through a <code>pr:</code> block.</p>
<div class="callout ok"><p>Environments have roles: Creator, Reader, User, Administrator. Microsoft's docs say Creator, Administrator and User — but not Reader — can manage approvals and checks. So "who may turn the production approval gate on or off" is a permission you assign on purpose to a small group.</p></div>

<h3>Audit evidence: which question, where to look, how long it is kept</h3>
<p>Auditors usually ask four groups of questions: <em>who requested</em>, <em>who approved</em>, <em>what ran</em>, <em>did anyone change the rules</em>. The table matches each with where to find evidence in Azure DevOps — only what Microsoft's docs (read 10 Dec 2026) state clearly:</p>
<table>
<thead><tr><th>Question</th><th>Evidence</th><th>Note</th></tr></thead>
<tbody>
<tr><td>Which requirement was this change for?</td><td>Item linked to PR/commit; Associated work items on the build page</td><td>Only if you linked it</td></tr>
<tr><td>Who approved the code?</td><td>The PR's vote history</td><td>The PR is the permanent record of the review (8.2)</td></tr>
<tr><td>What entered the environment?</td><td>The environment's Changes and Work items tabs; the Environments tab in run details</td><td>Per the docs: the tabs list commits and items that deployed</td></tr>
<tr><td>Who approved the production deploy?</td><td>The environment's approval (9.5)</td><td>The environments page points to the approvals page; check yourself where the history appears</td></tr>
<tr><td>Who changed branch policy / permissions?</td><td>The organization's audit log</td><td>Per the docs: examples include "Branch policy changes" and "Permissions changes"; only for organizations backed by Microsoft Entra; off by default; labelled public preview; kept <strong>90 days</strong>, export CSV/JSON or stream to a SIEM to keep longer</td></tr>
</tbody>
</table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 — Requirement</span><span class="lz-v">Item + links to PR/commit. Lost when: the ID was never typed.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 — Approval</span><span class="lz-v">PR votes and environment approvals. Lost when: bypass without a recorded reason.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 — Execution</span><span class="lz-v">Run history and the environment's Changes/Work items tabs. Lost when: the run is cleaned by retention.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 — Rule changes</span><span class="lz-v">The organization audit log. Lost when: older than 90 days and not exported.</span></div>
</div>
<p>Two <strong>retention</strong> facts that can make you lose evidence:</p>
<ul>
<li><strong>Run logs are deleted by retention policy.</strong> Per Microsoft's page: the policy retains only succeeded and partially succeeded runs; a run is deleted when it exceeds the configured days, is not marked for indefinite retention and is not retained by a release; policies are processed once per day. For multistage YAML pipelines you can configure it only in project settings, not per environment. To keep one run as evidence, <em>mark it to be retained indefinitely</em> or use a retention lease (a time-limited hold). The page gives no default number of days — open your project's settings to read the real value.</li>
<li><strong>Audit log: 90 days.</strong> If the contract requires longer, export or stream it elsewhere from the start — deleted data cannot be requested back.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the auditors will ask later; we'll fetch the evidence then."</strong> The audit log keeps only 90 days and run logs are cleaned by policy; neither default is under your control. Ask the PM in week one: how long, and where, does the contract require evidence to be kept? If the answer is longer than those limits, export/streaming belongs on the project setup checklist.</p></div>

<h3>Sprint report: taken from the same chain</h3>
<p>A burndown (chart of remaining work falling over the days) and velocity (points the team completes per sprint) are trustworthy only when the data beneath is right: items assigned to the right sprint, states changed at the right time. Per Microsoft's burndown configuration page: the chart supports counting items or summing Story Points, Effort, Remaining Work or another numeric field; the team must <em>schedule sprints and assign work to them</em>; if you burn down Remaining Work you must estimate tasks and update Remaining Work; capacity lines appear only when the team configured capacity. As for how velocity is computed: the velocity widget page could not be read when this lesson was written (404) — check Microsoft Learn rather than trusting a number in this lesson.</p>
<p>So you can <em>see</em> the arithmetic, the program below (a simulation on fake data — not an Azure DevOps chart) computes the ideal line (falling evenly from 80 hours to 0), the gap to actual, and velocity from history:</p>
<pre><code class="language-bash">node chay/azd-8-3-quy-trinh/04-bao-cao-sprint.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải biểu đồ của Azure DevOps) — dữ liệu giả; đường lý tưởng = giảm đều từ giờ ban đầu về 0 sau ngày cuối
Ngày  Thực tế  Lý tưởng  Chênh
T2         80        72    8.0
T3         78        64   14.0
T4         74        56   18.0
T5         70        48   22.0
T6         70        40   30.0
T2'        61        32   29.0
T3'        52        24   28.0
T4'        40        16   24.0
T5'        31         8   23.0
T6'        24         0   24.0

Sprint 4: cam kết 23 điểm, Closed 15 điểm (4/5 phiếu)
  Sprint 1: cam kết 16, xong 10
  Sprint 2: cam kết 18, xong 14
  Sprint 3: cam kết 18, xong 17
  Sprint 4: cam kết 23, xong 15
Velocity trung bình 3 sprint trước: 13.7 điểm
Phiếu chưa xong chuyển sang sprint sau: #105</div>
<p>How to read it: the gap column is always positive and grows to 30 hours at the end of week one — the team burns slower than plan, and the sprint ends with 15 of 23 points. That is the <em>story</em> for the sprint review: not "the team is weak" but "we committed 23 points while the previous three sprints averaged 13.7 completed". The 13.7 is computed from fake data; on a real project use your team's own history.</p>
<div class="callout ok"><p>Combine two reports and you have what clients want most: <strong>"which items did this sprint finish"</strong> (Boards) and <strong>"which items actually run in production"</strong> (the environment's Work items tab). The difference between the two lists is the "done but not released" work, like #104 above.</p></div>

<h3>A limit to know: the Deployment control on a work item</h3>
<p>The work item form on the web has a <strong>Development</strong> section (related branches, commits, PRs) and a <strong>Deployment</strong> section. According to the linking docs (the add-link page): the Deployment control requires a <em>Classic</em> release pipeline and does <strong>not</strong> support linking to release stages of a YAML pipeline. So with YAML, do not wait to see "deployed" on the item; look it up from the environment. The Development control exists only in the web portal, not in Visual Studio or other clients.</p>

<h3>Lab on your own organization: one change, the full circuit</h3>
<p>You need the lab from lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a> (account + Azure DevOps organization) and an Azure Repos repository with the pipeline from 8.2. Create an item, a branch carrying the item ID, a commit with <code>#ID</code>, a PR linked to the item, look at the runs, add a tag. The script (read it first, then run it part by part):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 8.3 — một thay đổi đi trọn vòng có dấu vết. Chạy từng đoạn, không chạy một mạch.
# Điều kiện: đã az login, đã az devops configure --defaults organization=... project=..., đang đứng trong kho LabFlow (Azure Repos).
set -euo pipefail

# 1) Tạo phiếu yêu cầu và lấy mã
ID=$(az boards work-item create --type "User Story" --title "Xem lịch phòng lab theo tuần" --query id -o tsv)
echo "Work item: $ID"

# 2) Nhánh + commit có mã phiếu
git switch -c "feature/&#36;{ID}-lich-tuan"
echo "// lịch tuần" &gt;&gt; README.md
git add README.md
git commit -m "Thêm mô tả lịch tuần #&#36;{ID}"
git push -u origin "feature/&#36;{ID}-lich-tuan"

# 3) PR gắn phiếu ngay lúc tạo
PR=$(az repos pr create --source-branch "feature/&#36;{ID}-lich-tuan" --target-branch main &#92;
  --title "Lịch tuần #&#36;{ID}" --work-items "$ID" --query pullRequestId -o tsv)
az repos pr work-item list --id "$PR" -o table

# 4) Sau khi PR được duyệt và gộp, pipeline chạy: xem các lần chạy gần nhất trên main
az pipelines runs list --branch refs/heads/main --top 3 --query-order FinishTimeDesc -o table

# 5) Gắn thẻ vào lần chạy (thay RUN bằng số thật ở bước 4)
# az pipelines runs tag add --run-id RUN --tags "release-note"

# 6) Xem phiếu và các liên kết của nó
az boards work-item relation show --id "$ID" -o json

# DỌN: lab này không tạo tài nguyên Azure tính tiền. Xoá phiếu thử:
# az boards work-item delete --id "$ID" --yes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization; the syntax was only checked with shellcheck and against the real <code>--help</code> above) — on your machine you should see:</strong> step 1 prints an item number; step 3 prints a table with that item in the PR's linked-items list; step 4 lists up to three recent runs of main; step 6 prints the item's JSON with a <code>relations</code> section pointing to the PR or commit. The <code>#ID</code> syntax in commits that creates links is under "Commit mention linking" in the cross-service docs — verify it once on your own organization (as advised in 8.2). <strong>Done when</strong> opening the item on the web shows a Development section listing the branch, commit and PR. <strong>Cleanup:</strong> this script creates no billable Azure resources; delete the test item with the <code>az boards work-item delete</code> command at the end. If you attached it to the App Service of lesson 4.3 and want everything gone, delete that resource group with <code>az group delete</code>.</p></div>

<h3>What if…?</h3>
<ul>
<li><strong>What if an urgent commit has to go without an item?</strong> Use bypass with a recorded reason, then create a follow-up item and link it in a later commit — leave a trail, never stay silent.</li>
<li><strong>What if one PR holds three items?</strong> Allowed, but when one item must be rolled back you must revert the whole PR. Small PRs with one item each are easier to trace.</li>
<li><strong>What if the client uses GitHub instead of Azure Repos?</strong> Boards can still link to GitHub with the <code>AB#ID</code> syntax (mentioned in 8.2) and YAML pipelines run from GitHub; see <a href="/courses/azure-devops/learn?lessonSlug=azd-9-8-github-actions-azure">9.8</a> for clients on GitHub Actions.</li>
<li><strong>What if you roll back?</strong> Redeploying the old build is also a run of the deployment job: the environment history records the old build coming back, so write the reason in the incident item. The rescue process is in <a href="/courses/incident-response">incident-response</a> (in preparation).</li>
</ul>

<h3>Incident corner: "what was actually released?" (cuongthai.com, 19–20 Aug 2026)</h3>
<p>While releasing the cuongthai.com desktop app, several work sessions pressed "release" at once. The recorded consequences: <strong>11 version bumps in 4.5 hours</strong>; some versions were bumped and <em>never</em> released while everyone thought they were done; one version was built twice, overlapping, for the same release. Note that GitHub Actions <code>concurrency:</code> only queues, it does not block duplicates. The fix: one release script that checks "no build is running" and "the version was never published", plus a second guard inside the workflow that blocks building over an already published version.</p>
<p><strong>Lesson for traceability:</strong> "the version number was bumped" is not evidence of "released". A good traceability chain gives one source of truth — the environment records <em>what actually went in</em> — instead of inferring from what someone remembers. (This is a cuongthai.com incident, not an Azure DevOps one.)</p>

<h3>With cuongthai.com (one VPS + Compose + a script): when is it worth it?</h3>
<p>Today cuongthai.com deploys with a hand-run script, builds images at home, and once fixed a traceability bug: the script pushed <code>HEAD</code> at push time instead of the commit that was deployed (23 Sep 2026, told in 8.1), so 26 undeployed commits reached GitHub — the fix was to pin the SHA at the start. For one person running everything that is enough: git log + tags + the deploy history in your head. The mechanism in this lesson becomes worthwhile when <strong>the person asking is not you</strong>: a client, an auditor, or a second teammate who must know "which build is running and why" without asking you. Until then, a <code>git tag</code> after each deploy is the cheapest first step; Azure Boards + environments is the next step when there are many people and a duty to prove it.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Mandatory convention:</strong> branch name and commit message carry the item ID; "Check for linked work items" set to On for main (8.2).</li>
<li><strong>A production environment with approval:</strong> a deployment job + an environment with approval; approvers are a group (PO, team lead), not the author.</li>
<li><strong>Periodic evidence:</strong> clients usually want a report per release or sprint; the team has ready WIQL queries and dashboards (8.4), plus scheduled audit-log export if the contract demands it.</li>
<li><strong>Interns</strong> are usually given Reader/Contributor at a small scope (one project, one resource group): you can read environment and run history but usually cannot change policy. Do not look for ways around it — ask someone with the rights.</li>
<li><strong>Work an intern can do in week one:</strong> write a script that finds "commits without an item" in a tag range, produce release notes for the next release, and tell the PM about items "Closed but not in production".</li>
</ul>

<h3>Interviewers will ask</h3>
<ol>
<li><strong>(Intern/fresher) How do you know which requirement a production commit belongs to?</strong> Sample: through the item ID in the commit/PR; Boards, Repos and Pipelines are joined by that ID; the environment lists the commits and items deployed. <em>Follow-up:</em> what if the commit has no ID? — there is no automatic link, so use a mandatory-item policy. <em>Common mistake:</em> saying "look at git history" — git does not know requirements.</li>
<li><strong>(Fresher) What is the difference between a plain job and a deployment job?</strong> Sample: a deployment job has <code>environment:</code> and a deployment strategy (such as <code>runOnce</code>) and writes history to the environment; a plain job does not. <em>Follow-up:</em> why does it matter for audit? — history and approvals attach to the environment. <em>Mistake:</em> thinking approvals attach to the pipeline.</li>
<li><strong>(1–2 years) The client wants evidence kept for a year. What do you do?</strong> Sample: the audit log keeps only 90 days, so export or stream it to long-term storage; run logs follow the project's retention, so mark release runs to be retained. <em>Follow-up:</em> are failed runs kept? — the policy retains succeeded and partially succeeded runs. <em>Mistake:</em> trusting the defaults.</li>
<li><strong>(3+ years) Design a flow that shows "nobody approves their own change" from commit to production.</strong> Sample: PR policy (reviewer count, creator's vote not counted), mandatory-item policy, a production environment with approval by another group, rights to edit policy and environments given to a small group, audit log exported on a schedule; then verify automatically with a batch report. <em>Follow-up:</em> what about bypass? — limit who can bypass, require a reason, review afterwards. <em>Mistake:</em> relying on verbal convention only.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/azd-8-3-quy-trinh/02-truy-vet.mjs</code> (if you have the lesson's <code>chay/</code> folder; otherwise do step 4 on your own repo) and read the four findings.</li>
<li>Open <code>du-lieu.json</code>, change the commit message of <code>d7e8f05</code> to include <code>#103</code>; run again and see which finding disappears.</li>
<li>Run <code>03-git-ghi-chu-phat-hanh.mjs</code>; change <code>deployments[1].sha</code> to <code>e9f0a06</code> and run again to see in which release notes item #104 appears.</li>
<li>On your own git repo (for example cuongthai.com): tag <code>prod-1</code> at the commit running on the VPS, then run <code>git log prod-1..HEAD --oneline</code>; count the undeployed commits.</li>
</ol><p><strong>Done when:</strong> you can explain why the "no work item" finding disappears in step 2, and you have one <code>git log</code> command that prints exactly the list of undeployed commits in step 4.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Traceability</span><span class="v">The ability to follow a production change back to its original requirement and the reverse.</span></div>
<div class="kv"><span class="k">Work item</span><span class="v">A numbered unit of work in Boards.</span></div>
<div class="kv"><span class="k">Deployment job</span><span class="v">A YAML job of kind <code>deployment:</code> that targets an environment and writes history into it.</span></div>
<div class="kv"><span class="k">Environment</span><span class="v">An object representing a deploy target (staging, production), with approvals, checks and history.</span></div>
<div class="kv"><span class="k">Retention policy</span><span class="v">The rule that deletes old runs; one run can be kept indefinitely.</span></div>
<div class="kv"><span class="k">Audit log</span><span class="v">A record of configuration/permission changes in the organization; kept 90 days.</span></div>
<div class="kv"><span class="k">Burndown</span><span class="v">Remaining work per day compared with an ideal line.</span></div>
<div class="kv"><span class="k">Velocity</span><span class="v">Points completed per sprint, used to commit to the next sprint.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Traceability is the chain item → commit → PR → build → environment → production; you create the item↔commit link, Azure DevOps joins the rest.</li>
<li>Only a deployment job with <code>environment:</code> writes history (commits, items) into the environment.</li>
<li>"Item Closed" does not mean "released"; cross-check with the environment's Work items tab.</li>
<li>Evidence expires: audit log 90 days, run logs per retention — set up export/retention at the start of the project.</li>
<li>A sprint report is right only if items sit in the right sprint and states are updated; the Deployment control on a work item does not support YAML.</li>
</ul>
<p>📌 Further reading:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines — documentation</span><span class="lc-sub">Environments, deployment jobs, retention and predefined variables (Build.SourceVersion…).</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Azure Boards — documentation</span><span class="lc-sub">Linking items, burndown, velocity and dashboards.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/repos/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Azure Repos — documentation</span><span class="lc-sub">Branch policies, PRs and the option to complete linked items.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — reference</span><span class="lc-sub">Look up syntax for az repos, az pipelines, az boards (azure-devops extension).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.3 · Truy vết từ yêu cầu tới production</span>
<h2>Một dòng mã lên production phải trả lời được: ai yêu cầu, ai duyệt, bản nào, lúc nào</h2>
<p class="lead">Khách hàng của công ty outsourcing hiếm khi chỉ hỏi "xong chưa". Họ hỏi "thay đổi này do yêu cầu nào, ai duyệt, đã lên production lúc nào". Bài này nối ba thứ bạn đã học riêng — Boards, Repos, Pipelines — thành một chuỗi truy vết, chỉ ra chỗ nào Azure DevOps tự nối, chỗ nào bạn phải kỷ luật, và cách lấy bằng chứng cùng báo cáo sprint từ chính chuỗi đó.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-8-3-quy-trinh/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-8-3-quy-trinh/</code> rồi gõ.</p></div>

<h3>Tuần đầu thực tập: khách hỏi một câu lúc 16 giờ (tình huống giả định)</h3>
<p>Bạn là intern DevOps, tuần đầu ở dự án của một khách hàng. Anh PM nhắn: "Bên kiểm toán của khách hỏi: bản chạy trên production hôm 17/11 gồm những thay đổi nào? Mỗi thay đổi do yêu cầu nào? Ai duyệt trước khi lên production? Chiều nay cần trả lời." Nếu đội chỉ có mã và một nút deploy, bạn sẽ lục lịch sử chat và đoán. Nếu đội đã nối chuỗi truy vết, bạn mở một trang và đọc ra. Khác biệt giữa hai đội không nằm ở công cụ — nằm ở việc ai đó đã gõ <code>#101</code> vào commit và bật policy bắt buộc từ tuần đầu của dự án.</p>

<h3>Liên tưởng: biên nhận chuyển phát có mã vận đơn</h3>
<p>Gửi một kiện hàng giá trị, bạn nhận <strong>mã vận đơn</strong> (tracking number, số theo dõi). Mỗi trạm — kho gửi, kho trung chuyển, người giao — quét mã và ký tên. Khi mất hàng, người ta lần ngược từng chữ ký. Work item (phiếu công việc) chính là mã vận đơn: mỗi trạm sau (commit, pull request, build, deployment) mang theo mã đó. Truy vết là khả năng lần ngược <em>từ production về phiếu yêu cầu</em> và lần xuôi <em>từ phiếu tới nơi nó đang chạy</em> mà không cần nhớ.</p>

<div class="callout ok"><p>Nhắc lại từ hai bài trước trong chương — <a href="/courses/azure-devops/learn?lessonSlug=azd-8-1-boards">8.1 Azure Boards</a>: work item, backlog, sprint, truy vấn WIQL, và việc gõ mã phiếu vào commit. Và <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2 Azure Repos</a>: branch policy, build validation, required reviewers, policy "kiểm tra phiếu đã liên kết". Bài này <strong>không</strong> dạy lại chúng; nó nối chúng với pipeline và với báo cáo.</p></div>

<h3>Bản đồ: chuỗi truy vết từ phiếu tới production</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Work item</span><span class="lz-d">Phiếu yêu cầu có mã, ví dụ 101 — nguồn của chữ "vì sao".</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhánh + commit</span><span class="lz-d">Tên nhánh và thông điệp commit mang <code>#101</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Pull request</span><span class="lz-d">Gắn phiếu, qua build validation và người duyệt (8.2).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Build / run</span><span class="lz-d">Pipeline chạy trên đúng commit; trang run liệt kê phiếu liên quan.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Environment</span><span class="lz-d">Deployment job ghi lại commit và phiếu đã vào từng môi trường.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Production</span><span class="lz-d">Có người duyệt trước khi vào; lịch sử còn để đọc lại.</span></div>
</div>
<p>Chuỗi chỉ mạnh bằng mắt xích yếu nhất. Mỗi mắt xích do một thứ khác tạo ra, và có mắt xích do <em>con người</em> chứ không do máy:</p>

<table>
<thead><tr><th>Mối nối</th><th>Ai tạo ra</th><th>Điều kiện để nó có</th></tr></thead>
<tbody>
<tr><td>Phiếu ↔ commit</td><td>Bạn, bằng cách gõ mã vào thông điệp commit</td><td>Kỷ luật + móc commit-msg (8.2) hoặc quy ước đội</td></tr>
<tr><td>Phiếu ↔ pull request</td><td>Bạn lúc tạo PR (<code>--work-items</code>) hoặc gắn trên web</td><td>Policy "Check for linked work items" bật On thì PR không gộp được nếu thiếu</td></tr>
<tr><td>PR ↔ build</td><td>Branch policy build validation</td><td>Đã cấu hình ở 8.2</td></tr>
<tr><td>Build ↔ commit</td><td>Pipeline, tự động</td><td>Biến <code>Build.SourceVersion</code> là mã commit (với Git)</td></tr>
<tr><td>Build ↔ phiếu</td><td>Azure DevOps, suy ra từ commit đã liên kết</td><td>Trang build có mục <strong>Associated work items</strong> (theo tài liệu Microsoft)</td></tr>
<tr><td>Môi trường ↔ commit/phiếu</td><td>Azure DevOps, khi chạy <em>deployment job</em> có <code>environment:</code></td><td>Tab <strong>Changes</strong> và <strong>Work items</strong> của environment</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng cứ có pipeline thì có truy vết.</strong> Dòng "phiếu ↔ commit" hoàn toàn do bạn. Commit không có mã thì build và environment không có gì để liệt kê cho commit đó. Máy không đoán được "chỉnh lại cấu hình cors" thuộc yêu cầu nào. Cách tránh: policy bắt buộc liên kết phiếu ở PR (8.2) <em>và</em> thói quen gõ mã ngay từ commit đầu.</p></div>

<h3>Xem lệnh thật: Azure CLI nối phiếu, PR và run như thế nào</h3>
<p>Phần mở rộng <code>azure-devops</code> của Azure CLI có sẵn các lệnh cho mắt xích này. Dưới đây là đầu ra <code>--help</code> thật của Azure CLI 2.93.0 với extension azure-devops (chỉ in trợ giúp, không đăng nhập, không gọi tài khoản nào):</p>
<pre><code class="language-bash">az repos pr work-item --help
az repos pr create --help
az pipelines runs tag add --help
az boards work-item relation --help</code></pre>
<p>Đầu ra (trích các dòng liên quan, chạy script <code>01-az-help.sh</code>):</p>
<div class="out">== az repos pr work-item (nhóm lệnh)
    az repos pr work-item : Manage work items associated with pull requests.
    add    : Link one or more work items to a pull request.
    list   : List linked work items for a pull request.
    remove : Unlink one or more work items from a pull request.
== az repos pr create: cờ liên quan work item
    --transition-work-items          : Transition any work items linked to the pull request into the
    --work-items                     : IDs of the work items to link to the new pull request. Space
== az pipelines runs tag add
    --run-id    [Required] : ID of the pipeline run.
    --tags      [Required] : Tag(s) to be added to the pipeline run. [Comma separated values].
== az pipelines runs list
    --branch             : Filter by builds for this branch.
    --pipeline-ids       : IDs (space separated) of definitions to list builds for. For multiple
    --query-order        : Order of pipeline runs.  Allowed values: FinishTimeAsc, FinishTimeDesc,
    --result             : Limit to builds with this result.  Allowed values: canceled, failed,
    --status             : Limit to builds with this status.  Allowed values: all, cancelling,
    --top                : Maximum number of builds to list.
== az boards work-item relation
    az boards work-item relation : Manage work item relations.
    add       : Add relation(s) to work item.
    list-type : List work item relations supported in the organization.
    remove    : Remove relation(s) from work item.
    show      : Get work item, fill relations with friendly name.</div>
<p>Đọc ra ba điều: PR có nhóm lệnh riêng để <code>add</code>/<code>list</code>/<code>remove</code> phiếu; <code>az repos pr create</code> có <code>--work-items</code> (liên kết khi tạo) và <code>--transition-work-items</code> (chuyển trạng thái phiếu sang bước kế khi PR hoàn tất); run của pipeline gắn được thẻ (tag) bằng <code>az pipelines runs tag add</code>.</p>

<h3>Chạy thử 1 — lần ngược từ production về phiếu (mô phỏng, nhìn thấy)</h3>
<p>Máy soạn không có tổ chức Azure DevOps, nên đây là <strong>mô phỏng</strong>: một chương trình Node đọc tệp <code>du-lieu.json</code> (dữ liệu giả của LabFlow: 5 phiếu, 6 commit, 5 PR, 2 lần deploy production) và làm đúng việc bạn sẽ làm bằng tay ở trang environment — với hai lần deploy, liệt kê commit của mỗi lô, phiếu của từng commit — rồi áp vài <strong>quy tắc kiểm toán tự đặt</strong> (không phải tính năng có sẵn của Azure): commit không có phiếu, PR gộp bằng bypass, người tự duyệt, người duyệt deploy cũng là tác giả, phiếu Closed mà chưa lên production.</p>
<pre><code class="language-bash">node chay/azd-8-3-quy-trinh/02-truy-vet.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure DevOps thật) — dữ liệu giả trong du-lieu.json; quy tắc kiểm toán là quy tắc TỰ ĐẶT của bài, không phải tính năng có sẵn

Deploy run 201 (2026-11-10) tới labflow-production, duyệt bởi Hà (PO): 3 commit mới
  a1b2c01  PR 11  Linh  -&gt; #101 Đặt phòng lab theo khung giờ [Closed]
  a1b2c02  PR 11  Linh  -&gt; #101 Đặt phòng lab theo khung giờ [Closed]
  b3c4d03  PR 12  Minh  -&gt; #102 Huỷ đặt phòng trước 1 giờ [Closed]

Deploy run 207 (2026-11-17) tới labflow-production, duyệt bởi Cường: 2 commit mới
  c5d6e04  PR 13  Cường -&gt; #103 Đặt trùng giờ vẫn được chấp nhận [Closed]
  d7e8f05  PR 14  Cường -&gt; (KHÔNG có work item)

Phát hiện cần giải trình:
  1. commit d7e8f05 ("chỉnh lại cấu hình cors") không gắn work item
  2. PR 14 được merge bằng bypass, 0 người duyệt
  3. run 207: người duyệt deploy (Cường) cũng là tác giả commit trong lô
  4. work item #104 đã Closed nhưng chưa có commit nào lên production</div>
<p>Nhìn bốn dòng "Phát hiện" ở cuối. Chúng là câu hỏi thật của người kiểm toán:</p>
<ol>
<li><strong>Commit không có phiếu</strong> — sửa cấu hình CORS (cors = cho phép trang web khác gọi API) lọt lên production không ai biết vì sao. Đây là loại thay đổi "nhỏ" gây sự cố nhiều nhất.</li>
<li><strong>PR gộp bằng bypass</strong> — bỏ qua policy. Bypass có thể chính đáng (sự cố khẩn), nhưng phải có lý do ghi lại; bài 8.2 đã nói về cờ <code>--bypass-policy-reason</code>.</li>
<li><strong>Người duyệt deploy cũng là người viết</strong> — nguyên tắc "bốn mắt" (four-eyes: ít nhất hai người) bị thủng. Đây là quy tắc của đội bạn tự đặt; bài 9.5 sẽ dạy cách cấu hình approval trên environment để người duyệt là một nhóm riêng.</li>
<li><strong>Phiếu #104 đã Closed nhưng chưa lên production</strong> — "xong" trong Boards không có nghĩa "đang chạy cho người dùng".</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đồng nhất "phiếu Closed" với "đã phát hành".</strong> Trạng thái phiếu do người đổi (hoặc do tuỳ chọn hoàn tất PR đổi giúp), không do việc deploy. Phiếu #104 trong ví dụ: code đã gộp vào main nhưng chưa lên production. Báo cáo sprint "xong 4/5 phiếu" nói về công việc, không nói về phát hành. Khách muốn biết cái sau thì nhìn tab Work items của environment.</p></div>

<h3>Chạy thử 2 — ghi chú phát hành từ git thật</h3>
<p>Phần này <strong>chạy thật bằng git</strong> (git 2.51.1 trên máy soạn): chương trình dựng kho tạm từ cùng 6 commit, gắn tag <code>prod-201</code> và <code>prod-207</code> tại hai lần lên production, rồi lấy <code>git log prod-201..prod-207</code> — nghĩa là "mọi commit có từ tag 201 tới tag 207" — và ghép với phiếu. Đó là cách đơn giản nhất để có <em>release notes</em> (ghi chú phát hành, bản liệt kê thay đổi cho từng lần phát hành) mà không cần công cụ nào thêm.</p>
<pre><code class="language-bash">node chay/azd-8-3-quy-trinh/03-git-ghi-chu-phat-hanh.mjs</code></pre>
<div class="out">Tag trong kho tạm: prod-201, prod-207

Ghi chú phát hành prod-201 -&gt; prod-207 (từ git log prod-201..prod-207):
  - #103 Đặt trùng giờ vẫn được chấp nhận (Bug)

Commit không có mã work item: 1
  ! chỉnh lại cấu hình cors</div>
<p>Lô thứ hai có hai commit; một cái gắn phiếu #103, một cái không có mã nên bị liệt kê riêng ở cuối. Với cách này, "bản 17/11 gồm gì" trả lời được bằng một lệnh, miễn là bạn đã gắn <strong>tag đúng commit đã deploy</strong>. Trong Azure Pipelines, thẻ trên run (<code>##vso[build.addbuildtag]…</code>) và tag Git là hai việc khác nhau; bài này dùng cả hai ở mục sau.</p>

<h3>Pipeline để lại dấu vết: deployment job và environment</h3>
<p>Điểm mấu chốt: chỉ <strong>deployment job</strong> (job kiểu <code>deployment:</code>, khác job thường <code>job:</code>) có <code>environment:</code> mới được ghi vào lịch sử của environment. Một job thường chạy <code>kubectl apply</code> hay <code>az webapp deploy</code> vẫn deploy được, nhưng environment không biết gì — tab Changes và Work items sẽ trống. Mẫu dưới có ba stage: Build, Staging, Production.</p>
<pre><code class="language-yaml"># LabFlow: build một lần, đưa lên staging rồi production. Mỗi lần lên production để lại dấu vết trong environment.
trigger:
  branches:
    include:
      - main
pr: none

pool:
  vmImage: ubuntu-latest

stages:
  - stage: Build
    jobs:
      - job: BuildApp
        steps:
          - script: npm ci &amp;&amp; npm test
            displayName: Cài và kiểm thử
          - script: echo "##vso[build.addbuildtag]sha-$(Build.SourceVersion)"
            displayName: Gắn thẻ commit vào lần chạy
          - publish: $(System.DefaultWorkingDirectory)
            artifact: labflow-app

  - stage: Staging
    dependsOn: Build
    jobs:
      - deployment: DeployStaging
        environment: labflow-staging
        strategy:
          runOnce:
            deploy:
              steps:
                - script: echo "triển khai bản $(Build.BuildNumber) lên staging"

  - stage: Production
    dependsOn: Staging
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: DeployProd
        environment: labflow-production
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureWebApp@1
                  inputs:
                    azureSubscription: sc-labflow-prod
                    appType: webAppLinux
                    appName: labflow-web-prod
                    package: $(Pipeline.Workspace)/labflow-app</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps, không có service connection <code>sc-labflow-prod</code> và App Service thật) — trên máy bạn, cần thấy:</strong> sau khi tạo environment <code>labflow-staging</code> và <code>labflow-production</code>, một lần chạy trên main đi qua cả ba stage; stage Production dừng chờ nếu bạn đã thêm approval trên environment <code>labflow-production</code> (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">9.5</a>); xong rồi, trang environment có tab Changes và Work items liệt kê commit và phiếu của lần deploy. <strong>Đạt khi</strong> hai tab đó không trống. Tên tác vụ <code>AzureWebApp@1</code> và các input trong mẫu bạn cần đối chiếu tài liệu Microsoft trước khi dùng (service connection ở <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4</a>).</p></div>
<p>Phần cú pháp thì chạy thật được: js-yaml đọc đúng tệp trên và kiểm năm điều (quy tắc tự đặt của bài, không phải trình kiểm của Azure):</p>
<div class="out">Khoá cấp cao: trigger, pr, pool, stages
stage Build: dependsOn=(không); job BuildApp
stage Staging: dependsOn=Build; deployment DeployStaging -&gt; environment labflow-staging
stage Production: dependsOn=Staging; deployment DeployProd -&gt; environment labflow-production

Kiểm tra (quy tắc tự đặt của bài):
  ĐẠT   Production dùng deployment job (để có lịch sử environment)
  ĐẠT   Production nhắm environment có tên
  ĐẠT   Production chạy sau Staging
  ĐẠT   Build gắn thẻ commit vào lần chạy
  ĐẠT   Pipeline không có khối pr: nhận PR (PR đi qua branch policy)</div>
<p>Hai chi tiết đáng nhớ trong YAML: dòng <code>##vso[build.addbuildtag]sha-…</code> là một <em>logging command</em> (lệnh ghi log mà agent hiểu — tài liệu Microsoft nêu rõ <code>build.addbuildtag</code> và lưu ý không dùng dấu hai chấm trong thẻ), nên mình ghép <code>sha-</code> với mã commit; và <code>pr: none</code> vì với Azure Repos Git, PR kích hoạt pipeline qua branch policy (đã nói ở 8.2), không qua khối <code>pr:</code>.</p>
<div class="callout ok"><p>Môi trường có vai trò: Creator, Reader, User, Administrator. Tài liệu Microsoft nói Creator, Administrator và User — nhưng không phải Reader — quản lý được approvals và checks. Nghĩa là "ai được bật hoặc tắt cổng duyệt production" là một quyền bạn gán có chủ đích cho nhóm nhỏ.</p></div>

<h3>Bằng chứng cho kiểm toán: câu hỏi nào, tìm ở đâu, giữ bao lâu</h3>
<p>Kiểm toán viên thường hỏi bốn nhóm: <em>ai yêu cầu</em>, <em>ai duyệt</em>, <em>cái gì đã chạy</em>, <em>có ai đổi luật không</em>. Bảng dưới ghép từng câu với nơi lấy bằng chứng trong Azure DevOps — chỉ ghi điều tài liệu Microsoft (đọc 10/12/2026) nói rõ:</p>
<table>
<thead><tr><th>Câu hỏi</th><th>Bằng chứng</th><th>Ghi chú</th></tr></thead>
<tbody>
<tr><td>Thay đổi do yêu cầu nào?</td><td>Phiếu liên kết với PR/commit; mục Associated work items trên trang build</td><td>Chỉ có nếu bạn đã liên kết</td></tr>
<tr><td>Ai duyệt mã?</td><td>Lịch sử votes của PR</td><td>PR là bản ghi cố định của cuộc review (8.2)</td></tr>
<tr><td>Cái gì đã vào environment?</td><td>Tab Changes, Work items của environment; tab Environments trong chi tiết run</td><td>Theo tài liệu: các tab liệt kê commit và phiếu đã deploy</td></tr>
<tr><td>Ai duyệt deploy production?</td><td>Approval của environment (9.5)</td><td>Trang environments chỉ dẫn sang trang approvals; bạn tự kiểm nơi hiện lịch sử</td></tr>
<tr><td>Ai đổi chính sách nhánh / quyền?</td><td>Audit log của tổ chức</td><td>Theo tài liệu: ví dụ "Branch policy changes", "Permissions changes"; chỉ có với tổ chức dùng Microsoft Entra; mặc định tắt; ghi là bản xem trước (public preview); giữ <strong>90 ngày</strong>, xuất CSV/JSON hoặc stream sang SIEM để giữ lâu hơn</td></tr>
</tbody>
</table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp 1 — Yêu cầu</span><span class="lz-v">Phiếu + liên kết tới PR/commit. Mất khi: quên gõ mã phiếu.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 2 — Duyệt</span><span class="lz-v">Votes của PR và approval của environment. Mất khi: bypass không ghi lý do.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 3 — Thực thi</span><span class="lz-v">Lịch sử run và tab Changes/Work items của environment. Mất khi: run bị dọn theo retention.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 4 — Thay đổi luật</span><span class="lz-v">Audit log tổ chức. Mất khi: quá 90 ngày mà chưa xuất.</span></div>
</div>
<p>Hai điều về <strong>thời hạn giữ</strong> dễ làm bạn mất bằng chứng:</p>
<ul>
<li><strong>Log của run bị xoá theo chính sách giữ lại (retention policy).</strong> Theo trang Microsoft: chính sách chỉ giữ các run thành công và thành công một phần; run bị xoá khi quá số ngày đã đặt, không được đánh dấu giữ vô thời hạn và không bị release giữ; chính sách chạy mỗi ngày một lần. Với pipeline YAML nhiều stage, bạn chỉ cấu hình được ở Project settings, không cấu hình theo từng environment. Muốn giữ riêng một run làm bằng chứng thì <em>đánh dấu giữ vô thời hạn</em> (retain indefinitely) hoặc dùng retention lease (thuê giữ có hạn). Trang không nêu số ngày mặc định — hãy mở Project settings của dự án bạn để đọc con số thật.</li>
<li><strong>Audit log 90 ngày.</strong> Nếu hợp đồng yêu cầu lưu lâu hơn, phải xuất hoặc stream ra nơi khác từ đầu — không thể xin lại dữ liệu đã bị xoá.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Kiểm toán sẽ hỏi sau, lúc đó mới lấy bằng chứng."</strong> Nhật ký audit chỉ giữ 90 ngày và log run bị dọn theo chính sách; cả hai mặc định không do bạn kiểm soát. Hỏi PM ngay tuần đầu: hợp đồng yêu cầu lưu bằng chứng bao lâu, ở đâu? Nếu câu trả lời dài hơn các hạn trên, việc xuất/stream phải nằm trong checklist thiết lập dự án.</p></div>

<h3>Báo cáo sprint: lấy từ chính chuỗi này</h3>
<p>Burndown (biểu đồ cháy: phần việc còn lại giảm dần theo ngày) và velocity (tốc độ: số điểm đội hoàn thành mỗi sprint) chỉ đáng tin khi dữ liệu dưới nó đúng: phiếu gán đúng sprint, trạng thái đổi đúng lúc. Theo trang cấu hình burndown của Microsoft: đồ thị hỗ trợ đếm số phiếu hoặc cộng Story Points, Effort, Remaining Work hay trường số khác; đội phải <em>lên lịch sprint và gán việc vào sprint</em>; nếu đốt theo Remaining Work thì phải ước lượng Task và cập nhật Remaining Work; đường capacity chỉ hiện khi đội đã cấu hình capacity. Còn cách tính velocity: trang widget velocity không đọc được lúc soạn (404) — hãy tra trên trang tài liệu của Microsoft Learn thay vì tin một con số trong bài.</p>
<p>Để bạn <em>thấy</em> phép tính phía sau, chương trình dưới đây (mô phỏng, dữ liệu giả — không phải biểu đồ của Azure DevOps) tính đường lý tưởng (giảm đều từ 80 giờ về 0), độ chênh với thực tế, và velocity từ lịch sử:</p>
<pre><code class="language-bash">node chay/azd-8-3-quy-trinh/04-bao-cao-sprint.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải biểu đồ của Azure DevOps) — dữ liệu giả; đường lý tưởng = giảm đều từ giờ ban đầu về 0 sau ngày cuối
Ngày  Thực tế  Lý tưởng  Chênh
T2         80        72    8.0
T3         78        64   14.0
T4         74        56   18.0
T5         70        48   22.0
T6         70        40   30.0
T2'        61        32   29.0
T3'        52        24   28.0
T4'        40        16   24.0
T5'        31         8   23.0
T6'        24         0   24.0

Sprint 4: cam kết 23 điểm, Closed 15 điểm (4/5 phiếu)
  Sprint 1: cam kết 16, xong 10
  Sprint 2: cam kết 18, xong 14
  Sprint 3: cam kết 18, xong 17
  Sprint 4: cam kết 23, xong 15
Velocity trung bình 3 sprint trước: 13.7 điểm
Phiếu chưa xong chuyển sang sprint sau: #105</div>
<p>Cách đọc: cột Chênh luôn dương và tăng tới 30 giờ ở cuối tuần đầu — đội đốt chậm hơn kế hoạch, và sprint kết thúc với 15/23 điểm. Đây là <em>câu chuyện</em> để kể ở buổi review sprint: không phải "đội yếu" mà "ta cam kết 23 điểm trong khi ba sprint trước xong trung bình 13,7 điểm". Con số 13,7 ở đây là phép tính của dữ liệu giả; trên dự án thật bạn dùng chính lịch sử của đội.</p>
<div class="callout ok"><p>Ghép hai báo cáo lại, bạn có thứ khách muốn nhất: <strong>"sprint này xong những phiếu nào"</strong> (Boards) và <strong>"những phiếu nào đã thật sự chạy trên production"</strong> (tab Work items của environment). Hai danh sách khác nhau chính là phần việc "xong nhưng chưa phát hành" như #104 ở trên.</p></div>

<h3>Giới hạn cần biết: control Deployment trên phiếu</h3>
<p>Form phiếu trên web có mục <strong>Development</strong> (nhánh, commit, PR liên quan) và một mục <strong>Deployment</strong>. Theo tài liệu về liên kết (trang add-link): control Deployment cần pipeline phát hành <em>Classic</em> và <strong>không hỗ trợ</strong> liên kết với release stage của pipeline YAML. Nên với YAML, đừng chờ thấy "đã deploy" ngay trên phiếu; hãy tra từ environment. Control Development chỉ có trên web, không có trong Visual Studio hay client khác.</p>

<h3>Lab trên tổ chức của bạn: một thay đổi đi trọn vòng</h3>
<p>Cần lab dựng ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a> (tài khoản + tổ chức Azure DevOps) và một kho Azure Repos có pipeline từ bài 8.2. Tạo phiếu, nhánh mang mã phiếu, commit có <code>#ID</code>, PR gắn phiếu, xem các run, gắn thẻ. Script (chỉ để đọc kỹ rồi chạy từng đoạn):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 8.3 — một thay đổi đi trọn vòng có dấu vết. Chạy từng đoạn, không chạy một mạch.
# Điều kiện: đã az login, đã az devops configure --defaults organization=... project=..., đang đứng trong kho LabFlow (Azure Repos).
set -euo pipefail

# 1) Tạo phiếu yêu cầu và lấy mã
ID=$(az boards work-item create --type "User Story" --title "Xem lịch phòng lab theo tuần" --query id -o tsv)
echo "Work item: $ID"

# 2) Nhánh + commit có mã phiếu
git switch -c "feature/&#36;{ID}-lich-tuan"
echo "// lịch tuần" &gt;&gt; README.md
git add README.md
git commit -m "Thêm mô tả lịch tuần #&#36;{ID}"
git push -u origin "feature/&#36;{ID}-lich-tuan"

# 3) PR gắn phiếu ngay lúc tạo
PR=$(az repos pr create --source-branch "feature/&#36;{ID}-lich-tuan" --target-branch main &#92;
  --title "Lịch tuần #&#36;{ID}" --work-items "$ID" --query pullRequestId -o tsv)
az repos pr work-item list --id "$PR" -o table

# 4) Sau khi PR được duyệt và gộp, pipeline chạy: xem các lần chạy gần nhất trên main
az pipelines runs list --branch refs/heads/main --top 3 --query-order FinishTimeDesc -o table

# 5) Gắn thẻ vào lần chạy (thay RUN bằng số thật ở bước 4)
# az pipelines runs tag add --run-id RUN --tags "release-note"

# 6) Xem phiếu và các liên kết của nó
az boards work-item relation show --id "$ID" -o json

# DỌN: lab này không tạo tài nguyên Azure tính tiền. Xoá phiếu thử:
# az boards work-item delete --id "$ID" --yes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps, chỉ đã kiểm cú pháp bằng shellcheck và so với <code>--help</code> thật ở trên) — trên máy bạn, cần thấy:</strong> bước 1 in một số phiếu; bước 3 in bảng có phiếu đó trong danh sách phiếu của PR; bước 4 liệt kê tối đa ba run gần nhất của nhánh main; bước 6 in JSON của phiếu có mục <code>relations</code> trỏ tới PR hoặc commit. Cú pháp <code>#ID</code> trong commit để tự tạo liên kết nằm ở mục "Commit mention linking" của tài liệu cross-service — bạn nên kiểm một lần trên tổ chức mình (như dặn ở 8.2). <strong>Đạt khi</strong> mở phiếu trên web thấy mục Development liệt kê nhánh, commit và PR. <strong>Dọn:</strong> script này không tạo tài nguyên Azure tính tiền; xoá phiếu thử bằng lệnh <code>az boards work-item delete</code> ở cuối. Nếu bạn đã nối với App Service ở bài 4.3 và muốn xoá hết, xoá cả resource group đó bằng <code>az group delete</code>.</p></div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu một commit khẩn cấp phải đi không có phiếu?</strong> Dùng bypass có ghi lý do, rồi tạo phiếu bổ sung (hậu kiểm) và gắn vào commit sau — để vết còn lại, đừng im lặng.</li>
<li><strong>Nếu một PR chứa ba phiếu?</strong> Được, nhưng khi một phiếu cần hoàn tác, bạn phải gỡ cả PR. PR nhỏ, một phiếu, dễ truy vết hơn.</li>
<li><strong>Nếu khách dùng GitHub chứ không phải Azure Repos?</strong> Boards vẫn nối được với GitHub bằng cú pháp <code>AB#ID</code> (đã nêu ở 8.2) và pipeline YAML chạy từ GitHub; xem <a href="/courses/azure-devops/learn?lessonSlug=azd-9-8-github-actions-azure">9.8</a> cho trường hợp khách dùng GitHub Actions.</li>
<li><strong>Nếu rollback?</strong> Deploy lại bản cũ cũng là một lần chạy deployment job: lịch sử environment ghi nhận bản cũ trở lại, nên hãy ghi lý do trong phiếu sự cố. Quy trình cứu hộ ở <a href="/courses/incident-response">incident-response</a> (đang soạn).</li>
</ul>

<h3>Góc sự cố: "cái gì đã thật sự được phát hành?" (cuongthai.com, 19–20/08/2026)</h3>
<p>Khi phát hành app desktop của cuongthai.com, nhiều phiên làm việc cùng bấm phát hành. Hệ quả ghi lại: <strong>11 lần tăng số phiên bản trong 4,5 giờ</strong>; có phiên bản được tăng rồi <em>không bao giờ</em> được phát hành mà ai cũng tưởng đã xong; một phiên bản bị dựng hai lượt chồng lên cùng một bản phát hành. Lưu ý <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng. Cách sửa: một script phát hành duy nhất kiểm "không có lượt dựng đang chạy" và "số phiên bản chưa từng công bố", cộng một chốt thứ hai trong workflow chặn dựng đè bản đã công bố.</p>
<p><strong>Bài học cho truy vết:</strong> "đã tăng số phiên bản" không phải bằng chứng "đã phát hành". Chuỗi truy vết tốt cho bạn một nguồn sự thật duy nhất — environment ghi lại <em>cái gì thực sự đã vào</em> — thay vì suy ra từ những gì ai đó nhớ. (Đây là sự cố của cuongthai.com, không phải của Azure DevOps.)</p>

<h3>Với cuongthai.com (một VPS + Compose + script): khi nào mới đáng dùng?</h3>
<p>Hiện cuongthai.com deploy bằng script chạy tay, build ảnh ở máy nhà, và từng sửa một lỗi truy vết: script đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy (23/09/2026, đã kể ở 8.1) nên 26 commit chưa deploy lọt lên GitHub — cách sửa là chốt SHA lúc bắt đầu. Với một người tự vận hành, đó là đủ: git log + tag + lịch sử deploy trong đầu bạn. Cơ chế của bài này đáng dùng khi <strong>người hỏi không phải bạn</strong>: khách, kiểm toán, hay đồng đội thứ hai cần biết "bản nào đang chạy và vì sao" mà không hỏi bạn. Lúc đó, lệnh <code>git tag</code> sau mỗi lần deploy là bước đầu rẻ nhất; Azure Boards + environment là bước sau khi có nhiều người và có yêu cầu chứng minh.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Quy ước bắt buộc:</strong> tên nhánh và thông điệp commit mang mã phiếu; policy "Check for linked work items" bật On trên main (8.2).</li>
<li><strong>Một môi trường production có duyệt:</strong> deployment job + environment có approval; người duyệt là nhóm (PO, trưởng nhóm), không phải người viết mã.</li>
<li><strong>Bằng chứng định kỳ:</strong> khách thường yêu cầu báo cáo theo release hoặc sprint; đội có sẵn truy vấn WIQL và dashboard (8.4), cộng xuất audit log theo lịch nếu hợp đồng đòi.</li>
<li><strong>Intern thường</strong> được cấp quyền Reader/Contributor ở phạm vi nhỏ (một dự án, một resource group): bạn đọc được lịch sử environment và run, nhưng thường không đổi được chính sách. Đừng tìm cách vượt — hãy nhờ người có quyền.</li>
<li><strong>Việc intern làm được ngay tuần đầu:</strong> lập script kiểm "commit không có phiếu" trong một khoảng tag, ghi chú phát hành cho release kế, và báo cho PM những phiếu "Closed nhưng chưa lên production".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) Làm sao biết một commit trên production thuộc yêu cầu nào?</strong> Mẫu: nhờ mã phiếu trong commit/PR; Boards, Repos và Pipelines nối với nhau qua mã đó; environment liệt kê commit và phiếu đã deploy. <em>Đào sâu:</em> nếu commit không có mã thì sao? — không có liên kết tự động, nên dùng policy bắt buộc phiếu. <em>Lỗi hay gặp:</em> nói "nhìn lịch sử git" — git không biết yêu cầu.</li>
<li><strong>(Fresher) Khác nhau giữa job thường và deployment job?</strong> Mẫu: deployment job có <code>environment:</code> và chiến lược triển khai (như <code>runOnce</code>), ghi lịch sử vào environment; job thường thì không. <em>Đào sâu:</em> vì sao quan trọng với kiểm toán? — vì lịch sử và approval gắn với environment. <em>Lỗi:</em> nghĩ approval gắn với pipeline.</li>
<li><strong>(1–2 năm) Khách yêu cầu giữ bằng chứng một năm. Bạn làm gì?</strong> Mẫu: audit log chỉ giữ 90 ngày, nên xuất hoặc stream ra nơi lưu dài hạn; run log theo retention của project nên đánh dấu giữ các run phát hành. <em>Đào sâu:</em> run thất bại có được giữ không? — chính sách giữ run thành công và thành công một phần. <em>Lỗi:</em> tin mặc định đủ.</li>
<li><strong>(3+ năm) Thiết kế luồng cho thấy "không ai tự duyệt thay đổi của mình" từ commit tới production.</strong> Mẫu: PR policy (số người duyệt, creator vote không tính), policy phiếu bắt buộc, environment production có approval do nhóm khác, quyền chỉnh policy và environment giao cho nhóm nhỏ, audit log xuất định kỳ; rồi kiểm tự động bằng báo cáo lô. <em>Đào sâu:</em> bypass thì sao? — giới hạn quyền bypass, bắt ghi lý do, soát hậu kiểm. <em>Lỗi:</em> chỉ dựa vào quy ước miệng.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/azd-8-3-quy-trinh/02-truy-vet.mjs</code> (nếu bạn có thư mục <code>chay/</code> của bài; không thì làm bước 4 trên kho riêng) và đọc bốn "Phát hiện".</li>
<li>Mở <code>du-lieu.json</code>, đổi thông điệp commit <code>d7e8f05</code> thành có <code>#103</code>; chạy lại xem phát hiện nào biến mất.</li>
<li>Chạy <code>03-git-ghi-chu-phat-hanh.mjs</code>; đổi <code>deployments[1].sha</code> sang <code>e9f0a06</code> và chạy lại xem phiếu #104 xuất hiện ở ghi chú nào.</li>
<li>Trên kho git của chính bạn (ví dụ cuongthai.com): gắn tag <code>prod-1</code> ở commit đang chạy trên VPS, rồi tạo <code>git log prod-1..HEAD --oneline</code>; đếm commit chưa deploy.</li>
</ol><p><strong>Đạt khi:</strong> bạn giải thích được vì sao phát hiện "không có work item" biến mất ở bước 2, và có một dòng lệnh <code>git log</code> in đúng danh sách commit chưa deploy ở bước 4.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Traceability (truy vết)</span><span class="v">Khả năng lần từ một thay đổi trên production về yêu cầu gốc và ngược lại.</span></div>
<div class="kv"><span class="k">Work item (phiếu công việc)</span><span class="v">Đơn vị công việc trong Boards, có mã số.</span></div>
<div class="kv"><span class="k">Deployment job (job triển khai)</span><span class="v">Job YAML kiểu <code>deployment:</code> nhắm một environment và ghi lịch sử vào đó.</span></div>
<div class="kv"><span class="k">Environment (môi trường)</span><span class="v">Đối tượng đại diện nơi triển khai (staging, production), có approvals, checks và lịch sử.</span></div>
<div class="kv"><span class="k">Retention policy (chính sách giữ lại)</span><span class="v">Luật xoá run cũ; có thể giữ riêng một run vô thời hạn.</span></div>
<div class="kv"><span class="k">Audit log (nhật ký kiểm toán)</span><span class="v">Bản ghi các thay đổi cấu hình/quyền của tổ chức; giữ 90 ngày.</span></div>
<div class="kv"><span class="k">Burndown (biểu đồ cháy)</span><span class="v">Phần việc còn lại theo ngày so với đường lý tưởng.</span></div>
<div class="kv"><span class="k">Velocity (tốc độ đội)</span><span class="v">Số điểm hoàn thành mỗi sprint, dùng để cam kết sprint sau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Truy vết là chuỗi phiếu → commit → PR → build → environment → production; mắt xích phiếu↔commit do bạn tạo, các mắt xích còn lại do Azure DevOps nối.</li>
<li>Chỉ deployment job có <code>environment:</code> mới ghi lịch sử (commit, phiếu) vào environment.</li>
<li>"Phiếu Closed" không đồng nghĩa "đã phát hành"; hãy đối chiếu bằng tab Work items của environment.</li>
<li>Bằng chứng có hạn dùng: audit log 90 ngày, log run theo retention — đặt xuất/giữ ngay từ đầu dự án.</li>
<li>Báo cáo sprint chỉ đúng khi phiếu gán đúng sprint và trạng thái cập nhật đúng; control Deployment trên phiếu không hỗ trợ YAML.</li>
</ul>
<p>📌 Đọc thêm:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines — tài liệu</span><span class="lc-sub">Environment, deployment job, retention và biến định nghĩa sẵn (Build.SourceVersion…).</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Azure Boards — tài liệu</span><span class="lc-sub">Liên kết phiếu, burndown, velocity và dashboard.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/repos/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Azure Repos — tài liệu</span><span class="lc-sub">Branch policy, PR và tuỳ chọn hoàn tất phiếu liên kết.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — tham chiếu</span><span class="lc-sub">Tra cú pháp các lệnh az repos, az pipelines, az boards (extension azure-devops).</span></span>
</a>
</div>
`,
    },
    {
      title: "8.4 — Wikis, dashboards and team processes: what clients see|||8.4 — Wiki, dashboard và quy trình đội: thứ khách hàng nhìn thấy",
      slug: "azd-8-4-wiki-dashboard",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng wiki dự án dưới dạng mã, dashboard tiến độ và chất lượng, và Delivery Plan cho nhiều đội trên Azure DevOps — những thứ khách hàng outsourcing nhìn thấy — kèm demo chạy thật, mô phỏng và lab.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.4 · Wiki, dashboards and team processes</span>
<h2>Clients do not read your code — they read the wiki, look at the dashboard and check the delivery plan</h2>
<p class="lead">The previous three lessons taught you to work through a proper process: tickets, pull requests, traceability. This lesson covers the rest — <em>how the team shows that work to the client</em>: a wiki that lives in git like code, a dashboard that shows progress and quality, and a Delivery Plan that lets several teams look at one calendar. When you finish you can build all three on your own Azure DevOps organization and you know where they start to lie if nobody looks after them.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-8-4-wiki-dashboard/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-8-4-wiki-dashboard/</code>. The program text is in Vietnamese.</p></div>

<h3>First week of an internship: the client opens a link during the meeting (hypothetical)</h3>
<p>You are a DevOps intern on a project for a Japanese client. In the weekly meeting the PM shares a screen: "Please look at the project dashboard." The client asks three questions in a row: "How much of this sprint is done?", "Why is the test tile red?", "If the IoT gateway feature is late, is the control screen late too?" If the team has only Boards and Pipelines, every question means opening three tabs and saying "let me check again." If the team has built the wiki, dashboard and plan, every question is one click. An intern's first-week job is often to <em>keep those things correct</em>: fix a broken wiki link, change a colour threshold, add a widget. This lesson shows how.</p>

<h3>Analogy: the lobby, the meeting room and the site logbook</h3>
<p>A building site has three things for the owner. The <strong>site logbook</strong> (wiki): drawings, procedures, who is responsible for what — and the book must record who changed what and when. The <strong>electronic board in the lobby</strong> (dashboard): which floor of concrete was poured today, how many inspection defects are still open — understood in three seconds. The <strong>progress map across work packages</strong> (delivery plan): the electricians cannot start until the structure is done. The owner does not go into the workshop to watch the welders; they look at these three things. Clients of an outsourcing company do the same.</p>

<div class="callout ok"><p>Recap from the first three lessons of this chapter — <a href="/courses/azure-devops/learn?lessonSlug=azd-8-1-boards">8.1 Boards</a> (work items, queries, dashboards at the level of "a saved query plus a way to draw it", Stakeholder access), <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2 Repos</a> (branch policies, build validation) and <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">8.3 traceability</a> (sprint reports from the ticket–commit–PR–run chain). This lesson does <strong>not</strong> teach them again; it uses them as raw material. For documentation in general (README, ADR) see the <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-1-readme">Agile teamwork course — 5.1 README</a>.</p></div>

<h3>The three things clients see, and the question each one answers</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Wiki</span><span class="lz-v">"What does this system consist of, how is it operated, what was decided and why?" — long-lived text, stored in git.</span></div>
<div class="lz-layer"><span class="lz-k">Dashboard</span><span class="lz-v">"How are things today?" — numbers from queries, builds and tests, refreshed continuously.</span></div>
<div class="lz-layer"><span class="lz-k">Delivery Plan</span><span class="lz-v">"When do we get what, which team waits for which?" — a multi-team calendar by sprint.</span></div>
<div class="lz-layer"><span class="lz-k">Team process</span><span class="lz-v">Area paths, iterations, working agreements — the base that gives the three above correct data.</span></div>
</div>
<p>All three read data you entered somewhere else: the wiki reads from git, the dashboard reads from tickets, builds and tests, the plan reads from tickets and iterations. Garbage in, and a pretty board gives garbage out. So the lesson goes from the least dependent (wiki) to the most dependent (multi-team plan).</p>

<h3>Wiki: two kinds, both inside a git repository</h3>
<p>Azure DevOps has two kinds of wiki, according to the page "Provisioned wiki vs. published as code wiki". Both store content in a git repository; they differ in where you edit.</p>
<table>
<thead><tr><th>Criterion</th><th>Project wiki (provisioned)</th><th>Code wiki (published as code)</th></tr></thead>
<tbody>
<tr><td>Where the pages live</td><td>A separate repo named <code>&lt;ProjectName&gt;.wiki</code>, root branch <code>wikiMain</code></td><td>A Markdown folder inside your own code repo, mapped to a branch</td></tr>
<tr><td>How you edit</td><td>In the Wiki > Pages section on the web, or clone the wiki repo</td><td>Like code: branch, commit, pull request in Repos</td></tr>
<tr><td>Page order</td><td>Azure manages it when you drag and drop in the tree</td><td>You maintain the <code>.order</code> files yourself</td></tr>
<tr><td>Several wikis / versions</td><td>No</td><td>Yes: you can publish up to 10 branches for one code wiki</td></tr>
<tr><td>Fits</td><td>Quick notes, PM/BA pages</td><td>Technical documentation that must be reviewed with the code</td></tr>
</tbody>
</table>
<p>For an outsourcing project I recommend a code wiki for technical documents: whoever changes an API changes the document in the <em>same pull request</em>, and the reviewer sees both. A published branch updates by itself: "the head of the branch is mapped to the published code wiki; any change in the branch and selected folders appears automatically, no other workflow involved" (per the publish-repo-to-wiki page).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Edit Markdown</span><span class="lz-d">On a feature branch, next to the code that changes the API.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pull request</span><span class="lz-d">Review code and docs together; build validation runs the docs gate.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Merge to main</span><span class="lz-d">The branch policy (8.2) protects main the same way it protects code.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Wiki updates itself</span><span class="lz-d">The published branch shows straight in the wiki for the client.</span></div>
</div>

<h3>Wiki file structure: the file name is the address, <code>.order</code> is the table of contents</h3>
<p>According to the page "Wiki Git repository files and file structure": each page is one <code>.md</code> file; a page with subpages also has a <strong>folder of the same name</strong>; every folder has an <code>.order</code> file that sets the sequence; images and attachments live in <code>.attachments</code>. Without an <code>.order</code> file the pages sort A→Z by file name. A hyphen <code>-</code> in the file name is a space in the page title (<code>How-to-contribute.md</code> is the page "How to contribute"). Limits worth remembering: the full path to a file ≤ 235 characters, file names are case sensitive, one page ≤ 18 MB, one attachment ≤ 19 MB.</p>
<p>Here is the LabFlow sample wiki — really the files in the lesson's <code>wiki-mau/</code> folder. The root <code>.order</code> file:</p>
<pre><code class="language-text">Trang-chu
Kien-truc
Van-hanh
Quyet-dinh</code></pre>
<p>A page that uses the "wiki-specific syntax" listed in the Markdown guidance: <code>[[_TOC_]]</code> generates a page table of contents, <code>[[_TOSP_]]</code> generates a table of subpages (both are case sensitive), a Mermaid diagram inside a <code>::: mermaid</code> block (limited syntax support), and <code>#101</code> creates a link to work item 101:</p>
<pre><code class="language-text"># Sơ đồ hệ thống

::: mermaid
graph LR
  Khach --&gt; Web
  Web --&gt; API
  API --&gt; CSDL
:::

Việc được yêu cầu bởi #101 và #102.</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — A parent folder that contains only subfolders.</strong> The documentation warns: if the parent folder has no file of its own, the wiki shows the parent <em>blank</em> even though the subfolders hold Markdown. Always keep at least one file (such as <code>.order</code> or the parent page <code>Kien-truc.md</code>) next to the subfolders. A related trap: do not put spaces in file names — use hyphens.</p></div>

<h3>Run 1 — read the LabFlow wiki tree (a simulation you can see)</h3>
<p>The program <code>02-wiki-cau-truc.mjs</code> reads exactly the <code>wiki-mau/</code> folder, applies the rules above and prints the page tree. <strong>This is a simulation, not Azure DevOps</strong>: it keeps the <code>.order</code> sequence rule, hyphens becoming spaces and the 235-character limit (against an assumed repo address); it skips the real display. The last two warnings are <em>team rules</em> added by this lesson — Azure does not warn like that. Placing a page missing from <code>.order</code> at the end is an assumption of the lesson; check what Azure really does in the lab.</p>
<div class="callout warn"><p><strong>The link check here is only a team convention.</strong> The program just asks "does the file the link points to exist in the folder", for a <em>relative</em> path such as <code>../Kien-truc/So-do-he-thong.md</code>. The lesson has <em>not verified</em> on a real Azure DevOps whether that syntax is clickable: Azure wikis usually use a <em>path absolute from the wiki root</em>, without the <code>.md</code> extension, like <code>/Kien-truc/So-do-he-thong</code>. So "Run 1 reports 0 broken links" <strong>does not prove</strong> the link works on the wiki. What you must do: after publishing the wiki in the lab, open the page that holds the link on the web and click it; if it does not work, switch to the absolute form and change the check rule to match.</p></div>
<pre><code class="language-bash">node chay/azd-8-4-wiki-dashboard/02-wiki-cau-truc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure DevOps thật) — quy tắc theo trang wiki-file-structure
- Trang chu   (Trang-chu.md, đường dẫn 74 ký tự)
- Kien truc   (Kien-truc.md, đường dẫn 74 ký tự)
  - So do he thong   (Kien-truc/So-do-he-thong.md, đường dẫn 89 ký tự)
- Van hanh   (Van-hanh.md, đường dẫn 73 ký tự)
  - Runbook API 5xx   (Van-hanh/Runbook-API-5xx.md, đường dẫn 89 ký tự)
  - Check sau deploy   (Van-hanh/Check-sau-deploy.md, đường dẫn 90 ký tự)
- Quyet dinh   (Quyet-dinh.md, đường dẫn 75 ký tự)
  - ADR 001 chon app service   (Quyet-dinh/ADR-001-chon-app-service.md, đường dẫn 100 ký tự)
- Phu luc chua vao order   (Phu-luc-chua-vao-order.md, đường dẫn 87 ký tự)
--- cảnh báo của luật đội
[luật đội] "Phu-luc-chua-vao-order" có tệp nhưng KHÔNG nằm trong .order
[luật đội] liên kết hỏng trong Van-hanh/Check-sau-deploy.md: Khong-co-trang-nay.md
tổng liên kết hỏng: 1</div>
<p>The last two lines are the reason to automate a gate: a page forgotten in <code>.order</code> and a broken link are the kind of human mistakes a review overlooks.</p>

<h3>Wiki "as code": a gate that blocks code changes without document changes</h3>
<p>The wiki lives in git, so everything you learned in 8.2 applies. Example of a simple team rule: <em>a pull request that changes <code>src/</code> without changing <code>docs/</code> is blocked</em>. This is a team rule, not an Azure feature; you implement it with a small script and attach a pipeline to the branch policy "Build validation". The script (it passes <code>shellcheck</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cổng "đổi API thì phải đổi tài liệu": nhận hai mốc git (gốc, ngọn). Thoát 1 nếu có tệp đổi trong src/ mà không có tệp nào đổi trong docs/.
set -euo pipefail
goc="&#36;{1:?thiếu mốc gốc}"
ngon="&#36;{2:?thiếu mốc ngọn}"
doi="$(git diff --name-only "$goc" "$ngon")"
co_src=0
co_docs=0
while IFS= read -r tep; do
  case "$tep" in
    src/*) co_src=1 ;;
    docs/*) co_docs=1 ;;
    *) ;;
  esac
done &lt;&lt;&lt; "$doi"
if [ "$co_src" -eq 1 ] &amp;&amp; [ "$co_docs" -eq 0 ]; then
  echo "CHẶN: đổi src/ nhưng không đổi docs/"
  exit 1
fi
echo "QUA: src=$co_src docs=$co_docs"</code></pre>
<p>Run for real with real git: <code>03-git-cong-tai-lieu.mjs</code> builds a temporary repo, makes four commits and runs the script on each one. Two things to notice: the commit "fix time calculation bug" is blocked even though it really only fixes a bug, and the commit changing the build script passes because it belongs to neither <code>src/</code> nor <code>docs/</code> — a team rule always has exceptions, discuss them up front.</p>
<div class="out">thêm route /rooms (đổi src + docs)
  -&gt; QUA: src=1 docs=1 (mã thoát 0)
sửa lỗi tính giờ (chỉ đổi src)
  -&gt; CHẶN: đổi src/ nhưng không đổi docs/ (mã thoát 1)
sửa chính tả trong tài liệu (chỉ đổi docs)
  -&gt; QUA: src=0 docs=1 (mã thoát 0)
đổi script build (không phải src, docs)
  -&gt; QUA: src=0 docs=0 (mã thoát 0)</div>
<p>The pipeline attached to the policy (YAML). <code>System.PullRequest.targetBranchName</code> exists only when the build runs because of a PR affected by a branch policy (per the predefined variables page), so this pipeline sets <code>trigger: none</code> and runs only through the policy. <code>fetchDepth: 0</code> fetches the full history so it can compare against the target branch. The git demo above proves the script is right; the YAML below is read back by js-yaml, while having Azure really run it needs your organization (lab below).</p>
<p><strong>Not run on real Azure — the lab must confirm it:</strong> the whole gate relies on the assumption that the PR build has an <code>origin/&lt;target branch&gt;</code> reference after checkout with <code>fetchDepth: 0</code>, and that <code>System.PullRequest.targetBranchName</code> has a value. If the step "Change src, then change docs" fails with <code>unknown revision</code> or <code>ambiguous argument</code>, temporarily add a step that prints and read the log: <code>git branch -r</code> (is there an <code>origin/main</code> line?) and <code>echo $(System.PullRequest.targetBranchName)</code> (empty means the build did not run through a branch policy, for example you started it by hand). Do not guess, read the log.</p>
<pre><code class="language-yaml"># Cổng tài liệu cho pull request: gắn pipeline này vào branch policy "Build validation" (xem bài 8.2).
trigger: none

pool:
  vmImage: ubuntu-latest

steps:
  - checkout: self
    fetchDepth: 0
  - script: ./docs-gate.sh origin/$(System.PullRequest.targetBranchName) HEAD
    displayName: Đổi src thì phải đổi docs
  - script: echo "Wiki công bố từ nhánh main; tài liệu này đã được review cùng mã."
    displayName: Nhắc nhẹ</code></pre>
<div class="out">js-yaml đọc được. Khoá cấp cao: trigger, pool, steps
trigger = "none" | pool.vmImage = ubuntu-latest
MÔ PHỎNG thay macro (PR vào main):
  bước 1: checkout self (fetchDepth 0)
  bước 2: script — Đổi src thì phải đổi docs
    lệnh: ./docs-gate.sh origin/main HEAD
  bước 3: script — Nhắc nhẹ
    lệnh: echo "Wiki công bố từ nhánh main; tài liệu này đã được review cùng mã."</div>
<p>The line "MÔ PHỎNG thay macro" is only a simple <code>$( )</code> substitution on a sample value — it is not the Azure Pipelines interpreter (macros, <code>&#36;{{ }}</code> and <code>$[ ]</code> are taught in 9.2).</p>

<h3>Dashboards: team or project, and who can edit</h3>
<p>A dashboard is a page of <strong>widgets</strong> (information tiles) — 8.1 covered the nature "a saved query plus a way to draw it". Here is the part used for clients, per the dashboards page:</p>
<ul>
<li>A <strong>team dashboard</strong> belongs to one team, and team members can usually edit it. A <strong>project dashboard</strong> belongs to the whole project; its creator owns it and sets editor permissions. When a project is created, Azure DevOps also creates a default team and a dashboard named <em>Overview</em>.</li>
<li>Permissions: every member of Project Valid Users can <em>view</em> dashboards; creating/editing needs team membership and at least Basic access, or a specific edit permission. Deleting a dashboard needs the Delete permission on that dashboard, usually its owner or a project administrator (the lesson has not cross-checked the detailed permission table, so do not copy it as "must be Project Collection Administrators"; see the permissions table on Microsoft's dashboards page).</li>
<li>At most 500 dashboards per project. Automatic refresh is typically every 5 minutes — turn it on for a wall screen, do not turn it on casually across many dashboards.</li>
<li><strong>The data in a widget follows the permissions of the person viewing it.</strong> Someone without permission on an area path will not see the tickets of that area path in query widgets.</li>
<li>Analytics widgets work only when Analytics is enabled.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — A dashboard that is "pretty for you, empty for the client".</strong> You build it with an admin account and every tile is full of numbers. The client signs in with a narrow account (Stakeholder, or missing area path permission) and some tiles are empty while others show different numbers. They conclude "the project is not transparent". How to avoid it: before the meeting, <em>look at it with an account like the client's</em>, and set area path permissions deliberately.</p><p><strong>The wiki has its own "the client sees something different".</strong> A Stakeholder can <em>read</em> the wiki, but to <em>edit</em> a page they need Basic access or higher and the Contribute permission on the repo that holds the wiki (for a code wiki that is an ordinary git repo, so the same 8.2 branch policy applies). A client's "let me fix a typo" can therefore be refused without an obvious reason. How to avoid it: test with the client's own account on both jobs, reading and editing, and tell them in advance what they can do.</p></div>

<h3>Progress and quality: choose widgets by the question, not by decoration</h3>
<p>The widget catalog groups widgets by service. These are the ones you will use most for clients, paired with the question they ask:</p>
<table>
<thead><tr><th>Client question</th><th>Widget</th><th>What it shows</th></tr></thead>
<tbody>
<tr><td>"How many bugs are left?"</td><td>Query Tile</td><td>The result count of a saved query; the colour can change by count</td></tr>
<tr><td>"Is this sprint done?"</td><td>Sprint Overview, Sprint Burndown</td><td>Counts story points or tickets; remaining work by day</td></tr>
<tr><td>"How fast do you deliver?"</td><td>Velocity, Lead Time, Cycle Time</td><td>Points done per sprint; time from creation (lead) or from start of work (cycle) to close</td></tr>
<tr><td>"Is the build healthy?"</td><td>Build History</td><td>One bar per run: green is complete, red is failed, yellow is complete without tests</td></tr>
<tr><td>"Are tests getting worse?"</td><td>Test Results Trend</td><td>Pass/fail trend and test duration over time</td></tr>
<tr><td>"Which requirements were tested?"</td><td>Requirements quality</td><td>Requirement ↔ latest test result, including requirements with no test</td></tr>
<tr><td>"Which environment has the new version?"</td><td>Deployment status</td><td>Deployment state and test pass rate across environments</td></tr>
</tbody>
</table>
<p>And the information widgets: <strong>Markdown</strong> (goals, important dates, links to the wiki — it can point to a file in a repo) and <strong>Embedded Webpage</strong>. Widget names and sets change over time — open the widget catalog page for the current version.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Data source</div><div class="lz-nsub">Tickets (Boards), builds and tests (Pipelines), code and PRs (Repos).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Query / Analytics</div><div class="lz-nsub">A saved query or Analytics data — where "open bug" gets its definition.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Widget</div><div class="lz-nsub">The way of drawing: tile, chart, list. One query can be drawn in several ways.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dashboard + permissions</div><div class="lz-nsub">Groups widgets into a page for one audience; viewers see only the data they have permission for.</div></div></div>
</div>

<h3>Run 2 — a small dashboard from fake data (a simulation you can see)</h3>
<p><code>04-dashboard.mjs</code> reads <code>du-lieu-dashboard.json</code> (<strong>fake data</strong> for "Sprint 7") and prints each widget as text. It keeps the widget meanings from the widget catalog (lead time counts from creation, cycle time from the start of work; a yellow build is complete without tests); <em>the colour thresholds and the "KIỂM CHÉO" (cross-check) line are team rules</em>. The numbers here are arithmetic on fake data, not measurements of any project.</p>
<div class="out">MÔ PHỎNG (không phải dashboard của Azure DevOps) — dữ liệu giả, Sprint 7

[Query Tile] Bug đang mở (State &lt;&gt; Closed)
  3 bug  -&gt; màu VÀNG (ngưỡng của đội: ≤1 xanh, ≤3 vàng, còn lại đỏ)

[Build History] mỗi dòng một lần chạy
  run 41  XANH  ####### 6.5 phút
  run 42  XANH  ####### 6.8 phút
  run 43  ĐỎ    ### 3.1 phút
  run 44  XANH  ####### 7 phút
  run 45  VÀNG  ##### 5.2 phút
  run 46  XANH  ####### 6.9 phút

[Test Results Trend] tỉ lệ đạt theo ngày
  08/12  đạt 118/120 = 98.3%
  09/12  đạt 121/125 = 96.8%
  10/12  đạt 125/125 = 100.0%

[Sprint Overview] đếm điểm câu chuyện (User Story)
  xong 11/24 điểm; phiếu Closed 3/5

[Lead time / Cycle time] các phiếu Closed (số ngày dương lịch)
  #101  lead 17 ngày  cycle 10 ngày
  #102  lead 18 ngày  cycle 4 ngày
  #105  lead 18 ngày  cycle 6 ngày
  #204  lead 2 ngày  cycle 1 ngày
  trung bình: lead 13.8 ngày, cycle 5.3 ngày

[Requirements quality] yêu cầu ↔ test gần nhất
  #101  passed
  #102  failed
  #103  CHƯA CÓ TEST
  #105  passed

[KIỂM CHÉO của đội] build xanh có nghĩa production chạy được không?
  staging: run 46 build xanh, smoke-test qua
  production: run 44 build xanh, smoke-test KHÔNG QUA  &lt;-- xanh nhưng chưa chắc chạy</div>
<p>Two details are worth reading closely. First: requirement #103 "CHƯA CÓ TEST" (no test yet) and #102 "failed" — if the dashboard had only Sprint Overview, nobody would see them. Second: the last line — production has a green build but the smoke test <em>did not pass</em>. A green Build History says only "the pipeline finished", not "the service runs". A dashboard should put the post-deploy check next to Build History, not replace it.</p>

<h3>A dashboard for clients: few tiles, the right audience, and not too good-looking</h3>
<ul>
<li><strong>One dashboard per audience.</strong> The documentation advises one dashboard per scenario (status, triage, sprint health). The team dashboard (detailed, many tiles) differs from the client dashboard (5–7 tiles answering four questions: how much is done, which defects remain, how builds/tests are doing, which version is where).</li>
<li><strong>Tile names that carry meaning.</strong> "Open bugs (to handle before Friday)" beats "Query 7".</li>
<li><strong>Measures get gamed.</strong> If velocity becomes a target for judging people, the team will estimate higher. Use velocity to forecast, not to compare one team with another.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — Trusting one green widget.</strong> The green of Build History is a necessary condition, not a sufficient one. The "Incident corner" below is a build that was green, pushed green, swapped green — and the API was dead for seven minutes. How to avoid it: add a tile that reflects <em>runtime health</em> (post-deploy smoke test, the alerts of lesson 7.3).</p></div>

<h3>Dashboards can also be read from the command line</h3>
<p>A real check on the authoring machine (only <code>--help</code>, no account touched): Azure CLI 2.93.0 with the <code>azure-devops</code> extension has the <code>az devops wiki</code> group (create, delete, list, show, and a page group), but <strong>no dedicated command for dashboards or delivery plans</strong> — the two zeros below are counts of lines matching the keywords. For dashboards you call REST through <code>az devops invoke</code>, with the syntax from the REST API page "Dashboards - List" (<code>GET …/{project}/{team}/_apis/dashboard/dashboards</code>).</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# CHẠY THẬT: chỉ --help (không đăng nhập, không gọi tài khoản), trích vài dòng
export AZURE_CONFIG_DIR=tmp/azure-trong
echo "== az devops wiki (nhóm lệnh)"
az devops wiki --help 2&gt;&amp;1 | grep -E '^    (page|create|delete|list|show) '
echo "== az devops wiki create: cờ chính"
az devops wiki create --help 2&gt;&amp;1 | grep -E '^    --(mapped-path|name|repository|type|version) '
echo "== az devops wiki page"
az devops wiki page --help 2&gt;&amp;1 | grep -E '^    (create|delete|show|update) '
echo "== có lệnh nào tên dashboard hoặc delivery trong az devops / az boards không? (đếm số dòng khớp)"
az devops --help 2&gt;&amp;1 | grep -ciE 'dashboard|delivery'
az boards --help 2&gt;&amp;1 | grep -ciE 'dashboard|delivery'
echo "== az devops invoke: cờ để gọi REST bất kỳ"
az devops invoke --help 2&gt;&amp;1 | grep -E '^    --(area|resource|route-parameters|api-version|http-method) '
az version 2&gt;&amp;1 | grep -E '"azure-cli"'</code></pre>
<div class="out">== az devops wiki (nhóm lệnh)
    page   : Manage wiki pages.
    create : Create a wiki.
    delete : Delete a wiki.
    list   : List all the wikis in a project or organization.
    show   : Show details of a wiki.
== az devops wiki create: cờ chính
    --mapped-path          : [Required for codewiki type] Mapped path of the new wiki e.g. '/' to
    --name                 : Name of the new wiki.
    --repository -r        : [Required for codewiki type] Name or ID of the repository to publish
    --type --wiki-type     : Type of wiki to create.  Allowed values: codewiki, projectwiki.
    --version -v           : [Required for codewiki type] Repository branch name to publish the code
== az devops wiki page
    create : Add a new page.
    delete : Delete a page.
    show   : Get the content of a page or open a page.
    update : Edit a page.
== có lệnh nào tên dashboard hoặc delivery trong az devops / az boards không? (đếm số dòng khớp)
0
0
== az devops invoke: cờ để gọi REST bất kỳ
    --api-version          : The version of the API to target.  Default: 5.0.
    --area                 : The area to find the resource.
    --http-method          : Specifies the method used for the request.  Allowed values: DELETE,
    --resource             : The name of the resource to operate on.
    --route-parameters     : Specifies the list of route parameters.
  "azure-cli": "2.93.0",</div>
<p>That means "dashboard as code" in Azure DevOps is currently not a familiar <code>az</code> command: you build it in the UI, and if you need to save it you use REST. That is different from the wiki (git, reviewable) and from infrastructure with Bicep/Terraform (chapter 10).</p>

<h3>Delivery Plan: one calendar for several teams</h3>
<p>According to the page "Review team Delivery Plans": a delivery plan is a <em>calendar</em> of the tickets that several teams intend to deliver, arranged by sprint (iteration path). It helps "align with organizational goals while each team stays autonomous". Use it to: view several backlogs and teams (even from several projects), add Epics/portfolio backlogs, drag and drop dates, see dependencies, see the progress rollup of Features/Epics, and let Stakeholders view it.</p>
<p>The conditions for a ticket to appear on a plan (from the review and add-edit pages): the team backlog is enabled; each team has chosen sprints; the ticket has an iteration path <em>and</em> the iteration has start/end dates — without dates the ticket does not appear; or the ticket has a Start Date and a Target Date. Dependencies are drawn only when two tickets are joined by a Predecessor/Successor link. Limits: the review page says you can view up to 20 team backlogs; the add-edit page says you can pick up to 15 teams — the two pages do not agree, so check when you use it.</p>
<p>Lessons from the documentation: use the <strong>same sprint calendar</strong> across teams if you can; use the same sprints for Stories, Features and Epics; <strong>do not use both Iteration and Target Date</strong>, because Target Date always overrides the iteration end date; and avoid two teams owning the same area path.</p>

<h3>Run 3 — a plan with three teams and one broken dependency (a simulation you can see)</h3>
<p><code>05-ke-hoach-nhieu-doi.mjs</code> reads <code>du-lieu-ke-hoach.json</code> (<strong>fake data</strong>) and draws calendar cells per sprint. The simulation keeps the three rules above (an iteration must have dates, Target Date overrides the end date, dependencies by Predecessor/Successor) and skips the real UI. The check "successor starts before the predecessor ends" is a <em>rule of this lesson</em>, not an Azure feature.</p>
<div class="out">MÔ PHỎNG (không phải Delivery Plans của Azure DevOps) — quy tắc theo trang review-team-plans
Đội/Phiếu                         S7   S8   S9   S10  
# API
  #301 API đặt phòng              ███  ·    ·    ·    
  #303 Cổng thu dữ liệu IoT       ███  ███  ███  ·    
# Web
  #302 Màn hình đặt phòng         ·    ███  ·    ·    
  #304 Bảng điều khiển IoT        ·    ███  ·    ·    
# Data
  #306 Kho dữ liệu báo cáo        ·    ███  ███  ·      (!) dùng cả Iteration và Target Date
--- không hiện trên kế hoạch
  #305 Báo cáo sử dụng phòng: iteration S11 chưa có ngày bắt đầu/kết thúc
--- [luật đội] kiểm phụ thuộc
  #301 -&gt; #302: predecessor kết thúc 2026-12-14, successor bắt đầu 2026-12-15 =&gt; ổn
  #303 -&gt; #304: predecessor kết thúc 2027-01-05, successor bắt đầu 2026-12-15 =&gt; XUNG ĐỘT LỊCH</div>
<p>Reading the result: ticket #305 vanished from the calendar because sprint S11 has no dates; #306 appears but is flagged for using both Iteration and Target Date; and #304 (the IoT control screen) starts before #303 (the IoT gateway) finishes — this is exactly the client's third question at the start of the lesson.</p>

<h3>Team process: the data base for all three</h3>
<p>According to the page "About teams and Agile tools": when a team grows beyond roughly 6–9 people, consider splitting it into two teams; each team has its own area paths (the area paths a team selects decide which tickets show on its backlog and board), backlog, board and dashboard. A management team selects the area paths of its child teams to see Features/Epics. A new project has a default team named after the project. A team can have at most 300 area paths.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Fix teams and area paths</span><span class="lz-d">One clear area of work per team, never two teams owning the same one.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Fix a shared sprint calendar</span><span class="lz-d">Iterations with start/end dates, used by every team.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix the working agreement</span><span class="lz-d">Write it in the wiki: what "done" means, who approves, how branches are named.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Build dashboard and plan</span><span class="lz-d">They read the data from the three steps above.</span></div>
</div>
<p>The <strong>working agreement</strong> and the <strong>Definition of Done</strong> (the criteria for "done": at minimum tested, reviewed, documentation updated, deployed to staging) are not Azure features — they are the team's wiki pages. They are the "process" part the client reads in order to believe that "done" on this project means something. A suggested start: a short page <code>Thoa-thuan-lam-viec.md</code>, next to <code>Quyet-dinh/</code> (ADRs) — see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile teamwork — 5.2 ADR</a>.</p>

<h3>Lab on your organization: code wiki, dashboard and plan</h3>
<p>You need the Azure DevOps organization and the LabFlow project from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lab 0.1</a>, and a LabFlow repo with at least a <code>main</code> branch. Everything lives inside one project; to clean up you delete the wiki and the dashboard (end of the lab), and nothing touches an Azure subscription, so there is no Azure cost. The commands:</p>
<p><strong>Why not <code>git push origin main</code>?</strong> In <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2</a> you just set a branch policy on <code>main</code>, so a direct push will be rejected. The lab follows the team's real path: create the branch <code>docs/wiki-labflow</code>, push that branch, open a pull request into <code>main</code>, and run <code>az devops wiki create … --version main</code> only <em>after</em> the PR is merged (the wiki is published from <code>main</code>; before the merge there is nothing to publish). If you prefer a shortcut you must temporarily switch off the policy on <code>main</code> — not recommended, and remember to switch it back on.</p>
<p><strong>Wiring the docs gate into the lab.</strong> The script below has four stages: (1) branch + docs + copy <code>docs-gate.sh</code> and the YAML above (renamed <code>docs-gate.yml</code>, so it does not overwrite the <code>azure-pipelines.yml</code> that <code>labflow-ci</code> uses) into the repo, then a PR; (2) after the merge, publish the wiki and create the <code>docs-gate</code> pipeline; (3) you attach the pipeline to <em>Build validation</em> of <code>main</code> (a manual step on the web) and open two PRs: <strong>PR A</strong> changes only <code>src/</code>, <strong>PR B</strong> changes both <code>src/</code> and <code>docs/</code>; (4) read the dashboards through REST. Two things to watch: the script file needs the executable bit in git (<code>chmod +x</code> on your machine is not enough — use <code>git add --chmod=+x docs-gate.sh</code> or <code>git update-index --chmod=+x docs-gate.sh</code>, then <code>git ls-files --stage</code> must show <code>100755</code>), otherwise the agent reports <code>Permission denied</code> when it runs <code>./docs-gate.sh</code>; and the file must sit at the repo root so the path <code>./docs-gate.sh</code> in the YAML is right.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LỆNH CHO NGƯỜI HỌC (máy soạn không chạy): code wiki + cổng tài liệu + đọc dashboard qua REST.
# Cần tổ chức Azure DevOps đã dựng ở lab 0.1 và branch policy cho main từ bài 8.2 (nên KHÔNG push thẳng vào main).
# Chạy từng chặng một, không chạy một mạch: có bước tay trên web (hoàn tất PR, gắn policy) được đánh dấu "BƯỚC TAY".
set -euo pipefail
BAI="&#36;{BAI:?đặt BAI = đường dẫn tới thư mục chay/azd-8-4-wiki-dashboard trên máy bạn}"
az devops configure --defaults organization=https://dev.azure.com/TEN-TO-CHUC project=LabFlow

# --- Chặng 1: tài liệu + cổng, đi qua pull request ---
git switch main &amp;&amp; git pull
git switch -c docs/wiki-labflow
mkdir -p docs/wiki/Kien-truc
printf 'Trang-chu&#92;nKien-truc&#92;n' &gt; docs/wiki/.order
printf '# LabFlow&#92;n&#92;n[[_TOC_]]&#92;n&#92;nYêu cầu liên quan: #101&#92;n' &gt; docs/wiki/Trang-chu.md
printf '# Kiến trúc&#92;n&#92;n[[_TOSP_]]&#92;n' &gt; docs/wiki/Kien-truc.md
printf 'So-do-he-thong&#92;n' &gt; docs/wiki/Kien-truc/.order
printf '# Sơ đồ hệ thống&#92;n&#92;n::: mermaid&#92;ngraph LR&#92;n  Web --&gt; API&#92;n  API --&gt; CSDL&#92;n:::&#92;n' &gt; docs/wiki/Kien-truc/So-do-he-thong.md
cp "$BAI/docs-gate.sh" .
cp "$BAI/azure-pipelines.yml" docs-gate.yml   # đổi tên: kho đã có azure-pipelines.yml của labflow-ci, đừng ghi đè
chmod +x docs-gate.sh
git add docs/wiki docs-gate.yml
git add --chmod=+x docs-gate.sh        # ghi bit thực thi vào git, nếu không agent báo "Permission denied"
git ls-files --stage docs-gate.sh      # phải bắt đầu bằng 100755
git commit -m "docs: wiki LabFlow #101 + cổng tài liệu"
git push -u origin docs/wiki-labflow
az repos pr create --repository LabFlow --source-branch docs/wiki-labflow --target-branch main --title "docs: wiki LabFlow và cổng tài liệu"
read -r -p "BƯỚC TAY: duyệt và Complete pull request trên web (đủ điều kiện policy của 8.2), rồi nhấn Enter... " _

# --- Chặng 2: sau khi PR đã gộp thì mới công bố wiki và tạo pipeline ---
git switch main &amp;&amp; git pull
az devops wiki create --name "LabFlow-Docs" --type codewiki --repository LabFlow --mapped-path /docs/wiki --version main
az devops wiki list --output table
az pipelines create --name "docs-gate" --repository LabFlow --repository-type tfsgit --branch main --yml-path docs-gate.yml --skip-first-run
echo "BƯỚC TAY: Project settings &gt; Repositories &gt; LabFlow &gt; Policies &gt; main &gt; Build validation &gt; Add: chọn pipeline docs-gate, Automatic, Required."

# --- Chặng 3: hai pull request để xem cổng chặn / cho qua ---
# PR A: chỉ đổi src/ =&gt; cổng phải CHẶN (build đỏ, PR không gộp được)
git switch -c feat/chi-doi-src main
mkdir -p src &amp;&amp; echo "tinh-gio v2" &gt; src/tinh-gio.txt
git add src &amp;&amp; git commit -m "feat: đổi src, quên docs"
git push -u origin feat/chi-doi-src
az repos pr create --repository LabFlow --source-branch feat/chi-doi-src --target-branch main --title "PR A: chỉ đổi src"
# PR B: đổi cả src/ và docs/ =&gt; cổng phải QUA (build xanh)
git switch -c feat/doi-src-va-docs main
mkdir -p src &amp;&amp; echo "tinh-gio v2" &gt; src/tinh-gio.txt
printf '&#92;nGhi chú: tính giờ v2.&#92;n' &gt;&gt; docs/wiki/Kien-truc.md
git add src docs &amp;&amp; git commit -m "feat: đổi src và docs"
git push -u origin feat/doi-src-va-docs
az repos pr create --repository LabFlow --source-branch feat/doi-src-va-docs --target-branch main --title "PR B: đổi src và docs"

# --- Chặng 4: đọc dashboard qua REST (chưa kiểm chạy được; dashboardEntries[] là mảng của DashboardGroup) ---
az devops invoke --area dashboard --resource dashboards --route-parameters project=LabFlow team=LabFlow --api-version 7.1-preview --query "dashboardEntries[].name" --output tsv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not signed in to Azure DevOps and must not call real services) — on your machine you should see:</strong> after the first pull request has been merged, <code>az devops wiki create</code> returns a JSON object describing the wiki <code>LabFlow-Docs</code> of type <code>codewiki</code>; <code>az devops wiki list --output table</code> lists the new wiki; opening Overview > Wiki on the web shows the page tree in the order of <code>.order</code> (Trang chu → Kien truc → So do he thong) with the table of contents generated by <code>[[_TOC_]]</code> and the Mermaid diagram drawn. The last command calls the REST "Dashboards - List", which returns <em>one</em> DashboardGroup object (not <code>{count, value[]}</code>): the dashboards sit in the <code>dashboardEntries[]</code> array next to a <code>permission</code> field, so the right filter is <code>dashboardEntries[].name</code> (using <code>value[].name</code> prints nothing). It prints the names of the team's dashboards, and <em>Overview</em> is expected. <strong>This command has not been verified to run</strong> (inferred from the REST page, no account to try it); if <code>az devops invoke</code> says it cannot find the area/resource, check the names in the "Dashboards - List" page, and add <code>--output json</code> to see the real shape of the result before filtering. <strong>Done when:</strong> the wiki shows in the right order; editing a page <em>through a pull request</em> and merging it changes the wiki by itself; a PR that changes only <code>src/</code> is blocked by the gate while a PR that changes both <code>src/</code> and <code>docs/</code> passes.</p></div>
<p>The UI part (no dedicated <code>az</code> command): (1) Overview > Dashboards > New dashboard, choose Team Dashboard, add a Query Tile (open-bug query, set colour rules), Build History, and Markdown (write the sprint goal); (2) Boards > Delivery Plans > New plan, choose two teams and the Features backlog, check whether the tickets appear; (3) check permissions: use a test account at Stakeholder level (or ask a friend) to look at all three — dashboard, plan <em>and wiki</em>. The Stakeholder account must be able to <strong>read</strong> the wiki pages; also try to <strong>edit</strong> a page to see it refused (it needs Basic + Contribute on the repo), and write down your real result.</p>
<p><strong>Clean up:</strong> delete the wiki with the command below, delete the test dashboard in the UI (More actions > Delete), and delete the test plan in Delivery Plans. Also remove the <code>docs-gate</code> line from Build validation of <code>main</code> and abandon PR A: as long as that Required policy stays, every later PR that touches <code>src/</code> but not <code>docs/</code> is blocked.</p>
<pre><code class="language-bash">az devops wiki delete --wiki "LabFlow-Docs" --yes</code></pre>
<p>This command follows <code>az devops wiki delete --help</code> (the <code>--wiki</code> flag is required, <code>--yes</code> skips the confirmation prompt). The <code>docs/wiki</code> folder stays in the repo — unpublishing does not delete code.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if the client wants the wiki in Japanese or several languages?</strong> A code wiki allows several folders, each published as its own wiki (you give the wikis different names) — still reviewed like code. How to organize it is agreed with the client; there is no "Azure standard".</li>
<li><strong>What if someone renames a page?</strong> The documentation warns that moving a page can break links to it; reordering does not. A link-check gate (as in Run 1) catches this early.</li>
<li><strong>What if a dashboard is slow or "stale"?</strong> Check the data source and the widget's permissions (the documentation lists these as two usual causes) before thinking about auto refresh.</li>
<li><strong>What if the team uses Jira?</strong> The client may already have Jira and Confluence. The ideas here still apply (a control board, a multi-team calendar) but names and places differ — ask the PM before you build.</li>
</ul>

<h3>Incident corner: a "green build" and a dead API (cuongthai.com, 18 Aug 2026)</h3>
<p>According to the operations notes of cuongthai.com itself, on 18 Aug 2026 the backend image was built with the wrong Dockerfile (an Alpine/musl base but a glibc Prisma engine). The build was green, the push was green, the swap was green — then the backend restarted endlessly and <strong>the API was dead with 502 for about seven minutes</strong>. The lesson recorded: "a green build does not mean the image runs", so a check was added before the push. For this lesson: if a dashboard looked only at Build History, it would have been green for those seven minutes. A trustworthy dashboard needs a tile that measures something else — the post-deploy smoke test result, or alert state — which is exactly the "KIỂM CHÉO" line in Run 2. Source: the internal operations notes of cuongthai.com itself.</p>

<h3>With cuongthai.com (one VPS + Compose + a script): how is this done today, and when is it worth it?</h3>
<p>Today cuongthai.com needs no provisioned wiki or dashboard: the only reader is you. The thing playing the "dashboard" is the post-deploy smoke test (a route that returns 404 means the deploy is bad) and clearly named scripts. The thing playing the wiki is the operations notes and the README in the repo. All of it still lives in git — that is the spirit of "wiki as code". When is the Azure DevOps way worth it? When <em>a second person needs to look without asking you</em> — a client, a PM, another team — and when two or more teams depend on each other's calendar. With one person and one VPS, a README and a smoke test on every deploy are enough; a dashboard would only add one more thing that can be wrong.</p>

<h3>How a company does it</h3>
<ul>
<li>The project wiki is a <strong>code wiki</strong> in the same code repo or a separate docs repo, with branch policies; documents change in the same pull request as the code (possibly with a gate like <code>docs-gate.sh</code>).</li>
<li>Every project has at least two dashboards: the <strong>team</strong> one (detailed, for the daily) and the <strong>client</strong> one (few tiles, checked with a narrow-permission account). Tile names carry meaning.</li>
<li>The Delivery Plan is maintained by the PM/Scrum Master; the job often given to an intern is <strong>entering iterations and dates correctly</strong> so tickets appear.</li>
<li>Area paths are assigned per team and permissions go to a <strong>group</strong>, not to individuals — the same permission principle as the whole course.</li>
<li>Infrastructure documents (resource groups, owner/environment/cost tags, who has which permission) sit in the wiki together with the runbook for alerts (lesson 7.3).</li>
<li>An intern in the first week usually has read access or edit access in a small scope: ask who the team admin is before creating a dashboard yourself.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
<li><strong>(Intern/fresher) "Where does the Azure DevOps wiki store its content, and how is it different from Confluence?"</strong> — Sample: in a git repository (a project wiki is the repo <code>&lt;Project&gt;.wiki</code> on branch <code>wikiMain</code>; a code wiki is a Markdown folder in the code repo), so it has history, review and policies like code. Follow-up: "Why should documents be reviewed like code?" — because wrong documentation hurts like wrong code, and changing an API without changing the document is a common mistake. Common wrong answer: "stored in Azure's database".</li>
<li><strong>(Intern/fresher) "What should a client dashboard contain?"</strong> — Sample: few tiles answering four questions: how much is done (Sprint Overview/Burndown), which bugs remain (Query Tile), how builds/tests are doing (Build History, Test Results Trend), which version is where (Deployment status). Follow-up: "What if the client sees an empty tile?" — widget data follows the viewer's permissions; check with an account like the client's. Common wrong answer: stuffing 30 tiles.</li>
<li><strong>(1–2 years) "How does a code wiki differ from a project wiki, and when do you choose which?"</strong> — Sample: a code wiki publishes a folder/branch of the code repo (up to 10 branches, you maintain <code>.order</code> yourself); a project wiki is provisioned and Azure manages the order; choose a code wiki for technical documents that need review with the code. Follow-up: "What about documentation for an old release?" — publish the old release branch as another version. Common wrong answer: thinking a project wiki does not use git.</li>
<li><strong>(3+ years) "How do you keep dashboards and plans from lying to the client, and how do you manage teams that depend on each other?"</strong> — Sample: clean data sources (area paths, iterations with dates, up-to-date states), a runtime indicator next to the green build, Predecessor/Successor dependencies checked against a shared sprint calendar, and no velocity comparison between teams. Follow-up: "What if the client demands committed numbers?" — give a forecast range from history and write down the assumptions. Common wrong answer: treating the dashboard as the goal instead of a tool.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/azd-8-4-wiki-dashboard/02-wiki-cau-truc.mjs</code>; fix the broken link in <code>wiki-mau/Van-hanh/Check-sau-deploy.md</code> (point it at a file that exists, for example <code>../Kien-truc/So-do-he-thong.md</code>; this is only a "does the file exist" check by team convention, not proof that the link is clickable on a real wiki), add <code>Phu-luc-chua-vao-order</code> to the root <code>.order</code>, and run it again.</li>
<li>In <code>du-lieu-dashboard.json</code>, change the state of bug 203 to <code>Closed</code> (add closed and started dates); run <code>04-dashboard.mjs</code> and see how the Query Tile colour changes.</li>
<li>In <code>du-lieu-ke-hoach.json</code>, move ticket 304 to iteration <code>S10</code>; run <code>05-ke-hoach-nhieu-doi.mjs</code> until the dependency line #303 → #304 says "ổn" (fine).</li>
<li>(With an Azure DevOps organization) Do the lab above through a branch and a pull request (no direct push to <code>main</code>): attach the docs gate, open PR A (only <code>src/</code> changed) and PR B (both <code>src/</code> and <code>docs/</code> changed) and record whether the gate blocks or passes; open a wiki page that holds a relative link and click it; ask a friend (or a test account at Stakeholder level) to open your dashboard and wiki.</li>
</ol><p><strong>Done when:</strong> step 1 prints "tổng liên kết hỏng: 0" (total broken links: 0) with no team-rule warnings left; steps 2 and 3 give the new result you predicted before running.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Wiki</span><span class="v">A set of Markdown pages stored in git, with edit history.</span></div>
<div class="kv"><span class="k">Code wiki</span><span class="v">A Markdown folder in a code repo mapped as a wiki; edited through PRs.</span></div>
<div class="kv"><span class="k">.order file</span><span class="v">A file in each wiki folder that sets page order; without it pages sort A→Z.</span></div>
<div class="kv"><span class="k">Dashboard</span><span class="v">A page of widgets that take data from queries, builds and tests.</span></div>
<div class="kv"><span class="k">Widget</span><span class="v">One tile on a dashboard: a count, a chart, a list or Markdown text.</span></div>
<div class="kv"><span class="k">Delivery Plan</span><span class="v">A multi-team calendar by sprint, with dependencies and progress rollup.</span></div>
<div class="kv"><span class="k">Predecessor/Successor</span><span class="v">A link type between two tickets used to draw dependencies on the plan.</span></div>
<div class="kv"><span class="k">Definition of Done</span><span class="v">The list of conditions for calling a ticket done, agreed by the team.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Clients see three things: the wiki (long-lived text), the dashboard (today's status), the Delivery Plan (a multi-team calendar); they read data from git, tickets, builds and iterations.</li>
<li>Use a code wiki for technical documents because it is edited through pull requests like code; page order comes from <code>.order</code> files; a parent folder with no file of its own shows blank.</li>
<li>Dashboards follow the viewer's permissions — check with an account like the client's; a green build does not prove the service runs.</li>
<li>Azure CLI has <code>az devops wiki</code> but no dedicated command for dashboards/delivery plans (per the 2.93.0 help); dashboards can be read through REST.</li>
<li>A Delivery Plan shows only tickets whose iteration has dates; Target Date overrides the iteration end date; dependencies need Predecessor/Successor links.</li>
<li>With one person and one VPS a README and a smoke test are enough; you need these things when a second person must look without asking you.</li>
</ul>
<p>📌 Further reading:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/project/wiki/provisioned-vs-published-wiki" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Provisioned wiki vs. published as code wiki</span><span class="lc-sub">The official comparison of the two wiki kinds and how page order is managed.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/project/wiki/wiki-file-structure" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Wiki Git repository files and file structure</span><span class="lc-sub">File name rules, .order, .attachments and the size limits.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/report/dashboards/dashboards" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Create and manage dashboards</span><span class="lc-sub">Team and project dashboards, permissions, limits and troubleshooting.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/report/dashboards/widget-catalog" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Widget catalog</span><span class="lc-sub">The built-in widgets for Boards, Repos, Pipelines and Test Plans.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/plans/review-team-plans" target="_blank" rel="noopener">
  <span class="lc-ico">🗓</span>
  <span class="lc-body"><span class="lc-title">Review team Delivery Plans</span><span class="lc-sub">Requirements, limits, dependencies and how to read a multi-team plan.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/organizations/settings/about-teams-and-settings" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">About teams and Agile tools</span><span class="lc-sub">How to split teams, area paths and the tools each team gets.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.4 · Wiki, dashboard và quy trình đội</span>
<h2>Khách không đọc mã của bạn — họ đọc wiki, nhìn dashboard và xem kế hoạch giao hàng</h2>
<p class="lead">Ba bài trước dạy bạn làm việc đúng quy trình: phiếu, pull request, truy vết. Bài này dạy phần còn lại — <em>cách đội cho khách thấy công việc đó</em>: một wiki nằm trong git như mã, một dashboard (bảng điều khiển) cho biết tiến độ và chất lượng, và một Delivery Plan (kế hoạch giao hàng) cho nhiều đội cùng nhìn một lịch. Học xong bạn dựng được cả ba trên tổ chức Azure DevOps của mình và biết chỗ nào chúng nói dối nếu không ai chăm.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-8-4-wiki-dashboard/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-8-4-wiki-dashboard/</code> rồi gõ.</p></div>

<h3>Tuần đầu thực tập: khách mở một đường link lúc họp (tình huống giả định)</h3>
<p>Bạn là intern DevOps ở dự án của khách hàng Nhật. Buổi họp tuần, chị PM chia sẻ màn hình: "Mời anh chị xem dashboard dự án." Khách hỏi ba câu liền nhau: "Sprint này xong bao nhiêu?", "Tại sao ô test đỏ?", "Tính năng cổng IoT trễ có kéo theo màn hình điều khiển trễ không?" Nếu đội chỉ có Boards và Pipelines, mỗi câu hỏi là một lần mở ba tab và nói "để em kiểm tra lại". Nếu đội đã dựng wiki, dashboard và kế hoạch, mỗi câu hỏi là một cú bấm. Công việc của intern ở tuần đầu thường là <em>giữ những thứ đó đúng</em>: sửa link wiki hỏng, đổi ngưỡng màu, thêm một widget. Bài này nói cách làm.</p>

<h3>Liên tưởng: sảnh, phòng họp và sổ tay của công trường</h3>
<p>Một công trường xây nhà có ba thứ dành cho chủ đầu tư. <strong>Sổ tay công trường</strong> (wiki): bản vẽ, quy trình, ai chịu trách nhiệm phần nào — sổ phải có lịch sử sửa, ai sửa gì khi nào. <strong>Bảng điện tử ở sảnh</strong> (dashboard): hôm nay đổ bê tông xong tầng mấy, bao nhiêu lỗi nghiệm thu còn mở — nhìn ba giây là hiểu. <strong>Bản đồ tiến độ nhiều hạng mục</strong> (delivery plan): phần điện chờ phần thô xong mới vào được. Chủ đầu tư không vào xưởng xem thợ hàn; họ nhìn ba thứ này. Khách của công ty outsourcing cũng vậy.</p>

<div class="callout ok"><p>Nhắc lại từ ba bài trước trong chương — <a href="/courses/azure-devops/learn?lessonSlug=azd-8-1-boards">8.1 Boards</a> (work item, truy vấn, dashboard ở mức "truy vấn đã lưu cộng cách vẽ", quyền Stakeholder), <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2 Repos</a> (branch policy, build validation) và <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">8.3 truy vết</a> (báo cáo sprint từ chuỗi phiếu–commit–PR–run). Bài này <strong>không</strong> dạy lại; nó dùng chúng làm nguyên liệu. Về viết tài liệu nói chung (README, ADR) xem khoá <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-1-readme">Agile teamwork — 5.1 README</a>.</p></div>

<h3>Ba thứ khách nhìn thấy, và mỗi thứ trả lời câu hỏi gì</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Wiki</span><span class="lz-v">"Hệ thống này gồm gì, vận hành ra sao, đã quyết định gì và vì sao?" — văn bản sống lâu, lưu trong git.</span></div>
<div class="lz-layer"><span class="lz-k">Dashboard</span><span class="lz-v">"Hôm nay tình hình thế nào?" — số liệu lấy từ truy vấn, build, test; làm mới liên tục.</span></div>
<div class="lz-layer"><span class="lz-k">Delivery Plan</span><span class="lz-v">"Khi nào có gì, đội nào đợi đội nào?" — lịch nhiều đội theo sprint.</span></div>
<div class="lz-layer"><span class="lz-k">Quy trình đội (team)</span><span class="lz-v">Area path, iteration, thoả thuận làm việc — nền để ba thứ trên có dữ liệu đúng.</span></div>
</div>
<p>Ba thứ đều đọc dữ liệu do bạn nhập ở nơi khác: wiki đọc từ git, dashboard đọc từ phiếu/build/test, kế hoạch đọc từ phiếu và iteration. Rác vào thì bảng đẹp cũng ra rác. Vì vậy bài đi từ cái ít phụ thuộc nhất (wiki) tới cái phụ thuộc nhiều nhất (kế hoạch nhiều đội).</p>

<h3>Wiki: hai kiểu, cùng nằm trong một kho git</h3>
<p>Azure DevOps có hai kiểu wiki, theo trang "Provisioned wiki vs. published as code wiki". Cả hai đều lưu nội dung trong kho git; khác nhau ở chỗ bạn sửa ở đâu.</p>
<table>
<thead><tr><th>Tiêu chí</th><th>Project wiki (provisioned — dựng sẵn)</th><th>Code wiki (published as code — công bố từ mã)</th></tr></thead>
<tbody>
<tr><td>Trang nằm ở đâu</td><td>Một kho riêng tên <code>&lt;TênDựÁn&gt;.wiki</code>, nhánh gốc <code>wikiMain</code></td><td>Một thư mục Markdown ngay trong kho mã của bạn, ánh xạ một nhánh</td></tr>
<tr><td>Sửa thế nào</td><td>Trong mục Wiki > Pages trên web, hoặc clone kho wiki</td><td>Như sửa mã: nhánh, commit, pull request trong Repos</td></tr>
<tr><td>Thứ tự trang</td><td>Azure tự quản khi bạn kéo-thả trong cây</td><td>Bạn tự giữ tệp <code>.order</code></td></tr>
<tr><td>Nhiều wiki / nhiều phiên bản</td><td>Không</td><td>Có: công bố tối đa 10 nhánh cho một code wiki</td></tr>
<tr><td>Hợp với</td><td>Ghi chú nhanh, trang của PM/BA</td><td>Tài liệu kỹ thuật cần review cùng mã</td></tr>
</tbody>
</table>
<p>Với dự án outsourcing, tôi khuyên code wiki cho tài liệu kỹ thuật: ai đổi API thì đổi tài liệu trong <em>cùng pull request</em>, và người review thấy cả hai. Nhánh được công bố tự cập nhật: "đầu nhánh được ánh xạ vào wiki; mọi thay đổi trong nhánh và thư mục đã chọn tự hiện ra, không cần quy trình nào khác" (theo trang publish-repo-to-wiki).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sửa Markdown</span><span class="lz-d">Trên nhánh riêng, cùng chỗ với mã đổi API.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Pull request</span><span class="lz-d">Review cả mã lẫn tài liệu; build validation chạy cổng tài liệu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gộp vào main</span><span class="lz-d">Policy nhánh (8.2) bảo vệ main như bảo vệ mã.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Wiki tự cập nhật</span><span class="lz-d">Nhánh đã công bố hiện thẳng ra wiki cho khách.</span></div>
</div>

<h3>Cấu trúc tệp wiki: tên tệp là địa chỉ, <code>.order</code> là mục lục</h3>
<p>Theo trang "Wiki Git repository files and file structure": mỗi trang là một tệp <code>.md</code>; trang có trang con thì có thêm <strong>thư mục cùng tên</strong>; mỗi thư mục có tệp <code>.order</code> ghi thứ tự; ảnh và tệp đính kèm nằm ở <code>.attachments</code>. Không có <code>.order</code> thì xếp A→Z theo tên tệp. Dấu gạch nối <code>-</code> trong tên tệp là dấu cách trong tiêu đề trang (<code>How-to-contribute.md</code> là trang "How to contribute"). Giới hạn đáng nhớ: đường dẫn đầy đủ tới tệp ≤ 235 ký tự, tên tệp phân biệt hoa thường, kích thước một trang ≤ 18 MB, một tệp đính kèm ≤ 19 MB.</p>
<p>Đây là wiki mẫu của LabFlow — thật sự là các tệp trong thư mục <code>wiki-mau/</code> của bài. Tệp <code>.order</code> gốc:</p>
<pre><code class="language-text">Trang-chu
Kien-truc
Van-hanh
Quyet-dinh</code></pre>
<p>Một trang có dùng các "cú pháp riêng của wiki" mà tài liệu Markdown guidance liệt kê: <code>[[_TOC_]]</code> sinh mục lục trang, <code>[[_TOSP_]]</code> sinh bảng trang con (cả hai phân biệt hoa thường), sơ đồ Mermaid trong khối <code>::: mermaid</code> (hỗ trợ cú pháp giới hạn), và <code>#101</code> tạo liên kết tới work item 101:</p>
<pre><code class="language-text"># Sơ đồ hệ thống

::: mermaid
graph LR
  Khach --&gt; Web
  Web --&gt; API
  API --&gt; CSDL
:::

Việc được yêu cầu bởi #101 và #102.</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thư mục cha chỉ chứa thư mục con.</strong> Tài liệu cảnh báo: nếu thư mục cha không có tệp nào của riêng nó, wiki hiển thị thư mục cha <em>trống</em> dù thư mục con có Markdown. Luôn để ít nhất một tệp (như <code>.order</code> hoặc trang cha <code>Kien-truc.md</code>) cạnh thư mục con. Bẫy liên quan: đừng đặt dấu cách trong tên tệp — dùng gạch nối.</p></div>

<h3>Chạy thử 1 — đọc cây wiki của LabFlow (mô phỏng, nhìn thấy)</h3>
<p>Chương trình <code>02-wiki-cau-truc.mjs</code> đọc đúng thư mục <code>wiki-mau/</code>, áp các quy tắc ở trên và in cây trang. <strong>Đây là mô phỏng, không phải Azure DevOps</strong>: nó giữ quy tắc thứ tự <code>.order</code>, gạch nối thành dấu cách và giới hạn 235 ký tự (với một địa chỉ kho giả định); nó bỏ qua phần hiển thị thật. Hai cảnh báo cuối là <em>luật của đội</em> do bài thêm vào — Azure không báo như vậy. Trang không có trong <code>.order</code> được xếp cuối là giả định của bài; hãy tự kiểm Azure xử lý ra sao trong lab.</p>
<div class="callout warn"><p><strong>Phép kiểm liên kết ở đây chỉ là quy ước của đội.</strong> Chương trình chỉ hỏi "tệp được trỏ tới có tồn tại trong thư mục không", với đường dẫn <em>tương đối</em> kiểu <code>../Kien-truc/So-do-he-thong.md</code>. Bài <em>chưa kiểm</em> trên Azure DevOps thật xem cách viết đó có bấm được hay không: wiki Azure thường dùng đường dẫn <em>tuyệt đối từ gốc wiki</em>, không đuôi <code>.md</code>, kiểu <code>/Kien-truc/So-do-he-thong</code>. Vì vậy "Chạy thử 1 báo 0 liên kết hỏng" <strong>không chứng minh</strong> link bấm được trên wiki. Việc bạn phải làm: sau khi công bố wiki ở lab, mở trang chứa liên kết trên web và bấm thử; nếu không bấm được, đổi sang dạng tuyệt đối rồi sửa luật kiểm cho khớp.</p></div>
<pre><code class="language-bash">node chay/azd-8-4-wiki-dashboard/02-wiki-cau-truc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure DevOps thật) — quy tắc theo trang wiki-file-structure
- Trang chu   (Trang-chu.md, đường dẫn 74 ký tự)
- Kien truc   (Kien-truc.md, đường dẫn 74 ký tự)
  - So do he thong   (Kien-truc/So-do-he-thong.md, đường dẫn 89 ký tự)
- Van hanh   (Van-hanh.md, đường dẫn 73 ký tự)
  - Runbook API 5xx   (Van-hanh/Runbook-API-5xx.md, đường dẫn 89 ký tự)
  - Check sau deploy   (Van-hanh/Check-sau-deploy.md, đường dẫn 90 ký tự)
- Quyet dinh   (Quyet-dinh.md, đường dẫn 75 ký tự)
  - ADR 001 chon app service   (Quyet-dinh/ADR-001-chon-app-service.md, đường dẫn 100 ký tự)
- Phu luc chua vao order   (Phu-luc-chua-vao-order.md, đường dẫn 87 ký tự)
--- cảnh báo của luật đội
[luật đội] "Phu-luc-chua-vao-order" có tệp nhưng KHÔNG nằm trong .order
[luật đội] liên kết hỏng trong Van-hanh/Check-sau-deploy.md: Khong-co-trang-nay.md
tổng liên kết hỏng: 1</div>
<p>Hai dòng cuối là lý do nên có cổng tự động: một trang quên vào <code>.order</code> và một liên kết hỏng là loại lỗi con người bỏ sót trong review.</p>

<h3>Wiki "như mã": cổng chặn đổi mã mà không đổi tài liệu</h3>
<p>Wiki nằm trong git nên áp được mọi thứ bạn đã biết ở 8.2. Ví dụ một luật đơn giản của đội: <em>pull request có đổi <code>src/</code> mà không đổi <code>docs/</code> thì bị chặn</em>. Đây là luật của đội, không phải tính năng của Azure; cài bằng một script nhỏ rồi gắn pipeline vào branch policy "Build validation". Script (đã qua <code>shellcheck</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cổng "đổi API thì phải đổi tài liệu": nhận hai mốc git (gốc, ngọn). Thoát 1 nếu có tệp đổi trong src/ mà không có tệp nào đổi trong docs/.
set -euo pipefail
goc="&#36;{1:?thiếu mốc gốc}"
ngon="&#36;{2:?thiếu mốc ngọn}"
doi="$(git diff --name-only "$goc" "$ngon")"
co_src=0
co_docs=0
while IFS= read -r tep; do
  case "$tep" in
    src/*) co_src=1 ;;
    docs/*) co_docs=1 ;;
    *) ;;
  esac
done &lt;&lt;&lt; "$doi"
if [ "$co_src" -eq 1 ] &amp;&amp; [ "$co_docs" -eq 0 ]; then
  echo "CHẶN: đổi src/ nhưng không đổi docs/"
  exit 1
fi
echo "QUA: src=$co_src docs=$co_docs"</code></pre>
<p>Chạy thật với git thật: <code>03-git-cong-tai-lieu.mjs</code> dựng một kho tạm, tạo bốn commit rồi chạy script trên từng commit. Hai điểm cần để ý: commit "sửa lỗi tính giờ" bị chặn dù đúng là chỉ sửa lỗi, và commit đổi script build thì qua vì không thuộc <code>src/</code> hay <code>docs/</code> — luật đội luôn có ngoại lệ, phải bàn trước.</p>
<div class="out">thêm route /rooms (đổi src + docs)
  -&gt; QUA: src=1 docs=1 (mã thoát 0)
sửa lỗi tính giờ (chỉ đổi src)
  -&gt; CHẶN: đổi src/ nhưng không đổi docs/ (mã thoát 1)
sửa chính tả trong tài liệu (chỉ đổi docs)
  -&gt; QUA: src=0 docs=1 (mã thoát 0)
đổi script build (không phải src, docs)
  -&gt; QUA: src=0 docs=0 (mã thoát 0)</div>
<p>Pipeline gắn vào policy (YAML). <code>System.PullRequest.targetBranchName</code> chỉ có khi bản build chạy vì một PR chịu branch policy (theo trang predefined variables), nên pipeline này đặt <code>trigger: none</code> và chỉ chạy qua policy. <code>fetchDepth: 0</code> lấy đủ lịch sử để so với nhánh đích. Demo git ở trên chứng minh script đúng; YAML dưới đây được js-yaml đọc lại, còn việc Azure chạy nó thật thì cần tổ chức của bạn (lab phía dưới).</p>
<p><strong>Chưa chạy trên Azure thật, lab phải xác nhận:</strong> cả cổng dựa vào giả định rằng bản build của PR có sẵn tham chiếu <code>origin/&lt;nhánh đích&gt;</code> sau khi checkout với <code>fetchDepth: 0</code>, và biến <code>System.PullRequest.targetBranchName</code> có giá trị. Nếu bước "Đổi src thì phải đổi docs" lỗi kiểu <code>unknown revision</code> hoặc <code>ambiguous argument</code>, thêm tạm một bước in ra rồi đọc log: <code>git branch -r</code> (có dòng <code>origin/main</code> không?) và <code>echo $(System.PullRequest.targetBranchName)</code> (rỗng nghĩa là build không chạy qua branch policy, ví dụ bạn bấm chạy tay). Đừng đoán, hãy đọc log.</p>
<pre><code class="language-yaml"># Cổng tài liệu cho pull request: gắn pipeline này vào branch policy "Build validation" (xem bài 8.2).
trigger: none

pool:
  vmImage: ubuntu-latest

steps:
  - checkout: self
    fetchDepth: 0
  - script: ./docs-gate.sh origin/$(System.PullRequest.targetBranchName) HEAD
    displayName: Đổi src thì phải đổi docs
  - script: echo "Wiki công bố từ nhánh main; tài liệu này đã được review cùng mã."
    displayName: Nhắc nhẹ</code></pre>
<div class="out">js-yaml đọc được. Khoá cấp cao: trigger, pool, steps
trigger = "none" | pool.vmImage = ubuntu-latest
MÔ PHỎNG thay macro (PR vào main):
  bước 1: checkout self (fetchDepth 0)
  bước 2: script — Đổi src thì phải đổi docs
    lệnh: ./docs-gate.sh origin/main HEAD
  bước 3: script — Nhắc nhẹ
    lệnh: echo "Wiki công bố từ nhánh main; tài liệu này đã được review cùng mã."</div>
<p>Dòng "MÔ PHỎNG thay macro" chỉ là phép thay <code>$( )</code> đơn giản trên giá trị mẫu — không phải trình thông dịch của Azure Pipelines (macro, <code>&#36;{{ }}</code> và <code>$[ ]</code> sẽ học ở 9.2).</p>

<h3>Dashboard: team hay project, và ai sửa được</h3>
<p>Dashboard là trang các <strong>widget</strong> (ô thông tin) — 8.1 đã nói bản chất "truy vấn đã lưu cộng cách vẽ". Ở đây là phần dùng cho khách, theo trang dashboards:</p>
<ul>
<li><strong>Team dashboard</strong> thuộc một đội, thành viên đội thường sửa được. <strong>Project dashboard</strong> thuộc cả dự án; người tạo là chủ và đặt quyền sửa. Khi tạo dự án, Azure DevOps tạo sẵn đội mặc định và dashboard <em>Overview</em>.</li>
<li>Quyền: mọi thành viên Project Valid Users <em>xem</em> được dashboard; tạo/sửa cần là thành viên đội và ít nhất mức Basic, hoặc quyền sửa cụ thể. Xoá một dashboard cần quyền Delete trên chính dashboard đó, thường là chủ dashboard hoặc quản trị dự án (bài chưa đối chiếu bảng quyền chi tiết nên đừng chép thành "phải là Project Collection Administrators"; xem bảng quyền trên trang dashboards của Microsoft).</li>
<li>Mỗi dự án tối đa 500 dashboard. Tự làm mới thường mỗi 5 phút — bật cho màn hình treo tường, đừng bật bừa trên nhiều dashboard.</li>
<li><strong>Dữ liệu trên widget tuân theo quyền của người đang xem.</strong> Người không có quyền với một area path sẽ không thấy các phiếu thuộc area path đó trong widget truy vấn.</li>
<li>Widget Analytics chỉ chạy khi đã bật Analytics.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dashboard "đẹp với bạn, trống với khách".</strong> Bạn dựng dashboard bằng tài khoản quản trị, mọi ô đầy số. Khách đăng nhập bằng tài khoản có quyền hẹp (Stakeholder, hoặc thiếu quyền area path) thì ô thì trống, ô thì số khác. Họ kết luận "dự án không minh bạch". Cách tránh: trước buổi họp, <em>xem thử bằng một tài khoản giống khách</em>, và đặt quyền area path có chủ đích.</p><p><strong>Wiki cũng có "khách thấy khác mình".</strong> Stakeholder <em>đọc</em> được wiki, nhưng muốn <em>sửa</em> trang thì cần mức truy cập Basic trở lên và quyền Contribute trên kho chứa wiki (với code wiki, đó là kho git thường, nên cùng branch policy 8.2). Một góp ý "em sửa giúp một lỗi chính tả" của khách vì thế có thể bị từ chối mà không rõ lý do. Cách tránh: kiểm bằng đúng tài khoản của khách ở cả hai việc, đọc và sửa, rồi nói trước cho họ biết họ làm được gì.</p></div>

<h3>Tiến độ và chất lượng: chọn widget theo câu hỏi, không theo màu mè</h3>
<p>Danh mục widget (widget catalog) chia theo dịch vụ. Dưới đây là các widget bạn dùng nhiều nhất cho khách, ghép với câu hỏi họ hỏi:</p>
<table>
<thead><tr><th>Câu hỏi của khách</th><th>Widget</th><th>Nó cho thấy</th></tr></thead>
<tbody>
<tr><td>"Còn bao nhiêu bug?"</td><td>Query Tile</td><td>Số kết quả của một truy vấn đã lưu; có thể đổi màu theo số lượng</td></tr>
<tr><td>"Sprint này xong chưa?"</td><td>Sprint Overview, Sprint Burndown</td><td>Đếm điểm câu chuyện hoặc số phiếu; việc còn lại theo ngày</td></tr>
<tr><td>"Giao nhanh cỡ nào?"</td><td>Velocity, Lead Time, Cycle Time</td><td>Điểm xong mỗi sprint; thời gian từ lúc tạo (lead) hoặc từ lúc bắt đầu làm (cycle) tới lúc đóng</td></tr>
<tr><td>"Build có ổn không?"</td><td>Build History</td><td>Một cột mỗi lần chạy: xanh là xong, đỏ là lỗi, vàng là xong nhưng không có test</td></tr>
<tr><td>"Test có đang tệ đi không?"</td><td>Test Results Trend</td><td>Xu hướng đạt/lỗi và thời gian test theo thời gian</td></tr>
<tr><td>"Yêu cầu nào đã được test?"</td><td>Requirements quality</td><td>Yêu cầu ↔ kết quả test gần nhất, thấy cả yêu cầu chưa có test</td></tr>
<tr><td>"Bản mới đã tới môi trường nào?"</td><td>Deployment status</td><td>Trạng thái deploy và tỉ lệ test đạt qua các môi trường</td></tr>
</tbody>
</table>
<p>Và các widget thông tin: <strong>Markdown</strong> (mục tiêu, ngày quan trọng, đường dẫn tới wiki — có thể trỏ tới một tệp trong kho), <strong>Embedded Webpage</strong>. Tên và bộ widget đổi theo thời gian — mở trang widget catalog để tra bản hiện hành.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nguồn dữ liệu</div><div class="lz-nsub">Phiếu (Boards), build và test (Pipelines), mã và PR (Repos).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Truy vấn / Analytics</div><div class="lz-nsub">Truy vấn đã lưu hoặc dữ liệu Analytics — nơi định nghĩa "bug đang mở" nghĩa là gì.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Widget</div><div class="lz-nsub">Cách vẽ: ô đếm, đồ thị, danh sách. Cùng truy vấn vẽ được nhiều kiểu.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dashboard + quyền</div><div class="lz-nsub">Gom widget thành một trang cho một đối tượng; người xem chỉ thấy phần dữ liệu họ có quyền.</div></div></div>
</div>

<h3>Chạy thử 2 — một dashboard thu nhỏ từ dữ liệu giả (mô phỏng, nhìn thấy)</h3>
<p><code>04-dashboard.mjs</code> đọc <code>du-lieu-dashboard.json</code> (<strong>dữ liệu giả</strong> của "Sprint 7") và in từng widget bằng chữ. Nó giữ ý nghĩa widget theo widget catalog (lead time tính từ lúc tạo, cycle time từ lúc bắt đầu làm; build vàng là xong nhưng không có test); <em>ngưỡng màu và dòng "KIỂM CHÉO" là luật của đội</em>. Con số ở đây là số học trên dữ liệu giả, không phải số đo của dự án nào.</p>
<div class="out">MÔ PHỎNG (không phải dashboard của Azure DevOps) — dữ liệu giả, Sprint 7

[Query Tile] Bug đang mở (State &lt;&gt; Closed)
  3 bug  -&gt; màu VÀNG (ngưỡng của đội: ≤1 xanh, ≤3 vàng, còn lại đỏ)

[Build History] mỗi dòng một lần chạy
  run 41  XANH  ####### 6.5 phút
  run 42  XANH  ####### 6.8 phút
  run 43  ĐỎ    ### 3.1 phút
  run 44  XANH  ####### 7 phút
  run 45  VÀNG  ##### 5.2 phút
  run 46  XANH  ####### 6.9 phút

[Test Results Trend] tỉ lệ đạt theo ngày
  08/12  đạt 118/120 = 98.3%
  09/12  đạt 121/125 = 96.8%
  10/12  đạt 125/125 = 100.0%

[Sprint Overview] đếm điểm câu chuyện (User Story)
  xong 11/24 điểm; phiếu Closed 3/5

[Lead time / Cycle time] các phiếu Closed (số ngày dương lịch)
  #101  lead 17 ngày  cycle 10 ngày
  #102  lead 18 ngày  cycle 4 ngày
  #105  lead 18 ngày  cycle 6 ngày
  #204  lead 2 ngày  cycle 1 ngày
  trung bình: lead 13.8 ngày, cycle 5.3 ngày

[Requirements quality] yêu cầu ↔ test gần nhất
  #101  passed
  #102  failed
  #103  CHƯA CÓ TEST
  #105  passed

[KIỂM CHÉO của đội] build xanh có nghĩa production chạy được không?
  staging: run 46 build xanh, smoke-test qua
  production: run 44 build xanh, smoke-test KHÔNG QUA  &lt;-- xanh nhưng chưa chắc chạy</div>
<p>Hai chi tiết đáng đọc kỹ. Thứ nhất: yêu cầu #103 "chưa có test" và #102 "failed" — nếu dashboard chỉ có Sprint Overview thì không ai thấy. Thứ hai: dòng cuối — production có build xanh nhưng smoke-test <em>không qua</em>. Build History xanh chỉ nói "pipeline chạy xong", không nói "dịch vụ đang chạy được". Dashboard nên đặt kết quả kiểm sau deploy cạnh Build History, không thay thế nó.</p>

<h3>Dashboard cho khách: ít ô, đúng người, và không tự nhìn đẹp quá</h3>
<ul>
<li><strong>Một dashboard một đối tượng.</strong> Tài liệu khuyên mỗi dashboard một kịch bản (tình trạng, phân loại lỗi, sức khoẻ sprint). Dashboard của đội (chi tiết, nhiều ô) khác dashboard cho khách (5–7 ô trả lời bốn câu hỏi: xong bao nhiêu, còn lỗi gì, build/test ra sao, bản nào ở đâu).</li>
<li><strong>Tên ô nói được nghĩa.</strong> "Bug mở (cần xử lý trước thứ Sáu)" hơn "Query 7".</li>
<li><strong>Thước đo bị lợi dụng.</strong> Nếu velocity trở thành chỉ tiêu đánh giá người thì đội sẽ ước lượng cao lên. Dùng velocity để dự báo, không để so sánh đội này với đội kia.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào một widget xanh.</strong> Màu xanh của Build History là điều kiện cần, không phải điều kiện đủ. Mục "Góc sự cố" dưới đây là một lần build xanh, đẩy xanh, tráo xanh mà API chết bảy phút. Cách tránh: thêm một ô phản ánh <em>sức khoẻ lúc chạy</em> (smoke-test sau deploy, cảnh báo ở bài 7.3).</p></div>

<h3>Dashboard cũng có thể đọc bằng lệnh</h3>
<p>Kiểm tra thật trên máy soạn (chỉ <code>--help</code>, không chạm tài khoản): Azure CLI 2.93.0 với extension <code>azure-devops</code> có nhóm <code>az devops wiki</code> (create, delete, list, show, và nhóm page), nhưng <strong>không có lệnh riêng cho dashboard hay delivery plan</strong> — hai số 0 dưới là số dòng khớp từ khoá. Với dashboard, bạn gọi REST qua <code>az devops invoke</code>, cú pháp theo trang "Dashboards - List" của REST API (<code>GET …/{project}/{team}/_apis/dashboard/dashboards</code>).</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# CHẠY THẬT: chỉ --help (không đăng nhập, không gọi tài khoản), trích vài dòng
export AZURE_CONFIG_DIR=tmp/azure-trong
echo "== az devops wiki (nhóm lệnh)"
az devops wiki --help 2&gt;&amp;1 | grep -E '^    (page|create|delete|list|show) '
echo "== az devops wiki create: cờ chính"
az devops wiki create --help 2&gt;&amp;1 | grep -E '^    --(mapped-path|name|repository|type|version) '
echo "== az devops wiki page"
az devops wiki page --help 2&gt;&amp;1 | grep -E '^    (create|delete|show|update) '
echo "== có lệnh nào tên dashboard hoặc delivery trong az devops / az boards không? (đếm số dòng khớp)"
az devops --help 2&gt;&amp;1 | grep -ciE 'dashboard|delivery'
az boards --help 2&gt;&amp;1 | grep -ciE 'dashboard|delivery'
echo "== az devops invoke: cờ để gọi REST bất kỳ"
az devops invoke --help 2&gt;&amp;1 | grep -E '^    --(area|resource|route-parameters|api-version|http-method) '
az version 2&gt;&amp;1 | grep -E '"azure-cli"'</code></pre>
<div class="out">== az devops wiki (nhóm lệnh)
    page   : Manage wiki pages.
    create : Create a wiki.
    delete : Delete a wiki.
    list   : List all the wikis in a project or organization.
    show   : Show details of a wiki.
== az devops wiki create: cờ chính
    --mapped-path          : [Required for codewiki type] Mapped path of the new wiki e.g. '/' to
    --name                 : Name of the new wiki.
    --repository -r        : [Required for codewiki type] Name or ID of the repository to publish
    --type --wiki-type     : Type of wiki to create.  Allowed values: codewiki, projectwiki.
    --version -v           : [Required for codewiki type] Repository branch name to publish the code
== az devops wiki page
    create : Add a new page.
    delete : Delete a page.
    show   : Get the content of a page or open a page.
    update : Edit a page.
== có lệnh nào tên dashboard hoặc delivery trong az devops / az boards không? (đếm số dòng khớp)
0
0
== az devops invoke: cờ để gọi REST bất kỳ
    --api-version          : The version of the API to target.  Default: 5.0.
    --area                 : The area to find the resource.
    --http-method          : Specifies the method used for the request.  Allowed values: DELETE,
    --resource             : The name of the resource to operate on.
    --route-parameters     : Specifies the list of route parameters.
  "azure-cli": "2.93.0",</div>
<p>Có nghĩa là "dashboard như mã" ở Azure DevOps hiện không phải một lệnh <code>az</code> quen thuộc: bạn dựng bằng giao diện, và nếu cần lưu lại thì dùng REST. Đó là khác biệt với wiki (git, review được) và với hạ tầng Bicep/Terraform (bài 10).</p>

<h3>Delivery Plan: một lịch cho nhiều đội</h3>
<p>Theo trang "Review team Delivery Plans": kế hoạch giao hàng là <em>lịch</em> các phiếu mà nhiều đội dự định giao, xếp theo sprint (iteration path). Nó giúp "bám mục tiêu của tổ chức mà mỗi đội vẫn tự chủ". Dùng để: xem nhiều backlog và đội (cả từ nhiều dự án), thêm Epic/portfolio backlog, kéo-thả đổi ngày, xem phụ thuộc, xem cộng dồn tiến độ (rollup) của Feature/Epic, và cho Stakeholder xem.</p>
<p>Điều kiện để một phiếu hiện trên kế hoạch (theo hai trang review/add-edit): backlog của đội đã bật; mỗi đội đã chọn sprint; phiếu có iteration path <em>và</em> iteration có ngày bắt đầu/kết thúc — thiếu ngày thì phiếu không hiện; hoặc phiếu có Start Date và Target Date. Phụ thuộc chỉ vẽ khi hai phiếu nối bằng liên kết Predecessor/Successor. Giới hạn: trang review nói xem tối đa 20 backlog của đội; trang add-edit nói chọn tối đa 15 đội — hai trang không khớp nhau, hãy kiểm lúc dùng.</p>
<p>Bài học từ tài liệu: dùng <strong>cùng lịch sprint</strong> cho các đội nếu có thể; dùng cùng sprint cho Story, Feature và Epic; <strong>đừng dùng cả Iteration lẫn Target Date</strong> vì Target Date luôn đè ngày kết thúc của iteration; và tránh hai đội cùng sở hữu một area path.</p>

<h3>Chạy thử 3 — kế hoạch ba đội và một phụ thuộc bị lệch (mô phỏng, nhìn thấy)</h3>
<p><code>05-ke-hoach-nhieu-doi.mjs</code> đọc <code>du-lieu-ke-hoach.json</code> (<strong>dữ liệu giả</strong>) và vẽ ô lịch theo sprint. Mô phỏng giữ ba quy tắc ở trên (iteration phải có ngày, Target Date đè ngày kết thúc, phụ thuộc theo Predecessor/Successor) và bỏ qua giao diện thật. Phép kiểm "successor bắt đầu trước khi predecessor kết thúc" là <em>luật của bài</em>, không phải tính năng Azure.</p>
<div class="out">MÔ PHỎNG (không phải Delivery Plans của Azure DevOps) — quy tắc theo trang review-team-plans
Đội/Phiếu                         S7   S8   S9   S10  
# API
  #301 API đặt phòng              ███  ·    ·    ·    
  #303 Cổng thu dữ liệu IoT       ███  ███  ███  ·    
# Web
  #302 Màn hình đặt phòng         ·    ███  ·    ·    
  #304 Bảng điều khiển IoT        ·    ███  ·    ·    
# Data
  #306 Kho dữ liệu báo cáo        ·    ███  ███  ·      (!) dùng cả Iteration và Target Date
--- không hiện trên kế hoạch
  #305 Báo cáo sử dụng phòng: iteration S11 chưa có ngày bắt đầu/kết thúc
--- [luật đội] kiểm phụ thuộc
  #301 -&gt; #302: predecessor kết thúc 2026-12-14, successor bắt đầu 2026-12-15 =&gt; ổn
  #303 -&gt; #304: predecessor kết thúc 2027-01-05, successor bắt đầu 2026-12-15 =&gt; XUNG ĐỘT LỊCH</div>
<p>Đọc kết quả: phiếu #305 biến mất khỏi lịch vì sprint S11 chưa có ngày; #306 hiện nhưng dùng cả Iteration lẫn Target Date nên bị đánh dấu; và #304 (màn hình điều khiển IoT) bắt đầu trước khi #303 (cổng IoT) xong — đây chính là câu hỏi thứ ba của khách ở đầu bài.</p>

<h3>Quy trình đội: nền dữ liệu cho cả ba thứ</h3>
<p>Theo trang "About teams and Agile tools": khi một đội vượt quá khoảng 6–9 người, hãy cân nhắc tách thành hai đội; mỗi đội có area path (đội chọn những area path nào thì backlog và board của đội hiện những phiếu đó), backlog, board và dashboard riêng. Đội quản lý chọn nhiều area path của các đội con để xem Feature/Epic. Dự án mới có đội mặc định mang tên dự án. Một đội chọn tối đa 300 area path.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chốt đội và area path</span><span class="lz-d">Mỗi đội một vùng việc rõ, không hai đội cùng sở hữu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chốt lịch sprint chung</span><span class="lz-d">Iteration có ngày bắt đầu/kết thúc, dùng cho mọi đội.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chốt thoả thuận làm việc</span><span class="lz-d">Viết vào wiki: "xong" nghĩa là gì, ai duyệt, đặt tên nhánh thế nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dựng dashboard và kế hoạch</span><span class="lz-d">Đọc dữ liệu từ ba bước trên.</span></div>
</div>
<p><strong>Thoả thuận làm việc</strong> (working agreement) và <strong>Definition of Done</strong> (tiêu chí "xong": tối thiểu có test, đã review, đã cập nhật tài liệu, đã deploy staging) không phải tính năng của Azure — chúng là trang wiki của đội. Chúng là phần "quy trình" mà khách đọc để tin rằng "xong" ở dự án này có nghĩa thật. Gợi ý bắt đầu: một trang <code>Thoa-thuan-lam-viec.md</code> ngắn, cùng chỗ với <code>Quyet-dinh/</code> (ADR) — xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile teamwork — 5.2 ADR</a>.</p>

<h3>Lab trên tổ chức của bạn: code wiki, dashboard và kế hoạch</h3>
<p>Cần tổ chức Azure DevOps và dự án LabFlow dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lab 0.1</a>, kho LabFlow có ít nhất nhánh <code>main</code>. Mọi thứ nằm trong một dự án; muốn dọn thì xoá wiki và dashboard (cuối bài), không đụng gì tới Azure subscription nên không tốn tiền Azure. Phần lệnh:</p>
<p><strong>Vì sao không <code>git push origin main</code>?</strong> Ở <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2</a> bạn vừa đặt branch policy cho <code>main</code>, nên push thẳng sẽ bị từ chối. Lab đi đúng đường của đội: tạo nhánh <code>docs/wiki-labflow</code>, push nhánh đó, mở pull request vào <code>main</code>, và chỉ chạy <code>az devops wiki create … --version main</code> <em>sau khi</em> PR đã gộp (wiki công bố từ <code>main</code>, trước khi gộp thì chưa có gì để công bố). Nếu bạn muốn đi tắt thì phải tạm tắt policy của <code>main</code> — không khuyên, và nhớ bật lại.</p>
<p><strong>Gắn cổng tài liệu vào lab.</strong> Script bên dưới chia bốn chặng: (1) nhánh + tài liệu + chép <code>docs-gate.sh</code> và tệp YAML ở trên (đổi tên thành <code>docs-gate.yml</code> để không ghi đè <code>azure-pipelines.yml</code> mà <code>labflow-ci</code> đang dùng) vào kho, rồi PR; (2) sau khi gộp thì công bố wiki và tạo pipeline <code>docs-gate</code>; (3) bạn gắn pipeline vào <em>Build validation</em> của <code>main</code> (bước tay trên web) rồi mở hai PR: <strong>PR A</strong> chỉ đổi <code>src/</code>, <strong>PR B</strong> đổi cả <code>src/</code> và <code>docs/</code>; (4) đọc dashboard qua REST. Cần để ý hai điều: tệp script phải có bit thực thi trong git (<code>chmod +x</code> trên máy chưa đủ — dùng <code>git add --chmod=+x docs-gate.sh</code> hoặc <code>git update-index --chmod=+x docs-gate.sh</code>, rồi <code>git ls-files --stage</code> phải hiện <code>100755</code>), nếu không agent báo <code>Permission denied</code> khi chạy <code>./docs-gate.sh</code>; và tệp phải nằm ở thư mục gốc kho để đường dẫn <code>./docs-gate.sh</code> trong YAML đúng.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LỆNH CHO NGƯỜI HỌC (máy soạn không chạy): code wiki + cổng tài liệu + đọc dashboard qua REST.
# Cần tổ chức Azure DevOps đã dựng ở lab 0.1 và branch policy cho main từ bài 8.2 (nên KHÔNG push thẳng vào main).
# Chạy từng chặng một, không chạy một mạch: có bước tay trên web (hoàn tất PR, gắn policy) được đánh dấu "BƯỚC TAY".
set -euo pipefail
BAI="&#36;{BAI:?đặt BAI = đường dẫn tới thư mục chay/azd-8-4-wiki-dashboard trên máy bạn}"
az devops configure --defaults organization=https://dev.azure.com/TEN-TO-CHUC project=LabFlow

# --- Chặng 1: tài liệu + cổng, đi qua pull request ---
git switch main &amp;&amp; git pull
git switch -c docs/wiki-labflow
mkdir -p docs/wiki/Kien-truc
printf 'Trang-chu&#92;nKien-truc&#92;n' &gt; docs/wiki/.order
printf '# LabFlow&#92;n&#92;n[[_TOC_]]&#92;n&#92;nYêu cầu liên quan: #101&#92;n' &gt; docs/wiki/Trang-chu.md
printf '# Kiến trúc&#92;n&#92;n[[_TOSP_]]&#92;n' &gt; docs/wiki/Kien-truc.md
printf 'So-do-he-thong&#92;n' &gt; docs/wiki/Kien-truc/.order
printf '# Sơ đồ hệ thống&#92;n&#92;n::: mermaid&#92;ngraph LR&#92;n  Web --&gt; API&#92;n  API --&gt; CSDL&#92;n:::&#92;n' &gt; docs/wiki/Kien-truc/So-do-he-thong.md
cp "$BAI/docs-gate.sh" .
cp "$BAI/azure-pipelines.yml" docs-gate.yml   # đổi tên: kho đã có azure-pipelines.yml của labflow-ci, đừng ghi đè
chmod +x docs-gate.sh
git add docs/wiki docs-gate.yml
git add --chmod=+x docs-gate.sh        # ghi bit thực thi vào git, nếu không agent báo "Permission denied"
git ls-files --stage docs-gate.sh      # phải bắt đầu bằng 100755
git commit -m "docs: wiki LabFlow #101 + cổng tài liệu"
git push -u origin docs/wiki-labflow
az repos pr create --repository LabFlow --source-branch docs/wiki-labflow --target-branch main --title "docs: wiki LabFlow và cổng tài liệu"
read -r -p "BƯỚC TAY: duyệt và Complete pull request trên web (đủ điều kiện policy của 8.2), rồi nhấn Enter... " _

# --- Chặng 2: sau khi PR đã gộp thì mới công bố wiki và tạo pipeline ---
git switch main &amp;&amp; git pull
az devops wiki create --name "LabFlow-Docs" --type codewiki --repository LabFlow --mapped-path /docs/wiki --version main
az devops wiki list --output table
az pipelines create --name "docs-gate" --repository LabFlow --repository-type tfsgit --branch main --yml-path docs-gate.yml --skip-first-run
echo "BƯỚC TAY: Project settings &gt; Repositories &gt; LabFlow &gt; Policies &gt; main &gt; Build validation &gt; Add: chọn pipeline docs-gate, Automatic, Required."

# --- Chặng 3: hai pull request để xem cổng chặn / cho qua ---
# PR A: chỉ đổi src/ =&gt; cổng phải CHẶN (build đỏ, PR không gộp được)
git switch -c feat/chi-doi-src main
mkdir -p src &amp;&amp; echo "tinh-gio v2" &gt; src/tinh-gio.txt
git add src &amp;&amp; git commit -m "feat: đổi src, quên docs"
git push -u origin feat/chi-doi-src
az repos pr create --repository LabFlow --source-branch feat/chi-doi-src --target-branch main --title "PR A: chỉ đổi src"
# PR B: đổi cả src/ và docs/ =&gt; cổng phải QUA (build xanh)
git switch -c feat/doi-src-va-docs main
mkdir -p src &amp;&amp; echo "tinh-gio v2" &gt; src/tinh-gio.txt
printf '&#92;nGhi chú: tính giờ v2.&#92;n' &gt;&gt; docs/wiki/Kien-truc.md
git add src docs &amp;&amp; git commit -m "feat: đổi src và docs"
git push -u origin feat/doi-src-va-docs
az repos pr create --repository LabFlow --source-branch feat/doi-src-va-docs --target-branch main --title "PR B: đổi src và docs"

# --- Chặng 4: đọc dashboard qua REST (chưa kiểm chạy được; dashboardEntries[] là mảng của DashboardGroup) ---
az devops invoke --area dashboard --resource dashboards --route-parameters project=LabFlow team=LabFlow --api-version 7.1-preview --query "dashboardEntries[].name" --output tsv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập Azure DevOps, và không được gọi dịch vụ thật) — trên máy bạn, cần thấy:</strong> sau khi pull request đầu đã gộp, lệnh <code>az devops wiki create</code> trả một đối tượng JSON mô tả wiki <code>LabFlow-Docs</code> loại <code>codewiki</code>; <code>az devops wiki list --output table</code> liệt kê wiki vừa tạo; mở Overview > Wiki trên web thấy cây trang đúng thứ tự trong <code>.order</code> (Trang chu → Kien truc → So do he thong) với mục lục sinh bởi <code>[[_TOC_]]</code> và sơ đồ Mermaid được vẽ. Lệnh cuối gọi REST "Dashboards - List", trả về <em>một</em> đối tượng DashboardGroup (không phải <code>{count, value[]}</code>): các dashboard nằm trong mảng <code>dashboardEntries[]</code> cùng trường <code>permission</code>, nên bộ lọc đúng là <code>dashboardEntries[].name</code> (dùng <code>value[].name</code> sẽ ra rỗng). Nó in tên dashboard của đội, dự kiến có <em>Overview</em>. <strong>Lệnh này chưa kiểm chạy được</strong> (suy từ trang REST, không có tài khoản để thử); nếu <code>az devops invoke</code> báo không tìm thấy area/resource, hãy tra lại tên trong trang "Dashboards - List", và thêm <code>--output json</code> để xem đúng hình dạng kết quả trước khi lọc. <strong>Đạt khi:</strong> wiki hiện đúng thứ tự; sửa một trang <em>qua pull request</em> rồi gộp thì wiki tự đổi; PR chỉ đổi <code>src/</code> bị cổng chặn còn PR đổi cả <code>src/</code> và <code>docs/</code> thì qua.</p></div>
<p>Phần giao diện (không có lệnh <code>az</code> riêng): (1) Overview > Dashboards > New dashboard, chọn Team Dashboard, thêm Query Tile (truy vấn bug đang mở, đặt quy tắc màu), Build History, Markdown (viết mục tiêu sprint); (2) Boards > Delivery Plans > New plan, chọn hai đội và backlog Features, kiểm phiếu có hiện không; (3) kiểm quyền: dùng một tài khoản thử ở mức Stakeholder (hoặc nhờ một người bạn) để xem thử cả ba thứ — dashboard, kế hoạch <em>và wiki</em>. Tài khoản Stakeholder phải <strong>đọc</strong> được các trang wiki; thử thêm việc <strong>sửa</strong> một trang để thấy nó bị từ chối (cần Basic + Contribute trên kho), rồi ghi lại kết quả thật của bạn.</p>
<p><strong>Dọn:</strong> xoá wiki bằng lệnh dưới, xoá dashboard thử bằng giao diện (More actions > Delete), xoá plan thử trong Delivery Plans. Gỡ cả dòng <code>docs-gate</code> khỏi Build validation của <code>main</code> và bỏ (Abandon) PR A: còn policy Required đó thì mọi PR sau này đổi <code>src/</code> mà không đổi <code>docs/</code> đều bị chặn.</p>
<pre><code class="language-bash">az devops wiki delete --wiki "LabFlow-Docs" --yes</code></pre>
<p>Lệnh này theo <code>az devops wiki delete --help</code> (cờ <code>--wiki</code> bắt buộc, <code>--yes</code> bỏ hỏi xác nhận). Thư mục <code>docs/wiki</code> trong kho vẫn còn — gỡ công bố không xoá mã.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu khách bắt wiki bằng tiếng Nhật hoặc nhiều ngôn ngữ?</strong> Code wiki cho phép nhiều thư mục, công bố mỗi thư mục thành một wiki riêng (bạn đặt tên wiki khác nhau) — vẫn review như mã. Cách tổ chức thì thoả thuận với khách, không có "chuẩn Azure".</li>
<li><strong>Nếu ai đó đổi tên một trang?</strong> Tài liệu cảnh báo di chuyển trang có thể làm hỏng liên kết tới trang đó; sắp xếp lại thứ tự thì không. Cổng kiểm liên kết (như ở Chạy thử 1) bắt lỗi này sớm.</li>
<li><strong>Nếu dashboard chậm hoặc "cũ"?</strong> Kiểm nguồn dữ liệu và quyền của widget (tài liệu liệt kê đây là hai nguyên nhân thường gặp), rồi mới nghĩ tới tự làm mới.</li>
<li><strong>Nếu đội dùng Jira?</strong> Khách có thể đã có sẵn Jira và Confluence. Khi đó các khái niệm ở đây vẫn dùng được (bảng điều khiển, lịch nhiều đội) nhưng tên gọi và nơi đặt khác — hỏi PM trước khi dựng.</li>
</ul>

<h3>Góc sự cố: "build xanh" mà API chết (cuongthai.com, 18/08/2026)</h3>
<p>Theo tài liệu vận hành của chính cuongthai.com, ngày 18/08/2026, ảnh backend được dựng bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc). Build xanh, đẩy xanh, tráo xanh — rồi backend khởi động lại vô tận và <strong>API chết 502 khoảng bảy phút</strong>. Bài học được ghi lại: "build xanh không có nghĩa là ảnh chạy được", nên thêm chốt kiểm trước khi đẩy. Với bài này: nếu có một dashboard chỉ nhìn Build History, nó sẽ xanh suốt bảy phút đó. Dashboard đáng tin cần một ô đo thứ khác — kết quả smoke-test sau deploy, hoặc trạng thái cảnh báo — chính là dòng "KIỂM CHÉO" ở Chạy thử 2. Nguồn: tài liệu vận hành nội bộ của chính cuongthai.com.</p>

<h3>Với cuongthai.com (một VPS + Compose + script): việc này đang làm thế nào, và khi nào mới đáng dùng?</h3>
<p>Hôm nay cuongthai.com không cần wiki dựng sẵn hay dashboard: người đọc duy nhất là bạn. Thứ đóng vai "dashboard" là kết quả smoke-test sau deploy (route nào 404 thì coi deploy hỏng) và các script có tên rõ. Thứ đóng vai wiki là tài liệu vận hành và README trong repo. Tất cả vẫn ở trong git — đó là tinh thần "wiki như mã". Khi nào mới đáng dùng cách của Azure DevOps? Khi có <em>người thứ hai cần nhìn mà không hỏi bạn</em> — khách, PM, đội khác — và khi có từ hai đội trở lên phụ thuộc lịch của nhau. Một người và một VPS thì một README và một smoke-test chạy mỗi lần deploy là đủ; thêm dashboard chỉ để bảo trì thêm một thứ có thể sai.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Wiki dự án là <strong>code wiki</strong> trong cùng kho mã hoặc kho tài liệu riêng, có branch policy; tài liệu đổi cùng pull request với mã (có thể có cổng như <code>docs-gate.sh</code>).</li>
<li>Mỗi dự án có tối thiểu hai dashboard: <strong>đội</strong> (chi tiết, cho daily) và <strong>khách</strong> (ít ô, đã kiểm bằng tài khoản quyền hẹp). Tên ô nói được nghĩa.</li>
<li>Delivery Plan do PM/Scrum Master duy trì; intern được giao thường là <strong>nhập iteration và ngày đúng</strong> để phiếu hiện lên.</li>
<li>Area path gán theo đội, quyền gán cho <strong>group</strong>, không gán cho từng người — đúng nguyên tắc quyền của cả khoá.</li>
<li>Tài liệu về hạ tầng (resource group, tag chủ sở hữu/môi trường/chi phí, ai có quyền gì) nằm trong wiki cùng runbook cho cảnh báo (bài 7.3).</li>
<li>Intern tuần đầu thường chỉ có quyền đọc hoặc sửa trong phạm vi nhỏ: hỏi ai là team admin trước khi tự tạo dashboard.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>(Intern/fresher) "Wiki của Azure DevOps lưu ở đâu, khác Confluence thế nào?"</strong> — Mẫu: lưu trong một kho git (project wiki là kho <code>&lt;Dự án&gt;.wiki</code> nhánh <code>wikiMain</code>; code wiki là thư mục Markdown trong kho mã), nên có lịch sử, review và policy như mã. Đào sâu: "Vì sao tài liệu nên review như mã?" — vì tài liệu sai gây hại như mã sai, và đổi API mà không đổi tài liệu là lỗi hay gặp. Lỗi hay gặp: nói "lưu trong cơ sở dữ liệu của Azure".</li>
<li><strong>(Intern/fresher) "Dashboard cho khách nên có gì?"</strong> — Mẫu: ít ô, trả lời bốn câu: xong bao nhiêu (Sprint Overview/Burndown), còn lỗi gì (Query Tile), build/test ra sao (Build History, Test Results Trend), bản nào ở đâu (Deployment status). Đào sâu: "Khách thấy ô trống thì sao?" — dữ liệu widget theo quyền người xem; kiểm bằng tài khoản giống khách. Lỗi hay gặp: nhồi 30 ô.</li>
<li><strong>(1–2 năm) "Code wiki khác project wiki ở điểm nào, khi nào chọn cái nào?"</strong> — Mẫu: code wiki công bố một thư mục/nhánh của kho mã (tối đa 10 nhánh, tự giữ <code>.order</code>), project wiki dựng sẵn và Azure tự quản thứ tự; chọn code wiki cho tài liệu kỹ thuật cần review cùng mã. Đào sâu: "Tài liệu cho bản phát hành cũ thì sao?" — công bố thêm nhánh phát hành cũ thành phiên bản. Lỗi hay gặp: tưởng project wiki không dùng git.</li>
<li><strong>(3+ năm) "Làm sao để dashboard và kế hoạch không nói dối khách, và nhiều đội phụ thuộc nhau thì quản thế nào?"</strong> — Mẫu: nguồn dữ liệu sạch (area path, iteration có ngày, trạng thái cập nhật), thêm chỉ số lúc chạy bên cạnh build xanh, kiểm phụ thuộc Predecessor/Successor với lịch sprint chung, và không dùng velocity để so đội. Đào sâu: "Khách yêu cầu số liệu cam kết thì sao?" — đưa khoảng dự báo từ lịch sử, ghi giả định. Lỗi hay gặp: coi dashboard là mục tiêu thay vì công cụ.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/azd-8-4-wiki-dashboard/02-wiki-cau-truc.mjs</code>; sửa liên kết hỏng trong <code>wiki-mau/Van-hanh/Check-sau-deploy.md</code> (trỏ tới một tệp có thật, ví dụ <code>../Kien-truc/So-do-he-thong.md</code>; đây chỉ là phép kiểm "tệp có tồn tại" theo quy ước của đội, chưa chứng minh link bấm được trên wiki thật), thêm <code>Phu-luc-chua-vao-order</code> vào <code>.order</code> gốc, chạy lại.</li>
<li>Trong <code>du-lieu-dashboard.json</code>, đổi trạng thái bug 203 thành <code>Closed</code> (thêm ngày closed và started); chạy <code>04-dashboard.mjs</code> và xem màu Query Tile đổi thế nào.</li>
<li>Trong <code>du-lieu-ke-hoach.json</code>, dời phiếu 304 sang iteration <code>S10</code>; chạy <code>05-ke-hoach-nhieu-doi.mjs</code> cho đến khi dòng phụ thuộc #303 → #304 báo "ổn".</li>
<li>(Có tổ chức Azure DevOps) Làm lab phía trên qua nhánh và pull request (không push thẳng <code>main</code>): gắn cổng tài liệu, mở PR A (chỉ đổi <code>src/</code>) và PR B (đổi cả <code>src/</code> và <code>docs/</code>) rồi ghi lại cổng chặn hay cho qua; mở trang wiki có liên kết tương đối và bấm thử; nhờ một người bạn (hoặc tài khoản thử mức Stakeholder) mở dashboard và wiki của bạn.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in "tổng liên kết hỏng: 0" và không còn cảnh báo luật đội; bước 2 và bước 3 cho kết quả mới đúng như bạn dự đoán trước khi chạy.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Wiki (sổ tay dự án)</span><span class="v">Tập trang Markdown lưu trong git, có lịch sử sửa.</span></div>
<div class="kv"><span class="k">Code wiki (wiki công bố từ mã)</span><span class="v">Thư mục Markdown trong kho mã được ánh xạ thành wiki; sửa qua PR.</span></div>
<div class="kv"><span class="k">.order (tệp thứ tự trang)</span><span class="v">Tệp trong mỗi thư mục wiki quy định thứ tự trang; thiếu thì xếp A→Z.</span></div>
<div class="kv"><span class="k">Dashboard (bảng điều khiển)</span><span class="v">Trang gồm nhiều widget lấy dữ liệu từ truy vấn, build, test.</span></div>
<div class="kv"><span class="k">Widget (ô thông tin)</span><span class="v">Một ô trên dashboard: đếm, đồ thị, danh sách hay văn bản Markdown.</span></div>
<div class="kv"><span class="k">Delivery Plan (kế hoạch giao hàng)</span><span class="v">Lịch nhiều đội theo sprint, có phụ thuộc và cộng dồn tiến độ.</span></div>
<div class="kv"><span class="k">Predecessor/Successor (việc trước/việc sau)</span><span class="v">Loại liên kết giữa hai phiếu để vẽ phụ thuộc trên kế hoạch.</span></div>
<div class="kv"><span class="k">Definition of Done (tiêu chí xong)</span><span class="v">Danh sách điều kiện để gọi một phiếu là xong, đội cùng đồng ý.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Khách thấy ba thứ: wiki (văn bản sống lâu), dashboard (tình hình hôm nay), Delivery Plan (lịch nhiều đội); chúng đọc dữ liệu từ git, phiếu, build và iteration.</li>
<li>Code wiki cho tài liệu kỹ thuật vì sửa qua pull request như mã; thứ tự trang do tệp <code>.order</code>; thư mục cha không có tệp riêng sẽ hiện trống.</li>
<li>Dashboard tuân theo quyền người xem — kiểm bằng tài khoản giống khách; build xanh chưa chắc dịch vụ chạy được.</li>
<li>Azure CLI có <code>az devops wiki</code> nhưng không có lệnh riêng cho dashboard/delivery plan (theo help 2.93.0); dashboard đọc được qua REST.</li>
<li>Delivery Plan chỉ hiện phiếu có iteration có ngày; Target Date đè ngày kết thúc iteration; phụ thuộc cần liên kết Predecessor/Successor.</li>
<li>Một người + một VPS thì README và smoke-test là đủ; cần các thứ này khi có người thứ hai phải nhìn mà không hỏi bạn.</li>
</ul>
<p>📌 Đọc thêm:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/project/wiki/provisioned-vs-published-wiki" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Provisioned wiki vs. published as code wiki</span><span class="lc-sub">Bảng so sánh chính thức hai kiểu wiki và việc quản lý thứ tự trang.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/project/wiki/wiki-file-structure" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Wiki Git repository files and file structure</span><span class="lc-sub">Quy tắc tên tệp, .order, .attachments và các giới hạn kích thước.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/report/dashboards/dashboards" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Create and manage dashboards</span><span class="lc-sub">Dashboard của đội và của dự án, quyền, giới hạn, xử lý sự cố.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/report/dashboards/widget-catalog" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Widget catalog</span><span class="lc-sub">Danh sách widget có sẵn cho Boards, Repos, Pipelines và Test Plans.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/plans/review-team-plans" target="_blank" rel="noopener">
  <span class="lc-ico">🗓</span>
  <span class="lc-body"><span class="lc-title">Review team Delivery Plans</span><span class="lc-sub">Yêu cầu, giới hạn, phụ thuộc và cách đọc kế hoạch nhiều đội.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/organizations/settings/about-teams-and-settings" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">About teams and Agile tools</span><span class="lc-sub">Cách chia đội, area path và công cụ riêng của từng đội.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.5 — 🧪 Lab 8: audit board, branch policy and trace chain + 🛠 Project milestone 8|||8.5 — 🧪 Lab 8: soát bảng việc, chính sách nhánh, chuỗi truy vết + 🛠 Mốc dự án 8",
      slug: "azd-8-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 8: viết bốn hàm kiểm bảng việc Boards, chính sách nhánh Repos, chuỗi truy vết từ work item tới production và dashboard/wiki cho khách, kiểm chính sách thật trên tổ chức của bạn, rồi nộp Mốc dự án 8 là thẻ truy vết có số đo thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.5 · Lab and Project Milestone 8</span>
<h2>Lab 8: write four functions so a machine audits the board, the branch policy, the trace chain and what the client sees, before the client audits you</h2>
<p class="lead">This lab combines the four lessons of chapter 8 (Azure Boards, Azure Repos, the flow from work item to production, wikis and dashboards) into a job that feels like your first week as an intern: you receive a draft of "how the LabFlow team works", then write four checker functions so a machine points at a work item hanging at the wrong level, a main branch protected only on paper, a deployment you cannot trace back to a requirement, and a dashboard sent to the client that the client cannot open. Part A runs on your machine and needs no account. Part B checks the REAL branch policies in your own Azure DevOps organization. Finally you hand in Project Milestone 8: a card that says "the client asks, I trace it back in how many minutes".</p>

<h3>Minimum path — follow this order, do not read everything first</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Copy every file</span><span class="lz-d">Create the files in the "Full file list" section (every file is printed in this lesson). For Part A you first need only <code>team.mjs</code>, <code>check-team.mjs</code>, <code>report-team.mjs</code>, <code>processes.json</code>, <code>plan/</code> and <code>plan.fixed/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Part A</span><span class="lz-d">Run <code>node check-team.mjs ./team.mjs</code> and fix each function until it is green 45/45. This is the core of the lab.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Part B, Milestone 8, Part C</span><span class="lz-d">Only after Part A is green: run <code>lab-8.sh</code> and the checker, hand in the Milestone 8 card, push the PR of Part C, and only then run <code>lab-8-sua.sh</code> (it locks main so tightly that a solo learner can no longer merge), then clean up.</span></div>
</div>

<h3>Context and the task</h3>
<p>A hypothetical situation. You are a DevOps intern in the LabFlow team (lab room booking, equipment lending, sensor readings). The team's client, an outside company, says it will check "evidence of change" at the end of the month. After four lessons the team has a draft <code>plan/team.json</code>: 12 work items, a set of policies for the main branch, five commits, four pull requests (PRs), seven deployments and a client dashboard with a delivery plan and a wiki. Your lead messages: "I do not want the client to be the first to find a deployment nobody approved. Write me a checker: a machine reads the draft and points at everything where <em>the client asks and we cannot answer</em>."</p>
<p>Everyday analogy: before audit day, the chief accountant does not wait for the auditor. She flips through the books herself: does every expense have an invoice, does every invoice carry an approver's signature, is the approver not the very person who spent the money, does every figure in the report to the boss point into a book that has been closed. Writing the checker is that flip-through, with a machine doing the flipping.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 — What the client sees (8.4)</span><span class="lz-v">Dashboard, delivery plan, wiki: which tile points at a query that does not exist, which dependency is out of date order, which link is broken. Function <code>visibleProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — The trace chain (8.3)</span><span class="lz-v">Work item → commit → PR → run → production environment, with an approver. Function <code>traceProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — The gate of main (8.2)</span><span class="lz-v">Number of reviewers, build validation, linked work item required, an owner for the /infra/ folder. Function <code>policyProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — The board (8.1)</span><span class="lz-v">Work item type, state, parent-child, assignee, sprint. Function <code>boardProblems</code>.</span></div>
</div>
<p>When a lower layer is broken, the layers above go blind: orphan items (no parent, no sprint) make the dashboard count wrongly; a PR without a linked item breaks the trace chain at its very first link. That is why the first function you write checks layer 1.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git — 6.4 Branch protection, CODEOWNERS and required checks</a>: you already know a main branch should be locked by rules (a review is needed, green checks are needed) instead of a spoken reminder. Azure Repos does the same with <em>branch policies</em> and adds two things specific to Azure DevOps: a required linked work item and reviewers by path. This lab does not teach that idea again; it checks whether your set of rules is complete.</p></div>

<h3>What you bring from the previous four lessons</h3>
<table>
<thead><tr><th>Lesson</th><th>Idea to carry</th><th>Used in function</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-8-1-boards">8.1 Azure Boards</a></td><td>Work items stack as Epic → Feature → User Story → Task; the process (Agile, Scrum, Basic) decides type names and states; an in-progress item needs an assignee and belongs to a sprint.</td><td><code>boardProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2 Azure Repos</a></td><td>Branch policy: minimum reviewers, the author's vote not counted, a new commit resets old votes, build validation required, linked work item required, reviewers by path.</td><td><code>policyProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">8.3 From work item to production</a></td><td>The item id in a commit (like <code>#4</code>) and the PR form a chain; a deployment into the production environment must leave an approver; an item that reached production must be closed.</td><td><code>traceProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-8-4-wiki-dashboard">8.4 Wiki, dashboard, plan</a></td><td>A dashboard shows data by the viewer's permissions; fewer tiles are readable by clients; a delivery plan has before-after dependencies; a wiki is files in a repo, so links can break.</td><td><code>visibleProblems</code></td></tr>
</tbody>
</table>

<h3>Three kinds of content in this lab (read carefully to avoid mixing them up)</h3>
<ul>
<li><strong>Really run on the authoring machine (has output blocks):</strong> <code>az repos policy list --help</code> from Azure CLI 2.93.0 (not signed in), the four checker functions, the tests, the report, the Milestone 8 checker, js-yaml reading YAML files, shellcheck. Measured on the authoring machine (macOS arm64, Node 26.8.1) — your versions and paths will differ.</li>
<li><strong>Commands for you to type on your own organization (no output in the lesson):</strong> every <code>az</code> command that touches Azure DevOps in Part B. The lesson does not know your organization, repo id or real JSON, so it invents nothing. Each block has a "what you should see" box in words and a "Done when".</li>
<li><strong>Sample data built by the lesson:</strong> <code>plan/team.json</code>, <code>plan.fixed/team.json</code> and the two folders <code>live.sample-truoc/</code>, <code>live.sample-sau/</code> are JSON <em>written by hand for this lesson</em> (field names follow the example on Microsoft's REST page for policies). They are NOT exported from a real Azure DevOps; they only let you watch the checker work before touching a real organization.</li>
</ul>

<h3>Requirements (numbered)</h3>
<ol>
<li><code>boardProblems(board, proc)</code>: catch an item type that is not in the process, a state that is not in the process, a missing parent, a parent that does not exist, a parent at the wrong level, an in-progress item with no assignee, an in-progress item not in a sprint.</li>
<li><code>policyProblems(p)</code>: catch missing reviewers, the author's vote counted, no reset of votes on a new commit, no linked work item required, no comment resolution required, merge types not restricted, build validation missing or not required or never expiring, no owner for the /infra/ folder.</li>
<li><code>traceProblems(t, board)</code>: catch a commit with no item id or pointing at a missing item, a PR with no linked item, a production deployment with no approval, self-approval, an unknown sha, a commit that did not go through a PR, an unmerged PR, an item that reached production but is not closed.</li>
<li><code>visibleProblems(v)</code>: catch a dashboard tile pointing at a missing query or at a private query on a client dashboard, a client dashboard with too many tiles, a plan dependency out of date order or pointing at a missing name, a broken wiki link.</li>
<li>Part B: run <code>lab-8.sh</code> (deliberately wrong in four places), let <code>audit-live.mjs</code> catch all four, fix with <code>lab-8-sua.sh</code>, and see it return 0.</li>
<li>Milestone 8: the <code>moc8.yml</code> card for your topic, through <code>check-moc8.mjs</code>.</li>
<li>Clean up: <code>lab-8-down.sh</code> removes the trial policies.</li>
</ol>
<p>Note: rules such as "at least two reviewers" or "a client dashboard has at most 8 tiles" are <em>lab rules</em> (enough for practice), not hard limits of Azure DevOps. At a company the team and the client decide the thresholds. The rules of <code>boardProblems</code> are also simpler than reality: the lab uses only the Agile process and treats every work item type as sharing one set of states, whereas Azure DevOps gives each work item type its own set of states.</p>

<h3>The lab files (copy verbatim into your working folder)</h3>
<p>Create a folder <code>lab8</code> and copy each file below into it. The first file is <code>team.mjs</code>: the four functions are empty and your job is to fill in the places marked <code>[SỬA]</code> (fix).</p>
<pre><code class="language-javascript">// team.mjs — KHỞI ĐẦU. Bốn hàm trả về MẢNG MÃ LỖI (mảng rỗng = sạch). Sửa chỗ [SỬA] cho tới khi check-team.mjs xanh.
// Quy ước mã: CHU_HOA_GACH_DUOI, thêm ":định-danh" khi cần chỉ rõ vật nào, ví dụ NO_OWNER:5.

export function boardProblems(board, proc) {
  const out = [];
  // board = { projectRoot, items:[{id,type,state,assignedTo,iteration,parent}] }; proc = { types, hierarchy, states, inProgress, sprintTypes }
  // [SỬA] 1) type không thuộc proc.types ⇒ 'BAD_TYPE:&lt;id&gt;' rồi bỏ qua mọi luật khác của phiếu đó
  // [SỬA] 2) state không thuộc proc.states ⇒ 'BAD_STATE:&lt;id&gt;'
  // [SỬA] 3) type nằm trong proc.hierarchy ở vị trí &gt; 0: parent null ⇒ 'NO_PARENT:&lt;id&gt;'; parent không có trong items ⇒ 'PARENT_MISSING:&lt;id&gt;';
  //          parent có nhưng loại khác hierarchy[vị trí-1] ⇒ 'WRONG_PARENT:&lt;id&gt;'
  // [SỬA] 4) state thuộc proc.inProgress: assignedTo rỗng ⇒ 'NO_OWNER:&lt;id&gt;'; type thuộc proc.sprintTypes mà iteration === board.projectRoot ⇒ 'NOT_PLANNED:&lt;id&gt;'
  return out;
}

export function policyProblems(p) {
  const out = [];
  // p = chính sách của nhánh main (xem plan/team.json, mục "policy")
  // [SỬA] minReviewers thiếu hoặc count &lt; 2 ⇒ 'FEW_REVIEWERS'; creatorVoteCounts true ⇒ 'CREATOR_VOTE_COUNTS'; resetOnSourcePush khác true ⇒ 'NO_RESET_ON_PUSH'
  // [SỬA] linkedWorkItems.blocking khác true ⇒ 'NO_WORKITEM_LINK'; commentResolution.blocking khác true ⇒ 'NO_COMMENT_RESOLUTION'
  // [SỬA] mergeTypes thiếu hoặc rỗng ⇒ 'NO_MERGE_STRATEGY'
  // [SỬA] buildValidation: thiếu ⇒ 'NO_BUILD_VALIDATION'; blocking khác true ⇒ 'BUILD_NOT_BLOCKING'; (nếu đã blocking) expiration === 'never' ⇒ 'BUILD_NEVER_EXPIRES'
  // [SỬA] không có requiredReviewers nào: path bắt đầu '/infra', blocking true, reviewers không rỗng ⇒ 'INFRA_NO_OWNER'
  return out;
}

export function traceProblems(t, board) {
  const out = [];
  // t = { commits:[{sha,author,msg,pr}], prs:[{id,status,createdBy,workItems}], deployments:[{run,environment,sha,approvedBy}] }
  // board = { items, doneStates }
  // [SỬA] mỗi commit: msg không chứa #&lt;số&gt; ⇒ 'COMMIT_NO_ITEM:&lt;sha&gt;'; có #&lt;số&gt; mà số đó không có trong board.items ⇒ 'COMMIT_UNKNOWN_ITEM:&lt;sha&gt;'
  // [SỬA] mỗi PR: workItems rỗng ⇒ 'PR_NO_ITEM:&lt;id&gt;'
  // [SỬA] mỗi deployment có environment === 'production':
  //       approvedBy rỗng ⇒ 'DEPLOY_NO_APPROVAL:&lt;run&gt;'; sha không có trong commits ⇒ 'DEPLOY_UNKNOWN_SHA:&lt;run&gt;' (dừng);
  //       commit không có PR ⇒ 'DEPLOY_NO_PR:&lt;run&gt;' (dừng); PR chưa status 'completed' ⇒ 'DEPLOY_UNMERGED:&lt;run&gt;' (dừng);
  //       người duyệt trùng tác giả commit hoặc người tạo PR ⇒ 'SELF_APPROVED:&lt;run&gt;';
  //       mỗi phiếu của PR mà state không thuộc board.doneStates ⇒ 'ITEM_NOT_CLOSED:&lt;id&gt;' (mỗi phiếu chỉ báo một lần)
  return out;
}

export function visibleProblems(v) {
  const out = [];
  // v = { queries:[{id,name,shared}], dashboard:{name,audience,widgets:[{name,queryId}]}, plan:[{name,start,end,after}], wiki:{pages,links:[{from,to}]} }
  // [SỬA] widget có queryId mà không có trong queries ⇒ 'WIDGET_NO_QUERY:&lt;tên widget&gt;'; có nhưng shared !== true và audience === 'client' ⇒ 'QUERY_NOT_SHARED:&lt;tên widget&gt;'
  // [SỬA] audience 'client' mà nhiều hơn 8 widget ⇒ 'TOO_MANY_WIDGETS:&lt;tên dashboard&gt;'
  // [SỬA] plan: after trỏ tên không tồn tại ⇒ 'DEP_MISSING:&lt;tên&gt;'; start &lt; end của phiếu đứng trước ⇒ 'DEP_ORDER:&lt;trước&gt;&gt;&lt;sau&gt;'
  // [SỬA] wiki.links có "to" không nằm trong wiki.pages ⇒ 'WIKI_LINK_BROKEN:&lt;from&gt;&gt;&lt;to&gt;'
  return out;
}</code></pre>
<p><code>processes.json</code> tells the first function which types, levels and states a process has (shortened from Microsoft's choose-a-process page, as in lesson 8.1):</p>
<pre><code class="language-json">{
  "nguon": "Rút gọn từ trang choose-process của Microsoft Learn, như bài 8.1. Lab chỉ dùng Agile; mỗi loại phiếu thật có tập trạng thái riêng nên bộ luật này đơn giản hơn thật.",
  "Agile": {
    "types": ["Epic", "Feature", "User Story", "Task", "Bug", "Issue"],
    "hierarchy": ["Epic", "Feature", "User Story", "Task"],
    "states": ["New", "Active", "Resolved", "Closed", "Removed"],
    "inProgress": ["Active", "Resolved"],
    "sprintTypes": ["User Story", "Task", "Bug"]
  },
  "Scrum": {
    "types": ["Epic", "Feature", "Product Backlog Item", "Task", "Bug", "Impediment"],
    "hierarchy": ["Epic", "Feature", "Product Backlog Item", "Task"],
    "states": ["New", "Approved", "Committed", "Done", "Removed"],
    "inProgress": ["Approved", "Committed"],
    "sprintTypes": ["Product Backlog Item", "Task", "Bug"]
  }
}</code></pre>
<p><code>plan/team.json</code> is the flawed draft. Read it carefully: each block (<code>board</code>, <code>policy</code>, <code>trace</code>, <code>visible</code>) belongs to one function.</p>
<pre><code class="language-json">{
  "ghiChu": "BẢN NHÁP do bài viết tay để luyện — không phải xuất từ Azure DevOps thật",
  "process": "Agile",
  "doneStates": ["Closed"],
  "board": {
    "projectRoot": "LabFlow",
    "items": [
      { "id": 1, "type": "Epic", "title": "Đặt phòng lab và mượn thiết bị", "state": "Active", "assignedTo": "Cường", "iteration": "LabFlow", "parent": null },
      { "id": 2, "type": "Feature", "title": "Đặt phòng lab", "state": "Active", "assignedTo": "Cường", "iteration": "LabFlow", "parent": 1 },
      { "id": 3, "type": "Feature", "title": "Mượn thiết bị", "state": "New", "assignedTo": "", "iteration": "LabFlow", "parent": 1 },
      { "id": 4, "type": "User Story", "title": "Sinh viên đặt phòng theo khung giờ", "state": "Active", "assignedTo": "An", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": 2 },
      { "id": 5, "type": "User Story", "title": "Chặn đặt trùng giờ", "state": "Active", "assignedTo": "", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": 2 },
      { "id": 6, "type": "Task", "title": "Viết API POST /bookings", "state": "Active", "assignedTo": "Linh", "iteration": "LabFlow", "parent": 4 },
      { "id": 7, "type": "Task", "title": "Viết test đặt trùng", "state": "New", "assignedTo": "Linh", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": 3 },
      { "id": 8, "type": "User Story", "title": "Mượn máy đo kèm phòng", "state": "Active", "assignedTo": "An", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": null },
      { "id": 9, "type": "Bug", "title": "Đặt phòng lúc 23:59 báo lỗi 500", "state": "Active", "assignedTo": "Minh", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": null },
      { "id": 10, "type": "Task", "title": "Cấu hình CI", "state": "Doing", "assignedTo": "Linh", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": 4 },
      { "id": 11, "type": "Task", "title": "Viết tài liệu API", "state": "New", "assignedTo": "Linh", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": 99 },
      { "id": 12, "type": "Story", "title": "Báo cáo tuần", "state": "New", "assignedTo": "", "iteration": "LabFlow", "parent": 2 }
    ]
  },
  "policy": {
    "branch": "main",
    "minReviewers": { "count": 1, "creatorVoteCounts": true, "resetOnSourcePush": false },
    "linkedWorkItems": { "blocking": false },
    "mergeTypes": [],
    "buildValidation": { "name": "labflow-ci", "blocking": false, "expiration": "never" },
    "requiredReviewers": []
  },
  "trace": {
    "commits": [
      { "sha": "a1b2c3d", "author": "Linh", "msg": "Thêm API đặt phòng #4", "pr": 21 },
      { "sha": "b2c3d4e", "author": "Linh", "msg": "Sửa lỗi múi giờ", "pr": 22 },
      { "sha": "c3d4e5f", "author": "Minh", "msg": "Chặn trùng giờ #55", "pr": 23 },
      { "sha": "d4e5f6a", "author": "Cường", "msg": "Hotfix cấu hình #6", "pr": null },
      { "sha": "e5f6a7b", "author": "Minh", "msg": "Sửa lỗi 23:59 #9", "pr": 24 }
    ],
    "prs": [
      { "id": 21, "status": "completed", "createdBy": "Linh", "workItems": [4] },
      { "id": 22, "status": "completed", "createdBy": "Linh", "workItems": [] },
      { "id": 23, "status": "completed", "createdBy": "Minh", "workItems": [5] },
      { "id": 24, "status": "active", "createdBy": "Minh", "workItems": [9] }
    ],
    "deployments": [
      { "run": 301, "environment": "production", "sha": "a1b2c3d", "approvedBy": ["Cường"] },
      { "run": 302, "environment": "production", "sha": "b2c3d4e", "approvedBy": [] },
      { "run": 303, "environment": "production", "sha": "c3d4e5f", "approvedBy": ["Minh"] },
      { "run": 304, "environment": "production", "sha": "d4e5f6a", "approvedBy": ["Cường"] },
      { "run": 305, "environment": "production", "sha": "e5f6a7b", "approvedBy": ["Cường"] },
      { "run": 306, "environment": "production", "sha": "9999999", "approvedBy": ["Cường"] },
      { "run": 307, "environment": "staging", "sha": "b2c3d4e", "approvedBy": [] }
    ]
  },
  "visible": {
    "queries": [
      { "id": "q-bug-mo", "name": "Bug đang mở", "shared": true },
      { "id": "q-sprint", "name": "Việc của sprint", "shared": false }
    ],
    "dashboard": {
      "name": "Cho khách", "audience": "client",
      "widgets": [
        { "name": "Bug đang mở", "queryId": "q-bug-mo" },
        { "name": "Tiến độ sprint", "queryId": "q-sprint" },
        { "name": "Rủi ro", "queryId": "q-risk" },
        { "name": "Ghi chú 1", "queryId": null },
        { "name": "Ghi chú 2", "queryId": null },
        { "name": "Ghi chú 3", "queryId": null },
        { "name": "Ghi chú 4", "queryId": null },
        { "name": "Ghi chú 5", "queryId": null },
        { "name": "Ghi chú 6", "queryId": null }
      ]
    },
    "plan": [
      { "name": "API đặt phòng", "start": "2026-12-01", "end": "2026-12-20", "after": null },
      { "name": "Giao diện đặt phòng", "start": "2026-12-10", "end": "2026-12-28", "after": "API đặt phòng" },
      { "name": "Kiểm thử", "start": "2026-12-29", "end": "2027-01-05", "after": "Giao diện đặt phòng" },
      { "name": "Triển khai", "start": "2027-01-06", "end": "2027-01-08", "after": "UAT" }
    ],
    "wiki": {
      "pages": ["Home", "Kien-truc/So-do", "Van-hanh/Runbook"],
      "links": [
        { "from": "Home", "to": "Kien-truc/So-do" },
        { "from": "Home", "to": "Van-hanh/Backup" },
        { "from": "Van-hanh/Runbook", "to": "Kien-truc/Deploy" }
      ]
    }
  }
}</code></pre>
<h3>Full list of files that must be in the working folder</h3>
<table>
<thead><tr><th>File</th><th>Role</th></tr></thead>
<tbody>
<tr><td><code>team.mjs</code></td><td>The four functions you must fill in (printed above).</td></tr>
<tr><td><code>processes.json</code>, <code>plan/team.json</code></td><td>Input data (printed above).</td></tr>
<tr><td><code>check-team.mjs</code></td><td>45 tests for the four functions.</td></tr>
<tr><td><code>report-team.mjs</code></td><td>Runs all four functions on one plan folder and prints a report.</td></tr>
<tr><td><code>plan.fixed/team.json</code></td><td>The draft after hand fixes; it must be clean.</td></tr>
<tr><td><code>audit-live.mjs</code>, <code>live.sample-truoc/policy.json</code>, <code>live.sample-sau/policy.json</code></td><td>Part B.</td></tr>
<tr><td><code>lab-8.sh</code>, <code>lab-8-sua.sh</code>, <code>lab-8-down.sh</code></td><td>Part B commands and cleanup (need <code>chmod +x</code> on macOS/Linux; on Windows run them in Git Bash or WSL).</td></tr>
<tr><td><code>moc8.yml</code>, <code>moc8.example.yml</code>, <code>check-moc8.mjs</code></td><td>Project milestone 8.</td></tr>
<tr><td><code>azure-pipelines.yml</code></td><td>Part C.</td></tr>
</tbody>
</table>
<p>You need Node 22 or newer and the <code>js-yaml</code> package (run <code>npm install js-yaml@4</code> once in the <code>lab8</code> folder; only <code>check-moc8.mjs</code> uses it). The test harness:</p>
<pre><code class="language-javascript">// check-team.mjs &lt;tệp-hàm&gt; — phép thử cho bốn hàm. Ví dụ: node check-team.mjs ./team.mjs
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const m = await import(pathToFileURL(resolve(process.argv[2] ?? './team.mjs')).href);
const rd = (f) =&gt; JSON.parse(readFileSync(new URL(&#96;./&#36;{f}&#96;, import.meta.url), 'utf8'));
let pass = 0, fail = 0;
const same = (a, b) =&gt; JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const t = (name, got, want) =&gt; {
  if (same(got, want)) { pass++; console.log(&#96;  ✓ &#36;{name}&#96;); }
  else { fail++; console.log(&#96;  ✗ &#36;{name}&#92;n      cần : &#36;{JSON.stringify(want)}&#92;n      được: &#36;{JSON.stringify(got)}&#96;); }
};
const proc = rd('processes.json').Agile;
const it = (o) =&gt; ({ id: 1, type: 'User Story', state: 'New', assignedTo: 'An', iteration: 'P&#92;&#92;S1', parent: 2, ...o });
const feat = { id: 2, type: 'Feature', state: 'New', assignedTo: '', iteration: 'P', parent: 3 };
const epic = { id: 3, type: 'Epic', state: 'New', assignedTo: '', iteration: 'P', parent: null };
const bd = (...items) =&gt; ({ projectRoot: 'P', items: [epic, feat, ...items] });
console.log('boardProblems');
t('sạch', m.boardProblems(bd(it({})), proc), []);
t('loại lạ', m.boardProblems(bd(it({ type: 'Story' })), proc), ['BAD_TYPE:1']);
t('trạng thái của quy trình khác', m.boardProblems(bd(it({ state: 'Doing' })), proc), ['BAD_STATE:1']);
t('story không có cha', m.boardProblems(bd(it({ parent: null })), proc), ['NO_PARENT:1']);
t('cha không tồn tại', m.boardProblems(bd(it({ parent: 99 })), proc), ['PARENT_MISSING:1']);
t('task treo dưới feature', m.boardProblems(bd(it({ type: 'Task', parent: 2 })), proc), ['WRONG_PARENT:1']);
t('bug không cần cha', m.boardProblems(bd(it({ type: 'Bug', parent: null })), proc), []);
t('đang làm mà không có người', m.boardProblems(bd(it({ state: 'Active', assignedTo: '' })), proc), ['NO_OWNER:1']);
t('đang làm mà chưa vào sprint', m.boardProblems(bd(it({ state: 'Active', iteration: 'P' })), proc), ['NOT_PLANNED:1']);
t('epic đang làm ở gốc là bình thường', m.boardProblems({ projectRoot: 'P', items: [{ ...epic, state: 'Active', assignedTo: 'An' }] }, proc), []);
t('quy trình Scrum', m.boardProblems(bd(it({ type: 'Product Backlog Item', state: 'Committed' })), rd('processes.json').Scrum), []);
console.log('policyProblems');
const pol = { minReviewers: { count: 2, creatorVoteCounts: false, resetOnSourcePush: true }, linkedWorkItems: { blocking: true }, commentResolution: { blocking: true }, mergeTypes: ['squash'], buildValidation: { name: 'ci', blocking: true, expiration: 'immediately' }, requiredReviewers: [{ path: '/infra/', reviewers: ['x'], blocking: true }] };
t('sạch', m.policyProblems(pol), []);
t('một người duyệt', m.policyProblems({ ...pol, minReviewers: { ...pol.minReviewers, count: 1 } }), ['FEW_REVIEWERS']);
t('không có khối reviewers', m.policyProblems({ ...pol, minReviewers: undefined }), ['FEW_REVIEWERS', 'NO_RESET_ON_PUSH']);
t('tác giả tự bỏ phiếu', m.policyProblems({ ...pol, minReviewers: { ...pol.minReviewers, creatorVoteCounts: true } }), ['CREATOR_VOTE_COUNTS']);
t('không xoá phiếu khi push', m.policyProblems({ ...pol, minReviewers: { ...pol.minReviewers, resetOnSourcePush: false } }), ['NO_RESET_ON_PUSH']);
t('không bắt liên kết phiếu', m.policyProblems({ ...pol, linkedWorkItems: { blocking: false } }), ['NO_WORKITEM_LINK']);
t('không bắt giải quyết bình luận', m.policyProblems({ ...pol, commentResolution: undefined }), ['NO_COMMENT_RESOLUTION']);
t('chưa hạn chế cách gộp', m.policyProblems({ ...pol, mergeTypes: [] }), ['NO_MERGE_STRATEGY']);
t('không build validation', m.policyProblems({ ...pol, buildValidation: undefined }), ['NO_BUILD_VALIDATION']);
t('build chỉ để tham khảo', m.policyProblems({ ...pol, buildValidation: { ...pol.buildValidation, blocking: false, expiration: 'never' } }), ['BUILD_NOT_BLOCKING']);
t('build kết quả cũ không hết hạn', m.policyProblems({ ...pol, buildValidation: { ...pol.buildValidation, expiration: 'never' } }), ['BUILD_NEVER_EXPIRES']);
t('/infra/ không có người phụ trách', m.policyProblems({ ...pol, requiredReviewers: [] }), ['INFRA_NO_OWNER']);
console.log('traceProblems');
const tb = { doneStates: ['Closed'], items: [{ id: 4, state: 'Closed' }, { id: 5, state: 'Active' }] };
const tr = { commits: [{ sha: 's1', author: 'Linh', msg: 'Thêm #4', pr: 1 }], prs: [{ id: 1, status: 'completed', createdBy: 'Linh', workItems: [4] }], deployments: [{ run: 9, environment: 'production', sha: 's1', approvedBy: ['Cường'] }] };
t('sạch', m.traceProblems(tr, tb), []);
t('commit không mã phiếu', m.traceProblems({ ...tr, commits: [{ ...tr.commits[0], msg: 'Thêm' }] }, tb), ['COMMIT_NO_ITEM:s1']);
t('commit trỏ phiếu không có', m.traceProblems({ ...tr, commits: [{ ...tr.commits[0], msg: 'Thêm #77' }] }, tb), ['COMMIT_UNKNOWN_ITEM:s1']);
t('PR không phiếu', m.traceProblems({ ...tr, prs: [{ ...tr.prs[0], workItems: [] }] }, tb), ['PR_NO_ITEM:1']);
t('deploy không ai duyệt', m.traceProblems({ ...tr, deployments: [{ ...tr.deployments[0], approvedBy: [] }] }, tb), ['DEPLOY_NO_APPROVAL:9']);
t('staging không bị luật production', m.traceProblems({ ...tr, deployments: [{ ...tr.deployments[0], environment: 'staging', approvedBy: [] }] }, tb), []);
t('tự duyệt (trùng tác giả commit)', m.traceProblems({ ...tr, deployments: [{ ...tr.deployments[0], approvedBy: ['Linh'] }] }, tb), ['SELF_APPROVED:9']);
t('sha lạ', m.traceProblems({ ...tr, deployments: [{ ...tr.deployments[0], sha: 'zzz' }] }, tb), ['DEPLOY_UNKNOWN_SHA:9']);
t('commit không qua PR', m.traceProblems({ ...tr, commits: [{ ...tr.commits[0], pr: null }] }, tb), ['DEPLOY_NO_PR:9']);
t('PR chưa gộp', m.traceProblems({ ...tr, prs: [{ ...tr.prs[0], status: 'active' }] }, tb), ['DEPLOY_UNMERGED:9']);
t('phiếu chưa đóng', m.traceProblems({ ...tr, prs: [{ ...tr.prs[0], workItems: [5] }] }, tb), ['ITEM_NOT_CLOSED:5']);
t('một phiếu chưa đóng chỉ báo một lần', m.traceProblems({ ...tr, deployments: [tr.deployments[0], { ...tr.deployments[0], run: 10 }], prs: [{ ...tr.prs[0], workItems: [5] }] }, tb), ['ITEM_NOT_CLOSED:5']);
console.log('visibleProblems');
const vv = { queries: [{ id: 'q1', shared: true }, { id: 'q2', shared: false }], dashboard: { name: 'D', audience: 'client', widgets: [{ name: 'a', queryId: 'q1' }] }, plan: [{ name: 'A', start: '2026-12-01', end: '2026-12-10', after: null }, { name: 'B', start: '2026-12-11', end: '2026-12-20', after: 'A' }], wiki: { pages: ['Home', 'X'], links: [{ from: 'Home', to: 'X' }] } };
t('sạch', m.visibleProblems(vv), []);
t('widget trỏ truy vấn không có', m.visibleProblems({ ...vv, dashboard: { ...vv.dashboard, widgets: [{ name: 'a', queryId: 'q9' }] } }), ['WIDGET_NO_QUERY:a']);
t('truy vấn riêng tư trên dashboard khách', m.visibleProblems({ ...vv, dashboard: { ...vv.dashboard, widgets: [{ name: 'a', queryId: 'q2' }] } }), ['QUERY_NOT_SHARED:a']);
t('dashboard nội bộ không cần chia sẻ', m.visibleProblems({ ...vv, dashboard: { ...vv.dashboard, audience: 'team', widgets: [{ name: 'a', queryId: 'q2' }] } }), []);
t('khách mà 9 ô', m.visibleProblems({ ...vv, dashboard: { ...vv.dashboard, widgets: Array.from({ length: 9 }, (_, i) =&gt; ({ name: &#96;n&#36;{i}&#96;, queryId: null })) } }), ['TOO_MANY_WIDGETS:D']);
t('phụ thuộc lệch ngày', m.visibleProblems({ ...vv, plan: [vv.plan[0], { ...vv.plan[1], start: '2026-12-05' }] }), ['DEP_ORDER:A&gt;B']);
t('phụ thuộc vào tên không có', m.visibleProblems({ ...vv, plan: [{ ...vv.plan[1], after: 'Z' }] }), ['DEP_MISSING:B']);
t('liên kết wiki gãy', m.visibleProblems({ ...vv, wiki: { pages: ['Home'], links: [{ from: 'Home', to: 'X' }] } }), ['WIKI_LINK_BROKEN:Home&gt;X']);
console.log('kế hoạch thật');
const all = (d) =&gt; { const p = rd(&#96;&#36;{d}/team.json&#96;); return [...m.boardProblems(p.board, rd('processes.json')[p.process]), ...m.policyProblems(p.policy), ...m.traceProblems(p.trace, { ...p.board, doneStates: p.doneStates }), ...m.visibleProblems(p.visible)]; };
t('plan/ (bản nháp) có đúng 32 phát hiện', all('plan').length === 32 ? [] : ['sai số lượng'], []);
t('plan.fixed/ sạch', all('plan.fixed'), []);
console.log(&#96;&#92;n&#36;{pass}/&#36;{pass + fail} phép thử đạt&#96;);
process.exit(fail ? 1 : 0);</code></pre>
<pre><code class="language-javascript">// report-team.mjs &lt;tệp-hàm&gt; &lt;thư-mục-kế-hoạch&gt; — chạy cả bốn hàm trên team.json và in báo cáo theo hạng mục.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const m = await import(pathToFileURL(resolve(process.argv[2] ?? './team.mjs')).href);
const dir = process.argv[3] ?? 'plan';
const here = new URL('.', import.meta.url);
const plan = JSON.parse(readFileSync(new URL(&#96;./&#36;{dir}/team.json&#96;, here), 'utf8'));
const procs = JSON.parse(readFileSync(new URL('./processes.json', here), 'utf8'));
const proc = procs[plan.process];
const board = { ...plan.board, doneStates: plan.doneStates };
const groups = [
  ['Bảng việc (8.1)', m.boardProblems(plan.board, proc)],
  ['Chính sách nhánh (8.2)', m.policyProblems(plan.policy)],
  ['Truy vết tới production (8.3)', m.traceProblems(plan.trace, board)],
  ['Thứ khách nhìn thấy (8.4)', m.visibleProblems(plan.visible)],
];
let n = 0;
for (const [name, list] of groups) {
  console.log(&#96;&#36;{name}: &#36;{list.length}&#96;);
  for (const x of list) console.log(&#96;  - &#36;{x}&#96;);
  n += list.length;
}
console.log(&#96;Tổng: &#36;{n} phát hiện&#96;);</code></pre>
<pre><code class="language-json">{
  "ghiChu": "BẢN ĐÃ SỬA tay từ plan/team.json",
  "process": "Agile",
  "doneStates": [
    "Closed"
  ],
  "board": {
    "projectRoot": "LabFlow",
    "items": [
      {
        "id": 1,
        "type": "Epic",
        "title": "Đặt phòng lab và mượn thiết bị",
        "state": "Active",
        "assignedTo": "Cường",
        "iteration": "LabFlow",
        "parent": null
      },
      {
        "id": 2,
        "type": "Feature",
        "title": "Đặt phòng lab",
        "state": "Active",
        "assignedTo": "Cường",
        "iteration": "LabFlow",
        "parent": 1
      },
      {
        "id": 3,
        "type": "Feature",
        "title": "Mượn thiết bị",
        "state": "New",
        "assignedTo": "",
        "iteration": "LabFlow",
        "parent": 1
      },
      {
        "id": 4,
        "type": "User Story",
        "title": "Sinh viên đặt phòng theo khung giờ",
        "state": "Closed",
        "assignedTo": "An",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 2
      },
      {
        "id": 5,
        "type": "User Story",
        "title": "Chặn đặt trùng giờ",
        "state": "Closed",
        "assignedTo": "Minh",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 2
      },
      {
        "id": 6,
        "type": "Task",
        "title": "Viết API POST /bookings",
        "state": "Closed",
        "assignedTo": "Linh",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 4
      },
      {
        "id": 7,
        "type": "Task",
        "title": "Viết test đặt trùng",
        "state": "New",
        "assignedTo": "Linh",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 4
      },
      {
        "id": 8,
        "type": "User Story",
        "title": "Mượn máy đo kèm phòng",
        "state": "Active",
        "assignedTo": "An",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 2
      },
      {
        "id": 9,
        "type": "Bug",
        "title": "Đặt phòng lúc 23:59 báo lỗi 500",
        "state": "Closed",
        "assignedTo": "Minh",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": null
      },
      {
        "id": 10,
        "type": "Task",
        "title": "Cấu hình CI",
        "state": "Active",
        "assignedTo": "Linh",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 4
      },
      {
        "id": 11,
        "type": "Task",
        "title": "Viết tài liệu API",
        "state": "New",
        "assignedTo": "Linh",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 4
      },
      {
        "id": 12,
        "type": "User Story",
        "title": "Báo cáo tuần",
        "state": "New",
        "assignedTo": "",
        "iteration": "LabFlow",
        "parent": 2
      }
    ]
  },
  "policy": {
    "branch": "main",
    "minReviewers": {
      "count": 2,
      "creatorVoteCounts": false,
      "resetOnSourcePush": true
    },
    "linkedWorkItems": {
      "blocking": true
    },
    "commentResolution": {
      "blocking": true
    },
    "mergeTypes": [
      "squash"
    ],
    "buildValidation": {
      "name": "labflow-ci",
      "blocking": true,
      "expiration": "immediately"
    },
    "requiredReviewers": [
      {
        "path": "/infra/",
        "reviewers": [
          "infra-lead"
        ],
        "blocking": true
      }
    ]
  },
  "trace": {
    "commits": [
      {
        "sha": "a1b2c3d",
        "author": "Linh",
        "msg": "Thêm API đặt phòng #4",
        "pr": 21
      },
      {
        "sha": "b2c3d4e",
        "author": "Linh",
        "msg": "Sửa lỗi múi giờ #4",
        "pr": 22
      },
      {
        "sha": "c3d4e5f",
        "author": "Minh",
        "msg": "Chặn trùng giờ #5",
        "pr": 23
      },
      {
        "sha": "d4e5f6a",
        "author": "Cường",
        "msg": "Hotfix cấu hình #6",
        "pr": 25
      },
      {
        "sha": "e5f6a7b",
        "author": "Minh",
        "msg": "Sửa lỗi 23:59 #9",
        "pr": 24
      }
    ],
    "prs": [
      {
        "id": 21,
        "status": "completed",
        "createdBy": "Linh",
        "workItems": [
          4
        ]
      },
      {
        "id": 22,
        "status": "completed",
        "createdBy": "Linh",
        "workItems": [
          4
        ]
      },
      {
        "id": 23,
        "status": "completed",
        "createdBy": "Minh",
        "workItems": [
          5
        ]
      },
      {
        "id": 24,
        "status": "completed",
        "createdBy": "Minh",
        "workItems": [
          9
        ]
      },
      {
        "id": 25,
        "status": "completed",
        "createdBy": "Cường",
        "workItems": [
          6
        ]
      }
    ],
    "deployments": [
      {
        "run": 301,
        "environment": "production",
        "sha": "a1b2c3d",
        "approvedBy": [
          "Cường"
        ]
      },
      {
        "run": 302,
        "environment": "production",
        "sha": "b2c3d4e",
        "approvedBy": [
          "Cường"
        ]
      },
      {
        "run": 303,
        "environment": "production",
        "sha": "c3d4e5f",
        "approvedBy": [
          "Cường"
        ]
      },
      {
        "run": 304,
        "environment": "production",
        "sha": "d4e5f6a",
        "approvedBy": [
          "Linh"
        ]
      },
      {
        "run": 305,
        "environment": "production",
        "sha": "e5f6a7b",
        "approvedBy": [
          "Cường"
        ]
      },
      {
        "run": 307,
        "environment": "staging",
        "sha": "b2c3d4e",
        "approvedBy": []
      }
    ]
  },
  "visible": {
    "queries": [
      {
        "id": "q-bug-mo",
        "name": "Bug đang mở",
        "shared": true
      },
      {
        "id": "q-sprint",
        "name": "Việc của sprint",
        "shared": true
      },
      {
        "id": "q-risk",
        "name": "Rủi ro mở",
        "shared": true
      }
    ],
    "dashboard": {
      "name": "Cho khách",
      "audience": "client",
      "widgets": [
        {
          "name": "Bug đang mở",
          "queryId": "q-bug-mo"
        },
        {
          "name": "Tiến độ sprint",
          "queryId": "q-sprint"
        },
        {
          "name": "Rủi ro",
          "queryId": "q-risk"
        },
        {
          "name": "Ghi chú 1",
          "queryId": null
        },
        {
          "name": "Ghi chú 2",
          "queryId": null
        },
        {
          "name": "Ghi chú 3",
          "queryId": null
        }
      ]
    },
    "plan": [
      {
        "name": "API đặt phòng",
        "start": "2026-12-01",
        "end": "2026-12-20",
        "after": null
      },
      {
        "name": "Giao diện đặt phòng",
        "start": "2026-12-21",
        "end": "2027-01-05",
        "after": "API đặt phòng"
      },
      {
        "name": "Kiểm thử",
        "start": "2027-01-06",
        "end": "2027-01-12",
        "after": "Giao diện đặt phòng"
      },
      {
        "name": "Triển khai",
        "start": "2027-01-13",
        "end": "2027-01-15",
        "after": "Kiểm thử"
      }
    ],
    "wiki": {
      "pages": [
        "Home",
        "Kien-truc/So-do",
        "Van-hanh/Runbook",
        "Van-hanh/Backup",
        "Kien-truc/Deploy"
      ],
      "links": [
        {
          "from": "Home",
          "to": "Kien-truc/So-do"
        },
        {
          "from": "Home",
          "to": "Van-hanh/Backup"
        },
        {
          "from": "Van-hanh/Runbook",
          "to": "Kien-truc/Deploy"
        }
      ]
    }
  }
}</code></pre>

<h3>Starter code — run it to see where it is wrong</h3>
<pre><code class="language-bash">node check-team.mjs ./team.mjs
node report-team.mjs ./team.mjs plan</code></pre>
<p>The four functions return empty arrays, so the "clean" tests pass while every test that demands a catch is red (shortened):</p>
<div class="out">boardProblems
  ✓ sạch
  ✗ loại lạ
      cần : ["BAD_TYPE:1"]
      được: []
  ✗ trạng thái của quy trình khác
      cần : ["BAD_STATE:1"]
      được: []
  ✗ story không có cha
      cần : ["NO_PARENT:1"]
      được: []
  ✗ cha không tồn tại
      cần : ["PARENT_MISSING:1"]
      được: []
…</div>
<p>And the report on the draft shows the machine sees nothing (0 findings) although the draft is flawed:</p>
<div class="out">Bảng việc (8.1): 0
Chính sách nhánh (8.2): 0
Truy vết tới production (8.3): 0
Thứ khách nhìn thấy (8.4): 0
Tổng: 0 phát hiện</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "0 findings" sounds like good news.</strong> An empty checker also prints 0. The last lines of <code>check-team.mjs</code> contain two tests that lock this down: the draft <code>plan/</code> must give exactly 32 findings and <code>plan.fixed/</code> must give 0. A checker is trustworthy only after you have seen it go red on broken material. Do not hand in a checker you have never seen catch a flaw.</p></div>

<h3>Hints — one layer at a time, try it yourself first</h3>
<p><strong>Tier 1 (direction).</strong> Each rule is a "is this right?" question plus a code if not. Take the red tests one at a time: read the test name, read the "needed" and "got" results, fix exactly one place, run again. Do not write the whole function before running.</p>
<p><strong>Tier 2 (tools).</strong> For <code>boardProblems</code>: build a <code>Map</code> from id to item to look up parents; <code>proc.hierarchy.indexOf(type)</code> gives the level (0 is Epic, which needs no parent). For <code>traceProblems</code>: find item ids with the regular expression <code>/#(&#92;d+)/g</code>; use a <code>Set</code> so each unclosed item is reported once; <code>continue</code> after a DEPLOY_ code when the later checks no longer make sense. For <code>visibleProblems</code>: dates in <code>YYYY-MM-DD</code> form can be compared as strings.</p>
<p><strong>Tier 3 (near the answer).</strong> In <code>policyProblems</code>, <code>BUILD_NEVER_EXPIRES</code> is only worth reporting when the build is already required: a build that is "advisory only" has no point discussing expiry, so the two codes exclude each other (<code>else if</code>). In <code>traceProblems</code>, an approver equal to the commit author <em>or</em> the PR creator is self-approval.</p>

<h3>Run it for real so the CLI itself states what the lab relies on</h3>
<p>Part B relies on the command <code>az repos policy list</code>. Before trusting the lesson, ask the CLI itself (no account needed; <code>AZURE_CONFIG_DIR</code> points at an empty folder so no sign-in is touched; the <code>azure-devops</code> extension must be installed):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# CHẠY THẬT: chỉ --help (không đăng nhập, không chạm tài khoản). Đứng ở gốc thư mục làm việc của làn.
export AZURE_CONFIG_DIR=tmp/azure-trong
az repos policy list --help 2&gt;&amp;1 &lt; /dev/null | grep -E '^    --(branch|repository-id) |^Command|^    az repos'</code></pre>
<div class="out">Command
    az repos policy list : List all policies in a project.
    --branch             : Branch name to filter results by exact match of branch name. The
    --repository-id      : ID of the repository to filter results by exact match of the repository</div>
<p>The two flags <code>--repository-id</code> and <code>--branch</code> are the filter flags; the command's documentation page says <code>--branch</code> can be used only together with <code>--repository-id</code>. That is why <code>lab-8.sh</code> always passes both.</p>

<h3>Part B — check the real branch policies in your own organization</h3>
<p>You need: the Azure DevOps organization and the project <code>LabFlow</code> from lesson 0.1, the repo <code>labflow</code> and the pipeline <code>labflow-ci</code> from lesson 8.2, <code>az login</code>, the <code>azure-devops</code> extension. Replace <code>TEN-TO-CHUC</code> (your organization name) with the real name. The script writes no PAT and creates no billable resource. If <code>main</code> still carries the policies from lesson 8.2, remove them first with <code>lab-8-down.sh</code> (printed in the cleanup section; it deletes <em>every</em> policy on <code>main</code> of this repo), otherwise the checker also sees the old correct policies and will not print the four codes.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 8 Phần B — dựng bộ chính sách CỐ Ý SAI trên project LabFlow của bạn rồi xuất ra để bộ kiểm bắt.
# Cần: az login; az extension add --name azure-devops; project LabFlow + repo labflow + pipeline labflow-ci (bài 8.2).
# KHÔNG tạo tài nguyên Azure tính tiền. KHÔNG dán PAT vào script.
set -euo pipefail
ORG="&#36;{1:?Dùng: ./lab-8.sh https://dev.azure.com/TEN-TO-CHUC}"
az devops configure --defaults organization="$ORG" project=LabFlow
REPO_ID=$(az repos show --repository labflow --query id --output tsv)
PIPE_ID=$(az pipelines show --name labflow-ci --query id --output tsv)

# Sai 1 + 2: chỉ một người duyệt, và phiếu của tác giả PR được tính
az repos policy approver-count create --repository-id "$REPO_ID" --branch main &#92;
  --blocking true --enabled true --minimum-approver-count 1 &#92;
  --creator-vote-counts true --allow-downvotes false --reset-on-source-push true

# Sai 3: build validation chỉ để tham khảo (blocking false)
az repos policy build create --repository-id "$REPO_ID" --branch main --blocking false --enabled true &#92;
  --build-definition-id "$PIPE_ID" --display-name "labflow-ci" &#92;
  --manual-queue-only false --queue-on-source-update-only true --valid-duration 720

# (Sai 4: không đặt required-reviewer cho /infra/ — thiếu là một lỗi)
mkdir -p live
az repos policy list --repository-id "$REPO_ID" --branch main --output json &gt; live/policy.json
node audit-live.mjs live || true</code></pre>
<p>The lesson does not know your organization, so these are commands for you to type, with no invented output. <code>lab-8.sh</code> deliberately creates policies that are wrong in three places (one reviewer, the author's vote counted, an advisory-only build) and leaves out one thing (no owner for /infra/). Before running it on your machine, watch the lab's checker work on two hand-written sample folders:</p>
<pre><code class="language-javascript">// audit-live.mjs &lt;thư-mục&gt; — đọc policy.json (kết quả &#96;az repos policy list --output json&#96;) và kiểm năm luật cho nhánh main.
// Lọc theo type.id (GUID cố định của loại chính sách), KHÔNG theo type.displayName: tên hiển thị có thể khác chữ bạn nhớ
// ("Minimum number of reviewers" trên giao diện, chuỗi khác trong JSON...), còn GUID thì không đổi. Các trường dùng: isEnabled, isBlocking,
// type.id, settings.scope[].refName, settings.minimumApproverCount, settings.creatorVoteCounts, settings.filenamePatterns.
// Đối chiếu MỘT lần với live/policy.json thật của bạn: ba GUID dưới đây phải xuất hiện trong đó.
import { readFileSync } from 'node:fs';
const dir = process.argv[2] ?? 'live';
const list = JSON.parse(readFileSync(&#96;&#36;{dir}/policy.json&#96;, 'utf8'));
const onMain = (p) =&gt; p.isEnabled &amp;&amp; (p.settings?.scope ?? []).some((s) =&gt; s.refName === 'refs/heads/main');
const mine = list.filter(onMain);
const MIN_REVIEWERS = 'fa4e907d-c16b-4a4c-9dfa-4906e5d171dd';
const BUILD = '0609b952-1397-4640-95ec-e00a01b2c241';
const REQUIRED_REVIEWERS = 'fd2167ab-b0be-447a-8ec8-39368250530e';
const ofType = (id) =&gt; mine.filter((p) =&gt; p.type?.id === id);
const out = [];
if (mine.length &gt; 0 &amp;&amp; ofType(MIN_REVIEWERS).length === 0) {
  // chẩn đoán sang stderr (không lẫn vào kết quả): loại chính sách thật đang có trên main
  const seen = [...new Set(mine.map((p) =&gt; &#96;&#36;{p.type?.id} = &#36;{p.type?.displayName}&#96;))];
  console.error(&#96;Không thấy loại Minimum reviewers (&#36;{MIN_REVIEWERS}). Các loại đang bật trên main:&#92;n  &#36;{seen.join('&#92;n  ')}&#96;);
}
const min = ofType(MIN_REVIEWERS)[0];
if (!min || !(min.settings.minimumApproverCount &gt;= 2)) out.push('FEW_REVIEWERS');
if (min?.settings.creatorVoteCounts === true) out.push('CREATOR_VOTE_COUNTS');
const builds = ofType(BUILD);
if (builds.length === 0) out.push('NO_BUILD_VALIDATION');
else if (!builds.some((b) =&gt; b.isBlocking === true)) out.push('BUILD_NOT_BLOCKING');
const infra = ofType(REQUIRED_REVIEWERS).some((p) =&gt; p.isBlocking === true &amp;&amp; (p.settings.filenamePatterns ?? []).some((f) =&gt; f.startsWith('/infra')));
if (!infra) out.push('INFRA_NO_OWNER');
console.log(&#96;&#36;{dir}: &#36;{list.length} chính sách đọc được, &#36;{mine.length} đang bật trên main&#96;);
for (const x of out) console.log(&#96;  - &#36;{x}&#96;);
console.log(&#96;Tổng: &#36;{out.length} phát hiện&#96;);
process.exit(out.length ? 1 : 0);</code></pre>
<pre><code class="language-json">[
  {
    "id": 1,
    "isEnabled": true,
    "isBlocking": true,
    "type": {
      "id": "fa4e907d-c16b-4a4c-9dfa-4906e5d171dd",
      "displayName": "Minimum number of reviewers"
    },
    "settings": {
      "minimumApproverCount": 1,
      "creatorVoteCounts": true,
      "scope": [
        {
          "refName": "refs/heads/main",
          "matchKind": "Exact",
          "repositoryId": "00000000-0000-0000-0000-000000000000"
        }
      ]
    }
  },
  {
    "id": 2,
    "isEnabled": true,
    "isBlocking": false,
    "type": {
      "id": "0609b952-1397-4640-95ec-e00a01b2c241",
      "displayName": "Build"
    },
    "settings": {
      "buildDefinitionId": 5,
      "scope": [
        {
          "refName": "refs/heads/main",
          "matchKind": "Exact",
          "repositoryId": "00000000-0000-0000-0000-000000000000"
        }
      ]
    }
  }
]</code></pre>
<pre><code class="language-json">[
  {
    "id": 1,
    "isEnabled": true,
    "isBlocking": true,
    "type": {
      "id": "fa4e907d-c16b-4a4c-9dfa-4906e5d171dd",
      "displayName": "Minimum number of reviewers"
    },
    "settings": {
      "minimumApproverCount": 2,
      "creatorVoteCounts": false,
      "scope": [
        {
          "refName": "refs/heads/main",
          "matchKind": "Exact",
          "repositoryId": "00000000-0000-0000-0000-000000000000"
        }
      ]
    }
  },
  {
    "id": 2,
    "isEnabled": true,
    "isBlocking": true,
    "type": {
      "id": "0609b952-1397-4640-95ec-e00a01b2c241",
      "displayName": "Build"
    },
    "settings": {
      "buildDefinitionId": 5,
      "scope": [
        {
          "refName": "refs/heads/main",
          "matchKind": "Exact",
          "repositoryId": "00000000-0000-0000-0000-000000000000"
        }
      ]
    }
  },
  {
    "id": 3,
    "isEnabled": true,
    "isBlocking": true,
    "type": {
      "id": "fd2167ab-b0be-447a-8ec8-39368250530e",
      "displayName": "Required reviewers"
    },
    "settings": {
      "requiredReviewerIds": [
        "00000000-0000-0000-0000-000000000001"
      ],
      "filenamePatterns": [
        "/infra/*"
      ],
      "addedFilesOnly": false,
      "message": null,
      "scope": [
        {
          "refName": "refs/heads/main",
          "matchKind": "Exact",
          "repositoryId": "00000000-0000-0000-0000-000000000000"
        }
      ]
    }
  }
]</code></pre>
<div class="out">live.sample-truoc: 2 chính sách đọc được, 2 đang bật trên main
  - FEW_REVIEWERS
  - CREATOR_VOTE_COUNTS
  - BUILD_NOT_BLOCKING
  - INFRA_NO_OWNER
Tổng: 4 phát hiện</div>
<div class="out">live.sample-sau: 3 chính sách đọc được, 3 đang bật trên main
Tổng: 0 phát hiện</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization) — on your machine you should see:</strong> after <code>./lab-8.sh https://dev.azure.com/TEN-TO-CHUC</code>, the <code>az repos policy … create</code> commands print the JSON of the policy just created, then <code>audit-live.mjs</code> prints exactly four lines <code>FEW_REVIEWERS</code>, <code>CREATOR_VOTE_COUNTS</code>, <code>BUILD_NOT_BLOCKING</code>, <code>INFRA_NO_OWNER</code> and "Tổng: 4 phát hiện" (that is the script's own Vietnamese line, "Total: 4 findings"). Done when: exactly those four codes, no more, no fewer. If <code>audit-live.mjs</code> reports 0 readable policies, open <code>live/policy.json</code> and see whether the field names differ from the sample: the lesson relies only on the example on Microsoft's REST page, and the real result is yours to verify; if the names differ, edit <code>audit-live.mjs</code> to match and record the difference in your README. Check the <em>policy type</em> too, not only the field names: <code>audit-live.mjs</code> and <code>lab-8-sua.sh</code> pick policies by <code>type.id</code> (Minimum reviewers <code>fa4e907d-c16b-4a4c-9dfa-4906e5d171dd</code>, Build <code>0609b952-1397-4640-95ec-e00a01b2c241</code>, Required reviewers <code>fd2167ab-b0be-447a-8ec8-39368250530e</code>), because the display name is only a label that can differ from what you remember (the portal says "Minimum number of reviewers", not "Minimum approval count"). Open <code>live/policy.json</code> and confirm those three GUIDs appear; if the checker prints a "type not found" line on stderr listing the types it saw, copy the real GUID from there. A wrong type string is the most likely reason you would see <code>FEW_REVIEWERS</code> forever.</p></div>
<div class="callout danger"><p><strong>The rule now has teeth — do not run <code>lab-8-sua.sh</code> yet if you work alone.</strong> After it runs, main needs <strong>2 approvers</strong>, the PR author's own vote does <em>not</em> count, and a change under <code>/infra/</code> needs the owner you named. A solo learner can never complete a PR into main after that, including the PR of Part C. Pick one: (1) <strong>recommended:</strong> do Milestone 8 and the push-and-PR of Part C first, and run <code>lab-8-sua.sh</code> as the last step before the cleanup; (2) invite <strong>two</strong> more accounts (other emails) as project members and let both approve: the rule needs 2 votes and yours does not count, so one extra account is not enough; (3) for a personal lab only, run <code>MIN_APPROVERS=1 ./lab-8-sua.sh …</code> — but the author's vote still does not count, so you still need a second account, and the checker will print <code>FEW_REVIEWERS</code> (that is the rule being weakened on purpose, not a bug). This is the price of "a rule with teeth": it stops you too.</p></div>
<p>Fix with <code>lab-8-sua.sh</code> (delete the old policies on main by <code>type.id</code> so a second run does not create duplicates, recreate them correctly, add an owner for /infra/ and require linked items):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 8 Phần B — sửa: xoá các chính sách cũ trên main theo type.id (không theo tên hiển thị), tạo lại đúng, thêm required-reviewer cho /infra/.
# LUẬT NÀY CÓ RĂNG: sau khi chạy, main cần 2 người duyệt (phiếu tác giả không tính) và người phụ trách /infra/. Làm một mình thì
# hoàn tất PR của Phần C TRƯỚC khi chạy script này. Lab cá nhân có thể hạ: MIN_APPROVERS=1 ./lab-8-sua.sh ... (bộ kiểm sẽ báo FEW_REVIEWERS — đúng ý).
set -euo pipefail
MIN_APPROVERS="&#36;{MIN_APPROVERS:-2}"
# GUID loại chính sách: Minimum reviewers / Build / Required reviewers / Work item linking
TYPE_IDS="fa4e907d-c16b-4a4c-9dfa-4906e5d171dd 0609b952-1397-4640-95ec-e00a01b2c241 fd2167ab-b0be-447a-8ec8-39368250530e 40e92b44-2fe1-4dd6-b3d8-74a9c21d0c6e"
ORG="&#36;{1:?Dùng: ./lab-8-sua.sh https://dev.azure.com/TEN-TO-CHUC reviewer@example.com}"
REVIEWER="&#36;{2:?Cần email của một thành viên thật làm người phụ trách /infra/}"
az devops configure --defaults organization="$ORG" project=LabFlow
REPO_ID=$(az repos show --repository labflow --query id --output tsv)
PIPE_ID=$(az pipelines show --name labflow-ci --query id --output tsv)
mkdir -p live
# Xoá theo type.id để chạy lại nhiều lần không sinh chính sách trùng. Đối chiếu live/policy.json: GUID phải khớp.
for T in $TYPE_IDS; do
  for ID in $(az repos policy list --repository-id "$REPO_ID" --branch main --query "[?type.id=='$T'].id" --output tsv); do
    az repos policy delete --id "$ID" --yes
  done
done
az repos policy approver-count create --repository-id "$REPO_ID" --branch main &#92;
  --blocking true --enabled true --minimum-approver-count "$MIN_APPROVERS" &#92;
  --creator-vote-counts false --allow-downvotes false --reset-on-source-push true
az repos policy build create --repository-id "$REPO_ID" --branch main --blocking true --enabled true &#92;
  --build-definition-id "$PIPE_ID" --display-name "labflow-ci" &#92;
  --manual-queue-only false --queue-on-source-update-only true --valid-duration 720
az repos policy required-reviewer create --repository-id "$REPO_ID" --branch main --blocking true --enabled true &#92;
  --required-reviewer-ids "$REVIEWER" --message "Thay đổi hạ tầng cần người phụ trách duyệt" --path-filter "/infra/*"
az repos policy work-item-linking create --repository-id "$REPO_ID" --branch main --blocking true --enabled true
az repos policy list --repository-id "$REPO_ID" --branch main --output json &gt; live/policy.json
node audit-live.mjs live</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization) — on your machine you should see:</strong> the script deletes the two old policies, recreates them, then <code>audit-live.mjs</code> prints "Tổng: 0 phát hiện" ("Total: 0 findings"). The second email must be a real member of your organization (a sample address makes the <code>required-reviewer create</code> command fail). Done when: the last run gives 0 findings.</p></div>
<p>Then try once by hand to see that "the rule has teeth": create a PR into main with <em>no</em> linked work item. You should see the complete button blocked by an unmet condition related to work items (the exact wording depends on the interface); link one item to the PR and that condition turns satisfied. That is proof the policy really runs, not only that it sits in JSON.</p>

<h3>🛠 Project Milestone 8 — hand in the card "the client asks, I trace it back in how many minutes"</h3>
<p>This milestone applies to the topic you registered in lesson 0.1 (a self-chosen topic follows the same general requirements; where a requirement does not fit, say in the README what replaces it). The table below is a suggestion, not an answer.</p>
<table>
<thead><tr><th>Topic</th><th>Question the client often asks</th><th>Suggested client dashboard tiles</th></tr></thead>
<tbody>
<tr><td>LabFlow (sample)</td><td>Which booking bug did last night's release fix, who requested it, who approved it?</td><td>Open booking bugs; sprint items done</td></tr>
<tr><td>Library API</td><td>Since when is the book renewal feature in production and who approved it?</td><td>Sprint items; loan-slip bugs</td></tr>
<tr><td>Small shop</td><td>Which requirement came with the shipping fee change?</td><td>Order bugs; items about to ship</td></tr>
<tr><td>Submit and grade</td><td>Who approved the grading rule change, and how was it rechecked?</td><td>Grading bugs; weekly progress</td></tr>
<tr><td>Your SWP391 team project</td><td>Pick a question your lecturer often asks; note whether the team uses Azure Repos or GitHub</td><td>Items per member; open bugs</td></tr>
<tr><td>Your own choice</td><td>One real question starting with "the release … who approved …"</td><td>Two to four tiles, each answering one question</td></tr>
</tbody>
</table>
<p><strong>Milestone requirements:</strong></p>
<ol>
<li>The card <code>moc8.yml</code>: <code>topic</code>; <code>firstQuestion</code> (≥ 20 characters); <code>chain</code> with all four links <code>workItem->commit</code>, <code>commit->pr</code>, <code>pr->run</code>, <code>run->environment</code>, each with a <code>how</code> that is a concrete command or click path; <code>branchPolicy</code> (at least two reviewers or an <code>exceptionReason</code>, author's vote not counted, linked item required, build required); <code>clientDashboard</code> with one to eight tiles, each tile a question ending with a question mark and carrying a <code>query</code>; <code>traceDrill</code> with a <em>real measured number</em>.</li>
<li>It passes <code>node check-moc8.mjs moc8.yml</code> with the output "✓ thẻ Mốc 8 đạt" (the script's own Vietnamese line, "Milestone 8 card passed").</li>
<li>The trace drill: pick a merged pipeline run, start a stopwatch, and from that run find the PR, the requirement item and the approver; write the minutes into <code>measuredMinutes</code> and the date into <code>date</code> (follow the lab of <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">lesson 8.3</a>).</li>
<li>A README of 5–8 lines: one thing the checker cannot see (for example: it does not know whether the item id in a commit is the right item or just a number typed to get past; it does not know whether the approver actually read the code).</li>
<li>When a VPS + script is still enough for your topic (see the cuongthai.com section below, in your own words).</li>
</ol>
<p>A sample card for the topic "Pet clinic booking" (a sample topic, <em>not</em> your answer):</p>
<pre><code class="language-yaml">topic: Đặt lịch khám thú cưng
firstQuestion: "Bản phát hành tối qua sửa lỗi nào, ai yêu cầu và ai đã duyệt đưa lên production?"
chain:
  - link: workItem-&gt;commit
    how: "tên nhánh feature/&lt;id&gt;-... và commit có #&lt;id&gt;"
  - link: commit-&gt;pr
    how: "az repos pr list rồi az repos pr work-item list --id &lt;PR&gt;"
  - link: pr-&gt;run
    how: "Pipelines &gt; Runs, lọc nhánh main, mở run có đúng commit"
  - link: run-&gt;environment
    how: "Pipelines &gt; Environments &gt; production &gt; Deployments"
branchPolicy:
  minReviewers: 1
  exceptionReason: "Nhóm chỉ có hai người, một người duyệt cho người kia"
  creatorVoteCounts: false
  linkedWorkItemsBlocking: true
  buildValidationBlocking: true
clientDashboard:
  - question: "Còn bao nhiêu bug mở?"
    query: "Bug đang mở"
  - question: "Sprint này xong bao nhiêu việc?"
    query: "Việc của sprint"
traceDrill:
  date: "2026-12-12"
  targetMinutes: 10
  measuredMinutes: 6
  foundItem: true
  foundApprover: true</code></pre>
<pre><code class="language-javascript">// check-moc8.mjs &lt;thẻ.yml&gt; — kiểm thẻ Mốc 8. Mã thoát 1 nếu còn lỗi.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(readFileSync(process.argv[2] ?? 'moc8.yml', 'utf8')) ?? {};
const e = [];
const need = (ok, msg) =&gt; { if (!ok) e.push(msg); };
const str = (x, n = 1) =&gt; typeof x === 'string' &amp;&amp; x.trim().length &gt;= n;
need(str(c.topic), 'topic: chưa điền đề tài');
need(str(c.firstQuestion, 20), 'firstQuestion: viết câu hỏi thật (≥ 20 ký tự) mà khách hay hỏi');
const hops = Array.isArray(c.chain) ? c.chain : [];
for (const link of ['workItem-&gt;commit', 'commit-&gt;pr', 'pr-&gt;run', 'run-&gt;environment'])
  need(hops.some((h) =&gt; h.link === link &amp;&amp; str(h.how, 10)), &#96;chain: thiếu mắt xích "&#36;{link}" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)&#96;);
const p = c.branchPolicy ?? {};
need(p.minReviewers &gt;= 2 || str(p.exceptionReason, 20), 'branchPolicy: minReviewers &lt; 2 thì phải có exceptionReason (≥ 20 ký tự)');
need(p.creatorVoteCounts === false, 'branchPolicy.creatorVoteCounts phải là false');
need(p.linkedWorkItemsBlocking === true, 'branchPolicy.linkedWorkItemsBlocking phải là true');
need(p.buildValidationBlocking === true, 'branchPolicy.buildValidationBlocking phải là true');
const w = Array.isArray(c.clientDashboard) ? c.clientDashboard : [];
need(w.length &gt;= 1 &amp;&amp; w.length &lt;= 8, &#96;clientDashboard: cần 1..8 ô, đang có &#36;{w.length}&#96;);
w.forEach((x, i) =&gt; { need(str(x.question) &amp;&amp; x.question.trim().endsWith('?'), &#96;clientDashboard[&#36;{i}]: "question" phải là một câu hỏi kết thúc bằng ?&#96;); need(str(x.query), &#96;clientDashboard[&#36;{i}]: thiếu "query"&#96;); });
const d = c.traceDrill ?? {};
need(typeof d.measuredMinutes === 'number', 'traceDrill.measuredMinutes: chưa có số ĐO thật (chưa diễn tập)');
need(typeof d.measuredMinutes !== 'number' || d.measuredMinutes &lt;= d.targetMinutes, 'traceDrill: thời gian đo vượt mục tiêu');
need(str(d.date, 10), 'traceDrill.date: ghi ngày làm (YYYY-MM-DD)');
need(d.foundItem === true &amp;&amp; d.foundApprover === true, 'traceDrill: phải tìm được cả phiếu yêu cầu lẫn người duyệt');
if (e.length) { e.forEach((m) =&gt; console.log('✗ ' + m)); console.log(&#96;&#36;{e.length} lỗi&#96;); process.exit(1); }
console.log('✓ thẻ Mốc 8 đạt');</code></pre>
<pre><code class="language-yaml"># Thẻ Mốc 8 của BẠN — điền theo đề tài đã đăng ký. Mọi ô dưới đây đang trống nên bộ kiểm sẽ đòi từng thứ.
topic: ""
firstQuestion: ""
chain: []
branchPolicy: {}
clientDashboard: []
traceDrill: {}</code></pre>
<p>The checker's results on the sample card, on a sloppy card (<code>moc8.bad.yml</code>: a 7-character question, one link, 25 minutes measured against a target of 10, no approver found) and on the blank card (<code>moc8.yml</code> when you first copy it, showing what the checker demands):</p>
<div class="out">✓ thẻ Mốc 8 đạt</div>
<div class="out">✗ firstQuestion: viết câu hỏi thật (≥ 20 ký tự) mà khách hay hỏi
✗ chain: thiếu mắt xích "commit-&gt;pr" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ chain: thiếu mắt xích "pr-&gt;run" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ chain: thiếu mắt xích "run-&gt;environment" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ branchPolicy: minReviewers &lt; 2 thì phải có exceptionReason (≥ 20 ký tự)
✗ branchPolicy.creatorVoteCounts phải là false
✗ branchPolicy.linkedWorkItemsBlocking phải là true
✗ branchPolicy.buildValidationBlocking phải là true
✗ clientDashboard[0]: "question" phải là một câu hỏi kết thúc bằng ?
✗ traceDrill: thời gian đo vượt mục tiêu
✗ traceDrill: phải tìm được cả phiếu yêu cầu lẫn người duyệt
11 lỗi</div>
<div class="out">✗ topic: chưa điền đề tài
✗ firstQuestion: viết câu hỏi thật (≥ 20 ký tự) mà khách hay hỏi
✗ chain: thiếu mắt xích "workItem-&gt;commit" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ chain: thiếu mắt xích "commit-&gt;pr" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ chain: thiếu mắt xích "pr-&gt;run" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ chain: thiếu mắt xích "run-&gt;environment" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ branchPolicy: minReviewers &lt; 2 thì phải có exceptionReason (≥ 20 ký tự)
✗ branchPolicy.creatorVoteCounts phải là false
✗ branchPolicy.linkedWorkItemsBlocking phải là true
✗ branchPolicy.buildValidationBlocking phải là true
✗ clientDashboard: cần 1..8 ô, đang có 0
✗ traceDrill.measuredMinutes: chưa có số ĐO thật (chưa diễn tập)
✗ traceDrill.date: ghi ngày làm (YYYY-MM-DD)
✗ traceDrill: phải tìm được cả phiếu yêu cầu lẫn người duyệt
14 lỗi</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a card passing the checker does not mean the trace chain really works.</strong> <code>check-moc8.mjs</code> reads the card you wrote; it does not look into Azure DevOps. What proves it is the <code>measuredMinutes</code> figure you timed on a real run. Type 3 to get past and the card is green, but when the client really asks you still lose half an hour. The number must come from a dated drill.</p></div>
<div class="callout ok"><p><strong>🎯 Done when (Milestone 8)</strong></p><ul><li><code>node check-moc8.mjs moc8.yml</code> prints "✓ thẻ Mốc 8 đạt"</li><li>The <code>measuredMinutes</code> figure is a number you MEASURED in a real tracing session (not one you hope for), with the date</li><li>Each <code>how</code> is a command or click path another person can follow, not "see Azure"</li></ul></div>

<h3>Part C — let the pipeline grade it again</h3>
<div class="callout warn"><p><strong>Before you start: a new Azure DevOps organization usually has no free hosted parallelism yet.</strong> The first run then stops with <em>"No hosted parallelism has been purchased or granted"</em> and the job never starts, which looks like a mistake in your YAML but is not. Fix: submit Microsoft's free-grant request form for the organization (<code>aka.ms/azpipelines-parallelism-request</code>); approval can take a few business days, so submit it before you need it. Lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a> explains the free allowance and the two ways out (the form, or a self-hosted agent on your own machine). Until the grant arrives, you can still grade Part C by running the same commands locally (<code>node check-team.mjs ./team.mjs</code>, <code>node check-moc8.mjs moc8.yml</code>).</p></div>
<div class="callout warn"><p><strong>Order matters with Part B.</strong> Push this PR <em>before</em> <code>lab-8-sua.sh</code>: with the deliberately weak policies from <code>lab-8.sh</code> (one approver, the author's vote counted) you can complete it alone. After <code>lab-8-sua.sh</code> you need two approvers other than yourself, and the PR must not touch <code>/infra/</code> unless its owner approves.</p></div>
<p>Push the folder to Azure Repos (lesson 0.1 created the organization and project) through a branch and a PR as in lesson 8.2 (do not push straight to main if you already locked it), then create a pipeline from the YAML file at the repo root. The <code>pool:</code> block with <code>vmImage: ubuntu-24.04</code> picks a Microsoft-hosted agent. The pipeline selects Node 22 with the <code>NodeTool@0</code> step (hosted agents do not pin a default Node version, so the lesson does not rely on it), installs js-yaml, reruns the tests, reports on the fixed plan and checks the Milestone 8 card. The point of Part C: a flaw you catch by hand today gets caught by someone (a machine) tomorrow, and the result sits right in the PR like a build validation. Deeper YAML syntax comes in lesson 9.2; here you only need to read it.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-24.04

steps:
  - checkout: self
  - task: NodeTool@0
    displayName: Use Node 22
    inputs:
      versionSpec: '22.x'
  - script: npm install --no-save js-yaml@4
    displayName: Install js-yaml
  - script: node check-team.mjs ./team.mjs
    displayName: Lab 8 rules
  - script: node report-team.mjs ./team.mjs plan.fixed
    displayName: Team report
  - script: node check-moc8.mjs moc8.yml
    displayName: Milestone 8 card</code></pre>
<p>The authoring machine has no Azure DevOps so it does not run the pipeline; the lesson only rereads the file with js-yaml to be sure the indentation is right (the simulation reads structure only and runs NO step), plus shellcheck for the four scripts:</p>
<div class="out">azure-pipelines.yml: khoá cấp cao = trigger, pool, steps
  bước 1: checkout
  bước 2: Use Node 22
  bước 3: Install js-yaml
  bước 4: Lab 8 rules
  bước 5: Team report
  bước 6: Milestone 8 card
moc8.yml: khoá cấp cao = topic, firstQuestion, chain, branchPolicy, clientDashboard, traceDrill
moc8.example.yml: khoá cấp cao = topic, firstQuestion, chain, branchPolicy, clientDashboard, traceDrill</div>
<div class="out">shellcheck 0.11.0: không có cảnh báo (mã thoát 0)</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps) — on your machine you should see:</strong> on the first run the "Lab 8 rules" step is green if your <code>team.mjs</code> is complete, and the "Milestone 8 card" step is RED if you have not filled <code>moc8.yml</code>. Done when: after you fill the card and fix things, every step is green. Seeing a red step in the right place is also a result: the pipeline is doing its job.</p></div>

<h3>Clean up and close Milestone 8</h3>
<pre><code class="language-bash">./lab-8-down.sh https://dev.azure.com/TEN-TO-CHUC</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 8 — dọn. Lab này không tạo tài nguyên Azure tính tiền; chỉ gỡ các chính sách thử trên nhánh main của repo labflow.
set -euo pipefail
ORG="&#36;{1:?Dùng: ./lab-8-down.sh https://dev.azure.com/TEN-TO-CHUC}"
az devops configure --defaults organization="$ORG" project=LabFlow
REPO_ID=$(az repos show --repository labflow --query id --output tsv)
for ID in $(az repos policy list --repository-id "$REPO_ID" --branch main --query "[].id" --output tsv); do
  az repos policy delete --id "$ID" --yes
done
az repos policy list --repository-id "$REPO_ID" --branch main --query "length(@)" --output tsv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization) — on your machine you should see:</strong> the script deletes each policy on the main branch of the <code>labflow</code> repo and prints <code>0</code> on the last line (no policy left on main). If you want to keep the correct policy set for a real project, <em>do not run</em> this script, or run <code>lab-8-sua.sh</code> again afterwards. This lab creates no billable Azure resource, but trial PRs, work items and branches should still be closed or deleted by hand. Done when: the last line is <code>0</code> and you have closed the trial PRs.</p></div>

<h3>Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to check</th></tr></thead>
<tbody>
<tr><td><code>boardProblems</code> passes all of its tests</td><td>2</td><td><code>check-team.mjs</code> board section green</td></tr>
<tr><td><code>policyProblems</code></td><td>2</td><td>policy section green</td></tr>
<tr><td><code>traceProblems</code> (the most rules)</td><td>2</td><td>trace section green; 45/45 and 32 findings on <code>plan/</code></td></tr>
<tr><td><code>visibleProblems</code></td><td>1</td><td>visible section green</td></tr>
<tr><td>Part B: catch all four, fix back to clean</td><td>1</td><td>two runs of <code>audit-live.mjs</code></td></tr>
<tr><td>Milestone 8: card passes the checker, with a real measurement</td><td>1</td><td><code>check-moc8.mjs</code> + drill date</td></tr>
<tr><td>Cleanup + README naming what the checker cannot see</td><td>1</td><td>last line of <code>lab-8-down.sh</code> is 0; the README says it plainly</td></tr>
</tbody>
</table>

<h3>🚀 Stretch challenges</h3>
<ul>
<li>Add a ninth rule to <code>policyProblems</code>: the list of people allowed to bypass (skip the policy) must not be longer than a threshold you choose. Write the red test first, then the rule. Hint: lesson 8.2 advises keeping bypass for very few people and giving a reason every time it is used.</li>
<li>Write <code>sprint-report.mjs</code>: from <code>plan/team.json</code>, count items by state in each sprint and print one line per sprint (follow how lesson 8.3 builds a sprint report).</li>
<li>Add a rule to <code>check-moc8.mjs</code>: each <code>query</code> in <code>clientDashboard</code> must appear in a <code>queries.txt</code> file you write yourself.</li>
</ul>

<h3>With cuongthai.com (one VPS + Compose + a script), how is this done today, and when is it worth using?</h3>
<p>cuongthai.com has no Boards, no Repos and no environment with approvals. Its "gate" is a hand-run script (<code>deploy-nha.sh</code>) and its "record" is git history plus lint and typecheck workflows on GitHub Actions. There are two real lessons for this lab. First, after the 23/09/2026 incident the script fixes the commit id (SHA) at the start and pushes only that SHA: a small version of the <code>DEPLOY_UNKNOWN_SHA</code> rule, "what gets swapped in must be something known". Second, on 10/10/2026 running tests on a personal machine with the real R2 keys left junk in the production bucket (98 files cleaned by hand): the boundary between test and production lived only in the runner's head, with no gate to stop it. An environment named production with approvals is exactly that gate.</p>
<p>When a VPS + script is still enough: one operator, no client demanding evidence of change, then git history plus meaningful commit names already answer "who changed what and when". Move to this chapter's mechanisms when several people push code (you need branch policy so every PR has a reader), when a client asks "which requirement led to this change" (you need items tied to commits and PRs), or when someone must not approve their own work. Revisit <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">lesson 8.2</a> and <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">lesson 8.3</a>.</p>

<h3>How it is done at a company</h3>
<ul>
<li>Branch policies live in the organization's configuration or are created by a script like <code>lab-8.sh</code>, never clicked by hand and forgotten; a policy change goes through review like a code change.</li>
<li>Every PR into main links a work item; commits carry the item id; outsourcing clients often ask "which requirement led to this change" and the team answers with a query, not from memory.</li>
<li>Permissions are granted to groups, not to individuals: the /infra/ approver is a group, not the name of one person who will leave.</li>
<li>The production environment has approvals; the approver differs from the author of the change; every deployment leaves a trail (the run, the commit, the approver).</li>
<li>In the first week an intern is usually given Reader or Contributor on ONE project or resource group of the client: read items, open PRs, but not edit branch policies or approve production. Ask before touching a shared setting.</li>
<li>Tags for owner, environment and cost on Azure resources are rules from earlier chapters; this chapter adds the "who asked, who approved" half for changes.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1 (intern/fresher). "What is a branch policy for?"</strong> Sample: it locks the main branch with rules: a PR needs a minimum number of reviewers, a green build validation, a linked work item, resolved comments; the rules live on the server so nobody can push straight to main. Follow-up: "why should the PR author's vote not count?" — because then the author approves themselves and the rule becomes a formality. Common mistake: saying "to avoid merge conflicts" (that is the job of a branching convention, not of a policy).</p>
<p><strong>2 (intern/fresher). "How do you know which requirement last night's release fixed?"</strong> Sample: from the pipeline run take the commit, from the commit find the PR, from the PR find the linked work item (or go the other way from the <code>#id</code> in the commit); each link is one command or one click. Follow-up: "what if the commit has no item id?" — the chain breaks, which is why linking an item is required on the PR. Common mistake: "ask the author" — not something an auditing client will accept.</p>
<p><strong>3 (1–2 years). "Design a process for a ten-person team working for a client that demands traceability."</strong> Sample: Boards with the Scrum or Agile process, feature branches named by item id, branch policy (two reviewers, build validation, linked item, reviewers by path for /infra/), a multi-stage pipeline with a production environment that has approvals, a client dashboard with few tiles and shared queries. Follow-up: "who approves production, and may they approve their own work?" Common mistake: giving the whole team bypass permission "to go faster".</p>
<p><strong>4 (3+ years). "How do you prove the process is really followed, not only written in a document?"</strong> Sample: policies enforced by the server; an automatic checker that reads the configuration (like <code>audit-live.mjs</code>) runs on a schedule and reports drift; periodic timed trace drills; a review of every use of bypass permission. Follow-up: "what blind spot does the automatic checker have?" — it reads configuration, it does not know whether the approver really read the code. Common mistake: treating a green checker as sufficient evidence.</p>

<h3>✅ Reference solution (read only after you have tried)</h3>
<p>The solution uses exactly the codes named in the Requirements. Three places are worth reading: <code>continue</code> after <code>BAD_TYPE</code> and after the <code>DEPLOY_</code> codes so one root fault does not breed knock-on faults; a <code>Set</code> counting unclosed items so each is reported once; and the <code>else if</code> in build validation so the two codes exclude each other.</p>
<pre><code class="language-javascript">// team.solution.mjs — LỜI GIẢI THAM KHẢO. Bốn hàm trả về MẢNG MÃ LỖI (mảng rỗng = sạch).
export function boardProblems(board, proc) {
  const out = [];
  const byId = new Map(board.items.map((i) =&gt; [i.id, i]));
  for (const it of board.items) {
    if (!proc.types.includes(it.type)) { out.push(&#96;BAD_TYPE:&#36;{it.id}&#96;); continue; }
    if (!proc.states.includes(it.state)) out.push(&#96;BAD_STATE:&#36;{it.id}&#96;);
    const level = proc.hierarchy.indexOf(it.type);
    if (level &gt; 0) {
      if (it.parent == null) out.push(&#96;NO_PARENT:&#36;{it.id}&#96;);
      else if (!byId.has(it.parent)) out.push(&#96;PARENT_MISSING:&#36;{it.id}&#96;);
      else if (byId.get(it.parent).type !== proc.hierarchy[level - 1]) out.push(&#96;WRONG_PARENT:&#36;{it.id}&#96;);
    }
    if (proc.inProgress.includes(it.state)) {
      if (!it.assignedTo) out.push(&#96;NO_OWNER:&#36;{it.id}&#96;);
      if (proc.sprintTypes.includes(it.type) &amp;&amp; it.iteration === board.projectRoot) out.push(&#96;NOT_PLANNED:&#36;{it.id}&#96;);
    }
  }
  return out;
}

export function policyProblems(p) {
  const out = [];
  const r = p.minReviewers;
  if (!r || !(r.count &gt;= 2)) out.push('FEW_REVIEWERS');
  if (r?.creatorVoteCounts === true) out.push('CREATOR_VOTE_COUNTS');
  if (r?.resetOnSourcePush !== true) out.push('NO_RESET_ON_PUSH');
  if (p.linkedWorkItems?.blocking !== true) out.push('NO_WORKITEM_LINK');
  if (p.commentResolution?.blocking !== true) out.push('NO_COMMENT_RESOLUTION');
  if (!Array.isArray(p.mergeTypes) || p.mergeTypes.length === 0) out.push('NO_MERGE_STRATEGY');
  const b = p.buildValidation;
  if (!b) out.push('NO_BUILD_VALIDATION');
  else {
    if (b.blocking !== true) out.push('BUILD_NOT_BLOCKING');
    else if (b.expiration === 'never') out.push('BUILD_NEVER_EXPIRES');
  }
  const infra = (p.requiredReviewers ?? []).some((x) =&gt; x.path.startsWith('/infra') &amp;&amp; x.blocking === true &amp;&amp; x.reviewers.length &gt; 0);
  if (!infra) out.push('INFRA_NO_OWNER');
  return out;
}

export function traceProblems(t, board) {
  const out = [];
  const items = new Map(board.items.map((i) =&gt; [i.id, i]));
  const commits = new Map(t.commits.map((c) =&gt; [c.sha, c]));
  const prs = new Map(t.prs.map((p) =&gt; [p.id, p]));
  for (const c of t.commits) {
    const ids = [...c.msg.matchAll(/#(&#92;d+)/g)].map((m) =&gt; Number(m[1]));
    if (ids.length === 0) out.push(&#96;COMMIT_NO_ITEM:&#36;{c.sha}&#96;);
    else if (ids.some((id) =&gt; !items.has(id))) out.push(&#96;COMMIT_UNKNOWN_ITEM:&#36;{c.sha}&#96;);
  }
  for (const p of t.prs) if (p.workItems.length === 0) out.push(&#96;PR_NO_ITEM:&#36;{p.id}&#96;);
  const notClosed = new Set();
  for (const d of t.deployments) {
    if (d.environment !== 'production') continue;
    if (d.approvedBy.length === 0) out.push(&#96;DEPLOY_NO_APPROVAL:&#36;{d.run}&#96;);
    const c = commits.get(d.sha);
    if (!c) { out.push(&#96;DEPLOY_UNKNOWN_SHA:&#36;{d.run}&#96;); continue; }
    const p = c.pr == null ? null : prs.get(c.pr);
    if (!p) { out.push(&#96;DEPLOY_NO_PR:&#36;{d.run}&#96;); continue; }
    if (p.status !== 'completed') { out.push(&#96;DEPLOY_UNMERGED:&#36;{d.run}&#96;); continue; }
    if (d.approvedBy.some((a) =&gt; a === c.author || a === p.createdBy)) out.push(&#96;SELF_APPROVED:&#36;{d.run}&#96;);
    for (const id of p.workItems) {
      const it = items.get(id);
      if (it &amp;&amp; !board.doneStates.includes(it.state)) notClosed.add(id);
    }
  }
  for (const id of notClosed) out.push(&#96;ITEM_NOT_CLOSED:&#36;{id}&#96;);
  return out;
}

export function visibleProblems(v) {
  const out = [];
  const q = new Map(v.queries.map((x) =&gt; [x.id, x]));
  const d = v.dashboard;
  for (const w of d.widgets) {
    if (w.queryId == null) continue;
    const query = q.get(w.queryId);
    if (!query) out.push(&#96;WIDGET_NO_QUERY:&#36;{w.name}&#96;);
    else if (d.audience === 'client' &amp;&amp; query.shared !== true) out.push(&#96;QUERY_NOT_SHARED:&#36;{w.name}&#96;);
  }
  if (d.audience === 'client' &amp;&amp; d.widgets.length &gt; 8) out.push(&#96;TOO_MANY_WIDGETS:&#36;{d.name}&#96;);
  const byName = new Map(v.plan.map((x) =&gt; [x.name, x]));
  for (const x of v.plan) {
    if (!x.after) continue;
    const pre = byName.get(x.after);
    if (!pre) out.push(&#96;DEP_MISSING:&#36;{x.name}&#96;);
    else if (x.start &lt; pre.end) out.push(&#96;DEP_ORDER:&#36;{pre.name}&gt;&#36;{x.name}&#96;);
  }
  const pages = new Set(v.wiki.pages);
  for (const l of v.wiki.links) if (!pages.has(l.to)) out.push(&#96;WIKI_LINK_BROKEN:&#36;{l.from}&gt;&#36;{l.to}&#96;);
  return out;
}</code></pre>
<p>The test results (shortened; each ✓ line is a rule proven to catch what it should):</p>
<div class="out">boardProblems
  ✓ sạch
  ✓ loại lạ
  ✓ trạng thái của quy trình khác
  ✓ story không có cha
  ✓ cha không tồn tại
  ✓ task treo dưới feature
  ✓ bug không cần cha
  ✓ đang làm mà không có người
  ✓ đang làm mà chưa vào sprint
  ✓ epic đang làm ở gốc là bình thường
  ✓ quy trình Scrum
…</div>
<p>And the report on the draft <code>plan/</code>: thirty-two findings across all four layers. Each line maps to one lesson of the chapter:</p>
<div class="out">Bảng việc (8.1): 7
  - NO_OWNER:5
  - NOT_PLANNED:6
  - WRONG_PARENT:7
  - NO_PARENT:8
  - BAD_STATE:10
  - PARENT_MISSING:11
  - BAD_TYPE:12
Chính sách nhánh (8.2): 8
  - FEW_REVIEWERS
  - CREATOR_VOTE_COUNTS
  - NO_RESET_ON_PUSH
  - NO_WORKITEM_LINK
  - NO_COMMENT_RESOLUTION
  - NO_MERGE_STRATEGY
  - BUILD_NOT_BLOCKING
  - INFRA_NO_OWNER
Truy vết tới production (8.3): 10
  - COMMIT_NO_ITEM:b2c3d4e
  - COMMIT_UNKNOWN_ITEM:c3d4e5f
  - PR_NO_ITEM:22
  - DEPLOY_NO_APPROVAL:302
  - SELF_APPROVED:303
  - DEPLOY_NO_PR:304
  - DEPLOY_UNMERGED:305
  - DEPLOY_UNKNOWN_SHA:306
  - ITEM_NOT_CLOSED:4
  - ITEM_NOT_CLOSED:5
Thứ khách nhìn thấy (8.4): 7
  - QUERY_NOT_SHARED:Tiến độ sprint
  - WIDGET_NO_QUERY:Rủi ro
  - TOO_MANY_WIDGETS:Cho khách
  - DEP_ORDER:API đặt phòng&gt;Giao diện đặt phòng
  - DEP_MISSING:Triển khai
  - WIKI_LINK_BROKEN:Home&gt;Van-hanh/Backup
  - WIKI_LINK_BROKEN:Van-hanh/Runbook&gt;Kien-truc/Deploy
Tổng: 32 phát hiện</div>
<p>The <code>plan.fixed/</code> after hand fixes, under the same rules:</p>
<div class="out">Bảng việc (8.1): 0
Chính sách nhánh (8.2): 0
Truy vết tới production (8.3): 0
Thứ khách nhìn thấy (8.4): 0
Tổng: 0 phát hiện</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Board (7 codes)</div><div class="lz-nsub">NO_OWNER, NOT_PLANNED, WRONG_PARENT, NO_PARENT, BAD_STATE, PARENT_MISSING, BAD_TYPE — items hanging at the wrong level or nobody's job. Lesson 8.1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Branch policy (8 codes)</div><div class="lz-nsub">FEW_REVIEWERS, CREATOR_VOTE_COUNTS, NO_RESET_ON_PUSH, NO_WORKITEM_LINK, NO_COMMENT_RESOLUTION, NO_MERGE_STRATEGY, BUILD_NOT_BLOCKING, INFRA_NO_OWNER — a gate that exists but does not lock. Lesson 8.2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trace chain (10 lines)</div><div class="lz-nsub">COMMIT_NO_ITEM, COMMIT_UNKNOWN_ITEM, PR_NO_ITEM, DEPLOY_NO_APPROVAL, SELF_APPROVED, DEPLOY_NO_PR, DEPLOY_UNMERGED, DEPLOY_UNKNOWN_SHA, ITEM_NOT_CLOSED (twice) — the chain breaks midway. Lesson 8.3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What the client sees (7 lines)</div><div class="lz-nsub">QUERY_NOT_SHARED, WIDGET_NO_QUERY, TOO_MANY_WIDGETS, DEP_ORDER, DEP_MISSING, WIKI_LINK_BROKEN (twice) — things sent to the client that the client cannot open. Lesson 8.4.</div></div></div>
</div>
<p>They add up to exactly 32 lines on <code>plan/</code> (7 + 8 + 10 + 7). If your number differs, compare line by line with the report above.</p>

<h3>What if…?</h3>
<p><strong>What if</strong> you set build validation to "not required"? The PR still runs the pipeline and still shows a red mark, but the complete button can still be pressed: an indicator lamp with no bolt. <code>policyProblems</code> catches this with <code>BUILD_NOT_BLOCKING</code>. <strong>What if</strong> the production approver is also the commit author? There is a signature but no second pair of eyes; <code>SELF_APPROVED</code> exists to catch it. <strong>What if</strong> the checker is green yet the client still asks a question you cannot answer? The checker reads <em>configuration and sample data</em>; it does not know whether the item id in a commit matches the business meaning or is just a number typed to get past, which is why a stopwatch trace drill is needed.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy the files into the folder <code>lab8</code>, run <code>node check-team.mjs ./team.mjs</code> and note how many tests were already green before you wrote anything.</li>
<li>Fill in <code>boardProblems</code> and <code>policyProblems</code>, rerun until those two sections are green; note the last red test you met and its cause.</li>
<li>Fill in <code>traceProblems</code> and <code>visibleProblems</code>; run <code>node report-team.mjs ./team.mjs plan</code> and compare with the report in the lesson (32 lines).</li>
<li>Copy <code>moc8.example.yml</code> to <code>moc8.yml</code>, switch to your own topic, time the trace-back of one real run and fill in the measured number.</li>
</ol><p><strong>Done when:</strong> <code>node check-team.mjs ./team.mjs</code> prints "45/45 phép thử đạt" (the script's own Vietnamese line: 45/45 tests passed) and <code>node check-moc8.mjs moc8.yml</code> prints "✓ thẻ Mốc 8 đạt".</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">work item</span><span class="v">One unit of work in Azure Boards: Epic, Feature, User Story, Task or Bug.</span></div>
<div class="kv"><span class="k">branch policy</span><span class="v">A server-enforced rule for a branch: reviewers, build, linked item and so on.</span></div>
<div class="kv"><span class="k">build validation</span><span class="v">Runs a pipeline for every PR; can be made required to be green before merging.</span></div>
<div class="kv"><span class="k">traceability</span><span class="v">Following what runs in production back to the requirement and the approver.</span></div>
<div class="kv"><span class="k">environment</span><span class="v">An Azure Pipelines object representing a deploy target; an approval step can be attached.</span></div>
<div class="kv"><span class="k">dashboard</span><span class="v">A page of tiles (widgets), each answering one question with the project's data.</span></div>
<div class="kv"><span class="k">lab rule</span><span class="v">A threshold the lesson sets for practice (two reviewers, eight tiles), not an Azure DevOps limit.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Chapter 8 is a chain: items with levels and owners, a main branch with a gate, every change tied back to an item and an approver, and whatever is sent to the client must open.</li>
<li>A checker is only trustworthy once you have seen it go red on broken material: the "0 findings" of an empty checker is not good news.</li>
<li>A policy lives on the server so it has teeth; a reminder in a README does not.</li>
<li>Approving your own work is a signature with no second person: the rule must separate the author from the approver.</li>
<li>Every threshold in the lab (two reviewers, eight tiles) is a lab rule; at a company the team and the client decide.</li>
<li>Milestone 8 is worth something only when <code>measuredMinutes</code> is a real figure from a dated drill.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/repos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Repos — official documentation</span><span class="lc-sub">Branch policies, pull requests and linked work items: check each lab rule against the source pages.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Boards — official documentation</span><span class="lc-sub">Work items, processes, queries, dashboards: the source for layers 1 and 4 of the lab.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines — official documentation</span><span class="lc-sub">Environments, approvals and runs: where the trace chain ends in chapter 9.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.5 · Lab và Mốc dự án 8</span>
<h2>Lab 8: viết bốn hàm để máy soát bảng việc, chính sách nhánh, chuỗi truy vết và những thứ khách nhìn thấy, trước khi khách soát thay bạn</h2>
<p class="lead">Lab này gộp bốn bài của chương 8 (Azure Boards, Azure Repos, luồng từ work item tới production, wiki và dashboard) thành một việc giống tuần đầu đi thực tập: nhận bản nháp "đội LabFlow làm việc thế nào", rồi viết bốn hàm kiểm để máy chỉ ra chỗ phiếu treo sai tầng, chỗ nhánh main chỉ bảo vệ trên giấy, chỗ lượt deploy không truy ngược được về yêu cầu, chỗ dashboard gửi khách mà khách không mở nổi. Phần A làm trên máy bạn, không cần tài khoản. Phần B kiểm chính sách nhánh THẬT trên tổ chức Azure DevOps của bạn. Cuối cùng bạn nộp Mốc dự án 8: thẻ "khách hỏi, tôi truy ngược trong mấy phút".</p>

<h3>Lộ trình tối thiểu — làm theo thứ tự này, đừng đọc hết trước</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chép đủ tệp</span><span class="lz-d">Tạo các tệp trong mục "Danh sách đủ tệp" (mọi tệp đều in sẵn trong bài). Phần A trước hết chỉ cần <code>team.mjs</code>, <code>check-team.mjs</code>, <code>report-team.mjs</code>, <code>processes.json</code>, <code>plan/</code> và <code>plan.fixed/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phần A</span><span class="lz-d">Chạy <code>node check-team.mjs ./team.mjs</code>, sửa từng hàm tới khi xanh 45/45. Đây là lõi của lab.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phần B, Mốc 8, Phần C</span><span class="lz-d">Chỉ sau khi Phần A xanh: chạy <code>lab-8.sh</code> và bộ kiểm, nộp thẻ Mốc 8, đẩy PR của Phần C, rồi mới chạy <code>lab-8-sua.sh</code> (nó khoá main chặt đến mức người học một mình không merge được nữa), sau đó dọn.</span></div>
</div>

<h3>Bối cảnh và đề bài</h3>
<p>Một tình huống giả định. Bạn là thực tập sinh DevOps trong nhóm LabFlow (đặt phòng lab, mượn thiết bị, thu số đo cảm biến). Khách hàng của nhóm, một công ty bên ngoài, báo họ sẽ kiểm tra "bằng chứng thay đổi" vào cuối tháng. Sau bốn bài, nhóm có bản nháp <code>plan/team.json</code>: 12 work item (phiếu việc), một bộ chính sách cho nhánh main, năm commit, bốn pull request (PR), bảy lượt deploy và một dashboard dành cho khách kèm kế hoạch giao hàng và wiki. Trưởng nhóm nhắn: "Anh không muốn khách là người đầu tiên phát hiện ra lượt deploy nào không ai duyệt. Em viết bộ kiểm giúp anh: máy đọc bản nháp và chỉ chỗ nào <em>khách hỏi mà mình không trả lời được</em>."</p>
<p>Liên tưởng đời thường: trước ngày kiểm toán, kế toán trưởng không đợi kiểm toán viên tới. Chị ấy tự lật sổ: mỗi khoản chi có hoá đơn không, hoá đơn có chữ ký người duyệt không, người duyệt có phải chính người chi không, báo cáo gửi sếp có con số nào trỏ vào sổ đã bị khoá không. Bạn viết bộ kiểm là lật sổ đó, nhưng để máy lật thay.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 — Thứ khách nhìn thấy (8.4)</span><span class="lz-v">Dashboard, kế hoạch giao hàng, wiki: ô nào trỏ vào truy vấn không tồn tại, phụ thuộc nào lệch ngày, liên kết nào gãy. Hàm <code>visibleProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 — Chuỗi truy vết (8.3)</span><span class="lz-v">Phiếu → commit → PR → lượt chạy → môi trường production, có người duyệt. Hàm <code>traceProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — Cổng của nhánh main (8.2)</span><span class="lz-v">Số người duyệt, build validation, bắt buộc có phiếu, người phụ trách thư mục /infra/. Hàm <code>policyProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 — Bảng việc (8.1)</span><span class="lz-v">Loại phiếu, trạng thái, cha-con, người nhận, sprint. Hàm <code>boardProblems</code>.</span></div>
</div>
<p>Tầng dưới hỏng thì tầng trên mù: phiếu mồ côi (không có cha, không có sprint) thì dashboard đếm sai; PR không gắn phiếu thì chuỗi truy vết đứt ở mắt xích đầu. Vì vậy hàm đầu tiên bạn viết kiểm tầng 1.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git — 6.4 Bảo vệ nhánh, CODEOWNERS và kiểm tra bắt buộc</a>: bạn đã biết một nhánh main nên bị khoá bằng luật (cần review, cần kiểm tra xanh) thay vì lời dặn miệng. Azure Repos làm cùng việc đó bằng <em>branch policy</em> (chính sách nhánh) và gắn thêm hai thứ riêng của Azure DevOps: bắt buộc liên kết work item và người duyệt theo đường dẫn. Lab này không dạy lại ý đó, nó kiểm xem bộ luật của bạn có đủ hay không.</p></div>

<h3>Bạn mang gì từ bốn bài trước</h3>
<table>
<thead><tr><th>Bài</th><th>Ý cần mang theo</th><th>Dùng ở hàm</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-8-1-boards">8.1 Azure Boards</a></td><td>Phiếu xếp tầng Epic → Feature → User Story → Task; quy trình (Agile, Scrum, Basic) quyết định tên loại và trạng thái; phiếu đang làm cần người nhận và nằm trong một sprint.</td><td><code>boardProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2 Azure Repos</a></td><td>Branch policy: tối thiểu người duyệt, phiếu của tác giả không tính, commit mới xoá phiếu cũ, build validation bắt buộc, bắt liên kết work item, người duyệt theo đường dẫn.</td><td><code>policyProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">8.3 Từ work item tới production</a></td><td>Mã phiếu trong commit (dạng <code>#4</code>) và PR nối thành chuỗi; lượt deploy vào môi trường production phải để lại người duyệt; phiếu đã lên production thì phải đóng.</td><td><code>traceProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-8-4-wiki-dashboard">8.4 Wiki, dashboard, kế hoạch</a></td><td>Dashboard hiển thị theo quyền người xem; ít ô thì khách đọc được; kế hoạch giao hàng có phụ thuộc trước-sau; wiki là tệp trong kho nên liên kết có thể gãy.</td><td><code>visibleProblems</code></td></tr>
</tbody>
</table>

<h3>Ba loại nội dung trong lab này (đọc kỹ để khỏi nhầm)</h3>
<ul>
<li><strong>Chạy thật ở máy soạn (có khối output):</strong> <code>az repos policy list --help</code> của Azure CLI 2.93.0 (không đăng nhập), bốn hàm kiểm, phép thử, báo cáo, bộ kiểm Mốc 8, js-yaml đọc tệp YAML, shellcheck. Đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác về phiên bản và đường dẫn.</li>
<li><strong>Lệnh cho bạn gõ trên tổ chức của bạn (không có output trong bài):</strong> mọi lệnh <code>az</code> chạm Azure DevOps ở Phần B. Bài không biết tổ chức, mã repo hay JSON thật của bạn nên không bịa. Mỗi khối có ô "cần thấy" bằng lời và "Đạt khi".</li>
<li><strong>Dữ liệu mẫu do bài dựng:</strong> <code>plan/team.json</code>, <code>plan.fixed/team.json</code> và hai thư mục <code>live.sample-truoc/</code>, <code>live.sample-sau/</code> là JSON <em>do bài viết tay</em> (tên trường theo ví dụ trên trang REST của Microsoft cho phần policy). Chúng KHÔNG phải xuất ra từ Azure DevOps thật; chúng chỉ để bạn thấy bộ kiểm hoạt động trước khi chạm tổ chức thật.</li>
</ul>

<h3>Yêu cầu (đánh số)</h3>
<ol>
<li><code>boardProblems(board, proc)</code>: bắt loại phiếu không có trong quy trình, trạng thái không thuộc quy trình, phiếu thiếu cha, cha không tồn tại, cha sai tầng, phiếu đang làm mà không có người nhận, phiếu đang làm mà chưa nằm trong sprint.</li>
<li><code>policyProblems(p)</code>: bắt thiếu người duyệt, phiếu của tác giả được tính, không xoá phiếu khi có commit mới, không bắt liên kết phiếu, không bắt giải quyết bình luận, chưa hạn chế cách gộp, build validation thiếu hoặc không bắt buộc hoặc không bao giờ hết hạn, thư mục /infra/ không có người phụ trách.</li>
<li><code>traceProblems(t, board)</code>: bắt commit không có mã phiếu hoặc trỏ phiếu không có, PR không gắn phiếu, lượt deploy production không ai duyệt, tự duyệt, sha lạ, commit không qua PR, PR chưa gộp, phiếu đã lên production mà chưa đóng.</li>
<li><code>visibleProblems(v)</code>: bắt ô dashboard trỏ truy vấn không có hoặc truy vấn riêng tư trên dashboard gửi khách, dashboard khách quá nhiều ô, phụ thuộc kế hoạch lệch ngày hoặc trỏ tên không có, liên kết wiki gãy.</li>
<li>Phần B: chạy <code>lab-8.sh</code> (cố ý sai bốn chỗ), để <code>audit-live.mjs</code> bắt đủ bốn, sửa bằng <code>lab-8-sua.sh</code>, bắt lại ra 0.</li>
<li>Mốc 8: thẻ <code>moc8.yml</code> cho đề tài của bạn qua <code>check-moc8.mjs</code>.</li>
<li>Dọn: <code>lab-8-down.sh</code> gỡ các chính sách thử.</li>
</ol>
<p>Lưu ý: các luật như "tối thiểu hai người duyệt" hay "dashboard cho khách không quá 8 ô" là <em>luật của lab</em> (đủ để luyện), không phải giới hạn cứng của Azure DevOps. Ở công ty, ngưỡng do nhóm và khách quyết định. Bộ luật của <code>boardProblems</code> cũng đơn giản hơn thật: lab chỉ dùng quy trình Agile và coi mọi loại phiếu dùng chung một tập trạng thái, trong khi Azure DevOps cho mỗi loại phiếu tập trạng thái riêng.</p>

<h3>Các tệp của lab (chép nguyên văn vào thư mục làm việc)</h3>
<p>Tạo một thư mục <code>lab8</code> và chép từng tệp bên dưới vào đó. Tệp đầu tiên là <code>team.mjs</code>: bốn hàm đang để trống, nhiệm vụ của bạn là điền vào chỗ ghi <code>[SỬA]</code>.</p>
<pre><code class="language-javascript">// team.mjs — KHỞI ĐẦU. Bốn hàm trả về MẢNG MÃ LỖI (mảng rỗng = sạch). Sửa chỗ [SỬA] cho tới khi check-team.mjs xanh.
// Quy ước mã: CHU_HOA_GACH_DUOI, thêm ":định-danh" khi cần chỉ rõ vật nào, ví dụ NO_OWNER:5.

export function boardProblems(board, proc) {
  const out = [];
  // board = { projectRoot, items:[{id,type,state,assignedTo,iteration,parent}] }; proc = { types, hierarchy, states, inProgress, sprintTypes }
  // [SỬA] 1) type không thuộc proc.types ⇒ 'BAD_TYPE:&lt;id&gt;' rồi bỏ qua mọi luật khác của phiếu đó
  // [SỬA] 2) state không thuộc proc.states ⇒ 'BAD_STATE:&lt;id&gt;'
  // [SỬA] 3) type nằm trong proc.hierarchy ở vị trí &gt; 0: parent null ⇒ 'NO_PARENT:&lt;id&gt;'; parent không có trong items ⇒ 'PARENT_MISSING:&lt;id&gt;';
  //          parent có nhưng loại khác hierarchy[vị trí-1] ⇒ 'WRONG_PARENT:&lt;id&gt;'
  // [SỬA] 4) state thuộc proc.inProgress: assignedTo rỗng ⇒ 'NO_OWNER:&lt;id&gt;'; type thuộc proc.sprintTypes mà iteration === board.projectRoot ⇒ 'NOT_PLANNED:&lt;id&gt;'
  return out;
}

export function policyProblems(p) {
  const out = [];
  // p = chính sách của nhánh main (xem plan/team.json, mục "policy")
  // [SỬA] minReviewers thiếu hoặc count &lt; 2 ⇒ 'FEW_REVIEWERS'; creatorVoteCounts true ⇒ 'CREATOR_VOTE_COUNTS'; resetOnSourcePush khác true ⇒ 'NO_RESET_ON_PUSH'
  // [SỬA] linkedWorkItems.blocking khác true ⇒ 'NO_WORKITEM_LINK'; commentResolution.blocking khác true ⇒ 'NO_COMMENT_RESOLUTION'
  // [SỬA] mergeTypes thiếu hoặc rỗng ⇒ 'NO_MERGE_STRATEGY'
  // [SỬA] buildValidation: thiếu ⇒ 'NO_BUILD_VALIDATION'; blocking khác true ⇒ 'BUILD_NOT_BLOCKING'; (nếu đã blocking) expiration === 'never' ⇒ 'BUILD_NEVER_EXPIRES'
  // [SỬA] không có requiredReviewers nào: path bắt đầu '/infra', blocking true, reviewers không rỗng ⇒ 'INFRA_NO_OWNER'
  return out;
}

export function traceProblems(t, board) {
  const out = [];
  // t = { commits:[{sha,author,msg,pr}], prs:[{id,status,createdBy,workItems}], deployments:[{run,environment,sha,approvedBy}] }
  // board = { items, doneStates }
  // [SỬA] mỗi commit: msg không chứa #&lt;số&gt; ⇒ 'COMMIT_NO_ITEM:&lt;sha&gt;'; có #&lt;số&gt; mà số đó không có trong board.items ⇒ 'COMMIT_UNKNOWN_ITEM:&lt;sha&gt;'
  // [SỬA] mỗi PR: workItems rỗng ⇒ 'PR_NO_ITEM:&lt;id&gt;'
  // [SỬA] mỗi deployment có environment === 'production':
  //       approvedBy rỗng ⇒ 'DEPLOY_NO_APPROVAL:&lt;run&gt;'; sha không có trong commits ⇒ 'DEPLOY_UNKNOWN_SHA:&lt;run&gt;' (dừng);
  //       commit không có PR ⇒ 'DEPLOY_NO_PR:&lt;run&gt;' (dừng); PR chưa status 'completed' ⇒ 'DEPLOY_UNMERGED:&lt;run&gt;' (dừng);
  //       người duyệt trùng tác giả commit hoặc người tạo PR ⇒ 'SELF_APPROVED:&lt;run&gt;';
  //       mỗi phiếu của PR mà state không thuộc board.doneStates ⇒ 'ITEM_NOT_CLOSED:&lt;id&gt;' (mỗi phiếu chỉ báo một lần)
  return out;
}

export function visibleProblems(v) {
  const out = [];
  // v = { queries:[{id,name,shared}], dashboard:{name,audience,widgets:[{name,queryId}]}, plan:[{name,start,end,after}], wiki:{pages,links:[{from,to}]} }
  // [SỬA] widget có queryId mà không có trong queries ⇒ 'WIDGET_NO_QUERY:&lt;tên widget&gt;'; có nhưng shared !== true và audience === 'client' ⇒ 'QUERY_NOT_SHARED:&lt;tên widget&gt;'
  // [SỬA] audience 'client' mà nhiều hơn 8 widget ⇒ 'TOO_MANY_WIDGETS:&lt;tên dashboard&gt;'
  // [SỬA] plan: after trỏ tên không tồn tại ⇒ 'DEP_MISSING:&lt;tên&gt;'; start &lt; end của phiếu đứng trước ⇒ 'DEP_ORDER:&lt;trước&gt;&gt;&lt;sau&gt;'
  // [SỬA] wiki.links có "to" không nằm trong wiki.pages ⇒ 'WIKI_LINK_BROKEN:&lt;from&gt;&gt;&lt;to&gt;'
  return out;
}</code></pre>
<p><code>processes.json</code> cho hàm đầu biết một quy trình có những loại phiếu, tầng và trạng thái nào (rút gọn từ trang chọn quy trình của Microsoft, giống bài 8.1):</p>
<pre><code class="language-json">{
  "nguon": "Rút gọn từ trang choose-process của Microsoft Learn, như bài 8.1. Lab chỉ dùng Agile; mỗi loại phiếu thật có tập trạng thái riêng nên bộ luật này đơn giản hơn thật.",
  "Agile": {
    "types": ["Epic", "Feature", "User Story", "Task", "Bug", "Issue"],
    "hierarchy": ["Epic", "Feature", "User Story", "Task"],
    "states": ["New", "Active", "Resolved", "Closed", "Removed"],
    "inProgress": ["Active", "Resolved"],
    "sprintTypes": ["User Story", "Task", "Bug"]
  },
  "Scrum": {
    "types": ["Epic", "Feature", "Product Backlog Item", "Task", "Bug", "Impediment"],
    "hierarchy": ["Epic", "Feature", "Product Backlog Item", "Task"],
    "states": ["New", "Approved", "Committed", "Done", "Removed"],
    "inProgress": ["Approved", "Committed"],
    "sprintTypes": ["Product Backlog Item", "Task", "Bug"]
  }
}</code></pre>
<p><code>plan/team.json</code> là bản nháp có lỗi. Đọc kỹ: mỗi khối (<code>board</code>, <code>policy</code>, <code>trace</code>, <code>visible</code>) ứng với một hàm.</p>
<pre><code class="language-json">{
  "ghiChu": "BẢN NHÁP do bài viết tay để luyện — không phải xuất từ Azure DevOps thật",
  "process": "Agile",
  "doneStates": ["Closed"],
  "board": {
    "projectRoot": "LabFlow",
    "items": [
      { "id": 1, "type": "Epic", "title": "Đặt phòng lab và mượn thiết bị", "state": "Active", "assignedTo": "Cường", "iteration": "LabFlow", "parent": null },
      { "id": 2, "type": "Feature", "title": "Đặt phòng lab", "state": "Active", "assignedTo": "Cường", "iteration": "LabFlow", "parent": 1 },
      { "id": 3, "type": "Feature", "title": "Mượn thiết bị", "state": "New", "assignedTo": "", "iteration": "LabFlow", "parent": 1 },
      { "id": 4, "type": "User Story", "title": "Sinh viên đặt phòng theo khung giờ", "state": "Active", "assignedTo": "An", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": 2 },
      { "id": 5, "type": "User Story", "title": "Chặn đặt trùng giờ", "state": "Active", "assignedTo": "", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": 2 },
      { "id": 6, "type": "Task", "title": "Viết API POST /bookings", "state": "Active", "assignedTo": "Linh", "iteration": "LabFlow", "parent": 4 },
      { "id": 7, "type": "Task", "title": "Viết test đặt trùng", "state": "New", "assignedTo": "Linh", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": 3 },
      { "id": 8, "type": "User Story", "title": "Mượn máy đo kèm phòng", "state": "Active", "assignedTo": "An", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": null },
      { "id": 9, "type": "Bug", "title": "Đặt phòng lúc 23:59 báo lỗi 500", "state": "Active", "assignedTo": "Minh", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": null },
      { "id": 10, "type": "Task", "title": "Cấu hình CI", "state": "Doing", "assignedTo": "Linh", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": 4 },
      { "id": 11, "type": "Task", "title": "Viết tài liệu API", "state": "New", "assignedTo": "Linh", "iteration": "LabFlow&#92;&#92;Sprint 1", "parent": 99 },
      { "id": 12, "type": "Story", "title": "Báo cáo tuần", "state": "New", "assignedTo": "", "iteration": "LabFlow", "parent": 2 }
    ]
  },
  "policy": {
    "branch": "main",
    "minReviewers": { "count": 1, "creatorVoteCounts": true, "resetOnSourcePush": false },
    "linkedWorkItems": { "blocking": false },
    "mergeTypes": [],
    "buildValidation": { "name": "labflow-ci", "blocking": false, "expiration": "never" },
    "requiredReviewers": []
  },
  "trace": {
    "commits": [
      { "sha": "a1b2c3d", "author": "Linh", "msg": "Thêm API đặt phòng #4", "pr": 21 },
      { "sha": "b2c3d4e", "author": "Linh", "msg": "Sửa lỗi múi giờ", "pr": 22 },
      { "sha": "c3d4e5f", "author": "Minh", "msg": "Chặn trùng giờ #55", "pr": 23 },
      { "sha": "d4e5f6a", "author": "Cường", "msg": "Hotfix cấu hình #6", "pr": null },
      { "sha": "e5f6a7b", "author": "Minh", "msg": "Sửa lỗi 23:59 #9", "pr": 24 }
    ],
    "prs": [
      { "id": 21, "status": "completed", "createdBy": "Linh", "workItems": [4] },
      { "id": 22, "status": "completed", "createdBy": "Linh", "workItems": [] },
      { "id": 23, "status": "completed", "createdBy": "Minh", "workItems": [5] },
      { "id": 24, "status": "active", "createdBy": "Minh", "workItems": [9] }
    ],
    "deployments": [
      { "run": 301, "environment": "production", "sha": "a1b2c3d", "approvedBy": ["Cường"] },
      { "run": 302, "environment": "production", "sha": "b2c3d4e", "approvedBy": [] },
      { "run": 303, "environment": "production", "sha": "c3d4e5f", "approvedBy": ["Minh"] },
      { "run": 304, "environment": "production", "sha": "d4e5f6a", "approvedBy": ["Cường"] },
      { "run": 305, "environment": "production", "sha": "e5f6a7b", "approvedBy": ["Cường"] },
      { "run": 306, "environment": "production", "sha": "9999999", "approvedBy": ["Cường"] },
      { "run": 307, "environment": "staging", "sha": "b2c3d4e", "approvedBy": [] }
    ]
  },
  "visible": {
    "queries": [
      { "id": "q-bug-mo", "name": "Bug đang mở", "shared": true },
      { "id": "q-sprint", "name": "Việc của sprint", "shared": false }
    ],
    "dashboard": {
      "name": "Cho khách", "audience": "client",
      "widgets": [
        { "name": "Bug đang mở", "queryId": "q-bug-mo" },
        { "name": "Tiến độ sprint", "queryId": "q-sprint" },
        { "name": "Rủi ro", "queryId": "q-risk" },
        { "name": "Ghi chú 1", "queryId": null },
        { "name": "Ghi chú 2", "queryId": null },
        { "name": "Ghi chú 3", "queryId": null },
        { "name": "Ghi chú 4", "queryId": null },
        { "name": "Ghi chú 5", "queryId": null },
        { "name": "Ghi chú 6", "queryId": null }
      ]
    },
    "plan": [
      { "name": "API đặt phòng", "start": "2026-12-01", "end": "2026-12-20", "after": null },
      { "name": "Giao diện đặt phòng", "start": "2026-12-10", "end": "2026-12-28", "after": "API đặt phòng" },
      { "name": "Kiểm thử", "start": "2026-12-29", "end": "2027-01-05", "after": "Giao diện đặt phòng" },
      { "name": "Triển khai", "start": "2027-01-06", "end": "2027-01-08", "after": "UAT" }
    ],
    "wiki": {
      "pages": ["Home", "Kien-truc/So-do", "Van-hanh/Runbook"],
      "links": [
        { "from": "Home", "to": "Kien-truc/So-do" },
        { "from": "Home", "to": "Van-hanh/Backup" },
        { "from": "Van-hanh/Runbook", "to": "Kien-truc/Deploy" }
      ]
    }
  }
}</code></pre>
<h3>Danh sách đủ tệp phải có trong thư mục làm việc</h3>
<table>
<thead><tr><th>Tệp</th><th>Vai trò</th></tr></thead>
<tbody>
<tr><td><code>team.mjs</code></td><td>Bốn hàm bạn phải điền (đã in ở trên).</td></tr>
<tr><td><code>processes.json</code>, <code>plan/team.json</code></td><td>Dữ liệu vào (đã in ở trên).</td></tr>
<tr><td><code>check-team.mjs</code></td><td>45 phép thử cho bốn hàm.</td></tr>
<tr><td><code>report-team.mjs</code></td><td>Chạy cả bốn hàm trên một thư mục kế hoạch và in báo cáo.</td></tr>
<tr><td><code>plan.fixed/team.json</code></td><td>Bản nháp sau khi sửa tay, phải sạch.</td></tr>
<tr><td><code>audit-live.mjs</code>, <code>live.sample-truoc/policy.json</code>, <code>live.sample-sau/policy.json</code></td><td>Phần B.</td></tr>
<tr><td><code>lab-8.sh</code>, <code>lab-8-sua.sh</code>, <code>lab-8-down.sh</code></td><td>Lệnh Phần B và dọn dẹp (cần <code>chmod +x</code> trên macOS/Linux; trên Windows chạy trong Git Bash hoặc WSL).</td></tr>
<tr><td><code>moc8.yml</code>, <code>moc8.example.yml</code>, <code>check-moc8.mjs</code></td><td>Mốc dự án 8.</td></tr>
<tr><td><code>azure-pipelines.yml</code></td><td>Phần C.</td></tr>
</tbody>
</table>
<p>Cần Node 22 trở lên và gói <code>js-yaml</code> (chạy <code>npm install js-yaml@4</code> trong thư mục <code>lab8</code> một lần; chỉ <code>check-moc8.mjs</code> dùng). Bộ phép thử:</p>
<pre><code class="language-javascript">// check-team.mjs &lt;tệp-hàm&gt; — phép thử cho bốn hàm. Ví dụ: node check-team.mjs ./team.mjs
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const m = await import(pathToFileURL(resolve(process.argv[2] ?? './team.mjs')).href);
const rd = (f) =&gt; JSON.parse(readFileSync(new URL(&#96;./&#36;{f}&#96;, import.meta.url), 'utf8'));
let pass = 0, fail = 0;
const same = (a, b) =&gt; JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const t = (name, got, want) =&gt; {
  if (same(got, want)) { pass++; console.log(&#96;  ✓ &#36;{name}&#96;); }
  else { fail++; console.log(&#96;  ✗ &#36;{name}&#92;n      cần : &#36;{JSON.stringify(want)}&#92;n      được: &#36;{JSON.stringify(got)}&#96;); }
};
const proc = rd('processes.json').Agile;
const it = (o) =&gt; ({ id: 1, type: 'User Story', state: 'New', assignedTo: 'An', iteration: 'P&#92;&#92;S1', parent: 2, ...o });
const feat = { id: 2, type: 'Feature', state: 'New', assignedTo: '', iteration: 'P', parent: 3 };
const epic = { id: 3, type: 'Epic', state: 'New', assignedTo: '', iteration: 'P', parent: null };
const bd = (...items) =&gt; ({ projectRoot: 'P', items: [epic, feat, ...items] });
console.log('boardProblems');
t('sạch', m.boardProblems(bd(it({})), proc), []);
t('loại lạ', m.boardProblems(bd(it({ type: 'Story' })), proc), ['BAD_TYPE:1']);
t('trạng thái của quy trình khác', m.boardProblems(bd(it({ state: 'Doing' })), proc), ['BAD_STATE:1']);
t('story không có cha', m.boardProblems(bd(it({ parent: null })), proc), ['NO_PARENT:1']);
t('cha không tồn tại', m.boardProblems(bd(it({ parent: 99 })), proc), ['PARENT_MISSING:1']);
t('task treo dưới feature', m.boardProblems(bd(it({ type: 'Task', parent: 2 })), proc), ['WRONG_PARENT:1']);
t('bug không cần cha', m.boardProblems(bd(it({ type: 'Bug', parent: null })), proc), []);
t('đang làm mà không có người', m.boardProblems(bd(it({ state: 'Active', assignedTo: '' })), proc), ['NO_OWNER:1']);
t('đang làm mà chưa vào sprint', m.boardProblems(bd(it({ state: 'Active', iteration: 'P' })), proc), ['NOT_PLANNED:1']);
t('epic đang làm ở gốc là bình thường', m.boardProblems({ projectRoot: 'P', items: [{ ...epic, state: 'Active', assignedTo: 'An' }] }, proc), []);
t('quy trình Scrum', m.boardProblems(bd(it({ type: 'Product Backlog Item', state: 'Committed' })), rd('processes.json').Scrum), []);
console.log('policyProblems');
const pol = { minReviewers: { count: 2, creatorVoteCounts: false, resetOnSourcePush: true }, linkedWorkItems: { blocking: true }, commentResolution: { blocking: true }, mergeTypes: ['squash'], buildValidation: { name: 'ci', blocking: true, expiration: 'immediately' }, requiredReviewers: [{ path: '/infra/', reviewers: ['x'], blocking: true }] };
t('sạch', m.policyProblems(pol), []);
t('một người duyệt', m.policyProblems({ ...pol, minReviewers: { ...pol.minReviewers, count: 1 } }), ['FEW_REVIEWERS']);
t('không có khối reviewers', m.policyProblems({ ...pol, minReviewers: undefined }), ['FEW_REVIEWERS', 'NO_RESET_ON_PUSH']);
t('tác giả tự bỏ phiếu', m.policyProblems({ ...pol, minReviewers: { ...pol.minReviewers, creatorVoteCounts: true } }), ['CREATOR_VOTE_COUNTS']);
t('không xoá phiếu khi push', m.policyProblems({ ...pol, minReviewers: { ...pol.minReviewers, resetOnSourcePush: false } }), ['NO_RESET_ON_PUSH']);
t('không bắt liên kết phiếu', m.policyProblems({ ...pol, linkedWorkItems: { blocking: false } }), ['NO_WORKITEM_LINK']);
t('không bắt giải quyết bình luận', m.policyProblems({ ...pol, commentResolution: undefined }), ['NO_COMMENT_RESOLUTION']);
t('chưa hạn chế cách gộp', m.policyProblems({ ...pol, mergeTypes: [] }), ['NO_MERGE_STRATEGY']);
t('không build validation', m.policyProblems({ ...pol, buildValidation: undefined }), ['NO_BUILD_VALIDATION']);
t('build chỉ để tham khảo', m.policyProblems({ ...pol, buildValidation: { ...pol.buildValidation, blocking: false, expiration: 'never' } }), ['BUILD_NOT_BLOCKING']);
t('build kết quả cũ không hết hạn', m.policyProblems({ ...pol, buildValidation: { ...pol.buildValidation, expiration: 'never' } }), ['BUILD_NEVER_EXPIRES']);
t('/infra/ không có người phụ trách', m.policyProblems({ ...pol, requiredReviewers: [] }), ['INFRA_NO_OWNER']);
console.log('traceProblems');
const tb = { doneStates: ['Closed'], items: [{ id: 4, state: 'Closed' }, { id: 5, state: 'Active' }] };
const tr = { commits: [{ sha: 's1', author: 'Linh', msg: 'Thêm #4', pr: 1 }], prs: [{ id: 1, status: 'completed', createdBy: 'Linh', workItems: [4] }], deployments: [{ run: 9, environment: 'production', sha: 's1', approvedBy: ['Cường'] }] };
t('sạch', m.traceProblems(tr, tb), []);
t('commit không mã phiếu', m.traceProblems({ ...tr, commits: [{ ...tr.commits[0], msg: 'Thêm' }] }, tb), ['COMMIT_NO_ITEM:s1']);
t('commit trỏ phiếu không có', m.traceProblems({ ...tr, commits: [{ ...tr.commits[0], msg: 'Thêm #77' }] }, tb), ['COMMIT_UNKNOWN_ITEM:s1']);
t('PR không phiếu', m.traceProblems({ ...tr, prs: [{ ...tr.prs[0], workItems: [] }] }, tb), ['PR_NO_ITEM:1']);
t('deploy không ai duyệt', m.traceProblems({ ...tr, deployments: [{ ...tr.deployments[0], approvedBy: [] }] }, tb), ['DEPLOY_NO_APPROVAL:9']);
t('staging không bị luật production', m.traceProblems({ ...tr, deployments: [{ ...tr.deployments[0], environment: 'staging', approvedBy: [] }] }, tb), []);
t('tự duyệt (trùng tác giả commit)', m.traceProblems({ ...tr, deployments: [{ ...tr.deployments[0], approvedBy: ['Linh'] }] }, tb), ['SELF_APPROVED:9']);
t('sha lạ', m.traceProblems({ ...tr, deployments: [{ ...tr.deployments[0], sha: 'zzz' }] }, tb), ['DEPLOY_UNKNOWN_SHA:9']);
t('commit không qua PR', m.traceProblems({ ...tr, commits: [{ ...tr.commits[0], pr: null }] }, tb), ['DEPLOY_NO_PR:9']);
t('PR chưa gộp', m.traceProblems({ ...tr, prs: [{ ...tr.prs[0], status: 'active' }] }, tb), ['DEPLOY_UNMERGED:9']);
t('phiếu chưa đóng', m.traceProblems({ ...tr, prs: [{ ...tr.prs[0], workItems: [5] }] }, tb), ['ITEM_NOT_CLOSED:5']);
t('một phiếu chưa đóng chỉ báo một lần', m.traceProblems({ ...tr, deployments: [tr.deployments[0], { ...tr.deployments[0], run: 10 }], prs: [{ ...tr.prs[0], workItems: [5] }] }, tb), ['ITEM_NOT_CLOSED:5']);
console.log('visibleProblems');
const vv = { queries: [{ id: 'q1', shared: true }, { id: 'q2', shared: false }], dashboard: { name: 'D', audience: 'client', widgets: [{ name: 'a', queryId: 'q1' }] }, plan: [{ name: 'A', start: '2026-12-01', end: '2026-12-10', after: null }, { name: 'B', start: '2026-12-11', end: '2026-12-20', after: 'A' }], wiki: { pages: ['Home', 'X'], links: [{ from: 'Home', to: 'X' }] } };
t('sạch', m.visibleProblems(vv), []);
t('widget trỏ truy vấn không có', m.visibleProblems({ ...vv, dashboard: { ...vv.dashboard, widgets: [{ name: 'a', queryId: 'q9' }] } }), ['WIDGET_NO_QUERY:a']);
t('truy vấn riêng tư trên dashboard khách', m.visibleProblems({ ...vv, dashboard: { ...vv.dashboard, widgets: [{ name: 'a', queryId: 'q2' }] } }), ['QUERY_NOT_SHARED:a']);
t('dashboard nội bộ không cần chia sẻ', m.visibleProblems({ ...vv, dashboard: { ...vv.dashboard, audience: 'team', widgets: [{ name: 'a', queryId: 'q2' }] } }), []);
t('khách mà 9 ô', m.visibleProblems({ ...vv, dashboard: { ...vv.dashboard, widgets: Array.from({ length: 9 }, (_, i) =&gt; ({ name: &#96;n&#36;{i}&#96;, queryId: null })) } }), ['TOO_MANY_WIDGETS:D']);
t('phụ thuộc lệch ngày', m.visibleProblems({ ...vv, plan: [vv.plan[0], { ...vv.plan[1], start: '2026-12-05' }] }), ['DEP_ORDER:A&gt;B']);
t('phụ thuộc vào tên không có', m.visibleProblems({ ...vv, plan: [{ ...vv.plan[1], after: 'Z' }] }), ['DEP_MISSING:B']);
t('liên kết wiki gãy', m.visibleProblems({ ...vv, wiki: { pages: ['Home'], links: [{ from: 'Home', to: 'X' }] } }), ['WIKI_LINK_BROKEN:Home&gt;X']);
console.log('kế hoạch thật');
const all = (d) =&gt; { const p = rd(&#96;&#36;{d}/team.json&#96;); return [...m.boardProblems(p.board, rd('processes.json')[p.process]), ...m.policyProblems(p.policy), ...m.traceProblems(p.trace, { ...p.board, doneStates: p.doneStates }), ...m.visibleProblems(p.visible)]; };
t('plan/ (bản nháp) có đúng 32 phát hiện', all('plan').length === 32 ? [] : ['sai số lượng'], []);
t('plan.fixed/ sạch', all('plan.fixed'), []);
console.log(&#96;&#92;n&#36;{pass}/&#36;{pass + fail} phép thử đạt&#96;);
process.exit(fail ? 1 : 0);</code></pre>
<pre><code class="language-javascript">// report-team.mjs &lt;tệp-hàm&gt; &lt;thư-mục-kế-hoạch&gt; — chạy cả bốn hàm trên team.json và in báo cáo theo hạng mục.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const m = await import(pathToFileURL(resolve(process.argv[2] ?? './team.mjs')).href);
const dir = process.argv[3] ?? 'plan';
const here = new URL('.', import.meta.url);
const plan = JSON.parse(readFileSync(new URL(&#96;./&#36;{dir}/team.json&#96;, here), 'utf8'));
const procs = JSON.parse(readFileSync(new URL('./processes.json', here), 'utf8'));
const proc = procs[plan.process];
const board = { ...plan.board, doneStates: plan.doneStates };
const groups = [
  ['Bảng việc (8.1)', m.boardProblems(plan.board, proc)],
  ['Chính sách nhánh (8.2)', m.policyProblems(plan.policy)],
  ['Truy vết tới production (8.3)', m.traceProblems(plan.trace, board)],
  ['Thứ khách nhìn thấy (8.4)', m.visibleProblems(plan.visible)],
];
let n = 0;
for (const [name, list] of groups) {
  console.log(&#96;&#36;{name}: &#36;{list.length}&#96;);
  for (const x of list) console.log(&#96;  - &#36;{x}&#96;);
  n += list.length;
}
console.log(&#96;Tổng: &#36;{n} phát hiện&#96;);</code></pre>
<pre><code class="language-json">{
  "ghiChu": "BẢN ĐÃ SỬA tay từ plan/team.json",
  "process": "Agile",
  "doneStates": [
    "Closed"
  ],
  "board": {
    "projectRoot": "LabFlow",
    "items": [
      {
        "id": 1,
        "type": "Epic",
        "title": "Đặt phòng lab và mượn thiết bị",
        "state": "Active",
        "assignedTo": "Cường",
        "iteration": "LabFlow",
        "parent": null
      },
      {
        "id": 2,
        "type": "Feature",
        "title": "Đặt phòng lab",
        "state": "Active",
        "assignedTo": "Cường",
        "iteration": "LabFlow",
        "parent": 1
      },
      {
        "id": 3,
        "type": "Feature",
        "title": "Mượn thiết bị",
        "state": "New",
        "assignedTo": "",
        "iteration": "LabFlow",
        "parent": 1
      },
      {
        "id": 4,
        "type": "User Story",
        "title": "Sinh viên đặt phòng theo khung giờ",
        "state": "Closed",
        "assignedTo": "An",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 2
      },
      {
        "id": 5,
        "type": "User Story",
        "title": "Chặn đặt trùng giờ",
        "state": "Closed",
        "assignedTo": "Minh",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 2
      },
      {
        "id": 6,
        "type": "Task",
        "title": "Viết API POST /bookings",
        "state": "Closed",
        "assignedTo": "Linh",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 4
      },
      {
        "id": 7,
        "type": "Task",
        "title": "Viết test đặt trùng",
        "state": "New",
        "assignedTo": "Linh",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 4
      },
      {
        "id": 8,
        "type": "User Story",
        "title": "Mượn máy đo kèm phòng",
        "state": "Active",
        "assignedTo": "An",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 2
      },
      {
        "id": 9,
        "type": "Bug",
        "title": "Đặt phòng lúc 23:59 báo lỗi 500",
        "state": "Closed",
        "assignedTo": "Minh",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": null
      },
      {
        "id": 10,
        "type": "Task",
        "title": "Cấu hình CI",
        "state": "Active",
        "assignedTo": "Linh",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 4
      },
      {
        "id": 11,
        "type": "Task",
        "title": "Viết tài liệu API",
        "state": "New",
        "assignedTo": "Linh",
        "iteration": "LabFlow&#92;&#92;Sprint 1",
        "parent": 4
      },
      {
        "id": 12,
        "type": "User Story",
        "title": "Báo cáo tuần",
        "state": "New",
        "assignedTo": "",
        "iteration": "LabFlow",
        "parent": 2
      }
    ]
  },
  "policy": {
    "branch": "main",
    "minReviewers": {
      "count": 2,
      "creatorVoteCounts": false,
      "resetOnSourcePush": true
    },
    "linkedWorkItems": {
      "blocking": true
    },
    "commentResolution": {
      "blocking": true
    },
    "mergeTypes": [
      "squash"
    ],
    "buildValidation": {
      "name": "labflow-ci",
      "blocking": true,
      "expiration": "immediately"
    },
    "requiredReviewers": [
      {
        "path": "/infra/",
        "reviewers": [
          "infra-lead"
        ],
        "blocking": true
      }
    ]
  },
  "trace": {
    "commits": [
      {
        "sha": "a1b2c3d",
        "author": "Linh",
        "msg": "Thêm API đặt phòng #4",
        "pr": 21
      },
      {
        "sha": "b2c3d4e",
        "author": "Linh",
        "msg": "Sửa lỗi múi giờ #4",
        "pr": 22
      },
      {
        "sha": "c3d4e5f",
        "author": "Minh",
        "msg": "Chặn trùng giờ #5",
        "pr": 23
      },
      {
        "sha": "d4e5f6a",
        "author": "Cường",
        "msg": "Hotfix cấu hình #6",
        "pr": 25
      },
      {
        "sha": "e5f6a7b",
        "author": "Minh",
        "msg": "Sửa lỗi 23:59 #9",
        "pr": 24
      }
    ],
    "prs": [
      {
        "id": 21,
        "status": "completed",
        "createdBy": "Linh",
        "workItems": [
          4
        ]
      },
      {
        "id": 22,
        "status": "completed",
        "createdBy": "Linh",
        "workItems": [
          4
        ]
      },
      {
        "id": 23,
        "status": "completed",
        "createdBy": "Minh",
        "workItems": [
          5
        ]
      },
      {
        "id": 24,
        "status": "completed",
        "createdBy": "Minh",
        "workItems": [
          9
        ]
      },
      {
        "id": 25,
        "status": "completed",
        "createdBy": "Cường",
        "workItems": [
          6
        ]
      }
    ],
    "deployments": [
      {
        "run": 301,
        "environment": "production",
        "sha": "a1b2c3d",
        "approvedBy": [
          "Cường"
        ]
      },
      {
        "run": 302,
        "environment": "production",
        "sha": "b2c3d4e",
        "approvedBy": [
          "Cường"
        ]
      },
      {
        "run": 303,
        "environment": "production",
        "sha": "c3d4e5f",
        "approvedBy": [
          "Cường"
        ]
      },
      {
        "run": 304,
        "environment": "production",
        "sha": "d4e5f6a",
        "approvedBy": [
          "Linh"
        ]
      },
      {
        "run": 305,
        "environment": "production",
        "sha": "e5f6a7b",
        "approvedBy": [
          "Cường"
        ]
      },
      {
        "run": 307,
        "environment": "staging",
        "sha": "b2c3d4e",
        "approvedBy": []
      }
    ]
  },
  "visible": {
    "queries": [
      {
        "id": "q-bug-mo",
        "name": "Bug đang mở",
        "shared": true
      },
      {
        "id": "q-sprint",
        "name": "Việc của sprint",
        "shared": true
      },
      {
        "id": "q-risk",
        "name": "Rủi ro mở",
        "shared": true
      }
    ],
    "dashboard": {
      "name": "Cho khách",
      "audience": "client",
      "widgets": [
        {
          "name": "Bug đang mở",
          "queryId": "q-bug-mo"
        },
        {
          "name": "Tiến độ sprint",
          "queryId": "q-sprint"
        },
        {
          "name": "Rủi ro",
          "queryId": "q-risk"
        },
        {
          "name": "Ghi chú 1",
          "queryId": null
        },
        {
          "name": "Ghi chú 2",
          "queryId": null
        },
        {
          "name": "Ghi chú 3",
          "queryId": null
        }
      ]
    },
    "plan": [
      {
        "name": "API đặt phòng",
        "start": "2026-12-01",
        "end": "2026-12-20",
        "after": null
      },
      {
        "name": "Giao diện đặt phòng",
        "start": "2026-12-21",
        "end": "2027-01-05",
        "after": "API đặt phòng"
      },
      {
        "name": "Kiểm thử",
        "start": "2027-01-06",
        "end": "2027-01-12",
        "after": "Giao diện đặt phòng"
      },
      {
        "name": "Triển khai",
        "start": "2027-01-13",
        "end": "2027-01-15",
        "after": "Kiểm thử"
      }
    ],
    "wiki": {
      "pages": [
        "Home",
        "Kien-truc/So-do",
        "Van-hanh/Runbook",
        "Van-hanh/Backup",
        "Kien-truc/Deploy"
      ],
      "links": [
        {
          "from": "Home",
          "to": "Kien-truc/So-do"
        },
        {
          "from": "Home",
          "to": "Van-hanh/Backup"
        },
        {
          "from": "Van-hanh/Runbook",
          "to": "Kien-truc/Deploy"
        }
      ]
    }
  }
}</code></pre>

<h3>Mã khởi đầu — chạy để thấy nó sai ở đâu</h3>
<pre><code class="language-bash">node check-team.mjs ./team.mjs
node report-team.mjs ./team.mjs plan</code></pre>
<p>Bốn hàm đang trả về mảng rỗng, nên phép thử "sạch" qua còn mọi phép thử đòi bắt lỗi thì đỏ (cắt bớt):</p>
<div class="out">boardProblems
  ✓ sạch
  ✗ loại lạ
      cần : ["BAD_TYPE:1"]
      được: []
  ✗ trạng thái của quy trình khác
      cần : ["BAD_STATE:1"]
      được: []
  ✗ story không có cha
      cần : ["NO_PARENT:1"]
      được: []
  ✗ cha không tồn tại
      cần : ["PARENT_MISSING:1"]
      được: []
…</div>
<p>Và báo cáo trên bản nháp cho thấy máy chưa thấy gì (0 phát hiện) dù bản nháp có lỗi:</p>
<div class="out">Bảng việc (8.1): 0
Chính sách nhánh (8.2): 0
Truy vết tới production (8.3): 0
Thứ khách nhìn thấy (8.4): 0
Tổng: 0 phát hiện</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "0 phát hiện" nghe như tin tốt.</strong> Bộ kiểm trống cũng in 0. Ở dòng cuối của <code>check-team.mjs</code> có hai phép thử khoá lại việc này: bản nháp <code>plan/</code> phải ra đúng 32 phát hiện và <code>plan.fixed/</code> phải ra 0. Một bộ kiểm chỉ đáng tin khi bạn đã thấy nó đỏ trên đồ hỏng. Đừng nộp bộ kiểm mà chưa từng thấy nó bắt lỗi.</p></div>

<h3>Gợi ý — từng tầng một, tự làm trước</h3>
<p><strong>Bậc 1 (hướng nghĩ).</strong> Mỗi luật là một câu hỏi "có đúng không?" cộng một mã nếu sai. Làm từng phép thử đỏ một: đọc tên phép thử, đọc kết quả "cần" và "được", sửa đúng một chỗ, chạy lại. Đừng viết cả hàm rồi mới chạy.</p>
<p><strong>Bậc 2 (công cụ).</strong> Với <code>boardProblems</code>: dựng <code>Map</code> từ id sang phiếu để tra cha; <code>proc.hierarchy.indexOf(loại)</code> cho biết tầng (0 là Epic, không cần cha). Với <code>traceProblems</code>: tìm mã phiếu bằng biểu thức <code>/#(&#92;d+)/g</code>; dùng <code>Set</code> để mỗi phiếu chưa đóng chỉ báo một lần; <code>continue</code> sau mã DEPLOY_ khi các kiểm tra sau không còn ý nghĩa. Với <code>visibleProblems</code>: ngày dạng <code>YYYY-MM-DD</code> so sánh được bằng so sánh chuỗi.</p>
<p><strong>Bậc 3 (gần lời giải).</strong> Ở <code>policyProblems</code>, <code>BUILD_NEVER_EXPIRES</code> chỉ đáng báo khi build đã bắt buộc: một build "chỉ tham khảo" thì chuyện hết hạn chưa đáng bàn, nên hai mã loại trừ nhau (<code>else if</code>). Ở <code>traceProblems</code>, người duyệt trùng với người viết commit <em>hoặc</em> người tạo PR là tự duyệt.</p>

<h3>Chạy thật để CLI tự nói những điều lab dựa vào</h3>
<p>Phần B dựa vào lệnh <code>az repos policy list</code>. Trước khi tin bài, hỏi chính CLI (không cần tài khoản; <code>AZURE_CONFIG_DIR</code> trỏ vào thư mục rỗng để không đụng phiên đăng nhập nào, cần extension <code>azure-devops</code> đã cài):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# CHẠY THẬT: chỉ --help (không đăng nhập, không chạm tài khoản). Đứng ở gốc thư mục làm việc của làn.
export AZURE_CONFIG_DIR=tmp/azure-trong
az repos policy list --help 2&gt;&amp;1 &lt; /dev/null | grep -E '^    --(branch|repository-id) |^Command|^    az repos'</code></pre>
<div class="out">Command
    az repos policy list : List all policies in a project.
    --branch             : Branch name to filter results by exact match of branch name. The
    --repository-id      : ID of the repository to filter results by exact match of the repository</div>
<p>Hai cờ <code>--repository-id</code> và <code>--branch</code> là hai cờ lọc; trang tài liệu của lệnh nói cờ <code>--branch</code> chỉ dùng được khi có <code>--repository-id</code>. Đó là lý do <code>lab-8.sh</code> luôn đưa cả hai.</p>

<h3>Phần B — kiểm chính sách nhánh thật trên tổ chức của bạn</h3>
<p>Cần: tổ chức Azure DevOps và project <code>LabFlow</code> từ bài 0.1, repo <code>labflow</code> và pipeline <code>labflow-ci</code> từ bài 8.2, <code>az login</code>, extension <code>azure-devops</code>. Thay <code>TEN-TO-CHUC</code> bằng tên thật. Script không ghi PAT, không tạo tài nguyên tính tiền. Nếu <code>main</code> còn các chính sách của bài 8.2, gỡ chúng trước bằng <code>lab-8-down.sh</code> (in ở mục dọn dẹp; nó xoá <em>mọi</em> chính sách trên <code>main</code> của repo này), nếu không bộ kiểm thấy cả các chính sách đúng cũ và sẽ không in đủ bốn mã.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 8 Phần B — dựng bộ chính sách CỐ Ý SAI trên project LabFlow của bạn rồi xuất ra để bộ kiểm bắt.
# Cần: az login; az extension add --name azure-devops; project LabFlow + repo labflow + pipeline labflow-ci (bài 8.2).
# KHÔNG tạo tài nguyên Azure tính tiền. KHÔNG dán PAT vào script.
set -euo pipefail
ORG="&#36;{1:?Dùng: ./lab-8.sh https://dev.azure.com/TEN-TO-CHUC}"
az devops configure --defaults organization="$ORG" project=LabFlow
REPO_ID=$(az repos show --repository labflow --query id --output tsv)
PIPE_ID=$(az pipelines show --name labflow-ci --query id --output tsv)

# Sai 1 + 2: chỉ một người duyệt, và phiếu của tác giả PR được tính
az repos policy approver-count create --repository-id "$REPO_ID" --branch main &#92;
  --blocking true --enabled true --minimum-approver-count 1 &#92;
  --creator-vote-counts true --allow-downvotes false --reset-on-source-push true

# Sai 3: build validation chỉ để tham khảo (blocking false)
az repos policy build create --repository-id "$REPO_ID" --branch main --blocking false --enabled true &#92;
  --build-definition-id "$PIPE_ID" --display-name "labflow-ci" &#92;
  --manual-queue-only false --queue-on-source-update-only true --valid-duration 720

# (Sai 4: không đặt required-reviewer cho /infra/ — thiếu là một lỗi)
mkdir -p live
az repos policy list --repository-id "$REPO_ID" --branch main --output json &gt; live/policy.json
node audit-live.mjs live || true</code></pre>
<p>Bài không biết tổ chức của bạn nên đây là lệnh cho bạn gõ, không có output giả. <code>lab-8.sh</code> cố ý tạo chính sách sai ba chỗ (một người duyệt, phiếu tác giả được tính, build chỉ tham khảo) và bỏ sót một chỗ (không có người phụ trách /infra/). Trước khi chạy ở máy bạn, xem bộ kiểm của lab hoạt động trên hai thư mục mẫu do bài viết tay:</p>
<pre><code class="language-javascript">// audit-live.mjs &lt;thư-mục&gt; — đọc policy.json (kết quả &#96;az repos policy list --output json&#96;) và kiểm năm luật cho nhánh main.
// Lọc theo type.id (GUID cố định của loại chính sách), KHÔNG theo type.displayName: tên hiển thị có thể khác chữ bạn nhớ
// ("Minimum number of reviewers" trên giao diện, chuỗi khác trong JSON...), còn GUID thì không đổi. Các trường dùng: isEnabled, isBlocking,
// type.id, settings.scope[].refName, settings.minimumApproverCount, settings.creatorVoteCounts, settings.filenamePatterns.
// Đối chiếu MỘT lần với live/policy.json thật của bạn: ba GUID dưới đây phải xuất hiện trong đó.
import { readFileSync } from 'node:fs';
const dir = process.argv[2] ?? 'live';
const list = JSON.parse(readFileSync(&#96;&#36;{dir}/policy.json&#96;, 'utf8'));
const onMain = (p) =&gt; p.isEnabled &amp;&amp; (p.settings?.scope ?? []).some((s) =&gt; s.refName === 'refs/heads/main');
const mine = list.filter(onMain);
const MIN_REVIEWERS = 'fa4e907d-c16b-4a4c-9dfa-4906e5d171dd';
const BUILD = '0609b952-1397-4640-95ec-e00a01b2c241';
const REQUIRED_REVIEWERS = 'fd2167ab-b0be-447a-8ec8-39368250530e';
const ofType = (id) =&gt; mine.filter((p) =&gt; p.type?.id === id);
const out = [];
if (mine.length &gt; 0 &amp;&amp; ofType(MIN_REVIEWERS).length === 0) {
  // chẩn đoán sang stderr (không lẫn vào kết quả): loại chính sách thật đang có trên main
  const seen = [...new Set(mine.map((p) =&gt; &#96;&#36;{p.type?.id} = &#36;{p.type?.displayName}&#96;))];
  console.error(&#96;Không thấy loại Minimum reviewers (&#36;{MIN_REVIEWERS}). Các loại đang bật trên main:&#92;n  &#36;{seen.join('&#92;n  ')}&#96;);
}
const min = ofType(MIN_REVIEWERS)[0];
if (!min || !(min.settings.minimumApproverCount &gt;= 2)) out.push('FEW_REVIEWERS');
if (min?.settings.creatorVoteCounts === true) out.push('CREATOR_VOTE_COUNTS');
const builds = ofType(BUILD);
if (builds.length === 0) out.push('NO_BUILD_VALIDATION');
else if (!builds.some((b) =&gt; b.isBlocking === true)) out.push('BUILD_NOT_BLOCKING');
const infra = ofType(REQUIRED_REVIEWERS).some((p) =&gt; p.isBlocking === true &amp;&amp; (p.settings.filenamePatterns ?? []).some((f) =&gt; f.startsWith('/infra')));
if (!infra) out.push('INFRA_NO_OWNER');
console.log(&#96;&#36;{dir}: &#36;{list.length} chính sách đọc được, &#36;{mine.length} đang bật trên main&#96;);
for (const x of out) console.log(&#96;  - &#36;{x}&#96;);
console.log(&#96;Tổng: &#36;{out.length} phát hiện&#96;);
process.exit(out.length ? 1 : 0);</code></pre>
<pre><code class="language-json">[
  {
    "id": 1,
    "isEnabled": true,
    "isBlocking": true,
    "type": {
      "id": "fa4e907d-c16b-4a4c-9dfa-4906e5d171dd",
      "displayName": "Minimum number of reviewers"
    },
    "settings": {
      "minimumApproverCount": 1,
      "creatorVoteCounts": true,
      "scope": [
        {
          "refName": "refs/heads/main",
          "matchKind": "Exact",
          "repositoryId": "00000000-0000-0000-0000-000000000000"
        }
      ]
    }
  },
  {
    "id": 2,
    "isEnabled": true,
    "isBlocking": false,
    "type": {
      "id": "0609b952-1397-4640-95ec-e00a01b2c241",
      "displayName": "Build"
    },
    "settings": {
      "buildDefinitionId": 5,
      "scope": [
        {
          "refName": "refs/heads/main",
          "matchKind": "Exact",
          "repositoryId": "00000000-0000-0000-0000-000000000000"
        }
      ]
    }
  }
]</code></pre>
<pre><code class="language-json">[
  {
    "id": 1,
    "isEnabled": true,
    "isBlocking": true,
    "type": {
      "id": "fa4e907d-c16b-4a4c-9dfa-4906e5d171dd",
      "displayName": "Minimum number of reviewers"
    },
    "settings": {
      "minimumApproverCount": 2,
      "creatorVoteCounts": false,
      "scope": [
        {
          "refName": "refs/heads/main",
          "matchKind": "Exact",
          "repositoryId": "00000000-0000-0000-0000-000000000000"
        }
      ]
    }
  },
  {
    "id": 2,
    "isEnabled": true,
    "isBlocking": true,
    "type": {
      "id": "0609b952-1397-4640-95ec-e00a01b2c241",
      "displayName": "Build"
    },
    "settings": {
      "buildDefinitionId": 5,
      "scope": [
        {
          "refName": "refs/heads/main",
          "matchKind": "Exact",
          "repositoryId": "00000000-0000-0000-0000-000000000000"
        }
      ]
    }
  },
  {
    "id": 3,
    "isEnabled": true,
    "isBlocking": true,
    "type": {
      "id": "fd2167ab-b0be-447a-8ec8-39368250530e",
      "displayName": "Required reviewers"
    },
    "settings": {
      "requiredReviewerIds": [
        "00000000-0000-0000-0000-000000000001"
      ],
      "filenamePatterns": [
        "/infra/*"
      ],
      "addedFilesOnly": false,
      "message": null,
      "scope": [
        {
          "refName": "refs/heads/main",
          "matchKind": "Exact",
          "repositoryId": "00000000-0000-0000-0000-000000000000"
        }
      ]
    }
  }
]</code></pre>
<div class="out">live.sample-truoc: 2 chính sách đọc được, 2 đang bật trên main
  - FEW_REVIEWERS
  - CREATOR_VOTE_COUNTS
  - BUILD_NOT_BLOCKING
  - INFRA_NO_OWNER
Tổng: 4 phát hiện</div>
<div class="out">live.sample-sau: 3 chính sách đọc được, 3 đang bật trên main
Tổng: 0 phát hiện</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> sau <code>./lab-8.sh https://dev.azure.com/TEN-TO-CHUC</code>, các lệnh <code>az repos policy … create</code> in JSON của chính sách vừa tạo, rồi <code>audit-live.mjs</code> in đúng bốn dòng <code>FEW_REVIEWERS</code>, <code>CREATOR_VOTE_COUNTS</code>, <code>BUILD_NOT_BLOCKING</code>, <code>INFRA_NO_OWNER</code> và "Tổng: 4 phát hiện". Đạt khi: bốn mã đó, không hơn không kém. Nếu <code>audit-live.mjs</code> in 0 chính sách đọc được, mở <code>live/policy.json</code> xem tên trường có khác với mẫu không: bài chỉ dựa vào ví dụ trên trang REST của Microsoft, và kết quả thật là điều bạn kiểm; nếu tên khác, sửa <code>audit-live.mjs</code> cho khớp rồi ghi lại sự khác biệt vào README. Đối chiếu cả <em>loại chính sách</em>, không chỉ tên trường: <code>audit-live.mjs</code> và <code>lab-8-sua.sh</code> chọn chính sách theo <code>type.id</code> (Minimum reviewers <code>fa4e907d-c16b-4a4c-9dfa-4906e5d171dd</code>, Build <code>0609b952-1397-4640-95ec-e00a01b2c241</code>, Required reviewers <code>fd2167ab-b0be-447a-8ec8-39368250530e</code>), vì tên hiển thị chỉ là nhãn và có thể khác với chữ bạn nhớ (trên cổng là "Minimum number of reviewers", không phải "Minimum approval count"). Mở <code>live/policy.json</code> và xác nhận ba GUID đó có mặt; nếu bộ kiểm in ra stderr dòng "không thấy loại…" kèm danh sách các loại nó thấy, chép GUID thật từ đó. Gõ sai chuỗi loại là lý do dễ nhất khiến bạn thấy <code>FEW_REVIEWERS</code> mãi.</p></div>
<div class="callout danger"><p><strong>Luật giờ có răng — nếu bạn làm một mình thì CHƯA chạy <code>lab-8-sua.sh</code>.</strong> Sau khi chạy, main cần <strong>2 người duyệt</strong>, phiếu của chính tác giả PR <em>không</em> được tính, và thay đổi dưới <code>/infra/</code> cần người phụ trách bạn đã nêu. Người học một mình sẽ không bao giờ hoàn tất được PR vào main sau đó, kể cả PR của Phần C. Chọn một trong ba: (1) <strong>nên làm:</strong> làm Mốc 8 và việc đẩy nhánh + PR của Phần C trước, chạy <code>lab-8-sua.sh</code> là bước cuối trước khi dọn; (2) mời thêm <strong>hai</strong> tài khoản (email khác) vào project và để cả hai cùng duyệt: luật cần 2 phiếu mà phiếu của bạn không tính, nên một tài khoản thêm là chưa đủ; (3) chỉ với lab cá nhân: chạy <code>MIN_APPROVERS=1 ./lab-8-sua.sh …</code> — nhưng phiếu tác giả vẫn không được tính nên vẫn cần tài khoản thứ hai, và bộ kiểm sẽ in <code>FEW_REVIEWERS</code> (đó là luật bị hạ có chủ ý, không phải lỗi). Đây là cái giá của "luật có răng": nó cản cả bạn.</p></div>
<p>Sửa bằng <code>lab-8-sua.sh</code> (xoá chính sách cũ trên main theo <code>type.id</code> để chạy lần hai không sinh bản trùng, tạo lại đúng, thêm người phụ trách /infra/ và bắt liên kết phiếu):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 8 Phần B — sửa: xoá các chính sách cũ trên main theo type.id (không theo tên hiển thị), tạo lại đúng, thêm required-reviewer cho /infra/.
# LUẬT NÀY CÓ RĂNG: sau khi chạy, main cần 2 người duyệt (phiếu tác giả không tính) và người phụ trách /infra/. Làm một mình thì
# hoàn tất PR của Phần C TRƯỚC khi chạy script này. Lab cá nhân có thể hạ: MIN_APPROVERS=1 ./lab-8-sua.sh ... (bộ kiểm sẽ báo FEW_REVIEWERS — đúng ý).
set -euo pipefail
MIN_APPROVERS="&#36;{MIN_APPROVERS:-2}"
# GUID loại chính sách: Minimum reviewers / Build / Required reviewers / Work item linking
TYPE_IDS="fa4e907d-c16b-4a4c-9dfa-4906e5d171dd 0609b952-1397-4640-95ec-e00a01b2c241 fd2167ab-b0be-447a-8ec8-39368250530e 40e92b44-2fe1-4dd6-b3d8-74a9c21d0c6e"
ORG="&#36;{1:?Dùng: ./lab-8-sua.sh https://dev.azure.com/TEN-TO-CHUC reviewer@example.com}"
REVIEWER="&#36;{2:?Cần email của một thành viên thật làm người phụ trách /infra/}"
az devops configure --defaults organization="$ORG" project=LabFlow
REPO_ID=$(az repos show --repository labflow --query id --output tsv)
PIPE_ID=$(az pipelines show --name labflow-ci --query id --output tsv)
mkdir -p live
# Xoá theo type.id để chạy lại nhiều lần không sinh chính sách trùng. Đối chiếu live/policy.json: GUID phải khớp.
for T in $TYPE_IDS; do
  for ID in $(az repos policy list --repository-id "$REPO_ID" --branch main --query "[?type.id=='$T'].id" --output tsv); do
    az repos policy delete --id "$ID" --yes
  done
done
az repos policy approver-count create --repository-id "$REPO_ID" --branch main &#92;
  --blocking true --enabled true --minimum-approver-count "$MIN_APPROVERS" &#92;
  --creator-vote-counts false --allow-downvotes false --reset-on-source-push true
az repos policy build create --repository-id "$REPO_ID" --branch main --blocking true --enabled true &#92;
  --build-definition-id "$PIPE_ID" --display-name "labflow-ci" &#92;
  --manual-queue-only false --queue-on-source-update-only true --valid-duration 720
az repos policy required-reviewer create --repository-id "$REPO_ID" --branch main --blocking true --enabled true &#92;
  --required-reviewer-ids "$REVIEWER" --message "Thay đổi hạ tầng cần người phụ trách duyệt" --path-filter "/infra/*"
az repos policy work-item-linking create --repository-id "$REPO_ID" --branch main --blocking true --enabled true
az repos policy list --repository-id "$REPO_ID" --branch main --output json &gt; live/policy.json
node audit-live.mjs live</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> script xoá hai chính sách cũ, tạo lại, rồi <code>audit-live.mjs</code> in "Tổng: 0 phát hiện". Email thứ hai phải là một thành viên thật của tổ chức của bạn (một địa chỉ ví dụ sẽ làm lệnh <code>required-reviewer create</code> báo lỗi). Đạt khi: lần chạy cuối ra 0 phát hiện.</p></div>
<p>Rồi thử bằng tay một lần để thấy "luật có răng": tạo một PR vào main <em>không</em> gắn work item. Cần thấy nút hoàn tất bị chặn bởi một điều kiện chưa đạt liên quan tới work item (chữ chính xác tuỳ giao diện); gắn một phiếu vào PR thì điều kiện đó chuyển sang đạt. Đó là bằng chứng chính sách chạy thật, không chỉ nằm trong JSON.</p>

<h3>🛠 Mốc dự án 8 — nộp thẻ "khách hỏi, tôi truy ngược trong mấy phút"</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài 0.1 (đề tài tự chọn làm theo đúng các yêu cầu chung; yêu cầu nào không hợp thì ghi trong README phần nào thay thế). Bảng dưới là gợi ý, không phải đáp án.</p>
<table>
<thead><tr><th>Đề tài</th><th>Câu hỏi khách hay hỏi</th><th>Gợi ý ô dashboard cho khách</th></tr></thead>
<tbody>
<tr><td>LabFlow (mẫu)</td><td>Bản phát hành tối qua sửa lỗi đặt phòng nào, ai yêu cầu, ai duyệt?</td><td>Bug đặt phòng còn mở; việc sprint đã xong</td></tr>
<tr><td>API thư viện</td><td>Chức năng gia hạn sách lên production từ lúc nào và ai duyệt?</td><td>Việc của sprint; bug phiếu mượn</td></tr>
<tr><td>Cửa hàng nhỏ</td><td>Thay đổi tính phí vận chuyển đi cùng yêu cầu nào?</td><td>Bug đơn hàng; việc sắp giao</td></tr>
<tr><td>Nộp bài và chấm điểm</td><td>Lần sửa luật chấm điểm do ai duyệt, kiểm lại thế nào?</td><td>Bug chấm điểm; tiến độ theo tuần</td></tr>
<tr><td>Đồ án SWP391 của nhóm</td><td>Chọn câu hỏi giảng viên hay hỏi; ghi nhóm dùng Azure Repos hay GitHub</td><td>Việc theo thành viên; bug còn mở</td></tr>
<tr><td>Tự chọn</td><td>Một câu hỏi thật, bắt đầu bằng "bản phát hành… do ai duyệt…"</td><td>Hai tới bốn ô, mỗi ô trả lời một câu hỏi</td></tr>
</tbody>
</table>
<p><strong>Yêu cầu của mốc:</strong></p>
<ol>
<li>Thẻ <code>moc8.yml</code>: <code>topic</code>; <code>firstQuestion</code> (≥ 20 ký tự); <code>chain</code> có đủ bốn mắt xích <code>workItem->commit</code>, <code>commit->pr</code>, <code>pr->run</code>, <code>run->environment</code>, mỗi mắt xích có <code>how</code> là lệnh hoặc đường bấm cụ thể; <code>branchPolicy</code> (tối thiểu hai người duyệt hoặc một <code>exceptionReason</code>, phiếu tác giả không tính, bắt liên kết phiếu, build bắt buộc); <code>clientDashboard</code> từ một tới tám ô, mỗi ô là một câu hỏi kết thúc bằng dấu hỏi và có <code>query</code>; <code>traceDrill</code> có <em>số đo thật</em>.</li>
<li>Qua <code>node check-moc8.mjs moc8.yml</code> với đầu ra "✓ thẻ Mốc 8 đạt".</li>
<li>Diễn tập truy vết: chọn một lượt chạy pipeline đã gộp, bấm đồng hồ, từ lượt chạy đó tìm ra PR, phiếu yêu cầu và người duyệt; ghi số phút vào <code>measuredMinutes</code> và ngày làm vào <code>date</code> (làm theo lab của <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">bài 8.3</a>).</li>
<li>README 5–8 dòng: một chỗ bộ kiểm không nhìn thấy (ví dụ: nó không biết mã phiếu trong commit có đúng phiếu hay chỉ là con số gõ cho qua; nó không biết người duyệt có thật sự đọc mã).</li>
<li>Khi nào VPS + script vẫn đủ cho đề tài của bạn (xem mục cuongthai.com bên dưới, viết bằng lời của bạn).</li>
</ol>
<p>Thẻ mẫu cho đề tài "Đặt lịch khám thú cưng" (đề tài mẫu, <em>không phải</em> đáp án của bạn):</p>
<pre><code class="language-yaml">topic: Đặt lịch khám thú cưng
firstQuestion: "Bản phát hành tối qua sửa lỗi nào, ai yêu cầu và ai đã duyệt đưa lên production?"
chain:
  - link: workItem-&gt;commit
    how: "tên nhánh feature/&lt;id&gt;-... và commit có #&lt;id&gt;"
  - link: commit-&gt;pr
    how: "az repos pr list rồi az repos pr work-item list --id &lt;PR&gt;"
  - link: pr-&gt;run
    how: "Pipelines &gt; Runs, lọc nhánh main, mở run có đúng commit"
  - link: run-&gt;environment
    how: "Pipelines &gt; Environments &gt; production &gt; Deployments"
branchPolicy:
  minReviewers: 1
  exceptionReason: "Nhóm chỉ có hai người, một người duyệt cho người kia"
  creatorVoteCounts: false
  linkedWorkItemsBlocking: true
  buildValidationBlocking: true
clientDashboard:
  - question: "Còn bao nhiêu bug mở?"
    query: "Bug đang mở"
  - question: "Sprint này xong bao nhiêu việc?"
    query: "Việc của sprint"
traceDrill:
  date: "2026-12-12"
  targetMinutes: 10
  measuredMinutes: 6
  foundItem: true
  foundApprover: true</code></pre>
<pre><code class="language-javascript">// check-moc8.mjs &lt;thẻ.yml&gt; — kiểm thẻ Mốc 8. Mã thoát 1 nếu còn lỗi.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(readFileSync(process.argv[2] ?? 'moc8.yml', 'utf8')) ?? {};
const e = [];
const need = (ok, msg) =&gt; { if (!ok) e.push(msg); };
const str = (x, n = 1) =&gt; typeof x === 'string' &amp;&amp; x.trim().length &gt;= n;
need(str(c.topic), 'topic: chưa điền đề tài');
need(str(c.firstQuestion, 20), 'firstQuestion: viết câu hỏi thật (≥ 20 ký tự) mà khách hay hỏi');
const hops = Array.isArray(c.chain) ? c.chain : [];
for (const link of ['workItem-&gt;commit', 'commit-&gt;pr', 'pr-&gt;run', 'run-&gt;environment'])
  need(hops.some((h) =&gt; h.link === link &amp;&amp; str(h.how, 10)), &#96;chain: thiếu mắt xích "&#36;{link}" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)&#96;);
const p = c.branchPolicy ?? {};
need(p.minReviewers &gt;= 2 || str(p.exceptionReason, 20), 'branchPolicy: minReviewers &lt; 2 thì phải có exceptionReason (≥ 20 ký tự)');
need(p.creatorVoteCounts === false, 'branchPolicy.creatorVoteCounts phải là false');
need(p.linkedWorkItemsBlocking === true, 'branchPolicy.linkedWorkItemsBlocking phải là true');
need(p.buildValidationBlocking === true, 'branchPolicy.buildValidationBlocking phải là true');
const w = Array.isArray(c.clientDashboard) ? c.clientDashboard : [];
need(w.length &gt;= 1 &amp;&amp; w.length &lt;= 8, &#96;clientDashboard: cần 1..8 ô, đang có &#36;{w.length}&#96;);
w.forEach((x, i) =&gt; { need(str(x.question) &amp;&amp; x.question.trim().endsWith('?'), &#96;clientDashboard[&#36;{i}]: "question" phải là một câu hỏi kết thúc bằng ?&#96;); need(str(x.query), &#96;clientDashboard[&#36;{i}]: thiếu "query"&#96;); });
const d = c.traceDrill ?? {};
need(typeof d.measuredMinutes === 'number', 'traceDrill.measuredMinutes: chưa có số ĐO thật (chưa diễn tập)');
need(typeof d.measuredMinutes !== 'number' || d.measuredMinutes &lt;= d.targetMinutes, 'traceDrill: thời gian đo vượt mục tiêu');
need(str(d.date, 10), 'traceDrill.date: ghi ngày làm (YYYY-MM-DD)');
need(d.foundItem === true &amp;&amp; d.foundApprover === true, 'traceDrill: phải tìm được cả phiếu yêu cầu lẫn người duyệt');
if (e.length) { e.forEach((m) =&gt; console.log('✗ ' + m)); console.log(&#96;&#36;{e.length} lỗi&#96;); process.exit(1); }
console.log('✓ thẻ Mốc 8 đạt');</code></pre>
<pre><code class="language-yaml"># Thẻ Mốc 8 của BẠN — điền theo đề tài đã đăng ký. Mọi ô dưới đây đang trống nên bộ kiểm sẽ đòi từng thứ.
topic: ""
firstQuestion: ""
chain: []
branchPolicy: {}
clientDashboard: []
traceDrill: {}</code></pre>
<p>Kết quả bộ kiểm trên thẻ mẫu, trên thẻ viết ẩu (<code>moc8.bad.yml</code>: câu hỏi 7 ký tự, một mắt xích, đo 25 phút so với mục tiêu 10, không tìm được người duyệt) và trên thẻ trống (<code>moc8.yml</code> lúc mới chép, cho thấy bộ kiểm đòi gì):</p>
<div class="out">✓ thẻ Mốc 8 đạt</div>
<div class="out">✗ firstQuestion: viết câu hỏi thật (≥ 20 ký tự) mà khách hay hỏi
✗ chain: thiếu mắt xích "commit-&gt;pr" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ chain: thiếu mắt xích "pr-&gt;run" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ chain: thiếu mắt xích "run-&gt;environment" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ branchPolicy: minReviewers &lt; 2 thì phải có exceptionReason (≥ 20 ký tự)
✗ branchPolicy.creatorVoteCounts phải là false
✗ branchPolicy.linkedWorkItemsBlocking phải là true
✗ branchPolicy.buildValidationBlocking phải là true
✗ clientDashboard[0]: "question" phải là một câu hỏi kết thúc bằng ?
✗ traceDrill: thời gian đo vượt mục tiêu
✗ traceDrill: phải tìm được cả phiếu yêu cầu lẫn người duyệt
11 lỗi</div>
<div class="out">✗ topic: chưa điền đề tài
✗ firstQuestion: viết câu hỏi thật (≥ 20 ký tự) mà khách hay hỏi
✗ chain: thiếu mắt xích "workItem-&gt;commit" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ chain: thiếu mắt xích "commit-&gt;pr" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ chain: thiếu mắt xích "pr-&gt;run" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ chain: thiếu mắt xích "run-&gt;environment" (cần "how" ≥ 10 ký tự: lệnh hoặc đường bấm)
✗ branchPolicy: minReviewers &lt; 2 thì phải có exceptionReason (≥ 20 ký tự)
✗ branchPolicy.creatorVoteCounts phải là false
✗ branchPolicy.linkedWorkItemsBlocking phải là true
✗ branchPolicy.buildValidationBlocking phải là true
✗ clientDashboard: cần 1..8 ô, đang có 0
✗ traceDrill.measuredMinutes: chưa có số ĐO thật (chưa diễn tập)
✗ traceDrill.date: ghi ngày làm (YYYY-MM-DD)
✗ traceDrill: phải tìm được cả phiếu yêu cầu lẫn người duyệt
14 lỗi</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thẻ qua bộ kiểm không có nghĩa chuỗi truy vết thật sự chạy.</strong> <code>check-moc8.mjs</code> đọc thẻ bạn viết, không nhìn vào Azure DevOps. Cái chứng minh là con số <code>measuredMinutes</code> bạn đo bằng đồng hồ ở một lượt chạy thật. Điền số 3 cho qua thì thẻ xanh nhưng lần khách hỏi thật bạn vẫn mất nửa tiếng. Con số phải là số của một buổi diễn tập có ngày tháng.</p></div>
<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc 8)</strong></p><ul><li><code>node check-moc8.mjs moc8.yml</code> in "✓ thẻ Mốc 8 đạt"</li><li>Con số <code>measuredMinutes</code> là số bạn ĐO ở một buổi truy vết thật (không phải số bạn hy vọng), kèm ngày làm</li><li>Mỗi <code>how</code> là một lệnh hoặc đường bấm mà người khác làm theo được, không phải "xem trên Azure"</li></ul></div>

<h3>Phần C — để pipeline chấm lại</h3>
<div class="callout warn"><p><strong>Trước khi bắt đầu: tổ chức Azure DevOps mới thường chưa có hosted parallelism miễn phí.</strong> Lần chạy đầu sẽ dừng với thông báo <em>"No hosted parallelism has been purchased or granted"</em> và job không bao giờ bắt đầu; trông như lỗi YAML của bạn nhưng không phải. Cách xử lý: gửi form xin cấp miễn phí của Microsoft cho tổ chức (<code>aka.ms/azpipelines-parallelism-request</code>); duyệt có thể mất vài ngày làm việc, nên gửi trước khi cần. Bài <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a> đã nói về phần miễn phí và hai lối ra (form xin cấp, hoặc agent tự host trên máy bạn). Trong lúc chờ, bạn vẫn chấm Phần C được bằng cách chạy cùng các lệnh ở máy mình (<code>node check-team.mjs ./team.mjs</code>, <code>node check-moc8.mjs moc8.yml</code>).</p></div>
<div class="callout warn"><p><strong>Thứ tự liên quan tới Phần B.</strong> Đẩy PR này <em>trước</em> <code>lab-8-sua.sh</code>: với chính sách cố ý yếu của <code>lab-8.sh</code> (một người duyệt, phiếu tác giả được tính) bạn tự hoàn tất được. Sau <code>lab-8-sua.sh</code> bạn cần hai người duyệt khác bạn, và PR không được đụng <code>/infra/</code> trừ khi người phụ trách duyệt.</p></div>
<p>Đẩy thư mục lên Azure Repos (bài 0.1 đã tạo tổ chức và project) qua một nhánh và PR như bài 8.2 (đừng đẩy thẳng vào main nếu bạn đã khoá nó), rồi tạo pipeline từ tệp YAML ở gốc kho. Khối <code>pool:</code> với <code>vmImage: ubuntu-24.04</code> chọn agent do Microsoft cung cấp. Pipeline chọn Node 22 bằng bước <code>NodeTool@0</code> (agent hosted không cố định phiên bản Node mặc định, nên bài không dựa vào nó), cài js-yaml, chạy lại phép thử, báo cáo kế hoạch đã sửa và thẻ Mốc 8. Ý của Phần C: lỗi bạn bắt bằng tay hôm nay thì ngày mai tự có người (máy) bắt thay, và kết quả nằm ngay trong PR như một build validation. Cú pháp YAML sâu hơn sẽ học ở bài 9.2; ở đây chỉ cần đọc được.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-24.04

steps:
  - checkout: self
  - task: NodeTool@0
    displayName: Use Node 22
    inputs:
      versionSpec: '22.x'
  - script: npm install --no-save js-yaml@4
    displayName: Install js-yaml
  - script: node check-team.mjs ./team.mjs
    displayName: Lab 8 rules
  - script: node report-team.mjs ./team.mjs plan.fixed
    displayName: Team report
  - script: node check-moc8.mjs moc8.yml
    displayName: Milestone 8 card</code></pre>
<p>Máy soạn không có Azure DevOps nên không chạy pipeline; bài chỉ đọc lại tệp bằng js-yaml để chắc thụt lề đúng (mô phỏng chỉ đọc cấu trúc, KHÔNG chạy bước nào), cùng shellcheck cho bốn script:</p>
<div class="out">azure-pipelines.yml: khoá cấp cao = trigger, pool, steps
  bước 1: checkout
  bước 2: Use Node 22
  bước 3: Install js-yaml
  bước 4: Lab 8 rules
  bước 5: Team report
  bước 6: Milestone 8 card
moc8.yml: khoá cấp cao = topic, firstQuestion, chain, branchPolicy, clientDashboard, traceDrill
moc8.example.yml: khoá cấp cao = topic, firstQuestion, chain, branchPolicy, clientDashboard, traceDrill</div>
<div class="out">shellcheck 0.11.0: không có cảnh báo (mã thoát 0)</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Azure DevOps) — trên máy bạn, cần thấy:</strong> lần chạy đầu, bước "Lab 8 rules" xanh nếu <code>team.mjs</code> của bạn đã đủ, bước "Milestone 8 card" ĐỎ nếu bạn chưa điền <code>moc8.yml</code>. Đạt khi: sau khi điền thẻ và sửa, mọi bước xanh. Thấy bước đỏ đúng chỗ cũng là kết quả: pipeline đang làm việc của nó.</p></div>

<h3>Dọn dẹp và đóng Mốc 8</h3>
<pre><code class="language-bash">./lab-8-down.sh https://dev.azure.com/TEN-TO-CHUC</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 8 — dọn. Lab này không tạo tài nguyên Azure tính tiền; chỉ gỡ các chính sách thử trên nhánh main của repo labflow.
set -euo pipefail
ORG="&#36;{1:?Dùng: ./lab-8-down.sh https://dev.azure.com/TEN-TO-CHUC}"
az devops configure --defaults organization="$ORG" project=LabFlow
REPO_ID=$(az repos show --repository labflow --query id --output tsv)
for ID in $(az repos policy list --repository-id "$REPO_ID" --branch main --query "[].id" --output tsv); do
  az repos policy delete --id "$ID" --yes
done
az repos policy list --repository-id "$REPO_ID" --branch main --query "length(@)" --output tsv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> script xoá từng chính sách trên nhánh main của repo <code>labflow</code> rồi in <code>0</code> ở dòng cuối (không còn chính sách nào trên main). Nếu bạn muốn giữ bộ chính sách đúng cho dự án thật thì <em>đừng chạy</em> script này, hoặc chạy xong chạy lại <code>lab-8-sua.sh</code>. Lab này không tạo tài nguyên Azure tính tiền, nhưng PR, phiếu và nhánh thử vẫn nên xoá hoặc đóng tay. Đạt khi: dòng cuối là <code>0</code> và bạn đã đóng các PR thử.</p></div>

<h3>Bảng chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách kiểm</th></tr></thead>
<tbody>
<tr><td><code>boardProblems</code> đạt toàn bộ phép thử của nó</td><td>2</td><td><code>check-team.mjs</code> mục board xanh</td></tr>
<tr><td><code>policyProblems</code></td><td>2</td><td>mục policy xanh</td></tr>
<tr><td><code>traceProblems</code> (nhiều luật nhất)</td><td>2</td><td>mục trace xanh; 45/45 và ra 32 phát hiện trên <code>plan/</code></td></tr>
<tr><td><code>visibleProblems</code></td><td>1</td><td>mục visible xanh</td></tr>
<tr><td>Phần B: bắt đủ bốn chỗ, sửa về sạch</td><td>1</td><td>hai lần chạy <code>audit-live.mjs</code></td></tr>
<tr><td>Mốc 8: thẻ qua bộ kiểm, có số đo thật</td><td>1</td><td><code>check-moc8.mjs</code> + ngày diễn tập</td></tr>
<tr><td>Dọn dẹp + README nêu chỗ bộ kiểm không thấy</td><td>1</td><td>dòng cuối của <code>lab-8-down.sh</code> là 0; README có đoạn nói rõ</td></tr>
</tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm luật thứ chín cho <code>policyProblems</code>: danh sách người được bypass (bỏ qua chính sách) không được dài hơn một ngưỡng bạn tự đặt. Viết phép thử đỏ trước, rồi luật. Gợi ý: bài 8.2 dặn để quyền bypass cho rất ít người và mỗi lần dùng phải có lý do.</li>
<li>Viết <code>sprint-report.mjs</code>: từ <code>plan/team.json</code>, đếm số phiếu theo trạng thái trong mỗi sprint và in một dòng mỗi sprint (làm theo cách bài 8.3 lập báo cáo sprint).</li>
<li>Thêm vào <code>check-moc8.mjs</code> luật: mỗi <code>query</code> trong <code>clientDashboard</code> phải xuất hiện trong một tệp <code>queries.txt</code> mà bạn tự viết.</li>
</ul>

<h3>Với cuongthai.com (một VPS + Compose + script) thì việc này đang làm thế nào, và khi nào mới đáng dùng?</h3>
<p>cuongthai.com không có Boards, Repos hay môi trường có duyệt. "Cổng" của nó là một script chạy tay (<code>deploy-nha.sh</code>) và "bản ghi" là lịch sử git cùng workflow lint và typecheck trên GitHub Actions. Có hai bài học thật cho lab này. Thứ nhất, sau sự cố 23/09/2026 script chốt mã commit (SHA) ngay lúc bắt đầu và chỉ đẩy đúng SHA đó: đó là cách nhỏ của luật <code>DEPLOY_UNKNOWN_SHA</code>, "cái được tráo lên phải là cái đã biết". Thứ hai, ngày 10/10/2026 việc chạy test ở máy cá nhân với khoá R2 thật để lại rác trên bucket production (phải dọn tay 98 tệp): ranh giới giữa môi trường thử và production chỉ nằm trong đầu người chạy, không có cổng nào chặn. Một environment tên production có duyệt chính là cái cổng đó.</p>
<p>Khi nào một VPS + script vẫn đủ: một người vận hành, không khách nào đòi bằng chứng thay đổi, thì lịch sử git cộng tên commit có nghĩa đã trả lời được "ai đổi gì khi nào". Chuyển sang cơ chế của chương này khi có nhiều người cùng đẩy mã (cần branch policy để mỗi PR có người đọc), khi khách hỏi "yêu cầu nào dẫn tới thay đổi này" (cần phiếu gắn commit và PR), hoặc khi một người không được tự duyệt việc của chính mình. Xem lại <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">bài 8.2</a> và <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">bài 8.3</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Chính sách nhánh nằm trong cấu hình của tổ chức hoặc được dựng bằng script như <code>lab-8.sh</code>, không ai bấm tay rồi quên; thay đổi chính sách đi qua review như thay đổi mã.</li>
<li>Mọi PR vào main gắn work item; commit mang mã phiếu; khách outsourcing hay hỏi "yêu cầu nào dẫn tới thay đổi này" và nhóm trả lời bằng truy vấn, không bằng trí nhớ.</li>
<li>Quyền gán cho nhóm (group), không gán cho từng người: người duyệt /infra/ là một nhóm, không phải tên một cá nhân sẽ nghỉ việc.</li>
<li>Environment production có duyệt; người duyệt khác người viết thay đổi; mọi lượt deploy để lại dấu vết (lượt chạy, commit, người duyệt).</li>
<li>Intern tuần đầu thường được cấp quyền Reader hoặc Contributor ở MỘT project hoặc resource group của khách: xem phiếu, mở PR, chưa được sửa chính sách nhánh hay duyệt production. Hỏi trước khi chạm vào cài đặt dùng chung.</li>
<li>Tag chủ sở hữu, môi trường, chi phí trên tài nguyên Azure là luật của các chương trước; chương này thêm phần "ai yêu cầu, ai duyệt" cho thay đổi.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Branch policy dùng để làm gì?"</strong> Mẫu: khoá nhánh main bằng luật: PR cần tối thiểu số người duyệt, cần build validation xanh, cần liên kết work item, giải quyết hết bình luận; luật nằm ở máy chủ nên không ai đẩy thẳng vào main được. Đào sâu: "tại sao phiếu của tác giả PR không nên tính?" — vì khi đó người viết tự duyệt mình và luật thành hình thức. Lỗi hay gặp: nói "để tránh xung đột merge" (đó là việc của quy ước nhánh, không phải của policy).</p>
<p><strong>2 (intern/fresher). "Làm sao biết bản phát hành tối qua sửa yêu cầu nào?"</strong> Mẫu: từ lượt chạy pipeline lấy commit, từ commit tìm PR, từ PR tìm work item liên kết (hoặc ngược lại từ mã <code>#id</code> trong commit); mỗi mắt xích là một lệnh hoặc một chỗ bấm. Đào sâu: "nếu commit không có mã phiếu thì sao?" — chuỗi đứt, và đó là lý do bắt liên kết phiếu ở PR. Lỗi hay gặp: nói "hỏi người viết" — không phải cách để khách kiểm toán chấp nhận.</p>
<p><strong>3 (1–2 năm). "Thiết kế quy trình cho một đội mười người làm cho khách yêu cầu truy vết."</strong> Mẫu: Boards theo quy trình Scrum hoặc Agile, nhánh feature theo mã phiếu, branch policy (hai người duyệt, build validation, liên kết phiếu, người duyệt theo đường dẫn cho /infra/), pipeline nhiều stage với environment production có duyệt, dashboard cho khách ít ô và truy vấn đã chia sẻ. Đào sâu: "người duyệt production là ai, và có được duyệt việc của mình không?" Lỗi hay gặp: cho cả nhóm quyền bypass vì "cho nhanh".</p>
<p><strong>4 (3+ năm). "Làm sao bạn chứng minh quy trình thật sự được tuân theo, không chỉ nằm trong tài liệu?"</strong> Mẫu: chính sách do máy chủ thi hành; một bộ kiểm tự động đọc cấu hình (như <code>audit-live.mjs</code>) chạy theo lịch và báo lệch; diễn tập truy vết định kỳ có đo thời gian; xem xét các lượt dùng quyền bypass. Đào sâu: "bộ kiểm tự động có chỗ mù nào?" — nó đọc cấu hình, không biết người duyệt có đọc mã thật. Lỗi hay gặp: coi bộ kiểm xanh là bằng chứng đủ.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Lời giải dùng đúng các mã đã nêu ở Yêu cầu. Đáng đọc nhất là ba chỗ: <code>continue</code> sau <code>BAD_TYPE</code> và sau các mã <code>DEPLOY_</code> để một lỗi gốc không sinh ra lỗi dây chuyền; <code>Set</code> đếm phiếu chưa đóng để mỗi phiếu chỉ báo một lần; và <code>else if</code> ở build validation để hai mã loại trừ nhau.</p>
<pre><code class="language-javascript">// team.solution.mjs — LỜI GIẢI THAM KHẢO. Bốn hàm trả về MẢNG MÃ LỖI (mảng rỗng = sạch).
export function boardProblems(board, proc) {
  const out = [];
  const byId = new Map(board.items.map((i) =&gt; [i.id, i]));
  for (const it of board.items) {
    if (!proc.types.includes(it.type)) { out.push(&#96;BAD_TYPE:&#36;{it.id}&#96;); continue; }
    if (!proc.states.includes(it.state)) out.push(&#96;BAD_STATE:&#36;{it.id}&#96;);
    const level = proc.hierarchy.indexOf(it.type);
    if (level &gt; 0) {
      if (it.parent == null) out.push(&#96;NO_PARENT:&#36;{it.id}&#96;);
      else if (!byId.has(it.parent)) out.push(&#96;PARENT_MISSING:&#36;{it.id}&#96;);
      else if (byId.get(it.parent).type !== proc.hierarchy[level - 1]) out.push(&#96;WRONG_PARENT:&#36;{it.id}&#96;);
    }
    if (proc.inProgress.includes(it.state)) {
      if (!it.assignedTo) out.push(&#96;NO_OWNER:&#36;{it.id}&#96;);
      if (proc.sprintTypes.includes(it.type) &amp;&amp; it.iteration === board.projectRoot) out.push(&#96;NOT_PLANNED:&#36;{it.id}&#96;);
    }
  }
  return out;
}

export function policyProblems(p) {
  const out = [];
  const r = p.minReviewers;
  if (!r || !(r.count &gt;= 2)) out.push('FEW_REVIEWERS');
  if (r?.creatorVoteCounts === true) out.push('CREATOR_VOTE_COUNTS');
  if (r?.resetOnSourcePush !== true) out.push('NO_RESET_ON_PUSH');
  if (p.linkedWorkItems?.blocking !== true) out.push('NO_WORKITEM_LINK');
  if (p.commentResolution?.blocking !== true) out.push('NO_COMMENT_RESOLUTION');
  if (!Array.isArray(p.mergeTypes) || p.mergeTypes.length === 0) out.push('NO_MERGE_STRATEGY');
  const b = p.buildValidation;
  if (!b) out.push('NO_BUILD_VALIDATION');
  else {
    if (b.blocking !== true) out.push('BUILD_NOT_BLOCKING');
    else if (b.expiration === 'never') out.push('BUILD_NEVER_EXPIRES');
  }
  const infra = (p.requiredReviewers ?? []).some((x) =&gt; x.path.startsWith('/infra') &amp;&amp; x.blocking === true &amp;&amp; x.reviewers.length &gt; 0);
  if (!infra) out.push('INFRA_NO_OWNER');
  return out;
}

export function traceProblems(t, board) {
  const out = [];
  const items = new Map(board.items.map((i) =&gt; [i.id, i]));
  const commits = new Map(t.commits.map((c) =&gt; [c.sha, c]));
  const prs = new Map(t.prs.map((p) =&gt; [p.id, p]));
  for (const c of t.commits) {
    const ids = [...c.msg.matchAll(/#(&#92;d+)/g)].map((m) =&gt; Number(m[1]));
    if (ids.length === 0) out.push(&#96;COMMIT_NO_ITEM:&#36;{c.sha}&#96;);
    else if (ids.some((id) =&gt; !items.has(id))) out.push(&#96;COMMIT_UNKNOWN_ITEM:&#36;{c.sha}&#96;);
  }
  for (const p of t.prs) if (p.workItems.length === 0) out.push(&#96;PR_NO_ITEM:&#36;{p.id}&#96;);
  const notClosed = new Set();
  for (const d of t.deployments) {
    if (d.environment !== 'production') continue;
    if (d.approvedBy.length === 0) out.push(&#96;DEPLOY_NO_APPROVAL:&#36;{d.run}&#96;);
    const c = commits.get(d.sha);
    if (!c) { out.push(&#96;DEPLOY_UNKNOWN_SHA:&#36;{d.run}&#96;); continue; }
    const p = c.pr == null ? null : prs.get(c.pr);
    if (!p) { out.push(&#96;DEPLOY_NO_PR:&#36;{d.run}&#96;); continue; }
    if (p.status !== 'completed') { out.push(&#96;DEPLOY_UNMERGED:&#36;{d.run}&#96;); continue; }
    if (d.approvedBy.some((a) =&gt; a === c.author || a === p.createdBy)) out.push(&#96;SELF_APPROVED:&#36;{d.run}&#96;);
    for (const id of p.workItems) {
      const it = items.get(id);
      if (it &amp;&amp; !board.doneStates.includes(it.state)) notClosed.add(id);
    }
  }
  for (const id of notClosed) out.push(&#96;ITEM_NOT_CLOSED:&#36;{id}&#96;);
  return out;
}

export function visibleProblems(v) {
  const out = [];
  const q = new Map(v.queries.map((x) =&gt; [x.id, x]));
  const d = v.dashboard;
  for (const w of d.widgets) {
    if (w.queryId == null) continue;
    const query = q.get(w.queryId);
    if (!query) out.push(&#96;WIDGET_NO_QUERY:&#36;{w.name}&#96;);
    else if (d.audience === 'client' &amp;&amp; query.shared !== true) out.push(&#96;QUERY_NOT_SHARED:&#36;{w.name}&#96;);
  }
  if (d.audience === 'client' &amp;&amp; d.widgets.length &gt; 8) out.push(&#96;TOO_MANY_WIDGETS:&#36;{d.name}&#96;);
  const byName = new Map(v.plan.map((x) =&gt; [x.name, x]));
  for (const x of v.plan) {
    if (!x.after) continue;
    const pre = byName.get(x.after);
    if (!pre) out.push(&#96;DEP_MISSING:&#36;{x.name}&#96;);
    else if (x.start &lt; pre.end) out.push(&#96;DEP_ORDER:&#36;{pre.name}&gt;&#36;{x.name}&#96;);
  }
  const pages = new Set(v.wiki.pages);
  for (const l of v.wiki.links) if (!pages.has(l.to)) out.push(&#96;WIKI_LINK_BROKEN:&#36;{l.from}&gt;&#36;{l.to}&#96;);
  return out;
}</code></pre>
<p>Kết quả phép thử (cắt bớt, mỗi dòng ✓ là một luật đã được chứng minh bắt được):</p>
<div class="out">boardProblems
  ✓ sạch
  ✓ loại lạ
  ✓ trạng thái của quy trình khác
  ✓ story không có cha
  ✓ cha không tồn tại
  ✓ task treo dưới feature
  ✓ bug không cần cha
  ✓ đang làm mà không có người
  ✓ đang làm mà chưa vào sprint
  ✓ epic đang làm ở gốc là bình thường
  ✓ quy trình Scrum
…</div>
<p>Và báo cáo trên bản nháp <code>plan/</code>: ba mươi hai phát hiện, đủ bốn tầng. Mỗi dòng ứng với một bài của chương:</p>
<div class="out">Bảng việc (8.1): 7
  - NO_OWNER:5
  - NOT_PLANNED:6
  - WRONG_PARENT:7
  - NO_PARENT:8
  - BAD_STATE:10
  - PARENT_MISSING:11
  - BAD_TYPE:12
Chính sách nhánh (8.2): 8
  - FEW_REVIEWERS
  - CREATOR_VOTE_COUNTS
  - NO_RESET_ON_PUSH
  - NO_WORKITEM_LINK
  - NO_COMMENT_RESOLUTION
  - NO_MERGE_STRATEGY
  - BUILD_NOT_BLOCKING
  - INFRA_NO_OWNER
Truy vết tới production (8.3): 10
  - COMMIT_NO_ITEM:b2c3d4e
  - COMMIT_UNKNOWN_ITEM:c3d4e5f
  - PR_NO_ITEM:22
  - DEPLOY_NO_APPROVAL:302
  - SELF_APPROVED:303
  - DEPLOY_NO_PR:304
  - DEPLOY_UNMERGED:305
  - DEPLOY_UNKNOWN_SHA:306
  - ITEM_NOT_CLOSED:4
  - ITEM_NOT_CLOSED:5
Thứ khách nhìn thấy (8.4): 7
  - QUERY_NOT_SHARED:Tiến độ sprint
  - WIDGET_NO_QUERY:Rủi ro
  - TOO_MANY_WIDGETS:Cho khách
  - DEP_ORDER:API đặt phòng&gt;Giao diện đặt phòng
  - DEP_MISSING:Triển khai
  - WIKI_LINK_BROKEN:Home&gt;Van-hanh/Backup
  - WIKI_LINK_BROKEN:Van-hanh/Runbook&gt;Kien-truc/Deploy
Tổng: 32 phát hiện</div>
<p>Bản <code>plan.fixed/</code> sau khi sửa tay, cùng bộ luật:</p>
<div class="out">Bảng việc (8.1): 0
Chính sách nhánh (8.2): 0
Truy vết tới production (8.3): 0
Thứ khách nhìn thấy (8.4): 0
Tổng: 0 phát hiện</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bảng việc (7 mã)</div><div class="lz-nsub">NO_OWNER, NOT_PLANNED, WRONG_PARENT, NO_PARENT, BAD_STATE, PARENT_MISSING, BAD_TYPE — phiếu treo sai tầng hoặc không ai nhận. Bài 8.1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chính sách nhánh (8 mã)</div><div class="lz-nsub">FEW_REVIEWERS, CREATOR_VOTE_COUNTS, NO_RESET_ON_PUSH, NO_WORKITEM_LINK, NO_COMMENT_RESOLUTION, NO_MERGE_STRATEGY, BUILD_NOT_BLOCKING, INFRA_NO_OWNER — cổng có đó nhưng không khoá. Bài 8.2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chuỗi truy vết (10 dòng)</div><div class="lz-nsub">COMMIT_NO_ITEM, COMMIT_UNKNOWN_ITEM, PR_NO_ITEM, DEPLOY_NO_APPROVAL, SELF_APPROVED, DEPLOY_NO_PR, DEPLOY_UNMERGED, DEPLOY_UNKNOWN_SHA, ITEM_NOT_CLOSED (hai lần) — chuỗi đứt giữa chừng. Bài 8.3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thứ khách nhìn thấy (7 dòng)</div><div class="lz-nsub">QUERY_NOT_SHARED, WIDGET_NO_QUERY, TOO_MANY_WIDGETS, DEP_ORDER, DEP_MISSING, WIKI_LINK_BROKEN (hai lần) — thứ gửi khách mà khách không mở nổi. Bài 8.4.</div></div></div>
</div>
<p>Cộng lại đúng 32 dòng trên <code>plan/</code> (7 + 8 + 10 + 7). Nếu số của bạn khác, so từng dòng với báo cáo trên.</p>

<h3>Nếu… thì sao?</h3>
<p><strong>Nếu</strong> bạn đặt build validation là "không bắt buộc"? PR vẫn chạy pipeline và vẫn hiện dấu đỏ, nhưng nút hoàn tất vẫn bấm được: đèn báo mà không có then cài. Hàm <code>policyProblems</code> bắt chuyện này bằng <code>BUILD_NOT_BLOCKING</code>. <strong>Nếu</strong> người duyệt production cũng là người viết commit? Có chữ ký nhưng không có người thứ hai nhìn; <code>SELF_APPROVED</code> sinh ra để bắt. <strong>Nếu</strong> bộ kiểm xanh mà khách vẫn hỏi một câu bạn không trả lời được? Bộ kiểm đọc <em>cấu hình và dữ liệu mẫu</em>, nó không biết mã phiếu trong commit có đúng nghiệp vụ hay chỉ là số gõ cho qua; đó là lý do cần buổi diễn tập truy vết có đồng hồ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép các tệp vào thư mục <code>lab8</code>, chạy <code>node check-team.mjs ./team.mjs</code> và ghi lại: có bao nhiêu phép thử đã xanh trước khi bạn viết gì.</li>
<li>Điền <code>boardProblems</code> và <code>policyProblems</code>, chạy lại cho tới khi hai mục này xanh; ghi lại phép thử đỏ cuối cùng bạn gặp và nguyên nhân.</li>
<li>Điền <code>traceProblems</code> và <code>visibleProblems</code>; chạy <code>node report-team.mjs ./team.mjs plan</code> và đối chiếu với báo cáo trong bài (32 dòng).</li>
<li>Copy <code>moc8.example.yml</code> thành <code>moc8.yml</code>, đổi sang đề tài của bạn, đo thời gian truy ngược của một lượt chạy thật và điền số đo.</li>
</ol><p><strong>Đạt khi:</strong> <code>node check-team.mjs ./team.mjs</code> in "45/45 phép thử đạt" và <code>node check-moc8.mjs moc8.yml</code> in "✓ thẻ Mốc 8 đạt".</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">work item (phiếu việc)</span><span class="v">Một đơn vị công việc trong Azure Boards: Epic, Feature, User Story, Task hoặc Bug.</span></div>
<div class="kv"><span class="k">branch policy (chính sách nhánh)</span><span class="v">Luật do máy chủ thi hành cho một nhánh: người duyệt, build, liên kết phiếu…</span></div>
<div class="kv"><span class="k">build validation (kiểm build trước khi gộp)</span><span class="v">Chạy một pipeline cho mỗi PR; có thể bắt buộc phải xanh mới được gộp.</span></div>
<div class="kv"><span class="k">traceability (truy vết)</span><span class="v">Lần ngược từ thứ chạy trên production về yêu cầu và người duyệt.</span></div>
<div class="kv"><span class="k">environment (môi trường triển khai)</span><span class="v">Đối tượng trong Azure Pipelines đại diện nơi deploy, có thể gắn bước duyệt.</span></div>
<div class="kv"><span class="k">dashboard (bảng điều khiển)</span><span class="v">Trang gồm các ô (widget), mỗi ô trả lời một câu hỏi bằng dữ liệu của project.</span></div>
<div class="kv"><span class="k">lab rule (luật của lab)</span><span class="v">Ngưỡng do bài đặt để luyện (hai người duyệt, tám ô), không phải giới hạn của Azure DevOps.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chương 8 là chuỗi: phiếu có tầng và người nhận, nhánh main có cổng, mỗi thay đổi nối về phiếu và người duyệt, và thứ gửi khách phải mở được.</li>
<li>Bộ kiểm chỉ đáng tin khi bạn đã thấy nó đỏ trên đồ hỏng: "0 phát hiện" của một bộ kiểm trống không là tin tốt.</li>
<li>Policy nằm ở máy chủ nên có răng; một lời dặn trong README thì không.</li>
<li>Tự duyệt việc của mình là chữ ký không có người thứ hai: luật phải tách người viết và người duyệt.</li>
<li>Mọi ngưỡng trong lab (hai người duyệt, tám ô) là luật của lab; ở công ty nhóm và khách quyết định.</li>
<li>Mốc 8 chỉ có giá khi <code>measuredMinutes</code> là số đo thật của một buổi diễn tập có ngày tháng.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/repos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Repos — tài liệu chính thức</span><span class="lc-sub">Branch policy, pull request và liên kết work item: đối chiếu từng luật của lab với trang gốc.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Boards — tài liệu chính thức</span><span class="lc-sub">Work item, quy trình, truy vấn, dashboard: nguồn cho tầng 1 và tầng 4 của lab.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines — tài liệu chính thức</span><span class="lc-sub">Environment, duyệt và lượt chạy: nơi chuỗi truy vết kết thúc ở chương 9.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.6 — Chapter 8 quiz (8 questions)|||8.6 — Kiểm tra chương 8 (8 câu)",
      slug: "azd-8-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "8 câu tình huống ôn lại Chương 8: quy trình và trạng thái trong truy vấn, Task mồ côi, phiếu duyệt bị xoá khi có commit mới, build cho PR ở Azure Repos Git, mắt xích phiếu-commit, deployment job và lịch sử environment, biến của PR khi chạy tay, bộ kiểm rỗng không chứng minh gì.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.6 · Quiz</span>
<h2>Before a client asks "which request, who approved, which build", you can say which link of the chain you made yourself and which one the platform made</h2>
<p class="lead">Eight situations from Chapter 8 (Azure Boards, Azure Repos, the traceable flow, wikis and dashboards, and the lab). You have 12 minutes. Read the process, the policy, the YAML or the test output in each question before you choose, then read every explanation, including those you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why a query copied from an Agile project returns nothing in a Scrum project: the process fixes the type names and the states of each type (question 1).</li>
<li>I can explain why a Task without a parent never reaches the report of its Feature, and how to find such orphans with a query (question 2).</li>
<li>I can read why a pull request is blocked: votes reset by a new commit, and the Build validation policy, not a pr block in the YAML, starts the PR build in Azure Repos Git (questions 3 and 4).</li>
<li>I can name the link of the traceability chain that people make by hand, and the kind of job that writes into the history of an environment (questions 5 and 6).</li>
<li>I can say when a variable of a pull request has no value (a run started by hand), and why a gate must fail clearly then (question 7). Revision from 8.4, not asked below: a dashboard shows data by the permissions of the person who looks.</li>
<li>I can say why a checker that prints nothing proves nothing until it names a fault in a deliberately wrong input (question 8).</li>
</ul>
<p>Unsure about a line? Reopen that lesson first: <a href="/courses/azure-devops/learn?lessonSlug=azd-8-1-boards">8.1 Azure Boards</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2 Azure Repos</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">8.3 From work item to production</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-8-4-wiki-dashboard">8.4 Wikis and dashboards</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-8-5-lab">8.5 Lab 8</a>.</p>
<h3>The thread of the chapter in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">8.1</span><span class="lz-t">What is the work?</span><span class="lz-d">One store of work items, seen as backlog, board, sprint and query; the process fixes types and states; Tasks need a parent to roll up.</span></div><div class="lz-step"><span class="lz-k">8.2</span><span class="lz-t">Who may merge?</span><span class="lz-d">Branch policies on main: reviewers, build validation, linked items; a new commit resets votes; the PR build comes from the policy, not from the YAML.</span></div><div class="lz-step"><span class="lz-k">8.3</span><span class="lz-t">Can you trace it?</span><span class="lz-d">Item to commit (made by people), then PR, build and environment (made by the platform); only a deployment job writes into the environment.</span></div><div class="lz-step"><span class="lz-k">8.4</span><span class="lz-t">What does the client see?</span><span class="lz-d">Wiki as code with a gate, dashboards by the viewer's permissions, one plan for many teams; PR variables exist only on policy-started runs.</span></div><div class="lz-step"><span class="lz-k">8.5</span><span class="lz-t">Does a checker agree?</span><span class="lz-d">Four functions read the plan files and name the faults; each rule is proved by a deliberately wrong input, not by the absence of findings.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing a rule exists because nothing complains.</strong> Every lesson of this chapter has a quiet sign that proves little: a query that returns no row, a report that looks fine without its orphan Tasks, a pull request that merges because no policy was ever set, an empty Associated work items page, an environment with no history, a checker that prints no fault. Before you answer, ask what the quiet thing would look like if the rule were missing, and look for the evidence that it does the work: a named fault, a linked item, a history tab with rows.</p></div>
<h3>How to use your score</h3>
<p>This is a study check, not a certification exam. For each wrong answer, write one sentence saying why the option you picked is false, then reread the matching section or rerun the command of that lesson. At work, the same habit is a good first week of an intern on a customer project: you may hold only a Reader or Contributor role in one project, so you read the board, the policy of main and the history of the environment, and you say what evidence you saw. In an interview, "I would first check which link of the chain the claim rests on, and who made it" is a better answer than a guess. For your own site, a single VPS with a deploy script has none of these gates; that is fine for one person, and the questions above are what you would miss when a client asks for proof.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Boards documentation</span><span class="lc-sub">Work items, backlogs, sprints and queries, the official source for questions 1 and 2.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/work-items/guidance/choose-process" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Choose a process</span><span class="lc-sub">The types and states of Basic, Agile, Scrum and CMMI side by side, to read with question 1.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/repos/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Repos documentation</span><span class="lc-sub">Branch policies, pull requests and reviewers, the official source for questions 3 and 4.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Pipelines documentation</span><span class="lc-sub">Environments, deployment jobs and predefined variables, to read with questions 5 to 7.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/project/wiki/wiki-file-structure" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Wiki Git repository files and file structure</span><span class="lc-sub">File names, the .order file and the limits of a code wiki, for the revision of lesson 8.4.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.6 · Kiểm tra</span>
<h2>Trước khi khách hỏi "yêu cầu nào, ai duyệt, bản nào", bạn nói được mắt xích nào do chính mình tạo và mắt xích nào do nền tảng tạo</h2>
<p class="lead">Tám tình huống rút từ Chương 8 (Azure Boards, Azure Repos, luồng truy vết, wiki và dashboard, và lab). Bạn có 12 phút. Đọc kỹ quy trình, chính sách, đoạn YAML hoặc kết quả chạy thử trong câu hỏi rồi mới chọn, làm xong đọc mọi phần giải thích, kể cả câu đã đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao truy vấn chép từ project Agile sang project Scrum trả về rỗng: quy trình (process) quy định tên loại phiếu và trạng thái của từng loại (câu 1).</li>
<li>Tôi giải thích được vì sao Task không có cha không bao giờ tới báo cáo của Feature, và cách tìm các Task mồ côi đó bằng một truy vấn (câu 2).</li>
<li>Tôi đọc được vì sao một pull request bị chặn: phiếu duyệt bị xoá khi có commit mới, và chính sách Build validation (kiểm bằng build), không phải khối pr trong YAML, mới khởi động build cho PR ở Azure Repos Git (câu 3 và 4).</li>
<li>Tôi nêu được mắt xích của chuỗi truy vết do con người tạo bằng tay, và loại job ghi vào lịch sử của environment (môi trường triển khai) (câu 5 và 6).</li>
<li>Tôi nói được khi nào một biến của pull request không có giá trị (lần chạy do người bấm tay), và vì sao lúc đó cổng phải báo lỗi rõ ràng (câu 7). Ôn lại từ bài 8.4, không có câu hỏi bên dưới: dashboard hiện dữ liệu theo quyền của người đang xem.</li>
<li>Tôi nói được vì sao một bộ kiểm không in gì thì chưa chứng minh gì, cho tới khi nó gọi đúng tên lỗi trong một đầu vào cố tình sai (câu 8).</li>
</ul>
<p>Dòng nào còn ngờ ngợ thì mở lại bài đó trước: <a href="/courses/azure-devops/learn?lessonSlug=azd-8-1-boards">8.1 Azure Boards</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-8-2-repos">8.2 Azure Repos</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-8-3-quy-trinh">8.3 Từ work item tới production</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-8-4-wiki-dashboard">8.4 Wiki và dashboard</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-8-5-lab">8.5 Lab 8</a>.</p>
<h3>Mạch của cả chương trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">8.1</span><span class="lz-t">Việc là gì?</span><span class="lz-d">Một kho work item, nhìn qua backlog, board, sprint và truy vấn; quy trình quy định loại và trạng thái; Task cần có cha mới cộng dồn lên được.</span></div><div class="lz-step"><span class="lz-k">8.2</span><span class="lz-t">Ai được gộp?</span><span class="lz-d">Branch policy trên main: người duyệt, build validation, phiếu liên kết; commit mới xoá phiếu; build cho PR đến từ policy, không phải từ YAML.</span></div><div class="lz-step"><span class="lz-k">8.3</span><span class="lz-t">Truy vết được không?</span><span class="lz-d">Phiếu tới commit (do con người tạo), rồi PR, build và environment (do nền tảng tạo); chỉ job kiểu deployment mới ghi vào environment.</span></div><div class="lz-step"><span class="lz-k">8.4</span><span class="lz-t">Khách nhìn thấy gì?</span><span class="lz-d">Wiki như mã có cổng chặn, dashboard theo quyền người xem, một kế hoạch cho nhiều đội; biến của PR chỉ có ở lần chạy do policy khởi động.</span></div><div class="lz-step"><span class="lz-k">8.5</span><span class="lz-t">Bộ kiểm có đồng ý không?</span><span class="lz-d">Bốn hàm đọc tệp kế hoạch và gọi tên lỗi; mỗi luật được chứng minh bằng một đầu vào cố tình sai, không phải bằng việc không thấy phát hiện nào.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng luật đã có vì không thấy ai phàn nàn.</strong> Mỗi bài của chương này có một dấu hiệu im lặng chứng minh rất ít: truy vấn không ra dòng nào, báo cáo trông ổn khi thiếu các Task mồ côi, pull request gộp được vì chưa ai đặt policy, trang Associated work items trống, environment không có lịch sử, bộ kiểm không in lỗi nào. Trước khi chọn, hãy hỏi nếu luật bị thiếu thì dấu hiệu im lặng đó trông ra sao, rồi tìm bằng chứng cho thấy nó làm đúng việc: một lỗi được gọi tên, một phiếu đã nối, một tab lịch sử có dòng.</p></div>
<h3>Dùng điểm số thế nào</h3>
<p>Đây là bài tự kiểm để học, không phải đề thi chứng chỉ. Mỗi câu sai, viết một câu nói vì sao phương án bạn chọn là sai, rồi đọc lại phần tương ứng hoặc chạy lại lệnh của bài đó. Đi làm, thói quen này là một tuần đầu tốt của intern ở dự án khách hàng: có thể bạn chỉ giữ role Reader hoặc Contributor trong một project, nên bạn đọc bảng việc, chính sách của main và lịch sử của environment, rồi nói rõ mình đã thấy bằng chứng gì. Đi phỏng vấn, trả lời "em sẽ kiểm trước xem khẳng định đó dựa vào mắt xích nào của chuỗi, và ai tạo ra mắt xích đó" tốt hơn là đoán. Với web của bạn, một VPS với script deploy không có những cổng này; một người làm thì vậy là đủ, và các câu hỏi trên là thứ bạn sẽ thiếu khi khách hàng đòi bằng chứng.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tài liệu Azure Boards</span><span class="lc-sub">Work item, backlog, sprint và truy vấn, nguồn chính thức cho câu 1 và 2.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/boards/work-items/guidance/choose-process" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Chọn quy trình</span><span class="lc-sub">Loại phiếu và trạng thái của Basic, Agile, Scrum và CMMI đặt cạnh nhau, đọc cùng câu 1.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/repos/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tài liệu Azure Repos</span><span class="lc-sub">Branch policy, pull request và người duyệt, nguồn chính thức cho câu 3 và 4.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tài liệu Azure Pipelines</span><span class="lc-sub">Environment, deployment job và biến định nghĩa sẵn, đọc cùng câu 5 đến 7.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/project/wiki/wiki-file-structure" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tệp và cấu trúc của kho Git của wiki</span><span class="lc-sub">Tên tệp, tệp .order và các giới hạn của code wiki, để ôn lại bài 8.4.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A team copies a saved query from an Agile project into a new project that uses the Scrum process: it selects Tasks whose state equals Active. In the Scrum project it returns 0 rows or is rejected with an error about the value Active, although several Tasks are being worked on. What is the most likely reason?|||Một đội chép một truy vấn đã lưu từ project Agile sang project mới dùng quy trình Scrum: truy vấn chọn các Task có trạng thái bằng Active. Ở project Scrum nó trả 0 dòng hoặc bị từ chối với lỗi về giá trị Active, dù đang có nhiều Task được làm. Lý do khả dĩ nhất là gì?",
            "options": [
              "The Task type does not exist in the Scrum process, which only has Product Backlog Items and Bugs|||Loại Task không tồn tại trong quy trình Scrum, quy trình này chỉ có Product Backlog Item và Bug",
              "Scrum Task states are To Do, In Progress and Done, so no Task is ever Active|||Trạng thái Task của Scrum là To Do, In Progress và Done, nên không Task nào là Active",
              "A query returns rows only after it has been saved under Shared Queries and given a name by its author|||Một truy vấn chỉ trả dòng sau khi đã được lưu vào Shared Queries và được tác giả đặt tên",
              "Work items of a Scrum project become visible to a query only after the sprint has started|||Work item của project Scrum chỉ hiện với truy vấn sau khi sprint đã bắt đầu"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The process is the mould of the whole project: it decides the type names and the states of each type. Agile Tasks go New, Active, Closed; Scrum Tasks go To Do, In Progress, Done. A query that filters on Active can match nothing in Scrum: depending on the editor and on how the query was brought in, you get an empty result or an error saying the value is not in the list of states (we did not test which one on a real Scrum project, and the answer is the same either way). Option A is the tempting one: Scrum has Product Backlog Item for the requirement level, yet Task exists in Scrum as well. Options C and D invent conditions: a query runs unsaved, and items are visible from the moment they are created. Habit for week one: ask which process the project uses before you copy anyone's query. Lesson 8.1.|||Quy trình là cái khuôn của cả project: nó quyết định tên các loại phiếu và các trạng thái của từng loại. Task của Agile đi New, Active, Closed; Task của Scrum đi To Do, In Progress, Done. Truy vấn lọc theo Active không khớp được gì ở Scrum: tuỳ trình soạn và cách đưa truy vấn vào, bạn nhận kết quả rỗng hoặc lỗi báo giá trị không nằm trong danh sách trạng thái (chưa thử trên project Scrum thật xem là kiểu nào, và đáp án giống nhau cả hai cách). Phương án A là cái bẫy dễ chọn: Scrum có Product Backlog Item ở cấp yêu cầu, nhưng Task vẫn có ở Scrum. Phương án C và D bịa ra điều kiện: truy vấn chưa lưu vẫn chạy được, và phiếu hiện ra ngay khi vừa tạo. Thói quen tuần đầu: hỏi project dùng quy trình nào trước khi chép truy vấn của ai đó. Bài 8.1."
          },
          {
            "question": "A progress report says the Feature \"Book a lab\" is nearly done. The team knows that three Tasks for it are still open, yet none of them is counted. The Tasks were created from a flat Task list, not from inside a Story. What is the most likely cause?|||Một báo cáo nói Feature \"Đặt phòng lab\" gần xong. Đội biết còn ba Task của nó đang mở nhưng không Task nào được tính. Các Task này được tạo từ một danh sách Task phẳng, không tạo từ trong một Story. Nguyên nhân khả dĩ nhất là gì?",
            "options": [
              "Tasks never roll up to a Feature, only Stories and Bugs are counted in the progress of a Feature|||Task không bao giờ cộng dồn lên Feature, chỉ Story và Bug được tính vào tiến độ của Feature",
              "The three Tasks were created in another process, so the report ignores them on purpose as foreign items|||Ba Task được tạo ở quy trình khác, nên báo cáo bỏ qua chúng có chủ ý vì coi là phiếu lạ",
              "A Bug placed beside the Story hides every Task that belongs to the same Feature in the report|||Một Bug đặt cạnh Story làm ẩn khỏi báo cáo mọi Task thuộc cùng Feature",
              "The Tasks have no parent, so they cannot roll up to the Feature, and nobody notices|||Các Task không có cha, nên không cộng dồn lên Feature được, và không ai nhận ra"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Progress rolls up along the parent-child links: Task to Story to Feature to Epic. A Task without a parent is an orphan: it exists, but no total above it contains it, and the report looks fine. Fix it by creating Tasks from inside the Story, and by running a query for Tasks without a parent from time to time. Option A reverses the rule: Tasks are exactly what rolls up through Stories. Option B and C are not how the report is built. Bugs are the item that does not sit at a fixed tier, which is a different point. Lesson 8.1.|||Tiến độ cộng dồn theo các liên kết cha-con: Task lên Story lên Feature lên Epic. Task không có cha là Task mồ côi: nó có thật, nhưng không tổng nào ở trên chứa nó, và báo cáo vẫn trông ổn. Cách sửa: tạo Task từ trong Story, và thỉnh thoảng chạy một truy vấn tìm Task không có cha. Phương án A đảo ngược luật: Task chính là thứ được cộng dồn qua Story. Phương án B và C không phải cách báo cáo được dựng. Bug mới là loại không nằm cố định ở một tầng, và đó là một ý khác. Bài 8.1."
          },
          {
            "question": "The branch policy of main requires 2 approvals, does not count the author's own vote, and resets votes on a new push. Lan's pull request gets two approvals. She then pushes one more commit to fix a typo, and the page now says it needs 2 approvals again, with 0 votes. What happened?|||Branch policy của main yêu cầu 2 phiếu duyệt, không tính phiếu của chính tác giả, và xoá phiếu khi có commit mới. Pull request của Lan có hai phiếu duyệt. Cô đẩy thêm một commit sửa lỗi chính tả, và trang giờ báo lại cần 2 phiếu duyệt, đang có 0. Chuyện gì đã xảy ra?",
            "options": [
              "The policy reset the votes because a new commit arrived, so the reviewers must approve again|||Chính sách đã xoá phiếu vì có commit mới, nên người duyệt phải duyệt lại",
              "The build result expired when main changed, and an expired build also removes the approvals of the reviewers|||Kết quả build hết hạn khi main đổi, và build hết hạn cũng xoá luôn các phiếu duyệt của người duyệt",
              "Approvals in Azure Repos expire after a fixed number of hours, and two hours had passed|||Phiếu duyệt trong Azure Repos hết hạn sau một số giờ cố định, và đã qua hai giờ",
              "Pushing to your own pull request counts as a vote against it, which cancels the two approvals|||Đẩy commit vào pull request của chính mình tính là một phiếu chống, và phiếu đó triệt tiêu hai phiếu duyệt"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The setting that resets votes when new commits arrive is in the policy (on the CLI, --reset-on-source-push). The reason is sound: the reviewers approved a diff, and a new commit is a different diff. In the six-PR simulation of lesson 8.2 the same case printed that 2 votes were cleared because of the new commit. Option B mixes two different rules: an expired build blocks the merge by itself, it does not touch votes. Options C and D invent behaviour. If the typo fix is the only change, tell the reviewers, and they approve again in a minute. Lesson 8.2.|||Tuỳ chọn xoá phiếu khi có commit mới nằm ngay trong chính sách (trên CLI là --reset-on-source-push). Lý do chính đáng: người duyệt đã duyệt một bản diff, còn commit mới là một bản diff khác. Ở mô phỏng sáu PR của bài 8.2, đúng trường hợp này đã in ra việc 2 phiếu bị xoá vì có commit mới. Phương án B trộn hai luật khác nhau: build hết hạn tự nó chặn merge, nó không đụng tới phiếu. Phương án C và D bịa ra hành vi. Nếu chỉ sửa lỗi chính tả, hãy báo người duyệt và họ duyệt lại trong một phút. Bài 8.2."
          },
          {
            "question": "A developer used to GitHub Actions adds a pr block for main to azure-pipelines.yml in an Azure Repos Git repository. A pull request into main then opens and no build runs, so the PR can be merged without any test. What is the correct explanation and fix?|||Một bạn quen GitHub Actions thêm khối pr cho main vào azure-pipelines.yml trong kho Azure Repos Git. Sau đó một pull request vào main được mở và không build nào chạy, nên PR gộp được mà chẳng có test nào. Giải thích và cách sửa đúng là gì?",
            "options": [
              "The pr block works only if the trigger block is removed from the same file, so remove it|||Khối pr chỉ hoạt động nếu bỏ khối trigger trong cùng tệp, nên hãy bỏ khối trigger",
              "PR validation exists only for Classic pipelines, so the pipeline must be rebuilt in the old Classic editor|||Kiểm PR chỉ có ở pipeline Classic, nên phải dựng lại pipeline trong trình soạn Classic kiểu cũ",
              "For Azure Repos Git the PR build comes from a Build validation policy on main, not from a pr block|||Với Azure Repos Git, build cho PR đến từ policy Build validation trên main, không phải từ khối pr",
              "The pipeline needs a service connection to Azure Repos before any pull request can ever start it|||Pipeline cần một service connection tới Azure Repos thì pull request nào mới khởi động được nó"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The Microsoft page on pipelines with Azure Repos Git says the PR trigger cannot be set in the YAML file for this kind of repository; you use a branch policy instead. So the pipeline file does not need a pr block (the lesson uses pr: none), and you add Build validation to main, set to Required, so a red or missing build blocks the merge. Option A and D invent a rule. Option B is the tempting one for people who remember old Classic editors, but YAML pipelines are the normal case and the policy works with them. A repository on GitHub behaves differently: there the pr block is how the build starts. Lesson 8.2.|||Trang của Microsoft về pipeline với Azure Repos Git nói rằng với loại kho này không đặt được PR trigger trong tệp YAML; bạn dùng branch policy. Vì vậy tệp pipeline không cần khối pr (bài dùng pr: none), và bạn thêm Build validation cho main, đặt Required, để build đỏ hay chưa chạy đều chặn merge. Phương án A và D bịa ra luật. Phương án B là cái bẫy dễ chọn với người còn nhớ trình soạn Classic cũ, nhưng pipeline YAML mới là trường hợp thường gặp và policy chạy tốt với nó. Kho đặt trên GitHub thì khác: ở đó khối pr chính là cách build được khởi động. Bài 8.2."
          },
          {
            "question": "An auditor asks which requests went to production last month. In the project, builds run from YAML and every pull request has the reviewer and build policies. The page Associated work items of the last three runs is empty. No work item number is ever written in a commit message, and no item is linked to any commit or pull request. Which link of the chain is broken?|||Một kiểm toán viên hỏi tháng trước những yêu cầu nào đã lên production. Trong project, build chạy từ YAML và mọi pull request đều có policy người duyệt và build. Mục Associated work items của ba lần chạy gần nhất trống. Không có mã phiếu nào được ghi vào thông điệp commit, và không phiếu nào được nối với commit hay pull request. Mắt xích nào của chuỗi đã đứt?",
            "options": [
              "The link between the build and the commit, because Azure DevOps cannot read the commit of a YAML run|||Mắt xích giữa build và commit, vì Azure DevOps không đọc được commit của một lần chạy YAML",
              "The link between the pull request and the build, because Build validation is not set to Automatic|||Mắt xích giữa pull request và build, vì Build validation chưa đặt là Automatic",
              "The audit log, because it is the place where all builds are stored and it has lost their data|||Audit log, vì đó là nơi lưu mọi lần build của project và nó đã mất dữ liệu của chúng",
              "Item to commit or pull request: people make it, and a build lists only linked items|||Mắt xích phiếu tới commit hoặc pull request: người phải tự nối, build chỉ liệt kê phiếu đã nối"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "In the chain work item, commit, pull request, build, environment, most links are made by the platform. The first one, work item to code, is made by people, by writing the item number (such as #101) in a commit message or by linking the item by hand to a commit or a pull request. The build page lists only the items already linked (through #ID in a commit, or by hand to a commit or pull request), so with no link at all it has nothing to show. A pipeline and a reviewer policy do not repair that link. Option A is false: the build always knows its commit (Build.SourceVersion). Option C confuses two things: the audit log records changes to policy and permissions, and it is not where builds are stored; the run history belongs to the pipeline. Lesson 8.3.|||Trong chuỗi phiếu, commit, pull request, build, environment, hầu hết mắt xích do nền tảng tạo. Mắt xích đầu tiên, phiếu tới mã nguồn, do con người tạo: ghi mã phiếu (như #101) vào thông điệp commit, hoặc nối tay phiếu vào commit hay pull request. Trang build chỉ liệt kê phiếu đã nối (qua #ID trong commit, hoặc nối tay vào commit/PR), nên khi chưa có mắt nối nào thì không có gì để hiện. Pipeline và policy người duyệt không vá được mắt xích đó. Phương án A sai: build luôn biết commit của nó (Build.SourceVersion). Phương án C nhầm hai thứ: audit log ghi lại thay đổi về policy và quyền, không phải nơi lưu các lần build; lịch sử chạy thuộc về pipeline. Bài 8.3."
          },
          {
            "question": "The Production stage of a pipeline uses a normal job whose steps run az webapp deploy. The deployment works and the site is updated. But on the page of the environment labflow-production, the tabs Changes and Work items stay empty. What is the cause?|||Stage Production của một pipeline dùng một job thường có các bước chạy az webapp deploy. Việc triển khai chạy tốt và site được cập nhật. Nhưng ở trang của environment labflow-production, các tab Changes và Work items vẫn trống. Nguyên nhân là gì?",
            "options": [
              "Only a deployment job that targets the environment writes into its history, and a normal job does not|||Chỉ job kiểu deployment nhắm vào environment mới ghi vào lịch sử của nó, còn job thường thì không",
              "The tabs fill only after an approval has been added to the environment and someone has pressed Approve|||Các tab chỉ có dữ liệu sau khi environment đã thêm một lượt duyệt và có người bấm Approve",
              "The two tabs belong to Classic release pipelines and are never filled by a YAML pipeline|||Hai tab thuộc về pipeline Release kiểu Classic và pipeline YAML không bao giờ làm chúng có dữ liệu",
              "The service connection of the stage has no Reader role on the environment, so the history is hidden|||Service connection của stage không có role Reader trên environment, nên lịch sử bị ẩn"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The environment records what was deployed to it only when a job of the kind deployment names it with the environment key. A normal job can run kubectl or az commands and deploy fine, but the environment knows nothing about it, so its tabs stay empty and an auditor cannot read the history there. Option B is the tempting one: approvals and history are two features of the environment, and the history needs no approval. Option C mixes in a limit of the Deployment control on a work item, which needs Classic release, a different thing from the environment tabs. Option D invents a role. Lesson 8.3.|||Environment chỉ ghi lại thứ được triển khai vào nó khi một job kiểu deployment gọi tên nó bằng khoá environment. Job thường vẫn chạy kubectl hay lệnh az và triển khai tốt, nhưng environment không biết gì, nên các tab trống và kiểm toán viên không đọc được lịch sử ở đó. Phương án B là cái bẫy dễ chọn: duyệt và lịch sử là hai tính năng của environment, và lịch sử không cần có duyệt. Phương án C trộn vào giới hạn của control Deployment trên phiếu, vốn cần Classic release, một chuyện khác với các tab của environment. Phương án D bịa ra một role. Bài 8.3."
          },
          {
            "question": "A docs gate in azure-pipelines.yml runs on pull requests: if src changed, docs must change too. It compares HEAD with origin/ plus the variable System.PullRequest.targetBranchName. On a real PR it works. A developer then clicks Run pipeline on a feature branch and the step fails with an unknown revision error. Why?|||Một cổng tài liệu trong azure-pipelines.yml chạy trên pull request: nếu src đổi thì docs cũng phải đổi. Nó so HEAD với origin/ ghép với biến System.PullRequest.targetBranchName. Trên một PR thật nó chạy tốt. Rồi một bạn bấm Run pipeline trên nhánh tính năng và bước đó lỗi unknown revision. Vì sao?",
            "options": [
              "fetchDepth: 0 is refused by manual runs, so the history needed for the comparison is never downloaded to the agent|||fetchDepth: 0 bị các lần chạy tay từ chối, nên lịch sử cần cho phép so sánh không bao giờ được tải về agent",
              "A pr block is missing from the YAML, so the variable is filled only after the block is added to main|||Thiếu khối pr trong YAML, nên biến chỉ được điền sau khi thêm khối đó vào main",
              "A manual run is not started by a PR branch policy, so the variable has no value and nothing to compare|||Lần chạy tay không do branch policy của PR khởi động, nên biến không có giá trị và không có gì để so sánh",
              "Hosted agents cannot read origin references at all, so the step works only on self-hosted agents|||Agent do Microsoft cung cấp hoàn toàn không đọc được tham chiếu origin, nên bước này chỉ chạy trên agent tự dựng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The Microsoft page on predefined variables says System.PullRequest.targetBranchName is set only when the build runs because of a pull request that has a branch policy. A hand-started run has no pull request, so the variable is empty and the script asks Git for a branch that does not exist. The lesson tells you to read the log: git branch -r, and echo of the variable. Option B repeats a GitHub habit that question 4 showed does not apply to Azure Repos Git. Options A and D invent limits. Make the gate fail with a clear message when the variable is empty, or skip it on manual runs. Lesson 8.4.|||Trang biến định nghĩa sẵn của Microsoft nói System.PullRequest.targetBranchName chỉ được đặt khi build chạy vì một pull request có branch policy. Lần chạy tay không có pull request, nên biến rỗng và script đòi Git một nhánh không tồn tại. Bài dặn đọc log: git branch -r và echo biến đó. Phương án B lặp lại thói quen GitHub mà câu 4 đã cho thấy không áp dụng cho Azure Repos Git. Phương án A và D bịa ra giới hạn. Hãy cho cổng báo lỗi rõ ràng khi biến rỗng, hoặc bỏ qua nó ở lần chạy tay. Bài 8.4."
          },
          {
            "question": "In Lab 8 a student runs the checker on the starter file, where the four checking functions only return an empty array. The output ends with 10 of 45 tests passed, and the passed ones are the tests that expect no findings. How should the student read this?|||Trong Lab 8, một bạn chạy bộ kiểm trên tệp khởi đầu, nơi bốn hàm kiểm chỉ trả về mảng rỗng. Kết quả kết thúc bằng 10/45 phép thử đạt, và các phép đạt đều là phép thử mong đợi không có phát hiện nào. Bạn đó nên đọc kết quả này thế nào?",
            "options": [
              "Roughly a fifth of the rules are already written, since the passed tests are the ones that work correctly|||Khoảng một phần năm số luật đã viết xong, vì các phép thử đạt là những phép đang chạy đúng đắn",
              "An empty checker passes only cases that expect nothing; the proof is in the wrong-input tests|||Bộ kiểm rỗng chỉ vượt các ca mong đợi không có gì; bằng chứng nằm ở các phép thử đầu vào sai",
              "The checker is faulty, because a function that does nothing should fail every test, clean ones included, and here it does not|||Bộ kiểm bị lỗi, vì một hàm không làm gì phải rớt mọi phép thử, kể cả phép thử sạch, mà ở đây nó lại không rớt",
              "The tests should be changed so the expected list is empty everywhere, which makes all 45 tests pass|||Nên sửa các phép thử để danh sách mong đợi luôn rỗng, như vậy cả 45 phép thử đều đạt cùng lúc"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "A checker that finds nothing looks the same as a project with nothing wrong. The only way to tell them apart is to feed the checker a deliberately wrong input and see it name the fault, which is what the other 35 tests do and why they stay red until the rules are written. Option A is the tempting one: counting passed tests as written rules mistakes absence of findings for work done. Option C expects a stub to fail the clean cases, which would mean it reports problems that do not exist. Option D destroys the test. This is the trap of the chapter: a green sign that proves little. Lessons 8.5 and 8.3.|||Bộ kiểm không tìm ra gì trông giống hệt một dự án không có lỗi. Cách duy nhất để phân biệt là đưa cho nó một đầu vào cố tình sai và xem nó gọi đúng tên lỗi, đó là việc của 35 phép thử còn lại và là lý do chúng còn đỏ cho tới khi luật được viết. Phương án A là cái bẫy dễ chọn: đếm phép thử đạt thành số luật đã viết là nhầm \"không phát hiện gì\" với \"đã làm xong\". Phương án C đòi một hàm rỗng rớt cả các phép sạch, tức là báo vấn đề không có thật. Phương án D phá luôn phép thử. Đây là cái bẫy của cả chương: một tín hiệu xanh chứng minh rất ít. Bài 8.5 và 8.3."
          }
        ]
      },
    },
  ],
};
