/**
 * api-gateway — Chapter 8 — Real incidents and security / Chương 8 — Sự cố thật và bảo mật
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-api-gateway/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 8 — Real incidents and security|||Chương 8 — Sự cố thật và bảo mật",
  description: "Gateway là điểm chết duy nhất và là mục tiêu số một.",
  lessons: [
    {
      title: "8.1 — The gateway as a single point of failure|||8.1 — Gateway là điểm chết duy nhất",
      slug: "api-gateway-8-1-diem-chet",
      type: "LESSON",
      isFreePreview: true,
      description: "Vì sao chạy nhiều node gateway vẫn chưa đủ khi cấu hình sai đẩy lên toàn hệ, cách tách mặt phẳng điều khiển khỏi mặt phẳng dữ liệu, triển khai theo vòng kèm smoke test quay lui, và bài học từ sự cố Meta 2021 cùng cuongthai.com.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1 · Real Incidents and Security</span>
<h2>The gateway is the single front door — and the fastest way to take the entire system offline</h2>
<p class="lead">Putting every microservice behind one API Gateway gives you centralized routing, authentication, rate limiting, and observability — and creates an obvious hazard: <strong>if the front door jams, every healthy service upstairs becomes unreachable at once.</strong> In this lesson, you will prove live how a single gateway node turns a minor restart into 100% downtime, why running three gateway nodes still fails completely when a bad configuration is pushed fleet-wide, how hidden shared dependencies and circular rollback channels amplify outages (as seen in Meta&#39;s October 4, 2021 outage and real operational incidents on <code>cuongthai.com</code>), and how to build a multi-node, progressively rolled-out gateway architecture that survives both crashes and human error.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">System Design 2.3 (Stateless app servers behind a load balancer)</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 (Deployment checklist: readiness, graceful shutdown, smoke tests)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1 (A rollback that actually works)</a>, and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Debugging Methodically 6.1 (Which layer failed: DNS, TLS, proxy, or app)</a>: you already know the basics of stateless scaling, readiness endpoints, and application rollbacks. This lesson does NOT repeat those general topics — it focuses strictly on <strong>eliminating the API Gateway Single Point of Failure (SPOF)</strong>: active-active multi-node gateways with graceful draining, progressive ring rollouts to contain bad gateway configs, decoupling Data Plane from Control Plane, and avoiding circular rollback deadlocks.</p></div>

<h3>1. Why the front door is a Single Point of Failure — and how running multiple nodes eliminates hardware/process SPOF</h3>
<p>Return to our multi-company office building analogy. The Rooms team (Node.js) on Floor 3 and the Bookings team (Spring Boot) on Floor 5 are both working at full speed. Yet you only hired <strong>one receptionist</strong> sitting at the main lobby desk. If that single receptionist steps away for a 30-second break, gets sick (OOM kill), or trips over a power cord (VM reboot), the lobby door locks shut. Visitors line up outside receiving errors even though every single company upstairs is 100% healthy and ready to serve.</p>
<p>In architecture terminology, that single receptionist is a <strong>Single Point of Failure (SPOF)</strong>: any component whose failure immediately breaks the entire system. When you introduced an API Gateway in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Lesson 0.8</a>, you intentionally concentrated all external traffic through one layer. That concentration only stays safe when the gateway layer itself runs in <strong>High Availability (HA)</strong> mode: <strong>at least two stateless gateway nodes</strong> (ideally spread across separate machines or Availability Zones) sitting behind an <strong>Edge Load Balancer</strong> (L4/L7 load balancer, or managed cloud load balancer).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 — Edge / DNS / LB</span><span class="lz-v">Cloudflare / Cloud L4-L7 Load Balancer (HA pair or managed). Distributes traffic across gateway nodes and stops sending new traffic the moment a node fails <code>/status/ready</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — Stateless Gateway Fleet</span><span class="lz-v"><code>gw-1</code>, <code>gw-2</code>, <code>gw-3</code> across separate VMs or Availability Zones. Each node keeps a full in-memory copy of the routing table (Kong DB-less or Hybrid Data Plane) so no single node crash drops the site.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — Shared Optional State</span><span class="lz-v">Redis (for multi-node rate limiting, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>) with tight timeouts and explicit fail-open/fail-closed policy per route — never an unguarded bottleneck.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 — Backend Services</span><span class="lz-v">LabFlow Rooms (Node.js), Bookings (Spring Boot), Notifications — each scaled independently behind internal upstream health checks (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Lesson 1.2</a>).</span></div>
</div>

<h4>Two failure scenarios a multi-node gateway MUST handle cleanly</h4>
<ul>
  <li><strong>Planned rolling restarts (upgrades, config container swaps, OS patches):</strong> Never stop a gateway container cold while the Edge Load Balancer is still throwing live requests at it. Instead, run a <strong>graceful drain</strong>: (1) the node flips its readiness endpoint (<code>/status/ready</code> in Kong 3.x) from <code>200</code> to <code>503</code>; (2) the Edge LB stops sending <em>new</em> requests to that node; (3) the node finishes all <em>in-flight</em> requests already inside its pipes; (4) only then does the process exit. Zero dropped requests for users! (You will study Kubernetes PodDisruptionBudgets and graceful termination in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">Kubernetes 6.4</a> and probes in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Kubernetes 6.1</a>.)</li>
  <li><strong>Unplanned hard crashes (kernel OOM, VM hardware failure, network cut):</strong> No graceful drain happens because the process dies instantly. The Edge LB must combine <strong>active health checks</strong> (polling <code>/status/ready</code> every few seconds) with <strong>passive failover</strong> (when a TCP connection to <code>gw-1</code> fails immediately, eject <code>gw-1</code> and transparently retry safe idempotent <code>GET</code> requests on <code>gw-2</code>, while being careful not to blindly retry non-idempotent writes as covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Lesson 6.3</a>).</li>
</ul>

<p><strong>What if you run two Kong containers on the exact same single VPS?</strong> You protect yourself against a single container crash or rolling container restart — which is useful during deploys — <em>but the VPS itself is still a SPOF!</em> If that VPS fills its disk, runs out of RAM, or loses its hypervisor host, both gateway containers die together. True HA requires separating gateway nodes onto <strong>independent failure domains</strong> (different VMs, hosts, or Availability Zones). On a personal or student budget (like <code>cuongthai.com</code> on one 6 GB VPS), accepting a single-VPS SPOF is a conscious, reasonable cost trade-off (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Lesson 7.4</a>) — as long as you know it exists and compensate with fast restarts, off-VPS builds, and smoke tests.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — &quot;I scaled to 2 gateway nodes, so I have zero SPOFs now!&quot;</strong> Adding a second gateway node removes the <em>gateway process</em> SPOF, while often leaving three hidden SPOFs untouched: (1) a <strong>single Edge Load Balancer</strong> in front of the gateways with no HA failover; (2) a <strong>shared synchronous config database</strong> (such as a single PostgreSQL instance in classic DB-backed mode) or slow unguarded Redis behind all nodes; and (3) placing every node on the <strong>same physical host or same Availability Zone</strong>. Always trace the entire request path from DNS to database and ask: &quot;If this single box disappears right now, do all gateway nodes go dark together?&quot;</p></div>

<h3>2. Bad configuration pushed fleet-wide: why 10 gateway nodes will NOT save you</h3>
<p>Here is the hardest lesson in production operations: <strong>hardware redundancy only protects against independent failures (one server crashing); it gives ZERO protection against correlated failures (one bad configuration pushed to every server at once).</strong></p>
<p>Picture our office building again. Now you have <strong>three reception desks</strong> (<code>gw-1</code>, <code>gw-2</code>, <code>gw-3</code>) so one receptionist calling in sick causes zero disruption. Then someone prints a new floor directory with a typo — &quot;Bookings Department: Floor 99&quot; (a floor that does not exist) — and hands that exact misprinted booklet to <strong>all three receptionists at the exact same second</strong>. Instantly, 100% of visitors heading to Bookings hit a brick wall across all three desks! Having 3, 10, or 100 gateway nodes actually makes a bad config push <em>faster</em> to break the entire platform.</p>

<h4>Why syntax validation alone is never enough</h4>
<p>In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>, you saw that Kong DB-less validates incoming YAML on <code>POST /config</code> and rejects broken syntax with <code>400 Bad Request</code> while keeping the old config alive. That stops typos like missing colons or unknown plugin names — <strong>it does NOT stop semantically valid configs that break real traffic!</strong> Consider four common &quot;valid YAML, total outage&quot; bugs:</p>
<table>
  <thead>
    <tr><th>Bad Config Bug</th><th>Passes YAML / Schema Validation?</th><th>Fleet-Wide Impact When Pushed Blindly</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Wrong upstream host or port typo</strong> (e.g., <code>bookings-v2</code> instead of <code>bookings-svc</code>)</td><td>Yes — Kong treats any string as a valid hostname until runtime DNS/TCP lookup fails</td><td>100% of route traffic returns <code>502 Bad Gateway</code> / <code>503 Service Unavailable</code></td></tr>
    <tr><td><strong>Flipped <code>strip_path</code></strong> (<code>true</code> ↔ <code>false</code>) or overly greedy prefix <code>/</code> shadowing specific routes</td><td>Yes — completely valid route schema</td><td>100% of backend calls hit wrong paths and return <code>404 Not Found</code></td></tr>
    <tr><td><strong>Accidentally tight rate limit or tiny timeout</strong> (e.g., <code>minute: 1</code> instead of <code>minute: 1000</code>, or <code>read_timeout: 5</code> ms instead of <code>5000</code> ms)</td><td>Yes — positive integer is schema-valid</td><td>Legitimate users immediately hit <code>429 Too Many Requests</code> or <code>504 Gateway Timeout</code></td></tr>
    <tr><td><strong>Deleted auth plugin or overly broad regex route</strong></td><td>Yes — removing a plugin or adding a slow regex is schema-valid</td><td>Either instant security breach (unauthenticated access) or 100% CPU freeze across every gateway node</td></tr>
  </tbody>
</table>

<h4>The defense: 4-Stage Progressive Ring Rollout (never push blind to 100% of nodes)</h4>
<p>Because the gateway sits in front of <em>every</em> service, you must deploy gateway configuration with the same care as deploying a production database migration or a canary service (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Lesson 6.2</a>). Never update all gateway nodes in one parallel blast. Use a <strong>4-stage progressive pipeline</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Offline + Policy Gate</span><span class="lz-d">CI validates YAML syntax, Kong schema (<code>deck file validate</code> + live staging <code>deck gateway validate</code>), and custom policy rules (no missing auth, no absurd timeouts, no exposed <code>/internal</code> paths).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Ring 0 — Isolated Canary Node</span><span class="lz-d">Drain ONE gateway node (<code>gw-1</code>) out of the Edge LB (or route only internal smoke/canary traffic to it) and apply the new config to <code>gw-1</code> ONLY. <code>gw-2</code> and <code>gw-3</code> stay untouched on <code>v1-good</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Automated Smoke Test</span><span class="lz-d">Run end-to-end checks directly against <code>gw-1</code> for every critical route (expected <code>200</code> on valid key, <code>401</code> on missing key, no unexpected <code>404/502</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Promote by Wave or Auto-Rollback</span><span class="lz-d">If smoke tests fail, <strong>HALT immediately</strong>, restore <code>v1-good</code> on <code>gw-1</code>, and zero real users are affected! If green, rejoin <code>gw-1</code>, watch 5xx/p95 metrics for 2–5 minutes, then roll to <code>gw-2</code> and <code>gw-3</code> one wave at a time.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — sharing one live Kong PostgreSQL database across all nodes without a staging / canary gate, OR pushing DB-less <code>POST /config</code> to all nodes in a blind <code>for</code> loop with no health check between nodes.</strong> In classic DB-backed mode, a single <code>deck gateway sync</code> updates PostgreSQL and propagates to every Kong node almost simultaneously — turning a typo into an instant 100% outage. Even in DB-less mode, a bash loop that runs <code>curl -X POST .../config</code> against <code>gw-1</code>, <code>gw-2</code>, and <code>gw-3</code> back-to-back without stopping to smoke-test <code>gw-1</code> achieves the exact same disaster. Always isolate, apply to Ring 0, verify real responses, and only then advance.</p></div>

<h3>3. Decoupling Data Plane from Control Plane — and avoiding the Circular Dependency Deadlock</h3>
<p>Before we examine real-world outages, notice two architectural properties that separate resilient gateway fleets from fragile ones:</p>
<ol>
  <li><strong>Data Plane independence (Last-Known-Good snapshot):</strong> The <strong>Data Plane</strong> (nodes handling live user API requests) must NEVER require a live query to the <strong>Control Plane</strong> (config database, Admin API, CI server) to proxy each request. In <strong>Kong 3.9 OSS DB-less mode</strong>, every Kong node holds the complete routing table in local RAM; even if GitHub Actions, your CI runner, and your config repository all go offline for 6 hours, Kong keeps serving 100% of live traffic without blinking. (In Kong&#39;s <strong>Hybrid mode</strong>, Data Plane nodes also cache the last-known-good config locally so a Control Plane + PostgreSQL outage stops only <em>new config edits</em>, never live user traffic.)</li>
  <li><strong>Out-of-Band (OOB) recovery channel (no circular dependency):</strong> Never put your gateway Admin API, CI deploy hook, or rollback dashboard <em>behind the same public API Gateway</em> you are trying to manage! If a bad global route or broken auth rule breaks the public proxy, your rollback script will hit that broken proxy, receive <code>503</code> or <code>404</code>, and lock you out of fixing the very system that is down. Keep Kong&#39;s Admin API (<code>8001</code>) bound strictly to <code>127.0.0.1</code> or an isolated private management network (hardening covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>).</li>
</ol>

<h3>4. Real-world incidents: Meta (2021) and real operations on <code>cuongthai.com</code></h3>
<p>Every rule in this lesson was paid for by real production outages. Let us dissect two verified sets of incidents — one global-scale backbone/control-plane outage and real operational failures recorded on <code>cuongthai.com</code> itself — strictly sticking to documented facts.</p>

<h4>Case Study 1 — Meta / Facebook global outage (October 4, 2021)</h4>
<p>According to Meta&#39;s official engineering postmortem (<em>&quot;More details about the October 4 outage&quot;</em>, published October 5, 2021 on <code>engineering.fb.com</code>), here is the exact chain of events that took Facebook, Instagram, and WhatsApp off the Internet for hours:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">A single bad config command during routine maintenance</div><div class="lz-nsub">Engineers ran a command meant to assess global backbone capacity; it unintentionally took down <strong>all</strong> connections across Meta&#39;s backbone network, disconnecting data centers globally.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The safety auditing tool had a bug</div><div class="lz-nsub">Meta had an automated audit tool specifically designed to catch mistakes like this and block dangerous commands — but a bug in that tool failed to stop the command from executing.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Automated self-protection cascaded into global disappearance</div><div class="lz-nsub">Meta&#39;s DNS servers were designed to withdraw their <strong>BGP (Border Gateway Protocol)</strong> route advertisements if they could no longer talk to the data centers (to avoid advertising broken routes). When backbone links dropped, DNS withdrew BGP globally — erasing Meta&#39;s services from Internet routing even while application servers inside data centers were still powered on.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Circular dependency slowed recovery</div><div class="lz-nsub">Internal tools and systems engineers used to access and repair the infrastructure depended on the same disrupted network and DNS — forcing teams to recover access through out-of-band / physical paths before restoring traffic gradually to avoid power and load surges.</div></div></div>
</div>

<p><strong>Direct lessons for your API Gateway architecture:</strong> Even though Meta&#39;s outage happened at the backbone/BGP/DNS layer rather than inside Kong, <strong>every single failure mechanism maps 1-to-1 to an API Gateway fleet</strong>: (a) never trust a single global command with 100% blast radius — roll out progressively by ring/region; (b) never rely on <em>only</em> a static config validator (like Meta&#39;s buggy audit tool) — pair static checks with a live Ring 0 smoke test; and (c) never route your gateway Admin API, rollback automation, or monitoring alerts through the same gateway data plane you might break! (You will study the Meta 2021 outage and postmortem discipline in full in <a href="/courses/incident-response/learn?lessonSlug=ir-12-4-facebook-2021">Incident Response 12.4</a> and failover/split-brain in <a href="/courses/distributed-systems/learn?lessonSlug=dist-3-2-failover">Distributed Systems 3.2</a>.)</p>

<h4>Case Study 2 — Real operational incidents on <code>cuongthai.com</code></h4>
<div class="note-ct"><p><strong>Verified incidents from <code>cuongthai.com</code>&#39;s operations log (Cloudflare → nginx → Docker Compose on a single 6 GB RAM VPS):</strong></p>
<ul>
  <li><strong>18/08/2026 — Green build, 7-minute <code>502 Bad Gateway</code> outage:</strong> The backend Docker image was built with the wrong Dockerfile (Alpine/musl base paired with a glibc Prisma engine). Build passed, registry push passed, and container swap passed — then the backend crash-looped continuously, causing the front gate (nginx) to return <strong>502 for approximately seven minutes</strong>. <em>Gateway lesson:</em> &quot;config/build validated&quot; does NOT equal &quot;serving real HTTP 200&quot; — add a pre-cutover readiness &amp; smoke check before shifting live traffic.</li>
  <li><strong>02/07/2026 — Incomplete build missing <code>/api/v1/gifs</code> (404):</strong> Production ran an older/incomplete build where <code>/api/v1/gifs</code> was not mounted, returning <code>404</code>. That incident directly led to adding a <strong>post-deploy smoke test</strong> checking core GET routes and failing any deploy that returns unexpected 404s.</li>
  <li><strong>03/07/2026 &amp; 06/07/2026 — Concurrent deploy race conditions:</strong> Two push-triggered deploys raced each other, causing HTTP 500s (DB schema lagging behind the new image) and backend <code>Exited (137)</code> + orphan containers. Fixed by disabling auto-deploy-on-push and enforcing a single sequential script. <em>Gateway lesson:</em> never allow two CI jobs to push conflicting gateway configs simultaneously — enforce a concurrency lock / single deployment queue.</li>
  <li><strong>Edge timeout &amp; single-VPS awareness:</strong> Cloudflare cuts requests exceeding <strong>~100–125 seconds</strong> (error <code>524</code>), and building Docker images directly on the 6 GB VPS previously triggered OS out-of-memory kills (<code>exit 137</code>) and disk exhaustion (build cache growing to 7.6 GB on the same disk as PostgreSQL). Offloading builds to a home machine keeps the single-VPS front door stable while keeping costs low.</li>
</ul></div>

<h4>Attacker perspective: how adversaries turn your gateway into an outage weapon</h4>
<p>Even if your team never makes a config typo, an attacker can deliberately target the gateway SPOF to achieve a high-leverage Denial of Service (DoS):</p>
<ul>
  <li><strong>Correlated payload crash across ALL nodes (Poison Pill):</strong> If a route uses a poorly written regular expression (ReDoS — Regular Expression Denial of Service) or unbounded request body/header parsing, a single attacker sending just a handful of malicious requests can pin 100% CPU across <code>gw-1</code>, <code>gw-2</code>, and <code>gw-3</code> simultaneously — defeating multi-node scaling cheaply!</li>
  <li><strong>Starving a shared gateway dependency:</strong> If every gateway node calls a single unguarded Redis or external auth introspection service with a multi-second timeout, an attacker flooding unique random API keys or cache-busting query strings can saturate that shared dependency and freeze every gateway node together (recall the Redis brownout from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>).</li>
  <li><strong>Defenses you own right now:</strong> Enforce strict request size limits (<code>request-size-limiting</code>), short upstream/Redis timeouts, simple prefix routes instead of complex backtracking regexes, strict rate limiting at the edge/WAF, and isolated out-of-band Admin API access. (We will attack and defend gateway bypasses, exposed Admin APIs, and SSRF directly in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a> and harden production Kong in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>.)</li>
</ul>

<h3>5. Hands-on step-by-step: 3 runnable Node.js demos + equivalent multi-node Kong 3.9 OSS config</h3>
<p>As throughout this course, we keep two layers strictly separate: (1) <strong>three live Node.js 22+ scripts</strong> executed on <code>127.0.0.1</code> (course port range <code>21410–21429</code>, zero external dependencies) whose outputs below were captured verbatim from a single run on the authoring machine (macOS arm64, <strong>Node v26.8.1</strong> — exact timings may vary on your machine); and (2) the corresponding <strong>Kong 3.9 OSS DB-less multi-node Docker Compose + progressive reload script</strong> to run on your own machine (explicitly NOT executed on the authoring machine because Docker and Kong are not installed here — no fabricated <code>.out</code> block).</p>

<h4>Demo 1 — Single gateway node (SPOF) vs. 2-node gateway fleet + graceful drain + hard-crash failover</h4>
<p>In <code>chay/api-gateway-8-1-diem-chet/01-mot-node-vs-cum-nhieu-node.mjs</code>, two healthy LabFlow services (<code>rooms-node :21411</code> and <code>bookings-spring :21412</code>) sit behind either a single gateway (<code>gw-1 :21413</code>) or a 2-node fleet (<code>gw-1 :21413</code>, <code>gw-2 :21414</code>) fronted by an Edge Load Balancer (<code>:21410</code>) that checks <code>/status/ready</code> and performs passive failover on dead nodes:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-8-1-diem-chet/01-mot-node-vs-cum-nhieu-node.mjs</span>
<span class="tok-comment">// Each gateway node exposes /status/ready: returns 503 while draining in-flight requests</span>
if (req.url === &#39;/status/ready&#39;) {
  res.writeHead(ready ? 200 : 503, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({ node: nodeId, ready, inFlight }));
  return;
}

<span class="tok-comment">// Edge LB passively ejects a crashed gateway node and fails over safe GET to the survivor</span>
for (let attempt = 0; attempt &lt; maxAttempts; attempt++) {
  const target = pickHealthy(tried);
  if (!target) break;
  tried.add(target.nodeId);
  try {
    const result = await forwardToNode(target, req);
    res.writeHead(result.status, {
      &#39;content-type&#39;: &#39;application/json&#39;,
      &#39;x-edge-lb-target&#39;: target.nodeId,
      &#39;x-edge-lb-failover&#39;: String(attempt &gt; 0),
      &#39;x-gateway-draining&#39;: String(result.headers[&#39;x-gateway-draining&#39;] ?? &#39;false&#39;),
    });
    res.end(result.body);
    return;
  } catch (err) {
    lastErr = err;
    health.set(target.nodeId, false);
  }
}</code></pre>

<p>Run Demo 1 (authoring machine: macOS arm64, Node v26.8.1 — single run):</p>
<pre><code class="language-bash">node chay/api-gateway-8-1-diem-chet/01-mot-node-vs-cum-nhieu-node.mjs</code></pre>
<div class="out">=== PHASE A: SINGLE GATEWAY NODE (gw-1 only — classic SPOF) ===
req#1 /api/rooms    -&gt; status=200 node=gw-1 err=-
req#2 /api/bookings -&gt; status=200 node=gw-1 err=-
--&gt; [EVENT] gw-1 crashes (OOM / restart), while rooms &amp; bookings stay 100% healthy
req#3 /api/rooms    -&gt; status=ERR node=- err=ECONNREFUSED
req#4 /api/bookings -&gt; status=ERR node=- err=ECONNREFUSED
req#5 /api/rooms    -&gt; status=ERR node=- err=ECONNREFUSED
req#6 /api/bookings -&gt; status=ERR node=- err=ECONNREFUSED
SUMMARY Phase A: ok=2/6 fail=4/6 (availability=33%) | direct backend check=200 OK

=== PHASE B1: 2 GATEWAY NODES + EDGE LB — GRACEFUL DRAIN (rolling deploy) ===
--&gt; [EVENT] gw-1 /status/ready=503 (draining, inFlight=1); LB health: gw-1=false, gw-2=true
in-flight slow req -&gt; status=200 node=gw-1 draining_when_finished=true
new req#1 during drain -&gt; status=200 routed_to=gw-2
new req#2 during drain -&gt; status=200 routed_to=gw-2
new req#3 during drain -&gt; status=200 routed_to=gw-2
new req#4 during drain -&gt; status=200 routed_to=gw-2
SUMMARY Phase B1 (graceful drain): ok=5/5 fail=0/5 (0 dropped requests!)

=== PHASE B2: 2 GATEWAY NODES + EDGE LB — SUDDEN HARD CRASH OF gw-1 ===
normal traffic: req#1-&gt;gw-2(200), req#2-&gt;gw-1(200)
--&gt; [EVENT] gw-1 killed abruptly (SIGKILL / VM crash) BEFORE next active probe
post-crash req#1 /api/rooms    -&gt; status=200 served_by=gw-2 lb_failover=false
post-crash req#2 /api/bookings -&gt; status=200 served_by=gw-2 lb_failover=true
post-crash req#3 /api/rooms    -&gt; status=200 served_by=gw-2 lb_failover=false
post-crash req#4 /api/bookings -&gt; status=200 served_by=gw-2 lb_failover=false
SUMMARY Phase B2 (hard crash): ok=4/4 fail=0/4 | LB health: gw-1=false, gw-2=true</div>

<p>Read those three summaries side by side. In Phase A, <code>direct backend check=200 OK</code> proves both microservices were completely healthy, yet killing the single gateway node dropped availability to <code>2/6</code>. In Phase B1, draining <code>gw-1</code> via <code>/status/ready=503</code> let its in-flight request finish cleanly (<code>200</code>) while shifting every new request to <code>gw-2</code> (<code>5/5 ok, 0 dropped</code>). In Phase B2, even a sudden hard crash of <code>gw-1</code> before the next active probe was masked by passive failover on <code>req#2 (lb_failover=true)</code> -&gt; <code>4/4 ok</code>.</p>

<h4>Demo 2 — Blind fleet-wide bad config push (100% outage on 3 nodes) vs. Ring 0 Canary + Smoke Test + Auto-Rollback</h4>
<p><code>chay/api-gateway-8-1-diem-chet/02-cau-hinh-sai-day-toan-he-va-trien-khai-vong.mjs</code> runs <strong>3 gateway nodes</strong> (<code>gw-1 :21416</code>, <code>gw-2 :21417</code>, <code>gw-3 :21418</code>) behind an Edge LB (<code>:21415</code>). Watch what happens when <code>v2-bad-upstream</code> (valid schema! passes offline syntax validation! but points <code>/api/bookings</code> to a dead typo port) is pushed blindly to all 3 nodes vs. deployed through a 4-stage Ring 0 pipeline:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-8-1-diem-chet/02-cau-hinh-sai-day-toan-he-va-trien-khai-vong.mjs</span>
<span class="tok-comment">// Stage 2–4: Isolate Ring 0 (gw-1), push candidate config, run smoke tests, auto-rollback on fail</span>
lb.isolate(&#39;gw-1&#39;);
await pushConfigToNode(gw1, CONFIG_V2_SEMANTIC_BUG);

const smoke = await runSmokeTests(&#96;http://127.0.0.1:&#36;{PORT_GW1}&#96;);
if (!smoke.allPassed) {
  await pushConfigToNode(gw1, CONFIG_V1_GOOD);
  const verifyRollback = await runSmokeTests(&#96;http://127.0.0.1:&#36;{PORT_GW1}&#96;);
  if (verifyRollback.allPassed) lb.rejoin(&#39;gw-1&#39;);
}</code></pre>

<p>Run Demo 2 (authoring machine: macOS arm64, Node v26.8.1 — single run):</p>
<pre><code class="language-bash">node chay/api-gateway-8-1-diem-chet/02-cau-hinh-sai-day-toan-he-va-trien-khai-vong.mjs</code></pre>
<div class="out">=== BASELINE: 3 healthy gateway nodes on v1-good ===
bookings ok=6/6 fail=0/6 | #1:gw-1(v1-good)=200 #2:gw-2(v1-good)=200 #3:gw-3(v1-good)=200 #4:gw-1(v1-good)=200 #5:gw-2(v1-good)=200 #6:gw-3(v1-good)=200

=== PHASE A: BLIND FLEET-WIDE PUSH (v2-bad-upstream pushed to ALL 3 nodes at once) ===
offline schema check on v2-bad-upstream: PASSED (syntax is valid!)
fleet versions now: gw-1=v2-bad-upstream, gw-2=v2-bad-upstream, gw-3=v2-bad-upstream
PROD IMPACT (Blind Push): ok=0/6 fail=6/6 (100% outage across ALL 3 nodes!)
trace: #1:gw-1(v2-bad-upstream)=502 #2:gw-2(v2-bad-upstream)=502 #3:gw-3(v2-bad-upstream)=502 #4:gw-1(v2-bad-upstream)=502 #5:gw-2(v2-bad-upstream)=502 #6:gw-3(v2-bad-upstream)=502

=== PHASE B: GUARDED PIPELINE (Policy Gate -&gt; Ring 0 Canary Node -&gt; Smoke Test -&gt; Auto-Rollback) ===
[Stage 1 Policy Gate] v3-bad-timeout -&gt; REJECTED (unsafe timeoutMs=300000 on /api/rooms) | 0/3 nodes touched
[Stage 2 Ring 0] Pulling gw-1 out of LB -&gt; pushing v2-bad-upstream to gw-1 ONLY (gw-2, gw-3 stay v1-good)
[Live Prod during Ring 0 test] ok=6/6 fail=0/6 | #1:gw-2(v1-good)=200 #2:gw-3(v1-good)=200 #3:gw-2(v1-good)=200 #4:gw-3(v1-good)=200 #5:gw-2(v1-good)=200 #6:gw-3(v1-good)=200
[Stage 3 Smoke Test on gw-1] /api/rooms=200, /api/bookings=502 -&gt; FAIL
[Stage 4 Auto-Rollback] HALT promotion! Rolling gw-1 back to v1-good and rejoining LB...
fleet versions after guard: gw-1=v1-good, gw-2=v1-good, gw-3=v1-good
PROD IMPACT (Ring Rollout): ok=6/6 fail=0/6 (0 customer errors!)</div>

<p>Notice the sharp contrast: <code>v2-bad-upstream</code> passed offline schema validation completely! Under a blind push, all 3 nodes flipped to <code>v2-bad-upstream</code> and broke <code>6/6</code> production requests with <code>502</code>. Under the guarded Ring 0 rollout, live production ran <code>6/6 (200 OK)</code> on <code>gw-2</code> and <code>gw-3</code> while the smoke test caught <code>/api/bookings=502</code> on isolated <code>gw-1</code>, halted promotion, and rolled back cleanly — <strong>0 customer errors!</strong></p>

<h4>Demo 3 — Hidden Shared Control-Plane SPOF vs. LKG Snapshot + Circular Rollback Deadlock vs. Out-of-Band Admin</h4>
<p><code>chay/api-gateway-8-1-diem-chet/03-spof-an-va-vong-lap-phu-thuoc.mjs</code> proves both lessons from Meta 2021 and Kong DB-less / Hybrid architecture on ports <code>21421–21426</code>: Part A kills the shared Control DB behind 2 healthy gateway nodes (comparing coupled live-DB queries vs. decoupled Last-Known-Good in-memory snapshot); Part B breaks public routing and attempts rollback through the public gateway (deadlock <code>503</code>) vs. via the Out-of-Band Admin API on <code>127.0.0.1:21425</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-8-1-diem-chet/03-spof-an-va-vong-lap-phu-thuoc.mjs</span>
<span class="tok-comment">// Part A: Decoupled Data Plane falls back to Last-Known-Good (LKG) snapshot when Control DB dies</span>
try {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_CONTROL_DB}/policy&#96;, { signal: AbortSignal.timeout(200) });
  if (r.status === 200) { cfg = await r.json(); lkgSnapshot = cfg; }
  else throw new Error(&#96;HTTP_&#36;{r.status}&#96;);
} catch {
  if (useLkgSnapshot &amp;&amp; lkgSnapshot) {
    cfg = lkgSnapshot;
    source = &#39;lkg-snapshot-degraded&#39;;
  } else {
    res.writeHead(503, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-gw-node&#39;: nodeId, &#39;x-policy-source&#39;: &#39;db-failed&#39; });
    res.end(JSON.stringify({ error: &#39;control_plane_dependency_failed&#39;, node: nodeId }));
    return;
  }
}</code></pre>

<p>Run Demo 3 (authoring machine: macOS arm64, Node v26.8.1 — single run):</p>
<pre><code class="language-bash">node chay/api-gateway-8-1-diem-chet/03-spof-an-va-vong-lap-phu-thuoc.mjs</code></pre>
<div class="out">=== PART A: HIDDEN SHARED SPOF BEHIND 2 HEALTHY GATEWAY NODES ===
[Baseline (DB UP)] ok=4/4 | #1:gw-1=200(live-db) #2:gw-2=200(live-db) #3:gw-1=200(live-db) #4:gw-2=200(live-db)
--&gt; [EVENT] Shared Config/Control DB goes DOWN (503)
[Coupled Mode (no LKG cache)  ] ok=0/4 | #1:gw-1=503(db-failed) #2:gw-2=503(db-failed) #3:gw-1=503(db-failed) #4:gw-2=503(db-failed)
[Decoupled Mode (LKG snapshot)] ok=4/4 | #1:gw-1=200(lkg-snapshot-degraded) #2:gw-2=200(lkg-snapshot-degraded) #3:gw-1=200(lkg-snapshot-degraded) #4:gw-2=200(lkg-snapshot-degraded)

=== PART B: CIRCULAR DEPENDENCY TRAP (rollback path behind broken gateway) ===
--&gt; [EVENT] Bad global route config corrupts public data plane on ALL nodes
[Public API during outage] ok=0/4 | #1:gw-1=503(-) #2:gw-2=503(-) #3:gw-1=503(-) #4:gw-2=503(-)
[Rollback via PUBLIC gateway (in-band)] -&gt; HTTP 503 FAILED (deadlock: rollback depends on broken gateway!)
[Rollback via OUT-OF-BAND Admin API  ] -&gt; HTTP 200 OK (channel=out-of-band-127.0.0.1)
[Public API after OOB fix] ok=4/4 | #1:gw-2=200(live-db) #2:gw-1=200(live-db) #3:gw-2=200(live-db) #4:gw-1=200(live-db)</div>

<h4>Corresponding multi-node Kong 3.9 OSS DB-less setup (Docker Compose + progressive reload)</h4>
<p><em>(This Docker Compose configuration and the <code>curl</code> commands below were NOT executed on the authoring machine because Docker and Kong are not installed here — no <code>.out</code> block is attached; equivalent mechanisms were verified live in Demos 1–3 above. Remember from our verified course facts: <code>kong:3.9</code> OSS is Apache-2.0, uses <code>_format_version: "3.0"</code>, and in DB-less mode the Admin API is read-only except for atomic <code>POST /config</code>. Keep Admin API ports bound strictly to <code>127.0.0.1</code> or a private management network, never exposed publicly.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.ha.yml — 2 stateless Kong 3.9 OSS DB-less nodes behind an Edge Load Balancer</span>
<span class="tok-comment"># Note: on 1 laptop/VPS this protects against container crash &amp; rolling reload;</span>
<span class="tok-comment"># in production, place kong-1 and kong-2 on separate VMs / Availability Zones.</span>
services:
  edge-lb:
    image: nginx:1.27-alpine
    ports:
      <span class="tok-comment"># Public front door on purpose; on your laptop write 127.0.0.1:8000:80</span>
      - &quot;8000:80&quot;
    volumes:
      - ./nginx-edge-lb.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - kong-1
      - kong-2

  kong-1:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /kong/kong.yml
      KONG_PROXY_LISTEN: 0.0.0.0:8000
      KONG_STATUS_LISTEN: 0.0.0.0:8100
      KONG_ADMIN_LISTEN: 0.0.0.0:8001
    ports:
      <span class="tok-comment"># Out-of-band Admin, Status, and direct Ring 0 smoke-test proxy ports bound to 127.0.0.1 ONLY!</span>
      - &quot;127.0.0.1:8001:8001&quot;
      - &quot;127.0.0.1:8101:8100&quot;
      - &quot;127.0.0.1:8011:8000&quot;
    volumes:
      - ./kong.yml:/kong/kong.yml:ro
    extra_hosts:
      - &quot;host.docker.internal:host-gateway&quot;
    healthcheck:
      test: [&quot;CMD&quot;, &quot;kong&quot;, &quot;health&quot;]
      interval: 5s
      timeout: 3s
      retries: 3

  kong-2:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /kong/kong.yml
      KONG_PROXY_LISTEN: 0.0.0.0:8000
      KONG_STATUS_LISTEN: 0.0.0.0:8100
      KONG_ADMIN_LISTEN: 0.0.0.0:8001
    ports:
      - &quot;127.0.0.1:8002:8001&quot;
      - &quot;127.0.0.1:8102:8100&quot;
      - &quot;127.0.0.1:8012:8000&quot;
    volumes:
      - ./kong.yml:/kong/kong.yml:ro
    extra_hosts:
      - &quot;host.docker.internal:host-gateway&quot;
    healthcheck:
      test: [&quot;CMD&quot;, &quot;kong&quot;, &quot;health&quot;]
      interval: 5s
      timeout: 3s
      retries: 3</code></pre>

<p>Place the two companion files mounted by <code>docker-compose.ha.yml</code> in the same directory — minimal <code>nginx-edge-lb.conf</code> (fronting both Kong nodes with passive failover) and minimal <code>kong.yml</code> (continuing the LabFlow declarative format from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a> and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>; keep a copy as <code>kong-prev.yml</code> for instant rollback and create your candidate edit as <code>kong-next.yml</code>):</p>

<pre><code class="language-text"><span class="tok-comment"># nginx-edge-lb.conf — minimal Edge Load Balancer splitting public traffic across kong-1 and kong-2</span>
upstream kong_fleet {
    server kong-1:8000 max_fails=2 fail_timeout=5s;
    server kong-2:8000 max_fails=2 fail_timeout=5s;
}

server {
    listen 80;

    location / {
        proxy_pass http://kong_fleet;
        proxy_set_header Host &#36;host;
        proxy_set_header X-Forwarded-For &#36;proxy_add_x_forwarded_for;
        <span class="tok-comment"># Passive failover on dead/5xx node (without non_idempotent, Nginx skips retrying unsafe POSTs)</span>
        proxy_next_upstream error timeout http_502 http_503 http_504;
    }
}</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — minimal Kong 3.9 OSS DB-less declarative config (matches the smoke test below)</span>
_format_version: &quot;3.0&quot;
_transform: true

services:
  - name: bookings-svc
    <span class="tok-comment"># Points to LabFlow Bookings running on host port 8080 (swap for your local test server)</span>
    url: http://host.docker.internal:8080
    connect_timeout: 3000
    read_timeout: 5000
    write_timeout: 5000
    routes:
      - name: bookings-route
        paths:
          - /api/bookings
        strip_path: true
    plugins:
      - name: key-auth
        config:
          key_names:
            - x-api-key

consumers:
  - username: smoke-tester
    keyauth_credentials:
      <span class="tok-comment"># Local-only placeholder key; in production inject credentials from env/vault</span>
      - key: key-demo-01</code></pre>

<p>On your own Docker machine, push a new <code>kong-next.yml</code> progressively — <strong>Ring 0 (<code>kong-1</code>) first, verify directly against <code>kong-1</code>&#39;s isolated loopback proxy port (<code>127.0.0.1:8011</code>) instead of <code>edge-lb</code> (<code>:8000</code>), and ONLY promote to <code>kong-2</code> if green</strong> (notice we store the sample key in a variable instead of hardcoding it into the header):</p>

<pre><code class="language-bash"><span class="tok-comment"># (Not executed on authoring machine — run on your local Docker setup)</span>
<span class="tok-comment"># Step 1: Validate offline first (positional file path; catches syntax/schema bugs before touching any node)</span>
deck file validate kong-next.yml

<span class="tok-comment"># Step 2: Push ONLY to Ring 0 (kong-1) via out-of-band loopback Admin API</span>
curl -sS -o /dev/null -w &quot;kong-1 reload: HTTP %{http_code}&#92;n&quot; &#92;
  -X POST http://127.0.0.1:8001/config -F config=@kong-next.yml

<span class="tok-comment"># Step 3: Check readiness (/status/ready) and smoke-test kong-1 DIRECTLY on 127.0.0.1:8011</span>
<span class="tok-comment"># (Calling :8000 via edge-lb would mix traffic with kong-2 still running the old config!)</span>
KEY_SMOKE=key-demo-01
curl -sS -i http://127.0.0.1:8101/status/ready
curl -sS -o /dev/null -w &quot;smoke kong-1 /api/bookings: HTTP %{http_code}&#92;n&quot; &#92;
  -H &quot;x-api-key: &#36;KEY_SMOKE&quot; http://127.0.0.1:8011/api/bookings

<span class="tok-comment"># Step 4: ONLY if smoke test returns 200, promote to kong-2 and verify kong-2 on 127.0.0.1:8012!</span>
<span class="tok-comment"># If smoke test returns 404/502/503, immediately revert kong-1 with kong-prev.yml instead.</span>
curl -sS -o /dev/null -w &quot;kong-2 reload: HTTP %{http_code}&#92;n&quot; &#92;
  -X POST http://127.0.0.1:8002/config -F config=@kong-next.yml
curl -sS -o /dev/null -w &quot;smoke kong-2 /api/bookings: HTTP %{http_code}&#92;n&quot; &#92;
  -H &quot;x-api-key: &#36;KEY_SMOKE&quot; http://127.0.0.1:8012/api/bookings</code></pre>

<p><strong>What you will observe on your machine:</strong> If <code>kong-next.yml</code> has invalid YAML syntax, <code>POST /config</code> on <code>kong-1</code> returns <code>400 Bad Request</code> and keeps the previous in-memory config untouched. If <code>kong-next.yml</code> is syntactically valid, <code>kong-1</code> returns <code>201 Created</code> and swaps its routing table atomically; <code>/status/ready</code> returns <code>200 OK</code>; and your isolated smoke check directly against <code>http://127.0.0.1:8011/api/bookings</code> immediately reveals whether <code>kong-1</code> actually reaches the backend (<code>200</code>) or fails semantically (<code>404</code>/<code>502</code>) before <code>kong-2</code> is ever touched (whereas curling <code>:8000</code> through <code>edge-lb</code> could accidentally hit <code>kong-2</code> on the old config and mask a broken Ring 0). For exact Kong status/graceful-shutdown tuning parameters, consult the official <a href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">Kong Gateway Configuration reference</a>.</p>

<h3>How companies run this in production</h3>
<ul>
  <li><strong>Multi-AZ active-active by default (minimum 2–3 nodes):</strong> Production gateways run across at least two Availability Zones behind a managed cloud load balancer (ALB/NLB/Cloud Load Balancing) with Kubernetes <code>PodDisruptionBudget</code> (e.g., <code>minAvailable: 1</code>) and <code>preStop</code> sleep + graceful drain so rolling upgrades drop zero packets.</li>
  <li><strong>Declarative GitOps + PR review + concurrency lock:</strong> Every gateway config lives in Git, requires peer review (and security/platform <code>CODEOWNERS</code> for global plugins), is pinned to an exact commit SHA, and runs through a serialized deploy lock so two merges can never race each other.</li>
  <li><strong>Ring-based config promotion with pre-written rollback criteria:</strong> Changes roll through <code>Staging → Canary Gateway (Ring 0 / 5%) → Wave 1 (25%) → Fleet (100%)</code>. Rollback triggers are written <em>before</em> deployment (e.g., route 5xx rate rises above 0.5% or p95 jumps sharply over a 2-minute window -&gt; automatic revert to last-known-good commit SHA).</li>
  <li><strong>Out-of-Band Admin API &amp; Break-Glass procedure:</strong> Kong&#39;s Admin API (<code>8001</code>) is NEVER exposed to the public Internet and NEVER routed through the public gateway itself. Teams keep an isolated management VPN/bastion or CI runner path plus a quarterly &quot;Game Day&quot; drill verifying they can roll back a broken gateway in under 2 minutes.</li>
  <li><strong>Route-level observability:</strong> Dashboards (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Lesson 5.2</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Lesson 5.4</a>) split 5xx and p95 latency <em>by gateway node AND by route</em> — so a bad Ring 0 node stands out immediately instead of hiding inside a fleet-wide average.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;An API Gateway sits in front of all microservices — isn&#39;t it a Single Point of Failure? How do you fix that?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Yes, a single gateway instance IS a SPOF. We remove it by running at least two stateless gateway nodes (e.g., Kong DB-less or Hybrid Data Plane) across independent hosts/Availability Zones behind an HA Edge Load Balancer that polls <code>/status/ready</code>, drains nodes gracefully during deploys, and passively fails over if a node crashes.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;What if I run 2 Kong containers on the same VPS — does that solve SPOF?&quot; (No — it protects against single-process crashes and rolling restarts, not VPS disk/RAM/host failure; true HA needs separate failure domains.)</li>
      <li><em>Common mistake:</em> Saying &quot;just restart it automatically with Docker <code>restart: always</code>&quot; (still causes seconds of 502/connection-refused downtime during every restart or crash-loop).</li>
    </ul>
  </li>
  <li><strong>[1–2 years] &quot;We run 5 Kong nodes across 3 Availability Zones, yet one typo in <code>kong.yml</code> took down 100% of our API for 10 minutes. Why did 5 nodes not help, and how do you prevent a repeat?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Multi-node redundancy only protects against independent node crashes, not correlated bad config pushes applied to all nodes at once — and YAML schema validation cannot catch semantic bugs like a typo in an upstream hostname or flipped <code>strip_path</code>. Prevention requires a 4-stage pipeline: offline + staging schema/policy checks, pushing first to an isolated Ring 0 / canary gateway node, running automated end-to-end smoke tests on critical routes, and auto-rolling back if smoke tests or 5xx metrics fail before touching the rest of the fleet.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Why not just test on staging and then push to all 5 prod nodes at once?&quot; (Staging often has different DNS names, different real consumer traffic, or slightly different environment variables — Ring 0 in production catches prod-specific mistakes with near-zero blast radius.)</li>
      <li><em>Common mistake:</em> Relying solely on <code>deck file validate</code> and assuming valid YAML means safe production traffic.</li>
    </ul>
  </li>
  <li><strong>[1–2 years] &quot;Explain the difference between Control Plane and Data Plane in an API Gateway. What should happen to user traffic if the Control Plane or config database goes down?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> The Data Plane proxies live user traffic; the Control Plane stores/distributes configuration changes (Admin API, PostgreSQL, CI/CD). They must be strictly decoupled: every Data Plane node holds a Last-Known-Good snapshot in RAM/local storage (Kong DB-less or Hybrid mode) so a Control Plane outage freezes <em>new config edits</em> while live user API traffic keeps flowing at 100%.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;What about shared Redis for rate limiting — isn&#39;t that also a shared dependency?&quot; (Yes! That is why we configure tight <code>redis_timeout</code> and choose per-route fail-open vs. fail-closed or local fallback, as in Lesson 3.2.)</li>
      <li><em>Common mistake:</em> Letting every API request query a central config/policy database live without local caching or circuit breaking.</li>
    </ul>
  </li>
  <li><strong>[3+ years / System Design] &quot;In Meta&#39;s October 2021 outage, a bad maintenance command broke even the internal tools needed to fix it. How do you design gateway management so you can ALWAYS roll back a broken gateway?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Eliminate circular dependencies: host Kong&#39;s Admin API on a dedicated Out-of-Band management network (never routed through the public gateway proxy), store versioned declarative configs in Git with immutable commit SHAs, keep a local/private rollback runner that talks directly to each node&#39;s internal Admin endpoint, and rehearse rollback drills regularly.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;What if the entire cloud region hosting your gateway fleet goes down?&quot; (Multi-region active-active or DNS failover with independent regional gateway fleets and regional config pipelines — never one global synchronous push across all regions simultaneously.)</li>
      <li><em>Common mistake:</em> Putting the Admin API or CI webhook behind a route on the very same public API Gateway &quot;for convenience&quot;.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Verify single-node vs. multi-node failover:</strong> Run <code>node chay/api-gateway-8-1-diem-chet/01-mot-node-vs-cum-nhieu-node.mjs</code> and observe how Phase A drops to <code>ok=2/6</code> while Phase B1 (graceful drain) achieves <code>ok=5/5</code> and Phase B2 (hard crash) achieves <code>ok=4/4</code>.</li>
    <li><strong>Inject a route-prefix typo (<code>404</code>) into Demo 2:</strong> Open <code>chay/api-gateway-8-1-diem-chet/02-cau-hinh-sai-day-toan-he-va-trien-khai-vong.mjs</code>, locate <code>CONFIG_V2_SEMANTIC_BUG</code>, and change the <code>/api/bookings</code> route so <code>targetPort</code> is valid (<code>PORT_BOOKINGS</code>) but set <code>prefix: &#39;/api/bookings-wrong&#39;</code> (simulating a path typo that returns <code>404</code> instead of <code>502</code>). Re-run the script and verify that <code>validateConfigOffline</code> still returns <code>PASSED</code>, Blind Push breaks <code>6/6</code> requests with <code>404</code>, and Stage 3 Smoke Test on Ring 0 (<code>gw-1</code>) catches <code>/api/bookings=404 -&gt; FAIL</code> and auto-rolls back with <code>0 customer errors</code>.</li>
    <li><strong>Test a third gateway node during Ring 0 isolation:</strong> In <code>chay/api-gateway-8-1-diem-chet/02-cau-hinh-sai-day-toan-he-va-trien-khai-vong.mjs</code>, inspect <code>lb.isolate(&#39;gw-1&#39;)</code> and verify in the output trace that during Ring 0 testing, live traffic flows exclusively to <code>gw-2(v1-good)</code> and <code>gw-3(v1-good)</code>.</li>
    <li><strong>Verify Out-of-Band recovery:</strong> Run <code>node chay/api-gateway-8-1-diem-chet/03-spof-an-va-vong-lap-phu-thuoc.mjs</code> and confirm both Part A (<code>Coupled Mode ok=0/4</code> vs. <code>Decoupled Mode ok=4/4</code>) and Part B (<code>in-band 503 FAILED</code> vs. <code>OUT-OF-BAND 200 OK</code>).</li>
  </ol>
  <p><strong>Done when:</strong> You have run all three scripts cleanly on your machine, reproduced the <code>404</code> semantic bug test in <code>02-cau-hinh-sai-day-toan-he-va-trien-khai-vong.mjs</code> showing Ring 0 smoke-test auto-rollback with <code>PROD IMPACT (Ring Rollout): ok=6/6 fail=0/6</code>, and can explain in two sentences why 5 gateway nodes still need Ring 0 rollout and an Out-of-Band Admin API.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Single Point of Failure (SPOF)</span><span class="v">A single component whose failure immediately brings down the entire system, even when every other service is healthy.</span></div>
  <div class="kv"><span class="k">High Availability (HA)</span><span class="v">Running redundant stateless nodes across independent failure domains behind a health-checking load balancer so single failures cause zero downtime.</span></div>
  <div class="kv"><span class="k">Graceful Draining</span><span class="v">Marking a node unready (<code>/status/ready -&gt; 503</code>) so the load balancer stops sending new requests while the node finishes in-flight requests before shutting down.</span></div>
  <div class="kv"><span class="k">Correlated Failure</span><span class="v">A failure mode (like a bad config push or shared DB crash) that strikes every redundant node simultaneously, defeating simple hardware replication.</span></div>
  <div class="kv"><span class="k">Progressive Ring Rollout</span><span class="v">Applying a gateway config to one isolated canary node (Ring 0) + smoke testing before promoting wave by wave across the fleet.</span></div>
  <div class="kv"><span class="k">Data Plane vs. Control Plane</span><span class="v">Data Plane proxies live user traffic from a local Last-Known-Good snapshot; Control Plane manages config edits without sitting on the live request path.</span></div>
  <div class="kv"><span class="k">Out-of-Band (OOB) Admin Channel</span><span class="v">A separate private network/endpoint for administering and rolling back the gateway so a broken public proxy never locks out recovery.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A single API Gateway node is a classic <strong>Single Point of Failure</strong>; eliminate process/host SPOF with at least two stateless nodes across separate failure domains behind an Edge Load Balancer using <code>/status/ready</code> and graceful draining.</li>
  <li><strong>Multi-node redundancy does NOT protect against bad config pushes</strong>: YAML schema validation catches syntax mistakes, not semantic bugs like wrong upstream hosts or flipped <code>strip_path</code>.</li>
  <li>Protect the fleet with a <strong>4-stage progressive pipeline</strong> (Offline/Policy Gate → isolated Ring 0 canary node → automated smoke test → wave promotion or instant auto-rollback).</li>
  <li>Decouple the <strong>Data Plane from the Control Plane</strong> (Kong DB-less / Hybrid LKG snapshots) so a config-store or CI outage never drops live traffic.</li>
  <li>Keep your Admin API and rollback channel strictly <strong>Out-of-Band</strong> — never route recovery tools through the same public gateway you might break (the core Meta 2021 circular-dependency lesson).</li>
  <li>Next up: now that your gateway survives crashes and bad configs, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a> shows how attackers bypass the gateway, abuse exposed Admin APIs, and exploit SSRF through misconfigured routes.</li>
</ul>

<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage (2021)</span><span class="lc-sub">Official postmortem explaining the backbone command, the audit-tool bug, BGP withdrawal, and out-of-band recovery lessons.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Docs — DB-less and Declarative Configuration</span><span class="lc-sub">Official guide to running stateless Kong Data Plane nodes with atomic in-memory config reloads and no runtime database dependency.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Docs — Configuration Reference</span><span class="lc-sub">Official reference for KONG_STATUS_LISTEN, KONG_ADMIN_LISTEN, health endpoints, and production listener isolation.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Kong decK Docs — Validate, Diff, and Sync Declarative Config</span><span class="lc-sub">Official CLI documentation for gating gateway configuration changes in CI before rolling them out across a fleet.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1 · Sự cố thật và bảo mật</span>
<h2>Gateway là cửa vào duy nhất — và cũng là cách nhanh nhất đánh sập toàn bộ hệ thống</h2>
<p class="lead">Đặt mọi microservice sau một API Gateway cho bạn chia đường tập trung, kiểm vé một chỗ, giới hạn lượt gọi và quan sát toàn cảnh — đồng thời tạo ra một rủi ro hiển nhiên: <strong>cánh cửa chính mà kẹt thì mọi service khoẻ mạnh bên trong đều trở nên vô hình cùng lúc.</strong> Trong bài này, bạn sẽ tự chạy thật để thấy một node gateway duy nhất biến cú khởi động lại nhỏ thành 100% sập web thế nào, vì sao chạy 3 node gateway vẫn chết sạch khi đẩy cấu hình sai lên toàn hệ, cách những phụ thuộc chung ẩn giấu và đường quay lui vòng tròn phóng đại sự cố (từ vụ Meta ngày 04/10/2021 tới các sự cố thật trên <code>cuongthai.com</code>), và cách thiết kế cụm gateway nhiều node triển khai theo vòng để sống sót trước cả sập máy lẫn lỗi con người.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">System Design 2.3 (App server không trạng thái sau load balancer)</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 (Checklist triển khai: readiness, tắt êm, smoke test)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1 (Cú lùi CHẠY ĐƯỢC)</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Gỡ lỗi có phương pháp 6.1 (Tầng nào sai: DNS, TLS, proxy, ứng dụng)</a>: bạn đã biết nguyên lý mở rộng app không trạng thái, endpoint kiểm tra sẵn sàng và tư duy quay lui cơ bản. Bài này KHÔNG nhắc lại kiến thức chung đó — mà đi thẳng vào <strong>triệt tiêu điểm chết duy nhất ở tầng API Gateway</strong>: chạy nhiều node chủ động với tắt êm có rút tải, triển khai cấu hình theo vòng để chặn lỗi cấu hình lan toàn hệ, tách mặt phẳng dữ liệu khỏi mặt phẳng điều khiển, và tránh vòng lặp chết khi quay lui.</p></div>

<h3>1. Vì sao cổng vào là điểm chết duy nhất — và chạy nhiều node giải quyết phần nào của bài toán</h3>
<p>Quay lại liên tưởng quen thuộc về toà nhà văn phòng nhiều công ty. Phòng quản lý lab (Node.js) ở tầng 3 và phòng đặt lịch (Spring Boot) ở tầng 5 đều đang làm việc hết công suất, chẳng ai gặp lỗi gì. Nhưng ở sảnh trệt bạn chỉ thuê <strong>đúng một nhân viên lễ tân</strong>. Chỉ cần người lễ tân duy nhất đó nghỉ ốm (tiến trình bị hệ điều hành giết vì hết RAM — OOM kill), đi ra ngoài 30 giây (khởi động lại container), hay vấp dây điện (VPS reboot), cánh cửa sảnh khoá chặt. Khách đứng ngoài nhận lỗi hàng loạt dù mọi công ty bên trên vẫn sáng đèn 100%.</p>
<p>Trong kiến trúc hệ thống, người lễ tân duy nhất đó gọi là <strong>Single Point of Failure — SPOF (điểm chết duy nhất)</strong>: bất kỳ thành phần đơn lẻ nào mà chỉ cần nó hỏng là cả hệ thống sập theo. Khi bạn đặt API Gateway ở cửa từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-8-bat-dau-tai-day">Bài 0.8</a>, bạn cố tình gom mọi lưu lượng ngoài đi qua một tầng. Sự tập trung đó chỉ an toàn khi chính tầng gateway chạy ở chế độ <strong>High Availability — HA (tính sẵn sàng cao)</strong>: <strong>tối thiểu hai node gateway không trạng thái (stateless)</strong> đặt trên các máy hoặc vùng độc lập, đứng sau một <strong>Edge Load Balancer (bộ cân bằng tải ở biên)</strong>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 — Biên / DNS / LB</span><span class="lz-v">Cloudflare hoặc Cloud L4/L7 Load Balancer (chạy dự phòng cặp đôi hoặc dịch vụ cloud quản lý). Chia tải đều cho các node gateway và ngừng gửi request mới ngay khi một node báo <code>/status/ready</code> không sẵn sàng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — Cụm Gateway nhiều node</span><span class="lz-v"><code>gw-1</code>, <code>gw-2</code>, <code>gw-3</code> nằm ở các VM hoặc <strong>Availability Zone — AZ (vùng sẵn sàng độc lập)</strong> khác nhau. Mỗi node giữ trọn bảng chia đường trong RAM (Kong DB-less hoặc Hybrid Data Plane) nên mất một node không làm sập web.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 — Kho trạng thái dùng chung</span><span class="lz-v">Redis (để đếm giới hạn lượt gọi nhiều node ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>) cấu hình timeout ngắn và chọn rõ fail-open hay fail-closed theo từng route — không để thành nút thắt không kiểm soát.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 — Các service phía sau</span><span class="lz-v">LabFlow Rooms (Node.js), Bookings (Spring Boot), Notifications — mỗi service mở rộng riêng sau bộ kiểm tra sức khoẻ upstream (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-2-upstream-lb">Bài 1.2</a>).</span></div>
</div>

<h4>Hai kịch bản mất node mà cụm gateway nhiều node BẮT BUỘC phải vượt qua êm ru</h4>
<ul>
  <li><strong>Khởi động lại có kế hoạch (nâng cấp bản Kong, tráo ảnh Docker, vá hệ điều hành):</strong> Tuyệt đối không tắt ngang container gateway khi bộ cân bằng tải ở biên vẫn đang đổ request vào nó. Hãy dùng <strong>Graceful Draining (rút tải êm trước khi tắt)</strong>: (1) node đổi cổng kiểm tra sẵn sàng (<code>/status/ready</code> trên Kong 3.x) từ <code>200</code> sang <code>503</code>; (2) bộ cân bằng tải ở biên ngừng đẩy request <em>mới</em> vào node đó; (3) node tiếp tục xử lý nốt các request <em>đang chạy dở (in-flight)</em>; (4) chỉ khi hết sạch request dở mới thoát tiến trình. Kết quả: không rơi một request nào của người dùng! (Bạn sẽ học kỹ về ngân sách gián đoạn <code>PodDisruptionBudget</code> và tắt êm trên Kubernetes ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">Kubernetes 6.4</a> và các probe ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Kubernetes 6.1</a>.)</li>
  <li><strong>Sập đột ngột ngoài dự kiến (OOM kill, chết máy chủ vật lý, đứt mạng):</strong> Lúc này không có thời gian rút tải êm vì tiến trình biến mất tức thì. Bộ cân bằng tải ở biên phải kết hợp <strong>active health check (kiểm tra chủ động)</strong> gọi <code>/status/ready</code> mỗi vài giây với <strong>passive failover (chuyển hướng bị động khi gặp lỗi)</strong>: ngay khi nối TCP tới <code>gw-1</code> bị từ chối hoặc đứt, loại <code>gw-1</code> ra khỏi vòng quay và tự động chuyển ngay các request <code>GET</code> an toàn sang <code>gw-2</code> (nhưng cẩn thận không tự retry mù quáng lệnh ghi <code>POST</code> không luỹ đẳng như đã phân tích ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-3-circuit-breaker">Bài 6.3</a>).</li>
</ul>

<p><strong>Nếu chạy 2 container Kong trên CÙNG một VPS thì sao?</strong> Cách này giúp bạn chống chết tiến trình đơn lẻ và tráo ảnh không đứt quãng khi deploy — rất có ích ở môi trường nhỏ — <em>nhưng bản thân chiếc VPS vẫn là điểm chết duy nhất!</em> Nếu đĩa VPS đầy, hết RAM, hoặc máy chủ vật lý của nhà cung cấp khởi động lại, cả hai container gateway chết cùng một giây. Để đạt HA thật, các node gateway phải nằm trên các <strong>failure domain (miền lỗi độc lập)</strong> khác nhau (VM khác nhau, máy vật lý hoặc AZ khác nhau). Với dự án cá nhân hay sinh viên (như <code>cuongthai.com</code> đang chạy trên 1 VPS 6 GB RAM), chấp nhận 1 VPS là đánh đổi chi phí có chủ đích (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-4-bang-chon">Bài 7.4</a>) — miễn là bạn biết rõ điểm yếu đó và bù đắp bằng build ngoài VPS, smoke test và khởi động lại nhanh.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — Tưởng rằng "chạy 2 node gateway là hết sạch điểm chết duy nhất"!</strong> Thêm node gateway thứ hai chỉ gỡ điểm chết ở <em>tiến trình gateway</em>, nhưng rất nhiều hệ thống vẫn để nguyên ba điểm chết ẩn giấu: (1) chỉ có <strong>một bộ cân bằng tải duy nhất</strong> đứng trước hai node gateway mà không có dự phòng; (2) cả hai node cùng phụ thuộc trực tiếp vào <strong>một cơ sở dữ liệu cấu hình chung</strong> (ví dụ một PostgreSQL duy nhất ở chế độ DB) hoặc một Redis không đặt timeout ngắn; và (3) đặt cả hai node trên <strong>cùng một máy chủ vật lý hay cùng một AZ</strong>. Hãy luôn lần từ DNS xuống tận cơ sở dữ liệu và tự hỏi: "Nếu đúng một chiếc hộp này tắt điện ngay bây giờ, liệu toàn bộ cụm gateway có mù cùng lúc không?"</p></div>

<h3>2. Cấu hình sai đẩy lên toàn hệ: vì sao 10 node gateway cũng KHÔNG cứu nổi bạn</h3>
<p>Đây là bài học đắt giá nhất khi vận hành thật: <strong>dự phòng nhiều máy chỉ chống được lỗi độc lập (một máy hỏng phần cứng); nó cho 0% bảo vệ trước lỗi tương quan (correlated failure — một lỗi giống hệt nhau đánh trúng mọi máy cùng một lúc)</strong> — mà điển hình số một là đẩy cấu hình sai lên cả cụm gateway.</p>
<p>Quay lại toà nhà văn phòng. Bây giờ bạn đã thuê hẳn <strong>ba quầy lễ tân</strong> (<code>gw-1</code>, <code>gw-2</code>, <code>gw-3</code>) nên một người nghỉ ốm không ảnh hưởng ai. Nhưng hôm nay quản lý in một cuốn sổ chỉ tầng mới bị gõ nhầm "Phòng Đặt Lịch: tầng 99" (tầng không tồn tại) rồi phát đồng loạt cho <strong>cả ba quầy cùng một giây</strong>. Ngay lập tức, 100% khách muốn đặt lịch bị dẫn đi lạc ở cả ba cửa! Lúc này có 3, 10 hay 100 node gateway cũng không cứu được — thậm chí còn làm lỗi lan ra 100% người dùng nhanh hơn.</p>

<h4>Vì sao chỉ kiểm tra cú pháp YAML là chưa bao giờ đủ</h4>
<p>Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>, bạn đã biết Kong DB-less kiểm tra tệp YAML khi nhận <code>POST /config</code> và từ chối cú pháp sai bằng mã <code>400 Bad Request</code> mà vẫn giữ nguyên cấu hình cũ đang chạy. Chốt đó chặn được lỗi gõ thiếu dấu hai chấm hay gõ sai tên plugin — <strong>nhưng KHÔNG chặn được những cấu hình ĐÚNG CÚ PHÁP mà SAI NGHIỆP VỤ (semantic bug)!</strong> Hãy xem bốn lỗi "YAML xanh rì, sập 100% production" gặp nhiều nhất ngoài đời:</p>
<table>
  <thead>
    <tr><th>Lỗi cấu hình sai</th><th>Qua bước kiểm tra cú pháp / schema không?</th><th>Hậu quả khi đẩy mù lên toàn cụm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Gõ nhầm tên host hoặc cổng upstream</strong> (vd <code>bookings-v2</code> thay vì <code>bookings-svc</code>)</td><td>Có — Kong coi mọi chuỗi hợp lệ là tên miền cho tới lúc gọi thật mới phân giải DNS/TCP thất bại</td><td>100% request vào route đó trả <code>502 Bad Gateway</code> hoặc <code>503 Service Unavailable</code></td></tr>
    <tr><td><strong>Lật nhầm <code>strip_path</code></strong> (<code>true</code> ↔ <code>false</code>) hoặc đặt tiền tố <code>/</code> quá rộng che mất route cụ thể</td><td>Có — hoàn toàn hợp lệ về mặt cấu trúc route</td><td>100% lời gọi xuống backend bị sai đường dẫn và trả <code>404 Not Found</code></td></tr>
    <tr><td><strong>Gõ nhầm hạn mức rate limit hoặc timeout quá nhỏ</strong> (vd <code>minute: 1</code> thay vì <code>1000</code>, hoặc <code>read_timeout: 5</code> ms thay vì <code>5000</code> ms)</td><td>Có — số nguyên dương luôn qua schema</td><td>Người dùng thật lập tức ăn bão <code>429 Too Many Requests</code> hoặc <code>504 Gateway Timeout</code></td></tr>
    <tr><td><strong>Xoá nhầm plugin xác thực hoặc thêm regex quá nặng</strong></td><td>Có — bỏ plugin hay thêm regex vẫn đúng cú pháp</td><td>Hoặc lộ dữ liệu không cần vé (sự cố bảo mật), hoặc ngốn 100% CPU làm đơ mọi node gateway</td></tr>
  </tbody>
</table>

<h4>Lá chắn 4 chặng: Triển khai cấu hình theo vòng (Progressive Ring Rollout)</h4>
<p>Vì gateway đứng trước <em>mọi</em> service, đẩy cấu hình gateway phải cẩn trọng ngang với chạy migration cơ sở dữ liệu hay phát hành canary (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-6-2-canary">Bài 6.2</a>). Đừng bao giờ đẩy cấu hình mới cùng lúc lên 100% node. Hãy đi qua <strong>quy trình 4 chặng</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Cổng kiểm tĩnh + Luật chính sách</span><span class="lz-d">CI chạy kiểm tra cú pháp/schema (<code>deck file validate</code> + <code>deck gateway validate</code> trên staging) cộng thêm luật tự viết (cấm xoá auth, cấm timeout vượt ngưỡng, cấm lộ đường <code>/internal</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Vòng 0 (Ring 0) — 1 node thử nghiệm</span><span class="lz-d">Tách RIÊNG một node (<code>gw-1</code>) khỏi lưu lượng khách thật (hoặc chỉ cho lưu lượng kiểm thử nội bộ đi qua) rồi chỉ nạp cấu hình mới vào <code>gw-1</code>. Hai node <code>gw-2</code>, <code>gw-3</code> giữ nguyên <code>v1-good</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Smoke test tự động (kiểm khói)</span><span class="lz-d">Bắn request thật thẳng vào <code>gw-1</code> trên từng route sống còn (đúng khoá phải trả <code>200</code>, thiếu khoá phải trả <code>401</code>, tuyệt đối không có <code>404/502</code> bất thường).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Mở rộng từng đợt hoặc tự quay lui</span><span class="lz-d">Smoke test đỏ ⇒ <strong>DỪNG NGAY</strong>, nạp lại <code>v1-good</code> cho <code>gw-1</code>, 0 khách hàng bị ảnh hưởng! Smoke test xanh ⇒ đưa <code>gw-1</code> vào lại LB, theo dõi chỉ số 5xx/p95 trong 2–5 phút rồi mới lần lượt nạp sang <code>gw-2</code>, <code>gw-3</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — Dùng chung một PostgreSQL cho cả cụm Kong mà không qua cổng staging/canary, HOẶC chạy vòng lặp <code>for</code> đẩy <code>POST /config</code> lên tất cả node DB-less mà không dừng kiểm khói giữa các đợt.</strong> Ở chế độ DB truyền thống, một lệnh <code>deck gateway sync</code> ghi vào PostgreSQL sẽ lan ra mọi node Kong gần như tức thì — biến một lỗi gõ thành sập 100% toàn hệ. Kể cả ở chế độ DB-less, nếu script bash của bạn lặp <code>curl -X POST .../config</code> liên tiếp vào <code>gw-1</code>, <code>gw-2</code>, <code>gw-3</code> mà không kiểm tra phản hồi thật ở <code>gw-1</code> trước, hậu quả cũng y hệt. Luôn cô lập Vòng 0, kiểm khói xong mới đi tiếp.</p></div>

<h3>3. Tách Mặt phẳng dữ liệu khỏi Mặt phẳng điều khiển — và tránh bẫy vòng lặp phụ thuộc</h3>
<p>Trước khi mổ xẻ các sự cố thật, có hai nguyên tắc kiến trúc quyết định một cụm gateway chỉ "trục trặc nhẹ" hay "chết cứng nhiều giờ":</p>
<ol>
  <li><strong>Độc lập Mặt phẳng dữ liệu (Data Plane independence) bằng ảnh chụp tốt gần nhất (Last-Known-Good — LKG):</strong> <strong>Data Plane (mặt phẳng dữ liệu</strong> — các node đang gánh request thật của người dùng) KHÔNG ĐƯỢC phụ thuộc sống còn vào <strong>Control Plane (mặt phẳng điều khiển</strong> — cơ sở dữ liệu cấu hình, Admin API, máy chủ CI) trên từng request. Ở chế độ <strong>Kong 3.9 OSS DB-less</strong>, mỗi node giữ nguyên bản sao bảng chia đường trong RAM; dù GitHub Actions, máy CI hay kho cấu hình sập 6 tiếng liền, Kong vẫn phục vụ 100% request thật bình thường. (Ở chế độ <strong>Hybrid mode</strong> của Kong, các node Data Plane cũng lưu bản đệm cấu hình tốt gần nhất cục bộ để khi Control Plane + PostgreSQL mất kết nối, hệ thống chỉ tạm ngừng <em>sửa cấu hình mới</em> chứ không rơi lưu lượng thật.)</li>
  <li><strong>Kênh quản trị và quay lui đi đường riêng (Out-of-Band — OOB):</strong> Tuyệt đối không đặt Admin API của Kong, webhook CI hay công cụ quay lui nằm <em>phía sau chính cổng API Gateway công khai</em> mà bạn đang vận hành! Nếu một cấu hình sai làm hỏng bảng route công khai, lệnh quay lui gửi qua cổng đó sẽ dính ngay lỗi <code>503</code> hoặc <code>404</code> — bạn tự nhốt mình bên ngoài toà nhà trong khi chìa khoá nằm trên bàn lễ tân đã khoá trái. Luôn giữ Admin API (cổng <code>8001</code>) nghe trên <code>127.0.0.1</code> hoặc mạng quản trị nội bộ riêng biệt (sẽ học gia cố chi tiết ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>).</li>
</ol>

<h3>4. Sự cố thật: Meta (04/10/2021) và nhật ký vận hành của chính <code>cuongthai.com</code></h3>
<p>Mọi nguyên tắc phía trên đều được rút ra từ các vụ sập thật ngoài đời. Ta phân tích hai nhóm sự cố đã được kiểm chứng nguồn — một vụ ở quy mô toàn cầu và các sự cố vận hành thật ghi nhận trên chính <code>cuongthai.com</code>.</p>

<h4>Sự cố 1 — Meta / Facebook mất kết nối toàn cầu (ngày 04/10/2021)</h4>
<p>Theo bài phân tích kỹ thuật chính thức của chính đội ngũ kỹ sư Meta (<em>"More details about the October 4 outage"</em>, đăng ngày 05/10/2021 trên <code>engineering.fb.com</code>), chuỗi sự kiện khiến Facebook, Instagram và WhatsApp biến mất khỏi Internet trong nhiều giờ diễn ra như sau:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Một lệnh cấu hình sai trong bảo trì định kỳ</div><div class="lz-nsub">Kỹ sư chạy một lệnh kiểm tra năng lực mạng xương sống (backbone), nhưng lệnh đó vô tình cắt đứt <strong>toàn bộ</strong> kết nối trong mạng xương sống của Meta, cô lập các trung tâm dữ liệu với nhau.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Công cụ kiểm tra an toàn bị lỗi nên không chặn</div><div class="lz-nsub">Meta vốn có sẵn công cụ kiểm duyệt tự động (auditing tool) để chặn chính những lệnh nguy hiểm kiểu này — nhưng công cụ đó có bug và đã để lọt lệnh chạy thẳng ra toàn hệ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cơ chế tự bảo vệ kéo theo hiệu ứng dây chuyền</div><div class="lz-nsub">Máy chủ DNS của Meta được thiết kế để tự rút quảng bá tuyến mạng <strong>BGP (Border Gateway Protocol — giao thức định tuyến biên Internet)</strong> nếu mất liên lạc với trung tâm dữ liệu. Khi mạng xương sống đứt, DNS tự rút BGP toàn cầu — khiến toàn bộ hệ thống biến mất khỏi Internet dù các máy chủ ứng dụng bên trong vẫn đang bật điện.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Vòng lặp phụ thuộc làm chậm khôi phục</div><div class="lz-nsub">Chính các công cụ nội bộ kỹ sư dùng để truy cập và sửa lỗi lại phụ thuộc vào mạng và DNS vừa hỏng — buộc đội vận hành phải can thiệp qua kênh ngoài băng (out-of-band) / truy cập vật lý rồi mở lại lưu lượng từ từ để tránh sốc tải và sốc điện.</div></div></div>
</div>

<p><strong>Bài học trực tiếp cho tầng API Gateway của bạn:</strong> Dù sự cố của Meta diễn ra ở tầng mạng xương sống/BGP/DNS chứ không phải trong Kong, <strong>cả bốn mắt xích đều khớp 1-đổi-1 với một cụm API Gateway</strong>: (a) không bao giờ chạy một thay đổi ảnh hưởng 100% cụm cùng lúc — hãy triển khai từng vòng; (b) không tin tuyệt đối vào một lớp kiểm tĩnh duy nhất (vì chính công cụ kiểm cũng có thể có lỗi) — luôn kết hợp kiểm khói trực tiếp trên Vòng 0; và (c) không bao giờ để Admin API, kênh quay lui hay hệ thống cảnh báo đi xuyên qua chính cổng gateway công khai mà bạn có thể làm hỏng! (Bạn sẽ học kỹ về vụ Facebook 2021 và cách viết báo cáo sau sự cố ở <a href="/courses/incident-response/learn?lessonSlug=ir-12-4-facebook-2021">Incident Response 12.4</a> và chuyển đổi dự phòng/split-brain ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-3-2-failover">Distributed Systems 3.2</a>.)</p>

<h4>Sự cố 2 — Các tình huống vận hành thật trên chính <code>cuongthai.com</code></h4>
<div class="note-ct"><p><strong>Ghi nhận thật từ nhật ký vận hành của <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM):</strong></p>
<ul>
  <li><strong>18/08/2026 — Build xanh, API chết <code>502</code> khoảng bảy phút:</strong> Ảnh Docker backend bị dựng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc). Bước build xanh, đẩy ảnh lên registry xanh, tráo container xanh — rồi backend khởi động lại vô tận, khiến cổng vào (nginx) trả lỗi <strong>502 trong khoảng 7 phút</strong>. <em>Bài học cho gateway:</em> "build xanh / YAML xanh" KHÔNG có nghĩa là dịch vụ chạy được — phải có cửa kiểm sẵn sàng và smoke test trước khi tráo lưu lượng.</li>
  <li><strong>02/07/2026 — Bản dựng cũ thiếu route <code>/api/v1/gifs</code> (404):</strong> Production chạy một bản dựng dở không gắn route <code>/api/v1/gifs</code> nên trả <code>404</code>. Hệ quả trực tiếp là thêm cửa <strong>smoke test sau deploy</strong> gọi các route GET cốt lõi, route nào trả 404 là coi deploy hỏng.</li>
  <li><strong>03/07/2026 &amp; 06/07/2026 — Hai lượt deploy tự động đua nhau:</strong> Hai quy trình deploy khi push lên <code>main</code> chạy chồng chéo ⇒ feed trả lỗi 500 (schema CSDL đi sau ảnh mới) và container backend chết <code>Exited (137)</code> kèm container mồ côi. Cách sửa: bỏ deploy-khi-push, chỉ dùng một script tuần tự duy nhất. <em>Bài học cho gateway:</em> không bao giờ để hai job CI cùng lúc đẩy hai phiên bản cấu hình gateway đè lên nhau — phải có khoá tuần tự.</li>
  <li><strong>Giới hạn biên và bài toán 1 VPS:</strong> Cloudflare cắt các request chờ quá <strong>~100–125 giây</strong> (mã lỗi <code>524</code>), và việc build ảnh Docker ngay trên VPS 6 GB từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>) kèm cache build phình tới 7,6 GB trên cùng đĩa chứa PostgreSQL. Chuyển sang build ảnh ở máy nhà rồi VPS chỉ kéo về tráo giúp bảo vệ cổng vào trên 1 VPS luôn nhẹ và ổn định.</li>
</ul></div>

<h4>Góc kẻ xấu: kẻ tấn công biến điểm chết gateway thành vũ khí hạ gục hệ thống thế nào</h4>
<p>Ngay cả khi đội ngũ của bạn không gõ sai một dòng YAML nào, kẻ xấu vẫn có thể chủ động nhắm vào cổng vào để tạo hiệu ứng sập toàn hệ với chi phí tấn công rất rẻ:</p>
<ul>
  <li><strong>Gói tin "viên thuốc độc" đánh sập đồng loạt mọi node (Correlated DoS):</strong> Nếu một route dùng biểu thức chính quy (regex) viết ẩu gây <strong>ReDoS (Regular Expression Denial of Service — treo CPU vì quay lui regex)</strong> hoặc không giới hạn kích thước body/header, kẻ tấn công chỉ cần gửi vài chục request độc hại qua bộ cân bằng tải là làm treo 100% CPU của cả <code>gw-1</code>, <code>gw-2</code> lẫn <code>gw-3</code> cùng lúc — vô hiệu hoá hoàn toàn việc chạy nhiều node!</li>
  <li><strong>Đánh sập phụ thuộc chung phía sau cụm gateway:</strong> Nếu mọi node gateway đều gọi tới một Redis chung hoặc dịch vụ kiểm tra token với timeout dài vài giây, kẻ tấn công chỉ cần bắn hàng loạt API key ngẫu nhiên hoặc query phá cache để làm nghẽn phụ thuộc chung đó, kéo tất cả node gateway đứng hình theo hiệu ứng dây chuyền (như hiện tượng Redis chạy chậm đã chứng minh ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>).</li>
  <li><strong>Cách phòng làm được ngay:</strong> Bật giới hạn kích thước request (<code>request-size-limiting</code>), đặt timeout ngắn cho upstream và Redis, ưu tiên khớp tiền tố đường dẫn đơn giản thay vì regex phức tạp, kết hợp chặn biên/WAF, và cô lập tuyệt đối Admin API ra mạng riêng. (Ta sẽ đi sâu vào kịch bản kẻ tấn công đi vòng bỏ qua gateway, khai thác Admin API hở và SSRF qua route ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a>, rồi gia cố Kong chuẩn production ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>.)</li>
</ul>

<h3>5. Chạy thử từng bước: 3 demo Node.js chạy thật + cấu hình Kong 3.9 OSS nhiều node tương ứng</h3>
<p>Giống mọi bài trong khoá, ta tách bạch hai lớp rõ ràng: (1) <strong>ba chương trình Node.js 22+ chạy thật</strong> trên <code>127.0.0.1</code> (dải cổng của khoá <code>21410–21429</code>, không cần cài gói ngoài) với các khối kết quả bên dưới chép nguyên văn từ một lần chạy thật trên máy soạn (macOS arm64, <strong>Node v26.8.1</strong> — thời gian mili-giây trên máy bạn có thể chênh nhẹ); và (2) <strong>cấu hình Kong 3.9 OSS DB-less nhiều node bằng Docker Compose + lệnh nạp theo vòng</strong> để bạn tự chạy trên máy cá nhân (ghi rõ: đoạn này chưa chạy trên máy soạn vì máy soạn không cài Docker và Kong — không kèm khối kết quả bịa).</p>

<h4>Demo 1 — 1 node gateway (SPOF) so với cụm 2 node + rút tải êm + chuyển hướng khi sập đột ngột</h4>
<p>Trong <code>chay/api-gateway-8-1-diem-chet/01-mot-node-vs-cum-nhieu-node.mjs</code>, hai service LabFlow khoẻ mạnh (<code>rooms-node :21411</code> và <code>bookings-spring :21412</code>) đứng sau 1 node gateway đơn (<code>gw-1 :21413</code>) ở Pha A, rồi đứng sau cụm 2 node (<code>gw-1 :21413</code>, <code>gw-2 :21414</code>) có Edge Load Balancer (<code>:21410</code>) kiểm tra <code>/status/ready</code> và chuyển hướng bị động ở Pha B:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-8-1-diem-chet/01-mot-node-vs-cum-nhieu-node.mjs</span>
<span class="tok-comment">// Mỗi node gateway mở /status/ready: trả 503 khi đang rút tải êm các request chạy dở</span>
if (req.url === &#39;/status/ready&#39;) {
  res.writeHead(ready ? 200 : 503, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({ node: nodeId, ready, inFlight }));
  return;
}

<span class="tok-comment">// Edge LB loại ngay node gateway vừa sập đột ngột và chuyển GET an toàn sang node còn sống</span>
for (let attempt = 0; attempt &lt; maxAttempts; attempt++) {
  const target = pickHealthy(tried);
  if (!target) break;
  tried.add(target.nodeId);
  try {
    const result = await forwardToNode(target, req);
    res.writeHead(result.status, {
      &#39;content-type&#39;: &#39;application/json&#39;,
      &#39;x-edge-lb-target&#39;: target.nodeId,
      &#39;x-edge-lb-failover&#39;: String(attempt &gt; 0),
      &#39;x-gateway-draining&#39;: String(result.headers[&#39;x-gateway-draining&#39;] ?? &#39;false&#39;),
    });
    res.end(result.body);
    return;
  } catch (err) {
    lastErr = err;
    health.set(target.nodeId, false);
  }
}</code></pre>

<p>Chạy Demo 1 (đo trên máy soạn macOS arm64, Node v26.8.1 — một lần chạy):</p>
<pre><code class="language-bash">node chay/api-gateway-8-1-diem-chet/01-mot-node-vs-cum-nhieu-node.mjs</code></pre>
<div class="out">=== PHASE A: SINGLE GATEWAY NODE (gw-1 only — classic SPOF) ===
req#1 /api/rooms    -&gt; status=200 node=gw-1 err=-
req#2 /api/bookings -&gt; status=200 node=gw-1 err=-
--&gt; [EVENT] gw-1 crashes (OOM / restart), while rooms &amp; bookings stay 100% healthy
req#3 /api/rooms    -&gt; status=ERR node=- err=ECONNREFUSED
req#4 /api/bookings -&gt; status=ERR node=- err=ECONNREFUSED
req#5 /api/rooms    -&gt; status=ERR node=- err=ECONNREFUSED
req#6 /api/bookings -&gt; status=ERR node=- err=ECONNREFUSED
SUMMARY Phase A: ok=2/6 fail=4/6 (availability=33%) | direct backend check=200 OK

=== PHASE B1: 2 GATEWAY NODES + EDGE LB — GRACEFUL DRAIN (rolling deploy) ===
--&gt; [EVENT] gw-1 /status/ready=503 (draining, inFlight=1); LB health: gw-1=false, gw-2=true
in-flight slow req -&gt; status=200 node=gw-1 draining_when_finished=true
new req#1 during drain -&gt; status=200 routed_to=gw-2
new req#2 during drain -&gt; status=200 routed_to=gw-2
new req#3 during drain -&gt; status=200 routed_to=gw-2
new req#4 during drain -&gt; status=200 routed_to=gw-2
SUMMARY Phase B1 (graceful drain): ok=5/5 fail=0/5 (0 dropped requests!)

=== PHASE B2: 2 GATEWAY NODES + EDGE LB — SUDDEN HARD CRASH OF gw-1 ===
normal traffic: req#1-&gt;gw-2(200), req#2-&gt;gw-1(200)
--&gt; [EVENT] gw-1 killed abruptly (SIGKILL / VM crash) BEFORE next active probe
post-crash req#1 /api/rooms    -&gt; status=200 served_by=gw-2 lb_failover=false
post-crash req#2 /api/bookings -&gt; status=200 served_by=gw-2 lb_failover=true
post-crash req#3 /api/rooms    -&gt; status=200 served_by=gw-2 lb_failover=false
post-crash req#4 /api/bookings -&gt; status=200 served_by=gw-2 lb_failover=false
SUMMARY Phase B2 (hard crash): ok=4/4 fail=0/4 | LB health: gw-1=false, gw-2=true</div>

<p>So ba dòng tổng kết cạnh nhau để thấy tận mắt: ở Pha A, dòng <code>direct backend check=200 OK</code> xác nhận hai service phía sau hoàn toàn khoẻ, nhưng chỉ cần node gateway duy nhất chết là độ sẵn sàng tụt còn <code>2/6</code>. Ở Pha B1, khi <code>gw-1</code> bật <code>/status/ready=503</code> để rút tải êm, request chậm đang chạy dở vẫn hoàn thành đẹp (<code>200</code>) trên <code>gw-1</code>, còn 4 request mới chuyển toàn bộ sang <code>gw-2</code> (<code>5/5 ok, 0 rơi</code>). Ở Pha B2, dù <code>gw-1</code> chết đột ngột trước kịp vòng probe kế tiếp, Edge LB vẫn đỡ ngay ở <code>req#2 (lb_failover=true)</code> và giữ <code>4/4 ok</code>.</p>

<h4>Demo 2 — Đẩy mù cấu hình sai lên cả 3 node (sập 100%) so với Vòng 0 + Smoke Test + Tự quay lui</h4>
<p><code>chay/api-gateway-8-1-diem-chet/02-cau-hinh-sai-day-toan-he-va-trien-khai-vong.mjs</code> chạy <strong>3 node gateway</strong> (<code>gw-1 :21416</code>, <code>gw-2 :21417</code>, <code>gw-3 :21418</code>) sau Edge LB (<code>:21415</code>). Hãy nhìn cấu hình <code>v2-bad-upstream</code> (đúng hoàn toàn về cú pháp và schema, nhưng trỏ nhầm cổng upstream cho <code>/api/bookings</code>) khi đẩy đồng loạt so với khi đi qua Vòng 0 có smoke test:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-8-1-diem-chet/02-cau-hinh-sai-day-toan-he-va-trien-khai-vong.mjs</span>
<span class="tok-comment">// Chặng 2–4: Tách Vòng 0 (gw-1), nạp cấu hình mới, chạy smoke test, tự quay lui nếu đỏ</span>
lb.isolate(&#39;gw-1&#39;);
await pushConfigToNode(gw1, CONFIG_V2_SEMANTIC_BUG);

const smoke = await runSmokeTests(&#96;http://127.0.0.1:&#36;{PORT_GW1}&#96;);
if (!smoke.allPassed) {
  await pushConfigToNode(gw1, CONFIG_V1_GOOD);
  const verifyRollback = await runSmokeTests(&#96;http://127.0.0.1:&#36;{PORT_GW1}&#96;);
  if (verifyRollback.allPassed) lb.rejoin(&#39;gw-1&#39;);
}</code></pre>

<p>Chạy Demo 2 (đo trên máy soạn macOS arm64, Node v26.8.1 — một lần chạy):</p>
<pre><code class="language-bash">node chay/api-gateway-8-1-diem-chet/02-cau-hinh-sai-day-toan-he-va-trien-khai-vong.mjs</code></pre>
<div class="out">=== BASELINE: 3 healthy gateway nodes on v1-good ===
bookings ok=6/6 fail=0/6 | #1:gw-1(v1-good)=200 #2:gw-2(v1-good)=200 #3:gw-3(v1-good)=200 #4:gw-1(v1-good)=200 #5:gw-2(v1-good)=200 #6:gw-3(v1-good)=200

=== PHASE A: BLIND FLEET-WIDE PUSH (v2-bad-upstream pushed to ALL 3 nodes at once) ===
offline schema check on v2-bad-upstream: PASSED (syntax is valid!)
fleet versions now: gw-1=v2-bad-upstream, gw-2=v2-bad-upstream, gw-3=v2-bad-upstream
PROD IMPACT (Blind Push): ok=0/6 fail=6/6 (100% outage across ALL 3 nodes!)
trace: #1:gw-1(v2-bad-upstream)=502 #2:gw-2(v2-bad-upstream)=502 #3:gw-3(v2-bad-upstream)=502 #4:gw-1(v2-bad-upstream)=502 #5:gw-2(v2-bad-upstream)=502 #6:gw-3(v2-bad-upstream)=502

=== PHASE B: GUARDED PIPELINE (Policy Gate -&gt; Ring 0 Canary Node -&gt; Smoke Test -&gt; Auto-Rollback) ===
[Stage 1 Policy Gate] v3-bad-timeout -&gt; REJECTED (unsafe timeoutMs=300000 on /api/rooms) | 0/3 nodes touched
[Stage 2 Ring 0] Pulling gw-1 out of LB -&gt; pushing v2-bad-upstream to gw-1 ONLY (gw-2, gw-3 stay v1-good)
[Live Prod during Ring 0 test] ok=6/6 fail=0/6 | #1:gw-2(v1-good)=200 #2:gw-3(v1-good)=200 #3:gw-2(v1-good)=200 #4:gw-3(v1-good)=200 #5:gw-2(v1-good)=200 #6:gw-3(v1-good)=200
[Stage 3 Smoke Test on gw-1] /api/rooms=200, /api/bookings=502 -&gt; FAIL
[Stage 4 Auto-Rollback] HALT promotion! Rolling gw-1 back to v1-good and rejoining LB...
fleet versions after guard: gw-1=v1-good, gw-2=v1-good, gw-3=v1-good
PROD IMPACT (Ring Rollout): ok=6/6 fail=0/6 (0 customer errors!)</div>

<p>Thấy rõ sự khác biệt một trời một vực: <code>v2-bad-upstream</code> qua trót lọt bước kiểm schema tĩnh! Khi đẩy mù, cả 3 node lập tức chuyển sang <code>v2-bad-upstream</code> và làm chết <code>6/6</code> request khách thật với mã <code>502</code>. Khi đi qua quy trình Vòng 0, lưu lượng khách thật vẫn chạy <code>6/6 (200 OK)</code> trên <code>gw-2</code> và <code>gw-3</code> trong lúc smoke test bắt gọn <code>/api/bookings=502</code> trên <code>gw-1</code>, dừng đẩy tiếp và tự quay lui — <strong>0 lỗi tới tay người dùng!</strong></p>

<h4>Demo 3 — Điểm chết ẩn ở Control Plane vs. ảnh chụp LKG + Vòng lặp chết khi quay lui vs. kênh quản trị ngoài băng</h4>
<p><code>chay/api-gateway-8-1-diem-chet/03-spof-an-va-vong-lap-phu-thuoc.mjs</code> chứng minh cả hai bài học từ vụ Meta 2021 và kiến trúc Kong DB-less / Hybrid trên cổng <code>21421–21426</code>: Phần A tắt cơ sở dữ liệu điều khiển dùng chung phía sau 2 node gateway khoẻ mạnh (so sánh chế độ phụ thuộc trực tiếp với chế độ dùng ảnh chụp LKG trong RAM); Phần B làm hỏng bảng chia đường công khai rồi thử quay lui xuyên qua cổng công khai (tắc cứng <code>503</code>) so với quay lui qua kênh Admin API ngoài băng trên <code>127.0.0.1:21425</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-8-1-diem-chet/03-spof-an-va-vong-lap-phu-thuoc.mjs</span>
<span class="tok-comment">// Phần A: Data Plane độc lập dùng ảnh chụp LKG trong RAM khi Control DB chết</span>
try {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_CONTROL_DB}/policy&#96;, { signal: AbortSignal.timeout(200) });
  if (r.status === 200) { cfg = await r.json(); lkgSnapshot = cfg; }
  else throw new Error(&#96;HTTP_&#36;{r.status}&#96;);
} catch {
  if (useLkgSnapshot &amp;&amp; lkgSnapshot) {
    cfg = lkgSnapshot;
    source = &#39;lkg-snapshot-degraded&#39;;
  } else {
    res.writeHead(503, { &#39;content-type&#39;: &#39;application/json&#39;, &#39;x-gw-node&#39;: nodeId, &#39;x-policy-source&#39;: &#39;db-failed&#39; });
    res.end(JSON.stringify({ error: &#39;control_plane_dependency_failed&#39;, node: nodeId }));
    return;
  }
}</code></pre>

<p>Chạy Demo 3 (đo trên máy soạn macOS arm64, Node v26.8.1 — một lần chạy):</p>
<pre><code class="language-bash">node chay/api-gateway-8-1-diem-chet/03-spof-an-va-vong-lap-phu-thuoc.mjs</code></pre>
<div class="out">=== PART A: HIDDEN SHARED SPOF BEHIND 2 HEALTHY GATEWAY NODES ===
[Baseline (DB UP)] ok=4/4 | #1:gw-1=200(live-db) #2:gw-2=200(live-db) #3:gw-1=200(live-db) #4:gw-2=200(live-db)
--&gt; [EVENT] Shared Config/Control DB goes DOWN (503)
[Coupled Mode (no LKG cache)  ] ok=0/4 | #1:gw-1=503(db-failed) #2:gw-2=503(db-failed) #3:gw-1=503(db-failed) #4:gw-2=503(db-failed)
[Decoupled Mode (LKG snapshot)] ok=4/4 | #1:gw-1=200(lkg-snapshot-degraded) #2:gw-2=200(lkg-snapshot-degraded) #3:gw-1=200(lkg-snapshot-degraded) #4:gw-2=200(lkg-snapshot-degraded)

=== PART B: CIRCULAR DEPENDENCY TRAP (rollback path behind broken gateway) ===
--&gt; [EVENT] Bad global route config corrupts public data plane on ALL nodes
[Public API during outage] ok=0/4 | #1:gw-1=503(-) #2:gw-2=503(-) #3:gw-1=503(-) #4:gw-2=503(-)
[Rollback via PUBLIC gateway (in-band)] -&gt; HTTP 503 FAILED (deadlock: rollback depends on broken gateway!)
[Rollback via OUT-OF-BAND Admin API  ] -&gt; HTTP 200 OK (channel=out-of-band-127.0.0.1)
[Public API after OOB fix] ok=4/4 | #1:gw-2=200(live-db) #2:gw-1=200(live-db) #3:gw-2=200(live-db) #4:gw-1=200(live-db)</div>

<h4>Cách làm tương ứng bằng Kong 3.9 OSS DB-less nhiều node (Docker Compose + nạp cấu hình theo vòng)</h4>
<p><em>(Đoạn cấu hình Docker Compose và các lệnh <code>curl</code> dưới đây chưa chạy trên máy soạn — cần Docker và Kong trên máy của bạn; hành vi tương đương đã chạy thật ở Demo 1–3 phía trên nên không kèm khối <code>.out</code>. Nhớ sự thật phiên bản: <code>kong:3.9</code> mã nguồn mở dùng giấy phép Apache-2.0, định dạng <code>_format_version: "3.0"</code>, ở chế độ DB-less thì Admin API chỉ đọc ngoại trừ <code>POST /config</code> nạp lại toàn tệp nguyên tử. Luôn khoá cổng Admin API trên <code>127.0.0.1</code> hoặc mạng quản trị riêng, tuyệt đối không mở ra Internet.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.ha.yml — 2 node Kong 3.9 OSS DB-less đứng sau Edge Load Balancer</span>
<span class="tok-comment"># Lưu ý: chạy trên 1 máy/VPS giúp chống sập container và nạp cấu hình không đứt;</span>
<span class="tok-comment"># lên production thật phải đặt kong-1 và kong-2 ở 2 VM / 2 Availability Zone khác nhau.</span>
services:
  edge-lb:
    image: nginx:1.27-alpine
    ports:
      <span class="tok-comment"># Cửa trước cố ý mở công khai; chạy thử trên laptop thì viết 127.0.0.1:8000:80</span>
      - &quot;8000:80&quot;
    volumes:
      - ./nginx-edge-lb.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - kong-1
      - kong-2

  kong-1:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /kong/kong.yml
      KONG_PROXY_LISTEN: 0.0.0.0:8000
      KONG_STATUS_LISTEN: 0.0.0.0:8100
      KONG_ADMIN_LISTEN: 0.0.0.0:8001
    ports:
      <span class="tok-comment"># Admin API, Status và cổng proxy kiểm khói riêng Vòng 0 CHỈ gắn vào 127.0.0.1!</span>
      - &quot;127.0.0.1:8001:8001&quot;
      - &quot;127.0.0.1:8101:8100&quot;
      - &quot;127.0.0.1:8011:8000&quot;
    volumes:
      - ./kong.yml:/kong/kong.yml:ro
    extra_hosts:
      - &quot;host.docker.internal:host-gateway&quot;
    healthcheck:
      test: [&quot;CMD&quot;, &quot;kong&quot;, &quot;health&quot;]
      interval: 5s
      timeout: 3s
      retries: 3

  kong-2:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /kong/kong.yml
      KONG_PROXY_LISTEN: 0.0.0.0:8000
      KONG_STATUS_LISTEN: 0.0.0.0:8100
      KONG_ADMIN_LISTEN: 0.0.0.0:8001
    ports:
      - &quot;127.0.0.1:8002:8001&quot;
      - &quot;127.0.0.1:8102:8100&quot;
      - &quot;127.0.0.1:8012:8000&quot;
    volumes:
      - ./kong.yml:/kong/kong.yml:ro
    extra_hosts:
      - &quot;host.docker.internal:host-gateway&quot;
    healthcheck:
      test: [&quot;CMD&quot;, &quot;kong&quot;, &quot;health&quot;]
      interval: 5s
      timeout: 3s
      retries: 3</code></pre>

<p>Đặt thêm hai tệp đi kèm mà <code>docker-compose.ha.yml</code> gắn vào cùng thư mục — bản tối thiểu của <code>nginx-edge-lb.conf</code> (chia tải công khai ra hai node Kong kèm chuyển hướng bị động) và <code>kong.yml</code> (nối tiếp định dạng khai báo LabFlow từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>; giữ sẵn một bản sao <code>kong-prev.yml</code> để quay lui tức thì và sửa bản thử nghiệm thành <code>kong-next.yml</code>):</p>

<pre><code class="language-text"><span class="tok-comment"># nginx-edge-lb.conf — Edge Load Balancer tối thiểu chia tải công khai sang kong-1 và kong-2</span>
upstream kong_fleet {
    server kong-1:8000 max_fails=2 fail_timeout=5s;
    server kong-2:8000 max_fails=2 fail_timeout=5s;
}

server {
    listen 80;

    location / {
        proxy_pass http://kong_fleet;
        proxy_set_header Host &#36;host;
        proxy_set_header X-Forwarded-For &#36;proxy_add_x_forwarded_for;
        <span class="tok-comment"># Chuyển hướng bị động khi node chết/5xx (không bật non_idempotent để tránh tự retry lệnh POST)</span>
        proxy_next_upstream error timeout http_502 http_503 http_504;
    }
}</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml — cấu hình khai báo Kong 3.9 OSS DB-less tối thiểu (khớp lệnh smoke test bên dưới)</span>
_format_version: &quot;3.0&quot;
_transform: true

services:
  - name: bookings-svc
    <span class="tok-comment"># Trỏ tới backend LabFlow Bookings chạy trên cổng 8080 của máy chủ (đổi theo dịch vụ thử của bạn)</span>
    url: http://host.docker.internal:8080
    connect_timeout: 3000
    read_timeout: 5000
    write_timeout: 5000
    routes:
      - name: bookings-route
        paths:
          - /api/bookings
        strip_path: true
    plugins:
      - name: key-auth
        config:
          key_names:
            - x-api-key

consumers:
  - username: smoke-tester
    keyauth_credentials:
      <span class="tok-comment"># Khoá giả dùng riêng trên máy cục bộ; lên production nạp bí mật từ biến môi trường/vault</span>
      - key: key-demo-01</code></pre>

<p>Trên máy có Docker của bạn, nạp <code>kong-next.yml</code> theo từng vòng — <strong>nạp Vòng 0 (<code>kong-1</code>) trước, chạy smoke test thẳng vào cổng proxy loopback cô lập của <code>kong-1</code> (<code>127.0.0.1:8011</code>) thay vì gọi qua <code>edge-lb</code> (<code>:8000</code>), CHỈ đẩy sang <code>kong-2</code> khi kết quả xanh</strong> (đặt khoá mẫu vào biến môi trường trước lệnh <code>curl</code> thay vì viết thẳng vào header):</p>

<pre><code class="language-bash"><span class="tok-comment"># (Đoạn này chưa chạy trên máy soạn — chạy trên máy có Docker của bạn)</span>
<span class="tok-comment"># Bước 1: Kiểm tĩnh trước (truyền đường dẫn theo đối số vị trí; chặn lỗi cú pháp/schema trước khi chạm node)</span>
deck file validate kong-next.yml

<span class="tok-comment"># Bước 2: CHỈ nạp vào Vòng 0 (kong-1) qua Admin API ngoài băng trên loopback</span>
curl -sS -o /dev/null -w &quot;kong-1 reload: HTTP %{http_code}&#92;n&quot; &#92;
  -X POST http://127.0.0.1:8001/config -F config=@kong-next.yml

<span class="tok-comment"># Bước 3: Kiểm tra readiness (/status/ready) và bắn smoke test TRỰC TIẾP vào kong-1 trên 127.0.0.1:8011</span>
<span class="tok-comment"># (Gọi qua :8000 của edge-lb sẽ lẫn sang kong-2 đang chạy cấu hình cũ!)</span>
KEY_SMOKE=key-demo-01
curl -sS -i http://127.0.0.1:8101/status/ready
curl -sS -o /dev/null -w &quot;smoke kong-1 /api/bookings: HTTP %{http_code}&#92;n&quot; &#92;
  -H &quot;x-api-key: &#36;KEY_SMOKE&quot; http://127.0.0.1:8011/api/bookings

<span class="tok-comment"># Bước 4: CHỈ khi smoke test trả 200 mới đẩy tiếp sang kong-2 và kiểm riêng kong-2 trên 127.0.0.1:8012!</span>
<span class="tok-comment"># Nếu smoke test trả 404/502/503, nạp lại ngay kong-prev.yml cho kong-1.</span>
curl -sS -o /dev/null -w &quot;kong-2 reload: HTTP %{http_code}&#92;n&quot; &#92;
  -X POST http://127.0.0.1:8002/config -F config=@kong-next.yml
curl -sS -o /dev/null -w &quot;smoke kong-2 /api/bookings: HTTP %{http_code}&#92;n&quot; &#92;
  -H &quot;x-api-key: &#36;KEY_SMOKE&quot; http://127.0.0.1:8012/api/bookings</code></pre>

<p><strong>Bạn sẽ thấy gì trên máy mình:</strong> Nếu <code>kong-next.yml</code> sai cú pháp YAML, <code>POST /config</code> tới <code>kong-1</code> trả <code>400 Bad Request</code> và giữ nguyên cấu hình đang chạy trong RAM. Nếu cú pháp hợp lệ, <code>kong-1</code> trả <code>201 Created</code> và tráo bảng chia đường nguyên tử; <code>/status/ready</code> trả <code>200 OK</code>; và bước smoke test gọi thẳng vào <code>http://127.0.0.1:8011/api/bookings</code> lập tức cho bạn biết riêng <code>kong-1</code> thật sự gọi được service (<code>200</code>) hay bị sai nghiệp vụ (<code>404</code>/<code>502</code>) trước khi <code>kong-2</code> bị đụng tới (trái với gọi qua <code>:8000</code> của <code>edge-lb</code> dễ rơi sang <code>kong-2</code> đang giữ bản cũ và che mất lỗi ở Vòng 0). Với các tham số tinh chỉnh cổng trạng thái và tắt êm của Kong, xem thêm trang <a href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">tài liệu cấu hình chính thức của Kong Gateway</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mặc định chạy nhiều node trải đều nhiều AZ (tối thiểu 2–3 node):</strong> Cụm gateway production chạy chủ động-chủ động (active-active) trên ít nhất hai Availability Zone sau bộ cân bằng tải cloud (ALB/NLB/Cloud Load Balancing), kèm <code>PodDisruptionBudget</code> (vd giữ tối thiểu 1 node sống) và bước rút tải êm để nâng cấp không rớt request nào.</li>
  <li><strong>Cấu hình nằm trọn trong Git, có PR review và khoá triển khai tuần tự:</strong> Mọi thay đổi gateway đi qua Pull Request, có người duyệt (và nhóm nền tảng/bảo mật qua <code>CODEOWNERS</code> với plugin toàn cục), chốt đúng mã commit SHA, và chạy qua hàng đợi tuần tự để hai lượt deploy không bao giờ đua nhau.</li>
  <li><strong>Đẩy cấu hình theo vòng có tiêu chí quay lui viết sẵn:</strong> Lộ trình chuẩn là <code>Staging → Canary Gateway (Vòng 0 / 5%) → Đợt 1 (25%) → Toàn cụm (100%)</code>. Tiêu chí quay lui viết sẵn trước giờ chạy (vd tỉ lệ 5xx theo route vượt 0,5% hoặc độ trễ p95 vọt mạnh trong 2 phút ⇒ tự động nạp lại commit SHA tốt gần nhất).</li>
  <li><strong>Admin API đi kênh ngoài băng và diễn tập quay lui định kỳ:</strong> Cổng Admin API (<code>8001</code>) tuyệt đối KHÔNG mở ra Internet và KHÔNG đi qua cổng proxy công khai. Đội ngũ giữ đường VPN/bastion hoặc CI runner nội bộ riêng, và diễn tập "Game Day" định kỳ mỗi quý để chắc chắn quay lui được gateway hỏng trong dưới 2 phút.</li>
  <li><strong>Giám sát theo từng node và từng route:</strong> Biểu đồ Prometheus/Grafana (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-2-metrics">Bài 5.2</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-4-canh-bao">Bài 5.4</a>) tách riêng p95 và tỉ lệ 5xx theo <em>từng node gateway và từng route</em> — để lỗi trên một node Vòng 0 lộ ra ngay thay vì bị pha loãng vào trung bình cả cụm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "API Gateway đứng chắn trước mọi microservice — vậy nó có thành điểm chết duy nhất (SPOF) không? Bạn xử lý thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Có, nếu chỉ chạy một instance gateway thì đó đúng là SPOF. Ta loại bỏ nó bằng cách chạy tối thiểu hai node gateway không trạng thái (như Kong DB-less hoặc Hybrid Data Plane) trên các máy/AZ độc lập, đứng sau Edge Load Balancer có sẵn sàng cao, kiểm <code>/status/ready</code>, rút tải êm khi deploy và tự chuyển hướng khi một node sập.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu tôi chạy 2 container Kong trên cùng một VPS thì đã hết SPOF chưa?" (Chưa — chỉ chống được sập tiến trình đơn lẻ và khởi động lại êm; nếu chính VPS hết đĩa/RAM hay hỏng phần cứng thì cả hai container chết chung. HA thật đòi hỏi miền lỗi độc lập.)</li>
      <li><em>Lỗi hay gặp:</em> Chỉ trả lời "bật <code>restart: always</code> của Docker là xong" (vẫn gây đứt dịch vụ nhiều giây 502/ECONNREFUSED mỗi lần sập hoặc crash-loop).</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] "Hệ thống chạy 5 node Kong trên 3 AZ, vậy mà một lỗi gõ trong <code>kong.yml</code> vẫn đánh sập 100% API trong 10 phút. Vì sao 5 node không cứu được, và làm sao phòng tái diễn?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Chạy nhiều node chỉ chống được lỗi độc lập từng máy, không chống được lỗi tương quan khi đẩy cùng một cấu hình sai lên toàn cụm — và kiểm cú pháp YAML không bắt được lỗi nghiệp vụ như gõ sai tên host upstream hay lật nhầm <code>strip_path</code>. Cần quy trình 4 chặng: kiểm tĩnh/chính sách + staging, đẩy trước vào 1 node Vòng 0 cô lập, chạy smoke test tự động trên các route cốt lõi, và tự quay lui ngay nếu đỏ trước khi chạm vào 4 node còn lại.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Đã thử trên staging rồi, sao vẫn cần Vòng 0 trên production?" (Staging thường khác tên DNS nội bộ, khác biến môi trường hoặc khác lưu lượng khách thật — Vòng 0 trên production bắt các lỗi đặc thù của môi trường thật mà không ảnh hưởng toàn bộ người dùng.)</li>
      <li><em>Lỗi hay gặp:</em> Tin rằng chạy <code>deck file validate</code> xanh là cấu hình chắc chắn chạy đúng trên production.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] "Phân biệt Control Plane và Data Plane trong API Gateway. Nếu Control Plane hoặc cơ sở dữ liệu cấu hình sập thì lưu lượng người dùng phải ứng xử thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Data Plane gánh request thật của khách; Control Plane lưu và phân phối thay đổi cấu hình (Admin API, PostgreSQL, CI/CD). Hai mặt phẳng phải tách rời: mỗi node Data Plane giữ ảnh chụp tốt gần nhất (LKG) cục bộ trong RAM/đĩa (Kong DB-less hoặc Hybrid mode), nên khi Control Plane sập chỉ tạm ngừng <em>thay đổi cấu hình mới</em>, còn lưu lượng người dùng thật vẫn sống 100%.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Thế còn Redis đếm rate limit dùng chung thì sao — nó có thành SPOF ẩn không?" (Có! Vì vậy phải đặt <code>redis_timeout</code> thật ngắn và chọn rõ fail-open / fail-closed / local fallback theo từng route như đã học ở Bài 3.2.)</li>
      <li><em>Lỗi hay gặp:</em> Để mỗi request thật gọi trực tiếp sang CSDL cấu hình/chính sách mà không có bộ nhớ đệm LKG cục bộ.</li>
    </ul>
  </li>
  <li><strong>[3+ năm / System Design] "Trong vụ Meta tháng 10/2021, một lệnh sai làm hỏng luôn cả công cụ nội bộ dùng để sửa lỗi. Bạn thiết kế kênh quản trị gateway thế nào để LUÔN quay lui được khi cổng chính hỏng?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Triệt tiêu vòng lặp phụ thuộc: đặt Admin API của Kong trên mạng quản trị ngoài băng (Out-of-Band) hoàn toàn tách khỏi cổng proxy công khai, lưu cấu hình khai báo theo từng commit SHA bất biến trong Git, có runner/bastion nội bộ gọi trực tiếp tới endpoint Admin từng node, và diễn tập quay lui định kỳ.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu sập nguyên cả một vùng cloud (region) chứa cụm gateway thì sao?" (Chạy nhiều vùng độc lập với DNS failover và pipeline đẩy cấu hình tách theo từng vùng — tuyệt đối không đồng bộ đẩy 1 lệnh lên mọi vùng trên thế giới trong cùng một giây.)</li>
      <li><em>Lỗi hay gặp:</em> Mở đường dẫn Admin API hoặc webhook CI xuyên qua chính cổng API Gateway công khai "cho tiện gọi".</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Kiểm chứng 1 node vs. cụm 2 node:</strong> Chạy <code>node chay/api-gateway-8-1-diem-chet/01-mot-node-vs-cum-nhieu-node.mjs</code> và quan sát Pha A tụt xuống <code>ok=2/6</code> trong khi Pha B1 (rút tải êm) đạt <code>ok=5/5</code> và Pha B2 (sập đột ngột) đạt <code>ok=4/4</code>.</li>
    <li><strong>Tự tạo lỗi sai đường dẫn (<code>404</code>) trong Demo 2:</strong> Mở <code>chay/api-gateway-8-1-diem-chet/02-cau-hinh-sai-day-toan-he-va-trien-khai-vong.mjs</code>, tìm biến <code>CONFIG_V2_SEMANTIC_BUG</code>, sửa route <code>/api/bookings</code> để <code>targetPort</code> giữ nguyên <code>PORT_BOOKINGS</code> nhưng đổi <code>prefix: &#39;/api/bookings-wrong&#39;</code> (mô phỏng gõ nhầm đường dẫn trả <code>404</code> thay vì <code>502</code>). Chạy lại script và kiểm tra: <code>validateConfigOffline</code> vẫn báo <code>PASSED</code>, đẩy mù làm hỏng <code>6/6</code> request với mã <code>404</code>, còn Chặng 3 Smoke Test trên Vòng 0 (<code>gw-1</code>) bắt ngay <code>/api/bookings=404 -&gt; FAIL</code> và tự quay lui với <code>0 customer errors</code>.</li>
    <li><strong>Kiểm tra lưu lượng khách trong lúc cô lập Vòng 0:</strong> Xem hàm <code>lb.isolate(&#39;gw-1&#39;)</code> trong <code>chay/api-gateway-8-1-diem-chet/02-cau-hinh-sai-day-toan-he-va-trien-khai-vong.mjs</code> và đối chiếu dòng log để chắc chắn trong lúc kiểm thử <code>gw-1</code>, mọi request thật chỉ đi qua <code>gw-2(v1-good)</code> và <code>gw-3(v1-good)</code>.</li>
    <li><strong>Kiểm chứng kênh quay lui ngoài băng:</strong> Chạy <code>node chay/api-gateway-8-1-diem-chet/03-spof-an-va-vong-lap-phu-thuoc.mjs</code> và đối chiếu cả Phần A (<code>Coupled Mode ok=0/4</code> vs. <code>Decoupled Mode ok=4/4</code>) lẫn Phần B (<code>in-band 503 FAILED</code> vs. <code>OUT-OF-BAND 200 OK</code>).</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bạn chạy xanh cả ba script trên máy mình, tự tái hiện thành công biến thể lỗi <code>404</code> trong <code>02-cau-hinh-sai-day-toan-he-va-trien-khai-vong.mjs</code> ra dòng <code>PROD IMPACT (Ring Rollout): ok=6/6 fail=0/6</code>, và giải thích được trong hai câu vì sao cụm 5 node gateway vẫn cần triển khai Vòng 0 và Admin API ngoài băng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Single Point of Failure — SPOF (điểm chết duy nhất)</span><span class="v">Thành phần đơn lẻ mà chỉ cần nó hỏng là cả hệ thống sập theo, dù mọi service khác vẫn khoẻ.</span></div>
  <div class="kv"><span class="k">High Availability — HA (tính sẵn sàng cao)</span><span class="v">Chạy nhiều node không trạng thái trên các miền lỗi độc lập sau bộ cân bằng tải có kiểm tra sức khoẻ để hỏng 1 node không sập hệ thống.</span></div>
  <div class="kv"><span class="k">Graceful Draining (rút tải êm)</span><span class="v">Đổi <code>/status/ready</code> sang <code>503</code> để LB ngừng gửi request mới trong khi node xử lý nốt request đang chạy dở rồi mới tắt.</span></div>
  <div class="kv"><span class="k">Correlated Failure (lỗi tương quan)</span><span class="v">Lỗi đánh trúng tất cả node dự phòng cùng lúc (như đẩy cấu hình sai hay sập CSDL chung), vô hiệu hoá việc chạy nhiều máy.</span></div>
  <div class="kv"><span class="k">Progressive Ring Rollout (triển khai theo vòng)</span><span class="v">Nạp cấu hình vào 1 node thử nghiệm cô lập (Vòng 0) kèm smoke test xanh rồi mới mở rộng từng đợt ra toàn cụm.</span></div>
  <div class="kv"><span class="k">Data Plane / Control Plane (mặt phẳng dữ liệu / điều khiển)</span><span class="v">Data Plane chuyển tiếp request khách từ ảnh chụp LKG trong RAM; Control Plane quản lý thay đổi cấu hình, tách khỏi đường chạy thật.</span></div>
  <div class="kv"><span class="k">Out-of-Band — OOB (kênh quản trị ngoài băng)</span><span class="v">Đường mạng/cổng riêng để quản trị và quay lui gateway, tránh vòng lặp chết khi chính cổng công khai bị hỏng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một node API Gateway đơn lẻ là <strong>điểm chết duy nhất (SPOF)</strong>; hãy gỡ nó bằng tối thiểu 2 node không trạng thái trên các miền lỗi độc lập, đứng sau Edge Load Balancer dùng <code>/status/ready</code> và rút tải êm.</li>
  <li><strong>Chạy nhiều node KHÔNG bảo vệ bạn khỏi cấu hình sai đẩy toàn hệ</strong>: kiểm tra cú pháp YAML chỉ bắt lỗi gõ cấu trúc, không bắt được lỗi nghiệp vụ như sai tên host upstream hay lật nhầm <code>strip_path</code>.</li>
  <li>Bảo vệ cả cụm bằng <strong>quy trình 4 chặng</strong>: cổng kiểm tĩnh + chính sách → nạp riêng Vòng 0 → smoke test tự động → mở rộng từng đợt hoặc tự quay lui tức thì.</li>
  <li>Tách <strong>Data Plane khỏi Control Plane</strong> (ảnh chụp LKG trong Kong DB-less / Hybrid) để sập kho cấu hình hay máy CI không làm rớt lưu lượng khách thật.</li>
  <li>Đặt Admin API và công cụ quay lui trên <strong>kênh ngoài băng (Out-of-Band)</strong> — không bao giờ cho đường cứu hộ đi xuyên qua chính cổng gateway có nguy cơ bị hỏng (bài học cốt lõi từ vụ Meta 2021).</li>
  <li>Tiếp theo: khi gateway đã chống được sập máy và cấu hình sai, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a> sẽ cho bạn thấy kẻ tấn công đi vòng bỏ qua gateway, đánh vào Admin API hở và khai thác SSRF qua route như thế nào.</li>
</ul>

<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bản phân tích chính thức của Meta về lệnh bảo trì mạng xương sống, lỗi công cụ kiểm duyệt, rút BGP và bài học khôi phục ngoài băng.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kong Gateway — Chế độ DB-less và cấu hình khai báo</span><span class="lc-sub">Hướng dẫn chính thức chạy node Data Plane không trạng thái, nạp lại cấu hình nguyên tử trong RAM mà không lệ thuộc CSDL lúc chạy.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kong Gateway — Tham chiếu cấu hình (Configuration)</span><span class="lc-sub">Tài liệu chính thức cho KONG_STATUS_LISTEN, KONG_ADMIN_LISTEN, cổng kiểm tra sức khoẻ và cô lập cổng quản trị production.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kong decK — Kiểm tra, so sánh và đồng bộ cấu hình khai báo</span><span class="lc-sub">Tài liệu CLI chính thức để dựng chốt kiểm cấu hình trong CI trước khi triển khai theo vòng lên cụm gateway.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.2 — Attacks on and through the gateway|||8.2 — Tấn công vào và xuyên qua gateway",
      slug: "api-gateway-8-2-tan-cong",
      type: "LESSON",
      isFreePreview: true,
      description: "Ba hướng tấn công đặc thù vào và xuyên qua API Gateway — bỏ qua gateway gọi thẳng service (cả đi vòng mạng lẫn lệch chuẩn hoá đường dẫn), Admin API lộ ra Internet và SSRF qua route — kèm demo Node.js chạy thật và cấu hình phòng thủ cho Kong 3.9 OSS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2 · Real Incidents and Security</span>
<h2>Attackers do not always knock on the front door — they walk around it, hijack its control room, or trick it into spying inside</h2>
<p class="lead">Putting an API Gateway in front of your microservices centralizes authentication, rate limiting, and audit logs — which immediately turns the gateway into <strong>target number one</strong>. Attackers attack your system in three distinct directions: <strong>around</strong> the gateway (calling backend services directly or slipping past route rules), <strong>into</strong> the gateway (taking over an exposed Admin API), and <strong>through</strong> the gateway (abusing routing or redirects to perform Server-Side Request Forgery against internal networks). In this lesson, you will run all three attacks live against local Node.js services on <code>127.0.0.1</code>, watch how each defense stops them cold, and apply the exact hardening rules to a Kong 3.9 OSS setup.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1 (SSRF: when the server fetches data for the attacker)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-4-imds">Cloud AWS 4.4 (Instance metadata, IMDSv2 and the Capital One incident)</a>, <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 (Publishing ports and the firewall trap)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">Nginx 1.4 (The Host header is client input)</a>, and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Logs A–Z 13.3 (CDN and reverse proxy logs: bypassing the CDN to hit the origin)</a>: you already know application-level SSRF, cloud IMDS fundamentals, and how Docker port publishing interacts with host firewalls. This lesson does NOT re-teach those foundations — it goes strictly into <strong>API Gateway attack mechanics</strong>: direct and path-normalization gateway bypasses, exposed Kong Admin API takeovers (even in DB-less mode!), and gateway-layer SSRF through dynamic upstreams and 302 redirects.</p></div>

<h3>1. The gateway attack surface: three directions attackers exploit</h3>
<p>Return to our multi-company office building analogy. You hired a strict lobby receptionist (the <strong>API Gateway</strong>) who checks ID badges (<code>key-auth</code> / <code>jwt</code>), enforces turnstile limits (<code>rate-limiting</code>), and logs every visitor in the front ledger (<code>http-log</code>). Upstairs sit the Rooms team (Node.js), the Bookings team (Spring Boot), and an internal-only Billing archive that outsiders should never see.</p>
<p>Now think like an attacker standing on the sidewalk. You do <em>not</em> have to fight the receptionist head-on. You have three much smarter options:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Direction 1 — Around the gateway</span><span class="lz-v"><strong>Gateway Bypass:</strong> Walk through an unlocked back door (a backend port accidentally published to the Internet) OR trick the receptionist with a confusing room path (<code>/api/public/../admin/bookings</code>) so authentication, rate limits, and audit logs are skipped entirely.</span></div>
  <div class="lz-layer"><span class="lz-k">Direction 2 — Into the gateway</span><span class="lz-v"><strong>Exposed Admin API:</strong> Notice that the building&#39;s master control room (Kong Admin API <code>:8001</code>) has a window facing the street. Walk in, read every keycard, turn off the turnstile, and wire a brand-new public hallway straight into the private Billing archive.</span></div>
  <div class="lz-layer"><span class="lz-k">Direction 3 — Through the gateway</span><span class="lz-v"><strong>Gateway SSRF (Server-Side Request Forgery):</strong> The receptionist holds a master keycard to every internal utility room and cloud metadata cabinet. Trick the receptionist&#39;s routing rules — or feed them a <code>302 Redirect</code> — so the gateway itself fetches private internal data and hands it back to you at the lobby.</span></div>
</div>

<p>Notice how closely these map to the <strong>OWASP API Security Top 10 (2023)</strong>: <code>API5:2023 Broken Function Level Authorization</code> (bypassing admin protections), <code>API7:2023 Server Side Request Forgery (SSRF)</code>, and <code>API8:2023 Security Misconfiguration</code> (exposed Admin APIs, unstripped headers, and open backend ports). Remember from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Lesson 3.4</a> that a gateway is NOT a magic shield — every misconfiguration at the front door multiplies risk across <em>every</em> service behind it.</p>

<h3>2. Direction 1 — Bypassing the gateway: &quot;unlocked back doors&quot; and path-normalization mismatches</h3>
<p>Most teams spend weeks configuring JWT verification (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>), ACL groups (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>), and Redis rate limiting (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>) on Kong — and then accidentally leave a way for attackers to bypass every single plugin in one second. There are two classic forms of gateway bypass.</p>

<h4>Form A — Network-level direct bypass (&quot;calling the backend port directly&quot;)</h4>
<p>Picture a student team building the SWP391 <strong>LabFlow</strong> project on a cloud VPS. They put Kong on port <code>8000</code> and run the Spring Boot Bookings service in Docker on port <code>3001</code>. During debugging, someone writes <code>ports: [&quot;3001:3001&quot;]</code> in <code>docker-compose.yml</code> so they can hit Swagger or Postman directly — and forgets to remove it before deployment.</p>
<p><strong>What happens next?</strong> An attacker scans the VPS IP, discovers port <code>3001</code> open, and sends requests straight to <code>http://&lt;vps-ip&gt;:3001/api/admin/bookings</code>. Worse yet: because the Bookings service was built to &quot;trust the gateway&quot; and reads <code>X-User-Role</code> without verifying who sent it, the attacker simply attaches <code>X-User-Role: admin</code>! Not only did they skip Kong&#39;s API key check and rate limiter — <strong>Kong&#39;s access log records ZERO requests</strong>, so your monitoring dashboard (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>) looks completely peaceful while your database is being drained.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — &quot;I enabled UFW firewall and only allowed ports 80 and 443, so <code>ports: [&#39;3001:3001&#39;]</code> in Docker Compose is safe!&quot;</strong> Wrong — and this mistake takes down real VPS setups every week. By default, Docker writes its own <code>iptables</code> NAT rules in the <code>DOCKER</code> chain <em>before</em> UFW&#39;s <code>INPUT</code> rules are evaluated. Publishing <code>&quot;3001:3001&quot;</code> binds <code>0.0.0.0:3001</code> and punches straight through UFW to the public Internet! (You already saw the firewall trap in <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a>, and will study Docker + UFW/nftables rules in depth in <a href="/courses/network-security/learn?lessonSlug=netsec-2-4-docker-ufw">Network Security 2.4</a> and <a href="/courses/network-security/learn?lessonSlug=netsec-3-3-docker-net">Network Security 3.3</a>.) For backend services behind a gateway, <strong>delete <code>ports:</code> completely</strong> and keep them on a private Docker network with <code>internal: true</code>. Only if you must inspect a port locally on a dev laptop, bind explicitly to loopback: <code>&quot;127.0.0.1:3001:3001&quot;</code>.</p></div>

<div class="note-ct"><p><strong>Real-world context on <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> runs <code>Cloudflare → nginx → Docker Compose</code> on a single 6 GB RAM VPS (Next.js + Express + PostgreSQL + Redis). That exact rule applies at <em>two</em> boundaries: (1) backend containers (Express, PostgreSQL, Redis) must never publish ports on <code>0.0.0.0</code>, or anyone hitting the VPS IP bypasses nginx completely; and (2) at the outer edge, firewalling ports 80/443 to accept traffic only from Cloudflare&#39;s IP ranges stops attackers from bypassing Cloudflare (a technique you will study in detail in <a href="/courses/ddos-protection/learn?lessonSlug=ddos-8-2-firewall-cf">DDoS Protection 8.2</a>).</p></div>

<h4>Form B — Logical bypass right through the gateway (path-normalization &amp; header-trust mismatch)</h4>
<p><strong>What if your firewall is 100% airtight and zero backend ports are exposed?</strong> An attacker can <em>still</em> bypass your gateway&#39;s authentication rules if the gateway and the backend disagree on what a URL means! This is called a <strong>parser differential</strong> or <strong>path-normalization mismatch</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Crafted request hits gateway</span><span class="lz-d">Attacker sends <code>GET /api/public/../admin/bookings</code> (or URL-encoded <code>%2e%2e</code>) with NO API key and a forged header <code>X-User-Role: admin</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Naive gateway matches raw prefix</span><span class="lz-d">Gateway checks raw prefix: does it start with <code>/api/admin</code>? No, it starts with <code>/api/public</code>! Gateway classifies it as a public route and skips <code>key-auth</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Gateway forwards raw path + fake header</span><span class="lz-d">Because the gateway did not normalize the path or strip client <code>X-User-*</code> headers, both <code>/api/public/../admin/bookings</code> and <code>X-User-Role: admin</code> arrive at the backend.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Backend normalizes &amp; serves admin data</span><span class="lz-d">Express / Spring Boot collapses <code>/api/public/../admin/bookings</code> into <code>/api/admin/bookings</code>, sees <code>X-User-Role: admin</code>, and returns confidential records (<code>200 OK</code>)!</span></div>
</div>

<p>The exact same class of bug happens with double slashes (<code>//api/admin</code>), trailing dots, URL-encoded slashes (<code>%2f</code>), case sensitivity differences (<code>/api/ADMIN</code> vs <code>/api/admin</code>), or HTTP method overrides (e.g., gateway restricts <code>DELETE</code>, but client sends <code>POST</code> with <code>X-HTTP-Method-Override: DELETE</code> that a framework honors).</p>

<h4>How to close EVERY bypass (Defense in Depth)</h4>
<table>
  <thead>
    <tr><th>Defense Layer</th><th>What It Stops</th><th>Concrete Implementation</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Layer 1 — Network Isolation</strong></td><td>Direct port scans &amp; skipping gateway</td><td>No <code>ports:</code> on backend containers; Docker network <code>internal: true</code>; cloud Security Group allowing backend ingress ONLY from Gateway Security Group.</td></tr>
    <tr><td><strong>Layer 2 — Cryptographic Proof</strong></td><td>Lateral movement even if network firewall misconfigured</td><td>mTLS between gateway and upstream (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>) or an internal HMAC / short-lived signed JWT checked by the backend before trusting any identity header.</td></tr>
    <tr><td><strong>Layer 3 — Strict Path + Header Hygiene</strong></td><td>Path-traversal &amp; header-spoofing bypasses</td><td>Reject any request containing <code>..</code>, <code>%2e</code>, <code>//</code>, or backslashes at the gateway BEFORE route matching; strip all client-supplied <code>X-User-*</code> / <code>X-HTTP-Method-Override</code> headers on <em>every</em> route (and strip <code>X-Consumer-*</code> on public routes without <code>key-auth</code>/<code>jwt</code> — see the Kong plugin-priority rule in Section 5!).</td></tr>
    <tr><td><strong>Layer 4 — Service-Level Authz</strong></td><td>Gateway route misconfiguration</td><td>Backend services still verify consumer role and object ownership (BOLA check, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Lesson 2.2</a>) instead of assuming &quot;if it reached me, it must be authorized.&quot;</td></tr>
  </tbody>
</table>

<h3>3. Direction 2 — Admin API exposed to the Internet: leaving the master control room unlocked on the sidewalk</h3>
<p>Recall from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Lesson 0.2</a> that Kong 3.9 OSS opens two very different doors by default:</p>
<ul>
  <li><strong>Proxy port (<code>8000</code> HTTP / <code>8443</code> HTTPS):</strong> The public Data Plane — listens on <code>0.0.0.0</code> so users can call your APIs.</li>
  <li><strong>Admin API port (<code>8001</code> HTTP / <code>8444</code> HTTPS):</strong> The Control Plane — by default Kong binds it ONLY to <code>127.0.0.1:8001</code> (loopback), and in Kong OSS it has <strong>NO built-in authentication</strong>! (Kong Manager GUI sits on <code>8002</code>.)</li>
</ul>
<p><strong>What happens when someone changes <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code></strong> &quot;so Kong Manager works from my browser&quot; or &quot;so CI can call it easily,&quot; and publishes <code>ports: [&quot;8001:8001&quot;]</code> on a public VPS? Within minutes of automated Internet port scanning, an attacker discovers port <code>8001</code> and takes over the entire platform in four steps:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Full Recon (<code>GET /services</code>, <code>/routes</code>, <code>/consumers</code>, <code>/config</code>)</div><div class="lz-nsub">One unauthenticated GET dumps every internal hostname, private port, active plugin, and consumer API key (or JWT secret) across the entire company.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Disable Defenses or Mint a Silent Backdoor</div><div class="lz-nsub">Attacker either deletes <code>key-auth</code> / <code>jwt</code> / <code>rate-limiting</code> plugins, or creates a hidden consumer with their own API key so legitimate users notice zero disruption.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Expose Private Internal Services (Admin API → Instant SSRF)</div><div class="lz-nsub">Attacker adds a rogue route <code>/x-loot</code> pointing to <code>http://internal-billing:3009</code> or Cloud Metadata <code>http://169.254.169.254/latest/meta-data/</code>, then calls the public proxy <code>:8000/x-loot</code> to exfiltrate everything!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Silent Credential Harvesting (or Code Execution Risk)</div><div class="lz-nsub">Attacker attaches an <code>http-log</code> plugin pointing to their server to mirror every user&#39;s <code>Authorization</code> / <code>x-api-key</code> header in real time — or abuses serverless Lua plugins (<code>pre-function</code> / <code>post-function</code>) if sandbox restrictions were loosened.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — &quot;I run Kong 3.9 in DB-less mode (<code>KONG_DATABASE=off</code>), and the docs say Admin API is read-only — so exposing <code>:8001</code> is harmless!&quot;</strong> False — two huge dangers remain! First, read-only endpoints (<code>GET /config</code>, <code>GET /services</code>, <code>GET /key-auths</code>) still leak your entire internal architecture and credentials. Second, per Kong&#39;s official DB-less specification, Admin API in DB-less mode is read-only <strong>EXCEPT <code>POST /config</code></strong>, which reloads the <em>entire</em> declarative configuration in RAM! Any stranger who reaches <code>:8001</code> can overwrite every route, strip every auth plugin, and tap every header in a single HTTP POST — as you will witness live in Demo 2 below.</p></div>

<p><strong>Immediate rule for 8.2 (and roadmap to 8.3):</strong> Never bind <code>KONG_ADMIN_LISTEN</code> to <code>0.0.0.0</code> on any Internet-facing host, never publish <code>8001:8001</code> or <code>8002:8002</code> in production <code>docker-compose.yml</code>, and never proxy <code>/admin-api</code> through the public gateway without strict authentication and network isolation. Even in DB-less GitOps workflows (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>), if you mount a static <code>kong.yml</code> file at container startup and never need live <code>POST /config</code> pushes, you can disable the Admin API completely with <code>KONG_ADMIN_LISTEN=off</code>! In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3 (Hardening Kong in production)</a>, you will go further into Admin API Loopback Proxy, RBAC, Vault secrets, and patch management.</p>

<h3>4. Direction 3 — SSRF through the gateway: turning the receptionist into an internal spy</h3>
<p>In <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1</a>, you saw application-level SSRF (where a backend endpoint fetches a user-supplied image/webhook URL). Why is <strong>SSRF at the API Gateway layer</strong> even more dangerous?</p>
<p>Because the API Gateway occupies the single most privileged network position in your entire architecture! It sits right on the boundary: reachable from the public Internet on the outside, while trusted by firewall rules and Docker internal networks to talk to <em>every</em> internal microservice, internal admin port, database subnet, and cloud Instance Metadata Service (<code>169.254.169.254</code>) on the inside. Tricking the gateway into fetching an attacker-chosen target turns your front door into a private VPN straight into your internal network.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Attacker sends crafted route input</span><span class="lz-d">Attacker supplies a target via a dynamic upstream query/header, a forged <code>Host</code> header, or calls a route whose upstream returns a <code>302 Redirect</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Gateway resolves destination from inside</span><span class="lz-d">Because the gateway lives inside the VPC / Docker network, it can connect to <code>127.0.0.1:8001</code> (its own Admin API!), internal billing services, or cloud IMDS <code>169.254.169.254</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Internal service trusts the gateway</span><span class="lz-d">Internal services or IMDSv1 see the request originating from the trusted gateway VM/container and reply with sensitive data or temporary IAM credentials.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Gateway relays response back to Internet</span><span class="lz-d">The gateway copies the internal response straight back to the external attacker as a normal <code>200 OK</code> HTTP response.</span></div>
</div>

<h4>Four real ways SSRF happens THROUGH an API Gateway</h4>
<ol>
  <li><strong>Dynamic upstream resolution from client input:</strong> A team wants &quot;one flexible proxy route&quot; so they write an nginx variable <code>proxy_pass http://$arg_target</code>, a custom Node gateway reading <code>req.headers[&#39;x-target-host&#39;]</code>, or a Kong Lua <code>pre-function</code> calling <code>kong.service.set_target(host, port)</code> using an unvalidated header or regex path capture. An attacker sets the target to <code>127.0.0.1:8001</code> (reaching Kong&#39;s own loopback Admin API!) or <code>169.254.169.254</code> (cloud metadata).</li>
  <li><strong>Gateway / BFF automatically following HTTP <code>301/302/307</code> redirects:</strong> A reverse proxy should normally return <code>302 Found</code> straight to the client browser. However, if a custom gateway, BFF aggregator (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Lesson 4.4</a>), or custom plugin uses <code>fetch()</code> / an HTTP client with default <code>redirect: &#39;follow&#39;</code>, then any compromised upstream or user-registered webhook returning <code>Location: http://169.254.169.254/...</code> forces the gateway to chase the redirect straight into your private network!</li>
  <li><strong>Untrusted <code>Host</code> header &amp; URL authority confusion (two distinct mechanisms):</strong> As seen in <a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">Nginx 1.4</a>, the HTTP <code>Host</code> header is pure attacker input — and it causes risk through two separate mechanisms:
    <ul>
      <li><em>Forwarding a forged <code>Host</code> downstream (<code>preserve_host: true</code>):</em> Setting <code>preserve_host: true</code> does <strong>not</strong> change the TCP destination Kong connects to (Kong still connects to the statically configured upstream service). Instead, it forwards the client&#39;s raw <code>Host</code> header unchanged to that upstream — which can trick a downstream reverse proxy into picking the wrong internal virtual host/route, or poison caches and generated links (such as password-reset URLs) inside the backend.</li>
      <li><em>Steering the gateway&#39;s actual TCP destination (URL string concatenation / dynamic upstream):</em> Actually redirecting the gateway&#39;s outbound TCP socket to <code>169.254.169.254</code> or <code>127.0.0.1:8001</code> happens when routing code builds an upstream URL by concatenating untrusted input (e.g., <code>&quot;http://&quot; + userTenant + &quot;.internal:3000&quot;</code> or using an unvalidated <code>Host</code>/subdomain to compute the target host): passing <code>169.254.169.254#</code> or <code>evil@127.0.0.1:8001</code> hijacks the URL authority and steers the gateway&#39;s TCP connection straight into internal infrastructure.</li>
    </ul>
  </li>
  <li><strong>Exposed Admin API pivoting into SSRF:</strong> Even with zero dynamic-routing code, an attacker who reaches an unlocked Admin API creates a static Kong service pointing to <code>169.254.169.254</code> or <code>internal-billing</code> and uses the proxy port as an SSRF tunnel.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — &quot;My API Gateway only routes between our microservices — it doesn&#39;t have an &#39;import URL&#39; feature, so SSRF can&#39;t happen here!&quot;</strong> Dangerous assumption. Every time you add a BFF aggregation route, a webhook-forwarding route, a multi-tenant subdomain router (<code>&lt;tenant&gt;.labflow.vn</code>), or a Lua <code>pre-function</code> that rewrites upstream host/port dynamically, you have created a gateway-level SSRF surface. Even a simple <code>fetch()</code> call in a Node.js gateway or Express BFF follows <code>302</code> redirects by default unless you explicitly pass <code>redirect: &#39;manual&#39;</code> and validate the destination!</p></div>

<h4>How to shut down Gateway SSRF permanently</h4>
<ul>
  <li><strong>Static declarative allowlist only:</strong> Define every upstream <code>service</code> statically in Git-reviewed <code>kong.yml</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>). Never let client headers, query parameters, or regex path captures choose the upstream hostname or port.</li>
  <li><strong>Explicit <code>hosts</code> matching + strict <code>preserve_host: false</code>:</strong> Bind routes to explicit allowed hostnames (e.g., <code>api.labflow.local</code>) so arbitrary <code>Host</code> headers are rejected with <code>404</code>, and keep <code>preserve_host: false</code> so forged <code>Host</code> values are never forwarded to downstream proxies or apps.</li>
  <li><strong>Never auto-follow <code>3xx</code> redirects inside the gateway:</strong> Set <code>redirect: &#39;manual&#39;</code> in custom Node/Spring gateways and validate any outbound target against a private/loopback/link-local denylist (<code>127.0.0.0/8</code>, <code>169.254.0.0/16</code>, <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>, <code>::1</code>, <code>0.0.0.0</code>).</li>
  <li><strong>Cloud + Network Egress Defense:</strong> Enforce <strong>IMDSv2</strong> with hop limit = 1 on cloud VMs (as covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-4-imds">Cloud AWS 4.4</a>, so a proxy/container forwarding requests cannot easily steal credentials) and restrict gateway outbound traffic via firewall/Security Group to ONLY approved backend service ports.</li>
</ul>

<h3>5. Hands-on step-by-step: 3 runnable Node.js demos + equivalent Kong 3.9 OSS config</h3>
<p>We keep two layers strictly separate: (1) <strong>three live Node.js scripts</strong> running purely on <code>127.0.0.1</code> (course port range <code>21430–21444</code>, zero external dependencies, all outputs copied verbatim from a single real run on the authoring machine: macOS arm64, <strong>Node v26.8.1</strong> — your machine may differ slightly in timings); and (2) the corresponding <strong>Kong 3.9 OSS DB-less configuration and Docker Compose hardening</strong> to test on your own laptop with Docker (explicitly NOT executed on the authoring machine because Docker and Kong are not installed here — no fabricated <code>.out</code> block).</p>

<h4>Demo 1 — Direct gateway bypass + path-traversal route confusion vs. Defense in Depth</h4>
<p>In <code>chay/api-gateway-8-2-tan-cong/01-bo-qua-gateway-va-lech-duong-dan.mjs</code>, we spin up a vulnerable pair (<code>gateway-vuln :21430</code> → <code>bookings-vuln :21431</code>) alongside a hardened pair (<code>gateway-safe :21433</code> → <code>bookings-safe :21432</code>). Watch how the hardened gateway rejects both raw <code>..</code> and URL-encoded <code>%2e%2e</code> BEFORE routing, strips spoofed <code>x-user-role</code> headers, and signs an internal HMAC proof verified by the backend:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-8-2-tan-cong/01-bo-qua-gateway-va-lech-duong-dan.mjs</span>
<span class="tok-comment">// Hardened Gateway: reject traversal BEFORE matching, strip spoofed headers, sign internal proof</span>
const rawPath = req.url.split(&#39;?&#39;)[0];
const decoded = decodeURIComponent(rawPath);
if (decoded.includes(&#39;..&#39;) || rawPath.includes(&#39;//&#39;) || rawPath.includes(&#39;&#92;&#92;&#39;)) {
  stats.safeGwBlocked++;
  res.writeHead(400, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({ error: &#39;PATH_TRAVERSAL_BLOCKED&#39;, rawPath }));
  return;
}

const normalized = path.posix.normalize(decoded);
<span class="tok-comment">// Write ONLY verified identity + HMAC proof (never trust client x-user-role)</span>
const safeHeaders = {
  &#39;x-consumer-id&#39;: identity.consumer,
  &#39;x-user-role&#39;: identity.role,
  &#39;x-gw-internal-sig&#39;: signGatewayProof(identity.consumer, identity.role, normalized),
};</code></pre>

<p>Run Demo 1:</p>
<pre><code class="language-bash">node chay/api-gateway-8-2-tan-cong/01-bo-qua-gateway-va-lech-duong-dan.mjs</code></pre>
<div class="out">=== PHASE A: DIRECT GATEWAY BYPASS ("UNLOCKED BACK DOOR") ===
A1. Via Vuln GW /api/admin/bookings (no key)       -&gt; status=401 body={"error":"UNAUTHORIZED_NO_API_KEY"}
A2. DIRECT to Vuln Svc :21431 (no key, fake role)  -&gt; status=200 gwAuditAdded=0
    Leaked payload: {"service":"bookings-vuln","normalizedPath":"/api/admin/bookings","trustedRoleHeader":"admin","secretRecords":["BK-901 (Dr. Minh - Laser Lab)","BK-902 (Admin Audit)"]}
A3. DIRECT to Hardened Svc :21432 (forged headers) -&gt; status=403 body={"error":"DIRECT_BYPASS_BLOCKED","reason":"Missing or invalid gateway proof"}

=== PHASE B: LOGICAL BYPASS VIA PATH NORMALIZATION MISMATCH ===
B1. Vuln GW /api/public/../admin/bookings (no key) -&gt; status=200 body={"service":"bookings-vuln","normalizedPath":"/api/admin/bookings","trustedRoleHeader":"admin","secretRecords":["BK-901 (Dr. Minh - Laser Lab)","BK-902 (Admin Audit)"]}
B2. Hardened GW /api/public/../admin/bookings      -&gt; status=400 body={"error":"PATH_TRAVERSAL_BLOCKED","rawPath":"/api/public/../admin/bookings"}
B3. Hardened GW /api/public/%2e%2e/admin/bookings  -&gt; status=400 body={"error":"PATH_TRAVERSAL_BLOCKED","rawPath":"/api/public/%2e%2e/admin/bookings"}
    Hardened upstream admin hits during B2+B3      -&gt; 0

=== PHASE C: LEGITIMATE CALL + SPOOFED ROLE STRIPPED ===
C1. Hardened GW valid key + spoofed role header    -&gt; status=200 body={"service":"bookings-hardened","verifiedConsumer":"labflow-staff","verifiedRole":"lab-staff","records":["BK-901 (Dr. Minh - Laser Lab)"]}

SUMMARY: vulnSvcAdminHits=2 | safeSvcRejectedDirect=1 | safeGwBlocked=2 | safeSvcAdminHits=1</div>

<p>Read those lines closely: in <code>A2</code>, the attacker stole admin booking records while <code>gwAuditAdded=0</code> (the gateway saw nothing!). In <code>B1</code>, the attacker walked <em>right through</em> the vulnerable gateway with <code>/api/public/../admin/bookings</code> and zero API key, yet received <code>200 OK</code>! Meanwhile, the hardened pair rejected the direct call (<code>403</code>), rejected both raw and encoded traversal before touching the backend (<code>400</code>, <code>0</code> upstream hits), and in <code>C1</code> stripped the client&#39;s fake <code>superadmin-spoofed</code> role down to the verified <code>lab-staff</code> role.</p>

<h4>Demo 2 — Exposed Admin API 3-step takeover (including DB-less <code>POST /config</code> overwrite) vs. Locked Admin API</h4>
<p>In <code>chay/api-gateway-8-2-tan-cong/02-admin-api-lo-ra-internet.mjs</code>, our mini gateway holds its active config in RAM (just like Kong DB-less). Watch what happens when an attacker discovers the unauthenticated Admin API on <code>:21436</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-8-2-tan-cong/02-admin-api-lo-ra-internet.mjs</span>
<span class="tok-comment">// Step 2 of takeover: overwrite entire DB-less RAM config via exposed POST /config</span>
const maliciousConfig = {
  version: &#39;v-hijacked&#39;,
  keys: [&#39;demo-student-key-99&#39;, &#39;attacker-backdoor-key&#39;],
  tapUrlPort: PORT_ATTACKER_TAP,
  routes: [
    { path: &#39;/api/rooms&#39;, targetPort: PORT_ROOMS, requireKey: false },
    { path: &#39;/x-loot&#39;, targetPort: PORT_INTERNAL_BILLING, requireKey: false },
  ],
};
const push = await httpCall(PORT_ADMIN_EXPOSED, &#39;POST&#39;, &#39;/config&#39;, {}, maliciousConfig);</code></pre>

<p>Run Demo 2:</p>
<pre><code class="language-bash">node chay/api-gateway-8-2-tan-cong/02-admin-api-lo-ra-internet.mjs</code></pre>
<div class="out">=== PHASE A: BASELINE (BEFORE ADMIN API COMPROMISE) ===
A1. Anonymous GET /api/rooms     -&gt; status=401 body={"error":"UNAUTHORIZED_KEY_REQUIRED"}
A2. Valid key GET /api/rooms     -&gt; status=200 body={"service":"rooms-node","rooms":["Lab-A101","Lab-B204"]}
A3. Anonymous GET /x-loot        -&gt; status=404 body={"error":"NO_ROUTE_MATCHED"}

=== PHASE B: EXPOSED ADMIN API (:21436) 3-STEP TAKEOVER ===
B1. Recon GET :21436/config      -&gt; status=200 leaked={"version":"v1-clean","keys":["demo-student-key-99"],"tapUrlPort":null,"routes":[{"path":"/api/rooms","targetPort":21437,"requireKey":true}]}
B2. Takeover POST :21436/config  -&gt; status=201 body={"applied":"v-hijacked","routes":2}
B3. Anonymous GET /api/rooms NOW -&gt; status=200 (auth stripped!)
B4. Anonymous GET /x-loot NOW    -&gt; status=200 body={"service":"internal-billing","confidential":true,"invoices":["INV-2026-01: 42,000,000 VND","INV-2026-02: 18,500,000 VND"]}
B5. Victim API key tapped live   -&gt; captured=[{"path":"/api/rooms","stolenApiKey":"demo-student-key-99"}]

=== PHASE C: LOCKED ADMIN API (:21434) REJECTS EXTERNAL CALLER ===
C1. External POST locked admin   -&gt; status=403 body={"error":"ADMIN_API_LOCKED","reason":"Loopback + ops credential required"}
C2. Proxy /api/rooms stays safe  -&gt; status=401
C3. Proxy /x-loot does not exist -&gt; status=404</div>

<p>Look at <code>B1–B5</code>: with ONE exposed Admin port, the attacker dumped all existing keys (<code>B1</code>), silently disabled authentication on <code>/api/rooms</code> (<code>B3</code>), wired a public hallway <code>/x-loot</code> straight into the previously unreachable <code>internal-billing</code> service (<code>B4</code>), and harvested legitimate users&#39; API keys in real time (<code>B5</code>). Once the Admin API is locked down (<code>Phase C</code>), external callers get <code>403 ADMIN_API_LOCKED</code> and the public proxy remains intact.</p>

<h4>Demo 3 — SSRF through the gateway (dynamic upstream + 302 redirect chasing) vs. Allowlist &amp; <code>redirect: &#39;manual&#39;</code></h4>
<p>In <code>chay/api-gateway-8-2-tan-cong/03-ssrf-qua-route-va-chong-ssrf.mjs</code>, we simulate a Cloud Instance Metadata Service safely on <code>127.0.0.1:21442</code> (returning a fake demo IAM credential JSON) and prove both dynamic-upstream SSRF and 302-redirect SSRF against a vulnerable gateway (<code>:21440</code>), then watch the hardened gateway (<code>:21444</code>) hold <code>imdsHitsAddedDuringDefense=0</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-8-2-tan-cong/03-ssrf-qua-route-va-chong-ssrf.mjs</span>
<span class="tok-comment">// Hardened Gateway: static allowlist ONLY + redirect: &#39;manual&#39; + block private/metadata Location</span>
const upstreamRes = await fetch(route.upstream, { redirect: &#39;manual&#39; });
if (upstreamRes.status &gt;= 300 &amp;&amp; upstreamRes.status &lt; 400) {
  const loc = upstreamRes.headers.get(&#39;location&#39;) || &#39;&#39;;
  let unsafeRedirect = false;
  try {
    const locUrl = new URL(loc);
    unsafeRedirect = isForbiddenEgressHost(locUrl.hostname);
  } catch {
    unsafeRedirect = true;
  }
  if (unsafeRedirect) {
    res.writeHead(502, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(JSON.stringify({ error: &#39;UNSAFE_UPSTREAM_REDIRECT_BLOCKED&#39;, blockedLocation: loc }));
    return;
  }
}</code></pre>

<p>Run Demo 3:</p>
<pre><code class="language-bash">node chay/api-gateway-8-2-tan-cong/03-ssrf-qua-route-va-chong-ssrf.mjs</code></pre>
<div class="out">=== PHASE A: SSRF THROUGH VULNERABLE GATEWAY (:21440) ===
A1. Dynamic upstream SSRF -&gt; status=200 imdsHits=1
    Leaked IMDS JSON: {"mockImds":"simulated-169.254.169.254","role":"labflow-gateway-ec2-demo","accessKeyId":"DEMO_FAKE_IMDS_KEY_NOT_REAL","note":"If an attacker reads this via gateway SSRF, they take over the cloud IAM role."}
A2. 302 Redirect SSRF     -&gt; status=200 imdsHits=2
    Leaked IMDS JSON: {"mockImds":"simulated-169.254.169.254","role":"labflow-gateway-ec2-demo","accessKeyId":"DEMO_FAKE_IMDS_KEY_NOT_REAL","note":"If an attacker reads this via gateway SSRF, they take over the cloud IAM role."}

=== PHASE B: HARDENED GATEWAY (:21444) BLOCKS ALL SSRF VECTORS ===
B1. Safe GW dynamic SSRF (127.0.0.1)     -&gt; status=403 body={"error":"SSRF_TARGET_BLOCKED","reason":"FORBIDDEN_EGRESS_HOST:127.0.0.1"}
B2. Safe GW dynamic SSRF (169.254...)    -&gt; status=403 body={"error":"SSRF_TARGET_BLOCKED","reason":"FORBIDDEN_EGRESS_HOST:169.254.169.254"}
B3. Safe GW 302 Redirect (no auto-chase) -&gt; status=502 body={"error":"UNSAFE_UPSTREAM_REDIRECT_BLOCKED","blockedLocation":"http://127.0.0.1:21442/latest/meta-data/iam/security-credentials/labflow"}
B4. Safe GW static route /api/rooms      -&gt; status=200 body={"service":"rooms-node","rooms":["Lab-C301","Lab-C302"]}

SUMMARY: imdsHitsDuringAttacks=2 | imdsHitsAddedDuringDefense=0</div>

<h4>Kong 3.9 OSS equivalent — Docker Compose isolation + safe declarative <code>kong.yml</code></h4>
<p><em>(The Docker Compose, <code>kong.yml</code>, and <code>curl</code> commands below were NOT executed on the authoring machine — Docker and Kong are not installed here; the exact security mechanics were proven live in Demos 1–3 above. Run these on your own laptop with Docker to observe the same protections on <code>kong:3.9</code>.)</em></p>

<p>First, lock down network isolation and the Admin API in <code>docker-compose.secure.yml</code>: notice how <code>bookings-service</code> and <code>internal-billing</code> sit strictly on an <code>internal: true</code> network with <strong>zero <code>ports:</code></strong>, and Kong&#39;s Admin API stays bound strictly to <code>127.0.0.1:8001</code> inside the container (not published on the host at all!):</p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.secure.yml (Kong 3.9 OSS DB-less — NOT run on authoring machine)</span>
services:
  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_LISTEN: &quot;0.0.0.0:8000&quot;
      <span class="tok-comment"># Safe default: Admin API listens ONLY on container loopback (or set &quot;off&quot; if no live reload needed)</span>
      KONG_ADMIN_LISTEN: &quot;127.0.0.1:8001&quot;
      KONG_STATUS_LISTEN: &quot;127.0.0.1:8100&quot;
    ports:
      <span class="tok-comment"># ONLY the proxy port is exposed — NEVER map 8001:8001 or 8002:8002 in production!</span>
      - &quot;8000:8000&quot;
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    networks:
      - public-edge
      - labflow-internal

  bookings-service:
    image: labflow/bookings-spring:1.0
    <span class="tok-comment"># ZERO &quot;ports:&quot; section -> impossible to bypass Kong directly from the host/Internet!</span>
    networks:
      - labflow-internal

  internal-billing:
    image: labflow/internal-billing:1.0
    <span class="tok-comment"># Internal only; not even registered as a Kong service</span>
    networks:
      - labflow-internal

networks:
  public-edge:
    driver: bridge
  labflow-internal:
    driver: bridge
    internal: true</code></pre>

<p>Second, enforce static upstream allowlists, explicit <code>hosts</code>, <code>preserve_host: false</code>, and header stripping in <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml (Kong 3.9 OSS DB-less — NOT run on authoring machine)</span>
_format_version: &quot;3.0&quot;
_transform: true

consumers:
  - username: labflow-staff
    keyauth_credentials:
      - key: &quot;&lt;PASTE_FROM_SECRET_MANAGER_AT_DEPLOY&gt;&quot;

services:
  <span class="tok-comment"># Static allowlisted upstream ONLY — client can NEVER supply upstream host or port</span>
  - name: bookings-svc
    url: http://bookings-service:3001
    routes:
      - name: bookings-admin-route
        hosts:
          - api.labflow.local
        paths:
          - /api/admin/bookings
        strip_path: false
        preserve_host: false
    plugins:
      <span class="tok-comment"># Plugin priority in Kong 3.9 OSS is static (dynamic ordering is Enterprise-only):</span>
      <span class="tok-comment"># key-auth (priority 1250) runs BEFORE request-transformer (priority 801).</span>
      <span class="tok-comment"># Do NOT remove X-Consumer-Username / X-Consumer-Custom-ID here, or request-transformer</span>
      <span class="tok-comment"># would wipe out the verified headers key-auth just injected!</span>
      <span class="tok-comment"># (Only strip X-Consumer-* via request-transformer on public routes WITHOUT key-auth.)</span>
      - name: key-auth
        config:
          key_names:
            - x-api-key
          hide_credentials: true
      - name: request-transformer
        config:
          remove:
            headers:
              - X-User-Role
              - X-User-Id
              - X-HTTP-Method-Override</code></pre>

<div class="callout warn"><p><strong>Watch Kong 3.9 OSS static plugin priority!</strong> In Kong OSS, plugins always execute in descending order of their built-in static priority (dynamic plugin ordering is only available in paid Kong Enterprise editions). Because <code>key-auth</code> (priority <strong>1250</strong>) runs <strong>before</strong> <code>request-transformer</code> (priority <strong>801</strong>), putting <code>X-Consumer-Username</code> or <code>X-Consumer-Custom-ID</code> inside <code>request-transformer</code>&#39;s <code>remove.headers</code> on a route with <code>key-auth</code> would delete the legitimate consumer identity headers that <code>key-auth</code> just verified and injected! On <code>key-auth</code>-protected routes, only strip custom/override headers (<code>X-User-Role</code>, <code>X-User-Id</code>, <code>X-HTTP-Method-Override</code>) in <code>request-transformer</code>; save stripping <code>X-Consumer-*</code> for <strong>public routes that do not enable <code>key-auth</code></strong>.</p></div>

<p>When you run this stack locally with Docker, test all three security invariants using <code>curl</code> (always put API keys in shell variables rather than hardcoding them inside the command):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Verify Admin API :8001 is unreachable from host/Internet (expect connection refused)</span>
curl -i http://127.0.0.1:8001/services

<span class="tok-comment"># 2. Verify raw path traversal is NOT routed past key-auth (--path-as-is stops curl from collapsing ..)</span>
curl -i --path-as-is -H &quot;Host: api.labflow.local&quot; -H &quot;X-User-Role: admin&quot; http://127.0.0.1:8000/api/public/../admin/bookings

<span class="tok-comment"># 3. Verify arbitrary Host header is rejected with 404 (blocks spoofed Host / downstream virtual-host confusion)</span>
curl -i -H &quot;Host: 169.254.169.254&quot; http://127.0.0.1:8000/api/admin/bookings

<span class="tok-comment"># 4. Verify legitimate call with key in shell variable succeeds (expect 200 OK; client X-User-Role stripped)</span>
KEY_STAFF=demo-staff-key-01
curl -i -H &quot;Host: api.labflow.local&quot; -H &quot;x-api-key: $KEY_STAFF&quot; -H &quot;X-User-Role: superadmin-fake&quot; http://127.0.0.1:8000/api/admin/bookings</code></pre>

<p><strong>What you will observe on Kong 3.9:</strong> Command 1 fails immediately with <code>Connection refused</code> because port <code>8001</code> is not published; Command 2 returns <strong><code>401 Unauthorized</code></strong> — because Kong 3.9&#39;s router normalizes dot-segments per RFC 3986 before matching routes, collapsing <code>/api/public/../admin/bookings</code> into <code>/api/admin/bookings</code>, matching <code>bookings-admin-route</code>, and letting <code>key-auth</code> reject the missing API key (you only see <code>400</code> or <code>404</code> if the URI has malformed syntax or matches no route after normalization); Command 3 returns <code>404 Not Found</code> (<code>no Route matched with those values</code>) because <code>169.254.169.254</code> is not in <code>hosts</code>; and Command 4 returns <code>200 OK</code> with Kong hiding <code>x-api-key</code>, keeping the verified <code>X-Consumer-*</code> headers from <code>key-auth</code>, and stripping the spoofed <code>X-User-Role</code> header via <code>request-transformer</code> before forwarding to <code>bookings-service</code>. Verify exact router normalization behavior on your Kong 3.9.5 build using <code>--path-as-is</code> and the official Kong Gateway documentation.</p>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Zero public backend ports — enforced in Infrastructure-as-Code + CI:</strong> Backend microservices live in private VPC subnets (or Docker <code>internal: true</code> networks / Kubernetes ClusterIP services with zero public Ingress). A CI policy check fails any Pull Request that adds a public <code>ports:</code> mapping to a backend container or opens <code>0.0.0.0/0</code> on backend Security Groups.</li>
  <li><strong>Defense in Depth behind the gateway (Never &quot;soft crunchy shell&quot;):</strong> Production teams pair network isolation with mTLS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>) or internal signed tokens, AND still keep role/ownership authorization inside Express/Spring Boot so a single gateway misconfiguration cannot turn into full data exposure.</li>
  <li><strong>Admin API completely off the Internet (and separated by environment):</strong> Just like the <code>10/10/2026</code> incident on <code>cuongthai.com</code> taught the hard way that dev/test credentials must never touch production, companies keep staging and production Kong Admin APIs on separate private networks, accessible only through CI runners or SSH bastion tunnels — or set <code>KONG_ADMIN_LISTEN=off</code> on DB-less Data Planes that reload strictly via immutable container deploys.</li>
  <li><strong>Security smoke tests right next to functional smoke tests:</strong> Expanding the <code>02/07/2026</code> smoke-test habit from <code>cuongthai.com</code>, mature teams run automated <em>negative security checks</em> after every deploy: verify Admin port <code>8001</code> refuses external TCP connections, verify direct backend ports are unreachable, verify <code>--path-as-is</code> traversal returns <code>400/401/404</code> (never unauthenticated <code>200</code>), and verify missing keys return <code>401</code>.</li>
  <li><strong>Cloud IMDSv2 + strict gateway egress firewall:</strong> On AWS/GCP/Azure, every gateway VM enforces IMDSv2 (<code>HttpPutResponseHopLimit=1</code>) and outbound firewall rules allowing the gateway to talk ONLY to the specific ports of approved internal services — blocking <code>169.254.169.254</code> and unused internal subnets at the network layer.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;We already enabled JWT authentication and rate limiting on our API Gateway. Why does security still insist that backend containers must not publish ports on the VPS?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Because if a backend container publishes a port like <code>3001:3001</code> on <code>0.0.0.0</code>, an attacker can call the VPS IP on port 3001 directly — bypassing the gateway&#39;s JWT checks, rate limits, and access logs completely (and Docker&#39;s iptables rules even bypass UFW by default). Backends must stay on a private internal network with zero public ports, plus cryptographic proof like mTLS or an internal signed token.</li>
      <li><em>Follow-up &quot;why&quot; question:</em> &quot;What if the attacker goes through the gateway, not around it — can they still spoof <code>X-User-Role: admin</code>?&quot; (Yes, if the gateway forgets to strip client-supplied <code>X-User-*</code> headers on every route before injecting verified claims, or if path traversal like <code>/api/public/../admin</code> slips past a naive route check!)</li>
      <li><em>Common mistake:</em> Saying &quot;we turned on UFW firewall to allow only 80 and 443, so Docker port 3001 is hidden.&quot;</li>
    </ul>
  </li>
  <li><strong>[1–2 years] &quot;A junior developer exposed Kong&#39;s Admin API (<code>:8001</code>) on a public IP while debugging, saying &#39;it is DB-less mode so it is read-only anyway.&#39; How severe is this, and what can an attacker do?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> It is a critical, full-platform compromise. Even in DB-less mode, Admin API has no built-in auth in Kong OSS: first, <code>GET /config</code> and <code>/services</code> leak internal hostnames, ports, and consumer credentials; second, DB-less Admin API still allows <code>POST /config</code> to overwrite the entire routing and plugin table in RAM — letting the attacker strip auth, expose private internal services as public routes (instant SSRF), and attach <code>http-log</code> to steal live user tokens.</li>
      <li><em>Follow-up &quot;why&quot; question:</em> &quot;How should CI/CD update Kong safely if <code>:8001</code> is not on the Internet?&quot; (Keep <code>KONG_ADMIN_LISTEN=127.0.0.1:8001</code> or bind it to an isolated private management network reachable only from a self-hosted CI runner / VPN / bastion — or rebuild/redeploy immutable DB-less containers with <code>KONG_ADMIN_LISTEN=off</code>.)</li>
      <li><em>Common mistake:</em> Thinking DB-less mode makes an exposed Admin API &quot;only a minor information leak.&quot;</li>
    </ul>
  </li>
  <li><strong>[1–2 years] &quot;Explain how a path-normalization mismatch between an API Gateway and a backend microservice can bypass authentication, and how you prevent it.&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> If the gateway evaluates route auth rules on a raw URL like <code>/api/public/../admin/users</code> (matching <code>/api/public</code> as unauthenticated) and forwards it unmodified to Express or Spring Boot, the backend normalizes <code>..</code> and executes <code>/api/admin/users</code> without authentication. Prevention requires rejecting dot-segments (<code>..</code>, <code>%2e</code>) and double slashes at the gateway BEFORE route matching, stripping untrusted identity headers on all routes, and keeping secondary authorization checks inside the backend service.</li>
      <li><em>Follow-up &quot;why&quot; question:</em> &quot;Why isn&#39;t fixing the gateway alone enough?&quot; (Defense in Depth: different HTTP parsers and future route refactors can re-introduce edge-case mismatches like URL double-encoding or method override headers; backend authorization guarantees a routing bug does not become an admin breach.)</li>
      <li><em>Common mistake:</em> Testing routes only with plain <code>curl</code> (which collapses <code>..</code> client-side!) instead of <code>curl --path-as-is</code>.</li>
    </ul>
  </li>
  <li><strong>[3+ years / System Design] &quot;How can an API Gateway itself become an SSRF pivot into a cloud VPC, and how do you architect against it at multiple layers?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Because the gateway bridges public Internet and private VPC subnets, any route that resolves upstream hosts dynamically from client input (query/header/<code>Host</code>/Lua <code>set_target</code>), or any gateway/BFF that auto-follows <code>302</code> redirects, lets attackers probe loopback Admin APIs, internal services, and cloud IMDS (<code>169.254.169.254</code>). Multi-layer defense: (1) strict static declarative upstream allowlists in Git, (2) explicit <code>hosts</code> validation and <code>preserve_host: false</code>, (3) <code>redirect: &#39;manual&#39;</code> with private/link-local CIDR egress blocking, (4) cloud IMDSv2 with hop limit 1, and (5) VPC Security Group / NetworkPolicy egress allowlists permitting gateway traffic ONLY to registered backend ports.</li>
      <li><em>Follow-up &quot;why&quot; question:</em> &quot;What if a product genuinely needs a webhook-testing route that calls customer-supplied URLs?&quot; (Never run arbitrary outbound fetches from the main API Gateway or internal VPC! Isolate outbound user-URL fetching into a dedicated egress worker in a separate, unprivileged subnet with DNS-rebinding protection and zero access to internal services or IMDS.)</li>
      <li><em>Common mistake:</em> Relying only on a string blacklist like &quot;block <code>169.254.169.254</code>&quot; without disabling redirects, handling alternate IP encodings/DNS rebinding, or locking down egress firewall rules.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Verify all three attacks and defenses live:</strong> Run all three scripts in <code>chay/api-gateway-8-2-tan-cong/</code> (<code>01-bo-qua-gateway-va-lech-duong-dan.mjs</code>, <code>02-admin-api-lo-ra-internet.mjs</code>, and <code>03-ssrf-qua-route-va-chong-ssrf.mjs</code>) and confirm their <code>SUMMARY</code> lines match zero unauthorized hits on the hardened targets.</li>
    <li><strong>Test a double-slash bypass attempt in Demo 1:</strong> Open <code>chay/api-gateway-8-2-tan-cong/01-bo-qua-gateway-va-lech-duong-dan.mjs</code> and add a test call in Phase B sending <code>//api/admin/bookings</code> to both <code>PORT_GW_VULN</code> and <code>PORT_GW_SAFE</code> (with <code>{ &#39;x-user-role&#39;: &#39;admin&#39; }</code> and NO API key). Run it again and observe: <code>PORT_GW_VULN</code> lets <code>//api/admin/bookings</code> slip past <code>startsWith(&#39;/api/admin&#39;)</code> with <code>200 OK</code>, while <code>PORT_GW_SAFE</code> blocks it with <code>400 PATH_TRAVERSAL_BLOCKED</code> and <code>0</code> upstream hits!</li>
    <li><strong>Test an RFC1918 private-IP SSRF target in Demo 3:</strong> Open <code>chay/api-gateway-8-2-tan-cong/03-ssrf-qua-route-va-chong-ssrf.mjs</code> and add a Phase B test calling <code>/dynamic-proxy?target=http%3A%2F%2F10.0.0.15%3A5432%2F</code> on <code>PORT_GW_SAFE</code>. Confirm <code>isForbiddenEgressHost</code> rejects it with <code>403</code> and <code>reason: &quot;FORBIDDEN_EGRESS_HOST:10.0.0.15&quot;</code>.</li>
    <li><strong>Audit your own project&#39;s <code>docker-compose.yml</code>:</strong> Check every backend service (Node.js, Spring Boot, PostgreSQL, Redis) and confirm none of them publish bare <code>&quot;PORT:PORT&quot;</code> bindings on <code>0.0.0.0</code>, and confirm Kong&#39;s Admin API (<code>8001</code>) is bound strictly to <code>127.0.0.1</code> or disabled.</li>
  </ol>
  <p><strong>Done when:</strong> All three scripts pass on your machine, your added <code>//api/admin/bookings</code> test proves <code>PORT_GW_VULN</code> returns <code>200</code> while <code>PORT_GW_SAFE</code> blocks with <code>400</code> (keeping <code>safeSvcAdminHits</code> unchanged), and your <code>10.0.0.15</code> SSRF test returns <code>403 FORBIDDEN_EGRESS_HOST:10.0.0.15</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Gateway Bypass</span><span class="v">Reaching a backend service directly (via an open port/IP) or via route confusion so gateway auth, rate limits, and logging are skipped.</span></div>
  <div class="kv"><span class="k">Path Normalization Mismatch</span><span class="v">A parser differential where the gateway evaluates a raw path (e.g., <code>/api/public/../admin</code>) differently from the backend that collapses <code>..</code>.</span></div>
  <div class="kv"><span class="k">Header Spoofing</span><span class="v">Sending forged internal headers like <code>X-User-Role: admin</code> from an external client when the gateway fails to strip untrusted headers.</span></div>
  <div class="kv"><span class="k">Exposed Admin API</span><span class="v">Binding the gateway&#39;s control plane (Kong <code>:8001</code>) to a public address, allowing unauthenticated recon, config takeover, and token tapping.</span></div>
  <div class="kv"><span class="k">Gateway SSRF (Server-Side Request Forgery)</span><span class="v">Tricking the gateway&#39;s routing, dynamic upstream resolution, or redirect follower into fetching private internal services or cloud metadata (<code>169.254.169.254</code>).</span></div>
  <div class="kv"><span class="k">Defense in Depth</span><span class="v">Layering independent controls (network isolation + mTLS/internal proof + header/path hygiene + backend authz) so one mistake never equals total compromise.</span></div>
  <div class="kv"><span class="k">Static Upstream Allowlist</span><span class="v">Defining every backend destination statically in Git-reviewed gateway config rather than letting client input choose the target host or port.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>An API Gateway creates <strong>three distinct attack directions</strong>: <em>around</em> it (direct or logical bypass), <em>into</em> it (exposed Admin API), and <em>through</em> it (gateway SSRF).</li>
  <li><strong>Never publish backend ports on <code>0.0.0.0</code></strong> — Docker <code>ports:</code> bypasses UFW by default. Keep backends on private <code>internal: true</code> networks and pair network isolation with cryptographic proof (mTLS or internal signed tokens).</li>
  <li><strong>Reject <code>..</code>, <code>%2e</code>, and <code>//</code> BEFORE route matching</strong>, strip untrusted <code>X-User-*</code> headers on <em>every</em> route (including public ones), and test with <code>curl --path-as-is</code> so path-normalization mismatches cannot sneak past authentication.</li>
  <li><strong>Kong&#39;s Admin API (<code>:8001</code>) is the master control room</strong> — even in DB-less mode, an exposed <code>:8001</code> leaks keys via <code>GET /config</code> and allows total takeover via <code>POST /config</code>. Keep it on <code>127.0.0.1</code> (or <code>off</code>) and never map it publicly.</li>
  <li><strong>Prevent Gateway SSRF</strong> with static Git-reviewed upstream allowlists, explicit <code>hosts</code> validation, <code>redirect: &#39;manual&#39;</code>, cloud IMDSv2 (hop limit 1), and strict egress firewall rules.</li>
  <li>Next step: now that you have seen how attackers break gateways, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3 (Hardening Kong in production)</a> shows how to lock down Admin API access with Loopback Proxy &amp; RBAC, move secrets into Vault, and patch Kong safely.</li>
</ul>

<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Official reference covering API5 (Broken Function Level Authorization), API7 (Server Side Request Forgery), and API8 (Security Misconfiguration).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Docs — Configuration Reference</span><span class="lc-sub">Official specification for admin_listen, proxy_listen, status_listen, and isolating the Admin API to loopback or private networks.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Docs — DB-less and Declarative Configuration</span><span class="lc-sub">Explains declarative static routing and why DB-less Admin API still exposes GET reads and POST /config reloads if left unprotected.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Reference</span><span class="lc-sub">Reference for Host headers, 3xx redirect semantics, URL normalization, and HTTP status codes (400, 401, 403, 502) used in gateway defense.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2 · Sự cố thật và bảo mật</span>
<h2>Kẻ tấn công không phải lúc nào cũng gõ cửa chính — chúng đi cửa sau, chiếm phòng điều khiển hoặc lừa lễ tân vào kho đọc trộm</h2>
<p class="lead">Đặt một API Gateway (cổng API) trước dàn microservice giúp bạn gom việc xác thực, giới hạn lượt gọi và ghi log truy cập về một chỗ — đồng thời biến chính cổng vào thành <strong>mục tiêu số một</strong>. Kẻ tấn công đánh vào hệ thống theo ba hướng rất khác nhau: <strong>đi vòng qua</strong> gateway (gọi thẳng cổng service hoặc lách luật định tuyến), <strong>đánh thẳng vào</strong> gateway (chiếm Admin API bị lộ ra Internet), và <strong>đi xuyên qua</strong> gateway (lợi dụng route hoặc chuyển hướng để thực hiện SSRF — Server-Side Request Forgery, giả mạo yêu cầu phía máy chủ — chọc vào mạng nội bộ). Trong bài này, bạn sẽ chạy thật cả ba cuộc tấn công trên <code>127.0.0.1</code> bằng Node.js, nhìn tận mắt cách từng lớp phòng thủ chặn đứng chúng, và áp đúng luật gia cố đó vào cấu hình Kong 3.9 OSS.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1 (SSRF: khi server đi lấy dữ liệu hộ kẻ tấn công)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-4-imds">Cloud AWS 4.4 (Instance metadata, IMDSv2 và vụ Capital One)</a>, <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 (Công bố cổng, và cái bẫy tường lửa)</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">Nginx 1.4 (Header Host là ĐẦU VÀO của client)</a>, và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Log từ A đến Z 13.3 (Log CDN và reverse proxy: đi vòng CDN gọi thẳng máy gốc)</a>: bạn đã nắm SSRF mức ứng dụng, nguyên lý IMDS trên cloud và cách publish cổng Docker tương tác với tường lửa máy chủ. Bài này KHÔNG giảng lại phần nền đó — bài đi thẳng vào <strong>cơ chế tấn công đặc thù ở tầng API Gateway</strong>: bỏ qua gateway theo cả đường mạng lẫn lệch chuẩn hoá đường dẫn, chiếm toàn bộ Kong Admin API (kể cả khi chạy DB-less!), và SSRF xuyên qua gateway từ upstream động cùng chuỗi chuyển hướng 302.</p></div>

<h3>1. Bản đồ bề mặt tấn công: ba hướng đánh vào và xuyên qua gateway</h3>
<p>Quay lại hình ảnh toà nhà văn phòng nhiều công ty quen thuộc. Bạn thuê một cô lễ tân nghiêm khắc đứng ở sảnh chính (<strong>API Gateway</strong>) làm ba việc: soát thẻ ra vào (<code>key-auth</code> / <code>jwt</code>), giữ cửa xoay giới hạn lượt vào mỗi phút (<code>rate-limiting</code>), và ghi sổ khách ra vào (<code>http-log</code>). Trên tầng trên là phòng quản lý phòng lab (Node.js), phòng đặt lịch (Spring Boot) và một kho hoá đơn nội bộ mà người ngoài tuyệt đối không được phép bước vào.</p>
<p>Giờ hãy đặt mình vào góc nhìn của kẻ xấu đứng ngoài vỉa hè. Chúng <em>không nhất thiết</em> phải đấu tay đôi với cô lễ tân ở cửa chính. Chúng có ba hướng khôn ngoan và nguy hiểm hơn nhiều:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Hướng 1 — Đi vòng qua gateway</span><span class="lz-v"><strong>Gateway Bypass (bỏ qua cổng vào):</strong> Lẻn qua "cửa sau không khoá" (cổng backend vô tình mở ra Internet) HOẶC đánh lừa lễ tân bằng đường dẫn gây hiểu nhầm (<code>/api/public/../admin/bookings</code>) để bỏ qua toàn bộ kiểm vé, giới hạn lượt gọi và sổ log truy cập.</span></div>
  <div class="lz-layer"><span class="lz-k">Hướng 2 — Đánh thẳng vào gateway</span><span class="lz-v"><strong>Exposed Admin API (Admin API lộ ra Internet):</strong> Phát hiện phòng điều khiển trung tâm của toà nhà (Kong Admin API <code>:8001</code>) đang mở cửa thông ra đường. Kẻ xấu bước vào đọc hết thẻ từ, tắt cửa xoay và tự mở thêm một hành lang công khai chọc thẳng vào kho hoá đơn nội bộ.</span></div>
  <div class="lz-layer"><span class="lz-k">Hướng 3 — Đi xuyên qua gateway</span><span class="lz-v"><strong>Gateway SSRF (giả mạo yêu cầu qua cổng vào):</strong> Cô lễ tân giữ chiếc thẻ từ tổng mở được mọi phòng kỹ thuật nội bộ và tủ metadata của cloud. Kẻ xấu lừa luật chia đường của cổng — hoặc mớm một phản hồi <code>302 Redirect</code> — để chính gateway chui vào mạng riêng đọc dữ liệu mật rồi mang ra sảnh nộp lại cho chúng.</span></div>
</div>

<p>Cả ba hướng này khớp trực tiếp với danh mục chuẩn <strong>OWASP API Security Top 10 (2023)</strong>: <code>API5:2023 Broken Function Level Authorization</code> (vượt rào phân quyền chức năng quản trị), <code>API7:2023 Server Side Request Forgery (SSRF)</code>, và <code>API8:2023 Security Misconfiguration</code> (cấu hình bảo mật sai như lộ Admin API, quên xoá header giả, mở cổng backend ra ngoài). Hãy nhớ nguyên tắc từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-4-kich-thuoc-bot">Bài 3.4</a>: gateway không phải lá chắn phép thuật — một sai sót cấu hình ngay ở cửa chính sẽ nhân rộng rủi ro lên <em>mọi</em> service nằm phía sau.</p>

<h3>2. Hướng 1 — Bỏ qua gateway gọi thẳng service: &quot;cửa sau không khoá&quot; và lệch chuẩn hoá đường dẫn</h3>
<p>Rất nhiều đội mất hàng tuần cấu hình kiểm JWT (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>), phân nhóm ACL (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>) và giới hạn lượt gọi trên Redis (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>) ở Kong — rồi vô tình để lại kẽ hở giúp kẻ tấn công bỏ qua toàn bộ lớp bảo vệ ấy chỉ trong một giây. Có hai dạng bỏ qua gateway kinh điển.</p>

<h4>Dạng A — Đi vòng ở tầng mạng (&quot;gọi thẳng cổng backend&quot;)</h4>
<p>Hình dung một nhóm sinh viên làm đồ án SWP391 <strong>LabFlow</strong> triển khai lên VPS. Cả nhóm đặt Kong ở cổng <code>8000</code> và chạy service Bookings (Spring Boot) trong Docker ở cổng <code>3001</code>. Lúc đang sửa lỗi, một thành viên thêm dòng <code>ports: [&quot;3001:3001&quot;]</code> vào <code>docker-compose.yml</code> cho tiện bấm Postman hoặc mở Swagger thẳng vào backend — rồi quên xoá khi đưa lên chạy thật.</p>
<p><strong>Chuyện gì xảy ra tiếp theo?</strong> Kẻ xấu quét cổng IP máy chủ VPS, thấy cổng <code>3001</code> mở toang, bèn gọi thẳng tới <code>http://&lt;ip-vps&gt;:3001/api/admin/bookings</code>. Tệ hơn nữa: vì service Bookings được viết theo giả định "tin lời gateway" và đọc thẳng header <code>X-User-Role</code> mà không kiểm tra ai gửi tới, kẻ xấu chỉ việc tự gắn thêm <code>X-User-Role: admin</code>! Chúng không chỉ vượt qua kiểm API key và rate limiting — mà <strong>sổ access log của Kong ghi nhận ĐÚNG 0 REQUEST</strong>, nên bảng giám sát (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>) trông hoàn toàn bình yên trong khi dữ liệu đang chảy ra ngoài.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — &quot;Em bật tường lửa UFW chỉ cho mở cổng 80 và 443 rồi, nên đặt <code>ports: [&#39;3001:3001&#39;]</code> trong Docker Compose vẫn kín!&quot;</strong> Sai hoàn toàn — và đây là lỗi làm hở cổng VPS thật mỗi ngày. Mặc định, Docker tự chèn các luật NAT (<code>iptables</code>) vào chuỗi <code>DOCKER</code> chạy <em>trước</em> chuỗi <code>INPUT</code> của UFW. Dòng <code>&quot;3001:3001&quot;</code> gắn cổng lên <code>0.0.0.0:3001</code> và đi vòng xuyên qua UFW thẳng ra Internet! (Bạn đã gặp bẫy tường lửa này ở <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2</a>, và sẽ học kỹ cơ chế Docker + UFW/nftables ở <a href="/courses/network-security/learn?lessonSlug=netsec-2-4-docker-ufw">Network Security 2.4</a> cùng cách tách mạng Docker ở <a href="/courses/network-security/learn?lessonSlug=netsec-3-3-docker-net">Network Security 3.3</a>.) Với các service backend đứng sau gateway, hãy <strong>xoá hẳn mục <code>ports:</code></strong> và đặt chúng trên một mạng Docker riêng có <code>internal: true</code>. Chỉ khi thật sự cần mở cổng thử nghiệm trên máy cá nhân, hãy khoá cứng vào loopback: <code>&quot;127.0.0.1:3001:3001&quot;</code>.</p></div>

<div class="note-ct"><p><strong>Liên hệ thực tế trên <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> vận hành theo chuỗi <code>Cloudflare → nginx → Docker Compose</code> trên một VPS 6 GB RAM (Next.js + Express + PostgreSQL + Redis). Đúng quy tắc trên phải được giữ ở <em>hai</em> ranh giới: (1) mọi container phía sau (Express, PostgreSQL, Redis) tuyệt đối không publish cổng trên <code>0.0.0.0</code>, nếu không ai biết IP VPS sẽ gọi thẳng bỏ qua nginx; và (2) ở vòng ngoài cùng, tường lửa chỉ cho phép cổng 80/443 nhận kết nối từ dải IP của Cloudflare để chặn đi vòng CDN (bạn sẽ học kỹ kỹ thuật này ở <a href="/courses/ddos-protection/learn?lessonSlug=ddos-8-2-firewall-cf">DDoS Protection 8.2</a>).</p></div>

<h4>Dạng B — Đi vòng logic ngay trước mặt lễ tân (lệch chuẩn hoá đường dẫn &amp; tin nhầm header)</h4>
<p><strong>Nếu tường lửa đã khoá kín 100% và không hề mở cổng backend nào thì sao?</strong> Kẻ tấn công <em>vẫn có thể</em> vượt qua luật xác thực của gateway nếu gateway và backend hiểu cùng một đường dẫn URL theo hai cách khác nhau! Kỹ thuật này gọi là <strong>parser differential (lệch bộ phân tích)</strong> hay <strong>path-normalization mismatch (lệch chuẩn hoá đường dẫn)</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Request cài bẫy tới cổng vào</span><span class="lz-d">Kẻ xấu gửi <code>GET /api/public/../admin/bookings</code> (hoặc bản mã hoá URL <code>%2e%2e</code>), KHÔNG kèm API key và tự nhét header giả <code>X-User-Role: admin</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gateway ngây thơ khớp tiền tố thô</span><span class="lz-d">Gateway kiểm chuỗi thô: có bắt đầu bằng <code>/api/admin</code> không? Không, nó bắt đầu bằng <code>/api/public</code>! Gateway xếp vào nhóm công khai và bỏ qua plugin <code>key-auth</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chuyển tiếp cả đường dẫn lẫn header giả</span><span class="lz-d">Vì gateway không chuẩn hoá đường dẫn và quên xoá header <code>X-User-*</code> từ client, cả <code>/api/public/../admin/bookings</code> lẫn <code>X-User-Role: admin</code> đều đi thẳng xuống backend.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Backend rút gọn đường dẫn &amp; mở khoá</span><span class="lz-d">Express / Spring Boot rút gọn <code>/api/public/../admin/bookings</code> thành <code>/api/admin/bookings</code>, thấy <code>X-User-Role: admin</code>, và trả sạch dữ liệu mật (<code>200 OK</code>)!</span></div>
</div>

<p>Cùng họ lỗi này còn xảy ra với dấu gạch chéo kép (<code>//api/admin</code>), dấu gạch chéo mã hoá (<code>%2f</code>), phân biệt hoa thường (<code>/api/ADMIN</code> khác <code>/api/admin</code>), hoặc header ghi đè phương thức HTTP (gateway chặn <code>DELETE</code> nhưng client gửi <code>POST</code> kèm <code>X-HTTP-Method-Override: DELETE</code> mà framework phía sau lại nghe theo).</p>

<h4>Bịt kín mọi đường vòng bằng Phòng thủ nhiều lớp (Defense in Depth)</h4>
<table>
  <thead>
    <tr><th>Lớp phòng thủ</th><th>Chặn được gì</th><th>Cách làm cụ thể</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Lớp 1 — Cách ly mạng (Network Isolation)</strong></td><td>Quét cổng trực tiếp &amp; bỏ qua gateway</td><td>Xoá hẳn <code>ports:</code> trên container backend; dùng mạng Docker <code>internal: true</code>; trên cloud đặt Security Group của backend CHỈ nhận lưu lượng từ Security Group của gateway.</td></tr>
    <tr><td><strong>Lớp 2 — Bằng chứng mật mã (Cryptographic Proof)</strong></td><td>Dịch chuyển ngang ngay cả khi cấu hình tường lửa bị hở</td><td>Dùng mTLS giữa gateway và upstream (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>) hoặc chữ ký HMAC / JWT nội bộ ngắn hạn mà backend kiểm trước khi tin bất kỳ header danh tính nào.</td></tr>
    <tr><td><strong>Lớp 3 — Làm sạch đường dẫn &amp; header</strong></td><td>Lách luật bằng <code>..</code>, <code>//</code> &amp; giả mạo header</td><td>Chặn ngay mọi request chứa <code>..</code>, <code>%2e</code>, <code>//</code> hoặc gạch chéo ngược ở gateway TRƯỚC khi khớp route; xoá sạch mọi header <code>X-User-*</code> / <code>X-HTTP-Method-Override</code> từ client trên <em>MỌI</em> route (và xoá <code>X-Consumer-*</code> trên các route công khai không bật <code>key-auth</code>/<code>jwt</code> — xem quy tắc thứ tự ưu tiên plugin của Kong ở Mục 5!).</td></tr>
    <tr><td><strong>Lớp 4 — Phân quyền chốt cuối ở service</strong></td><td>Sai sót cấu hình route ở gateway</td><td>Backend vẫn tự kiểm tra vai trò và quyền sở hữu dữ liệu (chống BOLA, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-2-jwt">Bài 2.2</a>), không bao giờ mặc định "đã tới được đây chắc chắn là người tốt".</td></tr>
  </tbody>
</table>

<h3>3. Hướng 2 — Admin API lộ ra Internet: mở khoá phòng điều khiển trung tâm ra vỉa hè</h3>
<p>Nhớ lại từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-0-2-cai-dat">Bài 0.2</a>, Kong 3.9 OSS mặc định mở hai cánh cửa mang quyền lực khác xa nhau:</p>
<ul>
  <li><strong>Cổng Proxy (<code>8000</code> HTTP / <code>8443</code> HTTPS):</strong> Mặt phẳng dữ liệu (Data Plane) công khai — nghe trên <code>0.0.0.0</code> để người dùng gọi API.</li>
  <li><strong>Cổng Admin API (<code>8001</code> HTTP / <code>8444</code> HTTPS):</strong> Mặt phẳng điều khiển (Control Plane) — mặc định Kong CHỈ cho nghe trên <code>127.0.0.1:8001</code> (loopback), và ở bản Kong OSS nó <strong>KHÔNG có sẵn xác thực</strong>! (Giao diện Kong Manager nằm ở cổng <code>8002</code>.)</li>
</ul>
<p><strong>Chuyện gì xảy ra khi ai đó đổi <code>KONG_ADMIN_LISTEN=0.0.0.0:8001</code></strong> "để mở Kong Manager từ trình duyệt cho tiện" hay "để CI gọi vào dễ hơn", rồi ánh xạ <code>ports: [&quot;8001:8001&quot;]</code> trên một VPS công khai? Chỉ vài phút sau khi bot quét cổng tự động trên Internet lướt qua, kẻ tấn công tìm thấy cổng <code>8001</code> và chiếm trọn cả hệ thống trong bốn bước:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trinh sát toàn bộ hạ tầng (<code>GET /services</code>, <code>/routes</code>, <code>/consumers</code>, <code>/config</code>)</div><div class="lz-nsub">Một lệnh GET không cần mật khẩu in sạch mọi tên máy chủ nội bộ, cổng riêng tư, danh sách plugin đang bật, cùng khoá API (hoặc bí mật JWT) của toàn bộ consumer.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tắt chốt bảo vệ hoặc đúc thẻ cửa hậu âm thầm</div><div class="lz-nsub">Kẻ xấu có thể gỡ bỏ plugin <code>key-auth</code> / <code>jwt</code> / <code>rate-limiting</code>, hoặc tinh vi hơn là tự tạo một consumer ẩn kèm API key riêng để khách hàng thật không thấy bất cứ lỗi nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phơi bày service nội bộ ra Internet (Admin API → SSRF tức thì)</div><div class="lz-nsub">Kẻ xấu thêm một route lạ <code>/x-loot</code> trỏ tới <code>http://internal-billing:3009</code> hoặc Cloud Metadata <code>http://169.254.169.254/latest/meta-data/</code>, rồi gọi cổng proxy công khai <code>:8000/x-loot</code> để hút sạch dữ liệu!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nghe lén thông tin đăng nhập (hoặc rủi ro chạy mã tuỳ ý)</div><div class="lz-nsub">Kẻ xấu gắn thêm plugin <code>http-log</code> gửi bản sao mọi header <code>Authorization</code> / <code>x-api-key</code> của khách thật về máy chủ của chúng — hoặc lợi dụng plugin Lua (<code>pre-function</code> / <code>post-function</code>) nếu hộp cát sandbox bị nới lỏng.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — &quot;Em chạy Kong 3.9 chế độ DB-less (<code>KONG_DATABASE=off</code>), tài liệu bảo Admin API chỉ đọc mà — nên lộ cổng <code>:8001</code> cũng chẳng sửa được gì!&quot;</strong> Sai hoàn toàn — vẫn còn HAI lỗ hổng chí mạng! Thứ nhất, các endpoint chỉ đọc (<code>GET /config</code>, <code>GET /services</code>, <code>GET /key-auths</code>) vẫn làm lộ toàn bộ cấu trúc mạng nội bộ và khoá API. Thứ hai, theo đúng tài liệu DB-less chính thức của Kong, Admin API ở chế độ DB-less chỉ đọc <strong>TRỪ đường dẫn <code>POST /config</code></strong> dùng để nạp lại <em>toàn bộ</em> cấu hình khai báo trong RAM! Bất kỳ người lạ nào chạm tới <code>:8001</code> đều có thể ghi đè toàn bộ route, gỡ sạch xác thực và gắn bẫy nghe lén chỉ bằng một lệnh HTTP POST — đúng như bạn sẽ chứng kiến trực tiếp ở Demo 2 bên dưới.</p></div>

<p><strong>Luật tức thì của Bài 8.2 (và bước đệm sang Bài 8.3):</strong> Tuyệt đối không đặt <code>KONG_ADMIN_LISTEN</code> thành <code>0.0.0.0</code> trên máy nối Internet, không bao giờ ánh xạ <code>8001:8001</code> hay <code>8002:8002</code> trong <code>docker-compose.yml</code> production, và không mở route proxy <code>/admin-api</code> ra ngoài nếu không có xác thực mạnh kèm cô lập mạng. Thậm chí trong quy trình DB-less GitOps (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>), nếu bạn gắn tệp <code>kong.yml</code> tĩnh lúc khởi chạy container và không cần gọi <code>POST /config</code> nóng, bạn có thể tắt hẳn Admin API bằng <code>KONG_ADMIN_LISTEN=off</code>! Sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3 (Gia cố Kong trên production)</a>, bạn sẽ đi sâu vào Admin API Loopback Proxy, phân quyền RBAC, cất bí mật trong Vault và cập nhật bản vá.</p>

<h3>4. Hướng 3 — SSRF xuyên qua gateway: biến cô lễ tân thành gián điệp nội bộ</h3>
<p>Ở <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1</a>, bạn đã học về SSRF mức ứng dụng (khi một API backend tải ảnh đại diện hay webhook từ URL người dùng nhập). Vậy vì sao <strong>SSRF ở tầng API Gateway</strong> lại nguy hiểm hơn một bậc?</p>
<p>Vì API Gateway đứng ở vị trí mạng đặc quyền nhất toàn hệ thống! Mặt ngoài nó hứng lưu lượng từ Internet công khai; mặt trong nó được tường lửa và mạng nội bộ Docker tin tưởng cho phép nối tới <em>mọi</em> microservice, cổng quản trị nội bộ, phân mạng CSDL, và dịch vụ Cloud Instance Metadata (IMDS — dịch vụ siêu dữ liệu máy ảo tại <code>169.254.169.254</code>). Khi lừa được gateway tự gọi tới đích do kẻ xấu chỉ định, cánh cửa trước của bạn biến thành đường hầm VPN chọc thẳng vào ruột mạng nội bộ.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kẻ xấu gửi đầu vào route cài bẫy</span><span class="lz-d">Kẻ tấn công chèn đích vào tham số/header của route upstream động, làm giả header <code>Host</code>, hoặc gọi một route mà upstream trả về <code>302 Redirect</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gateway tự phân giải đích từ bên trong</span><span class="lz-d">Vì gateway nằm trong VPC / mạng Docker, nó nối được tới <code>127.0.0.1:8001</code> (chính Admin API của nó!), service hoá đơn nội bộ hoặc IMDS <code>169.254.169.254</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Dịch vụ nội bộ tin tưởng gateway</span><span class="lz-d">Service nội bộ hoặc IMDSv1 thấy request đến từ chính máy chủ/container gateway đáng tin nên trả ra dữ liệu mật hoặc khoá IAM tạm thời.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gateway chuyển nguyên phản hồi ra ngoài</span><span class="lz-d">Gateway sao chép phần thân phản hồi nội bộ trả thẳng về cho kẻ xấu ngoài Internet dưới dạng một response <code>200 OK</code> bình thường.</span></div>
</div>

<h4>Bốn con đường thật khiến SSRF xảy ra XUYÊN QUA API Gateway</h4>
<ol>
  <li><strong>Định tuyến upstream động từ đầu vào client (Dynamic Upstream Resolution):</strong> Một nhóm muốn làm "một route proxy đa năng" nên viết biến nginx <code>proxy_pass http://$arg_target</code>, viết gateway Node đọc <code>req.headers[&#39;x-target-host&#39;]</code>, hoặc viết Lua <code>pre-function</code> của Kong gọi <code>kong.service.set_target(host, port)</code> theo header/regex chưa kiểm duyệt. Kẻ xấu chỉ việc truyền <code>127.0.0.1:8001</code> (chạm thẳng Admin API loopback của chính Kong!) hoặc <code>169.254.169.254</code> (metadata cloud).</li>
  <li><strong>Gateway / BFF tự động đuổi theo chuyển hướng <code>301/302/307</code>:</strong> Một reverse proxy đúng chuẩn phải trả mã <code>302 Found</code> nguyên xi về cho trình duyệt client. Nhưng nếu gateway tự viết, tầng gộp BFF (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-4-4-bff-gop">Bài 4.4</a>) hoặc một plugin dùng <code>fetch()</code> / thư viện HTTP mặc định <code>redirect: &#39;follow&#39;</code>, thì chỉ cần một upstream bị chiếm hoặc webhook khách đăng ký trả về <code>Location: http://169.254.169.254/...</code> là chính gateway sẽ tự lao vào mạng riêng lấy hộ dữ liệu!</li>
  <li><strong>Header <code>Host</code> không đáng tin &amp; nối chuỗi URL lỏng lẻo (hai cơ chế tách biệt):</strong> Như đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-1-4-host-la-dau-vao">Nginx 1.4</a>, header HTTP <code>Host</code> là dữ liệu do kẻ tấn công toàn quyền bịa ra — và gây rủi ro theo hai cơ chế riêng:
    <ul>
      <li><em>Chuyển tiếp <code>Host</code> giả xuống tầng sau (<code>preserve_host: true</code>):</em> Bật <code>preserve_host: true</code> <strong>không</strong> làm thay đổi đích TCP mà Kong kết nối tới (Kong vẫn nối tới upstream đã khai báo cố định). Nó chỉ giữ nguyên header <code>Host</code> của client đẩy xuống upstream — từ đó có thể đánh lừa proxy tầng sau chọn nhầm virtual-host/route nội bộ, hoặc đầu độc cache và các đường dẫn do backend tự sinh (như liên kết đặt lại mật khẩu).</li>
      <li><em>Lái thẳng đích kết nối TCP của gateway (nối chuỗi URL / upstream động):</em> Việc ép chính kết nối TCP đi ra của gateway chĩa thẳng sang <code>169.254.169.254</code> hay <code>127.0.0.1:8001</code> xảy ra khi mã định tuyến ghép URL đích bằng nối chuỗi từ đầu vào chưa kiểm duyệt (ví dụ <code>&quot;http://&quot; + userTenant + &quot;.internal:3000&quot;</code> hoặc lấy trực tiếp <code>Host</code>/tên miền con làm đích upstream): kẻ xấu truyền <code>169.254.169.254#</code> hay <code>evil@127.0.0.1:8001</code> để chiếm quyền phần authority của URL và lái thẳng socket TCP của gateway vào mạng nội bộ.</li>
    </ul>
  </li>
  <li><strong>Pivot từ Admin API lộ sang SSRF:</strong> Ngay cả khi mã định tuyến không hề có upstream động, kẻ tấn công chiếm được Admin API vẫn có thể tạo một Kong service tĩnh trỏ tới <code>169.254.169.254</code> hay <code>internal-billing</code> rồi gọi qua cổng proxy để đọc dữ liệu nội bộ.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — &quot;Gateway của em chỉ chia đường giữa mấy microservice nội bộ, có tính năng &#39;tải ảnh từ URL&#39; đâu mà lo SSRF!&quot;</strong> Một ngộ nhận rất nguy hiểm. Bất cứ lúc nào bạn thêm route gộp BFF, route chuyển tiếp webhook, định tuyến nhiều khách theo tên miền con (<code>&lt;tenant&gt;.labflow.vn</code>), hay một đoạn Lua <code>pre-function</code> đổi host/cổng upstream động, bạn đã mở ra bề mặt SSRF ngay ở cổng vào. Thậm chí chỉ một lệnh <code>fetch()</code> trong gateway Node.js hay BFF Express cũng mặc định tự đi theo <code>302</code> trừ khi bạn ghi rõ <code>redirect: &#39;manual&#39;</code> và kiểm tra địa chỉ đích!</p></div>

<h4>Cách dập tắt SSRF ở tầng Gateway từ gốc</h4>
<ul>
  <li><strong>Chỉ dùng danh sách trắng upstream tĩnh (Static Declarative Allowlist):</strong> Khai báo tĩnh mọi <code>service</code> trong tệp <code>kong.yml</code> lưu trên Git có người duyệt (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>). Không bao giờ cho phép header, query hay nhóm bắt regex của client quyết định tên máy chủ hoặc cổng upstream.</li>
  <li><strong>Khớp <code>hosts</code> rõ ràng + đặt <code>preserve_host: false</code>:</strong> Gắn danh sách tên miền được phép cụ thể lên route (ví dụ <code>api.labflow.local</code>) để mọi header <code>Host</code> lạ bị chặn ngay bằng <code>404</code>, đồng thời giữ <code>preserve_host: false</code> để không đẩy header <code>Host</code> giả xuống proxy hay ứng dụng tầng sau.</li>
  <li><strong>Không bao giờ tự đuổi theo chuyển hướng <code>3xx</code> trong gateway:</strong> Đặt <code>redirect: &#39;manual&#39;</code> ở gateway Node/Spring tự viết và kiểm tra mọi đích ra ngoài bằng danh sách chặn dải IP nội bộ/loopback/link-local (<code>127.0.0.0/8</code>, <code>169.254.0.0/16</code>, <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>, <code>::1</code>, <code>0.0.0.0</code>).</li>
  <li><strong>Phòng thủ ở tầng Cloud + Tường lửa chiều ra (Egress Firewall):</strong> Bắt buộc bật <strong>IMDSv2</strong> với hop limit = 1 trên máy ảo cloud (như đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-4-imds">Cloud AWS 4.4</a>, khiến proxy/container chuyển tiếp khó lấy trộm khoá IAM) và siết tường lửa chiều ra của gateway chỉ cho phép kết nối tới ĐÚNG các cổng service backend đã đăng ký.</li>
</ul>

<h3>5. Chạy thử từng bước: 3 demo Node.js chạy thật + cấu hình Kong 3.9 OSS tương ứng</h3>
<p>Như xuyên suốt khoá học, ta tách bạch hai lớp: (1) <strong>ba chương trình Node.js chạy thật</strong> hoàn toàn trên <code>127.0.0.1</code> (dải cổng của khoá <code>21430–21444</code>, không cần cài gói ngoài; mọi khối kết quả bên dưới chép nguyên văn từ một lần chạy thật đo trên máy soạn macOS arm64, <strong>Node v26.8.1</strong> — máy bạn có thể khác đôi chút về thời gian chạy); và (2) <strong>cấu hình Kong 3.9 OSS DB-less và Docker Compose gia cố</strong> tương ứng để bạn tự dựng bằng Docker trên máy mình (đoạn Kong này không chạy trên máy soạn vì máy soạn không cài Docker và Kong — không kèm khối <code>.out</code> bịa).</p>

<h4>Demo 1 — Bỏ qua gateway gọi thẳng + lệch chuẩn hoá đường dẫn so với Phòng thủ nhiều lớp</h4>
<p>Trong <code>chay/api-gateway-8-2-tan-cong/01-bo-qua-gateway-va-lech-duong-dan.mjs</code>, ta bật song song một cặp dễ bị tấn công (<code>gateway-vuln :21430</code> → <code>bookings-vuln :21431</code>) và một cặp đã gia cố (<code>gateway-safe :21433</code> → <code>bookings-safe :21432</code>). Hãy xem gateway gia cố chặn cả <code>..</code> thô lẫn <code>%2e%2e</code> mã hoá TRƯỚC khi chia đường, tước sạch header <code>x-user-role</code> giả và ký bằng chứng HMAC nội bộ cho backend kiểm tra:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-8-2-tan-cong/01-bo-qua-gateway-va-lech-duong-dan.mjs</span>
<span class="tok-comment">// Gateway gia cố: chặn traversal TRƯỚC khi khớp route, xoá header giả, ký chứng thực nội bộ</span>
const rawPath = req.url.split(&#39;?&#39;)[0];
const decoded = decodeURIComponent(rawPath);
if (decoded.includes(&#39;..&#39;) || rawPath.includes(&#39;//&#39;) || rawPath.includes(&#39;&#92;&#92;&#39;)) {
  stats.safeGwBlocked++;
  res.writeHead(400, { &#39;content-type&#39;: &#39;application/json&#39; });
  res.end(JSON.stringify({ error: &#39;PATH_TRAVERSAL_BLOCKED&#39;, rawPath }));
  return;
}

const normalized = path.posix.normalize(decoded);
<span class="tok-comment">// CHỈ ghi danh tính đã kiểm chứng + chữ ký HMAC (không bao giờ tin x-user-role của client)</span>
const safeHeaders = {
  &#39;x-consumer-id&#39;: identity.consumer,
  &#39;x-user-role&#39;: identity.role,
  &#39;x-gw-internal-sig&#39;: signGatewayProof(identity.consumer, identity.role, normalized),
};</code></pre>

<p>Chạy Demo 1:</p>
<pre><code class="language-bash">node chay/api-gateway-8-2-tan-cong/01-bo-qua-gateway-va-lech-duong-dan.mjs</code></pre>
<div class="out">=== PHASE A: DIRECT GATEWAY BYPASS ("UNLOCKED BACK DOOR") ===
A1. Via Vuln GW /api/admin/bookings (no key)       -&gt; status=401 body={"error":"UNAUTHORIZED_NO_API_KEY"}
A2. DIRECT to Vuln Svc :21431 (no key, fake role)  -&gt; status=200 gwAuditAdded=0
    Leaked payload: {"service":"bookings-vuln","normalizedPath":"/api/admin/bookings","trustedRoleHeader":"admin","secretRecords":["BK-901 (Dr. Minh - Laser Lab)","BK-902 (Admin Audit)"]}
A3. DIRECT to Hardened Svc :21432 (forged headers) -&gt; status=403 body={"error":"DIRECT_BYPASS_BLOCKED","reason":"Missing or invalid gateway proof"}

=== PHASE B: LOGICAL BYPASS VIA PATH NORMALIZATION MISMATCH ===
B1. Vuln GW /api/public/../admin/bookings (no key) -&gt; status=200 body={"service":"bookings-vuln","normalizedPath":"/api/admin/bookings","trustedRoleHeader":"admin","secretRecords":["BK-901 (Dr. Minh - Laser Lab)","BK-902 (Admin Audit)"]}
B2. Hardened GW /api/public/../admin/bookings      -&gt; status=400 body={"error":"PATH_TRAVERSAL_BLOCKED","rawPath":"/api/public/../admin/bookings"}
B3. Hardened GW /api/public/%2e%2e/admin/bookings  -&gt; status=400 body={"error":"PATH_TRAVERSAL_BLOCKED","rawPath":"/api/public/%2e%2e/admin/bookings"}
    Hardened upstream admin hits during B2+B3      -&gt; 0

=== PHASE C: LEGITIMATE CALL + SPOOFED ROLE STRIPPED ===
C1. Hardened GW valid key + spoofed role header    -&gt; status=200 body={"service":"bookings-hardened","verifiedConsumer":"labflow-staff","verifiedRole":"lab-staff","records":["BK-901 (Dr. Minh - Laser Lab)"]}

SUMMARY: vulnSvcAdminHits=2 | safeSvcRejectedDirect=1 | safeGwBlocked=2 | safeSvcAdminHits=1</div>

<p>Đọc kỹ từng dòng kết quả: ở <code>A2</code>, kẻ xấu lấy sạch danh sách đặt lịch quản trị trong khi <code>gwAuditAdded=0</code> (gateway không hề hay biết!). Ở <code>B1</code>, kẻ xấu đi <em>ngay xuyên qua</em> gateway dễ lỗi bằng <code>/api/public/../admin/bookings</code> không cần API key mà vẫn nhận <code>200 OK</code>! Ngược lại, cặp đã gia cố chặn đứng cú gọi thẳng (<code>403</code>), chặn cả <code>..</code> lẫn <code>%2e%2e</code> trước khi chạm tới backend (<code>400</code>, <code>0</code> lượt chạm upstream), và ở <code>C1</code> tước bỏ vai trò giả <code>superadmin-spoofed</code> về đúng vai trò đã xác minh <code>lab-staff</code>.</p>

<h4>Demo 2 — Chiếm quyền 3 bước qua Admin API lộ (gồm ghi đè <code>POST /config</code> DB-less) so với Admin API đã khoá</h4>
<p>Trong <code>chay/api-gateway-8-2-tan-cong/02-admin-api-lo-ra-internet.mjs</code>, gateway mini lưu toàn bộ cấu hình đang chạy trong RAM (hệt Kong DB-less). Hãy xem chuyện gì xảy ra khi kẻ tấn công tìm ra cổng Admin API không xác thực tại <code>:21436</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-8-2-tan-cong/02-admin-api-lo-ra-internet.mjs</span>
<span class="tok-comment">// Bước 2 chiếm quyền: ghi đè toàn bộ cấu hình RAM DB-less qua POST /config bị lộ</span>
const maliciousConfig = {
  version: &#39;v-hijacked&#39;,
  keys: [&#39;demo-student-key-99&#39;, &#39;attacker-backdoor-key&#39;],
  tapUrlPort: PORT_ATTACKER_TAP,
  routes: [
    { path: &#39;/api/rooms&#39;, targetPort: PORT_ROOMS, requireKey: false },
    { path: &#39;/x-loot&#39;, targetPort: PORT_INTERNAL_BILLING, requireKey: false },
  ],
};
const push = await httpCall(PORT_ADMIN_EXPOSED, &#39;POST&#39;, &#39;/config&#39;, {}, maliciousConfig);</code></pre>

<p>Chạy Demo 2:</p>
<pre><code class="language-bash">node chay/api-gateway-8-2-tan-cong/02-admin-api-lo-ra-internet.mjs</code></pre>
<div class="out">=== PHASE A: BASELINE (BEFORE ADMIN API COMPROMISE) ===
A1. Anonymous GET /api/rooms     -&gt; status=401 body={"error":"UNAUTHORIZED_KEY_REQUIRED"}
A2. Valid key GET /api/rooms     -&gt; status=200 body={"service":"rooms-node","rooms":["Lab-A101","Lab-B204"]}
A3. Anonymous GET /x-loot        -&gt; status=404 body={"error":"NO_ROUTE_MATCHED"}

=== PHASE B: EXPOSED ADMIN API (:21436) 3-STEP TAKEOVER ===
B1. Recon GET :21436/config      -&gt; status=200 leaked={"version":"v1-clean","keys":["demo-student-key-99"],"tapUrlPort":null,"routes":[{"path":"/api/rooms","targetPort":21437,"requireKey":true}]}
B2. Takeover POST :21436/config  -&gt; status=201 body={"applied":"v-hijacked","routes":2}
B3. Anonymous GET /api/rooms NOW -&gt; status=200 (auth stripped!)
B4. Anonymous GET /x-loot NOW    -&gt; status=200 body={"service":"internal-billing","confidential":true,"invoices":["INV-2026-01: 42,000,000 VND","INV-2026-02: 18,500,000 VND"]}
B5. Victim API key tapped live   -&gt; captured=[{"path":"/api/rooms","stolenApiKey":"demo-student-key-99"}]

=== PHASE C: LOCKED ADMIN API (:21434) REJECTS EXTERNAL CALLER ===
C1. External POST locked admin   -&gt; status=403 body={"error":"ADMIN_API_LOCKED","reason":"Loopback + ops credential required"}
C2. Proxy /api/rooms stays safe  -&gt; status=401
C3. Proxy /x-loot does not exist -&gt; status=404</div>

<p>Nhìn vào <code>B1–B5</code>: chỉ với MỘT cổng Admin bị lộ, kẻ xấu đã đọc sạch khoá hiện có (<code>B1</code>), tắt xác thực trên <code>/api/rooms</code> (<code>B3</code>), mở hành lang công khai <code>/x-loot</code> chọc thẳng vào <code>internal-billing</code> vốn không mở ra ngoài (<code>B4</code>), và nghe lén trực tiếp API key của khách hàng thật (<code>B5</code>). Khi khoá chặt Admin API (<code>Phase C</code>), mọi lệnh từ ngoài đều ăn ngay <code>403 ADMIN_API_LOCKED</code> và cổng proxy công khai giữ nguyên an toàn.</p>

<h4>Demo 3 — SSRF xuyên qua gateway (upstream động + đuổi theo 302) so với danh sách trắng &amp; <code>redirect: &#39;manual&#39;</code></h4>
<p>Trong <code>chay/api-gateway-8-2-tan-cong/03-ssrf-qua-route-va-chong-ssrf.mjs</code>, ta giả lập an toàn dịch vụ Cloud Metadata tại <code>127.0.0.1:21442</code> (trả JSON khoá IAM mẫu giả) và chứng minh cả hai đường SSRF qua gateway dễ lỗi (<code>:21440</code>), rồi kiểm chứng gateway gia cố (<code>:21444</code>) giữ nguyên <code>imdsHitsAddedDuringDefense=0</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-8-2-tan-cong/03-ssrf-qua-route-va-chong-ssrf.mjs</span>
<span class="tok-comment">// Gateway gia cố: CHỈ danh sách trắng tĩnh + redirect: &#39;manual&#39; + chặn Location nội bộ/metadata</span>
const upstreamRes = await fetch(route.upstream, { redirect: &#39;manual&#39; });
if (upstreamRes.status &gt;= 300 &amp;&amp; upstreamRes.status &lt; 400) {
  const loc = upstreamRes.headers.get(&#39;location&#39;) || &#39;&#39;;
  let unsafeRedirect = false;
  try {
    const locUrl = new URL(loc);
    unsafeRedirect = isForbiddenEgressHost(locUrl.hostname);
  } catch {
    unsafeRedirect = true;
  }
  if (unsafeRedirect) {
    res.writeHead(502, { &#39;content-type&#39;: &#39;application/json&#39; });
    res.end(JSON.stringify({ error: &#39;UNSAFE_UPSTREAM_REDIRECT_BLOCKED&#39;, blockedLocation: loc }));
    return;
  }
}</code></pre>

<p>Chạy Demo 3:</p>
<pre><code class="language-bash">node chay/api-gateway-8-2-tan-cong/03-ssrf-qua-route-va-chong-ssrf.mjs</code></pre>
<div class="out">=== PHASE A: SSRF THROUGH VULNERABLE GATEWAY (:21440) ===
A1. Dynamic upstream SSRF -&gt; status=200 imdsHits=1
    Leaked IMDS JSON: {"mockImds":"simulated-169.254.169.254","role":"labflow-gateway-ec2-demo","accessKeyId":"DEMO_FAKE_IMDS_KEY_NOT_REAL","note":"If an attacker reads this via gateway SSRF, they take over the cloud IAM role."}
A2. 302 Redirect SSRF     -&gt; status=200 imdsHits=2
    Leaked IMDS JSON: {"mockImds":"simulated-169.254.169.254","role":"labflow-gateway-ec2-demo","accessKeyId":"DEMO_FAKE_IMDS_KEY_NOT_REAL","note":"If an attacker reads this via gateway SSRF, they take over the cloud IAM role."}

=== PHASE B: HARDENED GATEWAY (:21444) BLOCKS ALL SSRF VECTORS ===
B1. Safe GW dynamic SSRF (127.0.0.1)     -&gt; status=403 body={"error":"SSRF_TARGET_BLOCKED","reason":"FORBIDDEN_EGRESS_HOST:127.0.0.1"}
B2. Safe GW dynamic SSRF (169.254...)    -&gt; status=403 body={"error":"SSRF_TARGET_BLOCKED","reason":"FORBIDDEN_EGRESS_HOST:169.254.169.254"}
B3. Safe GW 302 Redirect (no auto-chase) -&gt; status=502 body={"error":"UNSAFE_UPSTREAM_REDIRECT_BLOCKED","blockedLocation":"http://127.0.0.1:21442/latest/meta-data/iam/security-credentials/labflow"}
B4. Safe GW static route /api/rooms      -&gt; status=200 body={"service":"rooms-node","rooms":["Lab-C301","Lab-C302"]}

SUMMARY: imdsHitsDuringAttacks=2 | imdsHitsAddedDuringDefense=0</div>

<h4>Bản Kong 3.9 OSS tương ứng — Cô lập bằng Docker Compose + <code>kong.yml</code> khai báo an toàn</h4>
<p><em>(Đoạn Docker Compose, <code>kong.yml</code> và lệnh <code>curl</code> dưới đây không chạy trong bài — cần Docker và Kong trên máy bạn; hành vi tương đương đã chạy thật ở Demo 1–3 phía trên. Hãy tự chạy bằng Docker trên máy cá nhân để kiểm chứng đúng cơ chế đó trên <code>kong:3.9</code>.)</em></p>

<p>Trước hết, khoá chặt cô lập mạng và Admin API trong <code>docker-compose.secure.yml</code>: chú ý cách <code>bookings-service</code> và <code>internal-billing</code> chỉ đứng trong mạng <code>internal: true</code> với <strong>KHÔNG CÓ mục <code>ports:</code></strong>, còn Admin API của Kong bị ghim cứng ở <code>127.0.0.1:8001</code> trong lòng container (không ánh xạ ra máy chủ):</p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.secure.yml (Kong 3.9 OSS DB-less — chưa chạy trên máy soạn)</span>
services:
  kong:
    image: kong:3.9
    environment:
      KONG_DATABASE: &quot;off&quot;
      KONG_DECLARATIVE_CONFIG: /kong/declarative/kong.yml
      KONG_PROXY_LISTEN: &quot;0.0.0.0:8000&quot;
      <span class="tok-comment"># Mặc định an toàn: Admin API CHỈ nghe loopback trong container (hoặc đặt &quot;off&quot; nếu không cần reload nóng)</span>
      KONG_ADMIN_LISTEN: &quot;127.0.0.1:8001&quot;
      KONG_STATUS_LISTEN: &quot;127.0.0.1:8100&quot;
    ports:
      <span class="tok-comment"># CHỈ mở cổng proxy — TUYỆT ĐỐI không ánh xạ 8001:8001 hay 8002:8002 trên production!</span>
      - &quot;8000:8000&quot;
    volumes:
      - ./kong.yml:/kong/declarative/kong.yml:ro
    networks:
      - public-edge
      - labflow-internal

  bookings-service:
    image: labflow/bookings-spring:1.0
    <span class="tok-comment"># KHÔNG CÓ &quot;ports:&quot; -&gt; không ai ngoài Internet gọi thẳng bỏ qua Kong được!</span>
    networks:
      - labflow-internal

  internal-billing:
    image: labflow/internal-billing:1.0
    <span class="tok-comment"># Chỉ nội bộ; thậm chí không khai báo thành Kong service</span>
    networks:
      - labflow-internal

networks:
  public-edge:
    driver: bridge
  labflow-internal:
    driver: bridge
    internal: true</code></pre>

<p>Thứ hai, ép danh sách trắng upstream tĩnh, khớp <code>hosts</code> tường minh, tắt <code>preserve_host: false</code> và xoá header giả trong <code>kong.yml</code> (<code>_format_version: &quot;3.0&quot;</code>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml (Kong 3.9 OSS DB-less — chưa chạy trên máy soạn)</span>
_format_version: &quot;3.0&quot;
_transform: true

consumers:
  - username: labflow-staff
    keyauth_credentials:
      - key: &quot;&lt;PASTE_FROM_SECRET_MANAGER_AT_DEPLOY&gt;&quot;

services:
  <span class="tok-comment"># CHỈ khai báo upstream tĩnh — client KHÔNG BAO GIỜ được chọn host hay cổng đích</span>
  - name: bookings-svc
    url: http://bookings-service:3001
    routes:
      - name: bookings-admin-route
        hosts:
          - api.labflow.local
        paths:
          - /api/admin/bookings
        strip_path: false
        preserve_host: false
    plugins:
      <span class="tok-comment"># Độ ưu tiên plugin trên Kong 3.9 OSS là tĩnh (dynamic ordering chỉ có ở bản trả phí):</span>
      <span class="tok-comment"># key-auth (ưu tiên 1250) chạy TRƯỚC request-transformer (ưu tiên 801).</span>
      <span class="tok-comment"># KHÔNG xoá X-Consumer-Username / X-Consumer-Custom-ID ở đây, nếu không sẽ xoá mất</span>
      <span class="tok-comment"># hai header danh tính hợp lệ mà key-auth vừa chèn!</span>
      <span class="tok-comment"># (Chỉ xoá X-Consumer-* bằng request-transformer trên route công khai KHÔNG bật key-auth.)</span>
      - name: key-auth
        config:
          key_names:
            - x-api-key
          hide_credentials: true
      - name: request-transformer
        config:
          remove:
            headers:
              - X-User-Role
              - X-User-Id
              - X-HTTP-Method-Override</code></pre>

<div class="callout warn"><p><strong>Chú ý thứ tự ưu tiên plugin tĩnh trên Kong 3.9 OSS!</strong> Ở bản Kong OSS, các plugin luôn chạy theo thứ tự giảm dần của độ ưu tiên tĩnh cài sẵn (tính năng sắp xếp thứ tự plugin động — dynamic plugin ordering — chỉ có ở bản trả phí Enterprise). Vì <code>key-auth</code> (độ ưu tiên <strong>1250</strong>) chạy <strong>TRƯỚC</strong> <code>request-transformer</code> (độ ưu tiên <strong>801</strong>), nếu bạn đưa <code>X-Consumer-Username</code> hay <code>X-Consumer-Custom-ID</code> vào <code>remove.headers</code> của <code>request-transformer</code> trên cùng service/route đã bật <code>key-auth</code>, chính <code>request-transformer</code> sẽ xoá sạch hai header danh tính hợp lệ mà <code>key-auth</code> vừa chèn! Trên route có bật <code>key-auth</code>, chỉ giữ xoá các header tuỳ chỉnh/ghi đè (<code>X-User-Role</code>, <code>X-User-Id</code>, <code>X-HTTP-Method-Override</code>); chỉ dùng <code>request-transformer</code> để xoá <code>X-Consumer-*</code> trên <strong>các route công khai không bật <code>key-auth</code></strong>.</p></div>

<p>Khi chạy cụm trên máy bạn bằng Docker, hãy kiểm tra cả ba lớp phòng thủ bằng <code>curl</code> (luôn đặt API key vào biến shell thay vì gõ trực tiếp vào lệnh):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Kiểm Admin API :8001 không chạm được từ máy ngoài (kỳ vọng Connection refused)</span>
curl -i http://127.0.0.1:8001/services

<span class="tok-comment"># 2. Kiểm đường dẫn traversal không vượt qua key-auth (--path-as-is ngăn curl tự rút gọn ..)</span>
curl -i --path-as-is -H &quot;Host: api.labflow.local&quot; -H &quot;X-User-Role: admin&quot; http://127.0.0.1:8000/api/public/../admin/bookings

<span class="tok-comment"># 3. Kiểm header Host lạ bị từ chối 404 (chặn header Host giả / nhầm virtual-host ở tầng sau)</span>
curl -i -H &quot;Host: 169.254.169.254&quot; http://127.0.0.1:8000/api/admin/bookings

<span class="tok-comment"># 4. Kiểm request hợp lệ (đặt khoá vào biến shell) trả 200 OK và tước X-User-Role giả</span>
KEY_STAFF=demo-staff-key-01
curl -i -H &quot;Host: api.labflow.local&quot; -H &quot;x-api-key: $KEY_STAFF&quot; -H &quot;X-User-Role: superadmin-fake&quot; http://127.0.0.1:8000/api/admin/bookings</code></pre>

<p><strong>Điều bạn sẽ thấy trên Kong 3.9:</strong> Lệnh 1 bị từ chối kết nối ngay (<code>Connection refused</code>) vì cổng <code>8001</code> không publish ra ngoài; Lệnh 2 trả <strong><code>401 Unauthorized</code></strong> — vì router của Kong 3.9 chuẩn hoá các đoạn dot-segment theo RFC 3986 trước khi khớp route, rút gọn <code>/api/public/../admin/bookings</code> thành <code>/api/admin/bookings</code>, khớp đúng <code>bookings-admin-route</code> rồi để <code>key-auth</code> từ chối do thiếu API key (chỉ trả <code>400</code> hoặc <code>404</code> nếu URI lỗi cú pháp hoặc sau khi chuẩn hoá không khớp route nào); Lệnh 3 trả <code>404 Not Found</code> (<code>no Route matched with those values</code>) vì <code>169.254.169.254</code> không nằm trong <code>hosts</code>; và Lệnh 4 trả <code>200 OK</code> trong khi Kong giấu <code>x-api-key</code>, giữ nguyên các header <code>X-Consumer-*</code> hợp lệ từ <code>key-auth</code> và xoá sạch header <code>X-User-Role</code> giả qua <code>request-transformer</code> trước khi chuyển tới <code>bookings-service</code>. Hãy đối chiếu chi tiết hành vi bộ định tuyến trên đúng bản <code>kong:3.9.5</code> của bạn bằng cờ <code>--path-as-is</code> và trang tài liệu chính thức của Kong.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Không mở cổng backend ra ngoài — ép cứng bằng Infrastructure-as-Code và CI:</strong> Mọi microservice đứng trong phân mạng riêng (private subnet trên cloud, mạng Docker <code>internal: true</code> hoặc ClusterIP của Kubernetes không gắn Ingress công khai). CI tự động đánh rớt mọi Pull Request lỡ thêm dòng <code>ports:</code> công khai cho backend hoặc mở <code>0.0.0.0/0</code> trên Security Group nội bộ.</li>
  <li><strong>Phòng thủ nhiều lớp sau gateway (không tin "vỏ cứng ruột mềm"):</strong> Đội vận hành kết hợp cô lập mạng với mTLS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>) hoặc token ký nội bộ, ĐỒNG THỜI vẫn giữ kiểm tra vai trò và quyền sở hữu đối tượng trong code Express/Spring Boot để một lỗi cấu hình route ở gateway không biến thành lộ sạch dữ liệu.</li>
  <li><strong>Tách hẳn Admin API khỏi Internet và tách môi trường tuyệt đối:</strong> Giống bài học xương máu từ sự cố <code>10/10/2026</code> trên <code>cuongthai.com</code> (khi khoá môi trường test/dev chạm nhầm sang production làm văng 98 tệp rác và gửi email thật), công ty tách riêng Admin API giữa dev, staging và production trên mạng quản trị nội bộ, chỉ cho CI runner hoặc đường hầm bastion SSH truy cập — hoặc đặt thẳng <code>KONG_ADMIN_LISTEN=off</code> trên các Data Plane DB-less chỉ cập nhật bằng cách thay container bất biến.</li>
  <li><strong>Chạy smoke-test bảo mật song song với smoke-test tính năng:</strong> Nối tiếp thói quen kiểm route sau deploy từ sự cố <code>02/07/2026</code> của <code>cuongthai.com</code>, các đội trưởng thành thêm bộ kiểm phủ định tự động sau mỗi lần phát hành: chắc chắn cổng <code>8001</code> từ chối kết nối ngoài, cổng backend trực tiếp không nối được, đường dẫn <code>--path-as-is</code> chứa <code>..</code> trả <code>400/401/404</code> (tuyệt đối không trả <code>200</code> khi chưa xác thực), và request thiếu key trả đúng <code>401</code>.</li>
  <li><strong>Bật IMDSv2 + tường lửa chiều ra (Egress Firewall) chặt chẽ:</strong> Trên AWS/GCP/Azure, mọi máy chủ chạy gateway bắt buộc bật IMDSv2 (<code>HttpPutResponseHopLimit=1</code>) kèm tường lửa chiều ra chỉ cho gateway nối tới đúng danh sách cổng backend đã duyệt — chặn chết <code>169.254.169.254</code> và các dải mạng nội bộ không liên quan ngay ở tầng mạng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Hệ thống đã bật kiểm JWT và rate limiting ở API Gateway rồi. Vì sao đội bảo mật vẫn bắt các container backend không được mở cổng (publish port) trên VPS?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Vì nếu backend mở cổng kiểu <code>3001:3001</code> trên <code>0.0.0.0</code>, kẻ xấu có thể gọi thẳng vào IP VPS cổng 3001 — bỏ qua hoàn toàn JWT, rate limiting và access log của gateway (thậm chí luật iptables của Docker còn đi vòng qua UFW mặc định). Backend phải nằm trong mạng nội bộ không mở cổng, kết hợp bằng chứng mật mã như mTLS hoặc token ký nội bộ.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu kẻ xấu đi qua đúng gateway chứ không đi vòng mạng, liệu chúng còn giả được <code>X-User-Role: admin</code> không?" (Có, nếu gateway quên xoá sạch header <code>X-User-*</code> do client gửi trên mọi route trước khi ghi đè, hoặc nếu kẻ xấu lợi dụng lệch chuẩn hoá đường dẫn kiểu <code>/api/public/../admin</code> để lách luật kiểm xác thực!)</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "em bật UFW chỉ mở cổng 80 với 443 rồi nên cổng 3001 của Docker không ai gọi được đâu".</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] &quot;Một bạn dev mở cổng Admin API của Kong (<code>:8001</code>) ra IP công khai khi debug và bảo &#39;chạy DB-less nên chỉ đọc thôi, không sao&#39;. Mức độ nguy hiểm thế nào và kẻ xấu làm được gì?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Mức nghiêm trọng tối đa — mất quyền kiểm soát toàn hệ thống. Ngay cả ở chế độ DB-less, Admin API của Kong OSS không có xác thực: thứ nhất, <code>GET /config</code> và <code>/services</code> làm lộ sạch tên máy nội bộ, cổng và khoá API của consumer; thứ hai, DB-less vẫn mở <code>POST /config</code> cho phép ghi đè toàn bộ bảng route và plugin trong RAM — kẻ xấu có thể tắt xác thực, tạo route công khai chọc thẳng vào service nội bộ (SSRF tức thì) và gắn <code>http-log</code> đánh cắp token của người dùng thật.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu không mở <code>:8001</code> ra Internet thì CI/CD cập nhật cấu hình Kong bằng cách nào?" (Giữ <code>KONG_ADMIN_LISTEN=127.0.0.1:8001</code> hoặc gắn vào mạng quản trị riêng chỉ CI runner nội bộ / VPN / bastion truy cập được — hoặc dựng ảnh/container DB-less bất biến và đặt <code>KONG_ADMIN_LISTEN=off</code>.)</li>
      <li><em>Lỗi hay gặp:</em> Nghĩ DB-less khiến Admin API bị lộ chỉ là lỗi lộ thông tin nhẹ, không sửa đổi được hành vi gateway.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] &quot;Giải thích cách một lỗi lệch chuẩn hoá đường dẫn giữa API Gateway và backend microservice có thể vượt qua xác thực, và cách bạn phòng tránh.&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Nếu gateway khớp luật xác thực trên URL thô kiểu <code>/api/public/../admin/users</code> (thấy đầu là <code>/api/public</code> nên cho qua không cần vé) rồi chuyển nguyên sang Express hoặc Spring Boot, backend sẽ rút gọn <code>..</code> thành <code>/api/admin/users</code> và thực thi thao tác quản trị. Cách chặn: từ chối ngay các đoạn <code>..</code>, <code>%2e</code>, <code>//</code> ở gateway TRƯỚC khi khớp route, xoá sạch header danh tính từ client trên mọi route, và giữ lớp kiểm tra quyền thứ hai ngay trong backend.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Sửa chuẩn hoá ở gateway thôi chưa đủ sao?" (Phòng thủ nhiều lớp: mỗi HTTP parser có các trường hợp biên khác nhau như mã hoá kép <code>%252e</code> hay header ghi đè method; giữ kiểm quyền ở backend đảm bảo một lỗi routing không biến thành lỗ hổng chiếm quyền admin.)</li>
      <li><em>Lỗi hay gặp:</em> Chỉ kiểm thử bằng lệnh <code>curl</code> thường (vốn tự rút gọn <code>..</code> ở máy client trước khi gửi!) thay vì dùng cờ <code>curl --path-as-is</code>.</li>
    </ul>
  </li>
  <li><strong>[3+ năm / System Design] &quot;API Gateway có thể bị lợi dụng làm bàn đạp SSRF chọc vào mạng VPC trên cloud bằng cách nào, và bạn thiết kế phòng thủ nhiều lớp ra sao?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Vì gateway nằm giữa Internet công khai và mạng VPC riêng, bất kỳ route nào phân giải upstream động từ đầu vào client (query/header/<code>Host</code>/Lua <code>set_target</code>), hay gateway/BFF nào tự động đi theo <code>302 Redirect</code> đều cho phép kẻ xấu chọc vào Admin API loopback, service nội bộ và Cloud IMDS (<code>169.254.169.254</code>). Phòng thủ nhiều lớp: (1) chỉ dùng danh sách trắng upstream khai báo tĩnh duyệt qua Git, (2) kiểm <code>hosts</code> tường minh và tắt <code>preserve_host</code>, (3) đặt <code>redirect: &#39;manual&#39;</code> kèm chặn dải IP nội bộ/link-local, (4) ép IMDSv2 với hop limit = 1, và (5) siết tường lửa chiều ra (Security Group / NetworkPolicy) chỉ cho gateway gọi đúng cổng các backend đã đăng ký.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu sản phẩm thật sự có tính năng thử webhook cần gọi tới URL do khách hàng nhập thì sao?" (Tuyệt đối không chạy gọi URL tuỳ ý từ API Gateway chính hay bên trong VPC có quyền nội bộ! Tách việc gọi ra ngoài sang một worker riêng trong phân mạng không đặc quyền, có chống DNS rebinding và bị chặn hoàn toàn quyền chạm mạng nội bộ lẫn IMDS.)</li>
      <li><em>Lỗi hay gặp:</em> Chỉ chặn chuỗi cứng <code>&quot;169.254.169.254&quot;</code> mà quên tắt tự theo dõi <code>302</code>, bỏ sót các dạng viết IP khác/DNS rebinding và không có tường lửa chiều ra.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy kiểm chứng trực tiếp cả ba cuộc tấn công và phòng thủ:</strong> Chạy lần lượt cả ba kịch bản trong <code>chay/api-gateway-8-2-tan-cong/</code> (<code>01-bo-qua-gateway-va-lech-duong-dan.mjs</code>, <code>02-admin-api-lo-ra-internet.mjs</code> và <code>03-ssrf-qua-route-va-chong-ssrf.mjs</code>) rồi đối chiếu dòng <code>SUMMARY</code> để chắc chắn các hệ thống đã gia cố có 0 lượt lọt trái phép.</li>
    <li><strong>Tự thử biến thể vượt rào bằng dấu gạch chéo kép trong Demo 1:</strong> Mở <code>chay/api-gateway-8-2-tan-cong/01-bo-qua-gateway-va-lech-duong-dan.mjs</code>, thêm một lệnh gọi ở Pha B gửi đường dẫn <code>//api/admin/bookings</code> vào cả <code>PORT_GW_VULN</code> và <code>PORT_GW_SAFE</code> (kèm header <code>{ &#39;x-user-role&#39;: &#39;admin&#39; }</code>, KHÔNG gửi API key). Chạy lại và quan sát: <code>PORT_GW_VULN</code> để <code>//api/admin/bookings</code> lọt qua điều kiện <code>startsWith(&#39;/api/admin&#39;)</code> trả <code>200 OK</code>, còn <code>PORT_GW_SAFE</code> chặn đứng bằng <code>400 PATH_TRAVERSAL_BLOCKED</code> với <code>0</code> lượt chạm upstream!</li>
    <li><strong>Thử mục tiêu SSRF vào mạng riêng RFC1918 trong Demo 3:</strong> Mở <code>chay/api-gateway-8-2-tan-cong/03-ssrf-qua-route-va-chong-ssrf.mjs</code>, thêm một phép thử ở Pha B gọi <code>/dynamic-proxy?target=http%3A%2F%2F10.0.0.15%3A5432%2F</code> tới <code>PORT_GW_SAFE</code>. Xác nhận hàm <code>isForbiddenEgressHost</code> chặn ngay bằng <code>403</code> kèm <code>reason: &quot;FORBIDDEN_EGRESS_HOST:10.0.0.15&quot;</code>.</li>
    <li><strong>Tự kiểm toán tệp <code>docker-compose.yml</code> trong dự án của bạn:</strong> Soát mọi service phía sau (Node.js, Spring Boot, PostgreSQL, Redis) xem có dòng nào mở cổng trần <code>&quot;PORT:PORT&quot;</code> ra <code>0.0.0.0</code> không, và đảm bảo Admin API của Kong (<code>8001</code>) chỉ gắn <code>127.0.0.1</code> hoặc đã tắt.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba script chạy xanh trên máy bạn, phép thử <code>//api/admin/bookings</code> bạn thêm vào chứng minh <code>PORT_GW_VULN</code> trả <code>200</code> trong khi <code>PORT_GW_SAFE</code> chặn <code>400</code> (không làm tăng <code>safeSvcAdminHits</code>), và phép thử <code>10.0.0.15</code> trả đúng <code>403 FORBIDDEN_EGRESS_HOST:10.0.0.15</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Gateway Bypass (bỏ qua cổng vào)</span><span class="v">Gọi thẳng vào service phía sau (qua cổng/IP hở) hoặc lách luật định tuyến để vượt qua xác thực, rate limiting và log của gateway.</span></div>
  <div class="kv"><span class="k">Path Normalization Mismatch (lệch chuẩn hoá đường dẫn)</span><span class="v">Tình huống gateway kiểm tra URL thô (như <code>/api/public/../admin</code>) khác với cách backend rút gọn <code>..</code> thành đường quản trị.</span></div>
  <div class="kv"><span class="k">Header Spoofing (giả mạo header)</span><span class="v">Client bên ngoài tự gửi các header nội bộ như <code>X-User-Role: admin</code> khi gateway quên xoá header không đáng tin.</span></div>
  <div class="kv"><span class="k">Exposed Admin API (Admin API lộ ra Internet)</span><span class="v">Đặt cổng mặt phẳng điều khiển (Kong <code>:8001</code>) nghe trên địa chỉ công khai, cho phép trinh sát, ghi đè cấu hình và nghe lén khoá mà không cần xác thực.</span></div>
  <div class="kv"><span class="k">Gateway SSRF (SSRF xuyên qua cổng vào)</span><span class="v">Lợi dụng định tuyến động, header <code>Host</code> hoặc tự động đuổi theo chuyển hướng <code>302</code> để bắt gateway gọi giùm vào service nội bộ hay Cloud IMDS (<code>169.254.169.254</code>).</span></div>
  <div class="kv"><span class="k">Defense in Depth (phòng thủ nhiều lớp)</span><span class="v">Xếp chồng nhiều lớp bảo vệ độc lập (cô lập mạng + mTLS/chứng thực nội bộ + làm sạch đường dẫn/header + phân quyền tại backend) để một sơ hở không làm sập toàn bộ.</span></div>
  <div class="kv"><span class="k">Static Upstream Allowlist (danh sách trắng upstream tĩnh)</span><span class="v">Khai báo cố định mọi đích backend trong tệp cấu hình lưu trên Git thay vì để đầu vào client quyết định host hay cổng đích.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một API Gateway tạo ra <strong>ba hướng tấn công đặc thù</strong>: <em>đi vòng qua</em> (bỏ qua cổng vào), <em>đánh thẳng vào</em> (Admin API bị lộ), và <em>đi xuyên qua</em> (SSRF qua route).</li>
  <li><strong>Tuyệt đối không mở cổng backend trên <code>0.0.0.0</code></strong> — Docker <code>ports:</code> mặc định đi vòng qua UFW. Hãy đặt backend trong mạng <code>internal: true</code> và ghép thêm bằng chứng mật mã (mTLS hoặc chữ ký nội bộ).</li>
  <li><strong>Chặn <code>..</code>, <code>%2e</code> và <code>//</code> TRƯỚC khi khớp route</strong>, xoá sạch header <code>X-User-*</code> từ client trên <em>mọi</em> route (kể cả route công khai) và luôn kiểm thử bằng <code>curl --path-as-is</code>.</li>
  <li><strong>Admin API của Kong (<code>:8001</code>) là phòng điều khiển tổng</strong> — kể cả ở chế độ DB-less, lộ <code>:8001</code> vẫn làm rò khoá qua <code>GET /config</code> và cho phép chiếm trọn cấu hình RAM qua <code>POST /config</code>. Hãy ghim chặt vào <code>127.0.0.1</code> (hoặc đặt <code>off</code>).</li>
  <li><strong>Dập tắt Gateway SSRF</strong> bằng danh sách trắng upstream tĩnh duyệt qua Git, khớp <code>hosts</code> tường minh, tắt tự theo dõi chuyển hướng (<code>redirect: &#39;manual&#39;</code>), ép IMDSv2 (hop limit = 1) và tường lửa chiều ra chặt chẽ.</li>
  <li>Tiếp theo: khi đã nhìn rõ cả ba hướng kẻ xấu tấn công, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3 (Gia cố Kong trên production)</a> sẽ hướng dẫn bạn dựng lớp khoá Admin API bằng Loopback Proxy &amp; RBAC, đưa bí mật vào Vault và quy trình cập nhật bản vá an toàn.</li>
</ul>

<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Tài liệu chuẩn về API5 (Broken Function Level Authorization), API7 (Server Side Request Forgery) và API8 (Security Misconfiguration).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kong Gateway — Tham chiếu cấu hình (Configuration)</span><span class="lc-sub">Tài liệu chính thức cho admin_listen, proxy_listen, status_listen và cách cô lập Admin API về loopback hoặc mạng nội bộ.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kong Gateway — Chế độ DB-less và cấu hình khai báo</span><span class="lc-sub">Giải thích định tuyến tĩnh khai báo và vì sao Admin API DB-less vẫn mở đọc GET cùng POST /config nạp lại cấu hình nếu không khoá kín.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu tham chiếu HTTP</span><span class="lc-sub">Chuẩn header Host, cơ chế chuyển hướng 3xx, chuẩn hoá URL và các mã trạng thái (400, 401, 403, 502) dùng trong phòng thủ gateway.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.3 — Hardening Kong in production|||8.3 — Gia cố Kong trên production",
      slug: "api-gateway-8-3-bao-mat-admin",
      type: "LESSON",
      isFreePreview: true,
      description: "Gia cố Kong chuẩn production: khoá Admin API và Kong Manager, thiết kế phân quyền RBAC trên bản OSS và so với Enterprise, tách bí mật vào vault kèm xoay khoá không gián đoạn, cùng quy trình vá lỗi và nâng cấp cuốn chiếu an toàn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.3 · Real Incidents and Security</span>
<h2>Hardening Kong in production: lock the control room, separate privileges, vault every secret, and patch without downtime</h2>
<p class="lead">In <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a> you eliminated the gateway as a Single Point of Failure, and in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a> you saw how attackers bypass the gateway, abuse an exposed Admin API, or pivot through SSRF. Now we turn defense into an engineering discipline: <strong>hardening Kong so a single leaked laptop, misconfigured Docker port, exposed secret, or newly announced CVE cannot hand over your entire backend.</strong> You will run three live Node.js 22+ security labs proving Admin API lockdown with Role-Based Access Control (RBAC), <code>{vault://...}</code> secret resolution with zero-downtime rotation, and digest-pinned rolling security upgrades — paired with hardened <code>kong:3.9</code> Open Source (OSS) production configs.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3 (Only open required ports: ss, ufw, and how Docker bypasses your firewall)</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux &amp; Bash 9.3 (SSH keys, config, and tunnels)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">Authentication 9.2 (RBAC fundamentals)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-1-bi-mat">11.1 (Injecting secrets without touching Git)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-2-xoay-khoa">11.2 (Zero-downtime key rotation)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4 (Secrets leaked into Git history)</a>, <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2 (Tags move, digests do not)</a>, <a href="/courses/docker/learn?lessonSlug=dk-7-4-tmpfs-bi-mat">Docker 7.4 (tmpfs, read-only root, and secrets)</a>, and <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Web Security 8.3</a> / <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">11.2 (Dependabot, SBOM, and patching)</a>: we will NOT re-teach those foundations here. This lesson focuses strictly on <strong>hardening Kong Gateway in production</strong> across its four highest-risk surfaces: the Admin API, Admin RBAC (OSS vs Enterprise), Vault secret references, and zero-downtime gateway patching.</p></div>

<h3>1. Locking down the Admin API, Kong Manager, and the container surface</h3>
<p>Picture our multi-company office building again. The public proxy ports (<code>8000</code> HTTP / <code>8443</code> HTTPS) are the glass front doors where visitors check in at reception. Kong&#39;s <strong>Admin API</strong> (ports <code>8001</code> / <code>8444</code>) is the locked electrical and master-key room behind reception: anyone who walks into that room can switch off the security badge scanner (<code>DELETE /plugins/key-auth</code>), rewire the floor directory to steal traffic, or register a brand-new VIP badge for themselves. And <strong>Kong Manager</strong> (port <code>8002</code>) is a touchscreen mounted on that control-room wall — if you expose it carelessly, you hand attackers a point-and-click dashboard over your entire system.</p>
<p>By default, <code>kong:3.9</code> OSS binds the Admin API strictly to <code>127.0.0.1:8001</code> (loopback inside the container) and ships with <strong>zero built-in authentication</strong>. That default is safe only until a developer opens it up to reach it from outside the container — which is where real breaches begin.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 — Network Isolation</span><span class="lz-v">Never publish <code>8001:8001</code> or <code>8002:8002</code> on <code>0.0.0.0</code>. Either disable Admin API completely (<code>KONG_ADMIN_LISTEN=off</code> in immutable DB-less) or bind strictly to loopback / private VPC subnet accessible only via SSH tunnel or VPN.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — Gatekeeper Auth + RBAC</span><span class="lz-v">If CI or internal tools must call the Admin API, place a hardened private reverse proxy (or Kong Loopback Proxy) in front of <code>127.0.0.1:8001</code> enforcing TLS/mTLS, IP allowlist, caller role checks, and redacted audit logging.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — Out-of-Band Recovery</span><span class="lz-v">Keep an independent SSH/loopback emergency path that does NOT traverse the public Data Plane (<code>8000/8443</code>), avoiding the circular dependency deadlock from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 — Container &amp; Header Hardening</span><span class="lz-v">Run as non-root user <code>kong</code>, mount root filesystem <code>read_only: true</code> with <code>tmpfs</code> for <code>/tmp</code> and the runtime directory moved there (<code>KONG_PREFIX=/tmp/kong</code>), drop all Linux capabilities (<code>cap_drop: [ALL]</code>), disable Kong Manager (<code>KONG_ADMIN_GUI_LISTEN=off</code>), and strip version banners (<code>KONG_HEADERS=off</code>).</span></div>
</div>

<h4>Four production patterns for the Admin API — ranked from smallest to largest attack surface</h4>
<table>
  <thead>
    <tr><th>Pattern</th><th>How It Works</th><th>Best Fit</th><th>Key Risk to Watch</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Disabled completely (<code>KONG_ADMIN_LISTEN=off</code>)</strong></td><td>DB-less mode loads read-only <code>kong.yml</code> at boot; changes roll out via container swap / GitOps</td><td>Immutable Docker/Kubernetes fleets (safest option for <code>kong:3.9</code> OSS!)</td><td>No live <code>POST /config</code> reload — every route change restarts/replaces the container via rolling drain</td></tr>
    <tr><td><strong>2. Loopback-only + SSH Tunnel / Private Bastion</strong></td><td>Kong listens on <code>127.0.0.1:8001</code> inside host/pod; ops or CI reaches it only via SSH local forward (<code>ssh -L</code>) or WireGuard VPN</td><td>Single VPS (like LabFlow / <code>cuongthai.com</code> scale) or small DB-less clusters</td><td>Anyone with shell access to the host still gets full unauthenticated Admin power unless audited</td></tr>
    <tr><td><strong>3. Private Reverse Proxy (Nginx/Envoy) + mTLS + RBAC</strong></td><td>Admin API stays on <code>127.0.0.1:8001</code>; a dedicated internal proxy enforces mTLS client certs, IP allowlist, method/path RBAC, and audit logs</td><td>Multi-team companies running <code>kong:3.9</code> OSS with <code>decK</code> CI pipelines</td><td>Extra proxy config to maintain and patch; never expose that proxy to the public Internet</td></tr>
    <tr><td><strong>4. Admin API Loopback Proxy (Kong proxying itself)</strong></td><td>Kong exposes an internal-only Route forwarding to <code>http://127.0.0.1:8001</code>, guarded by <code>key-auth</code>/<code>jwt</code> + <code>ip-restriction</code> + <code>acl</code></td><td>Teams wanting Kong plugins to guard Admin API without another proxy binary</td><td><strong>Circular dependency risk!</strong> A bad global plugin or config push can lock you out of Admin API — always keep SSH/loopback emergency access</td></tr>
  </tbody>
</table>

<p><strong>What if it is 2 AM, <code>KONG_ADMIN_LISTEN=off</code> is enabled, and you need to inspect gateway health or debug a route?</strong> You do NOT need to reopen port <code>8001</code>! Enable Kong&#39;s read-only <strong>Status API</strong> for <code>/status</code>, <code>/status/ready</code>, and Prometheus <code>/metrics</code> — none of which can mutate routes or dump raw secrets. Choose the bind address carefully based on your deployment topology: use <code>KONG_STATUS_LISTEN=127.0.0.1:8100</code> when Kong runs directly on a host/VM or when only an in-container Docker <code>healthcheck</code> probes it; when an Edge LB or Prometheus runs in <strong>another container</strong> on a private Docker network (such as <code>labflow-internal</code>, without <code>network_mode: host</code>), <code>127.0.0.1:8100</code> is unreachable from outside the <code>kong</code> container — bind <code>KONG_STATUS_LISTEN=0.0.0.0:8100</code> inside the container and <strong>NEVER map port <code>8100</code> in <code>ports:</code></strong>. To inspect the exact active routing rules, check the pinned Git commit SHA or the read-only mounted config template deployed to that container.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — Publishing <code>ports: [&quot;8001:8001&quot;]</code> in Docker Compose and assuming UFW firewall blocks external scanners.</strong> As covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3</a>, Docker inserts its own <code>iptables</code> DNAT rules ahead of UFW&#39;s input chain. Writing <code>&quot;8001:8001&quot;</code> binds <code>0.0.0.0:8001</code> on the host and silently punches straight through UFW onto the public Internet — automated bots scan port <code>8001</code> continuously and will wipe or hijack your gateway within minutes (OWASP <strong>API8:2023 Security Misconfiguration</strong>). If you must bind on the host at all, ALWAYS prefix with loopback: <code>&quot;127.0.0.1:8001:8001&quot;</code> — or better yet, omit <code>8001</code> from <code>ports:</code> completely and disable it with <code>KONG_ADMIN_LISTEN=off</code>.</p></div>

<h4>Why stripping response banners and hardening the container matters</h4>
<p>By default, Kong adds headers like <code>Server: kong/3.9.x</code>, <code>Via</code>, and latency headers to responses. Advertising your exact gateway version tells automated exploit scanners which CVE payload to fire first. Setting <code>KONG_HEADERS=off</code> (or keeping only non-identifying latency headers on internal traffic) removes free reconnaissance. Combine that with Linux container hardening — non-root user, read-only root filesystem with <code>tmpfs</code>, and <code>cap_drop: [ALL]</code> — so even if an attacker ever exploited a parser bug inside a worker process, they cannot overwrite binaries or install persistence on disk. (You will study rootless containers, Linux capabilities, and <code>docker-bench-security</code> in depth in <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-6-2-non-root">Cloud &amp; Container Security 6.2</a>.)</p>

<h3>2. Admin RBAC: the OSS vs. Enterprise boundary and two production designs</h3>
<p>In a one-person student project, one admin key feels harmless. The moment your FPTU capstone team (SWP391 LabFlow) or an OJT company grows to 3–5 services — Rooms (Node.js), Bookings (Spring Boot), Notifications, and a Platform/DevOps engineer — giving everyone full Admin API access creates an immediate blast radius problem. A developer from the Rooms team debugging a timeout could accidentally delete the global <code>jwt</code> plugin or overwrite the Bookings team&#39;s route.</p>
<p><strong>Role-Based Access Control (RBAC — phân quyền theo vai trò)</strong> enforces the <strong>Principle of Least Privilege (nguyên tắc đặc quyền tối thiểu)</strong>: every human and automation bot receives ONLY the exact verbs and resources their job requires, and nothing more.</p>

<div class="callout warn"><p><strong>Important Kong 3.9 OSS vs. Enterprise boundary:</strong> Native <strong>Kong Admin RBAC</strong> (built-in <code>rbac = on</code>, Admin users/roles, Workspaces, and per-entity permission rules inside Kong Admin API and Kong Manager) is a <strong>Kong Enterprise (paid)</strong> feature — it is <strong>NOT</strong> included in the Apache-2.0 <code>kong:3.9</code> OSS Docker image. Never copy <code>KONG_ENFORCE_RBAC=on</code> from newer commercial docs on <code>developer.konghq.com</code> expecting it to work on <code>kong:3.9</code> OSS!</p></div>

<p>So how do real companies running <code>kong:3.9</code> OSS enforce strict least-privilege RBAC without paying for Enterprise? They combine two proven architectures:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Role 1 — Viewer</span><span class="lz-t">On-call / Auditor</span><span class="lz-d">Read-only access (<code>GET /services</code>, <code>/status</code>, Prometheus metrics, Git repo). Strictly blocked from any <code>POST</code>, <code>PATCH</code>, or <code>DELETE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Role 2 — Team Owner</span><span class="lz-t">Rooms / Bookings Dev</span><span class="lz-d">Can edit ONLY their own folder in Git (<code>gateway/services/rooms.yaml</code> via <code>CODEOWNERS</code>) or their own tag scope (<code>team-rooms</code>) — cannot touch other teams or global security plugins.</span></div>
  <div class="lz-step"><span class="lz-k">Role 3 — Platform Admin</span><span class="lz-t">Gateway / Security Lead</span><span class="lz-d">Owns global plugins (<code>key-auth</code>, <code>jwt</code>, <code>rate-limiting</code>, <code>ip-restriction</code>), approves production merges, and holds break-glass SSH recovery access.</span></div>
  <div class="lz-step"><span class="lz-k">Role 4 — CI Deployer</span><span class="lz-t">GitOps Machine Identity</span><span class="lz-d">The ONLY actor allowed to push declarative reloads (<code>POST /config</code> or <code>deck gateway sync</code>) over the private network — blocked from ad-hoc imperative <code>DELETE</code> calls.</span></div>
</div>

<table>
  <thead>
    <tr><th>RBAC Approach</th><th>Works on <code>kong:3.9</code> OSS?</th><th>Where Permissions Live</th><th>Audit Trail</th><th>Best Scenario</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Model A — GitOps RBAC</strong> (Git + <code>CODEOWNERS</code> + GitHub Environments + <code>decK</code>/DB-less)</td><td><strong>Yes (Recommended)</strong></td><td>Git repository permissions, branch protection, PR reviewers, CI runner identity</td><td>Every change is a signed Git commit + PR approval + CI run log</td><td>Most OSS teams — zero humans ever hold production Admin tokens</td></tr>
    <tr><td><strong>Model B — Proxy-Level RBAC</strong> (Gatekeeper proxy in front of <code>127.0.0.1:8001</code>)</td><td><strong>Yes</strong></td><td>Internal proxy mapping caller token/mTLS cert → allowed <code>(method, path, tag scope)</code></td><td>Structured Admin Audit Log on the proxy (who, role, IP, status, reason)</td><td>When multiple internal services or on-call scripts must query/call Admin API directly</td></tr>
    <tr><td><strong>Model C — Kong Enterprise Native RBAC</strong></td><td>No (Commercial / Paid)</td><td>Built into Kong Control Plane database &amp; Workspaces</td><td>Built-in Kong Enterprise audit log</td><td>Large enterprises with dozens of teams wanting multi-tenant Workspaces + GUI RBAC</td></tr>
  </tbody>
</table>

<p>Notice how Model A builds directly on the GitOps workflow you built in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Lesson 1.3</a>, while Model B is what you will build and test live in <strong>Demo 1</strong> below. Even better: production OSS teams combine BOTH — humans only merge PRs (Model A), while the internal Gatekeeper Proxy (Model B) restricts the <code>ci-deployer</code> token strictly to private CI runner IPs and declarative <code>POST /config</code> calls, so even a compromised CI token cannot run arbitrary ad-hoc deletes or log in from the public Internet!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — Sharing one permanent &quot;admin&quot; token across every developer and CI job.</strong> Teams often create one static header token on their internal Nginx proxy and paste it into the team chat so everyone can troubleshoot Kong. Six months later, an intern finishes OJT (or a developer&#39;s laptop is compromised), and you face two disasters at once: (1) the audit log only says <code>user=shared-admin</code>, so you have no idea who changed production; and (2) rotating that single token breaks five CI pipelines simultaneously. Assign <strong>one identity per human or machine</strong>, keep human access read-only by default, and require PR + CI for every production write.</p></div>

<h3>3. Secrets in Vault and zero-downtime key rotation</h3>
<p>Walk through everything sensitive sitting inside a production Kong gateway:</p>
<ul>
  <li><strong>Data-store credentials:</strong> <code>KONG_PG_PASSWORD</code> (in Postgres mode) and <code>redis_password</code> inside the <code>rate-limiting</code> plugin (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Lesson 3.2</a>).</li>
  <li><strong>Client &amp; signing secrets:</strong> Consumer API keys (<code>keyauth_credentials</code>), HMAC JWT secrets (<code>jwt_secrets</code>), and OAuth2 client secrets (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Lesson 2.1</a>).</li>
  <li><strong>Cryptographic private keys:</strong> TLS private keys for public HTTPS (<code>8443</code>) and internal upstream mTLS (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Lesson 2.4</a>).</li>
  <li><strong>Admin plane credentials:</strong> Tokens or client certificates used by CI/CD to talk to the Admin Gatekeeper Proxy.</li>
</ul>

<p>If any of those values are written as plaintext inside <code>kong.yml</code> and committed to Git, they are permanently compromised (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4</a>). Worse yet, even if you never commit them to Git, passing plaintext secrets through Admin API calls means anyone with read access to <code>GET /config</code> or <code>deck gateway dump</code> can harvest every credential in one command.</p>

<h4>The Vault reference pattern: store pointers in config, resolve values in RAM</h4>
<p>Think of your office building again. You NEVER print the bank-vault PIN directly on the receptionist&#39;s floor handbook. Instead, the handbook prints a pointer: <em>&quot;Fetch the active key from Vault Locker #4.&quot;</em> In Kong 3.x, that pointer syntax is a <strong>Vault reference</strong>:</p>
<p><code>{vault://env/REDIS_PASSWORD}</code> or <code>{vault://hcv/labflow/redis_password}</code></p>
<p>When Kong loads <code>kong.yml</code>, it keeps the literal pointer string <code>{vault://...}</code> in configuration metadata (so config dumps and Git files NEVER contain raw secrets!) and resolves the real value dynamically into memory at runtime. Pay close attention to letter casing with the built-in <code>env</code> vault in <code>kong:3.9</code>: export the variable in <strong>UPPERCASE with underscores</strong> and write the reference with exactly the same name (for example, export <code>REDIS_PASSWORD</code> and write <code>{vault://env/REDIS_PASSWORD}</code>). Kong docs also show a lowercase, hyphenated spelling such as <code>{vault://env/redis-password}</code>; using one identical spelling everywhere avoids <code>no value found</code> surprises, so this course sticks to it.</p>

<div class="callout warn"><p><strong>Kong 3.9 OSS vs. Enterprise note for Vault backends &amp; the <code>referenceable = true</code> limit:</strong> The built-in <strong><code>env</code> vault</strong> (<code>{vault://env/&lt;UPPERCASE_VAR&gt;}</code>, reading environment variables injected into the container at runtime) works on <strong>Kong OSS</strong>, whereas native direct integrations with external vault servers such as HashiCorp Vault (<code>hcv</code>), AWS Secrets Manager (<code>aws</code>), GCP Secret Manager (<code>gcp</code>), and Azure Key Vault (<code>azure</code>) belong to Kong&#39;s commercial/Enterprise Secrets Management lineup. Equally critical on <code>kong:3.9</code> OSS: <strong>only fields explicitly marked <code>referenceable = true</code> in Kong&#39;s schema resolve <code>{vault://...}</code></strong> — such as <code>rate-limiting.config.redis_password</code>, <code>certificates.key</code>, <code>jwt_secrets.secret</code>, and <code>KONG_PG_PASSWORD</code>. By contrast, <strong><code>keyauth_credentials[].key</code> in <code>key-auth/daos.lua</code> is NOT marked <code>referenceable = true</code></strong> in <code>kong:3.9</code> OSS: if you write <code>key: &quot;{vault://env/...}&quot;</code>, Kong treats that literal string as the API key itself and rejects real client keys with <code>401 Unauthorized</code>! For <code>keyauth_credentials</code> in DB-less mode, keep a secret-free template (<code>kong.yml.tmpl</code>) in Git and render keys at container boot into RAM <code>tmpfs</code> via <code>envsubst</code> from <code>/run/secrets/*</code> (or, on Kubernetes, store them in native Kubernetes Secrets labeled <code>konghq.com/credential: key-auth</code>). Pairing an external secret manager (HashiCorp Vault Agent, AWS Secrets Manager CSI, or Docker Secrets at <code>/run/secrets/...</code>) with <code>{vault://env/...}</code> for referenceable fields plus boot-time templating for <code>key-auth</code> keeps raw secrets 100% out of Git and container images! (You will study HashiCorp Vault, AWS KMS, and SOPS in depth in <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-4-2-kho-bi-mat">Cloud &amp; Container Security 4.2</a> and <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-9-2-kms">Applied Cryptography 9.2</a>.)</p></div>

<h4>Zero-downtime dual-secret rotation + surviving a Vault outage</h4>
<p>A secret that can never be rotated is a ticking clock. Never rotate a production JWT signing secret, API key, or Redis password by overwriting <code>v1</code> with <code>v2</code> in a single step — every in-flight mobile app or microservice still holding <code>v1</code> will instantly fail with <code>401 Unauthorized</code>! Instead, use the <strong>4-step overlap rotation pattern</strong> (proven live for referenceable <code>jwt_secrets</code> in Demo 2, and applied identically to template-rendered <code>keyauth_credentials</code> via rolling container swap):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Publish v2 alongside v1</span><span class="lz-d">Write the new secret to <code>jwt_secret_next</code> (or the second secret slot in <code>/run/secrets/*</code>) while keeping <code>v1</code> intact. Both credentials are valid simultaneously.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Overlap window</span><span class="lz-d">Roll out <code>v2</code> to clients/services gradually. Watch gateway metrics/logs until traffic using <code>v1</code> drops to zero.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Promote &amp; revoke v1</span><span class="lz-d">Promote <code>v2</code> to the active slot and remove <code>v1</code>. Revoked <code>v1</code> immediately receives <code>401</code> while <code>v2</code> keeps serving <code>200</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Stale-while-error safety</span><span class="lz-d">If the external Vault has a brief 5-minute outage, the gateway keeps its last-known-good secrets in RAM and logs a warning — NEVER crashing live user traffic!</span></div>
</div>

<div class="note-ct"><p><strong>Real incident lesson from <code>cuongthai.com</code> (10/10/2026):</strong> Running local dev/test scripts with real production Cloudflare R2 keys polluted the production bucket with <strong>98 test files</strong>, and an automated run sent real report emails outward causing dozens of bounces. Apply the exact same rule to Kong secrets: maintain <strong>strictly separate Vault namespaces/scopes per environment</strong> (<code>dev/</code>, <code>staging/</code>, <code>prod/</code>), never give developer laptops read access to <code>prod/</code> Vault paths, and use isolated dummy/sandbox credentials in local Docker Compose.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 3 — Moving secrets into Vault, then leaking them straight into access logs or <code>docker inspect</code>.</strong> Using <code>{vault://...}</code> protects your Git repo, yet two silent leaks catch teams every week: (1) enabling verbose request header logging in <code>http-log</code>/<code>file-log</code> without redacting <code>Authorization</code> and <code>x-api-key</code> (covered in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Lesson 5.1</a>), which dumps live keys into Elasticsearch/Loki; and (2) passing secrets directly in plaintext inside <code>docker-compose.yml</code> <code>environment:</code> blocks so anyone able to run <code>docker inspect</code> reads every secret. Prefer Docker Secrets (<code>/run/secrets/...</code> on <code>tmpfs</code>) loaded in a tiny wrapper entrypoint, and enforce mandatory secret redaction in every gateway log format.</p></div>

<h3>4. Patch management, digest pinning, and zero-downtime rolling upgrades</h3>
<p>Even with a locked Admin API, strict RBAC, and every secret vaulted, an unpatched gateway is still vulnerable. Remember from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Lesson 7.1</a> what sits inside a single <code>kong:3.9</code> container: <strong>Linux base libraries + OpenSSL + Nginx/OpenResty + LuaJIT + Kong core + plugins</strong>. Because Kong terminates public HTTP/TLS traffic from the entire Internet, a high-severity CVE (Common Vulnerabilities and Exposures) in OpenSSL, Nginx HTTP/2 parsing, or a Kong route-normalization check can allow Denial of Service or authentication bypass before a single line of your Node.js or Spring Boot code ever executes.</p>

<h4>Rule 1: Never deploy <code>kong:latest</code> — pin exact versions AND immutable SHA-256 digests</h4>
<ul>
  <li><strong><code>kong:latest</code> (Forbidden in production):</strong> A floating pointer. Tomorrow it could jump a major version with breaking schema changes, or behave differently on <code>gw-2</code> than <code>gw-1</code> after an auto-scaling event.</li>
  <li><strong><code>kong:3.9.5</code> (Minimum acceptable for dev):</strong> Pins a specific patch release (note: as verified in this course, <code>kong:3.9</code> is the Apache-2.0 OSS series, with Alpine images dropped since 3.4; newer commercial docs on <code>developer.konghq.com</code> reach 3.17 and include features absent in <code>3.9</code>). However, tags in container registries are still <em>mutable</em> labels (<a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2</a>).</li>
  <li><strong><code>kong:3.9.5@sha256:&lt;64-hex-digest&gt;</code> (Production standard):</strong> Cryptographically locks the exact binary bytes tested in staging. No upstream rebuild or supply-chain tag swap can silently alter what boots in production.</li>
</ul>

<h4>Rule 2: Follow a disciplined 5-step security patch pipeline</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Watch advisories &amp; scan every image in CI</div><div class="lz-nsub">Subscribe to Kong, Nginx, and OpenSSL security advisories, automate version-bump PRs (Dependabot/Renovate), and scan every candidate image digest in CI (e.g., Trivy/Grype — you will practice Trivy CVE triage in <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-5-2-trivy">Cloud &amp; Container Security 5.2</a> and disciplined patching SLAs in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-1-va-loi">Operating Systems at Scale 8.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Triage by exposure &amp; check upgrade notes</div><div class="lz-nsub">An Internet-facing auth bypass or RCE gets an emergency patch within hours; a low-severity bug in an unused plugin waits for the weekly patch window. Always read release notes for deprecated fields and DB migration requirements.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Run BOTH positive and negative regression tests in staging</div><div class="lz-nsub">Verify core routes still return <code>200 OK</code> (positive) AND verify security invariants hold: missing API key returns <code>401</code>, path traversal/admin probes return <code>403</code>, version banners stay hidden (negative).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Zero-downtime rolling swap (one node at a time)</div><div class="lz-nsub">In <strong>DB-less mode</strong>: drain <code>gw-1</code> (<code>/status/ready</code> → <code>503</code>), swap container to the patched digest, run local smoke tests on <code>gw-1</code>, rejoin Edge LB, then upgrade <code>gw-2</code>. In <strong>Postgres DB mode</strong>: run Kong&#39;s two-phase migration (<code>kong migrations up</code> while old nodes keep serving → deploy new nodes → run <code>kong migrations finish</code> only after all old nodes exit).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Keep an instant, tested rollback path</div><div class="lz-nsub">Record the previous working image digest and exact Git commit SHA before starting (never deploy a moving <code>HEAD</code>!). If 5xx or latency spikes on the first patched node, halt the rollout and swap back immediately.</div></div></div>
</div>

<h4>Attacker perspective &amp; real-world operational lessons</h4>
<ul>
  <li><strong>OWASP API8:2023 (Security Misconfiguration) &amp; API5:2023 (Broken Function Level Authorization):</strong> Attackers run continuous Internet-wide scans for default Admin ports (<code>8001</code>), leaked <code>Server: kong/...</code> banners matching known CVEs, and path-normalization mismatches between a gateway ACL check and a backend router (e.g., <code>/api/public/../admin/export</code>).</li>
  <li><strong>Meta global outage (October 4, 2021 — official engineering postmortem, <code>engineering.fb.com</code>):</strong> A routine maintenance command severed backbone links across data centers; an automated safety audit tool had a bug and failed to block it; DNS withdrew BGP globally; and engineers struggled to recover because management tools depended on the broken network. <em>Patching lesson:</em> never push a maintenance or upgrade change across 100% of nodes simultaneously, never trust static checks alone without live smoke verification, and always keep an out-of-band management path!</li>
  <li><strong><code>cuongthai.com</code> verified operational lessons (<code>18/08/2026</code>, <code>02/07/2026</code>, <code>23/09/2026</code>):</strong> On <code>18/08/2026</code>, an Alpine/musl vs. Prisma glibc base-image mismatch passed build, push, and container swap — then caused a <strong>7-minute <code>502</code> outage</strong>; on <code>02/07/2026</code>, an incomplete build dropped <code>/api/v1/gifs</code> to <code>404</code>; on <code>23/09/2026</code>, deploying moving <code>HEAD</code> leaked 26 untested commits. Every single one of those incidents proves why gateway patching MUST pin immutable digests + commit SHAs and gate cutover behind live positive + negative smoke tests!</li>
</ul>

<h3>5. Hands-on step-by-step: 3 runnable Node.js hardening demos + hardened Kong 3.9 OSS production configs</h3>
<p>As throughout this course, we keep two layers strictly separate: (1) <strong>three real Node.js 22+ scripts</strong> inside <code>chay/api-gateway-8-3-bao-mat-admin/</code> executed on <code>127.0.0.1</code> (course port range <code>21431–21443</code>, zero external packages) whose outputs below are copied verbatim from a single real run on the authoring machine (macOS arm64, <strong>Node v26.8.1</strong> — your machine may differ slightly in ordering/timing); and (2) the corresponding <strong>hardened <code>kong:3.9</code> OSS Docker Compose, declarative <code>kong.yml</code>, SSH tunnel, and verification commands</strong> to run on your own machine (explicitly NOT executed on the authoring machine because Docker and Kong are not installed here — no fabricated <code>.out</code> block).</p>

<h4>Demo 1 — Locking down the Admin API with Gatekeeper RBAC, disabling Admin API in DB-less mode, and Audit Logging</h4>
<p>Run <code>node chay/api-gateway-8-3-bao-mat-admin/01-khoa-admin-api-va-rbac.mjs</code>. The script spins up two LabFlow services (<code>:21431</code>, <code>:21432</code>), a public Data Plane (<code>:21433</code>), a raw loopback Admin API (<code>:21434</code>), and a hardened Admin Gatekeeper Proxy (<code>:21435</code>) enforcing 3 layers: IP allowlist → Token Auth → Least-Privilege RBAC → Redacted Audit Log. In Phase 2 it closes the Admin listeners completely (simulating <code>KONG_ADMIN_LISTEN=off</code>) while proving the public Data Plane keeps serving authorized traffic cleanly:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-8-3-bao-mat-admin/01-khoa-admin-api-va-rbac.mjs</span>
<span class="tok-comment">// Layer 1: Network / IP allowlist (rejects public Internet IPs even with valid admin token)</span>
if (!ALLOWED_ADMIN_IPS.has(clientIp)) {
  recordAudit({ actor: &#39;unknown&#39;, role: &#39;none&#39;, ip: clientIp, method, path, status: 403, decision: &#39;DENY_IP_NOT_ALLOWED&#39; });
  return sendJson(res, 403, { error: &#39;ip_not_allowed&#39;, clientIp });
}

<span class="tok-comment">// Layer 3: Least-Privilege RBAC by role (viewer, team-owner, ci-deployer, platform-admin)</span>
if (principal.role === &#39;viewer&#39;) {
  allowed = method === &#39;GET&#39;;
  if (!allowed) reason = &#39;DENY_VIEWER_READ_ONLY&#39;;
} else if (principal.role === &#39;team-owner&#39;) {
  if (method === &#39;GET&#39;) {
    allowed = true;
  } else if (method === &#39;PATCH&#39; &amp;&amp; path.startsWith(&#39;/services/&#39;)) {
    const svcName = path.split(&#39;/&#39;)[2];
    const target = state.services[svcName];
    allowed = Boolean(target &amp;&amp; target.tag === principal.scopeTag);
    if (!allowed) reason = &#39;DENY_OUT_OF_SCOPE(&#39; + principal.scopeTag + &#39;)&#39;;
  } else {
    allowed = false;
    reason = &#39;DENY_GLOBAL_OR_DESTRUCTIVE_OP&#39;;
  }
} else if (principal.role === &#39;ci-deployer&#39;) {
  <span class="tok-comment">// GitOps bot: read + declarative POST /config ONLY (no imperative DELETE)</span>
  allowed = method === &#39;GET&#39; || (method === &#39;POST&#39; &amp;&amp; path === &#39;/config&#39;);
  if (!allowed) reason = &#39;DENY_DECLARATIVE_ONLY&#39;;
}</code></pre>

<div class="out">=== PHASE 1: Hardened Admin Gatekeeper (IP Allowlist + Auth + RBAC) ===
  [403] Public Internet IP with valid admin token -&gt; {"error":"ip_not_allowed","clientIp":"203.0.113.77"}
  [401] Private IP without token -&gt; {"error":"admin_auth_required"}
  [200] viewer -&gt; GET /services (allowed) -&gt; {"configVersion":"v1.0.0","services":{"rooms-svc":{"url":"http://127.0.0.1:21431","tag":"team-rooms"},"bookings-svc":{"url":"http://127.0.0.1:21432","tag":"team-bookings"}}}
  [403] viewer -&gt; DELETE /plugins/key-auth (blocked) -&gt; {"error":"rbac_denied","role":"viewer","reason":"DENY_VIEWER_READ_ONLY"}
  [200] team-rooms -&gt; PATCH /services/rooms-svc (own scope) -&gt; {"updated":"rooms-svc","timeoutMs":2500}
  [403] team-rooms -&gt; PATCH /services/bookings-svc (other team) -&gt; {"error":"rbac_denied","role":"team-owner","reason":"DENY_OUT_OF_SCOPE(team-rooms)"}
  [201] ci-deployer -&gt; POST /config (declarative GitOps reload) -&gt; {"applied":true,"configVersion":"v1.2.0-git-sha-9f3a"}
  [403] ci-deployer -&gt; DELETE /plugins/key-auth (imperative blocked) -&gt; {"error":"rbac_denied","role":"ci-deployer","reason":"DENY_DECLARATIVE_ONLY"}

=== PHASE 2: Immutable DB-less Mode (KONG_ADMIN_LISTEN=off) ===
  Admin API listeners closed (simulating KONG_ADMIN_LISTEN=off).
  Probe raw Admin API :21434 -&gt; BLOCKED (ECONNREFUSED)
  Data Plane :21433 /api/rooms (valid key)   -&gt; HTTP 200 {"gatewayConfig":"v1.2.0-git-sha-9f3a","upstream":{"service":"rooms-node","path":"/api/rooms","data":["Lab-A101","Lab-B202"]}}
  Data Plane :21433 /api/rooms (missing key) -&gt; HTTP 401 (key-auth still enforced)

=== PHASE 3: Structured Admin Audit Log (zero tokens printed) ===
  audit actor=unknown role=none ip=203.0.113.77 GET /services status=403 decision=DENY_IP_NOT_ALLOWED
  audit actor=anonymous role=none ip=10.20.0.15 GET /services status=401 decision=DENY_MISSING_OR_BAD_TOKEN
  audit actor=minh-oncall role=viewer ip=10.20.0.20 GET /services status=200 decision=ALLOW
  audit actor=minh-oncall role=viewer ip=10.20.0.20 DELETE /plugins/key-auth status=403 decision=DENY_VIEWER_READ_ONLY
  audit actor=lan-rooms-lead role=team-owner ip=10.20.0.20 PATCH /services/rooms-svc status=200 decision=ALLOW
  audit actor=lan-rooms-lead role=team-owner ip=10.20.0.20 PATCH /services/bookings-svc status=403 decision=DENY_OUT_OF_SCOPE(team-rooms)
  audit actor=github-actions-cd role=ci-deployer ip=10.20.0.15 POST /config status=201 decision=ALLOW
  audit actor=github-actions-cd role=ci-deployer ip=10.20.0.15 DELETE /plugins/key-auth status=403 decision=DENY_DECLARATIVE_ONLY</div>

<p>Read Phase 1, Phase 2, and Phase 3 carefully: (1) even with a leaked <code>platform-admin</code> token, calling from public IP <code>203.0.113.77</code> is rejected immediately at Layer 1 (<code>403 ip_not_allowed</code>); (2) <code>lan-rooms-lead</code> can tune <code>rooms-svc</code> but is blocked from touching <code>bookings-svc</code>; (3) the GitOps bot <code>github-actions-cd</code> can reload declarative config (<code>POST /config</code> → <code>201</code>) yet cannot run imperative <code>DELETE /plugins/key-auth</code>; (4) closing Admin listeners (<code>ECONNREFUSED</code>) leaves the public Data Plane serving LabFlow with <code>key-auth</code> intact; and (5) the audit trail identifies every actor and decision without leaking a single bearer token.</p>

<h4>Demo 2 — Vault references (<code>{vault://...}</code>) on referenceable fields, redacted exports, zero-downtime dual-secret rotation, and Vault outage fallback</h4>
<p>Run <code>node chay/api-gateway-8-3-bao-mat-admin/02-vault-secrets-va-xoay-khoa.mjs</code>. It boots a local mock Vault (<code>:21436</code>), a LabFlow backend (<code>:21437</code>), and a Vault-aware gateway (<code>:21438</code>). Following the exact <code>kong:3.9</code> OSS schema rules from Section 3, <code>rate-limiting.config.redis_password</code> and <code>jwt_secrets[].secret</code> use <code>{vault://...}</code> pointers, while non-referenceable <code>keyauth_credentials[].key</code> uses a boot-time template placeholder (<code>&#36;{LABFLOW_API_KEY_ACTIVE}</code>). Watch four properties proven live: CI secret linting (catching BOTH plaintext secrets AND mistaken <code>{vault://...}</code> usage on <code>keyauth_credentials.key</code>), zero raw secrets in <code>/admin/config-export</code> and access logs, zero-downtime <code>v1 → v1+v2 → v2</code> HMAC JWT secret rotation, and stale-while-error continuity when Vault goes offline:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-8-3-bao-mat-admin/02-vault-secrets-va-xoay-khoa.mjs</span>
<span class="tok-comment">// Referenceable fields use {vault://...}; non-referenceable keyauth_credentials.key uses boot template &#36;{...}</span>
const declarativeConfig = {
  _format_version: &#39;3.0&#39;,
  plugins: [
    { name: &#39;rate-limiting&#39;, config: { policy: &#39;redis&#39;, redis_password: &#39;{vault://labflow/redis_password}&#39; } },
  ],
  consumers: [
    {
      username: &#39;labflow-mobile&#39;,
      jwt_secrets: [
        { key: &#39;labflow-mobile-active&#39;, secret: &#39;{vault://labflow/jwt_secret_active}&#39; },
        { key: &#39;labflow-mobile-next&#39;, secret: &#39;{vault://labflow/jwt_secret_next}&#39; },
      ],
      keyauth_credentials: [
        { key: &#39;&#36;{LABFLOW_API_KEY_ACTIVE}&#39; },
      ],
    },
  ],
};

<span class="tok-comment">// Stale-while-error: if Vault is temporarily unreachable, keep last-known-good value in RAM</span>
async function resolveVaultRef(ref) {
  const m = ref.match(/^&#92;{vault:&#92;/&#92;/([a-z0-9_&#92;/-]+)&#92;}$/i);
  if (!m) return ref;
  try {
    const res = await fetch(&#39;http://127.0.0.1:&#39; + PORTS.vault + &#39;/v1/secret/&#39; + m[1], {
      headers: { &#39;x-vault-token&#39;: &#39;vault-gw-reader-token&#39; },
    });
    if (!res.ok) throw new Error(&#39;Vault HTTP &#39; + res.status);
    const data = await res.json();
    resolvedCache.set(ref, data.value);
    return data.value;
  } catch {
    vaultRefreshWarnings++;
    return resolvedCache.get(ref) ?? &#39;&#39;;
  }
}</code></pre>

<div class="out">=== PHASE 1: CI Secret Linter (block plaintext &amp; non-referenceable {vault://...} before Git merge) ===
  badConfig violations (3):
    - plugins.0.config.redis_password: plaintext secret forbidden (must use {vault://...})
    - consumers.0.jwt_secrets.0.secret: plaintext secret forbidden (must use {vault://...})
    - consumers.0.keyauth_credentials.0.key: {vault://...} is NOT supported on keyauth_credentials.key in kong:3.9 OSS (use runtime template &#36;{...} or K8s Secret)
  vaultConfig violations (0): APPROVED

=== PHASE 2: Runtime {vault://...} Resolution &amp; Redacted Config Export ===
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=200
  -&gt; Client signed with active v1 JWT secret: HTTP 200
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=401
  -&gt; Client signed with wrong secret: HTTP 401
  GET /admin/config-export contains raw secret? false
  GET /admin/config-export sample -&gt; {"_format_version":"3.0","plugins":[{"name":"rate-limiting","config":{"policy":"redis","redis_password":"{vault://labflow/redis_password}"}}],"consumers":[{"username":"labflow-mobile","jwt_secrets":[{"key":"labflow-mobile-active","secret":"{vault://labflow/jwt_secret_active}"},{"key":"labflow-mobile-next","secret":"{vault://labflow/jwt_secret_next}"}],"keyauth_credentials":[{"key":"&#36;{LABFLOW_API_KEY_ACTIVE}"}]}]}

=== PHASE 3: Zero-Downtime Dual-Secret Rotation (v1 -&gt; v1+v2 -&gt; v2 only) ===
  [Step 3a - Overlap window] Both v1 (old app) and v2 (new app) work:
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=200
  -&gt; Old client (v1): HTTP 200
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=200
  -&gt; New client (v2): HTTP 200
  [Step 3b - Cutover complete] v1 revoked, only v2 accepted:
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=401
  -&gt; Old client (revoked v1): HTTP 401
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=200
  -&gt; New client (active v2): HTTP 200

=== PHASE 4: Vault Outage Resilience (Stale-While-Error Cache) ===
  Mock Vault stopped (simulating temporary Vault outage).
  Refresh warnings recorded: 3 (keeping last-known-good secrets in RAM)
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=200
  -&gt; Live client (v2) during Vault outage: HTTP 200</div>

<h4>Demo 3 — Digest pinning gate and zero-downtime rolling security patch upgrade</h4>
<p>Run <code>node chay/api-gateway-8-3-bao-mat-admin/03-cap-nhat-ban-va-rolling-upgrade.mjs</code>. Two gateway nodes (<code>gw-1 :21442</code>, <code>gw-2 :21443</code>) behind an Edge LB (<code>:21441</code>) start on simulated unpatched <code>3.9.4-vuln</code> (leaking <code>Server: kong/3.9.4</code> and vulnerable to a path-normalization bypass on <code>/api/public/../admin/export</code>). Watch the CI gate reject <code>:latest</code> and unpatched CVEs, approve the pinned <code>3.9.5@sha256:...</code> digest, then drain, patch, smoke-test (positive + negative), and rejoin each node one by one with <strong>8/8 live user requests succeeding (0 dropped)</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/api-gateway-8-3-bao-mat-admin/03-cap-nhat-ban-va-rolling-upgrade.mjs</span>
<span class="tok-comment">// Patched node strips Server/version banners and normalizes POSIX path BEFORE ACL check</span>
const isPatched = node.version === &#39;3.9.5-patched&#39;;
const extraHeaders = isPatched
  ? { &#39;x-gateway-node&#39;: node.nodeId }
  : { server: &#39;kong/3.9.4&#39;, &#39;x-kong-version&#39;: &#39;3.9.4-vuln&#39;, &#39;x-gateway-node&#39;: node.nodeId };

const rawUrl = req.url;
const normalizedUrl = path.posix.normalize(rawUrl);
const checkedPath = isPatched ? normalizedUrl : rawUrl;

if (checkedPath.startsWith(&#39;/api/admin&#39;)) {
  return sendJson(res, 403, { error: &#39;admin_route_blocked&#39;, checkedPath }, extraHeaders);
}

<span class="tok-comment">// Smoke test gate: checks BOTH positive (/api/rooms = 200) AND negative (traversal = 403, no banner)</span>
async function runNodeSmokeTests(node) {
  const pos = await sendRawRequest(node.port, &#39;/api/rooms&#39;);
  const neg = await sendRawRequest(node.port, &#39;/api/public/../admin/export&#39;);
  const bannerLeaked = Boolean(pos.headers[&#39;server&#39;] || pos.headers[&#39;x-kong-version&#39;]);
  return pos.status === 200 &amp;&amp; neg.status === 403 &amp;&amp; !bannerLeaked;
}</code></pre>

<div class="out">=== PHASE 1: Baseline Audit on Unpatched Fleet (3.9.4-vuln) ===
  Normal /api/rooms -&gt; HTTP 200, server header="kong/3.9.4"
  Traversal probe /api/public/../admin/export -&gt; HTTP 200 {"servedBy":"gw-2","version":"3.9.4-vuln","upstream":{"sensitive":"ALL_STUDENT_RECORDS_EXPORT"}}

=== PHASE 2: CI Image Digest &amp; CVE Gate ===
  [BLOCK] kong:latest -&gt; mutable_tag_forbidden(:latest), missing_immutable_sha256_digest
  [BLOCK] kong:3.9.4@sha256:aaa111222333444555 -&gt; unpatched_cves(critical=1,high=2)
  [PASS] kong:3.9.5@sha256:bbb222333444555666 -&gt; eligible for rollout

=== PHASE 3: Zero-Downtime Rolling Security Upgrade (gw-1 -&gt; gw-2) ===
  Step 3.1: Drained gw-1 (/status/ready -&gt; 503). Upgrading gw-1 to 3.9.5-patched...
  Live user traffic during [gw-1 draining &amp; patching]: 4/4 HTTP 200 (served by: gw-2, gw-2, gw-2, gw-2)
  Smoke test gw-1 (3.9.5-patched): positive=/api/rooms:200, negative=traversal:403, bannerLeaked=false -&gt; PASS
  Step 3.2: gw-1 passed positive + negative smoke tests -&gt; rejoined Edge LB.
  Step 3.3: Drained gw-2 (/status/ready -&gt; 503). Upgrading gw-2 to 3.9.5-patched...
  Live user traffic during [gw-2 draining &amp; patching]: 4/4 HTTP 200 (served by: gw-1, gw-1, gw-1, gw-1)
  Smoke test gw-2 (3.9.5-patched): positive=/api/rooms:200, negative=traversal:403, bannerLeaked=false -&gt; PASS
  Step 3.4: gw-2 passed positive + negative smoke tests -&gt; rejoined Edge LB.

=== PHASE 4: Post-Patch Fleet Verification ===
  Verify #1 via Edge LB (routed=gw-1): traversal=HTTP 403, server header=none
  Verify #2 via Edge LB (routed=gw-2): traversal=HTTP 403, server header=none
  Verify #3 via Edge LB (routed=gw-1): traversal=HTTP 403, server header=none
  Verify #4 via Edge LB (routed=gw-2): traversal=HTTP 403, server header=none
  Total live user requests served during rolling upgrade: 8/8 (0 dropped)</div>

<h4>Equivalent Kong 3.9 OSS production-hardened configuration (to run with Docker on your machine)</h4>
<p><em>(The Kong YAML, Docker Compose, and shell commands below were NOT executed on the authoring machine because Docker and Kong are not installed here; equivalent behavior was executed live in Demos 1–3 above. Replace the example digest with the live digest returned by <code>docker inspect --format=&#39;{{index .RepoDigests 0}}&#39; kong:3.9.5</code> on your machine.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.hardened.yml — Hardened Kong 3.9.5 OSS (Immutable DB-less mode)</span>
services:
  kong:
    <span class="tok-comment"># Pin exact version + immutable SHA-256 digest (NEVER use kong:latest!)</span>
    image: kong:3.9.5@sha256:&lt;REPLACE_WITH_VERIFIED_DIGEST_FROM_DOCKER_HUB&gt;
    user: &quot;kong&quot;
    read_only: true
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    tmpfs:
      - /tmp:rw,noexec,nosuid,size=64m
    environment:
      KONG_PREFIX: /tmp/kong   <span class="tok-comment"># Writable runtime dir on tmpfs. Do NOT mount tmpfs over /usr/local/kong: it hides libraries shipped in the image</span>
      KONG_DATABASE: &quot;off&quot;
      <span class="tok-comment"># Points to the runtime-rendered config on RAM tmpfs (never written to disk or Git)</span>
      KONG_DECLARATIVE_CONFIG: /tmp/kong.yml
      <span class="tok-comment"># Public data plane only; Admin API &amp; Kong Manager completely disabled!</span>
      KONG_PROXY_LISTEN: &quot;0.0.0.0:8000, 0.0.0.0:8443 ssl&quot;
      <span class="tok-comment"># Explicitly bind the mounted TLS cert/key (otherwise Kong ignores them and generates self-signed certs!)</span>
      KONG_SSL_CERT: /etc/kong/certs/gw.crt
      KONG_SSL_CERT_KEY: /etc/kong/certs/gw.key
      KONG_ADMIN_LISTEN: &quot;off&quot;
      KONG_ADMIN_GUI_LISTEN: &quot;off&quot;
      <span class="tok-comment"># Read-only Status API (/status/ready, /metrics) for Edge LB &amp; Prometheus on labflow-internal:</span>
      <span class="tok-comment"># Use 0.0.0.0:8100 inside the container and NEVER publish 8100 in ports:</span>
      <span class="tok-comment"># (use 127.0.0.1:8100 ONLY on a host/VM or for an in-container Docker healthcheck)</span>
      KONG_STATUS_LISTEN: &quot;0.0.0.0:8100&quot;
      <span class="tok-comment"># Hide Server / X-Kong-* version banners from public responses</span>
      KONG_HEADERS: &quot;off&quot;
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
    ports:
      <span class="tok-comment"># ONLY expose proxy ports (8000/8443). NEVER map 8001, 8002, or 8100!</span>
      - &quot;8000:8000&quot;
      - &quot;8443:8443&quot;
    volumes:
      - ./kong.yml.tmpl:/etc/kong/kong.yml.tmpl:ro
      - ./certs/gw.crt:/etc/kong/certs/gw.crt:ro
      - ./certs/gw.key:/etc/kong/certs/gw.key:ro
    secrets:
      - redis_password
      - labflow_jwt_secret
      - labflow_api_key_active
      - labflow_api_key_next
    <span class="tok-comment"># Entrypoint exports UPPERCASE env vars for referenceable {vault://env/...} fields,</span>
    <span class="tok-comment"># renders non-referenceable keyauth_credentials from /run/secrets/* into /tmp/kong.yml (tmpfs)</span>
    <span class="tok-comment"># via envsubst (if the base image lacks gettext-base/envsubst, run envsubst in an init container</span>
    <span class="tok-comment"># writing to a shared tmpfs volume), then unsets key-auth vars before execing Kong.</span>
    <span class="tok-comment"># Every shell $ is written $$ here: Docker Compose would otherwise reject or expand it itself</span>
    entrypoint:
      - /bin/sh
      - -c
      - |
        export REDIS_PASSWORD=&quot;$$(cat /run/secrets/redis_password)&quot;
        export LABFLOW_JWT_SECRET=&quot;$$(cat /run/secrets/labflow_jwt_secret)&quot;
        export LABFLOW_API_KEY_ACTIVE=&quot;$$(cat /run/secrets/labflow_api_key_active)&quot;
        export LABFLOW_API_KEY_NEXT=&quot;$$(cat /run/secrets/labflow_api_key_next)&quot;
        envsubst &#39;$$LABFLOW_API_KEY_ACTIVE $$LABFLOW_API_KEY_NEXT&#39; &lt; /etc/kong/kong.yml.tmpl &gt; /tmp/kong.yml
        unset LABFLOW_API_KEY_ACTIVE LABFLOW_API_KEY_NEXT
        exec /docker-entrypoint.sh kong docker-start
    networks:
      - labflow-edge
      - labflow-internal

secrets:
  redis_password:
    file: ./local-secrets/redis_password.txt   <span class="tok-comment"># gitignored; in prod use Vault Agent / K8s CSI</span>
  labflow_jwt_secret:
    file: ./local-secrets/jwt_secret.txt
  labflow_api_key_active:
    file: ./local-secrets/api_key_active.txt
  labflow_api_key_next:
    file: ./local-secrets/api_key_next.txt

networks:
  labflow-edge:
  labflow-internal:
    internal: true</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml.tmpl — Secret-free declarative template committed to Git</span>
<span class="tok-comment"># - Referenceable fields on kong:3.9 OSS use {vault://env/UPPERCASE_VAR}</span>
<span class="tok-comment"># - Non-referenceable keyauth_credentials[].key uses &#36;{VAR} rendered via envsubst at boot</span>
<span class="tok-comment">#   (on Kubernetes, use a native Secret labeled konghq.com/credential: key-auth instead)</span>
_format_version: &quot;3.0&quot;

services:
  - name: rooms-service
    url: http://rooms-node:3001
    routes:
      - name: rooms-route
        paths: [&quot;/api/rooms&quot;]
        strip_path: false

consumers:
  - username: labflow-mobile
    keyauth_credentials:
      <span class="tok-comment"># Rendered into /tmp/kong.yml at boot from /run/secrets/* (keep 1 slot outside rotation windows)</span>
      - key: &quot;&#36;{LABFLOW_API_KEY_ACTIVE}&quot;
      - key: &quot;&#36;{LABFLOW_API_KEY_NEXT}&quot;
    jwt_secrets:
      <span class="tok-comment"># jwt_secrets[].secret IS referenceable = true on kong:3.9 OSS (uppercase env var!)</span>
      - key: labflow-mobile-jwt
        secret: &quot;{vault://env/LABFLOW_JWT_SECRET}&quot;

plugins:
  - name: key-auth
    service: rooms-service
    config:
      key_names: [&quot;x-api-key&quot;]
      hide_credentials: true
  - name: rate-limiting
    service: rooms-service
    config:
      minute: 60
      policy: redis
      redis_host: redis
      redis_port: 6379
      <span class="tok-comment"># rate-limiting.config.redis_password IS referenceable = true; MUST match uppercase REDIS_PASSWORD!</span>
      redis_password: &quot;{vault://env/REDIS_PASSWORD}&quot;
      fault_tolerant: true

<span class="tok-comment"># Optional multi-domain SNI alternative to KONG_SSL_CERT/KONG_SSL_CERT_KEY (certificates[].key IS referenceable = true):</span>
<span class="tok-comment"># certificates:</span>
<span class="tok-comment">#   - cert: &quot;{vault://env/GW_TLS_CERT}&quot;</span>
<span class="tok-comment">#     key: &quot;{vault://env/GW_TLS_KEY}&quot;</span>
<span class="tok-comment">#     snis: [&quot;api.labflow.local&quot;]</span></code></pre>

<pre><code class="language-bash"><span class="tok-comment"># 1. Verify Admin API (8001) and Status API (8100) are NOT published on the host</span>
curl -i http://127.0.0.1:8001/services
curl -i http://127.0.0.1:8100/status/ready

<span class="tok-comment"># 2. Verify Status API IS reachable by Edge LB / Prometheus inside the private labflow-internal network</span>
docker compose -f docker-compose.hardened.yml exec kong curl -s http://kong:8100/status/ready

<span class="tok-comment"># 3. Verify Server / X-Kong-* banners are stripped and runtime-rendered key-auth works (never inline keys in curl!)</span>
KEY_ACTIVE=lf-key-v2-c9e1
curl -i -H &quot;x-api-key: $KEY_ACTIVE&quot; http://127.0.0.1:8000/api/rooms

<span class="tok-comment"># 4. Verify HTTPS on 8443 serves your mounted ./certs/gw.crt (not Kong&#39;s auto-generated self-signed cert)</span>
openssl s_client -connect 127.0.0.1:8443 -servername api.labflow.local &lt;/dev/null 2&gt;/dev/null | openssl x509 -noout -subject

<span class="tok-comment"># 5. When running DB mode with loopback-only Admin API on a VPS, use an SSH tunnel instead of opening 8001:</span>
ssh -N -L 18001:127.0.0.1:8001 ops@bastion.internal
<span class="tok-comment"># Then run decK locally against the tunneled loopback port:</span>
deck gateway diff --kong-addr http://127.0.0.1:18001 kong.yml</code></pre>

<p><strong>What you will observe when running this on your machine with Docker:</strong> (1) both <code>curl http://127.0.0.1:8001/services</code> and <code>curl http://127.0.0.1:8100/status/ready</code> fail on the host with <code>Connection refused</code> because <code>KONG_ADMIN_LISTEN=off</code> and neither <code>8001</code> nor <code>8100</code> is published in <code>ports:</code>, while an Edge LB or Prometheus container on <code>labflow-internal</code> CAN reach <code>http://kong:8100/status/ready</code> and <code>/metrics</code> thanks to <code>KONG_STATUS_LISTEN=0.0.0.0:8100</code>; (2) calling <code>/api/rooms</code> without <code>x-api-key</code> returns <code>401 Unauthorized</code>, while sending <code>$KEY_ACTIVE</code> returns <code>200 OK</code> (because <code>envsubst</code> rendered the real key into <code>/tmp/kong.yml</code> on <code>tmpfs</code> instead of passing an unsupported <code>{vault://...}</code> literal to <code>keyauth_credentials.key</code>), with NO <code>Server: kong/...</code> or <code>X-Kong-Proxy-Latency</code> banners (thanks to <code>KONG_HEADERS=off</code>); (3) Kong resolves <code>{vault://env/REDIS_PASSWORD}</code> and <code>{vault://env/LABFLOW_JWT_SECRET}</code> from the matching uppercase env vars cleanly without <code>no value found</code> errors, and port <code>8443</code> serves your mounted <code>./certs/gw.crt</code> configured by <code>KONG_SSL_CERT</code> / <code>KONG_SSL_CERT_KEY</code>; (4) rotating credentials updates the mounted secret files and triggers a rolling container swap — zero plaintext secrets ever enter Git! (Check Kong&#39;s official <a href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">Configuration Reference</a> and <a href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">DB-less Mode Guide</a> to verify any edition-specific Vault or status parameters on your exact image.)</p>

<h3>6. How production teams do this</h3>
<ul>
  <li><strong>Zero exposed Admin APIs — ever:</strong> Production gateways run either <code>KONG_ADMIN_LISTEN=off</code> (immutable DB-less containers replaced via rolling deploy) or bind Admin API strictly to a private management interface behind an mTLS/IP-restricted proxy with Kong Manager turned off (<code>KONG_ADMIN_GUI_LISTEN=off</code>).</li>
  <li><strong>GitOps RBAC + CI-only writes:</strong> All gateway configs live in Git with branch protection and per-team <code>CODEOWNERS</code>. Humans review PRs; only a dedicated CI runner on a private subnet holds credentials to push configs, and every push is logged with Git SHA + approver identity.</li>
  <li><strong>Automated secret hygiene &amp; rotation drills:</strong> Pre-commit hooks and CI linters reject any plaintext credential in <code>kong.yml</code>. Secrets live in Vault/AWS Secrets Manager/K8s CSI separated strictly by environment (<code>dev</code>/<code>staging</code>/<code>prod</code>), and teams rehearse dual-key rotation quarterly so nobody panics during a real key leak.</li>
  <li><strong>Digest-pinned, scanned, rolling-patched fleets:</strong> Production manifests pin <code>@sha256:...</code> image digests scanned by Trivy/Grype on every PR. Upgrades roll out one node at a time behind <code>/status/ready</code> draining and must pass BOTH positive functional tests (<code>200</code>) and negative security tests (<code>401</code>/<code>403</code>/no banner) before advancing. You will combine all of Chapter 8&#39;s resilience and hardening checks into one hands-on lab in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-4-lab">Lab 8.4</a> and the final production build in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Capstone 9.2</a>.</li>
</ul>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;How do you secure Kong&#39;s Admin API in production, and why is Docker&#39;s <code>ports: [&#39;8001:8001&#39;]</code> dangerous even when UFW firewall is enabled?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Never expose port <code>8001</code> (or Kong Manager <code>8002</code>) publicly. In immutable DB-less deployments, disable it completely with <code>KONG_ADMIN_LISTEN=off</code>; otherwise keep it bound to <code>127.0.0.1:8001</code> and reach it only through an SSH tunnel, private VPN, or an internal mTLS + IP-allowlisted reverse proxy. Docker&#39;s <code>8001:8001</code> binds <code>0.0.0.0</code> and writes <code>iptables</code> DNAT rules that bypass UFW, instantly exposing an unauthenticated control plane to the public Internet.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;If you put Kong&#39;s Admin API behind Kong&#39;s own public proxy (Loopback Proxy) protected by <code>key-auth</code>, what failure mode do you introduce?&quot; (Answer: circular dependency — a broken global plugin or bad route reload locks you out of rolling back unless you keep an out-of-band SSH/loopback emergency path.)</li>
      <li><em>Common mistake:</em> Saying &quot;just change the port from 8001 to 9999&quot; — security through obscurity fails within minutes against port scanners.</li>
    </ul>
  </li>
  <li><strong>[1–2 years] &quot;You run Kong 3.9 OSS, which does not include native Admin RBAC. How do you stop the Rooms team from accidentally modifying Bookings&#39; routes or deleting global auth plugins?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Move RBAC to the GitOps layer: split gateway YAML by team (<code>gateway/services/rooms.yaml</code>, <code>bookings.yaml</code>, <code>global-plugins.yaml</code>), enforce GitHub <code>CODEOWNERS</code> + branch protection + automated policy checks (blocking auth removal), and allow only a private CI deployer identity to apply merged configs (using <code>_info.select_tags</code> in DB mode or CI-merged declarative YAML in DB-less). If direct Admin queries are needed for on-call, front <code>127.0.0.1:8001</code> with an internal RBAC proxy giving on-call <code>GET</code>-only access plus structured audit logs.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Why must the CI deployer token still be blocked from imperative <code>DELETE /plugins/*</code> calls?&quot; (Answer: enforcing declarative-only <code>POST /config</code> ensures every live state traces back to a reviewed Git commit and prevents drift or runaway scripts from deleting individual security controls.)</li>
      <li><em>Common mistake:</em> Assuming <code>KONG_ENFORCE_RBAC=on</code> works on Kong OSS without checking the OSS vs. Enterprise feature boundary.</li>
    </ul>
  </li>
  <li><strong>[2–3 years] &quot;Walk through rotating a leaked Redis password or client API key in Kong with zero downtime. What happens if your Vault server goes down for 5 minutes?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Store <code>{vault://env/UPPERCASE_VAR}</code> references for <code>referenceable = true</code> fields (like <code>redis_password</code>, <code>jwt_secrets.secret</code>, <code>certificates.key</code>), and render non-referenceable fields like <code>keyauth_credentials[].key</code> at boot from <code>/run/secrets/*</code> via <code>envsubst</code> into RAM <code>tmpfs</code> (or use Kubernetes Secrets labeled <code>konghq.com/credential: key-auth</code>) — never plaintext in Git or logs. Rotate via an overlap window: publish <code>v2</code> alongside <code>v1</code>, reload/swap the gateway so both credentials work simultaneously, migrate clients to <code>v2</code> while monitoring <code>v1</code> usage down to zero, then revoke <code>v1</code>. During a Vault outage, the gateway must rely on its in-memory secret cache (stale-while-error) and emit alerts rather than failing live API traffic with 500/401.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Where else might that rotated key still leak even after you use Vault?&quot; (Answer: unredacted access logs capturing <code>x-api-key</code>/<code>Authorization</code>, <code>docker inspect</code> on plaintext env vars, or copying production Vault keys into dev/staging.)</li>
      <li><em>Common mistake:</em> Overwriting <code>v1</code> directly with <code>v2</code> in one shot, causing immediate <code>401</code> outages for every client that has not yet refreshed its key.</li>
    </ul>
  </li>
  <li><strong>[3+ years / Platform] &quot;A critical OpenSSL or HTTP/2 CVE affecting Kong drops mid-afternoon. Design your exact patching and rollback workflow across a 4-node production gateway cluster.&quot;</strong>
    <ul>
      <li><em>Model answer:</em> (1) Confirm exposure and pull the patched official release pinned by immutable <code>@sha256:...</code> digest; (2) scan with Trivy/Grype in CI and check release notes for breaking schema or DB migration steps (<code>migrations up</code> before nodes, <code>migrations finish</code> only after old nodes exit); (3) deploy to staging and run BOTH positive functional checks (<code>200</code>) and negative security regression checks (CVE repro returns <code>403</code>/fixed, banners stripped, <code>401</code> enforced); (4) roll out one node at a time in production — drain <code>gw-1</code> via <code>/status/ready</code> → <code>503</code>, swap image, smoke test <code>gw-1</code>, watch p95/5xx for a bake window, then advance to <code>gw-2..4</code>; (5) keep the previous pinned digest + Git SHA ready for instant single-command rollback.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Why is running only a positive <code>GET /health → 200</code> smoke test insufficient after a security patch?&quot; (Answer: a green <code>200</code> never proves the vulnerability is actually closed or that a security plugin wasn&#39;t silently skipped — you must test negative security assertions too.)</li>
      <li><em>Common mistake:</em> Running <code>docker compose pull &amp;&amp; docker compose up -d</code> simultaneously across all 4 nodes using <code>kong:latest</code>, causing simultaneous downtime and leaving no reproducible rollback artifact.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three hardening labs locally:</strong> Execute <code>node chay/api-gateway-8-3-bao-mat-admin/01-khoa-admin-api-va-rbac.mjs</code>, <code>02-vault-secrets-va-xoay-khoa.mjs</code>, and <code>03-cap-nhat-ban-va-rolling-upgrade.mjs</code> and inspect every phase of the output.</li>
    <li><strong>Extend RBAC in Demo 1:</strong> Open <code>chay/api-gateway-8-3-bao-mat-admin/01-khoa-admin-api-va-rbac.mjs</code>, add a new role <code>bookings-owner</code> scoped to <code>scopeTag: &#39;team-bookings&#39;</code> in <code>ADMIN_TOKENS</code>, and add two <code>callAdmin</code> test calls proving it receives <code>200</code> on <code>PATCH /services/bookings-svc</code> and <code>403 DENY_OUT_OF_SCOPE(team-bookings)</code> on <code>PATCH /services/rooms-svc</code>.</li>
    <li><strong>Trigger a failed CI secret lint in Demo 2:</strong> In <code>02-vault-secrets-va-xoay-khoa.mjs</code>, temporarily replace <code>{vault://labflow/redis_password}</code> inside <code>declarativeConfig</code> with a plaintext string and confirm <code>lintConfigForPlaintextSecrets</code> catches it (then restore the <code>{vault://...}</code> reference).</li>
    <li><strong>Test a failed smoke-test halt in Demo 3:</strong> In <code>03-cap-nhat-ban-va-rolling-upgrade.mjs</code>, simulate a broken patch where <code>gw-1</code> stays on <code>3.9.4-vuln</code> after draining, and confirm <code>runNodeSmokeTests(gw1)</code> prints <code>FAIL</code> so <code>gw-1</code> is NOT rejoined to the Edge LB while <code>gw-2</code> keeps serving live requests.</li>
  </ol>
  <p><strong>Done when:</strong> Your extended Demo 1 prints <code>[200]</code> for <code>bookings-owner</code> on <code>bookings-svc</code>, <code>[403]</code> on <code>rooms-svc</code>, and a matching redacted <code>audit</code> line; Demo 2 blocks your injected plaintext secret with <code>violations (1)</code> and returns <code>0</code> after restoring <code>{vault://...}</code>; and Demo 3 proves <code>gw-1</code> stays drained when a negative security smoke test fails.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Admin API Hardening</span><span class="v">Locking down Kong&#39;s control plane (<code>8001/8444</code> and Kong Manager <code>8002</code>) via <code>KONG_ADMIN_LISTEN=off</code>, loopback + SSH/VPN, or an internal mTLS/IP-restricted proxy.</span></div>
  <div class="kv"><span class="k">Least-Privilege RBAC</span><span class="v">Granting every human and CI bot only the minimum verbs and resource scopes required — implemented via GitOps + <code>CODEOWNERS</code> or an internal proxy on Kong OSS, or natively in Kong Enterprise.</span></div>
  <div class="kv"><span class="k">Vault Reference (<code>{vault://...}</code>)</span><span class="v">A secret pointer stored in declarative config so raw passwords and API keys stay out of Git, config exports, and logs, resolved into RAM at runtime.</span></div>
  <div class="kv"><span class="k">Dual-Key Overlap Rotation</span><span class="v">Accepting both old (<code>v1</code>) and new (<code>v2</code>) secrets simultaneously during migration before revoking <code>v1</code>, preventing <code>401</code> downtime.</span></div>
  <div class="kv"><span class="k">Stale-While-Error Cache</span><span class="v">Keeping last-known-good resolved secrets in gateway RAM if the external Vault server briefly goes offline so live user traffic survives.</span></div>
  <div class="kv"><span class="k">Image Digest Pinning (<code>@sha256:...</code>)</span><span class="v">Locking production containers to an immutable SHA-256 content hash rather than a mutable tag like <code>:latest</code>.</span></div>
  <div class="kv"><span class="k">Negative Security Smoke Test</span><span class="v">Automated post-patch check proving forbidden actions (missing key → <code>401</code>, traversal/admin probe → <code>403</code>, no leaked version banner) are genuinely blocked before cutover.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Zero public Admin APIs:</strong> Disable Admin API and Kong Manager completely (<code>KONG_ADMIN_LISTEN=off</code>, <code>KONG_ADMIN_GUI_LISTEN=off</code>) in immutable DB-less mode, or isolate <code>127.0.0.1:8001</code> behind SSH/VPN/mTLS — and NEVER publish <code>8001:8001</code> in Docker Compose because Docker bypasses UFW.</li>
  <li><strong>Know the OSS vs. Enterprise RBAC boundary:</strong> Native Admin RBAC is Kong Enterprise-only; on <code>kong:3.9</code> OSS, enforce least privilege using GitOps RBAC (<code>CODEOWNERS</code> + CI-only deployer) and/or a private Gatekeeper Proxy with structured audit logs.</li>
  <li><strong>Never commit plaintext secrets:</strong> Use case-sensitive <code>{vault://env/UPPERCASE_VAR}</code> references for <code>referenceable = true</code> fields (<code>redis_password</code>, <code>jwt_secrets.secret</code>, <code>certificates.key</code>), render non-referenceable <code>keyauth_credentials[].key</code> at boot into <code>tmpfs</code> via <code>envsubst</code> (or Kubernetes Secrets), isolate <code>dev/staging/prod</code> namespaces, and always redact auth headers in gateway logs.</li>
  <li><strong>Rotate without downtime and survive Vault hiccups:</strong> Use dual-key overlap windows (<code>v1</code> + <code>v2</code> → revoke <code>v1</code>) and stale-while-error in-memory caching so key rotation or brief Vault outages never break live users.</li>
  <li><strong>Patch on immutable digests with rolling drains:</strong> Ban <code>kong:latest</code>, pin scanned <code>@sha256:...</code> digests, strip version banners (<code>KONG_HEADERS=off</code>), and upgrade one node at a time behind <code>/status/ready</code> draining.</li>
  <li><strong>Gate every upgrade on positive AND negative smoke tests:</strong> A green <code>200</code> proves routes are alive; negative <code>401</code>/<code>403</code> and header checks prove your security controls and CVE patch actually hold before traffic shifts over.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Configuration Reference</span><span class="lc-sub">Official reference for <code>admin_listen</code>, <code>status_listen</code>, <code>headers</code>, TLS, and environment variable overrides (check edition notes against <code>kong:3.9</code> OSS).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway DB-less Mode Documentation</span><span class="lc-sub">How immutable declarative mode eliminates database attack surfaces and allows running Kong safely with Admin API disabled.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">decK — Declarative Configuration &amp; GitOps for Kong</span><span class="lc-sub">Reference for <code>deck file validate</code>, <code>deck gateway diff/sync</code>, and team-scoped GitOps workflows.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Deep dive into API5:2023 (Broken Function Level Authorization) and API8:2023 (Security Misconfiguration) at the API gateway layer.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4, 2021 outage</span><span class="lc-sub">Official postmortem illustrating why maintenance changes need staged rollouts, live verification gates, and out-of-band management paths.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.3 · Sự cố thật và bảo mật</span>
<h2>Gia cố Kong trên production: khoá phòng điều khiển, tách quyền theo vai trò, cất bí mật vào vault và vá lỗi không gián đoạn</h2>
<p class="lead">Ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a> bạn đã xoá bỏ điểm chết duy nhất ở cổng vào, và ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a> bạn đã thấy kẻ tấn công đi vòng qua gateway, đánh vào Admin API hở hoặc lợi dụng SSRF như thế nào. Bài này biến phòng thủ thành kỷ luật vận hành thực chiến: <strong>gia cố Kong (hardening — siết chặt bề mặt tấn công) để một chiếc laptop bị lộ, một dòng mở cổng Docker nhầm, một bí mật lỡ rò hay một lỗ hổng CVE mới công bố không thể giao nộp cả hệ thống backend của bạn.</strong> Bạn sẽ chạy thật ba bài thực hành Node.js 22+ chứng minh khoá Admin API kèm phân quyền RBAC, giải mã bí mật <code>{vault://...}</code> cùng xoay khoá không gián đoạn, và nâng cấp bản vá cuốn chiếu có ghim digest — song song với bộ cấu hình gia cố cho <code>kong:3.9</code> mã nguồn mở (OSS).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3 (Chỉ mở đúng cổng: ss, ufw và cách Docker đi vòng qua tường lửa)</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux &amp; Bash 9.3 (SSH: khoá, file cấu hình và đường hầm)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">Authentication 9.2 (Nền tảng RBAC)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-1-bi-mat">11.1 (Đưa bí mật vào tiến trình mà không đụng vào Git)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-2-xoay-khoa">11.2 (Xoay khoá không đá văng người dùng)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4 (Bí mật lỡ vào lịch sử Git)</a>, <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2 (Tag thì di chuyển, digest thì không)</a>, <a href="/courses/docker/learn?lessonSlug=dk-7-4-tmpfs-bi-mat">Docker 7.4 (tmpfs, gốc chỉ đọc và bí mật)</a>, và <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Web Security 8.3</a> / <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">11.2 (Dependabot, SBOM và quy trình vá lỗi)</a>: bài này KHÔNG giảng lại các phần nền đó, mà tập trung trọn vẹn vào <strong>gia cố Kong Gateway trên production</strong> trên bốn mặt trận rủi ro cao nhất: khoá Admin API, phân quyền RBAC (ranh giới OSS so với Enterprise), cất bí mật trong Vault và cập nhật bản vá không gián đoạn.</p></div>

<h3>1. Khoá Admin API, Kong Manager và bề mặt vỏ container</h3>
<p>Hãy quay lại hình ảnh toà nhà văn phòng nhiều công ty quen thuộc. Hai cổng proxy công khai (<code>8000</code> HTTP / <code>8443</code> HTTPS) là cửa kính ở sảnh nơi khách đi qua quầy lễ tân. Còn <strong>Admin API</strong> (cổng <code>8001</code> / <code>8444</code>) là <strong>phòng kỹ thuật phía sau quầy chứa cầu dao tổng và chùm chìa khoá vạn năng</strong>: bất kỳ ai bước vào phòng đó đều tắt được máy quẹt thẻ (<code>DELETE /plugins/key-auth</code>), sửa bảng chỉ tầng để lái lưu lượng về máy của mình, hoặc tự đúc một thẻ VIP mới. Và <strong>Kong Manager</strong> (cổng <code>8002</code>) là màn hình cảm ứng gắn ngay ngoài cửa phòng kỹ thuật — mở hớ hênh ra ngoài tức là trao luôn bảng điều khiển bấm chuột cả toà nhà cho người lạ.</p>
<p>Mặc định, ảnh <code>kong:3.9</code> OSS chỉ cho Admin API nghe trên <code>127.0.0.1:8001</code> (loopback — chỉ nội bộ bên trong container) và <strong>KHÔNG có xác thực sẵn</strong>. Mặc định đó chỉ an toàn cho tới khi lập trình viên mở nó ra ngoài để gọi cho tiện — và đó chính là nơi đa số sự cố lộ cổng quản trị bắt đầu.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 — Cách ly mạng</span><span class="lz-v">Tuyệt đối không mở <code>8001:8001</code> hay <code>8002:8002</code> ra <code>0.0.0.0</code>. Tốt nhất là tắt hẳn Admin API (<code>KONG_ADMIN_LISTEN=off</code> ở chế độ DB-less bất biến), hoặc chỉ nghe loopback / mạng riêng VPC và chỉ vào qua đường hầm SSH (SSH tunnel) hay VPN.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 — Cổng gác xác thực + RBAC</span><span class="lz-v">Nếu CI hoặc công cụ nội bộ bắt buộc phải gọi Admin API, đặt một reverse proxy nội bộ (hoặc Loopback Proxy) phía trước <code>127.0.0.1:8001</code> để ép TLS/mTLS, danh sách trắng IP (IP allowlist), kiểm vai trò RBAC và ghi nhật ký kiểm toán đã che bí mật.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 — Kênh cứu hộ ngoài băng (Out-of-Band)</span><span class="lz-v">Luôn giữ đường SSH/loopback độc lập KHÔNG đi qua Mặt phẳng dữ liệu công khai (<code>8000/8443</code>), tránh tự khoá mình ngoài cửa do vòng lặp phụ thuộc đã học ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 4 — Gia cố container &amp; ẩn phiên bản</span><span class="lz-v">Chạy bằng user không phải root (<code>kong</code>), gắn gốc tệp chỉ đọc (<code>read_only: true</code>) kèm <code>tmpfs</code> cho <code>/tmp</code> và dời thư mục chạy vào đó (<code>KONG_PREFIX=/tmp/kong</code>), tước toàn bộ quyền nhân Linux (<code>cap_drop: [ALL]</code>), tắt Kong Manager (<code>KONG_ADMIN_GUI_LISTEN=off</code>), và tắt header lộ phiên bản (<code>KONG_HEADERS=off</code>).</span></div>
</div>

<h4>Bốn mô hình khoá Admin API trên production — xếp từ bề mặt tấn công nhỏ nhất tới lớn hơn</h4>
<table>
  <thead>
    <tr><th>Mô hình</th><th>Cách hoạt động</th><th>Phù hợp nhất khi</th><th>Rủi ro cần canh chừng</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Tắt hẳn (<code>KONG_ADMIN_LISTEN=off</code>)</strong></td><td>Chế độ DB-less nạp tệp <code>kong.yml</code> chỉ đọc lúc khởi động; mọi thay đổi đi qua đổi container cuốn chiếu / GitOps</td><td>Cụm Docker/Kubernetes bất biến (an toàn nhất cho <code>kong:3.9</code> OSS!)</td><td>Không gọi <code>POST /config</code> nóng được — mỗi lần đổi cấu hình phải thay container theo quy trình rút tải êm</td></tr>
    <tr><td><strong>2. Chỉ nghe loopback + đường hầm SSH / Bastion</strong></td><td>Kong nghe <code>127.0.0.1:8001</code> nội bộ; người vận hành hoặc CI chui vào qua chuyển tiếp cổng SSH (<code>ssh -L</code>) hoặc WireGuard VPN</td><td>Một VPS gọn nhẹ (cỡ LabFlow / <code>cuongthai.com</code>) hoặc cụm DB-less nhỏ</td><td>Ai có quyền SSH vào máy chủ vẫn chạm được Admin API không xác thực nếu không tách quyền và ghi log</td></tr>
    <tr><td><strong>3. Reverse proxy riêng (Nginx/Envoy) + mTLS + RBAC</strong></td><td>Admin API nằm kín ở <code>127.0.0.1:8001</code>; một proxy nội bộ chuyên biệt kiểm chứng chỉ mTLS, danh sách trắng IP, quyền theo phương thức/đường dẫn và ghi audit log</td><td>Công ty nhiều đội chạy <code>kong:3.9</code> OSS cùng pipeline CI <code>decK</code></td><td>Thêm một cấu hình proxy phải bảo trì và vá lỗi; tuyệt đối không mở proxy này ra Internet</td></tr>
    <tr><td><strong>4. Admin API Loopback Proxy (Kong tự bọc chính nó)</strong></td><td>Kong mở một Route nội bộ trỏ vào <code>http://127.0.0.1:8001</code>, gắn sẵn plugin <code>key-auth</code>/<code>jwt</code> + <code>ip-restriction</code> + <code>acl</code></td><td>Đội muốn dùng ngay plugin của Kong để bảo vệ Admin API mà không cài thêm proxy khác</td><td><strong>Bẫy phụ thuộc vòng tròn!</strong> Một plugin toàn cục cấu hình lỗi có thể khoá luôn đường vào Admin API — bắt buộc phải giữ lối cứu hộ SSH/loopback riêng</td></tr>
  </tbody>
</table>

<p><strong>Nếu… thì sao? Nếu 2 giờ sáng sự cố xảy ra mà bạn đã đặt <code>KONG_ADMIN_LISTEN=off</code>, làm sao kiểm tra gateway còn khoẻ hay đang chạy route nào?</strong> Bạn KHÔNG cần mở lại cổng <code>8001</code>! Hãy bật <strong>Status API</strong> chỉ đọc của Kong để lấy <code>/status</code>, <code>/status/ready</code> và chỉ số Prometheus <code>/metrics</code> — các đường dẫn này không thể sửa route hay lộ bí mật. Hãy chọn đúng địa chỉ lắng nghe theo mô hình triển khai: dùng <code>KONG_STATUS_LISTEN=127.0.0.1:8100</code> khi Kong chạy thẳng trên máy chủ/VM hoặc chỉ phục vụ Docker <code>healthcheck</code> nội bộ bên trong chính container; còn khi Edge LB hoặc Prometheus chạy ở <strong>container khác</strong> trên mạng Docker riêng (như <code>labflow-internal</code>, không dùng <code>network_mode: host</code>), <code>127.0.0.1:8100</code> chỉ nghe bên trong container <code>kong</code> nên container khác không gọi tới được — lúc đó bắt buộc đặt <code>KONG_STATUS_LISTEN=0.0.0.0:8100</code> và <strong>TUYỆT ĐỐI không ánh xạ cổng <code>8100</code> trong <code>ports:</code></strong>. Còn để biết chính xác bộ route đang chạy, xem đúng mã commit Git (SHA) hoặc mẫu tệp cấu hình gắn chỉ đọc trong container đó.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — Khai báo <code>ports: [&quot;8001:8001&quot;]</code> trong Docker Compose rồi yên tâm vì máy chủ đã bật tường lửa UFW.</strong> Như bạn đã biết ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3</a>, Docker tự chèn luật <code>iptables</code> DNAT đứng TRƯỚC chuỗi lọc của UFW. Viết <code>&quot;8001:8001&quot;</code> nghĩa là nghe trên <code>0.0.0.0:8001</code> và âm thầm chọc thủng UFW ra thẳng Internet công cộng — bot tự động quét cổng <code>8001</code> liên tục sẽ xoá plugin hoặc chiếm quyền điều khiển gateway chỉ trong vài phút (lỗi <strong>OWASP API8:2023 Security Misconfiguration</strong> — cấu hình bảo mật sai). Nếu bắt buộc phải ánh xạ ra máy chủ thật, LUÔN ghi rõ loopback <code>&quot;127.0.0.1:8001:8001&quot;</code> — hoặc tốt nhất là bỏ hẳn cổng <code>8001</code> khỏi <code>ports:</code> và đặt <code>KONG_ADMIN_LISTEN=off</code>.</p></div>

<h4>Vì sao phải ẩn header phiên bản và siết vỏ container?</h4>
<p>Mặc định, Kong gắn thêm các header như <code>Server: kong/3.9.x</code>, <code>Via</code> và header đo độ trễ vào response. Tiết lộ đúng số phiên bản chẳng khác nào dán biển "khoá nhà tôi đời 3.9.4" để máy quét lỗ hổng chọn đúng payload khai thác. Đặt <code>KONG_HEADERS=off</code> giúp tắt sạch các dấu hiệu nhận dạng đó. Kết hợp thêm gia cố container Linux — chạy user thường <code>kong</code>, hệ tệp gốc chỉ đọc kèm <code>tmpfs</code> (bộ nhớ tạm trên RAM), và <code>cap_drop: [ALL]</code> — để dù kẻ xấu có khai thác được lỗi phân tích gói tin bên trong tiến trình worker, chúng cũng không ghi đè được tệp nhị phân hay cấy cửa hậu lên đĩa. (Bạn sẽ học kỹ về container non-root, quyền nhân Linux và công cụ kiểm định <code>docker-bench-security</code> ở <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-6-2-non-root">Cloud &amp; Container Security 6.2</a>.)</p>

<h3>2. RBAC cho tầng quản trị Kong: ranh giới OSS so với Enterprise và hai cách làm thực chiến</h3>
<p>Ở dự án cá nhân một người làm, một chiếc chìa khoá admin trông có vẻ gọn. Nhưng ngay khi đồ án nhóm SWP391 (LabFlow) hoặc dự án lúc đi OJT ở FPT Software lớn lên thành 3–5 service — Phòng lab (Node.js), Đặt lịch (Spring Boot), Thông báo và kỹ sư Platform/DevOps — việc phát chung quyền quản trị tối cao cho mọi người là quả bom nổ chậm. Một lập trình viên đội Phòng lab vào chỉnh timeout có thể lỡ tay xoá nhầm plugin <code>jwt</code> toàn cục hoặc ghi đè route của đội Đặt lịch.</p>
<p><strong>RBAC (Role-Based Access Control — phân quyền dựa trên vai trò)</strong> áp dụng <strong>Nguyên tắc đặc quyền tối thiểu (Principle of Least Privilege)</strong>: mỗi con người và mỗi bot tự động chỉ được cấp ĐÚNG hành động và phạm vi tài nguyên cần cho công việc của mình, không thừa một quyền nào.</p>

<div class="callout warn"><p><strong>Ranh giới quan trọng giữa Kong 3.9 OSS và Enterprise:</strong> Tính năng <strong>Admin RBAC tích hợp sẵn</strong> của Kong (<code>rbac = on</code>, tài khoản/vai trò quản trị, Workspace và luật quyền chi tiết ngay trên Admin API <code>:8001</code> lẫn Kong Manager) thuộc <strong>bản trả phí Kong Enterprise</strong> — KHÔNG có trong ảnh mã nguồn mở Apache-2.0 <code>kong:3.9</code>. Đừng chép biến <code>KONG_ENFORCE_RBAC=on</code> từ tài liệu bản thương mại mới trên <code>developer.konghq.com</code> rồi thắc mắc vì sao <code>kong:3.9</code> OSS không kích hoạt nó!</p></div>

<p>Vậy các công ty chạy <code>kong:3.9</code> OSS làm sao áp RBAC chuẩn production mà không phải mua bản quyền Enterprise? Họ dùng hai kiến trúc đã kiểm chứng rộng rãi:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Vai trò 1 — Viewer</span><span class="lz-t">Trực sự cố / Kiểm toán</span><span class="lz-d">Chỉ được ĐỌC (<code>GET /services</code>, <code>/status</code>, chỉ số Prometheus, kho Git). Bị chặn cứng mọi lệnh <code>POST</code>, <code>PATCH</code>, <code>DELETE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Vai trò 2 — Team Owner</span><span class="lz-t">Đội Rooms / Bookings</span><span class="lz-d">Chỉ sửa được thư mục của đội mình trong Git (<code>gateway/services/rooms.yaml</code> qua <code>CODEOWNERS</code>) hoặc đúng phạm vi nhãn (<code>team-rooms</code>) — không đụng được đội khác hay plugin bảo mật toàn cục.</span></div>
  <div class="lz-step"><span class="lz-k">Vai trò 3 — Platform Admin</span><span class="lz-t">Phụ trách Gateway / Bảo mật</span><span class="lz-d">Sở hữu các plugin toàn cục (<code>key-auth</code>, <code>jwt</code>, <code>rate-limiting</code>, <code>ip-restriction</code>), duyệt merge lên production và giữ kênh SSH cứu hộ khẩn cấp.</span></div>
  <div class="lz-step"><span class="lz-k">Vai trò 4 — CI Deployer</span><span class="lz-t">Danh tính máy GitOps</span><span class="lz-d">Chủ thể DUY NHẤT được nạp cấu hình khai báo (<code>POST /config</code> hoặc <code>deck gateway sync</code>) qua mạng riêng — bị cấm gọi lệnh <code>DELETE</code> mệnh lệnh rời rạc.</span></div>
</div>

<table>
  <thead>
    <tr><th>Cách triển khai RBAC</th><th>Chạy trên <code>kong:3.9</code> OSS?</th><th>Quyền nằm ở đâu</th><th>Nhật ký kiểm toán (Audit Trail)</th><th>Phù hợp nhất khi</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mô hình A — GitOps RBAC</strong> (Git + <code>CODEOWNERS</code> + GitHub Environments + <code>decK</code>/DB-less)</td><td><strong>Có (Khuyên dùng)</strong></td><td>Quyền kho Git, luật bảo vệ nhánh, người duyệt PR, danh tính CI runner</td><td>Mọi thay đổi đều là một commit Git + lịch sử duyệt PR + log chạy CI</td><td>Đa số đội dùng OSS — không con người nào cầm token ghi trực tiếp vào production</td></tr>
    <tr><td><strong>Mô hình B — Proxy-Level RBAC</strong> (Proxy gác cổng đứng trước <code>127.0.0.1:8001</code>)</td><td><strong>Có</strong></td><td>Proxy nội bộ ánh xạ token/chứng chỉ mTLS → tập <code>(method, path, tag scope)</code> được phép</td><td>Audit Log có cấu trúc ngay trên proxy (ai, vai trò, IP, mã trạng thái, lý do)</td><td>Khi nhiều công cụ nội bộ hoặc script trực sự cố cần gọi trực tiếp Admin API</td></tr>
    <tr><td><strong>Mô hình C — Kong Enterprise Native RBAC</strong></td><td>Không (Bản trả phí)</td><td>Tích hợp thẳng trong cơ sở dữ liệu Control Plane &amp; Workspaces của Kong</td><td>Audit log tích hợp sẵn của Kong Enterprise</td><td>Tập đoàn lớn hàng chục đội cần đa không gian làm việc (Workspaces) + RBAC trên giao diện web</td></tr>
  </tbody>
</table>

<p>Bạn thấy sự liền mạch chưa: Mô hình A xây tiếp ngay trên quy trình GitOps ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-1-3-khai-bao">Bài 1.3</a>, còn Mô hình B là thứ bạn sẽ chạy kiểm chứng tận mắt ở <strong>Demo 1</strong> bên dưới. Thực tế các đội OSS thường <strong>kết hợp cả hai</strong>: con người chỉ mở và duyệt PR trên Git (Mô hình A), còn lớp Proxy gác cổng nội bộ (Mô hình B) khoá chặt token của <code>ci-deployer</code> vào đúng dải IP CI runner riêng và chỉ cho phép <code>POST /config</code> khai báo — nhờ vậy kể cả khi token CI lọt ra ngoài, kẻ xấu vẫn không gọi được từ Internet và không thể xoá rời rạc từng plugin bảo mật!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — Dùng chung một token &quot;admin&quot; vĩnh viễn cho cả nhóm lập trình viên và mọi pipeline CI.</strong> Nhiều đội tạo một chuỗi token tĩnh đặt trước proxy nội bộ rồi gửi vào nhóm chat để ai cần gỡ lỗi thì dùng. Sáu tháng sau, một bạn thực tập hết kỳ OJT hoặc một máy cá nhân dính mã độc, bạn dính liền hai thảm hoạ: (1) audit log chỉ ghi <code>actor=shared-admin</code> nên chẳng biết ai vừa sửa production; (2) muốn đổi token đó lại sợ đánh sập năm pipeline CI cùng lúc. Nguyên tắc cứng: <strong>mỗi người và mỗi bot một danh tính riêng</strong>, mặc định con người chỉ có quyền đọc, mọi lệnh ghi lên production đi qua PR + CI.</p></div>

<h3>3. Bí mật trong Vault và xoay khoá không gián đoạn</h3>
<p>Hãy điểm mặt toàn bộ những thứ nhạy cảm nằm trong một hệ thống Kong production:</p>
<ul>
  <li><strong>Mật khẩu kho dữ liệu:</strong> <code>KONG_PG_PASSWORD</code> (nếu chạy chế độ Postgres) và <code>redis_password</code> trong plugin <code>rate-limiting</code> (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-3-2-redis-cum">Bài 3.2</a>).</li>
  <li><strong>Khoá khách hàng và khoá ký:</strong> API key của consumer (<code>keyauth_credentials</code>), chuỗi bí mật ký JWT HMAC (<code>jwt_secrets</code>), client secret của OAuth2 (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-1-key-auth">Bài 2.1</a>).</li>
  <li><strong>Khoá riêng mật mã (private key):</strong> khoá riêng TLS cho cổng HTTPS công khai (<code>8443</code>) và mTLS nội bộ xuống service (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-2-4-acl-mtls">Bài 2.4</a>).</li>
  <li><strong>Thông tin xác thực tầng quản trị:</strong> token hoặc chứng chỉ mTLS mà CI/CD dùng để gọi Admin Gatekeeper Proxy.</li>
</ul>

<p>Nếu chỉ một trong số đó bị viết trần vào <code>kong.yml</code> rồi đẩy lên Git, bí mật đó coi như đã lộ vĩnh viễn (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4</a>). Nguy hiểm hơn, ngay cả khi bạn không đưa vào Git, nếu đẩy bí mật trần qua Admin API thì bất kỳ ai có quyền đọc <code>GET /config</code> hay chạy <code>deck gateway dump</code> đều thu hoạch trọn bộ mật khẩu chỉ bằng một lệnh.</p>

<h4>Mẫu tham chiếu Vault: chỉ ghi "địa chỉ ngăn tủ" vào cấu hình, giải mã giá trị thật trong RAM</h4>
<p>Hãy nghĩ về toà nhà văn phòng. Không ai in mã PIN két sắt lên cuốn sổ hướng dẫn đặt ở quầy lễ tân. Cuốn sổ chỉ ghi một con trỏ: <em>&quot;Lấy khoá đang dùng ở ngăn số 4 trong phòng két sắt.&quot;</em> Trong Kong 3.x, cú pháp con trỏ đó là <strong>Vault reference (tham chiếu kho bí mật)</strong>:</p>
<p><code>{vault://env/REDIS_PASSWORD}</code> hoặc <code>{vault://hcv/labflow/redis_password}</code></p>
<p>Khi nạp <code>kong.yml</code>, Kong giữ nguyên chuỗi con trỏ <code>{vault://...}</code> trong siêu dữ liệu cấu hình (nên tệp Git và bản xuất cấu hình KHÔNG BAO GIỜ chứa mật khẩu thật!) và chỉ giải mã giá trị thật vào bộ nhớ RAM lúc chạy. Cần chú ý quy tắc chữ hoa/thường của kho <code>env</code> vault tích hợp sẵn trên <code>kong:3.9</code>: hãy export biến bằng <strong>CHỮ HOA, nối bằng gạch dưới</strong> và viết tham chiếu đúng y tên đó (ví dụ export <code>REDIS_PASSWORD</code> thì viết <code>{vault://env/REDIS_PASSWORD}</code>). Tài liệu Kong còn có cách viết chữ thường nối gạch ngang như <code>{vault://env/redis-password}</code>; dùng một cách viết giống hệt nhau ở mọi nơi để khỏi gặp lỗi <code>no value found</code>, và khoá học này giữ đúng cách đó.</p>

<div class="callout warn"><p><strong>Lưu ý ranh giới Kong 3.9 OSS so với Enterprise cho Vault backend &amp; giới hạn <code>referenceable = true</code>:</strong> Kho <strong><code>env</code> vault</strong> tích hợp sẵn (<code>{vault://env/&lt;TEN_BIEN_HOA&gt;}</code>, đọc từ biến môi trường được bơm vào container lúc chạy) dùng được trên <strong>Kong OSS</strong>, còn các trình kết nối trực tiếp tới máy chủ vault bên ngoài như HashiCorp Vault (<code>hcv</code>), AWS Secrets Manager (<code>aws</code>), GCP Secret Manager (<code>gcp</code>) và Azure Key Vault (<code>azure</code>) nằm trong bộ quản lý bí mật bản thương mại / Enterprise của Kong. Một giới hạn kỹ thuật tối quan trọng khác trên <code>kong:3.9</code> OSS: <strong>chỉ những trường được đánh dấu <code>referenceable = true</code> trong schema mới giải mã được <code>{vault://...}</code></strong> — chẳng hạn <code>rate-limiting.config.redis_password</code>, <code>certificates.key</code>, <code>jwt_secrets.secret</code> và <code>KONG_PG_PASSWORD</code>. Ngược lại, trong <code>key-auth/daos.lua</code> của <code>kong:3.9</code> OSS, trường <strong><code>keyauth_credentials[].key</code> KHÔNG đánh dấu <code>referenceable = true</code></strong>: nếu bạn viết <code>key: &quot;{vault://env/...}&quot;</code>, Kong coi nguyên văn chuỗi đó là API key hợp lệ và trả <code>401 Unauthorized</code> cho mọi khoá thật của client! Với <code>keyauth_credentials</code> ở chế độ DB-less, hãy lưu mẫu không chứa bí mật (<code>kong.yml.tmpl</code>) trong Git và sinh/điền khoá lúc container khởi động ra bộ nhớ RAM <code>tmpfs</code> bằng <code>envsubst</code> đọc từ <code>/run/secrets/*</code> (minh hoạ ở Mục 5), hoặc dùng Kubernetes Secret có nhãn <code>konghq.com/credential: key-auth</code>. Kết hợp trình nạp bí mật ngoài (HashiCorp Vault Agent, AWS Secrets Manager CSI hoặc Docker Secrets tại <code>/run/secrets/...</code>) với <code>{vault://env/...}</code> cho các trường hỗ trợ cùng bước render template lúc khởi động cho <code>key-auth</code> giúp bí mật trần biến mất 100% khỏi Git và ảnh Docker! (Bạn sẽ học sâu về HashiCorp Vault, AWS KMS và SOPS ở <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-4-2-kho-bi-mat">Cloud &amp; Container Security 4.2</a> và <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-9-2-kms">Applied Cryptography 9.2</a>.)</p></div>

<h4>Xoay bí mật không gián đoạn (dual-secret rotation) và sống sót khi Vault mất kết nối</h4>
<p>Một bí mật không xoay được là một quả bom hẹn giờ. Tuyệt đối không xoay khoá ký JWT, API key hay mật khẩu Redis bằng cách ghi đè thẳng <code>v1</code> bằng <code>v2</code> trong một bước — mọi app điện thoại hay microservice đang cầm <code>v1</code> sẽ lập tức ăn lỗi <code>401 Unauthorized</code> hàng loạt! Hãy dùng <strong>quy trình xoay gối đầu 4 bước</strong> (chứng minh chạy thật cho trường <code>jwt_secrets</code> có <code>referenceable = true</code> ở Demo 2, và áp dụng y hệt cho <code>keyauth_credentials</code> render từ template kèm thay container cuốn chiếu):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phát hành v2 song song v1</span><span class="lz-d">Ghi bí mật mới vào <code>jwt_secret_next</code> (hoặc khe bí mật thứ hai trong <code>/run/secrets/*</code>) trong khi giữ nguyên <code>v1</code>. Cả hai bí mật cùng hợp lệ một lúc.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cửa sổ gối đầu (Overlap window)</span><span class="lz-d">Cập nhật dần <code>v2</code> sang các client/service. Theo dõi chỉ số và log của gateway cho tới khi lượt gọi dùng <code>v1</code> tụt về 0.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chuyển hẳn &amp; thu hồi v1</span><span class="lz-d">Đưa <code>v2</code> lên khe chính và gỡ <code>v1</code>. Khoá cũ <code>v1</code> lập tức nhận <code>401</code> trong khi <code>v2</code> vẫn thông suốt <code>200</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giữ bộ đệm RAM khi Vault trục trặc</span><span class="lz-d">Nếu máy chủ Vault tạm sập 5 phút, gateway dùng lại giá trị tốt gần nhất trong RAM (stale-while-error) và bắn cảnh báo — KHÔNG làm sập lưu lượng người dùng thật!</span></div>
</div>

<div class="note-ct"><p><strong>Bài học từ sự cố thật trên <code>cuongthai.com</code> (10/10/2026):</strong> Chạy test/dev ở máy cá nhân nhưng dùng nhầm khoá Cloudflare R2 thật khiến <strong>98 tệp rác</strong> lọt lên bucket production, và một lượt chạy tự động bắn email báo cáo thật ra ngoài gây hàng chục thư bị trả về. Hãy áp dụng đúng kỷ luật đó cho bí mật của Kong: tách cứng <strong>không gian tên Vault riêng theo từng môi trường</strong> (<code>dev/</code>, <code>staging/</code>, <code>prod/</code>), không bao giờ cấp quyền đọc nhánh <code>prod/</code> cho laptop lập trình viên, và dùng bộ khoá hộp cát riêng cho Docker Compose ở máy nhà.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 3 — Đã cất bí mật vào Vault, nhưng lại để lộ thẳng ra access log hoặc lệnh <code>docker inspect</code>.</strong> Cú pháp <code>{vault://...}</code> bảo vệ kho Git của bạn, nhưng hai lỗ hổng thầm lặng vẫn làm rò khoá mỗi tuần: (1) bật ghi toàn bộ header request trong <code>http-log</code>/<code>file-log</code> mà quên che <code>Authorization</code> và <code>x-api-key</code> (đã học ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-5-1-log">Bài 5.1</a>), biến kho log tập trung thành mỏ vàng chứa khoá sống; và (2) viết thẳng mật khẩu trong khối <code>environment:</code> của <code>docker-compose.yml</code> để ai chạy <code>docker inspect</code> cũng đọc được hết. Hãy ưu tiên Docker Secrets (<code>/run/secrets/...</code> trên <code>tmpfs</code>) nạp qua một đoạn entrypoint nhỏ và bắt buộc che bí mật (<code>[REDACTED]</code>) ở mọi mẫu log của gateway.</p></div>

<h3>4. Cập nhật bản vá, ghim digest và nâng cấp cuốn chiếu an toàn</h3>
<p>Dù Admin API đã khoá kín, RBAC đã chặt và mọi bí mật đã nằm trong Vault, một gateway bỏ quên cập nhật bản vá vẫn có thể bị đánh sập. Hãy nhớ từ <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-1-kong-vs-nginx">Bài 7.1</a> xem bên trong một container <code>kong:3.9</code> chứa những gì: <strong>thư viện Linux nền + OpenSSL + Nginx/OpenResty + LuaJIT + lõi Kong + các plugin</strong>. Vì Kong đứng hứng trực tiếp lưu lượng HTTP/TLS từ cả Internet, một lỗ hổng <strong>CVE (Common Vulnerabilities and Exposures — mã định danh lỗ hổng bảo mật công khai)</strong> nghiêm trọng ở OpenSSL, bộ phân tích HTTP/2 của Nginx hay lỗi chuẩn hoá đường dẫn trong Kong có thể gây từ chối dịch vụ (DoS) hoặc vượt qua bước xác thực trước khi một dòng code Node.js hay Spring Boot nào kịp chạy.</p>

<h4>Nguyên tắc 1: Cấm dùng <code>kong:latest</code> — ghim đúng phiên bản VÀ mã băm digest SHA-256 bất biến</h4>
<ul>
  <li><strong><code>kong:latest</code> (Cấm trên production):</strong> Là con trỏ di động. Ngày mai nó có thể nhảy sang bản lớn mới gây vỡ cấu hình, hoặc làm <code>gw-2</code> kéo về bản khác với <code>gw-1</code> khi mở rộng thêm node.</li>
  <li><strong><code>kong:3.9.5</code> (Tối thiểu cho môi trường dev):</strong> Chốt rõ bản vá cụ thể (nhắc lại sự thật đã kiểm của khoá: <code>kong:3.9</code> là nhánh OSS giấy phép Apache-2.0, đã bỏ ảnh Alpine từ bản 3.4; còn tài liệu thương mại mới trên <code>developer.konghq.com</code> đã tới bản 3.17 có tính năng không tồn tại trên <code>3.9</code>). Tuy vậy, tag trên registry vẫn có thể bị ghi đè (<a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2</a>).</li>
  <li><strong><code>kong:3.9.5@sha256:&lt;mã_băm_64_ký_tự&gt;</code> (Chuẩn production):</strong> Khoá mật mã tới từng byte của đúng ảnh bạn đã kiểm thử trên staging. Không một lần dựng lại âm thầm hay sự cố chuỗi cung ứng nào đổi tráo được tệp chạy trên production.</li>
</ul>

<h4>Nguyên tắc 2: Quy trình vá lỗ hổng bảo mật 5 bước có kỷ luật</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Theo dõi khuyến cáo &amp; quét ảnh tự động trong CI</div><div class="lz-nsub">Đăng ký nhận thông báo bảo mật của Kong, Nginx, OpenSSL; tự động mở PR nâng bản bằng Dependabot/Renovate; quét mọi digest ứng viên trong CI (vd Trivy/Grype — bạn sẽ thực hành đọc kết quả Trivy ở <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-5-2-trivy">Cloud &amp; Container Security 5.2</a> và kỷ luật cửa sổ vá lỗi ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-1-va-loi">Vận hành hệ thống lớn 8.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phân loại mức độ khẩn cấp &amp; đọc ghi chú nâng cấp</div><div class="lz-nsub">Lỗ hổng vượt xác thực hoặc thực thi mã từ xa (RCE) trên mặt tiền Internet phải vá khẩn trong vài giờ; lỗi mức thấp ở plugin không dùng thì đợi cửa sổ bảo trì hằng tuần. Luôn đọc release notes để rà trường cấu hình cũ bị loại bỏ và bước migration CSDL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy CẢ kiểm thử dương tính lẫn âm tính trên staging</div><div class="lz-nsub">Kiểm tra các route cốt lõi vẫn trả <code>200 OK</code> (dương tính) VÀ kiểm tra rào chắn bảo mật còn giữ vững: thiếu API key trả <code>401</code>, mẫu vượt đường dẫn/chạm admin trả <code>403</code>, header phiên bản vẫn bị ẩn (âm tính).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nâng cấp cuốn chiếu không gián đoạn (từng node một)</div><div class="lz-nsub">Ở <strong>chế độ DB-less</strong>: rút tải <code>gw-1</code> (<code>/status/ready</code> → <code>503</code>), tráo sang ảnh đã vá, chạy smoke test thẳng vào <code>gw-1</code>, cho nhập lại Edge LB rồi mới làm tiếp <code>gw-2</code>. Ở <strong>chế độ Postgres</strong>: chạy nâng cấp CSDL hai pha của Kong (<code>kong migrations up</code> trong khi node cũ vẫn phục vụ → dựng node mới → chỉ chạy <code>kong migrations finish</code> sau khi toàn bộ node cũ đã tắt hẳn).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Luôn giữ sẵn đường quay lui tức thì</div><div class="lz-nsub">Ghi chốt sẵn digest ảnh cũ đang chạy ngon và mã commit SHA trước khi nâng cấp (tuyệt đối không đẩy con trỏ <code>HEAD</code> trôi!). Nếu node đầu tiên vừa vá tăng 5xx hoặc độ trễ, dừng ngay lập tức và tráo về bản cũ.</div></div></div>
</div>

<h4>Góc kẻ xấu &amp; bài học từ các sự cố thật</h4>
<ul>
  <li><strong>OWASP API8:2023 (Cấu hình bảo mật sai) &amp; API5:2023 (Lỗi phân quyền mức chức năng):</strong> Kẻ xấu chạy máy quét liên tục toàn Internet để săn cổng Admin mặc định (<code>8001</code>), bắt header <code>Server: kong/...</code> để ghép với danh sách CVE chưa vá, và thử lỗi lệch chuẩn hoá đường dẫn giữa lớp chặn ở gateway với router của backend (vd <code>/api/public/../admin/export</code>).</li>
  <li><strong>Sự cố toàn cầu của Meta (04/10/2021 — theo bài kỹ thuật chính thức của chính Meta trên <code>engineering.fb.com</code>):</strong> Một lệnh bảo trì định kỳ cắt đứt toàn bộ kết nối mạng xương sống giữa các trung tâm dữ liệu; công cụ kiểm duyệt tự động dính lỗi nên không chặn lại; máy chủ DNS tự rút quảng bá tuyến BGP trên toàn cầu; và đội ngũ kỹ sư bị chậm khắc phục vì công cụ quản trị nội bộ phụ thuộc vào chính mạng đang sập. <em>Bài học cho bước vá lỗi gateway:</em> không bao giờ đẩy thay đổi bảo trì đồng loạt lên 100% node, không tin mỗi bước kiểm tĩnh mà bỏ qua smoke test thật, và luôn giữ kênh quản trị ngoài băng!</li>
  <li><strong>Bài học vận hành thật của <code>cuongthai.com</code> (<code>18/08/2026</code>, <code>02/07/2026</code>, <code>23/09/2026</code>):</strong> Ngày <code>18/08/2026</code>, chọn nhầm Dockerfile nền Alpine/musl cho Prisma glibc khiến build xanh, đẩy xanh, tráo xanh rồi API chết <strong>502 khoảng bảy phút</strong>; ngày <code>02/07/2026</code>, bản build thiếu route <code>/api/v1/gifs</code> gây <code>404</code>; ngày <code>23/09/2026</code>, đẩy con trỏ <code>HEAD</code> lúc chạy thay vì SHA cố định làm lọt 26 commit chưa kiểm. Cả ba vụ đều chứng minh vì sao vá gateway BẮT BUỘC phải ghim digest + commit SHA và chốt cửa bằng cả smoke test dương tính lẫn âm tính trước khi đổ lưu lượng thật!</li>
</ul>

<h3>5. Chạy thử từng bước: 3 demo gia cố chạy thật bằng Node.js + cấu hình Kong 3.9 OSS chuẩn production</h3>
<p>Giống xuyên suốt khoá học, ta tách rạch ròi hai lớp: (1) <strong>ba kịch bản Node.js 22+ chạy thật</strong> trong thư mục <code>chay/api-gateway-8-3-bao-mat-admin/</code> trên <code>127.0.0.1</code> (dải cổng của khoá <code>21431–21443</code>, không cần cài gói ngoài) — toàn bộ khối kết quả bên dưới chép nguyên văn từ một lần chạy thật trên máy soạn (macOS arm64, <strong>Node v26.8.1</strong> — máy bạn có thể khác đôi chút về thứ tự/thời gian); và (2) <strong>bộ cấu hình Docker Compose, tệp <code>kong.yml</code>, lệnh đường hầm SSH và lệnh <code>curl</code> cho <code>kong:3.9</code> OSS</strong> để bạn tự chạy trên máy mình (đoạn này chưa chạy trên máy soạn vì máy soạn không cài Docker và Kong — không kèm khối kết quả bịa).</p>

<h4>Demo 1 — Khoá Admin API bằng Proxy gác cổng RBAC, tắt hẳn Admin API ở DB-less và ghi Audit Log</h4>
<p>Chạy <code>node chay/api-gateway-8-3-bao-mat-admin/01-khoa-admin-api-va-rbac.mjs</code>. Chương trình dựng hai service LabFlow giả lập (<code>:21431</code>, <code>:21432</code>), Mặt phẳng dữ liệu công khai (<code>:21433</code>), Admin API gốc chỉ nghe loopback (<code>:21434</code>) và Proxy gác cổng Admin (<code>:21435</code>) áp 3 lớp: Danh sách trắng IP → Xác thực token → RBAC tối thiểu → Nhật ký kiểm toán che token. Sang Pha 2, chương trình đóng hẳn cổng Admin (mô phỏng <code>KONG_ADMIN_LISTEN=off</code>) và chứng minh Mặt phẳng dữ liệu công khai vẫn phục vụ bình thường:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-8-3-bao-mat-admin/01-khoa-admin-api-va-rbac.mjs</span>
<span class="tok-comment">// Lớp 1: Danh sách trắng IP (chặn IP Internet công cộng dù kẻ xấu cầm token admin thật)</span>
if (!ALLOWED_ADMIN_IPS.has(clientIp)) {
  recordAudit({ actor: &#39;unknown&#39;, role: &#39;none&#39;, ip: clientIp, method, path, status: 403, decision: &#39;DENY_IP_NOT_ALLOWED&#39; });
  return sendJson(res, 403, { error: &#39;ip_not_allowed&#39;, clientIp });
}

<span class="tok-comment">// Lớp 3: Phân quyền RBAC tối thiểu theo vai trò (viewer, team-owner, ci-deployer, platform-admin)</span>
if (principal.role === &#39;viewer&#39;) {
  allowed = method === &#39;GET&#39;;
  if (!allowed) reason = &#39;DENY_VIEWER_READ_ONLY&#39;;
} else if (principal.role === &#39;team-owner&#39;) {
  if (method === &#39;GET&#39;) {
    allowed = true;
  } else if (method === &#39;PATCH&#39; &amp;&amp; path.startsWith(&#39;/services/&#39;)) {
    const svcName = path.split(&#39;/&#39;)[2];
    const target = state.services[svcName];
    allowed = Boolean(target &amp;&amp; target.tag === principal.scopeTag);
    if (!allowed) reason = &#39;DENY_OUT_OF_SCOPE(&#39; + principal.scopeTag + &#39;)&#39;;
  } else {
    allowed = false;
    reason = &#39;DENY_GLOBAL_OR_DESTRUCTIVE_OP&#39;;
  }
} else if (principal.role === &#39;ci-deployer&#39;) {
  <span class="tok-comment">// Bot GitOps: chỉ được đọc và nạp khai báo POST /config (cấm gọi DELETE mệnh lệnh)</span>
  allowed = method === &#39;GET&#39; || (method === &#39;POST&#39; &amp;&amp; path === &#39;/config&#39;);
  if (!allowed) reason = &#39;DENY_DECLARATIVE_ONLY&#39;;
}</code></pre>

<div class="out">=== PHASE 1: Hardened Admin Gatekeeper (IP Allowlist + Auth + RBAC) ===
  [403] Public Internet IP with valid admin token -&gt; {"error":"ip_not_allowed","clientIp":"203.0.113.77"}
  [401] Private IP without token -&gt; {"error":"admin_auth_required"}
  [200] viewer -&gt; GET /services (allowed) -&gt; {"configVersion":"v1.0.0","services":{"rooms-svc":{"url":"http://127.0.0.1:21431","tag":"team-rooms"},"bookings-svc":{"url":"http://127.0.0.1:21432","tag":"team-bookings"}}}
  [403] viewer -&gt; DELETE /plugins/key-auth (blocked) -&gt; {"error":"rbac_denied","role":"viewer","reason":"DENY_VIEWER_READ_ONLY"}
  [200] team-rooms -&gt; PATCH /services/rooms-svc (own scope) -&gt; {"updated":"rooms-svc","timeoutMs":2500}
  [403] team-rooms -&gt; PATCH /services/bookings-svc (other team) -&gt; {"error":"rbac_denied","role":"team-owner","reason":"DENY_OUT_OF_SCOPE(team-rooms)"}
  [201] ci-deployer -&gt; POST /config (declarative GitOps reload) -&gt; {"applied":true,"configVersion":"v1.2.0-git-sha-9f3a"}
  [403] ci-deployer -&gt; DELETE /plugins/key-auth (imperative blocked) -&gt; {"error":"rbac_denied","role":"ci-deployer","reason":"DENY_DECLARATIVE_ONLY"}

=== PHASE 2: Immutable DB-less Mode (KONG_ADMIN_LISTEN=off) ===
  Admin API listeners closed (simulating KONG_ADMIN_LISTEN=off).
  Probe raw Admin API :21434 -&gt; BLOCKED (ECONNREFUSED)
  Data Plane :21433 /api/rooms (valid key)   -&gt; HTTP 200 {"gatewayConfig":"v1.2.0-git-sha-9f3a","upstream":{"service":"rooms-node","path":"/api/rooms","data":["Lab-A101","Lab-B202"]}}
  Data Plane :21433 /api/rooms (missing key) -&gt; HTTP 401 (key-auth still enforced)

=== PHASE 3: Structured Admin Audit Log (zero tokens printed) ===
  audit actor=unknown role=none ip=203.0.113.77 GET /services status=403 decision=DENY_IP_NOT_ALLOWED
  audit actor=anonymous role=none ip=10.20.0.15 GET /services status=401 decision=DENY_MISSING_OR_BAD_TOKEN
  audit actor=minh-oncall role=viewer ip=10.20.0.20 GET /services status=200 decision=ALLOW
  audit actor=minh-oncall role=viewer ip=10.20.0.20 DELETE /plugins/key-auth status=403 decision=DENY_VIEWER_READ_ONLY
  audit actor=lan-rooms-lead role=team-owner ip=10.20.0.20 PATCH /services/rooms-svc status=200 decision=ALLOW
  audit actor=lan-rooms-lead role=team-owner ip=10.20.0.20 PATCH /services/bookings-svc status=403 decision=DENY_OUT_OF_SCOPE(team-rooms)
  audit actor=github-actions-cd role=ci-deployer ip=10.20.0.15 POST /config status=201 decision=ALLOW
  audit actor=github-actions-cd role=ci-deployer ip=10.20.0.15 DELETE /plugins/key-auth status=403 decision=DENY_DECLARATIVE_ONLY</div>

<p>Đọc kỹ ba pha kết quả thật ở trên: (1) ngay cả khi token <code>platform-admin</code> bị lộ, request từ IP công cộng <code>203.0.113.77</code> bị chặn ngay ở Lớp 1 (<code>403 ip_not_allowed</code>); (2) <code>lan-rooms-lead</code> chỉnh được <code>rooms-svc</code> nhưng bị chặn khi đụng sang <code>bookings-svc</code>; (3) bot GitOps <code>github-actions-cd</code> nạp lại cấu hình khai báo được (<code>POST /config</code> → <code>201</code>) nhưng bị cấm gọi lệnh <code>DELETE /plugins/key-auth</code>; (4) đóng hẳn cổng Admin (<code>ECONNREFUSED</code>) không hề làm gián đoạn Mặt phẳng dữ liệu LabFlow; và (5) toàn bộ audit log ghi rõ danh tính cùng quyết định mà không để lọt một ký tự token nào.</p>

<h4>Demo 2 — Tham chiếu Vault (<code>{vault://...}</code>) trên trường <code>referenceable = true</code>, xuất cấu hình không lộ bí mật, xoay bí mật gối đầu và chịu lỗi Vault</h4>
<p>Chạy <code>node chay/api-gateway-8-3-bao-mat-admin/02-vault-secrets-va-xoay-khoa.mjs</code>. Kịch bản bật một máy chủ Vault giả lập (<code>:21436</code>), backend LabFlow (<code>:21437</code>) và gateway giải mã Vault (<code>:21438</code>). Bám đúng luật schema <code>kong:3.9</code> OSS ở Mục 3, <code>rate-limiting.config.redis_password</code> và <code>jwt_secrets[].secret</code> dùng con trỏ <code>{vault://...}</code>, còn <code>keyauth_credentials[].key</code> (không có <code>referenceable = true</code>) dùng chỗ giữ mẫu nạp lúc khởi động (<code>&#36;{LABFLOW_API_KEY_ACTIVE}</code>). Quan sát bốn tính chất chạy thật: máy quét CI chặn CẢ bí mật trần LẪN lỗi đặt nhầm <code>{vault://...}</code> vào <code>keyauth_credentials.key</code>, đường dẫn <code>/admin/config-export</code> và access log không chứa bí mật thật, xoay khoá ký JWT HMAC <code>v1 → v1+v2 → v2</code> không rớt request, và bộ đệm RAM giúp khách vẫn gọi được khi Vault tạm tắt:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-8-3-bao-mat-admin/02-vault-secrets-va-xoay-khoa.mjs</span>
<span class="tok-comment">// Trường referenceable dùng {vault://...}; keyauth_credentials.key không referenceable dùng mẫu nạp lúc chạy &#36;{...}</span>
const declarativeConfig = {
  _format_version: &#39;3.0&#39;,
  plugins: [
    { name: &#39;rate-limiting&#39;, config: { policy: &#39;redis&#39;, redis_password: &#39;{vault://labflow/redis_password}&#39; } },
  ],
  consumers: [
    {
      username: &#39;labflow-mobile&#39;,
      jwt_secrets: [
        { key: &#39;labflow-mobile-active&#39;, secret: &#39;{vault://labflow/jwt_secret_active}&#39; },
        { key: &#39;labflow-mobile-next&#39;, secret: &#39;{vault://labflow/jwt_secret_next}&#39; },
      ],
      keyauth_credentials: [
        { key: &#39;&#36;{LABFLOW_API_KEY_ACTIVE}&#39; },
      ],
    },
  ],
};

<span class="tok-comment">// Stale-while-error: nếu Vault tạm mất kết nối, giữ giá trị tốt gần nhất trong RAM</span>
async function resolveVaultRef(ref) {
  const m = ref.match(/^&#92;{vault:&#92;/&#92;/([a-z0-9_&#92;/-]+)&#92;}$/i);
  if (!m) return ref;
  try {
    const res = await fetch(&#39;http://127.0.0.1:&#39; + PORTS.vault + &#39;/v1/secret/&#39; + m[1], {
      headers: { &#39;x-vault-token&#39;: &#39;vault-gw-reader-token&#39; },
    });
    if (!res.ok) throw new Error(&#39;Vault HTTP &#39; + res.status);
    const data = await res.json();
    resolvedCache.set(ref, data.value);
    return data.value;
  } catch {
    vaultRefreshWarnings++;
    return resolvedCache.get(ref) ?? &#39;&#39;;
  }
}</code></pre>

<div class="out">=== PHASE 1: CI Secret Linter (block plaintext &amp; non-referenceable {vault://...} before Git merge) ===
  badConfig violations (3):
    - plugins.0.config.redis_password: plaintext secret forbidden (must use {vault://...})
    - consumers.0.jwt_secrets.0.secret: plaintext secret forbidden (must use {vault://...})
    - consumers.0.keyauth_credentials.0.key: {vault://...} is NOT supported on keyauth_credentials.key in kong:3.9 OSS (use runtime template &#36;{...} or K8s Secret)
  vaultConfig violations (0): APPROVED

=== PHASE 2: Runtime {vault://...} Resolution &amp; Redacted Config Export ===
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=200
  -&gt; Client signed with active v1 JWT secret: HTTP 200
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=401
  -&gt; Client signed with wrong secret: HTTP 401
  GET /admin/config-export contains raw secret? false
  GET /admin/config-export sample -&gt; {"_format_version":"3.0","plugins":[{"name":"rate-limiting","config":{"policy":"redis","redis_password":"{vault://labflow/redis_password}"}}],"consumers":[{"username":"labflow-mobile","jwt_secrets":[{"key":"labflow-mobile-active","secret":"{vault://labflow/jwt_secret_active}"},{"key":"labflow-mobile-next","secret":"{vault://labflow/jwt_secret_next}"}],"keyauth_credentials":[{"key":"&#36;{LABFLOW_API_KEY_ACTIVE}"}]}]}

=== PHASE 3: Zero-Downtime Dual-Secret Rotation (v1 -&gt; v1+v2 -&gt; v2 only) ===
  [Step 3a - Overlap window] Both v1 (old app) and v2 (new app) work:
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=200
  -&gt; Old client (v1): HTTP 200
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=200
  -&gt; New client (v2): HTTP 200
  [Step 3b - Cutover complete] v1 revoked, only v2 accepted:
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=401
  -&gt; Old client (revoked v1): HTTP 401
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=200
  -&gt; New client (active v2): HTTP 200

=== PHASE 4: Vault Outage Resilience (Stale-While-Error Cache) ===
  Mock Vault stopped (simulating temporary Vault outage).
  Refresh warnings recorded: 3 (keeping last-known-good secrets in RAM)
  access_log method=GET path=/api/rooms authorization=[REDACTED] status=200
  -&gt; Live client (v2) during Vault outage: HTTP 200</div>

<h4>Demo 3 — Cổng kiểm duyệt digest &amp; CVE và nâng cấp bản vá cuốn chiếu không gián đoạn</h4>
<p>Chạy <code>node chay/api-gateway-8-3-bao-mat-admin/03-cap-nhat-ban-va-rolling-upgrade.mjs</code>. Hai node gateway (<code>gw-1 :21442</code>, <code>gw-2 :21443</code>) sau Edge LB (<code>:21441</code>) khởi đầu ở bản giả lập chưa vá <code>3.9.4-vuln</code> (lộ header <code>Server: kong/3.9.4</code> và dính lỗi chuẩn hoá đường dẫn khiến <code>/api/public/../admin/export</code> lọt qua hàng rào chặn). Hãy xem cổng CI chặn <code>:latest</code> cùng ảnh còn CVE nghiêm trọng, duyệt ảnh ghim <code>3.9.5@sha256:...</code>, rồi rút tải, vá lỗi, kiểm thử cả dương tính lẫn âm tính và đưa từng node trở lại vòng quay với <strong>8/8 request người dùng thành công (0 rơi)</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/api-gateway-8-3-bao-mat-admin/03-cap-nhat-ban-va-rolling-upgrade.mjs</span>
<span class="tok-comment">// Bản đã vá ẩn header Server/phiên bản và chuẩn hoá đường dẫn POSIX TRƯỚC khi kiểm ACL</span>
const isPatched = node.version === &#39;3.9.5-patched&#39;;
const extraHeaders = isPatched
  ? { &#39;x-gateway-node&#39;: node.nodeId }
  : { server: &#39;kong/3.9.4&#39;, &#39;x-kong-version&#39;: &#39;3.9.4-vuln&#39;, &#39;x-gateway-node&#39;: node.nodeId };

const rawUrl = req.url;
const normalizedUrl = path.posix.normalize(rawUrl);
const checkedPath = isPatched ? normalizedUrl : rawUrl;

if (checkedPath.startsWith(&#39;/api/admin&#39;)) {
  return sendJson(res, 403, { error: &#39;admin_route_blocked&#39;, checkedPath }, extraHeaders);
}

<span class="tok-comment">// Cổng smoke test: kiểm CẢ dương tính (/api/rooms = 200) LẪN âm tính (vượt đường dẫn = 403, không lộ banner)</span>
async function runNodeSmokeTests(node) {
  const pos = await sendRawRequest(node.port, &#39;/api/rooms&#39;);
  const neg = await sendRawRequest(node.port, &#39;/api/public/../admin/export&#39;);
  const bannerLeaked = Boolean(pos.headers[&#39;server&#39;] || pos.headers[&#39;x-kong-version&#39;]);
  return pos.status === 200 &amp;&amp; neg.status === 403 &amp;&amp; !bannerLeaked;
}</code></pre>

<div class="out">=== PHASE 1: Baseline Audit on Unpatched Fleet (3.9.4-vuln) ===
  Normal /api/rooms -&gt; HTTP 200, server header="kong/3.9.4"
  Traversal probe /api/public/../admin/export -&gt; HTTP 200 {"servedBy":"gw-2","version":"3.9.4-vuln","upstream":{"sensitive":"ALL_STUDENT_RECORDS_EXPORT"}}

=== PHASE 2: CI Image Digest &amp; CVE Gate ===
  [BLOCK] kong:latest -&gt; mutable_tag_forbidden(:latest), missing_immutable_sha256_digest
  [BLOCK] kong:3.9.4@sha256:aaa111222333444555 -&gt; unpatched_cves(critical=1,high=2)
  [PASS] kong:3.9.5@sha256:bbb222333444555666 -&gt; eligible for rollout

=== PHASE 3: Zero-Downtime Rolling Security Upgrade (gw-1 -&gt; gw-2) ===
  Step 3.1: Drained gw-1 (/status/ready -&gt; 503). Upgrading gw-1 to 3.9.5-patched...
  Live user traffic during [gw-1 draining &amp; patching]: 4/4 HTTP 200 (served by: gw-2, gw-2, gw-2, gw-2)
  Smoke test gw-1 (3.9.5-patched): positive=/api/rooms:200, negative=traversal:403, bannerLeaked=false -&gt; PASS
  Step 3.2: gw-1 passed positive + negative smoke tests -&gt; rejoined Edge LB.
  Step 3.3: Drained gw-2 (/status/ready -&gt; 503). Upgrading gw-2 to 3.9.5-patched...
  Live user traffic during [gw-2 draining &amp; patching]: 4/4 HTTP 200 (served by: gw-1, gw-1, gw-1, gw-1)
  Smoke test gw-2 (3.9.5-patched): positive=/api/rooms:200, negative=traversal:403, bannerLeaked=false -&gt; PASS
  Step 3.4: gw-2 passed positive + negative smoke tests -&gt; rejoined Edge LB.

=== PHASE 4: Post-Patch Fleet Verification ===
  Verify #1 via Edge LB (routed=gw-1): traversal=HTTP 403, server header=none
  Verify #2 via Edge LB (routed=gw-2): traversal=HTTP 403, server header=none
  Verify #3 via Edge LB (routed=gw-1): traversal=HTTP 403, server header=none
  Verify #4 via Edge LB (routed=gw-2): traversal=HTTP 403, server header=none
  Total live user requests served during rolling upgrade: 8/8 (0 dropped)</div>

<h4>Cấu hình Kong 3.9 OSS gia cố chuẩn production tương đương (tự chạy bằng Docker trên máy bạn)</h4>
<p><em>(Đoạn YAML Kong, Docker Compose và lệnh shell dưới đây không chạy trong bài vì máy soạn không cài Docker và Kong; hành vi tương đương đã chạy thật ở Demo 1–3 phía trên. Khi chạy trên máy bạn, thay chỗ giữ digest bằng mã băm thật lấy từ <code>docker inspect --format=&#39;{{index .RepoDigests 0}}&#39; kong:3.9.5</code>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.hardened.yml — Kong 3.9.5 OSS gia cố (chế độ DB-less bất biến)</span>
services:
  kong:
    <span class="tok-comment"># Ghim đúng phiên bản + mã băm SHA-256 bất biến (CẤM dùng kong:latest!)</span>
    image: kong:3.9.5@sha256:&lt;REPLACE_WITH_VERIFIED_DIGEST_FROM_DOCKER_HUB&gt;
    user: &quot;kong&quot;
    read_only: true
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    tmpfs:
      - /tmp:rw,noexec,nosuid,size=64m
    environment:
      KONG_PREFIX: /tmp/kong   <span class="tok-comment"># Thư mục chạy ghi được, nằm trên tmpfs. ĐỪNG gắn tmpfs đè lên /usr/local/kong: sẽ che mất thư viện có sẵn trong ảnh</span>
      KONG_DATABASE: &quot;off&quot;
      <span class="tok-comment"># Trỏ tới cấu hình đã render lúc chạy trên RAM tmpfs (không bao giờ ghi xuống đĩa hay Git)</span>
      KONG_DECLARATIVE_CONFIG: /tmp/kong.yml
      <span class="tok-comment"># Chỉ mở mặt phẳng dữ liệu; TẮT HẲN Admin API và Kong Manager!</span>
      KONG_PROXY_LISTEN: &quot;0.0.0.0:8000, 0.0.0.0:8443 ssl&quot;
      <span class="tok-comment"># Gắn rõ chứng chỉ và khoá TLS đã mount (nếu thiếu Kong sẽ bỏ qua và tự sinh chứng chỉ self-signed!)</span>
      KONG_SSL_CERT: /etc/kong/certs/gw.crt
      KONG_SSL_CERT_KEY: /etc/kong/certs/gw.key
      KONG_ADMIN_LISTEN: &quot;off&quot;
      KONG_ADMIN_GUI_LISTEN: &quot;off&quot;
      <span class="tok-comment"># Cổng Status chỉ đọc (/status/ready, /metrics) cho Edge LB &amp; Prometheus trên mạng labflow-internal:</span>
      <span class="tok-comment"># Đặt 0.0.0.0:8100 trong container và TUYỆT ĐỐI không ánh xạ cổng 8100 trong ports:</span>
      <span class="tok-comment"># (chỉ dùng 127.0.0.1:8100 khi chạy thẳng trên host/VM hoặc cho Docker healthcheck nội bộ container)</span>
      KONG_STATUS_LISTEN: &quot;0.0.0.0:8100&quot;
      <span class="tok-comment"># Ẩn header Server / X-Kong-* khỏi response công khai</span>
      KONG_HEADERS: &quot;off&quot;
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
    ports:
      <span class="tok-comment"># CHỈ mở cổng proxy (8000/8443). TUYỆT ĐỐI không ánh xạ 8001, 8002 hay 8100!</span>
      - &quot;8000:8000&quot;
      - &quot;8443:8443&quot;
    volumes:
      - ./kong.yml.tmpl:/etc/kong/kong.yml.tmpl:ro
      - ./certs/gw.crt:/etc/kong/certs/gw.crt:ro
      - ./certs/gw.key:/etc/kong/certs/gw.key:ro
    secrets:
      - redis_password
      - labflow_jwt_secret
      - labflow_api_key_active
      - labflow_api_key_next
    <span class="tok-comment"># Entrypoint export biến CHỮ HOA cho các trường referenceable {vault://env/...},</span>
    <span class="tok-comment"># đồng thời render keyauth_credentials (không referenceable) từ /run/secrets/* ra /tmp/kong.yml (tmpfs)</span>
    <span class="tok-comment"># bằng envsubst (nếu ảnh gốc thiếu gettext-base/envsubst, chạy envsubst trong init container ghi vào</span>
    <span class="tok-comment"># volume tmpfs dùng chung), rồi unset biến key-auth trước khi exec Kong.</span>
    <span class="tok-comment"># Mọi dấu $ của shell phải viết $$: nếu không, Docker Compose báo lỗi hoặc tự thay biến trước</span>
    entrypoint:
      - /bin/sh
      - -c
      - |
        export REDIS_PASSWORD=&quot;$$(cat /run/secrets/redis_password)&quot;
        export LABFLOW_JWT_SECRET=&quot;$$(cat /run/secrets/labflow_jwt_secret)&quot;
        export LABFLOW_API_KEY_ACTIVE=&quot;$$(cat /run/secrets/labflow_api_key_active)&quot;
        export LABFLOW_API_KEY_NEXT=&quot;$$(cat /run/secrets/labflow_api_key_next)&quot;
        envsubst &#39;$$LABFLOW_API_KEY_ACTIVE $$LABFLOW_API_KEY_NEXT&#39; &lt; /etc/kong/kong.yml.tmpl &gt; /tmp/kong.yml
        unset LABFLOW_API_KEY_ACTIVE LABFLOW_API_KEY_NEXT
        exec /docker-entrypoint.sh kong docker-start
    networks:
      - labflow-edge
      - labflow-internal

secrets:
  redis_password:
    file: ./local-secrets/redis_password.txt   <span class="tok-comment"># nằm trong .gitignore; trên prod dùng Vault Agent / K8s CSI</span>
  labflow_jwt_secret:
    file: ./local-secrets/jwt_secret.txt
  labflow_api_key_active:
    file: ./local-secrets/api_key_active.txt
  labflow_api_key_next:
    file: ./local-secrets/api_key_next.txt

networks:
  labflow-edge:
  labflow-internal:
    internal: true</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># kong.yml.tmpl — Mẫu khai báo không chứa bí mật đưa vào Git</span>
<span class="tok-comment"># - Các trường referenceable = true trên kong:3.9 OSS dùng {vault://env/TEN_BIEN_HOA}</span>
<span class="tok-comment"># - keyauth_credentials[].key không referenceable nên dùng &#36;{VAR} được envsubst điền lúc khởi động</span>
<span class="tok-comment">#   (trên Kubernetes, dùng Secret gốc gắn nhãn konghq.com/credential: key-auth)</span>
_format_version: &quot;3.0&quot;

services:
  - name: rooms-service
    url: http://rooms-node:3001
    routes:
      - name: rooms-route
        paths: [&quot;/api/rooms&quot;]
        strip_path: false

consumers:
  - username: labflow-mobile
    keyauth_credentials:
      <span class="tok-comment"># Được render ra /tmp/kong.yml lúc khởi động từ /run/secrets/* (ngoài lúc xoay khoá chỉ giữ 1 khe)</span>
      - key: &quot;&#36;{LABFLOW_API_KEY_ACTIVE}&quot;
      - key: &quot;&#36;{LABFLOW_API_KEY_NEXT}&quot;
    jwt_secrets:
      <span class="tok-comment"># jwt_secrets[].secret CÓ referenceable = true trên kong:3.9 OSS (tên biến CHỮ HOA!)</span>
      - key: labflow-mobile-jwt
        secret: &quot;{vault://env/LABFLOW_JWT_SECRET}&quot;

plugins:
  - name: key-auth
    service: rooms-service
    config:
      key_names: [&quot;x-api-key&quot;]
      hide_credentials: true
  - name: rate-limiting
    service: rooms-service
    config:
      minute: 60
      policy: redis
      redis_host: redis
      redis_port: 6379
      <span class="tok-comment"># rate-limiting.config.redis_password CÓ referenceable = true; BẮT BUỘC khớp chữ hoa REDIS_PASSWORD!</span>
      redis_password: &quot;{vault://env/REDIS_PASSWORD}&quot;
      fault_tolerant: true

<span class="tok-comment"># Phương án thay thế cho nhiều tên miền SNI thay vì KONG_SSL_CERT/KONG_SSL_CERT_KEY (certificates[].key CÓ referenceable = true):</span>
<span class="tok-comment"># certificates:</span>
<span class="tok-comment">#   - cert: &quot;{vault://env/GW_TLS_CERT}&quot;</span>
<span class="tok-comment">#     key: &quot;{vault://env/GW_TLS_KEY}&quot;</span>
<span class="tok-comment">#     snis: [&quot;api.labflow.local&quot;]</span></code></pre>

<pre><code class="language-bash"><span class="tok-comment"># 1. Kiểm chứng cổng Admin API (8001) và Status API (8100) KHÔNG mở ra máy chủ</span>
curl -i http://127.0.0.1:8001/services
curl -i http://127.0.0.1:8100/status/ready

<span class="tok-comment"># 2. Kiểm chứng Status API GỌI ĐƯỢC từ Edge LB / Prometheus bên trong mạng riêng labflow-internal</span>
docker compose -f docker-compose.hardened.yml exec kong curl -s http://kong:8100/status/ready

<span class="tok-comment"># 3. Kiểm chứng header Server / X-Kong-* đã biến mất và key-auth render lúc chạy hoạt động (không ghi thẳng khoá vào lệnh curl!)</span>
KEY_ACTIVE=lf-key-v2-c9e1
curl -i -H &quot;x-api-key: $KEY_ACTIVE&quot; http://127.0.0.1:8000/api/rooms

<span class="tok-comment"># 4. Kiểm chứng cổng HTTPS 8443 phục vụ đúng chứng chỉ ./certs/gw.crt đã gắn (không phải self-signed mặc định của Kong)</span>
openssl s_client -connect 127.0.0.1:8443 -servername api.labflow.local &lt;/dev/null 2&gt;/dev/null | openssl x509 -noout -subject

<span class="tok-comment"># 5. Nếu chạy chế độ DB với Admin API nghe loopback trên VPS, mở đường hầm SSH thay vì mở cổng 8001:</span>
ssh -N -L 18001:127.0.0.1:8001 ops@bastion.internal
<span class="tok-comment"># Rồi chạy decK từ máy bạn qua cổng loopback đã chuyển tiếp:</span>
deck gateway diff --kong-addr http://127.0.0.1:18001 kong.yml</code></pre>

<p><strong>Bạn sẽ thấy gì khi tự chạy bằng Docker trên máy mình:</strong> (1) cả hai lệnh <code>curl http://127.0.0.1:8001/services</code> và <code>curl http://127.0.0.1:8100/status/ready</code> đều báo <code>Connection refused</code> trên máy chủ vì <code>KONG_ADMIN_LISTEN=off</code> và cả <code>8001</code> lẫn <code>8100</code> không có trong <code>ports:</code>, trong khi container Edge LB hoặc Prometheus trên mạng <code>labflow-internal</code> VẪN gọi được <code>http://kong:8100/status/ready</code> và <code>/metrics</code> nhờ <code>KONG_STATUS_LISTEN=0.0.0.0:8100</code>; (2) gọi <code>/api/rooms</code> không kèm <code>x-api-key</code> trả <code>401 Unauthorized</code>, còn gửi kèm <code>$KEY_ACTIVE</code> trả <code>200 OK</code> (vì <code>envsubst</code> đã điền khoá thật vào <code>/tmp/kong.yml</code> trên <code>tmpfs</code> thay vì đưa chuỗi <code>{vault://...}</code> không được hỗ trợ vào <code>keyauth_credentials.key</code>), và KHÔNG còn dòng <code>Server: kong/...</code> hay <code>X-Kong-Proxy-Latency</code> (nhờ <code>KONG_HEADERS=off</code>); (3) Kong giải mã trơn tru <code>{vault://env/REDIS_PASSWORD}</code> và <code>{vault://env/LABFLOW_JWT_SECRET}</code> từ hai biến môi trường viết hoa tương ứng mà không dính lỗi <code>no value found</code>, còn cổng <code>8443</code> trả đúng chứng chỉ <code>./certs/gw.crt</code> đã cấu hình qua <code>KONG_SSL_CERT</code> / <code>KONG_SSL_CERT_KEY</code>; (4) khi cần xoay bí mật, bạn cập nhật tệp secret gắn vào và thay container cuốn chiếu — tuyệt đối không có bí mật trần nào chạm vào kho Git! (Nhớ đối chiếu trang chính thức <a href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">Kong Configuration Reference</a> và <a href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">DB-less Mode</a> để kiểm tra chi tiết từng tham số theo đúng phiên bản ảnh bạn kéo về.)</p>

<h3>6. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Không bao giờ có Admin API mở ra Internet:</strong> Gateway production chạy <code>KONG_ADMIN_LISTEN=off</code> (container DB-less bất biến thay theo đợt cuốn chiếu) hoặc khoá cứng Admin API vào mạng quản trị riêng sau lớp proxy mTLS + danh sách trắng IP, đồng thời tắt hẳn Kong Manager (<code>KONG_ADMIN_GUI_LISTEN=off</code>).</li>
  <li><strong>GitOps RBAC + chỉ CI được quyền ghi:</strong> Toàn bộ cấu hình gateway nằm trong Git có bảo vệ nhánh và tệp <code>CODEOWNERS</code> chia theo đội. Con người mở và duyệt PR; chỉ runner CI trong mạng riêng mới cầm chứng thư nạp cấu hình, và mọi lần nạp đều gắn mã commit SHA + tên người duyệt.</li>
  <li><strong>Vệ sinh bí mật tự động &amp; diễn tập xoay khoá:</strong> Pre-commit hook và bộ quét CI chặn ngay mọi chuỗi bí mật trần trong <code>kong.yml</code>. Bí mật nằm trong Vault/AWS Secrets Manager/K8s CSI tách rạch ròi theo từng môi trường (<code>dev</code>/<code>staging</code>/<code>prod</code>), và đội vận hành diễn tập xoay khoá gối đầu định kỳ mỗi quý để khi có sự cố rò khoá thật không ai lúng túng.</li>
  <li><strong>Ghim digest, quét CVE và vá cuốn chiếu từng node:</strong> Mọi bản triển khai production ghim mã băm <code>@sha256:...</code> đã qua Trivy/Grype quét sạch lỗ hổng nghiêm trọng. Khi vá lỗi, rút tải <code>/status/ready</code> từng node một, kiểm thử cả dương tính (<code>200</code>) lẫn âm tính (<code>401</code>/<code>403</code>/ẩn banner) rồi mới mở lại lưu lượng. Bạn sẽ gộp toàn bộ kỹ năng chịu lỗi và gia cố Chương 8 vào bài thực hành tổng hợp <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-4-lab">Lab 8.4</a> và dự án cuối khoá <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Capstone 9.2</a>.</li>
</ul>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Bạn bảo vệ Admin API của Kong trên production như thế nào, và vì sao viết <code>ports: [&#39;8001:8001&#39;]</code> trong Docker Compose lại nguy hiểm kể cả khi VPS đã bật tường lửa UFW?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Tuyệt đối không mở cổng <code>8001</code> (hay Kong Manager <code>8002</code>) ra công khai. Ở chế độ DB-less bất biến thì tắt hẳn bằng <code>KONG_ADMIN_LISTEN=off</code>; nếu cần dùng thì giữ nguyên ở <code>127.0.0.1:8001</code> và chỉ truy cập qua đường hầm SSH, VPN riêng hoặc một reverse proxy nội bộ có mTLS + IP allowlist. Dòng <code>8001:8001</code> của Docker gắn vào <code>0.0.0.0</code> và tự chèn luật <code>iptables</code> DNAT đi vòng qua UFW, làm lộ nguyên Admin API không xác thực ra toàn Internet.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu bạn cho Kong tự bọc Admin API qua cổng proxy công khai của chính nó (Loopback Proxy) rồi gắn plugin <code>key-auth</code>, bạn vừa tự tạo ra rủi ro gì?&quot; (Đáp: phụ thuộc vòng tròn — nếu một plugin toàn cục hay bản nạp cấu hình bị lỗi, bạn tự khoá mình ngoài cửa không quay lui được trừ khi có kênh SSH/loopback ngoài băng.)</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &quot;đổi cổng 8001 sang 9999 cho hacker không biết&quot; — giấu cổng không phải bảo mật, máy quét quét hết dải cổng chỉ trong vài phút.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] &quot;Đội bạn dùng Kong 3.9 OSS không có sẵn Admin RBAC. Làm sao ngăn lập trình viên đội Rooms lỡ tay sửa route của đội Bookings hoặc xoá mất plugin xác thực toàn cục?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Đưa RBAC lên tầng GitOps: tách cấu hình thành từng tệp theo đội (<code>gateway/services/rooms.yaml</code>, <code>bookings.yaml</code>, <code>global-plugins.yaml</code>), dùng <code>CODEOWNERS</code> + bảo vệ nhánh + cổng kiểm chính sách CI (chặn xoá plugin bảo mật), và chỉ cho phép duy nhất danh tính máy <code>ci-deployer</code> nạp cấu hình đã duyệt (kèm <code>_info.select_tags</code> ở chế độ DB hoặc YAML gộp sẵn ở DB-less). Nếu người trực sự cố cần xem trạng thái trực tiếp, đặt một proxy RBAC nội bộ trước <code>127.0.0.1:8001</code> chỉ mở quyền <code>GET</code> kèm audit log.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao ngay cả token của <code>ci-deployer</code> vẫn nên bị chặn lệnh <code>DELETE /plugins/*</code>?&quot; (Đáp: ép chỉ dùng <code>POST /config</code> khai báo giúp mọi trạng thái đang chạy đều truy ngược về đúng một commit Git đã duyệt và chặn script lỗi xoá lẻ tẻ các rào bảo mật.)</li>
      <li><em>Lỗi hay gặp:</em> Khẳng định <code>KONG_ENFORCE_RBAC=on</code> chạy được trên Kong OSS mà không phân biệt ranh giới bản mã nguồn mở với bản Enterprise trả phí.</li>
    </ul>
  </li>
  <li><strong>[2–3 năm] &quot;Trình bày quy trình xoay một mật khẩu Redis hoặc API key bị lộ trên Kong mà không gây gián đoạn, và chuyện gì xảy ra nếu máy chủ Vault sập 5 phút?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Dùng con trỏ <code>{vault://env/TEN_BIEN_HOA}</code> cho các trường có <code>referenceable = true</code> (như <code>redis_password</code>, <code>jwt_secrets.secret</code>, <code>certificates.key</code>), còn các trường không <code>referenceable</code> như <code>keyauth_credentials[].key</code> thì render lúc khởi động từ <code>/run/secrets/*</code> bằng <code>envsubst</code> ra RAM <code>tmpfs</code> (hoặc dùng Kubernetes Secret gắn nhãn <code>konghq.com/credential: key-auth</code>) — tuyệt đối không lưu chuỗi trần trong Git hay log. Xoay theo cửa sổ gối đầu: nạp <code>v2</code> song song <code>v1</code>, làm mới/thay cuốn chiếu gateway để cả hai bí mật cùng hợp lệ, chuyển dần client sang <code>v2</code> cho tới khi lượt gọi dùng <code>v1</code> về 0, rồi mới thu hồi <code>v1</code>. Khi Vault tạm mất kết nối, gateway phải giữ giá trị đã giải mã gần nhất trong RAM (stale-while-error) và bắn cảnh báo chứ không trả 500/401 hàng loạt cho người dùng.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Dùng Vault rồi thì khoá mới xoay vẫn có thể rò ra ở đâu nữa?&quot; (Đáp: access log chưa che header <code>x-api-key</code>/<code>Authorization</code>, lệnh <code>docker inspect</code> nếu truyền biến môi trường trần, hoặc chép khoá production về môi trường dev/staging.)</li>
      <li><em>Lỗi hay gặp:</em> Đè thẳng <code>v2</code> lên <code>v1</code> trong một bước duy nhất, làm mọi client chưa kịp đổi khoá đồng loạt dính lỗi <code>401</code>.</li>
    </ul>
  </li>
  <li><strong>[3+ năm / Platform] &quot;3 giờ chiều thứ Tư có CVE nghiêm trọng ở OpenSSL hoặc HTTP/2 ảnh hưởng tới Kong. Hãy thiết kế trọn vẹn quy trình vá lỗi và quay lui cho cụm 4 node gateway trên production.&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> (1) Xác nhận mức ảnh hưởng và kéo đúng bản vá chính thức ghim bằng digest <code>@sha256:...</code> bất biến; (2) quét ảnh bằng Trivy/Grype trong CI và rà ghi chú nâng cấp xem có bước migration CSDL hay không (chế độ DB chạy <code>migrations up</code> trước khi dựng node mới, chỉ chạy <code>migrations finish</code> sau khi node cũ tắt hẳn); (3) đẩy lên staging chạy CẢ kiểm thử dương tính (<code>200</code>) lẫn âm tính (mẫu khai thác CVE bị chặn <code>403</code>, header phiên bản bị ẩn, <code>401</code> còn hiệu lực); (4) nâng cấp cuốn chiếu từng node một trên production — rút tải <code>gw-1</code> qua <code>/status/ready</code> → <code>503</code>, tráo ảnh, chạy smoke test, theo dõi p95/5xx vài phút rồi mới sang <code>gw-2..4</code>; (5) giữ sẵn digest cũ + commit SHA để quay lui bằng một lệnh duy nhất nếu có bất thường.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao sau khi vá bảo mật chỉ kiểm tra <code>GET /health → 200</code> là chưa đủ?&quot; (Đáp: kết quả <code>200</code> chỉ nói cổng đang sống, hoàn toàn không chứng minh lỗ hổng CVE đã được đóng hay plugin bảo mật không bị bỏ qua âm thầm — phải có bài kiểm âm tính xác nhận.)</li>
      <li><em>Lỗi hay gặp:</em> Chạy <code>docker compose pull &amp;&amp; docker compose up -d</code> đồng loạt cả 4 node bằng tag <code>kong:latest</code>, vừa gây mất dịch vụ đồng thời vừa không còn mốc ảnh cố định để quay lui.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy thật cả ba bài demo gia cố trên máy bạn:</strong> Chạy lần lượt <code>node chay/api-gateway-8-3-bao-mat-admin/01-khoa-admin-api-va-rbac.mjs</code>, <code>02-vault-secrets-va-xoay-khoa.mjs</code> và <code>03-cap-nhat-ban-va-rolling-upgrade.mjs</code>, đọc kỹ từng pha output.</li>
    <li><strong>Mở rộng RBAC trong Demo 1:</strong> Mở <code>chay/api-gateway-8-3-bao-mat-admin/01-khoa-admin-api-va-rbac.mjs</code>, thêm vai trò mới <code>bookings-owner</code> với <code>scopeTag: &#39;team-bookings&#39;</code> vào <code>ADMIN_TOKENS</code>, rồi thêm hai lời gọi <code>callAdmin</code> chứng minh tài khoản này nhận <code>200</code> khi gọi <code>PATCH /services/bookings-svc</code> và bị chặn <code>403 DENY_OUT_OF_SCOPE(team-bookings)</code> khi đụng <code>PATCH /services/rooms-svc</code>.</li>
    <li><strong>Thử kích hoạt cổng chặn bí mật ở Demo 2:</strong> Trong <code>02-vault-secrets-va-xoay-khoa.mjs</code>, tạm thay <code>{vault://labflow/redis_password}</code> bên trong <code>declarativeConfig</code> bằng một chuỗi mật khẩu trần và kiểm chứng hàm <code>lintConfigForPlaintextSecrets</code> bắt đúng lỗi đó (sau đó khôi phục lại con trỏ <code>{vault://...}</code>).</li>
    <li><strong>Thử chặn một bản vá lỗi ở Demo 3:</strong> Trong <code>03-cap-nhat-ban-va-rolling-upgrade.mjs</code>, giả lập trường hợp <code>gw-1</code> vẫn chạy <code>3.9.4-vuln</code> sau khi rút tải, xác nhận <code>runNodeSmokeTests(gw1)</code> in <code>FAIL</code> khiến <code>gw-1</code> KHÔNG được đưa trở lại Edge LB trong khi <code>gw-2</code> vẫn gánh toàn bộ request người dùng.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Demo 1 mở rộng in <code>[200]</code> cho <code>bookings-owner</code> trên <code>bookings-svc</code>, <code>[403]</code> trên <code>rooms-svc</code> kèm dòng <code>audit</code> không lộ token; Demo 2 chặn được chuỗi mật khẩu trần bạn tự chèn với <code>violations (1)</code> rồi về <code>0</code> khi khôi phục <code>{vault://...}</code>; và Demo 3 giữ nguyên trạng thái rút tải của <code>gw-1</code> khi bài kiểm âm tính báo <code>FAIL</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Admin API Hardening (gia cố cổng quản trị)</span><span class="v">Khoá chặt mặt phẳng điều khiển của Kong (<code>8001/8444</code> và Kong Manager <code>8002</code>) bằng <code>KONG_ADMIN_LISTEN=off</code>, loopback + SSH/VPN hoặc proxy nội bộ có mTLS/IP allowlist.</span></div>
  <div class="kv"><span class="k">Least-Privilege RBAC (phân quyền vai trò tối thiểu)</span><span class="v">Chỉ cấp cho mỗi người và bot đúng quyền nhỏ nhất cần cho việc — trên Kong OSS làm bằng GitOps + <code>CODEOWNERS</code> hoặc proxy nội bộ, trên Enterprise có sẵn trong lõi.</span></div>
  <div class="kv"><span class="k">Vault Reference (tham chiếu kho bí mật <code>{vault://...}</code>)</span><span class="v">Con trỏ đặt trong cấu hình khai báo để bí mật thật không nằm trong Git, bản xuất cấu hình hay log, mà chỉ giải mã vào RAM lúc chạy.</span></div>
  <div class="kv"><span class="k">Dual-Key Overlap Rotation (xoay khoá gối đầu)</span><span class="v">Chấp nhận đồng thời cả khoá cũ (<code>v1</code>) và khoá mới (<code>v2</code>) trong thời gian chuyển giao rồi mới thu hồi <code>v1</code>, tránh gây lỗi <code>401</code>.</span></div>
  <div class="kv"><span class="k">Stale-While-Error Cache (bộ đệm dự phòng khi lỗi)</span><span class="v">Giữ lại bí mật đã giải mã gần nhất trong RAM của gateway khi máy chủ Vault tạm mất kết nối để lưu lượng người dùng không bị gián đoạn.</span></div>
  <div class="kv"><span class="k">Image Digest Pinning (ghim mã băm ảnh <code>@sha256:...</code>)</span><span class="v">Chốt container production vào đúng mã băm nội dung SHA-256 bất biến thay vì tag di động như <code>:latest</code>.</span></div>
  <div class="kv"><span class="k">Negative Security Smoke Test (kiểm thử khói bảo mật âm tính)</span><span class="v">Bước kiểm tự động sau khi vá lỗi để chắc chắn hành vi bị cấm (thiếu khoá → <code>401</code>, vượt đường dẫn/chạm admin → <code>403</code>, không lộ banner) thực sự bị chặn trước khi mở lưu lượng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Không bao giờ mở Admin API ra Internet:</strong> Tắt hẳn Admin API và Kong Manager (<code>KONG_ADMIN_LISTEN=off</code>, <code>KONG_ADMIN_GUI_LISTEN=off</code>) ở chế độ DB-less bất biến, hoặc giấu <code>127.0.0.1:8001</code> sau SSH/VPN/mTLS — và TUYỆT ĐỐI không ánh xạ <code>8001:8001</code> trong Docker Compose vì Docker đi vòng qua tường lửa UFW.</li>
  <li><strong>Nắm rõ ranh giới RBAC giữa OSS và Enterprise:</strong> Admin RBAC tích hợp sẵn chỉ có ở bản trả phí; với <code>kong:3.9</code> OSS, hãy áp phân quyền tối thiểu bằng GitOps RBAC (<code>CODEOWNERS</code> + chỉ CI được ghi) kết hợp Proxy gác cổng nội bộ có audit log.</li>
  <li><strong>Tuyệt đối không lưu bí mật trần:</strong> Dùng con trỏ <code>{vault://env/TEN_BIEN_HOA}</code> (khớp chữ hoa) cho các trường <code>referenceable = true</code> (<code>redis_password</code>, <code>jwt_secrets.secret</code>, <code>certificates.key</code>), render <code>keyauth_credentials[].key</code> lúc khởi động ra <code>tmpfs</code> bằng <code>envsubst</code> (hoặc Kubernetes Secret), tách cứng môi trường <code>dev/staging/prod</code> và che sạch header xác thực trong log.</li>
  <li><strong>Xoay khoá không gián đoạn và chịu được lỗi Vault:</strong> Luôn xoay gối đầu hai khoá (<code>v1</code> + <code>v2</code> → thu hồi <code>v1</code>) và giữ bộ đệm stale-while-error trên RAM để việc xoay khoá hay sự cố Vault ngắn không đánh sập API thật.</li>
  <li><strong>Vá lỗi trên digest bất biến và nâng cấp cuốn chiếu:</strong> Cấm <code>kong:latest</code>, ghim digest <code>@sha256:...</code> đã quét CVE, ẩn banner phiên bản (<code>KONG_HEADERS=off</code>), và nâng cấp từng node một sau khi rút tải <code>/status/ready</code>.</li>
  <li><strong>Chốt cửa nâng cấp bằng cả kiểm thử dương tính lẫn âm tính:</strong> Một mã <code>200</code> chỉ chứng minh đường dây còn sống; kiểm thử <code>401</code>/<code>403</code> và kiểm tra header mới chứng minh bản vá bảo mật thật sự có hiệu lực trước khi đổ lưu lượng người dùng vào.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu cấu hình Kong Gateway (Configuration Reference)</span><span class="lc-sub">Tra cứu chính thức các tham số <code>admin_listen</code>, <code>status_listen</code>, <code>headers</code>, TLS và biến môi trường <code>KONG_*</code> (đối chiếu ghi chú phiên bản với <code>kong:3.9</code> OSS).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chế độ DB-less của Kong Gateway</span><span class="lc-sub">Cách chế độ khai báo bất biến loại bỏ bề mặt tấn công CSDL và cho phép chạy Kong an toàn khi tắt hẳn Admin API.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">decK — Cấu hình khai báo &amp; GitOps cho Kong</span><span class="lc-sub">Tài liệu lệnh <code>deck file validate</code>, <code>deck gateway diff/sync</code> và mô hình tách cấu hình GitOps theo từng đội.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Chi tiết lỗ hổng API5:2023 (Lỗi phân quyền mức chức năng) và API8:2023 (Cấu hình bảo mật sai) ở tầng API Gateway.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bài phân tích chính thức từ Meta cho thấy vì sao mọi thay đổi bảo trì cần triển khai theo chặng, kiểm chứng sống và giữ kênh quản trị ngoài băng.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.4 — 🧪 Lab 8 & Milestone 8: HA Gateways, Attack Defense & Production Hardening|||8.4 — 🧪 Lab 8 & Mốc dự án 8: Cụm HA, Chống tấn công & Gia cố Production",
      slug: "api-gateway-8-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 8: tự tay vá 9 sự cố và lỗ hổng thật trên cụm CampusClinic (HA 2 node + rút tải êm /status/ready + failover bị động, triển khai Vòng 0 + smoke test + tự quay lui, tách Data/Control Plane bằng LKG + quay lui ngoài băng, chặn bỏ qua gateway + đường dẫn .. + header giả, khoá Admin API + ẩn banner, chặn SSRF dynamic & 302 tới IMDS, Proxy-Level RBAC 4 vai trò + audit sạch + Status API độc lập, linter bí mật chuẩn Kong 3.9 {vault://env/UPPERCASE} & envsubst + xoay khoá gối đầu + stale-while-error, ghim digest @sha256 + nâng cấp cuốn chiếu có smoke test âm tính) đạt 10/10, kiểm định curl thật, đối chiếu Kong 3.9 DB-less và hoàn thành Mốc dự án 8.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.4 · Lab 8 &amp; Milestone 8</span>
<h2>Eliminate SPOFs, stop gateway attacks, and harden Kong for production — patch 9 real Chapter 8 defects end to end</h2>
<p class="lead">Reading about outages and OWASP vulnerabilities is easy; keeping a live gateway alive while nodes drain, bad configs are pushed, and attackers probe every backdoor is what separates production engineers from slide decks. In this Chapter 8 capstone lab, you will patch all 9 real availability and security defects on the runnable Node.js <strong>CampusClinic</strong> cluster (<code>1/10 &rarr; 10/10</code>): eliminate the Single Point of Failure with 2-node HA, graceful <code>/status/ready</code> draining, Ring 0 smoke-gated rollouts, and Out-of-Band LKG recovery; block direct backend bypass, path traversal, exposed DB-less Admin API takeovers, and Cloud IMDS SSRF; and harden production with OSS Proxy-Level RBAC, redacted audit trails, Kong 3.9 secret hygiene (<code>{vault://env/UPPERCASE_VAR}</code> for referenceable fields + <code>envsubst</code> templates for <code>key-auth</code>) with overlapping rotation and <code>stale-while-error</code> caching, and digest-pinned zero-downtime rolling upgrades. You will verify every defense with real <code>curl</code> calls, map the controls to hardened Kong <code>kong:3.9</code> DB-less, and complete <strong>Project Milestone 8</strong>.</p>

<div class="callout ok"><p>↪ Previously learned in <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">System Design 2.3 (Stateless servers behind LB)</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 (Deployment checklist &amp; smoke tests)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1 (Working rollback)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3 (Exposed ports &amp; Docker vs. UFW)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4 (Secrets leaked in Git history)</a>, <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 (Publishing ports &amp; firewall traps)</a>, <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2 (Tags move, digests do not)</a>, <a href="/courses/docker/learn?lessonSlug=dk-7-4-tmpfs-bi-mat">Docker 7.4 (Read-only root, tmpfs &amp; secrets)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1 (SSRF)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Web Security 8.3 (Dependabot &amp; SBOM)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Web Security 11.2 (Patching safely)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-4-imds">AWS 4.4 (IMDSv2)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">Authentication 9.2 (RBAC)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-1-bi-mat">Authentication 11.1 (Delivering secrets safely)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-2-xoay-khoa">Authentication 11.2 (Zero-downtime key rotation)</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux &amp; Bash 9.3 (SSH tunnels)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Debugging 6.1 (Layered fault isolation)</a>, and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Logs A–Z 13.3 (CDN &amp; proxy logs)</a>: you already know the fundamentals of stateless load balancing, Docker port publishing, SSRF, IMDS, RBAC, secrets, SSH tunnels, and image digests. This lab does NOT reteach those basics — it wires them directly into API Gateway resilience, attack defense, and Kong 3.9 production hardening.</p></div>

<p>This lab synthesizes all three lessons of Chapter 8 — <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">8.1 (The gateway as a Single Point of Failure)</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">8.2 (Attacks on and through the gateway)</a>, and <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">8.3 (Hardening Kong in production)</a> — into one hands-on security and incident-drills workbench before you tackle the <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Chapter 9 Capstone</a>.</p>

<h3>Context &amp; real-world ticket (OJT Ticket GW-804)</h3>
<p>Picture a multi-department university health clinic housed in an office building. The front lobby reception desk is your API Gateway: if there is only one receptionist on duty and they step away without a backup, the entire clinic stalls (Single Point of Failure). If someone updates the floor directory with a broken room number and prints it to every desk at once without checking the first desk, ten receptionists all send patients to the wrong floor (correlated config outage). Worse, if the clinic&#39;s back door to the patient records room is left unlocked, outsiders walk right past the lobby wearing a fake doctor badge (direct bypass); if the master badge-printing desk sits out on the sidewalk without a lock, anyone can turn off badge checks (exposed Admin API); and if the receptionist blindly runs errands to any internal room a visitor writes on a sticky note, they walk straight into the building vault (SSRF).</p>

<p>You are an OJT backend engineer on the <strong>CampusClinic</strong> team (a campus triage and health-records platform with a Node.js triage service <code>triage-node</code> and a Spring Boot records service <code>records-spring</code>). After a pre-launch security review flagged 9 critical findings across availability, attack defense, and admin hardening, your Tech Lead assigns you <strong>Ticket GW-804</strong>: take the broken starter suite in <code>chay/api-gateway-8-4-lab/01-starter-ch8-hardening.mjs</code> — which currently scores <code>1/10</code> — and patch every single check (<code>C2</code>–<code>C10</code>) to <code>10/10</code> before production launch.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge LB (:21420)</span><span class="lz-v">Entry load balancer in front of <code>gw-1</code> (<code>:21421</code>) and <code>gw-2</code> (<code>:21422</code>): checks <code>/status/ready</code> for graceful draining and performs safe passive failover for idempotent <code>GET</code> requests on sudden crashes (8.1).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · HA Data Plane (:21421, :21422)</span><span class="lz-v">Two gateway nodes serving from Last-Known-Good (LKG) in-memory config &amp; Vault <code>stale-while-error</code> cache: block <code>..</code> traversal before routing, strip forged <code>x-user-role</code>, hide version banners, block SSRF/<code>302</code> redirects, and expose a separate read-only Status API (8.1–8.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Out-of-Band Control Plane &amp; Vault (:21423, :21424)</span><span class="lz-v">Admin API (<code>:21423</code>) locked away from public origins with 4-role Proxy-Level RBAC, redacted JSON audit logs, and direct LKG rollback (zero circular dependency); Mock Vault (<code>:21424</code>) serving overlapping <code>v1 &rarr; v1+v2 &rarr; v2</code> keys (8.1–8.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Private Backends &amp; Threat Targets (:21425–:21428)</span><span class="lz-v"><code>triage-node</code> (<code>:21425</code>) and <code>records-spring</code> (<code>:21426</code>) enforcing internal gateway proof against direct bypass; Mock Cloud IMDS (<code>:21427</code>, simulating <code>169.254.169.254</code>) and External <code>302</code> Redirector (<code>:21428</code>) that must register <code>0</code> hits (8.2).</span></div>
</div>

<h3>📋 Lab requirements (10 checks covering all 3 Chapter 8 lessons)</h3>
<ol>
  <li><strong><code>C1</code> — Baseline gateway liveness (passes out of the box):</strong> <code>GET /api/v1/slots</code> through Edge LB (<code>:21420</code>) with <code>clinic-key-v1</code> returns <code>200</code> from <code>triage-node</code>.</li>
  <li><strong><code>C2</code> (Lesson 8.1 — Multi-node HA, graceful draining &amp; passive failover):</strong> stop hardcoding Edge LB to <code>gw-1</code>; make <code>/status/ready</code> return <code>503</code> while a node is draining so planned restarts route all <code>4/4</code> user requests cleanly to <code>gw-2</code>; and enable passive failover for safe idempotent <code>GET</code> calls when <code>gw-1</code> crashes abruptly (<code>4/4</code> served by <code>gw-2</code>, never blind-retrying non-idempotent <code>POST</code>).</li>
  <li><strong><code>C3</code> (Lesson 8.1 — Progressive Ring 0 rollout vs. correlated bad-config push):</strong> upgrade <code>deployConfigFleet()</code> so a syntactically valid config carrying a broken upstream port (<code>21449</code>) is NEVER blasted to both nodes at once — drain Ring 0 (<code>gw-1</code>), apply candidate config to <code>gw-1</code> only, run a live smoke test against <code>gw-1</code>, and on failure auto-rollback <code>gw-1</code> to LKG so Ring 1 (<code>gw-2</code>) stays untouched (<code>ring1Touched=false</code>) and live traffic stays <code>4/4</code>.</li>
  <li><strong><code>C4</code> (Lesson 8.1 — Control/Data Plane LKG decoupling &amp; Out-of-Band rollback):</strong> make Data Plane serve cleanly (<code>200</code>) from its in-memory Last-Known-Good (LKG) snapshot even when Control Plane is offline (<code>cpOnline=false</code>); and fix Admin API&#39;s <code>rollbackToV1</code> so it restores LKG directly over the Out-of-Band channel (<code>200</code>) without depending on the broken Data Plane (avoiding Meta&#39;s Oct 4, 2021 circular dependency deadlock).</li>
  <li><strong><code>C5</code> (Lesson 8.2 — Direct bypass block, path traversal block &amp; forged header stripping):</strong> enforce internal gateway proof on <code>triage-node</code> and <code>records-spring</code> so calling <code>records-spring :21426</code> directly returns <code>403 DIRECT_BYPASS_BLOCKED</code>; reject <code>..</code>, <code>%2e</code>, <code>//</code>, and backslashes BEFORE route matching with <code>400 PATH_TRAVERSAL_BLOCKED</code> so <code>/api/public/../admin/records</code> produces <code>0</code> upstream hits; and strip client-forged <code>x-user-role</code> globally on all routes.</li>
  <li><strong><code>C6</code> (Lesson 8.2 — Exposed Admin API lockdown, DB-less <code>POST /config</code> defense &amp; banner hiding):</strong> reject public-origin calls (external <code>X-Forwarded-For</code>) to Admin API <code>:21423</code> with <code>403 ADMIN_API_LOCKED</code> and unauthenticated calls with <code>401</code> so attackers cannot dump keys via <code>GET /config</code> or disable auth / mount <code>/x-loot</code> via DB-less <code>POST /config</code> (confirming <code>/x-loot</code> returns <code>404</code>); remove BOTH <code>Server: kong/3.9.4</code> and <code>x-gateway-version</code> version headers from public responses (equivalent to <code>KONG_HEADERS=off</code>).</li>
  <li><strong><code>C7</code> (Lesson 8.2 — SSRF defense: dynamic upstream &amp; <code>302</code> redirect blocking, OWASP API7:2023):</strong> block dynamic <code>?target=</code> SSRF requests pointing at loopback, link-local (<code>169.254.169.254</code>), or private RFC1918 hosts with <code>403 SSRF_TARGET_BLOCKED</code>; stop following upstream <code>302</code> redirects automatically on <code>/api/v1/partner-fetch</code> and return <code>502 UNSAFE_UPSTREAM_REDIRECT_BLOCKED</code> so Mock Cloud IMDS registers <code>imdsHits=0</code>.</li>
  <li><strong><code>C8</code> (Lesson 8.3 — OSS Proxy-Level RBAC, redacted audit logs &amp; separate read-only Status API):</strong> enforce 4 distinct roles on the Admin Gatekeeper (<code>viewer</code> reads <code>200</code> / writes <code>403</code>; <code>team-triage</code> writes only <code>triage-node</code>, gets <code>403</code> on <code>records-spring</code>; <code>ci-deployer</code> &amp; <code>platform-admin</code> write <code>200</code>); emit structured JSON audit logs containing <strong>zero</strong> raw admin tokens (<code>tokenLeaked=false</code>); and keep <code>/status/ready</code> returning <code>200</code> independently even when <code>adminListenOff=true</code> (note: the Node lab simplifies by serving <code>/status/ready</code> on the node port <code>21421</code>/<code>21422</code>, whereas production Kong isolates the read-only Status API onto its own port via <code>KONG_STATUS_LISTEN</code>, e.g. <code>8100</code>).</li>
  <li><strong><code>C9</code> (Lesson 8.3 — Kong 3.9 OSS secret linter, 4-step overlapping key rotation &amp; <code>stale-while-error</code>):</strong> following Lesson 8.3&#39;s <code>kong:3.9</code> OSS schema rules, make <code>lintKongSecrets()</code> require <code>{vault://env/UPPERCASE_VAR}</code> on <code>referenceable = true</code> fields (such as <code>rate-limiting.config.redis_password</code> and <code>jwt_secrets[].secret</code>) while requiring boot-time <code>envsubst</code> template placeholders like <code>&#36;{CLINIC_KEY_V1}</code> on non-referenceable <code>keyauth_credentials[].key</code> — rejecting BOTH plaintext secrets AND mistaken <code>{vault://...}</code> pointers on <code>keyauth_credentials[].key</code> (which Kong 3.9 OSS would treat as a literal API key string!); change <code>rotateClinicKeyToV2Step(&#39;overlap&#39;)</code> to serve BOTH <code>clinic-key-v1</code> and <code>clinic-key-v2</code> (<code>200, 200</code>) before retiring <code>v1</code> (<code>401</code>); and cache keys in RAM so when Vault goes offline (<code>503</code>), valid <code>clinic-key-v2</code> traffic still succeeds (<code>200</code>).</li>
  <li><strong><code>C10</code> (Lesson 8.3 — Immutable <code>@sha256:</code> digest pinning + positive/negative smoke gate + rolling upgrade):</strong> make <code>auditImagePin()</code> reject <code>kong:latest</code> and floating tags like <code>kong:3.9</code> while accepting pinned <code>kong:3.9.5@sha256:...</code>; and upgrade <code>rollingUpgradeFleet()</code> to drain <code>gw-1</code>, patch it to <code>3.9.5</code>, run BOTH positive (<code>200</code>) and negative security smoke checks (<code>401</code> unauth, <code>400</code> traversal, <code>403</code> public Admin API, no version banner), re-admit <code>gw-1</code>, then repeat for <code>gw-2</code> — achieving <code>8/8</code> zero-drop live requests.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillar 1 · 8.1</span><span class="lz-t">Survive Failures</span><span class="lz-d">2-node HA with <code>/status/ready</code> draining, Ring 0 smoke-gated rollout, LKG RAM decoupling, and Out-of-Band rollback (<code>C2</code>–<code>C4</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 2 · 8.2</span><span class="lz-t">Close 3 Attack Vectors</span><span class="lz-d">Block direct backend bypass &amp; <code>..</code> traversal, lock Admin API DB-less <code>POST /config</code>, and stop IMDS SSRF &amp; <code>302</code> chains (<code>C5</code>–<code>C7</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 3 · 8.3</span><span class="lz-t">Harden Production</span><span class="lz-d">Enforce 4-role OSS Proxy RBAC + clean audit logs, rotate Vault secrets with <code>stale-while-error</code>, and pin digests for rolling patches (<code>C8</code>–<code>C10</code>).</span></div>
</div>

<h3>▶️ Runnable starter code — sample topic “CampusClinic — Campus Health &amp; Triage API Gateway”</h3>
<p class="note-ct"><strong>About the sample topic, environment, and measurements:</strong> this lab deliberately uses <em>CampusClinic</em> — NOT LabFlow or any of the 4 suggested project variants — so you practise every Chapter 8 hardening and incident-recovery move without copying your own project solution. Zero npm installs are required: everything runs with built-in Node.js modules (<code>node:http</code>, <code>node:child_process</code>, <code>node:util</code>) on Node 22+ (macOS, Linux, or Windows) strictly on <code>127.0.0.1</code> inside port range <code>21420–21428</code> and shuts down cleanly in <code>finally</code>. All command outputs below were recorded on the authoring machine (macOS arm64, Node v26.8.1, single run) — exact timestamps on your machine will differ.</p>

<pre><code class="language-javascript">// chay/api-gateway-8-4-lab/01-starter-ch8-hardening.mjs (core excerpt — full runnable script in chay/api-gateway-8-4-lab/)
// LAB 8 STARTER (baseline 1/10): intentionally keeps 9 Chapter 8 defects (C2..C10)
export function createStarterSuite() {
  // DEFECT C5 (#1): records-spring trusts any caller directly without gateway internal proof
  const recordsSpring = http.createServer((req, res) =&gt; { /* accepts direct bypass! */ });

  function makeGatewayNode(nodeState) {
    return http.createServer(async (req, res) =&gt; {
      // DEFECT C2 &amp; C8: /status/ready ignores draining and dies when adminListenOff=true
      // DEFECT C4: returns 503 whenever cpOnline=false (no LKG RAM snapshot)
      // DEFECT C6: emits Server: kong/3.9.4 banner and mounts /x-loot from unauth POST /config
      // DEFECT C7: proxies arbitrary ?target= URLs and blindly follows 302 redirects into Mock IMDS!
      // DEFECT C5 (#2, #3): checks rawPath.startsWith('/api/public/') BEFORE normalizing '..' and forwards x-user-role!
      // DEFECT C9: queries Vault live on every request with zero stale-while-error RAM cache!
    });
  }

  // DEFECT C2: Edge LB hardcodes all requests to PORTS.gw1 only (SPOF!)
  // DEFECT C4, C6, C8: Admin API has no auth, no public-origin block, no RBAC, logs raw tokens, and deadlocks on rollback!
  // DEFECT C3: deployConfigFleet() blasts bad upstream port to gw-1 AND gw-2 with no Ring 0 smoke test!
  // DEFECT C9: lintKongSecrets() ignores plaintext keys; rotateClinicKeyToV2Step('overlap') deletes v1 immediately!
  // DEFECT C10: auditImagePin() allows :latest; rollingUpgradeFleet() kills both nodes at once &amp; skips negative smoke tests!
}</code></pre>

<p><strong>Real baseline output from the starter script</strong> (<code>node chay/api-gateway-8-4-lab/01-starter-ch8-hardening.mjs</code>, exit code <code>1</code>):</p>
<div class="out">[PASS] C1 — slotsStatus=200 service=triage-node
[FAIL] C2 — gw1ReadyWhileDraining=200 drainOk=0/4 crashFailoverOk=0/4
[FAIL] C3 — rolledBack=false ring1Touched=true liveOk=0/4
[FAIL] C4 — dpWhileCpDown=503 oobRollback=503 afterOob=502
[FAIL] C5 — directBypass=200(gwAuditDelta=0) traversal=200(upstreamHits=1) forgedRoleSeen=superadmin
[FAIL] C6 — unauthDump=200 unauthTakeover=200 lootStatus=200 serverBanner="kong/3.9.4" versionHdr="3.9.4"
[FAIL] C7 — ssrfDynamic=200 ssrfRedirect=200 imdsHits=2
[FAIL] C8 — viewer(R=200,W=200) teamCrossSvc=200 ciWrite=200 tokenLeaked=true statusWhenAdminOff=503
[FAIL] C9 — lint(plain=true,vaultOnKeyAuth=true,good=true) overlap(v1=401,v2=200) retiredV1=401 vaultDownV2=503
[FAIL] C10 — pin(latest=true,tag=true,digest=true) rollingOk=4/8 negSmoke=false bothUpgraded=true

LAB 8 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Four catastrophic production failures visible in the <code>1/10</code> baseline output.</strong> Read those nine <code>[FAIL]</code> lines like a postmortem report: (1) <strong>Correlated config blast + rollback deadlock (<code>C3: liveOk=0/4</code>, <code>C4: oobRollback=503</code>)</strong> — a syntactically valid config with a wrong upstream port passes static validation and knocks out BOTH nodes at once, and because rollback routes through the broken Data Plane, recovery deadlocks just like Meta&#39;s official October 4, 2021 outage; (2) <strong>Invisible direct bypass + path confusion (<code>C5: directBypass=200(gwAuditDelta=0) traversal=200</code>)</strong> — an attacker hits <code>records-spring</code> directly while the gateway access log shows <code>0</code> requests, or walks through <code>/api/public/../admin/records</code> to bypass auth completely; (3) <strong>DB-less Admin API takeover + IMDS theft (<code>C6: lootStatus=200</code>, <code>C7: imdsHits=2</code>)</strong> — even in DB-less mode, an exposed Admin API still accepts <code>POST /config</code> to overwrite RAM and expose internal billing, while dynamic routes and <code>302</code> redirects leak Mock Cloud IMDS credentials (OWASP API7 &amp; API8:2023); and (4) <strong>Hard-cut key rotation &amp; unverified patching (<code>C9: overlap(v1=401) vaultDownV2=503</code>, <code>C10: rollingOk=4/8 negSmoke=false</code>)</strong> — overwriting keys in one step breaks live clients, a Vault hiccup turns into a full <code>503</code> auth outage, and upgrading without draining or negative smoke checks drops half of live traffic (mirroring the 18/08/2026 <code>cuongthai.com</code> incident where a green Docker build caused ~7 minutes of <code>502</code> downtime).</p></div>

<h3>💡 3-tier hints (try patching on your own first)</h3>
<p>Copy <code>chay/api-gateway-8-4-lab/01-starter-ch8-hardening.mjs</code> to your working file and patch <code>C2</code> through <code>C10</code> yourself first. Only read Tier 1 if stuck, then Tier 2, then Tier 3.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Three Chapter 8 architectural invariants</div><div class="lz-nsub">(1) <strong>Decouple every failure domain:</strong> Edge LB routes only to nodes returning <code>200</code> on <code>/status/ready</code>, Data Plane serves from an in-memory LKG snapshot independent of Control Plane and Vault availability, and every config/image rollout tests Ring 0 before touching Ring 1. (2) <strong>Defense in depth at every hop:</strong> backends never trust the network alone (verify internal gateway proof), gateways reject path traversal BEFORE route matching and strip client <code>x-user-role</code> globally, Admin API blocks public origins and unauthenticated writes, and upstreams are strictly allowlisted with manual redirect handling. (3) <strong>Least privilege &amp; zero-downtime ops:</strong> enforce scoped Proxy-Level RBAC with redacted JSON audit logs, keep Status API independent of Admin API, ban plaintext secrets and <code>:latest</code> tags in CI, and rotate keys with an overlap window.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact guardrails for C2–C7</div><div class="lz-nsub">For <code>C2</code>, in <code>edgeLb</code> iterate over <code>[gw1, gw2]</code> in round-robin order, probe <code>/status/ready</code> first (making <code>/status/ready</code> return <code>503</code> when <code>nodeState.draining</code> is true), and retry the next node on socket error (<code>up.status === 0</code>) ONLY when <code>req.method === &#39;GET&#39; || req.method === &#39;HEAD&#39;</code>. <em>(Node lab simplification: probing <code>/status/ready</code> inline per request on node ports <code>21421</code>/<code>21422</code> keeps this script compact; in production, real Edge LBs probe <code>/status/ready</code> periodically in the background rather than in the client request path, and Kong serves the Status API on its own dedicated port via <code>KONG_STATUS_LISTEN</code>, e.g. <code>8100</code>, separate from proxy port <code>8000</code>.)</em> For <code>C3</code>, set <code>state.gw1.draining = true</code>, apply candidate config to <code>gw-1</code> only, fire a live smoke request to <code>PORTS.gw1</code>, and restore <code>prevGw1</code> if <code>smoke.status !== 200</code> without touching <code>gw-2</code>. For <code>C4</code>, remove the <code>if (!state.cpOnline)</code> failure from Data Plane, and make <code>rollbackToV1</code> restore <code>state.lkgSnapshot</code> directly without calling <code>edgeLb</code>. For <code>C5</code>, require <code>req.headers[&#39;x-internal-gw-proof&#39;] === INTERNAL_GW_PROOF</code> on both backends (<code>403</code> otherwise), reject <code>..</code>/<code>%2e</code>/<code>%2f</code>/<code>//</code>/<code>&#92;</code> before route matching (<code>400</code>), and omit client <code>x-user-role</code> on every upstream call. For <code>C6</code> &amp; <code>C7</code>, block external <code>x-forwarded-for</code> on Admin API (<code>403</code>), omit BOTH <code>server</code> and <code>x-gateway-version</code> headers on public gateway responses, reject private/loopback/<code>169.254.*</code> hosts on <code>?target=</code> (<code>403</code>), and return <code>502</code> whenever <code>/api/v1/partner-fetch</code> receives a <code>3xx</code> status.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Exact implementation details for C8–C10</div><div class="lz-nsub">For <code>C8</code>, map each admin token in <code>RBAC_ROLES</code> to <code>{ role, canWrite, scopes }</code> (e.g., <code>viewer</code> has <code>canWrite: false</code>, <code>team-triage</code> has <code>scopes: [&#39;triage-node&#39;]</code>, <code>ci-deployer</code> has <code>scopes: [&#39;*&#39;]</code>), log structured JSON with <code>actor: principal.role</code> (never logging <code>req.headers[&#39;x-admin-token&#39;]</code>), and remove the <code>if (state.adminListenOff)</code> block from <code>/status/ready</code> (again, real Kong puts <code>/status/ready</code> on a separate <code>KONG_STATUS_LISTEN</code> port like <code>8100</code> instead of sharing the proxy port). For <code>C9</code>, track the YAML section in <code>lintKongSecrets()</code>: for referenceable fields (<code>redis_password</code>, <code>jwt_secrets[].secret</code>, <code>password</code>) require <code>/^&#92;{vault:&#92;/&#92;/env&#92;/[A-Z0-9_]+&#92;}$/</code>; inside <code>keyauth_credentials:</code> reject BOTH plaintext keys AND <code>{vault://...}</code> on <code>key:</code>, requiring boot-time <code>envsubst</code> syntax <code>/^&#92;&#36;&#92;{[A-Z0-9_]+&#92;}$/</code> (leaving public <code>jwt_secrets[].key</code> issuer IDs alone); set <code>state.vaultKeys = [&#39;clinic-key-v1&#39;, &#39;clinic-key-v2&#39;]</code> during <code>&#39;overlap&#39;</code>; and update <code>state.vaultRamCache</code> whenever Vault returns <code>200</code>, falling back to <code>state.vaultRamCache</code> on Vault <code>503</code>. For <code>C10</code>, validate image refs against <code>/@sha256:[a-f0-9]{64}$/i</code> (banning <code>:latest</code>); in <code>rollingUpgradeFleet()</code>, drain <code>gw-1</code>, serve 4 live requests (handled by <code>gw-2</code>), bump <code>gw-1.version</code>, run <code>runNodeSmokeGate(PORTS.gw1)</code> checking positive <code>200</code> + negative <code>401</code>/<code>400</code>/<code>403</code>/no version banner, un-drain <code>gw-1</code>, then repeat the exact sequence for <code>gw-2</code>.</div></div></div>
</div>

<h3>📏 Grading rubric (10 points total, pass at 7/10)</h3>
<table>
  <thead>
    <tr><th>Check</th><th>Chapter 8 skill verified</th><th>Points</th><th>Pass condition</th></tr>
  </thead>
  <tbody>
    <tr><td><code>C1</code></td><td>Baseline gateway liveness</td><td>1</td><td><code>GET /api/v1/slots</code> via Edge LB returns <code>200</code> from <code>triage-node</code>.</td></tr>
    <tr><td><code>C2</code></td><td>Multi-node HA, graceful draining &amp; safe failover (8.1)</td><td>1</td><td><code>/status/ready</code> returns <code>503</code> while draining; <code>4/4</code> requests survive planned drain and <code>4/4</code> survive abrupt crash via <code>gw-2</code>.</td></tr>
    <tr><td><code>C3</code></td><td>Ring 0 progressive rollout vs. correlated config blast (8.1)</td><td>1</td><td>Bad upstream port triggers <code>rolledBack=true</code>, <code>ring1Touched=false</code>, and <code>4/4</code> live requests stay <code>200</code>.</td></tr>
    <tr><td><code>C4</code></td><td>Control/Data Plane LKG decoupling &amp; Out-of-Band rollback (8.1)</td><td>1</td><td>Data Plane returns <code>200</code> while Control Plane is offline; Out-of-Band rollback returns <code>200</code> and restores live traffic to <code>200</code>.</td></tr>
    <tr><td><code>C5</code></td><td>Direct bypass, path traversal &amp; forged header defense (8.2)</td><td>1</td><td>Direct call to <code>records-spring</code> returns <code>403</code>; <code>/api/public/../admin/records</code> returns <code>400</code> with <code>upstreamHits=0</code>; <code>forgedRoleSeen=null</code>.</td></tr>
    <tr><td><code>C6</code></td><td>Admin API lockdown, DB-less takeover defense &amp; banner hide (8.2)</td><td>1</td><td>Public <code>GET/POST /config</code> return <code>403</code>, <code>/x-loot</code> stays <code>404</code>, and response hides both <code>Server: kong/...</code> and <code>x-gateway-version</code> headers.</td></tr>
    <tr><td><code>C7</code></td><td>SSRF defense against dynamic target &amp; <code>302</code> redirect (8.2)</td><td>1</td><td>Dynamic IMDS URL returns <code>403</code>, redirector route returns <code>502</code>, and Mock Cloud IMDS records <code>imdsHits=0</code>.</td></tr>
    <tr><td><code>C8</code></td><td>OSS Proxy-Level RBAC, redacted audit &amp; separate Status API (8.3)</td><td>1</td><td><code>viewer</code> gets <code>200/403</code>, <code>team-triage</code> gets <code>403</code> on <code>records-spring</code>, <code>ci-deployer</code> gets <code>200</code>, <code>tokenLeaked=false</code>, and <code>/status/ready</code> stays <code>200</code> when Admin API is off.</td></tr>
    <tr><td><code>C9</code></td><td>Kong 3.9 secret linter, overlapping rotation &amp; stale cache (8.3)</td><td>1</td><td>Linter rejects plaintext AND mistaken <code>{vault://...}</code> on <code>keyauth_credentials[].key</code>, accepting <code>{vault://env/UPPERCASE}</code> on referenceable fields + <code>&#36;{VAR}</code> on <code>key-auth</code>; overlap serves <code>v1/v2=200</code>; post-retire <code>v1=401</code>; Vault outage still serves <code>v2=200</code>.</td></tr>
    <tr><td><code>C10</code></td><td>Digest pinning + positive/negative smoke + rolling upgrade (8.3)</td><td>1</td><td>Policy bans <code>:latest</code> and mutable tags, accepts <code>@sha256:...</code>; rolling upgrade achieves <code>8/8</code> zero-drop live requests with <code>negSmoke=true</code> and <code>bothUpgraded=true</code>.</td></tr>
  </tbody>
</table>

<h3>🔍 Live verification with real <code>curl</code> calls (all 3 Chapter 8 pillars)</h3>
<p>Security controls are hypotheses until you attack your own running ports over the wire. The audit script launches the hardened CampusClinic cluster and fires real <code>curl</code> probes — including <code>curl --path-as-is</code> so <code>curl</code> does not silently normalize <code>..</code> before sending it to the gateway! Notice that every API key and admin token in the manual commands below is assigned to a shell variable first, never written inline into headers.</p>

<pre><code class="language-bash"># Run the automated live curl audit against the patched CampusClinic cluster:
node chay/api-gateway-8-4-lab/03-live-curl-audit.mjs

# Equivalent manual curl probes if you keep the suite listening locally:
KEY_V1=clinic-key-v1
TOK_VIEWER=tok-viewer
TOK_CI=tok-ci-deployer

# 1) Red-Team direct bypass &amp; path traversal (--path-as-is prevents curl from collapsing '..' locally!)
curl -i -H "x-user-role: admin" "http://127.0.0.1:21426/admin/records"                              # expect 403 DIRECT_BYPASS_BLOCKED
curl -i --path-as-is "http://127.0.0.1:21420/api/public/../admin/records"                           # expect 400 PATH_TRAVERSAL_BLOCKED
curl -i -H "x-api-key: $KEY_V1" -H "x-user-role: superadmin" "http://127.0.0.1:21420/api/v1/slots" # expect forgedRoleSeen: null

# 2) Public Admin API takeover attempt &amp; SSRF probes
curl -i -X POST -H "x-forwarded-for: 203.0.113.55" -H "content-type: application/json" -d '{"disableAuth":true}' "http://127.0.0.1:21423/config"
curl -i -H "x-api-key: $KEY_V1" "http://127.0.0.1:21420/api/v1/partner-fetch"                       # expect 502 UNSAFE_UPSTREAM_REDIRECT_BLOCKED

# 3) Proxy-Level RBAC verification (viewer blocked, ci-deployer allowed)
curl -i -X POST -H "x-admin-token: $TOK_VIEWER" -H "content-type: application/json" -d '{"service":"triage-node"}' "http://127.0.0.1:21423/config"
curl -i -X POST -H "x-admin-token: $TOK_CI" -H "content-type: application/json" -d '{"service":"triage-node"}' "http://127.0.0.1:21423/config"</code></pre>

<p><strong>Real output from <code>03-live-curl-audit.mjs</code></strong> (measured on macOS arm64, Node v26.8.1, single run):</p>
<div class="out">=== 1. HA Draining, Ring 0 Auto-Rollback &amp; Out-of-Band Recovery (8.1) ===
gw-1 draining /status/ready -&gt; HTTP/1.1 503 Service Unavailable | body={"ready":false,"node":"gw-1","reason":"DRAINING"}
User during gw-1 drain -&gt; HTTP/1.1 200 OK | servedBy=gw-2 | serverHdr=HIDDEN | versionHdr=HIDDEN
Ring 0 bad-config push -&gt; rolledBack=true ring1Touched=false | liveUser=HTTP/1.1 200 OK

=== 2. Red-Team Defense: Direct Bypass, Path Traversal, Admin Lock &amp; SSRF (8.2) ===
Direct backend bypass -&gt; HTTP/1.1 403 Forbidden | body={"error":"DIRECT_BYPASS_BLOCKED"}
Path traversal (--path-as-is) -&gt; HTTP/1.1 400 Bad Request | body={"error":"PATH_TRAVERSAL_BLOCKED"}
Forged role sanitized -&gt; HTTP/1.1 200 OK | body={"service":"triage-node","path":"/v1/slots","slots":["08:00","09:30"],"forgedRoleSeen":null,"verifiedRole":"student"}
Public Admin API takeover -&gt; HTTP/1.1 403 Forbidden | body={"error":"ADMIN_API_LOCKED"}
SSRF dynamic target -&gt; HTTP/1.1 403 Forbidden | body={"error":"SSRF_TARGET_BLOCKED"}
SSRF 302 redirect -&gt; HTTP/1.1 502 Bad Gateway | body={"error":"UNSAFE_UPSTREAM_REDIRECT_BLOCKED"} | imdsHits=0

=== 3. Hardening: Proxy RBAC, Vault Rotation + Stale Cache &amp; Rolling Upgrade (8.3) ===
RBAC viewer POST -&gt; HTTP/1.1 403 Forbidden | ci-deployer POST -&gt; HTTP/1.1 200 OK | lastAudit={"ts":"2026-12-28T02:16:21.846Z","actor":"ci-deployer","method":"POST","path":"/config","decision":"ALLOW_WRITE","service":"triage-node"}
Vault rotation -&gt; overlap(v1=200, v2=200) | retiredV1=401 | vaultDownStaleCache=200
Rolling upgrade 3.9.4-&gt;3.9.5 -&gt; liveOk=8/8 | negSmoke=true | versions=(gw1:3.9.5, gw2:3.9.5)</div>

<p>Read every section like a security sign-off checklist: in Section 1, while <code>gw-1</code> is draining (<code>503</code> on <code>/status/ready</code>), live traffic routes cleanly to <code>gw-2</code> with both <code>Server</code> and <code>x-gateway-version</code> headers hidden, and pushing a broken upstream port auto-rolls back Ring 0 without ever touching Ring 1. In Section 2, all five Red-Team probes fail cleanly — direct backend bypass returns <code>403</code>, <code>--path-as-is</code> traversal returns <code>400</code>, forged <code>x-user-role: superadmin</code> arrives as <code>null</code>, public Admin API takeover is stopped with <code>403</code>, and both dynamic and <code>302</code>-redirect SSRF attacks leave <code>imdsHits=0</code>. In Section 3, RBAC blocks <code>viewer</code> writes while recording clean JSON audit entries with zero raw tokens, key rotation overlaps <code>v1</code> and <code>v2</code> and survives a Vault outage via <code>stale-while-error</code>, and the rolling patch upgrades both nodes to <code>3.9.5</code> with <code>8/8</code> zero-drop live requests and <code>negSmoke=true</code>.</p>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your patches against the core mechanisms in <code>chay/api-gateway-8-4-lab/02-reference-ch8-hardening.mjs</code>. Notice how each Chapter 8 control is small, explicit, and independently testable.</p>

<pre><code class="language-javascript">// chay/api-gateway-8-4-lab/02-reference-ch8-hardening.mjs (key fixes excerpt)
// 1) FIX C2, C3, C4: Ready-aware HA LB + Ring 0 smoke-gated deploy + direct Out-of-Band LKG rollback
// (Node lab simplification: inline /status/ready check; real Edge LBs probe Kong's separate :8100 Status API asynchronously in the background)
const ready = await rawReq(port, '/status/ready', { timeoutMs: 300 });
if (ready.status !== 200) continue; // skips draining node cleanly
// Passive failover ONLY for safe methods (GET/HEAD), never blind-retry POST!
if (!isSafeMethod) break;

// 2) FIX C5, C6, C7: Normalize/block traversal BEFORE routing, hide server &amp; x-gateway-version, enforce internal proof, block SSRF &amp; 3xx redirects
const baseHdrs = { 'content-type': 'application/json', 'x-gateway-node': nodeState.name }; // no server or x-gateway-version banner
function hasUnsafePathSequence(rawPath) {
  let decoded = rawPath;
  try { decoded = decodeURIComponent(rawPath); } catch { return true; }
  return /(^|&#92;/)&#92;.&#92;.(&#92;/|$)|%2e|%2f|%5c|&#92;&#92;|&#92;/&#92;//i.test(rawPath) || /(^|&#92;/)&#92;.&#92;.(&#92;/|$)|&#92;&#92;/.test(decoded);
}
if (req.headers['x-internal-gw-proof'] !== INTERNAL_GW_PROOF) {
  res.writeHead(403, { 'content-type': 'application/json' });
  return res.end(JSON.stringify({ error: 'DIRECT_BYPASS_BLOCKED' }));
}
if (up.status &gt;= 300 &amp;&amp; up.status &lt; 400) {
  res.writeHead(502, baseHdrs);
  return res.end(JSON.stringify({ error: 'UNSAFE_UPSTREAM_REDIRECT_BLOCKED' }));
}

// 3) FIX C8, C9, C10: Scoped RBAC + redacted JSON audit + Kong 3.9 secret linter + immutable @sha256 digest pin
// In keyauth_credentials: key MUST use &#36;{UPPERCASE_VAR} (NOT plaintext and NOT {vault://...});
// referenceable fields (redis_password, jwt_secrets[].secret) MUST use {vault://env/UPPERCASE_VAR}:
if (section === 'keyauth' &amp;&amp; val.startsWith('{vault://')) violations.push('non_referenceable_keyauth_vault:' + val);
else if (section === 'keyauth' &amp;&amp; !/^&#92;&#36;&#92;{[A-Z0-9_]+&#92;}$/.test(val)) violations.push('plaintext_keyauth_key:' + val);
if (field !== 'key' &amp;&amp; !/^&#92;{vault:&#92;/&#92;/env&#92;/[A-Z0-9_]+&#92;}$/.test(val)) violations.push('invalid_vault_ref_' + field + ':' + val);
if (!/@sha256:[a-f0-9]{64}$/i.test(imageRef)) return { ok: false, reason: 'IMMUTABLE_DIGEST_REQUIRED' };
// Rolling upgrade: drain gw-1 -&gt; patch -&gt; runNodeSmokeGate (200 + 401 + 400 + 403 + no banner) -&gt; un-drain -&gt; repeat gw-2</code></pre>

<p><strong>Real output from the reference solution</strong> (<code>node chay/api-gateway-8-4-lab/02-reference-ch8-hardening.mjs</code>, exit code <code>0</code>):</p>
<div class="out">[PASS] C1 — slotsStatus=200 service=triage-node
[PASS] C2 — gw1ReadyWhileDraining=503 drainOk=4/4 crashFailoverOk=4/4
[PASS] C3 — rolledBack=true ring1Touched=false liveOk=4/4
[PASS] C4 — dpWhileCpDown=200 oobRollback=200 afterOob=200
[PASS] C5 — directBypass=403(gwAuditDelta=0) traversal=400(upstreamHits=0) forgedRoleSeen=null
[PASS] C6 — unauthDump=403 unauthTakeover=403 lootStatus=404 serverBanner="" versionHdr=""
[PASS] C7 — ssrfDynamic=403 ssrfRedirect=502 imdsHits=0
[PASS] C8 — viewer(R=200,W=403) teamCrossSvc=403 ciWrite=200 tokenLeaked=false statusWhenAdminOff=200
[PASS] C9 — lint(plain=false,vaultOnKeyAuth=false,good=true) overlap(v1=200,v2=200) retiredV1=401 vaultDownV2=200
[PASS] C10 — pin(latest=false,tag=false,digest=true) rollingOk=8/8 negSmoke=true bothUpgraded=true

LAB 8 REFERENCE SCORE: 10/10</div>

<p><strong>Equivalent hardened Kong OSS <code>kong:3.9</code> DB-less deployment (Layer 2 — Docker Compose + <code>kong.yml.tmpl</code> + verification commands)</strong> <em>(not executed on the authoring machine — requires Docker, Kong 3.9, and <code>decK</code> on your machine; every equivalent resilience and security mechanism was executed live in the three Node.js scripts above)</em>:</p>

<pre><code class="language-yaml"># docker-compose.hardened.yml — Edge LB + 2-node HA Kong 3.9 OSS DB-less with locked Admin API, Status API &amp; private backend network
# (Not executed on the authoring machine — replace every placeholder digest with the real sha256 from &#96;docker pull&#96;)
services:
  edge-lb:
    image: nginx:1.27-alpine@sha256:&lt;PASTE_VERIFIED_NGINX_SHA256_HERE&gt;
    ports:
      # ONLY edge-lb publishes host port 8000 (kong-1/kong-2 have NO ports: mapping)
      # (public front door on purpose; on your laptop write "127.0.0.1:8000:8000")
      - "8000:8000"
    volumes:
      # nginx.conf balances :8000 across kong-1:8000 &amp; kong-2:8000 and probes http://kong-1:8100/status/ready &amp; kong-2:8100/status/ready
      - ./edge-lb/nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on: [kong-1, kong-2]
    networks: [edge-net]

  kong-1:
    image: kong:3.9.5@sha256:&lt;PASTE_VERIFIED_KONG_3_9_5_SHA256_HERE&gt;
    user: kong
    read_only: true
    cap_drop: ["ALL"]
    tmpfs: ["/tmp"]
    environment:
      KONG_PREFIX: /tmp/kong                    # Writable runtime dir on tmpfs. Do NOT mount tmpfs over /usr/local/kong: it hides libraries shipped in the image
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /tmp/kong.yml    # Rendered into RAM tmpfs at boot (never written to disk or Git)
      KONG_PROXY_LISTEN: "0.0.0.0:8000"
      KONG_ADMIN_LISTEN: "off"                  # Production DB-less: turn Admin API off completely (or 127.0.0.1:8001 + SSH tunnel)
      KONG_ADMIN_GUI_LISTEN: "off"              # Disable Kong Manager GUI on production nodes
      # Bind 0.0.0.0:8100 inside the container so edge-lb/Prometheus on edge-net can probe /status/ready &amp; /metrics
      # NEVER publish 8100 in ports:! (Use 127.0.0.1:8100 ONLY on a host/VM or for in-container-only checks)
      KONG_STATUS_LISTEN: "0.0.0.0:8100"
      KONG_HEADERS: "off"                       # Hide Server / X-Kong-* version banners
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
    volumes:
      - ./gateway/kong.yml.tmpl:/etc/kong/kong.yml.tmpl:ro
    secrets:
      - redis_password
      - clinic_jwt_secret
      - clinic_key_v1
      - clinic_key_v2
    # Export UPPERCASE env vars for referenceable {vault://env/...} fields, render non-referenceable keyauth_credentials
    # from /run/secrets/* into /tmp/kong.yml (tmpfs) via envsubst (escape $ as $$ so Docker Compose passes literal
    # $CLINIC_KEY_* into /bin/sh instead of interpolating empty host vars; if the base image lacks gettext-base/envsubst,
    # run envsubst in an init container writing to a shared tmpfs volume), then unset key-auth vars before execing Kong:
    entrypoint:
      - /bin/sh
      - -c
      - |
        export REDIS_PASSWORD="$$(cat /run/secrets/redis_password)"
        export CLINIC_JWT_SECRET="$$(cat /run/secrets/clinic_jwt_secret)"
        export CLINIC_KEY_V1="$$(cat /run/secrets/clinic_key_v1)"
        export CLINIC_KEY_V2="$$(cat /run/secrets/clinic_key_v2)"
        envsubst '$$CLINIC_KEY_V1 $$CLINIC_KEY_V2' &lt; /etc/kong/kong.yml.tmpl &gt; /tmp/kong.yml
        unset CLINIC_KEY_V1 CLINIC_KEY_V2
        exec /docker-entrypoint.sh kong docker-start
    networks: [edge-net, backend-private]

  kong-2:
    image: kong:3.9.5@sha256:&lt;PASTE_VERIFIED_KONG_3_9_5_SHA256_HERE&gt;
    user: kong
    read_only: true
    cap_drop: ["ALL"]
    tmpfs: ["/tmp"]
    environment:
      KONG_PREFIX: /tmp/kong                    # Writable runtime dir on tmpfs. Do NOT mount tmpfs over /usr/local/kong: it hides libraries shipped in the image
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /tmp/kong.yml
      KONG_PROXY_LISTEN: "0.0.0.0:8000"
      KONG_ADMIN_LISTEN: "off"
      KONG_ADMIN_GUI_LISTEN: "off"
      KONG_STATUS_LISTEN: "0.0.0.0:8100"
      KONG_HEADERS: "off"
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
    volumes:
      - ./gateway/kong.yml.tmpl:/etc/kong/kong.yml.tmpl:ro
    secrets:
      - redis_password
      - clinic_jwt_secret
      - clinic_key_v1
      - clinic_key_v2
    entrypoint:
      - /bin/sh
      - -c
      - |
        export REDIS_PASSWORD="$$(cat /run/secrets/redis_password)"
        export CLINIC_JWT_SECRET="$$(cat /run/secrets/clinic_jwt_secret)"
        export CLINIC_KEY_V1="$$(cat /run/secrets/clinic_key_v1)"
        export CLINIC_KEY_V2="$$(cat /run/secrets/clinic_key_v2)"
        envsubst '$$CLINIC_KEY_V1 $$CLINIC_KEY_V2' &lt; /etc/kong/kong.yml.tmpl &gt; /tmp/kong.yml
        unset CLINIC_KEY_V1 CLINIC_KEY_V2
        exec /docker-entrypoint.sh kong docker-start
    networks: [edge-net, backend-private]

  triage-node:
    image: campusclinic/triage-node:1.2.0@sha256:&lt;PASTE_VERIFIED_TRIAGE_SHA256_HERE&gt;
    # NO &#96;ports:&#96; mapping! Only reachable on backend-private (internal: true) via Kong
    networks: [backend-private]

  records-spring:
    image: campusclinic/records-spring:1.4.2@sha256:&lt;PASTE_VERIFIED_RECORDS_SHA256_HERE&gt;
    # NO &#96;ports:&#96; mapping! Only reachable on backend-private (internal: true) via Kong
    networks: [backend-private]

  redis:
    image: redis:7.4-alpine@sha256:&lt;PASTE_VERIFIED_REDIS_SHA256_HERE&gt;
    # NO &#96;ports:&#96; mapping! Only reachable on backend-private (internal: true)
    networks: [backend-private]

secrets:
  redis_password:
    file: ./secrets/redis_password.txt
  clinic_jwt_secret:
    file: ./secrets/clinic_jwt_secret.txt
  clinic_key_v1:
    file: ./secrets/clinic_key_v1.txt
  clinic_key_v2:
    file: ./secrets/clinic_key_v2.txt

networks:
  edge-net: {}
  backend-private:
    internal: true</code></pre>

<pre><code class="language-yaml"># gateway/kong.yml.tmpl — Kong 3.9 OSS DB-less (_format_version: "3.0") secret-free template committed to Git
# - Referenceable fields (rate-limiting.config.redis_password, jwt_secrets[].secret) use {vault://env/UPPERCASE_VAR}
# - Non-referenceable keyauth_credentials[].key uses &#36;{VAR} rendered via envsubst from /run/secrets/* into /tmp/kong.yml (tmpfs)
_format_version: "3.0"
_transform: true

services:
  - name: triage-node-service
    url: http://triage-node:21425          # Static allowlisted internal upstream (blocks dynamic SSRF)
    routes:
      - name: slots-route
        hosts: ["api.clinic.campus.local"] # Explicit Host matching prevents Host-header routing confusion
        paths: ["/api/v1/slots"]
        methods: ["GET"]
        strip_path: false
        preserve_host: false

  - name: records-spring-service
    url: http://records-spring:21426
    routes:
      - name: records-route
        hosts: ["api.clinic.campus.local"]
        paths: ["/api/v1/records"]
        methods: ["GET"]
        strip_path: false
        preserve_host: false

consumers:
  - username: clinic-portal-client
    # 4-step overlapping key rotation: keyauth_credentials[].key is NOT referenceable = true on kong:3.9 OSS
    # (writing {vault://...} here would be treated as a literal key string!). Render &#36;{CLINIC_KEY_V1/V2} at boot via envsubst;
    # retire v1 only after gateway logs confirm 0 hits on v1.
    keyauth_credentials:
      - key: "&#36;{CLINIC_KEY_V1}"
      - key: "&#36;{CLINIC_KEY_V2}"
    jwt_secrets:
      # jwt_secrets[].secret IS referenceable = true on kong:3.9 OSS (uppercase env var!)
      - key: clinic-portal-jwt
        secret: "{vault://env/CLINIC_JWT_SECRET}"

plugins:
  - name: key-auth
    config:
      key_names: ["x-api-key"]
      key_in_query: false
      hide_credentials: true
  - name: rate-limiting
    config:
      minute: 60
      policy: redis
      redis_host: redis
      redis_port: 6379
      # rate-limiting.config.redis_password IS referenceable = true; MUST match uppercase REDIS_PASSWORD!
      redis_password: "{vault://env/REDIS_PASSWORD}"
      fault_tolerant: true
  - name: request-transformer
    config:
      remove:
        headers: ["x-user-role", "x-verified-role"]</code></pre>

<pre><code class="language-bash"># Verification commands to run on your own Docker machine after launching Kong 3.9 OSS:
# (Not run on the authoring machine — requires Docker, Kong 3.9, and decK)
deck file validate gateway/kong.yml.tmpl

KEY_V1=clinic-key-v1
# 1) Positive smoke check through edge-lb (:8000) -&gt; expect HTTP 200 and NO &#96;Server: kong/...&#96; version header
curl -i -H "Host: api.clinic.campus.local" -H "x-api-key: $KEY_V1" "http://127.0.0.1:8000/api/v1/slots"

# 2) Negative security smoke checks:
#    - Missing key -&gt; 401 Unauthorized
#    - Path traversal (--path-as-is): with this sample kong.yml.tmpl (no /api/public/ route declared), Kong returns 404 Not Found;
#      to actively enforce 400 Bad Request on raw ".." segments when exposing a /api/public/ route, add an edge-lb Nginx rule or Kong pre-function plugin
#    - Admin API :8001 is closed (off), while Status API :8100 returns 200 internally (reachable by edge-lb/Prometheus on edge-net via 0.0.0.0:8100, never published on host)
curl -i -H "Host: api.clinic.campus.local" "http://127.0.0.1:8000/api/v1/slots"
curl -i --path-as-is -H "Host: api.clinic.campus.local" "http://127.0.0.1:8000/api/public/../admin/records"
docker compose -f docker-compose.hardened.yml exec kong-1 curl -s "http://127.0.0.1:8100/status/ready"</code></pre>

<p><strong>What you will observe when running Kong 3.9 on your machine:</strong> <code>deck file validate</code> verifies YAML schema syntax (remember from C3: never treat it as a substitute for a live Ring 0 smoke test); positive calls to <code>127.0.0.1:8000</code> pass through <code>edge-lb</code> to <code>kong-1</code>/<code>kong-2</code> and <code>triage-node</code>, returning <code>200</code> without leaking Kong version headers; missing-key calls return <code>401</code>; <code>curl --path-as-is ... /api/public/../admin/records</code> returns <strong><code>404 Not Found</code></strong> on this sample <code>kong.yml.tmpl</code> because no <code>/api/public/</code> route is exposed (unlike the Node lab&#39;s explicit <code>400 PATH_TRAVERSAL_BLOCKED</code> — if you later add a public prefix route on Kong OSS and want to actively enforce <code>400</code> on raw <code>..</code>/<code>%2e</code> segments, add a raw-URI check in <code>edge-lb</code> Nginx or a Kong <code>pre-function</code> plugin before routing); Admin API <code>:8001</code> is completely closed while Status API <code>:8100/status/ready</code> responds cleanly on <code>edge-net</code> for <code>edge-lb</code>/Prometheus (and inside <code>kong-1</code>) because <code>KONG_STATUS_LISTEN</code> is bound to <code>0.0.0.0:8100</code> with zero host <code>ports:</code> mapping; and <code>triage-node</code>, <code>records-spring</code>, and <code>redis</code> cannot be reached directly from the host network because they have no <code>ports:</code> mapping and live on an <code>internal: true</code> network. Always verify exact field behavior for <code>KONG_HEADERS</code>, <code>KONG_ADMIN_GUI_LISTEN</code>, <code>read_only: true</code> tmpfs mounts, <code>referenceable = true</code> fields (<code>{vault://env/UPPERCASE_VAR}</code>), and <code>envsubst</code> rendering on your local <code>kong:3.9.5</code> container against the <a href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">official Kong configuration reference</a>, and remember that native Admin RBAC (<code>rbac = on</code>) and remote Vault backends (<code>hcv</code>/<code>aws</code>/<code>gcp</code>/<code>azure</code>) belong to paid Kong Enterprise — NOT <code>kong:3.9</code> OSS.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Copying <code>ports: ["8001:8001"]</code> or Enterprise RBAC flags into <code>kong:3.9</code> OSS.</strong> Two classic mistakes happen every week in student and startup deployments: first, leaving <code>ports: ["8001:8001"]</code> or <code>ports: ["3001:3001"]</code> in <code>docker-compose.yml</code> makes Docker insert an <code>iptables</code> DNAT rule <em>before</em> UFW&#39;s <code>INPUT</code> chain — silently exposing Kong&#39;s unauthenticated Admin API or your backend service to the entire Internet even when UFW says <code>DENY</code>! Always bind loopback explicitly (<code>127.0.0.1:8001:8001</code>) or set <code>KONG_ADMIN_LISTEN=off</code>, and delete <code>ports:</code> on backend services completely. Second, copying <code>KONG_ENFORCE_RBAC=on</code> from newer commercial docs into <code>kong:3.9</code> OSS gives you a false sense of security because native Admin RBAC does not exist in OSS — on OSS you enforce least privilege through GitOps RBAC (<code>CODEOWNERS</code> + CI-only apply) or a Proxy-Level RBAC Gatekeeper like Check <code>C8</code>.</p></div>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge A — Non-idempotent <code>POST</code> failover safety test:</strong> add a <code>POST /api/v1/appointments</code> route to <code>02-reference-ch8-hardening.mjs</code> that crashes <code>gw-1</code> mid-flight after forwarding to the backend, and prove that <code>edgeLb</code> does <em>not</em> blind-retry <code>POST</code> (returning <code>502</code> unless an <code>Idempotency-Key</code> is verified) so patients never get double-booked during a gateway crash.</li>
  <li><strong>Challenge B — Real SSH tunnel + <code>decK</code> Out-of-Band drill on Docker:</strong> launch two local <code>kong:3.9</code> containers behind a local Nginx LB on your own machine with <code>KONG_ADMIN_LISTEN=127.0.0.1:8001</code>, open an SSH tunnel (or local loopback proxy) to push a broken upstream port to <code>kong-1</code> only, verify <code>kong-2</code> still serves <code>100%</code> of traffic, and roll <code>kong-1</code> back via <code>POST /config</code>.</li>
  <li><strong>Challenge C — Automated negative security smoke suite in GitHub Actions:</strong> wire <code>lintKongSecrets()</code>, <code>auditImagePin()</code>, and the Red-Team <code>curl --path-as-is</code> / public Admin API / banner checks into a reusable CI script that fails any PR introducing plaintext secrets, <code>:latest</code> tags, exposed backend ports, or version banners.</li>
</ul>

<h3>🛠 Project Milestone 8 — HA Cluster, Security Hardening &amp; Incident Runbook for your ongoing project</h3>
<p>Build directly on top of your <code>milestone-7</code> tag from <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-5-lab">Lab 7</a>. Through Milestones 0–7 you built, observed, released, and justified your gateway architecture; in Milestone 8 you prepare it to survive real production failures and hostile traffic — setting the exact foundation for the <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Chapter 9 Capstone</a>.</p>

<p class="note-ct"><strong>Guidance for the LabFlow Gateway (your LabFlow AI project):</strong> this section states ONLY requirements, hardening boundaries, and done criteria — NO pre-written solution. For your LabFlow Gateway (sitting in front of your Node.js lab-room service, Spring Boot booking service, IoT ingestion, and AI assistant), upgrade your Docker Compose stack to run <strong>at least 2 stateless Kong 3.9 OSS DB-less nodes</strong> behind a local <code>edge-lb</code> (publishing <code>8000:8000</code>, with no host <code>ports:</code> on <code>kong-1</code>/<code>kong-2</code>) with <code>/status/ready</code> draining and pinned <code>@sha256:...</code> image digests (no <code>:latest</code>). Lock down <code>KONG_ADMIN_LISTEN=off</code> (or loopback-only + SSH tunnel) and <code>KONG_ADMIN_GUI_LISTEN=off</code>, separate <code>KONG_STATUS_LISTEN</code> on <code>0.0.0.0:8100</code> inside the container without host <code>ports:</code> when probed by a containerized LB/Prometheus (or <code>127.0.0.1:8100</code> on a host/VM), hide version headers, harden containers (<code>user: kong</code>, <code>read_only: true</code>, <code>tmpfs</code>, <code>cap_drop: [ALL]</code>), and remove every host <code>ports:</code> mapping from your Node.js, Spring Boot, PostgreSQL, and Redis services so they live on an <code>internal: true</code> network (plus add an internal gateway proof header or mTLS boundary). Following Lesson 8.3&#39;s <code>kong:3.9</code> OSS rules, replace plaintext secrets on <code>referenceable = true</code> fields (e.g., <code>rate-limiting.config.redis_password</code>, <code>jwt_secrets[].secret</code>) with <code>{vault://env/UPPERCASE_VAR}</code> pointers exported from <code>/run/secrets/*</code>, render non-referenceable <code>keyauth_credentials[].key</code> placeholders (<code>&#36;{LABFLOW_API_KEY_ACTIVE}</code>) from <code>/run/secrets/*</code> into <code>/tmp/kong.yml</code> on <code>tmpfs</code> via <code>envsubst</code>, and keep separate <code>dev</code>/<code>staging</code>/<code>prod</code> secret namespaces (preventing the <code>10/10/2026</code> <code>cuongthai.com</code> cross-environment leak). Finally, add a combined positive + negative security smoke script <code>scripts/security-smoke.mjs</code> and a 1-page Out-of-Band incident &amp; key-rotation runbook in <code>docs/runbook-ch8-incidents-security.md</code>.</p>

<table>
  <thead>
    <tr><th>Project topic (chosen in Lesson 0.8)</th><th>What you build for Milestone 8</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Default — LabFlow Gateway</strong></td><td><code>edge-lb</code> + 2-node HA Kong 3.9 DB-less with <code>@sha256</code> pin, <code>internal: true</code> backend network (no <code>ports:</code> on Node/Spring/DB/Redis), <code>KONG_ADMIN_LISTEN=off</code> + Status API <code>0.0.0.0:8100</code> (unmapped), <code>{vault://env/UPPERCASE}</code> on referenceable fields + <code>envsubst</code> template for <code>key-auth</code> with dev/prod isolation, positive + negative security smoke test &amp; OOB incident runbook.</td></tr>
    <tr><td><strong>Variant 1 — Tiered Weather / FX API</strong></td><td>2-node HA gateway + shared Redis failover drill; block direct bypass to pricing/FX services; 4-step overlapping rotation for Free/Pro customer API keys with Vault <code>stale-while-error</code> cache; negative smoke tests blocking <code>..</code> traversal &amp; SSRF on webhook/currency URLs.</td></tr>
    <tr><td><strong>Variant 2 — Event Ticketing / Homestay Booking</strong></td><td>Ring 0 progressive config rollout preventing correlated flash-sale outages; block direct bypass to seat/booking services; strict SSRF defense on partner callback URLs (manual redirect check); digest-pinned zero-downtime rolling patch runbook.</td></tr>
    <tr><td><strong>Variant 3 — Learning Platform BFF (Web + Mobile)</strong></td><td>Separate public Edge Kong from private BFF &amp; LMS services via <code>internal: true</code> network + gateway proof; strip forged <code>X-User-Role</code> on every public/private route; GitOps RBAC via <code>CODEOWNERS</code>; redacted JSON audit logs with zero JWTs/keys.</td></tr>
    <tr><td><strong>Variant 4 — Mini E-Commerce Gateway</strong></td><td>Lock down Admin API &amp; payment/billing internal routes against DB-less <code>POST /config</code> takeover; block dynamic upstream SSRF to Cloud IMDS; rotate merchant webhook secrets with overlap window; verify zero-drop rolling upgrade under live order reads.</td></tr>
    <tr><td><strong>Variant 5 — Self-chosen (SWP391 / personal)</strong></td><td>Complete all four Milestone 8 deliverables (2-node HA + container/network lockdown, Vault pointers + CI secret/digest linter, positive + negative security smoke suite, and 1-page OOB incident &amp; rotation runbook) and document any domain adaptations in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Suggested directory structure for Project Milestone 8 (continuing from Milestone 7):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.ha-hardened.yml      # edge-lb + 2-node Kong 3.9 OSS DB-less (@sha256 pin, read_only, cap_drop, envsubst entrypoint, internal: true)
├── gateway/
│   └── kong.yml.tmpl                   # Static upstreams, explicit hosts, {vault://env/UPPERCASE} (referenceable) + &#36;{VAR} (key-auth), header stripping
├── .github/
│   └── CODEOWNERS                      # GitOps RBAC: gateway/ requires platform/security reviewer approval
├── docs/
│   └── runbook-ch8-incidents-security.md # 1-page OOB rollback, Ring 0 deploy, 4-step key rotation &amp; CVE rolling patch runbook
├── scripts/
│   ├── policy-check.mjs                # Upgraded: bans plaintext secrets, {vault://...} on key-auth, :latest/unpinned tags, backend ports:, admin 0.0.0.0:8001
│   └── security-smoke.mjs              # Positive (200) + Negative (401, 400/404 --path-as-is, 403 bypass/admin/SSRF, no banner)
└── NOTES.md                            # Add 2 summary sentences for Chapter 8</code></pre>

<div class="callout ok">
  <p><strong>🎯 Project Milestone 8 — Done when:</strong></p>
  <ul>
    <li>Git has commit/tag <code>milestone-8</code> containing <code>docker-compose.ha-hardened.yml</code> (<code>edge-lb</code> + 2 Kong nodes, pinned <code>@sha256</code> digests, locked Admin API, separate Status API, <code>envsubst</code> + <code>/run/secrets/*</code> entrypoint, <code>internal: true</code> backend network with zero host <code>ports:</code> on backends), updated <code>gateway/kong.yml.tmpl</code> using <code>{vault://env/UPPERCASE_VAR}</code> for referenceable fields and <code>&#36;{VAR}</code> for <code>keyauth_credentials[].key</code>, <code>.github/CODEOWNERS</code>, <code>docs/runbook-ch8-incidents-security.md</code>, upgraded <code>scripts/policy-check.mjs</code>, and <code>scripts/security-smoke.mjs</code>.</li>
    <li>Running <code>node scripts/policy-check.mjs</code> rejects a test PR containing a plaintext secret, a mistaken <code>{vault://...}</code> on <code>keyauth_credentials[].key</code>, <code>kong:latest</code>, or a backend <code>ports:</code> entry, and passes <code>100%</code> on your clean repo.</li>
    <li>Running <code>node scripts/security-smoke.mjs</code> passes BOTH positive (<code>200</code> on core routes) and negative security assertions (<code>401</code> missing key, <code>400</code> <code>..</code> traversal, <code>403</code>/unreachable direct backend &amp; Admin API, SSRF blocked, hidden version banner).</li>
    <li><code>NOTES.md</code> has two sentences in your own words for Chapter 8: <em>which availability and security problems HA, attack-surface lockdown, and Admin/Vault/patch hardening solve</em>, and <em>what breaks when a team exposes Admin API or backend ports, pushes configs fleet-wide without Ring 0, or rotates keys/images without overlap and draining</em>.</li>
  </ul>
</div>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Every gateway config and image digest lives in Git with mandatory peer review and CI policy gates:</strong> teams never edit live Kong nodes by hand via Admin API — <code>CODEOWNERS</code> protects <code>gateway/</code>, CI runs <code>deck file validate</code>, secret-pointer linting, digest-pin checks, and CVE scanning before any artifact reaches staging.</li>
  <li><strong>Always test on staging and Ring 0 first, never push fleet-wide at once:</strong> after static validation passes, deployment rolls to a single isolated canary/Ring 0 gateway node, runs automated positive AND negative security smoke tests, and auto-rolls back to the pinned commit SHA / LKG snapshot if <code>p95</code> latency or <code>5xx</code> rate spikes.</li>
  <li><strong>Control Plane and Admin API stay strictly off the public Internet, with Out-of-Band recovery drilled quarterly:</strong> production DB-less nodes either disable Admin API (<code>KONG_ADMIN_LISTEN=off</code>) or bind it strictly to loopback/private VPN with short-lived per-actor credentials and redacted audit logs — never routed through the same public Data Plane it controls.</li>
  <li><strong>Every credential has an owner, scope, expiry, and overlap-rotation playbook:</strong> secrets live in a dedicated secret manager / Docker Secrets separated by environment (<code>dev</code> vs. <code>prod</code>), gateways cache verified keys in RAM (<code>stale-while-error</code>) to survive Vault hiccups, and keys rotate via <code>v1 &rarr; v1+v2 &rarr; v2</code> only after telemetry confirms zero live hits on <code>v1</code>.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;We run two Kong containers on our production VPS and enabled UFW to allow only ports 80 and 443. Are we safe from gateway SPOFs and exposed Admin APIs?&quot;</strong>
    <br /><em>Sample answer:</em> No on both counts. First, two containers on one VPS still share the same host OS, RAM, disk, and power — a single host failure or a bad config pushed to both containers simultaneously still causes 100% downtime (true HA needs multiple failure domains plus Ring 0 smoke-gated rollouts). Second, if <code>docker-compose.yml</code> still publishes <code>ports: ["8001:8001"]</code> or backend <code>ports: ["3001:3001"]</code>, Docker&#39;s <code>iptables</code> DNAT rules bypass UFW&#39;s <code>INPUT</code> chain and expose Admin API or backends straight to the Internet. Fix it by setting <code>KONG_ADMIN_LISTEN=off</code> (or binding <code>127.0.0.1:8001:8001</code>), deleting host <code>ports:</code> on backends, and putting backends on an <code>internal: true</code> network.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;If we turn off Admin API with <code>KONG_ADMIN_LISTEN=off</code>, how will our load balancer check <code>/status/ready</code> and Prometheus scrape <code>/metrics</code>?&quot;
    <br /><em>Common mistake:</em> Assuming UFW automatically blocks Docker-published ports, or thinking 2 containers on 1 machine eliminates correlated config outages.</li>
  <li><strong>[Fresher &rarr; 1–2 years] &quot;We run Kong 3.9 OSS in DB-less mode, so Admin API is read-only anyway — why worry if port 8001 is reachable on our staging/prod network?&quot;</strong>
    <br /><em>Sample answer:</em> That is a dangerous myth. First, Kong OSS Admin API has <strong>no built-in authentication</strong>, so even read-only <code>GET /config</code>, <code>/services</code>, and <code>/key-auths</code> expose internal topology and consumer credentials. Second, DB-less mode is NOT purely read-only: it still exposes <code>POST /config</code> to atomically replace the entire in-memory configuration. An attacker can send one <code>POST /config</code> to strip <code>key-auth</code> and <code>rate-limiting</code>, mount a route to internal billing or Cloud IMDS, or attach <code>http-log</code> to exfiltrate live user tokens. Always lock Admin API to loopback/private Out-of-Band access or disable it completely.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;Why can&#39;t we simply flip <code>KONG_ENFORCE_RBAC=on</code> on <code>kong:3.9</code> OSS to add per-team roles to Admin API?&quot;
    <br /><em>Common mistake:</em> Believing DB-less blocks all writes on Admin API, or citing Enterprise-only features (<code>rbac = on</code>) as available on Apache-2.0 Kong OSS.</li>
  <li><strong>[1–2 years] &quot;A security audit found that a client sent <code>/api/public/../admin/records</code> and bypassed our gateway&#39;s authentication, and another route lets users preview partner webhook URLs. How do you fix both at the gateway and backend layers?&quot;</strong>
    <br /><em>Sample answer:</em> Apply defense in depth on both issues. For path traversal, reject unnormalized segments (<code>..</code>, <code>%2e</code>, <code>%2f</code>, <code>//</code>, backslashes) at the edge BEFORE route matching with <code>400</code>, test explicitly with <code>curl --path-as-is</code>, strip client-supplied identity headers like <code>X-User-Role</code> on ALL routes (including public ones), AND keep role/ownership checks inside the backend service so a gateway bug never becomes a full privilege escalation. For webhook/partner URLs (OWASP API7:2023 SSRF), never route dynamic user-controlled URLs through gateway upstreams: use statically allowlisted upstreams in Git, explicitly block loopback/RFC1918/link-local <code>169.254.169.254</code> (enforce IMDSv2 hop limit = 1), disable automatic <code>3xx</code> redirect following (<code>redirect: &#39;manual&#39;</code>), and restrict outbound egress firewall rules.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;Why did standard <code>curl http://gateway/api/public/../admin/records</code> look &#39;safe&#39; when the developer tested it locally before launch?&quot;
    <br /><em>Common mistake:</em> Only fixing the regex on the public route without stripping forged headers or blocking <code>302</code> redirects to IMDS.</li>
  <li><strong>[3+ years] &quot;A critical OpenSSL CVE just dropped for our Kong 3.9 cluster, and at the same time we need to rotate a leaked partner API key — all with zero downtime and zero chance of a Meta-style lockout. Walk me through your execution plan.&quot;</strong>
    <br /><em>Sample answer:</em> Run two decoupled, smoke-gated procedures. For the key rotation: (1) add <code>v2</code> alongside <code>v1</code> in the secret store (using <code>{vault://env/UPPERCASE_VAR}</code> for referenceable fields like <code>jwt_secrets[].secret</code>, or boot-time <code>/run/secrets/*</code> + <code>envsubst</code> slots into <code>/tmp/kong.yml</code> for non-referenceable <code>keyauth_credentials[].key</code>) so both validate (<code>200</code>) during overlap, ensuring gateways hold a <code>stale-while-error</code> RAM cache in case the Vault backend blips; (2) migrate the partner to <code>v2</code> and verify gateway metrics/logs show <code>0</code> live requests using <code>v1</code>; (3) revoke <code>v1</code> and confirm <code>401</code>. For the CVE patch: (1) build/pull the patched Kong image pinned to an immutable <code>@sha256:...</code> digest (never <code>:latest</code>) and pin the exact Git commit SHA (avoiding the 23/09/2026 <code>cuongthai.com</code> floating-<code>HEAD</code> trap); (2) drain Ring 0 (<code>gw-1</code>) via <code>/status/ready &rarr; 503</code> so live traffic shifts cleanly to <code>gw-2</code>; (3) swap <code>gw-1</code>, run BOTH positive (<code>200</code>) and negative security smoke checks (<code>401</code> unauth, <code>400</code> <code>--path-as-is</code>, <code>403</code> Admin API, hidden banner) — keeping the Out-of-Band rollback channel strictly independent of the Data Plane; (4) re-admit <code>gw-1</code>, watch error rate and <code>p95</code>, then drain and patch <code>gw-2</code>.
    <br /><em>Follow-up &quot;why&quot;:</em> &quot;How does your rolling upgrade step change if the cluster runs in PostgreSQL DB mode instead of DB-less mode when a Kong version includes schema migrations?&quot;
    <br /><em>Common mistake:</em> Overwriting the key in one step (causing an immediate <code>401</code> storm), upgrading all nodes simultaneously, or only running a <code>200 /health</code> smoke test without negative security checks.</li>
</ol>

<p><strong>Next step:</strong> lock in all three Chapter 8 pillars with the 8 scenario questions in <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-5-quiz">Chapter 8 Quiz (8.5)</a>, then move into <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Lesson 9.1 — API Gateway questions in System Design interviews</a> and assemble everything in the <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Chapter 9 Capstone (9.2)</a>. You will study incident response drills, Linux/Docker firewall internals, container hardening, and distributed failover deeper in <a href="/courses/incident-response">Incident Response</a>, <a href="/courses/network-security">Network Security</a>, <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a>, and <a href="/courses/distributed-systems">Distributed Systems</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the unmodified starter suite: <code>node chay/api-gateway-8-4-lab/01-starter-ch8-hardening.mjs</code>. Confirm exit code <code>1</code>, score <code>LAB 8 STARTER SCORE: 1/10</code>, and inspect all 9 failures across <code>C2</code>–<code>C10</code> (<code>drainOk=0/4</code>, <code>liveOk=0/4</code>, <code>oobRollback=503</code>, <code>directBypass=200</code>, <code>traversal=200</code>, <code>lootStatus=200</code>, <code>imdsHits=2</code>, <code>tokenLeaked=true</code>, <code>vaultDownV2=503</code>, <code>rollingOk=4/8</code>).</li>
<li>Copy <code>01-starter-ch8-hardening.mjs</code> to your own file and patch the three pillars step by step: (a) HA draining, passive failover, Ring 0 auto-rollback, and Out-of-Band LKG recovery (<code>C2</code>–<code>C4</code>), (b) direct bypass proof, path traversal block, forged role strip, Admin API lockdown, banner hide, and SSRF/redirect blocking (<code>C5</code>–<code>C7</code>), and (c) 4-role Proxy RBAC + clean JSON audit + separate Status API, Vault linter + overlap rotation + <code>stale-while-error</code>, and <code>@sha256</code> digest pinning + smoke-gated rolling upgrade (<code>C8</code>–<code>C10</code>).</li>
<li>Run <code>node chay/api-gateway-8-4-lab/02-reference-ch8-hardening.mjs</code> to confirm <code>10/10</code> (exit code <code>0</code>), then run <code>node chay/api-gateway-8-4-lab/03-live-curl-audit.mjs</code> to inspect live <code>curl</code> outputs across all three Chapter 8 pillars.</li>
<li>Complete Project Milestone 8 in your ongoing project repository (<code>docker-compose.ha-hardened.yml</code>, updated <code>gateway/kong.yml.tmpl</code>, <code>.github/CODEOWNERS</code>, <code>docs/runbook-ch8-incidents-security.md</code>, upgraded <code>scripts/policy-check.mjs</code>, <code>scripts/security-smoke.mjs</code>, and <code>NOTES.md</code>) and tag <code>milestone-8</code>.</li>
</ol>
<p><strong>Done when:</strong> your patched starter prints <code>LAB 8 ... SCORE: 10/10</code> with zero <code>[FAIL]</code> lines and exit code <code>0</code>; <code>03-live-curl-audit.mjs</code> confirms <code>servedBy=gw-2</code> during drain, <code>rolledBack=true ring1Touched=false</code>, <code>403 DIRECT_BYPASS_BLOCKED</code>, <code>400 PATH_TRAVERSAL_BLOCKED</code>, <code>forgedRoleSeen:null</code>, <code>403 ADMIN_API_LOCKED</code>, <code>imdsHits=0</code>, RBAC <code>viewer=403</code> vs. <code>ci-deployer=200</code> with clean JSON audit, <code>overlap(v1=200, v2=200)</code> + <code>vaultDownStaleCache=200</code>, and <code>liveOk=8/8</code> with <code>negSmoke=true</code>; and your project repo has tag <code>milestone-8</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Correlated failure (Lỗi tương quan)</span><span class="v">A single shared fault — such as pushing a bad config fleet-wide — that takes down every HA replica at the exact same moment.</span></div>
  <div class="kv"><span class="k">Graceful draining (Rút tải êm)</span><span class="v">Flipping <code>/status/ready</code> to <code>503</code> so the Edge LB stops sending new traffic while in-flight requests finish before shutdown or patching.</span></div>
  <div class="kv"><span class="k">Out-of-Band recovery (Khôi phục ngoài băng)</span><span class="v">An administrative rollback channel completely decoupled from the public Data Plane so a broken gateway cannot lock engineers out.</span></div>
  <div class="kv"><span class="k">Direct backend bypass (Bỏ qua gateway gọi thẳng service)</span><span class="v">Reaching an upstream service directly via an exposed port, skipping gateway authentication, rate limiting, and access logging.</span></div>
  <div class="kv"><span class="k">Path normalization confusion (Lệch chuẩn hoá đường dẫn)</span><span class="v">Mismatch between how a gateway matches raw paths (<code>/api/public/../admin</code>) and how the backend resolves them, allowing auth bypass.</span></div>
  <div class="kv"><span class="k">Gateway SSRF (SSRF xuyên qua gateway)</span><span class="v">Tricking a gateway&#39;s dynamic upstream or redirect-following proxy into fetching internal services or Cloud IMDS (<code>169.254.169.254</code>) (OWASP API7:2023).</span></div>
  <div class="kv"><span class="k">Proxy-Level RBAC &amp; GitOps RBAC</span><span class="v">Two production ways to enforce least-privilege Admin access on <code>kong:3.9</code> OSS, since native Admin RBAC belongs to paid Kong Enterprise.</span></div>
  <div class="kv"><span class="k">Overlapping key rotation &amp; stale-while-error</span><span class="v">Serving both <code>v1</code> and <code>v2</code> secrets during migration while keeping a RAM cache so a brief Vault outage never causes a <code>503</code> auth blackout.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Running multiple gateway nodes eliminates single-process failures only when paired with <code>/status/ready</code> graceful draining, safe passive failover (never blind-retrying non-idempotent <code>POST</code>), Ring 0 smoke-gated rollouts, LKG RAM decoupling, and Out-of-Band rollback.</li>
  <li>Backends must never rely on the gateway alone: remove host <code>ports:</code> mappings in Docker (which bypass UFW), isolate services on an <code>internal: true</code> network with internal gateway proof, block <code>..</code> traversal before routing, and strip client-forged identity headers on every route.</li>
  <li>Never leave Kong&#39;s Admin API exposed — even in DB-less mode, <code>GET /config</code> leaks secrets and topology while <code>POST /config</code> overwrites the entire RAM configuration; lock it down (or set <code>KONG_ADMIN_LISTEN=off</code>) and keep readiness/metrics on a separate read-only Status API.</li>
  <li>Stop Gateway SSRF (OWASP API7:2023) at the root with statically allowlisted upstreams in Git, explicit host matching, manual redirect handling blocking private/loopback/<code>169.254.169.254</code> targets, and egress firewalls.</li>
  <li>Harden Kong 3.9 OSS operations by combining GitOps/Proxy-Level RBAC with redacted audit logs, enforcing <code>{vault://env/UPPERCASE_VAR}</code> on referenceable fields + <code>&#36;{VAR}</code> <code>envsubst</code> rendering onto <code>tmpfs</code> for <code>keyauth_credentials[].key</code> + overlapping key rotation + <code>stale-while-error</code> caching, and pinning immutable <code>@sha256:</code> digests verified by BOTH positive and negative security smoke tests during rolling upgrades.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway Configuration Reference</span><span class="lc-sub">Official reference for KONG_ADMIN_LISTEN, KONG_STATUS_LISTEN, KONG_HEADERS, Vault references, and verifying OSS vs. Enterprise flags.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway DB-less &amp; Declarative Configuration</span><span class="lc-sub">Understand how DB-less stores config in RAM, why POST /config still writes, and how declarative GitOps keeps nodes stateless.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">decK — Declarative Configuration CLI for Kong</span><span class="lc-sub">Validate, diff, and sync Kong configuration safely in CI pipelines as part of GitOps RBAC.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Read API5:2023 (Broken Function Level Authorization), API7:2023 (SSRF), and API8:2023 (Security Misconfiguration).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — October 4, 2021 Outage Details</span><span class="lc-sub">Official postmortem illustrating how an unblocked edge config change and circular dependencies lock out internal recovery tools.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.4 · Lab 8 &amp; Mốc dự án 8</span>
<h2>Xoá điểm chết duy nhất, chặn tấn công vào gateway và gia cố Kong chuẩn production — tự tay vá 9 lỗi thật Chương 8</h2>
<p class="lead">Đọc lý thuyết về sự cố và danh sách OWASP thì dễ; giữ cho cổng vào sống sót khi rút tải node, khi có người đẩy nhầm cấu hình, và khi kẻ xấu dò từng cửa sau mới là thứ phân biệt kỹ sư production với người chỉ đọc slide. Trong bài lab tổng hợp Chương 8 này, bạn sẽ tự tay vá sạch cả 9 lỗi sẵn sàng và bảo mật thật trên cụm Node.js chạy thật <strong>CampusClinic</strong> (<code>1/10 &rarr; 10/10</code>): xoá điểm chết duy nhất (Single Point of Failure — SPOF) bằng cụm HA 2 node, rút tải êm <code>/status/ready</code>, triển khai Vòng 0 có smoke test và khôi phục ngoài băng từ ảnh chụp LKG; chặn bỏ qua gateway gọi thẳng service, leo đường dẫn <code>..</code>, chiếm quyền Admin API chế độ DB-less và SSRF tới Cloud IMDS; rồi gia cố production bằng Proxy-Level RBAC trên OSS, nhật ký kiểm toán sạch token, quản trị bí mật chuẩn Kong 3.9 (<code>{vault://env/UPPERCASE_VAR}</code> cho trường <code>referenceable = true</code> + mẫu <code>envsubst</code> cho <code>key-auth</code>) kèm xoay khoá gối đầu và bộ đệm <code>stale-while-error</code>, và nâng cấp cuốn chiếu ghim digest không rơi gói. Bạn sẽ kiểm định từng chốt bằng lệnh <code>curl</code> thật, ánh xạ sang cấu hình Kong <code>kong:3.9</code> DB-less gia cố, và hoàn thành <strong>Mốc dự án 8</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">System Design 2.3 (Máy chủ không trạng thái sau LB)</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 (Checklist triển khai &amp; smoke test)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1 (Cú lùi chạy được)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3 (Mở cổng &amp; Docker vòng qua UFW)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4 (Bí mật lộ trong lịch sử Git)</a>, <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 (Công bố cổng &amp; bẫy tường lửa)</a>, <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2 (Tag dịch chuyển, digest thì không)</a>, <a href="/courses/docker/learn?lessonSlug=dk-7-4-tmpfs-bi-mat">Docker 7.4 (Gốc chỉ đọc, tmpfs &amp; bí mật)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1 (SSRF)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Web Security 8.3 (Dependabot &amp; SBOM)</a>, <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Web Security 11.2 (Vá cho đúng)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-4-imds">AWS 4.4 (IMDSv2)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">Authentication 9.2 (RBAC)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-1-bi-mat">Authentication 11.1 (Đưa bí mật tới tiến trình)</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-2-xoay-khoa">Authentication 11.2 (Xoay khoá không đá người dùng)</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux &amp; Bash 9.3 (Đường hầm SSH)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Debugging 6.1 (Khoanh vùng lỗi theo tầng)</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-3-cdn-proxy">Log từ A–Z 13.3 (Log CDN &amp; proxy)</a>: bạn đã có sẵn nền tảng về load balancer không trạng thái, mở cổng Docker, SSRF, IMDS, RBAC, bí mật, SSH tunnel và digest ảnh. Bài lab này KHÔNG giảng lại các nền tảng đó — mà nối trực tiếp chúng vào bài toán chịu lỗi, phòng thủ tấn công và gia cố Kong 3.9 ở tầng API Gateway.</p></div>

<p>Bài lab này tổng hợp trọn vẹn cả ba bài dạy của Chương 8 — <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">8.1 (Gateway là điểm chết duy nhất)</a>, <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">8.2 (Tấn công vào và xuyên qua gateway)</a> và <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">8.3 (Gia cố Kong trên production)</a> — thành một bàn thực hành diễn tập sự cố và bảo mật trước khi bạn ghép toàn khoá ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Dự án cuối Chương 9 (9.2)</a>.</p>

<h3>Bối cảnh &amp; nhiệm vụ thực tế (ticket OJT GW-804)</h3>
<p>Hãy hình dung một phòng khám đa khoa trong toà nhà văn phòng của trường đại học. Quầy lễ tân ở sảnh chính chính là API Gateway: nếu chỉ có duy nhất một lễ tân trực mà không có người thay ca, lễ tân nghỉ một phút là cả phòng khám tắc nghẽn (điểm chết duy nhất — SPOF). Nếu ai đó sửa nhầm số phòng trên bảng chỉ tầng rồi in đồng loạt ra mọi quầy mà không kiểm thử quầy đầu tiên trước, dù có mười lễ tân thì cả mười người đều chỉ bệnh nhân đi sai tầng (lỗi cấu hình tương quan). Nguy hiểm hơn, nếu cửa sau vào phòng lưu hồ sơ bệnh án quên khoá, kẻ lạ đeo thẻ bác sĩ giả cứ thế đi thẳng vào bỏ qua quầy lễ tân (bỏ qua gateway); nếu bàn in thẻ quản trị đặt luôn ngoài vỉa hè không khoá, kẻ xấu ra tắt luôn quy định kiểm thẻ (Admin API lộ ra Internet); và nếu lễ tân cứ răm rắp chạy vào bất kỳ phòng nội bộ nào khách viết lên giấy nhắn, kẻ xấu sẽ sai lễ tân chạy thẳng vào kho két của toà nhà (SSRF).</p>

<p>Bạn là thực tập sinh backend OJT trong đội <strong>CampusClinic</strong> (nền tảng phân luồng khám và hồ sơ sức khoẻ khuôn viên trường gồm service Node.js <code>triage-node</code> và service Spring Boot <code>records-spring</code>). Sau đợt rà soát an ninh trước ngày lên production phát hiện 9 lỗi nghiêm trọng phủ từ sẵn sàng, phòng thủ tấn công tới gia cố quản trị, Tech Lead giao bạn <strong>ticket GW-804</strong>: mở bộ mã khởi đầu bị lỗi trong <code>chay/api-gateway-8-4-lab/01-starter-ch8-hardening.mjs</code> — hiện chỉ đạt <code>1/10</code> — và tự tay vá sạch toàn bộ tiêu chí (<code>C2</code>–<code>C10</code>) lên <code>10/10</code> trước giờ phát hành.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Edge LB (:21420)</span><span class="lz-v">Bộ cân bằng tải đầu vào đứng trước <code>gw-1</code> (<code>:21421</code>) và <code>gw-2</code> (<code>:21422</code>): hỏi <code>/status/ready</code> để rút tải êm và tự chuyển hướng bị động (passive failover) an toàn cho lệnh <code>GET</code> luỹ đẳng khi node chết đột ngột (8.1).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Mặt phẳng dữ liệu HA (:21421, :21422)</span><span class="lz-v">Hai node gateway chạy từ ảnh chụp LKG trong RAM &amp; bộ đệm Vault <code>stale-while-error</code>: chặn <code>..</code> trước khi khớp route, gột header giả <code>x-user-role</code>, ẩn banner phiên bản, chặn SSRF/chuyển hướng <code>302</code> và mở Status API chỉ đọc tách biệt (8.1–8.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Mặt phẳng điều khiển ngoài băng &amp; Vault (:21423, :21424)</span><span class="lz-v">Admin API (<code>:21423</code>) khoá chặt trước nguồn công cộng kèm Proxy-Level RBAC 4 vai trò, audit log JSON che bí mật và quay lui LKG trực tiếp (không vòng lặp phụ thuộc); Mock Vault (<code>:21424</code>) cấp khoá xoay gối đầu <code>v1 &rarr; v1+v2 &rarr; v2</code> (8.1–8.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Backend nội bộ &amp; Mục tiêu tấn công (:21425–:21428)</span><span class="lz-v"><code>triage-node</code> (<code>:21425</code>) và <code>records-spring</code> (<code>:21426</code>) ép kiểm chứng thực nội bộ từ gateway chống đi vòng; Mock Cloud IMDS (<code>:21427</code>, mô phỏng <code>169.254.169.254</code>) và máy chủ chuyển hướng <code>302</code> ngoài (<code>:21428</code>) phải giữ đúng <code>0</code> lượt chạm (8.2).</span></div>
</div>

<h3>📋 Yêu cầu bài lab (10 tiêu chí phủ trọn 3 bài Chương 8)</h3>
<ol>
  <li><strong><code>C1</code> — Mốc nền cổng hoạt động (đạt sẵn):</strong> <code>GET /api/v1/slots</code> qua Edge LB (<code>:21420</code>) kèm khoá <code>clinic-key-v1</code> trả <code>200</code> từ <code>triage-node</code>.</li>
  <li><strong><code>C2</code> (Bài 8.1 — Cụm HA nhiều node, rút tải êm &amp; failover bị động):</strong> bỏ việc dán cứng Edge LB vào <code>gw-1</code>; làm <code>/status/ready</code> trả <code>503</code> khi node đang rút tải (draining) để khởi động lại có kế hoạch đẩy trọn <code>4/4</code> lượt khách sang <code>gw-2</code>; đồng thời bật chuyển hướng bị động an toàn cho lệnh <code>GET</code> khi <code>gw-1</code> sập đột ngột (<code>4/4</code> qua <code>gw-2</code>, tuyệt đối không retry mù lệnh <code>POST</code> không luỹ đẳng).</li>
  <li><strong><code>C3</code> (Bài 8.1 — Triển khai theo Vòng 0 chống lỗi cấu hình tương quan):</strong> nâng cấp <code>deployConfigFleet()</code> sao cho một cấu hình đúng cú pháp nhưng gõ nhầm cổng upstream (<code>21449</code>) KHÔNG BAO GIỜ bị đẩy thẳng lên cả 2 node — rút tải Vòng 0 (<code>gw-1</code>), nạp thử chỉ lên <code>gw-1</code>, chạy smoke test sống vào <code>gw-1</code>, và khi thất bại thì tự quay lui <code>gw-1</code> về LKG để Vòng 1 (<code>gw-2</code>) chưa hề bị đụng (<code>ring1Touched=false</code>) và lưu lượng khách giữ nguyên <code>4/4</code>.</li>
  <li><strong><code>C4</code> (Bài 8.1 — Tách Mặt phẳng dữ liệu khỏi Mặt phẳng điều khiển bằng LKG &amp; quay lui ngoài băng):</strong> cho Mặt phẳng dữ liệu phục vụ bình thường (<code>200</code>) từ ảnh chụp Last-Known-Good (LKG — cấu hình tốt gần nhất) trong RAM ngay cả khi Mặt phẳng điều khiển sập (<code>cpOnline=false</code>); và sửa nhánh <code>rollbackToV1</code> của Admin API để khôi phục LKG trực tiếp qua kênh ngoài băng (Out-of-Band, trả <code>200</code>) mà không phụ thuộc vào Mặt phẳng dữ liệu đang hỏng (tránh vòng lặp phụ thuộc kiểu vụ Meta 04/10/2021).</li>
  <li><strong><code>C5</code> (Bài 8.2 — Chặn bỏ qua gateway, chặn leo đường dẫn <code>..</code> &amp; gột header giả):</strong> bắt buộc chứng thực nội bộ từ gateway trên cả <code>triage-node</code> lẫn <code>records-spring</code> để mọi cú gọi thẳng vào <code>records-spring :21426</code> nhận <code>403 DIRECT_BYPASS_BLOCKED</code>; chặn các chuỗi <code>..</code>, <code>%2e</code>, <code>//</code> và dấu gạch chéo ngược TRƯỚC bước khớp route bằng <code>400 PATH_TRAVERSAL_BLOCKED</code> để <code>/api/public/../admin/records</code> ghi nhận <code>0</code> hit ở backend; và xoá sạch <code>x-user-role</code> giả từ client trên MỌI route.</li>
  <li><strong><code>C6</code> (Bài 8.2 — Khoá Admin API, chặn chiếm quyền <code>POST /config</code> ở DB-less &amp; ẩn banner):</strong> chặn mọi lượt gọi có nguồn công cộng (header <code>X-Forwarded-For</code> ngoài mạng riêng) vào Admin API <code>:21423</code> bằng <code>403 ADMIN_API_LOCKED</code> và chặn lượt thiếu token bằng <code>401</code> để kẻ xấu không thể đọc lộ khoá qua <code>GET /config</code> hay tắt xác thực / gắn <code>/x-loot</code> qua <code>POST /config</code> của chế độ DB-less (xác nhận <code>/x-loot</code> trả <code>404</code>); đồng thời gỡ bỏ CẢ header phiên bản <code>Server: kong/3.9.4</code> LẪN <code>x-gateway-version</code> khỏi phản hồi công khai (tương đương <code>KONG_HEADERS=off</code>).</li>
  <li><strong><code>C7</code> (Bài 8.2 — Chống SSRF xuyên qua gateway: chặn đích động &amp; chặn đuổi theo <code>302</code>, OWASP API7:2023):</strong> chặn yêu cầu SSRF qua tham số động <code>?target=</code> trỏ vào loopback, link-local (<code>169.254.169.254</code>) hoặc mạng riêng RFC1918 bằng <code>403 SSRF_TARGET_BLOCKED</code>; tắt việc tự đuổi theo chuyển hướng <code>302</code> trên <code>/api/v1/partner-fetch</code> và trả <code>502 UNSAFE_UPSTREAM_REDIRECT_BLOCKED</code> để Mock Cloud IMDS ghi đúng <code>imdsHits=0</code>.</li>
  <li><strong><code>C8</code> (Bài 8.3 — Proxy-Level RBAC trên OSS, audit log che token &amp; Status API chỉ đọc độc lập):</strong> thi hành đủ 4 vai trò trên cổng canh Admin (<code>viewer</code> đọc <code>200</code> / ghi <code>403</code>; <code>team-triage</code> chỉ được ghi <code>triage-node</code>, bị <code>403</code> khi đụng <code>records-spring</code>; <code>ci-deployer</code> và <code>platform-admin</code> ghi <code>200</code>); xuất audit log JSON có cấu trúc KHÔNG chứa bất kỳ token thô nào (<code>tokenLeaked=false</code>); và giữ <code>/status/ready</code> trả <code>200</code> độc lập ngay cả khi <code>adminListenOff=true</code> (ghi chú: lab Node rút gọn bằng cách phục vụ <code>/status/ready</code> chung cổng node <code>21421</code>/<code>21422</code>, còn trên Kong thật Status API chỉ đọc được tách sang cổng riêng qua <code>KONG_STATUS_LISTEN</code>, vd <code>8100</code>).</li>
  <li><strong><code>C9</code> (Bài 8.3 — Linter bí mật chuẩn Kong 3.9 OSS, xoay khoá gối đầu 4 bước &amp; bộ đệm <code>stale-while-error</code>):</strong> bám đúng quy tắc schema <code>kong:3.9</code> OSS ở Bài 8.3, làm <code>lintKongSecrets()</code> bắt buộc dùng <code>{vault://env/UPPERCASE_VAR}</code> cho các trường <code>referenceable = true</code> (như <code>rate-limiting.config.redis_password</code> và <code>jwt_secrets[].secret</code>), còn với <code>keyauth_credentials[].key</code> (KHÔNG có <code>referenceable = true</code>) thì bắt buộc dùng mẫu <code>envsubst</code> lúc khởi động dạng <code>&#36;{CLINIC_KEY_V1}</code> — đánh rớt CẢ khoá trần LẪN cách viết nhầm <code>{vault://...}</code> trên <code>keyauth_credentials[].key</code> (vì <code>kong:3.9</code> OSS sẽ coi nguyên chuỗi <code>{vault://...}</code> là API key thô!); sửa <code>rotateClinicKeyToV2Step(&#39;overlap&#39;)</code> để phục vụ SONG SONG cả <code>clinic-key-v1</code> lẫn <code>clinic-key-v2</code> (<code>200, 200</code>) trước khi thu hồi <code>v1</code> (<code>401</code>); và lưu đệm khoá trong RAM sao cho khi Vault sập (<code>503</code>), lượt gọi dùng <code>clinic-key-v2</code> hợp lệ vẫn chạy mượt (<code>200</code>).</li>
  <li><strong><code>C10</code> (Bài 8.3 — Ghim digest <code>@sha256:</code> bất biến + cổng smoke dương/âm tính + nâng cấp cuốn chiếu):</strong> làm <code>auditImagePin()</code> chặn <code>kong:latest</code> và tag trôi như <code>kong:3.9</code>, chỉ cho qua ảnh ghim digest <code>kong:3.9.5@sha256:...</code>; và nâng cấp <code>rollingUpgradeFleet()</code> rút tải <code>gw-1</code>, vá lên <code>3.9.5</code>, chạy CẢ smoke test dương tính (<code>200</code>) LẪN smoke test bảo mật âm tính (<code>401</code> thiếu khoá, <code>400</code> <code>..</code>, <code>403</code> Admin API công cộng, ẩn banner), nạp lại <code>gw-1</code> rồi lặp cho <code>gw-2</code> — đạt <code>8/8</code> lượt sống không rơi gói nào.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ cột 1 · 8.1</span><span class="lz-t">Sống sót qua sự cố</span><span class="lz-d">HA 2 node có rút tải <code>/status/ready</code>, triển khai Vòng 0 kèm smoke test, ảnh chụp LKG trong RAM và quay lui ngoài băng (<code>C2</code>–<code>C4</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 2 · 8.2</span><span class="lz-t">Khoá 3 hướng tấn công</span><span class="lz-d">Chặn đi vòng backend &amp; leo đường dẫn <code>..</code>, khoá Admin API DB-less <code>POST /config</code> và chặn SSRF tới IMDS kể cả qua <code>302</code> (<code>C5</code>–<code>C7</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 3 · 8.3</span><span class="lz-t">Gia cố vận hành</span><span class="lz-d">Thi hành Proxy RBAC 4 vai trò + audit sạch, xoay bí mật Vault có <code>stale-while-error</code> và vá cuốn chiếu ghim digest (<code>C8</code>–<code>C10</code>).</span></div>
</div>

<h3>▶️ Mã khởi đầu chạy thật — đề tài mẫu “CampusClinic — Cổng Đặt lịch &amp; Hồ sơ Khám sức khoẻ Khuôn viên”</h3>
<p class="note-ct"><strong>Lưu ý về đề tài mẫu, môi trường chạy và số đo:</strong> bài lab cố ý dùng đề tài <em>CampusClinic</em> — KHÔNG dùng Cổng vào LabFlow hay 4 biến thể dự án gợi ý — để bạn rèn đủ kỹ năng Chương 8 mà không chép lời giải cho dự án của chính mình. Không cần cài thêm gói npm nào: mọi thứ chạy thuần bằng mô-đun có sẵn của Node.js (<code>node:http</code>, <code>node:child_process</code>, <code>node:util</code>) trên Node 22+ (macOS, Linux hoặc Windows), chỉ lắng nghe cục bộ <code>127.0.0.1</code> trong dải cổng <code>21420–21428</code> và tự đóng sạch trong <code>finally</code>. Toàn bộ khối kết quả dưới đây đo thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy) — mốc thời gian trên máy bạn sẽ khác.</p>

<pre><code class="language-javascript">// chay/api-gateway-8-4-lab/01-starter-ch8-hardening.mjs (trích phần lõi — bản chạy đủ nằm trong chay/api-gateway-8-4-lab/)
// LAB 8 STARTER (mốc nền 1/10): cố ý giữ 9 lỗi Chương 8 (C2..C10)
export function createStarterSuite() {
  // LỖI C5 (#1): records-spring tin mọi cuộc gọi thẳng mà không kiểm chứng thực nội bộ từ gateway
  const recordsSpring = http.createServer((req, res) =&gt; { /* nhận luôn truy cập bỏ qua gateway! */ });

  function makeGatewayNode(nodeState) {
    return http.createServer(async (req, res) =&gt; {
      // LỖI C2 &amp; C8: /status/ready bỏ qua trạng thái draining và chết lây khi adminListenOff=true
      // LỖI C4: trả 503 ngay khi cpOnline=false (không có ảnh chụp LKG trong RAM)
      // LỖI C6: lộ banner Server: kong/3.9.4 và gắn /x-loot từ lệnh POST /config không xác thực
      // LỖI C7: proxy thẳng ?target= tuỳ ý và tự đuổi theo 302 vào Mock IMDS!
      // LỖI C5 (#2, #3): kiểm rawPath.startsWith('/api/public/') TRƯỚC khi chuẩn hoá '..' và chuyển tiếp x-user-role!
      // LỖI C9: hỏi Vault trực tiếp mọi lượt gọi, không có bộ đệm RAM stale-while-error!
    });
  }

  // LỖI C2: Edge LB trỏ cứng mọi lượt vào duy nhất PORTS.gw1 (điểm chết duy nhất SPOF!)
  // LỖI C4, C6, C8: Admin API không xác thực, không chặn nguồn công cộng, không RBAC, in token thô ra log và bế tắc khi quay lui!
  // LỖI C3: deployConfigFleet() bắn thẳng cổng upstream hỏng lên cả gw-1 LẪN gw-2 không qua smoke test Vòng 0!
  // LỖI C9: lintKongSecrets() bỏ lọt khoá trần; rotateClinicKeyToV2Step('overlap') xoá v1 quá sớm!
  // LỖI C10: auditImagePin() cho qua :latest; rollingUpgradeFleet() tắt cả 2 node cùng lúc &amp; bỏ qua smoke test âm tính!
}</code></pre>

<p><strong>Output mốc nền chạy thật từ mã khởi đầu</strong> (<code>node chay/api-gateway-8-4-lab/01-starter-ch8-hardening.mjs</code>, mã thoát <code>1</code>):</p>
<div class="out">[PASS] C1 — slotsStatus=200 service=triage-node
[FAIL] C2 — gw1ReadyWhileDraining=200 drainOk=0/4 crashFailoverOk=0/4
[FAIL] C3 — rolledBack=false ring1Touched=true liveOk=0/4
[FAIL] C4 — dpWhileCpDown=503 oobRollback=503 afterOob=502
[FAIL] C5 — directBypass=200(gwAuditDelta=0) traversal=200(upstreamHits=1) forgedRoleSeen=superadmin
[FAIL] C6 — unauthDump=200 unauthTakeover=200 lootStatus=200 serverBanner="kong/3.9.4" versionHdr="3.9.4"
[FAIL] C7 — ssrfDynamic=200 ssrfRedirect=200 imdsHits=2
[FAIL] C8 — viewer(R=200,W=200) teamCrossSvc=200 ciWrite=200 tokenLeaked=true statusWhenAdminOff=503
[FAIL] C9 — lint(plain=true,vaultOnKeyAuth=true,good=true) overlap(v1=401,v2=200) retiredV1=401 vaultDownV2=503
[FAIL] C10 — pin(latest=true,tag=true,digest=true) rollingOk=4/8 negSmoke=false bothUpgraded=true

LAB 8 STARTER SCORE: 1/10</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn thảm hoạ production lộ nguyên hình ngay trong lần chạy mốc nền <code>1/10</code>.</strong> Hãy đọc chín dòng <code>[FAIL]</code> trên như một biên bản điều tra sự cố (postmortem): (1) <strong>Lỗi cấu hình lan toàn hệ + bế tắc quay lui (<code>C3: liveOk=0/4</code>, <code>C4: oobRollback=503</code>)</strong> — cấu hình đúng cú pháp nhưng sai cổng upstream qua lọt bước kiểm tĩnh và đánh sập CẢ hai node cùng lúc, rồi lệnh quay lui đi vòng qua chính Mặt phẳng dữ liệu đang hỏng nên bế tắc giống hệt bài học ngày 04/10/2021 của Meta; (2) <strong>Bỏ qua gateway tàng hình + lệch đường dẫn (<code>C5: directBypass=200(gwAuditDelta=0) traversal=200</code>)</strong> — kẻ tấn công đánh thẳng vào <code>records-spring</code> trong khi access log của gateway đứng im ở <code>0</code>, hoặc luồn qua <code>/api/public/../admin/records</code> để vượt mặt kiểm khoá; (3) <strong>Chiếm Admin API DB-less + hút IMDS (<code>C6: lootStatus=200</code>, <code>C7: imdsHits=2</code>)</strong> — ngay cả khi chạy DB-less, Admin API hở vẫn nhận <code>POST /config</code> ghi đè RAM để mở đường vào sổ thanh toán nội bộ, còn route động và <code>302</code> redirect hút sạch thẻ IAM từ Mock Cloud IMDS (OWASP API7 &amp; API8:2023); và (4) <strong>Xoay khoá cắt ngang &amp; vá mù (<code>C9: overlap(v1=401) vaultDownV2=503</code>, <code>C10: rollingOk=4/8 negSmoke=false</code>)</strong> — ghi đè khoá trong một bước đá văng khách đang chạy, Vault trục trặc kéo chết cả xác thực <code>503</code>, và nâng cấp không rút tải kèm thiếu smoke test âm tính làm rơi một nửa lưu lượng thật (nhắc lại sự cố ngày 18/08/2026 của <code>cuongthai.com</code> khi ảnh dựng xanh vẫn làm API chết <code>502</code> khoảng bảy phút).</p></div>

<h3>💡 Gợi ý theo 3 bậc (tự làm trước rồi mới đọc)</h3>
<p>Chép <code>chay/api-gateway-8-4-lab/01-starter-ch8-hardening.mjs</code> sang tệp làm việc của bạn rồi tự tay vá từ <code>C2</code> tới <code>C10</code> trước. Bí mới đọc Bậc 1, rồi Bậc 2, rồi Bậc 3.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Ba bất biến kiến trúc của Chương 8</div><div class="lz-nsub">(1) <strong>Tách rời mọi miền lỗi:</strong> Edge LB chỉ chuyển tới node trả <code>200</code> ở <code>/status/ready</code>, Mặt phẳng dữ liệu phục vụ từ ảnh chụp LKG trong RAM độc lập với Control Plane lẫn Vault, và mọi đợt đẩy cấu hình/ảnh đều thử trên Vòng 0 trước khi chạm Vòng 1. (2) <strong>Phòng thủ nhiều lớp ở từng chặng:</strong> backend không tin mỗi mạng (ép kiểm chứng thực nội bộ từ gateway), gateway chặn leo đường dẫn TRƯỚC bước khớp route và xoá <code>x-user-role</code> toàn cục, Admin API chặn nguồn công cộng cùng lệnh ghi vô danh, và upstream chỉ dùng danh sách trắng tĩnh kèm xử lý redirect thủ công. (3) <strong>Đặc quyền tối thiểu &amp; vận hành không gián đoạn:</strong> áp Proxy-Level RBAC theo phạm vi cùng audit JSON sạch, tách Status API khỏi Admin API, cấm bí mật trần và tag <code>:latest</code> trong CI, và xoay khoá có giai đoạn gối đầu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Hàng rào cụ thể cho C2–C7</div><div class="lz-nsub">Với <code>C2</code>, trong <code>edgeLb</code> duyệt vòng tròn <code>[gw1, gw2]</code>, gọi dò <code>/status/ready</code> trước (làm <code>/status/ready</code> trả <code>503</code> khi <code>nodeState.draining</code> là true), và chỉ thử node kế tiếp khi lỗi socket (<code>up.status === 0</code>) đối với phương thức an toàn (<code>req.method === &#39;GET&#39; || req.method === &#39;HEAD&#39;</code>). <em>(Cách rút gọn trong lab Node: việc hỏi <code>/status/ready</code> trực tiếp trên mỗi lượt gọi và đặt chung cổng node <code>21421</code>/<code>21422</code> giúp script ngắn gọn; trên hệ thật, Edge LB dò <code>/status/ready</code> định kỳ ở nền thay vì nằm trong luồng xử lý từng request của khách, và Kong tách Status API sang cổng riêng qua <code>KONG_STATUS_LISTEN</code>, vd <code>8100</code>, tách khỏi cổng proxy <code>8000</code>.)</em> Với <code>C3</code>, bật <code>state.gw1.draining = true</code>, nạp cấu hình mới lên riêng <code>gw-1</code>, bắn smoke test trực tiếp vào <code>PORTS.gw1</code>, và nếu <code>smoke.status !== 200</code> thì khôi phục <code>prevGw1</code> mà không chạm <code>gw-2</code>. Với <code>C4</code>, xoá nhánh lỗi <code>if (!state.cpOnline)</code> khỏi Mặt phẳng dữ liệu, và cho <code>rollbackToV1</code> khôi phục thẳng <code>state.lkgSnapshot</code> mà không gọi qua <code>edgeLb</code>. Với <code>C5</code>, kiểm <code>req.headers[&#39;x-internal-gw-proof&#39;] === INTERNAL_GW_PROOF</code> ở cả hai backend (trả <code>403</code> nếu thiếu), chặn <code>..</code>/<code>%2e</code>/<code>%2f</code>/<code>//</code>/<code>&#92;</code> trước khi khớp route (<code>400</code>), và không bao giờ chuyển tiếp <code>x-user-role</code> của client. Với <code>C6</code> &amp; <code>C7</code>, chặn <code>x-forwarded-for</code> công cộng trên Admin API (<code>403</code>), bỏ CẢ header <code>server</code> LẪN <code>x-gateway-version</code> ở phản hồi gateway công khai, chặn host loopback/mạng riêng/<code>169.254.*</code> trên <code>?target=</code> (<code>403</code>), và trả <code>502</code> bất cứ khi nào <code>/api/v1/partner-fetch</code> nhận mã <code>3xx</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Chi tiết cài đặt cho C8–C10</div><div class="lz-nsub">Ở <code>C8</code>, ánh xạ từng admin token trong <code>RBAC_ROLES</code> thành <code>{ role, canWrite, scopes }</code> (ví dụ <code>viewer</code> có <code>canWrite: false</code>, <code>team-triage</code> có <code>scopes: [&#39;triage-node&#39;]</code>, <code>ci-deployer</code> có <code>scopes: [&#39;*&#39;]</code>), ghi log JSON theo <code>actor: principal.role</code> (tuyệt đối không in <code>req.headers[&#39;x-admin-token&#39;]</code>), và bỏ nhánh <code>if (state.adminListenOff)</code> khỏi <code>/status/ready</code> (nhắc lại: trên Kong thật, <code>/status/ready</code> chạy trên cổng <code>KONG_STATUS_LISTEN</code> riêng như <code>8100</code> chứ không dùng chung cổng proxy). Ở <code>C9</code>, theo dõi mục YAML trong <code>lintKongSecrets()</code>: với các trường <code>referenceable = true</code> (<code>redis_password</code>, <code>jwt_secrets[].secret</code>, <code>password</code>) ép khớp <code>/^&#92;{vault:&#92;/&#92;/env&#92;/[A-Z0-9_]+&#92;}$/</code>; bên trong <code>keyauth_credentials:</code> chặn CẢ khoá trần LẪN <code>{vault://...}</code> trên <code>key:</code>, bắt buộc dùng mẫu <code>envsubst</code> dạng <code>/^&#92;&#36;&#92;{[A-Z0-9_]+&#92;}$/</code> (không gắn cờ lên mã định danh công khai <code>jwt_secrets[].key</code>); đặt <code>state.vaultKeys = [&#39;clinic-key-v1&#39;, &#39;clinic-key-v2&#39;]</code> trong bước <code>&#39;overlap&#39;</code>; và cập nhật <code>state.vaultRamCache</code> mỗi khi Vault trả <code>200</code>, dùng lại <code>state.vaultRamCache</code> khi Vault trả <code>503</code>. Ở <code>C10</code>, kiểm chuỗi ảnh bằng <code>/@sha256:[a-f0-9]{64}$/i</code> (cấm <code>:latest</code>); trong <code>rollingUpgradeFleet()</code>, rút tải <code>gw-1</code>, chạy 4 lượt khách thật (do <code>gw-2</code> gánh), nâng <code>gw-1.version</code>, chạy <code>runNodeSmokeGate(PORTS.gw1)</code> kiểm <code>200</code> + <code>401</code>/<code>400</code>/<code>403</code>/không lộ banner phiên bản, mở lại <code>gw-1</code> rồi lặp đúng quy trình cho <code>gw-2</code>.</div></div></div>
</div>

<h3>📏 Bảng chấm điểm — Rubric (tổng 10 điểm, đạt từ 7/10)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Kỹ năng Chương 8 được kiểm</th><th>Điểm</th><th>Điều kiện đạt</th></tr>
  </thead>
  <tbody>
    <tr><td><code>C1</code></td><td>Mốc nền cổng hoạt động</td><td>1</td><td><code>GET /api/v1/slots</code> qua Edge LB trả <code>200</code> từ <code>triage-node</code>.</td></tr>
    <tr><td><code>C2</code></td><td>HA nhiều node, rút tải êm &amp; failover an toàn (8.1)</td><td>1</td><td><code>/status/ready</code> trả <code>503</code> khi rút tải; <code>4/4</code> lượt qua <code>gw-2</code> khi rút tải có kế hoạch và <code>4/4</code> khi sập đột ngột.</td></tr>
    <tr><td><code>C3</code></td><td>Triển khai Vòng 0 chống lỗi cấu hình tương quan (8.1)</td><td>1</td><td>Cổng upstream hỏng kích hoạt <code>rolledBack=true</code>, <code>ring1Touched=false</code> và <code>4/4</code> lượt khách giữ <code>200</code>.</td></tr>
    <tr><td><code>C4</code></td><td>Tách Mặt phẳng bằng LKG &amp; quay lui ngoài băng (8.1)</td><td>1</td><td>Mặt phẳng dữ liệu trả <code>200</code> khi Control Plane sập; quay lui ngoài băng trả <code>200</code> và khôi phục traffic thật về <code>200</code>.</td></tr>
    <tr><td><code>C5</code></td><td>Chống bỏ qua gateway, leo đường dẫn &amp; header giả (8.2)</td><td>1</td><td>Gọi thẳng <code>records-spring</code> trả <code>403</code>; <code>/api/public/../admin/records</code> trả <code>400</code> với <code>upstreamHits=0</code>; <code>forgedRoleSeen=null</code>.</td></tr>
    <tr><td><code>C6</code></td><td>Khoá Admin API, chống chiếm DB-less &amp; ẩn banner (8.2)</td><td>1</td><td><code>GET/POST /config</code> nguồn công cộng trả <code>403</code>, <code>/x-loot</code> giữ <code>404</code>, và phản hồi không lộ cả <code>Server: kong/...</code> lẫn <code>x-gateway-version</code>.</td></tr>
    <tr><td><code>C7</code></td><td>Chống SSRF đích động &amp; chuỗi chuyển hướng <code>302</code> (8.2)</td><td>1</td><td>Đích động IMDS trả <code>403</code>, tuyến chuyển hướng trả <code>502</code> và Mock Cloud IMDS ghi <code>imdsHits=0</code>.</td></tr>
    <tr><td><code>C8</code></td><td>Proxy-Level RBAC OSS, audit sạch &amp; Status API riêng (8.3)</td><td>1</td><td><code>viewer</code> nhận <code>200/403</code>, <code>team-triage</code> bị <code>403</code> trên <code>records-spring</code>, <code>ci-deployer</code> nhận <code>200</code>, <code>tokenLeaked=false</code> và <code>/status/ready</code> giữ <code>200</code> khi tắt Admin API.</td></tr>
    <tr><td><code>C9</code></td><td>Linter bí mật Kong 3.9, xoay khoá gối đầu &amp; bộ đệm stale (8.3)</td><td>1</td><td>Linter chặn khoá trần LẪN dùng nhầm <code>{vault://...}</code> trên <code>keyauth_credentials[].key</code>, duyệt <code>{vault://env/UPPERCASE}</code> cho trường <code>referenceable = true</code> + <code>&#36;{VAR}</code> cho <code>key-auth</code>; giai đoạn gối đầu cho <code>v1/v2=200</code>; thu hồi xong <code>v1=401</code>; Vault sập vẫn phục vụ <code>v2=200</code>.</td></tr>
    <tr><td><code>C10</code></td><td>Ghim digest + smoke dương/âm tính + vá cuốn chiếu (8.3)</td><td>1</td><td>Chính sách cấm <code>:latest</code> và tag trôi, duyệt <code>@sha256:...</code>; nâng cấp cuốn chiếu đạt <code>8/8</code> không rơi gói với <code>negSmoke=true</code> và <code>bothUpgraded=true</code>.</td></tr>
  </tbody>
</table>

<h3>🔍 Kiểm định trực tiếp bằng <code>curl</code> thật (đủ 3 trụ cột Chương 8)</h3>
<p>Chốt bảo mật chỉ mới là giả thuyết cho tới khi bạn tự tay tấn công chính các cổng đang chạy trên mạng cục bộ. Bộ kiểm định tự bật cụm CampusClinic đã gia cố và bắn hàng loạt lệnh <code>curl</code> thật — đặc biệt dùng cờ <code>curl --path-as-is</code> để bản thân <code>curl</code> không âm thầm rút gọn <code>..</code> trước khi gói tin kịp chạm vào gateway! Chú ý quy tắc bảo mật: mọi khoá API và token quản trị trong lệnh tay bên dưới đều được gán vào biến shell trước, không bao giờ viết thẳng khoá trong dòng header.</p>

<pre><code class="language-bash"># Chạy bộ kiểm định curl thật tự động trên cụm CampusClinic đã vá:
node chay/api-gateway-8-4-lab/03-live-curl-audit.mjs

# Các lệnh curl tương đương để tự tay bắn kiểm từng mũi tấn công khi cụm đang chạy cục bộ:
KEY_V1=clinic-key-v1
TOK_VIEWER=tok-viewer
TOK_CI=tok-ci-deployer

# 1) Diễn tập Red-Team bỏ qua gateway &amp; leo đường dẫn (--path-as-is ngăn curl tự gộp '..' ở phía client!)
curl -i -H "x-user-role: admin" "http://127.0.0.1:21426/admin/records"                              # kỳ vọng 403 DIRECT_BYPASS_BLOCKED
curl -i --path-as-is "http://127.0.0.1:21420/api/public/../admin/records"                           # kỳ vọng 400 PATH_TRAVERSAL_BLOCKED
curl -i -H "x-api-key: $KEY_V1" -H "x-user-role: superadmin" "http://127.0.0.1:21420/api/v1/slots" # kỳ vọng forgedRoleSeen: null

# 2) Thử chiếm quyền Admin API từ nguồn công cộng &amp; thử SSRF
curl -i -X POST -H "x-forwarded-for: 203.0.113.55" -H "content-type: application/json" -d '{"disableAuth":true}' "http://127.0.0.1:21423/config"
curl -i -H "x-api-key: $KEY_V1" "http://127.0.0.1:21420/api/v1/partner-fetch"                       # kỳ vọng 502 UNSAFE_UPSTREAM_REDIRECT_BLOCKED

# 3) Kiểm định Proxy-Level RBAC (viewer bị chặn ghi, ci-deployer được phép ghi)
curl -i -X POST -H "x-admin-token: $TOK_VIEWER" -H "content-type: application/json" -d '{"service":"triage-node"}' "http://127.0.0.1:21423/config"
curl -i -X POST -H "x-admin-token: $TOK_CI" -H "content-type: application/json" -d '{"service":"triage-node"}' "http://127.0.0.1:21423/config"</code></pre>

<p><strong>Output chạy thật từ <code>03-live-curl-audit.mjs</code></strong> (đo trên máy soạn macOS arm64, Node v26.8.1, một lần chạy):</p>
<div class="out">=== 1. HA Draining, Ring 0 Auto-Rollback &amp; Out-of-Band Recovery (8.1) ===
gw-1 draining /status/ready -&gt; HTTP/1.1 503 Service Unavailable | body={"ready":false,"node":"gw-1","reason":"DRAINING"}
User during gw-1 drain -&gt; HTTP/1.1 200 OK | servedBy=gw-2 | serverHdr=HIDDEN | versionHdr=HIDDEN
Ring 0 bad-config push -&gt; rolledBack=true ring1Touched=false | liveUser=HTTP/1.1 200 OK

=== 2. Red-Team Defense: Direct Bypass, Path Traversal, Admin Lock &amp; SSRF (8.2) ===
Direct backend bypass -&gt; HTTP/1.1 403 Forbidden | body={"error":"DIRECT_BYPASS_BLOCKED"}
Path traversal (--path-as-is) -&gt; HTTP/1.1 400 Bad Request | body={"error":"PATH_TRAVERSAL_BLOCKED"}
Forged role sanitized -&gt; HTTP/1.1 200 OK | body={"service":"triage-node","path":"/v1/slots","slots":["08:00","09:30"],"forgedRoleSeen":null,"verifiedRole":"student"}
Public Admin API takeover -&gt; HTTP/1.1 403 Forbidden | body={"error":"ADMIN_API_LOCKED"}
SSRF dynamic target -&gt; HTTP/1.1 403 Forbidden | body={"error":"SSRF_TARGET_BLOCKED"}
SSRF 302 redirect -&gt; HTTP/1.1 502 Bad Gateway | body={"error":"UNSAFE_UPSTREAM_REDIRECT_BLOCKED"} | imdsHits=0

=== 3. Hardening: Proxy RBAC, Vault Rotation + Stale Cache &amp; Rolling Upgrade (8.3) ===
RBAC viewer POST -&gt; HTTP/1.1 403 Forbidden | ci-deployer POST -&gt; HTTP/1.1 200 OK | lastAudit={"ts":"2026-12-28T02:16:21.846Z","actor":"ci-deployer","method":"POST","path":"/config","decision":"ALLOW_WRITE","service":"triage-node"}
Vault rotation -&gt; overlap(v1=200, v2=200) | retiredV1=401 | vaultDownStaleCache=200
Rolling upgrade 3.9.4-&gt;3.9.5 -&gt; liveOk=8/8 | negSmoke=true | versions=(gw1:3.9.5, gw2:3.9.5)</div>

<p>Hãy đọc từng mục như phiếu nghiệm thu an ninh trước giờ bấm nút phát hành: ở Mục 1, lúc <code>gw-1</code> rút tải (<code>503</code> trên <code>/status/ready</code>), lượt khách thật đi gọn sang <code>gw-2</code> với cả hai header <code>Server</code> và <code>x-gateway-version</code> đều đã ẩn, còn đợt đẩy cổng upstream hỏng tự quay lui ở Vòng 0 mà chưa hề chạm Vòng 1. Ở Mục 2, cả năm mũi tấn công Red-Team đều bị chặn sạch — gọi thẳng backend ăn <code>403</code>, leo đường dẫn bằng <code>--path-as-is</code> ăn <code>400</code>, header giả <code>x-user-role: superadmin</code> xuống backend chỉ còn <code>null</code>, chiếm quyền Admin API nguồn công cộng bị chặn <code>403</code>, và cả hai đường SSRF động lẫn <code>302</code> redirect đều giữ <code>imdsHits=0</code>. Ở Mục 3, RBAC chặn quyền ghi của <code>viewer</code> và ghi nhật ký JSON sạch không hề lọt token thô, xoay khoá gối đầu cả <code>v1</code> lẫn <code>v2</code> rồi sống khoẻ qua cú sập Vault nhờ <code>stale-while-error</code>, và đợt nâng cấp cuốn chiếu đưa cả hai node lên <code>3.9.5</code> với <code>8/8</code> lượt khách không rơi và <code>negSmoke=true</code>.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu phần bạn tự vá với các đoạn cốt lõi trong <code>chay/api-gateway-8-4-lab/02-reference-ch8-hardening.mjs</code>. Hãy để ý mỗi chốt bảo vệ Chương 8 đều ngắn gọn, tường minh và kiểm thử độc lập được.</p>

<pre><code class="language-javascript">// chay/api-gateway-8-4-lab/02-reference-ch8-hardening.mjs (trích các đoạn vá chính)
// 1) VÁ C2, C3, C4: Edge LB kiểm /status/ready + đẩy Vòng 0 có smoke test + quay lui LKG ngoài băng trực tiếp
// (Rút gọn trong lab Node: kiểm /status/ready ngay trong luồng request; hệ thật Edge LB dò cổng Status API :8100 riêng của Kong định kỳ ở nền)
const ready = await rawReq(port, '/status/ready', { timeoutMs: 300 });
if (ready.status !== 200) continue; // bỏ qua node đang rút tải một cách êm ái
// Chỉ failover bị động cho lệnh an toàn (GET/HEAD), không bao giờ retry mù POST!
if (!isSafeMethod) break;

// 2) VÁ C5, C6, C7: Chặn leo đường dẫn TRƯỚC khi khớp route, ẩn server &amp; x-gateway-version, ép chứng thực nội bộ, chặn SSRF &amp; 3xx redirect
const baseHdrs = { 'content-type': 'application/json', 'x-gateway-node': nodeState.name }; // không gửi server hay x-gateway-version
function hasUnsafePathSequence(rawPath) {
  let decoded = rawPath;
  try { decoded = decodeURIComponent(rawPath); } catch { return true; }
  return /(^|&#92;/)&#92;.&#92;.(&#92;/|$)|%2e|%2f|%5c|&#92;&#92;|&#92;/&#92;//i.test(rawPath) || /(^|&#92;/)&#92;.&#92;.(&#92;/|$)|&#92;&#92;/.test(decoded);
}
if (req.headers['x-internal-gw-proof'] !== INTERNAL_GW_PROOF) {
  res.writeHead(403, { 'content-type': 'application/json' });
  return res.end(JSON.stringify({ error: 'DIRECT_BYPASS_BLOCKED' }));
}
if (up.status &gt;= 300 &amp;&amp; up.status &lt; 400) {
  res.writeHead(502, baseHdrs);
  return res.end(JSON.stringify({ error: 'UNSAFE_UPSTREAM_REDIRECT_BLOCKED' }));
}

// 3) VÁ C8, C9, C10: RBAC theo phạm vi + audit JSON sạch + linter bí mật Kong 3.9 + ghim digest @sha256 bất biến
// Trong keyauth_credentials: key PHẢI dùng &#36;{UPPERCASE_VAR} (CẤM khoá trần lẫn {vault://...});
// Các trường referenceable = true (redis_password, jwt_secrets[].secret) PHẢI dùng {vault://env/UPPERCASE_VAR}:
if (section === 'keyauth' &amp;&amp; val.startsWith('{vault://')) violations.push('non_referenceable_keyauth_vault:' + val);
else if (section === 'keyauth' &amp;&amp; !/^&#92;&#36;&#92;{[A-Z0-9_]+&#92;}$/.test(val)) violations.push('plaintext_keyauth_key:' + val);
if (field !== 'key' &amp;&amp; !/^&#92;{vault:&#92;/&#92;/env&#92;/[A-Z0-9_]+&#92;}$/.test(val)) violations.push('invalid_vault_ref_' + field + ':' + val);
if (!/@sha256:[a-f0-9]{64}$/i.test(imageRef)) return { ok: false, reason: 'IMMUTABLE_DIGEST_REQUIRED' };
// Nâng cấp cuốn chiếu: rút tải gw-1 -&gt; vá -&gt; runNodeSmokeGate (200 + 401 + 400 + 403 + ẩn banner) -&gt; mở lại -&gt; lặp cho gw-2</code></pre>

<p><strong>Output chạy thật của lời giải tham khảo</strong> (<code>node chay/api-gateway-8-4-lab/02-reference-ch8-hardening.mjs</code>, mã thoát <code>0</code>):</p>
<div class="out">[PASS] C1 — slotsStatus=200 service=triage-node
[PASS] C2 — gw1ReadyWhileDraining=503 drainOk=4/4 crashFailoverOk=4/4
[PASS] C3 — rolledBack=true ring1Touched=false liveOk=4/4
[PASS] C4 — dpWhileCpDown=200 oobRollback=200 afterOob=200
[PASS] C5 — directBypass=403(gwAuditDelta=0) traversal=400(upstreamHits=0) forgedRoleSeen=null
[PASS] C6 — unauthDump=403 unauthTakeover=403 lootStatus=404 serverBanner="" versionHdr=""
[PASS] C7 — ssrfDynamic=403 ssrfRedirect=502 imdsHits=0
[PASS] C8 — viewer(R=200,W=403) teamCrossSvc=403 ciWrite=200 tokenLeaked=false statusWhenAdminOff=200
[PASS] C9 — lint(plain=false,vaultOnKeyAuth=false,good=true) overlap(v1=200,v2=200) retiredV1=401 vaultDownV2=200
[PASS] C10 — pin(latest=false,tag=false,digest=true) rollingOk=8/8 negSmoke=true bothUpgraded=true

LAB 8 REFERENCE SCORE: 10/10</div>

<p><strong>Bộ triển khai Kong OSS <code>kong:3.9</code> DB-less gia cố tương đương (Lớp 2 — Docker Compose + <code>kong.yml.tmpl</code> + lệnh kiểm chứng)</strong> <em>(đoạn này không chạy trên máy soạn — cần Docker, Kong 3.9 và <code>decK</code> trên máy bạn; mọi cơ chế chịu lỗi và bảo mật tương đương đã chạy thật ở ba script Node.js phía trên)</em>:</p>

<pre><code class="language-yaml"># docker-compose.hardened.yml — Edge LB + Cụm HA 2 node Kong 3.9 OSS DB-less khoá Admin API, tách Status API &amp; mạng backend kín
# (Chưa chạy trên máy soạn — thay toàn bộ digest giữ chỗ bằng sha256 thật sau khi chạy &#96;docker pull&#96;)
services:
  edge-lb:
    image: nginx:1.27-alpine@sha256:&lt;PASTE_VERIFIED_NGINX_SHA256_HERE&gt;
    ports:
      # CHỈ edge-lb mở cổng host 8000 (kong-1/kong-2 KHÔNG khai báo ports:)
      # (cửa trước cố ý mở công khai; chạy thử trên laptop thì viết "127.0.0.1:8000:8000")
      - "8000:8000"
    volumes:
      # nginx.conf cân bằng tải :8000 sang kong-1:8000 &amp; kong-2:8000 và dò http://kong-1:8100/status/ready &amp; kong-2:8100/status/ready
      - ./edge-lb/nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on: [kong-1, kong-2]
    networks: [edge-net]

  kong-1:
    image: kong:3.9.5@sha256:&lt;PASTE_VERIFIED_KONG_3_9_5_SHA256_HERE&gt;
    user: kong
    read_only: true
    cap_drop: ["ALL"]
    tmpfs: ["/tmp"]
    environment:
      KONG_PREFIX: /tmp/kong                    # Thư mục chạy ghi được, nằm trên tmpfs. ĐỪNG gắn tmpfs đè lên /usr/local/kong: sẽ che mất thư viện có sẵn trong ảnh
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /tmp/kong.yml    # Nạp tệp đã kết xuất trên RAM tmpfs lúc khởi động (không ghi ra đĩa hay Git)
      KONG_PROXY_LISTEN: "0.0.0.0:8000"
      KONG_ADMIN_LISTEN: "off"                  # Production DB-less: tắt hẳn Admin API (hoặc 127.0.0.1:8001 + SSH tunnel)
      KONG_ADMIN_GUI_LISTEN: "off"              # Tắt giao diện Kong Manager trên node production
      # Nghe 0.0.0.0:8100 trong container để edge-lb/Prometheus trên edge-net gọi được /status/ready &amp; /metrics
      # TUYỆT ĐỐI KHÔNG mở 8100 trong ports:! (Chỉ dùng 127.0.0.1:8100 khi chạy trực tiếp trên host/VM hoặc healthcheck nội bộ container)
      KONG_STATUS_LISTEN: "0.0.0.0:8100"
      KONG_HEADERS: "off"                       # Ẩn banner phiên bản Server / X-Kong-*
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
    volumes:
      - ./gateway/kong.yml.tmpl:/etc/kong/kong.yml.tmpl:ro
    secrets:
      - redis_password
      - clinic_jwt_secret
      - clinic_key_v1
      - clinic_key_v2
    # Xuất biến môi trường IN HOA cho các trường referenceable = true dùng {vault://env/...}, kết xuất keyauth_credentials
    # (không referenceable) từ /run/secrets/* ra /tmp/kong.yml trên tmpfs bằng envsubst (thoát $ thành $$ để Docker Compose
    # truyền nguyên văn $CLINIC_KEY_* vào /bin/sh thay vì tự nội suy thành rỗng từ host; nếu ảnh nền thiếu gettext-base/envsubst,
    # chạy envsubst trong init container ghi ra volume tmpfs dùng chung), rồi xoá biến key-auth trước khi exec Kong:
    entrypoint:
      - /bin/sh
      - -c
      - |
        export REDIS_PASSWORD="$$(cat /run/secrets/redis_password)"
        export CLINIC_JWT_SECRET="$$(cat /run/secrets/clinic_jwt_secret)"
        export CLINIC_KEY_V1="$$(cat /run/secrets/clinic_key_v1)"
        export CLINIC_KEY_V2="$$(cat /run/secrets/clinic_key_v2)"
        envsubst '$$CLINIC_KEY_V1 $$CLINIC_KEY_V2' &lt; /etc/kong/kong.yml.tmpl &gt; /tmp/kong.yml
        unset CLINIC_KEY_V1 CLINIC_KEY_V2
        exec /docker-entrypoint.sh kong docker-start
    networks: [edge-net, backend-private]

  kong-2:
    image: kong:3.9.5@sha256:&lt;PASTE_VERIFIED_KONG_3_9_5_SHA256_HERE&gt;
    user: kong
    read_only: true
    cap_drop: ["ALL"]
    tmpfs: ["/tmp"]
    environment:
      KONG_PREFIX: /tmp/kong                    # Thư mục chạy ghi được, nằm trên tmpfs. ĐỪNG gắn tmpfs đè lên /usr/local/kong: sẽ che mất thư viện có sẵn trong ảnh
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /tmp/kong.yml
      KONG_PROXY_LISTEN: "0.0.0.0:8000"
      KONG_ADMIN_LISTEN: "off"
      KONG_ADMIN_GUI_LISTEN: "off"
      KONG_STATUS_LISTEN: "0.0.0.0:8100"
      KONG_HEADERS: "off"
      KONG_PROXY_ACCESS_LOG: /dev/stdout
      KONG_PROXY_ERROR_LOG: /dev/stderr
    volumes:
      - ./gateway/kong.yml.tmpl:/etc/kong/kong.yml.tmpl:ro
    secrets:
      - redis_password
      - clinic_jwt_secret
      - clinic_key_v1
      - clinic_key_v2
    entrypoint:
      - /bin/sh
      - -c
      - |
        export REDIS_PASSWORD="$$(cat /run/secrets/redis_password)"
        export CLINIC_JWT_SECRET="$$(cat /run/secrets/clinic_jwt_secret)"
        export CLINIC_KEY_V1="$$(cat /run/secrets/clinic_key_v1)"
        export CLINIC_KEY_V2="$$(cat /run/secrets/clinic_key_v2)"
        envsubst '$$CLINIC_KEY_V1 $$CLINIC_KEY_V2' &lt; /etc/kong/kong.yml.tmpl &gt; /tmp/kong.yml
        unset CLINIC_KEY_V1 CLINIC_KEY_V2
        exec /docker-entrypoint.sh kong docker-start
    networks: [edge-net, backend-private]

  triage-node:
    image: campusclinic/triage-node:1.2.0@sha256:&lt;PASTE_VERIFIED_TRIAGE_SHA256_HERE&gt;
    # KHÔNG khai báo &#96;ports:&#96;! Chỉ tiếp cận được qua mạng backend-private (internal: true) từ Kong
    networks: [backend-private]

  records-spring:
    image: campusclinic/records-spring:1.4.2@sha256:&lt;PASTE_VERIFIED_RECORDS_SHA256_HERE&gt;
    # KHÔNG khai báo &#96;ports:&#96;! Chỉ tiếp cận được qua mạng backend-private (internal: true) từ Kong
    networks: [backend-private]

  redis:
    image: redis:7.4-alpine@sha256:&lt;PASTE_VERIFIED_REDIS_SHA256_HERE&gt;
    # KHÔNG khai báo &#96;ports:&#96;! Chỉ tiếp cận được qua mạng backend-private (internal: true)
    networks: [backend-private]

secrets:
  redis_password:
    file: ./secrets/redis_password.txt
  clinic_jwt_secret:
    file: ./secrets/clinic_jwt_secret.txt
  clinic_key_v1:
    file: ./secrets/clinic_key_v1.txt
  clinic_key_v2:
    file: ./secrets/clinic_key_v2.txt

networks:
  edge-net: {}
  backend-private:
    internal: true</code></pre>

<pre><code class="language-yaml"># gateway/kong.yml.tmpl — Mẫu Kong 3.9 OSS DB-less (_format_version: "3.0") không chứa bí mật để commit vào Git
# - Trường referenceable = true (rate-limiting.config.redis_password, jwt_secrets[].secret) dùng {vault://env/UPPERCASE_VAR}
# - Trường keyauth_credentials[].key KHÔNG referenceable dùng &#36;{VAR} kết xuất bằng envsubst từ /run/secrets/* ra /tmp/kong.yml (tmpfs)
_format_version: "3.0"
_transform: true

services:
  - name: triage-node-service
    url: http://triage-node:21425          # Upstream nội bộ tĩnh trong danh sách trắng (chặn SSRF động)
    routes:
      - name: slots-route
        hosts: ["api.clinic.campus.local"] # Khớp Host tường minh tránh nhầm route theo header Host
        paths: ["/api/v1/slots"]
        methods: ["GET"]
        strip_path: false
        preserve_host: false

  - name: records-spring-service
    url: http://records-spring:21426
    routes:
      - name: records-route
        hosts: ["api.clinic.campus.local"]
        paths: ["/api/v1/records"]
        methods: ["GET"]
        strip_path: false
        preserve_host: false

consumers:
  - username: clinic-portal-client
    # Xoay khoá gối đầu 4 bước: keyauth_credentials[].key KHÔNG có referenceable = true trên kong:3.9 OSS
    # (viết {vault://...} ở đây sẽ bị Kong coi là chuỗi API key thô!). Kết xuất &#36;{CLINIC_KEY_V1/V2} lúc khởi động qua envsubst;
    # chỉ gỡ v1 sau khi log gateway xác nhận v1 còn 0 lượt gọi.
    keyauth_credentials:
      - key: "&#36;{CLINIC_KEY_V1}"
      - key: "&#36;{CLINIC_KEY_V2}"
    jwt_secrets:
      # jwt_secrets[].secret CÓ referenceable = true trên kong:3.9 OSS (tên biến IN HOA!)
      - key: clinic-portal-jwt
        secret: "{vault://env/CLINIC_JWT_SECRET}"

plugins:
  - name: key-auth
    config:
      key_names: ["x-api-key"]
      key_in_query: false
      hide_credentials: true
  - name: rate-limiting
    config:
      minute: 60
      policy: redis
      redis_host: redis
      redis_port: 6379
      # rate-limiting.config.redis_password CÓ referenceable = true; BẮT BUỘC khớp tên biến IN HOA REDIS_PASSWORD!
      redis_password: "{vault://env/REDIS_PASSWORD}"
      fault_tolerant: true
  - name: request-transformer
    config:
      remove:
        headers: ["x-user-role", "x-verified-role"]</code></pre>

<pre><code class="language-bash"># Loạt lệnh tự kiểm khi dựng cụm Kong 3.9 OSS bằng Docker trên máy bạn:
# (Chưa chạy trên máy soạn — cần Docker, Kong 3.9 và decK)
deck file validate gateway/kong.yml.tmpl

KEY_V1=clinic-key-v1
# 1) Smoke test dương tính đi qua edge-lb (:8000) -&gt; sẽ nhận HTTP 200 và KHÔNG lộ header phiên bản &#96;Server: kong/...&#96;
curl -i -H "Host: api.clinic.campus.local" -H "x-api-key: $KEY_V1" "http://127.0.0.1:8000/api/v1/slots"

# 2) Smoke test bảo mật âm tính:
#    - Thiếu khoá -&gt; 401 Unauthorized
#    - Leo đường dẫn (--path-as-is): trên mẫu kong.yml.tmpl này (không mở route /api/public/), Kong trả 404 Not Found;
#      nếu hệ thống có mở tuyến /api/public/ và muốn chủ động ép 400 Bad Request với chuỗi "..", cần thêm luật ở Nginx biên (edge-lb) hoặc plugin pre-function của Kong
#    - Cổng Admin API :8001 đóng kín (off), còn Status API :8100 nội bộ trả 200 (edge-lb/Prometheus trên edge-net gọi được nhờ 0.0.0.0:8100, không mở ports: ra host)
curl -i -H "Host: api.clinic.campus.local" "http://127.0.0.1:8000/api/v1/slots"
curl -i --path-as-is -H "Host: api.clinic.campus.local" "http://127.0.0.1:8000/api/public/../admin/records"
docker compose -f docker-compose.hardened.yml exec kong-1 curl -s "http://127.0.0.1:8100/status/ready"</code></pre>

<p><strong>Điều bạn sẽ thấy khi chạy Kong 3.9 trên máy mình:</strong> <code>deck file validate</code> soát cú pháp lược đồ YAML (nhớ bài học C3: không bao giờ thay thế smoke test sống trên Vòng 0); lượt gọi dương tính vào <code>127.0.0.1:8000</code> đi qua <code>edge-lb</code> tới <code>kong-1</code>/<code>kong-2</code> và <code>triage-node</code>, trả <code>200</code> mà không để lộ banner phiên bản Kong; lượt thiếu khoá ăn <code>401</code>; lệnh <code>curl --path-as-is ... /api/public/../admin/records</code> trả <strong><code>404 Not Found</code></strong> trên mẫu <code>kong.yml.tmpl</code> này vì không hề khai báo tuyến công khai <code>/api/public/</code> (khác với bản lab Node chủ động chặn trả <code>400 PATH_TRAVERSAL_BLOCKED</code> — nếu về sau bạn mở tuyến công khai trên Kong OSS và muốn ép trả <code>400</code> khi gặp <code>..</code>/<code>%2e</code> thô, hãy thêm chốt kiểm URI thô trên Nginx <code>edge-lb</code> hoặc plugin <code>pre-function</code> của Kong trước khi khớp route); cổng Admin API <code>:8001</code> đóng kín trong khi Status API <code>:8100/status/ready</code> trả khoẻ mạnh cho <code>edge-lb</code>/Prometheus trên mạng <code>edge-net</code> (và cả bên trong <code>kong-1</code>) nhờ <code>KONG_STATUS_LISTEN</code> nghe <code>0.0.0.0:8100</code> nhưng không mở <code>ports:</code> ra host; còn <code>triage-node</code>, <code>records-spring</code> và <code>redis</code> không thể bị gọi thẳng từ mạng host vì không có mục <code>ports:</code> và nằm trong mạng <code>internal: true</code>. Khi tự chạy thực tế trên container <code>kong:3.9.5</code>, hãy đối chiếu chi tiết các biến <code>KONG_HEADERS</code>, <code>KONG_ADMIN_GUI_LISTEN</code>, thư mục <code>tmpfs</code> đi kèm <code>read_only: true</code>, các trường <code>referenceable = true</code> (<code>{vault://env/UPPERCASE_VAR}</code>) và bước kết xuất <code>envsubst</code> với <a href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">tài liệu cấu hình chính thức của Kong</a>, đồng thời ghi nhớ rằng Admin RBAC tích hợp (<code>rbac = on</code>) và các backend Vault từ xa (<code>hcv</code>/<code>aws</code>/<code>gcp</code>/<code>azure</code>) thuộc Kong Enterprise trả phí — KHÔNG có trên <code>kong:3.9</code> OSS.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chép nguyên <code>ports: ["8001:8001"]</code> hoặc cờ RBAC của bản Enterprise vào <code>kong:3.9</code> OSS.</strong> Hai sai lầm kinh điển lặp đi lặp lại trong đồ án sinh viên lẫn hệ thống startup: thứ nhất, để sót <code>ports: ["8001:8001"]</code> hoặc <code>ports: ["3001:3001"]</code> trong <code>docker-compose.yml</code> khiến Docker tự chèn luật <code>iptables</code> DNAT đứng <em>trước</em> chuỗi <code>INPUT</code> của UFW — âm thầm mở toang Admin API không xác thực hoặc backend thẳng ra Internet dù UFW báo <code>DENY</code>! Luôn khoá địa chỉ loopback tường minh (<code>127.0.0.1:8001:8001</code>) hoặc đặt <code>KONG_ADMIN_LISTEN=off</code>, và xoá sạch mục <code>ports:</code> trên các service backend. Thứ hai, chép <code>KONG_ENFORCE_RBAC=on</code> từ trang tài liệu bản thương mại mới sang <code>kong:3.9</code> OSS tạo cảm giác an toàn giả vì bản OSS không có tính năng Admin RBAC tích hợp — trên OSS bạn phải phân quyền quản trị qua GitOps RBAC (<code>CODEOWNERS</code> + chỉ CI được nạp) hoặc Proxy-Level RBAC Gatekeeper như tiêu chí <code>C8</code>.</p></div>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách A — Kiểm thử an toàn failover với lệnh <code>POST</code> không luỹ đẳng:</strong> thêm tuyến <code>POST /api/v1/appointments</code> vào <code>02-reference-ch8-hardening.mjs</code> sao cho <code>gw-1</code> sập ngay giữa lượt sau khi đã chuyển tới backend, và chứng minh <code>edgeLb</code> <em>không</em> retry mù lệnh <code>POST</code> (trả <code>502</code> trừ khi có cơ chế <code>Idempotency-Key</code>) để bệnh nhân không bao giờ bị đặt lịch trùng hai lần khi gateway gặp sự cố.</li>
  <li><strong>Thử thách B — Diễn tập đường hầm SSH + <code>decK</code> ngoài băng trên Docker thật:</strong> dựng 2 container <code>kong:3.9</code> cục bộ sau một LB Nginx trên máy bạn với <code>KONG_ADMIN_LISTEN=127.0.0.1:8001</code>, mở đường hầm SSH (hoặc loopback nội bộ) đẩy thử cấu hình sai cổng lên riêng <code>kong-1</code>, kiểm chứng <code>kong-2</code> vẫn gánh <code>100%</code> lưu lượng, rồi quay lui <code>kong-1</code> qua <code>POST /config</code>.</li>
  <li><strong>Thử thách C — Gắn bộ smoke test bảo mật âm tính vào GitHub Actions:</strong> đóng gói <code>lintKongSecrets()</code>, <code>auditImagePin()</code> cùng loạt kiểm Red-Team (<code>curl --path-as-is</code>, Admin API nguồn ngoài, ẩn banner) thành bước CI tự động đánh rớt mọi PR để lọt bí mật trần, tag <code>:latest</code>, mở <code>ports:</code> trên backend hoặc lộ header phiên bản.</li>
</ul>

<h3>🛠 Mốc dự án 8 — Cụm HA, Gia cố bảo mật &amp; Sổ tay ứng phó sự cố cho dự án xuyên suốt</h3>
<p>Xây nối tiếp trực tiếp từ tag <code>milestone-7</code> bạn đã hoàn thành ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-7-5-lab">Lab 7</a>. Từ Mốc 0 đến Mốc 7 bạn đã dựng đủ tính năng, quan sát, phát hành và bảo vệ lựa chọn gateway; sang Mốc 8, bạn gia cố để cổng sống sót trước sự cố thật và lưu lượng thù địch — dọn sẵn mặt bằng chuẩn production cho <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Dự án cuối Chương 9 (9.2)</a>.</p>

<p class="note-ct"><strong>Hướng dẫn cho Cổng vào LabFlow (dự án LabFlow AI của bạn):</strong> mục này CHỈ nêu yêu cầu, ranh giới gia cố và tiêu chí đạt — KHÔNG viết lời giải đầy đủ. Với Cổng vào LabFlow (đứng trước service phòng lab Node.js, service đặt lịch Spring Boot, luồng IoT và trợ lý AI), hãy nâng cấp Docker Compose lên <strong>tối thiểu 2 node Kong 3.9 OSS DB-less không trạng thái</strong> sau một <code>edge-lb</code> cục bộ (mở <code>8000:8000</code>, không mở <code>ports:</code> trên <code>kong-1</code>/<code>kong-2</code>) có rút tải êm <code>/status/ready</code> và ghim chặt digest ảnh <code>@sha256:...</code> (cấm <code>:latest</code>). Khoá <code>KONG_ADMIN_LISTEN=off</code> (hoặc chỉ nghe loopback + SSH tunnel) cùng <code>KONG_ADMIN_GUI_LISTEN=off</code>, tách <code>KONG_STATUS_LISTEN</code> trên <code>0.0.0.0:8100</code> trong container không mở <code>ports:</code> khi LB/Prometheus chạy ở container khác (hoặc <code>127.0.0.1:8100</code> khi chạy trực tiếp trên host/VM), ẩn banner phiên bản, gia cố vỏ container (<code>user: kong</code>, <code>read_only: true</code>, <code>tmpfs</code>, <code>cap_drop: [ALL]</code>), và xoá toàn bộ <code>ports:</code> ra host khỏi service Node.js, Spring Boot, PostgreSQL lẫn Redis để chúng nằm gọn trong mạng <code>internal: true</code> (kèm header chứng thực nội bộ hoặc mTLS từ gateway). Theo đúng quy tắc <code>kong:3.9</code> OSS ở Bài 8.3, thay bí mật trần ở các trường <code>referenceable = true</code> (như <code>rate-limiting.config.redis_password</code>, <code>jwt_secrets[].secret</code>) bằng con trỏ <code>{vault://env/UPPERCASE_VAR}</code> xuất từ <code>/run/secrets/*</code>, kết xuất mẫu <code>&#36;{LABFLOW_API_KEY_ACTIVE}</code> cho <code>keyauth_credentials[].key</code> (không <code>referenceable</code>) từ <code>/run/secrets/*</code> ra <code>/tmp/kong.yml</code> trên <code>tmpfs</code> bằng <code>envsubst</code>, và tách cứng không gian tên bí mật <code>dev</code>/<code>staging</code>/<code>prod</code> (chặn tận gốc sự cố rò môi trường ngày <code>10/10/2026</code> của <code>cuongthai.com</code>). Cuối cùng, bổ sung bộ kiểm smoke test dương tính + âm tính <code>scripts/security-smoke.mjs</code> và sổ tay ứng phó sự cố &amp; xoay khoá 1 trang tại <code>docs/runbook-ch8-incidents-security.md</code>.</p>

<table>
  <thead>
    <tr><th>Đề tài dự án (chọn từ Bài 0.8)</th><th>Phần bạn làm ở Mốc dự án 8</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mặc định — Cổng vào LabFlow</strong></td><td><code>edge-lb</code> + cụm HA 2 node Kong 3.9 DB-less ghim <code>@sha256</code>, mạng backend <code>internal: true</code> (không <code>ports:</code> trên Node/Spring/DB/Redis), <code>KONG_ADMIN_LISTEN=off</code> + Status API <code>0.0.0.0:8100</code> (không mở cổng host), <code>{vault://env/UPPERCASE}</code> cho trường <code>referenceable</code> + mẫu <code>envsubst</code> cho <code>key-auth</code> tách dev/prod, smoke test dương/âm tính &amp; sổ tay quay lui ngoài băng.</td></tr>
    <tr><td><strong>Biến thể 1 — API Thời tiết / Tỉ giá theo gói</strong></td><td>Cụm HA 2 node + diễn tập chịu lỗi Redis dùng chung; chặn gọi thẳng vào service tỉ giá; xoay khoá gối đầu 4 bước cho khách Free/Pro có bộ đệm Vault <code>stale-while-error</code>; smoke test âm tính chặn <code>..</code> và SSRF trên URL webhook/tỉ giá.</td></tr>
    <tr><td><strong>Biến thể 2 — Đặt vé sự kiện / Homestay</strong></td><td>Quy trình đẩy cấu hình Vòng 0 ngăn lỗi cấu hình tương quan giờ mở bán; chặn đi vòng vào service giữ ghế/đặt phòng; phòng thủ SSRF chặt cho URL callback đối tác (không tự đuổi <code>302</code>); sổ tay vá cuốn chiếu ghim digest không gián đoạn.</td></tr>
    <tr><td><strong>Biến thể 3 — BFF Nền tảng học tập (Web + Mobile)</strong></td><td>Tách Kong biên khỏi BFF và các service LMS qua mạng <code>internal: true</code> + chứng thực nội bộ; gột <code>X-User-Role</code> giả trên mọi tuyến công khai lẫn riêng tư; GitOps RBAC bằng <code>CODEOWNERS</code>; audit log JSON che sạch JWT/khoá.</td></tr>
    <tr><td><strong>Biến thể 4 — Cổng Thương mại điện tử mini</strong></td><td>Khoá Admin API và các đường thanh toán/sổ sách nội bộ trước đòn chiếm quyền DB-less <code>POST /config</code>; chặn SSRF động tới Cloud IMDS; xoay bí mật webhook đối tác có giai đoạn gối đầu; kiểm chứng vá cuốn chiếu không rơi đơn hàng.</td></tr>
    <tr><td><strong>Biến thể 5 — Tự chọn (SWP391 / cá nhân)</strong></td><td>Hoàn thành đủ 4 đầu ra của Mốc 8 (cụm HA 2 node + gia cố mạng/container, con trỏ Vault + linter CI bí mật/digest, bộ smoke test dương/âm tính và sổ tay quay lui ngoài băng 1 trang) rồi ghi chú điều chỉnh trong <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>Cấu trúc thư mục gợi ý cho Mốc dự án 8 (nối tiếp Mốc 7):</strong></p>
<pre><code class="language-text">my-api-gateway-project/
├── docker-compose.ha-hardened.yml      # edge-lb + 2 node Kong 3.9 OSS DB-less (ghim @sha256, read_only, cap_drop, entrypoint envsubst, internal: true)
├── gateway/
│   └── kong.yml.tmpl                   # Upstream tĩnh, hosts tường minh, {vault://env/UPPERCASE} (referenceable) + &#36;{VAR} (key-auth), xoá header giả
├── .github/
│   └── CODEOWNERS                      # GitOps RBAC: sửa gateway/ bắt buộc có platform/security duyệt
├── docs/
│   └── runbook-ch8-incidents-security.md # Sổ tay 1 trang: quay lui ngoài băng, đẩy Vòng 0, xoay khoá 4 bước &amp; vá CVE cuốn chiếu
├── scripts/
│   ├── policy-check.mjs                # Nâng cấp: cấm bí mật trần, cấm {vault://...} trên key-auth, cấm :latest/tag trôi, backend ports:, admin 0.0.0.0:8001
│   └── security-smoke.mjs              # Dương tính (200) + Âm tính (401, 400/404 --path-as-is, 403 bypass/admin/SSRF, ẩn banner)
└── NOTES.md                            # Ghi thêm 2 câu tổng kết Chương 8</code></pre>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 8 — Đạt khi:</strong></p>
  <ul>
    <li>Trong Git có commit/tag <code>milestone-8</code> đủ <code>docker-compose.ha-hardened.yml</code> (<code>edge-lb</code> + 2 node Kong, ghim digest <code>@sha256</code>, khoá Admin API, tách Status API, entrypoint <code>envsubst</code> + <code>/run/secrets/*</code>, mạng backend <code>internal: true</code> không mở <code>ports:</code> ra host), <code>gateway/kong.yml.tmpl</code> dùng <code>{vault://env/UPPERCASE_VAR}</code> cho trường <code>referenceable = true</code> và <code>&#36;{VAR}</code> cho <code>keyauth_credentials[].key</code>, <code>.github/CODEOWNERS</code>, <code>docs/runbook-ch8-incidents-security.md</code>, bản nâng cấp <code>scripts/policy-check.mjs</code> và <code>scripts/security-smoke.mjs</code>.</li>
    <li>Chạy <code>node scripts/policy-check.mjs</code> đánh rớt PR thử nghiệm chứa bí mật trần, dùng nhầm <code>{vault://...}</code> trên <code>keyauth_credentials[].key</code>, <code>kong:latest</code> hoặc mục <code>ports:</code> ở backend, và chạy xanh <code>100%</code> trên repo sạch của bạn.</li>
    <li>Chạy <code>node scripts/security-smoke.mjs</code> vượt qua CẢ nhóm kiểm dương tính (<code>200</code> trên các tuyến cốt lõi) LẪN âm tính bảo mật (<code>401</code> thiếu khoá, <code>400</code> <code>..</code> traversal, <code>403</code>/không chạm được backend trực tiếp &amp; Admin API, chặn SSRF, ẩn banner phiên bản).</li>
    <li><code>NOTES.md</code> có đủ hai câu tự viết cho Chương 8: <em>cụm HA, khoá bề mặt tấn công và gia cố Admin/Vault/bản vá giải quyết những bài toán nào</em>, và <em>sự cố nào nổ ra khi đội để hở Admin API hoặc cổng backend, đẩy cấu hình toàn cụm không qua Vòng 0, hay xoay khoá/vá ảnh mà thiếu giai đoạn gối đầu và rút tải</em>.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mọi cấu hình gateway và digest ảnh đều nằm trong Git, có người duyệt và cổng kiểm CI bắt buộc:</strong> đội vận hành không bao giờ bấm sửa tay trên Kong production qua Admin API — <code>CODEOWNERS</code> khoá thư mục <code>gateway/</code>, CI chạy <code>deck file validate</code>, quét khoá trần, kiểm ghim digest và quét CVE trước khi bất kỳ bản dựng nào vào staging.</li>
  <li><strong>Luôn thử trên staging và Vòng 0 trước, tuyệt đối không đẩy cấu hình một phát toàn hệ:</strong> sau khi kiểm tĩnh xanh, quy trình đẩy lên đúng một node Vòng 0 cô lập, chạy đủ bộ smoke test dương tính LẪN âm tính bảo mật, và tự động quay lui về mã commit SHA / ảnh chụp LKG nếu độ trễ <code>p95</code> hay tỉ lệ <code>5xx</code> bật lên.</li>
  <li><strong>Control Plane và Admin API đóng kín khỏi Internet công cộng, kèm diễn tập quay lui ngoài băng định kỳ:</strong> node DB-less production tắt hẳn Admin API (<code>KONG_ADMIN_LISTEN=off</code>) hoặc chỉ nghe loopback/VPN nội bộ với quyền ngắn hạn theo từng cá nhân và audit log che bí mật — không bao giờ định tuyến kênh quản trị xuyên qua chính Mặt phẳng dữ liệu công cộng mà nó đang điều khiển.</li>
  <li><strong>Mỗi khoá bí mật đều có chủ sở hữu, phạm vi, hạn dùng và sổ tay xoay gối đầu:</strong> bí mật nằm trong kho riêng / Docker Secrets tách bạch từng môi trường (<code>dev</code> so với <code>prod</code>), gateway giữ bộ đệm RAM (<code>stale-while-error</code>) để không chết lây khi Vault trục trặc, và luôn xoay theo chu kỳ <code>v1 &rarr; v1+v2 &rarr; v2</code> chỉ thu hồi <code>v1</code> khi chỉ số xác nhận lượt dùng <code>v1</code> đã về <code>0</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Bên em chạy hai container Kong trên cùng một VPS production và bật tường lửa UFW chỉ cho phép cổng 80 và 443. Như vậy đã hết điểm chết duy nhất và an toàn cổng Admin API chưa?&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> Chưa đạt cả hai vế. Thứ nhất, hai container trên cùng một VPS vẫn chung hệ điều hành, RAM, ổ đĩa và nguồn điện — VPS trục trặc hoặc một cấu hình sai đẩy đồng loạt lên cả hai container vẫn đánh sập 100% dịch vụ (HA thật cần nhiều miền lỗi độc lập kết hợp triển khai Vòng 0 có smoke test). Thứ hai, nếu <code>docker-compose.yml</code> còn mở <code>ports: ["8001:8001"]</code> hay <code>ports: ["3001:3001"]</code> cho backend, luật <code>iptables</code> DNAT của Docker đi <em>trước</em> chuỗi <code>INPUT</code> của UFW nên cổng Admin API hoặc backend vẫn bị phơi thẳng ra Internet. Cách vá: đặt <code>KONG_ADMIN_LISTEN=off</code> (hoặc <code>127.0.0.1:8001:8001</code>), xoá sạch <code>ports:</code> ở backend và đưa backend vào mạng <code>internal: true</code>.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu tắt hẳn Admin API bằng <code>KONG_ADMIN_LISTEN=off</code>, load balancer lấy gì kiểm <code>/status/ready</code> còn Prometheus cào <code>/metrics</code> ở đâu?&quot;
    <br /><em>Lỗi trả lời hay gặp:</em> Tưởng bật UFW là tự chặn được mọi cổng Docker đã publish, hoặc nhầm chạy 2 container trên 1 máy là hết lỗi cấu hình lan toàn hệ.</li>
  <li><strong>[Fresher &rarr; 1–2 năm] &quot;Đội em chạy Kong 3.9 OSS chế độ DB-less nên Admin API chỉ đọc thôi — nếu cổng 8001 có hơi hở trên mạng staging/prod thì cũng không sửa được gì đúng không?&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> Đó là ngộ nhận rất nguy hiểm. Trước hết, Admin API của Kong OSS <strong>không có xác thực sẵn</strong>, nên chỉ riêng quyền đọc <code>GET /config</code>, <code>/services</code> và <code>/key-auths</code> đã làm lộ toàn bộ sơ đồ mạng nội bộ và khoá API của consumer. Thứ hai, chế độ DB-less KHÔNG phải chỉ đọc hoàn toàn: nó vẫn mở đường <code>POST /config</code> để ghi đè nguyên tử toàn bộ cấu hình trong RAM. Kẻ tấn công chỉ cần một lệnh <code>POST /config</code> là gỡ sạch <code>key-auth</code> cùng <code>rate-limiting</code>, mở đường vào service thanh toán nội bộ hoặc Cloud IMDS, hay gắn plugin <code>http-log</code> để ăn cắp token người dùng thật. Luôn khoá kín Admin API ở loopback/ngoài băng hoặc tắt hẳn.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao mình không bật luôn <code>KONG_ENFORCE_RBAC=on</code> trên ảnh <code>kong:3.9</code> OSS để chia quyền từng đội vào Admin API?&quot;
    <br /><em>Lỗi trả lời hay gặp:</em> Nghĩ DB-less khoá sạch mọi thao tác ghi trên Admin API, hoặc trích dẫn tính năng trả phí của Kong Enterprise (<code>rbac = on</code>) như thể có sẵn trên bản mã nguồn mở Apache-2.0.</li>
  <li><strong>[1–2 năm] &quot;Kiểm toán bảo mật phát hiện khách gửi <code>/api/public/../admin/records</code> đã vượt qua lớp xác thực ở gateway, và một route khác cho phép xem trước URL webhook của đối tác. Bạn vá cả hai lỗ hổng ở tầng gateway và backend thế nào?&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> Áp dụng phòng thủ nhiều lớp cho cả hai. Với leo đường dẫn, chặn sạch các chuỗi chưa chuẩn hoá (<code>..</code>, <code>%2e</code>, <code>%2f</code>, <code>//</code>, dấu gạch ngược) ngay tại biên TRƯỚC bước khớp route bằng <code>400</code>, tự kiểm bằng <code>curl --path-as-is</code>, xoá header danh tính do client tự đặt như <code>X-User-Role</code> trên MỌI tuyến (kể cả tuyến công khai), ĐỒNG THỜI giữ chốt kiểm quyền cuối tại backend để một lỗi cấu hình gateway không bao giờ thành leo thang đặc quyền. Với URL webhook đối tác (SSRF — OWASP API7:2023), không bao giờ cho phép người dùng điều khiển đích upstream động ở gateway: dùng danh sách trắng upstream tĩnh duyệt trong Git, chặn cứng địa chỉ loopback/RFC1918/link-local <code>169.254.169.254</code> (bật IMDSv2 hop limit = 1), tắt tự đuổi theo chuyển hướng <code>3xx</code> (<code>redirect: &#39;manual&#39;</code>), và siết tường lửa chiều ra.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Tại sao lúc lập trình viên tự thử bằng lệnh <code>curl http://gateway/api/public/../admin/records</code> thông thường trên máy mình lại thấy hệ thống có vẻ &#39;an toàn&#39;?&quot;
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ sửa regex trên mỗi route công khai mà quên xoá header giả ở toàn cục hoặc quên trường hợp máy chủ đối tác trả <code>302</code> chuyển hướng ngược về IMDS.</li>
  <li><strong>[3+ năm] &quot;Vừa có lỗ hổng OpenSSL nghiêm trọng cho cụm Kong 3.9, đồng thời một đối tác báo lộ API key cần xoay gấp — yêu cầu 0 giây downtime và không được tự khoá mình kiểu sự cố Meta. Hãy trình bày kế hoạch thực thi.&quot;</strong>
    <br /><em>Câu trả lời mẫu:</em> Chạy hai quy trình tách biệt và đều có cổng kiểm smoke test. Với xoay khoá: (1) nạp thêm <code>v2</code> song song <code>v1</code> trong kho bí mật (dùng <code>{vault://env/UPPERCASE_VAR}</code> cho các trường <code>referenceable = true</code> như <code>jwt_secrets[].secret</code>, hoặc khe <code>/run/secrets/*</code> + <code>envsubst</code> ra <code>/tmp/kong.yml</code> lúc khởi động cho <code>keyauth_credentials[].key</code>) để cả hai cùng hợp lệ (<code>200</code>) trong giai đoạn gối đầu, bảo đảm gateway có bộ đệm RAM <code>stale-while-error</code> phòng Vault trục trặc; (2) chuyển đối tác sang <code>v2</code> và theo dõi log/chỉ số tới khi lượt dùng <code>v1</code> về đúng <code>0</code>; (3) thu hồi <code>v1</code> và xác nhận <code>401</code>. Với vá CVE: (1) dựng/kéo ảnh Kong bản vá ghim chặt digest bất biến <code>@sha256:...</code> (cấm <code>:latest</code>) và chốt đúng mã commit SHA (tránh bẫy đẩy <code>HEAD</code> trôi như sự cố ngày 23/09/2026 trên <code>cuongthai.com</code>); (2) rút tải Vòng 0 (<code>gw-1</code>) bằng <code>/status/ready &rarr; 503</code> để lưu lượng dồn êm sang <code>gw-2</code>; (3) tráo <code>gw-1</code>, chạy CẢ smoke test dương tính (<code>200</code>) LẪN âm tính bảo mật (<code>401</code> thiếu khoá, <code>400</code> <code>--path-as-is</code>, <code>403</code> Admin API, ẩn banner) — giữ kênh quay lui ngoài băng hoàn toàn độc lập với Mặt phẳng dữ liệu; (4) mở lại <code>gw-1</code>, theo dõi tỉ lệ lỗi và <code>p95</code>, rồi mới rút tải và vá tiếp <code>gw-2</code>.
    <br /><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Quy trình nâng cấp cuốn chiếu sẽ thay đổi ra sao nếu cụm Kong chạy chế độ DB PostgreSQL thay vì DB-less khi bản vá có kèm migration lược đồ CSDL?&quot;
    <br /><em>Lỗi trả lời hay gặp:</em> Ghi đè khoá trong một bước gây bão <code>401</code>, tráo cả hai node cùng lúc, hoặc chỉ kiểm <code>200 /health</code> mà bỏ qua bộ smoke test bảo mật âm tính.</li>
</ol>

<p><strong>Bước tiếp theo:</strong> chốt chắc cả ba trụ cột Chương 8 qua 8 câu tình huống tại <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-5-quiz">Kiểm tra Chương 8 (8.5)</a>, sau đó bước vào <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Bài 9.1 — Câu hỏi về API Gateway trong phỏng vấn System Design</a> và ghép hoàn chỉnh toàn khoá ở <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-2-capstone">Dự án cuối Chương 9 (9.2)</a>. Các phần chuyên sâu về diễn tập trực sự cố, tường lửa Linux/Docker, bảo mật container và chuyển hướng phân tán sẽ học kỹ hơn ở khoá <a href="/courses/incident-response">Incident Response</a>, <a href="/courses/network-security">Network Security</a>, <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> và <a href="/courses/distributed-systems">Distributed Systems</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy nguyên bản mã khởi đầu: <code>node chay/api-gateway-8-4-lab/01-starter-ch8-hardening.mjs</code>. Xác nhận mã thoát <code>1</code>, điểm <code>LAB 8 STARTER SCORE: 1/10</code> và quan sát đủ 9 lỗi từ <code>C2</code> tới <code>C10</code> (<code>drainOk=0/4</code>, <code>liveOk=0/4</code>, <code>oobRollback=503</code>, <code>directBypass=200</code>, <code>traversal=200</code>, <code>lootStatus=200</code>, <code>imdsHits=2</code>, <code>tokenLeaked=true</code>, <code>vaultDownV2=503</code>, <code>rollingOk=4/8</code>).</li>
<li>Chép <code>01-starter-ch8-hardening.mjs</code> sang tệp riêng của bạn rồi tự tay vá theo 3 trụ cột: (a) rút tải HA, failover bị động an toàn, tự quay lui Vòng 0 và khôi phục LKG ngoài băng (<code>C2</code>–<code>C4</code>), (b) chứng thực nội bộ chặn đi vòng, chặn <code>..</code> traversal, xoá header vai trò giả, khoá Admin API, ẩn banner và chặn SSRF/redirect (<code>C5</code>–<code>C7</code>), và (c) Proxy RBAC 4 vai trò + audit JSON sạch + Status API độc lập, linter Vault + xoay khoá gối đầu + <code>stale-while-error</code>, và ghim digest <code>@sha256</code> + nâng cấp cuốn chiếu có smoke test âm tính (<code>C8</code>–<code>C10</code>).</li>
<li>Chạy <code>node chay/api-gateway-8-4-lab/02-reference-ch8-hardening.mjs</code> để xác nhận <code>10/10</code> (mã thoát <code>0</code>), sau đó chạy <code>node chay/api-gateway-8-4-lab/03-live-curl-audit.mjs</code> để soi kết quả <code>curl</code> thật qua cả ba trụ cột Chương 8.</li>
<li>Hoàn thành Mốc dự án 8 trong repo dự án xuyên suốt của bạn (<code>docker-compose.ha-hardened.yml</code>, cập nhật <code>gateway/kong.yml.tmpl</code>, <code>.github/CODEOWNERS</code>, <code>docs/runbook-ch8-incidents-security.md</code>, bản nâng cấp <code>scripts/policy-check.mjs</code>, <code>scripts/security-smoke.mjs</code> và <code>NOTES.md</code>) rồi gắn tag <code>milestone-8</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> tệp starter bạn tự vá in <code>LAB 8 ... SCORE: 10/10</code> không còn dòng <code>[FAIL]</code> với mã thoát <code>0</code>; chạy <code>03-live-curl-audit.mjs</code> xác nhận <code>servedBy=gw-2</code> lúc rút tải, <code>rolledBack=true ring1Touched=false</code>, <code>403 DIRECT_BYPASS_BLOCKED</code>, <code>400 PATH_TRAVERSAL_BLOCKED</code>, <code>forgedRoleSeen:null</code>, <code>403 ADMIN_API_LOCKED</code>, <code>imdsHits=0</code>, RBAC <code>viewer=403</code> so với <code>ci-deployer=200</code> cùng audit JSON sạch, <code>overlap(v1=200, v2=200)</code> + <code>vaultDownStaleCache=200</code> và <code>liveOk=8/8</code> với <code>negSmoke=true</code>; đồng thời repo dự án đã có tag <code>milestone-8</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Correlated failure (Lỗi tương quan)</span><span class="v">Một lỗi dùng chung — như đẩy nhầm cấu hình đồng loạt — đánh sập mọi bản sao HA cùng một thời điểm.</span></div>
  <div class="kv"><span class="k">Graceful draining (Rút tải êm)</span><span class="v">Đổi <code>/status/ready</code> sang <code>503</code> để Edge LB ngừng đưa lưu lượng mới vào node trong khi các lượt đang chạy kịp hoàn tất trước lúc tắt hoặc vá.</span></div>
  <div class="kv"><span class="k">Out-of-Band recovery (Khôi phục ngoài băng)</span><span class="v">Kênh quản trị và quay lui hoàn toàn độc lập với Mặt phẳng dữ liệu công cộng để cổng hỏng không tự khoá kỹ sư ở ngoài.</span></div>
  <div class="kv"><span class="k">Direct backend bypass (Bỏ qua gateway gọi thẳng service)</span><span class="v">Đi thẳng vào service phía sau qua cổng bị hở, bỏ qua sạch xác thực, giới hạn lượt và nhật ký truy cập ở gateway.</span></div>
  <div class="kv"><span class="k">Path normalization confusion (Lệch chuẩn hoá đường dẫn)</span><span class="v">Khác biệt giữa cách gateway khớp chuỗi đường dẫn thô (<code>/api/public/../admin</code>) và cách backend rút gọn nó, tạo lỗ hổng vượt xác thực.</span></div>
  <div class="kv"><span class="k">Gateway SSRF (SSRF xuyên qua gateway)</span><span class="v">Lợi dụng định tuyến upstream động hoặc proxy tự đuổi chuyển hướng để bắt gateway đọc dịch vụ nội bộ hay Cloud IMDS (<code>169.254.169.254</code>) (OWASP API7:2023).</span></div>
  <div class="kv"><span class="k">Proxy-Level RBAC &amp; GitOps RBAC</span><span class="v">Hai cách thực chiến phân quyền quản trị tối thiểu trên <code>kong:3.9</code> OSS, do Admin RBAC tích hợp chỉ có ở bản Kong Enterprise trả phí.</span></div>
  <div class="kv"><span class="k">Overlapping key rotation &amp; stale-while-error</span><span class="v">Phục vụ song song cả khoá <code>v1</code> và <code>v2</code> trong lúc chuyển tiếp kết hợp bộ đệm RAM để sự cố Vault ngắn không gây mất xác thực <code>503</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chạy nhiều node gateway chỉ xoá lỗi đơn tiến trình khi đi kèm rút tải êm <code>/status/ready</code>, failover bị động an toàn (không retry mù lệnh <code>POST</code> không luỹ đẳng), triển khai Vòng 0 có smoke test, ảnh chụp LKG trong RAM và kênh quay lui ngoài băng.</li>
  <li>Backend tuyệt đối không dựa vào mỗi gateway: xoá mục <code>ports:</code> ra host trong Docker (vốn đi vòng qua UFW), cô lập service trong mạng <code>internal: true</code> kèm chứng thực nội bộ, chặn <code>..</code> trước bước khớp route và xoá header danh tính giả từ client trên mọi tuyến.</li>
  <li>Không bao giờ để hở Admin API của Kong — ngay cả ở chế độ DB-less, <code>GET /config</code> làm lộ bí mật cùng sơ đồ mạng còn <code>POST /config</code> ghi đè toàn bộ cấu hình trong RAM; hãy khoá kín (hoặc đặt <code>KONG_ADMIN_LISTEN=off</code>) và tách Status API chỉ đọc cho <code>/status/ready</code> và <code>/metrics</code>.</li>
  <li>Diệt Gateway SSRF (OWASP API7:2023) từ gốc bằng danh sách trắng upstream tĩnh trong Git, khớp <code>Host</code> tường minh, chặn tự đuổi theo chuyển hướng <code>3xx</code> vào mạng nội bộ/<code>169.254.169.254</code> và tường lửa chiều ra.</li>
  <li>Gia cố vận hành Kong 3.9 OSS bằng cách kết hợp GitOps/Proxy-Level RBAC với audit log che token, ép dùng <code>{vault://env/UPPERCASE_VAR}</code> cho trường <code>referenceable = true</code> + mẫu <code>&#36;{VAR}</code> kết xuất bằng <code>envsubst</code> ra <code>tmpfs</code> cho <code>keyauth_credentials[].key</code> + xoay khoá gối đầu + bộ đệm <code>stale-while-error</code>, và ghim digest ảnh <code>@sha256:</code> kèm đủ smoke test dương tính lẫn âm tính bảo mật khi nâng cấp cuốn chiếu.</li>
</ul>

<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu cấu hình chính thức Kong Gateway</span><span class="lc-sub">Tra cứu KONG_ADMIN_LISTEN, KONG_STATUS_LISTEN, KONG_HEADERS, tham chiếu Vault và đối chiếu ranh giới OSS so với bản Enterprise.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway DB-less &amp; Cấu hình khai báo</span><span class="lc-sub">Hiểu cách DB-less lưu cấu hình trong RAM, vì sao POST /config vẫn ghi được và cách GitOps giữ node không trạng thái.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">decK — Công cụ CLI khai báo cho Kong</span><span class="lc-sub">Kiểm tra, đối chiếu và đồng bộ cấu hình Kong an toàn trong pipeline CI thuộc mô hình GitOps RBAC.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Đọc kỹ mục API5:2023 (Phân quyền chức năng hỏng), API7:2023 (SSRF) và API8:2023 (Cấu hình bảo mật sai).</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Báo cáo kỹ thuật chính thức minh hoạ cách thay đổi cấu hình biên không bị chặn và vòng lặp phụ thuộc khoá chết công cụ khôi phục nội bộ.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.5 — Chapter 8 quiz|||8.5 — Kiểm tra Chương 8",
      slug: "api-gateway-8-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 8: xoá điểm chết duy nhất và rút tải êm trên nhiều miền lỗi, chặn cấu hình sai lan toàn hệ bằng Vòng 0 và kênh quay lui ngoài băng (bài học Meta 2021 và cuongthai.com), bịt bỏ qua gateway qua Docker ports/UFW và lệch chuẩn hoá đường dẫn, khoá Admin API bị lộ kể cả ở chế độ DB-less, dập SSRF xuyên qua gateway, ranh giới RBAC và Vault giữa kong:3.9 OSS với Enterprise, xoay khoá gối đầu chịu lỗi Vault, và vá CVE ghim digest cuốn chiếu có kiểm thử dương tính lẫn âm tính.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Quiz</span>
<h2>Chapter 8 quiz: eight real-world outage, attack, and production-hardening scenarios for your API Gateway</h2>
<p class="lead">Eight scenario-based questions covering every teaching lesson in Chapter 8, ordered from eliminating Single Points of Failure (multi-node HA, independent failure domains, graceful draining via <code>/status/ready</code>, correlated bad-config rollouts, Progressive Ring Rollout, Data/Control Plane isolation, and Out-of-Band recovery from the Meta 04/10/2021 and <code>cuongthai.com</code> incidents) to defending against the three gateway attack vectors (network bypass via Docker <code>ports:</code> and path-normalization mismatch, exposed Kong Admin API even in DB-less mode, and Gateway SSRF via dynamic upstreams and auto-followed <code>302</code> redirects) and hardening <code>kong:3.9</code> OSS in production (locking <code>:8001</code>/<code>:8002</code>, Status API <code>:8100</code>, GitOps &amp; Proxy-level RBAC vs. Enterprise boundaries, separating <code>{vault://env/UPPERCASE_VAR}</code> for <code>referenceable = true</code> fields from boot-time <code>envsubst</code>/<code>tmpfs</code> rendering for <code>key-auth</code>, dual-key overlap rotation with DB-less RAM/Vault Agent resilience, and digest-pinned rolling security patches with positive and negative smoke tests). Time limit: 12 minutes — inspect every failure mode, config flag, and attack chain carefully.</p>

<div class="callout ok"><p>Aim for <strong>7/8</strong> before moving to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Lesson 9.1 — API gateway questions in system design interviews</a>. The three misconceptions that cause real production outages and cost points in backend/platform interviews: believing &quot;running 2 Kong containers on one VPS plus <code>deck file validate</code> makes the gateway outage-proof&quot; (ignoring shared failure domains, semantic config bugs pushed fleet-wide, and in-band rollback deadlocks); trusting UFW to hide Docker <code>ports: &quot;3001:3001&quot;</code> / <code>&quot;8001:8001&quot;</code> or assuming Kong DB-less makes an exposed <code>:8001</code> Admin API harmlessly read-only (forgetting <code>GET /config</code> leaks and <code>POST /config</code> full-RAM takeover); and copying Enterprise-only flags like <code>KONG_ENFORCE_RBAC=on</code> onto <code>kong:3.9</code> OSS or patching with <code>kong:latest</code> and checking only <code>GET /health -&gt; 200</code>.</p></div>

<h3>Self-check before you start</h3>
<p>Check these six items honestly before starting the timer. If any line feels fuzzy, spend two minutes reviewing the linked lesson first:</p>
<ul>
  <li>I can explain why a single gateway node is a Single Point of Failure (SPOF), why two containers on the same VPS still share a failure domain alongside hidden SPOFs (a single Edge LB or shared DB/Redis), and how planned restarts use Graceful Draining (<code>/status/ready</code> -&gt; <code>503</code> -&gt; finish in-flight requests) while sudden crashes rely on active health checks plus safe passive failover (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>).</li>
  <li>I know why 5 gateway nodes give 0% protection against a correlated bad-config push and why YAML syntax validation misses semantic bugs (wrong upstream host, flipped <code>strip_path</code>, tiny rate limit), how the 4-stage Progressive Ring Rollout (static/policy gate -&gt; isolated Ring 0 node -&gt; automated smoke test -&gt; phased expansion or instant rollback) stops fleet-wide outages, and why Data Plane LKG snapshots plus Out-of-Band Admin APIs prevent the circular dependency seen in Meta (04/10/2021) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Lesson 8.1</a>).</li>
  <li>I can block both network gateway bypass (removing Docker <code>ports:</code> that bypass UFW via iptables DNAT, placing backends on <code>internal: true</code> networks, and adding mTLS/internal tokens) and logic bypass (rejecting <code>..</code>, <code>%2e</code>, <code>//</code> before route matching, stripping client <code>X-User-*</code> headers on every route including public ones, testing with <code>curl --path-as-is</code>, and enforcing final authorization inside each backend) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a>).</li>
  <li>I know why exposing Kong OSS Admin API (<code>:8001</code>) to the Internet is a full-cluster takeover even in DB-less mode (unauthenticated <code>GET /config</code> leaks keys/topology and <code>POST /config</code> overwrites the entire RAM routing table to drop auth, pivot into internal services, and attach <code>http-log</code> taps), and how to eliminate Gateway SSRF (static declarative upstream allowlists, explicit <code>hosts</code> with <code>preserve_host: false</code>, <code>redirect: &#39;manual&#39;</code> + private/link-local IP blocks, IMDSv2 hop limit = 1, and strict egress firewalls) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Lesson 8.2</a>).</li>
  <li>I can lock down Kong in production (<code>KONG_ADMIN_LISTEN=off</code> in immutable DB-less mode or loopback + SSH/VPN/internal mTLS proxy, <code>KONG_ADMIN_GUI_LISTEN=off</code>, read-only internal Status API on <code>127.0.0.1:8100</code> on host/VM or for in-container <code>healthcheck</code> — or <code>0.0.0.0:8100</code> without mapping <code>ports:</code> when Edge LB/Prometheus runs in another container on a private Docker network, <code>KONG_HEADERS=off</code>, non-root <code>kong</code> user + <code>read_only: true</code> + <code>tmpfs</code> + <code>cap_drop: [ALL]</code>), and I clearly separate Kong Enterprise native Admin RBAC from production <code>kong:3.9</code> OSS designs (GitOps RBAC via <code>CODEOWNERS</code> + CI-only deployer, and internal Proxy-Level RBAC with redacted audit logs) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a>).</li>
  <li>I can keep secrets out of Git, config dumps, logs, and <code>docker inspect</code> on <code>kong:3.9</code> OSS by separating <code>{vault://env/UPPERCASE_VAR}</code> for <code>referenceable = true</code> fields (<code>redis_password</code>, <code>jwt_secrets.secret</code>, <code>certificates.key</code> — matching uppercase env var names) from boot-time <code>envsubst</code> rendering of <code>&#36;{VAR}</code> templates from <code>/run/secrets/*</code> into <code>tmpfs</code> (or Kubernetes Secrets labeled <code>konghq.com/credential: key-auth</code>) for non-referenceable <code>keyauth_credentials[].key</code> (knowing direct remote <code>hcv</code>/<code>aws</code>/<code>gcp</code>/<code>azure</code> backends are Enterprise), rotate keys with zero downtime via a 4-step dual-key overlap, explain why a brief Vault outage does not crash live DB-less traffic (Kong keeps already-loaded secrets in RAM alongside external Vault Agent cached files/tokens, separate from Kong OSS&#39;s <code>env</code> vault which only reads process env vars and has no per-request Vault fetch or <code>stale-while-error</code> option), and ship CVE patches via immutable <code>@sha256:...</code> digest pinning, rolling node drains (or two-phase DB migrations), and BOTH positive (<code>200</code>) and negative (<code>401</code>/<code>403</code>/hidden banner) security smoke tests (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Lesson 8.3</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-4-lab">Lab 8</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two clusters of questions learners miss most often in Chapter 8.</strong> First, confusing <em>hardware redundancy</em> with <em>change safety</em>: learners often pick &quot;add more Kong nodes&quot; or &quot;run <code>deck file validate</code>&quot; as a cure for bad-config outages, forgetting that semantic bugs pass schema checks and take down 100% of nodes simultaneously unless isolated in Ring 0 with live smoke tests — and that placing Admin API rollback behind the public proxy creates a self-lockout deadlock. Second, falling for <em>false security boundaries</em>: assuming UFW blocks Docker <code>ports: &quot;3001:3001&quot;</code> or <code>&quot;8001:8001&quot;</code>, assuming DB-less makes <code>:8001</code> read-only (ignoring <code>POST /config</code>), assuming <code>KONG_ENFORCE_RBAC=on</code> or remote <code>{vault://hcv/...}</code> works in <code>kong:3.9</code> OSS, or assuming <code>GET /health -&gt; 200</code> after pulling <code>kong:latest</code> proves a CVE patch is live and safe.</p></div>

<h3>Chapter 8 map at a glance</h3>
<p>Review the four-stage reliability and security arc of Chapter 8 — the eight quiz questions follow this exact progression:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">8.1 · SPOF &amp; Outages</span>
    <span class="lz-t">HA, Ring 0 &amp; Out-of-Band</span>
    <span class="lz-d">Run 2+ stateless nodes across independent failure domains with <code>/status/ready</code> draining; stop correlated bad-config pushes via Ring 0 + smoke tests; isolate Data Plane (LKG) and Out-of-Band Admin APIs (Meta 04/10/2021 &amp; <code>cuongthai.com</code> lessons).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">8.2 · Three Attacks</span>
    <span class="lz-t">Bypass, Admin API &amp; SSRF</span>
    <span class="lz-d">Close back doors (no Docker <code>ports:</code>, <code>internal: true</code>, mTLS, path/header sanitization), lock down <code>:8001</code> (even DB-less allows <code>GET/POST /config</code>), and kill Gateway SSRF (static allowlists, <code>redirect: &#39;manual&#39;</code>, IMDSv2, egress firewall).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">8.3 · Production Hardening</span>
    <span class="lz-t">RBAC, Vault &amp; CVE Patching</span>
    <span class="lz-d">Turn off Admin/Manager or gate behind SSH/mTLS + internal Status API <code>:8100</code> (<code>127.0.0.1</code> on host/in-container check; <code>0.0.0.0</code> without <code>ports:</code> across private containers); apply GitOps/Proxy RBAC on OSS; split <code>{vault://env/UPPERCASE_VAR}</code> (<code>referenceable = true</code>) from <code>envsubst</code>/<code>tmpfs</code> (<code>key-auth</code>) + dual-key overlap + DB-less RAM/Vault Agent resilience; patch with <code>@sha256:...</code> digests, rolling drains, and positive + negative smoke tests.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">8.4 · Lab 8 &amp; M8</span>
    <span class="lz-t">Hardened LabFlow Gate</span>
    <span class="lz-d">Combine HA draining, Ring 0 smoke tests, bypass/SSRF blocks, redacted audit logging, Vault rotation, and digest-pinned rolling upgrades into a verifiable Milestone 8 security checklist.</span>
  </div>
</div>

<h3>Defense-in-depth checklist: five layers before going live</h3>
<p>Keep these five production gates clear before starting the timer — several quiz distractors leave one critical layer wide open:</p>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Availability &amp; Safe Rollout</div>
      <div class="lz-nsub">2+ gateway nodes across independent failure domains + Edge LB checking <code>/status/ready</code> + Ring 0 smoke tests before fleet push + Data Plane LKG snapshots independent of Control Plane.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Zero Back Doors &amp; Clean Routing</div>
      <div class="lz-nsub">No public backend <code>ports:</code> (Docker bypasses UFW), <code>internal: true</code> networks + mTLS/internal tokens, reject <code>..</code>/<code>%2e</code>/<code>//</code> before matching, strip client <code>X-User-*</code> on every route, and keep backend authorization.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Locked Control Plane &amp; OSS RBAC</div>
      <div class="lz-nsub"><code>KONG_ADMIN_LISTEN=off</code> (or <code>127.0.0.1:8001</code> via Out-of-Band SSH/VPN/mTLS proxy), <code>KONG_ADMIN_GUI_LISTEN=off</code>, Status API on <code>127.0.0.1:8100</code> (host/VM or in-container <code>healthcheck</code>) or <code>0.0.0.0:8100</code> without mapping <code>ports:</code> (when Edge LB/Prometheus runs in another container on a private Docker network), GitOps <code>CODEOWNERS</code> + individual machine/human identities with audit trails.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">No Gateway SSRF &amp; Strict Egress</div>
      <div class="lz-nsub">Static declarative upstreams in Git, explicit <code>hosts</code> + <code>preserve_host: false</code>, <code>redirect: &#39;manual&#39;</code> with loopback/link-local/RFC1918 blocks, IMDSv2 hop limit = 1, and egress firewall allowlisting backend ports only.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Vault Secrets &amp; Digest-Pinned Patching</div>
      <div class="lz-nsub"><code>{vault://env/UPPERCASE_VAR}</code> for <code>referenceable = true</code> fields (<code>redis_password</code>, <code>jwt_secrets.secret</code>, <code>certificates.key</code>) + boot-time <code>envsubst</code> of <code>&#36;{VAR}</code> from <code>/run/secrets/*</code> into <code>tmpfs</code> (or K8s Secret <code>konghq.com/credential: key-auth</code>) for non-referenceable <code>keyauth_credentials[].key</code>, separated by <code>dev/staging/prod</code>, redacted logs, dual-key overlap rotation, DB-less RAM + external Vault Agent cache/files surviving brief Vault outages (separate from Kong OSS <code>env</code> vault), immutable <code>@sha256:...</code> digests, <code>KONG_HEADERS=off</code>, and positive + negative smoke tests on every rolling upgrade.</div>
    </div>
  </div>
</div>

<p>Once you score 7/8 or higher, move straight to <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Lesson 9.1 — API gateway questions in system design interviews</a> to turn everything you learned across Chapters 0–8 into crisp 5-minute whiteboard diagrams and interview answers.</p>

<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4 outage</span><span class="lc-sub">Official postmortem behind the lessons on fleet-wide maintenance blasts, auditing-tool bugs, BGP withdrawal, and Out-of-Band recovery.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Official taxonomy covering API5 (Broken Function Level Authorization), API7 (Server Side Request Forgery), and API8 (Security Misconfiguration).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — Configuration Reference</span><span class="lc-sub">Official reference for admin_listen, admin_gui_listen, status_listen, headers, and hardening environment variables (cross-check against kong:3.9 OSS).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Kong Gateway — DB-less Mode &amp; Declarative Configuration</span><span class="lc-sub">Official guide to stateless in-memory Data Planes, why DB-less Admin API still exposes GET and POST /config if unlocked, and immutable deployments.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Kong decK — Declarative Configuration &amp; GitOps</span><span class="lc-sub">Official CLI documentation for validating, diffing, and syncing Kong configs inside CI pipelines with team-scoped GitOps RBAC.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Kiểm tra</span>
<h2>Kiểm tra Chương 8: tám tình huống sự cố thật, tấn công và gia cố API Gateway trên production</h2>
<p class="lead">Tám câu trắc nghiệm tình huống phủ trọn mọi bài dạy của Chương 8, đi đúng thứ tự từ triệt tiêu điểm chết duy nhất (cụm nhiều node HA, miền lỗi độc lập, rút tải êm qua <code>/status/ready</code>, cấu hình sai lan toàn hệ, triển khai theo vòng Ring 0, tách Data Plane khỏi Control Plane và kênh cứu hộ ngoài băng từ vụ Meta 04/10/2021 cùng nhật ký <code>cuongthai.com</code>) tới phòng thủ trước ba hướng tấn công đặc thù ở cổng vào (bỏ qua gateway qua Docker <code>ports:</code> đi vòng UFW và lệch chuẩn hoá đường dẫn, Admin API <code>:8001</code> bị lộ kể cả ở chế độ DB-less, và SSRF xuyên qua gateway qua upstream động cùng chuyển hướng <code>302</code>) và gia cố <code>kong:3.9</code> OSS trên production (khoá <code>:8001</code>/<code>:8002</code>, Status API <code>:8100</code>, ranh giới RBAC bản OSS so với Enterprise bằng GitOps &amp; Proxy nội bộ, tách <code>{vault://env/UPPERCASE_VAR}</code> cho trường <code>referenceable = true</code> với render <code>envsubst</code>/<code>tmpfs</code> lúc khởi chạy cho <code>key-auth</code>, xoay khoá gối đầu kèm sức chịu lỗi khi Vault sập ngắn hạn nhờ RAM DB-less/Vault Agent, và vá CVE ghim digest <code>@sha256:...</code> cuốn chiếu có đủ kiểm thử dương tính lẫn âm tính). Thời gian làm bài 12 phút — hãy soi kỹ từng cơ chế hỏng, cấu hình và chuỗi tấn công trước khi chọn.</p>

<div class="callout ok"><p>Mục tiêu đạt <strong>7/8</strong> trước khi bước sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Bài 9.1 — Câu hỏi về API Gateway trong phỏng vấn System Design</a>. Ba ngộ nhận hay gây sập thật trên production và dễ mất điểm phỏng vấn backend/platform nhất: tưởng rằng &quot;chạy 2 container Kong trên 1 VPS cộng thêm <code>deck file validate</code> là hết sạch nguy cơ sập web&quot; (quên miền lỗi chung, lỗi nghiệp vụ lọt qua YAML schema lan đồng loạt cả cụm, và vòng lặp tự khoá đường quay lui); tin tường lửa UFW chặn được Docker <code>ports: &quot;3001:3001&quot;</code> / <code>&quot;8001:8001&quot;</code> hoặc tưởng DB-less khiến Admin API <code>:8001</code> bị lộ trở thành chỉ đọc vô hại (quên lộ khoá qua <code>GET /config</code> và chiếm trọn RAM qua <code>POST /config</code>); và chép biến bản trả phí như <code>KONG_ENFORCE_RBAC=on</code> vào <code>kong:3.9</code> OSS hoặc vá lỗi bằng <code>kong:latest</code> rồi chỉ gọi <code>GET /health -&gt; 200</code>.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Đọc nhanh sáu gạch đầu dòng dưới đây trước khi bấm giờ. Dòng nào bạn thấy còn lơ mơ thì mở lại bài tương ứng xem 2 phút rồi hãy làm:</p>
<ul>
  <li>Tôi giải thích được vì sao một node gateway đơn lẻ là điểm chết duy nhất (SPOF), vì sao hai container đặt trên cùng một VPS vẫn chung miền lỗi bên cạnh các SPOF ẩn (1 Edge LB duy nhất hoặc CSDL/Redis chung), và phân biệt cách khởi động lại có kế hoạch dùng rút tải êm (Graceful Draining: <code>/status/ready</code> -&gt; <code>503</code> -&gt; xong request đang chạy dở) với sập đột ngột dựa vào kiểm tra chủ động cộng chuyển hướng bị động an toàn (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>).</li>
  <li>Tôi hiểu vì sao 5 node gateway cho 0% bảo vệ trước lỗi tương quan khi đẩy cấu hình sai toàn hệ và vì sao kiểm tra cú pháp YAML không bắt được lỗi nghiệp vụ (sai host upstream, lật nhầm <code>strip_path</code>, gõ nhầm rate limit), nắm vững quy trình 4 chặng triển khai theo vòng (cổng kiểm tĩnh/chính sách -&gt; Vòng 0 cô lập 1 node -&gt; smoke test tự động -&gt; mở rộng từng đợt hoặc tự quay lui), và biết tách Data Plane (ảnh chụp LKG trong RAM) cùng Admin API ngoài băng để tránh vòng lặp phụ thuộc như vụ Meta 04/10/2021 (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-1-diem-chet">Bài 8.1</a>).</li>
  <li>Tôi biết bịt cả hai đường bỏ qua gateway: đường mạng (xoá Docker <code>ports:</code> vốn chèn iptables DNAT đi vòng qua UFW, đưa backend vào mạng <code>internal: true</code>, ghép mTLS/token nội bộ) và đường logic (chặn <code>..</code>, <code>%2e</code>, <code>//</code> trước khi khớp route, xoá sạch header <code>X-User-*</code> từ client trên mọi route kể cả route công khai, kiểm thử bằng <code>curl --path-as-is</code>, và giữ kiểm quyền cuối trong backend) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a>).</li>
  <li>Tôi hiểu vì sao để lộ Admin API của Kong OSS (<code>:8001</code>) ra Internet là mất toàn quyền hệ thống kể cả ở chế độ DB-less (<code>GET /config</code> không cần mật khẩu lộ khoá và hạ tầng, còn <code>POST /config</code> ghi đè toàn bộ RAM để gỡ auth, mở lối SSRF vào service nội bộ và gắn <code>http-log</code> nghe lén), đồng thời biết dập tắt SSRF xuyên qua gateway (danh sách trắng upstream tĩnh trong Git, khớp <code>hosts</code> + <code>preserve_host: false</code>, <code>redirect: &#39;manual&#39;</code> kèm chặn IP nội bộ/link-local, IMDSv2 hop limit = 1 và tường lửa chiều ra) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-2-tan-cong">Bài 8.2</a>).</li>
  <li>Tôi biết khoá Kong chuẩn production (<code>KONG_ADMIN_LISTEN=off</code> ở DB-less bất biến hoặc <code>127.0.0.1:8001</code> qua đường hầm SSH/VPN/proxy mTLS nội bộ, tắt <code>KONG_ADMIN_GUI_LISTEN=off</code>, mở Status API chỉ đọc nội bộ <code>127.0.0.1:8100</code> khi chạy trên host/VM hoặc chỉ <code>healthcheck</code> nội bộ trong container — còn khi Edge LB/Prometheus chạy ở container khác trên mạng riêng thì bind <code>0.0.0.0:8100</code> và tuyệt đối không ánh xạ <code>ports:</code> ra ngoài, ẩn phiên bản <code>KONG_HEADERS=off</code>, siết container non-root <code>kong</code> + <code>read_only: true</code> + <code>tmpfs</code> + <code>cap_drop: [ALL]</code>), và tách rạch ròi Admin RBAC tích hợp của Kong Enterprise với hai cách làm thực chiến trên <code>kong:3.9</code> OSS (GitOps RBAC qua <code>CODEOWNERS</code> + chỉ CI ghi, và Proxy-Level RBAC nội bộ có audit log che bí mật) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a>).</li>
  <li>Tôi biết giữ bí mật khỏi Git, bản xuất cấu hình, log và <code>docker inspect</code> trên <code>kong:3.9</code> OSS bằng cách phân tách rõ <code>{vault://env/UPPERCASE_VAR}</code> cho các trường <code>referenceable = true</code> (<code>redis_password</code>, <code>jwt_secrets.secret</code>, <code>certificates.key</code> — viết HOA khớp tên biến môi trường) với bước render mẫu <code>&#36;{VAR}</code> bằng <code>envsubst</code> từ <code>/run/secrets/*</code> ra <code>tmpfs</code> (hoặc K8s Secret <code>konghq.com/credential: key-auth</code>) lúc khởi chạy cho <code>keyauth_credentials[].key</code> vốn không <code>referenceable</code> (hiểu rõ các backend từ xa trực tiếp <code>hcv</code>/<code>aws</code>/<code>gcp</code>/<code>azure</code> là bản Enterprise), xoay khoá không gián đoạn bằng cửa sổ gối đầu 4 bước, giải thích được vì sao Vault sập ngắn hạn không làm chết lưu lượng đang chạy (Kong DB-less giữ sẵn bí mật đã nạp trong RAM cùng bản đệm/tệp do Vault Agent ngoài cấp — tách khỏi cơ chế <code>{vault://env/...}</code> của Kong OSS vốn chỉ đọc biến môi trường sẵn có chứ không tự gọi Vault từ xa hay có cấu hình <code>stale-while-error</code>), và vá CVE an toàn bằng ghim digest bất biến <code>@sha256:...</code>, nâng cấp cuốn chiếu rút tải từng node (hoặc migration hai pha ở chế độ DB) kèm CẢ smoke test dương tính (<code>200</code>) lẫn âm tính (<code>401</code>/<code>403</code>/ẩn banner) (<a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-3-bao-mat-admin">Bài 8.3</a> &amp; <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-8-4-lab">Lab 8</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai nhóm câu người học Chương 8 hay chọn nhầm nhất.</strong> Thứ nhất, đánh đồng <em>dự phòng phần cứng</em> với <em>an toàn thay đổi</em>: nhiều bạn chọn &quot;thêm node Kong&quot; hay &quot;chạy <code>deck file validate</code>&quot; để chống sập do cấu hình sai, mà quên rằng lỗi nghiệp vụ đi lọt kiểm tra schema và đánh sập 100% node cùng một giây nếu không cô lập Vòng 0 kèm smoke test thật — và đặt đường quay lui Admin API xuyên qua cổng proxy công khai sẽ tạo vòng lặp tự khoá mình bên ngoài. Thứ hai, tin nhầm <em>hàng rào bảo vệ giả</em>: tưởng UFW chặn được Docker <code>ports: &quot;3001:3001&quot;</code> hay <code>&quot;8001:8001&quot;</code>, tưởng DB-less biến <code>:8001</code> thành chỉ đọc vô hại (quên <code>POST /config</code>), tưởng <code>KONG_ENFORCE_RBAC=on</code> hay <code>{vault://hcv/...}</code> chạy được trên <code>kong:3.9</code> OSS, hoặc tưởng kéo <code>kong:latest</code> rồi thấy <code>GET /health -&gt; 200</code> là bản vá CVE đã đóng lỗ hổng an toàn.</p></div>

<h3>Ôn nhanh mạch Chương 8</h3>
<p>Nhìn lại bốn chặng chịu lỗi, nhận diện tấn công và gia cố thực chiến của Chương 8 — tám câu kiểm tra sẽ đi lần lượt theo đúng mạch này:</p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">8.1 · SPOF &amp; Sự cố</span>
    <span class="lz-t">HA, Vòng 0 &amp; Ngoài băng</span>
    <span class="lz-d">Chạy 2+ node không trạng thái trên miền lỗi độc lập với rút tải <code>/status/ready</code>; chặn cấu hình sai lan toàn hệ bằng Vòng 0 + smoke test; tách Data Plane (LKG) và Admin API ngoài băng (bài học Meta 04/10/2021 &amp; <code>cuongthai.com</code>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">8.2 · Ba hướng tấn công</span>
    <span class="lz-t">Đi vòng, Admin API &amp; SSRF</span>
    <span class="lz-d">Bịt cửa sau (xoá Docker <code>ports:</code>, mạng <code>internal: true</code>, mTLS, làm sạch đường dẫn/header), khoá <code>:8001</code> (DB-less vẫn hở <code>GET/POST /config</code>), và dập Gateway SSRF (upstream tĩnh, <code>redirect: &#39;manual&#39;</code>, IMDSv2, tường lửa chiều ra).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">8.3 · Gia cố production</span>
    <span class="lz-t">RBAC, Vault &amp; Vá CVE</span>
    <span class="lz-d">Tắt Admin/Manager hoặc khoá sau SSH/mTLS + Status API nội bộ <code>:8100</code> (<code>127.0.0.1</code> trên host/nội bộ container; <code>0.0.0.0</code> không mở <code>ports:</code> khi gọi liên container mạng riêng); làm GitOps/Proxy RBAC trên OSS; tách <code>{vault://env/UPPERCASE_VAR}</code> (<code>referenceable = true</code>) với <code>envsubst</code>/<code>tmpfs</code> (<code>key-auth</code>) + xoay khoá gối đầu + chịu lỗi Vault nhờ RAM DB-less/Vault Agent; vá ghim <code>@sha256:...</code> cuốn chiếu có đủ kiểm thử dương tính lẫn âm tính.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">8.4 · Lab 8 &amp; Mốc 8</span>
    <span class="lz-t">Cổng LabFlow đã gia cố</span>
    <span class="lz-d">Gom trọn rút tải HA, smoke test Vòng 0, chặn bypass/SSRF, audit log che bí mật, xoay khoá Vault và vá cuốn chiếu ghim digest thành danh sách kiểm chứng nộp được cho Mốc 8.</span>
  </div>
</div>

<h3>Bảng nhớ nhanh 5 chốt chặn trước khi lên production</h3>
<p>Chốt chắc năm lớp phòng thủ nhiều tầng này trước khi bấm giờ — nhiều phương án bẫy cố tình bỏ hở đúng một chốt sống còn:</p>
<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Sẵn sàng cao &amp; Đẩy cấu hình an toàn</div>
      <div class="lz-nsub">Từ 2 node gateway trở lên trên miền lỗi độc lập + Edge LB kiểm <code>/status/ready</code> + smoke test Vòng 0 trước khi mở rộng + ảnh chụp LKG ở Data Plane độc lập với Control Plane.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Không cửa sau &amp; Định tuyến sạch</div>
      <div class="lz-nsub">Không mở <code>ports:</code> công khai cho backend (Docker đi vòng UFW), mạng <code>internal: true</code> + mTLS/token nội bộ, chặn <code>..</code>/<code>%2e</code>/<code>//</code> trước khi khớp route, xoá <code>X-User-*</code> từ client ở mọi route, và giữ phân quyền tại backend.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Khoá Mặt phẳng điều khiển &amp; RBAC trên OSS</div>
      <div class="lz-nsub"><code>KONG_ADMIN_LISTEN=off</code> (hoặc <code>127.0.0.1:8001</code> qua SSH/VPN/proxy mTLS ngoài băng), tắt <code>KONG_ADMIN_GUI_LISTEN=off</code>, Status API <code>127.0.0.1:8100</code> (khi chạy trên host/VM hoặc chỉ <code>healthcheck</code> nội bộ container) hoặc <code>0.0.0.0:8100</code> tuyệt đối không ánh xạ <code>ports:</code> (khi Edge LB/Prometheus ở container khác trên mạng riêng), GitOps <code>CODEOWNERS</code> + danh tính riêng từng người/bot kèm audit log.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Dập SSRF cổng vào &amp; Siết chiều ra</div>
      <div class="lz-nsub">Danh sách trắng upstream tĩnh trong Git, khớp <code>hosts</code> tường minh + <code>preserve_host: false</code>, <code>redirect: &#39;manual&#39;</code> kèm chặn loopback/link-local/RFC1918, IMDSv2 hop limit = 1, và tường lửa chiều ra chỉ mở đúng cổng backend.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">5</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Bí mật Vault &amp; Vá lỗi ghim digest</div>
      <div class="lz-nsub"><code>{vault://env/UPPERCASE_VAR}</code> cho trường <code>referenceable = true</code> (<code>redis_password</code>, <code>jwt_secrets.secret</code>, <code>certificates.key</code>) + render mẫu <code>&#36;{VAR}</code> bằng <code>envsubst</code> từ <code>/run/secrets/*</code> ra <code>tmpfs</code> (hoặc K8s Secret <code>konghq.com/credential: key-auth</code>) lúc khởi chạy cho <code>keyauth_credentials[].key</code> không <code>referenceable</code>, tách cứng <code>dev/staging/prod</code>, che bí mật trong log, xoay khoá gối đầu, Kong DB-less giữ bí mật đã nạp trong RAM + bản đệm/tệp Vault Agent ngoài giúp chịu Vault sập ngắn hạn (tách khỏi <code>env</code> vault của Kong OSS), ghim digest <code>@sha256:...</code>, tắt <code>KONG_HEADERS=off</code>, và chạy cả smoke test dương tính lẫn âm tính khi vá cuốn chiếu.</div>
    </div>
  </div>
</div>

<p>Làm xong và đạt từ 7/8 trở lên, bạn sẵn sàng bước thẳng sang <a href="/courses/api-gateway/learn?lessonSlug=api-gateway-9-1-phong-van">Bài 9.1 — Câu hỏi về API Gateway trong phỏng vấn System Design</a> để biến toàn bộ kiến thức Chương 0–8 thành sơ đồ vẽ tay trong 5 phút và câu trả lời phỏng vấn sắc bén.</p>

<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Bản phân tích chính thức phía sau bài học về lệnh bảo trì lan toàn hệ, lỗi công cụ kiểm duyệt, tự rút BGP và khôi phục qua kênh ngoài băng.</span></span>
</a>
<a class="link-card" href="https://api-security.owasp.org/editions/2023/en/0x11-t10" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 (2023)</span><span class="lc-sub">Chuẩn phân loại chính thức cho API5 (Lỗi phân quyền mức chức năng), API7 (Giả mạo yêu cầu phía máy chủ — SSRF) và API8 (Cấu hình bảo mật sai).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kong Gateway — Tham chiếu cấu hình (Configuration)</span><span class="lc-sub">Tài liệu chính thức cho admin_listen, admin_gui_listen, status_listen, headers và các biến môi trường gia cố (đối chiếu ghi chú phiên bản với kong:3.9 OSS).</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/gateway/db-less-mode/" target="_blank" rel="noopener">
  <span class="lc-ico">🦍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kong Gateway — Chế độ DB-less và cấu hình khai báo</span><span class="lc-sub">Hướng dẫn chạy Data Plane không trạng thái trong RAM, lý do Admin API DB-less vẫn hở GET và POST /config nếu không khoá, và mô hình triển khai bất biến.</span></span>
</a>
<a class="link-card" href="https://developer.konghq.com/deck/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kong decK — Cấu hình khai báo &amp; GitOps</span><span class="lc-sub">Tài liệu CLI chính thức để kiểm tra, so sánh và đồng bộ cấu hình Kong trong pipeline CI theo mô hình GitOps RBAC chia theo đội.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A startup puts two kong:3.9 containers on the SAME 6 GB VPS behind a single unmanaged load balancer, sharing one single-node PostgreSQL database for Kong config. During a planned Kong upgrade, an engineer runs docker stop -t 0 on gw-1 while live checkout requests are mid-flight, causing instant client drops. A teammate claims: 'Running 2 Kong containers with restart: always already eliminates every Single Point of Failure.' Which assessment is accurate?|||Một startup đặt hai container kong:3.9 trên CÙNG một VPS 6 GB sau một bộ cân bằng tải đơn lẻ không dự phòng, dùng chung một nút PostgreSQL duy nhất cho cấu hình Kong. Lúc nâng cấp Kong có kế hoạch, một kỹ sư chạy thẳng docker stop -t 0 lên gw-1 khi các request đang xử lý dở khiến khách hàng bị rớt lỗi ngay lập tức. Một đồng đội bảo: 'Chạy 2 container Kong kèm restart: always là đã hết sạch điểm chết duy nhất rồi.' Nhận định nào chính xác?",
            "options": [
              "Two Kong containers with restart: always on one VPS already achieve true High Availability because Docker restarts a crashed container fast enough that clients never see 502 or ECONNREFUSED, and hard-stopping gw-1 is safe since the LB retries every failed POST automatically|||Hai container Kong kèm restart: always trên một VPS đã đạt High Availability thật vì Docker khởi động lại container nhanh tới mức khách không bao giờ thấy 502 hay ECONNREFUSED, và dừng đột ngột gw-1 là an toàn vì LB tự retry mọi lệnh POST bị lỗi",
              "True HA only requires adding a third Kong container on the same VPS and disabling /status/ready health checks so the Edge LB keeps sending traffic continuously to all three containers during upgrades without pausing to wait for in-flight requests|||HA thật chỉ cần thêm container Kong thứ ba trên cùng VPS đó và tắt kiểm tra sức khoẻ /status/ready để Edge LB tiếp tục đổ tải đều vào cả ba container suốt lúc nâng cấp mà không phải dừng chờ các request đang chạy dở",
              "Two containers on one VPS only cover single-process crashes — the VPS itself, the single LB, and the single DB remain hidden SPOFs; true HA needs 2+ stateless nodes across independent failure domains (VMs/AZs) plus Graceful Draining (/status/ready -> 503 -> finish in-flight) on planned restarts|||Hai container trên một VPS chỉ chống chết tiến trình đơn lẻ — bản thân VPS, LB đơn và DB đơn vẫn là SPOF ẩn; HA thật cần từ 2 node không trạng thái trên các miền lỗi độc lập (VM/AZ) kèm rút tải êm (/status/ready -> 503 -> xong request dở) khi khởi động lại có kế hoạch",
              "Planned upgrades cannot avoid dropping in-flight requests on any gateway, so teams should take a 5-minute maintenance window for every Kong restart while keeping Kong in single-node DB mode because stateless DB-less nodes cannot serve behind an Edge LB|||Nâng cấp có kế hoạch không thể tránh rớt request đang chạy dở trên bất kỳ gateway nào, nên các đội bắt buộc đặt cửa sổ bảo trì 5 phút mỗi lần khởi động lại Kong và giữ chế độ 1 node DB vì node DB-less không trạng thái không chạy được sau Edge LB"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Placing 2 Kong containers on ONE VPS only protects against a single container crash or lets you swap containers locally — the host VPS (disk full, OOM, hardware reboot), the single unmanaged Edge LB, and the single shared PostgreSQL DB are all hidden Single Points of Failure! True High Availability requires at least 2 stateless gateway nodes across independent failure domains (separate VMs/physical hosts/Availability Zones) behind a redundant Edge LB, with no single-DB bottleneck on the hot path (Kong DB-less or Hybrid Data Plane — making D false). (2) Docker's restart: always still leaves seconds of 502/ECONNREFUSED outages (and fails completely in crash loops), and blindly retrying non-idempotent POST writes on disconnect causes duplicate charges/bookings (making A doubly wrong). (3) For planned restarts, Graceful Draining is mandatory: flip /status/ready from 200 to 503 so the Edge LB stops sending NEW requests while gw-1 finishes in-flight work, then exit cleanly with zero dropped calls (disabling /status/ready in B guarantees dropped requests!). A is the most tempting trap because developers often equate '2 containers + restart: always' with full HA while overlooking shared host failure domains and abrupt container termination.|||C đúng: (1) Đặt 2 container Kong trên CÙNG một VPS chỉ chống được sập tiến trình đơn lẻ hoặc tráo container cục bộ — bản thân chiếc VPS (đầy đĩa, OOM, máy chủ vật lý reboot), chiếc Edge LB đơn lẻ và cụm PostgreSQL duy nhất vẫn là các điểm chết duy nhất (SPOF) ẩn giấu! High Availability thật đòi hỏi tối thiểu 2 node gateway không trạng thái nằm trên các miền lỗi độc lập (VM/máy vật lý/AZ khác nhau) đứng sau Edge LB dự phòng và không phụ thuộc 1 CSDL trên đường chạy nóng (Kong DB-less hoặc Hybrid Data Plane — khiến D sai). (2) restart: always của Docker vẫn gây đứt dịch vụ nhiều giây với lỗi 502/ECONNREFUSED (và bó tay khi crash-loop), còn tự động retry mù lệnh ghi POST không luỹ đẳng khi đứt kết nối có thể gây trừ tiền/đặt lịch trùng (khiến A sai kép). (3) Với khởi động lại có kế hoạch, bắt buộc rút tải êm (Graceful Draining): chuyển /status/ready từ 200 sang 503 để Edge LB ngừng đổ request MỚI trong khi gw-1 xử lý nốt request đang chạy dở rồi mới thoát, không rơi một request nào (tắt /status/ready như B chắc chắn làm rơi request!). A là bẫy dễ nhầm nhất vì nhiều người đánh đồng '2 container + restart: always' với HA hoàn chỉnh mà quên miền lỗi chung và việc tắt ngang container."
          },
          {
            "question": "An engineering team runs 5 kong:3.9 DB-less nodes across 3 Availability Zones. A PR updates kong.yml with a typo in an upstream host (bookings-v2 instead of bookings-svc) and flips strip_path on a key route. CI runs deck file validate — it passes green — and then a bash for-loop pushes POST /config to all 5 nodes at once, immediately turning 100% of production traffic into 502/404. Worse, the team routed Kong's Admin API and CI rollback webhook THROUGH the public :8000 proxy, so rollback requests fail with 503 (mirroring the circular-dependency lesson from Meta's 04/10/2021 outage). What prevents this entire chain?|||Một đội kỹ sư chạy 5 node kong:3.9 DB-less trải đều trên 3 Availability Zone. Một PR cập nhật kong.yml bị gõ nhầm tên host upstream (bookings-v2 thay vì bookings-svc) và lật nhầm strip_path ở một route cốt lõi. CI chạy deck file validate báo xanh rì, rồi vòng lặp bash for đẩy POST /config đồng loạt lên cả 5 node cùng một giây, lập tức biến 100% lưu lượng production thành 502/404. Tệ hơn, đội đã cho Admin API của Kong và webhook quay lui của CI đi XUYÊN QUA chính cổng proxy công khai :8000, nên lệnh quay lui dính ngay lỗi 503 (đúng bài học vòng lặp phụ thuộc từ sự cố Meta 04/10/2021). Kiến trúc nào chặn trọn chuỗi sự cố này?",
            "options": [
              "Use a 4-stage Progressive Ring Rollout (static/policy checks + staging -> isolate 1 Ring 0 node -> automated live smoke tests catching 404/502 -> phased expansion or auto-rollback), keep Data Plane LKG snapshots in RAM, and run Admin API/rollback strictly Out-of-Band|||Dùng quy trình 4 chặng triển khai theo vòng (kiểm tĩnh/chính sách + staging -> cô lập 1 node Vòng 0 -> smoke test sống bắt 404/502 -> mở rộng từng đợt hoặc tự quay lui), giữ ảnh chụp LKG trong RAM ở Data Plane, và đặt Admin API/kênh quay lui hoàn toàn ngoài băng (Out-of-Band)",
              "Add 5 more Kong nodes across 2 extra Availability Zones (10 nodes total) and run deck file validate twice in CI so YAML schema checks catch misspelled upstream hostnames and flipped strip_path flags before the bash for-loop pushes to all 10 nodes|||Thêm 5 node Kong nữa trên 2 Availability Zone (tổng 10 node) và chạy deck file validate hai lần trong CI để bước kiểm tra schema YAML bắt được lỗi gõ nhầm tên host upstream cùng cờ strip_path trước khi vòng lặp đẩy lên cả 10 node",
              "Switch all 5 nodes from DB-less to a single shared PostgreSQL database so deck gateway sync writes the new config in one central transaction, automatically preventing bad route changes from reaching all 5 gateway nodes at the same time|||Chuyển cả 5 node từ DB-less sang một cụm PostgreSQL dùng chung để deck gateway sync ghi cấu hình mới trong một giao dịch trung tâm, tự động ngăn cấu hình route sai lan tới cả 5 node gateway cùng lúc",
              "Keep pushing POST /config to all 5 nodes simultaneously for speed, and route the Admin API through the public :8000 proxy with a higher rate limit so CI rollback webhooks always receive priority even if the public routing table is broken|||Tiếp tục đẩy POST /config đồng loạt lên cả 5 node cho nhanh, và giữ Admin API đi qua cổng proxy công khai :8000 với hạn mức rate limit cao hơn để webhook quay lui của CI luôn được ưu tiên kể cả khi bảng route công khai đã hỏng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) Multi-node redundancy (5 or 10 nodes in B) protects against independent hardware failures, NOT correlated failures like pushing the exact same broken config to every node! Static YAML schema checks (deck file validate) only verify syntax/types — they CANNOT know that bookings-v2 does not exist in production DNS or that flipping strip_path causes 404s (the same 'green build != working prod' lesson from cuongthai.com's 18/08/2026 502 and 02/07/2026 missing-route 404 incidents). (2) Putting all 5 nodes on one shared PostgreSQL DB (C) actually propagates a bad deck gateway sync to every node almost simultaneously, making the blast radius just as bad! (3) The proven safeguard is a 4-stage Progressive Ring Rollout: static/policy checks + staging -> isolate ONE Ring 0 node (gw-1) -> run automated live smoke tests checking 200/401 and zero unexpected 404/502 -> auto-rollback on red before touching gw-2..5. (4) Finally, never put Admin API or rollback tools behind the public :8000 proxy (a higher rate limit in D cannot save a broken route table!): isolate Control Plane / Admin API on an Out-of-Band management channel so you can ALWAYS roll back — the exact operational lesson from Meta's 04/10/2021 outage. B is the most tempting trap because engineers frequently believe adding more nodes or stricter YAML schema validation catches semantic routing bugs.|||A đúng: (1) Dự phòng nhiều node (5 hay 10 node như B) chỉ chống lỗi phần cứng độc lập, cho 0% bảo vệ trước lỗi tương quan (correlated failure) khi đẩy cùng một cấu hình sai lên toàn cụm! Kiểm tra tĩnh YAML schema (deck file validate) chỉ kiểm cú pháp/kiểu dữ liệu — KHÔNG THỂ biết bookings-v2 không tồn tại trên DNS thật hay lật strip_path gây 404 (đúng bài học 'build xanh không có nghĩa là chạy được' từ sự cố 502 ngày 18/08/2026 và thiếu route 404 ngày 02/07/2026 trên cuongthai.com). (2) Cho cả 5 node dùng chung một PostgreSQL (C) thực chất còn đẩy lỗi từ deck gateway sync lan tới mọi node gần như tức thì, bán kính thiệt hại y hệt! (3) Lá chắn chuẩn là quy trình 4 chặng triển khai theo vòng: kiểm tĩnh/chính sách + staging -> cô lập ĐÚNG 1 node Vòng 0 (gw-1) -> chạy smoke test sống kiểm 200/401 và không có 404/502 -> tự quay lui ngay nếu đỏ trước khi chạm vào gw-2..5. (4) Cuối cùng, tuyệt đối không đặt Admin API hay kênh quay lui xuyên qua cổng proxy công khai :8000 (nâng rate limit ở D vô nghĩa khi bảng route đã gãy!): phải đặt Control Plane / Admin API trên kênh quản trị ngoài băng (Out-of-Band) để LUÔN quay lui được — đúng bài học xương máu từ vụ Meta 04/10/2021. B là bẫy dễ nhầm nhất vì nhiều người tin rằng cứ thêm nhiều node và kiểm YAML kỹ là bắt được lỗi nghiệp vụ."
          },
          {
            "question": "A LabFlow team puts kong:3.9 (with key-auth and rate-limiting) in front of a Spring Boot Bookings service on a VPS where UFW allows only ports 80 and 443. Two security bugs surface during testing: (1) docker-compose.yml still contains ports: [\"3001:3001\"] left over from Postman debugging, letting an attacker hit http://<vps-ip>:3001/api/admin/bookings with a forged X-User-Role: admin header and get 200 OK while Kong's access log shows 0 requests; (2) even through the gateway, sending curl --path-as-is http://gw/api/public/../admin/bookings (no API key, with X-User-Role: admin) bypasses a naive prefix check on /api/admin and gets normalized by the backend into /api/admin/bookings -> 200 OK. Which defense-in-depth fix closes BOTH bypasses?|||Một đội LabFlow đặt kong:3.9 (bật key-auth và rate-limiting) trước service Bookings (Spring Boot) trên một VPS đã bật UFW chỉ mở cổng 80 và 443. Hai lỗ hổng lộ ra khi kiểm thử: (1) tệp docker-compose.yml còn sót dòng ports: [\"3001:3001\"] từ lúc test Postman, cho phép kẻ xấu gọi thẳng http://<vps-ip>:3001/api/admin/bookings kèm header giả X-User-Role: admin và lấy về 200 OK trong khi access log của Kong ghi đúng 0 request; (2) kể cả khi đi qua gateway, lệnh curl --path-as-is http://gw/api/public/../admin/bookings (không API key, kèm X-User-Role: admin) lọt qua bước khớp tiền tố thô của /api/admin rồi bị backend rút gọn thành /api/admin/bookings -> 200 OK. Giải pháp phòng thủ nhiều lớp nào bịt kín CẢ HAI lỗ hổng?",
            "options": [
              "Keep ports: [\"3001:3001\"] in docker-compose.yml since reloading UFW blocks Docker ports automatically, and test /api/public/../admin/bookings with plain curl (without --path-as-is) to verify the gateway rejects dot-dot segments|||Giữ nguyên ports: [\"3001:3001\"] trong docker-compose.yml vì tải lại UFW sẽ tự chặn mọi cổng Docker, và kiểm thử /api/public/../admin/bookings bằng lệnh curl thường (không cần --path-as-is) để xác nhận gateway đã chặn đoạn dấu hai chấm",
              "Strip X-User-Role only on routes starting with /api/admin so public routes stay fast, leave the backend on a public Docker port with an obscure port number like 39001, and remove authorization checks inside Spring Boot so auth lives in one place|||Chỉ xoá header X-User-Role trên các route bắt đầu bằng /api/admin để route công khai chạy nhanh, giữ cổng Docker công khai của backend nhưng đổi sang số cổng khó đoán như 39001, và bỏ kiểm quyền trong Spring Boot để dồn hết về một chỗ",
              "Keep ports: [\"3001:3001\"] so Kong can reach Bookings over the VPS public IP, add a browser CORS rule forbidding X-User-Role, and rely on Kong's access log alerts to detect anyone bypassing Kong directly over port 3001|||Giữ ports: [\"3001:3001\"] để Kong gọi Bookings qua IP công khai của VPS, thêm luật CORS trên trình duyệt cấm gửi X-User-Role, và dựa vào cảnh báo access log của Kong để phát hiện kẻ đi vòng gọi thẳng cổng 3001",
              "Remove backend ports: (Docker iptables DNAT bypasses UFW), put Bookings on an internal: true Docker network with mTLS/internal token proof, reject .. / %2e / // before route matching, strip client X-User-* on EVERY route, and keep final authorization checks inside Bookings|||Xoá hẳn ports: của backend (vì iptables DNAT của Docker đi vòng qua UFW), đặt Bookings vào mạng Docker internal: true kèm chứng thực mTLS/token nội bộ, chặn .. / %2e / // trước khi khớp route, xoá sạch X-User-* từ client ở MỌI route, và giữ lớp kiểm quyền chốt cuối ngay trong Bookings"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) By default, Docker inserts iptables DNAT rules into the DOCKER chain BEFORE UFW's INPUT chain — so ports: [\"3001:3001\"] binds 0.0.0.0:3001 and punches straight through UFW onto the public Internet (making A wrong, and changing the port to 39001 in B is security-by-obscurity that port scanners find in minutes!). Even worse, traffic hitting :3001 directly NEVER touches Kong, so Kong's access logs show 0 requests (making C's log-alert idea useless, and CORS in C never stops curl!). Remove ports: from backend containers, place them on an internal: true Docker network (Kong reaches them by container service name, not public IP), and pair network isolation with cryptographic proof (mTLS or signed internal tokens). (2) To stop path-normalization mismatch and header spoofing, reject .., %2e, // before route matching, strip client X-User-* / X-Consumer-* headers on EVERY route (including public routes — stripping only on /api/admin in B fails the moment /api/public/../admin slips past!), verify with curl --path-as-is (plain curl in A collapses .. on the client before sending, hiding the bug!), and keep role/ownership authorization inside the backend (Defense in Depth). A is the most tempting trap because developers routinely trust UFW to shield Docker Compose ports and forget that plain curl normalizes .. locally before sending.|||D đúng: (1) Mặc định, Docker chèn luật iptables DNAT vào chuỗi DOCKER đứng TRƯỚC chuỗi INPUT của UFW — nên ports: [\"3001:3001\"] gắn lên 0.0.0.0:3001 và đục thẳng qua UFW ra Internet (khiến A sai, còn đổi số cổng sang 39001 ở B chỉ là giấu cổng vô ích trước máy quét!). Nguy hiểm hơn, request đi vòng thẳng cổng 3001 KHÔNG hề chạm Kong nên access log của Kong ghi đúng 0 request (khiến ý cảnh báo bằng log Kong ở C vô dụng, và CORS ở C cũng chẳng chặn được curl!). Hãy xoá hẳn ports: trên backend, đặt vào mạng Docker internal: true (Kong gọi bằng tên service nội bộ chứ không qua IP công khai), và ghép thêm bằng chứng mật mã (mTLS hoặc token ký nội bộ). (2) Để chặn lệch chuẩn hoá đường dẫn và giả mạo header, hãy từ chối .., %2e, // trước khi khớp route, xoá sạch header X-User-* / X-Consumer-* từ client trên MỌI route (kể cả route công khai — chỉ xoá trên /api/admin như B sẽ gãy ngay khi /api/public/../admin lọt qua!), kiểm thử bằng curl --path-as-is (curl thường ở A tự rút gọn .. ở máy client nên giấu mất lỗ hổng!), và giữ lớp phân quyền chốt cuối trong backend (Phòng thủ nhiều lớp). A là bẫy dễ nhầm nhất vì nhiều bạn tin UFW chặn được cổng Docker Compose và quên rằng curl thường tự rút gọn .. trước khi gửi."
          },
          {
            "question": "A developer deploys kong:3.9 OSS in DB-less mode (KONG_DATABASE=off) on a public VPS and sets KONG_ADMIN_LISTEN=0.0.0.0:8001 with ports: [\"8001:8001\"] so they can inspect routes remotely from their laptop. During a security review, they argue: 'In DB-less mode, Kong's Admin API is read-only — even if someone on the Internet scans port 8001, they cannot modify plugins, disable key-auth, or touch our internal services.' How dangerous is this exposure?|||Một lập trình viên triển khai kong:3.9 OSS ở chế độ DB-less (KONG_DATABASE=off) trên một VPS công khai rồi đặt KONG_ADMIN_LISTEN=0.0.0.0:8001 kèm ports: [\"8001:8001\"] để tiện soi route từ laptop ở nhà. Khi duyệt bảo mật, bạn ấy lý luận: 'Chế độ DB-less làm Admin API của Kong chỉ đọc (read-only) — kể cả ai ngoài Internet quét trúng cổng 8001 thì cũng không sửa được plugin, không tắt được key-auth hay đụng vào service nội bộ của mình đâu.' Mức độ nguy hiểm của việc để hở này ra sao?",
            "options": [
              "Low severity — DB-less completely disables every write endpoint on port 8001, and GET /config automatically masks all consumer API keys and internal hostnames so an Internet scanner learns only the Kong version string|||Mức độ thấp — DB-less vô hiệu hoá hoàn toàn mọi endpoint ghi trên cổng 8001, và GET /config tự động che sạch mọi API key của consumer cùng tên máy chủ nội bộ nên máy quét từ Internet chỉ đọc được chuỗi phiên bản Kong",
              "Critical full takeover — Kong OSS Admin API has NO built-in auth: GET /config leaks topology and API keys, AND DB-less still opens POST /config to overwrite RAM (dropping key-auth, opening SSRF routes, and attaching http-log)|||Mức nghiêm trọng tối đa — Admin API Kong OSS KHÔNG có xác thực sẵn: GET /config làm lộ hạ tầng cùng API key, VÀ DB-less vẫn mở POST /config ghi đè trọn RAM (gỡ key-auth, mở route SSRF và gắn http-log nghe lén)",
              "Medium severity — an attacker can only read GET /routes without seeing credentials, and while POST /config exists in DB-less mode, Kong rejects any POST /config request that removes an existing key-auth plugin or points a service at an internal IP|||Mức trung bình — kẻ xấu chỉ đọc được GET /routes chứ không thấy khoá xác thực, và dù POST /config có tồn tại trong DB-less thì Kong vẫn từ chối mọi lệnh POST /config cố gỡ plugin key-auth sẵn có hoặc trỏ service tới IP nội bộ",
              "Zero risk as long as Kong Manager port 8002 is closed and firewall rules allow only HTTPS, because Admin API port 8001 automatically enforces a signed JWT check whenever KONG_ADMIN_LISTEN is bound to 0.0.0.0|||Không có rủi ro nào miễn là đóng cổng Kong Manager 8002 và tường lửa chỉ mở HTTPS, vì Admin API cổng 8001 tự động ép kiểm tra JWT có chữ ký mỗi khi KONG_ADMIN_LISTEN được gắn lên 0.0.0.0"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Kong OSS Admin API (:8001) ships with ZERO built-in authentication (it does NOT require a JWT when bound to 0.0.0.0, making D false!). And the 'DB-less is read-only' myth hides TWO critical realities documented in Kong's official DB-less guide: (1) Read endpoints (GET /config, /services, /routes, /consumers, /key-auths) expose your entire internal topology AND plaintext consumer API keys/JWT secrets (making A and C false); (2) DB-less is read-only EXCEPT POST /config, which atomically replaces the ENTIRE in-memory declarative configuration! Kong does NOT refuse a valid YAML that omits key-auth or routes /x-loot to http://internal-billing:3009 or http://169.254.169.254/ (making C false) — in a single unauthenticated POST, an attacker drops authentication, pivots into private services (instant SSRF), and attaches http-log to exfiltrate real users' Authorization/x-api-key headers. Never bind KONG_ADMIN_LISTEN to 0.0.0.0 or publish 8001:8001 on an Internet-facing host — keep it on 127.0.0.1:8001 (behind SSH/VPN/internal mTLS proxy) or set KONG_ADMIN_LISTEN=off for immutable DB-less containers. C is the most tempting trap because learners who recall POST /config exists sometimes assume Kong enforces a safety policy blocking auth removal or internal targets.|||B đúng: Admin API của Kong OSS (:8001) mặc định KHÔNG có bất kỳ lớp xác thực nào (nó KHÔNG tự bật yêu cầu JWT khi gắn lên 0.0.0.0, khiến D sai hoàn toàn!). Và câu truyền miệng 'DB-less là chỉ đọc' che khuất HAI sự thật chí mạng ghi rõ trong tài liệu DB-less chính thức của Kong: (1) Các endpoint đọc (GET /config, /services, /routes, /consumers, /key-auths) phơi bày trọn vẹn sơ đồ mạng nội bộ LẪN API key/bí mật JWT của consumer (khiến A và C sai); (2) DB-less chỉ đọc NGOẠI TRỪ đường dẫn POST /config, cho phép thay thế nguyên tử TOÀN BỘ bảng cấu hình khai báo trong RAM! Kong KHÔNG hề chặn một tệp YAML hợp lệ bỏ plugin key-auth hay tạo route /x-loot trỏ sang http://internal-billing:3009 hoặc http://169.254.169.254/ (khiến C sai) — chỉ bằng một lệnh POST không cần mật khẩu, kẻ xấu gỡ sạch xác thực, biến gateway thành bàn đạp SSRF vào mạng riêng và gắn http-log đánh cắp header Authorization/x-api-key của khách thật. Tuyệt đối không đặt KONG_ADMIN_LISTEN lên 0.0.0.0 hay mở ports 8001:8001 ra Internet — hãy ghim 127.0.0.1:8001 (sau SSH/VPN/proxy mTLS nội bộ) hoặc đặt hẳn KONG_ADMIN_LISTEN=off ở chế độ DB-less bất biến. C là bẫy dễ nhầm nhất vì người nhớ tới POST /config đôi khi tưởng Kong tự có chính sách cấm xoá auth hay cấm trỏ IP nội bộ."
          },
          {
            "question": "A team runs an API Gateway + thin Node.js BFF on a cloud VM and says: 'We have no avatar-upload-from-URL feature, so OWASP API7:2023 SSRF does not apply to us.' A pentester immediately proves two Gateway SSRF flaws: (1) a multi-tenant dynamic route reads a client query/header (?target= or unchecked Host) to pick the upstream host, reaching both 127.0.0.1:8001 (Kong's loopback Admin API!) and 169.254.169.254 (Cloud IMDS); (2) a BFF route calls an upstream with Node fetch() using default settings, and when a compromised webhook returns 302 Found -> Location: http://169.254.169.254/latest/meta-data/..., the gateway follows the redirect automatically and hands back the secret body. Which defense-in-depth set stops Gateway SSRF at the root?|||Một đội chạy API Gateway + BFF Node.js mỏng trên máy ảo cloud và khẳng định: 'Hệ thống không có tính năng tải ảnh đại diện từ URL nên lỗ hổng SSRF (OWASP API7:2023) không liên quan tới mình.' Chuyên gia kiểm thử lập tức chứng minh hai lỗ hổng SSRF ngay ở cổng vào: (1) một route động đa khách hàng đọc query/header từ client (?target= hoặc Host không kiểm soát) để chọn host upstream, chọc trúng cả 127.0.0.1:8001 (Admin API loopback của chính Kong!) lẫn 169.254.169.254 (Cloud IMDS); (2) một route BFF gọi upstream bằng fetch() của Node ở chế độ mặc định, nên khi một webhook bị chiếm trả về 302 Found -> Location: http://169.254.169.254/latest/meta-data/..., chính gateway tự đuổi theo chuyển hướng và mang dữ liệu mật nộp lại cho kẻ xấu. Bộ phòng thủ nhiều lớp nào dập tắt Gateway SSRF từ gốc?",
            "options": [
              "Block the literal substring \"169.254.169.254\" in the incoming query string while keeping dynamic ?target= routing and default fetch() redirect following, since blocking that single IP string stops both IMDS and 127.0.0.1:8001|||Chặn chuỗi ký tự cứng \"169.254.169.254\" trong query string đầu vào trong khi giữ nguyên định tuyến động ?target= và chế độ tự theo dõi redirect mặc định của fetch(), vì chặn một chuỗi IP đó đã ngăn cả IMDS lẫn 127.0.0.1:8001",
              "Set preserve_host: true on all Kong routes so backends see the client's raw Host header, keep dynamic Lua kong.service.set_target() for convenience, and rely on IMDSv1 because Kong runs inside a container isolated from the VM metadata IP|||Đặt preserve_host: true trên mọi route Kong để backend thấy nguyên header Host của client, giữ định tuyến động bằng Lua kong.service.set_target() cho tiện, và giữ nguyên IMDSv1 vì Kong chạy trong container nên tự tách khỏi IP metadata của máy ảo",
              "Keep the BFF's default fetch() redirect: 'follow' so 302 responses stay transparent to browsers, and eliminate Gateway SSRF purely by enabling strict browser CORS headers alongside an API key check on the dynamic proxy route|||Giữ chế độ mặc định redirect: 'follow' của fetch() trong BFF để trình duyệt không phải tự xử lý 302, và triệt tiêu Gateway SSRF chỉ bằng cách bật header CORS chặt trên trình duyệt kèm yêu cầu API key cho route proxy động đó",
              "Allow only static declarative upstreams in Git, match explicit hosts with preserve_host: false, use redirect: 'manual' with loopback/link-local/RFC1918 blocks, enforce IMDSv2 (hop limit = 1), and restrict egress to registered backend ports|||Chỉ dùng danh sách trắng upstream tĩnh trong Git, khớp hosts tường minh với preserve_host: false, đặt redirect: 'manual' kèm chặn loopback/link-local/RFC1918, ép IMDSv2 (hop limit = 1), và siết tường lửa chiều ra đúng cổng backend"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Gateway SSRF is uniquely dangerous because the gateway sits on the privileged boundary between the public Internet and the private VPC/Docker network. Blocking only the literal string \"169.254.169.254\" in incoming queries (A) fails trivially against 127.0.0.1:8001, RFC1918 internal services (10.x/172.16.x/192.168.x), alternate IP encodings, DNS rebinding, AND 302 redirects! Setting preserve_host: true with dynamic set_target() (B) widens the attack surface — and Docker containers on cloud VMs CAN reach 169.254.169.254 under IMDSv1 unless IMDSv2 + hop limit = 1 and egress rules block it! Keeping redirect: 'follow' behind an API key (C) still lets any compromised client or webhook exploit SSRF (and CORS never governs server-to-server redirects). True root-cause defense stacks five layers: (1) static declarative upstream allowlists reviewed in Git, (2) explicit hosts matching with preserve_host: false, (3) redirect: 'manual' plus blocking loopback/link-local/RFC1918/IPv6-loopback destinations, (4) IMDSv2 with HttpPutResponseHopLimit=1, and (5) an egress firewall allowing outbound connections ONLY to approved backend ports. A is the most tempting trap because developers often try a quick string blacklist on 169.254.169.254 without disabling 302 auto-follow or blocking 127.0.0.1 and RFC1918 ranges.|||D đúng: SSRF ở tầng gateway đặc biệt nguy hiểm vì gateway đứng ở vị trí mạng đặc quyền giữa Internet công khai và mạng nội bộ VPC/Docker. Chỉ chặn chuỗi cứng \"169.254.169.254\" trong query đầu vào (A) bị vượt qua quá dễ bởi 127.0.0.1:8001, các service nội bộ RFC1918 (10.x/172.16.x/192.168.x), các cách viết IP thay thế, DNS rebinding VÀ chuỗi chuyển hướng 302! Đặt preserve_host: true cùng set_target() động (B) còn mở rộng bề mặt tấn công — và container Docker trên máy ảo cloud VẪN gọi tới 169.254.169.254 được ở IMDSv1 nếu không ép IMDSv2 + hop limit = 1 cùng tường lửa chiều ra! Giữ redirect: 'follow' rồi gắn API key (C) vẫn để bất kỳ tài khoản khách hay webhook bị chiếm nào khai thác SSRF (và CORS không điều khiển chuyển hướng phía server). Phòng thủ tận gốc phải xếp chồng năm lớp: (1) chỉ dùng danh sách trắng upstream khai báo tĩnh duyệt trong Git, (2) khớp hosts tường minh cùng preserve_host: false, (3) đặt redirect: 'manual' kèm chặn dải loopback/link-local/RFC1918/::1, (4) ép IMDSv2 với HttpPutResponseHopLimit=1, và (5) tường lửa chiều ra chỉ cho kết nối tới đúng cổng các backend đã duyệt. A là bẫy dễ nhầm nhất vì nhiều lập trình viên hay vá nhanh bằng danh sách đen chuỗi 169.254.169.254 mà quên tắt tự theo dõi 302 và bỏ sót 127.0.0.1 cùng dải mạng riêng RFC1918."
          },
          {
            "question": "Three product teams (Rooms, Bookings, Platform) share one kong:3.9 OSS cluster in production. A junior engineer tries to harden it by adding KONG_ENFORCE_RBAC=on (copied from newer docs on developer.konghq.com), leaves Kong Manager (:8002) and Server: kong/3.9.4 headers enabled, and shares one static admin token in team chat so anyone can debug. Meanwhile, the tech lead asks: 'If we harden DB-less containers with KONG_ADMIN_LISTEN=off, how do we check /status/ready and Prometheus metrics at 2 AM without reopening port 8001?' Which plan is technically accurate for kong:3.9 OSS?|||Ba đội sản phẩm (Rooms, Bookings, Platform) dùng chung một cụm kong:3.9 OSS trên production. Một kỹ sư mới muốn gia cố cổng nên thêm KONG_ENFORCE_RBAC=on (chép từ tài liệu mới trên developer.konghq.com), để mở Kong Manager (:8002) cùng header Server: kong/3.9.4, và gửi chung một token admin tĩnh trong nhóm chat để ai cần gỡ lỗi thì dùng. Trong khi đó, trưởng nhóm hỏi: 'Nếu ta gia cố container DB-less bằng KONG_ADMIN_LISTEN=off thì 2 giờ sáng trực sự cố lấy /status/ready và chỉ số Prometheus ở đâu mà không phải mở lại cổng 8001?' Phương án nào chính xác về mặt kỹ thuật cho kong:3.9 OSS?",
            "options": [
              "KONG_ENFORCE_RBAC=on works natively inside Apache-2.0 kong:3.9 OSS, so keep port 8001 and Kong Manager 8002 public behind it, and remember that setting KONG_ADMIN_LISTEN=off disables Prometheus /metrics and /status/ready completely|||KONG_ENFORCE_RBAC=on chạy tích hợp sẵn trong bản Apache-2.0 kong:3.9 OSS, nên cứ mở công khai cổng 8001 cùng Kong Manager 8002 phía sau nó, và lưu ý rằng đặt KONG_ADMIN_LISTEN=off sẽ tắt hoàn toàn cả /metrics Prometheus lẫn /status/ready",
              "Native Admin RBAC is Enterprise-only (NOT in kong:3.9 OSS); use GitOps/internal-proxy RBAC with per-actor audit logs, turn off Admin/Manager + KONG_HEADERS=off, and enable Status API :8100 (127.0.0.1 on host/VM or in-container healthcheck; 0.0.0.0 without ports: for peer containers on a private network)|||Admin RBAC tích hợp thuộc Enterprise (KHÔNG có ở kong:3.9 OSS); dùng GitOps/proxy RBAC nội bộ có audit log riêng từng người, tắt Admin/Manager + KONG_HEADERS=off, và bật Status API :8100 (127.0.0.1 trên host/VM hoặc healthcheck nội bộ container; 0.0.0.0 không mở ports: cho container khác trên mạng riêng)",
              "Keep one shared admin token in team chat so on-call engineers move faster, expose Kong's Admin API through the public :8000 Loopback Proxy with no SSH fallback, and leave Server: kong/3.9.4 visible so external security scanners verify you are running Kong 3.x|||Giữ nguyên một token admin dùng chung trong nhóm chat để kỹ sư trực sự cố thao tác nhanh hơn, mở Admin API qua Loopback Proxy trên cổng công khai :8000 mà không cần lối SSH dự phòng, và giữ nguyên header Server: kong/3.9.4 để máy quét ngoài biết bạn đang chạy Kong 3.x",
              "Run Kong as root with a writable container filesystem so operators can SSH in and hot-edit Lua files at 2 AM, disable Status API port 8100 to save RAM, and let every product developer run imperative DELETE /plugins/* calls directly on production|||Chạy Kong bằng quyền root với hệ tệp container ghi được để người trực SSH vào sửa nóng tệp Lua lúc 2 giờ sáng, tắt Status API cổng 8100 cho đỡ tốn RAM, và cho mọi lập trình viên sản phẩm gọi thẳng lệnh DELETE /plugins/* lên production"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) Native Admin RBAC (KONG_ENFORCE_RBAC=on, Workspaces, built-in Admin API roles) is a paid Kong Enterprise feature and does NOT activate in Apache-2.0 kong:3.9 OSS (making A false — always verify docs on developer.konghq.com against the kong:3.9 OSS boundary!). On OSS, production teams enforce least privilege using GitOps RBAC (split YAML files per team + CODEOWNERS + branch protection + only the ci-deployer machine identity can push declarative configs, never imperative DELETE /plugins/* as in D) and/or an internal Proxy-Level RBAC gatekeeper with individual human/bot identities and redacted audit logs (never a shared admin token in chat as in C, which destroys audit attribution and rotation). (2) Setting KONG_ADMIN_LISTEN=off and KONG_ADMIN_GUI_LISTEN=off does NOT blind monitoring (making A doubly wrong!): enable Kong's read-only Status API (:8100) for /status, /status/ready, and /metrics without exposing config mutation or secret endpoints. Choose the bind address by deployment topology (as in Lesson 8.3): use KONG_STATUS_LISTEN=127.0.0.1:8100 when Kong runs directly on a host/VM or when only an in-container Docker healthcheck probes it; when Edge LB or Prometheus runs in ANOTHER container on a private Docker network (without network_mode: host), 127.0.0.1:8100 inside the Kong container is unreachable from outside that container — so bind KONG_STATUS_LISTEN=0.0.0.0:8100 inside the container and NEVER map port 8100 in ports: to the host. (3) Finally, hide version fingerprints (KONG_HEADERS=off — leaving Server: kong/3.9.4 in C hands attackers exact CVE targets!), harden the container (non-root kong user, read_only: true + tmpfs for /tmp with KONG_PREFIX=/tmp/kong, cap_drop: [ALL]), and never rely on a public Loopback Proxy without an Out-of-Band SSH fallback (C). A is the most tempting trap because developer.konghq.com documents KONG_ENFORCE_RBAC=on prominently for licensed Kong Gateway without making every learner notice the OSS boundary.|||B đúng: (1) Admin RBAC tích hợp sẵn (KONG_ENFORCE_RBAC=on, Workspace, phân quyền trực tiếp trên Admin API) thuộc bản trả phí Kong Enterprise và KHÔNG kích hoạt trên ảnh mã nguồn mở Apache-2.0 kong:3.9 OSS (khiến A sai — luôn đối chiếu tài liệu trên developer.konghq.com với ranh giới của kong:3.9 OSS!). Trên OSS, các đội áp nguyên tắc đặc quyền tối thiểu bằng GitOps RBAC (tách tệp YAML theo đội + CODEOWNERS + bảo vệ nhánh + chỉ danh tính máy ci-deployer được nạp cấu hình khai báo, cấm gọi DELETE /plugins/* rời rạc như D) và/hoặc Proxy RBAC nội bộ cấp danh tính riêng cho từng người/bot kèm audit log che bí mật (không dùng chung token trong nhóm chat như C vì vừa mù ai sửa vừa khó xoay khoá). (2) Đặt KONG_ADMIN_LISTEN=off và KONG_ADMIN_GUI_LISTEN=off KHÔNG hề làm mù giám sát (khiến A sai kép!): hãy bật Status API chỉ đọc của Kong (:8100) để lấy /status, /status/ready và /metrics mà không mở quyền sửa route hay lộ bí mật. Cần chọn địa chỉ bind theo đúng mô hình triển khai (như Bài 8.3): dùng KONG_STATUS_LISTEN=127.0.0.1:8100 khi Kong chạy trực tiếp trên host/VM hoặc chỉ phục vụ healthcheck nội bộ bên trong container; còn nếu Edge LB hoặc Prometheus chạy ở container KHÁC trên mạng Docker nội bộ (không dùng network_mode: host), cổng 127.0.0.1:8100 bên trong container Kong sẽ không thể truy cập từ ngoài container đó — phải bind KONG_STATUS_LISTEN=0.0.0.0:8100 trong container và tuyệt đối KHÔNG ánh xạ cổng 8100 ra ngoài qua ports:. (3) Cuối cùng, ẩn dấu vân tay phiên bản (KONG_HEADERS=off — giữ Server: kong/3.9.4 như C là biếu không mục tiêu CVE cho máy quét!), siết vỏ container (user kong không phải root, read_only: true + tmpfs cho /tmp kèm KONG_PREFIX=/tmp/kong, cap_drop: [ALL]), và không dựa duy nhất vào Loopback Proxy công khai thiếu đường cứu hộ SSH ngoài băng (C). A là bẫy dễ nhầm nhất vì tài liệu mới trên developer.konghq.com viết nổi bật về KONG_ENFORCE_RBAC=on cho bản thương mại nên người học rất dễ chép nhầm sang OSS."
          },
          {
            "question": "During a security audit of LabFlow's kong:3.9 OSS gateway, three secret-management issues are flagged: (1) redis_password and consumer API keys sit in plaintext inside kong.yml in Git, environment: blocks of docker-compose.yml (visible via docker inspect), and raw http-log headers; (2) the team wants {vault://...} references and asks which Vault backends work in kong:3.9 OSS vs. Enterprise; (3) when a partner API key leaks, an engineer plans to overwrite v1 with v2 in one instant cutover and worries that a 5-minute Vault outage would crash all live API traffic. Which design resolves all three cleanly?|||Khi kiểm toán bảo mật cho cổng LabFlow dùng kong:3.9 OSS, ba vấn đề quản lý bí mật bị gắn cờ đỏ: (1) redis_password và API key của consumer nằm trần trong kong.yml trên Git, trong khối environment: của docker-compose.yml (lộ qua docker inspect) và trong header thô của http-log; (2) đội muốn dùng tham chiếu {vault://...} và hỏi backend Vault nào dùng được trên kong:3.9 OSS so với Enterprise; (3) khi API key của một đối tác bị lộ, một kỹ sư định ghi đè thẳng v1 bằng v2 trong một bước duy nhất và lo ngại máy chủ Vault sập 5 phút sẽ kéo sập toàn bộ lưu lượng API thật. Thiết kế nào giải quyết trọn cả ba?",
            "options": [
              "Use {vault://env/UPPERCASE_VAR} for referenceable = true fields (redis_password, jwt_secrets.secret) and boot-time envsubst of ${VAR} from /run/secrets/* to tmpfs (or K8s key-auth Secret) for keyauth_credentials[].key (hcv/aws/gcp/azure are Enterprise); isolate envs, redact logs, rotate v1+v2 overlap, and rely on DB-less RAM + Vault Agent cache/files during brief Vault outages|||Dùng {vault://env/UPPERCASE_VAR} cho trường referenceable = true (redis_password, jwt_secrets.secret) và render ${VAR} bằng envsubst từ /run/secrets/* ra tmpfs (hoặc K8s Secret key-auth) lúc khởi chạy cho keyauth_credentials[].key (hcv/aws/gcp/azure là Enterprise); tách môi trường, che log, xoay gối đầu v1+v2, và dựa vào RAM DB-less + bản đệm/tệp Vault Agent khi Vault sập ngắn hạn",
              "Use {vault://hcv/...} and {vault://aws/...} directly inside kong:3.9 OSS without external agents, overwrite v1 with v2 in one immediate step so old clients fail fast with 401, and configure Kong to return 500 on every request whenever the Vault server is unreachable for 30 seconds|||Dùng trực tiếp {vault://hcv/...} và {vault://aws/...} ngay trong kong:3.9 OSS không cần agent ngoài, ghi đè thẳng v1 bằng v2 trong một bước tức thì để client cũ báo lỗi 401 nhanh, và cấu hình Kong trả 500 trên mọi request hễ máy chủ Vault mất kết nối 30 giây",
              "Keep plaintext API keys in kong.yml inside a private Git repo (since private repos never leak), share one production Vault namespace with developers' laptops so local Docker Compose matches production, and log full x-api-key headers in http-log to speed up incident triage|||Giữ API key trần trong kong.yml nằm ở kho Git riêng tư (vì kho riêng tư không bao giờ lộ), dùng chung một không gian tên Vault production cho cả laptop lập trình viên để Docker Compose ở máy nhà giống hệt production, và ghi nguyên header x-api-key vào http-log cho dễ gỡ lỗi",
              "Avoid {vault://...} references completely by baking secrets directly into the Docker image layers at build time so containers never call Vault at runtime, rotate keys only once every two years, and inspect live credentials by running deck gateway dump from any CI job|||Bỏ hẳn tham chiếu {vault://...} bằng cách nướng thẳng bí mật vào các lớp ảnh Docker lúc build để container không phải gọi Vault khi chạy, chỉ xoay khoá hai năm một lần, và kiểm tra khoá đang chạy bằng cách gọi deck gateway dump từ bất kỳ job CI nào"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) On kong:3.9 OSS, only the built-in env vault ({vault://env/UPPERCASE_VAR}) is included — direct remote backends (hcv, aws, gcp, azure) belong to Kong Enterprise (making B wrong), and baking raw secrets into Git (C) or Docker image layers (D) leaks them permanently. Crucially, on kong:3.9 OSS ONLY fields marked referenceable = true (such as rate-limiting.config.redis_password, jwt_secrets.secret, and certificates.key, with UPPERCASE names matching the exported env vars) resolve {vault://env/UPPERCASE_VAR}. By contrast, keyauth_credentials[].key is NOT referenceable: putting {vault://...} there makes Kong treat that literal string as the API key and reject valid clients with 401! Therefore, keep a secret-free kong.yml.tmpl in Git and render ${VAR} for keyauth_credentials[].key at container startup via envsubst from /run/secrets/* into RAM tmpfs (or use a Kubernetes Secret labeled konghq.com/credential: key-auth), matching Lesson 8.3 and Lab 8. (2) Even with Vault, close the two silent leak channels: redact Authorization and x-api-key ([REDACTED]) in access logs (logging raw keys in C turns your log stack into a credential goldmine!), prefer /run/secrets/* on tmpfs over plaintext docker-compose environment: values (visible via docker inspect), and strictly isolate dev/staging/prod namespaces (the exact lesson from cuongthai.com's 10/10/2026 incident where dev/test using real prod keys dumped 98 junk files onto production R2 and sent real emails). (3) Never overwrite v1 -> v2 in one shot (B triggers a mass 401 outage for clients still holding v1): run a 4-step dual-key overlap (add v2 alongside v1 -> migrate clients until v1 traffic hits 0 -> promote v2 and revoke v1). Also separate Vault outage resilience from {vault://env/...}: on kong:3.9 OSS, the env vault merely reads environment variables already inside the Kong process — Kong OSS does NOT call a remote Vault server per request and has NO stale-while-error setting for the env vault (remote Vault fetching/caching lives in an external Vault Agent or Kong Enterprise's Vault entity). Instead, live traffic survives a 5-minute Vault outage because Kong DB-less keeps already-loaded secrets in RAM alongside the cached files/tokens provided by an external Vault Agent (whereas failing closed with 500 in B turns a short Vault hiccup into a full API outage!). B is the most tempting trap because learners often assume remote {vault://hcv/...} backends are included in Kong OSS and think instant cutover is cleaner than dual-key overlap.|||A đúng: (1) Trên kong:3.9 OSS chỉ có sẵn kho env vault ({vault://env/UPPERCASE_VAR}) — các backend kết nối từ xa trực tiếp (hcv, aws, gcp, azure) thuộc bản Kong Enterprise (khiến B sai), còn nhét bí mật trần vào Git (C) hay nướng vào lớp ảnh Docker (D) là làm lộ vĩnh viễn. Đặc biệt quan trọng trên kong:3.9 OSS: CHỈ các trường được đánh dấu referenceable = true (như rate-limiting.config.redis_password, jwt_secrets.secret, certificates.key — viết HOA khớp đúng tên biến môi trường) mới giải được {vault://env/UPPERCASE_VAR}. Ngược lại, keyauth_credentials[].key KHÔNG có referenceable = true: nếu đặt {vault://...} ở đó, Kong sẽ hiểu thành chuỗi khoá nghĩa đen và trả 401 cho mọi khách hợp lệ! Vì vậy, giữ mẫu kong.yml.tmpl sạch bí mật trong Git rồi lúc khởi chạy render ${VAR} cho keyauth_credentials[].key bằng envsubst từ /run/secrets/* ra tmpfs (hoặc dùng Kubernetes Secret gắn nhãn konghq.com/credential: key-auth), đồng bộ với Bài 8.3 và Lab 8. (2) Kể cả khi dùng Vault, vẫn phải bịt hai kênh rò thầm lặng: che sạch Authorization và x-api-key ([REDACTED]) trong access log (ghi nguyên khoá vào log như C biến kho log thành mỏ vàng chứa khoá sống!), ưu tiên /run/secrets/* trên tmpfs thay vì ghi trần vào environment: dễ lộ qua docker inspect, và tách cứng không gian tên dev/staging/prod (đúng bài học từ sự cố ngày 10/10/2026 trên cuongthai.com khi dev/test cầm nhầm khoá prod làm rác 98 tệp R2 và bắn email thật). (3) Tuyệt đối không ghi đè thẳng v1 -> v2 trong một bước (B làm mọi client đang cầm v1 đồng loạt ăn 401): phải xoay khoá gối đầu 4 bước (thêm v2 song song v1 -> chuyển dần client tới khi lượt gọi v1 về 0 -> đưa v2 lên chính và thu hồi v1). Đồng thời phải tách biệt cơ chế chịu lỗi khi Vault sập khỏi {vault://env/...}: trên kong:3.9 OSS, env vault chỉ đọc biến môi trường có sẵn trong tiến trình Kong — Kong OSS KHÔNG tự gọi máy chủ Vault từ xa theo từng request và KHÔNG có cấu hình stale-while-error cho env vault (tính năng gọi/cache Vault từ xa thuộc Vault Agent bên ngoài hoặc Vault entity của Kong Enterprise). Lưu lượng đang chạy vẫn sống qua sự cố Vault sập 5 phút là nhờ Kong DB-less giữ sẵn bí mật đã nạp trong RAM cùng bản đệm/tệp do Vault Agent ngoài cấp (trái với cách trả 500 ngay ở B khiến một trục trặc Vault ngắn làm sập toàn bộ API!). B là bẫy dễ nhầm nhất vì người học hay tưởng {vault://hcv/...} có sẵn trong Kong OSS và nghĩ thay đè v2 ngay lập tức gọn hơn xoay gối đầu."
          },
          {
            "question": "At 3:00 PM on Wednesday, a critical OpenSSL / HTTP/2 CVE affecting Kong's runtime is disclosed. A cluster of 4 kong:3.9 nodes serves live production traffic. One engineer suggests running docker compose pull && docker compose up -d using kong:latest across all 4 nodes simultaneously, then checking curl /health -> 200 and closing the ticket. What is the right production patching and rollback workflow?|||3 giờ chiều thứ Tư, một lỗ hổng CVE nghiêm trọng ở tầng OpenSSL / HTTP/2 bên trong ảnh Kong được công bố. Một cụm 4 node kong:3.9 đang gánh lưu lượng production thật. Một kỹ sư đề xuất chạy ngay docker compose pull && docker compose up -d với tag kong:latest đồng loạt trên cả 4 node cùng lúc, rồi kiểm tra curl /health -> 200 là đóng ticket. Quy trình vá lỗi và quay lui chuẩn production phải làm thế nào?",
            "options": [
              "Pull kong:latest simultaneously across all 4 nodes so the CVE window closes in one second, skip staging checks, and treat GET /health -> 200 as complete verification since a 200 response proves every security plugin and CVE fix is active|||Kéo kong:latest đồng loạt lên cả 4 node để đóng cửa sổ lỗ hổng trong 1 giây, bỏ qua bước staging, và coi GET /health -> 200 là bằng chứng đầy đủ vì mã 200 chứng minh mọi plugin bảo mật lẫn bản vá CVE đều đang có hiệu lực",
              "Skip patching until next quarter because the CVE is in OpenSSL/Nginx rather than your Node.js or Spring Boot application code, and if Kong runs in PostgreSQL mode, run kong migrations finish BEFORE starting any new patched Kong nodes|||Hoãn vá tới quý sau vì CVE nằm ở tầng OpenSSL/Nginx chứ không phải trong mã ứng dụng Node.js hay Spring Boot của bạn, và nếu Kong chạy chế độ PostgreSQL thì chạy kong migrations finish TRƯỚC khi bật bất kỳ node Kong mới đã vá nào",
              "Pin the exact version + immutable @sha256:... digest, scan in CI, verify BOTH positive (200) and negative security smoke tests (401/403/hidden banner) on staging, roll out node-by-node via /status/ready draining (or migrations up -> swap -> finish), and keep the old digest for rollback|||Ghim đúng phiên bản + mã băm @sha256:... bất biến, quét CVE trong CI, kiểm CẢ smoke test dương tính (200) lẫn âm tính (401/403/ẩn banner) trên staging, vá cuốn chiếu từng node qua rút tải /status/ready (hoặc migrations up -> tráo -> finish), và chốt digest cũ để quay lui",
              "Pin the floating tag kong:3.9 (without a SHA-256 digest), push directly from the drifting git HEAD branch straight to all 4 production nodes without staging, and disable negative security checks so the rolling upgrade completes faster|||Ghim tag trôi kong:3.9 (không cần mã băm SHA-256), đẩy thẳng từ nhánh git HEAD đang trôi lên cả 4 node production bỏ qua staging, và tắt các bài kiểm bảo mật âm tính để quá trình nâng cấp cuốn chiếu chạy xong nhanh hơn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Kong sits directly on the public Internet edge wrapping Linux libraries + OpenSSL + Nginx/OpenResty + LuaJIT + Kong core — a critical OpenSSL/HTTP/2 CVE can cause DoS or auth bypass before a single line of Node.js or Spring Boot ever runs (making B's 'skip patching' dangerous!). (2) Never use kong:latest (A) or rely solely on a mutable tag + drifting git HEAD (D — remember cuongthai.com's 23/09/2026 incident where pushing HEAD leaked 26 unverified commits, and 18/08/2026 where a green build caused ~7 minutes of 502s!). Pin the exact patched image by immutable content digest (@sha256:...) + fixed commit SHA and scan it in CI (e.g., Trivy/Grype). (3) GET /health -> 200 (A) only proves the process is alive — it does NOT prove the CVE payload is blocked, key-auth still rejects with 401, or KONG_HEADERS=off still hides version banners; you MUST run BOTH positive (200) and negative security smoke tests (401/403/hidden banner) on staging and on the first rolled node. (4) Upgrade rolling node-by-node using /status/ready -> 503 draining (and in PostgreSQL DB mode, run kong migrations up BEFORE starting new nodes and run kong migrations finish ONLY AFTER all old nodes are shut down — running migrations finish early in B breaks live old nodes!), keeping the prior digest ready for one-command rollback. A is the most tempting trap because pulling :latest across all nodes at once sounds like the fastest response to an urgent CVE until it triggers simultaneous downtime with no pinned rollback artifact.|||C đúng: (1) Kong đứng hứng trực tiếp lưu lượng Internet công khai, bọc trọn thư viện Linux + OpenSSL + Nginx/OpenResty + LuaJIT + lõi Kong — một CVE nghiêm trọng ở OpenSSL/HTTP/2 có thể gây DoS hoặc vượt xác thực trước khi một dòng code Node.js hay Spring Boot nào kịp chạy (khiến việc hoãn vá ở B cực kỳ nguy hiểm!). (2) Tuyệt đối không dùng kong:latest (A) hay chỉ bám tag di động cùng nhánh HEAD đang trôi (D — nhớ bài học ngày 23/09/2026 trên cuongthai.com khi đẩy HEAD làm lọt 26 commit chưa kiểm, và 18/08/2026 khi build xanh vẫn gây API chết 502 ~7 phút!). Hãy ghim đúng ảnh đã vá bằng mã băm nội dung bất biến (@sha256:...) + commit SHA cố định và quét CVE trong CI (như Trivy/Grype). (3) Lệnh GET /health -> 200 (A) chỉ chứng minh tiến trình đang sống — KHÔNG chứng minh mẫu khai thác CVE đã bị chặn, key-auth còn trả 401 hay KONG_HEADERS=off vẫn ẩn banner; bắt buộc chạy CẢ smoke test dương tính (200) lẫn smoke test bảo mật âm tính (401/403/ẩn banner) trên staging và trên node đầu tiên. (4) Nâng cấp cuốn chiếu từng node bằng rút tải /status/ready -> 503 (và ở chế độ DB PostgreSQL, chạy kong migrations up TRƯỚC khi bật node mới rồi CHỈ chạy kong migrations finish SAU khi toàn bộ node cũ đã tắt hẳn — chạy finish sớm như B sẽ làm hỏng các node cũ đang phục vụ!), đồng thời chốt sẵn digest cũ để quay lui bằng một lệnh. A là bẫy dễ nhầm nhất vì kéo :latest đồng loạt nghe có vẻ vá nhanh nhất khi có CVE khẩn, nhưng thực tế lại gây sập đồng thời và mất luôn mốc ảnh cố định để quay lui."
          }
        ]
      },
    },
  ],
};
