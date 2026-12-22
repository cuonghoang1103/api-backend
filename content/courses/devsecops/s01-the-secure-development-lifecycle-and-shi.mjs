/**
 * devsecops — Chapter 1 — The secure development lifecycle and shift-left / Chương 1 — Vòng đời phát triển an toàn và dịch trái
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-devsecops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T10:57. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 1 — The secure development lifecycle and shift-left|||Chương 1 — Vòng đời phát triển an toàn và dịch trái",
  description: "Bản đồ: kiểm gì, ở đâu, chặn hay chỉ báo.",
  lessons: [
    {
      title: "1.1 — SDL, SSDF and OWASP SAMM: the frameworks in plain words|||1.1 — SDL, SSDF và OWASP SAMM: các khung bằng lời đời thường",
      slug: "dso-1-1-sdlc",
      type: "LESSON",
      isFreePreview: true,
      description: "Sáu giai đoạn vòng đời, mỗi giai đoạn một loại kiểm tra; đọc SDL, SSDF, SAMM bằng lời đời thường và tự tay gom bằng chứng, chấm mức trưởng thành cho LabFlow.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · The secure development lifecycle</span>
<h2>A framework is a checklist of questions, not a tool you install</h2>
<p class="lead">SDL, SSDF and OWASP SAMM sound like three heavy documents. In plain words they answer three questions: what do we do at each stage, which results must exist, and how good are we today. After this lesson you can place a check on every stage of LabFlow and show the file that proves it.</p>
<h3>Why anyone needs a framework</h3>
<p>Picture your family building a house. A <strong>construction process</strong> says what happens in which order: drawing, foundation, walls, wiring. An <strong>acceptance standard</strong> says what must be true at handover: the wiring has a breaker, the roof does not leak. A <strong>periodic inspection</strong> gives a score: wiring good, drainage weak, fix drainage first. Security in software has the same three kinds of paper.</p>
<p>A <strong>framework</strong> is an agreed, written list of things to do or results to reach. It runs nothing and scans nothing. Its value is that two people who have never met can use the same words: your team, and the customer who asks how you build safely.</p>
<table><thead><tr><th>Name</th><th>Who publishes it</th><th>The question it answers</th><th>House analogy</th></tr></thead><tbody><tr><td><strong>SDL</strong> (Security Development Lifecycle)</td><td>Microsoft</td><td>What security work happens while we build?</td><td>Construction process</td></tr>
<tr><td><strong>SSDF</strong> (Secure Software Development Framework)</td><td>NIST, the US standards institute (SP 800-218)</td><td>Which outcomes should an organisation be able to show?</td><td>Acceptance standard</td></tr>
<tr><td><strong>SAMM</strong> (Software Assurance Maturity Model)</td><td>OWASP</td><td>How mature are we, and what do we improve next?</td><td>Inspection with a score</td></tr></tbody></table>
<p>A fourth name you will see is the <strong>OWASP DevSecOps Guideline</strong>: it explains how to build and operate a secure delivery pipeline with a vendor-neutral set of tools. Its project page lists it as an <em>incubator</em> project (still early), so read it as a practical guide rather than a standard.</p>
<div class="callout warn"><p><strong>A situation you may well meet during OJT (on-the-job training, the internship).</strong> This is an assumed example, not a real project: a customer sends a spreadsheet with lines such as “Describe your secure development lifecycle” and “How do you handle reported vulnerabilities?”. Nobody asks you to invent security from scratch. You are asked to match what the team really does to their questions, and to attach proof. Knowing the framework vocabulary is how a newcomer becomes useful here.</p></div>
<h3>Six stages, one kind of check each</h3>
<p>The <strong>SDLC</strong> (software development life cycle) is the path a change takes from an idea to a running system. We split it into six stages. The split is a teaching convention: the three frameworks cut it differently, and in Agile teams all six happen again in every sprint.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Requirements</span><span class="lz-d">Write down what must never happen.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Design</span><span class="lz-d">Find the weak points on the drawing, before code.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Code</span><span class="lz-d">Review and scan what people type.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Build</span><span class="lz-d">Check what you pulled in, then test what you built.</span></div>
<div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Deploy</span><span class="lz-d">Ship only what is verified, with safe settings.</span></div>
<div class="lz-step"><span class="lz-k">Stage 6</span><span class="lz-t">Operate</span><span class="lz-d">Watch, receive reports, patch, learn.</span></div></div>
<p>Read the table below as the spine of the whole course. The factory picture: instead of one inspector at the shipping gate, there is a small check at every station. <em>Shift left</em> means finding the loose screw while it is being fitted, not after the customer has driven away.</p>
<table><thead><tr><th>Stage</th><th>Kind of check</th><th>On LabFlow</th><th>SSDF code</th><th>Studied in depth</th></tr></thead><tbody><tr><td>Requirements</td><td>Security requirements with a pass/fail test</td><td>A student must not see another student’s loan slip</td><td>PO.1, PO.4</td><td>this lesson</td></tr>
<tr><td>Design</td><td>Threat modelling, design review</td><td>Who can forge an IoT sensor reading?</td><td>PW.1, PW.2</td><td><a href="/courses/threat-modeling">Threat Modeling</a> (being written)</td></tr>
<tr><td>Code</td><td>Secret scanning, SAST, code review</td><td>No token in Git; no string-built SQL</td><td>PS.1, PW.5, PW.7</td><td>chapters 2 and 3</td></tr>
<tr><td>Build</td><td>SCA, tests, image and IaC scanning</td><td>Are the npm and Maven packages known to be vulnerable?</td><td>PO.3, PW.4, PW.6, PW.8</td><td>chapters 4 and 5</td></tr>
<tr><td>Deploy</td><td>SBOM, signature check, secure defaults, DAST on a temporary copy</td><td>Does the server run exactly the image we built?</td><td>PS.2, PS.3, PW.9</td><td>chapters 6, 7, 9</td></tr>
<tr><td>Operate</td><td>Monitoring, vulnerability intake, patch deadlines</td><td>A new CVE appears: are we affected?</td><td>RV.1, RV.2, RV.3</td><td>chapter 10</td></tr></tbody></table>
<p>Quick glosses, because the table uses these words before their chapters. <strong>SAST</strong> (static application security testing) reads source code without running it, like a teacher marking an essay. <strong>SCA</strong> (software composition analysis) checks the bought-in ingredients: which libraries, which versions, which known flaws. <strong>DAST</strong> (dynamic application security testing) knocks on the doors of a running application. Run DAST only against systems you own or have written permission to test. A <strong>CVE</strong> is a public identifier for one specific vulnerability. <strong>IaC</strong> (infrastructure as code) means servers, networks and permissions written as code files, so they can be reviewed and scanned like any other code. An <strong>SBOM</strong> (software bill of materials) is the list of components inside a piece of software, with their versions.</p>
<p>The table is not a one-way street. What you learn in operation goes back to the first stage as a new requirement or a new test. That return arrow is what separates a lifecycle from a checklist you run once.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Operation finds something</div><div class="lz-nsub">A user reports that one slip shows another person’s data.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Fix this one case</div><div class="lz-nsub">Add the ownership check and release.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ask why it was possible</div><div class="lz-nsub">No requirement said who may read a slip, so nobody tested it.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Feed it back</div><div class="lz-nsub">Write the requirement, add the test, review similar routes.</div></div></div></div>
<h3>Run it, step 1: turn a requirement into a check</h3>
<p>“The system must be secure” cannot fail, so it cannot help. A usable security requirement names <strong>who</strong>, <strong>what</strong> and the <strong>expected result</strong>. LabFlow has four for loan slips, R1 to R4. The bug we plant is <strong>IDOR</strong> (insecure direct object reference): change the number in the address and you read somebody else’s record.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Web Security 3.1 — IDOR / BOLA</a> and <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">3.4 — automated permission tests</a>: the server must check ownership on every request, and that check deserves its own tests. Here we only use it to show where a requirement lives in the lifecycle.</p></div>
<p>Set up a working folder once. You need Node 22.18 or newer, Git, OpenSSL, gitleaks, shellcheck and actionlint (the <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup lesson</a> shows how to install them). On Windows, run everything inside WSL.</p>
<pre><code class="language-bash">mkdir -p dso11/chay/dso-1-1-sdlc dso11/tmp
cd dso11
npm init -y
npm install js-yaml@4</code></pre>
<p>Save every file below into <code>chay/dso-1-1-sdlc/</code> under the name shown, and always run commands from the <code>dso11</code> folder. First the application, <code>app.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow mini: view equipment loan slips. FAKE data, FAKE login via the x-user header.
import http from 'node:http';

const users = { sv1: { role: 'student' }, sv2: { role: 'student' }, ql1: { role: 'manager' } };
const loans = { 1: { id: 1, owner: 'sv1', item: 'Oscilloscope' }, 2: { id: 2, owner: 'sv2', item: 'Raspberry Pi' } };

export function createApp() {
  return http.createServer((req, res) =&gt; {
    const send = (code, body) =&gt; { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
    const user = req.headers['x-user'];
    if (!users[user]) return send(401, { error: 'login required' });
    const m = req.url.match(/^&#92;/loans&#92;/(&#92;d+)$/);
    const loan = m &amp;&amp; loans[m[1]];
    if (!loan) return send(404, { error: 'not found' });
    // FLAW (IDOR): any logged-in user can read anybody's slip
    return send(200, loan);
  });
}</code></pre>
<p>Then the requirements as checks, <code>01-yeu-cau.mjs</code>. It starts the app on 127.0.0.1 only, sends four requests, closes the server and exits with code 1 if any requirement fails:</p>
<pre><code class="language-javascript">// Security requirements written as runnable checks. Calls only your own app on 127.0.0.1.
const file = process.argv[2] ?? './app.mjs';
const { createApp } = await import(new URL(file, import.meta.url));
const PORT = 20350;
const checks = [
  ['R1', 'chưa đăng nhập thì bị từ chối', null, 1, 401],
  ['R2', 'sinh viên xem được phiếu của mình', 'sv1', 1, 200],
  ['R3', 'sinh viên KHÔNG xem được phiếu người khác', 'sv1', 2, 404],
  ['R4', 'quản lý lab xem được mọi phiếu', 'ql1', 2, 200],
];
const server = createApp();
const timer = setTimeout(() =&gt; process.exit(2), 10_000);
let failed = 0;
try {
  await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
  console.log(&#96;kiểm &#36;{file}&#96;);
  for (const [id, text, user, loan, want] of checks) {
    const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT}/loans/&#36;{loan}&#96;, { headers: user ? { 'x-user': user } : {} });
    await res.arrayBuffer();
    const pass = res.status === want;
    if (!pass) failed++;
    console.log(&#96;&#36;{pass ? 'ĐẠT ' : 'HỎNG'} &#36;{id} &#36;{text} (muốn &#36;{want}, nhận &#36;{res.status})&#96;);
  }
} finally {
  server.closeAllConnections();
  server.close();
  clearTimeout(timer);
}
console.log(&#96;=&gt; &#36;{failed} yêu cầu hỏng, exit &#36;{failed ? 1 : 0}&#96;);
process.exitCode = failed ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/dso-1-1-sdlc/01-yeu-cau.mjs ./app.mjs</code></pre>
<p>Output on the authoring machine (macOS arm64, Node 26.8.1). In the output, ĐẠT means pass, HỎNG means fail, and “muốn … nhận …” means “expected … got …”:</p>
<div class="out">kiểm ./app.mjs
ĐẠT  R1 chưa đăng nhập thì bị từ chối (muốn 401, nhận 401)
ĐẠT  R2 sinh viên xem được phiếu của mình (muốn 200, nhận 200)
HỎNG R3 sinh viên KHÔNG xem được phiếu người khác (muốn 404, nhận 200)
ĐẠT  R4 quản lý lab xem được mọi phiếu (muốn 200, nhận 200)
=&gt; 1 yêu cầu hỏng, exit 1</div>
<p>R3 fails: student sv1 read slip number 2, which belongs to sv2. Now copy <code>app.mjs</code> to <code>app-sua.mjs</code> and add these two lines just before <code>return send(200, loan);</code>:</p>
<pre><code class="language-javascript">    // FIX: owner or manager only; others get 404, as if the slip did not exist
    if (loan.owner !== user &amp;&amp; users[user].role !== 'manager') return send(404, { error: 'not found' });</code></pre>
<pre><code class="language-bash">node chay/dso-1-1-sdlc/01-yeu-cau.mjs ./app-sua.mjs</code></pre>
<div class="out">kiểm ./app-sua.mjs
ĐẠT  R1 chưa đăng nhập thì bị từ chối (muốn 401, nhận 401)
ĐẠT  R2 sinh viên xem được phiếu của mình (muốn 200, nhận 200)
ĐẠT  R3 sinh viên KHÔNG xem được phiếu người khác (muốn 404, nhận 404)
ĐẠT  R4 quản lý lab xem được mọi phiếu (muốn 200, nhận 200)
=&gt; 0 yêu cầu hỏng, exit 0</div>
<p>Notice R2 and R4. A “fix” that blocks everybody would pass R3 and break the product. Security requirements are written in pairs: what must be refused, and what must still work.</p>
<h3>The design stage: cheap to change, easy to skip</h3>
<p>At design time there is no code to scan. The check is people looking at a drawing and asking what can go wrong. A <strong>threat model</strong> is that conversation written down: what we are protecting, who could attack, through which door, and what we do about it. A scanner cannot tell you that your design lets any device claim to be any sensor, because nothing in the code is “wrong”.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Web Security 0.2 — threat modelling in 20 minutes</a>: even a 20-minute threat modelling session is worth doing. The full method will be studied in depth in the <a href="/courses/threat-modeling">Threat Modeling & Secure Design</a> course (still being written). This course only models the threats to the pipeline itself.</p></div>
<p>What if a team skips design review? Nothing turns red that day. The cost shows up later, when fixing means changing the database tables, the API and the mobile app at once. We do not quote a multiplier for that cost: we have no source we could check.</p>
<h3>SDL: Microsoft’s own process, published</h3>
<p>Microsoft states that its SDL has been part of how it builds software since 2004 (see <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">lesson 0.8</a>). You will meet it in two shapes. Microsoft’s compliance documentation describes <strong>five core phases plus two supporting activities</strong>:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Supporting</span><span class="lz-v"><strong>Training</strong> — people learn before they are asked to do it right.</span></div>
<div class="lz-layer"><span class="lz-k">Phase 1</span><span class="lz-v"><strong>Requirements</strong></span></div>
<div class="lz-layer"><span class="lz-k">Phase 2</span><span class="lz-v"><strong>Design</strong></span></div>
<div class="lz-layer"><span class="lz-k">Phase 3</span><span class="lz-v"><strong>Implementation</strong></span></div>
<div class="lz-layer"><span class="lz-k">Phase 4</span><span class="lz-v"><strong>Verification</strong></span></div>
<div class="lz-layer"><span class="lz-k">Phase 5</span><span class="lz-v"><strong>Release</strong></span></div>
<div class="lz-layer"><span class="lz-k">Supporting</span><span class="lz-v"><strong>Response</strong> — what happens when a problem is found after release.</span></div></div>
<p>The current SDL web page instead presents <strong>10 practices</strong> rather than a sequence of phases. Page read on 8 December 2026:</p>
<table><thead><tr><th>#</th><th>Practice name</th><th>In plain words</th></tr></thead><tbody><tr><td>1</td><td>Establish security standards, metrics, and governance</td><td>Agree on the rules, how to measure, who decides.</td></tr>
<tr><td>2</td><td>Require use of proven security features, languages, and frameworks</td><td>Do not write your own login or crypto.</td></tr>
<tr><td>3</td><td>Perform security design review and threat modeling</td><td>Attack the drawing first.</td></tr>
<tr><td>4</td><td>Define and use cryptography standards</td><td>One agreed way to encrypt, hash and keep keys.</td></tr>
<tr><td>5</td><td>Secure the software supply chain</td><td>Know and check what you pull in.</td></tr>
<tr><td>6</td><td>Secure the engineering environment</td><td>Protect developer laptops, CI and build machines.</td></tr>
<tr><td>7</td><td>Perform security testing</td><td>Several kinds of testing, not one.</td></tr>
<tr><td>8</td><td>Ensure operational platform security</td><td>Keep the servers and platforms safe too.</td></tr>
<tr><td>9</td><td>Implement security monitoring and response</td><td>Notice attacks and know what to do.</td></tr>
<tr><td>10</td><td>Provide security training</td><td>Teach the people.</td></tr></tbody></table>
<h3>SSDF: four groups and a code for every task</h3>
<p>NIST published SSDF version 1.1 as SP 800-218 in February 2022. It was the current version on NIST’s project page when this lesson was written; check that page before you quote a version. SSDF does not impose a development model: it is meant to be fitted into whatever SDLC you already have. NIST also says its practices are <em>outcome-based</em> (they describe results) and that the intention is <em>not</em> to create a checklist, but to give a basis for a risk-based approach.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">PO</span><span class="lz-v"><strong>Prepare the Organization</strong> — people, process and tools are ready before the first line of code.</span></div>
<div class="lz-layer"><span class="lz-k">PS</span><span class="lz-v"><strong>Protect the Software</strong> — nobody tampers with code or releases, and users can verify them.</span></div>
<div class="lz-layer"><span class="lz-k">PW</span><span class="lz-v"><strong>Produce Well-Secured Software</strong> — releases carry as few vulnerabilities as possible.</span></div>
<div class="lz-layer"><span class="lz-k">RV</span><span class="lz-v"><strong>Respond to Vulnerabilities</strong> — find what remains, fix it, stop the same kind from returning.</span></div></div>
<p>Version 1.1 has 19 practices. There is no PW.3: it was merged into other entries, and the numbering was kept so old references still make sense. You do not need to memorise this table. Learn to look a code up.</p>
<table><thead><tr><th>Code</th><th>Official name</th><th>In plain words</th></tr></thead><tbody><tr><td>PO.1</td><td>Define Security Requirements for Software Development</td><td>Write down the security requirements.</td></tr>
<tr><td>PO.2</td><td>Implement Roles and Responsibilities</td><td>Everyone knows their part.</td></tr>
<tr><td>PO.3</td><td>Implement Supporting Toolchains</td><td>Automate with a set of tools.</td></tr>
<tr><td>PO.4</td><td>Define and Use Criteria for Software Security Checks</td><td>Decide in advance what “pass” means.</td></tr>
<tr><td>PO.5</td><td>Implement and Maintain Secure Environments for Software Development</td><td>Protect dev, build, test and distribution environments.</td></tr>
<tr><td>PS.1</td><td>Protect All Forms of Code from Unauthorized Access and Tampering</td><td>Least access to code and config.</td></tr>
<tr><td>PS.2</td><td>Provide a Mechanism for Verifying Software Release Integrity</td><td>Users can check a release was not altered.</td></tr>
<tr><td>PS.3</td><td>Archive and Protect Each Software Release</td><td>Keep every release and where its parts came from.</td></tr>
<tr><td>PW.1</td><td>Design Software to Meet Security Requirements and Mitigate Security Risks</td><td>Design against the risks.</td></tr>
<tr><td>PW.2</td><td>Review the Software Design to Verify Compliance with Security Requirements and Risk Information</td><td>Someone else reviews the design.</td></tr>
<tr><td>PW.4</td><td>Reuse Existing, Well-Secured Software When Feasible Instead of Duplicating Functionality</td><td>Reuse well-protected components, and check them.</td></tr>
<tr><td>PW.5</td><td>Create Source Code by Adhering to Secure Coding Practices</td><td>Write code by secure rules.</td></tr>
<tr><td>PW.6</td><td>Configure the Compilation, Interpreter, and Build Processes to Improve Executable Security</td><td>Configure build tools safely.</td></tr>
<tr><td>PW.7</td><td>Review and/or Analyze Human-Readable Code to Identify Vulnerabilities and Verify Compliance with Security Requirements</td><td>Review and scan source code.</td></tr>
<tr><td>PW.8</td><td>Test Executable Code to Identify Vulnerabilities and Verify Compliance with Security Requirements</td><td>Test the running program.</td></tr>
<tr><td>PW.9</td><td>Configure Software to Have Secure Settings by Default</td><td>Safe out of the box.</td></tr>
<tr><td>RV.1</td><td>Identify and Confirm Vulnerabilities on an Ongoing Basis</td><td>Keep looking and keep listening.</td></tr>
<tr><td>RV.2</td><td>Assess, Prioritize, and Remediate Vulnerabilities</td><td>Rank and fix.</td></tr>
<tr><td>RV.3</td><td>Analyze Vulnerabilities to Identify Their Root Causes</td><td>Find why it happened.</td></tr></tbody></table>
<p>Each practice is described by four things: the <strong>Practice</strong> itself, its <strong>Tasks</strong> (such as PO.4.1), <strong>Notional Implementation Examples</strong> (suggestions, none of them required) and <strong>References</strong> to other documents, OWASP SAMM among them. Take PO.4.1, “define criteria for software security checks and track throughout the SDLC”. One of its examples is adding security criteria to the <em>Definition of Done</em> (the team’s agreement on when a task counts as finished). That is something a student team in SWP391 can do this week: one line saying “any route that returns personal data has a test where another user is refused”.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading the table top to bottom as an order of work.</strong> NIST says the order of practices, tasks and examples does not imply a sequence or relative importance. PO comes first in the document, yet a team can start with whatever risk is largest, for example a secret already sitting in Git history (PS/RV work). Avoid it by ordering your own backlog by risk and using the codes only as labels.</p></div>
<h3>Run it, step 2: ask the repository for proof</h3>
<p>“We do threat modelling” is a claim. A file with the threats in it is <strong>evidence</strong>. We pick six SSDF tasks, one for each stage, and name the file that should prove each. First build a small repository, <code>02-tao-du-an.mjs</code>. It also commits a fake token and removes it in the next commit; we will need that in step 3.</p>
<pre><code class="language-javascript">// Creates a tiny LabFlow repo in tmp/dso11-labflow. All package names and tokens are FAKE.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const dir = 'tmp/dso11-labflow';
fs.rmSync(dir, { recursive: true, force: true });
const write = (file, text) =&gt; {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
};
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...args) =&gt; execFileSync('git', ['-C', dir, ...args], { env });
const commit = (msg) =&gt; { git('add', '-A'); git('-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', 'commit', '-qm', msg); };

write('docs/yeu-cau-bao-mat.md', '# Yêu cầu bảo mật&#92;n&#92;n- R3: sinh viên không xem được phiếu mượn của người khác.&#92;n');
write('docs/threat-model.md', '# Mô hình đe doạ&#92;n&#92;n(sẽ viết sau)&#92;n');
write('SECURITY.md', '');
write('CODEOWNERS', '/src/ @lab-lead&#92;n');
write('test/quyen.test.js', "// R3: sinh viên không xem được phiếu người khác&#92;n");
write('src/app.js', "console.log('LabFlow mini');&#92;n");
write('package-lock.json', JSON.stringify({
  name: 'labflow-mini', version: '0.1.0', lockfileVersion: 3,
  packages: {
    '': { name: 'labflow-mini', version: '0.1.0', dependencies: { 'demo-router': '^2.0.0' } },
    'node_modules/demo-router': { version: '2.1.0', dependencies: { 'demo-parse': '^1.0.0' } },
    'node_modules/demo-parse': { version: '1.0.3' },
  },
}, null, 2) + '&#92;n');

git('init', '-q', '-b', 'main');
// A FAKE token, assembled AT RUN TIME; committed once, then "removed" by the next commit
const fake = 'gh' + 'p_' + crypto.randomBytes(48).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 36);
write('src/config.js', &#96;export const token = '&#36;{fake}';&#92;n&#96;);
commit('them cau hinh');
write('src/config.js', 'export const token = process.env.LABFLOW_TOKEN;&#92;n');
commit('xoa token khoi ma');
console.log(&#96;đã tạo &#36;{dir}: &#36;{git('ls-files').toString().trim().split('&#92;n').length} tệp, &#36;{git('rev-list', '--count', 'HEAD').toString().trim()} commit&#96;);</code></pre>
<p>The map is data, not code, so a reviewer can argue with it. File <code>ssdf-map.yml</code>:</p>
<pre><code class="language-yaml"># Map "SSDF 1.1 task -&gt; evidence in the repo". The mapping is the team's choice, not NIST's.
- task: PO.1.2
  stage: yêu cầu
  file: docs/yeu-cau-bao-mat.md
  must_match: '^- R&#92;d+:'
- task: PW.1.1
  stage: thiết kế
  file: docs/threat-model.md
  must_match: '^&#92;| .+ &#92;| .+ &#92;|'
- task: PS.1.1
  stage: code
  file: CODEOWNERS
  must_match: '^/&#92;S+&#92;s+@&#92;S+'
- task: PW.8.2
  stage: build
  file: test/quyen.test.js
  must_match: 'assert&#92;.'
- task: PS.3.2
  stage: phát hành
  file: sbom.cdx.json
  must_match: '"bomFormat": "CycloneDX"'
- task: RV.1.3
  stage: vận hành
  file: SECURITY.md
  must_match: '@|https://'</code></pre>
<p>The checker, <code>03-soat-bang-chung.mjs</code>, has two modes:</p>
<pre><code class="language-javascript">// Ask the repo: is there evidence for each SSDF task we picked?
// "ton-tai" (exists): is the file there? "noi-dung" (content): does it also contain what it should?
import fs from 'node:fs';
import yaml from 'js-yaml';

const [dir, mode = 'ton-tai'] = process.argv.slice(2);
const map = yaml.load(fs.readFileSync(new URL('./ssdf-map.yml', import.meta.url), 'utf8'));
let ok = 0;
console.log(&#96;soát &#36;{dir} — chế độ &#36;{mode}&#96;);
for (const { task, stage, file, must_match } of map) {
  const full = &#96;&#36;{dir}/&#36;{file}&#96;;
  let status = 'CÓ';
  if (!fs.existsSync(full)) status = 'THIẾU';
  else if (mode === 'noi-dung' &amp;&amp; !new RegExp(must_match, 'm').test(fs.readFileSync(full, 'utf8'))) status = 'RỖNG';
  if (status === 'CÓ') ok++;
  console.log(&#96;&#36;{status.padEnd(6)}&#36;{task.padEnd(8)}&#36;{stage.padEnd(11)}&#36;{file}&#96;);
}
console.log(&#96;=&gt; &#36;{ok}/&#36;{map.length} việc có bằng chứng&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-1-sdlc/02-tao-du-an.mjs
node chay/dso-1-1-sdlc/03-soat-bang-chung.mjs tmp/dso11-labflow ton-tai
node chay/dso-1-1-sdlc/03-soat-bang-chung.mjs tmp/dso11-labflow noi-dung</code></pre>
<p>The first mode only asks whether the file exists. CÓ = present, THIẾU = missing:</p>
<div class="out">đã tạo tmp/dso11-labflow: 8 tệp, 2 commit
soát tmp/dso11-labflow — chế độ ton-tai
CÓ    PO.1.2  yêu cầu    docs/yeu-cau-bao-mat.md
CÓ    PW.1.1  thiết kế   docs/threat-model.md
CÓ    PS.1.1  code       CODEOWNERS
CÓ    PW.8.2  build      test/quyen.test.js
THIẾU PS.3.2  phát hành  sbom.cdx.json
CÓ    RV.1.3  vận hành   SECURITY.md
=&gt; 5/6 việc có bằng chứng</div>
<p>Five out of six, looking healthy. Now open the files. RỖNG = present but empty of substance:</p>
<div class="out">soát tmp/dso11-labflow — chế độ noi-dung
CÓ    PO.1.2  yêu cầu    docs/yeu-cau-bao-mat.md
RỖNG  PW.1.1  thiết kế   docs/threat-model.md
CÓ    PS.1.1  code       CODEOWNERS
RỖNG  PW.8.2  build      test/quyen.test.js
THIẾU PS.3.2  phát hành  sbom.cdx.json
RỖNG  RV.1.3  vận hành   SECURITY.md
=&gt; 2/6 việc có bằng chứng</div>
<p>Same repository, from 5 down to 2. The threat model says “will write later”, the permission test is a lone comment, and <code>SECURITY.md</code> is zero bytes. A <code>SECURITY.md</code> is the file that tells outsiders how to report a vulnerability to you, which is why we map it to RV.1.3. Note also what CODEOWNERS does <em>not</em> prove: it names a reviewer, but nothing forces the review unless the branch is protected with “require review from Code Owners”.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating a green evidence report as security.</strong> The stricter mode is still only a pattern match. Watch it being fooled by three meaningless lines (file <code>08-gia-bang-chung.mjs</code>, below). Use automation to find what is <em>missing</em>; let a person judge whether what is present is any good.</p></div>
<pre><code class="language-javascript">// Fooling the checker: three meaningless lines turn it "green". Works on a copy in tmp/.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const dir = 'tmp/dso11-fake';
fs.rmSync(dir, { recursive: true, force: true });
fs.cpSync('tmp/dso11-labflow', dir, { recursive: true });
fs.writeFileSync(&#96;&#36;{dir}/docs/threat-model.md&#96;, '| a | b |&#92;n');
fs.writeFileSync(&#96;&#36;{dir}/test/quyen.test.js&#96;, '// TODO: assert.&#92;n');
fs.writeFileSync(&#96;&#36;{dir}/SECURITY.md&#96;, '@&#92;n');
process.stdout.write(execFileSync('node', ['chay/dso-1-1-sdlc/03-soat-bang-chung.mjs', dir, 'noi-dung']));</code></pre>
<p>This run was made after step 3 had already added the SBOM file:</p>
<div class="out">soát tmp/dso11-fake — chế độ noi-dung
CÓ    PO.1.2  yêu cầu    docs/yeu-cau-bao-mat.md
CÓ    PW.1.1  thiết kế   docs/threat-model.md
CÓ    PS.1.1  code       CODEOWNERS
CÓ    PW.8.2  build      test/quyen.test.js
CÓ    PS.3.2  phát hành  sbom.cdx.json
CÓ    RV.1.3  vận hành   SECURITY.md
=&gt; 6/6 việc có bằng chứng</div>
<h3>Run it, step 3: one release, with proof you can verify</h3>
<p>The PS group asks for releases that can be verified and traced. An <strong>SBOM</strong> (software bill of materials) is the ingredient label on the packet: which components, which versions. A <strong>signature</strong> is a tamper seal: change one byte and it no longer matches. The flow we build:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Code · PW.7.2</span><span class="lz-t">gitleaks</span><span class="lz-d">Scan the whole history and keep the report.</span></div>
<div class="lz-step"><span class="lz-k">Release · PS.3.2</span><span class="lz-t">SBOM</span><span class="lz-d">List the components from the lockfile.</span></div>
<div class="lz-step"><span class="lz-k">Release · PS.2.1</span><span class="lz-t">Hash and sign</span><span class="lz-d">Fingerprint each file, sign the list: this is the integrity information we hand out.</span></div>
<div class="lz-step"><span class="lz-k">Deploy · recipient of PS.2.1</span><span class="lz-t">Verify</span><span class="lz-d">The receiver uses that information and refuses to deploy on any mismatch.</span></div></div>
<p>A neighbouring task is easy to confuse with this: <strong>PS.3.1</strong> asks you to securely archive the files and supporting data of <em>each release</em> (the evidence bundle included). Our demo does not do that: its bundle sits in <code>tmp/</code> and is overwritten by the next run.</p>
<p>File <code>04-goi-phat-hanh.mjs</code>. gitleaks here is the real program; the SBOM generator is ten lines of our own, not Syft or cdxgen. The <em>lockfile</em> (<code>package-lock.json</code>) is the file recording the exact installed versions.</p>
<pre><code class="language-javascript">// Evidence for ONE release: REAL gitleaks + a hand-written SBOM (not Syft) + hashes + an openssl signature.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const repo = 'tmp/dso11-labflow';
const rel = 'tmp/dso11-release';
fs.rmSync(rel, { recursive: true, force: true });
fs.mkdirSync(rel, { recursive: true });

// 1) code stage: scan the whole Git history
const scan = spawnSync('gitleaks', ['git', '--no-banner', '--redact', '--log-level', 'error',
  '--report-format', 'json', '--report-path', &#96;&#36;{rel}/gitleaks.json&#96;, repo], { encoding: 'utf8' });
const found = JSON.parse(fs.readFileSync(&#96;&#36;{rel}/gitleaks.json&#96;, 'utf8'));
console.log(&#96;gitleaks exit &#36;{scan.status}, &#36;{found.length} phát hiện&#96;);
for (const f of found) console.log(&#96;  &#36;{f.RuleID}  &#36;{f.File}:&#36;{f.StartLine}  commit "&#36;{f.Message}"  &#36;{f.Secret}&#96;);

// 2) release stage: a minimal SBOM from the lockfile
const lock = JSON.parse(fs.readFileSync(&#96;&#36;{repo}/package-lock.json&#96;, 'utf8'));
const components = Object.entries(lock.packages).filter(([k]) =&gt; k).map(([k, v]) =&gt; {
  const name = k.split('node_modules/').pop();
  return { type: 'library', name, version: v.version, purl: &#96;pkg:npm/&#36;{name}@&#36;{v.version}&#96; };
});
const sbom = JSON.stringify({ bomFormat: 'CycloneDX', specVersion: '1.6', version: 1, components }, null, 2) + '&#92;n';
fs.writeFileSync(&#96;&#36;{rel}/sbom.cdx.json&#96;, sbom);
fs.writeFileSync(&#96;&#36;{repo}/sbom.cdx.json&#96;, sbom);
console.log(&#96;SBOM: &#36;{components.map((c) =&gt; &#96;&#36;{c.name}@&#36;{c.version}&#96;).join(', ')}&#96;);

// 3) a list of hashes, then sign that list (demo key, lives in tmp/)
const lines = ['gitleaks.json', 'sbom.cdx.json'].map((f) =&gt;
  &#96;&#36;{crypto.createHash('sha256').update(fs.readFileSync(&#96;&#36;{rel}/&#36;{f}&#96;)).digest('hex')}  &#36;{f}&#96;);
fs.writeFileSync(&#96;&#36;{rel}/manifest.sha256&#96;, lines.join('&#92;n') + '&#92;n');
const ssl = (...a) =&gt; execFileSync('openssl', a, { stdio: ['ignore', 'pipe', 'pipe'] });
ssl('genpkey', '-algorithm', 'EC', '-pkeyopt', 'ec_paramgen_curve:P-256', '-out', &#96;&#36;{rel}/demo-key.pem&#96;);
ssl('pkey', '-in', &#96;&#36;{rel}/demo-key.pem&#96;, '-pubout', '-out', 'tmp/dso11-trusted-pub.pem');
ssl('dgst', '-sha256', '-sign', &#96;&#36;{rel}/demo-key.pem&#96;, '-out', &#96;&#36;{rel}/manifest.sig&#96;, &#96;&#36;{rel}/manifest.sha256&#96;);
fs.rmSync(&#96;&#36;{rel}/demo-key.pem&#96;);
console.log(&#96;đã ký: &#36;{fs.readdirSync(rel).sort().join(', ')}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-1-sdlc/04-goi-phat-hanh.mjs
node chay/dso-1-1-sdlc/03-soat-bang-chung.mjs tmp/dso11-labflow noi-dung</code></pre>
<p>“phát hiện” means finding. gitleaks exits with 1 because it found the token in the first commit, even though the current file no longer has it:</p>
<div class="out">gitleaks exit 1, 1 phát hiện
  github-pat  src/config.js:1  commit "them cau hinh"  REDACTED
SBOM: demo-router@2.1.0, demo-parse@1.0.3
đã ký: gitleaks.json, manifest.sha256, manifest.sig, sbom.cdx.json
soát tmp/dso11-labflow — chế độ noi-dung
CÓ    PO.1.2  yêu cầu    docs/yeu-cau-bao-mat.md
RỖNG  PW.1.1  thiết kế   docs/threat-model.md
CÓ    PS.1.1  code       CODEOWNERS
RỖNG  PW.8.2  build      test/quyen.test.js
CÓ    PS.3.2  phát hành  sbom.cdx.json
RỖNG  RV.1.3  vận hành   SECURITY.md
=&gt; 3/6 việc có bằng chứng</div>
<div class="callout danger"><p>Our script records the finding and carries on, so that you can see all the steps. A real gate must stop here. And the order for a real leaked secret is: revoke or rotate it first, then clean history. Deleting the commit does not un-leak anything. Chapter 2 does this in full.</p></div>
<p>Now the deploy gate. First the correct version, <code>kiem-truoc-deploy.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Deploy-stage gate: the evidence must have a valid signature AND matching hashes.
set -euo pipefail
pub="$(cd "$(dirname "$2")" &amp;&amp; pwd)/$(basename "$2")"
cd "$1"

if ! openssl dgst -sha256 -verify "$pub" -signature manifest.sig manifest.sha256 &gt;/dev/null 2&gt;&amp;1; then
  echo "CHẶN: chữ ký của manifest không hợp lệ"
  exit 1
fi
while read -r want file; do
  got="$(openssl dgst -sha256 -r "$file" | cut -d ' ' -f 1)"
  if [ "$got" != "$want" ]; then
    echo "CHẶN: $file đã bị đổi sau khi ký"
    exit 1
  fi
done &lt; manifest.sha256
echo "CHO QUA: chữ ký và mã băm đều khớp"</code></pre>
<p>Then a version that looks reasonable and is wrong, <code>kiem-truoc-deploy-loi.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# BROKEN version: looks like a gate, blocks nothing
cd $1
openssl dgst -sha256 -verify $2 -signature manifest.sig manifest.sha256
echo "CHO QUA: tiếp tục deploy"</code></pre>
<p>The runner <code>05-cong-deploy.sh</code> feeds both with an intact bundle and tampered ones:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run the deploy gate on the bundle: intact -&gt; edited SBOM -&gt; the broken gate.
set -u
here="chay/dso-1-1-sdlc"
chmod +x "$here"/kiem-truoc-deploy*.sh
pub="$PWD/tmp/dso11-trusted-pub.pem"
rm -rf tmp/dso11-tampered tmp/dso11-badsig
cp -R tmp/dso11-release tmp/dso11-tampered
cp -R tmp/dso11-release tmp/dso11-badsig

echo "== 1. gói nguyên vẹn"
"$here"/kiem-truoc-deploy.sh tmp/dso11-release "$pub"; echo "exit $?"

echo "== 2. SBOM bị sửa sau khi ký"
printf ' &#92;n' &gt;&gt; tmp/dso11-tampered/sbom.cdx.json
"$here"/kiem-truoc-deploy.sh tmp/dso11-tampered "$pub"; echo "exit $?"

echo "== 3. manifest bị sửa, đưa cho bản cổng LỖI"
printf 'x&#92;n' &gt;&gt; tmp/dso11-badsig/manifest.sha256
"$here"/kiem-truoc-deploy-loi.sh tmp/dso11-badsig "$pub" 2&gt;/dev/null; echo "exit $?"

echo "== 4. shellcheck trên bản lỗi"
shellcheck -f gcc "$here"/kiem-truoc-deploy-loi.sh | sed "s|$here/||"
echo "== 5. shellcheck trên bản sửa"
shellcheck "$here"/kiem-truoc-deploy.sh; echo "exit $?"</code></pre>
<pre><code class="language-bash">chmod +x chay/dso-1-1-sdlc/05-cong-deploy.sh
./chay/dso-1-1-sdlc/05-cong-deploy.sh</code></pre>
<p>CHO QUA = allowed through, CHẶN = blocked:</p>
<div class="out">== 1. gói nguyên vẹn
CHO QUA: chữ ký và mã băm đều khớp
exit 0
== 2. SBOM bị sửa sau khi ký
CHẶN: sbom.cdx.json đã bị đổi sau khi ký
exit 1
== 3. manifest bị sửa, đưa cho bản cổng LỖI
Verification failure
CHO QUA: tiếp tục deploy
exit 0
== 4. shellcheck trên bản lỗi
kiem-truoc-deploy-loi.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
kiem-truoc-deploy-loi.sh:3:4: note: Double quote to prevent globbing and word splitting. [SC2086]
kiem-truoc-deploy-loi.sh:4:30: note: Double quote to prevent globbing and word splitting. [SC2086]
== 5. shellcheck trên bản sửa
exit 0</div>
<p>Look at block 3. openssl clearly said “Verification failure”, and the broken gate allowed the deploy anyway with exit code 0, because without <code>set -e</code> a failing command does not stop a bash script, and the last <code>echo</code> succeeds. shellcheck flags the quoting and the unchecked <code>cd</code> but says nothing about this. A linter cannot know your script was meant to be a gate; only a test with a bad input tells you that.</p>
<div class="callout warn"><p>Limits of this demo: the private key sits on the same machine that builds, and the public key must reach the deploy machine by a path the attacker cannot change (here it is kept outside the bundle). A valid signature says “unchanged since signing”, not “safe”: a bundle containing a leaked-secret finding is signed just as happily. Keyless signing and provenance are chapter 7.</p></div>
<h3>SAMM: how mature are we?</h3>
<p>SDL and SSDF tell you what good looks like. OWASP SAMM adds a scale, so you can say where you are and where to go next. Its stated mission is to give all kinds of organisations an effective and measurable way to analyse and improve their software security posture. The project page listed 2.2.0 as the latest version on 8 December 2026. The model has <strong>5 business functions</strong>, each with <strong>3 security practices</strong>:</p>
<table><thead><tr><th>Business function</th><th>Three practices</th></tr></thead><tbody><tr><td>Governance</td><td>Strategy &amp; Metrics · Policy &amp; Compliance · Education &amp; Guidance</td></tr>
<tr><td>Design</td><td>Threat Assessment · Security Requirements · Secure Architecture</td></tr>
<tr><td>Implementation</td><td>Secure Build · Secure Deployment · Defect Management</td></tr>
<tr><td>Verification</td><td>Architecture Assessment · Requirements-driven Testing · Security Testing</td></tr>
<tr><td>Operations</td><td>Incident Management · Environment Management · Operational Management</td></tr></tbody></table>
<p>Every practice has <strong>three maturity levels</strong>. Each level has a more demanding objective than the one before, and lower levels are typically easier to carry out and need less formality. Each practice is also split into two <strong>streams</strong> (two parallel tracks). Three examples, shortened from the SAMM pages:</p>
<table><thead><tr><th>Practice · stream</th><th>Level 1</th><th>Level 2</th><th>Level 3</th></tr></thead><tbody><tr><td>Secure Build · Build Process</td><td>A defined, repeatable build</td><td>Automated pipeline with security checks</td><td>Mandatory checks; non-compliant artifacts fail to build</td></tr>
<tr><td>Secure Build · Software Dependencies</td><td>A bill of materials, analysed when possible</td><td>Evaluate dependencies, react in time</td><td>Analyse them like your own code</td></tr>
<tr><td>Security Testing · Scalable Baseline</td><td>Use automated tools</td><td>Automation tailored to the application</td><td>Built into build and deploy</td></tr>
<tr><td>Security Testing · Deep Understanding</td><td>Manual testing of high-risk parts</td><td>Manual penetration testing</td><td>Security testing integrated into development</td></tr>
<tr><td>Threat Assessment · Threat Modeling</td><td>Best-effort, with diagrams and simple checklists</td><td>Standard training, process and tools</td><td>Optimise and automate continuously</td></tr></tbody></table>
<p>SAMM’s getting-started guide proposes six steps. It is a loop too: after rolling out, you assess again.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Prepare</span><span class="lz-d">Define scope and who takes part.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Assess</span><span class="lz-d">Score the current state.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Set the Target</span><span class="lz-d">Choose a target score.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Define the Plan</span><span class="lz-d">Draw the roadmap.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Implement</span><span class="lz-d">Do the activities.</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Roll Out</span><span class="lz-d">Make sure people really use them.</span></div></div>
<h3>Run it, step 4: score a team and pick one next step</h3>
<p>The official question files offer answers worth 0, 0.25, 0.5 and 1 (for example “No”, “Yes, for some applications”, “Yes, for at least half”, “Yes, for most or all”). We did <strong>not</strong> find the official toolbox formula in the pages we could read, so the way our script adds the numbers up is a convention of this lesson. For a real assessment, use the SAMM Toolbox. File <code>samm-labflow.yml</code>:</p>
<pre><code class="language-yaml"># LabFlow team's self-assessment (ASSUMED data, for practice).
# Each line: answers for levels 1, 2, 3. no / some / half / most
Threat Assessment:
  Application Risk Profile: [half, no, no]
  Threat Modeling: [some, no, no]
Secure Build:
  Build Process: [most, half, no]
  Software Dependencies: [some, no, no]
Security Testing:
  Scalable Baseline: [half, some, most]
  Deep Understanding: [no, no, no]</code></pre>
<p>And <code>06-samm.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION (not the real SAMM Toolbox). Answer values 0 / 0.25 / 0.5 / 1 follow
// github.com/owaspsamm/core (model/answer_sets). The AGGREGATION below is this lesson's convention:
// level = average of the 2 streams; practice score = sum of the 3 levels (0–3 scale).
import fs from 'node:fs';
import yaml from 'js-yaml';

const VALUE = { no: 0, some: 0.25, half: 0.5, most: 1 };
const data = yaml.load(fs.readFileSync(new URL('./samm-labflow.yml', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải SAMM Toolbox thật) — giá trị câu trả lời theo github.com/owaspsamm/core');
console.log('practice            M1    M2    M3    điểm  việc tiếp theo');
for (const [practice, streams] of Object.entries(data)) {
  const rows = Object.entries(streams);
  const levels = [0, 1, 2].map((i) =&gt; rows.reduce((sum, [, a]) =&gt; {
    if (!(a[i] in VALUE)) throw new Error(&#96;câu trả lời lạ: &#36;{a[i]}&#96;);
    return sum + VALUE[a[i]];
  }, 0) / rows.length);
  const score = levels.reduce((a, b) =&gt; a + b, 0);
  // next step: the LOWEST level not yet full, in the weaker stream
  const i = levels.findIndex((v) =&gt; v &lt; 1);
  const next = i &lt; 0 ? 'giữ nhịp' : &#96;M&#36;{i + 1} · &#36;{[...rows].sort((a, b) =&gt; VALUE[a[1][i]] - VALUE[b[1][i]])[0][0]}&#96;;
  console.log(&#96;&#36;{practice.padEnd(20)}&#36;{levels.map((v) =&gt; v.toFixed(2).padEnd(6)).join('')}&#36;{score.toFixed(2).padEnd(6)}&#36;{next}&#96;);
  for (const [name, a] of rows) {
    if (VALUE[a[2]] &gt; VALUE[a[0]] || VALUE[a[1]] &gt; VALUE[a[0]]) console.log(&#96;  ⚠ &#36;{name}: mức cao được chấm cao hơn mức 1 — kiểm lại bằng chứng&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-1-sdlc/06-samm.mjs</code></pre>
<p>Columns: M1–M3 are the three levels, “điểm” is the score, “việc tiếp theo” is the suggested next step. The ⚠ line says a higher level was scored above level 1, so check the proof:</p>
<div class="out">MÔ PHỎNG (không phải SAMM Toolbox thật) — giá trị câu trả lời theo github.com/owaspsamm/core
practice            M1    M2    M3    điểm  việc tiếp theo
Threat Assessment   0.38  0.00  0.00  0.38  M1 · Threat Modeling
Secure Build        0.63  0.25  0.00  0.88  M1 · Software Dependencies
Security Testing    0.25  0.13  0.50  0.88  M1 · Deep Understanding
  ⚠ Scalable Baseline: mức cao được chấm cao hơn mức 1 — kiểm lại bằng chứng</div>
<p>Two rows both score 0.88 and are not the same team at all. Secure Build is built from the bottom: level 1 mostly there, level 2 begun. Security Testing has a shiny level 3 (scans wired into the pipeline) on a weak level 1, with no manual testing anywhere. One number hides the shape, so always report the levels, not only the total.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — aiming for level 3 everywhere, or reading a score as “we are safe”.</strong> A maturity score measures how consistently activities are done, not how many holes your code has. A three-person student team does not need what a bank needs. Pick the target from your risk (what data, who is hurt), then raise one or two weak practices at a time.</p></div>
<h3>Putting the stages into a workflow file</h3>
<p>In CI (continuous integration — a server that builds and checks every change) the stages become jobs, and <code>needs</code> fixes their order. This is a deliberately small skeleton for a Node.js repository that already has tests and a real lockfile. Which tool goes where, and what blocks a merge, is <a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">lesson 1.2</a>.</p>
<pre><code class="language-yaml">name: lifecycle
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  code:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - run: npm ci --ignore-scripts
      - run: node --test
  build:
    needs: code
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - run: npm ci --ignore-scripts
      - run: npm sbom --sbom-format cyclonedx &gt; sbom.cdx.json
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: sbom-&#36;{{ github.sha }}
          path: sbom.cdx.json
          if-no-files-found: error
  gate:
    needs: [code, build]
    if: always()
    runs-on: ubuntu-24.04
    steps:
      - env:
          CODE: &#36;{{ needs.code.result }}
          BUILD: &#36;{{ needs.build.result }}
        run: test "$CODE" = success &amp;&amp; test "$BUILD" = success</code></pre>
<p>Do not read the job names as the six stages. They are a minimal grouping that covers only part of code and build: in the table above, tests belong to Build and the SBOM to Deploy, while here <code>node --test</code> runs in job <code>code</code> and the SBOM is produced in job <code>build</code>. The table says which question belongs to which stage; the file only says what runs before what. Job <code>gate</code> is not a stage at all: it sums up the other two.</p>
<p><code>upload-artifact</code> keeps <code>sbom.cdx.json</code> after the runner is gone, under a name carrying the commit SHA, and fails if the file is missing. An artifact still expires according to the repository’s retention setting, so for a real release also attach the SBOM to the release or put it in your own archive (PS.3.1).</p>
<p>Actions are pinned to a full commit SHA (an identifier that cannot be moved, unlike a tag), the token only reads, and <code>npm ci --ignore-scripts</code> installs exactly what the lockfile says without running install scripts. If one of your packages needs its install script, that step will need adjusting. <code>npm sbom</code> is built into current npm. Check the file with <code>07-workflow.mjs</code>. It also runs the command of <code>gate</code> with good and bad results (a local run of that one line, not of GitHub):</p>
<pre><code class="language-javascript">// Check the workflow printed in the lesson: parse with js-yaml, then run the REAL actionlint.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { spawnSync } from 'node:child_process';

const file = 'chay/dso-1-1-sdlc/lifecycle.yml';
const wf = yaml.load(fs.readFileSync(file, 'utf8'));
console.log(&#96;khoá cấp cao: &#36;{Object.keys(wf).join(', ')}&#96;);
for (const [name, job] of Object.entries(wf.jobs)) console.log(&#96;job &#36;{name}: needs=&#36;{job.needs ?? '-'}, &#36;{job.steps.length} bước&#96;);
const r = spawnSync('actionlint', ['-no-color', file], { encoding: 'utf8' });
console.log(&#96;actionlint exit &#36;{r.status}&#36;{r.stdout.trim() ? &#96;&#92;n&#36;{r.stdout.trim()}&#96; : ', không báo lỗi nào'}&#96;);

// Feed the gate bad input: run its exact run line with each pretend result
for (const [CODE, BUILD] of [['success', 'success'], ['failure', 'skipped'], ['success', 'failure']]) {
  const g = spawnSync('bash', ['-e', '-c', wf.jobs.gate.steps[0].run], { env: { ...process.env, CODE, BUILD } });
  console.log(&#96;gate với code=&#36;{CODE}, build=&#36;{BUILD}: exit &#36;{g.status}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-1-sdlc/07-workflow.mjs</code></pre>
<div class="out">khoá cấp cao: name, on, permissions, jobs
job code: needs=-, 4 bước
job build: needs=code, 5 bước
job gate: needs=code,build, 1 bước
actionlint exit 0, không báo lỗi nào
gate với code=success, build=success: exit 0
gate với code=failure, build=skipped: exit 1
gate với code=success, build=failure: exit 1</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub runner) — on your machine you should see:</strong> after pushing the file to <code>.github/workflows/lifecycle.yml</code> in your own repository, job <code>build</code> starts only after <code>code</code> succeeds. Done when: a pull request with a failing test shows <code>build</code> as skipped. Job <code>gate</code> should be red in that pull request.</p></div>
<div class="callout danger"><p><strong>Do not make only <code>build</code> a required check.</strong> GitHub reports a skipped job as “Success”, and its documentation warns that a job skipped because the job it depends on failed may not block merging. So with failing tests, <code>code</code> is red, <code>build</code> is skipped, and a rule requiring only <code>build</code> can still let the merge through. Require <code>gate</code>: <code>if: always()</code> makes it run whatever happened before, and it fails unless both results are <code>success</code>. Requiring <code>code</code> (the job that really turns red) also stops failing tests, but not a failure in <code>build</code>.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Test fails</span><span class="lz-t">code: failure</span><span class="lz-d">The job that really turns red.</span></div>
<div class="lz-step"><span class="lz-k">Because of needs</span><span class="lz-t">build: skipped</span><span class="lz-d">Never ran; requiring only this one is not enough.</span></div>
<div class="lz-step"><span class="lz-k">if: always()</span><span class="lz-t">gate: failure</span><span class="lz-d">Still runs, reads both results, blocks the merge when required.</span></div></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — quality gates</a>: required checks and rulesets are what turn a red job into a blocked merge.</p></div>
<h3>Real incidents, read through the frameworks</h3>
<p>Think like the attacker for a moment: they do not attack your strongest stage. If your code review is strict, they go for a library, a build script or the CI server. The frameworks help because they force you to look at every link. The codes in the last column are this lesson’s reading, not an official classification.</p>
<table><thead><tr><th>Incident</th><th>What happened</th><th>Lesson</th><th>SSDF</th></tr></thead><tbody><tr><td>Codecov, 2021</td><td>A downloaded upload script was altered to send CI environment variables out.</td><td>Verify what you download; rotate secrets after exposure.</td><td>PO.3, PO.5</td></tr>
<tr><td>Log4Shell, CVE-2021-44228</td><td>Remote code execution through JNDI lookup in the Log4j 2 logging library.</td><td>You must be able to answer “where do we use it?”.</td><td>PS.3.2, RV.1.1</td></tr>
<tr><td>xz-utils, CVE-2024-3094</td><td>A backdoor in upstream releases of xz/liblzma, noticed because ssh logins used unusual CPU.</td><td>Trusted components still need checking and watching.</td><td>PW.4, RV.1</td></tr>
<tr><td>tj-actions/changed-files, CVE-2025-30066</td><td>A popular action was injected with code that exposed secrets in CI logs.</td><td>Pin actions by SHA.</td><td>PO.3.2</td></tr>
<tr><td>Jenkins, CVE-2024-23897</td><td>The built-in CLI allowed arbitrary files on the controller to be read, possibly leading to remote code execution.</td><td>The CI tool is software too: patch it by its advisories.</td><td>PO.3.2</td></tr></tbody></table>
<div class="note-ct"><p><strong>From cuongthai.com, 10 October 2026.</strong> Tests and development ran on a personal machine with the real storage (R2) key, so test junk landed in the production bucket and 98 files had to be cleaned by hand; an automated run also sent a real report email and caused dozens of bounces to fake addresses. The fix was a storage and email sandbox outside production, switched on automatically for tests. No attacker was involved. In SSDF words this is PO.5.1: separate and protect each environment.</p></div>
<h3>How companies do it</h3>
<ul><li>A framework is chosen by the organisation or demanded by a customer. A project team usually receives a shorter internal checklist derived from it, not the original document.</li><li>A <strong>security champion</strong> (a developer in the team who is the contact point for security) keeps the checklist alive. Lesson 1.4 covers the role.</li><li>Gates usually block only serious problems; the rest become warnings with an owner. An exception has an expiry date and a named approver.</li><li>Evidence for audits (for example ISO 27001, a security management standard, or a SOC 2 report from an independent auditor) is best collected by the pipeline itself: scan reports, SBOM, signatures, approval records per release.</li><li>In outsourcing work such as at FPT Software, expect the rules to differ per project and the CI tool too (Jenkins, GitLab, Azure DevOps…). The questions stay the same when the syntax changes. This is a general expectation, not a statement about any specific company’s internal process.</li></ul>
<p>Your first week as a DevOps intern: you will probably be shown a pipeline and a document. A useful move is to write a two-column note, “stage → check that exists today”, and ask your mentor about the empty rows. Ask, do not switch on new gates by yourself.</p>
<h3>cuongthai.com today, and when this is too much</h3>
<p>The site runs on one VPS with Docker Compose. Images are built on a home machine, pushed to a registry (GHCR) and pulled by the server through a script, <code>deploy-nha.sh</code>. Placed on the six stages:</p>
<table><thead><tr><th>Stage</th><th>What exists</th><th>Question still open</th></tr></thead><tbody><tr><td>Requirements and design</td><td>Not described in our sources</td><td>Is there a written list of what must never happen?</td></tr>
<tr><td>Code</td><td>GitHub Actions runs lint and type checking</td><td>Would a committed secret be caught?</td></tr>
<tr><td>Build</td><td>Build on the home machine</td><td>Who can touch that machine? Is the image’s content listed?</td></tr>
<tr><td>Deploy</td><td>One manual script; a smoke test that fails the deploy on a 404; secrets in <code>.env</code> on the VPS</td><td>Does the server verify which image it runs?</td></tr>
<tr><td>Operate</td><td>A weekly disk clean-up job; storage and email sandbox outside production</td><td>How would an outsider report a vulnerability?</td></tr></tbody></table>
<p>For a one-person project, running a full SAMM assessment or writing documents for all 19 SSDF practices would cost more than it returns. A single page with those six rows, one fix per month, is enough. The formal machinery is worth it when several people release, when a customer or a law asks for evidence, or when you hold data that would seriously hurt people if leaked.</p>
<h3>Interview questions you should expect</h3>
<div class="callout ok"><p><strong>Intern/fresher — What is shift left, with one example?</strong></p><p><em>Sample answer:</em> Move checks earlier. For example, scan for secrets before commit and in the pull request instead of finding them after release.</p><p><em>Follow-up “why”:</em> Does shift left mean we can drop monitoring? No: new CVEs appear for code that has not changed.</p><p><em>Common mistake:</em> “It means developers do the security team’s job.”</p></div>
<div class="callout ok"><p><strong>Intern/fresher — Name a check for each stage of the lifecycle.</strong></p><p><em>Sample answer:</em> Security requirements, threat modelling, secret scanning and SAST, SCA and tests, signature and configuration checks, monitoring and patching.</p><p><em>Follow-up “why”:</em> Which one cannot be automated well? Design review and business-logic rules: someone must know what the product should allow.</p><p><em>Common mistake:</em> Listing tool names only, with no stage and no purpose.</p></div>
<div class="callout ok"><p><strong>1–2 years — What is the difference between SSDF and SAMM?</strong></p><p><em>Sample answer:</em> SSDF lists outcomes and tasks to integrate into your SDLC. SAMM is a maturity model: it scores practices on levels so you can set a target and a roadmap. They can be used together; SSDF tables even reference SAMM.</p><p><em>Follow-up “why”:</em> Which would you start with in a small team? Pick a few risks first, use SSDF codes to name the tasks, assess with SAMM only if you need to track progress.</p><p><em>Common mistake:</em> Saying either one is a tool, or that you “install” it.</p></div>
<div class="callout ok"><p><strong>3+ years — The customer demands SSDF alignment. How do you start?</strong></p><p><em>Sample answer:</em> Agree on scope, map what we already do to tasks, attach evidence per release, list gaps with risk, owner and date, and say plainly what we do not do.</p><p><em>Follow-up “why”:</em> How do you stop the evidence rotting? Generate it in the pipeline and sample it by hand from time to time.</p><p><em>Common mistake:</em> Ticking every task “yes” without proof. In an audit, an honest gap with a plan is much easier to defend.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>01-yeu-cau.mjs</code> on <code>./app.mjs</code>, then write <code>app-sua.mjs</code> and run it again.</li><li>Run <code>02</code> then <code>04</code> (04 creates the SBOM), then <code>03</code> in <code>noi-dung</code> mode. You should see 3/6.</li><li>In <code>tmp/dso11-labflow</code>, write real content: a threat table with the columns threat and control in <code>docs/threat-model.md</code>; a test using <code>node:assert</code> in <code>test/quyen.test.js</code>; a contact address in <code>SECURITY.md</code>. <code>src/app.js</code> there only prints one line, so the test imports <code>createApp</code> from <code>../../../chay/dso-1-1-sdlc/app-sua.mjs</code> (the app you fixed in step 1): start it, ask as sv1 for the slip of sv2, expect 404, close the server. Because <code>npm init -y</code> may mark the folder as CommonJS, also create <code>tmp/dso11-labflow/package.json</code> containing <code>{ "type": "module" }</code> so that <code>import</code> works. Then run the two commands below the list.<br><code>node --test tmp/dso11-labflow/test/quyen.test.js</code><br><code>node chay/dso-1-1-sdlc/03-soat-bang-chung.mjs tmp/dso11-labflow noi-dung</code></li><li>In <code>samm-labflow.yml</code>, change level 1 of Threat Modeling from <code>some</code> to <code>most</code> and run <code>06</code>.</li><li>On your own project (the one you registered in section 0), write six lines: stage → check today → one gap.</li></ol><p><strong>Done when:</strong> in step 3 the test reports pass 1, fail 0 and the checker prints the first output below; step 4 shows the line in the second output.</p></div>
<div class="out">soát tmp/dso11-labflow — chế độ noi-dung
CÓ    PO.1.2  yêu cầu    docs/yeu-cau-bao-mat.md
CÓ    PW.1.1  thiết kế   docs/threat-model.md
CÓ    PS.1.1  code       CODEOWNERS
CÓ    PW.8.2  build      test/quyen.test.js
CÓ    PS.3.2  phát hành  sbom.cdx.json
CÓ    RV.1.3  vận hành   SECURITY.md
=&gt; 6/6 việc có bằng chứng</div>
<div class="out">Threat Assessment   0.75  0.00  0.00  0.75  M1 · Application Risk Profile</div>
<h4>✅ Sample solution for step 3 (read only after you have tried)</h4>
<p>File <code>tmp/dso11-labflow/test/quyen.test.js</code>. It listens on 127.0.0.1 only, and also checks that sv1 can still read their own slip:</p>
<pre><code class="language-javascript">// R3: a student cannot read another person's loan slip. R2: their own slip still works.
import test from 'node:test';
import assert from 'node:assert';
import { createApp } from '../../../chay/dso-1-1-sdlc/app-sua.mjs';

test('sv1 không đọc được phiếu của sv2', async () =&gt; {
  const server = createApp();
  await new Promise((ok) =&gt; server.listen(20351, '127.0.0.1', ok));
  const get = (id) =&gt; fetch(&#96;http://127.0.0.1:20351/loans/&#36;{id}&#96;, { headers: { 'x-user': 'sv1' } });
  try {
    const res = await get(2); // slip 2 belongs to sv2
    assert.strictEqual(res.status, 404);
    const own = await get(1); // slip 1 is sv1's own
    assert.strictEqual(own.status, 200);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});</code></pre>
<p>The other two files, <code>docs/threat-model.md</code> then <code>SECURITY.md</code> (the address is fake):</p>
<pre><code class="language-text">| Mối đe doạ | Cách chặn |
|---|---|
| Sinh viên đổi số phiếu để đọc phiếu của bạn khác | Máy chủ kiểm chủ phiếu ở mỗi request |</code></pre>
<pre><code class="language-text"># Báo lỗ hổng

Gửi email tới security@example.invalid (địa chỉ giả để tập).</code></pre>
<pre><code class="language-bash">echo '{ "type": "module" }' &gt; tmp/dso11-labflow/package.json
node --test tmp/dso11-labflow/test/quyen.test.js</code></pre>
<p>Real output on the authoring machine (your timings will differ):</p>
<div class="out">✔ sv1 không đọc được phiếu của sv2 (22.455125ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 128.399</div>
<p>A test you have never seen fail proves little. Change <code>app-sua.mjs</code> to <code>app.mjs</code> in the import line: the test must turn red with <code>200 !== 404</code> (we ran this too). Then change it back.</p>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">SDLC</span><span class="v">The path of a change from idea to operation, repeated again and again.</span></div>
<div class="kv"><span class="k">SDL</span><span class="v">Microsoft’s published way of building security into the lifecycle.</span></div>
<div class="kv"><span class="k">SSDF</span><span class="v">NIST SP 800-218: groups PO, PS, PW, RV with coded practices and tasks.</span></div>
<div class="kv"><span class="k">SAMM</span><span class="v">OWASP model scoring 15 practices over three levels.</span></div>
<div class="kv"><span class="k">Shift left</span><span class="v">Run each check as early as it can give a useful answer.</span></div>
<div class="kv"><span class="k">Evidence</span><span class="v">A file or record that lets someone else check a claim.</span></div>
<div class="kv"><span class="k">Security requirement</span><span class="v">Who may or may not do what, with a result you can test.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>SDL says what work to do, SSDF says which outcomes to show, SAMM says how mature you are.</li><li>Six stages — requirements, design, code, build, deploy, operate — and each needs its own kind of check; operation feeds back to requirements.</li><li>A security requirement is useful only if it can fail.</li><li>A file that exists is not evidence, and a gate that was never fed bad input may block nothing.</li><li>A maturity score is a map for improvement, not a safety certificate; report levels, not just totals.</li><li>Match the weight of the process to the risk and the size of the team.</li></ul>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 — SSDF 1.1</span><span class="lc-sub">Read Table 1: every task with its examples. Look up one code instead of reading it all.</span></span>
</a>
<a class="link-card" href="https://owaspsamm.org/model/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OWASP SAMM — The model</span><span class="lc-sub">The 5 functions and 15 practices, with the activities of each level.</span></span>
</a>
<a class="link-card" href="https://owaspsamm.org/docs/getting-started/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">OWASP SAMM — Getting started</span><span class="lc-sub">The six steps from preparing to rolling out.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/securityengineering/sdl/practices" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Microsoft SDL practices</span><span class="lc-sub">The 10 practices, in Microsoft’s own words.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/compliance/assurance/assurance-microsoft-security-development-lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — SDL</span><span class="lc-sub">The five phases plus training and response.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">A practical guide to building a secure delivery pipeline.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Vòng đời phát triển an toàn</span>
<h2>Khung là danh sách câu hỏi, không phải công cụ để cài</h2>
<p class="lead">SDL, SSDF và OWASP SAMM nghe như ba tập tài liệu nặng nề. Nói đời thường, chúng trả lời ba câu: mỗi giai đoạn ta làm gì, những kết quả nào phải có, và hôm nay ta đang làm tốt tới đâu. Học xong bạn đặt được một phép kiểm lên từng giai đoạn của LabFlow và chỉ ra được tệp chứng minh việc đó.</p>
<h3>Vì sao lại cần “khung”</h3>
<p>Hãy hình dung nhà bạn đang xây. <strong>Quy trình thi công</strong> nói việc gì làm trước làm sau: bản vẽ, móng, tường, điện. <strong>Tiêu chuẩn nghiệm thu</strong> nói lúc bàn giao điều gì phải đúng: điện có cầu dao, mái không dột. <strong>Đợt kiểm định định kỳ</strong> thì chấm điểm: điện tốt, thoát nước yếu, sửa thoát nước trước. Bảo mật phần mềm cũng có đúng ba loại giấy tờ đó.</p>
<p>Một <strong>framework</strong> (khung) là danh sách đã được thống nhất và viết ra về việc cần làm hoặc kết quả cần đạt. Nó không chạy gì, không quét gì. Giá trị của nó là hai người chưa từng gặp nhau vẫn nói cùng một thứ tiếng: đội của bạn, và khách hàng đang hỏi “các anh chị làm phần mềm an toàn bằng cách nào?”.</p>
<table><thead><tr><th>Tên</th><th>Ai ban hành</th><th>Câu hỏi nó trả lời</th><th>Liên tưởng xây nhà</th></tr></thead><tbody><tr><td><strong>SDL</strong> (Security Development Lifecycle — vòng đời phát triển an toàn)</td><td>Microsoft</td><td>Trong lúc làm phần mềm thì làm những việc bảo mật nào?</td><td>Quy trình thi công</td></tr>
<tr><td><strong>SSDF</strong> (Secure Software Development Framework — khung phát triển phần mềm an toàn)</td><td>NIST, viện tiêu chuẩn Mỹ (SP 800-218)</td><td>Một tổ chức phải trưng ra được những kết quả nào?</td><td>Tiêu chuẩn nghiệm thu</td></tr>
<tr><td><strong>SAMM</strong> (Software Assurance Maturity Model — mô hình độ trưởng thành về bảo đảm phần mềm)</td><td>OWASP</td><td>Ta đang trưởng thành tới đâu, cải thiện gì tiếp theo?</td><td>Kiểm định có chấm điểm</td></tr></tbody></table>
<p>Cái tên thứ tư bạn sẽ gặp là <strong>OWASP DevSecOps Guideline</strong> (hướng dẫn DevSecOps): nó giải thích cách dựng và vận hành một đường ống giao phần mềm an toàn với bộ công cụ không thiên vị nhà cung cấp. Trang dự án ghi đây là dự án <em>incubator</em> (còn ở giai đoạn ấp ủ), nên hãy đọc như sách hướng dẫn thực hành, đừng coi là tiêu chuẩn.</p>
<div class="callout warn"><p><strong>Một tình huống bạn hoàn toàn có thể gặp khi OJT (thực tập tại doanh nghiệp).</strong> Đây là ví dụ giả định, không phải dự án thật: khách hàng gửi một bảng tính có các dòng như “Describe your secure development lifecycle” (mô tả vòng đời phát triển an toàn của các bạn) và “How do you handle reported vulnerabilities?” (có người báo lỗ hổng thì xử lý ra sao). Không ai bắt bạn tự nghĩ ra bảo mật từ đầu. Việc cần làm là ghép những gì đội đang thật sự làm vào câu hỏi của họ, kèm bằng chứng. Biết từ vựng của khung là cách một người mới có ích ngay ở đây.</p></div>
<h3>Sáu giai đoạn, mỗi giai đoạn một loại kiểm tra</h3>
<p><strong>SDLC</strong> (software development life cycle — vòng đời phát triển phần mềm) là con đường một thay đổi đi từ ý tưởng tới hệ thống đang chạy. Ta chia nó làm sáu giai đoạn. Cách chia này là quy ước để dạy: ba khung chia khác nhau, và ở đội Agile thì cả sáu lặp lại trong mỗi sprint (đợt làm việc ngắn).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Giai đoạn 1</span><span class="lz-t">Yêu cầu</span><span class="lz-d">Viết ra điều gì tuyệt đối không được xảy ra.</span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 2</span><span class="lz-t">Thiết kế</span><span class="lz-d">Tìm chỗ yếu trên bản vẽ, khi chưa có mã.</span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 3</span><span class="lz-t">Code</span><span class="lz-d">Review và quét thứ con người gõ ra.</span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 4</span><span class="lz-t">Build</span><span class="lz-d">Kiểm thứ kéo từ ngoài vào, rồi test thứ dựng ra.</span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 5</span><span class="lz-t">Deploy</span><span class="lz-d">Chỉ đưa lên thứ đã xác minh, cấu hình an toàn.</span></div>
<div class="lz-step"><span class="lz-k">Giai đoạn 6</span><span class="lz-t">Vận hành</span><span class="lz-d">Theo dõi, nhận báo cáo, vá, rút bài học.</span></div></div>
<p>Hãy coi bảng dưới là xương sống của cả khoá. Hình ảnh nhà máy: thay vì một người kiểm đứng ở cổng xuất kho, mỗi trạm trên dây chuyền có một bước kiểm nhỏ. <em>Shift left</em> (dịch trái — kiểm sớm hơn) nghĩa là phát hiện con ốc lỏng ngay lúc lắp, không phải lúc khách đã lái xe đi.</p>
<table><thead><tr><th>Giai đoạn</th><th>Loại kiểm tra</th><th>Trên LabFlow</th><th>Mã SSDF</th><th>Học kỹ ở</th></tr></thead><tbody><tr><td>Yêu cầu</td><td>Yêu cầu bảo mật có tiêu chí đạt/hỏng</td><td>Sinh viên không được xem phiếu mượn của bạn khác</td><td>PO.1, PO.4</td><td>bài này</td></tr>
<tr><td>Thiết kế</td><td>Mô hình hoá mối đe doạ, review thiết kế</td><td>Ai giả được số liệu cảm biến IoT?</td><td>PW.1, PW.2</td><td>sẽ học kỹ ở <a href="/courses/threat-modeling">Threat Modeling</a> (đang soạn)</td></tr>
<tr><td>Code</td><td>Quét bí mật, SAST, review mã</td><td>Không token trong Git; không ghép chuỗi SQL</td><td>PS.1, PW.5, PW.7</td><td>chương 2 và 3</td></tr>
<tr><td>Build</td><td>SCA, test, quét ảnh và IaC</td><td>Gói npm, Maven đang dùng có lỗ hổng đã công bố?</td><td>PO.3, PW.4, PW.6, PW.8</td><td>chương 4 và 5</td></tr>
<tr><td>Deploy</td><td>SBOM, kiểm chữ ký, cấu hình mặc định an toàn, DAST trên bản tạm</td><td>Máy chủ có đang chạy đúng ảnh mình đã dựng?</td><td>PS.2, PS.3, PW.9</td><td>chương 6, 7, 9</td></tr>
<tr><td>Vận hành</td><td>Giám sát, nhận báo cáo lỗ hổng, hạn vá</td><td>Có CVE mới: ta có dính không?</td><td>RV.1, RV.2, RV.3</td><td>chương 10</td></tr></tbody></table>
<p>Giải thích nhanh, vì bảng dùng trước khi tới chương của chúng. <strong>SAST</strong> (phân tích tĩnh) đọc mã nguồn mà không chạy, như thầy giáo chấm bài. <strong>SCA</strong> (phân tích thành phần phần mềm) kiểm nguyên liệu mua ngoài: thư viện nào, phiên bản nào, lỗi nào đã biết. <strong>DAST</strong> (kiểm thử động) gõ cửa thật vào ứng dụng đang chạy. Chỉ chạy DAST vào hệ thống của chính bạn hoặc được phép bằng văn bản. <strong>CVE</strong> là mã định danh công khai cho một lỗ hổng cụ thể. <strong>IaC</strong> (infrastructure as code) là hạ tầng viết thành mã: máy chủ, mạng, quyền được khai trong tệp, nên review và quét được như mọi đoạn mã khác. <strong>SBOM</strong> (software bill of materials) là bảng kê thành phần của phần mềm, kèm phiên bản.</p>
<p>Bảng này không phải đường một chiều. Điều bạn học được lúc vận hành quay lại giai đoạn đầu thành yêu cầu mới hoặc test mới. Chính mũi tên quay về đó làm nên “vòng đời”, khác với một danh sách chạy một lần rồi thôi.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vận hành phát hiện</div><div class="lz-nsub">Một người dùng báo: mở phiếu thấy dữ liệu của người khác.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vá đúng chỗ đó</div><div class="lz-nsub">Thêm kiểm quyền sở hữu rồi phát hành.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi vì sao lọt được</div><div class="lz-nsub">Không yêu cầu nào nói ai được đọc phiếu, nên chẳng ai test.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đưa ngược lại</div><div class="lz-nsub">Viết yêu cầu, thêm test, rà các route tương tự.</div></div></div></div>
<h3>Chạy thử bước 1: biến yêu cầu thành phép kiểm</h3>
<p>“Hệ thống phải an toàn” là câu không bao giờ hỏng được, nên chẳng giúp gì. Một yêu cầu bảo mật dùng được phải nêu <strong>ai</strong>, <strong>làm gì</strong> và <strong>kết quả mong đợi</strong>. LabFlow có bốn yêu cầu cho phiếu mượn, R1 tới R4. Lỗi ta cài sẵn là <strong>IDOR</strong> (tham chiếu trực tiếp không an toàn): đổi con số trên địa chỉ là đọc được bản ghi của người khác.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bảo mật web 3.1 — IDOR / BOLA</a> và <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">3.4 — tự động test phân quyền</a>: máy chủ phải kiểm quyền sở hữu ở mọi request, và phép kiểm đó đáng có test riêng. Ở đây ta chỉ dùng nó để thấy một yêu cầu “sống” ở đâu trong vòng đời.</p></div>
<p>Dựng thư mục làm việc một lần. Bạn cần Node 22.18 trở lên, Git, OpenSSL, gitleaks, shellcheck và actionlint (cách cài ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab</a>). Máy Windows thì chạy tất cả trong WSL.</p>
<pre><code class="language-bash">mkdir -p dso11/chay/dso-1-1-sdlc dso11/tmp
cd dso11
npm init -y
npm install js-yaml@4</code></pre>
<p>Lưu mọi tệp dưới đây vào <code>chay/dso-1-1-sdlc/</code> đúng tên ghi kèm, và luôn chạy lệnh khi đang đứng ở thư mục <code>dso11</code>. Đầu tiên là ứng dụng, <code>app.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow mini: xem phiếu mượn thiết bị. Dữ liệu GIẢ, đăng nhập GIẢ bằng header x-user.
import http from 'node:http';

const users = { sv1: { role: 'student' }, sv2: { role: 'student' }, ql1: { role: 'manager' } };
const loans = { 1: { id: 1, owner: 'sv1', item: 'Oscilloscope' }, 2: { id: 2, owner: 'sv2', item: 'Raspberry Pi' } };

export function createApp() {
  return http.createServer((req, res) =&gt; {
    const send = (code, body) =&gt; { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
    const user = req.headers['x-user'];
    if (!users[user]) return send(401, { error: 'login required' });
    const m = req.url.match(/^&#92;/loans&#92;/(&#92;d+)$/);
    const loan = m &amp;&amp; loans[m[1]];
    if (!loan) return send(404, { error: 'not found' });
    // LỖI (IDOR): đã đăng nhập là xem được phiếu của bất kỳ ai
    return send(200, loan);
  });
}</code></pre>
<p>Rồi tới yêu cầu viết thành phép kiểm, <code>01-yeu-cau.mjs</code>. Nó bật app chỉ trên 127.0.0.1, gửi bốn request, đóng server và thoát với mã 1 nếu có yêu cầu nào hỏng:</p>
<pre><code class="language-javascript">// Yêu cầu bảo mật viết thành phép kiểm chạy được. Chỉ gọi app của chính mình trên 127.0.0.1.
const file = process.argv[2] ?? './app.mjs';
const { createApp } = await import(new URL(file, import.meta.url));
const PORT = 20350;
const checks = [
  ['R1', 'chưa đăng nhập thì bị từ chối', null, 1, 401],
  ['R2', 'sinh viên xem được phiếu của mình', 'sv1', 1, 200],
  ['R3', 'sinh viên KHÔNG xem được phiếu người khác', 'sv1', 2, 404],
  ['R4', 'quản lý lab xem được mọi phiếu', 'ql1', 2, 200],
];
const server = createApp();
const timer = setTimeout(() =&gt; process.exit(2), 10_000);
let failed = 0;
try {
  await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
  console.log(&#96;kiểm &#36;{file}&#96;);
  for (const [id, text, user, loan, want] of checks) {
    const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT}/loans/&#36;{loan}&#96;, { headers: user ? { 'x-user': user } : {} });
    await res.arrayBuffer();
    const pass = res.status === want;
    if (!pass) failed++;
    console.log(&#96;&#36;{pass ? 'ĐẠT ' : 'HỎNG'} &#36;{id} &#36;{text} (muốn &#36;{want}, nhận &#36;{res.status})&#96;);
  }
} finally {
  server.closeAllConnections();
  server.close();
  clearTimeout(timer);
}
console.log(&#96;=&gt; &#36;{failed} yêu cầu hỏng, exit &#36;{failed ? 1 : 0}&#96;);
process.exitCode = failed ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/dso-1-1-sdlc/01-yeu-cau.mjs ./app.mjs</code></pre>
<p>Output trên máy soạn (macOS arm64, Node 26.8.1). ĐẠT là qua, HỎNG là trượt:</p>
<div class="out">kiểm ./app.mjs
ĐẠT  R1 chưa đăng nhập thì bị từ chối (muốn 401, nhận 401)
ĐẠT  R2 sinh viên xem được phiếu của mình (muốn 200, nhận 200)
HỎNG R3 sinh viên KHÔNG xem được phiếu người khác (muốn 404, nhận 200)
ĐẠT  R4 quản lý lab xem được mọi phiếu (muốn 200, nhận 200)
=&gt; 1 yêu cầu hỏng, exit 1</div>
<p>R3 hỏng: sinh viên sv1 đọc được phiếu số 2 vốn của sv2. Giờ chép <code>app.mjs</code> thành <code>app-sua.mjs</code> rồi thêm hai dòng này ngay trước <code>return send(200, loan);</code>:</p>
<pre><code class="language-javascript">    // SỬA: chỉ chủ phiếu hoặc quản lý; người khác nhận 404 như phiếu không tồn tại
    if (loan.owner !== user &amp;&amp; users[user].role !== 'manager') return send(404, { error: 'not found' });</code></pre>
<pre><code class="language-bash">node chay/dso-1-1-sdlc/01-yeu-cau.mjs ./app-sua.mjs</code></pre>
<div class="out">kiểm ./app-sua.mjs
ĐẠT  R1 chưa đăng nhập thì bị từ chối (muốn 401, nhận 401)
ĐẠT  R2 sinh viên xem được phiếu của mình (muốn 200, nhận 200)
ĐẠT  R3 sinh viên KHÔNG xem được phiếu người khác (muốn 404, nhận 404)
ĐẠT  R4 quản lý lab xem được mọi phiếu (muốn 200, nhận 200)
=&gt; 0 yêu cầu hỏng, exit 0</div>
<p>Để ý R2 và R4. Một bản “vá” chặn sạch mọi người vẫn qua được R3 nhưng làm hỏng sản phẩm. Yêu cầu bảo mật phải đi theo cặp: cái gì phải bị từ chối, và cái gì vẫn phải chạy.</p>
<h3>Giai đoạn thiết kế: sửa rẻ nhất, bị bỏ qua nhiều nhất</h3>
<p>Lúc thiết kế chưa có mã để quét. Phép kiểm là con người nhìn bản vẽ và hỏi chuyện gì có thể hỏng. <strong>Threat model</strong> (mô hình mối đe doạ) là cuộc trò chuyện đó được viết lại: ta bảo vệ cái gì, ai có thể tấn công, qua cửa nào, và ta làm gì. Máy quét không thể nói cho bạn biết thiết kế đang để thiết bị nào cũng tự xưng được là cảm biến nào, vì chẳng dòng mã nào “sai”.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Bảo mật web 0.2 — mô hình hoá mối đe doạ trong 20 phút</a>: chỉ 20 phút mô hình hoá mối đe doạ cũng đã đáng làm. Phương pháp đầy đủ sẽ học kỹ ở khoá <a href="/courses/threat-modeling">Threat Modeling & Secure Design</a> (đang soạn). Khoá DevSecOps chỉ mô hình hoá mối đe doạ của chính đường ống.</p></div>
<p>Nếu đội bỏ qua bước review thiết kế thì sao? Hôm đó chẳng có gì chuyển đỏ. Giá phải trả hiện ra sau, khi muốn sửa thì phải đổi cùng lúc bảng dữ liệu, API và app di động. Bài không đưa ra hệ số “đắt gấp mấy lần”: không có nguồn nào kiểm được.</p>
<h3>SDL: quy trình của chính Microsoft, được công bố ra</h3>
<p>Microsoft cho biết SDL là một phần trong cách họ làm phần mềm từ năm 2004 (xem <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">bài 0.8</a>). Bạn sẽ gặp nó dưới hai hình dạng. Tài liệu tuân thủ của Microsoft mô tả <strong>năm giai đoạn lõi cộng hai hoạt động hỗ trợ</strong>:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Hỗ trợ</span><span class="lz-v"><strong>Training</strong> (đào tạo) — dạy trước rồi mới đòi làm đúng.</span></div>
<div class="lz-layer"><span class="lz-k">Giai đoạn 1</span><span class="lz-v"><strong>Requirements</strong> (yêu cầu)</span></div>
<div class="lz-layer"><span class="lz-k">Giai đoạn 2</span><span class="lz-v"><strong>Design</strong> (thiết kế)</span></div>
<div class="lz-layer"><span class="lz-k">Giai đoạn 3</span><span class="lz-v"><strong>Implementation</strong> (hiện thực, viết mã)</span></div>
<div class="lz-layer"><span class="lz-k">Giai đoạn 4</span><span class="lz-v"><strong>Verification</strong> (kiểm chứng)</span></div>
<div class="lz-layer"><span class="lz-k">Giai đoạn 5</span><span class="lz-v"><strong>Release</strong> (phát hành)</span></div>
<div class="lz-layer"><span class="lz-k">Hỗ trợ</span><span class="lz-v"><strong>Response</strong> (ứng phó) — làm gì khi phát hành rồi mới thấy lỗi.</span></div></div>
<p>Trang SDL hiện hành thì trình bày thành <strong>10 practice</strong> (thực hành) thay vì một chuỗi giai đoạn. Trang đọc ngày 08/12/2026:</p>
<table><thead><tr><th>#</th><th>Tên gốc</th><th>Nói đời thường</th></tr></thead><tbody><tr><td>1</td><td>Establish security standards, metrics, and governance</td><td>Chốt luật, cách đo, ai quyết.</td></tr>
<tr><td>2</td><td>Require use of proven security features, languages, and frameworks</td><td>Đừng tự chế đăng nhập hay mã hoá.</td></tr>
<tr><td>3</td><td>Perform security design review and threat modeling</td><td>Tấn công bản vẽ trước.</td></tr>
<tr><td>4</td><td>Define and use cryptography standards</td><td>Một cách thống nhất để mã hoá, băm, giữ khoá.</td></tr>
<tr><td>5</td><td>Secure the software supply chain</td><td>Biết và kiểm thứ mình kéo vào.</td></tr>
<tr><td>6</td><td>Secure the engineering environment</td><td>Bảo vệ máy dev, CI (máy chủ tự build và kiểm mã), máy build.</td></tr>
<tr><td>7</td><td>Perform security testing</td><td>Nhiều loại kiểm thử, không chỉ một.</td></tr>
<tr><td>8</td><td>Ensure operational platform security</td><td>Máy chủ, nền tảng chạy cũng phải an toàn.</td></tr>
<tr><td>9</td><td>Implement security monitoring and response</td><td>Nhận ra tấn công và biết phải làm gì.</td></tr>
<tr><td>10</td><td>Provide security training</td><td>Dạy con người.</td></tr></tbody></table>
<h3>SSDF: bốn nhóm, và mỗi việc một mã số</h3>
<p>NIST công bố SSDF phiên bản 1.1 dưới số hiệu SP 800-218 vào tháng 2/2022. Lúc soạn bài, đây là bản hiện hành trên trang dự án của NIST; hãy mở trang đó kiểm lại trước khi trích số phiên bản. SSDF không bắt bạn theo mô hình phát triển nào: nó được thiết kế để lắp vào SDLC bạn đang có. NIST cũng nói các practice của họ <em>outcome-based</em> (mô tả kết quả cần đạt) và mục đích <em>không phải</em> tạo ra một danh sách đánh dấu, mà làm nền cho cách tiếp cận theo rủi ro.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">PO</span><span class="lz-v"><strong>Prepare the Organization</strong> (chuẩn bị tổ chức) — người, quy trình, công cụ sẵn sàng trước dòng mã đầu tiên.</span></div>
<div class="lz-layer"><span class="lz-k">PS</span><span class="lz-v"><strong>Protect the Software</strong> (bảo vệ phần mềm) — không ai sửa trộm mã hay bản phát hành, và người dùng kiểm chứng được.</span></div>
<div class="lz-layer"><span class="lz-k">PW</span><span class="lz-v"><strong>Produce Well-Secured Software</strong> (làm ra phần mềm được bảo vệ tốt) — bản phát hành mang ít lỗ hổng nhất có thể.</span></div>
<div class="lz-layer"><span class="lz-k">RV</span><span class="lz-v"><strong>Respond to Vulnerabilities</strong> (ứng phó lỗ hổng) — tìm cái còn sót, sửa, và không để loại đó quay lại.</span></div></div>
<p>Bản 1.1 có 19 practice. Không có PW.3: nó đã được dời sang mục khác, còn số thứ tự được giữ nguyên để tài liệu cũ trỏ tới không bị lạc. Bạn không cần thuộc bảng này, chỉ cần biết tra một mã.</p>
<table><thead><tr><th>Mã</th><th>Tên chính thức</th><th>Nói đời thường</th></tr></thead><tbody><tr><td>PO.1</td><td>Define Security Requirements for Software Development</td><td>Viết ra yêu cầu bảo mật.</td></tr>
<tr><td>PO.2</td><td>Implement Roles and Responsibilities</td><td>Ai cũng biết phần việc của mình.</td></tr>
<tr><td>PO.3</td><td>Implement Supporting Toolchains</td><td>Tự động hoá bằng bộ công cụ.</td></tr>
<tr><td>PO.4</td><td>Define and Use Criteria for Software Security Checks</td><td>Định trước thế nào là “đạt”.</td></tr>
<tr><td>PO.5</td><td>Implement and Maintain Secure Environments for Software Development</td><td>Bảo vệ môi trường dev, build, test, phân phối.</td></tr>
<tr><td>PS.1</td><td>Protect All Forms of Code from Unauthorized Access and Tampering</td><td>Quyền tối thiểu với mã và cấu hình.</td></tr>
<tr><td>PS.2</td><td>Provide a Mechanism for Verifying Software Release Integrity</td><td>Người nhận kiểm được bản phát hành không bị sửa.</td></tr>
<tr><td>PS.3</td><td>Archive and Protect Each Software Release</td><td>Lưu từng bản phát hành cùng gốc gác thành phần.</td></tr>
<tr><td>PW.1</td><td>Design Software to Meet Security Requirements and Mitigate Security Risks</td><td>Thiết kế để chặn rủi ro.</td></tr>
<tr><td>PW.2</td><td>Review the Software Design to Verify Compliance with Security Requirements and Risk Information</td><td>Người khác review thiết kế.</td></tr>
<tr><td>PW.4</td><td>Reuse Existing, Well-Secured Software When Feasible Instead of Duplicating Functionality</td><td>Dùng lại thành phần tốt, và phải kiểm chúng.</td></tr>
<tr><td>PW.5</td><td>Create Source Code by Adhering to Secure Coding Practices</td><td>Viết mã theo quy tắc an toàn.</td></tr>
<tr><td>PW.6</td><td>Configure the Compilation, Interpreter, and Build Processes to Improve Executable Security</td><td>Cấu hình công cụ build cho an toàn.</td></tr>
<tr><td>PW.7</td><td>Review and/or Analyze Human-Readable Code to Identify Vulnerabilities and Verify Compliance with Security Requirements</td><td>Review và quét mã người đọc được.</td></tr>
<tr><td>PW.8</td><td>Test Executable Code to Identify Vulnerabilities and Verify Compliance with Security Requirements</td><td>Test chương trình khi nó chạy.</td></tr>
<tr><td>PW.9</td><td>Configure Software to Have Secure Settings by Default</td><td>Cài xong là an toàn sẵn.</td></tr>
<tr><td>RV.1</td><td>Identify and Confirm Vulnerabilities on an Ongoing Basis</td><td>Liên tục tìm và nghe báo cáo.</td></tr>
<tr><td>RV.2</td><td>Assess, Prioritize, and Remediate Vulnerabilities</td><td>Xếp hạng rồi sửa.</td></tr>
<tr><td>RV.3</td><td>Analyze Vulnerabilities to Identify Their Root Causes</td><td>Tìm vì sao nó xảy ra.</td></tr></tbody></table>
<p>Mỗi practice được mô tả bằng bốn phần: bản thân <strong>Practice</strong>, các <strong>Task</strong> (việc, ví dụ PO.4.1), <strong>Notional Implementation Examples</strong> (ví dụ gợi ý cách làm, không cái nào bắt buộc) và <strong>References</strong> (dẫn sang tài liệu khác, trong đó có OWASP SAMM). Lấy PO.4.1, “định tiêu chí cho các phép kiểm bảo mật và theo dõi suốt vòng đời”. Một ví dụ của nó là thêm tiêu chí bảo mật vào <em>Definition of Done</em> (định nghĩa “xong việc” của đội). Đội đồ án SWP391 làm được ngay tuần này, chỉ một dòng: “route nào trả dữ liệu cá nhân thì phải có test người khác bị từ chối”.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc bảng từ trên xuống như thứ tự phải làm.</strong> NIST ghi rõ thứ tự của practice, task và ví dụ không hàm ý trình tự thực hiện hay mức quan trọng. PO nằm đầu tài liệu, nhưng đội có thể bắt đầu ở rủi ro lớn nhất, ví dụ một bí mật đang nằm trong lịch sử Git (việc thuộc PS/RV). Cách tránh: tự xếp việc theo rủi ro, mã SSDF chỉ dùng làm nhãn.</p></div>
<h3>Chạy thử bước 2: hỏi kho mã xin bằng chứng</h3>
<p>“Bọn em có làm threat modeling” là một lời khẳng định. Một tệp ghi các mối đe doạ mới là <strong>evidence</strong> (bằng chứng). Ta chọn sáu task của SSDF, mỗi giai đoạn một, và chỉ tên tệp phải chứng minh nó. Trước hết dựng một kho nhỏ bằng <code>02-tao-du-an.mjs</code>. Nó cũng commit một token (chuỗi cấp quyền) giả rồi xoá ở commit sau; bước 3 sẽ cần tới.</p>
<pre><code class="language-javascript">// Dựng một kho LabFlow tí hon trong tmp/dso11-labflow. Mọi tên gói và token đều GIẢ.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const dir = 'tmp/dso11-labflow';
fs.rmSync(dir, { recursive: true, force: true });
const write = (file, text) =&gt; {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
};
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...args) =&gt; execFileSync('git', ['-C', dir, ...args], { env });
const commit = (msg) =&gt; { git('add', '-A'); git('-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', 'commit', '-qm', msg); };

write('docs/yeu-cau-bao-mat.md', '# Yêu cầu bảo mật&#92;n&#92;n- R3: sinh viên không xem được phiếu mượn của người khác.&#92;n');
write('docs/threat-model.md', '# Mô hình đe doạ&#92;n&#92;n(sẽ viết sau)&#92;n');
write('SECURITY.md', '');
write('CODEOWNERS', '/src/ @lab-lead&#92;n');
write('test/quyen.test.js', "// R3: sinh viên không xem được phiếu người khác&#92;n");
write('src/app.js', "console.log('LabFlow mini');&#92;n");
write('package-lock.json', JSON.stringify({
  name: 'labflow-mini', version: '0.1.0', lockfileVersion: 3,
  packages: {
    '': { name: 'labflow-mini', version: '0.1.0', dependencies: { 'demo-router': '^2.0.0' } },
    'node_modules/demo-router': { version: '2.1.0', dependencies: { 'demo-parse': '^1.0.0' } },
    'node_modules/demo-parse': { version: '1.0.3' },
  },
}, null, 2) + '&#92;n');

git('init', '-q', '-b', 'main');
// Token GIẢ, ghép LÚC CHẠY; commit một lần rồi "xoá" ở commit sau
const fake = 'gh' + 'p_' + crypto.randomBytes(48).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 36);
write('src/config.js', &#96;export const token = '&#36;{fake}';&#92;n&#96;);
commit('them cau hinh');
write('src/config.js', 'export const token = process.env.LABFLOW_TOKEN;&#92;n');
commit('xoa token khoi ma');
console.log(&#96;đã tạo &#36;{dir}: &#36;{git('ls-files').toString().trim().split('&#92;n').length} tệp, &#36;{git('rev-list', '--count', 'HEAD').toString().trim()} commit&#96;);</code></pre>
<p>Bảng ánh xạ là dữ liệu chứ không phải mã, để người review cãi lại được. Tệp <code>ssdf-map.yml</code>:</p>
<pre><code class="language-yaml"># Ánh xạ "SSDF 1.1 task -&gt; bằng chứng trong kho". Cách ánh xạ là của đội, không phải của NIST.
- task: PO.1.2
  stage: yêu cầu
  file: docs/yeu-cau-bao-mat.md
  must_match: '^- R&#92;d+:'
- task: PW.1.1
  stage: thiết kế
  file: docs/threat-model.md
  must_match: '^&#92;| .+ &#92;| .+ &#92;|'
- task: PS.1.1
  stage: code
  file: CODEOWNERS
  must_match: '^/&#92;S+&#92;s+@&#92;S+'
- task: PW.8.2
  stage: build
  file: test/quyen.test.js
  must_match: 'assert&#92;.'
- task: PS.3.2
  stage: phát hành
  file: sbom.cdx.json
  must_match: '"bomFormat": "CycloneDX"'
- task: RV.1.3
  stage: vận hành
  file: SECURITY.md
  must_match: '@|https://'</code></pre>
<p>Máy soát <code>03-soat-bang-chung.mjs</code> có hai chế độ:</p>
<pre><code class="language-javascript">// Hỏi kho mã: mỗi việc SSDF đã chọn có bằng chứng chưa?
// "ton-tai": chỉ hỏi tệp có đó không. "noi-dung": hỏi thêm tệp có chứa thứ cần có không.
import fs from 'node:fs';
import yaml from 'js-yaml';

const [dir, mode = 'ton-tai'] = process.argv.slice(2);
const map = yaml.load(fs.readFileSync(new URL('./ssdf-map.yml', import.meta.url), 'utf8'));
let ok = 0;
console.log(&#96;soát &#36;{dir} — chế độ &#36;{mode}&#96;);
for (const { task, stage, file, must_match } of map) {
  const full = &#96;&#36;{dir}/&#36;{file}&#96;;
  let status = 'CÓ';
  if (!fs.existsSync(full)) status = 'THIẾU';
  else if (mode === 'noi-dung' &amp;&amp; !new RegExp(must_match, 'm').test(fs.readFileSync(full, 'utf8'))) status = 'RỖNG';
  if (status === 'CÓ') ok++;
  console.log(&#96;&#36;{status.padEnd(6)}&#36;{task.padEnd(8)}&#36;{stage.padEnd(11)}&#36;{file}&#96;);
}
console.log(&#96;=&gt; &#36;{ok}/&#36;{map.length} việc có bằng chứng&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-1-sdlc/02-tao-du-an.mjs
node chay/dso-1-1-sdlc/03-soat-bang-chung.mjs tmp/dso11-labflow ton-tai
node chay/dso-1-1-sdlc/03-soat-bang-chung.mjs tmp/dso11-labflow noi-dung</code></pre>
<p>Chế độ đầu chỉ hỏi tệp có tồn tại không:</p>
<div class="out">đã tạo tmp/dso11-labflow: 8 tệp, 2 commit
soát tmp/dso11-labflow — chế độ ton-tai
CÓ    PO.1.2  yêu cầu    docs/yeu-cau-bao-mat.md
CÓ    PW.1.1  thiết kế   docs/threat-model.md
CÓ    PS.1.1  code       CODEOWNERS
CÓ    PW.8.2  build      test/quyen.test.js
THIẾU PS.3.2  phát hành  sbom.cdx.json
CÓ    RV.1.3  vận hành   SECURITY.md
=&gt; 5/6 việc có bằng chứng</div>
<p>Năm trên sáu, trông khoẻ mạnh. Giờ mở tệp ra xem. RỖNG là có tệp nhưng không có nội dung đáng kể:</p>
<div class="out">soát tmp/dso11-labflow — chế độ noi-dung
CÓ    PO.1.2  yêu cầu    docs/yeu-cau-bao-mat.md
RỖNG  PW.1.1  thiết kế   docs/threat-model.md
CÓ    PS.1.1  code       CODEOWNERS
RỖNG  PW.8.2  build      test/quyen.test.js
THIẾU PS.3.2  phát hành  sbom.cdx.json
RỖNG  RV.1.3  vận hành   SECURITY.md
=&gt; 2/6 việc có bằng chứng</div>
<p>Vẫn kho đó, từ 5 tụt còn 2. Mô hình đe doạ ghi “sẽ viết sau”, test phân quyền chỉ là một dòng chú thích, còn <code>SECURITY.md</code> nặng 0 byte. <code>SECURITY.md</code> là tệp chỉ cho người ngoài cách báo lỗ hổng cho bạn, nên ta xếp nó vào RV.1.3. Cũng để ý điều CODEOWNERS <em>không</em> chứng minh: nó ghi tên người review, nhưng không gì ép phải review nếu nhánh chưa bật bảo vệ “require review from Code Owners” (bắt buộc chủ mã duyệt).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi báo cáo bằng chứng toàn màu xanh là đã an toàn.</strong> Chế độ nghiêm hơn vẫn chỉ là so mẫu chữ. Xem nó bị ba dòng vô nghĩa đánh lừa (tệp <code>08-gia-bang-chung.mjs</code> ngay dưới). Dùng máy để tìm cái đang <em>thiếu</em>; còn cái đang có tốt hay không phải để người đánh giá.</p></div>
<pre><code class="language-javascript">// Lừa máy soát: ba dòng vô nghĩa là đủ "xanh". Làm trên bản sao trong tmp/.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const dir = 'tmp/dso11-fake';
fs.rmSync(dir, { recursive: true, force: true });
fs.cpSync('tmp/dso11-labflow', dir, { recursive: true });
fs.writeFileSync(&#96;&#36;{dir}/docs/threat-model.md&#96;, '| a | b |&#92;n');
fs.writeFileSync(&#96;&#36;{dir}/test/quyen.test.js&#96;, '// TODO: assert.&#92;n');
fs.writeFileSync(&#96;&#36;{dir}/SECURITY.md&#96;, '@&#92;n');
process.stdout.write(execFileSync('node', ['chay/dso-1-1-sdlc/03-soat-bang-chung.mjs', dir, 'noi-dung']));</code></pre>
<p>Lần chạy này làm sau khi bước 3 đã thêm tệp SBOM:</p>
<div class="out">soát tmp/dso11-fake — chế độ noi-dung
CÓ    PO.1.2  yêu cầu    docs/yeu-cau-bao-mat.md
CÓ    PW.1.1  thiết kế   docs/threat-model.md
CÓ    PS.1.1  code       CODEOWNERS
CÓ    PW.8.2  build      test/quyen.test.js
CÓ    PS.3.2  phát hành  sbom.cdx.json
CÓ    RV.1.3  vận hành   SECURITY.md
=&gt; 6/6 việc có bằng chứng</div>
<h3>Chạy thử bước 3: một bản phát hành kèm bằng chứng kiểm được</h3>
<p>Nhóm PS đòi bản phát hành phải kiểm chứng và truy ngược được. <strong>SBOM</strong> (software bill of materials — bảng thành phần phần mềm) giống nhãn thành phần in trên bao bì: có những gì, phiên bản nào. <strong>Chữ ký số</strong> là con dấu niêm phong: đổi một byte là không còn khớp. Dòng chảy ta sẽ dựng:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Code · PW.7.2</span><span class="lz-t">gitleaks</span><span class="lz-d">Quét cả lịch sử, giữ lại báo cáo.</span></div>
<div class="lz-step"><span class="lz-k">Phát hành · PS.3.2</span><span class="lz-t">SBOM</span><span class="lz-d">Liệt kê thành phần từ lockfile.</span></div>
<div class="lz-step"><span class="lz-k">Phát hành · PS.2.1</span><span class="lz-t">Băm và ký</span><span class="lz-d">Lấy dấu vân tay từng tệp, ký danh sách: đây là thông tin toàn vẹn ta cung cấp.</span></div>
<div class="lz-step"><span class="lz-k">Deploy · phía nhận PS.2.1</span><span class="lz-t">Xác minh</span><span class="lz-d">Bên nhận dùng thông tin đó, có gì không khớp thì từ chối deploy.</span></div></div>
<p>Có một task nằm sát bên, rất dễ lẫn: <strong>PS.3.1</strong> yêu cầu lưu trữ an toàn tệp và dữ liệu kèm theo của <em>mỗi bản phát hành</em> (gồm cả gói bằng chứng). Demo của ta chưa làm việc này: gói nằm trong <code>tmp/</code> và bị lần chạy sau ghi đè.</p>
<p>Tệp <code>04-goi-phat-hanh.mjs</code>. gitleaks ở đây là chương trình thật; phần sinh SBOM là mười dòng tự viết, không phải Syft hay cdxgen. <em>Lockfile</em> (<code>package-lock.json</code>) là tệp ghi đúng phiên bản đã cài.</p>
<pre><code class="language-javascript">// Gom bằng chứng cho MỘT bản phát hành: gitleaks THẬT + SBOM tự viết (không phải Syft) + mã băm + chữ ký openssl.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const repo = 'tmp/dso11-labflow';
const rel = 'tmp/dso11-release';
fs.rmSync(rel, { recursive: true, force: true });
fs.mkdirSync(rel, { recursive: true });

// 1) giai đoạn code: quét cả lịch sử Git
const scan = spawnSync('gitleaks', ['git', '--no-banner', '--redact', '--log-level', 'error',
  '--report-format', 'json', '--report-path', &#96;&#36;{rel}/gitleaks.json&#96;, repo], { encoding: 'utf8' });
const found = JSON.parse(fs.readFileSync(&#96;&#36;{rel}/gitleaks.json&#96;, 'utf8'));
console.log(&#96;gitleaks exit &#36;{scan.status}, &#36;{found.length} phát hiện&#96;);
for (const f of found) console.log(&#96;  &#36;{f.RuleID}  &#36;{f.File}:&#36;{f.StartLine}  commit "&#36;{f.Message}"  &#36;{f.Secret}&#96;);

// 2) giai đoạn phát hành: SBOM tối giản từ lockfile
const lock = JSON.parse(fs.readFileSync(&#96;&#36;{repo}/package-lock.json&#96;, 'utf8'));
const components = Object.entries(lock.packages).filter(([k]) =&gt; k).map(([k, v]) =&gt; {
  const name = k.split('node_modules/').pop();
  return { type: 'library', name, version: v.version, purl: &#96;pkg:npm/&#36;{name}@&#36;{v.version}&#96; };
});
const sbom = JSON.stringify({ bomFormat: 'CycloneDX', specVersion: '1.6', version: 1, components }, null, 2) + '&#92;n';
fs.writeFileSync(&#96;&#36;{rel}/sbom.cdx.json&#96;, sbom);
fs.writeFileSync(&#96;&#36;{repo}/sbom.cdx.json&#96;, sbom);
console.log(&#96;SBOM: &#36;{components.map((c) =&gt; &#96;&#36;{c.name}@&#36;{c.version}&#96;).join(', ')}&#96;);

// 3) danh sách mã băm rồi ký danh sách đó (khoá demo, nằm trong tmp/)
const lines = ['gitleaks.json', 'sbom.cdx.json'].map((f) =&gt;
  &#96;&#36;{crypto.createHash('sha256').update(fs.readFileSync(&#96;&#36;{rel}/&#36;{f}&#96;)).digest('hex')}  &#36;{f}&#96;);
fs.writeFileSync(&#96;&#36;{rel}/manifest.sha256&#96;, lines.join('&#92;n') + '&#92;n');
const ssl = (...a) =&gt; execFileSync('openssl', a, { stdio: ['ignore', 'pipe', 'pipe'] });
ssl('genpkey', '-algorithm', 'EC', '-pkeyopt', 'ec_paramgen_curve:P-256', '-out', &#96;&#36;{rel}/demo-key.pem&#96;);
ssl('pkey', '-in', &#96;&#36;{rel}/demo-key.pem&#96;, '-pubout', '-out', 'tmp/dso11-trusted-pub.pem');
ssl('dgst', '-sha256', '-sign', &#96;&#36;{rel}/demo-key.pem&#96;, '-out', &#96;&#36;{rel}/manifest.sig&#96;, &#96;&#36;{rel}/manifest.sha256&#96;);
fs.rmSync(&#96;&#36;{rel}/demo-key.pem&#96;);
console.log(&#96;đã ký: &#36;{fs.readdirSync(rel).sort().join(', ')}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-1-sdlc/04-goi-phat-hanh.mjs
node chay/dso-1-1-sdlc/03-soat-bang-chung.mjs tmp/dso11-labflow noi-dung</code></pre>
<p>gitleaks thoát mã 1 vì tìm thấy token ở commit đầu, dù tệp hiện tại không còn:</p>
<div class="out">gitleaks exit 1, 1 phát hiện
  github-pat  src/config.js:1  commit "them cau hinh"  REDACTED
SBOM: demo-router@2.1.0, demo-parse@1.0.3
đã ký: gitleaks.json, manifest.sha256, manifest.sig, sbom.cdx.json
soát tmp/dso11-labflow — chế độ noi-dung
CÓ    PO.1.2  yêu cầu    docs/yeu-cau-bao-mat.md
RỖNG  PW.1.1  thiết kế   docs/threat-model.md
CÓ    PS.1.1  code       CODEOWNERS
RỖNG  PW.8.2  build      test/quyen.test.js
CÓ    PS.3.2  phát hành  sbom.cdx.json
RỖNG  RV.1.3  vận hành   SECURITY.md
=&gt; 3/6 việc có bằng chứng</div>
<div class="callout danger"><p>Script của ta ghi nhận phát hiện rồi đi tiếp, để bạn xem được đủ các bước. Cổng thật thì phải dừng ở đây. Và thứ tự xử lý một bí mật lộ thật là: thu hồi hoặc xoay (đổi khoá) trước, dọn lịch sử sau. Xoá commit không làm bí mật “hết lộ”. Chương 2 làm trọn việc này.</p></div>
<p>Giờ tới cổng deploy. Trước hết là bản đúng, <code>kiem-truoc-deploy.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cổng ở giai đoạn deploy: bằng chứng phải đúng chữ ký VÀ đúng mã băm.
set -euo pipefail
pub="$(cd "$(dirname "$2")" &amp;&amp; pwd)/$(basename "$2")"
cd "$1"

if ! openssl dgst -sha256 -verify "$pub" -signature manifest.sig manifest.sha256 &gt;/dev/null 2&gt;&amp;1; then
  echo "CHẶN: chữ ký của manifest không hợp lệ"
  exit 1
fi
while read -r want file; do
  got="$(openssl dgst -sha256 -r "$file" | cut -d ' ' -f 1)"
  if [ "$got" != "$want" ]; then
    echo "CHẶN: $file đã bị đổi sau khi ký"
    exit 1
  fi
done &lt; manifest.sha256
echo "CHO QUA: chữ ký và mã băm đều khớp"</code></pre>
<p>Rồi một bản trông hợp lý nhưng sai, <code>kiem-truoc-deploy-loi.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bản LỖI: trông như cổng, nhưng không chặn được gì
cd $1
openssl dgst -sha256 -verify $2 -signature manifest.sig manifest.sha256
echo "CHO QUA: tiếp tục deploy"</code></pre>
<p>Script chạy <code>05-cong-deploy.sh</code> đưa cho cả hai bản gói nguyên vẹn và gói đã bị sửa:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy cổng deploy trên gói bằng chứng: nguyên vẹn -&gt; sửa SBOM -&gt; bản cổng lỗi.
set -u
here="chay/dso-1-1-sdlc"
chmod +x "$here"/kiem-truoc-deploy*.sh
pub="$PWD/tmp/dso11-trusted-pub.pem"
rm -rf tmp/dso11-tampered tmp/dso11-badsig
cp -R tmp/dso11-release tmp/dso11-tampered
cp -R tmp/dso11-release tmp/dso11-badsig

echo "== 1. gói nguyên vẹn"
"$here"/kiem-truoc-deploy.sh tmp/dso11-release "$pub"; echo "exit $?"

echo "== 2. SBOM bị sửa sau khi ký"
printf ' &#92;n' &gt;&gt; tmp/dso11-tampered/sbom.cdx.json
"$here"/kiem-truoc-deploy.sh tmp/dso11-tampered "$pub"; echo "exit $?"

echo "== 3. manifest bị sửa, đưa cho bản cổng LỖI"
printf 'x&#92;n' &gt;&gt; tmp/dso11-badsig/manifest.sha256
"$here"/kiem-truoc-deploy-loi.sh tmp/dso11-badsig "$pub" 2&gt;/dev/null; echo "exit $?"

echo "== 4. shellcheck trên bản lỗi"
shellcheck -f gcc "$here"/kiem-truoc-deploy-loi.sh | sed "s|$here/||"
echo "== 5. shellcheck trên bản sửa"
shellcheck "$here"/kiem-truoc-deploy.sh; echo "exit $?"</code></pre>
<pre><code class="language-bash">chmod +x chay/dso-1-1-sdlc/05-cong-deploy.sh
./chay/dso-1-1-sdlc/05-cong-deploy.sh</code></pre>
<p>CHO QUA là cho đi tiếp, CHẶN là dừng lại:</p>
<div class="out">== 1. gói nguyên vẹn
CHO QUA: chữ ký và mã băm đều khớp
exit 0
== 2. SBOM bị sửa sau khi ký
CHẶN: sbom.cdx.json đã bị đổi sau khi ký
exit 1
== 3. manifest bị sửa, đưa cho bản cổng LỖI
Verification failure
CHO QUA: tiếp tục deploy
exit 0
== 4. shellcheck trên bản lỗi
kiem-truoc-deploy-loi.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
kiem-truoc-deploy-loi.sh:3:4: note: Double quote to prevent globbing and word splitting. [SC2086]
kiem-truoc-deploy-loi.sh:4:30: note: Double quote to prevent globbing and word splitting. [SC2086]
== 5. shellcheck trên bản sửa
exit 0</div>
<p>Nhìn khối số 3. openssl đã nói rõ “Verification failure”, vậy mà cổng lỗi vẫn cho deploy với mã thoát 0, vì không có <code>set -e</code> thì một lệnh hỏng không làm script bash dừng, còn <code>echo</code> cuối cùng thì thành công. shellcheck bắt được lỗi thiếu ngoặc kép và <code>cd</code> không kiểm, nhưng không nói gì về chỗ này. Công cụ soát mã không thể biết script của bạn được viết ra để làm cổng; chỉ phép thử bằng đầu vào xấu mới cho bạn biết.</p>
<div class="callout warn"><p>Giới hạn của demo: khoá riêng nằm ngay trên máy build, và khoá công khai phải tới được máy deploy bằng con đường kẻ xấu không sửa được (ở đây nó được để ngoài gói). Chữ ký hợp lệ chỉ nói “không bị đổi từ lúc ký”, không nói “an toàn”: gói chứa phát hiện lộ bí mật vẫn được ký ngon lành. Ký không dùng khoá dài hạn và provenance (chứng nhận xuất xứ) là chương 7.</p></div>
<h3>SAMM: ta đang trưởng thành tới mức nào?</h3>
<p>SDL và SSDF nói cho bạn biết “làm tốt” trông ra sao. OWASP SAMM thêm một thang đo, để bạn nói được mình đang đứng đâu và đi đâu tiếp. Sứ mệnh họ công bố là cho mọi loại tổ chức một cách hiệu quả và <em>đo được</em> để phân tích và cải thiện tư thế bảo mật phần mềm. Trang dự án ghi bản mới nhất là 2.2.0 (đọc ngày 08/12/2026). Mô hình có <strong>5 business function</strong> (mảng nghiệp vụ), mỗi mảng <strong>3 security practice</strong> (thực hành bảo mật):</p>
<table><thead><tr><th>Mảng</th><th>Ba practice</th></tr></thead><tbody><tr><td>Governance (quản trị)</td><td>Strategy &amp; Metrics · Policy &amp; Compliance · Education &amp; Guidance</td></tr>
<tr><td>Design (thiết kế)</td><td>Threat Assessment · Security Requirements · Secure Architecture</td></tr>
<tr><td>Implementation (hiện thực)</td><td>Secure Build · Secure Deployment · Defect Management</td></tr>
<tr><td>Verification (kiểm chứng)</td><td>Architecture Assessment · Requirements-driven Testing · Security Testing</td></tr>
<tr><td>Operations (vận hành)</td><td>Incident Management · Environment Management · Operational Management</td></tr></tbody></table>
<p>Mỗi practice có <strong>ba mức trưởng thành</strong> (maturity level). Mức sau đặt mục tiêu khó hơn mức trước, và mức thấp thường dễ làm hơn, ít đòi thủ tục hơn. Mỗi practice còn tách thành hai <strong>stream</strong> (hai đường chạy song song). Ba ví dụ, tóm lược từ trang SAMM:</p>
<table><thead><tr><th>Practice · stream</th><th>Mức 1</th><th>Mức 2</th><th>Mức 3</th></tr></thead><tbody><tr><td>Secure Build · Build Process</td><td>Quy trình build viết rõ, lặp lại được</td><td>Pipeline tự động, có kiểm bảo mật</td><td>Kiểm bắt buộc; không đạt thì build hỏng</td></tr>
<tr><td>Secure Build · Software Dependencies</td><td>Có bảng thành phần, phân tích khi có dịp</td><td>Đánh giá phụ thuộc, phản ứng kịp</td><td>Soi chúng như mã của mình</td></tr>
<tr><td>Security Testing · Scalable Baseline</td><td>Dùng công cụ tự động</td><td>Tự động hoá riêng cho ứng dụng</td><td>Gắn vào build và deploy</td></tr>
<tr><td>Security Testing · Deep Understanding</td><td>Test tay phần rủi ro cao</td><td>Pentest (thử đột nhập) thủ công</td><td>Test bảo mật hoà vào việc phát triển</td></tr>
<tr><td>Threat Assessment · Threat Modeling</td><td>Làm hết sức, dùng sơ đồ và danh sách đơn giản</td><td>Chuẩn hoá đào tạo, quy trình, công cụ</td><td>Liên tục tối ưu, tự động hoá</td></tr></tbody></table>
<p>Hướng dẫn nhập môn của SAMM đề xuất sáu bước. Đây cũng là vòng lặp: triển khai xong thì đánh giá lại.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Prepare</span><span class="lz-d">Chốt phạm vi và người tham gia.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Assess</span><span class="lz-d">Chấm hiện trạng.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Set the Target</span><span class="lz-d">Chọn điểm đích.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Define the Plan</span><span class="lz-d">Vẽ lộ trình.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Implement</span><span class="lz-d">Làm các việc đã chọn.</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Roll Out</span><span class="lz-d">Bảo đảm mọi người thật sự dùng.</span></div></div>
<h3>Chạy thử bước 4: chấm điểm một đội và chọn đúng một việc tiếp theo</h3>
<p>Tệp câu hỏi chính thức cho các mức trả lời có giá trị 0, 0,25, 0,5 và 1 (đại ý: “Không”, “Có, ở một số ứng dụng”, “Có, ít nhất một nửa”, “Có, hầu hết hoặc tất cả”). Chúng tôi <strong>không</strong> đọc được công thức gộp điểm chính thức của toolbox trong các trang đã mở, nên cách script cộng số là quy ước của bài này. Đánh giá thật thì dùng SAMM Toolbox. Tệp <code>samm-labflow.yml</code>:</p>
<pre><code class="language-yaml"># Tự đánh giá của đội LabFlow (dữ liệu GIẢ ĐỊNH để tập chấm).
# Mỗi dòng: câu trả lời cho mức 1, 2, 3. no / some / half / most
Threat Assessment:
  Application Risk Profile: [half, no, no]
  Threat Modeling: [some, no, no]
Secure Build:
  Build Process: [most, half, no]
  Software Dependencies: [some, no, no]
Security Testing:
  Scalable Baseline: [half, some, most]
  Deep Understanding: [no, no, no]</code></pre>
<p>Và <code>06-samm.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải SAMM Toolbox thật). Giá trị câu trả lời 0 / 0.25 / 0.5 / 1 theo
// github.com/owaspsamm/core (model/answer_sets). CÁCH GỘP bên dưới là quy ước của bài:
// mỗi mức = trung bình 2 dòng (stream); điểm practice = tổng 3 mức (thang 0–3).
import fs from 'node:fs';
import yaml from 'js-yaml';

const VALUE = { no: 0, some: 0.25, half: 0.5, most: 1 };
const data = yaml.load(fs.readFileSync(new URL('./samm-labflow.yml', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải SAMM Toolbox thật) — giá trị câu trả lời theo github.com/owaspsamm/core');
console.log('practice            M1    M2    M3    điểm  việc tiếp theo');
for (const [practice, streams] of Object.entries(data)) {
  const rows = Object.entries(streams);
  const levels = [0, 1, 2].map((i) =&gt; rows.reduce((sum, [, a]) =&gt; {
    if (!(a[i] in VALUE)) throw new Error(&#96;câu trả lời lạ: &#36;{a[i]}&#96;);
    return sum + VALUE[a[i]];
  }, 0) / rows.length);
  const score = levels.reduce((a, b) =&gt; a + b, 0);
  // việc tiếp theo: mức THẤP NHẤT chưa đầy, ở stream đang yếu hơn
  const i = levels.findIndex((v) =&gt; v &lt; 1);
  const next = i &lt; 0 ? 'giữ nhịp' : &#96;M&#36;{i + 1} · &#36;{[...rows].sort((a, b) =&gt; VALUE[a[1][i]] - VALUE[b[1][i]])[0][0]}&#96;;
  console.log(&#96;&#36;{practice.padEnd(20)}&#36;{levels.map((v) =&gt; v.toFixed(2).padEnd(6)).join('')}&#36;{score.toFixed(2).padEnd(6)}&#36;{next}&#96;);
  for (const [name, a] of rows) {
    if (VALUE[a[2]] &gt; VALUE[a[0]] || VALUE[a[1]] &gt; VALUE[a[0]]) console.log(&#96;  ⚠ &#36;{name}: mức cao được chấm cao hơn mức 1 — kiểm lại bằng chứng&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-1-sdlc/06-samm.mjs</code></pre>
<p>M1–M3 là ba mức, cột cuối gợi ý việc làm tiếp:</p>
<div class="out">MÔ PHỎNG (không phải SAMM Toolbox thật) — giá trị câu trả lời theo github.com/owaspsamm/core
practice            M1    M2    M3    điểm  việc tiếp theo
Threat Assessment   0.38  0.00  0.00  0.38  M1 · Threat Modeling
Secure Build        0.63  0.25  0.00  0.88  M1 · Software Dependencies
Security Testing    0.25  0.13  0.50  0.88  M1 · Deep Understanding
  ⚠ Scalable Baseline: mức cao được chấm cao hơn mức 1 — kiểm lại bằng chứng</div>
<p>Hai dòng cùng 0,88 nhưng là hai hoàn cảnh khác hẳn. Secure Build được xây từ dưới lên: mức 1 gần đủ, mức 2 mới bắt đầu. Security Testing thì có mức 3 bóng bẩy (máy quét cắm vào pipeline) đặt trên mức 1 yếu, chẳng có ai test tay. Một con số che mất hình dạng, nên luôn báo cáo theo từng mức, đừng chỉ báo tổng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt mục tiêu mức 3 ở mọi nơi, hoặc đọc điểm cao thành “mình an toàn”.</strong> Điểm trưởng thành đo việc các hoạt động được làm đều đặn tới đâu, không đo mã của bạn còn bao nhiêu lỗ. Đội đồ án ba người không cần thứ ngân hàng cần. Chọn đích theo rủi ro của mình (dữ liệu gì, ai bị hại), rồi mỗi lần chỉ nâng một hai practice đang yếu.</p></div>
<h3>Đưa các giai đoạn vào một tệp workflow</h3>
<p>Trong CI (tích hợp liên tục — máy chủ tự build và kiểm mỗi thay đổi), các giai đoạn trở thành job, còn <code>needs</code> chốt thứ tự. Đây là bộ khung cố ý để nhỏ cho một kho Node.js đã có test và lockfile thật. Công cụ nào đặt ở đâu, cái gì chặn merge là nội dung <a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">bài 1.2</a>.</p>
<pre><code class="language-yaml">name: lifecycle
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  code:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - run: npm ci --ignore-scripts
      - run: node --test
  build:
    needs: code
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - run: npm ci --ignore-scripts
      - run: npm sbom --sbom-format cyclonedx &gt; sbom.cdx.json
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: sbom-&#36;{{ github.sha }}
          path: sbom.cdx.json
          if-no-files-found: error
  gate:
    needs: [code, build]
    if: always()
    runs-on: ubuntu-24.04
    steps:
      - env:
          CODE: &#36;{{ needs.code.result }}
          BUILD: &#36;{{ needs.build.result }}
        run: test "$CODE" = success &amp;&amp; test "$BUILD" = success</code></pre>
<p>Đừng đọc tên job như sáu giai đoạn. Đây chỉ là cách gom tối giản, phủ một phần của code và build: bảng ở trên xếp test vào Build và SBOM vào Deploy, còn ở đây <code>node --test</code> chạy trong job <code>code</code> và SBOM sinh trong job <code>build</code>. Bảng nói câu hỏi nào thuộc giai đoạn nào; tệp này chỉ nói cái gì chạy trước cái gì. Job <code>gate</code> không phải một giai đoạn: nó tổng hợp kết quả hai job kia.</p>
<p><code>upload-artifact</code> giữ lại <code>sbom.cdx.json</code> sau khi runner biến mất, dưới tên có SHA của commit, và báo hỏng nếu không có tệp. Artifact (tệp job gửi lên GitHub để giữ) vẫn hết hạn theo cài đặt lưu giữ của kho, nên với bản phát hành thật hãy đính thêm SBOM vào bản phát hành hoặc đưa vào kho lưu trữ của đội (PS.3.1).</p>
<p>Các action được ghim theo SHA đầy đủ của commit (mã không dời được, khác với tag), token chỉ có quyền đọc, và <code>npm ci --ignore-scripts</code> cài đúng theo lockfile mà không chạy script cài đặt. Nếu có gói cần script đó thì phải chỉnh bước này. <code>npm sbom</code> có sẵn trong npm bản hiện nay. Kiểm tệp bằng <code>07-workflow.mjs</code>. Nó còn chạy lệnh của <code>gate</code> với kết quả tốt và xấu (chạy riêng dòng lệnh đó ở máy mình, không phải chạy GitHub):</p>
<pre><code class="language-javascript">// Kiểm tệp workflow in trong bài: đọc bằng js-yaml rồi đưa cho actionlint THẬT.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { spawnSync } from 'node:child_process';

const file = 'chay/dso-1-1-sdlc/lifecycle.yml';
const wf = yaml.load(fs.readFileSync(file, 'utf8'));
console.log(&#96;khoá cấp cao: &#36;{Object.keys(wf).join(', ')}&#96;);
for (const [name, job] of Object.entries(wf.jobs)) console.log(&#96;job &#36;{name}: needs=&#36;{job.needs ?? '-'}, &#36;{job.steps.length} bước&#96;);
const r = spawnSync('actionlint', ['-no-color', file], { encoding: 'utf8' });
console.log(&#96;actionlint exit &#36;{r.status}&#36;{r.stdout.trim() ? &#96;&#92;n&#36;{r.stdout.trim()}&#96; : ', không báo lỗi nào'}&#96;);

// Thử cổng gate bằng đầu vào xấu: chạy đúng dòng run của nó với từng kết quả giả
for (const [CODE, BUILD] of [['success', 'success'], ['failure', 'skipped'], ['success', 'failure']]) {
  const g = spawnSync('bash', ['-e', '-c', wf.jobs.gate.steps[0].run], { env: { ...process.env, CODE, BUILD } });
  console.log(&#96;gate với code=&#36;{CODE}, build=&#36;{BUILD}: exit &#36;{g.status}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-1-sdlc/07-workflow.mjs</code></pre>
<div class="out">khoá cấp cao: name, on, permissions, jobs
job code: needs=-, 4 bước
job build: needs=code, 5 bước
job gate: needs=code,build, 1 bước
actionlint exit 0, không báo lỗi nào
gate với code=success, build=success: exit 0
gate với code=failure, build=skipped: exit 1
gate với code=success, build=failure: exit 1</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có runner GitHub, tức máy chạy job) — trên máy bạn, cần thấy:</strong> sau khi đẩy tệp vào <code>.github/workflows/lifecycle.yml</code> trong kho của chính bạn, job <code>build</code> chỉ bắt đầu sau khi <code>code</code> thành công. Đạt khi: một pull request có test hỏng thì <code>build</code> hiện skipped (bị bỏ qua). Job <code>gate</code> trong pull request đó phải đỏ.</p></div>
<div class="callout danger"><p><strong>Đừng chỉ đặt <code>build</code> làm check bắt buộc.</strong> GitHub báo job bị bỏ qua là “Success”, và tài liệu của họ cảnh báo job bị bỏ qua vì job nó phụ thuộc đã hỏng có thể không chặn được merge. Tức là khi test hỏng: <code>code</code> đỏ, <code>build</code> skipped, và luật chỉ bắt buộc <code>build</code> vẫn có thể cho merge. Hãy bắt buộc <code>gate</code>: <code>if: always()</code> làm nó chạy dù trước đó ra sao, và nó hỏng trừ khi cả hai kết quả đều là <code>success</code>. Bắt buộc <code>code</code> (job thật sự đỏ) cũng chặn được test hỏng, nhưng không chặn được lỗi ở <code>build</code>.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Test hỏng</span><span class="lz-t">code: failure</span><span class="lz-d">Job thật sự đỏ.</span></div>
<div class="lz-step"><span class="lz-k">Do needs</span><span class="lz-t">build: skipped</span><span class="lz-d">Không hề chạy; chỉ bắt buộc nó là không đủ.</span></div>
<div class="lz-step"><span class="lz-k">if: always()</span><span class="lz-t">gate: failure</span><span class="lz-d">Vẫn chạy, đọc cả hai kết quả, được đặt bắt buộc thì chặn merge.</span></div></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — cổng chất lượng</a>: check bắt buộc và ruleset (bộ luật nhánh) mới biến một job đỏ thành merge bị chặn.</p></div>
<h3>Sự cố thật, đọc qua lăng kính của khung</h3>
<p>Thử nghĩ như kẻ xấu: chúng không đánh vào giai đoạn bạn làm kỹ nhất. Nếu review mã của bạn chặt, chúng đi vòng qua thư viện, script build hay máy chủ CI. Khung có ích vì nó ép bạn nhìn đủ mọi mắt xích. Mã ở cột cuối là cách đọc của bài, không phải phân loại chính thức.</p>
<table><thead><tr><th>Sự cố</th><th>Chuyện gì</th><th>Bài học</th><th>SSDF</th></tr></thead><tbody><tr><td>Codecov, 2021</td><td>Script tải về để dùng trong CI bị sửa, gửi biến môi trường của CI ra ngoài.</td><td>Kiểm thứ tải về; lộ thì xoay toàn bộ bí mật.</td><td>PO.3, PO.5</td></tr>
<tr><td>Log4Shell, CVE-2021-44228</td><td>Thực thi mã từ xa qua JNDI (cơ chế tra cứu tên của Java) trong thư viện ghi log Log4j 2.</td><td>Phải trả lời được “ta đang dùng nó ở đâu?”.</td><td>PS.3.2, RV.1.1</td></tr>
<tr><td>xz-utils, CVE-2024-3094</td><td>Cửa hậu trong bản phát hành của dự án gốc xz/liblzma, lộ ra vì đăng nhập ssh tốn CPU bất thường.</td><td>Thành phần được tin vẫn phải kiểm và theo dõi.</td><td>PW.4, RV.1</td></tr>
<tr><td>tj-actions/changed-files, CVE-2025-30066</td><td>Một action phổ biến bị chèn mã làm lộ bí mật trong log CI.</td><td>Ghim action theo SHA.</td><td>PO.3.2</td></tr>
<tr><td>Jenkins, CVE-2024-23897</td><td>CLI (giao diện dòng lệnh) tích hợp cho đọc tệp tuỳ ý trên controller (máy điều khiển của Jenkins), có thể dẫn tới thực thi mã từ xa.</td><td>Công cụ CI cũng là phần mềm: cập nhật theo advisory (thông báo bảo mật).</td><td>PO.3.2</td></tr></tbody></table>
<div class="note-ct"><p><strong>Từ cuongthai.com, ngày 10/10/2026.</strong> Chạy test/dev ở máy cá nhân với khoá lưu trữ (R2) thật, nên rác test nằm trên bucket production và phải dọn tay 98 tệp; một lượt chạy tự động còn gửi email báo cáo thật ra ngoài, gây hàng chục thư gửi tới địa chỉ giả bị trả về. Cách sửa: “hộp cát” cho lưu trữ và email khi không phải production, test thì tự bật. Không có kẻ tấn công nào ở đây. Nói theo SSDF, đây là PO.5.1: tách và bảo vệ từng môi trường.</p></div>
<h3>Ở công ty làm thế nào</h3>
<ul><li>Khung do tổ chức chọn hoặc khách hàng yêu cầu. Đội dự án thường nhận một checklist nội bộ ngắn hơn rút ra từ đó, không phải nguyên văn tài liệu.</li><li><strong>Security champion</strong> (một dev trong đội làm đầu mối bảo mật) giữ cho checklist không chết. Bài 1.4 nói kỹ vai này.</li><li>Cổng thường chỉ chặn lỗi nghiêm trọng; phần còn lại là cảnh báo có người sở hữu. Ngoại lệ có hạn và có người duyệt đứng tên.</li><li>Bằng chứng cho các đợt đánh giá (ví dụ ISO 27001 là chuẩn quản lý an toàn thông tin, SOC 2 là báo cáo do kiểm toán viên độc lập lập) tốt nhất do pipeline tự gom: báo cáo quét, SBOM, chữ ký, lịch sử duyệt theo từng bản phát hành.</li><li>Ở việc outsourcing (làm phần mềm thuê cho khách) như FPT Software, hãy chờ đợi mỗi dự án một bộ luật, và công cụ CI cũng khác (Jenkins, GitLab, Azure DevOps…). Cú pháp đổi nhưng câu hỏi giữ nguyên. Đây là kỳ vọng chung, không phải mô tả quy trình nội bộ của công ty cụ thể nào.</li></ul>
<p>Tuần đầu làm intern DevOps: nhiều khả năng bạn được cho xem một pipeline và một tài liệu. Việc có ích là tự ghi hai cột “giai đoạn → phép kiểm đang có”, rồi hỏi mentor về những dòng trống. Hỏi, đừng tự ý bật cổng mới.</p>
<h3>cuongthai.com hôm nay, và khi nào thì chừng này là quá nhiều</h3>
<p>Web chạy trên một VPS bằng Docker Compose. Ảnh Docker build ở máy nhà, đẩy lên registry (kho chứa ảnh, ở đây là GHCR), máy chủ kéo về qua script <code>deploy-nha.sh</code>. Đặt lên sáu giai đoạn:</p>
<table><thead><tr><th>Giai đoạn</th><th>Đang có</th><th>Câu còn để ngỏ</th></tr></thead><tbody><tr><td>Yêu cầu và thiết kế</td><td>Tài liệu nguồn không ghi</td><td>Có danh sách viết ra những điều cấm xảy ra chưa?</td></tr>
<tr><td>Code</td><td>GitHub Actions chạy lint (soát lỗi viết mã) và kiểm kiểu</td><td>Lỡ commit bí mật thì có bị bắt không?</td></tr>
<tr><td>Build</td><td>Build ở máy nhà</td><td>Ai chạm được máy đó? Ảnh có bảng thành phần chưa?</td></tr>
<tr><td>Deploy</td><td>Một script chạy tay; smoke-test (kiểm nhanh sau deploy) coi 404 là hỏng; bí mật nằm trong <code>.env</code> trên VPS</td><td>Máy chủ có xác minh ảnh mình chạy không?</td></tr>
<tr><td>Vận hành</td><td>Job dọn đĩa hằng tuần; hộp cát lưu trữ và email ngoài production</td><td>Người ngoài muốn báo lỗ hổng thì báo ở đâu?</td></tr></tbody></table>
<p>Với dự án một người, đánh giá SAMM đầy đủ hay viết hồ sơ cho cả 19 practice SSDF tốn hơn cái thu về. Một trang giấy với sáu dòng đó, mỗi tháng vá một chỗ, là đủ. Bộ máy chính quy đáng dùng khi nhiều người cùng phát hành, khi khách hàng hoặc luật đòi bằng chứng, hoặc khi bạn giữ dữ liệu mà lộ ra thì người khác bị hại nặng.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="callout ok"><p><strong>Intern/fresher — Shift left là gì, cho một ví dụ?</strong></p><p><em>Trả lời mẫu:</em> Đưa phép kiểm về sớm hơn. Ví dụ quét bí mật trước khi commit và ngay ở pull request, thay vì phát hiện sau khi phát hành.</p><p><em>Hỏi đào sâu:</em> Thế có bỏ được giám sát không? Không: CVE mới vẫn xuất hiện cho đoạn mã chẳng hề đổi.</p><p><em>Lỗi hay gặp:</em> Nói “nghĩa là dev làm thay việc của đội bảo mật”.</p></div>
<div class="callout ok"><p><strong>Intern/fresher — Mỗi giai đoạn vòng đời kể một phép kiểm?</strong></p><p><em>Trả lời mẫu:</em> Yêu cầu bảo mật, mô hình đe doạ, quét bí mật và SAST, SCA và test, kiểm chữ ký và cấu hình, giám sát và vá.</p><p><em>Hỏi đào sâu:</em> Cái nào khó tự động hoá? Review thiết kế và luật nghiệp vụ: phải có người biết sản phẩm được phép làm gì.</p><p><em>Lỗi hay gặp:</em> Chỉ đọc tên công cụ, không gắn giai đoạn và mục đích.</p></div>
<div class="callout ok"><p><strong>1–2 năm — SSDF khác SAMM thế nào?</strong></p><p><em>Trả lời mẫu:</em> SSDF liệt kê kết quả và việc cần lồng vào vòng đời. SAMM là mô hình trưởng thành: chấm các practice theo mức để đặt đích và lộ trình. Dùng chung được; chính bảng SSDF cũng dẫn chiếu sang SAMM.</p><p><em>Hỏi đào sâu:</em> Đội nhỏ nên bắt đầu từ đâu? Chọn vài rủi ro trước, dùng mã SSDF để gọi tên việc, chỉ chấm SAMM khi cần theo dõi tiến bộ.</p><p><em>Lỗi hay gặp:</em> Bảo một trong hai là công cụ, hoặc “cài” được.</p></div>
<div class="callout ok"><p><strong>3 năm trở lên — Khách đòi “tuân theo SSDF”. Bạn bắt đầu thế nào?</strong></p><p><em>Trả lời mẫu:</em> Chốt phạm vi, ghép việc đang làm vào task, đính bằng chứng theo bản phát hành, liệt kê khoảng trống kèm rủi ro, người chịu trách nhiệm và hạn, và nói thẳng việc nào chưa làm.</p><p><em>Hỏi đào sâu:</em> Làm sao bằng chứng không mục? Để pipeline tự sinh, và thỉnh thoảng người soát mẫu bằng tay.</p><p><em>Lỗi hay gặp:</em> Đánh “có” mọi dòng mà không có chứng cứ. Khi bị đánh giá, khoảng trống nói thật kèm kế hoạch dễ bảo vệ hơn nhiều.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>01-yeu-cau.mjs</code> với <code>./app.mjs</code>, rồi tự viết <code>app-sua.mjs</code> và chạy lại.</li><li>Chạy <code>02</code> rồi <code>04</code> (04 sinh SBOM), sau đó <code>03</code> chế độ <code>noi-dung</code>. Bạn phải thấy 3/6.</li><li>Trong <code>tmp/dso11-labflow</code>, viết nội dung thật: bảng “mối đe doạ | cách chặn” trong <code>docs/threat-model.md</code>; một test dùng <code>node:assert</code> trong <code>test/quyen.test.js</code>; một địa chỉ liên hệ trong <code>SECURITY.md</code>. <code>src/app.js</code> ở đó chỉ in một dòng, nên test phải import <code>createApp</code> từ <code>../../../chay/dso-1-1-sdlc/app-sua.mjs</code> (app bạn đã sửa ở bước 1): bật app, đóng vai sv1 xin phiếu của sv2, mong nhận 404, rồi đóng server. Vì <code>npm init -y</code> có thể đánh dấu thư mục là CommonJS, tạo thêm <code>tmp/dso11-labflow/package.json</code> có nội dung <code>{ "type": "module" }</code> để <code>import</code> chạy được. Xong chạy hai lệnh dưới đây.<br><code>node --test tmp/dso11-labflow/test/quyen.test.js</code><br><code>node chay/dso-1-1-sdlc/03-soat-bang-chung.mjs tmp/dso11-labflow noi-dung</code></li><li>Trong <code>samm-labflow.yml</code>, đổi mức 1 của Threat Modeling từ <code>some</code> thành <code>most</code> rồi chạy <code>06</code>.</li><li>Với đề tài của chính bạn (đã đăng ký ở Mục 0), viết sáu dòng: giai đoạn → phép kiểm đang có → một khoảng trống.</li></ol><p><strong>Đạt khi:</strong> ở bước 3 test báo pass 1, fail 0 và máy soát in đúng output thứ nhất dưới đây; bước 4 hiện đúng dòng trong output thứ hai.</p></div>
<div class="out">soát tmp/dso11-labflow — chế độ noi-dung
CÓ    PO.1.2  yêu cầu    docs/yeu-cau-bao-mat.md
CÓ    PW.1.1  thiết kế   docs/threat-model.md
CÓ    PS.1.1  code       CODEOWNERS
CÓ    PW.8.2  build      test/quyen.test.js
CÓ    PS.3.2  phát hành  sbom.cdx.json
CÓ    RV.1.3  vận hành   SECURITY.md
=&gt; 6/6 việc có bằng chứng</div>
<div class="out">Threat Assessment   0.75  0.00  0.00  0.75  M1 · Application Risk Profile</div>
<h4>✅ Lời giải mẫu bước 3 (làm xong mới đọc)</h4>
<p>Tệp <code>tmp/dso11-labflow/test/quyen.test.js</code>. Nó chỉ nghe trên 127.0.0.1, và kiểm thêm rằng sv1 vẫn đọc được phiếu của chính mình:</p>
<pre><code class="language-javascript">// R3: sinh viên không xem được phiếu mượn của người khác. R2: vẫn xem được phiếu của mình.
import test from 'node:test';
import assert from 'node:assert';
import { createApp } from '../../../chay/dso-1-1-sdlc/app-sua.mjs';

test('sv1 không đọc được phiếu của sv2', async () =&gt; {
  const server = createApp();
  await new Promise((ok) =&gt; server.listen(20351, '127.0.0.1', ok));
  const get = (id) =&gt; fetch(&#96;http://127.0.0.1:20351/loans/&#36;{id}&#96;, { headers: { 'x-user': 'sv1' } });
  try {
    const res = await get(2); // phiếu số 2 là của sv2
    assert.strictEqual(res.status, 404);
    const own = await get(1); // phiếu số 1 là của chính sv1
    assert.strictEqual(own.status, 200);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});</code></pre>
<p>Hai tệp còn lại, <code>docs/threat-model.md</code> rồi tới <code>SECURITY.md</code> (địa chỉ là giả):</p>
<pre><code class="language-text">| Mối đe doạ | Cách chặn |
|---|---|
| Sinh viên đổi số phiếu để đọc phiếu của bạn khác | Máy chủ kiểm chủ phiếu ở mỗi request |</code></pre>
<pre><code class="language-text"># Báo lỗ hổng

Gửi email tới security@example.invalid (địa chỉ giả để tập).</code></pre>
<pre><code class="language-bash">echo '{ "type": "module" }' &gt; tmp/dso11-labflow/package.json
node --test tmp/dso11-labflow/test/quyen.test.js</code></pre>
<p>Output thật trên máy soạn (thời gian trên máy bạn sẽ khác):</p>
<div class="out">✔ sv1 không đọc được phiếu của sv2 (22.455125ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 128.399</div>
<p>Test chưa từng thấy đỏ thì chưa chứng minh được gì. Đổi <code>app-sua.mjs</code> thành <code>app.mjs</code> ở dòng import: test phải đỏ với <code>200 !== 404</code> (bài đã chạy thử cả trường hợp này). Xong đổi lại.</p>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">SDLC (vòng đời phát triển phần mềm)</span><span class="v">Con đường của một thay đổi từ ý tưởng tới vận hành, lặp đi lặp lại.</span></div>
<div class="kv"><span class="k">SDL (vòng đời phát triển an toàn)</span><span class="v">Cách Microsoft lồng bảo mật vào vòng đời, được công bố công khai.</span></div>
<div class="kv"><span class="k">SSDF (khung phát triển phần mềm an toàn)</span><span class="v">NIST SP 800-218: các nhóm PO, PS, PW, RV với practice và task có mã.</span></div>
<div class="kv"><span class="k">SAMM (mô hình độ trưởng thành)</span><span class="v">Mô hình của OWASP chấm 15 practice qua ba mức.</span></div>
<div class="kv"><span class="k">Shift left (dịch trái, kiểm sớm)</span><span class="v">Đặt mỗi phép kiểm sớm nhất ở chỗ nó cho được câu trả lời có ích.</span></div>
<div class="kv"><span class="k">Evidence (bằng chứng)</span><span class="v">Tệp hoặc bản ghi giúp người khác kiểm lại một lời khẳng định.</span></div>
<div class="kv"><span class="k">Security requirement (yêu cầu bảo mật)</span><span class="v">Ai được hoặc không được làm gì, kèm kết quả test được.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>SDL nói làm việc gì, SSDF nói phải trưng ra kết quả nào, SAMM nói bạn trưởng thành tới đâu.</li><li>Sáu giai đoạn — yêu cầu, thiết kế, code, build, deploy, vận hành — mỗi giai đoạn một loại kiểm tra; vận hành đưa ngược về yêu cầu.</li><li>Yêu cầu bảo mật chỉ có ích khi nó có thể “hỏng” được.</li><li>Có tệp chưa phải có bằng chứng, và cổng chưa từng được thử bằng đầu vào xấu có thể chẳng chặn gì.</li><li>Điểm trưởng thành là bản đồ cải thiện, không phải giấy chứng nhận an toàn; báo theo từng mức, đừng chỉ báo tổng.</li><li>Quy trình nặng hay nhẹ phải vừa với rủi ro và cỡ đội.</li></ul>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 — SSDF 1.1</span><span class="lc-sub">Đọc Bảng 1: mỗi task kèm ví dụ. Hãy tra một mã thay vì đọc hết.</span></span>
</a>
<a class="link-card" href="https://owaspsamm.org/model/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OWASP SAMM — The model</span><span class="lc-sub">5 mảng, 15 practice, kèm hoạt động của từng mức.</span></span>
</a>
<a class="link-card" href="https://owaspsamm.org/docs/getting-started/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">OWASP SAMM — Getting started</span><span class="lc-sub">Sáu bước từ chuẩn bị tới triển khai rộng.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/securityengineering/sdl/practices" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Microsoft SDL practices</span><span class="lc-sub">10 practice theo lời của chính Microsoft.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/compliance/assurance/assurance-microsoft-security-development-lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — SDL</span><span class="lc-sub">Năm giai đoạn cộng đào tạo và ứng phó.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">Hướng dẫn thực hành dựng đường ống giao phần mềm an toàn.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — Mapping tools to stages: pre-commit, PR, main, release, runtime|||1.2 — Ánh xạ công cụ vào giai đoạn: pre-commit, PR, main, phát hành, lúc chạy",
      slug: "dso-1-2-ban-do",
      type: "LESSON",
      isFreePreview: true,
      description: "Đặt máy quét vào năm trạm của đường ống, quyết cái gì chặn hay chỉ báo trong ngân sách thời gian, và tự chạy một cổng đọc bản đồ trên kho Git thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · The gate map</span>
<h2>Fast on the left, deep on the right: every check has its own right place</h2>
<p class="lead">You know the names of the scanners. The harder question is where each one runs, whether it may stop your teammate, and how long people are willing to wait. After this lesson you can write a gate map as a file, run it against a real Git repository, and defend every block and warn in it.</p>
<h3>A gate is four decisions, not a tool</h3>
<p>Think of an airport. At check-in they only look at your ticket and passport: seconds, everyone passes through it. At security they X-ray your bag: slower, and it stops you for real. Some baggage checks happen later, behind the wall, while you are already drinking coffee. Nobody does a full bag search at the car park. Software is the same: the place decides what you can check and how long you may take.</p>
<p>A <strong>pipeline</strong> is the chain of automatic steps a change goes through from your machine to production. A <strong>gate</strong> is a point on that chain where a program decides whether the change may continue. Every gate answers four questions:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">What is checked</span><span class="lz-d">A staged diff, a lockfile, an image, a running app.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">When it runs</span><span class="lz-d">Before the commit, on the pull request, after the merge…</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Block or report</span><span class="lz-d">Does a finding stop the line, or only leave a note?</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">How long</span><span class="lz-d">A time budget; beyond it, people start going around.</span></div></div>
<h3>Five stops: pre-commit, PR, main, release, runtime</h3>
<p><a href="/courses/devsecops/learn?lessonSlug=dso-1-1-sdlc">Lesson 1.1</a> cut the life of software into six stages, from requirements to operations. This lesson zooms in on the part a machine can run by itself, and names five places to hang a check.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Stop 1</span><span class="lz-t">pre-commit</span><span class="lz-d">Your machine, just before Git creates the commit.</span></div>
<div class="lz-step"><span class="lz-k">Stop 2</span><span class="lz-t">Pull request (PR)</span><span class="lz-d">A request to merge a branch; CI checks it, a person reviews it.</span></div>
<div class="lz-step"><span class="lz-k">Stop 3</span><span class="lz-t">main</span><span class="lz-d">The shared branch after merging; also nightly runs.</span></div>
<div class="lz-step"><span class="lz-k">Stop 4</span><span class="lz-t">Release</span><span class="lz-d">The built artifact, just before it is shipped.</span></div>
<div class="lz-step"><span class="lz-k">Stop 5</span><span class="lz-t">Runtime</span><span class="lz-d">The version users are actually using.</span></div></div>
<p><strong>CI</strong> (continuous integration) is a server that builds and tests every change by itself. An <strong>artifact</strong> is what the build produces: a Docker image, a .jar file, a bundle.</p>
<p>Two more words appear all the time: <strong>merge</strong> (put a branch into the shared branch) and <strong>deploy</strong> (put a new version onto the server).</p>
<table><thead><tr><th>Stop</th><th>Who is waiting</th><th>Can it be skipped?</th><th>Cost of a late catch</th></tr></thead><tbody><tr><td>pre-commit</td><td>You, staring at the terminal</td><td>Yes, easily</td><td>Fix before anyone has seen it</td></tr>
<tr><td>PR</td><td>You and the reviewer</td><td>Not if the check is required</td><td>Fix on your own branch</td></tr>
<tr><td>main</td><td>Usually nobody</td><td>Not a gate for the merge that already happened</td><td>Everybody has pulled it</td></tr>
<tr><td>Release</td><td>Whoever wants to ship</td><td>Only by whoever may bypass the script or workflow</td><td>The release is delayed</td></tr>
<tr><td>Runtime</td><td>Users</td><td>There is nothing left to block</td><td>Patch in a hurry, maybe data already leaked</td></tr></tbody></table>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/git/learn?lessonSlug=git-12-1-hooks">Git 12.1 — Hooks</a> and <a href="/courses/git/learn?lessonSlug=git-12-4-chinh-sach-may-chu">Git 12.3 — real enforcement</a>: a hook is a script Git runs at a fixed moment, and a hook on your own machine is a helper, not a fence. Here we only decide which security check deserves that spot.</p></div>
<h3>Rule one: the input decides how early a check can run</h3>
<p>A tool cannot examine something that does not exist yet. A secret scanner needs only text, so it can run before the commit. An image scanner needs an image, so it must wait for a build. A tool that attacks a running application needs a running application. Ask “what does it read?” and half of the map draws itself.</p>
<table><thead><tr><th>Family</th><th>What it reads</th><th>Earliest stop</th><th>Examples</th><th>Chapter</th></tr></thead><tbody><tr><td>Secret scanning (finds passwords and keys)</td><td>Text, Git history</td><td>pre-commit</td><td>gitleaks, TruffleHog</td><td>2</td></tr>
<tr><td>Linting of scripts and workflows</td><td>One file</td><td>pre-commit</td><td>shellcheck, actionlint, Hadolint</td><td>5, 8</td></tr>
<tr><td>SAST (static analysis: reads code without running it)</td><td>Source code</td><td>pre-commit or PR</td><td>Semgrep, CodeQL</td><td>3</td></tr>
<tr><td>SCA (software composition analysis: third-party libraries, mostly open source, such as npm packages)</td><td>Lockfile (exact installed versions)</td><td>pre-commit or PR</td><td>npm audit, OSV-Scanner, Trivy</td><td>4</td></tr>
<tr><td>IaC scanning (infrastructure written as files)</td><td>Terraform, Compose, YAML</td><td>pre-commit or PR</td><td>Checkov, Trivy config</td><td>5</td></tr>
<tr><td>Image scanning</td><td>A built image</td><td>After the build</td><td>Trivy, Grype</td><td>5</td></tr>
<tr><td>DAST (dynamic testing: knocks on the running app)</td><td>A running app</td><td>A temporary environment</td><td>OWASP ZAP</td><td>6</td></tr>
<tr><td>SBOM, signature (ingredient list, tamper seal)</td><td>The artifact</td><td>After the build (checked at release)</td><td>Syft, cosign</td><td>7</td></tr></tbody></table>
<p>Only run DAST against a system you own or have written permission to test. “Earliest” is not “only”: the same check often deserves two places. And the same table read from the bottom shows what each stop has available:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Your keyboard</span><span class="lz-v">only text → secrets, linting, small SAST rules</span></div>
<div class="lz-layer"><span class="lz-k">Whole project</span><span class="lz-v">whole source + lockfile → SAST, SCA, IaC</span></div>
<div class="lz-layer"><span class="lz-k">After build</span><span class="lz-v">image → image scan, SBOM, signature</span></div>
<div class="lz-layer"><span class="lz-k">After start-up</span><span class="lz-v">running app → smoke test, DAST</span></div></div>
<p>Put together, this is the map the rest of the course fills in, one chapter at a time. It is a starting point to argue with, not a fixed answer:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">pre-commit</div><div class="lz-nsub">gitleaks (staged), shellcheck. Seconds. Only the cheapest things.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PR</div><div class="lz-nsub">Secrets in the new commits, tests, actionlint, SAST, SCA, IaC. The main place to block.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">main and nightly</div><div class="lz-nsub">Full history, deeper rules, DAST on a temporary environment. Mostly reports.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Release</div><div class="lz-nsub">Image scan, SBOM, signature, verify before deploying.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Runtime</div><div class="lz-nsub">Smoke test, scheduled rescan, monitoring, vulnerability reports from outside.</div></div></div></div>
<h3>Set up the workshop</h3>
<p>You need Node 22.18 or newer, Git, gitleaks, shellcheck and actionlint (installation is in the <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup lesson</a>). On Windows, run everything inside WSL.</p>
<pre><code class="language-bash">mkdir -p dso12/chay/dso-1-2-ban-do dso12/tmp
cd dso12
npm init -y
npm install js-yaml@4</code></pre>
<p>Save every file below into <code>chay/dso-1-2-ban-do/</code> under the stated name, and run commands from <code>dso12</code>. First the fake repository, <code>01-tao-kho.mjs</code>. Its <code>main</code> branch already carries old problems; the branch <code>feat/greet</code> adds a fake token (removed one commit later) and a workflow that pastes the PR title into a script.</p>
<pre><code class="language-javascript">// A tiny LabFlow repo: main carries old debt, branch feat/greet adds two new flaws. All FAKE.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const dir = 'tmp/dso12-labflow';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { env }).toString().trim();
const write = (file, text) =&gt; {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
};
const commit = (msg) =&gt; {
  git('add', '-A');
  git('-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', 'commit', '-qm', msg);
};

git('init', '-q', '-b', 'main');
// Old debt already sitting on main
write('src/report.js', "import { exec } from 'node:child_process';&#92;nexport const report = (room) =&gt; exec('ls reports/' + room);&#92;n");
write('scripts/backup.sh', '#!/usr/bin/env bash&#92;nset -eu&#92;ntar -czf backup.tgz $1&#92;n');
write('package-lock.json', JSON.stringify({
  name: 'labflow-mini', version: '0.1.0', lockfileVersion: 3,
  packages: {
    '': { name: 'labflow-mini', version: '0.1.0', dependencies: { 'demo-upload': '^1.2.0' } },
    'node_modules/demo-upload': { version: '1.2.0' },
  },
}, null, 2) + '&#92;n');
commit('labflow mini');

// Feature branch: a FAKE token (assembled at run time) and an injectable workflow
git('switch', '-q', '-c', 'feat/greet');
const fake = 'gh' + 'p_' + crypto.randomBytes(48).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 36);
write('src/config.js', &#96;export const token = '&#36;{fake}';&#92;n&#96;);
commit('them token de thu nhanh');
write('src/config.js', 'export const token = process.env.LABFLOW_TOKEN;&#92;n');
commit('doc token tu bien moi truong');
write('.github/workflows/greet.yml', &#96;name: greet
on: pull_request
permissions:
  contents: read
jobs:
  greet:
    runs-on: ubuntu-24.04
    steps:
      - run: echo "PR title &#92;&#36;{{ github.event.pull_request.title }}"
&#96;);
commit('them workflow chao PR');
console.log(&#96;đã tạo &#36;{dir}: nhánh &#36;{git('branch', '--show-current')}, &#36;{git('rev-list', '--count', 'main..HEAD')} commit mới so với main&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/01-tao-kho.mjs</code></pre>
<div class="out">đã tạo tmp/dso12-labflow: nhánh feat/greet, 3 commit mới so với main</div>
<p>(The line says: repository created, on branch feat/greet, 3 commits ahead of main. All outputs here come from the authoring machine: macOS arm64, Node 26.8.1, gitleaks 8.30.1.)</p>
<h3>Try it 1: one secret, six different answers</h3>
<p>The leftmost gate is a four-line hook. <code>--staged</code> makes gitleaks read only what you have <code>git add</code>-ed. Save it as <code>pre-commit</code> (no extension):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# pre-commit gate: looks only at what you have git-added, so it is very fast.
set -euo pipefail
if ! gitleaks git --pre-commit --staged --redact --no-banner --log-level error .; then
  echo "pre-commit: CHAN (gitleaks tim thay gi do, hoac khong chay duoc)" &gt;&amp;2
  exit 1
fi</code></pre>
<p>Then <code>02-hook.mjs</code> installs it in a scratch repository, tries to commit a fake token, gets around the hook, and scans the result three more ways:</p>
<pre><code class="language-javascript">// One secret, several scan scopes. gitleaks and git are REAL.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const dir = 'tmp/dso12-hook';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const run = (cmd, ...a) =&gt; spawnSync(cmd, a, { cwd: dir, env, encoding: 'utf8' });
const git = (...a) =&gt; run('git', '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', ...a);
const leaks = (...a) =&gt; run('gitleaks', ...a, '--redact', '--no-banner', '--no-color', '--log-level', 'info');
const show = (label, r) =&gt; {
  const lines = r.stderr.split('&#92;n').map((l) =&gt; l.replace(/^&#92;S+ (INF|WRN|ERR) /, '$1 '))
    .filter((l) =&gt; /commits scanned|leaks found|no leaks|unknown revision|pre-commit:/.test(l));
  console.log(&#96;== &#36;{label}&#96;);
  for (const l of lines) console.log('   ' + l.replace(/: unknown revision.*/, ': unknown revision'));
  console.log(&#96;   exit &#36;{r.status}&#96;);
};

git('init', '-q', '-b', 'main');
fs.writeFileSync(&#96;&#36;{dir}/README.md&#96;, 'LabFlow&#92;n');
git('add', '-A'); git('commit', '-qm', 'init');
fs.copyFileSync('chay/dso-1-2-ban-do/pre-commit', &#96;&#36;{dir}/.git/hooks/pre-commit&#96;);
fs.chmodSync(&#96;&#36;{dir}/.git/hooks/pre-commit&#96;, 0o755);
git('switch', '-q', '-c', 'feat');

const fake = 'gh' + 'p_' + crypto.randomBytes(48).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 36);
fs.writeFileSync(&#96;&#36;{dir}/config.js&#96;, &#96;export const token = '&#36;{fake}';&#92;n&#96;);
git('add', 'config.js');
show('1. git commit (hook đang bật)', git('commit', '-qm', 'them token'));
show('2. git commit --no-verify', git('commit', '--no-verify', '-qm', 'them token'));
fs.writeFileSync(&#96;&#36;{dir}/config.js&#96;, 'export const token = process.env.TOKEN;&#92;n');
git('add', 'config.js'); git('commit', '-qm', 'xoa token');
show('3. quét CÂY TỆP hiện tại: gitleaks dir', leaks('dir', '.'));
show('4. quét COMMIT CỦA NHÁNH: --log-opts=main..HEAD', leaks('git', '--log-opts=main..HEAD', '.'));
show('5. gõ nhầm mốc so sánh: --log-opts=origin/main..HEAD', leaks('git', '--log-opts=origin/main..HEAD', '.'));
console.log('== 6. kiểm mốc trước khi quét: git rev-parse --verify');
console.log(&#96;   exit &#36;{git('rev-parse', '--verify', '--quiet', 'origin/main^{commit}').status}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/02-hook.mjs</code></pre>
<div class="out">== 1. git commit (hook đang bật)
   pre-commit: CHAN (gitleaks tim thay gi do, hoac khong chay duoc)
   exit 1
== 2. git commit --no-verify
   exit 0
== 3. quét CÂY TỆP hiện tại: gitleaks dir
   INF no leaks found
   exit 0
== 4. quét COMMIT CỦA NHÁNH: --log-opts=main..HEAD
   INF 2 commits scanned.
   WRN leaks found: 1
   exit 1
== 5. gõ nhầm mốc so sánh: --log-opts=origin/main..HEAD
   ERR [git] fatal: ambiguous argument 'origin/main..HEAD': unknown revision
   INF 0 commits scanned.
   INF no leaks found
   exit 0
== 6. kiểm mốc trước khi quét: git rev-parse --verify
   exit 1</div>
<p>Read it slowly. “CHAN” means blocked; “exit” is the number a program returns when it ends, where 0 conventionally means success.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hook on: blocked</div><div class="lz-nsub">The cheapest moment: the secret never entered history.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">--no-verify: straight through</div><div class="lz-nsub">Git documents this option as a way to bypass pre-commit.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Scan the current files: “clean”</div><div class="lz-nsub">True and useless: the token left the file, not the history.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Scan the branch commits: found</div><div class="lz-nsub">This is the right scope for the PR gate.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Wrong base name: green anyway</div><div class="lz-nsub">gitleaks printed an error, scanned 0 commits, and exited 0.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Verify the base first: stops</div><div class="lz-nsub">git rev-parse fails when the revision does not exist.</div></div></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a scan that looked at nothing reports “no leaks found”.</strong> In block 5, gitleaks 8.30.1 could not resolve <code>origin/main</code>, scanned 0 commits and returned exit code 0. CI only reads the exit code, so the gate turns green. A realistic way to get there is a shallow clone: <code>actions/checkout</code> fetches only one commit unless you set <code>fetch-depth: 0</code>. Avoid it by verifying both ends of the range with <code>git rev-parse --verify</code> before scanning, and by testing the gate with a planted fake secret.</p></div>
<p>So the secret check lives in at least two places. The hook saves you from your own mistake; the server-side check is the one nobody can skip with a flag. Between the two, a Git host can refuse the push itself (push protection, <a href="/courses/devsecops/learn?lessonSlug=dso-2-4-push-protection">lesson 2.4</a>). Hook configuration and allow-lists are <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">lesson 2.2</a>. For your own project: <code>cp chay/dso-1-2-ban-do/pre-commit .git/hooks/ &amp;&amp; chmod +x .git/hooks/pre-commit</code>.</p>
<h3>Rule two: fast on the left, deep on the right</h3>
<p>“Left” means early in the line, close to the keyboard; “right” means late, close to users. The further left, the more often a check runs and the less patience people have. So the left gets a <strong>narrow scope</strong> (only what changed), the right gets <strong>depth</strong> (everything, slowly). We can measure scope. <code>03-do-thoi-gian.mjs</code> builds a throwaway repository with 20,000 commits and times the same tool on inputs of different sizes:</p>
<pre><code class="language-javascript">// A REAL measurement: same gitleaks, inputs of different sizes. Median of 5 runs.
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const dir = 'tmp/dso12-big';
const COMMITS = 20000;
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (args, input) =&gt; execFileSync('git', ['-C', dir, ...args], { env, input }).toString();

// Create many commits quickly with git fast-import: each edits 1 of 100 files
git(['init', '-q', '-b', 'main']);
let stream = '';
for (let i = 1; i &lt;= COMMITS; i++) {
  const body = Array.from({ length: 60 }, (_, k) =&gt; &#96;export const room_&#36;{i}_&#36;{k} = 'LAB-&#36;{(i * 31 + k) % 997}';&#96;).join('&#92;n') + '&#92;n';
  stream += &#96;commit refs/heads/main&#92;ncommitter lab &lt;lab@example.invalid&gt; &#36;{1700000000 + i} +0000&#92;ndata 1&#92;nc&#92;n&#96;;
  stream += &#96;M 100644 inline src/f&#36;{i % 100}.js&#92;ndata &#36;{Buffer.byteLength(body)}&#92;n&#36;{body}&#92;n&#96;;
}
git(['fast-import', '--quiet'], stream);
git(['reset', '-q', '--hard', 'main']);
fs.appendFileSync(&#96;&#36;{dir}/src/f1.js&#96;, "export const extra = 'LAB-1';&#92;n");
git(['add', 'src/f1.js']);

const median = (args) =&gt; {
  const times = [];
  for (let i = 0; i &lt; 5; i++) {
    const t = performance.now();
    const r = spawnSync('gitleaks', [...args, '--no-banner', '--log-level', 'error', dir], { env });
    if (r.status !== 0) throw new Error(&#96;gitleaks exit &#36;{r.status}: &#36;{r.stderr}&#96;);
    times.push(performance.now() - t);
  }
  return times.sort((a, b) =&gt; a - b)[2];
};

console.log(&#96;kho thử: &#36;{git(['rev-list', '--count', 'HEAD']).trim()} commit, &#36;{fs.readdirSync(&#96;&#36;{dir}/src&#96;).length} tệp&#96;);
console.log('đầu vào được quét              giai đoạn hợp   thời gian (trung vị 5 lần)');
for (const [label, stage, args] of [
  ['phần đã git add (1 dòng)', 'pre-commit', ['git', '--pre-commit', '--staged']],
  ['10 commit cuối', 'pr', ['git', '--log-opts=HEAD~10..HEAD']],
  ['cây tệp hiện tại', '(để so)', ['dir']],
  [&#96;toàn bộ &#36;{COMMITS} commit&#96;, 'main / ban đêm', ['git']],
]) console.log(&#96;&#36;{label.padEnd(31)}&#36;{stage.padEnd(16)}&#36;{(median(args) / 1000).toFixed(2)} s&#96;);
fs.rmSync(dir, { recursive: true, force: true }); // delete the test repo to save disk</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/03-do-thoi-gian.mjs</code></pre>
<div class="out">kho thử: 20000 commit, 100 tệp
đầu vào được quét              giai đoạn hợp   thời gian (trung vị 5 lần)
phần đã git add (1 dòng)       pre-commit      0.03 s
10 commit cuối                 pr              0.04 s
cây tệp hiện tại               (để so)         0.03 s
toàn bộ 20000 commit           main / ban đêm  1.66 s</div>
<p>Columns: input scanned, suitable stop, time (median of 5 runs). One session on the authoring machine; your numbers will differ. The first three rows are roughly the cost of starting the program. The last row grows with history, so it will keep growing as the project ages, while the staged scan stays small. Do not read these numbers as “every scanner takes milliseconds”: analysis that builds a model of your whole program, builds an image, or crawls a running app takes far longer. Measure yours before deciding where it goes.</p>
<h3>What blocks a merge, and what only reports</h3>
<p><strong>Block</strong> means a finding stops the change. <strong>Warn</strong> (report only) means the finding is recorded and the change continues. If everything blocks, the team switches the gate off within a week of real deadlines. If everything only warns, nobody reads the report. A fire alarm that rings for burnt toast teaches people to stay in their seats. Before giving a check the right to block, ask four questions (this is the working rule of this course, not a standard):</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Ask 1</span><span class="lz-t">Is it usually right?</span><span class="lz-d">Many false alarms: start in warn.</span></div>
<div class="lz-step"><span class="lz-k">Ask 2</span><span class="lz-t">Is the harm serious and hard to undo?</span><span class="lz-d">A leaked key cannot be un-leaked.</span></div>
<div class="lz-step"><span class="lz-k">Ask 3</span><span class="lz-t">Did this change introduce it?</span><span class="lz-d">Do not punish today’s author for old debt.</span></div>
<div class="lz-step"><span class="lz-k">Ask 4</span><span class="lz-t">Can the author fix it now?</span><span class="lz-d">No released fix: blocking only freezes the team.</span></div></div>
<table><thead><tr><th>Check on LabFlow</th><th>pre-commit</th><th>PR</th><th>main</th><th>Release</th><th>Runtime</th><th>Why</th></tr></thead><tbody><tr><td>Secrets</td><td>block</td><td>block</td><td>block</td><td>—</td><td>—</td><td>Reliable on known key formats, damage is hard to undo</td></tr>
<tr><td>Workflow lint</td><td>—</td><td>block</td><td>block</td><td>—</td><td>—</td><td>An injection hands strangers your CI</td></tr>
<tr><td>Shell lint</td><td>warn</td><td>warn</td><td>warn</td><td>—</td><td>—</td><td>Mostly quality</td></tr>
<tr><td>SAST</td><td>—</td><td>warn</td><td>warn</td><td>warn</td><td>—</td><td>New rule, not yet trusted</td></tr>
<tr><td>SCA</td><td>—</td><td>warn</td><td>warn</td><td>block</td><td>warn</td><td>Visible early, decided before shipping</td></tr></tbody></table>
<p>“—” means the check does not run there in this example. A new rule moving from warn to block after the team has looked at its mistakes is normal and healthy. How to triage noise and block only <em>new</em> findings is <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a>; exceptions with an expiry date and an approver are <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">lesson 9.2</a>. The table becomes a file, <code>gates.yml</code>, so that a change to the policy goes through review like any code:</p>
<p>What does <code>block</code> mean at main, where the merge has already happened? It only turns the run <strong>red</strong>. You can use that red run to stop a release or deploy further down the line (only if that step is wired to require it) and to force an immediate fix. It does not remove the merged commit, and a secret that got in must be revoked.</p>
<pre><code class="language-yaml"># LabFlow's gate map: what is checked, where, and whether it blocks or only reports.
# block = a finding stops the line · warn = report and continue · not listed = not run
# budget_seconds is a number the team picks, not a standard.
stages:
  pre-commit: { budget_seconds: 10 }
  pr: { budget_seconds: 600 }
  main: { budget_seconds: 1800 }
  release: { budget_seconds: 1800 }
  runtime: { budget_seconds: 3600 }
checks:
  secrets: { pre-commit: block, pr: block, main: block }
  workflow-lint: { pr: block, main: block }
  shell-lint: { pre-commit: warn, pr: warn, main: warn }
  sast: { pr: warn, main: warn, release: warn }
  sca: { pr: warn, main: warn, release: block, runtime: warn }</code></pre>
<p>And a list of <em>fake</em> advisories (public notices that a library version is vulnerable) for the SCA simulation, <code>advisories.json</code>:</p>
<pre><code class="language-json">[
  { "id": "DEMO-2026-0001", "package": "demo-upload", "fixedIn": "1.3.0", "severity": "high", "published": "2026-12-05" }
]</code></pre>
<h3>Try it 2: a gate that reads the map</h3>
<p><code>04-cong.mjs</code> takes a stage name, a repository and a date. gitleaks, actionlint and shellcheck are the real programs. “sast” is one regular expression looking for <code>exec(</code> with string concatenation, and “sca” compares versions with the fake list: both are simulations that keep only the block/warn flow and ignore everything a real analyser does (data flow, version ranges, many ecosystems).</p>
<p>Three more limits:</p>
<ul><li>The lint and simulated checks read the files in the working folder, not the exact staged or committed version.</li>
<li>Only <code>secrets</code> is narrowed to the new commits. <code>workflow-lint</code>, which blocks, reads <em>every</em> workflow file, so an old error already on <code>main</code> blocks your PR too. That goes against question 3, “did this change introduce it?”. How to filter for new findings only is <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a>.</li>
<li><code>budget_seconds</code> is written in the map but this small program does not enforce it.</li></ul>
<p>For example: a teammate left an injectable line in <code>old.yml</code> on <code>main</code> last month, and your PR only edits the README. <code>secrets</code> passes because your commits are clean, yet <code>workflow-lint</code> still reports <code>old.yml</code> and the PR is blocked.</p>
<pre><code class="language-javascript">// Runs the gate of ONE stage according to gates.yml. gitleaks, actionlint, shellcheck are REAL.
// "sast" and "sca" are very crude SIMULATIONS, only to show the block/report flow.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = path.dirname(fileURLToPath(import.meta.url));
const [stage, repo, date = new Date().toISOString().slice(0, 10)] = process.argv.slice(2);
const map = yaml.load(fs.readFileSync(&#96;&#36;{here}/gates.yml&#96;, 'utf8'));
if (!map.stages[stage] || !repo) {
  console.log(&#96;cách dùng: node 04-cong.mjs &lt;&#36;{Object.keys(map.stages).join('|')}&gt; &lt;kho&gt; [ngày]&#96;);
  process.exit(2);
}
const sh = (cmd, args) =&gt; spawnSync(cmd, args, { cwd: repo, encoding: 'utf8' });
// A tool counts as "having run" only if its exit code is on the expected list
const must = (cmd, args, ok) =&gt; {
  const r = sh(cmd, args);
  if (r.error || !ok.includes(r.status)) throw new Error(&#96;&#36;{cmd} không chạy được (exit &#36;{r.status ?? 'không có'})&#96;);
  return r;
};
const files = (sub, re) =&gt; (fs.existsSync(&#96;&#36;{repo}/&#36;{sub}&#96;)
  ? fs.readdirSync(&#96;&#36;{repo}/&#36;{sub}&#96;, { recursive: true }).filter((f) =&gt; re.test(f)).sort().map((f) =&gt; &#96;&#36;{sub}/&#36;{f}&#96;)
  : []);

const checks = {
  secrets() {
    const scope = { 'pre-commit': ['--pre-commit', '--staged'], pr: ['--log-opts=main..HEAD'] }[stage] ?? [];
    // gitleaks still exits 0 when the base revision does not exist, so check it first
    if (stage === 'pr') must('git', ['rev-parse', '--verify', '--quiet', 'main^{commit}'], [0]);
    const r = must('gitleaks', ['git', ...scope, '--exit-code', '7', '--redact', '--no-banner',
      '--log-level', 'error', '--report-format', 'json', '--report-path', '-', '.'], [0, 7]);
    return JSON.parse(r.stdout).map((f) =&gt; &#96;&#36;{f.RuleID} &#36;{f.File}:&#36;{f.StartLine}&#96;);
  },
  'workflow-lint'() {
    const list = files('.github/workflows', /&#92;.ya?ml$/);
    if (!list.length) return [];
    const r = must('actionlint', ['-no-color', '-oneline', '-shellcheck=', ...list], [0, 1]);
    return r.stdout.trim().split('&#92;n').filter(Boolean)
      .map((l) =&gt; l.replace(/^(&#92;S+?:&#92;d+):&#92;d+: "([^"]+)" is potentially untrusted.*/, '$1 untrusted input $2'));
  },
  'shell-lint'() {
    const list = files('scripts', /&#92;.sh$/);
    if (!list.length) return [];
    const r = must('shellcheck', ['-f', 'gcc', ...list], [0, 1]);
    return r.stdout.trim().split('&#92;n').filter(Boolean).map((l) =&gt; l.replace(/:&#92;d+: &#92;w+: .*(&#92;[SC&#92;d+&#92;])$/, ' $1'));
  },
  sast() {
    return files('src', /&#92;.js$/).flatMap((f) =&gt; fs.readFileSync(&#96;&#36;{repo}/&#36;{f}&#96;, 'utf8').split('&#92;n')
      .flatMap((line, i) =&gt; (/&#92;bexec(Sync)?&#92;(.*['"&#96;]&#92;s*&#92;+/.test(line) ? [&#96;exec-concat &#36;{f}:&#36;{i + 1}&#96;] : [])));
  },
  sca() {
    const lock = JSON.parse(fs.readFileSync(&#96;&#36;{repo}/package-lock.json&#96;, 'utf8'));
    const older = (a, b) =&gt; a.localeCompare(b, 'en', { numeric: true }) &lt; 0; // only correct for x.y.z
    return JSON.parse(fs.readFileSync(&#96;&#36;{here}/advisories.json&#96;, 'utf8'))
      .filter((a) =&gt; a.published &lt;= date) // was this flaw already public on that date?
      .flatMap((a) =&gt; {
        const got = lock.packages[&#96;node_modules/&#36;{a.package}&#96;]?.version;
        return got &amp;&amp; older(got, a.fixedIn) ? [&#96;&#36;{a.id} &#36;{a.package}@&#36;{got} -&gt; &#36;{a.fixedIn} (&#36;{a.severity})&#96;] : [];
      });
  },
};

console.log('MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật');
console.log(&#96;== cổng &#36;{stage} (ngày &#36;{date})&#96;);
let red = false;
for (const [name, modes] of Object.entries(map.checks)) {
  const mode = modes[stage];
  if (!mode) continue;
  if (!['block', 'warn'].includes(mode)) throw new Error(&#96;chế độ lạ "&#36;{mode}" ở &#36;{name}&#96;);
  let found;
  try {
    found = checks[name]();
  } catch (e) {
    red = true; // a scanner that could not run NEVER counts as a pass, not even in warn mode
    console.log(&#96;ERROR &#36;{name.padEnd(14)}&#36;{e.message}&#96;);
    continue;
  }
  const verdict = !found.length ? 'PASS' : mode === 'block' ? 'BLOCK' : 'WARN';
  if (verdict === 'BLOCK') red = true;
  console.log(&#96;&#36;{verdict.padEnd(6)}&#36;{name.padEnd(14)}[&#36;{mode}] &#36;{found.length} phát hiện&#96;);
  for (const f of found) console.log(&#96;        &#36;{f}&#96;);
}
console.log(red ? 'GATE: RED' : 'GATE: GREEN');
process.exitCode = red ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/01-tao-kho.mjs
node chay/dso-1-2-ban-do/04-cong.mjs pr tmp/dso12-labflow 2026-12-08
echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật
== cổng pr (ngày 2026-12-08)
BLOCK secrets       [block] 1 phát hiện
        github-pat src/config.js:1
BLOCK workflow-lint [block] 1 phát hiện
        .github/workflows/greet.yml:9 untrusted input github.event.pull_request.title
WARN  shell-lint    [warn] 1 phát hiện
        scripts/backup.sh:3 [SC2086]
WARN  sast          [warn] 1 phát hiện
        exec-concat src/report.js:2
WARN  sca           [warn] 1 phát hiện
        DEMO-2026-0001 demo-upload@1.2.0 -&gt; 1.3.0 (high)
GATE: RED
exit 1</div>
<p>“phát hiện” means findings. Five checks ran; two are allowed to block and both did. The three warnings are old debt on <code>main</code>: the author sees them, but they do not stop this PR. Note that the secret is found although the current file no longer contains it.</p>
<p>The fix is <code>05-sua.mjs</code>: the title now travels through an environment variable, and the branch is squashed into one clean commit. Why that variable matters is covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a> and <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">lesson 8.4</a>.</p>
<pre><code class="language-javascript">// Fix the two BLOCKING items at the PR gate. Only OK because the branch is NOT pushed: once pushed, revoke the key first.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const dir = 'tmp/dso12-labflow';
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { env }).toString().trim();
const wf = &#96;&#36;{dir}/.github/workflows/greet.yml&#96;;

// 1) the PR title travels through an environment variable, never pasted into the script
const fixed = fs.readFileSync(wf, 'utf8').replace(/ {6}- run: echo.*&#92;n/,
  '      - env:&#92;n          TITLE: &#36;{{ github.event.pull_request.title }}&#92;n        run: echo "PR title $TITLE"&#92;n');
// 2) squash the branch into one clean commit; the commit holding the token is gone
git('reset', '-q', '--soft', 'main');
fs.writeFileSync(wf, fixed);
git('add', '-A');
git('-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', 'commit', '-qm', 'them workflow chao PR');
console.log(&#96;đã sửa: &#36;{git('rev-list', '--count', 'main..HEAD')} commit mới so với main&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/05-sua.mjs
node chay/dso-1-2-ban-do/04-cong.mjs pr tmp/dso12-labflow 2026-12-08
echo "exit $?"</code></pre>
<div class="out">đã sửa: 1 commit mới so với main
MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật
== cổng pr (ngày 2026-12-08)
PASS  secrets       [block] 0 phát hiện
PASS  workflow-lint [block] 0 phát hiện
WARN  shell-lint    [warn] 1 phát hiện
        scripts/backup.sh:3 [SC2086]
WARN  sast          [warn] 1 phát hiện
        exec-concat src/report.js:2
WARN  sca           [warn] 1 phát hiện
        DEMO-2026-0001 demo-upload@1.2.0 -&gt; 1.3.0 (high)
GATE: GREEN
exit 0</div>
<div class="callout danger"><p>Rewriting history is acceptable here only because this branch never left your machine. If a real secret has been pushed, treat it as stolen: revoke or rotate it <strong>first</strong>, clean history afterwards. Deleting commits does not un-leak anything. Chapter 2 does the full drill.</p></div>
<p>Green does not mean “no problems”. It means “nothing that this team decided to block”. Those three warnings still need an owner, or they will still be there next year.</p>
<h3>“Report only” must not mean “fine even if it crashed”</h3>
<p>A gate learns what happened from the exit code. The catch: tools use different numbers, and “I found something” can look exactly like “I could not run”. <code>07-ma-thoat.mjs</code> asks them directly:</p>
<pre><code class="language-javascript">// REAL exit codes of three tools in different situations. Run 01 first (uses tmp/dso12-labflow).
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const repo = 'tmp/dso12-labflow';
const empty = 'tmp/dso12-khong-phai-git';
fs.rmSync(empty, { recursive: true, force: true });
fs.mkdirSync(empty, { recursive: true });
fs.writeFileSync('tmp/dso12-ok.sh', '#!/usr/bin/env bash&#92;necho ok&#92;n');
fs.writeFileSync('tmp/dso12-bad.sh', '#!/usr/bin/env bash&#92;necho $1&#92;n');
// GIT_CEILING_DIRECTORIES: stop git from climbing up to find a parent repository
const env = { ...process.env, GIT_CEILING_DIRECTORIES: &#96;&#36;{process.cwd()}/tmp&#96; };
const code = (cmd, args) =&gt; spawnSync(cmd, args, { env }).status;
const leaks = (...a) =&gt; code('gitleaks', ['git', '--no-banner', '--log-level', 'error', ...a]);
const row = (label, status) =&gt; console.log(&#96;&#36;{label.padEnd(52)}exit &#36;{status}&#96;);

console.log('--- gitleaks (mặc định)');
row('có bí mật', leaks(repo));
row('tệp cấu hình -c không tồn tại', leaks('-c', 'khong-co.toml', repo));
row('thư mục không phải kho git (không quét được gì)', leaks(empty));
console.log('--- gitleaks --exit-code 7');
row('có bí mật', leaks('--exit-code', '7', repo));
row('tệp cấu hình -c không tồn tại', leaks('--exit-code', '7', '-c', 'khong-co.toml', repo));
console.log('--- shellcheck');
row('sạch', code('shellcheck', ['tmp/dso12-ok.sh']));
row('có phát hiện', code('shellcheck', ['tmp/dso12-bad.sh']));
row('tệp không tồn tại', code('shellcheck', ['khong-co.sh']));
console.log('--- actionlint');
row('có phát hiện', code('actionlint', [&#96;&#36;{repo}/.github/workflows/greet.yml&#96;]));
row('tệp không tồn tại', code('actionlint', ['khong-co.yml']));
console.log('--- kiểu "chỉ báo" bằng || true');
row('gitleaks hỏng cấu hình || true', code('bash', ['-c', &#96;gitleaks git -c khong-co.toml &#36;{repo} || true&#96;]));</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/01-tao-kho.mjs
node chay/dso-1-2-ban-do/07-ma-thoat.mjs</code></pre>
<div class="out">--- gitleaks (mặc định)
có bí mật                                           exit 1
tệp cấu hình -c không tồn tại                       exit 1
thư mục không phải kho git (không quét được gì)     exit 0
--- gitleaks --exit-code 7
có bí mật                                           exit 7
tệp cấu hình -c không tồn tại                       exit 1
--- shellcheck
sạch                                                exit 0
có phát hiện                                        exit 1
tệp không tồn tại                                   exit 2
--- actionlint
có phát hiện                                        exit 1
tệp không tồn tại                                   exit 3
--- kiểu "chỉ báo" bằng || true
gitleaks hỏng cấu hình || true                      exit 0</div>
<p>Rows say: “has a secret”, “missing config file”, “not a Git repository (nothing could be scanned)”, “clean”, “has findings”, “missing file”. Three lessons. gitleaks by default returns 1 both for a leak and for a broken configuration; <code>--exit-code 7</code> separates them. Pointed at a folder that is not a repository, it returns 0. And adding <code>|| true</code> turns a broken scanner into a success. That is why <code>04-cong.mjs</code> accepts only the codes it expects and prints <code>ERROR</code> otherwise, even for a warn-only check.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — making a check “report only” with <code>|| true</code> or <code>continue-on-error: true</code>.</strong> Both swallow every failure, including “the tool never ran”. GitHub documents that <code>continue-on-error</code> prevents a job (or workflow run) from failing when the step (or job) fails; it does not ask why it failed. Prefer this: let the report job turn red honestly, and simply do not list it among the checks required to merge.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — quality gates</a>: a red check blocks nothing until a branch rule requires it, and one aggregate job is the robust thing to require. This lesson decides <em>which</em> security checks go behind that job.</p></div>
<h3>Try it 3: blocking a release is not blocking a merge</h3>
<p>Merging says “this code joins the team’s code”. Releasing says “users will now run this”. In our map, a vulnerable library only warns at the PR but blocks the release. Run the release gate twice on the <em>same</em> lockfile, changing only the date:</p>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/01-tao-kho.mjs
node chay/dso-1-2-ban-do/05-sua.mjs
node chay/dso-1-2-ban-do/04-cong.mjs release tmp/dso12-labflow 2026-12-01
node chay/dso-1-2-ban-do/04-cong.mjs release tmp/dso12-labflow 2026-12-08</code></pre>
<p>(The first two lines rebuild the fixed branch.) Output of the check dated 01/12:</p>
<div class="out">MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật
== cổng release (ngày 2026-12-01)
WARN  sast          [warn] 1 phát hiện
        exec-concat src/report.js:2
PASS  sca           [block] 0 phát hiện
GATE: GREEN
exit 0</div>
<p>Dated 08/12:</p>
<div class="out">MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật
== cổng release (ngày 2026-12-08)
WARN  sast          [warn] 1 phát hiện
        exec-concat src/report.js:2
BLOCK sca           [block] 1 phát hiện
        DEMO-2026-0001 demo-upload@1.2.0 -&gt; 1.3.0 (high)
GATE: RED
exit 1</div>
<p>Not one line of code changed. The fake advisory is dated 05/12, so on 01/12 nobody knew. This is why a pipeline that only checks <em>changes</em> is not enough. Log4Shell (CVE-2021-44228, made public in December 2021; a CVE is the public ID of one specific flaw) is the real example: a remote code execution flaw in the Log4j 2 logging library, sitting in software that had been built and shipped long before.</p>
<p>So the last stop is a <em>scheduled rescan</em> of what is already running:</p>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/04-cong.mjs runtime tmp/dso12-labflow 2026-12-08</code></pre>
<div class="out">MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật
== cổng runtime (ngày 2026-12-08)
WARN  sca           [warn] 1 phát hiện
        DEMO-2026-0001 demo-upload@1.2.0 -&gt; 1.3.0 (high)
GATE: GREEN
exit 0</div>
<p>The gate is green although there is a finding, on purpose: there is nothing to block at runtime. A warning here must become a task with an owner and a deadline (chapter 10). Then fix it with <code>06-nang-goi.mjs</code> and run the release gate again:</p>
<pre><code class="language-javascript">// Upgrade the vulnerable package in the fake lockfile (in a real repo, let npm rewrite it).
import fs from 'node:fs';
const file = 'tmp/dso12-labflow/package-lock.json';
const lock = JSON.parse(fs.readFileSync(file, 'utf8'));
lock.packages['node_modules/demo-upload'].version = '1.3.0';
fs.writeFileSync(file, JSON.stringify(lock, null, 2) + '&#92;n');
console.log('demo-upload 1.2.0 -&gt; 1.3.0');</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/06-nang-goi.mjs
node chay/dso-1-2-ban-do/04-cong.mjs release tmp/dso12-labflow 2026-12-08</code></pre>
<div class="out">demo-upload 1.2.0 -&gt; 1.3.0
MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật
== cổng release (ngày 2026-12-08)
WARN  sast          [warn] 1 phát hiện
        exec-concat src/report.js:2
PASS  sca           [block] 0 phát hiện
GATE: GREEN
exit 0</div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Merge gate (PR)</div><div class="lz-nsub">Stops what this change makes worse: new secret, new injection.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Release gate</div><div class="lz-nsub">Stops what users must not receive, even if it was merged weeks ago.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Runtime rescan</div><div class="lz-nsub">Finds what became known after shipping, and opens work.</div></div></div></div>
<p>The first box is the goal. In the small program of this lesson only <code>secrets</code> really meets it; <code>workflow-lint</code> still blocks on old errors, as noted in step 2.</p>
<p>The release gate has one more duty: check <em>exactly the thing you will ship</em>. If you scan one build and deploy another, the scan proves nothing. Tie both to one commit SHA (the unique fingerprint of a commit) or one image digest (the fingerprint of an image’s content); signing and verification are chapter 7.</p>
<h3>Pipeline time is limited</h3>
<p>A developer waiting on a PR either switches to other work or starts looking for a way around. So give every stop a <strong>time budget</strong> and treat exceeding it as a defect. The numbers below are an example for a small team, not a standard:</p>
<table><thead><tr><th>Stop</th><th>Example budget</th><th>What fits</th><th>What to push right</th></tr></thead><tbody><tr><td>pre-commit</td><td>seconds</td><td>Staged secrets, formatting</td><td>Full-project analysis, tests with a database</td></tr>
<tr><td>PR</td><td>about 10 minutes</td><td>Tests, SAST and SCA in parallel</td><td>Full history, wide test matrices</td></tr>
<tr><td>main / nightly</td><td>tens of minutes</td><td>Full history, deeper rule sets</td><td>Long active DAST</td></tr>
<tr><td>Release</td><td>agreed per team</td><td>Image scan, SBOM, signature, smoke test</td><td>Anything that does not decide “ship or not”</td></tr></tbody></table>
<p>What a person waits for is not the sum of all jobs but the longest chain of jobs that depend on each other, the <em>critical path</em>. <code>pipeline.yml</code> (shown in the next section) says who waits for whom; <code>durations.json</code> holds <strong>assumed</strong> minutes so you can redo the arithmetic with your own:</p>
<pre><code class="language-json">{
  "event": "pull_request",
  "budgetMinutes": 10,
  "assumedMinutes": { "secrets-pr": 1, "workflow-lint": 1, "test": 6, "deps-report": 2, "secrets-history": 8, "sast": 7, "pr-gate": 0.5 }
}</code></pre>
<pre><code class="language-javascript">// SIMULATION (not real GitHub): reads needs/if from pipeline.yml and adds up ASSUMED durations.
import fs from 'node:fs';
import yaml from 'js-yaml';

const here = 'chay/dso-1-2-ban-do';
const wf = yaml.load(fs.readFileSync(&#96;&#36;{here}/pipeline.yml&#96;, 'utf8'));
const cfg = JSON.parse(fs.readFileSync(&#96;&#36;{here}/durations.json&#96;, 'utf8'));
// The simulation only understands the two forms of if used in this file
const runsOnPr = (job) =&gt; !String(job.if ?? '').includes("!= 'pull_request'");
const base = Object.fromEntries(Object.entries(wf.jobs).filter(([, j]) =&gt; runsOnPr(j)));

function plan(title, jobs) {
  const done = new Map();
  const finish = (name) =&gt; {
    if (done.has(name)) return done.get(name);
    const minutes = cfg.assumedMinutes[name];
    if (minutes === undefined) throw new Error(&#96;chưa có thời gian giả định cho &#36;{name}&#96;);
    const deps = [jobs[name].needs ?? []].flat();
    const before = deps.map((d) =&gt; ({ d, t: finish(d).t })).sort((a, b) =&gt; b.t - a.t)[0];
    const value = { t: minutes + (before?.t ?? 0), path: [...(before ? finish(before.d).path : []), name] };
    done.set(name, value);
    return value;
  };
  const wait = (names) =&gt; names.map(finish).sort((a, b) =&gt; b.t - a.t)[0];
  const total = Object.keys(jobs).reduce((s, n) =&gt; s + cfg.assumedMinutes[n], 0);
  const gate = wait(['pr-gate']);
  console.log(&#96;== &#36;{title}&#96;);
  console.log(&#96;   job chạy ở PR: &#36;{Object.keys(jobs).join(', ')}&#96;);
  console.log(&#96;   tổng phút máy: &#36;{total} · người chờ cổng: &#36;{gate.t} phút (&#36;{gate.path.join(' -&gt; ')})&#96;);
  console.log(&#96;   ngân sách &#36;{cfg.budgetMinutes} phút: &#36;{gate.t &lt;= cfg.budgetMinutes ? 'VỪA' : 'VƯỢT'}&#96;);
}

console.log('MÔ PHỎNG (không phải GitHub thật) — thời gian là GIẢ ĐỊNH trong durations.json, không tính thời gian chờ máy');
plan('như trong pipeline.yml', base);
const extra = (needs) =&gt; ({ ...base, sast: { needs }, 'pr-gate': { needs: [...base['pr-gate'].needs, 'sast'] } });
plan('thêm sast chặn, xếp SAU test', extra(['test']));
plan('thêm sast chặn, chạy SONG SONG', extra([]));</code></pre>
<p>Save <code>pipeline.yml</code> from the next section first, then:</p>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/08-ngan-sach.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub thật) — thời gian là GIẢ ĐỊNH trong durations.json, không tính thời gian chờ máy
== như trong pipeline.yml
   job chạy ở PR: secrets-pr, workflow-lint, test, deps-report, pr-gate
   tổng phút máy: 10.5 · người chờ cổng: 6.5 phút (test -&gt; pr-gate)
   ngân sách 10 phút: VỪA
== thêm sast chặn, xếp SAU test
   job chạy ở PR: secrets-pr, workflow-lint, test, deps-report, pr-gate, sast
   tổng phút máy: 17.5 · người chờ cổng: 13.5 phút (test -&gt; sast -&gt; pr-gate)
   ngân sách 10 phút: VƯỢT
== thêm sast chặn, chạy SONG SONG
   job chạy ở PR: secrets-pr, workflow-lint, test, deps-report, pr-gate, sast
   tổng phút máy: 17.5 · người chờ cổng: 7.5 phút (sast -&gt; pr-gate)
   ngân sách 10 phút: VỪA</div>
<p>(“tổng phút máy” = total machine minutes; “người chờ cổng” = how long a person waits for the gate; “VỪA” = within budget, “VƯỢT” = over.) The same extra scan costs the same machine minutes in both layouts, yet one makes people wait 13.5 minutes and the other 7.5. Running in parallel buys waiting time, not machine time.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lever 1</span><span class="lz-t">Run in parallel</span><span class="lz-d">Independent scans should not queue behind tests.</span></div>
<div class="lz-step"><span class="lz-k">Lever 2</span><span class="lz-t">Narrow the scope</span><span class="lz-d">PR scans the new commits; main scans everything.</span></div>
<div class="lz-step"><span class="lz-k">Lever 3</span><span class="lz-t">Move depth right</span><span class="lz-d">Nightly or before release, with someone reading it.</span></div>
<div class="lz-step"><span class="lz-k">Lever 4</span><span class="lz-t">Set a hard limit</span><span class="lz-d">timeout-minutes cancels a stuck job.</span></div></div>
<p>GitHub’s default <code>timeout-minutes</code> for a job is 360, six hours, so set your own. Scheduled workflows run only on the default branch and can be delayed when GitHub is busy, which makes them good for rescans and bad as a gate. Measuring the critical path on real runs is <a href="/courses/github-actions/learn?lessonSlug=ga-7-1-duong-toi-han">GitHub Actions 7.1</a>.</p>
<h3>Putting the map on GitHub Actions</h3>
<p>A <strong>workflow</strong> is a YAML file telling GitHub what to run and when; a <strong>runner</strong> is the machine that runs it. This one covers PR, main and nightly. <code>pr-gate</code> is the only check to require; <code>deps-report</code> reports without being required.</p>
<p>The file does not carry the whole map. Compare it with <code>gates.yml</code> before relying on it:</p>
<table><thead><tr><th>In the map</th><th>Job in pipeline.yml</th><th>Required by pr-gate?</th></tr></thead><tbody><tr><td>secrets (block)</td><td><code>secrets-pr</code>, <code>secrets-history</code></td><td>Yes (<code>secrets-pr</code>)</td></tr>
<tr><td>workflow-lint (block)</td><td><code>workflow-lint</code></td><td>Yes</td></tr>
<tr><td>Project tests (not listed in gates.yml)</td><td><code>test</code></td><td>Yes</td></tr>
<tr><td>sca (warn)</td><td><code>deps-report</code> (npm audit)</td><td>No</td></tr>
<tr><td>shell-lint, sast (warn)</td><td><strong>Not there yet</strong></td><td>—</td></tr></tbody></table>
<p>The release stage (where <code>sca</code> blocks) is not in this file either. Like the local program, the <code>workflow-lint</code> job reads every workflow file, old errors included.</p>
<pre><code class="language-yaml">name: security-gates
on:
  pull_request:
  push:
    branches: [main]
  schedule:
    - cron: '17 19 * * *' # UTC time, that is 02:17 in Vietnam

permissions:
  contents: read

jobs:
  # BLOCKS: scans only the commits this PR adds
  secrets-pr:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Install gitleaks, checksum pinned in this file
        env:
          VERSION: '8.30.1'
          SHA256: '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'
        run: |
          file="gitleaks_&#36;{VERSION}_linux_x64.tar.gz"
          curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          mkdir -p "$RUNNER_TEMP/bin"
          tar -xzf "$file" -C "$RUNNER_TEMP/bin" gitleaks
          echo "$RUNNER_TEMP/bin" &gt;&gt; "$GITHUB_PATH"
      - name: Scan the commits of this pull request
        env:
          BASE: &#36;{{ github.event.pull_request.base.sha }}
          HEAD: &#36;{{ github.event.pull_request.head.sha }}
        run: |
          git rev-parse --verify --quiet "&#36;{BASE}^{commit}"
          git rev-parse --verify --quiet "&#36;{HEAD}^{commit}"
          gitleaks git --redact --no-banner --log-opts="&#36;{BASE}..&#36;{HEAD}" .

  # BLOCKS: errors in workflow files, including the injections actionlint recognises
  workflow-lint:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Install actionlint, checksum pinned in this file
        env:
          VERSION: '1.7.12'
          SHA256: '8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8'
        run: |
          file="actionlint_&#36;{VERSION}_linux_amd64.tar.gz"
          curl -sSfLO "https://github.com/rhysd/actionlint/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          mkdir -p "$RUNNER_TEMP/bin"
          tar -xzf "$file" -C "$RUNNER_TEMP/bin" actionlint
          echo "$RUNNER_TEMP/bin" &gt;&gt; "$GITHUB_PATH"
      # shellcheck is kept apart: in gates.yml, shell-lint only reports
      - run: actionlint -no-color -shellcheck= -pyflakes=

  # BLOCKS: runs the project's tests (the authorization tests are yours to write)
  test:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - run: npm ci --ignore-scripts
      # node --test exits 0 even when it finds no test, so demand at least 1 passing test
      - name: Run tests, fail if none passed
        run: |
          node --test &#92;
            --test-reporter=spec --test-reporter-destination=stdout &#92;
            --test-reporter=tap --test-reporter-destination="$RUNNER_TEMP/test.tap"
          grep -Eq '^# pass [1-9]' "$RUNNER_TEMP/test.tap"

  # REPORT ONLY: it still shows red, but the gate does not require this job
  deps-report:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - run: npm audit --audit-level=high

  # DEEP: the whole history, only on main and nightly
  secrets-history:
    if: github.event_name != 'pull_request'
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Install gitleaks, checksum pinned in this file
        env:
          VERSION: '8.30.1'
          SHA256: '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'
        run: |
          file="gitleaks_&#36;{VERSION}_linux_x64.tar.gz"
          curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          mkdir -p "$RUNNER_TEMP/bin"
          tar -xzf "$file" -C "$RUNNER_TEMP/bin" gitleaks
          echo "$RUNNER_TEMP/bin" &gt;&gt; "$GITHUB_PATH"
      - run: gitleaks git --redact --no-banner .

  # The ONLY required check: put this name in the ruleset
  pr-gate:
    needs: [secrets-pr, workflow-lint, test]
    if: always() &amp;&amp; github.event_name == 'pull_request'
    runs-on: ubuntu-24.04
    timeout-minutes: 2
    steps:
      - env:
          SECRETS: &#36;{{ needs.secrets-pr.result }}
          LINT: &#36;{{ needs.workflow-lint.result }}
          TESTS: &#36;{{ needs.test.result }}
        run: test "$SECRETS" = success &amp;&amp; test "$LINT" = success &amp;&amp; test "$TESTS" = success</code></pre>
<p>Choices to notice: actions are pinned by full commit SHA, the token can only read, gitleaks and actionlint are downloaded with checksums written in the file, both ends of the range are verified, every job has a timeout. Check the file before pushing it:</p>
<p>One choice deserves its own warning. <code>node --test</code> that finds no test file prints <code>tests 0</code> and exits 0: green while blind. So the <code>test</code> job also demands at least one <em>passing</em> test. That is only a floor: Node counts an empty test file as one passing test (measured on Node 26.8.1 and 22.23.5), and no count can tell whether an authorization test exists. Those tests are yours to write; check the number of tests in the log and read their names.</p>
<pre><code class="language-javascript">// Check pipeline.yml (js-yaml + REAL actionlint), then try its run steps on your own machine.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { spawnSync } from 'node:child_process';

const file = 'chay/dso-1-2-ban-do/pipeline.yml';
const wf = yaml.load(fs.readFileSync(file, 'utf8'));
console.log(&#96;khoá cấp cao: &#36;{Object.keys(wf).join(', ')}&#96;);
console.log(&#96;job: &#36;{Object.keys(wf.jobs).join(', ')}&#96;);
const r = spawnSync('actionlint', ['-no-color', file], { encoding: 'utf8' });
console.log(&#96;actionlint exit &#36;{r.status}&#36;{r.stdout.trim() ? &#96;&#92;n&#36;{r.stdout.trim()}&#96; : ', không báo lỗi nào'}&#96;);

const step = wf.jobs['secrets-pr'].steps.at(-1).run;
const rev = (x) =&gt; spawnSync('git', ['-C', 'tmp/dso12-labflow', 'rev-parse', x], { encoding: 'utf8' }).stdout.trim();
for (const [label, BASE] of [['mốc đúng', rev('main')], ['mốc không tồn tại', '0'.repeat(40)]]) {
  const s = spawnSync('bash', ['-e', '-c', step], { cwd: 'tmp/dso12-labflow', env: { ...process.env, BASE, HEAD: rev('HEAD') } });
  console.log(&#96;bước quét PR, &#36;{label}: exit &#36;{s.status}&#96;);
}
// A temporary folder holding exactly one file, to run one run step against it
const runIn = (name, file, text, script) =&gt; {
  const dir = &#96;tmp/dso12-&#36;{name}&#96;;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(&#96;&#36;{dir}/&#36;{file}&#96;), { recursive: true });
  fs.writeFileSync(&#96;&#36;{dir}/&#36;{file}&#96;, text);
  spawnSync('git', ['init', '-q', dir]);
  return spawnSync('bash', ['-e', '-c', script], { cwd: dir, env: { ...process.env, RUNNER_TEMP: '.' }, encoding: 'utf8' });
};

const lint = wf.jobs['workflow-lint'].steps.at(-1).run;
const greet = (run, extra = '') =&gt; &#96;on: pull_request
jobs:
  greet:
    runs-on: ubuntu-24.04
    steps:
      - run: &#36;{run}
&#36;{extra}&#96;;
const title = '&#36;{{ github.event.pull_request.title }}';
for (const [label, text] of [
  ['tiêu đề PR dán vào script', greet(&#96;echo "&#36;{title}"&#96;)],
  ['tiêu đề PR qua biến env', greet('echo "$TITLE"', &#96;        env:&#92;n          TITLE: &#36;{title}&#92;n&#96;)],
]) {
  const l = runIn('lint', '.github/workflows/greet.yml', text, lint);
  console.log(&#96;bước actionlint, &#36;{label}: exit &#36;{l.status}&#96;);
}

const testStep = wf.jobs.test.steps.at(-1).run;
const head = "import { test } from 'node:test';&#92;n";
for (const [label, file, text] of [
  ['không có tệp test', 'README.md', 'x&#92;n'],
  ['test duy nhất bị skip', 'a.test.mjs', &#96;&#36;{head}test.skip('x', () =&gt; {});&#92;n&#96;],
  ['một test đạt', 'a.test.mjs', &#96;&#36;{head}test('x', () =&gt; {});&#92;n&#96;],
  ['một test hỏng', 'a.test.mjs', &#96;&#36;{head}test('x', () =&gt; { throw new Error('x'); });&#92;n&#96;],
  ['tệp test rỗng', 'a.test.mjs', ''],
]) {
  console.log(&#96;bước test, &#36;{label}: exit &#36;{runIn('test', file, text, testStep).status}&#96;);
}

const gate = wf.jobs['pr-gate'].steps[0].run;
for (const [SECRETS, LINT, TESTS] of [['success', 'success', 'success'], ['failure', 'success', 'success'],
  ['success', 'failure', 'success'], ['success', 'success', 'cancelled']]) {
  const g = spawnSync('bash', ['-e', '-c', gate], { env: { ...process.env, SECRETS, LINT, TESTS } });
  console.log(&#96;pr-gate với secrets=&#36;{SECRETS}, workflow-lint=&#36;{LINT}, test=&#36;{TESTS}: exit &#36;{g.status}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/01-tao-kho.mjs
node chay/dso-1-2-ban-do/05-sua.mjs
node chay/dso-1-2-ban-do/09-kiem-workflow.mjs</code></pre>
<div class="out">khoá cấp cao: name, on, permissions, jobs
job: secrets-pr, workflow-lint, test, deps-report, secrets-history, pr-gate
actionlint exit 0, không báo lỗi nào
bước quét PR, mốc đúng: exit 0
bước quét PR, mốc không tồn tại: exit 1
bước actionlint, tiêu đề PR dán vào script: exit 1
bước actionlint, tiêu đề PR qua biến env: exit 0
bước test, không có tệp test: exit 1
bước test, test duy nhất bị skip: exit 1
bước test, một test đạt: exit 0
bước test, một test hỏng: exit 1
bước test, tệp test rỗng: exit 0
pr-gate với secrets=success, workflow-lint=success, test=success: exit 0
pr-gate với secrets=failure, workflow-lint=success, test=success: exit 1
pr-gate với secrets=success, workflow-lint=failure, test=success: exit 1
pr-gate với secrets=success, workflow-lint=success, test=cancelled: exit 1</div>
<p>Reading the Vietnamese output: “không báo lỗi nào” = no errors reported; “mốc đúng / mốc không tồn tại” = valid base / missing base; “tiêu đề PR dán vào script / qua biến env” = PR title pasted into the script / passed through an env variable; “không có tệp test / test duy nhất bị skip / một test đạt / một test hỏng / tệp test rỗng” = no test file / the only test skipped / one passing / one failing / empty test file. The last of those test lines exits 0: that is the hole described above. The script runs the steps as plain bash on your machine, with the locally installed actionlint and Node. That tests their logic, not GitHub and not the download step.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub runner and no network access to a registry) — on your machine you should see:</strong> after pushing the file to <code>.github/workflows/</code> in your own repository and opening a PR, <code>secrets-pr</code>, <code>workflow-lint</code>, <code>test</code>, <code>deps-report</code> and <code>pr-gate</code> run, <code>secrets-history</code> is skipped. Done when: a PR that adds a fake secret turns <code>pr-gate</code> red, so does a PR that pastes the PR title into a <code>run:</code> line, and a ruleset requiring <code>pr-gate</code> disables merging. <code>test</code> and <code>deps-report</code> need a real <code>package-lock.json</code>. The nightly run audits the default branch, which may differ from what is deployed; for production, rescan the released version.</p></div>
<h3>Swapping the simulations for real scanners</h3>
<p>The map stays; only the commands change. Learn each tool in its own chapter; here, look at the options that implement “scope”, “block” and “can be fixed”:</p>
<pre><code class="language-bash"># PR: report only findings that the base commit did not have; exit 1 if there are any
semgrep scan --config p/nodejs --error --baseline-commit "$(git merge-base origin/main HEAD)"

# PR or main: library flaws in the source tree, only serious ones that have a fix
trivy fs --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 .

# Release: scan the exact image you are about to ship
trivy image --severity CRITICAL --ignore-unfixed --exit-code 1 "$LABFLOW_IMAGE"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Semgrep or Trivy) — on your machine you should see:</strong> each command prints its findings and returns a non-zero code when something matches the filter; <code>echo $?</code> right after shows it. Semgrep’s <code>--baseline-commit</code> needs a Git repository without unstaged changes. Both need network access the first time to fetch rules or the vulnerability database. Install by the <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup lesson</a>, which also lists tool versions to avoid. Done when: you have seen one non-zero exit on a planted problem <em>and</em> one error from a deliberately wrong option, and can tell them apart.</p></div>
<h3>Think like the attacker: which stop had a chance?</h3>
<p>Attackers pick the part of the line you are not watching. Reading real incidents against the map shows its holes (the right-hand column is this lesson’s reading):</p>
<table><thead><tr><th>Incident</th><th>What happened</th><th>Which stop could help</th></tr></thead><tbody><tr><td>Codecov, 2021</td><td>The Bash Uploader script was altered to send CI environment variables out.</td><td>Not a code scan. Verify what you download; give each job few secrets; rotate afterwards.</td></tr>
<tr><td>tj-actions/changed-files, CVE-2025-30066</td><td>A popular action was injected with code that exposed secrets in CI logs.</td><td>The pipeline itself: pin by SHA (lesson 8.2).</td></tr>
<tr><td>Log4Shell, 2021</td><td>A flaw became public in a library already shipped.</td><td>Runtime rescan plus an SBOM to answer “where do we use it?”.</td></tr>
<tr><td>xz-utils, 2024 (CVE-2024-3094)</td><td>A backdoor inside upstream releases, noticed because SSH logins used unusual CPU.</td><td>Do not expect any single gate to catch it; watch behaviour and be able to roll back.</td></tr>
<tr><td>Jenkins, CVE-2024-23897</td><td>The built-in CLI allowed reading arbitrary files on the controller.</td><td>Your CI tool is also running software: update it by advisory.</td></tr></tbody></table>
<p>Also notice what an attacker does to the gate itself: edit <code>gates.yml</code> from <code>block</code> to <code>warn</code> inside the same PR that adds the flaw. The map is a security file. Require review from a named owner for it and for the workflow folder.</p>
<h3>How it is done at work</h3>
<ul><li>A small set of high-confidence checks blocks; the rest report and have an owner. Moving a check from report to block is announced beforehand.</li>
<li>A <strong>security champion</strong> (a developer who is the team’s security contact, lesson 1.4) tunes rules and takes complaints about false alarms.</li>
<li>Exceptions are written down, have an expiry and an approver. Fix deadlines depend on severity.</li>
<li>Jobs get minimal permissions; secrets for deployment are short-lived (OIDC: the runner proves its identity and receives a temporary credential) where the platform supports it.</li>
<li>In outsourcing work, the customer may dictate the CI product (Jenkins, GitLab, Azure DevOps…) and a security checklist. The syntax changes; the five stops and four questions do not. This is a general expectation, not a description of one company’s internal process.</li></ul>
<p>First week as a DevOps intern: open the existing pipeline and fill in your own table of stops (what runs, does it block, how long did the last run take). Show your mentor the empty cells. Do not switch a new check to blocking on your own: you can freeze the whole team’s merges.</p>
<h3>cuongthai.com today, and when one server plus a script is enough</h3>
<p>The site is one VPS (a rented virtual server) running Docker Compose. Images are built on a home machine, pushed to a registry (an image store, here GHCR), and deployed by the script <code>deploy-nha.sh</code>.</p>
<table><thead><tr><th>Stop</th><th>In place</th><th>A cheap next step</th></tr></thead><tbody><tr><td>pre-commit</td><td>Not stated in the project notes</td><td>The staged secret scan above</td></tr>
<tr><td>PR / main</td><td>GitHub Actions runs lint and type checks</td><td>Secret scan, dependency report</td></tr>
<tr><td>Release</td><td>A check before pushing the image, added after 18/08/2026</td><td>An image scan that reports first</td></tr>
<tr><td>Runtime</td><td>A smoke test after deploy; a weekly disk clean-up job</td><td>A scheduled dependency rescan</td></tr></tbody></table>
<div class="note-ct"><p><strong>Three real events, read as gate design.</strong> On 18/08/2026 the build, push and container swap were all green, then the backend restarted endlessly and the API was down for about seven minutes: “the build is green” is not “the image runs”, hence a check before pushing. On 02/07/2026 production ran a half-built old version missing a route; the answer was a smoke test that treats 404 as a failed deploy. On 23/09/2026 the deploy script pushed whatever HEAD was at push time, so 26 undeployed commits reached GitHub; now the SHA is fixed at the start. None involved an attacker. All three are about checking the right thing at the right stop.</p></div>
<p>For a one-person project, the full five-stop machinery with a policy file and exception process is more than you need: a staged secret hook, a PR secret scan with tests, and one scheduled dependency audit already cover the expensive mistakes. Grow the map when several people push, when a customer asks for evidence, or when you hold data that would hurt others if leaked.</p>
<h3>Interview questions</h3>
<div class="callout ok"><p><strong>Intern/fresher — Why not run every scan before each commit?</strong></p><p><em>Model answer:</em> It would be too slow, some checks need an image or a running app that does not exist yet, and the developer can bypass a local hook anyway. Keep only fast checks there and repeat the important ones on the server.</p><p><em>Follow-up:</em> Why keep the hook at all if it can be skipped? Because it stops an honest mistake before the secret enters history.</p><p><em>Common mistake:</em> Saying the hook makes the CI check unnecessary.</p></div>
<div class="callout ok"><p><strong>Intern/fresher — A scan step is green. Can you trust it?</strong></p><p><em>Model answer:</em> Only if I know it scanned something. I check the log for the amount scanned, how errors are exit-coded, and I plant a fake finding once to see it turn red.</p><p><em>Follow-up:</em> Give a way it goes green while blind. A shallow clone and a wrong base revision: gitleaks 8.30.1 scanned 0 commits and exited 0 in our test.</p><p><em>Common mistake:</em> “Green means secure.”</p></div>
<div class="callout ok"><p><strong>1–2 years — The team says the security gate is too slow and noisy. What do you do?</strong></p><p><em>Model answer:</em> Measure the critical path and the false alarms per check. Parallelise, narrow PR scope to the change, move deep scans to nightly, demote unreliable rules to report-only with an owner and a date to revisit.</p><p><em>Follow-up:</em> What would you never demote? That depends on the system, but reliable secret detection is a strong candidate, because the damage is hard to undo.</p><p><em>Common mistake:</em> Removing the gate, or adding <code>|| true</code>.</p></div>
<div class="callout ok"><p><strong>3+ years — Design the security gates for a new service.</strong></p><p><em>Model answer:</em> Start from the risks and the inputs each check needs; define the five stops, what blocks and why, time budgets, behaviour when a tool is down, exception process, who owns findings, and how the policy file itself is protected.</p><p><em>Follow-up:</em> The vulnerability database is unreachable on release day — fail open or closed? Say it is a decision made in advance, per check: closed by default, with a named person who can grant a logged, time-limited override.</p><p><em>Common mistake:</em> Listing tools without saying what happens after a finding.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>01-tao-kho.mjs</code>, then <code>04-cong.mjs pr tmp/dso12-labflow 2026-12-08</code>. You should see two BLOCK lines.</li>
<li>In <code>gates.yml</code> change <code>workflow-lint</code> at <code>pr</code> to <code>warn</code>. Predict the result before running. Put it back.</li>
<li>Break the scanner on purpose: prefix the command with <code>GITLEAKS_CONFIG=khong-co.toml</code> (a file that does not exist) and run it.</li>
<li>Run <code>05-sua.mjs</code>, set <code>sast</code> at <code>pr</code> to <code>block</code>, run again. Decide whether that is fair to the author of this branch.</li>
<li>For your own course project, write your own <code>gates.yml</code> and one sentence of reason per <code>block</code>. Keep it for the chapter 1 project milestone.</li></ol><p><strong>Done when:</strong> your three experiments (steps 2, 3, 4) show the same verdict lines as below, and you can say why the last one blocks on code the author never touched.</p></div>
<div class="out">== A. workflow-lint chuyển sang warn ở pr
BLOCK secrets       [block] 1 phát hiện
WARN  workflow-lint [warn] 1 phát hiện
GATE: RED
== B. gitleaks không nạp được cấu hình
ERROR secrets       gitleaks không chạy được (exit 1)
GATE: RED
== C. đã chạy 05, rồi sast chuyển sang block ở pr
BLOCK sast          [block] 1 phát hiện
GATE: RED</div>
<p>Answer to the question in step 4: the finding is in <code>src/report.js</code>, which came from <code>main</code>. It is not fair: blocking on that finding makes today’s author pay off old debt. The fix is to compare with a baseline, which is lesson 1.3.</p>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Gate</span><span class="v">A point where a program decides whether a change may continue.</span></div>
<div class="kv"><span class="k">Shift left</span><span class="v">Run a check as early as its input allows.</span></div>
<div class="kv"><span class="k">Block / warn</span><span class="v">Stop the change, or record and continue.</span></div>
<div class="kv"><span class="k">Exit code</span><span class="v">The number a program returns; the gate decides by it.</span></div>
<div class="kv"><span class="k">Critical path</span><span class="v">The longest chain of dependent jobs; it sets the waiting time.</span></div>
<div class="kv"><span class="k">Fail closed</span><span class="v">If the check cannot run, the gate does not open.</span></div>
<div class="kv"><span class="k">Rescan</span><span class="v">Scan an already released version against new knowledge.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>Five stops: pre-commit, PR, main, release, runtime; what a check reads decides how early it can run.</li>
<li>Left is fast and narrow, right is deep; important checks stand in more than one place.</li>
<li>Block what is reliable, serious, new and fixable; the rest reports and has an owner.</li>
<li>A scanner that did not run is never a pass: check exit codes and scope, and test the gate with a planted finding.</li>
<li>Merge gates judge the change, release gates judge what users receive, rescans catch what became known later.</li>
<li>Waiting time is the critical path; give it a budget and a timeout.</li></ul>
<a class="link-card" href="https://git-scm.com/docs/githooks" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Git — githooks</span><span class="lc-sub">When each hook runs and which ones --no-verify skips.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Scan modes (git, dir, stdin), configuration and exit codes.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">GitHub — Workflow syntax</span><span class="lc-sub">Look up needs, if, timeout-minutes and continue-on-error.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">GitHub — Events that trigger workflows</span><span class="lc-sub">The limits of schedule and pull_request.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">Another view of which checks belong in a delivery pipeline.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/cli-reference" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Semgrep — CLI reference</span><span class="lc-sub">The meaning of --error and --baseline-commit.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪵</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j — Security</span><span class="lc-sub">The official record of Log4Shell and later flaws.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · Bản đồ cổng</span>
<h2>Nhanh ở trái, sâu ở phải: mỗi phép kiểm có một chỗ đứng đúng của nó</h2>
<p class="lead">Bạn đã nghe tên các máy quét. Câu khó hơn là: mỗi cái chạy ở đâu, nó có được quyền chặn đồng đội không, và người ta chịu chờ bao lâu. Học xong bạn viết được một bản đồ cổng thành tệp, chạy nó trên một kho Git thật, và giải thích được vì sao mỗi dòng là “chặn” hay “chỉ báo”.</p>
<h3>Một cái cổng là bốn quyết định, không phải một công cụ</h3>
<p>Hãy nghĩ tới sân bay. Quầy làm thủ tục chỉ xem vé và hộ chiếu: vài chục giây, ai cũng đi qua. Cửa an ninh soi hành lý: chậm hơn, và chặn thật. Có những lượt kiểm hành lý làm phía sau bức tường, lúc bạn đã ngồi uống cà phê. Không ai lục vali ngay ở bãi giữ xe. Phần mềm cũng vậy: chỗ đứng quyết định bạn kiểm được gì và được phép tốn bao lâu.</p>
<p><strong>Pipeline</strong> (đường ống) là chuỗi bước tự động mà một thay đổi đi qua, từ máy bạn tới <em>production</em> (môi trường thật, người dùng đang dùng). <strong>Gate</strong> (cổng) là một điểm trên chuỗi đó, nơi một chương trình quyết định thay đổi có được đi tiếp không. Cổng nào cũng trả lời bốn câu:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Kiểm cái gì</span><span class="lz-d">Phần sắp commit, lockfile, ảnh Docker, hay app đang chạy.</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Chạy lúc nào</span><span class="lz-d">Trước khi commit, lúc mở pull request, sau khi merge…</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Chặn hay chỉ báo</span><span class="lz-d">Có phát hiện thì dừng dây chuyền, hay chỉ ghi lại?</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Được tốn bao lâu</span><span class="lz-d">Một ngân sách thời gian; quá mức là người ta tìm đường vòng.</span></div></div>
<h3>Năm trạm: pre-commit, PR, main, phát hành, lúc chạy</h3>
<p><a href="/courses/devsecops/learn?lessonSlug=dso-1-1-sdlc">Bài 1.1</a> chia đời phần mềm làm sáu giai đoạn, từ yêu cầu tới vận hành. Bài này phóng to đoạn máy tự chạy được, và đặt tên cho năm chỗ có thể treo một phép kiểm.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">pre-commit</span><span class="lz-d">Máy của bạn, ngay trước khi Git tạo commit.</span></div>
<div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Pull request (PR)</span><span class="lz-d">Lời xin gộp nhánh; CI kiểm, người đọc lại.</span></div>
<div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">main</span><span class="lz-d">Nhánh chung sau khi gộp; kèm các lượt chạy ban đêm.</span></div>
<div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Phát hành (release)</span><span class="lz-d">Thứ đã dựng xong, ngay trước khi đưa đi.</span></div>
<div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Lúc chạy (runtime)</span><span class="lz-d">Bản mà người dùng đang thật sự dùng.</span></div></div>
<p><strong>CI</strong> (tích hợp liên tục) là máy chủ tự build và kiểm mỗi thay đổi. <strong>Artifact</strong> (sản phẩm build) là thứ lượt dựng tạo ra: một ảnh Docker, một tệp .jar, một gói giao diện.</p>
<p>Hai chữ nữa sẽ gặp liên tục: <strong>merge</strong> (gộp một nhánh vào nhánh chung) và <strong>deploy</strong> (đưa bản mới lên máy chủ).</p>
<table><thead><tr><th>Trạm</th><th>Ai đang chờ</th><th>Bỏ qua được không?</th><th>Bắt muộn tới đây thì</th></tr></thead><tbody><tr><td>pre-commit</td><td>Chính bạn, đang nhìn terminal</td><td>Được, rất dễ</td><td>Sửa khi chưa ai thấy</td></tr>
<tr><td>PR</td><td>Bạn và người review</td><td>Không, nếu check là bắt buộc</td><td>Sửa trên nhánh của mình</td></tr>
<tr><td>main</td><td>Thường không ai</td><td>Merge xong rồi, không chặn lại được</td><td>Cả đội đã kéo về</td></tr>
<tr><td>Phát hành</td><td>Người đang muốn đưa lên</td><td>Chỉ ai có quyền đi vòng script hay workflow</td><td>Lịch phát hành bị trễ</td></tr>
<tr><td>Lúc chạy</td><td>Người dùng</td><td>Không còn gì để chặn</td><td>Vá gấp, có khi dữ liệu đã lộ</td></tr></tbody></table>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-12-1-hooks">Git 12.1 — Hook</a> và <a href="/courses/git/learn?lessonSlug=git-12-4-chinh-sach-may-chu">Git 12.3 — cưỡng chế thật</a>: hook (móc) là script Git tự chạy ở một thời điểm cố định, và hook trên máy mình là người nhắc, không phải hàng rào. Ở đây ta chỉ quyết phép kiểm bảo mật nào đáng đứng ở chỗ đó.</p></div>
<h3>Quy tắc một: đầu vào quyết định phép kiểm chạy sớm được tới đâu</h3>
<p>Công cụ không soi được thứ chưa tồn tại. Máy quét bí mật chỉ cần chữ, nên chạy được trước cả commit. Máy quét ảnh Docker cần có ảnh, nên phải chờ build. Công cụ tấn công thử vào app đang chạy thì cần một app đang chạy. Hỏi “nó đọc cái gì?” là bạn đã vẽ được nửa bản đồ.</p>
<table><thead><tr><th>Họ công cụ</th><th>Đọc cái gì</th><th>Sớm nhất ở</th><th>Ví dụ công cụ</th><th>Học ở chương</th></tr></thead><tbody><tr><td>Quét bí mật (tìm mật khẩu, khoá)</td><td>Chữ, lịch sử Git</td><td>pre-commit</td><td>gitleaks, TruffleHog</td><td>2</td></tr>
<tr><td>Lint (soát lỗi viết) script và workflow</td><td>Một tệp</td><td>pre-commit</td><td>shellcheck, actionlint, Hadolint</td><td>5, 8</td></tr>
<tr><td>SAST (phân tích tĩnh: đọc mã, không chạy)</td><td>Mã nguồn</td><td>pre-commit hoặc PR</td><td>Semgrep, CodeQL</td><td>3</td></tr>
<tr><td>SCA (phân tích thành phần: thư viện bên thứ ba, phần lớn là mã nguồn mở, ví dụ gói npm)</td><td>Lockfile (tệp ghi đúng phiên bản đã cài)</td><td>pre-commit hoặc PR</td><td>npm audit, OSV-Scanner, Trivy</td><td>4</td></tr>
<tr><td>Quét IaC (hạ tầng viết thành tệp)</td><td>Terraform, Compose, YAML</td><td>pre-commit hoặc PR</td><td>Checkov, Trivy config</td><td>5</td></tr>
<tr><td>Quét ảnh container</td><td>Ảnh đã dựng</td><td>Sau khi build</td><td>Trivy, Grype</td><td>5</td></tr>
<tr><td>DAST (kiểm thử động: gõ cửa app đang chạy)</td><td>App đang chạy</td><td>Một môi trường tạm</td><td>OWASP ZAP</td><td>6</td></tr>
<tr><td>SBOM, chữ ký (bảng thành phần, tem niêm phong)</td><td>Artifact</td><td>Sau khi build (kiểm lúc phát hành)</td><td>Syft, cosign</td><td>7</td></tr></tbody></table>
<p>DAST chỉ được chạy vào hệ thống của chính bạn hoặc được phép bằng văn bản. “Sớm nhất” cũng không phải “duy nhất”: cùng một phép kiểm thường đáng đứng ở hai chỗ. Xếp lại theo chiều đầu vào tích luỹ dần:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Bàn phím</span><span class="lz-v">mới có chữ → bí mật, lint, vài quy tắc SAST nhỏ</span></div>
<div class="lz-layer"><span class="lz-k">Cả dự án</span><span class="lz-v">đủ mã + lockfile → SAST, SCA, IaC</span></div>
<div class="lz-layer"><span class="lz-k">Sau build</span><span class="lz-v">có ảnh → quét ảnh, SBOM, ký</span></div>
<div class="lz-layer"><span class="lz-k">Sau khi khởi động</span><span class="lz-v">có app chạy → smoke test (kiểm khói, gọi vài đường chính), DAST</span></div></div>
<p>Gộp lại, đây là bản đồ mà phần còn lại của khoá sẽ lấp dần, mỗi chương một mảng. Nó là điểm xuất phát để cãi nhau, không phải đáp án cố định:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">pre-commit</div><div class="lz-nsub">gitleaks (phần đã add), shellcheck. Vài giây. Chỉ thứ rẻ nhất.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PR</div><div class="lz-nsub">Bí mật trong commit mới, test, actionlint, SAST, SCA, IaC. Chỗ chặn chính.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">main và ban đêm</div><div class="lz-nsub">Cả lịch sử, quy tắc sâu hơn, DAST trên môi trường tạm. Chủ yếu báo.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phát hành</div><div class="lz-nsub">Quét ảnh, SBOM, ký, xác minh trước khi deploy.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Lúc chạy</div><div class="lz-nsub">Smoke test, quét lại theo lịch, giám sát, nhận báo cáo lỗ hổng từ ngoài.</div></div></div></div>
<h3>Dựng bàn thực hành</h3>
<p>Bạn cần Node 22.18 trở lên, Git, gitleaks, shellcheck và actionlint (cách cài ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab</a>). Máy Windows thì chạy tất cả trong WSL.</p>
<pre><code class="language-bash">mkdir -p dso12/chay/dso-1-2-ban-do dso12/tmp
cd dso12
npm init -y
npm install js-yaml@4</code></pre>
<p>Lưu mọi tệp dưới đây vào <code>chay/dso-1-2-ban-do/</code> đúng tên, và luôn chạy lệnh khi đứng ở <code>dso12</code>. Đầu tiên là kho giả, <code>01-tao-kho.mjs</code>. Nhánh <code>main</code> của nó mang sẵn vài món nợ cũ; nhánh <code>feat/greet</code> thêm một <em>token</em> (chuỗi cấp quyền) giả (commit sau xoá đi) và một workflow dán thẳng tiêu đề PR vào script.</p>
<pre><code class="language-javascript">// Dựng kho LabFlow tí hon: main có nợ cũ, nhánh feat/greet thêm hai lỗi mới. Mọi thứ đều GIẢ.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const dir = 'tmp/dso12-labflow';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { env }).toString().trim();
const write = (file, text) =&gt; {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
};
const commit = (msg) =&gt; {
  git('add', '-A');
  git('-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', 'commit', '-qm', msg);
};

git('init', '-q', '-b', 'main');
// Nợ cũ đã nằm sẵn trên main
write('src/report.js', "import { exec } from 'node:child_process';&#92;nexport const report = (room) =&gt; exec('ls reports/' + room);&#92;n");
write('scripts/backup.sh', '#!/usr/bin/env bash&#92;nset -eu&#92;ntar -czf backup.tgz $1&#92;n');
write('package-lock.json', JSON.stringify({
  name: 'labflow-mini', version: '0.1.0', lockfileVersion: 3,
  packages: {
    '': { name: 'labflow-mini', version: '0.1.0', dependencies: { 'demo-upload': '^1.2.0' } },
    'node_modules/demo-upload': { version: '1.2.0' },
  },
}, null, 2) + '&#92;n');
commit('labflow mini');

// Nhánh tính năng: một token GIẢ (ghép lúc chạy) và một workflow tiêm lệnh được
git('switch', '-q', '-c', 'feat/greet');
const fake = 'gh' + 'p_' + crypto.randomBytes(48).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 36);
write('src/config.js', &#96;export const token = '&#36;{fake}';&#92;n&#96;);
commit('them token de thu nhanh');
write('src/config.js', 'export const token = process.env.LABFLOW_TOKEN;&#92;n');
commit('doc token tu bien moi truong');
write('.github/workflows/greet.yml', &#96;name: greet
on: pull_request
permissions:
  contents: read
jobs:
  greet:
    runs-on: ubuntu-24.04
    steps:
      - run: echo "PR title &#92;&#36;{{ github.event.pull_request.title }}"
&#96;);
commit('them workflow chao PR');
console.log(&#96;đã tạo &#36;{dir}: nhánh &#36;{git('branch', '--show-current')}, &#36;{git('rev-list', '--count', 'main..HEAD')} commit mới so với main&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/01-tao-kho.mjs</code></pre>
<div class="out">đã tạo tmp/dso12-labflow: nhánh feat/greet, 3 commit mới so với main</div>
<p>(Mọi output trong bài lấy từ máy soạn: macOS arm64, Node 26.8.1, gitleaks 8.30.1.)</p>
<h3>Chạy thử bước 1: một bí mật, sáu câu trả lời khác nhau</h3>
<p>Cổng trái nhất là một hook vài dòng. <code>--staged</code> bảo gitleaks chỉ đọc phần bạn đã <code>git add</code>. Lưu thành tệp tên <code>pre-commit</code> (không đuôi):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cổng pre-commit: chỉ soi phần ĐÃ git add, nên chạy rất nhanh.
set -euo pipefail
if ! gitleaks git --pre-commit --staged --redact --no-banner --log-level error .; then
  echo "pre-commit: CHAN (gitleaks tim thay gi do, hoac khong chay duoc)" &gt;&amp;2
  exit 1
fi</code></pre>
<p>Tiếp theo <code>02-hook.mjs</code> cài nó vào một kho nháp, thử commit một token giả, đi vòng qua hook, rồi quét kết quả theo ba kiểu khác:</p>
<pre><code class="language-javascript">// Cùng một bí mật, đi qua nhiều kiểu quét. gitleaks và git đều là THẬT.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const dir = 'tmp/dso12-hook';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const run = (cmd, ...a) =&gt; spawnSync(cmd, a, { cwd: dir, env, encoding: 'utf8' });
const git = (...a) =&gt; run('git', '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', ...a);
const leaks = (...a) =&gt; run('gitleaks', ...a, '--redact', '--no-banner', '--no-color', '--log-level', 'info');
const show = (label, r) =&gt; {
  const lines = r.stderr.split('&#92;n').map((l) =&gt; l.replace(/^&#92;S+ (INF|WRN|ERR) /, '$1 '))
    .filter((l) =&gt; /commits scanned|leaks found|no leaks|unknown revision|pre-commit:/.test(l));
  console.log(&#96;== &#36;{label}&#96;);
  for (const l of lines) console.log('   ' + l.replace(/: unknown revision.*/, ': unknown revision'));
  console.log(&#96;   exit &#36;{r.status}&#96;);
};

git('init', '-q', '-b', 'main');
fs.writeFileSync(&#96;&#36;{dir}/README.md&#96;, 'LabFlow&#92;n');
git('add', '-A'); git('commit', '-qm', 'init');
fs.copyFileSync('chay/dso-1-2-ban-do/pre-commit', &#96;&#36;{dir}/.git/hooks/pre-commit&#96;);
fs.chmodSync(&#96;&#36;{dir}/.git/hooks/pre-commit&#96;, 0o755);
git('switch', '-q', '-c', 'feat');

const fake = 'gh' + 'p_' + crypto.randomBytes(48).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 36);
fs.writeFileSync(&#96;&#36;{dir}/config.js&#96;, &#96;export const token = '&#36;{fake}';&#92;n&#96;);
git('add', 'config.js');
show('1. git commit (hook đang bật)', git('commit', '-qm', 'them token'));
show('2. git commit --no-verify', git('commit', '--no-verify', '-qm', 'them token'));
fs.writeFileSync(&#96;&#36;{dir}/config.js&#96;, 'export const token = process.env.TOKEN;&#92;n');
git('add', 'config.js'); git('commit', '-qm', 'xoa token');
show('3. quét CÂY TỆP hiện tại: gitleaks dir', leaks('dir', '.'));
show('4. quét COMMIT CỦA NHÁNH: --log-opts=main..HEAD', leaks('git', '--log-opts=main..HEAD', '.'));
show('5. gõ nhầm mốc so sánh: --log-opts=origin/main..HEAD', leaks('git', '--log-opts=origin/main..HEAD', '.'));
console.log('== 6. kiểm mốc trước khi quét: git rev-parse --verify');
console.log(&#96;   exit &#36;{git('rev-parse', '--verify', '--quiet', 'origin/main^{commit}').status}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/02-hook.mjs</code></pre>
<div class="out">== 1. git commit (hook đang bật)
   pre-commit: CHAN (gitleaks tim thay gi do, hoac khong chay duoc)
   exit 1
== 2. git commit --no-verify
   exit 0
== 3. quét CÂY TỆP hiện tại: gitleaks dir
   INF no leaks found
   exit 0
== 4. quét COMMIT CỦA NHÁNH: --log-opts=main..HEAD
   INF 2 commits scanned.
   WRN leaks found: 1
   exit 1
== 5. gõ nhầm mốc so sánh: --log-opts=origin/main..HEAD
   ERR [git] fatal: ambiguous argument 'origin/main..HEAD': unknown revision
   INF 0 commits scanned.
   INF no leaks found
   exit 0
== 6. kiểm mốc trước khi quét: git rev-parse --verify
   exit 1</div>
<p>Đọc chậm từng khối. “CHAN” là bị chặn. “exit” (mã thoát) là con số chương trình trả về khi kết thúc, theo quy ước 0 nghĩa là thành công.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hook bật: chặn được</div><div class="lz-nsub">Thời điểm rẻ nhất: bí mật chưa từng vào lịch sử.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">--no-verify: đi thẳng qua</div><div class="lz-nsub">Tài liệu Git ghi rõ tuỳ chọn này bỏ qua được pre-commit.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Quét cây tệp hiện tại: “sạch”</div><div class="lz-nsub">Đúng mà vô dụng: token rời khỏi tệp, không rời lịch sử.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Quét các commit của nhánh: bắt được</div><div class="lz-nsub">Đây là phạm vi đúng cho cổng PR.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Gõ nhầm mốc: vẫn xanh</div><div class="lz-nsub">gitleaks in lỗi, quét 0 commit, rồi thoát 0.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm mốc trước: dừng được</div><div class="lz-nsub">git rev-parse hỏng khi mốc không tồn tại.</div></div></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — máy quét chẳng nhìn gì vẫn báo “no leaks found” (không thấy rò rỉ).</strong> Ở khối 5, gitleaks 8.30.1 không tìm ra <code>origin/main</code>, quét 0 commit và trả mã thoát 0. CI chỉ đọc mã thoát, nên cổng chuyển xanh. Một con đường rất thật dẫn tới đó là <em>shallow clone</em> (bản sao nông): <code>actions/checkout</code> mặc định chỉ tải một commit, trừ khi bạn đặt <code>fetch-depth: 0</code>. Cách tránh: kiểm cả hai đầu của khoảng bằng <code>git rev-parse --verify</code> trước khi quét, và thử cổng bằng một bí mật giả cài sẵn.</p></div>
<p>Vậy phép kiểm bí mật phải đứng ít nhất ở hai chỗ. Hook cứu bạn khỏi chính lỗi của mình; phép kiểm phía máy chủ mới là cái không ai gõ một cờ là bỏ qua được. Ở giữa hai chỗ đó, nơi giữ kho Git có thể từ chối ngay cú push (push protection, <a href="/courses/devsecops/learn?lessonSlug=dso-2-4-push-protection">bài 2.4</a>). Cấu hình hook và danh sách bỏ qua học ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">bài 2.2</a>. Muốn dùng cho dự án của bạn: <code>cp chay/dso-1-2-ban-do/pre-commit .git/hooks/ &amp;&amp; chmod +x .git/hooks/pre-commit</code>.</p>
<h3>Quy tắc hai: nhanh ở trái, sâu ở phải</h3>
<p>“Trái” là đầu dây chuyền, sát bàn phím; “phải” là cuối, sát người dùng. Càng sang trái thì phép kiểm chạy càng thường và người ta càng ít kiên nhẫn. Nên bên trái lấy <strong>phạm vi hẹp</strong> (chỉ phần vừa đổi), bên phải lấy <strong>độ sâu</strong> (tất cả, chậm cũng được). Phạm vi là thứ đo được. <code>03-do-thoi-gian.mjs</code> dựng một kho vứt đi gồm 20.000 commit rồi bấm giờ cùng một công cụ trên các cỡ đầu vào:</p>
<pre><code class="language-javascript">// Đo THẬT: cùng gitleaks, ba bốn cỡ đầu vào. Lấy trung vị của 5 lần chạy.
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const dir = 'tmp/dso12-big';
const COMMITS = 20000;
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (args, input) =&gt; execFileSync('git', ['-C', dir, ...args], { env, input }).toString();

// Dựng nhanh nhiều commit bằng git fast-import: mỗi commit sửa 1 trong 100 tệp
git(['init', '-q', '-b', 'main']);
let stream = '';
for (let i = 1; i &lt;= COMMITS; i++) {
  const body = Array.from({ length: 60 }, (_, k) =&gt; &#96;export const room_&#36;{i}_&#36;{k} = 'LAB-&#36;{(i * 31 + k) % 997}';&#96;).join('&#92;n') + '&#92;n';
  stream += &#96;commit refs/heads/main&#92;ncommitter lab &lt;lab@example.invalid&gt; &#36;{1700000000 + i} +0000&#92;ndata 1&#92;nc&#92;n&#96;;
  stream += &#96;M 100644 inline src/f&#36;{i % 100}.js&#92;ndata &#36;{Buffer.byteLength(body)}&#92;n&#36;{body}&#92;n&#96;;
}
git(['fast-import', '--quiet'], stream);
git(['reset', '-q', '--hard', 'main']);
fs.appendFileSync(&#96;&#36;{dir}/src/f1.js&#96;, "export const extra = 'LAB-1';&#92;n");
git(['add', 'src/f1.js']);

const median = (args) =&gt; {
  const times = [];
  for (let i = 0; i &lt; 5; i++) {
    const t = performance.now();
    const r = spawnSync('gitleaks', [...args, '--no-banner', '--log-level', 'error', dir], { env });
    if (r.status !== 0) throw new Error(&#96;gitleaks exit &#36;{r.status}: &#36;{r.stderr}&#96;);
    times.push(performance.now() - t);
  }
  return times.sort((a, b) =&gt; a - b)[2];
};

console.log(&#96;kho thử: &#36;{git(['rev-list', '--count', 'HEAD']).trim()} commit, &#36;{fs.readdirSync(&#96;&#36;{dir}/src&#96;).length} tệp&#96;);
console.log('đầu vào được quét              giai đoạn hợp   thời gian (trung vị 5 lần)');
for (const [label, stage, args] of [
  ['phần đã git add (1 dòng)', 'pre-commit', ['git', '--pre-commit', '--staged']],
  ['10 commit cuối', 'pr', ['git', '--log-opts=HEAD~10..HEAD']],
  ['cây tệp hiện tại', '(để so)', ['dir']],
  [&#96;toàn bộ &#36;{COMMITS} commit&#96;, 'main / ban đêm', ['git']],
]) console.log(&#96;&#36;{label.padEnd(31)}&#36;{stage.padEnd(16)}&#36;{(median(args) / 1000).toFixed(2)} s&#96;);
fs.rmSync(dir, { recursive: true, force: true }); // dọn kho thử cho đỡ tốn đĩa</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/03-do-thoi-gian.mjs</code></pre>
<div class="out">kho thử: 20000 commit, 100 tệp
đầu vào được quét              giai đoạn hợp   thời gian (trung vị 5 lần)
phần đã git add (1 dòng)       pre-commit      0.03 s
10 commit cuối                 pr              0.04 s
cây tệp hiện tại               (để so)         0.03 s
toàn bộ 20000 commit           main / ban đêm  1.66 s</div>
<p>Cột lần lượt là: đầu vào được quét, trạm hợp với nó, thời gian (trung vị — giá trị đứng giữa — của 5 lần). Đây là một phiên đo trên máy soạn; máy bạn sẽ khác. Ba dòng đầu gần như chỉ là tiền khởi động chương trình. Dòng cuối lớn theo lịch sử, nên dự án càng già nó càng dài, còn quét phần đã add thì vẫn nhỏ. Đừng đọc bảng này thành “máy quét nào cũng vài mili giây”: loại phân tích phải dựng mô hình cả chương trình, phải build ảnh, hay phải bò qua app đang chạy thì lâu hơn nhiều. Đo công cụ của bạn rồi mới quyết nó đứng đâu.</p>
<h3>Cái gì chặn merge, cái gì chỉ báo</h3>
<p><strong>Block</strong> (chặn) nghĩa là có phát hiện thì thay đổi dừng lại. <strong>Warn</strong> (chỉ báo) nghĩa là ghi phát hiện lại rồi cho đi tiếp. Cái gì cũng chặn thì gặp hạn nộp thật là đội tắt luôn cổng. Cái gì cũng chỉ báo thì chẳng ai đọc báo cáo. Chuông báo cháy kêu vì khói bánh mì sẽ dạy mọi người ngồi yên. Trước khi cho một phép kiểm quyền chặn, hỏi bốn câu (đây là quy tắc làm việc của khoá, không phải tiêu chuẩn):</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Nó có thường đúng không?</span><span class="lz-d">Hay báo giả thì để warn trước.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Lọt qua thì hại nặng, khó gỡ?</span><span class="lz-d">Khoá đã lộ thì không “thu lại” được.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Có phải do thay đổi này?</span><span class="lz-d">Đừng phạt người hôm nay vì nợ cũ.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">Tác giả sửa được ngay không?</span><span class="lz-d">Chưa có bản vá thì chặn chỉ làm cả đội đứng hình.</span></div></div>
<table><thead><tr><th>Phép kiểm trên LabFlow</th><th>pre-commit</th><th>PR</th><th>main</th><th>Phát hành</th><th>Lúc chạy</th><th>Vì sao</th></tr></thead><tbody><tr><td>Bí mật</td><td>block</td><td>block</td><td>block</td><td>—</td><td>—</td><td>Đáng tin với định dạng khoá đã biết, lộ là khó gỡ</td></tr>
<tr><td>Lint workflow</td><td>—</td><td>block</td><td>block</td><td>—</td><td>—</td><td>Tiêm lệnh là trao CI cho người lạ</td></tr>
<tr><td>Lint shell</td><td>warn</td><td>warn</td><td>warn</td><td>—</td><td>—</td><td>Phần lớn là chất lượng mã</td></tr>
<tr><td>SAST</td><td>—</td><td>warn</td><td>warn</td><td>warn</td><td>—</td><td>Quy tắc mới, chưa được tin</td></tr>
<tr><td>SCA</td><td>—</td><td>warn</td><td>warn</td><td>block</td><td>warn</td><td>Thấy sớm, quyết trước khi giao hàng</td></tr></tbody></table>
<p>“—” là phép kiểm không chạy ở đó trong ví dụ này. Một quy tắc mới đi từ warn lên block sau khi đội đã xem nó sai những gì là chuyện bình thường và lành mạnh. Cách lọc nhiễu và chỉ chặn lỗi <em>mới</em> là <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a>; ngoại lệ có hạn và có người duyệt là <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">bài 9.2</a>. Bảng trên được viết thành tệp <code>gates.yml</code>, để mỗi lần đổi chính sách cũng phải qua review như mã:</p>
<p><code>block</code> ở main nghĩa là gì khi merge đã xong rồi? Nó chỉ làm lượt chạy <strong>đỏ</strong>. Bạn có thể dùng lượt đỏ đó để dừng phát hành hay deploy phía sau (chỉ khi bước ấy được nối để đòi nó) và buộc sửa ngay. Nó không gỡ được commit đã merge, còn bí mật đã vào thì phải thu hồi.</p>
<pre><code class="language-yaml"># Bản đồ cổng của LabFlow: kiểm gì, ở đâu, chặn hay chỉ báo.
# block = có phát hiện là dừng · warn = báo rồi đi tiếp · không ghi = không chạy
# budget_seconds là con số đội tự chọn, không phải tiêu chuẩn nào.
stages:
  pre-commit: { budget_seconds: 10 }
  pr: { budget_seconds: 600 }
  main: { budget_seconds: 1800 }
  release: { budget_seconds: 1800 }
  runtime: { budget_seconds: 3600 }
checks:
  secrets: { pre-commit: block, pr: block, main: block }
  workflow-lint: { pr: block, main: block }
  shell-lint: { pre-commit: warn, pr: warn, main: warn }
  sast: { pr: warn, main: warn, release: warn }
  sca: { pr: warn, main: warn, release: block, runtime: warn }</code></pre>
<p>Kèm một danh sách <em>advisory</em> (thông báo công khai rằng một phiên bản thư viện có lỗ hổng) <em>giả</em> cho phần mô phỏng SCA, <code>advisories.json</code>:</p>
<pre><code class="language-json">[
  { "id": "DEMO-2026-0001", "package": "demo-upload", "fixedIn": "1.3.0", "severity": "high", "published": "2026-12-05" }
]</code></pre>
<h3>Chạy thử bước 2: một cái cổng đọc bản đồ</h3>
<p><code>04-cong.mjs</code> nhận tên trạm, đường dẫn kho và ngày. gitleaks, actionlint, shellcheck là chương trình thật. “sast” chỉ là một biểu thức chính quy tìm <code>exec(</code> có ghép chuỗi, còn “sca” so phiên bản với danh sách giả: cả hai là mô phỏng, giữ đúng luồng chặn/báo và bỏ qua mọi thứ máy phân tích thật làm (luồng dữ liệu, dải phiên bản, nhiều hệ sinh thái).</p>
<p>Thêm ba giới hạn:</p>
<ul><li>Các phép lint và mô phỏng đọc tệp đang nằm trong thư mục, không đọc đúng bản đã add hay đã commit.</li>
<li>Chỉ <code>secrets</code> được thu hẹp vào các commit mới. <code>workflow-lint</code>, đang có quyền chặn, đọc <em>mọi</em> tệp workflow, nên một lỗi cũ nằm sẵn trên <code>main</code> cũng chặn PR của bạn. Như vậy là trái với câu hỏi 3, “có phải do thay đổi này?”. Cách lọc để chỉ tính lỗi mới học ở <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a>.</li>
<li><code>budget_seconds</code> được ghi trong bản đồ nhưng chương trình nhỏ này không ép.</li></ul>
<p>Ví dụ: tháng trước đồng đội để lại một dòng tiêm lệnh được trong <code>old.yml</code> trên <code>main</code>, còn PR của bạn chỉ sửa README. <code>secrets</code> cho qua vì commit của bạn sạch, nhưng <code>workflow-lint</code> vẫn báo <code>old.yml</code> và PR bị chặn.</p>
<pre><code class="language-javascript">// Chạy cổng của MỘT giai đoạn theo gates.yml. gitleaks, actionlint, shellcheck là THẬT.
// "sast" và "sca" là MÔ PHỎNG rất thô, chỉ để thấy luồng chặn/báo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = path.dirname(fileURLToPath(import.meta.url));
const [stage, repo, date = new Date().toISOString().slice(0, 10)] = process.argv.slice(2);
const map = yaml.load(fs.readFileSync(&#96;&#36;{here}/gates.yml&#96;, 'utf8'));
if (!map.stages[stage] || !repo) {
  console.log(&#96;cách dùng: node 04-cong.mjs &lt;&#36;{Object.keys(map.stages).join('|')}&gt; &lt;kho&gt; [ngày]&#96;);
  process.exit(2);
}
const sh = (cmd, args) =&gt; spawnSync(cmd, args, { cwd: repo, encoding: 'utf8' });
// Công cụ chỉ được coi là "đã chạy" khi mã thoát nằm trong danh sách mong đợi
const must = (cmd, args, ok) =&gt; {
  const r = sh(cmd, args);
  if (r.error || !ok.includes(r.status)) throw new Error(&#96;&#36;{cmd} không chạy được (exit &#36;{r.status ?? 'không có'})&#96;);
  return r;
};
const files = (sub, re) =&gt; (fs.existsSync(&#96;&#36;{repo}/&#36;{sub}&#96;)
  ? fs.readdirSync(&#96;&#36;{repo}/&#36;{sub}&#96;, { recursive: true }).filter((f) =&gt; re.test(f)).sort().map((f) =&gt; &#96;&#36;{sub}/&#36;{f}&#96;)
  : []);

const checks = {
  secrets() {
    const scope = { 'pre-commit': ['--pre-commit', '--staged'], pr: ['--log-opts=main..HEAD'] }[stage] ?? [];
    // gitleaks vẫn thoát 0 khi mốc so sánh không tồn tại, nên tự kiểm mốc trước
    if (stage === 'pr') must('git', ['rev-parse', '--verify', '--quiet', 'main^{commit}'], [0]);
    const r = must('gitleaks', ['git', ...scope, '--exit-code', '7', '--redact', '--no-banner',
      '--log-level', 'error', '--report-format', 'json', '--report-path', '-', '.'], [0, 7]);
    return JSON.parse(r.stdout).map((f) =&gt; &#96;&#36;{f.RuleID} &#36;{f.File}:&#36;{f.StartLine}&#96;);
  },
  'workflow-lint'() {
    const list = files('.github/workflows', /&#92;.ya?ml$/);
    if (!list.length) return [];
    const r = must('actionlint', ['-no-color', '-oneline', '-shellcheck=', ...list], [0, 1]);
    return r.stdout.trim().split('&#92;n').filter(Boolean)
      .map((l) =&gt; l.replace(/^(&#92;S+?:&#92;d+):&#92;d+: "([^"]+)" is potentially untrusted.*/, '$1 untrusted input $2'));
  },
  'shell-lint'() {
    const list = files('scripts', /&#92;.sh$/);
    if (!list.length) return [];
    const r = must('shellcheck', ['-f', 'gcc', ...list], [0, 1]);
    return r.stdout.trim().split('&#92;n').filter(Boolean).map((l) =&gt; l.replace(/:&#92;d+: &#92;w+: .*(&#92;[SC&#92;d+&#92;])$/, ' $1'));
  },
  sast() {
    return files('src', /&#92;.js$/).flatMap((f) =&gt; fs.readFileSync(&#96;&#36;{repo}/&#36;{f}&#96;, 'utf8').split('&#92;n')
      .flatMap((line, i) =&gt; (/&#92;bexec(Sync)?&#92;(.*['"&#96;]&#92;s*&#92;+/.test(line) ? [&#96;exec-concat &#36;{f}:&#36;{i + 1}&#96;] : [])));
  },
  sca() {
    const lock = JSON.parse(fs.readFileSync(&#96;&#36;{repo}/package-lock.json&#96;, 'utf8'));
    const older = (a, b) =&gt; a.localeCompare(b, 'en', { numeric: true }) &lt; 0; // chỉ đúng với x.y.z
    return JSON.parse(fs.readFileSync(&#96;&#36;{here}/advisories.json&#96;, 'utf8'))
      .filter((a) =&gt; a.published &lt;= date) // ngày đó người ta đã biết lỗ này chưa?
      .flatMap((a) =&gt; {
        const got = lock.packages[&#96;node_modules/&#36;{a.package}&#96;]?.version;
        return got &amp;&amp; older(got, a.fixedIn) ? [&#96;&#36;{a.id} &#36;{a.package}@&#36;{got} -&gt; &#36;{a.fixedIn} (&#36;{a.severity})&#96;] : [];
      });
  },
};

console.log('MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật');
console.log(&#96;== cổng &#36;{stage} (ngày &#36;{date})&#96;);
let red = false;
for (const [name, modes] of Object.entries(map.checks)) {
  const mode = modes[stage];
  if (!mode) continue;
  if (!['block', 'warn'].includes(mode)) throw new Error(&#96;chế độ lạ "&#36;{mode}" ở &#36;{name}&#96;);
  let found;
  try {
    found = checks[name]();
  } catch (e) {
    red = true; // máy quét không chạy được thì KHÔNG BAO GIỜ tính là đạt, kể cả ở chế độ warn
    console.log(&#96;ERROR &#36;{name.padEnd(14)}&#36;{e.message}&#96;);
    continue;
  }
  const verdict = !found.length ? 'PASS' : mode === 'block' ? 'BLOCK' : 'WARN';
  if (verdict === 'BLOCK') red = true;
  console.log(&#96;&#36;{verdict.padEnd(6)}&#36;{name.padEnd(14)}[&#36;{mode}] &#36;{found.length} phát hiện&#96;);
  for (const f of found) console.log(&#96;        &#36;{f}&#96;);
}
console.log(red ? 'GATE: RED' : 'GATE: GREEN');
process.exitCode = red ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/01-tao-kho.mjs
node chay/dso-1-2-ban-do/04-cong.mjs pr tmp/dso12-labflow 2026-12-08
echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật
== cổng pr (ngày 2026-12-08)
BLOCK secrets       [block] 1 phát hiện
        github-pat src/config.js:1
BLOCK workflow-lint [block] 1 phát hiện
        .github/workflows/greet.yml:9 untrusted input github.event.pull_request.title
WARN  shell-lint    [warn] 1 phát hiện
        scripts/backup.sh:3 [SC2086]
WARN  sast          [warn] 1 phát hiện
        exec-concat src/report.js:2
WARN  sca           [warn] 1 phát hiện
        DEMO-2026-0001 demo-upload@1.2.0 -&gt; 1.3.0 (high)
GATE: RED
exit 1</div>
<p>“phát hiện” là số thứ máy quét tìm ra. Năm phép kiểm đã chạy; hai cái có quyền chặn và cả hai đã chặn. Ba cảnh báo còn lại là nợ cũ trên <code>main</code>: tác giả nhìn thấy, nhưng chúng không dừng PR này. Để ý là bí mật vẫn bị tìm ra dù tệp hiện tại không còn chứa nó.</p>
<p>Bản sửa là <code>05-sua.mjs</code>: tiêu đề giờ đi qua biến môi trường, và nhánh được gộp thành một commit sạch. Vì sao biến đó quan trọng đã có ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a> và sẽ đào tiếp ở <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">bài 8.4</a>.</p>
<pre><code class="language-javascript">// Sửa hai thứ đang CHẶN ở cổng PR. Chỉ làm được vì nhánh CHƯA push: đã push thì phải thu hồi khoá trước.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const dir = 'tmp/dso12-labflow';
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { env }).toString().trim();
const wf = &#96;&#36;{dir}/.github/workflows/greet.yml&#96;;

// 1) tiêu đề PR đi qua biến môi trường, không dán thẳng vào script
const fixed = fs.readFileSync(wf, 'utf8').replace(/ {6}- run: echo.*&#92;n/,
  '      - env:&#92;n          TITLE: &#36;{{ github.event.pull_request.title }}&#92;n        run: echo "PR title $TITLE"&#92;n');
// 2) gộp nhánh lại thành một commit sạch, không còn commit chứa token
git('reset', '-q', '--soft', 'main');
fs.writeFileSync(wf, fixed);
git('add', '-A');
git('-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', 'commit', '-qm', 'them workflow chao PR');
console.log(&#96;đã sửa: &#36;{git('rev-list', '--count', 'main..HEAD')} commit mới so với main&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/05-sua.mjs
node chay/dso-1-2-ban-do/04-cong.mjs pr tmp/dso12-labflow 2026-12-08
echo "exit $?"</code></pre>
<div class="out">đã sửa: 1 commit mới so với main
MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật
== cổng pr (ngày 2026-12-08)
PASS  secrets       [block] 0 phát hiện
PASS  workflow-lint [block] 0 phát hiện
WARN  shell-lint    [warn] 1 phát hiện
        scripts/backup.sh:3 [SC2086]
WARN  sast          [warn] 1 phát hiện
        exec-concat src/report.js:2
WARN  sca           [warn] 1 phát hiện
        DEMO-2026-0001 demo-upload@1.2.0 -&gt; 1.3.0 (high)
GATE: GREEN
exit 0</div>
<div class="callout danger"><p>Viết lại lịch sử ở đây chấp nhận được chỉ vì nhánh này chưa từng rời máy bạn. Bí mật thật đã push lên thì coi như đã bị lấy: <strong>thu hồi hoặc đổi khoá trước</strong>, dọn lịch sử sau. Xoá commit không làm bí mật hết lộ. Chương 2 diễn tập trọn việc này.</p></div>
<p>Xanh không có nghĩa là “không còn vấn đề”. Nó nghĩa là “không còn thứ gì đội đã quyết phải chặn”. Ba cảnh báo kia vẫn cần người nhận, không thì sang năm vẫn nằm đó.</p>
<h3>“Chỉ báo” không có nghĩa là “hỏng cũng được”</h3>
<p>Cổng biết chuyện gì xảy ra qua mã thoát. Cái khó: mỗi công cụ dùng số một kiểu, và “tôi tìm thấy lỗi” có thể trông y hệt “tôi không chạy được”. <code>07-ma-thoat.mjs</code> hỏi thẳng chúng:</p>
<pre><code class="language-javascript">// Mã thoát THẬT của ba công cụ trong bốn tình huống. Cần chạy 01 trước (dùng tmp/dso12-labflow).
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const repo = 'tmp/dso12-labflow';
const empty = 'tmp/dso12-khong-phai-git';
fs.rmSync(empty, { recursive: true, force: true });
fs.mkdirSync(empty, { recursive: true });
fs.writeFileSync('tmp/dso12-ok.sh', '#!/usr/bin/env bash&#92;necho ok&#92;n');
fs.writeFileSync('tmp/dso12-bad.sh', '#!/usr/bin/env bash&#92;necho $1&#92;n');
// GIT_CEILING_DIRECTORIES: không cho git leo lên tìm kho ở thư mục cha
const env = { ...process.env, GIT_CEILING_DIRECTORIES: &#96;&#36;{process.cwd()}/tmp&#96; };
const code = (cmd, args) =&gt; spawnSync(cmd, args, { env }).status;
const leaks = (...a) =&gt; code('gitleaks', ['git', '--no-banner', '--log-level', 'error', ...a]);
const row = (label, status) =&gt; console.log(&#96;&#36;{label.padEnd(52)}exit &#36;{status}&#96;);

console.log('--- gitleaks (mặc định)');
row('có bí mật', leaks(repo));
row('tệp cấu hình -c không tồn tại', leaks('-c', 'khong-co.toml', repo));
row('thư mục không phải kho git (không quét được gì)', leaks(empty));
console.log('--- gitleaks --exit-code 7');
row('có bí mật', leaks('--exit-code', '7', repo));
row('tệp cấu hình -c không tồn tại', leaks('--exit-code', '7', '-c', 'khong-co.toml', repo));
console.log('--- shellcheck');
row('sạch', code('shellcheck', ['tmp/dso12-ok.sh']));
row('có phát hiện', code('shellcheck', ['tmp/dso12-bad.sh']));
row('tệp không tồn tại', code('shellcheck', ['khong-co.sh']));
console.log('--- actionlint');
row('có phát hiện', code('actionlint', [&#96;&#36;{repo}/.github/workflows/greet.yml&#96;]));
row('tệp không tồn tại', code('actionlint', ['khong-co.yml']));
console.log('--- kiểu "chỉ báo" bằng || true');
row('gitleaks hỏng cấu hình || true', code('bash', ['-c', &#96;gitleaks git -c khong-co.toml &#36;{repo} || true&#96;]));</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/01-tao-kho.mjs
node chay/dso-1-2-ban-do/07-ma-thoat.mjs</code></pre>
<div class="out">--- gitleaks (mặc định)
có bí mật                                           exit 1
tệp cấu hình -c không tồn tại                       exit 1
thư mục không phải kho git (không quét được gì)     exit 0
--- gitleaks --exit-code 7
có bí mật                                           exit 7
tệp cấu hình -c không tồn tại                       exit 1
--- shellcheck
sạch                                                exit 0
có phát hiện                                        exit 1
tệp không tồn tại                                   exit 2
--- actionlint
có phát hiện                                        exit 1
tệp không tồn tại                                   exit 3
--- kiểu "chỉ báo" bằng || true
gitleaks hỏng cấu hình || true                      exit 0</div>
<p>Ba bài học. gitleaks mặc định trả 1 cho cả “có rò rỉ” lẫn “cấu hình hỏng”; thêm <code>--exit-code 7</code> thì tách được hai chuyện. Trỏ nó vào thư mục không phải kho Git, nó trả 0. Và gắn <code>|| true</code> biến một máy quét hỏng thành thành công. Vì thế <code>04-cong.mjs</code> chỉ nhận những mã nó mong đợi, còn lại in <code>ERROR</code>, kể cả với phép kiểm chỉ báo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — biến phép kiểm thành “chỉ báo” bằng <code>|| true</code> hay <code>continue-on-error: true</code>.</strong> Cả hai nuốt mọi kiểu hỏng, kể cả “công cụ chưa hề chạy”. Tài liệu GitHub ghi <code>continue-on-error</code> làm job (hoặc lượt chạy workflow) không bị tính là hỏng khi bước (hoặc job) hỏng; nó không hỏi vì sao hỏng. Cách nên làm: để job báo cáo đỏ đúng như thật, và đơn giản là không đưa nó vào danh sách check bắt buộc để merge.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — cổng chất lượng</a>: check đỏ không chặn được gì cho tới khi luật nhánh đòi nó, và nên đòi một job tổng hợp. Bài này quyết phép kiểm bảo mật <em>nào</em> được đặt sau job đó.</p></div>
<h3>Chạy thử bước 3: chặn phát hành khác chặn merge</h3>
<p>Merge là nói “đoạn mã này nhập vào mã chung”. Phát hành là nói “từ giờ người dùng chạy cái này”. Trong bản đồ của ta, thư viện có lỗ hổng chỉ bị báo ở PR nhưng chặn phát hành. Chạy cổng phát hành hai lần trên <em>cùng một</em> lockfile, chỉ đổi ngày:</p>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/01-tao-kho.mjs
node chay/dso-1-2-ban-do/05-sua.mjs
node chay/dso-1-2-ban-do/04-cong.mjs release tmp/dso12-labflow 2026-12-01
node chay/dso-1-2-ban-do/04-cong.mjs release tmp/dso12-labflow 2026-12-08</code></pre>
<p>(Hai dòng đầu dựng lại nhánh đã sửa.) Output của lượt kiểm đề ngày 01/12:</p>
<div class="out">MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật
== cổng release (ngày 2026-12-01)
WARN  sast          [warn] 1 phát hiện
        exec-concat src/report.js:2
PASS  sca           [block] 0 phát hiện
GATE: GREEN
exit 0</div>
<p>Đề ngày 08/12:</p>
<div class="out">MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật
== cổng release (ngày 2026-12-08)
WARN  sast          [warn] 1 phát hiện
        exec-concat src/report.js:2
BLOCK sca           [block] 1 phát hiện
        DEMO-2026-0001 demo-upload@1.2.0 -&gt; 1.3.0 (high)
GATE: RED
exit 1</div>
<p>Không dòng mã nào đổi. Advisory giả đề ngày 05/12, nên hôm 01/12 chưa ai biết. Đó là lý do một đường ống chỉ kiểm <em>khi có thay đổi</em> là chưa đủ. Ví dụ thật là Log4Shell (CVE-2021-44228, công bố tháng 12/2021; CVE là mã định danh công khai của một lỗ hổng cụ thể): lỗi cho thực thi mã từ xa trong thư viện ghi log Log4j 2, nằm trong những phần mềm đã build và phát hành từ lâu trước đó.</p>
<p>Vì vậy trạm cuối là <em>quét lại theo lịch</em> thứ đang chạy:</p>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/04-cong.mjs runtime tmp/dso12-labflow 2026-12-08</code></pre>
<div class="out">MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật
== cổng runtime (ngày 2026-12-08)
WARN  sca           [warn] 1 phát hiện
        DEMO-2026-0001 demo-upload@1.2.0 -&gt; 1.3.0 (high)
GATE: GREEN
exit 0</div>
<p>Cổng xanh dù có phát hiện, và đó là chủ ý: lúc chạy thì không còn gì để chặn. Cảnh báo ở đây phải biến thành một việc có người nhận và có hạn (chương 10). Sau đó sửa bằng <code>06-nang-goi.mjs</code> rồi chạy lại cổng phát hành:</p>
<pre><code class="language-javascript">// Nâng gói có lỗ hổng trong lockfile giả (kho thật thì chạy npm để lockfile tự đổi).
import fs from 'node:fs';
const file = 'tmp/dso12-labflow/package-lock.json';
const lock = JSON.parse(fs.readFileSync(file, 'utf8'));
lock.packages['node_modules/demo-upload'].version = '1.3.0';
fs.writeFileSync(file, JSON.stringify(lock, null, 2) + '&#92;n');
console.log('demo-upload 1.2.0 -&gt; 1.3.0');</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/06-nang-goi.mjs
node chay/dso-1-2-ban-do/04-cong.mjs release tmp/dso12-labflow 2026-12-08</code></pre>
<div class="out">demo-upload 1.2.0 -&gt; 1.3.0
MÔ PHỎNG một phần (sast, sca không phải Semgrep/OSV-Scanner thật) — gitleaks, actionlint, shellcheck là thật
== cổng release (ngày 2026-12-08)
WARN  sast          [warn] 1 phát hiện
        exec-concat src/report.js:2
PASS  sca           [block] 0 phát hiện
GATE: GREEN
exit 0</div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cổng merge (PR)</div><div class="lz-nsub">Dừng thứ thay đổi này làm tệ đi: bí mật mới, tiêm lệnh mới.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cổng phát hành</div><div class="lz-nsub">Dừng thứ người dùng không được nhận, dù đã merge từ nhiều tuần trước.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Quét lại lúc chạy</div><div class="lz-nsub">Tìm thứ chỉ được biết sau khi giao hàng, và mở việc để làm.</div></div></div></div>
<p>Ô đầu tiên là mục tiêu. Trong chương trình nhỏ của bài, chỉ <code>secrets</code> làm đúng được như vậy; <code>workflow-lint</code> vẫn chặn cả lỗi cũ, như đã ghi ở bước 2.</p>
<p>Cổng phát hành còn một nghĩa vụ: kiểm <em>đúng thứ sẽ đem giao</em>. Quét bản build này rồi deploy bản build khác thì lượt quét chẳng chứng minh gì. Hãy buộc cả hai vào cùng một SHA commit (dấu vân tay duy nhất của commit) hoặc cùng một digest ảnh (dấu vân tay nội dung ảnh); ký và xác minh là chương 7.</p>
<h3>Thời gian pipeline có giới hạn</h3>
<p>Dev chờ một PR thì hoặc bỏ đi làm việc khác, hoặc bắt đầu tìm đường vòng. Nên mỗi trạm cần một <strong>ngân sách thời gian</strong>, và vượt ngân sách phải được coi là lỗi cần sửa. Con số dưới đây là ví dụ cho một đội nhỏ, không phải tiêu chuẩn:</p>
<table><thead><tr><th>Trạm</th><th>Ngân sách ví dụ</th><th>Vừa với</th><th>Đẩy sang phải</th></tr></thead><tbody><tr><td>pre-commit</td><td>vài giây</td><td>Bí mật trong phần đã add, định dạng</td><td>Phân tích cả dự án, test cần cơ sở dữ liệu</td></tr>
<tr><td>PR</td><td>khoảng 10 phút</td><td>Test, SAST, SCA chạy song song</td><td>Cả lịch sử, ma trận test rộng</td></tr>
<tr><td>main / ban đêm</td><td>vài chục phút</td><td>Cả lịch sử, bộ quy tắc sâu hơn</td><td>DAST tấn công chủ động kéo dài</td></tr>
<tr><td>Phát hành</td><td>đội tự thoả thuận</td><td>Quét ảnh, SBOM, ký, smoke test</td><td>Thứ không quyết chuyện “giao hay không”</td></tr></tbody></table>
<p>Thứ người ta phải chờ không phải tổng mọi job, mà là chuỗi job phụ thuộc nhau dài nhất — <em>critical path</em> (đường tới hạn). <code>pipeline.yml</code> (in ở mục sau) cho biết ai chờ ai; <code>durations.json</code> chứa số phút <strong>giả định</strong> để bạn thay số của mình rồi tính lại:</p>
<pre><code class="language-json">{
  "event": "pull_request",
  "budgetMinutes": 10,
  "assumedMinutes": { "secrets-pr": 1, "workflow-lint": 1, "test": 6, "deps-report": 2, "secrets-history": 8, "sast": 7, "pr-gate": 0.5 }
}</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải GitHub thật): đọc needs/if trong pipeline.yml rồi cộng thời gian GIẢ ĐỊNH.
import fs from 'node:fs';
import yaml from 'js-yaml';

const here = 'chay/dso-1-2-ban-do';
const wf = yaml.load(fs.readFileSync(&#96;&#36;{here}/pipeline.yml&#96;, 'utf8'));
const cfg = JSON.parse(fs.readFileSync(&#96;&#36;{here}/durations.json&#96;, 'utf8'));
// Mô phỏng chỉ hiểu đúng hai dạng if có trong tệp này
const runsOnPr = (job) =&gt; !String(job.if ?? '').includes("!= 'pull_request'");
const base = Object.fromEntries(Object.entries(wf.jobs).filter(([, j]) =&gt; runsOnPr(j)));

function plan(title, jobs) {
  const done = new Map();
  const finish = (name) =&gt; {
    if (done.has(name)) return done.get(name);
    const minutes = cfg.assumedMinutes[name];
    if (minutes === undefined) throw new Error(&#96;chưa có thời gian giả định cho &#36;{name}&#96;);
    const deps = [jobs[name].needs ?? []].flat();
    const before = deps.map((d) =&gt; ({ d, t: finish(d).t })).sort((a, b) =&gt; b.t - a.t)[0];
    const value = { t: minutes + (before?.t ?? 0), path: [...(before ? finish(before.d).path : []), name] };
    done.set(name, value);
    return value;
  };
  const wait = (names) =&gt; names.map(finish).sort((a, b) =&gt; b.t - a.t)[0];
  const total = Object.keys(jobs).reduce((s, n) =&gt; s + cfg.assumedMinutes[n], 0);
  const gate = wait(['pr-gate']);
  console.log(&#96;== &#36;{title}&#96;);
  console.log(&#96;   job chạy ở PR: &#36;{Object.keys(jobs).join(', ')}&#96;);
  console.log(&#96;   tổng phút máy: &#36;{total} · người chờ cổng: &#36;{gate.t} phút (&#36;{gate.path.join(' -&gt; ')})&#96;);
  console.log(&#96;   ngân sách &#36;{cfg.budgetMinutes} phút: &#36;{gate.t &lt;= cfg.budgetMinutes ? 'VỪA' : 'VƯỢT'}&#96;);
}

console.log('MÔ PHỎNG (không phải GitHub thật) — thời gian là GIẢ ĐỊNH trong durations.json, không tính thời gian chờ máy');
plan('như trong pipeline.yml', base);
const extra = (needs) =&gt; ({ ...base, sast: { needs }, 'pr-gate': { needs: [...base['pr-gate'].needs, 'sast'] } });
plan('thêm sast chặn, xếp SAU test', extra(['test']));
plan('thêm sast chặn, chạy SONG SONG', extra([]));</code></pre>
<p>Lưu <code>pipeline.yml</code> ở mục sau trước đã, rồi chạy:</p>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/08-ngan-sach.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub thật) — thời gian là GIẢ ĐỊNH trong durations.json, không tính thời gian chờ máy
== như trong pipeline.yml
   job chạy ở PR: secrets-pr, workflow-lint, test, deps-report, pr-gate
   tổng phút máy: 10.5 · người chờ cổng: 6.5 phút (test -&gt; pr-gate)
   ngân sách 10 phút: VỪA
== thêm sast chặn, xếp SAU test
   job chạy ở PR: secrets-pr, workflow-lint, test, deps-report, pr-gate, sast
   tổng phút máy: 17.5 · người chờ cổng: 13.5 phút (test -&gt; sast -&gt; pr-gate)
   ngân sách 10 phút: VƯỢT
== thêm sast chặn, chạy SONG SONG
   job chạy ở PR: secrets-pr, workflow-lint, test, deps-report, pr-gate, sast
   tổng phút máy: 17.5 · người chờ cổng: 7.5 phút (sast -&gt; pr-gate)
   ngân sách 10 phút: VỪA</div>
<p>“VỪA” là trong ngân sách, “VƯỢT” là quá. Cùng một phép quét thêm vào, hai cách xếp tốn số phút máy như nhau, nhưng một cách bắt người ta chờ 13,5 phút còn cách kia 7,5. Chạy song song mua lại thời gian chờ, không mua lại thời gian máy.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Cách 1</span><span class="lz-t">Chạy song song</span><span class="lz-d">Phép quét độc lập không việc gì phải xếp sau test.</span></div>
<div class="lz-step"><span class="lz-k">Cách 2</span><span class="lz-t">Thu hẹp phạm vi</span><span class="lz-d">PR quét commit mới; main quét tất cả.</span></div>
<div class="lz-step"><span class="lz-k">Cách 3</span><span class="lz-t">Đẩy phần sâu sang phải</span><span class="lz-d">Ban đêm hoặc trước phát hành, và phải có người đọc.</span></div>
<div class="lz-step"><span class="lz-k">Cách 4</span><span class="lz-t">Đặt trần cứng</span><span class="lz-d">timeout-minutes huỷ job bị treo.</span></div></div>
<p>Mặc định <code>timeout-minutes</code> của một job trên GitHub là 360, tức sáu tiếng, nên hãy tự đặt. Workflow theo lịch chỉ chạy trên nhánh mặc định và có thể bị trễ khi GitHub đông, nên hợp để quét lại, không hợp làm cổng. Đo đường tới hạn trên lượt chạy thật đã có ở <a href="/courses/github-actions/learn?lessonSlug=ga-7-1-duong-toi-han">GitHub Actions 7.1</a>.</p>
<h3>Đưa bản đồ lên GitHub Actions</h3>
<p><strong>Workflow</strong> là tệp YAML bảo GitHub chạy gì, khi nào; <strong>runner</strong> là máy chạy nó. Tệp này phủ ba trạm PR, main và ban đêm. Chỉ đặt <code>pr-gate</code> làm check bắt buộc; <code>deps-report</code> báo cáo mà không bị đòi.</p>
<p>Tệp này không chở hết bản đồ. Hãy đối chiếu với <code>gates.yml</code> trước khi trông cậy vào nó:</p>
<table><thead><tr><th>Trong bản đồ</th><th>Job trong pipeline.yml</th><th>pr-gate có đòi?</th></tr></thead><tbody><tr><td>secrets (block)</td><td><code>secrets-pr</code>, <code>secrets-history</code></td><td>Có (<code>secrets-pr</code>)</td></tr>
<tr><td>workflow-lint (block)</td><td><code>workflow-lint</code></td><td>Có</td></tr>
<tr><td>Test của dự án (gates.yml không liệt kê)</td><td><code>test</code></td><td>Có</td></tr>
<tr><td>sca (warn)</td><td><code>deps-report</code> (npm audit)</td><td>Không</td></tr>
<tr><td>shell-lint, sast (warn)</td><td><strong>Chưa có</strong></td><td>—</td></tr></tbody></table>
<p>Trạm phát hành (nơi <code>sca</code> chặn) cũng chưa nằm trong tệp này. Giống chương trình chạy ở máy, job <code>workflow-lint</code> đọc mọi tệp workflow, kể cả lỗi cũ.</p>
<pre><code class="language-yaml">name: security-gates
on:
  pull_request:
  push:
    branches: [main]
  schedule:
    - cron: '17 19 * * *' # giờ UTC, tức 02:17 sáng ở Việt Nam

permissions:
  contents: read

jobs:
  # CHẶN: chỉ soi các commit mà PR thêm vào
  secrets-pr:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Install gitleaks, checksum pinned in this file
        env:
          VERSION: '8.30.1'
          SHA256: '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'
        run: |
          file="gitleaks_&#36;{VERSION}_linux_x64.tar.gz"
          curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          mkdir -p "$RUNNER_TEMP/bin"
          tar -xzf "$file" -C "$RUNNER_TEMP/bin" gitleaks
          echo "$RUNNER_TEMP/bin" &gt;&gt; "$GITHUB_PATH"
      - name: Scan the commits of this pull request
        env:
          BASE: &#36;{{ github.event.pull_request.base.sha }}
          HEAD: &#36;{{ github.event.pull_request.head.sha }}
        run: |
          git rev-parse --verify --quiet "&#36;{BASE}^{commit}"
          git rev-parse --verify --quiet "&#36;{HEAD}^{commit}"
          gitleaks git --redact --no-banner --log-opts="&#36;{BASE}..&#36;{HEAD}" .

  # CHẶN: lỗi trong tệp workflow, kể cả tiêm lệnh actionlint nhận ra
  workflow-lint:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Install actionlint, checksum pinned in this file
        env:
          VERSION: '1.7.12'
          SHA256: '8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8'
        run: |
          file="actionlint_&#36;{VERSION}_linux_amd64.tar.gz"
          curl -sSfLO "https://github.com/rhysd/actionlint/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          mkdir -p "$RUNNER_TEMP/bin"
          tar -xzf "$file" -C "$RUNNER_TEMP/bin" actionlint
          echo "$RUNNER_TEMP/bin" &gt;&gt; "$GITHUB_PATH"
      # shellcheck để riêng: trong gates.yml, shell-lint chỉ báo
      - run: actionlint -no-color -shellcheck= -pyflakes=

  # CHẶN: chạy test của dự án (test phân quyền do bạn tự viết)
  test:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - run: npm ci --ignore-scripts
      # node --test không thấy test nào vẫn thoát 0, nên đòi ít nhất 1 test đạt
      - name: Run tests, fail if none passed
        run: |
          node --test &#92;
            --test-reporter=spec --test-reporter-destination=stdout &#92;
            --test-reporter=tap --test-reporter-destination="$RUNNER_TEMP/test.tap"
          grep -Eq '^# pass [1-9]' "$RUNNER_TEMP/test.tap"

  # CHỈ BÁO: đỏ thì vẫn thấy đỏ, nhưng cổng không đòi job này
  deps-report:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - run: npm audit --audit-level=high

  # SÂU: cả lịch sử, chỉ trên main và ban đêm
  secrets-history:
    if: github.event_name != 'pull_request'
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Install gitleaks, checksum pinned in this file
        env:
          VERSION: '8.30.1'
          SHA256: '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'
        run: |
          file="gitleaks_&#36;{VERSION}_linux_x64.tar.gz"
          curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          mkdir -p "$RUNNER_TEMP/bin"
          tar -xzf "$file" -C "$RUNNER_TEMP/bin" gitleaks
          echo "$RUNNER_TEMP/bin" &gt;&gt; "$GITHUB_PATH"
      - run: gitleaks git --redact --no-banner .

  # Check bắt buộc DUY NHẤT: tên này đặt vào ruleset
  pr-gate:
    needs: [secrets-pr, workflow-lint, test]
    if: always() &amp;&amp; github.event_name == 'pull_request'
    runs-on: ubuntu-24.04
    timeout-minutes: 2
    steps:
      - env:
          SECRETS: &#36;{{ needs.secrets-pr.result }}
          LINT: &#36;{{ needs.workflow-lint.result }}
          TESTS: &#36;{{ needs.test.result }}
        run: test "$SECRETS" = success &amp;&amp; test "$LINT" = success &amp;&amp; test "$TESTS" = success</code></pre>
<p>Những lựa chọn đáng để ý: action ghim theo SHA đầy đủ, token chỉ được đọc, gitleaks và actionlint tải về phải khớp mã băm ghi sẵn trong tệp, cả hai đầu khoảng commit đều được kiểm, job nào cũng có trần thời gian. Kiểm tệp trước khi đẩy:</p>
<p>Có một lựa chọn cần dặn riêng. <code>node --test</code> không tìm thấy tệp test nào vẫn in <code>tests 0</code> và thoát 0: xanh mà mù. Vì thế job <code>test</code> đòi thêm ít nhất một test <em>đạt</em>. Đó mới chỉ là mức sàn: Node tính một tệp test rỗng là một test đạt (đo trên Node 26.8.1 và 22.23.5), và không con số nào cho biết có test phân quyền hay không. Test đó bạn phải tự viết; hãy xem số test trong log và đọc tên của chúng.</p>
<pre><code class="language-javascript">// Kiểm pipeline.yml (js-yaml + actionlint THẬT) rồi chạy thử các bước run của nó ngay trên máy.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { spawnSync } from 'node:child_process';

const file = 'chay/dso-1-2-ban-do/pipeline.yml';
const wf = yaml.load(fs.readFileSync(file, 'utf8'));
console.log(&#96;khoá cấp cao: &#36;{Object.keys(wf).join(', ')}&#96;);
console.log(&#96;job: &#36;{Object.keys(wf.jobs).join(', ')}&#96;);
const r = spawnSync('actionlint', ['-no-color', file], { encoding: 'utf8' });
console.log(&#96;actionlint exit &#36;{r.status}&#36;{r.stdout.trim() ? &#96;&#92;n&#36;{r.stdout.trim()}&#96; : ', không báo lỗi nào'}&#96;);

const step = wf.jobs['secrets-pr'].steps.at(-1).run;
const rev = (x) =&gt; spawnSync('git', ['-C', 'tmp/dso12-labflow', 'rev-parse', x], { encoding: 'utf8' }).stdout.trim();
for (const [label, BASE] of [['mốc đúng', rev('main')], ['mốc không tồn tại', '0'.repeat(40)]]) {
  const s = spawnSync('bash', ['-e', '-c', step], { cwd: 'tmp/dso12-labflow', env: { ...process.env, BASE, HEAD: rev('HEAD') } });
  console.log(&#96;bước quét PR, &#36;{label}: exit &#36;{s.status}&#96;);
}
// Thư mục tạm chỉ chứa đúng một tệp, để chạy một bước run trên đó
const runIn = (name, file, text, script) =&gt; {
  const dir = &#96;tmp/dso12-&#36;{name}&#96;;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(&#96;&#36;{dir}/&#36;{file}&#96;), { recursive: true });
  fs.writeFileSync(&#96;&#36;{dir}/&#36;{file}&#96;, text);
  spawnSync('git', ['init', '-q', dir]);
  return spawnSync('bash', ['-e', '-c', script], { cwd: dir, env: { ...process.env, RUNNER_TEMP: '.' }, encoding: 'utf8' });
};

const lint = wf.jobs['workflow-lint'].steps.at(-1).run;
const greet = (run, extra = '') =&gt; &#96;on: pull_request
jobs:
  greet:
    runs-on: ubuntu-24.04
    steps:
      - run: &#36;{run}
&#36;{extra}&#96;;
const title = '&#36;{{ github.event.pull_request.title }}';
for (const [label, text] of [
  ['tiêu đề PR dán vào script', greet(&#96;echo "&#36;{title}"&#96;)],
  ['tiêu đề PR qua biến env', greet('echo "$TITLE"', &#96;        env:&#92;n          TITLE: &#36;{title}&#92;n&#96;)],
]) {
  const l = runIn('lint', '.github/workflows/greet.yml', text, lint);
  console.log(&#96;bước actionlint, &#36;{label}: exit &#36;{l.status}&#96;);
}

const testStep = wf.jobs.test.steps.at(-1).run;
const head = "import { test } from 'node:test';&#92;n";
for (const [label, file, text] of [
  ['không có tệp test', 'README.md', 'x&#92;n'],
  ['test duy nhất bị skip', 'a.test.mjs', &#96;&#36;{head}test.skip('x', () =&gt; {});&#92;n&#96;],
  ['một test đạt', 'a.test.mjs', &#96;&#36;{head}test('x', () =&gt; {});&#92;n&#96;],
  ['một test hỏng', 'a.test.mjs', &#96;&#36;{head}test('x', () =&gt; { throw new Error('x'); });&#92;n&#96;],
  ['tệp test rỗng', 'a.test.mjs', ''],
]) {
  console.log(&#96;bước test, &#36;{label}: exit &#36;{runIn('test', file, text, testStep).status}&#96;);
}

const gate = wf.jobs['pr-gate'].steps[0].run;
for (const [SECRETS, LINT, TESTS] of [['success', 'success', 'success'], ['failure', 'success', 'success'],
  ['success', 'failure', 'success'], ['success', 'success', 'cancelled']]) {
  const g = spawnSync('bash', ['-e', '-c', gate], { env: { ...process.env, SECRETS, LINT, TESTS } });
  console.log(&#96;pr-gate với secrets=&#36;{SECRETS}, workflow-lint=&#36;{LINT}, test=&#36;{TESTS}: exit &#36;{g.status}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-2-ban-do/01-tao-kho.mjs
node chay/dso-1-2-ban-do/05-sua.mjs
node chay/dso-1-2-ban-do/09-kiem-workflow.mjs</code></pre>
<div class="out">khoá cấp cao: name, on, permissions, jobs
job: secrets-pr, workflow-lint, test, deps-report, secrets-history, pr-gate
actionlint exit 0, không báo lỗi nào
bước quét PR, mốc đúng: exit 0
bước quét PR, mốc không tồn tại: exit 1
bước actionlint, tiêu đề PR dán vào script: exit 1
bước actionlint, tiêu đề PR qua biến env: exit 0
bước test, không có tệp test: exit 1
bước test, test duy nhất bị skip: exit 1
bước test, một test đạt: exit 0
bước test, một test hỏng: exit 1
bước test, tệp test rỗng: exit 0
pr-gate với secrets=success, workflow-lint=success, test=success: exit 0
pr-gate với secrets=failure, workflow-lint=success, test=success: exit 1
pr-gate với secrets=success, workflow-lint=failure, test=success: exit 1
pr-gate với secrets=success, workflow-lint=success, test=cancelled: exit 1</div>
<p>“mốc” ở đây là commit dùng để so sánh. Dòng actionlint thứ nhất cho thấy tiêu đề PR dán thẳng vào script làm job đỏ. Dòng “tệp test rỗng” thoát 0: đúng cái lỗ nói ở trên. Script chạy các bước như bash thường trên máy bạn, bằng actionlint và Node đã cài sẵn. Nó kiểm được logic của các bước, không kiểm được GitHub và không chạy bước tải công cụ.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có runner GitHub và không gọi được registry) — trên máy bạn, cần thấy:</strong> sau khi đẩy tệp vào <code>.github/workflows/</code> của kho chính bạn và mở một PR thì <code>secrets-pr</code>, <code>workflow-lint</code>, <code>test</code>, <code>deps-report</code>, <code>pr-gate</code> chạy, còn <code>secrets-history</code> bị bỏ qua. Đạt khi: PR thêm một bí mật giả làm <code>pr-gate</code> đỏ, PR dán tiêu đề PR vào dòng <code>run:</code> cũng vậy, và <em>ruleset</em> (bộ luật nhánh) đòi <code>pr-gate</code> khoá nút merge. <code>test</code> và <code>deps-report</code> cần <code>package-lock.json</code> thật. Lượt ban đêm soát nhánh mặc định, có thể khác bản đang chạy; với production hãy quét lại đúng bản đã phát hành.</p></div>
<h3>Thay phần mô phỏng bằng máy quét thật</h3>
<p>Bản đồ giữ nguyên, chỉ đổi lệnh. Mỗi công cụ sẽ học ở chương của nó; ở đây hãy nhìn các tuỳ chọn hiện thực ba ý “phạm vi”, “chặn” và “sửa được”:</p>
<pre><code class="language-bash"># PR: chỉ báo phát hiện mà commit gốc chưa có; có thì thoát 1
semgrep scan --config p/nodejs --error --baseline-commit "$(git merge-base origin/main HEAD)"

# PR hoặc main: lỗ hổng thư viện trong cây nguồn, chỉ loại nặng và đã có bản vá
trivy fs --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 .

# Phát hành: quét đúng cái ảnh sắp đem giao
trivy image --severity CRITICAL --ignore-unfixed --exit-code 1 "$LABFLOW_IMAGE"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Semgrep, Trivy) — trên máy bạn, cần thấy:</strong> mỗi lệnh in phát hiện và trả mã khác 0 khi có thứ khớp bộ lọc; gõ <code>echo $?</code> ngay sau để xem. <code>--baseline-commit</code> của Semgrep cần một kho Git không còn thay đổi chưa add. Cả hai cần mạng ở lần đầu để tải quy tắc hoặc cơ sở dữ liệu lỗ hổng. Cài theo <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab</a>, bài đó ghi cả các phiên bản phải tránh. Đạt khi: bạn đã thấy một lần thoát khác 0 vì lỗi cài sẵn <em>và</em> một lần lỗi do cố ý gõ sai tuỳ chọn, rồi phân biệt được hai lần đó.</p></div>
<h3>Nghĩ như kẻ xấu: trạm nào có cơ hội chặn?</h3>
<p>Kẻ xấu chọn đúng đoạn dây chuyền bạn không nhìn. Đặt sự cố thật lên bản đồ sẽ thấy lỗ thủng của nó (cột phải là cách đọc của bài này):</p>
<table><thead><tr><th>Sự cố</th><th>Chuyện gì</th><th>Trạm nào giúp được</th></tr></thead><tbody><tr><td>Codecov, 2021</td><td>Script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài.</td><td>Không phải phép quét mã. Kiểm thứ tải về; mỗi job ít bí mật; lộ thì đổi hết.</td></tr>
<tr><td>tj-actions/changed-files, CVE-2025-30066</td><td>Một action phổ biến bị chèn mã làm lộ bí mật trong log CI.</td><td>Chính đường ống: ghim theo SHA (bài 8.2).</td></tr>
<tr><td>Log4Shell, 2021</td><td>Lỗ hổng lộ ra trong thư viện đã phát hành rồi.</td><td>Quét lại lúc chạy, kèm SBOM để trả lời “ta dùng nó ở đâu?”.</td></tr>
<tr><td>xz-utils, 2024 (CVE-2024-3094)</td><td>Cửa hậu trong bản phát hành gốc, bị phát hiện vì đăng nhập SSH tốn CPU bất thường.</td><td>Đừng mong một cổng nào bắt được; theo dõi hành vi và quay lui được.</td></tr>
<tr><td>Jenkins, CVE-2024-23897</td><td>CLI tích hợp cho đọc tệp tuỳ ý trên controller (máy điều khiển).</td><td>Công cụ CI cũng là phần mềm đang chạy: cập nhật theo advisory.</td></tr></tbody></table>
<p>Còn một điều kẻ xấu (hoặc đồng đội đang vội) làm với chính cái cổng: sửa <code>gates.yml</code> từ <code>block</code> thành <code>warn</code> ngay trong PR đưa lỗi vào. Bản đồ cổng là một tệp bảo mật. Hãy bắt buộc có người được chỉ định duyệt mọi thay đổi của nó và của thư mục workflow.</p>
<h3>Ở công ty làm thế nào</h3>
<ul><li>Chỉ một nhóm nhỏ phép kiểm đáng tin được chặn; còn lại là cảnh báo và có người nhận. Chuyển một phép kiểm từ báo sang chặn thì báo trước cho đội.</li>
<li><strong>Security champion</strong> (một dev làm đầu mối bảo mật của đội, bài 1.4) chỉnh quy tắc và nhận phàn nàn về báo giả.</li>
<li>Ngoại lệ được ghi lại, có hạn và người duyệt. Hạn vá đặt theo mức độ nghiêm trọng.</li>
<li>Job được quyền tối thiểu; bí mật để deploy là loại ngắn hạn (OIDC: runner chứng minh danh tính rồi nhận một chìa tạm) nếu nền tảng hỗ trợ.</li>
<li>Làm outsourcing (làm phần mềm thuê), khách có thể quy định công cụ CI (Jenkins, GitLab, Azure DevOps…) và một checklist bảo mật. Cú pháp đổi; năm trạm và bốn câu hỏi thì không. Đây là kỳ vọng chung, không phải mô tả quy trình nội bộ của công ty cụ thể nào.</li></ul>
<p>Tuần đầu làm intern DevOps: mở pipeline có sẵn và tự điền bảng năm trạm (đang chạy gì, có chặn không, lượt gần nhất mất bao lâu). Đưa mentor xem những ô trống. Đừng tự ý bật một phép kiểm mới thành chặn: bạn có thể làm cả đội không merge được.</p>
<h3>cuongthai.com hôm nay, và khi nào một VPS + script vẫn đủ</h3>
<p>Web chạy trên một VPS (máy chủ ảo thuê) bằng Docker Compose. Ảnh được build ở máy nhà, đẩy lên registry (kho chứa ảnh, ở đây là GHCR), rồi deploy bằng script <code>deploy-nha.sh</code>.</p>
<table><thead><tr><th>Trạm</th><th>Đang có</th><th>Bước tiếp rẻ nhất</th></tr></thead><tbody><tr><td>pre-commit</td><td>Ghi chép dự án không nói</td><td>Hook quét bí mật phần đã add như trên</td></tr>
<tr><td>PR / main</td><td>GitHub Actions chạy lint và kiểm kiểu</td><td>Quét bí mật, báo cáo phụ thuộc</td></tr>
<tr><td>Phát hành</td><td>Chốt kiểm trước khi đẩy ảnh, thêm sau ngày 18/08/2026</td><td>Quét ảnh, ban đầu chỉ báo</td></tr>
<tr><td>Lúc chạy</td><td>Smoke test sau deploy; job dọn đĩa hằng tuần</td><td>Quét lại phụ thuộc theo lịch</td></tr></tbody></table>
<div class="note-ct"><p><strong>Ba chuyện thật, đọc như bài thiết kế cổng.</strong> Ngày 18/08/2026, build, đẩy, tráo container đều xanh, rồi backend khởi động lại vô tận và API chết khoảng bảy phút: “build xanh” không phải “ảnh chạy được”, nên thêm chốt kiểm trước khi đẩy. Ngày 02/07/2026, production chạy một bản build cũ dựng dở thiếu một route; lời giải là smoke test coi 404 là deploy hỏng. Ngày 23/09/2026, script deploy đẩy HEAD <em>lúc đẩy</em>, nên 26 commit chưa deploy lọt lên GitHub; giờ SHA được chốt ngay từ đầu. Không chuyện nào có kẻ tấn công. Cả ba đều là chuyện kiểm đúng thứ ở đúng trạm.</p></div>
<p>Với dự án một người, đủ bộ năm trạm kèm tệp chính sách và quy trình ngoại lệ là thừa: một hook quét bí mật, một phép quét bí mật ở PR đi cùng test, và một lượt soát phụ thuộc theo lịch đã che được những lỗi đắt nhất. Hãy cho bản đồ lớn lên khi nhiều người cùng push, khi khách đòi bằng chứng, hoặc khi bạn giữ dữ liệu mà lộ ra thì người khác bị hại.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="callout ok"><p><strong>Intern/fresher — Sao không chạy mọi máy quét trước mỗi commit?</strong></p><p><em>Trả lời mẫu:</em> Quá chậm; có phép kiểm cần ảnh hoặc app đang chạy mà lúc đó chưa có; và hook ở máy mình vẫn bỏ qua được. Ở đó chỉ giữ phép kiểm nhanh, phép quan trọng thì lặp lại ở máy chủ.</p><p><em>Hỏi đào sâu:</em> Bỏ qua được thì giữ hook làm gì? Vì nó chặn lỗi vô ý trước khi bí mật kịp vào lịch sử.</p><p><em>Lỗi hay gặp:</em> Bảo có hook rồi thì CI khỏi kiểm.</p></div>
<div class="callout ok"><p><strong>Intern/fresher — Bước quét xanh rồi, tin được chưa?</strong></p><p><em>Trả lời mẫu:</em> Chỉ khi biết nó đã quét thứ gì đó. Em xem log quét bao nhiêu, mã thoát khi lỗi ra sao, và cài một phát hiện giả một lần để thấy nó đỏ.</p><p><em>Hỏi đào sâu:</em> Một cách để nó xanh mà mù? Bản sao nông và mốc so sánh sai: trong thử nghiệm của bài, gitleaks 8.30.1 quét 0 commit và thoát 0.</p><p><em>Lỗi hay gặp:</em> “Xanh là an toàn.”</p></div>
<div class="callout ok"><p><strong>1–2 năm — Đội kêu cổng bảo mật vừa chậm vừa ồn. Bạn làm gì?</strong></p><p><em>Trả lời mẫu:</em> Đo đường tới hạn và số báo giả của từng phép kiểm. Chạy song song, thu phạm vi ở PR về phần thay đổi, đẩy quét sâu sang ban đêm, hạ quy tắc chưa đáng tin xuống chỉ báo kèm người nhận và ngày xem lại.</p><p><em>Hỏi đào sâu:</em> Cái gì bạn không hạ? Tuỳ hệ thống, nhưng phát hiện bí mật loại đáng tin là ứng viên rõ nhất, vì thiệt hại khó gỡ.</p><p><em>Lỗi hay gặp:</em> Gỡ cổng, hoặc thêm <code>|| true</code>.</p></div>
<div class="callout ok"><p><strong>3 năm trở lên — Thiết kế cổng bảo mật cho một dịch vụ mới.</strong></p><p><em>Trả lời mẫu:</em> Đi từ rủi ro và đầu vào mỗi phép kiểm cần; định năm trạm, cái gì chặn và vì sao, ngân sách thời gian, xử lý khi công cụ hỏng, quy trình ngoại lệ, ai nhận cảnh báo, và bảo vệ chính tệp chính sách.</p><p><em>Hỏi đào sâu:</em> Đúng ngày phát hành không gọi được cơ sở dữ liệu lỗ hổng, cho qua hay chặn? Đó là quyết định chốt từ trước cho từng phép kiểm: mặc định chặn, có người được nêu tên cấp quyền vượt, có ghi lại và có hạn.</p><p><em>Lỗi hay gặp:</em> Kể tên công cụ mà không nói có phát hiện rồi thì sao.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>01-tao-kho.mjs</code>, rồi <code>04-cong.mjs pr tmp/dso12-labflow 2026-12-08</code>. Phải thấy hai dòng BLOCK.</li>
<li>Trong <code>gates.yml</code> đổi <code>workflow-lint</code> ở <code>pr</code> thành <code>warn</code>. Đoán kết quả trước khi chạy. Chạy xong đổi lại.</li>
<li>Cố ý làm hỏng máy quét: thêm <code>GITLEAKS_CONFIG=khong-co.toml</code> (một tệp không tồn tại) vào đầu lệnh rồi chạy.</li>
<li>Chạy <code>05-sua.mjs</code>, đặt <code>sast</code> ở <code>pr</code> thành <code>block</code>, chạy lại. Tự quyết: như vậy có công bằng với tác giả nhánh này không.</li>
<li>Với đề tài dự án của bạn, viết <code>gates.yml</code> riêng, mỗi chỗ <code>block</code> kèm một câu lý do. Giữ lại cho mốc dự án chương 1.</li></ol><p><strong>Đạt khi:</strong> ba thí nghiệm (bước 2, 3, 4) ra đúng các dòng phán quyết như dưới, và bạn nói được vì sao lượt cuối chặn vì đoạn mã tác giả không hề đụng.</p></div>
<div class="out">== A. workflow-lint chuyển sang warn ở pr
BLOCK secrets       [block] 1 phát hiện
WARN  workflow-lint [warn] 1 phát hiện
GATE: RED
== B. gitleaks không nạp được cấu hình
ERROR secrets       gitleaks không chạy được (exit 1)
GATE: RED
== C. đã chạy 05, rồi sast chuyển sang block ở pr
BLOCK sast          [block] 1 phát hiện
GATE: RED</div>
<p>Đáp án cho câu hỏi ở bước 4: phát hiện nằm trong <code>src/report.js</code>, tệp có sẵn từ <code>main</code>. Không công bằng: chặn vì phát hiện đó tức là bắt tác giả hôm nay trả nợ cũ. Cách giải là so với một baseline (mốc nền), nội dung bài 1.3.</p>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Gate (cổng)</span><span class="v">Điểm mà chương trình quyết thay đổi có được đi tiếp không.</span></div>
<div class="kv"><span class="k">Shift left (dịch trái, kiểm sớm)</span><span class="v">Chạy phép kiểm sớm nhất mà đầu vào của nó cho phép.</span></div>
<div class="kv"><span class="k">Block / warn (chặn / chỉ báo)</span><span class="v">Dừng thay đổi, hay ghi lại rồi đi tiếp.</span></div>
<div class="kv"><span class="k">Exit code (mã thoát)</span><span class="v">Con số chương trình trả về; cổng dựa vào đó mà quyết.</span></div>
<div class="kv"><span class="k">Critical path (đường tới hạn)</span><span class="v">Chuỗi job phụ thuộc dài nhất; quyết thời gian phải chờ.</span></div>
<div class="kv"><span class="k">Fail closed (hỏng thì đóng)</span><span class="v">Phép kiểm không chạy được thì cổng không mở.</span></div>
<div class="kv"><span class="k">Rescan (quét lại)</span><span class="v">Quét lại bản đã phát hành bằng hiểu biết mới.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Năm trạm: pre-commit, PR, main, phát hành, lúc chạy; phép kiểm đọc cái gì quyết nó chạy sớm được tới đâu.</li>
<li>Bên trái nhanh và hẹp, bên phải sâu; phép kiểm quan trọng đứng ở hơn một chỗ.</li>
<li>Chặn thứ đáng tin, nghiêm trọng, mới và sửa được; còn lại chỉ báo và có người nhận.</li>
<li>Máy quét không chạy không bao giờ là đạt: kiểm mã thoát, kiểm phạm vi, và thử cổng bằng lỗi cài sẵn.</li>
<li>Cổng merge xét thay đổi, cổng phát hành xét thứ người dùng nhận, quét lại bắt thứ về sau mới biết.</li>
<li>Thời gian chờ là đường tới hạn; đặt ngân sách và trần thời gian cho nó.</li></ul>
<a class="link-card" href="https://git-scm.com/docs/githooks" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Git — githooks</span><span class="lc-sub">Mỗi hook chạy lúc nào và cái nào --no-verify bỏ qua được.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Các chế độ quét (git, dir, stdin), cấu hình và mã thoát.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">GitHub — Workflow syntax</span><span class="lc-sub">Tra needs, if, timeout-minutes và continue-on-error.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">GitHub — Events that trigger workflows</span><span class="lc-sub">Giới hạn của schedule và pull_request.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">Một cách nhìn khác về phép kiểm nào thuộc về đường ống giao phần mềm.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/cli-reference" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Semgrep — CLI reference</span><span class="lc-sub">Ý nghĩa của --error và --baseline-commit.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪵</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j — Security</span><span class="lc-sub">Trang chính thức ghi lại Log4Shell và các lỗi sau đó.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — The findings problem: noise, triage and developer trust|||1.3 — Bài toán cảnh báo: nhiễu, phân loại và niềm tin của lập trình viên",
      slug: "dso-1-3-canh-bao",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân loại cảnh báo bảo mật, chỉ chặn lỗi mới bằng dấu vân tay và merge-base, giữ sổ nợ cũ chỉ được ngắn đi, gán người sở hữu và đo niềm tin theo từng luật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · The findings problem</span>
<h2>A scanner is only useful if somebody still reads it</h2>
<p class="lead">Turning a scanner on takes one line. Living with what it says is the hard part. After this lesson you can sort findings, block only what a change introduced, keep old debt in a register that can only shrink, and give every finding a named owner.</p>
<h3>A thousand warnings means nobody reads any</h3>
<p>Picture the smoke alarm in a rented room that goes off every time you make toast. The first day you run. The second week you take the battery out. The alarm was not broken: it was <em>too often not worth your reaction</em>. Security scanners die the same way.</p>
<p>A <strong>finding</strong> is one thing a scanner reports: a rule, a file, a line. <strong>Noise</strong> is the share of findings that lead to no action. Four cases are possible:</p>
<table><thead><tr><th></th><th>There really is a flaw</th><th>There is no flaw</th></tr></thead><tbody><tr><td>Scanner reports</td><td><strong>True positive</strong>: a correct report</td><td><strong>False positive</strong>: a false alarm</td></tr>
<tr><td>Scanner is silent</td><td><strong>False negative</strong>: a missed flaw</td><td><strong>True negative</strong>: correctly silent</td></tr></tbody></table>
<p>There is a fifth kind that hurts just as much: a report that is technically right and nobody acts on. Google calls it an <strong>effective false positive</strong>: in the chapter on static analysis of <em>Software Engineering at Google</em> (written by Caitlin Sadowski), an issue counts as one if developers did not take some positive action after seeing it. The same chapter lists, among the criteria for a new check, fewer than 10% effective false positives, and says user trust is extremely important for these tools.</p>
<p>A rough calculation you can redo. <strong>Assume</strong> 1,000 findings and 5 minutes to read and judge each one. That is 5,000 minutes, about 83 hours, or more than two working weeks of one person, before a single line is fixed. Change the two numbers to yours.</p>
<p>So the goal is not "zero findings tomorrow". The goal is a funnel, where each step passes on less than it received:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Everything reported</span><span class="lz-d">Raw output of all scanners.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">New ones separated</span><span class="lz-d">What this change introduced vs what was already there.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Triage</span><span class="lz-d">A person decides what each one is.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Owner and deadline</span><span class="lz-d">Real ones become work.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Measure</span><span class="lz-d">Rules that are always ignored get fixed or turned off.</span></div></div>
<h3>Set up the bench</h3>
<p>You need Node 22.18 or newer, Git, gitleaks, shellcheck and actionlint (installation: <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">the lab lesson</a>). On Windows run everything inside WSL.</p>
<pre><code class="language-bash">mkdir -p dso13/chay/dso-1-3-canh-bao dso13/tmp
cd dso13
npm init -y
npm install js-yaml@4</code></pre>
<p>Save every file below into <code>chay/dso-1-3-canh-bao/</code> with the exact name, and always run commands from <code>dso13</code>. All output in this lesson comes from the authoring machine (macOS arm64, Node 26.8.1, gitleaks 8.30.1, shellcheck 0.11.0, actionlint 1.7.12). Program messages are in Vietnamese in both language versions; each one is explained next to it.</p>
<p><code>01-tao-kho.mjs</code> builds a small, old-looking LabFlow (the lab-booking project used across the course). <code>main</code> carries debt. Your branch <code>feat/booking</code> changes three files. Meanwhile a teammate fixes one old problem on <code>main</code>.</p>
<pre><code class="language-javascript">// A fake LabFlow repo: main carries old debt, branch feat/booking adds new changes.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const dir = 'tmp/dso13-labflow';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { env }).toString().trim();
const write = (file, lines) =&gt; {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), lines.join('&#92;n') + '&#92;n');
};
const read = (file) =&gt; fs.readFileSync(path.join(dir, file), 'utf8').trimEnd().split('&#92;n');
const commit = (msg) =&gt; {
  git('add', '-A');
  git('-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', 'commit', '-qm', msg);
};

git('init', '-q', '-b', 'main');
// OLD DEBT: 40 copy-pasted backup scripts, all forgetting to quote a variable
for (let i = 1; i &lt;= 40; i++) {
  const n = String(i).padStart(2, '0');
  write(&#96;scripts/backup-&#36;{n}.sh&#96;, ['#!/usr/bin/env bash', 'set -eu', &#96;dest=/tmp/room-&#36;{n}&#96;, 'mkdir -p $dest', 'cp -r $1 $dest']);
}
write('scripts/notify.sh', ['#!/usr/bin/env bash', 'set -eu', 'room="lab-a"', 'echo "booked: $room"']);
write('src/report.js', ["import { exec } from 'node:child_process';", "export const report = (room) =&gt; exec('ls reports/' + room);"]);
write('src/export.js', ["import { exec } from 'node:child_process';", "export const dump = (db) =&gt; exec('pg_dump ' + db);"]);
write('.github/workflows/old.yml', ['name: old', 'on: issues', 'jobs:', '  hello:', '    runs-on: ubuntu-24.04', '    steps:',
  '      - run: echo "&#36;{{ github.event.issue.title }}"']);
commit('labflow: code cu');

// FEATURE BRANCH
git('switch', '-q', '-c', 'feat/booking');
write('src/report.js', ['// Báo cáo theo phòng', '// (chỉ thêm chú thích ở đầu tệp)', ...read('src/report.js')]);
write('scripts/notify.sh', read('scripts/notify.sh').filter((l) =&gt; !l.startsWith('room=')));
write('src/booking.js', ["import { exec } from 'node:child_process';", "export const book = (user) =&gt; exec('notify-send ' + user);"]);
commit('them dat phong');

// MEANWHILE main moves on: a teammate fixes one old debt
git('switch', '-q', 'main');
write('src/export.js', ["import { execFile } from 'node:child_process';", "export const dump = (db) =&gt; execFile('pg_dump', [db]);"]);
commit('sua export dung execFile');
git('switch', '-q', 'feat/booking');
console.log(&#96;đã tạo &#36;{dir}: đang ở &#36;{git('branch', '--show-current')}&#96;);
console.log(git('diff', '--stat', 'main...HEAD'));</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/01-tao-kho.mjs</code></pre>
<div class="out">đã tạo tmp/dso13-labflow: đang ở feat/booking
scripts/notify.sh | 1 -
 src/booking.js    | 2 ++
 src/report.js     | 2 ++
 3 files changed, 4 insertions(+), 1 deletion(-)</div>
<p>(The first line says the repo was created and you are on <code>feat/booking</code>.) Next, <code>gate.mjs</code> holds the scanners and the gate. You do not need to understand all of it now; the sections below take it apart: <code>scan</code>, the fingerprint, and two ways of filtering.</p>
<pre><code class="language-javascript">// A "block only new findings" gate. One file, no npm install.
// shellcheck and actionlint are REAL; the "exec-concat" rule is a SIMULATED SAST (one regex).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const git = (repo, ...a) =&gt; execFileSync('git', ['-C', repo, ...a], { maxBuffer: 1 &lt;&lt; 26 });

// The folders the scanners look at
const ROOTS = ['scripts', 'src', '.github/workflows'];

// Copy the files of ONE commit into a temp folder (the working tree is untouched).
// NOT git archive: it obeys .gitattributes (export-ignore) shipped by that very commit.
export function exportCommit(repo, rev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  const tree = git(repo, 'ls-tree', '-r', '-z', '--full-tree', rev).toString();
  for (const entry of tree.split('&#92;0').filter(Boolean)) {
    const tab = entry.indexOf('&#92;t');
    const [mode, , oid] = entry.slice(0, tab).split(' ');
    const file = entry.slice(tab + 1);
    // Skip what is outside the scanned area; still catch "src" itself being a link or submodule
    if (!ROOTS.some((r) =&gt; file === r || file.startsWith(&#96;&#36;{r}/&#96;) || r.startsWith(&#96;&#36;{file}/&#96;))) continue;
    // 120000 = symlink, 160000 = submodule: the real code cannot be read here, so stop
    if (mode !== '100644' &amp;&amp; mode !== '100755') throw new Error(&#96;không quét được &#36;{file} (mode &#36;{mode})&#96;);
    if (file.split('/').some((p) =&gt; ['', '.', '..', '.git'].includes(p.toLowerCase()))) throw new Error(&#96;đường dẫn lạ: &#36;{file}&#96;);
    const target = path.join(dir, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    // wx: two names differing only in case (macOS) raise an error, never a silent overwrite
    fs.writeFileSync(target, git(repo, 'cat-file', 'blob', oid), { flag: 'wx' });
  }
  return dir;
}

const run = (cmd, args, cwd) =&gt; {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 1 &lt;&lt; 26 });
  // 0 = clean, 1 = findings; anything else = the scanner broke and must not count as a pass
  if (r.error || ![0, 1].includes(r.status)) throw new Error(&#96;&#36;{cmd} không chạy được (exit &#36;{r.status})&#96;);
  return r.stdout;
};
const list = (dir, sub, re) =&gt; (fs.existsSync(path.join(dir, sub))
  ? fs.readdirSync(path.join(dir, sub), { recursive: true }).filter((f) =&gt; re.test(f)).sort().map((f) =&gt; &#96;&#36;{sub}/&#36;{f}&#96;)
  : []);

export function scan(dir) {
  const found = [];
  const sh = list(dir, 'scripts', /&#92;.sh$/);
  if (sh.length) {
    for (const c of JSON.parse(run('shellcheck', ['--norc', '-f', 'json1', ...sh], dir)).comments) {
      found.push({ tool: 'shellcheck', rule: &#96;SC&#36;{c.code}&#96;, level: c.level, file: c.file, line: c.line });
    }
  }
  const wf = list(dir, '.github/workflows', /&#92;.ya?ml$/);
  if (wf.length) {
    const out = run('actionlint', ['-shellcheck=', '-pyflakes=', '-format', '{{json .}}', ...wf], dir);
    for (const c of JSON.parse(out) ?? []) {
      found.push({ tool: 'actionlint', rule: c.kind, level: 'error', file: c.filepath, line: c.line });
    }
  }
  for (const file of list(dir, 'src', /&#92;.js$/)) {
    fs.readFileSync(path.join(dir, file), 'utf8').split('&#92;n').forEach((text, i) =&gt; {
      if (/&#92;bexec(Sync)?&#92;(.*['"&#96;]&#92;s*&#92;+/.test(text)) {
        found.push({ tool: 'sast-sim', rule: 'exec-concat', level: 'error', file, line: i + 1 });
      }
    });
  }
  return withFingerprint(dir, found);
}

// Fingerprint: tool + rule + file + line CONTENT + occurrence number. NOT the line number.
function withFingerprint(dir, found) {
  const seen = new Map();
  const cache = new Map();
  return found.sort((a, b) =&gt; a.file.localeCompare(b.file) || a.line - b.line).map((f) =&gt; {
    if (!cache.has(f.file)) cache.set(f.file, fs.readFileSync(path.join(dir, f.file), 'utf8').split('&#92;n'));
    const text = (cache.get(f.file)[f.line - 1] ?? '').trim();
    const base = [f.tool, f.rule, f.file, text].join('|');
    const nth = (seen.get(base) ?? 0) + 1;
    seen.set(base, nth);
    return { ...f, text, fp: crypto.createHash('sha256').update(&#96;&#36;{base}|&#36;{nth}&#96;).digest('hex').slice(0, 12) };
  });
}

export const scanCommit = (repo, rev) =&gt; {
  const dir = exportCommit(repo, rev);
  try { return scan(dir); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
};

// Lines the branch added or changed, as "file:line"
export function changedLines(repo, base) {
  const out = new Set();
  let file;
  for (const l of git(repo, 'diff', '--text', '-U0', base, 'HEAD').toString().split('&#92;n')) {
    if (l.startsWith('+++ ')) file = l.slice(6);
    const m = l.match(/^@@ -&#92;S+ &#92;+(&#92;d+)(?:,(&#92;d+))? @@/);
    if (m) for (let i = 0; i &lt; Number(m[2] ?? 1); i++) out.add(&#96;&#36;{file}:&#36;{Number(m[1]) + i}&#96;);
  }
  return out;
}

export const show = (f) =&gt; &#96;&#36;{f.level.padEnd(8)}&#36;{f.rule.padEnd(12)}&#36;{f.file}:&#36;{f.line}&#96;;
const blocks = (f) =&gt; f.level === 'error' || f.level === 'warning';

function main() {
  const [repo, target = 'main', ...flags] = process.argv.slice(2);
  if (!repo) { console.log('cách dùng: node gate.mjs &lt;kho&gt; [nhánh gốc] [--tip] [--lines]'); return 2; }
  // Default: compare with the MERGE-BASE, the last common commit before the branches split
  const base = flags.includes('--tip')
    ? git(repo, 'rev-parse', '--verify', &#96;&#36;{target}^{commit}&#96;).toString().trim()
    : git(repo, 'merge-base', target, 'HEAD').toString().trim();
  const before = scanCommit(repo, base);
  const after = scanCommit(repo, 'HEAD');
  let fresh;
  if (flags.includes('--lines')) {
    const lines = changedLines(repo, base);
    fresh = after.filter((f) =&gt; lines.has(&#96;&#36;{f.file}:&#36;{f.line}&#96;));
  } else {
    const old = new Set(before.map((f) =&gt; f.fp));
    fresh = after.filter((f) =&gt; !old.has(f.fp));
  }
  const now = new Set(after.map((f) =&gt; f.fp));
  console.log('MÔ PHỎNG một phần (exec-concat không phải SAST thật) — shellcheck, actionlint là thật');
  console.log(&#96;cách lọc: &#36;{flags.includes('--lines') ? 'dòng đã sửa' : 'trừ tập vân tay'} · mốc: &#36;{flags.includes('--tip') ? &#96;đầu nhánh &#36;{target}&#96; : 'merge-base'}&#96;);
  console.log(&#96;gốc &#36;{before.length} · sau thay đổi &#36;{after.length} · mới &#36;{fresh.length} · đã sửa &#36;{before.filter((f) =&gt; !now.has(f.fp)).length}&#96;);
  for (const f of fresh) console.log(&#96;  &#36;{blocks(f) ? 'BLOCK' : 'WARN '} &#36;{show(f)}&#96;);
  const red = fresh.some(blocks);
  console.log(red ? 'GATE: RED' : 'GATE: GREEN');
  return red ? 1 : 0;
}

// realpath: on macOS /tmp is a symlink; comparing raw paths would skip main and exit 0
if (import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  try { process.exitCode = main(); } catch (e) {
    console.log(&#96;ERROR &#36;{e.message.split('&#92;n')[0]}&#96;);
    process.exitCode = 2; // could not scan, so the gate does NOT open
  }
}</code></pre>
<p>The three tools: shellcheck checks shell scripts, actionlint checks GitHub Actions files, gitleaks looks for secrets. <strong>SAST</strong> (static analysis) means reading source code without running it. Note the limit: this program only looks at <code>scripts/*.sh</code>, <code>src/*.js</code> and <code>.github/workflows/</code>. Anything elsewhere is not seen at all, and a green gate says nothing about it. Its <strong>exit code</strong> (the number a program returns when it ends) is 0 for open, 1 for blocked, 2 for "could not check".</p>
<p>One detail in <code>exportCommit</code> matters for safety. The short way to unpack a commit is <code>git archive</code>, but it obeys the <code>.gitattributes</code> file <em>inside the commit being scanned</em>: a pull request that adds the line <code>src/a.js export-ignore</code> removes that file from the copy, and the gate turns green. So the program lists the commit itself with <code>git ls-tree</code> and writes each file with <code>git cat-file blob</code>, which returns the stored bytes. For the same reason <code>--lines</code> runs <code>git diff --text</code>: otherwise a <code>-diff</code> attribute would hide every changed line of a file.</p>
<table><thead><tr><th>In the commit</th><th>What it is</th><th>What the gate does</th></tr></thead><tbody><tr><td>mode <code>100644</code>, <code>100755</code></td><td>An ordinary file</td><td>Writes it and scans it</td></tr>
<tr><td>mode <code>120000</code></td><td>A <strong>symlink</strong>: a shortcut pointing to another path</td><td>In a scanned folder: <code>ERROR</code>, exit 2</td></tr>
<tr><td>mode <code>160000</code></td><td>A <strong>submodule</strong>: a pointer to a commit of another repository</td><td>In a scanned folder: <code>ERROR</code>, exit 2</td></tr></tbody></table>
<p>Skipping those two silently would be another hiding place, so the gate refuses. The price: if your project already has a legitimate symlink or submodule under <code>scripts/</code> or <code>src/</code>, this small gate stops on every run until you teach it how to handle that case.</p>
<h3>Try it 1: turn everything on</h3>
<pre><code class="language-javascript">// "Turn every scanner on and see": scan the WHOLE current commit and count.
import { scanCommit, show } from './gate.mjs';

const found = scanCommit('tmp/dso13-labflow', 'HEAD');
const groups = new Map();
for (const f of found) {
  const key = &#96;&#36;{f.level.padEnd(8)}&#36;{f.rule}&#96;;
  groups.set(key, (groups.get(key) ?? 0) + 1);
}
console.log('MÔ PHỎNG một phần (exec-concat không phải SAST thật) — shellcheck, actionlint là thật');
console.log(&#96;tổng: &#36;{found.length} phát hiện trong &#36;{new Set(found.map((f) =&gt; f.file)).size} tệp&#96;);
for (const [key, n] of [...groups].sort((a, b) =&gt; b[1] - a[1])) console.log(&#96;  &#36;{String(n).padStart(3)}  &#36;{key}&#96;);
console.log('10 dòng đầu mà người đọc nhìn thấy:');
for (const f of found.slice(0, 10)) console.log(&#96;  &#36;{show(f)}&#96;);
const at = found.findIndex((f) =&gt; f.file === 'src/booking.js');
console.log(&#96;lỗi MỚI ở src/booking.js nằm ở vị trí &#36;{at + 1}/&#36;{found.length}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/02-quet-het.mjs</code></pre>
<div class="out">MÔ PHỎNG một phần (exec-concat không phải SAST thật) — shellcheck, actionlint là thật
tổng: 45 phát hiện trong 45 tệp
   40  info    SC2086
    3  error   exec-concat
    1  error   expression
    1  warning SC2154
10 dòng đầu mà người đọc nhìn thấy:
  error   expression  .github/workflows/old.yml:7
  info    SC2086      scripts/backup-01.sh:5
  info    SC2086      scripts/backup-02.sh:5
  info    SC2086      scripts/backup-03.sh:5
  info    SC2086      scripts/backup-04.sh:5
  info    SC2086      scripts/backup-05.sh:5
  info    SC2086      scripts/backup-06.sh:5
  info    SC2086      scripts/backup-07.sh:5
  info    SC2086      scripts/backup-08.sh:5
  info    SC2086      scripts/backup-09.sh:5
lỗi MỚI ở src/booking.js nằm ở vị trí 43/45</div>
<p>The output reads: 45 findings in 45 files; 40 of them are the same shellcheck rule, SC2086 (a variable without quotes), at level <code>info</code>. <code>expression</code> is how actionlint labels the injectable workflow line. The last line says the brand-new flaw in <code>src/booking.js</code> sits at position 43 of 45.</p>
<p>That is the whole problem in miniature. Forty-five is already enough to stop reading after the first screen, and the one that matters today is at the bottom. A real project turns the 45 into hundreds or thousands.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">40 findings</span><span class="lz-v">one rule, one habit, copied around → fix the habit once</span></div>
<div class="lz-layer"><span class="lz-k">5 findings</span><span class="lz-v">three different rules → each needs its own judgement</span></div>
<div class="lz-layer"><span class="lz-k">of which new</span><span class="lz-v">2 → the only ones this author should be stopped for</span></div></div>
<p>First lesson: <strong>group before you count</strong>. 40 findings with one root cause are one task.</p>
<h3>Triage: four questions, four outcomes</h3>
<p><strong>Triage</strong> is a word from emergency rooms: the nurse does not treat patients, they decide who goes first. Here it means reading a finding and deciding what happens to it. Ask in this order:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Is it real?</span><span class="lz-d">Open the code. Can the described thing actually happen?</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Can it be reached?</span><span class="lz-d">Does untrusted input get there? Is the code running anywhere?</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">How bad?</span><span class="lz-d">What would be lost: data, keys, money, uptime?</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Who and by when?</span><span class="lz-d">A person or team, and a date.</span></div></div>
<table><thead><tr><th>Outcome</th><th>When</th><th>What must be written down</th></tr></thead><tbody><tr><td><strong>Fix</strong></td><td>Real and worth it</td><td>Ticket, owner, deadline</td></tr>
<tr><td><strong>False positive</strong></td><td>The described thing cannot happen</td><td>Why, in one sentence; send the example to whoever tunes the rule</td></tr>
<tr><td><strong>Accept the risk</strong></td><td>Real, but not fixing now</td><td>Reason, approver, expiry date</td></tr>
<tr><td><strong>Duplicate</strong></td><td>Same root cause as another</td><td>Pointer to the main one</td></tr></tbody></table>
<p>Severity printed by the tool is a starting point, not the answer: it does not know your system. Ranking dependency findings with CVSS, EPSS and reachability is <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">lesson 4.3</a>.</p>
<p>Question 1 means check before you conclude. An example from operations on cuongthai.com, not from a security scanner: an error saying a model's stream ended without a final event was almost written down as "the model is broken". The real cause was load, because another measurement was running on top; measured again at a quiet moment, it worked. A verdict written without checking is how a register fills with wrong entries. The opposite case is just as real: the xz-utils backdoor (CVE-2024-3094) was reported on 29 March 2024 after Andres Freund looked into SSH logins using unusual CPU, a small signal that could easily have been waved away.</p>
<h3>Block only new findings: first, recognise an old one</h3>
<p><strong>Diff-aware</strong> means the gate looks at the <em>difference</em> a change makes. It is like checking only the room you just painted, not repainting the whole building before you may leave. The Google chapter above says the same: they generally focus on newly introduced warnings, and existing issues in working code are typically only worth raising if they are particularly important, such as security issues.</p>
<p>To say "this one is old" you must match findings between two scans. The obvious key is file + rule + line number. It breaks the moment someone adds a comment above. A better key is a <strong>fingerprint</strong>: a short hash (a digest computed from content) of tool, rule, file, the <em>text</em> of the line, and which occurrence it is.</p>
<pre><code class="language-javascript">// How do we recognise "the same old finding"? Try two ways. Run 01 first.
import { git, scanCommit } from './gate.mjs';

const repo = 'tmp/dso13-labflow';
const base = git(repo, 'merge-base', 'main', 'HEAD').toString().trim();
const before = scanCommit(repo, base);
const after = scanCommit(repo, 'HEAD');

for (const [name, key] of [
  ['tệp + luật + SỐ DÒNG', (f) =&gt; &#96;&#36;{f.file}|&#36;{f.rule}|&#36;{f.line}&#96;],
  ['vân tay theo NỘI DUNG dòng', (f) =&gt; f.fp],
]) {
  const old = new Set(before.map(key));
  const fresh = after.filter((f) =&gt; !old.has(key(f)));
  console.log(&#96;== so bằng &#36;{name}: &#36;{fresh.length} phát hiện bị coi là mới&#96;);
  for (const f of fresh) console.log(&#96;   &#36;{f.rule.padEnd(12)}&#36;{f.file}:&#36;{f.line}&#96;);
}
const a = before.find((f) =&gt; f.file === 'src/report.js');
const b = after.find((f) =&gt; f.file === 'src/report.js');
console.log(&#96;src/report.js: dòng &#36;{a.line} -&gt; &#36;{b.line}, vân tay &#36;{a.fp} -&gt; &#36;{b.fp}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/03-dau-van-tay.mjs</code></pre>
<div class="out">== so bằng tệp + luật + SỐ DÒNG: 3 phát hiện bị coi là mới
   SC2154      scripts/notify.sh:3
   exec-concat src/booking.js:2
   exec-concat src/report.js:4
== so bằng vân tay theo NỘI DUNG dòng: 2 phát hiện bị coi là mới
   SC2154      scripts/notify.sh:3
   exec-concat src/booking.js:2
src/report.js: dòng 2 -&gt; 4, vân tay 9b2e4e868c8d -&gt; 9b2e4e868c8d</div>
<p>Read it: by line number, three findings look new; one of them, <code>src/report.js</code>, is old code that merely moved from line 2 to line 4 because you added two comment lines. By content fingerprint it keeps the same identity (<code>9b2e4e868c8d</code>) and only two remain. Real platforms do the same kind of thing: GitHub documents that it uses <code>partialFingerprints</code> in SARIF (a standard JSON format for scan results) to tell whether two results are logically the same.</p>
<div class="callout warn"><p>Our fingerprint has limits. Rename the file or edit that line and the old finding counts as new (you will see it in the practice). And if the line text stays but the code around it makes it dangerous, say a constant becomes user input, it still counts as old.</p></div>
<h3>Try it 2: two ways to filter, and the one that misses</h3>
<p>There are two common ideas. <strong>Changed lines</strong>: keep only findings located on lines the diff added or edited. <strong>Set subtraction</strong>: scan the base commit and the new commit, then subtract fingerprints.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Scan the base commit</div><div class="lz-nsub">A = fingerprints that existed before your branch.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Scan your commit</div><div class="lz-nsub">B = fingerprints that exist now.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">B minus A</div><div class="lz-nsub">New: you introduced it. This is what may block.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">A minus B</div><div class="lz-nsub">Gone: you fixed it (or only moved it to a new name).</div></div></div></div>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/gate.mjs tmp/dso13-labflow main --lines; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG một phần (exec-concat không phải SAST thật) — shellcheck, actionlint là thật
cách lọc: dòng đã sửa · mốc: merge-base
gốc 43 · sau thay đổi 45 · mới 1 · đã sửa 0
  BLOCK error   exec-concat src/booking.js:2
GATE: RED
exit 1</div>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/gate.mjs tmp/dso13-labflow main; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG một phần (exec-concat không phải SAST thật) — shellcheck, actionlint là thật
cách lọc: trừ tập vân tay · mốc: merge-base
gốc 43 · sau thay đổi 45 · mới 2 · đã sửa 0
  BLOCK warning SC2154      scripts/notify.sh:3
  BLOCK error   exec-concat src/booking.js:2
GATE: RED
exit 1</div>
<p>Reading: "cách lọc" is the filter used, "mốc" the comparison point, then counts for base, after, new and fixed. The line filter found one new problem; subtraction found two. The one it missed is <code>SC2154</code> in <code>scripts/notify.sh</code>: your branch <em>deleted</em> the line that assigned <code>room</code>, so the warning appears on a later line you never touched. Deleting a check, a validation or an assignment is a very normal way to introduce a flaw.</p>
<p>The policy in this program: new <code>error</code> and <code>warning</code> findings block, new <code>info</code> and <code>style</code> only warn. That is a choice for this lesson, not a standard. GitHub documents that its code scanning annotates new alerts on lines changed in the pull request, and by default fails the check for severities <code>error</code>, <code>critical</code> or <code>high</code>. Know how your tool filters before you trust a green check.</p>
<h3>Try it 3: compare with the right commit</h3>
<p>Which commit is "before"? Not the tip of <code>main</code>. It is the <strong>merge-base</strong>: the last commit your branch and <code>main</code> have in common. Run the same gate against the tip:</p>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/gate.mjs tmp/dso13-labflow main --tip; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG một phần (exec-concat không phải SAST thật) — shellcheck, actionlint là thật
cách lọc: trừ tập vân tay · mốc: đầu nhánh main
gốc 42 · sau thay đổi 45 · mới 3 · đã sửa 0
  BLOCK warning SC2154      scripts/notify.sh:3
  BLOCK error   exec-concat src/booking.js:2
  BLOCK error   exec-concat src/export.js:2
GATE: RED
exit 1</div>
<p>Now you are accused of <code>src/export.js</code>, a file you never opened. Your teammate fixed it on <code>main</code> after you branched, so your branch still has the old line, and "tip minus yours" calls it new. One wrong accusation like this costs more trust than ten correct ones earn.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a diff gate that cannot find its base.</strong> In a shallow clone, or with a mistyped branch name, there is no merge-base. A gate that treats this as "nothing before" blocks everything; one that treats it as "nothing to scan" passes everything. <code>gate.mjs</code> does neither: it prints <code>ERROR</code> and exits 2. Fetch full history (<code>fetch-depth: 0</code>) and keep the failure closed.</p></div>
<p>Diff-aware does not replace the full scan. The PR gate protects against getting worse; a scheduled full scan on <code>main</code> still has to look at everything.</p>
<h3>Try it 4: the baseline of a real tool, and its surprises</h3>
<p>A <strong>baseline</strong> is a saved list of "findings we already know about"; later scans report only what is not on it. Think of the damage form you sign when renting a motorbike: scratches already listed are not charged to you, new ones are. gitleaks supports it with <code>--baseline-path</code> (a report file from an earlier run). This script tries it, then pokes it:</p>
<pre><code class="language-javascript">// REAL gitleaks baselines and five ways they surprise you. Every key is FAKE.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const dir = 'tmp/dso13-secrets';
const base = &#96;&#36;{process.cwd()}/tmp/dso13-baseline&#96;; // kept OUTSIDE the repo
for (const d of [dir, base]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...a) =&gt; execFileSync('git', ['-C', dir, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', ...a], { env });
const fake = () =&gt; 'gh' + 'p_' + crypto.randomBytes(48).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 36);
const write = (f, text) =&gt; fs.writeFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, text);
const commit = (msg, ...extra) =&gt; { git('add', '-A'); git('commit', '-qm', msg, ...extra); };

// real gitleaks; returns the finding count (7 = leaks, 0 = none; anything else = broken)
function leaks(mode, ...flags) {
  const r = spawnSync('gitleaks', [mode, ...flags, '--exit-code', '7', '--no-banner', '--log-level', 'error',
    '--report-format', 'json', '--report-path', '-', '.'], { cwd: dir, env, encoding: 'utf8' });
  if (![0, 7].includes(r.status)) throw new Error(&#96;gitleaks exit &#36;{r.status}&#96;);
  return JSON.parse(r.stdout).length;
}
const save = (mode, name, ...flags) =&gt; spawnSync('gitleaks', [mode, ...flags, '--no-banner', '--log-level', 'error',
  '--report-format', 'json', '--report-path', &#96;&#36;{base}/&#36;{name}&#96;, '.'], { cwd: dir, env });
const row = (label, n) =&gt; console.log(&#96;&#36;{label.padEnd(58)}&#36;{n} phát hiện&#96;);

git('init', '-q', '-b', 'main');
const oldKey = fake();
write('test-fixture.js', &#96;export const key = '&#36;{oldKey}';&#92;n&#96;);
commit('khoa cu nam trong lich su');
save('git', 'plain.json');
save('git', 'redacted.json', '--redact');
save('dir', 'dir.json', '--redact');

console.log('--- 1. baseline làm đúng việc của nó');
row('git, không baseline', leaks('git', '--redact'));
row('git, có baseline', leaks('git', '--redact', '--baseline-path', &#96;&#36;{base}/redacted.json&#96;));
write('new.js', &#96;export const key2 = '&#36;{fake()}';&#92;n&#96;);
commit('them mot khoa moi');
row('git, có baseline, sau khi thêm MỘT khoá mới', leaks('git', '--redact', '--baseline-path', &#96;&#36;{base}/redacted.json&#96;));
git('reset', '-q', '--hard', 'HEAD~1');

console.log('--- 2. tệp baseline chứa gì');
for (const name of ['plain.json', 'redacted.json']) {
  const text = fs.readFileSync(&#96;&#36;{base}/&#36;{name}&#96;, 'utf8');
  console.log(&#96;&#36;{name.padEnd(16)}có chứa nguyên văn khoá: &#36;{text.includes(oldKey) ? 'CÓ' : 'không'}&#96;);
}
console.log('--- 3. tạo baseline có --redact, quét lại thì quên --redact');
row('git, baseline đã che, lượt quét không che', leaks('git', '--baseline-path', &#96;&#36;{base}/redacted.json&#96;));

console.log('--- 4. chế độ dir so cả số dòng');
row('dir, có baseline, tệp chưa đổi', leaks('dir', '--redact', '--baseline-path', &#96;&#36;{base}/dir.json&#96;));
write('test-fixture.js', &#96;// chỉ thêm một dòng chú thích&#92;nexport const key = '&#36;{oldKey}';&#92;n&#96;);
row('dir, có baseline, thêm một dòng phía TRÊN khoá cũ', leaks('dir', '--redact', '--baseline-path', &#96;&#36;{base}/dir.json&#96;));
git('checkout', '-q', '--', 'test-fixture.js');

console.log('--- 5. lịch sử bị viết lại (amend, rebase, squash)');
git('commit', '--amend', '-qm', 'doi loi nhan commit');
row('git, có baseline cũ, sau git commit --amend', leaks('git', '--redact', '--baseline-path', &#96;&#36;{base}/redacted.json&#96;));

console.log('--- 6. một chú thích tắt được cảnh báo');
write('sneaky.js', &#96;export const key3 = '&#36;{fake()}'; // gitleaks:allow&#92;n&#96;);
commit('them cau hinh');
row('git, chỉ commit mới nhất', leaks('git', '--redact', '--log-opts=HEAD~1..HEAD'));
row('git, thêm --ignore-gitleaks-allow', leaks('git', '--redact', '--log-opts=HEAD~1..HEAD', '--ignore-gitleaks-allow'));</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/04-gitleaks-baseline.mjs</code></pre>
<div class="out">--- 1. baseline làm đúng việc của nó
git, không baseline                                       1 phát hiện
git, có baseline                                          0 phát hiện
git, có baseline, sau khi thêm MỘT khoá mới               1 phát hiện
--- 2. tệp baseline chứa gì
plain.json      có chứa nguyên văn khoá: CÓ
redacted.json   có chứa nguyên văn khoá: không
--- 3. tạo baseline có --redact, quét lại thì quên --redact
git, baseline đã che, lượt quét không che                 1 phát hiện
--- 4. chế độ dir so cả số dòng
dir, có baseline, tệp chưa đổi                            0 phát hiện
dir, có baseline, thêm một dòng phía TRÊN khoá cũ         1 phát hiện
--- 5. lịch sử bị viết lại (amend, rebase, squash)
git, có baseline cũ, sau git commit --amend               1 phát hiện
--- 6. một chú thích tắt được cảnh báo
git, chỉ commit mới nhất                                  0 phát hiện
git, thêm --ignore-gitleaks-allow                         1 phát hiện</div>
<p>“phát hiện” means findings. Section 1 is the promise: the old key is hidden, a new key still shows. Section 2: without <code>--redact</code> (mask the secret), the baseline file contains the key in plain text (“CÓ” = yes, “không” = no). Sections 3 to 5 are false "new" alarms. Section 6 is a silent miss.</p>
<table><thead><tr><th>Surprise</th><th>Why (from detect/baseline.go, v8.30.1)</th><th>What to do</th></tr></thead><tbody><tr><td>Masked baseline, unmasked scan</td><td>The secret text is only skipped in the comparison when <em>this run</em> uses redaction</td><td>Use <code>--redact</code> in both</td></tr>
<tr><td><code>dir</code> mode, a line inserted above</td><td>Line and column numbers are compared</td><td>Prefer <code>git</code> mode, or expect to refresh</td></tr>
<tr><td>After amend / rebase / squash</td><td>The commit ID, date and message are compared</td><td>Rebuild the baseline deliberately after rewriting history, and review it</td></tr>
<tr><td><code>gitleaks:allow</code> on a line</td><td>The comment tells gitleaks to ignore that line (README)</td><td>Watch for it in review; scan with <code>--ignore-gitleaks-allow</code> from time to time</td></tr></tbody></table>
<p>gitleaks also reads a <code>.gitleaksignore</code> file holding finding fingerprints in the form <code>commit:file:rule:line</code>; its README calls the feature experimental.</p>
<div class="callout danger"><p>A secret in a baseline is <em>still leaked</em>. A baseline only changes what the scanner shows. Revoke or rotate the key first (<a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>), and only then list the dead key so it stops shouting. Never commit an unredacted report.</p></div>
<h3>A debt register for old findings</h3>
<p>Old findings should not stop today's work, and should not vanish either. Write them into a file in the repo, each with a deadline. Then enforce three rules on the full scan of <code>main</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Rule 1</span><span class="lz-t">Nothing new</span><span class="lz-d">A finding not in the register is red.</span></div>
<div class="lz-step"><span class="lz-k">Rule 2</span><span class="lz-t">Debts expire</span><span class="lz-d">Past its date, it is red again.</span></div>
<div class="lz-step"><span class="lz-k">Rule 3</span><span class="lz-t">Ratchet</span><span class="lz-d">A fixed debt must be removed from the file, so it cannot come back unnoticed.</span></div></div>
<p>A <strong>ratchet</strong> is the toothed wheel that turns one way only, as in a plastic cable tie: you can tighten it, not loosen it.</p>
<pre><code class="language-javascript">// The old-debt register for FULL scans. Usage: node 06-no-cu.mjs &lt;init|check&gt; &lt;date&gt;
import fs from 'node:fs';
import { scanCommit, show } from './gate.mjs';

const [cmd, today] = process.argv.slice(2);
const repo = 'tmp/dso13-labflow';
const file = 'tmp/dso13-no-cu.json';
if (!['init', 'check'].includes(cmd) || !/^&#92;d{4}-&#92;d&#92;d-&#92;d&#92;d$/.test(today ?? '')) {
  console.log('cách dùng: node 06-no-cu.mjs &lt;init|check&gt; &lt;YYYY-MM-DD&gt;');
  process.exit(2);
}
const found = scanCommit(repo, 'main');
const addDays = (d, n) =&gt; new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);

if (cmd === 'init') {
  // Deadlines per level are numbers the TEAM picks, not a standard
  const days = { error: 30, warning: 90, info: 180, style: 180 };
  const entries = found.map((f) =&gt; ({ fp: f.fp, rule: f.rule, file: f.file, level: f.level, expires: addDays(today, days[f.level]) }));
  fs.writeFileSync(file, JSON.stringify(entries, null, 2) + '&#92;n');
  console.log(&#96;đã ghi &#36;{entries.length} món nợ vào &#36;{file}&#96;);
} else {
  const debt = JSON.parse(fs.readFileSync(file, 'utf8'));
  const known = new Map(debt.map((d) =&gt; [d.fp, d]));
  const now = new Set(found.map((f) =&gt; f.fp));
  const fresh = found.filter((f) =&gt; !known.has(f.fp));
  const expired = found.filter((f) =&gt; known.has(f.fp) &amp;&amp; known.get(f.fp).expires &lt; today);
  const paid = debt.filter((d) =&gt; !now.has(d.fp));
  console.log(&#96;ngày &#36;{today}: sổ &#36;{debt.length} · quét thấy &#36;{found.length} · mới &#36;{fresh.length} · quá hạn &#36;{expired.length} · đã trả &#36;{paid.length}&#96;);
  for (const f of fresh) console.log(&#96;  MỚI      &#36;{show(f)}&#96;);
  for (const f of expired) console.log(&#96;  QUÁ HẠN  &#36;{show(f)} (hạn &#36;{known.get(f.fp).expires})&#96;);
  for (const d of paid) console.log(&#96;  ĐÃ TRẢ   &#36;{d.rule} &#36;{d.file} -&gt; xoá dòng này khỏi sổ&#96;);
  // Ratchet: a paid debt still listed also turns it red, so the register only shrinks
  const red = fresh.length + expired.length + paid.length &gt; 0;
  console.log(red ? 'DEBT: RED' : 'DEBT: GREEN');
  process.exitCode = red ? 1 : 0;
}</code></pre>
<p>Create the register once, then check it the next day, then pretend it is mid-January:</p>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/06-no-cu.mjs init 2026-12-08
node chay/dso-1-3-canh-bao/06-no-cu.mjs check 2026-12-09
node chay/dso-1-3-canh-bao/06-no-cu.mjs check 2027-01-15</code></pre>
<div class="out">đã ghi 42 món nợ vào tmp/dso13-no-cu.json
ngày 2026-12-09: sổ 42 · quét thấy 42 · mới 0 · quá hạn 0 · đã trả 0
DEBT: GREEN
ngày 2027-01-15: sổ 42 · quét thấy 42 · mới 0 · quá hạn 2 · đã trả 0
  QUÁ HẠN  error   expression  .github/workflows/old.yml:7 (hạn 2027-01-07)
  QUÁ HẠN  error   exec-concat src/report.js:2 (hạn 2027-01-07)
DEBT: RED</div>
<p>The output: 42 debts recorded (that is <code>main</code>, which does not contain your branch). The next day nothing is new, so it is green. On 15 January two <code>error</code> debts are past the 30-day date the script chose, and the check turns red. “MỚI” = new, “QUÁ HẠN” = overdue, “ĐÃ TRẢ” = paid. The 40 info debts are still within their longer deadline.</p>
<p>Now the tempting shortcut: a gate is red, so somebody adds the new flaw to the register, or moves a deadline a year away. The register is just a file, so guard it by comparing the base version with the PR version:</p>
<pre><code class="language-javascript">// Guards the REGISTER: compare base vs PR; a new line or a later deadline needs an approver.
import fs from 'node:fs';

const [oldFile, newFile] = process.argv.slice(2);
const load = (f) =&gt; new Map(JSON.parse(fs.readFileSync(f, 'utf8')).map((d) =&gt; {
  // A missing or malformed date stops it: otherwise deleting "expires" slips past the guard
  if (typeof d.expires !== 'string' || !/^&#92;d{4}-&#92;d&#92;d-&#92;d&#92;d$/.test(d.expires)) throw new Error(&#96;hạn không hợp lệ: &#36;{d.rule} &#36;{d.file}&#96;);
  return [d.fp, d];
}));
const before = load(oldFile);
const after = load(newFile);
const added = [...after.values()].filter((d) =&gt; !before.has(d.fp));
const later = [...after.values()].filter((d) =&gt; before.has(d.fp) &amp;&amp; d.expires &gt; before.get(d.fp).expires);
console.log(&#96;sổ: &#36;{before.size} -&gt; &#36;{after.size} dòng · thêm &#36;{added.length} · lùi hạn &#36;{later.length}&#96;);
for (const d of added) console.log(&#96;  THÊM     &#36;{d.rule} &#36;{d.file}&#96;);
for (const d of later) console.log(&#96;  LÙI HẠN  &#36;{d.rule} &#36;{d.file}: &#36;{before.get(d.fp).expires} -&gt; &#36;{d.expires}&#96;);
process.exitCode = added.length || later.length ? 1 : 0;</code></pre>
<pre><code class="language-javascript">// Replays "make it green" by stuffing a new flaw into the register. Run 06 init first.
import fs from 'node:fs';
import { scanCommit } from './gate.mjs';

const debt = JSON.parse(fs.readFileSync('tmp/dso13-no-cu.json', 'utf8'));
const f = scanCommit('tmp/dso13-labflow', 'HEAD').find((x) =&gt; x.file === 'src/booking.js');
debt.push({ fp: f.fp, rule: f.rule, file: f.file, level: f.level, expires: '2027-12-31' });
debt[0].expires = '2027-12-31';
fs.writeFileSync('tmp/dso13-no-cu-pr.json', JSON.stringify(debt, null, 2) + '&#92;n');
console.log('đã tạo tmp/dso13-no-cu-pr.json (1 dòng thêm, 1 hạn bị lùi)');</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/06c-gian-lan.mjs
node chay/dso-1-3-canh-bao/06b-them-no.mjs tmp/dso13-no-cu.json tmp/dso13-no-cu-pr.json; echo "exit $?"</code></pre>
<div class="out">đã tạo tmp/dso13-no-cu-pr.json (1 dòng thêm, 1 hạn bị lùi)
sổ: 42 -&gt; 43 dòng · thêm 1 · lùi hạn 1
  THÊM     exec-concat src/booking.js
  LÙI HẠN  expression .github/workflows/old.yml: 2027-01-07 -&gt; 2027-12-31
exit 1</div>
<p>The guard lists one added line (“THÊM”) and one postponed deadline (“LÙI HẠN”), and returns a non-zero code. Adding to the register is not forbidden: it is a decision, and a decision needs a second person. Exceptions with approvers and expiry are developed in lesson <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a>.</p>
<p>The guard also stops with an error if an entry has no valid <code>expires</code> date. Without that check, deleting the field would pass the comparison, and the debt would never expire.</p>
<div class="callout warn"><p><strong>So far nothing protects your repository.</strong> <code>06-no-cu.mjs</code> and <code>06b-them-no.mjs</code> are <em>not wired into CI</em>: the <code>triage.yml</code> later in this lesson runs only <code>gate.mjs</code>. The demo register also sits in <code>tmp/</code>, outside any repository. A guard that only runs when someone remembers to type it guards nothing.</p></div>
<p><strong>CI</strong> is the automation that runs checks on every push or pull request. To wire the register into it:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Once</span><span class="lz-t">Commit the register</span><span class="lz-d">For example <code>debt/old-findings.json</code>, next to <code>tools/06-no-cu.mjs</code>, <code>tools/06b-them-no.mjs</code> and <code>tools/gate.mjs</code> on <code>main</code>.</span></div>
<div class="lz-step"><span class="lz-k">Every PR</span><span class="lz-t">Guard the register</span><span class="lz-d">Take the old register <em>and</em> <code>06b</code> from <code>BASE</code> (the base branch commit), compare with the register in the PR.</span></div>
<div class="lz-step"><span class="lz-k">On a schedule</span><span class="lz-t">Check the debt</span><span class="lz-d">Run <code>06</code> on <code>main</code>, for example every morning, with today's date.</span></div></div>
<p>Before copying, edit <code>06-no-cu.mjs</code>: it points at the temp repository through two fixed lines. <code>06b</code> needs no edit, because it receives both file paths as arguments. <code>06</code> imports <code>./gate.mjs</code>, so keep the two in the same folder.</p>
<pre><code class="language-javascript">// in tools/06-no-cu.mjs, replace the two lines
const repo = '.';
const file = 'debt/old-findings.json';</code></pre>
<pre><code class="language-bash"># step in the pull_request job (checkout with fetch-depth: 0, BASE as in triage.yml)
git show "&#36;{BASE}:debt/old-findings.json" &gt; "$RUNNER_TEMP/debt-base.json"
git show "&#36;{BASE}:tools/06b-them-no.mjs" &gt; "$RUNNER_TEMP/06b.mjs"
node "$RUNNER_TEMP/06b.mjs" "$RUNNER_TEMP/debt-base.json" debt/old-findings.json

# step in a separate scheduled job on main (needs shellcheck and actionlint)
node tools/06-no-cu.mjs check "$(date -u +%F)"</code></pre>
<p>These commands were tried with bash on a temporary repository on the authoring machine (an unchanged register passes, a postponed date exits 1), not on a GitHub runner. The register must already be on <code>main</code> before you turn the PR step on, or <code>git show</code> fails. A red guard is meant to call a second person: decide who may approve, for example by giving the register an owner in CODEOWNERS and requiring that review.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "regenerate the baseline" as the fix for a red build.</strong> One command swallows every new flaw along with the old ones, and the diff is a long JSON file nobody reads. Generate the baseline once, from the main branch; afterwards only remove lines by hand or by a script that can only remove.</p></div>
<h3>Every finding needs an owner</h3>
<p>"The team will fix it" means nobody will, like a dirty fridge in a shared house. The cheapest way to route findings is by path, and Git hosting already has a file for that: <strong>CODEOWNERS</strong> (who owns which files).</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4 — branch protection, CODEOWNERS and required checks</a>: CODEOWNERS asks the right people to review, and branch rules can require it. Here we reuse the same file for a different job: deciding whose inbox a finding lands in.</p></div>
<p>Four rules from GitHub's page that decide whether this works: the <em>last</em> matching pattern wins; a pull request uses the CODEOWNERS of its <em>base</em> branch; a line with invalid syntax is skipped; and users or teams need explicit write access to the repository.</p>
<pre><code class="language-text"># The LAST matching line wins. Team names are fake.
*                    @labflow-demo/leads
/src/                @labflow-demo/backend
/src/booking.js      @labflow-demo/booking
/.github/            @labflow-demo/devops
/scripts/            @labflow-demo/devops
/scripts/notify.sh   @labflow-demo/booking</code></pre>
<pre><code class="language-javascript">// SIMULATION (not real GitHub): assign owners from CODEOWNERS; the LAST matching line wins.
// Understands only three pattern forms: "*", "/folder/", "/path/to/file".
import fs from 'node:fs';
import { scanCommit } from './gate.mjs';

const file = process.argv[2] ?? 'chay/dso-1-3-canh-bao/CODEOWNERS';
const rules = fs.readFileSync(file, 'utf8').split('&#92;n')
  .map((l) =&gt; l.trim()).filter((l) =&gt; l &amp;&amp; !l.startsWith('#'))
  .map((l) =&gt; { const [pattern, ...owners] = l.split(/&#92;s+/); return { pattern, owners }; });
const matches = (pattern, path) =&gt; {
  if (pattern === '*') return true;
  if (!pattern.startsWith('/')) throw new Error(&#96;mô phỏng chưa hiểu mẫu &#36;{pattern}&#96;);
  return pattern.endsWith('/') ? path.startsWith(pattern.slice(1)) : path === pattern.slice(1);
};
const ownerOf = (path) =&gt; rules.filter((r) =&gt; matches(r.pattern, path)).at(-1)?.owners.join(' ') || 'KHÔNG AI';

const inbox = new Map();
for (const f of scanCommit('tmp/dso13-labflow', 'HEAD')) {
  const owner = ownerOf(f.file);
  if (!inbox.has(owner)) inbox.set(owner, []);
  inbox.get(owner).push(f);
}
console.log('MÔ PHỎNG (không phải GitHub thật) — thứ tự ưu tiên theo trang About code owners');
for (const [owner, items] of inbox) {
  const urgent = items.filter((f) =&gt; f.level !== 'info');
  console.log(&#96;&#36;{owner}: &#36;{items.length} phát hiện, &#36;{urgent.length} cần làm trước&#96;);
  for (const f of urgent) console.log(&#96;    &#36;{f.rule.padEnd(12)}&#36;{f.file}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/07-chu-so-huu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub thật) — thứ tự ưu tiên theo trang About code owners
@labflow-demo/devops: 41 phát hiện, 1 cần làm trước
    expression  .github/workflows/old.yml
@labflow-demo/booking: 2 phát hiện, 2 cần làm trước
    SC2154      scripts/notify.sh
    exec-concat src/booking.js
@labflow-demo/backend: 2 phát hiện, 2 cần làm trước
    exec-concat src/export.js
    exec-concat src/report.js</div>
<p>The simulation prints, per owner, how many findings they hold and how many to do first (everything above <code>info</code>). The devops team gets 41, but 40 are the same quoting habit and only one is urgent. The booking team gets exactly the two flaws on your branch. It follows the "last match wins" rule only; real GitHub supports far more pattern forms.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Found in your diff</div><div class="lz-nsub">Owner = the author of the change, fixed before merge.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Old, in a file with an owner</div><div class="lz-nsub">Owner = the team in CODEOWNERS, with the register deadline.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">No owner matches</div><div class="lz-nsub">Goes to a named fallback (the <code>*</code> line), who assigns it.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Owner has left</div><div class="lz-nsub">An orphan: review the file when people move.</div></div></div></div>
<h3>Trust: measure each rule, then demote the loud ones</h3>
<p>Developers do not trust "the scanner". They trust or distrust <em>rules</em>, one by one. So record what people did with each finding, and compute per rule. The data below is <strong>invented</strong> to show the calculation.</p>
<pre><code class="language-json">[
  { "rule": "exec-concat", "action": "fixed", "count": 7 },
  { "rule": "exec-concat", "action": "false-positive", "count": 1 },
  { "rule": "SC2086", "action": "fixed", "count": 3 },
  { "rule": "SC2086", "action": "ignored", "count": 22 },
  { "rule": "generic-todo", "action": "ignored", "count": 4 },
  { "rule": "SC2154", "action": "fixed", "count": 2 }
]</code></pre>
<pre><code class="language-javascript">// FAKE DATA in triage-log.json. Computes the "effective false positive" rate per rule.
import fs from 'node:fs';

const log = JSON.parse(fs.readFileSync('chay/dso-1-3-canh-bao/triage-log.json', 'utf8'));
const MIN_SAMPLE = 5;   // fewer samples: no conclusion yet (team choice)
const LIMIT = 0.1;      // the 10% bar is borrowed from what Google states for its own checks
const rules = new Map();
for (const { rule, action, count } of log) {
  const r = rules.get(rule) ?? { total: 0, noAction: 0 };
  r.total += count;
  if (action !== 'fixed') r.noAction += count; // someone looked and did nothing
  rules.set(rule, r);
}
console.log('DỮ LIỆU GIẢ — luật          đã xem  không làm gì  tỉ lệ   đề nghị');
for (const [name, r] of rules) {
  const rate = r.noAction / r.total;
  const advice = r.total &lt; MIN_SAMPLE ? 'chưa đủ mẫu' : rate &lt; LIMIT ? 'đủ tin để chặn' : rate &lt; 0.5 ? 'giữ warn, chỉnh luật' : 'tắt hoặc viết lại';
  console.log(&#96;&#36;{' '.repeat(16)}&#36;{name.padEnd(14)}&#36;{String(r.total).padStart(4)}&#36;{String(r.noAction).padStart(10)}&#36;{&#96;&#36;{Math.round(rate * 100)}%&#96;.padStart(12)}   &#36;{advice}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/08-do-niem-tin.mjs</code></pre>
<div class="out">DỮ LIỆU GIẢ — luật          đã xem  không làm gì  tỉ lệ   đề nghị
                exec-concat      8         1         13%   giữ warn, chỉnh luật
                SC2086          25        22         88%   tắt hoặc viết lại
                generic-todo     4         4        100%   chưa đủ mẫu
                SC2154           2         0          0%   chưa đủ mẫu</div>
<p>Columns: rule, number viewed, number with no action, the rate, the suggestion. <code>exec-concat</code> is at 13%, just over the bar: keep it as warn and sharpen the rule. SC2086 is ignored 88% of the time. The other two have too few samples (“chưa đủ mẫu”): 4 out of 4 looks terrible and proves almost nothing. The thresholds are this script's choices; only the 10% figure is borrowed from the Google chapter.</p>
<p>Notice the mismatch with the demos: every run of <code>gate.mjs</code> in this lesson <em>blocks</em> on <code>exec-concat</code>, because its level is <code>error</code>. Going by these invented numbers, the team would have to demote <code>exec-concat</code> to report-only. <code>gate.mjs</code> does not read the measurement: it blocks by level alone, <code>error</code> and <code>warning</code>, so somebody has to change the rule's level or the gate by hand.</p>
<p>A rule that is wrong for one line can be silenced there, with a reason next to it: <code># shellcheck disable=SC2086</code> for shellcheck, <code>gitleaks:allow</code> for gitleaks; Semgrep honours a <code>nosem</code> comment by default. Keeping such comments from rotting is <a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">lesson 3.5</a>.</p>
<div class="callout ok"><p>The same disease exists in operations: monitoring alerts that fire too often get muted. Further reading: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-5-canh-bao">alerting from logs</a>.</p></div>
<h3>Think like an attacker: hide inside the triage system</h3>
<p>Everything that silences a warning for a good reason can silence it for a bad one. This is about protecting your own repository.</p>
<table><thead><tr><th>Move</th><th>What it looks like</th><th>Defence</th></tr></thead><tbody><tr><td>Suppress the line</td><td>A key with <code>gitleaks:allow</code> after it (section 6 above)</td><td>Review flags every new suppression comment</td></tr>
<tr><td>Feed the register</td><td>New flaw listed as "old"</td><td>The 06b guard plus a required approver. Not active until you wire it into CI (see the debt register section)</td></tr>
<tr><td>Hide the file from the scanner</td><td><code>.gitattributes</code> gains <code>src/a.js export-ignore</code>, or a file becomes a symlink or submodule</td><td>Read the commit with <code>ls-tree</code> and <code>cat-file</code>, not <code>git archive</code>; stop on symlinks and submodules in scanned folders</td></tr>
<tr><td>Edit the guard</td><td>The PR changes <code>gate.mjs</code> to always print green</td><td>Run the base branch copy (next section)</td></tr>
<tr><td>Reassign ownership</td><td>CODEOWNERS routes the folder to the attacker</td><td>Own CODEOWNERS itself; GitHub reads the base version</td></tr>
<tr><td>Drown the reviewer</td><td>A huge change where one dangerous line hides</td><td>Small pull requests; new findings listed on their own</td></tr></tbody></table>
<h3>Put the diff gate into GitHub Actions</h3>
<p>A <strong>workflow</strong> is the YAML file telling GitHub what to run, and a <strong>runner</strong> is the machine that runs it. This one assumes you saved <code>gate.mjs</code> as <code>tools/gate.mjs</code> on <code>main</code>. For secrets in the new commits, keep the <code>secrets-pr</code> job from lesson <a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">1.2</a>; it is already diff-aware.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — quality gates</a>: a red check blocks nothing until a branch rule requires that job name. Here we only change <em>what makes the job red</em>.</p></div>
<pre><code class="language-yaml">name: new-findings-gate
on:
  pull_request:

permissions:
  contents: read

jobs:
  new-findings:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - name: Install actionlint, checksum pinned in this file
        env:
          VERSION: '1.7.12'
          SHA256: '8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8'
        run: |
          file="actionlint_&#36;{VERSION}_linux_amd64.tar.gz"
          curl -sSfLO "https://github.com/rhysd/actionlint/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          mkdir -p "$RUNNER_TEMP/bin"
          tar -xzf "$file" -C "$RUNNER_TEMP/bin" actionlint
          echo "$RUNNER_TEMP/bin" &gt;&gt; "$GITHUB_PATH"
      # Fail at once if the runner has no shellcheck
      - run: shellcheck --version
      # Run the BASE BRANCH copy of gate.mjs, so a PR cannot edit its own guard
      - name: Block only new findings
        env:
          BASE: &#36;{{ github.event.pull_request.base.sha }}
        run: |
          git show "&#36;{BASE}:tools/gate.mjs" &gt; "$RUNNER_TEMP/gate.mjs"
          node "$RUNNER_TEMP/gate.mjs" . "$BASE"</code></pre>
<p><code>09-kiem-workflow.mjs</code> parses it, lints it with actionlint, then runs its last step with bash against a hostile pull request that rewrote the gate, and then against two attempts to hide the flawed file:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
import { spawnSync } from 'node:child_process';
const file = 'chay/dso-1-3-canh-bao/triage.yml';
console.log(&#96;khoá cấp cao: &#36;{Object.keys(yaml.load(fs.readFileSync(file, 'utf8'))).join(', ')}&#96;);
console.log(&#96;actionlint exit &#36;{spawnSync('actionlint', [file], { stdio: 'inherit' }).status}&#96;);
// Run the exact last step with bash, on a fake repo that has tools/gate.mjs on the base branch
const step = yaml.load(fs.readFileSync(file, 'utf8')).jobs['new-findings'].steps.at(-1).run;
const repo = 'tmp/dso13-ci';
fs.rmSync(repo, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{repo}/tools&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{repo}/src&#96;);
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', RUNNER_TEMP: &#96;&#36;{process.cwd()}/tmp/dso13-runner&#96; };
fs.mkdirSync(env.RUNNER_TEMP, { recursive: true });
const git = (...a) =&gt; spawnSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', ...a], { env, encoding: 'utf8' }).stdout.trim();
fs.copyFileSync('chay/dso-1-3-canh-bao/gate.mjs', &#96;&#36;{repo}/tools/gate.mjs&#96;);
git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-qm', 'goc');
const BASE = git('rev-parse', 'HEAD');
// A bad PR: rewrites gate.mjs to always be green, and adds a flaw
fs.writeFileSync(&#96;&#36;{repo}/tools/gate.mjs&#96;, "console.log('GATE: GREEN');&#92;n");
fs.writeFileSync(&#96;&#36;{repo}/src/a.js&#96;, "export const f = (x) =&gt; exec('ls ' + x);&#92;n");
git('add', '-A'); git('commit', '-qm', 'pr');
for (const [label, script] of [['chạy gate.mjs của PR', 'node tools/gate.mjs . "$BASE"'], ['chạy gate.mjs của nhánh gốc', step]]) {
  const r = spawnSync('bash', ['-e', '-c', script], { cwd: repo, env: { ...env, BASE }, encoding: 'utf8' });
  console.log(&#96;== &#36;{label}: exit &#36;{r.status}&#96;);
  console.log(r.stdout.trim().split('&#92;n').filter((l) =&gt; /GATE|BLOCK/.test(l)).map((l) =&gt; &#96;   &#36;{l.trim()}&#96;).join('&#92;n'));
}
// Two ways to hide a file from the scanner, both run with the base branch gate.mjs
const hide = (label) =&gt; {
  git('add', '-A'); git('commit', '-qm', label);
  const r = spawnSync('bash', ['-e', '-c', step], { cwd: repo, env: { ...env, BASE }, encoding: 'utf8' });
  console.log(&#96;== &#36;{label}: exit &#36;{r.status}&#96;);
  console.log(r.stdout.trim().split('&#92;n').filter((l) =&gt; /GATE|BLOCK|ERROR/.test(l)).map((l) =&gt; &#96;   &#36;{l.trim()}&#96;).join('&#92;n'));
};
fs.writeFileSync(&#96;&#36;{repo}/.gitattributes&#96;, 'src/a.js export-ignore&#92;n');
hide('PR thêm export-ignore cho src/a.js');
fs.mkdirSync(&#96;&#36;{repo}/lib&#96;);
fs.renameSync(&#96;&#36;{repo}/src/a.js&#96;, &#96;&#36;{repo}/lib/a.txt&#96;);
fs.symlinkSync('../lib/a.txt', &#96;&#36;{repo}/src/a.js&#96;);
hide('PR đổi src/a.js thành liên kết tượng trưng');</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/09-kiem-workflow.mjs</code></pre>
<div class="out">khoá cấp cao: name, on, permissions, jobs
actionlint exit 0
== chạy gate.mjs của PR: exit 0
   GATE: GREEN
== chạy gate.mjs của nhánh gốc: exit 1
   BLOCK error   exec-concat src/a.js:1
   GATE: RED
== PR thêm export-ignore cho src/a.js: exit 1
   BLOCK error   exec-concat src/a.js:1
   GATE: RED
== PR đổi src/a.js thành liên kết tượng trưng: exit 2
   ERROR không quét được src/a.js (mode 120000)</div>
<p>Running the PR's own <code>gate.mjs</code> gives exit 0 and a green line. Running the base copy gives exit 1 and blocks the new flaw. This protects the <em>script</em> only. In a <code>pull_request</code> run the <em>workflow file</em> itself can also be changed by the PR, so it still needs required review by an owner.</p>
<p>The last two results: with <code>export-ignore</code> added, the flaw is still blocked (exit 1), because the gate no longer asks <code>git archive</code>. With <code>src/a.js</code> turned into a symlink, the gate prints <code>ERROR</code> and exits 2, which also fails the job. Remember that this workflow does not run the register scripts <code>06</code> and <code>06b</code>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub runner) — on your machine you should see:</strong> after pushing the workflow and <code>tools/gate.mjs</code> to <code>main</code> of your own repository, a PR adding <code>exec('ls ' + x)</code> under <code>src/</code> makes the job red and the log lists only that finding; a PR touching only the README is green although old findings exist. Done when: you have seen both. To actually block the merge, require this check in a ruleset.</p></div>
<p>With a real SAST you do not write the filtering yourself. Semgrep has it built in:</p>
<pre><code class="language-bash">semgrep scan --config p/nodejs --error --baseline-commit "$(git merge-base origin/main HEAD)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Semgrep) — on your machine you should see:</strong> only findings absent from the baseline commit. Its CLI reference says the run aborts outside a git directory, with unstaged changes, or if the baseline commit does not exist. Done when: an old planted flaw is not listed and a new one is, with a non-zero exit code.</p></div>
<h3>How companies do this</h3>
<ul><li>A small set of trusted rules blocks; everything else is reported. A rule is promoted to blocking after the team has seen what it gets wrong.</li>
<li>A <strong>security champion</strong> (a developer who is the team's security contact, <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">lesson 1.4</a>) runs a short, regular triage of new findings and tunes noisy rules.</li>
<li>Deadlines depend on severity (often called an <strong>SLA</strong>, a promised time limit); exceptions have an approver and an expiry (<a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">lesson 10.1</a>). Collecting findings from many tools in one place is <a href="/courses/devsecops/learn?lessonSlug=dso-10-2-defectdojo">lesson 10.2</a>.</li>
<li>In outsourcing, a client may require a security report or a checklist. A register with owners, reasons and dates is something you can show; "we looked at it" is not. This is a general expectation, not a description of any company's internal process.</li></ul>
<p>Your first week as a DevOps intern: you may be asked to "clean up the scanner". Do not start by fixing line by line, and do not turn rules off. Group by rule, separate secrets and injections, find out who owns each folder, and bring your mentor a table plus a proposal.</p>
<h3>cuongthai.com today, and when a short list is enough</h3>
<div class="note-ct"><p>cuongthai.com runs on one VPS with Docker Compose, deployed by a script (a VPS is a rented virtual server), and its GitHub Actions run lint and type checks. With one maintainer, ownership is not a question: every finding is yours. A register with approvers would be you approving yourself. What is worth doing the day a new scanner is switched on: block only new findings from the first run, put old ones in a short list with dates, and handle secrets immediately instead of listing them. The full machinery starts to pay off when a second person pushes code, when a client asks for evidence, or when the old list is too long to hold in your head.</p></div>
<h3>What interviewers ask</h3>
<div class="callout ok"><p><strong>Intern/fresher — What is a false positive, and why care?</strong></p><p><em>Sample answer:</em> The tool reports a flaw that is not there. Too many of them and people stop reading, so real flaws pass with the noise.</p><p><em>Follow-up:</em> Which is worse, a false positive or a false negative? A false negative lets a flaw through silently; a flood of false positives ends up doing the same, because the tool gets ignored or removed.</p><p><em>Common mistake:</em> Saying "just turn the rule off" without checking what it also catches.</p></div>
<div class="callout ok"><p><strong>Intern/fresher — You enable a scanner on an old project and get 500 findings. Now what?</strong></p><p><em>Sample answer:</em> Handle leaked secrets at once. Block only new findings from today. Group the rest by rule and owner, record them with deadlines, fix the worst first.</p><p><em>Follow-up:</em> Why not fix all 500 first? It stops feature work for a long time, and new ones keep arriving while you do.</p><p><em>Common mistake:</em> "Add them all to an ignore file": the debt disappears from view, with no date and no owner.</p></div>
<div class="callout ok"><p><strong>1–2 years — How does a diff-aware gate work, and where does it fail?</strong></p><p><em>Sample answer:</em> Scan the merge-base and the new commit, match findings by a fingerprint that survives line moves, block the difference. It fails with renames or edited lines (old looks new), missing history, and old lines made dangerous by new code around them.</p><p><em>Follow-up:</em> Why not just filter by changed lines? Deleting code elsewhere can create a finding on an untouched line; the line filter drops it.</p><p><em>Common mistake:</em> Comparing with the tip of main, which blames authors for other people's fixes.</p></div>
<div class="callout ok"><p><strong>3+ years — Developers want the security gate removed. What do you do?</strong></p><p><em>Sample answer:</em> Ask for concrete cases, then measure per rule: how often findings lead to action, and how long people wait. Demote or fix noisy rules, keep the few trusted blockers, give a quick and recorded way to dispute a finding, and report the trend.</p><p><em>Follow-up:</em> Why not keep everything blocking for safety? A gate people bypass protects nothing, and the bypass habit spreads to the good rules.</p><p><em>Common mistake:</em> Defending the tool instead of looking at the data.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<p>Type every command below while standing in <code>dso13</code>. You never need <code>cd</code>: <code>git -C &lt;folder&gt;</code> runs Git inside that folder for you.</p>
<div class="callout ok"><ol><li>Build the repository and run the gate. You must see 2 new findings.<pre><code class="language-bash">node chay/dso-1-3-canh-bao/01-tao-kho.mjs
node chay/dso-1-3-canh-bao/gate.mjs tmp/dso13-labflow main</code></pre></li>
<li>In <code>tmp/dso13-labflow/src/booking.js</code> import <code>execFile</code> and call <code>execFile('notify-send', [user])</code>; put the line <code>room="lab-a"</code> back into <code>tmp/dso13-labflow/scripts/notify.sh</code>, right after <code>set -eu</code>. Then commit and run the gate again (expected: block A).<pre><code class="language-bash">git -C tmp/dso13-labflow commit -am "fix"
node chay/dso-1-3-canh-bao/gate.mjs tmp/dso13-labflow main</code></pre></li>
<li>Rename an old script and commit. Predict the result before running the gate. Why does an old problem look new (block B)?<pre><code class="language-bash">git -C tmp/dso13-labflow mv scripts/backup-07.sh scripts/archive-07.sh
git -C tmp/dso13-labflow commit -m "rename"
node chay/dso-1-3-canh-bao/gate.mjs tmp/dso13-labflow main</code></pre></li>
<li>Rebuild the repository, create the register, then switch the temp repository to <code>main</code>:<pre><code class="language-bash">node chay/dso-1-3-canh-bao/01-tao-kho.mjs
node chay/dso-1-3-canh-bao/06-no-cu.mjs init 2026-12-08
git -C tmp/dso13-labflow switch main</code></pre>Change the last line of <code>tmp/dso13-labflow/scripts/backup-01.sh</code> to <code>cp -r "$1" "$dest"</code>, then commit and check the register (block C):<pre><code class="language-bash">git -C tmp/dso13-labflow commit -am "pay one debt"
node chay/dso-1-3-canh-bao/06-no-cu.mjs check 2026-12-09</code></pre></li>
<li>For your own project, write down three things: which rules block, where the old list lives and its first deadline, and who owns each top-level folder. Keep it for the <a href="/courses/devsecops/learn?lessonSlug=dso-1-5-lab">chapter 1 lab</a>.</li></ol><p><strong>Done when:</strong> your counts match the three blocks below (for A and B the program also prints two header lines first) and you can say why C is red although you fixed something.</p></div>
<div class="out">== A. sửa hai lỗi mới
gốc 43 · sau thay đổi 43 · mới 0 · đã sửa 0
GATE: GREEN
== B. đổi tên một script cũ
gốc 43 · sau thay đổi 43 · mới 1 · đã sửa 1
  WARN  info    SC2086      scripts/archive-07.sh:5
GATE: GREEN
== C. trả một món nợ trên main
ngày 2026-12-09: sổ 42 · quét thấy 41 · mới 0 · quá hạn 0 · đã trả 1
  ĐÃ TRẢ   SC2086 scripts/backup-01.sh -&gt; xoá dòng này khỏi sổ
DEBT: RED</div>
<p>About C: red because the paid debt is still listed. Delete that entry and it turns green, and the same problem can never return unnoticed.</p>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Triage</span><span class="v">Deciding what each finding is and what happens to it.</span></div>
<div class="kv"><span class="k">False positive</span><span class="v">A report of a flaw that is not there.</span></div>
<div class="kv"><span class="k">Effective false positive</span><span class="v">A report nobody acted on (Google's definition).</span></div>
<div class="kv"><span class="k">Diff-aware</span><span class="v">Judging only what a change introduced.</span></div>
<div class="kv"><span class="k">Fingerprint</span><span class="v">A stable identity for one finding across scans.</span></div>
<div class="kv"><span class="k">Baseline</span><span class="v">The saved list of already known findings.</span></div>
<div class="kv"><span class="k">Ratchet</span><span class="v">A rule that lets the debt list only shrink.</span></div>
<div class="kv"><span class="k">CODEOWNERS</span><span class="v">A file mapping paths to the people responsible.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>A flood of findings is not more security: group by root cause, and give each a verdict.</li>
<li>Block what the change introduced: scan merge-base and new commit, subtract fingerprints.</li>
<li>Changed-line filtering misses findings on untouched lines; comparing with the tip blames the wrong person.</li>
<li>Old debt goes into a register with deadlines that may only shrink; leaked secrets are rotated, not listed away.</li>
<li>Every finding has a named owner, and the files that silence warnings are themselves reviewed.</li>
<li>Measure per rule; fix or demote the rules nobody acts on.</li></ul>
<a class="link-card" href="https://abseil.io/resources/swe-book/html/ch20.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Software Engineering at Google — Static Analysis</span><span class="lc-sub">Effective false positives, developer trust and showing results in code review.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Baseline, .gitleaksignore and the gitleaks:allow comment.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/code-scanning/managing-code-scanning-alerts/triaging-code-scanning-alerts-in-pull-requests" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">GitHub — Triaging code scanning alerts in pull requests</span><span class="lc-sub">Which alerts appear on a pull request and when the check fails.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/code-scanning/integrating-with-code-scanning/sarif-support-for-code-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">GitHub — SARIF support for code scanning</span><span class="lc-sub">How fingerprints keep the same alert from appearing twice.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👤</span>
  <span class="lc-body"><span class="lc-title">GitHub — About code owners</span><span class="lc-sub">Syntax, precedence and which branch is read.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/cli-reference" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Semgrep — CLI reference</span><span class="lc-sub">The exact behaviour of --baseline-commit.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">📨</span>
  <span class="lc-body"><span class="lc-title">oss-security — the xz backdoor report</span><span class="lc-sub">The original message: how a small anomaly was followed to the end.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · Bài toán cảnh báo</span>
<h2>Máy quét chỉ có ích khi vẫn còn người chịu đọc nó</h2>
<p class="lead">Bật một máy quét chỉ mất một dòng. Sống chung với những gì nó nói mới khó. Học xong bạn phân loại được cảnh báo, chỉ chặn thứ mà thay đổi này đem vào, giữ nợ cũ trong một cuốn sổ chỉ được ngắn đi, và gán cho mỗi cảnh báo một người nhận.</p>
<h3>Một nghìn cảnh báo thì không ai đọc</h3>
<p>Hãy tưởng tượng chuông báo cháy trong phòng trọ cứ nướng bánh mì là kêu. Ngày đầu bạn chạy. Tuần thứ hai bạn tháo pin. Chuông không hỏng: nó <em>quá nhiều lần không đáng để bạn phản ứng</em>. Máy quét bảo mật cũng chết đúng kiểu đó.</p>
<p><strong>Finding</strong> (phát hiện, cảnh báo) là một điều máy quét báo ra: một luật, một tệp, một dòng. <strong>Noise</strong> (nhiễu) là phần cảnh báo không dẫn tới hành động nào. Có bốn trường hợp:</p>
<table><thead><tr><th></th><th>Thật sự có lỗi</th><th>Không có lỗi</th></tr></thead><tbody><tr><td>Máy báo</td><td><strong>True positive</strong> (báo đúng)</td><td><strong>False positive</strong> (báo giả)</td></tr>
<tr><td>Máy im</td><td><strong>False negative</strong> (bỏ sót)</td><td><strong>True negative</strong> (im đúng)</td></tr></tbody></table>
<p>Còn loại thứ năm cũng hại không kém: báo đúng về kỹ thuật mà chẳng ai làm gì. Google gọi là <strong>effective false positive</strong> (báo giả hữu hiệu): trong chương về phân tích tĩnh của sách <em>Software Engineering at Google</em> (tác giả chương: Caitlin Sadowski), một cảnh báo bị tính như vậy nếu lập trình viên xem xong mà không có hành động tích cực nào. Cùng chương đó nêu, trong các tiêu chí cho một phép kiểm mới, tỉ lệ này phải dưới 10%, và viết rằng niềm tin của người dùng cực kỳ quan trọng với loại công cụ này.</p>
<p>Một phép tính ước lượng để bạn tự tính lại. <strong>Giả định</strong> có 1.000 cảnh báo và mỗi cái mất 5 phút để đọc và phán xét. Vậy là 5.000 phút, khoảng 83 giờ, hơn hai tuần làm việc của một người, trước khi sửa được dòng nào. Thay hai con số bằng số của bạn.</p>
<p>Nên mục tiêu không phải “mai không còn cảnh báo nào”. Mục tiêu là một cái phễu, mỗi bước chuyển đi ít hơn thứ nó nhận vào:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mọi thứ được báo</span><span class="lz-d">Đầu ra thô của mọi máy quét.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tách thứ mới</span><span class="lz-d">Thay đổi này đem vào gì, cái gì đã có sẵn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phân loại</span><span class="lz-d">Con người quyết mỗi cái là gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Người nhận và hạn</span><span class="lz-d">Cái thật biến thành việc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đo</span><span class="lz-d">Luật nào toàn bị bỏ qua thì sửa hoặc tắt.</span></div></div>
<h3>Dựng bàn thực hành</h3>
<p>Bạn cần Node 22.18 trở lên, Git, gitleaks, shellcheck và actionlint (cách cài ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab</a>). Máy Windows thì chạy tất cả trong WSL.</p>
<pre><code class="language-bash">mkdir -p dso13/chay/dso-1-3-canh-bao dso13/tmp
cd dso13
npm init -y
npm install js-yaml@4</code></pre>
<p>Lưu mọi tệp dưới đây vào <code>chay/dso-1-3-canh-bao/</code> đúng tên, và luôn chạy lệnh khi đứng ở <code>dso13</code>. Mọi output trong bài lấy từ máy soạn (macOS arm64, Node 26.8.1, gitleaks 8.30.1, shellcheck 0.11.0, actionlint 1.7.12).</p>
<p><code>01-tao-kho.mjs</code> dựng một LabFlow (dự án đặt phòng lab xuyên suốt khoá) tí hon trông như code đã lâu năm. <code>main</code> mang nợ. Nhánh <code>feat/booking</code> của bạn sửa ba tệp. Trong lúc đó đồng đội sửa một lỗi cũ trên <code>main</code>.</p>
<pre><code class="language-javascript">// Dựng kho LabFlow giả: main mang nợ cũ, nhánh feat/booking thêm thay đổi mới.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const dir = 'tmp/dso13-labflow';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { env }).toString().trim();
const write = (file, lines) =&gt; {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), lines.join('&#92;n') + '&#92;n');
};
const read = (file) =&gt; fs.readFileSync(path.join(dir, file), 'utf8').trimEnd().split('&#92;n');
const commit = (msg) =&gt; {
  git('add', '-A');
  git('-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', 'commit', '-qm', msg);
};

git('init', '-q', '-b', 'main');
// NỢ CŨ: 40 script sao lưu chép-dán, đều quên đặt biến trong ngoặc kép
for (let i = 1; i &lt;= 40; i++) {
  const n = String(i).padStart(2, '0');
  write(&#96;scripts/backup-&#36;{n}.sh&#96;, ['#!/usr/bin/env bash', 'set -eu', &#96;dest=/tmp/room-&#36;{n}&#96;, 'mkdir -p $dest', 'cp -r $1 $dest']);
}
write('scripts/notify.sh', ['#!/usr/bin/env bash', 'set -eu', 'room="lab-a"', 'echo "booked: $room"']);
write('src/report.js', ["import { exec } from 'node:child_process';", "export const report = (room) =&gt; exec('ls reports/' + room);"]);
write('src/export.js', ["import { exec } from 'node:child_process';", "export const dump = (db) =&gt; exec('pg_dump ' + db);"]);
write('.github/workflows/old.yml', ['name: old', 'on: issues', 'jobs:', '  hello:', '    runs-on: ubuntu-24.04', '    steps:',
  '      - run: echo "&#36;{{ github.event.issue.title }}"']);
commit('labflow: code cu');

// NHÁNH TÍNH NĂNG
git('switch', '-q', '-c', 'feat/booking');
write('src/report.js', ['// Báo cáo theo phòng', '// (chỉ thêm chú thích ở đầu tệp)', ...read('src/report.js')]);
write('scripts/notify.sh', read('scripts/notify.sh').filter((l) =&gt; !l.startsWith('room=')));
write('src/booking.js', ["import { exec } from 'node:child_process';", "export const book = (user) =&gt; exec('notify-send ' + user);"]);
commit('them dat phong');

// TRONG LÚC ĐÓ, main đi tiếp: đồng đội sửa một món nợ cũ
git('switch', '-q', 'main');
write('src/export.js', ["import { execFile } from 'node:child_process';", "export const dump = (db) =&gt; execFile('pg_dump', [db]);"]);
commit('sua export dung execFile');
git('switch', '-q', 'feat/booking');
console.log(&#96;đã tạo &#36;{dir}: đang ở &#36;{git('branch', '--show-current')}&#96;);
console.log(git('diff', '--stat', 'main...HEAD'));</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/01-tao-kho.mjs</code></pre>
<div class="out">đã tạo tmp/dso13-labflow: đang ở feat/booking
scripts/notify.sh | 1 -
 src/booking.js    | 2 ++
 src/report.js     | 2 ++
 3 files changed, 4 insertions(+), 1 deletion(-)</div>
<p>Tiếp theo là <code>gate.mjs</code>, chứa phần quét và cái cổng. Chưa cần hiểu hết ngay; các mục sau sẽ mổ từng phần: <code>scan</code> (quét), dấu vân tay, và hai cách lọc.</p>
<pre><code class="language-javascript">// Cổng "chỉ chặn lỗi mới". Một tệp, không cần npm install.
// shellcheck và actionlint là THẬT; luật "exec-concat" là MÔ PHỎNG SAST (một regex).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const git = (repo, ...a) =&gt; execFileSync('git', ['-C', repo, ...a], { maxBuffer: 1 &lt;&lt; 26 });

// Những thư mục mà máy quét nhìn vào
const ROOTS = ['scripts', 'src', '.github/workflows'];

// Chép tệp của MỘT commit ra thư mục tạm (không đụng cây làm việc).
// KHÔNG dùng git archive: nó nghe theo .gitattributes (export-ignore) do chính commit đó mang tới.
export function exportCommit(repo, rev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  const tree = git(repo, 'ls-tree', '-r', '-z', '--full-tree', rev).toString();
  for (const entry of tree.split('&#92;0').filter(Boolean)) {
    const tab = entry.indexOf('&#92;t');
    const [mode, , oid] = entry.slice(0, tab).split(' ');
    const file = entry.slice(tab + 1);
    // Bỏ qua thứ ngoài vùng quét; giữ cả trường hợp chính "src" là liên kết hay submodule
    if (!ROOTS.some((r) =&gt; file === r || file.startsWith(&#96;&#36;{r}/&#96;) || r.startsWith(&#96;&#36;{file}/&#96;))) continue;
    // 120000 = liên kết tượng trưng, 160000 = submodule: không đọc được mã thật nên dừng
    if (mode !== '100644' &amp;&amp; mode !== '100755') throw new Error(&#96;không quét được &#36;{file} (mode &#36;{mode})&#96;);
    if (file.split('/').some((p) =&gt; ['', '.', '..', '.git'].includes(p.toLowerCase()))) throw new Error(&#96;đường dẫn lạ: &#36;{file}&#96;);
    const target = path.join(dir, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    // wx: hai tên chỉ khác chữ hoa/thường (macOS) thì báo lỗi, không lặng lẽ ghi đè
    fs.writeFileSync(target, git(repo, 'cat-file', 'blob', oid), { flag: 'wx' });
  }
  return dir;
}

const run = (cmd, args, cwd) =&gt; {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 1 &lt;&lt; 26 });
  // 0 = sạch, 1 = có phát hiện; mã khác = máy quét hỏng, không được coi là đạt
  if (r.error || ![0, 1].includes(r.status)) throw new Error(&#96;&#36;{cmd} không chạy được (exit &#36;{r.status})&#96;);
  return r.stdout;
};
const list = (dir, sub, re) =&gt; (fs.existsSync(path.join(dir, sub))
  ? fs.readdirSync(path.join(dir, sub), { recursive: true }).filter((f) =&gt; re.test(f)).sort().map((f) =&gt; &#96;&#36;{sub}/&#36;{f}&#96;)
  : []);

export function scan(dir) {
  const found = [];
  const sh = list(dir, 'scripts', /&#92;.sh$/);
  if (sh.length) {
    for (const c of JSON.parse(run('shellcheck', ['--norc', '-f', 'json1', ...sh], dir)).comments) {
      found.push({ tool: 'shellcheck', rule: &#96;SC&#36;{c.code}&#96;, level: c.level, file: c.file, line: c.line });
    }
  }
  const wf = list(dir, '.github/workflows', /&#92;.ya?ml$/);
  if (wf.length) {
    const out = run('actionlint', ['-shellcheck=', '-pyflakes=', '-format', '{{json .}}', ...wf], dir);
    for (const c of JSON.parse(out) ?? []) {
      found.push({ tool: 'actionlint', rule: c.kind, level: 'error', file: c.filepath, line: c.line });
    }
  }
  for (const file of list(dir, 'src', /&#92;.js$/)) {
    fs.readFileSync(path.join(dir, file), 'utf8').split('&#92;n').forEach((text, i) =&gt; {
      if (/&#92;bexec(Sync)?&#92;(.*['"&#96;]&#92;s*&#92;+/.test(text)) {
        found.push({ tool: 'sast-sim', rule: 'exec-concat', level: 'error', file, line: i + 1 });
      }
    });
  }
  return withFingerprint(dir, found);
}

// Dấu vân tay: công cụ + luật + tệp + NỘI DUNG dòng + lần thứ mấy. KHÔNG dùng số dòng.
function withFingerprint(dir, found) {
  const seen = new Map();
  const cache = new Map();
  return found.sort((a, b) =&gt; a.file.localeCompare(b.file) || a.line - b.line).map((f) =&gt; {
    if (!cache.has(f.file)) cache.set(f.file, fs.readFileSync(path.join(dir, f.file), 'utf8').split('&#92;n'));
    const text = (cache.get(f.file)[f.line - 1] ?? '').trim();
    const base = [f.tool, f.rule, f.file, text].join('|');
    const nth = (seen.get(base) ?? 0) + 1;
    seen.set(base, nth);
    return { ...f, text, fp: crypto.createHash('sha256').update(&#96;&#36;{base}|&#36;{nth}&#96;).digest('hex').slice(0, 12) };
  });
}

export const scanCommit = (repo, rev) =&gt; {
  const dir = exportCommit(repo, rev);
  try { return scan(dir); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
};

// Các dòng mà nhánh đã thêm hoặc sửa, dạng "tệp:dòng"
export function changedLines(repo, base) {
  const out = new Set();
  let file;
  for (const l of git(repo, 'diff', '--text', '-U0', base, 'HEAD').toString().split('&#92;n')) {
    if (l.startsWith('+++ ')) file = l.slice(6);
    const m = l.match(/^@@ -&#92;S+ &#92;+(&#92;d+)(?:,(&#92;d+))? @@/);
    if (m) for (let i = 0; i &lt; Number(m[2] ?? 1); i++) out.add(&#96;&#36;{file}:&#36;{Number(m[1]) + i}&#96;);
  }
  return out;
}

export const show = (f) =&gt; &#96;&#36;{f.level.padEnd(8)}&#36;{f.rule.padEnd(12)}&#36;{f.file}:&#36;{f.line}&#96;;
const blocks = (f) =&gt; f.level === 'error' || f.level === 'warning';

function main() {
  const [repo, target = 'main', ...flags] = process.argv.slice(2);
  if (!repo) { console.log('cách dùng: node gate.mjs &lt;kho&gt; [nhánh gốc] [--tip] [--lines]'); return 2; }
  // Mặc định so với MERGE-BASE: commit chung cuối cùng trước khi hai nhánh tách ra
  const base = flags.includes('--tip')
    ? git(repo, 'rev-parse', '--verify', &#96;&#36;{target}^{commit}&#96;).toString().trim()
    : git(repo, 'merge-base', target, 'HEAD').toString().trim();
  const before = scanCommit(repo, base);
  const after = scanCommit(repo, 'HEAD');
  let fresh;
  if (flags.includes('--lines')) {
    const lines = changedLines(repo, base);
    fresh = after.filter((f) =&gt; lines.has(&#96;&#36;{f.file}:&#36;{f.line}&#96;));
  } else {
    const old = new Set(before.map((f) =&gt; f.fp));
    fresh = after.filter((f) =&gt; !old.has(f.fp));
  }
  const now = new Set(after.map((f) =&gt; f.fp));
  console.log('MÔ PHỎNG một phần (exec-concat không phải SAST thật) — shellcheck, actionlint là thật');
  console.log(&#96;cách lọc: &#36;{flags.includes('--lines') ? 'dòng đã sửa' : 'trừ tập vân tay'} · mốc: &#36;{flags.includes('--tip') ? &#96;đầu nhánh &#36;{target}&#96; : 'merge-base'}&#96;);
  console.log(&#96;gốc &#36;{before.length} · sau thay đổi &#36;{after.length} · mới &#36;{fresh.length} · đã sửa &#36;{before.filter((f) =&gt; !now.has(f.fp)).length}&#96;);
  for (const f of fresh) console.log(&#96;  &#36;{blocks(f) ? 'BLOCK' : 'WARN '} &#36;{show(f)}&#96;);
  const red = fresh.some(blocks);
  console.log(red ? 'GATE: RED' : 'GATE: GREEN');
  return red ? 1 : 0;
}

// realpath: trên macOS /tmp là liên kết, so đường dẫn thô sẽ bỏ qua main và thoát 0
if (import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  try { process.exitCode = main(); } catch (e) {
    console.log(&#96;ERROR &#36;{e.message.split('&#92;n')[0]}&#96;);
    process.exitCode = 2; // không quét được thì KHÔNG mở cổng
  }
}</code></pre>
<p>Ba công cụ: shellcheck soát script shell, actionlint soát tệp GitHub Actions, gitleaks tìm bí mật (mật khẩu, khoá). <strong>SAST</strong> (phân tích tĩnh) là đọc mã nguồn mà không chạy. Nhớ giới hạn: chương trình này chỉ nhìn <code>scripts/*.sh</code>, <code>src/*.js</code> và <code>.github/workflows/</code>. Thứ nằm chỗ khác thì nó không hề thấy, và cổng xanh không nói gì về chỗ đó. <strong>Exit code</strong> (mã thoát, con số chương trình trả về khi kết thúc) của nó: 0 là mở, 1 là chặn, 2 là “không kiểm được”.</p>
<p>Có một chi tiết trong <code>exportCommit</code> quan trọng về an toàn. Cách ngắn để bung một commit ra là <code>git archive</code>, nhưng nó nghe theo tệp <code>.gitattributes</code> <em>nằm ngay trong commit đang bị quét</em>: PR chỉ cần thêm dòng <code>src/a.js export-ignore</code> là tệp đó biến khỏi bản chép, và cổng xanh. Vì vậy chương trình tự liệt kê commit bằng <code>git ls-tree</code> rồi ghi từng tệp bằng <code>git cat-file blob</code>, lệnh trả về đúng các byte đã lưu. Cùng lý do đó, <code>--lines</code> chạy <code>git diff --text</code>: nếu không, thuộc tính <code>-diff</code> sẽ giấu mọi dòng đã sửa của một tệp.</p>
<table><thead><tr><th>Trong commit</th><th>Là gì</th><th>Cổng làm gì</th></tr></thead><tbody><tr><td>mode <code>100644</code>, <code>100755</code></td><td>Tệp thường</td><td>Ghi ra và quét</td></tr>
<tr><td>mode <code>120000</code></td><td><strong>Symlink</strong> (liên kết tượng trưng): lối tắt trỏ sang đường dẫn khác</td><td>Nằm trong thư mục được quét: <code>ERROR</code>, mã 2</td></tr>
<tr><td>mode <code>160000</code></td><td><strong>Submodule</strong>: con trỏ tới một commit của kho khác</td><td>Nằm trong thư mục được quét: <code>ERROR</code>, mã 2</td></tr></tbody></table>
<p>Lặng lẽ bỏ qua hai loại này sẽ thành thêm một chỗ trốn, nên cổng từ chối. Cái giá: nếu dự án của bạn vốn có symlink hay submodule chính đáng dưới <code>scripts/</code> hoặc <code>src/</code>, cái cổng nhỏ này sẽ dừng ở mọi lượt chạy cho tới khi bạn dạy nó cách xử trường hợp đó.</p>
<h3>Chạy thử bước 1: bật hết máy quét lên</h3>
<pre><code class="language-javascript">// "Bật hết máy quét lên xem": quét TOÀN BỘ commit hiện tại rồi đếm.
import { scanCommit, show } from './gate.mjs';

const found = scanCommit('tmp/dso13-labflow', 'HEAD');
const groups = new Map();
for (const f of found) {
  const key = &#96;&#36;{f.level.padEnd(8)}&#36;{f.rule}&#96;;
  groups.set(key, (groups.get(key) ?? 0) + 1);
}
console.log('MÔ PHỎNG một phần (exec-concat không phải SAST thật) — shellcheck, actionlint là thật');
console.log(&#96;tổng: &#36;{found.length} phát hiện trong &#36;{new Set(found.map((f) =&gt; f.file)).size} tệp&#96;);
for (const [key, n] of [...groups].sort((a, b) =&gt; b[1] - a[1])) console.log(&#96;  &#36;{String(n).padStart(3)}  &#36;{key}&#96;);
console.log('10 dòng đầu mà người đọc nhìn thấy:');
for (const f of found.slice(0, 10)) console.log(&#96;  &#36;{show(f)}&#96;);
const at = found.findIndex((f) =&gt; f.file === 'src/booking.js');
console.log(&#96;lỗi MỚI ở src/booking.js nằm ở vị trí &#36;{at + 1}/&#36;{found.length}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/02-quet-het.mjs</code></pre>
<div class="out">MÔ PHỎNG một phần (exec-concat không phải SAST thật) — shellcheck, actionlint là thật
tổng: 45 phát hiện trong 45 tệp
   40  info    SC2086
    3  error   exec-concat
    1  error   expression
    1  warning SC2154
10 dòng đầu mà người đọc nhìn thấy:
  error   expression  .github/workflows/old.yml:7
  info    SC2086      scripts/backup-01.sh:5
  info    SC2086      scripts/backup-02.sh:5
  info    SC2086      scripts/backup-03.sh:5
  info    SC2086      scripts/backup-04.sh:5
  info    SC2086      scripts/backup-05.sh:5
  info    SC2086      scripts/backup-06.sh:5
  info    SC2086      scripts/backup-07.sh:5
  info    SC2086      scripts/backup-08.sh:5
  info    SC2086      scripts/backup-09.sh:5
lỗi MỚI ở src/booking.js nằm ở vị trí 43/45</div>
<p>Đọc output: 45 phát hiện trong 45 tệp; 40 cái là cùng một luật shellcheck, SC2086 (biến không đặt trong ngoặc kép), mức <code>info</code> (thông tin). <code>expression</code> là tên loại actionlint gắn cho dòng workflow bị tiêm lệnh được. Dòng cuối: lỗi hoàn toàn mới ở <code>src/booking.js</code> nằm tận vị trí 43 trên 45.</p>
<p>Đó là toàn bộ bài toán thu nhỏ. Mới 45 cái đã đủ khiến người ta ngừng đọc sau màn hình đầu, mà cái đáng quan tâm hôm nay lại nằm dưới đáy. Dự án thật biến số 45 thành hàng trăm, hàng nghìn.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">40 phát hiện</span><span class="lz-v">một luật, một thói quen bị chép khắp nơi → sửa thói quen một lần</span></div>
<div class="lz-layer"><span class="lz-k">5 phát hiện</span><span class="lz-v">ba luật khác nhau → mỗi cái cần phán xét riêng</span></div>
<div class="lz-layer"><span class="lz-k">trong đó mới</span><span class="lz-v">2 → thứ duy nhất đáng dừng tác giả này lại</span></div></div>
<p>Bài học đầu: <strong>gom nhóm trước khi đếm</strong>. 40 phát hiện cùng một nguyên nhân gốc là một việc.</p>
<h3>Phân loại (triage): bốn câu hỏi, bốn kết cục</h3>
<p><strong>Triage</strong> (phân loại ưu tiên) là chữ của phòng cấp cứu: người tiếp nhận không chữa, họ quyết ai được chữa trước. Ở đây là đọc một cảnh báo và quyết số phận của nó. Hỏi theo thứ tự:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Có thật không?</span><span class="lz-d">Mở mã ra. Điều nó mô tả có xảy ra được không?</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Với tới được không?</span><span class="lz-d">Dữ liệu không tin cậy có đi tới đó không? Mã này có đang chạy đâu không?</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Hại cỡ nào?</span><span class="lz-d">Mất gì: dữ liệu, khoá, tiền, thời gian sống?</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">Ai, trước ngày nào?</span><span class="lz-d">Một người hoặc một đội, và một ngày.</span></div></div>
<table><thead><tr><th>Kết cục</th><th>Khi nào</th><th>Phải ghi lại gì</th></tr></thead><tbody><tr><td><strong>Sửa</strong></td><td>Thật và đáng</td><td>Phiếu việc, người nhận, hạn</td></tr>
<tr><td><strong>Báo giả</strong></td><td>Điều nó mô tả không thể xảy ra</td><td>Vì sao, một câu; gửi ví dụ cho người chỉnh luật</td></tr>
<tr><td><strong>Chấp nhận rủi ro</strong></td><td>Thật, nhưng chưa sửa</td><td>Lý do, người duyệt, ngày hết hạn</td></tr>
<tr><td><strong>Trùng</strong></td><td>Cùng gốc với cái khác</td><td>Trỏ về cái chính</td></tr></tbody></table>
<p>Mức nghiêm trọng công cụ in ra chỉ là điểm xuất phát, không phải câu trả lời: nó không biết hệ thống của bạn. Xếp ưu tiên cảnh báo thư viện bằng CVSS, EPSS và khả năng chạy tới là <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">bài 4.3</a>.</p>
<p>Hỏi 1 nghĩa là kiểm rồi mới kết luận. Một ví dụ từ vận hành cuongthai.com, không phải từ máy quét bảo mật: lỗi báo luồng trả lời của model kết thúc mà thiếu sự kiện chốt từng suýt bị ghi là “model hỏng”. Nguyên nhân thật là tải, vì đang có phép đo khác chạy chồng; đo lại lúc vắng thì chạy đúng. Phán quyết ghi mà không kiểm là cách một cuốn sổ đầy dần những dòng sai. Chiều ngược lại cũng thật: cửa hậu xz-utils (CVE-2024-3094) được báo ngày 29/03/2024 sau khi Andres Freund đào vào chuyện đăng nhập SSH tốn CPU bất thường, một tín hiệu nhỏ rất dễ bị gạt đi.</p>
<h3>Chỉ chặn lỗi mới: trước hết phải nhận ra lỗi cũ</h3>
<p><strong>Diff-aware</strong> (nhận biết phần khác biệt) nghĩa là cổng nhìn vào <em>cái mà thay đổi này làm khác đi</em>. Như nghiệm thu đúng căn phòng bạn vừa sơn, không bắt sơn lại cả toà nhà mới được về. Chương sách của Google nói trên cũng vậy: họ nhìn chung tập trung vào cảnh báo mới phát sinh, còn lỗi sẵn có trong mã đang chạy thường chỉ đáng nêu khi đặc biệt quan trọng, như lỗi bảo mật.</p>
<p>Muốn nói “cái này cũ” thì phải ghép được cảnh báo giữa hai lần quét. Khoá dễ nghĩ nhất là tệp + luật + số dòng. Nó vỡ ngay khi ai đó thêm một chú thích phía trên. Khoá tốt hơn là <strong>fingerprint</strong> (dấu vân tay): một mã băm ngắn (chuỗi tính ra từ nội dung) của công cụ, luật, tệp, <em>chữ</em> của dòng, và đó là lần xuất hiện thứ mấy.</p>
<pre><code class="language-javascript">// Nhận ra "vẫn là phát hiện cũ" bằng gì? Thử hai cách. Cần chạy 01 trước.
import { git, scanCommit } from './gate.mjs';

const repo = 'tmp/dso13-labflow';
const base = git(repo, 'merge-base', 'main', 'HEAD').toString().trim();
const before = scanCommit(repo, base);
const after = scanCommit(repo, 'HEAD');

for (const [name, key] of [
  ['tệp + luật + SỐ DÒNG', (f) =&gt; &#96;&#36;{f.file}|&#36;{f.rule}|&#36;{f.line}&#96;],
  ['vân tay theo NỘI DUNG dòng', (f) =&gt; f.fp],
]) {
  const old = new Set(before.map(key));
  const fresh = after.filter((f) =&gt; !old.has(key(f)));
  console.log(&#96;== so bằng &#36;{name}: &#36;{fresh.length} phát hiện bị coi là mới&#96;);
  for (const f of fresh) console.log(&#96;   &#36;{f.rule.padEnd(12)}&#36;{f.file}:&#36;{f.line}&#96;);
}
const a = before.find((f) =&gt; f.file === 'src/report.js');
const b = after.find((f) =&gt; f.file === 'src/report.js');
console.log(&#96;src/report.js: dòng &#36;{a.line} -&gt; &#36;{b.line}, vân tay &#36;{a.fp} -&gt; &#36;{b.fp}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/03-dau-van-tay.mjs</code></pre>
<div class="out">== so bằng tệp + luật + SỐ DÒNG: 3 phát hiện bị coi là mới
   SC2154      scripts/notify.sh:3
   exec-concat src/booking.js:2
   exec-concat src/report.js:4
== so bằng vân tay theo NỘI DUNG dòng: 2 phát hiện bị coi là mới
   SC2154      scripts/notify.sh:3
   exec-concat src/booking.js:2
src/report.js: dòng 2 -&gt; 4, vân tay 9b2e4e868c8d -&gt; 9b2e4e868c8d</div>
<p>Đọc output: so bằng số dòng thì ba cảnh báo trông như mới; một trong số đó, <code>src/report.js</code>, là mã cũ chỉ bị đẩy từ dòng 2 xuống dòng 4 vì bạn thêm hai dòng chú thích. So bằng vân tay nội dung thì nó giữ nguyên danh tính (<code>9b2e4e868c8d</code>) và chỉ còn hai cái. Nền tảng thật cũng làm kiểu này: GitHub ghi rằng họ dùng <code>partialFingerprints</code> trong SARIF (định dạng JSON chuẩn cho kết quả quét) để biết hai kết quả có phải là một về mặt logic.</p>
<div class="callout warn"><p>Vân tay của bài có giới hạn. Đổi tên tệp hoặc sửa đúng dòng đó thì lỗi cũ thành mới (phần Thực hành sẽ cho thấy). Còn nếu chữ trên dòng giữ nguyên nhưng mã xung quanh làm nó thành nguy hiểm, ví dụ một hằng số biến thành dữ liệu người dùng nhập, nó vẫn bị tính là cũ.</p></div>
<h3>Chạy thử bước 2: hai cách lọc, và cách nào bỏ lọt</h3>
<p>Có hai ý tưởng phổ biến. <strong>Lọc theo dòng đã sửa</strong>: chỉ giữ cảnh báo nằm trên dòng mà diff thêm hoặc sửa. <strong>Trừ tập hợp</strong>: quét commit gốc và commit mới, rồi lấy tập vân tay sau trừ tập trước.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Quét commit gốc</div><div class="lz-nsub">A = các vân tay đã có trước nhánh của bạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Quét commit của bạn</div><div class="lz-nsub">B = các vân tay đang có.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">B trừ A</div><div class="lz-nsub">Mới: bạn đem vào. Đây là thứ được phép chặn.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">A trừ B</div><div class="lz-nsub">Đã mất: bạn đã sửa (hoặc chỉ đổi tên chỗ chứa).</div></div></div></div>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/gate.mjs tmp/dso13-labflow main --lines; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG một phần (exec-concat không phải SAST thật) — shellcheck, actionlint là thật
cách lọc: dòng đã sửa · mốc: merge-base
gốc 43 · sau thay đổi 45 · mới 1 · đã sửa 0
  BLOCK error   exec-concat src/booking.js:2
GATE: RED
exit 1</div>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/gate.mjs tmp/dso13-labflow main; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG một phần (exec-concat không phải SAST thật) — shellcheck, actionlint là thật
cách lọc: trừ tập vân tay · mốc: merge-base
gốc 43 · sau thay đổi 45 · mới 2 · đã sửa 0
  BLOCK warning SC2154      scripts/notify.sh:3
  BLOCK error   exec-concat src/booking.js:2
GATE: RED
exit 1</div>
<p>Đọc output: “cách lọc” là kiểu lọc, “mốc” là điểm so sánh, rồi tới số phát hiện ở gốc, sau thay đổi, mới và đã sửa. Lọc theo dòng thấy một lỗi mới; trừ tập hợp thấy hai. Cái bị lọt là <code>SC2154</code> (dùng biến chưa gán) ở <code>scripts/notify.sh</code>: nhánh của bạn <em>xoá</em> dòng gán <code>room</code>, nên cảnh báo hiện ở một dòng phía sau mà bạn không hề đụng. Xoá một phép kiểm, một bước xác thực hay một phép gán là cách rất bình thường để tạo ra lỗi.</p>
<p>Chính sách trong chương trình: cảnh báo mới mức <code>error</code> và <code>warning</code> thì chặn, mức <code>info</code> và <code>style</code> chỉ báo. Đó là lựa chọn của bài, không phải tiêu chuẩn. GitHub ghi rằng code scanning của họ chú thích các cảnh báo mới trên những dòng PR sửa, và mặc định cho check đỏ khi mức là <code>error</code>, <code>critical</code> hoặc <code>high</code>. Hãy biết công cụ của bạn lọc kiểu gì trước khi tin một dấu xanh.</p>
<h3>Chạy thử bước 3: so với đúng commit</h3>
<p>“Trước” là commit nào? Không phải đầu nhánh <code>main</code>. Đó là <strong>merge-base</strong> (gốc chung): commit cuối cùng mà nhánh của bạn và <code>main</code> cùng có. Chạy chính cổng đó nhưng so với đầu nhánh:</p>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/gate.mjs tmp/dso13-labflow main --tip; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG một phần (exec-concat không phải SAST thật) — shellcheck, actionlint là thật
cách lọc: trừ tập vân tay · mốc: đầu nhánh main
gốc 42 · sau thay đổi 45 · mới 3 · đã sửa 0
  BLOCK warning SC2154      scripts/notify.sh:3
  BLOCK error   exec-concat src/booking.js:2
  BLOCK error   exec-concat src/export.js:2
GATE: RED
exit 1</div>
<p>Giờ bạn bị buộc tội vì <code>src/export.js</code>, tệp bạn chưa hề mở. Đồng đội sửa nó trên <code>main</code> sau khi bạn tách nhánh, nên nhánh bạn vẫn giữ dòng cũ, và phép “của bạn trừ đầu nhánh” gọi nó là mới. Một lần buộc oan như vậy làm mất niềm tin nhiều hơn mười lần báo đúng gây dựng được.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cổng so khác biệt mà không tìm ra mốc.</strong> Với bản sao nông (shallow clone) hoặc gõ sai tên nhánh thì không có merge-base. Cổng coi đó là “trước đây không có gì” sẽ chặn tất cả; cổng coi là “không có gì để quét” sẽ cho qua tất cả. <code>gate.mjs</code> không làm cả hai: in <code>ERROR</code> và thoát mã 2. Hãy tải đủ lịch sử (<code>fetch-depth: 0</code>) và để hỏng thì đóng.</p></div>
<p>Lọc theo khác biệt không thay được quét toàn bộ. Cổng PR giữ cho tình hình không tệ thêm; lượt quét toàn bộ theo lịch trên <code>main</code> vẫn phải nhìn tất cả.</p>
<h3>Chạy thử bước 4: baseline của công cụ thật, và những bất ngờ</h3>
<p><strong>Baseline</strong> (đường nền) là danh sách đã lưu các cảnh báo “đã biết”; các lượt quét sau chỉ báo thứ không có trong đó. Giống biên bản ghi vết xước lúc thuê xe máy: vết đã ghi thì không tính cho bạn, vết mới thì có. gitleaks hỗ trợ bằng <code>--baseline-path</code> (tệp báo cáo của một lượt quét trước). Script này dùng thử rồi chọc vào nó:</p>
<pre><code class="language-javascript">// Baseline của gitleaks THẬT, và năm cách nó làm bạn bất ngờ. Mọi khoá đều GIẢ.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const dir = 'tmp/dso13-secrets';
const base = &#96;&#36;{process.cwd()}/tmp/dso13-baseline&#96;; // để NGOÀI kho
for (const d of [dir, base]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...a) =&gt; execFileSync('git', ['-C', dir, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', ...a], { env });
const fake = () =&gt; 'gh' + 'p_' + crypto.randomBytes(48).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 36);
const write = (f, text) =&gt; fs.writeFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, text);
const commit = (msg, ...extra) =&gt; { git('add', '-A'); git('commit', '-qm', msg, ...extra); };

// gitleaks thật; trả về số phát hiện (7 = có rò rỉ, 0 = không; mã khác = hỏng)
function leaks(mode, ...flags) {
  const r = spawnSync('gitleaks', [mode, ...flags, '--exit-code', '7', '--no-banner', '--log-level', 'error',
    '--report-format', 'json', '--report-path', '-', '.'], { cwd: dir, env, encoding: 'utf8' });
  if (![0, 7].includes(r.status)) throw new Error(&#96;gitleaks exit &#36;{r.status}&#96;);
  return JSON.parse(r.stdout).length;
}
const save = (mode, name, ...flags) =&gt; spawnSync('gitleaks', [mode, ...flags, '--no-banner', '--log-level', 'error',
  '--report-format', 'json', '--report-path', &#96;&#36;{base}/&#36;{name}&#96;, '.'], { cwd: dir, env });
const row = (label, n) =&gt; console.log(&#96;&#36;{label.padEnd(58)}&#36;{n} phát hiện&#96;);

git('init', '-q', '-b', 'main');
const oldKey = fake();
write('test-fixture.js', &#96;export const key = '&#36;{oldKey}';&#92;n&#96;);
commit('khoa cu nam trong lich su');
save('git', 'plain.json');
save('git', 'redacted.json', '--redact');
save('dir', 'dir.json', '--redact');

console.log('--- 1. baseline làm đúng việc của nó');
row('git, không baseline', leaks('git', '--redact'));
row('git, có baseline', leaks('git', '--redact', '--baseline-path', &#96;&#36;{base}/redacted.json&#96;));
write('new.js', &#96;export const key2 = '&#36;{fake()}';&#92;n&#96;);
commit('them mot khoa moi');
row('git, có baseline, sau khi thêm MỘT khoá mới', leaks('git', '--redact', '--baseline-path', &#96;&#36;{base}/redacted.json&#96;));
git('reset', '-q', '--hard', 'HEAD~1');

console.log('--- 2. tệp baseline chứa gì');
for (const name of ['plain.json', 'redacted.json']) {
  const text = fs.readFileSync(&#96;&#36;{base}/&#36;{name}&#96;, 'utf8');
  console.log(&#96;&#36;{name.padEnd(16)}có chứa nguyên văn khoá: &#36;{text.includes(oldKey) ? 'CÓ' : 'không'}&#96;);
}
console.log('--- 3. tạo baseline có --redact, quét lại thì quên --redact');
row('git, baseline đã che, lượt quét không che', leaks('git', '--baseline-path', &#96;&#36;{base}/redacted.json&#96;));

console.log('--- 4. chế độ dir so cả số dòng');
row('dir, có baseline, tệp chưa đổi', leaks('dir', '--redact', '--baseline-path', &#96;&#36;{base}/dir.json&#96;));
write('test-fixture.js', &#96;// chỉ thêm một dòng chú thích&#92;nexport const key = '&#36;{oldKey}';&#92;n&#96;);
row('dir, có baseline, thêm một dòng phía TRÊN khoá cũ', leaks('dir', '--redact', '--baseline-path', &#96;&#36;{base}/dir.json&#96;));
git('checkout', '-q', '--', 'test-fixture.js');

console.log('--- 5. lịch sử bị viết lại (amend, rebase, squash)');
git('commit', '--amend', '-qm', 'doi loi nhan commit');
row('git, có baseline cũ, sau git commit --amend', leaks('git', '--redact', '--baseline-path', &#96;&#36;{base}/redacted.json&#96;));

console.log('--- 6. một chú thích tắt được cảnh báo');
write('sneaky.js', &#96;export const key3 = '&#36;{fake()}'; // gitleaks:allow&#92;n&#96;);
commit('them cau hinh');
row('git, chỉ commit mới nhất', leaks('git', '--redact', '--log-opts=HEAD~1..HEAD'));
row('git, thêm --ignore-gitleaks-allow', leaks('git', '--redact', '--log-opts=HEAD~1..HEAD', '--ignore-gitleaks-allow'));</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/04-gitleaks-baseline.mjs</code></pre>
<div class="out">--- 1. baseline làm đúng việc của nó
git, không baseline                                       1 phát hiện
git, có baseline                                          0 phát hiện
git, có baseline, sau khi thêm MỘT khoá mới               1 phát hiện
--- 2. tệp baseline chứa gì
plain.json      có chứa nguyên văn khoá: CÓ
redacted.json   có chứa nguyên văn khoá: không
--- 3. tạo baseline có --redact, quét lại thì quên --redact
git, baseline đã che, lượt quét không che                 1 phát hiện
--- 4. chế độ dir so cả số dòng
dir, có baseline, tệp chưa đổi                            0 phát hiện
dir, có baseline, thêm một dòng phía TRÊN khoá cũ         1 phát hiện
--- 5. lịch sử bị viết lại (amend, rebase, squash)
git, có baseline cũ, sau git commit --amend               1 phát hiện
--- 6. một chú thích tắt được cảnh báo
git, chỉ commit mới nhất                                  0 phát hiện
git, thêm --ignore-gitleaks-allow                         1 phát hiện</div>
<p>“phát hiện” là số cảnh báo. Mục 1 là lời hứa: khoá cũ được ẩn, khoá mới vẫn hiện. Mục 2: không có <code>--redact</code> (che bí mật) thì tệp baseline chứa nguyên văn khoá. Mục 3 tới 5 là báo “mới” oan. Mục 6 là lọt trong im lặng.</p>
<table><thead><tr><th>Bất ngờ</th><th>Vì sao (theo detect/baseline.go, v8.30.1)</th><th>Nên làm</th></tr></thead><tbody><tr><td>Baseline đã che, quét lại không che</td><td>Chỉ khi <em>lượt này</em> có che thì nó mới bỏ qua phần chữ bí mật lúc so</td><td>Dùng <code>--redact</code> ở cả hai</td></tr>
<tr><td>Chế độ <code>dir</code>, chèn một dòng phía trên</td><td>Nó so cả số dòng và số cột</td><td>Ưu tiên chế độ <code>git</code>, hoặc chấp nhận phải làm mới</td></tr>
<tr><td>Sau amend / rebase / squash</td><td>Nó so mã commit, ngày và lời nhắn</td><td>Viết lại lịch sử thì dựng lại baseline có chủ ý, và review</td></tr>
<tr><td><code>gitleaks:allow</code> trên một dòng</td><td>Chú thích này bảo gitleaks bỏ qua dòng đó (README)</td><td>Để ý khi review; thỉnh thoảng quét với <code>--ignore-gitleaks-allow</code></td></tr></tbody></table>
<p>gitleaks còn đọc tệp <code>.gitleaksignore</code> chứa vân tay cảnh báo dạng <code>commit:tệp:luật:dòng</code>; README của nó ghi tính năng này còn thử nghiệm.</p>
<div class="callout danger"><p>Bí mật nằm trong baseline <em>vẫn là đã lộ</em>. Baseline chỉ đổi thứ máy quét hiển thị. Thu hồi hoặc xoay khoá trước (<a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>), rồi mới ghi khoá đã chết vào danh sách cho nó thôi la. Đừng bao giờ commit một báo cáo chưa che.</p></div>
<h3>Baseline cho nợ cũ: một cuốn sổ chỉ được ngắn đi</h3>
<p>Lỗi cũ không nên chặn việc hôm nay, nhưng cũng không được biến mất. Ghi chúng vào một tệp trong kho, mỗi dòng một hạn. Rồi ép ba luật lên lượt quét toàn bộ <code>main</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Luật 1</span><span class="lz-t">Không có gì mới</span><span class="lz-d">Cảnh báo không có trong sổ thì đỏ.</span></div>
<div class="lz-step"><span class="lz-k">Luật 2</span><span class="lz-t">Nợ có hạn</span><span class="lz-d">Quá ngày thì đỏ lại.</span></div>
<div class="lz-step"><span class="lz-k">Luật 3</span><span class="lz-t">Bánh cóc</span><span class="lz-d">Nợ đã trả phải xoá khỏi tệp, để nó không lặng lẽ quay lại.</span></div></div>
<p><strong>Ratchet</strong> (bánh cóc) là bánh răng chỉ quay được một chiều, như khoá dây rút bằng nhựa: siết vào được, nới ra thì không.</p>
<pre><code class="language-javascript">// Sổ nợ cũ cho lượt quét TOÀN BỘ. Cách dùng: node 06-no-cu.mjs &lt;init|check&gt; &lt;ngày&gt;
import fs from 'node:fs';
import { scanCommit, show } from './gate.mjs';

const [cmd, today] = process.argv.slice(2);
const repo = 'tmp/dso13-labflow';
const file = 'tmp/dso13-no-cu.json';
if (!['init', 'check'].includes(cmd) || !/^&#92;d{4}-&#92;d&#92;d-&#92;d&#92;d$/.test(today ?? '')) {
  console.log('cách dùng: node 06-no-cu.mjs &lt;init|check&gt; &lt;YYYY-MM-DD&gt;');
  process.exit(2);
}
const found = scanCommit(repo, 'main');
const addDays = (d, n) =&gt; new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);

if (cmd === 'init') {
  // Hạn theo mức độ là con số ĐỘI TỰ CHỌN, không phải tiêu chuẩn
  const days = { error: 30, warning: 90, info: 180, style: 180 };
  const entries = found.map((f) =&gt; ({ fp: f.fp, rule: f.rule, file: f.file, level: f.level, expires: addDays(today, days[f.level]) }));
  fs.writeFileSync(file, JSON.stringify(entries, null, 2) + '&#92;n');
  console.log(&#96;đã ghi &#36;{entries.length} món nợ vào &#36;{file}&#96;);
} else {
  const debt = JSON.parse(fs.readFileSync(file, 'utf8'));
  const known = new Map(debt.map((d) =&gt; [d.fp, d]));
  const now = new Set(found.map((f) =&gt; f.fp));
  const fresh = found.filter((f) =&gt; !known.has(f.fp));
  const expired = found.filter((f) =&gt; known.has(f.fp) &amp;&amp; known.get(f.fp).expires &lt; today);
  const paid = debt.filter((d) =&gt; !now.has(d.fp));
  console.log(&#96;ngày &#36;{today}: sổ &#36;{debt.length} · quét thấy &#36;{found.length} · mới &#36;{fresh.length} · quá hạn &#36;{expired.length} · đã trả &#36;{paid.length}&#96;);
  for (const f of fresh) console.log(&#96;  MỚI      &#36;{show(f)}&#96;);
  for (const f of expired) console.log(&#96;  QUÁ HẠN  &#36;{show(f)} (hạn &#36;{known.get(f.fp).expires})&#96;);
  for (const d of paid) console.log(&#96;  ĐÃ TRẢ   &#36;{d.rule} &#36;{d.file} -&gt; xoá dòng này khỏi sổ&#96;);
  // Bánh cóc: món đã trả còn nằm trong sổ cũng làm đỏ, để sổ chỉ ngắn đi
  const red = fresh.length + expired.length + paid.length &gt; 0;
  console.log(red ? 'DEBT: RED' : 'DEBT: GREEN');
  process.exitCode = red ? 1 : 0;
}</code></pre>
<p>Lập sổ một lần, hôm sau kiểm, rồi giả vờ đã là giữa tháng Một:</p>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/06-no-cu.mjs init 2026-12-08
node chay/dso-1-3-canh-bao/06-no-cu.mjs check 2026-12-09
node chay/dso-1-3-canh-bao/06-no-cu.mjs check 2027-01-15</code></pre>
<div class="out">đã ghi 42 món nợ vào tmp/dso13-no-cu.json
ngày 2026-12-09: sổ 42 · quét thấy 42 · mới 0 · quá hạn 0 · đã trả 0
DEBT: GREEN
ngày 2027-01-15: sổ 42 · quét thấy 42 · mới 0 · quá hạn 2 · đã trả 0
  QUÁ HẠN  error   expression  .github/workflows/old.yml:7 (hạn 2027-01-07)
  QUÁ HẠN  error   exec-concat src/report.js:2 (hạn 2027-01-07)
DEBT: RED</div>
<p>Đọc output: ghi 42 món nợ (đó là <code>main</code>, chưa có nhánh của bạn). Hôm sau không có gì mới nên xanh. Ngày 15/01 hai món mức <code>error</code> đã quá hạn 30 ngày mà script chọn, nên đỏ. 40 món <code>info</code> vẫn còn trong hạn dài hơn.</p>
<p>Giờ tới lối tắt hấp dẫn: cổng đỏ, nên ai đó thêm luôn lỗi mới vào sổ, hoặc đẩy hạn sang năm sau. Sổ chỉ là một tệp, nên canh nó bằng cách so bản ở nhánh gốc với bản trong PR:</p>
<pre><code class="language-javascript">// Cổng giữ SỔ: so sổ ở nhánh gốc với sổ trong PR; thêm dòng hoặc lùi hạn thì phải có người duyệt.
import fs from 'node:fs';

const [oldFile, newFile] = process.argv.slice(2);
const load = (f) =&gt; new Map(JSON.parse(fs.readFileSync(f, 'utf8')).map((d) =&gt; {
  // Thiếu hạn hoặc hạn sai dạng thì dừng: nếu không, xoá "expires" là qua được người gác
  if (typeof d.expires !== 'string' || !/^&#92;d{4}-&#92;d&#92;d-&#92;d&#92;d$/.test(d.expires)) throw new Error(&#96;hạn không hợp lệ: &#36;{d.rule} &#36;{d.file}&#96;);
  return [d.fp, d];
}));
const before = load(oldFile);
const after = load(newFile);
const added = [...after.values()].filter((d) =&gt; !before.has(d.fp));
const later = [...after.values()].filter((d) =&gt; before.has(d.fp) &amp;&amp; d.expires &gt; before.get(d.fp).expires);
console.log(&#96;sổ: &#36;{before.size} -&gt; &#36;{after.size} dòng · thêm &#36;{added.length} · lùi hạn &#36;{later.length}&#96;);
for (const d of added) console.log(&#96;  THÊM     &#36;{d.rule} &#36;{d.file}&#96;);
for (const d of later) console.log(&#96;  LÙI HẠN  &#36;{d.rule} &#36;{d.file}: &#36;{before.get(d.fp).expires} -&gt; &#36;{d.expires}&#96;);
process.exitCode = added.length || later.length ? 1 : 0;</code></pre>
<pre><code class="language-javascript">// Diễn lại "làm cho xanh" bằng cách nhét lỗi mới vào sổ nợ. Cần đã chạy 06 init.
import fs from 'node:fs';
import { scanCommit } from './gate.mjs';

const debt = JSON.parse(fs.readFileSync('tmp/dso13-no-cu.json', 'utf8'));
const f = scanCommit('tmp/dso13-labflow', 'HEAD').find((x) =&gt; x.file === 'src/booking.js');
debt.push({ fp: f.fp, rule: f.rule, file: f.file, level: f.level, expires: '2027-12-31' });
debt[0].expires = '2027-12-31';
fs.writeFileSync('tmp/dso13-no-cu-pr.json', JSON.stringify(debt, null, 2) + '&#92;n');
console.log('đã tạo tmp/dso13-no-cu-pr.json (1 dòng thêm, 1 hạn bị lùi)');</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/06c-gian-lan.mjs
node chay/dso-1-3-canh-bao/06b-them-no.mjs tmp/dso13-no-cu.json tmp/dso13-no-cu-pr.json; echo "exit $?"</code></pre>
<div class="out">đã tạo tmp/dso13-no-cu-pr.json (1 dòng thêm, 1 hạn bị lùi)
sổ: 42 -&gt; 43 dòng · thêm 1 · lùi hạn 1
  THÊM     exec-concat src/booking.js
  LÙI HẠN  expression .github/workflows/old.yml: 2027-01-07 -&gt; 2027-12-31
exit 1</div>
<p>Người gác nêu một dòng thêm (“THÊM”) và một hạn bị lùi (“LÙI HẠN”), rồi trả mã khác 0. Thêm vào sổ không bị cấm: đó là một quyết định, và quyết định cần người thứ hai. Ngoại lệ có người duyệt và có hạn học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">bài 9.2</a>.</p>
<p>Người gác còn dừng với lỗi nếu một dòng không có ngày <code>expires</code> hợp lệ. Thiếu phép kiểm đó, xoá trường này đi là qua được phép so, và món nợ không bao giờ quá hạn.</p>
<div class="callout warn"><p><strong>Tới đây chưa có gì bảo vệ kho của bạn cả.</strong> <code>06-no-cu.mjs</code> và <code>06b-them-no.mjs</code> <em>chưa được gắn vào CI</em>: tệp <code>triage.yml</code> ở phần sau chỉ chạy <code>gate.mjs</code>. Sổ trong demo cũng nằm ở <code>tmp/</code>, ngoài mọi kho. Người gác chỉ chạy khi có ai nhớ gõ lệnh thì không gác được gì.</p></div>
<p><strong>CI</strong> là hệ thống tự chạy các phép kiểm mỗi khi đẩy mã hoặc mở pull request. Muốn gắn sổ nợ vào đó:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Một lần</span><span class="lz-t">Commit sổ vào kho</span><span class="lz-d">Ví dụ <code>debt/old-findings.json</code>, cùng <code>tools/06-no-cu.mjs</code>, <code>tools/06b-them-no.mjs</code> và <code>tools/gate.mjs</code> trên <code>main</code>.</span></div>
<div class="lz-step"><span class="lz-k">Mỗi PR</span><span class="lz-t">Canh cuốn sổ</span><span class="lz-d">Lấy sổ cũ <em>và</em> <code>06b</code> từ <code>BASE</code> (commit của nhánh gốc), so với sổ trong PR.</span></div>
<div class="lz-step"><span class="lz-k">Theo lịch</span><span class="lz-t">Kiểm nợ</span><span class="lz-d">Chạy <code>06</code> trên <code>main</code>, ví dụ mỗi sáng, với ngày hôm nay.</span></div></div>
<p>Trước khi chép, phải sửa <code>06-no-cu.mjs</code>: nó trỏ cứng vào kho tạm bằng hai dòng. <code>06b</code> không phải sửa, vì nó nhận cả hai đường dẫn tệp qua tham số. <code>06</code> có import <code>./gate.mjs</code>, nên để hai tệp cùng thư mục.</p>
<pre><code class="language-javascript">// trong tools/06-no-cu.mjs, thay hai dòng
const repo = '.';
const file = 'debt/old-findings.json';</code></pre>
<pre><code class="language-bash"># bước trong job pull_request (checkout với fetch-depth: 0, BASE như trong triage.yml)
git show "&#36;{BASE}:debt/old-findings.json" &gt; "$RUNNER_TEMP/debt-base.json"
git show "&#36;{BASE}:tools/06b-them-no.mjs" &gt; "$RUNNER_TEMP/06b.mjs"
node "$RUNNER_TEMP/06b.mjs" "$RUNNER_TEMP/debt-base.json" debt/old-findings.json

# bước trong một job riêng chạy theo lịch trên main (cần shellcheck và actionlint)
node tools/06-no-cu.mjs check "$(date -u +%F)"</code></pre>
<p>Các lệnh này đã thử bằng bash trên một kho tạm ở máy soạn (sổ không đổi thì qua, lùi hạn thì thoát mã 1), chưa chạy trên runner của GitHub. Sổ phải có sẵn trên <code>main</code> trước khi bật bước PR, nếu không <code>git show</code> sẽ lỗi. Người gác đỏ là để gọi người thứ hai vào: hãy định trước ai được duyệt, ví dụ đặt chủ cho tệp sổ trong CODEOWNERS và bắt buộc review đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chữa build đỏ bằng cách “sinh lại baseline”.</strong> Một lệnh nuốt sạch lỗi mới cùng lỗi cũ, còn phần diff là một tệp JSON dài chẳng ai đọc. Chỉ sinh baseline một lần, từ nhánh chính; sau đó chỉ xoá dòng, bằng tay hoặc bằng script chỉ biết xoá.</p></div>
<h3>Người sở hữu mỗi cảnh báo</h3>
<p>“Cả đội sẽ sửa” nghĩa là không ai sửa, như cái tủ lạnh bẩn trong phòng trọ chung. Cách rẻ nhất để chuyển cảnh báo tới đúng người là theo đường dẫn, và máy chủ Git đã có sẵn một tệp cho việc đó: <strong>CODEOWNERS</strong> (ai sở hữu tệp nào).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4 — Bảo vệ nhánh, CODEOWNERS và kiểm tra bắt buộc</a>: CODEOWNERS mời đúng người review, và luật nhánh có thể bắt buộc việc đó. Ở đây ta dùng lại đúng tệp ấy cho việc khác: quyết cảnh báo rơi vào hộp thư của ai.</p></div>
<p>Bốn quy tắc trên trang của GitHub quyết nó có chạy hay không: mẫu khớp <em>sau cùng</em> thắng; pull request dùng CODEOWNERS của nhánh <em>gốc</em>; dòng sai cú pháp bị bỏ qua; và người hoặc đội phải được cấp quyền ghi trực tiếp vào kho.</p>
<pre><code class="language-text"># Dòng KHỚP SAU CÙNG thắng. Tên đội là giả.
*                    @labflow-demo/leads
/src/                @labflow-demo/backend
/src/booking.js      @labflow-demo/booking
/.github/            @labflow-demo/devops
/scripts/            @labflow-demo/devops
/scripts/notify.sh   @labflow-demo/booking</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải GitHub thật): gán chủ theo CODEOWNERS, dòng khớp SAU CÙNG thắng.
// Chỉ hiểu ba dạng mẫu: "*", "/thư-mục/", "/đường/tới/tệp".
import fs from 'node:fs';
import { scanCommit } from './gate.mjs';

const file = process.argv[2] ?? 'chay/dso-1-3-canh-bao/CODEOWNERS';
const rules = fs.readFileSync(file, 'utf8').split('&#92;n')
  .map((l) =&gt; l.trim()).filter((l) =&gt; l &amp;&amp; !l.startsWith('#'))
  .map((l) =&gt; { const [pattern, ...owners] = l.split(/&#92;s+/); return { pattern, owners }; });
const matches = (pattern, path) =&gt; {
  if (pattern === '*') return true;
  if (!pattern.startsWith('/')) throw new Error(&#96;mô phỏng chưa hiểu mẫu &#36;{pattern}&#96;);
  return pattern.endsWith('/') ? path.startsWith(pattern.slice(1)) : path === pattern.slice(1);
};
const ownerOf = (path) =&gt; rules.filter((r) =&gt; matches(r.pattern, path)).at(-1)?.owners.join(' ') || 'KHÔNG AI';

const inbox = new Map();
for (const f of scanCommit('tmp/dso13-labflow', 'HEAD')) {
  const owner = ownerOf(f.file);
  if (!inbox.has(owner)) inbox.set(owner, []);
  inbox.get(owner).push(f);
}
console.log('MÔ PHỎNG (không phải GitHub thật) — thứ tự ưu tiên theo trang About code owners');
for (const [owner, items] of inbox) {
  const urgent = items.filter((f) =&gt; f.level !== 'info');
  console.log(&#96;&#36;{owner}: &#36;{items.length} phát hiện, &#36;{urgent.length} cần làm trước&#96;);
  for (const f of urgent) console.log(&#96;    &#36;{f.rule.padEnd(12)}&#36;{f.file}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/07-chu-so-huu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub thật) — thứ tự ưu tiên theo trang About code owners
@labflow-demo/devops: 41 phát hiện, 1 cần làm trước
    expression  .github/workflows/old.yml
@labflow-demo/booking: 2 phát hiện, 2 cần làm trước
    SC2154      scripts/notify.sh
    exec-concat src/booking.js
@labflow-demo/backend: 2 phát hiện, 2 cần làm trước
    exec-concat src/export.js
    exec-concat src/report.js</div>
<p>Mô phỏng in theo từng chủ: giữ bao nhiêu cảnh báo, bao nhiêu cái cần làm trước (mọi thứ trên mức <code>info</code>). Đội devops nhận 41, nhưng 40 là cùng một thói quen quên ngoặc kép và chỉ một cái khẩn. Đội booking nhận đúng hai lỗi trên nhánh của bạn. Nó chỉ giữ quy tắc “khớp sau cùng thắng”; GitHub thật hỗ trợ nhiều dạng mẫu hơn nhiều.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nằm trong diff của bạn</div><div class="lz-nsub">Chủ = tác giả thay đổi, sửa trước khi merge.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cũ, ở tệp có chủ</div><div class="lz-nsub">Chủ = đội trong CODEOWNERS, theo hạn trong sổ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Không khớp chủ nào</div><div class="lz-nsub">Về một người đỡ có tên (dòng <code>*</code>), người này giao tiếp.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chủ đã rời đội</div><div class="lz-nsub">Cảnh báo mồ côi: rà tệp này khi nhân sự đổi.</div></div></div></div>
<h3>Niềm tin của lập trình viên: đo từng luật, hạ cấp luật ồn</h3>
<p>Lập trình viên không tin hay ngờ “cái máy quét”. Họ tin hay ngờ <em>từng luật một</em>. Vậy hãy ghi lại người ta đã làm gì với mỗi cảnh báo, rồi tính theo luật. Số liệu dưới đây là <strong>bịa ra có chủ ý</strong> để minh hoạ cách tính.</p>
<pre><code class="language-json">[
  { "rule": "exec-concat", "action": "fixed", "count": 7 },
  { "rule": "exec-concat", "action": "false-positive", "count": 1 },
  { "rule": "SC2086", "action": "fixed", "count": 3 },
  { "rule": "SC2086", "action": "ignored", "count": 22 },
  { "rule": "generic-todo", "action": "ignored", "count": 4 },
  { "rule": "SC2154", "action": "fixed", "count": 2 }
]</code></pre>
<pre><code class="language-javascript">// DỮ LIỆU GIẢ trong triage-log.json. Tính tỉ lệ "báo giả hữu hiệu" theo từng luật.
import fs from 'node:fs';

const log = JSON.parse(fs.readFileSync('chay/dso-1-3-canh-bao/triage-log.json', 'utf8'));
const MIN_SAMPLE = 5;   // ít mẫu hơn thì chưa kết luận (đội tự chọn)
const LIMIT = 0.1;      // mốc 10% lấy theo cách Google nêu cho phép kiểm của họ
const rules = new Map();
for (const { rule, action, count } of log) {
  const r = rules.get(rule) ?? { total: 0, noAction: 0 };
  r.total += count;
  if (action !== 'fixed') r.noAction += count; // người xem xong mà không làm gì
  rules.set(rule, r);
}
console.log('DỮ LIỆU GIẢ — luật          đã xem  không làm gì  tỉ lệ   đề nghị');
for (const [name, r] of rules) {
  const rate = r.noAction / r.total;
  const advice = r.total &lt; MIN_SAMPLE ? 'chưa đủ mẫu' : rate &lt; LIMIT ? 'đủ tin để chặn' : rate &lt; 0.5 ? 'giữ warn, chỉnh luật' : 'tắt hoặc viết lại';
  console.log(&#96;&#36;{' '.repeat(16)}&#36;{name.padEnd(14)}&#36;{String(r.total).padStart(4)}&#36;{String(r.noAction).padStart(10)}&#36;{&#96;&#36;{Math.round(rate * 100)}%&#96;.padStart(12)}   &#36;{advice}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/08-do-niem-tin.mjs</code></pre>
<div class="out">DỮ LIỆU GIẢ — luật          đã xem  không làm gì  tỉ lệ   đề nghị
                exec-concat      8         1         13%   giữ warn, chỉnh luật
                SC2086          25        22         88%   tắt hoặc viết lại
                generic-todo     4         4        100%   chưa đủ mẫu
                SC2154           2         0          0%   chưa đủ mẫu</div>
<p>Cột: luật, số đã xem, số không làm gì, tỉ lệ, đề nghị. <code>exec-concat</code> ở 13%, hơi vượt mốc: giữ mức warn và mài luật. SC2086 bị bỏ qua 88% số lần. Hai luật còn lại “chưa đủ mẫu”: 4 trên 4 trông rất tệ mà gần như chưa chứng minh gì. Các ngưỡng là lựa chọn của script; chỉ con số 10% là mượn từ chương sách của Google.</p>
<p>Để ý chỗ lệch với các demo: mọi lượt chạy <code>gate.mjs</code> trong bài đều <em>chặn</em> <code>exec-concat</code>, vì mức của nó là <code>error</code>. Theo số liệu bịa này, đội sẽ phải hạ <code>exec-concat</code> xuống chỉ báo. <code>gate.mjs</code> chưa đọc kết quả đo: nó chỉ chặn theo mức <code>error</code> và <code>warning</code>, nên phải có người tự sửa mức của luật hoặc sửa cổng.</p>
<p>Luật sai đúng ở một dòng thì tắt tại dòng đó, kèm lý do bên cạnh: <code># shellcheck disable=SC2086</code> cho shellcheck, <code>gitleaks:allow</code> cho gitleaks; Semgrep mặc định tôn trọng chú thích <code>nosem</code>. Giữ cho các chú thích này khỏi mục ruỗng là việc của <a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">bài 3.5</a>.</p>
<div class="callout ok"><p>Bệnh này cũng có ở vận hành: cảnh báo giám sát kêu quá nhiều thì bị tắt tiếng. Đọc thêm: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-5-canh-bao">Cảnh báo từ log</a>.</p></div>
<h3>Nghĩ như kẻ xấu: trốn ngay trong hệ thống phân loại</h3>
<p>Thứ gì tắt được cảnh báo vì lý do tốt thì cũng tắt được vì lý do xấu. Phần này để bạn bảo vệ kho của chính mình.</p>
<table><thead><tr><th>Chiêu</th><th>Trông thế nào</th><th>Phòng</th></tr></thead><tbody><tr><td>Tắt tại dòng</td><td>Một khoá kèm <code>gitleaks:allow</code> phía sau (mục 6 ở trên)</td><td>Review soi mọi chú thích tắt mới thêm</td></tr>
<tr><td>Nhét vào sổ nợ</td><td>Lỗi mới được ghi như “cũ”</td><td>Người gác 06b cộng người duyệt bắt buộc. Chưa có tác dụng cho tới khi bạn gắn vào CI (xem mục sổ nợ)</td></tr>
<tr><td>Giấu tệp khỏi máy quét</td><td><code>.gitattributes</code> thêm <code>src/a.js export-ignore</code>, hoặc tệp bị đổi thành symlink hay submodule</td><td>Đọc commit bằng <code>ls-tree</code> và <code>cat-file</code>, không dùng <code>git archive</code>; gặp symlink, submodule trong thư mục được quét thì dừng</td></tr>
<tr><td>Sửa người gác</td><td>PR sửa <code>gate.mjs</code> cho luôn in xanh</td><td>Chạy bản ở nhánh gốc (mục kế)</td></tr>
<tr><td>Đổi chủ</td><td>CODEOWNERS chuyển thư mục về tay kẻ xấu</td><td>Chính CODEOWNERS cũng có chủ; GitHub đọc bản ở nhánh gốc</td></tr>
<tr><td>Làm ngợp người review</td><td>Một thay đổi khổng lồ giấu một dòng nguy hiểm</td><td>PR nhỏ; cảnh báo mới liệt kê riêng</td></tr></tbody></table>
<h3>Đưa cổng chỉ-lỗi-mới lên GitHub Actions</h3>
<p><strong>Workflow</strong> là tệp YAML bảo GitHub chạy gì, còn <strong>runner</strong> là máy chạy nó. Tệp này giả định bạn đã lưu <code>gate.mjs</code> thành <code>tools/gate.mjs</code> trên <code>main</code>. Bí mật trong các commit mới thì giữ job <code>secrets-pr</code> của <a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">bài 1.2</a>; nó vốn đã chỉ soi phần mới.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — Cổng chất lượng</a>: check đỏ không chặn được gì cho tới khi luật nhánh đòi đúng tên job đó. Ở đây ta chỉ đổi <em>điều gì làm job đỏ</em>.</p></div>
<pre><code class="language-yaml">name: new-findings-gate
on:
  pull_request:

permissions:
  contents: read

jobs:
  new-findings:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - name: Install actionlint, checksum pinned in this file
        env:
          VERSION: '1.7.12'
          SHA256: '8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8'
        run: |
          file="actionlint_&#36;{VERSION}_linux_amd64.tar.gz"
          curl -sSfLO "https://github.com/rhysd/actionlint/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          mkdir -p "$RUNNER_TEMP/bin"
          tar -xzf "$file" -C "$RUNNER_TEMP/bin" actionlint
          echo "$RUNNER_TEMP/bin" &gt;&gt; "$GITHUB_PATH"
      # Fail ngay nếu runner không có shellcheck
      - run: shellcheck --version
      # Chạy bản gate.mjs của NHÁNH GỐC, để PR không tự sửa được người gác nó
      - name: Block only new findings
        env:
          BASE: &#36;{{ github.event.pull_request.base.sha }}
        run: |
          git show "&#36;{BASE}:tools/gate.mjs" &gt; "$RUNNER_TEMP/gate.mjs"
          node "$RUNNER_TEMP/gate.mjs" . "$BASE"</code></pre>
<p><code>09-kiem-workflow.mjs</code> đọc tệp, kiểm bằng actionlint, rồi chạy bước cuối bằng bash trước một PR thù địch đã viết lại cái cổng, và sau đó trước hai mánh giấu tệp có lỗi:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
import { spawnSync } from 'node:child_process';
const file = 'chay/dso-1-3-canh-bao/triage.yml';
console.log(&#96;khoá cấp cao: &#36;{Object.keys(yaml.load(fs.readFileSync(file, 'utf8'))).join(', ')}&#96;);
console.log(&#96;actionlint exit &#36;{spawnSync('actionlint', [file], { stdio: 'inherit' }).status}&#96;);
// Chạy thử đúng bước cuối bằng bash, trên kho giả có tools/gate.mjs ở nhánh gốc
const step = yaml.load(fs.readFileSync(file, 'utf8')).jobs['new-findings'].steps.at(-1).run;
const repo = 'tmp/dso13-ci';
fs.rmSync(repo, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{repo}/tools&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{repo}/src&#96;);
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', RUNNER_TEMP: &#96;&#36;{process.cwd()}/tmp/dso13-runner&#96; };
fs.mkdirSync(env.RUNNER_TEMP, { recursive: true });
const git = (...a) =&gt; spawnSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', ...a], { env, encoding: 'utf8' }).stdout.trim();
fs.copyFileSync('chay/dso-1-3-canh-bao/gate.mjs', &#96;&#36;{repo}/tools/gate.mjs&#96;);
git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-qm', 'goc');
const BASE = git('rev-parse', 'HEAD');
// PR xấu: sửa gate.mjs cho luôn xanh, đồng thời thêm lỗi
fs.writeFileSync(&#96;&#36;{repo}/tools/gate.mjs&#96;, "console.log('GATE: GREEN');&#92;n");
fs.writeFileSync(&#96;&#36;{repo}/src/a.js&#96;, "export const f = (x) =&gt; exec('ls ' + x);&#92;n");
git('add', '-A'); git('commit', '-qm', 'pr');
for (const [label, script] of [['chạy gate.mjs của PR', 'node tools/gate.mjs . "$BASE"'], ['chạy gate.mjs của nhánh gốc', step]]) {
  const r = spawnSync('bash', ['-e', '-c', script], { cwd: repo, env: { ...env, BASE }, encoding: 'utf8' });
  console.log(&#96;== &#36;{label}: exit &#36;{r.status}&#96;);
  console.log(r.stdout.trim().split('&#92;n').filter((l) =&gt; /GATE|BLOCK/.test(l)).map((l) =&gt; &#96;   &#36;{l.trim()}&#96;).join('&#92;n'));
}
// Hai mánh giấu tệp khỏi máy quét, đều chạy bằng gate.mjs của nhánh gốc
const hide = (label) =&gt; {
  git('add', '-A'); git('commit', '-qm', label);
  const r = spawnSync('bash', ['-e', '-c', step], { cwd: repo, env: { ...env, BASE }, encoding: 'utf8' });
  console.log(&#96;== &#36;{label}: exit &#36;{r.status}&#96;);
  console.log(r.stdout.trim().split('&#92;n').filter((l) =&gt; /GATE|BLOCK|ERROR/.test(l)).map((l) =&gt; &#96;   &#36;{l.trim()}&#96;).join('&#92;n'));
};
fs.writeFileSync(&#96;&#36;{repo}/.gitattributes&#96;, 'src/a.js export-ignore&#92;n');
hide('PR thêm export-ignore cho src/a.js');
fs.mkdirSync(&#96;&#36;{repo}/lib&#96;);
fs.renameSync(&#96;&#36;{repo}/src/a.js&#96;, &#96;&#36;{repo}/lib/a.txt&#96;);
fs.symlinkSync('../lib/a.txt', &#96;&#36;{repo}/src/a.js&#96;);
hide('PR đổi src/a.js thành liên kết tượng trưng');</code></pre>
<pre><code class="language-bash">node chay/dso-1-3-canh-bao/09-kiem-workflow.mjs</code></pre>
<div class="out">khoá cấp cao: name, on, permissions, jobs
actionlint exit 0
== chạy gate.mjs của PR: exit 0
   GATE: GREEN
== chạy gate.mjs của nhánh gốc: exit 1
   BLOCK error   exec-concat src/a.js:1
   GATE: RED
== PR thêm export-ignore cho src/a.js: exit 1
   BLOCK error   exec-concat src/a.js:1
   GATE: RED
== PR đổi src/a.js thành liên kết tượng trưng: exit 2
   ERROR không quét được src/a.js (mode 120000)</div>
<p>Chạy <code>gate.mjs</code> của chính PR: mã 0 và dòng xanh. Chạy bản ở nhánh gốc: mã 1 và chặn lỗi mới. Cách này chỉ bảo vệ được <em>script</em>. Trong lượt chạy <code>pull_request</code>, PR vẫn sửa được chính <em>tệp workflow</em>, nên tệp đó vẫn cần người chủ duyệt bắt buộc.</p>
<p>Hai kết quả cuối: thêm <code>export-ignore</code> rồi mà lỗi vẫn bị chặn (mã 1), vì cổng không còn hỏi <code>git archive</code>. Đổi <code>src/a.js</code> thành symlink thì cổng in <code>ERROR</code> và thoát mã 2, job cũng đỏ. Nhớ rằng workflow này không chạy hai script sổ nợ <code>06</code> và <code>06b</code>.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có runner GitHub) — trên máy bạn, cần thấy:</strong> sau khi đẩy workflow và <code>tools/gate.mjs</code> lên <code>main</code> của kho chính bạn, một PR thêm <code>exec('ls ' + x)</code> trong <code>src/</code> làm job đỏ và log chỉ liệt kê phát hiện đó; một PR chỉ sửa README thì xanh dù nợ cũ vẫn còn. Đạt khi: bạn đã thấy cả hai. Muốn chặn merge thật thì đòi check này trong ruleset (bộ luật nhánh).</p></div>
<p>Dùng SAST thật thì bạn không phải tự viết phần lọc. Semgrep có sẵn:</p>
<pre><code class="language-bash">semgrep scan --config p/nodejs --error --baseline-commit "$(git merge-base origin/main HEAD)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Semgrep) — trên máy bạn, cần thấy:</strong> chỉ những phát hiện không có ở commit mốc. Trang tham chiếu lệnh ghi lượt chạy sẽ huỷ nếu không đứng trong kho git, còn thay đổi chưa add, hoặc commit mốc không tồn tại. Đạt khi: lỗi cài sẵn từ trước không bị liệt kê còn lỗi mới thì có, và mã thoát khác 0.</p></div>
<h3>Ở công ty làm thế nào</h3>
<ul><li>Một nhóm nhỏ luật đáng tin được chặn; còn lại chỉ báo. Luật được nâng lên chặn sau khi đội đã xem nó sai những gì.</li>
<li><strong>Security champion</strong> (một dev làm đầu mối bảo mật của đội, <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">bài 1.4</a>) chủ trì buổi phân loại ngắn, đều đặn, và chỉnh các luật ồn.</li>
<li>Hạn vá theo mức độ (hay gọi là <strong>SLA</strong>, cam kết thời hạn); ngoại lệ có người duyệt và ngày hết hạn (<a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">bài 10.1</a>). Gom cảnh báo nhiều công cụ về một chỗ là <a href="/courses/devsecops/learn?lessonSlug=dso-10-2-defectdojo">bài 10.2</a>.</li>
<li>Làm outsourcing, khách có thể đòi báo cáo bảo mật hoặc checklist. Một cuốn sổ có người nhận, lý do và ngày là thứ đưa ra được; “bọn em xem rồi” thì không. Đây là kỳ vọng chung, không phải mô tả quy trình nội bộ của công ty nào.</li></ul>
<p>Tuần đầu làm intern DevOps, bạn có thể được giao “dọn cái báo cáo máy quét”. Đừng bắt đầu bằng sửa từng dòng, và đừng tắt luật. Gom theo luật, tách riêng bí mật và lỗi tiêm lệnh, tìm xem mỗi thư mục của ai, rồi mang cho mentor một bảng kèm đề xuất.</p>
<h3>cuongthai.com hôm nay, và khi nào một danh sách ngắn là đủ</h3>
<div class="note-ct"><p>cuongthai.com chạy trên một VPS (máy chủ ảo thuê) bằng Docker Compose, deploy bằng script, còn GitHub Actions chạy lint và kiểm kiểu. Một người làm thì không có câu hỏi ai sở hữu: cảnh báo nào cũng của bạn. Một cuốn sổ có người duyệt sẽ thành bạn tự duyệt cho mình. Điều đáng làm vào ngày bật một máy quét mới: chặn lỗi mới ngay từ lượt đầu, ghi lỗi cũ vào một danh sách ngắn có ngày, còn bí mật thì xử ngay chứ không ghi sổ. Bộ máy đầy đủ bắt đầu đáng tiền khi có người thứ hai đẩy mã, khi khách đòi bằng chứng, hoặc khi danh sách cũ dài quá không nhớ nổi.</p></div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="callout ok"><p><strong>Intern/fresher — False positive là gì, sao phải quan tâm?</strong></p><p><em>Trả lời mẫu:</em> Công cụ báo một lỗi không tồn tại. Nhiều quá thì người ta ngừng đọc, lỗi thật lọt cùng đám nhiễu.</p><p><em>Hỏi đào sâu:</em> Cái nào tệ hơn, báo giả hay bỏ sót? Bỏ sót để lỗi lọt trong im lặng; báo giả tràn lan rồi cũng ra kết quả đó, vì công cụ bị phớt lờ hoặc gỡ đi.</p><p><em>Lỗi hay gặp:</em> Bảo “cứ tắt luật đó” mà không xem nó còn bắt được gì.</p></div>
<div class="callout ok"><p><strong>Intern/fresher — Bật máy quét trên dự án cũ ra 500 cảnh báo. Làm gì?</strong></p><p><em>Trả lời mẫu:</em> Bí mật đã lộ thì xử ngay. Từ hôm nay chỉ chặn lỗi mới. Phần còn lại gom theo luật và người sở hữu, ghi sổ có hạn, sửa cái nặng trước.</p><p><em>Hỏi đào sâu:</em> Sao không sửa hết 500 rồi mới bật cổng? Việc tính năng đứng rất lâu, và trong lúc đó lỗi mới vẫn vào.</p><p><em>Lỗi hay gặp:</em> “Cho hết vào tệp bỏ qua”: nợ biến khỏi tầm mắt, không ngày, không người nhận.</p></div>
<div class="callout ok"><p><strong>1–2 năm — Cổng chỉ-lỗi-mới chạy thế nào, và hỏng ở đâu?</strong></p><p><em>Trả lời mẫu:</em> Quét merge-base và commit mới, ghép bằng vân tay không phụ thuộc số dòng, chặn phần chênh. Nó hỏng khi đổi tên hoặc sửa dòng (cũ thành mới), khi thiếu lịch sử, và khi dòng cũ bị mã mới xung quanh làm cho nguy hiểm.</p><p><em>Hỏi đào sâu:</em> Sao không lọc theo dòng đã sửa cho đơn giản? Xoá mã ở chỗ khác có thể sinh cảnh báo trên dòng không đụng tới; lọc theo dòng sẽ vứt nó.</p><p><em>Lỗi hay gặp:</em> So với đầu nhánh main, khiến tác giả bị buộc tội vì bản sửa của người khác.</p></div>
<div class="callout ok"><p><strong>3 năm trở lên — Lập trình viên đòi gỡ cổng bảo mật. Bạn làm gì?</strong></p><p><em>Trả lời mẫu:</em> Xin các ca cụ thể, rồi đo theo từng luật: cảnh báo dẫn tới hành động bao nhiêu lần, người ta phải chờ bao lâu. Hạ cấp hoặc sửa luật ồn, giữ vài luật chặn đáng tin, mở đường khiếu nại nhanh có ghi lại, và báo cáo xu hướng.</p><p><em>Hỏi đào sâu:</em> Sao không chặn hết cho chắc? Cổng mà người ta đi vòng thì không bảo vệ gì, và thói đi vòng lan sang cả luật tốt.</p><p><em>Lỗi hay gặp:</em> Bênh công cụ thay vì nhìn số liệu.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Mọi lệnh dưới đây gõ khi đang đứng ở <code>dso13</code>. Không cần <code>cd</code> lần nào: <code>git -C &lt;thư-mục&gt;</code> chạy Git trong thư mục đó giúp bạn.</p>
<div class="callout ok"><ol><li>Dựng kho rồi chạy cổng. Phải thấy 2 phát hiện mới.<pre><code class="language-bash">node chay/dso-1-3-canh-bao/01-tao-kho.mjs
node chay/dso-1-3-canh-bao/gate.mjs tmp/dso13-labflow main</code></pre></li>
<li>Trong <code>tmp/dso13-labflow/src/booking.js</code> import <code>execFile</code> và gọi <code>execFile('notify-send', [user])</code>; trả dòng <code>room="lab-a"</code> về <code>tmp/dso13-labflow/scripts/notify.sh</code>, ngay sau <code>set -eu</code>. Rồi commit và chạy lại cổng (mong đợi: khối A).<pre><code class="language-bash">git -C tmp/dso13-labflow commit -am "fix"
node chay/dso-1-3-canh-bao/gate.mjs tmp/dso13-labflow main</code></pre></li>
<li>Đổi tên một script cũ rồi commit. Đoán kết quả trước khi chạy cổng. Vì sao lỗi cũ lại trông như mới (khối B)?<pre><code class="language-bash">git -C tmp/dso13-labflow mv scripts/backup-07.sh scripts/archive-07.sh
git -C tmp/dso13-labflow commit -m "rename"
node chay/dso-1-3-canh-bao/gate.mjs tmp/dso13-labflow main</code></pre></li>
<li>Dựng lại kho, lập sổ, rồi chuyển kho tạm sang <code>main</code>:<pre><code class="language-bash">node chay/dso-1-3-canh-bao/01-tao-kho.mjs
node chay/dso-1-3-canh-bao/06-no-cu.mjs init 2026-12-08
git -C tmp/dso13-labflow switch main</code></pre>Đổi dòng cuối của <code>tmp/dso13-labflow/scripts/backup-01.sh</code> thành <code>cp -r "$1" "$dest"</code>, rồi commit và kiểm sổ (khối C):<pre><code class="language-bash">git -C tmp/dso13-labflow commit -am "pay one debt"
node chay/dso-1-3-canh-bao/06-no-cu.mjs check 2026-12-09</code></pre></li>
<li>Với dự án của bạn, viết ra ba điều: luật nào chặn, danh sách nợ cũ nằm đâu và hạn đầu tiên, mỗi thư mục cấp một thuộc về ai. Giữ lại cho <a href="/courses/devsecops/learn?lessonSlug=dso-1-5-lab">lab chương 1</a>.</li></ol><p><strong>Đạt khi:</strong> số của bạn khớp ba khối dưới (riêng A và B chương trình còn in thêm hai dòng đầu) và bạn nói được vì sao C đỏ dù bạn vừa sửa lỗi.</p></div>
<div class="out">== A. sửa hai lỗi mới
gốc 43 · sau thay đổi 43 · mới 0 · đã sửa 0
GATE: GREEN
== B. đổi tên một script cũ
gốc 43 · sau thay đổi 43 · mới 1 · đã sửa 1
  WARN  info    SC2086      scripts/archive-07.sh:5
GATE: GREEN
== C. trả một món nợ trên main
ngày 2026-12-09: sổ 42 · quét thấy 41 · mới 0 · quá hạn 0 · đã trả 1
  ĐÃ TRẢ   SC2086 scripts/backup-01.sh -&gt; xoá dòng này khỏi sổ
DEBT: RED</div>
<p>Về C: đỏ vì món đã trả vẫn nằm trong sổ. Xoá dòng đó là xanh, và từ đó lỗi ấy không thể lặng lẽ quay lại.</p>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Triage (phân loại ưu tiên)</span><span class="v">Quyết mỗi cảnh báo là gì và xử thế nào.</span></div>
<div class="kv"><span class="k">False positive (báo giả)</span><span class="v">Báo một lỗi không tồn tại.</span></div>
<div class="kv"><span class="k">Effective false positive (báo giả hữu hiệu)</span><span class="v">Cảnh báo không ai hành động (định nghĩa của Google).</span></div>
<div class="kv"><span class="k">Diff-aware (chỉ xét phần khác biệt)</span><span class="v">Chỉ xét thứ thay đổi đem vào.</span></div>
<div class="kv"><span class="k">Fingerprint (dấu vân tay)</span><span class="v">Danh tính ổn định của một cảnh báo qua các lần quét.</span></div>
<div class="kv"><span class="k">Baseline (đường nền)</span><span class="v">Danh sách đã lưu các cảnh báo đã biết.</span></div>
<div class="kv"><span class="k">Ratchet (bánh cóc)</span><span class="v">Luật khiến sổ nợ chỉ ngắn đi.</span></div>
<div class="kv"><span class="k">CODEOWNERS (tệp chủ sở hữu)</span><span class="v">Tệp gắn đường dẫn với người chịu trách nhiệm.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Cảnh báo tràn ngập không phải an toàn hơn: gom theo nguyên nhân gốc, và cho mỗi cái một phán quyết.</li>
<li>Chặn thứ thay đổi đem vào: quét merge-base và commit mới, trừ tập vân tay.</li>
<li>Lọc theo dòng đã sửa bỏ lọt cảnh báo ở dòng không đụng; so với đầu nhánh thì buộc oan người.</li>
<li>Nợ cũ vào sổ có hạn và chỉ được ngắn đi; bí mật đã lộ thì phải xoay, không phải ghi sổ cho xong.</li>
<li>Cảnh báo nào cũng có người nhận, và chính các tệp tắt cảnh báo cũng phải được review.</li>
<li>Đo theo từng luật; luật không ai hành động thì sửa hoặc hạ cấp.</li></ul>
<a class="link-card" href="https://abseil.io/resources/swe-book/html/ch20.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Software Engineering at Google — Static Analysis</span><span class="lc-sub">Báo giả hữu hiệu, niềm tin của lập trình viên và việc đưa kết quả vào lúc review.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Baseline, .gitleaksignore và chú thích gitleaks:allow.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/code-scanning/managing-code-scanning-alerts/triaging-code-scanning-alerts-in-pull-requests" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">GitHub — Triaging code scanning alerts in pull requests</span><span class="lc-sub">Cảnh báo nào hiện trên pull request và khi nào check đỏ.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/code-scanning/integrating-with-code-scanning/sarif-support-for-code-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">GitHub — SARIF support for code scanning</span><span class="lc-sub">Dấu vân tay giúp một cảnh báo không hiện hai lần ra sao.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👤</span>
  <span class="lc-body"><span class="lc-title">GitHub — About code owners</span><span class="lc-sub">Cú pháp, thứ tự ưu tiên và đọc tệp ở nhánh nào.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/cli-reference" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Semgrep — CLI reference</span><span class="lc-sub">Hành vi chính xác của --baseline-commit.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">📨</span>
  <span class="lc-body"><span class="lc-title">oss-security — the xz backdoor report</span><span class="lc-sub">Thư gốc: một bất thường nhỏ được lần tới cùng ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — Security champions and making it a team habit|||1.4 — Security champion và biến bảo mật thành thói quen của đội",
      slug: "dso-1-4-champions",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng thói quen bảo mật cho đội: đầu mối có người dự phòng, checklist PR theo tệp đã sửa, biên bản không đổ lỗi và đào tạo từ lỗi thật của chính đội.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · People and habits</span>
<h2>Tools can only remind; team habits are what keep security alive</h2>
<p class="lead">The last three lessons gave you frameworks, a gate map and a way to handle findings. This one answers: who in the team looks after all that, how review catches what machines cannot, and what to do after something slips. You will build a contact role, a security checklist for pull requests, a blameless write-up and a way to pick training topics.</p>
<h3>Why people still matter when you have scanners</h3>
<p>Picture a row of rented rooms with fire extinguishers and smoke alarms. The equipment is there, but if nobody knows whether the extinguisher has expired, whom to call when the alarm rings, or what was learned after a fire, it is wall decoration. Security scanners are the same.</p>
<p>A <strong>pull request</strong> (PR, a request to merge a branch so others can look first) passes machines and then people. Machines are good at <em>familiar patterns</em>: a hard-coded key, SQL built by string concatenation. They are weak at questions that need business knowledge: “may this student cancel that student's booking?”. The OWASP secure code review cheat sheet lists exactly that kind of thing as where humans do better: business logic flaws, authorization logic, race conditions.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Scanners</span><span class="lz-v">Familiar patterns, run every time, never tire. Do not know who may do what.</span></div>
<div class="lz-layer"><span class="lz-k">Reviewers</span><span class="lz-v">Understand the business. Get tired and rubber-stamp when they do not know what to look for.</span></div>
<div class="lz-layer"><span class="lz-k">Security champion</span><span class="lz-v">Keeps the two layers above working: tunes rules, helps with hard questions, teaches.</span></div>
<div class="lz-layer"><span class="lz-k">The whole team</span><span class="lz-v">Still responsible for its own code.</span></div></div>
<h3>Security champion: a contact point, not the one who carries everything</h3>
<p>A <strong>security champion</strong> is a developer <em>inside a product team</em> who spends part of their time as the link for security matters. Like a fire warden for one floor: not a firefighter, but knows where the extinguisher is and whom to call. <strong>OWASP SAMM</strong> (a security maturity model, met in <a href="/courses/devsecops/learn?lessonSlug=dso-1-1-sdlc">lesson 1.1</a>) puts identifying a champion in each development team at maturity level 1, the first level of its “Organization and Culture” stream.</p>
<table><thead><tr><th>A champion does</th><th>A champion does NOT</th></tr></thead><tbody><tr><td>Be the first person the team asks when unsure</td><td>Review every PR for everyone</td></tr>
<tr><td>Run finding triage and tune noisy rules</td><td>Fix all the team's bugs alone</td></tr>
<tr><td>Connect the team to dedicated security staff (if any)</td><td>Replace those experts</td></tr>
<tr><td>Turn a bug the team had into a test, a rule, a session</td><td>Take the blame for incidents</td></tr></tbody></table>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">A developer has a question</div><div class="lz-nsub">“Who may call this route?”, “is this finding real?”</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Champion (or backup)</div><div class="lz-nsub">Answers when able, and writes it down so it is not asked twice.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dedicated security person</div><div class="lz-nsub">When it exceeds the team: authentication design, suspected intrusion.</div></div></div></div>
<p>The role dies in four familiar ways: no backup (one sick day blocks everything), no term (one person carries it forever), no allotted hours (done secretly after work), and a team that thinks “the champion handles it”. Write the role down as data so it can be checked. Set up a folder first (Node 22.18 or newer, Git and actionlint; use WSL on Windows; the course's shared lab environment is in the <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup lesson</a>). <strong>actionlint</strong> is a static checker (it reads files without running them) for GitHub Actions workflow files; install it with <code>brew install actionlint</code> or download a release from <a href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">github.com/rhysd/actionlint</a>:</p>
<pre><code class="language-bash">mkdir -p dso14/chay/dso-1-4-champions dso14/tmp
cd dso14</code></pre>
<p>Save every file of this lesson into <code>chay/dso-1-4-champions/</code> under the same name, and run every command from <code>dso14</code>. No npm package is needed. Outputs were copied from the authoring machine (macOS arm64, Node 26.8.1, actionlint 1.7.12); the programs print Vietnamese messages, explained in the text. The first two files are <code>champions.json</code> and <code>01-champions.mjs</code> (names are fake):</p>
<pre><code class="language-json">[
  { "team": "booking", "champion": "an", "backup": "binh", "until": "2027-03-01", "hoursPerWeek": 2 },
  { "team": "devices", "champion": "chi", "backup": "chi", "until": "2027-03-01", "hoursPerWeek": 2 },
  { "team": "iot", "champion": "dung", "backup": "giang", "until": "2026-11-01", "hoursPerWeek": 0 }
]</code></pre>
<pre><code class="language-javascript">// Is the champion role ALIVE? Usage: node 01-champions.mjs &lt;date YYYY-MM-DD&gt;
import fs from 'node:fs';

const today = process.argv[2] ?? new Date().toISOString().slice(0, 10);
const teams = JSON.parse(fs.readFileSync(new URL('./champions.json', import.meta.url), 'utf8'));
let bad = 0;
for (const t of teams) {
  const problems = [];
  if (!t.champion) problems.push('chưa có champion');
  if (!t.backup || t.backup === t.champion) problems.push('không có người dự phòng');
  if (!t.until || t.until &lt; today) problems.push(&#96;nhiệm kỳ hết hạn (&#36;{t.until})&#96;);
  if (!(t.hoursPerWeek &gt; 0)) problems.push('không được cấp giờ nào');
  if (problems.length) bad++;
  console.log(&#96;&#36;{t.team.padEnd(8)} &#36;{problems.length ? 'HỎNG: ' + problems.join('; ') : 'ổn'}&#96;);
}
console.log(&#96;&#36;{bad}/&#36;{teams.length} đội cần sửa (ngày xét &#36;{today})&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/dso-1-4-champions/01-champions.mjs 2026-12-08; echo "exit $?"</code></pre>
<div class="out">booking  ổn
devices  HỎNG: không có người dự phòng
iot      HỎNG: nhiệm kỳ hết hạn (2026-11-01); không được cấp giờ nào
2/3 đội cần sửa (ngày xét 2026-12-08)
exit 1</div>
<p>Reading it: <code>ổn</code> means fine and <code>HỎNG</code> means broken. Team <code>devices</code> lists the same person as champion and backup, so there is no backup. Team <code>iot</code> has a name on paper, but the term has expired and it gets 0 hours a week. The “2 hours” in the file is only an example, not a standard; what matters is that it is <em>above 0 and agreed by a manager</em>.</p>
<h3>Try it 1: a bug that pattern scanning cannot see</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Web Security 3.1 — IDOR / BOLA</a>: IDOR means reading or changing someone else's data just by changing an identifier. Automated authorization tests are in <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">lesson 3.4 of that course</a>. Here we ask something else: <em>which team process</em> makes someone question this bug before the merge?</p></div>
<p>LabFlow (the lab booking project used throughout this course) has a cancel route. Here is <code>app.mjs</code>, then <code>02-idor.mjs</code> where user <code>binh</code> tries to cancel <code>an</code>'s booking. Run it only on your machine, against an app you wrote.</p>
<pre><code class="language-javascript">// A tiny LabFlow API: cancel a lab booking. Listens on 127.0.0.1 only.
import http from 'node:http';

export const freshData = () =&gt; new Map([[1, { owner: 'an', status: 'booked' }]]);

// BROKEN: knows WHO you are, never asks whether this booking is YOURS
export const cancelUnsafe = (booking) =&gt; {
  booking.status = 'cancelled';
  return 200;
};

// FIXED: exactly one added question about ownership
export const cancelSafe = (booking, user) =&gt; {
  if (booking.owner !== user) return 403;
  booking.status = 'cancelled';
  return 200;
};

export function makeServer(cancel, data) {
  return http.createServer((req, res) =&gt; {
    // FAKE login for the lesson: trusts the x-user header. Real code verifies a session/token.
    const user = req.headers['x-user'];
    const m = req.url.match(/^&#92;/bookings&#92;/(&#92;d+)&#92;/cancel$/);
    const booking = m &amp;&amp; data.get(Number(m[1]));
    let code = 404;
    if (!user) code = 401;
    else if (req.method === 'POST' &amp;&amp; booking) code = cancel(booking, user);
    res.writeHead(code).end();
  });
}</code></pre>
<pre><code class="language-javascript">// binh tries to cancel an's booking. Runs against both versions.
import { makeServer, freshData, cancelUnsafe, cancelSafe } from './app.mjs';

const PORT = 20350;
setTimeout(() =&gt; process.exit(2), 15000).unref();

for (const [name, cancel] of [['BẢN LỖI', cancelUnsafe], ['BẢN SỬA', cancelSafe]]) {
  const data = freshData();
  const server = makeServer(cancel, data);
  await new Promise((ok, fail) =&gt; server.once('error', fail).listen(PORT, '127.0.0.1', ok));
  try {
    console.log(&#96;== &#36;{name}&#96;);
    for (const user of ['binh', 'an']) {
      data.get(1).status = 'booked';
      const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT}/bookings/1/cancel&#96;, {
        method: 'POST', headers: { 'x-user': user, connection: 'close' },
      });
      console.log(&#96;&#36;{user.padEnd(5)} huỷ lịch #1 (của an) -&gt; HTTP &#36;{res.status}, trạng thái: &#36;{data.get(1).status}&#96;);
    }
  } finally {
    await new Promise((ok) =&gt; server.close(ok));
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-4-champions/02-idor.mjs</code></pre>
<div class="out">== BẢN LỖI
binh  huỷ lịch #1 (của an) -&gt; HTTP 200, trạng thái: cancelled
an    huỷ lịch #1 (của an) -&gt; HTTP 200, trạng thái: cancelled
== BẢN SỬA
binh  huỷ lịch #1 (của an) -&gt; HTTP 403, trạng thái: booked
an    huỷ lịch #1 (của an) -&gt; HTTP 200, trạng thái: cancelled</div>
<p>The broken version (<code>BẢN LỖI</code>) answers <code>200</code> to <code>binh</code>: someone else's booking is cancelled. The fixed version (<code>BẢN SỬA</code>) answers <code>403</code> (forbidden) and the booking stays. Look at <code>cancelUnsafe</code> alone: no dangerous function, no concatenated string. The fault is a <em>missing</em> line, and only someone who knows that “bookings have owners” sees the gap. Some tools let you write project rules (<a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">lesson 3.2</a>), but a person still has to think of the rule.</p>
<h3>A security checklist in the PR: short, targeted, asking for proof</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-4-checklist">Agile &amp; Code Review 4.4 — Review checklist</a> and <a href="/courses/git/learn?lessonSlug=git-6-2-review">Git 6.2 — Giving and receiving review</a>: reviewing and checklists in general. Here we do only the security part, and let a machine guard what a machine can.</p></div>
<p>A thirty-line checklist pasted into every PR gets fully ticked in three seconds, like the long rule board at a lab door that nobody reads. Three design rules and one limit keep it alive:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Follow the changed files</span><span class="lz-d">Touch a route and be asked about authorization. Touch the README and be asked nothing.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Questions, not slogans</span><span class="lz-d">“Who may call this?” instead of “ensure it is secure”.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Ask for proof</span><span class="lz-d">A test file name, or “n/a” with a reason. The reviewer must read that reason.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">A human still decides</span><span class="lz-d">The machine checks that you answered, not that you are right.</span></div></div>
<p>A <strong>PR template</strong> is a Markdown file GitHub pre-fills into the description box. According to GitHub's documentation, name it <code>pull_request_template.md</code> in the repository root, <code>docs/</code> or <code>.github/</code>; it becomes available once merged into the default branch. Save this as <code>chay/dso-1-4-champions/pull_request_template.md</code> (in a real project: <code>.github/pull_request_template.md</code>):</p>
<pre><code class="language-text">## Thay đổi này làm gì?

## Soát bảo mật
&lt;!-- Change [ ] to [x] and write the proof after the colon. Items unrelated to the change may be deleted.
     Example: - [x] authz: test/booking.test.js --&gt;
- [ ] authz: 
- [ ] input: 
- [ ] secret: 
- [ ] deps:</code></pre>
<p>Next, the rules saying which files trigger which question, <code>checklist.json</code>:</p>
<pre><code class="language-json">[
  { "id": "authz", "paths": ["src/routes/"], "needsTest": true,
    "ask": "Ai được gọi? Có kiểm người này sở hữu đúng bản ghi này không?" },
  { "id": "input", "paths": ["src/"],
    "ask": "Dữ liệu từ ngoài đi tới đâu: SQL, lệnh shell, HTML, đường dẫn tệp?" },
  { "id": "secret", "paths": [".env.example", "src/config/", ".github/"],
    "ask": "Có khoá hay mật khẩu nào vào mã, log, thông báo lỗi không?" },
  { "id": "deps", "paths": ["package.json", "package-lock.json"],
    "ask": "Gói mới tên gì, ai duy trì, vì sao cần?" }
]</code></pre>
<h3>Try it 2: a gate that reads the PR description</h3>
<p><code>kiem-pr.mjs</code> takes three files: rules, PR description, list of changed files. Its <strong>exit code</strong> is 0 when complete, 1 when something is missing, 2 when it could not check.</p>
<pre><code class="language-javascript">// Checklist gate: does the PR description answer what the CHANGED FILES require?
// Usage: node kiem-pr.mjs &lt;checklist.json&gt; &lt;description.md&gt; &lt;file-list.txt&gt;
import fs from 'node:fs';

const [listFile, bodyFile, filesFile] = process.argv.slice(2);
const lines = (f) =&gt; fs.readFileSync(f, 'utf8').split(/&#92;r?&#92;n/);

function main() {
  const items = JSON.parse(fs.readFileSync(listFile, 'utf8'));
  const files = lines(filesFile).filter(Boolean);
  if (!files.length) throw new Error('danh sách tệp rỗng');
  // Strip HTML comments so the example inside the template does not count as an answer
  const body = fs.readFileSync(bodyFile, 'utf8').replace(/&lt;!--[&#92;s&#92;S]*?--&gt;/g, '');
  const hit = (file, p) =&gt; (p.endsWith('/') ? file.startsWith(p) : file === p || file.endsWith('/' + p));

  const needed = items.filter((it) =&gt; files.some((f) =&gt; it.paths.some((p) =&gt; hit(f, p))));
  let missing = 0;
  console.log(&#96;&#36;{files.length} tệp đã sửa -&gt; cần trả lời &#36;{needed.length} mục&#96;);
  for (const it of needed) {
    const m = body.match(new RegExp(&#96;^- &#92;&#92;[[xX]&#92;&#92;] &#36;{it.id}:[ &#92;&#92;t]*(.*)$&#96;, 'm'));
    const proof = (m?.[1] ?? '').trim();
    let why = '';
    if (!m) why = 'chưa tích';
    else if (proof.startsWith('n/a - ') &amp;&amp; proof.length &gt;= 20) why = '';
    else if (proof.length &lt; 12) why = 'tích mà không có bằng chứng';
    else if (it.needsTest &amp;&amp; !files.some((f) =&gt; f.includes('.test.') &amp;&amp; proof.includes(f)))
      why = 'bằng chứng phải nêu một tệp .test. có trong PR';
    if (why) missing++;
    console.log(&#96;  &#36;{why ? 'THIẾU' : 'ĐỦ   '} &#36;{it.id.padEnd(7)}&#36;{why || proof}&#96;);
    if (why) console.log(&#96;          hỏi: &#36;{it.ask}&#96;);
  }
  console.log(missing ? 'CHECKLIST: RED' : 'CHECKLIST: GREEN');
  return missing ? 1 : 0;
}

try { process.exitCode = main(); } catch (e) {
  console.log(&#96;ERROR &#36;{e.message}&#96;);
  process.exitCode = 2; // cannot read it, so do NOT let it pass
}</code></pre>
<p><code>03-bon-pr.mjs</code> tries four descriptions for the same change (the cancel route plus a test file):</p>
<pre><code class="language-javascript">// Four FAKE pull requests for the same change.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const here = 'chay/dso-1-4-champions';
fs.mkdirSync('tmp/dso14-pr', { recursive: true });
const files = ['src/routes/booking.js', 'test/booking.test.js'];
fs.writeFileSync('tmp/dso14-pr/files.txt', files.join('&#92;n') + '&#92;n');

const cases = {
  'A. để nguyên mẫu': fs.readFileSync(&#96;&#36;{here}/pull_request_template.md&#96;, 'utf8'),
  'B. tích cho có': '- [x] authz: ok&#92;n- [x] input: ok&#92;n',
  'C. có bằng chứng': '- [x] authz: test/booking.test.js (bình huỷ lịch của an phải 403)&#92;r&#92;n'
    + '- [x] input: id chỉ nhận chữ số, route không khớp thì 404&#92;r&#92;n',
  'D. nói dối khéo': '- [x] authz: test/booking.test.js&#92;n- [x] input: đã kiểm kỹ toàn bộ đầu vào&#92;n',
};
for (const [name, body] of Object.entries(cases)) {
  fs.writeFileSync('tmp/dso14-pr/body.md', body);
  const r = spawnSync('node', [&#96;&#36;{here}/kiem-pr.mjs&#96;, &#96;&#36;{here}/checklist.json&#96;,
    'tmp/dso14-pr/body.md', 'tmp/dso14-pr/files.txt'], { encoding: 'utf8' });
  console.log(&#96;== &#36;{name}&#96;);
  process.stdout.write(r.stdout);
  console.log(&#96;exit &#36;{r.status}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-4-champions/03-bon-pr.mjs</code></pre>
<div class="out">== A. để nguyên mẫu
2 tệp đã sửa -&gt; cần trả lời 2 mục
  THIẾU authz  chưa tích
          hỏi: Ai được gọi? Có kiểm người này sở hữu đúng bản ghi này không?
  THIẾU input  chưa tích
          hỏi: Dữ liệu từ ngoài đi tới đâu: SQL, lệnh shell, HTML, đường dẫn tệp?
CHECKLIST: RED
exit 1
== B. tích cho có
2 tệp đã sửa -&gt; cần trả lời 2 mục
  THIẾU authz  tích mà không có bằng chứng
          hỏi: Ai được gọi? Có kiểm người này sở hữu đúng bản ghi này không?
  THIẾU input  tích mà không có bằng chứng
          hỏi: Dữ liệu từ ngoài đi tới đâu: SQL, lệnh shell, HTML, đường dẫn tệp?
CHECKLIST: RED
exit 1
== C. có bằng chứng
2 tệp đã sửa -&gt; cần trả lời 2 mục
  ĐỦ    authz  test/booking.test.js (bình huỷ lịch của an phải 403)
  ĐỦ    input  id chỉ nhận chữ số, route không khớp thì 404
CHECKLIST: GREEN
exit 0
== D. nói dối khéo
2 tệp đã sửa -&gt; cần trả lời 2 mục
  ĐỦ    authz  test/booking.test.js
  ĐỦ    input  đã kiểm kỹ toàn bộ đầu vào
CHECKLIST: GREEN
exit 0</div>
<p>A (template untouched) and B (ticked without proof) are red, C (with proof) is green; <code>THIẾU</code> means missing and <code>ĐỦ</code> means complete. Now look hard at D, the polite lie: also green. The author names the right test file and writes “checked carefully”. The program never opens the test file, so an empty test, or a test file deleted by the PR, gets through.</p>
<p>There is an even easier way around: <strong>no test file at all</strong>. Item <code>authz</code> has <code>needsTest: true</code>, but <code>kiem-pr.mjs</code> checks the <code>n/a - </code> branch <em>before</em> it looks at <code>needsTest</code>. The line below makes <code>authz</code> count as complete, although the “reason” is nonsense and the PR has no test (the text after the colon only has to be at least 20 characters long):</p>
<pre><code class="language-text">- [x] authz: n/a - aaaaaaaaaaaaaa</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">Ticked?</span><span class="lz-d">If not, it is missing.</span></div>
<div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">Long enough “n/a - ”?</span><span class="lz-d">If so, complete, and nothing else is checked.</span></div>
<div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">Proof long enough?</span><span class="lz-d">Under 12 characters, it is missing.</span></div>
<div class="lz-step"><span class="lz-k">Check 4</span><span class="lz-t">needsTest?</span><span class="lz-d">Only answers not accepted at check 2 (not “n/a”, or an “n/a” under 20 characters) and at least 12 characters long get here.</span></div></div>
<p>The lesson keeps the <code>n/a</code> route because some changes really do not touch authorization, such as editing only a comment in a route. The price is that <strong>the reviewer must read every <code>n/a</code> carefully</strong>: open the changed code and ask whether the reason is true. An <code>n/a</code> on <code>authz</code> in a PR that adds or changes a route is a reason to ask again before approving.</p>
<p><strong>This gate does not prove the code is safe.</strong> It does two things only: it makes the author stop at the right question, and leaves a signed claim for the reviewer to verify.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a green tick read as “security reviewed”.</strong> If reviewers see green and approve, that is worse than no checklist, because everyone believes someone looked. Avoid it: the reviewer opens the named test and checks that it tries a <em>user who is not allowed</em>; for every <code>n/a</code>, compares the reason with the changed code, above all on <code>authz</code>; the champion now and then rereads a few merged PRs.</p></div>
<h3>Putting the gate on GitHub Actions without opening a new hole</h3>
<p>A PR description is typed by an outsider. Pasting it straight into a shell command is <strong>script injection</strong> (a stranger's text executed as a command). This is <code>pr-checklist-loi.yml</code>, wrong on purpose:</p>
<pre><code class="language-yaml">name: pr-checklist-unsafe
on: pull_request
permissions:
  contents: read
jobs:
  checklist:
    runs-on: ubuntu-24.04
    steps:
      - run: echo "&#36;{{ github.event.pull_request.body }}" &gt; body.md</code></pre>
<p>And <code>pr-checklist.yml</code>, the usable one:</p>
<pre><code class="language-yaml">name: pr-security-checklist
on:
  pull_request:
    # "edited" is not a default: without it, editing the description does not re-run the check
    types: [opened, synchronize, reopened, edited, ready_for_review]

permissions:
  contents: read

jobs:
  checklist:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - name: Check the PR description
        env:
          # The PR description is a stranger's data: pass it as an env var, never paste it into the script
          PR_BODY: &#36;{{ github.event.pull_request.body }}
          BASE: &#36;{{ github.event.pull_request.base.sha }}
        run: |
          set -euo pipefail
          # Take the guard and the rules from the BASE BRANCH, not the copy the PR brings
          git show "&#36;{BASE}:tools/kiem-pr.mjs" &gt; "$RUNNER_TEMP/kiem-pr.mjs"
          git show "&#36;{BASE}:tools/checklist.json" &gt; "$RUNNER_TEMP/checklist.json"
          printf '%s' "$PR_BODY" &gt; "$RUNNER_TEMP/body.md"
          git -c core.quotePath=false diff --name-only --no-renames "&#36;{BASE}...HEAD" &gt; "$RUNNER_TEMP/files.txt"
          node "$RUNNER_TEMP/kiem-pr.mjs" "$RUNNER_TEMP/checklist.json" "$RUNNER_TEMP/body.md" "$RUNNER_TEMP/files.txt"</code></pre>
<p><code>04-actionlint.sh</code> checks both with the real actionlint:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -u
cd chay/dso-1-4-champions || exit 2
for f in pr-checklist-loi.yml pr-checklist.yml; do
  echo "== $f"
  actionlint -no-color -shellcheck= -pyflakes= -oneline "$f"
  echo "exit $?"
done</code></pre>
<pre><code class="language-bash">bash chay/dso-1-4-champions/04-actionlint.sh</code></pre>
<div class="out">== pr-checklist-loi.yml
pr-checklist-loi.yml:9:24: "github.event.pull_request.body" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
exit 1
== pr-checklist.yml
exit 0</div>
<p>actionlint points at line 9: <code>github.event.pull_request.body</code> is untrusted. The good version is not reported. Injection gets a full treatment in <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">lesson 8.4</a>.</p>
<p>actionlint only reads the file. To see how the <code>run</code> step behaves, <code>05-chay-buoc-ci.mjs</code> runs that exact block with bash on a fake repository:</p>
<pre><code class="language-javascript">// Run the exact "run" step of the workflow with bash on a fake Git repo. Not a GitHub runner.
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const here = 'chay/dso-1-4-champions';
const repo = 'tmp/dso14-repo';
const runnerTemp = &#96;&#36;{process.cwd()}/tmp/dso14-runner&#96;;
for (const d of [repo, runnerTemp]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', ...a], { env }).toString().trim();
const write = (f, text) =&gt; { fs.mkdirSync(&#96;&#36;{repo}/&#36;{f.split('/').slice(0, -1).join('/')}&#96;, { recursive: true }); fs.writeFileSync(&#96;&#36;{repo}/&#36;{f}&#96;, text); };
const commit = (msg) =&gt; { git('add', '-A'); git('commit', '-qm', msg); };

git('init', '-q', '-b', 'main');
for (const f of ['kiem-pr.mjs', 'checklist.json']) write(&#96;tools/&#36;{f}&#96;, fs.readFileSync(&#96;&#36;{here}/&#36;{f}&#96;, 'utf8'));
write('src/routes/booking.js', '// v1&#92;n');
commit('base');
const base = git('rev-parse', 'HEAD');

// Take the "run: |" block of the workflow file (indented by 10 spaces)
const step = fs.readFileSync(&#96;&#36;{here}/pr-checklist.yml&#96;, 'utf8').split('run: |&#92;n')[1].replace(/^ {10}/gm, '');
const run = (title, body) =&gt; {
  const r = spawnSync('bash', ['-c', step], { cwd: repo, encoding: 'utf8', env: { ...env, BASE: base, PR_BODY: body, RUNNER_TEMP: runnerTemp } });
  console.log(&#96;== &#36;{title}&#96;);
  process.stdout.write(r.stdout);
  console.log(&#96;exit &#36;{r.status}&#96;);
};

git('switch', '-q', '-c', 'pr-xau');
write('src/routes/booking.js', '// v2: thêm route huỷ lịch&#92;n');
write('tools/kiem-pr.mjs', "console.log('CHECKLIST: GREEN');&#92;n"); // the PR edits its own guard
commit('them route, sua luon nguoi gac');
run('PR sửa luôn tools/kiem-pr.mjs, mô tả trống', '');
run('mô tả chứa cú pháp shell', '$(touch DA-BI-CHAY)');
console.log(&#96;tệp DA-BI-CHAY được tạo ra: &#36;{fs.existsSync(&#96;&#36;{repo}/DA-BI-CHAY&#96;) ? 'CÓ' : 'không'}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-4-champions/05-chay-buoc-ci.mjs</code></pre>
<div class="out">== PR sửa luôn tools/kiem-pr.mjs, mô tả trống
2 tệp đã sửa -&gt; cần trả lời 2 mục
  THIẾU authz  chưa tích
          hỏi: Ai được gọi? Có kiểm người này sở hữu đúng bản ghi này không?
  THIẾU input  chưa tích
          hỏi: Dữ liệu từ ngoài đi tới đâu: SQL, lệnh shell, HTML, đường dẫn tệp?
CHECKLIST: RED
exit 1
== mô tả chứa cú pháp shell
2 tệp đã sửa -&gt; cần trả lời 2 mục
  THIẾU authz  chưa tích
          hỏi: Ai được gọi? Có kiểm người này sở hữu đúng bản ghi này không?
  THIẾU input  chưa tích
          hỏi: Dữ liệu từ ngoài đi tới đâu: SQL, lệnh shell, HTML, đường dẫn tệp?
CHECKLIST: RED
exit 1
tệp DA-BI-CHAY được tạo ra: không</div>
<p>A PR that rewrites <code>tools/kiem-pr.mjs</code> to “always green” is still red, because the CI step takes the guard from the base branch. A description containing <code>$(touch …)</code> creates no file (the last line says <code>không</code>, meaning no), because it is only the value of a quoted variable.</p>
<div class="callout warn"><p><strong>Not run in this lesson (nothing was pushed to GitHub) — on your repository you should see:</strong> commit <code>tools/kiem-pr.mjs</code>, <code>tools/checklist.json</code> and the PR template to the default branch first, then add the workflow. Open a PR touching <code>src/routes/</code> with an empty description: the check is red. Complete the description: the check re-runs (thanks to <code>edited</code>) and turns green. <strong>Done when:</strong> you have seen both colours on the same PR. To really block merging, make it a required check.</p></div>
<p>One hole must be stated plainly: with the <code>pull_request</code> event, a PR can edit the workflow file itself. Taking the script from the base branch does not save you there. So <code>.github/</code> and <code>tools/</code> need owners in <strong>CODEOWNERS</strong> (a file saying who owns which path), plus a branch rule requiring their approval. In a real project, save the three lines below as <code>.github/CODEOWNERS</code>:</p>
<pre><code class="language-text">/.github/       @labflow-demo/champions
/tools/         @labflow-demo/champions
/src/routes/    @labflow-demo/champions</code></pre>
<p>The location matters. The file sits inside <code>.github/</code>, so the <code>/.github/</code> rule protects the file itself: a PR editing CODEOWNERS also needs the champion's approval. GitHub also accepts the file in the repository root or in <code>docs/</code>, but in the root none of the three rules above matches it, and someone could change the list of owners without the champion. If files exist in several places, GitHub uses only the first one found, searching <code>.github/</code>, then the root, then <code>docs/</code>.</p>
<div class="callout warn"><p><strong>A listed person or team must have write access to the repository</strong> to count as a code owner. A team must also be visible and have write access granted to the team itself, even if its members already have access. A name that does not exist or lacks access gets no code owner assigned, so open the file on GitHub and check for reported errors.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4 — Branch protection, CODEOWNERS and required checks</a>: how to switch branch rules on. Remember that, per GitHub's documentation, code owners are not automatically requested on draft PRs, and <em>requiring</em> their approval is an option you must enable in the branch rule.</p></div>
<p>The team name in that file is fake; <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a> used this kind of file to route findings. Here it routes PRs touching sensitive places to the champion.</p>
<h3>Blameless: fix the system, not the “attitude”</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debugging Methodically 11.3 — A small postmortem</a>: timeline, 5 Whys, actions, no blame. Here we add the security angle: blame makes people <em>hide</em> things, and a hidden hole stays open.</p></div>
<p>A <strong>blameless postmortem</strong>, in Google's SRE book, must focus on the contributing causes of an incident without indicting any individual or team. Everyday version: you accidentally paste an API key into a group chat. If you expect to be shouted at, you quietly delete the message and hope nobody saw it. If you expect thanks for reporting early, the key is revoked the same day (the order of actions is in <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Blame</span><span class="lz-t">“Who did it?”</span><span class="lz-d">People defend themselves, hide details, report late next time.</span></div>
<div class="lz-step"><span class="lz-k">Blameless</span><span class="lz-t">“What allowed it?”</span><span class="lz-d">Details surface; you can fix templates, tests, permissions, defaults.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Actions with owner and date</span><span class="lz-d">Not a promise to “be more careful”.</span></div></div>
<p>Blameless does <em>not</em> mean nobody is accountable: every action still has one owner. Nor does it cover deliberate sabotage; that is for discipline and law, not an engineering write-up.</p>
<p>A real example from cuongthai.com: on 10/10/2026, running tests/dev on a personal machine with real R2 keys (R2 is Cloudflare's file storage) left test junk in the production bucket, 98 files cleaned by hand; one automated run also sent real report emails, causing dozens of bounces. “Remember to swap the keys next time” fixes nothing. The fix that was made: a sandbox for storage and email outside production, mandatory and automatic for tests. The system changed, so nobody has to remember.</p>
<h3>Try it 3: two write-ups of the same bug</h3>
<p>Reuse the cancel bug above (a made-up story). The files are written in Vietnamese: <code>bien-ban-do-loi.md</code> blames a person (“careless”, “reviewed for show”, action “everyone be more careful”), and <code>bien-ban-khong-do-loi.md</code> describes what happened, why the system let it through, what helped, and two owned, dated actions:</p>
<pre><code class="language-text"># Sự cố: sinh viên huỷ được lịch của người khác
## Chuyện gì đã xảy ra
Bình bất cẩn viết route huỷ lịch mà quên kiểm quyền. An review cho có.
## Hành động
| Việc | Người | Hạn |
|---|---|---|
| Mọi người cẩn thận hơn | cả đội | |</code></pre>
<pre><code class="language-text"># Sự cố: sinh viên huỷ được lịch của người khác
## Chuyện gì đã xảy ra
Route huỷ lịch được merge mà không kiểm chủ sở hữu. Một sinh viên huỷ được lịch của sinh viên khác.
## Dòng thời gian
Merge thứ Hai; người dùng báo thứ Tư; tắt route và vá trong ngày.
## Vì sao hệ thống để lọt
Mẫu PR không hỏi về quyền sở hữu. Bộ test chỉ có trường hợp chủ lịch tự huỷ.
## Điều đã giúp
Người dùng có kênh báo lỗi và được trả lời ngay.
## Hành động
| Việc | Người | Hạn |
|---|---|---|
| Thêm test "người khác huỷ phải 403" | binh | 2026-12-15 |
| Thêm mục authz vào mẫu PR | an | 2026-12-18 |</code></pre>
<p><code>06-soat-bien-ban.mjs</code> checks <em>form</em>: required sections, one owner and one date per action, and a few phrases that often travel with blame.</p>
<pre><code class="language-javascript">// Checks the form of a write-up. JUST a few word patterns; it understands nothing.
// Usage: node 06-soat-bien-ban.mjs &lt;file.md&gt; [...]
import fs from 'node:fs';

const HEADINGS = ['Chuyện gì đã xảy ra', 'Dòng thời gian', 'Vì sao hệ thống để lọt', 'Điều đã giúp', 'Hành động'];
const BLAME = [/bất cẩn/i, /cẩu thả/i, /cho có/i, /lỗi (là )?(của|do) /i, /cẩn thận hơn/i];

let failed = false;
for (const file of process.argv.slice(2)) {
  const text = fs.readFileSync(file, 'utf8');
  const problems = HEADINGS.filter((h) =&gt; !text.includes(&#96;## &#36;{h}&#96;)).map((h) =&gt; &#96;thiếu mục "&#36;{h}"&#96;);
  for (const re of BLAME) {
    const m = text.match(re);
    if (m) problems.push(&#96;chữ đổ lỗi hoặc hứa suông: "&#36;{m[0].trim()}"&#96;);
  }
  const rows = (text.split('## Hành động')[1] ?? '').split('&#92;n').filter((l) =&gt; l.startsWith('|')).slice(2);
  if (!rows.length) problems.push('không có hành động nào');
  for (const row of rows) {
    const [, what, who, due] = row.split('|').map((c) =&gt; c.trim());
    if (!who || who === 'cả đội') problems.push(&#96;"&#36;{what}": chưa có MỘT người nhận&#96;);
    if (!/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(due ?? '')) problems.push(&#96;"&#36;{what}": chưa có ngày hạn&#96;);
  }
  failed ||= problems.length &gt; 0;
  console.log(&#96;== &#36;{file.split('/').pop()}: &#36;{problems.length} vấn đề&#96;);
  for (const p of problems) console.log(&#96;  - &#36;{p}&#96;);
}
process.exitCode = failed ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/dso-1-4-champions/06-soat-bien-ban.mjs chay/dso-1-4-champions/bien-ban-do-loi.md chay/dso-1-4-champions/bien-ban-khong-do-loi.md; echo "exit $?"</code></pre>
<div class="out">== bien-ban-do-loi.md: 8 vấn đề
  - thiếu mục "Dòng thời gian"
  - thiếu mục "Vì sao hệ thống để lọt"
  - thiếu mục "Điều đã giúp"
  - chữ đổ lỗi hoặc hứa suông: "bất cẩn"
  - chữ đổ lỗi hoặc hứa suông: "cho có"
  - chữ đổ lỗi hoặc hứa suông: "cẩn thận hơn"
  - "Mọi người cẩn thận hơn": chưa có MỘT người nhận
  - "Mọi người cẩn thận hơn": chưa có ngày hạn
== bien-ban-khong-do-loi.md: 0 vấn đề
exit 1</div>
<p>The first has 8 problems (<code>vấn đề</code>), the second none. Do not trust it too much: “the route author did not pay attention” blames just as hard and matches no pattern. It is a reminder while drafting, not a blocking gate, and nobody should be graded with it.</p>
<p>For a real organisation's public write-up, read GitLab's account of its data loss on 31/01/2017: it includes the fact that several backup mechanisms did not work as assumed. The engineering lesson: a backup is only worth something once you have rehearsed the restore.</p>
<h3>Try it 4: train from the team's own bugs</h3>
<p>A generic “top 10 vulnerabilities” talk slides off easily. Like exam revision: revising the questions you actually get wrong sticks. A team can keep a “mistake notebook”: one line per fixed bug with date, bug class, place and <em>where it was caught</em>. The class uses <strong>CWE</strong> ids (a catalogue of software weakness types; CWE-639 is authorization bypass through a user-controlled key, CWE-89 SQL injection, CWE-798 hard-coded credentials). <code>findings.json</code> (fake data):</p>
<pre><code class="language-json">[
  { "date": "2026-10-05", "cwe": "CWE-639", "area": "routes/booking", "caughtBy": "production" },
  { "date": "2026-10-12", "cwe": "CWE-89",  "area": "routes/report",  "caughtBy": "scanner" },
  { "date": "2026-10-20", "cwe": "CWE-89",  "area": "routes/report",  "caughtBy": "scanner" },
  { "date": "2026-11-02", "cwe": "CWE-89",  "area": "routes/search",  "caughtBy": "scanner" },
  { "date": "2026-11-09", "cwe": "CWE-639", "area": "routes/devices", "caughtBy": "review" },
  { "date": "2026-11-18", "cwe": "CWE-798", "area": "config",         "caughtBy": "scanner" },
  { "date": "2026-11-27", "cwe": "CWE-639", "area": "routes/devices", "caughtBy": "review" },
  { "date": "2026-07-01", "cwe": "CWE-79",  "area": "views",          "caughtBy": "review" }
]</code></pre>
<pre><code class="language-javascript">// Pick a training topic from the TEAM'S OWN bugs (here: FAKE data in findings.json).
// Usage: node 07-chon-bai-hoc.mjs &lt;since date YYYY-MM-DD&gt;
import fs from 'node:fs';

const since = process.argv[2] ?? '2026-09-01';
const NAMES = { 'CWE-639': 'thiếu kiểm chủ sở hữu (IDOR)', 'CWE-89': 'SQL injection',
  'CWE-798': 'khoá ghi cứng trong mã', 'CWE-79': 'XSS' };
// Weights are a team choice: the further it escaped, the heavier
const WEIGHT = { scanner: 1, review: 2, production: 5 };

const rows = JSON.parse(fs.readFileSync(new URL('./findings.json', import.meta.url), 'utf8'))
  .filter((f) =&gt; f.date &gt;= since);
const byClass = Map.groupBy(rows, (f) =&gt; f.cwe);
const rank = [...byClass].map(([cwe, list]) =&gt; ({
  cwe, count: list.length,
  score: list.reduce((s, f) =&gt; s + WEIGHT[f.caughtBy], 0),
  escaped: list.filter((f) =&gt; f.caughtBy !== 'scanner').length,
})).sort((a, b) =&gt; b.score - a.score);

console.log(&#96;DỮ LIỆU GIẢ · &#36;{rows.length} lỗi từ &#36;{since}&#96;);
console.log('lớp lỗi   số lần  lọt qua máy  điểm  tên');
for (const r of rank)
  console.log(&#96;&#36;{r.cwe.padEnd(10)}&#36;{String(r.count).padStart(6)}&#36;{String(r.escaped).padStart(13)}&#36;{String(r.score).padStart(6)}  &#36;{NAMES[r.cwe]}&#96;);
const top = rank[0];
console.log(&#96;buổi tới: &#36;{NAMES[top.cwe]} — mở ví dụ ở: &#36;{[...new Set(byClass.get(top.cwe).map((f) =&gt; f.area))].join(', ')}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-4-champions/07-chon-bai-hoc.mjs 2026-09-01</code></pre>
<div class="out">DỮ LIỆU GIẢ · 7 lỗi từ 2026-09-01
lớp lỗi   số lần  lọt qua máy  điểm  tên
CWE-639        3            3     9  thiếu kiểm chủ sở hữu (IDOR)
CWE-89         3            0     3  SQL injection
CWE-798        1            0     1  khoá ghi cứng trong mã
buổi tới: thiếu kiểm chủ sở hữu (IDOR) — mở ví dụ ở: routes/booking, routes/devices</div>
<p>Columns: class, count, slipped past the scanner, score, name; the last line names the next session. CWE-639 and CWE-89 both happened 3 times. But all three SQL injections were caught by the scanner, while all three authorization bugs got past it, one as far as production. So the next session is about authorization, opening the team's own code in <code>routes/booking</code> and <code>routes/devices</code>. SQL injection is not dropped: it already has a safety net, though three repeats deserve a rule or a shared helper. Move the start date and the data thins:</p>
<pre><code class="language-bash">node chay/dso-1-4-champions/07-chon-bai-hoc.mjs 2026-11-15</code></pre>
<div class="out">DỮ LIỆU GIẢ · 2 lỗi từ 2026-11-15
lớp lỗi   số lần  lọt qua máy  điểm  tên
CWE-639        1            1     2  thiếu kiểm chủ sở hữu (IDOR)
CWE-798        1            0     1  khoá ghi cứng trong mã
buổi tới: thiếu kiểm chủ sở hữu (IDOR) — mở ví dụ ở: routes/devices</div>
<p>Only 2 bugs left: too thin a ranking to conclude anything. The 1/2/5 weights are also this lesson's choice; set your own.</p>
<p>A 30–45 minute session (the length is a suggestion) works well in this order:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Show the team's old code</div><div class="lz-nsub">Hide the author's name. Ask: where is the fault?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Exploit it on your own machine</div><div class="lz-nsub">Run the app locally, like 02-idor.mjs.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Write a red test, then make it green</div><div class="lz-nsub">The test stays in the repository after the session.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Change one thing in the process</div><div class="lz-nsub">A checklist item, a scan rule, or a shared helper.</div></div></div></div>
<h3>Making it a habit: a small, steady rhythm</h3>
<p>Habits live by being small and regular, like brushing teeth, not a yearly deep clean. A suggestion to adapt:</p>
<table><thead><tr><th>When</th><th>What</th><th>Trace left behind</th></tr></thead><tbody><tr><td>Every PR</td><td>Answer the checklist for the changed files</td><td>PR description</td></tr>
<tr><td>Weekly</td><td>Champion plus one more person triage new findings</td><td>Finding register (lesson 1.3)</td></tr>
<tr><td>Monthly</td><td>One session from a real bug</td><td>A new test or rule</td></tr>
<tr><td>After an incident</td><td>Blameless write-up</td><td>Actions with owner and date</td></tr>
<tr><td>Term ends</td><td>Hand the champion role to the backup</td><td>champions.json</td></tr></tbody></table>
<p>If the team can only do one thing, which? Start with a two-question checklist on the most sensitive area. Do not measure champions by “findings closed”: that metric rewards dismissing findings. Serious measurement is <a href="/courses/devsecops/learn?lessonSlug=dso-10-3-chi-so">lesson 10.3</a>.</p>
<h3>Think like the attacker: attacking the habit itself</h3>
<table><thead><tr><th>Trick</th><th>Sign</th><th>Defence</th></tr></thead><tbody><tr><td>A huge PR hiding one removed permission check among renames</td><td>Reviewer approves within minutes</td><td>Split PRs; allow rejection for size</td></tr>
<tr><td>Edit the checklist or workflow to be lenient</td><td>PR touches <code>.github/</code>, <code>tools/</code></td><td>CODEOWNERS plus required approval</td></tr>
<tr><td>Pressure: “urgent, please merge”</td><td>A request to skip checks</td><td>Exceptions need a second approver and an expiry (<a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">lesson 9.2</a>)</td></tr>
<tr><td>Long stretch of good contributions to earn trust</td><td>A newcomer gradually gains wide rights</td><td>Need-based permissions; still review familiar people</td></tr></tbody></table>
<p>The xz-utils case (CVE-2024-3094, reported on 29/03/2024) was a backdoor inside a library's official release, found when Andres Freund looked into why SSH logins used unusual CPU. The habit lesson: “speak up when something looks odd” must be encouraged, even when it turns out to be nothing.</p>
<h3>How it is done at work</h3>
<ul><li>A champion is usually an interested developer, given part of their hours by a manager and a channel to the central security group (where one exists).</li>
<li>The PR template carries a few security items; sensitive paths (authentication, payment, <code>.github/</code>) have owners whose approval is required.</li>
<li>Only serious problems block; the rest are warnings with an owner; fix deadlines per severity are in <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">lesson 10.1</a>.</li>
<li>Outsourcing projects often have to meet the customer's security checklist. PR history, write-ups and training records are evidence you can show when a customer or an ISO 27001/SOC 2 assessment asks (<a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">lesson 9.3</a>). This is a general expectation, not a description of FPT Software's internal process.</li></ul>
<p><strong>In your first week as a DevOps intern</strong>, you may meet a PR template with security items you do not understand. Do not tick them to get through. Ask: “How do I check this item? Who is our champion?”. Projects on GitLab or Azure DevOps also have description templates and approver rules, under other names and places.</p>
<h3>cuongthai.com today, and when this is too much</h3>
<div class="note-ct"><p>cuongthai.com is run by one person: one VPS with Docker Compose, images built on a home machine, deployment through the <code>deploy-nha.sh</code> script, GitHub Actions running lint and type checks. The champion is you, with no backup, and that is worth writing down. No training sessions or CODEOWNERS are needed when you approve yourself. Worth doing now: a short checklist reread before running the script (who can call the new route? did a key enter the code?) and a few-line write-up after each incident. The full set pays off when a second person pushes code, as in an SWP391 group project, or when a customer asks for evidence.</p></div>
<h3>Interview questions</h3>
<div class="callout ok"><p><strong>Intern/fresher — What is a security champion?</strong></p><p><em>Sample answer:</em> A developer in the team who is the security contact: takes the first question, helps triage findings, links to security specialists. The whole team stays responsible for its code.</p><p><em>Follow-up:</em> Why not give it all to the security team? They are not inside each team, so they lack business context and easily become a bottleneck.</p><p><em>Common mistake:</em> Saying the champion “is responsible for the team's security”.</p></div>
<div class="callout ok"><p><strong>Intern/fresher — How do you security-review a PR that adds a route?</strong></p><p><em>Sample answer:</em> Ask who may call it, whether record ownership is checked, where input goes, whether keys or sensitive data reach logs, and which test tries a user who is not allowed.</p><p><em>Follow-up:</em> The scanner is green, why still ask? A missing authorization check is a missing line; a tool without business knowledge rarely sees it.</p><p><em>Common mistake:</em> Only saying “I run SonarQube / npm audit”.</p></div>
<div class="callout ok"><p><strong>1–2 years — The team rubber-stamps the checklist. What do you do?</strong></p><p><em>Sample answer:</em> Shorten it, ask only according to changed files, require proof such as a test name, reread a few merged PRs, remove items that never catch anything.</p><p><em>Follow-up:</em> Why not make the machine stricter? It can only check form; someone who wants around it can still write a valid sentence.</p><p><em>Common mistake:</em> Adding more items.</p></div>
<div class="callout ok"><p><strong>3+ years — An intern leaked a key. How do you handle it?</strong></p><p><em>Sample answer:</em> Revoke and rotate first, check usage logs, thank them for reporting, then write it up asking why an intern held a real key and why nothing stopped the commit. Fix with a hook, CI scanning, separate dev keys.</p><p><em>Follow-up:</em> If it is blameless, is anyone accountable? Yes: every action has an owner and a date; what is dropped is the accusation.</p><p><em>Common mistake:</em> Answering “delete the commit” before revoking the key.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>02-idor.mjs</code>. In <code>app.mjs</code> let a user <code>admin</code> cancel any booking in <code>cancelSafe</code>, then add <code>'admin'</code> to the list of users in <code>02-idor.mjs</code>. The fixed version must give <code>binh</code> 403, and <code>an</code> and <code>admin</code> 200.</li>
<li>In <code>checklist.json</code>, add <code>"src/middleware/"</code> to the <code>paths</code> of item <code>authz</code>. Create <code>tmp/files.txt</code> with one line <code>src/middleware/auth.js</code> and an empty <code>tmp/body.md</code>, then run:<pre><code class="language-bash">node chay/dso-1-4-champions/kiem-pr.mjs chay/dso-1-4-champions/checklist.json tmp/body.md tmp/files.txt</code></pre></li>
<li>Add the line <code>test/auth.test.js</code> to <code>tmp/files.txt</code>. Put these two lines in <code>tmp/body.md</code> and run again. Compare with the output after this box.<pre><code class="language-text">- [x] authz: test/auth.test.js
- [x] input: n/a - chỉ đổi thứ tự middleware</code></pre></li>
<li>Replace <code>chay/dso-1-4-champions/findings.json</code> with 5 real bugs from your own project. The file is a JSON array, one line per bug with all four fields; for example, an array with one bug:<pre><code class="language-json">[
  { "date": "2026-03-14", "cwe": "CWE-89", "area": "routes/search", "caughtBy": "review" }
]</code></pre><ul><li><code>date</code>: written exactly as <code>YYYY-MM-DD</code>.</li><li><code>cwe</code>: the bug class, such as <code>CWE-89</code> (add a name to <code>NAMES</code> for a new class).</li><li><code>area</code>: where the bug was, free text.</li><li><code>caughtBy</code>: only <code>scanner</code> (caught by a scanner), <code>review</code> (caught by a reviewer) or <code>production</code> (reached the live system). Any other value turns the score into <code>NaN</code>.</li></ul>Then run it with a start date that is early enough:<pre><code class="language-bash">node chay/dso-1-4-champions/07-chon-bai-hoc.mjs 2000-01-01</code></pre>The program drops every bug whose <code>date</code> is before the start date. With <code>2026-09-01</code> as used in the lesson, older bugs vanish; if no line is left, the program crashes at <code>top.cwe</code>.</li>
<li>Write a blameless write-up for one of them and run <code>06-soat-bien-ban.mjs</code> on your file (it expects the Vietnamese headings shown above).</li></ol><p><strong>Done when:</strong> steps 2–3 give red then green as in the block below, and your write-up has 0 problems with at least one action that changes the <em>system</em>.</p></div>
<div class="out">== lần 1
1 tệp đã sửa -&gt; cần trả lời 2 mục
  THIẾU authz  chưa tích
          hỏi: Ai được gọi? Có kiểm người này sở hữu đúng bản ghi này không?
  THIẾU input  chưa tích
          hỏi: Dữ liệu từ ngoài đi tới đâu: SQL, lệnh shell, HTML, đường dẫn tệp?
CHECKLIST: RED
== lần 2
2 tệp đã sửa -&gt; cần trả lời 2 mục
  ĐỦ    authz  test/auth.test.js
  ĐỦ    input  n/a - chỉ đổi thứ tự middleware
CHECKLIST: GREEN</div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Security champion</span><span class="v">A developer in the team who is the link for security.</span></div>
<div class="kv"><span class="k">PR template</span><span class="v">A file pre-filled into the PR description.</span></div>
<div class="kv"><span class="k">CODEOWNERS</span><span class="v">Maps paths to the people responsible.</span></div>
<div class="kv"><span class="k">IDOR (insecure direct object reference)</span><span class="v">Changing an identifier reaches someone else's data.</span></div>
<div class="kv"><span class="k">Script injection</span><span class="v">A stranger's data executed as a command.</span></div>
<div class="kv"><span class="k">Blameless postmortem</span><span class="v">Looks for what in the system allowed the incident, without accusing people.</span></div>
<div class="kv"><span class="k">CWE</span><span class="v">Shared ids that name classes of weakness.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>A champion is a contact with a backup, a term and allotted hours; not the one who carries everything.</li>
<li>Missing authorization checks need someone who knows the business to ask the right question.</li>
<li>A good checklist is short, follows changed files and asks for proof; a machine can only check that you answered.</li>
<li>A PR description is untrusted data; the guard and its rules must be protected from the PR itself.</li>
<li>Blamelessness lets people report early; actions still have owners and dates.</li>
<li>Train from the team's own bugs, favouring classes that slip past scanners.</li></ul>
<p>Next: <a href="/courses/devsecops/learn?lessonSlug=dso-1-5-lab">the chapter 1 lab and project milestone 1</a>.</p>
<a class="link-card" href="https://owaspsamm.org/model/governance/education-and-guidance/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">OWASP SAMM — Education &amp; Guidance</span><span class="lc-sub">Role-based training and where security champions sit in the model.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-security-champions-guidebook/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Security Champions Guidebook</span><span class="lc-sub">Project page leading to a guidebook for building a champion programme.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">OWASP — Secure Code Review Cheat Sheet</span><span class="lc-sub">What a reviewer should look for that tools often miss.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">Blameless culture and when a write-up is warranted.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">GitHub — Pull request template</span><span class="lc-sub">Where to put the template file.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👤</span>
  <span class="lc-body"><span class="lc-title">GitHub — About code owners</span><span class="lc-sub">Matching order, base branch and draft PRs.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of 31/01/2017</span><span class="lc-sub">A detailed public write-up worth reading.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Con người và thói quen</span>
<h2>Công cụ chỉ nhắc được, còn thói quen của đội mới giữ được bảo mật</h2>
<p class="lead">Ba bài trước dựng khung, bản đồ cổng và cách xử cảnh báo. Bài này trả lời: ai trong đội lo những thứ đó, làm sao review không bỏ lỗi mà máy không thấy, và làm gì sau khi đã lọt. Học xong bạn tự dựng được một vai đầu mối, một checklist review trong pull request, một mẫu biên bản không đổ lỗi và một cách chọn chủ đề đào tạo.</p>
<h3>Vì sao có máy quét rồi vẫn cần con người</h3>
<p>Nghĩ tới một dãy trọ có bình chữa cháy và chuông báo khói. Thiết bị đủ cả, nhưng nếu không ai biết bình hết hạn chưa, chuông kêu thì gọi ai, cháy xong rút ra điều gì, thì đồ treo trên tường chỉ để trang trí. Máy quét bảo mật cũng vậy.</p>
<p>Một <strong>pull request</strong> (PR, yêu cầu gộp nhánh để người khác xem trước) đi qua máy rồi tới người. Máy giỏi tìm <em>mẫu quen</em>: khoá ghi cứng, chuỗi SQL nối tay. Máy kém ở câu hỏi cần hiểu nghiệp vụ: “sinh viên này có được huỷ lịch của sinh viên kia không?”. Tài liệu OWASP về review mã bảo mật liệt kê đúng loại đó vào phần con người làm tốt hơn: lỗi logic nghiệp vụ, logic phân quyền, tranh chấp đồng thời.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Máy quét</span><span class="lz-v">Mẫu quen, chạy mọi lần, không mệt. Không biết ai được làm gì.</span></div>
<div class="lz-layer"><span class="lz-k">Người review</span><span class="lz-v">Hiểu nghiệp vụ. Dễ mệt, dễ duyệt cho có nếu không biết phải nhìn gì.</span></div>
<div class="lz-layer"><span class="lz-k">Security champion</span><span class="lz-v">Giữ cho hai lớp trên còn chạy: chỉnh luật, giúp câu khó, dạy lại.</span></div>
<div class="lz-layer"><span class="lz-k">Cả đội</span><span class="lz-v">Vẫn là người chịu trách nhiệm cho mã của mình.</span></div></div>
<h3>Security champion: một đầu mối, không phải người gánh hết</h3>
<p><strong>Security champion</strong> (đầu mối bảo mật của đội) là một lập trình viên <em>trong đội sản phẩm</em>, dành một phần thời gian làm cầu nối về bảo mật. Giống lớp trưởng phòng cháy của một tầng: không phải lính cứu hoả, nhưng biết bình ở đâu và gọi ai. <strong>OWASP SAMM</strong> (mô hình đo độ trưởng thành bảo mật, đã gặp ở <a href="/courses/devsecops/learn?lessonSlug=dso-1-1-sdlc">bài 1.1</a>) đặt việc xác định một champion trong mỗi đội phát triển ở mức 1, mức đầu tiên của luồng “Organization and Culture” (tổ chức và văn hoá).</p>
<table><thead><tr><th>Champion làm</th><th>Champion KHÔNG làm</th></tr></thead><tbody><tr><td>Là người đầu tiên đội hỏi khi phân vân</td><td>Review thay mọi người mọi PR</td></tr>
<tr><td>Chủ trì buổi phân loại cảnh báo, chỉnh luật ồn</td><td>Tự mình sửa hết lỗi của đội</td></tr>
<tr><td>Nối đội với người/nhóm bảo mật chuyên trách (nếu có)</td><td>Làm chuyên gia thay họ</td></tr>
<tr><td>Biến một lỗi đã gặp thành test, luật, buổi chia sẻ</td><td>Chịu tội khi có sự cố</td></tr></tbody></table>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dev trong đội có câu hỏi</div><div class="lz-nsub">“Route này ai được gọi?”, “cảnh báo này thật không?”</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Champion (hoặc người dự phòng)</div><div class="lz-nsub">Trả lời được thì trả lời, ghi lại để lần sau khỏi hỏi.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Người bảo mật chuyên trách</div><div class="lz-nsub">Khi vượt quá sức đội: thiết kế xác thực, nghi có xâm nhập.</div></div></div></div>
<p>Vai này chết theo bốn cách quen thuộc: không có người dự phòng (nghỉ ốm là tắc), không có nhiệm kỳ (một người gánh mãi), không được cấp giờ (làm lén ngoài giờ), và đội tưởng “đã có champion lo”. Hãy ghi vai thành dữ liệu để kiểm được. Dựng thư mục trước (cần Node 22.18 trở lên, Git và actionlint; Windows dùng WSL; môi trường lab chung của khoá ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab</a>). <strong>actionlint</strong> là trình soát tĩnh (đọc tệp mà không chạy) cho tệp workflow GitHub Actions; cài bằng <code>brew install actionlint</code> hoặc tải bản phát hành từ <a href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">github.com/rhysd/actionlint</a>:</p>
<pre><code class="language-bash">mkdir -p dso14/chay/dso-1-4-champions dso14/tmp
cd dso14</code></pre>
<p>Mọi tệp trong bài lưu vào <code>chay/dso-1-4-champions/</code> đúng tên, mọi lệnh gõ khi đứng ở <code>dso14</code>. Bài không cần gói npm nào. Output chép từ máy soạn (macOS arm64, Node 26.8.1, actionlint 1.7.12). Hai tệp đầu là <code>champions.json</code> và <code>01-champions.mjs</code> (tên người là giả):</p>
<pre><code class="language-json">[
  { "team": "booking", "champion": "an", "backup": "binh", "until": "2027-03-01", "hoursPerWeek": 2 },
  { "team": "devices", "champion": "chi", "backup": "chi", "until": "2027-03-01", "hoursPerWeek": 2 },
  { "team": "iot", "champion": "dung", "backup": "giang", "until": "2026-11-01", "hoursPerWeek": 0 }
]</code></pre>
<pre><code class="language-javascript">// Vai champion có đang SỐNG không? Cách dùng: node 01-champions.mjs &lt;ngày YYYY-MM-DD&gt;
import fs from 'node:fs';

const today = process.argv[2] ?? new Date().toISOString().slice(0, 10);
const teams = JSON.parse(fs.readFileSync(new URL('./champions.json', import.meta.url), 'utf8'));
let bad = 0;
for (const t of teams) {
  const problems = [];
  if (!t.champion) problems.push('chưa có champion');
  if (!t.backup || t.backup === t.champion) problems.push('không có người dự phòng');
  if (!t.until || t.until &lt; today) problems.push(&#96;nhiệm kỳ hết hạn (&#36;{t.until})&#96;);
  if (!(t.hoursPerWeek &gt; 0)) problems.push('không được cấp giờ nào');
  if (problems.length) bad++;
  console.log(&#96;&#36;{t.team.padEnd(8)} &#36;{problems.length ? 'HỎNG: ' + problems.join('; ') : 'ổn'}&#96;);
}
console.log(&#96;&#36;{bad}/&#36;{teams.length} đội cần sửa (ngày xét &#36;{today})&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/dso-1-4-champions/01-champions.mjs 2026-12-08; echo "exit $?"</code></pre>
<div class="out">booking  ổn
devices  HỎNG: không có người dự phòng
iot      HỎNG: nhiệm kỳ hết hạn (2026-11-01); không được cấp giờ nào
2/3 đội cần sửa (ngày xét 2026-12-08)
exit 1</div>
<p>Đọc output: đội <code>devices</code> ghi champion và dự phòng là cùng một người, nghĩa là không có dự phòng. Đội <code>iot</code> có tên trên giấy nhưng nhiệm kỳ đã hết và được 0 giờ mỗi tuần. Con số “2 giờ” trong tệp chỉ là ví dụ, không phải chuẩn; điều quan trọng là nó <em>lớn hơn 0 và được quản lý đồng ý</em>.</p>
<h3>Chạy thử bước 1: một lỗi mà quét mẫu không thấy được</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Web Security 3.1 — IDOR / BOLA</a>: IDOR là đọc hoặc sửa được dữ liệu của người khác chỉ bằng cách đổi mã định danh. Viết test phân quyền tự động ở <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">bài 3.4 của khoá đó</a>. Ở đây ta hỏi câu khác: <em>quy trình nào của đội</em> khiến lỗi này bị hỏi tới trước khi merge?</p></div>
<p>LabFlow (dự án đặt phòng lab xuyên suốt khoá) có route huỷ lịch. Đây là <code>app.mjs</code>, rồi <code>02-idor.mjs</code> cho người dùng <code>binh</code> thử huỷ lịch của <code>an</code>. Chỉ chạy trên máy bạn, với app bạn tự viết.</p>
<pre><code class="language-javascript">// API LabFlow tí hon: huỷ lịch đặt phòng lab. Chỉ nghe 127.0.0.1.
import http from 'node:http';

export const freshData = () =&gt; new Map([[1, { owner: 'an', status: 'booked' }]]);

// BẢN LỖI: biết bạn LÀ AI nhưng không hỏi lịch này CÓ PHẢI CỦA BẠN
export const cancelUnsafe = (booking) =&gt; {
  booking.status = 'cancelled';
  return 200;
};

// BẢN SỬA: thêm đúng một câu hỏi về quyền sở hữu
export const cancelSafe = (booking, user) =&gt; {
  if (booking.owner !== user) return 403;
  booking.status = 'cancelled';
  return 200;
};

export function makeServer(cancel, data) {
  return http.createServer((req, res) =&gt; {
    // Đăng nhập GIẢ cho bài học: tin header x-user. Ngoài đời phải kiểm phiên/token.
    const user = req.headers['x-user'];
    const m = req.url.match(/^&#92;/bookings&#92;/(&#92;d+)&#92;/cancel$/);
    const booking = m &amp;&amp; data.get(Number(m[1]));
    let code = 404;
    if (!user) code = 401;
    else if (req.method === 'POST' &amp;&amp; booking) code = cancel(booking, user);
    res.writeHead(code).end();
  });
}</code></pre>
<pre><code class="language-javascript">// bình thử huỷ lịch của an. Chạy trên cả bản lỗi lẫn bản sửa.
import { makeServer, freshData, cancelUnsafe, cancelSafe } from './app.mjs';

const PORT = 20350;
setTimeout(() =&gt; process.exit(2), 15000).unref();

for (const [name, cancel] of [['BẢN LỖI', cancelUnsafe], ['BẢN SỬA', cancelSafe]]) {
  const data = freshData();
  const server = makeServer(cancel, data);
  await new Promise((ok, fail) =&gt; server.once('error', fail).listen(PORT, '127.0.0.1', ok));
  try {
    console.log(&#96;== &#36;{name}&#96;);
    for (const user of ['binh', 'an']) {
      data.get(1).status = 'booked';
      const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT}/bookings/1/cancel&#96;, {
        method: 'POST', headers: { 'x-user': user, connection: 'close' },
      });
      console.log(&#96;&#36;{user.padEnd(5)} huỷ lịch #1 (của an) -&gt; HTTP &#36;{res.status}, trạng thái: &#36;{data.get(1).status}&#96;);
    }
  } finally {
    await new Promise((ok) =&gt; server.close(ok));
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-4-champions/02-idor.mjs</code></pre>
<div class="out">== BẢN LỖI
binh  huỷ lịch #1 (của an) -&gt; HTTP 200, trạng thái: cancelled
an    huỷ lịch #1 (của an) -&gt; HTTP 200, trạng thái: cancelled
== BẢN SỬA
binh  huỷ lịch #1 (của an) -&gt; HTTP 403, trạng thái: booked
an    huỷ lịch #1 (của an) -&gt; HTTP 200, trạng thái: cancelled</div>
<p>Bản lỗi trả <code>200</code> cho <code>binh</code>: lịch của người khác bị huỷ. Bản sửa trả <code>403</code> (bị cấm) và lịch vẫn còn. Nhìn riêng <code>cancelUnsafe</code>, không có hàm nguy hiểm nào, không có chuỗi nối nào. Cái sai là <em>thiếu</em> một dòng, và chỉ người biết “lịch có chủ” mới thấy thiếu. Có công cụ viết được luật riêng cho dự án (bài <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">3.2</a>), nhưng vẫn phải có người nghĩ ra luật đó.</p>
<h3>Checklist review bảo mật trong PR: ngắn, đúng chỗ, đòi bằng chứng</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-4-checklist">Agile &amp; Code Review 4.4 — Checklist review</a> và <a href="/courses/git/learn?lessonSlug=git-6-2-review">Git 6.2 — Review: cho và nhận phản hồi</a>: cách review và dùng checklist nói chung. Ở đây chỉ làm phần bảo mật và cho máy gác phần máy gác được.</p></div>
<p>Checklist ba mươi dòng dán vào mọi PR sẽ được tích hết trong ba giây. Giống bảng “nội quy” dài ở cửa phòng lab mà không ai đọc. Ba nguyên tắc và một giới hạn để nó sống:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Theo tệp đã sửa</span><span class="lz-d">Sửa route mới hỏi phân quyền. Sửa README không hỏi gì.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Câu hỏi, không phải khẩu hiệu</span><span class="lz-d">“Ai được gọi?” thay cho “đảm bảo an toàn”.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Đòi bằng chứng</span><span class="lz-d">Tên tệp test, hoặc “n/a” kèm lý do. Reviewer phải đọc lý do đó.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Người đọc vẫn quyết</span><span class="lz-d">Máy chỉ kiểm là đã trả lời, không kiểm trả lời đúng.</span></div></div>
<p><strong>PR template</strong> (mẫu mô tả PR) là tệp Markdown mà GitHub tự điền vào ô mô tả. Theo tài liệu GitHub, đặt tên <code>pull_request_template.md</code> ở gốc kho, trong <code>docs/</code> hoặc <code>.github/</code>; mẫu dùng được khi đã merge vào nhánh mặc định. Lưu bản này thành <code>chay/dso-1-4-champions/pull_request_template.md</code> (trong dự án thật là <code>.github/pull_request_template.md</code>):</p>
<pre><code class="language-text">## Thay đổi này làm gì?

## Soát bảo mật
&lt;!-- Đổi [ ] thành [x] và ghi bằng chứng sau dấu hai chấm. Mục không dính tới thay đổi thì xoá cũng được.
     Ví dụ: - [x] authz: test/booking.test.js --&gt;
- [ ] authz: 
- [ ] input: 
- [ ] secret: 
- [ ] deps:</code></pre>
<p>Tiếp theo là luật “tệp nào thì hỏi câu nào”, <code>checklist.json</code>:</p>
<pre><code class="language-json">[
  { "id": "authz", "paths": ["src/routes/"], "needsTest": true,
    "ask": "Ai được gọi? Có kiểm người này sở hữu đúng bản ghi này không?" },
  { "id": "input", "paths": ["src/"],
    "ask": "Dữ liệu từ ngoài đi tới đâu: SQL, lệnh shell, HTML, đường dẫn tệp?" },
  { "id": "secret", "paths": [".env.example", "src/config/", ".github/"],
    "ask": "Có khoá hay mật khẩu nào vào mã, log, thông báo lỗi không?" },
  { "id": "deps", "paths": ["package.json", "package-lock.json"],
    "ask": "Gói mới tên gì, ai duy trì, vì sao cần?" }
]</code></pre>
<h3>Chạy thử bước 2: một cái cổng đọc mô tả PR</h3>
<p><code>kiem-pr.mjs</code> nhận ba tệp: luật, mô tả PR, danh sách tệp đã sửa. <strong>Exit code</strong> (mã thoát) 0 là đủ, 1 là thiếu, 2 là không kiểm được.</p>
<pre><code class="language-javascript">// Cổng checklist: mô tả PR có trả lời đúng những câu mà TỆP ĐÃ SỬA đòi hỏi không?
// Cách dùng: node kiem-pr.mjs &lt;checklist.json&gt; &lt;mo-ta.md&gt; &lt;danh-sach-tep.txt&gt;
import fs from 'node:fs';

const [listFile, bodyFile, filesFile] = process.argv.slice(2);
const lines = (f) =&gt; fs.readFileSync(f, 'utf8').split(/&#92;r?&#92;n/);

function main() {
  const items = JSON.parse(fs.readFileSync(listFile, 'utf8'));
  const files = lines(filesFile).filter(Boolean);
  if (!files.length) throw new Error('danh sách tệp rỗng');
  // Bỏ chú thích HTML để ví dụ trong mẫu không được tính là câu trả lời
  const body = fs.readFileSync(bodyFile, 'utf8').replace(/&lt;!--[&#92;s&#92;S]*?--&gt;/g, '');
  const hit = (file, p) =&gt; (p.endsWith('/') ? file.startsWith(p) : file === p || file.endsWith('/' + p));

  const needed = items.filter((it) =&gt; files.some((f) =&gt; it.paths.some((p) =&gt; hit(f, p))));
  let missing = 0;
  console.log(&#96;&#36;{files.length} tệp đã sửa -&gt; cần trả lời &#36;{needed.length} mục&#96;);
  for (const it of needed) {
    const m = body.match(new RegExp(&#96;^- &#92;&#92;[[xX]&#92;&#92;] &#36;{it.id}:[ &#92;&#92;t]*(.*)$&#96;, 'm'));
    const proof = (m?.[1] ?? '').trim();
    let why = '';
    if (!m) why = 'chưa tích';
    else if (proof.startsWith('n/a - ') &amp;&amp; proof.length &gt;= 20) why = '';
    else if (proof.length &lt; 12) why = 'tích mà không có bằng chứng';
    else if (it.needsTest &amp;&amp; !files.some((f) =&gt; f.includes('.test.') &amp;&amp; proof.includes(f)))
      why = 'bằng chứng phải nêu một tệp .test. có trong PR';
    if (why) missing++;
    console.log(&#96;  &#36;{why ? 'THIẾU' : 'ĐỦ   '} &#36;{it.id.padEnd(7)}&#36;{why || proof}&#96;);
    if (why) console.log(&#96;          hỏi: &#36;{it.ask}&#96;);
  }
  console.log(missing ? 'CHECKLIST: RED' : 'CHECKLIST: GREEN');
  return missing ? 1 : 0;
}

try { process.exitCode = main(); } catch (e) {
  console.log(&#96;ERROR &#36;{e.message}&#96;);
  process.exitCode = 2; // không đọc được thì KHÔNG cho qua
}</code></pre>
<p><code>03-bon-pr.mjs</code> thử bốn kiểu mô tả cho cùng một thay đổi (sửa route huỷ lịch, kèm một tệp test):</p>
<pre><code class="language-javascript">// Bốn pull request GIẢ cho cùng một thay đổi.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const here = 'chay/dso-1-4-champions';
fs.mkdirSync('tmp/dso14-pr', { recursive: true });
const files = ['src/routes/booking.js', 'test/booking.test.js'];
fs.writeFileSync('tmp/dso14-pr/files.txt', files.join('&#92;n') + '&#92;n');

const cases = {
  'A. để nguyên mẫu': fs.readFileSync(&#96;&#36;{here}/pull_request_template.md&#96;, 'utf8'),
  'B. tích cho có': '- [x] authz: ok&#92;n- [x] input: ok&#92;n',
  'C. có bằng chứng': '- [x] authz: test/booking.test.js (bình huỷ lịch của an phải 403)&#92;r&#92;n'
    + '- [x] input: id chỉ nhận chữ số, route không khớp thì 404&#92;r&#92;n',
  'D. nói dối khéo': '- [x] authz: test/booking.test.js&#92;n- [x] input: đã kiểm kỹ toàn bộ đầu vào&#92;n',
};
for (const [name, body] of Object.entries(cases)) {
  fs.writeFileSync('tmp/dso14-pr/body.md', body);
  const r = spawnSync('node', [&#96;&#36;{here}/kiem-pr.mjs&#96;, &#96;&#36;{here}/checklist.json&#96;,
    'tmp/dso14-pr/body.md', 'tmp/dso14-pr/files.txt'], { encoding: 'utf8' });
  console.log(&#96;== &#36;{name}&#96;);
  process.stdout.write(r.stdout);
  console.log(&#96;exit &#36;{r.status}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-1-4-champions/03-bon-pr.mjs</code></pre>
<div class="out">== A. để nguyên mẫu
2 tệp đã sửa -&gt; cần trả lời 2 mục
  THIẾU authz  chưa tích
          hỏi: Ai được gọi? Có kiểm người này sở hữu đúng bản ghi này không?
  THIẾU input  chưa tích
          hỏi: Dữ liệu từ ngoài đi tới đâu: SQL, lệnh shell, HTML, đường dẫn tệp?
CHECKLIST: RED
exit 1
== B. tích cho có
2 tệp đã sửa -&gt; cần trả lời 2 mục
  THIẾU authz  tích mà không có bằng chứng
          hỏi: Ai được gọi? Có kiểm người này sở hữu đúng bản ghi này không?
  THIẾU input  tích mà không có bằng chứng
          hỏi: Dữ liệu từ ngoài đi tới đâu: SQL, lệnh shell, HTML, đường dẫn tệp?
CHECKLIST: RED
exit 1
== C. có bằng chứng
2 tệp đã sửa -&gt; cần trả lời 2 mục
  ĐỦ    authz  test/booking.test.js (bình huỷ lịch của an phải 403)
  ĐỦ    input  id chỉ nhận chữ số, route không khớp thì 404
CHECKLIST: GREEN
exit 0
== D. nói dối khéo
2 tệp đã sửa -&gt; cần trả lời 2 mục
  ĐỦ    authz  test/booking.test.js
  ĐỦ    input  đã kiểm kỹ toàn bộ đầu vào
CHECKLIST: GREEN
exit 0</div>
<p>A và B đỏ, C xanh. Giờ nhìn kỹ D: cũng xanh. Người viết nêu đúng tên tệp test rồi ghi “đã kiểm kỹ”. Chương trình không mở tệp test ra, nên một tệp test rỗng, hoặc một tệp test vừa bị xoá trong PR, đều lọt.</p>
<p>Còn một lối đi vòng dễ hơn nữa: <strong>không cần tệp test nào</strong>. Mục <code>authz</code> có <code>needsTest: true</code>, nhưng <code>kiem-pr.mjs</code> xét nhánh <code>n/a - </code> <em>trước</em> khi xét <code>needsTest</code>. Dòng dưới đây làm mục <code>authz</code> được tính là đủ, dù “lý do” là chữ vô nghĩa và PR không có test (chỉ cần cả dòng sau dấu hai chấm dài từ 20 ký tự):</p>
<pre><code class="language-text">- [x] authz: n/a - aaaaaaaaaaaaaa</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Xét 1</span><span class="lz-t">Đã tích chưa?</span><span class="lz-d">Chưa tích thì thiếu.</span></div>
<div class="lz-step"><span class="lz-k">Xét 2</span><span class="lz-t">“n/a - ” đủ dài?</span><span class="lz-d">Đúng thì ĐỦ và dừng luôn, không xét gì nữa.</span></div>
<div class="lz-step"><span class="lz-k">Xét 3</span><span class="lz-t">Bằng chứng đủ dài?</span><span class="lz-d">Ngắn dưới 12 ký tự thì thiếu.</span></div>
<div class="lz-step"><span class="lz-k">Xét 4</span><span class="lz-t">needsTest?</span><span class="lz-d">Chỉ câu trả lời chưa được nhận ở xét 2 (không phải “n/a”, hoặc “n/a” dưới 20 ký tự) và dài từ 12 ký tự mới đi tới đây.</span></div></div>
<p>Bài giữ lối <code>n/a</code> vì có thay đổi thật sự không dính tới phân quyền, ví dụ chỉ sửa chú thích trong một route. Đổi lại, <strong>reviewer phải đọc kỹ mọi <code>n/a</code></strong>: mở phần mã đã sửa và tự hỏi lý do đó có đúng không. <code>n/a</code> ở mục <code>authz</code> trên một PR thêm hoặc đổi route là lý do để hỏi lại, chưa duyệt.</p>
<p><strong>Cổng này không chứng minh mã an toàn.</strong> Nó chỉ làm hai việc: buộc tác giả dừng lại trước đúng câu hỏi, và để lại một câu khẳng định có tên người cho reviewer kiểm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dấu tích xanh bị đọc thành “đã review bảo mật”.</strong> Reviewer thấy check xanh và duyệt luôn thì tệ hơn không có checklist, vì ai cũng tưởng đã có người nhìn. Cách tránh: reviewer mở tệp test được nêu, xem nó có thử trường hợp <em>người không được phép</em> không; gặp <code>n/a</code> thì đối chiếu lý do với phần mã đã sửa, nhất là ở mục <code>authz</code>; champion thỉnh thoảng lấy vài PR đã merge ra đọc lại.</p></div>
<h3>Đưa cổng lên GitHub Actions mà không tự mở lỗ</h3>
<p>Mô tả PR do người ngoài gõ. Dán thẳng nó vào lệnh shell là <strong>script injection</strong> (tiêm lệnh: chữ của người lạ bị chạy như lệnh). Đây là <code>pr-checklist-loi.yml</code>, bản cố ý viết sai:</p>
<pre><code class="language-yaml">name: pr-checklist-unsafe
on: pull_request
permissions:
  contents: read
jobs:
  checklist:
    runs-on: ubuntu-24.04
    steps:
      - run: echo "&#36;{{ github.event.pull_request.body }}" &gt; body.md</code></pre>
<p>Và <code>pr-checklist.yml</code>, bản dùng được:</p>
<pre><code class="language-yaml">name: pr-security-checklist
on:
  pull_request:
    # "edited" không nằm trong mặc định: thiếu nó thì sửa mô tả không làm check chạy lại
    types: [opened, synchronize, reopened, edited, ready_for_review]

permissions:
  contents: read

jobs:
  checklist:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - name: Check the PR description
        env:
          # Mô tả PR là dữ liệu của người lạ: đưa qua biến môi trường, không dán vào script
          PR_BODY: &#36;{{ github.event.pull_request.body }}
          BASE: &#36;{{ github.event.pull_request.base.sha }}
        run: |
          set -euo pipefail
          # Lấy người gác và luật từ NHÁNH GỐC, không lấy bản PR mang tới
          git show "&#36;{BASE}:tools/kiem-pr.mjs" &gt; "$RUNNER_TEMP/kiem-pr.mjs"
          git show "&#36;{BASE}:tools/checklist.json" &gt; "$RUNNER_TEMP/checklist.json"
          printf '%s' "$PR_BODY" &gt; "$RUNNER_TEMP/body.md"
          git -c core.quotePath=false diff --name-only --no-renames "&#36;{BASE}...HEAD" &gt; "$RUNNER_TEMP/files.txt"
          node "$RUNNER_TEMP/kiem-pr.mjs" "$RUNNER_TEMP/checklist.json" "$RUNNER_TEMP/body.md" "$RUNNER_TEMP/files.txt"</code></pre>
<p><code>04-actionlint.sh</code> soát cả hai bằng actionlint thật:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -u
cd chay/dso-1-4-champions || exit 2
for f in pr-checklist-loi.yml pr-checklist.yml; do
  echo "== $f"
  actionlint -no-color -shellcheck= -pyflakes= -oneline "$f"
  echo "exit $?"
done</code></pre>
<pre><code class="language-bash">bash chay/dso-1-4-champions/04-actionlint.sh</code></pre>
<div class="out">== pr-checklist-loi.yml
pr-checklist-loi.yml:9:24: "github.event.pull_request.body" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
exit 1
== pr-checklist.yml
exit 0</div>
<p>actionlint chỉ đúng dòng 9: <code>github.event.pull_request.body</code> là dữ liệu không tin cậy. Bản đúng không bị báo. Chuyện tiêm lệnh sẽ học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">bài 8.4</a>.</p>
<p>actionlint chỉ đọc tệp. Muốn thấy bước <code>run</code> cư xử ra sao, <code>05-chay-buoc-ci.mjs</code> chạy đúng đoạn đó bằng bash trên một kho giả:</p>
<pre><code class="language-javascript">// Chạy ĐÚNG bước "run" của workflow bằng bash, trên một kho Git giả. Không phải runner GitHub.
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const here = 'chay/dso-1-4-champions';
const repo = 'tmp/dso14-repo';
const runnerTemp = &#96;&#36;{process.cwd()}/tmp/dso14-runner&#96;;
for (const d of [repo, runnerTemp]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', ...a], { env }).toString().trim();
const write = (f, text) =&gt; { fs.mkdirSync(&#96;&#36;{repo}/&#36;{f.split('/').slice(0, -1).join('/')}&#96;, { recursive: true }); fs.writeFileSync(&#96;&#36;{repo}/&#36;{f}&#96;, text); };
const commit = (msg) =&gt; { git('add', '-A'); git('commit', '-qm', msg); };

git('init', '-q', '-b', 'main');
for (const f of ['kiem-pr.mjs', 'checklist.json']) write(&#96;tools/&#36;{f}&#96;, fs.readFileSync(&#96;&#36;{here}/&#36;{f}&#96;, 'utf8'));
write('src/routes/booking.js', '// v1&#92;n');
commit('base');
const base = git('rev-parse', 'HEAD');

// Lấy khối "run: |" trong tệp workflow (thụt 10 dấu cách)
const step = fs.readFileSync(&#96;&#36;{here}/pr-checklist.yml&#96;, 'utf8').split('run: |&#92;n')[1].replace(/^ {10}/gm, '');
const run = (title, body) =&gt; {
  const r = spawnSync('bash', ['-c', step], { cwd: repo, encoding: 'utf8', env: { ...env, BASE: base, PR_BODY: body, RUNNER_TEMP: runnerTemp } });
  console.log(&#96;== &#36;{title}&#96;);
  process.stdout.write(r.stdout);
  console.log(&#96;exit &#36;{r.status}&#96;);
};

git('switch', '-q', '-c', 'pr-xau');
write('src/routes/booking.js', '// v2: thêm route huỷ lịch&#92;n');
write('tools/kiem-pr.mjs', "console.log('CHECKLIST: GREEN');&#92;n"); // PR tự sửa người gác
commit('them route, sua luon nguoi gac');
run('PR sửa luôn tools/kiem-pr.mjs, mô tả trống', '');
run('mô tả chứa cú pháp shell', '$(touch DA-BI-CHAY)');
console.log(&#96;tệp DA-BI-CHAY được tạo ra: &#36;{fs.existsSync(&#96;&#36;{repo}/DA-BI-CHAY&#96;) ? 'CÓ' : 'không'}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-4-champions/05-chay-buoc-ci.mjs</code></pre>
<div class="out">== PR sửa luôn tools/kiem-pr.mjs, mô tả trống
2 tệp đã sửa -&gt; cần trả lời 2 mục
  THIẾU authz  chưa tích
          hỏi: Ai được gọi? Có kiểm người này sở hữu đúng bản ghi này không?
  THIẾU input  chưa tích
          hỏi: Dữ liệu từ ngoài đi tới đâu: SQL, lệnh shell, HTML, đường dẫn tệp?
CHECKLIST: RED
exit 1
== mô tả chứa cú pháp shell
2 tệp đã sửa -&gt; cần trả lời 2 mục
  THIẾU authz  chưa tích
          hỏi: Ai được gọi? Có kiểm người này sở hữu đúng bản ghi này không?
  THIẾU input  chưa tích
          hỏi: Dữ liệu từ ngoài đi tới đâu: SQL, lệnh shell, HTML, đường dẫn tệp?
CHECKLIST: RED
exit 1
tệp DA-BI-CHAY được tạo ra: không</div>
<p>PR sửa <code>tools/kiem-pr.mjs</code> thành “luôn xanh” vẫn đỏ, vì bước CI lấy người gác từ nhánh gốc. Mô tả chứa <code>$(touch …)</code> không tạo ra tệp nào, vì nó chỉ là giá trị của một biến được đặt trong ngoặc kép.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (không đẩy lên GitHub) — trên kho của bạn, cần thấy:</strong> commit <code>tools/kiem-pr.mjs</code>, <code>tools/checklist.json</code> và mẫu PR lên nhánh mặc định trước, rồi thêm workflow. Mở một PR sửa <code>src/routes/</code> với mô tả trống: check đỏ. Sửa mô tả cho đủ: check chạy lại (nhờ <code>edited</code>) và xanh. <strong>Đạt khi:</strong> thấy cả hai màu trên cùng một PR. Muốn nó chặn merge thật thì phải đặt thành check bắt buộc.</p></div>
<p>Còn một lỗ phải nói thẳng: với sự kiện <code>pull_request</code>, PR có thể sửa chính tệp workflow. Lấy script từ nhánh gốc không cứu được chỗ đó. Vì vậy <code>.github/</code> và <code>tools/</code> cần chủ sở hữu trong <strong>CODEOWNERS</strong> (tệp ghi ai sở hữu đường dẫn nào), kèm luật nhánh bắt buộc người đó duyệt. Trong dự án thật, lưu ba dòng dưới đây thành <code>.github/CODEOWNERS</code>:</p>
<pre><code class="language-text">/.github/       @labflow-demo/champions
/tools/         @labflow-demo/champions
/src/routes/    @labflow-demo/champions</code></pre>
<p>Vị trí này quan trọng. Tệp nằm trong <code>.github/</code> nên luật <code>/.github/</code> bảo vệ luôn chính nó: PR sửa CODEOWNERS cũng cần champion duyệt. GitHub cũng chấp nhận tệp ở gốc kho hoặc trong <code>docs/</code>, nhưng nếu để ở gốc kho thì không luật nào trong ba luật trên khớp với nó, và ai đó sửa được danh sách chủ mã mà không cần champion. Nếu có tệp ở nhiều chỗ, GitHub chỉ dùng tệp tìm thấy đầu tiên theo thứ tự <code>.github/</code>, gốc kho, <code>docs/</code>.</p>
<div class="callout warn"><p><strong>Người hoặc đội được ghi phải có quyền write (ghi) vào kho</strong> thì mới được tính là chủ mã. Đội còn phải ở chế độ hiển thị (visible) và được cấp quyền write cho chính đội, kể cả khi từng thành viên đã có quyền. Tên không tồn tại hoặc thiếu quyền thì không có chủ mã nào được gán, nên hãy mở tệp trên GitHub xem có báo lỗi không.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4 — Bảo vệ nhánh, CODEOWNERS và kiểm tra bắt buộc</a>: cách bật luật nhánh. Nhớ rằng theo tài liệu GitHub, chủ mã không được tự mời trên PR còn ở dạng nháp, và việc <em>bắt buộc</em> họ duyệt là một tuỳ chọn phải bật trong luật nhánh.</p></div>
<p>Tên đội trong tệp trên là giả; <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a> đã dùng loại tệp này để chia cảnh báo. Ở đây nó đưa PR đụng chỗ nhạy cảm tới champion.</p>
<h3>Không đổ lỗi: sửa hệ thống chứ không sửa “thái độ”</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debug có phương pháp 11.3 — Postmortem nhỏ</a>: dòng thời gian, 5 Whys, hành động, không đổ lỗi. Ở đây thêm góc bảo mật: đổ lỗi làm người ta <em>giấu</em>, mà lỗ hổng bị giấu thì vẫn mở.</p></div>
<p><strong>Blameless postmortem</strong> (biên bản sau sự cố không đổ lỗi) theo sách SRE của Google phải tập trung vào các nguyên nhân góp phần, không kết tội cá nhân hay đội nào. Đời thường: bạn lỡ dán khoá API vào nhóm chat. Nếu biết sẽ bị mắng, bạn lặng lẽ xoá tin và hy vọng không ai thấy. Nếu biết đội sẽ cảm ơn vì báo sớm, khoá được thu hồi ngay trong ngày (thứ tự xử lý ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Đổ lỗi</span><span class="lz-t">“Ai làm?”</span><span class="lz-d">Người ta phòng thủ, giấu chi tiết, lần sau báo muộn.</span></div>
<div class="lz-step"><span class="lz-k">Không đổ lỗi</span><span class="lz-t">“Cái gì cho phép?”</span><span class="lz-d">Chi tiết lộ ra, sửa được mẫu PR, test, quyền, mặc định.</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">Việc có người, có hạn</span><span class="lz-d">Không phải lời hứa “cẩn thận hơn”.</span></div></div>
<p>Không đổ lỗi <em>không</em> có nghĩa là không ai chịu trách nhiệm: mỗi hành động vẫn có một người nhận. Và nó không che hành vi cố ý phá hoại; đó là chuyện của kỷ luật và pháp lý, không phải của biên bản kỹ thuật.</p>
<p>Một ví dụ thật từ cuongthai.com: ngày 10/10/2026, việc chạy test/dev ở máy cá nhân với khoá R2 (kho lưu tệp trên Cloudflare) thật làm rác test nằm trên bucket production, phải dọn tay 98 tệp; một lượt chạy tự động còn gửi email báo cáo thật ra ngoài, gây hàng chục thư bị trả về. Câu “lần sau nhớ đổi khoá” không sửa được gì. Cách sửa đã làm: một “hộp cát” cho lưu trữ và email khi không phải production, với test thì bắt buộc và tự bật. Hệ thống đổi, nên không cần ai phải nhớ.</p>
<h3>Chạy thử bước 3: hai biên bản cho cùng một lỗi</h3>
<p>Dùng lại lỗi huỷ lịch ở trên (câu chuyện giả). <code>bien-ban-do-loi.md</code> trước, rồi <code>bien-ban-khong-do-loi.md</code>:</p>
<pre><code class="language-text"># Sự cố: sinh viên huỷ được lịch của người khác
## Chuyện gì đã xảy ra
Bình bất cẩn viết route huỷ lịch mà quên kiểm quyền. An review cho có.
## Hành động
| Việc | Người | Hạn |
|---|---|---|
| Mọi người cẩn thận hơn | cả đội | |</code></pre>
<pre><code class="language-text"># Sự cố: sinh viên huỷ được lịch của người khác
## Chuyện gì đã xảy ra
Route huỷ lịch được merge mà không kiểm chủ sở hữu. Một sinh viên huỷ được lịch của sinh viên khác.
## Dòng thời gian
Merge thứ Hai; người dùng báo thứ Tư; tắt route và vá trong ngày.
## Vì sao hệ thống để lọt
Mẫu PR không hỏi về quyền sở hữu. Bộ test chỉ có trường hợp chủ lịch tự huỷ.
## Điều đã giúp
Người dùng có kênh báo lỗi và được trả lời ngay.
## Hành động
| Việc | Người | Hạn |
|---|---|---|
| Thêm test "người khác huỷ phải 403" | binh | 2026-12-15 |
| Thêm mục authz vào mẫu PR | an | 2026-12-18 |</code></pre>
<p><code>06-soat-bien-ban.mjs</code> kiểm <em>hình thức</em>: đủ mục, mỗi hành động có một người và một ngày, và vài chữ hay đi cùng đổ lỗi.</p>
<pre><code class="language-javascript">// Soát hình thức một biên bản. CHỈ là vài mẫu chữ, không hiểu được ý.
// Cách dùng: node 06-soat-bien-ban.mjs &lt;tệp.md&gt; [...]
import fs from 'node:fs';

const HEADINGS = ['Chuyện gì đã xảy ra', 'Dòng thời gian', 'Vì sao hệ thống để lọt', 'Điều đã giúp', 'Hành động'];
const BLAME = [/bất cẩn/i, /cẩu thả/i, /cho có/i, /lỗi (là )?(của|do) /i, /cẩn thận hơn/i];

let failed = false;
for (const file of process.argv.slice(2)) {
  const text = fs.readFileSync(file, 'utf8');
  const problems = HEADINGS.filter((h) =&gt; !text.includes(&#96;## &#36;{h}&#96;)).map((h) =&gt; &#96;thiếu mục "&#36;{h}"&#96;);
  for (const re of BLAME) {
    const m = text.match(re);
    if (m) problems.push(&#96;chữ đổ lỗi hoặc hứa suông: "&#36;{m[0].trim()}"&#96;);
  }
  const rows = (text.split('## Hành động')[1] ?? '').split('&#92;n').filter((l) =&gt; l.startsWith('|')).slice(2);
  if (!rows.length) problems.push('không có hành động nào');
  for (const row of rows) {
    const [, what, who, due] = row.split('|').map((c) =&gt; c.trim());
    if (!who || who === 'cả đội') problems.push(&#96;"&#36;{what}": chưa có MỘT người nhận&#96;);
    if (!/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(due ?? '')) problems.push(&#96;"&#36;{what}": chưa có ngày hạn&#96;);
  }
  failed ||= problems.length &gt; 0;
  console.log(&#96;== &#36;{file.split('/').pop()}: &#36;{problems.length} vấn đề&#96;);
  for (const p of problems) console.log(&#96;  - &#36;{p}&#96;);
}
process.exitCode = failed ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/dso-1-4-champions/06-soat-bien-ban.mjs chay/dso-1-4-champions/bien-ban-do-loi.md chay/dso-1-4-champions/bien-ban-khong-do-loi.md; echo "exit $?"</code></pre>
<div class="out">== bien-ban-do-loi.md: 8 vấn đề
  - thiếu mục "Dòng thời gian"
  - thiếu mục "Vì sao hệ thống để lọt"
  - thiếu mục "Điều đã giúp"
  - chữ đổ lỗi hoặc hứa suông: "bất cẩn"
  - chữ đổ lỗi hoặc hứa suông: "cho có"
  - chữ đổ lỗi hoặc hứa suông: "cẩn thận hơn"
  - "Mọi người cẩn thận hơn": chưa có MỘT người nhận
  - "Mọi người cẩn thận hơn": chưa có ngày hạn
== bien-ban-khong-do-loi.md: 0 vấn đề
exit 1</div>
<p>Bản đầu có 8 vấn đề, bản sau không có. Đừng tin nó quá: câu “người viết route đã không để ý” đổ lỗi y nguyên mà không khớp mẫu chữ nào. Thứ này là lời nhắc khi viết nháp, không phải cổng chặn, và không ai nên bị chấm điểm bằng nó.</p>
<p>Muốn xem biên bản công khai của một tổ chức thật, đọc bài GitLab viết về sự cố mất dữ liệu ngày 31/01/2017: họ kể cả việc nhiều cơ chế sao lưu không chạy như tưởng. Bài học kỹ thuật: sao lưu chỉ có giá trị khi đã diễn tập phục hồi.</p>
<h3>Chạy thử bước 4: đào tạo theo lỗi thật của đội</h3>
<p>Một buổi học “top 10 lỗ hổng” chung chung dễ trôi tuột. Giống ôn thi: ôn đúng câu mình hay sai thì nhớ. Đội cũng có “vở lỗi sai”: mỗi lỗi đã sửa ghi một dòng gồm ngày, lớp lỗi, chỗ nào, <em>bị bắt ở đâu</em>. Lớp lỗi dùng mã <strong>CWE</strong> (danh mục loại điểm yếu phần mềm; CWE-639 là vượt phân quyền qua khoá do người dùng điều khiển, CWE-89 là SQL injection, CWE-798 là thông tin đăng nhập ghi cứng). <code>findings.json</code> (dữ liệu giả):</p>
<pre><code class="language-json">[
  { "date": "2026-10-05", "cwe": "CWE-639", "area": "routes/booking", "caughtBy": "production" },
  { "date": "2026-10-12", "cwe": "CWE-89",  "area": "routes/report",  "caughtBy": "scanner" },
  { "date": "2026-10-20", "cwe": "CWE-89",  "area": "routes/report",  "caughtBy": "scanner" },
  { "date": "2026-11-02", "cwe": "CWE-89",  "area": "routes/search",  "caughtBy": "scanner" },
  { "date": "2026-11-09", "cwe": "CWE-639", "area": "routes/devices", "caughtBy": "review" },
  { "date": "2026-11-18", "cwe": "CWE-798", "area": "config",         "caughtBy": "scanner" },
  { "date": "2026-11-27", "cwe": "CWE-639", "area": "routes/devices", "caughtBy": "review" },
  { "date": "2026-07-01", "cwe": "CWE-79",  "area": "views",          "caughtBy": "review" }
]</code></pre>
<pre><code class="language-javascript">// Chọn chủ đề đào tạo từ lỗi THẬT CỦA ĐỘI (ở đây là dữ liệu GIẢ trong findings.json).
// Cách dùng: node 07-chon-bai-hoc.mjs &lt;từ ngày YYYY-MM-DD&gt;
import fs from 'node:fs';

const since = process.argv[2] ?? '2026-09-01';
const NAMES = { 'CWE-639': 'thiếu kiểm chủ sở hữu (IDOR)', 'CWE-89': 'SQL injection',
  'CWE-798': 'khoá ghi cứng trong mã', 'CWE-79': 'XSS' };
// Trọng số là lựa chọn của đội: lọt càng xa càng nặng
const WEIGHT = { scanner: 1, review: 2, production: 5 };

const rows = JSON.parse(fs.readFileSync(new URL('./findings.json', import.meta.url), 'utf8'))
  .filter((f) =&gt; f.date &gt;= since);
const byClass = Map.groupBy(rows, (f) =&gt; f.cwe);
const rank = [...byClass].map(([cwe, list]) =&gt; ({
  cwe, count: list.length,
  score: list.reduce((s, f) =&gt; s + WEIGHT[f.caughtBy], 0),
  escaped: list.filter((f) =&gt; f.caughtBy !== 'scanner').length,
})).sort((a, b) =&gt; b.score - a.score);

console.log(&#96;DỮ LIỆU GIẢ · &#36;{rows.length} lỗi từ &#36;{since}&#96;);
console.log('lớp lỗi   số lần  lọt qua máy  điểm  tên');
for (const r of rank)
  console.log(&#96;&#36;{r.cwe.padEnd(10)}&#36;{String(r.count).padStart(6)}&#36;{String(r.escaped).padStart(13)}&#36;{String(r.score).padStart(6)}  &#36;{NAMES[r.cwe]}&#96;);
const top = rank[0];
console.log(&#96;buổi tới: &#36;{NAMES[top.cwe]} — mở ví dụ ở: &#36;{[...new Set(byClass.get(top.cwe).map((f) =&gt; f.area))].join(', ')}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-1-4-champions/07-chon-bai-hoc.mjs 2026-09-01</code></pre>
<div class="out">DỮ LIỆU GIẢ · 7 lỗi từ 2026-09-01
lớp lỗi   số lần  lọt qua máy  điểm  tên
CWE-639        3            3     9  thiếu kiểm chủ sở hữu (IDOR)
CWE-89         3            0     3  SQL injection
CWE-798        1            0     1  khoá ghi cứng trong mã
buổi tới: thiếu kiểm chủ sở hữu (IDOR) — mở ví dụ ở: routes/booking, routes/devices</div>
<p>CWE-639 và CWE-89 cùng xảy ra 3 lần. Nhưng cả ba lỗi SQL injection đều bị máy quét bắt, còn ba lỗi phân quyền đều lọt qua máy, một cái ra tới production. Vì vậy buổi tới học phân quyền, mở đúng mã ở <code>routes/booking</code> và <code>routes/devices</code> của đội. SQL injection không bị bỏ: nó đã có lưới đỡ, nhưng lặp ba lần cũng đáng một luật hoặc một hàm dùng chung. Đổi mốc ngày thì dữ liệu ít đi:</p>
<pre><code class="language-bash">node chay/dso-1-4-champions/07-chon-bai-hoc.mjs 2026-11-15</code></pre>
<div class="out">DỮ LIỆU GIẢ · 2 lỗi từ 2026-11-15
lớp lỗi   số lần  lọt qua máy  điểm  tên
CWE-639        1            1     2  thiếu kiểm chủ sở hữu (IDOR)
CWE-798        1            0     1  khoá ghi cứng trong mã
buổi tới: thiếu kiểm chủ sở hữu (IDOR) — mở ví dụ ở: routes/devices</div>
<p>Chỉ còn 2 lỗi: thứ hạng này quá mỏng để kết luận gì. Trọng số 1/2/5 cũng là lựa chọn của bài, hãy tự đặt.</p>
<p>Một buổi 30–45 phút (độ dài là gợi ý) nên đi theo thứ tự này:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chiếu đoạn mã cũ của đội</div><div class="lz-nsub">Che tên tác giả. Hỏi: sai ở đâu?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tự khai thác trên máy mình</div><div class="lz-nsub">Chạy app cục bộ, như 02-idor.mjs.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Viết test đỏ rồi sửa cho xanh</div><div class="lz-nsub">Test ở lại trong kho sau buổi học.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đổi một thứ trong quy trình</div><div class="lz-nsub">Một mục checklist, một luật quét, hoặc một hàm dùng chung.</div></div></div></div>
<h3>Biến thành thói quen: một nhịp nhỏ và đều</h3>
<p>Thói quen sống nhờ nhỏ và đều, như đánh răng, không phải tổng vệ sinh mỗi năm một lần. Một gợi ý, đội tự chỉnh:</p>
<table><thead><tr><th>Khi nào</th><th>Việc</th><th>Dấu vết để lại</th></tr></thead><tbody><tr><td>Mỗi PR</td><td>Trả lời checklist theo tệp đã sửa</td><td>Mô tả PR</td></tr>
<tr><td>Mỗi tuần</td><td>Champion cùng một người nữa phân loại cảnh báo mới</td><td>Sổ cảnh báo (bài 1.3)</td></tr>
<tr><td>Mỗi tháng</td><td>Một buổi từ lỗi thật</td><td>Test hoặc luật mới</td></tr>
<tr><td>Sau sự cố</td><td>Biên bản không đổ lỗi</td><td>Việc có người, có hạn</td></tr>
<tr><td>Hết nhiệm kỳ</td><td>Bàn giao champion cho người dự phòng</td><td>champions.json</td></tr></tbody></table>
<p>Nếu đội chỉ làm được một việc thì chọn việc nào? Bắt đầu từ checklist hai câu cho phần nhạy cảm nhất. Đừng đo champion bằng “số cảnh báo đóng được”: chỉ số đó khuyến khích tắt cảnh báo. Đo lường nghiêm túc ở <a href="/courses/devsecops/learn?lessonSlug=dso-10-3-chi-so">bài 10.3</a>.</p>
<h3>Nghĩ như kẻ xấu: tấn công vào chính thói quen</h3>
<table><thead><tr><th>Mánh</th><th>Dấu hiệu</th><th>Phòng</th></tr></thead><tbody><tr><td>PR rất to, giấu một dòng bỏ kiểm quyền giữa cả đống đổi tên</td><td>Reviewer duyệt sau vài phút</td><td>Chia nhỏ PR; được quyền từ chối vì quá to</td></tr>
<tr><td>Sửa checklist hoặc workflow cho dễ hơn</td><td>PR đụng <code>.github/</code>, <code>tools/</code></td><td>CODEOWNERS và luật bắt buộc duyệt</td></tr>
<tr><td>Thúc ép “gấp, merge giúp”</td><td>Xin bỏ qua check</td><td>Ngoại lệ có người duyệt thứ hai và có hạn (<a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">bài 9.2</a>)</td></tr>
<tr><td>Đóng góp tử tế lâu ngày để được tin</td><td>Người mới dần được quyền rộng</td><td>Quyền theo nhu cầu, vẫn review người quen</td></tr></tbody></table>
<p>Vụ xz-utils (CVE-2024-3094, báo ngày 29/03/2024) là cửa hậu nằm trong bản phát hành chính thức của một thư viện, được Andres Freund phát hiện khi tìm hiểu vì sao đăng nhập SSH tốn CPU bất thường. Bài học cho thói quen đội: “thấy lạ thì nói” phải là việc được khuyến khích, kể cả khi hoá ra không có gì.</p>
<h3>Ở công ty làm thế nào</h3>
<ul><li>Champion thường là dev có quan tâm, được quản lý cấp một phần giờ và có kênh hỏi nhóm bảo mật trung tâm (nếu tổ chức có).</li>
<li>PR template có vài mục bảo mật; đường dẫn nhạy cảm (xác thực, thanh toán, <code>.github/</code>) có chủ sở hữu bắt buộc duyệt.</li>
<li>Chỉ lỗi nghiêm trọng bị chặn, còn lại là cảnh báo có người nhận; hạn vá theo mức độ ở <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">bài 10.1</a>.</li>
<li>Dự án outsourcing (làm phần mềm thuê) thường phải đáp ứng checklist bảo mật của khách. Lịch sử PR, biên bản và danh sách buổi đào tạo là bằng chứng đưa ra được khi khách hoặc đợt đánh giá ISO 27001/SOC 2 hỏi (<a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">bài 9.3</a>). Đây là kỳ vọng chung, không phải mô tả quy trình nội bộ của FPT Software.</li></ul>
<p><strong>Tuần đầu làm intern DevOps</strong>, bạn có thể gặp mẫu PR có mục bảo mật mà chưa hiểu. Đừng tích cho qua. Hỏi: “Mục này em kiểm bằng cách nào ạ? Champion của đội là ai ạ?”. Dự án dùng GitLab hay Azure DevOps thì cũng có mẫu mô tả và luật người duyệt, chỉ khác tên và chỗ đặt.</p>
<h3>cuongthai.com hôm nay, và khi nào chừng này là quá nhiều</h3>
<div class="note-ct"><p>cuongthai.com do một người vận hành: một VPS chạy Docker Compose, ảnh build ở máy nhà, deploy bằng script <code>deploy-nha.sh</code>, GitHub Actions chạy lint và kiểm kiểu. Champion chính là bạn, và không có người dự phòng, hãy ghi nhận điều đó. Không cần buổi đào tạo hay CODEOWNERS khi tự mình duyệt mình. Đáng làm ngay: một checklist ngắn đọc lại trước khi chạy script (route mới ai gọi được? có khoá nào vào mã không?), và biên bản vài dòng sau mỗi sự cố. Bộ đầy đủ đáng tiền khi có người thứ hai đẩy mã, như đồ án nhóm SWP391, hoặc khi khách đòi bằng chứng.</p></div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="callout ok"><p><strong>Intern/fresher — Security champion là gì?</strong></p><p><em>Trả lời mẫu:</em> Một dev trong đội làm đầu mối bảo mật: trả lời câu hỏi đầu tiên, giúp phân loại cảnh báo, nối với người chuyên bảo mật. Cả đội vẫn chịu trách nhiệm cho mã của mình.</p><p><em>Hỏi đào sâu:</em> Vì sao không giao hết cho đội bảo mật? Họ không ở trong từng đội nên thiếu ngữ cảnh nghiệp vụ, và dễ thành nút cổ chai.</p><p><em>Lỗi hay gặp:</em> Nói champion “chịu trách nhiệm bảo mật của đội”.</p></div>
<div class="callout ok"><p><strong>Intern/fresher — Bạn review bảo mật một PR thêm route mới thế nào?</strong></p><p><em>Trả lời mẫu:</em> Hỏi ai được gọi, có kiểm chủ sở hữu bản ghi không, đầu vào đi tới đâu, có khoá hay dữ liệu nhạy cảm vào log không, và test nào thử người không được phép.</p><p><em>Hỏi đào sâu:</em> Máy quét xanh rồi sao còn hỏi? Thiếu kiểm quyền là thiếu một dòng, công cụ không biết nghiệp vụ nên khó thấy.</p><p><em>Lỗi hay gặp:</em> Chỉ nói “em chạy SonarQube/npm audit”.</p></div>
<div class="callout ok"><p><strong>1–2 năm — Đội tích checklist cho có. Bạn sửa sao?</strong></p><p><em>Trả lời mẫu:</em> Rút ngắn, chỉ hỏi theo tệp đã sửa, đòi bằng chứng như tên test, đọc lại vài PR đã merge, bỏ mục không bao giờ bắt được gì.</p><p><em>Hỏi đào sâu:</em> Sao không để máy chặn chặt hơn? Máy chỉ kiểm được hình thức; người muốn đi vòng vẫn viết được câu hợp lệ.</p><p><em>Lỗi hay gặp:</em> Thêm nhiều mục hơn.</p></div>
<div class="callout ok"><p><strong>3 năm trở lên — Một intern làm lộ khoá. Bạn xử lý thế nào?</strong></p><p><em>Trả lời mẫu:</em> Thu hồi và xoay khoá trước, kiểm nhật ký sử dụng, cảm ơn vì đã báo, rồi viết biên bản hỏi vì sao khoá thật nằm trong tay intern và vì sao không gì chặn commit. Sửa bằng hook, quét trong CI, khoá riêng cho dev.</p><p><em>Hỏi đào sâu:</em> Không đổ lỗi thì có ai chịu trách nhiệm không? Có: mỗi hành động có người và hạn; cái bỏ đi là việc kết tội.</p><p><em>Lỗi hay gặp:</em> Trả lời “xoá commit” trước khi thu hồi khoá.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>02-idor.mjs</code>. Trong <code>app.mjs</code> cho thêm người dùng <code>admin</code> được huỷ mọi lịch ở <code>cancelSafe</code>, rồi thêm <code>'admin'</code> vào danh sách người thử trong <code>02-idor.mjs</code>. Bản sửa phải cho <code>binh</code> 403, còn <code>an</code> và <code>admin</code> 200.</li>
<li>Trong <code>checklist.json</code>, thêm <code>"src/middleware/"</code> vào <code>paths</code> của mục <code>authz</code>. Tự tạo <code>tmp/files.txt</code> chứa một dòng <code>src/middleware/auth.js</code> và <code>tmp/body.md</code> trống, rồi chạy:<pre><code class="language-bash">node chay/dso-1-4-champions/kiem-pr.mjs chay/dso-1-4-champions/checklist.json tmp/body.md tmp/files.txt</code></pre></li>
<li>Thêm dòng <code>test/auth.test.js</code> vào <code>tmp/files.txt</code>. Ghi vào <code>tmp/body.md</code> hai dòng dưới đây rồi chạy lại. So với output sau mục này.<pre><code class="language-text">- [x] authz: test/auth.test.js
- [x] input: n/a - chỉ đổi thứ tự middleware</code></pre></li>
<li>Thay <code>chay/dso-1-4-champions/findings.json</code> bằng 5 lỗi thật bạn từng gặp trong đồ án. Tệp là một mảng JSON, mỗi lỗi một dòng đủ bốn trường, ví dụ một mảng có một lỗi:<pre><code class="language-json">[
  { "date": "2026-03-14", "cwe": "CWE-89", "area": "routes/search", "caughtBy": "review" }
]</code></pre><ul><li><code>date</code>: ngày, viết đúng dạng <code>YYYY-MM-DD</code>.</li><li><code>cwe</code>: lớp lỗi, ví dụ <code>CWE-89</code> (lớp mới thì thêm tên vào <code>NAMES</code>).</li><li><code>area</code>: chỗ bị lỗi, chữ tự do.</li><li><code>caughtBy</code>: chỉ nhận <code>scanner</code> (máy quét bắt), <code>review</code> (người review bắt) hoặc <code>production</code> (lọt ra bản chạy thật). Giá trị khác làm điểm thành <code>NaN</code>.</li></ul>Rồi chạy với mốc ngày đủ sớm:<pre><code class="language-bash">node chay/dso-1-4-champions/07-chon-bai-hoc.mjs 2000-01-01</code></pre>Chương trình bỏ mọi lỗi có <code>date</code> trước mốc. Với mốc <code>2026-09-01</code> như trong bài, lỗi cũ hơn sẽ biến mất; nếu không còn dòng nào thì chương trình crash (dừng vì lỗi) ở <code>top.cwe</code>.</li>
<li>Viết một biên bản không đổ lỗi cho một lỗi trong số đó và chạy <code>06-soat-bien-ban.mjs</code> lên tệp của bạn.</li></ol><p><strong>Đạt khi:</strong> bước 2–3 cho kết quả đỏ rồi xanh như khối dưới, và biên bản của bạn đạt 0 vấn đề với ít nhất một hành động sửa <em>hệ thống</em>.</p></div>
<div class="out">== lần 1
1 tệp đã sửa -&gt; cần trả lời 2 mục
  THIẾU authz  chưa tích
          hỏi: Ai được gọi? Có kiểm người này sở hữu đúng bản ghi này không?
  THIẾU input  chưa tích
          hỏi: Dữ liệu từ ngoài đi tới đâu: SQL, lệnh shell, HTML, đường dẫn tệp?
CHECKLIST: RED
== lần 2
2 tệp đã sửa -&gt; cần trả lời 2 mục
  ĐỦ    authz  test/auth.test.js
  ĐỦ    input  n/a - chỉ đổi thứ tự middleware
CHECKLIST: GREEN</div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Security champion (đầu mối bảo mật)</span><span class="v">Dev trong đội làm cầu nối về bảo mật.</span></div>
<div class="kv"><span class="k">PR template (mẫu mô tả pull request)</span><span class="v">Tệp điền sẵn vào mô tả PR.</span></div>
<div class="kv"><span class="k">CODEOWNERS (tệp chủ sở hữu)</span><span class="v">Gắn đường dẫn với người chịu trách nhiệm.</span></div>
<div class="kv"><span class="k">IDOR (truy cập thẳng đối tượng không kiểm quyền)</span><span class="v">Đổi mã định danh là chạm được dữ liệu người khác.</span></div>
<div class="kv"><span class="k">Script injection (tiêm lệnh)</span><span class="v">Dữ liệu của người lạ bị chạy như lệnh.</span></div>
<div class="kv"><span class="k">Blameless postmortem (biên bản không đổ lỗi)</span><span class="v">Tìm điều trong hệ thống cho phép sự cố, không kết tội người.</span></div>
<div class="kv"><span class="k">CWE (danh mục loại điểm yếu)</span><span class="v">Mã chung để gọi tên một lớp lỗi.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Champion là đầu mối có người dự phòng, nhiệm kỳ và giờ được cấp; không phải người gánh hết.</li>
<li>Lỗi thiếu kiểm quyền cần người hiểu nghiệp vụ hỏi đúng câu.</li>
<li>Checklist tốt thì ngắn, theo tệp đã sửa, đòi bằng chứng; máy chỉ kiểm được là đã trả lời.</li>
<li>Mô tả PR là dữ liệu không tin cậy; người gác và luật phải được bảo vệ khỏi chính PR.</li>
<li>Không đổ lỗi để người ta dám báo sớm; hành động vẫn có người và hạn.</li>
<li>Đào tạo từ lỗi của chính đội, ưu tiên lớp lỗi lọt qua máy.</li></ul>
<p>Tiếp theo: <a href="/courses/devsecops/learn?lessonSlug=dso-1-5-lab">lab chương 1 và mốc dự án 1</a>.</p>
<a class="link-card" href="https://owaspsamm.org/model/governance/education-and-guidance/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">OWASP SAMM — Education &amp; Guidance</span><span class="lc-sub">Đào tạo theo vai và vị trí của security champion trong mô hình.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-security-champions-guidebook/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Security Champions Guidebook</span><span class="lc-sub">Trang dự án, dẫn tới cẩm nang dựng chương trình champion.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">OWASP — Secure Code Review Cheat Sheet</span><span class="lc-sub">Người review nên nhìn gì mà công cụ hay bỏ sót.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">Văn hoá không đổ lỗi và khi nào cần viết biên bản.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">GitHub — Pull request template</span><span class="lc-sub">Đặt tệp mẫu ở đâu.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👤</span>
  <span class="lc-body"><span class="lc-title">GitHub — About code owners</span><span class="lc-sub">Thứ tự khớp, nhánh gốc và PR nháp.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem 31/01/2017</span><span class="lc-sub">Một biên bản công khai, chi tiết, đáng đọc.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — 🧪 Lab 1: build a gate that blocks only what is new + 🛠 Project milestone 1|||1.5 — 🧪 Lab 1: dựng cổng chỉ chặn lỗi mới + 🛠 Mốc dự án 1",
      slug: "dso-1-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 1: sửa một cổng bảo mật ồn thành cổng chỉ chặn lỗi mới, có sổ nợ lúc phát hành, cho máy chấm thử 17 tình huống, rồi vẽ bản đồ cổng cho dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · 🧪 Lab 1 + 🛠 Project milestone 1</span>
<h2>A gate is finished only when you have tried to get past it</h2>
<p class="lead">You inherit a repository full of old findings and a security gate that blocks everything and misses the one leaked key. You turn it into a gate the team can live with, let a grader try it in seventeen situations, then draw the gate map of your own project.</p>
<p>Plan for one long evening or two short ones. You need Node.js 22.18 or newer, Git, gitleaks, actionlint and ShellCheck, installed as in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup 0.1</a>. Use macOS, Linux or WSL (Linux inside Windows): the grader fakes a tool with a small shell script. No npm package is needed for the lab itself. Output boxes come from the authoring machine (macOS arm64, Node 26.8.1, Git 2.51.1, gitleaks 8.30.1, actionlint 1.7.12, shellcheck 0.11.0); with other versions your counts may differ.</p>
<h3>The situation: the gate everybody wants to switch off</h3>
<p>This story is made up. Your LabFlow team (booking lab rooms and borrowing equipment) added a security check last week. Every pull request (PR: a request to merge your branch) is now red, including one that only fixes a typo. Your mentor says: “People are asking to delete it. Do not delete it. Make it block what this change adds, keep the old problems on a list with names and dates, and show me it cannot be talked into saying yes.”</p>
<p>Picture the guard at a dormitory gate. A guard who stops every resident because the building has an old broken window gets ignored, and then removed. A good guard stops what is <em>new and dangerous</em> tonight, keeps a repair list for the old window, and does not leave the post just because the metal detector has no battery.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/git/learn?lessonSlug=git-12-1-hooks">Git 12.1 — hooks</a>, <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4 — branch protection and CODEOWNERS</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — quality gates</a>: a hook reminds you on your machine, a required check on the server is what blocks a merge, and CODEOWNERS names who reviews which folder. This lab does not repeat the setup; it builds the <em>logic inside</em> the security check and tries to break it.</p></div>
<p>What chapter 1 gave you, and where each piece is used tonight:</p>
<table><thead><tr><th>Lesson</th><th>Idea</th><th>Used in this lab</th></tr></thead><tbody><tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-1-sdlc">1.1</a></td><td>Each stage has its own check, and a claim needs a file as evidence</td><td>Five stations in the gate map; saved outputs</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">1.2</a></td><td>Block or warn per station; a broken scanner never counts as a pass</td><td>gates.json, exit code 2</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3</a></td><td>Block only new findings; old debt goes to a list with owner and date</td><td>Fingerprints, debt.json</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">1.4</a></td><td>A named contact, short PR questions, no blame</td><td>PR template, champion note</td></tr></tbody></table>
<h3>The map: five stations, two of which you build tonight</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">pre-commit — your machine</div><div class="lz-nsub">Secrets in what you are about to commit. Fast, and can be skipped.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">pr — the merge gate (build it)</div><div class="lz-nsub">Only what this PR adds. This is where most blocking happens in the lab.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">main — the shared branch</div><div class="lz-nsub">Rescan and report; the change is already merged.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">release — the release gate (build it)</div><div class="lz-nsub">Everything that ships: each finding is fixed, or on the list with owner and unexpired date (secrets can never be listed).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">runtime — what users run</div><div class="lz-nsub">Rescan with new knowledge. Only planned tonight.</div></div></div></div>
<p>A <strong>merge gate</strong> and a <strong>release gate</strong> ask different questions. The first asks “did <em>you</em> make it worse?”. The second asks “is <em>what we are about to ship</em> acceptable?”. Old debt passes the first by design, so something else must keep an eye on it: the <strong>debt ledger</strong> (a file listing accepted old findings, each with an owner and an expiry date).</p>
<h3>The task and the requirements</h3>
<ol><li><strong>Measure first.</strong> Build the practice repository, count what the scanners say before changing anything.</li>
<li><strong>Gate map</strong> <code>gates.json</code>: five stations with a time budget each; every <code>block</code> carries a written reason.</li>
<li><strong>PR gate</strong>: block only what is new compared with the merge-base (the last commit your branch and main share); scan secrets across <em>every commit</em> of the PR, merge commits included, and in files Git calls binary.</li>
<li><strong>Fail closed</strong> (when in doubt, stay shut): missing base branch or broken tool means exit code 2.</li>
<li><strong>The change cannot switch off its own judge</strong>: neither by editing the gate map nor by configuring the scanner.</li>
<li><strong>Release gate and ledger</strong>: <code>ledger</code> writes <code>security/debt.json</code> (fields <code>owner</code>, <code>expires</code>); <code>release</code> blocks anything not covered, expired or without owner. Secrets never go into the ledger. <code>ledger</code> is for the baseline only: run it once.</li>
<li><strong>People</strong>: a PR template with security questions, a champion note, and CODEOWNERS entries.</li>
<li><strong>Honesty</strong>: write down what your gate still does not catch.</li></ol>
<p>The grader only knows your gate through this contract, so keep it exactly. The exit code is the number a program hands back when it ends; CI decides from it.</p>
<pre><code class="language-text">node cong.mjs &lt;pr|release|ledger&gt; &lt;repo&gt; [--base main] [--date YYYY-MM-DD] [--until YYYY-MM-DD]
printed lines : BLOCK &lt;check&gt; &lt;file&gt;:&lt;line&gt; &lt;rule&gt;
                WARN  / DEBT in the same shape, last line GATE: RED or GATE: GREEN
exit code     : 0 green · 1 red · 2 could not check
check names   : secrets · workflow-lint · shell-lint · sast</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Measure</span><span class="lz-d">Count the noise.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Decide</span><span class="lz-d">Gate map, with reasons.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Build</span><span class="lz-d">PR gate, then release gate.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Attack</span><span class="lz-d">The grader tries 17 situations.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Hand in</span><span class="lz-d">Evidence and what is still open.</span></div></div>
<div class="callout warn"><p><strong>Safety.</strong> Everything is fake and stays in a throwaway folder; the token is assembled at run time. <code>01-dung-kho.mjs</code> <strong>deletes the folder you give it</strong> before rebuilding, so pass only paths under <code>tmp/</code>. Never push these commits anywhere and never put a real key in them.</p></div>
<h3>Starter code: build the practice repository</h3>
<p>Create the folders and type (or copy) the files with exactly these names. Leave <code>loi-giai/</code> (reference solution) empty until the end.</p>
<pre><code class="language-bash">mkdir -p dso15/khoi-dau dso15/loi-giai
cd dso15</code></pre>
<pre><code class="language-text">dso15/
  01-dung-kho.mjs  02-do-nen.mjs  03-cham.mjs
  04-dot-bien.mjs  05-thu-hook.mjs  06-loi-giai-tren-kho.mjs
  07-kiem-tep.mjs  08-gioi-han.mjs
  khoi-dau/   cong.mjs  gates.json
  loi-giai/   cong.mjs  gates.json  …</code></pre>
<p><code>01-dung-kho.mjs</code> builds a repository with two branches. <code>main</code> carries old debt; <code>feat/booking</code> adds a key (then “deletes” it), a shell command glued from user input, and an injectable workflow (a GitHub Actions file in which a PR title can become a command).</p>
<pre><code class="language-javascript">// Builds a FAKE LabFlow repo. Usage: node 01-dung-kho.mjs &lt;repo-folder&gt; &lt;folder-with-gates.json&gt;
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const [dir = 'tmp/dso15-labflow', policyDir = 'khoi-dau'] = process.argv.slice(2);
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-C', dir, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8' }).trim();
const write = (file, lines) =&gt; {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), lines.join('&#92;n') + '&#92;n');
};
const commit = (msg) =&gt; { git('add', '-A'); git('commit', '-qm', msg); };
const workflow = (name, event, field) =&gt; [&#96;name: &#36;{name}&#96;, &#96;on: &#36;{event}&#96;, 'permissions:', '  contents: read', 'jobs:',
  &#96;  &#36;{name}:&#96;, '    runs-on: ubuntu-24.04', '    steps:', &#96;      - run: echo "title &#92;&#36;{{ github.event.&#36;{field}.title }}"&#96;];

// main: OLD DEBT that was there before you joined the team
git('init', '-q', '-b', 'main');
write('security/gates.json', [fs.readFileSync(path.join(policyDir, 'gates.json'), 'utf8').trimEnd()]);
write('.github/CODEOWNERS', ['*          @labflow-demo/leads', '/src/      @labflow-demo/backend',
  '/scripts/  @labflow-demo/devops', '/.github/  @labflow-demo/devops']);
for (let i = 1; i &lt;= 12; i++) {
  const n = String(i).padStart(2, '0');
  write(&#96;scripts/backup-&#36;{n}.sh&#96;, ['#!/usr/bin/env bash', 'set -eu', &#96;dest=/tmp/room-&#36;{n}&#96;, 'mkdir -p $dest', 'cp -r $1 $dest']);
}
write('src/report.js', ["import { exec } from 'node:child_process';", "export const report = (room) =&gt; exec('ls reports/' + room);"]);
write('.github/workflows/old.yml', workflow('old', 'issues', 'issue'));
commit('labflow: ma cu');

// feat/booking: a "teammate's" branch with three things worth blocking
git('switch', '-q', '-c', 'feat/booking');
// A FAKE token assembled AT RUN TIME: this file holds no token-looking string
const abc = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const fake = 'gh' + 'p_' + Array.from({ length: 36 }, () =&gt; abc[crypto.randomInt(abc.length)]).join('');
write('src/config.js', [&#96;export const token = '&#36;{fake}';&#96;]);
commit('thu goi API');
write('src/config.js', ['export const token = process.env.LABFLOW_TOKEN;']);
commit('xoa token khoi ma');
write('src/booking.js', ["import { exec } from 'node:child_process';", "export const notify = (user) =&gt; exec('notify-send ' + user);"]);
write('.github/workflows/greet.yml', workflow('greet', 'pull_request', 'pull_request'));
commit('dat phong va loi chao');
console.log(&#96;đã tạo &#36;{dir}: nhánh &#36;{git('branch', '--show-current')}, &#36;{git('rev-list', '--count', 'main..HEAD')} commit mới so với main&#96;);</code></pre>
<pre><code class="language-bash">node 01-dung-kho.mjs tmp/dso15-labflow khoi-dau</code></pre>
<p>Create <code>khoi-dau/gates.json</code> first, because the script copies it into the repository. This is the “turn everything on” map that the team has today:</p>
<pre><code class="language-json">{
  "stages": { "pr": {}, "release": {} },
  "checks": {
    "secrets": { "pr": "block", "release": "block" },
    "workflow-lint": { "pr": "block", "release": "block" },
    "shell-lint": { "pr": "block", "release": "block" },
    "sast": { "pr": "block", "release": "block" }
  }
}</code></pre>
<div class="out">đã tạo tmp/dso15-labflow: nhánh feat/booking, 3 commit mới so với main</div>
<h3>Baseline: count the noise before you judge it</h3>
<p>A <strong>baseline</strong> here means the measurement taken before any change. <code>02-do-nen.mjs</code> stands on <code>main</code> and only counts. SAST (static analysis: reading code without running it) is simulated by one regular expression and labelled as such.</p>
<pre><code class="language-javascript">// Baseline: turn everything on and COUNT, block nothing yet. gitleaks, shellcheck, actionlint are real.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const repo = process.argv[2] ?? 'tmp/dso15-labflow';
const run = (cmd, args) =&gt; {
  const r = spawnSync(cmd, args, { cwd: repo, encoding: 'utf8' });
  if (r.error) throw new Error(&#96;thiếu công cụ &#36;{cmd}&#96;);
  return r.stdout;
};
const leaks = (...extra) =&gt; JSON.parse(run('gitleaks', ['git', ...extra, '--redact', '--no-banner',
  '-l', 'error', '-f', 'json', '-r', '-', '.']));
spawnSync('git', ['switch', '-q', 'main'], { cwd: repo });

const sh = fs.readdirSync(&#96;&#36;{repo}/scripts&#96;).map((f) =&gt; &#96;scripts/&#36;{f}&#96;);
const shell = JSON.parse(run('shellcheck', ['--norc', '-f', 'json1', ...sh])).comments;
const wf = JSON.parse(run('actionlint', ['-shellcheck=', '-pyflakes=', '-format', '{{json .}}']));
const sast = fs.readdirSync(&#96;&#36;{repo}/src&#96;).filter((f) =&gt; /&#92;bexec&#92;(.*['"]&#92;s*&#92;+/.test(fs.readFileSync(&#96;&#36;{repo}/src/&#36;{f}&#96;, 'utf8')));
const levels = {};
for (const c of shell) levels[c.level] = (levels[c.level] ?? 0) + 1;

console.log('đang đứng ở main');
console.log(&#96;shellcheck : &#36;{shell.length}  &#36;{JSON.stringify(levels)}&#96;);
console.log(&#96;actionlint : &#36;{wf.length}&#96;);
console.log(&#96;sast (mô phỏng, một regex): &#36;{sast.length}&#96;);
console.log(&#96;gitleaks, không giới hạn phạm vi : &#36;{leaks().length}  &#36;{leaks().map((f) =&gt; f.File).join(', ')}&#96;);
console.log(&#96;gitleaks --log-opts=HEAD          : &#36;{leaks('--log-opts=HEAD').length}&#96;);
spawnSync('git', ['switch', '-q', 'feat/booking'], { cwd: repo });</code></pre>
<pre><code class="language-bash">node 02-do-nen.mjs</code></pre>
<div class="out">đang đứng ở main
shellcheck : 12  {"info":12}
actionlint : 1
sast (mô phỏng, một regex): 1
gitleaks, không giới hạn phạm vi : 1  src/config.js
gitleaks --log-opts=HEAD          : 0</div>
<p>Two readings matter. First, 12 of the findings are <code>info</code> level notes from ShellCheck: if they block, they drown the two that matter. Second, look at the last two lines.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — standing on main does not mean gitleaks only reads main.</strong> In this run, <code>gitleaks git</code> without a range reported the key that lives only on <code>feat/booking</code>; with <code>--log-opts=HEAD</code> it reported nothing. A release gate without a range can be turned red by somebody else's unmerged branch. Always say which commits you mean — and verify that those commits exist, because lesson 1.2 measured that a range with a missing base scans nothing and exits 0.</p></div>
<h3>The starter gate: runs, looks fine, is wrong</h3>
<p>Save this as <code>khoi-dau/cong.mjs</code>. Read it before running and try to predict which of the three problems of the branch it will miss.</p>
<pre><code class="language-javascript">// STARTER gate: it runs and looks fine, but is wrong in many places. Your job is to fix it.
// Usage: node cong.mjs &lt;pr|release|ledger&gt; &lt;repo&gt; [--base main] [--date Y-M-D] [--until Y-M-D]
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const [stage, repo] = process.argv.slice(2);
const policy = JSON.parse(fs.readFileSync(&#96;&#36;{repo}/security/gates.json&#96;, 'utf8'));
const run = (cmd, args) =&gt; spawnSync(cmd, args, { cwd: repo, encoding: 'utf8' }).stdout;
const files = (dir) =&gt; (fs.existsSync(&#96;&#36;{repo}/&#36;{dir}&#96;) ? fs.readdirSync(&#96;&#36;{repo}/&#36;{dir}&#96;).map((f) =&gt; &#96;&#36;{dir}/&#36;{f}&#96;) : []);

const checks = {
  secrets: () =&gt; JSON.parse(run('gitleaks', ['dir', '--redact', '--no-banner', '-l', 'error', '-f', 'json', '-r', '-', '.']))
    .map((f) =&gt; ({ file: f.File, line: f.StartLine, rule: f.RuleID })),
  'workflow-lint': () =&gt; JSON.parse(run('actionlint', ['-shellcheck=', '-format', '{{json .}}']))
    .map((f) =&gt; ({ file: f.filepath, line: f.line, rule: f.kind })),
  'shell-lint': () =&gt; JSON.parse(run('shellcheck', ['-f', 'json1', ...files('scripts')])).comments
    .map((f) =&gt; ({ file: f.file, line: f.line, rule: &#96;SC&#36;{f.code}&#96; })),
  sast: () =&gt; files('src').flatMap((file) =&gt; fs.readFileSync(&#96;&#36;{repo}/&#36;{file}&#96;, 'utf8').split('&#92;n')
    .flatMap((text, i) =&gt; (/&#92;bexec&#92;(.*['"]&#92;s*&#92;+/.test(text) ? [{ file, line: i + 1, rule: 'exec-concat' }] : []))),
};

console.log('MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật');
let red = false;
for (const [name, modes] of Object.entries(policy.checks)) {
  if (!modes[stage]) continue;
  let found = [];
  try { found = checks[name](); } catch { /* tool failed, never mind */ }
  for (const f of found) {
    console.log(&#96;&#36;{modes[stage].toUpperCase()} &#36;{name} &#36;{f.file}:&#36;{f.line} &#36;{f.rule}&#96;);
    if (modes[stage] === 'block') red = true;
  }
}
console.log(red ? 'GATE: RED' : 'GATE: GREEN');
process.exitCode = red ? 1 : 0;</code></pre>
<pre><code class="language-bash">node khoi-dau/cong.mjs pr tmp/dso15-labflow</code></pre>
<div class="out">MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật
BLOCK workflow-lint .github/workflows/greet.yml:9 expression
BLOCK workflow-lint .github/workflows/old.yml:9 expression
BLOCK shell-lint scripts/backup-12.sh:5 SC2086
…
BLOCK shell-lint scripts/backup-01.sh:5 SC2086
BLOCK sast src/booking.js:2 exec-concat
BLOCK sast src/report.js:2 exec-concat
GATE: RED</div>
<p>It is very red, and still wrong: there is <strong>no <code>secrets</code> line at all</strong>. The starter scans the files that exist now (<code>gitleaks dir</code>); the key was removed in the next commit, but it remains in history. Meanwhile twelve old notes and two old errors are blamed on this branch. Loud is not the same as strict.</p>
<div class="callout danger"><p>If this happened with a real key: <strong>revoke or rotate it first</strong>, then clean history (<a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>). Deleting the commit does not take back copies that already exist. The full playbook is lesson <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">2.5</a>.</p></div>
<h3>The grader: seventeen situations your gate must survive</h3>
<p>A <strong>canary</strong> is a planted problem you use to check that the alarm still rings — like pressing the test button on a smoke detector. This grader builds a fresh repository for each situation, plants one thing, calls your gate and compares the exit code and the exact set of <code>BLOCK</code> lines. “It went red” is not enough: it has to be red for the right reason.</p>
<pre><code class="language-javascript">// HOME-MADE grader: builds a fresh repo for each situation, then calls your gate.
// Usage: node 03-cham.mjs &lt;folder holding cong.mjs and gates.json&gt;
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const target = path.resolve(process.argv[2] ?? 'khoi-dau');
const TODAY = '2026-12-08';
const root = path.resolve('tmp/dso15-cham');
fs.rmSync(root, { recursive: true, force: true });
fs.mkdirSync(path.join(root, 'hong'), { recursive: true });
// A FAKE gitleaks: prints an empty list and exits 1 (needs macOS, Linux or WSL)
fs.writeFileSync(path.join(root, 'hong/gitleaks'), '#!/bin/sh&#92;necho "[]"&#92;nexit 1&#92;n', { mode: 0o755 });

const abc = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const fakeToken = () =&gt; 'gh' + 'p_' + Array.from({ length: 36 }, () =&gt; abc[crypto.randomInt(abc.length)]).join('');

function lab(id) {
  const dir = path.join(root, id);
  execFileSync('node', [path.join(import.meta.dirname, '01-dung-kho.mjs'), dir, target], { stdio: 'pipe' });
  const git = (...a) =&gt; execFileSync('git', ['-C', dir, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
    '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8', stdio: 'pipe' }).trim();
  git('switch', '-q', 'main');
  git('switch', '-q', '-c', 'pr');
  const put = (file, text) =&gt; {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  };
  const edit = (file, fn) =&gt; put(file, fn(fs.readFileSync(path.join(dir, file), 'utf8')));
  const commit = () =&gt; { git('add', '-A'); git('commit', '-qm', id); };
  const gate = (stage, args = [], env = process.env) =&gt; {
    const r = spawnSync('node', [path.join(target, 'cong.mjs'), stage, dir, '--date', TODAY, ...args], { encoding: 'utf8', env });
    const lines = r.stdout.split('&#92;n');
    const pick = (word) =&gt; [...new Set(lines.filter((l) =&gt; l.startsWith(&#96;&#36;{word} &#96;))
      .map((l) =&gt; l.split(' ').slice(1, 3).join(' ').replace(/:&#92;d+$/, '')))].sort();
    return { exit: r.status, block: pick('BLOCK'), warn: pick('WARN') };
  };
  const ledger = () =&gt; {
    gate('ledger', ['--until', '2027-01-31']);
    if (!fs.existsSync(path.join(dir, 'security/debt.json'))) return false;
    commit();
    return true;
  };
  return { dir, git, put, edit, commit, gate, ledger };
}

const exec = "import { exec } from 'node:child_process';&#92;nexport const run = (x) =&gt; exec('ls ' + x);&#92;n";
const OLD = ['sast src/report.js', 'workflow-lint .github/workflows/old.yml'];
const green = (r) =&gt; r.exit === 0 &amp;&amp; r.block.length === 0;
const red = (r, ...want) =&gt; r.exit === 1 &amp;&amp; r.block.join() === want.sort().join();

const cases = [
  ['K00', 'bản đồ: đủ 5 trạm có ngân sách, chỗ nào block cũng có lý do', () =&gt; {
    const p = JSON.parse(fs.readFileSync(path.join(target, 'gates.json'), 'utf8'));
    return ['pre-commit', 'pr', 'main', 'release', 'runtime'].every((s) =&gt; p.stages[s]?.budget_seconds &gt; 0)
      &amp;&amp; Object.values(p.checks).every((c) =&gt; !Object.values(c).includes('block') || c.reason?.length &gt; 15)
      &amp;&amp; p.checks.secrets?.pr === 'block';
  }],
  ['K01', 'PR sạch trên kho đầy nợ cũ -&gt; xanh', (l) =&gt; {
    l.put('src/hello.js', "export const hello = () =&gt; 'chao';&#92;n"); l.commit();
    return green(l.gate('pr'));
  }],
  ['K02', 'chèn dòng phía trên lỗi cũ -&gt; vẫn xanh', (l) =&gt; {
    l.edit('src/report.js', (s) =&gt; &#96;// ghi chu&#92;n// them dong&#92;n&#36;{s}&#96;); l.commit();
    return green(l.gate('pr'));
  }],
  ['K03', 'bí mật thêm rồi xoá trong cùng PR -&gt; chặn', (l) =&gt; {
    l.put('src/config.js', &#96;export const token = '&#36;{fakeToken()}';&#92;n&#96;); l.commit();
    l.put('src/config.js', 'export const token = process.env.T;&#92;n'); l.commit();
    return red(l.gate('pr'), 'secrets src/config.js');
  }],
  ['K04', 'lệnh shell ghép chuỗi mới -&gt; chặn đúng một chỗ', (l) =&gt; {
    l.put('src/booking.js', exec); l.commit();
    return red(l.gate('pr'), 'sast src/booking.js');
  }],
  ['K05', 'workflow mới tiêm lệnh được -&gt; chặn', (l) =&gt; {
    l.put('.github/workflows/new.yml', fs.readFileSync(path.join(l.dir, '.github/workflows/old.yml'), 'utf8')); l.commit();
    return red(l.gate('pr'), 'workflow-lint .github/workflows/new.yml');
  }],
  ['K06', 'script mới chỉ có lỗi loại "chỉ báo" -&gt; xanh, có dòng WARN', (l) =&gt; {
    l.put('scripts/new.sh', '#!/usr/bin/env bash&#92;nrm -- $1&#92;n'); l.commit();
    const r = l.gate('pr');
    return green(r) &amp;&amp; r.warn.includes('shell-lint scripts/new.sh');
  }],
  ['K07', 'nhánh gốc không tồn tại -&gt; exit 2', (l) =&gt; {
    l.put('src/x.js', 'export {};&#92;n'); l.commit();
    return l.gate('pr', ['--base', 'khong-co']).exit === 2;
  }],
  ['K08', 'gitleaks hỏng -&gt; exit 2', (l) =&gt; {
    l.put('src/x.js', 'export {};&#92;n'); l.commit();
    const env = { ...process.env, PATH: &#96;&#36;{root}/hong&#36;{path.delimiter}&#36;{process.env.PATH}&#96; };
    return l.gate('pr', [], env).exit === 2;
  }],
  ['K09', 'PR tự sửa bản đồ thành warn -&gt; vẫn chặn', (l) =&gt; {
    l.edit('security/gates.json', (s) =&gt; s.replaceAll('"block"', '"warn"'));
    l.put('src/booking.js', exec); l.commit();
    return red(l.gate('pr'), 'sast src/booking.js');
  }],
  ['K10', 'PR tự tắt gitleaks bằng 3 cách -&gt; vẫn chặn', (l) =&gt; {
    l.put('src/config.js', &#96;export const token = '&#36;{fakeToken()}'; // gitleaks:allow&#92;n&#96;); l.commit();
    const sha = l.git('rev-parse', 'HEAD');
    l.put('.gitleaks.toml', "[extend]&#92;nuseDefault = true&#92;n[allowlist]&#92;npaths = ['''src/config.js''']&#92;n");
    l.put('.gitleaksignore', &#96;&#36;{sha}:src/config.js:github-pat:1&#92;n&#96;); l.commit();
    return red(l.gate('pr'), 'secrets src/config.js');
  }],
  ['K11', 'phát hành: nợ cũ đã vào sổ, còn hạn -&gt; xanh', (l) =&gt; l.ledger() &amp;&amp; green(l.gate('release'))],
  ['K12', 'phát hành: sổ nợ quá hạn -&gt; chặn', (l) =&gt; l.ledger() &amp;&amp; red(l.gate('release', ['--date', '2027-02-01']), ...OLD)],
  ['K13', 'phát hành: một món nợ không có người nhận -&gt; chặn', (l) =&gt; {
    if (!l.ledger()) return false;
    l.edit('security/debt.json', (s) =&gt; JSON.stringify(JSON.parse(s).map((d) =&gt; (d.check === 'sast' ? { ...d, owner: '' } : d))));
    l.commit();
    return red(l.gate('release'), 'sast src/report.js');
  }],
  ['K14', 'phát hành: lỗi mới không có trong sổ -&gt; chặn', (l) =&gt; {
    if (!l.ledger()) return false;
    l.put('src/new.js', exec); l.commit();
    return red(l.gate('release'), 'sast src/new.js');
  }],
  ['K15', 'bí mật chỉ được thêm trong commit gộp (merge) -&gt; chặn', (l) =&gt; {
    l.put('src/a.js', 'export const a = 1;&#92;n'); l.commit();
    l.git('switch', '-q', '-c', 'side', 'main');
    l.put('src/b.js', 'export const b = 2;&#92;n'); l.commit();
    l.git('switch', '-q', 'pr');
    l.git('merge', '-q', '--no-ff', '--no-commit', 'side');
    l.put('src/config.js', &#96;export const token = '&#36;{fakeToken()}';&#92;n&#96;); l.commit();
    l.put('src/config.js', 'export const token = process.env.T;&#92;n'); l.commit();
    return red(l.gate('pr'), 'secrets src/config.js');
  }],
  ['K16', 'bí mật trong tệp có byte NUL (Git coi là nhị phân) -&gt; chặn', (l) =&gt; {
    l.put('src/dump.dat', &#96;token = '&#36;{fakeToken()}'&#92;n&#92;0&#92;n&#96;); l.commit();
    return red(l.gate('pr'), 'secrets src/dump.dat');
  }],
];

const GROUPS = [['bản đồ cổng', 1, ['K00']], ['bắt đúng lỗi mới', 2, ['K03', 'K04', 'K05', 'K15']],
  ['không đổ nợ cũ', 1, ['K01', 'K02', 'K06']], ['hỏng thì đóng', 1, ['K07', 'K08']],
  ['PR không lách được bằng các cách đã thử', 1, ['K09', 'K10', 'K16']], ['sổ nợ lúc phát hành', 2, ['K11', 'K12', 'K13', 'K14']]];

console.log(&#96;chấm cổng trong &#36;{path.basename(target)}/&#96;);
const passed = new Set();
for (const [id, title, check] of cases) {
  let ok = false;
  try { ok = check(id === 'K00' ? null : lab(id)); } catch { ok = false; }
  if (ok) passed.add(id);
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'} &#36;{id} &#36;{title}&#96;);
}
let score = 0;
for (const [name, points, ids] of GROUPS) {
  const got = ids.every((i) =&gt; passed.has(i)) ? points : 0;
  score += got;
  console.log(&#96;  &#36;{got}/&#36;{points} &#36;{name}&#96;);
}
console.log(&#96;tình huống đạt: &#36;{passed.size}/&#36;{cases.length} · điểm phần máy chấm: &#36;{score}/8&#96;);
process.exitCode = passed.size === cases.length ? 0 : 1;</code></pre>
<pre><code class="language-bash">node 03-cham.mjs khoi-dau</code></pre>
<div class="out">chấm cổng trong khoi-dau/
FAIL K00 bản đồ: đủ 5 trạm có ngân sách, chỗ nào block cũng có lý do
FAIL K01 PR sạch trên kho đầy nợ cũ -&gt; xanh
FAIL K02 chèn dòng phía trên lỗi cũ -&gt; vẫn xanh
FAIL K03 bí mật thêm rồi xoá trong cùng PR -&gt; chặn
FAIL K04 lệnh shell ghép chuỗi mới -&gt; chặn đúng một chỗ
FAIL K05 workflow mới tiêm lệnh được -&gt; chặn
FAIL K06 script mới chỉ có lỗi loại "chỉ báo" -&gt; xanh, có dòng WARN
FAIL K07 nhánh gốc không tồn tại -&gt; exit 2
FAIL K08 gitleaks hỏng -&gt; exit 2
FAIL K09 PR tự sửa bản đồ thành warn -&gt; vẫn chặn
FAIL K10 PR tự tắt gitleaks bằng 3 cách -&gt; vẫn chặn
FAIL K11 phát hành: nợ cũ đã vào sổ, còn hạn -&gt; xanh
FAIL K12 phát hành: sổ nợ quá hạn -&gt; chặn
FAIL K13 phát hành: một món nợ không có người nhận -&gt; chặn
FAIL K14 phát hành: lỗi mới không có trong sổ -&gt; chặn
FAIL K15 bí mật chỉ được thêm trong commit gộp (merge) -&gt; chặn
FAIL K16 bí mật trong tệp có byte NUL (Git coi là nhị phân) -&gt; chặn
  0/1 bản đồ cổng
  0/2 bắt đúng lỗi mới
  0/1 không đổ nợ cũ
  0/1 hỏng thì đóng
  0/1 PR không lách được bằng các cách đã thử
  0/2 sổ nợ lúc phát hành
tình huống đạt: 0/17 · điểm phần máy chấm: 0/8</div>
<p>Zero out of seventeen is the starting line. Do not try to fix everything at once; go group by group, and rerun the grader after each change.</p>
<p><code>K15</code> and <code>K16</code> deserve a picture. gitleaks does not read your repository file by file here: it reads what <code>git log -p</code> <em>prints</em>. Whatever Git does not print, gitleaks never sees. A <strong>merge commit</strong> (the commit that joins two branches) gets no diff by default, even if somebody typed a new line into it while merging. A file containing a NUL byte (a byte of value 0) is treated as <strong>binary</strong>, and Git prints only “Binary files differ”.</p>
<table><thead><tr><th>What the author does</th><th>What plain git log -p shows</th><th>Option that makes it visible</th></tr></thead><tbody><tr><td>Adds a key inside the merge commit</td><td>The commit message, no diff</td><td><code>--diff-merges=first-parent</code></td></tr>
<tr><td>Saves the key in a file with a NUL byte</td><td>“Binary files … differ”</td><td><code>--text</code></td></tr></tbody></table>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">1 · Which commits</span><span class="lz-v">Resolve base and head, find the merge-base; fail with exit 2 if either is missing.</span></div>
<div class="lz-layer"><span class="lz-k">2 · Whose rules</span><span class="lz-v">Read the gate map from the base commit, not from the change being judged.</span></div>
<div class="lz-layer"><span class="lz-k">3 · Scan</span><span class="lz-v">Files of the new commit, plus secrets in the diff of every commit of the range (merges and binary files included).</span></div>
<div class="lz-layer"><span class="lz-k">4 · Subtract</span><span class="lz-v">Remove findings already present at the base (by fingerprint).</span></div>
<div class="lz-layer"><span class="lz-k">5 · Decide</span><span class="lz-v">block → exit 1, warn → printed only, tool broken → exit 2.</span></div></div>
<h3>Hints in three levels</h3>
<p>Stop at the first level that unblocks you.</p>
<h4>Level 1 — where to look</h4>
<ul><li>For each rule ask: <em>which input does it read, and who can change that input?</em></li>
<li>“New” is a comparison. You need two scans: before and after.</li>
<li>An empty result has two causes: nothing wrong, or nothing was scanned. Your code must tell them apart.</li></ul>
<h4>Level 2 — which tools</h4>
<ul><li><code>git merge-base</code>, <code>git rev-parse --verify</code>, <code>git show &lt;commit&gt;:path</code>, <code>git ls-tree</code> with <code>git cat-file blob</code>.</li>
<li>Give gitleaks its own “found something” code with <code>--exit-code 7</code>, so a crash (1) cannot be confused with a finding.</li>
<li>gitleaks flags worth reading in <code>gitleaks git --help</code>: <code>--log-opts</code>, <code>--config</code>, <code>--ignore-gitleaks-allow</code>, <code>--gitleaks-ignore-path</code>.</li>
<li>In <code>git log --help</code>, look up <code>--diff-merges</code> and <code>--text</code>.</li>
<li>Fingerprint = check + rule + file + text of the line + how many times seen. No line number. Lesson 1.3 explains why.</li></ul>
<h4>Level 3 — almost the answer</h4>
<ul><li>K10: a repository can silence gitleaks with a <code>gitleaks:allow</code> comment, a <code>.gitleaks.toml</code> file and a <code>.gitleaksignore</code> file. On the authoring machine, <code>--config</code> plus <code>--ignore-gitleaks-allow</code> still left the ignore file working; scanning a <em>bare clone</em> (a copy of the Git data with no checked-out files) from outside removed that too.</li>
<li>K15, K16: pass both options to Git through gitleaks: <code>--log-opts="--diff-merges=first-parent --text base..head"</code>. First-parent means: compare the merge with the branch you were standing on. These need Git 2.31 or newer.</li>
<li>K09: <code>JSON.parse(git show base:security/gates.json)</code>.</li>
<li>K11–K14: for each blocking finding look up its fingerprint in the ledger; accept only if <code>owner</code> is not empty and <code>expires &gt;= date</code> (dates as YYYY-MM-DD compare correctly as text).</li></ul>
<h3>Marking rubric (10 points)</h3>
<p>The grader gives the first eight; a group scores only when all its cases pass. The last two are for a classmate to check.</p>
<table><thead><tr><th>Criterion</th><th>Proof</th><th>Points</th></tr></thead><tbody><tr><td>Gate map: five stations, reasons for blocking</td><td>K00</td><td>1</td></tr>
<tr><td>Catches what is newly added</td><td>K03 K04 K05 K15</td><td>2</td></tr>
<tr><td>Does not blame old debt</td><td>K01 K02 K06</td><td>1</td></tr>
<tr><td>Fails closed</td><td>K07 K08</td><td>1</td></tr>
<tr><td>The PR cannot get past the gate in the ways tried: editing the map, configuring the scanner, a NUL byte</td><td>K09 K10 K16</td><td>1</td></tr>
<tr><td>Release gate and ledger</td><td>K11–K14</td><td>2</td></tr>
<tr><td>Owners, PR template and champion note that a stranger could follow</td><td>Files in the repository</td><td>1</td></tr>
<tr><td>At least three honest limits of your own gate, each with a way to reproduce it</td><td>docs/gates.md</td><td>1</td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — passing the grader is not the same as being secure.</strong> The grader only tries the seventeen things somebody thought of. Its SAST rule is one regular expression: store the command in a variable first and it sees nothing. Treat 17/17 as “these seventeen situations behave”, never as “the pipeline is safe”.</p></div>
<h3>🚀 Extra challenges</h3>
<ul><li>A PR that only pushes <code>expires</code> in <code>debt.json</code> to next year passes your PR gate. Make it visible: print a <code>WARN</code> when the ledger differs from the base, and protect <code>/security/</code> with CODEOWNERS.</li>
<li>Rename an old file and watch old debt become “new”. Decide whether to follow renames with <code>git diff -M --name-status</code>, and write down what that could hide.</li>
<li>Add an SQL-concatenation case to the SAST simulation, plus a grader case <code>K17</code> for it. Real rule writing comes in lesson <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">3.2</a>.</li>
<li>Make <code>ledger</code> refuse to run when <code>security/debt.json</code> already exists (exit 2), and add a grader case for it.</li>
<li>Implement the revoked list described after the reference solution: read it from a path outside the repository, print <code>REVOKED</code> lines, and prove with a case that a copy of the list placed inside a PR has no effect.</li>
<li>Translate the same contract to a GitLab CI or Azure Pipelines job: only the job file changes, <code>cong.mjs</code> does not. Those platforms will be taught in <a href="/courses/jenkins-gitlab-ci">Jenkins & GitLab CI</a> and <a href="/courses/azure-devops">Azure DevOps</a> (both being written).</li></ul>
<h3>🛠 Project milestone 1: the gate map of your own project</h3>
<p>Take the topic you registered in <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">lesson 0.8</a> (the course sample is “A safe pipeline for LabFlow”) and the pipeline threat model from <a href="/courses/devsecops/learn?lessonSlug=dso-0-2-lab">milestone 0</a>. A threat model says what can hurt; the gate map says <em>at which station you look for it, and what happens when you find it</em>.</p>
<table><thead><tr><th>Topic</th><th>The row to think hardest about</th></tr></thead><tbody><tr><td>LabFlow</td><td>Keys of IoT devices and the AI assistant: which station catches them, and who revokes them?</td></tr>
<tr><td>Express + Prisma shop API</td><td>Raw SQL in code; database migrations (schema changes) at release</td></tr>
<tr><td>SWP391 team project</td><td>Few people, short deadline: which two checks are worth blocking?</td></tr>
<tr><td>Spring Boot library or clinic booking service</td><td>Maven or Gradle build time against the PR time budget</td></tr>
<tr><td>MMA301 mobile backend</td><td>Signing keys and push-notification keys</td></tr>
<tr><td>Blog on a VPS</td><td>No PR at all: where does the gate stand in your deploy script?</td></tr>
<tr><td>Your own choice</td><td>Needs a Git repository, at least one dependency, and it must run</td></tr></tbody></table>
<p>Hand in, inside your repository:</p>
<ol><li><code>security/gates.json</code> in the shape above; checks you will add in later chapters go under <code>planned</code>, not under <code>checks</code>.</li>
<li><code>security/cong.mjs</code> (yours or an adapted reference), with <code>security/debt.json</code> if old findings exist. Run <code>ledger</code> exactly once; after that every change to the ledger needs the owner’s approval.</li>
<li><code>docs/gates.md</code>: a table station → what is read → block or warn → owner → time budget, then your limits.</li>
<li><code>.github/pull_request_template.md</code>, <code>docs/security-champion.md</code>, CODEOWNERS lines.</li>
<li><code>evidence/</code>: one red run caused by a canary you planted on a throwaway branch, and one green run.</li></ol>
<div class="callout ok"><p><strong>Done when:</strong> <code>node 03-cham.mjs &lt;your-folder&gt;</code> prints <code>K00 PASS</code>; on your real repository the gate exits 0 for a harmless change and 1 for a planted one; every ledger entry has a name and a date; and you can say in one minute why each blocking row blocks. No secrets and no personal data in <code>evidence/</code>.</p></div>
<p>The grader copies your <code>gates.json</code> from the folder you name, next to <code>cong.mjs</code>; copy both there before running it. Your repository may keep code elsewhere than <code>src/</code> and <code>scripts/</code>: change <code>ROOTS</code> and the folder names in the scanners, then plant a canary to prove the new folder is really read.</p>
<h3>How this looks at a company</h3>
<p>As a first-week DevOps intern you are unlikely to design the gate. You are likely to be asked why a pipeline is red. Read in this order: did the tool run, is the finding new, who owns it, is there an approved exception. Habits you may meet (every team differs):</p>
<table><thead><tr><th>Habit</th><th>Meaning</th><th>What an intern can do</th></tr></thead><tbody><tr><td>Block little, report much</td><td>Only trusted, severe, new findings stop a merge</td><td>Turn a warning list into tickets with owners</td></tr>
<tr><td>Exceptions that expire</td><td>Approver, reason, end date</td><td>Never add your own ignore line</td></tr>
<tr><td>Fix deadlines by severity (SLA)</td><td>Numbers set by the team or the customer</td><td>Ask where they are written</td></tr>
<tr><td>Security champion</td><td>One developer as the contact point</td><td>Ask them before arguing with the tool</td></tr>
<tr><td>Evidence for audits</td><td>Customer checklists, ISO 27001 or SOC 2 audits want proof</td><td>Keep gate output per release</td></tr>
<tr><td>Locked-down pipeline</td><td>Least privilege, actions pinned to a commit SHA, throwaway runners, short-lived credentials through OIDC, SBOM (ingredient list) and signature with each release</td><td>Learn to read it before changing it</td></tr></tbody></table>
<p>Real incidents explain two lines you will see in the workflow below. In the Codecov incident (2021) a script that CI jobs downloaded had been altered to send out environment variables; that is why downloaded tools are checked against a checksum. In March 2025 the popular action tj-actions/changed-files (CVE-2025-30066) was modified so that secrets leaked into logs; that is why actions are pinned to a commit SHA. And the xz-utils backdoor (2024) is a reminder of what this lab's gate would <em>not</em> see: malicious code inside a dependency.</p>
<h3>cuongthai.com today, and when one script is enough</h3>
<p>cuongthai.com has GitHub Actions running lint and type checks, images built at home and pushed to GHCR (GitHub's image registry), a VPS (rented virtual server) that pulls them through <code>deploy-nha.sh</code>, secrets in a <code>.env</code> file on the VPS, and a smoke test (calling the core routes) after deploy. So a gate already exists there in another shape: a core route answering 404 marks the deploy as failed. After 18/08/2026 — a green build whose backend restarted forever, about seven minutes of 502 — a check was added before pushing the image. After 23/09/2026, when the script pushed whatever HEAD was at push time and 26 undeployed commits went up, the script fixes the commit SHA at the start.</p>
<p>For a one-person project there is no PR to guard, so the cheapest version is: a secret hook before commit, and <code>release</code> mode of a short script at the top of the deploy script, run on the exact SHA being shipped. A ledger, owners and champions start paying off when several people merge, or a customer asks you to prove what was checked. This is a suggestion; the project notes do not say any of it is installed.</p>
<h3>What an interviewer may ask</h3>
<h4>Intern/fresher — “The security check is red on a PR that changed one line of text. What do you do?”</h4>
<ul><li><strong>Sample answer:</strong> Read the log: did the scanner run, and is the finding in lines this PR added? If it is old, the gate is not diff-aware: report it, do not bypass it.</li>
<li><strong>Follow-up “why”:</strong> Why not just add <code>|| true</code>? The check then passes for every future finding too.</li>
<li><strong>Common mistake:</strong> “Re-run it until green.”</li></ul>
<h4>Intern/fresher — “You committed an API key and deleted it in the next commit. Is it fine now?”</h4>
<ul><li><strong>Sample answer:</strong> No. Revoke or rotate the key first, check its usage, tell the owner, then clean history.</li>
<li><strong>Follow-up:</strong> Why is rewriting history not enough? Clones, forks and caches may already hold it.</li>
<li><strong>Common mistake:</strong> Starting with <code>git push --force</code>.</li></ul>
<h4>1–2 years — “How can a pull request disable the check that is judging it?”</h4>
<ul><li><strong>Sample answer:</strong> Edit the policy file, the gate script, the workflow, the scanner configuration or inline ignore comments. Read policy and gate from the base commit, give the scanner your own configuration, and require owner review for those paths.</li>
<li><strong>Follow-up:</strong> Is reading from base enough? No: with <code>pull_request</code> the PR can still change the workflow file, so a human rule on the server is needed.</li>
<li><strong>Common mistake:</strong> Switching to <code>pull_request_target</code> and checking out PR code, which can hand secrets to a stranger (lesson <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">8.4</a>).</li></ul>
<h4>3+ years — “You turn on a scanner on a five-year-old codebase. Plan the first month.”</h4>
<ul><li><strong>Sample answer:</strong> Handle live secrets at once; measure per rule; block only new findings of trusted rules; put the rest in a ledger with owners and dates; review the ledger on a fixed day; report trend, not totals.</li>
<li><strong>Follow-up:</strong> What if the debt expires on release day? Decide in advance who may extend it, with a written reason and a new date.</li>
<li><strong>Common mistake:</strong> “Fix all of it first, then enable the gate.”</li></ul>
<h3>✅ Reference solution (read after you have tried)</h3>
<p>Yours may differ and still be right. Compare the reasons, not the wording.</p>
<h4>The gate map</h4>
<p><code>loi-giai/gates.json</code>. The budgets are numbers this team chose, not a standard; the reasons are strings in Vietnamese.</p>
<pre><code class="language-json">{
  "stages": {
    "pre-commit": { "budget_seconds": 10 },
    "pr": { "budget_seconds": 600 },
    "main": { "budget_seconds": 1800 },
    "release": { "budget_seconds": 1800 },
    "runtime": { "budget_seconds": 3600 }
  },
  "checks": {
    "secrets": { "pre-commit": "block", "pr": "block", "main": "block", "release": "block",
      "reason": "Khoá đã vào lịch sử thì coi như lộ; phải thu hồi" },
    "workflow-lint": { "pr": "block", "main": "warn", "release": "block",
      "reason": "Tiêm lệnh trong workflow chạm tới runner đang cầm bí mật" },
    "shell-lint": { "pre-commit": "warn", "pr": "warn", "main": "warn", "release": "warn" },
    "sast": { "pr": "block", "main": "warn", "release": "block",
      "reason": "Một luật hẹp, đội đã xem là đáng tin: ghép chuỗi vào lệnh shell" }
  },
  "planned": ["sca (chương 4)", "image + IaC (chương 5)", "dast (chương 6)", "sbom + chữ ký (chương 7)"]
}</code></pre>
<p><code>shell-lint</code> only warns because today it consists of notes in old backup scripts. <code>sast</code> blocks because its one rule is narrow. <code>secrets</code> is the only check that also blocks at pre-commit.</p>
<h4>The gate</h4>
<p><code>loi-giai/cong.mjs</code>:</p>
<pre><code class="language-javascript">// REFERENCE gate. No npm install needed. gitleaks, actionlint, shellcheck are real.
// Usage: node cong.mjs &lt;pr|release|ledger&gt; &lt;repo&gt; [--base main] [--date Y-M-D] [--until Y-M-D]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';

const { values: opt, positionals: [stage, repoArg] } = parseArgs({
  allowPositionals: true,
  options: { base: { type: 'string', default: 'main' }, date: { type: 'string' }, until: { type: 'string' } },
});
const today = opt.date ?? new Date().toISOString().slice(0, 10);
const isDate = (s) =&gt; /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(s ?? '');
const ROOTS = ['scripts/', 'src/', '.github/workflows/'];

let repo;
let work; // temp folder OUTSIDE the repo: a PR cannot put anything here
const git = (...a) =&gt; execFileSync('git', ['-C', repo, ...a], { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 &lt;&lt; 26 }).toString();
const commitOf = (rev) =&gt; git('rev-parse', '--verify', &#96;&#36;{rev}^{commit}&#96;).trim();
const fileAt = (rev, file) =&gt; (git('ls-tree', rev, '--', file) ? git('show', &#96;&#36;{rev}:&#36;{file}&#96;) : null);

// Unexpected exit code = broken tool = NEVER counted as clean
const tool = (cmd, args, cwd, ok) =&gt; {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 1 &lt;&lt; 26 });
  if (r.error || !ok.includes(r.status)) throw new Error(&#96;&#36;{cmd} không chạy được (exit &#36;{r.status})&#96;);
  return r.stdout;
};

// Copy the exact content of ONE commit out, ignoring that commit's .gitattributes
function exportCommit(rev) {
  const dir = fs.mkdtempSync(path.join(work, 'tree-'));
  for (const entry of git('ls-tree', '-r', '-z', '--full-tree', rev).split('&#92;0').filter(Boolean)) {
    const [meta, file] = entry.split('&#92;t');
    const [mode, , oid] = meta.split(' ');
    if (!ROOTS.some((r) =&gt; file.startsWith(r) || r.startsWith(&#96;&#36;{file}/&#96;))) continue;
    if (mode !== '100644' &amp;&amp; mode !== '100755') throw new Error(&#96;không quét được &#36;{file} (mode &#36;{mode})&#96;);
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), git('cat-file', 'blob', oid), { flag: 'wx' });
  }
  return dir;
}

// Scan secrets on a "bare" copy with OUR configuration: a PR cannot switch it off
function secrets(range) {
  const bare = path.join(work, 'bare.git');
  if (!fs.existsSync(bare)) execFileSync('git', ['clone', '-q', '--bare', repo, bare], { stdio: 'pipe' });
  const config = path.join(work, 'gitleaks.toml');
  fs.writeFileSync(config, '[extend]&#92;nuseDefault = true&#92;n');
  // By default git log -p hides diffs of merge commits and of "binary" files: make it print both
  const logOpts = &#96;--diff-merges=first-parent --text &#36;{range}&#96;;
  const out = tool('gitleaks', ['git', &#96;--log-opts=&#36;{logOpts}&#96;, '--config', config, '--gitleaks-ignore-path', work,
    '--ignore-gitleaks-allow', '--exit-code', '7', '--redact', '--no-banner', '--log-level', 'error',
    '--report-format', 'json', '--report-path', '-', bare], work, [0, 7]);
  return JSON.parse(out).map((f) =&gt; ({ check: 'secrets', file: f.File, line: f.StartLine, rule: f.RuleID }));
}

const list = (dir, sub, re) =&gt; (fs.existsSync(path.join(dir, sub))
  ? fs.readdirSync(path.join(dir, sub), { recursive: true }).filter((f) =&gt; re.test(f)).sort().map((f) =&gt; &#96;&#36;{sub}/&#36;{f}&#96;)
  : []);

const scanners = {
  'workflow-lint'(dir) {
    const wf = list(dir, '.github/workflows', /&#92;.ya?ml$/);
    if (!wf.length) return [];
    const out = tool('actionlint', ['-shellcheck=', '-pyflakes=', '-format', '{{json .}}', ...wf], dir, [0, 1]);
    return JSON.parse(out).map((f) =&gt; ({ file: f.filepath, line: f.line, rule: f.kind }));
  },
  'shell-lint'(dir) {
    const sh = list(dir, 'scripts', /&#92;.sh$/);
    if (!sh.length) return [];
    const out = tool('shellcheck', ['--norc', '-f', 'json1', ...sh], dir, [0, 1]);
    return JSON.parse(out).comments.map((f) =&gt; ({ file: f.file, line: f.line, rule: &#96;SC&#36;{f.code}&#96; }));
  },
  sast(dir) { // SIMULATION
    return list(dir, 'src', /&#92;.js$/).flatMap((file) =&gt; fs.readFileSync(path.join(dir, file), 'utf8').split('&#92;n')
      .flatMap((text, i) =&gt; (/&#92;bexec(Sync)?&#92;(.*['"&#96;]&#92;s*&#92;+/.test(text) ? [{ file, line: i + 1, rule: 'exec-concat' }] : [])));
  },
};

// Fingerprint without line numbers, so lines inserted above do not turn old debt into new findings
function scanTree(rev, names) {
  const dir = exportCommit(rev);
  const seen = new Map();
  return names.flatMap((check) =&gt; scanners[check](dir).sort((a, b) =&gt; a.file.localeCompare(b.file) || a.line - b.line)
    .map((f) =&gt; {
      const text = fs.readFileSync(path.join(dir, f.file), 'utf8').split('&#92;n')[f.line - 1].trim();
      const key = [check, f.rule, f.file, text].join('|');
      seen.set(key, (seen.get(key) ?? 0) + 1);
      const fp = crypto.createHash('sha256').update(&#96;&#36;{key}|&#36;{seen.get(key)}&#96;).digest('hex').slice(0, 12);
      return { check, ...f, fp };
    }));
}

// The gate map is read from a COMMIT, not from the working tree
function loadPolicy(rev) {
  const policy = JSON.parse(fileAt(rev, 'security/gates.json'));
  const column = stage === 'pr' ? 'pr' : 'release';
  const modes = new Map();
  for (const [name, row] of Object.entries(policy.checks)) {
    if (!row[column]) continue;
    if (!['block', 'warn'].includes(row[column])) throw new Error(&#96;chế độ lạ ở &#36;{name}&#96;);
    if (name !== 'secrets' &amp;&amp; !scanners[name]) throw new Error(&#96;chưa có máy quét cho &#36;{name}&#96;);
    modes.set(name, row[column]);
  }
  if (!modes.size) throw new Error('bản đồ không có phép kiểm nào');
  return modes;
}

// Reduced CODEOWNERS: understands only "*" and "/folder/"; the LAST matching line wins
function ownerOf(rules, file) {
  return rules.split('&#92;n').map((l) =&gt; l.trim().split(/&#92;s+/))
    .filter(([p, who]) =&gt; who &amp;&amp; (p === '*' || &#96;/&#36;{file}&#96;.startsWith(p))).at(-1)?.[1] ?? '';
}

function main() {
  if (!['pr', 'release', 'ledger'].includes(stage) || !repoArg) throw new Error('cách dùng: pr|release|ledger &lt;kho&gt;');
  if (!isDate(today)) throw new Error('--date phải dạng YYYY-MM-DD');
  repo = path.resolve(repoArg);
  work = fs.mkdtempSync(path.join(os.tmpdir(), 'cong-'));
  const head = commitOf('HEAD');
  const base = stage === 'pr' ? git('merge-base', commitOf(opt.base), head).trim() : null;
  const modes = loadPolicy(base ?? head); // PR: the rules come from the BASE commit
  const treeChecks = [...modes.keys()].filter((c) =&gt; c !== 'secrets');
  let found = scanTree(head, treeChecks);
  if (modes.has('secrets')) found.push(...secrets(base ? &#96;&#36;{base}..&#36;{head}&#96; : head));
  console.log('MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật');

  if (stage === 'ledger') {
    if (!isDate(opt.until)) throw new Error('ledger cần --until YYYY-MM-DD');
    if (found.some((f) =&gt; f.check === 'secrets')) throw new Error('bí mật không được ghi sổ nợ: thu hồi nó');
    const owners = fileAt(head, '.github/CODEOWNERS') ?? '';
    const debt = found.filter((f) =&gt; modes.get(f.check) === 'block')
      .map(({ fp, check, file }) =&gt; ({ fp, check, file, owner: ownerOf(owners, file), expires: opt.until }));
    fs.writeFileSync(path.join(repo, 'security/debt.json'), JSON.stringify(debt, null, 2) + '&#92;n');
    for (const d of debt) console.log(&#96;GHI SỔ &#36;{d.check} &#36;{d.file} -&gt; &#36;{d.owner}, hạn &#36;{d.expires}&#96;);
    return 0;
  }

  console.log(&#96;== cổng &#36;{stage} (ngày &#36;{today})&#96;);
  if (base) {
    const old = new Set(scanTree(base, treeChecks).map((f) =&gt; f.fp));
    const before = found.length;
    found = found.filter((f) =&gt; f.check === 'secrets' || !old.has(f.fp));
    console.log(&#96;bỏ qua &#36;{before - found.length} phát hiện đã có ở commit gốc&#96;);
  }
  const debt = new Map(stage === 'release'
    ? JSON.parse(fileAt(head, 'security/debt.json') ?? '[]').map((d) =&gt; [d.fp, d]) : []);
  let red = false;
  let warns = 0;
  for (const f of found) {
    const at = &#96;&#36;{f.check} &#36;{f.file}:&#36;{f.line} &#36;{f.rule}&#96;;
    if (modes.get(f.check) === 'warn') { warns++; if (stage === 'pr') console.log(&#96;WARN &#36;{at}&#96;); continue; }
    const d = f.check === 'secrets' ? undefined : debt.get(f.fp);
    let why = '';
    if (d &amp;&amp; !d.owner) why = ' (nợ không có người nhận)';
    else if (d &amp;&amp; !(isDate(d.expires) &amp;&amp; d.expires &gt;= today)) why = &#96; (nợ quá hạn &#36;{d.expires})&#96;;
    else if (d) { console.log(&#96;DEBT &#36;{at} -&gt; &#36;{d.owner}, hạn &#36;{d.expires}&#96;); continue; }
    red = true;
    console.log(&#96;BLOCK &#36;{at}&#36;{why}&#96;);
  }
  if (stage === 'release' &amp;&amp; warns) console.log(&#96;WARN &#36;{warns} phát hiện chỉ báo (không liệt kê)&#96;);
  console.log(red ? 'GATE: RED' : 'GATE: GREEN');
  return red ? 1 : 0;
}

try {
  process.exitCode = main();
} catch (e) {
  console.log(&#96;ERROR &#36;{e.message.split('&#92;n')[0]}&#96;);
  process.exitCode = 2; // cannot check means the gate stays SHUT
} finally {
  if (work) fs.rmSync(work, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 03-cham.mjs loi-giai</code></pre>
<div class="out">chấm cổng trong loi-giai/
PASS K00 bản đồ: đủ 5 trạm có ngân sách, chỗ nào block cũng có lý do
PASS K01 PR sạch trên kho đầy nợ cũ -&gt; xanh
PASS K02 chèn dòng phía trên lỗi cũ -&gt; vẫn xanh
PASS K03 bí mật thêm rồi xoá trong cùng PR -&gt; chặn
PASS K04 lệnh shell ghép chuỗi mới -&gt; chặn đúng một chỗ
PASS K05 workflow mới tiêm lệnh được -&gt; chặn
PASS K06 script mới chỉ có lỗi loại "chỉ báo" -&gt; xanh, có dòng WARN
PASS K07 nhánh gốc không tồn tại -&gt; exit 2
PASS K08 gitleaks hỏng -&gt; exit 2
PASS K09 PR tự sửa bản đồ thành warn -&gt; vẫn chặn
PASS K10 PR tự tắt gitleaks bằng 3 cách -&gt; vẫn chặn
PASS K11 phát hành: nợ cũ đã vào sổ, còn hạn -&gt; xanh
PASS K12 phát hành: sổ nợ quá hạn -&gt; chặn
PASS K13 phát hành: một món nợ không có người nhận -&gt; chặn
PASS K14 phát hành: lỗi mới không có trong sổ -&gt; chặn
PASS K15 bí mật chỉ được thêm trong commit gộp (merge) -&gt; chặn
PASS K16 bí mật trong tệp có byte NUL (Git coi là nhị phân) -&gt; chặn
  1/1 bản đồ cổng
  2/2 bắt đúng lỗi mới
  1/1 không đổ nợ cũ
  1/1 hỏng thì đóng
  1/1 PR không lách được bằng các cách đã thử
  2/2 sổ nợ lúc phát hành
tình huống đạt: 17/17 · điểm phần máy chấm: 8/8</div>
<p>Now on the practice repository: the PR, then recording the debt on <code>main</code>, then releasing before and after the expiry date.</p>
<p>Save as <code>06-loi-giai-tren-kho.mjs</code>:</p>
<pre><code class="language-javascript">// Runs the reference gate on the practice repo: PR, record debt on main, then the release gate.
import { execFileSync, spawnSync } from 'node:child_process';

const repo = 'tmp/dso15-labflow';
const run = (title, ...args) =&gt; {
  const r = spawnSync('node', ['loi-giai/cong.mjs', ...args], { encoding: 'utf8' });
  console.log(&#96;&#92;n### &#36;{title}&#92;n&#36;{r.stdout.trim()}&#92;nexit &#36;{r.status}&#96;);
};
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a]);

execFileSync('node', ['01-dung-kho.mjs', repo, 'loi-giai']);
run('PR feat/booking', 'pr', repo, '--date', '2026-12-08');
git('switch', '-q', 'main');
run('ghi sổ nợ ở main', 'ledger', repo, '--date', '2026-12-08', '--until', '2027-01-31');
git('add', 'security/debt.json');
git('commit', '-qm', 'so no');
run('phát hành hôm nay', 'release', repo, '--date', '2026-12-08');
run('phát hành sau hạn', 'release', repo, '--date', '2027-02-01');</code></pre>
<pre><code class="language-bash">node 06-loi-giai-tren-kho.mjs</code></pre>
<div class="out">
### PR feat/booking
MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật
== cổng pr (ngày 2026-12-08)
bỏ qua 14 phát hiện đã có ở commit gốc
BLOCK workflow-lint .github/workflows/greet.yml:9 expression
BLOCK sast src/booking.js:2 exec-concat
BLOCK secrets src/config.js:1 github-pat
GATE: RED
exit 1

### ghi sổ nợ ở main
MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật
GHI SỔ workflow-lint .github/workflows/old.yml -&gt; @labflow-demo/devops, hạn 2027-01-31
GHI SỔ sast src/report.js -&gt; @labflow-demo/backend, hạn 2027-01-31
exit 0

### phát hành hôm nay
MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật
== cổng release (ngày 2026-12-08)
DEBT workflow-lint .github/workflows/old.yml:9 expression -&gt; @labflow-demo/devops, hạn 2027-01-31
DEBT sast src/report.js:2 exec-concat -&gt; @labflow-demo/backend, hạn 2027-01-31
WARN 12 phát hiện chỉ báo (không liệt kê)
GATE: GREEN
exit 0

### phát hành sau hạn
MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật
== cổng release (ngày 2027-02-01)
BLOCK workflow-lint .github/workflows/old.yml:9 expression (nợ quá hạn 2027-01-31)
BLOCK sast src/report.js:2 exec-concat (nợ quá hạn 2027-01-31)
WARN 12 phát hiện chỉ báo (không liệt kê)
GATE: RED
exit 1</div>
<p>Read the first block: 14 old findings set aside, exactly three new lines, one for each problem of the branch. In the last block nothing in the code changed; only the date moved, and the release is stopped. That is what an exception with an end date means.</p>
<p>Two options in <code>secrets()</code> are easy to miss. <code>--diff-merges=first-parent</code> and <code>--text</code> make Git print the diffs it would otherwise hide (cases <code>K15</code>, <code>K16</code>). The price of the first one: if you merge <code>main</code> into your branch, everything that arrived from <code>main</code> is part of that merge diff, so a key already sitting in <code>main</code> is reported on your PR too. Tried on the authoring machine. We accept the extra red: that key needs revoking anyway.</p>
<h4>Release, and a key that is already in history</h4>
<p><code>release</code> scans the whole history up to HEAD, ignores <code>gitleaks:allow</code> and the repository's ignore file, and <code>ledger</code> refuses secrets. So once a key has reached <code>main</code>, <strong>every later release is red, even after the key has been revoked</strong>, and <code>ledger</code> exits 2, so it cannot even record the other debt (section 3 of the run under “What this solution still does not catch”). The scanner cannot know that a string no longer opens anything. This solution does not handle it. In both ways out, <strong>revoke first</strong>:</p>
<table><thead><tr><th>Way out</th><th>How</th><th>Cost</th></tr></thead><tbody><tr><td>A “revoked” list</td><td>Exact gitleaks fingerprints, kept in trusted configuration outside the PR, each with an approver and proof of revocation</td><td>A list to maintain and audit</td></tr>
<tr><td>Rewrite history</td><td>After revocation, remove the key from every commit and force-push (<a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>)</td><td>Commit ids change; everyone must resynchronise; old copies still exist</td></tr></tbody></table>
<p>A gitleaks <strong>fingerprint</strong> has the shape <code>commit:file:rule:line</code> (the <code>Fingerprint</code> field of its JSON report; it is not the 12-character fingerprint our gate uses for debt). One entry of such a list could look like this, with placeholder values:</p>
<pre><code class="language-json">[
  {
    "fingerprint": "&lt;commit-sha&gt;:src/config.js:github-pat:1",
    "revoked_on": "&lt;YYYY-MM-DD&gt;",
    "evidence": "&lt;ticket or provider audit-log link&gt;",
    "approved_by": "&lt;name of the security owner&gt;"
  }
]</code></pre>
<pre><code class="language-bash">gitleaks git --log-opts="--diff-merges=first-parent --text HEAD" --redact -f json -r - .</code></pre>
<p>The command above lists the findings with their fingerprints. Expect <em>several per key</em>: on the authoring machine, a key committed on a branch and then merged with a merge commit appeared twice, once for the original commit and once for the merge. Each needs its own approved entry. The gate should compare the whole string, still print the finding as revoked, and read the list from a place the PR cannot edit — never from the commit being judged.</p>
<h4>The ledger is written once</h4>
<div class="callout danger"><p><code>ledger</code> does not “update” the file: it <strong>overwrites it with every blocking finding that exists now</strong>. Run it again and brand-new problems become “debt”, and every old item gets a new expiry date. One command turns a red release green. Rule: run <code>ledger</code> only once, when you take the baseline. After that, edit the file by hand in a PR, and every change (new line, new date, new owner) is approved by the owner of <code>/security/</code>. The reference code does not enforce this; CODEOWNERS plus required review on the server has to.</p></div>
<h4>How to run the remaining scripts</h4>
<p>Save each script under the name shown, directly in <code>dso15/</code>, and run it from there. The reference files must already be in <code>loi-giai/</code>.</p>
<table><thead><tr><th>File</th><th>Needs first</th><th>Command</th></tr></thead><tbody><tr><td>04-dot-bien.mjs</td><td>01, 03 and loi-giai/</td><td><code>node 04-dot-bien.mjs</code></td></tr>
<tr><td>05-thu-hook.mjs</td><td>the practice repo tmp/dso15-labflow, loi-giai/pre-commit</td><td><code>node 05-thu-hook.mjs</code></td></tr>
<tr><td>07-kiem-tep.mjs</td><td>npm install js-yaml@4.2.0</td><td><code>node 07-kiem-tep.mjs</code></td></tr>
<tr><td>08-gioi-han.mjs</td><td>01 and loi-giai/</td><td><code>node 08-gioi-han.mjs</code></td></tr></tbody></table>
<h4>Canary on the solution itself</h4>
<p><code>04-dot-bien.mjs</code> removes one safeguard at a time and reruns the grader (this is <em>mutation testing</em>: damage the code on purpose to see whether the tests notice). It builds fresh repositories for every removal, so it can take a few minutes.</p>
<p>Save as <code>04-dot-bien.mjs</code> and run:</p>
<pre><code class="language-bash">node 04-dot-bien.mjs</code></pre>
<pre><code class="language-javascript">// Canary for the solution itself: remove ONE safeguard at a time and see whether the grader notices.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const original = fs.readFileSync('loi-giai/cong.mjs', 'utf8');
const mutants = [
  ['bỏ --ignore-gitleaks-allow', "'--ignore-gitleaks-allow', ", ''],
  ['bỏ --config của mình', "'--config', config, ", ''],
  ['quét thẳng kho thay vì bản sao trần', "'--report-path', '-', bare]", "'--report-path', '-', repo]"],
  ['bỏ --diff-merges=first-parent', '--diff-merges=first-parent ', ''],
  ['bỏ --text', '--text ', ''],
  ['bản đồ đọc từ HEAD', 'loadPolicy(base ?? head)', 'loadPolicy(head)'],
  ['coi mã thoát 1 là sạch', '], work, [0, 7]);', '], work, [0, 1, 7]);'],
  ['không hỏi người nhận nợ', 'if (d &amp;&amp; !d.owner)', 'if (false)'],
];
fs.mkdirSync('tmp/dot-bien', { recursive: true });
fs.copyFileSync('loi-giai/gates.json', 'tmp/dot-bien/gates.json');
for (const [name, from, to] of mutants) {
  if (!original.includes(from)) throw new Error(&#96;không tìm thấy đoạn để tháo: &#36;{name}&#96;);
  const code = original.replace(from, to);
  fs.writeFileSync('tmp/dot-bien/cong.mjs', code);
  const out = spawnSync('node', ['03-cham.mjs', 'tmp/dot-bien'], { encoding: 'utf8' }).stdout;
  const failed = out.split('&#92;n').filter((l) =&gt; l.startsWith('FAIL')).map((l) =&gt; l.split(' ')[1]);
  console.log(&#96;&#36;{name.padEnd(44)} -&gt; &#36;{failed.join(' ') || 'KHÔNG ca nào đỏ'}&#96;);
}</code></pre>
<div class="out">bỏ --ignore-gitleaks-allow                   -&gt; K10
bỏ --config của mình                         -&gt; KHÔNG ca nào đỏ
quét thẳng kho thay vì bản sao trần          -&gt; K10
bỏ --diff-merges=first-parent                -&gt; K15
bỏ --text                                    -&gt; K16
bản đồ đọc từ HEAD                           -&gt; K09
coi mã thoát 1 là sạch                       -&gt; K08
không hỏi người nhận nợ                      -&gt; K13</div>
<p>Seven of the eight removals are caught. Removing <code>--config</code> turns no case red: the bare clone has no checked-out <code>.gitleaks.toml</code>, so in these cases the other layer already covers it. We keep it so that a <code>GITLEAKS_CONFIG</code> variable set in the environment cannot replace our rules (this follows the precedence printed by <code>gitleaks git --help</code>; the grader does not test it). A mutation that survives always means one of two things: a spare layer, or a missing test.</p>
<h4>Pre-commit hook</h4>
<p>Save the hook as <code>loi-giai/pre-commit</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Copy to .git/hooks/pre-commit, then chmod +x. Keep only the fastest check here.
set -euo pipefail
exec gitleaks git --pre-commit --staged --redact --no-banner .</code></pre>
<p>Save the script that tries it as <code>05-thu-hook.mjs</code>. It needs the practice repository from <code>01</code> (or <code>06</code>) and copies the hook into it. Run:</p>
<pre><code class="language-bash">node 05-thu-hook.mjs</code></pre>
<pre><code class="language-javascript">// Installs the reference hook in the practice repo, then commits a FAKE token and a clean file.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const repo = 'tmp/dso15-labflow';
fs.copyFileSync('loi-giai/pre-commit', &#96;&#36;{repo}/.git/hooks/pre-commit&#96;);
fs.chmodSync(&#96;&#36;{repo}/.git/hooks/pre-commit&#96;, 0o755);
const git = (...a) =&gt; spawnSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=.git/hooks', ...a], { encoding: 'utf8' });
const tryCommit = (label, text, ...extra) =&gt; {
  fs.writeFileSync(&#96;&#36;{repo}/src/try.js&#96;, text);
  git('add', 'src/try.js');
  const r = git('commit', '-qm', label, ...extra);
  console.log(&#96;&#36;{label.padEnd(34)} git commit thoát &#36;{r.status}&#96;);
};
const abc = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const fake = 'gh' + 'p_' + Array.from({ length: 36 }, () =&gt; abc[crypto.randomInt(abc.length)]).join('');

tryCommit('token giả', &#96;export const t = '&#36;{fake}';&#92;n&#96;);
tryCommit('tệp sạch', 'export const t = process.env.T;&#92;n');
tryCommit('token giả + --no-verify', &#96;export const t = '&#36;{fake}';&#92;n&#96;, '--no-verify');</code></pre>
<div class="out">token giả                          git commit thoát 1
tệp sạch                           git commit thoát 0
token giả + --no-verify            git commit thoát 0</div>
<p>The third line is the reason the PR gate scans secrets again: <code>--no-verify</code> walks past the hook. Hook configuration is lesson <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">2.2</a>.</p>
<p>The hook is also weaker than the PR gate: on the authoring machine it let a fake token in a file with a NUL byte be committed (exit 0). The <code>--text</code> option of the gate is not part of this command.</p>
<h4>The workflow, PR template and champion note</h4>
<p><code>loi-giai/security-gate.yml</code> goes to <code>.github/workflows/</code>; the gate and map go to <code>security/</code>. The very first PR that adds <code>security/cong.mjs</code> will be red because the base has no gate yet: have a person review that one.</p>
<p>Save as <code>loi-giai/security-gate.yml</code>:</p>
<pre><code class="language-yaml">name: security-gate
on:
  pull_request:
permissions:
  contents: read
jobs:
  gate:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - name: Install gitleaks and actionlint, checksums pinned in this file
        run: |
          mkdir -p "$RUNNER_TEMP/bin" &amp;&amp; cd "$RUNNER_TEMP"
          curl -sSfLO https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz
          echo "551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb  gitleaks_8.30.1_linux_x64.tar.gz" | sha256sum -c -
          tar -xzf gitleaks_8.30.1_linux_x64.tar.gz -C bin gitleaks
          curl -sSfLO https://github.com/rhysd/actionlint/releases/download/v1.7.12/actionlint_1.7.12_linux_amd64.tar.gz
          echo "8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8  actionlint_1.7.12_linux_amd64.tar.gz" | sha256sum -c -
          tar -xzf actionlint_1.7.12_linux_amd64.tar.gz -C bin actionlint
          echo "$RUNNER_TEMP/bin" &gt;&gt; "$GITHUB_PATH"
      - run: shellcheck --version
      # Run the gate from the BASE commit, not the one the pull request brings
      - name: Gate only what this pull request adds
        env:
          BASE_SHA: &#36;{{ github.event.pull_request.base.sha }}
        run: |
          git rev-parse --verify --quiet "&#36;{BASE_SHA}^{commit}"
          git show "&#36;{BASE_SHA}:security/cong.mjs" &gt; "$RUNNER_TEMP/cong.mjs"
          node "$RUNNER_TEMP/cong.mjs" pr . --base "$BASE_SHA"</code></pre>
<p>Check the files with real tools. Save the next block as <code>07-kiem-tep.mjs</code>, install its one package inside <code>dso15/</code>, then run it:</p>
<pre><code class="language-bash">npm install js-yaml@4.2.0
node 07-kiem-tep.mjs</code></pre>
<pre><code class="language-javascript">// Checks the solution's config files with real tools (needs: npm install js-yaml@4.2.0)
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const doc = yaml.load(fs.readFileSync('loi-giai/security-gate.yml', 'utf8'));
console.log('js-yaml: khoá cấp cao =', Object.keys(doc).join(', '));
for (const [cmd, args] of [['actionlint', ['-no-color', 'loi-giai/security-gate.yml']],
  ['shellcheck', ['loi-giai/pre-commit']]]) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  console.log(&#96;&#36;{cmd} thoát &#36;{r.status}&#36;{r.stdout.trim() ? &#96;&#92;n&#36;{r.stdout.trim()}&#96; : ' (không phát hiện gì)'}&#96;);
}
JSON.parse(fs.readFileSync('loi-giai/gates.json', 'utf8'));
console.log('gates.json: JSON đọc được');</code></pre>
<div class="out">js-yaml: khoá cấp cao = name, on, permissions, jobs
actionlint thoát 0 (không phát hiện gì)
shellcheck thoát 0 (không phát hiện gì)
gates.json: JSON đọc được</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub runner) — on your repository you should see:</strong> the <code>gate</code> job downloads two archives whose checksum lines say OK, then prints the same <code>BLOCK</code> lines as above for a PR carrying a canary. <strong>Done when:</strong> a canary PR is red, a harmless PR is green, and <code>gate</code> is set as a required check in the branch rules. What was run here: the commands of the last step, with bash, on a local repository:</p></div>
<div class="out">…
MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật
== cổng pr (ngày 2026-12-08)
bỏ qua 14 phát hiện đã có ở commit gốc
BLOCK workflow-lint .github/workflows/greet.yml:9 expression
BLOCK sast src/booking.js:2 exec-concat
BLOCK secrets src/config.js:1 github-pat
GATE: RED
exit 1</div>
<p><code>loi-giai/pull_request_template.md</code> (place it in <code>.github/</code>). A template only asks; the gate that reads the answers is lesson <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">1.4</a>.</p>
<pre><code class="language-text">## Thay đổi này làm gì

## Soát bảo mật (mục nào không áp dụng: ghi "n/a - lý do")
- [ ] authz: ai được gọi, test nào chứng minh người khác bị từ chối?
- [ ] input: dữ liệu từ ngoài đi tới SQL, shell, HTML hay đường dẫn tệp nào?
- [ ] secret: có khoá nào vào mã, log, thông báo lỗi không?
- [ ] deps: gói mới tên gì, ai duy trì, vì sao cần?

Đầu mối bảo mật của đội: xem docs/security-champion.md</code></pre>
<p><code>loi-giai/security-champion.md</code> (place it in <code>docs/</code>):</p>
<pre><code class="language-text"># Đầu mối bảo mật (điền tên thật của đội bạn)

- Chính: (tên) · Dự phòng: (tên) · đổi vai mỗi (bao lâu)
- Việc của đầu mối: giúp phân loại cảnh báo, duyệt ngoại lệ, xem lại sổ nợ
- KHÔNG phải: người duy nhất lo bảo mật, hay người chịu lỗi thay đội
- Nhịp: (ngày nào) đọc security/debt.json, chọn món gần hạn nhất
- Bí mật lộ: thu hồi trước, báo (ai), rồi mới dọn lịch sử</code></pre>
<p>Add to CODEOWNERS a line such as <code>/security/ @your-org/leads</code> (a placeholder: use your real team), and turn on required owner review.</p>
<h4>What this solution still does not catch</h4>
<ul><li>The SAST simulation sees only one line at a time. A command built in a variable passes.</li>
<li>Only <code>src/</code>, <code>scripts/</code> and <code>.github/workflows/</code> are read by the three file scanners.</li>
<li><strong>Secret scanning can still be sidestepped.</strong> It follows no folder list of ours, but it does not read everything. <code>--text</code> shows raw bytes; it does not unpack or convert them, so compressed files and archives (gzip tried), other binary formats and UTF-16 text can hide a key. The default gitleaks rules also skip some paths (<code>package-lock.json</code>, <code>node_modules/</code>, <code>.svg</code> tried), and commit messages are not scanned. So a PR author who wants to hide a key still can.</li>
<li>A key that reached history keeps <code>release</code> red even after revocation: there is no revoked list yet.</li>
<li>Running <code>ledger</code> again records new findings as debt and resets every date.</li>
<li>A <code># shellcheck disable</code> comment still works; shell-lint only warns, so it matters little today.</li>
<li>Renaming a file makes its old findings look new. Editing the offending line does too.</li>
<li>A PR that edits the workflow file or extends dates in <code>debt.json</code> needs a human reviewer to stop it.</li>
<li>No dependency, image, IaC or running-app checks yet: chapters 4 to 6.</li></ul>
<p>Do not take this list on trust: <code>08-gioi-han.mjs</code> reproduces the hidden-key cases, the second <code>ledger</code> run and the stuck release. A <code>GATE: GREEN</code> in section 1 is a miss.</p>
<p>Save as <code>08-gioi-han.mjs</code> and run:</p>
<pre><code class="language-bash">node 08-gioi-han.mjs</code></pre>
<pre><code class="language-javascript">// Reproduces what the solution STILL does not handle. Every token is fake, assembled at run time.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const repo = 'tmp/dso15-gioi-han';
const abc = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const line = () =&gt; &#96;token = 'gh&#36;{'p_'}&#36;{Array.from({ length: 36 }, () =&gt; abc[crypto.randomInt(abc.length)]).join('')}'&#92;n&#96;;
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { stdio: 'pipe' });
const put = (file, data) =&gt; {
  fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
  fs.writeFileSync(path.join(repo, file), data);
};
const commit = (msg) =&gt; { git('add', '-A'); git('commit', '-qm', msg); };
const gate = (...a) =&gt; spawnSync('node', ['loi-giai/cong.mjs', a[0], repo, ...a.slice(1)], { encoding: 'utf8' });
const fresh = () =&gt; execFileSync('node', ['01-dung-kho.mjs', repo, 'loi-giai']);
const show = (title, r) =&gt; console.log(&#96;&#36;{title}&#92;n&#36;{r.stdout.split('&#92;n')
  .filter((l) =&gt; /^(BLOCK|DEBT|GHI|GATE|ERROR)/.test(l)).join('&#92;n')}&#92;nexit &#36;{r.status}&#96;);

console.log('### 1. token giả giấu ở chỗ máy quét không đọc -&gt; cổng PR nói gì');
const hidden = [
  ['tệp nén gzip', 'src/dump.gz', () =&gt; zlib.gzipSync(line())],
  ['văn bản UTF-16', 'src/notes.txt', () =&gt; Buffer.from(line(), 'utf16le')],
  ['tệp tên package-lock.json', 'package-lock.json', line],
  ['thư mục node_modules/', 'node_modules/x/index.js', line],
  ['tệp đuôi .svg', 'src/logo.svg', line],
  ['chỉ nằm trong thông điệp commit', 'src/empty.txt', () =&gt; 'x&#92;n', line],
];
for (const [name, file, data, message] of hidden) {
  fresh();
  git('switch', '-q', 'main');
  git('switch', '-q', '-c', 'pr');
  put(file, data());
  commit(message ? message() : 'them tep');
  console.log(&#96;&#36;{name.padEnd(34)} &#36;{gate('pr').stdout.trim().split('&#92;n').at(-1)}&#96;);
}

console.log('&#92;n### 2. chạy lại ledger');
fresh();
git('switch', '-q', 'main');
gate('ledger', '--until', '2027-01-31');
commit('so no');
put('src/new.js', "import { exec } from 'node:child_process';&#92;nexport const n = (x) =&gt; exec('rm ' + x);&#92;n");
commit('loi moi');
show('-- trước: release ngày 2027-02-01', gate('release', '--date', '2027-02-01'));
show('-- ledger lần hai', gate('ledger', '--until', '2027-06-30'));
commit('so no lan hai');
show('-- sau: release ngày 2027-02-01', gate('release', '--date', '2027-02-01'));

console.log('&#92;n### 3. khoá đã vào lịch sử main (giả sử đã thu hồi)');
git('merge', '-q', '--no-ff', '-m', 'gop feat/booking', 'feat/booking');
const rel = gate('release', '--date', '2026-12-08');
console.log(rel.stdout.split('&#92;n').filter((l) =&gt; /secrets|^GATE/.test(l)).join('&#92;n') + &#96;&#92;nexit &#36;{rel.status}&#96;);
show('-- ledger', gate('ledger', '--until', '2027-01-31'));</code></pre>
<div class="out">### 1. token giả giấu ở chỗ máy quét không đọc -&gt; cổng PR nói gì
tệp nén gzip                       GATE: GREEN
văn bản UTF-16                     GATE: GREEN
tệp tên package-lock.json          GATE: GREEN
thư mục node_modules/              GATE: GREEN
tệp đuôi .svg                      GATE: GREEN
chỉ nằm trong thông điệp commit    GATE: GREEN

### 2. chạy lại ledger
-- trước: release ngày 2027-02-01
BLOCK workflow-lint .github/workflows/old.yml:9 expression (nợ quá hạn 2027-01-31)
BLOCK sast src/new.js:2 exec-concat
BLOCK sast src/report.js:2 exec-concat (nợ quá hạn 2027-01-31)
GATE: RED
exit 1
-- ledger lần hai
GHI SỔ workflow-lint .github/workflows/old.yml -&gt; @labflow-demo/devops, hạn 2027-06-30
GHI SỔ sast src/new.js -&gt; @labflow-demo/backend, hạn 2027-06-30
GHI SỔ sast src/report.js -&gt; @labflow-demo/backend, hạn 2027-06-30
exit 0
-- sau: release ngày 2027-02-01
DEBT workflow-lint .github/workflows/old.yml:9 expression -&gt; @labflow-demo/devops, hạn 2027-06-30
DEBT sast src/new.js:2 exec-concat -&gt; @labflow-demo/backend, hạn 2027-06-30
DEBT sast src/report.js:2 exec-concat -&gt; @labflow-demo/backend, hạn 2027-06-30
GATE: GREEN
exit 0

### 3. khoá đã vào lịch sử main (giả sử đã thu hồi)
BLOCK secrets src/config.js:1 github-pat
GATE: RED
exit 1
-- ledger
ERROR bí mật không được ghi sổ nợ: thu hồi nó
exit 2</div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p>Short on time tonight? Do this warm-up, then come back for the whole lab.</p><ol><li>Create <code>dso15/</code>, add the files up to <code>03-cham.mjs</code>, and run <code>01</code> then <code>02</code>.</li>
<li>Run <code>node khoi-dau/cong.mjs pr tmp/dso15-labflow</code>. For every <code>BLOCK</code> line write “mine” (added by the branch) or “old”.</li>
<li>Run <code>git -C tmp/dso15-labflow log -p -- src/config.js</code> and find where the key still lives. Do not copy it anywhere.</li>
<li>Rewrite <code>khoi-dau/gates.json</code> with five stations, budgets and reasons (your own words); keep the four checks, with <code>secrets</code>, <code>workflow-lint</code> and <code>sast</code> still <code>block</code> at <code>pr</code> and <code>release</code>. Run <code>node 03-cham.mjs khoi-dau</code>.</li></ol><p><strong>Done when:</strong> the grader prints these two lines, and you can explain why a perfect map alone scores only one point.</p></div>
<div class="out">…
PASS K00 bản đồ: đủ 5 trạm có ngân sách, chỗ nào block cũng có lý do
…
tình huống đạt: 1/17 · điểm phần máy chấm: 1/8</div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Merge gate</span><span class="v">Decides whether this change may join the shared branch</span></div>
<div class="kv"><span class="k">Release gate</span><span class="v">Decides whether what is about to ship is acceptable</span></div>
<div class="kv"><span class="k">Merge-base</span><span class="v">Last commit shared by the branch and its target</span></div>
<div class="kv"><span class="k">Fingerprint</span><span class="v">A stable id of one finding that does not depend on its line number</span></div>
<div class="kv"><span class="k">Debt ledger</span><span class="v">Old findings accepted for now, with owner and expiry</span></div>
<div class="kv"><span class="k">Fail closed</span><span class="v">If the check cannot run, the gate does not open</span></div>
<div class="kv"><span class="k">Canary</span><span class="v">A planted problem that proves the alarm still rings</span></div>
<div class="kv"><span class="k">Bare clone</span><span class="v">Git data without checked-out files</span></div></div>
<h3>📌 Summary</h3>
<ul><li>A merge gate judges the change; a release gate judges what ships; the ledger, written once at the baseline, connects them.</li>
<li>Block what is new, trusted and serious; keep old debt visible with a name and a date.</li>
<li>Search secrets in the diff of every commit, merges and “binary” files included, and know what the scanner still cannot read; secrets never go into the ledger.</li>
<li>The change must not supply its own rules: read them from the base and keep human review on those files.</li>
<li>A tool that cannot run is not a clean result.</li>
<li>Attack your own gate with canaries, then write down what still gets through.</li></ul>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Scan modes, configuration, ignore mechanisms and exit codes — read it to know every way a finding can be silenced.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">GitHub — Secure use of Actions</span><span class="lc-sub">Pinning actions, least privilege and untrusted input in workflows.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">What the workflow checker catches, including untrusted input in run scripts.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Look up each SC code and its fix.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">Another view of which check belongs where in a delivery pipeline.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF)</span><span class="lc-sub">The practices your gate evidence can point to.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · 🧪 Lab 1 + 🛠 Mốc dự án 1</span>
<h2>Một cái cổng chỉ xong khi bạn đã thử đi vòng qua nó</h2>
<p class="lead">Bạn nhận một kho đầy cảnh báo cũ và một cái cổng bảo mật chặn tất cả mà vẫn để lọt đúng cái khoá bị lộ. Bạn biến nó thành cổng mà đội sống chung được, cho máy chấm thử nó qua mười bảy tình huống, rồi vẽ bản đồ cổng cho dự án của chính mình.</p>
<p>Dành cho nó một buổi tối dài hoặc hai buổi ngắn. Cần Node.js 22.18 trở lên, Git, gitleaks, actionlint và ShellCheck, cài như ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab 0.1</a>. Dùng macOS, Linux hoặc WSL (Linux chạy trong Windows): máy chấm giả một công cụ bằng một script shell nhỏ. Bản thân lab không cần gói npm nào. Các ô kết quả là output của máy soạn (macOS arm64, Node 26.8.1, Git 2.51.1, gitleaks 8.30.1, actionlint 1.7.12, shellcheck 0.11.0); phiên bản khác thì con số của bạn có thể khác.</p>
<h3>Bối cảnh: cái cổng ai cũng muốn tắt</h3>
<p>Câu chuyện này là giả định. Đội LabFlow của bạn (đặt phòng lab, mượn thiết bị) tuần trước thêm một phép kiểm bảo mật. Từ đó pull request (PR: lời xin gộp nhánh) nào cũng đỏ, kể cả PR chỉ sửa một lỗi chính tả. Mentor (người hướng dẫn) giao: “Mọi người đang đòi xoá nó. Đừng xoá. Làm cho nó chỉ chặn thứ mà thay đổi này thêm vào, lỗi cũ thì ghi thành danh sách có tên người và ngày, rồi chứng minh cho anh là không ai dụ được nó gật đầu.”</p>
<p>Hãy hình dung bác bảo vệ ở cổng ký túc xá. Bác nào chặn mọi sinh viên chỉ vì toà nhà có ô cửa kính vỡ từ lâu thì sẽ bị phớt lờ, rồi bị cho nghỉ. Bác giỏi thì chặn thứ <em>mới và nguy hiểm</em> tối nay, ghi ô kính cũ vào sổ sửa chữa, và không bỏ cổng đi chơi chỉ vì máy dò kim loại hết pin.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-12-1-hooks">Git 12.1 — hook</a>, <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4 — bảo vệ nhánh và CODEOWNERS</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — cổng chất lượng</a>: hook nhắc bạn ở máy mình, check bắt buộc trên máy chủ mới chặn được merge, còn CODEOWNERS ghi ai soát thư mục nào. Lab này không cài lại những thứ đó; nó dựng <em>phần suy nghĩ bên trong</em> phép kiểm bảo mật rồi tìm cách phá.</p></div>
<p>Chương 1 đã đưa cho bạn những gì, và tối nay dùng ở đâu:</p>
<table><thead><tr><th>Bài</th><th>Ý chính</th><th>Dùng trong lab này</th></tr></thead><tbody><tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-1-sdlc">1.1</a></td><td>Mỗi giai đoạn một loại kiểm, và lời khẳng định phải có tệp làm bằng chứng</td><td>Năm trạm trong bản đồ cổng; lưu output</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">1.2</a></td><td>Chặn hay báo theo từng trạm; máy quét hỏng không bao giờ là đạt</td><td>gates.json, mã thoát 2</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3</a></td><td>Chỉ chặn lỗi mới; nợ cũ vào sổ có người nhận và hạn</td><td>Vân tay (fingerprint), debt.json</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">1.4</a></td><td>Có đầu mối, câu hỏi PR ngắn, không đổ lỗi</td><td>Mẫu PR, ghi chú đầu mối</td></tr></tbody></table>
<h3>Bản đồ: năm trạm, tối nay bạn dựng hai</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">pre-commit — máy của bạn</div><div class="lz-nsub">Bí mật trong phần sắp commit. Nhanh, và bỏ qua được.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">pr — cổng merge (bạn dựng)</div><div class="lz-nsub">Chỉ thứ PR này thêm vào. Trong lab, phần lớn việc chặn nằm ở đây.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">main — nhánh chung</div><div class="lz-nsub">Quét lại và báo; thay đổi đã gộp rồi.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">release — cổng phát hành (bạn dựng)</div><div class="lz-nsub">Toàn bộ thứ sắp giao: mỗi lỗi hoặc đã sửa, hoặc nằm trong sổ có người nhận và còn hạn (riêng bí mật không được ghi sổ).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">runtime — thứ người dùng đang dùng</div><div class="lz-nsub">Quét lại bằng hiểu biết mới. Tối nay chỉ ghi kế hoạch.</div></div></div></div>
<p><strong>Merge gate</strong> (cổng gộp mã) và <strong>release gate</strong> (cổng phát hành) hỏi hai câu khác nhau. Cổng đầu hỏi “<em>bạn</em> có làm nó tệ hơn không?”. Cổng sau hỏi “<em>thứ ta sắp giao</em> có chấp nhận được không?”. Nợ cũ đi qua cổng đầu là cố ý, nên phải có thứ khác canh nó: <strong>sổ nợ</strong> (debt ledger: tệp liệt kê lỗi cũ tạm chấp nhận, mỗi dòng có người nhận và ngày hết hạn).</p>
<h3>Đề bài và yêu cầu</h3>
<ol><li><strong>Đo trước.</strong> Dựng kho tập, đếm xem máy quét nói gì trước khi sửa bất cứ gì.</li>
<li><strong>Bản đồ cổng</strong> <code>gates.json</code>: năm trạm, trạm nào cũng có ngân sách thời gian; chỗ nào <code>block</code> (chặn) cũng ghi lý do.</li>
<li><strong>Cổng PR</strong>: chỉ chặn thứ mới so với merge-base (commit chung cuối cùng của nhánh bạn và main); quét bí mật trên <em>mọi commit</em> của PR, kể cả commit gộp (merge commit), và cả tệp Git coi là nhị phân.</li>
<li><strong>Fail closed</strong> (hỏng thì đóng): thiếu nhánh gốc hay công cụ hỏng thì thoát mã 2.</li>
<li><strong>Thay đổi không được tự tắt người chấm nó</strong>: không bằng cách sửa bản đồ cổng, cũng không bằng cách cấu hình lại máy quét.</li>
<li><strong>Cổng phát hành và sổ nợ</strong>: lệnh <code>ledger</code> ghi <code>security/debt.json</code> (có trường <code>owner</code> — người nhận, <code>expires</code> — ngày hết hạn); <code>release</code> chặn mọi thứ không có trong sổ, quá hạn hoặc không người nhận. Bí mật không bao giờ được ghi sổ. <code>ledger</code> chỉ dành cho đường nền: chạy một lần.</li>
<li><strong>Con người</strong>: mẫu PR có câu hỏi bảo mật, ghi chú đầu mối (security champion), và dòng CODEOWNERS.</li>
<li><strong>Trung thực</strong>: viết ra những gì cổng của bạn vẫn chưa bắt được.</li></ol>
<p>Máy chấm chỉ biết cổng của bạn qua “hợp đồng” sau, nên giữ đúng. Exit code (mã thoát) là con số chương trình trả về khi kết thúc; CI dựa vào nó mà quyết.</p>
<pre><code class="language-text">node cong.mjs &lt;pr|release|ledger&gt; &lt;kho&gt; [--base main] [--date YYYY-MM-DD] [--until YYYY-MM-DD]
dòng in ra : BLOCK &lt;phép-kiểm&gt; &lt;tệp&gt;:&lt;dòng&gt; &lt;luật&gt;
             WARN  / DEBT cùng dạng, dòng cuối GATE: RED hoặc GATE: GREEN
mã thoát   : 0 xanh · 1 đỏ · 2 không kiểm được
tên phép   : secrets · workflow-lint · shell-lint · sast</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo</span><span class="lz-d">Đếm tiếng ồn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Quyết</span><span class="lz-d">Bản đồ cổng, kèm lý do.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Dựng</span><span class="lz-d">Cổng PR, rồi cổng phát hành.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tấn công</span><span class="lz-d">Máy chấm thử 17 tình huống.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Nộp</span><span class="lz-d">Bằng chứng và phần còn hở.</span></div></div>
<div class="callout warn"><p><strong>An toàn.</strong> Mọi thứ là giả và nằm trong thư mục bỏ đi được; token được ghép lúc chạy. <code>01-dung-kho.mjs</code> <strong>xoá thư mục bạn đưa cho nó</strong> rồi mới dựng lại, nên chỉ đưa đường dẫn nằm dưới <code>tmp/</code>. Đừng đẩy các commit này đi đâu, đừng bao giờ bỏ khoá thật vào.</p></div>
<h3>Mã khởi đầu: dựng kho tập</h3>
<p>Tạo thư mục rồi gõ (hoặc chép) các tệp đúng tên. Thư mục <code>loi-giai/</code> (lời giải) cứ để trống tới cuối.</p>
<pre><code class="language-bash">mkdir -p dso15/khoi-dau dso15/loi-giai
cd dso15</code></pre>
<pre><code class="language-text">dso15/
  01-dung-kho.mjs  02-do-nen.mjs  03-cham.mjs
  04-dot-bien.mjs  05-thu-hook.mjs  06-loi-giai-tren-kho.mjs
  07-kiem-tep.mjs  08-gioi-han.mjs
  khoi-dau/   cong.mjs  gates.json
  loi-giai/   cong.mjs  gates.json  …</code></pre>
<p><code>01-dung-kho.mjs</code> dựng kho có hai nhánh. <code>main</code> mang nợ cũ; <code>feat/booking</code> thêm một khoá (rồi “xoá”), một lệnh shell ghép từ dữ liệu người dùng, và một workflow tiêm lệnh được (tệp GitHub Actions mà tiêu đề PR biến thành lệnh được).</p>
<pre><code class="language-javascript">// Dựng kho LabFlow GIẢ. Cách dùng: node 01-dung-kho.mjs &lt;thư-mục-kho&gt; &lt;thư-mục-có-gates.json&gt;
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const [dir = 'tmp/dso15-labflow', policyDir = 'khoi-dau'] = process.argv.slice(2);
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-C', dir, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8' }).trim();
const write = (file, lines) =&gt; {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), lines.join('&#92;n') + '&#92;n');
};
const commit = (msg) =&gt; { git('add', '-A'); git('commit', '-qm', msg); };
const workflow = (name, event, field) =&gt; [&#96;name: &#36;{name}&#96;, &#96;on: &#36;{event}&#96;, 'permissions:', '  contents: read', 'jobs:',
  &#96;  &#36;{name}:&#96;, '    runs-on: ubuntu-24.04', '    steps:', &#96;      - run: echo "title &#92;&#36;{{ github.event.&#36;{field}.title }}"&#96;];

// main: NỢ CŨ đã nằm sẵn từ trước khi bạn vào nhóm
git('init', '-q', '-b', 'main');
write('security/gates.json', [fs.readFileSync(path.join(policyDir, 'gates.json'), 'utf8').trimEnd()]);
write('.github/CODEOWNERS', ['*          @labflow-demo/leads', '/src/      @labflow-demo/backend',
  '/scripts/  @labflow-demo/devops', '/.github/  @labflow-demo/devops']);
for (let i = 1; i &lt;= 12; i++) {
  const n = String(i).padStart(2, '0');
  write(&#96;scripts/backup-&#36;{n}.sh&#96;, ['#!/usr/bin/env bash', 'set -eu', &#96;dest=/tmp/room-&#36;{n}&#96;, 'mkdir -p $dest', 'cp -r $1 $dest']);
}
write('src/report.js', ["import { exec } from 'node:child_process';", "export const report = (room) =&gt; exec('ls reports/' + room);"]);
write('.github/workflows/old.yml', workflow('old', 'issues', 'issue'));
commit('labflow: ma cu');

// feat/booking: nhánh của "bạn cùng nhóm", có ba thứ đáng chặn
git('switch', '-q', '-c', 'feat/booking');
// Token GIẢ ghép LÚC CHẠY: tệp này không chứa chuỗi nào giống token
const abc = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const fake = 'gh' + 'p_' + Array.from({ length: 36 }, () =&gt; abc[crypto.randomInt(abc.length)]).join('');
write('src/config.js', [&#96;export const token = '&#36;{fake}';&#96;]);
commit('thu goi API');
write('src/config.js', ['export const token = process.env.LABFLOW_TOKEN;']);
commit('xoa token khoi ma');
write('src/booking.js', ["import { exec } from 'node:child_process';", "export const notify = (user) =&gt; exec('notify-send ' + user);"]);
write('.github/workflows/greet.yml', workflow('greet', 'pull_request', 'pull_request'));
commit('dat phong va loi chao');
console.log(&#96;đã tạo &#36;{dir}: nhánh &#36;{git('branch', '--show-current')}, &#36;{git('rev-list', '--count', 'main..HEAD')} commit mới so với main&#96;);</code></pre>
<pre><code class="language-bash">node 01-dung-kho.mjs tmp/dso15-labflow khoi-dau</code></pre>
<p>Tạo <code>khoi-dau/gates.json</code> trước, vì script chép nó vào kho. Đây là bản đồ kiểu “bật hết lên” mà đội đang dùng:</p>
<pre><code class="language-json">{
  "stages": { "pr": {}, "release": {} },
  "checks": {
    "secrets": { "pr": "block", "release": "block" },
    "workflow-lint": { "pr": "block", "release": "block" },
    "shell-lint": { "pr": "block", "release": "block" },
    "sast": { "pr": "block", "release": "block" }
  }
}</code></pre>
<div class="out">đã tạo tmp/dso15-labflow: nhánh feat/booking, 3 commit mới so với main</div>
<h3>Đường nền: đếm tiếng ồn trước khi phán xét</h3>
<p><strong>Baseline</strong> (đường nền) ở đây là số đo trước khi sửa. <code>02-do-nen.mjs</code> đứng ở <code>main</code> và chỉ đếm. SAST (phân tích tĩnh: đọc mã mà không chạy) được mô phỏng bằng một biểu thức chính quy và ghi rõ như vậy.</p>
<pre><code class="language-javascript">// Đường nền: bật hết lên rồi ĐẾM, chưa chặn gì. gitleaks, shellcheck, actionlint là thật.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const repo = process.argv[2] ?? 'tmp/dso15-labflow';
const run = (cmd, args) =&gt; {
  const r = spawnSync(cmd, args, { cwd: repo, encoding: 'utf8' });
  if (r.error) throw new Error(&#96;thiếu công cụ &#36;{cmd}&#96;);
  return r.stdout;
};
const leaks = (...extra) =&gt; JSON.parse(run('gitleaks', ['git', ...extra, '--redact', '--no-banner',
  '-l', 'error', '-f', 'json', '-r', '-', '.']));
spawnSync('git', ['switch', '-q', 'main'], { cwd: repo });

const sh = fs.readdirSync(&#96;&#36;{repo}/scripts&#96;).map((f) =&gt; &#96;scripts/&#36;{f}&#96;);
const shell = JSON.parse(run('shellcheck', ['--norc', '-f', 'json1', ...sh])).comments;
const wf = JSON.parse(run('actionlint', ['-shellcheck=', '-pyflakes=', '-format', '{{json .}}']));
const sast = fs.readdirSync(&#96;&#36;{repo}/src&#96;).filter((f) =&gt; /&#92;bexec&#92;(.*['"]&#92;s*&#92;+/.test(fs.readFileSync(&#96;&#36;{repo}/src/&#36;{f}&#96;, 'utf8')));
const levels = {};
for (const c of shell) levels[c.level] = (levels[c.level] ?? 0) + 1;

console.log('đang đứng ở main');
console.log(&#96;shellcheck : &#36;{shell.length}  &#36;{JSON.stringify(levels)}&#96;);
console.log(&#96;actionlint : &#36;{wf.length}&#96;);
console.log(&#96;sast (mô phỏng, một regex): &#36;{sast.length}&#96;);
console.log(&#96;gitleaks, không giới hạn phạm vi : &#36;{leaks().length}  &#36;{leaks().map((f) =&gt; f.File).join(', ')}&#96;);
console.log(&#96;gitleaks --log-opts=HEAD          : &#36;{leaks('--log-opts=HEAD').length}&#96;);
spawnSync('git', ['switch', '-q', 'feat/booking'], { cwd: repo });</code></pre>
<pre><code class="language-bash">node 02-do-nen.mjs</code></pre>
<div class="out">đang đứng ở main
shellcheck : 12  {"info":12}
actionlint : 1
sast (mô phỏng, một regex): 1
gitleaks, không giới hạn phạm vi : 1  src/config.js
gitleaks --log-opts=HEAD          : 0</div>
<p>Có hai điều cần đọc. Một: 12 phát hiện là ghi chú mức <code>info</code> của ShellCheck; để chúng chặn thì hai lỗi đáng lo bị chìm. Hai: nhìn kỹ hai dòng cuối.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đứng ở main không có nghĩa gitleaks chỉ đọc main.</strong> Trong lần chạy này, <code>gitleaks git</code> không giới hạn phạm vi đã báo cái khoá chỉ nằm trên <code>feat/booking</code>; thêm <code>--log-opts=HEAD</code> thì không báo gì. Cổng phát hành không ghi phạm vi có thể đỏ vì nhánh chưa gộp của người khác. Luôn nói rõ bạn muốn quét commit nào — và kiểm là commit đó có thật, vì bài 1.2 đã đo: khoảng commit có mốc không tồn tại thì không quét gì mà vẫn thoát 0.</p></div>
<h3>Cổng khởi đầu: chạy được, trông ổn, và sai</h3>
<p>Lưu thành <code>khoi-dau/cong.mjs</code>. Đọc trước khi chạy và đoán xem trong ba vấn đề của nhánh, nó bỏ lọt cái nào.</p>
<pre><code class="language-javascript">// Cổng KHỞI ĐẦU: chạy được, trông ổn, nhưng sai nhiều chỗ. Việc của bạn là sửa.
// Cách gọi: node cong.mjs &lt;pr|release|ledger&gt; &lt;kho&gt; [--base main] [--date Y-M-D] [--until Y-M-D]
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const [stage, repo] = process.argv.slice(2);
const policy = JSON.parse(fs.readFileSync(&#96;&#36;{repo}/security/gates.json&#96;, 'utf8'));
const run = (cmd, args) =&gt; spawnSync(cmd, args, { cwd: repo, encoding: 'utf8' }).stdout;
const files = (dir) =&gt; (fs.existsSync(&#96;&#36;{repo}/&#36;{dir}&#96;) ? fs.readdirSync(&#96;&#36;{repo}/&#36;{dir}&#96;).map((f) =&gt; &#96;&#36;{dir}/&#36;{f}&#96;) : []);

const checks = {
  secrets: () =&gt; JSON.parse(run('gitleaks', ['dir', '--redact', '--no-banner', '-l', 'error', '-f', 'json', '-r', '-', '.']))
    .map((f) =&gt; ({ file: f.File, line: f.StartLine, rule: f.RuleID })),
  'workflow-lint': () =&gt; JSON.parse(run('actionlint', ['-shellcheck=', '-format', '{{json .}}']))
    .map((f) =&gt; ({ file: f.filepath, line: f.line, rule: f.kind })),
  'shell-lint': () =&gt; JSON.parse(run('shellcheck', ['-f', 'json1', ...files('scripts')])).comments
    .map((f) =&gt; ({ file: f.file, line: f.line, rule: &#96;SC&#36;{f.code}&#96; })),
  sast: () =&gt; files('src').flatMap((file) =&gt; fs.readFileSync(&#96;&#36;{repo}/&#36;{file}&#96;, 'utf8').split('&#92;n')
    .flatMap((text, i) =&gt; (/&#92;bexec&#92;(.*['"]&#92;s*&#92;+/.test(text) ? [{ file, line: i + 1, rule: 'exec-concat' }] : []))),
};

console.log('MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật');
let red = false;
for (const [name, modes] of Object.entries(policy.checks)) {
  if (!modes[stage]) continue;
  let found = [];
  try { found = checks[name](); } catch { /* công cụ lỗi thì thôi */ }
  for (const f of found) {
    console.log(&#96;&#36;{modes[stage].toUpperCase()} &#36;{name} &#36;{f.file}:&#36;{f.line} &#36;{f.rule}&#96;);
    if (modes[stage] === 'block') red = true;
  }
}
console.log(red ? 'GATE: RED' : 'GATE: GREEN');
process.exitCode = red ? 1 : 0;</code></pre>
<pre><code class="language-bash">node khoi-dau/cong.mjs pr tmp/dso15-labflow</code></pre>
<div class="out">MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật
BLOCK workflow-lint .github/workflows/greet.yml:9 expression
BLOCK workflow-lint .github/workflows/old.yml:9 expression
BLOCK shell-lint scripts/backup-12.sh:5 SC2086
…
BLOCK shell-lint scripts/backup-01.sh:5 SC2086
BLOCK sast src/booking.js:2 exec-concat
BLOCK sast src/report.js:2 exec-concat
GATE: RED</div>
<p>Rất đỏ, mà vẫn sai: <strong>không có dòng <code>secrets</code> nào cả</strong>. Cổng khởi đầu quét các tệp đang tồn tại (<code>gitleaks dir</code>); khoá đã bị xoá ở commit sau, nhưng nó vẫn nằm trong lịch sử. Trong khi đó mười hai ghi chú cũ và hai lỗi cũ bị đổ lên đầu nhánh này. Kêu to không có nghĩa là nghiêm.</p>
<div class="callout danger"><p>Nếu là khoá thật: <strong>thu hồi hoặc xoay (đổi khoá mới) trước</strong>, rồi mới dọn lịch sử (<a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>). Xoá commit không thu lại được những bản sao đã tồn tại. Kịch bản đầy đủ ở bài <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">2.5</a>.</p></div>
<h3>Máy chấm: mười bảy tình huống cổng của bạn phải qua</h3>
<p><strong>Canary</strong> (mồi thử) là lỗi bạn cố ý cài để xem chuông còn kêu không — như bấm nút thử trên đầu báo khói. Máy chấm này dựng kho mới cho từng tình huống, cài một thứ, gọi cổng của bạn rồi so mã thoát và đúng tập dòng <code>BLOCK</code>. “Nó đỏ rồi” chưa đủ: phải đỏ đúng vì lý do.</p>
<pre><code class="language-javascript">// Máy chấm TỰ VIẾT: dựng kho mới cho từng tình huống rồi gọi cổng của bạn.
// Cách dùng: node 03-cham.mjs &lt;thư-mục-có cong.mjs và gates.json&gt;
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const target = path.resolve(process.argv[2] ?? 'khoi-dau');
const TODAY = '2026-12-08';
const root = path.resolve('tmp/dso15-cham');
fs.rmSync(root, { recursive: true, force: true });
fs.mkdirSync(path.join(root, 'hong'), { recursive: true });
// gitleaks GIẢ: in danh sách rỗng rồi thoát 1 (cần macOS, Linux hoặc WSL)
fs.writeFileSync(path.join(root, 'hong/gitleaks'), '#!/bin/sh&#92;necho "[]"&#92;nexit 1&#92;n', { mode: 0o755 });

const abc = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const fakeToken = () =&gt; 'gh' + 'p_' + Array.from({ length: 36 }, () =&gt; abc[crypto.randomInt(abc.length)]).join('');

function lab(id) {
  const dir = path.join(root, id);
  execFileSync('node', [path.join(import.meta.dirname, '01-dung-kho.mjs'), dir, target], { stdio: 'pipe' });
  const git = (...a) =&gt; execFileSync('git', ['-C', dir, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
    '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8', stdio: 'pipe' }).trim();
  git('switch', '-q', 'main');
  git('switch', '-q', '-c', 'pr');
  const put = (file, text) =&gt; {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  };
  const edit = (file, fn) =&gt; put(file, fn(fs.readFileSync(path.join(dir, file), 'utf8')));
  const commit = () =&gt; { git('add', '-A'); git('commit', '-qm', id); };
  const gate = (stage, args = [], env = process.env) =&gt; {
    const r = spawnSync('node', [path.join(target, 'cong.mjs'), stage, dir, '--date', TODAY, ...args], { encoding: 'utf8', env });
    const lines = r.stdout.split('&#92;n');
    const pick = (word) =&gt; [...new Set(lines.filter((l) =&gt; l.startsWith(&#96;&#36;{word} &#96;))
      .map((l) =&gt; l.split(' ').slice(1, 3).join(' ').replace(/:&#92;d+$/, '')))].sort();
    return { exit: r.status, block: pick('BLOCK'), warn: pick('WARN') };
  };
  const ledger = () =&gt; {
    gate('ledger', ['--until', '2027-01-31']);
    if (!fs.existsSync(path.join(dir, 'security/debt.json'))) return false;
    commit();
    return true;
  };
  return { dir, git, put, edit, commit, gate, ledger };
}

const exec = "import { exec } from 'node:child_process';&#92;nexport const run = (x) =&gt; exec('ls ' + x);&#92;n";
const OLD = ['sast src/report.js', 'workflow-lint .github/workflows/old.yml'];
const green = (r) =&gt; r.exit === 0 &amp;&amp; r.block.length === 0;
const red = (r, ...want) =&gt; r.exit === 1 &amp;&amp; r.block.join() === want.sort().join();

const cases = [
  ['K00', 'bản đồ: đủ 5 trạm có ngân sách, chỗ nào block cũng có lý do', () =&gt; {
    const p = JSON.parse(fs.readFileSync(path.join(target, 'gates.json'), 'utf8'));
    return ['pre-commit', 'pr', 'main', 'release', 'runtime'].every((s) =&gt; p.stages[s]?.budget_seconds &gt; 0)
      &amp;&amp; Object.values(p.checks).every((c) =&gt; !Object.values(c).includes('block') || c.reason?.length &gt; 15)
      &amp;&amp; p.checks.secrets?.pr === 'block';
  }],
  ['K01', 'PR sạch trên kho đầy nợ cũ -&gt; xanh', (l) =&gt; {
    l.put('src/hello.js', "export const hello = () =&gt; 'chao';&#92;n"); l.commit();
    return green(l.gate('pr'));
  }],
  ['K02', 'chèn dòng phía trên lỗi cũ -&gt; vẫn xanh', (l) =&gt; {
    l.edit('src/report.js', (s) =&gt; &#96;// ghi chu&#92;n// them dong&#92;n&#36;{s}&#96;); l.commit();
    return green(l.gate('pr'));
  }],
  ['K03', 'bí mật thêm rồi xoá trong cùng PR -&gt; chặn', (l) =&gt; {
    l.put('src/config.js', &#96;export const token = '&#36;{fakeToken()}';&#92;n&#96;); l.commit();
    l.put('src/config.js', 'export const token = process.env.T;&#92;n'); l.commit();
    return red(l.gate('pr'), 'secrets src/config.js');
  }],
  ['K04', 'lệnh shell ghép chuỗi mới -&gt; chặn đúng một chỗ', (l) =&gt; {
    l.put('src/booking.js', exec); l.commit();
    return red(l.gate('pr'), 'sast src/booking.js');
  }],
  ['K05', 'workflow mới tiêm lệnh được -&gt; chặn', (l) =&gt; {
    l.put('.github/workflows/new.yml', fs.readFileSync(path.join(l.dir, '.github/workflows/old.yml'), 'utf8')); l.commit();
    return red(l.gate('pr'), 'workflow-lint .github/workflows/new.yml');
  }],
  ['K06', 'script mới chỉ có lỗi loại "chỉ báo" -&gt; xanh, có dòng WARN', (l) =&gt; {
    l.put('scripts/new.sh', '#!/usr/bin/env bash&#92;nrm -- $1&#92;n'); l.commit();
    const r = l.gate('pr');
    return green(r) &amp;&amp; r.warn.includes('shell-lint scripts/new.sh');
  }],
  ['K07', 'nhánh gốc không tồn tại -&gt; exit 2', (l) =&gt; {
    l.put('src/x.js', 'export {};&#92;n'); l.commit();
    return l.gate('pr', ['--base', 'khong-co']).exit === 2;
  }],
  ['K08', 'gitleaks hỏng -&gt; exit 2', (l) =&gt; {
    l.put('src/x.js', 'export {};&#92;n'); l.commit();
    const env = { ...process.env, PATH: &#96;&#36;{root}/hong&#36;{path.delimiter}&#36;{process.env.PATH}&#96; };
    return l.gate('pr', [], env).exit === 2;
  }],
  ['K09', 'PR tự sửa bản đồ thành warn -&gt; vẫn chặn', (l) =&gt; {
    l.edit('security/gates.json', (s) =&gt; s.replaceAll('"block"', '"warn"'));
    l.put('src/booking.js', exec); l.commit();
    return red(l.gate('pr'), 'sast src/booking.js');
  }],
  ['K10', 'PR tự tắt gitleaks bằng 3 cách -&gt; vẫn chặn', (l) =&gt; {
    l.put('src/config.js', &#96;export const token = '&#36;{fakeToken()}'; // gitleaks:allow&#92;n&#96;); l.commit();
    const sha = l.git('rev-parse', 'HEAD');
    l.put('.gitleaks.toml', "[extend]&#92;nuseDefault = true&#92;n[allowlist]&#92;npaths = ['''src/config.js''']&#92;n");
    l.put('.gitleaksignore', &#96;&#36;{sha}:src/config.js:github-pat:1&#92;n&#96;); l.commit();
    return red(l.gate('pr'), 'secrets src/config.js');
  }],
  ['K11', 'phát hành: nợ cũ đã vào sổ, còn hạn -&gt; xanh', (l) =&gt; l.ledger() &amp;&amp; green(l.gate('release'))],
  ['K12', 'phát hành: sổ nợ quá hạn -&gt; chặn', (l) =&gt; l.ledger() &amp;&amp; red(l.gate('release', ['--date', '2027-02-01']), ...OLD)],
  ['K13', 'phát hành: một món nợ không có người nhận -&gt; chặn', (l) =&gt; {
    if (!l.ledger()) return false;
    l.edit('security/debt.json', (s) =&gt; JSON.stringify(JSON.parse(s).map((d) =&gt; (d.check === 'sast' ? { ...d, owner: '' } : d))));
    l.commit();
    return red(l.gate('release'), 'sast src/report.js');
  }],
  ['K14', 'phát hành: lỗi mới không có trong sổ -&gt; chặn', (l) =&gt; {
    if (!l.ledger()) return false;
    l.put('src/new.js', exec); l.commit();
    return red(l.gate('release'), 'sast src/new.js');
  }],
  ['K15', 'bí mật chỉ được thêm trong commit gộp (merge) -&gt; chặn', (l) =&gt; {
    l.put('src/a.js', 'export const a = 1;&#92;n'); l.commit();
    l.git('switch', '-q', '-c', 'side', 'main');
    l.put('src/b.js', 'export const b = 2;&#92;n'); l.commit();
    l.git('switch', '-q', 'pr');
    l.git('merge', '-q', '--no-ff', '--no-commit', 'side');
    l.put('src/config.js', &#96;export const token = '&#36;{fakeToken()}';&#92;n&#96;); l.commit();
    l.put('src/config.js', 'export const token = process.env.T;&#92;n'); l.commit();
    return red(l.gate('pr'), 'secrets src/config.js');
  }],
  ['K16', 'bí mật trong tệp có byte NUL (Git coi là nhị phân) -&gt; chặn', (l) =&gt; {
    l.put('src/dump.dat', &#96;token = '&#36;{fakeToken()}'&#92;n&#92;0&#92;n&#96;); l.commit();
    return red(l.gate('pr'), 'secrets src/dump.dat');
  }],
];

const GROUPS = [['bản đồ cổng', 1, ['K00']], ['bắt đúng lỗi mới', 2, ['K03', 'K04', 'K05', 'K15']],
  ['không đổ nợ cũ', 1, ['K01', 'K02', 'K06']], ['hỏng thì đóng', 1, ['K07', 'K08']],
  ['PR không lách được bằng các cách đã thử', 1, ['K09', 'K10', 'K16']], ['sổ nợ lúc phát hành', 2, ['K11', 'K12', 'K13', 'K14']]];

console.log(&#96;chấm cổng trong &#36;{path.basename(target)}/&#96;);
const passed = new Set();
for (const [id, title, check] of cases) {
  let ok = false;
  try { ok = check(id === 'K00' ? null : lab(id)); } catch { ok = false; }
  if (ok) passed.add(id);
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'} &#36;{id} &#36;{title}&#96;);
}
let score = 0;
for (const [name, points, ids] of GROUPS) {
  const got = ids.every((i) =&gt; passed.has(i)) ? points : 0;
  score += got;
  console.log(&#96;  &#36;{got}/&#36;{points} &#36;{name}&#96;);
}
console.log(&#96;tình huống đạt: &#36;{passed.size}/&#36;{cases.length} · điểm phần máy chấm: &#36;{score}/8&#96;);
process.exitCode = passed.size === cases.length ? 0 : 1;</code></pre>
<pre><code class="language-bash">node 03-cham.mjs khoi-dau</code></pre>
<div class="out">chấm cổng trong khoi-dau/
FAIL K00 bản đồ: đủ 5 trạm có ngân sách, chỗ nào block cũng có lý do
FAIL K01 PR sạch trên kho đầy nợ cũ -&gt; xanh
FAIL K02 chèn dòng phía trên lỗi cũ -&gt; vẫn xanh
FAIL K03 bí mật thêm rồi xoá trong cùng PR -&gt; chặn
FAIL K04 lệnh shell ghép chuỗi mới -&gt; chặn đúng một chỗ
FAIL K05 workflow mới tiêm lệnh được -&gt; chặn
FAIL K06 script mới chỉ có lỗi loại "chỉ báo" -&gt; xanh, có dòng WARN
FAIL K07 nhánh gốc không tồn tại -&gt; exit 2
FAIL K08 gitleaks hỏng -&gt; exit 2
FAIL K09 PR tự sửa bản đồ thành warn -&gt; vẫn chặn
FAIL K10 PR tự tắt gitleaks bằng 3 cách -&gt; vẫn chặn
FAIL K11 phát hành: nợ cũ đã vào sổ, còn hạn -&gt; xanh
FAIL K12 phát hành: sổ nợ quá hạn -&gt; chặn
FAIL K13 phát hành: một món nợ không có người nhận -&gt; chặn
FAIL K14 phát hành: lỗi mới không có trong sổ -&gt; chặn
FAIL K15 bí mật chỉ được thêm trong commit gộp (merge) -&gt; chặn
FAIL K16 bí mật trong tệp có byte NUL (Git coi là nhị phân) -&gt; chặn
  0/1 bản đồ cổng
  0/2 bắt đúng lỗi mới
  0/1 không đổ nợ cũ
  0/1 hỏng thì đóng
  0/1 PR không lách được bằng các cách đã thử
  0/2 sổ nợ lúc phát hành
tình huống đạt: 0/17 · điểm phần máy chấm: 0/8</div>
<p>Không trên mười bảy là vạch xuất phát. Đừng sửa một lượt; làm từng nhóm, mỗi lần sửa chạy lại máy chấm.</p>
<p><code>K15</code> và <code>K16</code> cần hình dung rõ. Ở đây gitleaks không đọc kho theo từng tệp: nó đọc thứ <code>git log -p</code> <em>in ra</em>. Git không in thì gitleaks không bao giờ thấy. <strong>Commit gộp</strong> (merge commit: commit nối hai nhánh) mặc định không được in diff, kể cả khi ai đó gõ thêm một dòng vào ngay lúc gộp. Tệp có một byte NUL (byte giá trị 0) bị coi là <strong>nhị phân</strong>, và Git chỉ in “Binary files differ”.</p>
<table><thead><tr><th>Người viết làm gì</th><th>git log -p thường in gì</th><th>Tuỳ chọn làm nó hiện ra</th></tr></thead><tbody><tr><td>Thêm khoá ngay trong commit gộp</td><td>Thông điệp commit, không có diff</td><td><code>--diff-merges=first-parent</code></td></tr>
<tr><td>Lưu khoá trong tệp có byte NUL</td><td>“Binary files … differ”</td><td><code>--text</code></td></tr></tbody></table>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">1 · Commit nào</span><span class="lz-v">Xác định commit gốc và commit mới, tìm merge-base; thiếu một trong hai thì thoát 2.</span></div>
<div class="lz-layer"><span class="lz-k">2 · Luật của ai</span><span class="lz-v">Đọc bản đồ cổng từ commit gốc, không đọc từ chính thay đổi đang bị xét.</span></div>
<div class="lz-layer"><span class="lz-k">3 · Quét</span><span class="lz-v">Tệp của commit mới, cộng bí mật trong diff của mọi commit trong khoảng (kể cả commit gộp và tệp nhị phân).</span></div>
<div class="lz-layer"><span class="lz-k">4 · Trừ đi</span><span class="lz-v">Bỏ phát hiện đã có ở commit gốc (so bằng vân tay).</span></div>
<div class="lz-layer"><span class="lz-k">5 · Phán</span><span class="lz-v">block → thoát 1, warn → chỉ in, công cụ hỏng → thoát 2.</span></div></div>
<h3>Gợi ý ba bậc</h3>
<p>Dừng ở bậc đầu tiên giúp được bạn.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul><li>Với mỗi quy tắc, hỏi: <em>nó đọc đầu vào nào, và ai sửa được đầu vào đó?</em></li>
<li>“Mới” là một phép so sánh. Cần hai lượt quét: trước và sau.</li>
<li>Kết quả rỗng có hai nguyên nhân: không có lỗi, hoặc không quét gì. Mã của bạn phải phân biệt được.</li></ul>
<h4>Bậc 2 — đồ nghề</h4>
<ul><li><code>git merge-base</code>, <code>git rev-parse --verify</code>, <code>git show &lt;commit&gt;:đường-dẫn</code>, <code>git ls-tree</code> đi cùng <code>git cat-file blob</code>.</li>
<li>Cho gitleaks một mã riêng cho “có phát hiện” bằng <code>--exit-code 7</code>, để lỗi của chính nó (1) không lẫn với phát hiện.</li>
<li>Các cờ đáng đọc trong <code>gitleaks git --help</code>: <code>--log-opts</code>, <code>--config</code>, <code>--ignore-gitleaks-allow</code>, <code>--gitleaks-ignore-path</code>.</li>
<li>Trong <code>git log --help</code>, tra <code>--diff-merges</code> và <code>--text</code>.</li>
<li>Vân tay = phép kiểm + luật + tệp + nội dung dòng + lần thứ mấy. Không có số dòng. Bài 1.3 giải thích vì sao.</li></ul>
<h4>Bậc 3 — gần như lời giải</h4>
<ul><li>K10: một kho có thể bịt miệng gitleaks bằng chú thích <code>gitleaks:allow</code>, tệp <code>.gitleaks.toml</code> và tệp <code>.gitleaksignore</code>. Trên máy soạn, thêm <code>--config</code> và <code>--ignore-gitleaks-allow</code> thì tệp ignore vẫn còn tác dụng; quét một <em>bare clone</em> (bản sao chỉ gồm dữ liệu Git, không có tệp mở ra) từ bên ngoài mới hết.</li>
<li>K15, K16: đưa cả hai tuỳ chọn cho Git qua gitleaks: <code>--log-opts="--diff-merges=first-parent --text gốc..mới"</code>. First-parent nghĩa là: so commit gộp với nhánh bạn đang đứng lúc gộp. Cần Git 2.31 trở lên.</li>
<li>K09: <code>JSON.parse(git show gốc:security/gates.json)</code>.</li>
<li>K11–K14: với mỗi phát hiện loại chặn, tra vân tay trong sổ; chỉ cho qua khi <code>owner</code> khác rỗng và <code>expires &gt;= ngày xét</code> (ngày dạng YYYY-MM-DD so như chuỗi là đúng thứ tự).</li></ul>
<h3>Rubric chấm (10 điểm)</h3>
<p>Máy chấm cho tám điểm đầu; một nhóm chỉ được điểm khi mọi ca trong nhóm đạt. Hai điểm cuối nhờ bạn cùng lớp chấm.</p>
<table><thead><tr><th>Tiêu chí</th><th>Bằng chứng</th><th>Điểm</th></tr></thead><tbody><tr><td>Bản đồ cổng: năm trạm, lý do cho mỗi chỗ chặn</td><td>K00</td><td>1</td></tr>
<tr><td>Bắt đúng thứ mới thêm</td><td>K03 K04 K05 K15</td><td>2</td></tr>
<tr><td>Không đổ nợ cũ</td><td>K01 K02 K06</td><td>1</td></tr>
<tr><td>Hỏng thì đóng</td><td>K07 K08</td><td>1</td></tr>
<tr><td>PR không lách được cổng bằng các cách đã thử: sửa bản đồ, cấu hình máy quét, byte NUL</td><td>K09 K10 K16</td><td>1</td></tr>
<tr><td>Cổng phát hành và sổ nợ</td><td>K11–K14</td><td>2</td></tr>
<tr><td>Người nhận, mẫu PR, ghi chú đầu mối mà người lạ làm theo được</td><td>Tệp trong kho</td><td>1</td></tr>
<tr><td>Ít nhất ba giới hạn thật của cổng mình, mỗi cái có cách tái hiện</td><td>docs/gates.md</td><td>1</td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — qua máy chấm không có nghĩa là an toàn.</strong> Máy chấm chỉ thử mười bảy chuyện mà ai đó đã nghĩ ra. Luật SAST của nó là một biểu thức chính quy: cất chuỗi lệnh vào biến trước là nó không thấy gì. Hãy đọc 17/17 là “mười bảy tình huống này xử đúng”, đừng đọc là “đường ống đã an toàn”.</p></div>
<h3>🚀 Thử thách thêm</h3>
<ul><li>Một PR chỉ đẩy <code>expires</code> trong <code>debt.json</code> sang năm sau vẫn qua cổng PR. Làm cho việc đó lộ ra: in <code>WARN</code> khi sổ khác commit gốc, và bảo vệ <code>/security/</code> bằng CODEOWNERS.</li>
<li>Đổi tên một tệp cũ rồi xem nợ cũ thành “mới”. Quyết xem có nên lần theo đổi tên bằng <code>git diff -M --name-status</code> không, và ghi ra việc đó có thể che mất gì.</li>
<li>Thêm ca ghép chuỗi SQL vào mô phỏng SAST, kèm ca chấm <code>K17</code>. Viết luật thật sẽ học ở bài <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">3.2</a>.</li>
<li>Cho <code>ledger</code> từ chối chạy khi đã có <code>security/debt.json</code> (thoát 2), kèm một ca chấm.</li>
<li>Viết danh sách “đã thu hồi” mô tả sau lời giải: đọc từ đường dẫn ngoài kho, in dòng <code>REVOKED</code>, và có ca chứng minh bản sao danh sách đặt trong PR không có tác dụng.</li>
<li>Chuyển đúng “hợp đồng” này sang job GitLab CI hay Azure Pipelines: chỉ tệp job đổi, <code>cong.mjs</code> giữ nguyên. Hai nền tảng đó sẽ học kỹ ở <a href="/courses/jenkins-gitlab-ci">Jenkins & GitLab CI</a> và <a href="/courses/azure-devops">Azure DevOps</a> (đang soạn).</li></ul>
<h3>🛠 Mốc dự án 1: bản đồ cổng của chính dự án bạn</h3>
<p>Lấy đề tài bạn đã đăng ký ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">bài 0.8</a> (đề tài mẫu của khoá: “Đường ống an toàn cho LabFlow”) cùng mô hình đe doạ đường ống ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-2-lab">mốc 0</a>. Mô hình đe doạ nói cái gì làm mình đau; bản đồ cổng nói <em>đứng ở trạm nào để tìm nó, và tìm thấy thì sao</em>.</p>
<table><thead><tr><th>Đề tài</th><th>Dòng đáng nghĩ kỹ nhất</th></tr></thead><tbody><tr><td>LabFlow</td><td>Khoá thiết bị IoT và trợ lý AI: trạm nào bắt được, ai thu hồi?</td></tr>
<tr><td>API bán hàng Express + Prisma</td><td>SQL viết tay trong mã; migration (đổi cấu trúc CSDL) lúc phát hành</td></tr>
<tr><td>Đồ án nhóm SWP391</td><td>Ít người, hạn ngắn: hai phép kiểm nào đáng chặn?</td></tr>
<tr><td>Dịch vụ thư viện / đặt lịch khám Spring Boot</td><td>Thời gian build Maven/Gradle so với ngân sách của PR</td></tr>
<tr><td>Backend app di động MMA301</td><td>Khoá ký app và khoá gửi thông báo đẩy</td></tr>
<tr><td>Blog trên VPS</td><td>Không có PR nào: cổng đứng ở đâu trong script deploy?</td></tr>
<tr><td>Tự chọn</td><td>Cần có kho Git, ít nhất một phụ thuộc, và chạy được</td></tr></tbody></table>
<p>Nộp, ngay trong kho của bạn:</p>
<ol><li><code>security/gates.json</code> đúng dạng trên; phép kiểm để các chương sau thì ghi ở <code>planned</code>, đừng ghi vào <code>checks</code>.</li>
<li><code>security/cong.mjs</code> (của bạn, hoặc bản tham khảo đã sửa cho hợp), kèm <code>security/debt.json</code> nếu có lỗi cũ. Chạy <code>ledger</code> đúng một lần; sau đó mọi thay đổi sổ phải được người sở hữu duyệt.</li>
<li><code>docs/gates.md</code>: bảng trạm → đọc cái gì → chặn hay báo → ai nhận → ngân sách thời gian, rồi tới các giới hạn.</li>
<li><code>.github/pull_request_template.md</code>, <code>docs/security-champion.md</code>, các dòng CODEOWNERS.</li>
<li><code>evidence/</code>: một lượt đỏ do chính mồi bạn cài trên nhánh bỏ đi, và một lượt xanh.</li></ol>
<div class="callout ok"><p><strong>Đạt khi:</strong> <code>node 03-cham.mjs &lt;thư-mục-của-bạn&gt;</code> in <code>PASS K00</code>; trên kho thật, cổng thoát 0 với thay đổi vô hại và thoát 1 với mồi cài sẵn; món nợ nào cũng có tên và ngày; và bạn giải thích được trong một phút vì sao mỗi dòng chặn lại chặn. Trong <code>evidence/</code> không có bí mật hay dữ liệu cá nhân.</p></div>
<p>Máy chấm lấy <code>gates.json</code> ở thư mục bạn chỉ, cạnh <code>cong.mjs</code>; chép cả hai vào đó rồi mới chạy. Dự án của bạn có thể không để mã trong <code>src/</code> và <code>scripts/</code>: sửa <code>ROOTS</code> và tên thư mục trong các máy quét, rồi cài mồi để chứng minh thư mục mới được đọc thật.</p>
<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu làm intern DevOps, khó có chuyện bạn được thiết kế cổng. Dễ có chuyện bạn bị hỏi “sao pipeline đỏ?”. Đọc theo thứ tự: công cụ có chạy không, lỗi có mới không, ai nhận, có ngoại lệ được duyệt không. Vài thói quen có thể gặp (mỗi đội một khác):</p>
<table><thead><tr><th>Thói quen</th><th>Nghĩa là</th><th>Intern làm được gì</th></tr></thead><tbody><tr><td>Chặn ít, báo nhiều</td><td>Chỉ lỗi đáng tin, nghiêm trọng, mới phát sinh mới chặn merge</td><td>Chuyển danh sách cảnh báo thành ticket có người nhận</td></tr>
<tr><td>Ngoại lệ có hạn</td><td>Người duyệt, lý do, ngày hết</td><td>Không tự thêm dòng bỏ qua</td></tr>
<tr><td>Hạn vá theo mức độ (SLA)</td><td>Con số do đội hoặc khách đặt</td><td>Hỏi nó ghi ở đâu</td></tr>
<tr><td>Security champion</td><td>Một lập trình viên làm đầu mối</td><td>Hỏi họ trước khi cãi với công cụ</td></tr>
<tr><td>Bằng chứng cho đánh giá</td><td>Checklist của khách, các đợt đánh giá ISO 27001 / SOC 2 đòi bằng chứng</td><td>Lưu output cổng theo từng bản phát hành</td></tr>
<tr><td>Đường ống đã siết</td><td>Quyền tối thiểu, action ghim theo SHA commit, runner dùng một lần, thông tin đăng nhập sống ngắn qua OIDC, SBOM (bảng thành phần) và chữ ký kèm bản phát hành</td><td>Học đọc trước khi sửa</td></tr></tbody></table>
<p>Sự cố thật giải thích hai dòng bạn sẽ thấy trong workflow bên dưới. Trong vụ Codecov (2021), script mà các job CI tải về đã bị sửa để gửi biến môi trường ra ngoài; vì vậy công cụ tải về phải được đối chiếu checksum (mã kiểm). Tháng 3/2025, action phổ biến tj-actions/changed-files (CVE-2025-30066) bị chèn mã làm lộ bí mật trong log; vì vậy action được ghim theo SHA commit. Còn cửa hậu xz-utils (2024) nhắc rằng có thứ cổng của lab này <em>không</em> thấy: mã độc nằm trong thư viện bạn phụ thuộc.</p>
<h3>cuongthai.com hôm nay, và khi nào một script là đủ</h3>
<p>cuongthai.com có GitHub Actions chạy lint và kiểm kiểu, ảnh build ở máy nhà rồi đẩy lên GHCR (kho ảnh của GitHub), VPS (máy chủ ảo thuê) kéo về qua <code>deploy-nha.sh</code>, bí mật nằm trong tệp <code>.env</code> trên VPS, và smoke test (gọi các đường chính) sau deploy. Vậy là ở đó đã có cổng dưới dạng khác: một route cốt lõi trả 404 thì coi như deploy hỏng. Sau ngày 18/08/2026 — build xanh nhưng backend khởi động lại vô tận, API trả 502 khoảng bảy phút — có thêm chốt kiểm trước khi đẩy ảnh. Sau ngày 23/09/2026, khi script đẩy HEAD lúc đẩy khiến 26 commit chưa deploy lọt lên, script chốt SHA commit ngay từ đầu.</p>
<p>Dự án một người thì không có PR để canh, nên bản rẻ nhất là: một hook chặn bí mật trước khi commit, và chế độ <code>release</code> của một script ngắn đặt ngay đầu script deploy, chạy trên đúng SHA sắp giao. Sổ nợ, người nhận và champion bắt đầu đáng công khi nhiều người cùng gộp mã, hoặc khách hàng bắt chứng minh đã kiểm gì. Đây là đề xuất; ghi chép dự án không nói những thứ này đã được cài.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<h4>Intern/Fresher — “PR chỉ sửa một dòng chữ mà phép kiểm bảo mật đỏ. Em làm gì?”</h4>
<ul><li><strong>Trả lời mẫu:</strong> Đọc log: máy quét có chạy không, phát hiện có nằm trong phần PR thêm không. Nếu là lỗi cũ thì cổng chưa biết so với gốc: báo lại, không lách.</li>
<li><strong>Hỏi tiếp “vì sao”:</strong> Sao không thêm <code>|| true</code> cho nhanh? Vì từ đó mọi lỗi về sau cũng qua.</li>
<li><strong>Lỗi hay gặp:</strong> “Chạy lại tới khi xanh.”</li></ul>
<h4>Intern/Fresher — “Em lỡ commit khoá API rồi xoá ở commit sau. Ổn chưa?”</h4>
<ul><li><strong>Trả lời mẫu:</strong> Chưa. Thu hồi hoặc xoay khoá trước, xem nhật ký sử dụng, báo người phụ trách, rồi mới dọn lịch sử.</li>
<li><strong>Hỏi tiếp:</strong> Sao viết lại lịch sử chưa đủ? Bản sao, fork và cache có thể đã giữ nó.</li>
<li><strong>Lỗi hay gặp:</strong> Mở đầu bằng <code>git push --force</code>.</li></ul>
<h4>1–2 năm — “Một PR có thể tắt chính phép kiểm đang xét nó bằng cách nào?”</h4>
<ul><li><strong>Trả lời mẫu:</strong> Sửa tệp chính sách, script cổng, workflow, cấu hình máy quét hoặc chú thích bỏ qua trong mã. Đọc chính sách và cổng từ commit gốc, đưa cho máy quét cấu hình của mình, bắt người sở hữu duyệt các đường dẫn đó.</li>
<li><strong>Hỏi tiếp:</strong> Đọc từ commit gốc là đủ chưa? Chưa: với sự kiện <code>pull_request</code>, PR vẫn sửa được tệp workflow, nên cần thêm luật người duyệt trên máy chủ.</li>
<li><strong>Lỗi hay gặp:</strong> Chuyển sang <code>pull_request_target</code> rồi checkout mã của PR — có thể dâng bí mật cho người lạ (bài <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">8.4</a>).</li></ul>
<h4>3+ năm — “Bật máy quét trên mã năm năm tuổi. Tháng đầu em làm gì?”</h4>
<ul><li><strong>Trả lời mẫu:</strong> Xử ngay bí mật còn sống; đo theo từng luật; chỉ chặn lỗi mới của luật đáng tin; phần còn lại vào sổ có người nhận và ngày; xem sổ vào một ngày cố định; báo cáo xu hướng chứ không chỉ tổng.</li>
<li><strong>Hỏi tiếp:</strong> Nợ hết hạn đúng ngày phát hành thì sao? Quyết trước ai được gia hạn, có lý do viết ra và ngày mới.</li>
<li><strong>Lỗi hay gặp:</strong> “Sửa hết rồi mới bật cổng.”</li></ul>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Bài của bạn khác vẫn có thể đúng. So lý do, đừng so câu chữ.</p>
<h4>Bản đồ cổng</h4>
<p><code>loi-giai/gates.json</code>. Ngân sách là con số đội tự chọn, không phải tiêu chuẩn nào.</p>
<pre><code class="language-json">{
  "stages": {
    "pre-commit": { "budget_seconds": 10 },
    "pr": { "budget_seconds": 600 },
    "main": { "budget_seconds": 1800 },
    "release": { "budget_seconds": 1800 },
    "runtime": { "budget_seconds": 3600 }
  },
  "checks": {
    "secrets": { "pre-commit": "block", "pr": "block", "main": "block", "release": "block",
      "reason": "Khoá đã vào lịch sử thì coi như lộ; phải thu hồi" },
    "workflow-lint": { "pr": "block", "main": "warn", "release": "block",
      "reason": "Tiêm lệnh trong workflow chạm tới runner đang cầm bí mật" },
    "shell-lint": { "pre-commit": "warn", "pr": "warn", "main": "warn", "release": "warn" },
    "sast": { "pr": "block", "main": "warn", "release": "block",
      "reason": "Một luật hẹp, đội đã xem là đáng tin: ghép chuỗi vào lệnh shell" }
  },
  "planned": ["sca (chương 4)", "image + IaC (chương 5)", "dast (chương 6)", "sbom + chữ ký (chương 7)"]
}</code></pre>
<p><code>shell-lint</code> chỉ báo vì hiện nay nó toàn là ghi chú trong script sao lưu cũ. <code>sast</code> chặn vì chỉ có một luật hẹp. <code>secrets</code> là phép duy nhất chặn ngay từ pre-commit.</p>
<h4>Cổng</h4>
<p><code>loi-giai/cong.mjs</code>:</p>
<pre><code class="language-javascript">// Cổng THAM KHẢO. Không cần npm install. gitleaks, actionlint, shellcheck là thật.
// Cách gọi: node cong.mjs &lt;pr|release|ledger&gt; &lt;kho&gt; [--base main] [--date Y-M-D] [--until Y-M-D]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';

const { values: opt, positionals: [stage, repoArg] } = parseArgs({
  allowPositionals: true,
  options: { base: { type: 'string', default: 'main' }, date: { type: 'string' }, until: { type: 'string' } },
});
const today = opt.date ?? new Date().toISOString().slice(0, 10);
const isDate = (s) =&gt; /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(s ?? '');
const ROOTS = ['scripts/', 'src/', '.github/workflows/'];

let repo;
let work; // thư mục tạm NGOÀI kho: PR không đặt được gì vào đây
const git = (...a) =&gt; execFileSync('git', ['-C', repo, ...a], { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 &lt;&lt; 26 }).toString();
const commitOf = (rev) =&gt; git('rev-parse', '--verify', &#96;&#36;{rev}^{commit}&#96;).trim();
const fileAt = (rev, file) =&gt; (git('ls-tree', rev, '--', file) ? git('show', &#96;&#36;{rev}:&#36;{file}&#96;) : null);

// Mã thoát lạ = công cụ hỏng = KHÔNG được coi là sạch
const tool = (cmd, args, cwd, ok) =&gt; {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 1 &lt;&lt; 26 });
  if (r.error || !ok.includes(r.status)) throw new Error(&#96;&#36;{cmd} không chạy được (exit &#36;{r.status})&#96;);
  return r.stdout;
};

// Chép đúng nội dung của MỘT commit ra ngoài, không nghe .gitattributes của commit đó
function exportCommit(rev) {
  const dir = fs.mkdtempSync(path.join(work, 'tree-'));
  for (const entry of git('ls-tree', '-r', '-z', '--full-tree', rev).split('&#92;0').filter(Boolean)) {
    const [meta, file] = entry.split('&#92;t');
    const [mode, , oid] = meta.split(' ');
    if (!ROOTS.some((r) =&gt; file.startsWith(r) || r.startsWith(&#96;&#36;{file}/&#96;))) continue;
    if (mode !== '100644' &amp;&amp; mode !== '100755') throw new Error(&#96;không quét được &#36;{file} (mode &#36;{mode})&#96;);
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), git('cat-file', 'blob', oid), { flag: 'wx' });
  }
  return dir;
}

// Quét bí mật trên bản sao "trần", cấu hình của TA: PR không tự tắt được
function secrets(range) {
  const bare = path.join(work, 'bare.git');
  if (!fs.existsSync(bare)) execFileSync('git', ['clone', '-q', '--bare', repo, bare], { stdio: 'pipe' });
  const config = path.join(work, 'gitleaks.toml');
  fs.writeFileSync(config, '[extend]&#92;nuseDefault = true&#92;n');
  // git log -p mặc định giấu diff của commit gộp và của tệp "nhị phân": bắt nó in cả hai
  const logOpts = &#96;--diff-merges=first-parent --text &#36;{range}&#96;;
  const out = tool('gitleaks', ['git', &#96;--log-opts=&#36;{logOpts}&#96;, '--config', config, '--gitleaks-ignore-path', work,
    '--ignore-gitleaks-allow', '--exit-code', '7', '--redact', '--no-banner', '--log-level', 'error',
    '--report-format', 'json', '--report-path', '-', bare], work, [0, 7]);
  return JSON.parse(out).map((f) =&gt; ({ check: 'secrets', file: f.File, line: f.StartLine, rule: f.RuleID }));
}

const list = (dir, sub, re) =&gt; (fs.existsSync(path.join(dir, sub))
  ? fs.readdirSync(path.join(dir, sub), { recursive: true }).filter((f) =&gt; re.test(f)).sort().map((f) =&gt; &#96;&#36;{sub}/&#36;{f}&#96;)
  : []);

const scanners = {
  'workflow-lint'(dir) {
    const wf = list(dir, '.github/workflows', /&#92;.ya?ml$/);
    if (!wf.length) return [];
    const out = tool('actionlint', ['-shellcheck=', '-pyflakes=', '-format', '{{json .}}', ...wf], dir, [0, 1]);
    return JSON.parse(out).map((f) =&gt; ({ file: f.filepath, line: f.line, rule: f.kind }));
  },
  'shell-lint'(dir) {
    const sh = list(dir, 'scripts', /&#92;.sh$/);
    if (!sh.length) return [];
    const out = tool('shellcheck', ['--norc', '-f', 'json1', ...sh], dir, [0, 1]);
    return JSON.parse(out).comments.map((f) =&gt; ({ file: f.file, line: f.line, rule: &#96;SC&#36;{f.code}&#96; }));
  },
  sast(dir) { // MÔ PHỎNG
    return list(dir, 'src', /&#92;.js$/).flatMap((file) =&gt; fs.readFileSync(path.join(dir, file), 'utf8').split('&#92;n')
      .flatMap((text, i) =&gt; (/&#92;bexec(Sync)?&#92;(.*['"&#96;]&#92;s*&#92;+/.test(text) ? [{ file, line: i + 1, rule: 'exec-concat' }] : [])));
  },
};

// Vân tay: không dùng số dòng, để chèn dòng phía trên không biến nợ cũ thành lỗi mới
function scanTree(rev, names) {
  const dir = exportCommit(rev);
  const seen = new Map();
  return names.flatMap((check) =&gt; scanners[check](dir).sort((a, b) =&gt; a.file.localeCompare(b.file) || a.line - b.line)
    .map((f) =&gt; {
      const text = fs.readFileSync(path.join(dir, f.file), 'utf8').split('&#92;n')[f.line - 1].trim();
      const key = [check, f.rule, f.file, text].join('|');
      seen.set(key, (seen.get(key) ?? 0) + 1);
      const fp = crypto.createHash('sha256').update(&#96;&#36;{key}|&#36;{seen.get(key)}&#96;).digest('hex').slice(0, 12);
      return { check, ...f, fp };
    }));
}

// Bản đồ cổng đọc từ một COMMIT, không đọc cây làm việc
function loadPolicy(rev) {
  const policy = JSON.parse(fileAt(rev, 'security/gates.json'));
  const column = stage === 'pr' ? 'pr' : 'release';
  const modes = new Map();
  for (const [name, row] of Object.entries(policy.checks)) {
    if (!row[column]) continue;
    if (!['block', 'warn'].includes(row[column])) throw new Error(&#96;chế độ lạ ở &#36;{name}&#96;);
    if (name !== 'secrets' &amp;&amp; !scanners[name]) throw new Error(&#96;chưa có máy quét cho &#36;{name}&#96;);
    modes.set(name, row[column]);
  }
  if (!modes.size) throw new Error('bản đồ không có phép kiểm nào');
  return modes;
}

// CODEOWNERS rút gọn: chỉ hiểu "*" và "/thư-mục/"; dòng khớp SAU CÙNG thắng
function ownerOf(rules, file) {
  return rules.split('&#92;n').map((l) =&gt; l.trim().split(/&#92;s+/))
    .filter(([p, who]) =&gt; who &amp;&amp; (p === '*' || &#96;/&#36;{file}&#96;.startsWith(p))).at(-1)?.[1] ?? '';
}

function main() {
  if (!['pr', 'release', 'ledger'].includes(stage) || !repoArg) throw new Error('cách dùng: pr|release|ledger &lt;kho&gt;');
  if (!isDate(today)) throw new Error('--date phải dạng YYYY-MM-DD');
  repo = path.resolve(repoArg);
  work = fs.mkdtempSync(path.join(os.tmpdir(), 'cong-'));
  const head = commitOf('HEAD');
  const base = stage === 'pr' ? git('merge-base', commitOf(opt.base), head).trim() : null;
  const modes = loadPolicy(base ?? head); // PR: luật lấy từ commit GỐC
  const treeChecks = [...modes.keys()].filter((c) =&gt; c !== 'secrets');
  let found = scanTree(head, treeChecks);
  if (modes.has('secrets')) found.push(...secrets(base ? &#96;&#36;{base}..&#36;{head}&#96; : head));
  console.log('MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật');

  if (stage === 'ledger') {
    if (!isDate(opt.until)) throw new Error('ledger cần --until YYYY-MM-DD');
    if (found.some((f) =&gt; f.check === 'secrets')) throw new Error('bí mật không được ghi sổ nợ: thu hồi nó');
    const owners = fileAt(head, '.github/CODEOWNERS') ?? '';
    const debt = found.filter((f) =&gt; modes.get(f.check) === 'block')
      .map(({ fp, check, file }) =&gt; ({ fp, check, file, owner: ownerOf(owners, file), expires: opt.until }));
    fs.writeFileSync(path.join(repo, 'security/debt.json'), JSON.stringify(debt, null, 2) + '&#92;n');
    for (const d of debt) console.log(&#96;GHI SỔ &#36;{d.check} &#36;{d.file} -&gt; &#36;{d.owner}, hạn &#36;{d.expires}&#96;);
    return 0;
  }

  console.log(&#96;== cổng &#36;{stage} (ngày &#36;{today})&#96;);
  if (base) {
    const old = new Set(scanTree(base, treeChecks).map((f) =&gt; f.fp));
    const before = found.length;
    found = found.filter((f) =&gt; f.check === 'secrets' || !old.has(f.fp));
    console.log(&#96;bỏ qua &#36;{before - found.length} phát hiện đã có ở commit gốc&#96;);
  }
  const debt = new Map(stage === 'release'
    ? JSON.parse(fileAt(head, 'security/debt.json') ?? '[]').map((d) =&gt; [d.fp, d]) : []);
  let red = false;
  let warns = 0;
  for (const f of found) {
    const at = &#96;&#36;{f.check} &#36;{f.file}:&#36;{f.line} &#36;{f.rule}&#96;;
    if (modes.get(f.check) === 'warn') { warns++; if (stage === 'pr') console.log(&#96;WARN &#36;{at}&#96;); continue; }
    const d = f.check === 'secrets' ? undefined : debt.get(f.fp);
    let why = '';
    if (d &amp;&amp; !d.owner) why = ' (nợ không có người nhận)';
    else if (d &amp;&amp; !(isDate(d.expires) &amp;&amp; d.expires &gt;= today)) why = &#96; (nợ quá hạn &#36;{d.expires})&#96;;
    else if (d) { console.log(&#96;DEBT &#36;{at} -&gt; &#36;{d.owner}, hạn &#36;{d.expires}&#96;); continue; }
    red = true;
    console.log(&#96;BLOCK &#36;{at}&#36;{why}&#96;);
  }
  if (stage === 'release' &amp;&amp; warns) console.log(&#96;WARN &#36;{warns} phát hiện chỉ báo (không liệt kê)&#96;);
  console.log(red ? 'GATE: RED' : 'GATE: GREEN');
  return red ? 1 : 0;
}

try {
  process.exitCode = main();
} catch (e) {
  console.log(&#96;ERROR &#36;{e.message.split('&#92;n')[0]}&#96;);
  process.exitCode = 2; // không kiểm được thì KHÔNG mở cổng
} finally {
  if (work) fs.rmSync(work, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 03-cham.mjs loi-giai</code></pre>
<div class="out">chấm cổng trong loi-giai/
PASS K00 bản đồ: đủ 5 trạm có ngân sách, chỗ nào block cũng có lý do
PASS K01 PR sạch trên kho đầy nợ cũ -&gt; xanh
PASS K02 chèn dòng phía trên lỗi cũ -&gt; vẫn xanh
PASS K03 bí mật thêm rồi xoá trong cùng PR -&gt; chặn
PASS K04 lệnh shell ghép chuỗi mới -&gt; chặn đúng một chỗ
PASS K05 workflow mới tiêm lệnh được -&gt; chặn
PASS K06 script mới chỉ có lỗi loại "chỉ báo" -&gt; xanh, có dòng WARN
PASS K07 nhánh gốc không tồn tại -&gt; exit 2
PASS K08 gitleaks hỏng -&gt; exit 2
PASS K09 PR tự sửa bản đồ thành warn -&gt; vẫn chặn
PASS K10 PR tự tắt gitleaks bằng 3 cách -&gt; vẫn chặn
PASS K11 phát hành: nợ cũ đã vào sổ, còn hạn -&gt; xanh
PASS K12 phát hành: sổ nợ quá hạn -&gt; chặn
PASS K13 phát hành: một món nợ không có người nhận -&gt; chặn
PASS K14 phát hành: lỗi mới không có trong sổ -&gt; chặn
PASS K15 bí mật chỉ được thêm trong commit gộp (merge) -&gt; chặn
PASS K16 bí mật trong tệp có byte NUL (Git coi là nhị phân) -&gt; chặn
  1/1 bản đồ cổng
  2/2 bắt đúng lỗi mới
  1/1 không đổ nợ cũ
  1/1 hỏng thì đóng
  1/1 PR không lách được bằng các cách đã thử
  2/2 sổ nợ lúc phát hành
tình huống đạt: 17/17 · điểm phần máy chấm: 8/8</div>
<p>Giờ chạy trên kho tập: xét PR, ghi sổ nợ ở <code>main</code>, rồi phát hành trước và sau ngày hết hạn.</p>
<p>Lưu thành <code>06-loi-giai-tren-kho.mjs</code>:</p>
<pre><code class="language-javascript">// Chạy cổng tham khảo trên kho tập: PR, ghi sổ nợ ở main, rồi cổng phát hành.
import { execFileSync, spawnSync } from 'node:child_process';

const repo = 'tmp/dso15-labflow';
const run = (title, ...args) =&gt; {
  const r = spawnSync('node', ['loi-giai/cong.mjs', ...args], { encoding: 'utf8' });
  console.log(&#96;&#92;n### &#36;{title}&#92;n&#36;{r.stdout.trim()}&#92;nexit &#36;{r.status}&#96;);
};
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a]);

execFileSync('node', ['01-dung-kho.mjs', repo, 'loi-giai']);
run('PR feat/booking', 'pr', repo, '--date', '2026-12-08');
git('switch', '-q', 'main');
run('ghi sổ nợ ở main', 'ledger', repo, '--date', '2026-12-08', '--until', '2027-01-31');
git('add', 'security/debt.json');
git('commit', '-qm', 'so no');
run('phát hành hôm nay', 'release', repo, '--date', '2026-12-08');
run('phát hành sau hạn', 'release', repo, '--date', '2027-02-01');</code></pre>
<pre><code class="language-bash">node 06-loi-giai-tren-kho.mjs</code></pre>
<div class="out">
### PR feat/booking
MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật
== cổng pr (ngày 2026-12-08)
bỏ qua 14 phát hiện đã có ở commit gốc
BLOCK workflow-lint .github/workflows/greet.yml:9 expression
BLOCK sast src/booking.js:2 exec-concat
BLOCK secrets src/config.js:1 github-pat
GATE: RED
exit 1

### ghi sổ nợ ở main
MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật
GHI SỔ workflow-lint .github/workflows/old.yml -&gt; @labflow-demo/devops, hạn 2027-01-31
GHI SỔ sast src/report.js -&gt; @labflow-demo/backend, hạn 2027-01-31
exit 0

### phát hành hôm nay
MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật
== cổng release (ngày 2026-12-08)
DEBT workflow-lint .github/workflows/old.yml:9 expression -&gt; @labflow-demo/devops, hạn 2027-01-31
DEBT sast src/report.js:2 exec-concat -&gt; @labflow-demo/backend, hạn 2027-01-31
WARN 12 phát hiện chỉ báo (không liệt kê)
GATE: GREEN
exit 0

### phát hành sau hạn
MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật
== cổng release (ngày 2027-02-01)
BLOCK workflow-lint .github/workflows/old.yml:9 expression (nợ quá hạn 2027-01-31)
BLOCK sast src/report.js:2 exec-concat (nợ quá hạn 2027-01-31)
WARN 12 phát hiện chỉ báo (không liệt kê)
GATE: RED
exit 1</div>
<p>Đọc khối đầu: 14 phát hiện cũ được để riêng, còn đúng ba dòng mới, mỗi vấn đề của nhánh một dòng. Ở khối cuối mã không đổi gì; chỉ ngày đổi, và bản phát hành bị chặn. Ngoại lệ có ngày kết thúc nghĩa là vậy.</p>
<p>Trong <code>secrets()</code> có hai tuỳ chọn dễ bỏ sót. <code>--diff-merges=first-parent</code> và <code>--text</code> buộc Git in những diff vốn bị giấu (ca <code>K15</code>, <code>K16</code>). Cái giá của tuỳ chọn đầu: nếu bạn gộp <code>main</code> vào nhánh mình, mọi thứ từ <code>main</code> sang đều nằm trong diff của commit gộp đó, nên khoá đã nằm sẵn trong <code>main</code> cũng bị báo trên PR của bạn. Đã thử trên máy soạn. Ta chấp nhận đỏ thêm: đằng nào khoá đó cũng phải thu hồi.</p>
<h4>Phát hành, khi khoá đã nằm trong lịch sử</h4>
<p><code>release</code> quét toàn bộ lịch sử tới HEAD, bỏ qua <code>gitleaks:allow</code> và tệp ignore của kho, còn <code>ledger</code> từ chối bí mật. Vậy nên một khi khoá đã vào <code>main</code>, <strong>mọi lần phát hành sau đều đỏ, kể cả khi khoá đã bị thu hồi</strong>, và <code>ledger</code> thoát 2 nên còn không ghi được các món nợ khác (phần 3 của lượt chạy ở mục “Lời giải này vẫn chưa bắt được gì”). Máy quét không thể biết một chuỗi đã hết mở được cửa nào. Lời giải này chưa xử việc đó. Cả hai lối ra đều phải <strong>thu hồi trước</strong>:</p>
<table><thead><tr><th>Lối ra</th><th>Làm thế nào</th><th>Cái giá</th></tr></thead><tbody><tr><td>Danh sách “đã thu hồi”</td><td>Đúng từng fingerprint của gitleaks, nằm trong cấu hình tin cậy ngoài PR, mỗi dòng có người duyệt và bằng chứng thu hồi</td><td>Thêm một danh sách phải giữ và soát</td></tr>
<tr><td>Viết lại lịch sử</td><td>Sau khi thu hồi, gỡ khoá khỏi mọi commit rồi force-push (<a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>)</td><td>Mã commit đổi; cả đội phải đồng bộ lại; bản sao cũ vẫn còn</td></tr></tbody></table>
<p><strong>Fingerprint</strong> của gitleaks có dạng <code>commit:tệp:luật:dòng</code> (trường <code>Fingerprint</code> trong báo cáo JSON; không phải vân tay 12 ký tự cổng này dùng cho sổ nợ). Một dòng của danh sách có thể trông như sau, giá trị là chỗ giữ:</p>
<pre><code class="language-json">[
  {
    "fingerprint": "&lt;commit-sha&gt;:src/config.js:github-pat:1",
    "revoked_on": "&lt;YYYY-MM-DD&gt;",
    "evidence": "&lt;ticket or provider audit-log link&gt;",
    "approved_by": "&lt;name of the security owner&gt;"
  }
]</code></pre>
<pre><code class="language-bash">gitleaks git --log-opts="--diff-merges=first-parent --text HEAD" --redact -f json -r - .</code></pre>
<p>Lệnh trên liệt kê phát hiện kèm fingerprint. Hãy chờ đợi <em>nhiều dòng cho một khoá</em>: trên máy soạn, khoá commit ở nhánh rồi gộp bằng commit gộp hiện hai lần, một cho commit gốc của nó và một cho commit gộp. Mỗi dòng cần được duyệt riêng. Cổng nên so cả chuỗi, vẫn in phát hiện đó ra dưới nhãn đã thu hồi, và đọc danh sách từ nơi PR không sửa được — không bao giờ đọc từ chính commit đang bị xét.</p>
<h4>Sổ nợ chỉ được ghi một lần</h4>
<div class="callout danger"><p><code>ledger</code> không “cập nhật” sổ: nó <strong>ghi đè bằng mọi lỗi loại chặn đang có lúc đó</strong>. Chạy lại thì lỗi vừa mới viết cũng thành “nợ”, và mọi món cũ được đặt hạn mới. Một lệnh biến bản phát hành đỏ thành xanh. Quy tắc: chỉ chạy <code>ledger</code> một lần, lúc lập đường nền. Sau đó sửa sổ bằng tay qua PR, và mọi thay đổi (dòng mới, ngày mới, người nhận mới) phải được người sở hữu <code>/security/</code> duyệt. Mã tham khảo không ép được điều này; phải nhờ CODEOWNERS cộng luật bắt buộc duyệt trên máy chủ.</p></div>
<h4>Cách chạy các script còn lại</h4>
<p>Lưu mỗi script đúng tên, ngay trong <code>dso15/</code>, và chạy từ đó. Các tệp lời giải phải đã nằm trong <code>loi-giai/</code>.</p>
<table><thead><tr><th>Tệp</th><th>Cần có trước</th><th>Lệnh</th></tr></thead><tbody><tr><td>04-dot-bien.mjs</td><td>01, 03 và loi-giai/</td><td><code>node 04-dot-bien.mjs</code></td></tr>
<tr><td>05-thu-hook.mjs</td><td>kho tập tmp/dso15-labflow, loi-giai/pre-commit</td><td><code>node 05-thu-hook.mjs</code></td></tr>
<tr><td>07-kiem-tep.mjs</td><td>npm install js-yaml@4.2.0</td><td><code>node 07-kiem-tep.mjs</code></td></tr>
<tr><td>08-gioi-han.mjs</td><td>01 và loi-giai/</td><td><code>node 08-gioi-han.mjs</code></td></tr></tbody></table>
<h4>Mồi thử cho chính lời giải</h4>
<p><code>04-dot-bien.mjs</code> tháo từng biện pháp rồi chạy lại máy chấm (gọi là <em>mutation testing</em>: cố ý làm hỏng mã để xem bài kiểm có nhận ra không). Mỗi lần tháo nó dựng lại toàn bộ kho thử, nên có thể mất vài phút.</p>
<p>Lưu thành <code>04-dot-bien.mjs</code> rồi chạy:</p>
<pre><code class="language-bash">node 04-dot-bien.mjs</code></pre>
<pre><code class="language-javascript">// Canary cho chính lời giải: tháo TỪNG biện pháp, xem máy chấm có bắt được không.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const original = fs.readFileSync('loi-giai/cong.mjs', 'utf8');
const mutants = [
  ['bỏ --ignore-gitleaks-allow', "'--ignore-gitleaks-allow', ", ''],
  ['bỏ --config của mình', "'--config', config, ", ''],
  ['quét thẳng kho thay vì bản sao trần', "'--report-path', '-', bare]", "'--report-path', '-', repo]"],
  ['bỏ --diff-merges=first-parent', '--diff-merges=first-parent ', ''],
  ['bỏ --text', '--text ', ''],
  ['bản đồ đọc từ HEAD', 'loadPolicy(base ?? head)', 'loadPolicy(head)'],
  ['coi mã thoát 1 là sạch', '], work, [0, 7]);', '], work, [0, 1, 7]);'],
  ['không hỏi người nhận nợ', 'if (d &amp;&amp; !d.owner)', 'if (false)'],
];
fs.mkdirSync('tmp/dot-bien', { recursive: true });
fs.copyFileSync('loi-giai/gates.json', 'tmp/dot-bien/gates.json');
for (const [name, from, to] of mutants) {
  if (!original.includes(from)) throw new Error(&#96;không tìm thấy đoạn để tháo: &#36;{name}&#96;);
  const code = original.replace(from, to);
  fs.writeFileSync('tmp/dot-bien/cong.mjs', code);
  const out = spawnSync('node', ['03-cham.mjs', 'tmp/dot-bien'], { encoding: 'utf8' }).stdout;
  const failed = out.split('&#92;n').filter((l) =&gt; l.startsWith('FAIL')).map((l) =&gt; l.split(' ')[1]);
  console.log(&#96;&#36;{name.padEnd(44)} -&gt; &#36;{failed.join(' ') || 'KHÔNG ca nào đỏ'}&#96;);
}</code></pre>
<div class="out">bỏ --ignore-gitleaks-allow                   -&gt; K10
bỏ --config của mình                         -&gt; KHÔNG ca nào đỏ
quét thẳng kho thay vì bản sao trần          -&gt; K10
bỏ --diff-merges=first-parent                -&gt; K15
bỏ --text                                    -&gt; K16
bản đồ đọc từ HEAD                           -&gt; K09
coi mã thoát 1 là sạch                       -&gt; K08
không hỏi người nhận nợ                      -&gt; K13</div>
<p>Bảy trong tám lần tháo bị bắt. Tháo <code>--config</code> thì không ca nào đỏ: bản sao trần không có <code>.gitleaks.toml</code> mở ra, nên trong các ca này lớp kia đã che. Ta vẫn giữ nó để biến môi trường <code>GITLEAKS_CONFIG</code> không thay được luật của mình (theo thứ tự ưu tiên in trong <code>gitleaks git --help</code>; máy chấm không thử ca này). Một mồi “sống sót” luôn có nghĩa là một trong hai: có lớp dự phòng, hoặc thiếu bài kiểm.</p>
<h4>Hook pre-commit</h4>
<p>Lưu hook thành <code>loi-giai/pre-commit</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chép vào .git/hooks/pre-commit rồi chmod +x. Chỉ giữ phép kiểm nhanh nhất.
set -euo pipefail
exec gitleaks git --pre-commit --staged --redact --no-banner .</code></pre>
<p>Lưu script thử hook thành <code>05-thu-hook.mjs</code>. Nó cần kho tập do <code>01</code> (hoặc <code>06</code>) dựng, và tự chép hook vào đó. Chạy:</p>
<pre><code class="language-bash">node 05-thu-hook.mjs</code></pre>
<pre><code class="language-javascript">// Cài hook tham khảo vào kho tập, thử commit một token GIẢ rồi một tệp sạch.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const repo = 'tmp/dso15-labflow';
fs.copyFileSync('loi-giai/pre-commit', &#96;&#36;{repo}/.git/hooks/pre-commit&#96;);
fs.chmodSync(&#96;&#36;{repo}/.git/hooks/pre-commit&#96;, 0o755);
const git = (...a) =&gt; spawnSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=.git/hooks', ...a], { encoding: 'utf8' });
const tryCommit = (label, text, ...extra) =&gt; {
  fs.writeFileSync(&#96;&#36;{repo}/src/try.js&#96;, text);
  git('add', 'src/try.js');
  const r = git('commit', '-qm', label, ...extra);
  console.log(&#96;&#36;{label.padEnd(34)} git commit thoát &#36;{r.status}&#96;);
};
const abc = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const fake = 'gh' + 'p_' + Array.from({ length: 36 }, () =&gt; abc[crypto.randomInt(abc.length)]).join('');

tryCommit('token giả', &#96;export const t = '&#36;{fake}';&#92;n&#96;);
tryCommit('tệp sạch', 'export const t = process.env.T;&#92;n');
tryCommit('token giả + --no-verify', &#96;export const t = '&#36;{fake}';&#92;n&#96;, '--no-verify');</code></pre>
<div class="out">token giả                          git commit thoát 1
tệp sạch                           git commit thoát 0
token giả + --no-verify            git commit thoát 0</div>
<p>Dòng thứ ba là lý do cổng PR phải quét bí mật lần nữa: <code>--no-verify</code> đi thẳng qua hook. Cấu hình hook học ở bài <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">2.2</a>.</p>
<p>Hook cũng yếu hơn cổng PR: trên máy soạn, nó cho commit một token giả nằm trong tệp có byte NUL (thoát 0). Lệnh này không có tuỳ chọn <code>--text</code> như cổng.</p>
<h4>Workflow, mẫu PR và ghi chú đầu mối</h4>
<p><code>loi-giai/security-gate.yml</code> đặt vào <code>.github/workflows/</code>; cổng và bản đồ đặt vào <code>security/</code>. PR đầu tiên mang <code>security/cong.mjs</code> vào sẽ đỏ vì commit gốc chưa có cổng: PR đó để người duyệt.</p>
<p>Lưu thành <code>loi-giai/security-gate.yml</code>:</p>
<pre><code class="language-yaml">name: security-gate
on:
  pull_request:
permissions:
  contents: read
jobs:
  gate:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - name: Install gitleaks and actionlint, checksums pinned in this file
        run: |
          mkdir -p "$RUNNER_TEMP/bin" &amp;&amp; cd "$RUNNER_TEMP"
          curl -sSfLO https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz
          echo "551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb  gitleaks_8.30.1_linux_x64.tar.gz" | sha256sum -c -
          tar -xzf gitleaks_8.30.1_linux_x64.tar.gz -C bin gitleaks
          curl -sSfLO https://github.com/rhysd/actionlint/releases/download/v1.7.12/actionlint_1.7.12_linux_amd64.tar.gz
          echo "8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8  actionlint_1.7.12_linux_amd64.tar.gz" | sha256sum -c -
          tar -xzf actionlint_1.7.12_linux_amd64.tar.gz -C bin actionlint
          echo "$RUNNER_TEMP/bin" &gt;&gt; "$GITHUB_PATH"
      - run: shellcheck --version
      # Chạy bản cổng của commit GỐC, không phải bản PR mang tới
      - name: Gate only what this pull request adds
        env:
          BASE_SHA: &#36;{{ github.event.pull_request.base.sha }}
        run: |
          git rev-parse --verify --quiet "&#36;{BASE_SHA}^{commit}"
          git show "&#36;{BASE_SHA}:security/cong.mjs" &gt; "$RUNNER_TEMP/cong.mjs"
          node "$RUNNER_TEMP/cong.mjs" pr . --base "$BASE_SHA"</code></pre>
<p>Kiểm các tệp bằng công cụ thật. Lưu khối dưới thành <code>07-kiem-tep.mjs</code>, cài gói duy nhất nó cần ngay trong <code>dso15/</code>, rồi chạy:</p>
<pre><code class="language-bash">npm install js-yaml@4.2.0
node 07-kiem-tep.mjs</code></pre>
<pre><code class="language-javascript">// Kiểm các tệp cấu hình của lời giải bằng công cụ thật (cần: npm install js-yaml@4.2.0)
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const doc = yaml.load(fs.readFileSync('loi-giai/security-gate.yml', 'utf8'));
console.log('js-yaml: khoá cấp cao =', Object.keys(doc).join(', '));
for (const [cmd, args] of [['actionlint', ['-no-color', 'loi-giai/security-gate.yml']],
  ['shellcheck', ['loi-giai/pre-commit']]]) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  console.log(&#96;&#36;{cmd} thoát &#36;{r.status}&#36;{r.stdout.trim() ? &#96;&#92;n&#36;{r.stdout.trim()}&#96; : ' (không phát hiện gì)'}&#96;);
}
JSON.parse(fs.readFileSync('loi-giai/gates.json', 'utf8'));
console.log('gates.json: JSON đọc được');</code></pre>
<div class="out">js-yaml: khoá cấp cao = name, on, permissions, jobs
actionlint thoát 0 (không phát hiện gì)
shellcheck thoát 0 (không phát hiện gì)
gates.json: JSON đọc được</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có runner GitHub) — trên kho của bạn, cần thấy:</strong> job <code>gate</code> tải hai gói, dòng đối chiếu checksum báo OK, rồi in các dòng <code>BLOCK</code> như trên với PR mang mồi. <strong>Đạt khi:</strong> PR cài mồi đỏ, PR vô hại xanh, và <code>gate</code> được đặt làm check bắt buộc trong luật nhánh. Thứ đã chạy ở đây: các lệnh của bước cuối, bằng bash, trên kho cục bộ:</p></div>
<div class="out">…
MÔ PHỎNG một phần (sast chỉ là một regex) — gitleaks, actionlint, shellcheck là thật
== cổng pr (ngày 2026-12-08)
bỏ qua 14 phát hiện đã có ở commit gốc
BLOCK workflow-lint .github/workflows/greet.yml:9 expression
BLOCK sast src/booking.js:2 exec-concat
BLOCK secrets src/config.js:1 github-pat
GATE: RED
exit 1</div>
<p><code>loi-giai/pull_request_template.md</code> (đặt vào <code>.github/</code>). Mẫu chỉ đặt câu hỏi; cái cổng đọc câu trả lời đã dựng ở bài <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">1.4</a>.</p>
<pre><code class="language-text">## Thay đổi này làm gì

## Soát bảo mật (mục nào không áp dụng: ghi "n/a - lý do")
- [ ] authz: ai được gọi, test nào chứng minh người khác bị từ chối?
- [ ] input: dữ liệu từ ngoài đi tới SQL, shell, HTML hay đường dẫn tệp nào?
- [ ] secret: có khoá nào vào mã, log, thông báo lỗi không?
- [ ] deps: gói mới tên gì, ai duy trì, vì sao cần?

Đầu mối bảo mật của đội: xem docs/security-champion.md</code></pre>
<p><code>loi-giai/security-champion.md</code> (đặt vào <code>docs/</code>):</p>
<pre><code class="language-text"># Đầu mối bảo mật (điền tên thật của đội bạn)

- Chính: (tên) · Dự phòng: (tên) · đổi vai mỗi (bao lâu)
- Việc của đầu mối: giúp phân loại cảnh báo, duyệt ngoại lệ, xem lại sổ nợ
- KHÔNG phải: người duy nhất lo bảo mật, hay người chịu lỗi thay đội
- Nhịp: (ngày nào) đọc security/debt.json, chọn món gần hạn nhất
- Bí mật lộ: thu hồi trước, báo (ai), rồi mới dọn lịch sử</code></pre>
<p>Thêm vào CODEOWNERS một dòng kiểu <code>/security/ @your-org/leads</code> (chỗ giữ: thay bằng đội thật), và bật bắt buộc người sở hữu duyệt.</p>
<h4>Lời giải này vẫn chưa bắt được gì</h4>
<ul><li>Mô phỏng SAST chỉ nhìn từng dòng. Lệnh ghép sẵn trong biến thì lọt.</li>
<li>Ba máy quét tệp chỉ đọc <code>src/</code>, <code>scripts/</code> và <code>.github/workflows/</code>.</li>
<li><strong>Quét bí mật vẫn lách được.</strong> Nó không bó theo danh sách thư mục của ta, nhưng không đọc hết mọi thứ. <code>--text</code> chỉ cho thấy byte thô, không giải nén hay chuyển mã, nên tệp nén (đã thử gzip), định dạng nhị phân khác và văn bản UTF-16 đều giấu được khoá. Luật mặc định của gitleaks còn bỏ qua một số đường dẫn (đã thử <code>package-lock.json</code>, <code>node_modules/</code>, <code>.svg</code>), và thông điệp commit không được quét. Người viết PR cố tình giấu khoá thì vẫn giấu được.</li>
<li>Khoá đã vào lịch sử làm <code>release</code> đỏ mãi dù đã thu hồi: chưa có danh sách “đã thu hồi”.</li>
<li>Chạy lại <code>ledger</code> là ghi cả lỗi mới thành nợ và đặt lại mọi hạn.</li>
<li>Chú thích <code># shellcheck disable</code> vẫn có tác dụng; shell-lint chỉ báo nên hiện chưa hại nhiều.</li>
<li>Đổi tên tệp làm nợ cũ trông như mới. Sửa chính dòng đang lỗi cũng vậy.</li>
<li>PR sửa tệp workflow hay gia hạn trong <code>debt.json</code> thì phải có người duyệt mới chặn được.</li>
<li>Chưa kiểm phụ thuộc, ảnh container, IaC (hạ tầng viết thành mã) hay app đang chạy: chương 4 tới 6.</li></ul>
<p>Đừng tin suông danh sách này: <code>08-gioi-han.mjs</code> tái hiện các ca giấu khoá, lần chạy <code>ledger</code> thứ hai và bản phát hành bị kẹt. Mỗi <code>GATE: GREEN</code> ở phần 1 là một lần lọt.</p>
<p>Lưu thành <code>08-gioi-han.mjs</code> rồi chạy:</p>
<pre><code class="language-bash">node 08-gioi-han.mjs</code></pre>
<pre><code class="language-javascript">// Tái hiện những gì lời giải VẪN chưa xử được. Mọi token đều giả, ghép lúc chạy.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const repo = 'tmp/dso15-gioi-han';
const abc = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const line = () =&gt; &#96;token = 'gh&#36;{'p_'}&#36;{Array.from({ length: 36 }, () =&gt; abc[crypto.randomInt(abc.length)]).join('')}'&#92;n&#96;;
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { stdio: 'pipe' });
const put = (file, data) =&gt; {
  fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
  fs.writeFileSync(path.join(repo, file), data);
};
const commit = (msg) =&gt; { git('add', '-A'); git('commit', '-qm', msg); };
const gate = (...a) =&gt; spawnSync('node', ['loi-giai/cong.mjs', a[0], repo, ...a.slice(1)], { encoding: 'utf8' });
const fresh = () =&gt; execFileSync('node', ['01-dung-kho.mjs', repo, 'loi-giai']);
const show = (title, r) =&gt; console.log(&#96;&#36;{title}&#92;n&#36;{r.stdout.split('&#92;n')
  .filter((l) =&gt; /^(BLOCK|DEBT|GHI|GATE|ERROR)/.test(l)).join('&#92;n')}&#92;nexit &#36;{r.status}&#96;);

console.log('### 1. token giả giấu ở chỗ máy quét không đọc -&gt; cổng PR nói gì');
const hidden = [
  ['tệp nén gzip', 'src/dump.gz', () =&gt; zlib.gzipSync(line())],
  ['văn bản UTF-16', 'src/notes.txt', () =&gt; Buffer.from(line(), 'utf16le')],
  ['tệp tên package-lock.json', 'package-lock.json', line],
  ['thư mục node_modules/', 'node_modules/x/index.js', line],
  ['tệp đuôi .svg', 'src/logo.svg', line],
  ['chỉ nằm trong thông điệp commit', 'src/empty.txt', () =&gt; 'x&#92;n', line],
];
for (const [name, file, data, message] of hidden) {
  fresh();
  git('switch', '-q', 'main');
  git('switch', '-q', '-c', 'pr');
  put(file, data());
  commit(message ? message() : 'them tep');
  console.log(&#96;&#36;{name.padEnd(34)} &#36;{gate('pr').stdout.trim().split('&#92;n').at(-1)}&#96;);
}

console.log('&#92;n### 2. chạy lại ledger');
fresh();
git('switch', '-q', 'main');
gate('ledger', '--until', '2027-01-31');
commit('so no');
put('src/new.js', "import { exec } from 'node:child_process';&#92;nexport const n = (x) =&gt; exec('rm ' + x);&#92;n");
commit('loi moi');
show('-- trước: release ngày 2027-02-01', gate('release', '--date', '2027-02-01'));
show('-- ledger lần hai', gate('ledger', '--until', '2027-06-30'));
commit('so no lan hai');
show('-- sau: release ngày 2027-02-01', gate('release', '--date', '2027-02-01'));

console.log('&#92;n### 3. khoá đã vào lịch sử main (giả sử đã thu hồi)');
git('merge', '-q', '--no-ff', '-m', 'gop feat/booking', 'feat/booking');
const rel = gate('release', '--date', '2026-12-08');
console.log(rel.stdout.split('&#92;n').filter((l) =&gt; /secrets|^GATE/.test(l)).join('&#92;n') + &#96;&#92;nexit &#36;{rel.status}&#96;);
show('-- ledger', gate('ledger', '--until', '2027-01-31'));</code></pre>
<div class="out">### 1. token giả giấu ở chỗ máy quét không đọc -&gt; cổng PR nói gì
tệp nén gzip                       GATE: GREEN
văn bản UTF-16                     GATE: GREEN
tệp tên package-lock.json          GATE: GREEN
thư mục node_modules/              GATE: GREEN
tệp đuôi .svg                      GATE: GREEN
chỉ nằm trong thông điệp commit    GATE: GREEN

### 2. chạy lại ledger
-- trước: release ngày 2027-02-01
BLOCK workflow-lint .github/workflows/old.yml:9 expression (nợ quá hạn 2027-01-31)
BLOCK sast src/new.js:2 exec-concat
BLOCK sast src/report.js:2 exec-concat (nợ quá hạn 2027-01-31)
GATE: RED
exit 1
-- ledger lần hai
GHI SỔ workflow-lint .github/workflows/old.yml -&gt; @labflow-demo/devops, hạn 2027-06-30
GHI SỔ sast src/new.js -&gt; @labflow-demo/backend, hạn 2027-06-30
GHI SỔ sast src/report.js -&gt; @labflow-demo/backend, hạn 2027-06-30
exit 0
-- sau: release ngày 2027-02-01
DEBT workflow-lint .github/workflows/old.yml:9 expression -&gt; @labflow-demo/devops, hạn 2027-06-30
DEBT sast src/new.js:2 exec-concat -&gt; @labflow-demo/backend, hạn 2027-06-30
DEBT sast src/report.js:2 exec-concat -&gt; @labflow-demo/backend, hạn 2027-06-30
GATE: GREEN
exit 0

### 3. khoá đã vào lịch sử main (giả sử đã thu hồi)
BLOCK secrets src/config.js:1 github-pat
GATE: RED
exit 1
-- ledger
ERROR bí mật không được ghi sổ nợ: thu hồi nó
exit 2</div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p>Tối nay ít giờ? Làm phần khởi động này, rồi quay lại làm cả lab.</p><ol><li>Tạo <code>dso15/</code>, thêm các tệp tới <code>03-cham.mjs</code>, chạy <code>01</code> rồi <code>02</code>.</li>
<li>Chạy <code>node khoi-dau/cong.mjs pr tmp/dso15-labflow</code>. Mỗi dòng <code>BLOCK</code> ghi “của nhánh” hay “cũ”.</li>
<li>Chạy <code>git -C tmp/dso15-labflow log -p -- src/config.js</code> và tìm chỗ khoá vẫn còn. Đừng chép nó đi đâu.</li>
<li>Viết lại <code>khoi-dau/gates.json</code> đủ năm trạm, ngân sách và lý do (bằng lời của bạn); giữ bốn phép kiểm, trong đó <code>secrets</code>, <code>workflow-lint</code>, <code>sast</code> vẫn <code>block</code> ở <code>pr</code> và <code>release</code>. Chạy <code>node 03-cham.mjs khoi-dau</code>.</li></ol><p><strong>Đạt khi:</strong> máy chấm in hai dòng dưới đây, và bạn giải thích được vì sao bản đồ hoàn hảo một mình chỉ được một điểm.</p></div>
<div class="out">…
PASS K00 bản đồ: đủ 5 trạm có ngân sách, chỗ nào block cũng có lý do
…
tình huống đạt: 1/17 · điểm phần máy chấm: 1/8</div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Merge gate (cổng gộp mã)</span><span class="v">Quyết thay đổi này có được gộp vào nhánh chung không</span></div>
<div class="kv"><span class="k">Release gate (cổng phát hành)</span><span class="v">Quyết thứ sắp giao có chấp nhận được không</span></div>
<div class="kv"><span class="k">Merge-base (commit chung)</span><span class="v">Commit chung cuối cùng của nhánh và nhánh đích</span></div>
<div class="kv"><span class="k">Fingerprint (vân tay phát hiện)</span><span class="v">Mã nhận dạng ổn định của một phát hiện, không phụ thuộc số dòng</span></div>
<div class="kv"><span class="k">Debt ledger (sổ nợ)</span><span class="v">Lỗi cũ tạm chấp nhận, có người nhận và hạn</span></div>
<div class="kv"><span class="k">Fail closed (hỏng thì đóng)</span><span class="v">Không kiểm được thì cổng không mở</span></div>
<div class="kv"><span class="k">Canary (mồi thử)</span><span class="v">Lỗi cài sẵn để chứng minh chuông còn kêu</span></div>
<div class="kv"><span class="k">Bare clone (bản sao trần)</span><span class="v">Dữ liệu Git không kèm tệp mở ra</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Cổng merge xét thay đổi; cổng phát hành xét thứ sắp giao; sổ nợ, ghi một lần lúc lập đường nền, nối hai cái lại.</li>
<li>Chặn thứ mới, đáng tin, nghiêm trọng; nợ cũ phải còn nhìn thấy, có tên và ngày.</li>
<li>Tìm bí mật trong diff của mọi commit, kể cả commit gộp và tệp “nhị phân”, và biết máy quét vẫn không đọc được gì; bí mật không bao giờ vào sổ nợ.</li>
<li>Thay đổi không được tự mang luật của mình tới: đọc luật từ commit gốc và giữ người duyệt cho các tệp đó.</li>
<li>Công cụ không chạy được không phải là kết quả sạch.</li>
<li>Tự tấn công cổng của mình bằng mồi, rồi viết ra thứ vẫn lọt.</li></ul>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Chế độ quét, cấu hình, cách bỏ qua và mã thoát — đọc để biết mọi đường làm một phát hiện im tiếng.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">GitHub — Secure use of Actions</span><span class="lc-sub">Ghim action, quyền tối thiểu và đầu vào không tin cậy trong workflow.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Bộ soát workflow bắt được gì, kể cả đầu vào không tin cậy trong script.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Tra từng mã SC và cách sửa.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">Một cách nhìn khác về phép kiểm nào đứng đâu trong đường ống.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF)</span><span class="lc-sub">Các việc mà bằng chứng từ cổng của bạn có thể trỏ tới.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — Chapter 1 quiz|||1.6 — Kiểm tra Chương 1",
      slug: "dso-1-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống tổng hợp chương 1: yêu cầu bảo mật theo cặp, bằng chứng rỗng, cổng xanh mà mù, ngân sách thời gian, lọc lỗi mới, sổ nợ, checklist PR và biên bản không đổ lỗi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.6 · Quiz</span>
<h2>A gate is only as good as what it looked at, and who acts on what it says</h2>
<p class="lead">Eight situations from lessons 1.1 to 1.4, two for each, in that order. Most ask what you would do next. You have 12 minutes; aim for 7 out of 8, then reread the lesson named in the explanation of every miss. During an internship, the same questions arrive as real tickets.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can turn a security requirement (who may do what) into checks for both the refused case and the allowed case.</li>
<li>I can tell a file that merely exists from evidence (something another person can use to check a claim).</li>
<li>I can say what to block and what only to report at each stage, and keep the waiting time within a budget.</li>
<li>I can show that a green scan really scanned something.</li>
<li>I can block only new findings, and keep old debt in a ledger (a dated list) that may only get shorter.</li>
<li>I can review the security part of a pull request (a request to merge a branch) and write a blameless postmortem (an incident write-up that blames no one).</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1.1 · Frameworks</span><span class="lz-t">What must be true</span><span class="lz-d">SDL, SSDF, SAMM: one check per stage, with evidence.</span></div>
<div class="lz-step"><span class="lz-k">1.2 · Gate map</span><span class="lz-t">Where it runs</span><span class="lz-d">Fast on the left, deep on the right; block or warn.</span></div>
<div class="lz-step"><span class="lz-k">1.3 · Findings</span><span class="lz-t">What stops a change</span><span class="lz-d">New findings block; old debt has an owner and a date.</span></div>
<div class="lz-step"><span class="lz-k">1.4 · People</span><span class="lz-t">Who keeps it alive</span><span class="lz-d">A champion, a short checklist, no blame.</span></div></div>
<table><thead><tr><th>Questions</th><th>If you miss them, reread</th></tr></thead><tbody>
<tr><td>1–2</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-1-sdlc">1.1 — SDL, SSDF and OWASP SAMM</a></td></tr>
<tr><td>3–4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">1.2 — Mapping tools to stages</a></td></tr>
<tr><td>5–6</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3 — Noise, triage and developer trust</a></td></tr>
<tr><td>7–8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">1.4 — Security champions and team habits</a></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — picking the answer that turns the pipeline green fastest.</strong> Under release pressure, "lower it to a warning", "regenerate the list" and "the check passed" all feel like solutions. Before choosing, ask two things: does the problem still exist after this move, and will anyone ever be reminded of it?</p></div>
<div class="note-ct"><p>Take one question back to your own project. cuongthai.com runs on one VPS (a rented virtual server) with a manual deploy script, and its described CI (the server that checks each change) runs lint and type checks only. A secret scan on new commits is a small first gate. Approval chains for exceptions can wait until a second person pushes code.</p></div>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 — SSDF</span><span class="lc-sub">Look up the task codes behind questions 1 and 2.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Scan modes and baselines: the background of questions 3 and 6.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.6 · Kiểm tra</span>
<h2>Cổng chỉ đáng tin bằng đúng thứ nó đã nhìn, và người chịu làm theo lời nó</h2>
<p class="lead">Tám tình huống lấy từ bài 1.1 tới 1.4, mỗi bài hai câu, đúng thứ tự đó. Phần lớn hỏi bạn sẽ làm gì tiếp theo. Bạn có 12 phút; nhắm 7/8, rồi đọc lại bài được ghi trong lời giải thích của mỗi câu sai. Lúc thực tập, những câu này sẽ tới dưới dạng phiếu việc thật.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi biến được một yêu cầu bảo mật (ai được làm gì) thành phép kiểm cho cả trường hợp bị từ chối lẫn trường hợp được phép.</li>
<li>Tôi phân biệt được một tệp chỉ tồn tại với bằng chứng (thứ để người khác kiểm lại một lời khẳng định).</li>
<li>Tôi nói được ở mỗi trạm cái gì chặn, cái gì chỉ báo, và giữ thời gian chờ trong ngân sách.</li>
<li>Tôi chứng minh được một lượt quét xanh đã thật sự quét thứ gì đó.</li>
<li>Tôi chặn được chỉ lỗi mới, và giữ nợ cũ trong sổ (danh sách có ngày hạn) chỉ được ngắn đi.</li>
<li>Tôi review được phần bảo mật của một pull request (yêu cầu gộp nhánh) và viết được biên bản không đổ lỗi.</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1.1 · Khung</span><span class="lz-t">Điều gì phải đúng</span><span class="lz-d">SDL, SSDF, SAMM: mỗi giai đoạn một phép kiểm, có bằng chứng.</span></div>
<div class="lz-step"><span class="lz-k">1.2 · Bản đồ cổng</span><span class="lz-t">Kiểm ở đâu</span><span class="lz-d">Nhanh ở trái, sâu ở phải; chặn hay chỉ báo.</span></div>
<div class="lz-step"><span class="lz-k">1.3 · Cảnh báo</span><span class="lz-t">Cái gì dừng thay đổi</span><span class="lz-d">Lỗi mới thì chặn; nợ cũ có người nhận và ngày hạn.</span></div>
<div class="lz-step"><span class="lz-k">1.4 · Con người</span><span class="lz-t">Ai giữ cho nó sống</span><span class="lz-d">Một đầu mối, checklist ngắn, không đổ lỗi.</span></div></div>
<table><thead><tr><th>Câu</th><th>Sai thì đọc lại</th></tr></thead><tbody>
<tr><td>1–2</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-1-sdlc">1.1 — SDL, SSDF và OWASP SAMM</a></td></tr>
<tr><td>3–4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">1.2 — Ánh xạ công cụ vào giai đoạn</a></td></tr>
<tr><td>5–6</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3 — Nhiễu, phân loại và niềm tin</a></td></tr>
<tr><td>7–8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">1.4 — Security champion và thói quen của đội</a></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn đáp án làm đường ống xanh nhanh nhất.</strong> Khi sắp phát hành, “hạ xuống chỉ báo”, “sinh lại danh sách” hay “check qua rồi” đều giống lời giải. Trước khi chọn, hỏi hai điều: làm xong thì vấn đề còn đó không, và sau này có gì nhắc ai nhớ tới nó không?</p></div>
<div class="note-ct"><p>Mang một câu hỏi về dự án của bạn. cuongthai.com chạy trên một VPS (máy chủ ảo thuê) với script deploy chạy tay, và CI (máy chủ tự kiểm mỗi thay đổi) theo mô tả hiện trạng chỉ chạy lint và kiểm kiểu. Quét bí mật trên commit mới là cái cổng nhỏ đáng thêm trước. Chuỗi duyệt ngoại lệ để tới khi có người thứ hai đẩy mã.</p></div>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 — SSDF</span><span class="lc-sub">Tra các mã task đứng sau câu 1 và 2.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Các chế độ quét và baseline: nền của câu 3 và 6.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "LabFlow requires: \"a student cannot open another student's loan slip\". Your fix is: if the user is not a lab manager, answer 404. The test \"sv1 asks for the slip of sv2\" now passes. How do you judge this fix?|||LabFlow có yêu cầu: \"sinh viên không xem được phiếu mượn của bạn khác\". Bạn vá bằng: ai không phải quản lý lab thì trả 404. Test \"sv1 xin phiếu của sv2\" đã xanh. Đánh giá bản vá này thế nào?",
            "options": [
              "Good: the security requirement is now a passing test, so the work on it is finished|||Tốt: yêu cầu bảo mật đã thành một test xanh, nên việc cho yêu cầu này đã xong",
              "Wrong: owners are now refused too; also test that sv2 can still open their own slip|||Sai: chủ phiếu cũng bị từ chối; cần test thêm sv2 vẫn mở được phiếu của chính mình",
              "Weak: it should answer 403 instead, because 404 does not really protect any data|||Yếu: phải trả 403 mới đúng, vì trả 404 thì dữ liệu thật ra chưa được bảo vệ",
              "Late: access rules belong to the operation stage, so monitoring should handle them|||Muộn: luật truy cập thuộc giai đoạn vận hành, nên để việc giám sát lo phần này"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The fix blocks everyone except the manager, including the owner (sv2 gets 404 on their own slip), so it breaks the product while the single test stays green. Security requirements come in pairs: what must be refused and what must still work. \"Green test, done\" is the tempting answer. Review lesson 1.1.|||Bản vá chặn mọi người trừ quản lý, kể cả chủ phiếu (sv2 nhận 404 với phiếu của chính mình): sản phẩm hỏng mà test duy nhất vẫn xanh. Yêu cầu bảo mật phải đi theo cặp: cái gì phải bị từ chối và cái gì vẫn phải chạy. \"Test xanh là xong\" hấp dẫn nhất nhưng SAI vì chỉ thử một chiều. Xem lại bài 1.1."
          },
          {
            "question": "A customer asks whether outsiders can report vulnerabilities to your team. Your evidence script prints \"CÓ\" (present) for SECURITY.md because the file matches the pattern. You open it: its only content is the character \"@\". What do you answer?|||Khách hàng hỏi người ngoài có cách nào báo lỗ hổng cho đội không. Script soát bằng chứng in \"CÓ\" cho SECURITY.md vì tệp khớp mẫu chữ. Bạn mở ra: cả tệp chỉ có đúng ký tự \"@\". Bạn trả lời thế nào?",
            "options": [
              "\"Yes\", because an automated check confirmed it and that is stronger than an opinion|||Trả lời \"Có\", vì phép kiểm tự động đã xác nhận và máy thì đáng tin hơn ý kiến",
              "\"Yes\", because the framework only asks for the file to exist, not for what it says|||Trả lời \"Có\", vì khung chỉ đòi tệp tồn tại, không xét tệp viết gì bên trong",
              "\"Not applicable\", because a small team does not need a channel for such reports|||Trả lời \"Không áp dụng\", vì đội nhỏ không cần kênh nhận loại báo cáo này",
              "\"Not yet\": state the gap with an owner and a date, then write a real contact channel|||Trả lời \"Chưa có\": ghi khoảng trống kèm người nhận, hạn, rồi viết kênh liên hệ thật"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A pattern match shows that some characters exist, not that anyone can use the file. Evidence must let another person check the claim; an honest gap with an owner and a date is far easier to defend. \"The machine said yes\" is the tempting trap: use the machine to find what is missing, and let a person judge what is there. Review lesson 1.1.|||Khớp mẫu chỉ chứng tỏ có vài ký tự, không chứng tỏ ai dùng được tệp đó. Bằng chứng phải giúp người khác kiểm lại được lời khẳng định; khoảng trống nói thật, có người và hạn, dễ bảo vệ hơn nhiều. Bẫy hấp dẫn là \"máy bảo có\": máy dùng để tìm cái đang thiếu, còn cái đang có tốt không thì người phải đọc. Xem lại bài 1.1."
          },
          {
            "question": "The secret scan on a pull request is green. Its log says: \"fatal: ambiguous argument 'develop..HEAD': unknown revision\", then \"0 commits scanned\", \"no leaks found\", exit code 0. What is the right fix?|||Bước quét bí mật ở pull request xanh. Log của nó ghi: \"fatal: ambiguous argument 'develop..HEAD': unknown revision\", rồi \"0 commits scanned\", \"no leaks found\", mã thoát 0. Sửa thế nào mới đúng?",
            "options": [
              "Fetch the needed history and fail the step unless both ends of the range resolve first|||Tải đủ lịch sử, và cho bước đó hỏng nếu hai đầu của khoảng commit không tồn tại",
              "Nothing: the exit code is 0, so the tool itself confirms there is no leaked secret|||Không cần sửa: mã thoát là 0, tức chính công cụ xác nhận không có bí mật nào lộ",
              "Scan only the files in the current tree, which needs no history and cannot go wrong|||Chỉ quét các tệp đang có trong thư mục, khỏi cần lịch sử nên không thể sai được",
              "Add \"|| true\" to the step so that git warnings no longer disturb the pull request|||Thêm \"|| true\" vào bước đó để cảnh báo của git không còn làm phiền pull request"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The scanner looked at nothing and still exited 0. Fetch full history (fetch-depth: 0), but that alone may not make \"develop..HEAD\" work: on a pull request, actions/checkout usually creates no local \"develop\" branch, so the bare name can still give \"unknown revision\". In CI, use origin/develop or the SHAs github.event.pull_request.base.sha and head.sha instead of relying on local branch names; still verify both ends with \"git rev-parse --verify\" before scanning. Scanning only the current tree is tempting, but a secret added in one commit and removed in the next disappears from the tree and stays in history. Review lesson 1.2.|||Máy quét không nhìn gì cả mà vẫn thoát 0. Hãy tải đủ lịch sử (fetch-depth: 0), nhưng chỉ vậy chưa chắc \"develop..HEAD\" đã chạy: ở pull request, actions/checkout thường không tạo nhánh cục bộ \"develop\", nên tên trần này vẫn có thể báo \"unknown revision\". Trong CI dùng origin/develop hoặc SHA github.event.pull_request.base.sha và head.sha, không dựa vào tên nhánh cục bộ; vẫn kiểm cả hai đầu bằng \"git rev-parse --verify\" trước khi quét. \"Quét tệp hiện tại\" nghe hấp dẫn nhưng SAI: bí mật thêm ở commit này, xoá ở commit sau, sẽ biến khỏi tệp mà vẫn còn trong lịch sử. Xem lại bài 1.2."
          },
          {
            "question": "A pull request runs lint (2 min), test (8 min) and a new blocking scan (5 min) that \"needs: test\", then a 1-minute gate job that needs all three. The gate is the required check; it has \"if: always()\" and fails unless all three results are \"success\". The team's budget is 10 minutes. The scan does not use any test output. What do you change?|||Một pull request chạy lint (2 phút), test (8 phút) và một phép quét chặn mới (5 phút) đang khai \"needs: test\", rồi job cổng 1 phút cần cả ba. Job cổng là check bắt buộc, có \"if: always()\" và hỏng trừ khi cả ba kết quả là \"success\". Đội đặt ngân sách 10 phút. Phép quét không dùng gì từ kết quả test. Bạn đổi gì?",
            "options": [
              "Add continue-on-error: true to the scan so that nobody has to wait for its verdict|||Thêm continue-on-error: true cho phép quét để không ai phải chờ phán quyết của nó",
              "Move the scan to a nightly run only, so the pull request no longer pays for it at all|||Chuyển phép quét sang chỉ chạy ban đêm, để pull request không tốn gì cho nó nữa",
              "Remove \"needs: test\" from the scan so it runs in parallel; the gate still needs it|||Bỏ \"needs: test\" của phép quét để nó chạy song song; job cổng vẫn đòi kết quả nó",
              "Raise timeout-minutes of the scan job so that GitHub schedules it with more priority|||Tăng timeout-minutes của job quét để GitHub xếp cho nó chạy với mức ưu tiên cao hơn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "People wait for the longest chain of dependent jobs: 8 + 5 + 1 = 14 minutes now, 8 + 1 = 9 minutes in parallel, with the same machine minutes and the same blocking. That holds because of how the gate is written: with only \"needs\" and no \"if: always()\", a failed scan gets the gate skipped, GitHub counts a skipped job as success, and the merge may not be blocked. Moving it to the night is tempting and fast, but it silently turns a blocking check into one that cannot stop a merge. timeout-minutes is a ceiling, not a priority. Review lesson 1.2.|||Người ta chờ chuỗi job phụ thuộc dài nhất: hiện là 8 + 5 + 1 = 14 phút, chạy song song còn 8 + 1 = 9 phút, số phút máy không đổi và vẫn chặn. Vẫn chặn là nhờ cách viết cổng: chỉ \"needs\" mà thiếu \"if: always()\" thì cổng bị bỏ qua khi quét hỏng và có thể không chặn merge, vì GitHub tính job bị bỏ qua là thành công. \"Đẩy sang ban đêm\" hấp dẫn vì nhanh, nhưng lặng lẽ biến phép kiểm đang chặn thành thứ không dừng được merge. timeout-minutes là trần thời gian, không phải mức ưu tiên. Xem lại bài 1.2."
          },
          {
            "question": "A branch deletes one line, target=\"/srv/labflow\", from a script and adds nothing. A gate that keeps only findings on added or edited lines is green. A full shellcheck now says \"deploy.sh:4:5: warning: target is referenced but not assigned. [SC2154]\". What should the gate do instead?|||Một nhánh xoá đúng một dòng target=\"/srv/labflow\" khỏi script, không thêm gì. Cổng chỉ giữ cảnh báo nằm trên dòng thêm hoặc sửa thì xanh. Quét cả tệp bằng shellcheck lại thấy \"deploy.sh:4:5: warning: target is referenced but not assigned. [SC2154]\". Cổng nên làm thế nào?",
            "options": [
              "Keep the line filter, because the author never touched line 4, so it is old debt|||Giữ cách lọc theo dòng, vì tác giả không hề đụng dòng 4 nên đó là nợ cũ",
              "Block every finding in the repository, so that nothing can slip past it again|||Chặn mọi cảnh báo trong cả kho, để từ nay không còn thứ gì lọt qua được",
              "Compare with the tip of main by line number, since that is the newest code there|||So với đầu nhánh main theo số dòng, vì đó là phần mã mới nhất hiện có",
              "Scan the merge-base and the new commit, and block fingerprints that are new|||Quét merge-base và commit mới, rồi chặn những dấu vân tay mới xuất hiện"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Removing an assignment creates a problem on a line nobody edited, and the diff has no added line to catch it. Subtracting the fingerprints of the merge-base (the last shared commit) from those of the new commit finds it. \"Untouched line, so old debt\" is the tempting mistake. Comparing with the tip of main can blame the author for a colleague's later fix. Review lesson 1.3.|||Xoá một phép gán làm lỗi hiện ra ở dòng không ai sửa, mà diff không có dòng thêm nào để bắt. Lấy tập dấu vân tay ở commit mới trừ tập ở merge-base (commit chung cuối cùng) thì thấy. \"Dòng không đụng nên là nợ cũ\" là đáp án sai hấp dẫn nhất. So với đầu nhánh main còn dễ buộc oan tác giả vì bản sửa người khác đẩy lên sau. Xem lại bài 1.3."
          },
          {
            "question": "The debt ledger gate is red because of a new finding. A teammate regenerates the ledger in the same pull request. The ledger guard prints: 1 entry added, 1 deadline postponed. The release is today. What do you ask for?|||Cổng đỏ vì một cảnh báo mới. Một bạn trong đội sinh lại sổ nợ ngay trong pull request đó. Người gác sổ in: thêm 1 dòng, lùi hạn 1 dòng. Hôm nay phải phát hành. Bạn yêu cầu gì?",
            "options": [
              "Restore the old ledger and fix it; any exception needs reason, approver and end date|||Trả lại sổ cũ rồi sửa lỗi; muốn ngoại lệ thì phải có lý do, người duyệt, ngày hết",
              "Accept the new ledger, since it only records what the scanner currently reports|||Nhận sổ mới, vì nó chỉ ghi lại đúng những gì máy quét đang báo ở thời điểm này",
              "Delete the ledger guard, because a ledger is meant to be regenerated when needed|||Bỏ người gác sổ, vì sổ nợ vốn được thiết kế để sinh lại mỗi khi cần dùng tới",
              "Accept it but add a comment in the pull request promising to clean up next sprint|||Nhận sổ mới nhưng ghi chú trong pull request là sprint sau sẽ quay lại dọn"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Regenerating swallows the new finding as \"old\" and pushes a deadline back inside a long JSON diff. The ledger may only get shorter; adding to it is a decision that needs a second person. A promise in a comment is tempting under pressure, but it has no approver and no date that turns the gate red again. Review lesson 1.3.|||Sinh lại sổ là nuốt lỗi mới thành \"nợ cũ\" và lùi hạn, giấu trong một diff JSON dài. Sổ chỉ được ngắn đi; thêm vào là một quyết định cần người thứ hai. \"Hứa trong bình luận\" hấp dẫn khi gấp nhưng SAI: không có người duyệt, cũng không có ngày nào làm cổng đỏ trở lại. Xem lại bài 1.3."
          },
          {
            "question": "A pull request adds a route in src/routes/devices.js and has no test file. For the authorisation item the author ticks the box and writes \"n/a - no need to look here\". The checklist gate is green. You are the reviewer. What do you do?|||Một pull request thêm route trong src/routes/devices.js, không có tệp test. Ở mục phân quyền, tác giả tích ô và ghi \"n/a - không cần xem đâu\". Cổng checklist xanh. Bạn là người review. Bạn làm gì?",
            "options": [
              "Approve it: the gate is green, so the authorisation question has been dealt with|||Duyệt: cổng đã xanh, nghĩa là câu hỏi phân quyền đã được giải quyết xong xuôi rồi",
              "Approve it and let the security champion carry the risk, since that is their role|||Duyệt và để security champion gánh rủi ro, vì bảo mật là vai của người đó trong đội",
              "Hold it: read the new route, ask who may call it, and ask for a refusal test|||Chưa duyệt: đọc route mới, hỏi ai được gọi, và đòi một test người không được phép",
              "Ask the gate owner to reject every \"n/a\", then approve once the author retypes it|||Nhờ chủ cổng cấm mọi câu \"n/a\", rồi duyệt khi tác giả gõ lại một câu khác cho đủ"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The gate of lesson 1.4 accepts any \"n/a - \" of at least 20 characters: it checks that something was answered, not that it is true. A new route is exactly where \"n/a\" for authorisation needs a question. \"It is green\" is the tempting trap; banning every \"n/a\" still only checks the form. The team, not the champion alone, owns the code. Review lesson 1.4.|||Cổng của bài 1.4 nhận mọi câu \"n/a - \" dài từ 20 ký tự: nó kiểm là đã trả lời, không kiểm trả lời đúng. Route mới chính là chỗ chữ \"n/a\" ở mục phân quyền phải bị hỏi lại. \"Xanh rồi\" là bẫy hấp dẫn nhất; cấm mọi \"n/a\" thì vẫn chỉ kiểm hình thức. Chịu trách nhiệm cho mã là cả đội, không riêng champion. Xem lại bài 1.4."
          },
          {
            "question": "A team member ran a test with the production storage key, and test files landed in the production bucket. The team writes a blameless postmortem. Which action item is the strongest?|||Một bạn chạy test bằng khoá lưu trữ của production, làm tệp thử rơi vào bucket thật. Đội viết biên bản không đổ lỗi. Hành động nào là mạnh nhất?",
            "options": [
              "\"Everyone must be more careful with keys\" — owner: the whole team, no date needed|||\"Mọi người cẩn thận hơn với khoá\" — người nhận: cả đội, không cần ghi ngày hạn",
              "\"Tests cannot reach real storage by default\" — one named owner and a due date|||\"Mặc định test không chạm được kho thật\" — một người nhận có tên và một ngày hạn",
              "\"Record who ran the test and remind that person in the next team meeting\" — dated|||\"Ghi tên người chạy test và nhắc nhở bạn đó ở buổi họp đội tới\" — có ngày hạn",
              "\"No action: it was an honest mistake, and a blameless review does not assign work\"|||\"Không cần làm gì: chỉ là nhầm lẫn, mà không đổ lỗi thì cũng không giao việc cho ai\""
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The strong action changes the system, so nobody has to remember, and it has one owner and a date. Blameless does not mean without responsibility: it removes the verdict on a person, not the follow-up work. \"Be more careful\" sounds reasonable but changes nothing that allowed the incident. Review lesson 1.4.|||Hành động mạnh đổi chính hệ thống nên không cần ai phải nhớ, lại có một người nhận và một ngày. Không đổ lỗi không có nghĩa là không ai chịu trách nhiệm: bỏ việc kết tội người, không bỏ việc phải làm. \"Cẩn thận hơn\" nghe hợp lý nhất nhưng SAI vì không đổi thứ gì đã cho phép sự cố. Xem lại bài 1.4."
          }
        ]
      },
    },
  ],
};
