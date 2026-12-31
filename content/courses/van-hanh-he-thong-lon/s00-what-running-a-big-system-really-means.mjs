/**
 * van-hanh-he-thong-lon — Section 0 — What running a big system really means / Mục 0 — Vận hành một hệ thống lớn thật ra là gì
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-van-hanh-he-thong-lon/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T22:46. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — What running a big system really means|||Mục 0 — Vận hành một hệ thống lớn thật ra là gì",
  description: "\"Chạy được\" và \"chạy bền\" khác nhau một trời một vực.",
  lessons: [
    {
      title: "Start here (1/2) — Operations in everyday words, its history, and the days the internet stopped|||Bắt đầu tại đây (1/2) — Vận hành bằng lời đời thường, lịch sử, và những ngày Internet đứng hình",
      slug: "vhl-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu vận hành hệ thống triệu người dùng qua hình ảnh sân bay, lịch sử từ Sysadmin tới SRE và Platform Engineering, bài học từ các sự cố lớn toàn cầu, ranh giới với System Design và dự án xuyên suốt LabFlow.",
      // tiêu đề Gemini đề xuất (chưa dùng): Start here (1/2) — Operations, history & major outages|||Bắt đầu tại đây (1/2) — Vận hành bằng lời đời thường, lịch sử và ngày Internet đứng hình
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · Operating at scale</span>
<h2>Keeping a million-user system alive is running an airport, not building a plane</h2>
<p class="lead">Writing an app that passes local tests and runs on one VPS is only half the story. The moment real users depend on your service every minute, a different discipline begins: keeping it fast under traffic spikes, rolling out changes without dropping requests, protecting user data, and recovering when hardware or providers fail. In this opening lesson you will see what large-scale operations really is, how the field evolved from sysadmins to SRE and platform engineering, what the biggest public outages taught the industry, how this course fits next to System Design and Incident Response, and which hands-on project you will operate from Chapter 0 to Chapter 13.</p>
<p>This is part 1 of 2 in the front door of the course. Part 2 (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-9-bat-dau-hoc-xong">Start here (2/2)</a>) walks through what breaks when a team lacks operational habits, maps all thirteen chapters in detail, and gives you a weekly study rhythm. Right after that, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a> sets up your local operations lab (Node cluster, primary + replica PostgreSQL, Redis, load generator) and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">Lesson 0.2</a> inspects the LabFlow product we will operate together.</p>

<h3>What operations means in everyday words: running an airport</h3>
<p>Picture a busy international airport. Planes take off and land every two minutes, rain or shine. Now suppose one runway develops cracks and needs resurfacing, a power transformer trips, or holiday travel doubles passenger traffic overnight. You do <strong>not</strong> close the whole airport for two days with a polite sign saying "Back on Monday". You redirect flights to a second runway, throttle arrivals from holding patterns, keep backup generators tested before the storm arrives, and drill emergency crews while the terminal is calm.</p>
<p><strong>Large-scale system operations</strong> is that exact job for software. On a student demo, "it works" means the API answered 200 OK when three teammates clicked around before the presentation. At hundreds of thousands or millions of users — a social feed, a chat app, a flash-sale checkout, or a university registration portal opening at midnight — "it works" means four promises that hold at the same time:</p>
<ul>
  <li><strong>It stays upright under peak load</strong> — when traffic jumps many times above normal in seconds, the core flow survives instead of collapsing under retry storms.</li>
  <li><strong>It stays responsive</strong> — tail latency (the slowest 1% of requests, p99) stays inside a target agreed with the product team, not just a flattering average.</li>
  <li><strong>Changes do not break live users</strong> — deploying new code, altering database schemas, rotating secrets, and upgrading runtimes happen without cutting live requests or locking tables.</li>
  <li><strong>Data is neither lost nor leaked</strong> — backups are proven by timed restores, replication lag is monitored, and personal data is mapped, encrypted, least-privileged, and audited.</li>
</ul>
<p>Every request from a user's phone passes through a tall stack of layers. Operations means owning the health of <em>every</em> layer and every handoff between them:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Edge (CDN / WAF / DNS)</span><span class="lz-v">Absorbs static files, blocks abusive traffic, and routes users to healthy origins before load ever touches your servers.</span></div>
  <div class="lz-layer"><span class="lz-k">Reverse Proxy / Load Balancer</span><span class="lz-v">Terminates TLS, spreads traffic across healthy app instances, enforces timeouts, and drains old instances during deploys.</span></div>
  <div class="lz-layer"><span class="lz-k">Stateless App Tier (Node.js)</span><span class="lz-v">Handles business logic, respects concurrency limits, sheds excess load fast, and shuts down cleanly on <code>SIGTERM</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Cache &amp; Queue (Redis)</span><span class="lz-v">Shields the database from repeated reads and smooths write spikes via a queue; preventing overselling relies on atomic reservations (Lua/<code>DECR</code>) plus database constraints (Chapter 3).</span></div>
  <div class="lz-layer"><span class="lz-k">Primary + Replica DB (PostgreSQL)</span><span class="lz-v">Holds the source of truth; requires connection pooling, safe migrations, autovacuum care, replication checks, and tested failover.</span></div>
  <div class="lz-layer"><span class="lz-k">Backups, Secrets &amp; Telemetry</span><span class="lz-v">Continuous WAL archives off-host, rotated credentials outside code, and golden-signal dashboards wired to actionable alerts.</span></div>
</div>

<h3>Two real experiments: dependency maths and repairing the runway mid-flight</h3>
<p>Operations is not a set of slogans — every decision comes down to numbers you can measure. Before reading any theory, run two short Node.js scripts on your own machine (Node 22+, macOS/Windows/Linux) to see two foundational laws with your own eyes.</p>
<p><strong>Experiment 1 — What "the nines" and chained dependencies really cost.</strong> Availability is often stated as a percentage of time or requests succeeding — for example <strong>99.9%</strong> ("three nines") or <strong>99.99%</strong> ("four nines"). Put a single VPS in a chain of four components (edge/proxy → app → PostgreSQL → Redis). If each component independently has 99.9% availability and all four must be up for a request to succeed, their probabilities <em>multiply</em>. (Here we assume Redis is a hard dependency on this path; if the app falls back to PostgreSQL when Redis is down, Redis does not sit in the series chain — see <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Lesson 1.1</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Lesson 1.4</a>.) Conversely, putting two independent app nodes in parallel lets one cover while the other fails. Save and run <code>chay/vhl-0-8-bat-dau-tai-day/01-so-chin-va-phu-thuoc.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-so-chin-va-phu-thuoc.mjs — Allowed downtime by availability target and series vs parallel math.</span>
const PHUT_30_NGAY = 30 * 24 * 60;
const PHUT_365_NGAY = 365 * 24 * 60;

function formatThoiGian(phut) {
  if (phut &gt;= 60) return &#96;&#36;{(phut / 60).toFixed(2)} giờ (&#36;{phut.toFixed(1)} phút)&#96;;
  if (phut &gt;= 1) return &#96;&#36;{phut.toFixed(2)} phút&#96;;
  return &#96;&#36;{(phut * 60).toFixed(1)} giây&#96;;
}

console.log('=== BANG THOI GIAN DUOC PHEP HONG THEO MUC SAN SANG ===');
for (const slo of [0.99, 0.999, 0.9995, 0.9999, 0.99999]) {
  const tyLeLoi = 1 - slo;
  const p30 = PHUT_30_NGAY * tyLeLoi;
  const p365 = PHUT_365_NGAY * tyLeLoi;
  const ten = (slo * 100).toFixed(3).replace(/&#92;.?0+&#36;/, '') + '%';
  console.log(
    &#96;&#36;{ten.padEnd(8)} | 30 ngay: &#36;{formatThoiGian(p30).padEnd(24)} | 365 ngay: &#36;{formatThoiGian(p365)}&#96;
  );
}

console.log('&#92;n=== CHUOI PHU THUOC NOI TIEP VS DU PHONG SONG SONG ===');
const motTang = 0.999; <span class="tok-comment">// 99.9% per component</span>
const bonTangNoiTiep = Math.pow(motTang, 4); <span class="tok-comment">// Edge/nginx -&gt; App -&gt; PostgreSQL -&gt; Redis</span>
const haiNodeSongSong = 1 - Math.pow(1 - motTang, 2); <span class="tok-comment">// 2 independent nodes</span>

console.log(
  &#96;4 tang noi tiep (moi tang 99.9%) : &#36;{(bonTangNoiTiep * 100).toFixed(4)}% -&gt; hong &#36;{formatThoiGian(PHUT_30_NGAY * (1 - bonTangNoiTiep))}/30 ngay&#96;
);
console.log(
  &#96;2 node doc lap song song (99.9%) : &#36;{(haiNodeSongSong * 100).toFixed(4)}% -&gt; hong &#36;{formatThoiGian(PHUT_30_NGAY * (1 - haiNodeSongSong))}/30 ngay&#96;
);</code></pre>
<div class="out">=== BANG THOI GIAN DUOC PHEP HONG THEO MUC SAN SANG ===
99%      | 30 ngay: 7.20 giờ (432.0 phút)    | 365 ngay: 87.60 giờ (5256.0 phút)
99.9%    | 30 ngay: 43.20 phút               | 365 ngay: 8.76 giờ (525.6 phút)
99.95%   | 30 ngay: 21.60 phút               | 365 ngay: 4.38 giờ (262.8 phút)
99.99%   | 30 ngay: 4.32 phút                | 365 ngay: 52.56 phút
99.999%  | 30 ngay: 25.9 giây                | 365 ngay: 5.26 phút

=== CHUOI PHU THUOC NOI TIEP VS DU PHONG SONG SONG ===
4 tang noi tiep (moi tang 99.9%) : 99.6006% -&gt; hong 2.88 giờ (172.5 phút)/30 ngay
2 node doc lap song song (99.9%) : 99.9999% -&gt; hong 2.6 giây/30 ngay</div>
<p><em>(Exact mathematical result, run on macOS arm64, Node 26.8.1 — identical on your machine. Assumption: independent component failures; shared failure modes such as one VPS dying or a single bad config push break that independence and will be examined in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Lesson 1.1</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Lesson 1.4</a>.)</em></p>
<p>Look closely at those two numbers. Going from 99.9% (43.2 minutes of error budget per month) to 99.99% cuts your entire monthly allowance to <strong>4.32 minutes</strong> — less time than it takes a sleepy engineer to open a laptop and read a dashboard. That is why every extra "nine" demands an operational leap (automated failover, automated rollback, multi-zone redundancy, 24/7 on-call) and sharply higher cost. And notice the series trap: four 99.9% layers wired in series drop the whole service to <strong>99.60%</strong> (nearly 2.9 hours down per month).</p>

<p><strong>Experiment 2 — Repairing the runway while planes are taking off.</strong> When you deploy a new version of your Node.js API, requests are already in flight inside the old process. What happens if you kill the old container immediately versus draining it gracefully? The script <code>chay/vhl-0-8-bat-dau-tai-day/02-sua-duong-bang-khi-bay.mjs</code> launches a real HTTP server on local ports <code>19801</code> and <code>19802</code>, sends 10 requests in an <strong>open load model</strong> (one request every 30 ms, each taking 200 ms to complete), and triggers a shutdown while 6 requests are actively mid-flight:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-sua-duong-bang-khi-bay.mjs — Hard kill (dropped in-flight requests) vs graceful shutdown.</span>
import http from 'node:http';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timerThoat = setTimeout(() =&gt; process.exit(1), 15000);
timerThoat.unref();

async function chayKichBan(ten, port, tatEm) {
  let dangXuLy = 0, daXong = 0, dangDong = false;
  const sockets = new Set();
  const server = http.createServer(async (req, res) =&gt; {
    if (dangDong) { res.writeHead(503, { Connection: 'close' }); res.end('draining'); return; }
    dangXuLy++;
    try {
      await sleep(200);
      if (!res.destroyed) {
        res.writeHead(200, { 'Content-Type': 'text/plain', Connection: 'close' });
        res.end('booked');
        daXong++;
      }
    } finally { dangXuLy--; }
  });
  server.on('connection', (sock) =&gt; { sockets.add(sock); sock.on('close', () =&gt; sockets.delete(sock)); });
  await new Promise((resolve) =&gt; server.listen(port, '127.0.0.1', resolve));

  let thanhCong = 0, loiMatKetNoi = 0;
  const cacYeuCau = [];
  try {
    for (let i = 1; i &lt;= 10; i++) {
      cacYeuCau.push(
        fetch(&#96;http://127.0.0.1:&#36;{port}/book?id=&#36;{i}&#96;)
          .then((r) =&gt; (r.status === 200 ? thanhCong++ : loiMatKetNoi++))
          .catch(() =&gt; { loiMatKetNoi++; })
      );
      await sleep(30);
    }
    const dangBayLucCat = dangXuLy;
    dangDong = true;
    const t0 = Date.now();
    if (!tatEm) {
      for (const s of sockets) s.destroy();
      console.log(&#96;[&#36;{ten}] Luc cat: &#36;{dangBayLucCat} request dang xu ly -&gt; pha ket noi ngay.&#96;);
    } else {
      console.log(&#96;[&#36;{ten}] Luc cat: &#36;{dangBayLucCat} request dang xu ly -&gt; ngung nhan moi, doi xu ly xong.&#96;);
    }
    const dongServerPromise = new Promise((r) =&gt; server.close(r));
    await Promise.all([...cacYeuCau, dongServerPromise]);
    console.log(
      &#96;[&#36;{ten}] Ket qua: 200 OK = &#36;{thanhCong}/10 | roi/dut ket noi = &#36;{loiMatKetNoi}/10 | thoi gian rut can = &#36;{Date.now() - t0} ms | server hoan tat = &#36;{daXong}&#96;
    );
  } finally {
    if (server.listening) { for (const s of sockets) s.destroy(); await new Promise((r) =&gt; server.close(r)); }
  }
}

console.log('=== DEMO: SUA DUONG BANG KHI MAY BAY DANG CAT CANH ===');
await chayKichBan('A - Tat tho (khong drain)', 19801, false);
await chayKichBan('B - Tat em (graceful shutdown)', 19802, true);</code></pre>
<div class="out">=== DEMO: SUA DUONG BANG KHI MAY BAY DANG CAT CANH ===
[A - Tat tho (khong drain)] Luc cat: 6 request dang xu ly -&gt; pha ket noi ngay.
[A - Tat tho (khong drain)] Ket qua: 200 OK = 4/10 | roi/dut ket noi = 6/10 | thoi gian rut can = 1 ms | server hoan tat = 4
[B - Tat em (graceful shutdown)] Luc cat: 6 request dang xu ly -&gt; ngung nhan moi, doi xu ly xong.
[B - Tat em (graceful shutdown)] Ket qua: 200 OK = 10/10 | roi/dut ket noi = 0/10 | thoi gian rut can = 170 ms | server hoan tat = 10</div>
<p><em>(Measured on authoring machine: macOS arm64, Node 26.8.1, single run — exact drain milliseconds on your machine will vary slightly.)</em></p>
<p><strong>Two mechanisms to notice in the code above:</strong> First, the script uses an <em>open load model</em> — firing a request every 30 ms regardless of whether earlier ones have finished, mirroring real users clicking independently instead of waiting in a closed loop. Second, <code>server.close()</code> only stops accepting <em>new</em> TCP connections while existing open connections stay alive; because HTTP/1.1 keeps sockets open with <code>keep-alive</code> by default, sending <code>Connection: 'close'</code> tells the client not to hold onto the old socket after this response finishes, letting the old process drain cleanly and exit.</p>
<p>That single contrast captures the whole spirit of operations: shutting down in 1 ms without draining looked "fast" on the terminal, yet dropped <strong>6 out of 10</strong> live user bookings. Waiting just <strong>170 ms</strong> for in-flight requests to finish turned a visible error into <strong>10/10 clean completions</strong>. The trade-off is explicit: graceful shutdown delays container replacement by a few hundred milliseconds to a few seconds (you always set a hard drain timeout so a stuck socket cannot hang deploys forever), and in return users never feel your deploy. <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Lesson 4.2</a> turns this into full rolling and blue-green deploys.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — aiming for "100% uptime" or thinking "one green build equals safe production".</strong> Pursuing 100% availability is a trap: it freezes every feature deploy and costs infinite money while users' own mobile networks are nowhere near 100% reliable anyway. Even worse, treating "the build passed" as "production is safe" causes real outages. On <strong>18/08/2026</strong>, <code>cuongthai.com</code> built its backend image with the wrong Dockerfile (Alpine/musl base while the Prisma engine required glibc): the Docker build was green, the registry push was green, the container swap was green — and then the backend crash-looped, leaving the API returning <strong>502 for about seven minutes</strong>. Operations adds runtime checks (smoke tests, health probes, staged rollouts) <em>after</em> the build, never trusting build status alone.</p></div>

<h3>How operations evolved: Sysadmin → DevOps → SRE → Platform Engineering</h3>
<p>The job titles you see on recruitment boards today did not appear randomly. Each era emerged because the previous way of working hit a scaling wall:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Era 1 · 1990s–2000s</span><span class="lz-t">Sysadmin (manual servers)</span><span class="lz-d">Developers threw code "over the wall" to system administrators who SSHed into physical machines to patch, configure, and restart them by hand. Slow releases, fragile snowflakes.</span></div>
  <div class="lz-step"><span class="lz-k">Era 2 · 2003</span><span class="lz-t">SRE at Google</span><span class="lz-d">Ben Treynor Sloss founded Google's first Site Reliability Engineering team: treat operations as a software problem, measure reliability with SLOs and error budgets, and cap manual toil.</span></div>
  <div class="lz-step"><span class="lz-k">Era 3 · 2009</span><span class="lz-t">DevOps movement</span><span class="lz-d">Popularised after the first DevOpsDays event in Ghent, Belgium (2009): break down the Dev–Ops wall through CI/CD automation, infrastructure as code, and shared ownership.</span></div>
  <div class="lz-step"><span class="lz-k">Era 4 · 2010–2011</span><span class="lz-t">Chaos Engineering</span><span class="lz-d">Netflix introduced Chaos Monkey (2010–2011) and the community later codified <code>principlesofchaos.org</code>: prove resilience by injecting controlled faults before real failures strike.</span></div>
  <div class="lz-step"><span class="lz-k">Era 5 · 2020s</span><span class="lz-t">Platform Engineering</span><span class="lz-d">Instead of making every product developer master raw Kubernetes, networking, and IAM, platform teams build self-service "golden paths" with built-in monitoring, canary deploys, and security guardrails.</span></div>
</div>
<p>Google later shared its SRE practices publicly in two landmark free books at <code>sre.google</code>: <em>Site Reliability Engineering</em> (2016) and <em>The Site Reliability Workbook</em> (2018). Those books gave the whole industry a shared vocabulary — <strong>SLI</strong> (Service Level Indicator), <strong>SLO</strong> (Service Level Objective), <strong>error budget</strong>, <strong>four golden signals</strong> (latency, traffic, errors, saturation), <strong>toil</strong>, and <strong>blameless postmortems</strong> — which we will practice with real code throughout this course.</p>
<table>
  <thead>
    <tr><th>Model</th><th>Core question it answers</th><th>How changes reach production</th><th>Typical bottleneck when scaling</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Classic Sysadmin</strong></td><td>"Are the servers up?"</td><td>Manual tickets, SSH scripts, maintenance nights</td><td>Every new server requires more humans; Dev wants speed while Ops wants zero change.</td></tr>
    <tr><td><strong>DevOps</strong></td><td>"How do Dev and Ops ship together fast?"</td><td>Automated CI/CD pipelines, containers, shared responsibility</td><td>Without clear reliability numbers or platform guardrails, teams get overwhelmed by too many tools.</td></tr>
    <tr><td><strong>SRE</strong></td><td>"How reliable is reliable enough, measured in numbers?"</td><td>Error-budget policy governs release speed vs reliability work</td><td>Requires disciplined measurement (SLIs) and leadership backing to honour freezes when budget runs out.</td></tr>
    <tr><td><strong>Platform Engineering</strong></td><td>"How can product teams deploy safely by default?"</td><td>Internal developer platform ("golden path") with standard CI, logging, secrets, and canary</td><td>Must treat internal developers as real customers or teams will bypass the platform.</td></tr>
  </tbody>
</table>

<h3>The days the internet stopped — and what operators learned</h3>
<p>Big tech companies have brilliant engineers, huge budgets, and years of tooling — yet their services still suffer historic outages. Studying their official postmortems is the cheapest tuition in engineering, because the exact same failure mechanisms happen on a 6 GB VPS and on a global cloud.</p>

<p><strong>1. Meta / Facebook — 4 October 2021 (~6 hours offline).</strong> According to Meta Engineering's official outage report, during routine maintenance an engineer issued a command intended to assess global backbone network capacity. The command unintentionally took down all connections in Meta's backbone network, disconnecting its data centres globally. An automated audit tool was supposed to block commands like this, but a bug in the audit tool let it pass. Once the DNS servers could no longer reach the data centres, they automatically withdrew their BGP route advertisements — making Facebook, Instagram, and WhatsApp vanish from the Internet's address book. Worse still, Meta's internal tools and badge/access systems depended on the very network that had just gone dark, forcing engineers to travel physically to data centres to recover. We dissect this mechanism in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-1-meta-2021">Lesson 12.1</a>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Routine backbone command</span><span class="lz-d">Issued to assess global backbone capacity during maintenance.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Audit tool bug</span><span class="lz-d">The safety check failed to stop the command; global backbone links dropped.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">DNS withdraws BGP</span><span class="lz-d">DNS servers saw data centres as unreachable and stopped advertising routes — Facebook disappeared from DNS.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Circular dependency</span><span class="lz-d">Internal recovery tools relied on the broken network; engineers needed physical data-centre access (~6 hours total).</span></div>
</div>

<p><strong>2. CrowdStrike — 19 July 2024 (~8.5 million Windows machines affected).</strong> According to CrowdStrike's official Root Cause Analysis (06/08/2024) and Microsoft's official blog post (estimating 8.5 million Windows devices affected), an automated "Rapid Response Content" update (Channel File 291) pushed to the Falcon kernel sensor triggered an out-of-bounds memory read and Windows blue screens worldwide — grounding flights, halting hospitals, and shutting payment kiosks. Four operational gaps lined up: template input counts were not checked at compile time, runtime array bounds checks were missing, the Content Validator had a logic bug, and Template Instances <strong>skipped staged rollout</strong> — reaching millions of machines at once. Many machines required manual hands-on recovery. The lesson we build on in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Lesson 4.3</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-2-crowdstrike-2024">Lesson 12.2</a>: <strong>data and configuration files are deploys too</strong> — they must be validated and rolled out in stages just like code.</p>

<p><strong>3. AWS us-east-1 — 19–20 October 2025 (and 7 December 2021).</strong> According to AWS's official event summary (<code>aws.amazon.com/message/101925/</code>), a latent race condition between two automated "DNS Enactors" in DynamoDB's DNS management system caused an older DNS plan to overwrite a newer plan and then get cleaned up — leaving the DNS record for <code>dynamodb.us-east-1.amazonaws.com</code> completely empty starting at 23:48 PDT on 19 October. Even though DNS was restored by 02:25 PDT, cascading backlogs hit EC2 (DropletWorkflow Manager), Network Load Balancer, Lambda, ECS/EKS/Fargate, and STS, with full recovery taking until 14:20 PDT on 20 October. Earlier, on 7 December 2021 (<code>aws.amazon.com/message/12721/</code>), an automated scaling activity triggered unexpected behaviour across a large fleet of internal clients, congesting network devices between AWS's main and internal networks. Lesson (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Lesson 12.3</a>): automation without rate limits amplifies bugs faster than humans can react, and putting everything in a single cloud region creates a single blast radius.</p>

<p><strong>4. Cloudflare — 18 November 2025.</strong> According to Cloudflare's official postmortem blog, at 11:05 UTC a permission change on a ClickHouse database caused a query generating the Bot Management "feature file" to return duplicate rows. The file nearly doubled in size and propagated globally across Cloudflare's edge, exceeding a hard-coded pre-allocation limit of 200 features inside the FL2 core proxy (written in Rust, where calling <code>unwrap()</code> on an error <code>Result</code> caused the process to panic). Global 5xx errors started at 11:20 UTC; core traffic largely recovered by 14:30 UTC and full recovery completed at 17:06 UTC. Cloudflare's engineering takeaway: validate internally generated config files with the exact same suspicion as untrusted user input, and keep global kill switches ready (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-5-cau-hinh">Lesson 4.5</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Lesson 12.3</a>).</p>

<p><strong>5. Operations done RIGHT — Discord's message store migration (2022–2023).</strong> Operations is not only about preventing disasters; it is also how huge systems evolve smoothly without users noticing. In its official engineering blog (06/03/2023, <em>How Discord Stores Trillions of Messages</em>), Discord documented migrating from <strong>177 Cassandra nodes</strong> (early 2022) down to <strong>72 ScyllaDB nodes</strong> (May 2022), adding Rust data services that coalesce duplicate requests. By rewriting the migrator in Rust, the migration finished in about <strong>9 days</strong> instead of the initial 3-month estimate, cutting historical message read p99 latency from <strong>40–125 ms down to 15 ms</strong> and write p99 from <strong>5–70 ms down to 5 ms</strong> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Lesson 12.5</a>).</p>

<div class="note-ct"><strong>It happens at small scale too — real incidents on cuongthai.com:</strong> You do not need millions of users to hit these exact mechanisms. On <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose on one 6 GB RAM VPS), two auto-deploy workflows triggered on push to <code>main</code> raced each other on <strong>03/07/2026</strong>, causing feed 500 errors because the database schema lagged behind the new image, and raced again on <strong>06/07/2026</strong> leaving an <code>Exited (137)</code> container and an orphan container. On <strong>18/08/2026</strong>, one deploy died mid-way with <code>no space left on device</code> (VPS disk dropped to 1.8 GB during a Next.js build) — which is why Docker images are now built on a 12-core / 31 GB home machine while the VPS only pulls and swaps, backed by a weekly disk-cleanup cron and a post-deploy smoke test blocking 404s. Same patterns as AWS and Cloudflare, just on a smaller stage.</div>

<p><strong>Experiment 3 (simulation) — How a validator and a 1% canary stop a global config bug.</strong> To see why Cloudflare's and CrowdStrike's postmortems both ended with "validate config + roll out in stages", run this <em>simulation</em> (explicitly a simulation, not real Cloudflare infrastructure) in <code>chay/vhl-0-8-bat-dau-tai-day/04-mo-phong-chot-cau-hinh.mjs</code>. A generated feature file accidentally doubles to 240 entries, exceeding a proxy's 200-entry limit across 10,000 requests:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04-mo-phong-chot-cau-hinh.mjs — Simulation: config validator &amp; 1% canary vs pushing 100% blind.</span>
const GIOI_HAN_PROXY = 200;
const TONG_REQUEST = 10000;

function sinhTepCauHinh(coLoiTrungLap) {
  const soMuc = coLoiTrungLap ? 240 : 120;
  return Array.from({ length: soMuc }, (_, i) =&gt; &#96;feature_&#36;{i + 1}&#96;);
}

function kiemHopLeCauHinh(danhSach) {
  if (!Array.isArray(danhSach) || danhSach.length === 0) return { hopLe: false, lyDo: 'tep cau hinh rong' };
  if (danhSach.length &gt; GIOI_HAN_PROXY) {
    return { hopLe: false, lyDo: &#96;so muc (&#36;{danhSach.length}) vuot gioi han proxy (&#36;{GIOI_HAN_PROXY})&#96; };
  }
  return { hopLe: true, lyDo: 'dat' };
}

function chayProxy(danhSach, soRequest) {
  const loi = danhSach.length &gt; GIOI_HAN_PROXY;
  return { ok: loi ? 0 : soRequest, loi5xx: loi ? soRequest : 0 };
}

const tepBinhThuong = sinhTepCauHinh(false);
const tepLoi = sinhTepCauHinh(true);
console.log('=== MO PHONG: DAY CAU HINH LOI (240 MUC &gt; GIOI HAN 200) ===');

<span class="tok-comment">// Step 0: Validate the normal 120-entry config file</span>
const kiemThuong = kiemHopLeCauHinh(tepBinhThuong);
console.log(&#96;0) Kiem tep binh thuong (&#36;{tepBinhThuong.length} muc) : &#36;{kiemThuong.hopLe ? 'HOP LE' : 'BI CHAN'} (&#36;{kiemThuong.lyDo})&#96;);

const cach1 = chayProxy(tepLoi, TONG_REQUEST);
console.log(&#96;1) Day thang 100% khong kiem : OK=&#36;{cach1.ok} | 5xx=&#36;{cach1.loi5xx} (&#36;{((cach1.loi5xx / TONG_REQUEST) * 100).toFixed(1)}% nguoi dung bi anh huong)&#96;);

const phanCanary = Math.round(TONG_REQUEST * 0.01);
const kqCanary = chayProxy(tepLoi, phanCanary);
const tyLeLoiCanary = (kqCanary.loi5xx / phanCanary) * 100;
const conLai = TONG_REQUEST - phanCanary;
console.log(&#96;2) Canary 1% co dung tu dong : canary loi &#36;{tyLeLoiCanary.toFixed(1)}% &gt; nguong 1% -&gt; DUNG &amp; LUI BAN | tong 5xx=&#36;{kqCanary.loi5xx} (&#36;{((kqCanary.loi5xx / TONG_REQUEST) * 100).toFixed(1)}% nguoi dung), &#36;{conLai} request an toan&#96;);

const kiem = kiemHopLeCauHinh(tepLoi);
console.log(&#96;3) Co validator truoc phat   : &#36;{kiem.hopLe ? 'CHO QUA' : 'CHAN TU CUA'} (&#36;{kiem.lyDo}) -&gt; tong 5xx=0 (0.0% nguoi dung bi anh huong)&#96;);</code></pre>
<div class="out">=== MO PHONG: DAY CAU HINH LOI (240 MUC &gt; GIOI HAN 200) ===
0) Kiem tep binh thuong (120 muc) : HOP LE (dat)
1) Day thang 100% khong kiem : OK=0 | 5xx=10000 (100.0% nguoi dung bi anh huong)
2) Canary 1% co dung tu dong : canary loi 100.0% &gt; nguong 1% -&gt; DUNG &amp; LUI BAN | tong 5xx=100 (1.0% nguoi dung), 9900 request an toan
3) Co validator truoc phat   : CHAN TU CUA (so muc (240) vuot gioi han proxy (200)) -&gt; tong 5xx=0 (0.0% nguoi dung bi anh huong)</div>
<p><em>(Simulation output on macOS arm64, Node 26.8.1 — deterministic on every machine.)</em></p>
<p>Notice the trade-off behind this decision: adding a validator and a 1% canary stage (baking for 5–10 minutes before moving to 10% → 100%) slows down emergency config propagation slightly, and requires maintaining two versions in parallel during rollout. In exchange, it caps the blast radius from <strong>100% of users</strong> down to <strong>1%</strong> (or <strong>0%</strong> when the validator catches it). Only when a genuine active security bleed demands instant global mitigation do teams use an audited emergency bypass — and even then, size and schema bounds stay enforced.</p>

<p><strong>The attacker's perspective — why sloppy operations is an open door.</strong> Attackers rarely need exotic zero-day exploits when operational hygiene is weak. They scan for end-of-life runtimes and unpatched packages (Chapter 8, Chapter 10), probe exposed origin IPs behind Cloudflare to bypass WAF rules (Lesson 8.2), flood un-rate-limited flash-sale or login endpoints with bots (Chapter 3), or harvest leaked API keys from forgotten staging environments and logs (Chapter 7). Good operations defends against both accidental human error <em>and</em> deliberate abuse using the same disciplined mechanisms: least privilege, automated patching, secret rotation, edge rate limits, and tamper-evident audit logs.</p>

<h3>How this course differs from System Design, Incident Response, and Load Testing</h3>
<p>Four upper-level courses on <code>cuongthai.com</code> tackle large systems from four distinct angles. Keeping their boundaries sharp prevents confusion and tells you exactly where to look for each question:</p>
<table>
  <thead>
    <tr><th>Course</th><th>Core question</th><th>Deliverable</th><th>Status &amp; link</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>System Design</strong></td><td>"What architecture should we <em>design</em> before building?"</td><td>Diagrams, capacity estimates, storage/cache/queue trade-offs on paper</td><td>Available — <a href="/courses/system-design">System Design in Practice</a></td></tr>
    <tr><td><strong>Performance &amp; Load Testing</strong></td><td>"How do we <em>measure</em> throughput, latency, and bottlenecks?"</td><td>Load scripts, flamegraphs, profiling reports</td><td>Upcoming — <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a></td></tr>
    <tr><td><strong>Incident Response</strong></td><td>"What is the <em>human process</em> when production is already on fire?"</td><td>On-call rotations, SEV matrix, incident commander roles, blameless postmortem workflow</td><td>Upcoming — <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a></td></tr>
    <tr><td><strong>Operating Systems at Scale (this course)</strong></td><td>"What <em>operational mechanisms</em> keep the system alive every day?"</td><td>SLOs/error budgets, peak playbooks, zero-downtime deploys &amp; migrations, DB failover, timed PITR drills, data protection, upgrades, chaos tests</td><td>You are here</td></tr>
  </tbody>
</table>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">System Design — Start here (1/2)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-0-5-bat-dau-tai-day">Deploy to VPS — Start here (1/2)</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-0-8-bat-dau-tai-day">Observability &amp; Monitoring — Start here (1/2)</a>: how to design multi-stage architectures on paper, how to put a single web app onto a VPS with zero-downtime swaps, and how metrics, logs, and traces work on one server. This course does <strong>not</strong> repeat those foundations — whenever a topic overlaps, we link back and go straight into operating at large scale with real measurements.</p></div>

<h3>Prerequisites and your course map on cuongthai.com</h3>
<p>Every new operational concept in this course is explained from scratch when it appears, so you never hit a mystery wall. Still, because this is the <strong>operations capstone</strong>, you will get the most out of it if you have already deployed at least one web app with PostgreSQL onto a server.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Core prerequisites (already available)</div><div class="lz-nsub"><a href="/courses/linux-bash">Linux &amp; Bash</a>, <a href="/courses/docker">Docker</a>, <a href="/courses/deploy-vps">Deploy to VPS</a>, <a href="/courses/postgresql">PostgreSQL</a>, and <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Strongly recommended companions (already available)</div><div class="lz-nsub"><a href="/courses/redis">Redis</a>, <a href="/courses/nginx">Nginx</a>, <a href="/courses/web-security">Web Security</a>, <a href="/courses/log-tu-a-den-z">Logs A–Z</a>, <a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a>, <a href="/courses/api-design">API Design</a>, <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>, and <a href="/courses/system-design">System Design</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Study alongside or right after (upcoming tracks)</div><div class="lz-nsub">You will go deeper into human incident workflows in <a href="/courses/incident-response">Incident Response</a>, benchmarking tools in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>, and specialised infrastructure in <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/ddos-protection">DDoS Protection</a>, <a href="/courses/kafka">Apache Kafka</a>, and <a href="/courses/background-jobs">Background Jobs</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Career roadmaps that include this course</div><div class="lz-nsub">Fits directly into <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/system-design">System Design</a>, <a href="/roadmap/cloud-architect">Cloud Architect</a>, and <a href="/roadmap/nodejs">Node.js</a>.</div></div></div>
</div>

<h3>What you can do after this course — and how companies actually run</h3>
<p>Finishing this course prepares you for real production responsibilities across four roles: <strong>Backend Engineer owning production</strong> (especially Node.js/TypeScript or Java/Spring Boot teams), <strong>Site Reliability Engineer (SRE)</strong>, <strong>DevOps / Platform Engineer</strong>, and <strong>Database Reliability Engineer (DBRE)</strong>. Whether you are preparing for your FPT Software OJT internship or a junior-to-mid backend role, you will be able to speak from real numbers you measured yourself rather than memorised buzzwords.</p>
<p>Beyond availability and performance, this course also addresses personal data protection for operators: <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">Chapter 7</a> teaches personal data mapping, encryption, least-privilege roles, audit logs, and breach-notification readiness under Vietnam's <strong>Personal Data Protection Law 91/2025/QH15</strong> and <strong>Decree 356/2025/ND-CP</strong> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-5-phap-ly">Lesson 7.5</a> — always read the official legal text; this is technical operations guidance, <em>not legal advice</em>).</p>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>Signed SLO and error-budget policies:</strong> product managers and engineering leads sign a short document agreeing on what happens when the monthly error budget runs out (for example: freeze risky feature launches, focus on reliability, while still allowing urgent security patches).</li>
  <li><strong>Quarterly capacity reviews and peak-day checklists:</strong> before big events (11/11 flash sale, semester registration, year-end payroll), teams forecast peak-to-average ratios, run load tests, pre-warm caches, pre-scale nodes, freeze unrelated deploys, and staff a war room.</li>
  <li><strong>Gated deploys and migration reviews:</strong> code and config roll out via canary stages (1% → 10% → 100%) with automated SLI stop criteria; database migrations are reviewed for lock impact and must set <code>lock_timeout</code>.</li>
  <li><strong>Scheduled DR drills and game days:</strong> backup restores are timed on a calendar (not assumed to work), software end-of-life dates sit on an annual upgrade roadmap, and teams run controlled game days to practice failing over and rotating leaked keys.</li>
</ul>

<h3>Course-long project: operate LabFlow like a real product</h3>
<p>Operations cannot be learned by reading. From Section 0 to Chapter 13, you will run a single continuous project: <strong>operating LabFlow</strong> — the FPTU university lab-booking, equipment-borrowing, and IoT-monitoring platform. Every chapter adds one concrete <strong>operations milestone</strong> to your project, culminating in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Chapter 13</a> where you run a simulated semester registration peak, execute a timed incident drill, and defend your postmortem and operations report.</p>
<p><strong>Experiment 4 — Touch real PostgreSQL for LabFlow right now.</strong> Unlike toy slides, our labs run real PostgreSQL and Redis locally. The reference script <code>chay/vhl-0-8-bat-dau-tai-day/03-kiem-tra-pg-thuc-te.mjs</code> uses the course authoring helper <code>../../cong-cu/pg-tam.mjs</code> to boot a disposable PostgreSQL cluster on port <code>19803</code>, create LabFlow's <code>lab_bookings</code> table, insert sample bookings, and read the first vital signs every operator checks (version, row count, database size, active connections) before shutting down cleanly. <em>(Note: because <code>pg-tam.mjs</code> is an internal authoring helper, treat this script as a reference output preview; you can run the standalone <code>psql</code> commands right below on your own PostgreSQL, and we build your full local LabFlow environment step by step in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>.)</em></p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-kiem-tra-pg-thuc-te.mjs — Boot a real local PostgreSQL for LabFlow mini and read basic health metrics.</span>
import { batPgTam } from '../../cong-cu/pg-tam.mjs';

const timerThoat = setTimeout(() =&gt; process.exit(1), 20000);
timerThoat.unref();

const pg = await batPgTam(19803);
try {
  pg.psql(&#96;
    CREATE TABLE lab_bookings (
      id serial PRIMARY KEY,
      student_code text NOT NULL,
      room_code text NOT NULL,
      slot_label text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    INSERT INTO lab_bookings (student_code, room_code, slot_label) VALUES
      ('SE180001', 'LAB-A201', '2026-09-07 07:30'),
      ('SE180002', 'LAB-A201', '2026-09-07 09:30'),
      ('SE180003', 'LAB-B104', '2026-09-07 13:00');
  &#96;);

  const phienBan = pg.psql('SHOW server_version;');
  const soDong = pg.psql('SELECT count(*) FROM lab_bookings;');
  const kichThuoc = pg.psql("SELECT pg_size_pretty(pg_database_size('postgres'));");
  const ketNoi = pg.psql(
    "SELECT state, count(*) FROM pg_stat_activity WHERE datname = 'postgres' GROUP BY state ORDER BY state;"
  );

  console.log('=== LABFLOW MINI - KIEM TRA VAN HANH POSTGRESQL THAT ===');
  console.log(&#96;Cong TCP cuc bo : 127.0.0.1:&#36;{pg.port}&#96;);
  console.log(&#96;Phien ban PG    : &#36;{phienBan}&#96;);
  console.log(&#96;So luot dat lab : &#36;{soDong} dong trong lab_bookings&#96;);
  console.log(&#96;Kich thuoc DB   : &#36;{kichThuoc}&#96;);
  console.log(&#96;Ket noi hien co : &#36;{ketNoi.replace(/&#92;n/g, ', ')}&#96;);
} finally {
  await pg.tat();
}</code></pre>
<div class="out">=== LABFLOW MINI - KIEM TRA VAN HANH POSTGRESQL THAT ===
Cong TCP cuc bo : 127.0.0.1:19803
Phien ban PG    : 14.19 (Homebrew)
So luot dat lab : 3 dong trong lab_bookings
Kich thuoc DB   : 8817 kB
Ket noi hien co : active|1</div>
<p><em>(Measured on authoring machine: macOS arm64, Node 26.8.1, PostgreSQL 14.19 — version string and exact kB size on your machine will reflect your installed PostgreSQL.)</em></p>
<p><strong>Standalone version for your own machine (no helper file needed):</strong> if PostgreSQL is already running locally, run the exact same four checks directly with <code>createdb</code> and <code>psql</code> (add <code>-U postgres -h 127.0.0.1</code> if your local install requires a user or TCP host):</p>
<pre><code class="language-bash"><span class="tok-comment"># Run the exact same 4 LabFlow checks against your local PostgreSQL</span>
createdb labflow_test
psql -d labflow_test -c "CREATE TABLE lab_bookings (id serial PRIMARY KEY, student_code text NOT NULL, room_code text NOT NULL, slot_label text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()); INSERT INTO lab_bookings (student_code, room_code, slot_label) VALUES ('SE180001', 'LAB-A201', '2026-09-07 07:30'), ('SE180002', 'LAB-A201', '2026-09-07 09:30'), ('SE180003', 'LAB-B104', '2026-09-07 13:00');"
psql -d labflow_test -c "SHOW server_version;"
psql -d labflow_test -c "SELECT count(*) FROM lab_bookings;"
psql -d labflow_test -c "SELECT pg_size_pretty(pg_database_size('labflow_test'));"
psql -d labflow_test -c "SELECT state, count(*) FROM pg_stat_activity WHERE datname = 'labflow_test' GROUP BY state ORDER BY state;"
dropdb labflow_test</code></pre>

<p><strong>What you will deliver across the milestones:</strong> Ch 1 SLOs &amp; dependency table → Ch 2 capacity &amp; cost plan → Ch 3 registration-day peak defense → Ch 4 zero-downtime canary deploy &amp; safe migration → Ch 5 streaming replica &amp; timed failover → Ch 6 WAL archiving, PITR &amp; timed DR drill → Ch 7 personal data map, column encryption &amp; least-privilege roles → Ch 8 patching schedule &amp; access hygiene → Ch 9 standard golden-signal dashboard → Ch 10 major PG/Node upgrade plan → Ch 11 controlled chaos experiment → Ch 12 real-world outage postmortem analysis applied to LabFlow → Ch 13 live capstone peak, timed drill &amp; postmortem defense.</p>
<p><strong>Choose your capstone project topic (LabFlow or one of 4 variants, plus custom):</strong></p>
<table>
  <thead>
    <tr><th>Option</th><th>System to operate</th><th>Signature peak &amp; risk profile</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow (default track)</strong></td><td>University lab booking, equipment lending, and IoT room sensors</td><td>Midnight semester registration spike; student ID/phone personal data; zero double-booking</td></tr>
    <tr><td><strong>2. FlashCart</strong></td><td>Student marketplace running scheduled 00:00 flash sales</td><td>Extreme burst writes on limited stock (Redis atomic reserve); retry storms and bots</td></tr>
    <tr><td><strong>3. ExamHub</strong></td><td>Online assignment submission and grade portal</td><td>Hard deadline surge in the final 10 minutes; strict data integrity and audit trails</td></tr>
    <tr><td><strong>4. ClinicQueue</strong></td><td>Neighbourhood clinic appointment and medical-record portal</td><td>Sensitive personal health data (strict encryption, least privilege, breach notification readiness)</td></tr>
    <tr><td><strong>5. TicketBox Mini</strong></td><td>Campus concert and club event ticketing</td><td>Burst ticket drops (Ticketmaster-style); virtual waiting room and edge rate limiting</td></tr>
    <tr><td><strong>6. Custom topic (your own product)</strong></td><td>Your real SWP391 project, internship service, or personal site (like <code>cuongthai.com</code>)</td><td>Must have at least 1 web API, 1 relational DB, 1 peak scenario, and 1 personal-data table</td></tr>
  </tbody>
</table>
<div class="callout ok"><p><strong>Action before moving on:</strong> pick one of the five suggested systems above (or define your custom system) and <strong>register your capstone project topic</strong> right below so every chapter milestone builds directly onto your own operations portfolio.</p></div>

<h3>🧯 If it breaks at peak hour</h3>
<p><strong>Scenario:</strong> It is 20:00 on semester registration night for LabFlow (or peak evening traffic on <code>cuongthai.com</code>). Five minutes after a routine deploy, students report that booking pages return <strong>502 Bad Gateway</strong> and errors spike across your dashboard. Follow this exact order:</p>
<ol>
  <li><strong>Stop the bleeding first — roll back immediately:</strong> do <em>not</em> spend 20 minutes SSHing in to debug why the new image crashed while users are staring at 502s. Switch traffic back to the last known-good image/commit (or flip the kill switch if a specific feature flag triggered it).</li>
  <li><strong>Verify recovery with real SLIs, not guesses:</strong> check HTTP 5xx rate, p99 latency, and smoke-test the core booking endpoint to confirm live users are served cleanly again.</li>
  <li><strong>Preserve evidence and inspect the most recent change:</strong> collect container exit codes (for example, crash-loop or OOM <code>exit 137</code>), recent logs, and the exact diff of code/config/Dockerfile that went out before the spike.</li>
  <li><strong>Turn the lesson into a guardrail:</strong> write a short blameless timeline and add an automated gate (smoke test, config validator, or staged canary) so the same mistake cannot reach 100% of users again.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — debugging live on production instead of rolling back first.</strong> When an outage hits right after a deploy, junior developers often feel embarrassed to roll back and try to "fix forward" directly on the server. Every minute spent guessing burns your monthly error budget and risks making a bad state worse (especially near a database). Rule of thumb: <strong>restore service first, investigate root cause second</strong> — always keep the previous known-good image ready to start in seconds.</p></div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "Your app works on your laptop and on a single VPS. What changes when 10,000 users click at the same second?"</strong><br>
  <em>Sample answer:</em> A single instance hits CPU, memory, or database connection limits; retrying clients multiply load; and un-drained deploys drop in-flight requests. You add caching/CDN at the edge, connection pooling, graceful shutdown on <code>SIGTERM</code>, rate limits/load shedding, and measure p99 latency and error rate instead of guessing.<br>
  <em>Follow-up "why":</em> "Why isn't average latency enough to tell if users are happy?" (Because a fast average can hide 1% of users waiting 10 seconds and timing out.)<br>
  <em>Common mistake:</em> Saying "just buy a bigger server" or listing buzzwords ("Kubernetes, Kafka") without explaining what bottleneck they actually relieve.</li>
  <li><strong>1–2 years — "How do you deploy new code and a database migration without downtime?"</strong><br>
  <em>Sample answer:</em> Run at least two stateless app instances behind a load balancer, implement graceful shutdown (stop accepting new connections, finish in-flight requests within a drain timeout), roll out via rolling/blue-green or canary stages with health checks and automatic rollback criteria. For the database, use expand-and-contract migrations, avoid table-locking <code>ALTER</code>s, set <code>lock_timeout</code>, and create indexes with <code>CREATE INDEX CONCURRENTLY</code>.<br>
  <em>Follow-up "why":</em> "Why can a fast <code>ALTER TABLE</code> still freeze your whole API under load?" (Because waiting for an <code>ACCESS EXCLUSIVE</code> lock queues every subsequent read and write behind it — covered hands-on in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-4-migration">Lesson 4.4</a>.)<br>
  <em>Common mistake:</em> Forgetting database compatibility when old and new app versions run side by side during rollout.</li>
  <li><strong>3+ years — "What are your system's RPO and RTO, and how do you know your backups actually work?"</strong><br>
  <em>Sample answer:</em> RPO (maximum acceptable data loss in time) and RTO (maximum acceptable recovery time) must be tied to measured restore throughput — not wishful numbers. Continuous WAL archiving + off-host base backups give a small RPO, and the <em>only</em> proof they work is scheduled, timed restore drills that verify row counts, latest records, and app boot (remember GitLab 2017's silent backup failures).<br>
  <em>Follow-up "why":</em> "Why do you still need backups if you already have a streaming read replica?" (Because an accidental <code>DELETE</code> or <code>DROP TABLE</code> replicates to the replica in milliseconds.)<br>
  <em>Common mistake:</em> Claiming "we have nightly cron dumps so we're safe" without ever measuring restore time or checking if the dump file is readable.</li>
</ol>

<h3>📚 Full references</h3>
<p>Everything in this course is grounded in official engineering handbooks and verified postmortems. Two classic printed books worth keeping on your desk (titles and authors only): <strong><em>Release It!</em></strong> (Michael Nygard) for stability patterns like timeouts, circuit breakers, and bulkheads, and <strong><em>Database Reliability Engineering</em></strong> (Laine Campbell &amp; Charity Majors) for running production databases. All official free online handbooks and primary outage postmortems are linked in the source cards at the end of this lesson.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/vhl-0-8-bat-dau-tai-day/01-so-chin-va-phu-thuoc.mjs</code> on your machine. Change the chain length from 4 layers to 6 layers (all at 99.9%) and record how many hours of downtime per 30 days the combined system drops to.</li>
    <li>Run <code>node chay/vhl-0-8-bat-dau-tai-day/02-sua-duong-bang-khi-bay.mjs</code> and observe the difference between hard kill (A) and graceful shutdown (B). Then change the handler processing time from <code>200</code> ms to <code>400</code> ms and see how both dropped requests (A) and drain time (B) change.</li>
    <li>Run <code>node chay/vhl-0-8-bat-dau-tai-day/04-mo-phong-chot-cau-hinh.mjs</code> and confirm line <code>0)</code> marks the normal 120-entry file <code>HOP LE</code> while line <code>3)</code> blocks the 240-entry file. Then lower <code>GIOI_HAN_PROXY</code> from <code>200</code> to <code>100</code> and re-run to verify the validator catches even the 120-entry file at the gate before it can reach users.</li>
    <li>If PostgreSQL is already installed on your machine, run the standalone <code>createdb</code> / <code>psql</code> / <code>dropdb</code> block from Experiment 4 to confirm your local PostgreSQL is ready (do not run <code>03-kiem-tra-pg-thuc-te.mjs</code> standalone without <code>pg-tam.mjs</code>; the full runnable LabFlow setup is built in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>).</li>
    <li>Pick your capstone project topic (LabFlow, one of the four variants, or your own app) and write three lines in your notes: (a) what your peak event is, (b) what personal data you store, and (c) which single outage would hurt your users most.</li>
  </ol>
  <p><strong>Done when:</strong> you have run scripts 01, 02, and 04 with zero dropped requests in Scenario B of script 02 and seen line <code>0)</code> of script 04 flip to <code>BI CHAN</code> at limit <code>100</code>, verified local PostgreSQL via <code>psql</code> (or noted to install it in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>), and registered your capstone topic.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SRE (Site Reliability Engineering)</span><span class="v">Applying software engineering to operations — founded at Google in 2003, anchored on SLOs, error budgets, and reducing manual toil.</span></div>
  <div class="kv"><span class="k">DevOps</span><span class="v">A cultural and technical practice (popularised from DevOpsDays 2009) uniting development and operations through automation and shared ownership.</span></div>
  <div class="kv"><span class="k">Platform Engineering</span><span class="v">Building internal self-service "golden paths" so product teams deploy, monitor, and secure services safely by default.</span></div>
  <div class="kv"><span class="k">SLO (Service Level Objective)</span><span class="v">A concrete, measurable reliability target (such as 99.9% of booking requests succeeding within 300 ms over 30 days).</span></div>
  <div class="kv"><span class="k">Error budget</span><span class="v">The allowed amount of unreliability (<code>1 - SLO</code>, e.g., 43.2 minutes per 30 days at 99.9%) used to decide when to ship fast vs focus on stability.</span></div>
  <div class="kv"><span class="k">Graceful shutdown</span><span class="v">Stopping new connections while letting in-flight requests finish cleanly before exiting a process during a deploy.</span></div>
  <div class="kv"><span class="k">Staged rollout / Canary</span><span class="v">Shipping a code or config change to a tiny slice of traffic (e.g., 1%) first and halting automatically if error metrics breach a threshold.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Operating a large system is like running an airport: planes must keep taking off even while you repair runways, handle holiday surges, and drill emergencies.</li>
  <li>Every extra "nine" of availability shrinks your monthly error budget tenfold (43.2 minutes at 99.9% down to 4.32 minutes at 99.99%), and components wired in series multiply their failure risk.</li>
  <li>The field evolved from manual Sysadmins → Google SRE (2003) → DevOps (2009) → Chaos Engineering (2010–2011) → Platform Engineering (2020s) to handle growing scale without human burnout.</li>
  <li>Major outages at Meta (10/2021), CrowdStrike (07/2024), AWS us-east-1 (10/2025, 12/2021), and Cloudflare (11/2025) share the same roots as small-VPS failures on <code>cuongthai.com</code>: unvalidated changes, missing staged rollouts, unchecked automation, and circular dependencies.</li>
  <li>System Design designs on paper, Load Testing measures performance, Incident Response governs human crisis workflow, and this course builds the daily operational mechanisms that keep production alive.</li>
  <li>You will put every chapter into practice on one continuous capstone project — operating LabFlow (or your chosen variant) — right up to a timed peak-load drill and postmortem in Chapter 13.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google — Site Reliability Engineering (2016)</span><span class="lc-sub">The foundational free SRE handbook: SLOs, error budgets, eliminating toil, monitoring, and release engineering.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Google — The Site Reliability Workbook (2018): Alerting on SLOs</span><span class="lc-sub">Practical companion showing how to implement SLOs, error-budget policies, and multi-window burn-rate alerts.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Official cloud reliability framework covering foundations, workload architecture, change management, and failure recovery.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛟</span>
  <span class="lc-body"><span class="lc-title">AWS Whitepaper — Disaster Recovery Options in the Cloud</span><span class="lc-sub">Defines the four DR tiers (backup &amp; restore, pilot light, warm standby, multi-site active/active) with RPO/RTO trade-offs.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Deep engineering articles by Amazon principal engineers on timeouts, retries with jitter, overload control, and safe deployments.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/high-availability.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — High Availability, Load Balancing &amp; Replication</span><span class="lc-sub">Official reference for streaming replication, failover, continuous archiving, routine vacuuming, and pg_upgrade.</span></span>
</a>
<a class="link-card" href="https://principlesofchaos.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Principles of Chaos Engineering</span><span class="lc-sub">The concise manifesto on steady-state hypotheses, real-world fault injection, and minimising blast radius.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage (2021)</span><span class="lc-sub">Official postmortem explaining the backbone command, audit bug, BGP DNS withdrawal, and circular dependency.</span></span>
</a>
<a class="link-card" href="https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft Blog — Helping our customers through the CrowdStrike outage (07/2024)</span><span class="lc-sub">Official Microsoft report estimating 8.5 million affected Windows devices and emphasizing safe staged updates.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/101925/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">AWS — Summary of the Amazon DynamoDB Service Disruption in us-east-1 (10/2025)</span><span class="lc-sub">Official root-cause summary detailing the DNS Enactor race condition and cascading regional service impact.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage</span><span class="lc-sub">Official postmortem on the doubled ClickHouse feature file exceeding the 200-feature limit in the FL2 proxy.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages (2023)</span><span class="lc-sub">A real-world example of large-scale operations done right: migrating 177 Cassandra nodes to 72 ScyllaDB nodes smoothly.</span></span>
</a>
<p class="note-ct"><strong>Next:</strong> <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-9-bat-dau-hoc-xong">Start here (2/2)</a> — what breaks when teams skip operations, the full 13-chapter map, and a weekly study rhythm that sticks.</p>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Vận hành ở quy mô lớn</span>
<h2>Giữ một hệ thống triệu người dùng sống sót là vận hành cả một sân bay, không phải chỉ lắp xong chiếc máy bay</h2>
<p class="lead">Viết một ứng dụng chạy xanh trên laptop rồi đưa lên một chiếc VPS mới chỉ là nửa đầu câu chuyện. Ngay khoảnh khắc người dùng thật phụ thuộc vào dịch vụ của bạn từng phút một, một ngành kỹ thuật khác bắt đầu: giữ hệ thống đứng vững lúc đỉnh tải, thay đổi mã và cơ sở dữ liệu mà không làm rớt request, bảo vệ dữ liệu người dùng và phục hồi có bấm giờ khi phần cứng hay nhà cung cấp gặp sự cố. Trong bài mở đầu này, bạn sẽ hiểu vận hành hệ thống lớn bằng lời đời thường, lịch sử hình thành từ sysadmin tới SRE và platform engineering, những bài học đắt giá từ các ngày Internet đứng hình, ranh giới với System Design / Incident Response / Load Testing, và dự án LabFlow bạn sẽ tự tay vận hành xuyên suốt 13 chương.</p>
<p>Đây là phần 1/2 ở cửa vào khoá học. Phần 2/2 (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-9-bat-dau-hoc-xong">Bắt đầu tại đây (2/2)</a>) đi thẳng vào những gì hỏng khi thiếu kỹ năng vận hành, bản đồ chi tiết 13 chương và nhịp học hằng tuần. Ngay sau đó, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a> dựng phòng lab vận hành ngay trên máy bạn (Node nhiều tiến trình, PostgreSQL chính + bản sao, Redis, máy tạo tải) và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">Bài 0.2</a> mổ xẻ sản phẩm LabFlow mà chúng ta sẽ nuôi suốt khoá.</p>

<h3>Vận hành hệ thống lớn bằng lời đời thường: vận hành một sân bay</h3>
<p>Hãy hình dung một sân bay quốc tế đông khách. Cứ hai phút lại có một chuyến bay cất cánh hoặc hạ cánh, bất kể mưa nắng. Giờ giả sử đường băng số 1 bị nứt cần trải lại nhựa, một trạm biến áp nhảy cầu dao, hoặc dịp Tết lượng khách tăng vọt gấp đôi chỉ sau một đêm. Bạn <strong>không thể</strong> treo tấm biển "Sân bay tạm nghỉ 2 ngày để sửa, thứ Hai mở lại". Bạn phải chuyển máy bay sang đường băng dự phòng, điều phối giãn nhịp hạ cánh từ trên không, kiểm máy phát điện dự phòng trước khi bão tới, và diễn tập cứu hoả lúc trời còn quang.</p>
<p><strong>Vận hành hệ thống lớn</strong> (large-scale operations) chính là công việc đó cho phần mềm. Ở một đồ án sinh viên, "chạy được" nghĩa là API trả 200 OK khi ba bạn cùng nhóm bấm thử trước giờ chấm. Nhưng khi phục vụ hàng trăm nghìn hay hàng triệu người dùng — như bảng tin mạng xã hội, ứng dụng nhắn tin, giỏ hàng Shopee lúc 0 giờ flash sale hay cổng đăng ký tín chỉ/phòng lab đầu kỳ — "chạy bền" nghĩa là bốn cam kết phải đúng <em>cùng một lúc</em>:</p>
<ul>
  <li><strong>Đứng vững khi đỉnh tải ập tới</strong> — lưu lượng nhảy vọt gấp nhiều lần trong vài giây nhưng luồng lõi vẫn sống thay vì sập dây chuyền vì bão thử lại (retry storm).</li>
  <li><strong>Không lag ở phần đuôi</strong> — độ trễ p99 (1% lượt gọi chậm nhất) vẫn nằm trong ngưỡng cam kết với người dùng, không tự ru ngủ bằng con số trung bình đẹp mắt.</li>
  <li><strong>Thay đổi mà người dùng không hay biết</strong> — deploy (triển khai) bản mới, sửa cấu trúc CSDL (migration), xoay khoá bí mật, nâng cấp phiên bản lớn của PostgreSQL hay Node diễn ra mà không cắt ngang request đang chạy và không khoá cứng bảng.</li>
  <li><strong>Dữ liệu không mất và không lộ</strong> — bản sao lưu được kiểm chứng bằng diễn tập phục hồi có bấm giờ, độ trễ bản sao được theo dõi, còn dữ liệu cá nhân được lập bản đồ, mã hoá, phân quyền tối thiểu và ghi nhật ký kiểm toán.</li>
</ul>
<p>Mỗi cú chạm trên điện thoại người dùng đi qua cả một chồng tầng từ ngoài biên vào tận đĩa cứng. Làm vận hành nghĩa là nắm mạch máu của <em>mọi</em> tầng và mọi mối nối giữa chúng:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Biên mạng (CDN / WAF / DNS)</span><span class="lz-v">Gánh tệp tĩnh, chặn lưu lượng xấu và điều hướng người dùng tới máy chủ khoẻ mạnh trước khi tải kịp chạm vào hệ thống gốc.</span></div>
  <div class="lz-layer"><span class="lz-k">Reverse Proxy / Cân bằng tải</span><span class="lz-v">Kết thúc TLS, rải lưu lượng sang nhiều máy ứng dụng, đặt timeout (hạn chờ) và rút cạn kết nối khỏi máy cũ lúc deploy.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng ứng dụng (Node.js)</span><span class="lz-v">Xử lý nghiệp vụ không giữ trạng thái (stateless), giới hạn đồng thời, bỏ bớt tải nhanh khi quá ngưỡng và tắt êm khi nhận <code>SIGTERM</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ đệm &amp; Hàng đợi (Redis)</span><span class="lz-v">Che chắn cho CSDL khỏi các lượt đọc lặp lại và làm phẳng đỉnh ghi bằng hàng đợi; chống bán quá tồn kho nhờ giữ chỗ nguyên tử (Lua/<code>DECR</code>) kết hợp ràng buộc ở CSDL (Chương 3).</span></div>
  <div class="lz-layer"><span class="lz-k">CSDL Chính + Bản sao (PostgreSQL)</span><span class="lz-v">Nơi giữ nguồn sự thật; cần connection pool (hồ kết nối), migration an toàn, chăm autovacuum, theo dõi độ trễ bản sao và chuyển dự phòng (failover) đã tập trước.</span></div>
  <div class="lz-layer"><span class="lz-k">Sao lưu, Bí mật &amp; Quan sát</span><span class="lz-v">Lưu trữ WAL liên tục ra ngoài máy, bí mật xoay vòng nằm ngoài mã nguồn, và bảng theo dõi bốn tín hiệu vàng nối tới cảnh báo buộc hành động.</span></div>
</div>

<h3>Hai thí nghiệm chạy thật: phép tính "các số 9" và sửa đường băng lúc máy bay đang cất cánh</h3>
<p>Vận hành không phải khẩu hiệu — mọi quyết định đều đứng trên con số đo được. Trước khi đi tiếp vào lịch sử hay kiến trúc, hãy chạy hai chương trình Node.js ngắn gọn ngay trên máy bạn (Node 22+, Mac/Windows/Linux) để tự mắt thấy hai quy luật nền tảng.</p>
<p><strong>Thí nghiệm 1 — Mỗi "số 9" và chuỗi phụ thuộc nối tiếp thật sự trả giá bao nhiêu?</strong> Độ sẵn sàng (availability) thường được viết bằng tỷ lệ phần trăm thời gian hoặc request thành công, như <strong>99,9%</strong> ("ba số 9") hay <strong>99,99%</strong> ("bốn số 9"). Giờ hãy xếp 4 thành phần nối tiếp trên một hệ thống web (biên mạng/nginx → App → PostgreSQL → Redis): cả bốn phải cùng sống thì request mới thành công, nên xác suất sống bị <em>nhân</em> lại với nhau. (Ở đây giả sử Redis là phụ thuộc cứng trên luồng này; nếu app có đường lùi về CSDL khi Redis chết thì nó không nằm trong chuỗi nối tiếp — xem kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Bài 1.1</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Bài 1.4</a>.) Ngược lại, đặt 2 máy App độc lập chạy song song thì chỉ hỏng khi <em>cả hai</em> cùng chết. Chạy tệp <code>chay/vhl-0-8-bat-dau-tai-day/01-so-chin-va-phu-thuoc.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-so-chin-va-phu-thuoc.mjs — Tính phút được phép hỏng theo SLO và ảnh hưởng phụ thuộc nối tiếp/song song.</span>
const PHUT_30_NGAY = 30 * 24 * 60;
const PHUT_365_NGAY = 365 * 24 * 60;

function formatThoiGian(phut) {
  if (phut &gt;= 60) return &#96;&#36;{(phut / 60).toFixed(2)} giờ (&#36;{phut.toFixed(1)} phút)&#96;;
  if (phut &gt;= 1) return &#96;&#36;{phut.toFixed(2)} phút&#96;;
  return &#96;&#36;{(phut * 60).toFixed(1)} giây&#96;;
}

console.log('=== BANG THOI GIAN DUOC PHEP HONG THEO MUC SAN SANG ===');
for (const slo of [0.99, 0.999, 0.9995, 0.9999, 0.99999]) {
  const tyLeLoi = 1 - slo;
  const p30 = PHUT_30_NGAY * tyLeLoi;
  const p365 = PHUT_365_NGAY * tyLeLoi;
  const ten = (slo * 100).toFixed(3).replace(/&#92;.?0+&#36;/, '') + '%';
  console.log(
    &#96;&#36;{ten.padEnd(8)} | 30 ngay: &#36;{formatThoiGian(p30).padEnd(24)} | 365 ngay: &#36;{formatThoiGian(p365)}&#96;
  );
}

console.log('&#92;n=== CHUOI PHU THUOC NOI TIEP VS DU PHONG SONG SONG ===');
const motTang = 0.999; <span class="tok-comment">// 99,9% mỗi thành phần</span>
const bonTangNoiTiep = Math.pow(motTang, 4); <span class="tok-comment">// Edge/nginx -&gt; App -&gt; PostgreSQL -&gt; Redis</span>
const haiNodeSongSong = 1 - Math.pow(1 - motTang, 2); <span class="tok-comment">// 2 node độc lập</span>

console.log(
  &#96;4 tang noi tiep (moi tang 99.9%) : &#36;{(bonTangNoiTiep * 100).toFixed(4)}% -&gt; hong &#36;{formatThoiGian(PHUT_30_NGAY * (1 - bonTangNoiTiep))}/30 ngay&#96;
);
console.log(
  &#96;2 node doc lap song song (99.9%) : &#36;{(haiNodeSongSong * 100).toFixed(4)}% -&gt; hong &#36;{formatThoiGian(PHUT_30_NGAY * (1 - haiNodeSongSong))}/30 ngay&#96;
);</code></pre>
<div class="out">=== BANG THOI GIAN DUOC PHEP HONG THEO MUC SAN SANG ===
99%      | 30 ngay: 7.20 giờ (432.0 phút)    | 365 ngay: 87.60 giờ (5256.0 phút)
99.9%    | 30 ngay: 43.20 phút               | 365 ngay: 8.76 giờ (525.6 phút)
99.95%   | 30 ngay: 21.60 phút               | 365 ngay: 4.38 giờ (262.8 phút)
99.99%   | 30 ngay: 4.32 phút                | 365 ngay: 52.56 phút
99.999%  | 30 ngay: 25.9 giây                | 365 ngay: 5.26 phút

=== CHUOI PHU THUOC NOI TIEP VS DU PHONG SONG SONG ===
4 tang noi tiep (moi tang 99.9%) : 99.6006% -&gt; hong 2.88 giờ (172.5 phút)/30 ngay
2 node doc lap song song (99.9%) : 99.9999% -&gt; hong 2.6 giây/30 ngay</div>
<p><em>(Phép tính chính xác, chạy trên máy soạn macOS arm64, Node 26.8.1 — máy bạn ra kết quả y hệt. Giả định: các thành phần hỏng độc lập; điểm hỏng chung như cả một VPS chết hay một tệp cấu hình lỗi đẩy cùng lúc lên mọi node sẽ phá vỡ giả định này — ta sẽ phân tích kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Bài 1.1</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Bài 1.4</a>.)</em></p>
<p>Hãy dừng 10 giây nhìn con số đó. Nhảy từ 99,9% (43,2 phút ngân sách lỗi mỗi tháng) lên 99,99% cắt quỹ thời gian được phép hỏng xuống chỉ còn <strong>4,32 phút mỗi tháng</strong> — chưa đủ thời gian cho một kỹ sư mở laptop đăng nhập xem bảng điều khiển. Bởi vậy, mỗi "số 9" thêm vào đòi hỏi một bước nhảy hẳn về cách vận hành (tự động chuyển dự phòng, tự động lùi bản, dự phòng nhiều vùng, trực 24/7) cùng chi phí tăng vọt. Và nhìn cái bẫy nối tiếp: bốn tầng 99,9% nối đuôi nhau kéo cả hệ thống tụt xuống <strong>99,60%</strong> (gần 2,9 giờ hỏng mỗi tháng).</p>

<p><strong>Thí nghiệm 2 — Sửa đường băng khi máy bay đang cất cánh.</strong> Khi bạn deploy bản mới cho API Node.js, nhiều request đặt phòng của người dùng đang chạy dở trong tiến trình cũ. Điều gì xảy ra nếu ta tắt tiến trình cũ ngay lập tức (tắt thô) so với ngừng nhận khách mới rồi đợi các request đang bay xử lý xong (tắt êm — graceful shutdown)? Tệp <code>chay/vhl-0-8-bat-dau-tai-day/02-sua-duong-bang-khi-bay.mjs</code> bật server HTTP thật trên cổng nội bộ <code>19801</code> và <code>19802</code>, bắn 10 request theo <strong>mô hình tải MỞ</strong> (cứ 30 ms gửi 1 request bất kể phản hồi, mỗi request xử lý 200 ms), rồi kích hoạt lệnh tắt đúng lúc có 6 request đang nằm trên đường băng:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-sua-duong-bang-khi-bay.mjs — So sánh tắt thô (rơi request đang bay) vs tắt êm (graceful shutdown).</span>
import http from 'node:http';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timerThoat = setTimeout(() =&gt; process.exit(1), 15000);
timerThoat.unref();

async function chayKichBan(ten, port, tatEm) {
  let dangXuLy = 0, daXong = 0, dangDong = false;
  const sockets = new Set();
  const server = http.createServer(async (req, res) =&gt; {
    if (dangDong) { res.writeHead(503, { Connection: 'close' }); res.end('draining'); return; }
    dangXuLy++;
    try {
      await sleep(200);
      if (!res.destroyed) {
        res.writeHead(200, { 'Content-Type': 'text/plain', Connection: 'close' });
        res.end('booked');
        daXong++;
      }
    } finally { dangXuLy--; }
  });
  server.on('connection', (sock) =&gt; { sockets.add(sock); sock.on('close', () =&gt; sockets.delete(sock)); });
  await new Promise((resolve) =&gt; server.listen(port, '127.0.0.1', resolve));

  let thanhCong = 0, loiMatKetNoi = 0;
  const cacYeuCau = [];
  try {
    for (let i = 1; i &lt;= 10; i++) {
      cacYeuCau.push(
        fetch(&#96;http://127.0.0.1:&#36;{port}/book?id=&#36;{i}&#96;)
          .then((r) =&gt; (r.status === 200 ? thanhCong++ : loiMatKetNoi++))
          .catch(() =&gt; { loiMatKetNoi++; })
      );
      await sleep(30);
    }
    const dangBayLucCat = dangXuLy;
    dangDong = true;
    const t0 = Date.now();
    if (!tatEm) {
      for (const s of sockets) s.destroy();
      console.log(&#96;[&#36;{ten}] Luc cat: &#36;{dangBayLucCat} request dang xu ly -&gt; pha ket noi ngay.&#96;);
    } else {
      console.log(&#96;[&#36;{ten}] Luc cat: &#36;{dangBayLucCat} request dang xu ly -&gt; ngung nhan moi, doi xu ly xong.&#96;);
    }
    const dongServerPromise = new Promise((r) =&gt; server.close(r));
    await Promise.all([...cacYeuCau, dongServerPromise]);
    console.log(
      &#96;[&#36;{ten}] Ket qua: 200 OK = &#36;{thanhCong}/10 | roi/dut ket noi = &#36;{loiMatKetNoi}/10 | thoi gian rut can = &#36;{Date.now() - t0} ms | server hoan tat = &#36;{daXong}&#96;
    );
  } finally {
    if (server.listening) { for (const s of sockets) s.destroy(); await new Promise((r) =&gt; server.close(r)); }
  }
}

console.log('=== DEMO: SUA DUONG BANG KHI MAY BAY DANG CAT CANH ===');
await chayKichBan('A - Tat tho (khong drain)', 19801, false);
await chayKichBan('B - Tat em (graceful shutdown)', 19802, true);</code></pre>
<div class="out">=== DEMO: SUA DUONG BANG KHI MAY BAY DANG CAT CANH ===
[A - Tat tho (khong drain)] Luc cat: 6 request dang xu ly -&gt; pha ket noi ngay.
[A - Tat tho (khong drain)] Ket qua: 200 OK = 4/10 | roi/dut ket noi = 6/10 | thoi gian rut can = 1 ms | server hoan tat = 4
[B - Tat em (graceful shutdown)] Luc cat: 6 request dang xu ly -&gt; ngung nhan moi, doi xu ly xong.
[B - Tat em (graceful shutdown)] Ket qua: 200 OK = 10/10 | roi/dut ket noi = 0/10 | thoi gian rut can = 170 ms | server hoan tat = 10</div>
<p><em>(Đo trên máy soạn macOS arm64, Node 26.8.1, một lần chạy — thời gian rút cạn trên máy bạn sẽ chênh nhẹ vài mili-giây.)</em></p>
<p><strong>Hai cơ chế cần nắm rõ trong đoạn mã trên:</strong> Thứ nhất, thí nghiệm dùng <em>mô hình tải mở</em> (bắn đều mỗi 30 ms bất kể request trước đã xong hay chưa, giống người dùng thật bấm độc lập thay vì chờ nhau). Thứ hai, <code>server.close()</code> chỉ ngừng nhận kết nối TCP mới, còn các kết nối đang mở vẫn tiếp tục sống; vì HTTP/1.1 mặc định giữ kết nối <code>keep-alive</code> để tái sử dụng, đặt header <code>Connection: 'close'</code> giúp client không giữ kết nối cũ sau khi nhận xong phản hồi này, nhờ vậy tiến trình cũ rút cạn sạch rồi mới thoát.</p>
<p>Chỉ một thí nghiệm nhỏ đã nói trọn tinh thần vận hành: tắt thô xong trong 1 ms nhìn trên terminal tưởng là "nhanh", nhưng cắt ngang <strong>6/10</strong> lượt đặt phòng đang chạy dở của người dùng. Đợi thêm đúng <strong>170 ms</strong> để rút cạn đường băng giúp cả <strong>10/10</strong> lượt gọi trả 200 OK trọn vẹn. Đánh đổi rất rõ: ta chấp nhận lần tráo container chậm hơn vài trăm mili-giây tới vài giây (luôn đặt ngưỡng chờ cứng để một kết nối treo không kẹt deploy mãi), đổi lại người dùng không hề thấy lỗi giữa phiên làm việc. <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Bài 4.2</a> sẽ biến cơ chế này thành quy trình deploy cuốn chiếu và blue-green hoàn chỉnh.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt mục tiêu "100% không bao giờ sập" hoặc tin "build xanh là production an toàn".</strong> Đòi hỏi 100% sẵn sàng là cái bẫy kinh điển: nó làm đóng băng mọi bản phát hành và đốt chi phí vô tận, trong khi mạng di động của chính người dùng cũng không bao giờ đạt 100%. Nguy hiểm không kém là niềm tin "CI xanh = deploy xong là yên tâm". Ngày <strong>18/08/2026</strong>, <code>cuongthai.com</code> dựng ảnh Docker backend bằng nhầm Dockerfile (nền Alpine/musl trong khi engine Prisma cần glibc): build xanh, đẩy lên registry xanh, tráo container xanh — rồi backend khởi động lại vô tận, khiến API chết <strong>502 khoảng bảy phút</strong>. Vận hành giỏi luôn đặt chốt kiểm lúc chạy thật (smoke-test, kiểm sức khoẻ, phát hành từng bước) <em>sau</em> bước build, không bao giờ chỉ tin vào màu xanh lúc dựng ảnh.</p></div>

<h3>Lịch sử nghề vận hành: từ Sysadmin → DevOps → SRE → Platform Engineering</h3>
<p>Những chức danh bạn thấy dày đặc trên tin tuyển dụng hôm nay không xuất hiện ngẫu nhiên. Mỗi làn sóng ra đời vì cách làm cũ đã đụng trần khi quy mô hệ thống phình to:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Giai đoạn 1 · 1990s–2000s</span><span class="lz-t">Sysadmin (quản trị hệ thống thủ công)</span><span class="lz-d">Lập trình viên ném code "qua bức tường" cho đội sysadmin SSH vào từng máy vật lý cài tay, vá tay, khởi động lại lúc nửa đêm. Ra bản mới chậm và máy nào cũng khác nhau một chút.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 2 · 2003</span><span class="lz-t">SRE tại Google</span><span class="lz-d">Ben Treynor Sloss lập đội Site Reliability Engineering (Kỹ thuật độ tin cậy hệ thống) đầu tiên tại Google năm 2003: coi vận hành là một bài toán phần mềm, đo bằng SLO và ngân sách lỗi, tự động hoá việc lặp lại nhàm chán (toil).</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 3 · 2009</span><span class="lz-t">Phong trào DevOps</span><span class="lz-d">Thuật ngữ DevOps lan rộng từ sự kiện DevOpsDays đầu tiên tại Ghent (Bỉ) năm 2009: đập bỏ bức tường giữa Dev và Ops bằng tự động hoá CI/CD, hạ tầng dạng mã và cùng chịu trách nhiệm khi chạy thật.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 4 · 2010–2011</span><span class="lz-t">Chaos Engineering (kỹ thuật hỗn loạn)</span><span class="lz-d">Netflix công bố Chaos Monkey (2010–2011), sau đó cộng đồng đúc kết nguyên tắc tại <code>principlesofchaos.org</code>: chủ động tiêm lỗi có kiểm soát để chứng minh hệ thống chịu được hỏng hóc trước khi sự cố thật gõ cửa.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 5 · 2020s</span><span class="lz-t">Platform Engineering (kỹ thuật nền tảng)</span><span class="lz-d">Thay vì bắt mọi lập trình viên sản phẩm tự vật lộn với Kubernetes, mạng và phân quyền, đội nền tảng xây các "đường ray vàng" (golden path) tự phục vụ có sẵn giám sát, canary và rào bảo mật.</span></div>
</div>
<p>Google sau này công khai toàn bộ phương pháp SRE qua hai cuốn sách miễn phí tại <code>sre.google</code>: <em>Site Reliability Engineering</em> (2016) và <em>The Site Reliability Workbook</em> (2018). Hai cuốn sách này đặt nền cho từ vựng chung của cả ngành — <strong>SLI</strong> (Service Level Indicator — chỉ số mức dịch vụ), <strong>SLO</strong> (Service Level Objective — mục tiêu mức dịch vụ), <strong>ngân sách lỗi</strong> (error budget), <strong>bốn tín hiệu vàng</strong> (độ trễ, lưu lượng, lỗi, bão hoà), <strong>toil</strong> (việc tay chân lặp lại) và <strong>postmortem không đổ lỗi</strong> (tổng kết sự cố tìm cơ chế, không tìm thủ phạm).</p>
<table>
  <thead>
    <tr><th>Mô hình</th><th>Câu hỏi cốt lõi</th><th>Cách thay đổi đi ra production</th><th>Nút thắt khi công ty phình to</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Sysadmin cổ điển</strong></td><td>"Máy chủ còn sống không?"</td><td>Mở ticket tay, SSH sửa tay, hẹn cửa sổ bảo trì đêm</td><td>Thêm máy là phải thêm người; Dev muốn ra tính năng nhanh còn Ops muốn đừng đổi gì cả.</td></tr>
    <tr><td><strong>DevOps</strong></td><td>"Làm sao Dev và Ops đưa hàng ra nhanh cùng nhau?"</td><td>Pipeline CI/CD tự động, container, cùng trực cùng sửa</td><td>Thiếu con số độ tin cậy và đường ray chuẩn khiến lập trình viên bị ngợp trong hàng chục công cụ.</td></tr>
    <tr><td><strong>SRE</strong></td><td>"Đáng tin cỡ nào là đủ, đo bằng con số nào?"</td><td>Chính sách ngân sách lỗi điều tiết tốc độ ra tính năng vs gia cố độ bền</td><td>Đòi hỏi kỷ luật đo SLI thật và sếp sản phẩm chịu tôn trọng lệnh đóng băng khi cạn ngân sách.</td></tr>
    <tr><td><strong>Platform Engineering</strong></td><td>"Làm sao đội sản phẩm deploy mặc định là an toàn?"</td><td>Nền tảng nội bộ ("đường ray vàng") gắn sẵn CI, log, kho bí mật và canary</td><td>Phải coi lập trình viên nội bộ là khách hàng thật, nếu rườm rà họ sẽ đi đường vòng.</td></tr>
  </tbody>
</table>

<h3>Những ngày cả Internet đứng hình — và bài học rút ra cho hệ thống của bạn</h3>
<p>Các tập đoàn công nghệ lớn có hàng nghìn kỹ sư giỏi và ngân sách khổng lồ, nhưng vẫn có những ngày cả thế giới thấy màn hình lỗi. Đọc postmortem (báo cáo tổng kết sự cố) chính thức của họ là cách học rẻ nhất để không phải tự trả học phí bằng sự cố của mình.</p>

<p><strong>1. Meta / Facebook — ngày 04/10/2021 (tê liệt khoảng 6 giờ).</strong> Theo bài công bố chính thức của Meta Engineering, trong một đợt bảo trì định kỳ, một lệnh dùng để đánh giá dung lượng mạng xương sống (backbone) toàn cầu đã vô tình cắt toàn bộ kết nối xương sống giữa các trung tâm dữ liệu của Meta. Công cụ kiểm tra tự động (audit tool) vốn sinh ra để chặn chính những lệnh kiểu này lại có lỗi nên cho lệnh đi qua. Khi các máy chủ DNS không còn nhìn thấy trung tâm dữ liệu, chúng tự động rút quảng bá định tuyến BGP — khiến tên miền của Facebook, Instagram, WhatsApp biến mất hoàn toàn khỏi bản đồ Internet. Đau hơn nữa, chính các công cụ nội bộ và hệ thống thẻ cửa mà kỹ sư cần để sửa lỗi lại phụ thuộc vào mạng đang chết, buộc kỹ sư phải tới tận trung tâm dữ liệu xử lý vật lý. Ta sẽ mổ xẻ kỹ chuỗi lỗi này ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-1-meta-2021">Bài 12.1</a>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lệnh bảo trì xương sống</span><span class="lz-d">Phát lệnh đánh giá dung lượng mạng xương sống toàn cầu trong giờ bảo trì định kỳ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lỗi ở công cụ kiểm tra</span><span class="lz-d">Bộ kiểm tra (audit) bị lỗi nên không chặn lệnh; toàn bộ kết nối mạng xương sống đứt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">DNS tự rút quảng bá BGP</span><span class="lz-d">Máy chủ DNS mất liên lạc với trung tâm dữ liệu nên tự rút tuyến — Facebook "bay màu" khỏi DNS toàn cầu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Phụ thuộc vòng tròn</span><span class="lz-d">Công cụ sửa lỗi phụ thuộc chính mạng đang sập; kỹ sư phải vào trực tiếp trung tâm dữ liệu (~6 giờ tê liệt).</span></div>
</div>

<p><strong>2. CrowdStrike — ngày 19/07/2024 (ước tính 8,5 triệu máy Windows bị ảnh hưởng).</strong> Theo báo cáo nguyên nhân gốc (RCA, 06/08/2024) của CrowdStrike và bài blog chính thức của Microsoft (ước tính <strong>8,5 triệu</strong> thiết bị Windows bị ảnh hưởng), một bản cập nhật nội dung phản ứng nhanh "Rapid Response Content" (Channel File 291) đẩy tới cảm biến nhân hệ điều hành Falcon đã gây đọc ngoài vùng nhớ và màn hình xanh hàng loạt trên toàn cầu — làm đình trệ sân bay, bệnh viện, ngân hàng. Bốn lỗ hổng vận hành xếp thẳng hàng: số trường đầu vào không được kiểm lúc biên dịch, thiếu kiểm biên mảng lúc chạy, bộ kiểm duyệt nội dung (Content Validator) có lỗi logic, và tệp Template Instance <strong>không đi qua phát hành từng bước</strong> (staged rollout) mà bung thẳng ra hàng triệu máy cùng lúc. Nhiều máy phải phục hồi bằng tay từng chiếc. Bài học cốt lõi ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Bài 4.3</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-2-crowdstrike-2024">Bài 12.2</a>: <strong>dữ liệu và tệp cấu hình cũng là một lần deploy</strong> — bắt buộc phải kiểm hợp lệ và phát hành từng bước y như mã nguồn.</p>

<p><strong>3. AWS us-east-1 — ngày 19–20/10/2025 (và ngày 07/12/2021).</strong> Theo bản tóm tắt sự cố chính thức của AWS (<code>aws.amazon.com/message/101925/</code>), một điều kiện đua (race condition) tiềm ẩn giữa hai thành phần tự động "DNS Enactor" trong hệ thống quản lý DNS của DynamoDB đã khiến một kế hoạch DNS cũ ghi đè kế hoạch mới rồi bị dọn sạch — làm bản ghi DNS của <code>dynamodb.us-east-1.amazonaws.com</code> rỗng hoàn toàn từ 23:48 PDT ngày 19/10. Dù DNS phục hồi lúc 02:25 PDT, tắc nghẽn dây chuyền lan sang EC2 (DropletWorkflow Manager), Network Load Balancer, Lambda, ECS/EKS/Fargate và STS tới tận 14:20 PDT ngày 20/10 mới hồi phục hoàn toàn. Trước đó, ngày 07/12/2021 (<code>aws.amazon.com/message/12721/</code>), một hoạt động tự động tăng dung lượng đã kích hoạt hành vi bất thường của hàng loạt client nội bộ làm nghẽn thiết bị mạng giữa mạng chính và mạng nội bộ AWS. Bài học (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Bài 12.3</a>): tự động hoá không có phanh lan lỗi nhanh hơn tốc độ con người phản ứng, và dồn mọi thứ vào một vùng đám mây duy nhất tạo bán kính nổ rất lớn.</p>

<p><strong>4. Cloudflare — ngày 18/11/2025.</strong> Theo bài postmortem chính thức của Cloudflare, lúc 11:05 UTC một thay đổi quyền truy cập trên CSDL ClickHouse khiến truy vấn sinh tệp "feature file" cho Bot Management trả về các dòng trùng lặp. Tệp cấu hình gần như phình gấp đôi và lan ra toàn mạng biên, vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 (viết bằng Rust, gọi <code>unwrap()</code> trên kết quả lỗi nên tiến trình panic vì không xử lý <code>Result</code>). Lỗi 5xx lan toàn cầu từ 11:20 UTC; lưu lượng lõi gần bình thường lúc 14:30 UTC và toàn bộ khôi phục lúc 17:06 UTC. Bài học Cloudflare cam kết thực thi: kiểm tra tệp cấu hình do chính hệ thống mình sinh ra chặt chẽ như dữ liệu người lạ nhập vào, và luôn có công tắc tắt toàn cục (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-5-cau-hinh">Bài 4.5</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Bài 12.3</a>).</p>

<p><strong>5. Góc sáng — Vận hành làm ĐÚNG: Discord chuyển kho tin nhắn (2022–2023).</strong> Vận hành không chỉ là đi dập lửa; vận hành giỏi là nâng cấp nền móng khổng lồ mà hàng triệu người dùng không hề thấy gián đoạn. Trên blog kỹ thuật chính thức ngày 06/03/2023 (<em>How Discord Stores Trillions of Messages</em>), Discord công bố quá trình chuyển kho tin nhắn từ <strong>177 nút Cassandra</strong> (đầu 2022) xuống còn <strong>72 nút ScyllaDB</strong> (tháng 5/2022), kèm tầng dịch vụ dữ liệu bằng Rust biết gom các request đọc trùng (request coalescing). Khi viết lại bộ di chuyển dữ liệu bằng Rust, quá trình chuyển xong trong khoảng <strong>9 ngày</strong> thay vì ước tính ban đầu 3 tháng; độ trễ p99 đọc tin cũ giảm từ <strong>40–125 ms xuống 15 ms</strong>, còn ghi giảm từ <strong>5–70 ms xuống 5 ms</strong> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Bài 12.5</a>).</p>

<div class="note-ct"><strong>Không cần tới quy mô toàn cầu — sự cố thật trên chính cuongthai.com:</strong> Mọi cơ chế trên đều xảy ra ngay ở quy mô một VPS. Trên <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM), ngày <strong>03/07/2026</strong> hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau khiến feed trả 500 vì schema CSDL đi sau ảnh mới; ngày <strong>06/07/2026</strong> lại đua khi tạo lại container backend gây chết <code>Exited (137)</code> và để lại container mồ côi. Ngày <strong>18/08/2026</strong>, một lần deploy chết giữa chừng vì <code>no space left on device</code> (đĩa VPS tụt còn 1,8 GB lúc build Next.js) — đó là lý do hiện tại ảnh Docker được build ở máy nhà (12 nhân / 31 GB), VPS chỉ kéo ảnh về tráo, kèm job dọn đĩa hằng tuần và smoke-test chặn 404 sau deploy. Bản chất giống hệt AWS và Cloudflare, chỉ khác kích cỡ sân khấu.</div>

<p><strong>Thí nghiệm 3 (mô phỏng) — Chốt kiểm cấu hình và canary 1% chặn thảm hoạ ra sao?</strong> Để thấy trực diện bài học của Cloudflare 11/2025 và CrowdStrike 07/2024, hãy chạy chương trình <em>mô phỏng</em> (ghi rõ đây là mô phỏng cơ chế, không phải hạ tầng thật của Cloudflare) trong <code>chay/vhl-0-8-bat-dau-tai-day/04-mo-phong-chot-cau-hinh.mjs</code>. Một tệp cấu hình tự sinh bị trùng dòng nên phình lên 240 mục, vượt giới hạn 200 mục của proxy trên 10.000 lượt gọi:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04-mo-phong-chot-cau-hinh.mjs — Mô phỏng cơ chế chặn cấu hình lỗi và phát hành canary 1%.</span>
const GIOI_HAN_PROXY = 200;
const TONG_REQUEST = 10000;

function sinhTepCauHinh(coLoiTrungLap) {
  const soMuc = coLoiTrungLap ? 240 : 120;
  return Array.from({ length: soMuc }, (_, i) =&gt; &#96;feature_&#36;{i + 1}&#96;);
}

function kiemHopLeCauHinh(danhSach) {
  if (!Array.isArray(danhSach) || danhSach.length === 0) return { hopLe: false, lyDo: 'tep cau hinh rong' };
  if (danhSach.length &gt; GIOI_HAN_PROXY) {
    return { hopLe: false, lyDo: &#96;so muc (&#36;{danhSach.length}) vuot gioi han proxy (&#36;{GIOI_HAN_PROXY})&#96; };
  }
  return { hopLe: true, lyDo: 'dat' };
}

function chayProxy(danhSach, soRequest) {
  const loi = danhSach.length &gt; GIOI_HAN_PROXY;
  return { ok: loi ? 0 : soRequest, loi5xx: loi ? soRequest : 0 };
}

const tepBinhThuong = sinhTepCauHinh(false);
const tepLoi = sinhTepCauHinh(true);
console.log('=== MO PHONG: DAY CAU HINH LOI (240 MUC &gt; GIOI HAN 200) ===');

<span class="tok-comment">// Bước 0: Kiểm hợp lệ tệp bình thường (120 mục)</span>
const kiemThuong = kiemHopLeCauHinh(tepBinhThuong);
console.log(&#96;0) Kiem tep binh thuong (&#36;{tepBinhThuong.length} muc) : &#36;{kiemThuong.hopLe ? 'HOP LE' : 'BI CHAN'} (&#36;{kiemThuong.lyDo})&#96;);

const cach1 = chayProxy(tepLoi, TONG_REQUEST);
console.log(&#96;1) Day thang 100% khong kiem : OK=&#36;{cach1.ok} | 5xx=&#36;{cach1.loi5xx} (&#36;{((cach1.loi5xx / TONG_REQUEST) * 100).toFixed(1)}% nguoi dung bi anh huong)&#96;);

const phanCanary = Math.round(TONG_REQUEST * 0.01);
const kqCanary = chayProxy(tepLoi, phanCanary);
const tyLeLoiCanary = (kqCanary.loi5xx / phanCanary) * 100;
const conLai = TONG_REQUEST - phanCanary;
console.log(&#96;2) Canary 1% co dung tu dong : canary loi &#36;{tyLeLoiCanary.toFixed(1)}% &gt; nguong 1% -&gt; DUNG &amp; LUI BAN | tong 5xx=&#36;{kqCanary.loi5xx} (&#36;{((kqCanary.loi5xx / TONG_REQUEST) * 100).toFixed(1)}% nguoi dung), &#36;{conLai} request an toan&#96;);

const kiem = kiemHopLeCauHinh(tepLoi);
console.log(&#96;3) Co validator truoc phat   : &#36;{kiem.hopLe ? 'CHO QUA' : 'CHAN TU CUA'} (&#36;{kiem.lyDo}) -&gt; tong 5xx=0 (0.0% nguoi dung bi anh huong)&#96;);</code></pre>
<div class="out">=== MO PHONG: DAY CAU HINH LOI (240 MUC &gt; GIOI HAN 200) ===
0) Kiem tep binh thuong (120 muc) : HOP LE (dat)
1) Day thang 100% khong kiem : OK=0 | 5xx=10000 (100.0% nguoi dung bi anh huong)
2) Canary 1% co dung tu dong : canary loi 100.0% &gt; nguong 1% -&gt; DUNG &amp; LUI BAN | tong 5xx=100 (1.0% nguoi dung), 9900 request an toan
3) Co validator truoc phat   : CHAN TU CUA (so muc (240) vuot gioi han proxy (200)) -&gt; tong 5xx=0 (0.0% nguoi dung bi anh huong)</div>
<p><em>(Kết quả mô phỏng trên máy soạn macOS arm64, Node 26.8.1 — tất định, máy bạn ra y hệt.)</em></p>
<p>Hãy nhìn rõ đánh đổi của quyết định vận hành này: thêm chốt kiểm hợp lệ (validator) và bậc ủ canary 1% (chờ 5–10 phút trước khi nâng 10% → 100%) làm việc đẩy cấu hình chậm hơn một chút và đòi hỏi chạy song song hai phiên bản trong lúc chuyển. Đổi lại, bán kính nổ giảm từ <strong>100% người dùng</strong> xuống tối đa <strong>1%</strong> (hoặc <strong>0%</strong> khi validator chặn ngay từ cửa). Chỉ khi đang có lỗ hổng bảo mật bị khai thác trực tiếp cần vá khẩn toàn cầu thì đội vận hành mới dùng lối đi khẩn có duyệt tay — nhưng chốt kiểm kích thước và định dạng vẫn không bao giờ tắt.</p>

<p><strong>Góc kẻ xấu — vì sao vận hành cẩu thả là cánh cửa mở sẵn.</strong> Kẻ tấn công hiếm khi cần tới lỗ hổng đắt tiền nếu kỷ luật vận hành của bạn lỏng lẻo. Họ rà quét các bản Node/PostgreSQL/hệ điều hành đã hết hạn hỗ trợ chưa vá (Chương 8, Chương 10), dò tìm IP thật của máy chủ gốc đứng sau Cloudflare để đánh thẳng bỏ qua WAF (Bài 8.2), thả bot cày nát API đặt phòng/flash sale không có giới hạn tần suất (Chương 3), hoặc săn lùng khoá API bị bỏ quên trong log và môi trường test (Chương 7). Chính vì vậy, vận hành tốt bảo vệ bạn khỏi cả <em>lỗi vô ý của chính mình</em> lẫn <em>đòn cố ý từ kẻ xấu</em> bằng cùng một bộ kỷ luật: quyền tối thiểu, lịch vá định kỳ, xoay bí mật, giới hạn ở biên và nhật ký kiểm toán chống sửa.</p>

<h3>Khác gì System Design, Incident Response và Load Testing?</h3>
<p>Trên <code>cuongthai.com</code> có bốn khoá học lớn cùng xoay quanh hệ thống quy mô lớn nhưng nhìn từ bốn vai trò khác hẳn nhau. Nắm rõ ranh giới này giúp bạn không bị lẫn và biết học cái nào cho câu hỏi nào:</p>
<table>
  <thead>
    <tr><th>Khoá học</th><th>Câu hỏi trọng tâm</th><th>Sản phẩm đầu ra</th><th>Trạng thái &amp; liên kết</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>System Design</strong></td><td>"Ta nên <em>thiết kế</em> kiến trúc thế nào trước khi xây?"</td><td>Sơ đồ kiến trúc, bảng ước lượng tải, phân tích đánh đổi CSDL/cache/hàng đợi trên giấy</td><td>Đã có — <a href="/courses/system-design">System Design in Practice</a></td></tr>
    <tr><td><strong>Performance &amp; Load Testing</strong></td><td>"Ta dùng <em>công cụ đo</em> nào để tìm nút thắt hiệu năng?"</td><td>Kịch bản tạo tải, biểu đồ flamegraph, báo cáo đo nút thắt</td><td>Khoá khung — <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a></td></tr>
    <tr><td><strong>Incident Response</strong></td><td>"<em>Quy trình con người</em> phối hợp ra sao khi sự cố đã nổ ra?"</td><td>Lịch trực on-call, ma trận mức độ SEV, vai trò chỉ huy sự cố, quy trình postmortem</td><td>Khoá khung — <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a></td></tr>
    <tr><td><strong>Vận hành hệ thống lớn (khoá này)</strong></td><td>"Những <em>cơ chế vận hành</em> nào giữ hệ thống sống mỗi ngày?"</td><td>SLO &amp; ngân sách lỗi, kế hoạch đỉnh tải, deploy &amp; migration không downtime, failover CSDL, PITR &amp; diễn tập DR có bấm giờ, bảo vệ dữ liệu cá nhân, nâng cấp, chaos engineering</td><td>Bạn đang ở đây</td></tr>
  </tbody>
</table>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">System Design — Bắt đầu tại đây (1/2)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-0-5-bat-dau-tai-day">Deploy lên VPS — Bắt đầu tại đây (1/2)</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-0-8-bat-dau-tai-day">Observability &amp; Monitoring — Bắt đầu tại đây (1/2)</a>: cách thiết kế kiến trúc nhiều giai đoạn trên giấy, cách đưa một ứng dụng web lên VPS gọn gàng, và cách thu thập chỉ số/log/trace cơ bản. Khoá này <strong>không giảng lại</strong> các phần nền đó — chỗ nào giao thoa sẽ nhắc ngắn kèm liên kết, rồi đi sâu ngay vào cơ chế vận hành quy mô lớn bằng số đo thật.</p></div>

<h3>Kiến thức nền cần trước và bản đồ liên kết khoá học</h3>
<p>Mọi khái niệm vận hành mới xuất hiện trong khoá đều được giải thích rõ ngay tại chỗ nên bạn không sợ bị hổng. Tuy vậy, vì đây là <strong>khoá capstone (tổng hợp thực chiến) phía vận hành</strong>, bạn sẽ tiếp thu nhanh nhất nếu đã từng tự tay đưa ít nhất một ứng dụng web có PostgreSQL lên máy chủ.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nền tảng nên học trước (đã có trọn bộ)</div><div class="lz-nsub"><a href="/courses/linux-bash">Linux &amp; Bash</a>, <a href="/courses/docker">Docker</a>, <a href="/courses/deploy-vps">Deploy lên VPS</a>, <a href="/courses/postgresql">PostgreSQL</a> và <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Khoá bổ trợ rất nên có (đã có)</div><div class="lz-nsub"><a href="/courses/redis">Redis</a>, <a href="/courses/nginx">Nginx</a>, <a href="/courses/web-security">Web Security</a>, <a href="/courses/log-tu-a-den-z">Đọc &amp; Làm chủ Log A–Z</a>, <a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a>, <a href="/courses/api-design">API Design</a>, <a href="/courses/debug-co-phuong-phap">Debug có phương pháp</a> và <a href="/courses/system-design">System Design</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Học song song hoặc nâng cao sau (sẽ học kỹ ở các khoá khung)</div><div class="lz-nsub">Quy trình trực ca và xử lý sự cố con người sẽ học kỹ ở <a href="/courses/incident-response">Incident Response</a>; bộ công cụ đo tải chuyên sâu ở <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>; hạ tầng phân tán chuyên biệt ở <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/ddos-protection">DDoS Protection</a>, <a href="/courses/kafka">Apache Kafka</a> và <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lộ trình nghề nghiệp có gắn khoá này</div><div class="lz-nsub">Nằm trực tiếp trong các lộ trình <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/system-design">System Design</a>, <a href="/roadmap/cloud-architect">Cloud Architect</a> và <a href="/roadmap/nodejs">Node.js</a>.</div></div></div>
</div>

<h3>Học xong làm được gì và những vị trí nghề nghiệp tương ứng</h3>
<p>Học trọn khoá này trang bị cho bạn năng lực đứng vững trên môi trường production (môi trường thật) cho bốn hướng nghề nghiệp chính: <strong>Backend Developer phụ trách production</strong> (đặc biệt đội Node.js/TypeScript hoặc Java/Spring Boot), <strong>Site Reliability Engineer (SRE)</strong>, <strong>DevOps / Platform Engineer</strong> và <strong>Database Reliability Engineer (DBRE — kỹ sư độ tin cậy cơ sở dữ liệu)</strong>. Dù bạn đang chuẩn bị vào kỳ OJT tại FPT Software hay phỏng vấn vị trí backend junior/middle, bạn sẽ trả lời bằng những con số tự đo được trên máy chứ không nói lý thuyết suông.</p>
<p>Bên cạnh độ sẵn sàng và hiệu năng, khoá học còn đi thẳng vào khía cạnh bảo vệ dữ liệu cá nhân cho người vận hành: <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">Chương 7</a> dạy lập bản đồ dữ liệu cá nhân, mã hoá, phân quyền tối thiểu, nhật ký kiểm toán và chuẩn bị thông báo vi phạm theo <strong>Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15</strong> và <strong>Nghị định 356/2025/NĐ-CP</strong> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-5-phap-ly">Bài 7.5</a> — luôn đọc văn bản gốc khi áp dụng thật; đây là hướng dẫn kỹ thuật vận hành, <em>không phải tư vấn pháp lý</em>).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Chính sách SLO và ngân sách lỗi có người ký:</strong> trưởng nhóm sản phẩm và trưởng nhóm kỹ thuật ký rõ thoả thuận: còn ngân sách lỗi thì thoải mái tung tính năng, hết ngân sách thì ưu tiên gia cố độ tin cậy và đóng băng thay đổi rủi ro (luôn giữ ngoại lệ cho bản vá bảo mật khẩn).</li>
  <li><strong>Kế hoạch năng lực theo quý và checklist trước ngày cao điểm:</strong> trước các mốc lớn (flash sale 11/11, ngày mở đăng ký học phần, chốt lương cuối tháng), đội vận hành dự báo tỉ lệ đỉnh/trung bình, chạy thử tải, làm nóng bộ đệm, tăng máy trước giờ G, đóng băng deploy và mở phòng chiến sự (war room).</li>
  <li><strong>Deploy có cổng kiểm và review migration CSDL:</strong> mọi thay đổi mã lẫn cấu hình đều đi qua canary (1% → 10% → 100%) có tiêu chí dừng tự động theo SLI; mọi câu lệnh migration CSDL đều bị soi nguy cơ khoá bảng và bắt buộc đặt <code>lock_timeout</code>.</li>
  <li><strong>Diễn tập phục hồi định kỳ và game day:</strong> bản sao lưu được diễn tập phục hồi có bấm giờ theo lịch (không bao giờ giả định nó chạy được), lịch hết hạn hỗ trợ (EOL) của PostgreSQL/Node/Ubuntu được xếp thành kế hoạch nâng cấp cả năm, và các buổi game day giúp đội luyện tay xoay khoá hay chuyển dự phòng lúc đầu óc còn tỉnh táo.</li>
</ul>

<h3>Dự án xuyên suốt khoá: vận hành LabFlow như sản phẩm thật</h3>
<p>Vận hành không thể giỏi nếu chỉ đọc. Từ Mục 0 tới Chương 13, bạn sẽ đi cùng một dự án xuyên suốt: <strong>vận hành LabFlow</strong> — nền tảng đặt phòng lab, mượn thiết bị và thu dữ liệu cảm biến IoT của sinh viên FPTU. Mỗi chương bạn hoàn thành một <strong>mốc vận hành</strong> cụ thể trên chính dự án này, và tới <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Chương 13</a> bạn sẽ tự tay điều hành một ngày mở đăng ký phòng lab cao điểm dàn dựng, xử lý diễn tập sự cố có bấm giờ rồi bảo vệ bản postmortem cùng báo cáo vận hành.</p>
<p><strong>Thí nghiệm 4 — Chạm tay vào PostgreSQL thật cho LabFlow ngay bây giờ.</strong> Không giống các bài giảng chỉ chiếu slide, các bài lab của khoá chạy PostgreSQL và Redis thật ngay trên máy. Tệp mẫu <code>chay/vhl-0-8-bat-dau-tai-day/03-kiem-tra-pg-thuc-te.mjs</code> dùng công cụ nội bộ <code>../../cong-cu/pg-tam.mjs</code> của kho bài soạn để bật một cụm PostgreSQL tạm trên cổng <code>19803</code>, dựng bảng <code>lab_bookings</code> của LabFlow, thêm dữ liệu mẫu và đọc bốn chỉ số sinh tồn đầu tiên mà mọi người trực CSDL đều kiểm tra (phiên bản, số bản ghi, dung lượng đĩa, số kết nối đang mở) rồi tắt sạch. <em>(Lưu ý: vì <code>pg-tam.mjs</code> là công cụ của người soạn nên tệp <code>03</code> dưới đây dùng để xem kết quả chạy mẫu; bạn có thể chạy ngay bản lệnh <code>psql</code> thủ công ở bên dưới trên PostgreSQL máy mình, còn bộ phòng lab LabFlow chạy được đầy đủ sẽ được dựng từng bước ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>.)</em></p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-kiem-tra-pg-thuc-te.mjs — Bật PostgreSQL thật cho LabFlow mini và đọc các chỉ số vận hành cơ bản.</span>
import { batPgTam } from '../../cong-cu/pg-tam.mjs';

const timerThoat = setTimeout(() =&gt; process.exit(1), 20000);
timerThoat.unref();

const pg = await batPgTam(19803);
try {
  pg.psql(&#96;
    CREATE TABLE lab_bookings (
      id serial PRIMARY KEY,
      student_code text NOT NULL,
      room_code text NOT NULL,
      slot_label text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    INSERT INTO lab_bookings (student_code, room_code, slot_label) VALUES
      ('SE180001', 'LAB-A201', '2026-09-07 07:30'),
      ('SE180002', 'LAB-A201', '2026-09-07 09:30'),
      ('SE180003', 'LAB-B104', '2026-09-07 13:00');
  &#96;);

  const phienBan = pg.psql('SHOW server_version;');
  const soDong = pg.psql('SELECT count(*) FROM lab_bookings;');
  const kichThuoc = pg.psql("SELECT pg_size_pretty(pg_database_size('postgres'));");
  const ketNoi = pg.psql(
    "SELECT state, count(*) FROM pg_stat_activity WHERE datname = 'postgres' GROUP BY state ORDER BY state;"
  );

  console.log('=== LABFLOW MINI - KIEM TRA VAN HANH POSTGRESQL THAT ===');
  console.log(&#96;Cong TCP cuc bo : 127.0.0.1:&#36;{pg.port}&#96;);
  console.log(&#96;Phien ban PG    : &#36;{phienBan}&#96;);
  console.log(&#96;So luot dat lab : &#36;{soDong} dong trong lab_bookings&#96;);
  console.log(&#96;Kich thuoc DB   : &#36;{kichThuoc}&#96;);
  console.log(&#96;Ket noi hien co : &#36;{ketNoi.replace(/&#92;n/g, ', ')}&#96;);
} finally {
  await pg.tat();
}</code></pre>
<div class="out">=== LABFLOW MINI - KIEM TRA VAN HANH POSTGRESQL THAT ===
Cong TCP cuc bo : 127.0.0.1:19803
Phien ban PG    : 14.19 (Homebrew)
So luot dat lab : 3 dong trong lab_bookings
Kich thuoc DB   : 8817 kB
Ket noi hien co : active|1</div>
<p><em>(Đo trên máy soạn macOS arm64, Node 26.8.1, PostgreSQL 14.19 — máy bạn sẽ hiển thị phiên bản PostgreSQL và kích thước kB thực tế trên máy bạn.)</em></p>
<p><strong>Bản chạy thủ công ngay trên máy bạn (không cần <code>pg-tam.mjs</code>):</strong> nếu máy bạn đã cài và bật sẵn PostgreSQL, hãy chạy trực tiếp đúng bốn kiểm tra trên bằng <code>createdb</code> và <code>psql</code> (thêm <code>-U postgres -h 127.0.0.1</code> nếu máy yêu cầu chỉ định user hoặc host TCP):</p>
<pre><code class="language-bash"><span class="tok-comment"># Chạy đúng 4 kiểm tra LabFlow trực tiếp trên PostgreSQL cục bộ của bạn</span>
createdb labflow_test
psql -d labflow_test -c "CREATE TABLE lab_bookings (id serial PRIMARY KEY, student_code text NOT NULL, room_code text NOT NULL, slot_label text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()); INSERT INTO lab_bookings (student_code, room_code, slot_label) VALUES ('SE180001', 'LAB-A201', '2026-09-07 07:30'), ('SE180002', 'LAB-A201', '2026-09-07 09:30'), ('SE180003', 'LAB-B104', '2026-09-07 13:00');"
psql -d labflow_test -c "SHOW server_version;"
psql -d labflow_test -c "SELECT count(*) FROM lab_bookings;"
psql -d labflow_test -c "SELECT pg_size_pretty(pg_database_size('labflow_test'));"
psql -d labflow_test -c "SELECT state, count(*) FROM pg_stat_activity WHERE datname = 'labflow_test' GROUP BY state ORDER BY state;"
dropdb labflow_test</code></pre>

<p><strong>Chuỗi mốc vận hành xuyên suốt 13 chương:</strong> Ch 1 bộ SLO &amp; bảng phụ thuộc → Ch 2 kế hoạch năng lực &amp; chi phí → Ch 3 kế hoạch sống sót ngày mở đăng ký → Ch 4 quy trình deploy canary &amp; migration không khoá bảng → Ch 5 bản sao streaming &amp; chuyển dự phòng có bấm giờ → Ch 6 lưu trữ WAL, PITR &amp; diễn tập DR → Ch 7 bản đồ dữ liệu cá nhân, mã hoá cột &amp; vai quyền tối thiểu → Ch 8 lịch vá lỗi &amp; quản trị truy cập → Ch 9 bảng theo dõi chuẩn bốn tín hiệu vàng → Ch 10 kế hoạch nâng cấp lớn PG/Node → Ch 11 thí nghiệm chaos có kiểm soát → Ch 12 phân tích hậu kiểm một sự cố thật áp vào LabFlow → Ch 13 chạy ngày cao điểm dàn dựng, diễn tập sự cố và bảo vệ postmortem.</p>
<p><strong>Chọn đề tài dự án cuối khoá của bạn (LabFlow, 4 biến thể gợi ý, hoặc tự chọn):</strong></p>
<table>
  <thead>
    <tr><th>Lựa chọn</th><th>Hệ thống bạn sẽ vận hành</th><th>Đỉnh tải &amp; rủi ro đặc trưng</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow (mặc định theo bài)</strong></td><td>Đặt phòng lab, mượn thiết bị và giám sát cảm biến IoT ở trường</td><td>Đỉnh tải 0 giờ mở đăng ký đầu kỳ; dữ liệu cá nhân sinh viên; không được trùng lịch</td></tr>
    <tr><td><strong>2. FlashCart</strong></td><td>Sàn đồ cũ/đồ dùng sinh viên có khung giờ flash sale 00:00</td><td>Ghi dồn dập vào tồn kho giới hạn (giữ chỗ nguyên tử Redis); bão thử lại và bot săn hàng</td></tr>
    <tr><td><strong>3. ExamHub</strong></td><td>Cổng nộp bài thi thực hành và tra điểm mùa thi</td><td>Đỉnh tải 10 phút cuối trước hạn nộp; yêu cầu toàn vẹn dữ liệu tuyệt đối và nhật ký kiểm toán</td></tr>
    <tr><td><strong>4. ClinicQueue</strong></td><td>Hệ thống đặt lịch khám và hồ sơ phòng mạch tư</td><td>Dữ liệu sức khoẻ nhạy cảm (mã hoá chặt, phân quyền tối thiểu, sẵn sàng quy trình báo vi phạm)</td></tr>
    <tr><td><strong>5. TicketBox Mini</strong></td><td>Bán vé sự kiện, đêm nhạc câu lạc bộ mở bán đúng giờ G</td><td>Bùng nổ truy cập kiểu Ticketmaster; cần phòng chờ ảo và giới hạn tốc độ ở biên</td></tr>
    <tr><td><strong>6. Tự chọn đề tài riêng</strong></td><td>Đồ án SWP391, dự án OJT hoặc web thật của chính bạn (như <code>cuongthai.com</code>)</td><td>Chỉ cần có tối thiểu 1 web API, 1 CSDL quan hệ, 1 kịch bản đỉnh tải và 1 bảng dữ liệu cá nhân</td></tr>
  </tbody>
</table>
<div class="callout ok"><p><strong>Việc làm ngay trước khi qua bài tiếp theo:</strong> hãy chọn một trong năm đề tài trên (hoặc điền hệ thống riêng của bạn) và <strong>đăng ký đề tài dự án cuối khoá của bạn</strong> ngay bên dưới để mỗi mốc thực hành cuối chương đều cộng thẳng vào hồ sơ dự án của bạn.</p></div>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống:</strong> Đúng 20:00 tối mở đăng ký phòng lab trên LabFlow (hoặc giờ cao điểm buổi tối trên <code>cuongthai.com</code>), năm phút sau một lần deploy mới, sinh viên báo trang đặt phòng trả <strong>502 Bad Gateway</strong> và đường biểu đồ lỗi 5xx dựng đứng. Thứ tự hành động bắt buộc:</p>
<ol>
  <li><strong>Cầm máu trước — lùi bản ngay lập tức:</strong> tuyệt đối <em>không</em> ngồi SSH mò sửa lỗi trên bản mới suốt 20 phút trong khi hàng trăm người dùng đang nhìn màn hình 502. Tráo ngược về ảnh/commit chạy tốt gần nhất ngay (hoặc gạt công tắc ngắt nếu lỗi do cờ tính năng vừa bật).</li>
  <li><strong>Xác nhận phục hồi bằng số đo SLI, không bằng cảm giác:</strong> kiểm lại tỉ lệ lỗi 5xx, độ trễ p99 và chạy smoke-test vào tuyến đặt phòng cốt lõi để chắc chắn người dùng đã thao tác bình thường trở lại.</li>
  <li><strong>Giữ nguyên bằng chứng rồi mới tìm nguyên nhân gốc:</strong> lưu mã thoát container (ví dụ crash-loop hay hết RAM <code>exit 137</code>), log quanh thời điểm sập và bản diff chính xác của mã/cấu hình/Dockerfile vừa đẩy lên.</li>
  <li><strong>Biến sự cố thành chốt chặn tự động:</strong> ghi dòng thời gian ngắn không đổ lỗi và thêm chốt kiểm (smoke-test sau dựng ảnh, bộ kiểm cấu hình hoặc canary 1%) để lỗi đó không bao giờ có cơ hội chạm tới 100% người dùng lần thứ hai.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cố ngồi debug trực tiếp trên production thay vì lùi bản trước.</strong> Khi hệ thống sập ngay sau lần deploy của mình, người mới hay ngại lùi bản vì sợ "mất mặt" nên cố viết bản vá nóng đẩy đè lên luôn. Mỗi phút đoán mò là hàng nghìn request hỏng đốt cạn ngân sách lỗi cả tháng và rất dễ làm hỏng thêm dữ liệu. Nguyên tắc vàng của người vận hành: <strong>khôi phục dịch vụ trước, điều tra nguyên nhân sau</strong> — luôn giữ sẵn ảnh chạy ổn định trước đó để bật lại trong vài giây.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Thực tập / Fresher — "Ứng dụng của bạn chạy ổn trên laptop và 1 VPS. Điều gì sẽ đổi khi 10.000 người cùng bấm vào lúc 0 giờ?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> Một máy đơn sẽ chạm trần CPU, RAM hoặc giới hạn kết nối CSDL; người dùng bấm F5 và client tự thử lại nhân tải lên gấp nhiều lần; còn deploy không rút cạn kết nối sẽ làm rơi request đang bay. Cần chặn tệp tĩnh/cache ở CDN và Redis, đặt connection pool, tắt êm khi nhận <code>SIGTERM</code>, giới hạn tần suất / bỏ bớt tải sớm và đo bằng độ trễ p99 cùng tỉ lệ lỗi thay vì đoán.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao độ trễ trung bình thấp vẫn có thể khiến người dùng phàn nàn ứng dụng lag?" (Vì 99% nhanh có thể che khuất 1% người dùng phải chờ 10 giây rồi timeout — người đó sẽ bấm F5 liên tục.)<br>
  <em>Lỗi trả lời hay gặp:</em> Chỉ đáp "thuê máy to hơn" hoặc ném ra một loạt từ khoá ("Kubernetes, Kafka") mà không chỉ ra được nút thắt nằm ở đâu.</li>
  <li><strong>1–2 năm — "Bạn deploy bản mới và chạy migration CSDL không downtime như thế nào?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> Chạy tối thiểu hai bản ứng dụng không giữ trạng thái sau bộ cân bằng tải, cài tắt êm (ngừng nhận kết nối mới, đợi request đang chạy hoàn tất trong hạn rút cạn), phát hành theo kiểu cuốn chiếu/blue-green hoặc canary có kiểm sức khoẻ và ngưỡng tự động dừng. Với CSDL, dùng mẫu mở rộng–thu hẹp (expand-and-contract), tránh câu <code>ALTER</code> khoá bảng, đặt <code>lock_timeout</code> và tạo chỉ mục bằng <code>CREATE INDEX CONCURRENTLY</code>.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Tại sao một câu <code>ALTER TABLE</code> chạy mất vài mili-giây vẫn có thể làm treo cả API đang có tải?" (Vì lúc nó xếp hàng xin khoá <code>ACCESS EXCLUSIVE</code>, mọi truy vấn đọc/ghi đến sau đều phải xếp hàng chờ sau nó — sẽ đo thật trên PostgreSQL ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-4-migration">Bài 4.4</a>.)<br>
  <em>Lỗi trả lời hay gặp:</em> Quên tính tới giai đoạn bản mã cũ và bản mã mới cùng chạy song song trên cùng một schema CSDL.</li>
  <li><strong>3+ năm — "RPO và RTO hệ thống của bạn là bao nhiêu, và bạn lấy gì chứng minh bản sao lưu thật sự dùng được?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> RPO (lượng dữ liệu mất tối đa tính theo thời gian) và RTO (thời gian khôi phục tối đa) phải dựa trên tốc độ phục hồi đo thật chứ không ước miệng. Lưu trữ WAL liên tục kèm bản sao lưu nền ra ngoài máy giúp RPO rất nhỏ, nhưng bằng chứng <em>duy nhất</em> cho thấy sao lưu sống là diễn tập phục hồi định kỳ có bấm giờ, kiểm số dòng, bản ghi mới nhất và khởi chạy ứng dụng thành công (bài học sao lưu im lặng của GitLab 2017).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Đã có bản sao đọc (streaming replica) rồi thì vì sao vẫn cần sao lưu và PITR?" (Vì một câu <code>DELETE</code> nhầm hoặc <code>DROP TABLE</code> sẽ nhân bản sang máy phụ chỉ trong vài mili-giây.)<br>
  <em>Lỗi trả lời hay gặp:</em> Trả lời "có cron chạy <code>pg_dump</code> mỗi đêm là yên tâm" mà chưa từng thử phục hồi hay đo xem phục hồi 1 TB mất bao nhiêu giờ.</li>
</ol>

<h3>📚 Tài liệu đầy đủ</h3>
<p>Toàn bộ khoá học đối chiếu trực tiếp với các sổ tay vận hành kinh điển và báo cáo postmortem chính thức của các tổ chức lớn. Hai cuốn sách gối đầu giường đáng đọc (ghi tên sách và tác giả): <strong><em>Release It!</em></strong> (Michael Nygard) về các mẫu thiết kế chịu lỗi như timeout, cầu dao và vách ngăn, và <strong><em>Database Reliability Engineering</em></strong> (Laine Campbell &amp; Charity Majors) về vận hành cơ sở dữ liệu trên production. Toàn bộ sổ tay trực tuyến miễn phí và bài postmortem gốc chính thức được gắn thành thẻ nguồn ở cuối bài này.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/vhl-0-8-bat-dau-tai-day/01-so-chin-va-phu-thuoc.mjs</code> trên máy bạn. Thử sửa chuỗi nối tiếp từ 4 tầng lên 6 tầng (mỗi tầng 99,9%) và ghi lại hệ thống tụt xuống còn hỏng bao nhiêu giờ trong 30 ngày.</li>
    <li>Chạy <code>node chay/vhl-0-8-bat-dau-tai-day/02-sua-duong-bang-khi-bay.mjs</code> để nhìn tận mắt khác biệt giữa tắt thô (A) và tắt êm (B). Sau đó tăng thời gian xử lý mỗi request từ <code>200</code> ms lên <code>400</code> ms rồi xem số request rơi ở A và thời gian rút cạn ở B thay đổi ra sao.</li>
    <li>Chạy <code>node chay/vhl-0-8-bat-dau-tai-day/04-mo-phong-chot-cau-hinh.mjs</code> để thấy bước <code>0)</code> báo <code>HOP LE</code> cho tệp bình thường 120 mục còn bước <code>3)</code> chặn tệp lỗi 240 mục. Rồi thử hạ <code>GIOI_HAN_PROXY</code> từ <code>200</code> xuống <code>100</code> và chạy lại để thấy chốt kiểm chặn cả tệp 120 mục ngay từ cửa trước khi kịp chạm tới người dùng.</li>
    <li>Nếu máy bạn đã cài PostgreSQL, chạy cụm lệnh <code>createdb</code> / <code>psql</code> / <code>dropdb</code> thủ công ở Thí nghiệm 4 để xác nhận môi trường CSDL sẵn sàng (không chạy rời tệp <code>03-kiem-tra-pg-thuc-te.mjs</code> vì tệp đó cần công cụ <code>pg-tam.mjs</code> của kho bài soạn; bộ phòng lab chạy được đầy đủ sẽ dựng ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>).</li>
    <li>Chọn đề tài dự án cuối khoá (LabFlow, một trong bốn biến thể hoặc sản phẩm riêng của bạn) và ghi 3 dòng vào sổ tay: (a) sự kiện đỉnh tải của hệ thống là gì, (b) bạn đang giữ dữ liệu cá nhân nào, (c) kiểu hỏng nào làm người dùng đau nhất.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn chạy thành công các tệp 01, 02 và 04 với kết quả 0 request rơi ở kịch bản B của tệp 02 và thấy dòng <code>0)</code> của tệp 04 chuyển sang <code>BI CHAN</code> khi hạ ngưỡng xuống <code>100</code>, xác nhận PostgreSQL sẵn sàng bằng cụm lệnh <code>psql</code> (hoặc đánh dấu cài ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>) và đăng ký xong đề tài dự án cuối khoá.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SRE (Site Reliability Engineering — Kỹ thuật độ tin cậy hệ thống)</span><span class="v">Áp dụng tư duy kỹ thuật phần mềm vào vận hành — khởi nguồn tại Google năm 2003, xoay quanh SLO, ngân sách lỗi và cắt giảm việc tay chân lặp lại.</span></div>
  <div class="kv"><span class="k">DevOps (Phát triển kết hợp Vận hành)</span><span class="v">Văn hoá và tập hợp thực hành (phổ biến từ DevOpsDays 2009) xoá vách ngăn giữa đội viết mã và đội vận hành qua tự động hoá và chia sẻ trách nhiệm.</span></div>
  <div class="kv"><span class="k">Platform Engineering (Kỹ thuật nền tảng)</span><span class="v">Xây dựng "đường ray vàng" tự phục vụ nội bộ để các đội sản phẩm deploy, giám sát và bảo mật đúng chuẩn một cách mặc định.</span></div>
  <div class="kv"><span class="k">SLO (Service Level Objective — Mục tiêu mức dịch vụ)</span><span class="v">Cam kết độ tin cậy cụ thể đo được (ví dụ: 99,9% request đặt phòng thành công dưới 300 ms trong 30 ngày).</span></div>
  <div class="kv"><span class="k">Error budget (Ngân sách lỗi)</span><span class="v">Khoảng hỏng hóc được phép (<code>1 - SLO</code>, ví dụ 43,2 phút mỗi 30 ngày ở mức 99,9%), dùng để quyết định lúc nào được ra tính năng nhanh và lúc nào phải dừng gia cố.</span></div>
  <div class="kv"><span class="k">Graceful shutdown (Tắt êm)</span><span class="v">Ngừng nhận kết nối mới nhưng đợi các request đang xử lý hoàn tất trọn vẹn trước khi tắt tiến trình trong lúc deploy.</span></div>
  <div class="kv"><span class="k">Staged rollout / Canary (Phát hành từng bước / Chim hoàng yến)</span><span class="v">Đẩy thay đổi mã hoặc cấu hình tới một lát cắt rất nhỏ lưu lượng (ví dụ 1%) trước và tự động dừng nếu tỉ lệ lỗi vượt ngưỡng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Vận hành hệ thống lớn giống điều hành một sân bay: máy bay không được ngừng cất cánh ngay cả khi bạn đang sửa đường băng, đón đỉnh tải mùa lễ hay diễn tập sự cố.</li>
  <li>Mỗi "số 9" sẵn sàng thêm vào thu hẹp ngân sách lỗi đi 10 lần (43,2 phút ở 99,9% xuống 4,32 phút ở 99,99%), còn các tầng xếp nối tiếp nhau sẽ nhân rủi ro hỏng lên.</li>
  <li>Nghề vận hành tiến hoá từ Sysadmin thủ công → SRE tại Google (2003) → DevOps (2009) → Chaos Engineering (2010–2011) → Platform Engineering (2020s) để gánh quy mô lớn mà không vắt kiệt con người.</li>
  <li>Các sự cố toàn cầu ở Meta (10/2021), CrowdStrike (07/2024), AWS us-east-1 (10/2025, 12/2021), Cloudflare (11/2025) dùng chung một gốc rễ với sự cố VPS nhỏ trên <code>cuongthai.com</code>: thay đổi thiếu chốt kiểm, bỏ qua phát hành từng bước, tự động hoá không phanh và phụ thuộc vòng tròn.</li>
  <li>System Design thiết kế trên giấy, Load Testing cung cấp công cụ đo, Incident Response lo quy trình con người khi sự cố, còn khoá này dạy bộ cơ chế vận hành giữ hệ thống sống mỗi ngày.</li>
  <li>Toàn bộ 13 chương gắn vào một dự án xuyên suốt — vận hành LabFlow (hoặc biến thể bạn chọn) — kết thúc bằng ngày cao điểm dàn dựng, diễn tập bấm giờ và viết postmortem ở Chương 13.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google — Site Reliability Engineering (2016)</span><span class="lc-sub">Cuốn sổ tay SRE kinh điển miễn phí: SLO, ngân sách lỗi, giảm việc tay chân (toil), giám sát và phát hành an toàn.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Google — The Site Reliability Workbook (2018): Alerting on SLOs</span><span class="lc-sub">Bản hướng dẫn thực hành triển khai SLO, chính sách ngân sách lỗi và cảnh báo tốc độ đốt nhiều cửa sổ.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Khung kiến trúc độ tin cậy chính thức của AWS về nền tảng, quản lý thay đổi và phục hồi khi có lỗi.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛟</span>
  <span class="lc-body"><span class="lc-title">AWS Whitepaper — Disaster Recovery Options in the Cloud</span><span class="lc-sub">Tài liệu gốc phân 4 mức phục hồi thảm hoạ (backup &amp; restore, pilot light, warm standby, multi-site) cùng đánh đổi RPO/RTO.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Kho bài viết kỹ thuật sâu của kỹ sư trưởng Amazon về timeout, thử lại có jitter, chống quá tải và deploy an toàn.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/high-availability.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — High Availability, Load Balancing &amp; Replication</span><span class="lc-sub">Tài liệu chính thức về nhân bản streaming, chuyển dự phòng, lưu trữ WAL liên tục, vacuum và pg_upgrade.</span></span>
</a>
<a class="link-card" href="https://principlesofchaos.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Principles of Chaos Engineering</span><span class="lc-sub">Tuyên ngôn gọn gàng về giả thuyết trạng thái ổn định, tiêm lỗi đời thực và giới hạn bán kính ảnh hưởng.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Postmortem chính thức giải thích lệnh mạng xương sống, lỗi công cụ audit, DNS rút BGP và phụ thuộc vòng tròn.</span></span>
</a>
<a class="link-card" href="https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft Blog — Hỗ trợ khách hàng qua sự cố CrowdStrike (07/2024)</span><span class="lc-sub">Báo cáo chính thức của Microsoft ước tính 8,5 triệu máy Windows bị ảnh hưởng và nhấn mạnh phát hành từng bước.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/101925/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">AWS — Tóm tắt sự cố Amazon DynamoDB tại us-east-1 (10/2025)</span><span class="lc-sub">Bản tổng kết chính thức về điều kiện đua DNS Enactor và hiệu ứng dây chuyền trong một vùng cloud.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Sự cố ngày 18/11/2025</span><span class="lc-sub">Postmortem chính thức về tệp feature ClickHouse phình gấp đôi vượt ngưỡng 200 trong proxy lõi FL2.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — Cách Discord lưu hàng nghìn tỉ tin nhắn (2023)</span><span class="lc-sub">Ví dụ vận hành làm ĐÚNG: chuyển 177 nút Cassandra sang 72 nút ScyllaDB êm ru và giảm mạnh độ trễ p99.</span></span>
</a>
<p class="note-ct"><strong>Bài tiếp theo:</strong> <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-9-bat-dau-hoc-xong">Bắt đầu tại đây (2/2)</a> — những gì vỡ khi thiếu kỹ năng vận hành, bản đồ chi tiết 13 chương và nhịp học hằng tuần không bị nản.</p>
</div>
`,
    },
    {
      title: "Start here (2/2) — What you can do after this course, and how to study it|||Bắt đầu tại đây (2/2) — Học xong làm được gì, và học khoá này thế nào",
      slug: "vhl-0-9-bat-dau-hoc-xong",
      type: "LESSON",
      isFreePreview: true,
      description: "Ba thảm hoạ khi thiếu kỹ năng vận hành (quá tải giờ cao điểm/deploy thiếu an toàn, sao lưu không phục hồi được, lộ dữ liệu không biết), lộ trình nghề SRE/DevOps/Backend lo production, bản đồ 13 chương và nhịp học có bấm giờ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · Outcomes, Course Map &amp; Study Rhythm</span>
<h2>What breaks without operations, what you will master across 13 chapters, and how to study with a stopwatch</h2>
<p class="lead">In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-8-bat-dau-tai-day">Start here (1/2)</a>, you saw what large-scale operations is, how it evolved from Sysadmins to SRE and Platform Engineering, and why you will operate LabFlow from start to finish. Now comes the practical side before we open the terminal in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>: what actually blows up when a team skips operational habits, what concrete career skills and portfolio artifacts you walk away with, how all 13 chapters connect into one system, and a timed weekly study rhythm so every concept turns into muscle memory.</p>

<h3>1. Three disasters that happen when a team lacks operations discipline</h3>
<p>Most students only discover operations the hard way — on their first internship, during an SWP391 final demo, or the first night a side project gets real traffic. Without operational habits, failures do not stay polite and small. They cluster into three recurring nightmares, each with an everyday counterpart:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Failure 1 · Peak-hour collapse</span><span class="lz-v"><strong>Everyday analogy:</strong> swapping a burnt-out lightbulb in an operating room by flipping the main building breaker instead of switching to the backup circuit. Pushing unvalidated code, running a table-locking migration, or letting an unbounded queue swallow peak traffic turns a busy evening into cascading 502s and timeouts.</span></div>
  <div class="lz-layer"><span class="lz-k">Failure 2 · Unrecoverable backups</span><span class="lz-v"><strong>Everyday analogy:</strong> hanging a fire extinguisher on the wall for three years without ever checking its pressure gauge — when smoke fills the room, you pull the trigger and nothing comes out. A nightly cron dump that was never restored is a wish, not a backup.</span></div>
  <div class="lz-layer"><span class="lz-k">Failure 3 · Silent data leaks</span><span class="lz-v"><strong>Everyday analogy:</strong> leaving your warehouse back door unlocked with no inventory ledger and no sign-in book — you only find out your goods were stolen when someone posts photos of them online. Raw PII in logs, production keys reused on dev laptops, and missing audit trails turn small mistakes into major privacy breaches.</span></div>
</div>

<p>Let us inspect all three failures with real public incidents, real lessons from <code>cuongthai.com</code>, and three live scripts you can see right now.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-3-khoa-va-thoi-gian">Deploy to VPS 5.3 — Locks &amp; migrations</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy to VPS 10.3 — Broken backups that lie</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy to VPS 10.4 — Restore is the only proof</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3 — PII in error reports</a>, and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Logs A–Z 16.3 — Never log secrets or PII</a>: the fundamentals of single-VPS migration locks, backup verification, and scrubbing sensitive fields from logs and Sentry. This course builds directly on top of them for multi-node peaks, timed disaster-recovery drills, column-level encryption, and tamper-evident audit logs anchored outside the database.</p></div>

<h4>Disaster A — Peak-hour overload</h4>
<p>When a peak hits — like university semester registration at 00:00 or a concert ticket drop such as <strong>Ticketmaster on 15/11/2022</strong> during the Taylor Swift Eras Tour presale, where surging demand overwhelmed the platform — incoming requests arrive faster than unguarded servers can drain their queues. In production, clients that time out often retry automatically or mash F5, multiplying the load even further. The core defenses against predictable surges are <strong>virtual waiting rooms</strong> (metering users in at a fixed rate), <strong>concurrency caps</strong>, and <strong>early load shedding</strong> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Lesson 3.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Lesson 3.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a>).</p>
<p><strong>Unsafe deploys and table-locking migrations trigger the exact same collapse:</strong> peak-hour outages do not require external traffic surges. Killing in-flight connections without graceful shutdown (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Lesson 4.2</a>), running a table-locking <code>ALTER TABLE</code> during busy hours so every worker piles up behind the lock (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-4-migration">Lesson 4.4</a>), or pushing an unvalidated configuration change globally all choke capacity instantly. A verified real-world example is the <strong>Cloudflare outage on 18/11/2025</strong> (official postmortem linked below): a ClickHouse permission change caused an automatically generated Bot Management feature file to double in size and exceed a 200-feature limit in the core proxy, triggering global 5xx errors from 11:20 UTC until core traffic recovered around 14:30 UTC (full recovery 17:06 UTC). Defenses: validate self-generated config files like untrusted input, roll out changes in stages, and keep a global kill switch (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-5-cau-hinh">Lesson 4.5</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Lesson 12.3</a>).</p>
<p><strong>Run Experiment 1 on your own machine (Node 22+, standalone):</strong> <code>chay/vhl-0-9-bat-dau-hoc-xong/01-sap-gio-cao-diem-va-bo-tai.mjs</code> starts two real HTTP servers on ports <code>19811</code> and <code>19812</code>, each capable of 4 concurrent work slots taking 120 ms (~33 req/s capacity). An <strong>open load model</strong> fires 36 requests every 18 ms (~55 req/s, deliberately above capacity) with a 350 ms client timeout. <em>Note: Demo 1 does not simulate retries; the 12/36 timeouts happen purely because the server keeps processing requests whose callers already timed out and walked away (retry storms are simulated separately in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Lesson 3.1</a>).</em> Compare an unbounded queue (Scenario A) against early load shedding capped at 8 in-flight requests returning HTTP <code>503</code> immediately with <code>Retry-After: 1</code> (Scenario B):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-sap-gio-cao-diem-va-bo-tai.mjs — Unbounded queue timeouts (no retries simulated) vs early load shedding (503).</span>
import http from 'node:http';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timerThoat = setTimeout(() =&gt; process.exit(1), 15000);
timerThoat.unref();

function tinhPhanVi(mang, p) {
  if (!mang.length) return 0;
  const daSap = [...mang].sort((a, b) =&gt; a - b);
  const idx = Math.min(daSap.length - 1, Math.ceil((p / 100) * daSap.length) - 1);
  return daSap[idx];
}

async function chayMoPhong(ten, port, { gioiHanDongThoi }) {
  const SUC_XU_LY_SONG_SONG = 4; <span class="tok-comment">// 4 concurrent worker slots (like 4 DB connections)</span>
  const THOI_GIAN_XU_LY_MS = 120;
  const CLIENT_TIMEOUT_MS = 350;
  const TONG_REQUEST = 36;
  const NHIP_GUI_MS = 18; <span class="tok-comment">// Open load model: 1 req every 18 ms (~55 req/s &gt; ~33 req/s capacity)</span>

  let dangChoVaLam = 0;
  let dangLam = 0;
  const hangCho = [];

  function chayTiep() {
    while (dangLam &lt; SUC_XU_LY_SONG_SONG &amp;&amp; hangCho.length &gt; 0) {
      const tacVu = hangCho.shift();
      dangLam++;
      tacVu().finally(() =&gt; {
        dangLam--;
        chayTiep();
      });
    }
  }

  const server = http.createServer((req, res) =&gt; {
    if (gioiHanDongThoi !== null &amp;&amp; dangChoVaLam &gt;= gioiHanDongThoi) {
      res.writeHead(503, {
        'Content-Type': 'text/plain',
        'Retry-After': '1',
        Connection: 'close',
      });
      res.end('overload: load shed');
      return;
    }

    dangChoVaLam++;
    hangCho.push(async () =&gt; {
      try {
        await sleep(THOI_GIAN_XU_LY_MS);
        if (!res.destroyed) {
          res.writeHead(200, { 'Content-Type': 'text/plain', Connection: 'close' });
          res.end('booked');
        }
      } finally {
        dangChoVaLam--;
      }
    });
    chayTiep();
  });

  await new Promise((r) =&gt; server.listen(port, '127.0.0.1', r));

  let ok200 = 0, boTai503 = 0, timeoutLoi = 0;
  const doTreOk = [];
  const cacLoiGoi = [];

  try {
    for (let i = 1; i &lt;= TONG_REQUEST; i++) {
      const t0 = Date.now();
      const boHuy = new AbortController();
      const hen = setTimeout(() =&gt; boHuy.abort(), CLIENT_TIMEOUT_MS);
      cacLoiGoi.push(
        fetch(&#96;http://127.0.0.1:&#36;{port}/book?id=&#36;{i}&#96;, { signal: boHuy.signal })
          .then(async (r) =&gt; {
            await r.text();
            const ms = Date.now() - t0;
            if (r.status === 200) { ok200++; doTreOk.push(ms); }
            else if (r.status === 503) boTai503++;
            else timeoutLoi++;
          })
          .catch((err) =&gt; {
            if (err?.name === 'AbortError') timeoutLoi++;
            else throw err;
          })
          .finally(() =&gt; clearTimeout(hen))
      );
      await sleep(NHIP_GUI_MS);
    }
    await Promise.all(cacLoiGoi);
    await sleep(200);
    const p50 = tinhPhanVi(doTreOk, 50);
    const p99 = tinhPhanVi(doTreOk, 99);
    console.log(
      &#96;[&#36;{ten}] 200 OK=&#36;{String(ok200).padStart(2)} | 503 bo tai=&#36;{String(boTai503).padStart(2)} | timeout=&#36;{String(timeoutLoi).padStart(2)} | p50(OK)=&#36;{p50} ms | p99(OK)=&#36;{p99} ms&#96;
    );
  } finally {
    server.closeAllConnections?.();
    await new Promise((r) =&gt; server.close(r));
  }
}

console.log('=== DEMO 1: DINH TAI MO HINH MO (36 REQUEST, GUI MOI 18 ms, CLIENT TIMEOUT 350 ms) ===');
await chayMoPhong('A - Khong gioi han (hang cho vo tan)', 19811, { gioiHanDongThoi: null });
await chayMoPhong('B - Bo tai som (tran 8 dong thoi)   ', 19812, { gioiHanDongThoi: 8 });</code></pre>
<div class="out">=== DEMO 1: DINH TAI MO HINH MO (36 REQUEST, GUI MOI 18 ms, CLIENT TIMEOUT 350 ms) ===
[A - Khong gioi han (hang cho vo tan)] 200 OK=24 | 503 bo tai= 0 | timeout=12 | p50(OK)=208 ms | p99(OK)=334 ms
[B - Bo tai som (tran 8 dong thoi)   ] 200 OK=28 | 503 bo tai= 8 | timeout= 0 | p50(OK)=226 ms | p99(OK)=244 ms</div>
<p><em>(Measured on authoring machine: macOS arm64, Node 26.8.1, single run — exact counts and millisecond percentiles will vary slightly on your machine.)</em></p>
<p>Look at the numbers carefully: Scenario B rejected 8 excess requests immediately with <code>503</code> — and ended up serving <strong>more successful bookings (28 vs 24)</strong> with <strong>zero timeouts (0 vs 12)</strong> and a much tighter <strong>p99 of 244 ms vs 334 ms</strong>! Why? Because in Scenario A, the server wasted worker slots processing requests whose callers had already given up at 350 ms. <strong>The operational trade-off:</strong> capping concurrency at 8 (2× the 4 worker slots) intentionally rejects overflow traffic early, which can slightly hurt peak acceptance if a burst is brief (under 100 ms); in return, it prevents queue death spirals and protects tail latency. You calibrate that cap from your real DB pool size and target p99 (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a>).</p>

<h4>Disaster B — Backups that exist on disk but cannot restore your data</h4>
<p>Before reading the incident and commands below, keep five quick PostgreSQL/operations terms handy so nothing feels mysterious on day one:</p>
<ul>
  <li><strong>Replica:</strong> a standby database server continuously copying writes from the primary server for failover or read offloading.</li>
  <li><strong><code>pg_dump</code>:</strong> PostgreSQL's built-in command-line tool that exports a database's schema and rows into a SQL (or archive) file.</li>
  <li><strong><code>ON_ERROR_STOP</code> (<code>psql -v ON_ERROR_STOP=1</code>):</strong> a flag that forces <code>psql</code> to abort immediately with a non-zero exit code if any SQL statement fails during restore, instead of silently skipping broken tables.</li>
  <li><strong>LVM snapshot:</strong> an OS-level point-in-time freeze/image of a disk volume so blocks can be copied cleanly without stopping the server for long.</li>
  <li><strong>PITR (Point-in-Time Recovery):</strong> restoring a database to an exact second in the past (for example, 1 second before an accidental <code>DELETE</code>) by replaying transaction logs (WAL) on top of a base backup.</li>
</ul>
<p>On <strong>31 January 2017</strong>, <strong>GitLab.com</strong> suffered one of the most instructive data-operations outages in history (documented in GitLab's official postmortem). Heavy spam load caused PostgreSQL replication lag; while trying to fix the lagging replica, an engineer accidentally deleted the data directory on the <strong>primary</strong> database host instead of the secondary. Then came the second shock: none of the automated backup mechanisms could restore cleanly — <code>pg_dump</code> had been failing silently due to a PostgreSQL version mismatch, and the failure alert emails were never delivered. GitLab had to recover from an LVM disk snapshot taken earlier for staging, losing roughly <strong>six hours</strong> of production data (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Lesson 6.4</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-4-gitlab-2017">Lesson 12.4</a>).</p>
<p><strong>Primary hands-on drill — run directly on your own local PostgreSQL</strong> (not executed here — needs a local PostgreSQL service; reproduces both the "lying backup" from a misconfigured cron dumping the default empty <code>postgres</code> DB and a verified restore drill):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1) Create a sample production DB (200 rows) + two scratch restore DBs</span>
createdb labflow_prod_demo &amp;&amp; createdb labflow_drill_bad &amp;&amp; createdb labflow_drill_ok
psql -d labflow_prod_demo -c "CREATE TABLE lab_bookings(id serial PRIMARY KEY, student_code text); INSERT INTO lab_bookings(student_code) SELECT 'SE18'||lpad(g::text,4,'0') FROM generate_series(1,200) g;"

<span class="tok-comment"># 2) Reproduce a "misconfigured cron" dumping empty 'postgres' instead of 'labflow_prod_demo'</span>
pg_dump postgres &gt; /tmp/labflow_nham_db.sql
wc -c /tmp/labflow_nham_db.sql   <span class="tok-comment"># Non-zero (~665 bytes of SQL headers!), so 'test -s' lies and says OK</span>
psql -v ON_ERROR_STOP=1 -d labflow_drill_bad -f /tmp/labflow_nham_db.sql
psql -d labflow_drill_bad -c "SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_name='lab_bookings';"

<span class="tok-comment"># 3) Dump the RIGHT database, restore with ON_ERROR_STOP=1, and verify row count + latest row</span>
pg_dump labflow_prod_demo &gt; /tmp/labflow_ok.sql
psql -v ON_ERROR_STOP=1 -d labflow_drill_ok -f /tmp/labflow_ok.sql
psql -d labflow_drill_ok -c "SELECT count(*), max(student_code) FROM lab_bookings;"

<span class="tok-comment"># 4) Clean up temporary databases and files</span>
dropdb labflow_drill_bad &amp;&amp; dropdb labflow_drill_ok &amp;&amp; dropdb labflow_prod_demo
rm /tmp/labflow_nham_db.sql /tmp/labflow_ok.sql</code></pre>
<p><strong>Sample run from the authoring machine (automated with the internal <code>pg-tam.mjs</code> helper):</strong> To capture reproducible timings on a clean throwaway PostgreSQL 14.19 cluster (port <code>19813</code>), the authoring script <code>chay/vhl-0-9-bat-dau-hoc-xong/02-sao-luu-noi-doi-pg.mjs</code> automates the exact same two scenarios above. <em>(Because it imports the authoring harness <code>../../cong-cu/pg-tam.mjs</code>, read this as a measured reference output from the authoring machine and use the standalone commands above to practice on your own PostgreSQL.)</em></p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-sao-luu-noi-doi-pg.mjs — Authoring-machine reference run (uses internal pg-tam.mjs): lying backup vs verified restore.</span>
import fs from 'node:fs';
import path from 'node:path';
import { batPgTam } from '../../cong-cu/pg-tam.mjs';

const timerThoat = setTimeout(() =&gt; process.exit(1), 20000);
timerThoat.unref();

const pg = await batPgTam(19813);
const thuMucSaoLuu = path.join(pg.thuMuc, 'backup-drill');
fs.mkdirSync(thuMucSaoLuu, { recursive: true });

try {
  pg.psql('CREATE DATABASE labflow_prod;');
  pg.psql('CREATE DATABASE labflow_drill_ok;');
  pg.psql('CREATE DATABASE labflow_drill_hong;');

  pg.psql(
    &#96;
    CREATE TABLE lab_bookings (
      id serial PRIMARY KEY,
      student_code text NOT NULL,
      room_code text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    INSERT INTO lab_bookings (student_code, room_code)
    SELECT 'SE18' || lpad(g::text, 4, '0'), 'LAB-A' || (101 + (g % 5))
    FROM generate_series(1, 200) AS g;
  &#96;,
    { db: 'labflow_prod' }
  );

  const dongGoc = pg.psql('SELECT count(*) FROM lab_bookings;', { db: 'labflow_prod' });
  console.log('=== DEMO 2: SAO LUU NOI DOI VS DIEN TAP PHUC HOI CO BAM GIO (POSTGRESQL THAT) ===');
  console.log(&#96;Du lieu goc trong labflow_prod : &#36;{dongGoc} dong&#96;);

  <span class="tok-comment">// Scenario A: silent misconfigured cron dumping empty 'postgres' instead of 'labflow_prod'</span>
  const tepHong = path.join(thuMucSaoLuu, 'labflow-cron-nham-db.sql');
  const dumpNham = pg.chay('pg_dump', ['postgres']);
  fs.writeFileSync(tepHong, dumpNham, 'utf8');
  const kichThuocHong = fs.statSync(tepHong).size;
  console.log(&#96;[A - Cron nham DB] Tep ton tai? CO | kich thuoc=&#36;{kichThuocHong} byte -&gt; nhin bang mat tuong "da sao luu"&#96;);

  pg.chay('psql', ['-v', 'ON_ERROR_STOP=1', '-d', 'labflow_drill_hong', '-f', tepHong]);
  const bangTrongDrillHong = pg.psql(
    "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'lab_bookings';",
    { db: 'labflow_drill_hong' }
  );
  console.log(&#96;[A - Khi thu phuc hoi] Bang lab_bookings co ton tai? &#36;{bangTrongDrillHong === '1' ? 'CO' : 'KHONG (MAT SACH DU LIEU)'}&#96;);

  <span class="tok-comment">// Scenario B: dump the right DB + timed restore into a scratch DB + verify row count &amp; latest record</span>
  const tepDung = path.join(thuMucSaoLuu, 'labflow-prod-chuan.sql');
  const tDump0 = Date.now();
  const dumpDung = pg.chay('pg_dump', ['labflow_prod']);
  fs.writeFileSync(tepDung, dumpDung, 'utf8');
  const msDump = Date.now() - tDump0;
  const kichThuocDung = fs.statSync(tepDung).size;

  const tPhucHoi0 = Date.now();
  pg.chay('psql', ['-v', 'ON_ERROR_STOP=1', '-d', 'labflow_drill_ok', '-f', tepDung]);
  const msPhucHoi = Date.now() - tPhucHoi0;

  const dongPhucHoi = pg.psql('SELECT count(*) FROM lab_bookings;', { db: 'labflow_drill_ok' });
  const banGhiCuoi = pg.psql('SELECT student_code FROM lab_bookings ORDER BY id DESC LIMIT 1;', {
    db: 'labflow_drill_ok',
  });

  console.log(
    &#96;[B - Dien tap dung] pg_dump=&#36;{msDump} ms (&#36;{kichThuocDung} byte) | phuc hoi=&#36;{msPhucHoi} ms | kiem chung=&#36;{dongPhucHoi}/&#36;{dongGoc} dong | ban ghi cuoi=&#36;{banGhiCuoi}&#96;
  );
} finally {
  await pg.tat();
}</code></pre>
<div class="out">=== DEMO 2: SAO LUU NOI DOI VS DIEN TAP PHUC HOI CO BAM GIO (POSTGRESQL THAT) ===
Du lieu goc trong labflow_prod : 200 dong
[A - Cron nham DB] Tep ton tai? CO | kich thuoc=665 byte -&gt; nhin bang mat tuong "da sao luu"
[A - Khi thu phuc hoi] Bang lab_bookings co ton tai? KHONG (MAT SACH DU LIEU)
[B - Dien tap dung] pg_dump=73 ms (12519 byte) | phuc hoi=33 ms | kiem chung=200/200 dong | ban ghi cuoi=SE180200</div>
<p><em>(Sample output from the authoring machine: macOS arm64, Node 26.8.1, PostgreSQL 14.19, single run — dump and restore times on your machine will vary.)</em></p>
<p>Notice the terrifying detail in Scenario A: the broken dump file was <strong>665 bytes</strong> (valid SQL header lines from <code>pg_dump</code>), NOT 0 bytes — so a basic script checking <code>test -s backup.sql</code> reports "backup OK" every single night while saving zero rows! Running a scheduled restore drill costs a bit of temporary disk and compute (here 73 ms to dump, 33 ms to restore 200 rows; at tens of gigabytes you schedule it on an isolated verification instance), and in exchange gives you real measured RTO and proof that your rows actually come back.</p>

<h4>Disaster C — Leaking personal data without even realising it</h4>
<p>Most data breaches do not look like Hollywood hacking scenes. They happen quietly through three everyday operational oversights: dumping raw request payloads into log files, reusing production storage or email keys on a developer laptop, or having no tamper-evident audit trail to answer "who read student citizen IDs last month?".</p>
<div class="note-ct"><strong>Real incidents from <code>cuongthai.com</code> (when operational guardrails were still missing):</strong>
<ul>
  <li><strong>02/07/2026:</strong> production ran an older incomplete build that never mounted <code>/api/v1/gifs</code>, silently returning 404 until noticed — fixed by adding a post-deploy smoke test that fails the release if any core GET route returns 404.</li>
  <li><strong>19–20/08/2026 (desktop release pipeline):</strong> multiple concurrent sessions triggered <strong>11 version bumps in 4.5 hours</strong>; some bumped versions were never published, and one version was built twice over the same release because GitHub Actions <code>concurrency:</code> only <em>queues</em> overlapping runs rather than <em>rejecting</em> duplicates — fixed with a single release script checking for active builds and unpublished versions plus a workflow guard blocking overwrites.</li>
  <li><strong>23/09/2026:</strong> the deploy script pushed current <code>HEAD</code> instead of the exact commit just deployed, leaking <strong>26 undeployed commits</strong> to GitHub — fixed by pinning the exact commit SHA at script start.</li>
  <li><strong>10/10/2026:</strong> a local dev/test run used real production Cloudflare R2 credentials, polluting the production bucket with <strong>98 test files</strong> that had to be cleaned by hand, while an automated test run sent real report emails and triggered dozens of bounces to fake addresses — fixed by enabling a mandatory automatic storage and email sandbox whenever the environment is not production.</li>
</ul></div>

<p><strong>Run Experiment 3 on your own machine (Node 22+, standalone):</strong> <code>chay/vhl-0-9-bat-dau-hoc-xong/03-lo-du-lieu-khong-biet.mjs</code> compares naive logging (which dumps raw phone and citizen ID numbers into plain text logs) against three layers you will master in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">Chapter 7</a>: log redaction, <code>AES-256-GCM</code> column encryption (using a <strong>demo-only</strong> local key), and a <code>SHA-256</code> hash-chained tamper-evident audit log — showing why silent edits and tail truncation are only caught when the chain's head hash is anchored where the writer cannot modify it:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-lo-du-lieu-khong-biet.mjs — Raw PII log leak vs redaction + AES-256-GCM (demo key) + anchored hash-chained audit log.</span>
import crypto from 'node:crypto';

<span class="tok-comment">// WARNING — DEMO ONLY: NEVER hardcode encryption keys in source code or Git in production!</span>
<span class="tok-comment">// In production, load keys from a KMS/Secret Manager (or runtime env), use envelope encryption, and rotate keys.</span>
const KHOA_DEMO = crypto
  .createHash('sha256')
  .update(process.env.DEMO_FIELD_KEY || 'chi-dung-cho-demo-cuc-bo-khong-dung-prod')
  .digest();

const payloadDatPhong = {
  studentCode: 'SE180125',
  fullName: 'Nguyen Minh Tuan',
  phone: '0912345678',
  cccd: '001204009876',
  roomCode: 'LAB-A201',
};

function cheDuLieuCaNhan(obj) {
  return {
    studentCode: obj.studentCode,
    fullName: obj.fullName[0] + '***', <span class="tok-comment">// Pseudonymised — still personal data when paired with studentCode</span>
    phone: '***' + obj.phone.slice(-3),
    cccd: '[REDACTED]',
    roomCode: obj.roomCode,
  };
}

function maHoaCot(vanBan, khoa) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', khoa, iv);
  const banMa = Buffer.concat([cipher.update(vanBan, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return &#96;&#36;{iv.toString('hex')}:&#36;{tag.toString('hex')}:&#36;{banMa.toString('hex')}&#96;;
}

function giaiMaCot(chuoiMa, khoa) {
  const [ivHex, tagHex, dataHex] = chuoiMa.split(':');
  const decipher = crypto.createDecipheriv('aes-256-gcm', khoa, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8');
}

function taoChuoiKiemToan(suKien) {
  const so = [];
  let prevHash = '0'.repeat(64);
  for (const sk of suKien) {
    const noiDung = JSON.stringify({ ...sk, prevHash });
    const hash = crypto.createHash('sha256').update(noiDung).digest('hex');
    so.push({ ...sk, prevHash, hash });
    prevHash = hash;
  }
  return so;
}

<span class="tok-comment">// A SHA-256 chain only catches silent edits or tail truncation when verified against an external headHashNeo</span>
<span class="tok-comment">// stored where the DB writer cannot modify it (HMAC with external key, WORM storage, or a separate system).</span>
function kiemChuoiKiemToan(so, headHashNeo) {
  let prevHash = '0'.repeat(64);
  for (let i = 0; i &lt; so.length; i++) {
    const { hash, ...phanConLai } = so[i];
    if (phanConLai.prevHash !== prevHash) return { hopLe: false, viTriLoi: i, lyDo: 'dut_chuoi' };
    const tinhLai = crypto.createHash('sha256').update(JSON.stringify(phanConLai)).digest('hex');
    if (tinhLai !== hash) return { hopLe: false, viTriLoi: i, lyDo: 'sai_hash' };
    prevHash = hash;
  }
  if (headHashNeo &amp;&amp; prevHash !== headHashNeo) {
    return { hopLe: false, viTriLoi: so.length, lyDo: 'lech_head_hash_neo' };
  }
  return { hopLe: true, viTriLoi: -1 };
}

console.log('=== DEMO 3: LO DU LIEU TRONG LOG VS CHE + MA HOA COT + NHAT KY KIEM TOAN ===');
console.log('1) Log tho (NGUY HIEM)      :', JSON.stringify(payloadDatPhong));
console.log('2) Log da che (gia danh)    :', JSON.stringify(cheDuLieuCaNhan(payloadDatPhong)));

const cccdDaMaHoa = maHoaCot(payloadDatPhong.cccd, KHOA_DEMO);
console.log('3) Cot cccd luu DB (demo)   :', cccdDaMaHoa.slice(0, 44) + '... (AES-256-GCM)');
console.log('   Giai ma khi co khoa      :', giaiMaCot(cccdDaMaHoa, KHOA_DEMO));

const soKiemToan = taoChuoiKiemToan([
  { seq: 1, actor: 'svc_booking', action: 'INSERT_BOOKING', target: 'SE180125' },
  { seq: 2, actor: 'staff_an', action: 'READ_CCCD', target: 'SE180125' },
  { seq: 3, actor: 'svc_backup', action: 'VERIFY_RESTORE', target: 'labflow_prod' },
]);
<span class="tok-comment">// Anchor the chain head hash in WORM/append-only storage or an external system outside the DB</span>
const headHashNeo = soKiemToan.at(-1).hash;
console.log('4) Kiem so goc (co neo)     :', JSON.stringify(kiemChuoiKiemToan(soKiemToan, headHashNeo)));

<span class="tok-comment">// Suppose an insider alters entry 2 to hide reading a student's citizen ID</span>
const soBiSua = structuredClone(soKiemToan);
soBiSua[1].action = 'READ_ROOM_LIST';
console.log('5) Sua len dong 2           :', JSON.stringify(kiemChuoiKiemToan(soBiSua, headHashNeo)));

<span class="tok-comment">// Suppose an attacker with DB write access truncates the last entry (or recomputes the whole chain)</span>
const soBiCatDuoi = soKiemToan.slice(0, 2);
console.log('6) Cat bot dong cuoi (khong neo):', JSON.stringify(kiemChuoiKiemToan(soBiCatDuoi)));
console.log('   Cat bot dong cuoi (co neo)   :', JSON.stringify(kiemChuoiKiemToan(soBiCatDuoi, headHashNeo)));</code></pre>
<div class="out">=== DEMO 3: LO DU LIEU TRONG LOG VS CHE + MA HOA COT + NHAT KY KIEM TOAN ===
1) Log tho (NGUY HIEM)      : {"studentCode":"SE180125","fullName":"Nguyen Minh Tuan","phone":"0912345678","cccd":"001204009876","roomCode":"LAB-A201"}
2) Log da che (gia danh)    : {"studentCode":"SE180125","fullName":"N***","phone":"***678","cccd":"[REDACTED]","roomCode":"LAB-A201"}
3) Cot cccd luu DB (demo)   : 074e8efd6c83ada3afedf1f2:2e654048bfad371b5b6... (AES-256-GCM)
   Giai ma khi co khoa      : 001204009876
4) Kiem so goc (co neo)     : {"hopLe":true,"viTriLoi":-1}
5) Sua len dong 2           : {"hopLe":false,"viTriLoi":1,"lyDo":"sai_hash"}
6) Cat bot dong cuoi (khong neo): {"hopLe":true,"viTriLoi":-1}
   Cat bot dong cuoi (co neo)   : {"hopLe":false,"viTriLoi":2,"lyDo":"lech_head_hash_neo"}</div>
<p><em>(Measured on authoring machine: macOS arm64, Node 26.8.1, single run — the random IV makes your hex ciphertext unique on every run, while verification results match identically.)</em></p>
<div class="callout warn"><p><strong>Three critical caveats you must never miss from Demo 3:</strong> (1) <strong>Demo-only key:</strong> deriving a key from a hardcoded string in source code is strictly for local illustration — once a key lives in Git, it is no longer an "external key." In production, fetch keys from a <strong>KMS or secret manager</strong> (or runtime-injected environment variables), use <strong>envelope encryption</strong> (wrapping per-table/per-record data keys with a KMS master key), and schedule <strong>key rotation</strong> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-2-ma-hoa">Lesson 7.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-3-bi-mat">Lesson 7.3</a>). (2) <strong>Masked ≠ anonymised:</strong> masked fields like <code>"N***"</code> and <code>"***678"</code> (especially alongside <code>studentCode</code>) are still <em>pseudonymised personal data</em>, not anonymous — masking shrinks log exposure, it does not remove privacy obligations. (3) <strong>Hash chains require an external anchor:</strong> plain <code>SHA-256</code> alone inside the same DB can be defeated by anyone with write access who recomputes every hash or simply truncates the trailing rows (look at line <code>6)</code> without an anchor returning <code>hopLe: true</code>!). Silent edits and truncation are only caught <em>if the head hash is anchored somewhere the writer cannot modify</em>: via <strong>HMAC with a key stored outside the DB</strong>, periodic export to <strong>WORM / append-only storage</strong> (such as Object Lock), or shipping hashes to an independent system (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-4-quyen-toi-thieu">Lesson 7.4</a>).</p></div>
<p><strong>Trade-off &amp; legal context:</strong> column encryption with an external key protects sensitive fields even if someone steals a raw SQL dump, at the price of extra key-management discipline (lose the key and you cannot decrypt) and losing direct SQL <code>LIKE</code> search on that column. Under Vietnam's <strong>Personal Data Protection Law 91/2025/QH15</strong> and <strong>Decree 356/2025/ND-CP</strong> (effective 01/01/2026, replacing Decree 13/2023/ND-CP; administrative sanctions under Decree 330/2026/ND-CP) — and internationally under <strong>GDPR Article 33</strong> (reporting to the supervisory authority within 72 hours where feasible) — you must know what personal data you hold, who accessed it, and whether it leaked (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-5-phap-ly">Lesson 7.5</a>; always read the official decree for exact notification deadlines; this is engineering operations guidance, not legal advice).</p>
<p><strong>The attacker's perspective — why unverified operations is a gift to intruders:</strong> attackers do not always break into the database directly. If your team logs raw tokens or citizen IDs (Demo 3), anyone compromising a log shipper or staging server harvests all users at once. If a ransomware operator encrypts your primary server, they also hunt for connected backup paths — and if your backups were never verified off-host (Demo 2), you have zero leverage. And if your public endpoints have no load shedding or edge rate limits (Demo 1), a modest botnet can exhaust your worker slots and knock out legitimate users within seconds.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating "a backup file exists on disk" or "copying prod .env to test locally" as harmless shortcuts.</strong> Both shortcuts look innocent until the day they cost you everything. As Demo 2 proved, a 665-byte dump of the wrong database passes file-existence checks while holding zero production rows. And as <code>cuongthai.com</code>'s 10/10/2026 incident proved, one test script run against production R2/email credentials leaves 98 junk files on live storage and fires real emails to fake addresses. Automate restore verification and enforce automatic dev/test sandboxes from day one.</p></div>

<h3>2. What you can actually do after this course — and the roles that hire for it</h3>
<p>Reading "I know SRE and DevOps" on a resume tells an interviewer nothing. Finishing this course gives you <strong>concrete, measurable operational artifacts</strong> built on LabFlow (or your chosen capstone system) that match real engineering roles — from an FPT Software OJT internship in Node.js or Java/Spring Boot up to mid-level backend, SRE, and Platform roles:</p>
<table>
  <thead>
    <tr><th>Career track</th><th>What a typical week looks like</th><th>Course chapters that map directly</th><th>Proof you can show in interviews / CV</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Backend Engineer owning production</strong> (Node.js / Spring Boot)</td><td>Ship features safely via canary, write non-locking migrations, tune slow SQL, protect PII, keep API within SLO</td><td>Ch 1, 3, 4, 5, 7, 9, 10</td><td>Zero-downtime graceful-shutdown server, non-locking PostgreSQL migration + batch backfill script, PII redaction &amp; column encryption module</td></tr>
    <tr><td><strong>Site Reliability Engineer (SRE)</strong></td><td>Define SLIs/SLOs &amp; error budgets, forecast peak capacity, cut alert fatigue, run game days &amp; blameless postmortems</td><td>Ch 1, 2, 3, 9, 11, 12, 13</td><td>Signed SLO + burn-rate alert rules computed from logs, peak-day T-7 checklist, chaos fault-injection results &amp; postmortem report</td></tr>
    <tr><td><strong>DevOps / Platform Engineer</strong></td><td>Build safe golden paths for CI/CD, config validation, secrets rotation, patching cadences, upgrade tooling</td><td>Ch 4, 7, 8, 10, 12</td><td>Staged rollout + config validator gate, automated backup/restore drill pipeline, software EOL &amp; upgrade runbook</td></tr>
    <tr><td><strong>Database Reliability Engineer (DBRE)</strong></td><td>Operate streaming replicas, time failovers, tame connection storms with PgBouncer, manage autovacuum/bloat &amp; major upgrades</td><td>Ch 4.4, Ch 5, Ch 6, Ch 10.2</td><td>Timed replica promotion log, <code>pg_stat_statements</code> tuning report, timed PITR restore before an accidental <code>DELETE</code>, <code>pg_upgrade --check</code> log</td></tr>
  </tbody>
</table>
<p><strong>What if you are a student preparing for OJT first?</strong> You do <em>not</em> need the job title "SRE" to use this course. Every backend team at FPT Software, product startups, and banks loves an intern or fresher who knows not to run a blocking <code>ALTER TABLE</code> at noon, never commits secrets or logs user phone numbers, writes a proper graceful-shutdown hook, and reads p99 latency instead of guessing.</p>

<h3>3. The 13-chapter map: how every operational layer connects</h3>
<p>This course is not a random playlist of tools. Every chapter solves the exact problem uncovered by the chapter before it — moving from setting numeric targets to surviving peak traffic, changing live systems safely, protecting data, observing at scale, upgrading without panic, and proving everything under fire:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Measure &amp; Size (Ch 1–2): SLOs → Capacity &amp; Cost</div><div class="lz-nsub">Define measurable SLIs/SLOs and error budgets (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Ch 1</a>), then forecast load, find one node's breaking point, plan N+1 headroom, and track cost per 1,000 users (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Ch 2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Survive Peaks &amp; Ship Safely (Ch 3–4): Traffic Defense → Zero-Downtime Change</div><div class="lz-nsub">Defend flash sales and registration peaks with CDN, queues, load shedding, and kill switches (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Ch 3</a>), then ship code, config, and DB migrations safely via draining, canary, and <code>lock_timeout</code> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-1-nguon-su-co">Ch 4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Keep Data Alive (Ch 5–6): Database Ops → Backups, PITR &amp; DR Drills</div><div class="lz-nsub">Operate PostgreSQL streaming replicas, timed failover, connection pools, slow queries, and autovacuum (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Ch 5</a>), then prove RPO/RTO with continuous WAL archiving, PITR, DR tiers, and timed drills (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-1-rpo-rto-quy-mo">Ch 6</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Protect Users &amp; Systems (Ch 7–8): Privacy &amp; Data Protection → Security Ops</div><div class="lz-nsub">Map personal data, encrypt columns, rotate secrets, enforce least privilege, build audit trails, and apply Vietnam's personal data rules (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">Ch 7</a>), then run disciplined patching, WAF/DDoS operator controls, bastion/MFA access, and 24-hour leak response (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-1-va-loi">Ch 8</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">See, Upgrade &amp; Prove Under Fire (Ch 9–13): Observability → Upgrades → Chaos → Outages → Capstone</div><div class="lz-nsub">Standardise golden-signal dashboards &amp; cut alert fatigue (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-1-tin-hieu-vang">Ch 9</a>), plan major PostgreSQL/Node upgrades (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-1-vong-doi">Ch 10</a>), inject controlled faults (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Ch 11</a>), dissect real global outages (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-1-meta-2021">Ch 12</a>), and run the live LabFlow capstone drill (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Ch 13</a>).</div></div></div>
</div>

<table>
  <thead>
    <tr><th>Chapter</th><th>Core operational question</th><th>Signature hands-on lab / timed drill</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Section 0</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lab Setup</a></td><td>How do I run a real mini-production lab locally?</td><td>Boot Node cluster + PG primary/replica + Redis + load generator; LabFlow risk table</td></tr>
    <tr><td><strong>Ch 1</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">SLIs &amp; SLOs</a></td><td>How reliable is reliable enough in numbers?</td><td>Compute SLIs &amp; multi-window burn-rate alerts from real access logs</td></tr>
    <tr><td><strong>Ch 2</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Capacity &amp; Cost</a></td><td>How many nodes do we need and what does each user cost?</td><td>Step-load one node until p99 breaks; calculate N+1 headroom &amp; cost per 1,000 users</td></tr>
    <tr><td><strong>Ch 3</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Surviving Peaks</a></td><td>How do we stay upright at 00:00 flash sale / registration?</td><td>Simulate retry storms, Redis atomic reservation, 503 load shedding &amp; dynamic kill switch</td></tr>
    <tr><td><strong>Ch 4</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-1-nguon-su-co">Safe Change</a></td><td>How do we deploy code, config &amp; SQL without downtime?</td><td>Zero-drop <code>SIGTERM</code> drain, canary stop rule, live PG <code>lock_timeout</code> &amp; <code>CONCURRENTLY</code></td></tr>
    <tr><td><strong>Ch 5</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Database Ops</a></td><td>How do we keep PostgreSQL fast and survive primary death?</td><td>Measure streaming lag, promote replica on a stopwatch, catch blockers &amp; autovacuum bloat</td></tr>
    <tr><td><strong>Ch 6</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-1-rpo-rto-quy-mo">Backup &amp; DR</a></td><td>How fast can we recover from a wiped table or lost region?</td><td>Live WAL archiving + timed PITR restore to 1 second before an accidental <code>DELETE</code></td></tr>
    <tr><td><strong>Ch 7</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">Data Protection</a></td><td>Where is personal data and how do we keep it from leaking?</td><td>Personal data map, AES-256-GCM column encryption, least-privilege PG roles, hash-chained audit</td></tr>
    <tr><td><strong>Ch 8</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-1-va-loi">Security Ops</a></td><td>How do we patch, defend the edge, and handle a leak?</td><td>CVE/KEV triage, origin-IP exposure checks, 24-hour leak containment playbook</td></tr>
    <tr><td><strong>Ch 9</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-1-tin-hieu-vang">Observability</a></td><td>How do we see failures clearly without exploding the bill?</td><td>Compute RED/USE metrics, measure cardinality cost, link every alert to a runbook</td></tr>
    <tr><td><strong>Ch 10</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-1-vong-doi">Upgrades</a></td><td>How do we upgrade PostgreSQL and Node before EOL?</td><td>Run real <code>pg_upgrade --check</code> (PG 14 → PG 18) and plan maintenance/read-only windows</td></tr>
    <tr><td><strong>Ch 11</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Chaos Testing</a></td><td>Does our resilience hold when dependencies actually fail?</td><td>Write a TCP fault-injection proxy (delay/drop) and prove timeout + jitter + circuit breaker</td></tr>
    <tr><td><strong>Ch 12</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-1-meta-2021">Real Outages</a></td><td>What broke Meta, CrowdStrike, Cloudflare, AWS &amp; GitLab?</td><td>Small mechanism simulations reproducing doubled configs, automation races &amp; rollout gaps</td></tr>
    <tr><td><strong>Ch 13</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Capstone</a></td><td>Can you operate LabFlow live under load and faults?</td><td>Run peak load + live canary/migration + secret timed failure drill + postmortem defense</td></tr>
  </tbody>
</table>
<p><em>Where specialised tracks continue:</em> after finishing these mechanisms, you will go even deeper into human crisis workflow in <a href="/courses/incident-response">Incident Response</a>, deep load-testing tools in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>, and cluster/distributed infrastructure in <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/ddos-protection">DDoS Protection</a>, and <a href="/courses/kafka">Apache Kafka</a> (all currently upcoming tracks on the platform).</p>

<h3>4. How to study this course: a timed-lab weekly rhythm</h3>
<p>Think of learning operations like <strong>learning to drive on a practice track with a stopwatch</strong>, not memorizing a traffic-law textbook on your sofa. Reading about failover or PITR makes you feel confident for ten minutes — until your first real error message hits and your hands freeze. In Section 0 and Chapters 1–2, a dedicated lab brings the exercises together. Chapters 3–12 put the lab inside each lesson. Each unit through Chapter 12 ends with eight questions. In Chapter 13 you complete four project steps and take a thirty-question assessment.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Read &amp; Run</span><span class="lz-t">Execute every demo locally</span><span class="lz-d">Never just read code blocks. Run each script in <code>chay/</code>, compare your numbers against the lesson output, and change one parameter to watch the metric move.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Break &amp; Time</span><span class="lz-t">Trigger the failure on purpose</span><span class="lz-d">Kill the server mid-flight, delete rows, starve connections, or tamper with a log line — then measure how many seconds detection and recovery take.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Practice + Milestone</span><span class="lz-t">Ship the chapter milestone (Sec 0–Ch 12)</span><span class="lz-d">Complete the labs and use the LabFlow tasks to build your project (for example <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-3-lab">Lab 0.3</a>) using the rubric where provided and save the artifact in your repo.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Scenario Quiz</span><span class="lz-t">Pass the 8-question check (Sec 0–Ch 12)</span><span class="lz-d">Finish the chapter's 8-question scenario quiz (starting with <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-4-quiz">Quiz 0.4</a>) where you read real logs, metrics, and configs instead of reciting definitions — then assemble everything in Chapter 13's 4 capstone steps.</span></div>
</div>

<p><strong>Run Experiment 4 on your own machine (Node 22+, standalone):</strong> <code>chay/vhl-0-9-bat-dau-hoc-xong/04-ke-hoach-hoc-va-bam-gio.mjs</code> combines the exact lesson count from the course syllabus (<strong>80 entries</strong> across 14 sections/chapters: 66 lessons including the four project steps, plus 14 assessments) with the <strong>author's own rough hour estimates</strong> (total 88.0 hours — an assumption you should adjust to your own pace), and demonstrates the timed-drill scorecard format you will maintain throughout the course:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04-ke-hoach-hoc-va-bam-gio.mjs — Study pace calculator &amp; timed-drill scorecard check.</span>
<span class="tok-comment">// Note: &#96;bai&#96; is counted from the syllabus; &#96;gioDuKien&#96; is the author's rough estimate (adjust to your pace).</span>
const CAC_CHUONG = [
  { ma: 'Mục 0', ten: 'Mở đầu &amp; dựng phòng lab', bai: 6, coLabRieng: true, gioDuKien: 4.5 },
  { ma: 'Ch 1', ten: 'SLI, SLO &amp; ngân sách lỗi', bai: 6, coLabRieng: true, gioDuKien: 5.5 },
  { ma: 'Ch 2', ten: 'Năng lực &amp; chi phí', bai: 6, coLabRieng: true, gioDuKien: 5.5 },
  { ma: 'Ch 3', ten: 'Sống sót qua đỉnh tải', bai: 7, coLabRieng: false, gioDuKien: 7.5 },
  { ma: 'Ch 4', ten: 'Thay đổi an toàn &amp; migration', bai: 6, coLabRieng: false, gioDuKien: 7.0 },
  { ma: 'Ch 5', ten: 'Vận hành PostgreSQL', bai: 6, coLabRieng: false, gioDuKien: 7.5 },
  { ma: 'Ch 6', ten: 'Sao lưu, PITR &amp; phục hồi thảm hoạ', bai: 5, coLabRieng: false, gioDuKien: 6.5 },
  { ma: 'Ch 7', ten: 'Bảo vệ dữ liệu cá nhân', bai: 7, coLabRieng: false, gioDuKien: 6.5 },
  { ma: 'Ch 8', ten: 'Vận hành bảo mật', bai: 5, coLabRieng: false, gioDuKien: 5.5 },
  { ma: 'Ch 9', ten: 'Quan sát ở quy mô lớn', bai: 5, coLabRieng: false, gioDuKien: 5.5 },
  { ma: 'Ch 10', ten: 'Nâng cấp &amp; bảo trì', bai: 5, coLabRieng: false, gioDuKien: 6.0 },
  { ma: 'Ch 11', ten: 'Chaos engineering &amp; kiểm thử độ bền', bai: 5, coLabRieng: false, gioDuKien: 6.0 },
  { ma: 'Ch 12', ten: 'Mổ xẻ sự cố thật', bai: 6, coLabRieng: false, gioDuKien: 6.0 },
  { ma: 'Ch 13', ten: 'Dự án cuối khoá: vận hành LabFlow', bai: 5, coLabRieng: false, gioDuKien: 8.5 },
];

const tongGio = CAC_CHUONG.reduce((s, c) =&gt; s + c.gioDuKien, 0);
const tongBai = CAC_CHUONG.reduce((s, c) =&gt; s + c.bai, 0);
const soChuongCoLabRieng = CAC_CHUONG.filter((c) =&gt; c.coLabRieng).length;
const tbGioMoiMuc = tongGio / CAC_CHUONG.length;

console.log('=== DEMO 4: TINH NHIP HOC VA CHAM DIEN TAP CO BAM GIO ===');
console.log(
  &#96;Khung khoa (dem that): &#36;{CAC_CHUONG.length} muc/chuong, &#36;{tongBai} muc (&#36;{soChuongCoLabRieng} lab rieng, &#36;{CAC_CHUONG.length} quiz, 4 buoc du an)&#96;
);
console.log(
  &#96;Thoi luong uoc luong tu dat cua nguoi soan: &#36;{tongGio.toFixed(1)} gio (trung binh ~&#36;{tbGioMoiMuc.toFixed(1)} gio/muc; chuong nang Ch 3, 5, 13 co the &gt; 1 tuan)&#96;
);
for (const gioMoiTuan of [6, 10]) {
  const soTuan = Math.ceil(tongGio / gioMoiTuan);
  console.log(&#96;- Nhip &#36;{String(gioMoiTuan).padStart(2)} gio/tuan -&gt; uoc tinh khoang &#36;{soTuan} tuan&#96;);
}

<span class="tok-comment">// Sample timed-drill log to verify measured metrics against target thresholds</span>
const nhatKyDienTap = [
  { moc: 'Ch 4 - Tat em khi deploy', chiSo: 'request_roi', doDuoc: 0, nguongDat: 0, donVi: 'req' },
  { moc: 'Ch 5 - Thang cap replica', chiSo: 'thoi_gian_failover', doDuoc: 18, nguongDat: 30, donVi: 'giay' },
  { moc: 'Ch 6 - Dien tap PITR', chiSo: 'rto_do_duoc', doDuoc: 42, nguongDat: 60, donVi: 'giay' },
  { moc: 'Ch 11 - Tiem do tre DB', chiSo: 'ty_le_loi_5xx', doDuoc: 0.4, nguongDat: 1.0, donVi: '%' },
];

console.log('&#92;n=== KIEM SO BAM GIO DIEN TAP MAU ===');
for (const d of nhatKyDienTap) {
  const dat = d.doDuoc &lt;= d.nguongDat;
  console.log(
    &#96;&#36;{dat ? '[DAT]     ' : '[CHUA DAT]'} &#36;{d.moc.padEnd(26)} | &#36;{d.chiSo}=&#36;{d.doDuoc} &#36;{d.donVi} (muc tieu &lt;= &#36;{d.nguongDat} &#36;{d.donVi})&#96;
  );
}</code></pre>
<div class="out">=== DEMO 4: TINH NHIP HOC VA CHAM DIEN TAP CO BAM GIO ===
Khung khoa (dem that): 14 muc/chuong, 80 muc (3 lab rieng, 14 quiz, 4 buoc du an)
Thoi luong uoc luong tu dat cua nguoi soan: 88.0 gio (trung binh ~6.3 gio/muc; chuong nang Ch 3, 5, 13 co the &gt; 1 tuan)
- Nhip  6 gio/tuan -&gt; uoc tinh khoang 15 tuan
- Nhip 10 gio/tuan -&gt; uoc tinh khoang 9 tuan

=== KIEM SO BAM GIO DIEN TAP MAU ===
[DAT]      Ch 4 - Tat em khi deploy   | request_roi=0 req (muc tieu &lt;= 0 req)
[DAT]      Ch 5 - Thang cap replica   | thoi_gian_failover=18 giay (muc tieu &lt;= 30 giay)
[DAT]      Ch 6 - Dien tap PITR       | rto_do_duoc=42 giay (muc tieu &lt;= 60 giay)
[DAT]      Ch 11 - Tiem do tre DB     | ty_le_loi_5xx=0.4 % (muc tieu &lt;= 1 %)</div>
<p><em>(The 80 entries include the quizzes; the <code>gioDuKien</code> table [4.5–8.5 h/chapter, total 88.0 h] is the author's self-set rough estimate including demos, timed labs, quizzes, and the capstone — run on macOS arm64, Node 26.8.1. Adjust <code>gioDuKien</code> and <code>gioMoiTuan</code> to match your real speed.)</em></p>
<p><strong>Choosing your weekly pace (the trade-off):</strong> under the author's rough estimate, <strong>6 hours/week</strong> (~15 weeks — averaging ~6 hours/chapter; heavier chapters like Ch 3, Ch 5, and Ch 13 can spill past one week while lighter ones balance them out alongside FPTU coursework like SWP391) gives you room to absorb each lab and apply it without burning out. At <strong>10 hours/week</strong> (~9 weeks — pre-OJT sprint), you finish before interviews start, at the cost of tighter weekends; if you fall behind, <em>never</em> skip the timed lab to binge-read the next chapter — skip optional bonus challenges instead.</p>
<p><strong>Tools to have ready before <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>:</strong> Node.js 22+ LTS, PostgreSQL (locally installed or via Docker), Redis (locally installed or via Docker), a terminal (macOS/Linux/WSL2), and a clean git repository where you will store your LabFlow operations milestones and timed-drill logs.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — binge-reading lessons like a novel without running scripts or timing yourself.</strong> Operations knowledge evaporates within days if your fingers never touch the terminal. If you read Chapter 6 about PITR without ever breaking a table and timing a restore yourself, your mind will go blank the first time a real production database flashes red. Rule of thumb: <strong>one chapter with a completed timed lab beats five chapters only skimmed with your eyes.</strong></p></div>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>Graduated production access for interns and juniors:</strong> new engineers at mature companies do <em>not</em> get admin write access to production on week one. You start with read-only dashboards and logs, run changes in isolated staging/sandbox environments (with separate storage buckets and fake/trapped email sinks), and pair with a senior on peer-reviewed migrations and deploys.</li>
  <li><strong>Shadow on-call before primary on-call:</strong> before carrying a pager alone, engineers shadow an experienced responder, read existing runbooks, and practice executing rollback and restore steps in game days while the stakes are zero.</li>
  <li><strong>Timed operational checklists:</strong> teams keep a living log of drill timings (failover duration, restore duration, rollback duration) and review them in monthly operations reviews so silent decay — like an outdated backup script or growing table bloat — gets caught before a real outage.</li>
  <li><strong>No-blame learning culture:</strong> when a mistake slips through (like pushing the wrong commit SHA or running a dev script with prod keys), strong teams fix the <em>system guardrail</em> (SHA pinning, auto-sandbox, config validator) instead of shaming the person.</li>
</ul>

<h3>🧯 If it breaks at peak hour</h3>
<p><strong>Scenario:</strong> It is Thursday evening during peak student usage on LabFlow (or evening traffic on <code>cuongthai.com</code>). A teammate pings the team chat in panic: <em>"I accidentally ran my local seed/cleanup script while my <code>.env</code> still pointed to production R2/database — fake files are appearing and some live records look overwritten!"</em> Follow this exact order:</p>
<ol>
  <li><strong>Stop the bleeding without causing a self-inflicted outage:</strong> tell the teammate to kill the local script right now (<code>Ctrl+C</code>), and revoke <em>only that teammate's personal token/credential</em> so no stray background job can keep mutating production. <strong>Do NOT rotate the live production app's DB password in-place during peak hour</strong> — running app instances will immediately lose database connections and you will trigger a self-inflicted outage! If the leaked secret <em>is</em> the shared production key/DB user and must be rotated immediately, use <strong>dual-key / dual-user rotation</strong>: create a new key/user, roll it out to the live app and verify traffic succeeds, and <em>only then</em> revoke the old key/user.</li>
  <li><strong>Freeze secondary damage without erasing clues:</strong> if database rows were corrupted, avoid running blind ad-hoc <code>DELETE</code> or <code>UPDATE</code> scripts on live production — note the exact timestamp (to the second) when the script started, because PITR recovery (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">Lesson 6.2</a>) depends on that exact timestamp.</li>
  <li><strong>Measure the exact blast radius:</strong> check storage object timestamps/prefixes, audit logs, and database row counts to see <em>exactly</em> which files, rows, or users were touched (and whether any personal data leaked externally — see <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-4-lo-du-lieu">Lesson 8.4</a> and <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Web Security 9.3</a>).</li>
  <li><strong>Restore or clean via a verified path, then build a permanent fence:</strong> restore corrupted DB state on a scratch instance first to verify row counts before promoting/merging back; clean only tagged/verified junk objects; and afterwards add a mandatory non-production sandbox + least-privilege credentials so a dev laptop can never write to production again.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "Why is returning HTTP 503 early during a traffic spike sometimes better than trying to serve every single request?"</strong><br>
  <em>Sample answer:</em> When incoming requests exceed server capacity, letting the queue grow without bound makes every request wait past the client timeout — so the server wastes CPU doing work for callers who already gave up, and retries pile on even harder. Returning <code>503</code> immediately with <code>Retry-After</code> sheds excess load in milliseconds so the core capacity keeps completing valid requests within latency targets (just like Demo 1: 28/36 succeeded with 0 timeouts vs 24/36 with 12 timeouts).<br>
  <em>Follow-up "why":</em> "Why should you prioritise certain endpoints (like checkout or booking confirmation) over others (like analytics or recommendations) when shedding load?" (Because losing non-core features is graceful degradation, while dropping core revenue/booking flows breaks the product.)<br>
  <em>Common mistake:</em> Assuming HTTP 503 always means failure and insisting the server should "queue everything in RAM until it catches up."</li>
  <li><strong>Fresher / 1 year — "Our system runs a nightly <code>pg_dump</code> at 02:00. If the database fails at 01:55 the next morning, what is our actual RPO? How do we shrink RPO to seconds, and how do we know our real RTO?"</strong><br>
  <em>Sample answer:</em> With only a nightly dump at 02:00, a failure at 01:55 loses everything written since the previous night — so your <strong>worst-case RPO is nearly 24 hours</strong> (23 hours 55 minutes). To cut RPO down to <strong>seconds</strong>, you cannot rely on nightly dumps alone: you need <strong>continuous WAL archiving</strong> (shipping transaction log segments off-host as they are written) paired with a base backup for <strong>PITR</strong>, or a streaming replica. As for <strong>RTO</strong> (time to restore service), you can never calculate it on paper alone — you only know your real RTO by running a <strong>timed restore drill</strong> on realistic data volumes (including download, WAL replay, verification, and app switchover).<br>
  <em>Follow-up "why":</em> "Why do teams with nightly dumps sometimes still put 'RPO 15 minutes' on customer slides?" (Because they confuse a business wish with what their backup architecture actually supports.)<br>
  <em>Common mistake:</em> Mixing up RPO (acceptable data loss in time) with RTO (time required to restore service), or thinking larger disks somehow lower RPO.</li>
  <li><strong>1–2 years — "How do you prove to your manager that your database backups and log privacy controls actually work?"</strong><br>
  <em>Sample answer:</em> Never rely on file existence or "we configured it once." For backups, run automated scheduled restore drills into an isolated database, measure restore time (RTO), and verify row counts plus latest timestamps (preventing silent mismatches like GitLab 2017 or Demo 2's 665-byte empty dump). For log privacy, add unit/integration tests verifying sensitive fields (phones, tokens, citizen IDs) are redacted before logging and enforce separate sandboxed credentials for non-production environments.<br>
  <em>Follow-up "why":</em> "Why isn't checking that a <code>pg_dump</code> file is larger than 0 bytes enough?" (Because an empty database dump or header-only dump still contains hundreds of bytes of SQL boilerplate.)<br>
  <em>Common mistake:</em> Saying "our cloud provider takes daily snapshots automatically" without knowing how long a restore takes or whether anyone has ever tested booting the app against it.</li>
  <li><strong>3+ years — "If you join a growing startup that has zero SRE habits yet — frequent peak outages, manual deploys, untested backups — in what order do you fix things in your first 90 days?"</strong><br>
  <em>Sample answer:</em> First protect irreplaceable data: verify off-host backups with a timed restore drill and separate prod credentials from dev/staging. Second make changes safe and visible: establish basic golden-signal dashboards + actionable alerts, add smoke tests, graceful shutdown, and a fast rollback path. Third define pragmatic SLOs for core user journeys and add peak-load defenses (timeouts, concurrency caps, rate limits, non-locking migrations) driven by real bottleneck data rather than rewriting the whole architecture at once.<br>
  <em>Follow-up "why":</em> "Why fix backups and rollback before introducing Kubernetes or multi-region active/active?" (Because complex infrastructure multiplies failure modes if the team cannot even recover data or roll back safely yet.)<br>
  <em>Common mistake:</em> Proposing a 6-month rewrite to microservices/Kubernetes before securing backups, monitoring, and safe rollbacks.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/vhl-0-9-bat-dau-hoc-xong/01-sap-gio-cao-diem-va-bo-tai.mjs</code> on your machine and compare Scenario A vs Scenario B. Then lower <code>gioiHanDongThoi</code> in Scenario B from <code>8</code> to <code>4</code>, re-run, and note how <code>200 OK</code>, <code>503 bo tai</code>, and <code>p99(OK)</code> change — explain the trade-off in one sentence.</li>
    <li>Run <code>node chay/vhl-0-9-bat-dau-hoc-xong/03-lo-du-lieu-khong-biet.mjs</code> and confirm line <code>5)</code> detects tampering at <code>viTriLoi: 1</code> while line <code>6)</code> shows tail truncation slipping past an unanchored check yet failing against <code>headHashNeo</code>. Next, edit <code>soBiSua[2].target = 'labflow_staging'</code> instead of altering index 1, re-run, and verify <code>viTriLoi</code> moves to <code>2</code>.</li>
    <li>Run <code>node chay/vhl-0-9-bat-dau-hoc-xong/04-ke-hoach-hoc-va-bam-gio.mjs</code>, add your own realistic weekly study hours (for example <code>8</code>) to the loop array <code>[6, 10]</code>, and change one drill's <code>doDuoc</code> above <code>nguongDat</code> to see <code>[CHUA DAT]</code> trigger automatically.</li>
    <li>If you have PostgreSQL installed locally, run the primary standalone <code>createdb</code> / <code>pg_dump</code> / <code>psql</code> drill from Disaster B — including the <code>pg_dump postgres &gt; /tmp/labflow_nham_db.sql &amp;&amp; wc -c /tmp/labflow_nham_db.sql</code> step so you see the non-zero (~665-byte) empty dump file on your own machine before verifying the 200-row restore. (<code>02-sao-luu-noi-doi-pg.mjs</code> is only the authoring machine's automated reference run.)</li>
    <li>Create a plain markdown file <code>ops-drill-log.md</code> in your study folder with your chosen weekly pace (hours/week) and target calendar date to finish Section 0 through Chapter 13.</li>
  </ol>
  <p><strong>Done when:</strong> you have run scripts 01, 03, and 04 with your modified parameters (seeing <code>viTriLoi: 2</code> in script 03 and <code>[CHUA DAT]</code> in script 04), verified your local PostgreSQL restore drill (or noted to set up PostgreSQL in Lesson 0.1), and saved your personal study schedule in <code>ops-drill-log.md</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Load shedding</span><span class="v">Intentionally rejecting excess requests early (e.g., HTTP 503 with <code>Retry-After</code>) so core server capacity keeps serving live users fast instead of collapsing.</span></div>
  <div class="kv"><span class="k">Open load model</span><span class="v">Sending requests at a fixed arrival rate regardless of how slowly the server responds — exposing queue buildup realistically during traffic spikes.</span></div>
  <div class="kv"><span class="k">RPO (Recovery Point Objective)</span><span class="v">The maximum amount of data loss (measured in time, e.g., seconds or minutes) a system can tolerate after a disaster.</span></div>
  <div class="kv"><span class="k">RTO (Recovery Time Objective)</span><span class="v">The maximum acceptable duration to restore a failed service to working order — meaningful only when measured in timed drills.</span></div>
  <div class="kv"><span class="k">PII (Personally Identifiable Information)</span><span class="v">Personal data that identifies an individual (full name, phone number, citizen ID, email) requiring mapping, redaction, encryption, and access control.</span></div>
  <div class="kv"><span class="k">Tamper-evident audit log</span><span class="v">An access log whose entries are hash-chained (<code>prevHash → hash</code>) so silent edits or tail truncation are detected — <em>provided</em> the chain head hash is anchored where the writer cannot modify it (e.g., HMAC with a key outside the DB, WORM/append-only storage, or an independent system).</span></div>
  <div class="kv"><span class="k">Timed restore drill</span><span class="v">A scheduled, stopwatch-timed test restoring backups into a clean database and verifying row counts and app health — the only real proof backups work.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Skipping operational habits causes three predictable disasters: peak-hour overload (amplified by unbounded queues, unsafe deploys, or locking migrations), backups that silently fail when restored, and personal data leaking through raw logs or shared credentials.</li>
  <li>Returning HTTP <code>503</code> early via load shedding protects tail latency and increases real successful throughput compared to letting queues grow past client timeouts.</li>
  <li>A backup file on disk (even hundreds of bytes long) proves nothing: nightly dumps alone leave a worst-case RPO of nearly 24 hours (seconds-level RPO needs continuous WAL archiving/PITR), and real RTO is only known from timed restore drills.</li>
  <li>Protecting personal data requires layered controls: log redaction (pseudonymisation, not full anonymisation), column encryption with KMS-managed/rotated keys (never hardcoded in repo), non-production sandboxes, least-privilege roles, and tamper-evident audit logs anchored outside the database.</li>
  <li>The 13 chapters build one connected operations system — from SLOs and capacity through peak defense, safe deploys, DB operations, DR drills, privacy/security, observability, upgrades, chaos testing, real outages, and the live LabFlow capstone.</li>
  <li>Treat every chapter like stopwatch-timed driver training: run every demo, break it on purpose, complete the labs, project tasks and eight-question quiz in Section 0–Ch 12, then complete the four project steps and the final assessment in Chapter 13.</li>
</ul>

<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — 18 November 2025 Outage Postmortem</span><span class="lc-sub">Official incident breakdown showing how a doubled Bot Management feature file tripped a core proxy limit — and why config changes need validation, staged rollout, and kill switches.</span></span>
</a>

<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31 (2017)</span><span class="lc-sub">Official postmortem detailing replication lag, deleting the primary directory by mistake, and failed backup mechanisms.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Implementing SLOs &amp; Alerting on SLOs</span><span class="lc-sub">Practical guide to turning availability targets and error budgets into everyday engineering decisions.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Reference framework covering capacity planning, change management, failure isolation, and recovery testing.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/continuous-archiving.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — Continuous Archiving &amp; Point-in-Time Recovery (PITR)</span><span class="lc-sub">Official reference for base backups, WAL archiving, and recovering right before an accidental destructive query.</span></span>
</a>
<a class="link-card" href="https://gdpr-info.eu/art-33-gdpr/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GDPR Article 33 — Notification of a personal data breach</span><span class="lc-sub">International benchmark for breach notification (72 hours where feasible) alongside Vietnam's Law 91/2025/QH15 &amp; Decree 356/2025/ND-CP.</span></span>
</a>
<a class="link-card" href="https://response.pagerduty.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">PagerDuty Incident Response Documentation</span><span class="lc-sub">Open operational handbook on response roles, runbooks, communication, and post-incident learning.</span></span>
</a>
<p class="note-ct"><strong>Next:</strong> <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1 — Your operations lab</a>: set up LabFlow mini locally with a multi-process Node API, primary + streaming replica PostgreSQL, Redis, and a load generator.</p>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Học xong làm được gì, bản đồ khoá &amp; nhịp học</span>
<h2>Chuyện gì vỡ khi thiếu kỹ năng vận hành, bạn sẽ làm được gì sau 13 chương, và cách học có bấm giờ</h2>
<p class="lead">Ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, bạn đã hiểu vận hành hệ thống lớn là gì, lịch sử từ Sysadmin tới SRE và Platform Engineering, và dự án LabFlow chạy xuyên suốt khoá. Trước khi mở terminal dựng phòng lab ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>, bài này đi thẳng vào bốn điều thiết thực nhất: những thảm hoạ thật xảy ra khi đội ngũ thiếu kỹ năng vận hành, sản phẩm và vị trí nghề bạn cầm tay sau khi học xong, bản đồ nối liền 13 chương, và nhịp học có bấm giờ từng tuần để kiến thức thành phản xạ thật.</p>

<h3>1. Ba thảm hoạ xảy ra khi không có kỹ năng vận hành</h3>
<p>Đa số sinh viên chỉ biết tới chữ "vận hành" bằng cách trả học phí đắt — ngay tuần đầu đi thực tập OJT, buổi bảo vệ đồ án SWP391, hoặc đêm đầu tiên trang web cá nhân đón lượng truy cập thật. Khi thiếu thói quen vận hành, sự cố hiếm khi nhỏ và lịch sự. Chúng lặp đi lặp lại thành ba cơn ác mộng rất quen, mỗi cơn đều có hình ảnh đời thường ngay trước mắt:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Thảm hoạ 1 · Sập giờ cao điểm</span><span class="lz-v"><strong>Liên tưởng đời thường:</strong> thay bóng đèn trong phòng mổ bằng cách ngắt cầu dao tổng cả toà nhà thay vì bật nguồn dự phòng. Deploy mã chưa kiểm, chạy lệnh sửa bảng khoá cứng CSDL, hoặc để hàng chờ phình vô tận giữa giờ cao điểm biến buổi tối đông khách thành chuỗi lỗi 502 và timeout dây chuyền.</span></div>
  <div class="lz-layer"><span class="lz-k">Thảm hoạ 2 · Sao lưu không phục hồi được</span><span class="lz-v"><strong>Liên tưởng đời thường:</strong> mua bình chữa cháy treo tường ba năm trời không bao giờ kiểm đồng hồ áp suất — tới lúc có lửa bóp cò chỉ xì ra không khí. Một cron sao lưu chạy mỗi đêm nhưng chưa từng thử phục hồi chỉ là lời cầu nguyện, không phải bản sao lưu.</span></div>
  <div class="lz-layer"><span class="lz-k">Thảm hoạ 3 · Lộ dữ liệu không biết</span><span class="lz-v"><strong>Liên tưởng đời thường:</strong> kho hàng để hở cửa hậu, không sổ kiểm kho lẫn sổ ký ra vào — tới khi có người rao bán đồ nhà mình lên mạng mới hay bị trộm. Ghi thẳng dữ liệu cá nhân vào log, dùng chung khoá production ở máy dev, và không có nhật ký kiểm toán biến sơ suất nhỏ thành vụ lộ dữ liệu nghiêm trọng.</span></div>
</div>

<p>Hãy mổ xẻ cả ba thảm hoạ bằng sự cố công khai thật, sự cố thật của <code>cuongthai.com</code>, và ba thí nghiệm chạy thật ngay bây giờ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-3-khoa-va-thoi-gian">Deploy lên VPS 5.3 — Khoá và migration</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy lên VPS 10.3 — Bản sao lưu hỏng và cú phục hồi nói dối</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy lên VPS 10.4 — Bằng chứng duy nhất là một cú phục hồi</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3 — Dữ liệu cá nhân trong báo cáo lỗi</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Log từ A–Z 16.3 — Không ghi bí mật hay dữ liệu cá nhân</a>: phần nền về khoá migration trên một VPS, kiểm chứng sao lưu đơn lẻ và che trường nhạy cảm khỏi log/Sentry. Khoá này không giảng lại phần nền đó mà đi sâu sang vận hành quy mô lớn: bỏ bớt tải dưới đỉnh tải, diễn tập phục hồi có bấm giờ, mã hoá cột bằng khoá ngoài CSDL và nhật ký kiểm toán phát hiện sửa có neo hash ngoài CSDL.</p></div>

<h4>Thảm hoạ A — Quá tải giờ cao điểm</h4>
<p>Khi một đỉnh tải ập xuống — như sinh viên ùa vào đặt phòng lab đầu kỳ lúc 0 giờ hay đợt mở bán vé như <strong>Ticketmaster ngày 15/11/2022</strong> (đợt bán trước vé tour Taylor Swift Eras Tour, nơi lượng truy cập khổng lồ làm nền tảng quá tải) — yêu cầu đổ vào nhanh hơn tốc độ máy chủ xử lý. Ngoài đời thật, khi client chờ quá ngưỡng timeout rồi tự thử lại (retry) hoặc người dùng liên tục bấm F5, lưu lượng còn bị nhân lên nhiều lần. Bộ ba cách phòng cốt lõi cho đỉnh tải có lịch là <strong>phòng chờ ảo</strong> (virtual waiting room — cấp vé vào theo nhịp đều), <strong>trần đồng thời</strong> (concurrency cap) và <strong>bỏ bớt tải sớm</strong> (load shedding — xem <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Bài 3.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Bài 3.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a>).</p>
<p><strong>Deploy thiếu an toàn và migration khoá bảng cũng gây ra đúng cơn sập tương tự:</strong> quá tải giờ cao điểm không chỉ đến từ lưu lượng bên ngoài. Ngắt tiến trình khi deploy mà không rút cạn kết nối (không tắt êm — <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Bài 4.2</a>), chạy lệnh <code>ALTER TABLE</code> khoá cứng bảng giữa giờ đông khách khiến mọi khe xử lý dồn ứ sau khoá (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-4-migration">Bài 4.4</a>), hay đẩy một thay đổi cấu hình chưa kiểm hợp lệ ra toàn cầu đều bóp nghẹt năng lực ngay lập tức. Một sự cố đã kiểm nguồn rất điển hình là <strong>Cloudflare ngày 18/11/2025</strong> (link postmortem chính thức ở cuối bài): việc đổi quyền truy cập ClickHouse làm truy vấn sinh tệp "feature file" của Bot Management trả dòng trùng, kích thước tệp gần gấp đôi rồi lan khắp mạng, vượt trần cấp phát 200 feature của proxy lõi FL2 ⇒ gây lỗi 5xx toàn cầu từ 11:20 UTC tới khoảng 14:30 UTC mới gần bình thường (khôi phục hoàn toàn 17:06 UTC). Cách phòng: kiểm tệp cấu hình tự sinh chặt như dữ liệu người dùng nhập, triển khai từng bước và luôn có công tắc tắt toàn cục (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-5-cau-hinh">Bài 4.5</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Bài 12.3</a>).</p>
<p><strong>Chạy thử Thí nghiệm 1 trên máy bạn (Node 22+, chạy độc lập):</strong> tệp <code>chay/vhl-0-9-bat-dau-hoc-xong/01-sap-gio-cao-diem-va-bo-tai.mjs</code> dựng hai server HTTP thật ở cổng <code>19811</code> và <code>19812</code>, mỗi server có 4 khe xử lý song song (như 4 kết nối CSDL), mỗi lượt mất 120 ms (sức phục vụ khoảng ~33 request/giây). Máy tạo tải theo <strong>mô hình tải mở</strong> (open load model — gửi đều theo nhịp cố định bất kể server trả chậm hay nhanh) bắn 36 request cách nhau 18 ms (~55 request/giây, cố tình vượt sức chứa) với client timeout 350 ms. <em>Lưu ý: Demo 1 không mô phỏng retry; 12/36 lượt timeout xảy ra hoàn toàn do server vẫn tiếp tục xử lý những request mà client đã bỏ cuộc sau 350 ms (bão retry sẽ mô phỏng riêng ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Bài 3.1</a>).</em> So sánh hàng chờ không giới hạn (Kịch bản A) với <strong>bỏ bớt tải sớm</strong> (load shedding — đặt trần 8 request đồng thời, vượt trần trả ngay HTTP <code>503</code> kèm <code>Retry-After: 1</code>, Kịch bản B):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-sap-gio-cao-diem-va-bo-tai.mjs — Hang cho vo tan gay timeout (chua mo phong retry) vs bo tai som (503).</span>
import http from 'node:http';

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const timerThoat = setTimeout(() =&gt; process.exit(1), 15000);
timerThoat.unref();

function tinhPhanVi(mang, p) {
  if (!mang.length) return 0;
  const daSap = [...mang].sort((a, b) =&gt; a - b);
  const idx = Math.min(daSap.length - 1, Math.ceil((p / 100) * daSap.length) - 1);
  return daSap[idx];
}

async function chayMoPhong(ten, port, { gioiHanDongThoi }) {
  const SUC_XU_LY_SONG_SONG = 4; <span class="tok-comment">// 4 khe lam viec song song (nhu 4 ket noi CSDL)</span>
  const THOI_GIAN_XU_LY_MS = 120;
  const CLIENT_TIMEOUT_MS = 350;
  const TONG_REQUEST = 36;
  const NHIP_GUI_MS = 18; <span class="tok-comment">// Mo hinh tai MO: gui deu moi 18 ms (~55 req/s &gt; ~33 req/s suc chua)</span>

  let dangChoVaLam = 0;
  let dangLam = 0;
  const hangCho = [];

  function chayTiep() {
    while (dangLam &lt; SUC_XU_LY_SONG_SONG &amp;&amp; hangCho.length &gt; 0) {
      const tacVu = hangCho.shift();
      dangLam++;
      tacVu().finally(() =&gt; {
        dangLam--;
        chayTiep();
      });
    }
  }

  const server = http.createServer((req, res) =&gt; {
    if (gioiHanDongThoi !== null &amp;&amp; dangChoVaLam &gt;= gioiHanDongThoi) {
      res.writeHead(503, {
        'Content-Type': 'text/plain',
        'Retry-After': '1',
        Connection: 'close',
      });
      res.end('overload: load shed');
      return;
    }

    dangChoVaLam++;
    hangCho.push(async () =&gt; {
      try {
        await sleep(THOI_GIAN_XU_LY_MS);
        if (!res.destroyed) {
          res.writeHead(200, { 'Content-Type': 'text/plain', Connection: 'close' });
          res.end('booked');
        }
      } finally {
        dangChoVaLam--;
      }
    });
    chayTiep();
  });

  await new Promise((r) =&gt; server.listen(port, '127.0.0.1', r));

  let ok200 = 0, boTai503 = 0, timeoutLoi = 0;
  const doTreOk = [];
  const cacLoiGoi = [];

  try {
    for (let i = 1; i &lt;= TONG_REQUEST; i++) {
      const t0 = Date.now();
      const boHuy = new AbortController();
      const hen = setTimeout(() =&gt; boHuy.abort(), CLIENT_TIMEOUT_MS);
      cacLoiGoi.push(
        fetch(&#96;http://127.0.0.1:&#36;{port}/book?id=&#36;{i}&#96;, { signal: boHuy.signal })
          .then(async (r) =&gt; {
            await r.text();
            const ms = Date.now() - t0;
            if (r.status === 200) { ok200++; doTreOk.push(ms); }
            else if (r.status === 503) boTai503++;
            else timeoutLoi++;
          })
          .catch((err) =&gt; {
            if (err?.name === 'AbortError') timeoutLoi++;
            else throw err;
          })
          .finally(() =&gt; clearTimeout(hen))
      );
      await sleep(NHIP_GUI_MS);
    }
    await Promise.all(cacLoiGoi);
    await sleep(200);
    const p50 = tinhPhanVi(doTreOk, 50);
    const p99 = tinhPhanVi(doTreOk, 99);
    console.log(
      &#96;[&#36;{ten}] 200 OK=&#36;{String(ok200).padStart(2)} | 503 bo tai=&#36;{String(boTai503).padStart(2)} | timeout=&#36;{String(timeoutLoi).padStart(2)} | p50(OK)=&#36;{p50} ms | p99(OK)=&#36;{p99} ms&#96;
    );
  } finally {
    server.closeAllConnections?.();
    await new Promise((r) =&gt; server.close(r));
  }
}

console.log('=== DEMO 1: DINH TAI MO HINH MO (36 REQUEST, GUI MOI 18 ms, CLIENT TIMEOUT 350 ms) ===');
await chayMoPhong('A - Khong gioi han (hang cho vo tan)', 19811, { gioiHanDongThoi: null });
await chayMoPhong('B - Bo tai som (tran 8 dong thoi)   ', 19812, { gioiHanDongThoi: 8 });</code></pre>
<div class="out">=== DEMO 1: DINH TAI MO HINH MO (36 REQUEST, GUI MOI 18 ms, CLIENT TIMEOUT 350 ms) ===
[A - Khong gioi han (hang cho vo tan)] 200 OK=24 | 503 bo tai= 0 | timeout=12 | p50(OK)=208 ms | p99(OK)=334 ms
[B - Bo tai som (tran 8 dong thoi)   ] 200 OK=28 | 503 bo tai= 8 | timeout= 0 | p50(OK)=226 ms | p99(OK)=244 ms</div>
<p><em>(Đo trên máy soạn: macOS arm64, Node 26.8.1, một lần chạy — số lượng và độ trễ mili-giây trên máy bạn sẽ chênh nhẹ.)</em></p>
<p>Đọc kỹ bảng số đo này: Kịch bản B thẳng tay từ chối sớm 8 request dư bằng <code>503</code> — thế nhưng lại phục vụ được <strong>NHIỀU lượt đặt thành công hơn (28 so với 24)</strong>, <strong>không một ai bị timeout (0 so với 12)</strong>, và <strong>độ trễ đuôi p99 tụt từ 334 ms xuống 244 ms</strong>! Lý do rất đơn giản: ở Kịch bản A, server phí công xử lý cả những request mà client đã bỏ cuộc sau 350 ms. <strong>Đánh đổi vận hành:</strong> đặt trần đồng thời bằng 8 (gấp đôi 4 khe xử lý) chấp nhận từ chối sớm khi tải vượt ngưỡng — nếu đỉnh tải chỉ thoáng qua dưới 100 ms thì có thể hơi khắt khe; đổi lại, nó chặn đứt vòng xoáy chết hàng chờ và giữ p99 trong cam kết. Ta sẽ chỉnh trần này theo kích thước pool CSDL thật ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a>.</p>

<h4>Thảm hoạ B — Có tệp sao lưu trên đĩa nhưng tới lúc hỏng lại không phục hồi được</h4>
<p>Trước khi đọc sự cố và gõ lệnh bên dưới, bạn nắm nhanh năm thuật ngữ PostgreSQL/vận hành để không bị bỡ ngỡ ngay ngày đầu:</p>
<ul>
  <li><strong>Replica (bản sao CSDL):</strong> máy chủ CSDL phụ liên tục chép dữ liệu từ máy chủ chính (primary) để dự phòng khi máy chính chết hoặc gánh bớt truy vấn đọc.</li>
  <li><strong><code>pg_dump</code>:</strong> công cụ dòng lệnh của PostgreSQL dùng để xuất toàn bộ cấu trúc bảng và dữ liệu của một CSDL thành tệp SQL (hoặc tệp lưu trữ).</li>
  <li><strong><code>ON_ERROR_STOP</code> (<code>psql -v ON_ERROR_STOP=1</code>):</strong> cờ ép <code>psql</code> dừng ngay lập tức và trả mã lỗi nếu gặp câu SQL hỏng khi phục hồi, thay vì âm thầm chạy tiếp và bỏ sót bảng.</li>
  <li><strong>LVM snapshot (ảnh chụp đĩa LVM):</strong> ảnh chụp trạng thái ổ đĩa ở tầng hệ điều hành tại đúng một thời điểm, giúp sao chép dữ liệu nhanh mà không phải dừng máy lâu.</li>
  <li><strong>PITR (Point-in-Time Recovery — phục hồi theo thời điểm):</strong> phục hồi CSDL về đúng một giây trong quá khứ (ví dụ ngay trước câu <code>DELETE</code> nhầm) bằng cách nạp bản sao lưu nền rồi phát lại nhật ký giao dịch WAL.</li>
</ul>
<p>Ngày <strong>31/01/2017</strong>, <strong>GitLab.com</strong> gặp một trong những sự cố vận hành dữ liệu nổi tiếng nhất lịch sử (theo postmortem chính thức của GitLab). Tải spam làm bản sao (replica) PostgreSQL bị trễ; trong lúc xử lý, một kỹ sư xoá nhầm thư mục dữ liệu trên máy <strong>CHÍNH</strong> (primary) vì tưởng là máy phụ. Cú sốc thứ hai còn nặng hơn: không một cơ chế sao lưu tự động nào chạy đúng — <code>pg_dump</code> đã âm thầm hỏng do lệch phiên bản PostgreSQL, còn email báo lỗi thì bị chặn không tới tay ai. GitLab buộc phải phục hồi từ một ảnh chụp đĩa LVM tạo cho môi trường staging trước đó, mất khoảng <strong>sáu giờ</strong> dữ liệu thật (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Bài 6.4</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-4-gitlab-2017">Bài 12.4</a>).</p>
<p><strong>Bài thực hành chính — chạy độc lập trên PostgreSQL máy bạn</strong> (đoạn này không chạy trong bài — cần PostgreSQL cài sẵn trên máy bạn; tự tái hiện cả bản "cron nhầm DB" <code>pg_dump postgres</code> nặng ~665 byte lẫn cú phục hồi chuẩn kiểm đủ 200 dòng):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1) Tao CSDL production mau (200 dong) + hai CSDL sach de dien tap phuc hoi</span>
createdb labflow_prod_demo &amp;&amp; createdb labflow_drill_bad &amp;&amp; createdb labflow_drill_ok
psql -d labflow_prod_demo -c "CREATE TABLE lab_bookings(id serial PRIMARY KEY, student_code text); INSERT INTO lab_bookings(student_code) SELECT 'SE18'||lpad(g::text,4,'0') FROM generate_series(1,200) g;"

<span class="tok-comment"># 2) Tu tao ban "cron nham DB" (sao luu nham CSDL rong 'postgres' thay vi 'labflow_prod_demo')</span>
pg_dump postgres &gt; /tmp/labflow_nham_db.sql
wc -c /tmp/labflow_nham_db.sql   <span class="tok-comment"># Tep van nang ~665 byte phan dau SQL -&gt; lenh 'test -s' bi lua bao XANH</span>
psql -v ON_ERROR_STOP=1 -d labflow_drill_bad -f /tmp/labflow_nham_db.sql
psql -d labflow_drill_bad -c "SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_name='lab_bookings';"

<span class="tok-comment"># 3) Sao luu DUNG CSDL, phuc hoi co ON_ERROR_STOP=1, va kiem so dong + ban ghi moi nhat</span>
pg_dump labflow_prod_demo &gt; /tmp/labflow_ok.sql
psql -v ON_ERROR_STOP=1 -d labflow_drill_ok -f /tmp/labflow_ok.sql
psql -d labflow_drill_ok -c "SELECT count(*), max(student_code) FROM lab_bookings;"

<span class="tok-comment"># 4) Don dep CSDL va tep tam</span>
dropdb labflow_drill_bad &amp;&amp; dropdb labflow_drill_ok &amp;&amp; dropdb labflow_prod_demo
rm /tmp/labflow_nham_db.sql /tmp/labflow_ok.sql</code></pre>
<p><strong>Kết quả mẫu từ máy soạn (tự động hoá bằng công cụ nội bộ <code>pg-tam.mjs</code>):</strong> Để ghi lại số đo bấm giờ ổn định trên một cụm PostgreSQL 14.19 tạm sạch (cổng <code>19813</code>), tệp tham khảo <code>chay/vhl-0-9-bat-dau-hoc-xong/02-sao-luu-noi-doi-pg.mjs</code> chạy tự động đúng hai kịch bản ở trên. <em>(Vì tệp này gọi bộ trợ giúp nội bộ <code>../../cong-cu/pg-tam.mjs</code> chỉ có trên máy soạn, bạn xem đây là kết quả mẫu tham khảo và dùng khối lệnh độc lập phía trên để tự chạy trên PostgreSQL máy mình.)</em></p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-sao-luu-noi-doi-pg.mjs — Ket qua mau tu may soan (dung pg-tam.mjs noi bo): cron nham DB vs dien tap phuc hoi.</span>
import fs from 'node:fs';
import path from 'node:path';
import { batPgTam } from '../../cong-cu/pg-tam.mjs';

const timerThoat = setTimeout(() =&gt; process.exit(1), 20000);
timerThoat.unref();

const pg = await batPgTam(19813);
const thuMucSaoLuu = path.join(pg.thuMuc, 'backup-drill');
fs.mkdirSync(thuMucSaoLuu, { recursive: true });

try {
  pg.psql('CREATE DATABASE labflow_prod;');
  pg.psql('CREATE DATABASE labflow_drill_ok;');
  pg.psql('CREATE DATABASE labflow_drill_hong;');

  pg.psql(
    &#96;
    CREATE TABLE lab_bookings (
      id serial PRIMARY KEY,
      student_code text NOT NULL,
      room_code text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    INSERT INTO lab_bookings (student_code, room_code)
    SELECT 'SE18' || lpad(g::text, 4, '0'), 'LAB-A' || (101 + (g % 5))
    FROM generate_series(1, 200) AS g;
  &#96;,
    { db: 'labflow_prod' }
  );

  const dongGoc = pg.psql('SELECT count(*) FROM lab_bookings;', { db: 'labflow_prod' });
  console.log('=== DEMO 2: SAO LUU NOI DOI VS DIEN TAP PHUC HOI CO BAM GIO (POSTGRESQL THAT) ===');
  console.log(&#96;Du lieu goc trong labflow_prod : &#36;{dongGoc} dong&#96;);

  <span class="tok-comment">// Kich ban A: cron sao luu nham CSDL rong 'postgres' thay vi 'labflow_prod'</span>
  const tepHong = path.join(thuMucSaoLuu, 'labflow-cron-nham-db.sql');
  const dumpNham = pg.chay('pg_dump', ['postgres']);
  fs.writeFileSync(tepHong, dumpNham, 'utf8');
  const kichThuocHong = fs.statSync(tepHong).size;
  console.log(&#96;[A - Cron nham DB] Tep ton tai? CO | kich thuoc=&#36;{kichThuocHong} byte -&gt; nhin bang mat tuong "da sao luu"&#96;);

  pg.chay('psql', ['-v', 'ON_ERROR_STOP=1', '-d', 'labflow_drill_hong', '-f', tepHong]);
  const bangTrongDrillHong = pg.psql(
    "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'lab_bookings';",
    { db: 'labflow_drill_hong' }
  );
  console.log(&#96;[A - Khi thu phuc hoi] Bang lab_bookings co ton tai? &#36;{bangTrongDrillHong === '1' ? 'CO' : 'KHONG (MAT SACH DU LIEU)'}&#96;);

  <span class="tok-comment">// Kich ban B: sao luu dung DB + phuc hoi co bam gio + kiem so dong va ban ghi moi nhat</span>
  const tepDung = path.join(thuMucSaoLuu, 'labflow-prod-chuan.sql');
  const tDump0 = Date.now();
  const dumpDung = pg.chay('pg_dump', ['labflow_prod']);
  fs.writeFileSync(tepDung, dumpDung, 'utf8');
  const msDump = Date.now() - tDump0;
  const kichThuocDung = fs.statSync(tepDung).size;

  const tPhucHoi0 = Date.now();
  pg.chay('psql', ['-v', 'ON_ERROR_STOP=1', '-d', 'labflow_drill_ok', '-f', tepDung]);
  const msPhucHoi = Date.now() - tPhucHoi0;

  const dongPhucHoi = pg.psql('SELECT count(*) FROM lab_bookings;', { db: 'labflow_drill_ok' });
  const banGhiCuoi = pg.psql('SELECT student_code FROM lab_bookings ORDER BY id DESC LIMIT 1;', {
    db: 'labflow_drill_ok',
  });

  console.log(
    &#96;[B - Dien tap dung] pg_dump=&#36;{msDump} ms (&#36;{kichThuocDung} byte) | phuc hoi=&#36;{msPhucHoi} ms | kiem chung=&#36;{dongPhucHoi}/&#36;{dongGoc} dong | ban ghi cuoi=&#36;{banGhiCuoi}&#96;
  );
} finally {
  await pg.tat();
}</code></pre>
<div class="out">=== DEMO 2: SAO LUU NOI DOI VS DIEN TAP PHUC HOI CO BAM GIO (POSTGRESQL THAT) ===
Du lieu goc trong labflow_prod : 200 dong
[A - Cron nham DB] Tep ton tai? CO | kich thuoc=665 byte -&gt; nhin bang mat tuong "da sao luu"
[A - Khi thu phuc hoi] Bang lab_bookings co ton tai? KHONG (MAT SACH DU LIEU)
[B - Dien tap dung] pg_dump=73 ms (12519 byte) | phuc hoi=33 ms | kiem chung=200/200 dong | ban ghi cuoi=SE180200</div>
<p><em>(Kết quả mẫu đo trên máy soạn: macOS arm64, Node 26.8.1, PostgreSQL 14.19, một lần chạy — thời gian dump/phục hồi trên máy bạn sẽ khác.)</em></p>
<p>Chú ý chi tiết lạnh gáy ở Kịch bản A: tệp sao lưu hỏng vẫn nặng <strong>665 byte</strong> (phần đầu chú thích và lệnh <code>SET</code> của <code>pg_dump</code>), CHỨ KHÔNG PHẢI 0 byte — nên một lệnh kiểm tra sơ sài kiểu <code>test -s backup.sql</code> vẫn báo XANH mỗi đêm trong khi bên trong không có nổi một bảng nào! Đổi lại, lịch diễn tập phục hồi tự động tốn thêm ít đĩa và CPU cho CSDL kiểm chứng (ở đây dump 73 ms, phục hồi 33 ms với 200 dòng; ở cỡ hàng chục GB sẽ chạy định kỳ trên máy thử nghiệm riêng), nhưng mang lại bằng chứng sống về thời gian phục hồi (RTO) và độ nguyên vẹn dữ liệu.</p>

<h4>Thảm hoạ C — Lộ dữ liệu cá nhân mà chính chủ hệ thống cũng không biết</h4>
<p>Đa số vụ lộ dữ liệu ngoài đời không hề giống phim điệp viên. Chúng âm thầm xảy ra qua ba sơ suất vận hành rất thường ngày: in nguyên payload request chứa số điện thoại/CCCD vào tệp log, dùng chung khoá lưu trữ/email của production ở máy cá nhân khi dev, hoặc không có nhật ký kiểm toán phát hiện sửa để trả lời câu hỏi "tháng trước ai đã mở xem bảng dữ liệu sinh viên?".</p>
<div class="note-ct"><strong>Sự cố THẬT trên chính <code>cuongthai.com</code> (khi các chốt vận hành còn thiếu):</strong>
<ul>
  <li><strong>02/07/2026:</strong> production chạy nhầm một bản build cũ (dựng dở) chưa gắn route <code>/api/v1/gifs</code> ⇒ trả 404 âm thầm; bài học biến thành cửa kiểm sau deploy (smoke-test) chặn ngay nếu route GET cốt lõi trả 404.</li>
  <li><strong>19–20/08/2026 (phát hành app desktop):</strong> nhiều phiên cùng bấm phát hành gây <strong>11 lần tăng số phiên bản trong 4,5 giờ</strong>; vài phiên bản tăng xong không bao giờ phát hành, còn một phiên bản bị dựng hai lượt chồng lên nhau vì <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn trùng</em> ⇒ sửa bằng một script phát hành duy nhất kiểm không có lượt dựng đang chạy + phiên bản chưa công bố, kèm chốt chặn dựng đè trong workflow.</li>
  <li><strong>23/09/2026:</strong> script deploy đẩy <code>HEAD</code> tại lúc đẩy thay vì đúng commit vừa deploy ⇒ làm <strong>26 commit chưa deploy</strong> lọt lên GitHub ⇒ sửa bằng cách chốt mã commit (SHA) ngay đầu script và chỉ đẩy đúng SHA đó.</li>
  <li><strong>10/10/2026:</strong> chạy test/dev ở máy cá nhân với khoá Cloudflare R2 production thật ⇒ để lại <strong>98 tệp rác test</strong> trên bucket production (phải dọn tay); một lượt chạy tự động gửi email báo cáo THẬT ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả ⇒ sửa bằng "hộp cát" (sandbox) lưu trữ và email tự bật bắt buộc ở mọi môi trường không phải production.</li>
</ul></div>

<p><strong>Chạy thử Thí nghiệm 3 trên máy bạn (Node 22+, chạy độc lập):</strong> tệp <code>chay/vhl-0-9-bat-dau-hoc-xong/03-lo-du-lieu-khong-biet.mjs</code> so sánh cách ghi log thô (làm lộ số điện thoại và số CCCD ra thẳng tệp log) với ba lớp bảo vệ bạn sẽ làm chủ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">Chương 7</a>: che trường nhạy cảm ở log, mã hoá cột bằng <code>AES-256-GCM</code> (dùng khoá <strong>chỉ cho demo</strong>), và nhật ký kiểm toán phát hiện sửa nối chuỗi băm <code>SHA-256</code> — cho thấy rõ hành vi sửa lén hay cắt bớt dòng cuối chỉ bị phát hiện khi hash đầu chuỗi (head hash) được neo ở nơi kẻ sửa không ghi được:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-lo-du-lieu-khong-biet.mjs — Log tho lam ro PII vs che log + AES-256-GCM (khoa demo) + so kiem toan co neo hash.</span>
import crypto from 'node:crypto';

<span class="tok-comment">// CANH BAO — CHI LA DEMO: tuyet doi KHONG dat khoa cung trong ma nguon/repo tren production!</span>
<span class="tok-comment">// Production lay khoa tu KMS/Secret Manager (hoac bien moi truong), dung envelope encryption va xoay khoa dinh ky.</span>
const KHOA_DEMO = crypto
  .createHash('sha256')
  .update(process.env.DEMO_FIELD_KEY || 'chi-dung-cho-demo-cuc-bo-khong-dung-prod')
  .digest();

const payloadDatPhong = {
  studentCode: 'SE180125',
  fullName: 'Nguyen Minh Tuan',
  phone: '0912345678',
  cccd: '001204009876',
  roomCode: 'LAB-A201',
};

function cheDuLieuCaNhan(obj) {
  return {
    studentCode: obj.studentCode,
    fullName: obj.fullName[0] + '***', <span class="tok-comment">// Gia danh — van la du lieu ca nhan khi ghep studentCode</span>
    phone: '***' + obj.phone.slice(-3),
    cccd: '[REDACTED]',
    roomCode: obj.roomCode,
  };
}

function maHoaCot(vanBan, khoa) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', khoa, iv);
  const banMa = Buffer.concat([cipher.update(vanBan, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return &#96;&#36;{iv.toString('hex')}:&#36;{tag.toString('hex')}:&#36;{banMa.toString('hex')}&#96;;
}

function giaiMaCot(chuoiMa, khoa) {
  const [ivHex, tagHex, dataHex] = chuoiMa.split(':');
  const decipher = crypto.createDecipheriv('aes-256-gcm', khoa, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8');
}

function taoChuoiKiemToan(suKien) {
  const so = [];
  let prevHash = '0'.repeat(64);
  for (const sk of suKien) {
    const noiDung = JSON.stringify({ ...sk, prevHash });
    const hash = crypto.createHash('sha256').update(noiDung).digest('hex');
    so.push({ ...sk, prevHash, hash });
    prevHash = hash;
  }
  return so;
}

<span class="tok-comment">// Chuoi SHA-256 chi phat hien sua len hoac cat bot dong cuoi KHI doi chieu voi headHashNeo</span>
<span class="tok-comment">// luu o noi ke co quyen ghi CSDL khong sua duoc (HMAC khoa ngoai, kho WORM, hoac he thong khac).</span>
function kiemChuoiKiemToan(so, headHashNeo) {
  let prevHash = '0'.repeat(64);
  for (let i = 0; i &lt; so.length; i++) {
    const { hash, ...phanConLai } = so[i];
    if (phanConLai.prevHash !== prevHash) return { hopLe: false, viTriLoi: i, lyDo: 'dut_chuoi' };
    const tinhLai = crypto.createHash('sha256').update(JSON.stringify(phanConLai)).digest('hex');
    if (tinhLai !== hash) return { hopLe: false, viTriLoi: i, lyDo: 'sai_hash' };
    prevHash = hash;
  }
  if (headHashNeo &amp;&amp; prevHash !== headHashNeo) {
    return { hopLe: false, viTriLoi: so.length, lyDo: 'lech_head_hash_neo' };
  }
  return { hopLe: true, viTriLoi: -1 };
}

console.log('=== DEMO 3: LO DU LIEU TRONG LOG VS CHE + MA HOA COT + NHAT KY KIEM TOAN ===');
console.log('1) Log tho (NGUY HIEM)      :', JSON.stringify(payloadDatPhong));
console.log('2) Log da che (gia danh)    :', JSON.stringify(cheDuLieuCaNhan(payloadDatPhong)));

const cccdDaMaHoa = maHoaCot(payloadDatPhong.cccd, KHOA_DEMO);
console.log('3) Cot cccd luu DB (demo)   :', cccdDaMaHoa.slice(0, 44) + '... (AES-256-GCM)');
console.log('   Giai ma khi co khoa      :', giaiMaCot(cccdDaMaHoa, KHOA_DEMO));

const soKiemToan = taoChuoiKiemToan([
  { seq: 1, actor: 'svc_booking', action: 'INSERT_BOOKING', target: 'SE180125' },
  { seq: 2, actor: 'staff_an', action: 'READ_CCCD', target: 'SE180125' },
  { seq: 3, actor: 'svc_backup', action: 'VERIFY_RESTORE', target: 'labflow_prod' },
]);
<span class="tok-comment">// Neo hash dau chuoi (head hash) sang kho chi ghi them (WORM) hoac he thong ngoai CSDL</span>
const headHashNeo = soKiemToan.at(-1).hash;
console.log('4) Kiem so goc (co neo)     :', JSON.stringify(kiemChuoiKiemToan(soKiemToan, headHashNeo)));

<span class="tok-comment">// Gia su ke xau sua dong so 2 de che dau viec doc du lieu ca nhan</span>
const soBiSua = structuredClone(soKiemToan);
soBiSua[1].action = 'READ_ROOM_LIST';
console.log('5) Sua len dong 2           :', JSON.stringify(kiemChuoiKiemToan(soBiSua, headHashNeo)));

<span class="tok-comment">// Gia su ke co quyen ghi CSDL cat bo dong cuoi (hoac tinh lai toan bo chuoi)</span>
const soBiCatDuoi = soKiemToan.slice(0, 2);
console.log('6) Cat bot dong cuoi (khong neo):', JSON.stringify(kiemChuoiKiemToan(soBiCatDuoi)));
console.log('   Cat bot dong cuoi (co neo)   :', JSON.stringify(kiemChuoiKiemToan(soBiCatDuoi, headHashNeo)));</code></pre>
<div class="out">=== DEMO 3: LO DU LIEU TRONG LOG VS CHE + MA HOA COT + NHAT KY KIEM TOAN ===
1) Log tho (NGUY HIEM)      : {"studentCode":"SE180125","fullName":"Nguyen Minh Tuan","phone":"0912345678","cccd":"001204009876","roomCode":"LAB-A201"}
2) Log da che (gia danh)    : {"studentCode":"SE180125","fullName":"N***","phone":"***678","cccd":"[REDACTED]","roomCode":"LAB-A201"}
3) Cot cccd luu DB (demo)   : 074e8efd6c83ada3afedf1f2:2e654048bfad371b5b6... (AES-256-GCM)
   Giai ma khi co khoa      : 001204009876
4) Kiem so goc (co neo)     : {"hopLe":true,"viTriLoi":-1}
5) Sua len dong 2           : {"hopLe":false,"viTriLoi":1,"lyDo":"sai_hash"}
6) Cat bot dong cuoi (khong neo): {"hopLe":true,"viTriLoi":-1}
   Cat bot dong cuoi (co neo)   : {"hopLe":false,"viTriLoi":2,"lyDo":"lech_head_hash_neo"}</div>
<p><em>(Chạy trên máy soạn: macOS arm64, Node 26.8.1, một lần chạy — mỗi lần chạy sinh IV ngẫu nhiên nên chuỗi mã hoá hex sẽ khác, còn kết quả giải mã và phát hiện sửa lén luôn giống hệt.)</em></p>
<div class="callout warn"><p><strong>Ba lưu ý sống còn không được hiểu nhầm từ Demo 3:</strong> (1) <strong>Khoá trong mã chỉ là demo:</strong> tuyệt đối không chép cách tạo khoá từ chuỗi cứng trong mã nguồn lên production — khoá nằm trong repo Git thì không còn là "khoá ngoài". Production phải lấy khoá từ <strong>KMS hoặc secret manager</strong> (hoặc biến môi trường bơm lúc chạy), dùng <strong>mã hoá phong bì (envelope encryption)</strong> (khoá dữ liệu riêng được bọc bởi khoá chủ KMS) và có lịch <strong>xoay khoá (key rotation)</strong> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-2-ma-hoa">Bài 7.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-3-bi-mat">Bài 7.3</a>). (2) <strong>Che trường ≠ ẩn danh:</strong> họ tên <code>"N***"</code> và số điện thoại <code>"***678"</code> (nhất là đi kèm <code>studentCode</code>) sau khi che vẫn là <em>dữ liệu cá nhân ở dạng giả danh (pseudonymised)</em>, chưa phải ẩn danh hoàn toàn — che log giúp giảm bán kính lộ chứ không xoá bỏ nghĩa vụ bảo vệ dữ liệu cá nhân. (3) <strong>Chuỗi băm phải có điểm neo ngoài CSDL:</strong> nối <code>SHA-256</code> thuần trong cùng CSDL không chặn được kẻ có quyền ghi tính lại toàn bộ chuỗi hoặc cắt bỏ các dòng cuối (nhìn dòng <code>6)</code> không có neo vẫn báo <code>hopLe: true</code>!). Nhật ký kiểm toán chỉ phát hiện sửa lén và cắt dòng <em>nếu hash đầu chuỗi được neo ở nơi kẻ sửa không ghi được</em>: dùng <strong>HMAC với khoá nằm ngoài CSDL</strong>, gửi hash định kỳ sang <strong>kho chỉ ghi thêm (WORM / append-only)</strong> như Object Lock, hoặc đẩy sang một hệ thống tách biệt (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-4-quyen-toi-thieu">Bài 7.4</a>).</p></div>
<p><strong>Đánh đổi &amp; bối cảnh pháp lý:</strong> mã hoá cột bằng khoá nằm ngoài CSDL bảo vệ dữ liệu nhạy cảm ngay cả khi tệp sao lưu SQL bị đánh cắp, đổi lại bạn phải quản lý khoá chặt chẽ (mất khoá là mất khả năng giải mã) và không thể tìm kiếm trực tiếp bằng SQL <code>LIKE</code> trên cột đó. Theo pháp luật Việt Nam — <strong>Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15</strong> và <strong>Nghị định 356/2025/NĐ-CP</strong> (hiệu lực 01/01/2026, thay thế Nghị định 13/2023/NĐ-CP; xử phạt theo Nghị định 330/2026/NĐ-CP) — và ở chuẩn quốc tế như <strong>Điều 33 GDPR</strong> (thông báo cơ quan giám sát trong 72 giờ khi khả thi), tổ chức vận hành phải biết mình giữ dữ liệu cá nhân nào, ai truy cập và có bị rò rỉ hay không (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-5-phap-ly">Bài 7.5</a>; thời hạn thông báo cụ thể luôn tra trực tiếp trong điều khoản của Nghị định 356/2025/NĐ-CP — đây là hướng dẫn kỹ thuật vận hành, không phải tư vấn pháp lý).</p>
<p><strong>Góc kẻ xấu — vì sao vận hành lỏng lẻo là món quà cho kẻ tấn công:</strong> kẻ xấu không phải lúc nào cũng đánh thẳng vào CSDL. Nếu đội ngũ ghi nguyên token hay CCCD vào log (Demo 3), chiếm được máy gom log hoặc môi trường staging là lấy sạch dữ liệu người dùng. Nếu mã độc tống tiền (ransomware) mã hoá máy chủ chính, nó lập tức dò đường tới ổ sao lưu — nếu bản sao lưu chưa từng kiểm chứng ngoài máy (Demo 2), bạn không còn đường lui. Còn nếu API không có bỏ bớt tải hay giới hạn ở biên (Demo 1), một cụm bot nhỏ cũng đủ chiếm sạch khe xử lý khiến người dùng thật đứng nhìn màn hình quay tròn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi "có tệp sao lưu trên đĩa" hoặc "chép .env production về máy chạy thử" là đường tắt vô hại.</strong> Cả hai thói quen đó đều trông có vẻ tiết kiệm vài phút cho tới ngày bạn trả giá đắt. Như Demo 2 vừa chứng minh, một tệp dump nhầm CSDL vẫn nặng 665 byte và vượt qua phép kiểm "tệp có tồn tại" nhưng bên trong mất sạch bảng <code>lab_bookings</code>. Và như sự cố 10/10/2026 của <code>cuongthai.com</code>, chỉ một lần chạy test nhầm khoá R2/email thật là 98 tệp rác nằm trên bucket production và hàng chục email thật bắn ra ngoài. Hãy tự động hoá diễn tập phục hồi và dựng hộp cát tự bật cho mọi môi trường không phải production ngay từ đầu.</p></div>

<h3>2. Học xong làm được gì — và những vị trí nghề nghiệp cần chính bộ kỹ năng này</h3>
<p>Ghi "biết SRE, DevOps" lên CV không thuyết phục được nhà tuyển dụng. Học trọn khoá này cho bạn <strong>những đầu ra vận hành đo được bằng số thật</strong> trên dự án LabFlow (hoặc đề tài bạn chọn), khớp thẳng với nhu cầu tuyển dụng từ thực tập OJT FPT Software (Node.js / Spring Boot) lên kỹ sư backend phụ trách production, SRE, Platform hay DBRE:</p>
<table>
  <thead>
    <tr><th>Vị trí nghề nghiệp</th><th>Một tuần đi làm thật gồm những gì</th><th>Chương học tương ứng</th><th>Bằng chứng cụ thể bỏ vào CV / phỏng vấn</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Backend lo production</strong> (Node.js / Spring Boot)</td><td>Deploy canary không rớt request, viết migration không khoá bảng, xử lý SQL chậm, bảo vệ PII, giữ API trong SLO</td><td>Ch 1, 3, 4, 5, 7, 9, 10</td><td>Server Node tắt êm không rơi request, script migration + lấp dữ liệu theo lô không khoá, module che log &amp; mã hoá cột</td></tr>
    <tr><td><strong>SRE (Site Reliability Engineer — Kỹ sư độ tin cậy hệ thống)</strong></td><td>Đặt SLI/SLO &amp; ngân sách lỗi, dự báo tải đỉnh, dọn cảnh báo rác, tổ chức game day &amp; viết postmortem không đổ lỗi</td><td>Ch 1, 2, 3, 9, 11, 12, 13</td><td>Bảng SLO + cảnh báo tốc độ đốt tính từ log thật, checklist T-7 ngày cao điểm, báo cáo thí nghiệm chaos &amp; postmortem</td></tr>
    <tr><td><strong>DevOps / Platform Engineer (Kỹ sư nền tảng)</strong></td><td>Xây đường ray chuẩn (golden path) cho CI/CD, chốt kiểm cấu hình, xoay bí mật, lịch vá lỗ hổng, công cụ nâng cấp</td><td>Ch 4, 7, 8, 10, 12</td><td>Cổng kiểm cấu hình + canary tự động dừng, pipeline diễn tập sao lưu/phục hồi, lịch vòng đời &amp; nâng cấp phiên bản</td></tr>
    <tr><td><strong>DBRE (Database Reliability Engineer — Kỹ sư độ tin cậy CSDL)</strong></td><td>Vận hành bản sao streaming, bấm giờ failover, chống bão kết nối bằng PgBouncer, chăm autovacuum/bloat &amp; nâng bản PG lớn</td><td>Ch 4.4, Ch 5, Ch 6, Ch 10.2</td><td>Nhật ký thăng cấp replica có bấm giờ, báo cáo tối ưu <code>pg_stat_statements</code>, log diễn tập PITR, log <code>pg_upgrade --check</code></td></tr>
  </tbody>
</table>
<p><strong>Nếu bạn mới sắp đi thực tập OJT thì sao?</strong> Bạn <em>không cần</em> chức danh "SRE" mới dùng được khoá này. Bất kỳ đội backend nào ở FPT Software, công ty sản phẩm hay ngân hàng đều đánh giá rất cao một intern/fresher biết không chạy câu <code>ALTER TABLE</code> khoá bảng lúc 12 giờ trưa, không ghi số điện thoại sinh viên vào log, viết sẵn <code>SIGTERM</code> tắt êm và nhìn p99 thay vì đoán mò.</p>

<h3>3. Bản đồ 13 chương: mọi tầng vận hành móc xích với nhau thế nào</h3>
<p>Khoá này không phải một danh sách công cụ rời rạc. Mỗi chương giải quyết đúng nút thắt mà chương trước mở ra — đi từ con số cam kết (SLO) → sức chứa → đỉnh tải → thay đổi an toàn → giữ dữ liệu sống → bảo vệ người dùng → quan sát quy mô lớn → nâng cấp → diễn tập thực chiến:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đặt số đo &amp; tính sức chứa (Ch 1–2): SLO → Năng lực &amp; Chi phí</div><div class="lz-nsub">Đặt SLI/SLO và chính sách ngân sách lỗi (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Ch 1</a>), rồi dự báo tải từ log, tìm điểm gãy một node, tính khoảng dư N+1 và chi phí trên 1.000 người dùng (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Ch 2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sống qua đỉnh &amp; đổi không vỡ (Ch 3–4): Đỉnh tải → Thay đổi an toàn</div><div class="lz-nsub">Chặn đỉnh tải bằng CDN, cache nhiều tầng, hàng đợi, bỏ bớt tải và công tắc ngắt (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Ch 3</a>), rồi deploy mã, cấu hình và migration CSDL không downtime với tắt êm, canary và <code>lock_timeout</code> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-1-nguon-su-co">Ch 4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giữ dữ liệu không mất (Ch 5–6): Vận hành CSDL → Sao lưu, PITR &amp; DR</div><div class="lz-nsub">Chạy bản sao streaming PostgreSQL, thăng cấp dự phòng có bấm giờ, chống bão kết nối, xử lý truy vấn chậm và autovacuum (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Ch 5</a>), rồi chứng minh RPO/RTO bằng lưu WAL liên tục, PITR và diễn tập phục hồi (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-1-rpo-rto-quy-mo">Ch 6</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bảo vệ người dùng &amp; hệ thống (Ch 7–8): Dữ liệu cá nhân → Vận hành bảo mật</div><div class="lz-nsub">Lập bản đồ dữ liệu cá nhân, mã hoá cột, xoay bí mật, vai CSDL quyền tối thiểu, nhật ký kiểm toán và khung pháp lý Việt Nam (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">Ch 7</a>), rồi vá lỗi theo CVE/KEV, WAF/DDoS ở biên, SSH/MFA và 24 giờ đầu khi lộ dữ liệu (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-1-va-loi">Ch 8</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Nhìn rõ, nâng cấp &amp; thử lửa (Ch 9–13): Quan sát → Nâng cấp → Chaos → Sự cố → Capstone</div><div class="lz-nsub">Chuẩn hoá bảng theo dõi 4 tín hiệu vàng &amp; giảm mệt mỏi cảnh báo (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-1-tin-hieu-vang">Ch 9</a>), nâng cấp phiên bản lớn PostgreSQL/Node (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-1-vong-doi">Ch 10</a>), tiêm lỗi kiểm thử độ bền (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Ch 11</a>), mổ xẻ sự cố thật toàn cầu (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-1-meta-2021">Ch 12</a>), và diễn tập cuối khoá trên LabFlow (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Ch 13</a>).</div></div></div>
</div>

<table>
  <thead>
    <tr><th>Chương</th><th>Câu hỏi vận hành cốt lõi</th><th>Thực hành / diễn tập có bấm giờ tiêu biểu</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mục 0</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Dựng phòng lab</a></td><td>Làm sao dựng một production thu nhỏ ngay trên máy?</td><td>Bật Node nhiều tiến trình + PG chính/bản sao + Redis + máy tạo tải; bảng rủi ro LabFlow</td></tr>
    <tr><td><strong>Ch 1</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">SLI &amp; SLO</a></td><td>Độ tin cậy bao nhiêu là đủ, đo bằng con số nào?</td><td>Tính SLI và cảnh báo tốc độ đốt nhiều cửa sổ từ log truy cập thật</td></tr>
    <tr><td><strong>Ch 2</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Năng lực &amp; Chi phí</a></td><td>Cần bao nhiêu máy và tốn bao nhiêu mỗi người dùng?</td><td>Tăng tải từng bậc tới điểm gãy p99; tính khoảng dư N+1 và chi phí trên 1.000 người dùng</td></tr>
    <tr><td><strong>Ch 3</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Sống qua đỉnh</a></td><td>Làm sao đứng vững lúc 0 giờ mở bán / mở đăng ký?</td><td>Mô phỏng bão thử lại, giữ chỗ nguyên tử Redis, bỏ tải 503 &amp; công tắc ngắt cấu hình động</td></tr>
    <tr><td><strong>Ch 4</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-1-nguon-su-co">Thay đổi an toàn</a></td><td>Deploy mã, cấu hình và SQL không rơi request ra sao?</td><td>Tắt êm <code>SIGTERM</code> 0 request rơi, canary có tiêu chí dừng, đo khoá PG với <code>lock_timeout</code> &amp; <code>CONCURRENTLY</code></td></tr>
    <tr><td><strong>Ch 5</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Vận hành CSDL</a></td><td>Giữ PostgreSQL mượt và sống sót khi CSDL chính chết?</td><td>Đo độ trễ bản sao, thăng cấp replica có bấm giờ, tìm truy vấn chặn khoá &amp; đo bloat</td></tr>
    <tr><td><strong>Ch 6</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-1-rpo-rto-quy-mo">Sao lưu &amp; DR</a></td><td>Phục hồi mất bao lâu khi xoá nhầm bảng hay mất cả vùng?</td><td>Lưu WAL liên tục + diễn tập PITR có bấm giờ về trước câu <code>DELETE</code> nhầm 1 giây</td></tr>
    <tr><td><strong>Ch 7</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">Dữ liệu cá nhân</a></td><td>Dữ liệu người dùng nằm đâu và chặn rò rỉ thế nào?</td><td>Bản đồ dữ liệu cá nhân, mã hoá cột AES-256-GCM, vai PG quyền tối thiểu, sổ kiểm toán chuỗi băm</td></tr>
    <tr><td><strong>Ch 8</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-1-va-loi">Vận hành bảo mật</a></td><td>Vá lỗi theo lịch, giữ cổng biên và ứng phó lộ dữ liệu?</td><td>Phân loại CVE/KEV, kiểm lộ IP gốc sau WAF, kịch bản 24 giờ đầu khi rò rỉ dữ liệu</td></tr>
    <tr><td><strong>Ch 9</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-1-tin-hieu-vang">Quan sát quy mô lớn</a></td><td>Nhìn rõ sự cố mà hoá đơn log/metric không phát nổ?</td><td>Tính chỉ số RED/USE, đo bùng nổ chuỗi chỉ số (cardinality), gắn runbook cho từng cảnh báo</td></tr>
    <tr><td><strong>Ch 10</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-1-vong-doi">Nâng cấp &amp; bảo trì</a></td><td>Nâng cấp PostgreSQL và Node trước ngày hết hỗ trợ ra sao?</td><td>Chạy thật <code>pg_upgrade --check</code> (PG 14 → PG 18) và dựng kế hoạch cửa sổ chỉ đọc</td></tr>
    <tr><td><strong>Ch 11</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Chaos engineering</a></td><td>Cơ chế phòng thủ có thật sự chạy khi phụ thuộc hỏng?</td><td>Viết proxy TCP tiêm độ trễ/cắt kết nối, chứng minh timeout + jitter + cầu dao</td></tr>
    <tr><td><strong>Ch 12</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-1-meta-2021">Sự cố thật</a></td><td>Meta, CrowdStrike, Cloudflare, AWS &amp; GitLab hỏng vì gì?</td><td>Mô phỏng nhỏ tái hiện tệp cấu hình gấp đôi, điều kiện đua tự động hoá &amp; thiếu phát hành từng bước</td></tr>
    <tr><td><strong>Ch 13</strong> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Dự án cuối khoá</a></td><td>Tự tay vận hành LabFlow sống sót dưới tải và lỗi thật?</td><td>Chạy đỉnh tải + deploy canary/migration sống + diễn tập lỗi bí mật có bấm giờ + bảo vệ postmortem</td></tr>
  </tbody>
</table>
<p><em>Học tiếp chuyên sâu ở đâu sau khoá này:</em> các mảng chuyên sâu tiếp theo bạn sẽ học kỹ ở <a href="/courses/incident-response">Incident Response</a> (quy trình trực ca và chỉ huy sự cố), <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> (công cụ đo tải và profiling), cùng các khoá hạ tầng chuyên biệt như <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/ddos-protection">DDoS Protection</a> và <a href="/courses/kafka">Apache Kafka</a> (các khoá đang mở rộng dần trên hệ thống).</p>

<h3>4. Cách học khoá này: nhịp mỗi tuần một lab vận hành có bấm giờ</h3>
<p>Học vận hành giống như <strong>tập lái xe ngoài sân tập có đồng hồ bấm giờ</strong>, không phải ngồi ghế sofa thuộc lòng sách luật giao thông. Đọc về chuyển dự phòng (failover) hay PITR nghe rất xuôi tai — nhưng chỉ tới lúc màn hình báo lỗi đỏ rực mà tay bạn chưa từng gõ qua một lần, đầu óc mới trắng xoá. Mục 0 và Chương 1–2 có bài lab tổng hợp riêng. Từ Chương 3 tới Chương 12, mỗi bài có lab ngay trong bài. Cuối mỗi mục hoặc chương ấy có tám câu kiểm tra. Chương 13 gồm bốn bước dự án và bài kiểm cuối khoá 30 câu.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Đọc &amp; Chạy</span><span class="lz-t">Tự gõ và chạy mọi demo</span><span class="lz-d">Không bao giờ chỉ đọc lướt khối mã. Chạy từng tệp trong <code>chay/</code>, đối chiếu số đo trên máy mình và thử đổi một tham số để xem chỉ số đổi theo.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Phá &amp; Bấm giờ</span><span class="lz-t">Cố tình gây hỏng để đo</span><span class="lz-d">Giết tiến trình giữa chừng, xoá thử dữ liệu, bóp nghẽn kết nối hoặc sửa lén dòng log — rồi bấm giờ xem bạn phát hiện và phục hồi mất bao nhiêu giây.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Thực hành + Mốc dự án</span><span class="lz-t">Hoàn thành mốc LabFlow (Mục 0–Ch 12)</span><span class="lz-d">Làm lab và tích luỹ kết quả cho dự án (bắt đầu từ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-3-lab">Lab 0.3</a>), tự chấm theo thang điểm nếu bài có sẵn và lưu đầu ra vào kho git cá nhân.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Quiz tình huống</span><span class="lz-t">Qua bài kiểm tra 8 câu (Mục 0–Ch 12)</span><span class="lz-d">Làm bộ trắc nghiệm 8 câu cuối chương (bắt đầu từ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-4-quiz">Kiểm tra 0.4</a>) dựa trên log, số đo và tình huống thật — rồi ghép trọn bộ trong 4 bước dự án cuối khoá ở Chương 13.</span></div>
</div>

<p><strong>Chạy thử Thí nghiệm 4 trên máy bạn (Node 22+, chạy độc lập):</strong> tệp <code>chay/vhl-0-9-bat-dau-hoc-xong/04-ke-hoach-hoc-va-bam-gio.mjs</code> ghép số lượng <strong>80 mục</strong> đếm đúng từ khung khoá (66 bài học gồm bốn bước dự án và 14 bài kiểm tra) với <strong>bảng số giờ ước lượng tự đặt của người soạn</strong> (tổng 88,0 giờ — giả định để bạn tham khảo và tự điều chỉnh), đồng thời minh hoạ mẫu sổ chấm diễn tập có bấm giờ bạn sẽ dùng suốt khoá:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04-ke-hoach-hoc-va-bam-gio.mjs — Tinh nhip hoc 14 muc/chuong va tu cham so dien tap bam gio.</span>
<span class="tok-comment">// Luu y: &#96;bai&#96; dem dung tu khung khoa; &#96;gioDuKien&#96; la uoc luong tu dat cua nguoi soan.</span>
const CAC_CHUONG = [
  { ma: 'Mục 0', ten: 'Mở đầu &amp; dựng phòng lab', bai: 6, coLabRieng: true, gioDuKien: 4.5 },
  { ma: 'Ch 1', ten: 'SLI, SLO &amp; ngân sách lỗi', bai: 6, coLabRieng: true, gioDuKien: 5.5 },
  { ma: 'Ch 2', ten: 'Năng lực &amp; chi phí', bai: 6, coLabRieng: true, gioDuKien: 5.5 },
  { ma: 'Ch 3', ten: 'Sống sót qua đỉnh tải', bai: 7, coLabRieng: false, gioDuKien: 7.5 },
  { ma: 'Ch 4', ten: 'Thay đổi an toàn &amp; migration', bai: 6, coLabRieng: false, gioDuKien: 7.0 },
  { ma: 'Ch 5', ten: 'Vận hành PostgreSQL', bai: 6, coLabRieng: false, gioDuKien: 7.5 },
  { ma: 'Ch 6', ten: 'Sao lưu, PITR &amp; phục hồi thảm hoạ', bai: 5, coLabRieng: false, gioDuKien: 6.5 },
  { ma: 'Ch 7', ten: 'Bảo vệ dữ liệu cá nhân', bai: 7, coLabRieng: false, gioDuKien: 6.5 },
  { ma: 'Ch 8', ten: 'Vận hành bảo mật', bai: 5, coLabRieng: false, gioDuKien: 5.5 },
  { ma: 'Ch 9', ten: 'Quan sát ở quy mô lớn', bai: 5, coLabRieng: false, gioDuKien: 5.5 },
  { ma: 'Ch 10', ten: 'Nâng cấp &amp; bảo trì', bai: 5, coLabRieng: false, gioDuKien: 6.0 },
  { ma: 'Ch 11', ten: 'Chaos engineering &amp; kiểm thử độ bền', bai: 5, coLabRieng: false, gioDuKien: 6.0 },
  { ma: 'Ch 12', ten: 'Mổ xẻ sự cố thật', bai: 6, coLabRieng: false, gioDuKien: 6.0 },
  { ma: 'Ch 13', ten: 'Dự án cuối khoá: vận hành LabFlow', bai: 5, coLabRieng: false, gioDuKien: 8.5 },
];

const tongGio = CAC_CHUONG.reduce((s, c) =&gt; s + c.gioDuKien, 0);
const tongBai = CAC_CHUONG.reduce((s, c) =&gt; s + c.bai, 0);
const soChuongCoLabRieng = CAC_CHUONG.filter((c) =&gt; c.coLabRieng).length;
const tbGioMoiMuc = tongGio / CAC_CHUONG.length;

console.log('=== DEMO 4: TINH NHIP HOC VA CHAM DIEN TAP CO BAM GIO ===');
console.log(
  &#96;Khung khoa (dem that): &#36;{CAC_CHUONG.length} muc/chuong, &#36;{tongBai} muc (&#36;{soChuongCoLabRieng} lab rieng, &#36;{CAC_CHUONG.length} quiz, 4 buoc du an)&#96;
);
console.log(
  &#96;Thoi luong uoc luong tu dat cua nguoi soan: &#36;{tongGio.toFixed(1)} gio (trung binh ~&#36;{tbGioMoiMuc.toFixed(1)} gio/muc; chuong nang Ch 3, 5, 13 co the &gt; 1 tuan)&#96;
);
for (const gioMoiTuan of [6, 10]) {
  const soTuan = Math.ceil(tongGio / gioMoiTuan);
  console.log(&#96;- Nhip &#36;{String(gioMoiTuan).padStart(2)} gio/tuan -&gt; uoc tinh khoang &#36;{soTuan} tuan&#96;);
}

<span class="tok-comment">// Mau so ghi ket qua dien tap co bam gio cua nguoi hoc qua cac moc</span>
const nhatKyDienTap = [
  { moc: 'Ch 4 - Tat em khi deploy', chiSo: 'request_roi', doDuoc: 0, nguongDat: 0, donVi: 'req' },
  { moc: 'Ch 5 - Thang cap replica', chiSo: 'thoi_gian_failover', doDuoc: 18, nguongDat: 30, donVi: 'giay' },
  { moc: 'Ch 6 - Dien tap PITR', chiSo: 'rto_do_duoc', doDuoc: 42, nguongDat: 60, donVi: 'giay' },
  { moc: 'Ch 11 - Tiem do tre DB', chiSo: 'ty_le_loi_5xx', doDuoc: 0.4, nguongDat: 1.0, donVi: '%' },
];

console.log('&#92;n=== KIEM SO BAM GIO DIEN TAP MAU ===');
for (const d of nhatKyDienTap) {
  const dat = d.doDuoc &lt;= d.nguongDat;
  console.log(
    &#96;&#36;{dat ? '[DAT]     ' : '[CHUA DAT]'} &#36;{d.moc.padEnd(26)} | &#36;{d.chiSo}=&#36;{d.doDuoc} &#36;{d.donVi} (muc tieu &lt;= &#36;{d.nguongDat} &#36;{d.donVi})&#96;
  );
}</code></pre>
<div class="out">=== DEMO 4: TINH NHIP HOC VA CHAM DIEN TAP CO BAM GIO ===
Khung khoa (dem that): 14 muc/chuong, 80 muc (3 lab rieng, 14 quiz, 4 buoc du an)
Thoi luong uoc luong tu dat cua nguoi soan: 88.0 gio (trung binh ~6.3 gio/muc; chuong nang Ch 3, 5, 13 co the &gt; 1 tuan)
- Nhip  6 gio/tuan -&gt; uoc tinh khoang 15 tuan
- Nhip 10 gio/tuan -&gt; uoc tinh khoang 9 tuan

=== KIEM SO BAM GIO DIEN TAP MAU ===
[DAT]      Ch 4 - Tat em khi deploy   | request_roi=0 req (muc tieu &lt;= 0 req)
[DAT]      Ch 5 - Thang cap replica   | thoi_gian_failover=18 giay (muc tieu &lt;= 30 giay)
[DAT]      Ch 6 - Dien tap PITR       | rto_do_duoc=42 giay (muc tieu &lt;= 60 giay)
[DAT]      Ch 11 - Tiem do tre DB     | ty_le_loi_5xx=0.4 % (muc tieu &lt;= 1 %)</div>
<p><em>(Con số 80 mục tính cả bài kiểm tra; bảng <code>gioDuKien</code> [4,5–8,5 giờ/chương, tổng 88,0 giờ] là ước lượng tự đặt của người soạn đã tính cả demo, lab bấm giờ, quiz và dự án cuối khoá — chạy trên máy soạn macOS arm64, Node 26.8.1. Bạn tự sửa <code>gioDuKien</code> và <code>gioMoiTuan</code> theo tốc độ thực tế của mình.)</em></p>
<p><strong>Chọn nhịp học phù hợp (đánh đổi):</strong> theo bảng ước lượng tự đặt của người soạn, với nhịp <strong>6 giờ/tuần</strong> (~15 tuần — trung bình ~6 giờ/chương; các chương nặng như Ch 3, Ch 5 và Ch 13 có thể vượt 1 tuần, còn các mục nhẹ hơn sẽ bù lại khi học song song SWP391/môn ở FPTU), bạn có đủ thời gian ngấm và áp thẳng vào dự án thật mà không quá tải. Với nhịp <strong>10 giờ/tuần</strong> (~9 tuần — chạy nước rút trước kỳ phỏng vấn OJT), bạn xong sớm hơn nhưng cuối tuần sẽ căng; nếu tuần nào bận, <em>tuyệt đối đừng bỏ bài lab bấm giờ</em> để đọc lướt sang chương sau — hãy bỏ phần "thử thách thêm" thay vì bỏ lab lõi.</p>
<p><strong>Chuẩn bị đồ nghề trước khi mở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>:</strong> Node.js 22+ LTS, PostgreSQL (cài trực tiếp hoặc qua Docker), Redis (cài trực tiếp hoặc qua Docker), terminal (macOS/Linux/WSL2), và một kho git sạch để lưu toàn bộ mốc vận hành LabFlow cùng sổ bấm giờ diễn tập.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc lướt bài học như đọc tiểu thuyết mà không chạy mã và không bấm giờ.</strong> Kiến thức vận hành bay hơi chỉ sau vài ngày nếu tay bạn chưa từng gõ lệnh. Nếu bạn chỉ đọc Chương 6 về PITR mà chưa từng tự tay xoá bảng rồi bấm giờ phục hồi, đầu óc sẽ trống rỗng ngay lần đầu thấy bảng theo dõi production báo đỏ. Quy tắc vàng: <strong>học kỹ một chương kèm lab bấm giờ giá trị hơn đọc lướt năm chương bằng mắt.</strong></p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấp quyền production theo từng bậc cho intern và fresher:</strong> ở các đội kỹ thuật bài bản, người mới không bao giờ được cấp quyền ghi/admin production ngay tuần đầu. Bạn bắt đầu bằng quyền chỉ đọc (read-only) trên bảng theo dõi và log, chạy thử trên môi trường staging/hộp cát tách biệt hoàn toàn (bucket riêng, hộp thư giả), và ghép đôi cùng senior khi review migration hay deploy.</li>
  <li><strong>Trực kèm (shadow on-call) trước khi trực chính:</strong> trước khi tự cầm lịch trực, kỹ sư mới đi kèm người có kinh nghiệm, đọc runbook có sẵn, và tập thao tác lùi bản/phục hồi trong các buổi game day lúc không có áp lực người dùng thật.</li>
  <li><strong>Sổ bấm giờ diễn tập định kỳ:</strong> đội vận hành giữ sổ đo thời gian thật của các buổi diễn tập (thời gian failover, thời gian phục hồi bản sao lưu, thời gian rollback) và soát lại trong buổi báo cáo vận hành hằng tháng để bắt sớm những chỗ âm thầm mục nát — như cron sao lưu hỏng hay bảng phình to.</li>
  <li><strong>Văn hoá không đổ lỗi nhưng chốt rào chắn:</strong> khi xảy ra sơ suất (như đẩy nhầm commit SHA hay chạy script dev vào khoá production), đội mạnh tập trung sửa <em>cơ chế chặn lỗi</em> (chốt SHA, bật hộp cát tự động, validator cấu hình) thay vì đổ lỗi cá nhân.</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống:</strong> Tối thứ Năm giờ cao điểm sinh viên dùng LabFlow (hoặc giờ đông người trên <code>cuongthai.com</code>). Một bạn trong nhóm nhắn vào kênh chung trong hoảng loạn: <em>"Mình lỡ chạy script seed/dọn dữ liệu trên máy cá nhân khi tệp <code>.env</code> vẫn trỏ khoá R2/CSDL production — tệp rác đang xuất hiện và vài bản ghi thật hình như bị ghi đè!"</em> Làm theo đúng thứ tự bốn bước sau:</p>
<ol>
  <li><strong>Chặn chảy máu mà không tự gây sập:</strong> yêu cầu người chạy tắt script ngay (<code>Ctrl+C</code>), đồng thời chỉ thu hồi <em>thông tin xác thực của chính người chạy nhầm</em> (token/khoá cá nhân) để không còn tiến trình nền nào ghi tiếp vào production. <strong>Tuyệt đối không xoay mật khẩu user CSDL production của ứng dụng đang chạy ngay giữa giờ cao điểm</strong> — làm vậy sẽ khiến app đang phục vụ mất kết nối và tự gây sập! Nếu khoá bị lộ chính là khoá/user dùng chung của production và buộc phải xoay ngay, hãy xoay theo kiểu <strong>hai khoá song song</strong>: tạo khoá/user mới, triển khai cấu hình mới cho app và xác nhận lưu lượng chạy bình thường, rồi mới thu hồi khoá/user cũ.</li>
  <li><strong>Đóng băng thiệt hại cấp hai, không xoá dấu vết:</strong> nếu dữ liệu CSDL đã bị sửa sai, tuyệt đối không chạy vội các câu <code>DELETE</code>/<code>UPDATE</code> chữa cháy bằng tay trên production — ghi lại chính xác mốc thời gian (tới từng giây) script bắt đầu chạy, vì phục hồi theo thời điểm PITR (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">Bài 6.2</a>) bám vào đúng giây đó.</li>
  <li><strong>Đo đúng bán kính ảnh hưởng:</strong> soát dấu thời gian/tiền tố tệp trên kho lưu trữ, nhật ký kiểm toán và số dòng CSDL để biết <em>chính xác</em> tệp nào, dòng nào, người dùng nào bị chạm tới (và kiểm tra có dữ liệu cá nhân nào bị rò ra ngoài không — xem <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-4-lo-du-lieu">Bài 8.4</a> và <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bảo mật Web 9.3</a>).</li>
  <li><strong>Phục hồi/dọn theo quy trình đã kiểm, rồi dựng hàng rào vĩnh viễn:</strong> phục hồi bản CSDL trước sự cố ra một instance riêng để kiểm đếm số dòng trước khi đưa lại production; chỉ dọn các tệp rác đã gắn nhãn xác nhận; sau sự cố, dựng ngay hộp cát tự bật cho môi trường dev/test và tách quyền tối thiểu để máy cá nhân không bao giờ ghi được vào production nữa.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Vì sao lúc đỉnh tải, trả mã HTTP 503 sớm đôi khi lại tốt hơn cố gắng nhận hết mọi request?"</strong><br>
  <em>Câu trả lời mẫu:</em> Khi tốc độ request vượt sức xử lý, thả cho hàng chờ phình vô tận khiến mọi request phải chờ quá ngưỡng timeout của client — server vừa đốt CPU làm việc vô ích cho người đã bỏ cuộc, vừa bị client bấm thử lại nhân tải lên gấp nhiều lần. Trả <code>503</code> sớm kèm <code>Retry-After</code> bỏ bớt phần dư trong vài mili-giây để giữ phần lõi phục vụ nhanh và ổn định (như Demo 1: 28/36 lượt thành công với 0 timeout so với 24/36 và 12 timeout).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao khi bỏ bớt tải ta nên ưu tiên giữ tuyến đặt phòng/thanh toán thay vì tuyến gợi ý hay thống kê?" (Vì tắt tính năng phụ là suy giảm có chủ đích, còn rơi luồng lõi là hỏng hẳn sản phẩm.)<br>
  <em>Lỗi trả lời hay gặp:</em> Tưởng trả 503 luôn là tệ và khẳng định server nên "xếp hết vào RAM rồi xử lý dần".</li>
  <li><strong>Fresher / 1 năm — "Hệ thống sao lưu mỗi đêm lúc 02:00 bằng <code>pg_dump</code>. Nếu CSDL hỏng lúc 01:55 sáng hôm sau thì RPO là bao nhiêu? Làm sao giảm RPO xuống còn vài giây, và làm sao biết RTO thật?"</strong><br>
  <em>Câu trả lời mẫu:</em> Nếu chỉ chạy <code>pg_dump</code> mỗi đêm lúc 02:00 mà sự cố xảy ra lúc 01:55 hôm sau, toàn bộ dữ liệu ghi phát sinh sau lần sao lưu gần nhất đều mất — tức <strong>RPO thực tế tối đa lên tới gần 24 giờ</strong> (23 giờ 55 phút). Để đạt <strong>RPO vài giây</strong>, không thể dựa vào sao lưu mỗi đêm mà phải bật <strong>lưu trữ WAL liên tục</strong> (continuous WAL archiving — đẩy từng đoạn nhật ký giao dịch ra ngoài máy chủ ngay khi phát sinh) kết hợp bản sao lưu nền để phục hồi theo thời điểm (<strong>PITR</strong>), hoặc dùng bản sao streaming (replica). Còn <strong>RTO</strong> (thời gian khôi phục dịch vụ) không thể đoán trên giấy — chỉ biết được con số thật qua <strong>diễn tập phục hồi có bấm giờ</strong> trên dữ liệu cỡ thật (tính đủ thời gian tải tệp, phát lại WAL, kiểm dữ liệu và trỏ lại ứng dụng).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao nhiều đội chỉ chạy sao lưu mỗi đêm nhưng vẫn ghi trong tài liệu cam kết là 'RPO 15 phút'?" (Vì họ nhầm giữa mong muốn kinh doanh với năng lực thật của kiến trúc sao lưu hiện tại.)<br>
  <em>Lỗi trả lời hay gặp:</em> Đánh đồng RPO (lượng dữ liệu mất tối đa tính bằng thời gian) với RTO (thời gian mất để phục hồi), hoặc nghĩ mua đĩa lớn hơn là giảm được RPO.</li>
  <li><strong>1–2 năm — "Làm sao bạn chứng minh với sếp rằng bản sao lưu CSDL và cơ chế chống lộ dữ liệu trong log đang thật sự hoạt động?"</strong><br>
  <em>Câu trả lời mẫu:</em> Không bao giờ dựa vào cảm giác hay chuyện "có tệp trên đĩa". Với sao lưu, chạy lịch diễn tập phục hồi tự động sang một CSDL sạch, bấm giờ đo RTO thật và kiểm chứng số dòng cùng bản ghi mới nhất (tránh lỗi hỏng im lặng kiểu GitLab 2017 hay tệp 665 byte rỗng ở Demo 2). Với log, viết test tự động kiểm tra các trường nhạy cảm (số điện thoại, token, CCCD) đều bị che trước khi ghi và ép tách khoá hộp cát cho mọi môi trường không phải production.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao kiểm tra tệp <code>pg_dump</code> lớn hơn 0 byte vẫn chưa đủ?" (Vì dump một CSDL rỗng hoặc bị cắt ngang vẫn chứa hàng trăm byte phần đầu SQL hợp lệ.)<br>
  <em>Lỗi trả lời hay gặp:</em> Trả lời "nhà cung cấp cloud tự chụp snapshot mỗi ngày rồi" nhưng chưa từng đo mất bao lâu để phục hồi và ứng dụng có khởi động được trên bản đó không.</li>
  <li><strong>3+ năm — "Nếu bạn vào một startup đang tăng trưởng mà chưa có nề nếp SRE — hay sập giờ cao điểm, deploy tay, sao lưu chưa từng thử — bạn sửa theo thứ tự nào trong 90 ngày đầu?"</strong><br>
  <em>Câu trả lời mẫu:</em> Bước một bảo vệ dữ liệu không thể thay thế: kiểm chứng sao lưu ngoài máy bằng diễn tập có bấm giờ và tách sạch khoá production khỏi dev/staging. Bước hai làm thay đổi an toàn và nhìn thấy được: dựng bảng theo dõi 4 tín hiệu vàng + cảnh báo có hành động, thêm smoke-test, tắt êm và đường lùi bản nhanh. Bước ba mới đặt SLO thực tế cho các hành trình lõi và lắp chốt chống đỉnh tải (timeout, trần đồng thời, giới hạn tần suất, migration không khoá) dựa trên số đo nút thắt thật.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao phải làm chắc sao lưu và rollback trước khi nghĩ tới Kubernetes hay chạy nhiều vùng active/active?" (Vì hạ tầng càng phức tạp thì kiểu hỏng càng nhiều nếu đội ngũ còn chưa phục hồi được dữ liệu hay lùi bản an toàn.)<br>
  <em>Lỗi trả lời hay gặp:</em> Đề xuất đập đi viết lại sang microservices và Kubernetes suốt 6 tháng trong khi bản sao lưu hằng ngày còn chưa kiểm chứng.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/vhl-0-9-bat-dau-hoc-xong/01-sap-gio-cao-diem-va-bo-tai.mjs</code> trên máy bạn và đối chiếu Kịch bản A với Kịch bản B. Sau đó giảm <code>gioiHanDongThoi</code> ở Kịch bản B từ <code>8</code> xuống <code>4</code>, chạy lại và ghi xem <code>200 OK</code>, <code>503 bo tai</code> và <code>p99(OK)</code> đổi thế nào — giải thích sự đánh đổi trong một câu.</li>
    <li>Chạy <code>node chay/vhl-0-9-bat-dau-hoc-xong/03-lo-du-lieu-khong-biet.mjs</code> và xác nhận dòng <code>5)</code> bắt được hành vi sửa lén tại <code>viTriLoi: 1</code>, còn dòng <code>6)</code> cho thấy cắt bớt dòng cuối lọt qua phép kiểm không neo nhưng bị bắt khi so với <code>headHashNeo</code>. Tiếp theo, sửa thử <code>soBiSua[2].target = 'labflow_staging'</code> thay vì sửa vị trí 1, chạy lại và kiểm tra <code>viTriLoi</code> đổi thành <code>2</code>.</li>
    <li>Chạy <code>node chay/vhl-0-9-bat-dau-hoc-xong/04-ke-hoach-hoc-va-bam-gio.mjs</code>, thêm số giờ học thật mỗi tuần của bạn (ví dụ <code>8</code>) vào mảng <code>[6, 10]</code>, và thử sửa một chỉ số <code>doDuoc</code> vượt <code>nguongDat</code> để thấy nhãn <code>[CHUA DAT]</code> tự bật.</li>
    <li>Nếu máy đã cài sẵn PostgreSQL, chạy bài thực hành chính với khối lệnh độc lập <code>createdb</code> / <code>pg_dump</code> / <code>psql</code> ở mục Thảm hoạ B — nhớ chạy bước <code>pg_dump postgres &gt; /tmp/labflow_nham_db.sql &amp;&amp; wc -c /tmp/labflow_nham_db.sql</code> để tận mắt thấy tệp "cron nhầm DB" vẫn nặng ~665 byte trên máy mình trước khi phục hồi đủ 200 dòng. (<code>02-sao-luu-noi-doi-pg.mjs</code> chỉ là kết quả mẫu chạy tự động trên máy soạn.)</li>
    <li>Tạo tệp ghi chú <code>ops-drill-log.md</code> trong thư mục học của bạn, ghi rõ nhịp giờ/tuần đã chọn và ngày dự kiến hoàn thành từ Mục 0 tới Chương 13.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn đã chạy xong các tệp 01, 03 và 04 với tham số tự chỉnh (thấy <code>viTriLoi: 2</code> ở tệp 03 và <code>[CHUA DAT]</code> ở tệp 04), kiểm chứng được lệnh phục hồi PostgreSQL cục bộ (hoặc ghi chú sẽ cài PostgreSQL ở Bài 0.1), và lưu lịch học cá nhân trong <code>ops-drill-log.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Load shedding (bỏ bớt tải sớm)</span><span class="v">Chủ động từ chối sớm request vượt ngưỡng (ví dụ HTTP 503 kèm <code>Retry-After</code>) để giữ phần lõi phục vụ nhanh thay vì để cả hệ thống sập dây chuyền.</span></div>
  <div class="kv"><span class="k">Open load model (mô hình tải mở)</span><span class="v">Gửi request theo nhịp cố định bất kể server phản hồi chậm hay nhanh — phản ánh đúng cách người dùng thật dồn vào lúc đỉnh tải.</span></div>
  <div class="kv"><span class="k">RPO (Recovery Point Objective — Mục tiêu điểm phục hồi)</span><span class="v">Lượng dữ liệu tối đa được phép mất (tính theo thời gian, ví dụ vài giây hay vài phút) khi xảy ra thảm hoạ.</span></div>
  <div class="kv"><span class="k">RTO (Recovery Time Objective — Mục tiêu thời gian phục hồi)</span><span class="v">Thời gian tối đa được phép để đưa hệ thống hoạt động trở lại — chỉ có nghĩa khi đo từ diễn tập có bấm giờ.</span></div>
  <div class="kv"><span class="k">PII (Personally Identifiable Information — Dữ liệu cá nhân định danh)</span><span class="v">Thông tin nhận diện một con người cụ thể (họ tên, số điện thoại, số CCCD, email) cần lập bản đồ, che log, mã hoá và kiểm soát truy cập.</span></div>
  <div class="kv"><span class="k">Tamper-evident audit log (nhật ký kiểm toán phát hiện sửa)</span><span class="v">Sổ ghi lịch sử truy cập nối các bản ghi bằng chuỗi băm (<code>prevHash → hash</code>) để phát hiện sửa lén hoặc cắt bớt dòng — <em>với điều kiện</em> hash đầu chuỗi được neo ở nơi kẻ sửa không ghi được (HMAC với khoá ngoài CSDL, kho chỉ ghi thêm WORM/append-only, hoặc hệ thống khác).</span></div>
  <div class="kv"><span class="k">Timed restore drill (diễn tập phục hồi có bấm giờ)</span><span class="v">Buổi phục hồi bản sao lưu định kỳ sang CSDL sạch có bấm giờ, kiểm đếm số dòng và chạy thử ứng dụng — bằng chứng duy nhất sao lưu dùng được.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Thiếu kỹ năng vận hành dẫn tới ba thảm hoạ dễ đoán trước: quá tải giờ cao điểm (cộng hưởng bởi hàng chờ vô tận, deploy thiếu an toàn hoặc migration khoá bảng), bản sao lưu âm thầm hỏng khi cần phục hồi, và rò rỉ dữ liệu cá nhân qua log thô hay khoá dùng chung.</li>
  <li>Bỏ bớt tải sớm bằng HTTP <code>503</code> giữ độ trễ đuôi p99 ổn định và tăng số lượt phục vụ thành công thật so với việc để hàng chờ kéo mọi request vượt timeout.</li>
  <li>Tệp sao lưu trên đĩa (kể cả nặng vài trăm byte) không chứng minh điều gì: sao lưu mỗi đêm chỉ cho RPO tối đa gần 24 giờ (muốn RPO vài giây cần lưu WAL liên tục / PITR), còn RTO thật chỉ biết qua diễn tập phục hồi có bấm giờ.</li>
  <li>Bảo vệ dữ liệu cá nhân đòi hỏi nhiều lớp song song: che log (giả danh để giảm bán kính lộ, chưa phải ẩn danh), mã hoá cột bằng khoá quản lý/xoay ở KMS (không đặt khoá cứng trong repo), hộp cát tự bật cho dev/test, quyền tối thiểu và nhật ký kiểm toán phát hiện sửa có neo hash ngoài CSDL.</li>
  <li>Mười ba chương nối liền thành một hệ thống vận hành trọn vẹn: SLO → năng lực → đỉnh tải → thay đổi an toàn → vận hành CSDL → sao lưu/DR → dữ liệu cá nhân &amp; bảo mật → quan sát → nâng cấp → chaos → sự cố thật → dự án cuối khoá LabFlow.</li>
  <li>Học khoá này như tập lái xe có bấm giờ: tự chạy mọi demo, cố tình phá thử để đo, làm đủ lab và các việc cho LabFlow và quiz 8 câu ở Mục 0–Ch 12, rồi làm bốn bước dự án và bài kiểm cuối khoá ở Chương 13.</li>
</ul>

<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Postmortem sự cố ngày 18/11/2025</span><span class="lc-sub">Phân tích chính thức vụ tệp feature file của Bot Management phình gấp đôi vượt giới hạn proxy lõi — bài học về kiểm tệp cấu hình tự sinh, triển khai từng bước và công tắc tắt toàn cục.</span></span>
</a>

<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Báo cáo chính thức phân tích độ trễ bản sao, xoá nhầm máy chủ chính và các cơ chế sao lưu đều không dùng được.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Triển khai SLO và cảnh báo theo SLO</span><span class="lc-sub">Sổ tay thực hành biến mục tiêu độ sẵn sàng và ngân sách lỗi thành quyết định kỹ thuật hằng ngày.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Trụ cột Độ tin cậy (Reliability Pillar)</span><span class="lc-sub">Khung tham chiếu chính thức về lập kế hoạch năng lực, quản lý thay đổi, cô lập lỗi và diễn tập phục hồi.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/continuous-archiving.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — Lưu trữ WAL liên tục và phục hồi theo thời điểm (PITR)</span><span class="lc-sub">Tài liệu gốc về bản sao lưu nền, lưu WAL và phục hồi về ngay trước một lệnh xoá nhầm.</span></span>
</a>
<a class="link-card" href="https://gdpr-info.eu/art-33-gdpr/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Điều 33 GDPR — Thông báo vi phạm dữ liệu cá nhân</span><span class="lc-sub">Chuẩn tham chiếu quốc tế (72 giờ khi khả thi) đặt cạnh Luật BVDLCN 91/2025/QH15 và Nghị định 356/2025/NĐ-CP của Việt Nam.</span></span>
</a>
<a class="link-card" href="https://response.pagerduty.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PagerDuty Incident Response</span><span class="lc-sub">Cẩm nang mở về vai trò trực sự cố, viết runbook, liên lạc trong khủng hoảng và học từ sự cố.</span></span>
</a>
<p class="note-ct"><strong>Bài tiếp theo:</strong> <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1 — Phòng lab vận hành</a>: tự tay dựng LabFlow mini trên máy với API Node nhiều tiến trình, PostgreSQL chính + bản sao streaming, Redis và máy tạo tải.</p>
</div>
`,
    },
    {
      title: "0.1 — Your operations lab: LabFlow mini with a primary, a replica, Redis and a load generator|||0.1 — Phòng lab vận hành: LabFlow mini với CSDL chính, bản sao, Redis và máy tạo tải",
      slug: "vhl-0-1-cai-lab",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng phòng lab vận hành LabFlow mini trên một máy gồm API Node nhiều tiến trình (node:cluster), PostgreSQL chính + bản sao streaming, Redis bộ đệm & hàng đợi, bộ cong-cu/ tái lập sạch, đo thật bằng pgbench, ab, máy tạo tải mô hình mở, k6 và bản Docker Compose.",
      // tiêu đề Gemini đề xuất (chưa dùng): 0.1 — Operations lab: LabFlow mini with primary, replica, Redis & load generator|||0.1 — Phòng lab vận hành: LabFlow mini với CSDL chính, bản sao, Redis và máy tạo tải
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Operations Lab Setup</span>
<h2>Build your local operations simulator: LabFlow mini with multi-process Node, primary + replica PostgreSQL, Redis, and load generators</h2>
<p class="lead">No airline lets a trainee practice shutting down an engine for the first time with 200 passengers on board — pilots train inside a flight simulator that behaves like the real aircraft and resets cleanly in seconds. In this lesson you will build that exact simulator on your own machine: <strong>LabFlow mini</strong>, combining a multi-process Node.js API, a real PostgreSQL primary plus streaming replica, Redis as both cache and queue, disposable runner scripts (<code>cong-cu/</code>) you will reuse from Chapter 1 to Chapter 13, real benchmarks with <code>pgbench</code>, <code>ab</code>, and a custom open-model load generator, plus reference setups for <code>k6</code> and Docker Compose.</p>

<h3>1. Architecture of LabFlow mini and the reusable <code>cong-cu/</code> harness</h3>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-8-bat-dau-tai-day">Start here (1/2)</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-9-bat-dau-hoc-xong">Start here (2/2)</a>, you saw why operational habits must be practiced with a stopwatch rather than read as theory. Two real incidents on <code>cuongthai.com</code> prove why a completely isolated local lab is mandatory before you run any experiment:</p>
<div class="note-ct"><strong>Why you never practice on production or a shared VPS:</strong> On <strong>10/10/2026</strong>, a local dev/test script ran with real production Cloudflare R2 keys, dumping <strong>98 test files</strong> onto the live production bucket (which had to be cleaned by hand) while an automated run sent real report emails and triggered dozens of bounces to fake addresses. Earlier, on <strong>18/08/2026</strong>, heavy build work directly on the single 6 GB RAM VPS hit <code>no space left on device</code> (free disk fell to 1.8 GB) and parallel builds had previously been OOM-killed with <code>Exited (137)</code>. A throwaway local lab bound strictly to <code>127.0.0.1</code> eliminates both risks: you can kill databases, flood APIs, and corrupt replicas ten times a day with zero blast radius (zero impact on real users or live data if something breaks).</div>

<p>Our simulator runs four real operational layers on your own laptop, using course-reserved loopback ports in <code>19820–19829</code> so they never collide with your default PostgreSQL (<code>5432</code>) or Redis (<code>6379</code>):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Load Generators</span><span class="lz-v"><code>ab</code> (ApacheBench), <code>pgbench</code>, a custom Node.js open-model generator, and reference <code>k6</code> scripts driving realistic read/write traffic onto <code>127.0.0.1</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">App Tier (Port 19820)</span><span class="lz-v">Node.js HTTP API running multiple worker processes via <code>node:cluster</code>, exposing <code>/healthz</code>, <code>/readyz</code>, <code>/rooms</code>, <code>/bookings</code>, and <code>/cpu-work</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Cache &amp; Queue (Port 19823 / 19827)</span><span class="lz-v">Real Redis server serving hot reads (cache-aside), atomic Lua seat reservation, and an intake queue (<code>LPUSH</code>/<code>RPOP</code>) decoupling spikes from the database.</span></div>
  <div class="lz-layer"><span class="lz-k">Data Tier (Ports 19821–19822 / 19825–19826)</span><span class="lz-v">Real PostgreSQL primary (read-write) streaming WAL continuously to a real PostgreSQL replica (read-only) on the same machine.</span></div>
</div>

<p>Notice how reads and writes follow distinct paths across those four layers — this is the exact backbone we will stress-test, fail over, back up, and inject faults into throughout the course:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Read path</span><span class="lz-t">Client → Worker → Redis</span><span class="lz-d"><code>GET /rooms</code> checks Redis first. On <code>X-Cache: HIT</code>, it returns in sub-millisecond time without touching PostgreSQL.</span></div>
  <div class="lz-step"><span class="lz-k">Cache miss</span><span class="lz-t">Worker → PG Replica</span><span class="lz-d">On <code>X-Cache: MISS</code>, the worker reads from the read-only replica and caches the JSON in Redis with a 30-second TTL (Time To Live — automatic expiration).</span></div>
  <div class="lz-step"><span class="lz-k">Write path</span><span class="lz-t">Client → Worker → PG Primary</span><span class="lz-d"><code>POST /bookings</code> always writes to the primary, invalidates stale cache keys, and pushes a notification job into Redis.</span></div>
  <div class="lz-step"><span class="lz-k">Replication</span><span class="lz-t">Primary WAL → Replica</span><span class="lz-d">PostgreSQL streams Write-Ahead Log records asynchronously over TCP so the replica catches up within milliseconds.</span></div>
</div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3 — Streaming replication</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-4-cluster-mo-rong">Node.js 16.4 — Horizontal scaling with cluster</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2 — Cache-aside</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Node.js 13.1 — Why queues matter</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1 — Your first Compose file</a>, and <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2 — Measuring your API</a>: how each component works individually. This lesson wires all four together into <strong>one reproducible operations simulator</strong>, gives you the disposable <code>cong-cu/</code> harness used across the entire course, and contrasts closed-model vs open-model load testing.</p></div>

<p>For the local database exercises, use PostgreSQL 18. Set PG_BIN_18 to its binaries and verify the version before running the helper. The older 14.19 results below are historical measurements. For the final project you can use the standalone practice service in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Lesson 13.1</a>.</p>
<h4>Create your reusable <code>cong-cu/</code> folder (used in the early exercises)</h4>
<p>The early exercises use small helper modules from <code>cong-cu/</code> so every script boots a clean throwaway PostgreSQL or Redis instance in under a second and deletes its temporary data folder in <code>finally</code>. Create a project folder (for example <code>labflow-ops/</code>) with <code>"type": "module"</code> in <code>package.json</code>, install <code>ioredis</code> (<code>npm init -y &amp;&amp; npm pkg set type=module &amp;&amp; npm install ioredis</code>), and save the two files below <strong>verbatim</strong> inside <code>cong-cu/</code>.</p>

<p><strong>File 1: <code>cong-cu/pg-tam.mjs</code></strong> — boots a temporary local PostgreSQL cluster (<code>batPgTam</code>) and optionally attaches a streaming replica (<code>taoReplica</code>):</p>
<pre><code class="language-javascript">// cong-cu/pg-tam.mjs — bật một cụm PostgreSQL TẠM (chỉ TCP 127.0.0.1, không unix socket) cho demo, tắt + xoá khi xong. Dựng 06/12/2026.
//   import { batPgTam, taoReplica } from '../../cong-cu/pg-tam.mjs';
//   const pg = await batPgTam(19710);                                  // cổng TRONG dải của khoá; mặc định PostgreSQL 18, kiểm đường dẫn bằng PG_BIN
//   const pg18 = await batPgTam(19711, { phienBan: 18 });              // PostgreSQL 18 (bản ở /opt/homebrew/opt/postgresql@18/bin)
//   const pg2 = await batPgTam(19712, { conf: ['wal_level=replica', 'archive_mode=on', "archive_command='cp %p /duong/dan/%f'"] });
//   console.log(pg.psql('SELECT version();'));                         // chạy psql đồng bộ, trả stdout (đã trim); lỗi SQL ⇒ ném lỗi kèm stderr
//   pg.psql('…', { db: 'labflow' }) ; pg.chay('pgbench', ['-i', '-s', '5', 'postgres'])   // chạy công cụ cùng phiên bản (tự thêm -h/-p/-U)
//   const rep = await taoReplica(pg, 19713);                           // pg_basebackup -R ⇒ bản sao streaming chạy ở cổng 19713
//   … demo …
//   await rep.tat(); await pg.tat();                                   // LUÔN tắt (đặt trong finally) — tắt nhanh (SIGINT) rồi xoá thư mục dữ liệu
// Thư mục dữ liệu: &lt;thư mục làn&gt;/tmp/pg-&lt;cổng&gt;-&lt;ngẫu nhiên&gt;/ (giữ lại sau khi tắt nếu batPgTam(…, { giu: true })).
// pg.thuMuc = thư mục dữ liệu; pg.bin(ten) = đường dẫn tuyệt đối tới công cụ cùng phiên bản (pg_ctl, pg_basebackup, pg_upgrade, pgbench…).
// Người dùng siêu cấp: postgres, xác thực trust (CHỈ cho lab trên máy — production KHÔNG BAO GIỜ trust).
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const LAN = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// Thư mục chứa postgres/initdb/psql: biến môi trường PG_BIN (hoặc PG_BIN_17 / PG_BIN_18) thắng; không có thì thử thư mục Homebrew,
// cuối cùng hỏi &#96;pg_config --bindir&#96; của bản PostgreSQL trên PATH (Linux: /usr/lib/postgresql/&lt;bản&gt;/bin; Windows: …&#92;&#92;PostgreSQL&#92;&#92;&lt;bản&gt;&#92;&#92;bin).
function timBin(phienBan) {
  const env = process.env[&#96;PG_BIN_&#36;{phienBan}&#96;] || (phienBan === 18 || !phienBan ? process.env.PG_BIN : undefined);
  if (env) return env;
  const brew = &#96;/opt/homebrew/opt/postgresql@&#36;{phienBan}/bin&#96;;
  if (phienBan &amp;&amp; fs.existsSync(&#96;&#36;{brew}/postgres&#96;)) return brew;
  try { return execFileSync('pg_config', ['--bindir'], { encoding: 'utf8' }).trim(); } catch {}
  throw new Error(&#96;không tìm thấy PostgreSQL &#36;{phienBan ?? ''} — đặt PG_BIN=&lt;thư mục chứa postgres, initdb, psql&gt;&#96;);
}
const ngu = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function khoiDong(bin, thuMuc, port, conf) {
  const args = ['-D', thuMuc, '-p', String(port), '-c', 'listen_addresses=127.0.0.1', '-c', 'unix_socket_directories=', ...conf.flatMap((c) =&gt; ['-c', c])];
  const p = spawn(&#96;&#36;{bin}/postgres&#96;, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  return { p, log: () =&gt; log };
}
async function choSan(bin, port, tt) {
  const han = Date.now() + 20000;
  for (;;) {
    try { execFileSync(&#96;&#36;{bin}/pg_isready&#96;, ['-h', '127.0.0.1', '-p', String(port), '-q']); return; } catch {}
    if (/&#69;PERM|Operation not permitted/.test(tt.log())) { tt.p.kill('SIGINT'); throw new Error('Kết nối/khởi động PostgreSQL bị SANDBOX chặn (&#69;PERM) — không phải lỗi demo; chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (tt.p.exitCode !== null || Date.now() &gt; han) { tt.p.kill('SIGINT'); throw new Error('postgres không lên: ' + tt.log().slice(-600)); }
    await ngu(100);
  }
}
function vo(bin, thuMuc, port, tt, giu) {
  const coBan = ['-h', '127.0.0.1', '-p', String(port), '-U', 'postgres'];
  return {
    port, thuMuc, url: &#96;postgresql://postgres@127.0.0.1:&#36;{port}/postgres&#96;,
    bin: (ten) =&gt; &#96;&#36;{bin}/&#36;{ten}&#96;,
    log: () =&gt; tt.log(),
    psql(sql, { db = 'postgres', them = [] } = {}) {
      try { return execFileSync(&#96;&#36;{bin}/psql&#96;, [...coBan, '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', ...them, '-d', db, '-c', sql], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
      catch (e) { throw new Error(&#96;psql lỗi: &#36;{String(e.stderr || e.message).trim()}&#96;); }
    },
    chay(ten, args = [], { coBanTruoc = true } = {}) {
      return execFileSync(&#96;&#36;{bin}/&#36;{ten}&#96;, coBanTruoc ? [...coBan, ...args] : args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    },
    tat: () =&gt; new Promise((r) =&gt; {
      const xong = () =&gt; { if (!giu) fs.rmSync(thuMuc, { recursive: true, force: true }); r(); };
      if (tt.p.exitCode !== null) return xong();
      tt.p.once('exit', xong); tt.p.kill('SIGINT');   // SIGINT = fast shutdown
    }),
  };
}
export async function batPgTam(port, { phienBan = 18, conf = [], giu = false } = {}) {
  const bin = timBin(phienBan);
  fs.mkdirSync(&#96;&#36;{LAN}/tmp&#96;, { recursive: true });
  const thuMuc = &#96;&#36;{LAN}/tmp/pg-&#36;{port}-&#36;{crypto.randomBytes(3).toString('hex')}&#96;;
  execFileSync(&#96;&#36;{bin}/initdb&#96;, ['-D', thuMuc, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C', '--no-sync'], { stdio: 'ignore' });
  const tt = khoiDong(bin, thuMuc, port, conf);
  await choSan(bin, port, tt);
  return vo(bin, thuMuc, port, tt, giu);
}
// taoReplica(chinh, cổng) — bản sao streaming của cụm &#96;chinh&#96; (cùng phiên bản), dựng bằng pg_basebackup -R (tự ghi primary_conninfo + standby.signal).
export async function taoReplica(chinh, port, { conf = [], giu = false } = {}) {
  const bin = path.dirname(chinh.bin('postgres'));
  const thuMuc = &#96;&#36;{LAN}/tmp/pg-&#36;{port}-&#36;{crypto.randomBytes(3).toString('hex')}&#96;;
  execFileSync(&#96;&#36;{bin}/pg_basebackup&#96;, ['-h', '127.0.0.1', '-p', String(chinh.port), '-U', 'postgres', '-D', thuMuc, '-R', '-X', 'stream', '--no-sync'], { stdio: 'ignore' });
  fs.chmodSync(thuMuc, 0o700);
  const tt = khoiDong(bin, thuMuc, port, conf);
  await choSan(bin, port, tt);
  return vo(bin, thuMuc, port, tt, giu);
}</code></pre>

<p>How <code>cong-cu/pg-tam.mjs</code> works, part by part:</p>
<ul>
  <li><strong><code>timBin(phienBan)</code> &amp; <code>PG_BIN</code>:</strong> locates your PostgreSQL binaries in three steps — first environment variable <code>PG_BIN_&lt;version&gt;</code> or <code>PG_BIN</code>, then macOS Homebrew path, then <code>pg_config --bindir</code> on <code>PATH</code>. If your machine has PostgreSQL 16 or 17 installed instead of 14, simply export <code>PG_BIN</code> before running any demo:
    <ul>
      <li><strong>macOS (Homebrew):</strong> <code>export PG_BIN=/opt/homebrew/opt/postgresql@16/bin</code> (or Postgres.app: <code>/Applications/Postgres.app/Contents/Versions/latest/bin</code>).</li>
      <li><strong>Ubuntu / Debian Linux (and Windows via WSL2):</strong> <code>export PG_BIN=/usr/lib/postgresql/16/bin</code>.</li>
      <li><strong>Windows recommendation:</strong> these native lab scripts (<code>cong-cu/pg-tam.mjs</code>, <code>redis-tam.mjs</code>, and ApacheBench <code>ab</code>) target <strong>macOS and Linux</strong> directly — on Windows, run them inside <strong>WSL2 (Ubuntu)</strong> so POSIX paths, <code>redis-server</code>, and <code>apache2-utils</code> work cleanly. If you insist on native Windows PowerShell, note that <code>new URL(import.meta.url).pathname</code> produces <code>/C:/...</code> (breaking <code>LAN</code>), so replace line 19 with <code>import { fileURLToPath } from 'node:url'; const LAN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');</code>, set <code>&#36;env:PG_BIN = "C:&#92;Program Files&#92;PostgreSQL&#92;16&#92;bin"</code>, and run Redis via WSL2 or Docker Compose (Section 6) since Redis has no official native Windows build.</li>
    </ul>
  </li>
  <li><strong><code>initdb … -A trust --no-sync</code>:</strong> creates a fresh data directory inside <code>tmp/pg-&lt;port&gt;-&lt;hex&gt;</code> in under 1 second. Notice <code>--no-sync</code> skips <code>fsync</code> during initialisation purely for throwaway lab speed, and <code>-A trust</code> allows passwordless local connections ONLY because <code>khoiDong</code> pins <code>listen_addresses=127.0.0.1</code> and disables Unix sockets.</li>
  <li><strong><code>taoReplica(chinh, port)</code>:</strong> invokes <code>pg_basebackup -R -X stream</code>. Flag <code>-R</code> writes <code>primary_conninfo</code> into <code>postgresql.auto.conf</code> and creates the empty <code>standby.signal</code> file that turns the directory into a streaming replica; <code>-X stream</code> streams WAL generated during the copy so the replica starts consistent.</li>
  <li><strong><code>pg.psql()</code>, <code>pg.chay()</code>, and <code>pg.tat()</code>:</strong> runs <code>psql</code> with <code>ON_ERROR_STOP=1</code> (never silently ignoring SQL errors), runs companion tools like <code>pgbench</code> from the exact matching PostgreSQL version, and stops the cluster cleanly via <code>SIGINT</code> (fast shutdown) followed by deleting the temporary folder inside <code>finally</code>.</li>
</ul>

<p><strong>File 2: <code>cong-cu/redis-tam.mjs</code></strong> — boots an in-memory, loopback-only Redis server and shuts it down cleanly on <code>SIGTERM</code>:</p>
<pre><code class="language-javascript">// cong-cu/redis-tam.mjs — bật một redis-server TẠM (chỉ 127.0.0.1, không lưu đĩa) cho demo, tắt khi xong.
//   import { batRedisTam } from '../../cong-cu/redis-tam.mjs';
//   const r = await batRedisTam(18610);            // cổng trong dải của khoá
//   const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };   // BullMQ Worker BẮT BUỘC maxRetriesPerRequest: null
//   … demo …
//   await r.tat();                                  // LUÔN tắt (đặt trong finally)
// Tham số thêm: batRedisTam(cong, ['--maxmemory', '2mb', '--maxmemory-policy', 'noeviction']) để demo bộ nhớ/chính sách đẩy khoá.
import { spawn } from 'node:child_process';
import net from 'node:net';
export async function batRedisTam(port, them = []) {
  const p = spawn('redis-server', ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes', ...them], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  const han = Date.now() + 5000;
  for (;;) {
    const ok = await new Promise((r) =&gt; { const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); }); c.on('error', (e) =&gt; r(e.code)); });
    if (ok === true) break;
    if (ok === '&#69;PERM') { p.kill(); throw new Error('Kết nối 127.0.0.1 bị SANDBOX chặn (&#69;PERM) — đây không phải lỗi của demo; phải chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}</code></pre>
<p>Notice the four safety flags in <code>redis-tam.mjs</code>: <code>--bind 127.0.0.1</code> keeps Redis unreachable from Wi-Fi or LAN, <code>--save ""</code> and <code>--appendonly no</code> prevent stray <code>dump.rdb</code> files from cluttering your repo, and <code>--protected-mode yes</code> refuses remote connections even if a misconfiguration opens a socket.</p>

<p><strong>The attacker's perspective — why lab shortcuts become disasters on real networks:</strong> What if you changed <code>listen_addresses=127.0.0.1</code> to <code>0.0.0.0</code> while keeping <code>-A trust</code>, or started Redis with <code>--protected-mode no</code> on campus Wi-Fi or a public VPS? Automated scanners sweep ports <code>5432</code> and <code>6379</code> continuously. With <code>trust</code> on PostgreSQL, any stranger on the network logs in as superuser <code>postgres</code> and can execute OS commands via <code>COPY … TO PROGRAM</code>; with unauthenticated Redis exposed on <code>0.0.0.0</code>, attackers can overwrite SSH <code>authorized_keys</code> or drop cryptominers within minutes. Rule of thumb: <code>trust</code> and empty Redis passwords belong <strong>strictly on <code>127.0.0.1</code> throwaway labs</strong> — never on staging, never on a VPS.</p>

<h3>2. Data tier: PostgreSQL primary + streaming replica measured with <code>pgbench</code></h3>
<p>Think of streaming replication like a courtroom stenographer sitting beside the chief clerk: the chief clerk (<strong>primary</strong>) records every official transaction in the master ledger and announces every change line by line (<strong>WAL — Write-Ahead Log</strong>); the shadow clerk (<strong>replica</strong>) writes an identical copy continuously so guests who only need to read can ask the shadow clerk without slowing down the chief clerk — and if the chief clerk faints, the shadow clerk can take over.</p>
<p>Save and run <code>chay/vhl-0-1-cai-lab/01-pg-primary-replica.mjs</code> to boot a real primary on port <code>19821</code>, clone a streaming replica on port <code>19822</code>, verify read-only enforcement, check WAL byte lag in <code>pg_stat_replication</code>, and benchmark both servers with real <code>pgbench</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-0-1-cai-lab/01-pg-primary-replica.mjs</span>
<span class="tok-comment">// Boot PostgreSQL primary + streaming replica on one machine and benchmark both with real pgbench.</span>
import { batPgTam, taoReplica } from '../../cong-cu/pg-tam.mjs';

const TIMEOUT_MS = Number(process.env.LAB_TIMEOUT_MS || 60000);
const timerThoat = setTimeout(() =&gt; {
  console.error(&#96;Het gio cho (&#36;{TIMEOUT_MS} ms) — tang LAB_TIMEOUT_MS neu may cham&#96;);
  process.exit(1);
}, TIMEOUT_MS);
timerThoat.unref();

const primary = await batPgTam(19821);
let replica = null;

try {
  console.log('=== DEMO 1: POSTGRESQL CHINH + BAN SAO STREAMING + PGBENCH ===');
  console.log(&#96;Primary san sang tai 127.0.0.1:&#36;{primary.port} | version: &#36;{primary.psql('SHOW server_version;')}&#96;);

  <span class="tok-comment">// 1. Create LabFlow mini tables on primary</span>
  primary.psql(&#96;
    CREATE TABLE lab_rooms (
      code text PRIMARY KEY,
      name text NOT NULL,
      capacity int NOT NULL
    );
    CREATE TABLE lab_bookings (
      id serial PRIMARY KEY,
      student_code text NOT NULL,
      room_code text NOT NULL REFERENCES lab_rooms(code),
      slot_label text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    INSERT INTO lab_rooms (code, name, capacity) VALUES
      ('LAB-A201', 'IoT &amp; Embedded Lab', 30),
      ('LAB-B104', 'Backend Systems Lab', 40),
      ('LAB-C302', 'Network Security Lab', 25);
    INSERT INTO lab_bookings (student_code, room_code, slot_label) VALUES
      ('SE180001', 'LAB-A201', '2026-09-07 07:30'),
      ('SE180002', 'LAB-B104', '2026-09-07 09:30');
  &#96;);

  <span class="tok-comment">// 2. Clone streaming replica via pg_basebackup -R -X stream</span>
  const tRep0 = Date.now();
  replica = await taoReplica(primary, 19822);
  console.log(&#96;Replica san sang tai 127.0.0.1:&#36;{replica.port} (mat &#36;{Date.now() - tRep0} ms)&#96;);
  console.log(
    &#96;pg_is_in_recovery() -&gt; primary=&#36;{primary.psql('SELECT pg_is_in_recovery();')} | replica=&#36;{replica.psql('SELECT pg_is_in_recovery();')}&#96;
  );

  <span class="tok-comment">// 3. Insert on primary, wait for replication, verify row count on replica</span>
  primary.psql(&#96;INSERT INTO lab_bookings (student_code, room_code, slot_label) VALUES ('SE180003', 'LAB-C302', '2026-09-07 13:00');&#96;);
  let dongReplica = '0';
  for (let i = 0; i &lt; 30; i++) {
    dongReplica = replica.psql('SELECT count(*) FROM lab_bookings;');
    if (dongReplica === '3') break;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  console.log(&#96;So dong lab_bookings -&gt; primary=&#36;{primary.psql('SELECT count(*) FROM lab_bookings;')} | replica=&#36;{dongReplica}&#96;);

  <span class="tok-comment">// 4. Attempt direct write on replica -&gt; must be rejected</span>
  try {
    replica.psql(&#96;INSERT INTO lab_bookings (student_code, room_code, slot_label) VALUES ('SE189999', 'LAB-A201', '2026-09-07 15:00');&#96;);
  } catch (e) {
    const dongLoi = String(e.message).split('&#92;n')[0];
    console.log(&#96;Thu INSERT vao replica -&gt; BI CHAN DUNG: &#36;{dongLoi}&#96;);
  }

  <span class="tok-comment">// 5. Inspect replication state and WAL byte lag on primary</span>
  const trangThaiRep = primary.psql(&#96;
    SELECT state || ' | sync=' || sync_state || ' | lag_bytes=' || COALESCE(pg_wal_lsn_diff(sent_lsn, replay_lsn)::text, '0')
    FROM pg_stat_replication LIMIT 1;
  &#96;);
  console.log(&#96;pg_stat_replication  -&gt; &#36;{trangThaiRep}&#96;);

  <span class="tok-comment">// 6. Initialise pgbench tables (scale=1: 100,000 rows) on primary and run benchmarks</span>
  primary.chay('pgbench', ['-i', '-q', '-s', '1', 'postgres']);
  for (let i = 0; i &lt; 60; i++) {
    try {
      if (replica.psql('SELECT count(*) FROM pgbench_accounts;') === '100000') break;
    } catch {}
    await new Promise((r) =&gt; setTimeout(r, 50));
  }

  const locDong = (txt) =&gt;
    txt
      .split('&#92;n')
      .filter((l) =&gt; /number of (clients|threads|transactions actually processed)|latency average|tps =/i.test(l))
      .map((l) =&gt; '  ' + l.trim())
      .join('&#92;n');

  console.log('&#92;n--- pgbench (doc + ghi hon hop, -c 8 -j 2 -T 2) tren PRIMARY ---');
  const kqGhi = primary.chay('pgbench', ['-c', '8', '-j', '2', '-T', '2', 'postgres']);
  console.log(locDong(kqGhi));

  console.log('&#92;n--- pgbench (chi doc -S, -c 8 -j 2 -T 2) tren PRIMARY ---');
  const kqDocPrimary = primary.chay('pgbench', ['-S', '-c', '8', '-j', '2', '-T', '2', 'postgres']);
  console.log(locDong(kqDocPrimary));

  console.log('&#92;n--- pgbench (chi doc -S, -c 8 -j 2 -T 2) tren REPLICA ---');
  const kqDocReplica = replica.chay('pgbench', ['-S', '-c', '8', '-j', '2', '-T', '2', 'postgres']);
  console.log(locDong(kqDocReplica));
} finally {
  if (replica) await replica.tat();
  await primary.tat();
}</code></pre>
<div class="out">=== DEMO 1: POSTGRESQL CHINH + BAN SAO STREAMING + PGBENCH ===
Primary san sang tai 127.0.0.1:19821 | version: 14.19 (Homebrew)
Replica san sang tai 127.0.0.1:19822 (mat 8101 ms)
pg_is_in_recovery() -&gt; primary=f | replica=t
So dong lab_bookings -&gt; primary=3 | replica=3
Thu INSERT vao replica -&gt; BI CHAN DUNG: psql lỗi: ERROR:  cannot execute INSERT in a read-only transaction
pg_stat_replication  -&gt; streaming | sync=async | lag_bytes=0

--- pgbench (doc + ghi hon hop, -c 8 -j 2 -T 2) tren PRIMARY ---
  number of clients: 8
  number of threads: 2
  number of transactions actually processed: 8408
  latency average = 1.902 ms
  tps = 4206.656504 (without initial connection time)

--- pgbench (chi doc -S, -c 8 -j 2 -T 2) tren PRIMARY ---
  number of clients: 8
  number of threads: 2
  number of transactions actually processed: 164356
  latency average = 0.097 ms
  tps = 82186.013136 (without initial connection time)

--- pgbench (chi doc -S, -c 8 -j 2 -T 2) tren REPLICA ---
  number of clients: 8
  number of threads: 2
  number of transactions actually processed: 166447
  latency average = 0.096 ms
  tps = 83223.125496 (without initial connection time)</div>
<p><em>(Measured on authoring machine: macOS arm64, Node 26.8.1, PostgreSQL 14.19, single run — exact TPS and latency on your machine will differ.)</em></p>
<p>Read those three benchmarks side by side carefully — comparing mixed writes against read-only queries across different nodes would mislead you:</p>
<ul>
  <li><strong>Different workloads on the same primary:</strong> mixed read-write TPC-B transactions hit <strong>4,206.66 TPS</strong> (1.902 ms avg), whereas pure read-only transactions (<code>pgbench -S</code>) on the <em>exact same primary</em> hit <strong>82,186.01 TPS</strong> (0.097 ms avg) — almost 20× higher purely because reads skip WAL writes and row-level write locks.</li>
  <li><strong>Same workload (<code>-S</code>) on primary vs replica:</strong> primary reached <strong>82,186.01 TPS</strong> (0.097 ms) and replica reached <strong>83,223.13 TPS</strong> (0.096 ms) — virtually identical single-node read speed. The real scaling win of adding a read replica is <strong>horizontal read offloading</strong>: you add an independent database server to absorb catalog/reporting reads so the primary's CPU and disk I/O stay free for heavy writes, and each additional replica adds another full node of read capacity.</li>
</ul>
<p><strong>Operational decision &amp; trade-off:</strong> notice <code>sync=async</code> in <code>pg_stat_replication</code>. Asynchronous replication can lag by milliseconds (or seconds under write bursts), so a user who creates a booking and immediately refreshes the page could hit a stale replica. We solve read-after-write routing in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Lesson 5.1</a> and practice timed failover promotion in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Lesson 5.2</a>.</p>
<div class="callout danger"><p><strong>Real incident — why a replica is NOT a backup (GitLab.com, 31/01/2017):</strong> During a spam surge that caused severe replication lag, an engineer troubleshooting the lagging standby accidentally deleted the live PostgreSQL data directory on the <strong>primary</strong> instead. Worse, when the team turned to backups, every backup mechanism proved unusable (<code>pg_dump</code> had been failing silently due to a PostgreSQL version mismatch, and failure emails were blocked). GitLab had to recover from an LVM snapshot taken six hours earlier for staging, losing roughly <strong>6 hours of production data</strong>. <strong>Prevention:</strong> treat replication strictly as high availability and read scaling — never backup; maintain automated WAL archiving + Point-in-Time Recovery (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">Lesson 6.2</a>), run scheduled restore drills that page on failure (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Lesson 6.4</a>), and make primary vs replica shell prompts unmistakable (full breakdown in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-4-gitlab-2017">Lesson 12.4</a>).</p></div>

<h3>3. Shock absorber tier: Redis as read cache and atomic booking queue</h3>
<p>Even a fast replica gets overwhelmed if 10,000 students refresh the same room list every second at 00:00 registration opening. Redis serves two distinct operational roles in LabFlow mini: a <strong>read cache</strong> (like an express info board outside the stadium gate answering "which rooms are open?" without bothering the box office) and an <strong>atomic reservation + queue buffer</strong> (like a single bank ticket dispenser handing out numbered slips for the last 5 seats so two customers never receive seat #5).</p>
<p>Run <code>chay/vhl-0-1-cai-lab/02-redis-cache-queue.mjs</code> to measure both roles against real PostgreSQL (<code>19824</code>) and real Redis (<code>19823</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-0-1-cai-lab/02-redis-cache-queue.mjs</span>
<span class="tok-comment">// Redis dual role in LabFlow mini: cache-aside reads + atomic Lua seat reservation &amp; LPUSH/RPOP queue.</span>
import Redis from 'ioredis';
import { batPgTam } from '../../cong-cu/pg-tam.mjs';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const TIMEOUT_MS = Number(process.env.LAB_TIMEOUT_MS || 60000);
const timerThoat = setTimeout(() =&gt; {
  console.error(&#96;Het gio cho (&#36;{TIMEOUT_MS} ms) — tang LAB_TIMEOUT_MS neu may cham&#96;);
  process.exit(1);
}, TIMEOUT_MS);
timerThoat.unref();

const pg = await batPgTam(19824);
const redisSrv = await batRedisTam(19823);
const redis = new Redis({ host: '127.0.0.1', port: redisSrv.port });

try {
  console.log('=== DEMO 2: REDIS LAM BO DEM DOC + HANG DOI GIU CHO LABFLOW ===');
  pg.psql(&#96;
    CREATE TABLE lab_rooms (code text PRIMARY KEY, name text NOT NULL, seats int NOT NULL);
    CREATE TABLE lab_bookings (
      id serial PRIMARY KEY,
      student_code text NOT NULL,
      room_code text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    INSERT INTO lab_rooms VALUES
      ('LAB-A201', 'IoT &amp; Embedded Lab', 5),
      ('LAB-B104', 'Backend Systems Lab', 40);
  &#96;);

  <span class="tok-comment">// --- Part A: Read cache (cache-aside) ---</span>
  const CACHE_KEY = 'labflow:rooms:list';
  let soLanHoiPg = 0, cacheHit = 0, cacheMiss = 0;

  async function layDanhSachPhong() {
    const cached = await redis.get(CACHE_KEY);
    if (cached) {
      cacheHit++;
      return JSON.parse(cached);
    }
    cacheMiss++;
    soLanHoiPg++;
    const raw = pg.psql("SELECT json_agg(row_to_json(t)) FROM (SELECT code, name, seats FROM lab_rooms ORDER BY code) t;");
    await redis.set(CACHE_KEY, raw, 'EX', 30);
    return JSON.parse(raw);
  }

  const tMiss0 = performance.now();
  await layDanhSachPhong();
  const msMiss = (performance.now() - tMiss0).toFixed(2);

  const tHit0 = performance.now();
  for (let i = 0; i &lt; 50; i++) await layDanhSachPhong();
  const ms50Hit = (performance.now() - tHit0).toFixed(2);

  console.log(&#96;[A - Bo dem doc] 1 lan MISS (doc PG + luu Redis) = &#36;{msMiss} ms&#96;);
  console.log(&#96;[A - Bo dem doc] 50 lan HIT (doc tu Redis)       = &#36;{ms50Hit} ms (TB &#36;{(Number(ms50Hit) / 50).toFixed(2)} ms/lan)&#96;);
  console.log(&#96;[A - Bo dem doc] Tong 51 luot doc -&gt; HIT=&#36;{cacheHit} | MISS=&#36;{cacheMiss} | so truy van cham PG=&#36;{soLanHoiPg}&#96;);

  <span class="tok-comment">// --- Part B: Atomic seat reservation (Lua) + Redis Queue (LPUSH / RPOP) ---</span>
  const SEAT_KEY = 'labflow:seats:LAB-A201';
  const QUEUE_KEY = 'labflow:queue:bookings';
  await redis.set(SEAT_KEY, '5'); <span class="tok-comment">// Only 5 seats left in LAB-A201</span>

  <span class="tok-comment">// Lua executes atomically on Redis's single thread: decrement and enqueue only if seats &gt; 0</span>
  const luaGiuCho = &#96;
    local con = tonumber(redis.call('GET', KEYS[1]) or '0')
    if con &lt;= 0 then return 0 end
    redis.call('DECR', KEYS[1])
    redis.call('LPUSH', KEYS[2], ARGV[1])
    return 1
  &#96;;

  <span class="tok-comment">// 15 students click "Book LAB-A201" simultaneously</span>
  const ketQua = await Promise.all(
    Array.from({ length: 15 }, (_, idx) =&gt; {
      const sv = &#96;SE1801&#36;{String(idx + 1).padStart(2, '0')}&#96;;
      const job = JSON.stringify({ studentCode: sv, roomCode: 'LAB-A201' });
      return redis.eval(luaGiuCho, 2, SEAT_KEY, QUEUE_KEY, job);
    })
  );

  const duocNhan = ketQua.filter((x) =&gt; x === 1).length;
  const hetCho = ketQua.filter((x) =&gt; x === 0).length;
  const tonKhoCuoi = await redis.get(SEAT_KEY);
  const doDaiHangDoi = await redis.llen(QUEUE_KEY);

  console.log(&#96;&#92;n[B - Hang doi giu cho] 15 sinh vien tranh 5 cho -&gt; nhan=&#36;{duocNhan} | tu choi het cho=&#36;{hetCho} | cho con lai=&#36;{tonKhoCuoi} | hang doi=&#36;{doDaiHangDoi}&#96;);

  <span class="tok-comment">// Background worker drains queued jobs steadily into PostgreSQL</span>
  let daGhiPg = 0;
  for (;;) {
    const rawJob = await redis.rpop(QUEUE_KEY);
    if (!rawJob) break;
    const job = JSON.parse(rawJob);
    pg.psql(&#96;INSERT INTO lab_bookings (student_code, room_code) VALUES ('&#36;{job.studentCode}', '&#36;{job.roomCode}');&#96;);
    daGhiPg++;
  }

  const dongPg = pg.psql("SELECT count(*) FROM lab_bookings WHERE room_code = 'LAB-A201';");
  console.log(&#96;[B - Worker nen]       Da rut &#36;{daGhiPg} job -&gt; ghi vao PostgreSQL thanh cong: &#36;{dongPg}/5 dong (0 dat qua cho)&#96;);
} finally {
  redis.disconnect();
  await redisSrv.tat();
  await pg.tat();
}</code></pre>
<div class="out">=== DEMO 2: REDIS LAM BO DEM DOC + HANG DOI GIU CHO LABFLOW ===
[A - Bo dem doc] 1 lan MISS (doc PG + luu Redis) = 26.90 ms
[A - Bo dem doc] 50 lan HIT (doc tu Redis)       = 5.47 ms (TB 0.11 ms/lan)
[A - Bo dem doc] Tong 51 luot doc -&gt; HIT=50 | MISS=1 | so truy van cham PG=1

[B - Hang doi giu cho] 15 sinh vien tranh 5 cho -&gt; nhan=5 | tu choi het cho=10 | cho con lai=0 | hang doi=5
[B - Worker nen]       Da rut 5 job -&gt; ghi vao PostgreSQL thanh cong: 5/5 dong (0 dat qua cho)</div>
<p><em>(Measured on authoring machine: macOS arm64, Node 26.8.1, PostgreSQL 14.19, Redis 8.2.2, single run — exact timings vary per machine. Note: in Part A, <code>pg.psql()</code> spawns a fresh <code>psql</code> process per call so 26.90 ms includes process startup + TCP handshake; in a pooled Node app a warm PostgreSQL query takes a few milliseconds, still far heavier than 0.11 ms in-memory Redis.)</em></p>
<p>Look at Part B: all 15 concurrent requests hit Redis together, yet because Lua runs atomically on Redis's single execution thread, <strong>exactly 5</strong> were accepted, <strong>10</strong> received a fast "sold out" rejection, and the background worker wrote <strong>5/5 rows</strong> into PostgreSQL at its own steady pace. <strong>Operational trade-off:</strong> an in-memory Redis list (<code>LPUSH</code>/<code>RPOP</code>) is ultra-fast and easy to inspect in a lab, <em>but</em> if the worker crashes after <code>RPOP</code> and before committing to PostgreSQL, that job is lost! In production, you use persistent queues with acknowledgements and dead-letter handling (Redis Streams / BullMQ — deepened in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">Lesson 3.3</a> and the upcoming <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> track) plus database unique/check constraints as the final safety net.</p>

<h3>4. App tier: Multi-process Node.js API (<code>node:cluster</code>) measured with ApacheBench (<code>ab</code>)</h3>
<p>A single Node.js process runs your JavaScript on <strong>one CPU core</strong>. On a 4-core or 8-core server, running just one Node process leaves most of your CPU idle while one heavy request stalls every other user. Node's built-in <code>node:cluster</code> module solves this by forking multiple worker processes that all share one listening port (<code>19820</code>), while the primary process distributes incoming TCP connections round-robin across them.</p>
<p>Now let us wire the <strong>complete 4-layer LabFlow mini</strong> together in <code>chay/vhl-0-1-cai-lab/03-labflow-cluster-va-ab.mjs</code> — <code>node:cluster</code> API (<code>19820</code>) + PostgreSQL primary (<code>19825</code>) + PostgreSQL replica (<code>19826</code>) + Redis (<code>19827</code>) — verify every endpoint (<code>/healthz</code>, <code>/readyz</code>, <code>GET /rooms</code>, <code>POST /bookings</code>), and run real <strong>ApacheBench (<code>ab</code>)</strong> benchmarks comparing 1 worker vs 4 workers. <em>(<code>ab</code> ships pre-installed on macOS; on Ubuntu/Debian/WSL2 install it via <code>sudo apt install apache2-utils</code>. The script invokes <code>ab</code> from <code>PATH</code> or honours <code>AB_BIN=/path/to/ab</code>.)</em></p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-0-1-cai-lab/03-labflow-cluster-va-ab.mjs</span>
<span class="tok-comment">// Full 4-layer LabFlow mini (multi-process node:cluster + PG primary/replica + Redis) measured with real ApacheBench (ab).</span>
import cluster from 'node:cluster';
import http from 'node:http';
import crypto from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import Redis from 'ioredis';
import { batPgTam, taoReplica } from '../../cong-cu/pg-tam.mjs';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const execFileAsync = promisify(execFile);
const API_PORT = 19820;

if (!cluster.isPrimary) {
  <span class="tok-comment">// === WORKER PROCESS: serves HTTP on shared API_PORT ===</span>
  const PG_BIN = process.env.LAB_PG_BIN;
  const PG_PRI_PORT = process.env.LAB_PG_PRI_PORT;
  const PG_REP_PORT = process.env.LAB_PG_REP_PORT;
  const REDIS_PORT = Number(process.env.LAB_REDIS_PORT);

  const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
  <span class="tok-comment">// LAB-ONLY SHORTCUT: execFileSync('psql') blocks the event loop; real apps use an async pool (pg / postgres).</span>
  const chaySql = (port, sql) =&gt;
    execFileSync(
      &#96;&#36;{PG_BIN}/psql&#96;,
      ['-h', '127.0.0.1', '-p', String(port), '-U', 'postgres', '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-d', 'postgres', '-c', sql],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    ).trim();

  const server = http.createServer(async (req, res) =&gt; {
    try {
      const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{API_PORT}&#96;);

      if (url.pathname === '/healthz') {
        res.writeHead(200, { 'Content-Type': 'application/json', 'X-Worker-Pid': String(process.pid), Connection: 'close' });
        res.end(JSON.stringify({ ok: true, pid: process.pid }));
        return;
      }

      if (url.pathname === '/readyz') {
        const pgOk = chaySql(PG_REP_PORT, 'SELECT 1;') === '1';
        const redisOk = (await redis.ping()) === 'PONG';
        res.writeHead(pgOk &amp;&amp; redisOk ? 200 : 503, { 'Content-Type': 'application/json', 'X-Worker-Pid': String(process.pid), Connection: 'close' });
        res.end(JSON.stringify({ ready: pgOk &amp;&amp; redisOk, pgReplica: pgOk, redis: redisOk, pid: process.pid }));
        return;
      }

      if (url.pathname === '/rooms' &amp;&amp; req.method === 'GET') {
        const cached = await redis.get('labflow:rooms');
        if (cached) {
          res.writeHead(200, { 'Content-Type': 'application/json', 'X-Cache': 'HIT', 'X-Worker-Pid': String(process.pid), Connection: 'close' });
          res.end(cached);
          return;
        }
        <span class="tok-comment">// Cache miss -&gt; read from replica to protect primary</span>
        const body = chaySql(PG_REP_PORT, 'SELECT json_agg(row_to_json(r)) FROM (SELECT code, name, seats FROM lab_rooms ORDER BY code) r;');
        await redis.set('labflow:rooms', body, 'EX', 30);
        res.writeHead(200, { 'Content-Type': 'application/json', 'X-Cache': 'MISS', 'X-Worker-Pid': String(process.pid), Connection: 'close' });
        res.end(body);
        return;
      }

      if (url.pathname === '/bookings' &amp;&amp; req.method === 'POST') {
        <span class="tok-comment">// Writes always go to primary, invalidate stale cache, and enqueue notification</span>
        const student = url.searchParams.get('student') || 'SE180009';
        const room = url.searchParams.get('room') || 'LAB-A201';
        const safeStudent = student.replace(/[^A-Za-z0-9_-]/g, '');
        const safeRoom = room.replace(/[^A-Za-z0-9_-]/g, '');
        const newId = chaySql(
          PG_PRI_PORT,
          &#96;INSERT INTO lab_bookings (student_code, room_code) VALUES ('&#36;{safeStudent}', '&#36;{safeRoom}') RETURNING id;&#96;
        );
        await redis.del('labflow:rooms');
        await redis.lpush('labflow:queue:notify', JSON.stringify({ id: Number(newId), student: safeStudent, room: safeRoom }));
        res.writeHead(201, { 'Content-Type': 'application/json', 'X-Worker-Pid': String(process.pid), Connection: 'close' });
        res.end(JSON.stringify({ id: Number(newId), student: safeStudent, room: safeRoom }));
        return;
      }

      if (url.pathname === '/cpu-work') {
        <span class="tok-comment">// Light CPU work (~3 ms hashing) to contrast 1 worker vs 4 workers</span>
        let h = 'labflow';
        for (let i = 0; i &lt; 6000; i++) h = crypto.createHash('sha256').update(h).digest('hex');
        res.writeHead(200, { 'Content-Type': 'application/json', 'X-Worker-Pid': String(process.pid), Connection: 'close' });
        res.end(JSON.stringify({ hash: h.slice(0, 12), pid: process.pid }));
        return;
      }

      res.writeHead(404);
      res.end('not found');
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end(String(err.message));
    }
  });

  server.listen(API_PORT, '127.0.0.1', () =&gt; {
    process.send?.({ type: 'ready', pid: process.pid });
  });

  process.on('SIGTERM', () =&gt; {
    server.close(() =&gt; {
      redis.disconnect();
      process.exit(0);
    });
    server.closeIdleConnections?.();
  });
} else {
  <span class="tok-comment">// === PRIMARY PROCESS: boot PG primary/replica + Redis, fork workers, run smoke tests &amp; ab ===</span>
  const TIMEOUT_MS = Number(process.env.LAB_TIMEOUT_MS || 60000);
  const timerThoat = setTimeout(() =&gt; {
    console.error(&#96;Het gio cho (&#36;{TIMEOUT_MS} ms) — tang LAB_TIMEOUT_MS neu may cham&#96;);
    process.exit(1);
  }, TIMEOUT_MS);
  timerThoat.unref();

  const primary = await batPgTam(19825);
  let replica = null;
  let redisSrv = null;
  const workers = [];

  async function sinhWorkers(soLuong, env) {
    const choSan = [];
    for (let i = 0; i &lt; soLuong; i++) {
      const w = cluster.fork(env);
      workers.push(w);
      choSan.push(new Promise((resolve) =&gt; w.once('message', (m) =&gt; m.type === 'ready' &amp;&amp; resolve(w))));
    }
    await Promise.all(choSan);
  }

  async function tatWorkers() {
    const doi = workers.splice(0).map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          if (w.isDead()) return resolve();
          w.once('exit', resolve);
          w.kill('SIGTERM');
        })
    );
    await Promise.all(doi);
  }

  <span class="tok-comment">// Must use async execFile: blocking the cluster primary event loop stops connection dispatch!</span>
  <span class="tok-comment">// Invokes 'ab' via PATH (macOS pre-installed, Ubuntu: apache2-utils) or AB_BIN env var.</span>
  const AB_BIN = process.env.AB_BIN || 'ab';
  async function chayAb(args) {
    const { stdout } = await execFileAsync(AB_BIN, args, { encoding: 'utf8' });
    return stdout
      .split('&#92;n')
      .filter((l) =&gt; /(Concurrency Level|Complete requests|Failed requests|Non-2xx|Requests per second|Time per request:|50%|95%|99%)/i.test(l))
      .map((l) =&gt; '  ' + l.trim())
      .join('&#92;n');
  }

  try {
    console.log('=== DEMO 3: LABFLOW MINI DAY DU 4 TANG (CLUSTER + PG PRIMARY/REPLICA + REDIS) + AB ===');
    primary.psql(&#96;
      CREATE TABLE lab_rooms (code text PRIMARY KEY, name text NOT NULL, seats int NOT NULL);
      CREATE TABLE lab_bookings (id serial PRIMARY KEY, student_code text NOT NULL, room_code text NOT NULL);
      INSERT INTO lab_rooms VALUES ('LAB-A201', 'IoT Lab', 30), ('LAB-B104', 'Backend Lab', 40);
    &#96;);
    replica = await taoReplica(primary, 19826);
    redisSrv = await batRedisTam(19827);

    const env = {
      ...process.env,
      LAB_PG_BIN: primary.bin('').replace(/&#92;/&#36;/, ''),
      LAB_PG_PRI_PORT: String(primary.port),
      LAB_PG_REP_PORT: String(replica.port),
      LAB_REDIS_PORT: String(redisSrv.port),
    };

    await sinhWorkers(1, env);
    console.log('&#92;n--- So sanh /cpu-work bang ApacheBench (ab -n 200 -c 16): 1 WORKER ---');
    console.log(await chayAb(['-n', '200', '-c', '16', &#96;http://127.0.0.1:&#36;{API_PORT}/cpu-work&#96;]));
    await tatWorkers();

    await sinhWorkers(4, env);
    const pids = new Set();
    for (let i = 0; i &lt; 20; i++) {
      const r = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/healthz&#96;);
      pids.add(r.headers.get('x-worker-pid'));
    }
    console.log(&#96;&#92;n[Cluster 4 workers] 20 luot /healthz duoc chia cho &#36;{pids.size} tien trinh khac nhau (PIDs: &#36;{[...pids].join(', ')})&#96;);

    const rReady = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/readyz&#96;);
    console.log(&#96;[Readiness] /readyz -&gt; HTTP &#36;{rReady.status} | &#36;{await rReady.text()}&#96;);

    const r1 = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/rooms&#96;);
    const r2 = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/rooms&#96;);
    console.log(&#96;[Doc /rooms] Lan 1 X-Cache=&#36;{r1.headers.get('x-cache')} | Lan 2 X-Cache=&#36;{r2.headers.get('x-cache')}&#96;);

    const rPost = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/bookings?student=SE180888&amp;room=LAB-A201&#96;, { method: 'POST' });
    const postData = await rPost.json();
    <span class="tok-comment">// Wait for replica catch-up (without this wait, a GET /rooms MISS could read stale replica data and cache it for 30 s!)</span>
    let countRep = '0';
    for (let i = 0; i &lt; 30; i++) {
      countRep = replica.psql('SELECT count(*) FROM lab_bookings;');
      if (countRep === '1') break;
      await new Promise((r) =&gt; setTimeout(r, 30));
    }
    const r3 = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/rooms&#96;);
    console.log(&#96;[Ghi POST /bookings] HTTP &#36;{rPost.status} id=&#36;{postData.id} -&gt; replica thay &#36;{countRep} dong | /rooms sau ghi: X-Cache=&#36;{r3.headers.get('x-cache')}&#96;);

    console.log('&#92;n--- So sanh /cpu-work bang ApacheBench (ab -n 200 -c 16): 4 WORKERS ---');
    console.log(await chayAb(['-n', '200', '-c', '16', &#96;http://127.0.0.1:&#36;{API_PORT}/cpu-work&#96;]));

    console.log('&#92;n--- Do duong doc /rooms (co Redis cache) bang ApacheBench (ab -n 1000 -c 25): 4 WORKERS ---');
    console.log(await chayAb(['-n', '1000', '-c', '25', &#96;http://127.0.0.1:&#36;{API_PORT}/rooms&#96;]));
  } finally {
    await tatWorkers();
    if (redisSrv) await redisSrv.tat();
    if (replica) await replica.tat();
    await primary.tat();
  }
}</code></pre>
<div class="out">=== DEMO 3: LABFLOW MINI DAY DU 4 TANG (CLUSTER + PG PRIMARY/REPLICA + REDIS) + AB ===

--- So sanh /cpu-work bang ApacheBench (ab -n 200 -c 16): 1 WORKER ---
  Concurrency Level:      16
  Complete requests:      200
  Failed requests:        0
  Requests per second:    331.32 [#/sec] (mean)
  Time per request:       48.292 [ms] (mean)
  Time per request:       3.018 [ms] (mean, across all concurrent requests)
  50%     46
  95%     54
  99%     59

[Cluster 4 workers] 20 luot /healthz duoc chia cho 4 tien trinh khac nhau (PIDs: 65727, 65728, 65729, 65730)
[Readiness] /readyz -&gt; HTTP 200 | {"ready":true,"pgReplica":true,"redis":true,"pid":65727}
[Doc /rooms] Lan 1 X-Cache=MISS | Lan 2 X-Cache=HIT
[Ghi POST /bookings] HTTP 201 id=1 -&gt; replica thay 1 dong | /rooms sau ghi: X-Cache=MISS

--- So sanh /cpu-work bang ApacheBench (ab -n 200 -c 16): 4 WORKERS ---
  Concurrency Level:      16
  Complete requests:      200
  Failed requests:        0
  Requests per second:    1193.82 [#/sec] (mean)
  Time per request:       13.402 [ms] (mean)
  Time per request:       0.838 [ms] (mean, across all concurrent requests)
  50%     12
  95%     21
  99%     25

--- Do duong doc /rooms (co Redis cache) bang ApacheBench (ab -n 1000 -c 25): 4 WORKERS ---
  Concurrency Level:      25
  Complete requests:      1000
  Failed requests:        0
  Requests per second:    15937.27 [#/sec] (mean)
  Time per request:       1.569 [ms] (mean)
  Time per request:       0.063 [ms] (mean, across all concurrent requests)
  50%      1
  95%      3
  99%      3</div>
<p><em>(Measured on authoring machine: macOS arm64, Node 26.8.1, PostgreSQL 14.19, Redis 8.2.2, ApacheBench 2.3, single run — exact numbers on your machine will vary.)</em></p>
<p>Read every line of that result like an operator (first, decode the percentile lines at the bottom of <code>ab</code>: <strong>p95</strong> is the latency that 95% of requests beat, and <strong>p99</strong> is the threshold of the <strong>slowest 1% of requests</strong> — tail metrics that expose user pain hidden by averages):</p>
<ul>
  <li><strong>1 worker vs 4 workers on <code>/cpu-work</code>:</strong> throughput jumped from <strong>331.32 req/s</strong> to <strong>1,193.82 req/s</strong> (<strong>3.60×</strong> gain), while p99 latency dropped from <strong>59 ms</strong> down to <strong>25 ms</strong>. Notice it is 3.60× rather than 4.0× because IPC dispatch, OS scheduling, and <code>ab</code> itself share the same laptop.</li>
  <li><strong>Cached read path (<code>/rooms</code> — Redis HIT path ONLY):</strong> 4 workers backed by Redis hit <strong>15,937.27 req/s</strong> with <strong>p99 = 3 ms</strong> and <strong>0 failed requests</strong>. <strong>Important caveat:</strong> that 15,937 req/s figure applies <em>only</em> to the Redis cache <code>HIT</code> path (zero database queries). Cache <code>MISS</code> and <code>POST /bookings</code> write paths are dramatically slower — and in this zero-dependency lab script, <code>chaySql</code> uses <code>execFileSync('psql')</code>, which spawns an OS subprocess and blocks the Node event loop. <strong>Never copy <code>execFileSync('psql')</code> into a real app</strong>; production Node services always use an asynchronous connection pool (such as <code>pg</code> or <code>postgres</code>).</li>
  <li><strong>Operational decision &amp; trade-off (how many workers?):</strong> never blindly fork 32 workers on a small box. Start with <code>min(CPU cores, floor(available RAM / memory per worker))</code> — for example, on a 4-core / 4 GB container where each Node worker uses ~250 MB under load, 4 workers fit comfortably. Every extra worker multiplies RAM usage <em>and</em> multiplies PostgreSQL connection pool slots (<code>workers × pool_size</code> can exhaust <code>max_connections</code>, which we fix using <strong>PgBouncer</strong> — a lightweight connection pooler placed in front of PostgreSQL — in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">Lesson 5.3</a>). <em>(If you work in Java / Spring Boot: a single JVM already uses a multi-threaded Tomcat pool across CPU cores, so instead of <code>node:cluster</code> you run multiple container replicas behind a load balancer and size the HikariCP pool carefully.)</em></li>
</ul>
<div class="callout warn"><p><strong>Watch out for the stale-cache + replica-lag race in <code>GET /rooms</code> &amp; <code>POST /bookings</code>:</strong> Look closely at Demo 3: <code>POST /bookings</code> writes to the primary and runs <code>redis.del('labflow:rooms')</code>, and the next <code>GET /rooms</code> cache <code>MISS</code> reads from the <strong>replica</strong> and caches that result with a 30-second TTL. Demo 3 masked this flaw only because the test driver polled the replica in a <code>for</code> loop until the new row appeared before calling <code>/rooms</code>! Under real traffic, if a <code>MISS</code> hits a replica that lags by even 50 ms, it reads <em>stale data</em> and locks that stale snapshot into Redis for up to 30 seconds. <strong>Production fixes:</strong> (1) route cache-rebuilding reads right after a write/invalidation to the <strong>primary</strong>, or (2) compare the replica's <code>pg_last_wal_replay_lsn()</code> against the primary's commit LSN and skip populating Redis (or fall back to the primary) while the replica is still behind (explored in detail in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Lesson 5.1</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — celebrating a high <code>ab</code> req/s number without reading <code>Non-2xx responses</code>, or pointing <code>ab</code> at <code>localhost</code>.</strong> Two classic mistakes ruin beginners' load tests. First, <code>ab</code> counts an HTTP <code>429</code> or <code>500</code> as a "complete request" (it only prints a separate <code>Non-2xx responses</code> line) — a broken API returning instant 500s can report 20,000 req/s! Always verify <code>Failed requests: 0</code> AND zero <code>Non-2xx responses</code>. Second, on macOS, passing <code>http://localhost:19820/</code> makes <code>ab</code> try IPv6 (<code>::1</code>) first while your server listens on IPv4 (<code>127.0.0.1</code>), causing connection failures or multi-millisecond stalls. Always pass <code>http://127.0.0.1:&lt;port&gt;/</code>.</p></div>

<h3>5. Closed vs open load models: custom Node load generator and <code>k6</code></h3>
<p><code>ab</code> and <code>pgbench</code> are fast, one-line tools, but they share a subtle blind spot called <strong>Coordinated Omission</strong> because they use a <strong>closed load model</strong>. Picture two ways a café gets busy:</p>
<ul>
  <li><strong>Closed model (<code>ab -c 4</code>):</strong> exactly 4 customers sit inside; a new order is placed <em>only after</em> the previous drink is served. If the espresso machine jams for 250 ms, those 4 customers wait quietly and <em>nobody else queues up</em>.</li>
  <li><strong>Open model (real users / <code>k6</code> <code>constant-arrival-rate</code>):</strong> a new customer walks through the door every 8 ms whether the espresso machine is jammed or not. During that exact same 250 ms freeze, dozens of customers pile up in line and suffer long waits!</li>
</ul>
<p>Run <code>chay/vhl-0-1-cai-lab/04-may-tao-tai-mo-vs-dong.mjs</code> against a server that suffers one brief 250 ms pause (like a GC pause or disk checkpoint) to see the gap with your own eyes:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-0-1-cai-lab/04-may-tao-tai-mo-vs-dong.mjs</span>
<span class="tok-comment">// Compare CLOSED load model (like ab/pgbench) vs OPEN load model (real users / k6 constant-arrival-rate).</span>
<span class="tok-comment">// Demonstrates Coordinated Omission during a single 250 ms server stall.</span>
import http from 'node:http';

const PORT = 19828;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TIMEOUT_MS = Number(process.env.LAB_TIMEOUT_MS || 60000);
const timerThoat = setTimeout(() =&gt; {
  console.error(&#96;Het gio cho (&#36;{TIMEOUT_MS} ms) — tang LAB_TIMEOUT_MS neu may cham&#96;);
  process.exit(1);
}, TIMEOUT_MS);
timerThoat.unref();

function phanVi(mang, p) {
  const s = [...mang].sort((a, b) =&gt; a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
}

<span class="tok-comment">// Server injects one 250 ms stall (simulating a GC pause or disk checkpoint) at request #25</span>
let demReq = 0;
let dangKhungDen = 0;
const server = http.createServer(async (req, res) =&gt; {
  demReq++;
  const now = Date.now();
  if (demReq === 25) {
    dangKhungDen = now + 250;
  }
  const choThem = Math.max(0, dangKhungDen - Date.now());
  await sleep(choThem + 4); <span class="tok-comment">// Normal handler takes ~4 ms</span>
  res.writeHead(200, { 'Content-Type': 'text/plain', Connection: 'close' });
  res.end('ok');
});

await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));

try {
  console.log('=== DEMO 4: MAY TAO TAI MO HINH DONG VS MO HINH MO (COORDINATED OMISSION) ===');

  <span class="tok-comment">// 1. CLOSED MODEL: 4 virtual users, each waits for response before sending next (80 total)</span>
  demReq = 0;
  dangKhungDen = 0;
  const treDong = [];
  const tDong0 = Date.now();
  await Promise.all(
    Array.from({ length: 4 }, async () =&gt; {
      for (let i = 0; i &lt; 20; i++) {
        const t0 = performance.now();
        const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT}/rooms&#96;);
        await r.text();
        treDong.push(performance.now() - t0);
      }
    })
  );
  const tongMsDong = Date.now() - tDong0;

  <span class="tok-comment">// 2. OPEN MODEL: schedule 1 request every 8 ms (~125 req/s), 80 total, without waiting</span>
  demReq = 0;
  dangKhungDen = 0;
  const treMo = [];
  const tMo0 = Date.now();
  const cacLoiGoi = [];
  for (let i = 0; i &lt; 80; i++) {
    const thoiDiemLenLich = tMo0 + i * 8;
    const cho = thoiDiemLenLich - Date.now();
    if (cho &gt; 0) await sleep(cho);
    const t0 = performance.now();
    cacLoiGoi.push(
      fetch(&#96;http://127.0.0.1:&#36;{PORT}/rooms&#96;).then(async (r) =&gt; {
        await r.text();
        treMo.push(performance.now() - t0);
      })
    );
  }
  await Promise.all(cacLoiGoi);
  const tongMsMo = Date.now() - tMo0;

  const inDong = (ten, mang, tongMs) =&gt; {
    const chamHon100 = mang.filter((x) =&gt; x &gt; 100).length;
    console.log(
      &#96;&#36;{ten} | n=&#36;{mang.length} | tong=&#36;{tongMs} ms | p50=&#36;{phanVi(mang, 50).toFixed(1)} ms | p90=&#36;{phanVi(mang, 90).toFixed(1)} ms | p99=&#36;{phanVi(mang, 99).toFixed(1)} ms | &gt;100ms=&#36;{chamHon100} req&#96;
    );
  };

  inDong('[Mo hinh DONG (4 VU cho nhau)] ', treDong, tongMsDong);
  inDong('[Mo hinh MO (gui deu 8ms/req)] ', treMo, tongMsMo);
} finally {
  server.closeAllConnections?.();
  await new Promise((r) =&gt; server.close(r));
}</code></pre>
<div class="out">=== DEMO 4: MAY TAO TAI MO HINH DONG VS MO HINH MO (COORDINATED OMISSION) ===
[Mo hinh DONG (4 VU cho nhau)]  | n=80 | tong=405 ms | p50=6.7 ms | p90=8.8 ms | p99=257.2 ms | &gt;100ms=4 req
[Mo hinh MO (gui deu 8ms/req)]  | n=80 | tong=638 ms | p50=6.1 ms | p90=195.7 ms | p99=258.3 ms | &gt;100ms=21 req</div>
<p><em>(Measured on authoring machine: macOS arm64, Node 26.8.1, single run — exact milliseconds vary slightly on your machine.)</em></p>
<p>Look at <code>p90</code> and <code>&gt;100ms</code>: on the <em>exact same server</em> with the <em>exact same 250 ms freeze</em>, the closed model made p90 look healthy at <strong>8.8 ms</strong> (only 4 slow requests), while the open model exposed the real user pain: <strong>p90 exploded to 195.7 ms</strong> (over 22× worse) with <strong>21 slow requests</strong>! That is why production load tests use open arrival-rate executors in <strong>Grafana k6</strong>.</p>

<p><strong>Reference <code>k6</code> script (<code>load-labflow.js</code>)</strong> <em>(not executed in this lesson — requires installing <code>k6</code> on your machine; the equivalent open-model behaviour ran in Demo 4 above, and you will master k6 in depth in the upcoming <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> course)</em>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// load-labflow.js — Run on your machine with: k6 run load-labflow.js</span>
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    registration_open_model: {
      executor: 'constant-arrival-rate',
      rate: 120,           <span class="tok-comment">// 120 requests per second regardless of server latency</span>
      timeUnit: '1s',
      duration: '15s',
      preAllocatedVUs: 20,
      maxVUs: 80,
    },
  },
  thresholds: {
    http_req_failed: ['rate&lt;0.01'],     <span class="tok-comment">// Fail CI if error rate reaches 1%</span>
    http_req_duration: ['p(95)&lt;150'],   <span class="tok-comment">// Fail CI if p95 exceeds 150 ms</span>
  },
};

export default function () {
  const res = http.get('http://127.0.0.1:19820/rooms');
  check(res, {
    'status is 200': (r) =&gt; r.status === 200,
  });
}</code></pre>

<p>Choose the right load tool for each operational question:</p>
<table>
  <thead>
    <tr><th>Tool</th><th>Load model</th><th>Target layer</th><th>Strengths</th><th>Blind spot</th><th>When to use</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>ab</code> (ApacheBench)</strong></td><td>Closed (<code>-c</code> concurrent loops)</td><td>Single HTTP endpoint</td><td>Pre-installed on macOS/Linux, 1-line quick check</td><td>Coordinated Omission; single-threaded; no multi-step user journeys</td><td>Quick sanity checks (1 worker vs 4 workers, cache HIT vs MISS)</td></tr>
    <tr><td><strong><code>pgbench</code></strong></td><td>Closed (default) or rate-capped (<code>-R</code>)</td><td>PostgreSQL directly</td><td>Ships with PostgreSQL; tests raw primary writes vs replica reads (<code>-S</code>)</td><td>Bypasses app, ORM, Redis, and HTTP stack</td><td>Measuring DB baseline TPS, connection pool limits, and disk/vacuum impact</td></tr>
    <tr><td><strong>Custom Node Open Script</strong></td><td>Open (fixed arrival schedule)</td><td>LabFlow mini API</td><td>Zero extra binaries; full control over stalls, headers, and SLI math</td><td>Limited by single-machine CPU/sockets at very high RPS</td><td>Interactive drills throughout this course (Chapters 1–13)</td></tr>
    <tr><td><strong>Grafana <code>k6</code></strong></td><td>Open (<code>constant-arrival-rate</code>) or Closed</td><td>Full HTTP / API journeys</td><td>Built-in SLO thresholds, multi-step scripts, CI exit codes</td><td>Requires separate install and dedicated load host for large peaks</td><td>Pre-event capacity sign-off and automated CI performance gates</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — running a heavy load generator on the same laptop as the server and blaming the API when the generator saturates.</strong> When <code>ab</code>, <code>k6</code>, PostgreSQL, Redis, and 4 Node workers all fight over the same CPU cores and local ephemeral ports, your latency ceiling can come from the <em>generator</em> rather than the server. In a local lab, keep concurrency modest and compare relative deltas (before vs after a change on the exact same machine); for real capacity planning (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a>), always run the load generator on a separate machine and monitor CPU on both sides.</p></div>

<h3>6. Docker Compose setup (and how to swap it in for <code>cong-cu/</code>)</h3>
<p>You have two valid ways to run your operations lab locally. Choose the path that fits what is installed on your machine:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Local binaries + <code>cong-cu/</code> harness (recommended for fast drills)</div><div class="lz-nsub">Uses your local Node 22+, PostgreSQL, and Redis directly via <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code>. Boots in &lt; 1 s, deletes temp folders automatically, and works identically across every chapter's scripts.</div></div></div>
  <div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Docker Compose data &amp; Redis stack (closer to Linux VPS)</div><div class="lz-nsub">Runs <code>pg-primary</code>, <code>pg-replica</code>, <code>redis-cache</code> (LRU), and <code>redis-queue</code> (<code>noeviction</code>) inside isolated containers with explicit memory limits and healthchecks, while you run your Node.js scripts on your host connecting to <code>127.0.0.1:19821–19824</code> — no local PostgreSQL/Redis installation needed.</div></div></div>
</div>

<p><strong>Reference Docker Compose setup for LabFlow mini</strong> <em>(unverified against a live Docker daemon in this lesson because our authoring environment has no Docker daemon — syntax checked against official PostgreSQL, Redis, and Compose docs; see <a href="/courses/docker/learn?lessonSlug=dk-16-2-compose-dev-prod">Docker 16.2 — Compose for dev and prod</a> for Compose production nuances)</em>:</p>
<p>First, create <code>docker/init-replication.sh</code> (mounted into <code>/docker-entrypoint-initdb.d/</code> on <code>pg-primary</code>) to create a dedicated replication user and allow replication connections over the Docker network in <code>pg_hba.conf</code>:</p>
<pre><code class="language-bash"><span class="tok-comment">#!/bin/sh</span>
<span class="tok-comment"># docker/init-replication.sh — runs once when pg-primary initialises an empty data directory</span>
set -e
psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" &#92;
  -c "CREATE ROLE replicator WITH REPLICATION LOGIN PASSWORD 'labflow_repl_local';"
echo "host replication replicator all scram-sha-256" &gt;&gt; "$PGDATA/pg_hba.conf"</code></pre>

<p>Next, save <code>docker-compose.yml</code> next to <code>docker/init-replication.sh</code>:</p>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — LabFlow mini data &amp; Redis services (unverified live — run Node scripts on host)</span>
services:
  pg-primary:
    image: postgres:16
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: labflow_local_only
      POSTGRES_DB: labflow
    volumes:
      - ./docker/init-replication.sh:/docker-entrypoint-initdb.d/01-replication.sh:ro
    command: &gt;
      postgres
      -c wal_level=replica
      -c max_wal_senders=5
      -c max_replication_slots=5
    ports:
      - "127.0.0.1:19821:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d labflow"]
      interval: 3s
      timeout: 3s
      retries: 10
    mem_limit: 512m

  pg-replica:
    image: postgres:16
    depends_on:
      pg-primary:
        condition: service_healthy
    environment:
      PGPASSWORD: labflow_repl_local
    entrypoint:
      - sh
      - -c
      - |
        if [ ! -f /var/lib/postgresql/data/standby.signal ]; then
          rm -rf /var/lib/postgresql/data/* &amp;&amp;
          chown -R postgres:postgres /var/lib/postgresql/data &amp;&amp;
          gosu postgres pg_basebackup -h pg-primary -p 5432 -U replicator -D /var/lib/postgresql/data -R -X stream -c fast &amp;&amp;
          chmod 700 /var/lib/postgresql/data;
        fi &amp;&amp;
        exec docker-entrypoint.sh postgres
    ports:
      - "127.0.0.1:19822:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 3s
      timeout: 3s
      retries: 10
    mem_limit: 512m

  redis-cache:
    image: redis:7-alpine
    <span class="tok-comment"># Cache-only instance: evicting old keys under memory pressure is safe</span>
    command: ["redis-server", "--save", "", "--appendonly", "no", "--maxmemory", "128mb", "--maxmemory-policy", "allkeys-lru"]
    ports:
      - "127.0.0.1:19823:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 3s
      timeout: 2s
      retries: 10
    mem_limit: 192m

  redis-queue:
    image: redis:7-alpine
    <span class="tok-comment"># Seat counters (labflow:seats:*) &amp; queues MUST use noeviction so RAM pressure never drops jobs or oversells</span>
    command: ["redis-server", "--save", "", "--appendonly", "no", "--maxmemory", "128mb", "--maxmemory-policy", "noeviction"]
    ports:
      - "127.0.0.1:19824:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 3s
      timeout: 2s
      retries: 10
    mem_limit: 192m</code></pre>
<p><strong>Three critical production details built into that Compose file:</strong></p>
<ul>
  <li><strong>POSIX <code>sh -c</code> + <code>gosu postgres</code> + dedicated replication role:</strong> we use Debian-based <code>postgres:16</code> (which includes <code>gosu</code>; note <code>postgres:16-alpine</code> has no <code>bash</code> and uses <code>su-exec</code> instead of <code>gosu</code>), invoke <code>sh -c</code>, run <code>pg_basebackup</code> as <code>gosu postgres</code> so the data directory is owned by <code>postgres</code> (not <code>root</code>), and explicitly allow <code>host replication replicator all scram-sha-256</code> via <code>init-replication.sh</code>.</li>
  <li><strong>Never share one <code>allkeys-lru</code> Redis between cache and queues/inventory:</strong> if RAM fills up on an <code>allkeys-lru</code> instance, Redis silently evicts <code>labflow:seats:*</code> counters or pending booking jobs — causing overselling or lost orders. Split disposable cache (<code>redis-cache</code>, <code>allkeys-lru</code>, port <code>19823</code>) from stateful counters/queues (<code>redis-queue</code>, <code>noeviction</code>, port <code>19824</code>) — or enforce <code>noeviction</code> if you run a single instance.</li>
  <li><strong>How to connect your host Node.js code to these containers:</strong> notice every port is published strictly on <code>127.0.0.1</code> (<code>19821–19824</code>) — never bare <code>"5432:5432"</code>, which Docker publishes on <code>0.0.0.0</code>! We intentionally omit an <code>api</code> container here so you run your Node.js app directly on your host (after <code>npm install ioredis</code>) against ports <code>19821–19824</code>. Demos 1–3 above boot temporary local processes via <code>cong-cu/pg-tam.mjs</code>; when using Docker instead, run <code>psql</code>/<code>pgbench</code> via <code>docker compose exec pg-primary psql -U postgres -d labflow</code>, point <code>ioredis</code> directly to <code>127.0.0.1:19823</code> (cache) and <code>127.0.0.1:19824</code> (queue), and connect an async PostgreSQL pool (<code>pg</code>) to <code>127.0.0.1:19821</code> (primary) and <code>127.0.0.1:19822</code> (replica) with password <code>labflow_local_only</code>. To wipe everything clean for the next drill, run <code>docker compose down -v</code>.</li>
</ul>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>Dedicated performance / staging environment mirroring prod topology:</strong> mature teams never run heavy load tests on laptops alone or on production without sign-off. They maintain an isolated staging environment with the exact same architecture (app replicas, primary + read replica, Redis, PgBouncer) scaled down by a known ratio (for example 1/4 of production hardware).</li>
  <li><strong>Synthetic or anonymised datasets at realistic table sizes:</strong> testing a 10-row local table hides sequential-scan bottlenecks that appear at 10 million rows. Teams seed performance databases with realistic row distributions — never raw production PII.</li>
  <li><strong>Dedicated load-generator instances and target allowlists:</strong> load runners (<code>k6</code>, Locust, or managed runners) sit on separate VMs/clusters from the service under test, and CI scripts enforce an explicit host allowlist (only <code>*.staging.internal</code> or <code>127.0.0.1</code>) so nobody accidentally aims a stress test at production.</li>
  <li><strong>Automated baseline regression checks:</strong> every major release runs a short automated load test against staging and compares p95/p99 latency and error rate against the previous baseline before promoting to canary (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Lesson 4.2</a>).</li>
</ul>

<h3>🧯 If it breaks during peak hour</h3>
<p><strong>Scenario:</strong> It is 08:05 on semester registration morning for LabFlow (or peak traffic on <code>cuongthai.com</code>). A teammate opens a terminal to test a new <code>pgbench</code> or <code>ab</code> command, forgets to switch environment variables, and accidentally fires 100 concurrent connections at the <strong>production</strong> URL/database (or runs a heavy load test against a staging container sharing the same 6 GB VPS as production). CPU hits 100% and real student requests start timing out.</p>
<ol>
  <li><strong>Stop the blast source first (seconds 0–30):</strong> tell the teammate to hit <code>Ctrl+C</code> immediately; if the traffic is coming from an automated runner or unknown IP, block that source IP at the edge (Cloudflare / nginx) right away instead of waiting to investigate.</li>
  <li><strong>Check PostgreSQL safely — never panic-restart:</strong> inspect active queries via <code>SELECT pid, usename, client_addr, state, left(query, 80) FROM pg_stat_activity WHERE state = 'active';</code> and cancel only the rogue <code>pgbench</code> sessions with <code>SELECT pg_cancel_backend(pid);</code> (or <code>pg_terminate_backend(pid)</code> if stuck). Restarting PostgreSQL mid-peak drops every legitimate student transaction and wipes the buffer cache cold.</li>
  <li><strong>Stabilise real user traffic:</strong> watch <code>/readyz</code>, CPU, and p99 return to baseline. If stray <code>pgbench_accounts</code>/<code>pgbench_history</code> tables were created in production, do <em>not</em> run <code>DROP TABLE</code> hastily while panicked — wait until traffic settles, verify table names carefully, and drop them during a calm window.</li>
  <li><strong>Close the hole permanently after the incident:</strong> separate non-production credentials completely from production, require an explicit environment guard in every load script (refuse to run unless target host is <code>127.0.0.1</code> or ends with <code>.staging.local</code>), and never co-locate load testing on the same VPS as production.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] Why do we run Node.js with multiple processes (<code>node:cluster</code> or multiple containers) on a multi-core server, and what breaks the moment you move from 1 process to 4?</strong>
    <p><em>Model answer:</em> A single Node.js process runs JavaScript on one CPU core, so CPU work (JSON parsing, hashing, TLS) caps out at 1 core; 4 processes let the OS schedule work across 4 cores (we measured 3.60× throughput on <code>/cpu-work</code>). What breaks immediately is any <strong>in-memory state</strong> (login sessions, rate-limit counters, local caches) because request #1 hits worker PID A and request #2 hits worker PID B — shared state must move out to Redis or PostgreSQL.</p>
    <p><em>Follow-up "why":</em> Why didn't 4 workers give exactly 4.0× throughput? Because the cluster primary IPC dispatch, OS context switches, and shared downstream resources (Redis/DB) add overhead.</p>
    <p><em>Common mistake:</em> Saying "Node.js is multi-threaded by default for HTTP handlers" or forgetting that each worker opens its own DB connection pool.</p>
  </li>
  <li><strong>[Junior · 1–2 years] Your lab has a PostgreSQL primary and a streaming replica. Why is a replica NOT a backup, and what bug happens if you naively route every <code>SELECT</code> to the replica?</strong>
    <p><em>Model answer:</em> A streaming replica faithfully replays every WAL record from the primary — including an accidental <code>DROP TABLE</code> or <code>DELETE</code> without <code>WHERE</code> — within milliseconds, so it protects against <em>hardware failure</em>, not <em>human error</em> (as GitLab.com's 31/01/2017 outage proved when an engineer accidentally wiped the primary while debugging a lagging replica and every backup turned out broken; real protection needs backups + PITR + tested restores, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">Lesson 6.2</a>). Routing all reads to an async replica causes <strong>read-after-write inconsistency</strong>: a user submits a booking to the primary, redirects immediately, reads from a lagging replica, and sees "booking not found".</p>
    <p><em>Follow-up "why":</em> Why not just enable synchronous replication everywhere? First, note that <code>synchronous_commit = on</code> is already PostgreSQL's default and does <em>not</em> wait for standbys until you configure <code>synchronous_standby_names</code> (alongside <code>synchronous_commit = on</code> or <code>remote_apply</code>). Once enabled, every primary commit waits for a network round-trip to the standby (increasing write latency) — and if the <em>sole</em> synchronous standby dies, primary writes hang completely. That is why production setups use quorum syntax like <code>synchronous_standby_names = 'ANY 1 (replica1, replica2)'</code> across at least two standbys so losing one standby does not block writes.</p>
    <p><em>Common mistake:</em> Treating a replica as a substitute for backups, or claiming replication lag is "always 0 ms".</p>
  </li>
  <li><strong>[1–2 years] You ran <code>ab -n 5000 -c 50</code> on your API and got 9,000 req/s with p95 = 12 ms. Why might production still collapse at half that traffic?</strong>
    <p><em>Model answer:</em> Three reasons: (1) check <code>Non-2xx responses</code> — fast <code>429</code>/<code>500</code> errors inflate req/s; (2) <code>ab</code> uses a <strong>closed load model</strong> that suffers from Coordinated Omission — when the server stalls, <code>ab</code> stops sending new requests, hiding queuing spikes that real open-model users hit (Demo 4 showed p90 jumping from 8.8 ms to 195.7 ms under the exact same stall); (3) hitting one cached GET route ignores mixed read/write contention, DB locks, and cold caches.</p>
    <p><em>Follow-up "why":</em> How do you fix the load model in <code>k6</code>? Switch from fixed-VU looping to the <code>constant-arrival-rate</code> executor so requests fire on a fixed schedule regardless of server slowness.</p>
    <p><em>Common mistake:</em> Only reporting average latency and req/s without percentiles (p95/p99), error rates, or load model.</p>
  </li>
  <li><strong>[3+ years / SRE] How do you size Node workers and PostgreSQL connection pools when deploying LabFlow across 4 app containers?</strong>
    <p><em>Model answer:</em> Size workers by CPU/RAM headroom (keeping spare capacity for GC spikes and OS buffers), then calculate total DB connections across the entire fleet: <code>containers × workers_per_container × pool_size</code> plus headroom for migrations, replicas, and monitoring. Keep that total strictly below PostgreSQL's <code>max_connections</code> (typically placing PgBouncer in transaction mode in front of PostgreSQL so hundreds of app connections multiplex onto a small pool of active DB backends, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">Lesson 5.3</a>).</p>
    <p><em>Follow-up "why":</em> Why not just raise PostgreSQL <code>max_connections</code> to 2,000? Each PostgreSQL connection is an OS process consuming RAM and contending on internal locks/CPU context switches, which degrades throughput past a few dozen active queries.</p>
    <p><em>Common mistake:</em> Tuning one container's pool in isolation without multiplying by the autoscaled container count.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>On macOS or Linux (Windows users: run inside <strong>WSL2 Ubuntu</strong>), create your local <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> files verbatim from Section 1 (and install <code>ioredis</code>). If your PostgreSQL binary is not on the default path, set <code>PG_BIN</code>.</li>
    <li>Run <code>node chay/vhl-0-1-cai-lab/01-pg-primary-replica.mjs</code> and record all three <code>pgbench</code> TPS figures (mixed read-write on primary, <code>-S</code> read-only on primary, and <code>-S</code> read-only on replica). Then run <code>node chay/vhl-0-1-cai-lab/02-redis-cache-queue.mjs</code> and confirm <code>0 dat qua cho</code> (0 oversold).</li>
    <li>Ensure ApacheBench <code>ab</code> is available (pre-installed on macOS; <code>sudo apt install apache2-utils</code> on Ubuntu/WSL2; or set <code>AB_BIN=/path/to/ab</code>). Run <code>node chay/vhl-0-1-cai-lab/03-labflow-cluster-va-ab.mjs</code> and compare 1 worker vs 4 workers on <code>/cpu-work</code>; then edit <code>sinhWorkers(4, env)</code> to <code>sinhWorkers(2, env)</code> and re-run to observe how throughput scales between 1, 2, and 4 workers on your CPU.</li>
    <li>Run <code>node chay/vhl-0-1-cai-lab/04-may-tao-tai-mo-vs-dong.mjs</code>, then change the stall duration in <code>dangKhungDen = now + 250</code> to <code>400</code> and compare how much further the open model's <code>p90</code> diverges from the closed model's <code>p90</code>.</li>
  </ol>
  <p><strong>Done when:</strong> All four scripts exit with code <code>0</code>, <code>pg_is_in_recovery()</code> prints <code>f</code> on primary and <code>t</code> on replica, Demo 2 prints <code>5/5 dong (0 dat qua cho)</code>, Demo 3 shows multiple distinct worker PIDs and <code>Failed requests: 0</code> in <code>ab</code>, Demo 4 shows open-model <code>p90</code> dramatically higher than closed-model <code>p90</code>, and no stray PostgreSQL/Redis processes or <code>tmp/pg-*</code> folders remain after exit. <em>(Note: exiting with code <code>1</code> after 60 s means the safety watchdog timer expired on a slow disk/WSL — not a logic bug; re-run with <code>LAB_TIMEOUT_MS=120000 node ...</code>.)</em></p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Streaming Replication</span><span class="v">Continuous transfer of PostgreSQL WAL records from a read-write primary to a read-only replica over TCP.</span></div>
  <div class="kv"><span class="k">WAL (Write-Ahead Log)</span><span class="v">PostgreSQL's sequential transaction log recorded before data pages are flushed, powering crash recovery, replication, and PITR.</span></div>
  <div class="kv"><span class="k">Cache-Aside</span><span class="v">Caching pattern where the app checks Redis first, falls back to the database on a miss, and writes the result back with a TTL.</span></div>
  <div class="kv"><span class="k">Atomic Reservation (Lua)</span><span class="v">Running check-decrement-enqueue inside a single Redis Lua script so concurrent requests can never oversell limited inventory.</span></div>
  <div class="kv"><span class="k"><code>node:cluster</code></span><span class="v">Built-in Node.js module that forks multiple worker processes sharing one TCP port to utilise multiple CPU cores.</span></div>
  <div class="kv"><span class="k">Closed Load Model</span><span class="v">Load pattern (<code>ab</code>, default <code>pgbench</code>) where fixed virtual users wait for each response before sending the next request.</span></div>
  <div class="kv"><span class="k">Open Load Model</span><span class="v">Load pattern (real users, <code>k6</code> <code>constant-arrival-rate</code>) where requests arrive on a fixed schedule regardless of server latency.</span></div>
  <div class="kv"><span class="k">Coordinated Omission</span><span class="v">Benchmarking bias where a closed load generator slows down alongside a stalling server, masking severe real-world tail latency.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Always practice operations in an isolated, disposable local simulator bound strictly to <code>127.0.0.1</code> — never reuse production keys or stress-test on a shared VPS.</li>
  <li><code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> give you sub-second throwaway PostgreSQL (primary + streaming replica) and Redis instances for the early exercises on macOS/Linux (WSL2 on Windows); Docker Compose provides a containerised data &amp; split-Redis (<code>allkeys-lru</code> cache vs <code>noeviction</code> queue) alternative for machines without local DB binaries (unverified live in this lesson).</li>
  <li>A streaming replica offloads read traffic horizontally so the primary stays free for writes (our same-workload <code>pgbench -S</code> run showed primary and replica match per-node read speed, while mixed writes are nearly 20× heavier than pure reads) and enables failover — but it is <em>not</em> a backup (as GitLab 31/01/2017 proved) and can lag behind the primary.</li>
  <li>Redis shields PostgreSQL on both sides: cache-aside collapses repeated reads to sub-millisecond hits, while atomic Lua scripts + queues absorb write spikes without overselling.</li>
  <li>Multi-process Node.js (<code>node:cluster</code>) unlocks multi-core CPU throughput (3.60× faster with 4 workers vs 1 in Demo 3), at the cost of extra RAM, DB pool slots, and zero local in-memory state.</li>
  <li>Closed-model tools (<code>ab</code>, <code>pgbench</code>) are great for quick baselines, but always verify zero <code>Non-2xx</code> errors and use open-model generators (Demo 4 / <code>k6</code>) so Coordinated Omission never hides tail-latency spikes.</li>
</ul>

<p>Next up: in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">Lesson 0.2</a>, we step into the operator's shoes for LabFlow as a real product — mapping critical user journeys, registration-day peaks, student personal data, and a risk matrix — before tackling <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-3-lab">Lab 0</a>.</p>

<a class="link-card" href="https://www.postgresql.org/docs/current/high-availability.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — High Availability, Load Balancing, and Replication</span><span class="lc-sub">Official reference on streaming replication, standby servers, WAL shipping, and trade-offs between async and sync commit.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — pgbench</span><span class="lc-sub">Complete manual for initialising scale factors (-s), read-only benchmarks (-S), concurrency (-c/-j), and rate throttling (-R).</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Apache HTTP Server Docs — ab (ApacheBench)</span><span class="lc-sub">Official flag reference and metric definitions for ApacheBench, including concurrency (-c), total requests (-n), and percentile tables.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Documentation</span><span class="lc-sub">Learn open-model executors (constant-arrival-rate), SLO thresholds, and scripted multi-step load testing for CI/CD.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for node:cluster, node:http, graceful shutdown (server.close / closeIdleConnections), and child_process.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Commands, Lua scripting atomicity, memory eviction policies, and security protected-mode guidance.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Official incident report detailing replication lag, accidental deletion on the primary, and why untested backups failed simultaneously.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Dựng phòng lab vận hành</span>
<h2>Dựng buồng lái mô phỏng trên máy bạn: LabFlow mini với Node nhiều tiến trình, PostgreSQL chính + bản sao, Redis và máy tạo tải</h2>
<p class="lead">Không hãng hàng không nào cho phi công tập tắt một động cơ lần đầu tiên khi trên khoang có 200 hành khách — họ luyện trong <strong>buồng lái mô phỏng (flight simulator)</strong> hành xử giống hệt máy bay thật và đặt lại trạng thái sạch sẽ trong vài giây. Trong bài này, bạn sẽ dựng đúng buồng lái đó ngay trên máy cá nhân: <strong>LabFlow mini</strong> gồm API Node.js chạy nhiều tiến trình, PostgreSQL chính + bản sao streaming thật, Redis vừa làm bộ đệm vừa làm hàng đợi, bộ công cụ chạy tạm <code>cong-cu/</code> dùng xuyên suốt Chương 1 đến Chương 13, đo tải thật bằng <code>pgbench</code>, <code>ab</code> và máy tạo tải mô hình mở tự viết, kèm kịch bản <code>k6</code> và bản Docker Compose.</p>

<h3>1. Kiến trúc LabFlow mini 4 tầng và bộ công cụ chạy tạm <code>cong-cu/</code></h3>
<p>Ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-9-bat-dau-hoc-xong">Bắt đầu tại đây (2/2)</a>, bạn đã thấy vận hành không thể học bằng đọc thuộc lòng mà phải tập có bấm giờ. Hai sự cố có thật trên chính <code>cuongthai.com</code> giải thích vì sao ta bắt buộc phải có một phòng lab cô lập hoàn toàn trên máy trước khi thử nghiệm bất cứ điều gì:</p>
<div class="note-ct"><strong>Vì sao KHÔNG BAO GIỜ thử nghiệm trên production hay VPS chạy chung:</strong> Ngày <strong>10/10/2026</strong>, một lượt chạy dev/test ở máy cá nhân dùng nhầm khoá Cloudflare R2 production, đổ <strong>98 tệp rác</strong> lên bucket thật (phải dọn tay) và một lượt chạy tự động bắn email báo cáo thật gây hàng chục thư trả về tới địa chỉ giả. Trước đó ngày <strong>18/08/2026</strong>, việc build nặng ngay trên chiếc VPS 6 GB RAM duy nhất đã chết giữa chừng vì <code>no space left on device</code> (đĩa tụt còn 1,8 GB), còn build song song từng bị hệ điều hành giết vì hết RAM (<code>Exited 137</code>). Một phòng lab dùng-một-lần chỉ mở trên <code>127.0.0.1</code> loại bỏ cả hai rủi ro: bạn có thể giết CSDL, dội tải API và làm lệch bản sao mười lần mỗi ngày mà bán kính ảnh hưởng (phạm vi thiệt hại tới người dùng và dữ liệu thật nếu có sự cố) bằng 0.</div>

<p>Buồng lái của chúng ta gồm đúng bốn tầng chạy thật trên laptop, dùng dải cổng cục bộ riêng <code>19820–19829</code> để không bao giờ đụng PostgreSQL (<code>5432</code>) hay Redis (<code>6379</code>) bạn đang dùng cho đồ án:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Máy tạo tải (Load Generators)</span><span class="lz-v"><code>ab</code> (ApacheBench), <code>pgbench</code>, máy tạo tải mô hình mở viết bằng Node.js và kịch bản <code>k6</code> tham khảo, bắn lưu lượng đọc/ghi vào <code>127.0.0.1</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng ứng dụng (Cổng 19820)</span><span class="lz-v">API HTTP bằng Node.js chạy nhiều tiến trình worker qua <code>node:cluster</code>, mở các tuyến <code>/healthz</code>, <code>/readyz</code>, <code>/rooms</code>, <code>/bookings</code> và <code>/cpu-work</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ đệm &amp; Hàng đợi (Cổng 19823 / 19827)</span><span class="lz-v">Redis thật làm hai vai: bộ đệm đọc (cache-aside), giữ chỗ nguyên tử bằng Lua và hàng đợi (<code>LPUSH</code>/<code>RPOP</code>) giảm xóc trước CSDL.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng dữ liệu (Cổng 19821–19822 / 19825–19826)</span><span class="lz-v">PostgreSQL chính (primary — đọc/ghi) truyền luồng WAL liên tục sang một PostgreSQL bản sao (replica — chỉ đọc) trên cùng một máy.</span></div>
</div>

<p>Hãy nhìn đường đi khác nhau giữa lệnh đọc và lệnh ghi qua bốn tầng đó — đây chính là bộ khung mà bạn sẽ đo tải, chuyển dự phòng, sao lưu, bảo mật và tiêm lỗi suốt 13 chương:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đường đọc</span><span class="lz-t">Client → Worker → Redis</span><span class="lz-d"><code>GET /rooms</code> hỏi Redis trước. Nếu trúng (<code>X-Cache: HIT</code>), trả về dưới 1 mili-giây mà không chạm tới PostgreSQL.</span></div>
  <div class="lz-step"><span class="lz-k">Trượt cache</span><span class="lz-t">Worker → PG Bản sao</span><span class="lz-d">Khi <code>X-Cache: MISS</code>, worker đọc từ bản sao chỉ-đọc (replica) rồi nạp lại vào Redis với thời hạn sống (TTL — Time To Live, tự động hết hạn) 30 giây.</span></div>
  <div class="lz-step"><span class="lz-k">Đường ghi</span><span class="lz-t">Client → Worker → PG Chính</span><span class="lz-d"><code>POST /bookings</code> luôn ghi vào CSDL chính (primary), xoá khoá cache cũ và đẩy thông báo vào hàng đợi Redis.</span></div>
  <div class="lz-step"><span class="lz-k">Nhân bản</span><span class="lz-t">WAL Chính → Bản sao</span><span class="lz-d">PostgreSQL truyền nhật ký WAL (Write-Ahead Log — nhật ký ghi trước) bất đồng bộ qua TCP để bản sao đuổi kịp trong vài mili-giây.</span></div>
</div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3 — Nhân bản streaming, dựng thật</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-16-4-cluster-mo-rong">Node.js 16.4 — Mở rộng theo chiều ngang với cluster</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-2-cache-aside">Node.js 12.2 — Cache-aside</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-1-vi-sao-hang-doi">Node.js 13.1 — Vì sao cần hàng đợi</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1 — File compose đầu tiên</a> và <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2 — Đo API của bạn</a>: từng mảnh ghép riêng lẻ hoạt động ra sao. Bài này không dạy lại khái niệm rời rạc mà <strong>ghép trọn bốn tầng thành một phòng lab vận hành tái lập được</strong>, trao bạn bộ công cụ <code>cong-cu/</code> dùng cho mọi chương sau, và đi sâu vào cách đo tải đóng vs mở.</p></div>

<p>Với bài cơ sở dữ liệu trên máy, dùng PostgreSQL 18. Đặt PG_BIN_18 trỏ tới thư mục chương trình của bản ấy và kiểm phiên bản trước khi chạy. Số đo 14.19 bên dưới là kết quả cũ. Khi làm dự án cuối khoá, bạn có thể dùng bãi tập độc lập ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Bài 13.1</a>.</p>
<h4>Tạo thư mục <code>cong-cu/</code> dùng cho các bài đầu</h4>
<p>Các bài thực hành đầu khoá dùng hai tệp trợ giúp nhỏ nằm ở <code>cong-cu/</code> để mỗi lần chạy demo tự bật một cụm PostgreSQL hoặc Redis sạch tinh trong dưới 1 giây, rồi tự tắt và xoá sạch thư mục tạm trong <code>finally</code>. Bạn tạo một thư mục học (ví dụ <code>labflow-ops/</code>), khởi tạo dự án ESM và cài <code>ioredis</code> (<code>npm init -y &amp;&amp; npm pkg set type=module &amp;&amp; npm install ioredis</code>), rồi chép <strong>nguyên văn</strong> hai tệp dưới đây vào thư mục <code>cong-cu/</code>.</p>

<p><strong>Tệp 1: <code>cong-cu/pg-tam.mjs</code></strong> — tự khởi tạo cụm PostgreSQL tạm (<code>batPgTam</code>) và dựng bản sao streaming (<code>taoReplica</code>):</p>
<pre><code class="language-javascript">// cong-cu/pg-tam.mjs — bật một cụm PostgreSQL TẠM (chỉ TCP 127.0.0.1, không unix socket) cho demo, tắt + xoá khi xong. Dựng 06/12/2026.
//   import { batPgTam, taoReplica } from '../../cong-cu/pg-tam.mjs';
//   const pg = await batPgTam(19710);                                  // cổng TRONG dải của khoá; mặc định PostgreSQL 18, kiểm đường dẫn bằng PG_BIN
//   const pg18 = await batPgTam(19711, { phienBan: 18 });              // PostgreSQL 18 (bản ở /opt/homebrew/opt/postgresql@18/bin)
//   const pg2 = await batPgTam(19712, { conf: ['wal_level=replica', 'archive_mode=on', "archive_command='cp %p /duong/dan/%f'"] });
//   console.log(pg.psql('SELECT version();'));                         // chạy psql đồng bộ, trả stdout (đã trim); lỗi SQL ⇒ ném lỗi kèm stderr
//   pg.psql('…', { db: 'labflow' }) ; pg.chay('pgbench', ['-i', '-s', '5', 'postgres'])   // chạy công cụ cùng phiên bản (tự thêm -h/-p/-U)
//   const rep = await taoReplica(pg, 19713);                           // pg_basebackup -R ⇒ bản sao streaming chạy ở cổng 19713
//   … demo …
//   await rep.tat(); await pg.tat();                                   // LUÔN tắt (đặt trong finally) — tắt nhanh (SIGINT) rồi xoá thư mục dữ liệu
// Thư mục dữ liệu: &lt;thư mục làn&gt;/tmp/pg-&lt;cổng&gt;-&lt;ngẫu nhiên&gt;/ (giữ lại sau khi tắt nếu batPgTam(…, { giu: true })).
// pg.thuMuc = thư mục dữ liệu; pg.bin(ten) = đường dẫn tuyệt đối tới công cụ cùng phiên bản (pg_ctl, pg_basebackup, pg_upgrade, pgbench…).
// Người dùng siêu cấp: postgres, xác thực trust (CHỈ cho lab trên máy — production KHÔNG BAO GIỜ trust).
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const LAN = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// Thư mục chứa postgres/initdb/psql: biến môi trường PG_BIN (hoặc PG_BIN_17 / PG_BIN_18) thắng; không có thì thử thư mục Homebrew,
// cuối cùng hỏi &#96;pg_config --bindir&#96; của bản PostgreSQL trên PATH (Linux: /usr/lib/postgresql/&lt;bản&gt;/bin; Windows: …&#92;&#92;PostgreSQL&#92;&#92;&lt;bản&gt;&#92;&#92;bin).
function timBin(phienBan) {
  const env = process.env[&#96;PG_BIN_&#36;{phienBan}&#96;] || (phienBan === 18 || !phienBan ? process.env.PG_BIN : undefined);
  if (env) return env;
  const brew = &#96;/opt/homebrew/opt/postgresql@&#36;{phienBan}/bin&#96;;
  if (phienBan &amp;&amp; fs.existsSync(&#96;&#36;{brew}/postgres&#96;)) return brew;
  try { return execFileSync('pg_config', ['--bindir'], { encoding: 'utf8' }).trim(); } catch {}
  throw new Error(&#96;không tìm thấy PostgreSQL &#36;{phienBan ?? ''} — đặt PG_BIN=&lt;thư mục chứa postgres, initdb, psql&gt;&#96;);
}
const ngu = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function khoiDong(bin, thuMuc, port, conf) {
  const args = ['-D', thuMuc, '-p', String(port), '-c', 'listen_addresses=127.0.0.1', '-c', 'unix_socket_directories=', ...conf.flatMap((c) =&gt; ['-c', c])];
  const p = spawn(&#96;&#36;{bin}/postgres&#96;, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  return { p, log: () =&gt; log };
}
async function choSan(bin, port, tt) {
  const han = Date.now() + 20000;
  for (;;) {
    try { execFileSync(&#96;&#36;{bin}/pg_isready&#96;, ['-h', '127.0.0.1', '-p', String(port), '-q']); return; } catch {}
    if (/&#69;PERM|Operation not permitted/.test(tt.log())) { tt.p.kill('SIGINT'); throw new Error('Kết nối/khởi động PostgreSQL bị SANDBOX chặn (&#69;PERM) — không phải lỗi demo; chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (tt.p.exitCode !== null || Date.now() &gt; han) { tt.p.kill('SIGINT'); throw new Error('postgres không lên: ' + tt.log().slice(-600)); }
    await ngu(100);
  }
}
function vo(bin, thuMuc, port, tt, giu) {
  const coBan = ['-h', '127.0.0.1', '-p', String(port), '-U', 'postgres'];
  return {
    port, thuMuc, url: &#96;postgresql://postgres@127.0.0.1:&#36;{port}/postgres&#96;,
    bin: (ten) =&gt; &#96;&#36;{bin}/&#36;{ten}&#96;,
    log: () =&gt; tt.log(),
    psql(sql, { db = 'postgres', them = [] } = {}) {
      try { return execFileSync(&#96;&#36;{bin}/psql&#96;, [...coBan, '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', ...them, '-d', db, '-c', sql], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
      catch (e) { throw new Error(&#96;psql lỗi: &#36;{String(e.stderr || e.message).trim()}&#96;); }
    },
    chay(ten, args = [], { coBanTruoc = true } = {}) {
      return execFileSync(&#96;&#36;{bin}/&#36;{ten}&#96;, coBanTruoc ? [...coBan, ...args] : args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    },
    tat: () =&gt; new Promise((r) =&gt; {
      const xong = () =&gt; { if (!giu) fs.rmSync(thuMuc, { recursive: true, force: true }); r(); };
      if (tt.p.exitCode !== null) return xong();
      tt.p.once('exit', xong); tt.p.kill('SIGINT');   // SIGINT = fast shutdown
    }),
  };
}
export async function batPgTam(port, { phienBan = 18, conf = [], giu = false } = {}) {
  const bin = timBin(phienBan);
  fs.mkdirSync(&#96;&#36;{LAN}/tmp&#96;, { recursive: true });
  const thuMuc = &#96;&#36;{LAN}/tmp/pg-&#36;{port}-&#36;{crypto.randomBytes(3).toString('hex')}&#96;;
  execFileSync(&#96;&#36;{bin}/initdb&#96;, ['-D', thuMuc, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C', '--no-sync'], { stdio: 'ignore' });
  const tt = khoiDong(bin, thuMuc, port, conf);
  await choSan(bin, port, tt);
  return vo(bin, thuMuc, port, tt, giu);
}
// taoReplica(chinh, cổng) — bản sao streaming của cụm &#96;chinh&#96; (cùng phiên bản), dựng bằng pg_basebackup -R (tự ghi primary_conninfo + standby.signal).
export async function taoReplica(chinh, port, { conf = [], giu = false } = {}) {
  const bin = path.dirname(chinh.bin('postgres'));
  const thuMuc = &#96;&#36;{LAN}/tmp/pg-&#36;{port}-&#36;{crypto.randomBytes(3).toString('hex')}&#96;;
  execFileSync(&#96;&#36;{bin}/pg_basebackup&#96;, ['-h', '127.0.0.1', '-p', String(chinh.port), '-U', 'postgres', '-D', thuMuc, '-R', '-X', 'stream', '--no-sync'], { stdio: 'ignore' });
  fs.chmodSync(thuMuc, 0o700);
  const tt = khoiDong(bin, thuMuc, port, conf);
  await choSan(bin, port, tt);
  return vo(bin, thuMuc, port, tt, giu);
}</code></pre>

<p>Giải thích từng phần quan trọng của <code>cong-cu/pg-tam.mjs</code>:</p>
<ul>
  <li><strong><code>timBin(phienBan)</code> và biến môi trường <code>PG_BIN</code>:</strong> tìm thư mục chứa bộ lệnh PostgreSQL theo đúng 3 bước: ưu tiên biến <code>PG_BIN_&lt;phiên-bản&gt;</code> hoặc <code>PG_BIN</code>, rồi thử thư mục Homebrew trên macOS, cuối cùng hỏi <code>pg_config --bindir</code> trên <code>PATH</code>. Nếu máy bạn cài PostgreSQL 16 hay 17 thay vì 14, chỉ cần đặt <code>PG_BIN</code> trước khi chạy demo:
    <ul>
      <li><strong>macOS (Homebrew):</strong> <code>export PG_BIN=/opt/homebrew/opt/postgresql@16/bin</code> (hoặc Postgres.app: <code>/Applications/Postgres.app/Contents/Versions/latest/bin</code>).</li>
      <li><strong>Ubuntu / Debian Linux (và Windows chạy qua WSL2):</strong> <code>export PG_BIN=/usr/lib/postgresql/16/bin</code>.</li>
      <li><strong>Khuyến nghị cho Windows:</strong> bộ script chạy trực tiếp (<code>cong-cu/pg-tam.mjs</code>, <code>redis-tam.mjs</code> và ApacheBench <code>ab</code>) hỗ trợ <strong>macOS và Linux</strong>; trên Windows, hãy chạy trong <strong>WSL2 (Ubuntu)</strong> để đường dẫn POSIX, <code>redis-server</code> và <code>apache2-utils</code> chạy y hệt Linux. Nếu bạn vẫn muốn chạy trực tiếp bằng PowerShell trên Windows, lưu ý <code>new URL(import.meta.url).pathname</code> trả <code>/C:/...</code> làm sai biến <code>LAN</code> — cần thay dòng 19 bằng <code>import { fileURLToPath } from 'node:url'; const LAN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');</code>, đặt <code>&#36;env:PG_BIN = "C:&#92;Program Files&#92;PostgreSQL&#92;16&#92;bin"</code>, và chạy Redis qua WSL2 hoặc Docker Compose (Mục 6) vì Redis không có bản cài chính thức cho Windows thuần.</li>
    </ul>
  </li>
  <li><strong><code>initdb … -A trust --no-sync</code>:</strong> dựng thư mục dữ liệu mới tinh trong <code>tmp/pg-&lt;cổng&gt;-&lt;hex&gt;</code> dưới 1 giây. Cờ <code>--no-sync</code> bỏ bước ép ghi đĩa lúc tạo lab cho nhanh, còn <code>-A trust</code> bỏ mật khẩu CHỈ an toàn vì <code>khoiDong</code> đã khoá cứng <code>listen_addresses=127.0.0.1</code> và tắt Unix socket.</li>
  <li><strong><code>taoReplica(chinh, port)</code>:</strong> gọi <code>pg_basebackup -R -X stream</code>. Cờ <code>-R</code> tự ghi chuỗi kết nối <code>primary_conninfo</code> vào <code>postgresql.auto.conf</code> và tạo tệp rỗng <code>standby.signal</code> để biến cụm mới thành bản sao streaming; <code>-X stream</code> truyền luôn WAL phát sinh trong lúc sao chép để dữ liệu nhất quán.</li>
  <li><strong><code>pg.psql()</code>, <code>pg.chay()</code> và <code>pg.tat()</code>:</strong> luôn bật <code>ON_ERROR_STOP=1</code> để không bao giờ nuốt lỗi SQL âm thầm, chạy đúng phiên bản <code>pgbench</code>/<code>pg_dump</code> đi kèm cụm, và tắt nhanh bằng <code>SIGINT</code> rồi xoá sạch thư mục tạm trong <code>finally</code>.</li>
</ul>

<p><strong>Tệp 2: <code>cong-cu/redis-tam.mjs</code></strong> — bật một máy chủ Redis chạy hoàn toàn trong RAM trên <code>127.0.0.1</code> và tắt êm khi xong:</p>
<pre><code class="language-javascript">// cong-cu/redis-tam.mjs — bật một redis-server TẠM (chỉ 127.0.0.1, không lưu đĩa) cho demo, tắt khi xong.
//   import { batRedisTam } from '../../cong-cu/redis-tam.mjs';
//   const r = await batRedisTam(18610);            // cổng trong dải của khoá
//   const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };   // BullMQ Worker BẮT BUỘC maxRetriesPerRequest: null
//   … demo …
//   await r.tat();                                  // LUÔN tắt (đặt trong finally)
// Tham số thêm: batRedisTam(cong, ['--maxmemory', '2mb', '--maxmemory-policy', 'noeviction']) để demo bộ nhớ/chính sách đẩy khoá.
import { spawn } from 'node:child_process';
import net from 'node:net';
export async function batRedisTam(port, them = []) {
  const p = spawn('redis-server', ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes', ...them], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  const han = Date.now() + 5000;
  for (;;) {
    const ok = await new Promise((r) =&gt; { const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); }); c.on('error', (e) =&gt; r(e.code)); });
    if (ok === true) break;
    if (ok === '&#69;PERM') { p.kill(); throw new Error('Kết nối 127.0.0.1 bị SANDBOX chặn (&#69;PERM) — đây không phải lỗi của demo; phải chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}</code></pre>
<p>Để ý bốn cờ an toàn trong <code>redis-tam.mjs</code>: <code>--bind 127.0.0.1</code> khoá hoàn toàn truy cập từ mạng ngoài, <code>--save ""</code> và <code>--appendonly no</code> không để lại tệp <code>dump.rdb</code> làm bẩn thư mục dự án, còn <code>--protected-mode yes</code> chặn kết nối lạ nếu cấu hình sơ hở.</p>

<p><strong>Góc kẻ xấu — vì sao lối tắt của phòng lab trở thành thảm hoạ ngoài mạng thật:</strong> Nếu bạn sửa <code>listen_addresses=127.0.0.1</code> thành <code>0.0.0.0</code> mà vẫn giữ <code>-A trust</code>, hoặc chạy Redis với <code>--protected-mode no</code> khi đang dùng Wi-Fi trường FPTU hay trên VPS công khai thì sao? Các bot quét mạng dò cổng <code>5432</code> và <code>6379</code> liên tục. Với PostgreSQL mở <code>trust</code>, bất kỳ ai trên cùng mạng cũng vào thẳng quyền siêu quản trị <code>postgres</code> và chạy lệnh hệ điều hành qua <code>COPY … TO PROGRAM</code>; với Redis không mật khẩu mở <code>0.0.0.0</code>, kẻ xấu có thể ghi đè <code>authorized_keys</code> của SSH hoặc cài phần mềm đào tiền ảo trong vài phút. Nguyên tắc bất di bất dịch: <code>trust</code> và Redis không mật khẩu <strong>chỉ sống trên <code>127.0.0.1</code> ở máy lab</strong> — tuyệt đối không mang lên staging hay VPS.</p>

<h3>2. Tầng dữ liệu: PostgreSQL chính + bản sao streaming và đo bằng <code>pgbench</code></h3>
<p>Hãy hình dung nhân bản streaming (<strong>streaming replication</strong> — truyền luồng nhật ký thay đổi liên tục) như hai thư ký ngồi cạnh nhau: thư ký chính (<strong>primary</strong> — máy chủ CSDL chính) giữ sổ gốc, ghi mọi giao dịch mới và đọc to từng dòng nhật ký thay đổi (<strong>WAL — Write-Ahead Log</strong>); thư ký phụ (<strong>replica</strong> — bản sao) chép lại nguyên xi từng dòng để ai chỉ cần xem sổ thì hỏi thư ký phụ cho đỡ nghẽn bàn chính — và nếu thư ký chính bất ngờ ngất xỉu, thư ký phụ có thể lên thay.</p>
<p>Lưu và chạy <code>chay/vhl-0-1-cai-lab/01-pg-primary-replica.mjs</code> để bật PostgreSQL chính ở cổng <code>19821</code>, dựng bản sao streaming ở cổng <code>19822</code>, chứng minh bản sao từ chối ghi, đọc độ trễ theo byte WAL ở <code>pg_stat_replication</code> và đo thật cả hai máy bằng <code>pgbench</code> (công cụ đo tải CSDL tích hợp sẵn trong PostgreSQL):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-0-1-cai-lab/01-pg-primary-replica.mjs</span>
<span class="tok-comment">// Dựng PostgreSQL chính + bản sao streaming trên cùng một máy và đo bằng pgbench thật.</span>
import { batPgTam, taoReplica } from '../../cong-cu/pg-tam.mjs';

const TIMEOUT_MS = Number(process.env.LAB_TIMEOUT_MS || 60000);
const timerThoat = setTimeout(() =&gt; {
  console.error(&#96;Het gio cho (&#36;{TIMEOUT_MS} ms) — tang LAB_TIMEOUT_MS neu may cham&#96;);
  process.exit(1);
}, TIMEOUT_MS);
timerThoat.unref();

const primary = await batPgTam(19821);
let replica = null;

try {
  console.log('=== DEMO 1: POSTGRESQL CHINH + BAN SAO STREAMING + PGBENCH ===');
  console.log(&#96;Primary san sang tai 127.0.0.1:&#36;{primary.port} | version: &#36;{primary.psql('SHOW server_version;')}&#96;);

  <span class="tok-comment">// 1. Tạo lược đồ LabFlow mini trên primary</span>
  primary.psql(&#96;
    CREATE TABLE lab_rooms (
      code text PRIMARY KEY,
      name text NOT NULL,
      capacity int NOT NULL
    );
    CREATE TABLE lab_bookings (
      id serial PRIMARY KEY,
      student_code text NOT NULL,
      room_code text NOT NULL REFERENCES lab_rooms(code),
      slot_label text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    INSERT INTO lab_rooms (code, name, capacity) VALUES
      ('LAB-A201', 'IoT &amp; Embedded Lab', 30),
      ('LAB-B104', 'Backend Systems Lab', 40),
      ('LAB-C302', 'Network Security Lab', 25);
    INSERT INTO lab_bookings (student_code, room_code, slot_label) VALUES
      ('SE180001', 'LAB-A201', '2026-09-07 07:30'),
      ('SE180002', 'LAB-B104', '2026-09-07 09:30');
  &#96;);

  <span class="tok-comment">// 2. Dựng bản sao streaming bằng pg_basebackup -R -X stream</span>
  const tRep0 = Date.now();
  replica = await taoReplica(primary, 19822);
  console.log(&#96;Replica san sang tai 127.0.0.1:&#36;{replica.port} (mat &#36;{Date.now() - tRep0} ms)&#96;);
  console.log(
    &#96;pg_is_in_recovery() -&gt; primary=&#36;{primary.psql('SELECT pg_is_in_recovery();')} | replica=&#36;{replica.psql('SELECT pg_is_in_recovery();')}&#96;
  );

  <span class="tok-comment">// 3. Ghi thêm dòng trên primary, chờ đồng bộ rồi đọc ở replica</span>
  primary.psql(&#96;INSERT INTO lab_bookings (student_code, room_code, slot_label) VALUES ('SE180003', 'LAB-C302', '2026-09-07 13:00');&#96;);
  let dongReplica = '0';
  for (let i = 0; i &lt; 30; i++) {
    dongReplica = replica.psql('SELECT count(*) FROM lab_bookings;');
    if (dongReplica === '3') break;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  console.log(&#96;So dong lab_bookings -&gt; primary=&#36;{primary.psql('SELECT count(*) FROM lab_bookings;')} | replica=&#36;{dongReplica}&#96;);

  <span class="tok-comment">// 4. Thử ghi thẳng vào replica -&gt; phải bị từ chối (chỉ đọc)</span>
  try {
    replica.psql(&#96;INSERT INTO lab_bookings (student_code, room_code, slot_label) VALUES ('SE189999', 'LAB-A201', '2026-09-07 15:00');&#96;);
  } catch (e) {
    const dongLoi = String(e.message).split('&#92;n')[0];
    console.log(&#96;Thu INSERT vao replica -&gt; BI CHAN DUNG: &#36;{dongLoi}&#96;);
  }

  <span class="tok-comment">// 5. Đọc trạng thái nhân bản và độ trễ tính bằng byte WAL trên primary</span>
  const trangThaiRep = primary.psql(&#96;
    SELECT state || ' | sync=' || sync_state || ' | lag_bytes=' || COALESCE(pg_wal_lsn_diff(sent_lsn, replay_lsn)::text, '0')
    FROM pg_stat_replication LIMIT 1;
  &#96;);
  console.log(&#96;pg_stat_replication  -&gt; &#36;{trangThaiRep}&#96;);

  <span class="tok-comment">// 6. Khởi tạo bảng chuẩn pgbench (scale=1: 100.000 dòng) trên primary và chạy đo thật</span>
  primary.chay('pgbench', ['-i', '-q', '-s', '1', 'postgres']);
  for (let i = 0; i &lt; 60; i++) {
    try {
      if (replica.psql('SELECT count(*) FROM pgbench_accounts;') === '100000') break;
    } catch {}
    await new Promise((r) =&gt; setTimeout(r, 50));
  }

  const locDong = (txt) =&gt;
    txt
      .split('&#92;n')
      .filter((l) =&gt; /number of (clients|threads|transactions actually processed)|latency average|tps =/i.test(l))
      .map((l) =&gt; '  ' + l.trim())
      .join('&#92;n');

  console.log('&#92;n--- pgbench (doc + ghi hon hop, -c 8 -j 2 -T 2) tren PRIMARY ---');
  const kqGhi = primary.chay('pgbench', ['-c', '8', '-j', '2', '-T', '2', 'postgres']);
  console.log(locDong(kqGhi));

  console.log('&#92;n--- pgbench (chi doc -S, -c 8 -j 2 -T 2) tren PRIMARY ---');
  const kqDocPrimary = primary.chay('pgbench', ['-S', '-c', '8', '-j', '2', '-T', '2', 'postgres']);
  console.log(locDong(kqDocPrimary));

  console.log('&#92;n--- pgbench (chi doc -S, -c 8 -j 2 -T 2) tren REPLICA ---');
  const kqDocReplica = replica.chay('pgbench', ['-S', '-c', '8', '-j', '2', '-T', '2', 'postgres']);
  console.log(locDong(kqDocReplica));
} finally {
  if (replica) await replica.tat();
  await primary.tat();
}</code></pre>
<div class="out">=== DEMO 1: POSTGRESQL CHINH + BAN SAO STREAMING + PGBENCH ===
Primary san sang tai 127.0.0.1:19821 | version: 14.19 (Homebrew)
Replica san sang tai 127.0.0.1:19822 (mat 8101 ms)
pg_is_in_recovery() -&gt; primary=f | replica=t
So dong lab_bookings -&gt; primary=3 | replica=3
Thu INSERT vao replica -&gt; BI CHAN DUNG: psql lỗi: ERROR:  cannot execute INSERT in a read-only transaction
pg_stat_replication  -&gt; streaming | sync=async | lag_bytes=0

--- pgbench (doc + ghi hon hop, -c 8 -j 2 -T 2) tren PRIMARY ---
  number of clients: 8
  number of threads: 2
  number of transactions actually processed: 8408
  latency average = 1.902 ms
  tps = 4206.656504 (without initial connection time)

--- pgbench (chi doc -S, -c 8 -j 2 -T 2) tren PRIMARY ---
  number of clients: 8
  number of threads: 2
  number of transactions actually processed: 164356
  latency average = 0.097 ms
  tps = 82186.013136 (without initial connection time)

--- pgbench (chi doc -S, -c 8 -j 2 -T 2) tren REPLICA ---
  number of clients: 8
  number of threads: 2
  number of transactions actually processed: 166447
  latency average = 0.096 ms
  tps = 83223.125496 (without initial connection time)</div>
<p><em>(Đo trên máy soạn: macOS arm64, Node 26.8.1, PostgreSQL 14.19, một lần chạy — máy bạn sẽ có con số TPS và độ trễ khác.)</em></p>
<p>Hãy đọc kỹ ba phép đo song song này — đừng bao giờ so ghi hỗn hợp trên máy chính với chỉ-đọc trên bản sao rồi kết luận "bản sao nhanh gấp 20 lần":</p>
<ul>
  <li><strong>Khác khối lượng trên cùng máy chính:</strong> giao dịch TPC-B đọc + ghi hỗn hợp đạt <strong>4.206,66 TPS</strong> (giao dịch/giây, trung bình 1,902 ms), trong khi giao dịch chỉ-đọc (<code>pgbench -S</code>) trên <em>chính máy đó</em> đạt <strong>82.186,01 TPS</strong> (trung bình 0,097 ms) — chênh gần 20 lần đơn thuần vì lệnh đọc không ghi WAL và không tranh khoá dòng, không phải nhờ có bản sao.</li>
  <li><strong>Cùng khối lượng (<code>-S</code>) giữa máy chính và bản sao:</strong> máy chính đạt <strong>82.186,01 TPS</strong> (0,097 ms) và bản sao đạt <strong>83.223,13 TPS</strong> (0,096 ms) — sức đọc của một nút gần như tương đương nhau. Lợi ích thật sự của bản sao là <strong>san tải đọc theo chiều ngang</strong>: bạn thêm một máy chủ CSDL độc lập để gánh truy vấn danh sách/báo cáo, giữ nguyên CPU và I/O đĩa của máy chính cho lệnh ghi, và thêm mỗi bản sao là cộng thêm một nút đọc nữa.</li>
</ul>
<p><strong>Quyết định vận hành &amp; đánh đổi:</strong> để ý dòng <code>sync=async</code> trong <code>pg_stat_replication</code>: nhân bản bất đồng bộ có thể trễ vài mili-giây (hoặc vài giây lúc đỉnh ghi), nên sinh viên vừa đặt phòng xong bấm tải lại trang ngay có thể đọc trúng bản sao chưa kịp nhận dòng mới. Ta sẽ giải quyết định tuyến đọc-sau-ghi ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Bài 5.1</a> và tập thăng cấp bản sao có bấm giờ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Bài 5.2</a>.</p>
<div class="callout danger"><p><strong>Sự cố thật — vì sao bản sao KHÔNG phải là bản sao lưu (GitLab.com, 31/01/2017):</strong> Khi tải spam làm bản sao CSDL trễ nặng, một kỹ sư trong lúc xử lý bản sao đã xoá nhầm thư mục dữ liệu trên <strong>máy chính</strong> (tưởng là máy phụ). Tệ hơn, khi cần phục hồi, mọi cơ chế sao lưu đều không dùng được (<code>pg_dump</code> đã hỏng im lặng do lệch phiên bản PostgreSQL, còn email báo lỗi lại bị chặn). GitLab buộc phải phục hồi từ một bản chụp LVM làm cho staging sáu giờ trước đó, mất khoảng <strong>6 giờ dữ liệu thật</strong>. <strong>Cách phòng:</strong> coi nhân bản chỉ là dự phòng phần cứng và san tải đọc — tuyệt đối không phải backup; luôn chạy lưu trữ WAL liên tục + phục hồi về một thời điểm (PITR, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">Bài 6.2</a>), diễn tập phục hồi định kỳ có báo động khi lỗi (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Bài 6.4</a>) và phân biệt rõ dấu nhắc dòng lệnh giữa máy chính với bản sao (mổ xẻ chi tiết ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-4-gitlab-2017">Bài 12.4</a>).</p></div>

<h3>3. Tầng giảm xóc: Redis làm bộ đệm đọc và hàng đợi giữ chỗ nguyên tử</h3>
<p>Kể cả bản sao rất nhanh vẫn sẽ nghẽn nếu lúc 0 giờ mở đăng ký học kỳ có 10.000 sinh viên cùng bấm F5 xem danh sách phòng. Trong LabFlow mini, Redis gánh đúng hai vai: <strong>bộ đệm đọc (cache — giống bảng thông báo điện tử đặt ngoài cổng sân vận động)</strong> trả lời câu "còn phòng nào trống?" ngay lập tức mà không làm phiền CSDL, và <strong>hàng đợi giữ chỗ nguyên tử (queue + atomic reservation — giống máy bấm số thứ tự ở ngân hàng)</strong> cấp đúng 5 phiếu cho 5 chỗ cuối cùng để không bao giờ xảy ra chuyện hai người cùng nhận ghế số 5.</p>
<p>Chạy <code>chay/vhl-0-1-cai-lab/02-redis-cache-queue.mjs</code> để đo cả hai vai trên PostgreSQL thật (<code>19824</code>) và Redis thật (<code>19823</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-0-1-cai-lab/02-redis-cache-queue.mjs</span>
<span class="tok-comment">// Redis làm hai việc trong LabFlow mini: bộ đệm đọc (cache-aside) + hàng đợi giữ chỗ nguyên tử (Lua + LPUSH/RPOP).</span>
import Redis from 'ioredis';
import { batPgTam } from '../../cong-cu/pg-tam.mjs';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const TIMEOUT_MS = Number(process.env.LAB_TIMEOUT_MS || 60000);
const timerThoat = setTimeout(() =&gt; {
  console.error(&#96;Het gio cho (&#36;{TIMEOUT_MS} ms) — tang LAB_TIMEOUT_MS neu may cham&#96;);
  process.exit(1);
}, TIMEOUT_MS);
timerThoat.unref();

const pg = await batPgTam(19824);
const redisSrv = await batRedisTam(19823);
const redis = new Redis({ host: '127.0.0.1', port: redisSrv.port });

try {
  console.log('=== DEMO 2: REDIS LAM BO DEM DOC + HANG DOI GIU CHO LABFLOW ===');
  pg.psql(&#96;
    CREATE TABLE lab_rooms (code text PRIMARY KEY, name text NOT NULL, seats int NOT NULL);
    CREATE TABLE lab_bookings (
      id serial PRIMARY KEY,
      student_code text NOT NULL,
      room_code text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    INSERT INTO lab_rooms VALUES
      ('LAB-A201', 'IoT &amp; Embedded Lab', 5),
      ('LAB-B104', 'Backend Systems Lab', 40);
  &#96;);

  <span class="tok-comment">// --- Phần A: Bộ đệm đọc (cache-aside) ---</span>
  const CACHE_KEY = 'labflow:rooms:list';
  let soLanHoiPg = 0, cacheHit = 0, cacheMiss = 0;

  async function layDanhSachPhong() {
    const cached = await redis.get(CACHE_KEY);
    if (cached) {
      cacheHit++;
      return JSON.parse(cached);
    }
    cacheMiss++;
    soLanHoiPg++;
    const raw = pg.psql("SELECT json_agg(row_to_json(t)) FROM (SELECT code, name, seats FROM lab_rooms ORDER BY code) t;");
    await redis.set(CACHE_KEY, raw, 'EX', 30);
    return JSON.parse(raw);
  }

  const tMiss0 = performance.now();
  await layDanhSachPhong();
  const msMiss = (performance.now() - tMiss0).toFixed(2);

  const tHit0 = performance.now();
  for (let i = 0; i &lt; 50; i++) await layDanhSachPhong();
  const ms50Hit = (performance.now() - tHit0).toFixed(2);

  console.log(&#96;[A - Bo dem doc] 1 lan MISS (doc PG + luu Redis) = &#36;{msMiss} ms&#96;);
  console.log(&#96;[A - Bo dem doc] 50 lan HIT (doc tu Redis)       = &#36;{ms50Hit} ms (TB &#36;{(Number(ms50Hit) / 50).toFixed(2)} ms/lan)&#96;);
  console.log(&#96;[A - Bo dem doc] Tong 51 luot doc -&gt; HIT=&#36;{cacheHit} | MISS=&#36;{cacheMiss} | so truy van cham PG=&#36;{soLanHoiPg}&#96;);

  <span class="tok-comment">// --- Phần B: Giữ chỗ nguyên tử (Lua) + Hàng đợi Redis (LPUSH / RPOP) ---</span>
  const SEAT_KEY = 'labflow:seats:LAB-A201';
  const QUEUE_KEY = 'labflow:queue:bookings';
  await redis.set(SEAT_KEY, '5'); <span class="tok-comment">// Phòng LAB-A201 chỉ còn đúng 5 chỗ</span>

  <span class="tok-comment">// Lua chạy nguyên tử trên 1 luồng Redis: còn chỗ mới trừ và đẩy vào hàng đợi</span>
  const luaGiuCho = &#96;
    local con = tonumber(redis.call('GET', KEYS[1]) or '0')
    if con &lt;= 0 then return 0 end
    redis.call('DECR', KEYS[1])
    redis.call('LPUSH', KEYS[2], ARGV[1])
    return 1
  &#96;;

  <span class="tok-comment">// 15 sinh viên cùng bấm đặt LAB-A201 trong cùng 1 tích tắc</span>
  const ketQua = await Promise.all(
    Array.from({ length: 15 }, (_, idx) =&gt; {
      const sv = &#96;SE1801&#36;{String(idx + 1).padStart(2, '0')}&#96;;
      const job = JSON.stringify({ studentCode: sv, roomCode: 'LAB-A201' });
      return redis.eval(luaGiuCho, 2, SEAT_KEY, QUEUE_KEY, job);
    })
  );

  const duocNhan = ketQua.filter((x) =&gt; x === 1).length;
  const hetCho = ketQua.filter((x) =&gt; x === 0).length;
  const tonKhoCuoi = await redis.get(SEAT_KEY);
  const doDaiHangDoi = await redis.llen(QUEUE_KEY);

  console.log(&#96;&#92;n[B - Hang doi giu cho] 15 sinh vien tranh 5 cho -&gt; nhan=&#36;{duocNhan} | tu choi het cho=&#36;{hetCho} | cho con lai=&#36;{tonKhoCuoi} | hang doi=&#36;{doDaiHangDoi}&#96;);

  <span class="tok-comment">// Worker nền rút từng job khỏi hàng đợi và ghi xuống PostgreSQL</span>
  let daGhiPg = 0;
  for (;;) {
    const rawJob = await redis.rpop(QUEUE_KEY);
    if (!rawJob) break;
    const job = JSON.parse(rawJob);
    pg.psql(&#96;INSERT INTO lab_bookings (student_code, room_code) VALUES ('&#36;{job.studentCode}', '&#36;{job.roomCode}');&#96;);
    daGhiPg++;
  }

  const dongPg = pg.psql("SELECT count(*) FROM lab_bookings WHERE room_code = 'LAB-A201';");
  console.log(&#96;[B - Worker nen]       Da rut &#36;{daGhiPg} job -&gt; ghi vao PostgreSQL thanh cong: &#36;{dongPg}/5 dong (0 dat qua cho)&#96;);
} finally {
  redis.disconnect();
  await redisSrv.tat();
  await pg.tat();
}</code></pre>
<div class="out">=== DEMO 2: REDIS LAM BO DEM DOC + HANG DOI GIU CHO LABFLOW ===
[A - Bo dem doc] 1 lan MISS (doc PG + luu Redis) = 26.90 ms
[A - Bo dem doc] 50 lan HIT (doc tu Redis)       = 5.47 ms (TB 0.11 ms/lan)
[A - Bo dem doc] Tong 51 luot doc -&gt; HIT=50 | MISS=1 | so truy van cham PG=1

[B - Hang doi giu cho] 15 sinh vien tranh 5 cho -&gt; nhan=5 | tu choi het cho=10 | cho con lai=0 | hang doi=5
[B - Worker nen]       Da rut 5 job -&gt; ghi vao PostgreSQL thanh cong: 5/5 dong (0 dat qua cho)</div>
<p><em>(Đo trên máy soạn: macOS arm64, Node 26.8.1, PostgreSQL 14.19, Redis 8.2.2, một lần chạy — máy bạn sẽ khác đôi chút. Lưu ý trung thực: ở Phần A, <code>pg.psql()</code> sinh một tiến trình <code>psql</code> mới mỗi lần gọi nên 26,90 ms gồm cả thời gian khởi động tiến trình và bắt tay TCP; ở app Node dùng connection pool thật, truy vấn PostgreSQL ấm mất vài mili-giây, nhưng vẫn nặng hơn hẳn mức 0,11 ms đọc RAM từ Redis.)</em></p>
<p>Nhìn Phần B: 15 yêu cầu lao vào cùng lúc, nhưng nhờ đoạn Lua chạy nguyên tử (atomic — không bị chen ngang giữa chừng) trên một luồng của Redis, <strong>đúng 5 sinh viên</strong> được nhận, <strong>10 người</strong> nhận câu trả lời hết chỗ tức thì, và worker nền ghi đều đặn <strong>5/5 dòng</strong> vào PostgreSQL mà <strong>0 đặt quá chỗ</strong>. <strong>Đánh đổi vận hành:</strong> danh sách Redis trong RAM (<code>LPUSH</code>/<code>RPOP</code>) siêu nhanh và gọn cho lab, <em>nhưng</em> nếu worker chết ngay sau <code>RPOP</code> mà chưa kịp ghi xuống PostgreSQL thì job đó mất! Ở production, bạn dùng hàng đợi bền vững có xác nhận xử lý xong (ack) và hàng đợi thư chết (dead-letter queue) bằng Redis Streams / BullMQ (đi sâu ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">Bài 3.3</a> và khoá <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>), kèm ràng buộc duy nhất/kiểm tra ngay trên PostgreSQL làm lớp chắn cuối.</p>

<h3>4. Tầng ứng dụng: API Node nhiều tiến trình (<code>node:cluster</code>) và đo bằng ApacheBench (<code>ab</code>)</h3>
<p>Một tiến trình Node.js chỉ chạy JavaScript trên <strong>đúng 1 nhân CPU</strong>. Trên máy chủ 4 nhân hay 8 nhân, chạy một tiến trình duy nhất khiến các nhân còn lại ngồi chơi trong khi một tác vụ nặng làm cả hàng người dùng đứng chờ. Mô-đun có sẵn <code>node:cluster</code> khắc phục điều này bằng cách sinh ra nhiều tiến trình worker dùng chung một cổng TCP (<code>19820</code>), còn tiến trình chính chia đều kết nối tới theo vòng tròn (round-robin).</p>
<p>Giờ ta ghép <strong>đủ cả 4 tầng LabFlow mini</strong> trong <code>chay/vhl-0-1-cai-lab/03-labflow-cluster-va-ab.mjs</code> — API <code>node:cluster</code> (<code>19820</code>) + PostgreSQL chính (<code>19825</code>) + PostgreSQL bản sao (<code>19826</code>) + Redis (<code>19827</code>) — kiểm tra từng tuyến (<code>/healthz</code>, <code>/readyz</code>, <code>GET /rooms</code>, <code>POST /bookings</code>) rồi bắn tải thật bằng <strong>ApacheBench (<code>ab</code>)</strong> để so 1 worker với 4 workers. <em>(<code>ab</code> có sẵn trên macOS; trên Ubuntu/Debian/WSL2 cài bằng <code>sudo apt install apache2-utils</code>. Script gọi <code>ab</code> qua <code>PATH</code> hoặc đọc biến môi trường <code>AB_BIN=/duong/dan/ab</code>.)</em></p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-0-1-cai-lab/03-labflow-cluster-va-ab.mjs</span>
<span class="tok-comment">// Dựng đủ 4 tầng LabFlow mini (API Node nhiều tiến trình node:cluster + PG chính + PG bản sao + Redis) và đo thật bằng ApacheBench (ab).</span>
import cluster from 'node:cluster';
import http from 'node:http';
import crypto from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import Redis from 'ioredis';
import { batPgTam, taoReplica } from '../../cong-cu/pg-tam.mjs';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const execFileAsync = promisify(execFile);
const API_PORT = 19820;

if (!cluster.isPrimary) {
  <span class="tok-comment">// === WORKER PROCESS: phục vụ HTTP trên cùng cổng API_PORT ===</span>
  const PG_BIN = process.env.LAB_PG_BIN;
  const PG_PRI_PORT = process.env.LAB_PG_PRI_PORT;
  const PG_REP_PORT = process.env.LAB_PG_REP_PORT;
  const REDIS_PORT = Number(process.env.LAB_REDIS_PORT);

  const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
  <span class="tok-comment">// CHỈ DÙNG CHO LAB: execFileSync('psql') chặn event loop; app thật dùng pool bất đồng bộ (pg / postgres).</span>
  const chaySql = (port, sql) =&gt;
    execFileSync(
      &#96;&#36;{PG_BIN}/psql&#96;,
      ['-h', '127.0.0.1', '-p', String(port), '-U', 'postgres', '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-d', 'postgres', '-c', sql],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    ).trim();

  const server = http.createServer(async (req, res) =&gt; {
    try {
      const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{API_PORT}&#96;);

      if (url.pathname === '/healthz') {
        res.writeHead(200, { 'Content-Type': 'application/json', 'X-Worker-Pid': String(process.pid), Connection: 'close' });
        res.end(JSON.stringify({ ok: true, pid: process.pid }));
        return;
      }

      if (url.pathname === '/readyz') {
        const pgOk = chaySql(PG_REP_PORT, 'SELECT 1;') === '1';
        const redisOk = (await redis.ping()) === 'PONG';
        res.writeHead(pgOk &amp;&amp; redisOk ? 200 : 503, { 'Content-Type': 'application/json', 'X-Worker-Pid': String(process.pid), Connection: 'close' });
        res.end(JSON.stringify({ ready: pgOk &amp;&amp; redisOk, pgReplica: pgOk, redis: redisOk, pid: process.pid }));
        return;
      }

      if (url.pathname === '/rooms' &amp;&amp; req.method === 'GET') {
        const cached = await redis.get('labflow:rooms');
        if (cached) {
          res.writeHead(200, { 'Content-Type': 'application/json', 'X-Cache': 'HIT', 'X-Worker-Pid': String(process.pid), Connection: 'close' });
          res.end(cached);
          return;
        }
        <span class="tok-comment">// Trượt cache -&gt; đọc từ bản sao (replica) để giảm tải cho primary</span>
        const body = chaySql(PG_REP_PORT, 'SELECT json_agg(row_to_json(r)) FROM (SELECT code, name, seats FROM lab_rooms ORDER BY code) r;');
        await redis.set('labflow:rooms', body, 'EX', 30);
        res.writeHead(200, { 'Content-Type': 'application/json', 'X-Cache': 'MISS', 'X-Worker-Pid': String(process.pid), Connection: 'close' });
        res.end(body);
        return;
      }

      if (url.pathname === '/bookings' &amp;&amp; req.method === 'POST') {
        <span class="tok-comment">// Ghi luôn đi vào primary, xoá cache cũ và đẩy thông báo vào hàng đợi Redis</span>
        const student = url.searchParams.get('student') || 'SE180009';
        const room = url.searchParams.get('room') || 'LAB-A201';
        const safeStudent = student.replace(/[^A-Za-z0-9_-]/g, '');
        const safeRoom = room.replace(/[^A-Za-z0-9_-]/g, '');
        const newId = chaySql(
          PG_PRI_PORT,
          &#96;INSERT INTO lab_bookings (student_code, room_code) VALUES ('&#36;{safeStudent}', '&#36;{safeRoom}') RETURNING id;&#96;
        );
        await redis.del('labflow:rooms');
        await redis.lpush('labflow:queue:notify', JSON.stringify({ id: Number(newId), student: safeStudent, room: safeRoom }));
        res.writeHead(201, { 'Content-Type': 'application/json', 'X-Worker-Pid': String(process.pid), Connection: 'close' });
        res.end(JSON.stringify({ id: Number(newId), student: safeStudent, room: safeRoom }));
        return;
      }

      if (url.pathname === '/cpu-work') {
        <span class="tok-comment">// Mô phỏng công việc tốn CPU nhẹ (~3 ms: ký/băm token) để so 1 worker vs 4 workers</span>
        let h = 'labflow';
        for (let i = 0; i &lt; 6000; i++) h = crypto.createHash('sha256').update(h).digest('hex');
        res.writeHead(200, { 'Content-Type': 'application/json', 'X-Worker-Pid': String(process.pid), Connection: 'close' });
        res.end(JSON.stringify({ hash: h.slice(0, 12), pid: process.pid }));
        return;
      }

      res.writeHead(404);
      res.end('not found');
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end(String(err.message));
    }
  });

  server.listen(API_PORT, '127.0.0.1', () =&gt; {
    process.send?.({ type: 'ready', pid: process.pid });
  });

  process.on('SIGTERM', () =&gt; {
    server.close(() =&gt; {
      redis.disconnect();
      process.exit(0);
    });
    server.closeIdleConnections?.();
  });
} else {
  <span class="tok-comment">// === PRIMARY PROCESS: bật PG chính + PG bản sao + Redis, sinh worker, chạy smoke test + ab ===</span>
  const TIMEOUT_MS = Number(process.env.LAB_TIMEOUT_MS || 60000);
  const timerThoat = setTimeout(() =&gt; {
    console.error(&#96;Het gio cho (&#36;{TIMEOUT_MS} ms) — tang LAB_TIMEOUT_MS neu may cham&#96;);
    process.exit(1);
  }, TIMEOUT_MS);
  timerThoat.unref();

  const primary = await batPgTam(19825);
  let replica = null;
  let redisSrv = null;
  const workers = [];

  async function sinhWorkers(soLuong, env) {
    const choSan = [];
    for (let i = 0; i &lt; soLuong; i++) {
      const w = cluster.fork(env);
      workers.push(w);
      choSan.push(new Promise((resolve) =&gt; w.once('message', (m) =&gt; m.type === 'ready' &amp;&amp; resolve(w))));
    }
    await Promise.all(choSan);
  }

  async function tatWorkers() {
    const doi = workers.splice(0).map(
      (w) =&gt;
        new Promise((resolve) =&gt; {
          if (w.isDead()) return resolve();
          w.once('exit', resolve);
          w.kill('SIGTERM');
        })
    );
    await Promise.all(doi);
  }

  <span class="tok-comment">// Phải dùng execFile bất đồng bộ: nếu chặn event loop của tiến trình cluster primary, nó không chuyển kết nối cho worker được!</span>
  <span class="tok-comment">// Gọi 'ab' qua PATH (macOS có sẵn, Ubuntu cài apache2-utils) hoặc đặt biến môi trường AB_BIN.</span>
  const AB_BIN = process.env.AB_BIN || 'ab';
  async function chayAb(args) {
    const { stdout } = await execFileAsync(AB_BIN, args, { encoding: 'utf8' });
    return stdout
      .split('&#92;n')
      .filter((l) =&gt; /(Concurrency Level|Complete requests|Failed requests|Non-2xx|Requests per second|Time per request:|50%|95%|99%)/i.test(l))
      .map((l) =&gt; '  ' + l.trim())
      .join('&#92;n');
  }

  try {
    console.log('=== DEMO 3: LABFLOW MINI DAY DU 4 TANG (CLUSTER + PG PRIMARY/REPLICA + REDIS) + AB ===');
    primary.psql(&#96;
      CREATE TABLE lab_rooms (code text PRIMARY KEY, name text NOT NULL, seats int NOT NULL);
      CREATE TABLE lab_bookings (id serial PRIMARY KEY, student_code text NOT NULL, room_code text NOT NULL);
      INSERT INTO lab_rooms VALUES ('LAB-A201', 'IoT Lab', 30), ('LAB-B104', 'Backend Lab', 40);
    &#96;);
    replica = await taoReplica(primary, 19826);
    redisSrv = await batRedisTam(19827);

    const env = {
      ...process.env,
      LAB_PG_BIN: primary.bin('').replace(/&#92;/&#36;/, ''),
      LAB_PG_PRI_PORT: String(primary.port),
      LAB_PG_REP_PORT: String(replica.port),
      LAB_REDIS_PORT: String(redisSrv.port),
    };

    await sinhWorkers(1, env);
    console.log('&#92;n--- So sanh /cpu-work bang ApacheBench (ab -n 200 -c 16): 1 WORKER ---');
    console.log(await chayAb(['-n', '200', '-c', '16', &#96;http://127.0.0.1:&#36;{API_PORT}/cpu-work&#96;]));
    await tatWorkers();

    await sinhWorkers(4, env);
    const pids = new Set();
    for (let i = 0; i &lt; 20; i++) {
      const r = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/healthz&#96;);
      pids.add(r.headers.get('x-worker-pid'));
    }
    console.log(&#96;&#92;n[Cluster 4 workers] 20 luot /healthz duoc chia cho &#36;{pids.size} tien trinh khac nhau (PIDs: &#36;{[...pids].join(', ')})&#96;);

    const rReady = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/readyz&#96;);
    console.log(&#96;[Readiness] /readyz -&gt; HTTP &#36;{rReady.status} | &#36;{await rReady.text()}&#96;);

    const r1 = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/rooms&#96;);
    const r2 = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/rooms&#96;);
    console.log(&#96;[Doc /rooms] Lan 1 X-Cache=&#36;{r1.headers.get('x-cache')} | Lan 2 X-Cache=&#36;{r2.headers.get('x-cache')}&#96;);

    const rPost = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/bookings?student=SE180888&amp;room=LAB-A201&#96;, { method: 'POST' });
    const postData = await rPost.json();
    <span class="tok-comment">// Chờ bản sao nhận dòng mới (nếu bỏ vòng chờ này, GET /rooms MISS có thể đọc bản sao trễ rồi nạp dữ liệu cũ vào cache 30 s!)</span>
    let countRep = '0';
    for (let i = 0; i &lt; 30; i++) {
      countRep = replica.psql('SELECT count(*) FROM lab_bookings;');
      if (countRep === '1') break;
      await new Promise((r) =&gt; setTimeout(r, 30));
    }
    const r3 = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/rooms&#96;);
    console.log(&#96;[Ghi POST /bookings] HTTP &#36;{rPost.status} id=&#36;{postData.id} -&gt; replica thay &#36;{countRep} dong | /rooms sau ghi: X-Cache=&#36;{r3.headers.get('x-cache')}&#96;);

    console.log('&#92;n--- So sanh /cpu-work bang ApacheBench (ab -n 200 -c 16): 4 WORKERS ---');
    console.log(await chayAb(['-n', '200', '-c', '16', &#96;http://127.0.0.1:&#36;{API_PORT}/cpu-work&#96;]));

    console.log('&#92;n--- Do duong doc /rooms (co Redis cache) bang ApacheBench (ab -n 1000 -c 25): 4 WORKERS ---');
    console.log(await chayAb(['-n', '1000', '-c', '25', &#96;http://127.0.0.1:&#36;{API_PORT}/rooms&#96;]));
  } finally {
    await tatWorkers();
    if (redisSrv) await redisSrv.tat();
    if (replica) await replica.tat();
    await primary.tat();
  }
}</code></pre>
<div class="out">=== DEMO 3: LABFLOW MINI DAY DU 4 TANG (CLUSTER + PG PRIMARY/REPLICA + REDIS) + AB ===

--- So sanh /cpu-work bang ApacheBench (ab -n 200 -c 16): 1 WORKER ---
  Concurrency Level:      16
  Complete requests:      200
  Failed requests:        0
  Requests per second:    331.32 [#/sec] (mean)
  Time per request:       48.292 [ms] (mean)
  Time per request:       3.018 [ms] (mean, across all concurrent requests)
  50%     46
  95%     54
  99%     59

[Cluster 4 workers] 20 luot /healthz duoc chia cho 4 tien trinh khac nhau (PIDs: 65727, 65728, 65729, 65730)
[Readiness] /readyz -&gt; HTTP 200 | {"ready":true,"pgReplica":true,"redis":true,"pid":65727}
[Doc /rooms] Lan 1 X-Cache=MISS | Lan 2 X-Cache=HIT
[Ghi POST /bookings] HTTP 201 id=1 -&gt; replica thay 1 dong | /rooms sau ghi: X-Cache=MISS

--- So sanh /cpu-work bang ApacheBench (ab -n 200 -c 16): 4 WORKERS ---
  Concurrency Level:      16
  Complete requests:      200
  Failed requests:        0
  Requests per second:    1193.82 [#/sec] (mean)
  Time per request:       13.402 [ms] (mean)
  Time per request:       0.838 [ms] (mean, across all concurrent requests)
  50%     12
  95%     21
  99%     25

--- Do duong doc /rooms (co Redis cache) bang ApacheBench (ab -n 1000 -c 25): 4 WORKERS ---
  Concurrency Level:      25
  Complete requests:      1000
  Failed requests:        0
  Requests per second:    15937.27 [#/sec] (mean)
  Time per request:       1.569 [ms] (mean)
  Time per request:       0.063 [ms] (mean, across all concurrent requests)
  50%      1
  95%      3
  99%      3</div>
<p><em>(Đo trên máy soạn: macOS arm64, Node 26.8.1, PostgreSQL 14.19, Redis 8.2.2, ApacheBench 2.3, một lần chạy — máy bạn sẽ có con số khác.)</em></p>
<p>Đọc từng con số như một kỹ sư vận hành (trước hết, hiểu nhanh dòng phân vị cuối bảng <code>ab</code>: <strong>p95</strong> là mức độ trễ mà 95% request nhanh hơn, còn <strong>p99</strong> là ngưỡng của <strong>1% request chậm nhất</strong> — những chỉ số đuôi phơi bày trải nghiệm tệ nhất của người dùng thay vì bị trung bình cộng che mờ):</p>
<ul>
  <li><strong>1 worker so với 4 workers trên <code>/cpu-work</code>:</strong> thông lượng nhảy từ <strong>331,32 req/s</strong> lên <strong>1.193,82 req/s</strong> (tăng <strong>3,60 lần</strong>), còn độ trễ p99 tụt từ <strong>59 ms</strong> xuống <strong>25 ms</strong>. Con số là 3,60× chứ không tròn 4,0× vì chi phí chuyển kết nối giữa tiến trình chính và worker, chuyển ngữ cảnh hệ điều hành và chính <code>ab</code> chạy chung máy.</li>
  <li><strong>Đường đọc có Redis cache (<code>/rooms</code> — CHỈ đúng cho đường cache HIT):</strong> 4 workers đạt <strong>15.937,27 req/s</strong> với <strong>p99 = 3 ms</strong> và <strong>0 request lỗi</strong>. <strong>Lưu ý quan trọng:</strong> con số 15.937 req/s này <em>chỉ đo đường cache <code>HIT</code> trên Redis</em> (không chạm PostgreSQL). Đường trượt cache (<code>MISS</code>) và đường ghi <code>POST /bookings</code> chậm hơn rất nhiều — và trong script lab gọn không cần cài thêm thư viện này, hàm <code>chaySql</code> gọi <code>execFileSync('psql')</code> (sinh tiến trình con và chặn event loop). <strong>Chỉ dùng lối tắt này để học lab; trong ứng dụng thật tuyệt đối KHÔNG dùng <code>execFileSync('psql')</code></strong> mà luôn dùng connection pool bất đồng bộ như <code>pg</code> hoặc <code>postgres</code>.</li>
  <li><strong>Quyết định vận hành &amp; đánh đổi (mở bao nhiêu worker?):</strong> đừng mở bừa 32 worker trên máy nhỏ. Hãy bắt đầu bằng <code>min(số nhân CPU, floor(RAM trống / RAM mỗi worker))</code> — ví dụ container 4 nhân / 4 GB RAM, mỗi worker Node tốn ~250 MB lúc có tải thì 4 worker là hợp lý. Mỗi worker thêm vào nhân cả lượng RAM lẫn số kết nối trong pool PostgreSQL (<code>số worker × cỡ pool</code> rất dễ chạm trần <code>max_connections</code>, ta xử lý bằng <strong>PgBouncer</strong> — bộ gom kết nối trung gian đặt trước PostgreSQL, sẽ học kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">Bài 5.3</a>). <em>(Ghi chú cho bạn học thêm Spring Boot / Java: một tiến trình JVM đã chạy đa luồng với thread pool của Tomcat trên nhiều nhân CPU, nên thay vì <code>node:cluster</code>, bạn chạy nhiều container sau bộ cân bằng tải và tính kỹ cỡ pool HikariCP.)</em></li>
</ul>
<div class="callout warn"><p><strong>Cẩn thận bẫy cache cũ do bản sao trễ giữa <code>POST /bookings</code> và <code>GET /rooms</code>:</strong> Nhìn kỹ Demo 3: <code>POST /bookings</code> ghi vào máy chính rồi chạy <code>redis.del('labflow:rooms')</code>, nhưng lần <code>GET /rooms</code> trượt cache (<code>MISS</code>) kế tiếp lại đọc từ <strong>bản sao</strong> rồi nạp ngược vào Redis với TTL 30 giây. Demo 3 che mất khuyết điểm này chỉ vì vòng <code>for</code> ở đoạn kiểm tra đã chờ bản sao đuổi kịp xong 1 dòng mới gọi <code>/rooms</code>! Khi có lưu lượng thật, nếu một lượt <code>MISS</code> rơi vào bản sao đang trễ dù chỉ 50 ms, nó sẽ đọc <em>dữ liệu cũ</em> rồi khoá dữ liệu cũ đó trong Redis tới tận 30 giây. <strong>Cách xử lý trên production:</strong> (1) cho lượt đọc nạp lại cache ngay sau khi ghi/xoá đi thẳng vào <strong>máy chính</strong>, hoặc (2) đối chiếu <code>pg_last_wal_replay_lsn()</code> của bản sao với LSN vừa commit trên máy chính và bỏ qua bước ghi cache (hoặc chuyển sang đọc máy chính) khi bản sao còn trễ (học sâu ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Bài 5.1</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — mừng rỡ vì số req/s cao của <code>ab</code> mà quên nhìn dòng <code>Non-2xx responses</code>, hoặc gõ <code>localhost</code> thay vì <code>127.0.0.1</code>.</strong> Hai cái bẫy làm hỏng gần như mọi buổi test tải đầu tiên. Thứ nhất, <code>ab</code> vẫn đếm HTTP <code>429</code> hay <code>500</code> vào <code>Complete requests</code> (chỉ in thêm dòng <code>Non-2xx responses</code>) — một API chết toàn trả 500 tức thì vẫn có thể báo 20.000 req/s! Luôn kiểm <code>Failed requests: 0</code> VÀ không có dòng <code>Non-2xx responses</code>. Thứ hai, trên macOS, gõ <code>http://localhost:19820/</code> khiến <code>ab</code> thử IPv6 (<code>::1</code>) trước trong khi server chỉ nghe IPv4 (<code>127.0.0.1</code>), làm treo hoặc lỗi kết nối. Luôn dùng <code>http://127.0.0.1:&lt;cổng&gt;/</code>.</p></div>

<h3>5. Mô hình tải đóng vs mở: tự viết máy tạo tải Node và kịch bản <code>k6</code></h3>
<p><code>ab</code> và <code>pgbench</code> gọn một dòng lệnh, nhưng chúng mang một điểm mù nổi tiếng tên là <strong>Coordinated Omission (bỏ sót đồng bộ)</strong> vì chạy theo <strong>mô hình đóng (closed load model)</strong>. Hãy tưởng tượng hai kiểu quán cà phê đông khách:</p>
<ul>
  <li><strong>Mô hình đóng (<code>ab -c 4</code>):</strong> có đúng 4 khách ngồi trong quán; xong ly này mới gọi tiếp ly sau. Nếu máy pha cà phê kẹt mất 250 ms, 4 khách đó lặng lẽ chờ và <em>không có khách mới nào bước vào xếp hàng</em>.</li>
  <li><strong>Mô hình mở (người dùng thật / <code>k6</code> <code>constant-arrival-rate</code>):</strong> cứ 8 ms lại có một khách mới đẩy cửa bước vào bất kể máy pha có đang kẹt hay không. Trong đúng 250 ms máy pha đứng hình, hàng chục khách mới ùn ứ sau quầy và phải chờ rất lâu!</li>
</ul>
<p>Chạy <code>chay/vhl-0-1-cai-lab/04-may-tao-tai-mo-vs-dong.mjs</code> vào một server bị khựng đúng 250 ms một lần (giống một cú dừng dọn rác GC hay checkpoint đĩa) để nhìn tận mắt độ lệch:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-0-1-cai-lab/04-may-tao-tai-mo-vs-dong.mjs</span>
<span class="tok-comment">// So sánh máy tạo tải MÔ HÌNH ĐÓNG (như ab/pgbench) với MÔ HÌNH MỞ (như người dùng thật / k6 constant-arrival-rate).</span>
<span class="tok-comment">// Chứng minh hiện tượng Coordinated Omission khi server khựng 250 ms giữa chừng.</span>
import http from 'node:http';

const PORT = 19828;
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TIMEOUT_MS = Number(process.env.LAB_TIMEOUT_MS || 60000);
const timerThoat = setTimeout(() =&gt; {
  console.error(&#96;Het gio cho (&#36;{TIMEOUT_MS} ms) — tang LAB_TIMEOUT_MS neu may cham&#96;);
  process.exit(1);
}, TIMEOUT_MS);
timerThoat.unref();

function phanVi(mang, p) {
  const s = [...mang].sort((a, b) =&gt; a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
}

<span class="tok-comment">// Server giả lập 1 cú khựng 250 ms (kiểu GC pause hoặc checkpoint đĩa) ở request số 25 trong mỗi lượt đo</span>
let demReq = 0;
let dangKhungDen = 0;
const server = http.createServer(async (req, res) =&gt; {
  demReq++;
  const now = Date.now();
  if (demReq === 25) {
    dangKhungDen = now + 250; <span class="tok-comment">// Đóng băng phản hồi trong 250 ms</span>
  }
  const choThem = Math.max(0, dangKhungDen - Date.now());
  await sleep(choThem + 4); <span class="tok-comment">// Bình thường chỉ mất ~4 ms</span>
  res.writeHead(200, { 'Content-Type': 'text/plain', Connection: 'close' });
  res.end('ok');
});

await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));

try {
  console.log('=== DEMO 4: MAY TAO TAI MO HINH DONG VS MO HINH MO (COORDINATED OMISSION) ===');

  <span class="tok-comment">// 1. MÔ HÌNH ĐÓNG (Closed Model): 4 client ảo, xong mới gửi tiếp, tổng 80 request</span>
  demReq = 0;
  dangKhungDen = 0;
  const treDong = [];
  const tDong0 = Date.now();
  await Promise.all(
    Array.from({ length: 4 }, async () =&gt; {
      for (let i = 0; i &lt; 20; i++) {
        const t0 = performance.now();
        const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT}/rooms&#96;);
        await r.text();
        treDong.push(performance.now() - t0);
      }
    })
  );
  const tongMsDong = Date.now() - tDong0;

  <span class="tok-comment">// 2. MÔ HÌNH MỞ (Open Model): gửi đúng 1 request mỗi 8 ms (~125 req/s), tổng 80 request, KHÔNG chờ request trước xong</span>
  demReq = 0;
  dangKhungDen = 0;
  const treMo = [];
  const tMo0 = Date.now();
  const cacLoiGoi = [];
  for (let i = 0; i &lt; 80; i++) {
    const thoiDiemLenLich = tMo0 + i * 8;
    const cho = thoiDiemLenLich - Date.now();
    if (cho &gt; 0) await sleep(cho);
    const t0 = performance.now();
    cacLoiGoi.push(
      fetch(&#96;http://127.0.0.1:&#36;{PORT}/rooms&#96;).then(async (r) =&gt; {
        await r.text();
        treMo.push(performance.now() - t0);
      })
    );
  }
  await Promise.all(cacLoiGoi);
  const tongMsMo = Date.now() - tMo0;

  const inDong = (ten, mang, tongMs) =&gt; {
    const chamHon100 = mang.filter((x) =&gt; x &gt; 100).length;
    console.log(
      &#96;&#36;{ten} | n=&#36;{mang.length} | tong=&#36;{tongMs} ms | p50=&#36;{phanVi(mang, 50).toFixed(1)} ms | p90=&#36;{phanVi(mang, 90).toFixed(1)} ms | p99=&#36;{phanVi(mang, 99).toFixed(1)} ms | &gt;100ms=&#36;{chamHon100} req&#96;
    );
  };

  inDong('[Mo hinh DONG (4 VU cho nhau)] ', treDong, tongMsDong);
  inDong('[Mo hinh MO (gui deu 8ms/req)] ', treMo, tongMsMo);
} finally {
  server.closeAllConnections?.();
  await new Promise((r) =&gt; server.close(r));
}</code></pre>
<div class="out">=== DEMO 4: MAY TAO TAI MO HINH DONG VS MO HINH MO (COORDINATED OMISSION) ===
[Mo hinh DONG (4 VU cho nhau)]  | n=80 | tong=405 ms | p50=6.7 ms | p90=8.8 ms | p99=257.2 ms | &gt;100ms=4 req
[Mo hinh MO (gui deu 8ms/req)]  | n=80 | tong=638 ms | p50=6.1 ms | p90=195.7 ms | p99=258.3 ms | &gt;100ms=21 req</div>
<p><em>(Đo trên máy soạn: macOS arm64, Node 26.8.1, một lần chạy — mili-giây cụ thể trên máy bạn sẽ chênh nhẹ.)</em></p>
<p>Nhìn cột <code>p90</code> và <code>&gt;100ms</code>: trên <em>cùng một server</em> bị đúng một cú khựng 250 ms, mô hình đóng cho thấy p90 đẹp như mơ là <strong>8,8 ms</strong> (chỉ 4 request chậm), trong khi mô hình mở phơi bày sự thật người dùng chịu đựng: <strong>p90 vọt lên 195,7 ms</strong> (tệ hơn 22 lần) với <strong>21 request chậm trên 100 ms</strong>! Đó là lý do các bài thử tải production dùng bộ thực thi tốc độ đến cố định trong <strong>Grafana k6</strong>.</p>

<p><strong>Kịch bản <code>k6</code> tham khảo (<code>load-labflow.js</code>)</strong> <em>(đoạn này không chạy trong bài — cần cài <code>k6</code> trên máy bạn; hành vi mô hình mở tương đương đã chạy thật ở Demo 4 phía trên, và bạn sẽ học kỹ công cụ <code>k6</code> ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>)</em>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// load-labflow.js — Chạy trên máy bạn khi đã cài k6: k6 run load-labflow.js</span>
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    registration_open_model: {
      executor: 'constant-arrival-rate',
      rate: 120,           <span class="tok-comment">// Giữ đúng nhịp 120 req/s bất kể server chậm hay nhanh</span>
      timeUnit: '1s',
      duration: '15s',
      preAllocatedVUs: 20,
      maxVUs: 80,
    },
  },
  thresholds: {
    http_req_failed: ['rate&lt;0.01'],     <span class="tok-comment">// Báo đỏ CI nếu tỉ lệ lỗi chạm 1%</span>
    http_req_duration: ['p(95)&lt;150'],   <span class="tok-comment">// Báo đỏ CI nếu p95 vượt 150 ms</span>
  },
};

export default function () {
  const res = http.get('http://127.0.0.1:19820/rooms');
  check(res, {
    'status is 200': (r) =&gt; r.status === 200,
  });
}</code></pre>

<p>Bảng chọn nhanh đúng công cụ đo tải cho từng câu hỏi vận hành:</p>
<table>
  <thead>
    <tr><th>Công cụ</th><th>Mô hình tải</th><th>Tầng đo</th><th>Điểm mạnh</th><th>Điểm mù</th><th>Khi nào dùng</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>ab</code> (ApacheBench)</strong></td><td>Đóng (<code>-c</code> vòng lặp chờ)</td><td>Một endpoint HTTP</td><td>Có sẵn trên macOS/Linux, 1 dòng lệnh là xong</td><td>Coordinated Omission; 1 luồng; không mô phỏng chuỗi hành trình</td><td>Kiểm tra nhanh (1 worker vs 4 workers, cache HIT vs MISS)</td></tr>
    <tr><td><strong><code>pgbench</code></strong></td><td>Đóng (mặc định) hoặc giữ nhịp (<code>-R</code>)</td><td>Thẳng vào PostgreSQL</td><td>Đi kèm PostgreSQL; đo riêng ghi primary vs đọc replica (<code>-S</code>)</td><td>Bỏ qua tầng app, ORM, Redis và HTTP</td><td>Đo trần TPS của CSDL, trần pool kết nối và ảnh hưởng vacuum/đĩa</td></tr>
    <tr><td><strong>Script mở bằng Node</strong></td><td>Mở (gửi theo lịch cố định)</td><td>LabFlow mini API</td><td>Không cần cài thêm; tuỳ biến hoàn toàn khựng, header và công thức SLI</td><td>Bị giới hạn CPU/socket nếu bắn tải quá lớn trên cùng laptop</td><td>Mọi bài diễn tập thực hành trong khoá này (Chương 1–13)</td></tr>
    <tr><td><strong>Grafana <code>k6</code></strong></td><td>Mở (<code>constant-arrival-rate</code>) hoặc Đóng</td><td>Hành trình HTTP / API đầy đủ</td><td>Có sẵn ngưỡng SLO (<code>thresholds</code>), kịch bản nhiều bước, mã thoát cho CI</td><td>Cần cài riêng và đặt trên máy tạo tải riêng khi thử đỉnh lớn</td><td>Chốt kế hoạch năng lực trước ngày sale và cổng kiểm hiệu năng CI</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy máy tạo tải nặng chung một laptop với server rồi đổ lỗi cho API khi chính máy tạo tải nghẽn trước.</strong> Khi <code>ab</code>, <code>k6</code>, PostgreSQL, Redis và 4 worker Node cùng tranh nhau CPU và cổng tạm trên cùng một máy, trần độ trễ đôi khi đến từ <em>máy bắn tải</em> chứ không phải server. Trong phòng lab cá nhân, hãy giữ mức đồng thời vừa phải và so <em>chênh lệch tương đối</em> (trước vs sau khi sửa trên cùng một máy); còn khi lập kế hoạch năng lực thật (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>), luôn đặt máy tạo tải trên một máy chủ riêng và theo dõi CPU cả hai bên.</p></div>

<h3>6. Bản Docker Compose cho máy có Docker (và cách thay cho <code>cong-cu/</code>)</h3>
<p>Bạn có hai con đường hoàn toàn hợp lệ để dựng phòng lab trên máy mình — chọn cách hợp với những gì máy bạn đã cài:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Chạy trực tiếp + bộ <code>cong-cu/</code> (khuyên dùng cho bài tập hằng tuần)</div><div class="lz-nsub">Dùng Node 22+, PostgreSQL và Redis cài sẵn trên máy qua <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code>. Bật dưới 1 giây, tự xoá thư mục tạm khi xong, chạy khớp y hệt mọi script của các chương sau.</div></div></div>
  <div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Chồng dịch vụ dữ liệu &amp; Redis bằng Docker Compose (gần Linux VPS hơn)</div><div class="lz-nsub">Chạy <code>pg-primary</code>, <code>pg-replica</code>, <code>redis-cache</code> (LRU) và <code>redis-queue</code> (<code>noeviction</code>) trong container cô lập có giới hạn RAM và <code>healthcheck</code>, còn script/app Node.js chạy trên máy chủ của bạn nối vào cổng <code>127.0.0.1:19821–19824</code> — không cần cài PostgreSQL hay Redis trực tiếp.</div></div></div>
</div>

<p><strong>Cấu hình Docker Compose tham khảo cho LabFlow mini</strong> <em>(chưa kiểm chạy thật trên Docker daemon trong bài vì máy soạn không cài Docker — cú pháp đã rà theo tài liệu chính thức của PostgreSQL, Redis và Compose; xem thêm <a href="/courses/docker/learn?lessonSlug=dk-16-2-compose-dev-prod">Docker 16.2 — Compose cho dev và prod</a>)</em>:</p>
<p>Trước tiên, tạo tệp <code>docker/init-replication.sh</code> (gắn vào <code>/docker-entrypoint-initdb.d/</code> của <code>pg-primary</code>) để tạo user nhân bản riêng và thêm quy tắc cho mạng Docker vào <code>pg_hba.conf</code>:</p>
<pre><code class="language-bash"><span class="tok-comment">#!/bin/sh</span>
<span class="tok-comment"># docker/init-replication.sh — chạy một lần khi pg-primary khởi tạo thư mục dữ liệu mới</span>
set -e
psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" &#92;
  -c "CREATE ROLE replicator WITH REPLICATION LOGIN PASSWORD 'labflow_repl_local';"
echo "host replication replicator all scram-sha-256" &gt;&gt; "$PGDATA/pg_hba.conf"</code></pre>

<p>Tiếp theo, lưu <code>docker-compose.yml</code> cạnh <code>docker/init-replication.sh</code>:</p>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Tầng dữ liệu &amp; Redis của LabFlow mini (chưa kiểm chạy thật — chạy Node trên máy)</span>
services:
  pg-primary:
    image: postgres:16
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: labflow_local_only
      POSTGRES_DB: labflow
    volumes:
      - ./docker/init-replication.sh:/docker-entrypoint-initdb.d/01-replication.sh:ro
    command: &gt;
      postgres
      -c wal_level=replica
      -c max_wal_senders=5
      -c max_replication_slots=5
    ports:
      - "127.0.0.1:19821:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d labflow"]
      interval: 3s
      timeout: 3s
      retries: 10
    mem_limit: 512m

  pg-replica:
    image: postgres:16
    depends_on:
      pg-primary:
        condition: service_healthy
    environment:
      PGPASSWORD: labflow_repl_local
    entrypoint:
      - sh
      - -c
      - |
        if [ ! -f /var/lib/postgresql/data/standby.signal ]; then
          rm -rf /var/lib/postgresql/data/* &amp;&amp;
          chown -R postgres:postgres /var/lib/postgresql/data &amp;&amp;
          gosu postgres pg_basebackup -h pg-primary -p 5432 -U replicator -D /var/lib/postgresql/data -R -X stream -c fast &amp;&amp;
          chmod 700 /var/lib/postgresql/data;
        fi &amp;&amp;
        exec docker-entrypoint.sh postgres
    ports:
      - "127.0.0.1:19822:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 3s
      timeout: 3s
      retries: 10
    mem_limit: 512m

  redis-cache:
    image: redis:7-alpine
    <span class="tok-comment"># Chỉ dùng làm bộ đệm đọc: hết RAM đẩy bớt khoá cũ là an toàn</span>
    command: ["redis-server", "--save", "", "--appendonly", "no", "--maxmemory", "128mb", "--maxmemory-policy", "allkeys-lru"]
    ports:
      - "127.0.0.1:19823:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 3s
      timeout: 2s
      retries: 10
    mem_limit: 192m

  redis-queue:
    image: redis:7-alpine
    <span class="tok-comment"># Giữ khoá tồn chỗ (labflow:seats:*) &amp; hàng đợi: BẮT BUỘC noeviction để hết RAM không xoá mất chỗ/job</span>
    command: ["redis-server", "--save", "", "--appendonly", "no", "--maxmemory", "128mb", "--maxmemory-policy", "noeviction"]
    ports:
      - "127.0.0.1:19824:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 3s
      timeout: 2s
      retries: 10
    mem_limit: 192m</code></pre>
<p><strong>Ba chi tiết vận hành sống còn trong tệp Compose trên:</strong></p>
<ul>
  <li><strong>Dùng <code>sh -c</code> + <code>gosu postgres</code> + user nhân bản riêng:</strong> ta chọn ảnh Debian <code>postgres:16</code> (có sẵn <code>gosu</code>; lưu ý <code>postgres:16-alpine</code> không có <code>bash</code> và dùng <code>su-exec</code> thay cho <code>gosu</code>), gọi <code>sh -c</code>, chạy <code>pg_basebackup</code> bằng <code>gosu postgres</code> để thư mục dữ liệu thuộc chủ sở hữu <code>postgres</code> (không bị thuộc <code>root</code>), và thêm tường minh dòng <code>host replication replicator all scram-sha-256</code> qua <code>init-replication.sh</code>.</li>
  <li><strong>Không bao giờ gộp cache <code>allkeys-lru</code> chung Redis với khoá tồn chỗ và hàng đợi:</strong> nếu hết RAM trên Redis bật <code>allkeys-lru</code>, Redis sẽ âm thầm xoá luôn <code>labflow:seats:*</code> hoặc các job đang chờ — dẫn tới đặt quá chỗ hoặc mất đơn. Hãy tách riêng <code>redis-cache</code> (<code>allkeys-lru</code>, cổng <code>19823</code>) và <code>redis-queue</code> (<code>noeviction</code>, cổng <code>19824</code>) — hoặc đặt <code>noeviction</code> nếu chỉ chạy một thực thể Redis.</li>
  <li><strong>Cách nối mã Node.js trên máy bạn vào cụm Docker này:</strong> mọi cổng đều khoá rõ trên <code>127.0.0.1</code> (<code>19821–19824</code>) — không bao giờ viết trần <code>"5432:5432"</code> vì Docker sẽ mở ra toàn mạng <code>0.0.0.0</code>! Ta cố tình bỏ dịch vụ <code>api</code> khỏi Compose để bạn chạy ứng dụng Node.js ngay trên máy (sau khi chạy <code>npm install ioredis</code>) rồi nối vào các cổng <code>19821–19824</code>. Lưu ý: Demo 1–3 ở trên dùng <code>cong-cu/pg-tam.mjs</code> + <code>batRedisTam()</code> tự bật tiến trình riêng; nếu dùng Docker thay thế, bạn chạy <code>psql</code>/<code>pgbench</code> qua <code>docker compose exec pg-primary psql -U postgres -d labflow</code>, trỏ <code>ioredis</code> tới <code>127.0.0.1:19823</code> (cache) và <code>127.0.0.1:19824</code> (queue), và dùng pool PostgreSQL bất đồng bộ (<code>pg</code>) nối tới <code>127.0.0.1:19821</code> (chính) và <code>127.0.0.1:19822</code> (bản sao) với mật khẩu <code>labflow_local_only</code>. Khi muốn làm sạch toàn bộ để diễn tập lượt mới, chạy <code>docker compose down -v</code>.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Môi trường staging/hiệu năng riêng khớp kiến trúc production:</strong> các đội chuyên nghiệp không bao giờ đo tải sản phẩm chỉ trên laptop hay bắn thẳng vào production khi chưa duyệt. Họ duy trì môi trường staging độc lập có đủ từng tầng y hệt production (nhiều instance app, primary + read replica, Redis, PgBouncer) thu nhỏ theo tỉ lệ biết trước (ví dụ bằng 1/4 phần cứng thật).</li>
  <li><strong>Dữ liệu giả lập hoặc đã ẩn danh ở kích thước bảng thật:</strong> đo trên bảng 10 dòng sẽ giấu mất các truy vấn quét toàn bảng chỉ bùng nổ ở 10 triệu dòng. Đội vận hành bơm dữ liệu tổng hợp có phân bố giống thật — tuyệt đối không chép nguyên dữ liệu cá nhân (PII) của người dùng production xuống.</li>
  <li><strong>Máy tạo tải riêng và danh sách trắng địa chỉ đích:</strong> máy chạy <code>k6</code> / Locust nằm ở máy chủ riêng biệt với cụm đang đo, và script CI khoá cứng danh sách đích hợp lệ (chỉ cho phép <code>*.staging.internal</code> hoặc <code>127.0.0.1</code>) để không ai lỡ tay bắn tải vào production.</li>
  <li><strong>Kiểm hồi quy hiệu năng tự động trước phát hành:</strong> mỗi đợt phát hành lớn tự động chạy một bài tải ngắn trên staging rồi so p95/p99 và tỉ lệ lỗi với bản trước khi đẩy sang canary (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Bài 4.2</a>).</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống:</strong> Đúng 08:05 sáng ngày mở đăng ký học kỳ trên LabFlow (hoặc giờ đông khách trên <code>cuongthai.com</code>), một đồng đội mở terminal chạy thử <code>pgbench</code> hoặc <code>ab</code> nhưng quên đổi biến môi trường, lỡ bắn 100 kết nối đồng thời thẳng vào URL/CSDL <strong>production</strong> (hoặc chạy tải nặng lên container staging nằm chung chiếc VPS 6 GB với production). CPU vọt 100%, sinh viên đặt phòng bắt đầu timeout hàng loạt.</p>
<ol>
  <li><strong>Cắt nguồn tải ngay lập tức (0–30 giây đầu):</strong> gọi đồng đội bấm <code>Ctrl+C</code> ngay; nếu tải đến từ máy chạy tự động hoặc IP lạ, chặn IP nguồn ngay tại lớp biên (Cloudflare / nginx) trước khi điều tra.</li>
  <li><strong>Kiểm tra PostgreSQL an toàn — tuyệt đối KHÔNG khởi động lại theo phản xạ:</strong> soi truy vấn đang chạy bằng <code>SELECT pid, usename, client_addr, state, left(query, 80) FROM pg_stat_activity WHERE state = 'active';</code> và chỉ huỷ đúng các phiên <code>pgbench</code> nhầm bằng <code>SELECT pg_cancel_backend(pid);</code> (hoặc <code>pg_terminate_backend(pid)</code> nếu treo). Khởi động lại PostgreSQL giữa giờ cao điểm sẽ cắt toàn bộ giao dịch thật của sinh viên và làm bộ đệm trang (buffer cache) nguội lạnh.</li>
  <li><strong>Giữ hệ thống ổn định trở lại:</strong> theo dõi <code>/readyz</code>, CPU và p99 hạ về ngưỡng bình thường. Nếu <code>pgbench -i</code> lỡ tạo bảng <code>pgbench_accounts</code>/<code>pgbench_history</code> trong CSDL production, đừng cuống cuồng gõ <code>DROP TABLE</code> ngay lúc đang rối — chờ lưu lượng êm, kiểm kỹ tên bảng rồi mới dọn ở cửa sổ vắng.</li>
  <li><strong>Bịt lỗ hổng vĩnh viễn sau sự cố:</strong> tách hoàn toàn tài khoản/khoá non-production khỏi production, thêm chốt bảo vệ đầu mọi script tạo tải (từ chối chạy nếu host không phải <code>127.0.0.1</code> hoặc <code>.staging.local</code>), và không đặt thử tải chung VPS với production.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập sinh / Fresher] Vì sao ta chạy Node.js nhiều tiến trình (<code>node:cluster</code> hoặc nhiều container) trên máy chủ nhiều nhân CPU, và thứ gì hỏng ngay khi tăng từ 1 lên 4 tiến trình?</strong>
    <p><em>Trả lời mẫu:</em> Một tiến trình Node.js chỉ chạy JavaScript trên 1 nhân CPU nên việc nặng CPU (băm, parse JSON lớn, TLS) bị nghẽn ở 1 nhân; chạy 4 tiến trình giúp tận dụng 4 nhân (Demo 3 tăng thông lượng 3,60× trên <code>/cpu-work</code>). Thứ hỏng ngay lập tức là <strong>trạng thái lưu trong RAM cục bộ</strong> (phiên đăng nhập, bộ đếm giới hạn tần suất, cache trong biến) vì request 1 rơi vào worker A còn request 2 rơi vào worker B — mọi trạng thái dùng chung phải đưa ra Redis hoặc PostgreSQL.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> Vì sao 4 worker không tăng tròn 4,0×? Vì chi phí điều phối IPC từ tiến trình chính, chuyển ngữ cảnh hệ điều hành và tranh chấp tài nguyên chung phía sau (Redis/CSDL).</p>
    <p><em>Lỗi hay gặp:</em> Nói nhầm "Node.js tự chạy đa luồng cho mọi route HTTP" hoặc quên rằng mỗi worker mở thêm một pool kết nối CSDL riêng.</p>
  </li>
  <li><strong>[Junior · 1–2 năm] Phòng lab có PostgreSQL chính và bản sao streaming. Vì sao bản sao KHÔNG phải là bản sao lưu (backup), và lỗi gì xảy ra nếu đẩy mù mọi câu <code>SELECT</code> sang bản sao?</strong>
    <p><em>Trả lời mẫu:</em> Bản sao phát lại trung thực mọi dòng WAL từ máy chính — kể cả câu <code>DROP TABLE</code> hay <code>DELETE</code> quên <code>WHERE</code> — chỉ trong vài mili-giây, nên nó chỉ cứu khi <em>hỏng phần cứng</em> chứ không cứu khi <em>nhầm lệnh</em> (như sự cố GitLab.com 31/01/2017 khi kỹ sư xoá nhầm dữ liệu trên máy chính lúc xử lý bản sao trễ và toàn bộ sao lưu đều hỏng; bảo vệ thật phải là sao lưu + PITR + diễn tập phục hồi định kỳ, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">Bài 6.2</a>). Đẩy mọi lệnh đọc sang bản sao bất đồng bộ gây lỗi <strong>đọc-sau-ghi (read-after-write)</strong>: sinh viên vừa đặt phòng trên máy chính, trang chuyển hướng đọc từ bản sao đang trễ và báo "không thấy đơn đặt".</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> Vậy sao không bật nhân bản đồng bộ cho xong? Trước hết cần nói chính xác: <code>synchronous_commit = on</code> vốn là giá trị mặc định của PostgreSQL và <em>không</em> chờ bản sao cho tới khi bạn đặt <code>synchronous_standby_names</code> (kèm <code>synchronous_commit = on</code> hoặc <code>remote_apply</code>). Khi đã bật, mỗi lệnh commit phải chờ thêm một vòng mạng tới bản sao (tăng độ trễ ghi) — và nếu bản sao đồng bộ <em>duy nhất</em> chết thì toàn bộ lệnh ghi treo cứng. Vì vậy production thường dùng cấu hình quorum như <code>synchronous_standby_names = 'ANY 1 (replica1, replica2)'</code> trên tối thiểu hai bản sao để mất một máy không làm treo ghi.</p>
    <p><em>Lỗi hay gặp:</em> Xem read replica là đã có backup, hoặc tưởng độ trễ nhân bản lúc nào cũng bằng 0 ms.</p>
  </li>
  <li><strong>[1–2 năm] Bạn chạy <code>ab -n 5000 -c 50</code> thấy 9.000 req/s và p95 = 12 ms. Vì sao lên production chỉ bằng nửa lưu lượng đó hệ thống vẫn sập?</strong>
    <p><em>Trả lời mẫu:</em> Ba lý do: (1) chưa soi dòng <code>Non-2xx responses</code> — server trả <code>429</code>/<code>500</code> nhanh vẫn đẩy req/s lên cao vút; (2) <code>ab</code> chạy <strong>mô hình đóng</strong> nên dính Coordinated Omission — khi server khựng, <code>ab</code> ngừng bắn tiếp nên giấu mất hàng đợi dồn ứ mà người dùng thật phải chịu (Demo 4 chứng minh p90 nhảy từ 8,8 ms lên 195,7 ms trên cùng một cú khựng); (3) chỉ bắn một route GET đã ấm cache sẽ bỏ qua tranh chấp ghi, khoá CSDL và lúc cache nguội.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> Trong <code>k6</code> sửa lỗi mô hình đóng bằng cách nào? Chuyển sang bộ thực thi <code>constant-arrival-rate</code> để giữ tốc độ gửi cố định bất kể phản hồi chậm.</p>
    <p><em>Lỗi hay gặp:</em> Chỉ đọc mỗi độ trễ trung bình và req/s mà không báo phân vị p95/p99, tỉ lệ lỗi hay mô hình tải.</p>
  </li>
  <li><strong>[3+ năm / SRE] Khi chạy LabFlow trên 4 container ứng dụng, bạn tính số worker Node và cỡ pool kết nối PostgreSQL thế nào?</strong>
    <p><em>Trả lời mẫu:</em> Chọn số worker theo khoảng dư CPU/RAM (chừa chỗ cho đột biến GC và bộ đệm hệ điều hành), rồi nhân tổng số kết nối toàn cụm: <code>số container × worker mỗi container × cỡ pool</code> cộng phần dự phòng cho migration, bản sao và giám sát. Tổng này phải nhỏ hơn rõ rệt so với <code>max_connections</code> của PostgreSQL — ở quy mô lớn đặt thêm PgBouncer chế độ transaction phía trước để dồn hàng trăm kết nối app vào một nhóm nhỏ kết nối CSDL thật (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">Bài 5.3</a>).</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> Sao không tăng thẳng <code>max_connections</code> lên 2.000? Vì mỗi kết nối PostgreSQL là một tiến trình hệ điều hành tốn RAM và tranh khoá nội bộ/chuyển ngữ cảnh CPU, làm thông lượng tụt mạnh khi quá vài chục truy vấn hoạt động song song.</p>
    <p><em>Lỗi hay gặp:</em> Chỉnh cỡ pool cho 1 container mà quên nhân với số container khi hệ thống tự co giãn (autoscale).</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Trên macOS hoặc Linux (người dùng Windows chạy trong <strong>WSL2 Ubuntu</strong>), tạo đúng hai tệp <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> nguyên văn từ Mục 1 (kèm cài <code>ioredis</code>). Nếu PostgreSQL trên máy bạn không nằm ở đường dẫn mặc định, đặt biến môi trường <code>PG_BIN</code>.</li>
    <li>Chạy <code>node chay/vhl-0-1-cai-lab/01-pg-primary-replica.mjs</code> và ghi lại đủ cả ba con số TPS <code>pgbench</code> (đọc+ghi hỗn hợp trên primary, <code>-S</code> chỉ-đọc trên primary và <code>-S</code> chỉ-đọc trên replica). Tiếp theo chạy <code>node chay/vhl-0-1-cai-lab/02-redis-cache-queue.mjs</code> và kiểm chứng kết quả <code>0 dat qua cho</code>.</li>
    <li>Đảm bảo có ApacheBench <code>ab</code> (macOS có sẵn; Ubuntu/WSL2 cài bằng <code>sudo apt install apache2-utils</code>; nếu không nằm trên <code>PATH</code> thì đặt <code>AB_BIN=/duong/dan/ab</code>). Chạy <code>node chay/vhl-0-1-cai-lab/03-labflow-cluster-va-ab.mjs</code> để so 1 worker với 4 workers trên <code>/cpu-work</code>; sau đó sửa <code>sinhWorkers(4, env)</code> thành <code>sinhWorkers(2, env)</code> rồi chạy lại để xem thông lượng tăng theo bậc 1 → 2 → 4 worker trên CPU máy bạn.</li>
    <li>Chạy <code>node chay/vhl-0-1-cai-lab/04-may-tao-tai-mo-vs-dong.mjs</code>, rồi đổi thời gian khựng ở dòng <code>dangKhungDen = now + 250</code> thành <code>400</code> và so độ vênh của <code>p90</code> giữa mô hình đóng và mô hình mở.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bốn script đều kết thúc với mã thoát <code>0</code>, <code>pg_is_in_recovery()</code> in <code>f</code> ở primary và <code>t</code> ở replica, Demo 2 in <code>5/5 dong (0 dat qua cho)</code>, Demo 3 hiện nhiều PID worker khác nhau kèm <code>Failed requests: 0</code> trong <code>ab</code>, Demo 4 cho thấy <code>p90</code> mô hình mở cao vượt trội mô hình đóng, và sau khi thoát không còn tiến trình PostgreSQL/Redis hay thư mục <code>tmp/pg-*</code> nào sót lại. <em>(Lưu ý: thoát mã <code>1</code> sau 60 giây là hết giờ chờ an toàn trên máy chậm/WSL chứ không phải lỗi logic — chạy lại với <code>LAB_TIMEOUT_MS=120000 node ...</code>.)</em></p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Streaming Replication (Nhân bản luồng liên tục)</span><span class="v">Cơ chế PostgreSQL truyền liên tục bản ghi WAL từ máy chính (đọc/ghi) sang bản sao (chỉ đọc) qua TCP.</span></div>
  <div class="kv"><span class="k">WAL — Write-Ahead Log (Nhật ký ghi trước)</span><span class="v">Nhật ký giao dịch ghi tuần tự, xuống đĩa trước khi trang dữ liệu được ghi xuống, làm nền cho phục hồi sau sập, nhân bản và PITR.</span></div>
  <div class="kv"><span class="k">Cache-Aside (Bộ đệm đọc cạnh CSDL)</span><span class="v">Mẫu đệm mà ứng dụng hỏi Redis trước, trượt thì đọc CSDL rồi ghi ngược vào Redis kèm thời hạn sống (TTL).</span></div>
  <div class="kv"><span class="k">Atomic Reservation (Giữ chỗ nguyên tử)</span><span class="v">Gói kiểm tra tồn kho, trừ chỗ và đẩy hàng đợi trong một script Lua chạy không bị chen ngang trên Redis để chống đặt quá chỗ.</span></div>
  <div class="kv"><span class="k"><code>node:cluster</code> (Cụm nhiều tiến trình Node)</span><span class="v">Mô-đun có sẵn của Node.js sinh nhiều tiến trình worker dùng chung một cổng TCP để khai thác nhiều nhân CPU.</span></div>
  <div class="kv"><span class="k">Closed Load Model (Mô hình tải đóng)</span><span class="v">Kiểu bắn tải (<code>ab</code>, <code>pgbench</code> mặc định) nơi các client ảo chờ phản hồi xong mới gửi yêu cầu tiếp.</span></div>
  <div class="kv"><span class="k">Open Load Model (Mô hình tải mở)</span><span class="v">Kiểu bắn tải (người dùng thật, <code>k6</code> <code>constant-arrival-rate</code>) gửi yêu cầu theo nhịp cố định bất kể server chậm hay treo.</span></div>
  <div class="kv"><span class="k">Coordinated Omission (Bỏ sót đồng bộ)</span><span class="v">Sai lệch đo đạc khi máy tạo tải mô hình đóng chậm lại theo server đang khựng, che giấu độ trễ đuôi thật mà người dùng gánh chịu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn luyện vận hành trên một phòng lab cục bộ dùng-một-lần khoá chặt ở <code>127.0.0.1</code> — tuyệt đối không mượn khoá production hay bắn tải lên VPS đang chạy thật.</li>
  <li>Hai tệp <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> giúp bật PostgreSQL (chính + bản sao streaming) và Redis dưới 1 giây rồi tự dọn sạch cho các bài đầu trên macOS/Linux (Windows dùng WSL2); Docker Compose là phương án thay thế bằng container cho tầng dữ liệu và Redis tách đôi (<code>allkeys-lru</code> cho cache, <code>noeviction</code> cho hàng đợi/chỗ — chưa kiểm chạy thật trong bài).</li>
  <li>Bản sao streaming giúp san tải đọc theo chiều ngang để giữ CPU/I/O máy chính cho lệnh ghi (phép đo cùng khối lượng <code>pgbench -S</code> cho thấy sức đọc một nút giữa máy chính và bản sao tương đương nhau, còn giao dịch có ghi nặng hơn chỉ-đọc gần 20 lần) và sẵn sàng chuyển dự phòng — nhưng <em>không</em> thay thế sao lưu (như sự cố GitLab 31/01/2017) và có thể trễ sau máy chính.</li>
  <li>Redis bảo vệ PostgreSQL ở cả hai chiều: bộ đệm đọc hạ độ trễ xuống dưới 1 ms, còn Lua nguyên tử + hàng đợi chặn đặt quá chỗ và san phẳng đỉnh ghi.</li>
  <li>Chạy Node.js nhiều tiến trình với <code>node:cluster</code> mở khoá nhiều nhân CPU (tăng 3,60× với 4 workers so với 1 worker ở Demo 3), đổi lại tốn thêm RAM, thêm kết nối CSDL và buộc đưa mọi trạng thái ra khỏi RAM cục bộ.</li>
  <li>Công cụ mô hình đóng (<code>ab</code>, <code>pgbench</code>) tiện đo mốc nhanh, nhưng luôn phải kiểm <code>Non-2xx</code> bằng 0 và dùng mô hình mở (Demo 4 / <code>k6</code>) để Coordinated Omission không che khuất độ trễ đuôi thật.</li>
</ul>

<p>Bước tiếp theo: ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">Bài 0.2</a>, ta nhìn LabFlow như một sản phẩm thật — xác định hành trình người dùng sống còn, đỉnh tải ngày mở đăng ký, bản đồ dữ liệu cá nhân sinh viên và bảng rủi ro — trước khi bước vào <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-3-lab">Lab chương 0</a>.</p>

<a class="link-card" href="https://www.postgresql.org/docs/current/high-availability.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — High Availability, Load Balancing, and Replication</span><span class="lc-sub">Tài liệu chính thức về nhân bản streaming, máy chủ standby, truyền WAL và đánh đổi giữa đồng bộ với bất đồng bộ.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/pgbench.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — pgbench</span><span class="lc-sub">Hướng dẫn đầy đủ về khởi tạo quy mô dữ liệu (-s), đo chỉ-đọc (-S), số kết nối/luồng (-c/-j) và giữ nhịp (-R).</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Apache — ab (ApacheBench)</span><span class="lc-sub">Giải thích chính thức từng cờ lệnh (-n, -c) và ý nghĩa bảng phân vị độ trễ, Failed requests, Non-2xx của ApacheBench.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Grafana k6</span><span class="lc-sub">Tìm hiểu bộ thực thi mô hình mở (constant-arrival-rate), ngưỡng SLO (thresholds) và viết kịch bản đo tải cho CI/CD.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Tra cứu node:cluster, node:http, tắt êm (server.close / closeIdleConnections) và child_process.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức của Redis</span><span class="lc-sub">Tra cứu lệnh Redis, tính nguyên tử của Lua script, chính sách đẩy khoá bộ nhớ và chế độ bảo vệ protected-mode.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab Postmortem — Sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Báo cáo sự cố chính thức kể lại chuỗi bản sao trễ, xoá nhầm dữ liệu trên máy chính và lý do các bản sao lưu chưa từng diễn tập đều thất bại.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — LabFlow as a real product: users, peaks, personal data and what hurts most|||0.2 — LabFlow như một sản phẩm thật: người dùng, giờ cao điểm, dữ liệu cá nhân và điều gì hỏng thì đau nhất",
      slug: "vhl-0-2-labflow-van-hanh",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân tích LabFlow dưới góc nhìn người vận hành sản phẩm thật: 3 hành trình lõi (đăng nhập, đặt phòng lab, mượn thiết bị), đỉnh mở đăng ký đầu kỳ giống flash sale, bản đồ dữ liệu cá nhân sinh viên (PII) và bảng rủi ro xác suất × thiệt hại kèm 4 demo chạy thật.",
      // tiêu đề Gemini đề xuất (chưa dùng): 0.2 — LabFlow as a real product: users, peaks, personal data & what hurts most|||0.2 — LabFlow như sản phẩm thật: người dùng, cao điểm, dữ liệu cá nhân & hỏng gì đau nhất
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Product Operations Mindset</span>
<h2>Before you tune a single server, know your users, your peaks, your personal data, and what hurts most</h2>
<p class="lead">In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>, you built the local <strong>LabFlow mini</strong> simulator on your own machine. Now put on the operator’s headset and look at <strong>LabFlow</strong> not as a university capstone with 30 API routes, but as a live production product serving thousands of students every semester. You will map the three <strong>Critical User Journeys (CUJs)</strong> that must stay alive at all costs, measure how a single slow secondary feature can crush them, simulate a semester-opening registration peak that behaves like a flash sale, automatically audit where student personal data (PII) hides and leaks, and build a quantified <strong>Risk Matrix (Probability × Impact)</strong> that guides every chapter from Chapter 1 to Chapter 13.</p>

<h3>1. Critical User Journeys: why operators never treat all endpoints equally</h3>
<p>When a developer finishes a student project like SWP391, every route in Express looks equally important on paper: <code>POST /api/login</code>, <code>POST /api/bookings</code>, <code>GET /api/reports/heavy</code>, and <code>POST /api/ai/summarize</code> all sit inside the same codebase and hit the same PostgreSQL database. An operations engineer looks at the exact same system completely differently — like running a hospital during a power outage. The emergency room and operating theatre get backup generators immediately; the lobby TV and vending machines get switched off first. If you try to power the vending machines on the same circuit as the operating theatre, a surge trips the breaker for both.</p>

<p>In Site Reliability Engineering (SRE), the operating-theatre flows are called <strong>Critical User Journeys (CUJs)</strong> — end-to-end tasks where failure directly blocks a user’s core goal, loses real money or physical assets, or breaks institutional trust. On LabFlow, three journeys define whether the product is alive or dead:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">CUJ 1 · Tier 0</span><span class="lz-t">Sign in (<code>POST /api/login</code>)</span><span class="lz-d">Verify student credentials against the database and issue a Redis session. If login breaks, 100% of downstream features become unreachable.</span></div>
  <div class="lz-step"><span class="lz-k">CUJ 2 · Tier 0</span><span class="lz-t">Book a lab room (<code>POST /api/bookings</code>)</span><span class="lz-d">Check remaining seats and reserve a slot atomically. Overselling leaves students standing outside a full lab room with a valid confirmation screen.</span></div>
  <div class="lz-step"><span class="lz-k">CUJ 3 · Tier 0</span><span class="lz-t">Borrow lab equipment (<code>POST /api/equipment/borrow</code>)</span><span class="lz-d">Deduct physical kit inventory (ESP32, Raspberry Pi 5, sensors) and record responsibility. Losing or duplicating loan records means losing real university hardware.</span></div>
  <div class="lz-step"><span class="lz-k">Secondary · Tier 2</span><span class="lz-t">Reports, AI assistant &amp; IoT dashboards</span><span class="lz-d">Semester analytics, PDF exports, AI summaries, and historical sensor charts. Useful, but safe to pause or shed during a peak without stopping classes.</span></div>
</div>

<p>Once you separate core journeys from secondary ones, you assign every feature to a <strong>service tier</strong>. That tier table is not bureaucracy — it is the contract that tells an on-call engineer at 08:01 on registration morning what to protect and what to kill in five seconds:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 0 (Core)</span><span class="lz-v">Sign-in, lab room booking, equipment checkout/return. Strictest latency &amp; error targets, atomic inventory guarantees, zero tolerance for silent data loss.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 1 (Important)</span><span class="lz-v">Room availability listing (<code>GET /api/rooms</code>), student booking history, email/in-app booking receipts. Can serve slightly stale cache (5–30 s) or queue notifications asynchronously.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 (Degradable)</span><span class="lz-v">Lecturer semester reports (<code>GET /api/reports/heavy</code>), AI lab assistant, IoT historical graphs, leaderboards. First to be paused with HTTP <code>503</code> or switched off via a kill switch during a spike.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>User journey</th>
      <th>Tier</th>
      <th>Read/Write profile</th>
      <th>Hard dependencies</th>
      <th>What breaks if it fails?</th>
      <th>Initial SLO direction (Ch 1)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Sign in &amp; session check</td>
      <td>Tier 0</td>
      <td>Read DB + Write/Read Redis</td>
      <td>PostgreSQL, Redis</td>
      <td>Entire platform locked out</td>
      <td>High availability, low p95</td>
    </tr>
    <tr>
      <td>Book a lab room</td>
      <td>Tier 0</td>
      <td>High-contention write</td>
      <td>PostgreSQL primary (+ Redis Lua at peak)</td>
      <td>Students miss lab slots; oversell chaos</td>
      <td>Zero oversell, fast 201/409 response</td>
    </tr>
    <tr>
      <td>Borrow / return equipment</td>
      <td>Tier 0</td>
      <td>Atomic inventory write</td>
      <td>PostgreSQL primary</td>
      <td>Lost physical hardware; wrong liability</td>
      <td>Strict consistency &amp; audit trail</td>
    </tr>
    <tr>
      <td>Browse available rooms</td>
      <td>Tier 1</td>
      <td>Heavy read (high F5 rate)</td>
      <td>Redis cache → PG replica</td>
      <td>Users cannot see slots (stale 10 s is tolerable)</td>
      <td>Fast cached reads; degrade gracefully</td>
    </tr>
    <tr>
      <td>Semester reports &amp; AI helper</td>
      <td>Tier 2</td>
      <td>Heavy scan / external LLM API</td>
      <td>Read replica / separate AI gateway</td>
      <td>Inconvenience only; classes continue</td>
      <td>Pause with <code>503</code> during peak</td>
    </tr>
  </tbody>
</table>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-0-3-du-an-labflow">API Design 0.3 — Scaffolding LabFlow API</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">System Design 0.2 — Functional, non-functional requirements &amp; SLOs</a>: how to design LabFlow’s REST routes and write initial requirement tables. In this lesson we go deeper on the <strong>live operational side</strong>: measuring how an unisolated Tier 2 endpoint drags down Tier 0 p99 latency under open-model traffic, and proving how shedding Tier 2 recovers Tier 0 immediately.</p></div>

<div class="note-ct"><strong>Real production lesson from <code>cuongthai.com</code>:</strong> On <code>cuongthai.com</code>, Cloudflare terminates any HTTP request exceeding roughly <strong>100–125 seconds</strong> with error <code>524</code>, so slow AI workflows cannot sit on the same synchronous request path as core lessons — they must stream or run in the background. Even more telling: background AI jobs (such as automated morning digests) are <strong>OFF by default</strong>, and daily AI spending has a <strong>two-level cap</strong> — the soft cap shuts down background Tier 2 jobs first while keeping interactive user requests alive, and only the hard cap stops everything. That is Tier 0 vs Tier 2 protection in real life.</div>

<h4>Run it yourself — Demo 1: watch a Tier 2 report crush Tier 0 latency, then rescue it with <code>503</code></h4>
<p><strong>Prerequisite:</strong> This demo imports <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a> (with <code>ioredis</code> installed and <code>node:sqlite</code> built into <strong>Node &ge; 22.13</strong>; on Node 22.5–22.12 add the <code>--experimental-sqlite</code> flag — all numbers in this lesson were measured on <strong>Node v26.8.1</strong>). We use <code>node:sqlite</code> paired with real <strong>Redis 8.2.2</strong> and a real <code>node:http</code> server here because Lesson 0.2 focuses on product journeys, peak behavior, and data mapping rather than PostgreSQL-specific internals (covered in Chapters 4–6); the exact same Tier 2 interference happens on PostgreSQL when a heavy report saturates database CPU, disk I/O, locks, or connection pools.</p>
<p>Notice one critical detail in the code below: the <strong>open-model load generator</strong> runs inside a separate <code>node:worker_threads</code> Worker with its own event loop. If you run both the server and the load generator in the same Node thread, blocking the server also freezes your timer loop and hides the real latency spike! Save as <code>chay/vhl-0-2-labflow-van-hanh/01-ba-hanh-trinh-va-do-tre.mjs</code> and run:</p>

<pre><code class="language-javascript">// chay/vhl-0-2-labflow-van-hanh/01-ba-hanh-trinh-va-do-tre.mjs
// Demo 1: LabFlow mini with 3 Tier 0 journeys (login, lab booking, equipment borrow)
// plus 1 heavy Tier 2 report endpoint on real node:http + real Redis + node:sqlite.
// Open-model load runs on an independent Worker thread to measure true p50/p95/p99 impact.
import http from 'node:http';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const API_PORT = 19830;
const REDIS_PORT = 19832;

function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) =&gt; a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
}

if (!isMainThread) {
  // === WORKER THREAD: independent open-model load generator ===
  const { apiPort, soLuot, cachNhauMs, chenBaoCao } = workerData;
  const doTre = { login: [], booking: [], borrow: [], report: [] };
  const dem = { login: 0, booking: 0, borrow: 0, reportOk: 0, reportShed: 0, err: 0 };
  const inflight = [];

  for (let i = 0; i &lt; soLuot; i++) {
    const idx = (i % 180) + 1;
    const sv = &#96;SE180&#36;{String(idx).padStart(3, '0')}&#96;;
    let nhom, url, method;

    if (chenBaoCao &amp;&amp; i % 6 === 0) {
      nhom = 'report';
      url = &#96;http://127.0.0.1:&#36;{apiPort}/api/reports/heavy&#96;;
      method = 'GET';
    } else if (i % 3 === 0) {
      nhom = 'login';
      url = &#96;http://127.0.0.1:&#36;{apiPort}/api/login?student=&#36;{sv}&#96;;
      method = 'POST';
    } else if (i % 3 === 1) {
      nhom = 'booking';
      url = &#96;http://127.0.0.1:&#36;{apiPort}/api/bookings?student=&#36;{sv}&amp;room=LAB-IOT-01&amp;slot=SANG-T2&#96;;
      method = 'POST';
    } else {
      nhom = 'borrow';
      url = &#96;http://127.0.0.1:&#36;{apiPort}/api/equipment/borrow?student=&#36;{sv}&amp;sku=KIT-ESP32&#96;;
      method = 'POST';
    }

    const t0 = performance.now();
    const p = fetch(url, { method })
      .then(async (r) =&gt; {
        await r.text();
        const dt = performance.now() - t0;
        doTre[nhom].push(dt);
        if (nhom === 'report') {
          if (r.status === 200) dem.reportOk++;
          else if (r.status === 503) dem.reportShed++;
          else dem.err++;
        } else if (r.status === 200 || r.status === 201) {
          dem[nhom]++;
        } else {
          dem.err++;
        }
      })
      .catch(() =&gt; {
        dem.err++;
      });
    inflight.push(p);
    await new Promise((r) =&gt; setTimeout(r, cachNhauMs));
  }

  await Promise.all(inflight);
  parentPort.postMessage({ doTre, dem });
} else {
  // === MAIN THREAD: LabFlow API + real Redis + SQLite ===
  const timerThoat = setTimeout(() =&gt; {
    console.error('Het thoi gian chay demo 1 (20s)');
    process.exit(1);
  }, 20000);
  timerThoat.unref();

  const db = new DatabaseSync(':memory:');
  let redisSrv = null;
  let redis = null;
  let server = null;

  try {
    redisSrv = await batRedisTam(REDIS_PORT);
    redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });

    db.exec(&#96;
      CREATE TABLE students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_code TEXT UNIQUE NOT NULL,
        full_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL
      );
      CREATE TABLE lab_rooms (
        code TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        total_seats INTEGER NOT NULL,
        available_seats INTEGER NOT NULL CHECK (available_seats &gt;= 0)
      );
      CREATE TABLE lab_bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_code TEXT NOT NULL,
        room_code TEXT NOT NULL REFERENCES lab_rooms(code),
        slot_code TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE equipment_items (
        sku TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        stock INTEGER NOT NULL CHECK (stock &gt;= 0)
      );
      CREATE TABLE equipment_loans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_code TEXT NOT NULL,
        sku TEXT NOT NULL REFERENCES equipment_items(sku),
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    &#96;);

    const insSv = db.prepare('INSERT INTO students (student_code, full_name, email, password_hash) VALUES (?, ?, ?, ?)');
    for (let g = 1; g &lt;= 200; g++) {
      const ma = &#96;SE180&#36;{String(g).padStart(3, '0')}&#96;;
      insSv.run(ma, &#96;Sinh vien &#36;{g}&#96;, &#96;sv&#36;{g}@fpt.edu.vn&#96;, crypto.createHash('sha256').update(&#96;demo-&#36;{g}&#96;).digest('hex'));
    }
    db.exec(&#96;
      INSERT INTO lab_rooms VALUES ('LAB-IOT-01', 'Phong IoT &amp; Nhung', 300, 300), ('LAB-BE-02', 'Phong Backend &amp; Cloud', 300, 300);
      INSERT INTO equipment_items VALUES ('KIT-ESP32', 'Bo kit ESP32 + cam bien', 300), ('KIT-RPI5', 'Raspberry Pi 5 8GB', 300);
    &#96;);

    const qTimSv = db.prepare('SELECT student_code FROM students WHERE student_code = ? LIMIT 1');
    const qTruGhe = db.prepare('UPDATE lab_rooms SET available_seats = available_seats - 1 WHERE code = ? AND available_seats &gt; 0');
    const qGhiDat = db.prepare('INSERT INTO lab_bookings (student_code, room_code, slot_code) VALUES (?, ?, ?)');
    const qTruKho = db.prepare('UPDATE equipment_items SET stock = stock - 1 WHERE sku = ? AND stock &gt; 0');
    const qGhiMuon = db.prepare('INSERT INTO equipment_loans (student_code, sku) VALUES (?, ?)');
    // Heavy semester-wide aggregate query simulating an unisolated Tier 2 report
    const qBaoCaoNang = db.prepare(&#96;
      WITH RECURSIVE cnt(x) AS (
        SELECT 1 UNION ALL SELECT x + 1 FROM cnt WHERE x &lt; 1200000
      )
      SELECT count(*) AS total, sum((x * 17) % 97) AS checksum FROM cnt
    &#96;);

    let baoCaoNangBat = false;

    server = http.createServer(async (req, res) =&gt; {
      const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{API_PORT}&#96;);
      try {
        if (url.pathname === '/api/login' &amp;&amp; req.method === 'POST') {
          const code = url.searchParams.get('student') || 'SE180001';
          const row = qTimSv.get(code);
          if (!row) {
            res.writeHead(401, { 'Content-Type': 'application/json', Connection: 'close' });
            res.end(JSON.stringify({ error: 'invalid_credentials' }));
            return;
          }
          const tok = crypto.randomBytes(8).toString('hex');
          await redis.set(&#96;session:&#36;{tok}&#96;, JSON.stringify({ studentCode: row.student_code }), 'EX', 1800);
          res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
          res.end(JSON.stringify({ ok: true, tokenPrefix: tok.slice(0, 6) }));
          return;
        }

        if (url.pathname === '/api/bookings' &amp;&amp; req.method === 'POST') {
          const code = url.searchParams.get('student') || 'SE180001';
          const room = url.searchParams.get('room') || 'LAB-IOT-01';
          const slot = url.searchParams.get('slot') || 'SANG-T2';
          const upd = qTruGhe.run(room);
          if (upd.changes === 0) {
            res.writeHead(409, { 'Content-Type': 'application/json', Connection: 'close' });
            res.end(JSON.stringify({ error: 'room_full' }));
            return;
          }
          const ins = qGhiDat.run(code, room, slot);
          res.writeHead(201, { 'Content-Type': 'application/json', Connection: 'close' });
          res.end(JSON.stringify({ bookingId: Number(ins.lastInsertRowid) }));
          return;
        }

        if (url.pathname === '/api/equipment/borrow' &amp;&amp; req.method === 'POST') {
          const code = url.searchParams.get('student') || 'SE180001';
          const sku = url.searchParams.get('sku') || 'KIT-ESP32';
          const upd = qTruKho.run(sku);
          if (upd.changes === 0) {
            res.writeHead(409, { 'Content-Type': 'application/json', Connection: 'close' });
            res.end(JSON.stringify({ error: 'out_of_stock' }));
            return;
          }
          const ins = qGhiMuon.run(code, sku);
          res.writeHead(201, { 'Content-Type': 'application/json', Connection: 'close' });
          res.end(JSON.stringify({ loanId: Number(ins.lastInsertRowid) }));
          return;
        }

        if (url.pathname === '/api/reports/heavy' &amp;&amp; req.method === 'GET') {
          if (!baoCaoNangBat) {
            res.writeHead(503, { 'Content-Type': 'application/json', Connection: 'close' });
            res.end(JSON.stringify({ error: 'reports_paused_during_peak' }));
            return;
          }
          const { total } = qBaoCaoNang.get();
          res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
          res.end(JSON.stringify({ summaryRows: total }));
          return;
        }

        res.writeHead(404);
        res.end('not found');
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json', Connection: 'close' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });

    await new Promise((r) =&gt; server.listen(API_PORT, '127.0.0.1', r));

    function chayWorkerTai(cfg) {
      return new Promise((resolve, reject) =&gt; {
        const w = new Worker(new URL(import.meta.url), { workerData: { apiPort: API_PORT, ...cfg } });
        w.once('message', resolve);
        w.once('error', reject);
      });
    }

    async function chayKichBan(ten, { soLuot, cachNhauMs, chenBaoCao, choPhepBaoCao }) {
      baoCaoNangBat = choPhepBaoCao;
      const { doTre, dem } = await chayWorkerTai({ soLuot, cachNhauMs, chenBaoCao });
      const loiTatCa = [...doTre.login, ...doTre.booking, ...doTre.borrow];
      console.log(&#96;&#92;n--- &#36;{ten} ---&#96;);
      console.log(&#96;  Tier 0 (login/booking/borrow) OK: &#36;{dem.login}/&#36;{dem.booking}/&#36;{dem.borrow} | Loi khac: &#36;{dem.err}&#96;);
      if (chenBaoCao) {
        console.log(&#96;  Tier 2 (/reports/heavy): 200 OK=&#36;{dem.reportOk} | 503 Tam tat=&#36;{dem.reportShed}&#96;);
      }
      console.log(&#96;  Do tre Tier 0 -&gt; p50=&#36;{percentile(loiTatCa, 50).toFixed(1)} ms | p95=&#36;{percentile(loiTatCa, 95).toFixed(1)} ms | p99=&#36;{percentile(loiTatCa, 99).toFixed(1)} ms&#96;);
      console.log(&#96;  Chi tiet p95: login=&#36;{percentile(doTre.login, 95).toFixed(1)} ms | booking=&#36;{percentile(doTre.booking, 95).toFixed(1)} ms | borrow=&#36;{percentile(doTre.borrow, 95).toFixed(1)} ms&#96;);
    }

    console.log('=== DEMO 1: 3 HANH TRINH LOI LABFLOW VS HANH TRINH PHU NANG (OPEN-MODEL WORKER) ===');
    console.log(&#96;LabFlow API (:&#36;{API_PORT}) + Redis 8.2.2 (:&#36;{REDIS_PORT}) + node:sqlite (in-memory)&#96;);

    await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/api/login?student=SE180001&#96;, { method: 'POST' });

    await chayKichBan('1. Ngay thuong (baseline, ~25 req/s, khong bao cao nang)', {
      soLuot: 36, cachNhauMs: 40, chenBaoCao: false, choPhepBaoCao: false,
    });
    await chayKichBan('2. Cao diem (~65 req/s) + DE MO /reports/heavy (Tier 2 chen Tier 0)', {
      soLuot: 48, cachNhauMs: 15, chenBaoCao: true, choPhepBaoCao: true,
    });
    await chayKichBan('3. Cao diem (~65 req/s) + TAM TAT /reports/heavy (503 som cuu Tier 0)', {
      soLuot: 48, cachNhauMs: 15, chenBaoCao: true, choPhepBaoCao: false,
    });

    const soDat = db.prepare('SELECT count(*) AS c FROM lab_bookings').get().c;
    const soMuon = db.prepare('SELECT count(*) AS c FROM equipment_loans').get().c;
    const soPhien = (await redis.keys('session:*')).length;
    console.log(&#96;&#92;nTrang thai sau chay: lab_bookings=&#36;{soDat} dong | equipment_loans=&#36;{soMuon} dong | Redis sessions=&#36;{soPhien}&#96;);
  } finally {
    if (server) await new Promise((r) =&gt; server.close(r));
    if (redis) redis.disconnect();
    if (redisSrv) await redisSrv.tat();
    db.close();
  }
}</code></pre>

<div class="out">=== DEMO 1: 3 HANH TRINH LOI LABFLOW VS HANH TRINH PHU NANG (OPEN-MODEL WORKER) ===
LabFlow API (:19830) + Redis 8.2.2 (:19832) + node:sqlite (in-memory)

--- 1. Ngay thuong (baseline, ~25 req/s, khong bao cao nang) ---
  Tier 0 (login/booking/borrow) OK: 12/12/12 | Loi khac: 0
  Do tre Tier 0 -&gt; p50=1.4 ms | p95=4.8 ms | p99=11.4 ms
  Chi tiet p95: login=11.4 ms | booking=2.5 ms | borrow=2.4 ms

--- 2. Cao diem (~65 req/s) + DE MO /reports/heavy (Tier 2 chen Tier 0) ---
  Tier 0 (login/booking/borrow) OK: 8/16/16 | Loi khac: 0
  Tier 2 (/reports/heavy): 200 OK=8 | 503 Tam tat=0
  Do tre Tier 0 -&gt; p50=394.5 ms | p95=658.0 ms | p99=691.9 ms
  Chi tiet p95: login=658.0 ms | booking=691.9 ms | borrow=675.4 ms

--- 3. Cao diem (~65 req/s) + TAM TAT /reports/heavy (503 som cuu Tier 0) ---
  Tier 0 (login/booking/borrow) OK: 8/16/16 | Loi khac: 0
  Tier 2 (/reports/heavy): 200 OK=0 | 503 Tam tat=8
  Do tre Tier 0 -&gt; p50=1.1 ms | p95=1.5 ms | p99=1.6 ms
  Chi tiet p95: login=1.6 ms | booking=1.6 ms | borrow=1.3 ms

Trang thai sau chay: lab_bookings=44 dong | equipment_loans=44 dong | Redis sessions=29</div>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2), single run — your numbers will differ.</em> Look at what just happened in front of your eyes: when just 8 lecturer report queries slipped in alongside peak student traffic, Tier 0 <strong>p99</strong> (the 99th percentile — the slowest 1% of requests) exploded from <strong>11.4 ms</strong> (baseline) to <strong>691.9 ms</strong> — and the instant we paused <code>/api/reports/heavy</code> with an immediate <code>503 Service Unavailable</code>, Tier 0 p99 snapped back to <strong>1.6 ms</strong> (over 400× faster) while serving 100% of logins, room bookings, and equipment loans. Be clear about what Demo 1 is and is not measuring: the 691.9 ms spike here happens because <code>node:sqlite</code> runs synchronously on Node’s single event loop, and the <strong>1.6 ms</strong> figure in Scenario 3 excludes the shed report workload on an in-memory SQLite database — so it is <strong>not</strong> a benchmark of PostgreSQL’s production capacity. In production with PostgreSQL (where Node calls the database asynchronously across processes), an unisolated report still collapses Tier 0 through four database bottlenecks: <strong>CPU saturation, disk I/O contention, connection-pool exhaustion, and table/row locks</strong>. Real production protection therefore combines a gateway/middleware <code>503</code> kill switch with <code>statement_timeout</code> to abort runaway queries, a dedicated <strong>bulkhead connection pool</strong> for Tier 2 so reports can never drain Tier 0 connections, and routing analytical reports to a <strong>read replica</strong> (covered in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-4-truy-van-cham">Lesson 5.4</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — averaging latency across all routes hides a dying Tier 0 journey.</strong> Suppose 90% of requests are fast cached <code>GET /api/rooms</code> calls (2 ms) while <code>POST /api/bookings</code> is stuck at 900 ms. A single global average looks healthy at ~92 ms while students cannot book a single seat. Why do operators watch <strong>p99</strong> instead of the average? Do the quick math: out of 1,000 requests, if 989 finish in 10 ms and 11 (1.1%) stall for 10 seconds (10,000 ms), the mean is only ~120 ms (119.9 ms) and still looks “fine”, whereas p99 (the 990th fastest request by nearest-rank) hits the full 10 seconds — exposing the freeze that slightly over 1 in every 100 students actually suffers. Always measure SLI latency and error rate <strong>per Critical User Journey</strong>, never as one blended server average — you will build per-journey SLIs in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a>.</p></div>

<h3>2. Registration-day peak: why semester opening behaves just like a flash sale</h3>
<p>On an ordinary Tuesday in Week 5, LabFlow looks sleepy — a few students check their timetable or return a sensor kit every minute. Then Monday 08:00 of Week 1 arrives: registration opens for the new semester. Suddenly LabFlow stops looking like a quiet campus portal and behaves exactly like a <strong>stadium gate swinging open at midnight</strong> — or an e-commerce 11/11 flash sale:</p>

<ul>
  <li><strong>Extreme peak-to-average ratio:</strong> Thousands of students open the site in the exact same 60-second window instead of spreading across 12 hours.</li>
  <li><strong>Hot-row contention (the “one popular room” problem):</strong> Traffic does not spread evenly across 20 rooms. Hundreds of students fight simultaneously for the <em>same</em> IoT lab slot (<code>LAB-IOT-01</code>, Monday afternoon) or the <em>same</em> 10 Raspberry Pi 5 kits. Every write targets the exact same database row.</li>
  <li><strong>The retry storm multiplier:</strong> The moment response time slips past 2–3 seconds, impatient students hit <code>F5</code> or double-click “Book now”, and frontend retry logic fires again — multiplying load by 2× to 5× at the exact moment your server is weakest.</li>
</ul>

<div class="callout warn"><p><strong>Real-world peak lesson — Ticketmaster (15/11/2022):</strong> During the Taylor Swift Eras Tour presale, demand surged far beyond what the platform had planned for, causing severe overload and long queues even though the event date and hour were known well in advance. The lesson for LabFlow is humbling: <strong>a scheduled peak is not an accident, and even a forecasted peak can break your forecast</strong> if you lack hard doors at the edge (rate limits, virtual waiting room, atomic stock control, load shedding — all covered in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Chapter 3</a>).</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4 — Row locks, lost updates and deadlocks</a>: why concurrent transactions overwrite each other inside SQL. Here we connect that race condition directly to <strong>flash-sale registration operations</strong>, pairing an atomic Redis Lua gate with database-level <code>CHECK</code> and <code>UNIQUE</code> guardrails, plus a back-of-the-envelope peak-to-average estimate.</p></div>

<h4>Run it yourself — Demo 2: 40 students fighting for 5 lab seats at 08:00:00</h4>
<p><strong>Prerequisite:</strong> Uses <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>. Run this script to watch naive student-project code oversell 5 seats to 40 students (leaving <code>seats_left = -35</code>!), then compare it against a two-layer production defense (atomic Redis Lua gate + database <code>CHECK</code> &amp; <code>UNIQUE</code> constraints):</p>

<pre><code class="language-javascript">// chay/vhl-0-2-labflow-van-hanh/02-dinh-dang-ky-flash-sale-tranh-chap.mjs
// Demo 2: Registration-day flash sale — 40 students fighting for 5 seats in LAB-IOT-01.
// Compares naive SELECT-then-UPDATE (real oversell) vs Redis Lua atomic gate + DB CHECK/UNIQUE.
import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 19834;

const timerThoat = setTimeout(() =&gt; {
  console.error('Het thoi gian chay demo 2 (20s)');
  process.exit(1);
}, 20000);
timerThoat.unref();

const db = new DatabaseSync(':memory:');
let redisSrv = null;
let redis = null;

try {
  redisSrv = await batRedisTam(REDIS_PORT);
  redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });

  console.log('=== DEMO 2: NGAY MO DANG KY DAU KY (FLASH SALE) — TRANH CHAP PHONG HOT &amp; UOC LUONG DINH ===');

  // --- PART A: Naive code (read -&gt; async delay -&gt; write, no lock, no CHECK) ---
  db.exec(&#96;
    CREATE TABLE rooms_naive (code TEXT PRIMARY KEY, seats_left INTEGER NOT NULL);
    CREATE TABLE bookings_naive (id INTEGER PRIMARY KEY AUTOINCREMENT, student_code TEXT NOT NULL, room_code TEXT NOT NULL);
    INSERT INTO rooms_naive VALUES ('LAB-IOT-01', 5);
  &#96;);

  const qDocNaive = db.prepare("SELECT seats_left FROM rooms_naive WHERE code = 'LAB-IOT-01'");
  const qDatNaive = db.prepare("INSERT INTO bookings_naive (student_code, room_code) VALUES (?, 'LAB-IOT-01')");
  const qTruNaive = db.prepare("UPDATE rooms_naive SET seats_left = seats_left - 1 WHERE code = 'LAB-IOT-01'");
  const ngu = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
  let thanhCongA = 0;

  await Promise.all(
    Array.from({ length: 40 }, async (_, i) =&gt; {
      const sv = &#96;SE180&#36;{String(i + 1).padStart(3, '0')}&#96;;
      const { seats_left } = qDocNaive.get();
      await ngu(15); // simulates auth/network latency between SELECT and UPDATE
      if (seats_left &gt; 0) {
        qDatNaive.run(sv);
        qTruNaive.run();
        thanhCongA++;
      }
    })
  );

  const gheCuoiA = qDocNaive.get().seats_left;
  const donCuoiA = db.prepare('SELECT count(*) AS c FROM bookings_naive').get().c;
  console.log('&#92;n[Cach A — Ngay tho: SELECT roi await roi UPDATE khong khoa, khong CHECK]');
  console.log(&#96;  So cho thuc te: 5 | Sinh vien cung bam: 40&#96;);
  console.log(&#96;  API tra 201 Created: &#36;{thanhCongA} | Dong trong bookings_naive: &#36;{donCuoiA} | seats_left con lai: &#36;{gheCuoiA}&#96;);
  console.log(&#96;  =&gt; HAU QUA: dat lo (oversell) &#36;{donCuoiA - 5} sinh vien! Toi gio hoc se khong co may.&#96;);

  // --- PART B: Production defense (atomic Redis Lua + DB CHECK &gt;= 0 &amp; UNIQUE) ---
  db.exec(&#96;
    CREATE TABLE rooms_safe (
      code TEXT PRIMARY KEY,
      seats_left INTEGER NOT NULL CHECK (seats_left &gt;= 0)
    );
    CREATE TABLE bookings_safe (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_code TEXT NOT NULL,
      room_code TEXT NOT NULL REFERENCES rooms_safe(code),
      slot_code TEXT NOT NULL,
      UNIQUE (student_code, room_code, slot_code)
    );
    INSERT INTO rooms_safe VALUES ('LAB-IOT-01', 5);
  &#96;);

  const qTruSafe = db.prepare("UPDATE rooms_safe SET seats_left = seats_left - 1 WHERE code = 'LAB-IOT-01'");
  const qDatSafe = db.prepare("INSERT INTO bookings_safe (student_code, room_code, slot_code) VALUES (?, 'LAB-IOT-01', 'SANG-T2')");

  await redis.set('flash:LAB-IOT-01:SANG-T2:seats', '5');
  const LUA_GIU_CHO = &#96;
    local seatsKey = KEYS[1]
    local setKey = KEYS[2]
    local student = ARGV[1]
    if redis.call('SISMEMBER', setKey, student) == 1 then
      return -2
    end
    local left = tonumber(redis.call('GET', seatsKey) or '0')
    if left &lt;= 0 then
      return -1
    end
    redis.call('DECR', seatsKey)
    redis.call('SADD', setKey, student)
    return left - 1
  &#96;;

  // 40 distinct students + 5 duplicate clicks (45 concurrent requests total)
  const danhSachReq = [
    ...Array.from({ length: 40 }, (_, i) =&gt; &#96;SE180&#36;{String(i + 1).padStart(3, '0')}&#96;),
    'SE180001', 'SE180002', 'SE180003', 'SE180004', 'SE180005',
  ];

  let okB = 0, hetChoB = 0, trungDonB = 0;
  const t0 = performance.now();
  await Promise.all(
    danhSachReq.map(async (sv) =&gt; {
      const kq = await redis.eval(LUA_GIU_CHO, 2, 'flash:LAB-IOT-01:SANG-T2:seats', 'flash:LAB-IOT-01:SANG-T2:users', sv);
      if (kq === -2) { trungDonB++; return; }
      if (kq === -1) { hetChoB++; return; }
      qTruSafe.run();
      qDatSafe.run(sv);
      okB++;
    })
  );
  const tongMsB = performance.now() - t0;

  const gheCuoiB = db.prepare("SELECT seats_left FROM rooms_safe WHERE code = 'LAB-IOT-01'").get().seats_left;
  const donCuoiB = db.prepare('SELECT count(*) AS c FROM bookings_safe').get().c;
  console.log('&#92;n[Cach B — San pham that: Redis Lua nguyen tu + CSDL CHECK (seats_left &gt;= 0) + UNIQUE]');
  console.log(&#96;  So cho thuc te: 5 | Tong request dong thoi (co 5 ban bam dup): &#36;{danhSachReq.length}&#96;);
  console.log(&#96;  201 Created: &#36;{okB} | 409 Het cho: &#36;{hetChoB} | 409 Dat trung: &#36;{trungDonB} | Thoi gian: &#36;{tongMsB.toFixed(1)} ms&#96;);
  console.log(&#96;  CSDL xac nhan -&gt; bookings_safe=&#36;{donCuoiB} dong | seats_left=&#36;{gheCuoiB} | Oversell: &#36;{donCuoiB - 5}&#96;);

  // --- PART C: Back-of-the-envelope peak-to-average estimate (explicit assumptions) ---
  const giaDinh = {
    sinhVienActive: 5000,
    luotXemNgayThuongMoiSv: 12,
    gioHoatDongNgay: 12,
    tyLeThamGiaMoCong: 0.40,
    requestMoiSvTrong60GiayDau: 6,
    heSoRetryKhiCham: 2.5,
  };
  const rpsThuong = (giaDinh.sinhVienActive * giaDinh.luotXemNgayThuongMoiSv) / (giaDinh.gioHoatDongNgay * 3600);
  const rpsDinhSach = (giaDinh.sinhVienActive * giaDinh.tyLeThamGiaMoCong * giaDinh.requestMoiSvTrong60GiayDau) / 60;
  const rpsDinhCoRetry = rpsDinhSach * giaDinh.heSoRetryKhiCham;

  console.log('&#92;n[Phep tinh uoc luong dinh/trung binh cho LabFlow (gia dinh 5.000 SV active)]');
  console.log(&#96;  Ngay thuong (12 req/SV trong 12h):        &#36;{rpsThuong.toFixed(2)} req/s&#96;);
  console.log(&#96;  Mo cong 60s dau (2.000 SV x 6 req):       &#36;{rpsDinhSach.toFixed(1)} req/s  (&#36;{(rpsDinhSach / rpsThuong).toFixed(0)}x ngay thuong)&#96;);
  console.log(&#96;  Neu cham gay bao F5/retry (x&#36;{giaDinh.heSoRetryKhiCham}):        &#36;{rpsDinhCoRetry.toFixed(1)} req/s  (&#36;{(rpsDinhCoRetry / rpsThuong).toFixed(0)}x ngay thuong)&#96;);
} finally {
  if (redis) redis.disconnect();
  if (redisSrv) await redisSrv.tat();
  db.close();
}</code></pre>

<div class="out">=== DEMO 2: NGAY MO DANG KY DAU KY (FLASH SALE) — TRANH CHAP PHONG HOT &amp; UOC LUONG DINH ===

[Cach A — Ngay tho: SELECT roi await roi UPDATE khong khoa, khong CHECK]
  So cho thuc te: 5 | Sinh vien cung bam: 40
  API tra 201 Created: 40 | Dong trong bookings_naive: 40 | seats_left con lai: -35
  =&gt; HAU QUA: dat lo (oversell) 35 sinh vien! Toi gio hoc se khong co may.

[Cach B — San pham that: Redis Lua nguyen tu + CSDL CHECK (seats_left &gt;= 0) + UNIQUE]
  So cho thuc te: 5 | Tong request dong thoi (co 5 ban bam dup): 45
  201 Created: 5 | 409 Het cho: 35 | 409 Dat trung: 5 | Thoi gian: 0.9 ms
  CSDL xac nhan -&gt; bookings_safe=5 dong | seats_left=0 | Oversell: 0

[Phep tinh uoc luong dinh/trung binh cho LabFlow (gia dinh 5.000 SV active)]
  Ngay thuong (12 req/SV trong 12h):        1.39 req/s
  Mo cong 60s dau (2.000 SV x 6 req):       200.0 req/s  (144x ngay thuong)
  Neu cham gay bao F5/retry (x2.5):        500.0 req/s  (360x ngay thuong)</div>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2), single run — your numbers will differ.</em> Pause on that calculation at the bottom: under completely reasonable campus assumptions (5,000 active students, 12 requests/day across 12 daytime hours, 40% logging in during the first 60 seconds with 6 requests each), traffic jumps from <strong>1.39 req/s</strong> to <strong>200.0 req/s</strong> (<strong>144×</strong> normal) — and if slow responses trigger a 2.5× F5/retry storm, it hits <strong>500.0 req/s</strong> (<strong>360×</strong> normal). Meanwhile, the Redis Lua gate settled all 45 concurrent requests in <strong>0.9 ms</strong> with <strong>0 oversells</strong> and <strong>0 duplicate bookings</strong>, letting only the 5 winners touch the database! Notice the trade-off: adding Redis Lua adds a second state layer that can drift out of sync — not only if Redis restarts, but far more commonly when Lua has already executed <code>DECR</code> and <code>SADD</code> and the subsequent database <code>INSERT</code>/<code>UPDATE</code> fails (timeout, connection drop, or app crash), leaving a “leaked seat” that nobody can book. In production you close that gap with three mechanisms: a <strong>compensating rollback</strong> (<code>INCR</code> the seat count and <code>SREM</code> the student from the set when the DB write fails), a <strong>TTL</strong> on reservation/hold keys so abandoned holds expire automatically, and a periodic <strong>reconciliation job</strong> that re-syncs Redis against PostgreSQL (studied in detail in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">Lesson 3.3</a>) — while <strong>always</strong> keeping <code>CHECK (seats_left &gt;= 0)</code> and <code>UNIQUE</code> in PostgreSQL as your final safety net.</p>

<p><strong>Production PostgreSQL schema reference</strong> (not executed separately here — requires PostgreSQL; the exact same <code>CHECK</code> and <code>UNIQUE</code> invariants ran in Demo 2 above, and the same token-boundary heuristic column scan ran in Demo 3 below):</p>
<pre><code class="language-sql">-- Production PostgreSQL guardrails for LabFlow (Chapters 4–7)
CREATE TABLE lab_rooms (
  code            text PRIMARY KEY,
  name            text NOT NULL,
  total_seats     int  NOT NULL CHECK (total_seats &gt; 0),
  available_seats int  NOT NULL CHECK (available_seats &gt;= 0 AND available_seats &lt;= total_seats)
);

CREATE TABLE lab_bookings (
  id           bigserial PRIMARY KEY,
  student_code text NOT NULL,
  room_code    text NOT NULL REFERENCES lab_rooms(code),
  slot_code    text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_code, room_code, slot_code)
);

-- Heuristic PII column inventory query on PostgreSQL (equivalent to Demo 3)
-- Note: token boundaries (^|_)...(_|$) prevent false positives on columns containing "ip"
-- such as description, zip, shipping, or recipient; still a heuristic — pair with manual &amp; content review.
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND column_name ~* '(^|_)(email|phone|cccd|full_name|address|birth|ip)(_|$)'
ORDER BY table_name, ordinal_position;</code></pre>

<div class="callout danger"><p><strong>Attacker’s angle — seat-sniping bots and double-borrow race exploits:</strong> On registration morning, you are not only defending against honest students hitting F5. A tech-savvy student (or external bot) can write a 10-line Node script sending 200 concurrent <code>POST /api/bookings</code> requests at 07:59:59.950 to grab every prime afternoon lab slot or exploit an unlocked <code>SELECT → UPDATE</code> window to borrow five ESP32 kits under one quota. <strong>Defenses:</strong> enforce per-account and per-IP rate limits at the edge (nginx/Cloudflare, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Lesson 3.2</a>), use atomic Redis Lua or PostgreSQL row locks + <code>UNIQUE</code> constraints so concurrent duplicates collapse into one booking, and log suspicious burst patterns for review.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — sizing servers for average daily traffic instead of the first 60 seconds.</strong> Looking at a monthly dashboard that says “LabFlow averages 1.4 req/s” tempts you to think a tiny un-cached Express app is plenty. Averages hide spikes: a 144× to 360× burst concentrated on one hot row will exhaust your database connections in seconds. You will learn how to forecast and pre-warm for scheduled peaks in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Lesson 2.1</a> and <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> (upcoming course).</p></div>

<h3>3. Where student personal data (PII) actually lives — and quietly leaks</h3>
<p>Ask most junior developers “where is student personal data stored?” and they point to one place: “in the <code>students</code> table in PostgreSQL.” That answer is dangerously incomplete. Personal data behaves like <strong>water spilled on a tiled floor</strong>: it starts in one table, then seeps into Redis caches, application logs, CSV files emailed to lecturers, nightly SQL backups, Sentry crash reports, developer laptops, and prompts sent to third-party AI APIs.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Primary database &amp; replicas (PostgreSQL)</div><div class="lz-nsub">Student code, full name, university email, phone number, national ID (CCCD) recorded for expensive kit loans, login IP, and free-text notes (<code>deposit_note</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">In-memory cache &amp; session store (Redis)</div><div class="lz-nsub">Teams often stuff the entire user profile JSON (email, phone, CCCD) into <code>session:*</code> keys instead of storing only an opaque <code>studentId</code> and <code>role</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Access logs, app logs &amp; crash trackers</div><div class="lz-nsub">One forgotten <code>console.log(req.body)</code> or <code>?token=...</code> in a URL copies passwords, JWTs, phone numbers, and CCCD into every log file and monitoring SaaS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">SQL backups, staging clones &amp; CSV exports</div><div class="lz-nsub">A plaintext <code>pg_dump</code> or a lecturer’s attendance CSV contains every single student record in one portable file — often copied to personal laptops or chat groups.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Third-party services (AI gateway, email, object storage)</div><div class="lz-nsub">Sending raw student names/IDs into external LLM prompts or uploading student ID photos to a misconfigured bucket exports personal data outside your server.</div></div></div>
</div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3 — Personal data in error reports</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Logs A–Z 16.3 — Never log secrets or PII</a>, and <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Web Security 9.1 — Security logging without leaks</a>: how to configure Sentry <code>sendDefaultPii: false</code>, pino/winston redaction, and nginx query masking. In this lesson we zoom out to a <strong>whole-system data map</strong> — auditing database schemas, Redis sessions, CSV exports, and SQL backups together before diving into encryption and least privilege later in Chapter 7.</p></div>

<p><strong>Why this matters legally (and not just technically):</strong> In Vietnam, personal data protection moved from Decree <strong>13/2023/NĐ-CP</strong> (effective 01/07/2023) to the <strong>Law on Personal Data Protection No. 91/2025/QH15</strong> and implementing <strong>Decree 356/2025/NĐ-CP</strong> (effective 01/01/2026, replacing Decree 13/2023), alongside <strong>Decree 330/2026/NĐ-CP</strong> on administrative sanctions. In Europe, <strong>GDPR Article 33</strong> requires notifying the supervisory authority within <strong>72 hours</strong> where feasible after becoming aware of a personal data breach. <em>(Disclaimer: this is operational engineering guidance, not legal advice; for exact breach-notification timelines and sensitive-data categories under Vietnam’s current rules, always read the official text of Decree 356/2025/NĐ-CP — covered in detail in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-5-phap-ly">Lesson 7.5</a> and the upcoming <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a> course.)</em> One operational rule applies under every jurisdiction: <strong>data you never collect cannot leak</strong> — if LabFlow does not genuinely need a student’s full 12-digit CCCD (a student card code plus last 4 digits suffices for lab verification), do not store it at all.</p>

<h4>Run it yourself — Demo 3: automated PII inventory &amp; leak scanner across DB, Redis, logs, CSV, and backups</h4>
<p><strong>Prerequisite:</strong> Uses <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>. Every name, phone number, email, and 12-digit ID below is 100% synthetic test data. Run it to inspect all four storage surfaces automatically:</p>

<pre><code class="language-javascript">// chay/vhl-0-2-labflow-van-hanh/03-ban-do-va-quet-du-lieu-ca-nhan.mjs
// Demo 3: Automatically inventory &amp; scan where student PII lives across LabFlow:
// (1) DB schema columns, (2) real Redis sessions via SCAN, (3) app log, CSV export, and SQL backup.
// All names, phone numbers, IDs, and emails below are synthetic lab data.
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 19836;
const TMP_DIR = path.resolve('tmp/vhl-0-2-pii-audit');

const timerThoat = setTimeout(() =&gt; {
  console.error('Het thoi gian chay demo 3 (20s)');
  process.exit(1);
}, 20000);
timerThoat.unref();

const db = new DatabaseSync(':memory:');
let redisSrv = null;
let redis = null;

try {
  redisSrv = await batRedisTam(REDIS_PORT);
  redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  db.exec(&#96;
    CREATE TABLE students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_code TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      cccd_number TEXT,
      last_login_ip TEXT
    );
    CREATE TABLE equipment_loans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER REFERENCES students(id),
      sku TEXT NOT NULL,
      deposit_note TEXT,
      borrower_phone TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE lab_rooms (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      seats INTEGER NOT NULL
    );
    INSERT INTO students (student_code, full_name, email, phone, cccd_number, last_login_ip) VALUES
      ('SE180001', 'Nguyen Van Gia', 'gia.nv@fpt.edu.vn', '0912000001', '001204000001', '10.20.30.41'),
      ('SE180002', 'Tran Thi Mau', 'mau.tt@fpt.edu.vn', '0983000002', '079204000002', '10.20.30.42');
    INSERT INTO lab_rooms VALUES ('LAB-IOT-01', 'Phong IoT', 30);
    INSERT INTO equipment_loans (student_id, sku, deposit_note, borrower_phone) VALUES
      (1, 'KIT-RPI5', 'Giu the SV, CCCD 001204000001', '0912000001');
  &#96;);

  // Two Redis sessions: one clean (minimal ID), one over-stuffed with raw PII
  await redis.set('session:good_9a1b', JSON.stringify({ studentId: 1, role: 'student' }), 'EX', 1800);
  await redis.set(
    'session:bad_7c2d',
    JSON.stringify({ studentId: 2, fullName: 'Tran Thi Mau', email: 'mau.tt@fpt.edu.vn', phone: '0983000002', cccd: '079204000002' }),
    'EX',
    1800
  );

  // Three external files where PII routinely leaks
  fs.writeFileSync(
    path.join(TMP_DIR, 'app.log'),
    [
      '2026-09-07T08:00:01Z INFO login ok studentId=1',
      '2026-09-07T08:00:02Z WARN borrow fail url=/api/borrow?token=eyJhbGciOiJIUzI1NiJ9.GIA body={"phone":"0912000001","cccd":"001204000001"}',
      '2026-09-07T08:00:05Z INFO room booked studentId=2 room=LAB-IOT-01',
    ].join('&#92;n')
  );
  fs.writeFileSync(
    path.join(TMP_DIR, 'export-giang-vien.csv'),
    'student_code,full_name,email,phone,cccd_number&#92;nSE180001,Nguyen Van Gia,gia.nv@fpt.edu.vn,0912000001,001204000001&#92;n'
  );
  const svRows = db.prepare('SELECT student_code, full_name, email, phone, cccd_number, last_login_ip FROM students').all();
  const loanRows = db.prepare('SELECT student_id, sku, deposit_note, borrower_phone FROM equipment_loans').all();
  const dumpLines = [
    ...svRows.map(
      (s) =&gt; &#96;INSERT INTO students VALUES ('&#36;{s.student_code}','&#36;{s.full_name}','&#36;{s.email}','&#36;{s.phone}','&#36;{s.cccd_number}','&#36;{s.last_login_ip}');&#96;
    ),
    ...loanRows.map(
      (l) =&gt; &#96;INSERT INTO equipment_loans VALUES (&#36;{l.student_id},'&#36;{l.sku}','&#36;{l.deposit_note}','&#36;{l.borrower_phone}');&#96;
    ),
  ];
  fs.writeFileSync(path.join(TMP_DIR, 'labflow-backup.sql'), dumpLines.join('&#92;n') + '&#92;n');

  console.log('=== DEMO 3: KIEM KE &amp; QUET TU DONG DU LIEU CA NHAN (PII) TREN LABFLOW ===');

  // --- SCAN 1: Inspect database schema columns automatically (token-boundary heuristic) ---
  // Using (^|_)...(_|$) avoids false positives on columns like description, zip, shipping, recipient
  const piiColRegex = /(^|_)(email|phone|cccd|full_name|address|birth|ip)(_|$)/i;
  const bang = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();

  console.log('&#92;n[1. CSDL — Tu dong kiem ke cot PII tu luoc do bang (heuristic theo ten cot)]');
  let soCotPii = 0;
  for (const { name } of bang) {
    const cols = db.prepare(&#96;PRAGMA table_info(&#36;{name})&#96;).all();
    for (const c of cols) {
      const full = &#96;&#36;{name}.&#36;{c.name}&#96;;
      if (piiColRegex.test(c.name)) {
        soCotPii++;
        // Lesson-assigned engineering risk label, NOT a legal "sensitive data" classification
        const muc = /cccd/i.test(c.name) ? 'RUI RO CAO (do bai tu gan)' : 'THONG THUONG (do bai tu gan)';
        console.log(&#96;  - &#36;{full.padEnd(32)} (&#36;{c.type.padEnd(8)}) =&gt; Muc: &#36;{muc}&#96;);
      }
    }
  }
  console.log(&#96;  Tong cot nghi chua PII trong CSDL: &#36;{soCotPii} cot&#96;);
  console.log('  Luu y: Nhan muc rui ro do bai tu gan de uu tien bao ve, KHONG phai phan loai phap ly.');

  // --- SCAN 2: Scan Redis session keys with non-blocking SCAN ---
  console.log('&#92;n[2. Redis — Quet khoa session:* phat hien luu thua PII]');
  const keys = [];
  let cursor = '0';
  do {
    const [next, batch] = await redis.scan(cursor, 'MATCH', 'session:*', 'COUNT', 100);
    cursor = next;
    keys.push(...batch);
  } while (cursor !== '0');

  for (const k of keys.sort()) {
    const raw = await redis.get(k);
    const hasEmail = /[&#92;w.-]+@[&#92;w.-]+&#92;.&#92;w+/.test(raw);
    const hasCccd = /&#92;b0&#92;d{11}&#92;b/.test(raw);
    const hasPhone = /&#92;b0[35789]&#92;d{8}&#92;b/.test(raw);
    const canhBao = [hasEmail &amp;&amp; 'email', hasPhone &amp;&amp; 'phone', hasCccd &amp;&amp; 'cccd'].filter(Boolean);
    console.log(&#96;  - &#36;{k.padEnd(18)} =&gt; &#36;{canhBao.length ? 'CANH BAO luu thua: ' + canhBao.join(', ') : 'SACH (chi chua studentId + role)'}&#96;);
  }

  // --- SCAN 3: Scan log, lecturer CSV export, and SQL backup ---
  const LUAT = [
    { ten: 'CCCD_12_SO', re: /&#92;b0[0-9]{11}&#92;b/g },
    { ten: 'SDT_VN', re: /&#92;b0(?:3|5|7|8|9)[0-9]{8}&#92;b/g },
    { ten: 'EMAIL', re: /&#92;b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+&#92;.[A-Za-z]{2,}&#92;b/g },
    { ten: 'JWT_TOKEN', re: /&#92;beyJ[A-Za-z0-9_-]{8,}&#92;.[A-Za-z0-9_-]+/g },
  ];

  console.log('&#92;n[3. Tep ngoai CSDL — Quet log, CSV xuat cho giang vien, va ban sao luu SQL]');
  for (const tenTep of ['app.log', 'export-giang-vien.csv', 'labflow-backup.sql']) {
    const noiDung = fs.readFileSync(path.join(TMP_DIR, tenTep), 'utf8');
    const ketQua = [];
    for (const l of LUAT) {
      const m = noiDung.match(l.re);
      if (m?.length) ketQua.push(&#96;&#36;{l.ten}=&#36;{m.length}&#96;);
    }
    console.log(&#96;  - &#36;{tenTep.padEnd(24)} =&gt; &#36;{ketQua.length ? 'PHAT HIEN: ' + ketQua.join(', ') : 'SACH'}&#96;);
  }
} finally {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  if (redis) redis.disconnect();
  if (redisSrv) await redisSrv.tat();
  db.close();
}</code></pre>

<div class="out">=== DEMO 3: KIEM KE &amp; QUET TU DONG DU LIEU CA NHAN (PII) TREN LABFLOW ===

[1. CSDL — Tu dong kiem ke cot PII tu luoc do bang (heuristic theo ten cot)]
  - equipment_loans.borrower_phone   (TEXT    ) =&gt; Muc: THONG THUONG (do bai tu gan)
  - students.full_name               (TEXT    ) =&gt; Muc: THONG THUONG (do bai tu gan)
  - students.email                   (TEXT    ) =&gt; Muc: THONG THUONG (do bai tu gan)
  - students.phone                   (TEXT    ) =&gt; Muc: THONG THUONG (do bai tu gan)
  - students.cccd_number             (TEXT    ) =&gt; Muc: RUI RO CAO (do bai tu gan)
  - students.last_login_ip           (TEXT    ) =&gt; Muc: THONG THUONG (do bai tu gan)
  Tong cot nghi chua PII trong CSDL: 6 cot
  Luu y: Nhan muc rui ro do bai tu gan de uu tien bao ve, KHONG phai phan loai phap ly.

[2. Redis — Quet khoa session:* phat hien luu thua PII]
  - session:bad_7c2d   =&gt; CANH BAO luu thua: email, phone, cccd
  - session:good_9a1b  =&gt; SACH (chi chua studentId + role)

[3. Tep ngoai CSDL — Quet log, CSV xuat cho giang vien, va ban sao luu SQL]
  - app.log                  =&gt; PHAT HIEN: CCCD_12_SO=1, SDT_VN=1, JWT_TOKEN=1
  - export-giang-vien.csv    =&gt; PHAT HIEN: CCCD_12_SO=1, SDT_VN=1, EMAIL=1
  - labflow-backup.sql       =&gt; PHAT HIEN: CCCD_12_SO=3, SDT_VN=3, EMAIL=2</div>

<p><em>Measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2), single run.</em> Note that the <code>RUI RO CAO (do bai tu gan)</code> (“HIGH RISK — lesson-assigned”) tag on <code>cccd_number</code> is strictly an internal engineering priority chosen by this lesson, <strong>not</strong> a statutory legal classification (always verify legal categories in the official text of Decree 356/2025/NĐ-CP), and the column-name regex is only a heuristic starting point. Now look closely at the last line of Demo 3 — there is a subtle operational shock hidden right in plain sight:</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — free-text columns hide PII that column-name scanners completely miss!</strong> We only inserted <strong>two</strong> students, yet <code>labflow-backup.sql</code> contained <strong>three</strong> 12-digit CCCD numbers (<code>CCCD_12_SO=3</code>). Where did the third one come from? From <code>equipment_loans.deposit_note</code> (<code>"Giu the SV, CCCD 001204000001"</code>) — an innocent-looking notes column that the schema name scanner skipped because its name did not say <code>cccd</code>! In real companies, support tickets, order notes, and chat boxes are the #1 shadow repository of leaked citizen IDs and phone numbers. Always pair schema audits with content scanning, clear staff policies (“never paste CCCD into note fields”), and backup encryption (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">Chapter 7</a>).</p></div>

<div class="callout danger"><p><strong>Attacker’s angle — why leaked backups and unprotected CSV links are goldmines:</strong> Attackers rarely bother hacking a live login form when they can find a misconfigured backup bucket, an unauthenticated export link like <code>/exports/export-giang-vien.csv</code> (IDOR), or a leaked staging dump containing thousands of real student names, university emails, phone numbers, and CCCDs. That exact combination fuels targeted phishing calls impersonating university staff or banks. <strong>Defenses:</strong> never expose export files on public URLs (stream behind role-checked auth with audit logs), encrypt backups at rest with keys stored outside the database, anonymize every staging dump, and keep dev/test credentials strictly isolated from production (remember the 10/10/2026 <code>cuongthai.com</code> incident where dev tests ran with live R2 keys and real email).</p></div>

<h3>4. The Risk Matrix: Probability × Impact — deciding what hurts most</h3>
<p>You are one student or a small 3-person backend team with limited hours and limited server budget. You <strong>cannot</strong> engineer 99.999% uptime, multi-region failover, and hardware security modules for every feature on Day 1. Trying to protect everything equally guarantees you under-protect the thing that will actually kill your product. Instead, operations teams score every failure mode on a <strong>Risk Matrix (Probability × Impact)</strong> from 1 to 5:</p>

<ul>
  <li><strong>Probability (1–5):</strong> 1 = rare (once in several years), 2 = uncommon but documented in the industry, 3 = likely (once or twice a year), 4 = frequent (every semester peak or major release if unguarded), 5 = almost certain on every peak or deploy.</li>
  <li><strong>Impact (1–5):</strong> 1 = minor cosmetic glitch, 2 = slow/broken secondary feature with a workaround or safe delay (such as <code>R09</code> and <code>R10</code>), 3 = temporary degradation of an important Tier 1 feature or a subset of users, 4 = Tier 0 outage blocking core users, 5 = permanent data loss, mass personal-data breach, or legal/trust catastrophe.</li>
  <li><strong>Priority buckets (Score = Probability × Impact, 1–25):</strong>
    <strong>P0-CRITICAL (<code>P0-KHAN</code>):</strong> Score <strong>&ge; 15</strong> <em>or</em> <strong>Impact = 5</strong> (blocks go-live) ·
    <strong>P1-HIGH (<code>P1-CAO</code>):</strong> Score <strong>9–14</strong> (schedule this quarter) ·
    <strong>P2-WATCH (<code>P2-THEO-DOI</code>):</strong> Score <strong>&lt; 9</strong> (monitor and attach a cheap kill switch).
    Why the <strong>Impact = 5 override</strong>? Even when Probability is only 2/5 (score 10), an Impact=5 event can destroy the product in a single hit — ask <strong>GitLab.com (31/01/2017)</strong>, where a rare chain of spam load, lagging replica, wrong-host deletion, and broken backups cost roughly six hours of production data; or <strong>Cloudflare (18/11/2025)</strong>, where a single oversized Bot Management feature file exceeding the 200-feature pre-allocation limit triggered a global 5xx outage.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">List concrete failure modes</span><span class="lz-d">Draw from real incidents (<code>cuongthai.com</code>, GitLab, Cloudflare, Ticketmaster) and your own Tier 0 journeys.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Score Probability × Impact</span><span class="lz-d">Rate 1–5 honestly; apply the Impact=5 override so catastrophic low-probability risks never get buried.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Bucket into P0 / P1 / P2</span><span class="lz-d">P0 blocks go-live; P1 is scheduled this quarter; P2 gets monitoring and a cheap kill switch instead of over-engineering.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Map each P0 to a concrete drill</span><span class="lz-d">Every P0 row maps directly to a timed hands-on defense in Chapters 1–13 — never just a slide deck.</span></div>
</div>

<h4>Run it yourself — Demo 4: compute LabFlow’s prioritized Risk Matrix in code</h4>
<p>This pure Node.js script requires no external tools — run it directly and inspect how the scoring rule and Impact=5 override rank ten real LabFlow failure modes:</p>

<pre><code class="language-javascript">// chay/vhl-0-2-labflow-van-hanh/04-bang-rui-ro-xac-suat-thiet-hai.mjs
// Demo 4: LabFlow operational Risk Matrix — Probability x Impact + Impact=5 override.
// Scores 1..5 are maintained periodically by the ops team based on real incidents &amp; architecture.

const ruiRo = [
  {
    id: 'R01',
    ten: 'Sap API luc mo dang ky dau ky (bao F5 + retry)',
    hanhTrinh: 'Dat phong &amp; Dang nhap (Tier 0)',
    xacSuat: 4, thietHai: 4, chuongHoc: 'Ch 2, Ch 3',
    bienPhap: 'Cache nhieu tang + bo tai 503 som + tat Tier 2 + pre-warm',
  },
  {
    id: 'R02',
    ten: 'Lo du lieu ca nhan SV (CCCD/SDT trong backup/log/CSV)',
    hanhTrinh: 'Toan he thong (PII)',
    xacSuat: 3, thietHai: 5, chuongHoc: 'Ch 7, Ch 8',
    bienPhap: 'Khong luu CCCD tho, che log, ma hoa cot &amp; backup, an danh staging',
  },
  {
    id: 'R03',
    ten: 'Mat du lieu CSDL (xoa nham bang / hong dia, backup loi)',
    hanhTrinh: 'Dat phong &amp; Muon thiet bi (Tier 0)',
    xacSuat: 2, thietHai: 5, chuongHoc: 'Ch 5, Ch 6',
    bienPhap: 'Streaming replica + WAL archiving (PITR) + dien tap khoi phuc bam gio',
  },
  {
    id: 'R04',
    ten: 'Oversell phong lab / am ton kho thiet bi do race condition',
    hanhTrinh: 'Dat phong &amp; Muon thiet bi (Tier 0)',
    xacSuat: 4, thietHai: 4, chuongHoc: 'Ch 3, Ch 5',
    bienPhap: 'Giu cho nguyen tu Redis Lua + PG CHECK (&gt;= 0) + UNIQUE',
  },
  {
    id: 'R05',
    ten: 'Deploy / migration khoa bang lam 502 giua gio cao diem',
    hanhTrinh: 'Toan bo API (Tier 0)',
    xacSuat: 4, thietHai: 4, chuongHoc: 'Ch 4',
    bienPhap: 'Dong bang deploy gio cao diem + smoke test + canary + lock_timeout',
  },
  {
    id: 'R06',
    ten: 'Dev chay nham khoa production (ghi rac R2 / gui email that)',
    hanhTrinh: 'Luu tru &amp; Thong bao',
    xacSuat: 3, thietHai: 4, chuongHoc: 'Ch 7, Ch 8',
    bienPhap: 'Tach han tai khoan dev/prod + hop cat tu bat ngoai production',
  },
  {
    id: 'R07',
    ten: 'Dia may chu day (log/build cache) lam PG dung ghi',
    hanhTrinh: 'CSDL chinh (Tier 0)',
    xacSuat: 3, thietHai: 4, chuongHoc: 'Ch 5, Ch 9',
    bienPhap: 'Build anh Docker ngoai VPS + cron don dia + canh bao nguong 80%',
  },
  {
    id: 'R08',
    ten: 'Redis sap hoac mat ket noi giua gio cao diem',
    hanhTrinh: 'Doc danh sach &amp; Phien',
    xacSuat: 3, thietHai: 3, chuongHoc: 'Ch 1, 3, 11',
    bienPhap: 'Timeout ngan + singleflight chong giam dap + bo tai som',
  },
  {
    id: 'R09',
    ten: 'Tro ly AI ben thu ba cham &gt; 100s gay loi Cloudflare 524',
    hanhTrinh: 'Tro ly AI (Tier 2)',
    xacSuat: 4, thietHai: 2, chuongHoc: 'Ch 1, Ch 3',
    bienPhap: 'Tach cong AI + stream/hang doi nen + cong tac tat nhanh',
  },
  {
    id: 'R10',
    ten: 'Bao cao thong ke giang vien xuat cham 15 giay',
    hanhTrinh: 'Bao cao (Tier 2)',
    xacSuat: 3, thietHai: 2, chuongHoc: 'Ch 5, Ch 3',
    bienPhap: 'Chay tren read replica hoac job nen, tat tam trong 30 phut mo cong',
  },
];

function xepMuc(diem, thietHai) {
  if (diem &gt;= 15 || thietHai === 5) return 'P0-KHAN';
  if (diem &gt;= 9) return 'P1-CAO';
  return 'P2-THEO-DOI';
}

const daXep = ruiRo
  .map((r) =&gt; ({ ...r, diem: r.xacSuat * r.thietHai, muc: xepMuc(r.xacSuat * r.thietHai, r.thietHai) }))
  .sort((a, b) =&gt; b.diem - a.diem || b.thietHai - a.thietHai);

console.log('=== DEMO 4: BANG RUI RO VAN HANH LABFLOW (XAC SUAT x THIET HAI) ===');
console.log('ID  | XacSuat | ThietHai | Diem | Muc         | Chuong      | Rui ro');
console.log('----+---------+----------+------+-------------+-------------+---------------------------------------------------------');
for (const r of daXep) {
  console.log(
    &#96;&#36;{r.id} |    &#36;{r.xacSuat}/5  |    &#36;{r.thietHai}/5   |  &#36;{String(r.diem).padStart(2)}  | &#36;{r.muc.padEnd(11)} | &#36;{r.chuongHoc.padEnd(11)} | &#36;{r.ten}&#96;
  );
}

const p0 = daXep.filter((r) =&gt; r.muc === 'P0-KHAN');
const p1 = daXep.filter((r) =&gt; r.muc === 'P1-CAO');
const p2 = daXep.filter((r) =&gt; r.muc === 'P2-THEO-DOI');
console.log(&#96;&#92;nTong ket uu tien: P0-KHAN=&#36;{p0.length} (phai chan truoc go-live) | P1-CAO=&#36;{p1.length} | P2-THEO-DOI=&#36;{p2.length}&#96;);
console.log('Nhan xet: R03 (mat CSDL) chi co XacSuat=2/5 nhung ThietHai=5/5 (diem 10) van ep len P0-KHAN — vi mot lan xay ra la mat san pham.');</code></pre>

<div class="out">=== DEMO 4: BANG RUI RO VAN HANH LABFLOW (XAC SUAT x THIET HAI) ===
ID  | XacSuat | ThietHai | Diem | Muc         | Chuong      | Rui ro
----+---------+----------+------+-------------+-------------+---------------------------------------------------------
R01 |    4/5  |    4/5   |  16  | P0-KHAN     | Ch 2, Ch 3  | Sap API luc mo dang ky dau ky (bao F5 + retry)
R04 |    4/5  |    4/5   |  16  | P0-KHAN     | Ch 3, Ch 5  | Oversell phong lab / am ton kho thiet bi do race condition
R05 |    4/5  |    4/5   |  16  | P0-KHAN     | Ch 4        | Deploy / migration khoa bang lam 502 giua gio cao diem
R02 |    3/5  |    5/5   |  15  | P0-KHAN     | Ch 7, Ch 8  | Lo du lieu ca nhan SV (CCCD/SDT trong backup/log/CSV)
R06 |    3/5  |    4/5   |  12  | P1-CAO      | Ch 7, Ch 8  | Dev chay nham khoa production (ghi rac R2 / gui email that)
R07 |    3/5  |    4/5   |  12  | P1-CAO      | Ch 5, Ch 9  | Dia may chu day (log/build cache) lam PG dung ghi
R03 |    2/5  |    5/5   |  10  | P0-KHAN     | Ch 5, Ch 6  | Mat du lieu CSDL (xoa nham bang / hong dia, backup loi)
R08 |    3/5  |    3/5   |   9  | P1-CAO      | Ch 1, 3, 11 | Redis sap hoac mat ket noi giua gio cao diem
R09 |    4/5  |    2/5   |   8  | P2-THEO-DOI | Ch 1, Ch 3  | Tro ly AI ben thu ba cham &gt; 100s gay loi Cloudflare 524
R10 |    3/5  |    2/5   |   6  | P2-THEO-DOI | Ch 5, Ch 3  | Bao cao thong ke giang vien xuat cham 15 giay

Tong ket uu tien: P0-KHAN=5 (phai chan truoc go-live) | P1-CAO=3 | P2-THEO-DOI=2
Nhan xet: R03 (mat CSDL) chi co XacSuat=2/5 nhung ThietHai=5/5 (diem 10) van ep len P0-KHAN — vi mot lan xay ra la mat san pham.</div>

<p>Notice the clear trade-off this matrix buys you: <code>R09</code> (AI assistant timing out past Cloudflare’s ~100–125 s window) happens frequently (<code>4/5</code>), yet its impact is only <code>2/5</code> <em>because</em> we decoupled it from Tier 0! So you do <strong>not</strong> spend three weeks building a complex multi-region AI failover cluster before fixing <code>R02</code> (leaking CCCDs) and <code>R03</code> (untested PostgreSQL backups). You will review security threat modeling more deeply in the upcoming <a href="/courses/threat-modeling">Threat Modeling &amp; Secure Design</a> course, and build the full LabFlow registration-day readiness pack in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Lesson 13.1</a>.</p>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>Production Readiness Review (PRR):</strong> At many companies, before a new service or major feature goes live, a PRR is typically a concise 1–2 page checklist covering: the Tier 0/1/2 journey list, expected peak-to-average load, a personal-data inventory, and the top 5–10 risks with clear owners.</li>
  <li><strong>Data Processing Register (ROPA — Record of Processing Activities):</strong> Every backend team maintains a living table (often generated automatically from database migrations in CI, just like Demo 3) stating what personal data is stored, why it is needed, who has access, and when it gets deleted.</li>
  <li><strong>Quarterly Risk &amp; Peak Review:</strong> A risk matrix is never “write once and forget”. After every semester opening, Black Friday, or production outage, the team re-scores Probability and Impact — for instance, after <code>cuongthai.com</code> hit <code>no space left on device</code> on 18/08/2026 and dev-on-prod keys on 10/10/2026, both risks jumped in priority until automated disk cleanup and non-prod sandboxing were shipped.</li>
  <li><strong>Explicit Non-Goals (what you intentionally allow to degrade):</strong> Product managers and engineers agree in writing <em>before</em> the peak that lecturer reports and AI summaries may return <code>503</code> during the 30-minute registration window — so no engineer hesitates to flip the kill switch when traffic surges.</li>
</ul>

<h3>🧯 If it breaks during peak traffic</h3>
<p><strong>Scenario:</strong> It is 08:03 on semester registration day on LabFlow. Thousands of students are booking labs; p99 latency on <code>POST /api/bookings</code> jumps past 2 seconds, lecturers complain that semester export CSVs are spinning, and someone spots a suspicious <code>500</code> log line containing student phone numbers.</p>
<ol>
  <li><strong>Protect Tier 0 immediately (first 60 seconds):</strong> Flip the kill switch on Tier 2 endpoints (<code>/api/reports/heavy</code>, AI assistant) so they fail fast with <code>503</code> — just as Demo 1 proved, this frees CPU and database connections for login, booking, and equipment loans immediately.</li>
  <li><strong>Verify zero oversell on hot rooms:</strong> Run a quick read-only check on <code>lab_rooms</code> (<code>available_seats &lt; 0</code>) and <code>lab_bookings</code> duplicates; confirm Redis Lua / database constraints are holding so you are not corrupting live inventory while fighting latency.</li>
  <li><strong>Freeze all deploys and migrations:</strong> Announce in the team channel that no code deploy, schema change, or manual SQL script runs during the peak window (preventing a repeat of the 03/07/2026 deploy race or 18/08/2026 502 outage on <code>cuongthai.com</code>).</li>
  <li><strong>Contain the PII log leak without restarting blindly:</strong> Do not wipe the server or panic-restart the database. Stop verbose debug logging via dynamic config (or mute the noisy log route), note the exact timestamp window of affected log lines so you can purge/redact them cleanly right after the peak, and check whether any active session tokens leaked (revoke leaked tokens immediately).</li>
  <li><strong>Record timeline &amp; follow up after the peak:</strong> Once traffic settles (say 08:45), re-enable Tier 2 gradually, update your Risk Matrix with real measured numbers, and follow the full human response workflow (covered in the upcoming <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> course).</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] “Your app has 30 API endpoints and traffic spikes 100× during registration. Where do you start?”</strong>
    <br><em>Sample answer:</em> First classify endpoints by Critical User Journeys into Tier 0 (login, booking, checkout), Tier 1 (cached listings), and Tier 2 (heavy reports, AI). Protect Tier 0 by shedding/pausing Tier 2 with fast <code>503</code>, caching hot reads in Redis, and enforcing atomic updates + database constraints on hot rows.
    <br><em>Follow-up “why”:</em> “Why return <code>503</code> on reports instead of letting them wait in a queue?” — Because slow queries still occupy DB connections/CPU and push Tier 0 p99 from milliseconds to seconds (as measured in Demo 1).
    <br><em>Common mistake:</em> Saying “just buy a bigger server” without identifying which journey matters most or fixing hot-row race conditions.</li>
  <li><strong>[Intern / Fresher] “How do you prevent overselling when 500 users click ‘Book’ on the last 5 seats at the exact same millisecond?”</strong>
    <br><em>Sample answer:</em> Never use separate <code>SELECT</code> then <code>UPDATE</code> in app code. Use an atomic gate (such as a Redis Lua script checking quota + duplicate user in one step, or PostgreSQL atomic <code>UPDATE ... WHERE seats &gt; 0 RETURNING ...</code> / row lock) backed by database <code>CHECK (seats &gt;= 0)</code> and <code>UNIQUE</code> constraints as a second defense layer.
    <br><em>Follow-up “why”:</em> “If Redis Lua is already atomic, why still add <code>CHECK</code> and <code>UNIQUE</code> in PostgreSQL?” — Because Redis can restart, lose in-memory state, or be bypassed by another script/admin tool; the database is the final source of truth.
    <br><em>Common mistake:</em> Relying only on disabling the frontend button with JavaScript (trivially bypassed by curl, bots, or double tabs).</li>
  <li><strong>[1–2 years] “Where does personal data leak in a typical Node.js + PostgreSQL + Redis backend besides the <code>users</code> table?”</strong>
    <br><em>Sample answer:</em> At least four shadow places: over-stuffed Redis sessions, unredacted app/nginx/Sentry logs (especially query strings and <code>req.body</code>), plaintext SQL backups &amp; lecturer CSV exports copied to laptops, and free-text note columns or third-party AI prompts.
    <br><em>Follow-up “why”:</em> “Why isn’t scanning column names like <code>email</code>/<code>phone</code> enough?” — Because staff and users paste IDs and phone numbers into free-text fields like <code>deposit_note</code>, which only content/pattern scanning catches.
    <br><em>Common mistake:</em> Answering “we use HTTPS so user data is safe” (HTTPS only protects data in transit, not logs, backups, Redis, or CSV exports).</li>
  <li><strong>[3+ years] “In Demo 4’s Risk Matrix (Probability × Impact), database loss (<code>R03</code>) scores only 2×5=10 — lower than dev-on-prod keys (<code>R06</code>, 3×4=12) or a frequent AI failure scored at 4×3=12. Why is <code>R03</code> still promoted to P0 ahead of them?”</strong>
    <br><em>Sample answer:</em> Risk scoring is not linear at the existential extreme: Impact=5 events represent irreversible damage (losing production data permanently or a mass PII breach) that can end the product after a single occurrence, as GitLab 2017 demonstrated. That is why the Risk Matrix uses an explicit <strong>Impact = 5 override</strong> to promote <code>R03</code> (2×5=10) into P0-CRITICAL ahead of P1 items with higher raw scores like <code>R06</code> (3×4=12) or a 4×3=12 feature issue. Meanwhile, decoupling AI into Tier 2 with a kill switch drops its impact from 3 to 2 (<code>R09</code> = 4×2=8), freeing sprint capacity for P0 existential risks first.
    <br><em>Follow-up “why”:</em> “When would you revisit that priority?” — If a P1 risk’s probability rises enough to trigger repeated Tier 0 outages (e.g., disk full <code>R07</code> reaching 4×4=16) or if AI becomes a paid Tier 0 core journey.
    <br><em>Common mistake:</em> Sorting mechanically by raw multiplication (<code>12 &gt; 10</code>) without an existential-impact override, leaving backups untested until a catastrophic loss happens.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/vhl-0-2-labflow-van-hanh/01-ba-hanh-trinh-va-do-tre.mjs</code> on your machine, then change <code>x &lt; 1200000</code> in <code>qBaoCaoNang</code> to <code>x &lt; 2400000</code> and compare how much higher Tier 0 <code>p99</code> climbs in Scenario 2 vs Scenario 3.</li>
    <li>Open <code>chay/vhl-0-2-labflow-van-hanh/02-dinh-dang-ky-flash-sale-tranh-chap.mjs</code>, add a second hot resource (<code>KIT-ESP32</code> with 3 kits) to Part B using the same <code>LUA_GIU_CHO</code> pattern, and update <code>giaDinh.sinhVienActive</code> to <code>15000</code> to recalculate the peak-to-average ratio.</li>
    <li>Open <code>chay/vhl-0-2-labflow-van-hanh/03-ban-do-va-quet-du-lieu-ca-nhan.mjs</code>, fix <code>session:bad_7c2d</code> so it stores only <code>{ studentId: 2, role: 'student' }</code>, remove the raw CCCD from <code>deposit_note</code>, and add a new regex rule for <code>deposit_note</code> content scanning directly inside SQLite before exporting.</li>
    <li>Open <code>chay/vhl-0-2-labflow-van-hanh/04-bang-rui-ro-xac-suat-thiet-hai.mjs</code> and add two real risks from your own capstone project (or <code>cuongthai.com</code>), then verify how <code>xepMuc</code> classifies them into <code>P0-KHAN</code>, <code>P1-CAO</code>, or <code>P2-THEO-DOI</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Demo 1 shows Tier 0 <code>p99</code> dropping by at least 10× when <code>/api/reports/heavy</code> returns <code>503</code>; Demo 2 finishes with <code>Oversell: 0</code> for both room and kit; Demo 3 reports <code>SACH</code> on both Redis sessions and only <code>CCCD_12_SO=2</code> in <code>labflow-backup.sql</code>; and Demo 4 prints 12 sorted risks cleanly. Next step: apply all of Section 0 in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-3-lab">Lesson 0.3 — 🧪 Lab 0 &amp; Project Milestone 0</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Critical User Journey (CUJ)</span><span class="v">An end-to-end user task whose failure directly blocks the core purpose of the product (e.g., sign in, book lab, borrow kit).</span></div>
  <div class="kv"><span class="k">Service Tier (Tier 0 / 1 / 2)</span><span class="v">Priority classification that decides which features get strict protection and which get paused first under overload.</span></div>
  <div class="kv"><span class="k">Peak-to-Average Ratio</span><span class="v">Peak traffic divided by baseline average traffic — reveals why sizing for daily averages fails on registration day.</span></div>
  <div class="kv"><span class="k">Hot-Row Contention</span><span class="v">Many concurrent writes competing for the exact same database row (e.g., the last 5 seats of one popular lab room).</span></div>
  <div class="kv"><span class="k">Oversell</span><span class="v">Confirming more bookings or equipment loans than physically exist because read-and-write steps were not atomic.</span></div>
  <div class="kv"><span class="k">PII (Personally Identifiable Information)</span><span class="v">Any data that identifies or can be linked to a real person (name, student ID, email, phone, CCCD, login IP).</span></div>
  <div class="kv"><span class="k">Data Inventory (Data Map)</span><span class="v">A living record of every table, cache, log, backup, export, and third party holding personal data.</span></div>
  <div class="kv"><span class="k">Risk Matrix (Probability × Impact)</span><span class="v">A scoring table ranking failure modes so teams fix existential P0 risks before spending time on low-impact annoyances.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Not all endpoints are equal: separate LabFlow into <strong>Tier 0</strong> (sign-in, room booking, equipment borrow), <strong>Tier 1</strong> (cached listings/notifications), and <strong>Tier 2</strong> (heavy reports, AI assistant) — pausing Tier 2 with fast <code>503</code> rescued Tier 0 p99 from <strong>691.9 ms</strong> back to <strong>1.6 ms</strong> in Demo 1.</li>
  <li>Semester registration day behaves like a flash sale: traffic can jump over <strong>144×–360×</strong> normal on a single hot row, turning naive <code>SELECT → UPDATE</code> code into instant oversells (40 bookings for 5 seats) unless guarded by atomic Redis Lua + PostgreSQL <code>CHECK</code>/<code>UNIQUE</code> constraints.</li>
  <li>Student personal data never stays inside one database table — it spreads into Redis sessions, logs, lecturer CSVs, SQL backups, and free-text notes (<code>deposit_note</code>), so you must automate both schema and content auditing.</li>
  <li>Collect the minimum personal data required (do not store raw 12-digit CCCDs unless strictly necessary) and follow Vietnam’s personal data rules (Law 91/2025/QH15 &amp; Decree 356/2025/NĐ-CP) by consulting the official legal texts.</li>
  <li>A <strong>Risk Matrix (Probability × Impact)</strong> with an <strong>Impact = 5 override</strong> focuses limited engineering time on the five P0 failure modes that can actually kill LabFlow — peak collapse, oversell, unsafe deploys, PII leaks, and untested database backups.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Table of Contents</span><span class="lc-sub">Foundational guide on framing reliability around Critical User Journeys, service tiers, and managing risk quantitatively.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">How user-facing journeys translate into measurable SLIs and actionable alerts (preparing you directly for Chapter 1).</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Production checklists for workload isolation, load shedding, failure-mode analysis, and handling scheduled demand spikes.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for <code>CHECK</code> and <code>UNIQUE</code> table constraints, concurrency control, and inspecting schemas via <code>information_schema</code>.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for atomic Lua scripting (<code>EVAL</code>), non-blocking key iteration (<code>SCAN</code>), and session TTL design.</span></span>
</a>
<a class="link-card" href="https://gdpr-info.eu/art-33-gdpr/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">GDPR Article 33 — Personal Data Breach Notification</span><span class="lc-sub">International benchmark for breach notification (72 hours where feasible), useful alongside Vietnam’s Law 91/2025/QH15 &amp; Decree 356/2025/NĐ-CP.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Official incident report illustrating why low-probability, Impact=5 database loss risks always belong in P0-CRITICAL.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — 18 November 2025 Outage</span><span class="lc-sub">Official postmortem showing how one oversized configuration file can trigger a global Tier 0 outage when guardrails are missing.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Tư duy vận hành sản phẩm thật</span>
<h2>Trước khi tinh chỉnh một máy chủ nào, hãy hiểu rõ người dùng, giờ cao điểm, dữ liệu cá nhân và điều gì hỏng thì đau nhất</h2>
<p class="lead">Ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>, bạn đã dựng xong phòng lab <strong>LabFlow mini</strong> chạy ngay trên máy cá nhân. Giờ hãy đội mũ người vận hành và nhìn <strong>LabFlow</strong> không còn là một đồ án môn SWP391 có 30 API route rời rạc, mà là một sản phẩm thật phục vụ hàng nghìn sinh viên mỗi học kỳ. Bạn sẽ vạch ra ba <strong>hành trình người dùng quan trọng (Critical User Journeys — CUJ)</strong> phải sống bằng mọi giá, tự đo cảnh một tính năng phụ chạy nặng kéo sập cả ba hành trình lõi, mô phỏng ngày mở đăng ký đầu kỳ y như một đợt flash sale, chạy bộ quét tự động để thấy dữ liệu cá nhân sinh viên (PII) đang ẩn náu và rò rỉ ở đâu, và lập <strong>Bảng rủi ro (Xác suất × Thiệt hại)</strong> dẫn đường cho suốt Chương 1 tới Chương 13.</p>

<h3>1. Hành trình người dùng quan trọng (CUJ): vì sao người vận hành không bao giờ coi mọi API ngang hàng nhau</h3>
<p>Khi một sinh viên làm xong đồ án Node.js/Express, nhìn vào thư mục <code>routes/</code> thì tuyến nào trông cũng giống nhau: <code>POST /api/login</code>, <code>POST /api/bookings</code>, <code>GET /api/reports/heavy</code> và <code>POST /api/ai/summarize</code> đều nằm chung một tiến trình và trỏ về cùng một cơ sở dữ liệu PostgreSQL. Nhưng người kỹ sư vận hành nhìn đúng hệ thống đó bằng con mắt khác hẳn — giống như <strong>vận hành một bệnh viện khi mất điện lưới</strong>. Phòng cấp cứu và phòng mổ được chuyển sang máy phát điện dự phòng ngay trong giây đầu tiên; còn tivi sảnh chờ và máy bán nước tự động bị ngắt điện trước. Nếu bạn cắm máy bán nước chung cầu dao với phòng mổ, một cú quá tải sẽ đánh sập cả hai.</p>

<p>Trong kỹ nghệ độ tin cậy hệ thống (SRE — Site Reliability Engineering), những luồng "phòng mổ" đó gọi là <strong>hành trình người dùng quan trọng (Critical User Journeys — CUJ)</strong>: chuỗi thao tác từ đầu đến cuối mà nếu hỏng thì người dùng bị chặn hoàn toàn mục đích chính, mất tài sản thật hoặc mất niềm tin vào hệ thống. Trên LabFlow, đúng ba hành trình quyết định sản phẩm đang sống hay đã chết:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">CUJ 1 · Tầng 0</span><span class="lz-t">Đăng nhập (<code>POST /api/login</code>)</span><span class="lz-d">Kiểm tra tài khoản sinh viên trong CSDL và cấp phiên (session) trên Redis. Đăng nhập chết thì 100% tính năng phía sau coi như khoá cửa.</span></div>
  <div class="lz-step"><span class="lz-k">CUJ 2 · Tầng 0</span><span class="lz-t">Đặt phòng lab (<code>POST /api/bookings</code>)</span><span class="lz-d">Kiểm tra ghế trống và giữ chỗ nguyên tử (atomic — xong trọn hoặc huỷ trọn). Đặt lố chỗ làm sinh viên cầm màn hình xác nhận tới phòng nhưng không có máy ngồi.</span></div>
  <div class="lz-step"><span class="lz-k">CUJ 3 · Tầng 0</span><span class="lz-t">Mượn thiết bị (<code>POST /api/equipment/borrow</code>)</span><span class="lz-d">Trừ tồn kho bộ kit thật (ESP32, Raspberry Pi 5, cảm biến) và ghi phiếu trách nhiệm. Mất hoặc sai phiếu mượn đồng nghĩa mất tài sản thật của trường.</span></div>
  <div class="lz-step"><span class="lz-k">Hành trình phụ · Tầng 2</span><span class="lz-t">Báo cáo, trợ lý AI &amp; biểu đồ IoT</span><span class="lz-d">Thống kê cuối kỳ, xuất PDF, tóm tắt bằng AI, biểu đồ cảm biến lịch sử. Hữu ích, nhưng tạm tắt giữa giờ cao điểm không làm gián đoạn lớp học.</span></div>
</div>

<p>Sau khi tách hành trình lõi khỏi hành trình phụ, bạn chia toàn bộ tính năng thành các <strong>tầng ưu tiên dịch vụ (service tiers)</strong>. Bảng phân tầng này không phải giấy tờ hình thức — nó là quy ước bằng văn bản giúp người trực lúc 08:01 sáng ngày mở cổng biết chính xác phải giữ cái gì sống và được phép tắt cái gì trong năm giây:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 0 (Tier 0 — Lõi)</span><span class="lz-v">Đăng nhập, đặt phòng lab, mượn/trả thiết bị. Ngưỡng độ trễ và lỗi khắt khe nhất, bắt buộc khoá tồn kho nguyên tử, tuyệt đối không chấp nhận mất dữ liệu im lặng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 (Tier 1 — Quan trọng)</span><span class="lz-v">Xem danh sách phòng trống (<code>GET /api/rooms</code>), lịch sử đặt chỗ, gửi email/thông báo xác nhận. Được phép trả dữ liệu đệm cũ 5–30 giây hoặc đẩy thông báo qua hàng đợi chạy nền.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 (Tier 2 — Có thể suy giảm)</span><span class="lz-v">Báo cáo thống kê học kỳ của giảng viên (<code>GET /api/reports/heavy</code>), trợ lý AI, biểu đồ lịch sử IoT, bảng xếp hạng. Là nhóm đầu tiên bị tạm dừng bằng mã HTTP <code>503</code> hoặc công tắc ngắt (kill switch) khi quá tải.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Hành trình người dùng</th>
      <th>Tầng ưu tiên</th>
      <th>Đặc tính đọc/ghi</th>
      <th>Phụ thuộc cứng</th>
      <th>Hỏng thì đau ở đâu?</th>
      <th>Hướng mục tiêu SLO (Ch 1)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Đăng nhập &amp; kiểm phiên</td>
      <td>Tầng 0</td>
      <td>Đọc CSDL + Ghi/Đọc Redis</td>
      <td>PostgreSQL, Redis</td>
      <td>Toàn bộ sinh viên bị chặn ngoài cổng</td>
      <td>Sẵn sàng cao, p95 thấp</td>
    </tr>
    <tr>
      <td>Đặt phòng lab</td>
      <td>Tầng 0</td>
      <td>Ghi tranh chấp cao (hot row)</td>
      <td>PostgreSQL chính (+ Redis Lua lúc đỉnh)</td>
      <td>Mất slot thực hành; đặt lố gây hỗn loạn</td>
      <td>0 đặt lố, trả 201/409 nhanh</td>
    </tr>
    <tr>
      <td>Mượn / trả thiết bị</td>
      <td>Tầng 0</td>
      <td>Ghi trừ kho nguyên tử</td>
      <td>PostgreSQL chính</td>
      <td>Thất thoát thiết bị thật; tranh cãi trách nhiệm</td>
      <td>Nhất quán tuyệt đối + sổ kiểm toán</td>
    </tr>
    <tr>
      <td>Xem danh sách phòng trống</td>
      <td>Tầng 1</td>
      <td>Đọc rất nhiều (tần suất F5 cao)</td>
      <td>Redis cache → bản sao đọc PG</td>
      <td>Không xem được lịch (cũ 10 giây vẫn chấp nhận)</td>
      <td>Đọc nhanh từ đệm; suy giảm êm</td>
    </tr>
    <tr>
      <td>Báo cáo học kỳ &amp; trợ lý AI</td>
      <td>Tầng 2</td>
      <td>Quét bảng nặng / gọi cổng LLM ngoài</td>
      <td>Bản sao đọc / cổng AI tách riêng</td>
      <td>Chỉ bất tiện tạm thời; lớp học vẫn chạy</td>
      <td>Trả <code>503</code> sớm trong giờ đỉnh</td>
    </tr>
  </tbody>
</table>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-0-3-du-an-labflow">API Design 0.3 — Dựng khung LabFlow API</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">System Design 0.2 — Yêu cầu chức năng, phi chức năng và SLO</a>: cách thiết kế route REST của LabFlow và viết bảng yêu cầu trên giấy. Ở bài này ta đi sâu góc <strong>vận hành đang chạy thật</strong>: đo xem một route Tầng 2 chạy nặng kéo độ trễ p99 của cả ba hành trình Tầng 0 đi xuống thê thảm ra sao dưới tải mở, và chứng minh cú cắt tải <code>503</code> cứu hệ thống ngay lập tức.</p></div>

<div class="note-ct"><strong>Bài học thật từ <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code>, Cloudflare tự động cắt mọi request HTTP chạy quá khoảng <strong>100–125 giây</strong> (trả lỗi <code>524</code>), nên việc AI chạy lâu tuyệt đối không được ngồi chung đường request đồng bộ với các trang học cốt lõi — mà phải stream hoặc đẩy sang chạy nền. Quan trọng hơn: mọi việc AI chạy nền (như bản tin tự sinh mỗi sáng) đều <strong>mặc định TẮT</strong>, và trần tiền AI theo ngày chia <strong>hai mức</strong> — mức mềm cắt ngay việc chạy nền (Tầng 2) để giữ tính năng chat trực tiếp của người dùng sống, chỉ tới mức cứng mới cắt toàn bộ. Đó chính là tư duy bảo vệ Tầng 0 trên hệ thống thật.</div>

<h4>Chạy thử từng bước — Demo 1: nhìn tận mắt báo cáo Tầng 2 kéo sập Tầng 0, rồi cứu bằng <code>503</code></h4>
<p><strong>Chuẩn bị:</strong> Demo 1, 2 và 3 dùng tệp <code>cong-cu/redis-tam.mjs</code> bạn đã dựng ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a> (có gói <code>ioredis</code> và <code>node:sqlite</code> có sẵn không cần cờ từ <strong>Node &ge; 22.13</strong>; các bản thấp hơn như Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code> — số liệu trong bài được đo trên <strong>Node v26.8.1</strong>). Ở Bài 0.2 ta dùng <code>node:sqlite</code> đi cùng <strong>Redis 8.2.2 thật</strong> và server <code>node:http</code> thật vì bài này tập trung vào hành trình sản phẩm, tranh chấp đỉnh tải và bản đồ dữ liệu chứ chưa cần cơ chế nội bộ riêng của PostgreSQL (sẽ chạy bằng <code>cong-cu/pg-tam.mjs</code> ở các chương 4–6); ngoài production trên PostgreSQL, một truy vấn báo cáo nặng chạy chung CSDL chính cũng gây sụp đổ y hệt do ăn hết CPU, I/O đĩa, khoá bảng/dòng và bể kết nối (connection pool).</p>
<p>Chú ý một điểm kỹ thuật rất đắt trong mã bên dưới: <strong>máy tạo tải mô hình mở (open-model load generator)</strong> chạy trong một <code>Worker</code> thread riêng (<code>node:worker_threads</code>) có vòng lặp sự kiện (event loop) độc lập với server. Nếu bạn nhét server và máy tạo tải chung một luồng Node, khi server bị truy vấn nặng làm đơ thì bộ hẹn giờ gửi tải cũng đơ theo và che mất độ trễ thật! Lưu thành <code>chay/vhl-0-2-labflow-van-hanh/01-ba-hanh-trinh-va-do-tre.mjs</code> và chạy:</p>

<pre><code class="language-javascript">// chay/vhl-0-2-labflow-van-hanh/01-ba-hanh-trinh-va-do-tre.mjs
// Demo 1: Dựng LabFlow mini với 3 hành trình lõi (đăng nhập, đặt phòng lab, mượn thiết bị)
// và 1 hành trình phụ (báo cáo tổng hợp nặng) trên server node:http + Redis thật + node:sqlite.
// Máy tạo tải mô hình MỞ chạy trên Worker thread riêng (event loop độc lập) để đo thật việc nhánh Tier 2 kéo tụt Tier 0.
import http from 'node:http';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const API_PORT = 19830;
const REDIS_PORT = 19832;

function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) =&gt; a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
}

if (!isMainThread) {
  // === WORKER THREAD: máy tạo tải mô hình MỞ chạy trên event loop riêng biệt với server ===
  const { apiPort, soLuot, cachNhauMs, chenBaoCao } = workerData;
  const doTre = { login: [], booking: [], borrow: [], report: [] };
  const dem = { login: 0, booking: 0, borrow: 0, reportOk: 0, reportShed: 0, err: 0 };
  const inflight = [];

  for (let i = 0; i &lt; soLuot; i++) {
    const idx = (i % 180) + 1;
    const sv = &#96;SE180&#36;{String(idx).padStart(3, '0')}&#96;;
    let nhom, url, method;

    if (chenBaoCao &amp;&amp; i % 6 === 0) {
      nhom = 'report';
      url = &#96;http://127.0.0.1:&#36;{apiPort}/api/reports/heavy&#96;;
      method = 'GET';
    } else if (i % 3 === 0) {
      nhom = 'login';
      url = &#96;http://127.0.0.1:&#36;{apiPort}/api/login?student=&#36;{sv}&#96;;
      method = 'POST';
    } else if (i % 3 === 1) {
      nhom = 'booking';
      url = &#96;http://127.0.0.1:&#36;{apiPort}/api/bookings?student=&#36;{sv}&amp;room=LAB-IOT-01&amp;slot=SANG-T2&#96;;
      method = 'POST';
    } else {
      nhom = 'borrow';
      url = &#96;http://127.0.0.1:&#36;{apiPort}/api/equipment/borrow?student=&#36;{sv}&amp;sku=KIT-ESP32&#96;;
      method = 'POST';
    }

    const t0 = performance.now();
    const p = fetch(url, { method })
      .then(async (r) =&gt; {
        await r.text();
        const dt = performance.now() - t0;
        doTre[nhom].push(dt);
        if (nhom === 'report') {
          if (r.status === 200) dem.reportOk++;
          else if (r.status === 503) dem.reportShed++;
          else dem.err++;
        } else if (r.status === 200 || r.status === 201) {
          dem[nhom]++;
        } else {
          dem.err++;
        }
      })
      .catch(() =&gt; {
        dem.err++;
      });
    inflight.push(p);
    await new Promise((r) =&gt; setTimeout(r, cachNhauMs));
  }

  await Promise.all(inflight);
  parentPort.postMessage({ doTre, dem });
} else {
  // === MAIN THREAD: chạy LabFlow API + Redis thật + SQLite ===
  const timerThoat = setTimeout(() =&gt; {
    console.error('Het thoi gian chay demo 1 (20s)');
    process.exit(1);
  }, 20000);
  timerThoat.unref();

  const db = new DatabaseSync(':memory:');
  let redisSrv = null;
  let redis = null;
  let server = null;

  try {
    redisSrv = await batRedisTam(REDIS_PORT);
    redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });

    db.exec(&#96;
      CREATE TABLE students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_code TEXT UNIQUE NOT NULL,
        full_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL
      );
      CREATE TABLE lab_rooms (
        code TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        total_seats INTEGER NOT NULL,
        available_seats INTEGER NOT NULL CHECK (available_seats &gt;= 0)
      );
      CREATE TABLE lab_bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_code TEXT NOT NULL,
        room_code TEXT NOT NULL REFERENCES lab_rooms(code),
        slot_code TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE equipment_items (
        sku TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        stock INTEGER NOT NULL CHECK (stock &gt;= 0)
      );
      CREATE TABLE equipment_loans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_code TEXT NOT NULL,
        sku TEXT NOT NULL REFERENCES equipment_items(sku),
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    &#96;);

    const insSv = db.prepare('INSERT INTO students (student_code, full_name, email, password_hash) VALUES (?, ?, ?, ?)');
    for (let g = 1; g &lt;= 200; g++) {
      const ma = &#96;SE180&#36;{String(g).padStart(3, '0')}&#96;;
      insSv.run(ma, &#96;Sinh vien &#36;{g}&#96;, &#96;sv&#36;{g}@fpt.edu.vn&#96;, crypto.createHash('sha256').update(&#96;demo-&#36;{g}&#96;).digest('hex'));
    }
    db.exec(&#96;
      INSERT INTO lab_rooms VALUES ('LAB-IOT-01', 'Phong IoT &amp; Nhung', 300, 300), ('LAB-BE-02', 'Phong Backend &amp; Cloud', 300, 300);
      INSERT INTO equipment_items VALUES ('KIT-ESP32', 'Bo kit ESP32 + cam bien', 300), ('KIT-RPI5', 'Raspberry Pi 5 8GB', 300);
    &#96;);

    const qTimSv = db.prepare('SELECT student_code FROM students WHERE student_code = ? LIMIT 1');
    const qTruGhe = db.prepare('UPDATE lab_rooms SET available_seats = available_seats - 1 WHERE code = ? AND available_seats &gt; 0');
    const qGhiDat = db.prepare('INSERT INTO lab_bookings (student_code, room_code, slot_code) VALUES (?, ?, ?)');
    const qTruKho = db.prepare('UPDATE equipment_items SET stock = stock - 1 WHERE sku = ? AND stock &gt; 0');
    const qGhiMuon = db.prepare('INSERT INTO equipment_loans (student_code, sku) VALUES (?, ?)');
    // Truy vấn tổng hợp nặng mô phỏng báo cáo thống kê toàn học kỳ chạy chung tài nguyên với API lõi
    const qBaoCaoNang = db.prepare(&#96;
      WITH RECURSIVE cnt(x) AS (
        SELECT 1 UNION ALL SELECT x + 1 FROM cnt WHERE x &lt; 1200000
      )
      SELECT count(*) AS total, sum((x * 17) % 97) AS checksum FROM cnt
    &#96;);

    let baoCaoNangBat = false;

    server = http.createServer(async (req, res) =&gt; {
      const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{API_PORT}&#96;);
      try {
        if (url.pathname === '/api/login' &amp;&amp; req.method === 'POST') {
          const code = url.searchParams.get('student') || 'SE180001';
          const row = qTimSv.get(code);
          if (!row) {
            res.writeHead(401, { 'Content-Type': 'application/json', Connection: 'close' });
            res.end(JSON.stringify({ error: 'invalid_credentials' }));
            return;
          }
          const tok = crypto.randomBytes(8).toString('hex');
          await redis.set(&#96;session:&#36;{tok}&#96;, JSON.stringify({ studentCode: row.student_code }), 'EX', 1800);
          res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
          res.end(JSON.stringify({ ok: true, tokenPrefix: tok.slice(0, 6) }));
          return;
        }

        if (url.pathname === '/api/bookings' &amp;&amp; req.method === 'POST') {
          const code = url.searchParams.get('student') || 'SE180001';
          const room = url.searchParams.get('room') || 'LAB-IOT-01';
          const slot = url.searchParams.get('slot') || 'SANG-T2';
          const upd = qTruGhe.run(room);
          if (upd.changes === 0) {
            res.writeHead(409, { 'Content-Type': 'application/json', Connection: 'close' });
            res.end(JSON.stringify({ error: 'room_full' }));
            return;
          }
          const ins = qGhiDat.run(code, room, slot);
          res.writeHead(201, { 'Content-Type': 'application/json', Connection: 'close' });
          res.end(JSON.stringify({ bookingId: Number(ins.lastInsertRowid) }));
          return;
        }

        if (url.pathname === '/api/equipment/borrow' &amp;&amp; req.method === 'POST') {
          const code = url.searchParams.get('student') || 'SE180001';
          const sku = url.searchParams.get('sku') || 'KIT-ESP32';
          const upd = qTruKho.run(sku);
          if (upd.changes === 0) {
            res.writeHead(409, { 'Content-Type': 'application/json', Connection: 'close' });
            res.end(JSON.stringify({ error: 'out_of_stock' }));
            return;
          }
          const ins = qGhiMuon.run(code, sku);
          res.writeHead(201, { 'Content-Type': 'application/json', Connection: 'close' });
          res.end(JSON.stringify({ loanId: Number(ins.lastInsertRowid) }));
          return;
        }

        if (url.pathname === '/api/reports/heavy' &amp;&amp; req.method === 'GET') {
          if (!baoCaoNangBat) {
            res.writeHead(503, { 'Content-Type': 'application/json', Connection: 'close' });
            res.end(JSON.stringify({ error: 'reports_paused_during_peak' }));
            return;
          }
          const { total } = qBaoCaoNang.get();
          res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
          res.end(JSON.stringify({ summaryRows: total }));
          return;
        }

        res.writeHead(404);
        res.end('not found');
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json', Connection: 'close' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });

    await new Promise((r) =&gt; server.listen(API_PORT, '127.0.0.1', r));

    function chayWorkerTai(cfg) {
      return new Promise((resolve, reject) =&gt; {
        const w = new Worker(new URL(import.meta.url), { workerData: { apiPort: API_PORT, ...cfg } });
        w.once('message', resolve);
        w.once('error', reject);
      });
    }

    async function chayKichBan(ten, { soLuot, cachNhauMs, chenBaoCao, choPhepBaoCao }) {
      baoCaoNangBat = choPhepBaoCao;
      const { doTre, dem } = await chayWorkerTai({ soLuot, cachNhauMs, chenBaoCao });
      const loiTatCa = [...doTre.login, ...doTre.booking, ...doTre.borrow];
      console.log(&#96;&#92;n--- &#36;{ten} ---&#96;);
      console.log(&#96;  Tier 0 (login/booking/borrow) OK: &#36;{dem.login}/&#36;{dem.booking}/&#36;{dem.borrow} | Loi khac: &#36;{dem.err}&#96;);
      if (chenBaoCao) {
        console.log(&#96;  Tier 2 (/reports/heavy): 200 OK=&#36;{dem.reportOk} | 503 Tam tat=&#36;{dem.reportShed}&#96;);
      }
      console.log(&#96;  Do tre Tier 0 -&gt; p50=&#36;{percentile(loiTatCa, 50).toFixed(1)} ms | p95=&#36;{percentile(loiTatCa, 95).toFixed(1)} ms | p99=&#36;{percentile(loiTatCa, 99).toFixed(1)} ms&#96;);
      console.log(&#96;  Chi tiet p95: login=&#36;{percentile(doTre.login, 95).toFixed(1)} ms | booking=&#36;{percentile(doTre.booking, 95).toFixed(1)} ms | borrow=&#36;{percentile(doTre.borrow, 95).toFixed(1)} ms&#96;);
    }

    console.log('=== DEMO 1: 3 HANH TRINH LOI LABFLOW VS HANH TRINH PHU NANG (OPEN-MODEL WORKER) ===');
    console.log(&#96;LabFlow API (:&#36;{API_PORT}) + Redis 8.2.2 (:&#36;{REDIS_PORT}) + node:sqlite (in-memory)&#96;);

    await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/api/login?student=SE180001&#96;, { method: 'POST' });

    await chayKichBan('1. Ngay thuong (baseline, ~25 req/s, khong bao cao nang)', {
      soLuot: 36, cachNhauMs: 40, chenBaoCao: false, choPhepBaoCao: false,
    });
    await chayKichBan('2. Cao diem (~65 req/s) + DE MO /reports/heavy (Tier 2 chen Tier 0)', {
      soLuot: 48, cachNhauMs: 15, chenBaoCao: true, choPhepBaoCao: true,
    });
    await chayKichBan('3. Cao diem (~65 req/s) + TAM TAT /reports/heavy (503 som cuu Tier 0)', {
      soLuot: 48, cachNhauMs: 15, chenBaoCao: true, choPhepBaoCao: false,
    });

    const soDat = db.prepare('SELECT count(*) AS c FROM lab_bookings').get().c;
    const soMuon = db.prepare('SELECT count(*) AS c FROM equipment_loans').get().c;
    const soPhien = (await redis.keys('session:*')).length;
    console.log(&#96;&#92;nTrang thai sau chay: lab_bookings=&#36;{soDat} dong | equipment_loans=&#36;{soMuon} dong | Redis sessions=&#36;{soPhien}&#96;);
  } finally {
    if (server) await new Promise((r) =&gt; server.close(r));
    if (redis) redis.disconnect();
    if (redisSrv) await redisSrv.tat();
    db.close();
  }
}</code></pre>

<div class="out">=== DEMO 1: 3 HANH TRINH LOI LABFLOW VS HANH TRINH PHU NANG (OPEN-MODEL WORKER) ===
LabFlow API (:19830) + Redis 8.2.2 (:19832) + node:sqlite (in-memory)

--- 1. Ngay thuong (baseline, ~25 req/s, khong bao cao nang) ---
  Tier 0 (login/booking/borrow) OK: 12/12/12 | Loi khac: 0
  Do tre Tier 0 -&gt; p50=1.4 ms | p95=4.8 ms | p99=11.4 ms
  Chi tiet p95: login=11.4 ms | booking=2.5 ms | borrow=2.4 ms

--- 2. Cao diem (~65 req/s) + DE MO /reports/heavy (Tier 2 chen Tier 0) ---
  Tier 0 (login/booking/borrow) OK: 8/16/16 | Loi khac: 0
  Tier 2 (/reports/heavy): 200 OK=8 | 503 Tam tat=0
  Do tre Tier 0 -&gt; p50=394.5 ms | p95=658.0 ms | p99=691.9 ms
  Chi tiet p95: login=658.0 ms | booking=691.9 ms | borrow=675.4 ms

--- 3. Cao diem (~65 req/s) + TAM TAT /reports/heavy (503 som cuu Tier 0) ---
  Tier 0 (login/booking/borrow) OK: 8/16/16 | Loi khac: 0
  Tier 2 (/reports/heavy): 200 OK=0 | 503 Tam tat=8
  Do tre Tier 0 -&gt; p50=1.1 ms | p95=1.5 ms | p99=1.6 ms
  Chi tiet p95: login=1.6 ms | booking=1.6 ms | borrow=1.3 ms

Trang thai sau chay: lab_bookings=44 dong | equipment_loans=44 dong | Redis sessions=29</div>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2), một lần chạy — máy bạn sẽ khác.</em> Hãy đọc kỹ con số vừa hiện ra: chỉ cần 8 lượt giảng viên gọi báo cáo thống kê chen vào giờ cao điểm, độ trễ <strong>p99</strong> (phân vị thứ 99 — 1% lượt chậm nhất) của cả ba hành trình lõi Tầng 0 nhảy vọt từ <strong>11,4 ms</strong> lên <strong>691,9 ms</strong>. Ngay giây phút ta tạm tắt <code>/api/reports/heavy</code> bằng mã trả về sớm <code>503 Service Unavailable</code>, p99 của Tầng 0 tụt ngay xuống <strong>1,6 ms</strong> (nhanh hơn hơn 400 lần) trong khi vẫn phục vụ trơn tru 100% lượt đăng nhập, đặt phòng và mượn thiết bị. Cần nhìn rõ giới hạn của mô phỏng này: cú nhảy 691,9 ms ở Demo 1 là do <code>node:sqlite</code> chạy đồng bộ ngay trên event loop đơn của Node trong cùng một tiến trình, và con số <strong>1,6 ms</strong> ở Kịch bản 3 là số đo SQLite trong RAM sau khi phần tải báo cáo đã bị bỏ ra nên <strong>không phải</strong> "năng lực chịu tải của PostgreSQL". Ngoài production với PostgreSQL (gọi bất đồng bộ sang tiến trình CSDL riêng), truy vấn báo cáo nặng không chặn trực tiếp event loop của Node nhưng vẫn kéo sập Tầng 0 qua bốn cổ chai ở CSDL: <strong>bão hoà CPU, nghẽn I/O đĩa, cạn bể kết nối (connection pool) và giữ khoá (lock)</strong>. Vì vậy, cơ chế bảo vệ và cắt <code>503</code> thật ngoài production kết hợp công tắc ngắt trả <code>503</code> sớm ở lớp gateway/middleware với đặt <code>statement_timeout</code> để tự huỷ truy vấn quá chậm, tách <strong>bể kết nối riêng (bulkhead)</strong> cho Tầng 2 để không cướp kết nối của Tầng 0, và đẩy toàn bộ truy vấn báo cáo sang <strong>bản sao đọc (read replica)</strong> (xem sâu ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-4-truy-van-cham">Bài 5.4</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gộp độ trễ trung bình của mọi route sẽ che mất cái chết của hành trình lõi.</strong> Giả sử 90% lưu lượng là <code>GET /api/rooms</code> đọc từ đệm Redis rất nhanh (2 ms), còn <code>POST /api/bookings</code> đang treo ở 900 ms. Một biểu đồ trung bình chung trông vẫn đẹp (~92 ms) trong khi sinh viên không đặt nổi một chỗ nào. Vì sao người vận hành nhìn vào <strong>p99</strong> thay vì trung bình? Thử một ví dụ nhanh: trong 1.000 request, nếu 989 request nhanh 10 ms còn 11 request (1,1%) bị treo tới 10 giây (10.000 ms), giá trị trung bình chỉ khoảng ~120 ms (119,9 ms) trông vẫn "đẹp", nhưng p99 (mẫu thứ 990 theo công thức nearest-rank) chạm trọn mức 10 giây — vạch trần ngay trải nghiệm trang đứng hình mà hơn 1 trong mỗi 100 sinh viên đang gặp phải. Luôn đo chỉ số SLI (Service Level Indicator — chỉ số mức dịch vụ) về độ trễ và tỉ lệ lỗi <strong>riêng cho từng hành trình người dùng quan trọng</strong> — bạn sẽ học cách chọn và tính SLI chuẩn ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a>.</p></div>

<h3>2. Đỉnh tải: vì sao ngày mở đăng ký đầu kỳ giống hệt một đợt flash sale</h3>
<p>Một ngày thứ Ba bình thường ở tuần 5, LabFlow trông rất nhàn — mỗi phút chỉ lác đác vài sinh viên xem lịch phòng hoặc trả bộ kit cảm biến. Nhưng tới 08:00 sáng thứ Hai mở cổng đăng ký học kỳ mới, LabFlow lập tức biến hình thành <strong>cổng sân vận động mở lúc 0 giờ</strong> — hay đúng kiểu ngày flash sale 11/11 trên sàn thương mại điện tử:</p>

<ul>
  <li><strong>Tỉ lệ đỉnh trên trung bình (peak-to-average ratio) khổng lồ:</strong> Thay vì rải đều trong 12 giờ ban ngày, hàng nghìn sinh viên cùng mở trang trong đúng 60 giây đầu tiên.</li>
  <li><strong>Tranh chấp dòng nóng (hot-row contention):</strong> Lưu lượng không bao giờ chia đều cho 20 phòng lab. Hàng trăm bạn cùng tranh đúng <em>một</em> khung giờ vàng ở phòng <code>LAB-IOT-01</code> (chiều thứ Hai) hoặc đúng 10 bộ Raspberry Pi 5 còn lại. Mọi lệnh ghi đâm thẳng vào đúng một dòng dữ liệu duy nhất.</li>
  <li><strong>Hiệu ứng nhân tải từ bão thử lại (retry storm):</strong> Ngay khi trang quay vòng quá 2–3 giây, sinh viên sốt ruột bấm <code>F5</code> liên tục hoặc bấm nút "Đặt phòng" nhiều lần, cộng thêm cơ chế tự thử lại ở frontend — nhân lưu lượng lên gấp 2–5 lần đúng lúc máy chủ đang yếu nhất.</li>
</ul>

<div class="callout warn"><p><strong>Bài học đỉnh tải thật — Ticketmaster (15/11/2022):</strong> Trong đợt mở bán trước vé tour Taylor Swift Eras Tour, nhu cầu thực tế vượt xa kịch bản đã chuẩn bị khiến hệ thống quá tải nghiêm trọng và người mua phải chờ hàng dài dù ngày giờ mở bán đã được biết trước rất lâu. Bài học thẳng thắn cho LabFlow: <strong>đỉnh tải có lịch hẹn không phải tai nạn, và đỉnh tải đã dự báo vẫn có thể vượt dự báo</strong> nếu bạn không có cửa chắn cứng ở ngoài (giới hạn tần suất, phòng chờ ảo, giữ chỗ nguyên tử, bỏ bớt tải — học trọn ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Chương 3</a>).</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4 — Khoá dòng, lost update và deadlock</a>: vì sao hai giao dịch chạy song song ghi đè lên nhau ở tầng SQL. Bài này gắn trực tiếp lỗi tranh chấp đó vào <strong>bài toán vận hành ngày mở đăng ký giống flash sale</strong>, kết hợp cửa giữ chỗ nguyên tử bằng Redis Lua với lớp ràng buộc <code>CHECK</code>/<code>UNIQUE</code> ở CSDL, cộng phép tính ước lượng đỉnh/trung bình.</p></div>

<h4>Chạy thử từng bước — Demo 2: 40 sinh viên cùng bấm tranh 5 chỗ phòng hot lúc 08:00:00</h4>
<p><strong>Chuẩn bị:</strong> Dùng <code>cong-cu/redis-tam.mjs</code> từ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>. Chạy script sau để nhìn tận mắt đoạn mã kiểu đồ án ngây thơ bán lố (oversell) 5 chỗ thành 40 đơn (cột ghế còn lại âm <code>-35</code>!), rồi so sánh với hai lớp phòng thủ của sản phẩm thật (Redis Lua nguyên tử + ràng buộc CSDL <code>CHECK</code> và <code>UNIQUE</code>):</p>

<pre><code class="language-javascript">// chay/vhl-0-2-labflow-van-hanh/02-dinh-dang-ky-flash-sale-tranh-chap.mjs
// Demo 2: Ngày mở đăng ký đầu kỳ giống flash sale — 40 sinh viên cùng bấm đặt đúng 1 phòng hot (5 chỗ).
// So sánh cách làm ngây thơ (đọc rồi chờ async rồi ghi -&gt; oversell thật) vs phòng thủ sản phẩm thật
// (Redis Lua giữ chỗ nguyên tử + ràng buộc CSDL CHECK &gt;= 0 &amp; UNIQUE chống đặt trùng).
// Kèm phép tính ước lượng tỉ lệ đỉnh/trung bình (peak-to-average) với giả định ghi rõ.
import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 19834;

const timerThoat = setTimeout(() =&gt; {
  console.error('Het thoi gian chay demo 2 (20s)');
  process.exit(1);
}, 20000);
timerThoat.unref();

const db = new DatabaseSync(':memory:');
let redisSrv = null;
let redis = null;

try {
  redisSrv = await batRedisTam(REDIS_PORT);
  redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });

  console.log('=== DEMO 2: NGAY MO DANG KY DAU KY (FLASH SALE) — TRANH CHAP PHONG HOT &amp; UOC LUONG DINH ===');

  // --- PHẦN A: Cách làm ngây thơ (SELECT -&gt; await xử lý -&gt; UPDATE rời rạc, không CHECK/UNIQUE) ---
  db.exec(&#96;
    CREATE TABLE rooms_naive (code TEXT PRIMARY KEY, seats_left INTEGER NOT NULL);
    CREATE TABLE bookings_naive (id INTEGER PRIMARY KEY AUTOINCREMENT, student_code TEXT NOT NULL, room_code TEXT NOT NULL);
    INSERT INTO rooms_naive VALUES ('LAB-IOT-01', 5);
  &#96;);

  const qDocNaive = db.prepare("SELECT seats_left FROM rooms_naive WHERE code = 'LAB-IOT-01'");
  const qDatNaive = db.prepare("INSERT INTO bookings_naive (student_code, room_code) VALUES (?, 'LAB-IOT-01')");
  const qTruNaive = db.prepare("UPDATE rooms_naive SET seats_left = seats_left - 1 WHERE code = 'LAB-IOT-01'");
  const ngu = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
  let thanhCongA = 0;

  await Promise.all(
    Array.from({ length: 40 }, async (_, i) =&gt; {
      const sv = &#96;SE180&#36;{String(i + 1).padStart(3, '0')}&#96;;
      const { seats_left } = qDocNaive.get();
      await ngu(15); // mô phỏng độ trễ mạng / kiểm tra xác thực 15 ms giữa bước đọc và bước ghi
      if (seats_left &gt; 0) {
        qDatNaive.run(sv);
        qTruNaive.run();
        thanhCongA++;
      }
    })
  );

  const gheCuoiA = qDocNaive.get().seats_left;
  const donCuoiA = db.prepare('SELECT count(*) AS c FROM bookings_naive').get().c;
  console.log('&#92;n[Cach A — Ngay tho: SELECT roi await roi UPDATE khong khoa, khong CHECK]');
  console.log(&#96;  So cho thuc te: 5 | Sinh vien cung bam: 40&#96;);
  console.log(&#96;  API tra 201 Created: &#36;{thanhCongA} | Dong trong bookings_naive: &#36;{donCuoiA} | seats_left con lai: &#36;{gheCuoiA}&#96;);
  console.log(&#96;  =&gt; HAU QUA: dat lo (oversell) &#36;{donCuoiA - 5} sinh vien! Toi gio hoc se khong co may.&#96;);

  // --- PHẦN B: Phòng thủ sản phẩm thật (Redis Lua nguyên tử + CSDL CHECK &gt;= 0 &amp; UNIQUE) ---
  db.exec(&#96;
    CREATE TABLE rooms_safe (
      code TEXT PRIMARY KEY,
      seats_left INTEGER NOT NULL CHECK (seats_left &gt;= 0)
    );
    CREATE TABLE bookings_safe (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_code TEXT NOT NULL,
      room_code TEXT NOT NULL REFERENCES rooms_safe(code),
      slot_code TEXT NOT NULL,
      UNIQUE (student_code, room_code, slot_code)
    );
    INSERT INTO rooms_safe VALUES ('LAB-IOT-01', 5);
  &#96;);

  const qTruSafe = db.prepare("UPDATE rooms_safe SET seats_left = seats_left - 1 WHERE code = 'LAB-IOT-01'");
  const qDatSafe = db.prepare("INSERT INTO bookings_safe (student_code, room_code, slot_code) VALUES (?, 'LAB-IOT-01', 'SANG-T2')");

  await redis.set('flash:LAB-IOT-01:SANG-T2:seats', '5');
  const LUA_GIU_CHO = &#96;
    local seatsKey = KEYS[1]
    local setKey = KEYS[2]
    local student = ARGV[1]
    if redis.call('SISMEMBER', setKey, student) == 1 then
      return -2
    end
    local left = tonumber(redis.call('GET', seatsKey) or '0')
    if left &lt;= 0 then
      return -1
    end
    redis.call('DECR', seatsKey)
    redis.call('SADD', setKey, student)
    return left - 1
  &#96;;

  // 40 sinh viên + 5 sinh viên bấm đúp F5 (tổng 45 request đồng thời)
  const danhSachReq = [
    ...Array.from({ length: 40 }, (_, i) =&gt; &#96;SE180&#36;{String(i + 1).padStart(3, '0')}&#96;),
    'SE180001', 'SE180002', 'SE180003', 'SE180004', 'SE180005',
  ];

  let okB = 0, hetChoB = 0, trungDonB = 0;
  const t0 = performance.now();
  await Promise.all(
    danhSachReq.map(async (sv) =&gt; {
      const kq = await redis.eval(LUA_GIU_CHO, 2, 'flash:LAB-IOT-01:SANG-T2:seats', 'flash:LAB-IOT-01:SANG-T2:users', sv);
      if (kq === -2) { trungDonB++; return; }
      if (kq === -1) { hetChoB++; return; }
      qTruSafe.run();
      qDatSafe.run(sv);
      okB++;
    })
  );
  const tongMsB = performance.now() - t0;

  const gheCuoiB = db.prepare("SELECT seats_left FROM rooms_safe WHERE code = 'LAB-IOT-01'").get().seats_left;
  const donCuoiB = db.prepare('SELECT count(*) AS c FROM bookings_safe').get().c;
  console.log('&#92;n[Cach B — San pham that: Redis Lua nguyen tu + CSDL CHECK (seats_left &gt;= 0) + UNIQUE]');
  console.log(&#96;  So cho thuc te: 5 | Tong request dong thoi (co 5 ban bam dup): &#36;{danhSachReq.length}&#96;);
  console.log(&#96;  201 Created: &#36;{okB} | 409 Het cho: &#36;{hetChoB} | 409 Dat trung: &#36;{trungDonB} | Thoi gian: &#36;{tongMsB.toFixed(1)} ms&#96;);
  console.log(&#96;  CSDL xac nhan -&gt; bookings_safe=&#36;{donCuoiB} dong | seats_left=&#36;{gheCuoiB} | Oversell: &#36;{donCuoiB - 5}&#96;);

  // --- PHẦN C: Phép tính ước lượng tỉ lệ đỉnh/trung bình (back-of-the-envelope, ghi rõ giả định) ---
  const giaDinh = {
    sinhVienActive: 5000,
    luotXemNgayThuongMoiSv: 12,
    gioHoatDongNgay: 12,
    tyLeThamGiaMoCong: 0.40,
    requestMoiSvTrong60GiayDau: 6,
    heSoRetryKhiCham: 2.5,
  };
  const rpsThuong = (giaDinh.sinhVienActive * giaDinh.luotXemNgayThuongMoiSv) / (giaDinh.gioHoatDongNgay * 3600);
  const rpsDinhSach = (giaDinh.sinhVienActive * giaDinh.tyLeThamGiaMoCong * giaDinh.requestMoiSvTrong60GiayDau) / 60;
  const rpsDinhCoRetry = rpsDinhSach * giaDinh.heSoRetryKhiCham;

  console.log('&#92;n[Phep tinh uoc luong dinh/trung binh cho LabFlow (gia dinh 5.000 SV active)]');
  console.log(&#96;  Ngay thuong (12 req/SV trong 12h):        &#36;{rpsThuong.toFixed(2)} req/s&#96;);
  console.log(&#96;  Mo cong 60s dau (2.000 SV x 6 req):       &#36;{rpsDinhSach.toFixed(1)} req/s  (&#36;{(rpsDinhSach / rpsThuong).toFixed(0)}x ngay thuong)&#96;);
  console.log(&#96;  Neu cham gay bao F5/retry (x&#36;{giaDinh.heSoRetryKhiCham}):        &#36;{rpsDinhCoRetry.toFixed(1)} req/s  (&#36;{(rpsDinhCoRetry / rpsThuong).toFixed(0)}x ngay thuong)&#96;);
} finally {
  if (redis) redis.disconnect();
  if (redisSrv) await redisSrv.tat();
  db.close();
}</code></pre>

<div class="out">=== DEMO 2: NGAY MO DANG KY DAU KY (FLASH SALE) — TRANH CHAP PHONG HOT &amp; UOC LUONG DINH ===

[Cach A — Ngay tho: SELECT roi await roi UPDATE khong khoa, khong CHECK]
  So cho thuc te: 5 | Sinh vien cung bam: 40
  API tra 201 Created: 40 | Dong trong bookings_naive: 40 | seats_left con lai: -35
  =&gt; HAU QUA: dat lo (oversell) 35 sinh vien! Toi gio hoc se khong co may.

[Cach B — San pham that: Redis Lua nguyen tu + CSDL CHECK (seats_left &gt;= 0) + UNIQUE]
  So cho thuc te: 5 | Tong request dong thoi (co 5 ban bam dup): 45
  201 Created: 5 | 409 Het cho: 35 | 409 Dat trung: 5 | Thoi gian: 0.9 ms
  CSDL xac nhan -&gt; bookings_safe=5 dong | seats_left=0 | Oversell: 0

[Phep tinh uoc luong dinh/trung binh cho LabFlow (gia dinh 5.000 SV active)]
  Ngay thuong (12 req/SV trong 12h):        1.39 req/s
  Mo cong 60s dau (2.000 SV x 6 req):       200.0 req/s  (144x ngay thuong)
  Neu cham gay bao F5/retry (x2.5):        500.0 req/s  (360x ngay thuong)</div>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2), một lần chạy — máy bạn sẽ khác.</em> Dừng lại nhìn phép tính ước lượng ở cuối output: với giả định rất đời thường của một cơ sở đại học (5.000 sinh viên hoạt động, ngày thường 12 request/bạn trải đều 12 giờ, ngày mở cổng có 40% tức 2.000 bạn vào trong 60 giây đầu với 6 request mỗi bạn), lưu lượng nhảy từ <strong>1,39 req/s</strong> lên <strong>200,0 req/s</strong> (gấp <strong>144 lần</strong> ngày thường) — và nếu máy chủ chậm khiến sinh viên bấm F5/gửi lại nhân 2,5 lần, tải vọt tới <strong>500,0 req/s</strong> (gấp <strong>360 lần</strong>!). Trong khi đó, cửa giữ chỗ Redis Lua chốt xong cả 45 request đồng thời trong <strong>0,9 ms</strong> với <strong>0 đặt lố</strong> và <strong>0 đơn trùng</strong>, chỉ cho đúng 5 người thắng vé chạm xuống CSDL. Đánh đổi cần ghi nhớ: thêm Redis Lua nghĩa là thêm một tầng trạng thái có thể lệch với CSDL — không chỉ khi Redis khởi động lại, mà còn một lỗi phổ biến hơn nhiều là Lua đã chạy <code>DECR</code> trừ ghế và <code>SADD</code> ghi tên sinh viên nhưng bước <code>INSERT</code>/<code>UPDATE</code> xuống CSDL sau đó thất bại (timeout, rớt mạng hoặc tiến trình app chết ngang), khiến ghế bị "rò" và không ai đặt được dù phòng trong CSDL vẫn còn chỗ. Ngoài production cần xử lý đủ ba lớp: <strong>bù trừ ngay trong nhánh lỗi</strong> (<code>INCR</code> trả lại ghế và <code>SREM</code> xoá sinh viên khỏi set khi ghi CSDL thất bại), đặt <strong>TTL</strong> cho khoá giữ chỗ để suất treo tự nhả sau hạn, và chạy <strong>job đối soát định kỳ</strong> giữa Redis với CSDL (học kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">Bài 3.3</a>) — đồng thời <strong>luôn giữ</strong> <code>CHECK (seats_left &gt;= 0)</code> và <code>UNIQUE</code> trong PostgreSQL làm lưới an toàn cuối cùng.</p>

<p><strong>Lược đồ PostgreSQL tương đương cho production</strong> (đoạn này không chạy riêng trong bài — cần PostgreSQL; các ràng buộc toàn vẹn <code>CHECK</code>/<code>UNIQUE</code> tương đương đã chạy ở Demo 2 phía trên, và truy vấn heuristic kiểm kê cột PII theo biên từ đã chạy ở Demo 3 phía dưới):</p>
<pre><code class="language-sql">-- Lưới an toàn tầng PostgreSQL production cho LabFlow (Chương 4–7)
CREATE TABLE lab_rooms (
  code            text PRIMARY KEY,
  name            text NOT NULL,
  total_seats     int  NOT NULL CHECK (total_seats &gt; 0),
  available_seats int  NOT NULL CHECK (available_seats &gt;= 0 AND available_seats &lt;= total_seats)
);

CREATE TABLE lab_bookings (
  id           bigserial PRIMARY KEY,
  student_code text NOT NULL,
  room_code    text NOT NULL REFERENCES lab_rooms(code),
  slot_code    text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_code, room_code, slot_code)
);

-- Truy vấn heuristic tự động kiểm kê cột chứa dữ liệu cá nhân trên PostgreSQL (tương đương Demo 3)
-- Ghi chú: biên từ (^|_)...(_|$) tránh dương tính giả với các cột chứa chuỗi "ip" như
-- description, zip, shipping, recipient; đây vẫn chỉ là heuristic, cần kết hợp rà tay &amp; quét nội dung.
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND column_name ~* '(^|_)(email|phone|cccd|full_name|address|birth|ip)(_|$)'
ORDER BY table_name, ordinal_position;</code></pre>

<div class="callout danger"><p><strong>Góc kẻ xấu — bot săn chỗ và lợi dụng điều kiện đua để mượn vượt hạn mức:</strong> Sáng mở đăng ký không chỉ có sinh viên thật bấm F5. Một bạn rành kỹ thuật (hoặc kẻ xấu) có thể viết đoạn script Node 10 dòng bắn 200 lệnh <code>POST /api/bookings</code> đồng thời lúc 07:59:59.950 để gom hết khung giờ đẹp, hoặc lợi dụng khe hở <code>SELECT → UPDATE</code> không khoá để mượn cùng lúc năm bộ kit ESP32 dưới một hạn mức. <strong>Cách phòng:</strong> giới hạn tần suất (rate limit) theo tài khoản và theo IP ngay ở biên (nginx/Cloudflare, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Bài 3.2</a>), dùng Redis Lua nguyên tử hoặc khoá dòng PostgreSQL + ràng buộc <code>UNIQUE</code> để mọi lượt bắn đúp gộp lại còn đúng một đơn, và ghi log các đợt bắn tốc độ bất thường để rà soát.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thuê máy chủ theo lưu lượng trung bình ngày thay vì 60 giây mở cổng.</strong> Nhìn bảng thống kê tháng thấy "LabFlow trung bình chỉ 1,4 req/s" rất dễ khiến bạn chủ quan rằng một app Express không đệm, không khoá là dư sức. Con số trung bình giấu sạch đỉnh tải: cú nhảy 144× đến 360× dồn vào đúng một dòng phòng hot sẽ làm cạn sạch kết nối CSDL trong vài giây. Bạn sẽ học cách dự báo và làm nóng hệ thống trước ngày cao điểm ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Bài 2.1</a> và sẽ học kỹ về công cụ đo tải ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>.</p></div>

<h3>3. Dữ liệu cá nhân sinh viên (PII) thật sự đang nằm ở đâu — và chảy đi đâu</h3>
<p>Hỏi hầu hết lập trình viên mới ra trường "dữ liệu cá nhân sinh viên nằm ở đâu?", câu trả lời gần như luôn là: "nằm trong bảng <code>students</code> của PostgreSQL." Câu trả lời đó thiếu tới bốn trong năm chỗ nguy hiểm nhất. Dữ liệu cá nhân (PII — Personally Identifiable Information, thông tin định danh cá nhân) giống như <strong>nước đổ trên nền gạch</strong>: nó bắt đầu ở một bảng, rồi âm thầm len vào bộ đệm Redis, tệp log ứng dụng, tệp CSV xuất cho giảng viên, bản sao lưu SQL ban đêm, báo cáo lỗi gửi sang dịch vụ ngoài, máy laptop của lập trình viên và cả lời nhắc (prompt) gửi sang API AI bên thứ ba.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CSDL chính &amp; bản sao đọc (PostgreSQL)</div><div class="lz-nsub">Mã số sinh viên, họ tên, email trường, số điện thoại, số CCCD ghi nhận khi mượn thiết bị đắt tiền, địa chỉ IP đăng nhập và cả các cột ghi chú tự do (<code>deposit_note</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bộ đệm &amp; kho phiên trong RAM (Redis)</div><div class="lz-nsub">Nhiều đội nhét nguyên đối tượng hồ sơ sinh viên (email, SĐT, CCCD) vào khoá <code>session:*</code> thay vì chỉ lưu mã <code>studentId</code> và quyền <code>role</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Access log, app log &amp; hệ thống báo lỗi</div><div class="lz-nsub">Chỉ một dòng <code>console.log(req.body)</code> để quên hoặc một token nằm trên URL (<code>?token=...</code>) sẽ sao chép mật khẩu, JWT, SĐT và CCCD sang mọi tệp log và dịch vụ giám sát.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bản sao lưu SQL, môi trường staging &amp; tệp CSV</div><div class="lz-nsub">Một tệp <code>pg_dump</code> chưa mã hoá hay tệp CSV điểm danh xuất cho giảng viên gom trọn dữ liệu hàng nghìn sinh viên thành một tệp gọn nhẹ — rất hay bị chép về laptop hoặc gửi qua nhóm chat.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Dịch vụ bên thứ ba (cổng AI, email, lưu trữ tệp)</div><div class="lz-nsub">Gửi nguyên họ tên/MSSV vào prompt của LLM bên ngoài hoặc tải ảnh thẻ sinh viên lên bucket cấu hình sai quyền sẽ đẩy dữ liệu cá nhân ra khỏi máy chủ của bạn.</div></div></div>
</div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3 — Dữ liệu cá nhân trong báo cáo lỗi</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Log A–Z 16.3 — Không bao giờ ghi bí mật hay dữ liệu cá nhân</a> và <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Web Security 9.1 — Ghi log bảo mật không lộ dữ liệu</a>: cách đặt <code>sendDefaultPii: false</code> trên Sentry, cấu hình <code>redact</code> cho pino/winston và che query string trên nginx. Ở bài này ta mở rộng góc nhìn sang <strong>bản đồ dữ liệu toàn hệ thống</strong> — tự động kiểm kê đồng thời lược đồ CSDL, khoá Redis, tệp CSV và bản sao lưu SQL trước khi đi vào mã hoá và quyền tối thiểu ở Chương 7.</p></div>

<p><strong>Vì sao việc này ràng buộc cả về pháp lý (không chỉ kỹ thuật):</strong> Tại Việt Nam, khung pháp lý bảo vệ dữ liệu cá nhân đã chuyển từ <strong>Nghị định 13/2023/NĐ-CP</strong> (hiệu lực 01/07/2023) sang <strong>Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15</strong> và <strong>Nghị định 356/2025/NĐ-CP</strong> quy định chi tiết luật (cùng có hiệu lực từ 01/01/2026, thay thế Nghị định 13/2023), cùng <strong>Nghị định 330/2026/NĐ-CP</strong> về xử phạt vi phạm hành chính. Ở châu Âu, <strong>Điều 33 GDPR</strong> yêu cầu thông báo cơ quan giám sát trong vòng <strong>72 giờ</strong> khi khả thi sau khi phát hiện vi phạm dữ liệu cá nhân. <em>(Lưu ý quan trọng: đây là hướng dẫn kỹ thuật vận hành, KHÔNG phải tư vấn pháp lý; về thời hạn thông báo vi phạm chính xác và danh mục dữ liệu cá nhân nhạy cảm theo quy định mới tại Việt Nam, hãy đọc trực tiếp văn bản gốc Nghị định 356/2025/NĐ-CP — bạn sẽ học thực hành kỹ hơn ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-5-phap-ly">Bài 7.5</a> và sẽ học kỹ về pháp lý ở khoá <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>.)</em> Có một quy tắc vận hành đúng dưới mọi bộ luật: <strong>dữ liệu nào bạn không thu thập thì không bao giờ bị lộ</strong> — nếu LabFlow chỉ cần mã sinh viên và 4 số cuối để đối chiếu khi mượn thiết bị, đừng lưu đủ 12 chữ số CCCD ngay từ đầu.</p>

<h4>Chạy thử từng bước — Demo 3: bộ kiểm kê &amp; quét dữ liệu cá nhân tự động trên CSDL, Redis, log, CSV và backup</h4>
<p><strong>Chuẩn bị:</strong> Dùng <code>cong-cu/redis-tam.mjs</code> từ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>. Mọi họ tên, SĐT, email và dãy 12 số trong mã dưới đây đều là dữ liệu giả lập hoàn toàn cho lab. Chạy script để xem cả bốn bề mặt lưu trữ bị soi ra những gì:</p>

<pre><code class="language-javascript">// chay/vhl-0-2-labflow-van-hanh/03-ban-do-va-quet-du-lieu-ca-nhan.mjs
// Demo 3: Lập bản đồ &amp; quét tự động xem dữ liệu cá nhân (PII) của sinh viên đang nằm ở đâu trong LabFlow:
// (1) Lược đồ CSDL (tự đọc danh sách bảng &amp; cột), (2) Khoá phiên Redis thật, (3) App log, (4) CSV xuất &amp; SQL dump.
// Mọi tên, SĐT, CCCD, email trong script đều là dữ liệu GIẢ dùng cho lab.
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 19836;
const TMP_DIR = path.resolve('tmp/vhl-0-2-pii-audit');

const timerThoat = setTimeout(() =&gt; {
  console.error('Het thoi gian chay demo 3 (20s)');
  process.exit(1);
}, 20000);
timerThoat.unref();

const db = new DatabaseSync(':memory:');
let redisSrv = null;
let redis = null;

try {
  redisSrv = await batRedisTam(REDIS_PORT);
  redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  db.exec(&#96;
    CREATE TABLE students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_code TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      cccd_number TEXT,
      last_login_ip TEXT
    );
    CREATE TABLE equipment_loans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER REFERENCES students(id),
      sku TEXT NOT NULL,
      deposit_note TEXT,
      borrower_phone TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE lab_rooms (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      seats INTEGER NOT NULL
    );
    INSERT INTO students (student_code, full_name, email, phone, cccd_number, last_login_ip) VALUES
      ('SE180001', 'Nguyen Van Gia', 'gia.nv@fpt.edu.vn', '0912000001', '001204000001', '10.20.30.41'),
      ('SE180002', 'Tran Thi Mau', 'mau.tt@fpt.edu.vn', '0983000002', '079204000002', '10.20.30.42');
    INSERT INTO lab_rooms VALUES ('LAB-IOT-01', 'Phong IoT', 30);
    INSERT INTO equipment_loans (student_id, sku, deposit_note, borrower_phone) VALUES
      (1, 'KIT-RPI5', 'Giu the SV, CCCD 001204000001', '0912000001');
  &#96;);

  // Nạp 2 kiểu phiên vào Redis thật: 1 phiên làm đúng (chỉ lưu studentId), 1 phiên làm ẩu (nhét nguyên hồ sơ PII)
  await redis.set('session:good_9a1b', JSON.stringify({ studentId: 1, role: 'student' }), 'EX', 1800);
  await redis.set(
    'session:bad_7c2d',
    JSON.stringify({ studentId: 2, fullName: 'Tran Thi Mau', email: 'mau.tt@fpt.edu.vn', phone: '0983000002', cccd: '079204000002' }),
    'EX',
    1800
  );

  // Tạo 3 tệp mô phỏng nơi PII hay "chảy" ra ngoài CSDL (log, CSV giảng viên, bản SQL dump chưa ẩn danh)
  fs.writeFileSync(
    path.join(TMP_DIR, 'app.log'),
    [
      '2026-09-07T08:00:01Z INFO login ok studentId=1',
      '2026-09-07T08:00:02Z WARN borrow fail url=/api/borrow?token=eyJhbGciOiJIUzI1NiJ9.GIA body={"phone":"0912000001","cccd":"001204000001"}',
      '2026-09-07T08:00:05Z INFO room booked studentId=2 room=LAB-IOT-01',
    ].join('&#92;n')
  );
  fs.writeFileSync(
    path.join(TMP_DIR, 'export-giang-vien.csv'),
    'student_code,full_name,email,phone,cccd_number&#92;nSE180001,Nguyen Van Gia,gia.nv@fpt.edu.vn,0912000001,001204000001&#92;n'
  );
  const svRows = db.prepare('SELECT student_code, full_name, email, phone, cccd_number, last_login_ip FROM students').all();
  const loanRows = db.prepare('SELECT student_id, sku, deposit_note, borrower_phone FROM equipment_loans').all();
  const dumpLines = [
    ...svRows.map(
      (s) =&gt; &#96;INSERT INTO students VALUES ('&#36;{s.student_code}','&#36;{s.full_name}','&#36;{s.email}','&#36;{s.phone}','&#36;{s.cccd_number}','&#36;{s.last_login_ip}');&#96;
    ),
    ...loanRows.map(
      (l) =&gt; &#96;INSERT INTO equipment_loans VALUES (&#36;{l.student_id},'&#36;{l.sku}','&#36;{l.deposit_note}','&#36;{l.borrower_phone}');&#96;
    ),
  ];
  fs.writeFileSync(path.join(TMP_DIR, 'labflow-backup.sql'), dumpLines.join('&#92;n') + '&#92;n');

  console.log('=== DEMO 3: KIEM KE &amp; QUET TU DONG DU LIEU CA NHAN (PII) TREN LABFLOW ===');

  // --- QUÉT 1: Tự động đọc lược đồ CSDL tìm cột nghi chứa PII (heuristic theo biên từ/gạch dưới) ---
  // Dùng (^|_)...(_|$) để tránh dương tính giả với các cột như description, zip, shipping, recipient
  const piiColRegex = /(^|_)(email|phone|cccd|full_name|address|birth|ip)(_|$)/i;
  const bang = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();

  console.log('&#92;n[1. CSDL — Tu dong kiem ke cot PII tu luoc do bang (heuristic theo ten cot)]');
  let soCotPii = 0;
  for (const { name } of bang) {
    const cols = db.prepare(&#96;PRAGMA table_info(&#36;{name})&#96;).all();
    for (const c of cols) {
      const full = &#96;&#36;{name}.&#36;{c.name}&#96;;
      if (piiColRegex.test(c.name)) {
        soCotPii++;
        // Mức rủi ro do bài tự gán để ưu tiên bảo vệ kỹ thuật, KHÔNG phải phân loại pháp lý
        const muc = /cccd/i.test(c.name) ? 'RUI RO CAO (do bai tu gan)' : 'THONG THUONG (do bai tu gan)';
        console.log(&#96;  - &#36;{full.padEnd(32)} (&#36;{c.type.padEnd(8)}) =&gt; Muc: &#36;{muc}&#96;);
      }
    }
  }
  console.log(&#96;  Tong cot nghi chua PII trong CSDL: &#36;{soCotPii} cot&#96;);
  console.log('  Luu y: Nhan muc rui ro do bai tu gan de uu tien bao ve, KHONG phai phan loai phap ly.');

  // --- QUÉT 2: Quét khoá phiên Redis bằng SCAN (không chặn Redis như KEYS) ---
  console.log('&#92;n[2. Redis — Quet khoa session:* phat hien luu thua PII]');
  const keys = [];
  let cursor = '0';
  do {
    const [next, batch] = await redis.scan(cursor, 'MATCH', 'session:*', 'COUNT', 100);
    cursor = next;
    keys.push(...batch);
  } while (cursor !== '0');

  for (const k of keys.sort()) {
    const raw = await redis.get(k);
    const hasEmail = /[&#92;w.-]+@[&#92;w.-]+&#92;.&#92;w+/.test(raw);
    const hasCccd = /&#92;b0&#92;d{11}&#92;b/.test(raw);
    const hasPhone = /&#92;b0[35789]&#92;d{8}&#92;b/.test(raw);
    const canhBao = [hasEmail &amp;&amp; 'email', hasPhone &amp;&amp; 'phone', hasCccd &amp;&amp; 'cccd'].filter(Boolean);
    console.log(&#96;  - &#36;{k.padEnd(18)} =&gt; &#36;{canhBao.length ? 'CANH BAO luu thua: ' + canhBao.join(', ') : 'SACH (chi chua studentId + role)'}&#96;);
  }

  // --- QUÉT 3: Quét tệp log, CSV xuất báo cáo và tệp SQL backup ---
  const LUAT = [
    { ten: 'CCCD_12_SO', re: /&#92;b0[0-9]{11}&#92;b/g },
    { ten: 'SDT_VN', re: /&#92;b0(?:3|5|7|8|9)[0-9]{8}&#92;b/g },
    { ten: 'EMAIL', re: /&#92;b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+&#92;.[A-Za-z]{2,}&#92;b/g },
    { ten: 'JWT_TOKEN', re: /&#92;beyJ[A-Za-z0-9_-]{8,}&#92;.[A-Za-z0-9_-]+/g },
  ];

  console.log('&#92;n[3. Tep ngoai CSDL — Quet log, CSV xuat cho giang vien, va ban sao luu SQL]');
  for (const tenTep of ['app.log', 'export-giang-vien.csv', 'labflow-backup.sql']) {
    const noiDung = fs.readFileSync(path.join(TMP_DIR, tenTep), 'utf8');
    const ketQua = [];
    for (const l of LUAT) {
      const m = noiDung.match(l.re);
      if (m?.length) ketQua.push(&#96;&#36;{l.ten}=&#36;{m.length}&#96;);
    }
    console.log(&#96;  - &#36;{tenTep.padEnd(24)} =&gt; &#36;{ketQua.length ? 'PHAT HIEN: ' + ketQua.join(', ') : 'SACH'}&#96;);
  }
} finally {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  if (redis) redis.disconnect();
  if (redisSrv) await redisSrv.tat();
  db.close();
}</code></pre>

<div class="out">=== DEMO 3: KIEM KE &amp; QUET TU DONG DU LIEU CA NHAN (PII) TREN LABFLOW ===

[1. CSDL — Tu dong kiem ke cot PII tu luoc do bang (heuristic theo ten cot)]
  - equipment_loans.borrower_phone   (TEXT    ) =&gt; Muc: THONG THUONG (do bai tu gan)
  - students.full_name               (TEXT    ) =&gt; Muc: THONG THUONG (do bai tu gan)
  - students.email                   (TEXT    ) =&gt; Muc: THONG THUONG (do bai tu gan)
  - students.phone                   (TEXT    ) =&gt; Muc: THONG THUONG (do bai tu gan)
  - students.cccd_number             (TEXT    ) =&gt; Muc: RUI RO CAO (do bai tu gan)
  - students.last_login_ip           (TEXT    ) =&gt; Muc: THONG THUONG (do bai tu gan)
  Tong cot nghi chua PII trong CSDL: 6 cot
  Luu y: Nhan muc rui ro do bai tu gan de uu tien bao ve, KHONG phai phan loai phap ly.

[2. Redis — Quet khoa session:* phat hien luu thua PII]
  - session:bad_7c2d   =&gt; CANH BAO luu thua: email, phone, cccd
  - session:good_9a1b  =&gt; SACH (chi chua studentId + role)

[3. Tep ngoai CSDL — Quet log, CSV xuat cho giang vien, va ban sao luu SQL]
  - app.log                  =&gt; PHAT HIEN: CCCD_12_SO=1, SDT_VN=1, JWT_TOKEN=1
  - export-giang-vien.csv    =&gt; PHAT HIEN: CCCD_12_SO=1, SDT_VN=1, EMAIL=1
  - labflow-backup.sql       =&gt; PHAT HIEN: CCCD_12_SO=3, SDT_VN=3, EMAIL=2</div>

<p><em>Đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2), một lần chạy.</em> Lưu ý rõ: nhãn <strong>RỦI RO CAO (do bài tự gán)</strong> (<code>RUI RO CAO (do bai tu gan)</code>) gắn cho cột <code>cccd_number</code> chỉ là mức ưu tiên kỹ thuật do bài tự đặt để bảo vệ chặt hơn, <strong>không phải</strong> phân loại "dữ liệu cá nhân nhạy cảm" theo pháp luật (cần đối chiếu trực tiếp văn bản gốc Nghị định 356/2025/NĐ-CP), và bộ lọc regex theo tên cột cũng chỉ là quy tắc heuristic mở đầu. Giờ hãy soi thật kỹ dòng cuối cùng của Demo 3 — có một cú sốc vận hành nằm ngay trước mắt:</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cột ghi chú tự do (free-text) giấu dữ liệu cá nhân mà máy quét theo tên cột bỏ sót hoàn toàn!</strong> Ta chỉ nạp đúng <strong>hai</strong> sinh viên, vậy mà <code>labflow-backup.sql</code> lại chứa tới <strong>ba</strong> số CCCD 12 chữ số (<code>CCCD_12_SO=3</code>). Số thứ ba chui từ đâu ra? Từ cột <code>equipment_loans.deposit_note</code> (<code>"Giu the SV, CCCD 001204000001"</code>) — một cột ghi chú trông hoàn toàn vô hại nên bộ quét tên cột đã bỏ qua! Ở công ty thật, ô ghi chú đơn hàng, phiếu hỗ trợ (ticket) và khung chat nội bộ là nơi rò rỉ CCCD và số điện thoại lớn nhất. Luôn kết hợp kiểm kê lược đồ với quét nội dung, quy định rõ cho nhân viên không gõ CCCD vào ô ghi chú, và mã hoá toàn bộ bản sao lưu (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">Chương 7</a>).</p></div>

<div class="callout danger"><p><strong>Góc kẻ xấu — vì sao bản sao lưu và tệp CSV lộ là mỏ vàng:</strong> Kẻ xấu hiếm khi mất công dò mật khẩu từng tài khoản trên trang đăng nhập nếu chúng tìm thấy một bucket sao lưu quên khoá, một đường dẫn xuất CSV không kiểm quyền kiểu <code>/exports/export-giang-vien.csv</code> (lỗi IDOR — truy cập trực tiếp đối tượng không kiểm quyền), hay một bản dump staging bị chép ra ngoài chứa trọn họ tên, email trường, SĐT và CCCD của hàng nghìn sinh viên. Bộ thông tin đó đủ để dựng kịch bản lừa đảo mạo danh phòng đào tạo hoặc ngân hàng gọi thẳng từng sinh viên. <strong>Cách phòng:</strong> không bao giờ để tệp CSV ở URL công khai (xuất trực tiếp qua luồng có kiểm quyền + ghi nhật ký kiểm toán), mã hoá bản sao lưu với khoá nằm ngoài CSDL, ẩn danh hoá toàn bộ dữ liệu trước khi đưa xuống staging, và tách tuyệt đối khoá dev/prod (nhớ sự cố ngày 10/10/2026 trên <code>cuongthai.com</code> khi dev chạy nhầm khoá R2 production và bắn email thật).</p></div>

<h3>4. Bảng rủi ro: Xác suất × Thiệt hại — chọn đúng chỗ đau nhất để làm trước</h3>
<p>Bạn chỉ là một sinh viên hoặc một nhóm backend 3 người với thời gian và tiền thuê VPS có hạn. Bạn <strong>không thể</strong> dựng độ sẵn sàng 99,999%, chạy đa vùng địa lý và mua thiết bị quản lý khoá phần cứng cho mọi tính năng ngay ngày đầu. Cố bảo vệ mọi thứ ngang nhau là cách nhanh nhất để bảo vệ hời hợt đúng chỗ sẽ giết chết sản phẩm. Thay vào đó, đội vận hành chấm điểm từng kịch bản hỏng hóc trên <strong>Bảng rủi ro (Risk Matrix: Xác suất × Thiệt hại)</strong> theo thang 1–5:</p>

<ul>
  <li><strong>Xác suất (Probability / Likelihood, 1–5):</strong> 1 = hiếm gặp (vài năm mới có một lần), 2 = ít gặp nhưng đã từng xảy ra trong ngành, 3 = khá thường xuyên (1–2 lần mỗi năm), 4 = hay gặp mỗi đợt mở cổng/phát hành lớn nếu chưa phòng thủ, 5 = gần như chắc chắn xảy ra ở mọi đợt cao điểm hoặc mỗi lần deploy không có rào chắn.</li>
  <li><strong>Thiệt hại (Impact, 1–5):</strong> 1 = lỗi hiển thị nhẹ, 2 = chậm/hỏng tính năng phụ nhưng có cách khác hoặc chờ được (như <code>R09</code>, <code>R10</code>), 3 = tính năng quan trọng (Tầng 1) suy giảm tạm thời hoặc ảnh hưởng một nhóm người dùng, 4 = Tầng 0 chết chặn toàn bộ người dùng, 5 = mất dữ liệu vĩnh viễn, lộ dữ liệu cá nhân hàng loạt hoặc khủng hoảng pháp lý/niềm tin.</li>
  <li><strong>Ngưỡng xếp ưu tiên (Điểm = Xác suất × Thiệt hại, từ 1–25):</strong>
    <strong>P0-KHẨN (<code>P0-KHAN</code>):</strong> Điểm <strong>&ge; 15</strong> <em>hoặc</em> <strong>Thiệt hại = 5</strong> (chặn go-live) ·
    <strong>P1-CAO (<code>P1-CAO</code>):</strong> Điểm <strong>9–14</strong> (lên lịch xử lý trong quý) ·
    <strong>P2-THEO-DÕI (<code>P2-THEO-DOI</code>):</strong> Điểm <strong>&lt; 9</strong> (giám sát và gắn công tắc tắt nhanh).
    Vì sao phải có <strong>luật ghi đè Thiệt hại = 5</strong>? Kể cả khi Xác suất chỉ là 2/5 (điểm 10), chỉ một lần xảy ra là đủ đánh sập sản phẩm — hãy nhìn <strong>GitLab.com (31/01/2017)</strong>, nơi một chuỗi hiếm gặp gồm tải spam, bản sao trễ, xoá nhầm máy chính và sao lưu lỗi làm mất khoảng sáu giờ dữ liệu thật; hay <strong>Cloudflare (18/11/2025)</strong>, nơi một tệp cấu hình Bot Management phình gấp đôi vượt trần 200 feature gây lỗi 5xx toàn cầu.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Liệt kê kịch bản hỏng cụ thể</span><span class="lz-d">Rút từ sự cố thật (<code>cuongthai.com</code>, GitLab, Cloudflare, Ticketmaster) và đúng ba hành trình Tầng 0 của LabFlow.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chấm Xác suất × Thiệt hại</span><span class="lz-d">Chấm thẳng thắn theo thang 1–5; bật luật ghi đè Thiệt hại = 5 để rủi ro sinh tử không bị chìm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gom ba giỏ P0 / P1 / P2</span><span class="lz-d">P0 chặn không cho lên production nếu chưa xong; P1 làm trong quý; P2 chỉ theo dõi và gắn công tắc ngắt rẻ tiền.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Nối từng dòng P0 tới bài diễn tập</span><span class="lz-d">Mỗi dòng P0 tương ứng trực tiếp một cơ chế phòng thủ có bấm giờ xuyên suốt Chương 1–13 — không để nằm trên giấy.</span></div>
</div>

<h4>Chạy thử từng bước — Demo 4: tính Bảng rủi ro ưu tiên cho LabFlow bằng mã Node</h4>
<p>Script này chạy thuần Node.js, không cần PostgreSQL hay Redis — bạn chạy ngay trên máy mình để thấy cách công thức tính điểm và luật ghi đè Thiệt hại = 5 sắp xếp 10 rủi ro thật của LabFlow:</p>

<pre><code class="language-javascript">// chay/vhl-0-2-labflow-van-hanh/04-bang-rui-ro-xac-suat-thiet-hai.mjs
// Demo 4: Bảng rủi ro vận hành cho LabFlow — tính điểm (Xác suất x Thiệt hại) và xếp thứ tự ưu tiên phòng thủ.
// Thang điểm 1..5 (do đội vận hành tự đánh giá định kỳ theo dữ liệu sự cố thật và kiến trúc hiện tại).

const ruiRo = [
  {
    id: 'R01',
    ten: 'Sap API luc mo dang ky dau ky (bao F5 + retry)',
    hanhTrinh: 'Dat phong &amp; Dang nhap (Tier 0)',
    xacSuat: 4, thietHai: 4, chuongHoc: 'Ch 2, Ch 3',
    bienPhap: 'Cache nhieu tang + bo tai 503 som + tat Tier 2 + pre-warm',
  },
  {
    id: 'R02',
    ten: 'Lo du lieu ca nhan SV (CCCD/SDT trong backup/log/CSV)',
    hanhTrinh: 'Toan he thong (PII)',
    xacSuat: 3, thietHai: 5, chuongHoc: 'Ch 7, Ch 8',
    bienPhap: 'Khong luu CCCD tho, che log, ma hoa cot &amp; backup, an danh staging',
  },
  {
    id: 'R03',
    ten: 'Mat du lieu CSDL (xoa nham bang / hong dia, backup loi)',
    hanhTrinh: 'Dat phong &amp; Muon thiet bi (Tier 0)',
    xacSuat: 2, thietHai: 5, chuongHoc: 'Ch 5, Ch 6',
    bienPhap: 'Streaming replica + WAL archiving (PITR) + dien tap khoi phuc bam gio',
  },
  {
    id: 'R04',
    ten: 'Oversell phong lab / am ton kho thiet bi do race condition',
    hanhTrinh: 'Dat phong &amp; Muon thiet bi (Tier 0)',
    xacSuat: 4, thietHai: 4, chuongHoc: 'Ch 3, Ch 5',
    bienPhap: 'Giu cho nguyen tu Redis Lua + PG CHECK (&gt;= 0) + UNIQUE',
  },
  {
    id: 'R05',
    ten: 'Deploy / migration khoa bang lam 502 giua gio cao diem',
    hanhTrinh: 'Toan bo API (Tier 0)',
    xacSuat: 4, thietHai: 4, chuongHoc: 'Ch 4',
    bienPhap: 'Dong bang deploy gio cao diem + smoke test + canary + lock_timeout',
  },
  {
    id: 'R06',
    ten: 'Dev chay nham khoa production (ghi rac R2 / gui email that)',
    hanhTrinh: 'Luu tru &amp; Thong bao',
    xacSuat: 3, thietHai: 4, chuongHoc: 'Ch 7, Ch 8',
    bienPhap: 'Tach han tai khoan dev/prod + hop cat tu bat ngoai production',
  },
  {
    id: 'R07',
    ten: 'Dia may chu day (log/build cache) lam PG dung ghi',
    hanhTrinh: 'CSDL chinh (Tier 0)',
    xacSuat: 3, thietHai: 4, chuongHoc: 'Ch 5, Ch 9',
    bienPhap: 'Build anh Docker ngoai VPS + cron don dia + canh bao nguong 80%',
  },
  {
    id: 'R08',
    ten: 'Redis sap hoac mat ket noi giua gio cao diem',
    hanhTrinh: 'Doc danh sach &amp; Phien',
    xacSuat: 3, thietHai: 3, chuongHoc: 'Ch 1, 3, 11',
    bienPhap: 'Timeout ngan + singleflight chong giam dap + bo tai som',
  },
  {
    id: 'R09',
    ten: 'Tro ly AI ben thu ba cham &gt; 100s gay loi Cloudflare 524',
    hanhTrinh: 'Tro ly AI (Tier 2)',
    xacSuat: 4, thietHai: 2, chuongHoc: 'Ch 1, Ch 3',
    bienPhap: 'Tach cong AI + stream/hang doi nen + cong tac tat nhanh',
  },
  {
    id: 'R10',
    ten: 'Bao cao thong ke giang vien xuat cham 15 giay',
    hanhTrinh: 'Bao cao (Tier 2)',
    xacSuat: 3, thietHai: 2, chuongHoc: 'Ch 5, Ch 3',
    bienPhap: 'Chay tren read replica hoac job nen, tat tam trong 30 phut mo cong',
  },
];

function xepMuc(diem, thietHai) {
  if (diem &gt;= 15 || thietHai === 5) return 'P0-KHAN';
  if (diem &gt;= 9) return 'P1-CAO';
  return 'P2-THEO-DOI';
}

const daXep = ruiRo
  .map((r) =&gt; ({ ...r, diem: r.xacSuat * r.thietHai, muc: xepMuc(r.xacSuat * r.thietHai, r.thietHai) }))
  .sort((a, b) =&gt; b.diem - a.diem || b.thietHai - a.thietHai);

console.log('=== DEMO 4: BANG RUI RO VAN HANH LABFLOW (XAC SUAT x THIET HAI) ===');
console.log('ID  | XacSuat | ThietHai | Diem | Muc         | Chuong      | Rui ro');
console.log('----+---------+----------+------+-------------+-------------+---------------------------------------------------------');
for (const r of daXep) {
  console.log(
    &#96;&#36;{r.id} |    &#36;{r.xacSuat}/5  |    &#36;{r.thietHai}/5   |  &#36;{String(r.diem).padStart(2)}  | &#36;{r.muc.padEnd(11)} | &#36;{r.chuongHoc.padEnd(11)} | &#36;{r.ten}&#96;
  );
}

const p0 = daXep.filter((r) =&gt; r.muc === 'P0-KHAN');
const p1 = daXep.filter((r) =&gt; r.muc === 'P1-CAO');
const p2 = daXep.filter((r) =&gt; r.muc === 'P2-THEO-DOI');
console.log(&#96;&#92;nTong ket uu tien: P0-KHAN=&#36;{p0.length} (phai chan truoc go-live) | P1-CAO=&#36;{p1.length} | P2-THEO-DOI=&#36;{p2.length}&#96;);
console.log('Nhan xet: R03 (mat CSDL) chi co XacSuat=2/5 nhung ThietHai=5/5 (diem 10) van ep len P0-KHAN — vi mot lan xay ra la mat san pham.');</code></pre>

<div class="out">=== DEMO 4: BANG RUI RO VAN HANH LABFLOW (XAC SUAT x THIET HAI) ===
ID  | XacSuat | ThietHai | Diem | Muc         | Chuong      | Rui ro
----+---------+----------+------+-------------+-------------+---------------------------------------------------------
R01 |    4/5  |    4/5   |  16  | P0-KHAN     | Ch 2, Ch 3  | Sap API luc mo dang ky dau ky (bao F5 + retry)
R04 |    4/5  |    4/5   |  16  | P0-KHAN     | Ch 3, Ch 5  | Oversell phong lab / am ton kho thiet bi do race condition
R05 |    4/5  |    4/5   |  16  | P0-KHAN     | Ch 4        | Deploy / migration khoa bang lam 502 giua gio cao diem
R02 |    3/5  |    5/5   |  15  | P0-KHAN     | Ch 7, Ch 8  | Lo du lieu ca nhan SV (CCCD/SDT trong backup/log/CSV)
R06 |    3/5  |    4/5   |  12  | P1-CAO      | Ch 7, Ch 8  | Dev chay nham khoa production (ghi rac R2 / gui email that)
R07 |    3/5  |    4/5   |  12  | P1-CAO      | Ch 5, Ch 9  | Dia may chu day (log/build cache) lam PG dung ghi
R03 |    2/5  |    5/5   |  10  | P0-KHAN     | Ch 5, Ch 6  | Mat du lieu CSDL (xoa nham bang / hong dia, backup loi)
R08 |    3/5  |    3/5   |   9  | P1-CAO      | Ch 1, 3, 11 | Redis sap hoac mat ket noi giua gio cao diem
R09 |    4/5  |    2/5   |   8  | P2-THEO-DOI | Ch 1, Ch 3  | Tro ly AI ben thu ba cham &gt; 100s gay loi Cloudflare 524
R10 |    3/5  |    2/5   |   6  | P2-THEO-DOI | Ch 5, Ch 3  | Bao cao thong ke giang vien xuat cham 15 giay

Tong ket uu tien: P0-KHAN=5 (phai chan truoc go-live) | P1-CAO=3 | P2-THEO-DOI=2
Nhan xet: R03 (mat CSDL) chi co XacSuat=2/5 nhung ThietHai=5/5 (diem 10) van ep len P0-KHAN — vi mot lan xay ra la mat san pham.</div>

<p>Hãy nhìn sự đánh đổi cực rõ mà bảng này mang lại: <code>R09</code> (trợ lý AI chậm quá ngưỡng ~100–125 giây của Cloudflare) xảy ra rất hay (<code>4/5</code>), nhưng thiệt hại chỉ là <code>2/5</code> <em>chính nhờ</em> ta đã tách nó khỏi Tầng 0. Nhờ vậy bạn <strong>không</strong> đốt ba tuần dựng cụm AI đa vùng phức tạp trong khi <code>R02</code> (lộ CCCD sinh viên) và <code>R03</code> (sao lưu PostgreSQL chưa từng diễn tập phục hồi) vẫn còn để ngỏ. Bạn sẽ học sâu hơn về mô hình hoá mối đe doạ ở khoá <a href="/courses/threat-modeling">Threat Modeling &amp; Secure Design</a>, và ghép trọn bộ hồ sơ chuẩn bị ngày mở đăng ký cho LabFlow ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Bài 13.1</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Đánh giá sẵn sàng lên production (PRR — Production Readiness Review):</strong> Ở nhiều công ty, trước khi một dịch vụ hay tính năng lớn ra mắt, PRR thường là một bảng kiểm (checklist) ngắn 1–2 trang gồm: bảng phân tầng hành trình Tầng 0/1/2, dự báo tỉ lệ đỉnh/trung bình, bản đồ dữ liệu cá nhân và danh sách 5–10 rủi ro lớn nhất kèm người phụ trách.</li>
  <li><strong>Sổ đăng ký hoạt động xử lý dữ liệu (ROPA — Record of Processing Activities):</strong> Đội backend duy trì một bảng sống (thường sinh tự động từ migration CSDL ngay trong CI giống Demo 3) ghi rõ đang giữ dữ liệu cá nhân gì, vì mục đích gì, ai có quyền xem và khi nào phải xoá.</li>
  <li><strong>Rà lại Bảng rủi ro theo quý và sau sự cố:</strong> Bảng rủi ro không bao giờ là bản viết một lần rồi cất tủ. Sau mỗi đầu học kỳ, mỗi đợt sale hoặc mỗi sự cố thật, đội chấm lại điểm Xác suất và Thiệt hại — ví dụ ngay sau khi <code>cuongthai.com</code> gặp <code>no space left on device</code> ngày 18/08/2026 và chạy nhầm khoá production ngày 10/10/2026, cả hai rủi ro đó lập tức tăng mức ưu tiên cho tới khi có cron dọn đĩa tự động và hộp cát non-production.</li>
  <li><strong>Chốt trước "những thứ được phép tạm tắt" (Explicit Non-Goals):</strong> Quản lý sản phẩm (PM) và đội vận hành thống nhất trước bằng văn bản rằng báo cáo giảng viên và trợ lý AI được phép trả <code>503</code> trong 30 phút mở cổng — để người trực không phải chần chừ xin phép khi Tầng 0 đang cần cứu.</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống:</strong> 08:03 sáng ngày mở đăng ký học kỳ mới trên LabFlow. Hàng nghìn sinh viên đang đặt phòng; p99 của <code>POST /api/bookings</code> vọt quá 2 giây, giảng viên báo màn hình xuất báo cáo CSV quay mãi không ra, và một thành viên phát hiện dòng log lỗi <code>500</code> có dính số điện thoại sinh viên.</p>
<ol>
  <li><strong>Cứu Tầng 0 ngay trong 60 giây đầu:</strong> Gạt công tắc tắt tạm các tuyến Tầng 2 (<code>/api/reports/heavy</code>, trợ lý AI) để trả <code>503</code> nhanh — đúng như Demo 1 chứng minh, bước này giải phóng ngay CPU và kết nối CSDL cho đăng nhập, đặt phòng và mượn thiết bị.</li>
  <li><strong>Kiểm nhanh xem phòng hot có bị đặt lố không:</strong> Chạy truy vấn chỉ-đọc kiểm <code>available_seats &lt; 0</code> trên <code>lab_rooms</code> và kiểm bản ghi trùng trên <code>lab_bookings</code> để chắc chắn cửa giữ chỗ Redis Lua và ràng buộc CSDL vẫn đang giữ vững toàn vẹn dữ liệu.</li>
  <li><strong>Đóng băng toàn bộ deploy và migration:</strong> Báo ngay trên kênh trực rằng không ai được deploy mã mới, chạy migration hay sửa tay SQL giữa giờ cao điểm (tránh lặp lại lỗi đua deploy 03/07/2026 hay sập 502 ngày 18/08/2026 trên <code>cuongthai.com</code>).</li>
  <li><strong>Khoanh vùng đường rò PII trong log mà không khởi động lại bừa bãi:</strong> Không xoá sạch server hay khởi động lại CSDL trong hoảng loạn. Giảm mức log gỡ lỗi qua cấu hình động (hoặc tắt nhánh log thừa), ghi lại chính xác mốc thời gian xuất hiện dòng log lộ SĐT để tẩy sạch ngay sau khi qua đỉnh, và kiểm xem có token phiên nào bị lọt không (nếu có thì thu hồi ngay).</li>
  <li><strong>Ghi dòng thời gian và rà lại sau giờ cao điểm:</strong> Khi tải dịu xuống (khoảng 08:45), bật lại Tầng 2 từ từ, cập nhật Bảng rủi ro bằng số đo thực tế và đi tiếp quy trình hậu kiểm đầy đủ (bạn sẽ học kỹ quy trình con người khi sự cố ở khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>).</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Ứng dụng của bạn có 30 API và lưu lượng tăng 100 lần lúc mở đăng ký. Bạn bắt đầu xử lý từ đâu?"</strong>
    <br><em>Câu trả lời mẫu:</em> Trước hết phân loại toàn bộ endpoint theo hành trình người dùng quan trọng thành Tầng 0 (đăng nhập, đặt chỗ, mượn thiết bị), Tầng 1 (danh sách đọc nhiều qua đệm) và Tầng 2 (báo cáo nặng, AI). Bảo vệ Tầng 0 bằng cách cắt tạm Tầng 2 trả <code>503</code> sớm, đệm đường đọc nóng trên Redis, và dùng cập nhật nguyên tử + ràng buộc CSDL cho dòng tranh chấp cao.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao trả <code>503</code> cho trang báo cáo thay vì để nó xếp hàng chờ?" — Vì truy vấn nặng vẫn chiếm kết nối CSDL và CPU, đẩy p99 của Tầng 0 từ vài mili-giây lên hàng trăm mili-giây hoặc nhiều giây (như Demo 1 đã đo).
    <br><em>Lỗi hay gặp:</em> Chỉ trả lời "nâng cấu hình server to hơn" mà không tách hành trình lõi và không giải quyết tranh chấp dòng nóng.</li>
  <li><strong>[Intern / Fresher] "Làm sao chống đặt lố chỗ (oversell) khi 500 người cùng bấm đặt 5 ghế cuối trong cùng một mili-giây?"</strong>
    <br><em>Câu trả lời mẫu:</em> Tuyệt đối không dùng <code>SELECT</code> rồi <code>UPDATE</code> rời rạc ở mã ứng dụng. Dùng cửa giữ chỗ nguyên tử (Redis Lua script kiểm hạn mức + chống đặt trùng trong một bước, hoặc lệnh SQL nguyên tử <code>UPDATE ... WHERE seats &gt; 0 RETURNING ...</code> / khoá dòng) kết hợp ràng buộc CSDL <code>CHECK (seats &gt;= 0)</code> và <code>UNIQUE</code> làm lớp phòng thủ thứ hai.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Redis Lua đã nguyên tử rồi, sao vẫn cần thêm <code>CHECK</code> và <code>UNIQUE</code> trong PostgreSQL?" — Vì Redis có thể khởi động lại, mất trạng thái RAM hoặc bị một script/công cụ quản trị khác bỏ qua; CSDL mới là nguồn chân lý cuối cùng.
    <br><em>Lỗi hay gặp:</em> Chỉ khoá nút bấm bằng JavaScript ở frontend (bị vượt qua dễ dàng bằng curl, bot hoặc mở hai tab).</li>
  <li><strong>[1–2 năm] "Ngoài bảng <code>users</code>, dữ liệu cá nhân thường rò rỉ ở những chỗ nào trong hệ thống Node.js + PostgreSQL + Redis?"</strong>
    <br><em>Câu trả lời mẫu:</em> Ít nhất bốn nơi hay bị bỏ quên: khoá phiên Redis nhét nguyên hồ sơ thay vì chỉ <code>userId</code>; log ứng dụng/nginx/Sentry quên che query string và <code>req.body</code>; bản sao lưu SQL và tệp CSV xuất báo cáo không mã hoá bị chép về laptop; và các cột ghi chú tự do (<code>deposit_note</code>) hoặc prompt gửi sang API AI bên thứ ba.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Chỉ quét tên cột như <code>email</code>, <code>phone</code> đã đủ chưa?" — Chưa, vì nhân viên và người dùng thường gõ thẳng SĐT/CCCD vào ô ghi chú tự do, chỉ quét nội dung theo mẫu regex mới phát hiện được.
    <br><em>Lỗi hay gặp:</em> Trả lời "bên em dùng HTTPS rồi nên an toàn" (HTTPS chỉ mã hoá trên đường truyền, không bảo vệ log, Redis, bản sao lưu hay tệp CSV).</li>
  <li><strong>[3+ năm] "Trong Bảng rủi ro (Xác suất × Thiệt hại) ở Demo 4, mất CSDL (<code>R03</code>) chỉ có điểm 2×5=10, thấp hơn rủi ro dev chạy nhầm khoá production (<code>R06</code>, 3×4=12) hay một lỗi AI thường gặp chấm 4×3=12. Vì sao <code>R03</code> vẫn được đẩy lên P0 làm trước?"</strong>
    <br><em>Câu trả lời mẫu:</em> Thang rủi ro không tuyến tính ở cực đại: các sự cố Thiệt hại = 5 mang tính sinh tử (mất dữ liệu không khôi phục được hoặc lộ PII hàng loạt chỉ cần xảy ra một lần là mất sản phẩm, như bài học GitLab 2017). Chính vì vậy Bảng rủi ro dùng <strong>luật ghi đè Thiệt hại = 5</strong> để đẩy <code>R03</code> (2×5=10) lên P0-KHẨN, xếp trước các mục P1 có tích cao hơn như <code>R06</code> (3×4=12) hay lỗi tính năng 4×3=12. Đồng thời, nhờ tách trợ lý AI sang Tầng 2 kèm công tắc ngắt nên thiệt hại của nó hạ từ 3 xuống 2 (<code>R09</code> = 4×2=8), giúp toàn đội dồn lực bịt năm rủi ro P0 sinh tử trước.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Khi nào bạn sẽ đổi thứ tự ưu tiên này?" — Khi một rủi ro P1 tăng xác suất đến mức liên tục làm sập Tầng 0 (ví dụ đầy đĩa <code>R07</code> nhảy lên 4×4=16) hoặc khi AI trở thành tính năng thu phí thuộc Tầng 0.
    <br><em>Lỗi hay gặp:</em> Nhân cơ học Xác suất × Thiệt hại (<code>12 &gt; 10</code>) mà bỏ qua luật ghi đè Thiệt hại = 5, khiến sao lưu không được kiểm thử cho tới khi mất dữ liệu thật.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/vhl-0-2-labflow-van-hanh/01-ba-hanh-trinh-va-do-tre.mjs</code> trên máy bạn, sau đó sửa <code>x &lt; 1200000</code> trong <code>qBaoCaoNang</code> thành <code>x &lt; 2400000</code> rồi so sánh mức tăng p99 của Tầng 0 ở Kịch bản 2 so với Kịch bản 3.</li>
    <li>Mở <code>chay/vhl-0-2-labflow-van-hanh/02-dinh-dang-ky-flash-sale-tranh-chap.mjs</code>, thêm một tài nguyên nóng thứ hai (<code>KIT-ESP32</code> có 3 bộ) vào Phần B dùng cùng <code>LUA_GIU_CHO</code>, và đổi <code>giaDinh.sinhVienActive</code> thành <code>15000</code> để tính lại tỉ lệ đỉnh/trung bình.</li>
    <li>Mở <code>chay/vhl-0-2-labflow-van-hanh/03-ban-do-va-quet-du-lieu-ca-nhan.mjs</code>, sửa <code>session:bad_7c2d</code> để chỉ lưu <code>{ studentId: 2, role: 'student' }</code>, bỏ số CCCD trong <code>deposit_note</code>, và thêm một bước quét nội dung cột <code>deposit_note</code> trực tiếp trong SQLite trước khi xuất dump.</li>
    <li>Mở <code>chay/vhl-0-2-labflow-van-hanh/04-bang-rui-ro-xac-suat-thiet-hai.mjs</code> và bổ sung thêm hai rủi ro thật từ đồ án của chính bạn (hoặc từ <code>cuongthai.com</code>), rồi kiểm tra xem hàm <code>xepMuc</code> xếp chúng vào <code>P0-KHAN</code>, <code>P1-CAO</code> hay <code>P2-THEO-DOI</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Demo 1 cho thấy p99 của Tầng 0 giảm ít nhất 10 lần khi <code>/api/reports/heavy</code> trả <code>503</code>; Demo 2 kết thúc với <code>Oversell: 0</code> cho cả phòng lẫn bộ kit; Demo 3 báo <code>SACH</code> ở cả hai khoá phiên Redis và <code>labflow-backup.sql</code> chỉ còn <code>CCCD_12_SO=2</code>; và Demo 4 in đủ 12 rủi ro đã sắp thứ tự gọn gàng. Bước tiếp theo: áp dụng trọn Mục 0 vào <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-3-lab">Bài 0.3 — 🧪 Lab chương 0 + 🛠 Mốc dự án 0</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Critical User Journey — CUJ (Hành trình người dùng quan trọng)</span><span class="v">Chuỗi thao tác từ đầu đến cuối mà nếu hỏng sẽ chặn mục đích cốt lõi của người dùng (đăng nhập, đặt phòng, mượn thiết bị).</span></div>
  <div class="kv"><span class="k">Service Tier (Tầng ưu tiên dịch vụ)</span><span class="v">Mức phân hạng (Tầng 0 / 1 / 2) quyết định tính năng nào được bảo vệ tối đa và tính năng nào bị tắt trước khi quá tải.</span></div>
  <div class="kv"><span class="k">Peak-to-Average Ratio (Tỉ lệ đỉnh trên trung bình)</span><span class="v">Lưu lượng đỉnh chia cho lưu lượng trung bình — cho thấy vì sao thuê máy theo trung bình ngày sẽ sập lúc mở cổng.</span></div>
  <div class="kv"><span class="k">Hot-Row Contention (Tranh chấp dòng nóng)</span><span class="v">Hàng trăm lệnh ghi đồng thời cùng tranh một dòng dữ liệu duy nhất (ví dụ 5 ghế cuối của một phòng lab giờ đẹp).</span></div>
  <div class="kv"><span class="k">Oversell (Đặt lố / bán quá tồn kho)</span><span class="v">Xác nhận nhiều đơn đặt phòng hoặc phiếu mượn hơn số lượng thật do đọc và ghi tồn kho không nguyên tử.</span></div>
  <div class="kv"><span class="k">PII — Personally Identifiable Information (Dữ liệu cá nhân)</span><span class="v">Mọi thông tin nhận diện hoặc gắn được tới một cá nhân thật (họ tên, MSSV, email, SĐT, CCCD, địa chỉ IP).</span></div>
  <div class="kv"><span class="k">Data Inventory / Data Map (Bản đồ dữ liệu)</span><span class="v">Danh mục cập nhật thường xuyên mọi bảng CSDL, bộ đệm, log, bản sao lưu, tệp xuất và bên thứ ba đang giữ dữ liệu cá nhân.</span></div>
  <div class="kv"><span class="k">Risk Matrix (Bảng rủi ro Xác suất × Thiệt hại)</span><span class="v">Bảng chấm điểm ưu tiên giúp đội tập trung xử lý năm rủi ro sinh tử P0 trước khi tối ưu các lỗi ít đau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không phải mọi endpoint đều ngang hàng: chia LabFlow thành <strong>Tầng 0</strong> (đăng nhập, đặt phòng, mượn thiết bị), <strong>Tầng 1</strong> (danh sách đọc qua đệm/thông báo) và <strong>Tầng 2</strong> (báo cáo nặng, trợ lý AI) — tạm tắt Tầng 2 bằng <code>503</code> sớm đã kéo p99 của Tầng 0 từ <strong>691,9 ms</strong> xuống <strong>1,6 ms</strong> trong Demo 1.</li>
  <li>Ngày mở đăng ký đầu kỳ hành xử y như flash sale: lưu lượng có thể vọt <strong>144×–360×</strong> ngày thường và dồn vào một dòng phòng nóng, biến code <code>SELECT → UPDATE</code> ngây thơ thành đặt lố tức thì (40 đơn cho 5 ghế) nếu thiếu cửa Redis Lua nguyên tử + ràng buộc PostgreSQL <code>CHECK</code>/<code>UNIQUE</code>.</li>
  <li>Dữ liệu cá nhân sinh viên không nằm yên trong một bảng CSDL — nó chảy sang phiên Redis, log, CSV giảng viên, bản sao lưu SQL và cả cột ghi chú tự do (<code>deposit_note</code>), nên phải tự động kiểm kê cả lược đồ lẫn nội dung.</li>
  <li>Nguyên tắc vàng bảo vệ dữ liệu: thu thập tối thiểu (tránh lưu đủ 12 số CCCD nếu không thật sự cần) và luôn đối chiếu văn bản gốc khi làm việc với Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 và Nghị định 356/2025/NĐ-CP.</li>
  <li><strong>Bảng rủi ro (Xác suất × Thiệt hại)</strong> kèm <strong>luật ghi đè Thiệt hại = 5</strong> giúp bạn dồn thời gian vào đúng năm rủi ro P0 có thể giết chết LabFlow: sập đỉnh đăng ký, đặt lố chỗ, deploy hỏng, lộ dữ liệu cá nhân và mất CSDL không khôi phục được.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Mục lục đầy đủ</span><span class="lc-sub">Tài liệu nền tảng về định hình độ tin cậy quanh hành trình người dùng, phân tầng dịch vụ và quản trị rủi ro bằng số đo.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Cảnh báo trên SLO</span><span class="lc-sub">Cách chuyển hành trình người dùng quan trọng thành chỉ số SLI đo được và cảnh báo hành động được (nối thẳng sang Chương 1).</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Trụ cột Độ tin cậy (Reliability Pillar)</span><span class="lc-sub">Bộ nguyên tắc cô lập tải, bỏ bớt tải, phân tích điểm lỗi và chuẩn bị cho các đợt tăng tải có lịch hẹn.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tham khảo ràng buộc <code>CHECK</code>, <code>UNIQUE</code>, kiểm soát đồng thời và truy vấn lược đồ qua <code>information_schema</code>.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tham khảo chạy script Lua nguyên tử (<code>EVAL</code>), duyệt khoá không chặn (<code>SCAN</code>) và đặt thời hạn TTL cho phiên.</span></span>
</a>
<a class="link-card" href="https://gdpr-info.eu/art-33-gdpr/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">GDPR Điều 33 — Thông báo vi phạm dữ liệu cá nhân</span><span class="lc-sub">Chuẩn tham khảo quốc tế (72 giờ khi khả thi), hữu ích để đối chiếu cùng Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP của Việt Nam.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức GitLab — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Báo cáo sự cố chứng minh vì sao rủi ro mất CSDL có Xác suất thấp nhưng Thiệt hại = 5 luôn phải xếp vào P0-KHẨN.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare — Sự cố ngày 18/11/2025</span><span class="lc-sub">Hậu kiểm chính thức cho thấy một tệp cấu hình vượt giới hạn có thể gây sập Tầng 0 toàn cầu khi thiếu chốt kiểm.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — 🧪 Lab 0: LabFlow Operations Baseline & Milestone 0|||0.3 — 🧪 Lab chương 0: Đường nền vận hành LabFlow + 🛠 Mốc dự án 0",
      slug: "vhl-0-3-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp thực hành toàn Chương 0: vá 5 lỗ hổng vận hành trên LabFlow mini (readiness, bỏ tải Tầng 2, chống oversell, tắt êm, che PII), đo lại trước–sau bằng máy tạo tải mở, và chốt Hồ sơ Mốc dự án 0.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.3 · 🧪 Lab 0 &amp; 🛠 Course Project Milestone 0</span>
<h2>Prove LabFlow is ready before opening day — fix 5 operational gaps and lock Milestone 0</h2>
<p class="lead">You have seen why operations fails, built the local LabFlow mini stack, and mapped critical user journeys, registration peaks, personal data, and risks. Now put all four Chapter 0 lessons together in one timed pre-launch audit: run a deliberately broken baseline, fix all 5 operational gates with real numbers, and publish Milestone 0 for your chosen project track.</p>

<div class="callout ok">
  <p>↪ Built on <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-8-bat-dau-tai-day">Lesson 0.8</a> (graceful shutdown &amp; project tracks), <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-9-bat-dau-hoc-xong">Lesson 0.9</a> (three operational disasters &amp; timed drills), <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a> (4-tier lab stack &amp; open-model load), and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">Lesson 0.2</a> (Tier 0/1/2 journeys, registration peak, 5-location PII map, Risk Matrix). If you need a refresher on the foundational web API or PII log redaction basics, see <a href="/courses/api-design/learn?lessonSlug=api-0-3-du-an-labflow">API Design 0.3</a> and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Logs A–Z 16.3</a> — here we test and prove all five operational mechanisms together as one live gate.</p>
</div>

<h3>1. Real-world scenario: 7 days before registration opens</h3>
<p>Think of this lab like an <strong>aircraft pre-flight inspection</strong>: a plane does not take off just because the engine starts on the apron. The crew walks a numbered checklist — fuel, brakes, cabin pressure, radio, emergency slides — and signs off only when every gauge reads green under test.</p>
<p>Your team is 7 days away from FPTU semester lab registration day for <strong>LabFlow</strong>. The feature code “works on localhost”: students can list rooms, click Book, lecturers can export heavy reports, and sessions live in Redis. Yet if you ship this build into a 08:00 registration spike, five quiet flaws will turn a routine morning into a major incident — the exact same class of flaws seen in real outages on <code>cuongthai.com</code> (deploy race 03/07/2026, broken container causing ~7 minutes of 502 on 18/08/2026, dev script polluting production R2 with 98 test files on 10/10/2026) and at global scale (GitLab.com 31/01/2017, Cloudflare 18/11/2025, Ticketmaster 15/11/2022).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Gate 1 · Readiness</span><span class="lz-v">Honest <code>/readyz</code> returning <code>503</code> only on shutdown or hard write-DB failure — reporting Redis/replica issues as <code>200</code> + <code>"degraded"</code> so the load balancer does not pull the whole cluster</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 2 · Tier Isolation</span><span class="lz-v">Redis cache on Tier 0 (<code>/api/rooms</code>, <code>n = 300</code> samples) + early <code>503</code> load shedding on Tier 2 (<code>/api/reports/heavy</code>) under open load</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 3 · Peak Integrity</span><span class="lz-v">Atomic Redis Lua reserve + <code>SADD</code> dedup + DB <code>CHECK (seats_left &gt;= 0)</code> + <code>UNIQUE</code> + rollback compensation</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 4 · Safe Drain</span><span class="lz-v">Graceful shutdown draining all in-flight requests to 0 dropped before closing connections</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 5 · PII Hygiene</span><span class="lz-v">Minimal Redis session (<code>studentId</code> + <code>role</code> only) + never put <code>phone</code>/<code>cccd</code> in log strings (<code>maskPii</code> only as a secondary safety net)</span></div>
</div>

<h3>2. Lab workflow and numbered requirements</h3>
<p>Treat this like a timed Production Readiness Review (PRR) ticket. Target time: <strong>45–60 minutes</strong> for the 5 coding gates, plus <strong>20–30 minutes</strong> for Milestone 0.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Run broken starter</span><span class="lz-d">Execute <code>01-khoi-dau-labflow-hong.mjs</code> and record all 5 failing baseline metrics.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Harden 5 gates</span><span class="lz-d">Patch readiness, Tier 2 shedding, atomic booking, graceful drain, and PII masking.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Prove 5/5 PASS</span><span class="lz-d">Re-run the exact same audit harness and verify every number improves.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Fill Milestone 0</span><span class="lz-d">Document CUJs, peak ratio, 5-location PII map, and Risk Matrix for your chosen track.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Score 10/10</span><span class="lz-d">Run <code>03-moc-du-an-0-kiem-duyet.mjs</code> to verify your Milestone 0 dossier passes.</span></div>
</div>

<ol>
  <li><strong>Gate 1 — Honest <code>/readyz</code> (without taking down the whole cluster):</strong> Replace the hardcoded <code>200 &#123; ready: true &#125;</code> endpoint so it genuinely probes the write database (<code>dbWrite</code>), read-only connection (<code>dbRead</code>), and Redis (<code>PING</code>). Return <code>503</code> <em>only</em> when <code>shuttingDown</code> is true or a <strong>hard dependency</strong> without which the pod cannot serve anything (<code>dbWrite</code>) fails. If a degradable shared dependency (Redis or read replica) fails, keep returning <code>200</code> with <code>"degraded": ["redis"]</code> (or <code>"dbRead"</code>) — otherwise every pod sees Redis fail at once, the load balancer pulls the entire fleet, and Tier 0 goes completely dark! Instead, let <code>GET /api/rooms</code> fall back to reading the DB and let <code>POST /api/bookings</code> return <code>503</code> on its own route.</li>
  <li><strong>Gate 2 — Protect Tier 0 under open-model load (<code>n = 300</code> samples):</strong> Serve <code>GET /api/rooms</code> from Redis cache (populated from the read-only connection on miss, TTL 15 s, falling back cleanly to DB if Redis fails) and put a peak kill switch on Tier 2 <code>GET /api/reports/heavy</code> returning <code>503</code> with <code>Retry-After: 5</code>. Keep Tier 0 <code>p99 &lt; 30 ms</code> measured across <code>n = 300</code> requests (enough samples for a statistically meaningful 99th percentile, unlike tiny <code>n = 20</code> runs where <code>p99</code> just equals the single max) while 10 heavy report requests arrive concurrently from an independent <code>Worker</code> thread.</li>
  <li><strong>Gate 3 — Zero oversell and zero duplicate bookings at 00:00 peak:</strong> Under 30 distinct students plus 5 double-clicks fighting for 5 seats in <code>LAB-A201</code>, enforce an atomic Redis Lua script (check duplicate + check seats + decrement + mark booked) backed by database constraints <code>CHECK (seats_left &gt;= 0)</code> and <code>UNIQUE (student_code, room_code)</code> inside a transaction, plus compensating rollback in Redis if the DB commit fails. Final state must be <code>HTTP 201 = 5</code>, <code>seats_left = 0</code>, <code>total rows = 5</code>, <code>duplicate students = 0</code>.</li>
  <li><strong>Gate 4 — Graceful shutdown with 0 dropped requests:</strong> Flip <code>shuttingDown = true</code> (so <code>/readyz</code> returns <code>503</code> immediately), stop accepting new connections via <code>server.close()</code>, and let all 6 in-flight requests on <code>/api/slow-checkout</code> finish with <code>HTTP 200</code> (<code>dropped = 0/6</code>).</li>
  <li><strong>Gate 5 — Clean PII hygiene in Redis &amp; logs:</strong> Strip <code>phone</code> and <code>cccd</code> from Redis session keys (store only <code>studentId</code> and <code>role</code>), and <strong>omit <code>phone</code> and <code>cccd</code> from booking log strings completely</strong> (log only <code>studentId</code> and <code>room</code>), keeping <code>maskPii()</code> strictly as a secondary safety net so the scanner reports <code>0</code> Redis leaks and <code>0</code> log lines containing PII fields or raw patterns.</li>
  <li><strong>Deliverable 6 — Milestone 0 Operations Dossier:</strong> Apply the same audit structure to your registered course project track (LabFlow, FlashCart, ExamHub, ClinicQueue, TicketBox Mini, or Custom) and pass the 10-point automated scorecard.</li>
</ol>

<h3>3. Starter code (runs for real — and fails all 5 gates)</h3>
<p>This starter script requires <code>cong-cu/redis-tam.mjs</code> built in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a> and Node 22.13+ (built-in <code>node:sqlite</code>; on Node 22.5–22.12 add <code>--experimental-sqlite</code>) plus a local <code>redis-server</code>. We intentionally use <code>node:sqlite</code> + real Redis 8.2.2 in the self-contained starter so every learner can run it in under 3 seconds even if local PostgreSQL shared memory is busy; right below the starter you will also see the exact PostgreSQL primary + streaming replica <code>/readyz</code> SQL to plug in on your PostgreSQL stack from Lesson 0.1.</p>

<pre><code class="language-javascript">// chay/vhl-0-3-lab/01-khoi-dau-labflow-hong.mjs
// STARTER CODE (BROKEN) — contains 5 deliberate Chapter 0 operational flaws.
// Requires cong-cu/redis-tam.mjs from Lesson 0.1 and ioredis.

import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { Worker } from 'node:worker_threads';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const API_PORT = 19840;
const REDIS_PORT = 19843;

// ... timeout guard (20 s) &amp; percentile() helper ...

// Schema WITHOUT defensive CHECK / UNIQUE constraints:
db.exec(&#96;
  CREATE TABLE lab_rooms (code TEXT PRIMARY KEY, name TEXT NOT NULL, seats_left INTEGER NOT NULL);
  CREATE TABLE lab_bookings (id INTEGER PRIMARY KEY AUTOINCREMENT, student_code TEXT NOT NULL, room_code TEXT NOT NULL);
  INSERT INTO lab_rooms VALUES ('LAB-A201', 'Phong IoT &amp; Nhung', 5), ('LAB-B102', 'Phong Mang May Tinh', 20);
&#96;);

// FLAW 5: raw phone &amp; CCCD stored in Redis session
await redis.set('session:sv_se180001', JSON.stringify({
  studentId: 'SE180001', role: 'student', phone: '0912345678', cccd: '079204001234'
}), 'EX', 300);

server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{API_PORT}&#96;);

  // FLAW 1: fake /readyz ignores DB and Redis
  if (url.pathname === '/readyz') {
    res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
    return res.end(JSON.stringify({ ready: true, note: 'fake-readyz' }));
  }

  // FLAW 2: heavy Tier 2 work blocks event loop, no 503 load shedding
  if (url.pathname === '/api/reports/heavy') {
    const digest = crypto.pbkdf2Sync('report-heavy', 'labflow-salt', 300000, 32, 'sha512').toString('hex');
    res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
    return res.end(JSON.stringify({ ok: true, digest: digest.slice(0, 12) }));
  }

  // FLAW 3 &amp; 5: naive check-then-write race + raw PII written into appLogs
  if (url.pathname === '/api/bookings' &amp;&amp; req.method === 'POST') {
    const student = (url.searchParams.get('student') || 'SE180001').replace(/[^A-Za-z0-9_-]/g, '');
    const room = (url.searchParams.get('room') || 'LAB-A201').replace(/[^A-Za-z0-9_-]/g, '');
    appLogs.push(&#96;POST /api/bookings student=&#36;{student} room=&#36;{room} phone=&#36;{phone} cccd=&#36;{cccd}&#96;);
    const row = stmtGetSeats.get(room);
    if (!row || row.seats_left &lt;= 0) { res.writeHead(409); return res.end('{"error":"het_cho"}'); }
    await new Promise((r) =&gt; setTimeout(r, 30)); // race window
    stmtDecSeat.run(room);
    stmtInsertBooking.run(student, room);
    res.writeHead(201); return res.end(JSON.stringify({ booked: true, student, room }));
  }
});

// FLAW 4 (in audit harness): abrupt shutdown severs active sockets
server.closeAllConnections();
server.close();</code></pre>

<p>Run the starter code as-is (measured on authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2, single run — numbers on your machine will differ):</p>
<pre><code class="language-bash">node chay/vhl-0-3-lab/01-khoi-dau-labflow-hong.mjs</code></pre>
<div class="out">=== LAB 0 — MA KHOI DAU (BAN CHUA SUA, CO 5 LO HONG VAN HANH) ===
May do: macOS arm64, Node v26.8.1, node:sqlite, Redis 8.2.2

[Cong 1 — Readiness &amp; Dependency Check]
  GET /readyz =&gt; HTTP 200 {"ready":true,"note":"fake-readyz"}
  Ket qua: TRUOT (readyz gia, khong kiem CSDL ghi va khong bao trang thai suy giam)

[Cong 2 — Tach Tang 0 / Tang 2 duoi tai MO (Worker doc lap: n=300 req Tang 0 + 10 req Tang 2)]
  Tang 0 (/api/rooms, n=300): p50=4.5 ms | p95=69.2 ms | p99=74.9 ms (nguong dat: p99 &lt; 30 ms)
  Ket qua: TRUOT (Tang 2 chan event loop keo p99 Tang 0 tang vot)

[Cong 3 — Dinh dang ky (30 SV + 5 bam dup tranh 5 cho LAB-A201)]
  HTTP 201 thanh cong: 35/35 | seats_left trong CSDL: -30 | tong don: 35 | don trung SV: 5
  Ket qua: TRUOT (OVERSELL nang + cho phep bam dup!)

[Cong 4 — Tat em (Graceful Shutdown) voi 6 request dang xu ly]
  Hoan thanh: 0/6 | Roi giua chung: 6/6
  Ket qua: TRUOT (tat tho lam roi request dang xu ly)

[Cong 5 — Kiem ke &amp; quet ro ri du lieu ca nhan (PII)]
  Redis session:sv_se180001 lo PII: 2 truong | Dong log chua PII tho: 35/35
  Ket qua: TRUOT (ro ri SDT/CCCD trong Redis va app log)

&gt;&gt;&gt; TONG KET KIEM DUYET BAN KHOI DAU: 0/5 cong DAT — CHUA DU CHUAN LEN PRODUCTION &lt;&lt;&lt;</div>

<p>Look closely at those five numbers: <code>seats_left</code> sank to <strong>-30</strong> (35 bookings for a 5-seat room!), Tier 0 <code>p99</code> across <code>n = 300</code> samples jumped to <strong>74.9 ms</strong> (and <code>p95 = 69.2 ms</code>) because of 10 lecturer report clicks blocking the event loop, all <strong>6/6</strong> in-flight checkouts crashed during shutdown, and every single booking line leaked raw Vietnamese phone + CCCD numbers into the logs.</p>

<div class="callout ok">
  <h4>How this runnable <code>node:sqlite</code> lab maps 1-to-1 to PostgreSQL in production</h4>
  <p>Because this self-contained lab runs on built-in <code>node:sqlite</code> + real Redis 8.2.2 (so it runs reliably even when host PostgreSQL shared memory <code>SHMMNI</code> is exhausted), keep this exact mapping in mind when porting your solution to your Lesson 0.1 PostgreSQL primary + streaming replica stack:</p>
  <table>
    <thead>
      <tr><th>In this runnable lab (<code>node:sqlite</code>)</th><th>Production equivalent on PostgreSQL</th></tr>
    </thead>
    <tbody>
      <tr><td><code>dbWrite</code> (WAL mode) + <code>SELECT 1</code> in <code>/readyz</code></td><td><strong>PostgreSQL Primary</strong>: <code>SELECT 1</code> and <code>SELECT pg_is_in_recovery()</code> returning <code>'f'</code> (hard check in <code>/readyz</code> =&gt; <code>503</code> if primary fails)</td></tr>
      <tr><td><code>dbRead</code> (<code>readOnly: true</code>) + <code>SELECT 1</code></td><td><strong>PostgreSQL Streaming Replica</strong>: <code>SELECT pg_is_in_recovery()</code> returning <code>'t'</code> (degradable =&gt; report in <code>"degraded"</code> with HTTP <code>200</code>, fall back reads to primary)</td></tr>
      <tr><td><code>BEGIN IMMEDIATE</code> + <code>UPDATE lab_rooms SET seats_left = seats_left - 1 WHERE code = ? AND seats_left &gt; 0</code></td><td><code>BEGIN; UPDATE lab_rooms SET seats_left = seats_left - 1 WHERE code = $1 AND seats_left &gt; 0 RETURNING seats_left; INSERT INTO lab_bookings ...; COMMIT;</code> (row-level exclusive lock under MVCC — other rooms stay unblocked)</td></tr>
      <tr><td><code>CHECK (seats_left &gt;= 0)</code> and <code>UNIQUE (student_code, room_code)</code></td><td>Identical ANSI SQL constraints enforced identically by PostgreSQL as the durable source-of-truth wall</td></tr>
    </tbody>
  </table>
</div>

<p><strong>PostgreSQL primary + streaming replica queries for Gate 1 &amp; monitoring</strong> <em>(not re-executed inside this lab because host SysV shared memory <code>SHMMNI</code> was full during authoring; the exact live primary/replica commands — returning <code>primary=f | replica=t</code> and <code>streaming | sync=async | lag_bytes=0</code> — already ran live in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>’s <code>chay/vhl-0-1-cai-lab/01-pg-primary-replica.mjs</code>. Notice the critical split: only the primary check belongs in <code>/readyz</code>’s <code>503</code> path; replication lag belongs in monitoring/alerts, NEVER in a <code>503</code> readiness check!):</em></p>
<pre><code class="language-sql">-- 1) HARD check in /readyz on Primary: must return 'f' (accepts writes); fail =&gt; 503
SELECT pg_is_in_recovery();

-- 2) Degradable check on Streaming Replica: must return 't' (read-only);
--    if replica fails, keep /readyz HTTP 200 with "degraded":["dbRead"] and fall back reads to Primary
SELECT pg_is_in_recovery();

-- 3) MONITORING / ALERTING ONLY (DO NOT return 503 in /readyz!):
--    Alert on-call if WAL lag exceeds your threshold; pulling pods on replica lag would cause a full outage
SELECT coalesce(max(pg_wal_lsn_diff(sent_lsn, replay_lsn)), -1) AS lag_bytes
FROM pg_stat_replication
WHERE state = 'streaming';</code></pre>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Running an open-model load generator inside the SAME Node event loop as the server (Coordinated Omission).</strong> First, three quick definitions: <strong>p99</strong> (99th percentile) is the latency ceiling experienced by 99% of requests (out of 300 requests, only the slowest 3 exceed <code>p99</code>); an <strong>open model</strong> sends requests on a fixed wall-clock schedule (e.g., 1 request every 5 ms) regardless of whether previous requests finished, matching real students clicking at 08:00; and <strong>Coordinated Omission</strong> is a measurement distortion where the load generator pauses in lockstep with a stalled server, silently omitting the queue wait time real users suffered. If your client’s <code>setTimeout</code> runs inside the same Node process that gets blocked by <code>pbkdf2Sync</code>, the client timer freezes alongside the server, so <code>performance.now()</code> starts ticking <em>only after</em> the stall ends! Always isolate the load generator in a separate <code>Worker</code> thread, process, or machine.</p>
</div>

<p>We proved this trap live on the exact same blocked server (<code>n = 300</code> Tier 0 requests + 10 Tier 2 requests, single run on macOS arm64, Node v26.8.1 — your numbers will vary):</p>
<pre><code class="language-bash">node chay/vhl-0-3-lab/04-bay-coordinated-omission.mjs</code></pre>
<div class="out">=== DEMO BAY COORDINATED OMISSION (CUNG MAY CHU BI CHAN EVENT LOOP) ===
May do: macOS arm64, Node v26.8.1, n=300 req Tang 0 + 10 req Tang 2
  1) Do CHUNG event loop (SAI):     p50=2.1 ms | p95=5.3 ms | p99=7.5 ms | req &gt;30ms: 0/300
  2) Do bang Worker doc lap (DUNG): p50=1.6 ms | p95=66.4 ms | p99=71.6 ms | req &gt;30ms: 91/300</div>
<p>Same server, same blocking bug — yet measuring from the same event loop falsely reported <code>p99 = 7.5 ms</code> with <code>0/300</code> slow requests, while the independent <code>Worker</code> exposed the truth: <code>p99 = 71.6 ms</code> and <strong>91/300</strong> requests stuck over 30 ms!</p>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Treating a green <code>/healthz</code> or “just a dev test” as harmless.</strong> A fake <code>/readyz</code> keeps routing live traffic into a half-dead container (exactly how a misbuilt image on <code>cuongthai.com</code> caused ~7 minutes of 502 on 18/08/2026), and leaving raw PII or production keys in a quick script creates silent leaks (just like the 10/10/2026 incident where dev tests wrote 98 files to production R2 and sent real emails). Automated gates catch what human eyes miss at 02:00.</p>
</div>

<h3>4. Three-level hints (open one level at a time)</h3>
<p>Try fixing <code>01-khoi-dau-labflow-hong.mjs</code> into your own file first. Read only the level you need.</p>

<div class="callout warn">
  <h4>Hint Level 1 — Direction (what mechanism solves each gate)</h4>
  <ul>
    <li><strong>Gate 1:</strong> Wrap <code>SELECT 1</code> on <code>dbWrite</code> (hard dependency), <code>SELECT 1</code> on <code>dbRead</code>, and <code>await redis.ping()</code> in <code>try/catch</code>; check <code>shuttingDown</code> first. Return <code>503</code> <em>only</em> when <code>shuttingDown</code> or <code>!dbWriteOk</code>; for failed <code>dbRead</code>/<code>redis</code>, return <code>200</code> with <code>degraded: ["redis"]</code> (or <code>"dbRead"</code>) and let each route degrade independently.</li>
    <li><strong>Gate 2:</strong> Cache the serialized room JSON in Redis (<code>EX 15</code>, with DB fallback on Redis error) and short-circuit <code>/api/reports/heavy</code> with HTTP <code>503</code> when a peak kill-switch flag is enabled.</li>
    <li><strong>Gate 3:</strong> Move the check-and-decrement out of Node’s async gap into a single Redis Lua script (returning <code>503</code> cleanly if Redis is down), and add database <code>CHECK</code> + <code>UNIQUE</code> constraints plus <code>WHERE seats_left &gt; 0</code> as your second wall.</li>
    <li><strong>Gate 4:</strong> Never call <code>server.closeAllConnections()</code> on graceful stop; flip <code>shuttingDown = true</code> first, then await <code>server.close(resolve)</code>.</li>
    <li><strong>Gate 5:</strong> Shrink the session payload at write time (<code>studentId</code> + <code>role</code> only), <strong>remove <code>phone</code> and <code>cccd</code> from log strings completely</strong>, and keep <code>maskPii()</code> as a secondary safety net.</li>
  </ul>
</div>

<div class="callout warn">
  <h4>Hint Level 2 — Concrete edge cases to handle</h4>
  <ul>
    <li><strong>Compensation on Gate 3:</strong> What happens if Redis Lua decrements <code>seats</code> from 5 to 4, then the database transaction fails? Catch the DB error, run <code>ROLLBACK</code>, and execute <code>redis.incr(seatsKey)</code> + <code>redis.srem(setKey, student)</code> so you do not permanently leak a phantom seat!</li>
    <li><strong>Cache invalidation:</strong> After a successful booking commit in Gate 3, delete <code>labflow:cache:rooms</code> so subsequent <code>GET /api/rooms</code> calls reflect the updated seat count.</li>
    <li><strong>Readiness during drain:</strong> Before calling <code>server.close()</code>, set <code>shuttingDown = true</code> so a load balancer probing <code>/readyz</code> immediately receives <code>503</code> and stops sending new traffic while existing requests finish.</li>
  </ul>
</div>

<div class="callout ok">
  <h4>Hint Level 3 — Near-solution skeleton for Lua atomic reserve &amp; PII hygiene</h4>
  <pre><code class="language-javascript">// Redis Lua script: return -2 (duplicate), -1 (sold out), or remaining seats (&gt;= 0)
const LUA_RESERVE = &#96;
  if redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 1 then return -2 end
  local left = tonumber(redis.call('GET', KEYS[1]) or '0')
  if left &lt;= 0 then return -1 end
  redis.call('DECR', KEYS[1])
  redis.call('SADD', KEYS[2], ARGV[1])
  return left - 1
&#96;;

// PRIMARY defense: never put phone/cccd into log strings — log only studentId &amp; room!
// SECONDARY safety net: maskPii catches accidental raw 10/12-digit leaks
function maskPii(line) {
  return line
    .replace(/&#92;b0&#92;d{11}&#92;b/g, '[CCCD_DA_CHE]')
    .replace(/&#92;b0[35789]&#92;d{8}&#92;b/g, '[SDT_DA_CHE]');
}
appLogs.push(maskPii(&#96;POST /api/bookings student=&#36;{student} room=&#36;{room}&#96;));</code></pre>
  <p><strong>Warning on regex masking:</strong> <code>maskPii</code> above only matches standalone 10- or 12-digit numbers — phone numbers formatted as <code>+84912345678</code>, <code>0912 345 678</code>, or <code>0912-345-678</code> will slip right past it! Never treat a regex filter as proof of zero leaks; regex is strictly a <strong>secondary safety net</strong>. The only reliable defense is <strong>never placing PII fields in log strings at all</strong> (log <code>studentId</code>, never <code>phone</code> or <code>cccd</code>).</p>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Pass requirement (verifiable)</th><th>Common deduction</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Gate 1: Honest <code>/readyz</code></strong></td><td>1.5</td><td>Returns <code>503</code> only when <code>shuttingDown = true</code> or hard write DB fails; reports Redis / read-replica issues as HTTP <code>200</code> + <code>"degraded"</code> so the load balancer does not pull the whole fleet</td><td>Hardcoding 200, forgetting <code>shuttingDown</code>, or returning 503 on Redis/replica failure (-1.0)</td></tr>
    <tr><td><strong>Gate 2: Tier 0 protection under open load</strong></td><td>2.0</td><td>Redis cache (with DB fallback) on <code>/api/rooms</code> + early <code>503</code> + <code>Retry-After</code> on <code>/api/reports/heavy</code>; Tier 0 <code>p99 &lt; 30 ms</code> across <code>n &gt;= 200</code> samples (<code>n = 300</code> in harness) from independent Worker</td><td>Measuring inside the same blocked event loop or using tiny sample sizes like <code>n = 20</code> (-1.5)</td></tr>
    <tr><td><strong>Gate 3: Zero oversell + dedup + compensation</strong></td><td>2.0</td><td>Lua atomic reserve (returning 503 if Redis is down) + DB <code>CHECK</code> &amp; <code>UNIQUE</code> + <code>BEGIN IMMEDIATE...COMMIT</code> (<code>UPDATE ... WHERE seats_left &gt; 0</code>) + Redis rollback on DB error; <code>HTTP 201 = 5</code>, <code>seats_left = 0</code>, <code>dup = 0</code></td><td>Missing DB constraints or missing Redis compensation on DB error (-1.0)</td></tr>
    <tr><td><strong>Gate 4: Graceful shutdown</strong></td><td>1.5</td><td><code>/readyz</code> flips to <code>503</code>, <code>server.close()</code> drains <code>6/6</code> active requests with <code>0</code> dropped</td><td>Using <code>closeAllConnections()</code> or exiting before drain completes (-1.5)</td></tr>
    <tr><td><strong>Gate 5: PII hygiene</strong></td><td>1.0</td><td>Session has only <code>studentId</code> + <code>role</code>; <code>phone</code>/<code>cccd</code> omitted from log strings (plus <code>maskPii</code> safety net); <code>0</code> Redis leaks and <code>0</code> PII fields/patterns in logs</td><td>Leaving CCCD in Redis or relying solely on regex while still logging raw <code>phone</code>/<code>cccd</code> (-0.5)</td></tr>
    <tr><td><strong>Milestone 0 Operations Dossier</strong></td><td>2.0</td><td>Registered track with CUJs, peak ratio with explicit assumptions, 5-location PII map, Risk Matrix with <code>Impact = 5 =&gt; P0</code> override, and recorded baseline numbers (<code>n &gt;= 200</code>) passing <code>03-moc-du-an-0-kiem-duyet.mjs</code></td><td>Copy-pasting numbers without explicit assumptions or omitting Impact = 5 override (-1.0)</td></tr>
  </tbody>
</table>

<h3>How companies do this</h3>
<ul>
  <li><strong>Production Readiness Review (PRR):</strong> At Google SRE and mature engineering teams, no service goes live before a written PRR passes checks on readiness probes, capacity/peak headroom, graceful shutdown, backup/restore proof, PII handling, and runbooks — this lab is a mini PRR.</li>
  <li><strong>Automated release gates in CI/staging:</strong> Instead of trusting manual checks, teams wire open-model load smoke tests, PII log scanners, and graceful-drain tests into staging before promoting a release to production.</li>
  <li><strong>Adversarial thinking before launch:</strong> Attackers actively look for unguarded peak endpoints (bots hammering race windows to grab all slots or stock) and verbose error/access logs (harvesting leaked tokens, phone numbers, and IDs). Closing Gates 3 and 5 before launch removes both attack surfaces simultaneously.</li>
</ul>

<h3>🧯 If it breaks during peak traffic</h3>
<p><strong>Scenario:</strong> It is 08:02 on registration opening day. Students report <code>/api/rooms</code> spinning for 10+ seconds, while two lecturers just clicked “Export full semester report” and someone accidentally ran a test script against production.</p>
<ol>
  <li><strong>Stop the bleeding on Tier 2 first (0–30 s):</strong> Flip the peak kill switch (<code>shedTier2Peak = true</code>) so heavy reports and non-essential AI jobs immediately return <code>503</code> instead of starving Tier 0.</li>
  <li><strong>Isolate rogue dev/test traffic (30–90 s):</strong> Revoke only the leaked personal/dev API key or block the test IP at the edge — do <em>not</em> rotate the live production database password mid-peak (you would take down every healthy API worker at once).</li>
  <li><strong>Verify Tier 0 recovery via real metrics (1–3 min):</strong> Watch <code>/readyz</code>, Tier 0 <code>p99</code>, and booking <code>seats_left &gt;= 0</code> to confirm core registration has stabilized before touching any code.</li>
  <li><strong>Freeze deploys and drain safely if a worker is unhealthy (3–5 min):</strong> Take only the unhealthy instance out of the load balancer via <code>/readyz =&gt; 503</code>, let in-flight requests drain, then restart — never kill all instances together.</li>
  <li><strong>Log exact timestamps for postmortem &amp; PII check (after peak):</strong> Record the exact start/end times, inspect logs/buckets for any leaked PII or test junk (like <code>cuongthai.com</code>’s 98 R2 files on 10/10/2026), and add an automated gate so the same failure cannot recur.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher: “What is the difference between <code>/healthz</code> and <code>/readyz</code>, and which dependencies should make <code>/readyz</code> return 503?”</strong><br>
    <em>Model answer:</em> <code>/healthz</code> (liveness) asks “is the process alive?”; <code>/readyz</code> (readiness) asks “can this instance safely receive traffic right now?” A hardcoded <code>200</code> lies to the load balancer when the write DB is unreachable or during shutdown. However, <code>/readyz</code> must return <code>503</code> <em>only</em> for draining or hard dependencies without which the pod can serve nothing (primary write DB) — if Redis or a read replica fails, report HTTP <code>200</code> with <code>"degraded":["redis"]</code> so the load balancer does not pull every pod at once and wipe out degradable Tier 0 reads.<br>
    <em>Follow-up “why”:</em> Why shouldn’t <code>/healthz</code> fail when the DB or Redis goes down? (Because orchestrators restart containers on failed liveness — restarting all API pods when a shared dependency is down causes a restart storm without fixing the dependency!)<br>
    <em>Common mistake:</em> Putting heavy DB queries into <code>/healthz</code>, returning <code>200</code> unconditionally on <code>/readyz</code>, or returning <code>503</code> on <code>/readyz</code> whenever Redis or a read replica hiccups.</li>
  <li><strong>1–2 years: “Why do you need BOTH Redis Lua atomic decrement AND database <code>CHECK</code>/<code>UNIQUE</code> constraints for a peak booking?”</strong><br>
    <em>Model answer:</em> Redis Lua absorbs the burst in sub-millisecond memory and blocks double-clicks before they hammer the database; database <code>CHECK (seats_left &gt;= 0)</code> and <code>UNIQUE (student_code, room_code)</code> (run on <code>node:sqlite</code> in this lab and identical SQL in production PostgreSQL, paired with <code>UPDATE ... WHERE seats_left &gt; 0</code>) act as the durable source-of-truth defense if Redis restarts, loses a key, or another service writes directly to the DB. Adding compensating rollback on DB failure prevents leaked seats.<br>
    <em>Follow-up “why”:</em> What if the process crashes <em>after</em> Lua <code>DECR</code> and <em>before</em> the compensating <code>INCR</code> runs? (You need a short TTL hold key plus a periodic reconciliation job against the DB — covered deeply in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">Lesson 3.3</a>.)<br>
    <em>Common mistake:</em> Saying “Redis alone is enough” or “a JavaScript <code>if (seats &gt; 0)</code> check prevents oversell.”</li>
  <li><strong>3+ years: “How do you prove your pre-launch baseline numbers aren’t lying because of measurement bias?”</strong><br>
    <em>Model answer:</em> Use an open-model load generator running outside the server’s event loop (separate process/machine/worker) so arrivals follow a fixed schedule regardless of server stalls (avoiding Coordinated Omission), report tail latency (<code>p95</code>/<code>p99</code>) per user-journey tier rather than a single global average, and record hardware/environment assumptions alongside every number.<br>
    <em>Follow-up “why”:</em> When would you still use a closed-model tool like <code>ab -c N</code>? (For quick sanity checks or modeling a fixed pool of N internal workers, never for simulating thousands of independent users hitting a registration opening.)<br>
    <em>Common mistake:</em> Quoting average latency from <code>ab</code> run on an idle database with zero Tier 2 background load.</li>
</ol>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Only compare after you have run your own patched script. The full runnable solution lives in <code>chay/vhl-0-3-lab/02-loi-giai-labflow-chuan.mjs</code> (ports <code>19844</code> API, <code>19847</code> Redis). Below are the key hardened blocks:</p>

<pre><code class="language-javascript">// chay/vhl-0-3-lab/02-loi-giai-labflow-chuan.mjs (key hardened sections)
// 1. Defensive schema: WAL mode + CHECK (seats_left &gt;= 0) + UNIQUE (student_code, room_code)
dbWrite.exec(&#96;
  PRAGMA journal_mode = WAL;
  CREATE TABLE lab_rooms (
    code TEXT PRIMARY KEY, name TEXT NOT NULL,
    seats_left INTEGER NOT NULL CHECK (seats_left &gt;= 0)
  );
  CREATE TABLE lab_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_code TEXT NOT NULL,
    room_code TEXT NOT NULL REFERENCES lab_rooms(code),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (student_code, room_code)
  );
&#96;);
const dbRead = new DatabaseSync(dbPath, { readOnly: true });

// 2. Honest /readyz: 503 ONLY on drain or hard write-DB failure;
//    degradable dependencies (dbRead, redis) report in "degraded" with HTTP 200
if (url.pathname === '/readyz') {
  if (shuttingDown) {
    res.writeHead(503, { 'Content-Type': 'application/json', Connection: 'close' });
    return res.end(JSON.stringify({ ready: false, reason: 'draining' }));
  }
  let dbWriteOk = false;
  try { dbWriteOk = dbWrite.prepare('SELECT 1 AS ok').get()?.ok === 1; } catch {}
  let dbReadOk = false;
  try { dbReadOk = dbRead.prepare('SELECT 1 AS ok').get()?.ok === 1; } catch {}
  let redisOk = false;
  try { redisOk = (await redis.ping()) === 'PONG'; } catch {}
  const degraded = [];
  if (!dbReadOk) degraded.push('dbRead');
  if (!redisOk) degraded.push('redis');
  res.writeHead(dbWriteOk ? 200 : 503, { 'Content-Type': 'application/json', Connection: 'close' });
  return res.end(JSON.stringify({ ready: dbWriteOk, degraded, dbWrite: dbWriteOk, dbRead: dbReadOk, redis: redisOk }));
}

// 3. Tier 2 peak kill switch -&gt; fail fast with 503 + Retry-After
if (url.pathname === '/api/reports/heavy' &amp;&amp; shedTier2Peak) {
  res.writeHead(503, { 'Content-Type': 'application/json', 'Retry-After': '5', Connection: 'close' });
  return res.end(JSON.stringify({ error: 'tier2_shed_during_peak' }));
}

// 4. Atomic Lua reserve (503 if Redis down) + DB transaction + compensation + NO PII in log
appLogs.push(maskPii(&#96;POST /api/bookings student=&#36;{student} room=&#36;{room}&#96;));
let code;
try {
  code = await redis.eval(LUA_RESERVE, 2, &#96;labflow:seats:&#36;{room}&#96;, &#96;labflow:booked:&#36;{room}&#96;, student);
} catch {
  res.writeHead(503, { 'Content-Type': 'application/json', 'Retry-After': '5', Connection: 'close' });
  return res.end(JSON.stringify({ error: 'booking_temporarily_unavailable_redis_down' }));
}
if (code === -2) { res.writeHead(409); return res.end('{"error":"da_dat_phong_nay"}'); }
if (code === -1) { res.writeHead(409); return res.end('{"error":"het_cho"}'); }
try {
  dbWrite.exec('BEGIN IMMEDIATE');
  const upd = stmtDecSeat.run(room); // UPDATE ... SET seats_left = seats_left - 1 WHERE code = ? AND seats_left &gt; 0
  if (upd.changes !== 1) throw new Error('het_cho_db');
  stmtInsertBooking.run(student, room);
  dbWrite.exec('COMMIT');
  try { await redis.del('labflow:cache:rooms'); } catch {}
} catch (dbErr) {
  try { dbWrite.exec('ROLLBACK'); } catch {}
  try {
    await redis.incr(&#96;labflow:seats:&#36;{room}&#96;);
    await redis.srem(&#96;labflow:booked:&#36;{room}&#96;, student);
  } catch {}
  throw dbErr;
}</code></pre>

<p>Real output from running the reference solution on the same machine (macOS arm64, Node v26.8.1, Redis 8.2.2, single run — your machine will differ):</p>
<pre><code class="language-bash">node chay/vhl-0-3-lab/02-loi-giai-labflow-chuan.mjs</code></pre>
<div class="out">=== LAB 0 — LOI GIAI THAM KHAO (DA SUA DU 5 CONG VAN HANH) ===
May do: macOS arm64, Node v26.8.1, node:sqlite (WAL+RO), Redis 8.2.2

[Cong 1 — Readiness &amp; Dependency Check]
  GET /readyz =&gt; HTTP 200 {"ready":true,"degraded":[],"dbWrite":true,"dbRead":true,"redis":true}
  Ket qua: DAT

[Cong 2 — Tach Tang 0 / Tang 2 duoi tai MO (Worker doc lap: n=300 req Tang 0 + cache Redis + bo tai 503)]
  Tang 0 (/api/rooms, n=300): p50=1.2 ms | p95=8.1 ms | p99=13.2 ms | Tang 2 bo tai som 503: 10/10
  Ket qua: DAT

[Cong 3 — Dinh dang ky (30 SV + 5 bam dup tranh 5 cho LAB-A201)]
  HTTP 201: 5 | Tu choi bam dup (409): 5 | Tu choi het cho (409): 25
  CSDL seats_left: 0 | tong don: 5 | don trung SV: 0
  Ket qua: DAT

[Cong 4 — Tat em (Graceful Shutdown) voi 6 request dang xu ly]
  /readyz luc dang xa: HTTP 503 | Hoan thanh: 6/6 | Roi giua chung: 0/6 | Thoi gian xa: 130.1 ms
  Ket qua: DAT

[Cong 5 — Kiem ke &amp; quet ro ri du lieu ca nhan (PII)]
  Redis session:sv_se180001 =&gt; {"studentId":"SE180001","role":"student"} (lo PII: 0)
  Mau dong log sach PII =&gt; POST /api/bookings student=SE180001 room=LAB-A201
  Dong log chua truong/mau PII tho: 0/35
  Ket qua: DAT

&gt;&gt;&gt; TONG KET KIEM DUYET LOI GIAI: 5/5 cong DAT — SAN SANG CHUYEN SANG CHUONG 1 (SLO) &lt;&lt;&lt;</div>

<h4>Before vs. After — numbers and trade-offs</h4>
<table>
  <thead>
    <tr><th>Gate</th><th>Before (Starter)</th><th>After (Hardened)</th><th>Trade-off (what you pay / when to reconsider)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. <code>/readyz</code></strong></td><td>Fake 200 (0 checks)</td><td>Real 200 (<code>dbWrite</code> hard; <code>degraded:[]</code> for Redis/<code>dbRead</code>), 503 on drain or write-DB loss</td><td>Tiny probe cost per check; keeping degradable dependencies at HTTP 200 + <code>"degraded"</code> avoids a fleet-wide outage while still surfacing degradation to dashboards/alerts.</td></tr>
    <tr><td><strong>2. Tier 0 vs Tier 2 (<code>n = 300</code>)</strong></td><td>p50 <code>4.5 ms</code>, p95 <code>69.2 ms</code>, p99 <code>74.9 ms</code></td><td>p50 <code>1.2 ms</code>, p95 <code>8.1 ms</code>, p99 <code>13.2 ms</code> (10/10 Tier 2 shed)</td><td>Lecturers cannot export reports during the 30-minute registration window; flip the switch back off after peak, or isolate reports onto a dedicated read replica (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Chapter 5</a>).</td></tr>
    <tr><td><strong>3. Peak booking</strong></td><td>35/35 HTTP 201, <code>seats_left = -30</code>, 5 dupes</td><td>5/35 HTTP 201, <code>seats_left = 0</code>, 0 dupes</td><td>Requires pre-warming Redis keys before opening and reconciling Redis vs DB if a crash happens mid-flight (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">Lesson 3.3</a>).</td></tr>
    <tr><td><strong>4. Shutdown drain</strong></td><td>0/6 completed, 6/6 dropped</td><td>6/6 completed, 0/6 dropped (<code>130.1 ms</code>)</td><td>Deploys take a few seconds longer while draining; always enforce a hard grace timeout (e.g. 15–30 s) so a hung socket cannot block deploys forever (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Lesson 4.2</a>).</td></tr>
    <tr><td><strong>5. PII hygiene</strong></td><td>2 Redis fields + 35/35 log lines leaked</td><td>0 Redis leaks, 0/35 log lines with PII fields/patterns</td><td>Debugging a specific student’s phone issue requires querying the audited DB via <code>studentId</code> instead of grepping logs — far safer than trusting regex to catch every format (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-4-quyen-toi-thieu">Lesson 7.4</a>).</td></tr>
  </tbody>
</table>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch 1 — Prove graceful degradation live when Redis dies:</strong> Inside a copy of <code>02-loi-giai-labflow-chuan.mjs</code>, stop Redis right after Gate 5 (<code>await redisSrv.tat()</code>) and assert three things: (a) <code>GET /readyz</code> <em>still</em> returns HTTP <code>200</code> with <code>"degraded":["redis"]</code> so the load balancer keeps serving the cluster; (b) <code>GET /api/rooms</code> degrades cleanly to reading the DB directly (HTTP <code>200</code>); and (c) <code>POST /api/bookings</code> returns HTTP <code>503</code> cleanly on its own route instead of crashing with an unhandled 500.</li>
  <li><strong>Stretch 2 — Plug into real PostgreSQL primary + streaming replica:</strong> Combine Gate 1–5 with <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a> (or your local Docker Compose stack), verify <code>/readyz</code> returns <code>503</code> only if the primary fails or flips into recovery, and expose <code>pg_stat_replication</code> <code>lag_bytes</code> as a monitoring alert (or <code>"degraded"</code> field with HTTP <code>200</code>) without pulling healthy pods.</li>
  <li><strong>Stretch 3 — Inject a DB write error to prove Redis compensation:</strong> Force the 3rd booking’s <code>INSERT</code> to throw an error and verify your <code>catch</code> block restores <code>labflow:seats:LAB-A201</code> and removes the student from <code>labflow:booked:LAB-A201</code> so 5 valid bookings still succeed overall.</li>
</ul>

<h3>🛠 Course project — Milestone 0</h3>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-8-bat-dau-tai-day">Lesson 0.8</a>, you chose one of six tracks for your course-long operations project (which culminates in the live peak simulation and postmortem in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Chapter 13</a>). Milestone 0 locks your <strong>Operations Baseline Dossier</strong> in Git before we start setting numerical SLOs in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Chapter 1</a>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Register track &amp; 4-tier local lab</div><div class="lz-nsub">Commit your topic README, working local stack (API + DB + Redis), and reproducible startup script.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">CUJ Tiers &amp; Peak Estimation</div><div class="lz-nsub">Classify Tier 0 / Tier 1 / Tier 2 journeys, declare degradation switches, and compute peak/average ratio with explicit assumptions.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">5-Location PII Map &amp; Risk Matrix</div><div class="lz-nsub">Inventory personal data across DB, Redis, logs, backups/exports, and 3rd parties; score ≥ 5 risks using Probability × Impact with Impact = 5 =&gt; P0 override.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Recorded Baseline Numbers</div><div class="lz-nsub">Paste real before/after gate outputs (readyz, Tier 0 p99, 0 oversell, 0 dropped drain, 0 PII leaks) into <code>docs/milestone-0-baseline.md</code>.</div></div></div>
</div>

<h4>What Milestone 0 means for each suggested track</h4>
<table>
  <thead>
    <tr><th>Track (from Lesson 0.8)</th><th>Tier 0 hot operation &amp; peak</th><th>Highest-risk PII to protect</th><th>Tier 2 feature to shed during peak</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow (default)</strong></td><td>Lab room booking &amp; equipment lending at 08:00 semester opening</td><td>Student CCCD, phone, email, login IP</td><td>Lecturer heavy reports &amp; AI schedule assistant</td></tr>
    <tr><td><strong>2. FlashCart</strong></td><td>00:00 flash-sale checkout &amp; atomic stock reserve</td><td>Buyer address, phone, payment references</td><td>Product recommendation carousel &amp; sales analytics</td></tr>
    <tr><td><strong>3. ExamHub</strong></td><td>Final-10-minute assignment upload &amp; submission receipt</td><td>Student ID, grades, proctoring logs</td><td>Class leaderboard &amp; historical PDF export</td></tr>
    <tr><td><strong>4. ClinicQueue</strong></td><td>Slot booking &amp; check-in at 07:00 morning rush</td><td>Medical records, national ID, phone (sensitive health data)</td><td>Monthly clinic revenue charts &amp; marketing reminders</td></tr>
    <tr><td><strong>5. TicketBox Mini</strong></td><td>Concert ticket seat hold at exact drop second</td><td>Attendee full name, ID/phone, QR ticket secret</td><td>Past event gallery &amp; venue review summaries</td></tr>
    <tr><td><strong>6. Custom (e.g. <code>cuongthai.com</code>)</strong></td><td>Your own app’s core read/write journey under its real peak</td><td>Every user account, token, email, upload, and backup copy</td><td>Background AI jobs, heavy dashboards, non-core exports</td></tr>
  </tbody>
</table>

<h4>Automated Milestone 0 self-checker</h4>
<p>Before submitting Milestone 0, fill your project’s dossier in <code>chay/vhl-0-3-lab/03-moc-du-an-0-kiem-duyet.mjs</code> and run it locally (pure Node.js, no external DB required):</p>
<pre><code class="language-bash">node chay/vhl-0-3-lab/03-moc-du-an-0-kiem-duyet.mjs</code></pre>
<div class="out">=== KIEM DUYET HO SO MOC DU AN 0 (MILESTONE 0 READINESS SCORECARD) ===
[DAT  ] (2/2d) 1. Kien truc 4 tang va de tai da dang ky
        -&gt; LabFlow (FPTU Lab Booking &amp; Equipment Lending) (4 tang)
[DAT  ] (2/2d) 2. Phan tang CUJ ro Tier 0 va Tier 2 co luat suy giam
        -&gt; Tier 0=3, Tier 2=2
[DAT  ] (1/1d) 3. Uoc luong ti le dinh/trung binh co gia dinh ro rang
        -&gt; Dinh/TB = 144x (bao F5: 360x)
[DAT  ] (2/2d) 4. Ban do PII phu du 5 noi tru ngu
        -&gt; 5/5 noi (5 cot CSDL da danh dau)
[DAT  ] (1/1d) 5. Bang rui ro co luat ghi de ThietHai=5 =&gt; P0-KHAN
        -&gt; 5 rui ro, P0-KHAN=5
[DAT  ] (2/2d) 6. So do duong nen thuc nghiem dat chuan (0 oversell, 0 roi req, 0 lo PII)
        -&gt; n=300 | p99=13.2 ms | oversell=0 | roi=0 | loPII=0

Bang rui ro da cham diem:
  R01 | XS=4/5 | TH=4/5 | Diem=16 | P0-KHAN | Sap API luc mo cong 08:00 (bao F5)
  R02 | XS=3/5 | TH=5/5 | Diem=15 | P0-KHAN | Lo PII sinh vien (CCCD/SDT trong backup/log)
  R03 | XS=2/5 | TH=5/5 | Diem=10 | P0-KHAN | Mat du lieu CSDL + backup hong im lang
  R04 | XS=4/5 | TH=4/5 | Diem=16 | P0-KHAN | Oversell phong lab do race condition
  R05 | XS=4/5 | TH=4/5 | Diem=16 | P0-KHAN | Deploy/migration gay 502 giua gio cao diem

&gt;&gt;&gt; TONG DIEM MOC DU AN 0: 10/10 — DU DIEU KIEN SANG CHUONG 1 &lt;&lt;&lt;</div>

<div class="callout ok">
  <p><strong>🎯 Milestone 0 — Done when:</strong></p>
  <ul>
    <li>Your Git repository has tag <code>milestone-0</code> with <code>README.md</code> (registered track), runnable lab scripts, and <code>docs/milestone-0-baseline.md</code>.</li>
    <li>You saved both the BEFORE output (<code>0/5</code> gates passing) and AFTER output (<code>5/5</code> gates passing) from your own machine, noting your OS and Node version.</li>
    <li><code>03-moc-du-an-0-kiem-duyet.mjs</code> edited with your own project’s data prints at least <strong>8/10</strong> (aim for <strong>10/10</strong>).</li>
  </ul>
</div>
<p>Next step after Milestone 0: take the 8-question <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-4-quiz">Chapter 0 Quiz (Lesson 0.4)</a>, then move straight into <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Chapter 1 — SLIs, SLOs and error budgets</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/vhl-0-3-lab/01-khoi-dau-labflow-hong.mjs</code> and record your machine’s exact BEFORE numbers for all 5 gates (note OS, CPU, and Node version).</li>
    <li>Copy <code>01-khoi-dau-labflow-hong.mjs</code> to your own working file and patch Gates 1–5 one by one without peeking at <code>02-loi-giai-labflow-chuan.mjs</code> until stuck (use Hints 1 → 2 → 3).</li>
    <li>Run your patched file and confirm all 5 gates print <code>DAT</code>: <code>p99 &lt; 30 ms</code> (across <code>n = 300</code> samples), <code>seats_left = 0</code>, <code>don trung SV = 0</code>, <code>Roi giua chung = 0/6</code>, and <code>0</code> PII leaks.</li>
    <li>Edit <code>hoSoMoc0</code> inside <code>chay/vhl-0-3-lab/03-moc-du-an-0-kiem-duyet.mjs</code> with your registered project track (LabFlow, FlashCart, ExamHub, ClinicQueue, TicketBox Mini, or Custom) and run it until it prints <code>10/10</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your own patched script prints <code>5/5 cong DAT</code> on your machine and your customized Milestone 0 validator prints <code>10/10 — DU DIEU KIEN SANG CHUONG 1</code>, committed to your repo under tag <code>milestone-0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Operations Baseline</span><span class="v">A measured set of pre-change latency, correctness, shutdown, and hygiene numbers used to prove improvements objectively.</span></div>
  <div class="kv"><span class="k">Production Readiness Review (PRR)</span><span class="v">A structured pre-launch checklist verifying reliability, peak protection, data safety, and observability before real users arrive.</span></div>
  <div class="kv"><span class="k">Readiness Probe (<code>/readyz</code>)</span><span class="v">An endpoint checking hard dependencies and drain state so the load balancer routes traffic only to truly ready instances.</span></div>
  <div class="kv"><span class="k">Load Shedding</span><span class="v">Deliberately rejecting lower-priority traffic fast (<code>503</code>) so core Tier 0 journeys stay fast under overload.</span></div>
  <div class="kv"><span class="k">Compensating Action</span><span class="v">An explicit undo step (such as returning a reserved Redis seat) executed when a downstream database write fails.</span></div>
  <div class="kv"><span class="k">Graceful Shutdown (Draining)</span><span class="v">Marking an instance unready, stopping new accepts, and finishing all in-flight requests before exiting.</span></div>
  <div class="kv"><span class="k">Open-Model Load Generator</span><span class="v">A load driver that sends requests on a fixed schedule in an independent thread/process so server stalls cannot hide true wait times.</span></div>
  <div class="kv"><span class="k">Coordinated Omission</span><span class="v">A measurement distortion where a load generator pauses or slows down in lockstep with a stalled server, hiding real user wait time.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>“Works on localhost” hides five fatal production gaps: fake readiness probes, Tier 2 starving Tier 0, race-condition oversells, abrupt shutdown drops, and silent PII leaks.</li>
  <li>Running the starter vs. reference solution proved the impact with real numbers (single run on macOS arm64, Node v26.8.1): Tier 0 <code>p99</code> across <code>n = 300</code> samples dropped from <code>74.9 ms</code> to <code>13.2 ms</code>, oversell dropped from <code>-30</code> seats to <code>0</code>, dropped shutdown requests went from <code>6/6</code> to <code>0/6</code>, and PII log leaks went from <code>35/35</code> lines to <code>0/35</code>.</li>
  <li>Only put hard dependencies (write DB) and drain state in <code>/readyz</code>’s <code>503</code> path; report Redis or read-replica failures as HTTP <code>200</code> + <code>"degraded"</code> so the load balancer does not pull the entire cluster.</li>
  <li>Never benchmark an event-loop-blocking server from the same Node process — isolate your open-model load generator in a separate <code>Worker</code> thread (avoiding Coordinated Omission), and never trust regex alone for PII hygiene (omit <code>phone</code>/<code>cccd</code> from log strings at the source).</li>
  <li>Defense in depth beats single-layer fixes: pair Redis Lua atomic reservation with database <code>CHECK</code>/<code>UNIQUE</code> constraints (<code>UPDATE ... WHERE seats_left &gt; 0</code>) and compensating rollback.</li>
  <li>Milestone 0 locks your registered project track, CUJ tiers, peak ratio assumptions, 5-location PII map, Risk Matrix (with <code>Impact = 5 =&gt; P0</code>), and baseline numbers so every chapter from Chapter 1 to Chapter 13 builds on measured reality.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Table of Contents</span><span class="lc-sub">Official free reference covering Production Readiness Reviews, load shedding, and operational baselines.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Best-practice framework for dependency health checks, graceful degradation, and workload readiness.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/high-availability.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — High Availability &amp; Replication</span><span class="lc-sub">Official guide to streaming replication views (<code>pg_stat_replication</code>) and recovery state checks.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for atomic Lua scripting (<code>EVAL</code>), caching TTLs, and session minimization.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation</span><span class="lc-sub">Official docs for <code>node:http</code> (<code>server.close()</code>), <code>node:worker_threads</code>, and built-in <code>node:sqlite</code>.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Real-world case showing why Impact = 5 data-loss risks must override low probability to P0 before launch.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.3 · 🧪 Lab chương 0 &amp; 🛠 Mốc dự án 0</span>
<h2>Chứng minh LabFlow sẵn sàng trước ngày mở cổng — vá 5 lỗ hổng vận hành và chốt Mốc dự án 0</h2>
<p class="lead">Bạn đã thấy vì sao hệ thống sập khi thiếu vận hành, đã dựng phòng lab LabFlow mini, và đã lập bản đồ hành trình cốt lõi, đỉnh tải, dữ liệu cá nhân và rủi ro. Giờ là lúc ghép trọn 4 bài Chương 0 vào một buổi kiểm duyệt tiền phát hành có bấm giờ: chạy bản khởi đầu cố ý để hở, tự tay vá đủ 5 cổng vận hành bằng số đo thật, và nộp Mốc dự án 0 cho đề tài bạn đã chọn.</p>

<div class="callout ok">
  <p>↪ Tổng hợp từ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-8-bat-dau-tai-day">Bài 0.8</a> (tắt êm &amp; chọn đề tài dự án), <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-9-bat-dau-hoc-xong">Bài 0.9</a> (ba thảm hoạ vận hành &amp; nhịp diễn tập bấm giờ), <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a> (phòng lab 4 tầng &amp; mô hình tải mở), và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">Bài 0.2</a> (phân tầng Tầng 0/1/2, đỉnh đăng ký, bản đồ PII 5 nơi, bảng rủi ro). Nếu cần ôn nền tảng khung API hay cách che log cơ bản, xem <a href="/courses/api-design/learn?lessonSlug=api-0-3-du-an-labflow">API Design 0.3</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Đọc &amp; làm chủ Log 16.3</a> — bài lab này nối cả 5 cơ chế thành một cổng kiểm duyệt chạy thật.</p>
</div>

<h3>1. Bối cảnh thực tế: còn 7 ngày nữa là mở đăng ký đầu kỳ</h3>
<p>Hãy hình dung bài lab này như <strong>bước kiểm tra trước khi cất cánh ở sân bay</strong> (pre-flight inspection): một chiếc máy bay không bao giờ được phép cất cánh chỉ vì động cơ nổ máy được ở bãi đỗ. Tổ kỹ thuật phải đi lần lượt từng hạng mục có số thứ tự — nhiên liệu, phanh, áp suất khoang, bộ đàm, cầu trượt thoát hiểm — và chỉ ký cho bay khi mọi đồng hồ đều báo xanh dưới bài thử thật.</p>
<p>Đội của bạn còn 7 ngày nữa là tới sáng mở đăng ký phòng lab đầu kỳ trên <strong>LabFlow</strong>. Code tính năng “chạy mượt trên localhost”: sinh viên xem phòng được, bấm đặt được, giảng viên xuất báo cáo được, phiên đăng nhập lưu trong Redis được. Nhưng nếu đẩy thẳng bản này vào khung giờ 08:00 mở cổng, 5 lỗ hổng im lặng sẽ biến buổi sáng đó thành sự cố lớn — đúng kiểu lỗi đã từng xảy ra thật trên <code>cuongthai.com</code> (đua deploy ngày 03/07/2026, dựng nhầm ảnh Docker gây 502 khoảng 7 phút ngày 18/08/2026, chạy test bằng khoá production để lại 98 tệp rác trên R2 ngày 10/10/2026) và ở các hệ thống lớn (GitLab.com 31/01/2017, Cloudflare 18/11/2025, Ticketmaster 15/11/2022).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cổng 1 · Sẵn sàng</span><span class="lz-v"><code>/readyz</code> thật chỉ trả <code>503</code> khi tắt êm hoặc phụ thuộc cứng (CSDL ghi) hỏng — báo lỗi Redis/bản sao qua <code>200</code> + <code>"degraded"</code> để bộ cân bằng tải không rút cả cụm</span></div>
  <div class="lz-layer"><span class="lz-k">Cổng 2 · Cách ly tầng</span><span class="lz-v">Cache Redis cho Tầng 0 (<code>/api/rooms</code>, <code>n = 300</code> mẫu) + bỏ tải sớm <code>503</code> cho Tầng 2 (<code>/api/reports/heavy</code>) dưới tải mở</span></div>
  <div class="lz-layer"><span class="lz-k">Cổng 3 · Toàn vẹn đỉnh</span><span class="lz-v">Giữ chỗ nguyên tử Redis Lua + <code>SADD</code> chống bấm đúp + CSDL <code>CHECK (seats_left &gt;= 0)</code> + <code>UNIQUE</code> + bù trừ khi lỗi</span></div>
  <div class="lz-layer"><span class="lz-k">Cổng 4 · Xả kết nối êm</span><span class="lz-v">Tắt êm (graceful shutdown) xả trọn các request đang bay về 0 rơi trước khi đóng cổng</span></div>
  <div class="lz-layer"><span class="lz-k">Cổng 5 · Sạch PII</span><span class="lz-v">Phiên Redis tối giản (chỉ <code>studentId</code> + <code>role</code>) + không đưa <code>phone</code>/<code>cccd</code> vào chuỗi log (<code>maskPii</code> chỉ là lớp phụ)</span></div>
</div>

<h3>2. Mạch làm bài và yêu cầu đánh số</h3>
<p>Hãy coi đây như một ticket kiểm duyệt sẵn sàng lên production (Production Readiness Review — PRR) có bấm giờ. Thời gian mục tiêu: <strong>45–60 phút</strong> để vá 5 cổng kỹ thuật, cộng <strong>20–30 phút</strong> chốt Mốc dự án 0.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chạy bản khởi đầu</span><span class="lz-d">Chạy <code>01-khoi-dau-labflow-hong.mjs</code> và ghi lại đủ 5 chỉ số đang trượt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vá đủ 5 cổng</span><span class="lz-d">Sửa readiness, bỏ tải Tầng 2, đặt phòng nguyên tử, tắt êm và che PII.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chứng minh 5/5 ĐẠT</span><span class="lz-d">Chạy lại đúng bộ kiểm duyệt đó và đối chiếu từng con số trước–sau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Điền Mốc dự án 0</span><span class="lz-d">Chốt CUJ, tỉ lệ đỉnh/trung bình, bản đồ PII 5 nơi và bảng rủi ro cho đề tài của bạn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chấm 10/10 điểm</span><span class="lz-d">Chạy <code>03-moc-du-an-0-kiem-duyet.mjs</code> để kiểm hồ sơ Mốc dự án 0 đạt chuẩn.</span></div>
</div>

<ol>
  <li><strong>Cổng 1 — <code>/readyz</code> trung thực (không tự đánh sập cả cụm):</strong> Thay route trả cứng <code>200 &#123; ready: true &#125;</code> bằng bước kiểm tra thật tới CSDL ghi (<code>dbWrite</code>), kết nối chỉ-đọc (<code>dbRead</code>) và Redis (<code>PING</code>). <em>Chỉ</em> trả <code>503</code> khi <code>shuttingDown</code> đang bật hoặc một <strong>phụ thuộc cứng</strong> mà thiếu thì pod không phục vụ được gì (CSDL ghi) hỏng. Khi phụ thuộc dùng chung có thể suy giảm (Redis hoặc bản sao đọc) hỏng, vẫn trả HTTP <code>200</code> kèm <code>"degraded": ["redis"]</code> (hoặc <code>"dbRead"</code>) — nếu trả 503 khi Redis chết, mọi pod đều thấy Redis chết cùng lúc, bộ cân bằng tải sẽ rút sạch cả cụm khiến Tầng 0 sập hoàn toàn! Thay vào đó, đường <code>GET /api/rooms</code> tự lùi về đọc CSDL còn đường <code>POST /api/bookings</code> tự trả <code>503</code>.</li>
  <li><strong>Cổng 2 — Bảo vệ Tầng 0 dưới tải mở (<code>n = 300</code> mẫu):</strong> Phục vụ <code>GET /api/rooms</code> từ bộ đệm Redis (trượt hoặc Redis lỗi thì đọc từ CSDL, đặt TTL 15 giây) và gắn công tắc ngắt đỉnh tải (kill switch) cho Tầng 2 <code>GET /api/reports/heavy</code> trả sớm <code>503</code> kèm <code>Retry-After: 5</code>. Giữ Tầng 0 đạt <code>p99 &lt; 30 ms</code> đo trên <code>n = 300</code> request (đủ mẫu để phân vị 99 có ý nghĩa thống kê, tránh bẫy <code>n = 20</code> khiến <code>p99</code> thực chất chỉ là giá trị lớn nhất) ngay khi 10 request báo cáo nặng chạy song song từ một <code>Worker</code> thread độc lập.</li>
  <li><strong>Cổng 3 — Không bán quá chỗ và không nhận đơn trùng lúc 00:00 mở cổng:</strong> Dưới 30 sinh viên khác nhau cộng 5 lượt bấm đúp cùng tranh 5 chỗ của <code>LAB-A201</code>, dùng script Redis Lua nguyên tử (kiểm trùng + kiểm còn ghế + trừ ghế + ghi nhận SV) kết hợp lớp phòng thủ thứ hai ở CSDL gồm <code>CHECK (seats_left &gt;= 0)</code> và <code>UNIQUE (student_code, room_code)</code> trong giao dịch, kèm bước bù trừ (compensating action) trả lại ghế trong Redis nếu ghi CSDL lỗi. Kết quả cuối bắt buộc: <code>HTTP 201 = 5</code>, <code>seats_left = 0</code>, <code>tổng đơn = 5</code>, <code>đơn trùng SV = 0</code>.</li>
  <li><strong>Cổng 4 — Tắt êm (graceful shutdown) với 0 request rơi:</strong> Lật <code>shuttingDown = true</code> (để <code>/readyz</code> trả <code>503</code> ngay lập tức), ngừng nhận kết nối mới bằng <code>server.close()</code>, và chờ trọn 6 request đang xử lý trên <code>/api/slow-checkout</code> hoàn tất với <code>HTTP 200</code> (<code>rơi = 0/6</code>).</li>
  <li><strong>Cổng 5 — Sạch dữ liệu cá nhân (PII) trong Redis &amp; log:</strong> Loại bỏ <code>phone</code> và <code>cccd</code> khỏi khoá phiên Redis (chỉ lưu <code>studentId</code> và <code>role</code>), và <strong>không đưa <code>phone</code>/<code>cccd</code> vào chuỗi log đặt phòng ngay từ đầu</strong> (chỉ ghi <code>studentId</code> và <code>room</code>), giữ hàm <code>maskPii()</code> làm lớp lưới an toàn phụ để bộ quét báo <code>0</code> trường rò trong Redis và <code>0</code> dòng log chứa trường/mẫu PII thô.</li>
  <li><strong>Đầu ra 6 — Hồ sơ Mốc dự án 0:</strong> Áp toàn bộ khung kiểm duyệt này vào đề tài dự án xuyên suốt bạn đã đăng ký (LabFlow, FlashCart, ExamHub, ClinicQueue, TicketBox Mini, hoặc Tự chọn) và vượt qua bộ chấm tự động 10 điểm.</li>
</ol>

<h3>3. Mã khởi đầu (chạy thật — và trượt trọn 5/5 cổng)</h3>
<p>Tệp khởi đầu dưới đây cần <code>cong-cu/redis-tam.mjs</code> bạn đã dựng ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>, Node 22.13+ (có sẵn <code>node:sqlite</code>; bản 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>) và <code>redis-server</code> trên máy. Bản khởi đầu chạy gọn trên <code>node:sqlite</code> + Redis 8.2.2 thật để chạy xong dưới 3 giây trên mọi máy kể cả khi bộ nhớ dùng chung của PostgreSQL cục bộ đang bận; ngay bên dưới output là đoạn SQL <code>/readyz</code> chuẩn cho cụm PostgreSQL chính + bản sao streaming để bạn lắp thẳng vào phòng lab Bài 0.1.</p>

<pre><code class="language-javascript">// chay/vhl-0-3-lab/01-khoi-dau-labflow-hong.mjs
// MÃ KHỞI ĐẦU (CHƯA SỬA) — cố ý chứa 5 lỗ hổng vận hành điển hình của Chương 0.
// Cần cong-cu/redis-tam.mjs từ Bài 0.1 và gói ioredis.

import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { Worker } from 'node:worker_threads';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const API_PORT = 19840;
const REDIS_PORT = 19843;

// ... hẹn giờ tự thoát (20 s) và hàm percentile() ...

// Lược đồ CHƯA có ràng buộc phòng thủ CHECK / UNIQUE:
db.exec(&#96;
  CREATE TABLE lab_rooms (code TEXT PRIMARY KEY, name TEXT NOT NULL, seats_left INTEGER NOT NULL);
  CREATE TABLE lab_bookings (id INTEGER PRIMARY KEY AUTOINCREMENT, student_code TEXT NOT NULL, room_code TEXT NOT NULL);
  INSERT INTO lab_rooms VALUES ('LAB-A201', 'Phong IoT &amp; Nhung', 5), ('LAB-B102', 'Phong Mang May Tinh', 20);
&#96;);

// LỖ HỔNG 5: lưu thừa SĐT và CCCD thô vào Redis session
await redis.set('session:sv_se180001', JSON.stringify({
  studentId: 'SE180001', role: 'student', phone: '0912345678', cccd: '079204001234'
}), 'EX', 300);

server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, &#96;http://127.0.0.1:&#36;{API_PORT}&#96;);

  // LỖ HỔNG 1: /readyz giả, bỏ qua CSDL và Redis
  if (url.pathname === '/readyz') {
    res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
    return res.end(JSON.stringify({ ready: true, note: 'fake-readyz' }));
  }

  // LỖ HỔNG 2: việc nặng Tầng 2 chặn event loop, không bỏ tải 503
  if (url.pathname === '/api/reports/heavy') {
    const digest = crypto.pbkdf2Sync('report-heavy', 'labflow-salt', 300000, 32, 'sha512').toString('hex');
    res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
    return res.end(JSON.stringify({ ok: true, digest: digest.slice(0, 12) }));
  }

  // LỖ HỔNG 3 &amp; 5: đọc-rồi-ghi ngây thơ (race condition) + ghi thẳng PII ra appLogs
  if (url.pathname === '/api/bookings' &amp;&amp; req.method === 'POST') {
    const student = (url.searchParams.get('student') || 'SE180001').replace(/[^A-Za-z0-9_-]/g, '');
    const room = (url.searchParams.get('room') || 'LAB-A201').replace(/[^A-Za-z0-9_-]/g, '');
    appLogs.push(&#96;POST /api/bookings student=&#36;{student} room=&#36;{room} phone=&#36;{phone} cccd=&#36;{cccd}&#96;);
    const row = stmtGetSeats.get(room);
    if (!row || row.seats_left &lt;= 0) { res.writeHead(409); return res.end('{"error":"het_cho"}'); }
    await new Promise((r) =&gt; setTimeout(r, 30)); // cửa sổ tranh chấp
    stmtDecSeat.run(room);
    stmtInsertBooking.run(student, room);
    res.writeHead(201); return res.end(JSON.stringify({ booked: true, student, room }));
  }
});

// LỖ HỔNG 4 (trong phần kiểm tắt máy): chặt đứt kết nối đang mở
server.closeAllConnections();
server.close();</code></pre>

<p>Chạy nguyên văn bản khởi đầu (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2, một lần chạy — máy bạn sẽ cho số mili-giây khác):</p>
<pre><code class="language-bash">node chay/vhl-0-3-lab/01-khoi-dau-labflow-hong.mjs</code></pre>
<div class="out">=== LAB 0 — MA KHOI DAU (BAN CHUA SUA, CO 5 LO HONG VAN HANH) ===
May do: macOS arm64, Node v26.8.1, node:sqlite, Redis 8.2.2

[Cong 1 — Readiness &amp; Dependency Check]
  GET /readyz =&gt; HTTP 200 {"ready":true,"note":"fake-readyz"}
  Ket qua: TRUOT (readyz gia, khong kiem CSDL ghi va khong bao trang thai suy giam)

[Cong 2 — Tach Tang 0 / Tang 2 duoi tai MO (Worker doc lap: n=300 req Tang 0 + 10 req Tang 2)]
  Tang 0 (/api/rooms, n=300): p50=4.5 ms | p95=69.2 ms | p99=74.9 ms (nguong dat: p99 &lt; 30 ms)
  Ket qua: TRUOT (Tang 2 chan event loop keo p99 Tang 0 tang vot)

[Cong 3 — Dinh dang ky (30 SV + 5 bam dup tranh 5 cho LAB-A201)]
  HTTP 201 thanh cong: 35/35 | seats_left trong CSDL: -30 | tong don: 35 | don trung SV: 5
  Ket qua: TRUOT (OVERSELL nang + cho phep bam dup!)

[Cong 4 — Tat em (Graceful Shutdown) voi 6 request dang xu ly]
  Hoan thanh: 0/6 | Roi giua chung: 6/6
  Ket qua: TRUOT (tat tho lam roi request dang xu ly)

[Cong 5 — Kiem ke &amp; quet ro ri du lieu ca nhan (PII)]
  Redis session:sv_se180001 lo PII: 2 truong | Dong log chua PII tho: 35/35
  Ket qua: TRUOT (ro ri SDT/CCCD trong Redis va app log)

&gt;&gt;&gt; TONG KET KIEM DUYET BAN KHOI DAU: 0/5 cong DAT — CHUA DU CHUAN LEN PRODUCTION &lt;&lt;&lt;</div>

<p>Nhìn kỹ 5 con số thật vừa đo: <code>seats_left</code> tụt xuống <strong>-30</strong> (phòng có 5 chỗ mà nhận tới 35 đơn!), <code>p99</code> của Tầng 0 trên <code>n = 300</code> mẫu nhảy lên <strong>74,9 ms</strong> (và <code>p95 = 69,2 ms</code>) chỉ vì 10 cú bấm báo cáo của giảng viên chặn event loop, cả <strong>6/6</strong> lượt thanh toán đang chạy bị chặt đứt khi tắt máy, và toàn bộ 35 dòng log đều phơi nguyên SĐT và số CCCD.</p>

<div class="callout ok">
  <h4>Ánh xạ 1-đổi-1 từ bản chạy <code>node:sqlite</code> trong lab sang PostgreSQL thật trên production</h4>
  <p>Vì bài lab tự đủ này chạy trên <code>node:sqlite</code> + Redis 8.2.2 thật (giúp chạy mượt kể cả khi giới hạn bộ nhớ dùng chung <code>SHMMNI</code> của PostgreSQL cục bộ bị đầy), hãy nắm chắc bảng tương ứng dưới đây khi chuyển sang cụm PostgreSQL chính + bản sao streaming đã dựng ở Bài 0.1:</p>
  <table>
    <thead>
      <tr><th>Trong bản chạy thật của lab (<code>node:sqlite</code>)</th><th>Tương đương trên PostgreSQL production</th></tr>
    </thead>
    <tbody>
      <tr><td><code>dbWrite</code> (chế độ WAL) + <code>SELECT 1</code> trong <code>/readyz</code></td><td><strong>PostgreSQL chính (Primary)</strong>: <code>SELECT 1</code> và <code>SELECT pg_is_in_recovery()</code> trả <code>'f'</code> (phụ thuộc cứng trong <code>/readyz</code> =&gt; <code>503</code> nếu hỏng)</td></tr>
      <tr><td><code>dbRead</code> (<code>readOnly: true</code>) + <code>SELECT 1</code></td><td><strong>Bản sao streaming (Replica)</strong>: <code>SELECT pg_is_in_recovery()</code> trả <code>'t'</code> (có thể suy giảm =&gt; báo trong <code>"degraded"</code> kèm HTTP <code>200</code>, lùi đọc về máy chính)</td></tr>
      <tr><td><code>BEGIN IMMEDIATE</code> + <code>UPDATE lab_rooms SET seats_left = seats_left - 1 WHERE code = ? AND seats_left &gt; 0</code></td><td><code>BEGIN; UPDATE lab_rooms SET seats_left = seats_left - 1 WHERE code = $1 AND seats_left &gt; 0 RETURNING seats_left; INSERT INTO lab_bookings ...; COMMIT;</code> (khoá độc quyền ở mức từng dòng dưới MVCC — không khoá các phòng khác)</td></tr>
      <tr><td><code>CHECK (seats_left &gt;= 0)</code> và <code>UNIQUE (student_code, room_code)</code></td><td>Cùng cú pháp chuẩn SQL, PostgreSQL ép buộc y hệt làm bức tường chân lý bền vững</td></tr>
    </tbody>
  </table>
</div>

<p><strong>Đoạn SQL tương đương cho Cổng 1 và giám sát trên PostgreSQL chính + bản sao streaming</strong> <em>(không chạy lại riêng trong bài này vì bộ nhớ dùng chung SysV <code>SHMMNI</code> trên máy soạn đang đầy; cụm primary + streaming replica thật — trả về <code>primary=f | replica=t</code> và <code>streaming | sync=async | lag_bytes=0</code> — đã chạy thật ở <code>chay/vhl-0-1-cai-lab/01-pg-primary-replica.mjs</code> của <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>. Chú ý ranh giới sống còn: chỉ phép kiểm máy chính mới được trả <code>503</code> trong <code>/readyz</code>; còn độ trễ nhân bản <code>pg_stat_replication</code> chỉ dùng để cảnh báo, TUYỆT ĐỐI không trả 503 để rút pod):</em></p>
<pre><code class="language-sql">-- 1) Phép kiểm CỨNG trong /readyz trên máy CHÍNH (primary): phải trả 'f' (đang nhận ghi); lỗi =&gt; 503
SELECT pg_is_in_recovery();

-- 2) Phép kiểm SUY GIẢM trên bản sao (streaming replica): phải trả 't' (chế độ chỉ đọc);
--    nếu bản sao hỏng, vẫn giữ /readyz HTTP 200 kèm "degraded":["dbRead"] và lùi đọc về máy chính
SELECT pg_is_in_recovery();

-- 3) CHỈ DÙNG GIÁM SÁT / CẢNH BÁO (KHÔNG lắp vào nhánh trả 503 của /readyz!):
--    Độ trễ WAL vượt ngưỡng thì bắn cảnh báo cho người trực; nếu trả 503 sẽ rút cả cụm pod khỏi bộ cân bằng tải
SELECT coalesce(max(pg_wal_lsn_diff(sent_lsn, replay_lsn)), -1) AS lag_bytes
FROM pg_stat_replication
WHERE state = 'streaming';</code></pre>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Đặt máy tạo tải mô hình mở chung trong CÙNG event loop Node với máy chủ đang đo (Coordinated Omission — bỏ sót đồng bộ).</strong> Trước hết hiểu gọn 3 thuật ngữ: <strong>p99</strong> (phân vị thứ 99) là mức trần độ trễ mà 99% số request nằm dưới đó (trong 300 request, chỉ 3 request chậm nhất vượt quá <code>p99</code>); <strong>mô hình tải mở (open model)</strong> là phát request theo đúng lịch đồng hồ cố định (vd cứ 5 ms gửi 1 request) bất kể request trước đã xong chưa — giống sinh viên thật cùng bấm lúc 08:00; còn <strong>Coordinated Omission (bỏ sót đồng bộ)</strong> là sai lệch đo lường xảy ra khi chính bộ tạo tải cũng dừng hoặc chậm nhịp theo máy chủ đang khựng, khiến toàn bộ thời gian người dùng phải xếp hàng chờ trong lúc kẹt biến mất khỏi số đo. Nếu <code>setTimeout</code> phát request chạy cùng tiến trình đang bị <code>pbkdf2Sync</code> khoá chặt, đồng hồ của bộ phát tải cũng đứng hình theo máy chủ nên <code>performance.now()</code> chỉ bắt đầu bấm giờ <em>sau khi</em> máy chủ gỡ kẹt! Luôn tách máy tạo tải sang <code>Worker</code> thread, tiến trình riêng hoặc máy riêng.</p>
</div>

<p>Thí nghiệm chạy thật dưới đây chứng minh ngay bẫy này trên cùng một máy chủ đang bị chặn event loop (<code>n = 300</code> request Tầng 0 + 10 request Tầng 2, đo trên máy soạn macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ khác):</p>
<pre><code class="language-bash">node chay/vhl-0-3-lab/04-bay-coordinated-omission.mjs</code></pre>
<div class="out">=== DEMO BAY COORDINATED OMISSION (CUNG MAY CHU BI CHAN EVENT LOOP) ===
May do: macOS arm64, Node v26.8.1, n=300 req Tang 0 + 10 req Tang 2
  1) Do CHUNG event loop (SAI):     p50=2.1 ms | p95=5.3 ms | p99=7.5 ms | req &gt;30ms: 0/300
  2) Do bang Worker doc lap (DUNG): p50=1.6 ms | p95=66.4 ms | p99=71.6 ms | req &gt;30ms: 91/300</div>
<p>Cùng một máy chủ, cùng một lỗi chặn event loop — vậy mà đo chung event loop lại báo đẹp giả tạo <code>p99 = 7,5 ms</code> với <code>0/300</code> request chậm quá 30 ms, trong khi tách sang <code>Worker</code> độc lập lột trần sự thật: <code>p99 = 71,6 ms</code> và tới <strong>91/300</strong> request phải chờ quá 30 ms!</p>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Tin vào một route <code>/healthz</code> xanh hoặc nghĩ “chỉ là script test dev thôi”.</strong> Một <code>/readyz</code> giả tiếp tục đẩy người dùng thật vào container đang chết dở (đúng kiểu ảnh dựng nhầm trên <code>cuongthai.com</code> gây 502 khoảng 7 phút ngày 18/08/2026), còn để sót PII hay khoá thật trong script dev tạo ra rò rỉ âm thầm (như sự cố 10/10/2026 ghi 98 tệp rác lên bucket R2 production và gửi email thật). Cổng kiểm tự động bắt được thứ mắt người dễ bỏ qua lúc 2 giờ sáng.</p>
</div>

<h3>4. Gợi ý theo 3 bậc (tự làm trước, kẹt mới đọc dần từng bậc)</h3>
<p>Tự sao chép <code>01-khoi-dau-labflow-hong.mjs</code> sang tệp mới rồi vá từng cổng. Chỉ đọc bậc tiếp theo khi thật sự kẹt.</p>

<div class="callout warn">
  <h4>Gợi ý bậc 1 — Hướng nghĩ (dùng cơ chế nào cho từng cổng)</h4>
  <ul>
    <li><strong>Cổng 1:</strong> Bọc <code>SELECT 1</code> trên <code>dbWrite</code> (phụ thuộc cứng), <code>SELECT 1</code> trên <code>dbRead</code> và <code>await redis.ping()</code> trong <code>try/catch</code>; kiểm cờ <code>shuttingDown</code> đầu tiên. <em>Chỉ</em> trả <code>503</code> khi <code>shuttingDown</code> hoặc <code>!dbWriteOk</code>; nếu <code>dbRead</code>/<code>redis</code> lỗi, trả <code>200</code> kèm <code>degraded: ["redis"]</code> (hoặc <code>"dbRead"</code>) rồi để từng route tự suy giảm.</li>
    <li><strong>Cổng 2:</strong> Lưu JSON danh sách phòng vào Redis (<code>EX 15</code>, kèm lùi về CSDL khi Redis lỗi) và gắn cờ công tắc ngắt đỉnh tải để trả ngay <code>503</code> ở <code>/api/reports/heavy</code>.</li>
    <li><strong>Cổng 3:</strong> Đưa bước kiểm-và-trừ ghế ra khỏi khoảng chờ <code>await</code> của Node vào một script Redis Lua chạy nguyên tử (trả <code>503</code> nếu Redis chết), đồng thời đặt ràng buộc <code>CHECK</code> + <code>UNIQUE</code> kèm <code>WHERE seats_left &gt; 0</code> ở CSDL làm bức tường thứ hai.</li>
    <li><strong>Cổng 4:</strong> Tuyệt đối không gọi <code>server.closeAllConnections()</code> khi tắt êm; lật <code>shuttingDown = true</code> trước rồi chờ <code>server.close(resolve)</code>.</li>
    <li><strong>Cổng 5:</strong> Cắt bớt trường PII ngay lúc tạo phiên Redis (chỉ giữ <code>studentId</code> + <code>role</code>), <strong>không đưa <code>phone</code>/<code>cccd</code> vào chuỗi log ngay từ đầu</strong>, và giữ hàm <code>maskPii()</code> làm lớp lưới an toàn phụ.</li>
  </ul>
</div>

<div class="callout warn">
  <h4>Gợi ý bậc 2 — Góc khuất dễ quên khi cài đặt</h4>
  <ul>
    <li><strong>Bù trừ (compensating action) ở Cổng 3:</strong> Điều gì xảy ra nếu Redis Lua đã trừ ghế từ 5 xuống 4, nhưng câu <code>COMMIT</code> vào CSDL bị lỗi? Hãy bắt lỗi ở khối <code>catch</code>, gọi <code>ROLLBACK</code>, rồi chạy <code>redis.incr(seatsKey)</code> + <code>redis.srem(setKey, student)</code> để không bị “rò ghế ma” mất chỗ oan!</li>
    <li><strong>Xoá cache sau khi ghi:</strong> Khi ghi đơn thành công ở Cổng 3, xoá khoá <code>labflow:cache:rooms</code> để lượt gọi <code>GET /api/rooms</code> tiếp theo thấy số ghế mới.</li>
    <li><strong><code>/readyz</code> trong lúc đang xả:</strong> Đặt <code>shuttingDown = true</code> <em>trước</em> khi gọi <code>server.close()</code> để bộ cân bằng tải thăm dò <code>/readyz</code> nhận ngay <code>503</code> và ngừng rót lưu lượng mới vào máy sắp tắt.</li>
  </ul>
</div>

<div class="callout ok">
  <h4>Gợi ý bậc 3 — Khung mã gần lời giải cho Lua giữ chỗ &amp; giữ log sạch PII</h4>
  <pre><code class="language-javascript">// Script Lua chạy nguyên tử trong Redis: trả -2 (trùng SV), -1 (hết chỗ), hoặc số ghế còn lại (&gt;= 0)
const LUA_RESERVE = &#96;
  if redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 1 then return -2 end
  local left = tonumber(redis.call('GET', KEYS[1]) or '0')
  if left &lt;= 0 then return -1 end
  redis.call('DECR', KEYS[1])
  redis.call('SADD', KEYS[2], ARGV[1])
  return left - 1
&#96;;

// Lớp phòng thủ CHÍNH: không đưa phone/cccd vào chuỗi log — chỉ ghi studentId và room!
// Lớp lưới an toàn PHỤ: maskPii chỉ đỡ khi lỡ tay in nhầm dãy 10/12 chữ số
function maskPii(line) {
  return line
    .replace(/&#92;b0&#92;d{11}&#92;b/g, '[CCCD_DA_CHE]')
    .replace(/&#92;b0[35789]&#92;d{8}&#92;b/g, '[SDT_DA_CHE]');
}
appLogs.push(maskPii(&#96;POST /api/bookings student=&#36;{student} room=&#36;{room}&#96;));</code></pre>
  <p><strong>Cảnh báo về che PII bằng regex:</strong> <code>maskPii</code> ở trên chỉ khớp dãy 10 hoặc 12 chữ số viết liền đứng riêng — các kiểu SĐT như <code>+84912345678</code>, <code>0912 345 678</code> hay <code>0912-345-678</code> sẽ lọt qua hết! Vì vậy regex <strong>chỉ là lớp an toàn phụ</strong>, không bao giờ chứng minh được “0 rò rỉ” cho mọi định dạng; cách chắc chắn duy nhất là <strong>không đưa PII vào chuỗi log ngay từ đầu</strong> (chỉ ghi <code>studentId</code>, đừng ghi <code>phone</code>/<code>cccd</code>).</p>
</div>

<h3>5. Rubric chấm bài (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Mức đạt (kiểm được bằng kết quả chạy)</th><th>Lỗi hay bị trừ điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cổng 1: <code>/readyz</code> trung thực</strong></td><td>1,5</td><td>Chỉ trả <code>503</code> khi <code>shuttingDown = true</code> hoặc CSDL ghi (phụ thuộc cứng) hỏng; báo lỗi Redis / bản sao đọc qua HTTP <code>200</code> + <code>"degraded"</code> để không rút cả cụm</td><td>Trả cứng 200, quên nhánh <code>shuttingDown</code>, hoặc trả 503 khi Redis/bản sao chết (-1,0)</td></tr>
    <tr><td><strong>Cổng 2: Bảo vệ Tầng 0 dưới tải mở</strong></td><td>2,0</td><td>Cache Redis (có lùi về CSDL) cho <code>/api/rooms</code> + bỏ tải <code>503</code> kèm <code>Retry-After</code> cho <code>/api/reports/heavy</code>; Tầng 0 <code>p99 &lt; 30 ms</code> trên <code>n &gt;= 200</code> mẫu (<code>n = 300</code> trong bài) đo từ <code>Worker</code> độc lập</td><td>Đặt bộ tạo tải chung event loop đang bị kẹt hoặc đo quá ít mẫu kiểu <code>n = 20</code> (-1,5)</td></tr>
    <tr><td><strong>Cổng 3: Không oversell + chống bấm đúp + bù trừ</strong></td><td>2,0</td><td>Redis Lua nguyên tử (trả 503 nếu Redis chết) + CSDL <code>CHECK</code> &amp; <code>UNIQUE</code> + <code>BEGIN IMMEDIATE...COMMIT</code> (<code>UPDATE ... WHERE seats_left &gt; 0</code>) + bù trừ Redis khi lỗi; <code>HTTP 201 = 5</code>, <code>seats_left = 0</code>, <code>trùng = 0</code></td><td>Thiếu ràng buộc ở CSDL hoặc thiếu bù trừ khi ghi CSDL lỗi (-1,0)</td></tr>
    <tr><td><strong>Cổng 4: Tắt êm (graceful shutdown)</strong></td><td>1,5</td><td><code>/readyz</code> lật <code>503</code>, <code>server.close()</code> xả trọn <code>6/6</code> request đang bay với <code>0</code> rơi</td><td>Gọi <code>closeAllConnections()</code> hoặc thoát trước khi xả xong (-1,5)</td></tr>
    <tr><td><strong>Cổng 5: Sạch PII</strong></td><td>1,0</td><td>Session chỉ chứa <code>studentId</code> + <code>role</code>; bỏ hẳn <code>phone</code>/<code>cccd</code> khỏi chuỗi log (giữ <code>maskPii</code> làm lớp phụ); <code>0</code> trường rò trong Redis và <code>0</code> dòng log chứa trường/mẫu PII thô</td><td>Quên dọn CCCD trong Redis hoặc chỉ trông vào regex mà vẫn in thẳng <code>phone</code>/<code>cccd</code> (-0,5)</td></tr>
    <tr><td><strong>Hồ sơ Mốc dự án 0</strong></td><td>2,0</td><td>Đề tài đã đăng ký có đủ CUJ, tỉ lệ đỉnh/TB có giả định rõ, bản đồ PII 5 nơi, bảng rủi ro có luật ghi đè <code>Thiệt hại = 5 =&gt; P0</code>, số đo đường nền thật (<code>n &gt;= 200</code>) chạy qua <code>03-moc-du-an-0-kiem-duyet.mjs</code></td><td>Chép số liệu mà không ghi giả định hoặc bỏ qua luật ghi đè Thiệt hại = 5 (-1,0)</td></tr>
  </tbody>
</table>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Kiểm duyệt sẵn sàng lên production (Production Readiness Review — PRR):</strong> Tại Google SRE và các đội kỹ thuật bài bản, không dịch vụ nào được mở cho người dùng thật trước khi qua một bản PRR có bằng chứng về readiness probe, năng lực đỉnh tải, tắt êm, kiểm phục hồi sao lưu, bảo vệ PII và runbook — bài lab này chính là một bản PRR thu nhỏ.</li>
  <li><strong>Cổng kiểm tự động trên staging/CI:</strong> Thay vì tin vào kiểm tra bằng mắt, các đội gắn bài thử tải mô hình mở, bộ quét PII trong log và bài thử tắt êm vào staging trước khi cho phép đẩy lên production.</li>
  <li><strong>Góc kẻ xấu trước ngày mở cổng:</strong> Kẻ xấu và bot săn suất chủ động dò các endpoint không có giữ chỗ nguyên tử (lợi dụng race condition để gom hết phòng/hàng) và quét log/export lộ lọt để gom SĐT, CCCD, token. Đóng chặt Cổng 3 và Cổng 5 trước giờ G chặn đứng cùng lúc cả hai mũi tấn công này.</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống:</strong> Đúng 08:02 ngày mở đăng ký đầu kỳ, sinh viên báo trang <code>/api/rooms</code> quay tròn hơn 10 giây, cùng lúc hai giảng viên vừa bấm “Xuất báo cáo tổng hợp cả kỳ” và một thành viên lỡ chạy script test trỏ nhầm vào production.</p>
<ol>
  <li><strong>Cắt máu ở Tầng 2 trước tiên (0–30 giây):</strong> Bật ngay công tắc ngắt đỉnh tải (<code>shedTier2Peak = true</code>) để báo cáo nặng và việc AI nền trả <code>503</code> sớm thay vì bóp nghẹt Tầng 0.</li>
  <li><strong>Cô lập lưu lượng test nhầm (30–90 giây):</strong> Chỉ thu hồi khoá API cá nhân/dev bị dùng nhầm hoặc chặn IP chạy test ở biên — <em>không</em> xoay mật khẩu tài khoản CSDL production giữa giờ cao điểm (sẽ làm sập đồng loạt mọi worker đang khoẻ).</li>
  <li><strong>Xác nhận Tầng 0 hồi phục bằng số đo thật (1–3 phút):</strong> Kiểm <code>/readyz</code>, <code>p99</code> của Tầng 0 và ràng buộc <code>seats_left &gt;= 0</code> để chắc chắn luồng đặt phòng đã ổn định rồi mới đụng vào mã nguồn.</li>
  <li><strong>Đóng băng deploy và xả êm nếu có máy lỗi (3–5 phút):</strong> Tách riêng máy lỗi khỏi bộ cân bằng tải bằng cách lật <code>/readyz =&gt; 503</code>, chờ xả hết request đang bay rồi mới khởi động lại — không bao giờ khởi động lại cả cụm cùng lúc.</li>
  <li><strong>Chốt mốc thời gian cho hậu kiểm &amp; rà PII (sau giờ cao điểm):</strong> Ghi chính xác phút bắt đầu/kết thúc, rà log và bucket xem có PII hay tệp rác test (như 98 tệp rác trên R2 của <code>cuongthai.com</code> ngày 10/10/2026) rồi thêm cổng kiểm tự động để không lặp lại.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher: “<code>/healthz</code> khác gì <code>/readyz</code>, và phụ thuộc nào mới được phép làm <code>/readyz</code> trả 503?”</strong><br>
    <em>Câu trả lời mẫu:</em> <code>/healthz</code> (liveness — còn sống) hỏi “tiến trình có bị treo không?”; <code>/readyz</code> (readiness — sẵn sàng nhận khách) hỏi “máy này có đủ điều kiện phục vụ lưu lượng ngay lúc này không?”. Một route <code>/readyz</code> trả cứng <code>200</code> đánh lừa bộ cân bằng tải đẩy request vào container mất CSDL ghi hoặc đang tắt. Tuy nhiên, <code>/readyz</code> <em>chỉ</em> được trả <code>503</code> khi đang xả kết nối hoặc phụ thuộc cứng mà thiếu thì pod không phục vụ được gì (CSDL ghi) hỏng — còn khi Redis hoặc bản sao đọc chết, hãy giữ HTTP <code>200</code> kèm <code>"degraded":["redis"]</code> để bộ cân bằng tải không rút sạch mọi pod và đánh sập cả luồng đọc Tầng 0.<br>
    <em>Câu đào sâu “vì sao”:</em> Vì sao <em>không</em> nên cho <code>/healthz</code> trả lỗi khi CSDL hay Redis sập? (Vì bộ điều phối sẽ khởi động lại container khi liveness hỏng — nếu một phụ thuộc dùng chung chết mà mọi pod API đều tự khởi động lại liên tục sẽ gây bão khởi động lại mà vẫn không chữa được phụ thuộc đó!)<br>
    <em>Lỗi hay gặp:</em> Nhét truy vấn CSDL nặng vào <code>/healthz</code>, để <code>/readyz</code> luôn trả <code>200</code>, hoặc để <code>/readyz</code> trả <code>503</code> mỗi khi Redis hay bản sao đọc trục trặc.</li>
  <li><strong>1–2 năm: “Vì sao cần CẢ script Redis Lua nguyên tử LẪN ràng buộc <code>CHECK</code>/<code>UNIQUE</code> ở CSDL khi mở đăng ký?”</strong><br>
    <em>Câu trả lời mẫu:</em> Redis Lua gánh đỉnh tải trong RAM ở mức dưới mili-giây và chặn bấm đúp trước khi đụng CSDL; còn <code>CHECK (seats_left &gt;= 0)</code> và <code>UNIQUE (student_code, room_code)</code> ở tầng CSDL (chạy trên <code>node:sqlite</code> trong lab và cùng cú pháp SQL trên PostgreSQL production, kèm <code>UPDATE ... WHERE seats_left &gt; 0</code>) là tường phòng thủ bền vững cuối cùng nếu Redis khởi động lại mất khoá hoặc có dịch vụ khác ghi thẳng vào CSDL. Bước bù trừ trong <code>catch</code> giúp không bị rò ghế nếu ghi CSDL lỗi.<br>
    <em>Câu đào sâu “vì sao”:</em> Nếu tiến trình sập đúng <em>sau</em> lệnh Lua <code>DECR</code> và <em>trước</em> khi kịp chạy bù trừ <code>INCR</code> thì sao? (Cần khoá giữ chỗ có TTL ngắn kết hợp job đối soát định kỳ với CSDL — học sâu ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">Bài 3.3</a>.)<br>
    <em>Lỗi hay gặp:</em> Nói “chỉ cần Redis là đủ” hoặc “đã có câu <code>if (seats &gt; 0)</code> trong Node nên không oversell được”.</li>
  <li><strong>3+ năm: “Làm sao chứng minh số đo đường nền (baseline) trước khi ra mắt không bị sai lệch đo lường?”</strong><br>
    <em>Câu trả lời mẫu:</em> Dùng máy tạo tải mô hình mở (open model) chạy tách hẳn khỏi event loop của máy chủ (<code>Worker</code>/tiến trình/máy riêng) để request luôn đến theo nhịp cố định bất kể máy chủ bị khựng (tránh sai lệch Coordinated Omission), báo độ trễ đuôi (<code>p95</code>/<code>p99</code>) theo từng tầng hành trình thay vì trung bình gộp, và ghi rõ cấu hình máy + giả định đi kèm mọi con số.<br>
    <em>Câu đào sâu “vì sao”:</em> Khi nào vẫn dùng công cụ mô hình đóng như <code>ab -c N</code>? (Khi kiểm nhanh một endpoint hoặc mô phỏng đúng N worker nội bộ cố định, không dùng để giả lập hàng nghìn người dùng độc lập ập vào lúc 0 giờ.)<br>
    <em>Lỗi hay gặp:</em> Trích độ trễ trung bình từ <code>ab</code> chạy trên CSDL trống và không có tải Tầng 2 chen vào.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đối chiếu sau khi bạn đã tự chạy bản tự vá của mình. Toàn bộ lời giải chạy được nằm trong <code>chay/vhl-0-3-lab/02-loi-giai-labflow-chuan.mjs</code> (cổng API <code>19844</code>, Redis <code>19847</code>). Dưới đây là các phần cốt lõi đã được gia cố:</p>

<pre><code class="language-javascript">// chay/vhl-0-3-lab/02-loi-giai-labflow-chuan.mjs (các khối cốt lõi đã gia cố)
// 1. Lược đồ phòng thủ: chế độ WAL + CHECK (seats_left &gt;= 0) + UNIQUE (student_code, room_code)
dbWrite.exec(&#96;
  PRAGMA journal_mode = WAL;
  CREATE TABLE lab_rooms (
    code TEXT PRIMARY KEY, name TEXT NOT NULL,
    seats_left INTEGER NOT NULL CHECK (seats_left &gt;= 0)
  );
  CREATE TABLE lab_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_code TEXT NOT NULL,
    room_code TEXT NOT NULL REFERENCES lab_rooms(code),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (student_code, room_code)
  );
&#96;);
const dbRead = new DatabaseSync(dbPath, { readOnly: true });

// 2. /readyz trung thực: CHỈ trả 503 khi đang xả hoặc CSDL ghi (phụ thuộc cứng) hỏng;
//    phụ thuộc có thể suy giảm (dbRead, redis) báo qua "degraded" kèm HTTP 200
if (url.pathname === '/readyz') {
  if (shuttingDown) {
    res.writeHead(503, { 'Content-Type': 'application/json', Connection: 'close' });
    return res.end(JSON.stringify({ ready: false, reason: 'draining' }));
  }
  let dbWriteOk = false;
  try { dbWriteOk = dbWrite.prepare('SELECT 1 AS ok').get()?.ok === 1; } catch {}
  let dbReadOk = false;
  try { dbReadOk = dbRead.prepare('SELECT 1 AS ok').get()?.ok === 1; } catch {}
  let redisOk = false;
  try { redisOk = (await redis.ping()) === 'PONG'; } catch {}
  const degraded = [];
  if (!dbReadOk) degraded.push('dbRead');
  if (!redisOk) degraded.push('redis');
  res.writeHead(dbWriteOk ? 200 : 503, { 'Content-Type': 'application/json', Connection: 'close' });
  return res.end(JSON.stringify({ ready: dbWriteOk, degraded, dbWrite: dbWriteOk, dbRead: dbReadOk, redis: redisOk }));
}

// 3. Công tắc ngắt Tầng 2 giờ cao điểm -&gt; hỏng nhanh trả 503 + Retry-After
if (url.pathname === '/api/reports/heavy' &amp;&amp; shedTier2Peak) {
  res.writeHead(503, { 'Content-Type': 'application/json', 'Retry-After': '5', Connection: 'close' });
  return res.end(JSON.stringify({ error: 'tier2_shed_during_peak' }));
}

// 4. Giữ chỗ nguyên tử Lua (trả 503 nếu Redis chết) + giao dịch CSDL + bù trừ + KHÔNG đưa PII vào log
appLogs.push(maskPii(&#96;POST /api/bookings student=&#36;{student} room=&#36;{room}&#96;));
let code;
try {
  code = await redis.eval(LUA_RESERVE, 2, &#96;labflow:seats:&#36;{room}&#96;, &#96;labflow:booked:&#36;{room}&#96;, student);
} catch {
  res.writeHead(503, { 'Content-Type': 'application/json', 'Retry-After': '5', Connection: 'close' });
  return res.end(JSON.stringify({ error: 'booking_temporarily_unavailable_redis_down' }));
}
if (code === -2) { res.writeHead(409); return res.end('{"error":"da_dat_phong_nay"}'); }
if (code === -1) { res.writeHead(409); return res.end('{"error":"het_cho"}'); }
try {
  dbWrite.exec('BEGIN IMMEDIATE');
  const upd = stmtDecSeat.run(room); // UPDATE ... SET seats_left = seats_left - 1 WHERE code = ? AND seats_left &gt; 0
  if (upd.changes !== 1) throw new Error('het_cho_db');
  stmtInsertBooking.run(student, room);
  dbWrite.exec('COMMIT');
  try { await redis.del('labflow:cache:rooms'); } catch {}
} catch (dbErr) {
  try { dbWrite.exec('ROLLBACK'); } catch {}
  try {
    await redis.incr(&#96;labflow:seats:&#36;{room}&#96;);
    await redis.srem(&#96;labflow:booked:&#36;{room}&#96;, student);
  } catch {}
  throw dbErr;
}</code></pre>

<p>Output chạy thật của lời giải tham khảo trên cùng máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, một lần chạy — máy bạn sẽ khác):</p>
<pre><code class="language-bash">node chay/vhl-0-3-lab/02-loi-giai-labflow-chuan.mjs</code></pre>
<div class="out">=== LAB 0 — LOI GIAI THAM KHAO (DA SUA DU 5 CONG VAN HANH) ===
May do: macOS arm64, Node v26.8.1, node:sqlite (WAL+RO), Redis 8.2.2

[Cong 1 — Readiness &amp; Dependency Check]
  GET /readyz =&gt; HTTP 200 {"ready":true,"degraded":[],"dbWrite":true,"dbRead":true,"redis":true}
  Ket qua: DAT

[Cong 2 — Tach Tang 0 / Tang 2 duoi tai MO (Worker doc lap: n=300 req Tang 0 + cache Redis + bo tai 503)]
  Tang 0 (/api/rooms, n=300): p50=1.2 ms | p95=8.1 ms | p99=13.2 ms | Tang 2 bo tai som 503: 10/10
  Ket qua: DAT

[Cong 3 — Dinh dang ky (30 SV + 5 bam dup tranh 5 cho LAB-A201)]
  HTTP 201: 5 | Tu choi bam dup (409): 5 | Tu choi het cho (409): 25
  CSDL seats_left: 0 | tong don: 5 | don trung SV: 0
  Ket qua: DAT

[Cong 4 — Tat em (Graceful Shutdown) voi 6 request dang xu ly]
  /readyz luc dang xa: HTTP 503 | Hoan thanh: 6/6 | Roi giua chung: 0/6 | Thoi gian xa: 130.1 ms
  Ket qua: DAT

[Cong 5 — Kiem ke &amp; quet ro ri du lieu ca nhan (PII)]
  Redis session:sv_se180001 =&gt; {"studentId":"SE180001","role":"student"} (lo PII: 0)
  Mau dong log sach PII =&gt; POST /api/bookings student=SE180001 room=LAB-A201
  Dong log chua truong/mau PII tho: 0/35
  Ket qua: DAT

&gt;&gt;&gt; TONG KET KIEM DUYET LOI GIAI: 5/5 cong DAT — SAN SANG CHUYEN SANG CHUONG 1 (SLO) &lt;&lt;&lt;</div>

<h4>So sánh Trước — Sau và đánh đổi vận hành</h4>
<table>
  <thead>
    <tr><th>Cổng kiểm</th><th>Trước (Khởi đầu)</th><th>Sau (Đã gia cố)</th><th>Đánh đổi (được gì / mất gì / khi nào đổi ý)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. <code>/readyz</code></strong></td><td>200 giả (0 phép kiểm)</td><td>200 thật (<code>dbWrite</code> cứng; <code>degraded:[]</code> cho Redis/<code>dbRead</code>), 503 khi xả hoặc mất CSDL ghi</td><td>Tốn chút chi phí truy vấn kiểm sức khoẻ; giữ phụ thuộc suy giảm ở HTTP 200 + <code>"degraded"</code> tránh đánh sập cả cụm mà vẫn báo đủ trạng thái cho bảng giám sát/cảnh báo.</td></tr>
    <tr><td><strong>2. Tầng 0 vs Tầng 2 (<code>n = 300</code>)</strong></td><td>p50 <code>4,5 ms</code>, p95 <code>69,2 ms</code>, p99 <code>74,9 ms</code></td><td>p50 <code>1,2 ms</code>, p95 <code>8,1 ms</code>, p99 <code>13,2 ms</code> (10/10 Tầng 2 bỏ tải)</td><td>Giảng viên tạm không xuất báo cáo trong 30 phút mở cổng; hết đỉnh thì tắt công tắc, hoặc tách báo cáo sang bản sao đọc riêng (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Chương 5</a>).</td></tr>
    <tr><td><strong>3. Đỉnh đặt phòng</strong></td><td>35/35 HTTP 201, <code>seats_left = -30</code>, 5 trùng</td><td>5/35 HTTP 201, <code>seats_left = 0</code>, 0 trùng</td><td>Phải nạp sẵn tồn kho vào Redis trước giờ mở cổng và có job đối soát Redis–CSDL phòng trường hợp máy sập giữa chừng (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">Bài 3.3</a>).</td></tr>
    <tr><td><strong>4. Tắt êm</strong></td><td>0/6 xong, 6/6 rơi giữa chừng</td><td>6/6 xong, 0/6 rơi (<code>130,1 ms</code>)</td><td>Mỗi lượt deploy chậm hơn vài giây để chờ xả; luôn đặt trần thời gian chờ (vd 15–30 s) để một socket treo không khoá cứng deploy (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Bài 4.2</a>).</td></tr>
    <tr><td><strong>5. Sạch PII</strong></td><td>2 trường Redis + 35/35 dòng log lộ</td><td>0 lộ Redis, 0/35 dòng log có trường/mẫu PII</td><td>Muốn tra SĐT của một sinh viên khi xử lý khiếu nại phải truy vấn CSDL có nhật ký kiểm toán bằng <code>studentId</code> thay vì grep log — an toàn hơn hẳn việc đặt niềm tin vào regex (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-4-quyen-toi-thieu">Bài 7.4</a>).</td></tr>
  </tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Chứng minh suy giảm có chủ đích khi Redis chết:</strong> Tạo bản sao của <code>02-loi-giai-labflow-chuan.mjs</code>, tắt Redis ngay sau Cổng 5 (<code>await redisSrv.tat()</code>) và xác nhận đủ 3 điều: (a) <code>GET /readyz</code> <em>vẫn</em> trả HTTP <code>200</code> kèm <code>"degraded":["redis"]</code> để bộ cân bằng tải không rút cả cụm; (b) <code>GET /api/rooms</code> tự lùi về đọc trực tiếp CSDL (HTTP <code>200</code>); và (c) <code>POST /api/bookings</code> tự trả HTTP <code>503</code> gọn gàng thay vì ném lỗi 500 chưa bắt.</li>
  <li><strong>Thử thách 2 — Lắp vào cụm PostgreSQL chính + bản sao streaming thật:</strong> Ghép Cổng 1–5 với <code>cong-cu/pg-tam.mjs</code> ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a> (hoặc cụm Docker Compose trên máy bạn), xác nhận <code>/readyz</code> chỉ trả <code>503</code> khi máy chính hỏng hoặc chuyển sang chế độ phục hồi, còn <code>lag_bytes</code> từ <code>pg_stat_replication</code> chỉ bắn cảnh báo (hoặc ghi vào <code>"degraded"</code> kèm HTTP <code>200</code>) mà không rút pod đang khoẻ.</li>
  <li><strong>Thử thách 3 — Tiêm lỗi ghi CSDL để kiểm bước bù trừ Redis:</strong> Cố ý ném lỗi ở lượt <code>INSERT</code> thứ 3 rồi kiểm chứng khối <code>catch</code> đã cộng trả lại <code>labflow:seats:LAB-A201</code> và xoá sinh viên đó khỏi <code>labflow:booked:LAB-A201</code> để tổng vẫn đặt đủ 5 chỗ hợp lệ.</li>
</ul>

<h3>🛠 Mốc dự án 0</h3>
<p>Ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-8-bat-dau-tai-day">Bài 0.8</a>, bạn đã chọn 1 trong 6 đề tài cho dự án xuyên suốt khoá (đi tới buổi chạy đỉnh tải thật và viết postmortem ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Chương 13</a>). Mốc dự án 0 khoá chặt <strong>Hồ sơ đường nền vận hành (Operations Baseline Dossier)</strong> vào Git trước khi chúng ta bước sang đặt con số SLO ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Chương 1</a>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đăng ký đề tài &amp; phòng lab 4 tầng</div><div class="lz-nsub">Commit README đề tài, ngăn xếp chạy được trên máy (API + CSDL + Redis) và lệnh khởi chạy lặp lại được.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phân tầng CUJ &amp; ước lượng đỉnh tải</div><div class="lz-nsub">Chia rõ Tầng 0 / Tầng 1 / Tầng 2, ghi luật suy giảm/tắt sớm, và tính tỉ lệ đỉnh/trung bình kèm giả định tường minh.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bản đồ PII 5 nơi &amp; Bảng rủi ro</div><div class="lz-nsub">Kiểm kê dữ liệu cá nhân ở CSDL, Redis, log, sao lưu/xuất tệp và bên thứ ba; chấm ≥ 5 rủi ro theo Xác suất × Thiệt hại có luật ghi đè Thiệt hại = 5 =&gt; P0.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ghi sổ số đo đường nền thật</div><div class="lz-nsub">Dán kết quả chạy thật trước/sau (readyz, p99 Tầng 0, 0 oversell, 0 rơi khi tắt, 0 lộ PII) vào <code>docs/milestone-0-baseline.md</code>.</div></div></div>
</div>

<h4>Mốc dự án 0 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>Đề tài (từ Bài 0.8)</th><th>Thao tác nóng Tầng 0 &amp; đỉnh tải</th><th>PII rủi ro cao cần khoá trước</th><th>Tính năng Tầng 2 tắt sớm lúc đỉnh</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow (mặc định)</strong></td><td>Đặt phòng lab &amp; mượn thiết bị lúc 08:00 mở đầu kỳ</td><td>CCCD, SĐT, email, IP đăng nhập sinh viên</td><td>Báo cáo nặng giảng viên &amp; trợ lý AI gợi ý lịch</td></tr>
    <tr><td><strong>2. FlashCart</strong></td><td>Mua đơn flash sale 00:00 &amp; giữ tồn kho nguyên tử</td><td>Địa chỉ giao hàng, SĐT, mã tham chiếu thanh toán</td><td>Khung gợi ý sản phẩm &amp; bảng phân tích doanh thu</td></tr>
    <tr><td><strong>3. ExamHub</strong></td><td>Nộp bài &amp; cấp biên nhận trong 10 phút cuối hạn</td><td>Mã SV, điểm số, nhật ký giám sát thi</td><td>Bảng xếp hạng lớp &amp; xuất PDF tổng hợp lịch sử</td></tr>
    <tr><td><strong>4. ClinicQueue</strong></td><td>Đặt số khám &amp; check-in giờ mở cửa 07:00 sáng</td><td>Hồ sơ sức khoẻ, CCCD, SĐT (dữ liệu cá nhân nhạy cảm)</td><td>Biểu đồ doanh thu tháng &amp; tin nhắc chăm sóc</td></tr>
    <tr><td><strong>5. TicketBox Mini</strong></td><td>Giữ ghế sự kiện ngay giây mở bán kiểu Ticketmaster</td><td>Họ tên, CCCD/SĐT khách, bí mật mã QR vé</td><td>Thư viện ảnh sự kiện cũ &amp; thống kê đánh giá</td></tr>
    <tr><td><strong>6. Tự chọn (vd <code>cuongthai.com</code>)</strong></td><td>Hành trình đọc/ghi cốt lõi của sản phẩm lúc cao điểm</td><td>Mọi tài khoản, token, email, tệp tải lên và bản sao lưu</td><td>Job AI chạy nền, dashboard nặng, xuất báo cáo phụ</td></tr>
  </tbody>
</table>

<h4>Bộ tự kiểm duyệt Mốc dự án 0</h4>
<p>Trước khi nộp Mốc 0, thay đối tượng <code>hoSoMoc0</code> trong <code>chay/vhl-0-3-lab/03-moc-du-an-0-kiem-duyet.mjs</code> bằng dữ liệu đề tài của bạn rồi chạy (thuần Node.js, không cần CSDL ngoài):</p>
<pre><code class="language-bash">node chay/vhl-0-3-lab/03-moc-du-an-0-kiem-duyet.mjs</code></pre>
<div class="out">=== KIEM DUYET HO SO MOC DU AN 0 (MILESTONE 0 READINESS SCORECARD) ===
[DAT  ] (2/2d) 1. Kien truc 4 tang va de tai da dang ky
        -&gt; LabFlow (FPTU Lab Booking &amp; Equipment Lending) (4 tang)
[DAT  ] (2/2d) 2. Phan tang CUJ ro Tier 0 va Tier 2 co luat suy giam
        -&gt; Tier 0=3, Tier 2=2
[DAT  ] (1/1d) 3. Uoc luong ti le dinh/trung binh co gia dinh ro rang
        -&gt; Dinh/TB = 144x (bao F5: 360x)
[DAT  ] (2/2d) 4. Ban do PII phu du 5 noi tru ngu
        -&gt; 5/5 noi (5 cot CSDL da danh dau)
[DAT  ] (1/1d) 5. Bang rui ro co luat ghi de ThietHai=5 =&gt; P0-KHAN
        -&gt; 5 rui ro, P0-KHAN=5
[DAT  ] (2/2d) 6. So do duong nen thuc nghiem dat chuan (0 oversell, 0 roi req, 0 lo PII)
        -&gt; n=300 | p99=13.2 ms | oversell=0 | roi=0 | loPII=0

Bang rui ro da cham diem:
  R01 | XS=4/5 | TH=4/5 | Diem=16 | P0-KHAN | Sap API luc mo cong 08:00 (bao F5)
  R02 | XS=3/5 | TH=5/5 | Diem=15 | P0-KHAN | Lo PII sinh vien (CCCD/SDT trong backup/log)
  R03 | XS=2/5 | TH=5/5 | Diem=10 | P0-KHAN | Mat du lieu CSDL + backup hong im lang
  R04 | XS=4/5 | TH=4/5 | Diem=16 | P0-KHAN | Oversell phong lab do race condition
  R05 | XS=4/5 | TH=4/5 | Diem=16 | P0-KHAN | Deploy/migration gay 502 giua gio cao diem

&gt;&gt;&gt; TONG DIEM MOC DU AN 0: 10/10 — DU DIEU KIEN SANG CHUONG 1 &lt;&lt;&lt;</div>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 0 — Đạt khi:</strong></p>
  <ul>
    <li>Repo Git của bạn có tag <code>milestone-0</code> gồm <code>README.md</code> (đề tài đã đăng ký), các script lab chạy được và <code>docs/milestone-0-baseline.md</code>.</li>
    <li>Bạn lưu đủ cả output TRƯỚC (<code>0/5</code> cổng đạt) và SAU (<code>5/5</code> cổng đạt) chạy trên chính máy của mình, có ghi rõ hệ điều hành và phiên bản Node.</li>
    <li>Tệp <code>03-moc-du-an-0-kiem-duyet.mjs</code> đã thay bằng dữ liệu đề tài của bạn in ra tối thiểu <strong>8/10</strong> (mục tiêu <strong>10/10</strong>).</li>
  </ul>
</div>
<p>Bước tiếp theo sau Mốc dự án 0: làm 8 câu trắc nghiệm tình huống ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-4-quiz">Kiểm tra Chương 0 (Bài 0.4)</a>, rồi sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Chương 1 — SLI, SLO và ngân sách lỗi</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/vhl-0-3-lab/01-khoi-dau-labflow-hong.mjs</code> và ghi lại nguyên văn 5 số đo TRƯỚC trên máy bạn (ghi kèm hệ điều hành, CPU và phiên bản Node).</li>
    <li>Sao chép <code>01-khoi-dau-labflow-hong.mjs</code> sang tệp làm việc riêng rồi tự vá từng Cổng 1 → 5 mà chưa mở <code>02-loi-giai-labflow-chuan.mjs</code> (kẹt thì mở dần Gợi ý bậc 1 → 2 → 3).</li>
    <li>Chạy lại tệp bạn vừa vá và xác nhận đủ 5 cổng in <code>DAT</code>: <code>p99 &lt; 30 ms</code> (trên <code>n = 300</code> mẫu), <code>seats_left = 0</code>, <code>don trung SV = 0</code>, <code>Roi giua chung = 0/6</code>, và <code>0</code> rò rỉ PII.</li>
    <li>Sửa đối tượng <code>hoSoMoc0</code> trong <code>chay/vhl-0-3-lab/03-moc-du-an-0-kiem-duyet.mjs</code> theo đề tài bạn đã chọn (LabFlow, FlashCart, ExamHub, ClinicQueue, TicketBox Mini hoặc Tự chọn) và chạy tới khi đạt <code>10/10</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bản tự vá của bạn in <code>5/5 cong DAT</code> trên máy mình và bộ chấm Mốc 0 cho đề tài riêng in <code>10/10 — DU DIEU KIEN SANG CHUONG 1</code>, đã commit kèm tag <code>milestone-0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Operations Baseline (đường nền vận hành)</span><span class="v">Bộ số đo trước khi thay đổi (độ trễ, đúng đắn tồn kho, tắt êm, sạch PII) làm chuẩn đối chiếu mọi cải tiến.</span></div>
  <div class="kv"><span class="k">Production Readiness Review — PRR (kiểm duyệt sẵn sàng lên production)</span><span class="v">Checklist kỹ thuật có bằng chứng trước khi mở cho người dùng thật: readiness, đỉnh tải, sao lưu, PII và runbook.</span></div>
  <div class="kv"><span class="k">Readiness Probe — <code>/readyz</code> (thăm dò sẵn sàng)</span><span class="v">Endpoint kiểm phụ thuộc cứng và trạng thái xả kết nối để bộ cân bằng tải chỉ rót lưu lượng vào máy thật sự sẵn sàng.</span></div>
  <div class="kv"><span class="k">Load Shedding (bỏ bớt tải)</span><span class="v">Chủ động từ chối sớm lưu lượng kém ưu tiên (trả <code>503</code>) để giữ hành trình cốt lõi Tầng 0 chạy mượt lúc quá tải.</span></div>
  <div class="kv"><span class="k">Compensating Action (hành động bù trừ)</span><span class="v">Bước hoàn tác tường minh (như cộng trả ghế trong Redis) khi bước ghi CSDL phía sau thất bại.</span></div>
  <div class="kv"><span class="k">Graceful Shutdown / Draining (tắt êm / xả kết nối)</span><span class="v">Lật trạng thái không sẵn sàng, ngừng nhận kết nối mới và chờ xử lý xong mọi request đang bay trước khi thoát.</span></div>
  <div class="kv"><span class="k">Open-Model Load Generator (máy tạo tải mô hình mở)</span><span class="v">Bộ phát tải gửi request theo lịch cố định ở luồng/tiến trình độc lập để độ khựng của máy chủ không che giấu thời gian chờ thật.</span></div>
  <div class="kv"><span class="k">Coordinated Omission (bỏ sót đồng bộ)</span><span class="v">Sai lệch đo lường khi chính máy tạo tải cũng dừng hoặc chậm nhịp theo máy chủ bị khựng, làm biến mất thời gian chờ thật của người dùng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Code “chạy được trên localhost” che giấu 5 lỗ hổng chết người khi lên production: <code>/readyz</code> giả, Tầng 2 bóp nghẹt Tầng 0, oversell do tranh chấp, tắt thô làm rơi request, và rò PII im lặng.</li>
  <li>Chạy thật bản khởi đầu so với lời giải chứng minh cải thiện bằng số đo (một lần chạy trên macOS arm64, Node v26.8.1): <code>p99</code> Tầng 0 trên <code>n = 300</code> mẫu tụt từ <code>74,9 ms</code> xuống <code>13,2 ms</code>, oversell từ <code>-30</code> chỗ về <code>0</code>, rơi khi tắt từ <code>6/6</code> về <code>0/6</code>, và dòng log lộ PII từ <code>35/35</code> về <code>0/35</code>.</li>
  <li>Chỉ đưa phụ thuộc cứng (CSDL ghi) và trạng thái xả kết nối vào nhánh <code>503</code> của <code>/readyz</code>; khi Redis hoặc bản sao đọc lỗi, trả HTTP <code>200</code> kèm <code>"degraded"</code> để bộ cân bằng tải không rút sạch cả cụm.</li>
  <li>Không bao giờ đo tải một máy chủ chặn event loop từ cùng tiến trình Node — luôn tách máy tạo tải mô hình mở sang <code>Worker</code> thread (tránh Coordinated Omission), và không trông chờ regex che hết mọi định dạng PII (bỏ hẳn <code>phone</code>/<code>cccd</code> khỏi chuỗi log ngay từ đầu).</li>
  <li>Phòng thủ nhiều lớp luôn thắng giải pháp đơn lẻ: ghép giữ chỗ nguyên tử Redis Lua với ràng buộc <code>CHECK</code>/<code>UNIQUE</code> ở CSDL (<code>UPDATE ... WHERE seats_left &gt; 0</code>) và hành động bù trừ khi lỗi.</li>
  <li>Mốc dự án 0 chốt đề tài, phân tầng CUJ, giả định đỉnh tải, bản đồ PII 5 nơi, bảng rủi ro (có luật ghi đè <code>Thiệt hại = 5 =&gt; P0</code>) và đường nền số đo thật để mọi chương từ Chương 1 đến Chương 13 xây trên nền vững.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Mục lục chính thức</span><span class="lc-sub">Tài liệu gốc miễn phí về Production Readiness Review, bỏ bớt tải và thiết lập đường nền vận hành.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Trụ cột Độ tin cậy (Reliability Pillar)</span><span class="lc-sub">Khung chuẩn thực chiến về kiểm sức khoẻ phụ thuộc, suy giảm có chủ đích và kiểm duyệt trước khi ra mắt.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/high-availability.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — High Availability &amp; Replication</span><span class="lc-sub">Hướng dẫn chính thức về khung nhìn nhân bản streaming (<code>pg_stat_replication</code>) và kiểm tra chế độ phục hồi.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu cú pháp script Lua nguyên tử (<code>EVAL</code>), đặt TTL bộ đệm và tối giản dữ liệu phiên.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js chính thức</span><span class="lc-sub">Tài liệu chuẩn cho <code>node:http</code> (<code>server.close()</code>), <code>node:worker_threads</code> và <code>node:sqlite</code> tích hợp sẵn.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Postmortem GitLab.com — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bằng chứng thực tế lý giải vì sao rủi ro mất dữ liệu (Thiệt hại = 5) phải ép lên mức P0 bất kể xác suất thấp.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.4 — Chapter 0 quiz|||0.4 — Kiểm tra Chương 0",
      slug: "vhl-0-4-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 0: phép tính các số 9, phát hành cấu hình an toàn, sao lưu nói dối, phòng lab 4 tầng, Coordinated Omission, phân tầng CUJ, bản đồ PII, bảng rủi ro P0 và /readyz.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.4 · Chapter Quiz</span>
<h2>Check what stuck before moving to SLIs and SLOs</h2>
<p class="lead">Eight scenario-based questions covering every operational foundation from Chapter 0 in 12 minutes. Answer from memory first; the questions follow the exact order of lessons 0-8 through 0-3 so you can spot which mechanism still feels blurry.</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> If a question trips you up, revisit the matching lesson before starting Chapter 1: <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-8-bat-dau-tai-day">Start here (1/2)</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-9-bat-dau-hoc-xong">Start here (2/2)</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">0.1 Operations lab</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">0.2 LabFlow in production</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-3-lab">0.3 Chapter 0 lab</a>.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can calculate monthly error budgets for 99.9% vs 99.99%, explain why serial hard dependencies multiply failure risk, and justify why 100% reliability is wrong (zero error budget turns every change into risk, and cost escalates sharply with each extra nine).</li>
  <li>I can explain why machine-generated config/data and content files (such as a Bot Management feature file) need validation and staged rollouts just like application code, and why rolling back beats live debugging during an outage.</li>
  <li>I can spot a &ldquo;lying backup&rdquo; (file exists and exit code 0 without a timed restore test) and explain why a streaming read replica never replaces backups.</li>
  <li>I can separate Redis cache (<code>allkeys-lru</code>) from atomic queues/stock counters (<code>noeviction</code>), keep local labs locked to <code>127.0.0.1</code>, check <code>Non-2xx responses</code> in <code>ab</code>, and explain how closed load models suffer from Coordinated Omission.</li>
  <li>I can split LabFlow into Tier 0/1/2 user journeys, shed Tier 2 load with early HTTP <code>503</code>, protect hot rows with Redis Lua plus PostgreSQL <code>CHECK</code>/<code>UNIQUE</code>, map PII across all 5 storage/flow locations (including free-text columns), and apply the <code>Impact = 5 =&gt; P0</code> override.</li>
  <li>I can design <code>/readyz</code> to return <code>503</code> only when draining or when a hard dependency fails (returning <code>200</code> with <code>"degraded"</code> when cache or read replicas fail), drain requests cleanly on <code>SIGTERM</code>, and isolate open-model load generators in a separate <code>Worker</code> thread or process.</li>
</ul>

<h3>How Chapter 0 connects</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Start (1/2)</span>
    <span class="lz-t">Mindset, nines &amp; real outages</span>
    <span class="lz-d">Operating like an airport: serial vs parallel math, graceful shutdown on <code>SIGTERM</code>, and shared root causes behind global outages and small VPS failures.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Start (2/2)</span>
    <span class="lz-t">Three disasters &amp; study rhythm</span>
    <span class="lz-d">Early <code>503</code> load shedding, untested backups that lie, silent PII leaks, and timed weekly drills across the 13-chapter map.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 0.1</span>
    <span class="lz-t">4-tier lab &amp; honest load tests</span>
    <span class="lz-d"><code>cong-cu/</code> disposable lab locked to <code>127.0.0.1</code>: PostgreSQL primary/replica, split Redis roles, <code>node:cluster</code>, <code>ab</code>, <code>pgbench</code>, and open vs closed load models.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 0.2</span>
    <span class="lz-t">LabFlow operational map</span>
    <span class="lz-d">Tier 0/1/2 CUJs, flash-sale registration peaks with layered oversell defense, 5-place PII inventory, and Probability &times; Impact risk scoring.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 0.3</span>
    <span class="lz-t">5-gate PRR lab &amp; Milestone 0</span>
    <span class="lz-d">Turning a <code>0/5</code> localhost app into a <code>5/5</code> release candidate with real <code>/readyz</code> degradation handling, <code>n = 300</code> isolated <code>p99</code> checks, and Milestone 0 sign-off.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — the three mistakes learners miss most in this quiz.</strong> First, assuming a serial chain of four 99.9% components still stays at 99.9% (in reality, hard dependencies multiply: <code>0.999^4</code> &approx; 99.60%). Second, celebrating high <code>ab</code> throughput without inspecting <code>Non-2xx responses</code> or realizing closed-model tools mask tail latency via Coordinated Omission. Third, making <code>/readyz</code> return <code>503</code> when an optional cache like Redis disconnects — that causes the load balancer to drain the entire healthy fleet instead of serving in <code>200</code> degraded mode.</p>
</div>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Table of Contents</span><span class="lc-sub">Free official reference behind error budgets, dependency math, and production reliability practices introduced in Chapter 0.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Design principles for fault isolation, graceful degradation, load testing, and recovery verification.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">The canonical real-world case study showing why replication lag and untested backups turn one mistake into hours of data loss.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.4 · Kiểm tra chương</span>
<h2>Kiểm xem điều gì thật sự đọng lại trước khi sang Chương 1 (SLI/SLO)</h2>
<p class="lead">Tám câu hỏi tình huống tổng hợp toàn bộ nền tảng vận hành của Chương 0 trong 12 phút. Hãy trả lời bằng trí nhớ trước; các câu đi theo đúng thứ tự bài từ 0-8 tới 0-3 để bạn thấy ngay mắt xích nào còn mờ.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8.</strong> Câu nào làm bạn phân vân, hãy mở lại đúng bài tương ứng trước khi sang Chương 1: <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-8-bat-dau-tai-day">Bắt đầu (1/2)</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-9-bat-dau-hoc-xong">Bắt đầu (2/2)</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">0.1 Phòng lab vận hành</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">0.2 LabFlow sản phẩm thật</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-3-lab">0.3 Lab chương 0</a>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi tính được số phút được phép hỏng mỗi tháng của 99,9% so với 99,99%, giải thích được vì sao chuỗi phụ thuộc cứng nối tiếp làm tụt độ sẵn sàng, và vì sao mục tiêu 100% là sai (không chừa ngân sách lỗi khiến mọi thay đổi bị coi là rủi ro, và chi phí tăng rất nhanh theo mỗi số 9).</li>
  <li>Tôi giải thích được vì sao tệp cấu hình/dữ liệu và nội dung tự sinh (như tệp feature của module Bot Management) cũng cần kiểm hợp lệ + phát hành từng bước (canary) như mã nguồn, và vì sao lùi bản luôn đi trước việc cố sửa nóng trên production.</li>
  <li>Tôi nhận ra được &ldquo;bản sao lưu nói dối&rdquo; (tệp có mặt, mã thoát 0 nhưng chưa từng phục hồi thử có bấm giờ) và giải thích được vì sao bản sao đọc streaming (replica) không thay thế sao lưu.</li>
  <li>Tôi biết tách Redis bộ đệm (<code>allkeys-lru</code>) khỏi Redis hàng đợi/giữ chỗ (<code>noeviction</code>), khoá phòng lab ở <code>127.0.0.1</code>, kiểm dòng <code>Non-2xx responses</code> khi chạy <code>ab</code>, và giải thích bẫy Coordinated Omission (bỏ sót đồng bộ) của mô hình tải đóng.</li>
  <li>Tôi phân tầng được hành trình người dùng (CUJ) của LabFlow thành Tầng 0/1/2, bỏ tải sớm Tầng 2 bằng HTTP <code>503</code>, chống đặt lố nhiều lớp bằng Redis Lua + ràng buộc PostgreSQL <code>CHECK</code>/<code>UNIQUE</code>, lập bản đồ dữ liệu cá nhân (PII) ở đủ 5 nơi (gồm cả cột ghi chú tự do), và áp dụng luật ghi đè <code>Thiệt hại = 5 =&gt; P0</code>.</li>
  <li>Tôi thiết kế được <code>/readyz</code> chỉ trả <code>503</code> khi đang xả kết nối hoặc phụ thuộc cứng hỏng (trả <code>200</code> kèm <code>"degraded"</code> khi Redis hay bản sao đọc lỗi), tắt êm không rơi request khi nhận <code>SIGTERM</code>, và tách máy tạo tải mô hình mở sang <code>Worker</code> thread hoặc tiến trình riêng.</li>
</ul>

<h3>Mạch kiến thức Chương 0</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Mở đầu (1/2)</span>
    <span class="lz-t">Tư duy sân bay, số 9 &amp; sự cố thật</span>
    <span class="lz-d">Phép tính chuỗi nối tiếp vs song song, tắt êm khi nhận <code>SIGTERM</code>, và điểm chung gốc rễ giữa các sự cố Internet toàn cầu với VPS nhỏ.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Mở đầu (2/2)</span>
    <span class="lz-t">Ba thảm hoạ &amp; nhịp học bấm giờ</span>
    <span class="lz-d">Bỏ tải sớm <code>503</code>, sao lưu âm thầm hỏng, rò dữ liệu cá nhân không biết, và nhịp luyện tập bấm giờ xuyên suốt 13 chương.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 0.1</span>
    <span class="lz-t">Phòng lab 4 tầng &amp; đo tải trung thực</span>
    <span class="lz-d">Bộ <code>cong-cu/</code> khoá chặt <code>127.0.0.1</code>: PostgreSQL chính/bản sao, tách đôi vai trò Redis, <code>node:cluster</code>, <code>ab</code>, <code>pgbench</code> và mô hình đóng vs mở.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 0.2</span>
    <span class="lz-t">Bản đồ vận hành LabFlow</span>
    <span class="lz-d">Phân tầng CUJ Tầng 0/1/2, đỉnh mở đăng ký kiểu flash sale chống đặt lố nhiều lớp, kiểm kê PII ở 5 nơi và bảng rủi ro Xác suất &times; Thiệt hại.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 0.3</span>
    <span class="lz-t">Lab 5 cổng PRR &amp; Mốc dự án 0</span>
    <span class="lz-d">Nâng ứng dụng từ trượt <code>0/5</code> lên đạt <code>5/5</code> cổng tiền phát hành với <code>/readyz</code> suy giảm chuẩn, đo <code>p99</code> tách <code>Worker</code> (<code>n = 300</code>) và chốt Hồ sơ Mốc 0.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — ba câu dễ bị đánh lừa nhất trong bài kiểm tra này.</strong> Thứ nhất, tưởng chuỗi 4 phụ thuộc cứng nối tiếp đạt 99,9% mỗi tầng thì cả luồng vẫn giữ được 99,9% (thật ra xác suất sống nhân lại còn <code>0,999^4</code> &approx; 99,60%). Thứ hai, nhìn thấy số req/s cao trên <code>ab</code> đã mừng mà bỏ qua dòng <code>Non-2xx responses</code> hoặc quên mô hình tải đóng che khuất độ trễ đuôi do Coordinated Omission. Thứ ba, cho <code>/readyz</code> trả <code>503</code> ngay khi Redis ngắt kết nối dù API đọc vẫn có đường lùi về CSDL — làm bộ cân bằng tải rút sạch cả cụm thay vì để hệ thống chạy ở chế độ suy giảm <code>200</code> (<code>degraded</code>).</p>
</div>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Mục lục đầy đủ</span><span class="lc-sub">Tài liệu gốc miễn phí phía sau ngân sách lỗi, phép tính phụ thuộc và tư duy vận hành hệ thống lớn của Chương 0.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Trụ cột Độ tin cậy (Reliability Pillar)</span><span class="lc-sub">Nguyên tắc cô lập lỗi, suy giảm có chủ đích, thử tải và kiểm chứng phục hồi ở quy mô lớn.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức của GitLab.com — Sự cố CSDL 31/01/2017</span><span class="lc-sub">Bài học kinh điển cho thấy độ trễ bản sao và các bản sao lưu chưa từng kiểm chứng biến một thao tác nhầm thành 6 giờ mất dữ liệu.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A LabFlow request passes serially through 4 independent hard dependencies (Edge Proxy -> App -> PostgreSQL -> Redis, with no fallback if Redis is down), each at 99.9% monthly availability (43.2 min downtime/30 days). A PM also asks the team to commit to 100% uptime. Which operational assessment is CORRECT?|||Một request của LabFlow đi nối tiếp qua 4 phụ thuộc cứng độc lập (Proxy biên -> App -> PostgreSQL -> Redis, không có đường lùi khi Redis chết), mỗi tầng đạt 99,9%/30 ngày (43,2 phút hỏng/tháng). PM còn đề nghị nhóm cam kết 100% không bao giờ lỗi. Nhận định vận hành nào ĐÚNG?",
            "options": [
              "End-to-end availability stays at the weakest tier (99.9%, or 43.2 min/month), and 100% is unrealistic only because it slows down sprint delivery and costs extra cloud spend.|||Độ sẵn sàng cả luồng giữ đúng mức của tầng yếu nhất (vẫn là 99,9%, tức 43,2 phút/tháng), còn mục tiêu 100% chỉ thiếu thực tế vì làm chậm tiến độ sprint và tốn thêm tiền cloud.",
              "End-to-end availability drops to 0.999^4 ≈ 99.60% (~2.9 hours/month) because serial hard dependencies multiply; 100% leaves zero error budget (treating every change as risk) and costs climb steeply with each extra nine.|||Độ sẵn sàng cả luồng tụt xuống 0,999^4 ≈ 99,60% (~2,9 giờ/tháng) vì phụ thuộc cứng nối tiếp nhân xác suất; 100% không chừa ngân sách lỗi (mọi thay đổi đều bị coi là rủi ro) và chi phí tăng rất nhanh theo mỗi số 9.",
              "End-to-end availability climbs above 99.99% (under 4.32 min/month) because traffic crosses 4 independent layers, provided every service handles graceful SIGTERM shutdown on deploy.|||Độ sẵn sàng cả luồng tăng vượt 99,99% (dưới 4,32 phút/tháng) nhờ chia tách qua 4 tầng độc lập, miễn là mọi dịch vụ đều xử lý tắt êm khi nhận tín hiệu SIGTERM lúc deploy.",
              "Raising PostgreSQL alone to 99.99% (4.32 min/month) brings the entire 4-tier serial chain to 99.99% as well, because the database is the only stateful component in the request path.|||Chỉ cần nâng riêng PostgreSQL lên 99,99% (4,32 phút/tháng) là cả chuỗi nối tiếp 4 tầng cũng tự đạt 99,99%, vì cơ sở dữ liệu là thành phần có trạng thái duy nhất trên đường đi."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: In a serial chain of hard dependencies, all four tiers must be up at the same time, so availabilities multiply (0.999^4 ≈ 0.9960, ~172.5 min or ~2.9 hours/30 days). Aiming for 100% is wrong for two core reasons: first, it leaves zero error budget so every deploy or change is treated as an unacceptable risk (freezing product delivery); second, infrastructure and operational costs escalate sharply with each extra nine (99.9% allows 43.2 min/month, 99.99% only 4.32 min, and 99.999% ~26 s, each demanding major jumps in redundancy and automation). As a secondary note, past high nines users' own mobile or ISP networks are less reliable anyway. Option A is the most tempting trap: beginners often take the minimum of serial components instead of multiplying them.|||VI: Trong chuỗi phụ thuộc cứng nối tiếp, cả bốn tầng phải cùng sống thì request mới thành công nên xác suất sống nhân lại (0,999^4 ≈ 0,9960, khoảng 172,5 phút hay ~2,9 giờ/30 ngày). Đặt mục tiêu 100% là sai vì hai lý do cốt lõi: thứ nhất, 100% không chừa ngân sách lỗi nên mọi thay đổi hay bản phát hành đều bị coi là rủi ro (đóng băng sản phẩm); thứ hai, chi phí hạ tầng và vận hành tăng rất nhanh theo mỗi số 9 thêm vào (99,9% cho 43,2 phút/tháng, 99,99% còn 4,32 phút, 99,999% chỉ ~26 giây — mỗi nấc đòi hỏi bước nhảy lớn về dự phòng và tự động hoá). Ngoài ra, như một ý phụ, ở mức số 9 rất cao thì bản thân mạng di động/ISP của người dùng cũng kém ổn định hơn. Phương án A là bẫy hấp dẫn nhất: người mới hay tưởng chuỗi nối tiếp giữ nguyên mức của thành phần yếu nhất (min) thay vì nhân xác suất."
          },
          {
            "question": "An automated job querying ClickHouse regenerates a Bot Management module feature file that nearly doubles in size, exceeding a 200-feature pre-allocated limit in the core proxy (FL2), and pushes it globally all at once — triggering widespread 5xx errors (the same failure pattern seen in Cloudflare Nov 2025 and un-staged content pushes in CrowdStrike Jul 2024). What is the RIGHT immediate action and long-term safeguard?|||Một job tự động truy vấn ClickHouse sinh lại tệp feature của module Bot Management có kích thước gần gấp đôi bình thường, vượt giới hạn cấp phát trước 200 feature trong proxy lõi (FL2), rồi đẩy đồng loạt lên toàn bộ máy chủ — gây lỗi 5xx hàng loạt (cùng cơ chế sự cố Cloudflare 11/2025 và phát hành tệp nội dung không từng bước ở CrowdStrike 07/2024). Cách xử lý tức thì và cơ chế phòng ngừa dài hạn nào ĐÚNG?",
            "options": [
              "SSH into production hosts to hand-edit the broken feature file live until traffic recovers, then move all future automated pushes to midnight so fewer users hit 5xx errors.|||SSH thẳng vào từng máy chủ production để sửa tay tệp feature đang lỗi cho tới khi phục hồi, rồi dời mọi lần đẩy tự động sau này sang nửa đêm để ít người gặp lỗi 5xx hơn.",
              "Keep generated config and data files outside CI/CD validation and run automated tests only on application source code, because data files cannot trigger crashes in compiled proxy binaries.|||Tách tệp cấu hình và dữ liệu tự sinh ra khỏi bước kiểm duyệt CI/CD và chỉ chạy kiểm thử tự động cho mã nguồn ứng dụng, vì tệp dữ liệu không thể làm treo tiến trình proxy đã biên dịch.",
              "Roll back to the last known-good file (or flip a kill switch) first; long-term, validate generated config/data files and size bounds like untrusted input and deploy via staged canary rollouts.|||Lùi ngay về bản tệp tốt trước đó (hoặc bật công tắc tắt) để cầm máu trước; dài hạn kiểm hợp lệ và chặn ngưỡng kích thước cho tệp cấu hình/dữ liệu tự sinh như dữ liệu người dùng nhập rồi phát hành từng bước (canary).",
              "Keep the broken feature file running long enough to capture full debug logs while doubling proxy RAM and adding 50% more app servers so the fleet can absorb the ongoing 5xx spike.|||Giữ nguyên tệp feature mới chạy tiếp để thu đủ log gỡ lỗi, đồng thời nhân đôi RAM cho proxy và mở thêm 50% máy chủ ứng dụng để toàn cụm hấp thụ được đợt lỗi 5xx đang diễn ra."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Stopping user impact via rollback or a kill switch always comes before live root-cause debugging. Both Cloudflare (Nov 2025 — a ClickHouse-generated Bot Management feature file exceeding FL2's 200-feature limit) and CrowdStrike (Jul 2024) proved that machine-generated config/data files can crash core runtimes when pushed globally without size/schema bounds or staged rollouts. Option A is tempting when engineers panic, but hand-editing production hosts wastes minutes and creates drift without fixing the broken delivery pipeline.|||VI: Cầm máu cho người dùng bằng lùi bản hoặc công tắc tắt luôn đứng trước việc điều tra nguyên nhân trực tiếp trên production. Cả Cloudflare (11/2025 — tệp feature của module Bot Management do job truy vấn ClickHouse sinh ra vượt giới hạn 200 feature ở proxy lõi FL2) lẫn CrowdStrike (07/2024) đều chứng minh tệp cấu hình/dữ liệu tự sinh có thể hạ gục lõi chạy nếu đẩy toàn cầu mà thiếu chốt kiểm kích thước và phát hành từng bước. Phương án A rất hay bị chọn khi cuống, nhưng sửa tay trên máy production vừa kéo dài thời gian sập vừa gây lệch cấu hình giữa các máy."
          },
          {
            "question": "A teammate checks LabFlow's nightly PostgreSQL backup cron and sees labflow-2026-12-06.sql on disk, 665 bytes in size, with cron exit code 0. Recalling GitLab.com (Jan 31, 2017) and the Start Here (2/2) experiment, which judgment is MOST ACCURATE?|||Một đồng đội kiểm tra cron sao lưu PostgreSQL hằng đêm của LabFlow thấy tệp labflow-2026-12-06.sql có trên đĩa, nặng 665 byte, và cron trả mã thoát 0. Nhớ lại sự cố GitLab.com (31/01/2017) và thí nghiệm ở Bài mở đầu (2/2), đánh giá nào ĐÚNG nhất?",
            "options": [
              "A 665-byte dump may hold only empty headers (wrong DB or silent failure); any backup without a timed restore test checking tables and rows counts as no backup at all.|||Tệp 665 byte có thể chỉ chứa tiêu đề rỗng (trỏ nhầm CSDL hoặc hỏng âm thầm); bản sao lưu chưa từng phục hồi thử có bấm giờ và kiểm lại bảng/dòng thì coi như chưa có.",
              "Exit code 0 plus a non-empty file on disk confirms the backup succeeded; syncing that same file into a second folder on the VPS is enough for disaster recovery.|||Mã thoát 0 kèm tệp khác 0 byte trên đĩa đã xác nhận sao lưu thành công; đồng bộ thêm tệp đó sang một thư mục khác trên chính VPS là đủ chuẩn phục hồi thảm hoạ.",
              "Increasing pg_dump from nightly to once every hour guarantees an RPO under one minute without needing continuous WAL archiving (PITR) or timed restore drills.|||Tăng lịch chạy pg_dump từ hằng đêm lên mỗi giờ một lần là chắc chắn đạt RPO dưới một phút mà không cần lưu trữ WAL liên tục (PITR) hay diễn tập phục hồi bấm giờ.",
              "Verifying pg_dump is unnecessary once streaming replication is active, because an accidental DROP TABLE on primary can be reversed straight from the read replica.|||Không cần kiểm chứng pg_dump nữa khi đã bật nhân bản streaming PostgreSQL, vì lỡ chạy nhầm DROP TABLE trên máy chính thì chỉ việc lấy lại bảng cũ từ bản sao đọc."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: In Start Here (2/2), dumping the wrong database produced a valid ~665-byte SQL file with exit code 0 that restored zero application tables — and GitLab 2017 lost ~6 hours of data when silent backup failures went unnoticed until disaster struck. Option D is the biggest misconception: streaming replication replays DROP TABLE or DELETE to the replica almost immediately, so a replica improves availability/reads but NEVER replaces backups or PITR.|||VI: Ở Bài mở đầu (2/2), chạy pg_dump nhầm CSDL vẫn tạo ra tệp ~665 byte hợp lệ với mã thoát 0 nhưng phục hồi ra 0 bảng dữ liệu — còn GitLab 2017 mất ~6 giờ dữ liệu vì các cơ chế sao lưu đều hỏng im lặng tới lúc cần. Phương án D là hiểu nhầm nguy hiểm nhất: bản sao streaming phát lại ngay lệnh DROP TABLE hay DELETE sang máy phụ, nên replica chỉ giúp san tải đọc/chuyển dự phòng chứ KHÔNG BAO GIỜ thay thế sao lưu hay PITR."
          },
          {
            "question": "While setting up the LabFlow mini Docker Compose lab from Lesson 0.1, a teammate puts both the read cache and the room-booking queue/stock counters into a SINGLE Redis instance using allkeys-lru, and binds ports 5432 and 6379 to 0.0.0.0 for convenience. What are the two most serious risks?|||Khi dựng phòng lab LabFlow mini bằng Docker Compose ở Bài 0.1, một đồng đội gộp cả bộ đệm đọc (cache) lẫn hàng đợi/bộ đếm chỗ đặt phòng vào CÙNG một Redis chạy chính sách allkeys-lru, đồng thời mở cổng 5432 và 6379 trên 0.0.0.0 cho tiện gọi từ máy khác. Hai rủi ro lớn nhất là gì?",
            "options": [
              "allkeys-lru disables atomic Lua scripts in Redis when concurrency rises, while binding ports to 0.0.0.0 stops node:cluster from balancing HTTP traffic across local workers.|||allkeys-lru làm Redis tắt cơ chế chạy script Lua nguyên tử khi đông người dùng, còn mở cổng 0.0.0.0 làm node:cluster không chia được kết nối HTTP cho các worker cục bộ.",
              "Binding to 0.0.0.0 forces the PostgreSQL read replica to promote itself to primary (pg_is_in_recovery() turns false), while allkeys-lru interrupts WAL streaming replication.|||Mở cổng 0.0.0.0 ép bản sao đọc PostgreSQL tự thăng cấp thành máy chính (pg_is_in_recovery() thành false), còn allkeys-lru làm đứt kết nối dòng nhân bản WAL liên tục.",
              "allkeys-lru only adds slight latency to GET /rooms cache hits when memory fills, while binding to 0.0.0.0 is strictly required for ab and pgbench to connect on the same host.|||allkeys-lru chỉ làm tăng nhẹ độ trễ cho GET /rooms trúng đệm khi RAM đầy, còn mở cổng 0.0.0.0 là bắt buộc để ab và pgbench kết nối được trên cùng máy học.",
              "When RAM fills, allkeys-lru can silently evict booking queue items or seat counters (separate queues onto noeviction); binding 0.0.0.0 exposes unhardened lab services instead of locking to 127.0.0.1.|||Khi đầy RAM, allkeys-lru có thể âm thầm xoá mất phần tử hàng đợi hoặc bộ đếm chỗ (phải tách sang noeviction); còn mở 0.0.0.0 phơi dịch vụ lab thiếu bảo vệ ra mạng thay vì khoá 127.0.0.1."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Cache data is disposable so allkeys-lru is right for cache, whereas queue jobs and atomic seat counters are operational state that must NEVER be silently evicted (noeviction returns an error instead of dropping state). Likewise, disposable labs (often using trust auth or no password) must bind strictly to 127.0.0.1. Option C is tempting because allkeys-lru looks harmless while RAM has headroom — the silent data loss hits only once memory fills during a peak.|||VI: Dữ liệu đệm có thể mất và tạo lại nên hợp allkeys-lru, còn hàng đợi và bộ đếm chỗ là trạng thái nghiệp vụ KHÔNG được phép bị đẩy âm thầm (noeviction sẽ báo lỗi thay vì lặng lẽ xoá). Tương tự, phòng lab chạy tạm (hay dùng xác thực mở) phải khoá chặt ở 127.0.0.1. Phương án C dễ gây chủ quan vì khi còn dư RAM thì allkeys-lru trông vô hại — chỉ đến lúc cao điểm tràn RAM nó mới âm thầm làm mất đơn và lệch tồn kho."
          },
          {
            "question": "You run ab -n 5000 -c 50 http://127.0.0.1:19820/api/rooms and see Requests per second: 4200, p95: 9 ms, but also Non-2xx responses: 4850. Later, against an endpoint that periodically pauses 250 ms, closed-model ab reports p90 = 8.8 ms while an open-model load generator reports p90 = 195.7 ms. How should you interpret BOTH observations?|||Bạn chạy ab -n 5000 -c 50 http://127.0.0.1:19820/api/rooms thấy Requests per second: 4200, p95: 9 ms, nhưng dòng trên ghi Non-2xx responses: 4850. Sau đó, khi đo một API định kỳ khựng 250 ms, ab (mô hình đóng) báo p90 = 8,8 ms còn máy tạo tải mô hình mở báo p90 = 195,7 ms. Bạn cần kết luận thế nào về CẢ HAI quan sát?",
            "options": [
              "The API genuinely sustains 4,200 req/s since all 5,000 requests finished cleanly; and ab's 8.8 ms p90 is more trustworthy because open-model Node scripts drift under high load.|||API thật sự chịu được 4.200 req/s vì đã hoàn tất đủ 5.000 request; và mức p90 = 8,8 ms của ab đáng tin hơn vì script mô hình mở viết bằng Node hay lệch đồng hồ khi có tải cao.",
              "4,200 req/s is invalid because 4,850/5,000 replies were fast errors (4xx/5xx); and ab's 8.8 ms hides real queue wait via Coordinated Omission since closed clients wait before sending again.|||Số 4.200 req/s là vô nghĩa vì 4.850/5.000 phản hồi là lỗi trả nhanh (4xx/5xx); còn 8,8 ms của ab che mất thời gian chờ hàng do Coordinated Omission vì client mô hình đóng chờ xong mới gửi tiếp.",
              "Non-2xx responses: 4850 simply indicates Redis cache hits returned HTTP 304 Not Modified; switching the target URL from 127.0.0.1 to localhost fixes how ab tallies 200 OK responses.|||Non-2xx responses: 4850 chỉ báo hiệu Redis trúng đệm nên trả HTTP 304 Not Modified; đổi địa chỉ đích từ 127.0.0.1 sang localhost sẽ sửa cách ab đếm lại các phản hồi 200 OK.",
              "Raising ab concurrency -c from 50 to 500 on the same laptop hosting the server and PostgreSQL eliminates Coordinated Omission and reveals true production tail latency.|||Tăng tham số đồng thời -c của ab từ 50 lên 500 trên chính chiếc laptop đang chạy server và PostgreSQL sẽ loại bỏ hoàn toàn Coordinated Omission và cho ra đúng độ trễ đuôi thật."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: ab includes 4xx/5xx errors in Complete requests, so a crashing server that fails in 0.2 ms looks super fast unless you verify Non-2xx responses: 0. Second, closed-model tools pause sending when the server stalls, skipping the requests real users would have sent during the stall (Coordinated Omission — demonstrated in Lesson 0.1 Demo 4). Option D is tempting, yet cranking -c on the same laptop only adds client-side CPU contention without changing the closed arrival model.|||VI: ab vẫn tính lỗi 4xx/5xx vào Complete requests, nên một server chết nhanh trong 0,2 ms lại cho ra số req/s rất đẹp nếu bạn không kiểm Non-2xx responses: 0. Thứ hai, công cụ mô hình đóng ngừng gửi khi server khựng, bỏ sót những request người dùng thật vẫn tiếp tục bấm trong lúc khựng (Coordinated Omission — đã đo thật ở Demo 4 Bài 0.1). Phương án D nghe có vẻ hợp lý, nhưng tăng -c trên cùng laptop chỉ làm máy tạo tải tranh CPU thêm chứ không biến mô hình đóng thành mô hình mở."
          },
          {
            "question": "At 08:00 on LabFlow registration day, traffic spikes over 100x normal and 40 students race for the last 5 seats in room A201. Global average latency still shows 28 ms (90% of calls are cached GET /api/rooms), yet bookings hang, seats_left ends up at -35, and heavy /api/reports/heavy jobs keep running. Which technical combination fixes the root causes?|||Đúng 08:00 ngày mở đăng ký phòng lab, lưu lượng vọt hơn 100 lần ngày thường và 40 sinh viên cùng bấm đặt 5 chỗ cuối phòng A201. Độ trễ trung bình toàn hệ thống vẫn chỉ báo 28 ms (90% là GET /api/rooms trúng đệm), nhưng đặt phòng treo cứng, seats_left tụt xuống -35, và /api/reports/heavy vẫn đang chạy. Tổ hợp kỹ thuật nào xử lý ĐÚNG gốc rễ?",
            "options": [
              "Split p95/p99 per Tier 0 journey, shed Tier 2 (/api/reports/heavy) early with HTTP 503, and guard seats using atomic Redis Lua plus PostgreSQL CHECK/UNIQUE and compensation on DB error.|||Tách p95/p99 riêng cho Tầng 0, bỏ tải sớm Tầng 2 (/api/reports/heavy) bằng HTTP 503, và chặn đặt lố nhiều lớp bằng Redis Lua nguyên tử kết hợp CHECK/UNIQUE ở PostgreSQL cùng bù trừ khi ghi lỗi.",
              "Keep the global average metric, raise nginx timeouts to 180 seconds so heavy reports and bookings both finish, and run a Node.js SELECT check for seats_left > 0 right before UPDATE.|||Giữ nguyên chỉ số trung bình chung, tăng timeout nginx lên 180 giây để cả báo cáo nặng lẫn đặt phòng đều chạy xong, rồi gọi SELECT kiểm tra seats_left > 0 trong Node.js ngay trước UPDATE.",
              "Route POST /api/bookings writes onto the PostgreSQL read replica to cut write contention in half, and quadruple node:cluster workers so Node can absorb peak traffic without DB constraints.|||Định tuyến lệnh ghi POST /api/bookings sang bản sao đọc PostgreSQL (read replica) để chia đôi tranh chấp ghi, và nhân 4 số worker node:cluster để hấp thụ đỉnh tải mà không cần ràng buộc CSDL.",
              "Size servers strictly to the monthly average load plus 20% headroom, and keep an unbounded request queue so the API never returns HTTP 503 to any student during registration peak.|||Thuê máy chủ bám đúng lưu lượng trung bình tháng cộng 20% khoảng dư, và giữ hàng đợi không giới hạn để API không bao giờ phải trả mã HTTP 503 cho sinh viên nào trong lúc mở đăng ký."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: Blended averages hide Tier 0 tail failures whenever fast cached reads dominate volume; shedding non-critical Tier 2 work with early 503 immediately protects Tier 0 latency (Lesson 0.2 Demo 1); and pairing atomic Redis Lua (+ SADD deduplication) with PostgreSQL CHECK (seats_left >= 0) / UNIQUE / UPDATE ... WHERE seats_left > 0 + compensation prevents both overselling and seat leaks (Lesson 0.2 Demo 2). Option B is the classic anti-pattern: longer timeouts deepen queue collapse (and Cloudflare cuts requests around 100-125s with 524), while naive SELECT then UPDATE causes lost updates and -35 oversell.|||VI: Độ trễ trung bình gộp che mất cái chết đuôi của Tầng 0 khi lệnh đọc trúng đệm chiếm đa số; bỏ tải sớm Tầng 2 bằng 503 bảo vệ ngay p99 Tầng 0 (Demo 1 Bài 0.2); còn ghép Redis Lua nguyên tử (+ SADD chống bấm đúp) với ràng buộc CHECK (seats_left >= 0) / UNIQUE / UPDATE ... WHERE seats_left > 0 ở PostgreSQL + bù trừ khi ghi lỗi chặn cả đặt lố lẫn rò ghế (Demo 2 Bài 0.2). Phương án B là phản mẫu kinh điển: tăng timeout làm hàng chờ sập sâu hơn (chưa kể Cloudflare cắt ở ~100–125 giây với lỗi 524), còn SELECT rồi mới UPDATE gây tranh chấp và đặt lố -35 chỗ."
          },
          {
            "question": "The LabFlow team scans column names in the students table and finds 6 PII columns. Separately, in their risk register they score \"unrecoverable DB loss due to untested backups\" as Probability = 2, Impact = 5 (product = 10). Based on Lesson 0.2's PII map and risk rules, which statement is CORRECT?|||Nhóm LabFlow chạy script quét tên cột trong bảng students và tìm ra 6 cột dữ liệu cá nhân (PII). Song song đó, trên bảng rủi ro họ chấm mục \"mất CSDL không phục hồi được do sao lưu chưa từng thử\" với Xác suất = 2, Thiệt hại = 5 (tích = 10). Theo bản đồ PII và quy tắc bảng rủi ro ở Bài 0.2, nhận xét nào ĐÚNG?",
            "options": [
              "Scanning students column names already covers every place PII lives in the system; and a risk score of 2 x 5 = 10 stays in P1, ranked below frequent minor issues scored 4 x 3 = 12.|||Quét tên cột bảng students đã phủ kín mọi nơi dữ liệu cá nhân trú ngụ trong hệ thống; còn điểm rủi ro 2 x 5 = 10 thuộc mức P1 nên xếp sau các lỗi vặt hay gặp chấm 4 x 3 = 12.",
              "Adding a phone-number regex scrubber in application logs achieves full legal anonymisation of personal data, and DB-loss drills can wait until active traffic passes 100,000 users.|||Thêm bộ lọc regex che số điện thoại ở tầng log là đã đạt ẩn danh hoá hoàn toàn dữ liệu cá nhân, còn diễn tập mất CSDL có thể đợi tới khi hệ thống vượt mốc 100.000 người dùng.",
              "PII controls only apply to primary PostgreSQL tables because Redis sessions expire and SQL dumps stay internal; and Vietnam's 2025 Personal Data Protection Law copies every GDPR rule verbatim.|||Bảo vệ PII chỉ cần làm trên bảng PostgreSQL chính vì phiên Redis tự hết hạn còn bản sao lưu SQL nằm nội bộ; và Luật Bảo vệ dữ liệu cá nhân 2025 của Việt Nam chép nguyên mọi điều khoản GDPR.",
              "Column scans miss PII leaking to Redis sessions, logs, CSV/SQL backups, third parties, and free-text fields like deposit_note; and Impact = 5 MUST override to P0 even when 2 x 5 = 10 < 15.|||Quét tên cột bỏ sót PII chảy sang phiên Redis, log, CSV/sao lưu SQL, bên thứ ba và cột ghi chú tự do như deposit_note; đồng thời Thiệt hại = 5 BẮT BUỘC ghi đè lên P0 dù 2 x 5 = 10 < 15."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: In Lesson 0.2 Demo 3, scanning column names completely missed a third 12-digit ID hidden inside the free-text deposit_note column, as well as PII copied into session:* in Redis, app.log, CSV exports, and SQL dumps. And without the Impact = 5 => P0 override, rare catastrophic events (like losing the entire database) get buried behind frequent minor bugs (Option A is the classic scoring trap). Note also: always verify Vietnam's Law 91/2025/QH15 and Decree 356/2025/ND-CP directly against official texts rather than assuming GDPR deadlines apply unchanged.|||VI: Ở Demo 3 Bài 0.2, quét tên cột đã bỏ lọt hoàn toàn số CCCD thứ ba bị nhập vào cột ghi chú tự do deposit_note, cũng như PII bị chép sang khoá session:* trong Redis, app.log, tệp xuất CSV và bản sao lưu SQL. Và nếu thiếu luật ghi đè Thiệt hại = 5 => P0, các thảm hoạ ít xảy ra nhưng chết sản phẩm (như mất CSDL) sẽ bị chìm sau các lỗi vặt xảy ra thường xuyên (Phương án A là cái bẫy chấm điểm kinh điển). Lưu ý thêm: luôn tra trực tiếp văn bản gốc Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP thay vì mặc định giống hệt GDPR."
          },
          {
            "question": "In the Chapter 0 lab (Lesson 0.3), a student designs /readyz to return HTTP 503 whenever Redis disconnects (even though GET /api/rooms falls back cleanly to the database) and runs the open-model load generator inside the SAME Node.js event loop as the server while a synchronous CPU task is running. What are the two bugs here?|||Trong bài Lab Chương 0 (Bài 0.3), một bạn thiết kế /readyz trả về HTTP 503 ngay khi Redis tạm ngắt kết nối (dù GET /api/rooms có đường lùi đọc từ CSDL) và chạy máy tạo tải mô hình mở ngay trong CÙNG event loop Node.js với máy chủ đang bị một tác vụ CPU đồng bộ chặn. Hai lỗi kỹ thuật ở đây là gì?",
            "options": [
              "/readyz must always return 200 even when the write DB is down or during SIGTERM draining; and sharing one event loop inflates measured p99 latency to 10x higher than real user experience.|||/readyz phải luôn trả 200 kể cả khi CSDL ghi chết hoặc đang xả kết nối SIGTERM; còn chạy chung một event loop làm độ trễ p99 đo được bị phóng đại cao gấp 10 lần trải nghiệm thật.",
              "/readyz should query pg_stat_replication and return 503 whenever replica lag exceeds 0 bytes; and isolating the load generator in a Worker thread only matters for PostgreSQL, not node:sqlite.|||/readyz nên truy vấn pg_stat_replication và trả 503 ngay khi độ trễ bản sao lớn hơn 0 byte; còn tách máy tạo tải sang Worker thread chỉ cần cho PostgreSQL chứ không cần cho node:sqlite.",
              "Returning 503 on /readyz for a fallback-capable cache pulls the entire fleet offline instead of serving 200 \"degraded\"; and sharing a blocked event loop causes Coordinated Omission that makes p99 look falsely low — isolate the generator in a Worker or separate process.|||Trả 503 ở /readyz khi bộ đệm có đường lùi lỗi sẽ rút sạch cả cụm app thay vì chạy 200 \"degraded\"; còn chung event loop bị chặn gây Coordinated Omission làm p99 thấp giả tạo — phải tách máy tạo tải sang Worker hoặc tiến trình riêng.",
              "On SIGTERM, the server should call process.exit(0) before switching /readyz to 503 so idle sockets close fast; and a maskPii regex guarantees zero phone numbers in any format can reach logs.|||Khi nhận SIGTERM, server nên gọi process.exit(0) trước rồi mới đổi /readyz sang 503 để đóng socket nhanh; và một regex maskPii là đủ đảm bảo 100% không số điện thoại định dạng nào lọt vào log."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: /readyz answers \"can this instance safely take traffic?\" If Redis fails across the cluster and every instance returns 503, the load balancer removes ALL instances and turns a degraded state into a total outage; return 200 with \"degraded\" when fallback works, and reserve 503 for draining or hard-dependency (dbWrite) failure. Meanwhile, Demo 4 of Lesson 0.3 proved that running the open-model generator on the server's blocked event loop falsely reported p99 = 7.5 ms instead of the true 71.6 ms seen from an isolated Worker thread. Option B is a subtle trap: pg_stat_replication lag belongs in monitoring/alerts, never as a 503 trigger on /readyz.|||VI: /readyz trả lời câu hỏi \"instance này còn nhận lưu lượng được không?\" Nếu Redis lỗi mà mọi instance cùng trả 503, bộ cân bằng tải sẽ rút SẠCH cả cụm và biến trạng thái suy giảm thành sập toàn phần; hãy trả 200 kèm \"degraded\" khi có đường lùi, chỉ trả 503 lúc xả kết nối hoặc phụ thuộc cứng (dbWrite) hỏng. Song song đó, thí nghiệm 04 Bài 0.3 đã chứng minh chạy máy tạo tải chung event loop bị chặn báo sai p99 = 7,5 ms thay vì con số thật 71,6 ms khi tách sang Worker thread độc lập. Phương án B là bẫy tinh vi: độ trễ pg_stat_replication dùng để giám sát/cảnh báo, không lắp vào nhánh 503 của /readyz."
          }
        ]
      },
    },
  ],
};
