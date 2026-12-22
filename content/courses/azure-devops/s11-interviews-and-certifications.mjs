/**
 * azure-devops — Chapter 11 — Interviews and certifications / Chương 11 — Phỏng vấn và chứng chỉ
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-azure-devops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T10:04. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 11 — Interviews and certifications|||Chương 11 — Phỏng vấn và chứng chỉ",
  description: "AZ-900, AZ-104, AZ-400 và câu hỏi DevOps về Azure.",
  lessons: [
    {
      title: "11.1 — AZ-900, AZ-104 and AZ-400: scope, order, is it worth it for a student|||11.1 — AZ-900, AZ-104 và AZ-400: phạm vi, thứ tự, có đáng với sinh viên không",
      slug: "azd-11-1-chung-chi",
      type: "LESSON",
      isFreePreview: true,
      description: "Mỗi kỳ thi AZ-900, AZ-104, AZ-400 kiểm gì, cách kiểm đề cương mới nhất và ngày nghỉ trên trang Microsoft, và lộ trình chứng chỉ hợp lý cho sinh viên nhắm Intern DevOps.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.1 · Azure certifications</span>
<h2>Three Azure certifications: which to take, when — and which to admire from a distance</h2>
<p class="lead">You are about to apply for a DevOps internship and everyone says "take AZ-900, AZ-104, AZ-400". This lesson answers plainly: what each exam checks, how to open the Microsoft page to learn TODAY's syllabus (syllabi change, and an exam code can have a retirement date), and, for your goal, what to take, when, or whether to wait.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-11-1-chung-chi/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-11-1-chung-chi/</code>. The program text is in Vietnamese.</p></div>

<h3>"Is it worth it?" — ask the right question first</h3>
<p>Everyday picture: a certificate is like <strong>the paper showing you passed the driving theory test</strong>. It tells others you studied the rules. But when someone hires you to haul cargo, they still ask "have you driven a mountain pass?". Internship interviews work the same way: the paper may help you <em>get past the CV read</em> at some places, while the interviewer checks with "did you build it yourself, and what broke?". I have no figures on how much Vietnamese employers value certificates, so I will not invent any; check it yourself by reading 5–10 real job posts (the method is in <a href="/courses/interview-prep/learn?lessonSlug=pv-0-2-ban-do-ky-nang">lesson 0.2 of the Interview Prep course</a>).</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-0-2-ban-do-ky-nang">Interview Prep 0.2 — Matching your skills to job posts</a>: build a matrix of "what the post asks ↔ what evidence I have". This lesson applies the same method to certificates alone: a certificate is ONE line of evidence, and usually not the heaviest. The "which service matches which" AWS ↔ Azure map was covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-6-ban-do-cloud">Cloud AWS 0.6</a>.</p></div>
<p>Three things to weigh when deciding (there is no universal answer, only one for each person):</p>
<ul>
<li><strong>Money:</strong> the exam fee and study materials. Prices change by country and over time, so this lesson copies no number; read the certification page for each exam code. Also ask whether your university or internship company covers the fee (some do, some do not — I do not know about yours).</li>
<li><strong>Time:</strong> every hour of exam prep is an hour not spent on labs or the project. A student's time is limited: semester, the SWP391 group project, then the OJT.</li>
<li><strong>What you get back:</strong> (1) a structure that organises what you know, (2) a signal for CV readers, (3) a shared vocabulary with teammates on an Azure project. The third one you get even without sitting the exam.</li>
</ul>

<h3>What each exam checks</h3>
<p>Below is what Microsoft's certification pages said when I read them to write the <a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">opening lesson 0.8</a> (early December 2026). The "as of" dates are the dates on the study guide (the syllabus document) at that time; by the time you read this they may have changed — the next section shows how to check.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">AZ-900</span><span class="lz-t">Azure Fundamentals</span><span class="lz-d">Beginner level. Main areas: cloud concepts, architecture and services, management. Skills measured as of 20 July 2026.</span></div>
<div class="lz-step"><span class="lz-k">AZ-104</span><span class="lz-t">Azure Administrator</span><span class="lz-d">Intermediate level. Main areas: identity, storage, compute, networking, monitoring. Skills measured as of 17 April 2026.</span></div>
<div class="lz-step"><span class="lz-k">AZ-400</span><span class="lz-t">DevOps Engineer Expert</span><span class="lz-d">Microsoft's page gives 1 February 2027 as the retirement date. The page links to a post about a replacement certification that I could not open, so this lesson names no code or content for it.</span></div>
</div>
<p>Read those three boxes through Cuong's eyes (Node.js, has taken Cloud AWS):</p>
<table>
<thead><tr><th>Exam</th><th>Where this course covers it</th><th>What this course does NOT teach deeply (read the study guide)</th></tr></thead>
<tbody>
<tr><td>AZ-900</td><td>Chapter 1 (hierarchy, cost, governance), plus the introduction to each service in chapters 2–7. Since you took AWS, the generic ideas (regions, pay-as-you-go) are already yours.</td><td>The "purely Microsoft" concepts such as service level agreements (SLA), compliance and support plans: this course touches them only partly. This exam mostly checks that you understand the concepts and does not ask for real hands-on work in the portal; check the question formats on the exam page instead of guessing.</td></tr>
<tr><td>AZ-104</td><td>Chapter 2 (identity, RBAC), 3 (networking), 4 (VMs, App Service), 6 (storage), 7 (monitoring, backup).</td><td>This course takes the angle of someone deploying an application (the <code>az</code> command line, Bicep). Wide-scope administration (many subscriptions, deep VM topics…) is not the focus. AZ-104 does touch PowerShell and other tools (such as the CLI and ARM/Bicep templates at an administrator level). This course teaches <code>az</code> and Bicep, not PowerShell, so that is the part you study on your own from the study guide.</td></tr>
<tr><td>AZ-204</td><td>Azure Developer Associate — <strong>retired on 31 July 2026</strong> (<a href="https://learn.microsoft.com/en-us/credentials/support/retired-certification-exams" target="_blank" rel="noopener">Microsoft's retirement page</a>, read 22 Dec 2026): you can no longer sit or renew it. Old guides still recommend it to Node.js students; ignore them. Microsoft's newer developer certification is Azure AI Cloud Developer Associate (exam AI-200). Chapters 2, 4 and 6 of this course are still useful for the work itself.</td><td>AI-200 leans towards AI, which this course does not teach. Read its study guide before deciding.</td></tr>
<tr><td>AZ-400</td><td>Chapters 8 (Boards, Repos), 9 (Pipelines), 10 (Bicep/Terraform) are the DevOps foundation on Azure.</td><td>The exam code is retiring: do not plan around it. Study those chapters for the skill, not for the code.</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Level relationships — prerequisites (not checked by me):</strong> an Expert certification such as AZ-400, and the certification that replaces it, usually requires an Associate certification first (such as AZ-104). I have not read this condition on the page, so I do not assert it: open the certification page, find the prerequisites section and write it in your notes. AZ-204, the old choice for Node developers, is retired; do not plan on it.</p></div>
<p>One important point about the nature of these exams: <strong>they test a role, not a tool</strong>. AZ-104 is written for an "Azure administrator", so it asks about administration that a DevOps intern rarely touches in week one; a DevOps intern on a client project usually needs to read a pipeline and ask for access in the right place. The two lists overlap a lot, but they are not the same.</p>

<h3>Where you stand: the course coverage table and your progress</h3>
<p>Instead of guessing "am I ready for AZ-104?", measure. The program below (run for real on sample data, Node 22+) reads a file that lists "big area ↔ lessons in this course" and a file that lists the lessons you have <em>done the lab for yourself</em>, then counts. Honest notes: the area↔lesson table was built by this lesson for comparison, <strong>has no weights and is not the exam syllabus</strong>; the progress file is sample data for a trial run, and you edit it to be yours.</p>
<pre><code class="language-json">  "AZ-900": [
    { "mang": "Cloud concepts (khái niệm cloud)", "baiTrongKhoa": ["azd-1-1-neu-da-hoc-aws", "azd-1-4-chi-phi"] },
    { "mang": "Architecture and services (kiến trúc và dịch vụ)", "baiTrongKhoa": ["azd-1-2-phan-cap", "azd-3-1-vnet", "azd-4-1-vm", "azd-4-3-app-service", "azd-6-1-storage", "azd-2-1-entra"] },
    { "mang": "Management (quản trị)", "baiTrongKhoa": ["azd-1-3-arm", "azd-1-5-quan-tri", "azd-7-1-monitor"] }
  ],
  "AZ-104": [</code></pre>
<p>Run:</p>
<pre><code class="language-bash">node chay/azd-11-1-chung-chi/02-bang-phu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải đề thi thật) — bảng đối chiếu do bài 11.1 tự lập, không có trọng số

## AZ-900
- Cloud concepts (khái niệm cloud): 2/2  đủ
- Architecture and services (kiến trúc và dịch vụ): 5/6  còn thiếu: azd-4-1-vm
- Management (quản trị): 1/3  còn thiếu: azd-1-3-arm, azd-1-5-quan-tri

## AZ-104
- Identity (danh tính): 2/3  còn thiếu: azd-2-3-managed-identity
- Storage (lưu trữ): 1/2  còn thiếu: azd-6-2-du-phong-files
- Compute (tính toán): 1/3  còn thiếu: azd-4-1-vm, azd-4-2-vmss
- Networking (mạng): 1/4  còn thiếu: azd-3-2-private, azd-3-3-ra-ngoai, azd-3-4-dns-bastion-vpn
- Monitoring (giám sát): 1/3  còn thiếu: azd-7-3-canh-bao, azd-7-4-backup-dr

## NEN-DEVOPS (nền của khoá, không phải đề cương một kỳ thi)
- Boards và Repos: 0/3  còn thiếu: azd-8-1-boards, azd-8-2-repos, azd-8-3-quy-trinh
- Pipelines: 0/3  còn thiếu: azd-9-2-yaml, azd-9-4-service-connection, azd-9-5-environment
- Hạ tầng bằng code: 0/3  còn thiếu: azd-10-1-bicep, azd-10-2-terraform-azurerm, azd-10-3-pipeline-iac

Tổng lượt bài đã làm lab / tổng lượt bài (bài xuất hiện ở hai mảng được đếm hai lần): 14/35
Mảng chưa có bài nào làm lab: NEN-DEVOPS / Boards và Repos | NEN-DEVOPS / Pipelines | NEN-DEVOPS / Hạ tầng bằng code</div>
<p><strong>Three odd terms in the output:</strong> "lượt bài" (lesson-slots) counts (area, lesson) pairs. A lesson such as <code>azd-4-1-vm</code> sits under both AZ-900 and AZ-104, so it is counted twice; that is why the 14/35 total counts slots, not distinct lessons. "Counted twice" is just how the sum works, not a sign you studied it twice. NEN-DEVOPS is this course's own foundation area (Boards, Repos, Pipelines, IaC); it belongs to no exam, so the table lists it separately to show what the exams do not measure.</p>
<p>How to read it: for an area marked "còn thiếu" (still missing), open that lesson and redo its lab. The last line names areas with no lab done at all — in the sample, all three DevOps foundation areas, meaning this imaginary learner has not touched Boards, Pipelines or IaC. If that is you, taking AZ-104 now is a detour: the heaviest gap lies outside the exam, and it is exactly what a DevOps intern gets asked about.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating "I read the lesson" as "I am ready".</strong> Exams and interviews both ask scenario questions ("the pipeline fails with a missing permission — what do you check first?"), which only come from doing it and hitting the errors yourself. How to avoid it: put a lesson into the progress file only when you finished its lab up to "Done when" and cleaned up the resources.</p></div>

<h3>Check the latest syllabus on the Microsoft page</h3>
<p>There are five checks on the syllabus and one for recording the exam terms, six steps in all. Syllabi do not stand still. Two examples from the table above: AZ-900 and AZ-104 carry two <em>different</em> update dates (20 July 2026 and 17 April 2026), so each exam code has its own rhythm of change; and AZ-400 even has a retirement date. Another real example: in 2023 Microsoft renamed Azure Active Directory to Microsoft Entra ID, so an older book or video calls it by the old name — and you meet the new name in the admin portal without knowing why they differ. Picture it: old study material is like <strong>an old paper map</strong>; the main roads are still right, but a few junctions have new signs.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open the certification page</span><span class="lz-d">From the official page for the exam code (links at the bottom). Read the top of the page: is there a retirement or replacement notice, and a prerequisite (a certification you must hold first)?</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Open the study guide</span><span class="lz-d">Find the "skills measured as of" line and the list of areas; the page usually gives each area's share — read it there, do not copy it from another article.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Write down the dates</span><span class="lz-d">One line in your notes: the date you looked + the "as of" date.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Check the retired page</span><span class="lz-d">The "Retired certification exams" page lists retired exam codes and their dates.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Check again before booking</span><span class="lz-d">If the "as of" date differs from your old line, the syllabus changed: read what differs, then book.</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Record the exam terms</span><span class="lz-d">Write down: fee, passing score, validity period, how renewal works, where you take it (test centre or remote proctoring). This lesson deliberately copies none of these numbers because they change by country and over time.</span></div>
</div>
<p>Two things to know before spending money: Microsoft Learn has free learning paths for each exam code, and the certification page usually points to an official practice assessment. Study and try those first, then decide whether to pay the fee.</p>
<p>Your notes can look like this (this is text you type into a plain file; the first three lines are filled with what I read on 8 December 2026 for lesson 0.8 — replace them with your own dates):</p>
<pre><code class="language-text"># ghi-chu-de-cuong.md — mỗi lần mở trang chứng chỉ, thêm MỘT dòng
# mã   | ngày bạn xem | ngày ghi cạnh "Skills measured" | có thông báo nghỉ/thay thế?
AZ-900 | 2026-12-08   | 2026-07-20 (as of)              | không thấy
AZ-104 | 2026-12-08   | 2026-04-17 (as of)              | không thấy
AZ-400 | 2026-12-08   | —                               | CÓ: nghỉ 2027-02-01; trang dẫn tới bài về chứng chỉ thay thế
# Dòng của bạn: ngày xem hôm nay, và ngày cạnh "Skills measured". Khác dòng cũ ⇒ đề cương đã đổi: đọc lại phần khác biệt.
# Ghi thêm cho mỗi mã: điều kiện tiên quyết | lệ phí | điểm đạt | hiệu lực &amp; gia hạn | nơi thi (trung tâm / từ xa)</code></pre>
<p>"Checking dates" sounds trivial, but it turns concrete quickly. Example: today is 10 December 2026 and AZ-400 retires on 1 February 2027. The small program below computes the days left and tries to line up three exams back to back, <strong>using study-hour numbers this lesson assumed</strong> (not Microsoft's numbers — edit them in <code>gia-dinh.json</code> with your own estimates). It is a back-of-the-envelope calculation; the result depends entirely on the assumptions.</p>
<pre><code class="language-javascript">// Phép tính ước lượng (back-of-the-envelope): ngày hôm nay + giờ học mỗi tuần + giờ ôn GIẢ ĐỊNH ⇒ ngày xong dự kiến, so với hai mốc.
// Dùng: node 03-lich.mjs &lt;hôm nay YYYY-MM-DD&gt; &lt;giờ học mỗi tuần&gt;
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.join(here, 'gia-dinh.json'), 'utf8'));
const homNay = process.argv[2] ?? '2026-12-10';
const gioTuan = Number(process.argv[3] ?? 6);
const ngay = (s) =&gt; { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const chuoi = (ms) =&gt; new Date(ms).toISOString().slice(0, 10);
const MOT_NGAY = 86400000;
console.log(&#96;Hôm nay (tham số): &#36;{homNay} · giờ học mỗi tuần (tham số): &#36;{gioTuan} · số giờ ôn: GIẢ ĐỊNH, không phải số của Microsoft&#96;);
const nghi = ngay(cfg.ngayAZ400NghiTheoMicrosoft), nop = ngay(cfg.ngayNopDonViDu);
console.log(&#96;Còn &#36;{Math.round((nghi - ngay(homNay)) / MOT_NGAY)} ngày tới &#36;{cfg.ngayAZ400NghiTheoMicrosoft} (ngày Microsoft ghi AZ-400 nghỉ) · còn &#36;{Math.round((nop - ngay(homNay)) / MOT_NGAY)} ngày tới &#36;{cfg.ngayNopDonViDu} (ngày nộp đơn VÍ DỤ)&#96;);
let bat = ngay(homNay);
for (const k of cfg.ky_thi) {
  const tuan = Math.ceil(k.gioOnGiaDinh / gioTuan);
  const xong = bat + tuan * 7 * MOT_NGAY;
  const ghi = [];
  ghi.push(xong &lt;= nop ? 'kịp ngày nộp đơn ví dụ' : 'TRỄ so với ngày nộp đơn ví dụ');
  if (k.ma === 'AZ-400') ghi.push(xong &lt;= nghi ? 'kịp trước ngày nghỉ' : 'KHÔNG kịp trước ngày nghỉ');
  console.log(&#96;&#36;{k.ma}: &#36;{k.gioOnGiaDinh} giờ giả định ⇒ &#36;{tuan} tuần ⇒ xong dự kiến &#36;{chuoi(xong)} (học nối tiếp sau kỳ trước) — &#36;{ghi.join('; ')}&#96;);
  bat = xong;
}</code></pre>
<pre><code class="language-bash">node chay/azd-11-1-chung-chi/03-lich.mjs 2026-12-10 6</code></pre>
<div class="out">Hôm nay (tham số): 2026-12-10 · giờ học mỗi tuần (tham số): 6 · số giờ ôn: GIẢ ĐỊNH, không phải số của Microsoft
Còn 53 ngày tới 2027-02-01 (ngày Microsoft ghi AZ-400 nghỉ) · còn 81 ngày tới 2027-03-01 (ngày nộp đơn VÍ DỤ)
AZ-900: 25 giờ giả định ⇒ 5 tuần ⇒ xong dự kiến 2027-01-14 (học nối tiếp sau kỳ trước) — kịp ngày nộp đơn ví dụ
AZ-104: 90 giờ giả định ⇒ 15 tuần ⇒ xong dự kiến 2027-04-29 (học nối tiếp sau kỳ trước) — TRỄ so với ngày nộp đơn ví dụ
AZ-400: 110 giờ giả định ⇒ 19 tuần ⇒ xong dự kiến 2027-09-09 (học nối tiếp sau kỳ trước) — TRỄ so với ngày nộp đơn ví dụ; KHÔNG kịp trước ngày nghỉ</div>
<p>Reading the result: at 6 hours a week and the assumptions above, even AZ-400 taken alone does not fit in 53 days; placed after the other two it is further away still. The conclusion does not depend on the exact numbers: <strong>you cannot treat a retiring exam code as your target</strong>. To try other hours, change the last argument of the command or edit the assumptions file.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — studying from leaked questions (braindumps) and old videos.</strong> Two risks: the syllabus has changed so you study the wrong thing; and copying real exam questions breaks Microsoft's exam rules (read the exam policies section on the registration page). How to avoid it: use the study guide, the learning paths and the practice assessments that the certification page itself points to, then add this course's labs.</p></div>

<h3>Run it step by step</h3>
<p>All four steps are on your machine. To avoid mixing them up with "Step 1–4" here, the three commands in the Step 4 lab block are called <strong>Command A, B, C</strong>. The first three steps cost nothing. Step 4 costs almost nothing either: an empty resource group is not billed, but you still must clean up (Command C) and set a budget alert as in lesson 0.1, because anything you add to the group later is what gets billed.</p>
<p><strong>Step 1 — see the real Azure CLI commands (no sign-in needed).</strong> The authoring machine ran version 2.93.0; yours may differ. These resource-group commands are the ones you will reuse while studying for AZ-104 and in every lab:</p>
<pre><code class="language-bash">az version
az group create --help
az group delete --help
az group list --help</code></pre>
<p>The result below was filtered with <code>grep</code> down to a few key lines:</p>
<div class="out">== az version (trích)
  "azure-cli": "2.93.0",
== az group create: cờ chính
    --location -l                 [Required] : Location. Values from: &#96;az account list-locations&#96;.
    --name --resource-group -g -n [Required] : Name of the new resource group.
    --tags                                   : Space-separated tags: key[=value] [key[=value] ...].
    --subscription                           : Name or ID of subscription. You can configure the
== az group delete: cờ chính
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.
== az group list: cờ chính
    --tag              : A single tag in 'key[=value]' format. Use '' to clear existing tags.
    --output -o        : Output format.  Allowed values: json, jsonc, none, table, tsv, yaml, yamlc.
    --query            : JMESPath query string. See http://jmespath.org/ for more information and</div>
<p><strong>Step 2</strong> — run the two programs above, then edit <code>tien-do.json</code> into your real progress. <strong>Step 3</strong> — open the three certification pages and create the syllabus notes as in the sample. <strong>Step 4</strong> — a real lab on your Azure account (set up in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>, with budget and alert first):</p>
<pre><code class="language-bash"># Lab ôn chứng chỉ: MỘT resource group riêng, có thẻ (tag), xoá bằng MỘT lệnh.
# Lệnh A — tạo (chọn vùng gần bạn bằng: az account list-locations --output table)
az group create --name rg-ontap-chungchi --location southeastasia --tags owner=cuong env=lab purpose=on-chung-chi

# Lệnh B — liệt kê mọi nhóm tài nguyên đang mang thẻ env=lab (để biết mình còn bỏ quên gì)
az group list --tag env=lab --query "[].{ten:name, vung:location}" --output table

# Lệnh C — DỌN: chạy SAU khi làm xong, xoá cả nhóm cùng mọi thứ bên trong
az group delete --name rg-ontap-chungchi --yes --no-wait</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not signed in to any Azure account) — on your machine you should see:</strong> after Command A, the create command returns a JSON block describing the resource group, containing the name <code>rg-ontap-chungchi</code>, the region you chose and the three tags you set (<code>provisioningState</code> is <code>Succeeded</code>). Command B prints a table that includes this group (and any other group tagged <code>env=lab</code>). After Command C, run Command B again a little later and the group is gone (deletion runs in the background, so you may briefly see it in a deleting state). <strong>Done when:</strong> Command B, run after cleanup (after Command C), no longer lists <code>rg-ontap-chungchi</code>.</p></div>

<h3>Is it worth it for a student: heavy versus light evidence</h3>
<p>Here is how I rank the "weight" of kinds of evidence when you sit in front of an interviewer. This is <strong>my judgement</strong>, not data: it rests on internship interviews usually going into detail ("what did you do at this step, what error happened?").</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Heaviest</span><span class="lz-v">Done on a real project or OJT: someone can vouch for it, and there is an incident you handled (for example cuongthai.com on 18 August 2026: "green build but the API died with 502 for about seven minutes" — you can explain the cause and the extra check you added).</span></div>
<div class="lz-layer"><span class="lz-k">Heavy</span><span class="lz-v">A public repo that runs: pipeline YAML, Bicep that rebuilds LabFlow, an architecture diagram, the lab bill (lesson 11.3). Whoever opens it can check it.</span></div>
<div class="lz-layer"><span class="lz-k">Medium</span><span class="lz-v">A certification with a verifiable code: it shows you passed a standard check, not that you have operated anything.</span></div>
<div class="lz-layer"><span class="lz-k">Light</span><span class="lz-v">"Watched a video course", "read the docs": nobody can verify it, and one probing question exposes it.</span></div>
</div>
<p>For cuongthai.com (one VPS + Compose + <code>deploy-nha.sh</code>) this means something concrete: you <em>have</em> operated a real site with real incidents, but there is no Azure in it yet. A certificate does not move cuongthai.com onto Azure; what does is <strong>Bicep that builds LabFlow on Azure and a pipeline with approvals</strong> (chapters 9–10, the capstone). And if the internship project you apply to <em>does not use Azure</em> (the client uses AWS or Jenkins), AZ-104 is a detour — read the job post before spending the hours.</p>
<p>A concrete recommendation for Cuong (my opinion; you may argue with it):</p>
<table>
<thead><tr><th>Your situation</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>About to apply for a DevOps internship, project unknown</td><td>Finish the chapter 1–10 labs first and keep a public repo. AZ-900 is the lightest option if you like a milestone to force your schedule; you do not need AZ-104 yet.</td></tr>
<tr><td>Already got the OJT and the project uses Azure</td><td>Ask your mentor whether the company supports the exam; AZ-104 then makes sense because you work and can apply it right away.</td></tr>
<tr><td>The project uses AWS, GCP or Jenkins/GitLab</td><td>Do not take an Azure code just to have the term on your CV. Spend the time on the project's actual tools; the Azure part of this course still helps as a second comparison.</td></tr>
<tr><td>Everyone says take AZ-400</td><td>Open the certification page today. The code retires on 1 February 2027 per the page; follow the replacement certification and decide when you can read its syllabus.</td></tr>
</tbody></table>
<p>AWS also has a similar ladder (entry → associate → professional); names and codes change over time, so check AWS's own certification page instead of trusting any table in a lesson. Multi-cloud at the architecture level will be covered in depth in the <a href="/courses/cloud-architecture">Cloud Architecture</a> course (in preparation).</p>

<h3>A path for the DevOps internship goal</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Study and do the chapter 1–10 labs, clean up after each</div><div class="lz-nsub">LabFlow milestones 0 to 10. You end up with a repo, a pipeline, a set of Bicep files and a small lab bill.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Run the coverage table, read the AZ-900 study guide</div><div class="lz-nsub">If few areas are missing, take AZ-900 as a milestone. If you see no value, skip it without guilt.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Apply and interview with the repo + stories</div><div class="lz-nsub">Three stories: one cuongthai.com incident, one lab cost cut, one pipeline rollback.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">OJT: see what the project uses</div><div class="lz-nsub">Ask your mentor: does the client use Azure DevOps, GitHub or Jenkins? Is exam support offered?</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Azure project ⇒ AZ-104 (AZ-204 is retired; look at AI-200 only if the project does AI); for a DevOps certification follow the replacement</div><div class="lz-nsub">Only then choose an exam code, after re-reading the current syllabus. Read the certification page for prerequisites: an Expert usually requires an Associate first (not checked by me — verify on the page).</div></div></div>
</div>
<p>The public roadmap for the DevOps career is at <a href="/roadmap/devops">the DevOps roadmap</a>; this course is its Azure branch. For group work (the SWP391 project, say) there is a trick: the whole group shares one coverage table, each person takes one area, and presents it to the group for 10 minutes after studying. Teaching others is the cheapest knowledge check.</p>

<h3>How it is done at work</h3>
<ul>
<li>On client projects, <strong>a certificate is usually a secondary criterion</strong> next to project experience. Some places list certificates in the team's capability profile when quoting to the client, others do not care; I do not know your company's policy, so ask your mentor or the training department.</li>
<li>A DevOps intern's first week is usually: get an account in the client's Azure DevOps organization, Reader or Contributor on one resource group, read the pipeline YAML and the wiki. Nobody asks "do you have the certificate" then; they ask whether you can read pipeline logs and know whom to ask for access.</li>
<li>Access goes to groups, not individuals; every resource carries tags for owner, environment and cost code; budgets and alerts are set per subscription. While studying for AZ-104 these show up as exam questions; at work they are daily routine — study with this course's labs and the two sides connect.</li>
<li>If the company covers the exam fee, there are usually conditions attached (take it within a time limit, report the result). Ask for the terms in writing before you register.</li>
</ul>

<h3>The attacker's angle: certificates are bait too</h3>
<p>A hypothetical scenario (not a real case): you get a message "Microsoft gives students a free AZ-900 exam voucher, sign in here to claim". The link leads to a page that looks like the Microsoft sign-in. If you type your password, the attacker has your Microsoft account — which holds your Azure DevOps organization and the lab subscription, that is, your bill. How to defend: register for exams and claim offers only from <code>learn.microsoft.com</code> pages you type yourself or from your own certification profile; turn on multi-factor authentication (MFA) for the account; never give an MFA code to anyone who calls or messages you. Identity is a place attackers aim at very often; the Microsoft cases involving identity were covered in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">lesson 2.4</a>.</p>

<h3>Interview questions you will get</h3>
<ol>
<li><strong>(Intern/fresher) Do you have, or plan to take, an Azure certification? Why?</strong> Sample answer: "Not yet. I did the course labs and I have a Bicep repo and a pipeline; I read the AZ-900 study guide and the part I am missing is X, so I plan to take it once my internship project confirms it uses Azure." <em>Follow-up:</em> where and when did you check the latest syllabus? — the Microsoft page, with the "as of" date in my notes. <em>Common mistake:</em> listing certifications you plan to take without saying what you have done, or saying "the exam is easy".</li>
<li><strong>(Fresher) How do AZ-900 and AZ-104 differ in the kind of knowledge?</strong> Sample answer: AZ-900 is entry level on cloud concepts, services and management; AZ-104 is intermediate for administrators: identity, storage, compute, networking, monitoring. Both are role-based. <em>Follow-up:</em> how do you study identity beyond reading? — assign a role to a group at a resource group yourself and watch the inheritance (lesson 2.2). <em>Common mistake:</em> calling AZ-104 "programming on Azure".</li>
<li><strong>(1–2 years) The client requires the team to hold an Azure certification; how do you plan it for three people?</strong> Sample answer: ask for the exact exam code and the validity date; check the current syllabus and the retirement date; see who already has the base; split areas using the coverage table; set shared lab milestones; take the exams in waves and postpone anyone not ready; ask the company about fees. <em>Follow-up:</em> what if the code the client asked for is retiring? — tell the client early and get the replacement code in writing. <em>Common mistake:</em> promising a date for the certificate without reading the exam's retirement date.</li>
<li><strong>(3+ years) Two candidates: one with many certificates, one with a Bicep repo and a working pipeline. How do you assess them?</strong> Sample answer: for the certificate holder, ask an operations scenario ("the pipeline lost access after a secret rotation — what do you check?") to see whether they operate or memorise; for the repo owner, read the commits and see how they handled errors and cleaned up. Do not score on one thing. <em>Follow-up:</em> what makes you believe the repo is theirs? — ask them to explain a decision and an error they hit. <em>Common mistake:</em> treating a certificate as a replacement for hands-on skill, or the reverse, dismissing certificates.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Open the three certification pages (links at the bottom). For each exam code, find the study guide and write one line into <code>ghi-chu-de-cuong.md</code>: the date you looked, the "as of" date, and whether there is a retirement/replacement notice, and whether there is a prerequisite. Also note the fee, passing score, validity, renewal and where you take it. Also open the "Retired certification exams" page and find the AZ-400 line.</li>
<li>Run <code>node chay/azd-11-1-chung-chi/02-bang-phu.mjs</code> (create <code>chu-de.json</code> and <code>tien-do.json</code> as in the sample), then edit <code>tien-do.json</code> into your real progress: list only lessons whose lab you finished up to "Done when".</li>
<li>Run <code>03-lich.mjs</code> with your real hours per week and your real application date; edit the study hours in <code>gia-dinh.json</code> to your own estimates. Write down the result.</li>
<li>Open 5 real DevOps internship posts; count which ones mention an Azure/AWS certification and which mention tools (Jenkins, GitLab CI, Azure DevOps, GitHub Actions). Write one sentence of conclusion.</li>
<li>Do the resource-group lab step above and remember to run the cleanup step.</li>
</ol><p><strong>Done when:</strong> you have (a) syllabus notes with three lines carrying real dates, (b) a <code>02-bang-phu.mjs</code> result that reflects your real progress, (c) a written answer to "which exam should I take, when, or not yet" based on the 5 job posts, and (d) Command B of the resource-group lab (run after cleanup) no longer lists <code>rg-ontap-chungchi</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Study guide</span><span class="v">The Microsoft page listing the skill areas an exam measures and its update date; the most accurate source for what is tested.</span></div>
<div class="kv"><span class="k">Skills measured as of</span><span class="v">The line giving the date the current syllabus took effect; a new date means a new syllabus.</span></div>
<div class="kv"><span class="k">Retired exam</span><span class="v">An exam code that stops being offered on a published date; listed on the "Retired certification exams" page.</span></div>
<div class="kv"><span class="k">Role-based certification</span><span class="v">A certification that checks whether you can do a role (such as Azure administrator), not one specific tool.</span></div>
<div class="kv"><span class="k">Fundamentals / Associate / Expert</span><span class="v">The three levels; the exam codes in this lesson sit at these levels according to Microsoft's pages.</span></div>
<div class="kv"><span class="k">Braindump</span><span class="v">Real exam questions copied out; it breaks exam rules and is usually out of date.</span></div>
<div class="kv"><span class="k">Evidence</span><span class="v">Something others can verify: a repo, a pipeline, a lab bill, a real incident story.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A certificate is one line of evidence, not the heaviest; internship interviews dig into what you did yourself.</li>
<li>AZ-900 (entry) and AZ-104 (intermediate, administrator) are the two current exam codes per the pages read in December 2026; AZ-400 has a retirement date of 1 February 2027, so it is not a target.</li>
<li>Always check the study guide and the "as of" date before studying and before booking; write the dates in your notes.</li>
<li>Measure with the coverage table instead of guessing: in the sample, the missing areas are Boards, Pipelines and IaC (because the progress data is assumed); for yours, run <code>02-bang-phu.mjs</code> to find out.</li>
<li>Suggested path: labs for chapters 1–10 → AZ-900 if you want a milestone → interview with the repo + stories → choose an exam after you know what the OJT project uses.</li>
<li>Never use leaked questions, never type your password into an odd "voucher"; everything about exams starts from <code>learn.microsoft.com</code> pages.</li>
</ul>

<p>The official page for each exam code, the retired-exams page and the free-allowance page:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AZ-900 — Azure Fundamentals</span><span class="lc-sub">Certification page and study guide: read the "as of" date and the list of areas.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AZ-104 — Azure Administrator</span><span class="lc-sub">Current syllabus, study resources and renewal information.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/devops-engineer/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AZ-400 — DevOps Engineer Expert</span><span class="lc-sub">Read the retirement notice and the replacement before you plan.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/support/retired-certification-exams" target="_blank" rel="noopener">
  <span class="lc-ico">🗓</span>
  <span class="lc-body"><span class="lc-title">Retired certification exams</span><span class="lc-sub">Exam codes that have retired or will retire, with dates.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Azure free services</span><span class="lc-sub">Current free allowances for study labs; read before creating resources.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.1 · Chứng chỉ Azure</span>
<h2>Ba chứng chỉ Azure: thi cái nào, khi nào — và cái nào chỉ nên nhìn từ xa</h2>
<p class="lead">Bạn sắp nộp đơn Intern DevOps và ai cũng bảo "thi AZ-900, AZ-104, AZ-400 đi". Bài này trả lời thẳng: mỗi kỳ thi kiểm điều gì, cách mở trang Microsoft để biết đề cương HÔM NAY (đề cương đổi, một mã thi còn có ngày nghỉ), và với mục tiêu của bạn thì nên thi gì, khi nào, hay chưa nên thi.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-11-1-chung-chi/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-11-1-chung-chi/</code> rồi gõ.</p></div>

<h3>"Có đáng không?" — hỏi đúng câu trước đã</h3>
<p>Liên tưởng đời thường: chứng chỉ giống <strong>giấy chứng nhận đã qua bài thi lý thuyết lái xe</strong>. Nó cho người khác biết bạn đã học luật. Nhưng khi thuê bạn chở hàng, người ta vẫn hỏi "bạn từng lái đường đèo chưa?". Phỏng vấn thực tập cũng vậy: tờ giấy giúp bạn <em>lọt vòng đọc hồ sơ</em> ở một số nơi, còn phỏng vấn viên kiểm bằng câu hỏi "bạn đã tự làm chưa, làm hỏng chỗ nào?". Mình không có số liệu nào về tỉ lệ nhà tuyển dụng ở Việt Nam coi trọng chứng chỉ, nên sẽ không bịa; bạn tự kiểm bằng cách đọc 5–10 tin tuyển dụng thật (cách làm ở bài <a href="/courses/interview-prep/learn?lessonSlug=pv-0-2-ban-do-ky-nang">0.2 của khoá Interview Prep</a>).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-0-2-ban-do-ky-nang">Interview Prep 0.2 — Đối chiếu kỹ năng với tin tuyển dụng</a>: lập ma trận "tin tuyển dụng đòi gì ↔ mình có bằng chứng gì". Bài này dùng đúng cách đó cho riêng chứng chỉ: chứng chỉ chỉ là MỘT dòng bằng chứng, và thường không phải dòng nặng nhất. Còn bản đồ AWS ↔ Azure ở mức "dịch vụ nào tương ứng" đã có ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-6-ban-do-cloud">Cloud AWS 0.6</a>.</p></div>
<p>Ba thứ cần cân khi quyết định thi (không có đáp án chung, chỉ có đáp án cho từng người):</p>
<ul>
<li><strong>Tiền:</strong> lệ phí thi và tài liệu. Giá đổi theo quốc gia và theo thời gian, nên bài này không chép số; đọc trên trang chứng chỉ của từng mã thi. Hỏi luôn xem trường hoặc công ty thực tập có hỗ trợ lệ phí không (nơi có, nơi không — mình không biết nơi bạn).</li>
<li><strong>Thời gian:</strong> mỗi giờ ôn thi là một giờ không làm lab hay dự án. Học sinh viên có hạn: kỳ học, đồ án nhóm SWP391, rồi OJT.</li>
<li><strong>Điều bạn nhận lại:</strong> (1) một khung hệ thống hoá kiến thức, (2) một tín hiệu cho người đọc hồ sơ, (3) ngôn ngữ chung với đồng nghiệp ở dự án Azure. Điều thứ ba có được cả khi không thi.</li>
</ul>

<h3>Mỗi kỳ thi kiểm gì</h3>
<p>Dưới đây là điều trang chứng chỉ của Microsoft ghi khi mình đọc để soạn <a href="/courses/azure-devops/learn?lessonSlug=azd-0-8-bat-dau-tai-day">bài mở đầu 0.8</a> (đầu tháng 12/2026). Các con số "tính từ ngày" là ngày ghi trên study guide (bản hướng dẫn đề cương) lúc đó; đến lúc bạn đọc có thể đã đổi — phần sau dạy cách kiểm.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">AZ-900</span><span class="lz-t">Azure Fundamentals (nền tảng)</span><span class="lz-d">Mức nhập môn (Beginner). Mảng lớn: khái niệm cloud, kiến trúc và dịch vụ, quản trị. Đề cương tính từ 20/07/2026.</span></div>
<div class="lz-step"><span class="lz-k">AZ-104</span><span class="lz-t">Azure Administrator (quản trị viên)</span><span class="lz-d">Mức trung cấp (Intermediate). Mảng lớn: danh tính, lưu trữ, tính toán, mạng, giám sát. Đề cương tính từ 17/04/2026.</span></div>
<div class="lz-step"><span class="lz-k">AZ-400</span><span class="lz-t">DevOps Engineer Expert (chuyên gia)</span><span class="lz-d">Trang Microsoft ghi mã thi nghỉ ngày 01/02/2027. Trang dẫn sang một bài giới thiệu chứng chỉ thay thế mà mình không mở được, nên bài này không nêu mã hay nội dung của nó.</span></div>
</div>
<p>Đọc ba hộp trên bằng con mắt của Cường (Node.js, đã học Cloud AWS):</p>
<table>
<thead><tr><th>Kỳ thi</th><th>Khoá này phủ ở đâu</th><th>Phần khoá này KHÔNG dạy sâu (đọc study guide)</th></tr></thead>
<tbody>
<tr><td>AZ-900</td><td>Chương 1 (phân cấp, chi phí, quản trị), phần giới thiệu từng dịch vụ ở chương 2–7. Vì đã học AWS, các khái niệm chung (vùng, mô hình trả tiền theo dùng) bạn đã có.</td><td>Những khái niệm "thuần Microsoft" như cam kết dịch vụ (SLA), tuân thủ, các gói hỗ trợ: khoá này chỉ chạm một phần. Kỳ thi này chủ yếu kiểm hiểu khái niệm, không đòi thao tác thật trên cổng quản trị; dạng câu hỏi cụ thể xem trên trang thi, đừng đoán.</td></tr>
<tr><td>AZ-104</td><td>Chương 2 (danh tính, RBAC), 3 (mạng), 4 (VM, App Service), 6 (lưu trữ), 7 (giám sát, sao lưu).</td><td>Khoá này đi theo góc của người triển khai ứng dụng (dòng lệnh <code>az</code>, Bicep). Mảng quản trị diện rộng (nhiều subscription, VM chuyên sâu…) không phải trọng tâm. AZ-104 có đụng PowerShell và các công cụ khác (như CLI, mẫu ARM/Bicep ở mức quản trị). Khoá này dạy <code>az</code> và Bicep, không dạy PowerShell, nên đó là phần bạn tự học thêm theo study guide.</td></tr>
<tr><td>AZ-204</td><td>Azure Developer Associate (lập trình viên Azure) — <strong>đã nghỉ từ 31/07/2026</strong> (<a href="https://learn.microsoft.com/en-us/credentials/support/retired-certification-exams" target="_blank" rel="noopener">trang mã thi đã nghỉ của Microsoft</a>, đọc 22/12/2026): không thi và không gia hạn được nữa. Tài liệu cũ vẫn khuyên sinh viên Node.js thi mã này; bỏ qua. Chứng chỉ lập trình viên mới hơn của Microsoft là Azure AI Cloud Developer Associate (mã AI-200). Chương 2, 4, 6 của khoá vẫn có ích cho công việc thật.</td><td>AI-200 nghiêng về AI, khoá này không dạy. Đọc study guide của nó trước khi quyết định.</td></tr>
<tr><td>AZ-400</td><td>Chương 8 (Boards, Repos), 9 (Pipelines), 10 (Bicep/Terraform) là nền DevOps trên Azure.</td><td>Mã thi sắp nghỉ: đừng lên kế hoạch dựa vào nó. Học các chương trên vì tay nghề, không vì mã thi.</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Quan hệ bậc — điều kiện tiên quyết (mình chưa kiểm):</strong> chứng chỉ Expert như AZ-400, và chứng chỉ thay thế của nó, thường đòi bạn đã có một chứng chỉ Associate (như AZ-104). Mình chưa đọc điều kiện này trên trang nên không khẳng định: bạn phải mở trang chứng chỉ, tìm mục điều kiện tiên quyết rồi ghi vào ghi chú. AZ-204, lựa chọn cũ cho người làm Node, đã nghỉ; đừng lên kế hoạch thi nó.</p></div>
<p>Một điều quan trọng về bản chất: <strong>đây là thi theo vai trò</strong>, không phải thi theo công cụ. AZ-104 viết cho "quản trị viên Azure" nên hỏi cả chuyện quản trị mà một intern DevOps ít khi chạm tuần đầu; còn một intern DevOps ở dự án khách hàng thường cần đọc pipeline và xin quyền đúng chỗ. Hai danh sách giao nhau nhiều, nhưng không trùng.</p>

<h3>Bạn đang ở đâu: bảng phủ của khoá và tiến độ của bạn</h3>
<p>Thay vì đoán "mình đã sẵn sàng AZ-104 chưa", hãy đo. Chương trình dưới đây (chạy thật trên dữ liệu ví dụ, Node 22+) đọc một tệp liệt kê "mảng lớn ↔ bài trong khoá" và một tệp liệt kê bài bạn <em>đã tự làm lab</em>, rồi đếm. Lưu ý trung thực: bảng mảng↔bài do bài này tự lập để đối chiếu, <strong>không có trọng số và không phải đề cương thi</strong>; tệp tiến độ là dữ liệu ví dụ để chạy thử, bạn sửa thành của mình.</p>
<pre><code class="language-json">  "AZ-900": [
    { "mang": "Cloud concepts (khái niệm cloud)", "baiTrongKhoa": ["azd-1-1-neu-da-hoc-aws", "azd-1-4-chi-phi"] },
    { "mang": "Architecture and services (kiến trúc và dịch vụ)", "baiTrongKhoa": ["azd-1-2-phan-cap", "azd-3-1-vnet", "azd-4-1-vm", "azd-4-3-app-service", "azd-6-1-storage", "azd-2-1-entra"] },
    { "mang": "Management (quản trị)", "baiTrongKhoa": ["azd-1-3-arm", "azd-1-5-quan-tri", "azd-7-1-monitor"] }
  ],
  "AZ-104": [</code></pre>
<p>Chạy:</p>
<pre><code class="language-bash">node chay/azd-11-1-chung-chi/02-bang-phu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải đề thi thật) — bảng đối chiếu do bài 11.1 tự lập, không có trọng số

## AZ-900
- Cloud concepts (khái niệm cloud): 2/2  đủ
- Architecture and services (kiến trúc và dịch vụ): 5/6  còn thiếu: azd-4-1-vm
- Management (quản trị): 1/3  còn thiếu: azd-1-3-arm, azd-1-5-quan-tri

## AZ-104
- Identity (danh tính): 2/3  còn thiếu: azd-2-3-managed-identity
- Storage (lưu trữ): 1/2  còn thiếu: azd-6-2-du-phong-files
- Compute (tính toán): 1/3  còn thiếu: azd-4-1-vm, azd-4-2-vmss
- Networking (mạng): 1/4  còn thiếu: azd-3-2-private, azd-3-3-ra-ngoai, azd-3-4-dns-bastion-vpn
- Monitoring (giám sát): 1/3  còn thiếu: azd-7-3-canh-bao, azd-7-4-backup-dr

## NEN-DEVOPS (nền của khoá, không phải đề cương một kỳ thi)
- Boards và Repos: 0/3  còn thiếu: azd-8-1-boards, azd-8-2-repos, azd-8-3-quy-trinh
- Pipelines: 0/3  còn thiếu: azd-9-2-yaml, azd-9-4-service-connection, azd-9-5-environment
- Hạ tầng bằng code: 0/3  còn thiếu: azd-10-1-bicep, azd-10-2-terraform-azurerm, azd-10-3-pipeline-iac

Tổng lượt bài đã làm lab / tổng lượt bài (bài xuất hiện ở hai mảng được đếm hai lần): 14/35
Mảng chưa có bài nào làm lab: NEN-DEVOPS / Boards và Repos | NEN-DEVOPS / Pipelines | NEN-DEVOPS / Hạ tầng bằng code</div>
<p><strong>Ba từ lạ trong output:</strong> "lượt bài" là số cặp (mảng, bài) được đếm. Một bài như <code>azd-4-1-vm</code> nằm ở cả AZ-900 và AZ-104 nên được đếm hai lần, vì vậy tổng 14/35 là số lượt, không phải số bài khác nhau. "Đếm hai lần" chỉ là cách tính, không phải bạn học trùng. NEN-DEVOPS là mảng nền của chính khoá này (Boards, Repos, Pipelines, IaC); nó không thuộc kỳ thi nào, nên bảng đặt riêng để bạn thấy phần mà kỳ thi không đo.</p>
<p>Cách đọc: mảng nào "còn thiếu" thì mở bài đó và làm lại phần lab. Dòng cuối nhắc mảng chưa có bài nào làm lab — trong ví dụ là cả ba mảng nền DevOps, tức người dùng giả định này chưa đụng tới Boards, Pipelines hay IaC. Nếu bạn là người đó, thi AZ-104 lúc này là vòng đường: phần thiếu nặng nhất nằm ngoài kỳ thi, và đó chính là thứ intern DevOps bị hỏi.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi "đã đọc bài" là "đã sẵn sàng".</strong> Đề thi và phỏng vấn đều hỏi tình huống ("pipeline báo lỗi thiếu quyền thì kiểm gì trước?"), thứ chỉ có sau khi tự làm và tự gặp lỗi. Cách tránh: chỉ ghi vào tệp tiến độ bài nào bạn đã làm lab tới "Đạt khi" và đã dọn tài nguyên.</p></div>

<h3>Kiểm đề cương mới nhất trên trang Microsoft</h3>
<p>Có năm việc kiểm đề cương và một việc ghi điều kiện thi, tổng sáu bước. Đề cương không đứng yên. Hai ví dụ ngay trong bảng ở trên: AZ-900 và AZ-104 có hai ngày cập nhật <em>khác nhau</em> (20/07/2026 và 17/04/2026), tức mỗi mã thi có nhịp đổi riêng; còn AZ-400 thì có hẳn ngày nghỉ. Ví dụ đời thật khác: năm 2023 Microsoft đổi tên Azure Active Directory thành Microsoft Entra ID, nên một cuốn sách hay video ôn thi cũ gọi nó bằng tên cũ — đọc xong bạn gặp tên mới ở cổng quản trị mà không hiểu vì sao lệch. Liên tưởng: tài liệu ôn thi cũ giống <strong>bản đồ giấy cũ</strong>; đường cái vẫn đúng, nhưng vài ngã rẽ đã đổi biển.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở trang chứng chỉ</span><span class="lz-d">Từ trang chính thức của mã thi (link ở cuối bài). Đọc đầu trang: có thông báo nghỉ hay thay thế không, và có điều kiện tiên quyết (chứng chỉ phải có trước) không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Mở study guide</span><span class="lz-d">Tìm dòng "skills measured as of" (tính từ ngày…) và danh sách mảng; trang thường ghi tỉ lệ từng mảng — đọc ở đó, đừng chép từ bài viết khác.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghi lại ngày</span><span class="lz-d">Một dòng vào ghi chú của bạn: ngày bạn xem + ngày "as of".</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm trang đã nghỉ</span><span class="lz-d">Trang "Retired certification exams" liệt kê mã thi nghỉ và ngày nghỉ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm lại trước khi đặt lịch</span><span class="lz-d">Ngày "as of" khác dòng cũ ⇒ đề cương đã đổi: đọc phần khác biệt rồi mới đặt lịch.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Ghi điều kiện thi</span><span class="lz-d">Ghi lại: lệ phí, điểm đạt, thời hạn hiệu lực, cách gia hạn, nơi thi (trung tâm hay giám sát từ xa). Bài này cố ý không chép các số đó vì chúng đổi theo nước và theo thời gian.</span></div>
</div>
<p>Hai thứ nên biết trước khi tốn tiền: Microsoft Learn có lộ trình học miễn phí cho từng mã thi, và trang chứng chỉ thường chỉ tới bài thi thử chính thức (practice assessment). Cứ học và thử bằng hai thứ đó trước, rồi mới quyết định trả lệ phí.</p>
<p>Ghi chú nên có dạng này (đây là nội dung gõ vào một tệp văn bản của bạn; ba dòng đầu điền theo điều mình đọc ngày 08/12/2026 ở bài 0.8, bạn thay bằng ngày của bạn):</p>
<pre><code class="language-text"># ghi-chu-de-cuong.md — mỗi lần mở trang chứng chỉ, thêm MỘT dòng
# mã   | ngày bạn xem | ngày ghi cạnh "Skills measured" | có thông báo nghỉ/thay thế?
AZ-900 | 2026-12-08   | 2026-07-20 (as of)              | không thấy
AZ-104 | 2026-12-08   | 2026-04-17 (as of)              | không thấy
AZ-400 | 2026-12-08   | —                               | CÓ: nghỉ 2027-02-01; trang dẫn tới bài về chứng chỉ thay thế
# Dòng của bạn: ngày xem hôm nay, và ngày cạnh "Skills measured". Khác dòng cũ ⇒ đề cương đã đổi: đọc lại phần khác biệt.
# Ghi thêm cho mỗi mã: điều kiện tiên quyết | lệ phí | điểm đạt | hiệu lực &amp; gia hạn | nơi thi (trung tâm / từ xa)</code></pre>
<p>Việc "kiểm ngày" nghe thừa, nhưng tính ra lại rất cụ thể. Ví dụ: hôm nay là 10/12/2026 và AZ-400 nghỉ ngày 01/02/2027. Chương trình nhỏ sau tính ngày còn lại và thử xếp ba kỳ thi nối tiếp, <strong>với số giờ ôn giả định do bài này tự đặt</strong> (không phải số của Microsoft — bạn sửa trong <code>gia-dinh.json</code> bằng ước lượng của chính mình). Đây là phép tính ước lượng, kết quả phụ thuộc hoàn toàn vào giả định.</p>
<pre><code class="language-javascript">// Phép tính ước lượng (back-of-the-envelope): ngày hôm nay + giờ học mỗi tuần + giờ ôn GIẢ ĐỊNH ⇒ ngày xong dự kiến, so với hai mốc.
// Dùng: node 03-lich.mjs &lt;hôm nay YYYY-MM-DD&gt; &lt;giờ học mỗi tuần&gt;
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.join(here, 'gia-dinh.json'), 'utf8'));
const homNay = process.argv[2] ?? '2026-12-10';
const gioTuan = Number(process.argv[3] ?? 6);
const ngay = (s) =&gt; { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const chuoi = (ms) =&gt; new Date(ms).toISOString().slice(0, 10);
const MOT_NGAY = 86400000;
console.log(&#96;Hôm nay (tham số): &#36;{homNay} · giờ học mỗi tuần (tham số): &#36;{gioTuan} · số giờ ôn: GIẢ ĐỊNH, không phải số của Microsoft&#96;);
const nghi = ngay(cfg.ngayAZ400NghiTheoMicrosoft), nop = ngay(cfg.ngayNopDonViDu);
console.log(&#96;Còn &#36;{Math.round((nghi - ngay(homNay)) / MOT_NGAY)} ngày tới &#36;{cfg.ngayAZ400NghiTheoMicrosoft} (ngày Microsoft ghi AZ-400 nghỉ) · còn &#36;{Math.round((nop - ngay(homNay)) / MOT_NGAY)} ngày tới &#36;{cfg.ngayNopDonViDu} (ngày nộp đơn VÍ DỤ)&#96;);
let bat = ngay(homNay);
for (const k of cfg.ky_thi) {
  const tuan = Math.ceil(k.gioOnGiaDinh / gioTuan);
  const xong = bat + tuan * 7 * MOT_NGAY;
  const ghi = [];
  ghi.push(xong &lt;= nop ? 'kịp ngày nộp đơn ví dụ' : 'TRỄ so với ngày nộp đơn ví dụ');
  if (k.ma === 'AZ-400') ghi.push(xong &lt;= nghi ? 'kịp trước ngày nghỉ' : 'KHÔNG kịp trước ngày nghỉ');
  console.log(&#96;&#36;{k.ma}: &#36;{k.gioOnGiaDinh} giờ giả định ⇒ &#36;{tuan} tuần ⇒ xong dự kiến &#36;{chuoi(xong)} (học nối tiếp sau kỳ trước) — &#36;{ghi.join('; ')}&#96;);
  bat = xong;
}</code></pre>
<pre><code class="language-bash">node chay/azd-11-1-chung-chi/03-lich.mjs 2026-12-10 6</code></pre>
<div class="out">Hôm nay (tham số): 2026-12-10 · giờ học mỗi tuần (tham số): 6 · số giờ ôn: GIẢ ĐỊNH, không phải số của Microsoft
Còn 53 ngày tới 2027-02-01 (ngày Microsoft ghi AZ-400 nghỉ) · còn 81 ngày tới 2027-03-01 (ngày nộp đơn VÍ DỤ)
AZ-900: 25 giờ giả định ⇒ 5 tuần ⇒ xong dự kiến 2027-01-14 (học nối tiếp sau kỳ trước) — kịp ngày nộp đơn ví dụ
AZ-104: 90 giờ giả định ⇒ 15 tuần ⇒ xong dự kiến 2027-04-29 (học nối tiếp sau kỳ trước) — TRỄ so với ngày nộp đơn ví dụ
AZ-400: 110 giờ giả định ⇒ 19 tuần ⇒ xong dự kiến 2027-09-09 (học nối tiếp sau kỳ trước) — TRỄ so với ngày nộp đơn ví dụ; KHÔNG kịp trước ngày nghỉ</div>
<p>Đọc kết quả: với 6 giờ mỗi tuần và các giả định trên, kể cả AZ-400 thi riêng một mình cũng không kịp 53 ngày; xếp sau hai kỳ kia thì còn xa hơn. Kết luận không phụ thuộc vào con số chính xác: <strong>bạn không thể coi mã thi sắp nghỉ là đích</strong>. Muốn thử với số giờ khác, đổi tham số cuối dòng lệnh hoặc sửa tệp giả định.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ôn bằng "đề lộ" (dump) và video cũ.</strong> Hai rủi ro: đề cương đã đổi nên bạn học lệch; và việc chép đề thật vi phạm quy định thi của Microsoft (đọc mục chính sách thi trên trang đăng ký). Cách tránh: dùng study guide, các lộ trình học và bài thi thử mà chính trang chứng chỉ chỉ ra, rồi bù bằng lab của khoá này.</p></div>

<h3>Chạy thử từng bước</h3>
<p>Cả bốn bước làm trên máy bạn. Để khỏi nhầm với "Bước 1–4" ở đây, ba lệnh trong khối lab của Bước 4 gọi là <strong>Lệnh A, B, C</strong>. Ba bước đầu không tốn tiền. Bước 4 cũng gần như không tốn: một nhóm tài nguyên rỗng không tính phí, nhưng bạn vẫn phải dọn (Lệnh C) và đặt cảnh báo ngân sách như ở bài 0.1, vì nếu sau này bạn thêm tài nguyên vào nhóm thì lúc đó mới tính tiền.</p>
<p><strong>Bước 1 — thấy lệnh thật của Azure CLI (không cần đăng nhập).</strong> Máy soạn chạy bản 2.93.0; máy bạn có thể khác. Các lệnh nhóm tài nguyên dưới đây là những lệnh bạn dùng đi dùng lại khi ôn AZ-104 và ở mọi bài lab:</p>
<pre><code class="language-bash">az version
az group create --help
az group delete --help
az group list --help</code></pre>
<p>Kết quả dưới đây đã lọc bằng <code>grep</code> còn vài dòng chính:</p>
<div class="out">== az version (trích)
  "azure-cli": "2.93.0",
== az group create: cờ chính
    --location -l                 [Required] : Location. Values from: &#96;az account list-locations&#96;.
    --name --resource-group -g -n [Required] : Name of the new resource group.
    --tags                                   : Space-separated tags: key[=value] [key[=value] ...].
    --subscription                           : Name or ID of subscription. You can configure the
== az group delete: cờ chính
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.
== az group list: cờ chính
    --tag              : A single tag in 'key[=value]' format. Use '' to clear existing tags.
    --output -o        : Output format.  Allowed values: json, jsonc, none, table, tsv, yaml, yamlc.
    --query            : JMESPath query string. See http://jmespath.org/ for more information and</div>
<p><strong>Bước 2</strong> — chạy hai chương trình ở trên, rồi sửa <code>tien-do.json</code> thành tiến độ thật của bạn. <strong>Bước 3</strong> — mở ba trang chứng chỉ và tạo ghi chú đề cương như mẫu. <strong>Bước 4</strong> — lab thật trên tài khoản Azure của bạn (đã dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>, có ngân sách và cảnh báo trước):</p>
<pre><code class="language-bash"># Lab ôn chứng chỉ: MỘT resource group riêng, có thẻ (tag), xoá bằng MỘT lệnh.
# Lệnh A — tạo (chọn vùng gần bạn bằng: az account list-locations --output table)
az group create --name rg-ontap-chungchi --location southeastasia --tags owner=cuong env=lab purpose=on-chung-chi

# Lệnh B — liệt kê mọi nhóm tài nguyên đang mang thẻ env=lab (để biết mình còn bỏ quên gì)
az group list --tag env=lab --query "[].{ten:name, vung:location}" --output table

# Lệnh C — DỌN: chạy SAU khi làm xong, xoá cả nhóm cùng mọi thứ bên trong
az group delete --name rg-ontap-chungchi --yes --no-wait</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập tài khoản Azure nào) — trên máy bạn, cần thấy:</strong> sau Lệnh A, lệnh tạo trả về một khối JSON mô tả nhóm tài nguyên, trong đó có tên <code>rg-ontap-chungchi</code>, vùng bạn chọn và ba thẻ vừa đặt (<code>provisioningState</code> là <code>Succeeded</code>). Lệnh B in một bảng có đúng nhóm này (và mọi nhóm khác mang thẻ <code>env=lab</code>). Sau Lệnh C, chạy lại Lệnh B một lúc sau thì nhóm biến mất (việc xoá chạy nền nên có thể thấy nó ở trạng thái đang xoá một lúc). <strong>Đạt khi:</strong> Lệnh B chạy sau khi dọn (sau Lệnh C) không còn nhóm <code>rg-ontap-chungchi</code>.</p></div>

<h3>Có đáng với sinh viên không: bằng chứng nặng hay nhẹ</h3>
<p>Dưới đây là cách mình xếp "độ nặng" của các loại bằng chứng khi bạn ngồi trước phỏng vấn viên. Đây là <strong>nhận định của mình</strong>, không phải số liệu: nó dựa trên việc phỏng vấn thực tập thường đi vào chi tiết ("ở bước này em làm gì, lỗi gì xảy ra?").</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Nặng nhất</span><span class="lz-v">Đã làm trong dự án thật hoặc OJT: có người xác nhận, có sự cố bạn xử lý (ví dụ cuongthai.com: sự cố 18/08/2026 "build xanh nhưng API chết 502 khoảng bảy phút", bạn kể được nguyên nhân và chốt kiểm thêm).</span></div>
<div class="lz-layer"><span class="lz-k">Nặng</span><span class="lz-v">Repo công khai chạy được: pipeline YAML, Bicep dựng lại LabFlow, sơ đồ kiến trúc, hoá đơn lab (bài 11.3). Người đọc mở ra là kiểm được.</span></div>
<div class="lz-layer"><span class="lz-k">Vừa</span><span class="lz-v">Chứng chỉ có mã kiểm chứng: cho thấy bạn đã qua một bài kiểm chuẩn, không cho thấy bạn đã vận hành.</span></div>
<div class="lz-layer"><span class="lz-k">Nhẹ</span><span class="lz-v">"Đã xem khoá video", "đã đọc tài liệu": không ai kiểm được, phỏng vấn đào vào là lộ.</span></div>
</div>
<p>Với cuongthai.com (một VPS + Compose + <code>deploy-nha.sh</code>), điều này có nghĩa cụ thể: bạn <em>đã</em> vận hành một web thật với sự cố thật, nhưng chưa có tên Azure nào trong đó. Chứng chỉ không làm cuongthai.com chạy Azure; điều làm được là <strong>Bicep dựng LabFlow lên Azure và pipeline có duyệt</strong> (chương 9–10, dự án cuối khoá). Và nếu dự án thực tập bạn nộp đơn <em>không dùng Azure</em> (khách hàng dùng AWS hoặc Jenkins), thì AZ-104 là đường vòng — hãy đọc tin tuyển dụng trước khi bỏ giờ.</p>
<p>Khuyến nghị cụ thể cho Cường (là ý kiến của mình, bạn được cãi):</p>
<table>
<thead><tr><th>Tình huống của bạn</th><th>Nên làm</th></tr></thead>
<tbody>
<tr><td>Sắp nộp đơn Intern DevOps, chưa biết dự án nào</td><td>Làm xong lab chương 1–10 trước, giữ repo công khai. AZ-900 là lựa chọn nhẹ nhất nếu bạn thích một mốc ép lịch; chưa cần AZ-104.</td></tr>
<tr><td>Đã nhận OJT và dự án dùng Azure</td><td>Hỏi mentor xem công ty có hỗ trợ thi không; lúc đó AZ-104 hợp lý vì bạn vừa làm vừa có chỗ áp ngay.</td></tr>
<tr><td>Dự án dùng AWS, GCP hoặc Jenkins/GitLab</td><td>Đừng thi mã Azure vì "tên thuật ngữ trên CV". Dùng thời gian cho đúng công cụ của dự án; phần Azure của khoá vẫn có ích như một bản so sánh thứ hai.</td></tr>
<tr><td>Ai cũng bảo thi AZ-400</td><td>Mở trang chứng chỉ ngay hôm nay. Mã thi nghỉ 01/02/2027 theo trang; theo dõi chứng chỉ thay thế và quyết định khi bạn đọc được đề cương của nó.</td></tr>
</tbody></table>
<p>AWS cũng có thang chứng chỉ tương tự (nhập môn → associate → professional); tên và mã thay đổi theo thời gian, nên kiểm trang chứng chỉ của AWS thay vì tin bảng nào trong bài. Phần cloud đa nền tảng ở mức kiến trúc sẽ học kỹ ở khoá <a href="/courses/cloud-architecture">Cloud Architecture</a> (đang soạn).</p>

<h3>Lộ trình theo mục tiêu Intern DevOps</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Học và làm lab chương 1–10, dọn sau mỗi lab</div><div class="lz-nsub">Mốc dự án LabFlow từ 0 đến 10. Bạn có một repo, một pipeline, một bộ Bicep và một hoá đơn lab nhỏ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chạy bảng phủ, đọc study guide AZ-900</div><div class="lz-nsub">Nếu mảng còn thiếu ít, thi AZ-900 như một mốc. Nếu không thấy giá trị, bỏ qua mà không áy náy.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nộp đơn và phỏng vấn bằng repo + câu chuyện</div><div class="lz-nsub">Ba câu chuyện: một sự cố của cuongthai.com, một lần cắt chi phí lab, một lần quay lui pipeline.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">OJT: nhìn dự án dùng gì</div><div class="lz-nsub">Hỏi mentor: khách dùng Azure DevOps, GitHub hay Jenkins? Có hỗ trợ thi không?</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Dự án dùng Azure ⇒ AZ-104 (AZ-204 đã nghỉ; chỉ xem AI-200 nếu dự án có làm AI); chứng chỉ DevOps thì theo bản thay thế</div><div class="lz-nsub">Lúc đó mới chọn mã thi, sau khi đọc lại đề cương hiện hành. Đọc trang chứng chỉ xem có điều kiện tiên quyết không: Expert thường đòi một Associate trước (chưa kiểm, bạn tự kiểm trên trang).</div></div></div>
</div>
<p>Lộ trình công khai của nghề DevOps trên web nằm ở <a href="/roadmap/devops">roadmap DevOps</a>; khoá này là nhánh Azure của nó. Với bạn học nhóm (đồ án SWP391 chẳng hạn), có một mẹo: cả nhóm chung một bảng phủ, mỗi người nhận một mảng, ôn xong trình bày 10 phút cho nhóm. Dạy lại người khác là cách kiểm kiến thức rẻ nhất.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Với dự án khách hàng, <strong>chứng chỉ thường là tiêu chí phụ</strong> so với kinh nghiệm dự án. Có nơi xếp chứng chỉ vào hồ sơ năng lực của đội khi báo giá cho khách, có nơi không quan tâm; mình không biết chính sách của công ty bạn nên hãy hỏi mentor hoặc bộ phận đào tạo.</li>
<li>Tuần đầu của intern DevOps thường là: nhận tài khoản trong tổ chức Azure DevOps của khách, quyền Reader hoặc Contributor trên một resource group, đọc pipeline YAML và wiki. Không ai hỏi bạn "có bằng không" lúc đó; họ hỏi bạn đọc được log pipeline và biết xin quyền đúng người.</li>
<li>Quyền gán cho nhóm (group) chứ không gán cho từng người; mọi tài nguyên có thẻ chủ sở hữu, môi trường, mã chi phí; ngân sách và cảnh báo theo subscription. Khi ôn AZ-104, các thứ này hiện ra thành câu hỏi; ở công ty, chúng là việc hằng ngày — ôn bằng lab của khoá thì hai bên nối nhau.</li>
<li>Nếu công ty hỗ trợ lệ phí thi, thường có điều kiện đi kèm (thi trong thời hạn, báo kết quả). Hỏi rõ bằng văn bản trước khi đăng ký.</li>
</ul>

<h3>Góc kẻ xấu: chứng chỉ cũng là mồi</h3>
<p>Tình huống giả định (không phải một vụ có thật): bạn nhận tin nhắn "Microsoft tặng voucher thi AZ-900 miễn phí cho sinh viên, đăng nhập tại đây để nhận". Liên kết dẫn tới trang giống trang đăng nhập Microsoft. Nếu bạn nhập mật khẩu, kẻ xấu có tài khoản Microsoft của bạn — nơi chứa cả tổ chức Azure DevOps và subscription lab, tức là cả hoá đơn của bạn. Cách phòng: chỉ đăng ký thi và nhận ưu đãi từ trang <code>learn.microsoft.com</code> mà bạn tự gõ hoặc từ hồ sơ chứng chỉ của mình; bật xác thực nhiều lớp (MFA) cho tài khoản; không nhập mã MFA cho bất kỳ ai gọi điện hay nhắn tin. Danh tính là chỗ kẻ xấu rất hay nhắm tới; ca Microsoft bị tấn công qua danh tính đã nói ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">bài 2.4</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) Em đã có hoặc định thi chứng chỉ Azure nào chưa? Vì sao?</strong> Mẫu: "Em chưa thi. Em đã làm lab theo khoá, có repo Bicep và pipeline; em đọc study guide AZ-900 và thấy phần em còn thiếu là X, nên em định thi khi dự án thực tập xác nhận dùng Azure." <em>Đào sâu:</em> em kiểm đề cương mới nhất ở đâu, ngày nào? — trang Microsoft, ngày "as of" ghi vào ghi chú. <em>Lỗi hay gặp:</em> đưa danh sách chứng chỉ định thi mà không nói đã làm gì, hoặc nói "đề thi dễ lắm".</li>
<li><strong>(Fresher) AZ-900 và AZ-104 khác nhau thế nào về loại kiến thức?</strong> Mẫu: AZ-900 ở mức nhập môn về khái niệm cloud, dịch vụ và quản trị; AZ-104 ở mức trung cấp cho người quản trị: danh tính, lưu trữ, tính toán, mạng, giám sát. Đều thi theo vai trò. <em>Đào sâu:</em> em ôn mảng danh tính bằng cách nào ngoài đọc? — tự gán role cho một nhóm ở một resource group và quan sát kế thừa (bài 2.2). <em>Lỗi hay gặp:</em> nói AZ-104 là "lập trình trên Azure".</li>
<li><strong>(1–2 năm) Khách yêu cầu đội có người đạt chứng chỉ Azure; bạn lập kế hoạch cho ba người thế nào?</strong> Mẫu: hỏi đúng mã thi khách muốn và ngày hiệu lực; kiểm đề cương hiện hành và ngày nghỉ; xem ai đã có nền; chia mảng theo bảng phủ; đặt mốc lab chung; thi theo đợt, ai chưa sẵn sàng thì dời; hỏi công ty về lệ phí. <em>Đào sâu:</em> nếu mã thi khách yêu cầu sắp nghỉ thì sao? — báo khách sớm, xin mã thay thế bằng văn bản. <em>Lỗi hay gặp:</em> hứa ngày có chứng chỉ mà chưa đọc ngày nghỉ của mã thi.</li>
<li><strong>(3+ năm) Hai ứng viên: một người nhiều chứng chỉ, một người có repo Bicep và pipeline chạy được. Bạn kiểm họ thế nào?</strong> Mẫu: với người có chứng chỉ, hỏi một tình huống vận hành ("pipeline mất quyền sau khi xoay bí mật thì kiểm gì?") để thấy họ vận hành hay thuộc bài; với người có repo, đọc commit, xem họ xử lý lỗi và dọn tài nguyên ra sao. Không chấm theo một thứ. <em>Đào sâu:</em> điều gì làm bạn tin repo là của họ? — hỏi họ giải thích một quyết định và một lỗi họ đã gặp. <em>Lỗi hay gặp:</em> coi chứng chỉ thay cho kỹ năng thực hành, hoặc ngược lại coi thường chứng chỉ.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Mở ba trang chứng chỉ (link ở cuối bài). Với mỗi mã thi, tìm study guide và ghi vào <code>ghi-chu-de-cuong.md</code> một dòng: ngày bạn xem, ngày "as of", có thông báo nghỉ/thay thế không, và có điều kiện tiên quyết không. Ghi thêm lệ phí, điểm đạt, hiệu lực, cách gia hạn, nơi thi. Mở thêm trang "Retired certification exams" và tìm dòng AZ-400.</li>
<li>Chạy <code>node chay/azd-11-1-chung-chi/02-bang-phu.mjs</code> (bạn tạo <code>chu-de.json</code> và <code>tien-do.json</code> giống mẫu), rồi sửa <code>tien-do.json</code> thành tiến độ thật: chỉ ghi bài bạn đã làm lab tới "Đạt khi".</li>
<li>Chạy <code>03-lich.mjs</code> với số giờ mỗi tuần thật của bạn và ngày nộp đơn thật; sửa số giờ ôn trong <code>gia-dinh.json</code> theo ước lượng của bạn. Ghi lại kết quả.</li>
<li>Mở 5 tin tuyển dụng Intern DevOps thật, đếm tin nào nêu chứng chỉ Azure/AWS, tin nào nêu công cụ (Jenkins, GitLab CI, Azure DevOps, GitHub Actions). Viết một câu kết luận.</li>
<li>Làm bước lab nhóm tài nguyên ở trên và nhớ chạy bước dọn.</li>
</ol><p><strong>Đạt khi:</strong> bạn có (a) ghi chú đề cương với ba dòng có ngày thật, (b) một kết quả của <code>02-bang-phu.mjs</code> phản ánh tiến độ thật, (c) một câu trả lời viết ra cho "mình nên thi mã nào, khi nào, hay chưa thi" dựa trên 5 tin tuyển dụng, và (d) Lệnh B của lab nhóm tài nguyên (chạy sau khi dọn) không còn <code>rg-ontap-chungchi</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Study guide (hướng dẫn đề cương)</span><span class="v">Trang Microsoft liệt kê các mảng kỹ năng được kiểm và ngày cập nhật; nguồn đúng nhất để biết thi gì.</span></div>
<div class="kv"><span class="k">Skills measured as of (kỹ năng tính từ ngày)</span><span class="v">Dòng ghi ngày bản đề cương hiện hành có hiệu lực; đổi ngày là đổi đề cương.</span></div>
<div class="kv"><span class="k">Retired exam (kỳ thi đã nghỉ)</span><span class="v">Mã thi ngừng tổ chức vào một ngày công bố; liệt kê ở trang "Retired certification exams".</span></div>
<div class="kv"><span class="k">Role-based certification (chứng chỉ theo vai trò)</span><span class="v">Chứng chỉ kiểm khả năng làm một vai trò (như quản trị viên Azure), không phải một công cụ riêng.</span></div>
<div class="kv"><span class="k">Fundamentals / Associate / Expert (nền tảng / trung cấp / chuyên gia)</span><span class="v">Ba bậc; mã thi mà bài nhắc ứng với các bậc này theo trang Microsoft.</span></div>
<div class="kv"><span class="k">Braindump (đề lộ)</span><span class="v">Câu hỏi thi thật bị chép lại; vi phạm quy định thi và thường lỗi thời.</span></div>
<div class="kv"><span class="k">Bằng chứng (evidence)</span><span class="v">Thứ người khác kiểm được: repo, pipeline, hoá đơn lab, câu chuyện sự cố có thật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chứng chỉ là một dòng bằng chứng, không phải dòng nặng nhất; phỏng vấn thực tập đào vào việc bạn đã tự làm.</li>
<li>AZ-900 (nhập môn) và AZ-104 (trung cấp, quản trị) là hai mã thi hiện hành theo trang đọc tháng 12/2026; AZ-400 có ngày nghỉ 01/02/2027 nên không phải đích.</li>
<li>Luôn kiểm study guide và ngày "as of" trước khi ôn và trước khi đặt lịch; ghi ngày vào ghi chú.</li>
<li>Đo bằng bảng phủ, đừng đoán: trong ví dụ, mảng thiếu là Boards, Pipelines, IaC (do tiến độ giả định); của bạn thì chạy <code>02-bang-phu.mjs</code> để biết.</li>
<li>Lộ trình gợi ý: lab chương 1–10 → AZ-900 nếu muốn một mốc → phỏng vấn bằng repo + câu chuyện → chọn mã thi sau khi biết dự án OJT dùng gì.</li>
<li>Không lấy đề lộ, không nhập mật khẩu vào "voucher" lạ; mọi thứ về thi đi từ trang <code>learn.microsoft.com</code>.</li>
</ul>

<p>Trang chính thức của từng mã thi, trang mã thi đã nghỉ và trang hạn mức miễn phí:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AZ-900 — Azure Fundamentals</span><span class="lc-sub">Trang chứng chỉ và study guide: đọc ngày "as of" và danh sách mảng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AZ-104 — Azure Administrator</span><span class="lc-sub">Đề cương hiện hành, tài nguyên ôn thi và thông tin gia hạn.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/devops-engineer/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AZ-400 — DevOps Engineer Expert</span><span class="lc-sub">Xem thông báo nghỉ và chứng chỉ thay thế trước khi lên kế hoạch.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/support/retired-certification-exams" target="_blank" rel="noopener">
  <span class="lc-ico">🗓</span>
  <span class="lc-body"><span class="lc-title">Retired certification exams</span><span class="lc-sub">Danh sách mã thi đã nghỉ hoặc sắp nghỉ, kèm ngày.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Azure free services</span><span class="lc-sub">Hạn mức miễn phí hiện hành cho lab ôn thi; đọc trước khi tạo tài nguyên.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.2 — Interview questions: AWS vs Azure, RBAC, managed identity, pipelines|||11.2 — Câu hỏi phỏng vấn: AWS vs Azure, RBAC, managed identity, pipeline",
      slug: "azd-11-2-cau-hoi",
      type: "LESSON",
      isFreePreview: true,
      description: "Sáu câu phỏng vấn Azure hay gặp cho Intern DevOps (resource group, RBAC so với IAM, service principal so với managed identity, deploy không downtime, pipeline không bí mật, kể một lần cắt chi phí), mỗi câu có câu trả lời mẫu, câu đào sâu và bằng chứng tự chạy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.2 · Interview questions</span>
<h2>Six Azure interview questions you will meet — and how to back each answer with evidence</h2>
<p class="lead">You are about to apply for a DevOps internship at an outsourcing company whose projects use Azure. Interviewers rarely read out definitions; they ask a few questions and then "why?" to see whether you have actually done the work. This lesson collects the six most common ones — resource group, Azure RBAC versus AWS IAM, service principal versus managed identity, zero-downtime deploys on App Service, a pipeline that stores no secrets, and "tell me about a time you cut costs". Each question comes with a short model answer, the follow-up, the usual mistake, and something you run yourself to get evidence.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-11-2-cau-hoi/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-11-2-cau-hoi/</code>. The program text is in Vietnamese.</p></div>

<h3>A mock interview (hypothetical scenario)</h3>
<p>An engineer from the outsourcing company opens with: "Our client's project runs on Azure and Azure DevOps. Explain a resource group." You say: "It is a group that holds resources." Then silence. She asks: "Why not put everything in one group to keep it simple?" You hesitate. She moves on: "Do you have Azure experience?" You say: "No."</p>
<p>Saying "no" does not fail you. What costs you points is <strong>stopping at the definition</strong> and <strong>not connecting it to something you have done</strong>. You already have a base: you run cuongthai.com on a VPS yourself, and you have studied AWS (IAM, VPC, Secrets Manager, OIDC). This lesson teaches you to connect that base to Azure in honest words, with evidence.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Interview Prep 2.2 — STAR stories from your own projects</a> (Situation – Task – Action – Result) and <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3 — Telling failure and incident stories</a>. This lesson does not re-teach storytelling; it gives you the Azure technical content to put inside those frames.</p></div>

<h3>A four-step frame, and a map of the six questions</h3>
<p>Each technical question can be answered in about half a minute with four steps. It is not a magic formula, just a way to avoid "read the definition, then go quiet":</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">One-sentence definition</span><span class="lz-d">"X is … used to …". Short, correct, nothing you are unsure of.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">An example of your own</span><span class="lz-d">Something you did (or ran in a lab): a real name, a real command.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The trade-off</span><span class="lz-d">When NOT to use it, or the price you pay. This separates people who understand from people who memorised.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">How you check</span><span class="lz-d">"I verify it with this command/page" — and say plainly which part you have not done.</span></div>
</div>
<p>The six questions, where the knowledge was taught, and how often they come up (the level is a general judgement, not a statistic):</p>
<table>
<thead><tr><th>Question</th><th>You will meet it at</th><th>Knowledge lives in</th><th>Evidence you produce</th></tr></thead>
<tbody>
<tr><td>1. What is a resource group?</td><td>Intern/fresher</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">1.2</a></td><td>Lab: tag + delete lock (<code>lab.sh</code>)</td></tr>
<tr><td>2. How does Azure RBAC differ from AWS IAM?</td><td>Fresher → 1–2 years</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2</a></td><td>Lab: a role at one resource group</td></tr>
<tr><td>3. Service principal versus managed identity?</td><td>Intern → 1–2 years</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">2.1</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3</a></td><td>Run step 1 (choice table)</td></tr>
<tr><td>4. Zero-downtime deploy on App Service?</td><td>Fresher → 3+ years</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3</a></td><td>Run step 2 (count errors during a deploy)</td></tr>
<tr><td>5. Deploy to Azure from a pipeline with no stored secret?</td><td>1–2 years</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">9.5</a></td><td>Run step 3 (inspect YAML)</td></tr>
<tr><td>6. Tell me about a time you cut costs</td><td>Every level</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a></td><td>Run step 4 (an estimate)</td></tr>
</tbody>
</table>

<h3>Question 1 — "What is a resource group?"</h3>
<p>Everyday picture: <strong>a resource group is the box of things for one project</strong>. Whatever lives and dies together goes in one box; throw the box away and everything in it goes. You studied it properly in lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">1.2</a>; here we only pack it so you can say it aloud.</p>
<table>
<thead><tr><th>Idea</th><th>AWS (what you know)</th><th>Azure</th></tr></thead>
<tbody>
<tr><td>Main billing + isolation boundary (where resources are allocated and billed)</td><td>Account (grouped under an AWS Organization)</td><td>Subscription (each room's own utility contract); above it, a <strong>management group</strong> gathers many subscriptions, and the tenant sits at the top</td></tr>
<tr><td>Grouping by lifecycle</td><td>Not mandatory; closest is a CloudFormation stack (delete the stack, delete its resources)</td><td><strong>Mandatory:</strong> every resource lives in exactly one resource group</td></tr>
<tr><td>Grouping by label</td><td>AWS Resource Groups (group by tag to view and act)</td><td>Tags (<code>owner</code>, <code>env</code> labels) — not automatically inherited from the resource group</td></tr>
</tbody>
</table>
<p><strong>Model answer (30 seconds):</strong> "A resource group is a logical group of Azure resources that share a lifecycle — for example the web app, database and Key Vault of one environment. Every resource belongs to exactly one group, and groups do not nest. I assign permissions, tags and budgets per group, and deleting the group deletes everything inside. In my lab I put a delete lock on a group and tried to delete it; the command was blocked."</p>
<p><strong>Typical follow-ups:</strong> "Why not put everything in one group?" — because permissions, tags, budgets and deletion all follow the group: dev and prod in one group cannot get tidy different permissions, and deleting dev could take prod with it. "Is a resource group a region?" — no: the group has a location (where its metadata is stored), while the resources inside can be in other regions. "Is it a network boundary?" — no; two resources in two groups can talk if the network allows.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — saying "a resource group is like a VPC" or "like a region".</strong> Both are wrong: a group decides neither the network nor where things run. It is only a management unit (permissions, tags, budgets, lifecycle). How to avoid it: when you hear "like what in AWS?", ask yourself "does it delete together and take permissions together?" — if yes, think stack/tag, not VPC.</p></div>

<h3>Question 2 — "How does Azure RBAC differ from AWS IAM?"</h3>
<p>Everyday picture: Azure RBAC (role-based access control) is <strong>a key card that opens the right rooms; granted on a higher floor it opens every room below</strong>. Details and a simulation are in lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2</a>; rerun the demo there when you revise.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-1-khai-niem">Cloud AWS 1.1 — Users, groups, roles and policies</a>: IAM grants access with JSON policies (Effect, Action, Resource), denies by default, and an explicit Deny always wins. Question 2 asks where Azure differs.</p></div>
<table>
<thead><tr><th></th><th>AWS IAM</th><th>Azure RBAC</th></tr></thead>
<tbody>
<tr><td>One "grant" consists of</td><td>A policy attached to a user/group/role (or to a resource)</td><td>Principal + role + <strong>scope</strong>: "who can do what, where"</td></tr>
<tr><td>The "where"</td><td>Inside the policy (Resource)</td><td>Part of the assignment; inherited downward: management group → subscription → resource group → resource</td></tr>
<tr><td>Hard blocking</td><td>An explicit Deny beats every Allow</td><td>Roles have no Deny; assignments <strong>add up</strong>. To block, remove access, use Azure Policy or a lock</td></tr>
<tr><td>Two kinds of "permission"</td><td>One IAM system</td><td>Azure roles (resources) are separate from Entra roles (users, apps, tenant)</td></tr>
</tbody>
</table>
<p><strong>Model answer:</strong> "IAM writes Allow/Deny rules in JSON policies and Deny wins. Azure RBAC assigns a named role to a principal at a scope; access is inherited downward and assignments only add up — roles have no Deny. I also separate Entra roles, which manage users and apps, from Azure roles, which manage resources."</p>
<p><strong>Follow-up:</strong> "How do you block an action, then?" — remove the inherited access, assign at a lower scope, use Azure Policy (blocks configurations) or a lock (blocks delete/modify). Deny assignments do exist but Azure creates them inside certain features; you cannot write them yourself. "Can a Contributor grant access to others?" — no; that is the Owner's job (or a role that can write to <code>Microsoft.Authorization</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — saying "NotActions is a Deny" or "Global Administrator is Owner".</strong> NotActions only means "subtract from this role"; if another assignment allows the action, it is still allowed. Global Administrator is an Entra role, Owner is an Azure role: two different permission worlds. How to avoid it: mention "assignments add up" and "two kinds of role" in your answer.</p></div>

<h3>Question 3 — "How does a service principal differ from a managed identity?"</h3>
<p>Everyday picture: a <strong>service principal (an application's identity in Entra ID) is a contractor's badge</strong> — someone must hold it, it has a password or certificate, and it must be replaced when it expires. A <strong>managed identity (an identity Azure manages for you) is an entry pass built into the machine itself</strong> — nobody carries the key in a pocket; Azure issues and rotates it. In essence a managed identity is also a service principal, just a special kind that Azure manages.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">Cloud AWS 1.5 — Roles and temporary credentials (STS)</a>: a role for EC2/Lambda hands out temporary keys, with no long-lived key in code. A managed identity is the same idea on Azure.</p></div>
<p>The details (system-assigned, user-assigned, how a token is requested) are in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>.</p>
<p><strong>Model answer:</strong> "Both are identities for applications, not people. A service principal has a credential (a secret or certificate) that I hold and rotate. A managed identity is a service principal managed by Azure and tied to an Azure resource, so there is no secret to store. There is system-assigned (lifecycle tied to the resource) and user-assigned (created separately, attachable to many places). For an app running on Azure I use a managed identity; I use a service principal only when running outside Azure, and then I prefer a certificate or a federated credential over a client secret."</p>
<p>The real question is <em>which one in which situation</em>. The first run-through below is a lookup table written for this lesson, so you can drill the reflex.</p>

<h3>Run it step by step 1 — pick an identity type by where the code runs</h3>
<p>Create two files in your working folder: <code>tinh-huong-danh-tinh.json</code> (five situations, each with a <code>chay-o</code> field, meaning "runs on") and <code>02-chon-danh-tinh.mjs</code>. The core of the program is a function called <code>chon</code>:</p>
<pre><code class="language-javascript">function chon(s) {
  switch (s['chay-o']) {
    case 'tai-nguyen-azure':
      return { loai: 'managed identity (system hoặc user-assigned)', biMat: 'không có', vi: 'Azure cấp token cho tài nguyên; không ai cầm khoá' };
    case 'azure-devops':
      return { loai: 'service connection + workload identity federation (app registration hoặc user-assigned MI)', biMat: 'không có', vi: 'Azure DevOps xin token ngắn hạn, Entra tin theo issuer/subject/audience' };
    case 'github-actions':
      return { loai: 'federated credential (OIDC) trên app registration hoặc user-assigned MI', biMat: 'không có', vi: 'GitHub phát token OIDC mỗi lượt chạy; subject khớp repo/nhánh/environment' };
    case 'ngoai-azure':
      return s['co-oidc']
        ? { loai: 'service principal + federated credential', biMat: 'không có', vi: 'nơi chạy có nhà phát hành OIDC' }
        : { loai: 'service principal (ưu tiên chứng chỉ hơn client secret)', biMat: 'CÓ: chứng chỉ hoặc secret, phải xoay + giấu', vi: 'ngoài Azure không có "máy" để Azure gắn danh tính' };
    case 'laptop':
      return { loai: 'danh tính của chính em (az login), KHÔNG tạo service principal', biMat: 'không có (đăng nhập bằng tài khoản của chính em)', vi: 'script thử nghiệm chạy dưới quyền của người chạy' };
    default:
      return { loai: '?', biMat: '?', vi: '?' };
  }
}</code></pre>
<p>Run <code>node 02-chon-danh-tinh.mjs</code>:</p>
<div class="out">BẢNG TRA TỰ LẬP — không phải output của Azure

S1. Web LabFlow chạy trên App Service cần đọc secret trong Key Vault
   dùng : managed identity (system hoặc user-assigned)
   bí mật phải lưu: không có
   vì sao: Azure cấp token cho tài nguyên; không ai cầm khoá

S2. Pipeline Azure DevOps deploy LabFlow vào resource group rg-labflow-dev
   dùng : service connection + workload identity federation (app registration hoặc user-assigned MI)
   bí mật phải lưu: không có
   vì sao: Azure DevOps xin token ngắn hạn, Entra tin theo issuer/subject/audience

S3. Workflow GitHub Actions của đội khách hàng deploy lên Azure
   dùng : federated credential (OIDC) trên app registration hoặc user-assigned MI
   bí mật phải lưu: không có
   vì sao: GitHub phát token OIDC mỗi lượt chạy; subject khớp repo/nhánh/environment

S4. Một VPS ngoài Azure (kiểu cuongthai.com) cần ghi file lên Blob Storage
   dùng : service principal (ưu tiên chứng chỉ hơn client secret)
   bí mật phải lưu: CÓ: chứng chỉ hoặc secret, phải xoay + giấu
   vì sao: ngoài Azure không có "máy" để Azure gắn danh tính

S5. Em chạy thử script ở laptop để xem danh sách resource group
   dùng : danh tính của chính em (az login), KHÔNG tạo service principal
   bí mật phải lưu: không có (đăng nhập bằng tài khoản của chính em)
   vì sao: script thử nghiệm chạy dưới quyền của người chạy

Tình huống còn phải giữ bí mật sống lâu: S4 (trên tổng 5)</div>
<div class="callout warn"><p><strong>This is a self-written lookup table, not Azure output.</strong> The rules come from the Microsoft documentation pages cited in lessons 2.1, 2.3 and 9.4; the program only prints them so you can see the shape of the answer: "where it runs → identity type → is there still a secret to hold". Only <strong>S4</strong> (a VPS outside Azure, like cuongthai.com) still holds a long-lived secret.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a managed identity works everywhere".</strong> A managed identity exists only on Azure resources that support it. A script on your laptop uses your own identity (<code>az login</code>); code on a VPS outside Azure needs a service principal. Creating a service principal with a secret for a laptop experiment manufactures something you must clean up later.</p></div>

<h3>Question 4 — "Zero-downtime deploys on App Service?"</h3>
<p>Everyday picture: App Service is a serviced apartment — you only bring your things. A <strong>deployment slot is a waiting room that is furnished in advance, then you swap the door numbers</strong>: guests stay in the old room until the exact moment of the swap. The mechanism, the list of "what travels with a swap", and the lab that creates a slot are in lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3</a>. This lesson teaches how to <em>talk</em> about it and how to <em>measure</em> it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Deploy to the staging slot</span><span class="lz-d">The new version runs on its own hostname; production is untouched.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Warm up + check</span><span class="lz-d">Hit a few core routes (a smoke test); during a swap Azure also waits for the instance to be ready.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Swap</span><span class="lz-d">Switch where requests go; the old version stays behind in staging.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Watch, then decide</span><span class="lz-d">If fine, keep it; if broken, swap the same two slots back to roll back (return to the old version).</span></div>
</div>
<p><strong>Model answer:</strong> "I use a deployment slot. The pipeline deploys into the staging slot, I run a smoke test and let the instance warm up, then swap into production; if something breaks I swap back to roll back. Slots need a pricing tier that supports them. A swap only changes where requests go, not the data, so database migrations must be compatible with both versions: add the column first, drop it later."</p>
<p>The last sentence ("migrations must be compatible with both versions") is what separates someone who has deployed for real. You have a real incident to tell: on 03/07/2026 two deploys started on their own and raced, and the feed returned 500 because <strong>the database schema was behind the new image</strong> (the incident is in cuongthai.com's operations log). A slot cannot save you from this; the order does: expand the schema first, change the code second.</p>

<h3>Run it step by step 2 — measure how much "downtime" there is</h3>
<p>Do not just say "no downtime" — measure. The program <code>03-khong-downtime.mjs</code> builds a "front end" (port 20450) that forwards requests to two instances (ports 20451/20452), then a loop calls the front end every 10 ms and counts errors during the deploy. The router and the first two scenarios:</p>
<pre><code class="language-javascript">function makeFront() {
  const st = { target: A };
  const srv = http.createServer((req, res) =&gt; {
    const up = http.request({ host: '127.0.0.1', port: st.target, path: req.url, agent: false, timeout: 300 }, (r) =&gt; {
      res.writeHead(r.statusCode, r.headers); r.pipe(res);
    });
    up.on('error', () =&gt; { res.writeHead(502); res.end('bad gateway'); });
    up.end();
  });
  servers.add(srv);
  return { st, listen: () =&gt; new Promise((r) =&gt; srv.listen(FRONT, '127.0.0.1', r)) };
}</code></pre>
<pre><code class="language-javascript">await chay('(a) Đè tại chỗ: tắt v1, bật v2 (khởi động mất 400 ms)', async (front, go) =&gt; {
  const v1 = makeApp('v1', A, 0); await v1.start(); go(); await sleep(200);
  await v1.stop(); const v2 = makeApp('v2', A, 400); await v2.start(); await sleep(300);
});

await chay('(b) Slot: dựng v2 ở staging, làm nóng, rồi mới chuyển hướng', async (front, go) =&gt; {
  const v1 = makeApp('v1', A, 0); await v1.start(); go(); await sleep(200);
  const v2 = makeApp('v2', B, 400); await v2.start(); await warmUp(v2);
  front.target = B; await sleep(300);
});</code></pre>
<p>Run <code>node 03-khong-downtime.mjs</code> (about 5 seconds; it closes every server itself):</p>
<div class="out">MÔ PHỎNG (không phải Azure App Service thật) — ý theo trang "Set up staging environments in Azure App Service"
đo trên máy soạn (macOS arm64, Node 26.8.1) — một lần chạy, máy bạn sẽ khác

(a) Đè tại chỗ: tắt v1, bật v2 (khởi động mất 400 ms)
   request: 71, thành công: 39, lỗi: 32, đoạn lỗi liên tục dài nhất ≈ 387 ms, bản trả lời: {"v1":15,"v2":24}
(b) Slot: dựng v2 ở staging, làm nóng, rồi mới chuyển hướng
   request: 72, thành công: 72, lỗi: 0, đoạn lỗi liên tục dài nhất ≈ 0 ms, bản trả lời: {"v1":48,"v2":24}
(c) Chuyển hướng NGAY khi v2 còn đang khởi động (bỏ làm nóng)
   request: 67, thành công: 37, lỗi: 30, đoạn lỗi liên tục dài nhất ≈ 387 ms, bản trả lời: {"v1":16,"v2":21}
(d) Chuyển sang v2 rồi quay lại v1 (rollback = chuyển lại, v1 vẫn còn sống)
   request: 55, thành công: 55, lỗi: 0, đoạn lỗi liên tục dài nhất ≈ 0 ms, bản trả lời: {"v1":42,"v2":13}
(e) Swap xong, nhưng v2 cần cột "note" mà CSDL chưa có (sau ~120 ms mới quay lại v1)
   request: 45, thành công: 36, lỗi: 9, đoạn lỗi liên tục dài nhất ≈ 97 ms, bản trả lời: {"v1":36}
(f) Thêm cột "note" TRƯỚC (v1 không dùng cột này), rồi mới swap
   request: 48, thành công: 48, lỗi: 0, đoạn lỗi liên tục dài nhất ≈ 0 ms, bản trả lời: {"v1":29,"v2":19}

(tổng thời gian chạy ≈ 4.9 s)</div>
<div class="callout warn"><p><strong>A simulation, not the real App Service.</strong> The program keeps the idea of the deployment-slot page (build and warm up in a separate slot, then only switch where requests go, with the old version kept for return) and SKIPS slot-sticky settings, instance restarts, and Azure's real routing. The numbers are <strong>one run on the authoring machine (macOS arm64, Node 26.8.1)</strong>; yours will differ, but the shape is the same: (a) and (c) have one continuous run of errors close to the 400 ms start-up time, while (b), (d), (f) have none.</p></div>
<p>Reading the result: (a) replacing in place lets customers see errors for as long as the new version takes to start. (b) warming up and only then switching gives zero errors. (c) switching while the new version is not ready gives the same errors as (a) — a slot is not magic, <em>warming up</em> is the key part. (d) rolling back is just switching back because the old version is still alive. (e) is the database lesson: after the swap there is no connection error, but the new version needs a column that does not exist, so every request returns 500 until you switch back. (f) adding the column first (the old version does not use it) and then swapping is smooth.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the swap is done, the database follows by itself".</strong> A swap does not migrate the database and does not change data. If the new version needs a new schema, migrate in an "expand" style (add, do not yet drop or rename) before the swap, and clean up the old parts in a later deploy, once you are sure you will not roll back to the old version. A 3+ year interview almost certainly digs here.</p></div>
<p>Commands for the learner (they need the app and slot built in the lab of lesson 4.3; they also cost money according to the tier you picked, so clean up):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LOẠI 2 — lệnh cho NGƯỜI HỌC (cần app + slot staging đã dựng ở lab bài 4.3; tính tiền theo bậc giá bạn chọn).
set -euo pipefail
RG="rg-labflow-dev"
APP="tên-app-của-bạn"

# Đưa bản đã làm nóng ở staging lên production
az webapp deployment slot swap --resource-group "$RG" --name "$APP" --slot staging --target-slot production

# Rollback = swap lại đúng hai slot (staging lúc này đang giữ bản cũ)
az webapp deployment slot swap --resource-group "$RG" --name "$APP" --slot staging --target-slot production</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the first swap finishes without an error; opening the production hostname shows the new version. Running the identical command again returns production to the old version (staging holds the new one). <strong>Done when:</strong> you can switch back and forth twice and say exactly which version sits in which slot after each swap.</p></div>

<h3>Question 5 — "Deploy to Azure from a pipeline with no stored secret?"</h3>
<p>Everyday picture: a <strong>service connection with workload identity federation is a time-limited letter of authority</strong> instead of handing over the key. The pipeline holds no password; each run asks for a short-lived letter, and Entra ID issues access only when the letter matches what was registered beforehand (issuer: who issued it; subject: the workload's name; audience: who it is for). Details are in lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4</a>; the same OIDC mechanism on the GitHub side was covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">Cloud AWS 1.6</a>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The pipeline runs a deploy job</div><div class="lz-nsub">The Azure task names the service connection (<code>azureSubscription: sc-labflow-dev</code>), never a password.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Azure DevOps requests a token for this workload</div><div class="lz-nsub">A short-lived token carrying the issuer, subject and audience of this very run.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Entra ID matches it against the federated credential</div><div class="lz-nsub">An exact match (no wildcards) is exchanged for an access token of the Azure identity.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Azure RBAC decides what it may do</div><div class="lz-nsub">The identity only holds the roles (for example Contributor) assigned at its scope — so assign at one resource group, not at the subscription.</div></div></div>
</div>
<p><strong>Model answer:</strong> "I use a service connection with workload identity federation. The YAML contains only the connection's name; Azure DevOps requests a short-lived token for each run and Entra checks its issuer, subject and audience against the registered federated credential. The identity has least privilege at one resource group, and the production stage sits in an environment with approvals. So there is no secret to store or rotate."</p>
<p><strong>Follow-up:</strong> "So who can use that connection?" — three independent layers: which pipelines may use the connection, what the identity can do in Azure, and whether the token is valid (lesson 9.4). "What if someone edits the YAML to point at production?" — the environment has Approvals and checks that stop the stage before it runs (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">9.5</a>), plus protected branches/PRs.</p>

<h3>Run it step by step 3 — inspect two pipelines</h3>
<p>The important part of the "good" version (<code>azure-pipelines-tot.yml</code>): the last two stages, with only the connection <em>name</em> and an environment for production:</p>
<pre><code class="language-yaml">  - stage: DeployStaging
    dependsOn: Build
    jobs:
      - deployment: deploy_staging
        environment: labflow-staging
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureWebApp@1
                  inputs:
                    azureSubscription: sc-labflow-dev
                    appType: webAppLinux
                    appName: app-labflow-dev
                    resourceGroupName: rg-labflow-dev
                    deployToSlotOrASE: true
                    slotName: staging
                    package: $(Pipeline.Workspace)/drop/app.zip

  - stage: SwapProduction
    dependsOn: DeployStaging
    jobs:
      - deployment: swap_prod
        environment: labflow-prod
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureAppServiceManage@0
                  inputs:
                    azureSubscription: sc-labflow-dev
                    Action: Swap Slots
                    WebAppName: app-labflow-dev
                    ResourceGroupName: rg-labflow-dev
                    SourceSlot: staging
                    SwapWithProduction: true</code></pre>
<p>The "bad" version (<code>azure-pipelines-xau.yml</code>) is what you will find in an inherited project: secrets sit in variables and in the login command. The program <code>04-soi-pipeline.mjs</code> reads both files with <code>js-yaml</code> and checks five self-made rules:</p>
<pre><code class="language-javascript">  // R1: biến có tên giống bí mật mà giá trị nằm thẳng trong YAML
  for (const [k, v] of Object.entries(doc.variables ?? {})) if (/SECRET|PASSWORD|TOKEN|KEY/i.test(k) &amp;&amp; typeof v === 'string') loi.push(&#96;R1 biến "&#36;{k}" mang giá trị ngay trong YAML&#96;);
  // gom mọi step
  const steps = [];
  for (const s of stages) for (const j of s.jobs ?? []) {
    const lst = j.steps ?? j.strategy?.runOnce?.deploy?.steps ?? [];
    for (const st of lst) steps.push({ stage: s.stage, job: j, st });
  }
  // R2: đăng nhập service principal bằng mật khẩu trong script
  for (const { stage, st } of steps) if (typeof st.script === 'string' &amp;&amp; /az login .*--service-principal/.test(st.script)) loi.push(&#96;R2 stage &#36;{stage}: "az login --service-principal" trong script&#96;);
  // R3: task Azure phải đi qua service connection
  for (const { stage, st } of steps) if (st.task &amp;&amp; /^Azure/.test(st.task) &amp;&amp; !st.inputs?.azureSubscription) loi.push(&#96;R3 stage &#36;{stage}: task &#36;{st.task} thiếu azureSubscription&#96;);
  // R4: đổi production phải qua deployment job có environment (để gắn Approvals and checks)
  for (const s of stages) for (const j of s.jobs ?? []) {
    const chạmProd = JSON.stringify(j).match(/swap|SwapWithProduction/i);
    if (chạmProd &amp;&amp; !(j.deployment &amp;&amp; j.environment)) loi.push(&#96;R4 stage &#36;{s.stage}: đụng production mà không dùng deployment job + environment&#96;);
  }
  // R5: có stage test trước stage deploy
  if (!stages.some((s) =&gt; (s.jobs ?? []).some((j) =&gt; JSON.stringify(j.steps ?? []).includes('npm test')))) loi.push('R5 không thấy bước test');</code></pre>
<p>Run <code>node 04-soi-pipeline.mjs</code>:</p>
<div class="out">MÔ PHỎNG — lint tự lập bằng js-yaml (không phải Azure DevOps thật)

== azure-pipelines-tot.yml
   stage theo thứ tự chạy: Build -&gt; DeployStaging -&gt; SwapProduction
   ✓ không vi phạm luật nào trong 5 luật

== azure-pipelines-xau.yml
   stage theo thứ tự chạy: All
   ✗ R1 biến "AZURE_CLIENT_SECRET" mang giá trị ngay trong YAML
   ✗ R2 stage All: "az login --service-principal" trong script
   ✗ R4 stage All: đụng production mà không dùng deployment job + environment</div>
<div class="callout warn"><p><strong>A simulation/self-made lint, not an Azure DevOps tool.</strong> The five rules were written for this lesson from the service-connection and environment pages. <strong>R4 matches by keyword</strong> (<code>swap</code>/<code>SwapWithProduction</code> anywhere in the job's JSON), so it can raise false alarms (a job with a slot or variable named "swap") or miss real cases; a person must still open the environment and read Approvals. It also ignores templates, <code>&#36;{{ }}</code> expressions, and "Approvals and checks" — which are configured in the UI and are <em>not in the YAML</em>. So a YAML that passes the lint does not prove production is gated: open the environment in Azure DevOps and look. Azure DevOps itself has not parsed <code>azure-pipelines-tot.yml</code> here (the authoring machine has no Azure DevOps organization); paste it into your own pipeline and see whether the editor complains. The task and input names (<code>AzureWebApp@1</code>, <code>AzureAppServiceManage@0</code>) follow the task reference pages read for lesson 4.3.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I marked the variable as secret, that is enough".</strong> A secret pipeline variable is still a <em>long-lived</em> secret: anyone who can edit the pipeline, or one malicious step that prints it, loses it. Federation removes the thing to hide. How to avoid it: move to workload identity federation; if a secret is unavoidable, give it a short expiry, keep it in Key Vault and rotate on a schedule.</p></div>

<h3>Question 6 — "Tell me about a time you cut costs"</h3>
<p>This question does not test service knowledge; it tests whether you <strong>measure first, act, measure after, and prevent a repeat</strong>. A four-beat frame (it is the STAR you learned in Interview Prep, set in operations terms):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Measure</span><span class="lz-t">A number and its source</span><span class="lz-d">Cost analysis, the invoice, or an inventory. "It cost a lot" is not a number.</span></div>
<div class="lz-step"><span class="lz-k">Find</span><span class="lz-t">A specific cause</span><span class="lz-d">Orphaned resources, things running 24/7 needlessly, an oversized tier, missing tags so nobody knows who to ask.</span></div>
<div class="lz-step"><span class="lz-k">Act</span><span class="lz-t">One action, owner checked</span><span class="lz-d">Ask the owner before deleting; do dev before prod; record what changed.</span></div>
<div class="lz-step"><span class="lz-k">Prevent</span><span class="lz-t">Budget, tags, policy</span><span class="lz-d">So next time there is an alert and an owner, not reliance on memory.</span></div>
</div>
<p>You have a real story to build on (told in lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>): in cuongthai.com a background AI job once had <strong>a forgotten setting, so every morning it generated posts by itself and billed by itself</strong>. Your fix: background AI work is <strong>off by default</strong>, with a per-person daily token cap and a daily money cap at two levels (soft cuts background work, hard cuts everything). Telling this in four beats is a genuine answer; <strong>do not add numbers you do not have</strong>, and say that the recorded cost is an estimate.</p>
<p>If the interviewer asks about Azure specifically, be honest: "I have not cut costs on Azure in a real project. In a lab I inventoried a sample resource group, found these kinds of waste, and set a budget with alerts." Then use the calculation below.</p>

<h3>Run it step by step 4 — a cost-cutting calculation on a sample inventory</h3>
<p>This is a <strong>back-of-the-envelope estimate with no real prices</strong>: <code>kiem-ke-mau.json</code> lists eight resources with "units" (assumed monthly units) that the lesson invented; real Azure prices you read on the pricing page and in Cost analysis. The program applies five waste-finding rules:</p>
<pre><code class="language-javascript">for (const r of tt) {
  if (r.loai === 'vm' &amp;&amp; r.trangThai === 'Stopped') kq.push({ r, viec: 'Stopped (chưa deallocate): vẫn tính phần cứng -&gt; deallocate hoặc xoá', tietKiem: r.donVi });
  if (r.loai === 'disk' &amp;&amp; r.gan === false) kq.push({ r, viec: 'Đĩa không gắn máy nào -&gt; hỏi chủ, snapshot nếu cần, rồi xoá', tietKiem: r.donVi });
  // Chỉ IP Standard (static) chưa gắn mới tính tiền; Basic/dynamic chưa gắn thì không -&gt; không tính vào tiết kiệm. SKU Standard trong dữ liệu mẫu là GIẢ ĐỊNH.
  if (r.loai === 'publicip' &amp;&amp; r.gan === false &amp;&amp; r.sku === 'Standard') kq.push({ r, viec: 'IP Standard chưa gắn (giả định) -&gt; xoá', tietKiem: r.donVi });
  if (r.loai === 'appserviceplan' &amp;&amp; r.soApp === 0) kq.push({ r, viec: 'App Service plan không có app -&gt; xoá plan', tietKiem: r.donVi });
  if (r.tags?.env === 'dev' &amp;&amp; r.chayLienTuc) kq.push({ r, viec: &#96;Dev chạy 24/7 -&gt; dừng ngoài giờ làm (&#36;{gio} giờ/ngày); VM/AKS mới dừng được&#96;, tietKiem: (r.donVi * gio) / 24 });
}</code></pre>
<p>Run <code>node 05-cat-chi-phi.mjs</code>:</p>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG trên dữ liệu mẫu (đv = đơn vị giả định, KHÔNG phải tiền Azure)

tài nguyên              tiết kiệm  việc
vm-labflow-dev          40         Stopped (chưa deallocate): vẫn tính phần cứng -&gt; deallocate hoặc xoá
disk-thu-nghiem-cu      8          Đĩa không gắn máy nào -&gt; hỏi chủ, snapshot nếu cần, rồi xoá
pip-thu-nghiem          4          IP Standard chưa gắn (giả định) -&gt; xoá
asp-labflow-cu          30         App Service plan không có app -&gt; xoá plan
aks-labflow-dev         45         Dev chạy 24/7 -&gt; dừng ngoài giờ làm (12 giờ/ngày); VM/AKS mới dừng được

Tổng trước : 278 đv/tháng
Tiết kiệm  : 127 đv/tháng (theo giả định tắt 12 giờ/ngày, không tính cuối tuần)
Sau        : 151 đv/tháng
Giảm       : 127 / 278 = 45.7 % (chỉ đúng với số mẫu trên)
Lưu ý: App Service plan KHÔNG tiết kiệm bằng cách dừng app (plan tính tiền khi còn tồn tại) -&gt; chỉ xoá hoặc hạ bậc giá.
Lưu ý: IP Standard/static chưa gắn vẫn bị tính tiền; IP Basic/dynamic chưa gắn thì không -&gt; kiểm SKU trước khi tính vào phần tiết kiệm.
Không có tag owner (không biết hỏi ai): disk-thu-nghiem-cu, pip-thu-nghiem</div>
<p>Check it by hand: 40 + 8 + 4 + 30 + 45 = 127; the starting total is 278 units. The 45 is half of 90 because we <em>assumed</em> 12 hours off in 24. Three things to mention to an interviewer: (1) an App Service plan does not save money by stopping the app — the plan bills while it exists, and only deleting or scaling down helps (see lesson 1.4); (2) the <code>publicip</code> rule is simplified: an unattached <strong>Standard (static)</strong> public IP still bills, but an unattached dynamic one does not; the Basic SKU was retired on 30/09/2025, so a new IP is almost always Standard static and does bill (the Standard SKU in the sample is a hypothetical example); (3) two resources have no <code>owner</code> tag, the "nobody to ask" kind, so the first job is to tag them, then ask, and only then delete.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — boasting a percentage without a source.</strong> "I cut 45%" sounds impressive but makes you stumble the moment the interviewer asks "measured how, over what period?". How to avoid it: say "from X to Y per Cost analysis, over period A–B", or say plainly that it is an estimate from a lab. The figure from the calculation above is only valid for this lesson's sample numbers.</p></div>

<h3>Run it step by step 5 — a self-check mirror for your answers</h3>
<p>Write your answer on paper before you say it. The program <code>06-tu-cham.mjs</code> reads <code>ngan-hang.json</code> (each question has four "required points" and a few "common wrong claims") and <code>cau-tra-loi-mau.json</code> (two answer sets: "yeu", weak, and "kha", decent). One entry of the bank:</p>
<pre><code class="language-json">  { "id": "Q1", "cau": "Resource group là gì?",
    "y": [
      { "ten": "là nhóm/thùng chứa tài nguyên", "tu": ["nhóm", "thùng", "container"] },
      { "ten": "vòng đời chung: xoá nhóm là xoá hết", "tu": ["vòng đời", "xoá nhóm", "xoá resource group", "xoá cả"] },
      { "ten": "gán quyền/tag/ngân sách theo nhóm", "tu": ["rbac", "quyền", "tag", "ngân sách"] },
      { "ten": "mỗi tài nguyên thuộc đúng một nhóm, không lồng nhau", "tu": ["đúng một", "không lồng", "một resource group"] }
    ],
    "sai": [
      { "re": "resource group[^.]{0,25}(là|như) (một )?(mạng|vnet)", "vi": "RG không phải ranh giới mạng; tài nguyên ở hai RG vẫn nói chuyện được" },
      { "re": "resource group[^.]{0,25}(là|bằng) (một )?region", "vi": "RG không phải region; tài nguyên trong RG có thể ở region khác nhau" },
      { "re": "(có thể|được) lồng", "vi": "resource group không lồng nhau được" }
    ] },</code></pre>
<p>Run <code>node 06-tu-cham.mjs</code>:</p>
<div class="out">GƯƠNG SOI TỰ CHẤM — so từ khoá, không hiểu nghĩa (xem ghi chú đầu tệp)

=== bộ câu trả lời "yeu"
Q1 0/4 ý  | 1 mệnh đề sai
     thiếu: là nhóm/thùng chứa tài nguyên
     thiếu: vòng đời chung: xoá nhóm là xoá hết
     thiếu: gán quyền/tag/ngân sách theo nhóm
     thiếu: mỗi tài nguyên thuộc đúng một nhóm, không lồng nhau
     SAI  : RG không phải ranh giới mạng; tài nguyên ở hai RG vẫn nói chuyện được
Q2 0/4 ý  | 2 mệnh đề sai
Q3 0/4 ý
Q4 1/4 ý  | 1 mệnh đề sai
     thiếu: dùng deployment slot (staging)
     thiếu: làm nóng / health check trước khi swap
     thiếu: CSDL phải tương thích hai phiên bản (migration mở rộng)
     SAI  : swap không đổi dữ liệu và không tự migrate CSDL
Q5 0/4 ý  | 1 mệnh đề sai
Q6 0/4 ý
   tổng: 1/24 ý, 5 mệnh đề sai

=== bộ câu trả lời "kha"
Q1 4/4 ý
Q2 4/4 ý
Q3 4/4 ý
Q4 4/4 ý
Q5 4/4 ý
Q6 4/4 ý
   tổng: 24/24 ý, 0 mệnh đề sai
</div>
<div class="callout warn"><p><strong>This is a mirror, not an examiner.</strong> The machine only matches keywords and regex patterns: a correct answer in different words is reported as missing, and a wrong answer that matches no pattern slips through. Use it to check the outline of your answer (are all four points there, did you say a classic wrong sentence), not to give marks. Edit <code>cau-tra-loi-mau.json</code> into your own answers, in your own voice.</p></div>

<h3>Real run: the Azure CLI describes its own syntax</h3>
<p>This is real output from Azure CLI 2.93.0 on the authoring machine. Only <code>--help</code> and <code>az version</code> (no login, nothing that touches an account); the script points <code>AZURE_CONFIG_DIR</code> at an empty folder. The CLI marks <code>az consumption budget</code> as preview.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# CHẠY THẬT: chỉ --help và az version (không đăng nhập, không gọi tài khoản), trích vài dòng
export AZURE_CONFIG_DIR=tmp/azure-trong
echo "== az version (trích)"
az version 2&gt;&amp;1 | grep -E '"azure-cli"'
echo "== az lock create: cờ chính"
az lock create --help 2&gt;&amp;1 | grep -E '^    --(lock-type|name|resource-group) '
echo "== az webapp deployment slot swap: cờ chính"
az webapp deployment slot swap --help 2&gt;&amp;1 | grep -E '^    --(slot|action|target-slot) '
echo "== az role assignment create: cờ chính"
az role assignment create --help 2&gt;&amp;1 | grep -E '^    --(assignee|assignee-object-id|assignee-principal-type|role|scope) '
echo "== az consumption budget create: cờ chính"
az consumption budget create --help 2&gt;&amp;1 | grep -E '^    --(amount|budget-name|time-grain|category) '
echo "== az role assignment list: cờ chính"
az role assignment list --help 2&gt;&amp;1 | grep -E '^    --(include-inherited|scope|assignee) '
echo "== az identity create: cờ chính"
az identity create --help 2&gt;&amp;1 | grep -E '^    --(name|resource-group|location|tags) '
echo "== az identity federated-credential create: cờ chính"
az identity federated-credential create --help 2&gt;&amp;1 | grep -E '^    --(identity-name|name|issuer|subject|audiences) '</code></pre>
<div class="out">== az version (trích)
  "azure-cli": "2.93.0",
== az lock create: cờ chính
    --lock-type -t  [Required] : The type of lock restriction.  Allowed values: CanNotDelete,
    --name -n       [Required] : Name of the lock.
    --resource-group -g        : Name of resource group. You can configure the default group using
== az webapp deployment slot swap: cờ chính
    --slot -s   [Required] : The name of the slot.
    --action               : Swap types. use 'preview' to apply target slot's settings on the source
    --target-slot          : Target slot to swap, default to 'production'.
== az role assignment create: cờ chính
    --role             [Required] : Role name or id.
    --scope            [Required] : Scope at which the role assignment or definition applies to,
    --assignee                    : Represent a user, group, or service principal. supported format:
    --assignee-object-id          : The assignee's object ID (also known as principal ID). Use this
    --assignee-principal-type     : Use with --assignee-object-id to avoid errors caused by
== az consumption budget create: cờ chính
    --amount        [Required] : Amount of a budget.
    --budget-name   [Required] : Name of a budget.
    --category      [Required] : Category of the budget can be cost or usage.  Allowed values: cost,
    --time-grain    [Required] : Time grain of the budget can be monthly, quarterly, or annually.
== az role assignment list: cờ chính
    --assignee                  : Represent a user, group, or service principal. supported format:
    --include-inherited         : Include assignments applied on parent scopes.
    --scope                     : Scope at which the role assignment or definition applies to, e.g.,
== az identity create: cờ chính
    --name --resource-name -n [Required] : The name of the identity resource.
    --resource-group -g       [Required] : Name of resource group. You can configure the default
    --location -l                        : The geo-location where the resource lives  When not
    --tags                               : Resource tags.  Support shorthand-syntax, json-file and
== az identity federated-credential create: cờ chính
    --identity-name                                   [Required] : The name of the identity
    --name -n                                         [Required] : The name of the federated
    --audiences                                                  : The aud value in the token sent
    --issuer                                                     : The openId connect metadata URL
    --subject                                                    : The sub value in the token sent</div>

<h3>A lab on your own account — evidence for questions 1, 2, 3 and 5</h3>
<p>This lab creates no virtual machine and no hourly-billed plan: one resource group with tags, a delete lock, a user-assigned managed identity with the Reader role on that resource group only, and a federated credential. It does not rely on any free allowance and copies no prices; if a line looks odd on your bill, open the pricing page and Cost analysis. You need the account built in lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a>, already signed in with <code>az login</code>, with a budget alert set.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LOẠI 2 — lệnh cho NGƯỜI HỌC gõ trên tài khoản Azure của mình (máy soạn không có tài khoản, không chạy).
# Lab "ba câu trả lời có bằng chứng": resource group + tag + khoá xoá, danh tính user-assigned + quyền Reader
# ở resource group, và một federated credential (không bí mật). Không tạo máy ảo/plan tính tiền theo giờ.
set -euo pipefail

RG="rg-pv-lab"
LOC="southeastasia"                      # đổi nếu subscription của bạn không cho phép vùng này
ID_NAME="id-pv-lab"
GH_REPO="&#36;{GH_REPO:-your-org/your-repo}" # chỉ để điền federated credential minh hoạ

echo "== 1. Resource group có tag chủ sở hữu"
az group create --name "$RG" --location "$LOC" --tags owner=ban-ten-ban env=lab costCenter=hoc-tap -o table

echo "== 2. Khoá chống xoá, rồi thử xoá"
az lock create --name khoa-lab --lock-type CanNotDelete --resource-group "$RG" -o table
if az group delete --name "$RG" --yes; then
  echo "KHÔNG như mong đợi: lệnh xoá đã chạy dù có khoá"
else
  echo "Như mong đợi: lệnh xoá bị chặn bởi khoá"
fi

echo "== 3. Danh tính user-assigned + quyền Reader chỉ ở resource group này"
PRINCIPAL_ID="$(az identity create --name "$ID_NAME" --resource-group "$RG" --query principalId -o tsv)"
RG_ID="$(az group show --name "$RG" --query id -o tsv)"
az role assignment create --assignee-object-id "$PRINCIPAL_ID" --assignee-principal-type ServicePrincipal &#92;
  --role Reader --scope "$RG_ID" -o table
az role assignment list --scope "$RG_ID" --include-inherited -o table

echo "== 4. Federated credential: tin token OIDC của một repo GitHub, không có bí mật nào"
az identity federated-credential create --identity-name "$ID_NAME" --resource-group "$RG" &#92;
  --name fc-github-main --issuer "https://token.actions.githubusercontent.com" &#92;
  --subject "repo:&#36;{GH_REPO}:ref:refs/heads/main" --audiences "api://AzureADTokenExchange" -o table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> (1) <code>az group create</code> prints a table with the group name and <code>Succeeded</code>; (2) the group delete is <em>refused</em> because of the lock and the script prints the line <code>Như mong đợi</code> (meaning "as expected"); the error is not quoted here, but the message mentions a lock; (3) the role assignment command prints a row with the <code>Reader</code> role and the group as scope; the assignment list also includes inherited assignments if your account has any at a higher level; (4) <code>federated-credential create</code> prints a table with the issuer and subject you set. If the role step fails with a "principal not found" error right after the identity is created, wait a few tens of seconds and rerun. <strong>Done when:</strong> you can explain all four steps to someone else and point to where in the commands the "secret" is — the right answer is that there is none.</p></div>
<p>Clean up with one command (remove the lock first, because a lock also blocks deleting the group):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LOẠI 2 — DỌN: gỡ khoá trước, rồi xoá cả resource group bằng một lệnh.
set -euo pipefail
RG="rg-pv-lab"
az lock delete --name khoa-lab --resource-group "$RG"
az group delete --name "$RG" --yes --no-wait
echo "Đã gửi lệnh xoá $RG. Kiểm lại sau vài phút: az group exists --name $RG (mong đợi: false)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> the script prints <code>Đã gửi lệnh xoá</code> (the delete was sent); a few minutes later <code>az group exists --name rg-pv-lab</code> prints <code>false</code>. <strong>Done when:</strong> you recheck and the group is gone. All four scripts above (<code>lab.sh</code>, <code>lab-don.sh</code>, <code>slot-lenh.sh</code>, <code>01-az-help.sh</code>) passed <code>shellcheck</code> 0.11.0 on the authoring machine with no warnings (file <code>07-shellcheck.txt</code>); that only proves bash syntax, not that the Azure commands suit your account.</p></div>

<h3>When you have not used Azure yet: how to say it honestly</h3>
<p>Most internship applicants have not run production on Azure. The best approach is not to boast but to <strong>point at the equivalent work you did by hand</strong> and say plainly which part Azure replaces. You have a real infrastructure to compare — cuongthai.com (one VPS + Docker Compose + scripts):</p>
<table>
<thead><tr><th>What you do by hand at cuongthai.com</th><th>What Azure replaces it with</th><th>How to say it honestly</th></tr></thead>
<tbody>
<tr><td>Secrets sit in an environment file on the VPS</td><td>Key Vault + managed identity (lessons 2.3, 6.4)</td><td>"I understand why: whoever can read the machine can read the file. I have not used Key Vault on a real project, but I did the lab."</td></tr>
<tr><td>A deploy script pulls the new image and swaps containers</td><td>Deployment slot + swap (lesson 4.3)</td><td>"My script is the manual version of a swap: build the new one, then switch."</td></tr>
<tr><td>A post-deploy smoke test catches routes that return 404</td><td>Slot warm-up/health check, environment checks</td><td>"After the incident on 02/07/2026 I added a smoke test; on Azure that part lives in the warm-up step."</td></tr>
<tr><td>Build images on the home machine, push to a registry</td><td>Pipeline build + ACR (lesson 5.1, chapter 9)</td><td>"I build by hand because the VPS once ran out of RAM during a build; a pipeline is a named build machine with logs."</td></tr>
<tr><td>One operator, permissions are simply your own</td><td>RBAC per group, at the resource group</td><td>"With one person it is not needed; with many it is, so each person has just enough."</td></tr>
</tbody>
</table>
<div class="note-ct">The incident of 18/08/2026 at cuongthai.com (build green, push green, swap green, then the API returned 502 for about seven minutes because of the wrong Dockerfile) is a strong story for "does a green build mean it runs?". On Azure the answer takes another form: warm up and health-check <em>before</em> switching where requests go. Quote the facts as recorded; do not add details.</div>
<p>When is a VPS plus a script still enough? One operator, one environment, no customer demanding an audit trail and approvals: a VPS + Compose + script is simple, cheap and you understand every line. Azure becomes worth it when several people touch the infrastructure, when permissions must differ per environment, when you need approvals and logs, or when the customer already uses Azure. Interviewers like to hear you state this boundary more than "Azure is better".</p>

<h3>The attacker's angle — and the rule "say only what you read"</h3>
<p>Take an interview question that was followed by a real incident: "How do you handle old test accounts in a tenant?" According to the MSRC (Microsoft Security Response Center) post of 19/01/2024, the group Microsoft calls Midnight Blizzard used password spray (trying one common password across many accounts) to get into a test account from an old tenant, not a production environment. Lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">2.4</a> read the source closely; do not tell anything beyond what that page says.</p>
<p>The lesson for <em>how you answer</em>: say clearly which part you read in the source and which part is your own reasoning. "I read the MSRC post; it says a test account from an old tenant was attacked by password spray; I have not read any other investigation" is a stronger answer than "I heard they leaked all the email". Defence at the level of your own work: inventory accounts/apps with test, tmp, legacy in the name; give each an owner and an expiry date; if there is no owner, report it, do not delete it yourself.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding details you guessed to a real incident.</strong> The interviewer may have read that page; one invented detail ruins the whole story. How to avoid it: tell only what the source page says, and use the phrase "according to the MSRC post…" so the listener knows you are quoting.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>What if you are asked something you do not know?</strong> Say "I have not done this"; then name the closest thing you have done and where you would look it up (which official page). Inventing an answer is usually dug out by the next "why".</li>
<li><strong>What if the interviewer asks in English?</strong> Keep sentences short and follow the four-step frame. You learned the terms in two languages at the end of this lesson; say each model answer aloud in English at least once.</li>
<li><strong>What if the customer uses AWS, not Azure?</strong> The frame still works: the comparison tables in earlier lessons exist precisely to translate both ways. Say "I studied both and compare them with Microsoft's official table" (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">lesson 1.1</a>).</li>
<li><strong>What if your lab blew through the budget?</strong> That is itself a story for question 6 — as long as you tell it truthfully: whether you had set an alert, when you noticed, how you deleted.</li>
</ul>

<h3>How it is done at work</h3>
<ul>
<li>An <strong>intern in the first week</strong> is usually given Reader or Contributor at <em>one resource group</em> of the customer's tenant, not the whole subscription. The first question worth asking: "which scope do I have access at, and who owns this resource group?".</li>
<li>Every resource in a resource group carries tags for owner, environment and cost code; Azure Policy enforces tags and blocks bad configurations (set up in lesson 1.5).</li>
<li>Permissions go to <em>groups</em>, not individuals; when someone leaves the project, removing them from the group removes their access.</li>
<li>Applications use managed identities; pipelines use service connections with workload identity federation; no secret sits in YAML.</li>
<li>Pipeline YAML lives in the repo and uses shared templates; production sits in an environment with approvals. Work items in Azure Boards are linked to commits/PRs so the customer can trace who changed what.</li>
<li>Budgets + alerts per subscription or resource group; the recipient is the team's mailing list, not one individual.</li>
</ul>

<h3>Interview questions you will get</h3>
<ol>
<li><strong>(Intern/fresher) How do a resource group and a subscription differ? Why do we need both?</strong> Model: a subscription is the big billing and permission boundary; a resource group is the lifecycle unit inside it; permissions and budgets assigned at one level apply downward. <em>Follow-up:</em> should dev and prod share a subscription or be split? — answer "it depends" and name two costs: splitting gives cleaner billing and permissions, sharing is simpler but easier to mix up. <em>Common mistake:</em> calling a subscription "an email account".</li>
<li><strong>(Fresher) The pipeline finished but the web app returns errors right after. What do you check first?</strong> Model: see which version is in which slot, read the instance log and health, compare with the smoke test; if the new version is broken, swap back to roll back first, investigate afterwards. <em>Follow-up:</em> what if the cause is the schema? — rolling back code does not roll back the schema; that is why migrations must be "expand" style. <em>Common mistake:</em> fixing directly on production before rolling back.</li>
<li><strong>(1–2 years) The pipeline lost access after someone "cleaned up" Entra ID. How do you find the cause?</strong> Model: walk the three layers (lesson 9.4): may the pipeline use the connection; does the identity still hold a role at that scope; does the token still match the federated credential (issuer/subject). Read the error before changing anything. <em>Follow-up:</em> how do you know which layer failed? — a federation error only shows at the token-exchange step, so read the message there, then compare the issuer/subject shown in Azure DevOps with the federated credential in Entra. <em>Common mistake:</em> creating a new client secret "to be quick".</li>
<li><strong>(3+ years) Design a zero-downtime deploy for an app with a breaking migration (renaming a column). What do you do?</strong> Model: split it into several deploys in an expand–switch–contract style: add the new column, write to both, move reads to the new column, and only drop the old one in a later deploy; each step can be swapped or rolled back independently. <em>Follow-up:</em> what if the middle step fails? — the old version can still read the old column, so rollback is safe. <em>Common mistake:</em> renaming the column and swapping in the same release.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>cau-tra-loi-mau.json</code> and replace the "yeu" set with YOUR OWN real answers to the six questions (say them aloud, then type them). Run <code>node 06-tu-cham.mjs</code> and edit until there are no "wrong claims" and each answer hits at least three of the four points.</li>
<li>Run <code>node 03-khong-downtime.mjs</code> twice. Note the number of failed requests in scenarios (a) and (b) on both runs; write one sentence explaining why the numbers differ between runs while the shape stays the same.</li>
<li>Edit <code>kiem-ke-mau.json</code> into an inventory of your own lab resource group (list only, taken from <code>az resource list</code> once you have an account), then run <code>05-cat-chi-phi.mjs</code>. Write a cost-cutting story in four beats and say which part is an estimate.</li>
<li>Do the <code>lab.sh</code> lab on your account, then run <code>lab-don.sh</code>.</li>
</ol><p><strong>Done when:</strong> you have (a) <code>06-tu-cham.mjs</code> printing <code>0 mệnh đề sai</code> (zero wrong claims) for your answer set, (b) a written explanation of the two runs in step 2, (c) a cost-cutting paragraph with before/after numbers and their sources (or clearly marked as an estimate), and (d) <code>az group exists --name rg-pv-lab</code> printing <code>false</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Resource group</span><span class="v">A management unit holding resources that share a lifecycle; every resource belongs to exactly one group.</span></div>
<div class="kv"><span class="k">Scope</span><span class="v">Where an assignment takes effect: management group, subscription, resource group or resource.</span></div>
<div class="kv"><span class="k">Service principal</span><span class="v">An application's identity in Entra ID; has a credential that you hold.</span></div>
<div class="kv"><span class="k">Managed identity</span><span class="v">A service principal that Azure issues and rotates for a resource; there is no secret to hold.</span></div>
<div class="kv"><span class="k">Deployment slot</span><span class="v">A separately running copy of the app, used to build and warm up a new version before a swap.</span></div>
<div class="kv"><span class="k">Warm-up</span><span class="v">Giving the new version a few requests so it is ready before real customers arrive.</span></div>
<div class="kv"><span class="k">Rollback</span><span class="v">Returning the system to the version before the incident; with slots it is a swap back.</span></div>
<div class="kv"><span class="k">Federated credential</span><span class="v">A declaration on an identity: "trust tokens from this issuer, this subject, this audience"; it replaces a secret.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Answer in four steps: a one-sentence definition, an example of your own, the trade-off, how you check — and say plainly what you have not done.</li>
<li>A resource group is a lifecycle and management unit, neither a network nor a region; every resource belongs to exactly one group.</li>
<li>Azure RBAC assigns a role at a scope, inherits downward, only adds up, and roles have no Deny; Entra roles differ from Azure roles.</li>
<li>A managed identity is a service principal managed by Azure with no secret to hold; only outside Azure do you need a service principal, preferably with a certificate or a federated credential.</li>
<li>Zero-downtime deploys are slot + warm-up + swap + rollback; a swap does not migrate the database, so schema changes must expand first.</li>
<li>A cost-cutting story needs a sourced before/after, one concrete action, and a way to prevent a repeat; do not boast a percentage without a source.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure RBAC overview</span><span class="lc-sub">Role assignment, scope, and the steps Azure takes to check access — the base for question 2.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Workload identity federation</span><span class="lc-sub">Why a pipeline token can be exchanged for Azure access with no secret — the base for questions 3 and 5.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Azure App Service documentation</span><span class="lc-sub">The App Service hub: deployment slots, health checks, configuration — the base for question 4.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/" target="_blank" rel="noopener">
  <span class="lc-ico">💸</span>
  <span class="lc-body"><span class="lc-title">Cost Management + Billing</span><span class="lc-sub">Cost analysis, budgets and alerts — the source of the numbers for question 6.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals</span><span class="lc-sub">Microsoft's official AWS-to-Azure comparison — for every 'in AWS it is…' question.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (01/2024)</span><span class="lc-sub">The source page for the incident in the attacker's-angle section; read it so you quote only what it says.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.2 · Câu hỏi phỏng vấn</span>
<h2>Sáu câu phỏng vấn Azure hay gặp — và cách có bằng chứng cho từng câu trả lời</h2>
<p class="lead">Bạn sắp nộp đơn Intern DevOps ở một công ty outsourcing có dự án dùng Azure. Phỏng vấn viên hiếm khi đọc định nghĩa; họ hỏi vài câu rồi hỏi "vì sao" để xem bạn đã tự làm chưa. Bài này gom sáu câu hay gặp nhất — resource group, Azure RBAC so với AWS IAM, service principal so với managed identity, deploy không downtime trên App Service, pipeline không lưu bí mật, và "kể một lần cắt chi phí". Mỗi câu có câu trả lời mẫu ngắn, câu đào sâu, lỗi hay gặp, và một thứ bạn tự chạy để có bằng chứng.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-11-2-cau-hoi/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-11-2-cau-hoi/</code> rồi gõ.</p></div>

<h3>Buổi phỏng vấn thử (tình huống giả định)</h3>
<p>Một chị kỹ sư của công ty outsourcing mở đầu: "Dự án khách hàng của bọn chị chạy trên Azure và Azure DevOps. Em giải thích resource group đi." Bạn đáp: "Dạ, là nhóm chứa tài nguyên." Rồi im. Chị hỏi tiếp: "Vì sao không bỏ hết vào một nhóm cho gọn?" Bạn ấp úng. Chị chuyển câu: "Em có kinh nghiệm Azure chưa?" Bạn nói: "Dạ chưa."</p>
<p>Câu trả lời "chưa" không làm bạn trượt. Điều làm bạn mất điểm là <strong>dừng ở định nghĩa</strong> và <strong>không biết nối với việc mình đã làm</strong>. Bạn có sẵn nền: đã tự vận hành cuongthai.com trên một VPS, đã học AWS (IAM, VPC, Secrets Manager, OIDC). Bài này dạy bạn nối nền đó sang Azure bằng lời nói thật, có bằng chứng.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Interview Prep 2.2 — Câu chuyện STAR từ dự án của bạn</a> (Situation – Task – Action – Result: bối cảnh, nhiệm vụ, hành động, kết quả) và <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3 — Kể về thất bại và sự cố</a>. Bài này không dạy lại cách kể chuyện; nó cho bạn nội dung kỹ thuật Azure để bỏ vào các khung đó.</p></div>

<h3>Khung trả lời bốn bước, và bản đồ sáu câu</h3>
<p>Mỗi câu kỹ thuật trả lời được trong khoảng nửa phút theo bốn bước. Không phải công thức thần kỳ, chỉ là cách tránh "đọc định nghĩa rồi im":</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Một câu định nghĩa</span><span class="lz-d">"X là … dùng để …". Ngắn, đúng, không thêm chi tiết mình chưa chắc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Một ví dụ của bạn</span><span class="lz-d">Một việc bạn đã làm (hoặc đã chạy ở lab): tên thật, lệnh thật.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đánh đổi</span><span class="lz-d">Khi nào KHÔNG dùng, hoặc cái giá phải trả. Đây là chỗ phân biệt người hiểu với người thuộc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cách kiểm</span><span class="lz-d">"Em kiểm bằng lệnh/trang nào" — và nói rõ phần nào em chưa làm.</span></div>
</div>
<p>Sáu câu của bài, kèm bài đã dạy phần kiến thức và mức độ thường gặp (mức là nhận định chung, không phải thống kê):</p>
<table>
<thead><tr><th>Câu</th><th>Bạn sẽ gặp ở mức</th><th>Kiến thức nằm ở</th><th>Bằng chứng bạn tự làm</th></tr></thead>
<tbody>
<tr><td>1. Resource group là gì?</td><td>Intern/fresher</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">1.2</a></td><td>Lab: tag + khoá xoá (<code>lab.sh</code>)</td></tr>
<tr><td>2. Azure RBAC khác AWS IAM thế nào?</td><td>Fresher → 1–2 năm</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2</a></td><td>Lab: role ở một resource group</td></tr>
<tr><td>3. Service principal khác managed identity?</td><td>Intern → 1–2 năm</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">2.1</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3</a></td><td>Chạy thử 1 (bảng chọn)</td></tr>
<tr><td>4. Deploy không downtime trên App Service?</td><td>Fresher → 3+ năm</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3</a></td><td>Chạy thử 2 (đo lỗi khi deploy)</td></tr>
<tr><td>5. Pipeline deploy lên Azure mà không lưu bí mật?</td><td>1–2 năm</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">9.5</a></td><td>Chạy thử 3 (soi YAML)</td></tr>
<tr><td>6. Kể một lần bạn cắt chi phí</td><td>Mọi mức</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a></td><td>Chạy thử 4 (phép tính ước lượng)</td></tr>
</tbody>
</table>

<h3>Câu 1 — "Resource group là gì?"</h3>
<p>Liên tưởng: <strong>resource group (nhóm tài nguyên) là cái thùng đồ của một dự án</strong>. Cái gì sống chung, chết chung thì bỏ chung một thùng; vứt thùng là vứt hết. Bạn đã học kỹ ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">1.2</a>; ở đây chỉ gói lại để nói thành lời.</p>
<table>
<thead><tr><th>Ý</th><th>AWS (bạn đã học)</th><th>Azure</th></tr></thead>
<tbody>
<tr><td>Ranh giới thanh toán + cô lập chính (đơn vị cấp phát và tính tiền)</td><td>Account (được gom dưới AWS Organization)</td><td>Subscription (hợp đồng điện nước của từng phòng); phía trên có <strong>management group</strong> gom nhiều subscription, trên cùng là tenant</td></tr>
<tr><td>Nhóm theo vòng đời</td><td>Không bắt buộc; gần nhất là một CloudFormation stack (xoá stack là xoá tài nguyên của nó)</td><td><strong>Bắt buộc:</strong> mọi tài nguyên nằm trong đúng một resource group</td></tr>
<tr><td>Nhóm theo nhãn</td><td>AWS Resource Groups (nhóm theo tag để xem và thao tác)</td><td>Tag (nhãn <code>owner</code>, <code>env</code>…) — không tự thừa kế từ resource group xuống tài nguyên</td></tr>
</tbody>
</table>
<p><strong>Câu trả lời mẫu (30 giây):</strong> "Resource group là nhóm logic chứa các tài nguyên Azure có chung vòng đời, ví dụ web app, cơ sở dữ liệu và Key Vault của một môi trường. Mỗi tài nguyên thuộc đúng một nhóm; nhóm không lồng nhau. Em gán quyền, tag và ngân sách theo nhóm, và xoá nhóm là xoá hết bên trong. Trong lab em đặt một khoá chống xoá lên nhóm rồi thử xoá, lệnh bị chặn."</p>
<p><strong>Đào sâu hay gặp:</strong> "Vì sao không bỏ hết vào một nhóm?" — vì quyền, tag, ngân sách và việc xoá đều đi theo nhóm: dev và prod chung một nhóm thì không gán được quyền khác nhau gọn gàng, và xoá dev có thể cuốn cả prod. "Resource group có phải region không?" — không: nhóm có một vị trí (nơi lưu siêu dữ liệu của nhóm), còn tài nguyên bên trong có thể nằm ở vùng khác. "Có phải ranh giới mạng?" — không; hai tài nguyên ở hai nhóm vẫn nói chuyện được nếu mạng cho phép.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nói "resource group giống VPC" hoặc "giống region".</strong> Cả hai đều sai: nhóm không quyết định mạng và không quyết định vùng chạy. Nó chỉ là đơn vị quản lý (quyền, tag, ngân sách, vòng đời). Cách tránh: khi nghe "giống cái gì bên AWS", hãy tự hỏi "nó có xoá chung, gán quyền chung không?" — nếu có thì nghĩ tới stack/tag, không phải VPC.</p></div>

<h3>Câu 2 — "Azure RBAC khác AWS IAM thế nào?"</h3>
<p>Liên tưởng: Azure RBAC (kiểm soát truy cập theo vai trò) là <strong>thẻ từ mở đúng phòng; cấp ở tầng trên thì mở được mọi phòng tầng dưới</strong>. Chi tiết và mô phỏng nằm ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2</a>; bạn hãy chạy lại demo ở đó khi ôn.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-1-khai-niem">Cloud AWS 1.1 — User, group, role và policy</a>: IAM cấp quyền bằng policy JSON (Effect, Action, Resource), mặc định từ chối, Deny tường minh luôn thắng. Câu 2 là hỏi bạn Azure khác chỗ nào.</p></div>
<table>
<thead><tr><th></th><th>AWS IAM</th><th>Azure RBAC</th></tr></thead>
<tbody>
<tr><td>Một "gán quyền" gồm</td><td>Policy gắn vào user/group/role (hoặc vào tài nguyên)</td><td>Principal + role + <strong>scope</strong> (phạm vi): "ai làm gì, ở đâu"</td></tr>
<tr><td>"Ở đâu"</td><td>Nằm trong nội dung policy (Resource)</td><td>Là một phần của gán quyền; kế thừa xuống: management group → subscription → resource group → tài nguyên</td></tr>
<tr><td>Chặn dứt khoát</td><td>Deny tường minh thắng mọi Allow</td><td>Role không có Deny; các gán quyền <strong>cộng dồn</strong>. Muốn chặn thì bỏ quyền, dùng Azure Policy hoặc lock</td></tr>
<tr><td>Hai loại "quyền"</td><td>Một hệ IAM</td><td>Azure role (tài nguyên) tách khỏi Entra role (người dùng, app, tenant)</td></tr>
</tbody>
</table>
<p><strong>Câu trả lời mẫu:</strong> "IAM viết luật Allow/Deny trong policy JSON và Deny thắng. Azure RBAC gán một role có tên cho một principal ở một scope; quyền kế thừa xuống các tầng dưới và các gán chỉ cộng dồn, role không có Deny. Em còn phân biệt Entra role, quản lý người dùng và app, với Azure role, quản lý tài nguyên."</p>
<p><strong>Đào sâu:</strong> "Muốn chặn một hành động thì làm gì?" — bỏ quyền thừa, gán ở scope thấp hơn, dùng Azure Policy (chặn cấu hình) hoặc lock (chặn xoá/sửa). Deny assignment (gán từ chối) có tồn tại nhưng do Azure tạo ra trong một số tính năng, bạn không tự viết. "Contributor có gán quyền cho người khác được không?" — không; đó là việc của Owner (hoặc role có quyền ghi vào <code>Microsoft.Authorization</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nói "NotActions là Deny" hoặc "Global Administrator là Owner".</strong> NotActions chỉ là "trừ ra khỏi role này"; nếu một gán khác cho phép thì vẫn được. Global Administrator là Entra role, Owner là Azure role: hai thế giới quyền khác nhau. Cách tránh: nhắc "cộng dồn" và "hai loại role" trong câu trả lời.</p></div>

<h3>Câu 3 — "Service principal khác managed identity thế nào?"</h3>
<p>Liên tưởng: <strong>service principal (danh tính ứng dụng trong Entra ID) là thẻ của nhà thầu</strong> — có người phải giữ thẻ, thẻ có mật khẩu hoặc chứng chỉ, hết hạn thì phải đổi. <strong>Managed identity (danh tính do Azure quản lý) là thẻ ra vào gắn liền với chiếc máy</strong> — không ai cầm chìa trong túi; Azure tự cấp và tự xoay. Về bản chất, managed identity cũng là một service principal, nhưng là loại đặc biệt do Azure quản lý.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">Cloud AWS 1.5 — Role và thông tin xác thực tạm (STS)</a>: role cho EC2/Lambda cấp khoá tạm thời, không để khoá dài hạn trong mã. Managed identity là cùng ý tưởng ở Azure.</p></div>
<p>Chi tiết (system-assigned, user-assigned, xin token ra sao) ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>.</p>
<p><strong>Câu trả lời mẫu:</strong> "Cả hai là danh tính cho ứng dụng, không phải cho người. Service principal có credential (secret hoặc chứng chỉ) do mình giữ và xoay. Managed identity là service principal do Azure quản lý, gắn với một tài nguyên Azure, nên không có bí mật nào để lưu. Có system-assigned (gắn vòng đời với tài nguyên) và user-assigned (tạo riêng, gắn được vào nhiều nơi). Với app chạy trên Azure em dùng managed identity; service principal chỉ khi chạy ngoài Azure, và khi đó ưu tiên chứng chỉ hoặc federated credential hơn client secret."</p>
<p>Câu hỏi thật sự là <em>chọn cái nào trong tình huống nào</em>. Chạy thử bước 1 là một bảng tra do bài tự lập để bạn luyện phản xạ.</p>

<h3>Chạy thử từng bước 1 — chọn loại danh tính theo nơi code chạy</h3>
<p>Tạo hai tệp trong thư mục làm việc: <code>tinh-huong-danh-tinh.json</code> (năm tình huống, mỗi cái có trường <code>chay-o</code>) và <code>02-chon-danh-tinh.mjs</code>. Phần lõi của chương trình là một hàm <code>chon</code>:</p>
<pre><code class="language-javascript">function chon(s) {
  switch (s['chay-o']) {
    case 'tai-nguyen-azure':
      return { loai: 'managed identity (system hoặc user-assigned)', biMat: 'không có', vi: 'Azure cấp token cho tài nguyên; không ai cầm khoá' };
    case 'azure-devops':
      return { loai: 'service connection + workload identity federation (app registration hoặc user-assigned MI)', biMat: 'không có', vi: 'Azure DevOps xin token ngắn hạn, Entra tin theo issuer/subject/audience' };
    case 'github-actions':
      return { loai: 'federated credential (OIDC) trên app registration hoặc user-assigned MI', biMat: 'không có', vi: 'GitHub phát token OIDC mỗi lượt chạy; subject khớp repo/nhánh/environment' };
    case 'ngoai-azure':
      return s['co-oidc']
        ? { loai: 'service principal + federated credential', biMat: 'không có', vi: 'nơi chạy có nhà phát hành OIDC' }
        : { loai: 'service principal (ưu tiên chứng chỉ hơn client secret)', biMat: 'CÓ: chứng chỉ hoặc secret, phải xoay + giấu', vi: 'ngoài Azure không có "máy" để Azure gắn danh tính' };
    case 'laptop':
      return { loai: 'danh tính của chính em (az login), KHÔNG tạo service principal', biMat: 'không có (đăng nhập bằng tài khoản của chính em)', vi: 'script thử nghiệm chạy dưới quyền của người chạy' };
    default:
      return { loai: '?', biMat: '?', vi: '?' };
  }
}</code></pre>
<p>Chạy <code>node 02-chon-danh-tinh.mjs</code>:</p>
<div class="out">BẢNG TRA TỰ LẬP — không phải output của Azure

S1. Web LabFlow chạy trên App Service cần đọc secret trong Key Vault
   dùng : managed identity (system hoặc user-assigned)
   bí mật phải lưu: không có
   vì sao: Azure cấp token cho tài nguyên; không ai cầm khoá

S2. Pipeline Azure DevOps deploy LabFlow vào resource group rg-labflow-dev
   dùng : service connection + workload identity federation (app registration hoặc user-assigned MI)
   bí mật phải lưu: không có
   vì sao: Azure DevOps xin token ngắn hạn, Entra tin theo issuer/subject/audience

S3. Workflow GitHub Actions của đội khách hàng deploy lên Azure
   dùng : federated credential (OIDC) trên app registration hoặc user-assigned MI
   bí mật phải lưu: không có
   vì sao: GitHub phát token OIDC mỗi lượt chạy; subject khớp repo/nhánh/environment

S4. Một VPS ngoài Azure (kiểu cuongthai.com) cần ghi file lên Blob Storage
   dùng : service principal (ưu tiên chứng chỉ hơn client secret)
   bí mật phải lưu: CÓ: chứng chỉ hoặc secret, phải xoay + giấu
   vì sao: ngoài Azure không có "máy" để Azure gắn danh tính

S5. Em chạy thử script ở laptop để xem danh sách resource group
   dùng : danh tính của chính em (az login), KHÔNG tạo service principal
   bí mật phải lưu: không có (đăng nhập bằng tài khoản của chính em)
   vì sao: script thử nghiệm chạy dưới quyền của người chạy

Tình huống còn phải giữ bí mật sống lâu: S4 (trên tổng 5)</div>
<div class="callout warn"><p><strong>Đây là bảng tra tự lập, không phải output của Azure.</strong> Quy tắc lấy từ các trang tài liệu Microsoft đã nêu ở bài 2.1, 2.3 và 9.4; chương trình chỉ in lại để bạn thấy cái khuôn trả lời: "chạy ở đâu → loại danh tính → còn bí mật nào phải giữ". Chỉ <strong>S4</strong> (VPS ngoài Azure, giống cuongthai.com) còn phải giữ bí mật sống lâu.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "managed identity dùng được mọi nơi".</strong> Managed identity chỉ có ở tài nguyên Azure hỗ trợ nó. Script chạy ở laptop dùng danh tính của chính bạn (<code>az login</code>); code ở VPS ngoài Azure cần service principal. Tạo service principal có secret cho một script thử nghiệm ở laptop là cách tự tạo ra thứ phải dọn sau này.</p></div>

<h3>Câu 4 — "Deploy không downtime trên App Service?"</h3>
<p>Liên tưởng: App Service là căn hộ dịch vụ — bạn chỉ mang đồ đến ở. <strong>Deployment slot (khe triển khai) là phòng chờ dựng sẵn đồ đạc rồi đổi biển số phòng</strong>: khách vẫn ở phòng cũ cho tới đúng lúc đổi biển. Cơ chế, danh sách "cái gì đi theo khi swap", và lab tạo slot nằm ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3</a>. Bài này chỉ dạy cách <em>nói</em> về nó và cách <em>đo</em> nó.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Deploy vào slot staging</span><span class="lz-d">Bản mới chạy ở một hostname riêng; production chưa bị đụng.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Làm nóng + kiểm</span><span class="lz-d">Gọi vài route cốt lõi (smoke test); khi swap, Azure cũng chờ instance sẵn sàng.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Swap</span><span class="lz-d">Chuyển nơi nhận request; bản cũ nằm lại ở staging.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Quan sát, rồi quyết</span><span class="lz-d">Ổn thì giữ; hỏng thì swap lại đúng hai slot để rollback (quay về bản cũ).</span></div>
</div>
<p><strong>Câu trả lời mẫu:</strong> "Em dùng deployment slot. Pipeline deploy vào slot staging, em chạy smoke test và để instance làm nóng, rồi swap vào production; sự cố thì swap lại để rollback. Slot cần bậc giá hỗ trợ. Swap chỉ đổi nơi nhận request, không đổi dữ liệu, nên migration cơ sở dữ liệu phải tương thích với cả hai phiên bản: thêm cột trước, bỏ cột sau."</p>
<p>Câu cuối ("migration phải tương thích hai phiên bản") là chỗ phân biệt người từng deploy thật. Bạn có một sự cố thật để kể: ngày 03/07/2026 hai lượt deploy tự chạy đua nhau, feed trả lỗi 500 vì <strong>schema CSDL đi sau ảnh mới</strong> (sự cố có trong sổ ghi vận hành của cuongthai.com). Slot không cứu được lỗi kiểu này; thứ cứu là thứ tự: mở rộng schema trước, đổi code sau.</p>

<h3>Chạy thử từng bước 2 — đo xem "downtime" là bao nhiêu</h3>
<p>Đừng chỉ nói "không downtime" — đo. Chương trình <code>03-khong-downtime.mjs</code> dựng một "front end" (cổng 20450) chuyển request tới hai instance (cổng 20451/20452), rồi một vòng lặp gọi front end mỗi 10 ms và đếm lỗi trong lúc deploy. Router và hai kịch bản đầu:</p>
<pre><code class="language-javascript">function makeFront() {
  const st = { target: A };
  const srv = http.createServer((req, res) =&gt; {
    const up = http.request({ host: '127.0.0.1', port: st.target, path: req.url, agent: false, timeout: 300 }, (r) =&gt; {
      res.writeHead(r.statusCode, r.headers); r.pipe(res);
    });
    up.on('error', () =&gt; { res.writeHead(502); res.end('bad gateway'); });
    up.end();
  });
  servers.add(srv);
  return { st, listen: () =&gt; new Promise((r) =&gt; srv.listen(FRONT, '127.0.0.1', r)) };
}</code></pre>
<pre><code class="language-javascript">await chay('(a) Đè tại chỗ: tắt v1, bật v2 (khởi động mất 400 ms)', async (front, go) =&gt; {
  const v1 = makeApp('v1', A, 0); await v1.start(); go(); await sleep(200);
  await v1.stop(); const v2 = makeApp('v2', A, 400); await v2.start(); await sleep(300);
});

await chay('(b) Slot: dựng v2 ở staging, làm nóng, rồi mới chuyển hướng', async (front, go) =&gt; {
  const v1 = makeApp('v1', A, 0); await v1.start(); go(); await sleep(200);
  const v2 = makeApp('v2', B, 400); await v2.start(); await warmUp(v2);
  front.target = B; await sleep(300);
});</code></pre>
<p>Chạy <code>node 03-khong-downtime.mjs</code> (mất khoảng 5 giây; tự đóng mọi server):</p>
<div class="out">MÔ PHỎNG (không phải Azure App Service thật) — ý theo trang "Set up staging environments in Azure App Service"
đo trên máy soạn (macOS arm64, Node 26.8.1) — một lần chạy, máy bạn sẽ khác

(a) Đè tại chỗ: tắt v1, bật v2 (khởi động mất 400 ms)
   request: 71, thành công: 39, lỗi: 32, đoạn lỗi liên tục dài nhất ≈ 387 ms, bản trả lời: {"v1":15,"v2":24}
(b) Slot: dựng v2 ở staging, làm nóng, rồi mới chuyển hướng
   request: 72, thành công: 72, lỗi: 0, đoạn lỗi liên tục dài nhất ≈ 0 ms, bản trả lời: {"v1":48,"v2":24}
(c) Chuyển hướng NGAY khi v2 còn đang khởi động (bỏ làm nóng)
   request: 67, thành công: 37, lỗi: 30, đoạn lỗi liên tục dài nhất ≈ 387 ms, bản trả lời: {"v1":16,"v2":21}
(d) Chuyển sang v2 rồi quay lại v1 (rollback = chuyển lại, v1 vẫn còn sống)
   request: 55, thành công: 55, lỗi: 0, đoạn lỗi liên tục dài nhất ≈ 0 ms, bản trả lời: {"v1":42,"v2":13}
(e) Swap xong, nhưng v2 cần cột "note" mà CSDL chưa có (sau ~120 ms mới quay lại v1)
   request: 45, thành công: 36, lỗi: 9, đoạn lỗi liên tục dài nhất ≈ 97 ms, bản trả lời: {"v1":36}
(f) Thêm cột "note" TRƯỚC (v1 không dùng cột này), rồi mới swap
   request: 48, thành công: 48, lỗi: 0, đoạn lỗi liên tục dài nhất ≈ 0 ms, bản trả lời: {"v1":29,"v2":19}

(tổng thời gian chạy ≈ 4.9 s)</div>
<div class="callout warn"><p><strong>Mô phỏng, không phải App Service thật.</strong> Chương trình giữ đúng ý của trang deployment slot (dựng và làm nóng ở slot riêng, rồi chỉ chuyển nơi nhận request, bản cũ còn đó để quay lại) và BỎ QUA cài đặt dính slot, khởi động lại instance, và định tuyến thật của Azure. Số đo là <strong>một lần chạy trên máy soạn (macOS arm64, Node 26.8.1)</strong>; máy bạn sẽ ra số khác, nhưng hình dạng thì giống: (a) và (c) có một đoạn lỗi liên tục xấp xỉ thời gian khởi động 400 ms, (b), (d), (f) không lỗi.</p></div>
<p>Đọc kết quả: (a) đè tại chỗ làm khách thấy lỗi suốt thời gian bản mới khởi động. (b) làm nóng rồi mới chuyển thì không lỗi nào. (c) chuyển ngay khi bản mới chưa sẵn sàng thì lỗi y như (a) — slot không phép màu, <em>làm nóng</em> mới là phần quan trọng. (d) rollback chỉ là chuyển lại vì bản cũ vẫn sống. (e) là bài học về cơ sở dữ liệu: swap xong không lỗi kết nối nào, nhưng bản mới đòi một cột chưa có nên mọi request trả 500 cho tới lúc quay lại. (f) thêm cột trước (bản cũ không dùng cột đó) rồi mới swap thì êm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "swap là xong, CSDL tự theo".</strong> Swap không migrate cơ sở dữ liệu và không đổi dữ liệu. Nếu bản mới cần schema mới, hãy migrate theo kiểu "mở rộng" (thêm, chưa xoá/đổi tên) trước khi swap, và chỉ dọn phần cũ ở lần deploy sau, khi chắc chắn không rollback về bản cũ nữa. Một cuộc phỏng vấn 3+ năm gần như chắc chắn đào vào đây.</p></div>
<p>Lệnh cho người học (cần app và slot đã dựng ở lab bài 4.3; cũng tính tiền theo bậc giá bạn chọn, nhớ dọn):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LOẠI 2 — lệnh cho NGƯỜI HỌC (cần app + slot staging đã dựng ở lab bài 4.3; tính tiền theo bậc giá bạn chọn).
set -euo pipefail
RG="rg-labflow-dev"
APP="tên-app-của-bạn"

# Đưa bản đã làm nóng ở staging lên production
az webapp deployment slot swap --resource-group "$RG" --name "$APP" --slot staging --target-slot production

# Rollback = swap lại đúng hai slot (staging lúc này đang giữ bản cũ)
az webapp deployment slot swap --resource-group "$RG" --name "$APP" --slot staging --target-slot production</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh swap đầu chạy xong không báo lỗi; mở hostname của production thấy bản mới. Chạy lại lệnh y hệt thì production trở về bản cũ (staging giữ bản mới). <strong>Đạt khi:</strong> bạn đổi qua lại được hai lần và nói đúng bản nào đang ở slot nào sau mỗi lần.</p></div>

<h3>Câu 5 — "Pipeline deploy lên Azure mà không lưu bí mật?"</h3>
<p>Liên tưởng: <strong>service connection (kết nối dịch vụ) có workload identity federation (liên kết danh tính khối lượng công việc) là giấy uỷ quyền có hạn</strong> thay cho việc đưa luôn chìa khoá. Pipeline không cầm mật khẩu; mỗi lượt chạy nó xin một giấy ngắn hạn, và Entra ID chỉ cấp khi giấy khớp những điều đã đăng ký trước (issuer: bên phát; subject: tên khối lượng công việc; audience: đối tượng nhận). Chi tiết ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4</a>; bên GitHub cùng cơ chế OIDC đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">Cloud AWS 1.6</a>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pipeline chạy một job deploy</div><div class="lz-nsub">Task Azure ghi tên service connection (<code>azureSubscription: sc-labflow-dev</code>), không ghi mật khẩu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Azure DevOps xin token cho khối lượng công việc này</div><div class="lz-nsub">Token ngắn hạn mang issuer, subject, audience của chính lượt chạy.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Entra ID đối chiếu với federated credential</div><div class="lz-nsub">Khớp chính xác (không ký tự đại diện) thì đổi lấy access token của danh tính Azure.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Azure RBAC quyết định làm được gì</div><div class="lz-nsub">Danh tính chỉ có role (ví dụ Contributor) ở scope đã gán — nên gán ở một resource group, không ở subscription.</div></div></div>
</div>
<p><strong>Câu trả lời mẫu:</strong> "Em dùng service connection kiểu workload identity federation. Trong YAML chỉ có tên connection; Azure DevOps xin token ngắn hạn cho mỗi lượt chạy và Entra kiểm issuer, subject, audience với federated credential đã đăng ký. Danh tính chỉ có quyền tối thiểu ở một resource group, và stage production nằm trong một environment có duyệt. Nhờ vậy không có secret nào phải lưu hay xoay."</p>
<p><strong>Đào sâu:</strong> "Vậy ai dùng được connection đó?" — ba lớp độc lập: pipeline nào được phép dùng connection, danh tính được làm gì ở Azure, và token có hợp lệ không (bài 9.4). "Lỡ ai đó sửa YAML trỏ production?" — environment có Approvals and checks (duyệt, kiểm tra) chặn trước khi stage chạy (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">9.5</a>), và nhánh/PR được bảo vệ.</p>

<h3>Chạy thử từng bước 3 — soi hai pipeline</h3>
<p>Phần quan trọng của bản "tốt" (<code>azure-pipelines-tot.yml</code>): hai stage cuối, chỉ có <em>tên</em> connection và một environment cho production:</p>
<pre><code class="language-yaml">  - stage: DeployStaging
    dependsOn: Build
    jobs:
      - deployment: deploy_staging
        environment: labflow-staging
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureWebApp@1
                  inputs:
                    azureSubscription: sc-labflow-dev
                    appType: webAppLinux
                    appName: app-labflow-dev
                    resourceGroupName: rg-labflow-dev
                    deployToSlotOrASE: true
                    slotName: staging
                    package: $(Pipeline.Workspace)/drop/app.zip

  - stage: SwapProduction
    dependsOn: DeployStaging
    jobs:
      - deployment: swap_prod
        environment: labflow-prod
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureAppServiceManage@0
                  inputs:
                    azureSubscription: sc-labflow-dev
                    Action: Swap Slots
                    WebAppName: app-labflow-dev
                    ResourceGroupName: rg-labflow-dev
                    SourceSlot: staging
                    SwapWithProduction: true</code></pre>
<p>Bản "xấu" (<code>azure-pipelines-xau.yml</code>) là kiểu bạn sẽ gặp ở dự án thừa kế: bí mật nằm trong biến và trong lệnh đăng nhập. Chương trình <code>04-soi-pipeline.mjs</code> đọc cả hai tệp bằng <code>js-yaml</code> và kiểm năm luật tự đặt:</p>
<pre><code class="language-javascript">  // R1: biến có tên giống bí mật mà giá trị nằm thẳng trong YAML
  for (const [k, v] of Object.entries(doc.variables ?? {})) if (/SECRET|PASSWORD|TOKEN|KEY/i.test(k) &amp;&amp; typeof v === 'string') loi.push(&#96;R1 biến "&#36;{k}" mang giá trị ngay trong YAML&#96;);
  // gom mọi step
  const steps = [];
  for (const s of stages) for (const j of s.jobs ?? []) {
    const lst = j.steps ?? j.strategy?.runOnce?.deploy?.steps ?? [];
    for (const st of lst) steps.push({ stage: s.stage, job: j, st });
  }
  // R2: đăng nhập service principal bằng mật khẩu trong script
  for (const { stage, st } of steps) if (typeof st.script === 'string' &amp;&amp; /az login .*--service-principal/.test(st.script)) loi.push(&#96;R2 stage &#36;{stage}: "az login --service-principal" trong script&#96;);
  // R3: task Azure phải đi qua service connection
  for (const { stage, st } of steps) if (st.task &amp;&amp; /^Azure/.test(st.task) &amp;&amp; !st.inputs?.azureSubscription) loi.push(&#96;R3 stage &#36;{stage}: task &#36;{st.task} thiếu azureSubscription&#96;);
  // R4: đổi production phải qua deployment job có environment (để gắn Approvals and checks)
  for (const s of stages) for (const j of s.jobs ?? []) {
    const chạmProd = JSON.stringify(j).match(/swap|SwapWithProduction/i);
    if (chạmProd &amp;&amp; !(j.deployment &amp;&amp; j.environment)) loi.push(&#96;R4 stage &#36;{s.stage}: đụng production mà không dùng deployment job + environment&#96;);
  }
  // R5: có stage test trước stage deploy
  if (!stages.some((s) =&gt; (s.jobs ?? []).some((j) =&gt; JSON.stringify(j.steps ?? []).includes('npm test')))) loi.push('R5 không thấy bước test');</code></pre>
<p>Chạy <code>node 04-soi-pipeline.mjs</code>:</p>
<div class="out">MÔ PHỎNG — lint tự lập bằng js-yaml (không phải Azure DevOps thật)

== azure-pipelines-tot.yml
   stage theo thứ tự chạy: Build -&gt; DeployStaging -&gt; SwapProduction
   ✓ không vi phạm luật nào trong 5 luật

== azure-pipelines-xau.yml
   stage theo thứ tự chạy: All
   ✗ R1 biến "AZURE_CLIENT_SECRET" mang giá trị ngay trong YAML
   ✗ R2 stage All: "az login --service-principal" trong script
   ✗ R4 stage All: đụng production mà không dùng deployment job + environment</div>
<div class="callout warn"><p><strong>Mô phỏng/lint tự lập, không phải công cụ của Azure DevOps.</strong> Năm luật là do bài tự đặt từ các trang service connection và environment. <strong>R4 khớp theo từ khoá</strong> (<code>swap</code>/<code>SwapWithProduction</code> ở bất kỳ đâu trong JSON của job), nên có thể báo nhầm (job có slot hay biến tên "swap") hoặc sót; người thật vẫn phải mở environment và xem Approvals. Nó cũng bỏ qua template, biểu thức <code>&#36;{{ }}</code>, và cả "Approvals and checks" — thứ cấu hình ở giao diện, <em>không nằm trong YAML</em>. Nghĩa là YAML qua lint chưa chứng minh production được duyệt: bạn phải mở environment trên Azure DevOps để xem. Cú pháp <code>azure-pipelines-tot.yml</code> chưa được Azure DevOps phân tích ở đây (máy soạn không có tổ chức Azure DevOps); hãy dán vào pipeline của bạn và xem editor có báo lỗi không. Tên task và input (<code>AzureWebApp@1</code>, <code>AzureAppServiceManage@0</code>) theo trang tài liệu task, đọc ở bài 4.3.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi đánh dấu biến là secret là đủ".</strong> Biến secret trong pipeline vẫn là bí mật <em>sống lâu</em>: ai có quyền sửa pipeline hoặc một bước độc hại in nó ra là mất. Federation bỏ hẳn thứ cần giấu. Cách tránh: chuyển sang workload identity federation; nếu bắt buộc còn secret, đặt hạn ngắn, lưu ở Key Vault và có lịch xoay.</p></div>

<h3>Câu 6 — "Kể một lần bạn cắt chi phí"</h3>
<p>Câu này không kiểm kiến thức dịch vụ; nó kiểm xem bạn có <strong>đo trước, làm, đo sau, và chặn tái diễn</strong> hay không. Khung bốn nhịp (là STAR đã học ở Interview Prep, đặt theo nghề vận hành):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đo trước</span><span class="lz-t">Có con số và nguồn</span><span class="lz-d">Cost analysis, hoá đơn, hoặc bản kiểm kê. "Tốn nhiều" không phải con số.</span></div>
<div class="lz-step"><span class="lz-k">Tìm</span><span class="lz-t">Nguyên nhân cụ thể</span><span class="lz-d">Tài nguyên mồ côi, chạy 24/7 không cần, bậc giá quá lớn, thiếu tag nên không biết hỏi ai.</span></div>
<div class="lz-step"><span class="lz-k">Làm</span><span class="lz-t">Một hành động, có kiểm chủ</span><span class="lz-d">Hỏi chủ trước khi xoá; làm ở dev trước prod; ghi lại đã đổi gì.</span></div>
<div class="lz-step"><span class="lz-k">Chặn</span><span class="lz-t">Ngân sách, tag, policy</span><span class="lz-d">Để lần sau có cảnh báo và có người nhận, không phụ thuộc trí nhớ.</span></div>
</div>
<p>Bạn có một chuyện thật để làm khung (đã kể ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>): trong cuongthai.com, việc AI chạy nền từng <strong>bị quên một biến, nên mỗi sáng tự sinh bài và tự tính tiền</strong>. Cách bạn sửa: việc AI chạy nền <strong>mặc định tắt</strong>, có trần token theo người mỗi ngày và trần tiền theo ngày hai mức (mềm cắt việc nền, cứng cắt tất cả). Kể chuyện này theo bốn nhịp là một câu trả lời thật; <strong>đừng thêm con số bạn chưa có</strong>, và nói rõ chi phí ghi sổ là ước lượng.</p>
<p>Nếu phỏng vấn viên hỏi riêng về Azure, nói thật: "Em chưa cắt chi phí trên Azure ở dự án thật. Trong lab, em kiểm kê một resource group mẫu và tìm được các loại này, rồi đặt ngân sách có cảnh báo." Rồi dùng phép tính dưới.</p>

<h3>Chạy thử từng bước 4 — phép tính cắt chi phí trên một bản kiểm kê mẫu</h3>
<p>Đây là <strong>phép tính ước lượng, không có giá thật</strong>: <code>kiem-ke-mau.json</code> liệt kê tám tài nguyên với số "đv" (đơn vị giả định mỗi tháng) do bài tự đặt; giá Azure thật bạn đọc ở trang giá và Cost analysis. Chương trình áp năm luật tìm lãng phí:</p>
<pre><code class="language-javascript">for (const r of tt) {
  if (r.loai === 'vm' &amp;&amp; r.trangThai === 'Stopped') kq.push({ r, viec: 'Stopped (chưa deallocate): vẫn tính phần cứng -&gt; deallocate hoặc xoá', tietKiem: r.donVi });
  if (r.loai === 'disk' &amp;&amp; r.gan === false) kq.push({ r, viec: 'Đĩa không gắn máy nào -&gt; hỏi chủ, snapshot nếu cần, rồi xoá', tietKiem: r.donVi });
  // Chỉ IP Standard (static) chưa gắn mới tính tiền; Basic/dynamic chưa gắn thì không -&gt; không tính vào tiết kiệm. SKU Standard trong dữ liệu mẫu là GIẢ ĐỊNH.
  if (r.loai === 'publicip' &amp;&amp; r.gan === false &amp;&amp; r.sku === 'Standard') kq.push({ r, viec: 'IP Standard chưa gắn (giả định) -&gt; xoá', tietKiem: r.donVi });
  if (r.loai === 'appserviceplan' &amp;&amp; r.soApp === 0) kq.push({ r, viec: 'App Service plan không có app -&gt; xoá plan', tietKiem: r.donVi });
  if (r.tags?.env === 'dev' &amp;&amp; r.chayLienTuc) kq.push({ r, viec: &#96;Dev chạy 24/7 -&gt; dừng ngoài giờ làm (&#36;{gio} giờ/ngày); VM/AKS mới dừng được&#96;, tietKiem: (r.donVi * gio) / 24 });
}</code></pre>
<p>Chạy <code>node 05-cat-chi-phi.mjs</code>:</p>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG trên dữ liệu mẫu (đv = đơn vị giả định, KHÔNG phải tiền Azure)

tài nguyên              tiết kiệm  việc
vm-labflow-dev          40         Stopped (chưa deallocate): vẫn tính phần cứng -&gt; deallocate hoặc xoá
disk-thu-nghiem-cu      8          Đĩa không gắn máy nào -&gt; hỏi chủ, snapshot nếu cần, rồi xoá
pip-thu-nghiem          4          IP Standard chưa gắn (giả định) -&gt; xoá
asp-labflow-cu          30         App Service plan không có app -&gt; xoá plan
aks-labflow-dev         45         Dev chạy 24/7 -&gt; dừng ngoài giờ làm (12 giờ/ngày); VM/AKS mới dừng được

Tổng trước : 278 đv/tháng
Tiết kiệm  : 127 đv/tháng (theo giả định tắt 12 giờ/ngày, không tính cuối tuần)
Sau        : 151 đv/tháng
Giảm       : 127 / 278 = 45.7 % (chỉ đúng với số mẫu trên)
Lưu ý: App Service plan KHÔNG tiết kiệm bằng cách dừng app (plan tính tiền khi còn tồn tại) -&gt; chỉ xoá hoặc hạ bậc giá.
Lưu ý: IP Standard/static chưa gắn vẫn bị tính tiền; IP Basic/dynamic chưa gắn thì không -&gt; kiểm SKU trước khi tính vào phần tiết kiệm.
Không có tag owner (không biết hỏi ai): disk-thu-nghiem-cu, pip-thu-nghiem</div>
<p>Tự kiểm lại bằng tay: 40 + 8 + 4 + 30 + 45 = 127; tổng ban đầu là 278 đv. Con số 45 là một nửa của 90 vì <em>giả định</em> tắt 12 giờ trong 24. Ba chỗ cần để ý khi kể cho phỏng vấn viên: (1) App Service plan không tiết kiệm bằng cách dừng app — plan tính tiền khi còn tồn tại, chỉ xoá hoặc hạ bậc mới giảm (xem bài 1.4); (2) luật <code>publicip</code> đã đơn giản hoá: IP <strong>Standard (static)</strong> chưa gắn vẫn bị tính tiền, còn IP dynamic chưa gắn thì không; SKU Basic đã ngừng từ 30/09/2025 nên IP tạo mới gần như luôn là Standard static, tức là có tính tiền (SKU Standard trong dữ liệu mẫu chỉ là ví dụ giả định); (3) hai tài nguyên không có tag <code>owner</code> là loại "không biết hỏi ai", nên việc đầu tiên là gắn tag, rồi hỏi, rồi mới xoá.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khoe phần trăm giảm mà không nói nguồn đo.</strong> "Em giảm 45%" nghe ấn tượng nhưng làm bạn lúng túng ngay khi phỏng vấn viên hỏi "đo bằng gì, trên khoảng thời gian nào?". Cách tránh: nói "từ X xuống Y theo Cost analysis, khoảng thời gian A–B", hoặc nói thẳng đó là phép tính ước lượng trên lab. Con số từ phép tính trên chỉ đúng với số mẫu của bài.</p></div>

<h3>Chạy thử từng bước 5 — gương soi tự chấm câu trả lời của bạn</h3>
<p>Viết câu trả lời ra giấy rồi mới nói. Chương trình <code>06-tu-cham.mjs</code> đọc <code>ngan-hang.json</code> (mỗi câu có bốn "ý bắt buộc" và vài "mệnh đề sai hay gặp") và <code>cau-tra-loi-mau.json</code> (hai bộ trả lời: "yeu" và "kha"). Một mục trong ngân hàng:</p>
<pre><code class="language-json">  { "id": "Q1", "cau": "Resource group là gì?",
    "y": [
      { "ten": "là nhóm/thùng chứa tài nguyên", "tu": ["nhóm", "thùng", "container"] },
      { "ten": "vòng đời chung: xoá nhóm là xoá hết", "tu": ["vòng đời", "xoá nhóm", "xoá resource group", "xoá cả"] },
      { "ten": "gán quyền/tag/ngân sách theo nhóm", "tu": ["rbac", "quyền", "tag", "ngân sách"] },
      { "ten": "mỗi tài nguyên thuộc đúng một nhóm, không lồng nhau", "tu": ["đúng một", "không lồng", "một resource group"] }
    ],
    "sai": [
      { "re": "resource group[^.]{0,25}(là|như) (một )?(mạng|vnet)", "vi": "RG không phải ranh giới mạng; tài nguyên ở hai RG vẫn nói chuyện được" },
      { "re": "resource group[^.]{0,25}(là|bằng) (một )?region", "vi": "RG không phải region; tài nguyên trong RG có thể ở region khác nhau" },
      { "re": "(có thể|được) lồng", "vi": "resource group không lồng nhau được" }
    ] },</code></pre>
<p>Chạy <code>node 06-tu-cham.mjs</code>:</p>
<div class="out">GƯƠNG SOI TỰ CHẤM — so từ khoá, không hiểu nghĩa (xem ghi chú đầu tệp)

=== bộ câu trả lời "yeu"
Q1 0/4 ý  | 1 mệnh đề sai
     thiếu: là nhóm/thùng chứa tài nguyên
     thiếu: vòng đời chung: xoá nhóm là xoá hết
     thiếu: gán quyền/tag/ngân sách theo nhóm
     thiếu: mỗi tài nguyên thuộc đúng một nhóm, không lồng nhau
     SAI  : RG không phải ranh giới mạng; tài nguyên ở hai RG vẫn nói chuyện được
Q2 0/4 ý  | 2 mệnh đề sai
Q3 0/4 ý
Q4 1/4 ý  | 1 mệnh đề sai
     thiếu: dùng deployment slot (staging)
     thiếu: làm nóng / health check trước khi swap
     thiếu: CSDL phải tương thích hai phiên bản (migration mở rộng)
     SAI  : swap không đổi dữ liệu và không tự migrate CSDL
Q5 0/4 ý  | 1 mệnh đề sai
Q6 0/4 ý
   tổng: 1/24 ý, 5 mệnh đề sai

=== bộ câu trả lời "kha"
Q1 4/4 ý
Q2 4/4 ý
Q3 4/4 ý
Q4 4/4 ý
Q5 4/4 ý
Q6 4/4 ý
   tổng: 24/24 ý, 0 mệnh đề sai
</div>
<div class="callout warn"><p><strong>Đây là gương soi, không phải giám khảo.</strong> Máy chỉ so từ khoá và mẫu regex: câu đúng mà dùng từ khác sẽ bị báo thiếu, câu sai mà không khớp mẫu vẫn lọt. Dùng nó để soi dàn ý của bạn (đủ bốn ý chưa, có lỡ nói câu sai kinh điển không), không để cho điểm. Hãy sửa <code>cau-tra-loi-mau.json</code> thành câu của chính bạn, bằng giọng của bạn.</p></div>

<h3>Chạy thật: Azure CLI tự nói cú pháp</h3>
<p>Đây là output thật của Azure CLI 2.93.0 trên máy soạn. Chỉ lệnh <code>--help</code> và <code>az version</code> (không đăng nhập, không chạm tài khoản nào); script đặt <code>AZURE_CONFIG_DIR</code> vào một thư mục rỗng. Lệnh <code>az consumption budget</code> được CLI đánh dấu preview.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# CHẠY THẬT: chỉ --help và az version (không đăng nhập, không gọi tài khoản), trích vài dòng
export AZURE_CONFIG_DIR=tmp/azure-trong
echo "== az version (trích)"
az version 2&gt;&amp;1 | grep -E '"azure-cli"'
echo "== az lock create: cờ chính"
az lock create --help 2&gt;&amp;1 | grep -E '^    --(lock-type|name|resource-group) '
echo "== az webapp deployment slot swap: cờ chính"
az webapp deployment slot swap --help 2&gt;&amp;1 | grep -E '^    --(slot|action|target-slot) '
echo "== az role assignment create: cờ chính"
az role assignment create --help 2&gt;&amp;1 | grep -E '^    --(assignee|assignee-object-id|assignee-principal-type|role|scope) '
echo "== az consumption budget create: cờ chính"
az consumption budget create --help 2&gt;&amp;1 | grep -E '^    --(amount|budget-name|time-grain|category) '
echo "== az role assignment list: cờ chính"
az role assignment list --help 2&gt;&amp;1 | grep -E '^    --(include-inherited|scope|assignee) '
echo "== az identity create: cờ chính"
az identity create --help 2&gt;&amp;1 | grep -E '^    --(name|resource-group|location|tags) '
echo "== az identity federated-credential create: cờ chính"
az identity federated-credential create --help 2&gt;&amp;1 | grep -E '^    --(identity-name|name|issuer|subject|audiences) '</code></pre>
<div class="out">== az version (trích)
  "azure-cli": "2.93.0",
== az lock create: cờ chính
    --lock-type -t  [Required] : The type of lock restriction.  Allowed values: CanNotDelete,
    --name -n       [Required] : Name of the lock.
    --resource-group -g        : Name of resource group. You can configure the default group using
== az webapp deployment slot swap: cờ chính
    --slot -s   [Required] : The name of the slot.
    --action               : Swap types. use 'preview' to apply target slot's settings on the source
    --target-slot          : Target slot to swap, default to 'production'.
== az role assignment create: cờ chính
    --role             [Required] : Role name or id.
    --scope            [Required] : Scope at which the role assignment or definition applies to,
    --assignee                    : Represent a user, group, or service principal. supported format:
    --assignee-object-id          : The assignee's object ID (also known as principal ID). Use this
    --assignee-principal-type     : Use with --assignee-object-id to avoid errors caused by
== az consumption budget create: cờ chính
    --amount        [Required] : Amount of a budget.
    --budget-name   [Required] : Name of a budget.
    --category      [Required] : Category of the budget can be cost or usage.  Allowed values: cost,
    --time-grain    [Required] : Time grain of the budget can be monthly, quarterly, or annually.
== az role assignment list: cờ chính
    --assignee                  : Represent a user, group, or service principal. supported format:
    --include-inherited         : Include assignments applied on parent scopes.
    --scope                     : Scope at which the role assignment or definition applies to, e.g.,
== az identity create: cờ chính
    --name --resource-name -n [Required] : The name of the identity resource.
    --resource-group -g       [Required] : Name of resource group. You can configure the default
    --location -l                        : The geo-location where the resource lives  When not
    --tags                               : Resource tags.  Support shorthand-syntax, json-file and
== az identity federated-credential create: cờ chính
    --identity-name                                   [Required] : The name of the identity
    --name -n                                         [Required] : The name of the federated
    --audiences                                                  : The aud value in the token sent
    --issuer                                                     : The openId connect metadata URL
    --subject                                                    : The sub value in the token sent</div>

<h3>Lab trên tài khoản của bạn — bằng chứng cho câu 1, 2, 3 và 5</h3>
<p>Lab này không tạo máy ảo hay plan tính theo giờ: một resource group có tag, một khoá chống xoá, một user-assigned managed identity với quyền Reader ở đúng resource group đó, và một federated credential. Bài không dựa vào hạn mức miễn phí nào và không chép giá; nếu thấy dòng nào lạ trên hoá đơn, mở trang giá và Cost analysis. Cần tài khoản dựng ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a>, đã đăng nhập <code>az login</code> và đã đặt ngân sách cảnh báo.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LOẠI 2 — lệnh cho NGƯỜI HỌC gõ trên tài khoản Azure của mình (máy soạn không có tài khoản, không chạy).
# Lab "ba câu trả lời có bằng chứng": resource group + tag + khoá xoá, danh tính user-assigned + quyền Reader
# ở resource group, và một federated credential (không bí mật). Không tạo máy ảo/plan tính tiền theo giờ.
set -euo pipefail

RG="rg-pv-lab"
LOC="southeastasia"                      # đổi nếu subscription của bạn không cho phép vùng này
ID_NAME="id-pv-lab"
GH_REPO="&#36;{GH_REPO:-your-org/your-repo}" # chỉ để điền federated credential minh hoạ

echo "== 1. Resource group có tag chủ sở hữu"
az group create --name "$RG" --location "$LOC" --tags owner=ban-ten-ban env=lab costCenter=hoc-tap -o table

echo "== 2. Khoá chống xoá, rồi thử xoá"
az lock create --name khoa-lab --lock-type CanNotDelete --resource-group "$RG" -o table
if az group delete --name "$RG" --yes; then
  echo "KHÔNG như mong đợi: lệnh xoá đã chạy dù có khoá"
else
  echo "Như mong đợi: lệnh xoá bị chặn bởi khoá"
fi

echo "== 3. Danh tính user-assigned + quyền Reader chỉ ở resource group này"
PRINCIPAL_ID="$(az identity create --name "$ID_NAME" --resource-group "$RG" --query principalId -o tsv)"
RG_ID="$(az group show --name "$RG" --query id -o tsv)"
az role assignment create --assignee-object-id "$PRINCIPAL_ID" --assignee-principal-type ServicePrincipal &#92;
  --role Reader --scope "$RG_ID" -o table
az role assignment list --scope "$RG_ID" --include-inherited -o table

echo "== 4. Federated credential: tin token OIDC của một repo GitHub, không có bí mật nào"
az identity federated-credential create --identity-name "$ID_NAME" --resource-group "$RG" &#92;
  --name fc-github-main --issuer "https://token.actions.githubusercontent.com" &#92;
  --subject "repo:&#36;{GH_REPO}:ref:refs/heads/main" --audiences "api://AzureADTokenExchange" -o table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> (1) <code>az group create</code> in một bảng có tên nhóm và <code>Succeeded</code>; (2) lệnh xoá nhóm <em>bị từ chối</em> vì khoá, và script in dòng "Như mong đợi"; không chép nguyên văn lỗi, nhưng thông báo nhắc tới khoá/lock; (3) lệnh tạo role assignment in một dòng có role <code>Reader</code> và scope là nhóm; danh sách gán quyền có cả gán kế thừa (nếu tài khoản của bạn có gán ở cấp trên); (4) <code>federated-credential create</code> in bảng có issuer và subject bạn đặt. Nếu bước role lỗi "không tìm thấy principal" ngay sau khi tạo identity, chờ vài chục giây rồi chạy lại. <strong>Đạt khi:</strong> bạn kể được cho một người khác nghe cả bốn bước, và chỉ ra chỗ nào trong lệnh là "secret" — câu trả lời đúng là không có chỗ nào.</p></div>
<p>Dọn một lệnh (gỡ khoá trước, vì khoá chặn cả việc xoá nhóm):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LOẠI 2 — DỌN: gỡ khoá trước, rồi xoá cả resource group bằng một lệnh.
set -euo pipefail
RG="rg-pv-lab"
az lock delete --name khoa-lab --resource-group "$RG"
az group delete --name "$RG" --yes --no-wait
echo "Đã gửi lệnh xoá $RG. Kiểm lại sau vài phút: az group exists --name $RG (mong đợi: false)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> script in dòng "Đã gửi lệnh xoá"; vài phút sau <code>az group exists --name rg-pv-lab</code> in <code>false</code>. <strong>Đạt khi:</strong> bạn kiểm lại và thấy nhóm không còn. Cả bốn script trên (<code>lab.sh</code>, <code>lab-don.sh</code>, <code>slot-lenh.sh</code>, <code>01-az-help.sh</code>) đã qua <code>shellcheck</code> 0.11.0 ở máy soạn không cảnh báo nào (tệp <code>07-shellcheck.txt</code>); điều đó chỉ chứng minh cú pháp bash, không chứng minh lệnh Azure đúng với tài khoản của bạn.</p></div>

<h3>Khi bạn chưa làm trên Azure: nói thế nào cho thật</h3>
<p>Phần lớn người nộp đơn Intern chưa chạy production trên Azure. Cách tốt nhất không phải khoe, mà là <strong>chỉ ra việc tương ứng bạn đã làm tay</strong> và nói rõ Azure thay thế phần nào. Bạn có một hạ tầng thật để đối chiếu — cuongthai.com (một VPS + Docker Compose + script):</p>
<table>
<thead><tr><th>Bạn đang làm tay ở cuongthai.com</th><th>Azure thay thế bằng</th><th>Nói thế nào cho thật</th></tr></thead>
<tbody>
<tr><td>Bí mật nằm ở một tệp môi trường trên VPS</td><td>Key Vault + managed identity (bài 2.3, 6.4)</td><td>"Em hiểu vì sao: ai đọc được máy là đọc được tệp. Em chưa dùng Key Vault ở dự án thật, nhưng đã làm lab."</td></tr>
<tr><td>Script deploy kéo ảnh mới về rồi tráo container</td><td>Deployment slot + swap (bài 4.3)</td><td>"Script của em là bản tay của swap: dựng bản mới rồi tráo."</td></tr>
<tr><td>Smoke test sau deploy bắt route trả 404</td><td>Warm-up/health check của slot, environment check</td><td>"Sau sự cố 02/07/2026 em thêm smoke test; trên Azure phần này nằm ở bước làm nóng."</td></tr>
<tr><td>Build ảnh ở máy nhà, đẩy lên registry</td><td>Pipeline build + ACR (bài 5.1, chương 9)</td><td>"Em build tay vì VPS từng hết RAM khi build; pipeline là máy build có tên, có log."</td></tr>
<tr><td>Một người vận hành, quyền là quyền của chính mình</td><td>RBAC theo nhóm, ở resource group</td><td>"Một người thì chưa cần; nhiều người thì cần để mỗi người chỉ có đủ quyền."</td></tr>
</tbody>
</table>
<div class="note-ct">Sự cố 18/08/2026 của cuongthai.com (build xanh, đẩy xanh, tráo xanh, rồi API chết 502 khoảng bảy phút vì sai Dockerfile) là câu chuyện mạnh cho câu hỏi "build xanh có nghĩa là chạy được không?". Trên Azure, câu trả lời ở dạng khác: làm nóng và kiểm sức khoẻ <em>trước</em> khi chuyển nơi nhận request. Nhắc đúng sự việc như ghi; đừng thêm chi tiết.</div>
<p>Khi nào một VPS + script vẫn đủ? Một người vận hành, một môi trường, không khách hàng nào bắt có nhật ký truy vết và duyệt: VPS + Compose + script đơn giản, rẻ và bạn hiểu từng dòng. Azure đáng dùng khi có nhiều người cùng chạm hạ tầng, cần quyền tách theo môi trường, cần duyệt và nhật ký, hoặc khách hàng đã dùng Azure. Phỏng vấn viên thích nghe bạn nói được ranh giới này hơn là nghe "Azure tốt hơn".</p>

<h3>Góc kẻ xấu — và luật "chỉ nói điều đã đọc"</h3>
<p>Hãy nhìn một câu hỏi phỏng vấn mà sau đó có sự cố thật: "Tài khoản thử nghiệm cũ trong tenant thì anh/chị xử lý thế nào?". Theo bài viết của MSRC (Microsoft Security Response Center, 19/01/2024), nhóm tấn công mà Microsoft gọi là Midnight Blizzard đã dùng password spray (thử một mật khẩu phổ biến trên nhiều tài khoản) để vào một tài khoản thử nghiệm của tenant cũ, không phải môi trường production. Bài <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">2.4</a> đã đọc kỹ nguồn; đừng kể thêm gì ngoài những gì trang đó nói.</p>
<p>Bài học cho <em>cách trả lời</em>: nói rõ phần nào bạn đã đọc ở nguồn, phần nào là suy luận của bạn. "Em đã đọc bài MSRC, trang nói một tài khoản thử nghiệm của tenant cũ bị tấn công bằng password spray; em chưa đọc báo cáo điều tra nào khác" là câu trả lời mạnh hơn "em nghe nói họ lộ hết email". Phòng thủ ở cấp việc của bạn: kiểm kê tài khoản/app có chữ test, tmp, legacy; mỗi cái có chủ và ngày hết hạn; không có chủ thì báo, không tự xoá.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm chi tiết mình đoán vào một sự cố có thật.</strong> Phỏng vấn viên có thể đã đọc trang đó; một chi tiết bịa làm hỏng cả câu chuyện. Cách tránh: chỉ kể điều trang nguồn nói, và dùng cụm "theo trang MSRC…" để người nghe biết bạn đang trích.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu bị hỏi một thứ bạn không biết?</strong> Nói "em chưa làm cái này"; rồi nói điều gần nhất bạn đã làm và bạn sẽ tra ở đâu (trang chính thức nào). Bịa câu trả lời thường dễ bị đào ra ở câu "vì sao" kế tiếp.</li>
<li><strong>Nếu phỏng vấn viên hỏi bằng tiếng Anh?</strong> Giữ câu ngắn, theo khung bốn bước. Thuật ngữ bạn đã học song ngữ ở cuối bài; luyện nói to từng câu mẫu bằng tiếng Anh ít nhất một lần.</li>
<li><strong>Nếu khách hàng dùng AWS chứ không phải Azure?</strong> Khung vẫn dùng được: bảng đối chiếu ở các bài trước chính là để chuyển qua lại. Nói rõ "em đã học cả hai, đối chiếu bằng bảng chính thức của Microsoft" (<a href="/courses/azure-devops/learn?lessonSlug=azd-1-1-neu-da-hoc-aws">bài 1.1</a>).</li>
<li><strong>Nếu lab của bạn làm hỏng ngân sách?</strong> Đó chính là một câu chuyện cho câu 6 — miễn là bạn kể thật: đã đặt cảnh báo chưa, thấy khi nào, xoá thế nào.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Intern tuần đầu</strong> thường được cấp quyền Reader hoặc Contributor ở <em>một resource group</em> của tenant khách hàng, không phải cả subscription. Câu hỏi đầu tiên đáng hỏi: "em có quyền ở scope nào, và ai là chủ resource group này?".</li>
<li>Mọi tài nguyên trong resource group có tag chủ sở hữu, môi trường và mã chi phí; Azure Policy ép tag và chặn cấu hình sai (đặt ở bài 1.5).</li>
<li>Quyền gán cho <em>nhóm</em>, không gán cho từng người; người rời dự án bị bỏ khỏi nhóm là hết quyền.</li>
<li>Ứng dụng dùng managed identity; pipeline dùng service connection kiểu workload identity federation; không có secret trong YAML.</li>
<li>Pipeline YAML nằm trong repo, dùng template chung; production nằm trong environment có duyệt. Work item (phiếu việc) trong Azure Boards gắn với commit/PR để khách hàng truy vết được ai đổi gì.</li>
<li>Ngân sách + cảnh báo theo subscription hoặc resource group; người nhận là nhóm thư của đội, không phải một cá nhân.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) Resource group và subscription khác nhau thế nào? Vì sao cần cả hai?</strong> Mẫu: subscription là ranh giới hoá đơn và quyền lớn; resource group là đơn vị vòng đời bên trong; quyền và ngân sách gán ở tầng nào thì áp xuống dưới. <em>Đào sâu:</em> hai môi trường dev/prod để chung subscription hay tách? — trả lời "tuỳ"; nêu hai cái giá: tách thì tách hoá đơn và quyền sạch hơn, chung thì đơn giản hơn nhưng dễ lẫn. <em>Lỗi hay gặp:</em> nói subscription là "một tài khoản email".</li>
<li><strong>(Fresher) Pipeline deploy xong nhưng web trả lỗi ngay sau đó. Em kiểm gì đầu tiên?</strong> Mẫu: xem bản nào đang ở slot nào, đọc log và health của instance, so smoke test; nếu bản mới hỏng thì swap lại để rollback trước, điều tra sau. <em>Đào sâu:</em> nếu lỗi do schema? — rollback code không tự rollback schema; vì vậy migration phải "mở rộng". <em>Lỗi hay gặp:</em> sửa trực tiếp trên production trước khi rollback.</li>
<li><strong>(1–2 năm) Pipeline mất quyền sau khi ai đó "dọn" Entra ID. Em tìm nguyên nhân thế nào?</strong> Mẫu: đi theo ba lớp (bài 9.4): pipeline có được phép dùng connection không; danh tính còn role ở scope đó không; token có còn khớp federated credential không (issuer/subject). Đọc lỗi trước khi đổi gì. <em>Đào sâu:</em> làm sao biết lỗi nằm ở lớp nào? — lỗi federation chỉ lộ ra lúc đổi token, nên đọc thông báo ở bước đó rồi đối chiếu issuer/subject hiển thị trong Azure DevOps với federated credential trong Entra. <em>Lỗi hay gặp:</em> tạo một client secret mới "cho nhanh".</li>
<li><strong>(3+ năm) Thiết kế deploy không downtime cho một ứng dụng có migration phá vỡ (đổi tên cột). Em làm sao?</strong> Mẫu: tách thành nhiều lần deploy kiểu mở rộng–chuyển–thu gọn: thêm cột mới, ghi vào cả hai, chuyển đọc sang cột mới, rồi mới bỏ cột cũ ở lần sau; mỗi bước swap/rollback được độc lập. <em>Đào sâu:</em> khi bước giữa hỏng thì sao? — vì bản cũ vẫn đọc được cột cũ nên rollback an toàn. <em>Lỗi hay gặp:</em> đổi tên cột và swap trong cùng một lần.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>cau-tra-loi-mau.json</code>, thay bộ "yeu" bằng câu trả lời THẬT của bạn cho sáu câu (nói to rồi gõ lại). Chạy <code>node 06-tu-cham.mjs</code> và sửa tới khi không còn "mệnh đề sai" và mỗi câu chạm ít nhất ba trong bốn ý.</li>
<li>Chạy <code>node 03-khong-downtime.mjs</code> hai lần. Ghi lại số request lỗi của kịch bản (a) và (b) ở cả hai lần; viết một câu giải thích vì sao số khác nhau giữa các lần nhưng hình dạng thì giống.</li>
<li>Sửa <code>kiem-ke-mau.json</code> thành bản kiểm kê của resource group lab của bạn (chỉ liệt kê, lấy từ <code>az resource list</code> khi bạn có tài khoản), rồi chạy <code>05-cat-chi-phi.mjs</code>. Viết một câu chuyện cắt chi phí theo bốn nhịp, nói rõ phần nào là phép tính ước lượng.</li>
<li>Làm lab <code>lab.sh</code> trên tài khoản của bạn, rồi chạy <code>lab-don.sh</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn có (a) <code>06-tu-cham.mjs</code> in "0 mệnh đề sai" cho bộ trả lời của bạn, (b) một câu giải thích bằng văn bản về hai lần chạy của bước 2, (c) một đoạn kể cắt chi phí có con số trước/sau và nguồn của chúng (hoặc ghi rõ là ước lượng), và (d) <code>az group exists --name rg-pv-lab</code> in <code>false</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Resource group (nhóm tài nguyên)</span><span class="v">Đơn vị quản lý chứa tài nguyên chung vòng đời; mỗi tài nguyên thuộc đúng một nhóm.</span></div>
<div class="kv"><span class="k">Scope (phạm vi)</span><span class="v">Chỗ một gán quyền có hiệu lực: management group, subscription, resource group hoặc tài nguyên.</span></div>
<div class="kv"><span class="k">Service principal (danh tính ứng dụng)</span><span class="v">Danh tính của ứng dụng trong Entra ID; có credential do bạn giữ.</span></div>
<div class="kv"><span class="k">Managed identity (danh tính do Azure quản lý)</span><span class="v">Service principal do Azure cấp và xoay cho một tài nguyên; không có bí mật phải giữ.</span></div>
<div class="kv"><span class="k">Deployment slot (khe triển khai)</span><span class="v">Bản sao chạy riêng của app, dùng để dựng và làm nóng bản mới rồi swap.</span></div>
<div class="kv"><span class="k">Warm-up (làm nóng)</span><span class="v">Cho bản mới nhận vài request để sẵn sàng trước khi nhận khách thật.</span></div>
<div class="kv"><span class="k">Rollback (quay về bản cũ)</span><span class="v">Đưa hệ thống về phiên bản trước khi có sự cố; với slot là swap lại.</span></div>
<div class="kv"><span class="k">Federated credential (thông tin xác thực liên kết)</span><span class="v">Khai báo "tin token của issuer này, subject này, audience này" trên một danh tính; thay cho secret.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Trả lời theo bốn bước: định nghĩa một câu, ví dụ của bạn, đánh đổi, cách kiểm — và nói thật phần chưa làm.</li>
<li>Resource group là đơn vị vòng đời và quản lý, không phải mạng cũng không phải region; mỗi tài nguyên thuộc đúng một nhóm.</li>
<li>Azure RBAC gán role vào scope, kế thừa xuống, chỉ cộng dồn, không có Deny trong role; Entra role khác Azure role.</li>
<li>Managed identity là service principal do Azure quản lý, không bí mật phải giữ; chạy ngoài Azure mới cần service principal, và nên ưu tiên chứng chỉ hoặc federated credential.</li>
<li>Deploy không downtime là slot + làm nóng + swap + rollback; swap không migrate cơ sở dữ liệu, nên schema phải đổi theo kiểu mở rộng trước.</li>
<li>Câu chuyện cắt chi phí cần đo trước/sau có nguồn, một hành động cụ thể, và biện pháp chặn tái diễn; đừng khoe phần trăm không nói nguồn.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure RBAC overview</span><span class="lc-sub">Role assignment, scope và các bước Azure kiểm quyền — nền cho câu 2.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Workload identity federation</span><span class="lc-sub">Vì sao token của pipeline đổi được lấy quyền Azure mà không cần secret — nền cho câu 3 và 5.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Azure App Service documentation</span><span class="lc-sub">Trang gốc của App Service: deployment slot, health check, cấu hình — nền cho câu 4.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/" target="_blank" rel="noopener">
  <span class="lc-ico">💸</span>
  <span class="lc-body"><span class="lc-title">Cost Management + Billing</span><span class="lc-sub">Cost analysis, ngân sách và cảnh báo — nguồn con số cho câu 6.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals</span><span class="lc-sub">Bảng đối chiếu chính thức AWS ↔ Azure của Microsoft — để trả lời mọi câu 'AWS thì…'.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (01/2024)</span><span class="lc-sub">Trang nguồn của sự cố nhắc ở 'Góc kẻ xấu'; đọc để chỉ trích đúng điều trang nói.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.3 — A portfolio project that proves it|||11.3 — Một dự án hồ sơ chứng minh được",
      slug: "azd-11-3-ho-so",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng một dự án hồ sơ LabFlow trên Azure (repo công khai có Bicep và Azure Pipelines, sơ đồ khớp mã, quét bí mật, hoá đơn lab dưới ngân sách) mà người tuyển dụng kiểm được trong hai phút.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.3 · Portfolio project</span>
<h2>A credible Azure portfolio is a repo a stranger can rebuild, whose bill they can see, and that wipes clean</h2>
<p class="lead">Lesson 11.1 picked certificates and lesson 11.2 drilled the answers. This lesson does the rest: a <strong>portfolio project</strong> (the set of work you show a recruiter) about LabFlow on Azure, public on GitHub, with Bicep, Azure Pipelines, an architecture diagram and <em>evidence</em> of cost. By the end you can lay out the repo, inspect it the way a recruiter will, scan for secrets before going public, keep a whole lab round under budget, and tear it down with one command.</p>

<h3>The first two minutes of someone opening your portfolio (hypothetical scenario)</h3>
<p>Suppose an engineer at an outsourcing company receives your repo link with your DevOps internship application. They have two minutes between two meetings. They run nothing. They do four things, in this order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0:00–0:30</span><span class="lz-t">Read the README</span><span class="lz-d">What this repo builds, how to run it again, what it costs, how to delete it. If one of the four is missing they get suspicious.</span></div>
<div class="lz-step"><span class="lz-k">0:30–1:00</span><span class="lz-t">Look at the diagram</span><span class="lz-d">There is one diagram, and it matches the <code>infra/</code> folder below it rather than a picture borrowed from the web.</span></div>
<div class="lz-step"><span class="lz-k">1:00–1:30</span><span class="lz-t">Open the pipeline</span><span class="lz-d">A preview of changes (what-if) before deploy, an approval step, and no hard-coded password.</span></div>
<div class="lz-step"><span class="lz-k">1:30–2:00</span><span class="lz-t">Look for the bill and the cleanup command</span><span class="lz-d">Someone who paid for the lab themselves has a habit of cleaning up. With no trace of cleanup it is hard to believe you ran it for real.</span></div>
</div>
<p>This lesson follows exactly those four looks. Everything they look for is a piece of <em>evidence</em> (something others can check without taking your word for it).</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">Interview Prep 1.3 — GitHub and portfolio as support for your CV</a> (pinned repos, README, clean history) and <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">1.2 — Writing projects in your CV</a> (role, decisions, incidents, results). Those lessons teach how to present any project; this one teaches only what is specific to an Azure/DevOps project: built from code, a pipeline with no secrets, a diagram that matches the code, and the bill.</p></div>

<h3>"Provable" means each claim comes with something checkable</h3>
<p>In your CV you write "uses managed identity, stores no secrets". The reader has no way to believe or doubt that sentence. A good portfolio replaces the sentence with a file they open and see. The table below is the translation you will use throughout this lesson:</p>
<table>
<thead><tr><th>You say</th><th>Where the evidence lives</th><th>The reader checks by</th></tr></thead>
<tbody>
<tr><td>"The app holds no keys"</td><td><code>identity: SystemAssigned</code> in Bicep and a role assignment on Key Vault</td><td>Reading <code>main.bicep</code> (the web app block) and <code>keyvault.bicep</code>; no secret string in <code>appSettings</code></td></tr>
<tr><td>"The pipeline stores no secrets"</td><td><code>azure-pipelines.yml</code> uses <code>azureSubscription</code>, has no <code>az login</code>, no password variable</td><td>Reading the YAML (one minute) and seeing a green run in the history</td></tr>
<tr><td>"Preview, then deploy"</td><td>A <code>WhatIf</code> stage before the <code>Deploy</code> stage, with an environment to hang approval on</td><td>Reading the stage order; a screenshot of a run waiting for approval</td></tr>
<tr><td>"I kept costs down"</td><td><code>docs/COST.md</code> with real rows from Cost analysis and a screenshot</td><td>Comparing the date in the screenshot with the commit date</td></tr>
<tr><td>"Rebuildable, wipes clean"</td><td><code>scripts/teardown.sh</code> and a record of one teardown followed by a rebuild</td><td>Reading the script and <code>rebuild-log.md</code></td></tr>
<tr><td>"I work like a real team"</td><td>PR history, commits linked to work items, a "Security notes" section in the README</td><td>Opening the Pull requests and Commits tabs</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — listing technologies instead of showing evidence.</strong> A README with only "Azure, Bicep, Azure Pipelines, Key Vault, AKS" is a keyword list, and readers have seen it hundreds of times. How to avoid it: every keyword in the README must point to a file or a picture. Leave out any keyword you have not actually done (see also the "say only what you read" rule in lesson 11.2).</p></div>

<h3>The repo layout: each folder answers one question a reader has</h3>
<p>This is the folder tree of the sample repo that comes with the lesson (called <code>labflow-azure</code> on your GitHub). You recreate it yourself; each file below matches a row in the table above.</p>
<pre><code class="language-text">labflow-azure/
├── README.md                    # 4 answers: what, how to rerun, cost, how to delete
├── azure-pipelines.yml          # Validate → WhatIf → Deploy (with approval)
├── .gitignore                   # blocks .env, *.pem, *.tfstate
├── infra/
│   ├── main.bicep               # plan, web app, logs, calls two modules
│   └── modules/
│       ├── storage.bicep        # no public blobs
│       └── keyvault.bicep       # RBAC + Secrets User role for the web app
├── scripts/
│   └── teardown.sh              # delete the group + purge the Key Vault
└── docs/
    ├── architecture.json        # the source of the diagram
    ├── ARCHITECTURE.md          # Mermaid diagram generated from it
    ├── COST.md                  # the lab bill, real numbers
    └── evidence/                # screenshots, what-if logs, rebuild log</code></pre>
<p>Why put the repo on GitHub and not only on Azure Repos? Because a recruiter can almost certainly open a public GitHub link, while not everyone can enter your Azure DevOps organization. Azure Pipelines can read GitHub repos (you connect the repo through the Azure DevOps interface, following the Azure Pipelines documentation linked at the end; pipeline syntax was covered in chapter 9). If you also want to use Boards and Repos like a real team, keep a copy in Azure DevOps and use the public GitHub repo as the "storefront".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">README.md</div><div class="lz-nsub">The front door. The reader decides within thirty seconds whether to read on or close the tab.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">infra/ + docs/architecture.json</div><div class="lz-nsub">Infrastructure as code and its diagram. The two must tell the same story.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">azure-pipelines.yml</div><div class="lz-nsub">How changes enter Azure: preview, approval, no secrets.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">scripts/teardown.sh + docs/COST.md</div><div class="lz-nsub">Proof you paid real money and cleaned up for real.</div></div></div>
</div>

<h3>Run it step by step 1 — an "inspector" that does the reader's job</h3>
<p>The recruiter's two minutes can be written as rules for a machine to run. The inspector's code (about 130 lines: a function that splits the <code>resource</code> blocks of a Bicep file, and 12 rules) is in <code>02-soi-ho-so.mjs</code> and <code>lib.mjs</code> in the demo folder that comes with the lesson; you do not need to read it to follow along. What to remember is the <em>table of 12 rules</em>:</p>
<table>
<thead><tr><th>#</th><th>Rule the machine checks</th><th>Why the reader cares</th></tr></thead>
<tbody>
<tr><td>C1</td><td>README has all five sections: what it builds, run it, cost, clean up, security</td><td>The entry point; a missing section leaves the reader unsure how to rerun or clean up</td></tr>
<tr><td>C2</td><td>Every taggable resource has <code>tags</code></td><td>Traces cost back to the right owner and environment</td></tr>
<tr><td>C3</td><td>No GUID (subscription, tenant, app id) hard-coded in any file</td><td>Environment identifiers belong in parameters; built-in role ids are exempt</td></tr>
<tr><td>C4</td><td>The pipeline has two or more stages, with what-if BEFORE deploy</td><td>Shows you preview before changing infrastructure</td></tr>
<tr><td>C5</td><td>Deploy runs in a <code>deployment</code> job with an <code>environment</code></td><td>The place to attach an approval</td></tr>
<tr><td>C6</td><td>Signs in through <code>azureSubscription</code>; no <code>az login</code>; no hard-coded password variable</td><td>Shows the pipeline keeps no secrets</td></tr>
<tr><td>C7</td><td>The agent image is pinned (no <code>-latest</code>)</td><td>A rerun in six months gives the same result</td></tr>
<tr><td>C8</td><td><code>.gitignore</code> blocks <code>.env</code>, <code>*.pem</code>, <code>*.tfstate</code></td><td>Stops accidental commits of secrets and state</td></tr>
<tr><td>C9</td><td>The tree contains no secret or state file</td><td>Checks C8 against reality</td></tr>
<tr><td>C10</td><td>The storage account does not allow public blob access</td><td>One line of config, but the most-quoted mistake</td></tr>
<tr><td>C11</td><td><code>scripts/teardown.sh</code> exists and is <code>chmod +x</code></td><td>Proof you can clean up</td></tr>
<tr><td>C12</td><td><code>docs/architecture.json</code>, <code>ARCHITECTURE.md</code>, <code>COST.md</code> exist</td><td>The diagram and the bill live in the repo, not in words</td></tr>
</tbody>
</table>
<p>The program applies those 12 rules to two folders: <code>repo-mau</code> (the lesson's sample repo) and <code>repo-xau</code> (a repo made wrong on purpose: a hard-coded password, <code>az login</code> in the YAML, a storage account with public blobs, no tags, a state file). This is the output of one run on the authoring machine:</p>
<div class="out">MÔ PHỎNG (không phải Azure/Bicep/Azure DevOps thật) — luật do bài tự đặt; Bicep đọc bằng biểu thức chính quy, YAML đọc bằng js-yaml

== repo-mau: 11 tệp
✓ C1 README có đủ 5 mục: what it builds, run it, cost, clean up, security
✓ C2 Mọi resource gắn tag được đều có tags (owner, env, cost-center…)
✓ C3 Không có GUID (subscription/tenant/app id) viết cứng trong tệp
✓ C4 Pipeline có ≥ 2 stage, what-if đứng TRƯỚC stage deploy
✓ C5 Deploy chạy trong deployment job có environment (chỗ gắn duyệt)
✓ C6 Đăng nhập Azure qua service connection (azureSubscription), không az login, không biến bí mật viết cứng
✓ C7 Agent ghim phiên bản (vmImage không phải "…-latest")
✓ C8 .gitignore chặn .env, *.pem, *.tfstate
✓ C9 Không có tệp bí mật/trạng thái trong cây thư mục
✓ C10 Storage account không mở truy cập blob công khai
✓ C11 Có scripts/teardown.sh chạy được (đã chmod +x)
✓ C12 Có docs/architecture.json, docs/ARCHITECTURE.md, docs/COST.md
Đạt 12/12</div>
<p>The bad repo (shortened):</p>
<div class="out">== repo-xau: 4 tệp
✗ C1 README có đủ 5 mục: what it builds, run it, cost, clean up, security
      → thiếu mục: what it builds, run it, cost, clean up, security
✗ C2 Mọi resource gắn tag được đều có tags (owner, env, cost-center…)
      → 1/1 resource thiếu tags, vd Microsoft.Storage/storageAccounts (infra/main.bicep)
✗ C3 Không có GUID (subscription/tenant/app id) viết cứng trong tệp
      → 3 dòng, vd azure-pipelines.yml:9, azure-pipelines.yml:13, infra/main.bicep:1
✗ C4 Pipeline có ≥ 2 stage, what-if đứng TRƯỚC stage deploy
      → stage=0, what-if ở vị trí -1, deploy ở vị trí -1
✗ C5 Deploy chạy trong deployment job có environment (chỗ gắn duyệt)
      → không có deployment job nào khai báo environment
✗ C6 Đăng nhập Azure qua service connection (azureSubscription), không az login, không biến bí mật viết cứng
      → KHÔNG có azureSubscription; az login: CÓ; biến bí mật viết cứng: adminPassword</div>
<div class="callout warn"><p><strong>Simulation, not the real tools.</strong> The twelve rules were set by this lesson based on the Azure DevOps and Bicep documentation; this is not Azure Policy, not the Bicep linter, not Azure DevOps' YAML parser. Bicep is read with regular expressions, so an unusual file (nested resources, <code>for</code> loops) can make the rule count wrongly. YAML is read with js-yaml, so it only catches indentation and structure errors, not wrong task names. Use it as a checklist, not as a verdict.</p></div>
<p>You do not need to copy the program. Copy the table of rules instead: put a <code>docs/CHECKLIST.md</code> with 12 lines in your repo and tick each line yourself before sending the link to anyone.</p>

<h3>A public repo: what may be exposed and what may not</h3>
<p>Public means the whole world can read it, <em>including the commit history</em>. There are three groups of information, each handled differently:</p>
<table>
<thead><tr><th>Group</th><th>Examples</th><th>Handling</th></tr></thead>
<tbody>
<tr><td>Real secrets</td><td>passwords, client secrets, connection strings, private keys, personal tokens</td><td>NEVER in the repo. If one slips in: rotate (replace) the secret FIRST, then remove it from history</td></tr>
<tr><td>Environment identifiers</td><td>subscription ID, tenant ID, email addresses, internal domain names, IPs</td><td>Not passwords, but they help an attacker aim. Keep them in parameters or variables, blur them in screenshots</td></tr>
<tr><td>Public by design</td><td>built-in role IDs (like Key Vault Secrets User), resource type names, API versions</td><td>Leave as is, but add a note so scanning tools are not confused</td></tr>
</tbody>
</table>
<p>A fourth group you must know about if you intern at an outsourcing company: <strong>a client's code and documents never go into a personal portfolio</strong>, even if you wrote that part yourself. The non-disclosure agreement (NDA) usually treats them as the client's property. That is why this portfolio is built on LabFlow, a topic of your own. For "what you may say", see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Agile Teamwork 10.1 — NDA and what you may say</a>.</p>
<p>Before you press "Public", scan. <a href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">gitleaks</a> is an open-source secret scanner for source code; the <code>git</code> command scans <em>the whole history</em>, the <code>dir</code> command scans the current directory. The <code>--redact</code> flag masks the value it finds so your own log does not leak the secret.</p>
<pre><code class="language-bash">gitleaks git --redact --verbose .    # scan every commit in the history
gitleaks dir --redact --verbose .    # scan the files currently in the folder</code></pre>
<p>The demo below is real gitleaks 8.30.1 output from the authoring machine. The program creates a temporary git repo, <em>assembles a fake token string at run time</em> (so the string is not in the lesson source), commits it, deletes the file in a later commit, and scans again:</p>
<div class="out">== 1) Quét lịch sử git sau khi lỡ commit một token giả (gitleaks git --redact)
Finding: REDACTED
RuleID: github-pat
File: infra/deploy.env
Line: 1
Commit: 121728cf8f3cc48dba1c1dc1baff4c2b1a75c557
số phát hiện: 1 (mã thoát: 1)

== 2) Đã xoá tệp ở commit sau — quét lại cả lịch sử
số phát hiện trong lịch sử: 1 (mã thoát: 1)
tệp còn trong cây làm việc hiện tại? không

== 3) Quét thư mục repo-mau của bài (gitleaks dir)
số phát hiện: 0 (mã thoát: 0)

== 4) Cùng thư mục, nhưng bỏ qua chú thích gitleaks:allow (--ignore-gitleaks-allow)
Finding: kvSecretsUserRoleId = 'REDACTED'
RuleID: generic-api-key
File: chay/azd-11-3-ho-so/repo-mau/infra/modules/keyvault.bicep
Line: 11
số phát hiện: 1 (mã thoát: 1)</div>
<p>Read the result in order:</p>
<ul>
<li><strong>Section 1</strong>: gitleaks finds the <code>github-pat</code> rule in <code>infra/deploy.env</code> and names the commit. The value is masked (<code>REDACTED</code>).</li>
<li><strong>Section 2</strong>: you deleted the file and the working tree no longer has it, but the history still carries it. The count is still 1. Deleting a file in a later commit does <em>not</em> delete the secret.</li>
<li><strong>Sections 3 and 4</strong>: the sample repo is clean (0 findings) thanks to a <code>gitleaks:allow</code> comment. When the comment is ignored, gitleaks reports 1 finding from the <code>generic-api-key</code> rule. That is a <strong>false positive</strong>: the line holds a public Azure role ID and the variable name contains the word "Secrets". You learn two things: scanners can be wrong, and the right response is to note the reason, not to switch the tool off.</li>
</ul>
<div class="callout warn"><p><strong>Run for real on the authoring machine, but the token is fake.</strong> Every value is random and masked; no real key was used. Exit code 1 means "found something"; in a pipeline, a non-zero exit code turns that step red.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — deleting the file in a later commit and thinking you are done.</strong> Git history keeps every version; anyone who clones has all of it. How to avoid it: (1) rotate the secret immediately, because a leaked key must be treated as already taken; (2) only then remove it from history, following <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3 — Removing a leaked secret from the whole history</a>; (3) run <code>gitleaks git</code> once more before going public. The order (1) then (2) matters, because rewriting history cannot take back a copy someone already made.</p></div>

<p><strong>How do you stop an accidental commit from the very start?</strong> Scanning by hand only works when you remember to run it. Add three automatic layers, far cheaper than cleaning history later:</p>
<ol>
<li><strong>A pre-commit hook (blocks on your own machine).</strong> Create <code>.git/hooks/pre-commit</code> and <code>chmod +x</code> it; gitleaks exits with code 1 when it finds a secret, so the commit is refused. Run for real on the authoring machine (gitleaks 8.30.1): committing a file with a fake token was blocked and <code>git log</code> stayed empty.</li>
<li><strong>A scan step in the pipeline (blocks where every PR passes).</strong> A step running <code>gitleaks dir --redact --verbose .</code> returns exit code 1 when it finds something, so the step goes red (exactly as explained above). Microsoft-hosted agents do not ship gitleaks: download a <em>version-pinned</em> release and verify its checksum, and do not use <code>curl ... | bash</code> (see the Codecov case in "The attacker's corner"). This part was not run in the lesson.</li>
<li><strong>GitHub secret scanning and push protection (blocks at <code>git push</code>).</strong> On a public repo, GitHub scans for secrets and can reject a push containing a recognisable key. Open the repo's security settings to see whether it is on; defaults change over time, so read GitHub's current documentation rather than trusting memory. This layer is independent of gitleaks: if one misses, the other may catch.</li>
</ol>
<pre><code class="language-bash">#!/usr/bin/env bash
# .git/hooks/pre-commit  (then: chmod +x .git/hooks/pre-commit)
gitleaks git --pre-commit --staged --redact --verbose</code></pre>
<p>The hook lives in <code>.git/</code>, so it is not committed with the repo; every machine must install it again. That is why the pipeline step and push protection are the guarantee, and the hook is only the fastest layer.</p>

<h3>The architecture diagram: one diagram, and it must tell the truth</h3>
<p>Diagrams in portfolios fail in one way: drawn nicely, then the code changes and the diagram stays still. A careful reader only needs to see one box on the diagram that <code>main.bicep</code> lacks to understand you did not build it yourself. Three principles:</p>
<ol>
<li><strong>Draw what you built, not what you want to build.</strong> What you want goes in the README's "Next plans" section.</li>
<li><strong>One diagram per question.</strong> This diagram answers "which component talks to which". The pipeline route is a second diagram, kept separate.</li>
<li><strong>Generate the diagram from data and check it against the code.</strong> Store nodes and arrows in <code>docs/architecture.json</code>, generate Mermaid from it, and add a step that compares it with the resource types in Bicep.</li>
</ol>
<p>Below is the sample repo's diagram, read left to right. It matches <code>main.bicep</code>: every box of type <code>Microsoft.*</code> has a corresponding resource. The Developer box and the Azure Pipelines box are not resources in Bicep (they sit outside Azure Resource Manager), so the comparison below skips them.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Developer → Azure Pipelines</div><div class="lz-nsub">A PR triggers Bicep compile and what-if; a merge to main triggers deploy after the approval step.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Azure Pipelines → App Service (Node 22)</div><div class="lz-nsub">Signs in through a service connection of the workload identity federation kind, with no long-lived secret.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">App Service plan B1 → App Service</div><div class="lz-nsub">The plan is the "apartment" billed per hour; the web app is the tenant. While the plan exists, it is billed.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">App Service → Key Vault</div><div class="lz-nsub">The web app's managed identity has the Key Vault Secrets User role; the Key Vault uses RBAC for authorization.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">App Service → Storage and Log Analytics</div><div class="lz-nsub">Storage forbids public blobs; the web app's HTTP and console logs flow into the workspace through diagnostic settings.</div></div></div>
</div>
<p>The "diagram as code" part lives in a small JSON file. Here is the top of the sample repo's file (shortened, four more nodes and six arrows follow):</p>
<pre><code class="language-json">{
  "title": "LabFlow on Azure (portfolio)",
  "nodes": [
    { "id": "dev", "label": "Developer (pull request, merge)", "type": "actor" },
    { "id": "pipe", "label": "Azure Pipelines (stages, approval)", "type": "cicd" },
    { "id": "plan", "label": "App Service plan B1", "type": "Microsoft.Web/serverfarms" },</code></pre>
<p>The program <code>04-kien-truc.mjs</code> generates Mermaid from this file (GitHub draws Mermaid diagrams inside Markdown files, so <code>docs/ARCHITECTURE.md</code> shows up as a picture), then compares each node whose <code>type</code> looks like <code>Microsoft.*</code> with the resources found in the Bicep files. The real output on the authoring machine covers three situations: intact, someone deletes the Key Vault module but forgets the diagram, and someone adds Redis to the diagram before writing the Bicep.</p>
<div class="out">MÔ PHỎNG (không phải Bicep thật) — Bicep đọc bằng biểu thức chính quy, không biên dịch; quy tắc đối chiếu do bài tự đặt

== Mermaid sinh từ architecture.json
flowchart LR
  dev["Developer (pull request, merge)"]
  pipe["Azure Pipelines (stages, approval)"]
  plan["App Service plan B1"]
  web["App Service Node 22 (managed identity)"]
  kv["Key Vault (RBAC)"]
  st["Storage account (Blob, no public access)"]
  log["Log Analytics workspace"]
  dev --&gt;|"PR: compile + what-if"| pipe
  pipe --&gt;|"deploy via federated identity"| web
  plan --&gt;|"hosts"| web
  web --&gt;|"Secrets User role"| kv
  web --&gt;|"BLOB_ENDPOINT"| st
  web --&gt;|"diagnostic settings"| log

== Tình huống A — repo mẫu nguyên vẹn: 7 loại tài nguyên trong Bicep
  KHỚP: sơ đồ và Bicep nói cùng một chuyện

== Tình huống B — ai đó xoá module Key Vault khỏi Bicep nhưng quên sửa sơ đồ: 5 loại tài nguyên trong Bicep
  LỆCH: Sơ đồ vẽ Microsoft.KeyVault/vaults nhưng Bicep không có

== Tình huống C — ai đó vẽ thêm Redis vào sơ đồ nhưng chưa viết Bicep: 7 loại tài nguyên trong Bicep
  LỆCH: Sơ đồ vẽ Microsoft.Cache/redis nhưng Bicep không có</div>
<div class="callout warn"><p><strong>Simulation, not real Bicep.</strong> The program only compares <em>resource type names</em> (like <code>Microsoft.KeyVault/vaults</code>) extracted with regular expressions; it does not know whether a resource is actually created (conditions, loops), does not read parameters, and does not compare properties. The two types <code>roleAssignments</code> and <code>diagnosticSettings</code> are declared "not drawn" in <code>notDrawn</code> because they are supporting details.</p></div>

<h3>Bicep and the pipeline in the repo: the two files readers read closest</h3>
<p>You learned Bicep in <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">lesson 10.1</a> (resources, params, modules, what-if). For a portfolio, remember exactly one thing: every security choice must be <em>visible</em> in the code. First the root file, <code>main.bicep</code>. The version below is shortened (the plan, the log workspace and the diagnostic settings are left out; every line of code appears verbatim in the real file), keeping exactly the parts that answer "where do the secrets live, and where does <code>principalId</code> come from":</p>
<pre><code class="language-text">param owner string
param prefix string = 'labflow'
param env string = 'demo'
param location string = resourceGroup().location

var suffix = uniqueString(resourceGroup().id)      // stable per resource group: unique, repeatable names
var kvName = take('kv&#36;{prefix}&#36;{env}&#36;{suffix}', 24)  // Key Vault names: 3-24 characters
var tags = {
  app: 'labflow'
  env: env
  owner: owner
  'cost-center': 'portfolio'
}

module storage 'modules/storage.bicep' = {
  name: 'storage-&#36;{env}'
  params: {
    name: take('st&#36;{prefix}&#36;{env}&#36;{suffix}', 24)
    location: location
    tags: tags
  }
}

resource web 'Microsoft.Web/sites@2023-12-01' = {
  name: '&#36;{prefix}-&#36;{env}-&#36;{suffix}'
  location: location
  tags: tags
  identity: {
    type: 'SystemAssigned'                          // Azure creates the identity with the app
  }
  properties: {
    serverFarmId: plan.id                           // plan = Microsoft.Web/serverfarms (not shown)
    httpsOnly: true
    siteConfig: {
      appSettings: [
        {
          name: 'KEYVAULT_URI'                      // an address, never a secret value
          value: 'https://&#36;{kvName}&#36;{environment().suffixes.keyvaultDns}/'
        }
      ]
    }
  }
}

module vault 'modules/keyvault.bicep' = {
  name: 'vault-&#36;{env}'
  params: {
    name: kvName
    location: location
    tags: tags
    principalId: web.identity.principalId           // known only after the web app exists
  }
}</code></pre>
<ul>
<li><code>identity: { type: 'SystemAssigned' }</code>: Azure creates an identity for the web app when it creates the app, and deletes it with the app. There is no password for you to keep.</li>
<li><code>principalId: web.identity.principalId</code>: this is the <em>object ID</em> of the identity just created, known only after the web app exists. Because the <code>vault</code> module uses this value, Bicep infers it must create the web app first (an implicit dependency); you do not declare the order. The Key Vault module receives it as a parameter and grants the secrets-reading role to exactly that identity.</li>
<li><code>uniqueString(resourceGroup().id)</code>: web app, storage and Key Vault names must be globally unique. This string is stable per resource group, so a rerun yields the same names (which has a consequence for Key Vault; see the teardown section).</li>
<li><code>KEYVAULT_URI</code> in <code>appSettings</code> is only the vault's <em>address</em>. Secret values live in Key Vault and the app reads them at run time with its own identity, so <code>appSettings</code> holds no secret string.</li>
</ul>
<p>The storage module is short (24 lines); what readers look for is <code>allowBlobPublicAccess: false</code> and <code>minimumTlsVersion</code>:</p>
<pre><code class="language-text">@minLength(3)
@maxLength(24)
param name string
param location string
param tags object = {}

resource sa 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: name
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    supportsHttpsTrafficOnly: true
  }
}

output blobEndpoint string = sa.properties.primaryEndpoints.blob</code></pre>
<p>Then the Key Vault module. It is a good example, because it holds four choices in 40 lines: authorization by RBAC, soft delete for seven days, a read-only secrets role, and access granted to the web app's identity rather than to a person.</p>
<pre><code class="language-text">@minLength(3)
@maxLength(24)
param name string
param location string
param tags object = {}

@description('Object ID of the web app managed identity')
param principalId string

// Built-in role "Key Vault Secrets User" (a public constant, not a secret)
var kvSecretsUserRoleId = '4633458b-17de-408a-b874-0445c86b69e6' // gitleaks:allow (public built-in role id)

resource kv 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: name
  location: location
  tags: tags
  properties: {
    tenantId: subscription().tenantId
    sku: {
      family: 'A'
      name: 'standard'
    }
    enableRbacAuthorization: true
    enableSoftDelete: true
    softDeleteRetentionInDays: 7
  }
}

resource readSecrets 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(kv.id, principalId, kvSecretsUserRoleId)
  scope: kv
  properties: {
    principalId: principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', kvSecretsUserRoleId)
  }
}

output name string = kv.name</code></pre>
<p>Two details you may be asked about. One: <code>name: guid(...)</code> because a role assignment's name must be a GUID, and using <code>guid()</code> with fixed inputs gives the same result on the next deploy. Two: <code>principalType: 'ServicePrincipal'</code> declares the identity type up front to avoid the "identity not found" error right after the web app is created (the identity needs a moment to propagate in Entra ID).</p>
<p>The sample's pipeline has three stages, exactly the reader's three looks (compile, preview, deploy with approval):</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main

pr:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-24.04

variables:
  resourceGroup: rg-labflow-portfolio

stages:
  - stage: Validate
    displayName: Compile Bicep
    jobs:
      - job: build_bicep
        steps:
          - script: az bicep build --file infra/main.bicep --stdout &gt; /dev/null
            displayName: Bicep compiles without errors

  - stage: WhatIf
    displayName: Preview changes
    dependsOn: Validate
    jobs:
      - job: what_if
        steps:
          - task: AzureCLI@2
            displayName: what-if on the resource group
            inputs:
              azureSubscription: sc-labflow-portfolio
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                az group show --name "$(resourceGroup)" --output none &#92;
                  || { echo "##vso[task.logissue type=error]Resource group $(resourceGroup) not found. Recreate it and re-grant the pipeline roles first (lab step 1)."; exit 1; }
                az deployment group what-if &#92;
                  --resource-group "$(resourceGroup)" &#92;
                  --template-file infra/main.bicep &#92;
                  --parameters owner=portfolio env=demo

  - stage: Deploy
    displayName: Deploy (needs approval)
    dependsOn: WhatIf
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: deploy_demo
        environment: labflow-portfolio
        strategy:
          runOnce:
            deploy:
              steps:
                - checkout: self
                - task: AzureCLI@2
                  displayName: Create or update the infrastructure
                  inputs:
                    azureSubscription: sc-labflow-portfolio
                    scriptType: bash
                    scriptLocation: inlineScript
                    inlineScript: |
                      az group show --name "$(resourceGroup)" --output none &#92;
                        || { echo "##vso[task.logissue type=error]Resource group $(resourceGroup) not found. Recreate it and re-grant the pipeline roles first (lab step 1)."; exit 1; }
                      az deployment group create &#92;
                        --resource-group "$(resourceGroup)" &#92;
                        --template-file infra/main.bicep &#92;
                        --parameters owner=portfolio env=demo</code></pre>
<p>Things to notice:</p>
<ul>
<li><code>azureSubscription: sc-labflow-portfolio</code>: signs in to Azure through a service connection. Write the name literally; Microsoft's docs say a service connection cannot be specified by a variable. If the connection uses workload identity federation, Azure DevOps requests a short-lived token on each run and there is no password to leak. How to create it is in <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">lesson 9.4</a>.</li>
<li><code>deployment: deploy_demo</code> with <code>environment: labflow-portfolio</code>: <em>the place to hang the approval step</em>. The approval is not written in YAML; you set it in Azure DevOps under Environments, in Approvals and checks (details in <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">lesson 9.5</a>). So the README should say so, and a screenshot of the run waiting for approval is the evidence.</li>
<li><code>condition: ... 'refs/heads/main'</code>: only the main branch deploys. A PR runs only the first two stages.</li>
<li><code>pr:</code> this block only takes effect when the repo is on GitHub. With Azure Repos you turn on build validation through a branch policy (lesson 8.2).</li>
<li><code>az group show ... || exit 1</code> at the top of the WhatIf and Deploy stages: the pipeline does <em>not create</em> the resource group, because creating a group needs rights at subscription level, which your service connection deliberately lacks (see the trap just below). After you run <code>teardown.sh</code> the group is gone, so every push to main or new PR turns the WhatIf stage red with a line saying the group does not exist. That is correct behaviour, not a code bug. Either pause the pipeline while the group is absent (set the pipeline's status to Disabled/Paused in its settings), or rebuild the group first (step 1 of the lab lifecycle, below).</li>
</ul>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Bicep CLI and no Azure DevOps organization) — on your machine you should see:</strong> <code>az bicep build --file infra/main.bicep</code> finishes without printing errors; the pipeline runs green through three stages, with the Deploy stage pausing for approval. The YAML file went through js-yaml (it parses and has all three stages) but not through Azure DevOps' own analyzer; task names and properties (<code>AzureCLI@2</code>, <code>azureSubscription</code>, <code>scriptLocation</code>) follow the documentation and the chapter 9 lessons. <strong>Done when:</strong> the WhatIf stage prints a list of changes, and no line of the log contains a password.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a public pipeline anyone can run.</strong> A public repo means strangers can fork it and open a PR. If your service connection allows every pipeline to use it and has wide permissions, a malicious PR could try to use your identity. How to avoid it: limit the service connection's rights to <em>one resource group</em> of the lab, never the whole subscription; put deploy behind an environment with approval; and check in the pipeline settings that builds from forks are not given secrets (see lesson 9.7 on pipeline security and the Azure Pipelines security documentation).</p>
<p><strong>But "Contributor on one resource group" is not enough for this repo.</strong> The lesson's Bicep creates a <code>Microsoft.Authorization/roleAssignments</code> (so the web app can read Key Vault). The Contributor role can create and change most resources, but it excludes write and delete operations under <code>Microsoft.Authorization</code>, including <code>roleAssignments/write</code>. Result: the Deploy stage creates the plan and the web app, then breaks at the Key Vault module with <code>AuthorizationFailed</code>. The fix is to grant the service connection one <em>more</em> role at the same group scope: <strong>Role Based Access Control Administrator</strong>, with a condition (ABAC) that only allows assigning and removing the Key Vault Secrets User role. <strong>User Access Administrator</strong> also works but is broader: it can assign even Owner inside the group, so a malicious PR could escalate its own rights. Do not "cure" <code>AuthorizationFailed</code> by granting Owner on the subscription; that is exactly what this trap warns about.</p></div>

<h3>Build, capture evidence, delete: the life cycle of one lab session</h3>
<p>A portfolio is not "switch it on once and leave it". Each time you work with Azure, go through the full loop below; it both produces evidence and protects your money:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create a tagged group, grant roles</span><span class="lz-d">One resource group just for the lab, tagged <code>owner</code> and <code>env</code>; grant the two roles to the service connection again.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">what-if, save the log</span><span class="lz-d">Preview the changes; save the result to <code>docs/evidence/what-if.txt</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Deploy, check, screenshot</span><span class="lz-d">Open the hostname; capture the green pipeline; blur the tenant ID and email.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Tear down and purge</span><span class="lz-d">Run <code>teardown.sh</code>: delete the group, then permanently delete the soft-deleted Key Vault. The pipeline's rights on the group vanish with it.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Record the bill</span><span class="lz-d">The next day open Cost analysis and copy the real row into <code>COST.md</code>.</span></div>
</div>
<p>The commands for steps 1–3 (step 1 has two parts: create the group, then grant the pipeline its roles). Replace <code>&lt;region&gt;</code> with a region your account is allowed to use (see <code>az account list-locations</code>) and <code>&lt;your-name&gt;</code> with your name. An important note: the budget and alerts must exist from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> BEFORE you run the first command below.</p>
<pre><code class="language-bash"># Step 1a: a dedicated group with owner and environment tags
az group create --name rg-labflow-portfolio --location &lt;region&gt; --tags owner=&lt;your-name&gt; env=demo

# Step 1b: roles for the service connection, inside this group only (redo after EVERY teardown)
SCOPE=&#36;(az group show --name rg-labflow-portfolio --query id --output tsv)
KV_SECRETS_USER=4633458b-17de-408a-b874-0445c86b69e6   # built-in role id, public
COND="((!(ActionMatches{'Microsoft.Authorization/roleAssignments/write'})) OR (@Request[Microsoft.Authorization/roleAssignments:RoleDefinitionId] ForAnyOfAnyValues:GuidEquals {&#36;KV_SECRETS_USER})) AND ((!(ActionMatches{'Microsoft.Authorization/roleAssignments/delete'})) OR (@Resource[Microsoft.Authorization/roleAssignments:RoleDefinitionId] ForAnyOfAnyValues:GuidEquals {&#36;KV_SECRETS_USER}))"
az role assignment create --assignee &lt;service-connection-app-id&gt; --role Contributor --scope "&#36;SCOPE"
az role assignment create --assignee &lt;service-connection-app-id&gt; --role "Role Based Access Control Administrator" &#92;
  --scope "&#36;SCOPE" --condition "&#36;COND" --condition-version "2.0"

# Step 2: preview, and keep the output as evidence
az deployment group what-if --resource-group rg-labflow-portfolio &#92;
  --template-file infra/main.bicep --parameters owner=&lt;your-name&gt; env=demo &#92;
  | tee docs/evidence/what-if.txt

# Step 3: build for real
az deployment group create --resource-group rg-labflow-portfolio &#92;
  --template-file infra/main.bicep --parameters owner=&lt;your-name&gt; env=demo</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>group create</code> reports a successful creation state; the two <code>role assignment create</code> commands print the JSON of the role just granted (you need to be Owner or User Access Administrator on the group to do this step; get <code>&lt;service-connection-app-id&gt;</code> from the service connection's Manage Service Principal page). The condition string above follows the "delegate role assignment" pattern in the Azure RBAC documentation and was not run here; if the CLI rejects the condition syntax, compare with that page, or grant the role in the portal for now (Access control, Add role assignment, Conditions tab); <code>what-if</code> lists the resources to be created (plan, web app, storage, Key Vault, workspace, role assignment, diagnostic settings) and no deletions, since the group is empty; <code>create</code> finishes and returns JSON with <code>hostname</code> in the outputs. <strong>Done when:</strong> opening <code>https://&lt;hostname&gt;</code> shows the default App Service page (no LabFlow code needed yet), and <code>docs/evidence/what-if.txt</code> contains no subscription ID you have not blurred. Region names, SKU names and how long each command takes depend on your account; if a command reports a quota or region restriction, pick another region and do not paste the error online before hiding IDs.</p></div>
<p>This is the real syntax Azure CLI 2.93.0 describes about itself (<code>--help</code> only, no sign-in). Use it to double-check the flags you type:</p>
<div class="out">== az version (trích)
  "azure-cli": "2.93.0",
== az group create: cờ chính
    --location -l                 [Required] : Location. Values from: &#96;az account list-locations&#96;.
    --name --resource-group -g -n [Required] : Name of the new resource group.
    --tags                                   : Space-separated tags: key[=value] [key[=value] ...].
== az deployment group what-if: cờ chính
    --resource-group -g [Required] : The resource group to execute deployment What-If operation at.
    --parameters -p                : Supply deployment parameter values.
    --template-file -f             : The path to the template file or Bicep file.
== az deployment group create: cờ chính
    --resource-group -g                [Required] : The resource group to create deployment at.
    --parameters -p                               : Supply deployment parameter values.
    --template-file -f                            : The path to the template file or Bicep file.
== az group delete: cờ chính
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.
== az keyvault purge: cờ chính
    --location -l          : Location of the deleted Vault or HSM.
    --name -n              : Name of the deleted Vault.
== az keyvault list-deleted: cờ chính
    --resource-type        : When --resource-type is not present the command will list all deleted
    --subscription         : Name or ID of subscription. You can configure the default subscription</div>
<div class="callout warn"><p><strong>Run for real on the authoring machine:</strong> only <code>--help</code> and <code>az version</code> commands, with <code>AZURE_CONFIG_DIR</code> pointing at an empty folder; no command touched an Azure account. The output was trimmed with <code>grep</code> to the main flag lines.</p></div>
<p>Step 4 is the cleanup script. One thing makes many people fail on the second build: Key Vault has soft delete turned on. When you delete the resource group, the Key Vault enters a "deleted" state and <strong>its name stays reserved</strong> during the retention period; creating a Key Vault with the same name reports a conflict. Because the names in the sample repo come from <code>uniqueString(resourceGroup().id)</code>, the same group name in the same subscription produces the same Key Vault name, so the rebuild hits this straight away. The script handles it with <code>az keyvault purge</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Delete the whole lab resource group, then purge soft-deleted Key Vaults
# so the same names can be created again on the next rebuild.
set -euo pipefail

RG="&#36;{1:-rg-labflow-portfolio}"

if [ "$(az group exists --name "$RG")" != "true" ]; then
  echo "Resource group $RG does not exist. Nothing to delete."
  exit 0
fi

echo "About to delete: $RG"
az group show --name "$RG" --query "tags" --output json
read -r -p "Type the group name to confirm: " answer
if [ "$answer" != "$RG" ]; then
  echo "Cancelled."
  exit 1
fi

vaults="$(az keyvault list --resource-group "$RG" --query "[].name" --output tsv)"
az group delete --name "$RG" --yes
for v in $vaults; do
  az keyvault purge --name "$v"
done
echo "Note: the pipeline roles were scoped to this group and are gone with it."
echo "Recreate the group and re-grant them before the next pipeline run."
echo "Done. Check the portal: Resource groups, then Cost analysis tomorrow."</code></pre>
<p><strong>One consequence to remember:</strong> the service connection's role assignments sit <em>on the group</em>, so deleting the group deletes both roles. Every rebuild must redo step 1b before the pipeline can run; this is also why the pipeline checks that the group exists instead of creating it.</p>
<p>The script has three safety layers: it stops if the group does not exist, it prints the group's tags and makes you retype the exact group name, and it lists the Key Vaults <em>before</em> deleting (because after the deletion they can no longer be listed). It passed shellcheck 0.11.0 on the authoring machine:</p>
<div class="out">shellcheck: sạch (0 cảnh báo)
version: 0.11.0</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the script prints the group's tags and waits for you to type the name; after you type it correctly, <code>az group delete</code> runs until finished (it may take a few minutes), then <code>az keyvault purge</code> runs for each vault. <strong>Done when:</strong> <code>az group exists --name rg-labflow-portfolio</code> prints <code>false</code> and <code>az keyvault list-deleted</code> no longer shows your vault. If the group has a delete lock (lessons 1.5 and 11.2), the delete is refused; remove the lock first. If the vault has purge protection on, <code>purge</code> will be refused and you must wait for the retention period or rename.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "rebuildable" without ever having rebuilt.</strong> Many repos run fine the first time and break the second, because a name is held (a soft-deleted Key Vault) or because something you created by hand outside Bicep is now gone. How to avoid it: before sending the portfolio, tear everything down and rebuild from scratch <em>once</em>, and write the date, time and number of minutes into <code>docs/evidence/rebuild-log.md</code>. One real log line weighs more than ten promises.</p></div>

<h3>The lab bill and how to stay under budget</h3>
<p>Three principles, in time order: <strong>the budget exists before the resources</strong> (done in lesson 0.1), <strong>costs attach to one group</strong> (so deleting the group ends the spending), and <strong>read the bill with your own eyes</strong> after every session. Lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> taught Cost Management; here we use it as a tool for evidence. If you need a reminder of why "surprise bills" happen to newcomers in the cloud, see <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-9-bat-dau-khi-khong-co">Cloud AWS 0.9 — Cloud disasters</a> (an AWS story, but the same mechanism: forgetting to turn things off).</p>
<p>Three Azure-specific things you need to keep the lab under budget:</p>
<table>
<thead><tr><th>What to know</th><th>Why it matters</th></tr></thead>
<tbody>
<tr><td><strong>Stopping the web app is not deleting the App Service plan.</strong> The plan is billed per hour for as long as it exists (check the App Service pricing page for the tier you chose)</td><td>Pressing Stop on the app does not stop the plan's meter. To stop paying: delete the plan, or more simply delete the whole group</td></tr>
<tr><td><strong>A budget only notifies; it does not shut resources down</strong></td><td>The email arrives, but the machine keeps running until you (or an automation you wire to an action group yourself) turn it off</td></tr>
<tr><td><strong>Cost data and alerts arrive late</strong> (the Cost Management docs say there is a delay; read the page for the current figure)</td><td>When the "90% used" email arrives, you have already spent more than that. So set the first alert EARLY, and do not let alerts replace the habit of deleting</td></tr>
</tbody>
</table>
<p><strong>Where do alerts go, and which thresholds?</strong> In Cost Management, under Budgets, each budget has <em>alert conditions</em>; each condition has a percentage of the budget, a threshold type, and recipients (an email or an action group). A budget supports <strong>two kinds of threshold</strong>: <em>actual</em> (measured on cost already incurred) and <em>forecasted</em> (measured on what Azure predicts for the whole period from the current spending pace). Set at least <strong>one forecasted threshold</strong> and <strong>one low actual threshold</strong> (for example 50%): with a lab that lives only a few hours the forecast has little data and may not fire in time, while a low actual threshold is your safety net. How to create the budget step by step is in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>; if you already did that lesson, reopen it and check that both kinds exist.</p>
<p>Do the arithmetic for your own lab before switching anything on. The program <code>05-ngan-sach.mjs</code> below reads the file <code>chi-phi-gia-dinh.json</code> and computes four scenarios. <strong>Every number in the file is an ASSUMPTION; the unit "đv" is not money and not an Azure price</strong>; replace them with prices from the official pricing page or the Azure Pricing Calculator and rerun to get your own figures. What the lesson wants you to see is the <em>shape</em> of the result: lifetime decides almost all of the cost.</p>
<div class="out">PHÉP TÍNH (không phải output Azure) — số trong chi-phi-gia-dinh.json là giả định, đơn vị: đv (đơn vị GIẢ ĐỊNH, không phải tiền thật, không phải giá Azure)

Ngân sách tháng: 100 đv. Tổng đơn giá khi cả bộ cùng tồn tại: 1.0082 đv/giờ (= 1 + 6/730; chi phí bên dưới tính từ số chưa làm tròn)

Kịch bản                                                giờ tồn tại   chi phí  % ngân sách
A. Dựng xong để đó cả tháng                                      730    736.00  736.0%  VƯỢT
B. Dừng web app ngoài giờ nhưng KHÔNG xoá nhóm                   730    736.00  736.0%  VƯỢT
C. Dựng - demo - xoá: 4 buổi x 2 giờ                               8      8.07  8.1%
D. Như C, nhưng 1 buổi quên xoá qua đêm (14 giờ)                  22     22.18  22.2%

Nếu quên xoá cả bộ: hết ngân sách sau 99.18 giờ (khoảng 4.13 ngày).
Nếu dữ liệu chi phí/cảnh báo trễ 24 giờ (giả định): trong lúc chờ, bạn vẫn tiêu thêm 24.20 đv.
Muốn không vượt ngân sách dù tin báo đến muộn 24 giờ: đặt mốc cảnh báo SỚM nhất ở khoảng 75.80 đv (75.8% ngân sách) hoặc thấp hơn.</div>
<ul>
<li>Scenarios A and B cost the <em>same</em> because in the model the plan still exists all month even though the app is stopped (this is where "stop differs from delete" shows).</li>
<li>Scenario C (build, demo, delete) costs only a small fraction of scenario A, because its lifetime is short.</li>
<li>Scenario D shows that one session left overnight raises the cost to nearly three times C, though it was only one night.</li>
<li>The last line: a late alert means your first alert threshold should sit well below 90%.</li>
</ul>
<div class="callout warn"><p><strong>A self-made calculation, not Azure output.</strong> The model has only two price kinds (per hour, and per month prorated by lifetime) and ignores everything else: bandwidth, Key Vault call counts, log data, free tiers, the rounding of a real bill. The 24-hour delay is also an assumption. You can recompute by hand: total rate = 1 + (3 + 2 + 1) divided by 730 = 1.0082 units/hour; scenario cost = total rate times lifetime hours (730 × 1.0082 = 736.0). The output prints the rate with four decimals; if you round to 1.01 first and then multiply you get 737.3, a difference caused only by rounding.</p></div>
<p>One more thing that sets your portfolio apart: <strong>publish the real numbers</strong>. After each session, the next day open Cost analysis (grouped by resource group or tag) and copy one row into the table in <code>docs/COST.md</code>: date, what ran, hours, the cost displayed. Do not estimate, because this is where a reader decides whether to trust you.</p>
<div class="callout danger"><p><strong>A hypothetical scenario to remember.</strong> You build the lab on Friday evening, press Stop on the web app and go to bed because it is "stopped". The plan is still billed. On Monday morning there is no email, because your first alert sits at 90% and cost data arrives late. By Monday afternoon you finally see it. The lesson is not "avoid the cloud", but: <em>delete the group at the end of the session, set a low first alert, and read Cost analysis the next day</em>.</p></div>

<h3>Putting the portfolio on paper: README, CV and a one-minute story</h3>
<p>The sample README has exactly five sections (what it builds, run it, cost, clean up, security), and the inspector above checks exactly those five. Write in short English with simple sentences; outsourcing companies work with foreign clients, so an English README is a small plus and needs no elegance. If your English is weak, write one short sentence at a time and use the exact Azure terms (resource group, managed identity, what-if), because they are already English.</p>
<p>Below is a README skeleton with five headings, each with a one- or two-line hint of what to write. The hints stay in English because the README is in English too; replace them with your real content:</p>
<pre><code class="language-text"># LabFlow on Azure (portfolio)
One or two sentences: what this repo creates, and that it is a practice project, not a production service.

## What it builds
One line per Azure resource you really deployed. Link docs/ARCHITECTURE.md. Nothing you only plan.

## Run it yourself
Numbered, copy-paste commands: create the group, grant roles, what-if, deploy. Say what must exist first (subscription, budget, service connection).

## Cost
Link docs/COST.md. State your budget and alert thresholds. Give what one session cost, from a real line.

## Clean up
The one command that removes everything (scripts/teardown.sh) and what it also purges (the Key Vault).

## Security notes
What is NOT in the repo (secrets) and how the pipeline signs in. Which roles it has, on which scope. What is public on purpose. Which scans you ran, with date. Known gaps you chose not to fix.</code></pre>
<p>The "Security notes" section easily turns into empty advice ("follows best practice"). Write it as <em>checkable facts</em>. An example for the sample repo: <em>"Pipeline signs in with workload identity federation. Roles: Contributor, and Role Based Access Control Administrator limited to the Key Vault Secrets User role, both on rg-labflow-portfolio only. gitleaks (git and dir): 0 findings on 10 Dec 2026. Role id in keyvault.bicep is a public built-in id. Known gap: Key Vault has no network restriction; access is controlled by RBAC only."</em> The reader can verify every sentence there in a file or with a command.</p>
<p>For the CV, each bullet should have a verb, the thing you did, and the evidence. The template below has blanks for you to fill; <strong>do not fill in numbers you have not measured</strong>:</p>
<pre><code class="language-text">- Built LabFlow on Azure App Service with Bicep (3 modules), tagged every resource, tear down and rebuild in [N] minutes (log in the repo).
- Wrote a 3-stage Azure Pipelines: compile, what-if on PRs, deploy with approval; signs in through a service connection, stores no secrets.
- Kept the lab under a budget of [X] with alerts and build-then-delete sessions; real numbers in docs/COST.md.</code></pre>
<p>When you tell it in an interview, use the four-step frame from lesson 11.2 (definition, your example, trade-off, how you check). An opening line for the project: <em>"I built LabFlow on Azure with Bicep and Azure Pipelines. I deliberately kept three things checkable: no secrets in the repo, a preview before deploy, and a clean teardown with one command. The repo is public and I will send you the link."</em></p>

<h3>When you do NOT need it: what about cuongthai.com</h3>
<p>Today cuongthai.com runs on one VPS: Cloudflare, nginx, Docker Compose, images built on the home machine, deployed with the script <code>deploy-nha.sh</code>, secrets in a <code>.env</code> file on the VPS. For a personal website that is <strong>enough and sensible</strong>: one machine, one script, one operator. This lesson does <em>not</em> tell you to move cuongthai.com to Azure.</p>
<table>
<thead><tr><th>What cuongthai.com does by hand</th><th>Its counterpart in the Azure portfolio</th><th>When it becomes worth it</th></tr></thead>
<tbody>
<tr><td>The <code>deploy-nha.sh</code> script run by hand</td><td>A pipeline with what-if and an approval step</td><td>When several people deploy, or a client demands traceability of who changed what</td></tr>
<tr><td>Secrets in <code>.env</code> on the VPS</td><td>Key Vault + managed identity</td><td>When secrets must be rotated regularly, audited, or shared by several apps</td></tr>
<tr><td>Building the VPS by hand</td><td>Bicep, build and delete with one command</td><td>When you need many identical environments, or to rebuild after an incident</td></tr>
<tr><td>No per-day bill</td><td>Cost analysis + a budget per group</td><td>When you use services billed by the hour that you might forget to turn off</td></tr>
</tbody>
</table>
<p>The Azure portfolio is <em>evidence that you have got to know how an organization works</em>, not a better architecture for your site. Keep the two apart: cuongthai.com keeps running as it is; LabFlow on Azure is an exercise you can wipe clean.</p>

<h3>The attacker's angle: a public portfolio and your own tenant</h3>
<ul>
<li><strong>Public repos get scanned.</strong> Attackers run automatic scanners over public code to find keys and passwords; nobody needs to target you in particular. A token that reaches the history (like the gitleaks demo above) should be treated as leaked the moment it is pushed. Defence: scan before going public, install a pre-commit hook and a gitleaks step in the pipeline, turn on GitHub's secret scanning and push protection (check the repo's settings page), and rotate keys before rewriting history.</li>
<li><strong>Midnight Blizzard (MSRC 19/01/2024).</strong> According to Microsoft's page, the attacker used password spray (trying common passwords across many accounts) against a test account in a legacy, non-production tenant, then accessed the email of some internal accounts. The detail "that account had no MFA" is in a later Microsoft post; lesson 2.4 retold each detail with its exact source. The lesson for your portfolio: <em>a lab tenant is still a tenant</em>. Turn on MFA for the lab's admin account, and do not leave "just for testing" accounts with weak passwords.</li>
<li><strong>Scripts downloaded inside a pipeline.</strong> The Codecov 2021 case (Codecov's official security-update page): a download-and-run script was modified and sent the CI environment variables (which held secrets) out, and customers had to rotate all their CI secrets. For your portfolio: the sample pipeline only uses built-in tasks and the <code>az</code> command; do not add a <code>curl ... | bash</code> line just for convenience.</li>
</ul>

<h3>What if…</h3>
<ul>
<li><strong>What if the pipeline goes red right after I run teardown?</strong> That is by design: the group is gone, so WhatIf reports that the group does not exist. Recreate the group and re-grant the two roles (steps 1a and 1b), or pause the pipeline while the group is absent.</li>
<li><strong>What if I push a key to a public repo?</strong> Rotate (create a new key, revoke the old one) right away, and only then remove it from history. Do not just delete the commit.</li>
<li><strong>What if my free Azure account runs out of allowance halfway?</strong> Services may be suspended; allowances and terms change, so read only the official free-account page and do not trust memory. Write that state in the README so readers understand why the pipeline no longer runs.</li>
<li><strong>What if the reader has no Azure to rebuild with?</strong> They do not need to. A green pipeline screenshot, the what-if log, the rebuild log and the cost row are what they need.</li>
<li><strong>What if I have not finished everything (no AKS yet, no PostgreSQL yet)?</strong> Say so honestly in a "Next plans" section. A small portfolio where every line is true beats a large one with an overstated line.</li>
<li><strong>What if my internship project uses the client's Azure?</strong> The portfolio still contains nothing from that project. You only carry the skills with you.</li>
</ul>

<h3>How it is done at work</h3>
<ul>
<li>A <strong>first-week intern</strong> is usually given Reader or Contributor on <em>one resource group</em> of the client's tenant. The first job is to read the README and diagram of the infrastructure repo; if a repo lacks both, you ask the owner.</li>
<li>Every resource carries tags for owner, environment and cost code; missing tags are blocked by Azure Policy or reported.</li>
<li>Infrastructure goes through a PR: compile, what-if, a reviewer, then deploy; production sits behind an environment with approval.</li>
<li>Work items in Azure Boards are linked to commits and PRs, so the client can trace which requirement led to which change.</li>
<li>There is a runbook (a step-by-step document for incidents) and a cleanup guide; cost is tracked per subscription or group, and the alert recipient is the team's mailing list.</li>
<li>Secrets live in Key Vault; the client's code lives in the client's own repo. Nobody copies either into a personal portfolio.</li>
</ul>

<h3>Interview questions you will get</h3>
<ul>
<li><strong>Intern/fresher — "Describe your Azure project in one minute."</strong> Model: say what it builds (App Service, Key Vault, Storage, Log Analytics in Bicep), the three checkable points (no secrets in the repo, what-if before deploy, one-command teardown), then give the repo link. Follow-up: "If I clone your repo, can it run again? What proves it?" (the rebuild log, the what-if log). Common mistake: naming technologies without decisions and evidence.</li>
<li><strong>Fresher — "How do you keep lab costs under control?"</strong> Model: a budget with alerts before creating resources; tags and a dedicated group; build and delete per session; read Cost analysis the next day and write it into COST.md. Follow-up: "Does the budget shut the machine down?" (no, it only notifies; automation needs an action group and your own automation). "Why a low first alert?" (cost data arrives late). Common mistake: saying "I set a budget so I do not worry".</li>
<li><strong>1–2 years — "How does your pipeline deploy to Azure without storing secrets, and how do you preview an infrastructure change in a PR?"</strong> Model: a service connection of the workload identity federation kind, a short-lived token on each run; a PR runs compile and what-if, deploy runs only on main behind an approved environment. Follow-up: "What does a federated credential match on?" (issuer, subject, audience; see 9.4). Common mistake: saying "I keep the client secret in a variable group but mark it secret" and calling that not storing it.</li>
<li><strong>3+ years — "Your repo is public. A stranger forks it and opens a PR to use your deploy identity. What happens?"</strong> Model: the service connection has rights on one resource group only (Contributor, plus Role Based Access Control Administrator with a condition allowing only the Key Vault Secrets User role, because Contributor cannot write role assignments); deploy sits behind an approved environment and runs only on main; builds from forks get no secrets (check the setting); the pipeline uses only known tasks. Follow-up: "And the tenant ID in the logs?" (not a secret but should be blurred). Common mistake: believing a public repo can never be safe, or forgetting to limit the scope of permissions.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a <code>labflow-azure</code> folder on your machine, copy the folder tree from "The repo layout" (files may be empty), then <code>git init</code>.</li>
<li>Write <code>.gitignore</code> like the sample and a <code>README.md</code> with the five sections. In "Cost" write "see docs/COST.md"; in "Clean up" write the script name.</li>
<li>Write <code>docs/architecture.json</code> after the template with the nodes you have <em>already</em> built in the earlier project milestones; do not add nodes you have not made.</li>
<li>Install gitleaks from its official page, run <code>gitleaks git --redact --verbose .</code> and <code>gitleaks dir --redact --verbose .</code>; fix until both report 0 findings (or each remaining finding has a comment giving the reason).</li>
<li>If you already have Bicep from lesson 10.1: run the life cycle of one lab session (tagged group, what-if saved to a log, deploy, tear down with the script, purge). The next day, write one real row into <code>docs/COST.md</code>.</li>
</ol>
<p><strong>Done when:</strong> both gitleaks commands report 0 findings on the history and the working tree; <code>az group exists --name rg-labflow-portfolio</code> prints <code>false</code> after the teardown; and <code>docs/COST.md</code> has at least one row of real numbers from Cost analysis (not an estimate).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Portfolio</span><span class="v">The public set of work you show a recruiter; here, one repo that can be rebuilt and wiped clean.</span></div>
<div class="kv"><span class="k">Evidence</span><span class="v">Something others can check without trusting you: a file, a log, a dated screenshot.</span></div>
<div class="kv"><span class="k">what-if</span><span class="v">A command that tells you what a Bicep deployment would create, change or delete, before doing it.</span></div>
<div class="kv"><span class="k">Teardown</span><span class="v">Deleting the whole lab environment with one script, including the Key Vault purge step.</span></div>
<div class="kv"><span class="k">Soft delete and purge</span><span class="v">A deleted Key Vault keeps its name for a while; purge removes it permanently so the name can be reused.</span></div>
<div class="kv"><span class="k">False positive</span><span class="v">A scanner reports a secret where there is none; handle it by noting the reason, not by switching the tool off.</span></div>
<div class="kv"><span class="k">Budget and Cost analysis</span><span class="v">A budget notifies you when spending reaches a threshold; Cost analysis shows the cost incurred, by group or tag.</span></div>
<div class="kv"><span class="k">Environment</span><span class="v">An object in Azure DevOps where you place approvals and checks before a deployment job runs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A good portfolio replaces each claim with something checkable: Bicep files, YAML, a what-if log, dated screenshots, a real cost row.</li>
<li>The reader has two minutes: README, diagram, pipeline, bill and cleanup command; lacking one of them loses trust.</li>
<li>Scan for secrets with gitleaks over the whole history before going public; deleting a file in a later commit does not delete the secret, so rotate the key first and rewrite history afterwards.</li>
<li>The diagram must match the code: generate it from <code>architecture.json</code> and compare it with the resource types in Bicep.</li>
<li>Keep the lab under budget with a build-then-delete habit: stop is not delete, a budget only notifies, and alerts arrive late.</li>
<li>"Rebuildable" must be something you actually did: tear down completely (remember to purge Key Vault), rebuild once and log it.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bicep overview — Microsoft Learn</span><span class="lc-sub">The home page of Bicep: syntax, modules, what-if. Read it to double-check every option in the sample repo.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Cost Management + Billing — Microsoft Learn</span><span class="lc-sub">Budgets, alerts, Cost analysis and the delay of cost data; read the budget part before building the lab.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks — scan code and git history for secrets</span><span class="lc-sub">How to install, the <code>git</code> and <code>dir</code> commands, the <code>gitleaks:allow</code> comment and the config file.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines — Microsoft Learn</span><span class="lc-sub">Documentation for stages, jobs, environments, approvals and connecting a GitHub repo.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (01/2024)</span><span class="lc-sub">The source page for the test-account incident; read it to retell it exactly as the page says, no more.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.3 · Hồ sơ dự án</span>
<h2>Một hồ sơ Azure đáng tin là một repo mà người lạ dựng lại được, thấy được hoá đơn, và xoá sạch được</h2>
<p class="lead">Bài 11.1 chọn chứng chỉ, bài 11.2 luyện trả lời. Bài này làm phần còn lại: một <strong>dự án hồ sơ</strong> (portfolio, tức bộ sản phẩm bạn cho người tuyển dụng xem) về LabFlow trên Azure, công khai trên GitHub, có Bicep, có Azure Pipelines, có sơ đồ kiến trúc, và có <em>bằng chứng</em> chi phí. Học xong bạn dựng được khung repo, tự soi nó như người tuyển dụng sẽ soi, quét bí mật trước khi công khai, giữ cả đợt lab dưới ngân sách, và dỡ sạch bằng một lệnh.</p>

<h3>Hai phút đầu của người mở hồ sơ của bạn (tình huống giả định)</h3>
<p>Giả sử một kỹ sư ở công ty outsourcing nhận được đường dẫn repo của bạn kèm đơn xin thực tập DevOps. Người đó có hai phút giữa hai cuộc họp. Họ không chạy thử gì cả. Họ làm bốn việc theo thứ tự này:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0:00–0:30</span><span class="lz-t">Đọc README</span><span class="lz-d">Repo này dựng cái gì, chạy lại thế nào, tốn bao nhiêu, xoá ra sao. Thiếu một trong bốn thì họ nghi ngờ.</span></div>
<div class="lz-step"><span class="lz-k">0:30–1:00</span><span class="lz-t">Nhìn sơ đồ</span><span class="lz-d">Có một sơ đồ, và nó khớp với thư mục <code>infra/</code> bên dưới chứ không phải ảnh lấy từ mạng.</span></div>
<div class="lz-step"><span class="lz-k">1:00–1:30</span><span class="lz-t">Mở pipeline</span><span class="lz-d">Có xem trước thay đổi (what-if) trước khi deploy, có bước duyệt, và không có mật khẩu viết cứng.</span></div>
<div class="lz-step"><span class="lz-k">1:30–2:00</span><span class="lz-t">Tìm hoá đơn và lệnh dọn</span><span class="lz-d">Một người đã tự trả tiền cho lab sẽ có thói quen dọn. Chưa thấy dấu vết dọn thì khó tin là bạn từng chạy thật.</span></div>
</div>
<p>Bài này đi theo đúng bốn cái nhìn đó. Mỗi thứ họ tìm là một <em>bằng chứng</em> (evidence, tức thứ người khác kiểm được mà không cần tin lời bạn).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">Interview Prep 1.3 — GitHub và portfolio làm chỗ dựa cho CV</a> (kho ghim, README, lịch sử sạch) và <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">1.2 — Viết dự án trong CV</a> (vai trò, quyết định, sự cố, kết quả). Bài đó dạy cách trình bày dự án bất kỳ; bài này chỉ dạy phần RIÊNG của một dự án Azure/DevOps: dựng bằng mã, pipeline không bí mật, sơ đồ khớp mã, và hoá đơn.</p></div>

<h3>"Chứng minh được" nghĩa là gì: mỗi lời nói đi kèm một thứ kiểm được</h3>
<p>Trong CV bạn viết "dùng managed identity, không lưu bí mật". Người đọc không có cách nào tin hay không tin câu đó. Hồ sơ tốt thay câu nói bằng một tệp họ mở ra là thấy. Bảng dưới là phép dịch bạn sẽ dùng suốt bài:</p>
<table>
<thead><tr><th>Bạn nói</th><th>Bằng chứng nằm ở đâu</th><th>Người xem kiểm bằng cách</th></tr></thead>
<tbody>
<tr><td>"Ứng dụng không cầm khoá"</td><td><code>identity: SystemAssigned</code> trong Bicep và một role assignment (gán quyền) cho Key Vault</td><td>Đọc <code>main.bicep</code> (khối web app) và <code>keyvault.bicep</code>; không thấy chuỗi bí mật nào trong <code>appSettings</code></td></tr>
<tr><td>"Pipeline không lưu bí mật"</td><td><code>azure-pipelines.yml</code> dùng <code>azureSubscription</code>, không có <code>az login</code>, không có biến mật khẩu</td><td>Đọc YAML (một phút) và nhìn lịch sử một lượt chạy xanh</td></tr>
<tr><td>"Xem trước rồi mới deploy"</td><td>Stage <code>WhatIf</code> đứng trước stage <code>Deploy</code>, có environment để gắn duyệt</td><td>Đọc thứ tự stage; ảnh chụp lượt chạy có bước chờ duyệt</td></tr>
<tr><td>"Giữ được chi phí"</td><td><code>docs/COST.md</code> có dòng thật từ Cost analysis (phân tích chi phí) và ảnh chụp</td><td>So ngày trong ảnh với ngày commit</td></tr>
<tr><td>"Dựng lại được, xoá sạch được"</td><td><code>scripts/teardown.sh</code> và một bản ghi một lần dỡ rồi dựng lại</td><td>Đọc script; đọc <code>rebuild-log.md</code></td></tr>
<tr><td>"Làm việc như đội thật"</td><td>Lịch sử PR, commit gắn work item, README có mục "Security notes"</td><td>Mở tab Pull requests và Commits</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — liệt kê công nghệ thay vì đưa bằng chứng.</strong> Một README chỉ có dòng "Azure, Bicep, Azure Pipelines, Key Vault, AKS" là một danh sách từ khoá, và người đọc đã thấy nó hàng trăm lần. Cách tránh: mỗi từ khoá trong README phải trỏ tới một tệp hoặc một ảnh. Từ khoá nào bạn chưa làm thì đừng ghi (xem thêm "luật chỉ nói điều đã đọc" ở bài 11.2).</p></div>

<h3>Bộ khung repo: mỗi thư mục trả lời một câu hỏi của người xem</h3>
<p>Đây là cây thư mục của repo mẫu đi kèm bài (tên <code>labflow-azure</code> trên GitHub của bạn). Bạn tự tạo lại nó; mỗi tệp dưới đây ứng với một dòng của bảng trên.</p>
<pre><code class="language-text">labflow-azure/
├── README.md                    # 4 câu: dựng gì, chạy lại sao, tốn bao nhiêu, xoá ra sao
├── azure-pipelines.yml          # Validate → WhatIf → Deploy (có duyệt)
├── .gitignore                   # chặn .env, *.pem, *.tfstate
├── infra/
│   ├── main.bicep               # plan, web app, log, gọi hai module
│   └── modules/
│       ├── storage.bicep        # không cho blob công khai
│       └── keyvault.bicep       # RBAC + role Secrets User cho web app
├── scripts/
│   └── teardown.sh              # xoá nhóm tài nguyên + purge Key Vault
└── docs/
    ├── architecture.json        # nguồn của sơ đồ
    ├── ARCHITECTURE.md          # sơ đồ Mermaid sinh từ tệp trên
    ├── COST.md                  # hoá đơn lab, điền số thật
    └── evidence/                # ảnh chụp, log what-if, nhật ký dựng lại</code></pre>
<p>Vì sao đặt repo trên GitHub chứ không chỉ trên Azure Repos? Vì người tuyển dụng gần như chắc chắn mở được liên kết GitHub công khai, còn tổ chức Azure DevOps của bạn thì không phải ai cũng vào được. Azure Pipelines đọc được repo GitHub (bạn nối repo qua giao diện của Azure DevOps theo trang tài liệu Azure Pipelines ở cuối bài; cú pháp pipeline đã học ở chương 9). Nếu muốn dùng thêm Boards và Repos như đội thật, giữ một bản ở Azure DevOps và đặt bản công khai trên GitHub làm "mặt tiền".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">README.md</div><div class="lz-nsub">Cửa vào. Người xem quyết định đọc tiếp hay đóng tab trong ba mươi giây.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">infra/ + docs/architecture.json</div><div class="lz-nsub">Hạ tầng bằng mã và sơ đồ của nó. Hai thứ phải nói cùng một chuyện.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">azure-pipelines.yml</div><div class="lz-nsub">Cách thay đổi đi vào Azure: xem trước, duyệt, không bí mật.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">scripts/teardown.sh + docs/COST.md</div><div class="lz-nsub">Chứng cứ bạn đã trả tiền thật và đã dọn thật.</div></div></div>
</div>

<h3>Chạy thử từng bước 1 — một "máy soi" làm việc của người đọc hồ sơ</h3>
<p>Hai phút của người đọc có thể viết thành luật để máy chạy thay. Mã của chương trình soi (khoảng 130 dòng: một hàm tách khối <code>resource</code> trong Bicep và 12 luật) nằm ở tệp <code>02-soi-ho-so.mjs</code> và <code>lib.mjs</code> trong thư mục demo đi kèm bài; bạn không cần đọc nó để theo bài. Thứ cần nhớ là <em>bảng 12 luật</em>:</p>
<table>
<thead><tr><th>#</th><th>Luật máy kiểm</th><th>Vì sao người xem quan tâm</th></tr></thead>
<tbody>
<tr><td>C1</td><td>README có đủ năm mục: what it builds, run it, cost, clean up, security</td><td>Cửa vào; thiếu mục là người xem không biết chạy lại hay dọn thế nào</td></tr>
<tr><td>C2</td><td>Mọi resource gắn tag được đều có <code>tags</code></td><td>Truy chi phí về đúng chủ và đúng môi trường</td></tr>
<tr><td>C3</td><td>Không có GUID (subscription, tenant, app id) viết cứng trong tệp</td><td>Định danh môi trường nên nằm ở tham số; mã role dựng sẵn được miễn</td></tr>
<tr><td>C4</td><td>Pipeline có từ hai stage trở lên, what-if đứng TRƯỚC deploy</td><td>Chứng tỏ có xem trước khi đổi hạ tầng</td></tr>
<tr><td>C5</td><td>Deploy chạy trong <code>deployment</code> job có <code>environment</code></td><td>Chỗ gắn bước duyệt</td></tr>
<tr><td>C6</td><td>Đăng nhập qua <code>azureSubscription</code>; không <code>az login</code>; không biến mật khẩu viết cứng</td><td>Chứng tỏ pipeline không giữ bí mật</td></tr>
<tr><td>C7</td><td>Agent ghim phiên bản (không dùng <code>-latest</code>)</td><td>Chạy lại sau nửa năm vẫn ra kết quả cũ</td></tr>
<tr><td>C8</td><td><code>.gitignore</code> chặn <code>.env</code>, <code>*.pem</code>, <code>*.tfstate</code></td><td>Chặn lỡ tay commit bí mật và state</td></tr>
<tr><td>C9</td><td>Cây thư mục không có tệp bí mật hay tệp state</td><td>Kiểm lại C8 trên thực tế</td></tr>
<tr><td>C10</td><td>Storage account không mở blob công khai</td><td>Một dòng cấu hình, nhưng là lỗi bị nêu tên nhiều nhất</td></tr>
<tr><td>C11</td><td>Có <code>scripts/teardown.sh</code> và đã <code>chmod +x</code></td><td>Bằng chứng bạn dọn được</td></tr>
<tr><td>C12</td><td>Có <code>docs/architecture.json</code>, <code>ARCHITECTURE.md</code>, <code>COST.md</code></td><td>Sơ đồ và hoá đơn nằm trong repo, không phải trong lời nói</td></tr>
</tbody>
</table>
<p>Chương trình áp 12 luật đó lên hai thư mục: <code>repo-mau</code> (repo mẫu của bài) và <code>repo-xau</code> (một repo cố tình làm sai: mật khẩu viết cứng, <code>az login</code> trong YAML, storage mở blob công khai, không tag, có tệp state). Đây là output của lần chạy trên máy soạn:</p>
<div class="out">MÔ PHỎNG (không phải Azure/Bicep/Azure DevOps thật) — luật do bài tự đặt; Bicep đọc bằng biểu thức chính quy, YAML đọc bằng js-yaml

== repo-mau: 11 tệp
✓ C1 README có đủ 5 mục: what it builds, run it, cost, clean up, security
✓ C2 Mọi resource gắn tag được đều có tags (owner, env, cost-center…)
✓ C3 Không có GUID (subscription/tenant/app id) viết cứng trong tệp
✓ C4 Pipeline có ≥ 2 stage, what-if đứng TRƯỚC stage deploy
✓ C5 Deploy chạy trong deployment job có environment (chỗ gắn duyệt)
✓ C6 Đăng nhập Azure qua service connection (azureSubscription), không az login, không biến bí mật viết cứng
✓ C7 Agent ghim phiên bản (vmImage không phải "…-latest")
✓ C8 .gitignore chặn .env, *.pem, *.tfstate
✓ C9 Không có tệp bí mật/trạng thái trong cây thư mục
✓ C10 Storage account không mở truy cập blob công khai
✓ C11 Có scripts/teardown.sh chạy được (đã chmod +x)
✓ C12 Có docs/architecture.json, docs/ARCHITECTURE.md, docs/COST.md
Đạt 12/12</div>
<p>Phần repo xấu (rút gọn):</p>
<div class="out">== repo-xau: 4 tệp
✗ C1 README có đủ 5 mục: what it builds, run it, cost, clean up, security
      → thiếu mục: what it builds, run it, cost, clean up, security
✗ C2 Mọi resource gắn tag được đều có tags (owner, env, cost-center…)
      → 1/1 resource thiếu tags, vd Microsoft.Storage/storageAccounts (infra/main.bicep)
✗ C3 Không có GUID (subscription/tenant/app id) viết cứng trong tệp
      → 3 dòng, vd azure-pipelines.yml:9, azure-pipelines.yml:13, infra/main.bicep:1
✗ C4 Pipeline có ≥ 2 stage, what-if đứng TRƯỚC stage deploy
      → stage=0, what-if ở vị trí -1, deploy ở vị trí -1
✗ C5 Deploy chạy trong deployment job có environment (chỗ gắn duyệt)
      → không có deployment job nào khai báo environment
✗ C6 Đăng nhập Azure qua service connection (azureSubscription), không az login, không biến bí mật viết cứng
      → KHÔNG có azureSubscription; az login: CÓ; biến bí mật viết cứng: adminPassword</div>
<div class="callout warn"><p><strong>Mô phỏng, không phải công cụ thật.</strong> Mười hai luật do bài tự đặt dựa trên các trang tài liệu của Azure DevOps và Bicep; đây không phải Azure Policy, không phải Bicep linter, không phải bộ phân tích YAML của Azure DevOps. Bicep được đọc bằng biểu thức chính quy nên một tệp viết lạ (resource lồng nhau, <code>for</code> lặp) có thể làm luật đếm sai. YAML được đọc bằng js-yaml nên chỉ bắt được lỗi thụt lề và cấu trúc, không bắt được lỗi tên task. Dùng nó như một danh sách kiểm, không phải lời phán quyết.</p></div>
<p>Bạn không cần chép chương trình. Hãy chép bảng luật: mở một tệp <code>docs/CHECKLIST.md</code> trong repo của bạn với 12 dòng, và tự tích từng dòng trước khi gửi liên kết cho ai.</p>

<h3>Repo công khai: cái gì được lộ, cái gì không</h3>
<p>Công khai nghĩa là cả thế giới đọc được, kể cả <em>lịch sử</em> commit. Có ba nhóm thông tin, và mỗi nhóm một cách xử lý:</p>
<table>
<thead><tr><th>Nhóm</th><th>Ví dụ</th><th>Xử lý</th></tr></thead>
<tbody>
<tr><td>Bí mật thật</td><td>mật khẩu, client secret, chuỗi kết nối, khoá riêng, token cá nhân</td><td>KHÔNG BAO GIỜ vào repo. Nếu lỡ vào: xoay (đổi) bí mật TRƯỚC, rồi mới gỡ khỏi lịch sử</td></tr>
<tr><td>Định danh môi trường</td><td>subscription ID, tenant ID, địa chỉ email, tên miền nội bộ, IP</td><td>Không phải mật khẩu, nhưng giúp kẻ xấu nhắm đúng đích. Để trong tham số hoặc biến, che trong ảnh chụp</td></tr>
<tr><td>Thứ công khai theo thiết kế</td><td>mã role dựng sẵn (như Key Vault Secrets User), tên loại tài nguyên, phiên bản API</td><td>Để nguyên, nhưng ghi chú rõ để công cụ quét không bị bối rối</td></tr>
</tbody>
</table>
<p>Một nhóm thứ tư bạn phải biết nếu làm thực tập ở công ty outsourcing: <strong>mã và tài liệu của khách hàng không bao giờ được đưa vào hồ sơ cá nhân</strong>, dù bạn tự viết phần đó. Hợp đồng bảo mật (NDA) thường coi chúng là tài sản của khách. Đó là lý do hồ sơ này dựng trên LabFlow, một đề tài của riêng bạn. Chi tiết "được nói gì" xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Agile Teamwork 10.1 — NDA và những gì được nói</a>.</p>
<p>Trước khi bấm "Public", hãy quét. <a href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">gitleaks</a> là công cụ quét bí mật mã nguồn mở; lệnh <code>git</code> quét <em>cả lịch sử</em>, lệnh <code>dir</code> quét thư mục hiện tại. Cờ <code>--redact</code> che giá trị tìm thấy để chính log của bạn không lộ bí mật.</p>
<pre><code class="language-bash">gitleaks git --redact --verbose .    # quét mọi commit trong lịch sử
gitleaks dir --redact --verbose .    # quét các tệp hiện có trong thư mục</code></pre>
<p>Demo dưới đây là output thật của gitleaks 8.30.1 trên máy soạn. Chương trình tạo một kho git tạm, <em>ghép chuỗi token giả lúc chạy</em> (nên chuỗi đó không nằm trong mã nguồn bài), commit nó, rồi xoá tệp ở commit sau, và quét lại:</p>
<div class="out">== 1) Quét lịch sử git sau khi lỡ commit một token giả (gitleaks git --redact)
Finding: REDACTED
RuleID: github-pat
File: infra/deploy.env
Line: 1
Commit: 121728cf8f3cc48dba1c1dc1baff4c2b1a75c557
số phát hiện: 1 (mã thoát: 1)

== 2) Đã xoá tệp ở commit sau — quét lại cả lịch sử
số phát hiện trong lịch sử: 1 (mã thoát: 1)
tệp còn trong cây làm việc hiện tại? không

== 3) Quét thư mục repo-mau của bài (gitleaks dir)
số phát hiện: 0 (mã thoát: 0)

== 4) Cùng thư mục, nhưng bỏ qua chú thích gitleaks:allow (--ignore-gitleaks-allow)
Finding: kvSecretsUserRoleId = 'REDACTED'
RuleID: generic-api-key
File: chay/azd-11-3-ho-so/repo-mau/infra/modules/keyvault.bicep
Line: 11
số phát hiện: 1 (mã thoát: 1)</div>
<p>Đọc kết quả theo thứ tự:</p>
<ul>
<li><strong>Mục 1</strong>: gitleaks tìm ra luật <code>github-pat</code> ở <code>infra/deploy.env</code> và chỉ rõ commit. Giá trị bị che (<code>REDACTED</code>).</li>
<li><strong>Mục 2</strong>: bạn đã xoá tệp và cây làm việc không còn nó, nhưng lịch sử vẫn mang. Số phát hiện vẫn là 1. Xoá tệp ở commit sau <em>không</em> xoá bí mật.</li>
<li><strong>Mục 3 và 4</strong>: repo mẫu sạch (0 phát hiện) nhờ một chú thích <code>gitleaks:allow</code>. Khi bỏ qua chú thích, gitleaks báo 1 phát hiện luật <code>generic-api-key</code>. Đó là <strong>báo nhầm</strong> (false positive): dòng đó chứa mã role công khai của Azure và tên biến có chữ "Secrets". Bạn học được hai điều: công cụ quét có thể báo nhầm, và cách xử lý đúng là ghi chú lý do chứ không tắt cả công cụ.</li>
</ul>
<div class="callout warn"><p><strong>Chạy thật ở máy soạn, nhưng token là giả.</strong> Mọi giá trị đều tạo ngẫu nhiên và bị che; không có khoá thật nào được dùng. Mã thoát 1 nghĩa là "tìm thấy"; trong pipeline, mã thoát khác 0 làm bước đó đỏ.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — xoá tệp ở commit sau rồi tưởng đã xong.</strong> Lịch sử git giữ mọi phiên bản; ai clone repo đều có cả lịch sử. Cách tránh: (1) xoay bí mật ngay, vì khoá đã lộ thì coi như đã bị lấy; (2) mới gỡ khỏi lịch sử theo <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3 — Gỡ một bí mật bị lộ khỏi toàn bộ lịch sử</a>; (3) chạy <code>gitleaks git</code> lần nữa trước khi công khai. Thứ tự (1) rồi (2) quan trọng, vì gỡ lịch sử không lấy lại được bản đã bị ai đó sao chép.</p></div>

<p><strong>Làm sao chặn lỡ commit ngay từ đầu?</strong> Quét tay chỉ có tác dụng khi bạn nhớ chạy. Thêm ba lớp tự động, rẻ hơn nhiều so với dọn lịch sử về sau:</p>
<ol>
<li><strong>Pre-commit hook (chặn ngay trên máy bạn).</strong> Tạo tệp <code>.git/hooks/pre-commit</code> rồi <code>chmod +x</code>; gitleaks thoát mã 1 khi thấy bí mật nên commit bị từ chối. Đã chạy thật trên máy soạn (gitleaks 8.30.1): commit một tệp có token giả bị chặn, <code>git log</code> vẫn trống.</li>
<li><strong>Bước quét trong pipeline (chặn ở nơi mọi PR đi qua).</strong> Một bước <code>gitleaks dir --redact --verbose .</code> trả mã thoát 1 khi tìm thấy nên bước đỏ (đúng như bài đã giải thích ở trên). Agent Microsoft-hosted không có sẵn gitleaks: tải một bản phát hành <em>đã ghim phiên bản</em> và kiểm checksum, đừng dùng <code>curl ... | bash</code> (xem vụ Codecov ở "Góc kẻ xấu"). Phần này chưa chạy trong bài.</li>
<li><strong>Secret scanning và push protection của GitHub (chặn lúc <code>git push</code>).</strong> Với repo công khai, GitHub có quét bí mật và có thể từ chối cú đẩy chứa khoá nhận dạng được. Vào phần cài đặt bảo mật của repo để xem nó đang bật chưa; mặc định thay đổi theo thời gian nên đọc trang tài liệu hiện hành của GitHub thay vì tin trí nhớ. Đây là lớp độc lập với gitleaks: một lớp sót, lớp kia có thể bắt.</li>
</ol>
<pre><code class="language-bash">#!/usr/bin/env bash
# .git/hooks/pre-commit  (then: chmod +x .git/hooks/pre-commit)
gitleaks git --pre-commit --staged --redact --verbose</code></pre>
<p>Hook nằm trong <code>.git/</code> nên không được commit theo repo; mỗi máy phải cài lại. Vì vậy bước trong pipeline và push protection mới là lớp bảo đảm, hook chỉ là lớp nhanh nhất.</p>

<h3>Sơ đồ kiến trúc: một sơ đồ, và nó phải nói thật</h3>
<p>Sơ đồ trong hồ sơ hay sai một kiểu: vẽ đẹp, rồi mã đổi, sơ đồ nằm yên. Người đọc kỹ chỉ cần thấy một ô trên sơ đồ mà <code>main.bicep</code> không có là họ hiểu bạn không tự tay làm. Ba nguyên tắc:</p>
<ol>
<li><strong>Vẽ cái bạn đã dựng, không vẽ cái bạn muốn.</strong> Cái muốn dựng thì ghi vào mục "Kế hoạch tiếp" của README.</li>
<li><strong>Một sơ đồ cho một câu hỏi.</strong> Sơ đồ này trả lời "thành phần nào nói chuyện với thành phần nào". Đường đi của pipeline là sơ đồ thứ hai, đặt riêng.</li>
<li><strong>Sơ đồ sinh từ dữ liệu, kiểm được với mã.</strong> Lưu nút và mũi tên trong <code>docs/architecture.json</code>, sinh Mermaid từ đó, và có bước đối chiếu với loại tài nguyên trong Bicep.</li>
</ol>
<p>Dưới đây là sơ đồ của repo mẫu, đọc từ trái sang phải. Nó khớp với <code>main.bicep</code>: mỗi ô kiểu <code>Microsoft.*</code> có một resource tương ứng. Ô Nhà phát triển và ô Azure Pipelines không phải resource trong Bicep (chúng nằm ngoài Azure Resource Manager), nên máy so ở dưới bỏ qua chúng.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhà phát triển → Azure Pipelines</div><div class="lz-nsub">PR kích hoạt compile Bicep và what-if; merge vào main kích hoạt deploy sau bước duyệt.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Azure Pipelines → App Service (Node 22)</div><div class="lz-nsub">Đăng nhập bằng service connection kiểu workload identity federation, không có bí mật sống lâu.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">App Service plan B1 → App Service</div><div class="lz-nsub">Plan là "căn hộ" có giá theo giờ; web app là người ở. Plan tồn tại thì còn tính tiền.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">App Service → Key Vault</div><div class="lz-nsub">Managed identity của web app có role Key Vault Secrets User; Key Vault bật kiểm quyền bằng RBAC.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">App Service → Storage và Log Analytics</div><div class="lz-nsub">Storage cấm blob công khai; log HTTP và log console của web app đi vào workspace qua diagnostic settings.</div></div></div>
</div>
<p>Phần "sơ đồ như mã" nằm ở một tệp JSON nhỏ. Đây là đầu tệp của repo mẫu (rút gọn, còn thêm bốn nút và sáu mũi tên):</p>
<pre><code class="language-json">{
  "title": "LabFlow on Azure (portfolio)",
  "nodes": [
    { "id": "dev", "label": "Developer (pull request, merge)", "type": "actor" },
    { "id": "pipe", "label": "Azure Pipelines (stages, approval)", "type": "cicd" },
    { "id": "plan", "label": "App Service plan B1", "type": "Microsoft.Web/serverfarms" },</code></pre>
<p>Chương trình <code>04-kien-truc.mjs</code> sinh Mermaid từ tệp này (GitHub vẽ sơ đồ Mermaid ngay trong tệp Markdown, nên <code>docs/ARCHITECTURE.md</code> hiện thành hình), rồi đối chiếu mỗi nút có <code>type</code> kiểu <code>Microsoft.*</code> với các resource tìm thấy trong tệp Bicep. Output thật trên máy soạn gồm ba tình huống: nguyên vẹn, ai đó xoá module Key Vault mà quên sửa sơ đồ, và ai đó vẽ thêm Redis mà chưa viết Bicep.</p>
<div class="out">MÔ PHỎNG (không phải Bicep thật) — Bicep đọc bằng biểu thức chính quy, không biên dịch; quy tắc đối chiếu do bài tự đặt

== Mermaid sinh từ architecture.json
flowchart LR
  dev["Developer (pull request, merge)"]
  pipe["Azure Pipelines (stages, approval)"]
  plan["App Service plan B1"]
  web["App Service Node 22 (managed identity)"]
  kv["Key Vault (RBAC)"]
  st["Storage account (Blob, no public access)"]
  log["Log Analytics workspace"]
  dev --&gt;|"PR: compile + what-if"| pipe
  pipe --&gt;|"deploy via federated identity"| web
  plan --&gt;|"hosts"| web
  web --&gt;|"Secrets User role"| kv
  web --&gt;|"BLOB_ENDPOINT"| st
  web --&gt;|"diagnostic settings"| log

== Tình huống A — repo mẫu nguyên vẹn: 7 loại tài nguyên trong Bicep
  KHỚP: sơ đồ và Bicep nói cùng một chuyện

== Tình huống B — ai đó xoá module Key Vault khỏi Bicep nhưng quên sửa sơ đồ: 5 loại tài nguyên trong Bicep
  LỆCH: Sơ đồ vẽ Microsoft.KeyVault/vaults nhưng Bicep không có

== Tình huống C — ai đó vẽ thêm Redis vào sơ đồ nhưng chưa viết Bicep: 7 loại tài nguyên trong Bicep
  LỆCH: Sơ đồ vẽ Microsoft.Cache/redis nhưng Bicep không có</div>
<div class="callout warn"><p><strong>Mô phỏng, không phải Bicep thật.</strong> Chương trình chỉ so <em>tên loại tài nguyên</em> (như <code>Microsoft.KeyVault/vaults</code>) lấy bằng biểu thức chính quy; nó không biết resource có được tạo hay không (điều kiện, vòng lặp), không đọc tham số, không so thuộc tính. Hai loại <code>roleAssignments</code> và <code>diagnosticSettings</code> được khai là "không vẽ" trong <code>notDrawn</code> vì chúng là chi tiết hỗ trợ.</p></div>

<h3>Bicep và pipeline trong repo: hai tệp người xem đọc kỹ nhất</h3>
<p>Phần Bicep bạn đã học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-10-1-bicep">bài 10.1</a> (resource, param, module, what-if). Với hồ sơ, chỉ cần nhớ đúng một điều: mỗi lựa chọn bảo mật phải <em>nhìn thấy được</em> trong mã. Trước hết là tệp gốc <code>main.bicep</code>. Bản dưới đây là bản rút gọn (bỏ plan, workspace log và diagnostic settings; mọi dòng mã đều có nguyên văn trong tệp thật), giữ lại đúng các chỗ trả lời câu hỏi "bí mật nằm đâu, <code>principalId</code> từ đâu ra":</p>
<pre><code class="language-text">param owner string
param prefix string = 'labflow'
param env string = 'demo'
param location string = resourceGroup().location

var suffix = uniqueString(resourceGroup().id)      // stable per resource group: unique, repeatable names
var kvName = take('kv&#36;{prefix}&#36;{env}&#36;{suffix}', 24)  // Key Vault names: 3-24 characters
var tags = {
  app: 'labflow'
  env: env
  owner: owner
  'cost-center': 'portfolio'
}

module storage 'modules/storage.bicep' = {
  name: 'storage-&#36;{env}'
  params: {
    name: take('st&#36;{prefix}&#36;{env}&#36;{suffix}', 24)
    location: location
    tags: tags
  }
}

resource web 'Microsoft.Web/sites@2023-12-01' = {
  name: '&#36;{prefix}-&#36;{env}-&#36;{suffix}'
  location: location
  tags: tags
  identity: {
    type: 'SystemAssigned'                          // Azure creates the identity with the app
  }
  properties: {
    serverFarmId: plan.id                           // plan = Microsoft.Web/serverfarms (not shown)
    httpsOnly: true
    siteConfig: {
      appSettings: [
        {
          name: 'KEYVAULT_URI'                      // an address, never a secret value
          value: 'https://&#36;{kvName}&#36;{environment().suffixes.keyvaultDns}/'
        }
      ]
    }
  }
}

module vault 'modules/keyvault.bicep' = {
  name: 'vault-&#36;{env}'
  params: {
    name: kvName
    location: location
    tags: tags
    principalId: web.identity.principalId           // known only after the web app exists
  }
}</code></pre>
<ul>
<li><code>identity: { type: 'SystemAssigned' }</code>: Azure tạo một danh tính cho web app cùng lúc tạo app, và xoá nó khi xoá app. Không có mật khẩu nào để bạn giữ.</li>
<li><code>principalId: web.identity.principalId</code>: đây là <em>object ID</em> của danh tính vừa tạo, chỉ biết được sau khi web app tồn tại. Vì module <code>vault</code> dùng giá trị này, Bicep tự hiểu phải tạo web app trước (phụ thuộc ngầm); bạn không phải khai báo thứ tự. Module Key Vault nhận nó ở tham số và gán role đọc bí mật cho đúng danh tính đó.</li>
<li><code>uniqueString(resourceGroup().id)</code>: tên web app, storage và Key Vault phải duy nhất toàn cầu. Chuỗi này ổn định theo từng resource group, nên chạy lại cho cùng tên (điều này có hệ quả với Key Vault, xem phần dỡ bỏ).</li>
<li><code>KEYVAULT_URI</code> trong <code>appSettings</code> chỉ là <em>địa chỉ</em> của vault. Giá trị bí mật nằm trong Key Vault và ứng dụng đọc lúc chạy bằng danh tính của nó, nên <code>appSettings</code> không chứa chuỗi bí mật nào.</li>
</ul>
<p>Module storage ngắn (24 dòng); điều người xem tìm là <code>allowBlobPublicAccess: false</code> và <code>minimumTlsVersion</code>:</p>
<pre><code class="language-text">@minLength(3)
@maxLength(24)
param name string
param location string
param tags object = {}

resource sa 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: name
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    supportsHttpsTrafficOnly: true
  }
}

output blobEndpoint string = sa.properties.primaryEndpoints.blob</code></pre>
<p>Rồi đến module Key Vault. Nó là ví dụ tốt, vì nó chứa bốn lựa chọn trong 40 dòng: kiểm quyền bằng RBAC, xoá mềm bảy ngày, role chỉ đọc bí mật, và quyền cấp cho danh tính của web app chứ không cho một người.</p>
<pre><code class="language-text">@minLength(3)
@maxLength(24)
param name string
param location string
param tags object = {}

@description('Object ID of the web app managed identity')
param principalId string

// Built-in role "Key Vault Secrets User" (a public constant, not a secret)
var kvSecretsUserRoleId = '4633458b-17de-408a-b874-0445c86b69e6' // gitleaks:allow (public built-in role id)

resource kv 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: name
  location: location
  tags: tags
  properties: {
    tenantId: subscription().tenantId
    sku: {
      family: 'A'
      name: 'standard'
    }
    enableRbacAuthorization: true
    enableSoftDelete: true
    softDeleteRetentionInDays: 7
  }
}

resource readSecrets 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(kv.id, principalId, kvSecretsUserRoleId)
  scope: kv
  properties: {
    principalId: principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', kvSecretsUserRoleId)
  }
}

output name string = kv.name</code></pre>
<p>Hai chi tiết bạn có thể bị hỏi. Một: <code>name: guid(...)</code> vì tên của role assignment bắt buộc là một GUID, và dùng <code>guid()</code> với đầu vào cố định để lần deploy sau cho cùng kết quả. Hai: <code>principalType: 'ServicePrincipal'</code> báo trước loại danh tính để tránh lỗi "chưa thấy danh tính" khi vừa tạo xong web app (danh tính cần một lúc để lan ra trong Entra ID).</p>
<p>Pipeline của repo mẫu có ba stage, đúng ba cái nhìn của người đọc (compile, xem trước, deploy có duyệt):</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main

pr:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-24.04

variables:
  resourceGroup: rg-labflow-portfolio

stages:
  - stage: Validate
    displayName: Compile Bicep
    jobs:
      - job: build_bicep
        steps:
          - script: az bicep build --file infra/main.bicep --stdout &gt; /dev/null
            displayName: Bicep compiles without errors

  - stage: WhatIf
    displayName: Preview changes
    dependsOn: Validate
    jobs:
      - job: what_if
        steps:
          - task: AzureCLI@2
            displayName: what-if on the resource group
            inputs:
              azureSubscription: sc-labflow-portfolio
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: |
                az group show --name "$(resourceGroup)" --output none &#92;
                  || { echo "##vso[task.logissue type=error]Resource group $(resourceGroup) not found. Recreate it and re-grant the pipeline roles first (lab step 1)."; exit 1; }
                az deployment group what-if &#92;
                  --resource-group "$(resourceGroup)" &#92;
                  --template-file infra/main.bicep &#92;
                  --parameters owner=portfolio env=demo

  - stage: Deploy
    displayName: Deploy (needs approval)
    dependsOn: WhatIf
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: deploy_demo
        environment: labflow-portfolio
        strategy:
          runOnce:
            deploy:
              steps:
                - checkout: self
                - task: AzureCLI@2
                  displayName: Create or update the infrastructure
                  inputs:
                    azureSubscription: sc-labflow-portfolio
                    scriptType: bash
                    scriptLocation: inlineScript
                    inlineScript: |
                      az group show --name "$(resourceGroup)" --output none &#92;
                        || { echo "##vso[task.logissue type=error]Resource group $(resourceGroup) not found. Recreate it and re-grant the pipeline roles first (lab step 1)."; exit 1; }
                      az deployment group create &#92;
                        --resource-group "$(resourceGroup)" &#92;
                        --template-file infra/main.bicep &#92;
                        --parameters owner=portfolio env=demo</code></pre>
<p>Điểm cần để ý:</p>
<ul>
<li><code>azureSubscription: sc-labflow-portfolio</code>: đăng nhập Azure bằng một service connection (kết nối dịch vụ). Ghi thẳng tên; tài liệu Microsoft nói không chỉ định service connection bằng biến được. Nếu connection dùng workload identity federation, Azure DevOps xin token ngắn hạn mỗi lượt chạy và không có mật khẩu nào để lộ. Cách tạo nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">bài 9.4</a>.</li>
<li><code>deployment: deploy_demo</code> với <code>environment: labflow-portfolio</code>: <em>chỗ gắn bước duyệt</em>. Bước duyệt không viết trong YAML; bạn đặt trong Azure DevOps ở mục Environments, phần Approvals and checks (chi tiết ở <a href="/courses/azure-devops/learn?lessonSlug=azd-9-5-environment">bài 9.5</a>). Vì vậy README nên nói rõ điều này, và ảnh chụp bước chờ duyệt là bằng chứng.</li>
<li><code>condition: ... 'refs/heads/main'</code>: chỉ nhánh main mới deploy. PR chỉ chạy hai stage đầu.</li>
<li><code>pr:</code> khối này chỉ có tác dụng khi repo nằm trên GitHub. Với Azure Repos, bạn bật kiểm tra build qua chính sách nhánh (bài 8.2).</li>
<li><code>az group show ... || exit 1</code> ở đầu hai stage WhatIf và Deploy: pipeline <em>không tự tạo</em> resource group, vì tạo nhóm cần quyền ở cấp subscription mà service connection của bạn cố tình không có (xem bẫy ngay dưới). Sau khi chạy <code>teardown.sh</code>, nhóm không còn, nên mỗi lần push main hoặc mở PR thì stage WhatIf đỏ với dòng báo rõ nhóm không tồn tại. Đó là hành vi đúng, không phải lỗi mã. Hoặc tạm tắt pipeline (đặt trạng thái pipeline sang Disabled/Paused trong cài đặt của nó) khi nhóm đang không có, hoặc dựng lại nhóm trước (bước 1 của vòng đời lab, bên dưới).</li>
</ul>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Bicep CLI và không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> <code>az bicep build --file infra/main.bicep</code> chạy xong không in lỗi; pipeline chạy xanh ba stage, stage Deploy dừng chờ duyệt. Tệp YAML đã qua js-yaml (đọc được, có đủ ba stage) nhưng chưa qua bộ phân tích của Azure DevOps; tên task và thuộc tính (<code>AzureCLI@2</code>, <code>azureSubscription</code>, <code>scriptLocation</code>) lấy theo tài liệu và các bài 9.x. <strong>Đạt khi:</strong> stage WhatIf in danh sách thay đổi, và không có dòng nào chứa mật khẩu trong log.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — pipeline công khai mà ai cũng chạy được.</strong> Repo công khai nghĩa là người lạ có thể fork và mở PR. Nếu service connection của bạn cho phép mọi pipeline dùng và có quyền rộng, một PR độc hại có thể cố dùng danh tính của bạn. Cách tránh: giới hạn quyền của service connection ở <em>một resource group</em> của lab, không cấp trên cả subscription; đặt deploy sau environment có duyệt; và kiểm trong cài đặt pipeline rằng build từ fork không được chia sẻ bí mật (xem bài 9.7 về bảo mật pipeline và trang tài liệu bảo mật của Azure Pipelines).</p>
<p><strong>Nhưng "Contributor trên một resource group" chưa đủ cho repo này.</strong> Bicep của bài tạo một <code>Microsoft.Authorization/roleAssignments</code> (cho web app đọc Key Vault). Role Contributor cho phép tạo và sửa hầu hết resource, nhưng loại trừ các thao tác ghi và xoá trong <code>Microsoft.Authorization</code>, trong đó có <code>roleAssignments/write</code>. Kết quả: stage Deploy tạo xong plan, web app rồi gãy ở module Key Vault với lỗi <code>AuthorizationFailed</code>. Sửa bằng cách gán <em>thêm</em> cho service connection, cùng phạm vi nhóm, role <strong>Role Based Access Control Administrator</strong>, kèm điều kiện (ABAC) chỉ cho phép gán và gỡ đúng role Key Vault Secrets User. Role <strong>User Access Administrator</strong> cũng chạy được nhưng rộng hơn: nó cho phép gán cả Owner trong nhóm, tức là một PR độc hại có thể tự nâng quyền. Đừng "chữa" <code>AuthorizationFailed</code> bằng cách cấp Owner trên subscription; đó chính là điều bẫy này cảnh báo.</p></div>

<h3>Dựng, chụp bằng chứng, xoá: vòng đời một buổi lab</h3>
<p>Hồ sơ không phải chuyện bật lên một lần rồi để đó. Mỗi lần bạn làm việc với Azure, đi hết vòng sau; vòng này vừa tạo bằng chứng, vừa giữ tiền:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo nhóm có tag, cấp quyền</span><span class="lz-d">Một resource group riêng cho lab, tag <code>owner</code> và <code>env</code>; gán lại hai role cho service connection.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">what-if, lưu log</span><span class="lz-d">Xem trước thay đổi; lưu kết quả vào <code>docs/evidence/what-if.txt</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Deploy, kiểm, chụp ảnh</span><span class="lz-d">Mở hostname; chụp pipeline xanh; che tenant ID và email.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dỡ và purge</span><span class="lz-d">Chạy <code>teardown.sh</code>: xoá nhóm rồi xoá hẳn Key Vault đã xoá mềm. Quyền của pipeline trên nhóm mất theo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ghi hoá đơn</span><span class="lz-d">Hôm sau mở Cost analysis, chép dòng thật vào <code>COST.md</code>.</span></div>
</div>
<p>Các lệnh cho bước 1–3 (bước 1 gồm hai phần: tạo nhóm, rồi cấp quyền cho pipeline). Thay <code>&lt;region&gt;</code> bằng một vùng mà tài khoản của bạn được phép tạo (xem <code>az account list-locations</code>) và <code>&lt;your-name&gt;</code> bằng tên bạn. Lưu ý quan trọng: ngân sách và cảnh báo phải có từ <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> TRƯỚC khi chạy lệnh đầu tiên dưới đây.</p>
<pre><code class="language-bash"># Bước 1a: nhóm riêng, có tag chủ sở hữu và môi trường
az group create --name rg-labflow-portfolio --location &lt;region&gt; --tags owner=&lt;your-name&gt; env=demo

# Bước 1b: quyền cho service connection, chỉ trong nhóm này (làm lại sau MỖI lần dỡ)
SCOPE=&#36;(az group show --name rg-labflow-portfolio --query id --output tsv)
KV_SECRETS_USER=4633458b-17de-408a-b874-0445c86b69e6   # built-in role id, công khai
COND="((!(ActionMatches{'Microsoft.Authorization/roleAssignments/write'})) OR (@Request[Microsoft.Authorization/roleAssignments:RoleDefinitionId] ForAnyOfAnyValues:GuidEquals {&#36;KV_SECRETS_USER})) AND ((!(ActionMatches{'Microsoft.Authorization/roleAssignments/delete'})) OR (@Resource[Microsoft.Authorization/roleAssignments:RoleDefinitionId] ForAnyOfAnyValues:GuidEquals {&#36;KV_SECRETS_USER}))"
az role assignment create --assignee &lt;service-connection-app-id&gt; --role Contributor --scope "&#36;SCOPE"
az role assignment create --assignee &lt;service-connection-app-id&gt; --role "Role Based Access Control Administrator" &#92;
  --scope "&#36;SCOPE" --condition "&#36;COND" --condition-version "2.0"

# Bước 2: xem trước, lưu lại làm bằng chứng
az deployment group what-if --resource-group rg-labflow-portfolio &#92;
  --template-file infra/main.bicep --parameters owner=&lt;your-name&gt; env=demo &#92;
  | tee docs/evidence/what-if.txt

# Bước 3: dựng thật
az deployment group create --resource-group rg-labflow-portfolio &#92;
  --template-file infra/main.bicep --parameters owner=&lt;your-name&gt; env=demo</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh <code>group create</code> báo trạng thái tạo thành công; hai lệnh <code>role assignment create</code> in JSON của role vừa gán (bạn cần là Owner hoặc User Access Administrator trên nhóm để làm bước này; <code>&lt;service-connection-app-id&gt;</code> lấy ở trang Manage Service Principal của service connection). Chuỗi điều kiện ở trên theo mẫu "delegate role assignment" trong tài liệu Azure RBAC và chưa được chạy ở đây; nếu CLI báo lỗi cú pháp điều kiện, đối chiếu với trang đó, hoặc tạm gán trong cổng thông tin (Access control, Add role assignment, tab Conditions); <code>what-if</code> liệt kê các resource sẽ được tạo (plan, web app, storage, Key Vault, workspace, role assignment, diagnostic settings) và không có mục xoá nào, vì nhóm đang trống; <code>create</code> chạy xong và trả JSON có <code>hostname</code> ở phần outputs. <strong>Đạt khi:</strong> mở <code>https://&lt;hostname&gt;</code> thấy trang mặc định của App Service (chưa có mã LabFlow cũng được), và <code>docs/evidence/what-if.txt</code> không chứa subscription ID mà bạn chưa che. Tên vùng, tên SKU và độ dài từng lệnh phụ thuộc tài khoản của bạn; nếu lệnh báo lỗi quota (hạn mức) hay vùng không cho phép, chọn vùng khác chứ đừng chép lỗi lên mạng hỏi khi chưa che ID.</p></div>
<p>Đây là cú pháp thật mà Azure CLI 2.93.0 tự mô tả (chỉ <code>--help</code>, không đăng nhập). Dùng nó để kiểm lại cờ bạn gõ:</p>
<div class="out">== az version (trích)
  "azure-cli": "2.93.0",
== az group create: cờ chính
    --location -l                 [Required] : Location. Values from: &#96;az account list-locations&#96;.
    --name --resource-group -g -n [Required] : Name of the new resource group.
    --tags                                   : Space-separated tags: key[=value] [key[=value] ...].
== az deployment group what-if: cờ chính
    --resource-group -g [Required] : The resource group to execute deployment What-If operation at.
    --parameters -p                : Supply deployment parameter values.
    --template-file -f             : The path to the template file or Bicep file.
== az deployment group create: cờ chính
    --resource-group -g                [Required] : The resource group to create deployment at.
    --parameters -p                               : Supply deployment parameter values.
    --template-file -f                            : The path to the template file or Bicep file.
== az group delete: cờ chính
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.
== az keyvault purge: cờ chính
    --location -l          : Location of the deleted Vault or HSM.
    --name -n              : Name of the deleted Vault.
== az keyvault list-deleted: cờ chính
    --resource-type        : When --resource-type is not present the command will list all deleted
    --subscription         : Name or ID of subscription. You can configure the default subscription</div>
<div class="callout warn"><p><strong>Chạy thật ở máy soạn:</strong> chỉ lệnh <code>--help</code> và <code>az version</code>, với <code>AZURE_CONFIG_DIR</code> trỏ vào một thư mục rỗng; không có lệnh nào chạm tài khoản Azure. Output đã được trích bằng <code>grep</code> các dòng cờ chính.</p></div>
<p>Bước 4 là script dọn. Có một điều khiến nhiều người dựng lại lần hai bị lỗi: Key Vault bật xoá mềm (soft delete). Khi bạn xoá resource group, Key Vault vào trạng thái "đã xoá" và <strong>tên của nó vẫn bị giữ</strong> trong thời gian lưu giữ; tạo lại Key Vault cùng tên sẽ báo xung đột. Vì tên trong repo mẫu sinh từ <code>uniqueString(resourceGroup().id)</code>, cùng tên nhóm và cùng subscription sẽ cho cùng tên Key Vault, nên lần dựng lại gặp ngay chuyện này. Script xử lý bằng <code>az keyvault purge</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Delete the whole lab resource group, then purge soft-deleted Key Vaults
# so the same names can be created again on the next rebuild.
set -euo pipefail

RG="&#36;{1:-rg-labflow-portfolio}"

if [ "$(az group exists --name "$RG")" != "true" ]; then
  echo "Resource group $RG does not exist. Nothing to delete."
  exit 0
fi

echo "About to delete: $RG"
az group show --name "$RG" --query "tags" --output json
read -r -p "Type the group name to confirm: " answer
if [ "$answer" != "$RG" ]; then
  echo "Cancelled."
  exit 1
fi

vaults="$(az keyvault list --resource-group "$RG" --query "[].name" --output tsv)"
az group delete --name "$RG" --yes
for v in $vaults; do
  az keyvault purge --name "$v"
done
echo "Note: the pipeline roles were scoped to this group and are gone with it."
echo "Recreate the group and re-grant them before the next pipeline run."
echo "Done. Check the portal: Resource groups, then Cost analysis tomorrow."</code></pre>
<p><strong>Một hệ quả bạn phải nhớ:</strong> role assignment của service connection nằm <em>trên nhóm</em>, nên xoá nhóm là xoá luôn hai role đó. Mỗi lần dựng lại phải làm lại bước 1b trước khi pipeline chạy được; đây cũng là lý do pipeline phải kiểm nhóm tồn tại thay vì tự tạo.</p>
<p>Script có ba lớp an toàn: dừng nếu nhóm không tồn tại, in tag của nhóm rồi bắt bạn gõ lại đúng tên nhóm, và lấy danh sách Key Vault <em>trước</em> khi xoá (vì xoá xong thì không liệt kê được nữa). Nó đã qua shellcheck 0.11.0 trên máy soạn:</p>
<div class="out">shellcheck: sạch (0 cảnh báo)
version: 0.11.0</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> script in tag của nhóm, chờ bạn gõ tên; sau khi gõ đúng, <code>az group delete</code> chạy đến khi xong (có thể vài phút), rồi <code>az keyvault purge</code> chạy cho từng vault. <strong>Đạt khi:</strong> <code>az group exists --name rg-labflow-portfolio</code> in <code>false</code> và <code>az keyvault list-deleted</code> không còn vault của bạn. Nếu nhóm bị khoá xoá (bài 1.5 và 11.2), lệnh xoá sẽ bị từ chối; gỡ khoá trước. Nếu vault bật bảo vệ xoá hẳn (purge protection), <code>purge</code> sẽ bị từ chối và bạn phải chờ hết thời gian lưu giữ hoặc đổi tên.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "dựng lại được" mà chưa từng dựng lại.</strong> Nhiều repo chạy tốt lần một và gãy lần hai, vì tên bị giữ (Key Vault đã xoá mềm), hoặc vì thứ bạn tạo tay ngoài Bicep nay đã mất. Cách tránh: trước khi gửi hồ sơ, dỡ sạch rồi dựng lại từ đầu <em>một lần</em>, và ghi ngày giờ cùng số phút vào <code>docs/evidence/rebuild-log.md</code>. Một dòng ghi chép thật nặng hơn mười dòng lời hứa.</p></div>

<h3>Hoá đơn lab và cách giữ dưới ngân sách</h3>
<p>Ba nguyên tắc, theo thứ tự thời gian: <strong>ngân sách có trước tài nguyên</strong> (đã làm ở bài 0.1), <strong>chi phí gắn với một nhóm</strong> (nên xoá nhóm là hết tiền), và <strong>đọc hoá đơn bằng mắt</strong> sau mỗi buổi. Bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> đã dạy Cost Management; ở đây ta dùng nó như một công cụ làm bằng chứng. Nếu bạn cần nhớ vì sao chuyện "hoá đơn bất ngờ" xảy ra với người mới học cloud, xem <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-9-bat-dau-khi-khong-co">Cloud AWS 0.9 — Thảm hoạ cloud</a> (chuyện AWS nhưng cùng một cơ chế: quên tắt).</p>
<p>Ba điều mới của Azure bạn cần để giữ lab dưới ngân sách:</p>
<table>
<thead><tr><th>Điều cần biết</th><th>Vì sao quan trọng</th></tr></thead>
<tbody>
<tr><td><strong>Dừng web app không phải là xoá App Service plan.</strong> Plan là phần tính tiền theo giờ nó còn tồn tại (kiểm trang giá App Service để chắc với bậc giá bạn chọn)</td><td>Bấm Stop cho ứng dụng không làm hoá đơn của plan ngừng chạy. Muốn hết tiền: xoá plan, hay đơn giản hơn là xoá cả nhóm</td></tr>
<tr><td><strong>Ngân sách (budget) chỉ thông báo, không tự tắt tài nguyên</strong></td><td>Mail đến, nhưng máy vẫn chạy cho đến khi bạn (hoặc một tự động hoá bạn tự nối vào action group) tắt nó</td></tr>
<tr><td><strong>Dữ liệu chi phí và cảnh báo đến muộn</strong> (tài liệu Cost Management nói có độ trễ; đọc trang để biết mức hiện hành)</td><td>Khi mail "đã dùng 90%" đến, thực tế bạn đã tiêu hơn con số đó. Vì vậy đặt mốc cảnh báo SỚM, và đừng dựa vào cảnh báo thay cho thói quen xoá</td></tr>
</tbody>
</table>
<p><strong>Cảnh báo đặt ở đâu, và đặt mốc nào?</strong> Trong Cost Management, mục Budgets, mỗi budget có các <em>alert condition</em> (điều kiện cảnh báo); mỗi điều kiện gồm một phần trăm của ngân sách, loại mốc, và người nhận (email hoặc action group). Budget hỗ trợ <strong>hai loại mốc</strong>: <em>actual</em> (đo theo chi phí đã phát sinh) và <em>forecasted</em> (đo theo số Azure dự báo cho cả kỳ từ nhịp tiêu hiện tại). Hãy đặt ít nhất <strong>một mốc forecasted</strong> và <strong>một mốc actual thấp</strong> (ví dụ 50%): với lab chỉ sống vài giờ, dự báo ít dữ liệu nên có thể chưa kịp báo, còn mốc actual thấp là lưới an toàn. Cách tạo budget từng bước nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>; nếu đã làm bài đó, mở lại và kiểm hai loại mốc này có đủ chưa.</p>
<p>Hãy tự làm phép tính cho lab của mình trước khi bật gì. Chương trình <code>05-ngan-sach.mjs</code> dưới đây đọc tệp <code>chi-phi-gia-dinh.json</code> và tính bốn kịch bản. <strong>Mọi số trong tệp là GIẢ ĐỊNH, đơn vị "đv" không phải tiền, không phải giá Azure</strong>; bạn thay bằng giá lấy từ trang giá chính thức hoặc Azure Pricing Calculator, rồi chạy lại để có con số của bạn. Điều bài muốn bạn thấy là <em>hình dạng</em> của kết quả: thời gian tồn tại quyết định gần hết chi phí.</p>
<div class="out">PHÉP TÍNH (không phải output Azure) — số trong chi-phi-gia-dinh.json là giả định, đơn vị: đv (đơn vị GIẢ ĐỊNH, không phải tiền thật, không phải giá Azure)

Ngân sách tháng: 100 đv. Tổng đơn giá khi cả bộ cùng tồn tại: 1.0082 đv/giờ (= 1 + 6/730; chi phí bên dưới tính từ số chưa làm tròn)

Kịch bản                                                giờ tồn tại   chi phí  % ngân sách
A. Dựng xong để đó cả tháng                                      730    736.00  736.0%  VƯỢT
B. Dừng web app ngoài giờ nhưng KHÔNG xoá nhóm                   730    736.00  736.0%  VƯỢT
C. Dựng - demo - xoá: 4 buổi x 2 giờ                               8      8.07  8.1%
D. Như C, nhưng 1 buổi quên xoá qua đêm (14 giờ)                  22     22.18  22.2%

Nếu quên xoá cả bộ: hết ngân sách sau 99.18 giờ (khoảng 4.13 ngày).
Nếu dữ liệu chi phí/cảnh báo trễ 24 giờ (giả định): trong lúc chờ, bạn vẫn tiêu thêm 24.20 đv.
Muốn không vượt ngân sách dù tin báo đến muộn 24 giờ: đặt mốc cảnh báo SỚM nhất ở khoảng 75.80 đv (75.8% ngân sách) hoặc thấp hơn.</div>
<ul>
<li>Kịch bản A và B có chi phí <em>bằng nhau</em> vì trong mô hình, plan vẫn còn tồn tại cả tháng dù ứng dụng bị dừng (đây là chỗ "dừng khác xoá").</li>
<li>Kịch bản C (dựng, demo, xoá) chỉ tốn một phần nhỏ của kịch bản A, vì thời gian tồn tại ngắn.</li>
<li>Kịch bản D cho thấy một buổi quên xoá qua đêm làm chi phí tăng gần gấp ba so với C, dù chỉ là một đêm.</li>
<li>Dòng cuối: cảnh báo đến muộn nghĩa là mốc cảnh báo đầu tiên nên thấp hơn nhiều so với 90%.</li>
</ul>
<div class="callout warn"><p><strong>Phép tính tự lập, không phải output Azure.</strong> Mô hình chỉ có hai kiểu giá (theo giờ, theo tháng chia theo thời gian tồn tại) và bỏ qua mọi thứ khác: băng thông, số lượt gọi Key Vault, dữ liệu log, bậc giá miễn phí, làm tròn của hoá đơn thật. Số 24 giờ trễ cũng là giả định. Bạn tính lại bằng tay được: tổng đơn giá = 1 + (3 + 2 + 1) chia 730 = 1.0082 đv/giờ; chi phí kịch bản = tổng đơn giá nhân số giờ tồn tại (730 × 1.0082 = 736.0). Output in đơn giá 4 chữ số thập phân; nếu bạn làm tròn thành 1.01 trước rồi nhân thì ra 737.3, lệch chỉ vì làm tròn.</p></div>
<p>Còn một chuyện giúp hồ sơ của bạn khác người khác: <strong>công khai con số thật</strong>. Sau mỗi buổi, hôm sau mở Cost analysis (nhóm theo resource group hoặc theo tag), chép một dòng vào bảng của <code>docs/COST.md</code>: ngày, cái gì chạy, số giờ, chi phí hiển thị. Đừng ước chừng, vì đây là chỗ người xem tin hay không tin bạn.</p>
<div class="callout danger"><p><strong>Tình huống giả định để nhớ.</strong> Bạn dựng lab tối thứ Sáu, bấm Stop cho web app rồi đi ngủ vì "đã dừng". Plan vẫn tính tiền. Sáng thứ Hai không có mail nào, vì cảnh báo đầu tiên đặt ở 90% còn dữ liệu chi phí đến trễ. Chiều thứ Hai bạn mới thấy. Bài học không phải "đừng dùng cloud", mà là: <em>xoá nhóm cuối buổi, mốc cảnh báo thấp, và đọc Cost analysis hôm sau</em>.</p></div>

<h3>Viết hồ sơ ra giấy: README, CV và một phút kể chuyện</h3>
<p>README của repo mẫu có đúng năm mục (what it builds, run it, cost, clean up, security), và máy soi ở trên kiểm đúng năm mục đó. Viết bằng tiếng Anh ngắn, câu đơn giản; công ty outsourcing làm việc với khách nước ngoài nên README tiếng Anh là một điểm cộng nhỏ và không cần văn hay. Nếu bạn yếu tiếng Anh, viết từng câu ngắn, dùng đúng thuật ngữ của Azure (resource group, managed identity, what-if) vì chúng đã là tiếng Anh sẵn.</p>
<p>Dưới đây là khung README năm tiêu đề, mỗi tiêu đề kèm gợi ý một hai dòng viết gì. Phần gợi ý để bằng tiếng Anh vì README cũng bằng tiếng Anh; bạn thay chúng bằng nội dung thật của mình:</p>
<pre><code class="language-text"># LabFlow on Azure (portfolio)
One or two sentences: what this repo creates, and that it is a practice project, not a production service.

## What it builds
One line per Azure resource you really deployed. Link docs/ARCHITECTURE.md. Nothing you only plan.

## Run it yourself
Numbered, copy-paste commands: create the group, grant roles, what-if, deploy. Say what must exist first (subscription, budget, service connection).

## Cost
Link docs/COST.md. State your budget and alert thresholds. Give what one session cost, from a real line.

## Clean up
The one command that removes everything (scripts/teardown.sh) and what it also purges (the Key Vault).

## Security notes
What is NOT in the repo (secrets) and how the pipeline signs in. Which roles it has, on which scope. What is public on purpose. Which scans you ran, with date. Known gaps you chose not to fix.</code></pre>
<p>Mục "Security notes" dễ thành lời khuyên suông ("tuân thủ best practice"). Hãy viết bằng <em>sự kiện kiểm được</em>. Ví dụ cho repo mẫu: <em>"Pipeline signs in with workload identity federation. Roles: Contributor, and Role Based Access Control Administrator limited to the Key Vault Secrets User role, both on rg-labflow-portfolio only. gitleaks (git and dir): 0 findings on 10 Dec 2026. Role id in keyvault.bicep is a public built-in id. Known gap: Key Vault has no network restriction; access is controlled by RBAC only."</em> Mỗi câu ở đó người xem kiểm được ở một tệp hoặc một lệnh.</p>
<p>Với CV, mỗi gạch đầu dòng nên có động từ, thứ bạn làm, và bằng chứng. Mẫu dưới có chỗ trống cho bạn tự điền; <strong>đừng điền số bạn chưa đo</strong>:</p>
<pre><code class="language-text">- Dựng LabFlow trên Azure App Service bằng Bicep (3 module), tag mọi tài nguyên, dỡ và dựng lại được trong [N] phút (có nhật ký trong repo).
- Viết Azure Pipelines 3 stage: compile, what-if trên PR, deploy có duyệt; đăng nhập bằng service connection, không lưu bí mật.
- Giữ chi phí lab dưới ngân sách [X] bằng ngân sách có cảnh báo, dựng - xoá theo buổi; số liệu thật ở docs/COST.md.</code></pre>
<p>Khi kể trong phỏng vấn, dùng khung bốn bước của bài 11.2 (định nghĩa, ví dụ của bạn, đánh đổi, cách kiểm). Câu mở đầu cho dự án: <em>"Em dựng LabFlow lên Azure bằng Bicep và Azure Pipelines. Em cố tình giữ ba thứ kiểm được: không bí mật trong repo, xem trước trước khi deploy, và dỡ sạch bằng một lệnh. Repo công khai, em gửi đường dẫn."</em></p>

<h3>Khi nào KHÔNG cần: với cuongthai.com thì sao</h3>
<p>Hôm nay cuongthai.com chạy trên một VPS: Cloudflare, nginx, Docker Compose, ảnh build ở máy nhà, deploy bằng script <code>deploy-nha.sh</code>, bí mật nằm trong tệp <code>.env</code> trên VPS. Với một web cá nhân, như thế là <strong>đủ và hợp lý</strong>: một máy, một script, một người vận hành. Bài này <em>không</em> bảo bạn chuyển cuongthai.com sang Azure.</p>
<table>
<thead><tr><th>Việc cuongthai.com làm tay</th><th>Chỗ tương ứng trong hồ sơ Azure</th><th>Khi nào mới đáng dùng</th></tr></thead>
<tbody>
<tr><td>Script <code>deploy-nha.sh</code> chạy tay</td><td>Pipeline có what-if và bước duyệt</td><td>Khi có nhiều người cùng deploy, hoặc khách hàng đòi truy vết ai đổi gì</td></tr>
<tr><td>Bí mật trong <code>.env</code> trên VPS</td><td>Key Vault + managed identity</td><td>Khi bí mật phải xoay định kỳ, có kiểm toán, hoặc nhiều ứng dụng dùng chung</td></tr>
<tr><td>Dựng VPS bằng tay</td><td>Bicep, dựng và xoá bằng một lệnh</td><td>Khi cần nhiều môi trường giống nhau, hoặc dựng lại sau sự cố</td></tr>
<tr><td>Không có hoá đơn theo ngày</td><td>Cost analysis + ngân sách theo nhóm</td><td>Khi dùng dịch vụ tính theo giờ và có thể quên tắt</td></tr>
</tbody>
</table>
<p>Hồ sơ Azure là <em>bằng chứng bạn đã làm quen với cách làm của một tổ chức</em>, không phải kiến trúc tốt hơn cho web của bạn. Hai thứ nên tách: cuongthai.com vẫn chạy như cũ; LabFlow trên Azure là bài tập có thể xoá sạch.</p>

<h3>Góc kẻ xấu: hồ sơ công khai và tenant của chính bạn</h3>
<ul>
<li><strong>Repo công khai bị quét.</strong> Kẻ xấu chạy công cụ quét tự động trên mã công khai để tìm khoá và mật khẩu; không cần ai nhắm riêng bạn. Một token lọt vào lịch sử (như demo gitleaks ở trên) nên được coi là đã lộ ngay lúc đẩy lên. Phòng: quét trước khi công khai, cài pre-commit hook và bước gitleaks trong pipeline, bật secret scanning và push protection của GitHub (kiểm trang cài đặt của repo), và xoay khoá trước khi gỡ lịch sử.</li>
<li><strong>Midnight Blizzard (MSRC 19/01/2024).</strong> Theo trang của Microsoft, kẻ tấn công dùng kỹ thuật dò mật khẩu hàng loạt (password spray) vào một tài khoản thử nghiệm của một tenant cũ, không phải môi trường sản xuất, rồi truy cập email của một số tài khoản nội bộ. Chi tiết "tài khoản đó không bật MFA" nằm ở một bài viết sau của Microsoft; bài 2.4 đã kể đúng nguồn từng chi tiết. Bài học cho hồ sơ của bạn: <em>tenant lab cũng là tenant</em>. Bật MFA cho tài khoản quản trị của lab, và đừng để lại tài khoản thử nghiệm "chỉ để thử" với mật khẩu yếu.</li>
<li><strong>Script tải từ internet trong pipeline.</strong> Vụ Codecov 2021 (trang thông báo bảo mật chính thức của Codecov): một script tải-và-chạy bị sửa đổi, gửi biến môi trường của CI (chứa bí mật) ra ngoài, khách hàng phải xoay toàn bộ bí mật CI. Với hồ sơ: pipeline mẫu chỉ dùng task có sẵn và lệnh <code>az</code>; đừng thêm dòng <code>curl ... | bash</code> chỉ cho tiện.</li>
</ul>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu pipeline đỏ ngay sau khi tôi chạy teardown?</strong> Đúng như thiết kế: nhóm không còn nên WhatIf báo không tìm thấy nhóm. Dựng lại nhóm và cấp lại hai role (bước 1a và 1b), hoặc tạm tắt pipeline trong lúc nhóm vắng.</li>
<li><strong>Nếu tôi lỡ đẩy khoá lên repo công khai?</strong> Xoay (tạo khoá mới, thu hồi khoá cũ) ngay, rồi mới gỡ lịch sử. Đừng chỉ xoá commit.</li>
<li><strong>Nếu tài khoản Azure miễn phí của tôi hết hạn mức giữa chừng?</strong> Các dịch vụ có thể bị tạm ngưng; hạn mức và điều khoản thay đổi nên chỉ đọc trang chính thức của tài khoản miễn phí, đừng dựa vào trí nhớ. Ghi trạng thái đó vào README để người đọc hiểu vì sao pipeline không còn chạy.</li>
<li><strong>Nếu người xem không có Azure để chạy lại?</strong> Họ không cần chạy. Ảnh pipeline xanh, log what-if, nhật ký dựng lại và dòng chi phí là thứ họ cần.</li>
<li><strong>Nếu tôi chưa làm hết (chưa có AKS, chưa có PostgreSQL)?</strong> Ghi trung thực trong mục "Kế hoạch tiếp". Một hồ sơ nhỏ mà mọi dòng đều đúng tốt hơn một hồ sơ lớn có dòng nói quá.</li>
<li><strong>Nếu dự án thực tập của tôi dùng Azure của khách?</strong> Hồ sơ vẫn không chứa gì từ dự án đó. Bạn chỉ mang theo kỹ năng.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Intern tuần đầu</strong> thường được cấp quyền Reader hoặc Contributor ở <em>một resource group</em> của tenant khách hàng. Việc đầu tiên là đọc README và sơ đồ của repo hạ tầng; repo nào không có hai thứ này thì bạn hỏi người phụ trách.</li>
<li>Mọi tài nguyên có tag chủ sở hữu, môi trường, mã chi phí; thiếu tag bị Azure Policy chặn hoặc bị báo cáo.</li>
<li>Hạ tầng đi qua PR: compile, what-if, người review, rồi mới deploy; production nằm sau environment có duyệt.</li>
<li>Work item trong Azure Boards gắn với commit và PR, để khách hàng truy vết được yêu cầu nào dẫn tới thay đổi nào.</li>
<li>Có runbook (tài liệu từng bước cho sự cố) và hướng dẫn dọn; chi phí được theo dõi theo subscription hoặc nhóm, người nhận cảnh báo là nhóm thư của đội.</li>
<li>Bí mật nằm trong Key Vault; mã của khách nằm trong repo riêng của khách. Không ai chép chúng sang hồ sơ cá nhân.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Intern/fresher — "Giới thiệu dự án Azure của bạn trong một phút."</strong> Mẫu: nêu dựng gì (App Service, Key Vault, Storage, Log Analytics bằng Bicep), ba điều kiểm được (không bí mật trong repo, what-if trước deploy, dỡ sạch một lệnh), rồi đưa đường dẫn repo. Đào sâu: "Nếu mình clone repo của bạn thì có chạy lại được không? Bạn chứng minh bằng gì?" (nhật ký dựng lại, log what-if). Lỗi hay gặp: kể tên công nghệ, không nói quyết định và bằng chứng.</li>
<li><strong>Fresher — "Bạn giữ chi phí lab thế nào?"</strong> Mẫu: ngân sách có cảnh báo trước khi tạo tài nguyên; tag và một nhóm riêng; dựng và xoá theo buổi; đọc Cost analysis hôm sau và ghi vào COST.md. Đào sâu: "Ngân sách có tự tắt máy không?" (không, chỉ thông báo; muốn tự động phải nối action group và tự động hoá). "Tại sao đặt mốc cảnh báo thấp?" (dữ liệu chi phí đến muộn). Lỗi hay gặp: nói "đặt ngân sách là không lo".</li>
<li><strong>1–2 năm — "Pipeline của bạn deploy lên Azure thế nào mà không lưu bí mật, và PR đổi hạ tầng thì xem trước ra sao?"</strong> Mẫu: service connection kiểu workload identity federation, token ngắn hạn mỗi lượt chạy; PR chạy compile và what-if, deploy chỉ ở main sau environment có duyệt. Đào sâu: "Federated credential khớp theo những gì?" (issuer, subject, audience; xem 9.4). Lỗi hay gặp: nói "em lưu client secret trong variable group nhưng đánh dấu bí mật" rồi cho đó là không lưu.</li>
<li><strong>3+ năm — "Repo của bạn công khai. Người lạ fork và mở PR để dùng danh tính deploy của bạn thì sao?"</strong> Mẫu: service connection chỉ có quyền trên một resource group (Contributor, cộng Role Based Access Control Administrator có điều kiện chỉ cho phép role Key Vault Secrets User, vì Contributor không ghi được role assignment); deploy nằm sau environment có duyệt và chỉ chạy ở main; build từ fork không nhận bí mật (kiểm cài đặt); pipeline chỉ dùng task đã biết. Đào sâu: "Còn tenant ID trong log?" (không phải bí mật nhưng nên che). Lỗi hay gặp: nghĩ rằng repo công khai thì không thể an toàn, hoặc quên giới hạn phạm vi quyền.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>labflow-azure</code> trong máy bạn, chép cây thư mục ở phần "Bộ khung repo" (tệp có thể còn trống), rồi <code>git init</code>.</li>
<li>Viết <code>.gitignore</code> như repo mẫu và <code>README.md</code> với năm mục. Mục "Cost" ghi "xem docs/COST.md"; mục "Clean up" ghi tên script.</li>
<li>Viết <code>docs/architecture.json</code> theo mẫu với các nút bạn <em>đã</em> dựng ở các mốc dự án trước; đừng thêm nút chưa làm.</li>
<li>Cài gitleaks theo trang chính thức, chạy <code>gitleaks git --redact --verbose .</code> và <code>gitleaks dir --redact --verbose .</code>; sửa tới khi cả hai báo 0 phát hiện (hoặc phát hiện nào còn lại có chú thích lý do).</li>
<li>Nếu đã có Bicep từ bài 10.1: chạy vòng đời một buổi lab (nhóm có tag, what-if lưu log, deploy, dỡ bằng script, purge). Hôm sau điền một dòng thật vào <code>docs/COST.md</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> hai lệnh gitleaks báo 0 phát hiện trên lịch sử và cây làm việc; <code>az group exists --name rg-labflow-portfolio</code> in <code>false</code> sau khi dỡ; và <code>docs/COST.md</code> có ít nhất một dòng số thật lấy từ Cost analysis (không phải số ước chừng).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Portfolio (hồ sơ năng lực)</span><span class="v">Bộ sản phẩm công khai bạn cho người tuyển dụng xem; ở đây là một repo dựng được và xoá được.</span></div>
<div class="kv"><span class="k">Evidence (bằng chứng)</span><span class="v">Thứ người khác kiểm được mà không cần tin lời bạn: tệp, log, ảnh chụp có ngày.</span></div>
<div class="kv"><span class="k">what-if (xem trước thay đổi)</span><span class="v">Lệnh cho biết một lần deploy Bicep sẽ tạo, sửa hay xoá gì, trước khi làm thật.</span></div>
<div class="kv"><span class="k">Teardown (dỡ bỏ)</span><span class="v">Xoá toàn bộ môi trường lab bằng một script, gồm cả bước purge Key Vault.</span></div>
<div class="kv"><span class="k">Soft delete và purge (xoá mềm và xoá hẳn)</span><span class="v">Key Vault bị xoá vẫn giữ tên một thời gian; purge xoá hẳn để dùng lại tên.</span></div>
<div class="kv"><span class="k">False positive (báo nhầm)</span><span class="v">Công cụ quét báo có bí mật ở nơi không có; xử lý bằng chú thích lý do, không tắt công cụ.</span></div>
<div class="kv"><span class="k">Budget (ngân sách) và Cost analysis (phân tích chi phí)</span><span class="v">Budget thông báo khi chi tiêu chạm mốc; Cost analysis cho xem chi phí đã phát sinh theo nhóm hoặc tag.</span></div>
<div class="kv"><span class="k">Environment (môi trường triển khai)</span><span class="v">Đối tượng trong Azure DevOps nơi bạn đặt bước duyệt và kiểm tra trước khi một job deploy chạy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hồ sơ tốt thay mỗi lời nói bằng một thứ kiểm được: tệp Bicep, YAML, log what-if, ảnh có ngày, dòng chi phí thật.</li>
<li>Người đọc hồ sơ có hai phút: README, sơ đồ, pipeline, hoá đơn và lệnh dọn; thiếu một thứ là mất lòng tin.</li>
<li>Quét bí mật bằng gitleaks trên cả lịch sử trước khi công khai; xoá tệp ở commit sau không xoá bí mật, phải xoay khoá trước rồi mới gỡ lịch sử.</li>
<li>Sơ đồ phải khớp với mã: sinh từ <code>architecture.json</code> và đối chiếu với loại tài nguyên trong Bicep.</li>
<li>Giữ lab dưới ngân sách bằng thói quen dựng–xoá theo buổi: dừng không bằng xoá, ngân sách chỉ thông báo, cảnh báo đến muộn.</li>
<li>Dựng lại được phải là việc đã làm: dỡ sạch (nhớ purge Key Vault) rồi dựng lại một lần và ghi nhật ký.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bicep overview — Microsoft Learn</span><span class="lc-sub">Trang gốc của Bicep: cú pháp, module, what-if. Đọc để kiểm lại mọi tuỳ chọn trong repo mẫu.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/cost-management-billing/" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Cost Management + Billing — Microsoft Learn</span><span class="lc-sub">Ngân sách, cảnh báo, Cost analysis và độ trễ dữ liệu chi phí; đọc phần budget trước khi dựng lab.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks — quét bí mật trong mã và lịch sử git</span><span class="lc-sub">Cách cài, các lệnh <code>git</code> và <code>dir</code>, chú thích <code>gitleaks:allow</code> và tệp cấu hình.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/devops/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Azure Pipelines — Microsoft Learn</span><span class="lc-sub">Tài liệu stage, job, environment, approvals và kết nối repo GitHub.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (01/2024)</span><span class="lc-sub">Trang nguồn của vụ tài khoản thử nghiệm; đọc để kể lại đúng như trang nói, không hơn.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.4 — 🧪 Lab 11: audit your interview pack, then build and delete a real resource group|||11.4 — 🧪 Lab 11: soát hồ sơ phỏng vấn của bạn, rồi dựng và xoá một resource group thật",
      slug: "azd-11-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 11 và Mốc dự án 11: tự viết ba hàm để máy soát lời nói trong CV có bằng chứng chưa, câu trả lời phỏng vấn có khoe quá không và kế hoạch chứng chỉ đã cũ chưa, rồi chụp bằng chứng và xoá một resource group thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.4 · Lab and Project Milestone 11</span>
<h2>Lab 11: write three functions so a machine audits your own interview pack — which claims have evidence, which answers over-claim, which certificate plan is stale — then build, capture evidence for, and delete a real resource group</h2>
<p class="lead">The three previous lessons of chapter 11 taught three things: choosing certificates (11.1), practising answers (11.2), building a portfolio project (11.3). This lab merges them into one task, like the week before an Intern DevOps interview: you receive a draft pack that "looks fine" and must prove with a machine that every line in it comes with evidence. Part A runs on your machine and needs no Azure account. Part B builds, captures and deletes a real resource group on your own account. Part C is a spoken rehearsal.</p>

<h3>Minimum route — follow this order, do not read everything first</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Copy the files, install js-yaml</span><span class="lz-d">Create a folder <code>lab11</code> and copy the files from "The lab files". Run <code>npm init -y</code> then <code>npm install js-yaml@4</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Part A</span><span class="lz-d">Run <code>node check-lab11.mjs ./lab11.mjs</code> and fix the three functions until it is green at 35/35. This is the core of the lab.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Parts B, C and Milestone 11</span><span class="lz-d">Only after Part A is green: build and capture evidence on your account, rehearse aloud, fill in the <code>moc11.yml</code> card.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Clean up</span><span class="lz-d">Run <code>./lab-11.sh xoa</code>. This lab costs very little, but "clean up within the session" is exactly the habit employers want to see.</span></div>
</div>

<h3>Context and the task</h3>
<p>A made-up scenario. On Thursday afternoon the recruiting team of an outsourcing company (a company that builds software for outside customers) messages you: "Monday you interview for Intern DevOps, the customer project uses Azure and Azure DevOps; send the repo link in advance." You have the weekend. You open the three things you made in chapter 11 and see they are <em>claims</em>: a CV line "the pipeline stores no secret", six prepared answers, a certificate exam plan. The interviewer will ask: "Show me where this is proven."</p>
<p>Everyday picture: before handing over a building, the engineer does not only look at the blueprint; they walk a checklist: is the water valve locked, does the main door have a sign saying who holds the key. The three functions you write are that walk, but done by a machine, every time you edit the pack.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 3 — Certificate plan (lesson 11.1)</span><span class="lz-v">Was the syllabus checked recently, does the exam date fall after the exam code retires, was the prerequisite of an Expert-level certificate checked, does weekly study time exceed what you can carry. Function <code>planProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — Answers (lesson 11.2)</span><span class="lz-v">All four steps present, not too long, and any answer you have not actually done must not be spoken as if you had. Function <code>answerProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — CV/README claims (lesson 11.3)</span><span class="lz-v">Each claim points to a file; the file exists, has the required strings, lacks the forbidden strings, and does not leak a subscription identifier. Function <code>claimProblems</code>.</span></div>
</div>
<p>All three layers answer one question: can a machine catch the easy mistakes before an interviewer sees them. The machine does not replace the interviewer; it clears the easy errors so the rest of the interview is spent on the hard parts.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">Interview Prep — Lab: a 45-minute DevOps mock interview around an incident drill</a>: a mock interview with a script and a scoring sheet. This lab does not reteach how to run a mock interview; it prepares the Azure-specific part: which claims about Azure you can back with evidence, and which answers you should honestly start with "not done yet".</p></div>

<h3>What you carry from the previous three lessons</h3>
<table>
<thead><tr><th>Lesson</th><th>Idea to bring</th><th>Used in</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-11-1-chung-chi">11.1 Certificates</a></td><td>A syllabus changes over time and one exam code has a retirement date; open the Microsoft page to check; a certificate is only one line of evidence.</td><td><code>planProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-11-2-cau-hoi">11.2 Interview questions</a></td><td>The four-step frame: definition, your own example, trade-off, how to verify; and the rule "say only what you have read or done".</td><td><code>answerProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-11-3-ho-so">11.3 Portfolio project</a></td><td>Each claim comes with something checkable; a public repo must not leak a secret or an identifier; what you build must be deletable cleanly.</td><td><code>claimProblems</code>, Part B</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4 Service connection</a></td><td>A connection that uses workload identity federation (a time-limited letter of authority, no long-lived key kept).</td><td>sample data of <code>claimProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4 Cost</a></td><td>Budget and alerts set before you build; a dedicated resource group so one command deletes it.</td><td>Part B</td></tr>
</tbody>
</table>

<h3>Three kinds of content in this lab (read carefully to avoid mixing them up)</h3>
<ul>
<li><strong>Really run on the authoring machine (output blocks):</strong> <code>az … --help</code> from Azure CLI 2.93.0 (not logged in); the three functions, 35 tests and the report; the Milestone 11 checker; js-yaml; shellcheck. Measured on the authoring machine (macOS arm64, Node 26.8.1) — your machine will differ in versions and paths.</li>
<li><strong>Hand-written data (not tool output):</strong> <code>cv-claims.yml</code>, <code>tra-loi.json</code>, <code>ke-hoach.yml</code> and the files in <code>ho-so/</code> were written by the lesson. The draft <code>rg-tags.txt</code> only SIMULATES the shape of an <code>az group show</code> result with a fake identifier; it is not real output. The exam dates and retirement dates in <code>ke-hoach.yml</code> are sample data (the AZ-400 retirement date follows lesson 11.1); for your own plan, open the Microsoft page and use the real dates.</li>
<li><strong>The rule set belongs to the lesson, not to Microsoft:</strong> the thresholds in <code>rules.json</code> (30 days, 120 words, 8 hours a week, the list of boast words) were chosen by the lesson for practice; they are not a hiring rule or an exam rule.</li>
<li><strong>Commands for you to type on your own account (no output in the lesson):</strong> every <code>az</code> command that touches Azure in Part B. The lesson does not know your subscription or identifiers, so it does not invent results; each block has a "what you should see" box in words and a "Done when".</li>
<li><strong>No simulation dressed up as real:</strong> this lesson does not simulate Azure. When a function reads a hand-written file, the lesson says so.</li>
</ul>

<h3>Requirements (numbered)</h3>
<ol>
<li><code>claimProblems(claims, readFile, rules)</code>: catch <code>EV_FILE_MISSING</code> (the evidence file does not exist), <code>EV_MARKER_MISSING</code> (a string from <code>mustContain</code> is absent; each absent string is one finding), <code>EV_FORBIDDEN</code> (a string from <code>mustNotContain</code> is present; each present string is one finding), <code>EV_GUID</code> (the content matches a GUID pattern). The code <code>EV_NO_EVIDENCE</code> is already written.</li>
<li><code>answerProblems(answers, rules)</code>: catch <code>AN_TOO_LONG</code> (the four steps together exceed <code>maxWords</code> words), <code>AN_OVERCLAIM</code> (<code>didIt === false</code> yet a word from <code>overclaim</code> appears; each word is one finding), <code>AN_NOT_HONEST</code> (<code>didIt === false</code> yet the <code>verify</code> step lacks the <code>honestMarker</code> phrase). The code <code>AN_STEP_SHORT</code> is already written.</li>
<li><code>planProblems(plan, today, rules)</code>: catch <code>PL_STALE</code> (syllabus checked more than <code>maxAgeDays</code> days ago, or never), <code>PL_AFTER_RETIRE</code> (exam date not before the retirement date), <code>PL_PREREQ</code> (level <code>expert</code> without the prerequisite-checked flag), <code>PL_OVERLOAD</code> (weekly hours of exams that have a date exceed <code>maxHoursPerWeek</code>). The code <code>PL_NO_WHY</code> is already written.</li>
<li>Reach <code>35/35 phép thử đạt</code> (35 of 35 tests pass; the line is printed in Vietnamese by the script); on <code>nhap/</code> exactly 17 findings (7 + 5 + 5), on <code>nhap-sua/</code> zero.</li>
<li>Part B: build the group <code>rg-labflow-lab11</code>, capture evidence into files (without exposing the subscription identifier), delete it, then capture evidence of the deletion.</li>
<li>Part C: rehearse at least three answers aloud and record the weakest one.</li>
<li>Milestone 11: the <code>moc11.yml</code> card passes <code>check-moc11.mjs</code>; clean up all resources.</li>
</ol>

<h3>The lab files (copy verbatim into your working folder)</h3>
<p>Create a folder <code>lab11</code>, run <code>npm init -y</code> and <code>npm install js-yaml@4</code> inside it (commands on your machine, Node 22 or newer). You do not need to edit <code>package.json</code>: Node always reads <code>.mjs</code> files as ES modules. The first file holds the thresholds. The values belong to the lesson; you may change them to experiment:</p>
<pre><code class="language-json">{
  "guidPattern": "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}",
  "overclaim": ["production", "chuyên gia", "nhiều năm", "khách hàng thật"],
  "honestMarker": "chưa làm",
  "minStepChars": 20,
  "maxWords": 120,
  "maxAgeDays": 30,
  "maxHoursPerWeek": 8
}</code></pre>
<p>The second file is your starting point — three functions, each with one error code already written so you learn how to read the data, and the rest marked <code>TODO</code>. The helper <code>dayNumber</code> turns a <code>YYYY-MM-DD</code> string into a number of days since 1970-01-01 so dates subtract exactly:</p>
<pre><code class="language-javascript">// lab11.mjs — BẠN VIẾT ba hàm. Mỗi hàm trả một mảng phát hiện: { code, where, msg }. Mảng rỗng = sạch.
// Mỗi hàm đã có SẴN một mã lỗi để bạn học cách đọc dữ liệu; các mã còn lại ghi là TODO.

const words = (s) =&gt; String(s ?? '').trim().split(/&#92;s+/).filter(Boolean).length;
const dayNumber = (iso) =&gt; Date.parse(&#96;&#36;{iso}T00:00:00Z&#96;) / 86400000; // số ngày kể từ 1970-01-01

// 1) Lời nói trong CV/README -&gt; bằng chứng. readFile(đườngDẫn) trả chuỗi nội dung, hoặc null nếu tệp không có.
export function claimProblems(claims, readFile, rules) {
  const out = [];
  for (const c of claims) {
    if (!c.evidence) {
      out.push({ code: 'EV_NO_EVIDENCE', where: c.id, msg: 'lời nói không trỏ tới bằng chứng nào' });
      continue;
    }
    // TODO EV_FILE_MISSING   : readFile(c.evidence) trả null
    // TODO EV_MARKER_MISSING : thiếu MỘT chuỗi trong c.mustContain (mỗi chuỗi thiếu = một phát hiện)
    // TODO EV_FORBIDDEN      : có MỘT chuỗi trong c.mustNotContain (mỗi chuỗi có mặt = một phát hiện)
    // TODO EV_GUID           : nội dung khớp new RegExp(rules.guidPattern) — mã subscription/tenant lọt vào bằng chứng
  }
  return out;
}

// 2) Một câu trả lời phỏng vấn theo bốn bước: define, example, tradeoff, verify (+ didIt: đã tự làm chưa).
export function answerProblems(answers, rules) {
  const out = [];
  for (const a of answers) {
    for (const step of ['define', 'example', 'tradeoff', 'verify']) {
      if (String(a[step] ?? '').trim().length &lt; rules.minStepChars) {
        out.push({ code: 'AN_STEP_SHORT', where: &#96;&#36;{a.id}.&#36;{step}&#96;, msg: &#96;bước "&#36;{step}" dưới &#36;{rules.minStepChars} ký tự&#96; });
      }
    }
    // TODO AN_TOO_LONG   : tổng số từ của bốn bước (dùng words) vượt rules.maxWords
    // TODO AN_OVERCLAIM  : a.didIt === false mà bốn bước chứa một từ trong rules.overclaim (không phân biệt hoa/thường)
    // TODO AN_NOT_HONEST : a.didIt === false mà bước verify KHÔNG chứa rules.honestMarker (không phân biệt hoa/thường)
  }
  return out;
}

// 3) Kế hoạch chứng chỉ. today là chuỗi 'YYYY-MM-DD'. Dùng dayNumber để so ngày.
export function planProblems(plan, today, rules) {
  const out = [];
  for (const e of plan.exams) {
    if (String(e.why ?? '').trim().length &lt; rules.minStepChars) {
      out.push({ code: 'PL_NO_WHY', where: e.code, msg: 'lý do thi dưới ' + rules.minStepChars + ' ký tự' });
    }
    // TODO PL_STALE        : syllabusCheckedOn thiếu, hoặc cách today hơn rules.maxAgeDays ngày
    // TODO PL_AFTER_RETIRE : có cả examDate và retireOn mà examDate &gt;= retireOn
    // TODO PL_PREREQ       : e.level === 'expert' mà e.prereqChecked !== true
  }
  // TODO PL_OVERLOAD       : tổng hoursPerWeek của các kỳ thi CÓ examDate vượt rules.maxHoursPerWeek (where: 'plan')
  return out;
}</code></pre>
<p>The third file is the test suite. It uses an in-memory fake instead of the disk, so it is fast and touches no real file; each red test says what the function returned versus what was needed:</p>
<pre><code class="language-javascript">// check-lab11.mjs &lt;tệp-hàm.mjs&gt; — chạy phép thử cho ba hàm. Mã thoát 1 nếu còn phép đỏ.
import path from 'node:path';
import { readFileSync } from 'node:fs';

const mod = await import(new URL(process.argv[2] ?? './lab11.mjs', &#96;file://&#36;{process.cwd()}/&#96;).href);
const rules = JSON.parse(readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
let ok = 0, tong = 0;
const test = (ten, fn) =&gt; {
  tong++;
  try { fn(); ok++; } catch (e) { console.log(&#96;✗ &#36;{ten}&#92;n    &#36;{e.message}&#96;); }
};
const codes = (r) =&gt; r.map((f) =&gt; f.code).sort().join(',');
const eq = (got, want) =&gt; { if (got !== want) throw new Error(&#96;cần [&#36;{want}] nhưng được [&#36;{got}]&#96;); };

// ---- hàm 1: claimProblems (bộ nhớ giả thay cho đĩa)
const kho = { 'a.yml': 'azureSubscription: sc-lab&#92;n', 'b.yml': 'az login&#92;nclientSecret: x&#92;n', 'c.txt': '{"owner": "cuong"}', 'd.txt': 'sub 123e4567-e89b-12d3-a456-426614174000' };
const doc = (p) =&gt; (p in kho ? kho[p] : null);
const cl = (c) =&gt; codes(mod.claimProblems([{ id: 'X', ...c }], doc, rules));
test('claim: không evidence', () =&gt; eq(cl({}), 'EV_NO_EVIDENCE'));
test('claim: tệp không tồn tại', () =&gt; eq(cl({ evidence: 'zzz' }), 'EV_FILE_MISSING'));
test('claim: đủ mustContain thì sạch', () =&gt; eq(cl({ evidence: 'a.yml', mustContain: ['azureSubscription'] }), ''));
test('claim: thiếu một mustContain', () =&gt; eq(cl({ evidence: 'a.yml', mustContain: ['azureSubscription', 'environment'] }), 'EV_MARKER_MISSING'));
test('claim: thiếu hai mustContain = hai phát hiện', () =&gt; eq(cl({ evidence: 'a.yml', mustContain: ['zz1', 'zz2'] }), 'EV_MARKER_MISSING,EV_MARKER_MISSING'));
test('claim: có chuỗi cấm', () =&gt; eq(cl({ evidence: 'b.yml', mustNotContain: ['az login'] }), 'EV_FORBIDDEN'));
test('claim: hai chuỗi cấm = hai phát hiện', () =&gt; eq(cl({ evidence: 'b.yml', mustNotContain: ['az login', 'clientSecret'] }), 'EV_FORBIDDEN,EV_FORBIDDEN'));
test('claim: GUID lọt vào bằng chứng', () =&gt; eq(cl({ evidence: 'd.txt' }), 'EV_GUID'));
test('claim: tệp tốt không GUID', () =&gt; eq(cl({ evidence: 'c.txt', mustContain: ['owner'] }), ''));
test('claim: tệp thiếu thì không báo thêm lỗi khác', () =&gt; eq(cl({ evidence: 'zzz', mustContain: ['zz1'] }), 'EV_FILE_MISSING'));

// ---- hàm 2: answerProblems
const tot = { id: 'Q', define: 'Là nhóm logic chứa tài nguyên có chung vòng đời', example: 'Em tạo rg-labflow-lab11 rồi xoá một lệnh', tradeoff: 'Không dùng để chia mạng hay vùng chạy', verify: 'Em kiểm bằng az group exists in false', didIt: true };
const an = (o) =&gt; codes(mod.answerProblems([{ ...tot, ...o }], rules));
test('answer: câu tốt sạch', () =&gt; eq(an({}), ''));
test('answer: một bước ngắn', () =&gt; eq(an({ define: 'Là nhóm.' }), 'AN_STEP_SHORT'));
test('answer: bước thiếu hẳn', () =&gt; eq(an({ tradeoff: undefined }), 'AN_STEP_SHORT'));
test('answer: quá dài', () =&gt; eq(an({ example: 'từ '.repeat(130) }), 'AN_TOO_LONG'));
test('answer: đúng giới hạn không báo dài', () =&gt; {
  const n = 120 - (['define', 'tradeoff', 'verify'].map((k) =&gt; tot[k]).join(' ').split(' ').length);
  eq(an({ example: 'abcdefghijklmnopqrstuvwxyz ' + 'từ '.repeat(n - 1) }), '');
});
test('answer: chưa làm mà nói production', () =&gt; eq(an({ didIt: false, example: 'Em đã chạy ở Production', verify: 'Em chưa làm trên Azure thật' }), 'AN_OVERCLAIM'));
test('answer: chưa làm, không nói chưa làm', () =&gt; eq(an({ didIt: false, verify: 'Em kiểm bằng az group exists nhé' }), 'AN_NOT_HONEST'));
test('answer: chưa làm mà nói thật thì sạch', () =&gt; eq(an({ didIt: false, verify: 'Em chưa làm trên Azure, mới đọc tài liệu' }), ''));
test('answer: đã làm thì được nói production', () =&gt; eq(an({ didIt: true, example: 'Em đã chạy ở production của cuongthai.com' }), ''));
test('answer: thiếu cờ didIt thì không xét là chưa làm', () =&gt; eq(an({ didIt: undefined, example: 'Em đã chạy ở production' }), ''));
test('answer: hai từ khoe = hai phát hiện', () =&gt; eq(an({ didIt: false, example: 'chuyên gia nhiều năm', verify: 'Em chưa làm gì cả thật sự' }), 'AN_OVERCLAIM,AN_OVERCLAIM'));

// ---- hàm 3: planProblems (today = 2026-12-12)
const hoc = { code: 'AZ-900', level: 'fundamentals', syllabusCheckedOn: '2026-12-02', examDate: '2027-01-15', hoursPerWeek: 3, why: 'Nền khái niệm để nói chung ngôn ngữ với đội' };
const pl = (...ex) =&gt; codes(mod.planProblems({ exams: ex.map((e) =&gt; ({ ...hoc, ...e })) }, '2026-12-12', rules));
test('plan: kế hoạch tốt sạch', () =&gt; eq(pl({}), ''));
test('plan: thiếu lý do', () =&gt; eq(pl({ why: 'để có' }), 'PL_NO_WHY'));
test('plan: đề cương kiểm đã cũ', () =&gt; eq(pl({ syllabusCheckedOn: '2026-09-01' }), 'PL_STALE'));
test('plan: chưa từng kiểm đề cương', () =&gt; eq(pl({ syllabusCheckedOn: undefined }), 'PL_STALE'));
test('plan: đúng 30 ngày chưa coi là cũ', () =&gt; eq(pl({ syllabusCheckedOn: '2026-11-12' }), ''));
test('plan: 31 ngày là cũ', () =&gt; eq(pl({ syllabusCheckedOn: '2026-11-11' }), 'PL_STALE'));
test('plan: thi sau ngày nghỉ', () =&gt; eq(pl({ examDate: '2027-02-20', retireOn: '2027-02-01' }), 'PL_AFTER_RETIRE'));
test('plan: thi đúng ngày nghỉ cũng hỏng', () =&gt; eq(pl({ examDate: '2027-02-01', retireOn: '2027-02-01' }), 'PL_AFTER_RETIRE'));
test('plan: thi trước ngày nghỉ thì ổn', () =&gt; eq(pl({ examDate: '2027-01-31', retireOn: '2027-02-01' }), ''));
test('plan: expert chưa kiểm tiên quyết', () =&gt; eq(pl({ level: 'expert', prereqChecked: false }), 'PL_PREREQ'));
test('plan: expert đã kiểm tiên quyết', () =&gt; eq(pl({ level: 'expert', prereqChecked: true }), ''));
test('plan: quá tải giờ học', () =&gt; eq(pl({ hoursPerWeek: 5 }, { code: 'AZ-104', hoursPerWeek: 4 }), 'PL_OVERLOAD'));
test('plan: quá tải chỉ báo MỘT lần dù có nhiều kỳ thi', () =&gt; eq(pl({ hoursPerWeek: 5 }, { code: 'AZ-104', hoursPerWeek: 4 }, { code: 'AZ-204', hoursPerWeek: 3 }), 'PL_OVERLOAD'));
test('plan: kỳ thi chưa đặt ngày không tính giờ', () =&gt; eq(pl({ hoursPerWeek: 5 }, { code: 'AZ-104', examDate: null, hoursPerWeek: 9 }), ''));

console.log(&#96;&#36;{ok}/&#36;{tong} phép thử đạt&#96;);
process.exit(ok === tong ? 0 : 1);</code></pre>
<p>Four data files of the draft pack (in the <code>nhap/</code> folder). They are hand-written with deliberate flaws. The first lists five CV "claims", each pointing to an evidence file:</p>
<pre><code class="language-yaml"># Năm câu "lời nói" trong CV/README của bản nháp. Mỗi câu phải trỏ tới một tệp kiểm được.
- id: C1
  claim: Pipeline deploy lên Azure không lưu bí mật
  evidence: ho-so/azure-pipelines.yml
  mustContain: [azureSubscription]
  mustNotContain: [az login, clientSecret]
- id: C2
  claim: Repo không đẩy tệp trạng thái hay bí mật lên GitHub
  evidence: ho-so/.gitignore
  mustContain: [.env, "*.tfstate"]
- id: C3
  claim: Mọi tài nguyên lab gắn tag owner
  evidence: ho-so/bang-chung/rg-tags.txt
  mustContain: [owner]
- id: C4
  claim: Đã xoá sạch sau lab, kiểm bằng lệnh
  evidence: ho-so/bang-chung/da-xoa.txt
  mustContain: ["false"]
- id: C5
  claim: Ứng dụng dùng managed identity, không giữ khoá</code></pre>
<p>The second holds four answers in the four-step frame of lesson 11.2, with a <code>didIt</code> flag (have you actually done it):</p>
<pre><code class="language-json">[
  {
    "id": "Q1",
    "define": "Là nhóm tài nguyên.",
    "example": "Em tạo rg-labflow-lab11 cho lab, gắn tag owner rồi xoá cả nhóm bằng một lệnh.",
    "tradeoff": "Không dùng nó để chia mạng hay vùng chạy; dev và prod nên ở hai nhóm riêng.",
    "verify": "Em kiểm bằng az group exists, in false sau khi xoá.",
    "didIt": true
  },
  {
    "id": "Q3",
    "define": "Service principal là danh tính của ứng dụng nhờ bí mật; managed identity do Azure giữ thông tin xác thực.",
    "example": "Em đã triển khai managed identity ở production cho khách hàng thật.",
    "tradeoff": "Managed identity chỉ dùng được với dịch vụ Azure hỗ trợ; ngoài Azure vẫn cần cách khác.",
    "verify": "Em đọc role assignment của app để xem nó có quyền gì.",
    "didIt": false
  },
  {
    "id": "Q5",
    "define": "Pipeline dùng service connection kiểu workload identity federation để đổi token ngắn hạn, không cất khoá dài hạn trong biến.",
    "example": "Trong lab 9 em tạo service connection, chạy pipeline hai stage, dùng AzureCLI@2 với azureSubscription, rồi mở lịch sử lượt chạy để kiểm không có bí mật nào hiện ra trong nhật ký và cũng không có biến nào chứa khoá, chỉ có tên connection được tham chiếu từ tệp YAML trong repository của em.",
    "tradeoff": "Bù lại phải cấu hình federated credential đúng issuer và subject; sai là pipeline không đăng nhập được, và quyền của connection vẫn cần giới hạn theo nhóm tài nguyên cho sát nhu cầu thực tế của từng môi trường triển khai khác nhau.",
    "verify": "Em đọc YAML tìm az login và biến mật khẩu, rồi xem trang service connection trong Azure DevOps để chắc nó là kiểu federation chứ không phải secret.",
    "didIt": true
  },
  {
    "id": "Q6",
    "define": "Cắt chi phí là tìm tài nguyên tính tiền mà không còn ai dùng rồi tắt hoặc thu nhỏ.",
    "example": "Em kiểm kê nhóm tài nguyên lab bằng tag, thấy một gói App Service quên tắt và xoá nó.",
    "tradeoff": "Thu nhỏ quá tay thì dịch vụ chậm; nên cắt trước ở môi trường dev.",
    "verify": "Em xem Cost analysis theo nhóm tài nguyên trước và sau, rồi so hai con số.",
    "didIt": true
  }
]</code></pre>
<p>The third is the certificate plan. Look at how dates are put in quotes, and at how a reason that contains a colon has to be handled (see the trap right below):</p>
<pre><code class="language-yaml"># Kế hoạch chứng chỉ — DỮ LIỆU MẪU của bản nháp. Ngày thật phải lấy từ trang Microsoft Learn lúc bạn làm.
exams:
  - code: AZ-900
    level: fundamentals
    syllabusCheckedOn: "2026-12-02"
    examDate: "2027-01-15"
    hoursPerWeek: 3
    why: Nền khái niệm để nói chung ngôn ngữ với đội dự án
  - code: AZ-104
    level: associate
    syllabusCheckedOn: "2026-09-01"
    examDate: "2027-03-01"
    hoursPerWeek: 4
    why: để có
  - code: AZ-400
    level: expert
    syllabusCheckedOn: "2026-12-02"
    examDate: "2027-02-20"
    retireOn: "2027-02-01"
    prereqChecked: false
    hoursPerWeek: 4
    why: Ghi lên CV cho nổi bật hơn các bạn cùng khoá</code></pre>
<p>The fourth is the evidence files in <code>nhap/ho-so/</code>. First the draft pipeline, with a deliberate <code>az login</code> and a hard-coded secret variable (fake value):</p>
<pre><code class="language-yaml">trigger:
  - main

pool:
  vmImage: ubuntu-24.04

variables:
  - name: clientSecret
    value: dien-sau

steps:
  - script: |
      az login --service-principal -u $(appId) -p $(clientSecret) --tenant $(tenantId)
      az deployment group create --resource-group rg-labflow-dev --template-file infra/main.bicep
    displayName: Deploy</code></pre>
<p>Then <code>nhap/ho-so/.gitignore</code> (a single line, <code>.env</code>) and <code>nhap/ho-so/README.md</code>:</p>
<pre><code class="language-text">.env</code></pre>
<pre><code class="language-text"># labflow-azure

LabFlow trên Azure: pipeline, Bicep, Key Vault.</code></pre>
<p>Finally <code>nhap/ho-so/bang-chung/rg-tags.txt</code>. Again: this is a hand-written file imitating the shape of <code>az group show</code> output when you do NOT use <code>--query</code>, with a fake subscription identifier (just repeating digits). Notice the <code>id</code> line:</p>
<pre><code class="language-json">{
  "id": "/subscriptions/11111111-2222-3333-4444-555555555555/resourceGroups/rg-labflow-lab11",
  "name": "rg-labflow-lab11",
  "tags": { "environment": "lab", "owner": "cuong" }
}</code></pre>
<p>The rest of the lab (report script, checker, fixed pack) is in "Supporting files" at the end of the milestone section — you need them but need not read them now.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — YAML silently turns a date into an object, and a colon splits a value in two.</strong> If you write <code>syllabusCheckedOn: 2026-12-02</code> without quotes, js-yaml reads it as a date object, not a string; <code>dayNumber</code> then returns <code>NaN</code> and the date comparison goes wrong silently (every comparison with <code>NaN</code> is false, so a stale syllabus can slip through). And <code>why: Không thi: …</code> contains a "colon + space" inside the value, which YAML reads as the start of a new key and reports an indentation error. The two real runs below show both. How to avoid it: put dates, and any sentence containing a colon, in quotes.</p></div>
<div class="out">1) ngày KHÔNG đặt trong ngoặc kép: thành đối tượng Date
   Date.parse(&#96;&#36;{...}T00:00:00Z&#96;) = NaN
   đặt trong ngoặc kép        : string "2026-12-02"

2) dấu hai chấm + khoảng trắng trong giá trị không có ngoặc kép:
   lỗi : bad indentation of a mapping entry (dòng 1, cột 15)
   đặt trong ngoặc kép: {"why":"Không thi: mã nghỉ ngày 01/02/2027"}</div>

<h3>Hints — one layer at a time, try first</h3>
<p>Try first. When stuck, open tier 1, then 2, then 3.</p>
<ul>
<li><strong>Tier 1 (direction):</strong> each error code is a yes/no question about a string or a number. Function 1 asks about the content of the evidence file. Function 2 asks about the words in the four steps of ONE answer. Function 3 asks about dates and numbers of ONE exam, then one question about the total.</li>
<li><strong>Tier 2 (structure):</strong> function 1: if <code>readFile(c.evidence)</code> returns <code>null</code>, report the missing file and <code>continue</code> (no further content errors for a file that does not exist); for each string in <code>c.mustContain ?? []</code> use <code>text.includes</code>. Function 2: join the four steps into one string and count words with <code>words</code>; only consider <code>didIt === false</code> (not "falsy": a missing flag differs from <code>false</code>). Function 3: <code>dayNumber(today) - dayNumber(e.syllabusCheckedOn)</code>; check "missing date" before subtracting.</li>
<li><strong>Tier 3 (near the solution):</strong> <code>EV_GUID</code> uses <code>new RegExp(rules.guidPattern).test(text)</code> — create the RegExp ONCE outside the loop. <code>AN_OVERCLAIM</code>: lower-case both sides then <code>includes</code>. <code>PL_OVERLOAD</code> adds up <code>hoursPerWeek</code> only for exams that have an <code>examDate</code> (an exam with no date does not yet occupy study time) and reports ONCE after the loop, not inside it. The full solution is at the end; try not to open it before you have tried the two tiers above.</li>
</ul>

<h3>Part A — run for real so the machine states what the lab relies on</h3>
<p>Before changing anything, run the starter. Most tests are red because the functions do not yet know which errors to catch (two blocks below, one real run, trimmed in the middle):</p>
<pre><code class="language-bash">node check-lab11.mjs ./lab11.mjs</code></pre>
<div class="out">✗ claim: tệp không tồn tại
    cần [EV_FILE_MISSING] nhưng được []
✗ claim: thiếu một mustContain
    cần [EV_MARKER_MISSING] nhưng được []
…
16/35 phép thử đạt</div>
<p>When the three functions are green, all 35 tests pass (this is a run against the reference solution <code>lab11.solution.mjs</code>; on your machine it is your own <code>lab11.mjs</code>):</p>
<pre><code class="language-bash">node check-lab11.mjs ./lab11.solution.mjs</code></pre>
<div class="out">35/35 phép thử đạt</div>
<p>Then the report on the draft pack. The two arguments after the folder name are "today" (so results do not change with the day you run it) and the function file:</p>
<pre><code class="language-bash">node report-lab11.mjs nhap 2026-12-12 ./lab11.solution.mjs</code></pre>
<div class="out">Hồ sơ: nhap  |  hôm nay (tham số): 2026-12-12
== lời nói → bằng chứng (cv-claims.yml): 7 phát hiện
  EV_MARKER_MISSING  C1         ho-so/azure-pipelines.yml thiếu "azureSubscription"
  EV_FORBIDDEN       C1         ho-so/azure-pipelines.yml có "az login"
  EV_FORBIDDEN       C1         ho-so/azure-pipelines.yml có "clientSecret"
  EV_MARKER_MISSING  C2         ho-so/.gitignore thiếu "*.tfstate"
  EV_GUID            C3         ho-so/bang-chung/rg-tags.txt chứa một mã dạng GUID (subscription/tenant?)
  EV_FILE_MISSING    C4         không có tệp ho-so/bang-chung/da-xoa.txt
  EV_NO_EVIDENCE     C5         lời nói không trỏ tới bằng chứng nào
== câu trả lời (tra-loi.json): 5 phát hiện
  AN_STEP_SHORT      Q1.define  bước "define" dưới 20 ký tự
  AN_OVERCLAIM       Q3         chưa làm mà nói "production"
  AN_OVERCLAIM       Q3         chưa làm mà nói "khách hàng thật"
  AN_NOT_HONEST      Q3         bước verify không nói thẳng "chưa làm"
  AN_TOO_LONG        Q5         147 từ, quá 120
== kế hoạch chứng chỉ (ke-hoach.yml): 5 phát hiện
  PL_NO_WHY          AZ-104     lý do thi dưới 20 ký tự
  PL_STALE           AZ-104     đề cương kiểm lần cuối 2026-09-01, quá 30 ngày
  PL_AFTER_RETIRE    AZ-400     thi 2027-02-20 không trước ngày nghỉ 2027-02-01
  PL_PREREQ          AZ-400     chưa kiểm điều kiện tiên quyết của chứng chỉ Expert
  PL_OVERLOAD        plan       11 giờ/tuần, quá 8
TỔNG: 17 phát hiện</div>
<p>Read the report carefully instead of only looking at the number 17. Three details are worth noticing. One: the draft pipeline yields THREE findings (<code>azureSubscription</code> missing, <code>az login</code> present, <code>clientSecret</code> present) because each string is a separate finding; fixing one does not make the other two disappear. Two: answer <code>Q3</code> has three errors at once because it says "production" and the Vietnamese phrase for "real customers" while <code>didIt</code> is <code>false</code> and the honest marker is absent. Three: <code>EV_GUID</code> on <code>C3</code> catches a file that "says the right thing" (it has the word <code>owner</code>) but leaks the subscription identifier. The fixed pack gives 0:</p>
<pre><code class="language-bash">node report-lab11.mjs nhap-sua 2026-12-12 ./lab11.solution.mjs</code></pre>
<div class="out">Hồ sơ: nhap-sua  |  hôm nay (tham số): 2026-12-12
== lời nói → bằng chứng (cv-claims.yml): 0 phát hiện
== câu trả lời (tra-loi.json): 0 phát hiện
== kế hoạch chứng chỉ (ke-hoach.yml): 0 phát hiện
TỔNG: 0 phát hiện</div>
<h4>Can a path fool the file reader?</h4>
<p>Someone else's card (or your own, mistyped) may say <code>evidence: ../../../../etc/hosts</code>. If the checker reads that path directly, it reads outside the pack folder. The file <code>doc.mjs</code> (in "Supporting files") blocks this: a path that escapes the root is treated as "no such file". A real run:</p>
<div class="out">ho-so/README.md              -&gt; 3 dòng
ho-so/khong-co.txt           -&gt; null (không đọc)
../moc11.example.yml         -&gt; null (không đọc)
../../../../../etc/hosts     -&gt; null (không đọc)</div>
<p>The last two lines are exactly the two paths that "climb out": one points at a file that DOES exist but lies outside the root (<code>moc11.example.yml</code>), one at a system file. Both return <code>null</code>. There is another reason: a grader runs the checker over dozens of submissions; a submitted card must not make the grading machine read the grading machine's own files.</p>
<h4>Which az commands the lab relies on, straight from the CLI</h4>
<p>This is the real <code>--help</code> of Azure CLI 2.93.0 (not logged in), excerpted for the parameters Part B uses:</p>
<div class="out">== az version (trích)
  "azure-cli": "2.93.0",
== az group create: cờ chính
    --location -l                 [Required] : Location. Values from: &#96;az account list-locations&#96;.
    --name --resource-group -g -n [Required] : Name of the new resource group.
    --tags                                   : Space-separated tags: key[=value] [key[=value] ...].
== az group show: cờ chính
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
== az group exists: cờ chính
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
== az group delete: cờ chính
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.</div>
<p>Two notes from the output: <code>az group delete</code> has <code>--yes</code> (skip the confirmation prompt) and <code>--no-wait</code> (return immediately). The lab script does NOT use <code>--no-wait</code>, so the command waits until deletion finishes before capturing the <code>az group exists</code> evidence; an empty group deletes quickly. Finally, shellcheck run for real on the scripts:</p>
<div class="out">shellcheck 0.11.0: không có cảnh báo</div>

<h3>Part B — build, capture evidence, delete on YOUR REAL account</h3>
<p>Prerequisites: you have an Azure account, <code>az login</code> is done, and you set a budget and alerts following lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a>. Without a budget do not touch Part B yet. The goal is small but important: produce TWO real evidence files (<code>rg-tags.txt</code> and <code>da-xoa.txt</code>) without exposing the subscription identifier, to replace the two drafts in <code>nhap/</code>. The chain:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">dung</span><span class="lz-d">Create the group <code>rg-labflow-lab11</code> with tag <code>environment=lab</code> and an <code>owner</code> tag.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">chup</span><span class="lz-d">Write ONLY the <code>tags</code> part into <code>rg-tags.txt</code> (not the <code>id</code> field).</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">xoa</span><span class="lz-d">Delete the whole group (the script refuses if the <code>environment=lab</code> tag is missing), then write <code>az group exists</code> into <code>da-xoa.txt</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">re-check</span><span class="lz-d">Run the report on your own folder: <code>C3</code> and <code>C4</code> must be clean.</span></div>
</div>
<p>The script touches only the group <code>rg-labflow-lab11</code>. The delete command refuses to run if the group lacks the tag <code>environment=lab</code> (same convention as earlier labs). This empty group is a container; any cost would come from the resources you put in it, and this lab puts nothing in, because the point is practising evidence capture. Still delete it at the end of the session:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# lab-11.sh dung | chup | xoa — dựng, chụp bằng chứng, xoá nhóm tài nguyên của Lab 11.
# Chỉ chạm MỘT resource group tên rg-labflow-lab11 có tag environment=lab. Chạy trên tài khoản của BẠN.
set -euo pipefail

RG="rg-labflow-lab11"
LOCATION="southeastasia"
OWNER="&#36;{OWNER:?đặt OWNER=tên-bạn trước khi chạy}"
EVIDENCE="nhap-cua-ban/ho-so/bang-chung"

case "&#36;{1:-}" in
  dung)
    az group create --name "$RG" --location "$LOCATION" --tags environment=lab owner="$OWNER" -o none
    echo "Đã tạo $RG"
    ;;
  chup)
    mkdir -p "$EVIDENCE"
    # --query tags: chỉ lấy phần tags, KHÔNG lấy trường id (id chứa mã subscription của bạn)
    az group show --name "$RG" --query tags -o json &gt; "$EVIDENCE/rg-tags.txt"
    cat "$EVIDENCE/rg-tags.txt"
    ;;
  xoa)
    tag="$(az group show --name "$RG" --query "tags.environment" -o tsv 2&gt;/dev/null || true)"
    if [ "$tag" != "lab" ]; then
      echo "Từ chối xoá: $RG không tồn tại hoặc không có tag environment=lab" &gt;&amp;2
      exit 1
    fi
    az group delete --name "$RG" --yes
    mkdir -p "$EVIDENCE"
    az group exists --name "$RG" | tee "$EVIDENCE/da-xoa.txt"
    ;;
  *)
    echo "dùng: OWNER=ten ./lab-11.sh dung|chup|xoa" &gt;&amp;2
    exit 2
    ;;
esac</code></pre>
<p>First copy the pack into a folder <code>nhap-cua-ban/</code> (a copy of <code>nhap/</code>) so the script writes evidence to the right place. Step 1 — build. Put your name in place of <code>ten-ban</code>:</p>
<pre><code class="language-bash">cp -r nhap nhap-cua-ban
chmod +x lab-11.sh
OWNER=ten-ban ./lab-11.sh dung</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> a one-line confirmation <code>Đã tạo rg-labflow-lab11</code> (the script prints Vietnamese) and no error. If <code>az</code> says you are not logged in, run <code>az login</code> and repeat. If a group of this name already exists in the same region, the create command usually just updates the tags; in a different region <code>az</code> reports an error — then delete the old group or change the name. <strong>Done when:</strong> you can run <code>az group exists --name rg-labflow-lab11</code> and see <code>true</code>.</p></div>
<p>Step 2 — capture evidence:</p>
<pre><code class="language-bash">OWNER=ten-ban ./lab-11.sh chup</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> a small JSON object with only the tags you set (<code>environment</code> and <code>owner</code>), with NO <code>id</code> line and NO GUID-like string. The file <code>nhap-cua-ban/ho-so/bang-chung/rg-tags.txt</code> is written. <strong>Done when:</strong> you open the file and do not see <code>/subscriptions/</code>.</p></div>
<p>Step 3 — delete and capture evidence of deletion:</p>
<pre><code class="language-bash">OWNER=ten-ban ./lab-11.sh xoa</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the delete command runs until finished (it may take a while), then prints <code>false</code> on the last line and writes the same word into <code>da-xoa.txt</code>. <strong>Done when:</strong> <code>da-xoa.txt</code> contains exactly <code>false</code>, and the Azure portal no longer lists the group <code>rg-labflow-lab11</code>.</p></div>
<p>Step 4 — re-check by machine. Edit <code>cv-claims.yml</code> in <code>nhap-cua-ban/</code> so the file names match what you just created, then run the report as in Part A on the folder <code>nhap-cua-ban</code>. The files for <code>C3</code> and <code>C4</code> must now show no findings (the errors at <code>C1</code>, <code>C2</code>, <code>C5</code> you fix by hand in the project milestone).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — capturing evidence with a bare <code>az group show</code>.</strong> The default result of this command has an <code>id</code> field shaped like <code>/subscriptions/&lt;id&gt;/resourceGroups/&lt;name&gt;</code>. A subscription identifier is not a password, but it identifies your account, and you are about to put this file in a public repo (lesson 11.3). How to avoid it: always filter with <code>--query</code> to take only the field you need to prove, and let <code>EV_GUID</code> be the safety net for the day you forget.</p></div>

<h3>Part C — rehearse aloud (20 minutes, no machine needed)</h3>
<p>A string-checking program cannot tell whether you speak fluently. Open your <code>tra-loi.json</code> (already clean under <code>answerProblems</code>), set a timer, and say each answer aloud as if sitting in front of an interviewer. Per lesson 11.2 each technical answer should fit in about half a minute; if you notice you run long, rethink which step is long. Write three things into the Milestone 11 card: how many answers you spoke, which was weakest, and the small concrete task you will do to fix it. For example "answer 3 is weak because I have not assigned a real managed identity" leads to doing lab 2.5, not to "study more".</p>
<p>This is not an exam and nobody scores your speaking time. The goal is to find where your words are smooth on paper but trip in the mouth. If you have a study partner, swap roles and read each other's <code>didIt</code>: for an answer marked <code>false</code> where the listener hears you speak as if you had done it, ask one question: "where did you do it?". How to tell a STAR story is already in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Interview Prep 2.2</a>; here you only practise the Azure content.</p>

<h3>🛠 Project Milestone 11 — hand in the card "my interview pack has evidence, and I have rehearsed it"</h3>
<p>This milestone applies to the topic you registered in lesson 0.8 (a self-chosen topic follows the same requirements; if one does not fit, write in the README which part replaces it). The table below is a suggestion, not an answer:</p>
<table>
<thead><tr><th>Topic</th><th>Evidence to put in the pack</th><th>Answers to anchor on</th></tr></thead>
<tbody>
<tr><td>LabFlow (sample)</td><td>The lab-booking pipeline deploys through a service connection; an <code>owner</code> tag on the resource group</td><td>Q1 (LabFlow's resource group), Q5 (pipeline without secrets)</td></tr>
<tr><td>Library API</td><td>A Bicep file for the web app and the cover-image storage; a captured <code>teardown</code></td><td>Q1, Q6 (cost cut: switch off a forgotten plan)</td></tr>
<tr><td>Small shop</td><td>A web app that reads Key Vault through a managed identity; evidence without exposed keys</td><td>Q3 (service principal versus managed identity)</td></tr>
<tr><td>Assignment submission and grading</td><td>A two-stage pipeline with a what-if before deploy; an environment with approval</td><td>Q5, Q4 (zero-downtime deploys)</td></tr>
<tr><td>Your team's SWP391 project</td><td>A demo environment built from code and deletable; owner tags per team member</td><td>Q1, Q6</td></tr>
<tr><td>Self-chosen</td><td>At least three CV claims, each with a checkable file</td><td>Two answers you did yourself, one you honestly say "not done yet"</td></tr>
</tbody>
</table>
<p>Requirements of the milestone:</p>
<ol>
<li>Three files: <code>cv-claims.yml</code> (at least three claims, each with a real evidence file in <code>ho-so/</code>), <code>tra-loi.json</code> (at least three answers in the four steps), <code>ke-hoach.yml</code> (your own plan, with the date you opened the Microsoft page). All three pass your three functions with 0 findings.</li>
<li>A public GitHub repo (<code>repoUrl</code> shaped like <code>https://github.com/&lt;name&gt;/&lt;repo&gt;</code>) with a tag <code>moc-11</code> on the commit that completes the milestone. The machine checks only the string shape; it does not know whether the repo exists and is public — open the link in a private window to check.</li>
<li>The card <code>moc11.yml</code>: <code>topic</code>, <code>repoUrl</code>, <code>tag</code>, the three file paths, <code>certDecision</code> (exam code, <code>thi</code> or <code>chua-thi</code> meaning take it or not yet, a reason of at least 20 characters; the decision must match the plan: "take" means a date exists, "not yet" means none), <code>teardown</code> (deleted, date), <code>mockInterview</code> (rehearsed, number of answers at least 3, the weakest answer must be a real answer id, the planned fix at least 20 characters).</li>
<li>Pass <code>node check-moc11.mjs moc11.yml ./lab11.mjs YYYY-MM-DD</code>, with today's date as the last argument, with the success line <code>✓ thẻ Mốc 11 đạt</code> (the checker prints Vietnamese). Without the date the script assumes 2026-12-12 and cannot notice that your syllabus check is old.</li>
<li>A README of 5–8 lines: ONE place the checker does NOT see (hint: it checks strings in files, not meaning; it does not know whether a CV claim is true; it does not hear you speak).</li>
<li>A short paragraph about cuongthai.com or your topic: when one VPS plus a script is still enough (see the section below, in your own words).</li>
</ol>
<p>A sample card for the sample topic "Club locker management" (a sample topic, not your answer; the repo is a fake name; the files point to the lab's <code>nhap-sua/</code>). The numbers and dates in it belong to the example; you must fill in your own truth:</p>
<pre><code class="language-yaml"># Thẻ MẪU cho đề tài mẫu (không phải đáp án của bạn). Repo ở đây là tên giả; số, ngày là của ví dụ.
topic: Quản lý tủ khoá của câu lạc bộ
repoUrl: https://github.com/vi-du-khong-co-that/tu-khoa-azure
tag: moc-11
claimsFile: nhap-sua/cv-claims.yml
answersFile: nhap-sua/tra-loi.json
planFile: nhap-sua/ke-hoach.yml
certDecision:
  exam: AZ-900
  decision: thi
  reason: Cần nền khái niệm chung với đội dự án, và kỳ thi này ít tốn thời gian hơn cả
teardown:
  groupDeleted: true
  date: "2026-12-12"
mockInterview:
  done: true
  questionsAsked: 4
  weakest: Q3
  nextStep: Dựng một managed identity thật ở lab 2.5 rồi viết lại ví dụ của câu Q3</code></pre>
<p>Run the checker on the sample card, then on the deliberately broken one (<code>moc11.bad.yml</code>: points to <code>nhap/</code>, wrong repo shape, a decision to take the exam while the plan has no date, not cleaned up, not rehearsed). Below is a real run; the broken card prints many lines so it is trimmed in the middle:</p>
<pre><code class="language-bash">node check-moc11.mjs moc11.example.yml ./lab11.solution.mjs
node check-moc11.mjs moc11.bad.yml ./lab11.solution.mjs</code></pre>
<div class="out">✓ thẻ Mốc 11 đạt</div>
<div class="out">✗ thẻ Mốc 11 chưa đạt (27 chỗ):
  - topic: chưa điền đề tài
  - repoUrl: cần dạng https://github.com/&lt;tên&gt;/&lt;repo&gt;
  - tag: cần dạng moc-11
…
  - planFile: PL_OVERLOAD plan — 11 giờ/tuần, quá 8
  - certDecision.reason: ghi ≥ 20 ký tự vì sao
  - teardown.groupDeleted: chưa xoá nhóm tài nguyên của lab
  - teardown.date: cần ngày YYYY-MM-DD
  - mockInterview.done: chưa nói thử thành tiếng
  - mockInterview.questionsAsked: cần số nguyên ≥ 3
  - mockInterview.weakest: "Q9" không phải mã câu nào trong tra-loi.json
  - mockInterview.nextStep: ghi ≥ 20 ký tự việc sẽ làm để sửa câu yếu nhất</div>
<p>The sample card passes because it points at the fixed pack; the broken card is caught at each place, including the ones outside the three functions (<code>tag</code>, <code>repoUrl</code>, <code>mockInterview.weakest</code>). This is also what a real repo's CI should have: the checker runs every time you edit the pack, like the checker that runs whenever someone changes an infrastructure file in lab 10.</p>
<h4>Supporting files: report script, safe file reader, card checker</h4>
<p>Three files you need to copy but not memorise. The report (calls the three functions on a pack folder):</p>
<pre><code class="language-javascript">// report-lab11.mjs &lt;thư-mục&gt; &lt;YYYY-MM-DD&gt; [tệp-hàm.mjs] — chạy ba hàm trên bộ hồ sơ trong &lt;thư-mục&gt; và in từng phát hiện.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { readInside } from './doc.mjs';

const dir = process.argv[2] ?? 'nhap';
const today = process.argv[3] ?? '2026-12-12';
const mod = await import(new URL(process.argv[4] ?? './lab11.mjs', &#96;file://&#36;{process.cwd()}/&#96;).href);
const rules = JSON.parse(readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
const readFile = readInside(dir);

const claims = yaml.load(readFile('cv-claims.yml'));
const answers = JSON.parse(readFile('tra-loi.json'));
const plan = yaml.load(readFile('ke-hoach.yml'));

let total = 0;
const show = (ten, list) =&gt; {
  console.log(&#96;== &#36;{ten}: &#36;{list.length} phát hiện&#96;);
  for (const f of list) console.log(&#96;  &#36;{f.code.padEnd(18)} &#36;{f.where.padEnd(10)} &#36;{f.msg}&#96;);
  total += list.length;
};
console.log(&#96;Hồ sơ: &#36;{dir}  |  hôm nay (tham số): &#36;{today}&#96;);
show('lời nói → bằng chứng (cv-claims.yml)', mod.claimProblems(claims, readFile, rules));
show('câu trả lời (tra-loi.json)', mod.answerProblems(answers, rules));
show('kế hoạch chứng chỉ (ke-hoach.yml)', mod.planProblems(plan, today, rules));
console.log(&#96;TỔNG: &#36;{total} phát hiện&#96;);
process.exit(total ? 1 : 0);</code></pre>
<p>The file reader that cannot escape the root:</p>
<pre><code class="language-javascript">// doc.mjs — đọc tệp bằng chứng nhưng KHÔNG cho thoát ra ngoài thư mục gốc (chặn đường dẫn kiểu ../../).
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

export function readInside(base) {
  const root = path.resolve(base);
  return (rel) =&gt; {
    const full = path.resolve(root, rel);
    if (full !== root &amp;&amp; !full.startsWith(root + path.sep)) return null; // ra ngoài gốc = coi như không có tệp
    return existsSync(full) ? readFileSync(full, 'utf8') : null;
  };
}</code></pre>
<p>The Milestone 11 card checker. Notice it reruns your own three functions on the files you submit, and only then checks the card's own fields:</p>
<pre><code class="language-javascript">// check-moc11.mjs &lt;thẻ.yml&gt; [tệp-hàm.mjs] [YYYY-MM-DD] — kiểm thẻ Mốc 11 và chạy lại ba hàm trên các tệp bạn nộp.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { readInside } from './doc.mjs';

const the = process.argv[2] ?? 'moc11.yml';
const mod = await import(new URL(process.argv[3] ?? './lab11.mjs', &#96;file://&#36;{process.cwd()}/&#96;).href);
const today = process.argv[4] ?? '2026-12-12';
const c = yaml.load(readFileSync(the, 'utf8')) ?? {};
const base = path.dirname(the);
const rules = JSON.parse(readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
const e = [];
const need = (ok, msg) =&gt; { if (!ok) e.push(msg); };
const str = (x, n = 1) =&gt; typeof x === 'string' &amp;&amp; x.trim().length &gt;= n;
const rootDoc = readInside(base);
const load = (k, parse) =&gt; {
  const text = rootDoc(c[k] ?? '');
  if (text === null) { need(false, &#96;&#36;{k}: không đọc được tệp "&#36;{c[k] ?? ''}"&#96;); return null; }
  return parse(text);
};
const show = (ten, ds) =&gt; { for (const f of ds) e.push(&#96;&#36;{ten}: &#36;{f.code} &#36;{f.where} — &#36;{f.msg}&#96;); };

need(str(c.topic, 3), 'topic: chưa điền đề tài');
need(/^https:&#92;/&#92;/github&#92;.com&#92;/[A-Za-z0-9_.-]+&#92;/[A-Za-z0-9_.-]+$/.test(String(c.repoUrl ?? '')), 'repoUrl: cần dạng https://github.com/&lt;tên&gt;/&lt;repo&gt;');
need(/^moc-&#92;d+$/.test(String(c.tag ?? '')), 'tag: cần dạng moc-11');

// 1. ba tệp qua ba hàm
const claims = load('claimsFile', (t) =&gt; yaml.load(t));
const answers = load('answersFile', (t) =&gt; JSON.parse(t));
const plan = load('planFile', (t) =&gt; yaml.load(t));
const evidenceDoc = readInside(path.dirname(path.join(base, c.claimsFile ?? '')));
if (claims) show('claimsFile', mod.claimProblems(claims, evidenceDoc, rules));
if (answers) show('answersFile', mod.answerProblems(answers, rules));
if (plan) show('planFile', mod.planProblems(plan, today, rules));

// 2. quyết định chứng chỉ phải khớp kế hoạch
const d = c.certDecision ?? {};
need(['thi', 'chua-thi'].includes(d.decision), 'certDecision.decision: phải là thi hoặc chua-thi');
need(str(d.reason, 20), 'certDecision.reason: ghi ≥ 20 ký tự vì sao');
const ex = plan?.exams?.find((x) =&gt; x.code === d.exam);
need(!plan || ex, &#96;certDecision.exam: "&#36;{d.exam}" không có trong kế hoạch&#96;);
if (ex &amp;&amp; d.decision === 'thi') need(!!ex.examDate, &#96;certDecision: quyết định "thi" &#36;{d.exam} mà kế hoạch chưa có examDate&#96;);
if (ex &amp;&amp; d.decision === 'chua-thi') need(!ex.examDate, &#96;certDecision: quyết định "chua-thi" &#36;{d.exam} mà kế hoạch lại có examDate&#96;);

// 3. dọn dẹp và buổi nói thử
need(c.teardown?.groupDeleted === true, 'teardown.groupDeleted: chưa xoá nhóm tài nguyên của lab');
need(/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(String(c.teardown?.date ?? '')), 'teardown.date: cần ngày YYYY-MM-DD');
const m = c.mockInterview ?? {};
need(m.done === true, 'mockInterview.done: chưa nói thử thành tiếng');
need(Number.isInteger(m.questionsAsked) &amp;&amp; m.questionsAsked &gt;= 3, 'mockInterview.questionsAsked: cần số nguyên ≥ 3');
need(!answers || answers.some((a) =&gt; a.id === m.weakest), &#96;mockInterview.weakest: "&#36;{m.weakest}" không phải mã câu nào trong tra-loi.json&#96;);
need(str(m.nextStep, 20), 'mockInterview.nextStep: ghi ≥ 20 ký tự việc sẽ làm để sửa câu yếu nhất');

if (e.length) { console.log(&#96;✗ thẻ Mốc 11 chưa đạt (&#36;{e.length} chỗ):&#96;); for (const x of e) console.log('  - ' + x); process.exit(1); }
console.log('✓ thẻ Mốc 11 đạt');</code></pre>
<p>And finally the deliberately broken card, so you can compare it with the output above:</p>
<pre><code class="language-yaml">topic: ""
repoUrl: github.com/ban/labflow
tag: v1
claimsFile: nhap/cv-claims.yml
answersFile: nhap/tra-loi.json
planFile: nhap/ke-hoach.yml
certDecision:
  exam: AZ-104
  decision: thi
  reason: để có
teardown:
  groupDeleted: false
mockInterview:
  done: false
  questionsAsked: 1
  weakest: Q9
  nextStep: sửa</code></pre>

<h3>Clean up and close Milestone 11</h3>
<p>At the end of the session run this immediately (if you have not already in Part B):</p>
<pre><code class="language-bash">OWNER=ten-ban ./lab-11.sh xoa</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> if the group was already deleted, the script refuses with a refusal message (Vietnamese text printed by the script, starting <code>Từ chối xoá</code>) — that is correct behaviour, not a bug. If the group still exists, you see <code>false</code> on the last line. <strong>Done when:</strong> the Cost Management portal shows no billable lab resource, and you fill in <code>teardown</code> with the truth.</p></div>

<h3>Rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How it is checked</th></tr></thead>
<tbody>
<tr><td><code>claimProblems</code> passes all of its tests</td><td>2</td><td>the claim section of <code>check-lab11.mjs</code> is green</td></tr>
<tr><td><code>answerProblems</code></td><td>1.5</td><td>the answer section is green</td></tr>
<tr><td><code>planProblems</code></td><td>1.5</td><td>the plan section is green; total 35/35; 17 findings on <code>nhap/</code>, 0 on <code>nhap-sua/</code></td></tr>
<tr><td>Part B: two real evidence files, with no subscription identifier</td><td>1</td><td><code>rg-tags.txt</code> has no <code>/subscriptions/</code>; <code>da-xoa.txt</code> is <code>false</code></td></tr>
<tr><td>Part C: rehearsed, weakest answer and a concrete fix recorded</td><td>1</td><td>the grader asks: "what will you fix it with, and when?"</td></tr>
<tr><td>Milestone 11: card passes the checker, honest about reality</td><td>1.5</td><td><code>check-moc11.mjs</code> is clean on your files; the repo opens in a private window</td></tr>
<tr><td>README names one thing the checker cannot see; resources cleaned up</td><td>1.5</td><td>the README has the paragraph; <code>az group exists</code> prints <code>false</code></td></tr>
</tbody>
</table>

<h3>🚀 Extra challenge</h3>
<ul>
<li>Add a rule <code>EV_STALE_EVIDENCE</code>: an evidence file must have a modification date closer than the day you submit the pack (hint: <code>fs.statSync(...).mtime</code>); write the red test first. Think about which kind of cheating this catches and how it is bypassed (<code>touch</code>).</li>
<li>Write an <code>azure-pipelines.yml</code> for your own pack repo: on every PR that edits <code>ho-so/</code>, run <code>node check-moc11.mjs moc11.yml ./lab11.mjs "$(date +%F)"</code>. For <code>trigger</code> syntax see lesson 9.2; for "build must be green before merge" see lesson 8.2.</li>
<li>Replace the <code>overclaim</code> list with your own after reading 5–10 real job postings (the method is in Interview Prep 0.2): which words do people over-claim, and which are legitimate once you have actually done the work?</li>
<li>Make <code>mustContain</code> match a regular expression instead of a plain string (<code>azureSubscription:&#92;s*&#92;S+</code>): say what the new rule catches additionally and whether it adds a false alarm.</li>
</ul>

<h3>With cuongthai.com (one VPS + Compose + script): how is this done today, and when is it worth it?</h3>
<p>cuongthai.com has no CV and no exam, but it has exactly this lab's problem in another form: <em>claim versus evidence</em>. "Deploy finished" is a claim; the evidence is the post-deploy gate (a smoke test that calls the core GET routes, and any route returning 404 means the deploy is treated as broken). On 18/08/2026 a backend image built from the wrong Dockerfile (an Alpine/musl base but the glibc build of the Prisma engine) still gave a green build, a green push, a green swap, and then the API was down with 502 for about seven minutes. The lesson from your own site: <em>a green build does not mean the image runs</em>, so a check was added before pushing.</p>
<p>The same lesson applies here: <code>claimProblems</code> seeing the word <code>azureSubscription</code> in a file does not mean the pipeline really holds no secret; it only blocks the easiest mistakes. Checking that it "really runs" lives elsewhere (run the pipeline, open the log). For a personal site like cuongthai.com this kind of pack checker is overkill; one VPS + the script <code>deploy-nha.sh</code> + a smoke test is enough. It becomes worth it when the pack is read by STRANGERS (an internship application), or when several people edit the evidence files and need a machine on guard.</p>

<h3>How it works at a company</h3>
<ul>
<li><strong>Evidence lives in the system, not in words:</strong> infrastructure changes go through a pull request (PR, a proposal to merge code); a branch policy requires build validation (a trial build before merge) and mandatory reviewers. An auditor opens the PR history; they do not ask "did you do it".</li>
<li><strong>Traceability:</strong> customers of outsourcing companies often require every commit and PR to link to a work item in Azure Boards, to answer "who changed what, for which task".</li>
<li><strong>Permissions:</strong> an intern is usually given Reader or Contributor on ONE resource group of the customer's tenant, not the whole subscription. Your evidence must be capturable inside that scope; ask your lead before running commands outside the assigned group.</li>
<li><strong>String checks in CI for config files:</strong> teams usually run a secret scanner (such as gitleaks) and YAML rules in the pipeline, like this lab's three functions but written by the team and reviewed like code. A rule has an owner, a red test, and someone who fixes it when it raises a false alarm.</li>
<li><strong>Tags and budget:</strong> every resource has tags for owner, environment, cost; budget alerts per subscription. The tag capture in Part B is that habit at the scale of one group.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p>Four questions by level. They describe common kinds of questions, not statistics.</p>
<p><strong>1. (Intern/fresher) "You say you did an Azure lab — how do you prove it?"</strong> Model answer: "I have a public repo; the <code>azure-pipelines.yml</code> uses <code>azureSubscription</code>, the README says how to rebuild and how to delete; I also kept the evidence file from the deletion where <code>az group exists</code> printed false. What I have not done is a real managed identity, and I say so in my answer." Follow-up: "How do I know you did not copy someone else's repo?" — the commit history by date, you can explain each choice, and the commands can be rerun. Common mistake: reading out technology names instead of pointing to one file; or over-claiming ("production") when you only did a lab.</p>
<p><strong>2. (Fresher → 1–2 years) "How do you stop a hard-coded secret from getting into a pipeline YAML?"</strong> Model answer: "Several layers: use a service connection of the workload identity federation kind so there is no long-lived key to hard-code; a YAML rule in the PR looks for <code>az login</code> and password-looking variables; a secret scanner such as gitleaks; and GitHub secret scanning if the repo is there." Follow-up: "Can a string rule be bypassed?" — yes: a password split in two, base64-encoded, or put in a variable group outside the YAML; so the rule is only a fast layer, not the only layer. Common mistake: believing one rule is enough.</p>
<p><strong>3. (1–2 years) "How do you decide whether to take AZ-104?"</strong> Model answer: "I open the certification page to read the syllabus and effective date, and record the date I read it; compare with what the project uses; compute weekly study hours against the semester and the team project; then decide and write down the reason. If unsure, do labs first and take the exam later." Follow-up: "What if the syllabus changes while you study?" — read the page again, mark what changed, do not study from an old note. Common mistake: quoting fees or pass marks from memory.</p>
<p><strong>4. (3+ years) "Design a process so every infrastructure change of the team leaves audit evidence."</strong> Model answer: "Every change goes through a PR with a what-if and mandatory reviewers; deployment by a pipeline in a deployment job with an environment and approval; the pipeline identity is a workload identity with narrow rights per resource group; work items linked to commits; activity logs kept per policy. I separate 'proposer' from 'approver' into two people." Follow-up: "Who checks the checker?" — the check rules live in the repo too, so changing them also goes through a PR; rights to edit the pipeline are narrower than rights to edit the application. Common mistake: naming tools and forgetting people and permissions.</p>

<h3>The attacker's corner: the checker is also an attack surface, and it sees only what it is given</h3>
<ul>
<li><strong>Paths in the card.</strong> A card submitted by someone else may contain <code>evidence: ../../../etc/hosts</code>. A checker that reads files without blocking paths will read the grader's own files. Defence: <code>readInside</code> as in Part A. General rule: every path taken from someone else's data is untrusted input.</li>
<li><strong>Bypassing a string check.</strong> <code>mustContain: [azureSubscription]</code> is satisfied by a comment line <code>#azureSubscription</code>. The machine does not understand meaning. Defence: the PR reader remains the last layer; stricter rules (read the YAML with js-yaml and check the exact key) when needed.</li>
<li><strong>Evidence that leaks identity.</strong> A "proof" file that pastes raw <code>az</code> output may contain a subscription or tenant identifier. Defence: <code>--query</code> to take only the needed field; <code>EV_GUID</code> as a safety net; treat a lab tenant as a real tenant and turn on multi-factor authentication (MFA) for its admin account. The Midnight Blizzard incident (January 2024), sourced in lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">2.4</a>, is a reminder that a forgotten test tenant without MFA is a real thing: the attacker got in through an account in an old test tenant. (Storm-0558, July 2023, is a different story: a leaked signing key for consumer Microsoft accounts (MSA), unrelated to test accounts.) Lesson 2.4 tells each detail exactly as the source pages do, and this lesson does not retell them.</li>
<li><strong>Over-claiming in the interview.</strong> Interviewers usually ask one "why" after an answer. Boasting "production" when you only did a lab usually collapses at that question, and takes the true things you said down with it.</li>
</ul>

<h3>✅ Reference solution (read only after you are done)</h3>
<p>The three full functions. Function 1 exits early when a file is missing so it does not report content errors for a file that does not exist. Function 2 considers strictly <code>didIt === false</code>, not "falsy". Function 3 adds hours inside the loop but reports overload ONCE after the loop. Each of those decisions is guarded by a red test in <code>check-lab11.mjs</code>; try removing one and see which test turns red:</p>
<pre><code class="language-javascript">// lab11.solution.mjs — lời giải tham khảo. Mở SAU khi bạn đã tự thử.

const words = (s) =&gt; String(s ?? '').trim().split(/&#92;s+/).filter(Boolean).length;
const dayNumber = (iso) =&gt; Date.parse(&#96;&#36;{iso}T00:00:00Z&#96;) / 86400000;

export function claimProblems(claims, readFile, rules) {
  const out = [];
  const guid = new RegExp(rules.guidPattern);
  for (const c of claims) {
    if (!c.evidence) {
      out.push({ code: 'EV_NO_EVIDENCE', where: c.id, msg: 'lời nói không trỏ tới bằng chứng nào' });
      continue;
    }
    const text = readFile(c.evidence);
    if (text === null) {
      out.push({ code: 'EV_FILE_MISSING', where: c.id, msg: &#96;không có tệp &#36;{c.evidence}&#96; });
      continue;
    }
    for (const m of c.mustContain ?? []) {
      if (!text.includes(m)) out.push({ code: 'EV_MARKER_MISSING', where: c.id, msg: &#96;&#36;{c.evidence} thiếu "&#36;{m}"&#96; });
    }
    for (const m of c.mustNotContain ?? []) {
      if (text.includes(m)) out.push({ code: 'EV_FORBIDDEN', where: c.id, msg: &#96;&#36;{c.evidence} có "&#36;{m}"&#96; });
    }
    if (guid.test(text)) out.push({ code: 'EV_GUID', where: c.id, msg: &#96;&#36;{c.evidence} chứa một mã dạng GUID (subscription/tenant?)&#96; });
  }
  return out;
}

export function answerProblems(answers, rules) {
  const out = [];
  for (const a of answers) {
    const steps = ['define', 'example', 'tradeoff', 'verify'];
    for (const step of steps) {
      if (String(a[step] ?? '').trim().length &lt; rules.minStepChars) {
        out.push({ code: 'AN_STEP_SHORT', where: &#96;&#36;{a.id}.&#36;{step}&#96;, msg: &#96;bước "&#36;{step}" dưới &#36;{rules.minStepChars} ký tự&#96; });
      }
    }
    const all = steps.map((s) =&gt; a[s] ?? '').join(' ');
    if (words(all) &gt; rules.maxWords) {
      out.push({ code: 'AN_TOO_LONG', where: a.id, msg: &#96;&#36;{words(all)} từ, quá &#36;{rules.maxWords}&#96; });
    }
    if (a.didIt === false) {
      const low = all.toLowerCase();
      for (const w of rules.overclaim) {
        if (low.includes(w.toLowerCase())) out.push({ code: 'AN_OVERCLAIM', where: a.id, msg: &#96;chưa làm mà nói "&#36;{w}"&#96; });
      }
      if (!String(a.verify ?? '').toLowerCase().includes(rules.honestMarker.toLowerCase())) {
        out.push({ code: 'AN_NOT_HONEST', where: a.id, msg: &#96;bước verify không nói thẳng "&#36;{rules.honestMarker}"&#96; });
      }
    }
  }
  return out;
}

export function planProblems(plan, today, rules) {
  const out = [];
  let hours = 0;
  for (const e of plan.exams) {
    if (String(e.why ?? '').trim().length &lt; rules.minStepChars) {
      out.push({ code: 'PL_NO_WHY', where: e.code, msg: 'lý do thi dưới ' + rules.minStepChars + ' ký tự' });
    }
    if (!e.syllabusCheckedOn || dayNumber(today) - dayNumber(e.syllabusCheckedOn) &gt; rules.maxAgeDays) {
      out.push({ code: 'PL_STALE', where: e.code, msg: &#96;đề cương kiểm lần cuối &#36;{e.syllabusCheckedOn ?? '(chưa)'}, quá &#36;{rules.maxAgeDays} ngày&#96; });
    }
    if (e.examDate &amp;&amp; e.retireOn &amp;&amp; dayNumber(e.examDate) &gt;= dayNumber(e.retireOn)) {
      out.push({ code: 'PL_AFTER_RETIRE', where: e.code, msg: &#96;thi &#36;{e.examDate} không trước ngày nghỉ &#36;{e.retireOn}&#96; });
    }
    if (e.level === 'expert' &amp;&amp; e.prereqChecked !== true) {
      out.push({ code: 'PL_PREREQ', where: e.code, msg: 'chưa kiểm điều kiện tiên quyết của chứng chỉ Expert' });
    }
    if (e.examDate) hours += e.hoursPerWeek ?? 0;
  }
  if (hours &gt; rules.maxHoursPerWeek) {
    out.push({ code: 'PL_OVERLOAD', where: 'plan', msg: &#96;&#36;{hours} giờ/tuần, quá &#36;{rules.maxHoursPerWeek}&#96; });
  }
  return out;
}</code></pre>
<p>And the fixed pack (read it to see what each error was fixed with). The fixed pipeline has two stages: <code>WhatIf</code> then <code>Deploy</code>, running in a deployment job with an <code>environment</code> (the place to attach an approval), logging in through <code>azureSubscription</code>:</p>
<pre><code class="language-yaml">trigger:
  - main

pool:
  vmImage: ubuntu-24.04

stages:
  - stage: WhatIf
    jobs:
      - job: Preview
        steps:
          - task: AzureCLI@2
            displayName: what-if
            inputs:
              azureSubscription: sc-labflow-lab
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: az deployment group what-if --resource-group rg-labflow-dev --template-file infra/main.bicep
  - stage: Deploy
    dependsOn: WhatIf
    jobs:
      - deployment: Apply
        environment: labflow-dev
        strategy:
          runOnce:
            deploy:
              steps:
                - checkout: self
                - task: AzureCLI@2
                  displayName: deploy
                  inputs:
                    azureSubscription: sc-labflow-lab
                    scriptType: bash
                    scriptLocation: inlineScript
                    inlineScript: az deployment group create --resource-group rg-labflow-dev --template-file infra/main.bicep</code></pre>
<p>The fixed plan. Two certificates no longer have an exam date, with the reason stated; AZ-400 is not taken, and the reason is not "do not want to" but that the exam code retires (sample data following lesson 11.1):</p>
<pre><code class="language-yaml"># Kế hoạch chứng chỉ — DỮ LIỆU MẪU đã sửa. Ngày thật phải lấy từ trang Microsoft Learn lúc bạn làm.
exams:
  - code: AZ-900
    level: fundamentals
    syllabusCheckedOn: "2026-12-02"
    examDate: "2027-01-15"
    hoursPerWeek: 3
    why: Nền khái niệm để nói chung ngôn ngữ với đội dự án
  - code: AZ-104
    level: associate
    syllabusCheckedOn: "2026-12-02"
    examDate: null
    hoursPerWeek: 4
    why: Chưa đặt ngày thi; chờ xong OJT rồi quyết dựa trên việc dự án có dùng Azure không
  - code: AZ-400
    level: expert
    syllabusCheckedOn: "2026-12-02"
    examDate: null
    retireOn: "2027-02-01"
    prereqChecked: true
    hoursPerWeek: 4
    why: "Không thi: mã nghỉ ngày 01/02/2027; học nội dung vì tay nghề chứ không vì mã thi"</code></pre>
<p>And the fixed answer <code>Q3</code>: no more boasting, it states plainly what has not been done and what you will do. This is an answer "weak in experience but strong in honesty", which intern interviewers usually accept more readily than a boast that collapses at the next question (a general judgement, not a statistic):</p>
<pre><code class="language-json">{
  "id": "Q3",
  "example": "Em mới đọc tài liệu và xem mô phỏng ở khoá học, chưa gán managed identity cho app nào.",
  "verify": "Em chưa làm trên Azure thật; em sẽ đọc role assignment của app để xem nó có quyền gì.",
  "didIt": false
}</code></pre>

<h3>What if…?</h3>
<ul>
<li><strong>What if the interviewer asks exactly what you marked <code>didIt: false</code>?</strong> Say it as the file says: "I have not done it, but I understand it like this, and I would verify it this way". Three parts: the fact, the understanding, the verification plan.</li>
<li><strong>What if the AZ-900 syllabus changes after you set an exam date?</strong> <code>PL_STALE</code> reports as soon as the check date is old. Read the page again and change <code>syllabusCheckedOn</code> only after really reading (changing the date without reading is fooling the checker).</li>
<li><strong>What if you forget to delete the group and the budget alert arrives late?</strong> Alerts have a delay (lessons 0.1 and 1.4 said so); that is why Part B builds little, deletes within the session, and checks with <code>az group exists</code> instead of trusting memory.</li>
<li><strong>What if <code>EV_GUID</code> raises a false alarm on a file with a legitimate GUID (a built-in role id)?</strong> That is a real false alarm (gitleaks also raised one in lesson 11.3). The right fix: add an <code>allowGuid</code> field to the rule and write a red test for it, not switch the whole rule off.</li>
<li><strong>What if you build the checker for a whole team?</strong> Keep the thresholds in <code>rules.json</code> under the repo's governance and change them through PRs; a checker with no owner gets switched off after its first false alarm.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>rules.json</code>, <code>lab11.mjs</code>, <code>check-lab11.mjs</code> into <code>lab11/</code>, run <code>node check-lab11.mjs ./lab11.mjs</code> and compare the pass count with the Part A output.</li>
<li>Write only the <code>EV_FILE_MISSING</code> check in <code>claimProblems</code>. Before running, <em>guess</em>: how many more tests will turn green? Run it and compare with your guess.</li>
<li>Write <code>EV_MARKER_MISSING</code> next, then deliberately remove the <code>continue</code> after <code>EV_FILE_MISSING</code> and see which test turns red; put it back.</li>
<li>Write 2–3 sentences: which claim in your CV currently has no evidence file, and which file you will make first.</li>
</ol>
<p><strong>Done when:</strong> step 2: the pass count rises from 16 to 18 (the two claim tests about a missing file turn green: the one expecting <code>EV_FILE_MISSING</code>, and the one expecting no extra error for a missing file); step 3: the test expecting no extra error for a missing file turns from green to red when you remove <code>continue</code>, and you can say why (the function reads <code>text</code> of a file that does not exist).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Evidence</span><span class="v">Something others can check without believing your words: a file, a command, a commit history.</span></div>
  <div class="kv"><span class="k">Claim</span><span class="v">A sentence in a CV or README such as "the pipeline stores no secret"; without evidence it is only words.</span></div>
  <div class="kv"><span class="k">Overclaim</span><span class="v">Speaking as if you had done something you only read or watched; it usually collapses at the next "why".</span></div>
  <div class="kv"><span class="k">GUID (globally unique identifier)</span><span class="v">A string of eight-four-four-four-twelve hexadecimal characters, like a subscription or tenant identifier.</span></div>
  <div class="kv"><span class="k">Syllabus / study guide</span><span class="v">The list of knowledge areas of an exam; it changes over time, so record the date you read it.</span></div>
  <div class="kv"><span class="k">Retire</span><span class="v">The date an exam code can no longer be taken, shown on Microsoft's certification page.</span></div>
  <div class="kv"><span class="k">Teardown</span><span class="v">Deleting all lab resources, here with one command that deletes the whole resource group.</span></div>
  <div class="kv"><span class="k">Branch policy</span><span class="v">Rules required before merging into the main branch, such as a green build and a reviewer.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A good interview pack is one where every claim comes with something others can check.</li>
<li>The three lab layers audit three kinds of claims: CV claims (evidence), answers (no over-claiming), the certificate plan (syllabus still fresh).</li>
<li>A machine checks only strings and numbers; it blocks easy errors, while the hard parts still need a human reader and a spoken rehearsal.</li>
<li>Capture evidence with <code>--query</code> taking only the needed field, so you do not leak the subscription identifier into a public repo.</li>
<li>For an answer you have not done yourself, say so plainly with how you would verify it; it is the most durable answer under follow-up questions.</li>
<li>Build small, capture, and delete within the session, checking with <code>az group exists</code>; this habit matters more than the result of any single lab.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Fundamentals (AZ-900)</span><span class="lc-sub">The official certification page: read the syllabus and effective date here before filling in ke-hoach.yml.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/devops-engineer/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — DevOps Engineer Expert (AZ-400)</span><span class="lc-sub">The official page: check the exam code status, retirement date and prerequisites before planning.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — reference</span><span class="lc-sub">Look up every az command of Part B, especially the --query parameter that filters results when capturing evidence.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">A secret scanner for repositories; a layer independent of this lab's hand-written rules.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (01/2024)</span><span class="lc-sub">Microsoft's official page on the incident that mentions a test account; read it to practise saying only what the page says.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.4 · Lab và Mốc dự án 11</span>
<h2>Lab 11: viết ba hàm để máy soát hồ sơ phỏng vấn của chính bạn — lời nào có bằng chứng, câu trả lời nào khoe quá, kế hoạch chứng chỉ nào đã cũ — rồi dựng, chụp bằng chứng và xoá một nhóm tài nguyên thật</h2>
<p class="lead">Ba bài trước của chương 11 dạy ba việc: chọn chứng chỉ (11.1), luyện trả lời (11.2), dựng hồ sơ dự án (11.3). Lab này gộp chúng thành một nhiệm vụ như tuần trước buổi phỏng vấn Intern DevOps: bạn nhận một bộ hồ sơ nháp "trông ổn", và phải chứng minh bằng máy rằng mỗi lời trong đó có bằng chứng đi kèm. Phần A chạy trên máy bạn, không cần tài khoản Azure. Phần B dựng, chụp và xoá thật một nhóm tài nguyên trên tài khoản của bạn. Phần C là buổi nói thử thành tiếng.</p>

<h3>Lộ trình tối thiểu — làm theo thứ tự này, đừng đọc hết trước</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chép tệp, cài js-yaml</span><span class="lz-d">Tạo thư mục <code>lab11</code>, chép các tệp ở mục "Các tệp của lab". Chạy <code>npm init -y</code> rồi <code>npm install js-yaml@4</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phần A</span><span class="lz-d">Chạy <code>node check-lab11.mjs ./lab11.mjs</code> và sửa ba hàm cho tới khi xanh 35/35. Đây là lõi của lab.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phần B, C và Mốc 11</span><span class="lz-d">Chỉ sau khi Phần A xanh: dựng và chụp bằng chứng trên tài khoản của bạn, nói thử thành tiếng, điền thẻ <code>moc11.yml</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dọn dẹp</span><span class="lz-d">Chạy <code>./lab-11.sh xoa</code>. Lab này tốn rất ít, nhưng "dọn ngay trong buổi" chính là thói quen nhà tuyển dụng muốn thấy.</span></div>
</div>

<h3>Bối cảnh và đề bài</h3>
<p>Tình huống giả định. Chiều thứ Năm, một bộ phận tuyển dụng của công ty outsourcing (công ty nhận làm phần mềm thuê cho khách hàng bên ngoài) nhắn bạn: "Thứ Hai em phỏng vấn Intern DevOps, dự án khách hàng dùng Azure và Azure DevOps; gửi trước link repo." Bạn có cuối tuần để chuẩn bị. Bạn mở ba thứ đã làm ở chương 11 và thấy chúng là <em>lời nói</em>: một dòng CV "pipeline không lưu bí mật", sáu câu trả lời viết sẵn, một kế hoạch thi chứng chỉ. Phỏng vấn viên sẽ hỏi: "Cho em xem chỗ nào chứng minh?"</p>
<p>Liên tưởng đời thường: trước khi bàn giao toà nhà, kỹ sư không chỉ nhìn bản vẽ; họ đi một vòng với bảng kiểm — van nước đã khoá chưa, cửa chính có bảng ghi ai giữ chìa không. Ba hàm bạn viết là vòng đi đó, nhưng do máy đi, mỗi lần bạn sửa hồ sơ.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 3 — Kế hoạch chứng chỉ (bài 11.1)</span><span class="lz-v">Đề cương đã kiểm gần đây chưa, ngày thi có nằm sau ngày mã thi nghỉ không, chứng chỉ bậc Expert đã kiểm điều kiện tiên quyết chưa, tổng giờ học mỗi tuần có vượt sức không. Hàm <code>planProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 — Câu trả lời (bài 11.2)</span><span class="lz-v">Đủ bốn bước, không dài quá, và câu nào bạn chưa tự làm thì không được nói như đã làm. Hàm <code>answerProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 1 — Lời nói trong CV/README (bài 11.3)</span><span class="lz-v">Mỗi lời trỏ tới một tệp; tệp có thật, có chuỗi cần có, không có chuỗi cấm, và không lộ mã định danh subscription. Hàm <code>claimProblems</code>.</span></div>
</div>
<p>Cả ba lớp trả lời một câu: máy có bắt được những lỗi dễ thấy trước khi người phỏng vấn thấy không. Máy không thay phỏng vấn viên; nó dọn lỗi dễ để phần còn lại của buổi phỏng vấn dành cho chỗ khó.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">Interview Prep — Lab: phỏng vấn thử DevOps 45 phút xoay quanh một buổi diễn tập sự cố</a>: một buổi phỏng vấn thử có kịch bản và phiếu chấm. Lab này không dạy lại cách phỏng vấn thử; nó chuẩn bị phần RIÊNG của Azure: lời nói nào về Azure bạn có bằng chứng, và câu nào bạn nên nói thẳng là "chưa làm".</p></div>

<h3>Bạn mang gì từ ba bài trước</h3>
<table>
<thead><tr><th>Bài</th><th>Ý cần mang theo</th><th>Dùng ở</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-11-1-chung-chi">11.1 Chứng chỉ</a></td><td>Đề cương đổi theo thời gian và một mã thi có ngày nghỉ; phải mở trang Microsoft để kiểm; chứng chỉ chỉ là một dòng bằng chứng.</td><td><code>planProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-11-2-cau-hoi">11.2 Câu hỏi phỏng vấn</a></td><td>Khung bốn bước: định nghĩa, ví dụ của bạn, đánh đổi, cách kiểm; và luật "chỉ nói điều đã đọc hoặc đã làm".</td><td><code>answerProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-11-3-ho-so">11.3 Hồ sơ dự án</a></td><td>Mỗi lời nói đi kèm một thứ kiểm được; repo công khai không được lộ bí mật hay mã định danh; dựng xong phải xoá sạch được.</td><td><code>claimProblems</code>, Phần B</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4 Service connection</a></td><td>Kết nối kiểu workload identity federation (giấy uỷ quyền có hạn, không giữ khoá dài hạn).</td><td>dữ liệu mẫu của <code>claimProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4 Chi phí</a></td><td>Ngân sách và cảnh báo đặt trước khi dựng; resource group riêng để xoá một lệnh.</td><td>Phần B</td></tr>
</tbody>
</table>

<h3>Ba loại nội dung trong lab này (đọc kỹ để khỏi nhầm)</h3>
<ul>
<li><strong>Chạy thật ở máy soạn (khối output):</strong> <code>az … --help</code> của Azure CLI 2.93.0 (không đăng nhập); ba hàm, 35 phép thử và báo cáo; bộ kiểm thẻ Mốc 11; js-yaml; shellcheck. Đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác về phiên bản và đường dẫn.</li>
<li><strong>Dữ liệu viết tay (không phải output của công cụ):</strong> <code>cv-claims.yml</code>, <code>tra-loi.json</code>, <code>ke-hoach.yml</code> và các tệp trong <code>ho-so/</code> do bài tự viết. Tệp <code>rg-tags.txt</code> của bản nháp chỉ MÔ PHỎNG hình dạng kết quả <code>az group show</code> với một mã giả; nó không phải output thật. Ngày thi và ngày nghỉ trong <code>ke-hoach.yml</code> là dữ liệu mẫu (ngày nghỉ của AZ-400 lấy theo bài 11.1); khi làm cho bạn, hãy mở trang Microsoft lấy ngày thật.</li>
<li><strong>Bộ luật là của bài, không phải của Microsoft:</strong> các ngưỡng trong <code>rules.json</code> (30 ngày, 120 từ, 8 giờ mỗi tuần, danh sách từ khoe) do bài tự đặt để luyện; chúng không phải luật tuyển dụng hay luật thi nào.</li>
<li><strong>Lệnh cho bạn gõ trên tài khoản của bạn (không có output trong bài):</strong> mọi lệnh <code>az</code> chạm Azure ở Phần B. Bài không biết subscription hay mã của bạn nên không bịa kết quả; mỗi khối có hộp "cần thấy" bằng lời và "Đạt khi".</li>
<li><strong>Không mô phỏng giả làm thật:</strong> bài này không mô phỏng Azure. Khi một hàm đọc tệp viết tay, bài nói rõ.</li>
</ul>

<h3>Yêu cầu (đánh số)</h3>
<ol>
<li><code>claimProblems(claims, readFile, rules)</code>: bắt <code>EV_FILE_MISSING</code> (tệp bằng chứng không có), <code>EV_MARKER_MISSING</code> (thiếu một chuỗi trong <code>mustContain</code>, mỗi chuỗi thiếu là một phát hiện), <code>EV_FORBIDDEN</code> (có một chuỗi trong <code>mustNotContain</code>, mỗi chuỗi có mặt là một phát hiện), <code>EV_GUID</code> (nội dung khớp mẫu GUID). Mã <code>EV_NO_EVIDENCE</code> đã viết sẵn.</li>
<li><code>answerProblems(answers, rules)</code>: bắt <code>AN_TOO_LONG</code> (tổng số từ của bốn bước vượt <code>maxWords</code>), <code>AN_OVERCLAIM</code> (<code>didIt === false</code> mà có từ trong <code>overclaim</code>, mỗi từ là một phát hiện), <code>AN_NOT_HONEST</code> (<code>didIt === false</code> mà bước <code>verify</code> không chứa "chưa làm"). Mã <code>AN_STEP_SHORT</code> đã viết sẵn.</li>
<li><code>planProblems(plan, today, rules)</code>: bắt <code>PL_STALE</code> (đề cương kiểm quá <code>maxAgeDays</code> ngày hoặc chưa kiểm), <code>PL_AFTER_RETIRE</code> (ngày thi không trước ngày nghỉ), <code>PL_PREREQ</code> (bậc <code>expert</code> mà chưa đánh dấu đã kiểm điều kiện tiên quyết), <code>PL_OVERLOAD</code> (tổng giờ/tuần của các kỳ thi đã đặt ngày vượt <code>maxHoursPerWeek</code>). Mã <code>PL_NO_WHY</code> đã viết sẵn.</li>
<li>Đạt <code>35/35 phép thử đạt</code> (dòng này do script in bằng tiếng Việt); trên <code>nhap/</code> đúng 17 phát hiện (7 + 5 + 5), trên <code>nhap-sua/</code> là 0.</li>
<li>Phần B: dựng nhóm <code>rg-labflow-lab11</code>, chụp bằng chứng vào tệp (không để lộ mã subscription), xoá, rồi chụp bằng chứng đã xoá.</li>
<li>Phần C: nói thử thành tiếng ít nhất ba câu, ghi câu yếu nhất.</li>
<li>Mốc 11: thẻ <code>moc11.yml</code> qua <code>check-moc11.mjs</code>; dọn sạch tài nguyên.</li>
</ol>

<h3>Các tệp của lab (chép nguyên văn vào thư mục làm việc)</h3>
<p>Tạo thư mục <code>lab11</code>, chạy <code>npm init -y</code> và <code>npm install js-yaml@4</code> trong đó (lệnh trên máy bạn, Node 22 trở lên). Bạn không phải sửa <code>package.json</code>: Node luôn đọc tệp <code>.mjs</code> như ES module. Tệp đầu là bộ ngưỡng. Các giá trị là của bài, bạn có thể đổi để thử:</p>
<pre><code class="language-json">{
  "guidPattern": "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}",
  "overclaim": ["production", "chuyên gia", "nhiều năm", "khách hàng thật"],
  "honestMarker": "chưa làm",
  "minStepChars": 20,
  "maxWords": 120,
  "maxAgeDays": 30,
  "maxHoursPerWeek": 8
}</code></pre>
<p>Tệp thứ hai là bản khởi đầu của bạn — ba hàm, mỗi hàm đã có sẵn một mã lỗi để học cách đọc dữ liệu, còn lại là <code>TODO</code>. Hàm <code>dayNumber</code> đổi chuỗi ngày <code>YYYY-MM-DD</code> thành số ngày kể từ 1970-01-01 để trừ nhau chính xác:</p>
<pre><code class="language-javascript">// lab11.mjs — BẠN VIẾT ba hàm. Mỗi hàm trả một mảng phát hiện: { code, where, msg }. Mảng rỗng = sạch.
// Mỗi hàm đã có SẴN một mã lỗi để bạn học cách đọc dữ liệu; các mã còn lại ghi là TODO.

const words = (s) =&gt; String(s ?? '').trim().split(/&#92;s+/).filter(Boolean).length;
const dayNumber = (iso) =&gt; Date.parse(&#96;&#36;{iso}T00:00:00Z&#96;) / 86400000; // số ngày kể từ 1970-01-01

// 1) Lời nói trong CV/README -&gt; bằng chứng. readFile(đườngDẫn) trả chuỗi nội dung, hoặc null nếu tệp không có.
export function claimProblems(claims, readFile, rules) {
  const out = [];
  for (const c of claims) {
    if (!c.evidence) {
      out.push({ code: 'EV_NO_EVIDENCE', where: c.id, msg: 'lời nói không trỏ tới bằng chứng nào' });
      continue;
    }
    // TODO EV_FILE_MISSING   : readFile(c.evidence) trả null
    // TODO EV_MARKER_MISSING : thiếu MỘT chuỗi trong c.mustContain (mỗi chuỗi thiếu = một phát hiện)
    // TODO EV_FORBIDDEN      : có MỘT chuỗi trong c.mustNotContain (mỗi chuỗi có mặt = một phát hiện)
    // TODO EV_GUID           : nội dung khớp new RegExp(rules.guidPattern) — mã subscription/tenant lọt vào bằng chứng
  }
  return out;
}

// 2) Một câu trả lời phỏng vấn theo bốn bước: define, example, tradeoff, verify (+ didIt: đã tự làm chưa).
export function answerProblems(answers, rules) {
  const out = [];
  for (const a of answers) {
    for (const step of ['define', 'example', 'tradeoff', 'verify']) {
      if (String(a[step] ?? '').trim().length &lt; rules.minStepChars) {
        out.push({ code: 'AN_STEP_SHORT', where: &#96;&#36;{a.id}.&#36;{step}&#96;, msg: &#96;bước "&#36;{step}" dưới &#36;{rules.minStepChars} ký tự&#96; });
      }
    }
    // TODO AN_TOO_LONG   : tổng số từ của bốn bước (dùng words) vượt rules.maxWords
    // TODO AN_OVERCLAIM  : a.didIt === false mà bốn bước chứa một từ trong rules.overclaim (không phân biệt hoa/thường)
    // TODO AN_NOT_HONEST : a.didIt === false mà bước verify KHÔNG chứa rules.honestMarker (không phân biệt hoa/thường)
  }
  return out;
}

// 3) Kế hoạch chứng chỉ. today là chuỗi 'YYYY-MM-DD'. Dùng dayNumber để so ngày.
export function planProblems(plan, today, rules) {
  const out = [];
  for (const e of plan.exams) {
    if (String(e.why ?? '').trim().length &lt; rules.minStepChars) {
      out.push({ code: 'PL_NO_WHY', where: e.code, msg: 'lý do thi dưới ' + rules.minStepChars + ' ký tự' });
    }
    // TODO PL_STALE        : syllabusCheckedOn thiếu, hoặc cách today hơn rules.maxAgeDays ngày
    // TODO PL_AFTER_RETIRE : có cả examDate và retireOn mà examDate &gt;= retireOn
    // TODO PL_PREREQ       : e.level === 'expert' mà e.prereqChecked !== true
  }
  // TODO PL_OVERLOAD       : tổng hoursPerWeek của các kỳ thi CÓ examDate vượt rules.maxHoursPerWeek (where: 'plan')
  return out;
}</code></pre>
<p>Tệp thứ ba là bộ phép thử. Nó dùng bộ nhớ giả thay cho đĩa nên chạy nhanh và không đụng tệp thật; mỗi phép thử đỏ cho biết hàm trả về gì so với điều cần có:</p>
<pre><code class="language-javascript">// check-lab11.mjs &lt;tệp-hàm.mjs&gt; — chạy phép thử cho ba hàm. Mã thoát 1 nếu còn phép đỏ.
import path from 'node:path';
import { readFileSync } from 'node:fs';

const mod = await import(new URL(process.argv[2] ?? './lab11.mjs', &#96;file://&#36;{process.cwd()}/&#96;).href);
const rules = JSON.parse(readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
let ok = 0, tong = 0;
const test = (ten, fn) =&gt; {
  tong++;
  try { fn(); ok++; } catch (e) { console.log(&#96;✗ &#36;{ten}&#92;n    &#36;{e.message}&#96;); }
};
const codes = (r) =&gt; r.map((f) =&gt; f.code).sort().join(',');
const eq = (got, want) =&gt; { if (got !== want) throw new Error(&#96;cần [&#36;{want}] nhưng được [&#36;{got}]&#96;); };

// ---- hàm 1: claimProblems (bộ nhớ giả thay cho đĩa)
const kho = { 'a.yml': 'azureSubscription: sc-lab&#92;n', 'b.yml': 'az login&#92;nclientSecret: x&#92;n', 'c.txt': '{"owner": "cuong"}', 'd.txt': 'sub 123e4567-e89b-12d3-a456-426614174000' };
const doc = (p) =&gt; (p in kho ? kho[p] : null);
const cl = (c) =&gt; codes(mod.claimProblems([{ id: 'X', ...c }], doc, rules));
test('claim: không evidence', () =&gt; eq(cl({}), 'EV_NO_EVIDENCE'));
test('claim: tệp không tồn tại', () =&gt; eq(cl({ evidence: 'zzz' }), 'EV_FILE_MISSING'));
test('claim: đủ mustContain thì sạch', () =&gt; eq(cl({ evidence: 'a.yml', mustContain: ['azureSubscription'] }), ''));
test('claim: thiếu một mustContain', () =&gt; eq(cl({ evidence: 'a.yml', mustContain: ['azureSubscription', 'environment'] }), 'EV_MARKER_MISSING'));
test('claim: thiếu hai mustContain = hai phát hiện', () =&gt; eq(cl({ evidence: 'a.yml', mustContain: ['zz1', 'zz2'] }), 'EV_MARKER_MISSING,EV_MARKER_MISSING'));
test('claim: có chuỗi cấm', () =&gt; eq(cl({ evidence: 'b.yml', mustNotContain: ['az login'] }), 'EV_FORBIDDEN'));
test('claim: hai chuỗi cấm = hai phát hiện', () =&gt; eq(cl({ evidence: 'b.yml', mustNotContain: ['az login', 'clientSecret'] }), 'EV_FORBIDDEN,EV_FORBIDDEN'));
test('claim: GUID lọt vào bằng chứng', () =&gt; eq(cl({ evidence: 'd.txt' }), 'EV_GUID'));
test('claim: tệp tốt không GUID', () =&gt; eq(cl({ evidence: 'c.txt', mustContain: ['owner'] }), ''));
test('claim: tệp thiếu thì không báo thêm lỗi khác', () =&gt; eq(cl({ evidence: 'zzz', mustContain: ['zz1'] }), 'EV_FILE_MISSING'));

// ---- hàm 2: answerProblems
const tot = { id: 'Q', define: 'Là nhóm logic chứa tài nguyên có chung vòng đời', example: 'Em tạo rg-labflow-lab11 rồi xoá một lệnh', tradeoff: 'Không dùng để chia mạng hay vùng chạy', verify: 'Em kiểm bằng az group exists in false', didIt: true };
const an = (o) =&gt; codes(mod.answerProblems([{ ...tot, ...o }], rules));
test('answer: câu tốt sạch', () =&gt; eq(an({}), ''));
test('answer: một bước ngắn', () =&gt; eq(an({ define: 'Là nhóm.' }), 'AN_STEP_SHORT'));
test('answer: bước thiếu hẳn', () =&gt; eq(an({ tradeoff: undefined }), 'AN_STEP_SHORT'));
test('answer: quá dài', () =&gt; eq(an({ example: 'từ '.repeat(130) }), 'AN_TOO_LONG'));
test('answer: đúng giới hạn không báo dài', () =&gt; {
  const n = 120 - (['define', 'tradeoff', 'verify'].map((k) =&gt; tot[k]).join(' ').split(' ').length);
  eq(an({ example: 'abcdefghijklmnopqrstuvwxyz ' + 'từ '.repeat(n - 1) }), '');
});
test('answer: chưa làm mà nói production', () =&gt; eq(an({ didIt: false, example: 'Em đã chạy ở Production', verify: 'Em chưa làm trên Azure thật' }), 'AN_OVERCLAIM'));
test('answer: chưa làm, không nói chưa làm', () =&gt; eq(an({ didIt: false, verify: 'Em kiểm bằng az group exists nhé' }), 'AN_NOT_HONEST'));
test('answer: chưa làm mà nói thật thì sạch', () =&gt; eq(an({ didIt: false, verify: 'Em chưa làm trên Azure, mới đọc tài liệu' }), ''));
test('answer: đã làm thì được nói production', () =&gt; eq(an({ didIt: true, example: 'Em đã chạy ở production của cuongthai.com' }), ''));
test('answer: thiếu cờ didIt thì không xét là chưa làm', () =&gt; eq(an({ didIt: undefined, example: 'Em đã chạy ở production' }), ''));
test('answer: hai từ khoe = hai phát hiện', () =&gt; eq(an({ didIt: false, example: 'chuyên gia nhiều năm', verify: 'Em chưa làm gì cả thật sự' }), 'AN_OVERCLAIM,AN_OVERCLAIM'));

// ---- hàm 3: planProblems (today = 2026-12-12)
const hoc = { code: 'AZ-900', level: 'fundamentals', syllabusCheckedOn: '2026-12-02', examDate: '2027-01-15', hoursPerWeek: 3, why: 'Nền khái niệm để nói chung ngôn ngữ với đội' };
const pl = (...ex) =&gt; codes(mod.planProblems({ exams: ex.map((e) =&gt; ({ ...hoc, ...e })) }, '2026-12-12', rules));
test('plan: kế hoạch tốt sạch', () =&gt; eq(pl({}), ''));
test('plan: thiếu lý do', () =&gt; eq(pl({ why: 'để có' }), 'PL_NO_WHY'));
test('plan: đề cương kiểm đã cũ', () =&gt; eq(pl({ syllabusCheckedOn: '2026-09-01' }), 'PL_STALE'));
test('plan: chưa từng kiểm đề cương', () =&gt; eq(pl({ syllabusCheckedOn: undefined }), 'PL_STALE'));
test('plan: đúng 30 ngày chưa coi là cũ', () =&gt; eq(pl({ syllabusCheckedOn: '2026-11-12' }), ''));
test('plan: 31 ngày là cũ', () =&gt; eq(pl({ syllabusCheckedOn: '2026-11-11' }), 'PL_STALE'));
test('plan: thi sau ngày nghỉ', () =&gt; eq(pl({ examDate: '2027-02-20', retireOn: '2027-02-01' }), 'PL_AFTER_RETIRE'));
test('plan: thi đúng ngày nghỉ cũng hỏng', () =&gt; eq(pl({ examDate: '2027-02-01', retireOn: '2027-02-01' }), 'PL_AFTER_RETIRE'));
test('plan: thi trước ngày nghỉ thì ổn', () =&gt; eq(pl({ examDate: '2027-01-31', retireOn: '2027-02-01' }), ''));
test('plan: expert chưa kiểm tiên quyết', () =&gt; eq(pl({ level: 'expert', prereqChecked: false }), 'PL_PREREQ'));
test('plan: expert đã kiểm tiên quyết', () =&gt; eq(pl({ level: 'expert', prereqChecked: true }), ''));
test('plan: quá tải giờ học', () =&gt; eq(pl({ hoursPerWeek: 5 }, { code: 'AZ-104', hoursPerWeek: 4 }), 'PL_OVERLOAD'));
test('plan: quá tải chỉ báo MỘT lần dù có nhiều kỳ thi', () =&gt; eq(pl({ hoursPerWeek: 5 }, { code: 'AZ-104', hoursPerWeek: 4 }, { code: 'AZ-204', hoursPerWeek: 3 }), 'PL_OVERLOAD'));
test('plan: kỳ thi chưa đặt ngày không tính giờ', () =&gt; eq(pl({ hoursPerWeek: 5 }, { code: 'AZ-104', examDate: null, hoursPerWeek: 9 }), ''));

console.log(&#96;&#36;{ok}/&#36;{tong} phép thử đạt&#96;);
process.exit(ok === tong ? 0 : 1);</code></pre>
<p>Bốn tệp dữ liệu của bản nháp (trong thư mục <code>nhap/</code>). Đây là dữ liệu viết tay, có lỗi cố ý. Tệp thứ nhất liệt kê năm "lời nói" của CV, mỗi lời trỏ tới một tệp bằng chứng:</p>
<pre><code class="language-yaml"># Năm câu "lời nói" trong CV/README của bản nháp. Mỗi câu phải trỏ tới một tệp kiểm được.
- id: C1
  claim: Pipeline deploy lên Azure không lưu bí mật
  evidence: ho-so/azure-pipelines.yml
  mustContain: [azureSubscription]
  mustNotContain: [az login, clientSecret]
- id: C2
  claim: Repo không đẩy tệp trạng thái hay bí mật lên GitHub
  evidence: ho-so/.gitignore
  mustContain: [.env, "*.tfstate"]
- id: C3
  claim: Mọi tài nguyên lab gắn tag owner
  evidence: ho-so/bang-chung/rg-tags.txt
  mustContain: [owner]
- id: C4
  claim: Đã xoá sạch sau lab, kiểm bằng lệnh
  evidence: ho-so/bang-chung/da-xoa.txt
  mustContain: ["false"]
- id: C5
  claim: Ứng dụng dùng managed identity, không giữ khoá</code></pre>
<p>Tệp thứ hai là bốn câu trả lời theo khung bốn bước của bài 11.2, kèm cờ <code>didIt</code> (bạn đã tự làm chưa):</p>
<pre><code class="language-json">[
  {
    "id": "Q1",
    "define": "Là nhóm tài nguyên.",
    "example": "Em tạo rg-labflow-lab11 cho lab, gắn tag owner rồi xoá cả nhóm bằng một lệnh.",
    "tradeoff": "Không dùng nó để chia mạng hay vùng chạy; dev và prod nên ở hai nhóm riêng.",
    "verify": "Em kiểm bằng az group exists, in false sau khi xoá.",
    "didIt": true
  },
  {
    "id": "Q3",
    "define": "Service principal là danh tính của ứng dụng nhờ bí mật; managed identity do Azure giữ thông tin xác thực.",
    "example": "Em đã triển khai managed identity ở production cho khách hàng thật.",
    "tradeoff": "Managed identity chỉ dùng được với dịch vụ Azure hỗ trợ; ngoài Azure vẫn cần cách khác.",
    "verify": "Em đọc role assignment của app để xem nó có quyền gì.",
    "didIt": false
  },
  {
    "id": "Q5",
    "define": "Pipeline dùng service connection kiểu workload identity federation để đổi token ngắn hạn, không cất khoá dài hạn trong biến.",
    "example": "Trong lab 9 em tạo service connection, chạy pipeline hai stage, dùng AzureCLI@2 với azureSubscription, rồi mở lịch sử lượt chạy để kiểm không có bí mật nào hiện ra trong nhật ký và cũng không có biến nào chứa khoá, chỉ có tên connection được tham chiếu từ tệp YAML trong repository của em.",
    "tradeoff": "Bù lại phải cấu hình federated credential đúng issuer và subject; sai là pipeline không đăng nhập được, và quyền của connection vẫn cần giới hạn theo nhóm tài nguyên cho sát nhu cầu thực tế của từng môi trường triển khai khác nhau.",
    "verify": "Em đọc YAML tìm az login và biến mật khẩu, rồi xem trang service connection trong Azure DevOps để chắc nó là kiểu federation chứ không phải secret.",
    "didIt": true
  },
  {
    "id": "Q6",
    "define": "Cắt chi phí là tìm tài nguyên tính tiền mà không còn ai dùng rồi tắt hoặc thu nhỏ.",
    "example": "Em kiểm kê nhóm tài nguyên lab bằng tag, thấy một gói App Service quên tắt và xoá nó.",
    "tradeoff": "Thu nhỏ quá tay thì dịch vụ chậm; nên cắt trước ở môi trường dev.",
    "verify": "Em xem Cost analysis theo nhóm tài nguyên trước và sau, rồi so hai con số.",
    "didIt": true
  }
]</code></pre>
<p>Tệp thứ ba là kế hoạch chứng chỉ. Nhìn kỹ cách ngày được đặt trong ngoặc kép, và cách một lý do chứa dấu hai chấm sẽ phải xử lý thế nào (xem bẫy ngay dưới):</p>
<pre><code class="language-yaml"># Kế hoạch chứng chỉ — DỮ LIỆU MẪU của bản nháp. Ngày thật phải lấy từ trang Microsoft Learn lúc bạn làm.
exams:
  - code: AZ-900
    level: fundamentals
    syllabusCheckedOn: "2026-12-02"
    examDate: "2027-01-15"
    hoursPerWeek: 3
    why: Nền khái niệm để nói chung ngôn ngữ với đội dự án
  - code: AZ-104
    level: associate
    syllabusCheckedOn: "2026-09-01"
    examDate: "2027-03-01"
    hoursPerWeek: 4
    why: để có
  - code: AZ-400
    level: expert
    syllabusCheckedOn: "2026-12-02"
    examDate: "2027-02-20"
    retireOn: "2027-02-01"
    prereqChecked: false
    hoursPerWeek: 4
    why: Ghi lên CV cho nổi bật hơn các bạn cùng khoá</code></pre>
<p>Tệp thứ tư là các tệp bằng chứng trong <code>nhap/ho-so/</code>. Trước hết là pipeline nháp, cố ý có <code>az login</code> và một biến bí mật viết cứng (giá trị giả):</p>
<pre><code class="language-yaml">trigger:
  - main

pool:
  vmImage: ubuntu-24.04

variables:
  - name: clientSecret
    value: dien-sau

steps:
  - script: |
      az login --service-principal -u $(appId) -p $(clientSecret) --tenant $(tenantId)
      az deployment group create --resource-group rg-labflow-dev --template-file infra/main.bicep
    displayName: Deploy</code></pre>
<p>Rồi <code>nhap/ho-so/.gitignore</code> (chỉ một dòng, <code>.env</code>) và <code>nhap/ho-so/README.md</code>:</p>
<pre><code class="language-text">.env</code></pre>
<pre><code class="language-text"># labflow-azure

LabFlow trên Azure: pipeline, Bicep, Key Vault.</code></pre>
<p>Cuối cùng là <code>nhap/ho-so/bang-chung/rg-tags.txt</code>. Nhắc lại: đây là tệp viết tay mô phỏng hình dạng kết quả của <code>az group show</code> khi KHÔNG dùng <code>--query</code>, với mã subscription giả (toàn số lặp). Lưu ý dòng <code>id</code>:</p>
<pre><code class="language-json">{
  "id": "/subscriptions/11111111-2222-3333-4444-555555555555/resourceGroups/rg-labflow-lab11",
  "name": "rg-labflow-lab11",
  "tags": { "environment": "lab", "owner": "cuong" }
}</code></pre>
<p>Phần còn lại của bộ lab nằm ở mục "Tệp phụ" cuối phần Mốc dự án (script báo cáo, bộ kiểm thẻ, bản đã sửa) — bạn cần chúng nhưng chưa cần đọc chúng bây giờ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — YAML tự biến ngày thành đối tượng, và dấu hai chấm cắt đôi giá trị.</strong> Nếu bạn viết <code>syllabusCheckedOn: 2026-12-02</code> không có ngoặc kép, js-yaml đọc nó thành đối tượng ngày chứ không phải chuỗi; hàm <code>dayNumber</code> sẽ ra <code>NaN</code> và phép so ngày sai lặng lẽ (mọi phép so với <code>NaN</code> đều ra sai, nên một đề cương cũ có thể lọt qua). Còn <code>why: Không thi: mã nghỉ…</code> có chuỗi "hai chấm + khoảng trắng" bên trong, YAML hiểu là bắt đầu một khoá mới và báo lỗi thụt lề. Hai lần chạy thật dưới đây cho thấy cả hai. Cách tránh: đặt ngày và mọi câu có dấu hai chấm trong ngoặc kép.</p></div>
<div class="out">1) ngày KHÔNG đặt trong ngoặc kép: thành đối tượng Date
   Date.parse(&#96;&#36;{...}T00:00:00Z&#96;) = NaN
   đặt trong ngoặc kép        : string "2026-12-02"

2) dấu hai chấm + khoảng trắng trong giá trị không có ngoặc kép:
   lỗi : bad indentation of a mapping entry (dòng 1, cột 15)
   đặt trong ngoặc kép: {"why":"Không thi: mã nghỉ ngày 01/02/2027"}</div>

<h3>Gợi ý — từng tầng một, tự làm trước</h3>
<p>Tự làm trước. Kẹt hãy mở bậc 1, rồi bậc 2, rồi bậc 3.</p>
<ul>
<li><strong>Bậc 1 (hướng nghĩ):</strong> mỗi mã lỗi là một câu hỏi có/không về một chuỗi hay một con số. Hàm 1 hỏi về nội dung tệp bằng chứng. Hàm 2 hỏi về chữ trong bốn bước của MỘT câu trả lời. Hàm 3 hỏi về ngày tháng và con số trong MỘT kỳ thi, rồi một câu hỏi về tổng.</li>
<li><strong>Bậc 2 (cấu trúc):</strong> hàm 1: <code>readFile(c.evidence)</code> trả <code>null</code> thì báo thiếu tệp rồi <code>continue</code> (không báo thêm lỗi về nội dung của tệp không tồn tại); với mỗi chuỗi trong <code>c.mustContain ?? []</code> dùng <code>text.includes</code>. Hàm 2: gom bốn bước thành một chuỗi rồi đếm từ bằng <code>words</code>; chỉ xét <code>didIt === false</code> (không phải "falsy": thiếu cờ khác với <code>false</code>). Hàm 3: <code>dayNumber(today) - dayNumber(e.syllabusCheckedOn)</code>; kiểm "thiếu ngày" trước khi trừ.</li>
<li><strong>Bậc 3 (gần lời giải):</strong> <code>EV_GUID</code> dùng <code>new RegExp(rules.guidPattern).test(text)</code> — tạo RegExp MỘT lần ngoài vòng lặp. <code>AN_OVERCLAIM</code>: hạ chữ thường cả hai phía rồi <code>includes</code>. <code>PL_OVERLOAD</code> cộng dồn <code>hoursPerWeek</code> chỉ của kỳ thi có <code>examDate</code> (một kỳ thi chưa đặt ngày chưa chiếm giờ học), và báo MỘT lần sau vòng lặp, không báo trong vòng lặp. Lời giải đầy đủ ở cuối bài; cố đừng mở nó trước khi đã thử hai bậc trên.</li>
</ul>

<h3>Phần A — chạy thật để máy tự nói điều lab dựa vào</h3>
<p>Trước khi sửa gì, chạy bản khởi đầu. Hầu hết phép thử đỏ vì các hàm chưa biết bắt lỗi nào (hai khối dưới là một lần chạy thật, cắt bớt giữa chừng):</p>
<pre><code class="language-bash">node check-lab11.mjs ./lab11.mjs</code></pre>
<div class="out">✗ claim: tệp không tồn tại
    cần [EV_FILE_MISSING] nhưng được []
✗ claim: thiếu một mustContain
    cần [EV_MARKER_MISSING] nhưng được []
…
16/35 phép thử đạt</div>
<p>Khi ba hàm xanh, đủ 35 phép thử (đây là chạy với lời giải tham khảo <code>lab11.solution.mjs</code>; trên máy bạn là <code>lab11.mjs</code> của bạn):</p>
<pre><code class="language-bash">node check-lab11.mjs ./lab11.solution.mjs</code></pre>
<div class="out">35/35 phép thử đạt</div>
<p>Rồi báo cáo trên bản nháp. Hai tham số sau tên thư mục là "hôm nay" (để kết quả không đổi theo ngày bạn chạy) và tệp hàm:</p>
<pre><code class="language-bash">node report-lab11.mjs nhap 2026-12-12 ./lab11.solution.mjs</code></pre>
<div class="out">Hồ sơ: nhap  |  hôm nay (tham số): 2026-12-12
== lời nói → bằng chứng (cv-claims.yml): 7 phát hiện
  EV_MARKER_MISSING  C1         ho-so/azure-pipelines.yml thiếu "azureSubscription"
  EV_FORBIDDEN       C1         ho-so/azure-pipelines.yml có "az login"
  EV_FORBIDDEN       C1         ho-so/azure-pipelines.yml có "clientSecret"
  EV_MARKER_MISSING  C2         ho-so/.gitignore thiếu "*.tfstate"
  EV_GUID            C3         ho-so/bang-chung/rg-tags.txt chứa một mã dạng GUID (subscription/tenant?)
  EV_FILE_MISSING    C4         không có tệp ho-so/bang-chung/da-xoa.txt
  EV_NO_EVIDENCE     C5         lời nói không trỏ tới bằng chứng nào
== câu trả lời (tra-loi.json): 5 phát hiện
  AN_STEP_SHORT      Q1.define  bước "define" dưới 20 ký tự
  AN_OVERCLAIM       Q3         chưa làm mà nói "production"
  AN_OVERCLAIM       Q3         chưa làm mà nói "khách hàng thật"
  AN_NOT_HONEST      Q3         bước verify không nói thẳng "chưa làm"
  AN_TOO_LONG        Q5         147 từ, quá 120
== kế hoạch chứng chỉ (ke-hoach.yml): 5 phát hiện
  PL_NO_WHY          AZ-104     lý do thi dưới 20 ký tự
  PL_STALE           AZ-104     đề cương kiểm lần cuối 2026-09-01, quá 30 ngày
  PL_AFTER_RETIRE    AZ-400     thi 2027-02-20 không trước ngày nghỉ 2027-02-01
  PL_PREREQ          AZ-400     chưa kiểm điều kiện tiên quyết của chứng chỉ Expert
  PL_OVERLOAD        plan       11 giờ/tuần, quá 8
TỔNG: 17 phát hiện</div>
<p>Đọc kỹ báo cáo thay vì chỉ nhìn con số 17. Có ba chi tiết đáng nhìn. Một: pipeline nháp cho BA phát hiện (thiếu <code>azureSubscription</code>, có <code>az login</code>, có <code>clientSecret</code>) vì mỗi chuỗi là một phát hiện riêng; sửa một chỗ không làm hai chỗ kia biến mất. Hai: câu <code>Q3</code> mắc ba lỗi cùng lúc vì nó nói "production" và "khách hàng thật" khi <code>didIt</code> là <code>false</code> và không có chữ "chưa làm". Ba: <code>EV_GUID</code> trên <code>C3</code> bắt được một tệp "đúng ý" (có chữ <code>owner</code>) nhưng lộ mã subscription. Bản đã sửa cho 0:</p>
<pre><code class="language-bash">node report-lab11.mjs nhap-sua 2026-12-12 ./lab11.solution.mjs</code></pre>
<div class="out">Hồ sơ: nhap-sua  |  hôm nay (tham số): 2026-12-12
== lời nói → bằng chứng (cv-claims.yml): 0 phát hiện
== câu trả lời (tra-loi.json): 0 phát hiện
== kế hoạch chứng chỉ (ke-hoach.yml): 0 phát hiện
TỔNG: 0 phát hiện</div>
<h4>Hàm đọc tệp có bị đánh lừa bằng đường dẫn không?</h4>
<p>Tệp thẻ của người khác (hay của chính bạn, gõ nhầm) có thể ghi <code>evidence: ../../../../etc/hosts</code>. Nếu bộ kiểm đọc thẳng đường dẫn đó, nó đọc ra ngoài thư mục hồ sơ. Tệp <code>doc.mjs</code> (ở mục "Tệp phụ") chặn việc này: đường dẫn thoát ra ngoài gốc bị coi như "không có tệp". Đây là một lần chạy thật:</p>
<div class="out">ho-so/README.md              -&gt; 3 dòng
ho-so/khong-co.txt           -&gt; null (không đọc)
../moc11.example.yml         -&gt; null (không đọc)
../../../../../etc/hosts     -&gt; null (không đọc)</div>
<p>Hai dòng cuối đúng là hai đường dẫn "trèo ra ngoài": một trỏ vào tệp CÓ thật nhưng nằm ngoài gốc (<code>moc11.example.yml</code>), một trỏ vào tệp hệ thống. Cả hai trả <code>null</code>. Còn một lý do khác để chặn: người chấm chạy bộ kiểm trên tệp của hàng chục bạn; một thẻ nộp bài không nên khiến máy chấm đọc tệp của chính máy chấm.</p>
<h4>Lệnh az nào lab dựa vào, lấy từ chính CLI</h4>
<p>Đây là <code>--help</code> thật của Azure CLI 2.93.0 (không đăng nhập), trích những tham số Phần B dùng:</p>
<div class="out">== az version (trích)
  "azure-cli": "2.93.0",
== az group create: cờ chính
    --location -l                 [Required] : Location. Values from: &#96;az account list-locations&#96;.
    --name --resource-group -g -n [Required] : Name of the new resource group.
    --tags                                   : Space-separated tags: key[=value] [key[=value] ...].
== az group show: cờ chính
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
== az group exists: cờ chính
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
== az group delete: cờ chính
    --name --resource-group -g -n [Required] : Name of resource group. You can configure the default
    --no-wait                                : Do not wait for the long-running operation to finish.
    --yes -y                                 : Do not prompt for confirmation.</div>
<p>Hai ghi chú từ đầu ra trên: <code>az group delete</code> có <code>--yes</code> (bỏ hỏi xác nhận) và <code>--no-wait</code> (trả về ngay). Script của lab KHÔNG dùng <code>--no-wait</code> để lệnh chờ xoá xong rồi mới chụp bằng chứng <code>az group exists</code>; nhóm rỗng xoá rất nhanh. Cuối cùng, shellcheck chạy thật trên các script:</p>
<div class="out">shellcheck 0.11.0: không có cảnh báo</div>

<h3>Phần B — dựng, chụp bằng chứng, xoá trên tài khoản THẬT của bạn</h3>
<p>Điều kiện: bạn đã có tài khoản Azure, <code>az login</code> xong, và đã đặt ngân sách cùng cảnh báo theo bài <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">0.1</a>. Chưa có ngân sách thì chưa chạm vào Phần B. Mục tiêu nhỏ mà quan trọng: tạo ra HAI tệp bằng chứng thật (<code>rg-tags.txt</code> và <code>da-xoa.txt</code>) mà không để lộ mã subscription, để thay hai tệp nháp trong <code>nhap/</code>. Dây chuyền:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">dung</span><span class="lz-d">Tạo nhóm <code>rg-labflow-lab11</code> với tag <code>environment=lab</code> và <code>owner</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">chup</span><span class="lz-d">Ghi CHỈ phần <code>tags</code> vào <code>rg-tags.txt</code> (không ghi trường <code>id</code>).</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">xoa</span><span class="lz-d">Xoá cả nhóm (script từ chối nếu thiếu tag <code>environment=lab</code>), rồi ghi <code>az group exists</code> vào <code>da-xoa.txt</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">soát lại</span><span class="lz-d">Chạy báo cáo trên thư mục của bạn: <code>C3</code> và <code>C4</code> phải sạch.</span></div>
</div>
<p>Script chỉ chạm nhóm <code>rg-labflow-lab11</code>. Lệnh xoá từ chối chạy nếu nhóm không có tag <code>environment=lab</code> (cùng quy ước với các lab trước). Nhóm rỗng này là một vật chứa; khoản tiền (nếu có) đến từ tài nguyên bạn bỏ vào, và lab này không bỏ gì vào, vì mục đích là luyện chụp bằng chứng. Vẫn xoá ngay cuối buổi:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# lab-11.sh dung | chup | xoa — dựng, chụp bằng chứng, xoá nhóm tài nguyên của Lab 11.
# Chỉ chạm MỘT resource group tên rg-labflow-lab11 có tag environment=lab. Chạy trên tài khoản của BẠN.
set -euo pipefail

RG="rg-labflow-lab11"
LOCATION="southeastasia"
OWNER="&#36;{OWNER:?đặt OWNER=tên-bạn trước khi chạy}"
EVIDENCE="nhap-cua-ban/ho-so/bang-chung"

case "&#36;{1:-}" in
  dung)
    az group create --name "$RG" --location "$LOCATION" --tags environment=lab owner="$OWNER" -o none
    echo "Đã tạo $RG"
    ;;
  chup)
    mkdir -p "$EVIDENCE"
    # --query tags: chỉ lấy phần tags, KHÔNG lấy trường id (id chứa mã subscription của bạn)
    az group show --name "$RG" --query tags -o json &gt; "$EVIDENCE/rg-tags.txt"
    cat "$EVIDENCE/rg-tags.txt"
    ;;
  xoa)
    tag="$(az group show --name "$RG" --query "tags.environment" -o tsv 2&gt;/dev/null || true)"
    if [ "$tag" != "lab" ]; then
      echo "Từ chối xoá: $RG không tồn tại hoặc không có tag environment=lab" &gt;&amp;2
      exit 1
    fi
    az group delete --name "$RG" --yes
    mkdir -p "$EVIDENCE"
    az group exists --name "$RG" | tee "$EVIDENCE/da-xoa.txt"
    ;;
  *)
    echo "dùng: OWNER=ten ./lab-11.sh dung|chup|xoa" &gt;&amp;2
    exit 2
    ;;
esac</code></pre>
<p>Chép bộ lab vào thư mục <code>nhap-cua-ban/</code> (bản sao của <code>nhap/</code>) trước, để script ghi bằng chứng vào đúng chỗ. Bước 1 — dựng. Đặt tên bạn thay cho <code>ten-ban</code>:</p>
<pre><code class="language-bash">cp -r nhap nhap-cua-ban
chmod +x lab-11.sh
OWNER=ten-ban ./lab-11.sh dung</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> dòng "Đã tạo rg-labflow-lab11" và không có lỗi. Nếu <code>az</code> báo bạn chưa đăng nhập, chạy <code>az login</code> rồi lặp lại. Nếu nhóm tên này đã có sẵn ở cùng vùng, lệnh tạo thường chỉ cập nhật tag; nếu khác vùng, <code>az</code> báo lỗi — khi đó hãy xoá nhóm cũ hoặc đổi tên. <strong>Đạt khi:</strong> bạn chạy được <code>az group exists --name rg-labflow-lab11</code> và thấy <code>true</code>.</p></div>
<p>Bước 2 — chụp bằng chứng:</p>
<pre><code class="language-bash">OWNER=ten-ban ./lab-11.sh chup</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> một đối tượng JSON nhỏ chỉ có các tag bạn đặt (<code>environment</code> và <code>owner</code>), KHÔNG có dòng <code>id</code> và KHÔNG có chuỗi dạng mã GUID. Tệp <code>nhap-cua-ban/ho-so/bang-chung/rg-tags.txt</code> được ghi. <strong>Đạt khi:</strong> bạn mở tệp và không thấy <code>/subscriptions/</code>.</p></div>
<p>Bước 3 — xoá và chụp bằng chứng đã xoá:</p>
<pre><code class="language-bash">OWNER=ten-ban ./lab-11.sh xoa</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh xoá chạy tới khi xong (có thể mất một lúc), rồi in <code>false</code> ở dòng cuối và ghi cùng chữ đó vào <code>da-xoa.txt</code>. <strong>Đạt khi:</strong> tệp <code>da-xoa.txt</code> chứa đúng <code>false</code>, và cổng Azure không còn nhóm <code>rg-labflow-lab11</code>.</p></div>
<p>Bước 4 — soát lại bằng máy. Sửa <code>cv-claims.yml</code> trong <code>nhap-cua-ban/</code> cho khớp tên tệp bạn vừa tạo, rồi chạy báo cáo như Phần A trên thư mục <code>nhap-cua-ban</code>. Hai tệp <code>C3</code> và <code>C4</code> giờ phải không còn phát hiện (các lỗi ở <code>C1</code>, <code>C2</code>, <code>C5</code> bạn sửa bằng tay ở Mốc dự án).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chụp bằng chứng bằng <code>az group show</code> trần.</strong> Kết quả mặc định của lệnh này có trường <code>id</code> dạng <code>/subscriptions/&lt;mã&gt;/resourceGroups/&lt;tên&gt;</code>. Mã subscription không phải mật khẩu, nhưng nó là thông tin định danh của tài khoản bạn, và bạn sắp đặt tệp này vào một repo công khai (bài 11.3). Cách tránh: luôn lọc bằng <code>--query</code> chỉ lấy trường cần chứng minh, và để <code>EV_GUID</code> làm lưới đỡ cho lần bạn quên.</p></div>

<h3>Phần C — nói thử thành tiếng (20 phút, không cần máy)</h3>
<p>Phần mềm kiểm chuỗi không biết bạn nói có trôi chảy không. Mở <code>tra-loi.json</code> của bạn (đã sạch trên <code>answerProblems</code>), đặt đồng hồ, và nói to từng câu như thể ngồi trước phỏng vấn viên. Theo bài 11.2 mỗi câu kỹ thuật nên gói trong khoảng nửa phút; nếu bạn thấy mình nói quá lâu thì nghĩ lại bước nào dài. Ghi ba thứ vào thẻ ở Mốc 11: bạn đã nói mấy câu, câu nào yếu nhất, và việc nhỏ cụ thể bạn sẽ làm để sửa nó. Ví dụ "câu 3 yếu vì tôi chưa gán managed identity thật" dẫn tới việc làm lab 2.5, không phải "học thêm".</p>
<p>Đây không phải bài thi và không ai chấm giờ nói của bạn. Mục tiêu là phát hiện chỗ lời của bạn trơn trên giấy mà vấp ở miệng. Nếu có bạn học cùng, hoán đổi vai và đọc <code>didIt</code> của nhau: câu nào đánh dấu <code>false</code> mà người nghe thấy bạn nói như đã làm thì hỏi một câu "em đã làm ở đâu?". Cách kể câu chuyện STAR đã có ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Interview Prep 2.2</a>; ở đây chỉ luyện nội dung Azure.</p>

<h3>🛠 Mốc dự án 11 — nộp thẻ "hồ sơ phỏng vấn của tôi có bằng chứng, và tôi đã nói thử"</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài 0.8 (đề tài tự chọn làm theo đúng các yêu cầu chung; yêu cầu nào không hợp thì ghi trong README phần nào thay thế). Bảng dưới là gợi ý, không phải đáp án:</p>
<table>
<thead><tr><th>Đề tài</th><th>Bằng chứng nên có trong hồ sơ</th><th>Câu trả lời nên bám vào</th></tr></thead>
<tbody>
<tr><td>LabFlow (mẫu)</td><td>Pipeline đặt phòng lab deploy bằng service connection; tag <code>owner</code> trên nhóm tài nguyên</td><td>Q1 (nhóm tài nguyên của LabFlow), Q5 (pipeline không bí mật)</td></tr>
<tr><td>API thư viện</td><td>Tệp Bicep cho web app và storage ảnh bìa; <code>teardown</code> có chụp</td><td>Q1, Q6 (cắt chi phí: tắt gói quên tắt)</td></tr>
<tr><td>Cửa hàng nhỏ</td><td>Web app dùng managed identity đọc Key Vault; bằng chứng không lộ khoá</td><td>Q3 (service principal khác managed identity)</td></tr>
<tr><td>Nộp bài và chấm điểm</td><td>Pipeline hai stage có what-if rồi mới deploy; environment có duyệt</td><td>Q5, Q4 (deploy không downtime)</td></tr>
<tr><td>Đồ án SWP391 của nhóm</td><td>Một môi trường demo dựng bằng mã, xoá được; tag chủ sở hữu theo từng thành viên</td><td>Q1, Q6</td></tr>
<tr><td>Tự chọn</td><td>Ít nhất ba "lời nói" trong CV, mỗi lời một tệp kiểm được</td><td>Hai câu bạn đã tự làm, một câu bạn nói thẳng "chưa làm"</td></tr>
</tbody>
</table>
<p>Yêu cầu của mốc:</p>
<ol>
<li>Ba tệp <code>cv-claims.yml</code> (ít nhất ba lời, mỗi lời một tệp bằng chứng thật trong <code>ho-so/</code>), <code>tra-loi.json</code> (ít nhất ba câu theo bốn bước), <code>ke-hoach.yml</code> (kế hoạch của riêng bạn, có ngày bạn mở trang Microsoft). Cả ba qua ba hàm của bạn với 0 phát hiện.</li>
<li>Repo công khai trên GitHub (<code>repoUrl</code> dạng <code>https://github.com/&lt;tên&gt;/&lt;repo&gt;</code>) có tag <code>moc-11</code> trỏ vào commit hoàn thành mốc. Máy chỉ kiểm dạng chuỗi, không biết repo có thật và công khai hay không — bạn tự mở link trong cửa sổ ẩn danh để kiểm.</li>
<li>Thẻ <code>moc11.yml</code>: <code>topic</code>, <code>repoUrl</code>, <code>tag</code>, ba đường dẫn tệp, <code>certDecision</code> (mã thi, <code>thi</code> hoặc <code>chua-thi</code>, lý do ≥ 20 ký tự; quyết định phải khớp kế hoạch: "thi" thì có ngày, "chưa thi" thì không có), <code>teardown</code> (đã xoá, ngày), <code>mockInterview</code> (đã nói thử, số câu ≥ 3, câu yếu nhất phải là mã câu có thật, việc sẽ làm ≥ 20 ký tự).</li>
<li>Qua <code>node check-moc11.mjs moc11.yml ./lab11.mjs YYYY-MM-DD</code> (tham số cuối là ngày hôm nay) với dòng "✓ thẻ Mốc 11 đạt". Bỏ trống ngày thì script coi hôm nay là 2026-12-12 và không nhận ra đề cương của bạn đã kiểm từ lâu.</li>
<li>README 5–8 dòng: MỘT chỗ bộ kiểm KHÔNG nhìn thấy (gợi ý: nó kiểm chuỗi trong tệp chứ không hiểu nghĩa; nó không biết lời trong CV có thật hay không; nó không nghe bạn nói).</li>
<li>Một đoạn ngắn về cuongthai.com hoặc đề tài của bạn: khi nào một VPS + script vẫn đủ (xem mục bên dưới, viết bằng lời của bạn).</li>
</ol>
<p>Thẻ mẫu cho đề tài "Quản lý tủ khoá của câu lạc bộ" (đề tài mẫu, không phải đáp án của bạn; repo là tên giả; các tệp trỏ vào <code>nhap-sua/</code> của lab). Số, ngày trong đó là của ví dụ, bạn phải điền sự thật của bạn:</p>
<pre><code class="language-yaml"># Thẻ MẪU cho đề tài mẫu (không phải đáp án của bạn). Repo ở đây là tên giả; số, ngày là của ví dụ.
topic: Quản lý tủ khoá của câu lạc bộ
repoUrl: https://github.com/vi-du-khong-co-that/tu-khoa-azure
tag: moc-11
claimsFile: nhap-sua/cv-claims.yml
answersFile: nhap-sua/tra-loi.json
planFile: nhap-sua/ke-hoach.yml
certDecision:
  exam: AZ-900
  decision: thi
  reason: Cần nền khái niệm chung với đội dự án, và kỳ thi này ít tốn thời gian hơn cả
teardown:
  groupDeleted: true
  date: "2026-12-12"
mockInterview:
  done: true
  questionsAsked: 4
  weakest: Q3
  nextStep: Dựng một managed identity thật ở lab 2.5 rồi viết lại ví dụ của câu Q3</code></pre>
<p>Chạy bộ kiểm trên thẻ mẫu, rồi trên thẻ hỏng cố ý (<code>moc11.bad.yml</code>: trỏ vào <code>nhap/</code>, repo sai dạng, quyết định thi mà kế hoạch không có ngày, chưa dọn, chưa nói thử). Dưới đây là chạy thật; thẻ hỏng cho nhiều dòng nên cắt bớt giữa chừng:</p>
<pre><code class="language-bash">node check-moc11.mjs moc11.example.yml ./lab11.solution.mjs
node check-moc11.mjs moc11.bad.yml ./lab11.solution.mjs</code></pre>
<div class="out">✓ thẻ Mốc 11 đạt</div>
<div class="out">✗ thẻ Mốc 11 chưa đạt (27 chỗ):
  - topic: chưa điền đề tài
  - repoUrl: cần dạng https://github.com/&lt;tên&gt;/&lt;repo&gt;
  - tag: cần dạng moc-11
…
  - planFile: PL_OVERLOAD plan — 11 giờ/tuần, quá 8
  - certDecision.reason: ghi ≥ 20 ký tự vì sao
  - teardown.groupDeleted: chưa xoá nhóm tài nguyên của lab
  - teardown.date: cần ngày YYYY-MM-DD
  - mockInterview.done: chưa nói thử thành tiếng
  - mockInterview.questionsAsked: cần số nguyên ≥ 3
  - mockInterview.weakest: "Q9" không phải mã câu nào trong tra-loi.json
  - mockInterview.nextStep: ghi ≥ 20 ký tự việc sẽ làm để sửa câu yếu nhất</div>
<p>Thẻ mẫu qua vì nó trỏ vào bộ đã sửa; thẻ hỏng bị bắt ở từng chỗ, kể cả chỗ không nằm trong ba hàm (<code>tag</code>, <code>repoUrl</code>, <code>mockInterview.weakest</code>). Đây cũng là thứ nên có trong CI của repo thật: bộ kiểm chạy mỗi lần bạn sửa hồ sơ, giống bộ kiểm chạy mỗi lần ai đó đổi tệp hạ tầng ở lab 10.</p>
<h4>Tệp phụ: script báo cáo, đọc tệp an toàn, bộ kiểm thẻ</h4>
<p>Ba tệp bạn cần chép nhưng không cần học thuộc. Báo cáo (gọi ba hàm trên một thư mục hồ sơ):</p>
<pre><code class="language-javascript">// report-lab11.mjs &lt;thư-mục&gt; &lt;YYYY-MM-DD&gt; [tệp-hàm.mjs] — chạy ba hàm trên bộ hồ sơ trong &lt;thư-mục&gt; và in từng phát hiện.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { readInside } from './doc.mjs';

const dir = process.argv[2] ?? 'nhap';
const today = process.argv[3] ?? '2026-12-12';
const mod = await import(new URL(process.argv[4] ?? './lab11.mjs', &#96;file://&#36;{process.cwd()}/&#96;).href);
const rules = JSON.parse(readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
const readFile = readInside(dir);

const claims = yaml.load(readFile('cv-claims.yml'));
const answers = JSON.parse(readFile('tra-loi.json'));
const plan = yaml.load(readFile('ke-hoach.yml'));

let total = 0;
const show = (ten, list) =&gt; {
  console.log(&#96;== &#36;{ten}: &#36;{list.length} phát hiện&#96;);
  for (const f of list) console.log(&#96;  &#36;{f.code.padEnd(18)} &#36;{f.where.padEnd(10)} &#36;{f.msg}&#96;);
  total += list.length;
};
console.log(&#96;Hồ sơ: &#36;{dir}  |  hôm nay (tham số): &#36;{today}&#96;);
show('lời nói → bằng chứng (cv-claims.yml)', mod.claimProblems(claims, readFile, rules));
show('câu trả lời (tra-loi.json)', mod.answerProblems(answers, rules));
show('kế hoạch chứng chỉ (ke-hoach.yml)', mod.planProblems(plan, today, rules));
console.log(&#96;TỔNG: &#36;{total} phát hiện&#96;);
process.exit(total ? 1 : 0);</code></pre>
<p>Đọc tệp không cho thoát ra ngoài gốc:</p>
<pre><code class="language-javascript">// doc.mjs — đọc tệp bằng chứng nhưng KHÔNG cho thoát ra ngoài thư mục gốc (chặn đường dẫn kiểu ../../).
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

export function readInside(base) {
  const root = path.resolve(base);
  return (rel) =&gt; {
    const full = path.resolve(root, rel);
    if (full !== root &amp;&amp; !full.startsWith(root + path.sep)) return null; // ra ngoài gốc = coi như không có tệp
    return existsSync(full) ? readFileSync(full, 'utf8') : null;
  };
}</code></pre>
<p>Bộ kiểm thẻ Mốc 11. Để ý nó chạy lại chính ba hàm của bạn trên các tệp bạn nộp, rồi mới kiểm các trường riêng của thẻ:</p>
<pre><code class="language-javascript">// check-moc11.mjs &lt;thẻ.yml&gt; [tệp-hàm.mjs] [YYYY-MM-DD] — kiểm thẻ Mốc 11 và chạy lại ba hàm trên các tệp bạn nộp.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { readInside } from './doc.mjs';

const the = process.argv[2] ?? 'moc11.yml';
const mod = await import(new URL(process.argv[3] ?? './lab11.mjs', &#96;file://&#36;{process.cwd()}/&#96;).href);
const today = process.argv[4] ?? '2026-12-12';
const c = yaml.load(readFileSync(the, 'utf8')) ?? {};
const base = path.dirname(the);
const rules = JSON.parse(readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
const e = [];
const need = (ok, msg) =&gt; { if (!ok) e.push(msg); };
const str = (x, n = 1) =&gt; typeof x === 'string' &amp;&amp; x.trim().length &gt;= n;
const rootDoc = readInside(base);
const load = (k, parse) =&gt; {
  const text = rootDoc(c[k] ?? '');
  if (text === null) { need(false, &#96;&#36;{k}: không đọc được tệp "&#36;{c[k] ?? ''}"&#96;); return null; }
  return parse(text);
};
const show = (ten, ds) =&gt; { for (const f of ds) e.push(&#96;&#36;{ten}: &#36;{f.code} &#36;{f.where} — &#36;{f.msg}&#96;); };

need(str(c.topic, 3), 'topic: chưa điền đề tài');
need(/^https:&#92;/&#92;/github&#92;.com&#92;/[A-Za-z0-9_.-]+&#92;/[A-Za-z0-9_.-]+$/.test(String(c.repoUrl ?? '')), 'repoUrl: cần dạng https://github.com/&lt;tên&gt;/&lt;repo&gt;');
need(/^moc-&#92;d+$/.test(String(c.tag ?? '')), 'tag: cần dạng moc-11');

// 1. ba tệp qua ba hàm
const claims = load('claimsFile', (t) =&gt; yaml.load(t));
const answers = load('answersFile', (t) =&gt; JSON.parse(t));
const plan = load('planFile', (t) =&gt; yaml.load(t));
const evidenceDoc = readInside(path.dirname(path.join(base, c.claimsFile ?? '')));
if (claims) show('claimsFile', mod.claimProblems(claims, evidenceDoc, rules));
if (answers) show('answersFile', mod.answerProblems(answers, rules));
if (plan) show('planFile', mod.planProblems(plan, today, rules));

// 2. quyết định chứng chỉ phải khớp kế hoạch
const d = c.certDecision ?? {};
need(['thi', 'chua-thi'].includes(d.decision), 'certDecision.decision: phải là thi hoặc chua-thi');
need(str(d.reason, 20), 'certDecision.reason: ghi ≥ 20 ký tự vì sao');
const ex = plan?.exams?.find((x) =&gt; x.code === d.exam);
need(!plan || ex, &#96;certDecision.exam: "&#36;{d.exam}" không có trong kế hoạch&#96;);
if (ex &amp;&amp; d.decision === 'thi') need(!!ex.examDate, &#96;certDecision: quyết định "thi" &#36;{d.exam} mà kế hoạch chưa có examDate&#96;);
if (ex &amp;&amp; d.decision === 'chua-thi') need(!ex.examDate, &#96;certDecision: quyết định "chua-thi" &#36;{d.exam} mà kế hoạch lại có examDate&#96;);

// 3. dọn dẹp và buổi nói thử
need(c.teardown?.groupDeleted === true, 'teardown.groupDeleted: chưa xoá nhóm tài nguyên của lab');
need(/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(String(c.teardown?.date ?? '')), 'teardown.date: cần ngày YYYY-MM-DD');
const m = c.mockInterview ?? {};
need(m.done === true, 'mockInterview.done: chưa nói thử thành tiếng');
need(Number.isInteger(m.questionsAsked) &amp;&amp; m.questionsAsked &gt;= 3, 'mockInterview.questionsAsked: cần số nguyên ≥ 3');
need(!answers || answers.some((a) =&gt; a.id === m.weakest), &#96;mockInterview.weakest: "&#36;{m.weakest}" không phải mã câu nào trong tra-loi.json&#96;);
need(str(m.nextStep, 20), 'mockInterview.nextStep: ghi ≥ 20 ký tự việc sẽ làm để sửa câu yếu nhất');

if (e.length) { console.log(&#96;✗ thẻ Mốc 11 chưa đạt (&#36;{e.length} chỗ):&#96;); for (const x of e) console.log('  - ' + x); process.exit(1); }
console.log('✓ thẻ Mốc 11 đạt');</code></pre>
<p>Cuối cùng là thẻ hỏng cố ý, để bạn so với output ở trên:</p>
<pre><code class="language-yaml">topic: ""
repoUrl: github.com/ban/labflow
tag: v1
claimsFile: nhap/cv-claims.yml
answersFile: nhap/tra-loi.json
planFile: nhap/ke-hoach.yml
certDecision:
  exam: AZ-104
  decision: thi
  reason: để có
teardown:
  groupDeleted: false
mockInterview:
  done: false
  questionsAsked: 1
  weakest: Q9
  nextStep: sửa</code></pre>

<h3>Dọn dẹp và đóng Mốc 11</h3>
<p>Cuối buổi, chạy ngay (nếu bạn chưa chạy ở Phần B):</p>
<pre><code class="language-bash">OWNER=ten-ban ./lab-11.sh xoa</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> nếu nhóm đã xoá từ trước, script từ chối với dòng "Từ chối xoá: rg-labflow-lab11 không tồn tại hoặc không có tag environment=lab" — đó là hành vi đúng, không phải lỗi. Nếu nhóm còn, bạn thấy <code>false</code> ở dòng cuối. <strong>Đạt khi:</strong> cổng Cost Management không còn tài nguyên tính tiền của lab, và bạn điền <code>teardown</code> bằng sự thật.</p></div>

<h3>Bảng chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách kiểm</th></tr></thead>
<tbody>
<tr><td><code>claimProblems</code> đạt toàn bộ phép thử của nó</td><td>2</td><td>mục claim của <code>check-lab11.mjs</code> xanh</td></tr>
<tr><td><code>answerProblems</code></td><td>1,5</td><td>mục answer xanh</td></tr>
<tr><td><code>planProblems</code></td><td>1,5</td><td>mục plan xanh; tổng 35/35; 17 phát hiện trên <code>nhap/</code>, 0 trên <code>nhap-sua/</code></td></tr>
<tr><td>Phần B: hai tệp bằng chứng thật, không có mã subscription</td><td>1</td><td><code>rg-tags.txt</code> không có <code>/subscriptions/</code>; <code>da-xoa.txt</code> là <code>false</code></td></tr>
<tr><td>Phần C: nói thử, ghi câu yếu nhất và việc sửa cụ thể</td><td>1</td><td>người chấm hỏi lại: "em sửa bằng việc gì, bao giờ?"</td></tr>
<tr><td>Mốc 11: thẻ qua bộ kiểm, trung thực với thực tế</td><td>1,5</td><td><code>check-moc11.mjs</code> sạch trên tệp của bạn; repo mở được ở cửa sổ ẩn danh</td></tr>
<tr><td>README nêu một chỗ bộ kiểm không thấy; dọn sạch tài nguyên</td><td>1,5</td><td>README có đoạn nói rõ; <code>az group exists</code> in <code>false</code></td></tr>
</tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm luật <code>EV_STALE_EVIDENCE</code>: tệp bằng chứng phải có ngày chỉnh sửa gần hơn ngày bạn nộp hồ sơ (gợi ý: <code>fs.statSync(...).mtime</code>); viết phép thử đỏ trước. Nghĩ xem luật này bắt được gian lận nào và bị qua mặt thế nào (<code>touch</code>).</li>
<li>Viết <code>azure-pipelines.yml</code> cho chính repo hồ sơ của bạn: mỗi lần có PR sửa <code>ho-so/</code>, chạy <code>node check-moc11.mjs moc11.yml ./lab11.mjs "$(date +%F)"</code>. Cú pháp <code>trigger</code> xem bài 9.2; ràng buộc "build phải xanh mới merge" xem bài 8.2.</li>
<li>Thay danh sách <code>overclaim</code> bằng danh sách của bạn sau khi đọc 5–10 tin tuyển dụng thật (cách làm ở Interview Prep 0.2): từ nào người ta hay khoe quá, và từ nào chính đáng khi bạn đã làm?</li>
<li>Thêm luật kiểm <code>mustContain</code> bằng biểu thức chính quy thay vì chuỗi (<code>azureSubscription:&#92;s*&#92;S+</code>): trả lời xem luật mới bắt được thêm gì và có thêm báo nhầm nào không.</li>
</ul>

<h3>Với cuongthai.com (một VPS + Compose + script) thì việc này đang làm thế nào, và khi nào mới đáng dùng?</h3>
<p>cuongthai.com không có CV, không có kỳ thi, nhưng nó có đúng vấn đề của lab này ở dạng khác: <em>lời nói và bằng chứng</em>. "Deploy xong" là lời nói; bằng chứng là cửa kiểm sau deploy (smoke-test gọi các route GET cốt lõi, route nào trả 404 thì coi deploy hỏng). Ngày 18/08/2026 một lần dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) vẫn cho build xanh, đẩy xanh, tráo xanh, rồi API chết 502 khoảng bảy phút. Bài học của chính bạn: <em>build xanh không có nghĩa là ảnh chạy được</em>, nên thêm chốt kiểm trước khi đẩy.</p>
<p>Cùng bài học áp vào lab: <code>claimProblems</code> thấy chữ <code>azureSubscription</code> trong tệp chưa có nghĩa pipeline thật sự không giữ bí mật; nó chỉ chặn những lỗi dễ nhất. Việc kiểm "chạy được thật" vẫn nằm ở chỗ khác (chạy pipeline, mở nhật ký). Với một web cá nhân như cuongthai.com, bộ kiểm hồ sơ kiểu này quá tay; một VPS + script <code>deploy-nha.sh</code> + smoke-test là đủ. Nó đáng dùng khi hồ sơ được người LẠ đọc (nộp đơn thực tập), hoặc khi nhiều người cùng sửa tệp bằng chứng và cần máy canh.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Bằng chứng nằm trong hệ thống, không nằm trong lời nói:</strong> thay đổi hạ tầng đi qua pull request (PR, đề nghị gộp mã); chính sách nhánh (branch policy) bắt build validation (build chạy thử trước khi gộp) và người duyệt bắt buộc. Người kiểm toán mở lịch sử PR, không hỏi "anh có làm không".</li>
<li><strong>Truy vết:</strong> khách hàng của công ty outsourcing hay yêu cầu mỗi commit và PR gắn với một work item trong Azure Boards, để trả lời "ai đổi gì, vì việc nào".</li>
<li><strong>Quyền:</strong> intern thường được cấp quyền Reader hoặc Contributor ở MỘT resource group của tenant khách hàng, không phải cả subscription. Bằng chứng của bạn phải chụp được trong phạm vi đó; hỏi anh/chị lead trước khi chạy lệnh ngoài nhóm được giao.</li>
<li><strong>Kiểm chuỗi trong CI cho tệp cấu hình:</strong> đội thường chạy công cụ quét bí mật (như gitleaks) và luật kiểm YAML trong pipeline, giống ba hàm của lab này nhưng do đội viết, review như mã. Luật có chủ, có phép thử đỏ, có người sửa khi báo nhầm.</li>
<li><strong>Tag và ngân sách:</strong> mọi tài nguyên có tag chủ sở hữu, môi trường, chi phí; ngân sách cảnh báo theo subscription. Việc bạn chụp tag trong Phần B chính là thói quen đó ở quy mô một nhóm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Bốn câu theo cấp độ. Câu hỏi dưới đây là nhận định chung về dạng câu hay gặp, không phải thống kê.</p>
<p><strong>1. (Intern/fresher) "Em nói đã làm lab Azure — chứng minh bằng cách nào?"</strong> Mẫu: "Dạ, em có repo công khai; tệp <code>azure-pipelines.yml</code> dùng <code>azureSubscription</code>, README ghi cách dựng lại và cách xoá; em còn giữ tệp bằng chứng lúc xoá, ở đó <code>az group exists</code> in false. Phần em chưa làm là managed identity thật, em nói rõ trong câu trả lời." Đào sâu: "Làm sao anh biết em không chép repo của người khác?" — lịch sử commit theo ngày, em giải thích được từng lựa chọn, và chạy lại được lệnh. Lỗi hay gặp: đọc tên công nghệ thay vì chỉ một tệp; hoặc nói quá ("production") khi mới làm lab.</p>
<p><strong>2. (Fresher → 1–2 năm) "Làm sao chặn bí mật viết cứng lọt vào pipeline YAML?"</strong> Mẫu: "Nhiều lớp: dùng service connection kiểu workload identity federation nên không có khoá dài hạn để viết cứng; luật kiểm YAML trong PR tìm <code>az login</code> và biến trông giống mật khẩu; quét bí mật như gitleaks; và bật secret scanning của GitHub nếu repo ở đó." Đào sâu: "Luật tìm chuỗi có bị qua mặt không?" — có: mật khẩu bị tách đôi chuỗi, mã hoá base64, hoặc đưa vào biến nhóm (variable group) ngoài YAML; vì thế luật chỉ là lớp nhanh, không phải lớp duy nhất. Lỗi hay gặp: tin rằng một luật là đủ.</p>
<p><strong>3. (1–2 năm) "Em quyết định thế nào có thi AZ-104 không?"</strong> Mẫu: "Em mở trang chứng chỉ để đọc đề cương và ngày hiệu lực, ghi ngày đã đọc; so với việc dự án của em dùng gì; tính giờ học mỗi tuần so với kỳ học và đồ án; rồi quyết định và ghi lý do. Nếu chưa chắc thì làm lab trước, thi sau." Đào sâu: "Nếu đề cương đổi giữa lúc em ôn?" — đọc lại trang, khoanh phần đổi, không ôn dựa trên bản ghi nhớ cũ. Lỗi hay gặp: nói con số lệ phí hoặc điểm đậu theo trí nhớ.</p>
<p><strong>4. (3+ năm) "Thiết kế cho tôi một quy trình để mọi thay đổi hạ tầng của đội đều có bằng chứng kiểm toán."</strong> Mẫu: "Mọi thay đổi qua PR có what-if, người duyệt bắt buộc, deploy bằng pipeline trong deployment job có environment và duyệt; danh tính của pipeline là workload identity với quyền hẹp theo nhóm tài nguyên; work item gắn commit; log hoạt động được giữ theo chính sách. Em tách việc 'đề xuất' và 'duyệt' ra hai người." Đào sâu: "Ai kiểm cái kiểm?" — luật kiểm cũng nằm trong repo, đổi nó cũng phải qua PR; quyền sửa pipeline hẹp hơn quyền sửa ứng dụng. Lỗi hay gặp: chỉ nói công cụ, quên người và quyền.</p>

<h3>Góc kẻ xấu: bộ kiểm cũng là bề mặt tấn công, và nó chỉ thấy cái được đưa cho nó</h3>
<ul>
<li><strong>Đường dẫn trong thẻ.</strong> Một thẻ do người khác nộp có thể chứa <code>evidence: ../../../etc/hosts</code>. Bộ kiểm đọc tệp mà không chặn đường dẫn sẽ đọc tệp của máy chấm. Phòng: <code>readInside</code> như ở Phần A. Quy tắc chung: mọi đường dẫn lấy từ dữ liệu của người khác là đầu vào không tin cậy.</li>
<li><strong>Qua mặt bằng chuỗi.</strong> <code>mustContain: [azureSubscription]</code> thoả mãn bởi một dòng chú thích <code>#azureSubscription</code>. Máy không hiểu nghĩa. Phòng: người đọc PR vẫn là lớp cuối; luật chặt hơn (đọc YAML bằng js-yaml rồi kiểm đúng khoá) khi cần.</li>
<li><strong>Bằng chứng lộ định danh.</strong> Một tệp "chứng minh" dán nguyên output <code>az</code> có thể chứa mã subscription hay tenant. Phòng: <code>--query</code> chỉ lấy trường cần; <code>EV_GUID</code> làm lưới đỡ; coi tenant lab cũng là tenant thật, bật xác thực nhiều bước (MFA) cho tài khoản quản trị của nó. Sự cố Midnight Blizzard (tháng 01/2024), có nguồn ở bài <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">2.4</a>, nhắc rằng một tenant thử nghiệm bị bỏ quên, không bật MFA, là chuyện thật: kẻ tấn công vào một tài khoản thuộc tenant thử nghiệm cũ. (Storm-0558, tháng 07/2023, là chuyện khác: khoá ký của tài khoản Microsoft cá nhân bị lộ, không liên quan tài khoản thử nghiệm.) Bài 2.4 kể từng chi tiết đúng theo trang nguồn, bài này không kể lại.</li>
<li><strong>Nói quá trong phỏng vấn.</strong> Người phỏng vấn thường hỏi một câu "vì sao" sau câu trả lời. Khoe "production" khi mới làm lab thường vỡ ngay ở câu đó, và mất cả những điều bạn nói đúng.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Ba hàm đầy đủ. Hàm 1 thoát sớm khi thiếu tệp để khỏi báo lỗi nội dung của một tệp không tồn tại. Hàm 2 chỉ xét <code>didIt === false</code> chặt, không xét "falsy". Hàm 3 cộng giờ trong vòng lặp nhưng báo quá tải MỘT lần sau vòng lặp. Mỗi quyết định đó có một phép thử đỏ ở <code>check-lab11.mjs</code> bảo vệ; thử bỏ nó đi và xem phép nào đỏ:</p>
<pre><code class="language-javascript">// lab11.solution.mjs — lời giải tham khảo. Mở SAU khi bạn đã tự thử.

const words = (s) =&gt; String(s ?? '').trim().split(/&#92;s+/).filter(Boolean).length;
const dayNumber = (iso) =&gt; Date.parse(&#96;&#36;{iso}T00:00:00Z&#96;) / 86400000;

export function claimProblems(claims, readFile, rules) {
  const out = [];
  const guid = new RegExp(rules.guidPattern);
  for (const c of claims) {
    if (!c.evidence) {
      out.push({ code: 'EV_NO_EVIDENCE', where: c.id, msg: 'lời nói không trỏ tới bằng chứng nào' });
      continue;
    }
    const text = readFile(c.evidence);
    if (text === null) {
      out.push({ code: 'EV_FILE_MISSING', where: c.id, msg: &#96;không có tệp &#36;{c.evidence}&#96; });
      continue;
    }
    for (const m of c.mustContain ?? []) {
      if (!text.includes(m)) out.push({ code: 'EV_MARKER_MISSING', where: c.id, msg: &#96;&#36;{c.evidence} thiếu "&#36;{m}"&#96; });
    }
    for (const m of c.mustNotContain ?? []) {
      if (text.includes(m)) out.push({ code: 'EV_FORBIDDEN', where: c.id, msg: &#96;&#36;{c.evidence} có "&#36;{m}"&#96; });
    }
    if (guid.test(text)) out.push({ code: 'EV_GUID', where: c.id, msg: &#96;&#36;{c.evidence} chứa một mã dạng GUID (subscription/tenant?)&#96; });
  }
  return out;
}

export function answerProblems(answers, rules) {
  const out = [];
  for (const a of answers) {
    const steps = ['define', 'example', 'tradeoff', 'verify'];
    for (const step of steps) {
      if (String(a[step] ?? '').trim().length &lt; rules.minStepChars) {
        out.push({ code: 'AN_STEP_SHORT', where: &#96;&#36;{a.id}.&#36;{step}&#96;, msg: &#96;bước "&#36;{step}" dưới &#36;{rules.minStepChars} ký tự&#96; });
      }
    }
    const all = steps.map((s) =&gt; a[s] ?? '').join(' ');
    if (words(all) &gt; rules.maxWords) {
      out.push({ code: 'AN_TOO_LONG', where: a.id, msg: &#96;&#36;{words(all)} từ, quá &#36;{rules.maxWords}&#96; });
    }
    if (a.didIt === false) {
      const low = all.toLowerCase();
      for (const w of rules.overclaim) {
        if (low.includes(w.toLowerCase())) out.push({ code: 'AN_OVERCLAIM', where: a.id, msg: &#96;chưa làm mà nói "&#36;{w}"&#96; });
      }
      if (!String(a.verify ?? '').toLowerCase().includes(rules.honestMarker.toLowerCase())) {
        out.push({ code: 'AN_NOT_HONEST', where: a.id, msg: &#96;bước verify không nói thẳng "&#36;{rules.honestMarker}"&#96; });
      }
    }
  }
  return out;
}

export function planProblems(plan, today, rules) {
  const out = [];
  let hours = 0;
  for (const e of plan.exams) {
    if (String(e.why ?? '').trim().length &lt; rules.minStepChars) {
      out.push({ code: 'PL_NO_WHY', where: e.code, msg: 'lý do thi dưới ' + rules.minStepChars + ' ký tự' });
    }
    if (!e.syllabusCheckedOn || dayNumber(today) - dayNumber(e.syllabusCheckedOn) &gt; rules.maxAgeDays) {
      out.push({ code: 'PL_STALE', where: e.code, msg: &#96;đề cương kiểm lần cuối &#36;{e.syllabusCheckedOn ?? '(chưa)'}, quá &#36;{rules.maxAgeDays} ngày&#96; });
    }
    if (e.examDate &amp;&amp; e.retireOn &amp;&amp; dayNumber(e.examDate) &gt;= dayNumber(e.retireOn)) {
      out.push({ code: 'PL_AFTER_RETIRE', where: e.code, msg: &#96;thi &#36;{e.examDate} không trước ngày nghỉ &#36;{e.retireOn}&#96; });
    }
    if (e.level === 'expert' &amp;&amp; e.prereqChecked !== true) {
      out.push({ code: 'PL_PREREQ', where: e.code, msg: 'chưa kiểm điều kiện tiên quyết của chứng chỉ Expert' });
    }
    if (e.examDate) hours += e.hoursPerWeek ?? 0;
  }
  if (hours &gt; rules.maxHoursPerWeek) {
    out.push({ code: 'PL_OVERLOAD', where: 'plan', msg: &#96;&#36;{hours} giờ/tuần, quá &#36;{rules.maxHoursPerWeek}&#96; });
  }
  return out;
}</code></pre>
<p>Và bản đã sửa của bộ hồ sơ (đọc để thấy mỗi lỗi sửa bằng cái gì). Pipeline đã sửa có hai stage: <code>WhatIf</code> rồi <code>Deploy</code> chạy trong deployment job có <code>environment</code> (chỗ gắn bước duyệt), đăng nhập bằng <code>azureSubscription</code>:</p>
<pre><code class="language-yaml">trigger:
  - main

pool:
  vmImage: ubuntu-24.04

stages:
  - stage: WhatIf
    jobs:
      - job: Preview
        steps:
          - task: AzureCLI@2
            displayName: what-if
            inputs:
              azureSubscription: sc-labflow-lab
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: az deployment group what-if --resource-group rg-labflow-dev --template-file infra/main.bicep
  - stage: Deploy
    dependsOn: WhatIf
    jobs:
      - deployment: Apply
        environment: labflow-dev
        strategy:
          runOnce:
            deploy:
              steps:
                - checkout: self
                - task: AzureCLI@2
                  displayName: deploy
                  inputs:
                    azureSubscription: sc-labflow-lab
                    scriptType: bash
                    scriptLocation: inlineScript
                    inlineScript: az deployment group create --resource-group rg-labflow-dev --template-file infra/main.bicep</code></pre>
<p>Kế hoạch đã sửa. Hai chứng chỉ không còn ngày thi vì lý do được nói ra; AZ-400 không thi, và lý do không phải "không muốn" mà là mã thi nghỉ (dữ liệu mẫu theo bài 11.1):</p>
<pre><code class="language-yaml"># Kế hoạch chứng chỉ — DỮ LIỆU MẪU đã sửa. Ngày thật phải lấy từ trang Microsoft Learn lúc bạn làm.
exams:
  - code: AZ-900
    level: fundamentals
    syllabusCheckedOn: "2026-12-02"
    examDate: "2027-01-15"
    hoursPerWeek: 3
    why: Nền khái niệm để nói chung ngôn ngữ với đội dự án
  - code: AZ-104
    level: associate
    syllabusCheckedOn: "2026-12-02"
    examDate: null
    hoursPerWeek: 4
    why: Chưa đặt ngày thi; chờ xong OJT rồi quyết dựa trên việc dự án có dùng Azure không
  - code: AZ-400
    level: expert
    syllabusCheckedOn: "2026-12-02"
    examDate: null
    retireOn: "2027-02-01"
    prereqChecked: true
    hoursPerWeek: 4
    why: "Không thi: mã nghỉ ngày 01/02/2027; học nội dung vì tay nghề chứ không vì mã thi"</code></pre>
<p>Và câu <code>Q3</code> đã sửa: không còn khoe, nói thẳng điều chưa làm và việc sẽ làm. Đây là câu trả lời "yếu về kinh nghiệm nhưng mạnh về trung thực", thứ phỏng vấn viên intern thường chấp nhận hơn một câu khoe vỡ ở câu hỏi tiếp theo (nhận định chung, không phải thống kê):</p>
<pre><code class="language-json">{
  "id": "Q3",
  "example": "Em mới đọc tài liệu và xem mô phỏng ở khoá học, chưa gán managed identity cho app nào.",
  "verify": "Em chưa làm trên Azure thật; em sẽ đọc role assignment của app để xem nó có quyền gì.",
  "didIt": false
}</code></pre>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu phỏng vấn viên hỏi đúng cái bạn đánh dấu <code>didIt: false</code>?</strong> Nói đúng như tệp: "em chưa làm, nhưng em hiểu nó thế này, và em sẽ kiểm bằng cách này". Ba phần: sự thật, hiểu biết, kế hoạch kiểm.</li>
<li><strong>Nếu đề cương AZ-900 đổi sau khi bạn đã đặt ngày thi?</strong> <code>PL_STALE</code> báo ngay khi ngày kiểm quá cũ. Đọc lại trang, đổi <code>syllabusCheckedOn</code> chỉ sau khi đã đọc thật (đổi ngày mà không đọc là tự lừa bộ kiểm).</li>
<li><strong>Nếu bạn quên xoá nhóm và cảnh báo ngân sách đến muộn?</strong> Cảnh báo có độ trễ (bài 0.1 và 1.4 đã nói); vì thế Phần B dựng ít, xoá ngay trong buổi, và kiểm bằng <code>az group exists</code> thay vì tin trí nhớ.</li>
<li><strong>Nếu <code>EV_GUID</code> báo nhầm trên một tệp chứa GUID hợp lệ (mã role dựng sẵn)?</strong> Đó là báo nhầm có thật (gitleaks cũng báo nhầm trong bài 11.3). Cách xử lý đúng: thêm trường <code>allowGuid</code> vào luật và viết phép thử đỏ cho nó, không tắt cả luật.</li>
<li><strong>Nếu bạn dựng bộ kiểm cho cả đội?</strong> Đặt ngưỡng trong <code>rules.json</code> dưới sự quản lý của repo, đổi ngưỡng qua PR; bộ kiểm không có chủ thì sẽ bị tắt sau lần báo nhầm đầu tiên.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>rules.json</code>, <code>lab11.mjs</code>, <code>check-lab11.mjs</code> vào <code>lab11/</code>, chạy <code>node check-lab11.mjs ./lab11.mjs</code> và đối chiếu số phép đạt với output Phần A.</li>
<li>Chỉ viết hàm <code>EV_FILE_MISSING</code> trong <code>claimProblems</code>. Trước khi chạy, <em>đoán</em>: bao nhiêu phép thử đỏ sẽ xanh thêm? Chạy và so với dự đoán.</li>
<li>Viết tiếp <code>EV_MARKER_MISSING</code>, rồi cố ý bỏ <code>continue</code> sau <code>EV_FILE_MISSING</code> và xem phép thử nào đỏ; trả lại như cũ.</li>
<li>Viết 2–3 câu tiếng Việt: lời nào trong CV của bạn hiện chưa có tệp bằng chứng, và bạn sẽ làm tệp nào trước.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2: số phép đạt tăng từ 16 lên 18 (hai phép "claim: tệp không tồn tại" và "claim: tệp thiếu thì không báo thêm lỗi khác" đổi sang xanh); bước 3: phép "claim: tệp thiếu thì không báo thêm lỗi khác" đổi từ xanh sang đỏ khi bỏ <code>continue</code>, và bạn nói được vì sao (hàm đọc <code>text</code> của một tệp không có).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Evidence (bằng chứng)</span><span class="v">Thứ người khác kiểm được mà không cần tin lời bạn: tệp, lệnh, lịch sử commit.</span></div>
  <div class="kv"><span class="k">Claim (lời nói / khẳng định)</span><span class="v">Một câu trong CV hay README, như "pipeline không lưu bí mật"; chưa có bằng chứng thì chỉ là lời.</span></div>
  <div class="kv"><span class="k">Overclaim (nói quá)</span><span class="v">Nói như đã làm trong khi mới đọc hay mới xem; thường vỡ ở câu hỏi "vì sao" kế tiếp.</span></div>
  <div class="kv"><span class="k">GUID (mã định danh toàn cục)</span><span class="v">Chuỗi dạng tám-bốn-bốn-bốn-mười hai ký tự thập lục phân, như mã subscription hay tenant.</span></div>
  <div class="kv"><span class="k">Syllabus / study guide (đề cương)</span><span class="v">Bản liệt kê mảng kiến thức của một kỳ thi; đổi theo thời gian, nên phải ghi ngày bạn đọc.</span></div>
  <div class="kv"><span class="k">Retire (nghỉ, ngừng thi)</span><span class="v">Ngày một mã thi không còn được thi nữa, ghi trên trang chứng chỉ của Microsoft.</span></div>
  <div class="kv"><span class="k">Teardown (dỡ bỏ)</span><span class="v">Xoá toàn bộ tài nguyên lab, ở đây bằng một lệnh xoá cả nhóm tài nguyên.</span></div>
  <div class="kv"><span class="k">Branch policy (chính sách nhánh)</span><span class="v">Luật bắt buộc trước khi gộp vào nhánh chính, như build phải xanh và có người duyệt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hồ sơ phỏng vấn tốt là hồ sơ mà mỗi lời nói đi kèm một thứ người khác kiểm được.</li>
<li>Ba lớp lab soát ba loại lời: lời trong CV (bằng chứng), câu trả lời (không khoe quá), kế hoạch chứng chỉ (đề cương còn mới).</li>
<li>Máy chỉ kiểm chuỗi và con số; nó chặn lỗi dễ, còn chỗ khó vẫn cần người đọc và buổi nói thử thành tiếng.</li>
<li>Chụp bằng chứng bằng <code>--query</code> chỉ lấy trường cần, để không lộ mã subscription vào repo công khai.</li>
<li>Câu nào chưa tự làm thì nói thẳng "chưa làm" kèm cách bạn sẽ kiểm; đó là câu bền nhất khi bị hỏi tiếp.</li>
<li>Dựng nhỏ, chụp, xoá ngay trong buổi và kiểm bằng <code>az group exists</code> là thói quen quan trọng hơn kết quả của một lab.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Fundamentals (AZ-900)</span><span class="lc-sub">Trang chứng chỉ chính thức: đọc đề cương và ngày hiệu lực ở đây trước khi điền ke-hoach.yml.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/devops-engineer/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — DevOps Engineer Expert (AZ-400)</span><span class="lc-sub">Trang chính thức: kiểm trạng thái mã thi, ngày nghỉ và điều kiện tiên quyết trước khi lên kế hoạch.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — tài liệu tham chiếu</span><span class="lc-sub">Tra mọi lệnh az của Phần B, đặc biệt tham số --query để lọc kết quả khi chụp bằng chứng.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Công cụ quét bí mật trong repo; lớp độc lập với luật tự viết của lab này.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (01/2024)</span><span class="lc-sub">Trang chính thức của Microsoft về sự cố có nhắc tài khoản thử nghiệm; đọc để tập nói đúng điều trang nói.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.5 — Chapter 11 quiz (8 questions)|||11.5 — Kiểm tra chương 11 (8 câu)",
      slug: "azd-11-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "8 câu tình huống ôn lại Chương 11: mã thi sắp nghỉ, RBAC cộng dồn, swap không migrate CSDL, bí mật bị che vẫn là bí mật, lịch sử git, AuthorizationFailed do Contributor, ngày YAML không ngoặc kép và bằng chứng không lộ mã subscription.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.5 · Quiz</span>
<h2>Before an interviewer asks "show me where that claim comes from", you can say which piece of evidence each lesson of the chapter gives you</h2>
<p class="lead">Eight situations from Chapter 11 (certificates, interview answers, a portfolio repository, and the lab). You have 12 minutes. Read the command, the error or the file in each question before you choose, then read every explanation, including those you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why a retiring exam code is not a goal, and what I re-read on the official page before I pay a fee (question 1). Revision from 11.1, not asked below: study guides, learning paths and practice assessments on the certification page beat "leaked" question lists, which can break the exam rules.</li>
<li>I can work out what a user may do from a list of role assignments, and I know that Azure RBAC adds assignments up and has no Deny (question 2). Revision from 11.2, not asked below: a resource group is a unit of management (permissions, tags, budget, life cycle), not a network and not a region.</li>
<li>I can say what a swap does not do, and in which order a schema change and a swap must go (question 3).</li>
<li>I can say why a masked secret variable is still a long-lived secret, and what a service connection with workload identity federation takes its place with (question 4).</li>
<li>I can answer "the file is deleted, so we are fine" with the right order: revoke, remove from history, scan again (question 5). Then I can read an AuthorizationFailed message and name the missing action (question 6).</li>
<li>I can say why an unquoted date breaks a checker without any error, and how to capture evidence without leaking an account identifier (questions 7 and 8).</li>
</ul>
<p>If a line is still unclear, reopen that lesson first: <a href="/courses/azure-devops/learn?lessonSlug=azd-11-1-chung-chi">11.1 AZ-900, AZ-104 and AZ-400</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-11-2-cau-hoi">11.2 Interview questions</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-11-3-ho-so">11.3 A portfolio project that proves it</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-11-4-lab">11.4 Lab 11</a>.</p>
<h3>The whole chapter in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">11.1</span><span class="lz-t">What is worth sitting?</span><span class="lz-d">Each exam measures a role; read the official page for the date "as of", the retirement date and the prerequisites; the skill matters more than the code.</span></div><div class="lz-step"><span class="lz-k">11.2</span><span class="lz-t">Can you say it in 30 seconds?</span><span class="lz-d">Resource group, RBAC against IAM, service principal against managed identity, slots, federation: an answer, a "why" and a measured proof.</span></div><div class="lz-step"><span class="lz-k">11.3</span><span class="lz-t">Can a stranger check it?</span><span class="lz-d">A public repository with Bicep and a pipeline, no secrets in the history, a diagram that matches the code, and a rebuild that was really done.</span></div><div class="lz-step"><span class="lz-k">11.4</span><span class="lz-t">Does each claim have evidence?</span><span class="lz-d">A checker for claims, answers and plans; real evidence files without an account identifier; build, capture, delete.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — choosing the answer that makes the error go away.</strong> In this chapter the tempting option is often the one that silences a message: Owner on the subscription for an AuthorizationFailed, a deleted file for a leaked token, a masked variable for a secret, one more warm-up for a 500. Each of them answers a narrower question than the one you are asking. Before you choose, ask what the message really names: a missing action, a copy in the history, a long-lived secret, a missing column.</p></div>
<h3>How to use the score</h3>
<p>This is a self-check for learning, not a certification exam. For each wrong answer, write one sentence about why your option was wrong, then reread that lesson or rerun its commands. The questions about one lesson are next to each other, so a cluster of wrong answers tells you which lesson to reopen. At work, an intern on a client project often holds only Reader or Contributor on one resource group, so questions 2 and 6 are your first week: read the assignments, read the error, and say which action is missing before you ask for a bigger role. In an interview, "I would check what the message names and ask for the narrowest role that fixes it" is better than "I would ask for Owner". For your own website, one VPS with a deploy script that one person runs does not need federation, slots or role conditions, and that is fine; the questions above are what you will miss when several people change the same infrastructure and a client wants proof.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Administrator certification</span><span class="lc-sub">An example of an official page to read for question 1: the date of the study guide, the retirement notice and the prerequisites.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure role-based access control</span><span class="lc-sub">Roles, scopes and how assignments add up, for questions 2 and 6.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Workload identity federation</span><span class="lc-sub">How a pipeline gets a short-lived token without a stored secret, for question 4.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks — secret scanner for git history</span><span class="lc-sub">The tool behind question 5: scan the history, not only the latest commit.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.5 · Kiểm tra</span>
<h2>Trước khi phỏng vấn viên hỏi "lời đó có bằng chứng ở đâu", bạn nói được mỗi bài của chương cho bạn bằng chứng nào</h2>
<p class="lead">Tám tình huống từ Chương 11 (chứng chỉ, câu trả lời phỏng vấn, repo hồ sơ dự án và bài lab). Bạn có 12 phút. Đọc lệnh, thông báo lỗi hoặc tệp trong từng câu trước khi chọn, rồi đọc mọi lời giải thích, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao một mã thi sắp nghỉ không phải là đích, và tôi đọc lại điều gì trên trang chính thức trước khi trả lệ phí (câu 1). Ôn từ 11.1, không hỏi bên dưới: study guide, lộ trình học và bài thi thử trên trang chứng chỉ tốt hơn các bộ đề "lộ", thứ có thể vi phạm quy định thi.</li>
<li>Tôi tính được một người làm được gì từ danh sách các gán role, và biết Azure RBAC cộng dồn các gán và không có Deny (câu 2). Ôn từ 11.2, không hỏi bên dưới: resource group là đơn vị quản lý (quyền, tag, ngân sách, vòng đời), không phải mạng và không phải vùng.</li>
<li>Tôi nói được swap KHÔNG làm gì, và thay đổi lược đồ với swap phải đi theo thứ tự nào (câu 3).</li>
<li>Tôi nói được vì sao biến secret bị che vẫn là bí mật sống lâu, và service connection kiểu workload identity federation thay thế nó bằng gì (câu 4).</li>
<li>Tôi đáp được câu "xoá tệp rồi nên ổn" bằng đúng thứ tự: thu hồi, gỡ khỏi lịch sử, quét lại (câu 5). Rồi tôi đọc được một thông báo AuthorizationFailed và nêu tên hành động còn thiếu (câu 6).</li>
<li>Tôi nói được vì sao một ngày không ngoặc kép làm bộ kiểm hỏng mà không báo lỗi, và cách lấy bằng chứng mà không làm lộ mã định danh tài khoản (câu 7 và 8).</li>
</ul>
<p>Nếu một dòng vẫn chưa rõ, mở lại bài đó trước: <a href="/courses/azure-devops/learn?lessonSlug=azd-11-1-chung-chi">11.1 AZ-900, AZ-104 và AZ-400</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-11-2-cau-hoi">11.2 Câu hỏi phỏng vấn</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-11-3-ho-so">11.3 Một dự án hồ sơ chứng minh được</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-11-4-lab">11.4 Lab 11</a>.</p>
<h3>Cả chương trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">11.1</span><span class="lz-t">Thi cái gì đáng?</span><span class="lz-d">Mỗi kỳ thi đo một vai trò; đọc trang chính thức để biết ngày "as of", ngày nghỉ và điều kiện tiên quyết; tay nghề quan trọng hơn mã thi.</span></div><div class="lz-step"><span class="lz-k">11.2</span><span class="lz-t">Nói được trong 30 giây chưa?</span><span class="lz-d">Resource group, RBAC so với IAM, service principal so với managed identity, slot, federation: một câu trả lời, một câu "vì sao" và một bằng chứng đo được.</span></div><div class="lz-step"><span class="lz-k">11.3</span><span class="lz-t">Người lạ kiểm được không?</span><span class="lz-d">Repo công khai có Bicep và pipeline, lịch sử không có bí mật, sơ đồ khớp mã, và một lần dựng lại làm thật.</span></div><div class="lz-step"><span class="lz-k">11.4</span><span class="lz-t">Mỗi lời có bằng chứng chưa?</span><span class="lz-d">Bộ kiểm cho lời nói, câu trả lời và kế hoạch; tệp bằng chứng thật không có mã định danh tài khoản; dựng, chụp, xoá.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn đáp án làm thông báo lỗi biến mất.</strong> Trong chương này, phương án hấp dẫn thường là thứ làm im thông báo: Owner trên cả subscription cho một AuthorizationFailed, xoá tệp cho một token bị lộ, che biến cho một bí mật, thêm một bước làm nóng cho một lỗi 500. Mỗi thứ chỉ trả lời một câu hỏi hẹp hơn câu bạn đang hỏi. Trước khi chọn, hãy hỏi thông báo thật sự nêu tên cái gì: một hành động còn thiếu, một bản sao trong lịch sử, một bí mật sống lâu, một cột còn thiếu.</p></div>
<h3>Dùng điểm số thế nào</h3>
<p>Đây là bài tự kiểm để học, không phải đề thi chứng chỉ. Mỗi câu sai, viết một câu nói vì sao phương án bạn chọn là sai, rồi đọc lại bài tương ứng hoặc chạy lại lệnh của bài đó. Các câu của cùng một bài nằm cạnh nhau, nên nếu sai thành cụm thì bạn biết nên mở lại bài nào. Đi làm, intern ở dự án khách hàng thường chỉ giữ Reader hoặc Contributor trên một resource group, nên câu 2 và câu 6 chính là tuần đầu của bạn: đọc các gán quyền, đọc thông báo lỗi, và nói rõ hành động nào còn thiếu trước khi xin một role lớn hơn. Đi phỏng vấn, "em sẽ xem thông báo nêu tên cái gì và xin role hẹp nhất sửa được" tốt hơn "em sẽ xin Owner". Với web của bạn, một VPS với script deploy do một người chạy không cần federation, slot hay điều kiện role, và vậy là ổn; các câu hỏi trên là thứ bạn sẽ thiếu khi nhiều người cùng đổi hạ tầng và khách hàng đòi bằng chứng.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Chứng chỉ Azure Administrator</span><span class="lc-sub">Ví dụ một trang chính thức nên đọc cho câu 1: ngày của study guide, thông báo nghỉ và điều kiện tiên quyết.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure role-based access control</span><span class="lc-sub">Role, scope và cách các gán quyền cộng dồn, cho câu 2 và câu 6.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Workload identity federation</span><span class="lc-sub">Cách pipeline nhận token ngắn hạn mà không lưu bí mật, cho câu 4.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks — công cụ quét bí mật trong lịch sử git</span><span class="lc-sub">Công cụ đứng sau câu 5: quét cả lịch sử, không chỉ commit mới nhất.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "It is 10 December 2026. Cuong read the Microsoft certification page on 8 December and noted: \"AZ-400, exam code retiring on 01/02/2027; a banner on the page links a 'Learn more' post about a new credential, and I did not read that post\". He has about 6 hours a week and a goal of an Intern DevOps application. A friend says \"book AZ-400 now, it covers Boards, Pipelines and IaC, the exact job\". What is the best decision?|||Hôm nay là 10/12/2026. Cường đã đọc trang chứng chỉ của Microsoft ngày 08/12 và ghi lại: \"AZ-400, mã thi nghỉ ngày 01/02/2027; trang có biểu ngữ dẫn tới một bài 'Learn more' về chứng chỉ mới, mình chưa đọc bài đó\". Cường có khoảng 6 giờ mỗi tuần và mục tiêu nộp đơn Intern DevOps. Một người bạn bảo \"đặt lịch AZ-400 ngay đi, nó phủ Boards, Pipelines và IaC, đúng việc luôn\". Quyết định tốt nhất là gì?",
            "options": [
              "Book AZ-400 now: a retiring code is the cheapest moment to pass it, and chapters 8 to 10 are wasted for him if he does not sit this exact exam|||Đặt lịch AZ-400 ngay: mã sắp nghỉ là lúc rẻ nhất để thi, và các chương 8 đến 10 coi như bỏ đi với Cường nếu không thi đúng kỳ này",
              "Skip every certificate and every study guide, because one exam that retires proves that certificates are worthless for any student|||Bỏ mọi chứng chỉ và mọi study guide, vì một kỳ thi bị nghỉ chứng tỏ chứng chỉ là vô giá trị với mọi sinh viên",
              "Do not aim at the retiring code: keep learning chapters 8 to 10 for the skill, and re-read the official page before any booking|||Không lấy mã sắp nghỉ làm đích: vẫn học chương 8 đến 10 vì tay nghề, và đọc lại trang chính thức trước khi đặt lịch",
              "Copy the question list that a forum calls \"the latest AZ-400 exam\", since it is the only way to know what the replacement credential will ask|||Chép bộ câu hỏi mà một diễn đàn gọi là \"đề AZ-400 mới nhất\", vì đó là cách duy nhất để biết chứng chỉ thay thế sẽ hỏi gì"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The skill and the exam code are two different things: the chapters on Boards, Pipelines and Bicep or Terraform are what an intern is asked about, whether or not one code retires, and the page you read on 8 December can change, so you re-read it (date \"as of\", retirement, replacement, prerequisites) before paying a fee. A is tempting because \"cheap and fast\" sounds sensible, but a plan built around a code that disappears can end with a fee paid for nothing. B overreacts: one retirement says nothing about the value of the hands-on skill, and evidence of work still carries weight. D is wrong twice: leaked questions can break the exam rules of Microsoft and are often out of date.|||VI: C đúng. Tay nghề và mã thi là hai việc khác nhau: các chương Boards, Pipelines và Bicep hoặc Terraform là thứ intern bị hỏi, dù mã nào nghỉ hay không; còn trang bạn đọc ngày 08/12 có thể đổi, nên bạn đọc lại (ngày \"as of\", ngày nghỉ, bản thay thế, điều kiện tiên quyết) trước khi trả lệ phí. A hấp dẫn vì \"rẻ và nhanh\" nghe hợp lý, nhưng kế hoạch dựng quanh một mã sắp biến mất có thể kết thúc bằng lệ phí trả cho không. B phản ứng quá đà: một lần nghỉ mã không nói gì về giá trị của tay nghề, và bằng chứng đã làm vẫn nặng. D sai hai lần: đề lộ có thể vi phạm quy định thi của Microsoft và thường đã cũ."
          },
          {
            "question": "Linh joins a client project as an intern. Her assignments are: Reader at the subscription sub-labflow, and Contributor at the resource group rg-labflow-dev. She tries to delete a virtual machine in rg-labflow-dev, then tries to delete one in rg-labflow-prod, then opens the list of resources in rg-labflow-prod. Which result is right?|||Linh vào dự án của khách hàng với tư cách intern. Quyền của Linh: Reader ở subscription sub-labflow, và Contributor ở resource group rg-labflow-dev. Linh thử xoá một máy ảo trong rg-labflow-dev, rồi thử xoá một máy ảo trong rg-labflow-prod, rồi mở danh sách tài nguyên của rg-labflow-prod. Kết quả nào đúng?",
            "options": [
              "Deleting in dev works; deleting in prod is refused; listing prod works, because assignments add up and Reader is inherited|||Xoá ở dev được; xoá ở prod bị từ chối; xem danh sách prod được, vì gán quyền cộng dồn và Reader được kế thừa",
              "Both deletions are refused, because Reader at a higher scope overrides the Contributor below it, like a Deny|||Cả hai lần xoá đều bị từ chối, vì Reader ở phạm vi cao hơn ghi đè Contributor bên dưới, giống một Deny",
              "Both deletions work, because Contributor given at any scope is valid for the whole subscription once she signs in|||Cả hai lần xoá đều được, vì Contributor cấp ở bất kỳ phạm vi nào đều có hiệu lực trên cả subscription khi cô ấy đăng nhập",
              "Deleting in dev works, but she cannot even list prod, because a role at one resource group is not inherited by the sibling group|||Xoá ở dev được, nhưng cô ấy không xem nổi danh sách prod, vì role ở một resource group không được nhóm anh em kế thừa"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. Azure RBAC is a sum of assignments, each one a principal plus a role plus a scope, and a scope passes its role down to everything inside it. So Contributor on rg-labflow-dev allows the delete there, and Reader on the subscription reaches every group, which lets her read prod but not change it. B is the tempting one because people bring the IAM habit \"Deny wins\": an Azure role has no Deny, so a lower-scope Contributor is not cancelled by a Reader above. C is wrong because a scope passes its role down, not sideways or upwards. D mixes up the two directions: the Reader at the subscription does reach prod.|||VI: A đúng. Azure RBAC là tổng của các gán quyền, mỗi gán là một principal cộng một role cộng một scope, và scope truyền role xuống mọi thứ bên trong. Nên Contributor ở rg-labflow-dev cho phép xoá ở đó, còn Reader ở subscription chạm tới mọi nhóm, giúp cô ấy đọc prod nhưng không sửa được. B hấp dẫn vì thói quen từ IAM \"Deny thắng\": role Azure không có Deny, nên Contributor ở scope thấp không bị Reader ở trên huỷ. C sai vì scope truyền role xuống, không truyền ngang hay lên trên. D nhầm hai hướng: Reader ở subscription có chạm tới prod."
          },
          {
            "question": "The pipeline of a client project deploys a new build to the staging slot of an App Service, then swaps it into production. The swap command finishes without an error and the connection to the database works, but from that second on /feed returns 500 and the log says: column \"cover_url\" does not exist (schematic extract). Swapping the two slots again makes the site healthy. What is the correct reading, and the fix for the next release?|||Pipeline của một dự án khách hàng deploy bản build mới vào slot staging của App Service rồi swap vào production. Lệnh swap chạy xong không lỗi và kết nối cơ sở dữ liệu vẫn tốt, nhưng từ giây đó /feed trả 500 và log ghi: column \"cover_url\" does not exist (trích sơ lược). Swap hai slot lần nữa thì web khoẻ lại. Đọc đúng tình huống này thế nào, và sửa gì cho lần phát hành sau?",
            "options": [
              "The new instance was not warm enough; lengthen the warm-up step in the pipeline and the very same build will pass at the next release|||Instance mới chưa đủ nóng; kéo dài bước làm nóng trong pipeline thì chính bản build đó sẽ qua ở lần phát hành sau",
              "The swap lost the database app settings of the site; set the connection string again on the production slot before every swap you run|||Swap làm mất cài đặt cơ sở dữ liệu của web; đặt lại chuỗi kết nối trên slot production trước mỗi lần swap bạn chạy",
              "A swap also synchronises the database schema in the background, so wait and run the swap command a second time with a longer timeout|||Swap còn đồng bộ lược đồ cơ sở dữ liệu ở nền, nên chờ rồi chạy lệnh swap lần hai với thời gian chờ dài hơn",
              "A swap only changes where requests go, not the schema; add the column first (a step the old version ignores), then swap|||Swap chỉ đổi nơi nhận request, không đổi lược đồ; thêm cột trước (bước mà bản cũ bỏ qua), rồi mới swap"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. The errors are about a missing column, not about a cold instance or a lost connection: the new code expects a schema that the database does not have yet, and the swap does not touch the database. That is also why swapping back works. This is the same family of failure as the incident of 03/07/2026 on cuongthai.com, where the feed returned 500 because the schema came after the new image. That incident had a second cause, two deploy processes racing each other, so the fix there was one hand-run script with a fixed order: expand the schema, then deploy, then swap. A is the tempting one because warming up is the first thing people try; it matters (swapping an unready instance gives errors of its own) but it does not create a column. B and C describe things a swap does not do.|||VI: D đúng. Lỗi nói về một cột thiếu, không phải instance nguội hay mất kết nối: mã mới mong một lược đồ mà cơ sở dữ liệu chưa có, và swap không chạm vào cơ sở dữ liệu. Cũng vì thế swap ngược lại thì ổn. Đây là cùng họ lỗi với sự cố 03/07/2026 của cuongthai.com, khi feed trả 500 vì lược đồ đi sau ảnh mới. Sự cố đó còn một nguyên nhân nữa là hai quy trình deploy chạy đua nhau, nên cách sửa là một script chạy tay với trình tự cố định: mở rộng lược đồ, rồi deploy, rồi swap. A hấp dẫn vì làm nóng là thứ người ta thử đầu tiên; nó có ích (swap một instance chưa sẵn sàng tự gây lỗi) nhưng không tạo ra được một cột. B và C mô tả những việc mà swap không làm."
          },
          {
            "question": "In the repository of a client, a deploy step reads (shortened):\n\n- script: |\n    az login --service-principal --username $(clientId) --password $(clientSecret) --tenant $(tenantId)\n    az webapp deploy --resource-group rg-labflow-dev --name app-labflow-dev --src-path app.zip\n\nclientSecret is marked as a secret variable in the pipeline. A colleague says \"it is masked in the logs, so it is safe\". What is the best answer?|||Trong repo của một khách hàng, một bước deploy có dạng (rút gọn):\n\n- script: |\n    az login --service-principal --username $(clientId) --password $(clientSecret) --tenant $(tenantId)\n    az webapp deploy --resource-group rg-labflow-dev --name app-labflow-dev --src-path app.zip\n\nclientSecret được đánh dấu là biến secret trong pipeline. Một đồng nghiệp nói \"nó bị che trong log nên an toàn\". Câu trả lời tốt nhất là gì?",
            "options": [
              "Agree: a masked secret variable cannot be read by anyone who is able to edit the pipeline, so there is nothing more left to improve here|||Đồng ý: biến secret bị che thì không ai sửa được pipeline mà đọc ra được, nên ở đây không còn gì để cải thiện thêm",
              "Use a service connection with workload identity federation: the YAML holds only its name and each run gets a short-lived token|||Dùng service connection kiểu workload identity federation: YAML chỉ có tên nó, mỗi lượt chạy nhận token ngắn hạn",
              "Keep the secret but store it encoded in base64 inside the repository itself, so that a person who reads the file cannot understand it|||Giữ bí mật nhưng lưu dạng mã hoá base64 ngay trong repo, để người đọc tệp không hiểu được nó",
              "Give a managed identity to the Microsoft-hosted agent, since a managed identity works anywhere that code runs, including on every kind of agent|||Gắn managed identity cho agent Microsoft-hosted, vì managed identity dùng được ở mọi nơi có mã chạy, kể cả mọi loại agent"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. A masked variable is still a long-lived secret: anyone who can edit the pipeline, or a malicious step, can send it out in a form the mask does not recognise, and it needs a rotation date. Federation removes the thing to hide, because each run gets a short-lived token that matches a federated credential registered before. A is the tempting one because \"secret\" in the name sounds like protection. C is encoding, not protection. D is wrong because a managed identity belongs to an Azure resource that you own, and a Microsoft-hosted agent is not one of them.|||VI: B đúng. Biến bị che vẫn là bí mật sống lâu: ai sửa được pipeline, hoặc một bước độc hại, có thể gửi nó ra ngoài dưới dạng mà lớp che không nhận ra, và nó cần lịch xoay. Federation bỏ hẳn thứ phải giấu, vì mỗi lượt chạy nhận một token ngắn hạn khớp với federated credential đã đăng ký trước. A hấp dẫn vì chữ \"secret\" nghe như đã bảo vệ. C chỉ là mã hoá cách viết, không phải bảo vệ. D sai vì managed identity gắn với một tài nguyên Azure của bạn, còn agent Microsoft-hosted không phải tài nguyên của bạn."
          },
          {
            "question": "Before making a portfolio repository public, a teammate runs gitleaks over the git history and gets one finding (schematic, value hidden): rule github-pat, file infra/deploy.env, commit a1b2c3d, secret REDACTED. The teammate says \"I deleted that file in the latest commit, so we are fine\". What do you do, in order?|||Trước khi công khai repo hồ sơ, một đồng đội chạy gitleaks trên lịch sử git và nhận một phát hiện (sơ lược, giá trị đã che): luật github-pat, tệp infra/deploy.env, commit a1b2c3d, bí mật REDACTED. Đồng đội nói \"mình đã xoá tệp đó ở commit mới nhất, nên ổn rồi\". Bạn làm gì, theo thứ tự nào?",
            "options": [
              "Nothing: a file that is absent from the latest commit is not in the repository any more, so go ahead and publish|||Không làm gì: tệp không còn ở commit mới nhất thì không còn trong repo, cứ công khai",
              "Revoke and replace the token first, then remove it from the whole history, then scan the history again before publishing|||Thu hồi và thay token trước, rồi gỡ nó khỏi toàn bộ lịch sử, rồi quét lại lịch sử trước khi công khai",
              "Rewrite the history first and rotate the token later, because after a rewrite nobody can ever see the old value|||Viết lại lịch sử trước và xoay token sau, vì sau khi viết lại thì không ai còn thấy giá trị cũ",
              "Publish now and let the push protection of the platform clean the history afterwards by itself|||Công khai ngay và để push protection của nền tảng tự dọn lịch sử về sau"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. Git keeps every version, so a deleted file is still in the history, and a token that was in a repository must be treated as taken; revoke it first, because rewriting history cannot take back a copy somebody already made. Then remove it from all history and scan again. C reverses the order and is the tempting one, since \"the value is gone\" feels like the end of the problem. A ignores the history. D is wrong: push protection is a separate layer that blocks some pushes, and it does not rewrite history.|||VI: B đúng. Git giữ mọi phiên bản, nên tệp đã xoá vẫn nằm trong lịch sử, và một token từng nằm trong repo phải coi như đã bị lấy; thu hồi trước, vì viết lại lịch sử không lấy lại được bản đã có người sao chép. Sau đó gỡ khỏi toàn bộ lịch sử và quét lại. C đảo thứ tự và là phương án hấp dẫn, vì \"giá trị đã biến mất\" nghe như hết vấn đề. A bỏ qua lịch sử. D sai: push protection là một lớp riêng chặn một số lần đẩy, nó không viết lại lịch sử."
          },
          {
            "question": "A pipeline stage Deploy for the portfolio project, deploying into the resource group rg-labflow-portfolio, stops in the Key Vault module with (schematic extract): AuthorizationFailed ... does not have authorization to perform action 'Microsoft.Authorization/roleAssignments/write' over scope '/subscriptions/.../resourceGroups/rg-labflow-portfolio'. The service connection holds the role Contributor on that resource group. Which fix is right?|||Stage Deploy của pipeline cho dự án portfolio, triển khai vào resource group rg-labflow-portfolio, dừng ở module Key Vault với (trích sơ lược): AuthorizationFailed ... does not have authorization to perform action 'Microsoft.Authorization/roleAssignments/write' over scope '/subscriptions/.../resourceGroups/rg-labflow-portfolio'. Service connection đang giữ role Contributor trên resource group đó. Cách sửa nào đúng?",
            "options": [
              "Run the pipeline again, because AuthorizationFailed on a first deployment is a temporary error of role propagation and the second run always passes|||Chạy lại pipeline, vì AuthorizationFailed ở lần triển khai đầu là lỗi tạm do role lan truyền chậm và lần chạy hai luôn qua",
              "Give the service connection the role Owner on the whole subscription, so that no template can ever be refused again by Azure for any reason|||Cấp cho service connection role Owner trên cả subscription, để không tệp mẫu nào còn bị Azure từ chối vì bất kỳ lý do gì nữa",
              "Change the template so that it no longer creates the Key Vault, and create the vault by hand in the portal before each run of the pipeline|||Sửa tệp mẫu để không tạo Key Vault nữa, và tạo vault bằng tay trên portal trước mỗi lần chạy pipeline",
              "Contributor cannot write role assignments; add Role Based Access Control Administrator on the same group, limited by a condition|||Contributor không ghi được role assignment; thêm Role Based Access Control Administrator ở cùng nhóm, kèm điều kiện giới hạn"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. Contributor can create and change almost every resource, but it excludes writes to Microsoft.Authorization, and a role assignment is one of them; the template grants the web app a role on the vault, so the module stops. A narrow administrator role at the same scope, limited by a condition to one role, closes the gap without giving a pull request the power to assign Owner. The condition (ABAC, attribute-based access control, on a role assignment) limits which roles this identity may assign and to which kinds of principal; it is taught with the exact command in lesson 11.3, \"A portfolio project that proves it\". B is the tempting one because it would make the error go away, and it is exactly the shortcut that a malicious pull request on a public repo would love. A is not a propagation problem: the message names the missing action. C gives up the point of having the template.|||VI: D đúng. Contributor tạo và sửa được gần như mọi tài nguyên nhưng loại trừ thao tác ghi vào Microsoft.Authorization, và một role assignment thuộc nhóm đó; tệp mẫu cấp cho web app một role trên vault nên module dừng lại. Một role quản trị hẹp ở cùng scope, giới hạn bằng điều kiện vào một role, vá được chỗ hở mà không cho một pull request quyền gán Owner. Điều kiện (ABAC, kiểm soát truy cập theo thuộc tính, đặt trên một role assignment) giới hạn identity này được gán những role nào và cho loại principal nào; bài 11.3 \"Một dự án hồ sơ chứng minh được\" dạy nó kèm lệnh cụ thể. B hấp dẫn vì làm lỗi biến mất, và nó đúng là đường tắt mà một pull request độc hại trên repo công khai mong muốn. A không phải chuyện lan truyền: thông báo nêu thẳng hành động còn thiếu. C bỏ mất lý do có tệp mẫu."
          },
          {
            "question": "In Lab 11 a checker reads ke-hoach.yml and must flag a syllabus check older than the allowed age. The file says syllabusCheckedOn: 2026-12-02 (no quotes). The checker is a function dayNumber(s) that appends \"T00:00:00Z\" to s, calls Date.parse and returns a day count. An old date slips through with no error. A real run of the lab shows dayNumber returns NaN. What is the cause and the fix?|||Trong Lab 11, bộ kiểm đọc ke-hoach.yml và phải báo một lần kiểm đề cương đã quá cũ. Tệp ghi syllabusCheckedOn: 2026-12-02 (không có ngoặc kép). Bộ kiểm là hàm dayNumber(s) ghép \"T00:00:00Z\" vào sau s, gọi Date.parse rồi trả số ngày. Một ngày cũ lọt qua mà không có lỗi nào. Chạy thật bài lab cho thấy dayNumber trả NaN. Nguyên nhân và cách sửa là gì?",
            "options": [
              "js-yaml reads an unquoted date as a Date object, so Date.parse gets a broken string and returns NaN; quote the date|||js-yaml đọc ngày không ngoặc thành đối tượng Date, nên Date.parse nhận chuỗi hỏng và trả NaN; đặt ngày trong ngoặc kép",
              "The format 2026-12-02 is not valid ISO, so Node cannot parse it at all; write the date in the form 02/12/2026 in the file instead|||Định dạng 2026-12-02 không phải ISO hợp lệ nên Node hoàn toàn không đọc được; hãy viết ngày dạng 02/12/2026 trong tệp thay vào đó",
              "YAML never supports dates at all; convert the whole file to JSON and the problem is solved by the format itself without other changes|||YAML hoàn toàn không hỗ trợ ngày; chuyển cả tệp sang JSON thì vấn đề được giải quyết bởi chính định dạng mà không cần sửa gì khác",
              "Date.parse needs a time zone as a second argument; with it NaN becomes a real number and the comparison starts to work|||Date.parse cần múi giờ làm tham số thứ hai; có nó thì NaN trở thành số thật và phép so bắt đầu hoạt động như mong đợi"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. A real run on the authoring machine (js-yaml, one run) printed, for the unquoted date, typeof object and dayNumber NaN, and for the quoted date typeof string and dayNumber 20789; since NaN > 100 and NaN < 100 are both false, a stale syllabus can pass silently. Quote every date and every sentence that contains a colon followed by a space. B is the tempting one: 2026-12-02 is a valid ISO date, the problem is the type of the value after loading, not the format. C removes a useful format for no reason. D invents an argument: Date.parse takes only the string, and the type of the value stays wrong.|||VI: A đúng. Một lần chạy thật trên máy soạn (js-yaml) cho ngày không ngoặc ra typeof object và dayNumber NaN, còn ngày có ngoặc ra typeof string và dayNumber 20789; vì NaN > 100 và NaN < 100 đều sai, một đề cương cũ có thể lọt qua âm thầm. Hãy đặt trong ngoặc kép mọi ngày và mọi câu có dấu hai chấm theo sau là khoảng trắng. B hấp dẫn: 2026-12-02 là ngày ISO hợp lệ, vấn đề là kiểu của giá trị sau khi nạp, không phải định dạng. C bỏ một định dạng hữu ích vô cớ. D bịa ra một tham số: Date.parse chỉ nhận chuỗi, và kiểu của giá trị vẫn sai."
          },
          {
            "question": "For the evidence of Lab 11 you run az group show --name rg-labflow-lab11 and save the whole output to rg-tags.txt, which will go into a public repository. The output has a field id that starts with /subscriptions/ and then a long identifier. What is the best way to capture the evidence?|||Để lấy bằng chứng cho Lab 11, bạn chạy az group show --name rg-labflow-lab11 và lưu toàn bộ kết quả vào rg-tags.txt, tệp sẽ nằm trong một repo công khai. Kết quả có trường id bắt đầu bằng /subscriptions/ rồi một mã định danh dài. Cách lấy bằng chứng tốt nhất là gì?",
            "options": [
              "Save it as it is and add rg-tags.txt to .gitignore, since a subscription identifier is a password that must never appear|||Lưu nguyên và thêm rg-tags.txt vào .gitignore, vì mã subscription là mật khẩu không bao giờ được xuất hiện",
              "Commit the full output, then fix the identifier in a second commit, because the history is not visible to readers of the repository|||Commit nguyên kết quả rồi sửa mã định danh ở commit thứ hai, vì lịch sử không hiển thị với người đọc repo",
              "Select only the proving fields, such as name and tags, with --query, and keep a pattern check as a safety net|||Chỉ lấy trường cần chứng minh, như tên và tag, bằng --query, và giữ một bước kiểm mẫu làm lưới đỡ",
              "Rotate the subscription identifier before every push, since a leaked identifier has to be replaced as soon as possible|||Xoay mã subscription trước mỗi lần push, vì mã định danh bị lộ phải được thay sớm nhất có thể"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The subscription identifier is not a password, but it identifies your account, and the evidence needs only the name and the tags, so take only those fields with --query and let a pattern check (the lab calls it EV_GUID) catch the day you forget. A is wrong on both points: it is not a password, and a name in .gitignore does not turn the file into evidence. B is the tempting one, but history keeps the first commit for every clone. D is impossible: you cannot rotate a subscription identifier like a key.|||VI: C đúng. Mã subscription không phải mật khẩu nhưng nó định danh tài khoản của bạn, và bằng chứng chỉ cần tên và tag, nên chỉ lấy các trường đó bằng --query và để một bước kiểm mẫu (lab gọi là EV_GUID) bắt giúp ngày bạn quên. A sai cả hai ý: nó không phải mật khẩu, và đưa tên vào .gitignore không biến tệp thành bằng chứng. B hấp dẫn nhưng lịch sử giữ commit đầu cho mọi bản clone. D không làm được: không xoay mã subscription như xoay một khoá."
          }
        ]
      },
    },
  ],
};
