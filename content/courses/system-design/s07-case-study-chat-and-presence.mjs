/**
 * system-design — Chapter 7 — Case study: chat and presence / Chương 7 — Case study: chat và trạng thái online
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T23:05. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G07_1 from './giang/sysd-07-1.mjs';
import G07_2 from './giang/sysd-07-2.mjs';
import G07_3 from './giang/sysd-07-3.mjs';
import G07_4 from './giang/sysd-07-4.mjs';
import G07_5 from './giang/sysd-07-5.mjs';

export default {
  title: "Chapter 7 — Case study: chat and presence|||Chương 7 — Case study: chat và trạng thái online",
  description: "Nếu đã học api-design Ch11.3: chat ở mức sơ đồ — ở đây là thứ tự tin nhắn, đồng bộ nhiều thiết bị, lưu trữ nhiều năm.",
  lessons: [
    {
      title: "7.1 — Connection layer: WebSocket gateways at scale|||7.1 — Tầng kết nối: gateway WebSocket ở quy mô lớn",
      slug: "sysd-7-1-ket-noi",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế tầng gateway WebSocket ở quy mô hàng triệu kết nối đồng thời: ước lượng RAM/FD/chi phí, bảng phiên định tuyến Session Registry, so sánh Pub/Sub toàn cụm với kênh đích danh và Redis 7+ Sharded Pub/Sub chạy thật, và deploy cuốn chiếu không gây bão tái kết nối.",
      content: `
${G07_1}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · Case study: chat and presence</span>
<h2>Scaling WebSocket gateways to millions of connections: stateful routing, inter-gateway pub/sub, and zero-downtime draining</h2>
<p class="lead">Chapter 7 takes real-time chat far beyond the 45-minute interview contract in <a href="/courses/api-design/learn?lessonSlug=api-11-3-chat">API &amp; System Design — 11.5 Chat API interview</a>. For <strong>LabFlow Chat</strong> (extending Chapter 6&apos;s campus scale to <strong>2,000,000 peak concurrent users</strong> across <strong>2,800,000 live WebSocket connections</strong>), a single server hits RAM and file-descriptor ceilings, naive cluster-wide Pub/Sub wastes <code>98%</code> of your internal bandwidth, and a standard rolling deploy can DDoS your own auth layer in two seconds. In this lesson, you will size a gateway fleet from first principles, benchmark real Redis 8.2.2 routing patterns (global <code>PSUBSCRIBE</code> vs. targeted gateway channels vs. Redis 7+ Sharded Pub/Sub), protect gateways from slow consumers, and execute a live RFC 6455 blue/green WebSocket drain with zero dropped messages.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API &amp; System Design — 10.4 Real-time APIs: polling, SSE, or WebSocket</a> and <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Socket.IO — 5.1 Why Redis adapter: cross-worker broadcast</a>: how to choose between polling/SSE/WebSocket, why browsers authenticate WebSockets using single-use short-lived tickets instead of URL JWTs, and why Socket.IO workers need a Redis adapter so broadcasts cross worker boundaries. We will not repeat transport selection or basic adapter setup here — this lesson focuses on <strong>operating a multi-million-connection WebSocket gateway tier</strong>: Session Registry routing, eliminating <code>O(G)</code> Pub/Sub waste, Redis 7+ Sharded Pub/Sub, slow-consumer backpressure, and zero-downtime staggered draining.</p></div>

<p>This lesson builds on horizontal scaling from <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Lesson 2.3</a>, queues/pub-sub trade-offs from <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Lesson 3.3</a>, and edge rate limiting from <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>. Within Chapter 7, this lesson owns the <strong>live connection layer</strong> only: message ordering, idempotency, and multi-device sync follow in <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a>, storing billions of messages in <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a>, and presence/typing/large group fan-out in <a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Lesson 7.4</a>.</p>

<h3>1. Why stateless HTTP scaling breaks on WebSockets: from coffee counter to hotel switchboard</h3>

<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Lesson 2.3</a>, scaling HTTP APIs was clean because every server was <strong>stateless</strong>: a request arrives, reads Redis/PostgreSQL, returns JSON in 20 ms, and closes. You could kill any container behind nginx and the next HTTP retry landed seamlessly on another server. <strong>WebSocket gateways break every one of those assumptions</strong> because each gateway holds tens of thousands of long-lived, stateful TCP sockets pinned in RAM for hours:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Stateless HTTP App Server (Lesson 2.3)</th>
      <th>Stateful WebSocket Gateway (Lesson 7.1)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Connection lifespan</strong></td>
      <td>Milliseconds to seconds (short request/response)</td>
      <td>Minutes to hours (persistent full-duplex TCP tunnel)</td>
    </tr>
    <tr>
      <td><strong>Primary resource bottleneck</strong></td>
      <td>CPU, DB connection pool, downstream latency</td>
      <td>RAM per socket, Linux file descriptors (<code>ulimit -n</code>), outbound send buffers, handshake CPU</td>
    </tr>
    <tr>
      <td><strong>Load balancer role</strong></td>
      <td>Per-request distribution; any node serves any user</td>
      <td>Routes the initial HTTP <code>101 Upgrade</code> only; afterward, the TCP pipe is <strong>pinned</strong> to one gateway until closed</td>
    </tr>
    <tr>
      <td><strong>Server-initiated push</strong></td>
      <td>None (client always initiates)</td>
      <td>Must locate the <em>exact</em> gateway(s) currently holding recipient&apos;s socket(s)</td>
    </tr>
    <tr>
      <td><strong>Rolling deploy impact</strong></td>
      <td>Drain in-flight requests in 5–15 seconds</td>
      <td>Killing a gateway drops 50,000 live sockets simultaneously → triggers a massive <strong>Reconnect Storm</strong></td>
    </tr>
    <tr>
      <td><strong>Blast radius of a crash</strong></td>
      <td>A handful of in-flight requests retry cleanly</td>
      <td>Tens of thousands of ghost session mappings + simultaneous auth/catch-up thundering herd</td>
    </tr>
  </tbody>
</table>

<p><strong>Everyday analogy — the 68-desk hotel PBX switchboard:</strong> A stateless HTTP server is a <strong>takeaway coffee counter</strong>: customers order, get their cup in 30 seconds, and walk away; any barista can serve any customer next time. A WebSocket gateway fleet is a <strong>hotel telephone switchboard with 68 operators</strong>, each holding 40,000 physical patch cords plugged directly into guest rooms:</p>
<ul>
  <li><strong>Why you need a Session Registry (the switchboard directory):</strong> When a telegram arrives for Room 402 (User B), you cannot shout over a loudspeaker to all 68 operators (<em>&quot;Does anyone have User B plugged in?!&quot;</em>) 100,000 times per second — 67 out of 68 operators would go deaf throwing away telegrams meant for someone else! Instead, you consult a central <strong>Switchboard Directory</strong> (<code>sess:u_b → [phone@gw-2, laptop@gw-5]</code>) and hand the telegram directly to Operators 2 and 5.</li>
  <li><strong>Why you decouple Gateways from Business Logic:</strong> Operators only plug cords and hand over envelopes; they do not cook meals or compute hotel bills. Similarly, keep WebSocket Gateways ultra-thin (auth check, framing, heartbeat, push) and move chat persistence/permissions into <strong>stateless Chat API servers</strong> — so your product team can deploy chat features 20 times a day without ever disconnecting a single user!</li>
  <li><strong>Why you drain before shift change (Graceful Draining):</strong> When Operator 17 goes off duty (deploy), she does not yank 40,000 cords out of the wall in one second. She flips her sign to <em>&quot;Closed for new calls&quot;</em> (<code>/readyz → 503</code>) and asks small staggered waves of guests over 3 minutes to re-dial another operator.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge &amp; TLS Proxy</span><span class="lz-v">Cloudflare / edge proxy absorbs DDoS, terminates TLS, enforces IP handshake rate limits, and forwards <code>Upgrade: websocket</code> (note: intermediate proxies drop idle WebSocket connections with no traffic, so send ping/pong well under 100 s!).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · L4 / L7 Load Balancer</span><span class="lz-v">Distributes new WebSocket upgrades across healthy gateways (<code>/readyz = 200</code>) using least-connections; requires sticky sessions only if falling back to HTTP long-polling (<a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">Socket.IO — 2.3 Sticky sessions</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Stateful WebSocket Gateways</span><span class="lz-v">Thin Node.js / Go / Rust fleet holding TCP sockets in a local <code>Map&lt;connId, Socket&gt;</code>; verifies one-time auth tickets, runs heartbeats, enforces slow-consumer buffer caps, and drains with jitter on deploy.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Session Registry &amp; Routing Bus</span><span class="lz-v">Redis Cluster storing <code>sess:{userId}</code> (multi-device → gateway map) + gateway lease keys <code>gw:alive:{id}</code>, paired with targeted <code>SUBSCRIBE gw:{id}</code> or Redis 7+ Sharded Pub/Sub (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Stateless Chat API &amp; Storage</span><span class="lz-v">Handles message validation, permissions, <code>seq</code> assignment, DB writes (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">7.3</a>), then looks up Session Registry and publishes only to the recipient&apos;s active gateway(s).</span></div>
</div>

<div class="note-ct"><p><strong>Real-world connection (<code>cuongthai.com</code>):</strong> On a single <strong>6 GB RAM VPS</strong> (Cloudflare → nginx → Docker Compose with Next.js, Express + TypeScript, PostgreSQL/Prisma, and Redis), you do <strong>not</strong> start with 68 gateways or a separate routing tier — a single Express + Socket.IO backend handles hundreds to a few thousand concurrent users comfortably. Two separate proxy-timeout lessons matter from day one, however: (1) on <code>cuongthai.com</code>, <strong>Cloudflare cuts HTTP requests waiting &gt; ~100–125 seconds with error 524</strong> (an HTTP origin-response timeout, <em>not</em> a WebSocket error code); separately, intermediate proxies and NAT tables also drop <em>idle</em> WebSocket streams that stay silent, so your WebSocket layer MUST send heartbeat ping/pong frames well under 100 s (e.g., every <code>25–30 s</code>); (2) nginx strips hop-by-hop <code>Upgrade</code>/<code>Connection</code> headers by default and defaults <code>proxy_read_timeout</code> to 60 s (<a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx — 3.5 WebSocket upgrade</a>), so missing those directives breaks WebSockets silently in production.</p></div>

<h3>2. Numbers first: RAM, file descriptors, pub/sub amplification, and monthly cost</h3>

<p>Never guess how many WebSocket servers you need. Put every assumption in code first. For <strong>LabFlow Chat</strong> (<code>2,000,000</code> peak concurrent users × <code>1.4</code> devices/user = <strong><code>2,800,000</code> concurrent WebSocket connections</strong>, <code>100,000 msg/s</code> peak direct/small-group traffic), Demo 1 (<code>chay/sysd-7-1-ket-noi/01-uoc-luong-gateway-va-chi-phi.mjs</code>) models fleet sizing, Pub/Sub amplification, deploy reconnect storms, and monthly infrastructure cost:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-1-ket-noi/01-uoc-luong-gateway-va-chi-phi.mjs (excerpt: fleet &amp; Pub/Sub amplification)</span>
const CONCURRENT_USERS = Number(process.env.CONCURRENT_USERS ?? 2_000_000);
const DEVICES_PER_USER = Number(process.env.DEVICES_PER_USER ?? 1.4);
const MEM_PER_CONN_KIB = Number(process.env.MEM_PER_CONN_KIB ?? 60); <span class="tok-comment">// ~20 KiB TCP + ~16 KiB TLS + ~24 KiB Node/app</span>
const CONNS_PER_GW = Number(process.env.CONNS_PER_GW ?? 50_000);     <span class="tok-comment">// Safe cap per 8 vCPU / 16 GiB gateway node</span>
const HA_HEADROOM_MULT = Number(process.env.HA_HEADROOM_MULT ?? 1.2);
const MSG_PER_SEC = Number(process.env.MSG_PER_SEC ?? 100_000);
const AVG_TARGET_GWS = Number(process.env.AVG_TARGET_GWS ?? 1.38);   <span class="tok-comment">// 1.4 devices/user -&gt; ~1.38 distinct gateways</span>

const totalConns = Math.round(CONCURRENT_USERS * DEVICES_PER_USER);
const activeGateways = Math.ceil(totalConns / CONNS_PER_GW);
const totalGateways = Math.ceil(activeGateways * HA_HEADROOM_MULT);
const naiveDeliveriesPerSec = MSG_PER_SEC * totalGateways;           <span class="tok-comment">// O(G) broadcast waste</span>
const targetedDeliveriesPerSec = Math.round(MSG_PER_SEC * AVG_TARGET_GWS);</code></pre>

<p>Model calculation run on the authoring machine (macOS arm64, Node v26.8.1 — all ratios, per-connection memory figures, and unit prices are explicit modeling assumptions you can override via environment variables):</p>

<div class="out">=== PHAN A: QUY MO KET NOI, RAM &amp; SO NODE GATEWAY ===
Gia dinh: 2,000,000 nguoi online dinh diem x 1.4 thiet bi/nguoi = 2,800,000 ket noi WS dong thoi
Bo nho gia dinh/ket noi: 60 KiB (~20 KiB TCP kernel + ~16 KiB TLS + ~24 KiB Node/V8 &amp; metadata)
  - Tong RAM chi rieng cho socket (chua tinh OS/GC/send-buffer):  160.2 GiB
  - Moi node gateway (50,000 ket noi/node, 16 GiB RAM):   2.86 GiB RAM nen (du headroom cho GC &amp; burst)
  - So gateway hoat dong toi thieu:                               56 node
  - Tong so gateway (+20% HA &amp; rolling deploy):               68 node (~41,176 ket noi/node)
  - Doi chieu 1 VPS 6 GB RAM (cuongthai.com, dung chung DB/App):  ~1.5 GiB du cho WS -&gt; nguong an toan thuc te ~5,000-15,000 ket noi

=== PHAN B: KHUECH DAI PUB/SUB GIUA CAC GATEWAY ===
Gia dinh: 100,000 tin nhan/giay x 250 B/khung | G = 68 gateway | TB 1.38 gateway dich/nguoi
Mo hinh dinh tuyen          | Luot giao/s (toan cum) | Lang phi   | Bang thong Redis ra
----------------------------+------------------------+------------+--------------------
Pub/Sub toan cum (PSUB *)   |              6,800,000 |      98.0% | 1700.0 MB/s (13.60 Gbps)
Dich danh (PUBLISH gw:id)   |                138,000 |       0.0% | 34.5 MB/s (276 Mbps)
=&gt; Dinh tuyen dich danh giam 49.3x luong khung &amp; bang thong noi bo (khong dot CPU giai ma tin rac)!

=== PHAN C: BAO TAI KET NOI KHI DEPLOY (RECONNECT STORM) ===
Gia dinh: Cat ngang -&gt; noi lai trong 2s | Graceful Drain + jitter rai trong 180s
  1. Restart 1 gateway (~41,176 ket noi):
     - Khong drain (kill/recreate):   20,588 handshakes/s (TLS + HTTP 101 + Auth + Redis SADD + catch-up)
     - Drain + jitter (180s):         229 handshakes/s (giam 90x dinh bao!)
  2. Rolling deploy 10% cum (7 gateway = ~288,232 ket noi):
     - Khong drain (kill/recreate):   144,116 handshakes/s -&gt; sap Auth/LB!
     - Drain + jitter (180s):         1,601 handshakes/s (giam 90x dinh bao!)

=== PHAN D: UOC LUONG CHI PHI TANG KET NOI HANG THANG (30 NGAY - CHUA GOM CHAT API/DB/AUTH) ===
Session Registry Redis: 2,800,000 thiet bi x ~220 B = 0.57 GiB tho (1.43 GiB voi 2.5x headroom -&gt; 3 shard x 2 HA = 6 node)
Bang thong ra internet: payload TB 12.3 MB/s + heartbeat 3.7 MB/s = 41.4 TB/thang
Hang muc chi phi tang ket noi      | Uoc luong/thang | Ghi chu
-----------------------------------+-----------------+--------------------------------------------------
Gateway WS (68 node x $140)        |          $9,520 | 8 vCPU / 16 GiB RAM moi node
Redis Cluster (6 node x $120)      |            $720 | Session Registry + Sharded Pub/Sub
L4/L7 Load Balancer (HA)           |            $400 | Cap LB ket noi dai han
Chi phi tang ket noi (chua egress) |         $10,640 | 3.80 USD / 1,000 ket noi/thang (chua Chat API/DB/Auth)
Bang thong ra ($0.08/GB)           |          $3,314 | 41,429 GB/thang (AWS/GCP-class egress)
TONG TANG KET NOI (CO EGRESS)      |         $13,954 | 4.98 USD / 1,000 ket noi/thang (chua Chat API/DB/Auth)</div>

<div class="callout warn"><p><strong>Assumed Inputs vs. Derived Outputs (and Scope of Cost):</strong> Treat Demo 1 as a sensitivity calculator, not universal law. The <strong>inputs</strong> are <code>2M</code> users, <code>1.4</code> devices/user, <code>60 KiB</code> RAM/connection (real Node/V8 + kernel TCP buffers vary widely with TLS offload and <code>permessage-deflate</code> settings), <code>50,000</code> sockets/gateway, <code>100,000 msg/s</code>, <code>2 s</code> hard-reconnect burst vs. <code>180 s</code> drain window, and illustrative cloud prices (<code>$140</code> gateway node, <code>$0.08/GB</code> egress). The <strong>derived consequences</strong> (<code>68</code> gateways, <code>98.0%</code> broadcast waste / <code>49.3×</code> targeted reduction, <code>90×</code> storm cut, <code>$3.80</code> compute / <code>$4.98</code> with egress per 1,000 connections/month) cover the <strong>connection layer only</strong> (gateways + Redis registry/bus + LB + egress) — they do <strong>not</strong> include stateless Chat API compute, message databases, or Auth servers, which also carry deploy/reconnect load and must be budgeted separately.</p></div>

<h4>Three Linux OS ceilings that hit long before CPU hits 100%</h4>
<p>Before scaling past 10,000 concurrent sockets on any Linux box, tune three kernel limits (otherwise new connections fail with <code>EMFILE</code> or <code>EADDRNOTAVAIL</code> while CPU sits at 15%):</p>
<ul>
  <li><strong>File Descriptors (<code>ulimit -n</code> / <code>fs.file-max</code>):</strong> Every open TCP socket consumes one file descriptor. Linux defaults often cap a process at <code>1,024</code> or <code>4,096</code> FDs — leaving a 50,000-socket gateway crashing at connection #1,025! Production gateways raise soft/hard <code>nofile</code> limits to <code>100,000+</code> (in systemd <code>LimitNOFILE</code> or container ulimits).</li>
  <li><strong>Listen Backlog (<code>net.core.somaxconn</code>):</strong> During a burst of handshakes, the kernel queues incoming TCP SYN/completed connections in a backlog queue. Keep <code>somaxconn</code> raised (e.g., <code>4,096–65,535</code>) so short bursts do not drop SYN packets.</li>
  <li><strong>The 64k Ephemeral Port Ceiling between Load Balancer and Gateway:</strong> A TCP connection is identified by the 4-tuple <code>(src_ip, src_port, dst_ip, dst_port)</code>. Between <em>one</em> L7 reverse proxy IP (or an L4 proxy performing SNAT) and <em>one</em> gateway <code>ip:port</code>, the proxy only has ~<code>28,000–60,000</code> ephemeral source ports (<code>ip_local_port_range</code>)! To remove that 64k proxy-port bottleneck, give the proxy multiple source IPs, have the gateway listen on multiple ports, or use an <strong>L4 load balancer that preserves the client&apos;s source IP:port</strong> (transparent L4, DSR — Direct Server Return, or cloud NLB with source-IP preservation) so the 4-tuple never collides on the 64k ceiling. Even then, <strong>RAM, file descriptors (<code>ulimit -n</code>), and handshake/GC CPU remain the real per-gateway ceiling</strong> (which is why Demo 1 keeps a safe cap of <code>50,000</code> sockets per 16 GiB node).</li>
</ul>

<h3>3. Routing messages to the right gateway: Session Registry, multi-device, and crash cleanup</h3>

<p>Now imagine User A (connected to <code>gw-1</code>) sends a chat message to User B (connected simultaneously on an iPhone at <code>gw-2</code> and a MacBook at <code>gw-5</code>). How does the system know where User B&apos;s sockets live without broadcasting to all 68 gateways? You introduce a <strong>Session Registry (Connection Directory)</strong> in Redis Cluster.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Connect &amp; Register</span><span class="lz-d">Client upgrades to <code>gw-2</code> with a single-use auth ticket. <code>gw-2</code> stores the TCP socket in local RAM <code>Map&lt;connId, Socket&gt;</code> and writes <code>HSET sess:u_b phone_ios &quot;{gw:gw-2, connId, expiresAt}&quot;</code> with TTL.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Gateway Heartbeat Lease</span><span class="lz-d">Each gateway refreshes ONE lightweight cluster key <code>SET gw:alive:gw-2 1 EX 15</code> every 5 s (68 keys total, not 2.8M individual TTL updates per second!).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Persist Message First</span><span class="lz-d">User A sends the message via stateless Chat API (or WS forwarded to Chat Service). Chat Service verifies membership, assigns per-conversation <code>seq</code>, and persists durably (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Lookup &amp; Verify Liveness</span><span class="lz-d">Router reads <code>HGETALL sess:u_b</code> → gets <code>[phone@gw-2, laptop@gw-5, stale@gw-99]</code> and pipelines separate <code>GET gw:alive:gw-2</code>, <code>GET gw:alive:gw-5</code>, <code>GET gw:alive:gw-99</code> (so <code>ioredis.Cluster</code> routes each key to its owning slot; or store all 68 leases in one small single-slot Hash <code>gw:alive</code> with timestamps). <strong>Warning:</strong> multi-key <code>MGET</code> does NOT work across different hash slots on Redis Cluster — it fails with <code>CROSSSLOT</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Conditional Lazy Prune + Targeted Publish</span><span class="lz-d"><code>gw-99</code>&apos;s lease expired → router runs a conditional Lua <code>HDEL</code> (only deleting <code>stale</code> if its stored <code>connId</code>/<code>expiresAt</code> still match what was read), then executes targeted <code>SPUBLISH sgw:gw-2</code> and <code>SPUBLISH sgw:gw-5</code> (only 2 publishes, 0 waste!).</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Local Socket Dispatch</span><span class="lz-d"><code>gw-2</code> and <code>gw-5</code> receive the envelope, look up <code>connId</code> in O(1) RAM map, check the socket&apos;s outbound buffer cap, and push the WebSocket frame. If User B had 0 live devices, trigger Push/In-App (<a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Lesson 6.4</a>).</span></div>
</div>

<h4>Data structures inside the Session Registry</h4>
<p>Notice the clean separation between <strong>per-user multi-device mapping</strong> and <strong>per-gateway liveness</strong>:</p>
<ul>
  <li><strong>Per-user Hash <code>sess:{userId}</code>:</strong> Field = <code>deviceId</code> (or <code>connId</code> for multi-tab browsers — see <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">Socket.IO — 4.3 Multi-tab</a>), Value = compact JSON <code>{gw, connId, expiresAt}</code>. Why a Hash instead of a single string <code>user → gw</code>? Because one student routinely has LabFlow open on both a phone and a laptop connected to <em>two different gateways</em>! A single string overwrites the phone whenever the laptop connects.</li>
  <li><strong>Per-gateway lease key <code>gw:alive:{gwId}</code> (TTL 15 s — and its partition failure mode):</strong> Instead of running a massive background scan to delete 50,000 Redis Hash fields the instant a gateway crashes, every gateway refreshes one tiny key every 5 seconds. If <code>gw-99</code> gets OOM-killed (<code>SIGKILL</code>), <code>gw:alive:gw-99</code> vanishes within 15 seconds, and routers detect &amp; lazily prune ghost entries on the next lookup — avoiding a crash-time Redis write storm. <strong>Important edge case &amp; TTL trade-off:</strong> if a <em>healthy</em> gateway loses connectivity to Redis (network partition or failover stall &gt; 15 s), its <code>gw:alive</code> lease expires even though its 40,000 client sockets are still alive! Routers would then falsely <code>HDEL</code> live devices and treat those users as offline (even triggering spurious Push notifications). Two mandatory guards prevent permanent damage: (1) when a gateway reconnects to Redis and reacquires its lease after a gap, it <strong>must re-register (reconcile) all local active <code>sess:*</code> entries</strong> in batched pipelines; (2) routers must use a <strong>conditional Lua <code>HDEL</code></strong> comparing the exact <code>connId</code>/<code>expiresAt</code> read earlier so they never delete a freshly re-registered session. Choose the lease TTL consciously: a short <code>15 s</code> TTL cleans crashed nodes fast, but increases false deletions during brief Redis blips; a longer TTL (e.g., <code>30–45 s</code>) rides out transient blips at the cost of slower ghost cleanup.</li>
  <li><strong>Per-device expiration (<code>expiresAt</code> + Hash <code>EXPIRE</code>):</strong> Clients send application heartbeats every 25–30 s; gateways batch-refresh <code>expiresAt</code> periodically (e.g., every 60–90 s, NOT on every ping!) so Redis write load stays tiny (<code>2.8M / 90 s ≈ 31k HSET/s</code> easily handled by 3 Redis shards).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on <code>socket.on(&apos;close&apos;)</code> alone (or running multi-key <code>MGET</code> / unconditional <code>HDEL</code> on Redis Cluster).</strong> On a clean disconnect, your gateway runs <code>HDEL sess:u_b phone_ios</code> and everything looks tidy in local tests. In production, when a node loses power or hits kernel OOM (<code>exit 137</code>), <code>close</code> handlers <strong>never execute</strong> — leaving ghost mappings unless you pair gateway leases (<code>gw:alive:{gwId}</code>) with <code>expiresAt</code>. Conversely, when implementing lazy cleanup on Redis Cluster, never run <code>MGET gw:alive:gw-2 gw:alive:gw-5</code> (different hash slots throw <code>CROSSSLOT</code> — use pipelined single-key <code>GET</code>s or one single-slot Hash), always guard lazy deletes with conditional Lua compare-and-delete, and have gateways re-sync their local <code>sess:*</code> entries whenever a lost Redis lease is restored.</p></div>

<h3>4. Pub/Sub between gateways: global broadcast vs. targeted channels vs. Redis 7+ Sharded Pub/Sub</h3>

<p>In <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Socket.IO — 5.1 Why Redis adapter</a>, you saw how 4 workers share broadcasts via Redis Pub/Sub. Now look at what happens when you scale that exact pattern to <strong><code>G = 68</code> gateways</strong> backed by a <strong>Redis Cluster with <code>M</code> primary shards</strong> (throughout this lesson, <strong><code>G</code> = number of WebSocket gateways</strong> and <strong><code>M</code> = number of Redis Cluster shards</strong>):</p>

<table>
  <thead>
    <tr>
      <th>Inter-Gateway Bus Pattern</th>
      <th>How messages flow</th>
      <th>Frames delivered/sec at G=68, 100k msg/s</th>
      <th>Redis Cluster behavior (M shards)</th>
      <th>When to choose</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Global Pattern Pub/Sub</strong> (e.g. <code>PSUBSCRIBE chat:*</code> / classic <code>@socket.io/redis-adapter</code>)</td>
      <td>Every gateway subscribes to a global pattern; discards non-local rooms/users in memory</td>
      <td><code>6,800,000</code> (<code>98.0%</code> wasted!)</td>
      <td>Standard <code>PUBLISH</code> broadcasts across <strong>every</strong> Redis Cluster shard on the cluster bus (<code>O(M)</code>)</td>
      <td>Small clusters (2–8 workers), low msg/s, quick start with Socket.IO</td>
    </tr>
    <tr>
      <td><strong>2. Targeted Gateway Channel</strong> (<code>SUBSCRIBE gw:{id}</code> + Session Registry)</td>
      <td>Each gateway subscribes only to its own channel <code>gw:{id}</code>; sender publishes to target gateway(s)</td>
      <td><code>~138,000</code> (<code>0%</code> gateway waste, <code>49.3×</code> less!)</td>
      <td>Gateways stop wasting CPU, <em>but</em> standard <code>PUBLISH</code> still broadcasts across all <code>M</code> Redis Cluster shards!</td>
      <td>Single primary Redis (no Redis Cluster yet), moderate fleet (10–50 gateways) — measure your real ceiling with <code>redis-benchmark</code></td>
    </tr>
    <tr>
      <td><strong>3. Redis 7+ Sharded Pub/Sub</strong> (<code>SSUBSCRIBE</code> / <code>SPUBLISH sgw:{id}</code>)</td>
      <td>Same targeted <code>sgw:{id}</code> routing, hashed by channel name to <strong>one</strong> Redis Cluster hash slot</td>
      <td><code>~138,000</code> (<code>0%</code> gateway waste + <code>1/M</code> Redis shard bus!)</td>
      <td><code>SPUBLISH</code> routes <strong>only</strong> to the single shard owning that channel&apos;s hash slot (<code>1/M</code> bus traffic — scales horizontally!)</td>
      <td>Default production choice at 10–100+ gateways with Redis Cluster (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis — 11.4 Cluster</a>)</td>
    </tr>
    <tr>
      <td><strong>4. Direct gRPC Mesh / NATS / Kafka</strong></td>
      <td>Router pushes directly to gateway&apos;s gRPC stream or partitioned NATS/Kafka topic per gateway</td>
      <td><code>~138,000</code> (point-to-point, zero broker hop with direct gRPC)</td>
      <td>Bypasses Redis Pub/Sub entirely; adds flow control, backpressure, or durable replay (Kafka)</td>
      <td>Hyper-scale (&gt;100 gateways, &gt;500k msg/s) or strict per-gateway backpressure/replay</td>
    </tr>
  </tbody>
</table>

<h4>How Redis Cluster hash slots route Sharded Pub/Sub (and why you need <code>ioredis.Cluster</code>)</h4>
<p>Redis Cluster splits the keyspace into <strong><code>16,384</code> hash slots</strong> using <code>CRC16(name) mod 16384</code>, and divides those slots evenly across the <code>M</code> primary shards (for example, with <code>M = 3</code>: Shard 1 owns slots <code>0–5460</code>, Shard 2 owns <code>5461–10922</code>, Shard 3 owns <code>10923–16383</code>). With Sharded Pub/Sub, a channel name like <code>sgw:gw-2</code> hashes to exactly one slot on one shard, so <code>SPUBLISH</code> never floods the other <code>M − 1</code> shards over the internal cluster bus. <strong>Critical client detail:</strong> on a real Redis Cluster, a plain connection to one shard only receives sharded channels hosted on <em>that</em> shard — therefore every gateway and publisher must use a cluster-aware client (such as <code>new Redis.Cluster(...)</code> in <code>ioredis</code>), which inspects the slot map and automatically opens the <code>SSUBSCRIBE</code> connection to the exact shard owning <code>sgw:{gwId}</code>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Hash Channel</span><span class="lz-t"><code>CRC16(&quot;sgw:gw-2&quot;) mod 16384</code></span><span class="lz-d">Maps channel <code>sgw:gw-2</code> deterministically to one hash slot (e.g., slot <code>7,412</code>).</span></div>
  <div class="lz-step"><span class="lz-k">2. Route to 1/M Shard</span><span class="lz-t">Shard 2 owns slot <code>7,412</code></span><span class="lz-d"><code>ioredis.Cluster</code> sends <code>SPUBLISH</code> straight to Shard 2 — Shards 1 and 3 see <strong>0</strong> cluster-bus traffic!</span></div>
  <div class="lz-step"><span class="lz-k">3. Slot-Matched Sub</span><span class="lz-t"><code>gw-2</code>&apos;s cluster subscriber</span><span class="lz-d"><code>gw-2</code>&apos;s <code>ioredis.Cluster</code> client automatically opened its <code>SSUBSCRIBE sgw:gw-2</code> socket to Shard 2 and receives the <code>smessage</code> directly.</span></div>
</div>

<p>Let&apos;s verify Session Registry (pipelined <code>GET</code> + conditional Lua <code>HDEL</code>), all three Redis Pub/Sub command modes, AND slow-consumer backpressure live against a real standalone <strong>Redis 8.2.2</strong> instance using <code>ioredis 5.11.1</code> in Demo 2 (<code>chay/sysd-7-1-ket-noi/02-dinh-tuyen-va-pubsub-redis-that.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-1-ket-noi/02-dinh-tuyen-va-pubsub-redis-that.mjs (excerpt: Cluster-safe lease check, Lua prune &amp; Sharded Pub/Sub)</span>
<span class="tok-comment">// 1. Pipeline separate GETs (safe on Redis Cluster; multi-key MGET fails with CROSSSLOT across slots)</span>
const leasePipe = pub.pipeline();
for (const gw of uniqueGws) leasePipe.get(&#96;gw:alive:&#36;{gw}&#96;);
const leaseResults = await leasePipe.exec();
const aliveSet = new Set(uniqueGws.filter((_, idx) =&gt; leaseResults[idx]?.[1] === '1'));

<span class="tok-comment">// Conditional Lua HDEL: delete only if stored value still matches the stale entry we just read</span>
const conditionalHdelLua = &#96;
  local cur = redis.call('HGET', KEYS[1], ARGV[1])
  if cur == ARGV[2] then return redis.call('HDEL', KEYS[1], ARGV[1]) end
  return 0
&#96;;
for (const e of staleEntries) await pub.eval(conditionalHdelLua, 1, sessKey, e.deviceId, e.raw);

<span class="tok-comment">// 2. Redis 7+ Sharded Pub/Sub (use new Redis.Cluster(...) in production so ioredis routes to the owning shard)</span>
sub.on('smessage', (_ch, raw) =&gt; {
  m3TotalRecv++;
  const msg = JSON.parse(raw);
  if (gwUsers[i].has(msg.to)) m3Matched++; else m3Wasted++;
});
await sub.ssubscribe(&#96;sgw:&#36;{gwId}&#96;);
pipe3.spublish(&#96;sgw:&#36;{w.gw}&#96;, JSON.stringify(w));</code></pre>

<p>Real execution output on the authoring machine (macOS arm64, Node v26.8.1, single standalone Redis 8.2.2 on temporary port <code>18735</code> — frame counts are deterministic; elapsed milliseconds are from one live run and will vary on your machine):</p>

<div class="out">=== PHAN A: SESSION REGISTRY NHIEU THIET BI &amp; DON MAPPING MO COI ===
Dang ky ban dau cho u_cuong: 3 thiet bi (phone_ios@gw-2, laptop_mac@gw-5, tablet_old@gw-99 [sap])
  -&gt; Kiem lease bang pipeline GET (an toan cho Redis Cluster, tranh CROSSSLOT khi dung MGET)
  -&gt; Dinh tuyen dich danh toi cac thiet bi song (2): phone_ios@gw-2, laptop_mac@gw-5
  -&gt; Don lazy co dieu kien bang Lua (1): tablet_old (vi gw:alive:gw-99 het han &amp; khop connId/expiresAt da doc)
  -&gt; So thiet bi con lai trong sess:u_cuong sau khi don: 2

=== PHAN B: SO SANH 3 KIEN TRUC PUB/SUB TREN REDIS 8.2.2 THAT ===
Cau hinh: G = 6 gateway (moi gateway 1 ket noi sub doc lap) | 1500 tin nhan gui toi user ngau nhien
Che do Pub/Sub                  | Khung nhan | Khop user | Rac bo di | Ti le rac | Thoi gian (1 lan)
--------------------------------+------------+-----------+-----------+-----------+------------------
1. PSUBSCRIBE chat:user:*       |       9000 |      1500 |      7500 |     83.3% |           37.0 ms
2. Targeted SUBSCRIBE gw:{id}   |       1500 |      1500 |         0 |      0.0% |           11.6 ms
3. Sharded SSUBSCRIBE sgw:{id}  |       1500 |      1500 |         0 |      0.0% |           11.4 ms
=&gt; Muc giam khung noi bo (Targeted/Sharded vs Global PSUBSCRIBE): 6.0x
Luu y: Demo nay chay tren 1 redis-server don nen KHONG do duoc loi the lien shard (che do 2 &amp; 3 giong nhau la dung).
Tren Redis Cluster M shard (dung ioredis.Cluster): Che do 2 phat tan qua ca M shard; Che do 3 chi di 1/M shard giu hash slot.

=== PHAN C: BAO VE SLOW CONSUMER (BACKPRESSURE) CHONG OOM ===
  - sock_fast      | trang thai: OPEN   | da giao: 100/100 | maxQueue:  1 (0.3 KiB)
  - sock_elevator  | trang thai: CLOSED (4008 SLOW_CONSUMER tai khung #65) | maxQueue bi chan: 64 (16.0 KiB) -&gt; client tu noi lai &amp; sync ?after=seq</div>

<p>Read all three parts of that real Redis 8.2.2 output carefully:</p>
<ul>
  <li><strong>Multi-device + safe conditional crash cleanup (Part A):</strong> Even though <code>gw-99</code> died abruptly without firing a disconnect hook, checking <code>gw:alive:*</code> via Cluster-safe pipelined <code>GET</code>s routed cleanly to both active devices (<code>phone_ios@gw-2</code>, <code>laptop_mac@gw-5</code>) and conditionally pruned <code>tablet_old</code> via Lua compare-and-delete (<code>3 → 2</code> entries) without risking a race against a freshly reconnected session.</li>
  <li><strong>Exact <code>G×</code> frame reduction — and honest scope of Part B:</strong> With just <code>G = 6</code> gateways, global <code>PSUBSCRIBE</code> pushed <strong><code>9,000</code> frames</strong> over TCP so <code>7,500</code> (<code>83.3%</code>) could be parsed and thrown in the trash — taking <code>37.0 ms</code> vs. <code>11.6 ms</code> / <code>11.4 ms</code> for targeted modes (<code>0%</code> waste, exact <code>6.0×</code> fewer frames). <strong>Important caveat:</strong> this demo does <strong>NOT</strong> measure the inter-shard advantage of Sharded Pub/Sub because it runs against a single standalone <code>redis-server</code> — Modes 2 and 3 giving nearly identical numbers (<code>11.6 ms</code> vs. <code>11.4 ms</code>, both <code>1,500</code> frames) is expected! Demo 2 proves the <code>G×</code> targeted-vs-global reduction and verifies Redis 7+/8 <code>SPUBLISH</code>/<code>SSUBSCRIBE</code>/<code>smessage</code> behavior; to empirically measure the <code>1/M</code> cluster-bus advantage, spin up a 3-node cluster with <code>redis-server --cluster-enabled yes</code> and count inter-node cluster-bus traffic under <code>PUBLISH</code> vs. <code>SPUBLISH</code>. And remember from <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis — 8.1 Pub/Sub</a>: Redis Pub/Sub (including Sharded Pub/Sub) is <strong>fire-and-forget</strong> — it never stores messages. That is why chat messages are ALWAYS persisted in the database <em>before</em> publishing to the gateway bus, so any dropped pub/sub frame is recovered via <code>?after=seq</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a>).</li>
  <li><strong>Slow Consumer Backpressure (Part C):</strong> One student walks into a basement elevator on weak 4G; their TCP receive window drops to zero while their busy club group posts 100 messages/second. If your gateway keeps calling <code>socket.write()</code> blindly, Node buffers unsent bytes in heap RAM until the Linux OOM killer terminates the entire gateway process (<code>exit 137</code>), kicking out <strong>49,999 healthy users</strong>! Checking per-socket outbound queue length / <code>socket.writableLength</code> (or WebSocket <code>bufferedAmount</code>) caps <code>sock_elevator</code> at <code>64</code> frames (<code>16.0 KiB</code>), closes <em>only that one socket</em> with custom code <code>4008 SLOW_CONSUMER</code> at frame <code>#65</code>, and lets it reconnect and catch up via HTTP sync once signal returns.</li>
</ul>

<h4>When is Socket.IO enough — and when should you build custom WebSocket gateways?</h4>
<p>Students who took <a href="/courses/socket-io">the Socket.IO course</a> often ask whether they should throw Socket.IO away at scale. The honest engineering answer is a trade-off table, not dogma:</p>
<ul>
  <li><strong>Keep Socket.IO (up to tens of thousands of connections, small/medium teams):</strong> You get automatic reconnection, HTTP long-polling fallback behind hostile corporate proxies, rooms, namespaces, and acknowledgements out of the box. Before adding workers, follow <a href="/courses/socket-io/learn?lessonSlug=io-5-4-checklist">Socket.IO — 5.4 Scaling checklist</a>, study Redis failure modes in <a href="/courses/socket-io/learn?lessonSlug=io-5-3-redis-down">5.3 Redis down</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-4-scale-adapter-backpressure">Node.js — 11.4 Adapter, sticky sessions &amp; backpressure</a>, and switch from the classic global Pub/Sub adapter to <strong><code>@socket.io/redis-adapter</code> sharded mode (Redis 7+)</strong> or <strong><code>@socket.io/redis-streams-adapter</code></strong> to eliminate cluster-bus broadcast amplification!</li>
  <li><strong>Move to thin raw WebSocket gateways (<code>ws</code> / <code>uWebSockets.js</code> / Go / Rust) + explicit Session Registry:</strong> Once you cross ~100,000+ concurrent connections, need strict control over per-connection memory (no Engine.IO framing overhead or long-polling sticky-session constraints), support native mobile/IoT clients speaking compact binary/JSON protocols, or want independent deploy cycles for stateless Chat APIs vs. long-lived connection gateways.</li>
</ul>

<h3>5. Zero-downtime deployment without dropping connections: graceful draining and surviving reconnect storms</h3>

<p>Deploying a stateless HTTP API without dropping requests is straightforward: remove the old container from nginx, wait 10 seconds for in-flight HTTP responses to finish, and stop (<a href="/courses/nginx/learn?lessonSlug=nginx-9-5-deploy-khong-rot-request">Nginx — 9.5 Zero-downtime deploy</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS — 3.2 Graceful shutdown</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-5-deploy-khong-gian-doan">Node.js — 17.5 Zero-downtime deploy</a>). <strong>Do that on a WebSocket gateway and you trigger a production outage.</strong> Why? Because WebSocket connections never &quot;finish&quot; in 10 seconds — after 10 seconds, your orchestrator sends <code>SIGKILL</code>, snapping 50,000 live TCP pipes simultaneously!</p>

<p>Every mobile app and browser tab detects the broken socket and reconnects within 1–2 seconds. Every reconnect triggers a full <strong>TLS handshake + HTTP 101 Upgrade + Auth ticket/JWT verification + Redis Session Registry write + missed-message catch-up DB query</strong>. That is a <strong>Reconnect Storm (Thundering Herd)</strong>: your own deploy turns your users into a DDoS botnet aimed straight at your Auth service and database!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Boot <code>gw-new</code> &amp; Pass Readiness</span><span class="lz-d">Start the new gateway version; wait until it subscribes to its Redis channel <code>sgw:gw-new</code>, registers <code>gw:alive:gw-new</code>, and returns <code>200 OK</code> on <code>/readyz</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Mark <code>gw-old</code> NotReady (<code>503</code>)</span><span class="lz-d">On <code>SIGTERM</code>, <code>gw-old</code> flips <code>/readyz</code> from <code>200</code> → <code>503 DRAINING</code> and rejects new HTTP <code>Upgrade</code> requests. The Load Balancer routes all new handshakes exclusively to <code>gw-new</code> while keeping existing TCP pipes alive.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Flush In-Flight Frames</span><span class="lz-d">Wait a short propagation window (5–10 s for LB health checks to deregister <code>gw-old</code>) while continuing to deliver any in-flight messages already routed to <code>gw-old</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Staggered Wave Close + Jitter</span><span class="lz-d">Instead of closing all 50,000 sockets at <code>t = 0</code>, divide sockets into small waves across <code>120–300 s</code>. For each wave, send a control hint (<code>{action:&quot;reconnect&quot;}</code>) + RFC 6455 Close frame <code>1001 Going Away</code>; clients reconnect immediately to <code>gw-new</code> (with small client-side jitter).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Unsubscribe &amp; Clean Exit <code>0</code></span><span class="lz-d">Once <code>activeConns === 0</code> (or drain deadline hits), clean up <code>gw:alive:gw-old</code>, unsubscribe from Redis, close the server, and exit <code>0</code>. Ensure orchestrator <code>terminationGracePeriodSeconds</code> (e.g., <code>360 s</code>) exceeds your drain window!</span></div>
</div>

<p>Below is the reference nginx upstream + Kubernetes pod grace-period configuration required for real WebSocket draining <em>(illustrative configuration — not executed here because no nginx/Kubernetes daemon runs in this environment; Demo 3 below executes the exact same <code>/readyz</code> 503 + RFC 6455 <code>1001 Going Away</code> blue/green drain live over localhost TCP sockets)</em>:</p>

<pre><code class="language-text"># Illustrative nginx WebSocket proxy snippet (note timeouts &amp; Upgrade headers)
map &#36;http_upgrade &#36;connection_upgrade {
    default upgrade;
    ''      close;
}

location /ws {
    proxy_pass http://ws_gateways;
    proxy_http_version 1.1;
    proxy_set_header Upgrade &#36;http_upgrade;
    proxy_set_header Connection &#36;connection_upgrade;
    proxy_set_header X-Real-IP &#36;remote_addr;
    proxy_read_timeout 3600s;      # Never keep default 60s! Pair with 25-30s app ping/pong
    proxy_send_timeout 60s;
}

# Illustrative Kubernetes Deployment excerpt (default 30s SIGKILLs draining gateways!)
# spec.template.spec.terminationGracePeriodSeconds: 360   # Must be &gt; drain window (180-300s) + LB delay</code></pre>

<p>Now let&apos;s prove both halves in Demo 3 (<code>chay/sysd-7-1-ket-noi/03-deploy-khong-cat-ket-noi.mjs</code>): <strong>Part A</strong> spins up two real RFC 6455 WebSocket gateways (<code>gw-old</code> on port <code>18736</code>, <code>gw-new</code> on port <code>18737</code>) behind a live L7 reverse proxy (port <code>18738</code>) with 12 real TCP clients (a compressed localhost harness where the in-process mini-LB observes <code>isReady() === false</code> instantly, so Step 3 uses <code>sleep(50)</code> ms instead of the <code>5–10 s</code> LB propagation wait required in production); <strong>Part B</strong> runs a <strong>deterministic queue simulation</strong> (not a live Auth server benchmark) of a <code>50,000</code>-socket reconnect storm against an Auth+LB capacity ceiling of <code>5,000 handshakes/s</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-1-ket-noi/03-deploy-khong-cat-ket-noi.mjs (excerpt: localhost drain aligned to the 5-step diagram)</span>
<span class="tok-comment">// Step 1 (already done above): lb.addBackend(gwNew) after gw-new passes /readyz</span>
gwOld.setDraining();                            <span class="tok-comment">// Step 2: /readyz -&gt; 503 so LB routes new upgrades to gw-new</span>
gwOld.broadcastText({ phase: 'during', seq: 2 }); <span class="tok-comment">// Step 3: flush in-flight frames &amp; wait for LB deregistration</span>
await sleep(50);                                <span class="tok-comment">// (50ms on localhost mini-LB; production must wait 5-10s!)</span>

const allOld = [...gwOld.sockets];
const waveSize = Math.ceil(allOld.length / 4);  <span class="tok-comment">// Step 4: drain in 4 staggered waves (RFC 6455 code 1001)</span>
for (let w = 0; w &lt; allOld.length; w += waveSize) {
  for (const s of allOld.slice(w, w + waveSize)) {
    if (!s.destroyed &amp;&amp; s.writable) {
      s.write(encodeCloseFrame(1001, 'gateway draining'));
      s.end();
    }
  }
  await sleep(60);                              <span class="tok-comment">// (compressed on localhost; production spreads over 120-300s)</span>
}
<span class="tok-comment">// Step 5: once activeConns === 0, gw-old exits 0 and gw-new serves all post-deploy traffic</span></code></pre>

<p>Real execution output on the authoring machine (macOS arm64, Node v26.8.1 — Part A ran live over <code>127.0.0.1</code> TCP sockets; Part B is a deterministic discrete-time simulation, not a live Auth benchmark):</p>

<div class="out">=== PHAN A: CHAY THAT BLUE/GREEN WEBSOCKET RFC 6455 TREN 127.0.0.1 ===
So client that: 12 | Cong: gw-old=18736, gw-new=18737, L7-LB=18738
Kich ban deploy            | Tin nhan du | Mat tin | Close 1001 | Dut ngang | Dinh noi lai cung luc | Sang gw-new
---------------------------+-------------+---------+------------+-----------+-----------------------+------------
1. Hard Kill (khong drain) |       24/36 |      12 |          0 |        12 |                    12 |       12/12
2. Graceful Drain + 4 dot  |       36/36 |       0 |         12 |         0 |                     3 |       12/12

=== PHAN B: MO PHONG BAO TAI KET NOI (RECONNECT STORM) ===
Gia dinh: 50,000 ket noi/gateway | Tran Auth+LB: 5,000 handshakes/s | Hang doi cho toi da: 2x tran
Chien luoc deploy               | Dinh req/s | % Tran Auth | Bi tu choi 503 | Hoan tat
--------------------------------+------------+-------------+----------------+---------
1. Hard Kill (noi lai trong 2s) |     25,000 |      500.0% |         35,000 |       3s
2. Close 1001 KHONG jitter (2s) |     25,000 |      500.0% |         35,000 |       3s
3. Drain + jitter (60s)         |        835 |       16.7% |              0 |      60s
4. Drain + jitter (180s)        |        279 |        5.6% |              0 |     180s</div>

<p><strong>Check the Part B arithmetic yourself (deterministic queue model):</strong> With <code>50,000</code> sockets reconnecting over <code>2 s</code> (<code>25,000/s</code>), an Auth+LB capacity of <code>cap = 5,000/s</code>, and a max waiting queue of <code>2 × cap = 10,000</code>: at <em>second 0</em>, <code>25,000</code> arrive → queue caps at <code>10,000</code> (<code>15,000</code> rejected with <code>503</code>), <code>5,000</code> are served, leaving <code>5,000</code> backlog; at <em>second 1</em>, <code>5,000 + 25,000 = 30,000</code> → capped at <code>10,000</code> (<code>20,000</code> rejected with <code>503</code>), <code>5,000</code> served, leaving <code>5,000</code>; at <em>second 2</em>, the final <code>5,000</code> backlog is served. Total served = <code>5,000/s × 3 s = 15,000</code>, so total <code>503</code> rejections = <code>15,000 + 20,000 = 35,000</code> (<code>50,000 − 15,000 = 35,000</code>)!</p>

<div class="callout warn"><p><strong>Preserving state across reconnects (why catch-up sync can still kill your database):</strong> Reconnecting a WebSocket is only half the work. Because single-use WS tickets expire immediately, the reconnecting client must first use its session/refresh token to mint a fresh short-lived WS ticket (or a signed resume token), then send its local <code>lastSeq</code> cursor to fetch missed messages via <code>?after=seq</code>. Crucially, the <strong>thin WebSocket Gateway must NOT query the database or replay history itself</strong> — delegate catch-up to the <strong>stateless Chat API</strong> behind dedicated catch-up rate limits/queues and lazy per-visible-channel fetching, because 50,000 simultaneous <code>?after=seq</code> catch-up queries form a secondary database storm even if your gateways survive the handshake! (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a> dives deep into <code>seq</code> allocation and idempotent sync.)</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking RFC 6455 <code>Close 1001 Going Away</code> alone stops a Reconnect Storm (or forgetting orchestrator grace timeouts).</strong> Look at Rows 1 and 2 of Demo 3 Part B: sending polite <code>Close 1001</code> to all <code>50,000</code> sockets at the same instant STILL hits Auth+LB at <strong><code>25,000 req/s</code></strong> (<code>500%</code> of capacity) and rejects <strong><code>35,000</code> clients with <code>503</code></strong>! Graceful draining requires <strong>BOTH</strong> (a) staggering / jitter across <code>60–180+ s</code> (dropping peak load to <code>835</code> or <code>279 req/s</code> with <code>0</code> rejections) <strong>AND</strong> (b) client-side exponential backoff with full jitter for <em>unplanned</em> crashes when the gateway cannot send <code>1001</code> at all. On Kubernetes/Docker, also raise <code>terminationGracePeriodSeconds</code> / <code>stop_grace_period</code> above your drain window — otherwise Docker sends <code>SIGKILL</code> after 10 seconds (Kubernetes after 30 seconds), turning your carefully written drain back into Row 1!</p></div>

<h3>6. Security / attacker perspective &amp; &quot;What if…?&quot; failure modes</h3>

<p>A public WebSocket endpoint is a stateful TCP target exposed to the open internet — attackers love long-lived sockets because holding them open costs the attacker almost nothing while tying up your gateway RAM and file descriptors:</p>
<ul>
  <li><strong>Connection Exhaustion / Slowloris-over-WS:</strong> A botnet opens 50,000 idle WebSocket connections from cheap proxies to exhaust RAM/FDs on your gateways. <em>Defense:</em> authenticate <strong>before</strong> or immediately at the HTTP Upgrade handshake via a short-lived single-use ticket (never accept unauthenticated long-lived sockets), enforce edge IP handshake rate limits (<a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>; deeper mitigation will be covered in <a href="/courses/ddos-protection">/courses/ddos-protection</a>), cap concurrent devices per user (e.g., max 5–10 active sockets/account, evicting the oldest), and drop sockets that fail to complete handshake/auth within 5–10 seconds.</li>
  <li><strong>Cross-Site WebSocket Hijacking (CSWSH):</strong> Unlike <code>fetch()</code>, the browser&apos;s <code>new WebSocket(&apos;wss://api.labflow.edu/ws&apos;)</code> does <strong>not</strong> enforce CORS preflight — it automatically attaches your user&apos;s ambient session cookies! A malicious site can open a WebSocket to your backend as the logged-in victim and read their private chat stream. <em>Defense:</em> strictly validate the <code>Origin</code> header on every HTTP Upgrade request AND prefer single-use tickets obtained from a CORS/CSRF-protected POST endpoint over ambient cookies.</li>
  <li><strong>Oversized Frame &amp; <code>permessage-deflate</code> Memory Bomb:</strong> Sending a 50 MB JSON frame or a tiny highly compressed zlib bomb via WebSocket <code>permessage-deflate</code> can spike V8 heap usage and OOM-kill a shared gateway. <em>Defense:</em> set strict <code>maxPayload</code> (e.g., <code>16–64 KiB</code> for text chat; route files/images via presigned URLs to R2 as in Lesson 3.4) and disable <code>permessage-deflate</code> at high connection counts (or cap zlib window bits and concurrency strictly).</li>
  <li><strong>Zombie Sessions After Logout / Account Ban:</strong> A user resets a compromised password or an admin bans a spammer, yet their 6-hour-old WebSocket stays open because auth only ran during the initial Upgrade! <em>Defense:</em> maintain a control topic via your Session Registry so password reset / logout / ban immediately publishes <code>{type:&quot;FORCE_DISCONNECT&quot;, userId}</code> to the exact gateway(s) holding their sockets, plus periodically re-check session revocation.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if a Redis Pub/Sub shard fails over for 5 seconds?</div><div class="lz-nsub">Gateways keep all existing client WebSockets open (never drop 50,000 clients just because Redis blipped!), auto-reconnect their <code>ioredis</code> subscriber client, and re-run <code>SSUBSCRIBE sgw:{id}</code> on reconnect. Any message published during those 5 seconds is already saved in the chat database; clients detect the <code>seq</code> gap on the next message (or on periodic sync) and fetch missed messages via HTTP <code>?after=seq</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if a student enters an elevator and loses signal without closing TCP (half-open socket)?</div><div class="lz-nsub">TCP does not send a FIN packet when cell coverage disappears — the gateway thinks the socket is still open! Solve with bidirectional <strong>heartbeat ping/pong</strong> (e.g., ping every 25 s, close if no pong within 10–15 s) so the gateway frees RAM/FD promptly and removes the stale device from <code>sess:{userId}</code>, allowing Push notifications to take over.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if one gateway node crashes abruptly (hardware fault or OOM exit 137)?</div><div class="lz-nsub">No <code>Close 1001</code> is sent. Survival depends on <strong>client-side truncated exponential backoff + full jitter</strong> (e.g., random delay in <code>[0, min(30s, 1s × 2^attempt)]</code>) so 50,000 disconnected phones spread their reconnects naturally instead of hammering Auth in lockstep, paired with rate-limited <code>?after=seq</code> catch-up on Chat API and <code>gw:alive:{id}</code> TTL expiry (15 s) with conditional Lua pruning.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if an edge proxy or campus Wi-Fi NAT drops idle WebSocket streams?</div><div class="lz-nsub">Separate two distinct limits: on <code>cuongthai.com</code>, Cloudflare returns HTTP <code>524</code> if an origin takes &gt; ~100–125 s to answer an HTTP request (not a WebSocket code), whereas intermediate proxies, nginx (default <code>proxy_read_timeout 60s</code>), and campus Wi-Fi NAT tables silently evict <em>idle</em> TCP/WebSocket flows with no traffic. Sending lightweight WebSocket <code>PING</code>/<code>PONG</code> frames well under 100 s (e.g., every <code>25–30 s</code>, costing ~<code>40 B / 30 s ≈ 3.7 MB/s</code> across <code>2.8M</code> connections in Demo 1) keeps NAT/proxy state alive and detects broken paths quickly.</div></div></div>
</div>

<h4>Verified real-world incidents &amp; how to prevent them</h4>
<p>Reconnect storms and thundering-herd cascades are not theoretical — large real-time chat services have published detailed post-mortems on them:</p>
<ul>
  <li><strong>Slack — Global Outage on January 4, 2021</strong> (source: Slack Engineering post-mortem, <em>&quot;Slack&apos;s Outage on January 4th 2021&quot;</em>, Feb 2021): On the first workday after the holidays, a sharp surge of clients connecting with cold caches overloaded AWS Transit Gateways connecting Slack&apos;s VPCs. Packet loss degraded live traffic and stalled web workers (causing autoscaling to misread low CPU and scale <em>down</em>), while Slack&apos;s internal <code>provision-service</code> hammered the degraded network and hit open-file limits and timeouts while trying to scale back up. <em>Prevention:</em> pre-scale network transit capacity ahead of predictable traffic cliffs, safeguard autoscaling/provisioning against network-induced stalls and retry amplification, and decouple reconnect handshakes from heavy cold-cache fetches.</li>
  <li><strong>Slack — Incident on February 22, 2022 (&quot;2-22-22&quot;)</strong> (source: Slack Engineering post-mortem, <em>&quot;Slack&apos;s Incident on 2-22-22&quot;</em>, Apr 2022): During a routine 25% percentage-based rollout upgrading Consul agents, restarting agents on Memcached hosts briefly deregistered and re-registered those nodes; Slack&apos;s cache control plane (<em>Mcrib</em>) swiftly swapped them with empty spares and flushed rejoined nodes, tanking the cache hit rate. Reconnecting/booting clients then triggered a thundering herd of expensive cross-shard Group DM scatter queries against Vitess/MySQL, causing timeouts that prevented caches from refilling. <em>Prevention:</em> actively throttle/shed client boot and <code>?after=seq</code> catch-up traffic at the API edge (keeping already-connected users online while databases recover), eliminate scatter queries on reconnect, and serve metadata from edge caches.</li>
  <li><strong>Canonical engineering references:</strong> Marc Brooker&apos;s AWS Builders&apos; Library essay <em>&quot;Timeouts, retries, and backoff with jitter&quot;</em> (AWS, 2019) and Chapter 21 <em>&quot;Handling Overload&quot;</em> of the Google SRE Book (2016) formalize why unjittered retries and synchronized reconnects amplify overload — and why full jitter plus server-side admission control are non-negotiable.</li>
</ul>

<h3>7. How companies run WebSocket gateways in production</h3>

<ul>
  <li><strong>Two public real-world architectures that decouple stateful gateways from business logic:</strong>
    <ul>
      <li><strong>Slack (<em>&quot;Real-time Messaging&quot;</em>, Slack Engineering, April 2023; <em>&quot;Flannel: An Application-Level Edge Cache to Make Slack Scale&quot;</em>, May 2017):</strong> Splits stateful edge <strong>Gateway Servers (GS)</strong> deployed across global regions to hold long-lived client WebSockets and subscriptions from stateful <strong>Channel Servers (CS)</strong> (consistent-hashed in-memory routing), <strong>Presence Servers (PS)</strong>, and stateless <strong>Admin Servers (AS)</strong> / web app tier. During regional failures or maintenance, Slack uses a dedicated <strong>draining mechanism</strong> to migrate connected users smoothly to the nearest healthy region, while its application-level edge cache (<strong>Flannel</strong>) serves user/channel metadata close to users so client boots and reconnects do not hammer core databases.</li>
      <li><strong>Discord (<em>&quot;How Discord Scaled Elixir to 5,000,000 Concurrent Users&quot;</em>, July 2017; <em>&quot;Using Rust to Scale Elixir for 11 Million Concurrent Users&quot;</em>, May 2019; Discord Gateway API):</strong> Runs a dedicated stateful <strong>Elixir WebSocket Gateway</strong> tier (one lightweight BEAM <code>GenServer</code> session process per connection, batching cross-node guild fan-out with <strong>Manifold</strong> and accelerating large mutable member lists with Rust NIFs via <strong>Rustler</strong>) decoupled from stateless REST APIs and message storage. For rolling deploys and migrations without full cold-boot storms, the Gateway protocol defines explicit opcodes: the server sends <strong><code>Opcode 7 RECONNECT</code></strong>, and clients reconnect to <code>resume_gateway_url</code> with <strong><code>Opcode 6 RESUME</code></strong> (sending <code>token</code>, <code>session_id</code>, and last <code>seq</code>) to replay only missed events instead of running a full <code>Opcode 2 IDENTIFY</code>. <em>(Note: real per-server socket ceilings vary dramatically by runtime, TLS offload, and payload profile — always benchmark your own stack rather than copying a single headline number.)</em></li>
    </ul>
  </li>
  <li><strong>Recommended architectural rule — keep gateways thin and deploy them rarely:</strong> Placing fast-changing product code (UI badges, billing rules, moderation logic) inside the same process holding tens of thousands of live TCP sockets forces frequent socket drops. Keep business logic in stateless services that deploy freely, and keep the thin Connection Gateway tier stable so it deploys infrequently with staggered draining.</li>
  <li><strong>This lesson&apos;s recommended 3-stage scaling roadmap (do not over-engineer on day one):</strong>
    <ol>
      <li><em>Stage 1 (0–5,000 conns, like <code>cuongthai.com</code> on 1 VPS 6 GB RAM):</em> Single Express + Socket.IO server behind nginx (with <code>Upgrade</code> headers + <code>proxy_read_timeout 3600s</code>) and Cloudflare (keep WebSocket ping/pong &lt; 100 s, e.g. 25 s, while remembering Cloudflare&apos;s ~100–125 s HTTP 524 limit for long HTTP origin calls). Remember <code>cuongthai.com</code>&apos;s real <strong>18/08/2026</strong> (wrong Dockerfile → 7-minute 502) and <strong>06/07/2026</strong> (deploy race → <code>Exited 137</code>) deploy incidents: automate pre-push smoke tests and forbid concurrent deploys before thinking about multi-node gateways!</li>
      <li><em>Stage 2 (5,000–100,000 conns):</em> 2–4 gateway nodes behind L7 LB + Socket.IO sharded Redis adapter (or Redis Streams adapter), sticky sessions if long-polling is enabled, and graceful drain script.</li>
      <li><em>Stage 3 (100,000–millions of conns):</em> Dedicated thin raw WebSocket gateways (Node/<code>ws</code> or Go/Rust/Elixir), transparent/DSR L4 load balancing (preserving client source IP) to bypass 64k proxy ephemeral port limits, Redis Cluster Session Registry + <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> (or direct gRPC mesh), rate-limited <code>?after=seq</code> catch-up APIs, and wave rollouts (<code>1% → 10% → 50% → 100%</code>).</li>
    </ol>
  </li>
  <li><strong>Monitor the exact metrics that catch gateway rot before users complain:</strong> Active connections per gateway (watch for uneven skew after deploys — rebalance by capping max connection age at 4–8 hours with jitter!), handshakes/sec, abnormal close ratio (<code>1006</code> vs. clean <code>1000</code>/<code>1001</code>), slow-consumer kicks (<code>4008</code>), open FDs vs. <code>ulimit -n</code>, V8 heap/RSS memory, and Redis Pub/Sub dispatch lag.</li>
  <li><strong>Load-test real concurrent connections before launching:</strong> Never extrapolate 100 local sockets to 50,000 production sockets — run staged WebSocket soak tests with k6 (covered further in <a href="/courses/performance-load-testing">/courses/performance-load-testing</a> and <a href="/courses/incident-response">/courses/incident-response</a>) to measure your real KiB/connection and GC pause times under load.</li>
</ul>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;We added a second Node.js server behind nginx for our chat app, and now half of our users don&apos;t receive real-time messages. Why, and how do you fix it?&quot;</strong>
    <br><em>Short model answer:</em> WebSocket connections are stateful in each server&apos;s RAM. When User A sends a message through Server 1, Server 1&apos;s in-memory socket map does not contain User B&apos;s socket on Server 2. Fix it by adding a cross-node routing layer — for small Socket.IO clusters, attach a Redis adapter (<a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Socket.IO — 5.1</a>); at larger scale, store <code>user → gateway</code> mappings in a Redis Session Registry and publish to the target gateway&apos;s channel.
    <br><em>Follow-up &quot;why&quot;:</em> &quot;Can sticky sessions on nginx alone solve this?&quot; (Answer: No! Sticky sessions only pin <em>one user&apos;s</em> requests to the same server — User A on Server 1 still cannot reach User B on Server 2 without an inter-server bus.)
    <br><em>Common mistake:</em> Confusing sticky sessions (same client → same server) with cross-server message routing (Client A on Server 1 → Client B on Server 2).</li>
  <li><strong>[1–2 years] &quot;At 60 WebSocket gateways and 100,000 messages/sec, our Redis CPU and gateway network just hit 100% with classic Pub/Sub. What went wrong?&quot;</strong>
    <br><em>Short model answer:</em> Classic global pattern Pub/Sub (<code>PSUBSCRIBE</code>) broadcasts every message to all <code>G = 60</code> gateways, creating <code>O(G)</code> fan-out amplification — <code>98%</code> of frames are received, parsed, and discarded as waste! Switch to a <strong>Session Registry</strong> (<code>sess:{userId}</code> Hash) + <strong>targeted per-gateway channels</strong> using <strong>Redis 7+ Sharded Pub/Sub (<code>SPUBLISH</code>/<code>SSUBSCRIBE sgw:{id}</code>)</strong> so each message crosses only the 1 Redis shard owning that channel slot and reaches only the 1–2 gateways holding the recipient&apos;s devices.
    <br><em>Follow-up &quot;why&quot;:</em> &quot;Why isn&apos;t targeted <code>PUBLISH gw:{id}</code> enough once you scale Redis itself to Redis Cluster?&quot; (Answer: Standard <code>PUBLISH</code> still broadcasts across every shard on the Redis Cluster internal bus; only Redis 7+ <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> pins channel traffic to a single hash slot/shard.)
    <br><em>Common mistake:</em> Saying &quot;just add more Redis Cluster shards&quot; — with classic <code>PUBLISH</code>, adding more shards actually <em>increases</em> internal cluster-bus broadcast traffic!</li>
  <li><strong>[2–3 years] &quot;How do you deploy a new version of a WebSocket gateway holding 50,000 live connections without dropping messages or crashing your Auth service?&quot;</strong>
    <br><em>Short model answer:</em> First, decouple stateless business logic from thin gateways so gateway deploys are rare. When deploying a gateway: (1) boot <code>gw-new</code> and pass <code>/readyz</code>; (2) flip <code>gw-old</code> <code>/readyz</code> to <code>503</code> so the LB routes new upgrades to <code>gw-new</code>; (3) drain existing sockets in staggered jittered waves over <code>120–300 s</code> using RFC 6455 <code>Close 1001 Going Away</code> after flushing in-flight frames; (4) raise orchestrator <code>terminationGracePeriodSeconds</code> above the drain window; (5) pair with client-side exponential backoff + full jitter for unplanned crashes.
    <br><em>Follow-up &quot;why&quot;:</em> &quot;Why does sending <code>Close 1001</code> to all 50,000 clients at once still cause an outage?&quot; (Answer: Demo 3 proved unjittered <code>1001</code> creates the exact same <code>25,000 handshakes/s</code> Reconnect Storm as a hard kill, rejecting <code>35,000</code> clients with <code>503</code>.)
    <br><em>Common mistake:</em> Relying on default 10–30 second container shutdown grace periods or forgetting that clients also hit Auth + DB catch-up on every reconnect.</li>
  <li><strong>[Senior 3+ years] &quot;One gateway node&apos;s memory climbs steadily until OOM (exit 137) every evening, even though connection count stays flat at 45,000. Diagnose and design permanent guards.&quot;</strong>
    <br><em>Short model answer:</em> Three prime suspects on flat connection counts: (1) <strong>Slow consumers</strong> on poor mobile networks whose outbound send buffers grow unbounded in heap; (2) <strong><code>permessage-deflate</code> zlib compression contexts</strong> or oversized frames bloating memory; (3) <strong>Zombie half-open sockets</strong> accumulating from missing heartbeats. Permanent guards: enforce a strict per-socket outbound buffer high-water mark (disconnect only the slow socket with <code>4008 SLOW_CONSUMER</code> and let it resync via <code>?after=seq</code>), cap <code>maxPayload</code> and disable/bound compression, enforce 25 s ping/pong timeouts, and add gateway lease TTLs (<code>gw:alive:{id}</code>) paired with conditional Lua pruning and lease-recovery re-registration so crashed nodes clear ghost entries safely without false deletes on Redis blips.
    <br><em>Follow-up &quot;why&quot;:</em> &quot;Why disconnect a slow consumer instead of dropping individual messages silently?&quot; (Answer: Silently dropping messages inside a chat stream breaks conversation continuity and sequence ordering; cleanly closing with <code>4008</code> forces the client to reconnect and fetch the exact missing range via <code>?after=seq</code>.)
    <br><em>Common mistake:</em> Only increasing gateway RAM from 16 GiB to 64 GiB — an unbounded slow-consumer queue will eventually eat 64 GiB too and enlarge the blast radius when it crashes!</li>
</ol>

<h3>9. Step-by-step: run all three demos on your machine</h3>

<p>Demo 1 and Demo 3 require only <strong>Node 22+</strong> (zero external packages, zero Docker). Demo 2 uses a temporary local <code>redis-server</code> (port <code>18735</code>) via <code>cong-cu/redis-tam.mjs</code> + <code>ioredis</code> (already installed in this repo; on a fresh machine, make sure <code>redis-server</code> is on PATH and run <code>npm i ioredis</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Fleet RAM/FD sizing, O(G) Pub/Sub amplification, Reconnect Storm &amp; monthly cost model</span>
node chay/sysd-7-1-ket-noi/01-uoc-luong-gateway-va-chi-phi.mjs

<span class="tok-comment"># 2. Live Redis 8.2.2 benchmark: Session Registry, PSUBSCRIBE vs Targeted vs Sharded Pub/Sub &amp; Slow Consumer</span>
node chay/sysd-7-1-ket-noi/02-dinh-tuyen-va-pubsub-redis-that.mjs

<span class="tok-comment"># 3. Live RFC 6455 Blue/Green WebSocket drain on 127.0.0.1 + 50,000-socket Reconnect Storm simulation</span>
node chay/sysd-7-1-ket-noi/03-deploy-khong-cat-ket-noi.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Scale LabFlow Chat to 5M concurrent users (Demo 1):</strong> Run <code>CONCURRENT_USERS=5000000 CONNS_PER_GW=40000 DRAIN_WINDOW_S=300 node chay/sysd-7-1-ket-noi/01-uoc-luong-gateway-va-chi-phi.mjs</code>. Verify that <code>7,000,000</code> concurrent connections require <code>210</code> gateways (<code>+20%</code> HA), naive global <code>PSUBSCRIBE</code> explodes to <code>21,000,000</code> frames/s (<code>99.3%</code> waste, <code>42.00 Gbps</code> Redis outbound!) vs. <code>138,000</code> targeted (<strong><code>152.2×</code> reduction</strong>), a 300-second staggered drain cuts the 10% batch storm (<code>21</code> gateways) by <strong><code>150×</code></strong> (<code>349,997 → 2,333 handshakes/s</code>), and the <strong>connection-layer monthly cost</strong> with egress is <code>$34,996</code> (<code>$5.00</code> per 1,000 connections/month — excluding Chat API, DB, and Auth).</li>
    <li><strong>Increase gateway count and tighten slow-consumer guard on real Redis (Demo 2):</strong> Run <code>NUM_GATEWAYS=10 NUM_MESSAGES=2000 MAX_OUTBOUND_QUEUE=32 node chay/sysd-7-1-ket-noi/02-dinh-tuyen-va-pubsub-redis-that.mjs</code>. Confirm that global <code>PSUBSCRIBE</code> receives <code>20,000</code> frames with <code>18,000</code> wasted (<code>90.0%</code>), targeted gateway routing (<code>SUBSCRIBE gw:{id}</code> and <code>SSUBSCRIBE sgw:{id}</code>) delivers exact <code>2,000</code> frames with <code>0.0%</code> waste (<strong><code>10.0×</code> reduction</strong> vs. global <code>PSUBSCRIBE</code> — noting again that on standalone Redis this proves targeted routing and working <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> syntax, not inter-shard Cluster savings), and <code>sock_elevator</code> is closed with <code>4008 SLOW_CONSUMER</code> at frame <code>#33</code> (memory capped at <code>32</code> frames = <code>8.0 KiB</code>).</li>
    <li><strong>Stress-test a 100k-socket gateway against a tighter Auth ceiling (Demo 3):</strong> Run <code>STORM_CONNS=100000 AUTH_CAP_PER_SEC=4000 DRAIN_WINDOW_S=120 node chay/sysd-7-1-ket-noi/03-deploy-khong-cat-ket-noi.mjs</code>. Verify that in the deterministic queue simulation both Hard Kill and unjittered <code>Close 1001</code> peak at <code>50,001 req/s</code> (<code>1250.0%</code> of Auth cap) and reject <code>88,000</code> clients with <code>503</code>, while a <code>120 s</code> staggered drain with jitter drops the peak to <code>835 req/s</code> (<code>20.9%</code> of cap) with <strong><code>0</code> rejections</strong>.</li>
    <li><strong>Mini design-doc task (LabFlow AI):</strong> Draft a 10-line Connection Layer section for your LabFlow AI design doc specifying: (a) your target peak concurrent sockets and chosen RAM/socket + gateway count, (b) exact Redis key schema for multi-device Session Registry + gateway liveness lease TTL (with lease-recovery re-sync and conditional Lua prune), (c) your slow-consumer close code and max outbound buffer, and (d) your exact graceful drain window + orchestrator <code>terminationGracePeriodSeconds</code> + rate-limited <code>?after=seq</code> catch-up path.</li>
  </ol>
  <p><strong>Done when:</strong> (1) All three overridden runs match the exact deterministic figures above (<code>152.2×</code> Pub/Sub reduction &amp; <code>150×</code> storm reduction in Task 1; <code>10.0×</code> targeted vs. global frame reduction on standalone Redis &amp; <code>4008</code> at frame <code>#33</code> in Task 2; <code>88,000</code> rejected vs. <code>0</code> rejected at <code>835 req/s</code> in Task 3); and (2) you can answer this theory self-check without peeking — <em>&quot;With <code>M = 6</code> Redis Cluster shards and <code>G = 60</code> gateways, why does targeted <code>PUBLISH gw:gw-2</code> still saturate the Redis Cluster bus while <code>SPUBLISH sgw:gw-2</code> scales?&quot;</em> <strong>Model answer key:</strong> (a) standard <code>PUBLISH</code> broadcasts every message across the internal cluster bus to all <code>M = 6</code> shards (<code>O(M)</code> amplification); (b) <code>SPUBLISH</code> hashes the channel via <code>CRC16 mod 16384</code> to one slot owned by <code>1</code> shard (<code>1/M</code> bus traffic); (c) each gateway uses <code>ioredis.Cluster</code> so its <code>SSUBSCRIBE</code> connection attaches directly to that owning shard. <em>(Optional stretch: launch 3 nodes with <code>redis-server --cluster-enabled yes</code> and compare cluster-bus byte counts under <code>PUBLISH</code> vs. <code>SPUBLISH</code>.)</em></p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Stateful WebSocket Gateway</span><span class="v">A thin edge server holding tens of thousands of long-lived TCP/WebSocket connections in RAM, separated from stateless business-logic APIs.</span></div>
  <div class="kv"><span class="k">Session Registry</span><span class="v">A distributed directory (e.g., Redis Hash <code>sess:{userId}</code>) mapping each active user device to the exact gateway holding its live socket.</span></div>
  <div class="kv"><span class="k">Gateway Liveness Lease</span><span class="v">A short-TTL Redis key (<code>gw:alive:{id}</code>) refreshed by each gateway so routers detect crashed nodes and lazily prune ghost session mappings.</span></div>
  <div class="kv"><span class="k">Sharded Pub/Sub (Redis 7+)</span><span class="v"><code>SPUBLISH</code>/<code>SSUBSCRIBE</code> routing channel messages strictly to the single Redis Cluster shard owning that channel&apos;s hash slot instead of broadcasting cluster-wide.</span></div>
  <div class="kv"><span class="k">Slow Consumer Backpressure</span><span class="v">Capping per-socket outbound send queues and disconnecting stalled clients (<code>4008</code>) so one bad mobile connection cannot OOM-kill a shared gateway.</span></div>
  <div class="kv"><span class="k">Graceful Connection Draining</span><span class="v">Zero-downtime gateway deploy: flip <code>/readyz</code> to <code>503</code>, flush in-flight frames, then close existing sockets in jittered waves with RFC 6455 <code>1001 Going Away</code>.</span></div>
  <div class="kv"><span class="k">Reconnect Storm</span><span class="v">A self-inflicted Thundering Herd when tens of thousands of disconnected WebSocket clients simultaneously hit TLS, Auth, Redis, and DB catch-up.</span></div>
  <div class="kv"><span class="k">CSWSH</span><span class="v">Cross-Site WebSocket Hijacking: an attacker site opening a WebSocket with a victim&apos;s ambient browser cookies; blocked via <code>Origin</code> checks and single-use auth tickets.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>WebSocket gateways are <strong>stateful</strong>: unlike stateless HTTP servers, each socket pins kernel TCP + TLS + app RAM and a Linux file descriptor (<code>ulimit -n</code>) — keep gateways ultra-thin and decouple them from stateless Chat APIs so product code deploys freely.</li>
  <li>At <code>2.8M</code> concurrent connections (<code>68</code> gateways), naive global <code>PSUBSCRIBE</code> wastes <strong><code>98.0%</code></strong> of cross-gateway deliveries (<code>6.8M → 138k</code> frames/s, <code>49.3×</code> reduction via targeted routing), verified live on Redis 8.2.2 (exact <code>6.0×</code> reduction at 6 gateways, <code>10.0×</code> at 10 gateways).</li>
  <li>Use a multi-device <strong>Session Registry</strong> (<code>sess:{userId}</code> Hash) paired with <strong>gateway liveness leases</strong> (<code>gw:alive:{id}</code>) checked via Cluster-safe pipelined <code>GET</code>s (never multi-key <code>MGET</code> across slots!), guarded with conditional Lua <code>HDEL</code> and lease-recovery re-registration — and prefer <strong>Redis 7+ Sharded Pub/Sub</strong> (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code> via <code>ioredis.Cluster</code>) on Redis Cluster.</li>
  <li>Always bound per-socket outbound buffers: disconnecting a single stalled elevator socket with <code>4008 SLOW_CONSUMER</code> (at <code>16 KiB</code> in Demo 2) protects <code>49,999</code> healthy users from a gateway OOM (<code>exit 137</code>).</li>
  <li>RFC 6455 <code>Close 1001</code> alone does NOT stop a Reconnect Storm (Demo 3: still <code>25,000 req/s</code> and <code>35,000</code> rejected <code>503</code>s!). True zero-downtime deploys require <code>/readyz → 503</code> + <strong>staggered jittered draining</strong> (<code>0</code> dropped messages, <code>0</code> rejections) + orchestrator grace period longer than the drain window + client-side backoff with jitter + rate-limited <code>?after=seq</code> catch-up on Chat API.</li>
  <li>Defend WebSocket endpoints from abuse and proxy idle drops: authenticate pre-upgrade with single-use tickets, validate <code>Origin</code> against CSWSH, cap <code>maxPayload</code> and devices/user, push <code>FORCE_DISCONNECT</code> on bans/logouts, and send <code>25–30 s</code> ping/pong heartbeats (&lt; 100 s) to survive intermediate proxy and nginx idle timeouts.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation — Pub/Sub &amp; Sharded Pub/Sub</span><span class="lc-sub">Reference for <code>PUBLISH</code>/<code>SUBSCRIBE</code>, Redis 7+ Sharded Pub/Sub (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code>), Hash session registries, and key TTLs.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for <code>node:http</code> <code>upgrade</code> handling, <code>server.close()</code> / <code>closeAllConnections()</code>, and socket backpressure (<code>writableLength</code>).</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library</span><span class="lc-sub">Production engineering deep dives on timeouts, exponential backoff with jitter, graceful load shedding, and avoiding retry/reconnect storms.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google Site Reliability Engineering (SRE Book)</span><span class="lc-sub">Handling overload, preventing cascading failures across auth/backend tiers, and safe progressive rollouts.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · Case study: chat và trạng thái online</span>
<h2>Mở rộng tầng gateway WebSocket lên hàng triệu kết nối: định tuyến có trạng thái, pub/sub giữa các gateway và deploy không cắt kết nối</h2>
<p class="lead">Chương 7 đưa hệ thống chat thời gian thực đi xa hơn hẳn khung trả lời phỏng vấn 45 phút ở <a href="/courses/api-design/learn?lessonSlug=api-11-3-chat">API &amp; System Design — 11.5 Phỏng vấn: thiết kế API cho chat</a>. Với <strong>LabFlow Chat</strong> (kế thừa quy mô liên trường của Chương 6 ở mức <strong>2.000.000 người dùng online đồng thời lúc cao điểm</strong> với <strong>2.800.000 kết nối WebSocket sống</strong>), một máy chủ đơn sẽ đụng trần RAM và file descriptor (bộ mô tả tệp), Pub/Sub toàn cụm ngây thơ đốt bỏ <code>98%</code> băng thông nội bộ, còn một lần deploy cuốn chiếu bình thường có thể biến chính người dùng của bạn thành cơn bão DDoS đánh sập tầng xác thực trong 2 giây. Học xong bài này, bạn ước lượng được đội hình gateway từ số liệu gốc, đo thật 3 mô hình định tuyến trên Redis 8.2.2 (<code>PSUBSCRIBE</code> toàn cụm vs kênh đích danh theo gateway vs Sharded Pub/Sub của Redis 7+), chặn lỗi tràn bộ nhớ do client chậm (slow consumer), và chạy thật một đợt deploy Blue/Green WebSocket RFC 6455 không rớt một tin nhắn nào.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API &amp; System Design — 10.4 API thời gian thực: polling, SSE hay WebSocket</a> và <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Socket.IO — 5.1 Vì sao Redis adapter: broadcast qua worker</a>: cách chọn giữa polling/SSE/WebSocket, vì sao trình duyệt xác thực WebSocket bằng vé ngắn hạn dùng một lần (ticket) thay vì nhét JWT vào URL, và vì sao nhiều worker Socket.IO cần Redis adapter để phát tin xuyên tiến trình. Bài này không lặp lại phần chọn giao thức hay gắn adapter cơ bản — mà đi thẳng vào <strong>thiết kế và vận hành tầng gateway WebSocket quy mô hàng triệu kết nối</strong>: bảng phiên Session Registry, triệt tiêu lãng phí Pub/Sub bậc <code>O(G)</code>, Sharded Pub/Sub của Redis 7+, chống tràn bộ đệm slow consumer và xả kết nối êm (graceful draining) không gây bão tái kết nối.</p></div>

<p>Bài này nối tiếp kiến trúc mở rộng ngang ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Bài 2.3</a>, đánh đổi hàng đợi/pub-sub ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">Bài 3.3</a> và giới hạn tần suất ở biên tại <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>. Trong phạm vi Chương 7, bài này phụ trách riêng <strong>tầng kết nối sống (connection layer)</strong>: thứ tự tin nhắn, chống trùng và đồng bộ nhiều thiết bị học ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a>, lưu trữ hàng tỉ tin nhắn ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a>, còn trạng thái online (presence), đang gõ và fan-out nhóm lớn ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Bài 7.4</a>.</p>

<h3>1. Vì sao cách mở rộng HTTP không trạng thái gãy trên WebSocket: từ quầy cà phê sang tổng đài khách sạn</h3>

<p>Ở <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Bài 2.3</a>, mở rộng HTTP API khá gọn vì mỗi máy chủ ứng dụng đều <strong>không trạng thái (stateless)</strong>: một request tới, đọc Redis/PostgreSQL, trả JSON trong 20 ms rồi đóng. Bạn có thể tắt bất kỳ container nào sau nginx, lượt gọi lại kế tiếp tự động rơi vào máy khác. <strong>Gateway WebSocket phá vỡ toàn bộ giả định đó</strong> vì mỗi gateway đang ôm hàng chục nghìn đường ống TCP có trạng thái (stateful) sống liền nhiều giờ trong RAM:</p>

<table>
  <thead>
    <tr>
      <th>Khía cạnh</th>
      <th>App Server HTTP không trạng thái (Bài 2.3)</th>
      <th>Gateway WebSocket có trạng thái (Bài 7.1)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tuổi thọ kết nối</strong></td>
      <td>Vài mili-giây tới vài giây (request/response ngắn)</td>
      <td>Vài phút tới nhiều giờ (đường ống TCP hai chiều dài hạn)</td>
    </tr>
    <tr>
      <td><strong>Nút thắt tài nguyên chính</strong></td>
      <td>CPU, pool kết nối CSDL, độ trễ dịch vụ sau</td>
      <td>RAM mỗi socket, file descriptor Linux (<code>ulimit -n</code>), bộ đệm gửi ra, CPU bắt tay TLS/Auth</td>
    </tr>
    <tr>
      <td><strong>Vai trò Load Balancer (cân bằng tải)</strong></td>
      <td>Chia tải từng request; máy nào phục vụ ai cũng được</td>
      <td>Chỉ chia lượt nâng cấp HTTP <code>101 Upgrade</code> ban đầu; sau đó ống TCP bị <strong>ghim cứng</strong> vào một gateway cho tới khi đóng</td>
    </tr>
    <tr>
      <td><strong>Đẩy tin từ server</strong></td>
      <td>Không có (client luôn chủ động hỏi)</td>
      <td>Phải tra ra <em>chính xác</em> gateway nào đang giữ (các) socket của người nhận</td>
    </tr>
    <tr>
      <td><strong>Tác động khi deploy cuốn chiếu</strong></td>
      <td>Chờ request đang bay xong trong 5–15 giây</td>
      <td>Tắt thẳng 1 gateway làm đứt cùng lúc 50.000 socket → bùng nổ <strong>bão tái kết nối (Reconnect Storm)</strong></td>
    </tr>
    <tr>
      <td><strong>Vùng ảnh hưởng khi sập node</strong></td>
      <td>Vài request đang dở tự thử lại êm</td>
      <td>Hàng chục nghìn bản ghi phiên mồ côi + bão xác thực và đồng bộ tin nhắn cùng một giây</td>
    </tr>
  </tbody>
</table>

<p><strong>Liên tưởng đời thường — tổng đài điện thoại khách sạn có 68 bàn trực:</strong> Máy chủ HTTP không trạng thái giống <strong>quầy cà phê mang đi</strong>: khách gọi món, lấy ly trong 30 giây rồi đi; lần sau gặp nhân viên nào cũng xong. Đội hình gateway WebSocket giống <strong>tổng đài khách sạn có 68 bàn lễ tân</strong>, mỗi bàn đang cắm 40.000 dây cáp vật lý nối thẳng tới từng phòng khách:</p>
<ul>
  <li><strong>Vì sao cần Sổ trực tổng đài (Session Registry — bảng đăng ký phiên):</strong> Khi có điện tín (tin nhắn) gửi tới Phòng 402 (User B), bạn không thể bật loa phóng thanh gọi khắp 68 bàn (<em>&quot;Bàn nào đang nối dây với anh B không?!&quot;</em>) 100.000 lần mỗi giây — 67 trên 68 bàn sẽ điếc đặc chỉ để nghe rồi vứt rác! Thay vào đó, bạn tra <strong>Sổ trực tổng đài</strong> (<code>sess:u_b → [phone@gw-2, laptop@gw-5]</code>) và chuyển điện tín đích danh tới đúng Bàn 2 và Bàn 5.</li>
  <li><strong>Vì sao phải tách Gateway khỏi Logic nghiệp vụ:</strong> Nhân viên trực tổng đài chỉ cắm dây và trao phong bì; họ không nấu ăn hay tính hoá đơn phòng. Tương tự, giữ WebSocket Gateway siêu mỏng (kiểm vé auth, đóng/mở khung, nhịp tim ping/pong, đẩy tin) và để toàn bộ logic lưu tin nhắn/phân quyền nằm ở <strong>Chat API không trạng thái</strong> — nhờ vậy đội sản phẩm có thể deploy tính năng chat 20 lần/ngày mà không làm rớt mạng bất kỳ người dùng nào!</li>
  <li><strong>Vì sao phải xả dây trước khi giao ca (Graceful Draining — xả kết nối êm):</strong> Khi Bàn 17 hết ca (deploy bản mới), nhân viên không được giật phăng 40.000 phích cắm cùng một giây. Họ lật biển <em>&quot;Ngừng nhận cuộc gọi mới&quot;</em> (<code>/readyz → 503</code>), rồi nhắn từng tốp nhỏ khách hàng rải đều trong 3 phút bấm nối sang bàn khác.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Biên mạng &amp; TLS Proxy</span><span class="lz-v">Cloudflare / proxy biên chặn DDoS, chấm dứt TLS, giới hạn tốc độ bắt tay theo IP và chuyển tiếp <code>Upgrade: websocket</code> (lưu ý: các proxy trung gian cắt kết nối WebSocket im lặng không có lưu lượng, nên cần gửi ping/pong nhỏ hơn hẳn 100 giây!).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Load Balancer L4 / L7</span><span class="lz-v">Chia các lượt nâng cấp WebSocket mới tới các gateway đang khoẻ (<code>/readyz = 200</code>) theo ít kết nối nhất (least-connections); chỉ cần sticky session (phiên dính) nếu có đường lùi HTTP long-polling (<a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">Socket.IO — 2.3 Sticky sessions</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Đội hình Gateway WebSocket có trạng thái</span><span class="lz-v">Cụm tiến trình mỏng (Node.js / Go / Rust) giữ ống TCP trong <code>Map&lt;connId, Socket&gt;</code> cục bộ; kiểm vé auth một lần, chạy nhịp tim, chặn tràn đệm slow consumer và xả kết nối có jitter khi deploy.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Session Registry &amp; Đường truyền định tuyến</span><span class="lz-v">Redis Cluster lưu <code>sess:{userId}</code> (ánh xạ nhiều thiết bị → gateway) + khoá thuê sống gateway <code>gw:alive:{id}</code>, đi kèm kênh đích danh <code>SUBSCRIBE gw:{id}</code> hoặc Redis 7+ Sharded Pub/Sub (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Chat API không trạng thái &amp; Lưu trữ</span><span class="lz-v">Kiểm dữ liệu, phân quyền, cấp số thứ tự <code>seq</code>, ghi bền vào CSDL (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">7.3</a>), rồi tra Session Registry để phát tin đích danh tới đúng gateway của người nhận.</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ dự án thật (<code>cuongthai.com</code>):</strong> Trên một <strong>VPS 6 GB RAM</strong> duy nhất (Cloudflare → nginx → Docker Compose chạy Next.js, Express + TypeScript, PostgreSQL qua Prisma và Redis), bạn <strong>không</strong> dựng 68 gateway hay tách tầng định tuyến từ ngày đầu — một backend Express + Socket.IO đơn vẫn tải tốt từ vài trăm đến vài nghìn kết nối đồng thời. Tuy vậy, có hai bài học timeout proxy riêng biệt cần tách rõ ngay từ ngày đầu: (1) trên <code>cuongthai.com</code>, <strong>Cloudflare cắt request HTTP chờ origin phản hồi quá ~100–125 giây bằng lỗi 524</strong> (đây là timeout phản hồi HTTP của origin, <em>không phải</em> mã lỗi của socket WebSocket); tách biệt với đó, các proxy trung gian và bảng NAT cũng âm thầm cắt luồng WebSocket <em>im lặng (idle)</em> không có lưu lượng, nên tầng WebSocket BẮT BUỘC gửi nhịp tim ping/pong nhỏ hơn hẳn 100 giây (vd mỗi <code>25–30 giây</code>); (2) nginx mặc định gỡ bỏ hai header <code>Upgrade</code>/<code>Connection</code> và đặt <code>proxy_read_timeout</code> là 60 giây (<a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx — 3.5 WebSocket</a>), nên quên cấu hình sẽ làm WebSocket chết im trên production.</p></div>

<h3>2. Số liệu trước: RAM, file descriptor, khuếch đại pub/sub và chi phí hằng tháng</h3>

<p>Đừng đoán mò xem hệ thống cần bao nhiêu máy chủ WebSocket — hãy đưa mọi giả định vào mã và cho máy tính in ra. Với <strong>LabFlow Chat</strong> (<code>2.000.000</code> người dùng online đỉnh điểm × <code>1,4</code> thiết bị/người = <strong><code>2.800.000</code> kết nối WebSocket đồng thời</strong>, lưu lượng chat đỉnh <code>100.000 tin/giây</code>), Demo 1 (<code>chay/sysd-7-1-ket-noi/01-uoc-luong-gateway-va-chi-phi.mjs</code>) tính toàn bộ đội hình gateway, mức khuếch đại Pub/Sub, bão tái kết nối và chi phí hạ tầng hằng tháng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-1-ket-noi/01-uoc-luong-gateway-va-chi-phi.mjs (trích: đội hình gateway &amp; khuếch đại Pub/Sub)</span>
const CONCURRENT_USERS = Number(process.env.CONCURRENT_USERS ?? 2_000_000);
const DEVICES_PER_USER = Number(process.env.DEVICES_PER_USER ?? 1.4);
const MEM_PER_CONN_KIB = Number(process.env.MEM_PER_CONN_KIB ?? 60); <span class="tok-comment">// ~20 KiB TCP + ~16 KiB TLS + ~24 KiB Node/app</span>
const CONNS_PER_GW = Number(process.env.CONNS_PER_GW ?? 50_000);     <span class="tok-comment">// Trần an toàn mỗi node 8 vCPU / 16 GiB RAM</span>
const HA_HEADROOM_MULT = Number(process.env.HA_HEADROOM_MULT ?? 1.2);
const MSG_PER_SEC = Number(process.env.MSG_PER_SEC ?? 100_000);
const AVG_TARGET_GWS = Number(process.env.AVG_TARGET_GWS ?? 1.38);   <span class="tok-comment">// 1.4 thiết bị/người -&gt; TB ~1.38 gateway đích</span>

const totalConns = Math.round(CONCURRENT_USERS * DEVICES_PER_USER);
const activeGateways = Math.ceil(totalConns / CONNS_PER_GW);
const totalGateways = Math.ceil(activeGateways * HA_HEADROOM_MULT);
const naiveDeliveriesPerSec = MSG_PER_SEC * totalGateways;           <span class="tok-comment">// Lãng phí phát tán O(G)</span>
const targetedDeliveriesPerSec = Math.round(MSG_PER_SEC * AVG_TARGET_GWS);</code></pre>

<p>Kết quả chạy mô hình tính toán trên máy soạn (macOS arm64, Node v26.8.1 — mọi tỉ lệ, dung lượng bộ nhớ/kết nối và đơn giá đều là giả định mô hình công khai để bạn tự thay bằng biến môi trường):</p>

<div class="out">=== PHAN A: QUY MO KET NOI, RAM &amp; SO NODE GATEWAY ===
Gia dinh: 2,000,000 nguoi online dinh diem x 1.4 thiet bi/nguoi = 2,800,000 ket noi WS dong thoi
Bo nho gia dinh/ket noi: 60 KiB (~20 KiB TCP kernel + ~16 KiB TLS + ~24 KiB Node/V8 &amp; metadata)
  - Tong RAM chi rieng cho socket (chua tinh OS/GC/send-buffer):  160.2 GiB
  - Moi node gateway (50,000 ket noi/node, 16 GiB RAM):   2.86 GiB RAM nen (du headroom cho GC &amp; burst)
  - So gateway hoat dong toi thieu:                               56 node
  - Tong so gateway (+20% HA &amp; rolling deploy):               68 node (~41,176 ket noi/node)
  - Doi chieu 1 VPS 6 GB RAM (cuongthai.com, dung chung DB/App):  ~1.5 GiB du cho WS -&gt; nguong an toan thuc te ~5,000-15,000 ket noi

=== PHAN B: KHUECH DAI PUB/SUB GIUA CAC GATEWAY ===
Gia dinh: 100,000 tin nhan/giay x 250 B/khung | G = 68 gateway | TB 1.38 gateway dich/nguoi
Mo hinh dinh tuyen          | Luot giao/s (toan cum) | Lang phi   | Bang thong Redis ra
----------------------------+------------------------+------------+--------------------
Pub/Sub toan cum (PSUB *)   |              6,800,000 |      98.0% | 1700.0 MB/s (13.60 Gbps)
Dich danh (PUBLISH gw:id)   |                138,000 |       0.0% | 34.5 MB/s (276 Mbps)
=&gt; Dinh tuyen dich danh giam 49.3x luong khung &amp; bang thong noi bo (khong dot CPU giai ma tin rac)!

=== PHAN C: BAO TAI KET NOI KHI DEPLOY (RECONNECT STORM) ===
Gia dinh: Cat ngang -&gt; noi lai trong 2s | Graceful Drain + jitter rai trong 180s
  1. Restart 1 gateway (~41,176 ket noi):
     - Khong drain (kill/recreate):   20,588 handshakes/s (TLS + HTTP 101 + Auth + Redis SADD + catch-up)
     - Drain + jitter (180s):         229 handshakes/s (giam 90x dinh bao!)
  2. Rolling deploy 10% cum (7 gateway = ~288,232 ket noi):
     - Khong drain (kill/recreate):   144,116 handshakes/s -&gt; sap Auth/LB!
     - Drain + jitter (180s):         1,601 handshakes/s (giam 90x dinh bao!)

=== PHAN D: UOC LUONG CHI PHI TANG KET NOI HANG THANG (30 NGAY - CHUA GOM CHAT API/DB/AUTH) ===
Session Registry Redis: 2,800,000 thiet bi x ~220 B = 0.57 GiB tho (1.43 GiB voi 2.5x headroom -&gt; 3 shard x 2 HA = 6 node)
Bang thong ra internet: payload TB 12.3 MB/s + heartbeat 3.7 MB/s = 41.4 TB/thang
Hang muc chi phi tang ket noi      | Uoc luong/thang | Ghi chu
-----------------------------------+-----------------+--------------------------------------------------
Gateway WS (68 node x $140)        |          $9,520 | 8 vCPU / 16 GiB RAM moi node
Redis Cluster (6 node x $120)      |            $720 | Session Registry + Sharded Pub/Sub
L4/L7 Load Balancer (HA)           |            $400 | Cap LB ket noi dai han
Chi phi tang ket noi (chua egress) |         $10,640 | 3.80 USD / 1,000 ket noi/thang (chua Chat API/DB/Auth)
Bang thong ra ($0.08/GB)           |          $3,314 | 41,429 GB/thang (AWS/GCP-class egress)
TONG TANG KET NOI (CO EGRESS)      |         $13,954 | 4.98 USD / 1,000 ket noi/thang (chua Chat API/DB/Auth)</div>

<div class="callout warn"><p><strong>Tách bạch Giả định đầu vào, Kết quả tính toán và Phạm vi chi phí:</strong> Hãy xem Demo 1 như một máy tính độ nhạy chứ không phải hằng số cố định. <strong>Đầu vào giả định</strong> gồm: <code>2M</code> người online, <code>1,4</code> thiết bị/người, <code>60 KiB</code> RAM/kết nối (thực tế dao động mạnh tuỳ bạn có tách TLS ra proxy hay bật nén <code>permessage-deflate</code> hay không), <code>50.000</code> socket/gateway, <code>100.000 tin/s</code>, cửa sổ nối lại <code>2 giây</code> vs xả êm <code>180 giây</code>, và đơn giá cloud minh hoạ (<code>$140</code>/node gateway, <code>$0,08/GB</code> băng thông ra). <strong>Kết quả suy ra</strong> (<code>68</code> gateway, lãng phí <code>98,0%</code> / giảm <code>49,3×</code>, giảm bão <code>90×</code>, <code>$3,80</code> tính toán / <code>$4,98</code> kèm egress mỗi 1.000 kết nối/tháng) là <strong>chi phí riêng của tầng kết nối</strong> (gateway + Redis registry/bus + LB + egress) — <strong>CHƯA bao gồm</strong> CPU cho Chat API không trạng thái, CSDL tin nhắn hay dịch vụ Auth (những tầng cũng phải gánh tải ghi tin và bão deploy/tái kết nối).</p></div>

<h4>Ba giới hạn của nhân Linux sẽ chặn bạn rất lâu trước khi CPU chạm 100%</h4>
<p>Khi vượt qua mốc 10.000 socket đồng thời trên Linux, ba trần hệ điều hành sau thường làm sập kết nối mới với lỗi <code>EMFILE</code> hoặc <code>EADDRNOTAVAIL</code> dù CPU mới chạy 15%:</p>
<ul>
  <li><strong>File Descriptor (bộ mô tả tệp — <code>ulimit -n</code> / <code>fs.file-max</code>):</strong> Mỗi socket TCP đang mở chiếm đúng 1 file descriptor. Mặc định Linux hay khoá mỗi tiến trình ở <code>1.024</code> hoặc <code>4.096</code> FD — nghĩa là gateway dự tính ôm 50.000 kết nối sẽ chết đứng ở kết nối thứ 1.025! Production phải nâng giới hạn <code>nofile</code> lên <code>100.000+</code> (qua systemd <code>LimitNOFILE</code> hoặc cấu hình ulimit của container).</li>
  <li><strong>Hàng đợi bắt tay TCP (<code>net.core.somaxconn</code>):</strong> Khi nhiều client ập tới cùng lúc, nhân Linux xếp các kết nối TCP vừa bắt tay xong vào hàng đợi lắng nghe. Cần nâng <code>somaxconn</code> (vd <code>4.096–65.535</code>) để không bị rơi gói SYN khi có đợt tăng đột biến.</li>
  <li><strong>Trần 64k cổng tạm (Ephemeral Port) giữa Load Balancer và Gateway:</strong> Một kết nối TCP được định danh bởi bộ 4 <code>(IP_nguồn, cổng_nguồn, IP_đích, cổng_đích)</code>. Giữa <em>một</em> IP của reverse proxy L7 (hoặc LB L4 làm SNAT) và <em>một</em> cặp <code>IP:cổng</code> của gateway, proxy chỉ có khoảng <code>28.000–60.000</code> cổng tạm (<code>ip_local_port_range</code>)! Để bỏ nút thắt 64k cổng tạm này, bạn phải cấp nhiều IP nguồn cho proxy, cho gateway nghe trên nhiều cổng, hoặc dùng <strong>Load Balancer L4 giữ nguyên IP:cổng nguồn của client</strong> (LB trong suốt, DSR — Direct Server Return, hoặc NLB giữ source IP) để tuple 4 phần tử không đụng trần 64k. Dù bỏ được trần cổng tạm, <strong>RAM, file descriptor (<code>ulimit -n</code>) và CPU bắt tay/GC mới là trần thật trên mỗi node gateway</strong> (đó là lý do Demo 1 đặt trần an toàn <code>50.000</code> socket cho node 16 GiB RAM).</li>
</ul>

<h3>3. Định tuyến tin nhắn tới đúng gateway: bảng phiên Session Registry, nhiều thiết bị và dọn rác khi gateway sập</h3>

<p>Giờ hãy theo dõi một tin nhắn thật: User A (đang nối vào <code>gw-1</code>) gửi tin cho User B (đang mở đồng thời iPhone ở <code>gw-2</code> và MacBook ở <code>gw-5</code>). Làm sao hệ thống tìm đúng hai gateway đó mà không phải phát loa ra cả 68 gateway? Ta đặt một <strong>Bảng đăng ký phiên (Session Registry)</strong> trong Redis Cluster.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kết nối &amp; Đăng ký phiên</span><span class="lz-d">Client nâng cấp lên <code>gw-2</code> bằng vé auth một lần. <code>gw-2</code> lưu socket TCP trong <code>Map&lt;connId, Socket&gt;</code> cục bộ và ghi <code>HSET sess:u_b phone_ios &quot;{gw:gw-2, connId, expiresAt}&quot;</code> kèm TTL.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Khoá thuê sống của Gateway</span><span class="lz-d">Mỗi gateway chỉ cần gia hạn MỘT khoá nhẹ <code>SET gw:alive:gw-2 1 EX 15</code> mỗi 5 giây (toàn cụm chỉ có 68 khoá, không phải gia hạn 2,8 triệu khoá mỗi giây!).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lưu tin nhắn trước</span><span class="lz-d">User A gửi tin tới Chat API không trạng thái (hoặc qua WS chuyển tiếp sang Chat Service). Chat Service kiểm quyền, cấp <code>seq</code> theo cuộc trò chuyện và lưu bền vào CSDL (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tra bảng phiên &amp; Kiểm sống</span><span class="lz-d">Bộ định tuyến đọc <code>HGETALL sess:u_b</code> → thu được <code>[phone@gw-2, laptop@gw-5, stale@gw-99]</code> rồi gửi pipeline nhiều lệnh <code>GET</code> riêng (<code>GET gw:alive:gw-2</code>, <code>GET gw:alive:gw-5</code>, <code>GET gw:alive:gw-99</code> để <code>ioredis.Cluster</code> tự định tuyến theo từng slot; hoặc gộp 68 lease vào một Hash nhỏ <code>gw:alive</code> nằm cùng 1 slot). <strong>Cảnh báo:</strong> <code>MGET</code> đa khoá không chạy xuyên slot trên Redis Cluster — nó sẽ trả lỗi <code>CROSSSLOT</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Dọn lười có điều kiện + Phát đích danh</span><span class="lz-d">Thấy <code>gw-99</code> hết hạn lease → bộ định tuyến chạy script Lua <code>HDEL</code> có điều kiện (chỉ xoá <code>stale</code> nếu <code>connId</code>/<code>expiresAt</code> đang lưu vẫn khớp đúng bản ghi vừa đọc), rồi phát đích danh <code>SPUBLISH sgw:gw-2</code> và <code>SPUBLISH sgw:gw-5</code> (đúng 2 lượt phát, 0% rác!).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Đẩy xuống Socket cục bộ</span><span class="lz-d"><code>gw-2</code> và <code>gw-5</code> nhận gói tin, tra <code>connId</code> trong RAM độ phức tạp O(1), kiểm trần hàng đợi gửi rồi đẩy khung WebSocket. Nếu User B có 0 thiết bị sống, chuyển sang Push/In-App (<a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Bài 6.4</a>).</span></div>
</div>

<h4>Cấu trúc dữ liệu bên trong Session Registry</h4>
<p>Hãy để ý cách tách đôi rất gọn giữa <strong>ánh xạ đa thiết bị theo người dùng</strong> và <strong>nhịp tim sống theo gateway</strong>:</p>
<ul>
  <li><strong>Redis Hash theo người dùng <code>sess:{userId}</code>:</strong> Trường (field) = <code>deviceId</code> (hoặc <code>connId</code> cho nhiều tab trình duyệt — xem <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">Socket.IO — 4.3 Nhiều tab</a>), Giá trị = JSON gọn <code>{gw, connId, expiresAt}</code>. Vì sao dùng Hash mà không dùng một chuỗi đơn <code>user → gw</code>? Vì một sinh viên thường mở LabFlow trên cả điện thoại lẫn laptop nối vào <em>hai gateway khác nhau</em>! Dùng chuỗi đơn sẽ làm laptop ghi đè mất điện thoại.</li>
  <li><strong>Khoá lease sống theo gateway <code>gw:alive:{gwId}</code> (TTL 15 giây — và tình huống chia cắt mạng):</strong> Thay vì chạy một vòng quét khổng lồ xoá 50.000 trường Hash trong Redis ngay khoảnh khắc một gateway sập, mỗi gateway chỉ gia hạn một khoá nhỏ mỗi 5 giây. Nếu <code>gw-99</code> bị OOM killer giết (<code>SIGKILL</code>), khoá <code>gw:alive:gw-99</code> tự biến mất trong tối đa 15 giây, và bộ định tuyến sẽ dọn lười bản ghi ma ở lần tra tiếp theo — không gây bão ghi Redis lúc sự cố. <strong>Tình huống nguy hiểm &amp; đánh đổi TTL:</strong> nếu một gateway <em>vẫn còn sống</em> nhưng mất kết nối Redis hoặc bị partition mạng lâu hơn 15 giây, <code>gw:alive</code> vẫn hết hạn dù 40.000 socket trên gateway đó còn nguyên! Khi đó bộ định tuyến sẽ <code>HDEL</code> oan các thiết bị đang sống và coi người dùng là offline (kể cả đẩy nhầm Push). Vì vậy hệ thống không &quot;tự lành&quot; miễn phí mà BẮT BUỘC có hai rào chắn: (1) khi nối lại Redis và được cấp lại lease sau gián đoạn, <strong>gateway phải ghi lại (đồng bộ lại) toàn bộ <code>sess:*</code> của các socket cục bộ</strong> theo từng lô pipeline; (2) bộ định tuyến chỉ được chạy <strong><code>HDEL</code> có điều kiện bằng Lua</strong> (so khớp đúng <code>connId</code>/<code>expiresAt</code> vừa đọc) để không xoá đè một phiên vừa được nối lại hoặc vừa được gateway ghi lại. Lưu ý đánh đổi TTL: TTL <code>15 giây</code> thấp thì dọn rác nhanh khi sập thật nhưng dễ xoá nhầm lúc Redis chớp/failover; TTL dài hơn (vd <code>30–45 giây</code>) chịu chớp mạng tốt hơn nhưng bản ghi ma tồn tại lâu hơn.</li>
  <li><strong>Hạn dùng theo thiết bị (<code>expiresAt</code> + <code>EXPIRE</code> của Hash):</strong> Client gửi ping ứng dụng mỗi 25–30 giây; gateway chỉ cần gom lô gia hạn <code>expiresAt</code> định kỳ (vd mỗi 60–90 giây, KHÔNG ghi Redis ở từng nhịp ping!) để tải ghi Redis luôn nhẹ (<code>2,8M / 90 s ≈ 31k HSET/s</code>, 3 shard Redis gánh nhẹ nhàng).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ tin vào <code>socket.on(&apos;close&apos;)</code> (hoặc chạy <code>MGET</code> đa khoá / <code>HDEL</code> mù trên Redis Cluster).</strong> Khi người dùng tắt app đàng hoàng, gateway chạy <code>HDEL sess:u_b phone_ios</code> nên mọi thứ trông hoàn hảo lúc test ở máy nhà. Trên production, khi node mất điện hay dính OOM killer (<code>exit 137</code>), hàm <code>close</code> <strong>không bao giờ chạy</strong> — buộc bạn phải dùng khoá lease <code>gw:alive:{gwId}</code> kèm <code>expiresAt</code>. Ngược lại, khi hiện thực dọn lười trên Redis Cluster, tuyệt đối không gọi <code>MGET gw:alive:gw-2 gw:alive:gw-5</code> (khác hash slot sẽ văng lỗi <code>CROSSSLOT</code> — hãy dùng pipeline nhiều lệnh <code>GET</code> hoặc gom vào một Hash đơn slot), luôn bọc bước dọn bằng Lua <code>HDEL</code> có điều kiện và buộc gateway ghi lại toàn bộ <code>sess:*</code> ngay khi lấy lại được lease sau khi mất Redis.</p></div>

<h3>4. Pub/Sub giữa các gateway: phát tán toàn cụm, kênh đích danh hay Sharded Pub/Sub của Redis 7+</h3>

<p>Ở <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Socket.IO — 5.1 Vì sao Redis adapter</a>, bạn đã thấy 4 worker phát sóng xuyên tiến trình qua Redis Pub/Sub. Bây giờ hãy nhìn chuyện gì xảy ra khi bạn nâng đúng mô hình đó lên <strong><code>G = 68</code> gateway</strong> chạy sau một <strong>Redis Cluster gồm <code>M</code> shard chính</strong> (xuyên suốt bài này, thống nhất ký hiệu: <strong><code>G</code> = số node gateway WebSocket</strong> và <strong><code>M</code> = số shard chính trong Redis Cluster</strong>):</p>

<table>
  <thead>
    <tr>
      <th>Mô hình đường truyền liên gateway</th>
      <th>Cách luồng tin đi</th>
      <th>Lượt giao/s ở G=68, 100k tin/s</th>
      <th>Hành vi trên Redis Cluster (M shard)</th>
      <th>Khi nào chọn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Pub/Sub mẫu toàn cụm</strong> (vd <code>PSUBSCRIBE chat:*</code> / <code>@socket.io/redis-adapter</code> cổ điển)</td>
      <td>Mọi gateway nghe cùng mẫu kênh; tự lọc rồi vứt tin không thuộc user của mình trong RAM</td>
      <td><code>6.800.000</code> (lãng phí <code>98,0%</code>!)</td>
      <td>Lệnh <code>PUBLISH</code> thường phát tán tới <strong>mọi</strong> shard Redis qua bus nội bộ (<code>O(M)</code>)</td>
      <td>Cụm nhỏ (2–8 worker), lưu lượng thấp, dựng nhanh với Socket.IO</td>
    </tr>
    <tr>
      <td><strong>2. Kênh đích danh theo gateway</strong> (<code>SUBSCRIBE gw:{id}</code> + Session Registry)</td>
      <td>Mỗi gateway chỉ đăng ký đúng kênh <code>gw:{id}</code> của mình; bên gửi phát đích danh</td>
      <td><code>~138.000</code> (<code>0%</code> rác ở gateway, giảm <code>49,3×</code>!)</td>
      <td>Gateway hết đốt CPU rác, <em>nhưng</em> <code>PUBLISH</code> thường vẫn phát tán qua cả <code>M</code> shard Redis Cluster!</td>
      <td>Chưa dùng Redis Cluster (1 node Redis chính), cụm gateway cỡ vừa (10–50 gateway) — tự đo ngưỡng thật bằng <code>redis-benchmark</code></td>
    </tr>
    <tr>
      <td><strong>3. Sharded Pub/Sub của Redis 7+</strong> (<code>SSUBSCRIBE</code> / <code>SPUBLISH sgw:{id}</code>)</td>
      <td>Cùng định tuyến đích danh <code>sgw:{id}</code>, nhưng kênh được băm vào <strong>đúng 1</strong> hash slot của cụm Redis</td>
      <td><code>~138.000</code> (<code>0%</code> rác gateway + <code>1/M</code> bus Redis!)</td>
      <td><code>SPUBLISH</code> chỉ đi tới <strong>duy nhất 1 shard</strong> giữ hash slot của kênh đó (<code>1/M</code> lưu lượng bus — mở rộng ngang thật!)</td>
      <td>Lựa chọn mặc định ở production từ 10–100+ gateway với Redis Cluster (<a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis — 11.4 Cluster</a>)</td>
    </tr>
    <tr>
      <td><strong>4. Lưới gRPC trực tiếp / NATS / Kafka</strong></td>
      <td>Bộ định tuyến đẩy thẳng qua luồng gRPC tới gateway hoặc topic NATS/Kafka phân mảnh theo gateway</td>
      <td><code>~138.000</code> (điểm-tới-điểm, bỏ hẳn trạm trung gian với gRPC)</td>
      <td>Không phụ thuộc Redis Pub/Sub; kiểm soát tốt backpressure hoặc lưu phát lại (Kafka)</td>
      <td>Siêu quy mô (&gt;100 gateway, &gt;500k tin/s) hoặc cần backpressure/replay chặt</td>
    </tr>
  </tbody>
</table>

<h4>Hash slot định tuyến Sharded Pub/Sub thế nào (và vì sao phải dùng <code>ioredis.Cluster</code>)?</h4>
<p>Redis Cluster chia không gian khoá thành <strong><code>16.384</code> hash slot</strong> bằng công thức <code>CRC16(tên) mod 16384</code> và chia đều cho <code>M</code> shard chính (ví dụ với <code>M = 3</code>: Shard 1 giữ slot <code>0–5460</code>, Shard 2 giữ <code>5461–10922</code>, Shard 3 giữ <code>10923–16383</code>). Với Sharded Pub/Sub, tên kênh <code>sgw:gw-2</code> được băm vào đúng 1 slot trên đúng 1 shard nên <code>SPUBLISH</code> không phát tán sang <code>M − 1</code> shard còn lại qua bus nội bộ. <strong>Chi tiết cực quan trọng ở client:</strong> trên cụm Redis Cluster thật, một kết nối đơn tới 1 node chỉ nhận được các kênh sharded thuộc slot của <em>chính node đó</em> — vì thế gateway và bộ định tuyến bắt buộc dùng client hiểu cụm như <code>new Redis.Cluster(...)</code> (<code>ioredis.Cluster</code>), client sẽ đọc bảng slot và tự động mở kết nối subscriber <code>SSUBSCRIBE sgw:{gwId}</code> tới đúng shard đang giữ slot của kênh.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Băm tên kênh</span><span class="lz-t"><code>CRC16(&quot;sgw:gw-2&quot;) mod 16384</code></span><span class="lz-d">Ánh xạ tất định kênh <code>sgw:gw-2</code> vào đúng 1 hash slot (vd slot <code>7.412</code>).</span></div>
  <div class="lz-step"><span class="lz-k">2. Đi tới 1/M shard</span><span class="lz-t">Shard 2 giữ slot <code>7.412</code></span><span class="lz-d"><code>ioredis.Cluster</code> gửi <code>SPUBLISH</code> thẳng tới Shard 2 — Shard 1 và Shard 3 chịu <strong>0</strong> lưu lượng bus!</span></div>
  <div class="lz-step"><span class="lz-k">3. Sub đúng shard</span><span class="lz-t">Subscriber của <code>gw-2</code></span><span class="lz-d">Client <code>ioredis.Cluster</code> của <code>gw-2</code> đã tự mở kết nối <code>SSUBSCRIBE sgw:gw-2</code> tới đúng Shard 2 và nhận sự kiện <code>smessage</code> trực tiếp.</span></div>
</div>

<p>Hãy chạy thật Session Registry (pipeline <code>GET</code> + Lua <code>HDEL</code> có điều kiện), cả ba chế độ lệnh Pub/Sub lẫn cơ chế bảo vệ slow consumer trên một tiến trình <strong>Redis 8.2.2</strong> đơn thật với <code>ioredis 5.11.1</code> trong Demo 2 (<code>chay/sysd-7-1-ket-noi/02-dinh-tuyen-va-pubsub-redis-that.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-1-ket-noi/02-dinh-tuyen-va-pubsub-redis-that.mjs (trích: kiểm lease chuẩn Cluster, Lua dọn lười &amp; Sharded Pub/Sub)</span>
<span class="tok-comment">// 1. Pipeline nhiều lệnh GET riêng (an toàn trên Redis Cluster; MGET đa khoá bị lỗi CROSSSLOT xuyên slot)</span>
const leasePipe = pub.pipeline();
for (const gw of uniqueGws) leasePipe.get(&#96;gw:alive:&#36;{gw}&#96;);
const leaseResults = await leasePipe.exec();
const aliveSet = new Set(uniqueGws.filter((_, idx) =&gt; leaseResults[idx]?.[1] === '1'));

<span class="tok-comment">// Lua HDEL có điều kiện: chỉ xoá nếu giá trị đang lưu vẫn khớp đúng bản ghi cũ vừa đọc</span>
const conditionalHdelLua = &#96;
  local cur = redis.call('HGET', KEYS[1], ARGV[1])
  if cur == ARGV[2] then return redis.call('HDEL', KEYS[1], ARGV[1]) end
  return 0
&#96;;
for (const e of staleEntries) await pub.eval(conditionalHdelLua, 1, sessKey, e.deviceId, e.raw);

<span class="tok-comment">// 2. Sharded Pub/Sub Redis 7+ (production dùng new Redis.Cluster(...) để client tự mở sub tới đúng shard)</span>
sub.on('smessage', (_ch, raw) =&gt; {
  m3TotalRecv++;
  const msg = JSON.parse(raw);
  if (gwUsers[i].has(msg.to)) m3Matched++; else m3Wasted++;
});
await sub.ssubscribe(&#96;sgw:&#36;{gwId}&#96;);
pipe3.spublish(&#96;sgw:&#36;{w.gw}&#96;, JSON.stringify(w));</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, 1 tiến trình Redis 8.2.2 đơn trên cổng tạm <code>18735</code> — số khung là tất định; thời gian mili-giây là kết quả một lần chạy thực tế và sẽ khác trên máy bạn):</p>

<div class="out">=== PHAN A: SESSION REGISTRY NHIEU THIET BI &amp; DON MAPPING MO COI ===
Dang ky ban dau cho u_cuong: 3 thiet bi (phone_ios@gw-2, laptop_mac@gw-5, tablet_old@gw-99 [sap])
  -&gt; Kiem lease bang pipeline GET (an toan cho Redis Cluster, tranh CROSSSLOT khi dung MGET)
  -&gt; Dinh tuyen dich danh toi cac thiet bi song (2): phone_ios@gw-2, laptop_mac@gw-5
  -&gt; Don lazy co dieu kien bang Lua (1): tablet_old (vi gw:alive:gw-99 het han &amp; khop connId/expiresAt da doc)
  -&gt; So thiet bi con lai trong sess:u_cuong sau khi don: 2

=== PHAN B: SO SANH 3 KIEN TRUC PUB/SUB TREN REDIS 8.2.2 THAT ===
Cau hinh: G = 6 gateway (moi gateway 1 ket noi sub doc lap) | 1500 tin nhan gui toi user ngau nhien
Che do Pub/Sub                  | Khung nhan | Khop user | Rac bo di | Ti le rac | Thoi gian (1 lan)
--------------------------------+------------+-----------+-----------+-----------+------------------
1. PSUBSCRIBE chat:user:*       |       9000 |      1500 |      7500 |     83.3% |           37.0 ms
2. Targeted SUBSCRIBE gw:{id}   |       1500 |      1500 |         0 |      0.0% |           11.6 ms
3. Sharded SSUBSCRIBE sgw:{id}  |       1500 |      1500 |         0 |      0.0% |           11.4 ms
=&gt; Muc giam khung noi bo (Targeted/Sharded vs Global PSUBSCRIBE): 6.0x
Luu y: Demo nay chay tren 1 redis-server don nen KHONG do duoc loi the lien shard (che do 2 &amp; 3 giong nhau la dung).
Tren Redis Cluster M shard (dung ioredis.Cluster): Che do 2 phat tan qua ca M shard; Che do 3 chi di 1/M shard giu hash slot.

=== PHAN C: BAO VE SLOW CONSUMER (BACKPRESSURE) CHONG OOM ===
  - sock_fast      | trang thai: OPEN   | da giao: 100/100 | maxQueue:  1 (0.3 KiB)
  - sock_elevator  | trang thai: CLOSED (4008 SLOW_CONSUMER tai khung #65) | maxQueue bi chan: 64 (16.0 KiB) -&gt; client tu noi lai &amp; sync ?after=seq</div>

<p>Đọc kỹ cả ba phần trong output chạy thật trên Redis 8.2.2 vừa rồi:</p>
<ul>
  <li><strong>Đa thiết bị + dọn rác có điều kiện an toàn (Phần A):</strong> Dù <code>gw-99</code> chết đột ngột không gọi hàm ngắt kết nối, bước kiểm <code>gw:alive:*</code> bằng pipeline <code>GET</code> (an toàn trên Redis Cluster) vẫn định tuyến đủ tới cả hai thiết bị sống (<code>phone_ios@gw-2</code>, <code>laptop_mac@gw-5</code>) và dọn có điều kiện bản ghi ma <code>tablet_old</code> bằng Lua compare-and-delete (<code>3 → 2</code> thiết bị) mà không sợ xoá nhầm phiên vừa nối lại.</li>
  <li><strong>Giảm đúng <code>G×</code> số khung giữa các gateway — và giới hạn trung thực của Phần B:</strong> Mới chỉ có <code>G = 6</code> gateway mà <code>PSUBSCRIBE</code> toàn cụm đã đẩy tới <strong><code>9.000</code> khung</strong> qua TCP để <code>7.500</code> khung (<code>83,3%</code>) bị giải mã rồi vứt bỏ — tốn <code>37,0 ms</code> so với <code>11,6 ms</code> / <code>11,4 ms</code> ở hai chế độ đích danh (<code>0%</code> rác, giảm đúng <code>6,0×</code>). <strong>Nói thẳng giới hạn của phép đo:</strong> demo này <strong>KHÔNG</strong> đo được lợi thế liên shard của Sharded Pub/Sub vì chạy trên một <code>redis-server</code> đơn — nên hai dòng chế độ 2 và chế độ 3 cho kết quả gần như y hệt (<code>11,6 ms</code> vs <code>11,4 ms</code>, cùng <code>1.500</code> khung) là hoàn toàn đúng! Demo 2 chứng minh mức giảm <code>G×</code> của định tuyến đích danh so với <code>PSUBSCRIBE</code> và kiểm chứng lệnh <code>SPUBLISH</code>/<code>SSUBSCRIBE</code>/<code>smessage</code> chạy thật trên Redis 8.2.2; nếu muốn đo thật lợi thế <code>1/M</code> bus liên shard, bạn cần dựng cụm 3 node bằng <code>redis-server --cluster-enabled yes</code> rồi đếm lưu lượng bus nội bộ giữa các shard dưới <code>PUBLISH</code> so với <code>SPUBLISH</code>. Và nhớ lại từ <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis — 8.1 Pub/Sub</a>: Redis Pub/Sub (kể cả Sharded Pub/Sub) đều là <strong>bắn rồi quên (fire-and-forget)</strong> — không lưu tin nhắn. Chính vì thế tin nhắn chat LUÔN phải ghi bền vào CSDL <em>trước</em> khi phát lên bus gateway, để nếu có khung Pub/Sub nào rớt giữa chừng thì client tự phát hiện lỗ hổng <code>seq</code> và tải bù qua <code>?after=seq</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a>).</li>
  <li><strong>Áp lực ngược cho Slow Consumer (Phần C):</strong> Một sinh viên bước vào thang máy mất sóng 4G; cửa sổ nhận TCP của họ tụt về 0 trong khi nhóm CLB nhắn 100 tin/giây. Nếu gateway cứ gọi <code>socket.write()</code> vô tư, Node.js sẽ nhồi toàn bộ byte chưa gửi được vào heap RAM cho tới khi OOM killer giết nguyên tiến trình gateway (<code>exit 137</code>), đá văng <strong>49.999 người dùng khoẻ mạnh khác</strong>! Đặt trần độ dài hàng đợi gửi / <code>socket.writableLength</code> (hoặc <code>bufferedAmount</code>) chặn <code>sock_elevator</code> ở đúng <code>64</code> khung (<code>16,0 KiB</code>), đóng <em>riêng một mình socket đó</em> bằng mã tuỳ chỉnh <code>4008 SLOW_CONSUMER</code> tại khung <code>#65</code>, để khi ra khỏi thang máy app tự nối lại và đồng bộ bù qua HTTP.</li>
</ul>

<h4>Khi nào Socket.IO là đủ — và khi nào cần tự dựng gateway WebSocket thuần?</h4>
<p>Người học đã qua <a href="/courses/socket-io">khoá Socket.IO</a> thường băn khoăn liệu có phải bỏ Socket.IO khi hệ thống lớn không. Câu trả lời thực chiến nằm ở điểm đánh đổi, không phải định kiến:</p>
<ul>
  <li><strong>Giữ Socket.IO (tới vài chục nghìn kết nối, đội nhỏ/vừa):</strong> Bạn có sẵn tự nối lại, đường lùi HTTP long-polling qua proxy doanh nghiệp khắt khe, khái niệm room/namespace và ack. Trước khi nhân bản nhiều worker, làm đúng <a href="/courses/socket-io/learn?lessonSlug=io-5-4-checklist">Socket.IO — 5.4 Checklist mở rộng</a>, nắm tình huống Redis chết ở <a href="/courses/socket-io/learn?lessonSlug=io-5-3-redis-down">5.3 Redis chết</a> cùng <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-4-scale-adapter-backpressure">Node.js — 11.4 Adapter, sticky session &amp; backpressure</a>, và chuyển từ adapter Pub/Sub cổ điển sang <strong>chế độ sharded của <code>@socket.io/redis-adapter</code> (Redis 7+)</strong> hoặc <strong><code>@socket.io/redis-streams-adapter</code></strong> để bỏ khuếch đại bus toàn cụm!</li>
  <li><strong>Chuyển sang gateway WebSocket mỏng (<code>ws</code> / <code>uWebSockets.js</code> / Go / Rust) + Session Registry tường minh:</strong> Khi vượt ngưỡng ~100.000+ kết nối đồng thời, cần ép chặt RAM/kết nối (bỏ lớp bọc Engine.IO và ràng buộc sticky session của long-polling), phục vụ ứng dụng mobile/IoT nói giao thức nhị phân gọn, hoặc muốn tách hẳn lịch deploy Chat API không trạng thái khỏi đội hình gateway giữ kết nối dài hạn.</li>
</ul>

<h3>5. Deploy không cắt kết nối: xả kết nối êm (graceful draining) và sống sót qua bão tái kết nối</h3>

<p>Deploy HTTP API không trạng thái mà không rơi request khá gọn: gỡ container cũ khỏi nginx, chờ 10 giây cho các HTTP response đang bay trả xong rồi tắt (<a href="/courses/nginx/learn?lessonSlug=nginx-9-5-deploy-khong-rot-request">Nginx — 9.5 Deploy không rớt request</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS — 3.2 Tắt tử tế</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-17-5-deploy-khong-gian-doan">Node.js — 17.5 Deploy không gián đoạn</a>). <strong>Áp y nguyên cách đó lên gateway WebSocket sẽ gây sự cố ngay lập tức.</strong> Vì sao? Bởi kết nối WebSocket không bao giờ tự &quot;kết thúc&quot; sau 10 giây — hết 10 giây, trình điều phối gửi <code>SIGKILL</code>, cắt phăng 50.000 ống TCP sống trong cùng một khoảnh khắc!</p>

<p>Mọi ứng dụng điện thoại và tab trình duyệt đều thấy đứt mạng rồi nối lại trong 1–2 giây. Mỗi lần nối lại kéo theo trọn bộ <strong>bắt tay TLS + nâng cấp HTTP 101 + kiểm vé/JWT ở dịch vụ Auth + ghi Session Registry Redis + truy vấn CSDL tải bù tin nhắn lỡ</strong>. Đó là <strong>Bão tái kết nối (Reconnect Storm / Thundering Herd)</strong>: chính lệnh deploy của bạn vừa biến người dùng thật thành một đợt tấn công DDoS dội thẳng vào Auth và CSDL!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khởi chạy <code>gw-new</code> &amp; Qua cửa <code>/readyz</code></span><span class="lz-d">Bật phiên bản gateway mới; đợi nó đăng ký xong kênh <code>sgw:gw-new</code> trên Redis, ghi <code>gw:alive:gw-new</code> và trả <code>200 OK</code> tại <code>/readyz</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chuyển <code>gw-old</code> sang <code>503</code> (NotReady)</span><span class="lz-d">Khi nhận <code>SIGTERM</code>, <code>gw-old</code> đổi <code>/readyz</code> từ <code>200</code> → <code>503 DRAINING</code> và từ chối mọi lượt <code>Upgrade</code> mới. Load Balancer đẩy toàn bộ kết nối mới sang <code>gw-new</code> trong khi vẫn giữ nguyên các ống TCP cũ đang chạy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Xả nốt tin nhắn đang bay</span><span class="lz-d">Đợi một khoảng lan truyền ngắn (5–10 giây để LB gỡ hẳn <code>gw-old</code> khỏi danh sách nhận mới) trong khi vẫn giao nốt mọi khung tin nhắn đang bay tới <code>gw-old</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xả từng đợt có rải ngẫu nhiên (Jitter)</span><span class="lz-d">Thay vì đóng cả 50.000 socket tại <code>t = 0</code>, chia các socket thành nhiều đợt nhỏ rải đều trong <code>120–300 giây</code>. Mỗi đợt gửi tín hiệu điều khiển (<code>{action:&quot;reconnect&quot;}</code>) + khung đóng chuẩn RFC 6455 <code>1001 Going Away</code>; client nối sang <code>gw-new</code> êm ái.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Huỷ đăng ký &amp; Thoát sạch <code>0</code></span><span class="lz-d">Khi <code>activeConns === 0</code> (hoặc chạm hạn xả), xoá <code>gw:alive:gw-old</code>, huỷ subscribe Redis, đóng server và thoát mã <code>0</code>. Nhớ nâng <code>terminationGracePeriodSeconds</code> (vd <code>360 giây</code>) lớn hơn cửa sổ xả!</span></div>
</div>

<p>Dưới đây là cấu hình mẫu nginx upstream và khoảng chờ tắt pod trên Kubernetes để xả kết nối WebSocket đúng cách <em>(cấu hình minh hoạ — không chạy trực tiếp trong bài vì môi trường soạn không cài daemon nginx/Kubernetes; Demo 3 ngay dưới đây chạy thật y nguyên luồng <code>/readyz</code> 503 + RFC 6455 <code>1001 Going Away</code> qua TCP cục bộ)</em>:</p>

<pre><code class="language-text"># Cấu hình minh hoạ nginx cho WebSocket (chú ý timeout &amp; header Upgrade)
map &#36;http_upgrade &#36;connection_upgrade {
    default upgrade;
    ''      close;
}

location /ws {
    proxy_pass http://ws_gateways;
    proxy_http_version 1.1;
    proxy_set_header Upgrade &#36;http_upgrade;
    proxy_set_header Connection &#36;connection_upgrade;
    proxy_set_header X-Real-IP &#36;remote_addr;
    proxy_read_timeout 3600s;      # Không để mặc định 60s! Đi kèm ping/pong ứng dụng mỗi 25-30s
    proxy_send_timeout 60s;
}

# Trích cấu hình Kubernetes Deployment (mặc định 30s sẽ SIGKILL gateway đang xả!)
# spec.template.spec.terminationGracePeriodSeconds: 360   # Phải &gt; cửa sổ xả (180-300s) + độ trễ LB</code></pre>

<p>Bây giờ hãy chứng minh cả hai mặt bằng Demo 3 (<code>chay/sysd-7-1-ket-noi/03-deploy-khong-cat-ket-noi.mjs</code>): <strong>Phần A</strong> dựng thật hai gateway WebSocket chuẩn RFC 6455 (<code>gw-old</code> cổng <code>18736</code>, <code>gw-new</code> cổng <code>18737</code>) sau một mini L7 Load Balancer (cổng <code>18738</code>) với 12 client TCP thật (đây là bản rút gọn chạy trong localhost, nơi mini-LB đọc cờ <code>isReady()</code> tức thì nên Bước 3 chỉ <code>sleep(50)</code> ms thay vì chờ <code>5–10 giây</code> lan truyền health-check như trên production); <strong>Phần B</strong> chạy <strong>mô phỏng hàng đợi tất định</strong> (không phải đo máy chủ Auth thật) cho bão tái kết nối <code>50.000</code> socket trước trần Auth+LB <code>5.000 handshakes/s</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-1-ket-noi/03-deploy-khong-cat-ket-noi.mjs (trích: bản rút gọn localhost khớp 5 bước trong sơ đồ)</span>
<span class="tok-comment">// Bước 1 (đã chạy ở trên): lb.addBackend(gwNew) sau khi gw-new qua /readyz</span>
gwOld.setDraining();                            <span class="tok-comment">// Bước 2: /readyz -&gt; 503 để LB đẩy kết nối mới sang gw-new</span>
gwOld.broadcastText({ phase: 'during', seq: 2 }); <span class="tok-comment">// Bước 3: phát nốt tin đang bay &amp; chờ LB gỡ gw-old</span>
await sleep(50);                                <span class="tok-comment">// (50ms vì mini-LB localhost cập nhật tức thì; production phải chờ 5-10s!)</span>

const allOld = [...gwOld.sockets];
const waveSize = Math.ceil(allOld.length / 4);  <span class="tok-comment">// Bước 4: xả thành 4 đợt nhỏ bằng khung Close 1001 RFC 6455</span>
for (let w = 0; w &lt; allOld.length; w += waveSize) {
  for (const s of allOld.slice(w, w + waveSize)) {
    if (!s.destroyed &amp;&amp; s.writable) {
      s.write(encodeCloseFrame(1001, 'gateway draining'));
      s.end();
    }
  }
  await sleep(60);                              <span class="tok-comment">// (nén ngắn trong localhost; production rải 120-300 giây)</span>
}
<span class="tok-comment">// Bước 5: khi activeConns === 0, gw-old thoát mã 0 và gw-new phục vụ toàn bộ lưu lượng mới</span></code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — Phần A chạy thật trên socket TCP <code>127.0.0.1</code>; Phần B là mô phỏng tất định theo từng giây, không phải đo Auth thật):</p>

<div class="out">=== PHAN A: CHAY THAT BLUE/GREEN WEBSOCKET RFC 6455 TREN 127.0.0.1 ===
So client that: 12 | Cong: gw-old=18736, gw-new=18737, L7-LB=18738
Kich ban deploy            | Tin nhan du | Mat tin | Close 1001 | Dut ngang | Dinh noi lai cung luc | Sang gw-new
---------------------------+-------------+---------+------------+-----------+-----------------------+------------
1. Hard Kill (khong drain) |       24/36 |      12 |          0 |        12 |                    12 |       12/12
2. Graceful Drain + 4 dot  |       36/36 |       0 |         12 |         0 |                     3 |       12/12

=== PHAN B: MO PHONG BAO TAI KET NOI (RECONNECT STORM) ===
Gia dinh: 50,000 ket noi/gateway | Tran Auth+LB: 5,000 handshakes/s | Hang doi cho toi da: 2x tran
Chien luoc deploy               | Dinh req/s | % Tran Auth | Bi tu choi 503 | Hoan tat
--------------------------------+------------+-------------+----------------+---------
1. Hard Kill (noi lai trong 2s) |     25,000 |      500.0% |         35,000 |       3s
2. Close 1001 KHONG jitter (2s) |     25,000 |      500.0% |         35,000 |       3s
3. Drain + jitter (60s)         |        835 |       16.7% |              0 |      60s
4. Drain + jitter (180s)        |        279 |        5.6% |              0 |     180s</div>

<p><strong>Tự kiểm số học của Phần B (mô phỏng hàng đợi tất định):</strong> Với <code>50.000</code> kết nối ập lại trong <code>2 giây</code> (<code>25.000/s</code>), trần phục vụ Auth+LB là <code>cap = 5.000/s</code> và hàng đợi tối đa là <code>2 × cap = 10.000</code>: ở <em>giây 0</em>, <code>25.000</code> tới → bị cắt trần ở <code>10.000</code> (<code>15.000</code> ăn lỗi <code>503</code>), phục vụ <code>5.000</code>, còn tồn <code>5.000</code>; ở <em>giây 1</em>, <code>5.000</code> tồn + <code>25.000</code> mới = <code>30.000</code> → cắt trần ở <code>10.000</code> (<code>20.000</code> ăn lỗi <code>503</code>), phục vụ <code>5.000</code>, còn tồn <code>5.000</code>; ở <em>giây 2</em>, phục vụ nốt <code>5.000</code> tồn. Tổng phục vụ = <code>5.000/s × 3 giây = 15.000</code>, nên tổng bị từ chối <code>503</code> = <code>15.000 + 20.000 = 35.000</code> (<code>50.000 − 15.000 = 35.000</code>)!</p>

<div class="callout warn"><p><strong>Giữ trạng thái giữa các lần nối lại (vì sao tải bù catch-up vẫn có thể giết CSDL):</strong> Nối lại được ống WebSocket mới chỉ đi được nửa đường. Vì vé WS dùng một lần đã hết hiệu lực, client khi nối lại phải dùng phiên đăng nhập/refresh token hiện có để xin một vé WS ngắn hạn mới (hoặc dùng resume token có chữ ký), rồi gửi con trỏ <code>lastSeq</code> cục bộ để tải bù tin lỡ qua <code>?after=seq</code>. Điều sống còn là <strong>gateway WebSocket mỏng KHÔNG tự truy vấn CSDL hay tự phát lại lịch sử</strong> — việc đó phải giao cho <strong>Chat API không trạng thái</strong> (có rate-limit/hàng đợi riêng cho endpoint catch-up và ưu tiên tải theo cuộc trò chuyện đang mở), vì 50.000 truy vấn <code>?after=seq</code> ập vào cùng lúc cũng là một cơn bão thứ cấp đủ sức đánh sập CSDL ngay cả khi gateway đã đứng vững! (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a> sẽ đi sâu vào cấp <code>seq</code> và đồng bộ chống trùng.)</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng chỉ cần gửi mã <code>Close 1001 Going Away</code> là hết bão tái kết nối (hoặc quên nâng thời gian chờ tắt container).</strong> Nhìn Dòng 1 và Dòng 2 của Demo 3 Phần B: gửi <code>Close 1001</code> lịch sự cho cả <code>50.000</code> socket trong cùng một tích tắc VẪN đánh vào Auth+LB ở mức <strong><code>25.000 req/s</code></strong> (<code>500%</code> công suất) và làm <strong><code>35.000</code> client bị từ chối <code>503</code></strong>! Xả kết nối êm đúng chuẩn bắt buộc phải có <strong>CẢ HAI</strong>: (a) chia đợt rải đều có jitter trong <code>60–180+ giây</code> (kéo đỉnh xuống <code>835</code> hoặc <code>279 req/s</code> với <code>0</code> lỗi từ chối) <strong>VÀ</strong> (b) phía client có exponential backoff + full jitter (lùi theo luỹ thừa kèm rải ngẫu nhiên) để sống sót khi gateway sập bất ngờ không kịp gửi <code>1001</code>. Trên Docker/Kubernetes, nhớ nâng <code>stop_grace_period</code> / <code>terminationGracePeriodSeconds</code> cao hơn cửa sổ xả — nếu để mặc định 10 giây (Docker) hay 30 giây (Kubernetes), hệ thống sẽ bắn <code>SIGKILL</code> giữa chừng, biến màn xả êm của bạn quay về Dòng 1!</p></div>

<h3>6. Góc nhìn kẻ xấu (bảo mật WebSocket) &amp; các tình huống &quot;Nếu… thì sao?&quot;</h3>

<p>Một endpoint WebSocket công khai là mục tiêu TCP có trạng thái phơi ra internet — kẻ tấn công rất thích kết nối dài hạn vì giữ mở tốn cực ít tài nguyên phía họ nhưng lại ngốn RAM và file descriptor trên gateway của bạn:</p>
<ul>
  <li><strong>Cạn kiệt kết nối (Connection Exhaustion / Slowloris trên WebSocket):</strong> Mạng bot mở 50.000 kết nối WebSocket rỗng từ proxy giá rẻ để đốt hết RAM/FD trên gateway. <em>Cách phòng:</em> xác thực <strong>trước</strong> hoặc ngay trong pha bắt tay HTTP Upgrade bằng vé ngắn hạn một lần (không bao giờ giữ socket dài hạn chưa xác thực), giới hạn tốc độ bắt tay theo IP ở biên (<a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>; kỹ thuật phòng thủ sâu hơn sẽ học kỹ ở khoá <a href="/courses/ddos-protection">/courses/ddos-protection</a>), đặt trần số thiết bị đồng thời mỗi tài khoản (vd tối đa 5–10 socket/user, đẩy kết nối cũ nhất ra) và ngắt socket nếu quá 5–10 giây chưa hoàn tất xác thực.</li>
  <li><strong>Chiếm đoạt WebSocket chéo trang (Cross-Site WebSocket Hijacking — CSWSH):</strong> Khác với <code>fetch()</code>, lệnh <code>new WebSocket(&apos;wss://api.labflow.edu/ws&apos;)</code> trên trình duyệt <strong>không</strong> chạy kiểm tra CORS preflight mà tự động đính kèm cookie đăng nhập sẵn có! Một trang web độc hại có thể mở WebSocket tới backend của bạn dưới danh nghĩa nạn nhân và đọc trộm toàn bộ tin nhắn. <em>Cách phòng:</em> kiểm tra nghiêm ngặt header <code>Origin</code> ngay tại bước HTTP Upgrade VÀ ưu tiên vé dùng một lần (lấy từ endpoint POST có bảo vệ CORS/CSRF) thay vì dựa vào cookie tự đính kèm.</li>
  <li><strong>Bom bộ nhớ từ khung quá cỡ &amp; <code>permessage-deflate</code>:</strong> Gửi một khung JSON 50 MB hoặc một quả bom nén zlib nhỏ xíu qua phần mở rộng <code>permessage-deflate</code> có thể làm heap V8 phình đột ngột và OOM-kill cả gateway dùng chung. <em>Cách phòng:</em> đặt trần <code>maxPayload</code> chặt (vd <code>16–64 KiB</code> cho chat chữ; gửi ảnh/tệp qua presigned URL lên R2 như Bài 3.4) và tắt <code>permessage-deflate</code> ở quy mô lớn (hoặc giới hạn chặt bộ đệm zlib).</li>
  <li><strong>Phiên ma sau khi đăng xuất / khoá tài khoản:</strong> Người dùng đổi mật khẩu vì bị lộ hoặc admin khoá nick spammer, nhưng kết nối WebSocket mở từ 6 tiếng trước vẫn hoạt động vì xác thực chỉ chạy lúc Upgrade! <em>Cách phòng:</em> có kênh điều khiển qua Session Registry để sự kiện đổi mật khẩu/đăng xuất/khoá nick phát ngay lệnh <code>{type:&quot;FORCE_DISCONNECT&quot;, userId}</code> tới đúng gateway đang giữ socket của người đó, kèm kiểm tra lại định kỳ.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một shard Redis Pub/Sub chuyển dự phòng (failover) mất 5 giây thì sao?</div><div class="lz-nsub">Gateway giữ nguyên toàn bộ kết nối WebSocket của khách (tuyệt đối không đá 50.000 người chỉ vì Redis chớp 5 giây!), để <code>ioredis</code> tự nối lại và gọi lại <code>SSUBSCRIBE sgw:{id}</code>. Mọi tin nhắn phát trong 5 giây đó đã được lưu bền vào CSDL chat; client phát hiện lỗ hổng <code>seq</code> ở tin kế tiếp (hoặc chu kỳ đồng bộ) rồi gọi HTTP <code>?after=seq</code> để lấy bù (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu sinh viên bước vào thang máy mất sóng mà không kịp đóng TCP (half-open socket)?</div><div class="lz-nsub">TCP không gửi gói FIN khi mất sóng di động — gateway cứ tưởng socket vẫn sống! Xử lý bằng <strong>nhịp tim ping/pong hai chiều</strong> (vd ping mỗi 25 giây, không thấy pong trong 10–15 giây thì đóng) để giải phóng RAM/FD kịp thời và gỡ thiết bị đó khỏi <code>sess:{userId}</code>, nhường đường cho thông báo Push.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một node gateway sập đột ngột (lỗi phần cứng hoặc OOM exit 137) thì sao?</div><div class="lz-nsub">Không có khung <code>Close 1001</code> nào được gửi. Sống sót nhờ <strong>exponential backoff + full jitter ở phía client</strong> (chờ ngẫu nhiên trong <code>[0, min(30s, 1s × 2^lần)]</code>) để 50.000 điện thoại tự rải lượt nối lại thay vì đâm đầu vào Auth cùng lúc, đi kèm rate-limit cho truy vấn tải bù <code>?after=seq</code> ở Chat API và khoá lease <code>gw:alive:{id}</code> (TTL 15 giây) kết hợp Lua dọn lười có điều kiện.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu proxy biên hoặc bộ định tuyến Wi-Fi trường cắt luồng WebSocket im lặng?</div><div class="lz-nsub">Cần tách rõ hai cơ chế khác nhau: trên <code>cuongthai.com</code>, Cloudflare trả lỗi HTTP <code>524</code> khi origin không phản hồi HTTP trong ~100–125 giây (không áp dụng mã 524 cho socket WebSocket); còn riêng với WebSocket, các proxy trung gian, nginx (mặc định <code>proxy_read_timeout 60s</code>) và bảng NAT trường học âm thầm xoá luồng TCP <em>im lặng (idle)</em> không có gói tin. Gửi khung <code>PING</code>/<code>PONG</code> nhẹ dưới ngưỡng 100 giây (vd mỗi <code>25–30 giây</code>, chỉ tốn ~<code>40 B / 30 s ≈ 3,7 MB/s</code> cho cả <code>2,8M</code> kết nối trong Demo 1) giúp giữ bảng NAT/proxy sống và phát hiện đứt đường truyền nhanh.</div></div></div>
</div>

<h4>Sự cố thật đã kiểm chứng &amp; cách phòng tránh</h4>
<p>Bão tái kết nối (reconnect storm) và hiệu ứng giẫm đạp (thundering herd) không phải kịch bản giả định — các hệ thống chat lớn đã công bố nhiều báo cáo hậu kiểm (post-mortem) rất rõ ràng:</p>
<ul>
  <li><strong>Slack — Sự cố toàn cầu ngày 04/01/2021</strong> (nguồn: bài hậu kiểm chính thức của Slack Engineering, <em>&quot;Slack&apos;s Outage on January 4th 2021&quot;</em>, tháng 2/2021): Ngày làm việc đầu tiên sau kỳ nghỉ lễ, lượng lớn client mở lại đồng loạt với cache nguội làm quá tải các AWS Transit Gateway nối giữa những VPC của Slack. Mất gói làm suy giảm lưu lượng và treo các worker tầng web (khiến autoscaling đọc nhầm CPU thấp rồi tự co cụm <em>giảm</em> máy), đồng thời dịch vụ cấp phát nội bộ <code>provision-service</code> gọi qua mạng lỗi đã chạm trần open-file limits và timeout khi đội vận hành cố mở rộng bù. <em>Cách phòng:</em> mở rộng trước hạ tầng mạng trung chuyển cho các mốc tăng tải dự đoán được, bảo vệ autoscaling/dịch vụ cấp phát trước tình trạng treo mạng và khuếch đại thử lại, đồng thời tách pha nối lại kết nối khỏi pha tải dữ liệu nặng lúc cache nguội.</li>
  <li><strong>Slack — Sự cố ngày 22/02/2022 (&quot;2-22-22&quot;)</strong> (nguồn: bài hậu kiểm chính thức của Slack Engineering, <em>&quot;Slack&apos;s Incident on 2-22-22&quot;</em>, tháng 4/2022): Trong đợt nâng cấp cuốn chiếu định kỳ theo bước 25% (percentage-based rollout) cho Consul agent, việc agent trên các máy Memcached khởi động lại khiến chúng tạm huỷ và đăng ký lại; tầng điều khiển cache <em>Mcrib</em> lập tức thay bằng node dự phòng rỗng và xả cache khi node quay lại, làm tỉ lệ cache hit sụt mạnh. Lượng lớn client nối lại/khởi động (&quot;boot&quot;) tạo hiệu ứng thundering herd đổ hàng loạt truy vấn quét toàn shard (scatter query cho nhóm chat trực tiếp GDM) xuống cụm Vitess/MySQL, gây timeout dây chuyền khiến cache không thể nạp lại. <em>Cách phòng:</em> chủ động giới hạn tốc độ/xả tải (throttle / load shedding) lưu lượng boot và tải bù <code>?after=seq</code> ở biên API (bảo vệ người đã kết nối trong lúc CSDL hồi phục), loại bỏ truy vấn quét xuyên shard khi nối lại và phục vụ metadata từ cache biên.</li>
  <li><strong>Tài liệu chuẩn về kỹ thuật phòng bão thử lại:</strong> Bài viết <em>&quot;Timeouts, retries, and backoff with jitter&quot;</em> của Marc Brooker trên Amazon Builders&apos; Library (AWS, 2019) và Chương 21 <em>&quot;Handling Overload&quot;</em> trong Google SRE Book (2016) phân tích chặt chẽ vì sao retry/reconnect không có jitter khuếch đại quá tải — và vì sao full jitter kết hợp kiểm soát nhận tải (admission control) là bắt buộc.</li>
</ul>

<h3>7. Ở công ty làm thế nào?</h3>

<ul>
  <li><strong>Hai ví dụ công khai, có nguồn về cách công ty chat tách gateway khỏi dịch vụ nghiệp vụ và xả kết nối khi deploy:</strong>
    <ul>
      <li><strong>Slack (<em>&quot;Real-time Messaging&quot;</em>, Slack Engineering, tháng 4/2023; <em>&quot;Flannel: An Application-Level Edge Cache to Make Slack Scale&quot;</em>, tháng 5/2017):</strong> Tách riêng tầng <strong>Gateway Servers (GS)</strong> có trạng thái đặt tại nhiều vùng địa lý để giữ ống WebSocket dài hạn và danh sách kênh đăng ký của client khỏi tầng stateful <strong>Channel Servers (CS)</strong> (định tuyến trong RAM bằng consistent hashing), <strong>Presence Servers (PS)</strong> và tầng không trạng thái <strong>Admin Servers (AS)</strong> / web nghiệp vụ. Khi một vùng gặp sự cố hay cần bảo trì, Slack dùng cơ chế <strong>draining</strong> để chuyển êm người dùng sang vùng khoẻ gần nhất, trong khi tầng cache biên ứng dụng <strong>Flannel</strong> phục vụ metadata người dùng/kênh gần biên giúp pha boot và nối lại không dội thẳng vào CSDL gốc.</li>
      <li><strong>Discord (<em>&quot;How Discord Scaled Elixir to 5,000,000 Concurrent Users&quot;</em>, tháng 7/2017; <em>&quot;Using Rust to Scale Elixir for 11 Million Concurrent Users&quot;</em>, tháng 5/2019; tài liệu Discord Gateway API):</strong> Tách tầng <strong>WebSocket Gateway viết bằng Elixir</strong> có trạng thái (mỗi kết nối là một tiến trình BEAM <code>GenServer</code> nhẹ, gom lô fan-out liên node bằng <strong>Manifold</strong> và tăng tốc danh sách thành viên guild lớn hay biến đổi bằng Rust NIF qua <strong>Rustler</strong>) khỏi REST API không trạng thái và tầng lưu trữ tin nhắn. Để deploy cuốn chiếu mà không gây bão khởi động nguội, giao thức Gateway định nghĩa rõ opcode: server gửi <strong><code>Opcode 7 RECONNECT</code></strong>, client nối lại tới <code>resume_gateway_url</code> bằng <strong><code>Opcode 6 RESUME</code></strong> (kèm <code>token</code>, <code>session_id</code> và <code>seq</code> cuối cùng) để chỉ phát lại sự kiện bị lỡ thay vì chạy lại toàn bộ pha <code>Opcode 2 IDENTIFY</code>. <em>(Lưu ý: số kết nối thực tế chịu được trên mỗi máy chủ biến thiên rất mạnh theo runtime, cách tách TLS và tải tin nhắn — luôn tự đo trên stack của bạn thay vì chép cứng một con số mẫu.)</em></li>
    </ul>
  </li>
  <li><strong>Nguyên tắc kiến trúc khuyến nghị — giữ gateway siêu mỏng để ít phải deploy:</strong> Đặt mã nghiệp vụ thay đổi hằng ngày (huy hiệu UI, luật tính phí, kiểm duyệt) chung tiến trình với hàng chục nghìn ống TCP sống sẽ ép bạn phải xả kết nối liên tục. Hãy giữ dịch vụ nghiệp vụ không trạng thái để deploy tự do, còn tầng Connection Gateway mỏng ít thay đổi và triển khai chậm với xả kết nối có jitter.</li>
  <li><strong>Lộ trình 3 giai đoạn khuyến nghị của bài (không vẽ kiến trúc 68 node từ ngày đầu):</strong>
    <ol>
      <li><em>Giai đoạn 1 (0–5.000 kết nối, như <code>cuongthai.com</code> trên 1 VPS 6 GB RAM):</em> Một server Express + Socket.IO sau nginx (nhớ header <code>Upgrade</code> + <code>proxy_read_timeout 3600s</code>) và Cloudflare (giữ ping/pong WebSocket &lt; 100 giây, vd 25 giây; đồng thời tách biệt với giới hạn HTTP 524 ~100–125 giây của Cloudflare cho request HTTP nặng). Nhớ hai sự cố deploy thật của <code>cuongthai.com</code> ngày <strong>18/08/2026</strong> (nhầm Dockerfile → API chết 502 khoảng 7 phút) và <strong>06/07/2026</strong> (đua deploy → container <code>Exited 137</code>): phải có cửa kiểm smoke-test và khoá chống chạy chồng deploy trước khi nghĩ tới cụm nhiều gateway!</li>
      <li><em>Giai đoạn 2 (5.000–100.000 kết nối):</em> 2–4 node gateway sau LB L7 + adapter Redis sharded (hoặc Redis Streams) của Socket.IO, bật sticky session nếu giữ đường lùi long-polling, và có script xả kết nối êm.</li>
      <li><em>Giai đoạn 3 (100.000–hàng triệu kết nối):</em> Đội hình gateway WebSocket thuần siêu mỏng (Node/<code>ws</code> hoặc Go/Rust/Elixir), cân bằng tải L4 trong suốt/DSR (giữ IP nguồn client) để bỏ trần 64k cổng tạm của proxy, Redis Cluster Session Registry + <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> (hoặc lưới gRPC trực tiếp), Chat API giới hạn tải cho <code>?after=seq</code>, và deploy cuốn chiếu từng đợt (<code>1% → 10% → 50% → 100%</code>).</li>
    </ol>
  </li>
  <li><strong>Theo dõi đúng bộ chỉ số bắt bệnh gateway trước khi người dùng kêu:</strong> Số kết nối sống mỗi gateway (cảnh giác lệch tải sau deploy — cân bằng lại bằng cách đặt tuổi thọ tối đa mỗi kết nối 4–8 tiếng kèm jitter!), số handshake/giây, tỉ lệ đóng bất thường (<code>1006</code> so với đóng sạch <code>1000</code>/<code>1001</code>), số lượt đá slow consumer (<code>4008</code>), số FD đang mở so với <code>ulimit -n</code>, bộ nhớ heap/RSS và độ trễ chuyển tiếp Redis Pub/Sub.</li>
  <li><strong>Chạy thử tải kết nối đồng thời thật trước khi ra mắt:</strong> Đừng ngoại suy tuyến tính từ 100 socket ở máy cá nhân lên 50.000 socket production — hãy chạy bài test ngâm (soak test) WebSocket bằng k6 (sẽ học kỹ ở <a href="/courses/performance-load-testing">/courses/performance-load-testing</a> và trực sự cố ở <a href="/courses/incident-response">/courses/incident-response</a>) để đo thật số KiB/kết nối và thời gian dừng GC dưới tải.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Nhóm em vừa thêm server Node.js thứ hai sau nginx cho app chat, thế là nửa số người dùng không nhận được tin nhắn thời gian thực nữa. Vì sao và sửa thế nào?&quot;</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> Kết nối WebSocket có trạng thái nằm trong RAM riêng của từng server. Khi User A gửi tin qua Server 1, bảng socket trong RAM của Server 1 không có socket của User B đang nối ở Server 2. Cách sửa là thêm tầng định tuyến liên server — với cụm Socket.IO nhỏ thì gắn Redis adapter (<a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Socket.IO — 5.1</a>); ở quy mô lớn hơn thì lưu ánh xạ <code>user → gateway</code> trong Redis Session Registry và phát tin đích danh vào kênh của gateway đích.
    <br><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Bật sticky sessions trên nginx thôi có giải quyết được không?&quot; (Đáp: Không! Sticky session chỉ ghim các request của <em>cùng một user</em> về cùng một server — User A ở Server 1 vẫn không gửi được cho User B ở Server 2 nếu thiếu đường truyền giữa các server.)
    <br><em>Lỗi hay gặp:</em> Nhầm giữa sticky session (1 client → 1 server) với định tuyến liên server (Client A trên Server 1 → Client B trên Server 2).</li>
  <li><strong>[1–2 năm] &quot;Lên tới 60 gateway WebSocket và 100.000 tin/giây, CPU Redis và mạng gateway chạm 100% dù chỉ dùng Pub/Sub cổ điển. Điều gì đang xảy ra?&quot;</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> Pub/Sub mẫu toàn cụm (<code>PSUBSCRIBE</code>) phát tán mọi tin tới cả <code>G = 60</code> gateway, gây khuếch đại bậc <code>O(G)</code> — <code>98%</code> khung tin bị nhận, giải mã rồi vứt rác! Chuyển sang <strong>Session Registry</strong> (Hash <code>sess:{userId}</code>) + <strong>kênh đích danh theo gateway</strong> dùng <strong>Redis 7+ Sharded Pub/Sub (<code>SPUBLISH</code>/<code>SSUBSCRIBE sgw:{id}</code>)</strong> để mỗi tin chỉ đi qua đúng 1 shard Redis giữ hash slot của kênh đó và tới đúng 1–2 gateway đang giữ thiết bị người nhận.
    <br><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao <code>PUBLISH gw:{id}</code> đích danh vẫn chưa đủ khi bản thân Redis đã lên Redis Cluster?&quot; (Đáp: <code>PUBLISH</code> cổ điển vẫn phát tán qua bus nội bộ tới mọi shard trong Redis Cluster; chỉ <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> từ Redis 7+ mới ghim lưu lượng kênh vào đúng 1 hash slot/shard.)
    <br><em>Lỗi hay gặp:</em> Nói &quot;thêm nhiều shard Redis Cluster hơn&quot; — với <code>PUBLISH</code> cổ điển, thêm shard còn làm lưu lượng phát tán bus nội bộ <em>tăng thêm</em>!</li>
  <li><strong>[2–3 năm] &quot;Làm sao deploy bản mới cho một gateway WebSocket đang giữ 50.000 kết nối sống mà không làm mất tin nhắn hay đánh sập dịch vụ Auth?&quot;</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> Trước hết tách logic nghiệp vụ không trạng thái ra khỏi gateway mỏng để rất ít khi phải deploy gateway. Khi cần deploy gateway: (1) bật <code>gw-new</code> qua cửa <code>/readyz</code>; (2) đổi <code>/readyz</code> của <code>gw-old</code> sang <code>503</code> để LB đẩy lượt Upgrade mới sang <code>gw-new</code>; (3) xả các socket cũ theo từng đợt rải đều có jitter trong <code>120–300 giây</code> bằng khung RFC 6455 <code>Close 1001 Going Away</code> sau khi phát nốt tin đang bay; (4) nâng <code>terminationGracePeriodSeconds</code> lớn hơn cửa sổ xả; (5) phía client có exponential backoff + full jitter cho trường hợp sập bất ngờ.
    <br><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao gửi <code>Close 1001</code> đồng loạt cho cả 50.000 client vẫn làm sập hệ thống?&quot; (Đáp: Demo 3 chứng minh <code>1001</code> không jitter vẫn tạo cơn bão <code>25.000 handshakes/s</code> y hệt cắt ngang, khiến <code>35.000</code> client ăn lỗi <code>503</code>.)
    <br><em>Lỗi hay gặp:</em> Quên thời gian chờ tắt mặc định 10–30 giây của Docker/Kubernetes hoặc quên rằng mỗi lần nối lại đều đánh vào Auth + CSDL tải bù tin nhắn.</li>
  <li><strong>[Senior 3+ năm] &quot;Một node gateway cứ tối đến là RAM tăng dần rồi chết OOM (exit 137), dù số kết nối giữ phẳng ở 45.000. Chẩn đoán và thiết kế rào chắn vĩnh viễn.&quot;</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> Ba nghi phạm hàng đầu khi số kết nối đứng yên: (1) <strong>Slow consumer</strong> trên mạng di động yếu làm hàng đợi gửi ra phình vô hạn trong heap; (2) <strong>bộ đệm nén zlib của <code>permessage-deflate</code></strong> hoặc khung quá cỡ làm nở RAM; (3) <strong>socket nửa mở (half-open)</strong> tồn đọng do thiếu heartbeat. Rào chắn: đặt trần hàng đợi gửi theo từng socket (ngắt riêng socket chậm bằng mã <code>4008 SLOW_CONSUMER</code> để nó tự nối lại và đồng bộ <code>?after=seq</code>), giới hạn <code>maxPayload</code> và tắt/giới hạn nén, ép ping/pong 25 giây, và gắn lease sống <code>gw:alive:{id}</code> đi kèm Lua dọn có điều kiện + đồng bộ lại <code>sess:*</code> khi khôi phục lease để dọn bản ghi ma an toàn mà không xoá nhầm khi Redis chớp.
    <br><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không im lặng vứt bớt tin nhắn của client chậm thay vì ngắt kết nối của họ?&quot; (Đáp: Vứt ngầm tin giữa dòng chat làm đứt mạch hội thoại và lệch thứ tự; đóng sạch với <code>4008</code> buộc client nối lại và tải bù chính xác đoạn thiếu qua <code>?after=seq</code>.)
    <br><em>Lỗi hay gặp:</em> Chỉ tăng RAM máy từ 16 GiB lên 64 GiB — hàng đợi slow consumer không giới hạn sớm muộn cũng ăn sạch 64 GiB và chỉ làm vùng ảnh hưởng khi sập to gấp 4 lần!</li>
</ol>

<h3>9. Chạy thử từng bước trên máy của bạn</h3>

<p>Demo 1 và Demo 3 chỉ cần <strong>Node 22+</strong> (không cần gói ngoài, không cần Docker). Demo 2 tự bật một <code>redis-server</code> tạm (cổng <code>18735</code>) qua <code>cong-cu/redis-tam.mjs</code> + <code>ioredis</code> (đã cài sẵn trong kho này; trên máy mới, chỉ cần có <code>redis-server</code> trên PATH và chạy <code>npm i ioredis</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Mô hình ước lượng RAM/FD, khuếch đại Pub/Sub O(G), bão tái kết nối &amp; chi phí hằng tháng</span>
node chay/sysd-7-1-ket-noi/01-uoc-luong-gateway-va-chi-phi.mjs

<span class="tok-comment"># 2. Đo thật trên Redis 8.2.2: Session Registry, PSUBSCRIBE vs Kênh đích danh vs Sharded Pub/Sub &amp; Slow Consumer</span>
node chay/sysd-7-1-ket-noi/02-dinh-tuyen-va-pubsub-redis-that.mjs

<span class="tok-comment"># 3. Chạy thật deploy Blue/Green WebSocket RFC 6455 trên 127.0.0.1 + mô phỏng bão 50.000 kết nối</span>
node chay/sysd-7-1-ket-noi/03-deploy-khong-cat-ket-noi.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Mở rộng LabFlow Chat lên 5 triệu người online đồng thời (Demo 1):</strong> Chạy <code>CONCURRENT_USERS=5000000 CONNS_PER_GW=40000 DRAIN_WINDOW_S=300 node chay/sysd-7-1-ket-noi/01-uoc-luong-gateway-va-chi-phi.mjs</code>. Xác nhận <code>7.000.000</code> kết nối đồng thời cần <code>210</code> gateway (<code>+20%</code> HA), <code>PSUBSCRIBE</code> toàn cụm phình lên <code>21.000.000</code> khung/giây (lãng phí <code>99,3%</code>, <code>42,00 Gbps</code> băng thông ra khỏi Redis!) so với <code>138.000</code> đích danh (<strong>giảm <code>152,2×</code></strong>), xả rải đều 300 giây cắt bão deploy lô 10% (<code>21</code> gateway) đi <strong><code>150×</code></strong> (<code>349.997 → 2.333 handshakes/s</code>), và <strong>chi phí hằng tháng của riêng tầng kết nối</strong> (kèm băng thông ra, chưa gồm Chat API/DB/Auth) là <code>$34.996</code> (<code>$5,00</code> mỗi 1.000 kết nối/tháng).</li>
    <li><strong>Tăng số gateway và siết trần slow consumer trên Redis thật (Demo 2):</strong> Chạy <code>NUM_GATEWAYS=10 NUM_MESSAGES=2000 MAX_OUTBOUND_QUEUE=32 node chay/sysd-7-1-ket-noi/02-dinh-tuyen-va-pubsub-redis-that.mjs</code>. Xác nhận <code>PSUBSCRIBE</code> toàn cụm nhận <code>20.000</code> khung với <code>18.000</code> khung rác (<code>90,0%</code>), định tuyến đích danh theo gateway (<code>SUBSCRIBE gw:{id}</code> và <code>SSUBSCRIBE sgw:{id}</code>) chỉ nhận đúng <code>2.000</code> khung với <code>0,0%</code> rác (<strong>giảm <code>10,0×</code></strong> so với <code>PSUBSCRIBE</code> toàn cụm — lưu ý rằng trên 1 <code>redis-server</code> đơn kết quả này kiểm chứng định tuyến đích danh và cú pháp <code>SPUBLISH</code>/<code>SSUBSCRIBE</code>, không đo lợi thế liên shard), còn <code>sock_elevator</code> bị đóng mã <code>4008 SLOW_CONSUMER</code> ngay tại khung <code>#33</code> (bộ nhớ bị khoá cứng ở <code>32</code> khung = <code>8,0 KiB</code>).</li>
    <li><strong>Thử sức tải gateway 100.000 kết nối trước trần Auth chật hơn (Demo 3):</strong> Chạy <code>STORM_CONNS=100000 AUTH_CAP_PER_SEC=4000 DRAIN_WINDOW_S=120 node chay/sysd-7-1-ket-noi/03-deploy-khong-cat-ket-noi.mjs</code>. Xác nhận trong mô phỏng hàng đợi tất định, cả Hard Kill lẫn <code>Close 1001</code> không jitter đều vọt đỉnh <code>50.001 req/s</code> (<code>1250,0%</code> trần Auth) và làm <code>88.000</code> client ăn lỗi <code>503</code>, trong khi xả rải đều có jitter <code>120 giây</code> kéo đỉnh xuống còn <code>835 req/s</code> (<code>20,9%</code> trần) với <strong><code>0</code> lượt bị từ chối</strong>.</li>
    <li><strong>Bài tập mini design-doc (LabFlow AI):</strong> Viết mục Tầng kết nối dài 10 dòng cho tài liệu thiết kế LabFlow AI của bạn, nêu rõ: (a) số socket đồng thời đỉnh mục tiêu, giả định RAM/socket và số node gateway, (b) lược đồ khoá Redis cho Session Registry đa thiết bị + TTL khoá lease sống (kèm cơ chế ghi lại <code>sess:*</code> khi lấy lại lease và Lua <code>HDEL</code> có điều kiện), (c) mã đóng slow consumer và trần bộ đệm gửi ra, và (d) cửa sổ xả kết nối êm, <code>terminationGracePeriodSeconds</code> và đường tải bù <code>?after=seq</code> có rate-limit.</li>
  </ol>
  <p><strong>Đạt khi:</strong> (1) Cả ba lần chạy đổi biến đều khớp đúng các con số tất định ở trên (giảm Pub/Sub <code>152,2×</code> &amp; giảm bão <code>150×</code> ở Bài 1; giảm <code>10,0×</code> khung đích danh so với toàn cụm trên Redis đơn &amp; mã <code>4008</code> tại khung <code>#33</code> ở Bài 2; <code>88.000</code> lỗi <code>503</code> so với <code>0</code> lỗi ở <code>835 req/s</code> ở Bài 3); và (2) bạn tự trả lời không nhìn bài câu hỏi lý thuyết sau — <em>&quot;Với Redis Cluster có <code>M = 6</code> shard chính và <code>G = 60</code> gateway, vì sao <code>PUBLISH gw:gw-2</code> đích danh vẫn có thể làm nghẽn bus nội bộ của Redis Cluster trong khi <code>SPUBLISH sgw:gw-2</code> mở rộng ngang được?&quot;</em> <strong>Đáp án mẫu tự chấm:</strong> (a) <code>PUBLISH</code> thường phát tán mọi tin qua bus nội bộ tới cả <code>M = 6</code> shard (khuếch đại <code>O(M)</code>); (b) <code>SPUBLISH</code> băm tên kênh bằng <code>CRC16 mod 16384</code> vào đúng 1 hash slot nằm trên <code>1</code> shard (chỉ tốn <code>1/M</code> lưu lượng bus); (c) mỗi gateway dùng <code>ioredis.Cluster</code> để kết nối <code>SSUBSCRIBE</code> tự mở thẳng tới đúng shard giữ slot đó. <em>(Thử thách thêm nếu muốn đo thực nghiệm: tự bật 3 node <code>redis-server --cluster-enabled yes</code> và so sánh tổng byte bus liên shard giữa <code>PUBLISH</code> và <code>SPUBLISH</code>.)</em></p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Stateful WebSocket Gateway (gateway WebSocket có trạng thái)</span><span class="v">Máy chủ biên siêu mỏng ôm hàng chục nghìn ống TCP/WebSocket sống trong RAM, tách biệt khỏi tầng API nghiệp vụ không trạng thái.</span></div>
  <div class="kv"><span class="k">Session Registry (bảng đăng ký phiên)</span><span class="v">Danh bạ phân tán (vd Redis Hash <code>sess:{userId}</code>) ánh xạ từng thiết bị đang online tới đúng gateway giữ socket của nó.</span></div>
  <div class="kv"><span class="k">Gateway Liveness Lease (khoá thuê sống gateway)</span><span class="v">Khoá Redis TTL ngắn (<code>gw:alive:{id}</code>) do mỗi gateway gia hạn định kỳ để bộ định tuyến nhận ra node sập và dọn bản ghi ma.</span></div>
  <div class="kv"><span class="k">Sharded Pub/Sub (Pub/Sub phân mảnh Redis 7+)</span><span class="v">Bộ lệnh <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> định tuyến tin chỉ tới duy nhất 1 shard Redis Cluster giữ hash slot của kênh thay vì phát tán toàn cụm.</span></div>
  <div class="kv"><span class="k">Slow Consumer Backpressure (áp lực ngược cho client chậm)</span><span class="v">Chặn trần hàng đợi gửi theo từng socket và ngắt riêng client nghẽn (<code>4008</code>) để một điện thoại mất sóng không OOM-kill cả gateway.</span></div>
  <div class="kv"><span class="k">Graceful Connection Draining (xả kết nối êm)</span><span class="v">Deploy không gián đoạn cho gateway: đổi <code>/readyz</code> sang <code>503</code>, giao nốt tin đang bay rồi đóng socket cũ thành nhiều đợt có jitter bằng mã <code>1001</code>.</span></div>
  <div class="kv"><span class="k">Reconnect Storm (bão tái kết nối)</span><span class="v">Cơn giẫm đạp tự gây ra khi hàng chục nghìn client đứt WebSocket đồng loạt lao vào bắt tay TLS, Auth, Redis và tải bù CSDL cùng một giây.</span></div>
  <div class="kv"><span class="k">CSWSH (chiếm WebSocket chéo trang)</span><span class="v">Trang độc hại mở WebSocket mượn cookie đăng nhập sẵn có của nạn nhân; chặn bằng kiểm <code>Origin</code> và dùng vé auth một lần.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Gateway WebSocket <strong>có trạng thái</strong>: khác với HTTP server không trạng thái, mỗi socket ghim sẵn RAM TCP + TLS + app và 1 file descriptor Linux (<code>ulimit -n</code>) — hãy giữ gateway siêu mỏng và tách khỏi Chat API không trạng thái để mã nghiệp vụ deploy tự do.</li>
  <li>Ở quy mô <code>2,8 triệu</code> kết nối (<code>68</code> gateway), <code>PSUBSCRIBE</code> toàn cụm lãng phí tới <strong><code>98,0%</code></strong> lượt giao giữa các gateway (<code>6,8M → 138k</code> khung/giây, giảm <code>49,3×</code> khi định tuyến đích danh), đã chứng minh chạy thật trên Redis 8.2.2 (giảm đúng <code>6,0×</code> với 6 gateway, <code>10,0×</code> với 10 gateway).</li>
  <li>Dùng <strong>Session Registry đa thiết bị</strong> (Hash <code>sess:{userId}</code>) kết hợp <strong>khoá lease sống gateway</strong> (<code>gw:alive:{id}</code>) kiểm bằng pipeline <code>GET</code> chuẩn Cluster (không dùng <code>MGET</code> xuyên slot!), bọc dọn rác bằng Lua <code>HDEL</code> có điều kiện và buộc gateway ghi lại <code>sess:*</code> khi khôi phục lease — đồng thời ưu tiên <strong>Redis 7+ Sharded Pub/Sub</strong> (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code> qua <code>ioredis.Cluster</code>) trên Redis Cluster.</li>
  <li>Luôn chặn trần bộ đệm gửi ra theo từng socket: ngắt riêng một socket kẹt thang máy bằng mã <code>4008 SLOW_CONSUMER</code> (giữ trần <code>16 KiB</code> ở Demo 2) để bảo vệ <code>49.999</code> người dùng khoẻ mạnh khỏi lỗi OOM (<code>exit 137</code>).</li>
  <li>Riêng mã <code>Close 1001</code> KHÔNG chặn được bão tái kết nối (Demo 3: vẫn vọt <code>25.000 req/s</code> và từ chối <code>35.000</code> lượt <code>503</code>!). Deploy không cắt kết nối thật sự cần đủ bộ: <code>/readyz → 503</code> + <strong>xả theo đợt có jitter</strong> (<code>0</code> tin mất, <code>0</code> lỗi <code>503</code>) + thời gian chờ tắt container lớn hơn cửa sổ xả + client backoff có jitter + Chat API giới hạn tải cho truy vấn tải bù <code>?after=seq</code>.</li>
  <li>Bảo vệ gateway trước kẻ xấu và proxy cắt kết nối im lặng: xác thực trước Upgrade bằng vé một lần, kiểm <code>Origin</code> chống CSWSH, giới hạn <code>maxPayload</code> và số thiết bị/tài khoản, đẩy <code>FORCE_DISCONNECT</code> khi khoá nick/đăng xuất, và gửi nhịp tim ping/pong mỗi <code>25–30 giây</code> (&lt; 100 giây) để vượt qua idle timeout của proxy trung gian và nginx.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis — Pub/Sub &amp; Sharded Pub/Sub</span><span class="lc-sub">Tham chiếu chính thức cho <code>PUBLISH</code>/<code>SUBSCRIBE</code>, Sharded Pub/Sub từ Redis 7+ (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code>), Hash Session Registry và TTL.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tham chiếu cho sự kiện <code>upgrade</code> của <code>node:http</code>, <code>server.close()</code> / <code>closeAllConnections()</code> và kiểm soát áp lực ngược (<code>writableLength</code>).</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library</span><span class="lc-sub">Các bài kỹ thuật thực chiến về timeout, lùi theo luỹ thừa kèm jitter, xả tải êm và ngăn bão thử lại / bão tái kết nối.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Site Reliability Engineering của Google (SRE Book)</span><span class="lc-sub">Xử lý quá tải, ngăn lỗi dây chuyền sang tầng xác thực/CSDL và quy trình triển khai cuốn chiếu an toàn.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — Message ordering, delivery receipts and sync across devices|||7.2 — Thứ tự tin nhắn, xác nhận đã nhận và đồng bộ nhiều thiết bị",
      slug: "sysd-7-2-thu-tu",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế tầng thứ tự tin nhắn, chống trùng lặp và đồng bộ nhiều thiết bị cho hệ thống chat: cấp seq nguyên tử theo cuộc trò chuyện, idempotency key theo phạm vi kèm kiểm băm nội dung, máy trạng thái biên nhận 4 bước bằng con trỏ watermark đơn điệu, phát hiện lỗ hổng, event_seq cho sửa/xoá bia mộ và Snapshot Fallback khi offline dài ngày.",
      content: `
${G07_2}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · Case study: chat and presence</span>
<h2>Message ordering, delivery receipts, and multi-device sync: per-conversation sequences, scoped idempotency, monotonic watermarks, and offline recovery</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a>, you built a stateful WebSocket gateway tier that routes frames to 2,800,000 live devices without melting Redis or causing deploy reconnect storms. A WebSocket pipe, however, is only a <strong>delivery vehicle</strong> — it does not guarantee global message order, prevent duplicate writes when mobile networks drop ACKs, keep &quot;Seen&quot; badges synchronized across a student&apos;s iPhone and MacBook, or recover gracefully when a laptop wakes up after two weeks offline. In this lesson, continuing with <strong>LabFlow Chat</strong> at <code>100,000 msg/s</code> peak, you will size row-lock ceilings and receipt write amplification, build an atomic gap-free SQLite sequencer with scoped idempotency and a transactional outbox, and run a real multi-device sync server on Redis 8.2.2 + HTTP that converges edits, tombstone deletes, dropped WebSocket frames, and long-offline snapshots.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-11-3-chat">API &amp; System Design — 11.5 Chat API interview</a> and <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">5.1 Idempotency key for POST</a>: why client timestamps fail when a phone clock lags, why retrying a POST whose response was lost duplicates messages unless you send a <code>clientMessageId</code>, and the high-level REST + socket contract. We will <strong>not</strong> repeat the in-memory interview demo or client-clock skew experiment here — instead, this lesson goes deep into <strong>production system design</strong>: why even <em>server</em> timestamps and Snowflake/UUIDv7 cannot detect gaps, row-lock contention thresholds, permanent sequence-hole traps, scoped idempotency with payload hashing, 4-stage monotonic watermark receipts, <code>event_seq</code> mutation sync for edits/deletes, and Delta Sync vs. Snapshot Fallback.</p></div>

<p>This lesson builds directly on <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Lesson 3.5 (ID generation: UUIDv7 &amp; Snowflake)</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1 (WebSocket gateways)</a>. Within Chapter 7, this lesson focuses strictly on <strong>correctness, ordering, receipts, and sync semantics</strong>: storing billions of historical messages across shards follows in <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a>, while online presence, typing indicators, and large-group fan-out belong to <a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Lesson 7.4</a>.</p>

<h3>1. Why ordering, receipts, and sync break at scale: from clinic ticket rolls to bookmark watermarks</h3>

<p>Many junior engineers assume: <em>&quot;I already fixed client clock skew by assigning <code>created_at = new Date()</code> on the backend server — or better yet, by generating a time-sorted UUIDv7 or Snowflake ID!&quot;</em> That works in a single-user toy app, and silently breaks in a multi-server production chat system for three concrete reasons:</p>

<ul>
  <li><strong>Multiple stateless API servers disagree on wall-clock time (NTP drift):</strong> Behind your load balancer (<a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Lesson 2.3</a>), Server A&apos;s clock can easily sit 5–20 ms ahead of Server B&apos;s clock, or jump backward during an NTP step. If Alice&apos;s question hits Server A and Bob&apos;s reply hits Server B 8 ms later, <code>ORDER BY created_at</code> still prints the answer above the question!</li>
  <li><strong>Millisecond ties have ambiguous tie-breakers:</strong> Two messages arriving in the same millisecond on different API nodes share the exact same timestamp. Without a canonical sequence number, Device 1 and Device 2 can render them in opposite orders.</li>
  <li><strong>Snowflake and UUIDv7 are <em>monotonic</em>, NOT <em>contiguous</em> per conversation:</strong> As covered in <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Lesson 3.5</a>, Snowflake (Twitter, 2010) and UUIDv7 (RFC 9562, 2024) are generated across the <em>entire cluster</em>. Suppose your phone holds message ID <code>721004501</code> and the next WebSocket push delivers <code>721004890</code>. Did you miss 388 messages in this group chat, or were those 388 IDs issued to other conversations? <strong>You cannot tell!</strong> To detect a dropped WebSocket frame in <code>O(1)</code> time on the client (checking <code>incoming.seq === localLastSeq + 1</code> for create-only delivery, and generalizing to a companion <code>event_seq</code> in Section 5 so edits and deletes also participate in gap detection), you need a <strong>gap-free, per-conversation sequence number (<code>seq = 1, 2, 3, ...</code>)</strong>.</li>
</ul>

<p><strong>Everyday analogies — the clinic queue ticket roll &amp; the book ribbon:</strong></p>
<ul>
  <li><strong>Per-conversation <code>seq</code> = a separate paper ticket dispenser at each clinic room:</strong> If an entire hospital shared one giant ticket roll across 200 rooms, Room 4 seeing ticket <code>#102</code> followed by <code>#147</code> would never know whether 44 patients for Room 4 vanished in the hallway or simply went to other rooms. Putting a dedicated ticket dispenser at <em>each room door</em> (<code>conversations.last_seq</code>) means Room 4 sees <code>#1, #2, #3, #4</code> — if <code>#5</code> arrives right after <code>#3</code>, you know <em>instantly</em> that <code>#4</code> is missing.</li>
  <li><strong>Monotonic Read Watermark = one ribbon bookmark per reader instead of sticky notes on every line:</strong> Imagine a 50-student LabFlow group chat sending 100 messages a day. Storing a separate &quot;Read&quot; row in the database for every <code>(message, student)</code> pair is like pasting 5,000 tiny sticky notes onto individual sentences every single day. Instead, give each student <strong>one ribbon bookmark</strong> (<code>last_read_seq</code>) that only moves forward. Every message with <code>seq &lt;= last_read_seq</code> is read; every message with <code>seq &gt; last_read_seq</code> is unread.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Ordering Strategy</th>
      <th>Contiguous (O(1) Gap Detection)?</th>
      <th>Write Contention per Conversation</th>
      <th>Multi-Shard / High-Throughput Ceiling</th>
      <th>When to Choose</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Client <code>sentAt</code></strong></td>
      <td>No</td>
      <td>None</td>
      <td>Unlimited (wrong order)</td>
      <td><strong>Never</strong> for sorting — display hint only (or tie-break pending local bubbles)</td>
    </tr>
    <tr>
      <td><strong>Server <code>created_at</code></strong></td>
      <td>No (NTP skew &amp; ms ties)</td>
      <td>None</td>
      <td>High, but order flips across servers</td>
      <td><strong>Never</strong> as sole sort key in multi-node chat</td>
    </tr>
    <tr>
      <td><strong>Cluster Snowflake / UUIDv7</strong></td>
      <td>No (global gaps across convs)</td>
      <td>None (lock-free per node)</td>
      <td>Millions of msg/s even in one viral channel</td>
      <td>Ultra-hot channels exceeding a single SQL row-lock ceiling (modeled at ~500 tx/s for a 2.0 ms lock in Demo 1) or wide-column stores (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a>) paired with cursor sync</td>
    </tr>
    <tr>
      <td><strong>Per-Conversation <code>seq</code> + UUIDv7 <code>msg_id</code></strong></td>
      <td><strong>Yes</strong> (<code>1, 2, 3, ...</code> gap-free)</td>
      <td>Serialized per conversation row (modeled ceiling ~500 tx/s at 2.0 ms DB lock in Demo 1)</td>
      <td>Scales horizontally across conversations; hot single room switches to Actor</td>
      <td><strong>Default choice</strong> for 1-1 chats and normal/medium groups (100% deterministic sync + O(1) unread math)</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Client Local Store &amp; Outbox</span><span class="lz-v">IndexedDB / SQLite on phone &amp; laptop holds rendered messages, a per-conversation <code>last_event_seq</code> watermark, a <strong>holdback buffer</strong> for out-of-order pushes, and a durable local <strong>offline outbox</strong> with pre-generated UUIDv7 <code>client_msg_id</code>s.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Stateless Chat API &amp; Hot Dedupe</span><span class="lz-v">Validates auth &amp; membership, checks a short-TTL Redis hot idempotency cache (e.g., 15 min) for fast retries, and executes the atomic write transaction against the conversation&apos;s owning shard.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Durable Sequencer, Watermarks &amp; Outbox</span><span class="lz-v">Inside one ACID transaction: verifies DB <code>UNIQUE (conversation_id, sender_id, client_msg_id)</code>, bumps <code>last_seq</code> and <code>last_event_seq</code>, inserts the message + <code>sync_events</code> + <code>outbox_events</code>, and advances the sender&apos;s own <code>last_read_seq</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Realtime Fan-out &amp; Sync Endpoints</span><span class="lz-v">Outbox publisher pushes live frames through Lesson 7.1&apos;s WebSocket gateways (including self-echo and <code>READ_SYNC</code> to the user&apos;s other devices); HTTP <code>/sync?after_event_seq=</code> fills gaps or returns <code>SNAPSHOT_REQUIRED</code> after long offline periods.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world connection (<code>cuongthai.com</code> &amp; LabFlow):</strong> On <code>cuongthai.com</code>&apos;s single <strong>6 GB RAM VPS</strong> (PostgreSQL + Prisma + Redis behind nginx/Cloudflare), you do <strong>not</strong> need a separate sequencer service or distributed actor cluster. A single PostgreSQL table row <code>UPDATE conversations SET last_seq = last_seq + 1 ... RETURNING last_seq</code> inside a Prisma interactive transaction handles hundreds of messages per second per room with zero extra infrastructure. And remember the real <strong>19–20/08/2026</strong> desktop release incident on <code>cuongthai.com</code>: GitHub Actions <code>concurrency:</code> only <em>queued</em> duplicate runs instead of blocking them, causing version bumps to collide until a hard uniqueness check was added at the source of truth. In chat, client-side button disabling or queueing is never enough — the database <code>UNIQUE</code> constraint is your real safety net.</p></div>

<h3>2. Numbers first: row-lock contention, receipt write amplification, idempotency RAM, and offline catch-up</h3>

<p>Before writing a single line of schema SQL, let&apos;s compute the exact bottlenecks for <strong>LabFlow Chat</strong> (<code>100,000 msg/s</code> peak, <code>30,000 msg/s</code> daily average, <code>200,000</code> active conversations, <code>4</code> average recipients per message). Demo 1 (<code>chay/sysd-7-2-thu-tu/01-uoc-luong-thu-tu-va-dong-bo.mjs</code>) puts every assumption into environment variables so you can stress-test your own numbers:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-2-thu-tu/01-uoc-luong-thu-tu-va-dong-bo.mjs (excerpt: contention, receipts, idempotency, sync)</span>
const PEAK_MSG_PER_SEC = Number(process.env.PEAK_MSG_PER_SEC ?? 100_000);
const AVG_MSG_PER_SEC = Number(process.env.AVG_MSG_PER_SEC ?? 30_000);
const ACTIVE_CONVS = Number(process.env.ACTIVE_CONVS ?? 200_000);
const HOT_CONV_MSG_PER_SEC = Number(process.env.HOT_CONV_MSG_PER_SEC ?? 600);
const DB_TX_LOCK_MS = Number(process.env.DB_TX_LOCK_MS ?? 2.0);           <span class="tok-comment">// Row-lock hold time on conversations.last_seq</span>
const ACTIVE_READERS_PER_SEC = Number(process.env.ACTIVE_READERS_PER_SEC ?? 30_000);
const RECEIPT_DEBOUNCE_SEC = Number(process.env.RECEIPT_DEBOUNCE_SEC ?? 2);

const maxSingleConvTps = 1000 / DB_TX_LOCK_MS;                            <span class="tok-comment">// 500 tx/s modeled ceiling for 1 row</span>
const naiveReceiptWritesPerSec = PEAK_MSG_PER_SEC * AVG_RECIPIENTS_PER_MSG;
const watermarkWritesPerSec = Math.round(ACTIVE_READERS_PER_SEC / RECEIPT_DEBOUNCE_SEC);
const ram24hGiB = (AVG_MSG_PER_SEC * 24 * 3600 * IDEMP_ENTRY_BYTES) / (1024 ** 3);
const ramHotGiB = (AVG_MSG_PER_SEC * HOT_IDEMP_MIN * 60 * IDEMP_ENTRY_BYTES) / (1024 ** 3);</code></pre>

<p>Output measured on the authoring machine (macOS arm64, Node v26.8.1 — all inputs are explicit modeling assumptions you can override):</p>

<div class="out">=== PHAN A: CAP SO THU TU (SEQ) &amp; TRANH CHAP KHOA DONG ===
Gia dinh: 100,000 msg/s dinh diem | 200,000 cuoc tro chuyen dang hoat dong | khoa giao dich DB = 2.0 ms
  - Tai trung binh moi cuoc tro chuyen:               0.50 msg/s/cuoc tro chuyen
  - Tran thong luong 1 dong conversations.last_seq:   500 tx/s (1000 ms / 2.0 ms)
  - Kich ban phong toan truong (600 msg/s trong 1 phong): chiem 120.0% tran -&gt; QUA TAI KHOA DONG (can chuyen sang Actor/Snowflake)

=== PHAN B: BIEN NHAN DA NHAN / DA DOC (PER-MESSAGE vs WATERMARK) ===
Gia dinh: TB 4 nguoi nhan/tin | 80 B/dong | 30,000 nguoi dang doc/s | debounce 2s
Mo hinh luu bien nhan        | Lenh ghi DB/s (dinh) | Phat sinh dong/ngay            | Ghi chu dung luong / MVCC
-----------------------------+----------------------+--------------------------------+--------------------------------------
Bang rieng tung tin (naive)  |              400,000 |                 10,368,000,000 | 0.75 TiB/ngay tang lien tuc         
Con tro Watermark + debounce |               15,000 |     0 dong moi (van co UPDATE) | Con MVCC churn -&gt; can HOT + VACUUM  
=&gt; Watermark giam 26.7x ghi DB (30,000/2s = 15,000 UPDATE/s), 0 dong moi/ngay nhung can HOT update &amp; autovacuum!

=== PHAN C: NGAN SACH BO NHO IDEMPOTENCY KEY ===
Gia dinh: 30,000 msg/s trung binh | 128 B/khoa Redis | cua so nong 15 phut vs 24 gio
  - Giu tron 24h trong Redis:   2,592,000,000 khoa -&gt; 309.0 GiB RAM tho (qua dat!)
  - Tang nong 15 phut Redis:    27,000,000 khoa -&gt; 3.22 GiB tho (8.0 GiB voi 2.5x headroom)
  - Tuyen cuoi lau dai:         Chi muc UNIQUE (conversation_id, sender_id, client_msg_id) trong DB
=&gt; Tang nong 15 phut + DB UNIQUE giam 96.0x RAM Redis ma van chan 100% trung lap!

=== PHAN D: DONG BO KHI OFFLINE -&gt; ONLINE LAI ===
Gia dinh: 300 B/tin | trang 50 tin | metadata 220 B/nhom | Offline ngan = 20 tin | Offline 14 ngay = 35,000 tin / 40 nhom
  1. Offline ngan (20 tin -&gt; Delta Sync ?after_event_seq=):  5.9 KiB (1 HTTP request)
  2. Offline 14 ngay - Replay toan bo (35,000x300B, 35,000/50): 10.01 MiB (700 request phan trang -&gt; bao DB!)
  3. Offline 14 ngay - Snapshot (40x220B + 50x300B):          23.2 KiB (1 HTTP request, giam 441x tai!)

=== PHAN E: CHI PHI UOC LUONG RIENG TANG METADATA SEQ / RECEIPT / SYNC (30 NGAY) ===
Hang muc tang metadata &amp; sync          | Uoc luong/thang | Ghi chu
---------------------------------------+-----------------+--------------------------------------------------
PostgreSQL Metadata (4 node x $320)    |          $1,280 | last_seq, conversation_members watermarks, outbox
Redis Hot Idempotency (4 node x $120)  |            $480 | Cua so nong 15 phut (8.0 GiB co headroom)
Bang thong dong bo ($0.08/GB)          |          $1,648 | 20,599 GB/thang (40M luot sync/ngay x 18 KiB)
TONG TANG METADATA &amp; SYNC              |          $3,408 | Chua gom gateway (7.1) &amp; kho lich su tin nhan (7.3)</div>

<div class="callout warn"><p><strong>Assumed Inputs vs. Derived Outputs:</strong> Every number above follows directly from explicit modeling assumptions (<code>100k</code> peak / <code>30k</code> average msg/s, <code>2.0 ms</code> row lock, <code>4</code> recipients/msg, <code>ACTIVE_READERS_PER_SEC = 30,000</code> active readers/s with <code>2 s</code> debounce, <code>128 B</code> Redis key, <code>300 B</code>/msg, <code>50</code> msgs/page, <code>220 B</code> metadata/group, <code>$320</code> PG node, <code>$120</code> Redis node, <code>$0.08/GB</code> egress). The <strong>engineering insights</strong> are what matter: (1) a SQL row lock on <code>conversations.last_seq</code> cruises at <code>0.50 msg/s</code> per normal conversation but hits a modeled ceiling at <code>500 tx/s</code> in a single hot room; (2) per-message receipt tables explode to <strong>10.37 billion new rows/day (<code>0.75 TiB/day</code>)</strong> whereas debounced watermarks (<code>30,000 / 2 s = 15,000 UPDATE/s</code>) cut peak DB writes by <code>26.7×</code> with <strong>0 new rows/day</strong> — note that PostgreSQL MVCC still creates dead tuples on every <code>UPDATE</code>, so <code>conversation_members</code> still requires <strong>HOT updates</strong> (unindexed cursor columns + <code>fillfactor</code> 70–80) and aggressive autovacuum; (3) keeping 24 hours of idempotency keys in Redis wastes <strong><code>309 GiB</code> RAM</strong> vs. <strong><code>3.22 GiB</code></strong> for a 15-minute hot tier backed by a DB <code>UNIQUE</code> constraint (<code>96×</code> cheaper); and (4) Part D&apos;s arithmetic shows why Snapshot Fallback cuts long-offline sync by <strong><code>441×</code></strong>: full replay = <code>35,000 msgs × 300 B = 10.01 MiB</code> and <code>35,000 / 50 msgs per page = 700</code> requests, whereas Snapshot = <code>40 groups × 220 B metadata + 50 latest messages (active room) × 300 B = 23,800 B ≈ 23.2 KiB</code> in 1 request.</p></div>

<h3>3. Atomic per-conversation sequencing and scoped idempotency in a real database</h3>

<p>Now let&apos;s move past the in-memory JavaScript <code>Map</code> from <a href="/courses/api-design/learn?lessonSlug=api-11-3-chat">API Design — 11.5</a> and design the real database schema and transaction flow. Three production traps destroy naive implementations here:</p>

<ol>
  <li><strong>Trap 1 — Allocating <code>seq</code> outside the DB transaction (Redis <code>INCR</code> or PostgreSQL <code>nextval()</code>):</strong> If your app server runs <code>Redis INCR conv:42:seq → 105</code> and then the PostgreSQL <code>INSERT</code> fails or rolls back, <code>seq = 105</code> is gone forever. The next message gets <code>106</code>. Every connected device sees <code>104 → 106</code>, assumes <code>105</code> was dropped by WebSocket, and hammers <code>GET /sync?after_seq=104</code> in an endless gap-fetch loop! (Even inside PostgreSQL, a <code>SEQUENCE</code> object&apos;s <code>nextval()</code> is non-transactional and never rolls back.)</li>
  <li><strong>Trap 2 — Bumping <code>seq</code> <em>before</em> checking idempotency, or ignoring concurrent <code>SQLSTATE 23505</code> races:</strong> Checking <code>client_msg_id</code> <em>first</em> inside the transaction avoids burning a lock cycle on sequential retries — but under PostgreSQL&apos;s default <code>READ COMMITTED</code> isolation, two <em>concurrent</em> retries of the same <code>client_msg_id</code> can both see &quot;not found&quot; on their initial <code>SELECT</code>! The second transaction then waits on the row lock of <code>UPDATE conversations SET last_seq = last_seq + 1</code>, runs <code>INSERT</code>, and hits PostgreSQL <strong><code>SQLSTATE 23505</code> (<code>unique_violation</code>)</strong>. If your handler does not catch <code>23505</code>, the client gets a broken <code>500</code> instead of <code>200 Replayed</code>. In production PostgreSQL, either: (a) <strong>catch <code>SQLSTATE 23505</code></strong>, roll back (which rolls back the bumped <code>last_seq</code>), and re-read the committed row to return <code>200 Replayed</code> or <code>422</code>; or (b) claim the key first with <code>INSERT ... ON CONFLICT DO NOTHING RETURNING</code> in an idempotency table <em>before</em> touching <code>conversations.last_seq</code>.</li>
  <li><strong>Trap 3 — Unscoped <code>client_msg_id</code> without payload verification:</strong> Never put a global <code>UNIQUE (client_msg_id)</code> or <code>UNIQUE (conversation_id, client_msg_id)</code> without <code>sender_id</code>! If two buggy clients in the same room both start at <code>&quot;msg-1&quot;</code>, or a malicious user guesses another member&apos;s <code>client_msg_id</code>, they collide across users. Always scope by <strong><code>(conversation_id, sender_id, client_msg_id)</code></strong> and store <code>payload_hash = sha256(body)</code>: if the same key arrives with <em>different</em> text, reject with <code>422 IDEMPOTENCY_PAYLOAD_MISMATCH</code> instead of silently replaying!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Fast-Path Hot Cache (+ AuthZ)</span><span class="lz-d">Verify active conversation membership (or invalidate a removed member&apos;s idempotency keys on kick), then check Redis <code>idemp:{cid}:{uid}:{cmid}</code> (TTL 15 min). If hit &amp; payload hash matches → return <code>200 Replayed</code> without touching PostgreSQL.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Begin ACID Transaction</span><span class="lz-d">Verify membership and check <code>(conversation_id, sender_id, client_msg_id)</code> — or claim it upfront via <code>INSERT ... ON CONFLICT DO NOTHING RETURNING</code> before bumping <code>last_seq</code>. Hit with same hash → <code>200</code>; different hash → <code>422</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Atomic Seq Allocation</span><span class="lz-d">Run <code>UPDATE conversations SET last_seq = last_seq + 1, last_event_seq = last_event_seq + 1 WHERE id = $1 RETURNING last_seq, last_event_seq</code> (takes a row lock in PostgreSQL — see <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — 11.4 Row locks</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Insert Msg + Sync Event + Outbox</span><span class="lz-d">Insert into <code>messages</code>, <code>sync_events</code>, and <code>outbox_events</code> (<a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design — 12.5 Outbox</a>) in one transaction. If a concurrent retry triggers PostgreSQL <code>SQLSTATE 23505</code>, roll back and re-read the committed row to return <code>200</code>/<code>422</code> (never <code>500</code>!).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Advance Sender Read Cursor</span><span class="lz-d">Update sender&apos;s own <code>conversation_members.last_read_seq = GREATEST(last_read_seq, seq)</code> so the sender never gets an unread badge for their own sent message!</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Commit &amp; Publish</span><span class="lz-d"><code>COMMIT</code> releases the row lock. Populate the 15-min Redis hot cache, return <code>201 Created</code>, and let the outbox publisher push to Lesson 7.1&apos;s gateways (even if publish crashes, the outbox retries).</span></div>
</div>

<h4>Production PostgreSQL schema (illustrative DDL — executed on SQLite equivalent in Demo 2)</h4>
<p>In production on PostgreSQL, this schema enforces every invariant at the database layer (note: this PostgreSQL block is illustrative SQL because the authoring sandbox runs <code>node:sqlite</code>; the identical transaction semantics run live in Demo 2 right below):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Production PostgreSQL schema (illustrative — not executed directly in sandbox; equivalent runs in Demo 2)</span>
<span class="tok-keyword">CREATE TABLE</span> conversations (
  conversation_id <span class="tok-keyword">UUID PRIMARY KEY</span>,
  last_seq        <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0,
  last_event_seq  <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0,
  updated_at      <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);

<span class="tok-keyword">CREATE TABLE</span> conversation_members (
  conversation_id    <span class="tok-keyword">UUID NOT NULL REFERENCES</span> conversations(conversation_id),
  user_id            <span class="tok-keyword">UUID NOT NULL</span>,
  last_delivered_seq <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0, <span class="tok-comment">-- Keep unindexed to allow PostgreSQL HOT updates</span>
  last_read_seq      <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0,
  updated_at         <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  <span class="tok-keyword">PRIMARY KEY</span> (conversation_id, user_id)
) <span class="tok-keyword">WITH</span> (fillfactor = 75);

<span class="tok-keyword">CREATE TABLE</span> messages (
  msg_id          <span class="tok-keyword">UUID PRIMARY KEY</span>, <span class="tok-comment">-- UUIDv7 for global uniqueness &amp; time-locality</span>
  conversation_id <span class="tok-keyword">UUID NOT NULL</span>,
  seq             <span class="tok-keyword">BIGINT NOT NULL</span>,
  sender_id       <span class="tok-keyword">UUID NOT NULL</span>,
  client_msg_id   <span class="tok-keyword">TEXT NOT NULL</span>,
  payload_hash    <span class="tok-keyword">TEXT NOT NULL</span>,
  body            <span class="tok-keyword">TEXT</span>,             <span class="tok-comment">-- NULL when tombstone-deleted</span>
  version         <span class="tok-keyword">INT NOT NULL DEFAULT</span> 1,
  deleted_at      <span class="tok-keyword">TIMESTAMPTZ</span>,
  created_at      <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  <span class="tok-keyword">UNIQUE</span> (conversation_id, seq),
  <span class="tok-keyword">UNIQUE</span> (conversation_id, sender_id, client_msg_id)
);</code></pre>

<h4>Live proof on <code>node:sqlite</code>: permanent holes vs. atomic transaction</h4>
<p>Demo 2 (<code>chay/sysd-7-2-thu-tu/02-thu-tu-va-idempotency-sqlite.mjs</code>) contrasts pre-allocating <code>seq</code> outside a transaction (Part A) against an atomic SQLite <code>BEGIN IMMEDIATE</code> sequencer with scoped idempotency, payload hashing, rollback safety, and outbox parity (Part B). Note two engine differences between SQLite and PostgreSQL: (1) SQLite serializes writes at the database level via <code>BEGIN IMMEDIATE</code>, whereas PostgreSQL takes a fine-grained <strong>row-level exclusive lock</strong> only on <code>WHERE conversation_id = $1</code> so different conversations write in parallel; and (2) because <code>BEGIN IMMEDIATE</code> locks out other writers before the initial <code>SELECT</code>, Demo 2 cannot reproduce the PostgreSQL <code>READ COMMITTED</code> race where two concurrent retries of the same <code>client_msg_id</code> both pass the <code>SELECT</code> check and the second hits <code>SQLSTATE 23505</code> on <code>INSERT</code> — in production PostgreSQL, always catch <code>23505</code> and re-read the existing row to return <code>200</code>/<code>422</code>, or pre-claim via <code>INSERT ... ON CONFLICT DO NOTHING RETURNING</code> before bumping <code>last_seq</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-2-thu-tu/02-thu-tu-va-idempotency-sqlite.mjs (excerpt: atomic tx with scoped idempotency)</span>
function sendMessageAtomic({ conversationId, senderId, clientMsgId, body, simulateFailure = false }) {
  const hash = sha256(body);
  db.exec('BEGIN IMMEDIATE');
  try {
    <span class="tok-comment">// 1. Check scoped idempotency BEFORE bumping last_seq (never burn seq on retry!)</span>
    const existing = stmtFindIdemp.get(conversationId, senderId, clientMsgId);
    if (existing) {
      db.exec('COMMIT');
      if (existing.payload_hash !== hash) {
        return { status: 422, code: 'IDEMPOTENCY_PAYLOAD_MISMATCH', seq: existing.seq };
      }
      return { status: 200, replayed: true, msgId: existing.msg_id, seq: existing.seq };
    }
    <span class="tok-comment">// 2. Atomically allocate seq + event_seq inside the SAME transaction</span>
    const bumped = stmtBumpSeq.get(conversationId);
    stmtInsertMsg.run(msgId, conversationId, bumped.last_seq, senderId, clientMsgId, hash, body, Date.now());
    stmtInsertOutbox.run(conversationId, bumped.last_event_seq, JSON.stringify({ msgId, seq: bumped.last_seq, senderId, body }));
    stmtBumpSenderRead.run(bumped.last_seq, bumped.last_seq, conversationId, senderId);
    if (simulateFailure) throw new Error('SIMULATED_DISK_OR_CONSTRAINT_FAILURE');
    db.exec('COMMIT');
    return { status: 201, replayed: false, msgId, seq: bumped.last_seq };
  } catch (err) {
    db.exec('ROLLBACK'); <span class="tok-comment">// last_seq rolls back too -&gt; 0 permanent holes!</span>
    return { status: 500, code: err.message };
  }
}</code></pre>

<p>Real run on the authoring machine (macOS arm64, Node v26.8.1, built-in <code>node:sqlite</code>):</p>

<div class="out">=== PHAN A: BAY CAP SEQ TRUOC KHI COMMIT DB (TAO LO HONG SEQ VINH VIEN) ===
  [LOI TX] Tin #3 da lay seq=3 nhung DB ROLLBACK -&gt; mat vinh vien seq=3!
  [LOI TX] Tin #7 da lay seq=7 nhung DB ROLLBACK -&gt; mat vinh vien seq=7!
  Danh sach seq luu duoc: [1, 2, 4, 5, 6, 8, 9, 10]
  So lo hong (gaps):      2 (thieu seq: 3, 7) -&gt; client phat hien lo hong &amp; goi sync vo tan!

=== PHAN B: SEQUENCER NGUYEN TU + SCOPED IDEMPOTENCY + OUTBOX (node:sqlite) ===
Gui 40 tin goc (+ 1 lan rollback gia lap, + 20 lan retry mang chap chon):
  - Tin moi tao (201 Created):          40 (+ 1 tin khac sender_id = 41 tin tong)
  - So lan phat lai (200 Replayed):     20 (0 ban trung, 0 so seq bi dot!)
  - So dong Transactional Outbox:       41 (khop 1-1 voi 41 tin nhan)
  - Day seq trong DB:                   1..41 | Lo hong (gaps): 0
  - Kiem thu doi noi dung cung khoa:    HTTP 422 IDEMPOTENCY_PAYLOAD_MISMATCH (chan gia mao thanh cong)
  - Kiem thu khac sender_id cung khoa:  HTTP 201 seq=41 (khong va cham cheo nguoi dung)
  - Thanh vien u_an     | last_read_seq=41 | unread=0
  - Thanh vien u_cuong  | last_read_seq=39 | unread=2</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Using PostgreSQL <code>SERIAL</code> / <code>nextval()</code> or Redis <code>INCR</code> to assign per-conversation <code>seq</code>.</strong> Both <code>nextval()</code> and Redis <code>INCR</code> live <em>outside</em> your SQL transaction rollback boundary. As Part A proves, every rolled-back message punches a permanent hole (<code>3, 7</code>) into the sequence. Once a client expects contiguous <code>seq</code> numbers for gap detection, a permanent hole turns into an infinite client retry storm against your sync API! Either allocate <code>seq</code> via a transactional <code>UPDATE conversations SET last_seq = last_seq + 1</code> (rolling back cleanly on failure, as in Part B), or explicitly abandon contiguous gap detection and use cursor pagination on non-contiguous Snowflake/UUIDv7 IDs.</p></div>

<h3>4. Delivery and read receipts: 4-stage state machine and monotonic watermarks</h3>

<p>Users expect instant, honest checkmarks under every bubble. Each icon represents a strictly stronger guarantee in the system — confusing them creates broken UX (such as showing &quot;Sent&quot; when the message is still stuck in the phone&apos;s offline queue):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">State 1 · SENDING</span><span class="lz-t">Local Outbox Only (Clock icon)</span><span class="lz-d">Saved to phone&apos;s IndexedDB/SQLite with UUIDv7 <code>client_msg_id</code>; no server <code>seq</code> yet. If the app crashes before upload, the outbox retries on restart.</span></div>
  <div class="lz-step"><span class="lz-k">State 2 · SENT</span><span class="lz-t">Committed on Server (1 gray check)</span><span class="lz-d">Server committed the message to DB and returned <code>201 { msgId, seq }</code>. Message is durable even if sender smashes their phone.</span></div>
  <div class="lz-step"><span class="lz-k">State 3 · DELIVERED</span><span class="lz-t">Reached Recipient Device (2 gray checks)</span><span class="lz-d">At least one recipient device received the frame via WebSocket or Push and sent back <code>delivered_ack(seq)</code> → bumps recipient&apos;s <code>last_delivered_seq</code>.</span></div>
  <div class="lz-step"><span class="lz-k">State 4 · READ</span><span class="lz-t">Rendered in Foreground (2 blue checks)</span><span class="lz-d">Recipient scrolled message <code>seq</code> into the visible viewport; after a 1–2 s debounce, client calls <code>PUT /read-cursor { seq }</code> → bumps <code>last_read_seq</code> and pushes <code>READ_SYNC</code> to clear badges on all of recipient&apos;s other devices.</span></div>
</div>

<h4>Monotonicity, clamping, debouncing, MVCC tuning, and the large-group cutoff</h4>
<p>Demo 1 Part B showed why a per-message receipt table (<code>message_receipts</code>) collapses at scale: <code>100,000 msg/s × 4 recipients = 400,000 inserts/s</code> and <code>0.75 TiB/day</code> of endless row growth. Replacing it with two integer columns per member (<code>last_delivered_seq</code>, <code>last_read_seq</code>) cuts writes to <code>15,000 UPDATE/s</code> (assuming <code>ACTIVE_READERS_PER_SEC = 30,000</code> debounced every <code>2 s</code>) with <code>0</code> new rows/day — provided you <strong>keep the Delivered and Read updates separate</strong> and enforce five strict rules in PostgreSQL:</p>

<pre><code class="language-sql"><span class="tok-comment">-- 1) Delivered receipt (delivered_ack): ONLY advances last_delivered_seq, NEVER marks read!</span>
<span class="tok-keyword">UPDATE</span> conversation_members cm
<span class="tok-keyword">SET</span>
  last_delivered_seq = <span class="tok-keyword">GREATEST</span>(cm.last_delivered_seq, <span class="tok-keyword">LEAST</span>($3, c.last_seq)),
  updated_at         = now()
<span class="tok-keyword">FROM</span> conversations c
<span class="tok-keyword">WHERE</span> cm.conversation_id = c.conversation_id
  <span class="tok-keyword">AND</span> cm.conversation_id = $1
  <span class="tok-keyword">AND</span> cm.user_id         = $2
  <span class="tok-keyword">AND</span> <span class="tok-keyword">LEAST</span>($3, c.last_seq) &gt; cm.last_delivered_seq
<span class="tok-keyword">RETURNING</span> cm.last_delivered_seq;

<span class="tok-comment">-- 2) Read receipt (PUT /read-cursor): advances last_read_seq AND raises last_delivered_seq (read implies delivered)</span>
<span class="tok-keyword">UPDATE</span> conversation_members cm
<span class="tok-keyword">SET</span>
  last_read_seq      = <span class="tok-keyword">GREATEST</span>(cm.last_read_seq,      <span class="tok-keyword">LEAST</span>($3, c.last_seq)),
  last_delivered_seq = <span class="tok-keyword">GREATEST</span>(cm.last_delivered_seq, <span class="tok-keyword">LEAST</span>($3, c.last_seq)),
  updated_at         = now()
<span class="tok-keyword">FROM</span> conversations c
<span class="tok-keyword">WHERE</span> cm.conversation_id = c.conversation_id
  <span class="tok-keyword">AND</span> cm.conversation_id = $1
  <span class="tok-keyword">AND</span> cm.user_id         = $2
  <span class="tok-keyword">AND</span> <span class="tok-keyword">LEAST</span>($3, c.last_seq) &gt; cm.last_read_seq
<span class="tok-keyword">RETURNING</span> cm.last_delivered_seq, cm.last_read_seq;</code></pre>

<ul>
  <li><strong>Separate Delivered vs. Read statements:</strong> Never reuse one combined SQL statement for both events! Using the Read query for <code>delivered_ack</code> would mark a background push notification as &quot;Read&quot; before the user opens the app, and guarding a delivery ack with <code>&gt; cm.last_read_seq</code> would silently drop legitimate delivery updates. Conversely, when a user <em>reads</em> up to <code>$3</code>, they necessarily received it, so the Read query safely raises <code>last_delivered_seq = GREATEST(last_delivered_seq, ...)</code> too.</li>
  <li><strong>Monotonic forward-only (<code>GREATEST</code>):</strong> Network packets arrive out of order all the time. If Cuong&apos;s MacBook sends <code>read(120)</code> and a delayed 3G packet from his iPhone arrives 400 ms later with <code>read(105)</code>, <code>GREATEST(120, 105)</code> keeps <code>120</code> — the cursor never moves backward.</li>
  <li><strong>Server-side clamping (<code>LEAST($3, c.last_seq)</code>):</strong> Never trust a client-supplied <code>seq</code> blindly! Without clamping, a buggy or malicious client sending <code>seq = 999999999</code> permanently silences future unread badges (<code>last_seq - last_read_seq</code> stays negative for years).</li>
  <li><strong>No-op guard + PostgreSQL MVCC tuning (HOT updates &amp; autovacuum):</strong> Guarding each query with <code>&gt; cm.last_delivered_seq</code> or <code>&gt; cm.last_read_seq</code> skips redundant writes. Even so, <code>0</code> new rows/day does <strong>not</strong> mean zero table bloat in PostgreSQL: under MVCC, every <code>UPDATE</code> writes a new row version and leaves a dead tuple behind, so <code>15,000 UPDATE/s</code> still generates heavy tuple churn. To keep <code>conversation_members</code> healthy, keep <code>last_delivered_seq</code>, <code>last_read_seq</code>, and <code>updated_at</code> <strong>unindexed</strong>, set table <code>fillfactor = 70–80</code> so PostgreSQL performs fast in-page <strong>HOT (Heap-Only Tuple) updates</strong> without index churn, and configure <strong>aggressive per-table autovacuum</strong> (e.g., lower <code>autovacuum_vacuum_scale_factor</code> to <code>0.01–0.05</code> and reduce <code>autovacuum_vacuum_cost_delay</code>) to reclaim dead tuples continuously.</li>
  <li><strong>Client debouncing + large-group cutoff:</strong> When a user rapidly scrolls past 80 unread messages, the client coalesces locally and emits <strong>one</strong> <code>PUT /read-cursor</code> every 1–2 seconds (or when scrolling stops). For 1-1 and small groups (e.g., <code>&lt;= 50</code> members), broadcasting <code>READ_SYNC</code> to the sender powers the &quot;Seen&quot; avatar indicator. For large groups (e.g., 500-student LabFlow cohorts — covered in <a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Lesson 7.4</a>), turn off per-member &quot;Seen by&quot; fan-out completely and use <code>last_read_seq</code> <strong>only</strong> to compute each user&apos;s private unread badge!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting to advance the sender&apos;s own <code>last_read_seq</code> on send.</strong> Because <code>unread_count = GREATEST(0, conversations.last_seq - member.last_read_seq)</code>, if Cuong sends 5 messages while his MacBook is asleep and the backend does <em>not</em> bump Cuong&apos;s own <code>last_read_seq</code> inside the send transaction, Cuong&apos;s MacBook wakes up displaying a red badge: <strong>&quot;5 unread messages&quot;</strong> — all written by himself! Demo 2 Part B verifies this invariant: after An sends the final message <code>seq=41</code>, An&apos;s <code>last_read_seq</code> automatically equals <code>41</code> (<code>unread=0</code>) while Cuong&apos;s sits at <code>39</code> (<code>unread=2</code>).</p></div>

<h3>5. Multi-device sync and offline-to-online recovery: gap detection, <code>event_seq</code> tombstones, and Snapshot Fallback</h3>

<p>Before diving into the sync protocol, keep one distinction crystal clear: a production chat system maintains <strong>two</strong> per-conversation counters — <code>seq</code> and <code>event_seq</code> — and confusing them causes subtle sync bugs:</p>

<table>
  <thead>
    <tr>
      <th>Counter</th>
      <th>Primary Job</th>
      <th>When It Increments</th>
      <th>Where Client Compares It</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>seq</code></strong> (message sequence)</td>
      <td>Canonical bubble display order &amp; <code>O(1)</code> unread math (<code>last_seq - last_read_seq</code>)</td>
      <td>New message (<code>MESSAGE_CREATED</code>) bumps <strong>both</strong> <code>seq</code> and <code>event_seq</code></td>
      <td>Sorting messages in UI, <code>PUT /read-cursor</code>, lazy scroll-up pagination (<code>?before_seq=</code>)</td>
    </tr>
    <tr>
      <td><strong><code>event_seq</code></strong> (mutation sequence)</td>
      <td>Sync stream ordering &amp; live <strong>gap detection</strong> across creates, edits, and deletes</td>
      <td><code>MESSAGE_CREATED</code> bumps both; <code>MESSAGE_EDITED</code> &amp; <code>MESSAGE_DELETED</code> bump <strong>only <code>event_seq</code></strong></td>
      <td>Live WebSocket check (<code>ev.eventSeq === localLastEventSeq + 1</code>), holdback buffer, <code>GET /sync?after_event_seq=</code></td>
    </tr>
    <tr>
      <td><strong>Why keep both?</strong></td>
      <td>Separating them keeps <code>seq</code> contiguous and immutable for UI/unread math while letting older messages mutate in causal order</td>
      <td>Edit/delete at <code>seq = 2</code> leaves <code>seq = 2</code> in place, increments <code>version</code>, and gets a brand-new <code>event_seq</code></td>
      <td>Demo 3 compares <code>ev.eventSeq</code> for gap detection and sorts rendered messages by <code>seq</code></td>
    </tr>
  </tbody>
</table>

<p>Now put everything together across <strong>three real devices owned by the same user</strong> (Cuong&apos;s iPhone, MacBook, and an old iPad turned off for two weeks). Five production problems emerge that basic WebSocket tutorials ignore (for Socket.IO client reconnect hooks, see <a href="/courses/socket-io/learn?lessonSlug=io-1-5-state">Socket.IO — 1.5 State surviving reconnect</a> and <a href="/courses/socket-io/learn?lessonSlug=io-6-4-ordering">6.4 Ordering guarantees</a>):</p>

<ol>
  <li><strong>Dropped live WebSocket frames → Holdback Buffer &amp; Gap Detection:</strong> Suppose MacBook holds <code>lastEventSeq = 4</code>. Because of a transient Wi-Fi drop or gateway failover, frames <code>5</code> and <code>6</code> vanish, and frame <code>7</code> arrives. A naive client appends <code>7</code> and sets <code>lastEventSeq = 7</code> — silently losing messages <code>5</code> and <code>6</code> forever! A correct client checks <code>ev.eventSeq === localLastEventSeq + 1</code>. When <code>7 &gt; 4 + 1</code>, it parks <code>7</code> in a <strong>holdback buffer</strong> and triggers <code>GET /v1/conversations/:cid/sync?after_event_seq=4</code> to fetch the missing <code>5, 6, 7</code> before advancing its cursor.</li>
  <li><strong>Why message <code>seq</code> alone CANNOT sync edits and deletes while offline:</strong> Suppose MacBook goes offline at <code>seq = 7</code>. While offline, An <strong>edits message <code>seq = 2</code></strong> and <strong>deletes message <code>seq = 4</code></strong>. When MacBook reconnects and queries <code>?after_seq=7</code>, neither <code>2</code> nor <code>4</code> is greater than <code>7</code> — MacBook keeps showing the stale, deleted text forever! The production fix is to decouple <strong>display order (<code>seq</code>)</strong> from <strong>sync mutation order (<code>event_seq</code>)</strong>:
    <ul>
      <li>Every message creation bumps <em>both</em> <code>last_seq</code> and <code>last_event_seq</code>.</li>
      <li>Every edit or <strong>tombstone delete</strong> (setting <code>deleted = 1, body = NULL, version = version + 1</code> while keeping <code>seq</code> intact!) bumps <em>only</em> <code>last_event_seq</code> and appends a row to <code>sync_events</code>.</li>
      <li>Devices sync by <code>?after_event_seq=</code>, receiving new messages, edits, and tombstones in exact causal order — and applying edits/deletes only when <code>incoming.version &gt; local.version</code>!</li>
    </ul>
  </li>
  <li><strong>Reconnect sequence order (Sync FIRST, flush Local Outbox SECOND):</strong> When a device regains connectivity after being offline in a basement lab, it should first run Delta Sync (fetching missed events while pausing/buffering live pushes), then resume live WebSocket delivery and flush its local offline outbox <strong>FIFO per conversation</strong> with idempotent retries + exponential backoff with jitter.</li>
  <li><strong>Long Offline → Snapshot Fallback (protecting your database from catch-up storms):</strong> If an old iPad wakes up after 14 days with 35,000 missed events across 40 groups, letting it loop through 700 paginated delta requests destroys your DB IOPS (Demo 1 Part D measured <code>10.01 MiB</code> and <code>700</code> requests!). Instead, the sync endpoint enforces a hard <strong><code>DELTA_CAP</code></strong> (e.g., 500 events in production; <code>50</code> in Demo 3). Whenever <code>server_last_event_seq - client_after_event_seq &gt; DELTA_CAP</code>, the server immediately returns <code>mode: &quot;SNAPSHOT_REQUIRED&quot;</code> containing only the conversation summary + unread counts + the latest <code>20–50</code> messages of the active chat (<code>23.2 KiB</code> — a <strong><code>441×</code> reduction</strong>!). Older messages are fetched lazily via keyset pagination (<code>?before_seq=...</code>, see <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design — 3.2 Cursor pagination</a>) only if the user actually scrolls up.</li>
  <li><strong>Scaling sync across 40+ conversations without N parallel HTTP calls:</strong> With only a per-conversation <code>event_seq</code>, a phone belonging to 40 groups would have to fire 40 separate <code>GET /conversations/:cid/sync</code> calls on every reconnect — creating a mini request storm every time users leave an elevator. Production chat apps solve this in one of two ways: (1) a <strong>two-phase inbox sync</strong>, where the client makes <strong>one</strong> <code>GET /v1/sync/inbox?since=...</code> call that returns only the conversations whose <code>last_event_seq</code> advanced (plus unread counts and last-message preview), and then fetches per-room deltas/snapshots only for changed rooms or lazily when the user taps a room; or (2) a <strong>user-level event log / inbox cursor</strong> (<code>GET /v1/users/me/sync?after_user_event_seq=...</code>) that multiplexes all rooms into one stream (1-request catch-up, at the trade-off of extra write fan-out for large groups — which is why two-phase inbox sync is usually simpler when groups are large).</li>
</ol>

<div class="callout warn"><p><strong>Privacy &amp; retention warning — deleted/edited text leaking in <code>sync_events</code> and <code>outbox_events</code>:</strong> Setting <code>messages.body = NULL</code> on tombstone delete is <strong>not</strong> enough if your <code>sync_events</code> or <code>outbox_events</code> tables also copied raw <code>body</code> into <code>payload_json</code> (as Demo 2 and Demo 3 do for simplicity). Without cleanup, an unsent or edited sensitive message remains readable in the event logs! In production: (1) never include previous message text inside <code>MESSAGE_EDITED</code> / <code>MESSAGE_DELETED</code> payloads; (2) on delete, either <strong>scrub/redact</strong> prior <code>sync_events</code> and <code>outbox_events</code> payloads for that <code>(conversation_id, msg_seq)</code>, or store only <code>msg_seq</code> pointers in <code>sync_events</code> and join/hydrate current <code>messages.body</code> on read so tombstoned messages automatically return <code>NULL</code>; and (3) enforce short retention windows (e.g., purge published <code>outbox_events</code> within hours and prune <code>sync_events</code> after 7–30 days, letting older devices fall back to Snapshot).</p></div>

<h4>Live end-to-end demo on Redis 8.2.2 + HTTP + <code>node:sqlite</code></h4>
<p>Demo 3 (<code>chay/sysd-7-2-thu-tu/03-dong-bo-da-thiet-bi-va-offline.mjs</code>) boots a temporary local <code>redis-server 8.2.2</code> (port <code>18740</code>) and a real Node.js HTTP Chat Sync Server (port <code>18741</code>) backed by <code>node:sqlite</code>, then runs 4 live multi-device scenarios across <code>iPhone-Cuong</code>, <code>MacBook-Cuong</code>, and <code>iPad-Cuong-Cu</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-2-thu-tu/03-dong-bo-da-thiet-bi-va-offline.mjs (excerpt: client gap detection &amp; sync endpoint)</span>
if (ev.eventSeq === this.lastEventSeq + 1) {
  this.applyEvent(ev);
  while (this.pendingBySeq.has(this.lastEventSeq + 1)) { <span class="tok-comment">// Drain holdback buffer contiguously</span>
    const nextEv = this.pendingBySeq.get(this.lastEventSeq + 1);
    this.pendingBySeq.delete(this.lastEventSeq + 1);
    this.applyEvent(nextEv);
  }
} else if (ev.eventSeq &gt; this.lastEventSeq + 1) {
  this.pendingBySeq.set(ev.eventSeq, ev);                <span class="tok-comment">// Gap detected! Hold frame &amp; HTTP catch-up</span>
  await this.syncFromServer('c_lab');
}

<span class="tok-comment">// Server GET /v1/conversations/:cid/sync?after_event_seq=...</span>
const missed = conv.last_event_seq - afterEv;
if (missed &gt; DELTA_CAP) {
  const recent = db.prepare(
    'SELECT seq, sender_id AS senderId, body, version, deleted FROM messages WHERE cid=? ORDER BY seq DESC LIMIT ?'
  ).all(cid, SNAPSHOT_WINDOW).reverse();
  return json(200, { mode: 'SNAPSHOT_REQUIRED', missedEvents: missed, lastSeq: conv.last_seq,
    lastEventSeq: conv.last_event_seq, myReadSeq: mem.last_read_seq, recentMessages: recent });
}</code></pre>

<p>Real run on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2 on <code>127.0.0.1:18740</code>, HTTP on <code>127.0.0.1:18741</code> — one live execution):</p>

<div class="out">=== TEST 1: DONG BO DA THIET BI &amp; CON TRO DA DOC DON DIEU ===
  Sau khi An gui 3 tin: iPhone-Cuong unread=3 | MacBook-Cuong unread=3
  PUT read-cursor(3) -&gt; applied=3 | PUT tre(1) -&gt; van la 3 (khong lui!) | PUT gia mao(999999) -&gt; kep tran 3
  Dong bo huy hieu sang MacBook-Cuong: unread=0 (tu tat huy hieu chua doc!)

=== TEST 2: PHAT HIEN LO HONG (GAP DETECTION) &amp; LAP QUA HTTP ===
  MacBook-Cuong bi rot WS seq 5,6 -&gt; tu phat hien gap va goi HTTP sync 1 lan
  So tin MacBook co: 7/7 | stateHash MacBook=c851c3028235 vs iPhone=c851c3028235 -&gt; KHOP 100%

=== TEST 3: OFFLINE -&gt; ONLINE (SUA/XOA QUA EVENT_SEQ + OUTBOX RETRY) ===
  Delta sync tu event_seq=7: mode=DELTA | nhan 2 su kien (MESSAGE_EDITED@seq=2, MESSAGE_DELETED@seq=4)
  Outbox retry mac_off_1: lan 1 HTTP 201 (seq=8) | lan 2 HTTP 200 (replayed=true, seq=8)
  Outbox gui mac_off_2:   HTTP 201 (seq=9)
  Tin seq=2 tren MacBook: &quot;Nhom minh can do cam bien IoT (DA SUA: tang 3).&quot; (v2)
  Tin seq=4 tren MacBook: deleted=true, body=null (v2 - giu nguyen seq=4!)
  Kiem tra hoi tu 2 thiet bi: MacBook=2ba0c99e8e7c vs iPhone=2ba0c99e8e7c -&gt; HOI TU TUYET DOI!

=== TEST 4: OFFLINE DAI NGAY -&gt; SNAPSHOT FALLBACK (TRANH REPLAY HANG NGHIN TIN) ===
  iPad-Cuong mo lai tu event_seq=0 (bo lo 131 su kien &gt; DELTA_CAP=50):
  - Server tra mode:      SNAPSHOT_REQUIRED
  - Chi tai cua so gan:   20 tin moi nhat (seq 110..129) thay vi 131 su kien!
  - Trang thai iPad sau snapshot: lastSeq=129, lastEventSeq=131, unread=120</div>

<p>Read Test 3&apos;s last line closely: even after MacBook dropped frames <code>5, 6</code>, went completely offline, missed an edit to older message <code>seq=2</code> and a delete on <code>seq=4</code>, AND retried its own offline message twice on reconnect, both <code>MacBook-Cuong</code> and <code>iPhone-Cuong</code> converged to the <strong>exact same SHA-256 state hash (<code>2ba0c99e8e7c</code>)</strong>. And in Test 4, when the long-offline iPad reconnected after 131 missed events, the server returned <code>SNAPSHOT_REQUIRED</code> with just the 20 latest messages (<code>seq 110..129</code>) and computed <code>unread = 129 - 9 = 120</code> instantly.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Syncing only by <code>?after_seq=</code> and hard-deleting messages with SQL <code>DELETE FROM messages</code>.</strong> Hard-deleting <code>seq = 4</code> creates two cascading bugs: (1) devices that already cached <code>seq = 4</code> never learn it was deleted when they call <code>?after_seq=7</code>, so deleted private messages linger on recipients&apos; phones; (2) any fresh device syncing history sees <code>3 → 5</code> and falsely triggers gap detection! Always use <strong>tombstone deletes</strong> (preserving <code>seq</code>, clearing <code>body</code>, bumping <code>version</code>) and sync mutations through a monotonic <strong><code>event_seq</code></strong>.</p></div>

<h3>6. Attacker&apos;s view, &quot;What if…?&quot; failure modes, and real-world engineering lessons</h3>

<h4>How attackers abuse ordering, receipts, and sync endpoints — and how to stop them</h4>
<ul>
  <li><strong>Cross-user idempotency collision / message spoofing:</strong> An attacker guesses a predictable <code>client_msg_id</code> (e.g., <code>&quot;msg-100&quot;</code>) used by another member in a group chat hoping to hijack or block their send. <strong>Defense:</strong> scope uniqueness strictly by <code>(conversation_id, sender_id, client_msg_id)</code> where <code>sender_id</code> comes from the verified auth session (never from the request body!), and reject mismatched payload hashes with <code>422</code>.</li>
  <li><strong>Read-cursor inflation (<code>seq = 999999999</code>):</strong> A tampered client sends an absurdly high <code>seq</code> to break unread math or hide future alerts. <strong>Defense:</strong> always clamp <code>LEAST(req.seq, conversation.last_seq)</code> server-side (proven in Demo 3 Test 1: <code>999999 → 3</code>).</li>
  <li><strong>Sync amplification / full-history scraping:</strong> A bot repeatedly calls <code>GET /sync?after_event_seq=0&amp;limit=50000</code> to burn database I/O. <strong>Defense:</strong> cap page sizes strictly (e.g., <code>limit &lt;= 100</code>), enforce per-user sync rate limits (<a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Lesson 5.4</a>), and short-circuit large gaps into bounded <code>SNAPSHOT_REQUIRED</code> responses.</li>
  <li><strong>Cross-conversation IDOR on sync and receipts:</strong> An attacker swaps <code>conversation_id</code> in <code>GET /v1/conversations/{cid}/sync</code> or <code>PUT .../read-cursor</code> to read another LabFlow team&apos;s delta log. <strong>Defense:</strong> join/filter against <code>conversation_members (conversation_id, auth.userId)</code> inside every sync, send, and receipt query — return <code>403</code> or <code>404</code> on non-members.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if the Chat API commits to DB, then crashes before publishing to Redis/WebSocket?</div><div class="lz-nsub">Because the message and <code>outbox_events</code> row committed in the same transaction, the background outbox relay publishes it moments later. Even if the WebSocket push is completely lost, the recipient&apos;s next message triggers gap detection (<code>incoming.eventSeq &gt; lastEventSeq + 1</code>) and pulls the missing message over HTTP.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if a user hits &quot;Send&quot; on their iPhone and MacBook in the exact same millisecond?</div><div class="lz-nsub">PostgreSQL&apos;s row lock on <code>conversations.last_seq</code> serializes the two transactions: one receives <code>seq = N</code>, the other <code>seq = N + 1</code>. Both devices receive both committed events (via HTTP ACK + self-echo push) and re-sort their optimistic local bubbles into the single canonical server order.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if the Redis hot idempotency cache restarts and loses all keys?</div><div class="lz-nsub">Retrying clients miss Redis and fall through to PostgreSQL&apos;s permanent <code>UNIQUE (conversation_id, sender_id, client_msg_id)</code> index. Retry latency ticks up briefly for 15 minutes until the cache warms back up, with <strong>zero duplicate messages</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if a tablet wakes up after 6 months and its <code>last_event_seq</code> was pruned from <code>sync_events</code>?</div><div class="lz-nsub">You do not need to keep <code>sync_events</code> forever (e.g., retain 7–30 days of mutation deltas). Whenever <code>client_event_seq &lt; min_retained_event_seq</code> OR <code>gap &gt; DELTA_CAP</code>, the server returns <code>SNAPSHOT_REQUIRED</code> and resets the device cleanly to the current window.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">What if a user belongs to 40–200 groups and reconnects — won&apos;t calling <code>/conversations/:cid/sync</code> per room flood the API?</div><div class="lz-nsub">Yes! Never fan out 40 parallel per-room sync calls on app foreground. Use a <strong>two-phase inbox sync</strong> (one <code>GET /v1/sync/inbox</code> call returns only rooms whose <code>last_event_seq</code> changed + unread badges, then fetch per-room delta/snapshot only for changed or opened rooms) or a <strong>user-level inbox cursor</strong> (<code>?after_user_event_seq=</code>) for 1-request catch-up.</div></div></div>
</div>

<h4>Verified production parallels from real systems</h4>
<ul>
  <li><strong>Discord Gateway Resume (<code>Opcode 6 RESUME</code>, <code>Opcode 7 RECONNECT</code>, <code>Opcode 9 INVALID_SESSION</code>, <code>Opcode 2 IDENTIFY</code>):</strong> As documented in Discord&apos;s official Gateway API, every dispatched gateway event carries a monotonically increasing <strong>gateway-session</strong> sequence number <code>s</code> (analogous to an event-stream cursor like <code>event_seq</code>, <em>not</em> a per-conversation display <code>seq</code>). After a brief drop or a server-sent <code>Opcode 7 RECONNECT</code>, the <strong>client</strong> sends <code>Opcode 6 RESUME</code> with its <code>session_id</code> and last <code>s</code> to replay missed gateway events. If the session has expired or cannot be resumed, the <strong>server</strong> sends <code>Opcode 9 INVALID_SESSION</code> — and only then does the <strong>client</strong> send <code>Opcode 2 IDENTIFY</code> to start a fresh session and receive a full state snapshot (<code>READY</code>). That is the same Delta Sync vs. Snapshot Fallback trade-off you built in Demo 3.</li>
  <li><strong>Slack &quot;2-22-22&quot; (Feb 22, 2022) &amp; Jan 4, 2021 outages (Slack Engineering postmortems):</strong> In the <strong>2-22-22</strong> incident, a 25% rolling Consul agent upgrade caused Memcached nodes to unregister and re-register; Slack&apos;s Mcrib cache controller swapped in empty standbys and flushed caches, plunging cache hit rates so reconnecting/booting clients unleashed a storm of scatter queries (Group Direct Messages) into Vitess/MySQL and triggered cascading timeouts — mitigated by throttling client boot traffic at the API tier (the exact reason you bound catch-up with Snapshot Fallback and API sync rate limits). By contrast, the earlier <strong>Jan 4, 2021</strong> outage was a different failure mode: massive post-holiday client reconnects with cold caches overloaded internal networking (AWS Transit Gateways), cascading into false autoscaling shrink and <code>provision-service</code> failures rather than a database query storm.</li>
  <li><strong>Stripe Idempotency &amp; AWS Builders&apos; Library (Marc Brooker, 2019):</strong> Stripe&apos;s official idempotency design emphasizes scoping keys, verifying parameters on replay, and persisting results atomically; AWS Builders&apos; Library (*Timeouts, retries, and backoff with jitter*) proves why client offline-outbox retries MUST pair idempotency with capped exponential backoff + jitter so a recovering network does not trigger a retry storm.</li>
</ul>

<h3>7. How engineering teams run this in production</h3>

<p>Do not over-engineer on day one, and do not stay on a naive schema past its breaking point. Below is a recommended 3-stage evolution path (this staging is an engineering recommendation from this lesson based on our Demo 1 numbers):</p>

<table>
  <thead>
    <tr>
      <th>Stage &amp; Traffic</th>
      <th>Sequencer &amp; Idempotency</th>
      <th>Receipts &amp; Sync</th>
      <th>Trade-off / When to Upgrade</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Stage 1 · Campus / MVP</strong> (e.g., <code>cuongthai.com</code>, LabFlow SWP391, &lt; 10k active users)</td>
      <td>PostgreSQL <code>UPDATE conversations SET last_seq = last_seq + 1</code> + <code>UNIQUE (cid, sender_id, client_msg_id)</code></td>
      <td><code>conversation_members.last_read_seq</code> + simple <code>?after_event_seq=</code> delta sync</td>
      <td>Simplest to operate on 1 VPS; upgrade when retries add noticeable DB load or offline sync payloads grow large</td>
    </tr>
    <tr>
      <td><strong>Stage 2 · Growth</strong> (10k–500k users, moderate-to-high traffic spread across many rooms)</td>
      <td>Add 15-min Redis hot idempotency cache + Transactional Outbox relay + <code>payload_hash</code> verification</td>
      <td>Add 1–2 s client receipt debouncing + HOT/autovacuum tuning + <code>sync_events</code> retention window + <code>DELTA_CAP</code> Snapshot Fallback + large-group &quot;Seen by&quot; cutoff</td>
      <td>Fits most SaaS/campus chat workloads without sharding; upgrade when a single hot room approaches the modeled row-lock ceiling (~500 tx/s assuming a 2.0 ms lock in Demo 1 — an estimate from our assumptions, not a universal measurement)</td>
    </tr>
    <tr>
      <td><strong>Stage 3 · Internet Scale</strong> (millions of users, hot public channels exceeding the modeled ~500 tx/s single-row lock ceiling)</td>
      <td>Shard conversations across DB clusters or route hot rooms through a single-writer Channel Actor (Slack CS / Discord Guild model) or non-contiguous Snowflake/UUIDv7 (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a>)</td>
      <td>Dedicated metadata/watermark store + edge metadata cache + strict API boot/sync throttling</td>
      <td>Higher operational complexity (sharding, rebalancing, actor failover); justifies itself only with measured hot-room contention</td>
    </tr>
  </tbody>
</table>

<h4>Design doc, ADR, observability, and safe schema migration</h4>
<ul>
  <li><strong>Write the ordering contract explicitly in your Design Doc &amp; ADR:</strong> State clearly that LabFlow Chat guarantees <strong>strict per-conversation total order</strong>, NOT cross-conversation global order (ordering between Room A and Room B does not require a global lock — we will cover theoretical Lamport clocks and causal ordering in detail in <a href="/courses/distributed-systems/learn?lessonSlug=dist-2-2-lamport">Distributed Systems — 2.2 Lamport clocks</a> and <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">8.4 Outbox &amp; CDC</a>).</li>
  <li><strong>Four production metrics to put on your dashboard from day one:</strong> (1) <code>idempotency_replay_rate</code> (a sudden jump flags broken mobile networks or slow DB ACKs); (2) <code>gap_fetch_rate</code> (spikes mean WebSocket frames are being dropped or a bug introduced sequence holes!); (3) <code>outbox_publish_lag_ms</code> (measures delay between DB commit and WebSocket delivery); and (4) <code>snapshot_fallback_ratio</code> (tracks how often clients exceed <code>DELTA_CAP</code>).</li>
  <li><strong>Safe migration when adding <code>event_seq</code> to an existing chat DB:</strong> Never run a blocking table rewrite in production! Add nullable <code>event_seq</code> + <code>sync_events</code> table first, dual-write new messages/edits to both tables, backfill recent active conversations in throttled batches, enable <code>/sync?after_event_seq=</code> behind a feature flag, and keep a clean rollback switch back to <code>?after_seq=</code> until p99 and convergence checks stay green.</li>
</ul>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Why can&apos;t we just sort chat messages by <code>created_at</code> generated on our Node.js backend, or by UUIDv7?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Multiple backend servers have NTP clock drift and millisecond ties, so <code>created_at</code> can invert question and answer across servers. UUIDv7/Snowflake is globally time-ordered, which helps storage locality, but it is <em>not contiguous per conversation</em> — a client seeing two non-adjacent UUIDv7s cannot tell whether a WebSocket frame was dropped. A per-conversation contiguous <code>seq</code> (1, 2, 3, …) gives both deterministic order and <code>O(1)</code> gap detection.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Then why did you still include a UUIDv7 <code>msg_id</code> alongside <code>seq</code>?&quot; → Global primary key uniqueness across shards, safe URLs/references without exposing conversation message counts externally, and smooth migration to wide-column storage in Lesson 7.3.</li>
      <li><em>Common mistake:</em> Saying &quot;PostgreSQL <code>AUTO_INCREMENT</code> / <code>SERIAL</code> gives gap-free <code>seq</code>&quot; — it is global across conversations AND leaks holes on rolled-back transactions!</li>
    </ul>
  </li>
  <li><strong>[Junior · 1–2 years] &quot;A student hits Send in an elevator, the server commits the message, the connection drops before <code>201</code> arrives, and the app retries. How do you guarantee zero duplicates AND zero wasted sequence numbers?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> The client pre-generates a UUIDv7 <code>client_msg_id</code> and keeps it identical across retries. The server checks a 15-minute Redis hot cache first, then inside the DB transaction checks <code>UNIQUE (conversation_id, sender_id, client_msg_id)</code> <em>before</em> incrementing <code>conversations.last_seq</code>. If found with a matching payload hash, return <code>200 Replayed</code> with the original <code>seq</code>; if the payload hash differs, reject with <code>422</code>.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Why include <code>sender_id</code> in the unique key, and what happens if Redis crashes?&quot; → Including <code>sender_id</code> prevents cross-user key collisions/spoofing; if Redis crashes, retries fall back to PostgreSQL&apos;s permanent <code>UNIQUE</code> index with zero duplicates. (For financial idempotency and reconciliation, see <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a> and <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-2-idempotency-key">Distributed Systems — 9.2</a>.)</li>
      <li><em>Common mistake:</em> Storing 24 hours of idempotency keys in Redis <em>only</em> (burns hundreds of GiB of RAM and loses deduplication on Redis restart!).</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 years] &quot;Design Delivered/Read receipts and unread counts for both 1-1 chat and 500-person groups without melting the database.&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Never store one receipt row per <code>(message, member)</code> (which explodes to billions of rows/day). Store two monotonic watermarks per member (<code>last_delivered_seq</code>, <code>last_read_seq</code>) updated with <code>GREATEST(..., LEAST(req_seq, conv.last_seq))</code> so out-of-order packets never regress the cursor and malicious clients cannot inflate it past <code>last_seq</code>. Debounce client read calls every 1–2 s, auto-advance the sender&apos;s own <code>last_read_seq</code> on send, compute <code>unread = GREATEST(0, last_seq - last_read_seq)</code> in <code>O(1)</code>, and disable per-member &quot;Seen by&quot; broadcasts above a group-size cutoff (e.g., 50 members).</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;How does reading on an iPhone clear the badge on a MacBook?&quot; → After committing <code>last_read_seq</code>, publish a lightweight <code>READ_SYNC</code> event to the user&apos;s other active sessions via Lesson 7.1&apos;s Session Registry.</li>
      <li><em>Common mistake:</em> Running <code>SELECT COUNT(*) FROM messages WHERE seq &gt; last_read_seq</code> on every inbox load instead of storing <code>conversations.last_seq</code> and subtracting in <code>O(1)</code>.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ years] &quot;A laptop stays closed for two weeks. Meanwhile, 20,000 new messages arrived, 30 old messages were edited, and 10 were deleted. Walk through the exact sync protocol.&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Sync uses a per-conversation mutation sequence <code>event_seq</code> alongside display <code>seq</code>, with deletes stored as versioned tombstones (keeping <code>seq</code> contiguous). When the laptop reconnects with <code>after_event_seq</code>, the server sees <code>missed &gt; DELTA_CAP</code> (e.g., 500) and returns <code>mode: &quot;SNAPSHOT_REQUIRED&quot;</code>: conversation list metadata, unread counts, and only the latest 20–50 messages of the open chat (avoiding ~400 paginated delta requests at 50 messages/page — just as Demo 1 Part D showed 35,000 messages / 50 per page = 700 requests — and protecting the DB from catch-up storms). Older history loads lazily via <code>?before_seq=</code> on scroll. If the offline gap was short (<code>&lt;= DELTA_CAP</code>), Delta Sync streams all missed creates, edits, and tombstones in one response before the client flushes its local offline outbox.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;What if one single LabFlow campus announcement channel hits 1,500 msg/s and saturates the PostgreSQL row lock on <code>conversations.last_seq</code>?&quot; → Move sequencing for hot rooms to a single-writer Channel Actor in memory (partitioned by <code>conversation_id</code>) that batches DB writes, or relax contiguous <code>seq</code> in favor of Snowflake/UUIDv7 IDs + cursor sync.</li>
      <li><em>Common mistake:</em> Suggesting &quot;just fetch <code>?after_seq=</code> in a loop until caught up&quot; — misses edits/deletes to older messages AND creates a self-inflicted database DDoS during mass reconnects!</li>
    </ul>
  </li>
</ol>

<h3>9. Step-by-step: run all 3 demos on your machine</h3>

<p>Prerequisites: <strong>Node.js 22.13+</strong> (for built-in <code>node:sqlite</code> without flags; authored on Node v26.8.1) and <strong><code>redis-server</code></strong> on your PATH for Demo 3 (with <code>ioredis</code> already installed in the workspace). Run these commands from the workspace root:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Estimation calculator: row-lock ceiling, receipt amplification, idempotency RAM, offline sync &amp; cost</span>
node chay/sysd-7-2-thu-tu/01-uoc-luong-thu-tu-va-dong-bo.mjs

<span class="tok-comment"># 2. Live node:sqlite proof: pre-allocated seq holes vs. atomic transaction + scoped idempotency + outbox</span>
node chay/sysd-7-2-thu-tu/02-thu-tu-va-idempotency-sqlite.mjs

<span class="tok-comment"># 3. Live multi-device sync server (boots temporary Redis on 18740 + HTTP on 18741, auto-cleans up on exit)</span>
node chay/sysd-7-2-thu-tu/03-dong-bo-da-thiet-bi-va-offline.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Stress-test sequencer &amp; receipt limits:</strong> Re-run <code>chay/sysd-7-2-thu-tu/01-uoc-luong-thu-tu-va-dong-bo.mjs</code> with <code>PEAK_MSG_PER_SEC=250000 HOT_CONV_MSG_PER_SEC=350 DB_TX_LOCK_MS=2.5</code>. Observe how the single-row lock ceiling drops from <code>500 tx/s</code> to <code>400 tx/s</code> (putting <code>350 msg/s</code> at <code>87.5%</code> — already in overload danger!) and how watermark receipts cut peak DB writes by <code>66.7×</code>.</li>
  <li><strong>Double the retry storm in SQLite:</strong> Run <code>TOTAL_MESSAGES=100 RETRY_RATE_EVERY=2 node chay/sysd-7-2-thu-tu/02-thu-tu-va-idempotency-sqlite.mjs</code>. Verify that <code>100</code> retries all replay with <code>HTTP 200</code>, total stored messages stay at <code>101</code> (100 + 1 cross-user test), <code>outbox_events</code> matches <code>101</code>, and sequence gaps remain <code>0</code>.</li>
  <li><strong>Tune the Snapshot Fallback threshold:</strong> Run <code>DELTA_CAP=200 SNAPSHOT_WINDOW=20 node chay/sysd-7-2-thu-tu/03-dong-bo-da-thiet-bi-va-offline.mjs</code>. Watch Test 4 switch from <code>SNAPSHOT_REQUIRED</code> to <code>DELTA</code> (downloading all <code>131</code> events instead of <code>20</code> messages) — then lower <code>DELTA_CAP=30</code> to see Snapshot Fallback trigger earlier.</li>
  <li><strong>Self-check design question (check your reasoning):</strong> Suppose a teammate proposes removing <code>event_seq</code> and instead adding an <code>updated_at</code> timestamp column to <code>messages</code> so reconnecting clients call <code>GET /messages?updated_after=2026-12-07T04:00:00Z</code>. Why can this silently miss edits under concurrent load across multiple API servers? <em>(Hint: think about uncommitted transaction visibility + NTP clock skew between two servers writing at the same millisecond — a later-starting query can skip a slower transaction whose <code>updated_at</code> was stamped earlier, whereas a serialized monotonic <code>event_seq</code> inside the commit transaction never skips!)</em></li>
</ol>
<p><strong>Done when:</strong> All 3 scripts exit with code <code>0</code>, Demo 2 prints <code>Lo hong (gaps): 0</code> and <code>HTTP 422 IDEMPOTENCY_PAYLOAD_MISMATCH</code>, Demo 3 prints <code>HOI TU TUYET DOI!</code> with identical SHA-256 hashes on both devices, and you can explain why <code>event_seq</code> beats <code>updated_at</code> for offline edit/delete sync.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Per-conversation <code>seq</code></span><span class="v">A contiguous, monotonically increasing integer (1, 2, 3, …) assigned atomically per conversation so every device renders the exact same order and detects gaps in O(1).</span></div>
  <div class="kv"><span class="k">Scoped Idempotency Key</span><span class="v">Uniqueness constraint on <code>(conversation_id, sender_id, client_msg_id)</code> plus a payload hash check so retries replay safely without cross-user collisions or sequence waste.</span></div>
  <div class="kv"><span class="k">Monotonic Watermark</span><span class="v">Per-member high-water mark (<code>last_delivered_seq</code>, <code>last_read_seq</code>) updated with <code>GREATEST</code> so cursors only move forward and unread counts compute in O(1).</span></div>
  <div class="kv"><span class="k">Holdback Buffer &amp; Gap Detection</span><span class="v">Client mechanism that parks an out-of-order push (<code>event_seq &gt; last_event_seq + 1</code>) and fetches missing events over HTTP before advancing local state.</span></div>
  <div class="kv"><span class="k"><code>event_seq</code> (Mutation Sequence)</span><span class="v">Per-conversation monotonic log counter incremented by creates, edits, and deletes so offline devices catch up on modifications to older messages.</span></div>
  <div class="kv"><span class="k">Tombstone Delete</span><span class="v">Marking a message <code>deleted = true</code> with <code>body = NULL</code> and higher <code>version</code> instead of hard-deleting the row, preserving contiguous <code>seq</code> and propagating deletes to offline devices.</span></div>
  <div class="kv"><span class="k">Delta Sync vs. Snapshot Fallback</span><span class="v">Replaying exact missed events for short disconnects (<code>&lt;= DELTA_CAP</code>), but switching to a bounded recent-window snapshot for long offline periods to protect DB I/O.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Never sort multi-server chat by client or server wall clocks — and remember UUIDv7/Snowflake cannot detect gaps:</strong> Only a contiguous per-conversation <code>seq</code> allocated <em>inside</em> the commit transaction gives deterministic order and <code>O(1)</code> gap detection without permanent sequence holes.</li>
  <li><strong>Know your row-lock ceiling before you hit it:</strong> A transactional <code>UPDATE conversations SET last_seq = last_seq + 1</code> cruises on normal rooms (<code>0.50 msg/s</code>), but hits its modeled ceiling at ~<code>500 tx/s</code> (assuming a <code>2.0 ms</code> DB lock in Demo 1) in one viral channel — where you switch to a single-writer Channel Actor or Snowflake + cursor sync.</li>
  <li><strong>Tiered, scoped idempotency beats Redis-only caching by 96×:</strong> Put a 15-minute hot window in Redis (~<code>3.22 GiB</code> vs. <code>309 GiB</code> for 24 h), enforce <code>UNIQUE (conversation_id, sender_id, client_msg_id)</code> + <code>payload_hash</code> in the DB <em>before</em> bumping <code>seq</code> (catching concurrent <code>SQLSTATE 23505</code> or pre-claiming with <code>ON CONFLICT DO NOTHING</code>), and write to a Transactional Outbox in the same commit.</li>
  <li><strong>Use monotonic watermarks for receipts, never per-message receipt tables:</strong> Separate <code>delivered_ack</code> and <code>read-cursor</code> updates using <code>GREATEST(..., LEAST(req_seq, last_seq))</code> cut DB writes by <code>26.7×</code> (assuming <code>30,000</code> active readers/s debounced every <code>2 s</code> → <code>15,000 UPDATE/s</code>) with <strong>0 new rows/day</strong> (eliminating <code>0.75 TiB/day</code> of new receipt rows) — while still requiring PostgreSQL HOT updates (unindexed cursor columns, <code>fillfactor</code> 70–80) and aggressive autovacuum for MVCC UPDATE churn, plus auto-bumping the sender&apos;s own cursor on send.</li>
  <li><strong>Sync mutations with <code>event_seq</code> and tombstone deletes:</strong> Syncing only by <code>?after_seq=</code> misses edits and deletes on older messages; versioning edits/tombstones onto <code>event_seq</code> guarantees 100% state convergence across iPhone and MacBook.</li>
  <li><strong>Always bound offline recovery with <code>DELTA_CAP</code> Snapshot Fallback:</strong> Replay deltas for short drops (<code>5.9 KiB</code>), and switch long-offline devices to a bounded recent window (<code>23.2 KiB</code> vs. <code>10.01 MiB</code> / 700 queries — <code>441×</code> lighter) with lazy scroll-up history.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">Official engineering guide on scoping idempotency keys, handling in-flight conflicts, verifying payload consistency, and persisting atomic replay results.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Explicit Locking &amp; Row-Level Locks</span><span class="lc-sub">Official reference explaining how row-level exclusive locks serialize <code>UPDATE ... RETURNING</code> on a single conversation row without blocking other conversations.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library — Timeouts, retries, and backoff with jitter</span><span class="lc-sub">Marc Brooker&apos;s classic production guide explaining why client outbox retries must combine idempotency with capped exponential backoff and jitter to avoid retry storms.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation — Pub/Sub, Streams &amp; Caching Patterns</span><span class="lc-sub">Official docs for hot short-TTL idempotency caches, cross-device realtime fan-out channels, and Redis Streams durability trade-offs.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · Case study: chat và trạng thái online</span>
<h2>Thứ tự tin nhắn, xác nhận đã nhận và đồng bộ nhiều thiết bị: sequence theo cuộc trò chuyện, idempotency theo phạm vi, con trỏ watermark đơn điệu và phục hồi offline</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a>, bạn đã dựng tầng gateway WebSocket định tuyến khung tin tới 2.800.000 thiết bị đang mở mà không làm nghẽn Redis hay gây bão tái kết nối lúc deploy. Nhưng đường ống WebSocket chỉ là <strong>phương tiện giao hàng</strong> — nó không đảm bảo thứ tự tin nhắn thống nhất, không chặn ghi trùng khi mạng di động làm rớt gói xác nhận, không đồng bộ huy hiệu &quot;Đã xem&quot; giữa iPhone và MacBook của cùng một sinh viên, và không tự cứu nổi một chiếc laptop tỉnh dậy sau hai tuần offline. Trong bài này, nối tiếp quy mô <strong>LabFlow Chat</strong> ở mức đỉnh <code>100.000 tin/giây</code>, bạn sẽ tính trần tranh chấp khoá dòng và khuếch đại ghi biên nhận bằng số liệu, dựng bộ cấp số thứ tự nguyên tử không lỗ hổng trên <code>node:sqlite</code> có idempotency theo phạm vi và transactional outbox, rồi chạy thật một máy chủ đồng bộ đa thiết bị trên Redis 8.2.2 + HTTP hội tụ cả sửa tin, xoá bia mộ, rớt khung WebSocket lẫn ảnh chụp nhanh (snapshot) khi offline dài ngày.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-11-3-chat">API &amp; System Design — 11.5 Phỏng vấn: thiết kế API cho chat</a> và <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">5.1 Idempotency key cho POST</a>: vì sao đồng hồ điện thoại lệch làm đảo thứ tự, vì sao gửi lại POST bị mất phản hồi tạo tin trùng nếu thiếu <code>clientMessageId</code>, và khung hợp đồng REST + socket cơ bản. Bài này <strong>không</strong> lặp lại demo trong RAM hay thí nghiệm lệch đồng hồ client đó — thay vào đó đi sâu vào <strong>thiết kế hệ thống production</strong>: vì sao ngay cả đồng hồ <em>server</em> và Snowflake/UUIDv7 vẫn không phát hiện được lỗ hổng, ngưỡng nghẽn khoá dòng, bẫy lỗ hổng <code>seq</code> vĩnh viễn, idempotency theo phạm vi kèm kiểm băm nội dung, máy trạng thái biên nhận 4 bước bằng con trỏ watermark đơn điệu, đồng bộ sửa/xoá qua <code>event_seq</code> và rẽ nhánh Delta Sync với Snapshot Fallback.</p></div>

<p>Bài này nối trực tiếp từ <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Bài 3.5 (Sinh định danh: UUIDv7 &amp; Snowflake)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1 (Tầng kết nối WebSocket)</a>. Trong Chương 7, bài này chỉ lo trọn vẹn <strong>thứ tự, tính đúng đắn, biên nhận và đồng bộ</strong>: việc lưu trữ hàng tỉ tin nhắn lịch sử xuyên nhiều phân mảnh sẽ học ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a>, còn trạng thái online (presence), dấu đang gõ và fan-out nhóm lớn học ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Bài 7.4</a>.</p>

<h3>1. Vì sao thứ tự, biên nhận và đồng bộ gãy ở quy mô lớn: từ máy bốc số phòng khám tới dây đánh dấu trang sách</h3>

<p>Nhiều bạn mới đi làm nghĩ: <em>&quot;Em đã bỏ đồng hồ điện thoại rồi, em lấy <code>created_at = new Date()</code> ở server backend — hoặc xịn hơn là sinh UUIDv7 hay Snowflake sắp theo thời gian!&quot;</em> Cách đó chạy êm trên máy cá nhân 1 server, nhưng âm thầm gãy ngay khi lên hệ thống production nhiều máy chủ vì ba lý do kỹ thuật rất cụ thể:</p>

<ul>
  <li><strong>Nhiều app server không thống nhất đồng hồ (NTP clock drift — độ trôi đồng hồ mạng):</strong> Sau load balancer (<a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">Bài 2.3</a>), đồng hồ Server A rất dễ chạy nhanh hơn Server B 5–20 ms, hoặc bị dịch vụ đồng bộ giờ NTP kéo giật lùi. Nếu câu hỏi của An rơi vào Server A rồi câu trả lời của Bình rơi vào Server B sau đó 8 ms, <code>ORDER BY created_at</code> vẫn xếp câu trả lời lên trên câu hỏi!</li>
  <li><strong>Hai tin đến cùng một mili-giây không có tiêu chí phá hoà chuẩn:</strong> Hai tin nhắn tới cùng mili-giây ở hai node API khác nhau mang y hệt một timestamp. Thiếu số thứ tự chuẩn hoá, hai thiết bị có thể hiển thị ngược thứ tự nhau.</li>
  <li><strong>Snowflake và UUIDv7 <em>tăng dần</em> (monotonic), nhưng KHÔNG <em>liền mạch</em> (contiguous) theo từng cuộc trò chuyện:</strong> Như đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Bài 3.5</a>, Snowflake (Twitter, 2010) và UUIDv7 (RFC 9562, 2024) sinh ID chung cho <em>toàn cụm</em>. Giả sử điện thoại đang giữ tin có ID <code>721004501</code> rồi khung WebSocket kế tiếp đẩy về ID <code>721004890</code>. Bạn vừa bị rớt mất 388 tin trong nhóm chat này, hay 388 ID đó là của các phòng chat khác? <strong>Client không có cách nào biết!</strong> Để thiết bị tự phát hiện rớt tin ngay trong <code>O(1)</code> (so <code>incoming.seq === localLastSeq + 1</code> cho luồng chỉ tạo tin mới, và ở Mục 5 ta mở rộng sang bộ đếm song hành <code>event_seq</code> để cả lệnh sửa/xoá cũng phát hiện được lỗ hổng), bạn cần một <strong>số thứ tự liền mạch theo từng cuộc trò chuyện (<code>seq = 1, 2, 3, ...</code>)</strong>.</li>
</ul>

<p><strong>Liên tưởng đời thường — máy bốc số trước cửa từng phòng khám &amp; sợi dây đánh dấu trang sách:</strong></p>
<ul>
  <li><strong><code>seq</code> theo cuộc trò chuyện = mỗi phòng khám có một cuộn phiếu số thứ tự riêng:</strong> Nếu cả bệnh viện 200 phòng dùng chung một cuộn phiếu bốc số ở sảnh, bác sĩ Phòng 4 thấy số <code>#102</code> rồi nhảy sang <code>#147</code> sẽ không biết 44 bệnh nhân của Phòng 4 bị lạc ngoài hành lang hay đi khám phòng khác. Đặt riêng một cuộn phiếu trước cửa <em>từng phòng</em> (<code>conversations.last_seq</code>) giúp Phòng 4 luôn nhận <code>#1, #2, #3, #4</code> — hễ thấy <code>#5</code> đi liền sau <code>#3</code> là biết <em>ngay lập tức</em> đã sót <code>#4</code>.</li>
  <li><strong>Con trỏ đã đọc đơn điệu (Monotonic Read Watermark) = một sợi dây đánh dấu trang thay vì dán giấy nhớ lên từng dòng chữ:</strong> Một nhóm đồ án LabFlow 50 sinh viên nhắn 100 tin/ngày. Nếu lưu một dòng &quot;Đã đọc&quot; riêng trong CSDL cho mỗi cặp <code>(tin nhắn, sinh viên)</code> thì khác gì mỗi ngày dán 5.000 mẩu giấy nhớ lên từng câu trong quyển sách! Thay vào đó, mỗi sinh viên chỉ giữ <strong>một sợi dây đánh dấu trang</strong> (<code>last_read_seq</code>) luôn kéo tiến tới. Mọi tin có <code>seq &lt;= last_read_seq</code> là đã đọc; mọi tin có <code>seq &gt; last_read_seq</code> là chưa đọc.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Chiến lược sắp thứ tự</th>
      <th>Liền mạch (phát hiện lỗ hổng O(1))?</th>
      <th>Tranh chấp ghi trên 1 phòng chat</th>
      <th>Trần tải cao / nhiều phân mảnh</th>
      <th>Khi nào nên chọn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>sentAt</code> của client</strong></td>
      <td>Không</td>
      <td>Không</td>
      <td>Vô hạn (nhưng sai thứ tự)</td>
      <td><strong>Tuyệt đối không</strong> dùng để sắp xếp — chỉ hiện giờ tham khảo trên giao diện</td>
    </tr>
    <tr>
      <td><strong><code>created_at</code> của server</strong></td>
      <td>Không (lệch NTP &amp; trùng ms)</td>
      <td>Không</td>
      <td>Cao, nhưng đảo thứ tự giữa các node API</td>
      <td><strong>Không dùng</strong> làm khoá sắp duy nhất khi có từ 2 app server trở lên</td>
    </tr>
    <tr>
      <td><strong>Snowflake / UUIDv7 toàn cụm</strong></td>
      <td>Không (nhảy số giữa các phòng)</td>
      <td>Không (không khoá giữa các node)</td>
      <td>Hàng triệu tin/s ngay cả trong 1 kênh cực nóng</td>
      <td>Kênh công khai cực nóng vượt trần khoá dòng SQL (ước lượng mô hình ~500 tx/s ứng với khoá 2,0 ms ở Demo 1) hoặc kho cột rộng (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a>) kèm đồng bộ bằng cursor</td>
    </tr>
    <tr>
      <td><strong><code>seq</code> theo phòng + <code>msg_id</code> UUIDv7</strong></td>
      <td><strong>Có</strong> (<code>1, 2, 3, ...</code> không lỗ hổng)</td>
      <td>Tuần tự theo từng dòng phòng chat (trần ước lượng ~500 tx/s ứng với khoá 2,0 ms ở Demo 1)</td>
      <td>Mở rộng ngang tốt theo số phòng; phòng cực nóng chuyển sang Actor</td>
      <td><strong>Lựa chọn mặc định</strong> cho chat 1-1 và nhóm vừa/nhỏ (đồng bộ chuẩn xác 100% + đếm chưa đọc O(1))</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Kho cục bộ &amp; Outbox ở thiết bị</span><span class="lz-v">IndexedDB / SQLite trên điện thoại &amp; laptop lưu tin đã tải, mốc <code>last_event_seq</code> của từng phòng, <strong>bộ đệm giữ tạm (holdback buffer)</strong> khi tin đẩy nhảy cóc, và <strong>hàng đợi outbox offline</strong> lưu tin đang chờ gửi kèm <code>client_msg_id</code> (UUIDv7).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Chat API không trạng thái &amp; Dedupe nóng</span><span class="lz-v">Kiểm quyền thành viên, tra bộ nhớ đệm idempotency nóng trên Redis (TTL 15 phút) để trả nhanh các gói gửi lại, rồi mở giao dịch ghi nguyên tử xuống phân mảnh sở hữu phòng chat.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Sequencer bền vững, Watermark &amp; Outbox</span><span class="lz-v">Trong MỘT giao dịch ACID duy nhất: kiểm <code>UNIQUE (conversation_id, sender_id, client_msg_id)</code>, tăng <code>last_seq</code> và <code>last_event_seq</code>, chèn <code>messages</code> + <code>sync_events</code> + <code>outbox_events</code>, và đẩy mốc <code>last_read_seq</code> của chính người gửi.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Đẩy thời gian thực &amp; API đồng bộ</span><span class="lz-v">Worker đọc outbox đẩy khung tin qua tầng gateway Bài 7.1 (gồm tự vọng về các thiết bị khác của người gửi và sự kiện <code>READ_SYNC</code>); API HTTP <code>/sync?after_event_seq=</code> lấp lỗ hổng hoặc trả <code>SNAPSHOT_REQUIRED</code> khi offline dài ngày.</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ thực tế (<code>cuongthai.com</code> &amp; LabFlow):</strong> Trên 1 VPS <strong>6 GB RAM</strong> của <code>cuongthai.com</code> (PostgreSQL + Prisma + Redis sau nginx/Cloudflare), bạn <strong>không</strong> cần tách dịch vụ sequencer riêng hay cụm actor phức tạp. Một câu lệnh PostgreSQL <code>UPDATE conversations SET last_seq = last_seq + 1 ... RETURNING last_seq</code> nằm trong giao dịch Prisma đã gánh gọn hàng trăm tin/giây mỗi phòng mà không thêm một mảnh hạ tầng nào. Đồng thời, hãy nhớ lại sự cố thật ngày <strong>19–20/08/2026</strong> lúc phát hành app desktop của <code>cuongthai.com</code>: <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn</em> việc chạy trùng, khiến hai lượt dựng đè lên nhau cho tới khi đặt chốt kiểm cứng tại nguồn sự thật. Trong chat cũng vậy: khoá nút Bấm gửi ở frontend không bao giờ đủ — ràng buộc <code>UNIQUE</code> ở CSDL mới là chốt chặn thật sự.</p></div>

<h3>2. Số liệu trước: tranh chấp khoá dòng, khuếch đại biên nhận, RAM idempotency và tải đồng bộ offline</h3>

<p>Trước khi viết bất kỳ dòng SQL nào, hãy tính ra con số nút thắt cho <strong>LabFlow Chat</strong> (đỉnh <code>100.000 tin/giây</code>, trung bình ngày <code>30.000 tin/giây</code>, <code>200.000</code> cuộc trò chuyện đang hoạt động, trung bình <code>4</code> người nhận/tin). Demo 1 (<code>chay/sysd-7-2-thu-tu/01-uoc-luong-thu-tu-va-dong-bo.mjs</code>) đưa toàn bộ giả định vào biến môi trường để bạn tự đổi số và kiểm chứng đánh đổi:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-2-thu-tu/01-uoc-luong-thu-tu-va-dong-bo.mjs (trích: tranh chấp, biên nhận, idempotency, đồng bộ)</span>
const PEAK_MSG_PER_SEC = Number(process.env.PEAK_MSG_PER_SEC ?? 100_000);
const AVG_MSG_PER_SEC = Number(process.env.AVG_MSG_PER_SEC ?? 30_000);
const ACTIVE_CONVS = Number(process.env.ACTIVE_CONVS ?? 200_000);
const HOT_CONV_MSG_PER_SEC = Number(process.env.HOT_CONV_MSG_PER_SEC ?? 600);
const DB_TX_LOCK_MS = Number(process.env.DB_TX_LOCK_MS ?? 2.0);           <span class="tok-comment">// Thời gian giữ khoá dòng conversations.last_seq</span>
const ACTIVE_READERS_PER_SEC = Number(process.env.ACTIVE_READERS_PER_SEC ?? 30_000);
const RECEIPT_DEBOUNCE_SEC = Number(process.env.RECEIPT_DEBOUNCE_SEC ?? 2);

const maxSingleConvTps = 1000 / DB_TX_LOCK_MS;                            <span class="tok-comment">// Trần ước lượng 500 tx/s cho 1 dòng</span>
const naiveReceiptWritesPerSec = PEAK_MSG_PER_SEC * AVG_RECIPIENTS_PER_MSG;
const watermarkWritesPerSec = Math.round(ACTIVE_READERS_PER_SEC / RECEIPT_DEBOUNCE_SEC);
const ram24hGiB = (AVG_MSG_PER_SEC * 24 * 3600 * IDEMP_ENTRY_BYTES) / (1024 ** 3);
const ramHotGiB = (AVG_MSG_PER_SEC * HOT_IDEMP_MIN * 60 * IDEMP_ENTRY_BYTES) / (1024 ** 3);</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — toàn bộ thông số đầu vào là giả định ước lượng công khai, máy bạn có thể ghi đè để tính kịch bản riêng):</p>

<div class="out">=== PHAN A: CAP SO THU TU (SEQ) &amp; TRANH CHAP KHOA DONG ===
Gia dinh: 100,000 msg/s dinh diem | 200,000 cuoc tro chuyen dang hoat dong | khoa giao dich DB = 2.0 ms
  - Tai trung binh moi cuoc tro chuyen:               0.50 msg/s/cuoc tro chuyen
  - Tran thong luong 1 dong conversations.last_seq:   500 tx/s (1000 ms / 2.0 ms)
  - Kich ban phong toan truong (600 msg/s trong 1 phong): chiem 120.0% tran -&gt; QUA TAI KHOA DONG (can chuyen sang Actor/Snowflake)

=== PHAN B: BIEN NHAN DA NHAN / DA DOC (PER-MESSAGE vs WATERMARK) ===
Gia dinh: TB 4 nguoi nhan/tin | 80 B/dong | 30,000 nguoi dang doc/s | debounce 2s
Mo hinh luu bien nhan        | Lenh ghi DB/s (dinh) | Phat sinh dong/ngay            | Ghi chu dung luong / MVCC
-----------------------------+----------------------+--------------------------------+--------------------------------------
Bang rieng tung tin (naive)  |              400,000 |                 10,368,000,000 | 0.75 TiB/ngay tang lien tuc         
Con tro Watermark + debounce |               15,000 |     0 dong moi (van co UPDATE) | Con MVCC churn -&gt; can HOT + VACUUM  
=&gt; Watermark giam 26.7x ghi DB (30,000/2s = 15,000 UPDATE/s), 0 dong moi/ngay nhung can HOT update &amp; autovacuum!

=== PHAN C: NGAN SACH BO NHO IDEMPOTENCY KEY ===
Gia dinh: 30,000 msg/s trung binh | 128 B/khoa Redis | cua so nong 15 phut vs 24 gio
  - Giu tron 24h trong Redis:   2,592,000,000 khoa -&gt; 309.0 GiB RAM tho (qua dat!)
  - Tang nong 15 phut Redis:    27,000,000 khoa -&gt; 3.22 GiB tho (8.0 GiB voi 2.5x headroom)
  - Tuyen cuoi lau dai:         Chi muc UNIQUE (conversation_id, sender_id, client_msg_id) trong DB
=&gt; Tang nong 15 phut + DB UNIQUE giam 96.0x RAM Redis ma van chan 100% trung lap!

=== PHAN D: DONG BO KHI OFFLINE -&gt; ONLINE LAI ===
Gia dinh: 300 B/tin | trang 50 tin | metadata 220 B/nhom | Offline ngan = 20 tin | Offline 14 ngay = 35,000 tin / 40 nhom
  1. Offline ngan (20 tin -&gt; Delta Sync ?after_event_seq=):  5.9 KiB (1 HTTP request)
  2. Offline 14 ngay - Replay toan bo (35,000x300B, 35,000/50): 10.01 MiB (700 request phan trang -&gt; bao DB!)
  3. Offline 14 ngay - Snapshot (40x220B + 50x300B):          23.2 KiB (1 HTTP request, giam 441x tai!)

=== PHAN E: CHI PHI UOC LUONG RIENG TANG METADATA SEQ / RECEIPT / SYNC (30 NGAY) ===
Hang muc tang metadata &amp; sync          | Uoc luong/thang | Ghi chu
---------------------------------------+-----------------+--------------------------------------------------
PostgreSQL Metadata (4 node x $320)    |          $1,280 | last_seq, conversation_members watermarks, outbox
Redis Hot Idempotency (4 node x $120)  |            $480 | Cua so nong 15 phut (8.0 GiB co headroom)
Bang thong dong bo ($0.08/GB)          |          $1,648 | 20,599 GB/thang (40M luot sync/ngay x 18 KiB)
TONG TANG METADATA &amp; SYNC              |          $3,408 | Chua gom gateway (7.1) &amp; kho lich su tin nhan (7.3)</div>

<div class="callout warn"><p><strong>Tách rõ giả định đầu vào và kết luận thiết kế:</strong> Toàn bộ số trên suy ra trực tiếp từ giả định đầu vào (đỉnh <code>100k</code> / TB <code>30k</code> tin/s, khoá giao dịch <code>2,0 ms</code>, <code>4</code> người nhận/tin, <code>ACTIVE_READERS_PER_SEC = 30.000</code> người đang đọc/s gom lô mỗi <code>2 s</code>, <code>128 B</code>/khoá Redis, <code>300 B</code>/tin, <code>50</code> tin/trang, <code>220 B</code> metadata/nhóm, đơn giá minh hoạ <code>$320</code>/node PG, <code>$120</code>/node Redis, <code>$0,08/GB</code> egress). Điều bạn cần rút ra là <strong>bốn con số đánh đổi</strong>: (1) khoá dòng SQL trên <code>conversations.last_seq</code> nhàn tênh ở phòng thường (<code>0,50 tin/s</code>) nhưng đụng trần ước lượng ở <code>500 tx/s</code> khi 1 kênh nóng lên; (2) bảng biên nhận theo từng tin phình tới <strong>10,37 tỉ dòng mới/ngày (<code>0,75 TiB/ngày</code>)</strong> trong khi con trỏ Watermark gom lô (<code>30.000 / 2 s = 15.000 UPDATE/s</code>) giảm ghi DB <code>26,7×</code> và tạo <strong>0 dòng mới/ngày</strong> — nhưng cần nhớ trong PostgreSQL mỗi lệnh <code>UPDATE</code> vẫn sinh tuple chết (MVCC churn), nên bảng <code>conversation_members</code> vẫn cần <strong>HOT update</strong> (không đánh index cột con trỏ, đặt <code>fillfactor</code> 70–80) và autovacuum tích cực; (3) nhồi đủ 24 giờ khoá idempotency vào Redis ngốn <strong><code>309 GiB</code> RAM</strong> so với <strong><code>3,22 GiB</code></strong> cho tầng nóng 15 phút + DB <code>UNIQUE</code> (tiết kiệm <code>96×</code> RAM); và (4) phép tính Phần D giải thích mức giảm <strong><code>441×</code></strong> của Snapshot Fallback: replay toàn bộ = <code>35.000 tin × 300 B = 10,01 MiB</code> và <code>35.000 / 50 tin mỗi trang = 700</code> request, trong khi Snapshot = <code>40 nhóm × 220 B metadata + 50 tin mới nhất (phòng đang mở) × 300 B = 23.800 B ≈ 23,2 KiB</code> trong 1 request.</p></div>

<h3>3. Cấp số thứ tự (<code>seq</code>) nguyên tử theo cuộc trò chuyện và Idempotency Key theo phạm vi trong CSDL thật</h3>

<p>Bây giờ ta bỏ chiếc <code>Map</code> trong bộ nhớ của <a href="/courses/api-design/learn?lessonSlug=api-11-3-chat">API Design — 11.5</a> để thiết kế lược đồ CSDL và giao dịch production thật. Có ba cái bẫy chết người hay đánh sập bản cài đặt ngây thơ:</p>

<ol>
  <li><strong>Bẫy 1 — Cấp <code>seq</code> nằm NGOÀI giao dịch CSDL (Redis <code>INCR</code> hoặc PostgreSQL <code>nextval()</code>):</strong> Nếu app server gọi <code>Redis INCR conv:42:seq → 105</code> trước rồi câu <code>INSERT</code> PostgreSQL bị lỗi/rollback, số <code>seq = 105</code> biến mất vĩnh viễn. Tin tiếp theo nhận <code>106</code>. Mọi thiết bị thấy <code>104 → 106</code> đều tưởng WebSocket làm rơi tin <code>105</code> và gọi <code>GET /sync?after_seq=104</code> lặp vô tận! (Ngay cả trong PostgreSQL, đối tượng <code>SEQUENCE</code> với <code>nextval()</code> cũng KHÔNG rollback khi giao dịch huỷ.)</li>
  <li><strong>Bẫy 2 — Tăng <code>seq</code> <em>trước</em> khi kiểm tra idempotency, hoặc bỏ quên race condition <code>SQLSTATE 23505</code> khi retry song song:</strong> Kiểm tra <code>client_msg_id</code> <em>trước</em> trong giao dịch giúp các lần gửi lại nối tiếp không tốn khoá dòng — nhưng dưới mức cô lập mặc định <code>READ COMMITTED</code> của PostgreSQL, hai lần retry <em>chạy đồng thời</em> của cùng <code>client_msg_id</code> đều có thể thấy &quot;chưa có&quot; ở bước <code>SELECT</code> ban đầu! Giao dịch thứ hai sẽ chờ khoá dòng của <code>UPDATE conversations SET last_seq = last_seq + 1</code>, rồi chạy <code>INSERT</code> và văng lỗi <strong><code>SQLSTATE 23505</code> (<code>unique_violation</code>)</strong>. Nếu code không bắt lỗi <code>23505</code>, client nhận lỗi <code>500</code> thay vì <code>200 Replayed</code>! Trên PostgreSQL production, bạn phải chọn một trong hai cách: (a) <strong>bắt <code>SQLSTATE 23505</code></strong>, rollback (trả lại <code>last_seq</code> vừa tăng), rồi đọc lại dòng đã commit để trả <code>200 Replayed</code> hoặc <code>422</code>; hoặc (b) giữ chỗ khoá trước bằng <code>INSERT ... ON CONFLICT DO NOTHING RETURNING</code> vào bảng idempotency <em>trước</em> khi chạm <code>conversations.last_seq</code>.</li>
  <li><strong>Bẫy 3 — Không khoanh vùng <code>client_msg_id</code> theo <code>sender_id</code> và không kiểm băm nội dung:</strong> Đừng bao giờ đặt <code>UNIQUE (client_msg_id)</code> toàn cục hay <code>UNIQUE (conversation_id, client_msg_id)</code> thiếu <code>sender_id</code>! Nếu hai client lỗi trong cùng nhóm đều sinh chuỗi <code>&quot;msg-1&quot;</code>, hoặc kẻ xấu đoán <code>client_msg_id</code> của người khác, chúng sẽ va chạm chéo nhau. Luôn khoanh vùng theo <strong><code>(conversation_id, sender_id, client_msg_id)</code></strong> và lưu <code>payload_hash = sha256(body)</code>: nếu gửi lại cùng khoá nhưng <em>đổi nội dung</em>, trả ngay <code>422 IDEMPOTENCY_PAYLOAD_MISMATCH</code> thay vì âm thầm phát lại!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đường nhanh Cache nóng (+ Kiểm quyền)</span><span class="lz-d">Vẫn kiểm tra tư cách thành viên còn hiệu lực (hoặc xoá ngay khoá idemp của thành viên khi bị đá khỏi nhóm), rồi tra Redis <code>idemp:{cid}:{uid}:{cmid}</code> (TTL 15 phút). Nếu trúng và khớp <code>payload_hash</code> → trả <code>200 Replayed</code> không cần chạm PostgreSQL.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Mở giao dịch ACID</span><span class="lz-d">Kiểm quyền thành viên và tra <code>(conversation_id, sender_id, client_msg_id)</code> — hoặc giữ chỗ trước bằng <code>INSERT ... ON CONFLICT DO NOTHING RETURNING</code> trước khi tăng <code>last_seq</code>. Trùng khoá + cùng nội dung → <code>200</code>; khác nội dung → <code>422</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cấp seq nguyên tử</span><span class="lz-d">Chạy <code>UPDATE conversations SET last_seq = last_seq + 1, last_event_seq = last_event_seq + 1 WHERE id = $1 RETURNING last_seq, last_event_seq</code> (lấy khoá dòng trên PostgreSQL — xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — 11.4 Khoá dòng</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chèn Tin + Sync Event + Outbox</span><span class="lz-d">Chèn <code>messages</code>, <code>sync_events</code> và <code>outbox_events</code> (<a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design — 12.5 Transactional outbox</a>) trong một giao dịch. Nếu hai retry song song làm văng PostgreSQL <code>SQLSTATE 23505</code>, rollback rồi đọc lại dòng cũ để trả <code>200</code>/<code>422</code> (không trả <code>500</code>!).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đẩy mốc đọc của chính người gửi</span><span class="lz-d">Cập nhật <code>conversation_members.last_read_seq = GREATEST(last_read_seq, seq)</code> cho người gửi để họ không bao giờ tự thấy huy hiệu &quot;chưa đọc&quot; với chính tin mình vừa nhắn!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Commit &amp; Phát tin</span><span class="lz-d"><code>COMMIT</code> giải phóng khoá dòng. Nạp khoá vào cache nóng Redis 15 phút, trả <code>201 Created</code>, còn worker outbox lo đẩy tin sang gateway Bài 7.1 (dù app sập ngay sau commit, outbox vẫn gửi lại).</span></div>
</div>

<h4>Lược đồ PostgreSQL cho production (SQL minh hoạ — bản tương đương chạy thật trên SQLite ở Demo 2)</h4>
<p>Trên PostgreSQL production, lược đồ dưới đây cưỡng chế mọi bất biến ngay tại tầng CSDL (đoạn SQL PostgreSQL này không chạy trực tiếp trong bài vì máy soạn dùng <code>node:sqlite</code>; toàn bộ logic giao dịch tương đương chạy thật ngay ở Demo 2 phía dưới):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Lược đồ PostgreSQL production (minh hoạ — không chạy trực tiếp; bản tương đương chạy thật ở Demo 2)</span>
<span class="tok-keyword">CREATE TABLE</span> conversations (
  conversation_id <span class="tok-keyword">UUID PRIMARY KEY</span>,
  last_seq        <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0,
  last_event_seq  <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0,
  updated_at      <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);

<span class="tok-keyword">CREATE TABLE</span> conversation_members (
  conversation_id    <span class="tok-keyword">UUID NOT NULL REFERENCES</span> conversations(conversation_id),
  user_id            <span class="tok-keyword">UUID NOT NULL</span>,
  last_delivered_seq <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0, <span class="tok-comment">-- Không đánh index các cột con trỏ để bật PostgreSQL HOT update</span>
  last_read_seq      <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0,
  updated_at         <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  <span class="tok-keyword">PRIMARY KEY</span> (conversation_id, user_id)
) <span class="tok-keyword">WITH</span> (fillfactor = 75);

<span class="tok-keyword">CREATE TABLE</span> messages (
  msg_id          <span class="tok-keyword">UUID PRIMARY KEY</span>, <span class="tok-comment">-- UUIDv7 duy nhất toàn cục &amp; thân thiện chỉ mục thời gian</span>
  conversation_id <span class="tok-keyword">UUID NOT NULL</span>,
  seq             <span class="tok-keyword">BIGINT NOT NULL</span>,
  sender_id       <span class="tok-keyword">UUID NOT NULL</span>,
  client_msg_id   <span class="tok-keyword">TEXT NOT NULL</span>,
  payload_hash    <span class="tok-keyword">TEXT NOT NULL</span>,
  body            <span class="tok-keyword">TEXT</span>,             <span class="tok-comment">-- NULL khi xoá bia mộ (tombstone)</span>
  version         <span class="tok-keyword">INT NOT NULL DEFAULT</span> 1,
  deleted_at      <span class="tok-keyword">TIMESTAMPTZ</span>,
  created_at      <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  <span class="tok-keyword">UNIQUE</span> (conversation_id, seq),
  <span class="tok-keyword">UNIQUE</span> (conversation_id, sender_id, client_msg_id)
);</code></pre>

<h4>Chứng minh chạy thật trên <code>node:sqlite</code>: lỗ hổng vĩnh viễn vs. giao dịch nguyên tử</h4>
<p>Demo 2 (<code>chay/sysd-7-2-thu-tu/02-thu-tu-va-idempotency-sqlite.mjs</code>) đối chiếu trực tiếp hai cách: cấp <code>seq</code> ngoài giao dịch trước khi ghi DB (Phần A) với bộ cấp <code>seq</code> nguyên tử bằng <code>BEGIN IMMEDIATE</code> trong <code>node:sqlite</code> có scoped idempotency, kiểm băm nội dung, rollback an toàn và outbox khớp 1–1 (Phần B). Lưu ý hai điểm khác giữa SQLite và PostgreSQL: (1) SQLite tuần tự hoá ghi ở mức file DB qua <code>BEGIN IMMEDIATE</code>, trong khi PostgreSQL chỉ lấy <strong>khoá dòng (row-level exclusive lock)</strong> trên đúng một dòng khớp <code>WHERE conversation_id = $1</code> nên hàng nghìn phòng chat khác nhau vẫn ghi song song bình thường; và (2) vì <code>BEGIN IMMEDIATE</code> khoá ghi ngay từ đầu trước cả lệnh <code>SELECT</code>, Demo 2 không tự phơi bày tình huống race condition trong PostgreSQL <code>READ COMMITTED</code> khi hai retry song song cùng thấy &quot;chưa có&quot; rồi lệnh sau vỡ <code>SQLSTATE 23505</code> lúc <code>INSERT</code> — ở PostgreSQL production luôn phải bắt <code>23505</code> rồi đọc lại dòng cũ để trả <code>200</code>/<code>422</code>, hoặc giữ chỗ trước bằng <code>INSERT ... ON CONFLICT DO NOTHING RETURNING</code> trước khi tăng <code>last_seq</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-2-thu-tu/02-thu-tu-va-idempotency-sqlite.mjs (trích: giao dịch nguyên tử + scoped idempotency)</span>
function sendMessageAtomic({ conversationId, senderId, clientMsgId, body, simulateFailure = false }) {
  const hash = sha256(body);
  db.exec('BEGIN IMMEDIATE');
  try {
    <span class="tok-comment">// 1. Kiểm tra idempotency theo phạm vi TRƯỚC khi tăng last_seq (không đốt số seq khi retry!)</span>
    const existing = stmtFindIdemp.get(conversationId, senderId, clientMsgId);
    if (existing) {
      db.exec('COMMIT');
      if (existing.payload_hash !== hash) {
        return { status: 422, code: 'IDEMPOTENCY_PAYLOAD_MISMATCH', seq: existing.seq };
      }
      return { status: 200, replayed: true, msgId: existing.msg_id, seq: existing.seq };
    }
    <span class="tok-comment">// 2. Cấp seq + event_seq nguyên tử trong CÙNG giao dịch</span>
    const bumped = stmtBumpSeq.get(conversationId);
    stmtInsertMsg.run(msgId, conversationId, bumped.last_seq, senderId, clientMsgId, hash, body, Date.now());
    stmtInsertOutbox.run(conversationId, bumped.last_event_seq, JSON.stringify({ msgId, seq: bumped.last_seq, senderId, body }));
    stmtBumpSenderRead.run(bumped.last_seq, bumped.last_seq, conversationId, senderId);
    if (simulateFailure) throw new Error('SIMULATED_DISK_OR_CONSTRAINT_FAILURE');
    db.exec('COMMIT');
    return { status: 201, replayed: false, msgId, seq: bumped.last_seq };
  } catch (err) {
    db.exec('ROLLBACK'); <span class="tok-comment">// last_seq cũng rollback theo -&gt; 0 lỗ hổng vĩnh viễn!</span>
    return { status: 500, code: err.message };
  }
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, <code>node:sqlite</code> tích hợp sẵn):</p>

<div class="out">=== PHAN A: BAY CAP SEQ TRUOC KHI COMMIT DB (TAO LO HONG SEQ VINH VIEN) ===
  [LOI TX] Tin #3 da lay seq=3 nhung DB ROLLBACK -&gt; mat vinh vien seq=3!
  [LOI TX] Tin #7 da lay seq=7 nhung DB ROLLBACK -&gt; mat vinh vien seq=7!
  Danh sach seq luu duoc: [1, 2, 4, 5, 6, 8, 9, 10]
  So lo hong (gaps):      2 (thieu seq: 3, 7) -&gt; client phat hien lo hong &amp; goi sync vo tan!

=== PHAN B: SEQUENCER NGUYEN TU + SCOPED IDEMPOTENCY + OUTBOX (node:sqlite) ===
Gui 40 tin goc (+ 1 lan rollback gia lap, + 20 lan retry mang chap chon):
  - Tin moi tao (201 Created):          40 (+ 1 tin khac sender_id = 41 tin tong)
  - So lan phat lai (200 Replayed):     20 (0 ban trung, 0 so seq bi dot!)
  - So dong Transactional Outbox:       41 (khop 1-1 voi 41 tin nhan)
  - Day seq trong DB:                   1..41 | Lo hong (gaps): 0
  - Kiem thu doi noi dung cung khoa:    HTTP 422 IDEMPOTENCY_PAYLOAD_MISMATCH (chan gia mao thanh cong)
  - Kiem thu khac sender_id cung khoa:  HTTP 201 seq=41 (khong va cham cheo nguoi dung)
  - Thanh vien u_an     | last_read_seq=41 | unread=0
  - Thanh vien u_cuong  | last_read_seq=39 | unread=2</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng <code>SERIAL</code> / <code>nextval()</code> của PostgreSQL hoặc <code>Redis INCR</code> để cấp <code>seq</code> theo cuộc trò chuyện.</strong> Cả <code>nextval()</code> lẫn <code>Redis INCR</code> đều nằm <em>ngoài</em> ranh giới rollback của giao dịch SQL. Như Phần A vừa chứng minh, mỗi lần giao dịch huỷ sẽ đục một lỗ hổng vĩnh viễn (<code>3, 7</code>) vào dãy số. Khi thiết bị dựa vào dãy <code>seq</code> liền mạch để phát hiện rớt tin, một lỗ hổng vĩnh viễn sẽ biến thành cơn bão gọi API sync không bao giờ dừng! Hoặc cấp <code>seq</code> bằng <code>UPDATE conversations SET last_seq = last_seq + 1</code> bên trong giao dịch (huỷ thì số quay về như cũ — Phần B), hoặc từ bỏ hẳn phát hiện lỗ hổng liền mạch và chuyển sang phân trang cursor bằng ID Snowflake/UUIDv7.</p></div>

<h3>4. Xác nhận đã gửi, đã nhận và đã đọc (Delivery &amp; Read Receipts): máy trạng thái 4 bước và con trỏ đơn điệu</h3>

<p>Người dùng nhìn vào mấy dấu tích nhỏ dưới mỗi bong bóng chat để biết tin mình đã đi tới đâu. Mỗi biểu tượng phải phản ánh ĐÚNG một mức cam kết kỹ thuật — đánh tráo chúng sẽ làm người dùng hiểu nhầm (ví dụ hiện &quot;Đã gửi&quot; khi tin còn đang nằm im trong điện thoại chưa lên nổi server):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trạng thái 1 · SENDING</span><span class="lz-t">Mới ở Outbox cục bộ (Biểu tượng đồng hồ)</span><span class="lz-d">Tin đã lưu vào IndexedDB/SQLite trên điện thoại kèm <code>client_msg_id</code> (UUIDv7), chưa có <code>seq</code> từ server. App sập giữa chừng thì mở lại vẫn tự gửi tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 2 · SENT</span><span class="lz-t">Đã lưu bền trên Server (1 tích xám)</span><span class="lz-d">Server đã <code>COMMIT</code> vào CSDL và trả về <code>201 { msgId, seq }</code>. Dù điện thoại người gửi tắt nguồn ngay lúc này, tin nhắn cũng không bao giờ mất.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 3 · DELIVERED</span><span class="lz-t">Đã tới máy người nhận (2 tích xám)</span><span class="lz-d">Ít nhất một thiết bị của người nhận đã nhận được khung tin qua WebSocket hoặc Push và báo lại <code>delivered_ack(seq)</code> → đẩy <code>last_delivered_seq</code> của họ lên.</span></div>
  <div class="lz-step"><span class="lz-k">Trạng thái 4 · READ</span><span class="lz-t">Đã hiển thị trong khung chat (2 tích xanh)</span><span class="lz-d">Người nhận cuộn tới tin <code>seq</code> trên màn hình đang mở; sau khoảng gom lô (debounce) 1–2 giây, app gọi <code>PUT /read-cursor { seq }</code> → đẩy <code>last_read_seq</code> và phát <code>READ_SYNC</code> tắt huy hiệu chưa đọc trên các thiết bị khác của chính họ.</span></div>
</div>

<h4>Tính đơn điệu (Monotonicity), kẹp trần, gom lô, tinh chỉnh MVCC và ngưỡng cắt cho nhóm lớn</h4>
<p>Demo 1 Phần B đã chỉ ra vì sao bảng biên nhận riêng cho từng tin (<code>message_receipts</code>) sập ở quy mô lớn: <code>100.000 tin/s × 4 người nhận = 400.000 lệnh INSERT/s</code> và phình <code>0,75 TiB/ngày</code>. Đổi sang hai cột số nguyên trên mỗi thành viên (<code>last_delivered_seq</code>, <code>last_read_seq</code>) giảm tải xuống <code>15.000 UPDATE/s</code> (với giả định <code>ACTIVE_READERS_PER_SEC = 30.000</code> người đang đọc/s gom lô mỗi <code>2 s</code>) và phát sinh <code>0</code> dòng mới/ngày — miễn là bạn <strong>tách riêng câu lệnh Đã nhận và Đã đọc</strong> rồi giữ đúng năm luật sau trên PostgreSQL:</p>

<pre><code class="language-sql"><span class="tok-comment">-- 1) Xác nhận ĐÃ NHẬN (delivered_ack): CHỈ nâng last_delivered_seq, TUYỆT ĐỐI không đánh dấu đã đọc!</span>
<span class="tok-keyword">UPDATE</span> conversation_members cm
<span class="tok-keyword">SET</span>
  last_delivered_seq = <span class="tok-keyword">GREATEST</span>(cm.last_delivered_seq, <span class="tok-keyword">LEAST</span>($3, c.last_seq)),
  updated_at         = now()
<span class="tok-keyword">FROM</span> conversations c
<span class="tok-keyword">WHERE</span> cm.conversation_id = c.conversation_id
  <span class="tok-keyword">AND</span> cm.conversation_id = $1
  <span class="tok-keyword">AND</span> cm.user_id         = $2
  <span class="tok-keyword">AND</span> <span class="tok-keyword">LEAST</span>($3, c.last_seq) &gt; cm.last_delivered_seq
<span class="tok-keyword">RETURNING</span> cm.last_delivered_seq;

<span class="tok-comment">-- 2) Xác nhận ĐÃ ĐỌC (PUT /read-cursor): nâng last_read_seq ĐỒNG THỜI nâng last_delivered_seq (đã đọc thì chắc chắn đã nhận)</span>
<span class="tok-keyword">UPDATE</span> conversation_members cm
<span class="tok-keyword">SET</span>
  last_read_seq      = <span class="tok-keyword">GREATEST</span>(cm.last_read_seq,      <span class="tok-keyword">LEAST</span>($3, c.last_seq)),
  last_delivered_seq = <span class="tok-keyword">GREATEST</span>(cm.last_delivered_seq, <span class="tok-keyword">LEAST</span>($3, c.last_seq)),
  updated_at         = now()
<span class="tok-keyword">FROM</span> conversations c
<span class="tok-keyword">WHERE</span> cm.conversation_id = c.conversation_id
  <span class="tok-keyword">AND</span> cm.conversation_id = $1
  <span class="tok-keyword">AND</span> cm.user_id         = $2
  <span class="tok-keyword">AND</span> <span class="tok-keyword">LEAST</span>($3, c.last_seq) &gt; cm.last_read_seq
<span class="tok-keyword">RETURNING</span> cm.last_delivered_seq, cm.last_read_seq;</code></pre>

<ul>
  <li><strong>Tách rạch ròi hai câu lệnh Đã nhận vs. Đã đọc:</strong> Tuyệt đối không dùng chung một câu <code>UPDATE</code> đặt cả hai cột về cùng giá trị! Nếu dùng câu Read cho <code>delivered_ack</code>, tin mới tới máy ở chế độ nền cũng bị đánh dấu &quot;Đã đọc&quot;, còn điều kiện chặn <code>&gt; cm.last_read_seq</code> sẽ làm rớt các ack giao muộn. Ngược lại, khi người dùng đã <em>đọc</em> tới <code>$3</code> thì chắc chắn máy đã nhận, nên câu Read nâng đồng thời cả <code>last_delivered_seq = GREATEST(last_delivered_seq, ...)</code>.</li>
  <li><strong>Đơn điệu chỉ đi tới (<code>GREATEST</code>):</strong> Gói tin mạng đến lệch thứ tự là chuyện hằng ngày. Nếu MacBook của Cường vừa báo <code>read(120)</code> rồi 400 ms sau gói 3G trễ từ iPhone mới lết tới báo <code>read(105)</code>, hàm <code>GREATEST(120, 105)</code> giữ nguyên <code>120</code> — con trỏ không bao giờ bị kéo lùi.</li>
  <li><strong>Kẹp trần phía server (<code>LEAST($3, c.last_seq)</code>):</strong> Không bao giờ tin số <code>seq</code> client gửi lên! Thiếu kẹp trần, một client lỗi hoặc cố tình gửi <code>seq = 999999999</code> sẽ làm phép trừ <code>last_seq - last_read_seq</code> âm suốt nhiều năm, tắt sạch mọi thông báo tin mới.</li>
  <li><strong>Chặn ghi thừa + tinh chỉnh MVCC PostgreSQL (HOT update &amp; autovacuum):</strong> Điều kiện chặn <code>&gt; cm.last_delivered_seq</code> (hoặc <code>&gt; cm.last_read_seq</code>) ngăn các lượt cập nhật lặp vô ích. Tuy nhiên, <code>0</code> dòng mới/ngày <strong>không</strong> đồng nghĩa không phình bảng trong PostgreSQL: dưới cơ chế MVCC, mỗi lệnh <code>UPDATE</code> đều tạo một phiên bản dòng mới và để lại tuple chết, nên <code>15.000 UPDATE/s</code> vẫn sinh lượng UPDATE churn rất lớn. Để giữ bảng <code>conversation_members</code> gọn nhẹ, cần: (1) <strong>không đánh index</strong> lên các cột <code>last_delivered_seq</code>, <code>last_read_seq</code>, <code>updated_at</code> và đặt <code>fillfactor = 70–80</code> để PostgreSQL thực hiện <strong>HOT (Heap-Only Tuple) update</strong> ngay trong cùng trang nhớ mà không chạm index; (2) cấu hình <strong>autovacuum tích cực</strong> riêng cho bảng này (hạ <code>autovacuum_vacuum_scale_factor</code> xuống khoảng <code>0.01–0.05</code> và giảm <code>autovacuum_vacuum_cost_delay</code>) để dọn tuple chết liên tục.</li>
  <li><strong>Gom lô (debounce) ở client + ngưỡng cắt cho nhóm lớn:</strong> Khi người dùng lướt nhanh qua 80 tin chưa đọc, app gom lại ở bộ nhớ cục bộ và chỉ gửi <strong>một</strong> lệnh <code>PUT /read-cursor</code> mỗi 1–2 giây (hoặc khi dừng cuộn). Với chat 1-1 và nhóm nhỏ (vd <code>&lt;= 50</code> người), server phát <code>READ_SYNC</code> sang người gửi để hiện ảnh đại diện &quot;Đã xem&quot;. Với nhóm lớn (vd nhóm khoá LabFlow 500 sinh viên — xem <a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Bài 7.4</a>), tắt hoàn toàn việc phát tán &quot;Đã xem bởi 412 người&quot; và chỉ giữ <code>last_read_seq</code> riêng tư để tính huy hiệu chưa đọc cho từng người!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên đẩy <code>last_read_seq</code> của chính người gửi khi lưu tin mới.</strong> Vì công thức đếm chưa đọc là <code>unread_count = GREATEST(0, conversations.last_seq - member.last_read_seq)</code>, nếu Cường nhắn 5 tin bằng iPhone lúc MacBook đang tắt mà backend KHÔNG tự nâng <code>last_read_seq</code> của Cường trong cùng giao dịch gửi, lúc mở MacBook lên Cường sẽ thấy chấm đỏ <strong>&quot;5 tin chưa đọc&quot;</strong> — toàn bộ là tin do chính mình nhắn! Demo 2 Phần B đã chứng minh chốt chặn này: ngay khi An gửi tin cuối <code>seq=41</code>, <code>last_read_seq</code> của An tự nhảy lên <code>41</code> (<code>unread=0</code>) trong khi của Cường dừng ở <code>39</code> (<code>unread=2</code>).</p></div>

<h3>5. Đồng bộ nhiều thiết bị và Offline → Online lại: phát hiện lỗ hổng, <code>event_seq</code> cho sửa/xoá bia mộ và Snapshot Fallback</h3>

<p>Trước khi bước vào giao thức đồng bộ, hãy phân biệt thật rõ <strong>hai</strong> bộ đếm theo từng cuộc trò chuyện — <code>seq</code> và <code>event_seq</code> — để không bao giờ lẫn lộn mình đang so số nào:</p>

<table>
  <thead>
    <tr>
      <th>Bộ đếm</th>
      <th>Nhiệm vụ chính</th>
      <th>Khi nào tăng</th>
      <th>Client đem đi so ở đâu</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>seq</code></strong> (số thứ tự tin nhắn)</td>
      <td>Sắp xếp thứ tự hiển thị bong bóng chat &amp; tính chưa đọc <code>O(1)</code> (<code>last_seq - last_read_seq</code>)</td>
      <td>Tin tạo mới (<code>MESSAGE_CREATED</code>) tăng <strong>cả hai</strong> <code>seq</code> và <code>event_seq</code></td>
      <td>Xếp thứ tự tin trên UI, gửi <code>PUT /read-cursor</code>, tải lười khi cuộn lên (<code>?before_seq=</code>)</td>
    </tr>
    <tr>
      <td><strong><code>event_seq</code></strong> (số thứ tự biến đổi đồng bộ)</td>
      <td>Thứ tự luồng đồng bộ &amp; <strong>phát hiện lỗ hổng (gap detection)</strong> cho cả tạo, sửa và xoá</td>
      <td><code>MESSAGE_CREATED</code> tăng cả hai; <code>MESSAGE_EDITED</code> &amp; <code>MESSAGE_DELETED</code> chỉ tăng <strong><code>event_seq</code></strong></td>
      <td>Kiểm khung WebSocket trực tiếp (<code>ev.eventSeq === localLastEventSeq + 1</code>), holdback buffer, <code>GET /sync?after_event_seq=</code></td>
    </tr>
    <tr>
      <td><strong>Vì sao cần cả hai?</strong></td>
      <td>Tách riêng giúp dãy <code>seq</code> luôn liền mạch, bất biến cho UI/unread trong khi tin cũ vẫn sửa/xoá đúng thứ tự nhân quả</td>
      <td>Sửa/xoá tin <code>seq = 2</code> giữ nguyên vị trí <code>seq = 2</code>, nâng <code>version</code> và sinh một <code>event_seq</code> mới</td>
      <td>Demo 3 so <code>ev.eventSeq</code> để phát hiện lỗ hổng, còn lúc hiển thị vẫn sắp theo <code>seq</code></td>
    </tr>
  </tbody>
</table>

<p>Giờ hãy ghép toàn bộ bức tranh trên <strong>ba thiết bị thật của cùng một sinh viên</strong> (iPhone của Cường, MacBook của Cường và một chiếc iPad cũ bỏ quên 2 tuần không mở). Năm tình huống gai góc dưới đây là nơi phân biệt hệ chat production với bản demo (về hook reconnect phía client Socket.IO, xem thêm <a href="/courses/socket-io/learn?lessonSlug=io-1-5-state">Socket.IO — 1.5 Trạng thái sống sót qua reconnect</a> và <a href="/courses/socket-io/learn?lessonSlug=io-6-4-ordering">6.4 Thứ tự trong Socket.IO</a>):</p>

<ol>
  <li><strong>Rớt khung WebSocket trực tiếp → Bộ đệm giữ tạm (Holdback Buffer) &amp; Phát hiện lỗ hổng (Gap Detection):</strong> Giả sử MacBook đang ở <code>lastEventSeq = 4</code>. Wi-Fi chập chờn hoặc chuyển gateway làm rớt khung <code>5</code> và <code>6</code>, còn khung <code>7</code> lại tới được. Client viết ẩu sẽ hiển thị ngay <code>7</code> và nâng <code>lastEventSeq = 7</code> — làm biến mất vĩnh viễn tin <code>5</code> và <code>6</code>! Client làm đúng luôn kiểm tra <code>ev.eventSeq === localLastEventSeq + 1</code>. Thấy <code>7 &gt; 4 + 1</code>, nó cất tạm <code>7</code> vào <strong>holdback buffer</strong> rồi gọi ngay <code>GET /v1/conversations/:cid/sync?after_event_seq=4</code> để kéo trọn <code>5, 6, 7</code> về ghép cho khít trước khi đẩy con trỏ lên.</li>
  <li><strong>Vì sao chỉ đồng bộ bằng <code>seq</code> của tin nhắn SẼ BỎ SÓT tin cũ bị sửa và xoá lúc offline:</strong> Giả sử MacBook mất mạng lúc đang ở <code>seq = 7</code>. Trong lúc MacBook offline, An <strong>sửa tin <code>seq = 2</code></strong> và <strong>xoá tin <code>seq = 4</code></strong>. Khi MacBook có mạng lại và hỏi <code>?after_seq=7</code>, cả <code>2</code> lẫn <code>4</code> đều nhỏ hơn <code>7</code> — MacBook mãi mãi hiển thị câu chữ cũ và tin lẽ ra đã xoá! Cách giải chuẩn ở production là tách <strong>thứ tự hiển thị (<code>seq</code>)</strong> khỏi <strong>thứ tự biến đổi đồng bộ (<code>event_seq</code>)</strong>:
    <ul>
      <li>Mỗi tin nhắn mới tăng <em>cả hai</em> số <code>last_seq</code> và <code>last_event_seq</code>.</li>
      <li>Mỗi lần sửa tin hoặc <strong>xoá bia mộ (tombstone delete)</strong> (đặt <code>deleted = 1, body = NULL, version = version + 1</code> nhưng giữ nguyên <code>seq</code>!) chỉ tăng <code>last_event_seq</code> và ghi thêm một dòng vào <code>sync_events</code>.</li>
      <li>Thiết bị luôn đồng bộ bằng <code>?after_event_seq=</code> nên nhận đủ cả tin mới, lần sửa lẫn bia mộ xoá theo đúng thứ tự nhân quả — và chỉ áp đè khi <code>incoming.version &gt; local.version</code>!</li>
    </ul>
  </li>
  <li><strong>Trình tự chuẩn khi thiết bị từ Offline → Online lại (Sync TRƯỚC, xả Outbox cục bộ SAU):</strong> Khi điện thoại vừa bước ra khỏi tầng hầm phòng lab có lại sóng, trình tự sạch nhất là: (1) chạy Delta Sync kéo các biến đổi bị lỡ trong lúc tạm giữ/chặn khung đẩy mới, (2) mở lại kênh WebSocket trực tiếp và xả hàng đợi outbox cục bộ <strong>theo đúng thứ tự FIFO từng phòng chat</strong> với khoá idempotency + exponential backoff có jitter.</li>
  <li><strong>Offline dài ngày → Snapshot Fallback (chặn cơn bão đồng bộ đánh sập CSDL):</strong> Nếu chiếc iPad cũ mở lên sau 14 ngày với 35.000 sự kiện bị lỡ ở 40 nhóm, để nó lặp 700 lệnh phân trang delta sẽ đốt sạch IOPS của CSDL (Demo 1 Phần D đo ra <code>10,01 MiB</code> và <code>700</code> request!). Thay vào đó, API sync đặt một ngưỡng cứng <strong><code>DELTA_CAP</code></strong> (vd 500 sự kiện ở production; <code>50</code> ở Demo 3). Hễ <code>server_last_event_seq - client_after_event_seq &gt; DELTA_CAP</code>, server lập tức trả <code>mode: &quot;SNAPSHOT_REQUIRED&quot;</code> chỉ gồm danh sách tóm tắt phòng + số chưa đọc + <code>20–50</code> tin mới nhất của phòng đang mở (<code>23,2 KiB</code> — giảm <strong><code>441×</code></strong> tải!). Lịch sử cũ hơn chỉ tải lười bằng phân trang con trỏ ngược (<code>?before_seq=...</code>, xem <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design — 3.2 Phân trang con trỏ</a>) khi người dùng thật sự kéo lên đọc.</li>
  <li><strong>Đồng bộ 40+ cuộc trò chuyện mà không bắn N request song song:</strong> Nếu chỉ có <code>event_seq</code> theo từng phòng, một điện thoại ở trong 40 nhóm sẽ phải gọi tới 40 lệnh <code>GET /conversations/:cid/sync</code> mỗi lần mở lại app — tự tạo cơn bão request mỗi khi sinh viên ra khỏi thang máy. Các hệ chat production giải quyết bằng một trong hai cách: (1) <strong>đồng bộ hai bước (two-phase inbox sync)</strong> — gọi <strong>một</strong> lần <code>GET /v1/sync/inbox?since=...</code> để lấy danh sách các phòng có <code>last_event_seq</code> thay đổi kèm số chưa đọc và đoạn xem trước, sau đó chỉ kéo delta/snapshot cho các phòng thật sự có tin mới hoặc tải lười khi người dùng bấm mở phòng; hoặc (2) duy trì một <strong>cursor cấp người dùng (user-level inbox event log)</strong> kiểu <code>GET /v1/users/me/sync?after_user_event_seq=...</code> gộp chung mọi phòng vào một luồng duy nhất (chỉ 1 request lúc nối lại, đổi lại tốn thêm fan-out lúc ghi cho nhóm đông — vì thế mô hình hai bước thường gọn hơn khi có nhiều nhóm lớn).</li>
</ol>

<div class="callout warn"><p><strong>Cảnh báo quyền riêng tư &amp; thời hạn lưu log — tin đã xoá/sửa vẫn còn sót trong <code>sync_events</code> và <code>outbox_events</code>:</strong> Đặt <code>messages.body = NULL</code> khi xoá bia mộ là <strong>chưa đủ</strong> nếu bảng <code>sync_events</code> hoặc <code>outbox_events</code> cũng chép nguyên văn <code>body</code> vào <code>payload_json</code> (như Demo 2 và Demo 3 đang làm cho gọn). Nếu không xử lý, nội dung nhạy cảm đã xoá hoặc bản gốc trước khi sửa vẫn nằm nguyên trong log sự kiện! Ở production: (1) payload của sự kiện <code>MESSAGE_EDITED</code> / <code>MESSAGE_DELETED</code> không bao giờ giữ nội dung cũ; (2) khi xoá tin, phải <strong>xoá/ẩn (scrub/redact)</strong> trường <code>body</code> trong các dòng <code>sync_events</code> / <code>outbox_events</code> trước đó của cặp <code>(conversation_id, msg_seq)</code> — hoặc chỉ lưu con trỏ <code>msg_seq</code> trong <code>sync_events</code> rồi join lấy <code>messages.body</code> hiện tại khi đọc để tin đã xoá tự động trả <code>NULL</code>; và (3) rút ngắn thời hạn lưu (retention) — dọn sớm <code>outbox_events</code> đã đẩy (vài giờ) và cắt <code>sync_events</code> sau 7–30 ngày (thiết bị cũ hơn rơi về Snapshot Fallback).</p></div>

<h4>Demo chạy thật đầu-cuối trên Redis 8.2.2 + HTTP + <code>node:sqlite</code></h4>
<p>Demo 3 (<code>chay/sysd-7-2-thu-tu/03-dong-bo-da-thiet-bi-va-offline.mjs</code>) bật một <code>redis-server 8.2.2</code> cục bộ tạm thời (cổng <code>18740</code>) và một máy chủ HTTP Chat Sync thật bằng Node.js (cổng <code>18741</code>) nối <code>node:sqlite</code>, chạy 4 bài kiểm thử đa thiết bị thật giữa <code>iPhone-Cuong</code>, <code>MacBook-Cuong</code> và <code>iPad-Cuong-Cu</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-2-thu-tu/03-dong-bo-da-thiet-bi-va-offline.mjs (trích: phát hiện lỗ hổng ở client &amp; API sync)</span>
if (ev.eventSeq === this.lastEventSeq + 1) {
  this.applyEvent(ev);
  while (this.pendingBySeq.has(this.lastEventSeq + 1)) { <span class="tok-comment">// Xả holdback buffer nối liền mạch</span>
    const nextEv = this.pendingBySeq.get(this.lastEventSeq + 1);
    this.pendingBySeq.delete(this.lastEventSeq + 1);
    this.applyEvent(nextEv);
  }
} else if (ev.eventSeq &gt; this.lastEventSeq + 1) {
  this.pendingBySeq.set(ev.eventSeq, ev);                <span class="tok-comment">// Phát hiện lỗ hổng! Giữ tạm &amp; gọi HTTP kéo bù</span>
  await this.syncFromServer('c_lab');
}

<span class="tok-comment">// Server GET /v1/conversations/:cid/sync?after_event_seq=...</span>
const missed = conv.last_event_seq - afterEv;
if (missed &gt; DELTA_CAP) {
  const recent = db.prepare(
    'SELECT seq, sender_id AS senderId, body, version, deleted FROM messages WHERE cid=? ORDER BY seq DESC LIMIT ?'
  ).all(cid, SNAPSHOT_WINDOW).reverse();
  return json(200, { mode: 'SNAPSHOT_REQUIRED', missedEvents: missed, lastSeq: conv.last_seq,
    lastEventSeq: conv.last_event_seq, myReadSeq: mem.last_read_seq, recentMessages: recent });
}</code></pre>

<p>Kết quả một lần chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2 cổng <code>127.0.0.1:18740</code>, HTTP cổng <code>127.0.0.1:18741</code>):</p>

<div class="out">=== TEST 1: DONG BO DA THIET BI &amp; CON TRO DA DOC DON DIEU ===
  Sau khi An gui 3 tin: iPhone-Cuong unread=3 | MacBook-Cuong unread=3
  PUT read-cursor(3) -&gt; applied=3 | PUT tre(1) -&gt; van la 3 (khong lui!) | PUT gia mao(999999) -&gt; kep tran 3
  Dong bo huy hieu sang MacBook-Cuong: unread=0 (tu tat huy hieu chua doc!)

=== TEST 2: PHAT HIEN LO HONG (GAP DETECTION) &amp; LAP QUA HTTP ===
  MacBook-Cuong bi rot WS seq 5,6 -&gt; tu phat hien gap va goi HTTP sync 1 lan
  So tin MacBook co: 7/7 | stateHash MacBook=c851c3028235 vs iPhone=c851c3028235 -&gt; KHOP 100%

=== TEST 3: OFFLINE -&gt; ONLINE (SUA/XOA QUA EVENT_SEQ + OUTBOX RETRY) ===
  Delta sync tu event_seq=7: mode=DELTA | nhan 2 su kien (MESSAGE_EDITED@seq=2, MESSAGE_DELETED@seq=4)
  Outbox retry mac_off_1: lan 1 HTTP 201 (seq=8) | lan 2 HTTP 200 (replayed=true, seq=8)
  Outbox gui mac_off_2:   HTTP 201 (seq=9)
  Tin seq=2 tren MacBook: &quot;Nhom minh can do cam bien IoT (DA SUA: tang 3).&quot; (v2)
  Tin seq=4 tren MacBook: deleted=true, body=null (v2 - giu nguyen seq=4!)
  Kiem tra hoi tu 2 thiet bi: MacBook=2ba0c99e8e7c vs iPhone=2ba0c99e8e7c -&gt; HOI TU TUYET DOI!

=== TEST 4: OFFLINE DAI NGAY -&gt; SNAPSHOT FALLBACK (TRANH REPLAY HANG NGHIN TIN) ===
  iPad-Cuong mo lai tu event_seq=0 (bo lo 131 su kien &gt; DELTA_CAP=50):
  - Server tra mode:      SNAPSHOT_REQUIRED
  - Chi tai cua so gan:   20 tin moi nhat (seq 110..129) thay vi 131 su kien!
  - Trang thai iPad sau snapshot: lastSeq=129, lastEventSeq=131, unread=120</div>

<p>Hãy nhìn dòng cuối của Test 3: dù MacBook bị rớt khung <code>5, 6</code>, tắt mạng hoàn toàn, bỏ lỡ một lần sửa ở tin cũ <code>seq=2</code> và một lần xoá ở <code>seq=4</code>, rồi lại gửi trùng tin offline hai lần lúc có mạng, cả <code>MacBook-Cuong</code> lẫn <code>iPhone-Cuong</code> vẫn hội tụ về <strong>đúng cùng một mã băm SHA-256 (<code>2ba0c99e8e7c</code>)</strong>. Còn ở Test 4, khi chiếc iPad cũ tỉnh dậy sau 131 sự kiện bị lỡ, server trả <code>SNAPSHOT_REQUIRED</code> với đúng 20 tin mới nhất (<code>seq 110..129</code>) và tính ra ngay <code>unread = 129 - 9 = 120</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ đồng bộ bằng <code>?after_seq=</code> và xoá cứng tin nhắn bằng lệnh SQL <code>DELETE FROM messages</code>.</strong> Xoá cứng dòng <code>seq = 4</code> gây hai lỗi dây chuyền: (1) thiết bị đã tải <code>seq = 4</code> trước khi offline sẽ không bao giờ biết tin đó đã bị xoá khi gọi <code>?after_seq=7</code>, khiến nội dung nhạy cảm vẫn hiện lồ lộ trên máy người khác; (2) thiết bị mới tải lịch sử thấy <code>3 → 5</code> sẽ tưởng bị rớt tin và kích hoạt vòng lặp phát hiện lỗ hổng! Luôn dùng <strong>xoá bia mộ (tombstone delete)</strong> (giữ nguyên <code>seq</code>, xoá rỗng <code>body</code>, tăng <code>version</code>) và đồng bộ mọi thay đổi qua <strong><code>event_seq</code></strong> đơn điệu.</p></div>

<h3>6. Góc nhìn kẻ xấu, tình huống &quot;Nếu… thì sao?&quot; và bài học từ hệ thống thật</h3>

<h4>Kẻ xấu lợi dụng thứ tự, biên nhận và đồng bộ thế nào — và cách phòng thủ</h4>
<ul>
  <li><strong>Đụng độ / chiếm đoạt khoá idempotency chéo người dùng:</strong> Kẻ xấu đoán chuỗi <code>client_msg_id</code> dễ đoán (vd <code>&quot;msg-100&quot;</code>) của thành viên khác trong nhóm để chặn hoặc ghi đè tin gửi đi của họ. <strong>Cách phòng:</strong> khoanh vùng duy nhất theo <code>(conversation_id, sender_id, client_msg_id)</code> với <code>sender_id</code> lấy từ phiên đăng nhập đã xác thực (không bao giờ lấy từ body!), đồng thời chặn <code>422</code> nếu khác <code>payload_hash</code>.</li>
  <li><strong>Bơm phồng con trỏ đã đọc (<code>seq = 999999999</code>):</strong> Client bị chỉnh sửa gửi <code>seq</code> khổng lồ làm sai lệch phép tính số tin chưa đọc hoặc vô hiệu hoá thông báo tương lai. <strong>Cách phòng:</strong> luôn kẹp trần <code>LEAST(req.seq, conversation.last_seq)</code> phía server (đã chứng minh ở Demo 3 Test 1: <code>999999 → 3</code>).</li>
  <li><strong>Khuếch đại tải đồng bộ / cào toàn bộ lịch sử:</strong> Bot liên tục gọi <code>GET /sync?after_event_seq=0&amp;limit=50000</code> để đốt I/O cơ sở dữ liệu. <strong>Cách phòng:</strong> khống chế chặt cỡ trang (vd <code>limit &lt;= 100</code>), áp rate limit riêng cho endpoint sync (<a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">Bài 5.4</a>), và cắt ngắn các khoảng trống lớn bằng <code>SNAPSHOT_REQUIRED</code>.</li>
  <li><strong>Lỗi IDOR đọc trộm đồng bộ phòng chat khác:</strong> Kẻ xấu đổi <code>conversation_id</code> trên URL <code>GET /v1/conversations/{cid}/sync</code> hoặc <code>PUT .../read-cursor</code> để đọc log sự kiện của nhóm đồ án LabFlow khác. <strong>Cách phòng:</strong> luôn nối bảng / kiểm tra tư cách thành viên <code>conversation_members (conversation_id, auth.userId)</code> ngay trong từng truy vấn gửi, đồng bộ và cập nhật con trỏ — trả <code>403</code> hoặc <code>404</code> nếu không thuộc nhóm.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Chat API commit xong vào CSDL nhưng sập ngay trước khi kịp đẩy lên Redis/WebSocket?</div><div class="lz-nsub">Vì tin nhắn và dòng <code>outbox_events</code> đã commit trong cùng giao dịch, worker outbox chạy nền sẽ đẩy bù chỉ sau vài chục mili-giây. Kể cả khi khung WebSocket mất hẳn, tin tiếp theo tới thiết bị người nhận sẽ kích hoạt phát hiện lỗ hổng (<code>incoming.eventSeq &gt; lastEventSeq + 1</code>) và tự kéo tin thiếu qua HTTP.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một người bấm Gửi trên cả iPhone lẫn MacBook trong đúng cùng một mili-giây?</div><div class="lz-nsub">Khoá dòng của PostgreSQL trên <code>conversations.last_seq</code> tự xếp hàng tuần tự hai giao dịch: một tin nhận <code>seq = N</code>, tin kia nhận <code>seq = N + 1</code>. Cả hai thiết bị nhận lại hai sự kiện đã commit (qua HTTP ACK + self-echo) rồi sắp lại hai bong bóng tạm theo đúng thứ tự chuẩn của server.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu cụm Redis giữ cache idempotency nóng 15 phút bị khởi động lại và mất sạch RAM?</div><div class="lz-nsub">Các gói retry trượt qua Redis và rơi xuống tuyến cuối là chỉ mục <code>UNIQUE (conversation_id, sender_id, client_msg_id)</code> trong PostgreSQL. Độ trễ p99 của các lượt retry nhích nhẹ trong 15 phút cho tới khi cache ấm lại, nhưng <strong>tuyệt đối không phát sinh một tin trùng nào</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu chiếc máy tính bảng tỉnh dậy sau 6 tháng và <code>last_event_seq</code> của nó đã bị dọn khỏi bảng <code>sync_events</code>?</div><div class="lz-nsub">Bạn không cần giữ log <code>sync_events</code> mãi mãi (vd chỉ giữ 7–30 ngày biến đổi delta). Hễ <code>client_event_seq &lt; min_retained_event_seq</code> HOẶC khoảng trống vượt <code>DELTA_CAP</code>, server trả <code>SNAPSHOT_REQUIRED</code> để đặt lại trạng thái cục bộ của thiết bị về cửa sổ mới nhất thật sạch sẽ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một sinh viên ở trong 40–200 nhóm và mở lại app — gọi <code>/conversations/:cid/sync</code> từng phòng sẽ gây bão request chứ?</div><div class="lz-nsub">Đúng vậy! Không bao giờ bắn 40 lệnh sync từng phòng song song lúc mở app. Hãy dùng <strong>đồng bộ inbox hai bước</strong> (một lệnh <code>GET /v1/sync/inbox</code> trả về chỉ các phòng có <code>last_event_seq</code> thay đổi + số chưa đọc, rồi mới kéo delta/snapshot cho phòng đã đổi hoặc khi mở phòng) hoặc <strong>cursor cấp người dùng</strong> (<code>?after_user_event_seq=</code>) để đồng bộ gói gọn trong 1 request.</div></div></div>
</div>

<h4>Đối chiếu từ hệ thống thật và sự cố có nguồn chính thức</h4>
<ul>
  <li><strong>Giao thức Resume của Discord Gateway (<code>Opcode 6 RESUME</code>, <code>Opcode 7 RECONNECT</code>, <code>Opcode 9 INVALID_SESSION</code>, <code>Opcode 2 IDENTIFY</code>):</strong> Theo tài liệu chính thức Discord Gateway API, mọi sự kiện đẩy từ gateway mang số thứ tự tăng đơn điệu <code>s</code> <strong>theo phiên gateway</strong> (tương tự con trỏ luồng sự kiện <code>event_seq</code>, <em>không phải</em> <code>seq</code> hiển thị theo từng phòng chat). Khi rớt mạng ngắn hoặc khi server gửi <code>Opcode 7 RECONNECT</code> yêu cầu nối lại, <strong>client</strong> gửi <code>Opcode 6 RESUME</code> kèm <code>session_id</code> và <code>s</code> cuối cùng để phát lại sự kiện bị lỡ. Nếu phiên đã hết hạn hoặc không resume được nữa, <strong>server</strong> gửi <code>Opcode 9 INVALID_SESSION</code> — rồi sau đó <strong>client</strong> mới gửi <code>Opcode 2 IDENTIFY</code> để khởi tạo phiên mới và nhận toàn bộ ảnh chụp trạng thái (<code>READY</code>). Đó chính là đánh đổi giữa Delta Sync và Snapshot Fallback bạn vừa dựng ở Demo 3.</li>
  <li><strong>Sự cố Slack &quot;2-22-22&quot; (22/02/2022) &amp; 04/01/2021 (hậu kiểm chính thức Slack Engineering):</strong> Trong sự cố <strong>2-22-22</strong>, đợt nâng cấp cuốn chiếu 25% cho Consul agent khiến các node Memcached tạm huỷ và đăng ký lại; tầng điều khiển cache Mcrib thay bằng node dự phòng rỗng và xả cache làm tỉ lệ hit sụt mạnh, kéo theo cơn bão truy vấn quét toàn shard (scatter query cho Group Direct Message) dội vào cụm Vitess/MySQL gây timeout dây chuyền — Slack xử lý bằng cách giới hạn tốc độ (throttle) lưu lượng client boot ở tầng API (minh hoạ trực tiếp cho lý do cần Snapshot Fallback và rate-limit sync). Trong khi đó, sự cố <strong>04/01/2021</strong> có cơ chế khác: sau kỳ nghỉ lễ, lượng lớn client nối lại lúc cache nguội đã làm quá tải mạng nội bộ (AWS Transit Gateways), kéo theo autoscaling co sai và <code>provision-service</code> chạm trần chứ không phải bão truy vấn DB.</li>
  <li><strong>Stripe Idempotency &amp; Amazon Builders&apos; Library (Marc Brooker, 2019):</strong> Blog kỹ thuật chính thức của Stripe nhấn mạnh khoanh vùng khoá idempotency, kiểm khớp tham số khi phát lại và lưu kết quả nguyên tử; còn bài viết của AWS Builders&apos; Library (*Timeouts, retries, and backoff with jitter*) chứng minh vì sao hàng đợi gửi lại (outbox retry) ở client BẮT BUỘC kết hợp idempotency với lùi mũ có trần và rắc nhiễu jitter để không tự tạo bão retry khi mạng hồi phục.</li>
</ul>

<h3>7. Ở công ty làm thế nào?</h3>

<p>Đừng thiết kế cồng kềnh từ ngày đầu, cũng đừng ôm thiết kế ngây thơ quá ngưỡng chịu tải. Bảng dưới đây là lộ trình tiến hoá 3 giai đoạn (khuyến nghị của bài dựa trên con số đo từ Demo 1):</p>

<table>
  <thead>
    <tr>
      <th>Giai đoạn &amp; Quy mô</th>
      <th>Cấp số thứ tự &amp; Idempotency</th>
      <th>Biên nhận &amp; Đồng bộ</th>
      <th>Đánh đổi / Khi nào nâng cấp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Giai đoạn 1 · Trường học / MVP</strong> (vd <code>cuongthai.com</code>, đồ án LabFlow SWP391, &lt; 10k người dùng hoạt động)</td>
      <td>PostgreSQL <code>UPDATE conversations SET last_seq = last_seq + 1</code> + <code>UNIQUE (cid, sender_id, client_msg_id)</code></td>
      <td><code>conversation_members.last_read_seq</code> + API delta sync <code>?after_event_seq=</code> đơn giản</td>
      <td>Vận hành nhàn nhất trên 1 VPS; nâng cấp khi tỉ lệ retry làm nóng DB hoặc lượng tin offline bắt đầu lớn</td>
    </tr>
    <tr>
      <td><strong>Giai đoạn 2 · Tăng trưởng</strong> (10k–500k người dùng, lưu lượng trung bình–cao trải đều nhiều phòng)</td>
      <td>Thêm cache idempotency nóng 15 phút trên Redis + worker Transactional Outbox + kiểm <code>payload_hash</code></td>
      <td>Thêm gom lô biên nhận 1–2 s ở client + tinh chỉnh HOT/autovacuum + cửa sổ lưu <code>sync_events</code> + Snapshot Fallback <code>DELTA_CAP</code> + cắt &quot;Đã xem&quot; cho nhóm lớn</td>
      <td>Phù hợp hầu hết sản phẩm SaaS/trường học mà chưa cần sharding; chỉ nâng cấp khi một phòng cực nóng tiến gần trần khoá dòng ước lượng từ Demo 1 (~500 tx/s ứng với giả định giữ khoá 2,0 ms — đây là ước lượng theo mô hình, không phải số đo cố định)</td>
    </tr>
    <tr>
      <td><strong>Giai đoạn 3 · Quy mô triệu người</strong> (kênh công khai nóng vượt trần ước lượng ~500 tx/s của 1 khoá dòng)</td>
      <td>Phân mảnh phòng chat sang nhiều cụm DB hoặc đưa phòng nóng qua Channel Actor đơn người ghi (mô hình Slack CS / Discord Guild) hoặc ID Snowflake/UUIDv7 không liền mạch (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a>)</td>
      <td>Kho metadata/watermark riêng + cache metadata biên + giới hạn tốc độ boot/sync ở tầng API</td>
      <td>Chi phí vận hành cao (sharding, cân bằng lại, failover actor); chỉ đáng trả giá khi đã đo thấy tranh chấp khoá dòng thật</td>
    </tr>
  </tbody>
</table>

<h4>Design doc, ADR, giám sát chỉ số và di chuyển lược đồ an toàn</h4>
<ul>
  <li><strong>Ghi rõ cam kết thứ tự trong Design Doc &amp; ADR:</strong> Viết thẳng rằng LabFlow Chat đảm bảo <strong>thứ tự toàn phần theo từng cuộc trò chuyện (per-conversation total order)</strong>, KHÔNG cam kết thứ tự toàn cục xuyên giữa Phòng A và Phòng B (nhờ vậy không cần khoá toàn hệ thống — phần lý thuyết đồng hồ Lamport và thứ tự nhân quả sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-2-2-lamport">Hệ thống phân tán — 2.2 Đồng hồ Lamport</a> và <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">8.4 Outbox &amp; CDC</a>).</li>
  <li><strong>Bốn chỉ số production bắt buộc đưa lên dashboard từ ngày đầu:</strong> (1) <code>idempotency_replay_rate</code> (tăng vọt là dấu hiệu mạng di động kém hoặc DB trả ACK chậm); (2) <code>gap_fetch_rate</code> (tăng đột biến báo hiệu rớt khung WebSocket hoặc có lỗi đục lỗ hổng <code>seq</code>!); (3) <code>outbox_publish_lag_ms</code> (đo độ trễ giữa lúc commit DB và lúc đẩy ra WebSocket); và (4) <code>snapshot_fallback_ratio</code> (theo dõi tỉ lệ thiết bị bị vượt trần <code>DELTA_CAP</code>).</li>
  <li><strong>Di chuyển an toàn khi thêm <code>event_seq</code> vào CSDL chat đang chạy:</strong> Tuyệt đối không chạy lệnh viết lại cả bảng gây khoá! Thêm cột <code>event_seq</code> cho phép null và bảng <code>sync_events</code> mới trước, ghi song song (dual-write) cho mọi tin mới và lần sửa mới, đổ bù (backfill) các phòng đang hoạt động theo lô nhỏ, bật <code>/sync?after_event_seq=</code> qua feature flag, và luôn giữ công tắc rollback về <code>?after_seq=</code> cho tới khi độ trễ p99 và kiểm toán hội tụ xanh hẳn.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Tại sao không sắp xếp tin nhắn theo <code>created_at</code> sinh trên backend Node.js, hoặc theo UUIDv7 cho đỡ phải khoá?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Khi chạy nhiều server Node.js sau load balancer, đồng hồ các máy có thể lệch nhau do NTP và trùng mili-giây nên <code>created_at</code> vẫn đảo thứ tự câu hỏi và câu trả lời. Còn UUIDv7/Snowflake tuy tăng theo thời gian nhưng <em>không liền mạch theo từng phòng chat</em> — client nhận hai UUIDv7 cách nhau không biết là có bị rớt khung WebSocket ở giữa hay không. Cấp <code>seq</code> liền mạch (1, 2, 3, …) theo từng phòng chat giải quyết cùng lúc thứ tự chuẩn và phát hiện lỗ hổng trong <code>O(1)</code>.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vậy sao trong bảng <code>messages</code> em vẫn giữ thêm cột <code>msg_id</code> dạng UUIDv7 cạnh <code>seq</code>?&quot; → Làm khoá chính duy nhất toàn cục khi phân mảnh DB, tránh lộ tổng số tin nhắn ra URL bên ngoài, và dễ mở rộng sang kho cột rộng ở Bài 7.3.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &quot;dùng <code>SERIAL</code> / <code>AUTO_INCREMENT</code> của PostgreSQL làm <code>seq</code>&quot; — vừa bị dùng chung giữa các phòng chat, vừa tạo lỗ hổng vĩnh viễn mỗi khi transaction rollback!</li>
    </ul>
  </li>
  <li><strong>[Junior · 1–2 năm] &quot;Sinh viên bấm gửi trong thang máy, server đã lưu DB nhưng rớt mạng trước khi trả <code>201</code> nên app gửi lại. Làm sao vừa không tạo tin trùng vừa không đốt mất số <code>seq</code>?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Client sinh sẵn <code>client_msg_id</code> (UUIDv7) một lần và giữ nguyên qua mọi lần gửi lại. Server kiểm tra tầng cache nóng Redis 15 phút trước; nếu trượt, bên trong giao dịch DB phải kiểm tra <code>UNIQUE (conversation_id, sender_id, client_msg_id)</code> <em>trước</em> khi tăng <code>conversations.last_seq</code>. Trùng khoá + khớp <code>payload_hash</code> thì trả <code>200 Replayed</code> cùng <code>seq</code> cũ; trùng khoá nhưng khác nội dung thì chặn <code>422</code>.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Vì sao phải kẹp thêm <code>sender_id</code> vào khoá duy nhất, và nếu Redis sập thì sao?&quot; → Có <code>sender_id</code> để chặn đụng độ hoặc giả mạo khoá giữa hai người trong cùng phòng; Redis sập thì rơi xuống tuyến cuối là chỉ mục <code>UNIQUE</code> trong PostgreSQL nên không bao giờ trùng tin. (Về idempotency cho tiền và đối soát, xem <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a> và sẽ học kỹ hơn ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-2-idempotency-key">Hệ thống phân tán — 9.2</a>.)</li>
      <li><em>Lỗi hay gặp:</em> Chỉ lưu idempotency key trong Redis suốt 24 giờ mà bỏ <code>UNIQUE</code> ở CSDL (vừa tốn hàng trăm GiB RAM vừa mất chống trùng khi Redis khởi động lại!).</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 năm] &quot;Thiết kế tính năng Đã nhận / Đã xem và số tin chưa đọc cho cả chat 1-1 lẫn nhóm 500 người mà không làm nổ database.&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Tuyệt đối không tạo một dòng biên nhận cho mỗi cặp <code>(tin nhắn, thành viên)</code> vì sẽ phình hàng tỉ dòng mỗi ngày. Lưu hai con trỏ watermark đơn điệu trên từng thành viên (<code>last_delivered_seq</code>, <code>last_read_seq</code>), cập nhật bằng <code>GREATEST(..., LEAST(req_seq, conv.last_seq))</code> để gói đến muộn không kéo lùi con trỏ và client giả mạo không đẩy vượt <code>last_seq</code>. Gom lô (debounce) lệnh báo đã đọc 1–2 giây ở client, tự nâng <code>last_read_seq</code> của người gửi khi gửi tin, tính <code>unread = GREATEST(0, last_seq - last_read_seq)</code> trong <code>O(1)</code>, và tắt phát tán &quot;Đã xem bởi từng người&quot; khi nhóm vượt ngưỡng (vd 50 thành viên).</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Đọc trên iPhone xong làm sao tắt chấm đỏ trên MacBook ngay lập tức?&quot; → Sau khi commit <code>last_read_seq</code>, server đẩy sự kiện <code>READ_SYNC</code> tới các thiết bị còn lại của chính người đó qua bảng phiên Session Registry của Bài 7.1.</li>
      <li><em>Lỗi hay gặp:</em> Đếm tin chưa đọc bằng <code>SELECT COUNT(*) FROM messages WHERE seq &gt; last_read_seq</code> mỗi lần mở danh sách chat thay vì lưu <code>conversations.last_seq</code> rồi trừ trong <code>O(1)</code>.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] &quot;Một chiếc laptop gập máy 2 tuần mới mở lại. Trong lúc đó có 20.000 tin mới, 30 tin cũ bị sửa và 10 tin bị xoá. Hãy trình bày giao thức đồng bộ cụ thể.&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Hệ thống duy trì thêm số thứ tự biến đổi <code>event_seq</code> song song với <code>seq</code> hiển thị, và xoá tin dạng bia mộ (tombstone) có tăng <code>version</code> để giữ dãy <code>seq</code> liền mạch. Khi laptop nối lại gửi <code>after_event_seq</code>, server thấy <code>missed &gt; DELTA_CAP</code> (vd 500) nên trả về <code>mode: &quot;SNAPSHOT_REQUIRED&quot;</code> gồm danh sách tóm tắt các phòng, số chưa đọc và 20–50 tin mới nhất của phòng đang mở (tránh ~400 lượt phân trang delta ở cỡ trang 50 tin — tương tự Demo 1 Phần D với 35.000 tin / 50 tin mỗi trang = 700 request — giúp bảo vệ CSDL). Tin cũ hơn tải lười bằng <code>?before_seq=</code> khi cuộn lên. Nếu chỉ offline ngắn (<code>&lt;= DELTA_CAP</code>), Delta Sync trả đủ cả tin mới, lần sửa và bia mộ xoá rồi client mới xả outbox cục bộ.</li>
      <li><em>Câu hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu một kênh thông báo toàn trường của LabFlow đột ngột đạt 1.500 tin/giây làm tắc khoá dòng PostgreSQL trên <code>conversations.last_seq</code> thì xử lý thế nào?&quot; → Chuyển phòng cực nóng sang mô hình Channel Actor đơn người ghi trên RAM (phân vùng theo <code>conversation_id</code>) gom lô ghi DB, hoặc bỏ <code>seq</code> liền mạch ở kênh đó để dùng Snowflake/UUIDv7 kèm đồng bộ cursor.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất &quot;cứ lặp gọi <code>?after_seq=</code> từng trang tới khi hết&quot; — vừa sót sạch các tin cũ bị sửa/xoá, vừa tự tạo cơn bão DDoS vào chính CSDL khi nhiều máy online lại cùng lúc!</li>
    </ul>
  </li>
</ol>

<h3>9. Chạy thử từng bước trên máy bạn</h3>

<p>Yêu cầu: <strong>Node.js 22.13+</strong> (để dùng <code>node:sqlite</code> có sẵn không cần cờ; bài được đo trên Node v26.8.1) và <strong><code>redis-server</code></strong> nằm trên PATH cho Demo 3 (gói <code>ioredis</code> đã có sẵn trong thư mục làm việc). Đứng ở thư mục gốc của khoá và gõ lần lượt:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Bảng tính ước lượng: trần khoá dòng, khuếch đại biên nhận, RAM idempotency, đồng bộ offline &amp; chi phí</span>
node chay/sysd-7-2-thu-tu/01-uoc-luong-thu-tu-va-dong-bo.mjs

<span class="tok-comment"># 2. Chứng minh thật trên node:sqlite: bẫy lỗ hổng seq vs. giao dịch nguyên tử + scoped idempotency + outbox</span>
node chay/sysd-7-2-thu-tu/02-thu-tu-va-idempotency-sqlite.mjs

<span class="tok-comment"># 3. Máy chủ đồng bộ đa thiết bị chạy thật (tự bật Redis tạm cổng 18740 + HTTP cổng 18741 rồi tự tắt)</span>
node chay/sysd-7-2-thu-tu/03-dong-bo-da-thiet-bi-va-offline.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Ép tải trần khoá dòng &amp; biên nhận:</strong> Chạy lại <code>chay/sysd-7-2-thu-tu/01-uoc-luong-thu-tu-va-dong-bo.mjs</code> với <code>PEAK_MSG_PER_SEC=250000 HOT_CONV_MSG_PER_SEC=350 DB_TX_LOCK_MS=2.5</code>. Quan sát trần khoá dòng tụt từ <code>500 tx/s</code> xuống <code>400 tx/s</code> (đưa phòng <code>350 tin/s</code> lên <code>87,5%</code> — đã vào vùng nguy hiểm quá tải!) và mô hình Watermark giảm lượng ghi DB đỉnh xuống <code>66,7×</code>.</li>
  <li><strong>Nhân đôi bão gửi lại trên SQLite:</strong> Chạy <code>TOTAL_MESSAGES=100 RETRY_RATE_EVERY=2 node chay/sysd-7-2-thu-tu/02-thu-tu-va-idempotency-sqlite.mjs</code>. Xác nhận cả <code>100</code> lần retry đều phát lại <code>HTTP 200</code>, tổng tin lưu giữ nguyên <code>101</code> (100 tin + 1 tin kiểm thử khác <code>sender_id</code>), bảng <code>outbox_events</code> khớp đúng <code>101</code>, và số lỗ hổng <code>seq</code> vẫn bằng <code>0</code>.</li>
  <li><strong>Đổi ngưỡng chuyển Snapshot Fallback:</strong> Chạy <code>DELTA_CAP=200 SNAPSHOT_WINDOW=20 node chay/sysd-7-2-thu-tu/03-dong-bo-da-thiet-bi-va-offline.mjs</code>. Quan sát Test 4 đổi từ <code>SNAPSHOT_REQUIRED</code> sang <code>DELTA</code> (tải đủ <code>131</code> sự kiện thay vì <code>20</code> tin mới nhất) — sau đó hạ xuống <code>DELTA_CAP=30</code> để thấy Snapshot Fallback kích hoạt sớm hơn.</li>
  <li><strong>Câu hỏi tự kiểm thiết kế:</strong> Giả sử đồng đội đề xuất bỏ cột <code>event_seq</code> và thay bằng cột thời gian <code>updated_at</code> trên bảng <code>messages</code> để client offline gọi <code>GET /messages?updated_after=2026-12-07T04:00:00Z</code>. Vì sao cách này vẫn có thể bỏ sót lần sửa tin khi nhiều app server ghi đồng thời? <em>(Gợi ý: hãy nghĩ tới độ trễ commit của giao dịch song song kết hợp độ lệch đồng hồ NTP giữa hai server — một truy vấn sync chạy sau có thể quét vượt qua một giao dịch commit chậm nhưng mang <code>updated_at</code> sớm hơn, trong khi <code>event_seq</code> cấp tuần tự trong khoá commit không bao giờ bỏ sót!)</em></li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 script thoát với mã <code>0</code>, Demo 2 in ra <code>Lo hong (gaps): 0</code> và <code>HTTP 422 IDEMPOTENCY_PAYLOAD_MISMATCH</code>, Demo 3 in <code>HOI TU TUYET DOI!</code> với hai mã băm SHA-256 giống hệt nhau trên iPhone và MacBook, và bạn tự giải thích được vì sao <code>event_seq</code> thắng <code>updated_at</code> khi đồng bộ sửa/xoá offline.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Per-conversation <code>seq</code> (số thứ tự theo phòng)</span><span class="v">Số nguyên tăng liền mạch (1, 2, 3, …) được cấp nguyên tử riêng cho từng cuộc trò chuyện để mọi thiết bị xếp đúng một thứ tự và phát hiện rớt tin trong O(1).</span></div>
  <div class="kv"><span class="k">Scoped Idempotency Key (khoá chống trùng theo phạm vi)</span><span class="v">Ràng buộc duy nhất trên <code>(conversation_id, sender_id, client_msg_id)</code> kèm kiểm băm nội dung để gói gửi lại phát đúng tin cũ mà không đụng độ chéo người dùng hay đốt số <code>seq</code>.</span></div>
  <div class="kv"><span class="k">Monotonic Watermark (con trỏ mốc đơn điệu)</span><span class="v">Mốc <code>seq</code> cao nhất mỗi thành viên đã nhận/đã đọc (<code>last_delivered_seq</code>, <code>last_read_seq</code>), cập nhật bằng <code>GREATEST</code> để chỉ đi tới và tính số chưa đọc trong O(1).</span></div>
  <div class="kv"><span class="k">Holdback Buffer &amp; Gap Detection (đệm giữ tạm &amp; phát hiện lỗ hổng)</span><span class="v">Cơ chế phía client giữ tạm khung tin nhảy cóc (<code>event_seq &gt; last_event_seq + 1</code>) và gọi HTTP kéo bù các sự kiện bị lỡ trước khi đẩy mốc cục bộ lên.</span></div>
  <div class="kv"><span class="k"><code>event_seq</code> (số thứ tự biến đổi đồng bộ)</span><span class="v">Bộ đếm tăng đơn điệu theo từng phòng cho mọi thao tác tạo, sửa và xoá tin, giúp thiết bị offline bắt kịp cả thay đổi trên những tin cũ.</span></div>
  <div class="kv"><span class="k">Tombstone Delete (xoá bia mộ)</span><span class="v">Đánh dấu <code>deleted = true</code>, xoá rỗng <code>body</code> và tăng <code>version</code> thay vì xoá cứng dòng, giữ dãy <code>seq</code> liền mạch và đồng bộ lệnh xoá sang thiết bị offline.</span></div>
  <div class="kv"><span class="k">Delta Sync vs. Snapshot Fallback (đồng bộ chênh lệch vs. ảnh chụp nhanh)</span><span class="v">Kéo đủ từng sự kiện bị lỡ khi offline ngắn (<code>&lt;= DELTA_CAP</code>), nhưng chuyển sang tải cửa sổ tin gần nhất khi offline dài ngày để bảo vệ CSDL.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Không bao giờ sắp chat nhiều server theo đồng hồ client hay server — và nhớ UUIDv7/Snowflake không phát hiện được lỗ hổng:</strong> Chỉ số <code>seq</code> liền mạch theo từng cuộc trò chuyện cấp <em>bên trong</em> giao dịch commit mới vừa chuẩn thứ tự, vừa phát hiện rớt tin trong <code>O(1)</code> mà không tạo lỗ hổng vĩnh viễn.</li>
  <li><strong>Nắm rõ trần khoá dòng trước khi chạm trần:</strong> Câu lệnh <code>UPDATE conversations SET last_seq = last_seq + 1</code> nhàn nhã ở phòng thường (<code>0,50 tin/s</code>), nhưng chạm trần ước lượng ~<code>500 tx/s</code> (ứng với giả định giữ khoá DB <code>2,0 ms</code> ở Demo 1) ở một kênh cực nóng — lúc đó phải chuyển sang Channel Actor đơn người ghi hoặc Snowflake + đồng bộ cursor.</li>
  <li><strong>Idempotency hai tầng theo phạm vi rẻ hơn 96× so với nhồi hết vào Redis:</strong> Giữ cửa sổ nóng 15 phút trên Redis (~<code>3,22 GiB</code> thay vì <code>309 GiB</code> cho 24 giờ), chặn tuyến cuối bằng <code>UNIQUE (conversation_id, sender_id, client_msg_id)</code> + <code>payload_hash</code> trong DB <em>trước</em> khi tăng <code>seq</code> (bắt <code>SQLSTATE 23505</code> khi retry song song hoặc giữ chỗ bằng <code>ON CONFLICT DO NOTHING</code>), và ghi Transactional Outbox cùng giao dịch.</li>
  <li><strong>Dùng con trỏ watermark đơn điệu cho biên nhận, không lập bảng biên nhận theo từng tin:</strong> Tách riêng hai câu lệnh <code>delivered_ack</code> và <code>read-cursor</code> dùng <code>GREATEST(..., LEAST(req_seq, last_seq))</code> giúp giảm <code>26,7×</code> lệnh ghi DB (với giả định <code>30.000</code> người đang đọc/s gom lô <code>2 s</code> → <code>15.000 UPDATE/s</code>) và tạo <strong>0 dòng mới/ngày</strong> (xoá sổ <code>0,75 TiB/ngày</code> dòng biên nhận mới) — nhưng vẫn có MVCC UPDATE churn nên cần PostgreSQL HOT update (không đánh index cột con trỏ, <code>fillfactor</code> 70–80) và autovacuum tích cực, đồng thời nhớ tự đẩy mốc cho chính người gửi.</li>
  <li><strong>Đồng bộ sửa/xoá bằng <code>event_seq</code> và bia mộ (tombstone):</strong> Chỉ gọi <code>?after_seq=</code> sẽ bỏ sót mọi tin cũ bị sửa hay xoá lúc offline; đưa tạo/sửa/xoá có phiên bản lên <code>event_seq</code> đảm bảo hội tụ trạng thái 100% giữa iPhone và MacBook.</li>
  <li><strong>Luôn chặn tải phục hồi offline bằng ngưỡng <code>DELTA_CAP</code> và Snapshot Fallback:</strong> Offline ngắn kéo delta (<code>5,9 KiB</code>), còn offline dài ngày cắt sang ảnh chụp nhanh + cửa sổ tin gần nhất (<code>23,2 KiB</code> thay vì <code>10,01 MiB</code> / 700 request — nhẹ hơn <code>441×</code>) và chỉ tải tin cũ hơn khi người dùng cuộn lên.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền bỉ và dễ đoán với Idempotency</span><span class="lc-sub">Tài liệu kỹ thuật chính thức của Stripe về khoanh vùng idempotency key, xử lý xung đột khi request đang chạy, kiểm khớp tham số và lưu kết quả phát lại nguyên tử.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Khoá tường minh và khoá mức dòng (Row-Level Locks)</span><span class="lc-sub">Tài liệu chính thức giải thích cơ chế khoá dòng độc quyền tuần tự hoá câu lệnh <code>UPDATE ... RETURNING</code> trên đúng một phòng chat mà không chặn các phòng khác.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library — Timeouts, retries, and backoff with jitter</span><span class="lc-sub">Bài viết kinh điển của Marc Brooker phân tích vì sao hàng đợi gửi lại (outbox retry) cần đi đôi với idempotency, lùi mũ có trần và rắc nhiễu jitter để tránh bão retry.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation — Pub/Sub, Streams và mô hình Cache</span><span class="lc-sub">Tài liệu chính thức cho tầng cache idempotency nóng TTL ngắn, kênh đẩy đa thiết bị thời gian thực và đánh đổi độ bền của Redis Streams.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — Storing billions of messages|||7.3 — Lưu hàng tỉ tin nhắn",
      slug: "sysd-7-3-luu-tru",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế kho lưu trữ hàng tỉ tin nhắn chat: phân mảnh theo (channel_id, bucket), bài học tiến hoá MongoDB → Cassandra → ScyllaDB của Discord và phân tầng nóng–lạnh sang Cloudflare R2.",
      content: `
${G07_3}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Case study: chat and presence</span>
<h2>Storing billions of messages: conversation-bucket sharding, Discord&apos;s MongoDB → Cassandra → ScyllaDB evolution, and tiered cold archival</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a>, you kept 2,800,000 live WebSocket connections healthy across gateways, and in <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a>, you made message ordering, scoped idempotency, and multi-device sync airtight at <code>100,000 msg/s</code> peak (<code>30,000 msg/s</code> average). Now comes the gravity problem that hits every chat platform after year one: <strong>chat history only grows</strong>. People rarely delete old conversations, yet they expect to scroll back two years in under a second without your NVMe database bill climbing past half a million dollars a month. In this lesson, you will size 5-year storage and partition explosions, prove why sharding by <code>(channel_id, bucket)</code> eliminates scatter-gather across 4 real <code>node:sqlite</code> shards, dissect Discord&apos;s real-world journey from MongoDB to Cassandra to ScyllaDB + Rust request coalescing, and build a working Hot (NVMe) → Cold (Cloudflare R2 <code>.ndjson.gz</code>) archival pipeline with transparent scroll-back and immutable-archive delete overlays.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-9-3-sharding">API &amp; System Design — 9.4 IDs, pagination &amp; filters that survive sharding</a>, <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage — 2.1 Zero egress: R2 pricing</a>, and <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-5-phien-ban-vong-doi">Cloud AWS — 2.5 Versioning, lifecycle &amp; storage classes</a>: why cursor pagination beats offset across shards, how UUIDv7 keeps B-tree indexes tighter than UUIDv4, and the basic economics of zero-egress R2 and lifecycle rules. We will <strong>not</strong> repeat those benchmarks or basic S3/R2 definitions here — instead, this lesson focuses exclusively on <strong>billion-to-trillion-message chat storage architecture</strong>: time-bucketed conversation partition keys, cross-bucket backward pagination, tombstone storms, Discord&apos;s official 2017 &amp; 2023 architecture transitions, request coalescing under viral channel reads, and Verify-before-Delete Hot/Cold archival with GDPR tombstone overlays.</p></div>

<p>This lesson builds directly on <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Lesson 2.5 (Sharding &amp; cells)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Lesson 3.1 (Choosing a database)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Lesson 3.4 (Object storage)</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2 (Ordering &amp; sync)</a>. Within Chapter 7, this lesson owns <strong>durable multi-year message persistence</strong>; online presence, typing indicators, and large-group fan-out follow in <a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Lesson 7.4</a>.</p>

<h3>1. Why chat storage breaks differently from ordinary CRUD: filing cabinets, desk vs. basement, and the 3-tier ladder</h3>

<p>Most web backends (e-commerce orders, user profiles, course catalogs) are <strong>read-heavy</strong> and <strong>update-heavy</strong> on a modest number of rows. Chat storage has the exact opposite physics:</p>

<ul>
  <li><strong>Append-heavy, write-intensive stream:</strong> Every single sentence typed in a group chat is a permanent row insert. At <code>30,000 msg/s</code> average, your storage engine absorbs <strong>2.592 billion new rows every single day</strong> — nearly <code>4.73 trillion</code> rows in 5 years.</li>
  <li><strong>Extreme access skew by age (Recency Bias):</strong> Almost all reads hit the <strong>newest 50–100 messages</strong> of active channels (when opening the app or receiving a push notification). Messages older than 90 days sit untouched almost all the time — yet paying enterprise NVMe prices for 5 years of frozen history wastes more than 90% of your storage budget.</li>
  <li><strong>Extreme access skew by channel (Hot Partitions):</strong> A 1-1 chat between two students sends 50 messages/day; a massive public announcement or gaming community channel can send <code>500,000+</code> messages/day and get opened simultaneously by tens of thousands of readers when an admin posts <code>@everyone</code>.</li>
  <li><strong>Strictly scoped range queries:</strong> Users almost never ask for &quot;all messages sent by user X across the entire planet&quot; on the hot path. Overwhelmingly, the core query is: <em>&quot;Give me the 50 messages in <code>channel_id = C</code> immediately before <code>message_id = M</code>, sorted newest-first.&quot;</em></li>
</ul>

<p><strong>Everyday analogies to lock in the core idea:</strong></p>
<ul>
  <li><strong>Two-part filing — by club AND by 10-day folder:</strong> Picture letters for 10,000 student clubs stored across 4 rooms. Filing by global serial number forces runners into <em>all 4 rooms</em> every time you open one chat; stuffing 5 years of one club into a single binder eventually collapses the shelf. Grouping each club into neat <strong>10-day folders</strong> (<code>(channel_id, bucket)</code> — detailed in Section 3) keeps every recent open fast and every folder bounded.</li>
  <li><strong>Hot/Cold storage — office desk vs. basement warehouse:</strong> Keep the last 90 days on your fast desk (NVMe database). Once older folders freeze past 90 days, pack them into compressed warehouse boxes on Cloudflare R2, record where they sit in <code>archive_manifests</code>, and pull a box onto a temporary side table (Cold LRU Cache) only when someone scrolls back years.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Stateless Chat API</span><span class="lz-v">Authenticates membership, enforces rate limits (stricter limits on deep cold history), and sends <code>(channel_id, before_id, limit)</code> requests downstream without knowing which shard or tier holds the bucket.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Data Service (Request Coalescing + Cold LRU Cache)</span><span class="lz-v">A dedicated service tier (like Discord&apos;s Rust Data Services) that merges concurrent identical reads into a single DB query (single-flight), computes <code>bucket</code> from Snowflake/UUIDv7 IDs, and caches recently decompressed cold archive blocks in RAM.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Hot Tier (NVMe Sharded DB / Wide-Column · 90 days)</span><span class="lz-v">Stores active &amp; recent buckets keyed by <code>((channel_id, bucket), message_id DESC)</code> alongside compact metadata tables: <code>archive_manifests</code> (where each frozen bucket lives) and <code>cold_tombstones</code> (deletes/GDPR masks for archived messages).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Cold Tier (Cloudflare R2 / S3 · Years 1–5+)</span><span class="lz-v">Immutable, compressed <code>.ndjson.gz</code> (or Parquet) bucket blocks verified by SHA-256 checksums, costing a fraction of NVMe with zero egress fees on Cloudflare R2 when users scroll back years.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world connection (<code>cuongthai.com</code> &amp; LabFlow):</strong> Never let Discord&apos;s 72-node ScyllaDB blog post trick you into over-engineering on day one! On <code>cuongthai.com</code>&apos;s single <strong>6 GB RAM VPS</strong> (PostgreSQL + Prisma + Redis + Cloudflare R2), even at <code>2 msg/s</code> average (<code>172,800</code> messages/day), 5 full years of chat is only <code>0.11 TB</code> raw (<code>0.25 TB</code> replicated) — which fits comfortably in a single PostgreSQL instance partitioned by month (<code>PARTITION BY RANGE</code>). Meanwhile, remember the real <strong>18/08/2026</strong> incident on <code>cuongthai.com</code> when VPS disk dropped to <strong>1.8 GB</strong> and crashed a deploy with <code>no space left on device</code>: even at small scale, unbounded log/message tables on the same VPS disk as PostgreSQL will eventually fill your volume unless you partition and ship old chunks to Cloudflare R2 (which charges <code>$0</code> egress).</p></div>

<h3>2. Numbers first: 5-year message volume, partition explosion, and All-NVMe vs. Tiered R2 cost</h3>

<p>Before choosing a database engine or bucket size, put hard numbers on the table. Demo 1 (<code>chay/sysd-7-3-luu-tru/01-uoc-luong-luu-tru-5-nam.mjs</code>) models three real-world tiers — <code>cuongthai.com</code>, <code>LabFlow 50 Universities</code>, and <code>LabFlow Chat Global</code> (continuing Lesson 7.2&apos;s <code>30,000 msg/s</code> average) — plus partition sizing across 4 bucket windows and a 5-year All-NVMe vs. Hot+Cold cost comparison. Every assumption is an environment variable you can override:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-3-luu-tru/01-uoc-luong-luu-tru-5-nam.mjs (excerpt: 5-year sizing &amp; tiered cost model)</span>
const AVG_MSG_PER_SEC = Number(process.env.AVG_MSG_PER_SEC ?? 30_000);
const MSG_BYTES = Number(process.env.MSG_BYTES ?? 350);                 <span class="tok-comment">// text + metadata + headers</span>
const YEARS = Number(process.env.YEARS ?? 5);
const RF = Number(process.env.RF ?? 3);                                 <span class="tok-comment">// Replication Factor 3</span>
const HOT_COMPRESS = Number(process.env.HOT_COMPRESS ?? 0.55);          <span class="tok-comment">// LZ4/Zstd on NVMe</span>
const COMPACTION_HEADROOM = Number(process.env.COMPACTION_HEADROOM ?? 1.4);
const HOT_DAYS = Number(process.env.HOT_DAYS ?? 90);
const COLD_COMPRESS = Number(process.env.COLD_COMPRESS ?? 0.25);        <span class="tok-comment">// Batched gzip/zstd (~4:1)</span>
const NVME_USD_PER_TB_MO = Number(process.env.NVME_USD_PER_TB_MO ?? 150);
const R2_USD_PER_TB_MO = Number(process.env.R2_USD_PER_TB_MO ?? 15);    <span class="tok-comment">// $0.015/GB-mo, $0 egress</span>
const S3_USD_PER_TB_MO = Number(process.env.S3_USD_PER_TB_MO ?? 23);    <span class="tok-comment">// $0.023/GB-mo</span>
const S3_EGRESS_USD_PER_TB = Number(process.env.S3_EGRESS_USD_PER_TB ?? 90);</code></pre>

<p>Output measured on the authoring machine (macOS arm64, Node v26.8.1 — all inputs in Part A–C are explicit back-of-the-envelope modeling assumptions you can customize):</p>

<div class="out">=== PHAN A: QUY MO TIN NHAN 5 NAM THEO 3 CAP HE THONG ===
Gia dinh chung: 350 B/tin tho | 5 nam (1825 ngay) | RF=3 | nen NVMe=0.55x | du phong compaction=1.4x
He thong                                 | Tin/ngay        | Tong tin 5 nam     | Tho 5 nam   | NVMe 5 nam (RF3) | Khuyen nghi
-----------------------------------------+-----------------+--------------------+-------------+------------------+-----------------------------
cuongthai.com (cong dong nho)            |         172,800 |            0.32 ti |     0.11 TB |          0.25 TB | 1 PostgreSQL + PARTITION RANGE
LabFlow 50 truong dai hoc                |       8,640,000 |           15.77 ti |     5.52 TB |         12.75 TB | PG Partition + R2 archive lanh
LabFlow Chat quy mo toan cau (mac dinh)  |   2,592,000,000 |      4.73 nghin ti | 1,655.64 TB |      3,824.53 TB | Wide-Column + 10-day bucket + R2

=== PHAN B: PHINH PHAN VUNG (UNBOUNDED vs TIME BUCKET) ===
Nguong an toan moi partition Wide-Column: &lt;= 100 MB | Kich thuoc 1 tin tho: 350 B

-- Chat 1-1 binh thuong (50 tin/ngay) --
  Khong bucket (5 nam)       |       91,250 dong |      31.94 MB | AN TOAN
  Bucket 30 ngay             |        1,500 dong |       0.53 MB | AN TOAN
  Bucket 10 ngay (Discord)   |          500 dong |       0.18 MB | AN TOAN
  Bucket 1 ngay              |           50 dong |       0.02 MB | AN TOAN

-- Nhom do an LabFlow (50 SV) (5,000 tin/ngay) --
  Khong bucket (5 nam)       |    9,125,000 dong |   3,193.75 MB | VUOT NGUONG (31.9x)
  Bucket 30 ngay             |      150,000 dong |      52.50 MB | AN TOAN
  Bucket 10 ngay (Discord)   |       50,000 dong |      17.50 MB | AN TOAN
  Bucket 1 ngay              |        5,000 dong |       1.75 MB | AN TOAN

-- Kenh cong khai cuc nong (Mega) (500,000 tin/ngay) --
  Khong bucket (5 nam)       |  912,500,000 dong | 319,375.00 MB | VUOT NGUONG (3,193.8x)
  Bucket 30 ngay             |   15,000,000 dong |   5,250.00 MB | VUOT NGUONG (52.5x)
  Bucket 10 ngay (Discord)   |    5,000,000 dong |   1,750.00 MB | VUOT NGUONG (17.5x)
  Bucket 1 ngay              |      500,000 dong |     175.00 MB | VUOT NGUONG (1.8x)

=== PHAN C: CHI PHI 5 NAM — ALL-NVME vs TANG NONG (90 NGAY) + KHO LANH ===
Gia dinh mo hinh: 30,000 msg/s | NVMe $150/TB-thang | R2 $15/TB-thang ($0 egress) | S3 $23/TB-thang + $90/TB egress | doc lanh 40 TB/thang
  - Tong du lieu tho 5 nam:              1,655.6 TB (4.73 nghin ti tin)
  - All-NVMe (100% nong tren cum DB):    3,824.5 TB NVMe -&gt; $573,679/thang ($6,884,151/nam)
  - Tang nong (90 ngay = 4.93%):       188.6 TB NVMe -&gt; $28,291/thang
  - Tang lanh (1735 ngay = 95.07%):   1,574.0 TB tho -&gt; nen 0.25x con 393.5 TB
      + Dung Cloudflare R2 ($0 egress):  $5,902/thang -&gt; TONG $34,194/thang
      + Dung AWS S3 Standard (+ egress): $12,650/thang -&gt; TONG $40,941/thang
=&gt; Phan tang NVMe (90d) + R2 tiet kiem $539,486/thang (94.0%, re hon 16.8x so voi All-NVMe)!
=&gt; Rieng phi egress + gia luu tru: R2 re hon S3 Standard $6,748/thang ($80,976/nam) cho tang lanh.</div>

<div class="callout warn"><p><strong>Reading the assumptions honestly — and where naive 1-file-per-bucket breaks at global scale:</strong> Part C uses illustrative unit prices (<code>$150/TB-mo</code> blended NVMe + DB compute share, <code>$15/TB-mo</code> Cloudflare R2 Standard with <code>$0</code> egress, <code>$23/TB-mo</code> AWS S3 Standard + <code>$90/TB</code> egress, <code>4:1</code> cold compression, and excludes Class A/B request charges). <strong>Crucial caveat:</strong> storing <em>one R2 object per <code>(channel_id, bucket)</code></em> does <strong>not</strong> hold at global scale! At <code>2.592B msg/day</code> (<code>25.92B</code> messages per 10-day window), if an average active 1-1 chat sends ~500 messages per 10-day bucket (Demo 1 Part B), naive 1-object-per-bucket generates <strong>~51.8 million objects every 10 days</strong> (<strong>~155 million PUTs/month</strong>, or <strong>~9.5 billion small objects over 5 years</strong> — tens of billions with even more quiet channels). At Cloudflare R2 Standard&apos;s current Class A rate (<code>$4.50 per million PUTs</code> after 1M free/month), ongoing archival alone adds <strong>~$695/month</strong> (<strong>~$42,500+</strong> over 5 years, and far more under GDPR rewrites). Worse, compressing tiny 500-row (~175 KB) 1-1 blocks individually yields far worse than <code>4:1</code> (often ~1.5×–2.5×). To actually achieve <code>~4:1</code> compression and near-zero PUT fees at global scale, production pipelines <strong>pack many channels per time window into large 64–256 MB Parquet or block-compressed NDJSON bundles</strong> sorted by <code>(channel_id, message_id)</code> with a byte-range index in <code>archive_manifests</code> (turning 9.5 billion objects into <strong>~3.1 million</strong> 128 MB bundles — ~51,000 PUTs/month, inside R2&apos;s 1M free Class A tier!). Even after adjusting for exact unit prices, the <strong>order of magnitude</strong> holds: keeping 95% of 5-year history on hot replicated NVMe costs roughly <strong>16–17× more</strong> than keeping 90 days hot and shipping packed cold blocks to object storage.</p></div>

<p>Look closely at three engineering conclusions hidden in those numbers:</p>
<ol>
  <li><strong>Graduation is gradual, not binary:</strong> <code>cuongthai.com</code> (<code>0.25 TB</code>) belongs on 1 PostgreSQL server; <code>LabFlow 50 Universities</code> (<code>15.77 billion</code> messages, <code>12.75 TB</code> all-NVMe) only holds <code>~0.63 TB</code> for its hot 90 days — meaning <strong>PostgreSQL + monthly partitions + R2 cold archival</strong> handles 50 universities without ever adopting Cassandra/ScyllaDB! As an <em>unverified, workload-dependent rule of thumb</em> (actual limits depend heavily on hardware, indexes, and row width), a single well-tuned PostgreSQL primary comfortably absorbs <strong>a few thousand sustained writes/s</strong> and <strong>a few TB of hot NVMe data</strong>; only when sustained writes climb into the tens of thousands of msg/s or the hot tier reaches tens of TB across many shards does a Wide-Column cluster justify its operational complexity.</li>
  <li><strong>Unbounded partitions always explode eventually:</strong> Even an ordinary 50-student LabFlow group (<code>5,000 msg/day</code>) grows to <code>3,193.75 MB</code> (<code>31.9×</code> over Cassandra&apos;s ~100 MB comfort ceiling) if you omit a time bucket. A <strong>10-day bucket</strong> brings it cleanly down to <code>17.50 MB</code>!</li>
  <li><strong>No single static bucket size solves extreme Mega Channels:</strong> Notice the last block of Part B — a viral <code>500,000 msg/day</code> channel still reaches <code>1,750 MB</code> in a 10-day bucket and <code>175 MB</code> in a 1-day bucket. That is why hyperscale systems combine fixed buckets for normal channels with <strong>dynamic sub-bucketing</strong> (or a shorter 1-day/hourly bucket override recorded in channel metadata) plus <strong>Request Coalescing</strong> in front of the cluster.</li>
</ol>

<h3>3. Sharding by conversation and time bucket: partition keys, clustering order, and cross-bucket pagination</h3>

<p>When a single database node can no longer hold the hot write rate or working set, you must pick a <strong>shard key / partition key</strong>. As you saw in <a href="/courses/api-design/learn?lessonSlug=api-9-3-sharding">API Design 9.4</a> and <a href="/courses/mongodb/learn?lessonSlug=mgo-7-5-shard-key">MongoDB 7.5 (Choosing a shard key)</a>, a bad shard key turns every normal scroll into a cluster-wide disaster:</p>

<table>
  <thead>
    <tr>
      <th>Partition Key Choice</th>
      <th>Shards Hit per Scroll Query</th>
      <th>Write Distribution</th>
      <th>Max Partition Size (5 yr)</th>
      <th>Verdict</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>message_id</code></strong></td>
      <td><strong>ALL shards (scatter-gather)</strong></td>
      <td>Perfectly uniform</td>
      <td>Tiny (1 row)</td>
      <td><strong>Broken for chat</strong> — every channel open queries every node and merges <code>N × limit</code> rows.</td>
    </tr>
    <tr>
      <td><strong><code>author_id</code> (user)</strong></td>
      <td><strong>ALL shards</strong> in a group chat</td>
      <td>Uneven (bots/power users)</td>
      <td>Unbounded</td>
      <td><strong>Broken for group chat</strong> — 50 members scatter messages across 50 shards.</td>
    </tr>
    <tr>
      <td><strong><code>channel_id</code> alone</strong></td>
      <td>1 shard</td>
      <td>Skewed toward hot channels</td>
      <td><strong>Unbounded (GBs–TBs)</strong></td>
      <td><strong>Dangerous at scale</strong> — hot rooms grow forever, breaking compaction &amp; memory.</td>
    </tr>
    <tr>
      <td><strong><code>(channel_id, bucket)</code> + clustering <code>message_id DESC</code></strong></td>
      <td><strong>1 shard</strong> (2 only when crossing a 10-day seam)</td>
      <td>Spreads both across channels AND over time</td>
      <td><strong>Bounded</strong> (~17.5 MB for active group; dynamic split for mega channels)</td>
      <td><strong>Industry standard</strong> (Discord 2017/2023) — fast contiguous disk reads + clean archival boundary.</td>
    </tr>
  </tbody>
</table>

<p><strong>Important clarification — &quot;1 shard&quot; does NOT mean 1 physical machine with zero redundancy:</strong> In Cassandra/ScyllaDB with <code>RF=3</code> (Replication Factor 3), each logical <code>(channel_id, bucket)</code> partition is replicated across <strong>3 replica nodes</strong>. A read or write typically runs at consistency level <strong><code>LOCAL_QUORUM</code></strong> (requiring 2 of 3 replicas in the local datacenter to agree): you hit <em>1 logical partition&apos;s replica set</em> rather than fanning out scatter-gather across all 72 shards in the cluster, while still surviving a node failure.</p>

<p><strong>How is <code>bucket</code> computed with zero lookup table?</strong> Because Lesson 7.2 and <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Lesson 3.5</a> assign every message a time-ordered <strong>Snowflake</strong> (Twitter, 2010, 64-bit) or <strong>UUIDv7</strong> (RFC 9562, 2024, 128-bit) ID whose leading bits encode the creation timestamp in milliseconds, any stateless API server can derive the bucket deterministically in <strong>one integer division</strong>: <code>bucket = Math.floor((extractTsMs(message_id) - EPOCH_MS) / (10 * 86_400_000))</code>. Notice how this pairs cleanly with Lesson 7.2&apos;s per-conversation <code>seq</code>: normal rooms can store both <code>message_id</code> (for bucket routing) and <code>seq</code> (for gap-free sync), while ultra-hot public channels drop <code>seq</code> — because a strictly gap-free counter cannot be allocated at massive write rates without serialization/locking — and use Snowflake <code>message_id</code> directly as both the clustering key and the pagination cursor.</p>

<p>Below is a Cassandra / ScyllaDB CQL schema combining <strong>Discord&apos;s published partition &amp; clustering key</strong> — <code>PRIMARY KEY ((channel_id, bucket), message_id) WITH CLUSTERING ORDER BY (message_id DESC)</code> — with an <strong>optional <code>TimeWindowCompactionStrategy (TWCS)</code> addition suggested by this lesson</strong> (Discord&apos;s blog published the key and clustering order, <em>not</em> TWCS). Note also that <code>message_id bigint</code> assumes a <strong>64-bit Snowflake ID</strong>: if your system uses <strong>128-bit UUIDv7</strong>, it will <em>not</em> fit in <code>bigint</code> — declare the column as <code>uuid</code> (CQL&apos;s <code>timeuuid</code> is UUIDv1, not UUIDv7) and extract the 48-bit Unix millisecond timestamp from the UUIDv7 bytes instead. <em>(Illustrative CQL only — not executed here because the authoring environment does not run a Cassandra/ScyllaDB daemon; the partition routing and cross-bucket pagination behavior is verified live on 4 <code>node:sqlite</code> shards in Demo 2 below.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative Cassandra / ScyllaDB CQL (not run locally)</span>
<span class="tok-comment">-- Key + CLUSTERING ORDER: Discord's published pattern (assumes 64-bit Snowflake; use uuid for 128-bit UUIDv7)</span>
<span class="tok-comment">-- TWCS clause below: optional lesson suggestion for append-only TTL/archive workloads (NOT from Discord's blog)</span>
CREATE TABLE messages (
    channel_id bigint,
    bucket     int,
    message_id bigint,      <span class="tok-comment">-- 64-bit Snowflake (use uuid for 128-bit UUIDv7, NOT timeuuid which is UUIDv1)</span>
    author_id  bigint,
    content    text,
    PRIMARY KEY ((channel_id, bucket), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC)
  AND compaction = {
    'class': 'TimeWindowCompactionStrategy',
    'compaction_window_unit': 'DAYS',
    'compaction_window_size': 10
  };

<span class="tok-comment">-- Hot query: read 50 messages before cursor in 1 single contiguous disk slice</span>
SELECT message_id, author_id, content
FROM messages
WHERE channel_id = ? AND bucket = ? AND message_id &lt; ?
LIMIT 50;</code></pre>

<p>Look at how the two parts behave on disk: <strong>Discord&apos;s key + clustering order</strong> (<code>((channel_id, bucket), message_id DESC)</code>) physically sorts messages inside one partition from <strong>newest to oldest</strong>, so fetching 50 recent messages is a single sequential disk slice within one logical partition (queried at <code>LOCAL_QUORUM</code> across its <code>RF=3</code> replicas). The <strong>optional TWCS clause</strong> (suggested by this lesson, not Discord) groups SSTables into 10-day windows so write-once buckets with uniform TTL or archival expiration stop re-compacting and drop cleanly — <strong>however, TWCS performs poorly under heavy explicit deletes or out-of-order writes/backfills</strong>, because explicit tombstones and late mutations scatter across closed windows and prevent old SSTables from being purged cleanly.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sharding by <code>message_id</code> or forgetting the <code>bucket</code> ceiling.</strong> Two classic mistakes appear constantly in system design interviews and real migrations: (1) picking <code>message_id</code> as the shard key because &quot;writes distribute evenly&quot; — which forces every single chat scroll to fan out to <em>every</em> shard (scatter-gather), turning a 4-shard cluster into 4× read load and a 72-shard cluster into 72× read load where the slowest node sets your p99 latency; (2) sharding by <code>channel_id</code> without a time bucket — which works great in month 1 and then crashes your cluster in year 2 when a busy channel hits hundreds of megabytes in one partition. Always make the partition key composite: <code>(channel_id, bucket)</code>.</p></div>

<p>How does backward scroll walk across bucket folders scattered onto different shards? Here is the exact 3-bucket map (<code>b2 → b1 → b0</code> across 2 shards: <code>shard-3</code> and <code>shard-1</code>) for channel <code>ch_labflow_40</code> in Demo 2 below:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Folder b2 · shard-3</span><span class="lz-t">Days 21–30 (40 msgs)</span><span class="lz-d"><strong>Page 1</strong> grabs the newest 30 rows from <code>b2@shard-3</code> (1/4 shards touched). <strong>Page 2</strong> starts here and picks up the last 10 rows of <code>b2</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Folder b1 · shard-1</span><span class="lz-t">Days 11–20 (40 msgs)</span><span class="lz-d">Still needing 20 rows (<code>30 − 10</code>), the loop steps to <code>b1@shard-1</code> and fetches its top 20 rows → seamless <code>b2@shard-3 -&gt; b1@shard-1</code> stitch.</span></div>
  <div class="lz-step"><span class="lz-k">Folder b0 · shard-3</span><span class="lz-t">Days 1–10 (40 msgs)</span><span class="lz-d">Never touched during Page 1 or Page 2; only queried if the user keeps scrolling past <code>b1</code> (or read from Cold R2 once archived).</span></div>
</div>

<p>Let&apos;s prove Part A live on <strong>4 real <code>node:sqlite</code> shards</strong> in Demo 2 (<code>chay/sysd-7-3-luu-tru/02-phan-manh-bucket-va-coalescing.mjs</code>): we insert <code>4,800</code> messages across <code>40</code> channels and <code>3</code> ten-day buckets into two parallel 4-shard clusters (one sharded wrongly by <code>message_id</code>, one sharded properly by <code>(channel_id, bucket)</code>), then scroll across a 10-day bucket boundary:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-3-luu-tru/02-phan-manh-bucket-va-coalescing.mjs (excerpt: Part A cross-bucket reader)</span>
function fetchByConvBucket(ch, startBucket, beforeId, limit) {
  let shardsTouched = 0;
  let rowsFetchedFromShards = 0;
  const result = [];
  const bucketsVisited = [];

  let b = startBucket;
  while (result.length &lt; limit &amp;&amp; b &gt;= 0) {
    const need = limit - result.length;
    const shardIdx = hashToShard(ch + ':' + b, NUM_SHARDS);
    shardsTouched++;
    bucketsVisited.push('b' + b + '@shard-' + shardIdx);
    const sql =
      beforeId == null
        ? 'SELECT channel_id, bucket, message_id, body FROM messages WHERE channel_id = ? AND bucket = ? ORDER BY message_id DESC LIMIT ?'
        : 'SELECT channel_id, bucket, message_id, body FROM messages WHERE channel_id = ? AND bucket = ? AND message_id &lt; ? ORDER BY message_id DESC LIMIT ?';
    const rows =
      beforeId == null
        ? shardsByConv[shardIdx].prepare(sql).all(ch, b, need)
        : shardsByConv[shardIdx].prepare(sql).all(ch, b, beforeId, need);
    rowsFetchedFromShards += rows.length;
    result.push(...rows);
    b--;
  }
  return { page: result, shardsTouched, rowsFetchedFromShards, bucketsVisited };
}</code></pre>

<p>Real output of Part A (measured on macOS arm64, Node v26.8.1):</p>

<div class="out">=== PHAN A: PHAN MANH TREN 4 MANH NODE:SQLITE THAT (4,800 tin / 40 kenh / 3 bucket 10 ngay) ===
  1) Shard theo message_id (SAI - scatter-gather):
     - Cham 4/4 manh | keo du 103 dong de tra 30 tin (3.4x du lieu)
  2) Shard theo (channel_id, bucket) — Trang 1 (30 tin moi nhat):
     - Cham 1/4 manh [b2@shard-3] | keo dung 30 dong | khop 100% scatter-gather? true
  3) Cuon nguoc Trang 2 (30 tin tiep theo, xuyen ranh gioi bucket 2 -&gt; bucket 1):
     - Cham 2 luot [b2@shard-3 -&gt; b1@shard-1] | tra 30 tin (10 tin tu b2 + 20 tin tu b1)
     - Tong 60 tin giam dan nghiem ngat, 0 trung, 0 thieu? true</div>

<p>Look at how clean that proof is: on Page 1, sharding by <code>(channel_id, bucket)</code> touches <strong>1/4 shards</strong> and reads exactly <code>30</code> rows (matching scatter-gather 100%), while sharding by <code>message_id</code> touches <strong>4/4 shards</strong> and drags <code>103</code> rows across the network just to discard 73 of them! On Page 2, when only <code>10</code> messages remain in <code>bucket 2</code> on <code>shard-3</code>, the loop seamlessly steps into <code>bucket 1</code> on <code>shard-1</code> for the remaining <code>20</code> messages, producing <code>60</code> strictly descending messages with zero duplicates and zero gaps.</p>

<h3>4. Discord&apos;s real storage evolution: MongoDB → Cassandra → ScyllaDB + Rust Data Services</h3>

<p>Few public case studies teach storage architecture better than Discord&apos;s two official engineering blog posts: <em>&quot;How Discord Stores Billions of Messages&quot;</em> (January 2017) and <em>&quot;How Discord Stores Trillions of Messages&quot;</em> (March 2023). Notice that Discord did <strong>not</strong> start with ScyllaDB — they upgraded only when hard production bottlenecks forced their hand:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1 · 2015</span><span class="lz-t">MongoDB Replica Set</span><span class="lz-d">Fast MVP launch with compound index <code>(channel_id, created_at)</code>. Around <strong>100 million messages</strong> (Nov 2015), data + index working set stopped fitting in RAM → random disk I/O thrashing and unpredictable latency spikes.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · 2017–2022</span><span class="lz-t">Apache Cassandra (12 → 177 nodes)</span><span class="lz-d">LSM-Tree append-only writes + <code>((channel_id, bucket), message_id DESC)</code> 10-day buckets (&lt;100 MB target) scaled to trillions. Hit <strong>tombstone storms</strong> (2017), then by 2022 suffered <strong>JVM GC pauses</strong>, compaction backlogs, and hot-partition spikes (<code>p99 read ~40–125 ms</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · 2023</span><span class="lz-t">ScyllaDB (72 nodes) + Rust Data Services</span><span class="lz-d">C++ shard-per-core engine (zero JVM GC pauses) shrank <strong>177 → 72 nodes</strong>. Intermediary <strong>Rust Data Services</strong> added <strong>Request Coalescing</strong> to absorb hot-channel thundering herds → steady <code>p99 read ~15 ms</code>, <code>p99 write ~5 ms</code>.</span></div>
</div>

<p>Let&apos;s dissect the <strong>exact technical lessons</strong> from each stage so you can apply them — and defend them in interviews:</p>

<ul>
  <li><strong>Lesson from Stage 1 (MongoDB → ~100M messages):</strong> As you learned in <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Lesson 3.1</a>, B-Tree-based engines (MongoDB WiredTiger, PostgreSQL, MySQL) perform wonderfully while the active index working set fits in RAM. In chat, users in thousands of channels randomly read and append across the entire B-Tree. Once the working set exceeds RAM, every random leaf-page update and index lookup triggers random disk reads/writes, causing latency to jump violently.</li>
  <li><strong>Lesson from Stage 2 (Cassandra&apos;s Tombstone Incident &amp; JVM GC Pauses):</strong> First, <strong>how an LSM-Tree works in one sentence:</strong> every write lands fast in RAM (a <strong>Memtable</strong> + append-only commit log) and periodically flushes to disk as an immutable sorted file (an <strong>SSTable</strong> — Sorted String Table); a background job periodically merges overlapping files and discards dead entries (<strong>compaction</strong>), and deleting a row does <em>not</em> erase old files in place — it appends a delete marker called a <strong>tombstone</strong>. In Discord&apos;s 2017 blog post, one public server deleted millions of messages via the API until only a single live message remained in a channel. Whenever a user opened that channel, Cassandra had to scan <em>millions of tombstones</em> in memory before finding that 1 live message, triggering massive stop-the-world <strong>JVM Garbage Collection (GC) pauses</strong>! Discord fixed the immediate bleeding by lowering tombstone retention (<code>gc_grace_seconds</code>) from 10 days down to 2 days (backed by nightly repairs) and guarding empty/tombstone-heavy queries. Still, by early 2022 at <strong>177 Cassandra nodes</strong> storing trillions of messages, operational toil exploded: Java GC pauses froze nodes unpredictably, compaction lagged behind writes, and hot partitions still caused p99 read latencies to bounce between <strong>~40–125 ms</strong> (and writes ~5–70 ms).</li>
  <li><strong>Lesson from Stage 3 (ScyllaDB + Rust Data Services = Architecture + Engine):</strong> Discord did <strong>two</strong> things together in 2023 — and beginners always forget the second one:
    <ol>
      <li><strong>Engine upgrade (177 Cassandra → 72 ScyllaDB nodes):</strong> ScyllaDB speaks the same CQL protocol as Cassandra (so the <code>((channel_id, bucket), message_id)</code> schema barely changed!), but is written in <strong>C++</strong> using a <strong>shard-per-core</strong> architecture (built on the <strong>Seastar</strong> C++ framework, where each CPU core exclusively owns its own slice of RAM, disk I/O queue, and partitions with no cross-core locks or JVM garbage collector). Fewer than half the nodes handled the entire trillion-message workload with predictable tail latency.</li>
      <li><strong>Shielding layer (Rust Data Services with Request Coalescing):</strong> Even a C++ database melts if 10,000 users click a notification and fire 10,000 identical <code>SELECT ... WHERE channel_id = X AND bucket = Y LIMIT 50</code> queries in the exact same 15 ms window! Discord placed a stateless <strong>Rust Data Services</strong> tier in front of ScyllaDB that performs <strong>Request Coalescing (Single-Flight)</strong>: the first request launches 1 DB query; the other 9,999 identical concurrent requests subscribe to the exact same in-flight future and receive its result together. Combined with ScyllaDB, Discord&apos;s p99 read latency settled around <strong>~15 ms</strong> and p99 write latency around <strong>~5 ms</strong>.</li>
    </ol>
  </li>
</ul>

<table>
  <thead>
    <tr>
      <th>Storage Option</th>
      <th>Disk Engine &amp; Runtime</th>
      <th>Tail Latency &amp; GC Risk</th>
      <th>Hot-Partition Defense</th>
      <th>Best Fit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>PostgreSQL + <code>PARTITION BY RANGE</code></strong></td>
      <td>B-Tree + MVCC (C)</td>
      <td>No JVM GC; watch <code>VACUUM</code> bloat</td>
      <td>PgBouncer + Redis / coalescing</td>
      <td>Startups to mid-size (up to ~10–20B rows with R2 cold archival)</td>
    </tr>
    <tr>
      <td><strong>MongoDB Replica Set / Sharded</strong></td>
      <td>WiredTiger B-Tree (C++)</td>
      <td>Thrashing if index working set &gt; RAM</td>
      <td>Needs shard key <code>(channel_id, bucket)</code></td>
      <td>Rapid MVP (&lt;100M messages) or flexible document metadata</td>
    </tr>
    <tr>
      <td><strong>Apache Cassandra</strong></td>
      <td>LSM-Tree (Java / JVM)</td>
      <td>JVM GC pauses + compaction spikes at 100+ nodes</td>
      <td>Time buckets + low <code>gc_grace_seconds</code></td>
      <td>Large write-heavy teams already skilled in JVM/Cassandra ops</td>
    </tr>
    <tr>
      <td><strong>ScyllaDB + Data Services (Coalescing)</strong></td>
      <td>LSM-Tree shard-per-core (C++) + Rust/Go proxy</td>
      <td>Predictable p99 (~15 ms read / ~5 ms write at Discord)</td>
      <td>10-day buckets + Single-Flight coalescing</td>
      <td>Hyperscale chat (hundreds of billions to trillions of messages)</td>
    </tr>
  </tbody>
</table>

<p>Now let&apos;s illustrate <strong>both</strong> Discord lessons live in Demo 2 Parts B &amp; C (<code>chay/sysd-7-3-luu-tru/02-phan-manh-bucket-va-coalescing.mjs</code>): first simulating tombstone read amplification on <code>50,000</code> SQLite rows (<code>49,990</code> deleted markers sitting on top of <code>10</code> live messages), then unleashing <code>500</code> concurrent readers onto a single hot channel (25 DB shard slots, 15 ms/query) with and without Request Coalescing:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-3-luu-tru/02-phan-manh-bucket-va-coalescing.mjs (excerpt: Part C Request Coalescing)</span>
const inFlight = new Map();

function coalescedRead(key) {
  if (inFlight.has(key)) return inFlight.get(key);  <span class="tok-comment">// Join existing DB query!</span>
  const promise = shardSem2(async () =&gt; {
    dbHitsCoalesced++;
    await sleep(SIM_DB_LATENCY_MS);
    return { key, count: 50, topId: 999_001 };
  }).finally(() =&gt; {
    inFlight.delete(key);                           <span class="tok-comment">// Always clean up even on error</span>
  });
  inFlight.set(key, promise);
  return promise;
}</code></pre>

<p>Real output of Parts B &amp; C (measured on macOS arm64, Node v26.8.1 — one run; timing in ms varies slightly by CPU):</p>

<div class="out">=== PHAN B: BAO TOMBSTONE (50,000 dong, 49,990 bia mo, chi 10 tin song) ===
  - Truoc compaction: phai quet 50,000 dong de lay 10 tin song -&gt; khuech dai doc 5000x (35.67 ms)
  - Sau compaction:   chi quet 10 dong de lay 10 tin song -&gt; khuech dai doc 1.0x (0.04 ms)

=== PHAN C: REQUEST COALESCING (SINGLE-FLIGHT) — 500 NGUOI CUNG MO 1 KENH NONG (DB 25 slot, 15 ms/query) ===
  - Khong gop truy van (xep hang tren DB):  500 truy van DB | p100 hoan tat 337.6 ms
  - Co Request Coalescing (inFlight Map):   1 truy van DB | p100 hoan tat 18.2 ms
=&gt; Giam 500x truy van xuong DB | nhanh hon 18.6x duoi bao doc | 100% caller hop le? true</div>

<p>Pause and appreciate what you just measured: (1) before compaction, scanning <code>49,990</code> tombstones to reach <code>10</code> live rows created <strong>5,000× read amplification</strong> (<code>35.67 ms</code> vs. <code>0.04 ms</code>). <strong>Important caveat:</strong> Part B is a <strong>SQLite read-amplification simulation, not a real Cassandra benchmark</strong> — those millisecond numbers reflect SQLite row-scanning cost; in a real Cassandra tombstone storm, millions of uncompacted tombstones crash nodes via JVM heap pressure and stop-the-world GC pauses, not merely slower scans. (2) Under a <code>500</code>-reader thundering herd on one viral channel, 10 lines of <code>inFlight</code> Map coalescing slashed DB queries by <strong>500×</strong> (<code>500 → 1</code>) and cut p100 tail latency by <strong>18.6×</strong> (<code>337.6 ms → 18.2 ms</code>) — the exact principle behind Discord&apos;s Rust Data Services (and cache stampede prevention in <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Lesson 3.2</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming &quot;migrating to ScyllaDB alone&quot; eliminates hot-partition meltdowns.</strong> Switching from Java Cassandra to C++ ScyllaDB kills JVM GC pauses and raises per-core throughput, but a single <code>(channel_id, bucket)</code> partition still maps to one primary shard/core (plus replicas). If 10,000 users simultaneously request the same viral announcement channel with no <strong>Request Coalescing</strong> (and no consistent routing so identical channel queries hit the same Data Service worker!), that one core still saturates. Always pair storage engine upgrades with single-flight coalescing routed by <code>channel_id</code>.</p></div>

<h3>5. Moving old messages to cheap cold storage: Hot/Cold tiering, Verify-before-Delete, transparent scroll-back, and GDPR erasure</h3>

<p>Demo 1 proved that keeping 5 years of chat on replicated NVMe costs <code>$573,679/month</code> while keeping 90 days hot + 1,735 days compressed on Cloudflare R2 costs <code>$34,194/month</code> (<strong>94.0% cheaper</strong>). But moving billions of rows out of a live database without losing a single message — and still letting users scroll back smoothly or delete a 2-year-old message — requires a strict <strong>4-phase archival pipeline</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1 · Freeze &amp; Export</span><span class="lz-t">Read closed bucket after safety buffer</span><span class="lz-d">Only archive buckets past the Hot window <strong>plus a safety freeze lag</strong> (e.g., <code>&gt; 90 days + 24h</code>) to absorb clock skew and retries. Once a bucket is marked <code>ARCHIVED</code>, any late insert, backfill, or edit is either rejected by policy or routed to an overlay table (<code>cold_mutations</code> / <code>cold_tombstones</code>), never silently dropped.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2 · Pack, Compress &amp; Put</span><span class="lz-t">Gzip/Parquet + SHA-256 → private R2</span><span class="lz-d">At small/mid scale (as in Demo 3), compressing 1 file per <code>(channel, bucket)</code> (<code>messages/{ch}/bucket_{b}.ndjson.gz</code>) is simple. At global scale, <strong>pack many channels per time window into 64–256 MB Parquet or compressed NDJSON bundles</strong> sorted by <code>(channel_id, message_id)</code> to avoid billions of tiny PUTs (<code>$4.50/M</code> Class A on R2) and poor small-block compression, recording <code>(object_key, byte_offset, byte_length)</code> in <code>archive_manifests</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3 · Verify &amp; Publish Manifest</span><span class="lz-t">Read back + commit <code>archive_manifests</code> FIRST</span><span class="lz-d">Never trust a <code>200 OK</code> upload blindly! Read the object back to verify SHA-256 and exact <code>row_count</code>, then commit <code>state = &apos;ARCHIVED&apos;</code> into <code>archive_manifests</code> <strong>before</strong> touching Hot data. Because readers always check <code>archive_manifests</code> first, live scroll-back switches cleanly to R2 with zero gap.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 4 · Reclaim Hot Space</span><span class="lz-t">DROP partition AFTER manifest commit</span><span class="lz-d">Only <em>after</em> <code>archive_manifests</code> is committed (and brief in-flight reads drain): on PostgreSQL, run <code>DETACH PARTITION CONCURRENTLY</code> + <code>DROP TABLE</code> for instant space reclamation with zero vacuum storm. On Cassandra/ScyllaDB (when TWCS + uniform TTL is used), expired window SSTables drop cleanly as whole files.</span></div>
</div>

<p><strong>Why cutover order matters under concurrent reads:</strong> The archiver runs while users are actively scrolling. Enforcing the strict order <strong>(1) upload &amp; verify → (2) write <code>archive_manifests (state = &apos;ARCHIVED&apos;)</code> → (3) readers always consult <code>archive_manifests</code> first → (4) <code>DETACH</code>/<code>DROP</code> the hot partition</strong> guarantees that both copies briefly overlap, so no concurrent reader ever hits a missing bucket.</p>

<p>For teams starting on PostgreSQL (<code>cuongthai.com</code> and <code>LabFlow 50 Universities</code>), here is the clean production SQL layout combining monthly partitioning with cold manifests (including optional byte-range columns for multi-channel packed bundles) and GDPR delete overlays <em>(illustrative PostgreSQL DDL — not executed locally because no PostgreSQL daemon runs in the sandbox; the full 4-phase archiver, transparent Hot↔Cold reader, and tombstone overlay execute live on <code>node:sqlite</code> + real gzip files in Demo 3 below)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL Hot/Cold schema &amp; zero-bloat partition drop (not run locally)</span>
CREATE TABLE messages_hot (
    channel_id  bigint      NOT NULL,
    bucket      int         NOT NULL,
    message_id  bigint      NOT NULL,  <span class="tok-comment">-- 64-bit Snowflake (use uuid for 128-bit UUIDv7)</span>
    author_id   bigint      NOT NULL,
    created_at  timestamptz NOT NULL,
    body        text        NOT NULL,
    PRIMARY KEY (channel_id, bucket, message_id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE messages_hot_2026_01 PARTITION OF messages_hot
    FOR VALUES FROM ('2026-01-01 00:00:00Z') TO ('2026-02-01 00:00:00Z');

CREATE TABLE archive_manifests (
    channel_id  bigint  NOT NULL,
    bucket      int     NOT NULL,
    object_key  text    NOT NULL,
    byte_offset bigint  NOT NULL DEFAULT 0,  <span class="tok-comment">-- byte-range start inside multi-channel bundle</span>
    byte_length int     NOT NULL DEFAULT 0,  <span class="tok-comment">-- byte-range length for HTTP Range GET</span>
    row_count   int     NOT NULL,
    min_id      bigint  NOT NULL,
    max_id      bigint  NOT NULL,
    sha256      text    NOT NULL,
    state       text    NOT NULL CHECK (state IN ('ARCHIVED', 'REWRITING')),
    PRIMARY KEY (channel_id, bucket)
);

CREATE TABLE cold_tombstones (
    channel_id  bigint      NOT NULL,
    bucket      int         NOT NULL,
    message_id  bigint      NOT NULL,
    deleted_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (channel_id, bucket, message_id)
);

<span class="tok-comment">-- Phase 4 after 100% of 2026-01 buckets are verified in archive_manifests:</span>
ALTER TABLE messages_hot DETACH PARTITION messages_hot_2026_01 CONCURRENTLY;
DROP TABLE messages_hot_2026_01;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running <code>DELETE FROM messages WHERE created_at &lt; now() - interval &apos;90 days&apos;</code> on PostgreSQL (or deleting hot rows before verifying R2).</strong> First, bulk <code>DELETE</code> on millions of rows generates massive WAL traffic, leaves millions of dead tuples, triggers autovacuum storms, and <strong>still does not shrink the file on disk</strong> (as you saw in <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL 14.3 — VACUUM &amp; bloat</a>). Always partition by time (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-4-phan-manh">PostgreSQL 15.4</a>) and <code>DETACH</code> + <code>DROP</code> whole partitions! Second, if your archiver deletes hot rows after a network timeout without verifying the cold object&apos;s SHA-256 and row count, you suffer silent, permanent data loss.</p></div>

<p>Now let&apos;s run the complete 4-phase archiver, transparent Hot↔Cold scroll-back reader with Cold LRU Block Cache, and immutable-archive delete overlay live in Demo 3 (<code>chay/sysd-7-3-luu-tru/03-luu-tru-nong-lanh-va-tai-tao.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-3-luu-tru/03-luu-tru-nong-lanh-va-tai-tao.mjs (excerpt: Verify-before-Delete &amp; Unified Reader)</span>
<span class="tok-comment">// Phase 3: Read back from R2-sim, verify SHA-256 and exact row count before touching messages_hot</span>
const readBackGz = fs.readFileSync(absObjPath);
const verifyHash = sha256Hex(readBackGz);
const verifyLines = zlib.gunzipSync(readBackGz).toString('utf8').trim().split('&#92;n').length;
if (verifyHash !== checksum || verifyLines !== rows.length) {
  throw new Error('Verify failed for bucket ' + b);
}

<span class="tok-comment">// Unified scroll-back: if archive_manifests says ARCHIVED, load .ndjson.gz (LRU cached) + apply cold_tombstones</span>
const block = loadColdBucket(channelId, b);
const tombstones = getColdTombstones(channelId, b);
for (const msg of block) {
  if (beforeId != null &amp;&amp; msg.message_id &gt;= beforeId) continue;
  const sanitized = tombstones.has(msg.message_id)
    ? { ...msg, body: '[deleted]', deleted: true }
    : { ...msg, deleted: false };
  out.push(sanitized);
  if (out.length === limit) break;
}</code></pre>

<p>Real output of Demo 3 (measured on macOS arm64, Node v26.8.1 — one run; millisecond timings vary by SSD/CPU):</p>

<div class="out">=== BUOC 1: KHOI TAO TANG NONG (4 bucket x 3,000 tin) ===
  - Tong so dong trong messages_hot: 12,000 | kich thuoc tep SQLite: 2360.0 KiB

=== BUOC 2: CHUYEN BUCKET CU (&lt; 2) SANG KHO LANH R2 (.ndjson.gz) ===
  - Bucket 0: 3,000 tin | NDJSON tho 685.9 KiB -&gt; .ndjson.gz 87.2 KiB (nen 7.9x) | SHA-256 3667a8b112af OK
  - Bucket 1: 3,000 tin | NDJSON tho 686.4 KiB -&gt; .ndjson.gz 87.2 KiB (nen 7.9x) | SHA-256 065abd93dd41 OK
  =&gt; Bang nong messages_hot giam tu 12,000 -&gt; 6,000 dong | SQLite 2360.0 KiB -&gt; 1176.0 KiB
  =&gt; Kho lanh luu 6,000 tin chi ton 174.4 KiB (nho hon 7.9x so voi NDJSON tho 1372.3 KiB)!

=== BUOC 3: CUON NGUOC XUYEN RANH GIOI HOT &lt;-&gt; COLD ===
  - Trang xuyen ranh gioi (40 tin): nguon [HOT:b2(14) + COLD:b1(26)] | Cold Miss (giai nen .gz): 3.15 ms
  - Trang tiep theo trong Cold (40 tin): nguon [COLD:b1(40)] | Cold Cache Hit: 0.06 ms
  - Thong ke R2: 1 lan doc/giai nen R2, 1 lan trung Cache | 80 tin giam dan lien mach? true

=== BUOC 4: XOA TIN TREN TEP LANH BAT BIEN (TOMBSTONE OVERLAY) ===
  - Tin message_id=1002995 (bucket 0) sau khi chen cold_tombstones -&gt; body=&quot;[deleted]&quot;, deleted=true
  - Tep messages/ch_labflow_swp391/bucket_0000.ndjson.gz co bi ghi lai khong? false (SHA-256 giu nguyen 3667a8b112af)</div>

<p>Check every detail of that run:</p>
<ul>
  <li><strong>Real compression + instant Hot reclamation:</strong> Archiving buckets 0 &amp; 1 halved the Hot SQLite file (<code>2360.0 → 1176.0 KiB</code>) while storing all <code>6,000</code> archived messages in just <code>174.4 KiB</code> (<code>7.9×</code> smaller than raw NDJSON — note that natural free-form human chat with less repetitive vocabulary typically compresses <code>~3×–5×</code>, which is why Demo 1 conservatively used <code>4×</code> = <code>0.25x</code>!).</li>
  <li><strong>Zero-seam UX for users:</strong> When the student scrolls past the 90-day boundary, the API returns <code>14</code> messages from <code>HOT:b2</code> glued seamlessly to <code>26</code> messages from <code>COLD:b1</code> in <code>3.15 ms</code>. The very next scroll hits the Cold Block LRU Cache in <strong><code>0.06 ms</code></strong> (~52× faster locally) without touching R2 again! <strong>Real-world latency note:</strong> <code>3.15 ms</code> here measures <em>local disk read + gunzip</em> of 3,000 rows; in production, a Cold Miss also adds one network HTTP round-trip to Cloudflare R2 (typically tens of milliseconds depending on region), making the in-RAM Cold Block LRU Cache hit (<code>0.06 ms</code>) even more valuable as users scroll further back.</li>
  <li><strong>Deletes on immutable cold archives (and the GDPR caveat):</strong> Inserting 1 tiny row into <code>cold_tombstones</code> immediately hides <code>message_id=1002995</code> on read without rewriting the immutable <code>.ndjson.gz</code> object. <strong>Important legal caveat:</strong> under strict privacy laws (such as GDPR Right to Erasure), masking on read is only step 1 — a weekly background compaction job must periodically rewrite cold objects that have pending <code>cold_tombstones</code> (or encrypt per-user/per-channel data and destroy keys via crypto-shredding) so erased personal bytes are physically gone within the legal window (e.g., 30 days).</li>
</ul>

<h3>6. Attacker&apos;s view, &quot;What if…?&quot; edge cases, and lessons from real systems</h3>

<p>A storage tier holding billions of messages is a prime target for both denial-of-service and data-leak attacks. Know these four attack surfaces and their defenses:</p>

<ol>
  <li><strong>Tombstone Amplification Attack (Send-then-Delete DoS):</strong> A malicious bot floods a public channel with 50,000 messages and immediately deletes all of them, reproducing Discord&apos;s 2017 tombstone storm on demand so every innocent user opening that channel triggers massive DB scans. <em>Defense:</em> Strict per-user &amp; per-channel delete/write rate limits, short <code>gc_grace_seconds</code> paired strictly with a <strong>full repair cycle that completes faster than <code>gc_grace_seconds</code></strong> (if a replica misses a delete and the tombstone is purged before repair finishes, deleted messages resurrect as <strong>zombie data</strong> — which is exactly why Discord had to run nightly repairs when lowering <code>gc_grace_seconds</code> to 2 days), and database-level <code>tombstone_failure_threshold</code> circuit breakers + monitoring alerts.</li>
  <li><strong>Cold-History CPU &amp; Egress Bomb:</strong> An attacker automates <code>GET /messages?before_id=...</code> jumping randomly across thousands of 3-year-old buckets in hundreds of channels to spike API CPU (gunzipping gigabytes per second) and blow up AWS S3 egress / Class-B request bills. <em>Defense:</em> Apply a <strong>separate, much stricter rate limit</strong> on cold-tier requests, enforce Request Coalescing on cold bucket fetches too, cap Cold LRU Cache memory strictly, and store cold blocks on <strong>Cloudflare R2</strong> (<code>$0</code> egress).</li>
  <li><strong>Partition-Bombing (Payload Inflation):</strong> A spam ring posts maximum-length messages (e.g., 4 KB + huge embed metadata) continuously in one room to push a 10-day bucket into gigabytes. <em>Defense:</em> Enforce byte-size caps per message and per channel/minute, store heavy attachments/embeds as object keys in R2 (<a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Lesson 3.4</a>) — never inline blobs in message rows — and alert when any partition crosses 50 MB so dynamic sub-bucketing kicks in early.</li>
  <li><strong>Direct Object-Key Traversal on Cold Buckets (IDOR):</strong> If an engineer accidentally makes the cold archive bucket public (or hands out presigned URLs directly to clients for <code>messages/ch_private_99/bucket_0001.ndjson.gz</code>), an attacker can enumerate other private channels&apos; entire 10-day history — AND bypass <code>cold_tombstones</code>! <em>Defense:</em> Cold message buckets must be <strong>100% private</strong> (Block Public Access, no presigned client reads); only the authenticated backend Data Service may read cold blocks after verifying channel membership and applying tombstone masks.</li>
</ol>

<p>Now walk through four real-world <strong>&quot;What if…?&quot;</strong> architectural edge cases:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if a channel was completely silent for 6 months (18 empty buckets)?</div><div class="lz-nsub">A naive <code>while (b &gt;= 0) b--</code> loop would fire 18 wasted DB/R2 queries! Fix: keep a compact <code>active_buckets</code> index (or channel <code>first_bucket</code> + sorted list of non-empty buckets in metadata / <code>archive_manifests</code>) so the reader jumps directly from <code>bucket 30</code> to <code>bucket 11</code> in 1 hop.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if users want full-text search across 5 years of messages?</div><div class="lz-nsub"><strong>Never</strong> run <code>LIKE &apos;%keyword%&apos;</code> across Cassandra/ScyllaDB partitions or gunzip 500 R2 archives on demand! Stream message events asynchronously via Outbox/CDC into a dedicated search index (Elasticsearch / OpenSearch) with its own retention window and shard-by-channel routing — covered in <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Lesson 10.1</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if a student edits a 2-year-old archived message?</div><div class="lz-nsub">Two common product rules: (a) disallow editing messages older than the Hot window (or e.g. 24 hours — simplest and cleanest for audit integrity), or (b) store edits in a tiny <code>cold_mutations</code> overlay table (same pattern as <code>cold_tombstones</code>) merged on read and folded in during periodic cold compaction.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if we must migrate 100 billion live messages to a new database without downtime?</div><div class="lz-nsub">Exactly how Discord migrated from Cassandra to ScyllaDB (and covered deeply in <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>): (1) <strong>Dual-write</strong> all new messages to both old and new clusters, (2) run a rate-limited, idempotent <strong>historical backfill migrator</strong> bucket by bucket, (3) <strong>Shadow-read &amp; diff</strong> checksums in production, (4) flip live reads with a feature flag and retire the old cluster only after soaking safely.</div></div></div>
</div>

<h3>7. How companies do this in production</h3>

<p>In real engineering teams, nobody wakes up and deploys a 72-node ScyllaDB cluster on day one. Every storage upgrade goes through a written <strong>Design Doc + ADR</strong> (Architecture Decision Record) backed by 5-year storage math, cost comparison, and a migration/rollback plan:</p>

<table>
  <thead>
    <tr>
      <th>Stage &amp; Example Scale</th>
      <th>Primary Message Store</th>
      <th>Cold Archival Strategy</th>
      <th>Hot-Channel Shield</th>
      <th>Why This Stage?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Stage 1 · Startup / Campus</strong><br>(<code>cuongthai.com</code>, &lt;1B msgs / 5 yr)</td>
      <td>Single PostgreSQL + monthly <code>PARTITION BY RANGE</code></td>
      <td>Weekly <code>pg_dump</code> + optional R2 export for &gt;1 yr partitions</td>
      <td>PgBouncer + standard Redis cache</td>
      <td>Zero distributed-DB ops tax; 1 engineer manages everything cleanly.</td>
    </tr>
    <tr>
      <td><strong>Stage 2 · Growth / Multi-Tenant</strong><br>(<code>LabFlow 50 Universities</code>, ~10–50B msgs)</td>
      <td>PostgreSQL partitioned (or Citus / few Postgres shards by <code>channel_id</code>)</td>
      <td>Automated 4-phase archiver (&gt;90d) → private Cloudflare R2 packed bundles + <code>archive_manifests</code></td>
      <td>Data Service with Request Coalescing + Cold LRU Cache</td>
      <td>Keeps 90-day hot NVMe at <code>~0.63 TB</code> (from Demo 1&apos;s 12.75 TB 5-yr model) and offloads ~95% of aged history to R2 without Cassandra ops toil.</td>
    </tr>
    <tr>
      <td><strong>Stage 3 · Hyperscale</strong><br>(<code>LabFlow Global / Discord</code>, 100B–trillions)</td>
      <td>ScyllaDB / Cassandra with <code>((channel_id, bucket), message_id DESC)</code> (optional TWCS only with uniform TTL/archive; avoid under heavy explicit deletes)</td>
      <td>Object Storage (R2/S3) packed multi-channel bundles + byte-range manifest, or dense NVMe + bucket-size alerts</td>
      <td>Dedicated Rust/Go Data Services with consistent-hashed Request Coalescing</td>
      <td>Linear write scaling, predictable p99 (~15 ms read / ~5 ms write), survives mega-channels.</td>
    </tr>
  </tbody>
</table>

<p><strong>Four golden dashboard metrics every on-call chat storage engineer watches:</strong></p>
<ol>
  <li><strong>p99 read &amp; write latency per shard/node:</strong> Catches hot partitions or noisy nodes long before average latency moves.</li>
  <li><strong>Largest partition size (MB) &amp; bucket growth rate:</strong> Alerts at 50 MB (half of the 100 MB Cassandra/ScyllaDB ceiling) so dynamic sub-bucketing activates before compaction stalls.</li>
  <li><strong>Tombstones scanned per read query:</strong> Any spike above e.g. 500 tombstones/read flags either a mass-delete attack or stalled compaction/repair.</li>
  <li><strong>Cold archiver lag &amp; Verify-before-Delete mismatch count:</strong> Any checksum or row-count mismatch immediately halts Phase 4 partition deletion and pages on-call — zero silent data loss!</li>
</ol>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Should we shard our chat <code>messages</code> table by <code>message_id</code> or by <code>channel_id</code>? Why?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Never shard by <code>message_id</code> — loading the latest 50 messages of one conversation would require a scatter-gather query across every single shard (in our 4-shard SQLite demo, it touched 4/4 shards and pulled 3.4× excess rows). Shard by <code>channel_id</code> so a conversation&apos;s reads hit 1 shard, and add a time <code>bucket</code> — <code>(channel_id, bucket)</code> — so active channels cannot grow one partition indefinitely.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;What happens when a user scrolls past the oldest message in the current 10-day bucket?&quot; → The backend decrements <code>bucket</code> (or looks up the previous non-empty bucket in <code>active_buckets</code>) and fetches the remaining <code>limit - fetched</code> rows from the prior bucket, returning one seamless descending list.</li>
      <li><em>Common mistake:</em> Answering &quot;shard by <code>message_id</code> so writes are balanced&quot; without realizing chat reads are always scoped by <code>channel_id</code>.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 year] &quot;Why did Discord move from MongoDB to Cassandra, and then from Cassandra to ScyllaDB?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> MongoDB hit a wall around 100 million messages when the data and index working set stopped fitting in RAM, causing random disk I/O thrashing. Cassandra&apos;s LSM-Tree and <code>((channel_id, bucket), message_id DESC)</code> 10-day buckets scaled into the trillions across 177 nodes, but suffered operational toil, compaction backlogs, tombstone scans, and unpredictable JVM GC pauses (p99 read ~40–125 ms). Moving to C++ ScyllaDB (72 nodes, shard-per-core, no JVM GC) paired with Rust Data Services implementing Request Coalescing dropped p99 reads to ~15 ms and writes to ~5 ms.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Why couldn&apos;t ScyllaDB alone solve viral channels without the Rust Data Services tier?&quot; → Because thousands of simultaneous readers opening the same hot channel still hit the single owning partition/core; Request Coalescing collapses 500+ concurrent identical reads into 1 DB query.</li>
      <li><em>Common mistake:</em> Saying &quot;NoSQL is faster than SQL&quot; or forgetting Request Coalescing and talking only about C++ vs. Java.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 years] &quot;How do you archive 5 years of old chat messages to cheap object storage (R2/S3) without losing data or breaking scroll-back?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Run a 4-phase pipeline only on closed buckets older than the Hot window (e.g., 90 days): (1) export in <code>message_id DESC</code> order, (2) compress into immutable <code>.ndjson.gz</code>/Parquet blocks and upload to a private R2 bucket (zero egress cuts 5-year cost by ~94% vs. All-NVMe in our model), (3) <strong>Verify-before-Delete</strong> by reading back and checking SHA-256 + exact row count before recording <code>archive_manifests</code>, and (4) reclaim Hot space via <code>DETACH PARTITION CONCURRENTLY</code> + <code>DROP TABLE</code> (never bulk <code>DELETE</code>). A unified reader checks <code>archive_manifests</code>, caches decompressed cold blocks in an LRU cache, and merges seamlessly across the Hot↔Cold boundary.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;Why not just run <code>DELETE FROM messages WHERE created_at &lt; now() - interval &apos;90 days&apos;</code> in PostgreSQL?&quot; → Bulk <code>DELETE</code> explodes WAL, creates millions of dead tuples, hammers autovacuum, and still does not return disk space to the OS without <code>VACUUM FULL</code> locking the table.</li>
      <li><em>Common mistake:</em> Deleting hot rows immediately after the upload API returns <code>200 OK</code> without checksum/row-count verification, or giving clients direct presigned URLs to cold bucket files.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ years] &quot;A user invokes GDPR Right to Erasure on messages sent 3 years ago that are now frozen inside immutable cold archives — AND a viral channel hits 500,000 msg/day. How do you handle both?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> For GDPR on immutable archives: immediately write the target IDs to <code>cold_tombstones</code> so all reads mask/omit them within milliseconds without rewriting gigabytes synchronously; then run a scheduled background compaction job (within the legal SLA, e.g., 7–30 days) that rewrites affected cold objects atomically, verifies the new SHA-256, updates <code>archive_manifests</code>, and deletes the old object version (or use per-entity crypto-shredding if policy requires instant physical illegibility). For 500,000 msg/day mega-channels (which exceed 100 MB even in a 10-day bucket at 1,750 MB): store per-channel bucket interval metadata so hot channels switch dynamically to 1-day or hourly sub-buckets, and route reads through consistent-hashed Request Coalescing workers.</li>
      <li><em>Follow-up &quot;why&quot;:</em> &quot;How does your reader avoid scanning 20 empty buckets in a quiet channel?&quot; → Maintain a compact per-channel <code>active_buckets</code> index (or sorted bucket list in metadata) so pagination jumps straight to the next non-empty bucket in 1 lookup.</li>
      <li><em>Common mistake:</em> Suggesting synchronously downloading, gunzipping, editing, re-zipping, and re-uploading an archive file inside the user&apos;s HTTP <code>DELETE</code> request (races under concurrent deletes and times out!).</li>
    </ul>
  </li>
</ol>

<h3>9. Step-by-step: run all 3 demos on your machine</h3>

<p>Prerequisites: <strong>Node.js 22.13+</strong> (for built-in <code>node:sqlite</code> without flags; authored on Node v26.8.1; Node 22.5–22.12 needs <code>--experimental-sqlite</code>). All 3 scripts run 100% locally with zero external services and clean up temporary directories automatically. Run from the workspace root:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. 5-year storage sizing, partition explosion table &amp; All-NVMe vs. Hot+R2 cost model</span>
node chay/sysd-7-3-luu-tru/01-uoc-luong-luu-tru-5-nam.mjs

<span class="tok-comment"># 2. Live 4-shard node:sqlite proof: scatter-gather vs. (channel_id, bucket), Tombstone Storm &amp; Request Coalescing</span>
node chay/sysd-7-3-luu-tru/02-phan-manh-bucket-va-coalescing.mjs

<span class="tok-comment"># 3. Live Hot (SQLite) -&gt; Cold (R2-sim .ndjson.gz) 4-phase archiver, Hot&lt;-&gt;Cold scroll-back &amp; GDPR overlay</span>
node chay/sysd-7-3-luu-tru/03-luu-tru-nong-lanh-va-tai-tao.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tighten the Hot window and stress cold reads:</strong> Run <code>HOT_DAYS=30 COLD_READ_TB_MO=100 node chay/sysd-7-3-luu-tru/01-uoc-luong-luu-tru-5-nam.mjs</code>. Confirm that shortening NVMe retention from 90 days to 30 days drops the monthly Tiered R2 bill from <code>$34,194</code> down to <code>$15,537</code> (<code>97.3%</code> savings, <code>36.9×</code> cheaper than All-NVMe), while raising cold reads to <code>100 TB/month</code> widens R2&apos;s advantage over AWS S3 Standard to <code>$12,257/month</code> (<code>$147,082/year</code>).</li>
  <li><strong>Double the shards and the thundering herd:</strong> Run <code>NUM_SHARDS=8 CONCURRENT_READERS=1000 DB_SHARD_SLOTS=20 node chay/sysd-7-3-luu-tru/02-phan-manh-bucket-va-coalescing.mjs</code>. Observe how the wrong shard key (<code>message_id</code>) now hits <code>8/8</code> shards and drags <code>120</code> rows (<code>4.0×</code> excess), while <code>(channel_id, bucket)</code> still touches <code>1/8</code> shards — and Request Coalescing cuts <code>1,000</code> DB queries to <code>1</code> (<code>1000×</code> load drop, completing in ~<code>15 ms</code> instead of ~<code>829 ms</code>).</li>
  <li><strong>Archive 5 out of 6 buckets and verify Cold-to-Hot shrink:</strong> Run <code>TOTAL_BUCKETS=6 HOT_BUCKETS=1 MSGS_PER_BUCKET=2000 node chay/sysd-7-3-luu-tru/03-luu-tru-nong-lanh-va-tai-tao.mjs</code>. Verify that <code>messages_hot</code> shrinks from <code>12,000 → 2,000</code> rows (<code>2360.0 KiB → 412.0 KiB</code>), 5 cold buckets compress <code>7.8×</code> into <code>292.1 KiB</code>, and scrolling across <code>[HOT:b5(14) + COLD:b4(26)]</code> still returns <code>80</code> strictly descending messages with <code>0</code> gaps.</li>
  <li><strong>Self-check design question (try answering before reading the model answer below):</strong> Look at <code>fetchByConvBucket</code> in Demo 2 (<code>while (result.length &lt; limit &amp;&amp; b &gt;= 0)</code>). If a LabFlow course channel was created in 2022, went silent for 2 full years (73 empty 10-day buckets), and then became active again in 2024, what happens when a user scrolls past the 2024 messages? How would you fix it in 1 table/column without changing the <code>messages</code> partition key?</li>
</ol>
<p><strong>Model answer (Task 4):</strong> (1) The naive <code>b--</code> loop fires <strong>73 wasted empty queries</strong> across 2022–2024 shards/R2 before reaching any 2022 message, inflating tail latency. (2) Keep <code>messages</code> unchanged and add a tiny <code>channel_buckets(channel_id, bucket)</code> index table (clustered <code>bucket DESC</code>, populated on first write into a bucket) — or store <code>first_bucket</code> plus a sorted list/bitmap of non-empty bucket IDs in channel metadata / <code>archive_manifests</code>. (3) In the scroll loop, replace <code>b--</code> with a lookup for the next non-empty bucket <code>&lt; b</code> so pagination <strong>jumps straight from the 2024 bucket to the latest 2022 bucket in 1 hop</strong>.</p>
<p><strong>Done when:</strong> All 3 scripts exit with code <code>0</code> under both default and override env vars, Demo 2 prints <code>khop 100% scatter-gather? true</code> and <code>Giam 1000x truy van xuong DB</code>, Demo 3 prints <code>80 tin giam dan lien mach? true</code> and <code>co bi ghi lai khong? false</code>, and your Task 4 answer matches the 3 points above.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Composite Partition Key <code>(channel_id, bucket)</code></span><span class="v">A two-part shard key that co-locates one conversation&apos;s messages on a single logical partition (replicated across <code>RF=3</code> nodes) while slicing history into fixed time windows (e.g., 10 days) so no partition grows unbounded.</span></div>
  <div class="kv"><span class="k">Clustering Key (<code>message_id DESC</code>)</span><span class="v">Determines the physical sort order of rows inside a partition on disk, enabling single sequential reads for newest-first chat pagination.</span></div>
  <div class="kv"><span class="k">Scatter-Gather</span><span class="v">A query pattern that fans out to every shard and merges their results — expensive and tail-latency-prone when the shard key does not match the query filter.</span></div>
  <div class="kv"><span class="k">LSM-Tree (Memtable, SSTable, Compaction)</span><span class="v">Write-optimized storage engine that buffers writes in RAM (Memtable), flushes immutable sorted disk files (SSTables), and periodically merges files to discard obsolete/deleted rows (compaction).</span></div>
  <div class="kv"><span class="k">Tombstone</span><span class="v">A delete marker written to an LSM-Tree database instead of erasing bytes immediately; excessive uncompacted tombstones cause massive read amplification and GC pauses.</span></div>
  <div class="kv"><span class="k">Request Coalescing (Single-Flight)</span><span class="v">Merging multiple identical concurrent requests in an intermediary service so only one query hits the database and all callers share the result.</span></div>
  <div class="kv"><span class="k">TWCS (TimeWindowCompactionStrategy)</span><span class="v">An optional LSM-Tree compaction strategy (not part of Discord&apos;s published schema) that groups SSTables by time window; works well for write-once TTL/archived data, but degrades under heavy explicit deletes or out-of-order writes.</span></div>
  <div class="kv"><span class="k">Verify-before-Delete &amp; Tombstone Overlay</span><span class="v">Confirming checksum and row count of a cold archive object before committing <code>archive_manifests</code> and dropping Hot partitions, and masking later deletes via a lightweight overlay table until scheduled compaction.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Size your tier before picking a database:</strong> <code>cuongthai.com</code> (<code>0.25 TB</code> / 5 yr) stays on 1 PostgreSQL + monthly partitions; <code>LabFlow 50 Universities</code> (<code>15.77B</code> msgs) runs cleanly on PostgreSQL + R2 cold archival; only sustained tens-of-thousands msg/s and multi-terabyte hot sets justify a Wide-Column cluster.</li>
  <li><strong>Always shard chat by <code>(channel_id, bucket)</code> with <code>message_id DESC</code>:</strong> Sharding by <code>message_id</code> forces scatter-gather on every scroll (<code>4/4</code> or <code>8/8</code> shards), while <code>channel_id</code> alone grows unbounded (<code>3,193 MB</code> even for a 50-student group). Adding a 10-day bucket derived from Snowflake/UUIDv7 keeps partitions bounded and reads single-shard.</li>
  <li><strong>Learn the real lessons from Discord (2015 → 2017 → 2023):</strong> MongoDB stalled at ~100M messages when indexes outgrew RAM; Cassandra scaled to trillions across 177 nodes but hit tombstone storms, compaction lag, and JVM GC pauses; C++ ScyllaDB (72 nodes) <strong>plus</strong> Rust Data Services with Request Coalescing cut p99 reads from ~40–125 ms to ~15 ms.</li>
  <li><strong>Never rely on database swaps alone against hot channels:</strong> In Demo 2, 10 lines of <code>inFlight</code> Request Coalescing collapsed <code>500</code> simultaneous hot-channel reads into <code>1</code> DB query and sped up p100 latency by <code>18.6×</code>.</li>
  <li><strong>Tiered Hot (NVMe 90d) + Cold (R2) cuts 5-year bills by ~94%:</strong> In Demo 1&apos;s model, moving 95% of aged messages to compressed Cloudflare R2 blocks dropped monthly storage cost from <code>$573,679</code> to <code>$34,194</code> (<code>16.8×</code> cheaper), with <code>$0</code> egress saving an extra <code>$80,976/year</code> over S3 Standard.</li>
  <li><strong>Archive safely and respect privacy laws:</strong> Always enforce Verify-before-Delete (SHA-256 + row count), reclaim PostgreSQL space via <code>DETACH PARTITION CONCURRENTLY</code> + <code>DROP TABLE</code> (never bulk <code>DELETE</code>), keep cold buckets 100% private, and combine instant <code>cold_tombstones</code> overlays with periodic cold compaction for GDPR compliance.</li>
</ul>

<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Official 2023 engineering post detailing Discord&apos;s migration from 177 Apache Cassandra nodes to 72 ScyllaDB nodes, Rust Data Services with request coalescing, and p99 latency drops.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Table Partitioning &amp; Maintenance</span><span class="lc-sub">Official reference for declarative <code>PARTITION BY RANGE</code>, non-blocking <code>DETACH PARTITION CONCURRENTLY</code>, and avoiding autovacuum/bloat when expiring historical rows.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Documentation — S3-Compatible Zero-Egress Object Storage</span><span class="lc-sub">Official documentation for storing compressed cold message buckets privately on R2 without paying per-GB egress fees when users scroll back through years of history.</span></span>
</a>
<a class="link-card" href="https://www.rfc-editor.org/rfc/rfc9562" target="_blank" rel="noopener">
  <span class="lc-ico">🆔</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 9562 — Universally Unique IDentifiers (UUIDv7)</span><span class="lc-sub">Standard specification for time-ordered 128-bit UUIDv7 identifiers whose leading 48-bit Unix millisecond timestamp lets you derive time buckets deterministically with zero extra lookups.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Case study: chat và trạng thái online</span>
<h2>Lưu hàng tỉ tin nhắn: phân mảnh theo cuộc trò chuyện và khung thời gian, hành trình MongoDB → Cassandra → ScyllaDB của Discord và lưu trữ phân tầng nóng–lạnh</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a>, bạn đã giữ 2.800.000 kết nối WebSocket sống ổn định qua tầng gateway, và ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a>, bạn đã chốt chặt thứ tự tin nhắn, idempotency theo phạm vi và đồng bộ đa thiết bị ở tải đỉnh <code>100.000 tin/giây</code> (<code>30.000 tin/giây</code> trung bình). Giờ tới bài toán sức nặng mà mọi hệ thống chat đều đụng sau năm đầu tiên: <strong>lịch sử chat chỉ có phình ra chứ gần như không teo lại</strong>. Người dùng hiếm khi xoá tin nhắn cũ, nhưng lại kỳ vọng cuộn ngược về 2 năm trước trong dưới một giây mà hoá đơn ổ đĩa NVMe của bạn không đội lên hơn nửa triệu đô mỗi tháng. Trong bài này, bạn sẽ tính dung lượng 5 năm và ngưỡng phình phân vùng (partition), chứng minh vì sao phân mảnh theo <code>(channel_id, bucket)</code> triệt tiêu scatter-gather trên 4 mảnh <code>node:sqlite</code> thật, mổ xẻ hành trình thật của Discord từ MongoDB → Cassandra → ScyllaDB + tầng Rust gộp truy vấn, và tự tay chạy pipeline phân tầng Nóng (NVMe) → Lạnh (<code>.ndjson.gz</code> giả lập Cloudflare R2) có cuộn ngược xuyên suốt lẫn cơ chế xoá GDPR trên kho bất biến.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-9-3-sharding">API &amp; System Design — 9.4 Định danh, phân trang và bộ lọc sống sót qua sharding</a>, <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage — 2.1 Zero egress: giá của R2</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-5-phien-ban-vong-doi">Cloud AWS — 2.5 Phiên bản, luật vòng đời và lớp lưu trữ</a>: vì sao phân trang bằng con trỏ (cursor) thắng offset qua nhiều mảnh, cách UUIDv7 giữ chỉ mục B-tree gọn hơn UUIDv4, và bài toán giá băng thông ra $0 của R2 cùng luật vòng đời cơ bản. Bài này <strong>không</strong> lặp lại những phép đo hay định nghĩa cơ bản đó — thay vào đó đi sâu trọn vẹn vào <strong>kiến trúc lưu trữ hàng tỉ đến hàng nghìn tỉ tin nhắn chat</strong>: khoá phân vùng theo cuộc trò chuyện kết hợp khung thời gian (time bucket), cuộn ngược xuyên ranh giới bucket, bão bia mộ (tombstone storm), các bước ngoặt thật 2017 &amp; 2023 của Discord, kỹ thuật gộp truy vấn (request coalescing) khi kênh nóng bùng nổ, và quy trình đóng gói Nóng/Lạnh Kiểm-chứng-trước-khi-Xoá kèm lớp phủ xoá GDPR.</p></div>

<p>Bài này nối trực tiếp từ <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">Bài 2.5 (Phân mảnh &amp; kiến trúc cell)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Bài 3.1 (Chọn CSDL theo mẫu truy cập)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Bài 3.4 (Lưu trữ đối tượng R2/S3)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2 (Thứ tự &amp; đồng bộ tin nhắn)</a>. Trong Chương 7, bài này phụ trách <strong>lưu trữ bền vững nhiều năm cho tin nhắn</strong>; còn trạng thái online (presence), dấu đang gõ và fan-out nhóm lớn sẽ học ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Bài 7.4</a>.</p>

<h3>1. Vì sao kho lưu trữ tin nhắn chat gãy khác hẳn CRUD thông thường: tủ hồ sơ, bàn làm việc vs. kho tầng hầm, và thang 3 bậc</h3>

<p>Đa số ứng dụng web quen thuộc (đơn hàng thương mại điện tử, hồ sơ sinh viên, danh mục khoá học) đều <strong>đọc nhiều</strong> và <strong>sửa đi sửa lại</strong> trên một tập dòng vừa phải. Kho lưu tin nhắn chat có tính chất vật lý hoàn toàn ngược lại:</p>

<ul>
  <li><strong>Dòng ghi nối đuôi khổng lồ (append-heavy):</strong> Mỗi câu gõ trong nhóm chat là một dòng mới ghi vĩnh viễn. Ở mức trung bình <code>30.000 tin/giây</code>, CSDL phải nuốt <strong>2,592 tỉ dòng mới mỗi ngày</strong> — gần <code>4,73 nghìn tỉ</code> dòng sau 5 năm.</li>
  <li><strong>Độ lệch truy cập cực mạnh theo tuổi tin nhắn (Recency Bias — thiên lệch mới nhất):</strong> Gần như toàn bộ lượt đọc chỉ nhắm vào <strong>50–100 tin mới nhất</strong> của các kênh đang sôi nổi (lúc mở app hoặc bấm thông báo). Tin nhắn cũ hơn 90 ngày gần như nằm im quanh năm — nhưng nếu bạn trả tiền ổ NVMe (ổ SSD tốc độ cực cao) doanh nghiệp cho cả 5 năm lịch sử đóng băng, hơn 90% tiền đĩa đang bị đốt uổng phí.</li>
  <li><strong>Độ lệch cực mạnh theo kênh (Hot Partition — phân vùng nóng):</strong> Một khung chat 1-1 giữa hai sinh viên chỉ gửi 50 tin/ngày; nhưng một kênh thông báo công khai hay máy chủ game lớn có thể bắn <code>500.000+</code> tin/ngày và bị hàng chục nghìn người bấm mở <em>cùng một giây</em> ngay khi admin gọi <code>@everyone</code>.</li>
  <li><strong>Truy vấn khoảng có phạm vi rất chặt (range query):</strong> Trên đường nóng, người dùng gần như không bao giờ hỏi &quot;cho tôi mọi tin do ông X gửi khắp hành tinh&quot;. Câu hỏi áp đảo là: <em>&quot;Cho tôi 50 tin trong <code>channel_id = C</code> ngay trước <code>message_id = M</code>, xếp từ mới nhất xuống cũ nhất.&quot;</em></li>
</ul>

<p><strong>Liên tưởng đời thường để nắm cốt lõi ngay lập tức:</strong></p>
<ul>
  <li><strong>Cất hồ sơ hai lớp — theo từng CLB VÀ theo từng kẹp 10 ngày:</strong> Tưởng tượng lưu thư của 10.000 câu lạc bộ sinh viên vào 4 phòng kho. Nếu xếp theo số thứ tự toàn trường, mỗi lần mở một phòng chat bạn phải lục <em>cả 4 phòng</em>; còn nếu dồn 5 năm thư của một CLB vào chung một cuốn sổ, cuối cùng cuốn sổ sập luôn giá sách. Gom từng CLB vào các <strong>kẹp 10 ngày</strong> (<code>(channel_id, bucket)</code> — phân tích kỹ ở Mục 3) giúp mở chat gần đây vừa nhanh vừa có trần dung lượng.</li>
  <li><strong>Phân tầng nóng–lạnh — mặt bàn làm việc vs. kho tầng hầm:</strong> Giữ 90 ngày gần nhất ngay trên mặt bàn (CSDL NVMe). Kẹp cũ hơn 90 ngày đã khoá sổ thì đóng thành khối nén chuyển xuống kho rẻ Cloudflare R2, ghi vị trí vào thẻ mục lục <code>archive_manifests</code>, và chỉ bê tạm lên bàn phụ (Cold LRU Cache — bộ đệm nhớ tạm khối lạnh) khi có người cuộn ngược về nhiều năm trước.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Chat API không trạng thái (Stateless)</span><span class="lz-v">Kiểm quyền thành viên kênh, áp giới hạn tần suất (siết chặt hơn cho lịch sử lạnh sâu), rồi đẩy yêu cầu <code>(channel_id, before_id, limit)</code> xuống tầng dưới mà không cần biết dữ liệu đang ở mảnh nào hay tầng nóng/lạnh.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Data Service (Gộp truy vấn + Cache khối lạnh LRU)</span><span class="lz-v">Tầng trung gian chuyên trách (như Rust Data Services của Discord) gộp hàng nghìn truy vấn giống hệt nhau thành 1 lệnh DB duy nhất (single-flight — một chuyến bay chung), tính <code>bucket</code> từ Snowflake/UUIDv7 và đệm khối lạnh vừa giải nén trong RAM.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Tầng Nóng (CSDL phân mảnh NVMe / Wide-Column · 90 ngày)</span><span class="lz-v">Lưu các bucket đang chạy &amp; gần đây theo khoá <code>((channel_id, bucket), message_id DESC)</code> cùng hai bảng siêu nhỏ: <code>archive_manifests</code> (chỉ vị trí từng bucket đã đóng băng) và <code>cold_tombstones</code> (dấu xoá/ẩn GDPR cho tin đã lưu lạnh).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Tầng Lạnh (Cloudflare R2 / S3 · Năm 1–5+)</span><span class="lz-v">Các khối <code>.ndjson.gz</code> (hoặc Parquet) bất biến đã kiểm mã băm SHA-256, giá chỉ bằng một phần nhỏ NVMe và hoàn toàn miễn phí băng thông ra (egress $0) trên Cloudflare R2 khi người dùng cuộn ngược nhiều năm.</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ thực tế (<code>cuongthai.com</code> &amp; LabFlow):</strong> Đừng bao giờ đọc bài blog 72 nút ScyllaDB của Discord rồi vội dựng cụm NoSQL từ ngày đầu! Trên 1 VPS <strong>6 GB RAM</strong> duy nhất của <code>cuongthai.com</code> (PostgreSQL + Prisma + Redis + Cloudflare R2), kể cả ở mức trung bình <code>2 tin/giây</code> (<code>172.800</code> tin/ngày), trọn 5 năm lịch sử chat chỉ nặng <code>0,11 TB</code> thô (<code>0,25 TB</code> khi nhân bản) — nằm gọn trong 1 máy PostgreSQL phân vùng theo tháng (<code>PARTITION BY RANGE</code>). Tuy nhiên, hãy nhớ sự cố thật ngày <strong>18/08/2026</strong> trên <code>cuongthai.com</code> khi đĩa VPS tụt còn <strong>1,8 GB</strong> làm deploy chết với lỗi <code>no space left on device</code>: ngay cả ở quy mô nhỏ, bảng tin nhắn/log để phình vô hạn chung ổ đĩa với PostgreSQL sớm muộn cũng làm tràn đĩa nếu bạn không phân vùng và đẩy mảnh cũ sang Cloudflare R2 (băng thông ra <code>$0</code>).</p></div>

<h3>2. Số liệu trước: dung lượng 5 năm, ngưỡng phình phân vùng và chi phí All-NVMe vs. Phân tầng R2</h3>

<p>Trước khi chọn động cơ CSDL hay cỡ bucket, hãy đặt con số thật lên bàn. Demo 1 (<code>chay/sysd-7-3-luu-tru/01-uoc-luong-luu-tru-5-nam.mjs</code>) tính song song 3 bậc quy mô — <code>cuongthai.com</code>, <code>LabFlow 50 trường đại học</code> và <code>LabFlow Chat quy mô toàn cầu</code> (nối tiếp mức trung bình <code>30.000 tin/giây</code> của Bài 7.2) — kèm bảng phình phân vùng qua 4 cỡ bucket và bài toán chi phí 5 năm All-NVMe vs. Nóng+Lạnh. Mọi giả định đều mở qua biến môi trường để bạn tự sửa và đo lại:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-3-luu-tru/01-uoc-luong-luu-tru-5-nam.mjs (trích: ước lượng 5 năm &amp; chi phí phân tầng)</span>
const AVG_MSG_PER_SEC = Number(process.env.AVG_MSG_PER_SEC ?? 30_000);
const MSG_BYTES = Number(process.env.MSG_BYTES ?? 350);                 <span class="tok-comment">// nội dung + metadata + header</span>
const YEARS = Number(process.env.YEARS ?? 5);
const RF = Number(process.env.RF ?? 3);                                 <span class="tok-comment">// hệ số nhân bản RF=3</span>
const HOT_COMPRESS = Number(process.env.HOT_COMPRESS ?? 0.55);          <span class="tok-comment">// nén LZ4/Zstd trên NVMe</span>
const COMPACTION_HEADROOM = Number(process.env.COMPACTION_HEADROOM ?? 1.4);
const HOT_DAYS = Number(process.env.HOT_DAYS ?? 90);
const COLD_COMPRESS = Number(process.env.COLD_COMPRESS ?? 0.25);        <span class="tok-comment">// nén gom khối gzip/zstd (~4:1)</span>
const NVME_USD_PER_TB_MO = Number(process.env.NVME_USD_PER_TB_MO ?? 150);
const R2_USD_PER_TB_MO = Number(process.env.R2_USD_PER_TB_MO ?? 15);    <span class="tok-comment">// $0.015/GB-tháng, $0 egress</span>
const S3_USD_PER_TB_MO = Number(process.env.S3_USD_PER_TB_MO ?? 23);    <span class="tok-comment">// $0.023/GB-tháng</span>
const S3_EGRESS_USD_PER_TB = Number(process.env.S3_EGRESS_USD_PER_TB ?? 90);</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — toàn bộ đầu vào ở Phần A–C là giả định ước lượng công khai để bạn tự điều chỉnh theo hệ của mình):</p>

<div class="out">=== PHAN A: QUY MO TIN NHAN 5 NAM THEO 3 CAP HE THONG ===
Gia dinh chung: 350 B/tin tho | 5 nam (1825 ngay) | RF=3 | nen NVMe=0.55x | du phong compaction=1.4x
He thong                                 | Tin/ngay        | Tong tin 5 nam     | Tho 5 nam   | NVMe 5 nam (RF3) | Khuyen nghi
-----------------------------------------+-----------------+--------------------+-------------+------------------+-----------------------------
cuongthai.com (cong dong nho)            |         172,800 |            0.32 ti |     0.11 TB |          0.25 TB | 1 PostgreSQL + PARTITION RANGE
LabFlow 50 truong dai hoc                |       8,640,000 |           15.77 ti |     5.52 TB |         12.75 TB | PG Partition + R2 archive lanh
LabFlow Chat quy mo toan cau (mac dinh)  |   2,592,000,000 |      4.73 nghin ti | 1,655.64 TB |      3,824.53 TB | Wide-Column + 10-day bucket + R2

=== PHAN B: PHINH PHAN VUNG (UNBOUNDED vs TIME BUCKET) ===
Nguong an toan moi partition Wide-Column: &lt;= 100 MB | Kich thuoc 1 tin tho: 350 B

-- Chat 1-1 binh thuong (50 tin/ngay) --
  Khong bucket (5 nam)       |       91,250 dong |      31.94 MB | AN TOAN
  Bucket 30 ngay             |        1,500 dong |       0.53 MB | AN TOAN
  Bucket 10 ngay (Discord)   |          500 dong |       0.18 MB | AN TOAN
  Bucket 1 ngay              |           50 dong |       0.02 MB | AN TOAN

-- Nhom do an LabFlow (50 SV) (5,000 tin/ngay) --
  Khong bucket (5 nam)       |    9,125,000 dong |   3,193.75 MB | VUOT NGUONG (31.9x)
  Bucket 30 ngay             |      150,000 dong |      52.50 MB | AN TOAN
  Bucket 10 ngay (Discord)   |       50,000 dong |      17.50 MB | AN TOAN
  Bucket 1 ngay              |        5,000 dong |       1.75 MB | AN TOAN

-- Kenh cong khai cuc nong (Mega) (500,000 tin/ngay) --
  Khong bucket (5 nam)       |  912,500,000 dong | 319,375.00 MB | VUOT NGUONG (3,193.8x)
  Bucket 30 ngay             |   15,000,000 dong |   5,250.00 MB | VUOT NGUONG (52.5x)
  Bucket 10 ngay (Discord)   |    5,000,000 dong |   1,750.00 MB | VUOT NGUONG (17.5x)
  Bucket 1 ngay              |      500,000 dong |     175.00 MB | VUOT NGUONG (1.8x)

=== PHAN C: CHI PHI 5 NAM — ALL-NVME vs TANG NONG (90 NGAY) + KHO LANH ===
Gia dinh mo hinh: 30,000 msg/s | NVMe $150/TB-thang | R2 $15/TB-thang ($0 egress) | S3 $23/TB-thang + $90/TB egress | doc lanh 40 TB/thang
  - Tong du lieu tho 5 nam:              1,655.6 TB (4.73 nghin ti tin)
  - All-NVMe (100% nong tren cum DB):    3,824.5 TB NVMe -&gt; $573,679/thang ($6,884,151/nam)
  - Tang nong (90 ngay = 4.93%):       188.6 TB NVMe -&gt; $28,291/thang
  - Tang lanh (1735 ngay = 95.07%):   1,574.0 TB tho -&gt; nen 0.25x con 393.5 TB
      + Dung Cloudflare R2 ($0 egress):  $5,902/thang -&gt; TONG $34,194/thang
      + Dung AWS S3 Standard (+ egress): $12,650/thang -&gt; TONG $40,941/thang
=&gt; Phan tang NVMe (90d) + R2 tiet kiem $539,486/thang (94.0%, re hon 16.8x so voi All-NVMe)!
=&gt; Rieng phi egress + gia luu tru: R2 re hon S3 Standard $6,748/thang ($80,976/nam) cho tang lanh.</div>

<div class="callout warn"><p><strong>Nhìn thẳng vào giả định mô hình — và điểm gãy của cách lưu 1 tệp cho mỗi <code>(channel, bucket)</code> ở quy mô toàn cầu:</strong> Phần C dùng đơn giá tham chiếu minh hoạ (<code>$150/TB-tháng</code> gồm đĩa NVMe + phần chi phí compute cụm DB, <code>$15/TB-tháng</code> Cloudflare R2 Standard với <code>$0</code> egress, <code>$23/TB-tháng</code> AWS S3 Standard + <code>$90/TB</code> egress, tỉ lệ nén lạnh <code>4:1</code>, chưa cộng phí request Class A/B). <strong>Điểm cực quan trọng cần lưu ý:</strong> giả định lưu <em>1 đối tượng R2 riêng cho mỗi <code>(channel_id, bucket)</code></em> <strong>không giữ được ở quy mô toàn cầu</strong>! Ở mức <code>2,592 tỉ tin/ngày</code> (<code>25,92 tỉ</code> tin mỗi cửa sổ 10 ngày), nếu trung bình mỗi kênh chat 1-1 gửi ~500 tin/bucket 10 ngày (Demo 1 Phần B), cách lưu 1 tệp/bucket sẽ đẻ ra <strong>~51,8 triệu đối tượng mỗi 10 ngày</strong> (<strong>~155 triệu lệnh PUT/tháng</strong>, tương đương <strong>~9,5 tỉ tệp nhỏ sau 5 năm</strong> — thậm chí hàng chục tỉ tệp nếu nhiều kênh ít tin hơn). Theo giá hiện hành của Cloudflare R2 Standard cho nhóm thao tác Class A (<code>$4,50 mỗi triệu PUT</code> sau 1 triệu miễn phí/tháng), riêng phí PUT khi đóng gói đã tốn thêm <strong>~$695/tháng</strong> (<strong>~$42.500+</strong> trong 5 năm, và đội lên rất nhiều nếu phải ghi lại tệp cho GDPR). Tệ hơn nữa, nén lẻ một khối nhỏ 500 dòng (~175 KB) của chat 1-1 chỉ đạt tỉ lệ nén thấp hơn xa <code>4:1</code> (thường chỉ ~1,5×–2,5×). Để thực sự đạt nén <code>~4:1</code> và triệt tiêu phí PUT ở quy mô toàn cầu, hệ production phải <strong>đóng khối nhiều kênh trong cùng cửa sổ thời gian thành các tệp lớn 64–256 MB (Parquet hoặc NDJSON nén theo khối)</strong> sắp theo <code>(channel_id, message_id)</code> kèm chỉ mục <strong>byte-range</strong> trong <code>archive_manifests</code> (kéo 9,5 tỉ tệp nhỏ xuống chỉ còn <strong>~3,1 triệu</strong> khối 128 MB — khoảng ~51.000 PUT/tháng, nằm gọn trong hạn mức 1 triệu Class A miễn phí của R2!). Kể cả khi điều chỉnh đơn giá thật, <strong>bậc độ lớn</strong> vẫn giữ nguyên: ôm 95% lịch sử 5 năm trên NVMe nhân bản đắt gấp <strong>~16–17 lần</strong> so với giữ 90 ngày nóng và đóng gói khối lạnh lên kho đối tượng.</p></div>

<p>Ba kết luận thiết kế cốt lõi hiện rõ ngay từ bảng số liệu trên:</p>
<ol>
  <li><strong>Nâng cấp theo từng bậc, không nhảy cóc:</strong> <code>cuongthai.com</code> (<code>0,25 TB</code>) ở yên trên 1 máy PostgreSQL; <code>LabFlow 50 trường đại học</code> (<code>15,77 tỉ</code> tin, <code>12,75 TB</code> nếu ôm hết trên NVMe) thực ra chỉ có <code>~0,63 TB</code> dữ liệu nóng 90 ngày — nghĩa là <strong>PostgreSQL phân vùng theo tháng + đẩy lạnh sang R2</strong> gánh ngon 50 trường mà chưa cần gánh chi phí vận hành Cassandra/ScyllaDB! Theo <em>quy tắc kinh nghiệm ước chừng (chưa phải mốc đo cố định vì phụ thuộc phần cứng, số chỉ mục và cỡ dòng)</em>, 1 máy chủ PostgreSQL tinh chỉnh tốt thường gánh thoải mái <strong>vài nghìn lệnh ghi bền vững/giây</strong> và <strong>tập dữ liệu nóng cỡ vài TB trên NVMe</strong>; chỉ khi tốc độ ghi duy trì lên tới hàng chục nghìn tin/giây hoặc tập nóng phình tới hàng chục TB vượt sức vài mảnh Postgres thì cụm Wide-Column (CSDL cột rộng) mới đáng công vận hành.</li>
  <li><strong>Phân vùng không chặn kích thước sớm muộn cũng nổ:</strong> Ngay cả một nhóm đồ án LabFlow 50 sinh viên (<code>5.000 tin/ngày</code>) cũng phình lên <code>3.193,75 MB</code> (gấp <code>31,9×</code> ngưỡng thoải mái ~100 MB của Cassandra) nếu không chia theo khung thời gian. Thêm <strong>bucket 10 ngày</strong> kéo nó về gọn gàng <code>17,50 MB</code>!</li>
  <li><strong>Một cỡ bucket tĩnh duy nhất không cứu được Mega Channel:</strong> Nhìn cụm cuối Phần B — kênh công khai siêu nóng <code>500.000 tin/ngày</code> vẫn chạm <code>1.750 MB</code> trong bucket 10 ngày và <code>175 MB</code> trong bucket 1 ngày. Vì vậy các hệ quy mô lớn phải kết hợp bucket cố định cho kênh thường với <strong>chia bucket con động (dynamic sub-bucketing)</strong> (hoặc cấu hình bucket 1 ngày/theo giờ riêng trong bảng metadata kênh) cộng thêm <strong>Request Coalescing</strong> chặn phía trước cụm DB.</li>
</ol>

<h3>3. Phân mảnh theo cuộc trò chuyện và khung thời gian: khoá phân vùng, thứ tự gom cụm và phân trang xuyên bucket</h3>

<p>Khi một máy chủ CSDL không còn gánh nổi tốc độ ghi nóng hoặc tập làm việc (working set), bạn buộc phải chọn <strong>khoá phân mảnh / khoá phân vùng (shard key / partition key)</strong>. Như đã thấy ở <a href="/courses/api-design/learn?lessonSlug=api-9-3-sharding">API Design 9.4</a> và <a href="/courses/mongodb/learn?lessonSlug=mgo-7-5-shard-key">MongoDB 7.5 (Chọn shard key)</a>, chọn sai khoá sẽ biến mỗi thao tác mở chat bình thường thành thảm hoạ cho toàn cụm:</p>

<table>
  <thead>
    <tr>
      <th>Cách chọn khoá phân vùng</th>
      <th>Số mảnh chạm mỗi lượt mở chat</th>
      <th>Độ đều khi ghi</th>
      <th>Cỡ phân vùng tối đa (5 năm)</th>
      <th>Đánh giá</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Theo <code>message_id</code></strong></td>
      <td><strong>TẤT CẢ các mảnh (scatter-gather)</strong></td>
      <td>Đều tuyệt đối</td>
      <td>Nhỏ (1 dòng)</td>
      <td><strong>Gãy với chat</strong> — mở 1 kênh phải hỏi mọi nút rồi gộp <code>N × limit</code> dòng.</td>
    </tr>
    <tr>
      <td><strong>Theo <code>author_id</code> (người gửi)</strong></td>
      <td><strong>TẤT CẢ các mảnh</strong> trong chat nhóm</td>
      <td>Lệch (bot / người nhắn nhiều)</td>
      <td>Phình vô hạn</td>
      <td><strong>Gãy với nhóm chat</strong> — nhóm 50 người rải tin ra 50 mảnh khác nhau.</td>
    </tr>
    <tr>
      <td><strong>Chỉ theo <code>channel_id</code></strong></td>
      <td>1 mảnh</td>
      <td>Lệch về các kênh đông</td>
      <td><strong>Phình vô hạn (hàng GB–TB)</strong></td>
      <td><strong>Nguy hiểm ở tải lớn</strong> — kênh đông phình mãi làm nghẽn compaction và RAM.</td>
    </tr>
    <tr>
      <td><strong><code>(channel_id, bucket)</code> + gom cụm <code>message_id DESC</code></strong></td>
      <td><strong>1 mảnh</strong> (chỉ 2 lượt khi cuộn qua ranh giới 10 ngày)</td>
      <td>Rải đều cả theo kênh LẪN theo thời gian</td>
      <td><strong>Có trần cứng</strong> (~17,5 MB cho nhóm sôi nổi; chia động cho mega channel)</td>
      <td><strong>Chuẩn công nghiệp</strong> (Discord 2017/2023) — đọc đĩa tuần tự cực nhanh + ranh giới đóng gói sạch.</td>
    </tr>
  </tbody>
</table>

<p><strong>Lưu ý quan trọng — &quot;1 mảnh (1 shard)&quot; KHÔNG có nghĩa là 1 máy vật lý đơn độc không dự phòng:</strong> Trong Cassandra/ScyllaDB với hệ số nhân bản <code>RF=3</code>, mỗi phân vùng logic <code>(channel_id, bucket)</code> được nhân bản trên <strong>3 nút bản sao (replica)</strong>. Mỗi lệnh đọc hoặc ghi thường chạy ở mức nhất quán <strong><code>LOCAL_QUORUM</code></strong> (cần 2/3 bản sao trong cùng trung tâm dữ liệu đồng thuận): truy vấn chỉ chạm <em>nhóm bản sao của đúng 1 phân vùng logic</em> thay vì rải scatter-gather khắp 72 mảnh toàn cụm, đồng thời vẫn chịu được hỏng 1 nút.</p>

<p><strong>Tính <code>bucket</code> bằng cách nào mà không cần tra thêm bảng phụ?</strong> Nhờ Bài 7.2 và <a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">Bài 3.5</a> đã gắn cho mỗi tin một định danh xếp theo thời gian — <strong>Snowflake</strong> (Twitter, 2010, 64 bit) hoặc <strong>UUIDv7</strong> (RFC 9562, 2024, 128 bit) — với các bit đầu chứa chính xác mốc mili-giây tạo tin, mọi server API không trạng thái đều tính ra số bucket trong đúng <strong>1 phép chia số nguyên</strong>: <code>bucket = Math.floor((extractTsMs(message_id) - EPOCH_MS) / (10 * 86_400_000))</code>. Cách này khớp mượt với <code>seq</code> theo cuộc trò chuyện của Bài 7.2: phòng thường lưu cả <code>message_id</code> (để định tuyến bucket) lẫn <code>seq</code> (để phát hiện rớt khung <code>O(1)</code>), còn kênh công khai siêu nóng bỏ qua <code>seq</code> — vì không thể cấp số tuần tự liền mạch ở tốc độ ghi cực cao mà không khoá/tuần tự hoá — nên dùng thẳng Snowflake <code>message_id</code> làm cả khoá gom cụm lẫn con trỏ phân trang.</p>

<p>Dưới đây là bảng CQL (Cassandra Query Language) cho Cassandra / ScyllaDB kết hợp <strong>khoá phân vùng &amp; thứ tự gom cụm do Discord công bố</strong> — <code>PRIMARY KEY ((channel_id, bucket), message_id) WITH CLUSTERING ORDER BY (message_id DESC)</code> — kèm <strong>mệnh đề <code>TimeWindowCompactionStrategy (TWCS)</code> là gợi ý mở rộng của bài học này</strong> (blog Discord chỉ công bố khoá và thứ tự gom cụm, <em>không</em> nêu TWCS). Đồng thời lưu ý cột <code>message_id bigint</code> giả định dùng <strong>Snowflake 64 bit</strong>: nếu hệ của bạn dùng <strong>UUIDv7 128 bit</strong>, nó <em>không nhét vừa</em> <code>bigint</code> — hãy khai báo kiểu <code>uuid</code> (lưu ý: <code>timeuuid</code> trong CQL là UUIDv1, không phải UUIDv7) và dùng hàm tách 48 bit mốc thời gian Unix từ chuỗi byte UUIDv7. <em>(Đoạn này chỉ minh hoạ CQL, không chạy cục bộ vì máy soạn không chạy daemon Cassandra/ScyllaDB; hành vi định tuyến mảnh và cuộn ngược xuyên bucket tương đương đã chạy kiểm chứng thật trên 4 mảnh <code>node:sqlite</code> ở Demo 2 bên dưới.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Minh hoạ schema CQL cho Cassandra / ScyllaDB (không chạy cục bộ)</span>
<span class="tok-comment">-- Khoá + CLUSTERING ORDER: mẫu công bố của Discord (giả định Snowflake 64-bit; dùng uuid cho UUIDv7 128-bit)</span>
<span class="tok-comment">-- Phần TWCS bên dưới: gợi ý thêm của bài cho dữ liệu ghi một lần có TTL/archive (KHÔNG phải của blog Discord)</span>
CREATE TABLE messages (
    channel_id bigint,
    bucket     int,
    message_id bigint,      <span class="tok-comment">-- Snowflake 64-bit (dùng uuid cho UUIDv7 128-bit, KHÔNG dùng timeuuid vì là UUIDv1)</span>
    author_id  bigint,
    content    text,
    PRIMARY KEY ((channel_id, bucket), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC)
  AND compaction = {
    'class': 'TimeWindowCompactionStrategy',
    'compaction_window_unit': 'DAYS',
    'compaction_window_size': 10
  };

<span class="tok-comment">-- Truy vấn đường nóng: lấy 50 tin trước con trỏ chỉ bằng 1 lát đọc đĩa liên tiếp</span>
SELECT message_id, author_id, content
FROM messages
WHERE channel_id = ? AND bucket = ? AND message_id &lt; ?
LIMIT 50;</code></pre>

<p>Nhìn kỹ vai trò của từng phần trên đĩa: <strong>khoá + thứ tự gom cụm của Discord</strong> (<code>((channel_id, bucket), message_id DESC)</code>) xếp vật lý các tin trong cùng phân vùng từ <strong>mới nhất xuống cũ nhất</strong>, nên lấy 50 tin gần nhất chỉ là một lát đọc đĩa tuần tự trong ĐÚNG MỘT phân vùng logic (đọc ở mức <code>LOCAL_QUORUM</code> qua nhóm bản sao <code>RF=3</code>). Còn <strong>mệnh đề TWCS tuỳ chọn</strong> (gợi ý thêm của bài, không phải của Discord) gom các tệp SSTable theo cửa sổ 10 ngày — rất hợp khi dữ liệu ghi một lần và hết hạn đồng loạt theo TTL hoặc archive, <strong>nhưng lại kém và gây hại khi có nhiều lệnh xoá tường minh hoặc ghi/sửa lệch thời gian</strong> (vì bia mộ và bản ghi đến muộn rải sang cửa sổ cũ làm SSTable cũ không thể xoá sạch gọn).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phân mảnh theo <code>message_id</code> hoặc quên trần kích thước <code>bucket</code>.</strong> Có hai sai lầm kinh điển lặp đi lặp lại trong phòng phỏng vấn lẫn ngoài thực tế: (1) chọn <code>message_id</code> làm shard key vì thấy &quot;ghi đều khắp cụm&quot; — khiến mọi lần mở phòng chat đều phải bắn truy vấn scatter-gather tới <em>tất cả</em> các mảnh, biến cụm 4 mảnh thành tải đọc gấp 4× và cụm 72 mảnh thành tải đọc gấp 72× nơi nút chậm nhất kéo cả p99 đi xuống; (2) chia theo <code>channel_id</code> nhưng quên thêm <code>bucket</code> thời gian — tháng đầu chạy rất mượt, tới năm thứ hai một kênh sôi nổi phình hàng trăm MB làm sập compaction và RAM. Luôn dùng khoá phân vùng kép: <code>(channel_id, bucket)</code>.</p></div>

<p>Thao tác cuộn ngược bước qua các kẹp bucket nằm rải trên nhiều mảnh như thế nào? Đây là sơ đồ đúng 3 kẹp (<code>b2 → b1 → b0</code> trên 2 mảnh <code>shard-3</code> và <code>shard-1</code>) của kênh <code>ch_labflow_40</code> trong Demo 2 ngay bên dưới:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Kẹp b2 · shard-3</span><span class="lz-t">Ngày 21–30 (40 tin)</span><span class="lz-d"><strong>Trang 1</strong> lấy 30 tin mới nhất từ <code>b2@shard-3</code> (chạm 1/4 mảnh). <strong>Trang 2</strong> đọc tiếp từ đây và vét nốt 10 tin cuối của <code>b2</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Kẹp b1 · shard-1</span><span class="lz-t">Ngày 11–20 (40 tin)</span><span class="lz-d">Còn thiếu 20 tin (<code>30 − 10</code>), vòng lặp bước sang <code>b1@shard-1</code> lấy 20 tin đầu → ghép liền mạch <code>b2@shard-3 -&gt; b1@shard-1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Kẹp b0 · shard-3</span><span class="lz-t">Ngày 1–10 (40 tin)</span><span class="lz-d">Hoàn toàn không bị đụng tới ở Trang 1 và Trang 2; chỉ truy vấn khi người dùng cuộn sâu quá <code>b1</code> (hoặc đọc từ kho lạnh R2 khi đã đóng gói).</span></div>
</div>

<p>Hãy chứng minh Phần A chạy thật trên <strong>4 mảnh <code>node:sqlite</code></strong> trong Demo 2 (<code>chay/sysd-7-3-luu-tru/02-phan-manh-bucket-va-coalescing.mjs</code>): ta nạp <code>4.800</code> tin của <code>40</code> kênh trải qua <code>3</code> bucket 10 ngày vào hai cụm 4 mảnh song song (một cụm chia sai theo <code>message_id</code>, một cụm chia đúng theo <code>(channel_id, bucket)</code>), rồi cuộn ngược xuyên qua ranh giới bucket 2 → bucket 1:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-3-luu-tru/02-phan-manh-bucket-va-coalescing.mjs (trích: Phần A đọc xuyên bucket)</span>
function fetchByConvBucket(ch, startBucket, beforeId, limit) {
  let shardsTouched = 0;
  let rowsFetchedFromShards = 0;
  const result = [];
  const bucketsVisited = [];

  let b = startBucket;
  while (result.length &lt; limit &amp;&amp; b &gt;= 0) {
    const need = limit - result.length;
    const shardIdx = hashToShard(ch + ':' + b, NUM_SHARDS);
    shardsTouched++;
    bucketsVisited.push('b' + b + '@shard-' + shardIdx);
    const sql =
      beforeId == null
        ? 'SELECT channel_id, bucket, message_id, body FROM messages WHERE channel_id = ? AND bucket = ? ORDER BY message_id DESC LIMIT ?'
        : 'SELECT channel_id, bucket, message_id, body FROM messages WHERE channel_id = ? AND bucket = ? AND message_id &lt; ? ORDER BY message_id DESC LIMIT ?';
    const rows =
      beforeId == null
        ? shardsByConv[shardIdx].prepare(sql).all(ch, b, need)
        : shardsByConv[shardIdx].prepare(sql).all(ch, b, beforeId, need);
    rowsFetchedFromShards += rows.length;
    result.push(...rows);
    b--;
  }
  return { page: result, shardsTouched, rowsFetchedFromShards, bucketsVisited };
}</code></pre>

<p>Output thật của Phần A (đo trên máy soạn macOS arm64, Node v26.8.1):</p>

<div class="out">=== PHAN A: PHAN MANH TREN 4 MANH NODE:SQLITE THAT (4,800 tin / 40 kenh / 3 bucket 10 ngay) ===
  1) Shard theo message_id (SAI - scatter-gather):
     - Cham 4/4 manh | keo du 103 dong de tra 30 tin (3.4x du lieu)
  2) Shard theo (channel_id, bucket) — Trang 1 (30 tin moi nhat):
     - Cham 1/4 manh [b2@shard-3] | keo dung 30 dong | khop 100% scatter-gather? true
  3) Cuon nguoc Trang 2 (30 tin tiep theo, xuyen ranh gioi bucket 2 -&gt; bucket 1):
     - Cham 2 luot [b2@shard-3 -&gt; b1@shard-1] | tra 30 tin (10 tin tu b2 + 20 tin tu b1)
     - Tong 60 tin giam dan nghiem ngat, 0 trung, 0 thieu? true</div>

<p>Nhìn kết quả đối chiếu là hiểu ngay: ở Trang 1, chia theo <code>(channel_id, bucket)</code> chỉ chạm <strong>1/4 mảnh</strong> và kéo đúng <code>30</code> dòng (khớp 100% kết quả scatter-gather), trong khi chia theo <code>message_id</code> chạm đủ <strong>4/4 mảnh</strong> và phải kéo dư <code>103</code> dòng qua mạng rồi vứt đi 73 dòng! Sang Trang 2, khi <code>bucket 2</code> trên <code>shard-3</code> chỉ còn <code>10</code> tin, vòng lặp tự bước sang <code>bucket 1</code> trên <code>shard-1</code> lấy nốt <code>20</code> tin, trả về tổng <code>60</code> tin giảm dần nghiêm ngặt không thiếu, không trùng một dòng nào.</p>

<h3>4. Hành trình lưu trữ thật của Discord: MongoDB → Cassandra → ScyllaDB + Rust Data Services</h3>

<p>Hiếm có case study công khai nào dạy kiến trúc lưu trữ thực chiến hay hơn hai bài blog kỹ thuật chính thức của Discord: <em>&quot;How Discord Stores Billions of Messages&quot;</em> (01/2017) và <em>&quot;How Discord Stores Trillions of Messages&quot;</em> (03/2023). Điều quan trọng nhất cần nhớ: Discord <strong>không</strong> bắt đầu bằng ScyllaDB — họ chỉ nâng cấp khi chạm đúng nút thắt thật trên production:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Giai đoạn 1 · 2015</span><span class="lz-t">MongoDB Replica Set</span><span class="lz-d">Ra mắt MVP nhanh với chỉ mục phức hợp <code>(channel_id, created_at)</code>. Tới mốc khoảng <strong>100 triệu tin nhắn</strong> (11/2015), tập dữ liệu + chỉ mục không còn lọt vừa RAM → đĩa bị giật đọc/ghi ngẫu nhiên (disk thrashing), độ trễ vọt khó lường.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 2 · 2017–2022</span><span class="lz-t">Apache Cassandra (12 → 177 nút)</span><span class="lz-d">Động cơ LSM-Tree ghi nối đuôi + bucket 10 ngày <code>((channel_id, bucket), message_id DESC)</code> (mục tiêu &lt;100 MB) mở rộng lên nghìn tỉ tin. Gặp <strong>bão bia mộ (tombstone storm)</strong> (2017), tới 2022 dính <strong>đóng băng JVM GC (dọn rác Java)</strong>, tồn đọng compaction và kênh nóng (<code>p99 đọc ~40–125 ms</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 3 · 2023</span><span class="lz-t">ScyllaDB (72 nút) + Rust Data Services</span><span class="lz-d">Động cơ C++ chia lõi độc lập (shard-per-core, không có JVM GC) thu gọn <strong>177 → 72 nút</strong>. Tầng trung gian <strong>Rust Data Services</strong> bổ sung <strong>Request Coalescing (gộp truy vấn trùng)</strong> chắn bão đọc kênh nóng → <code>p99 đọc ổn định ~15 ms</code>, <code>ghi ~5 ms</code>.</span></div>
</div>

<p>Hãy mổ xẻ <strong>từng bài học kỹ thuật</strong> đằng sau mỗi bước nhảy để bạn biết khi nào áp dụng và trả lời sắc bén khi phỏng vấn:</p>

<ul>
  <li><strong>Bài học Giai đoạn 1 (MongoDB → ~100 triệu tin):</strong> Như bạn đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">Bài 3.1</a>, các CSDL dùng cây B-Tree (MongoDB WiredTiger, PostgreSQL, MySQL) chạy rất nhanh chừng nào tập chỉ mục đang dùng (working set) còn nằm gọn trong RAM. Trong chat, người dùng ở hàng nghìn kênh cùng đọc và chèn rải rác khắp cây B-Tree. Ngay khi chỉ mục tràn khỏi RAM, mỗi lần cập nhật trang lá ngẫu nhiên đều kéo theo I/O đĩa ngẫu nhiên khiến độ trễ nhảy dựng đứng.</li>
  <li><strong>Bài học Giai đoạn 2 (Sự cố bão Tombstone của Cassandra &amp; JVM GC pause):</strong> Trước hết, <strong>cơ chế LSM-Tree gói gọn trong một câu:</strong> mọi lệnh ghi đi thẳng vào RAM (vào <strong>Memtable</strong> kèm nhật ký nối đuôi commit log) rồi xả dần xuống đĩa thành các tệp đã sắp xếp bất biến (<strong>SSTable</strong> — Sorted String Table); định kỳ hệ thống chạy tiến trình gộp các tệp trùng nhau và loại bỏ bản ghi cũ gọi là <strong>compaction (nén gộp)</strong>, còn xoá một dòng <em>không</em> tẩy byte trên đĩa ngay mà ghi nối thêm một dấu xoá gọi là <strong>tombstone (bia mộ)</strong>. Trong bài blog năm 2017, Discord kể một sự cố thật: một máy chủ công khai gọi API xoá hàng triệu tin nhắn cho đến khi chỉ còn đúng 1 tin sống trong kênh. Mỗi lần có người mở kênh đó, Cassandra phải quét qua <em>hàng triệu bia mộ</em> trong bộ nhớ mới chạm được tới 1 tin còn sống, gây ra các đợt <strong>JVM Garbage Collection (GC — dọn rác Java)</strong> đóng băng toàn nút (stop-the-world)! Discord xử lý bằng cách hạ thời hạn giữ bia mộ (<code>gc_grace_seconds</code>) từ 10 ngày xuống còn 2 ngày (kèm tác vụ repair hằng đêm) và kiểm soát truy vấn vào kênh toàn bia mộ. Dù vậy, đến đầu năm 2022 khi cụm lên <strong>177 nút Cassandra</strong> chứa hàng nghìn tỉ tin, gánh nặng vận hành bùng nổ: JVM GC đóng băng bất ngờ, compaction chạy không kịp tốc độ ghi, và các kênh nóng vẫn đẩy độ trễ p99 đọc dao động <strong>~40–125 ms</strong> (p99 ghi ~5–70 ms).</li>
  <li><strong>Bài học Giai đoạn 3 (ScyllaDB + Rust Data Services = Đổi động cơ + Thêm lá chắn kiến trúc):</strong> Năm 2023, Discord làm <strong>hai</strong> việc song song — và người mới rất hay quên mất việc thứ hai:
    <ol>
      <li><strong>Đổi động cơ (177 nút Cassandra → 72 nút ScyllaDB):</strong> ScyllaDB nói chung giao thức CQL với Cassandra (nên thiết kế bảng <code>((channel_id, bucket), message_id)</code> gần như giữ nguyên!), nhưng được viết bằng <strong>C++</strong> theo kiến trúc <strong>shard-per-core</strong> (dựng trên framework C++ <strong>Seastar</strong>: mỗi nhân CPU sở hữu riêng vùng RAM, hàng đợi đĩa và tập phân vùng của mình, không phải tranh khoá giữa các nhân và không có bộ dọn rác JVM). Chưa tới một nửa số máy chủ đã gánh trọn tải hàng nghìn tỉ tin với độ trễ đuôi cực kỳ ổn định.</li>
      <li><strong>Lớp lá chắn (Rust Data Services có Request Coalescing — gộp truy vấn):</strong> Kể cả CSDL viết bằng C++ vẫn gục nếu 10.000 người cùng bấm vào thông báo và bắn 10.000 câu <code>SELECT ... WHERE channel_id = X AND bucket = Y LIMIT 50</code> y hệt nhau trong cùng 15 ms! Discord đặt tầng <strong>Rust Data Services</strong> không trạng thái chắn giữa API và ScyllaDB để làm <strong>Request Coalescing (Single-Flight — đi chung một chuyến bay)</strong>: yêu cầu đầu tiên bắn đúng 1 truy vấn xuống DB; 9.999 yêu cầu giống hệt tới cùng lúc sẽ đăng ký chờ đúng Promise/Future đang bay đó và nhận chung kết quả. Kết hợp với ScyllaDB, p99 đọc của Discord hạ về ổn định quanh <strong>~15 ms</strong> và p99 ghi còn <strong>~5 ms</strong>.</li>
    </ol>
  </li>
</ul>

<table>
  <thead>
    <tr>
      <th>Phương án lưu trữ</th>
      <th>Động cơ đĩa &amp; Runtime</th>
      <th>Rủi ro độ trễ đuôi &amp; GC</th>
      <th>Lá chắn kênh nóng (Hot Partition)</th>
      <th>Phù hợp nhất khi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>PostgreSQL + <code>PARTITION BY RANGE</code></strong></td>
      <td>B-Tree + MVCC (C)</td>
      <td>Không có JVM GC; cần coi chừng phình <code>VACUUM</code></td>
      <td>PgBouncer + Redis / gộp truy vấn</td>
      <td>Startup tới công ty vừa (~10–20 tỉ dòng khi kết hợp kho lạnh R2)</td>
    </tr>
    <tr>
      <td><strong>MongoDB Replica Set / Sharded</strong></td>
      <td>WiredTiger B-Tree (C++)</td>
      <td>Giật đĩa mạnh nếu chỉ mục tràn RAM</td>
      <td>Bắt buộc shard key <code>(channel_id, bucket)</code></td>
      <td>MVP nhanh (&lt;100 triệu tin) hoặc metadata tài liệu linh hoạt</td>
    </tr>
    <tr>
      <td><strong>Apache Cassandra</strong></td>
      <td>LSM-Tree (Java / JVM)</td>
      <td>Đóng băng JVM GC + dồn compaction khi cụm &gt;100 nút</td>
      <td>Bucket thời gian + hạ <code>gc_grace_seconds</code></td>
      <td>Đội lớn ghi nặng đã có sẵn kinh nghiệm vận hành JVM/Cassandra</td>
    </tr>
    <tr>
      <td><strong>ScyllaDB + Data Services (Coalescing)</strong></td>
      <td>LSM-Tree shard-per-core (C++) + proxy Rust/Go</td>
      <td>p99 cực đều (~15 ms đọc / ~5 ms ghi ở Discord)</td>
      <td>Bucket 10 ngày + gộp truy vấn Single-Flight</td>
      <td>Chat quy mô khổng lồ (hàng trăm tỉ tới hàng nghìn tỉ tin nhắn)</td>
    </tr>
  </tbody>
</table>

<p>Giờ hãy minh hoạ trực quan <strong>cả hai</strong> bài học của Discord trong Demo 2 Phần B &amp; C (<code>chay/sysd-7-3-luu-tru/02-phan-manh-bucket-va-coalescing.mjs</code>): trước tiên mô phỏng khuếch đại đọc do bia mộ trên <code>50.000</code> dòng SQLite (<code>49.990</code> dòng đánh dấu xoá nằm đè trên <code>10</code> tin sống), sau đó thả <code>500</code> người đọc cùng lúc vào một kênh nóng (giả lập mảnh DB có 25 khe đọc đồng thời, 15 ms/truy vấn) khi không có và có Request Coalescing:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-3-luu-tru/02-phan-manh-bucket-va-coalescing.mjs (trích: Phần C Request Coalescing)</span>
const inFlight = new Map();

function coalescedRead(key) {
  if (inFlight.has(key)) return inFlight.get(key);  <span class="tok-comment">// Đi chung đúng truy vấn DB đang bay!</span>
  const promise = shardSem2(async () =&gt; {
    dbHitsCoalesced++;
    await sleep(SIM_DB_LATENCY_MS);
    return { key, count: 50, topId: 999_001 };
  }).finally(() =&gt; {
    inFlight.delete(key);                           <span class="tok-comment">// Luôn dọn khoá kể cả khi lỗi</span>
  });
  inFlight.set(key, promise);
  return promise;
}</code></pre>

<p>Output thật của Phần B &amp; C (đo trên máy soạn macOS arm64, Node v26.8.1 — một lần chạy; số mili-giây có thể xê dịch nhẹ theo CPU):</p>

<div class="out">=== PHAN B: BAO TOMBSTONE (50,000 dong, 49,990 bia mo, chi 10 tin song) ===
  - Truoc compaction: phai quet 50,000 dong de lay 10 tin song -&gt; khuech dai doc 5000x (35.67 ms)
  - Sau compaction:   chi quet 10 dong de lay 10 tin song -&gt; khuech dai doc 1.0x (0.04 ms)

=== PHAN C: REQUEST COALESCING (SINGLE-FLIGHT) — 500 NGUOI CUNG MO 1 KENH NONG (DB 25 slot, 15 ms/query) ===
  - Khong gop truy van (xep hang tren DB):  500 truy van DB | p100 hoan tat 337.6 ms
  - Co Request Coalescing (inFlight Map):   1 truy van DB | p100 hoan tat 18.2 ms
=&gt; Giam 500x truy van xuong DB | nhanh hon 18.6x duoi bao doc | 100% caller hop le? true</div>

<p>Dừng lại nhìn hai con số bạn vừa tự đo được: (1) trước khi compaction dọn bia mộ, quét qua <code>49.990</code> bia mộ để lấy <code>10</code> tin sống gây <strong>khuếch đại đọc 5.000 lần</strong> (<code>35,67 ms</code> so với <code>0,04 ms</code>). <strong>Lưu ý quan trọng:</strong> Phần B chỉ là <strong>mô phỏng khuếch đại đọc trên SQLite, không phải đo Cassandra thật</strong> — con số mili-giây đó là chi phí quét hàng của SQLite; trong bão tombstone thật trên Cassandra, hàng triệu bia mộ làm sập nút bằng áp lực heap và đóng băng JVM GC chứ không chỉ chậm quét. (2) Khi <code>500</code> người cùng mở 1 kênh nóng, chỉ 10 dòng <code>inFlight</code> Map gộp truy vấn đã cắt số lần chạm DB đi <strong>500 lần</strong> (<code>500 → 1</code>) và rút độ trễ p100 nhanh hơn <strong>18,6 lần</strong> (<code>337,6 ms → 18,2 ms</code>) — đúng nguyên lý của Rust Data Services ở Discord (và kỹ thuật chống giẫm đạp cache bạn đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">Bài 3.2</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng chỉ cần &quot;đổi sang ScyllaDB&quot; là hết chết vì kênh nóng.</strong> Chuyển từ Cassandra viết bằng Java sang ScyllaDB viết bằng C++ triệt tiêu đóng băng JVM GC và tăng mạnh thông lượng mỗi nhân CPU, nhưng một phân vùng <code>(channel_id, bucket)</code> vẫn chỉ nằm trên một mảnh/nhân CPU chủ (cùng các bản sao). Nếu 10.000 người bấm mở cùng một kênh thông báo mà phía trước không có <strong>Request Coalescing</strong> (và không định tuyến đồng nhất để yêu cầu cùng kênh rơi vào cùng worker Data Service!), nhân CPU đó vẫn bão hoà. Luôn đi đôi nâng cấp động cơ lưu trữ với gộp truy vấn Single-Flight định tuyến theo <code>channel_id</code>.</p></div>

<h3>5. Đẩy tin nhắn cũ sang kho rẻ: phân tầng Nóng/Lạnh, Kiểm-chứng-trước-khi-Xoá, cuộn ngược xuyên suốt và xoá GDPR</h3>

<p>Demo 1 đã chỉ rõ: ôm 5 năm chat trên NVMe nhân bản ngốn <code>$573.679/tháng</code>, còn giữ 90 ngày nóng + đẩy 1.735 ngày cũ nén sang Cloudflare R2 chỉ tốn <code>$34.194/tháng</code> (<strong>rẻ hơn 94,0%</strong>). Nhưng di dời hàng tỉ dòng ra khỏi CSDL đang chạy mà không mất một tin nào — đồng thời vẫn để sinh viên cuộn ngược mượt về 2 năm trước hoặc xoá tin nhắn cũ — đòi hỏi quy trình <strong>đóng gói 4 pha chặt chẽ</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pha 1 · Đóng sổ &amp; Xuất</span><span class="lz-t">Đọc bucket đã đóng băng sau độ trễ an toàn</span><span class="lz-d">Chỉ đóng gói các bucket cũ hẳn ngoài cửa sổ Nóng <strong>cộng thêm độ trễ an toàn</strong> (vd <code>&gt; 90 ngày + 24 giờ</code>) để đón trọn lệch đồng hồ và tin retry đến muộn. Khi bucket đã chuyển sang trạng thái <code>ARCHIVED</code>, mọi lệnh ghi muộn, backfill hay sửa tin đều bị từ chối theo luật sản phẩm hoặc định tuyến vào bảng phủ (<code>cold_mutations</code> / <code>cold_tombstones</code>), không bao giờ ghi trôi vào phân vùng nóng sắp gỡ.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2 · Đóng khối, Nén &amp; Đẩy R2</span><span class="lz-t">Gzip/Parquet + SHA-256 → R2 riêng tư</span><span class="lz-d">Ở quy mô nhỏ/vừa (như Demo 3), nén 1 tệp cho mỗi <code>(channel, bucket)</code> (<code>messages/{ch}/bucket_{b}.ndjson.gz</code>) rất gọn. Ở quy mô toàn cầu, phải <strong>đóng gói nhiều kênh cùng cửa sổ thời gian thành khối lớn 64–256 MB (Parquet hoặc NDJSON nén khối)</strong> sắp theo <code>(channel_id, message_id)</code> để tránh hàng tỉ lệnh PUT nhỏ (<code>$4,50/triệu</code> Class A trên R2) và nén kém, kèm chỉ mục <code>(object_key, byte_offset, byte_length)</code> trong <code>archive_manifests</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 3 · Kiểm-chứng &amp; Ghi Manifest TRƯỚC</span><span class="lz-t">Đọc ngược kiểm băm + chốt <code>archive_manifests</code></span><span class="lz-d">Tuyệt đối không tin mù mã <code>200 OK</code> lúc upload! Đọc ngược tệp vừa đẩy kiểm khớp 100% SHA-256 và số dòng, rồi mới ghi <code>state = &apos;ARCHIVED&apos;</code> vào <code>archive_manifests</code> <strong>trước khi</strong> đụng vào dữ liệu Nóng. Vì trình đọc luôn tra <code>archive_manifests</code> trước, người dùng đang cuộn chuyển mượt sang R2 không hề rớt tin.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 4 · Thu hồi đĩa Nóng SAU</span><span class="lz-t">Gỡ phân vùng sau khi chốt manifest</span><span class="lz-d">Chỉ chạy <em>sau khi</em> <code>archive_manifests</code> đã commit (và chờ gọn các lượt đọc nóng đang dở): trên PostgreSQL, chạy <code>DETACH PARTITION CONCURRENTLY</code> + <code>DROP TABLE</code> để trả ngay NVMe không gây bão VACUUM. Trên Cassandra/ScyllaDB (khi dùng TWCS + TTL đồng nhất), các SSTable cửa sổ cũ hết hạn được xoá gọn nguyên tệp.</span></div>
</div>

<p><strong>Thứ tự an toàn khi cắt đọc từ Nóng sang Lạnh lúc người dùng vẫn đang cuộn:</strong> Archiver chạy song song với lưu lượng đọc thật, nên bắt buộc giữ đúng trình tự <strong>(1) đẩy &amp; kiểm chứng tệp lạnh → (2) ghi <code>archive_manifests (state = &apos;ARCHIVED&apos;)</code> trước → (3) mọi lượt đọc luôn tra <code>archive_manifests</code> trước → (4) <code>DETACH</code>/<code>DROP</code> phân vùng nóng sau</strong>. Nhờ hai bản sao chồng lấn ngắn giữa bước 2 và bước 4, không một người đọc nào thấy dữ liệu bị hụt.</p>

<p>Với những đội đi từ PostgreSQL (<code>cuongthai.com</code> và <code>LabFlow 50 trường</code>), đây là bộ schema SQL chuẩn production kết hợp phân vùng theo tháng, bảng mục lục lạnh (có sẵn cột chỉ mục byte-range cho khối đóng gói nhiều kênh) và lớp phủ xoá GDPR <em>(đoạn này minh hoạ DDL PostgreSQL, không chạy cục bộ vì máy soạn không chạy daemon PostgreSQL; toàn bộ archiver 4 pha, trình đọc Hot↔Cold và lớp phủ xoá đã chạy thật trên <code>node:sqlite</code> + tệp gzip trong Demo 3 ngay dưới)</em>:</p>

<pre><code class="language-sql"><span class="tok-comment">-- Minh hoạ schema Nóng/Lạnh PostgreSQL &amp; gỡ phân vùng không bloat (không chạy cục bộ)</span>
CREATE TABLE messages_hot (
    channel_id  bigint      NOT NULL,
    bucket      int         NOT NULL,
    message_id  bigint      NOT NULL,  <span class="tok-comment">-- Snowflake 64-bit (dùng uuid nếu dùng UUIDv7 128-bit)</span>
    author_id   bigint      NOT NULL,
    created_at  timestamptz NOT NULL,
    body        text        NOT NULL,
    PRIMARY KEY (channel_id, bucket, message_id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE messages_hot_2026_01 PARTITION OF messages_hot
    FOR VALUES FROM ('2026-01-01 00:00:00Z') TO ('2026-02-01 00:00:00Z');

CREATE TABLE archive_manifests (
    channel_id  bigint  NOT NULL,
    bucket      int     NOT NULL,
    object_key  text    NOT NULL,
    byte_offset bigint  NOT NULL DEFAULT 0,  <span class="tok-comment">-- vị trí byte bắt đầu trong khối nhiều kênh</span>
    byte_length int     NOT NULL DEFAULT 0,  <span class="tok-comment">-- độ dài byte để đọc bằng HTTP Range GET</span>
    row_count   int     NOT NULL,
    min_id      bigint  NOT NULL,
    max_id      bigint  NOT NULL,
    sha256      text    NOT NULL,
    state       text    NOT NULL CHECK (state IN ('ARCHIVED', 'REWRITING')),
    PRIMARY KEY (channel_id, bucket)
);

CREATE TABLE cold_tombstones (
    channel_id  bigint      NOT NULL,
    bucket      int         NOT NULL,
    message_id  bigint      NOT NULL,
    deleted_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (channel_id, bucket, message_id)
);

<span class="tok-comment">-- Pha 4 sau khi 100% bucket của tháng 2026-01 đã kiểm khớp trong archive_manifests:</span>
ALTER TABLE messages_hot DETACH PARTITION messages_hot_2026_01 CONCURRENTLY;
DROP TABLE messages_hot_2026_01;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy <code>DELETE FROM messages WHERE created_at &lt; now() - interval &apos;90 days&apos;</code> trên PostgreSQL (hoặc xoá bảng nóng trước khi kiểm lại R2).</strong> Thứ nhất, chạy <code>DELETE</code> hàng triệu dòng sinh WAL khổng lồ, để lại hàng triệu dead tuple (bản ghi chết), làm autovacuum quay cuồng và <strong>tệp trên đĩa vẫn KHÔNG hề co lại</strong> (như bạn đã thấy ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL 14.3 — VACUUM và bloat</a>). Luôn phân vùng bảng theo thời gian (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-4-phan-manh">PostgreSQL 15.4</a>) rồi <code>DETACH</code> + <code>DROP</code> nguyên phân vùng! Thứ hai, nếu cron xoá bảng nóng ngay sau cú upload mà không đọc ngược kiểm SHA-256 và số dòng, một lỗi mạng cắt dở sẽ làm mất sạch dữ liệu lịch sử vĩnh viễn.</p></div>

<p>Giờ hãy chạy thật trọn vẹn archiver 4 pha, trình đọc thống nhất xuyên ranh giới Nóng↔Lạnh có Cold LRU Block Cache, và cơ chế xoá tin trên kho lạnh bất biến trong Demo 3 (<code>chay/sysd-7-3-luu-tru/03-luu-tru-nong-lanh-va-tai-tao.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-3-luu-tru/03-luu-tru-nong-lanh-va-tai-tao.mjs (trích: Kiểm-chứng-trước-khi-Xoá &amp; Trình đọc thống nhất)</span>
<span class="tok-comment">// Pha 3: Đọc ngược từ thư mục giả lập R2, kiểm SHA-256 và đúng số dòng trước khi chạm messages_hot</span>
const readBackGz = fs.readFileSync(absObjPath);
const verifyHash = sha256Hex(readBackGz);
const verifyLines = zlib.gunzipSync(readBackGz).toString('utf8').trim().split('&#92;n').length;
if (verifyHash !== checksum || verifyLines !== rows.length) {
  throw new Error('Verify failed for bucket ' + b);
}

<span class="tok-comment">// Trình đọc cuộn ngược: thấy archive_manifests báo ARCHIVED thì tải .ndjson.gz (có LRU cache) + áp cold_tombstones</span>
const block = loadColdBucket(channelId, b);
const tombstones = getColdTombstones(channelId, b);
for (const msg of block) {
  if (beforeId != null &amp;&amp; msg.message_id &gt;= beforeId) continue;
  const sanitized = tombstones.has(msg.message_id)
    ? { ...msg, body: '[deleted]', deleted: true }
    : { ...msg, deleted: false };
  out.push(sanitized);
  if (out.length === limit) break;
}</code></pre>

<p>Output chạy thật của Demo 3 (đo trên máy soạn macOS arm64, Node v26.8.1 — một lần chạy; số mili-giây tuỳ SSD/CPU):</p>

<div class="out">=== BUOC 1: KHOI TAO TANG NONG (4 bucket x 3,000 tin) ===
  - Tong so dong trong messages_hot: 12,000 | kich thuoc tep SQLite: 2360.0 KiB

=== BUOC 2: CHUYEN BUCKET CU (&lt; 2) SANG KHO LANH R2 (.ndjson.gz) ===
  - Bucket 0: 3,000 tin | NDJSON tho 685.9 KiB -&gt; .ndjson.gz 87.2 KiB (nen 7.9x) | SHA-256 3667a8b112af OK
  - Bucket 1: 3,000 tin | NDJSON tho 686.4 KiB -&gt; .ndjson.gz 87.2 KiB (nen 7.9x) | SHA-256 065abd93dd41 OK
  =&gt; Bang nong messages_hot giam tu 12,000 -&gt; 6,000 dong | SQLite 2360.0 KiB -&gt; 1176.0 KiB
  =&gt; Kho lanh luu 6,000 tin chi ton 174.4 KiB (nho hon 7.9x so voi NDJSON tho 1372.3 KiB)!

=== BUOC 3: CUON NGUOC XUYEN RANH GIOI HOT &lt;-&gt; COLD ===
  - Trang xuyen ranh gioi (40 tin): nguon [HOT:b2(14) + COLD:b1(26)] | Cold Miss (giai nen .gz): 3.15 ms
  - Trang tiep theo trong Cold (40 tin): nguon [COLD:b1(40)] | Cold Cache Hit: 0.06 ms
  - Thong ke R2: 1 lan doc/giai nen R2, 1 lan trung Cache | 80 tin giam dan lien mach? true

=== BUOC 4: XOA TIN TREN TEP LANH BAT BIEN (TOMBSTONE OVERLAY) ===
  - Tin message_id=1002995 (bucket 0) sau khi chen cold_tombstones -&gt; body=&quot;[deleted]&quot;, deleted=true
  - Tep messages/ch_labflow_swp391/bucket_0000.ndjson.gz co bi ghi lai khong? false (SHA-256 giu nguyen 3667a8b112af)</div>

<p>Soi từng chi tiết của lần chạy vừa rồi:</p>
<ul>
  <li><strong>Nén thật + thu hồi đĩa Nóng tức thì:</strong> Đóng gói bucket 0 &amp; 1 cắt ngay một nửa tệp SQLite nóng (<code>2360,0 → 1176,0 KiB</code>), trong khi toàn bộ <code>6.000</code> tin lạnh nằm gọn trong đúng <code>174,4 KiB</code> (nhỏ hơn <code>7,9×</code> so với NDJSON thô — lưu ý thực tế văn bản chat tự nhiên đa dạng từ vựng hơn dữ liệu sinh mẫu nên thường nén được khoảng <code>3×–5×</code>, đó là lý do Demo 1 đặt giả định thận trọng <code>4×</code> = <code>0,25x</code>!).</li>
  <li><strong>Trải nghiệm cuộn ngược không thấy đường nối:</strong> Khi sinh viên cuộn qua mốc 90 ngày, API ghép liền <code>14</code> tin từ <code>HOT:b2</code> với <code>26</code> tin từ <code>COLD:b1</code> trong <code>3,15 ms</code>. Trang cuộn kế tiếp trúng ngay Cold Block LRU Cache chỉ mất <strong><code>0,06 ms</code></strong> (nhanh hơn ~52 lần trên cục bộ) mà không phải đụng R2 lần nào nữa! <strong>Lưu ý độ trễ thực tế:</strong> con số <code>3,15 ms</code> ở đây chỉ là chi phí <em>đọc đĩa cục bộ và giải nén</em> 3.000 dòng; trên production, một lần Cold Miss còn cộng thêm 1 lượt HTTP mạng tới Cloudflare R2 (thường vài chục mili-giây tuỳ vùng mạng), khiến Cold Block LRU Cache trên RAM (<code>0,06 ms</code>) càng có giá trị lớn khi người dùng cuộn sâu thêm.</li>
  <li><strong>Xoá tin trên tệp lạnh bất biến (và lưu ý pháp lý GDPR):</strong> Chèn 1 dòng tí hon vào <code>cold_tombstones</code> lập tức che nội dung <code>message_id=1002995</code> lúc đọc mà không phải viết lại cả tệp <code>.ndjson.gz</code>. <strong>Lưu ý pháp lý rất quan trọng:</strong> dưới các luật bảo vệ dữ liệu cá nhân nghiêm ngặt (như quyền được xoá dữ liệu GDPR), che lúc đọc mới chỉ là bước 1 — một job nền chạy định kỳ hằng tuần phải viết lại các tệp lạnh đang dính <code>cold_tombstones</code> (hoặc mã hoá theo khoá riêng từng người/kênh rồi huỷ khoá — crypto-shredding) để byte dữ liệu cá nhân thật sự biến mất vật lý trong hạn luật định (vd 30 ngày).</li>
</ul>

<h3>6. Góc nhìn kẻ xấu, tình huống &quot;Nếu… thì sao?&quot; và bài học từ hệ thống thật</h3>

<p>Một kho chứa hàng tỉ tin nhắn là mục tiêu hấp dẫn của cả tấn công từ chối dịch vụ (DoS) lẫn đánh cắp dữ liệu. Dưới đây là 4 đòn đánh thật kẻ xấu hay nhắm vào tầng lưu trữ và cách chặn:</p>

<ol>
  <li><strong>Tấn công khuếch đại Bia mộ (Send-then-Delete DoS):</strong> Bot xả 50.000 tin vào một kênh công khai rồi gọi API xoá sạch ngay lập tức, chủ động tái hiện sự cố bão tombstone 2017 của Discord khiến mọi người dùng bình thường mở kênh đó làm nghẽn DB. <em>Cách phòng:</em> Áp rate limit chặt cho cả gửi lẫn xoá theo từng user/kênh, giữ <code>gc_grace_seconds</code> ngắn nhưng bắt buộc đi kèm <strong>một vòng repair toàn cụm chạy xong ngắn hơn <code>gc_grace_seconds</code></strong> (nếu một bản sao lỡ dấu xoá và bia mộ bị dọn trước khi repair kịp chạy, dữ liệu đã xoá sẽ &quot;sống lại&quot; thành <strong>dữ liệu zombie</strong> — đây chính là lý do Discord phải chạy repair hằng đêm khi hạ <code>gc_grace_seconds</code> xuống 2 ngày), và đặt ngưỡng ngắt cứng <code>tombstone_failure_threshold</code> + cảnh báo trên DB.</li>
  <li><strong>Bom CPU giải nén &amp; cước băng thông kho lạnh (Cold-History Bomb):</strong> Kẻ xấu viết script gọi <code>GET /messages?before_id=...</code> nhảy ngẫu nhiên qua hàng nghìn bucket 3 năm tuổi ở hàng trăm kênh để ép API tốn sạch CPU giải nén <code>.ndjson.gz</code> và đốt cước egress / Class-B trên S3. <em>Cách phòng:</em> Đặt <strong>rate limit riêng và siết chặt hơn nhiều</strong> cho truy vấn chạm tầng lạnh, bật Request Coalescing cho cả khoá lạnh, giới hạn cứng RAM của Cold LRU Cache, và lưu kho lạnh trên <strong>Cloudflare R2</strong> (<code>$0</code> egress).</li>
  <li><strong>Bom phình phân vùng (Partition-Bombing):</strong> Một bầy bot spam tin nhắn dài tối đa (vd 4 KB + metadata nhúng) liên tục vào 1 kênh để đẩy bucket 10 ngày phình lên hàng gigabyte. <em>Cách phòng:</em> Chặn trần byte mỗi tin và mỗi kênh/phút, tách mọi tệp đính kèm/ảnh sang kho đối tượng R2 (<a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Bài 3.4</a>) — tuyệt đối không nhét blob vào dòng tin nhắn — và đặt cảnh báo ngay khi phân vùng nào chạm 50 MB để kích hoạt chia bucket con động.</li>
  <li><strong>Dò đường dẫn kho lạnh xuyên kênh (IDOR trên R2):</strong> Nếu lập trình viên lỡ mở public bucket lạnh (hoặc cấp presigned URL trực tiếp cho trình duyệt tải <code>messages/ch_private_99/bucket_0001.ndjson.gz</code>), kẻ xấu vừa đoán được đường dẫn đọc trộm toàn bộ 10 ngày chat của phòng riêng khác, vừa <strong>lách qua luôn bảng <code>cold_tombstones</code></strong> để đọc tin đã xoá! <em>Cách phòng:</em> Bucket lạnh bắt buộc <strong>100% riêng tư</strong> (Block Public Access, không cấp presigned URL cho client); chỉ backend Data Service được phép đọc sau khi kiểm quyền thành viên và áp lớp che bia mộ.</li>
</ol>

<p>Tiếp theo là 4 tình huống <strong>&quot;Nếu… thì sao?&quot;</strong> cực hay gặp ngoài đời:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một kênh im ắng suốt 6 tháng (18 bucket trống liên tiếp) thì sao?</div><div class="lz-nsub">Vòng lặp ngây thơ <code>while (b &gt;= 0) b--</code> sẽ bắn 18 truy vấn rỗng vô ích xuống DB/R2! Cách xử lý: duy trì một chỉ mục gọn <code>active_buckets</code> (hoặc lưu <code>first_bucket</code> + danh sách bucket có tin trong metadata / <code>archive_manifests</code>) để trình đọc nhảy thẳng từ <code>bucket 30</code> về <code>bucket 11</code> chỉ trong 1 bước.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu người dùng muốn tìm kiếm toàn văn (full-text search) trên 5 năm tin nhắn?</div><div class="lz-nsub"><strong>Tuyệt đối không</strong> chạy <code>LIKE &apos;%từ khoá%&apos;</code> xuyên các phân vùng Cassandra/ScyllaDB hay giải nén 500 tệp R2 lúc đang chờ! Đẩy sự kiện tin nhắn bất đồng bộ qua Outbox/CDC sang một cụm tìm kiếm riêng (Elasticsearch / OpenSearch) có chính sách lưu trữ riêng và phân mảnh theo <code>channel_id</code> — sẽ học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-10-1-tim-kiem">Bài 10.1</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu sinh viên bấm sửa một tin nhắn đã nằm trong kho lạnh 2 năm trước?</div><div class="lz-nsub">Hai luật sản phẩm phổ biến: (a) khoá quyền sửa với tin cũ hơn cửa sổ Nóng (hoặc vd 24 giờ — đơn giản, rõ ràng và bảo toàn tính kiểm toán), hoặc (b) ghi bản sửa vào bảng phủ <code>cold_mutations</code> siêu nhỏ (cùng cơ chế với <code>cold_tombstones</code>), trộn lúc đọc rồi gộp gọn trong đợt compaction lạnh định kỳ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu phải chuyển 100 tỉ tin nhắn đang chạy sang CSDL mới mà không tắt app?</div><div class="lz-nsub">Chính là quy trình Discord dùng khi chuyển từ Cassandra sang ScyllaDB (và sẽ học bài bản ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>): (1) <strong>Ghi song song (Dual-write)</strong> mọi tin mới vào cả cụm cũ lẫn cụm mới, (2) chạy tool <strong>backfill lịch sử</strong> có giới hạn tốc độ và idempotent theo từng bucket, (3) <strong>Đọc bóng (Shadow-read)</strong> so đối chiếu checksum trên production, (4) bật feature flag chuyển dần lưu lượng đọc rồi mới tắt cụm cũ sau thời gian theo dõi an toàn.</div></div></div>
</div>

<h3>7. Ở công ty làm thế nào?</h3>

<p>Ở các công ty kỹ thuật bài bản, không ai tự dưng dựng cụm 72 nút ScyllaDB ngay tuần đầu. Mọi quyết định nâng tầng lưu trữ đều phải đi qua <strong>Design Doc + ADR</strong> (Architecture Decision Record — nhật ký quyết định kiến trúc) ghi rõ phép tính 5 năm, bảng so chi phí, phương án migration và kế hoạch rollback:</p>

<table>
  <thead>
    <tr>
      <th>Giai đoạn &amp; Quy mô ví dụ</th>
      <th>Kho lưu tin chính</th>
      <th>Chiến lược kho lạnh</th>
      <th>Lá chắn kênh nóng</th>
      <th>Vì sao chọn bậc này?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bậc 1 · Startup / Trường học</strong><br>(<code>cuongthai.com</code>, &lt;1 tỉ tin / 5 năm)</td>
      <td>1 máy PostgreSQL + <code>PARTITION BY RANGE</code> theo tháng</td>
      <td><code>pg_dump</code> hằng tuần + tuỳ chọn xuất R2 cho phân vùng &gt;1 năm</td>
      <td>PgBouncer + Redis cache chuẩn</td>
      <td>Không gánh thuế vận hành CSDL phân tán; 1 kỹ sư trực gọn toàn bộ.</td>
    </tr>
    <tr>
      <td><strong>Bậc 2 · Tăng trưởng / Nhiều trường</strong><br>(<code>LabFlow 50 trường</code>, ~10–50 tỉ tin)</td>
      <td>PostgreSQL phân vùng (hoặc Citus / vài mảnh Postgres theo <code>channel_id</code>)</td>
      <td>Archiver tự động 4 pha (&gt;90 ngày) → khối đóng gói Cloudflare R2 riêng tư + <code>archive_manifests</code></td>
      <td>Data Service có Request Coalescing + Cold LRU Cache</td>
      <td>Giữ tập nóng 90 ngày ở mức <code>~0,63 TB</code> NVMe (từ ước lượng 12,75 TB / 5 năm ở Demo 1) và đẩy ~95% lịch sử cũ sang R2 mà chưa cần gánh vận hành Cassandra.</td>
    </tr>
    <tr>
      <td><strong>Bậc 3 · Quy mô khổng lồ</strong><br>(<code>LabFlow Global / Discord</code>, 100 tỉ–nghìn tỉ)</td>
      <td>ScyllaDB / Cassandra với <code>((channel_id, bucket), message_id DESC)</code> (TWCS chỉ là tuỳ chọn khi dùng TTL/archive đồng nhất; tránh khi xoá tường minh nhiều)</td>
      <td>Khối đóng gói nhiều kênh trên Object Storage (R2/S3) kèm chỉ mục byte-range, hoặc cụm NVMe mật độ cao + cảnh báo cỡ partition</td>
      <td>Rust/Go Data Services riêng có Request Coalescing định tuyến đồng nhất</td>
      <td>Mở rộng ghi tuyến tính, p99 cực đều (~15 ms đọc / ~5 ms ghi), chịu nổi mega channel.</td>
    </tr>
  </tbody>
</table>

<p><strong>4 chỉ số vàng trên bảng giám sát (dashboard) mà kỹ sư trực sự cố kho lưu trữ chat luôn theo dõi:</strong></p>
<ol>
  <li><strong>Độ trễ p99 đọc &amp; ghi theo từng mảnh/nút:</strong> Bắt ngay phân vùng nóng hoặc nút bất thường trước khi giá trị trung bình kịp nhúc nhích.</li>
  <li><strong>Kích thước phân vùng lớn nhất (MB) &amp; tốc độ tăng bucket:</strong> Bắn cảnh báo sớm ở 50 MB (nửa trần 100 MB của Cassandra/ScyllaDB) để kịp chia bucket con động trước khi compaction nghẽn.</li>
  <li><strong>Số bia mộ (tombstone) phải quét trên mỗi truy vấn đọc:</strong> Bất kỳ đợt tăng vọt nào (vd &gt;500 tombstone/lượt đọc) đều báo hiệu tấn công xả-rồi-xoá hoặc compaction/repair đang tắc.</li>
  <li><strong>Độ trễ archiver kho lạnh &amp; số lỗi lệch Kiểm-chứng-trước-khi-Xoá:</strong> Hễ có một lần lệch mã băm SHA-256 hoặc lệch số dòng là phải dừng ngay Pha 4 xoá bảng nóng và gọi trực (page on-call) — tuyệt đối không để mất dữ liệu âm thầm!</li>
</ol>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Thực tập / Fresher] &quot;Bảng <code>messages</code> của hệ thống chat nên shard theo <code>message_id</code> hay theo <code>channel_id</code>? Vì sao?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Không bao giờ shard theo <code>message_id</code> — vì mỗi lần tải 50 tin mới nhất của một cuộc trò chuyện sẽ biến thành scatter-gather hỏi mọi mảnh (trong demo 4 mảnh SQLite, nó chạm 4/4 mảnh và kéo dư 3,4× số dòng). Phải shard theo <code>channel_id</code> để truy vấn chỉ chạm 1 mảnh, và ghép thêm <code>bucket</code> thời gian — <code>(channel_id, bucket)</code> — để kênh đông không phình một phân vùng tới vô hạn.</li>
      <li><em>Hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu người dùng cuộn qua tin cũ nhất của bucket 10 ngày hiện tại thì làm sao?&quot; → Backend giảm <code>bucket</code> (hoặc tra bucket có tin liền trước trong <code>active_buckets</code>) để lấy nốt <code>limit - đã lấy</code> dòng từ bucket cũ hơn, ghép thành một danh sách giảm dần liền mạch.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &quot;shard theo <code>message_id</code> cho cân bằng tải ghi&quot; mà quên mất mẫu truy cập đọc của chat luôn lọc theo <code>channel_id</code>.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 năm] &quot;Vì sao Discord chuyển từ MongoDB sang Cassandra, rồi lại từ Cassandra sang ScyllaDB?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> MongoDB chạm trần ở khoảng 100 triệu tin nhắn khi tập dữ liệu và chỉ mục không còn lọt vừa RAM, gây giật đĩa I/O ngẫu nhiên. Cassandra với LSM-Tree và bucket 10 ngày <code>((channel_id, bucket), message_id DESC)</code> giúp mở rộng lên nghìn tỉ tin trên 177 nút, nhưng dính gánh nặng vận hành, dồn compaction, bão tombstone và đóng băng JVM GC (p99 đọc ~40–125 ms). Chuyển sang ScyllaDB viết bằng C++ (72 nút, shard-per-core, không JVM GC) kết hợp Rust Data Services làm Request Coalescing kéo p99 đọc về ~15 ms và ghi về ~5 ms.</li>
      <li><em>Hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao đổi sang ScyllaDB rồi vẫn phải viết thêm Rust Data Services làm Request Coalescing?&quot; → Vì hàng nghìn người cùng mở một kênh nóng vẫn dồn về đúng 1 phân vùng/nhân CPU chủ; Request Coalescing gộp 500+ lượt đọc trùng cùng lúc thành đúng 1 truy vấn DB.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời chung chung &quot;NoSQL nhanh hơn SQL&quot; hoặc chỉ nhắc C++ nhanh hơn Java mà quên mất tầng Request Coalescing.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 năm] &quot;Làm sao đẩy 5 năm tin nhắn cũ sang kho rẻ (R2/S3) mà không mất dữ liệu và không gãy thao tác cuộn ngược?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Chạy pipeline 4 pha chỉ trên các bucket đã khoá sổ quá cửa sổ Nóng (vd 90 ngày): (1) xuất theo <code>message_id DESC</code>, (2) nén thành khối <code>.ndjson.gz</code>/Parquet bất biến đẩy lên bucket R2 riêng tư (băng thông ra $0 cắt ~94% chi phí 5 năm so với All-NVMe trong mô hình), (3) <strong>Kiểm-chứng-trước-khi-Xoá</strong> bằng cách đọc ngược kiểm SHA-256 + đúng số dòng rồi mới ghi <code>archive_manifests</code>, và (4) thu hồi đĩa Nóng bằng <code>DETACH PARTITION CONCURRENTLY</code> + <code>DROP TABLE</code> (không dùng <code>DELETE</code> hàng loạt). Trình đọc thống nhất tra <code>archive_manifests</code>, đệm khối lạnh trong LRU cache và nối liền ranh giới Nóng↔Lạnh.</li>
      <li><em>Hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không chạy thẳng <code>DELETE FROM messages WHERE created_at &lt; now() - interval &apos;90 days&apos;</code> trong PostgreSQL?&quot; → <code>DELETE</code> hàng loạt làm phình WAL, đẻ hàng triệu dead tuple, ép autovacuum quá tải và tệp trên đĩa vẫn không co lại nếu không chạy <code>VACUUM FULL</code> khoá cả bảng.</li>
      <li><em>Lỗi hay gặp:</em> Xoá ngay dữ liệu nóng khi API upload vừa trả <code>200 OK</code> mà không kiểm lại checksum/số dòng, hoặc cấp presigned URL cho client tải trực tiếp tệp kho lạnh.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] &quot;Người dùng yêu cầu xoá theo GDPR cho tin nhắn 3 năm trước đang đóng băng trong kho lạnh bất biến — đồng thời một kênh công khai đạt 500.000 tin/ngày. Bạn xử lý cả hai ra sao?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Với GDPR trên kho lạnh bất biến: lập tức ghi ID tin cần xoá vào bảng phủ <code>cold_tombstones</code> để mọi lượt đọc che/loại bỏ ngay trong vài mili-giây mà không viết lại tệp lớn đồng bộ; sau đó một job compaction nền định kỳ (trong hạn luật định, vd 7–30 ngày) viết lại tệp lạnh bị ảnh hưởng một cách nguyên tử, kiểm SHA-256 mới, cập nhật <code>archive_manifests</code> rồi xoá phiên bản cũ (hoặc dùng crypto-shredding huỷ khoá mã hoá theo thực thể nếu luật yêu cầu mất khả năng đọc tức thì). Với mega channel 500.000 tin/ngày (vượt 100 MB ngay cả với bucket 10 ngày ở mức 1.750 MB): lưu metadata cỡ bucket riêng theo kênh để tự chuyển kênh nóng sang bucket 1 ngày hoặc theo giờ, đồng thời định tuyến đồng nhất các lượt đọc qua tầng Request Coalescing.</li>
      <li><em>Hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Làm sao trình đọc tránh quét 20 bucket rỗng của một kênh lâu không ai nhắn?&quot; → Giữ chỉ mục <code>active_buckets</code> gọn theo kênh (hoặc danh sách bucket có tin trong metadata) để nhảy thẳng sang bucket có dữ liệu kế tiếp trong 1 lần tra.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất tải tệp nén về, giải nén, xoá 1 dòng, nén lại rồi đẩy đè lên R2 ngay trong request HTTP <code>DELETE</code> của người dùng (vừa race condition khi nhiều người xoá cùng lúc, vừa quá thời gian chờ timeout!).</li>
    </ul>
  </li>
</ol>

<h3>9. Chạy thử từng bước cả 3 demo trên máy của bạn</h3>

<p>Yêu cầu trước: <strong>Node.js 22.13+</strong> (để dùng <code>node:sqlite</code> có sẵn không cần cờ; máy soạn dùng Node v26.8.1; Node 22.5–22.12 cần thêm <code>--experimental-sqlite</code>). Cả 3 kịch bản chạy 100% cục bộ không cần cài dịch vụ ngoài và tự dọn sạch thư mục tạm khi xong. Đứng tại thư mục gốc workspace và chạy:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Bảng tính 5 năm, phình phân vùng theo bucket &amp; so chi phí All-NVMe vs. Nóng + R2</span>
node chay/sysd-7-3-luu-tru/01-uoc-luong-luu-tru-5-nam.mjs

<span class="tok-comment"># 2. Chứng minh thật trên 4 mảnh node:sqlite: scatter-gather vs. (channel_id, bucket), Bão Tombstone &amp; Request Coalescing</span>
node chay/sysd-7-3-luu-tru/02-phan-manh-bucket-va-coalescing.mjs

<span class="tok-comment"># 3. Pipeline Nóng (SQLite) -&gt; Lạnh (R2-sim .ndjson.gz) 4 pha, cuộn ngược Nóng&lt;-&gt;Lạnh &amp; lớp phủ xoá GDPR</span>
node chay/sysd-7-3-luu-tru/03-luu-tru-nong-lanh-va-tai-tao.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Siết cửa sổ Nóng xuống 30 ngày và tăng tải đọc lạnh:</strong> Chạy <code>HOT_DAYS=30 COLD_READ_TB_MO=100 node chay/sysd-7-3-luu-tru/01-uoc-luong-luu-tru-5-nam.mjs</code>. Kiểm chứng rằng rút thời gian giữ NVMe từ 90 ngày xuống 30 ngày kéo hoá đơn R2 phân tầng từ <code>$34.194</code> xuống chỉ còn <code>$15.537/tháng</code> (tiết kiệm <code>97,3%</code>, rẻ hơn <code>36,9×</code> so với All-NVMe), còn khi đọc lạnh tăng lên <code>100 TB/tháng</code> thì R2 nới rộng lợi thế trước AWS S3 Standard lên <code>$12.257/tháng</code> (<code>$147.082/năm</code>).</li>
  <li><strong>Nhân đôi số mảnh và bão đọc kênh nóng:</strong> Chạy <code>NUM_SHARDS=8 CONCURRENT_READERS=1000 DB_SHARD_SLOTS=20 node chay/sysd-7-3-luu-tru/02-phan-manh-bucket-va-coalescing.mjs</code>. Quan sát khoá sai (<code>message_id</code>) giờ phải chạm đủ <code>8/8</code> mảnh kéo dư <code>120</code> dòng (<code>4,0×</code>), trong khi <code>(channel_id, bucket)</code> vẫn chỉ chạm <code>1/8</code> mảnh — và Request Coalescing nén <code>1.000</code> truy vấn DB về đúng <code>1</code> (giảm tải <code>1000×</code>, xong trong ~<code>15 ms</code> thay vì ~<code>829 ms</code>).</li>
  <li><strong>Đẩy 5 trên 6 bucket sang kho lạnh và kiểm độ co bảng nóng:</strong> Chạy <code>TOTAL_BUCKETS=6 HOT_BUCKETS=1 MSGS_PER_BUCKET=2000 node chay/sysd-7-3-luu-tru/03-luu-tru-nong-lanh-va-tai-tao.mjs</code>. Xác nhận <code>messages_hot</code> co từ <code>12.000 → 2.000</code> dòng (<code>2360,0 KiB → 412,0 KiB</code>), 5 bucket lạnh nén <code>7,8×</code> còn <code>292,1 KiB</code>, và cuộn xuyên ranh giới <code>[HOT:b5(14) + COLD:b4(26)]</code> vẫn trả đủ <code>80</code> tin giảm dần liên mạch không thiếu dòng nào.</li>
  <li><strong>Câu hỏi thiết kế tự kiểm (tự trả lời trước khi xem đáp án mẫu bên dưới):</strong> Nhìn vào hàm <code>fetchByConvBucket</code> ở Demo 2 (<code>while (result.length &lt; limit &amp;&amp; b &gt;= 0)</code>). Nếu một kênh môn học trên LabFlow lập năm 2022, im bặt suốt 2 năm liền (73 bucket 10 ngày trống rỗng), rồi hoạt động lại năm 2024 thì chuyện gì xảy ra khi sinh viên cuộn qua tin của năm 2024? Bạn sửa bằng 1 bảng/cột phụ ra sao mà không đổi khoá phân vùng của bảng <code>messages</code>?</li>
</ol>
<p><strong>Đáp án mẫu (Bài 4):</strong> (1) Vòng lặp <code>b--</code> ngây thơ sẽ bắn <strong>73 truy vấn rỗng vô ích</strong> xuống mảnh DB/R2 suốt giai đoạn 2022–2024 trước khi chạm tới tin năm 2022, đẩy vọt độ trễ đuôi. (2) Giữ nguyên khoá phân vùng bảng <code>messages</code> và thêm một bảng chỉ mục gọn <code>channel_buckets(channel_id, bucket)</code> (gom cụm <code>bucket DESC</code>, chèn khi có tin đầu tiên của bucket) — hoặc lưu <code>first_bucket</code> cùng danh sách/bitmap các bucket khác rỗng trong metadata kênh / <code>archive_manifests</code>. (3) Trong vòng lặp cuộn ngược, thay <code>b--</code> bằng bước tra bucket khác rỗng kế tiếp <code>&lt; b</code> để trình đọc <strong>nhảy thẳng từ bucket năm 2024 về bucket cuối năm 2022 trong đúng 1 bước</strong>.</p>
<p><strong>Đạt khi:</strong> Cả 3 kịch bản thoát mã <code>0</code> ở cả tham số mặc định lẫn ghi đè, Demo 2 in <code>khop 100% scatter-gather? true</code> và <code>Giam 1000x truy van xuong DB</code>, Demo 3 in <code>80 tin giam dan lien mach? true</code> và <code>co bi ghi lai khong? false</code>, và lời giải Bài 4 của bạn khớp đủ 3 ý trong đáp án mẫu.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Composite Partition Key <code>(channel_id, bucket)</code> (khoá phân vùng kép)</span><span class="v">Khoá chia mảnh hai phần vừa gom tin của một cuộc trò chuyện về cùng một phân vùng logic (nhân bản trên <code>RF=3</code> nút), vừa cắt lịch sử theo khung thời gian (vd 10 ngày) để phân vùng không phình vô hạn.</span></div>
  <div class="kv"><span class="k">Clustering Key <code>message_id DESC</code> (khoá gom cụm giảm dần)</span><span class="v">Quy định thứ tự sắp xếp vật lý của các dòng trên đĩa bên trong một phân vùng, giúp đọc trang tin mới nhất bằng đúng một lát đọc đĩa liên tiếp.</span></div>
  <div class="kv"><span class="k">Scatter-Gather (rải hỏi rồi gom)</span><span class="v">Kiểu truy vấn buộc phải hỏi tất cả các mảnh rồi trộn kết quả — cực tốn tài nguyên và dễ dính độ trễ đuôi khi khoá phân mảnh không khớp điều kiện lọc.</span></div>
  <div class="kv"><span class="k">LSM-Tree (Memtable, SSTable, Compaction)</span><span class="v">Động cơ lưu trữ tối ưu ghi: nhận ghi nhanh vào RAM (Memtable), xả xuống đĩa thành các tệp đã sắp xếp bất biến (SSTable), rồi định kỳ gộp tệp và dọn dòng cũ/xoá (compaction).</span></div>
  <div class="kv"><span class="k">Tombstone (bia mộ xoá)</span><span class="v">Dấu đánh xoá ghi nối vào CSDL LSM-Tree thay vì xoá byte ngay; tích tụ quá nhiều bia mộ chưa nén sẽ gây khuếch đại đọc khổng lồ và đóng băng GC.</span></div>
  <div class="kv"><span class="k">Request Coalescing / Single-Flight (gộp truy vấn chung chuyến)</span><span class="v">Kỹ thuật ở tầng dịch vụ trung gian gộp nhiều yêu cầu giống hệt tới cùng lúc thành đúng một truy vấn DB rồi trả chung kết quả cho tất cả bên gọi.</span></div>
  <div class="kv"><span class="k">TWCS — TimeWindowCompactionStrategy (nén theo cửa sổ thời gian)</span><span class="v">Chiến lược compaction tuỳ chọn của LSM-Tree (không có trong schema công bố của Discord) gom SSTable theo cửa sổ thời gian; hợp với dữ liệu ghi một lần có TTL/archive, nhưng kém khi xoá tường minh nhiều hoặc ghi lệch thời gian.</span></div>
  <div class="kv"><span class="k">Verify-before-Delete &amp; Tombstone Overlay (kiểm trước khi xoá &amp; lớp phủ bia mộ)</span><span class="v">Kiểm khớp mã băm SHA-256 cùng số dòng tệp lạnh trước khi chốt <code>archive_manifests</code> rồi mới gỡ phân vùng nóng, và che tin xoá muộn bằng bảng phủ siêu nhỏ tới đợt compaction định kỳ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Đo quy mô trước khi chọn CSDL:</strong> <code>cuongthai.com</code> (<code>0,25 TB</code> / 5 năm) ở gọn trên 1 PostgreSQL phân vùng theo tháng; <code>LabFlow 50 trường</code> (<code>15,77 tỉ</code> tin) chạy êm trên PostgreSQL + kho lạnh R2; chỉ khi tốc độ ghi duy trì hàng chục nghìn tin/giây và tập nóng nhiều TB mới cần lên cụm Wide-Column.</li>
  <li><strong>Luôn phân mảnh chat theo <code>(channel_id, bucket)</code> với <code>message_id DESC</code>:</strong> Chia theo <code>message_id</code> ép mọi lượt cuộn chạy scatter-gather (<code>4/4</code> hoặc <code>8/8</code> mảnh), còn chỉ chia theo <code>channel_id</code> làm phình phân vùng vô hạn (<code>3.193 MB</code> ngay ở nhóm 50 sinh viên). Thêm bucket 10 ngày tính từ Snowflake/UUIDv7 vừa chặn trần phân vùng vừa giữ lượt đọc trên 1 mảnh.</li>
  <li><strong>Bài học thật từ hành trình của Discord (2015 → 2017 → 2023):</strong> MongoDB đụng trần RAM ở ~100 triệu tin; Cassandra mở rộng lên nghìn tỉ tin trên 177 nút nhưng vướng bão tombstone, compaction và JVM GC; C++ ScyllaDB (72 nút) <strong>cộng với</strong> Rust Data Services gộp truy vấn đã kéo p99 đọc từ ~40–125 ms xuống ~15 ms.</li>
  <li><strong>Đổi động cơ CSDL thôi chưa đủ để cứu kênh nóng:</strong> Ở Demo 2, chỉ 10 dòng <code>inFlight</code> Request Coalescing đã nén <code>500</code> lượt đọc kênh nóng cùng lúc xuống đúng <code>1</code> truy vấn DB và rút p100 nhanh hơn <code>18,6×</code>.</li>
  <li><strong>Phân tầng Nóng (NVMe 90 ngày) + Lạnh (R2) cắt ~94% hoá đơn 5 năm:</strong> Trong mô hình Demo 1, đẩy 95% tin cũ đã nén sang Cloudflare R2 hạ chi phí từ <code>$573.679</code> xuống <code>$34.194/tháng</code> (rẻ hơn <code>16,8×</code>), với băng thông ra <code>$0</code> tiết kiệm thêm <code>$80.976/năm</code> so với AWS S3 Standard.</li>
  <li><strong>Đóng gói an toàn và tuân thủ quyền riêng tư:</strong> Luôn kiểm chứng SHA-256 + số dòng trước khi xoá bảng nóng, thu hồi đĩa PostgreSQL bằng <code>DETACH PARTITION CONCURRENTLY</code> + <code>DROP TABLE</code> (tuyệt đối không <code>DELETE</code> hàng loạt), giữ bucket lạnh 100% riêng tư, và kết hợp bảng phủ <code>cold_tombstones</code> tức thì với job compaction lạnh định kỳ cho GDPR.</li>
</ul>

<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Bài blog kỹ thuật chính thức năm 2023 kể chi tiết cuộc di dời của Discord từ 177 nút Cassandra sang 72 nút ScyllaDB, tầng Rust Data Services làm request coalescing và mức hạ p99.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Phân vùng bảng (Table Partitioning)</span><span class="lc-sub">Tài liệu gốc về <code>PARTITION BY RANGE</code>, lệnh <code>DETACH PARTITION CONCURRENTLY</code> không khoá ghi, và cách tránh bão autovacuum/bloat khi dọn dữ liệu lịch sử.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Cloudflare R2 — Lưu trữ đối tượng tương thích S3 không phí egress</span><span class="lc-sub">Tài liệu chính thức cho kho lạnh lưu các khối tin nhắn nén <code>.ndjson.gz</code> ở chế độ riêng tư mà không tốn cước băng thông ra khi người dùng cuộn lịch sử nhiều năm.</span></span>
</a>
<a class="link-card" href="https://www.rfc-editor.org/rfc/rfc9562" target="_blank" rel="noopener">
  <span class="lc-ico">🆔</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 9562 — Chuẩn định danh UUIDv7</span><span class="lc-sub">Đặc tả chuẩn của UUIDv7 128 bit có 48 bit mốc thời gian Unix đứng đầu, giúp tính thẳng số bucket thời gian xác định mà không cần bảng tra cứu phụ.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — Presence, typing indicators and group chats|||7.4 — Trạng thái online, đang gõ và nhóm chat",
      slug: "sysd-7-4-presence-nhom",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế tầng presence (Heartbeat + TTL đa thiết bị, Lazy Viewport), chỉ báo đang gõ tự hết hạn, fan-out nhóm lớn gom lô theo gateway, giới hạn thành viên và mã hoá đầu-cuối (E2EE) nhập môn.",
      content: `
${G07_4}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Case study: chat and presence</span>
<h2>Presence, typing indicators, large-group fan-out, member caps, and introductory end-to-end encryption</h2>
<p class="lead">Across <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a>, you built the core spine of <strong>LabFlow Chat</strong>: <code>2,800,000</code> live WebSocket connections across <code>68</code> gateways, gap-free per-conversation ordering and multi-device sync at <code>100,000 msg/s</code> peak, and tiered multi-year storage on NVMe + Cloudflare R2. Yet the features users barely think about — the tiny green &quot;Online&quot; dot, the &quot;An is typing…&quot; animation, a 10,000-member community room, and the lock icon for end-to-end encryption — can quietly generate <strong>10× more traffic</strong> than actual chat messages and collapse your entire cluster if treated like ordinary chat writes. In this lesson, you will size heartbeat QPS, typing storms, and group fan-out with real numbers; run live <strong>Redis 8.2.2</strong> demos for per-device <code>HEXPIRE</code> presence, self-expiring typing indicators, and <strong>Gateway-Coalesced (Manifold-style)</strong> group fan-out; understand the hard physics behind member caps; and build real <strong>X25519 + HKDF-SHA256 + AES-256-GCM</strong> 1-on-1 and <strong>Sender Keys</strong> group encryption in <code>node:crypto</code>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Socket.IO — 4.1 Naive presence: io.emit and why O(N²)</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">Socket.IO — 4.3 Multi-tab: one user, multiple sockets</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-4-typing">Socket.IO — 4.4 Typing indicators: the cost of every keystroke</a>, and <a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Redis — 5.4 HEXPIRE: per-field TTL</a>: why broadcasting presence globally turns a reconnect wave into an <code>O(N²)</code> storm, how a single user opens multiple sockets across tabs, why emitting on every keystroke floods the wire, and basic <code>HEXPIRE</code> syntax. We will <strong>not</strong> repeat those code examples or single-server Socket.IO benchmarks here — instead, this lesson goes straight into <strong>distributed system design</strong>: Heartbeat + TTL cluster sizing (RAM vs. CPU QPS), multi-device hysteresis without flapping, Lazy Viewport subscriptions, Gateway-Coalesced large-group fan-out, tiered member-cap physics, and introductory End-to-End Encryption (E2EE) trade-offs.</p></div>

<p>This lesson finishes the core architecture of Chapter 7, building on <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Lesson 6.1 (Fan-out models)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Lesson 6.4 (Notifications)</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lessons 7.1–7.3</a>. Next, you will put all four chat lessons together in <a href="/courses/system-design/learn?lessonSlug=sysd-7-5-lab">Lesson 7.5 (Chapter 7 Lab)</a>. Deep cryptographic proofs, AEAD / AES-GCM internals, and full Signal Double Ratchet math will be studied in depth in the <a href="/courses/applied-cryptography">Applied Cryptography</a> course.</p>

<h3>1. Why presence, typing, and huge groups break the core chat pipeline: ephemeral signals vs. durable messages</h3>

<p>A common beginner mistake in chat design is routing <em>every</em> real-time event — chat messages, &quot;Online&quot; heartbeats, &quot;typing…&quot; indicators, and 10,000-member broadcasts — through the exact same durable pipeline. Their engineering requirements are almost exact opposites:</p>

<ul>
  <li><strong>Chat messages (Durable &amp; Ordered):</strong> Must never be lost, must preserve <code>seq</code> order, must survive restarts on NVMe/R2, and must tolerate retries via idempotency keys.</li>
  <li><strong>Presence &amp; Typing (Ephemeral &amp; Sheddable):</strong> Value decays to zero in seconds. Nobody cares that &quot;An was typing 45 seconds ago&quot;. Writing typing states to PostgreSQL or queuing presence updates on Kafka wastes disk IOPS and turns secondary UI polish into a single point of failure. Under overload, presence and typing must be the <strong>first</strong> features you shed so core messaging stays at 100%.</li>
  <li><strong>Large Groups (Fan-out Amplification):</strong> One message in a 1-on-1 chat triggers <code>1</code> delivery. One message — or one keystroke — in a <code>10,000</code>-member group multiplies across thousands of sockets, gateways, push tokens, and (under E2EE) cryptographic keys.</li>
</ul>

<p><strong>Four everyday analogies to lock in the mechanics:</strong></p>
<ul>
  <li><strong>Heartbeat + TTL = Night guard tapping an NFC checkpoint every 30 seconds:</strong> A guard does not fill out a resignation form if they faint on duty — the network does not always send a clean TCP <code>FIN</code> when a phone dies in an elevator. Instead, the guard taps a badge every 30 seconds; if the control room hears nothing for 90 seconds (<code>TTL = 3× heartbeat</code>), it automatically marks the post vacant.</li>
  <li><strong>Typing indicator = Motorbike turn signal:</strong> It flashes briefly while you are turning and shuts off by itself a few seconds later — nobody writes turn-signal history into a ledger book.</li>
  <li><strong>Gateway-Coalesced Fan-out = One delivery truck to the dorm lobby instead of 100 motorbikes:</strong> If 100 students in a group chat all live in Dorm Building A (all connected to <code>gw-3</code>), sending 100 separate cross-city courier trips from the warehouse wastes 99 trips. Pack one box with the message plus a 100-name recipient list, send <strong>1</strong> trip to <code>gw-3</code>, and let the lobby distribute locally in RAM.</li>
  <li><strong>End-to-End Encryption (E2EE) = Locked steel briefcase sent by courier:</strong> TLS protects the courier truck on the highway, but the post office still opens envelopes at the sorting center. With E2EE, Alice locks the letter inside a steel briefcase whose key only Bob holds. The chat server (courier) still reads the shipping label outside (<strong>metadata</strong>: sender, receiver, time, box weight), but cannot read or alter a single word inside.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge &amp; WebSocket Gateways (68 nodes)</span><span class="lz-v">Maintains live client sockets, tracks each client&apos;s <strong>active viewport subscription</strong> (only ~15 visible peers), fans out batched group frames locally in RAM, and drops typing/presence first under load shedding.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Ephemeral Presence &amp; Typing Plane (Redis Cluster)</span><span class="lz-v">RAM-only state with strict TTLs: per-device presence hashes (<code>HEXPIRE</code>), <code>last_seen</code> timestamps, and self-expiring typing keys + debounce gates (<code>SET ... NX PX</code>). Zero relational DB writes on the hot path.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Group Fan-out &amp; Membership Plane</span><span class="lz-v">Routes small groups (<code>&lt;= 100</code>) per user, switches medium/large groups to <strong>Gateway-Coalesced Batching</strong> (Manifold-style) and active-viewer channel subscriptions, and enforces tiered feature &amp; member caps.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Durable Storage &amp; E2EE Key Directory</span><span class="lz-v">Stores ordered messages (or opaque E2EE ciphertext blobs <code>{ iv, ciphertext, authTag, aad }</code>) on NVMe + R2 alongside public Pre-Key Bundles; never holds private decryption keys.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world connection (<code>cuongthai.com</code> &amp; CT Work):</strong> You already have a production heartbeat + TTL pattern running inside <code>cuongthai.com</code>! In <strong>CT Work</strong> (the project management tool on <code>cuongthai.com</code>), AI agent members claim tasks via a time-limited <strong>lease</strong> and must periodically send a <strong>heartbeat</strong>; a background scanner runs every <strong>60 seconds</strong> — if a lease expires without a heartbeat, CT Work automatically marks the task <code>Blocked</code> and alerts the owner. Online presence in chat uses the exact same lease physics, just on a tighter Redis TTL clock (e.g., 30 s heartbeat / 90 s TTL) instead of a 60 s database scan, so a single <strong>6 GB RAM VPS</strong> never melts under presence polling.</p></div>

<h3>2. Numbers first: Heartbeat QPS, Typing storms, Group fan-out physics, and E2EE math</h3>

<p>Never pick a heartbeat interval, typing limit, or group cap by guesswork. Demo 1 (<code>chay/sysd-7-4-presence-nhom/01-uoc-luong-presence-typing-nhom.mjs</code>) models <strong>LabFlow Chat</strong> at the exact same scale from Lessons 7.1–7.3 (<code>2,000,000</code> online users × <code>1.4</code> devices = <code>2,800,000</code> live connections across <code>68</code> gateways), calculating Redis RAM vs. CPU write QPS, presence egress, typing fan-out storms, gateway-coalesced reduction, and E2EE key-rotation payloads. Every assumption can be overridden via environment variables:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-4-presence-nhom/01-uoc-luong-presence-typing-nhom.mjs (excerpt: assumptions &amp; Redis CPU vs RAM sizing)</span>
const CONCURRENT_USERS = Number(process.env.CONCURRENT_USERS ?? 2_000_000);
const DEVICES_PER_USER = Number(process.env.DEVICES_PER_USER ?? 1.4);
const NUM_GATEWAYS = Number(process.env.NUM_GATEWAYS ?? 68);
const AVG_FRIENDS = Number(process.env.AVG_FRIENDS ?? 200);
const VIEWPORT_PEERS = Number(process.env.VIEWPORT_PEERS ?? 15);
const PRESENCE_FLIPS_PER_MIN = Number(process.env.PRESENCE_FLIPS_PER_MIN ?? 200_000);
const REDIS_BYTES_PER_DEVICE = Number(process.env.REDIS_BYTES_PER_DEVICE ?? 140);
const TYPING_CAP_MEMBERS = Number(process.env.TYPING_CAP_MEMBERS ?? 100);

const totalConns = Math.round(CONCURRENT_USERS * DEVICES_PER_USER);
const rawPresenceGiB = (totalConns * REDIS_BYTES_PER_DEVICE) / 1024 ** 3;
const ramShards = Math.max(1, Math.ceil((rawPresenceGiB * 2.5) / 16));
const qpsShards = Math.max(1, Math.ceil((totalConns / 30) / 40_000)); <span class="tok-comment">// 40k heartbeats/s/shard (~80k-120k Redis cmds/s/shard) beats RAM!</span></code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1 — all inputs in Parts A–D are explicit back-of-the-envelope modeling assumptions):</p>

<div class="out">=== PHAN A: PRESENCE HEARTBEAT QPS, RAM REDIS &amp; FAN-OUT ===
Gia dinh: 2,000,000 user online x 1.4 thiet bi = 2,800,000 ket noi | 68 gateway
  Flips/phut: 200,000 | Ban be TB: 200 | Hien tren man hinh (viewport): 15
Chu ky Heartbeat | TTL (grace 3x) | Heartbeat/s | Lenh Redis/s (2-3 lenh/HB) | Phat hien offline cham nhat
-----------------+----------------+-------------+----------------------------+----------------------------
10 s             | 30 s           |     280,000 |            560,000-840,000 | 30 s
30 s             | 90 s           |      93,333 |            186,667-280,000 | 90 s
60 s             | 150 s          |      46,667 |             93,333-140,000 | 150 s
  - RAM Presence Redis (140 B/thiet bi): 0.37 GiB tho -&gt; 0.91 GiB (he so 2.5x, can 1 shard RAM)
  - Tai ghi Heartbeat 30s (93,333 heartbeat/s = 186,667-280,000 lenh Redis/s | 40,000 heartbeat/s/shard ~80k-120k lenh/s): can 3 shard CPU -&gt; chon 3 shard = 6 node (co HA replica)
  - Push tat ca 200 ban:          666,667 goi/s (512.0 Mbps)
  - Lazy Viewport (15 nguoi):    50,000 goi/s (38.4 Mbps) -&gt; giam 13.3x!

=== PHAN B: BAO TYPING INDICATOR (MOI PHIM GO vs THROTTLE + CAT NGUONG) ===
Gia dinh: 5 phim/giay khong throttle | Client throttle 1 goi / 3 giay | Tat typing khi nhom &gt; 100 thanh vien
Co nhom (M) | Nguoi dang go | Khong throttle (goi/s) | Co throttle + cat nguong (goi/s) | Giam
------------+---------------+------------------------+----------------------------------+----------
          2 |             1 |                      5 |                              0.3 | 15.0x
         50 |             3 |                    735 |                             49.0 | 15.0x
        500 |            10 |                 24,950 |                              0.0 | TAT (100%)
      5,000 |            25 |                624,875 |                              0.0 | TAT (100%)

=== PHAN C: FAN-OUT NHOM LON &amp; VAT LY GIOI HAN THANH VIEN (68 GATEWAY) ===
Gia dinh: ti le online trong nhom = 25% | E2EE tin = 512 B | Goi boc Sender Key = 128 B
Co nhom (M) | Online | Pub/Sub tung user | Gom theo Gateway (Manifold) | Giam lien-GW | E2EE 1-1 upload | SenderKey rekey (1 sender)
------------+--------+-------------------+-----------------------------+--------------+-----------------+---------------------------
         10 |      3 |                 3 |                           3 |         1.0x |         4.5 KiB |         1.1 KiB (9 goi)
        100 |     25 |                25 |                          25 |         1.0x |        49.5 KiB |        12.4 KiB (99 goi)
      1,000 |    250 |               250 |                          68 |         3.7x |       499.5 KiB |       124.9 KiB (999 goi)
     10,000 |  2,500 |             2,500 |                          68 |        36.8x |     4,999.5 KiB |     1,249.9 KiB (9,999 goi)
    100,000 | 25,000 |            25,000 |                          68 |       367.6x |    49,999.5 KiB |    12,499.9 KiB (99,999 goi)
  (Luu y: cot SenderKey rekey la chi phi cho 1 sender; voi S sender hoat dong, tong la S x (M - 1), toi da O(M^2))

=== PHAN D: CHI PHI UOC LUONG HANG THANG RIENG TANG PRESENCE (30 NGAY) ===
  - Redis Presence Cluster (6 node x $120):        $720/thang
  - Egress Push tat ca ban (165,888 GB/thang):       $13,271/thang -&gt; TONG $13,991/thang
  - Egress Lazy Viewport (12,442 GB/thang):         $995/thang -&gt; TONG $1,715/thang
=&gt; Chuyen sang Lazy Viewport tiet kiem $12,276/thang (rieng egress Presence giam 13.3x)!</div>

<div class="callout warn"><p><strong>Reading the assumptions honestly — four numbers that change how you design:</strong> All unit rates in Demo 1 (<code>140 B</code>/device entry, <code>40,000</code> heartbeats/s/Redis shard safe headroom — which equals <strong><code>~80,000–120,000</code> pipelined Redis commands/s/shard</strong> because each heartbeat executes 2–3 commands, <code>$120</code>/16 GiB Redis node, <code>$0.08/GB</code> egress, <code>25%</code> concurrent online ratio in a group) are transparent modeling assumptions. Even if your exact provider rates differ, four architectural laws stand out immediately:</p>
<ol>
  <li><strong>Presence Redis is CPU-bound, NOT RAM-bound (and sharding only works without a global hot key!):</strong> Storing <code>2.8M</code> device leases only consumes <code>0.37 GiB</code> raw (<code>0.91 GiB</code> with <code>2.5×</code> headroom — easily fitting in <strong>1 shard</strong> of RAM). Yet at a <code>30 s</code> heartbeat, renewing those leases generates <strong><code>93,333</code> heartbeats/s</strong> — really <strong><code>~187,000–280,000</code> Redis commands/s</strong> (2–3 pipelined commands per heartbeat: <code>HSET</code> + <code>HEXPIRE</code>, plus an optional <code>last_seen</code> update), forcing <strong>3 Redis shards (6 nodes with replicas)</strong> purely for CPU headroom (at <code>40,000</code> heartbeats/s ≈ <code>~80k–120k</code> cmds/s per shard)! Dropping the heartbeat to <code>10 s</code> triples load to <code>280,000</code> heartbeats/s (<code>560k–840k</code> cmds/s) for almost zero UX gain.</li>
  <li><strong>Push-All-Friends quietly burns <code>$13,271/month</code> in egress alone:</strong> Sending status flips to all <code>200</code> friends fires <code>666,667</code> packets/s (<code>512 Mbps</code>). Subscribing only to the <strong><code>15</code> peers visible on the user&apos;s screen (Lazy Viewport)</strong> slashes traffic to <code>50,000</code> packets/s and saves <strong><code>$12,276/month</code></strong> (<code>13.3×</code> less egress)!</li>
  <li><strong>Unthrottled typing indicators are a self-inflicted DDoS:</strong> Just <code>25</code> students typing at once in a <code>5,000</code>-member announcement group produces <strong><code>624,875</code> frames/s</strong> — more than 6× the entire platform&apos;s peak chat message rate!</li>
  <li><strong>Group physics forces hard caps:</strong> At <code>100,000</code> members, per-user Pub/Sub blasts <code>25,000</code> inter-gateway frames per single &quot;hi&quot; — Gateway-Coalescing caps that at <code>68</code> (<code>367.6×</code> less!). Meanwhile, pairwise E2EE would force a student&apos;s phone to upload <code>99,999 × 512 B = 49,999.5 KiB</code> (<strong><code>~50 MB</code></strong>) just to send one 512-byte text, and even with Sender Keys, <em>each active sender</em> must send <strong><code>99,999</code> rekey packets</strong> whenever one person leaves (across <code>S</code> active senders, that is <code>S × 99,999</code> wraps — up to <code>O(M²)</code> if everyone chats)!</li>
</ol></div>

<h3>3. Presence and typing indicators at scale: Heartbeat + TTL, multi-device HEXPIRE, Lazy Viewport, and ephemeral debounce</h3>

<p>Why is relying on WebSocket <code>connect</code> and <code>disconnect</code> events insufficient for online status? Because mobile networks fail silently. When a student enters an underground parking garage or turns on Airplane Mode, the phone never sends a TCP <code>FIN</code> packet — the server thinks the socket is alive until OS/application keepalive times out. Conversely, if a phone briefly switches from campus Wi-Fi to 4G for 2 seconds, emitting <code>OFFLINE → ONLINE</code> immediately makes the user&apos;s green dot blink violently for everyone watching (<strong>flapping</strong>). And if the student also has LabFlow open on their MacBook, losing the phone socket must <strong>not</strong> mark them offline at all!</p>

<p>Production systems solve all three failures with <strong>Lease-Based Heartbeat + Per-Device TTL + Lazy Viewport Subscriptions</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Heartbeat</span><span class="lz-t">Periodic Lease Renewal (30 s + Jitter)</span><span class="lz-d">Each live client sends a lightweight heartbeat every <code>30 s ± 5 s</code> (or piggybacks on WebSocket Ping/Pong at the gateway so clients send zero extra app frames).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Per-Device TTL</span><span class="lz-t">Sharded Redis Hash + <code>HEXPIRE</code> (90 s Grace)</span><span class="lz-d">The presence service pipelines <strong>2–3 Redis commands</strong> per heartbeat: <code>HSET presence:u:{uid} {deviceId} {now}</code> and <code>HEXPIRE</code> (<strong>90 s TTL on that specific field</strong>, <code>3×</code> heartbeat = tolerates 2 missed beats / brief 4G handoffs without flapping). Keep <code>last_seen</code> per user in <code>presence:ls:{uid}</code> (same <code>{uid}</code> hash tag so Redis Cluster spreads writes evenly across all 3 shards — <em>never</em> a single global hash!) and in production only write <code>last_seen</code> on <code>OFFLINE</code> transition or throttled/batched every few minutes to cut heartbeat writes from 3 commands down to 2.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Multi-Device Merge</span><span class="lz-t">Online iff <code>HKEYS</code> / <code>HGETALL</code> is Non-Empty</span><span class="lz-d">If <code>phone_ios</code> expires in an elevator while <code>laptop_mac</code> still has a live field TTL, <code>HKEYS presence:u:{uid}</code> (or <code>HGETALL</code>) still returns <code>[laptop_mac]</code> → user remains <code>ONLINE</code> with zero false <code>OFFLINE</code> event. <strong>Do not rely on <code>HLEN &gt; 0</code>:</strong> because Redis expires Hash fields lazily, <code>HLEN</code> can still count expired fields that have not been purged yet! Only when the <em>last</em> live device expires does status become <code>OFFLINE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Lazy Viewport</span><span class="lz-t">Snapshot + Visible-Peer Subscription</span><span class="lz-d">On tab open, the client fetches a 1-shot presence snapshot for the <code>~15</code> peers currently on screen (via pipelined <code>HKEYS</code>/<code>HGETALL</code> + <code>GET presence:ls:{uid}</code>, or <code>HEXISTS</code>/<code>HTTL</code> for a specific device), and subscribes ONLY to live delta changes for that visible window — unsubscribing when the user scrolls away or backgrounds the tab.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Ephemeral Typing</span><span class="lz-t">Debounce Gate + Self-Expiring TTL</span><span class="lz-d">Client throttles typing events to 1 per <code>3 s</code>; server enforces an atomic Redis gate (<code>SET typing:gate:{ch}:{u} 1 NX PX 3000</code>) and sets <code>typing:{ch}:{u}</code> with <code>PX 5000</code>. If the user closes the tab without sending <code>typing:stop</code>, the indicator vanishes cleanly on its own.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Presence Delivery Model</th>
      <th>Bandwidth at 2M Online (200k flips/min)</th>
      <th>Freshness</th>
      <th>Hidden Traps</th>
      <th>When to Choose</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Push to All Friends</strong> (<code>~200</code> peers)</td>
      <td><code>666,667</code> frames/s (<code>512 Mbps</code>, <code>$13,271/mo</code>)</td>
      <td>Instant</td>
      <td>Wastes &gt;90% packets on background tabs &amp; scrolled-away contacts; explodes for power users with 5,000 friends.</td>
      <td>Small apps (&lt;50k online) with tiny contact lists.</td>
    </tr>
    <tr>
      <td><strong>Pure Client Polling</strong> (every 30 s)</td>
      <td>Predictable QPS, zero subscription state</td>
      <td>Up to 30 s stale</td>
      <td>Wastes requests even when nobody changes status; still needs batching (1 request for 15 IDs, never 15 requests).</td>
      <td>Low-priority UI (e.g., profile page &quot;Active 5m ago&quot;, admin dashboards).</td>
    </tr>
    <tr>
      <td><strong>Lazy Viewport Subscription + Initial Snapshot</strong> (Slack / Discord model)</td>
      <td><code>50,000</code> frames/s (<code>38.4 Mbps</code>, <code>$995/mo</code> — <strong>13.3× lower</strong>)</td>
      <td>Instant for visible peers</td>
      <td>Requires gateway/Presence Server to maintain reverse index <code>watchedUserId → Set&lt;subscriberConnId&gt;</code> and clean it up on scroll/disconnect.</td>
      <td><strong>Production standard</strong> for medium-to-large chat platforms.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Putting all users into one shared <code>presence:last_seen</code> Hash, checking online status with <code>HLEN</code>, OR using one scalar key per user.</strong> First, writing every heartbeat&apos;s <code>last_seen</code> into a single global Hash <code>presence:last_seen</code> creates both a <strong>single-shard hot key</strong> (funneling all 93,333 heartbeats/s onto 1 shard and breaking your 3-shard math!) and a <strong>2-million-field big key</strong> — always shard per user (<code>presence:ls:{uid}</code>) and ideally write <code>last_seen</code> only when transitioning to <code>OFFLINE</code> or batched every few minutes. Second, <code>HLEN</code> on a Hash with <code>HEXPIRE</code> fields is <code>O(1)</code> and can overcount expired fields awaiting Redis lazy expiration — read active devices with <code>HGETALL</code>/<code>HKEYS</code> (or check a specific device with <code>HEXISTS</code>/<code>HTTL</code>). Third, never use one scalar key per user (<code>DEL</code> on phone drop falsely marks the laptop offline) and never trust frontend typing debounce alone: always enforce a server-side Redis gate (<code>SET ... NX PX</code>) and disable typing above <code>M &gt; 100</code>.</p></div>

<p>Let&apos;s prove both multi-device <code>HEXPIRE</code> presence (with per-user sharded keys and <code>HGETALL</code>) and self-expiring debounced typing live on a real <strong>Redis 8.2.2</strong> server (port <code>18745</code> via <code>cong-cu/redis-tam.mjs</code>) in Demo 2 Parts A &amp; B (<code>chay/sysd-7-4-presence-nhom/02-presence-heartbeat-va-fanout-redis.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-4-presence-nhom/02-presence-heartbeat-va-fanout-redis.mjs (excerpt: Parts A &amp; B on live Redis 8.2.2)</span>
const sendHeartbeat = async (userId, deviceId, ttlSec) =&gt; {
  const key = 'presence:u:{' + userId + '}';                 <span class="tok-comment">// {uid} hash tag spreads evenly across Cluster slots</span>
  const userLastSeenKey = 'presence:ls:{' + userId + '}';    <span class="tok-comment">// NO global hot key / 2M-field big key!</span>
  const now = String(Date.now());
  <span class="tok-comment">// 2-3 Redis commands per heartbeat (in prod, write last_seen only on OFFLINE or every few min -&gt; 2 cmds)</span>
  const pipe = redis.pipeline();
  pipe.hset(key, deviceId, now);
  pipe.call('HEXPIRE', key, String(ttlSec), 'FIELDS', '1', deviceId); <span class="tok-comment">// per-device TTL in Redis 7.4+/8.x</span>
  pipe.set(userLastSeenKey, now, 'EX', 86_400 * 30);
  await pipe.exec();
};

const getPresence = async (userId) =&gt; {
  <span class="tok-comment">// Use HGETALL / HKEYS (NOT HLEN, which can count lazily-unpurged expired fields!)</span>
  const devices = await redis.hgetall('presence:u:{' + userId + '}');
  const active = Object.keys(devices);
  const lastSeen = await redis.get('presence:ls:{' + userId + '}');
  return { status: active.length &gt; 0 ? 'ONLINE' : 'OFFLINE', activeDevices: active, lastSeen };
};

<span class="tok-comment">// Part B: server-side debounce gate + self-expiring typing key (zero DB writes)</span>
await redis.set(typingKey, '1', 'PX', 900);                  <span class="tok-comment">// auto-clears if tab closes without typing:stop</span>
const allowed = await redis.set(gateKey, '1', 'PX', 600, 'NX');
if (allowed === 'OK') {
  broadcastSent++;                                           <span class="tok-comment">// emit at most once per 600 ms window</span>
}</code></pre>

<p>Real output of Demo 2 Parts A &amp; B (measured on macOS arm64, Node v26.8.1, Redis 8.2.2 — single run; short 1–3 s TTLs simulate 30–90 s production clocks):</p>

<div class="out">=== PHAN A: MULTI-DEVICE PRESENCE VOI REDIS HASH + HEXPIRE (REDIS 8.2.2) ===
  [T=0.0s] 2 thiet bi gui heartbeat -&gt; status=ONLINE | devices=[phone_ios, laptop_mac]
  [T=1.2s] phone_ios het TTL (mat song) -&gt; status=ONLINE | devices=[laptop_mac] (0 bao OFFLINE gia!)
  [T=2.5s] laptop_mac cung het TTL -&gt; status=OFFLINE | devices=[] | co lastSeen? true

=== PHAN B: TYPING INDICATOR (DEBOUNCE GATE + TU HET HAN KHONG CAN STOP) ===
  - So phim go: 12 -&gt; so lan phat broadcast: 2 (cat giam 83.3% khung mang, 0 ghi DB)
  - Ngay sau phim cuoi: dang go? true | Sau 1.0s dong tab khong gui stop: dang go? false (TTL tu don!)</div>

<p>Look at how clean both proofs are on real Redis 8.2.2: at <code>T=1.2s</code>, Redis automatically expired <em>only</em> <code>phone_ios</code> inside the Hash while leaving <code>laptop_mac</code> intact — zero false <code>OFFLINE</code> flap! Only at <code>T=2.5s</code> when the last device expired did <code>u_cuong</code> flip to <code>OFFLINE</code> with <code>lastSeen</code> preserved. In Part B, <code>12</code> rapid keystrokes produced only <code>2</code> broadcasts (an <strong>83.3%</strong> traffic drop with <code>0</code> database writes), and closing the tab abruptly without sending <code>typing:stop</code> still cleared the indicator automatically via Redis <code>PX</code> TTL.</p>

<p><strong>Crucial missing piece — When a TTL expires silently in Redis, WHO pushes the <code>OFFLINE</code> delta to watching peers?</strong> Notice that Demo 2 simply <em>polled</em> <code>getPresence()</code> to observe the expiry, whereas <strong>Lazy Viewport</strong> promises a pushed <code>OFFLINE</code> delta to viewers currently watching that user! Because Redis TTL expiry happens silently in RAM, production chat systems use one of three concrete mechanisms to turn expirations into real-time <code>OFFLINE</code> pushes:</p>
<ol>
  <li><strong>Redis Keyspace Notifications (<code>hexpired</code> in Redis 8):</strong> Enable <code>notify-keyspace-events</code> and subscribe a Presence Worker to <code>__keyevent@0__:hexpired</code>. When a device field expires, the worker reads <code>HKEYS presence:u:{uid}</code>; if empty, it writes <code>presence:ls:{uid}</code> and pushes <code>OFFLINE</code> to viewport subscribers. <em>Important caveat:</em> Keyspace notifications run over <strong>Redis Pub/Sub (fire-and-forget)</strong> — if the worker restarts or briefly drops its connection, expiry events are lost silently, so you <strong>must</strong> pair it with a periodic reconciliation sweep or periodic client snapshot refresh.</li>
  <li><strong>Sharded <code>ZSET</code> (<code>expireAt</code>) + Periodic Scanner Worker:</strong> Maintain sharded Redis Sorted Sets storing <code>(uid:deviceId, expireAtMs)</code>. Every few seconds (e.g., 2–5 s), scanner workers pop due entries via <code>ZRANGEBYSCORE key -inf now LIMIT 0 1000</code>, verify no newer heartbeat renewed the lease, and push <code>OFFLINE</code> when the last active device disappears. Because the expiry queue lives durably in Redis rather than transient Pub/Sub, worker restarts never miss transitions.</li>
  <li><strong>Gateway-Driven Disconnect Detection:</strong> Because the WebSocket gateway already owns the live socket (and runs WebSocket Ping/Pong keepalives), it immediately detects TCP close or keepalive failure and notifies the Presence Server directly — without waiting for Redis to emit an expiry event.</li>
</ol>
<p><strong>Maximum <code>OFFLINE</code> latency and OFFLINE debouncing:</strong> Under pure Heartbeat + TTL, the worst-case time before viewers see a silently disconnected user go <code>OFFLINE</code> equals the <strong>TTL</strong> (e.g., <code>90 s</code> for a <code>30 s</code> heartbeat with <code>3×</code> grace — plus up to one scan interval if using a <code>ZSET</code> worker). Conversely, even when a gateway detects an immediate socket close (Approach 3), <strong>never push <code>OFFLINE</code> instantly</strong>: apply an <strong>OFFLINE debounce window</strong> (e.g., <code>10–30 s</code> grace timer) before broadcasting <code>OFFLINE</code> so brief browser refreshes or Wi-Fi↔4G handoffs reconnect silently with zero green-dot flapping.</p>

<h3>4. Large group chats and member caps: from Per-User Fan-out to Gateway-Coalesced Batching (Manifold) and tiered product limits</h3>

<p>Now move from 1-on-1 chat to group chats. Recall from <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a> how a message reaches an online user: the Chat API looks up the recipient&apos;s gateway(s) in the <strong>Session Registry</strong> and publishes to <code>gw:{gwId}</code>. That works beautifully for a 5-student SWP391 group — you resolve 4 peers and publish 4 frames. What happens when a campus club grows to <code>10,000</code> members?</p>

<p>Look back at Demo 1 Part C: if <code>2,500</code> members are online across <code>68</code> gateways, naive <strong>Per-User Fan-out</strong> resolves <code>2,500</code> Session Registry lookups and publishes <strong><code>2,500</code> separate inter-gateway Redis/RPC frames</strong> for a <em>single</em> &quot;Good morning!&quot; message — even though ~37 of those recipients are sitting right on the exact same gateway <code>gw-4</code>! Worse, if a lecturer posts an announcement to <code>100,000</code> students (<code>25,000</code> online), naive per-user fan-out blasts <code>25,000</code> inter-gateway frames per message — saturating your internal Pub/Sub bus and CPU.</p>

<p>Real-world large chat systems — such as Discord&apos;s <strong>Manifold</strong> batching layer (published in Discord&apos;s 2017 Elixir scaling blog) and Slack&apos;s partitioned <strong>Channel Servers (CS)</strong> + <strong>Gateway Servers (GS)</strong> (published in Slack&apos;s 2023 Real-Time Messaging blog) — break this wall by switching strategy across group sizes:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tier 1 · Small Group (2–100)</span><span class="lz-t">Per-User Fan-out + Full Features</span><span class="lz-d">Chat API fetches cached member list, resolves gateways in Session Registry, pushes live frames + offline mobile Push Notifications, and enables typing indicators &amp; per-user &quot;Seen by&quot; avatars.</span></div>
  <div class="lz-step"><span class="lz-k">Tier 2 · Medium Group (100–1,000)</span><span class="lz-t">Gateway-Coalesced Batching (Manifold-style)</span><span class="lz-d">Groups recipients by target gateway ID first: instead of publishing <code>N</code> frames, sends <strong>at most 1 frame per gateway</strong> (<code>&lt;= 68</code> frames total) containing <code>{ msg, targets: [connIds...] }</code>; each gateway serializes once and writes locally in RAM. Typing &amp; per-user read receipts switch OFF.</span></div>
  <div class="lz-step"><span class="lz-k">Tier 3 · Large Community (1,000–10,000)</span><span class="lz-t">Channel Pub/Sub + Lazy Member List</span><span class="lz-d">Stop resolving every member on write! Gateways subscribe to a <strong>channel topic</strong> ONLY when at least one local user currently has that channel open (active viewers). Member lists paginate lazily (like Discord&apos;s 2019 Rustler <code>SortedSet</code> NIF) and Push Notifications only fire on direct <code>@mentions</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Tier 4 · Broadcast Channel (100,000+)</span><span class="lz-t">Read-Mostly / Pull-on-Open + Edge Cache</span><span class="lz-d">Only admins post; live push goes strictly to active open viewers via channel fan-out trees; non-viewing subscribers pull new messages on open via cached <code>(channel_id, bucket)</code> reads (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a> Request Coalescing). Zero presence list, zero read receipts, zero E2EE.</span></div>
</div>

<p><strong>Why every major chat platform enforces strict Member Caps (and separates &quot;Group&quot; from &quot;Channel&quot;):</strong> A product manager often asks, <em>&quot;Why can&apos;t we just raise the group limit from 500 to 50,000?&quot;</em> Because raising <code>M</code> by 100× does not merely add 100× rows — it crosses <strong>five separate engineering ceilings</strong> at once:</p>

<table>
  <thead>
    <tr>
      <th>Feature / Ceiling</th>
      <th>Small Group (<code>&lt;= 100</code>)</th>
      <th>Medium Group (<code>100–1,000</code>)</th>
      <th>Large Community (<code>1,000–10,000</code>)</th>
      <th>Broadcast Channel (<code>100,000+</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Delivery Routing</strong></td>
      <td>Per-user / Session Registry</td>
      <td>Gateway-Coalesced Batch (<code>&lt;= G</code> frames)</td>
      <td>Active-viewer Channel Pub/Sub</td>
      <td>Fan-out tree + Pull-on-Open + Coalescing</td>
    </tr>
    <tr>
      <td><strong>Typing Indicator</strong></td>
      <td>ON (throttled 1 / 3 s)</td>
      <td><strong>OFF</strong> (avoids 24k+ frames/s storm)</td>
      <td><strong>OFF</strong></td>
      <td><strong>OFF</strong></td>
    </tr>
    <tr>
      <td><strong>Read Receipts (&quot;Seen by&quot;)</strong></td>
      <td>Per-user avatar list OK</td>
      <td><strong>OFF</strong> (unread badge only)</td>
      <td><strong>OFF</strong> (silent badge / mention only)</td>
      <td>Approximate view counter (HyperLogLog / batch)</td>
    </tr>
    <tr>
      <td><strong>Online Presence List</strong></td>
      <td>Full member presence</td>
      <td>Online count + Lazy Viewport</td>
      <td>Online count + paginated visible slice</td>
      <td>Subscriber count only</td>
    </tr>
    <tr>
      <td><strong>Push Notifications</strong></td>
      <td>All unmuted members</td>
      <td>Mentions + opt-in batching</td>
      <td>Direct <code>@mentions</code> only (rate-limited)</td>
      <td>Batched campaign queue (<a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Lesson 6.4</a>)</td>
    </tr>
    <tr>
      <td><strong>E2EE Support</strong></td>
      <td>Sender Keys (fast rekey)</td>
      <td>Upper limit of Sender Keys (~256–1,024; e.g., WhatsApp ~1,024 because rekey costs <code>O(M × S)</code> up to <code>O(M²)</code>)</td>
      <td>Impractical with naive Sender Keys (needs tree-based <code>O(log M)</code> or server-encrypted)</td>
      <td><strong>OFF</strong> (public/server-side encrypted)</td>
    </tr>
  </tbody>
</table>

<p>Let&apos;s prove Gateway-Coalesced Batching live on our real <strong>Redis 8.2.2</strong> server in Demo 2 Part C (<code>chay/sysd-7-4-presence-nhom/02-presence-heartbeat-va-fanout-redis.mjs</code>): <code>600</code> online members distributed across <code>6</code> subscribed gateways receiving <code>50</code> group messages (<code>30,000</code> total member deliveries):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-4-presence-nhom/02-presence-heartbeat-va-fanout-redis.mjs (excerpt: Part C Gateway-Coalesced Batch)</span>
<span class="tok-comment">// Mode 2: Group targets by destination gateway -&gt; publish at most 1 Redis frame per gateway!</span>
for (let m = 0; m &lt; NUM_GROUP_MSGS; m++) {
  const pipe = redis.pipeline();
  for (let g = 0; g &lt; NUM_GATEWAYS; g++) {
    const targets = gwToMembers[g];
    if (targets.length === 0) continue;
    pipe.publish(
      'gw:batch:' + g,
      JSON.stringify({ mid: m, targets, body: 'Chao ca lop LabFlow!' })
    );
  }
  await pipe.exec();
}</code></pre>

<p>Real output of Demo 2 Part C (measured on macOS arm64, Node v26.8.1, Redis 8.2.2 — single run):</p>

<div class="out">=== PHAN C: FAN-OUT NHOM LON TREN REDIS PUB/SUB THAT (600 thanh vien online / 6 gateway / 50 tin) ===
  1) Per-User Publish:          30,000 khung Redis | giao 30,000 luot | 107.3 ms
  2) Gateway-Coalesced Batch:      300 khung Redis | giao 30,000 luot | 16.0 ms
  =&gt; Giam 100.0x so khung Redis lien-gateway | giao du 100% thanh vien? true</div>

<p>Look at that drop on live Redis 8.2.2: exact same <code>30,000</code> member deliveries (<code>100%</code> verified), yet Gateway-Coalesced Batching slashes Redis Pub/Sub frames from <code>30,000</code> down to <strong><code>300</code></strong> (an exact <strong><code>100.0×</code></strong> reduction — <code>M / G = 600 / 6</code>!) and cuts wall-clock delivery time from <code>107.3 ms</code> down to <strong><code>16.0 ms</code></strong> (<code>~6.7×</code> faster on this machine; exact milliseconds vary by hardware, so always compare the ratio). And remember: at <code>100,000</code> members across <code>68</code> gateways (Demo 1 Part C), that exact same batching cuts inter-gateway frames by <strong><code>367.6×</code></strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sending <code>10,000</code> mobile Push Notifications synchronously or keeping &quot;Seen by&quot; enabled on large groups.</strong> Even after you fix WebSocket fan-out with Gateway-Coalescing, two silent killers remain in large groups: (1) blasting APNs/FCM push notifications to 10,000 offline students on every chat reply floods your notification workers and gets your app muted/uninstalled (always default large groups to <code>@mentions only</code> and route bulk announcements through <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Lesson 6.4&apos;s batched priority queues</a>); (2) storing or broadcasting individual &quot;Seen by&quot; lists on a 500-person group turns every single message into 500 read updates and a giant avatar array in every client payload.</p></div>

<h3>5. Introductory End-to-End Encryption (E2EE): X25519 + AES-256-GCM, Sender Keys, and what breaks on the server</h3>

<p>Many developers assume &quot;we use HTTPS / WSS (TLS 1.3), so our chat is encrypted.&quot; <strong>TLS is transport encryption, NOT End-to-End Encryption (E2EE).</strong> With TLS alone, traffic is encrypted between your phone and nginx/Cloudflare, then <strong>decrypted in plaintext on your backend server</strong> and stored readable in PostgreSQL/ScyllaDB. Anyone who compromises the server, dumps the database backup, or has admin access can read every message. With <strong>E2EE</strong>, messages are encrypted on the sender&apos;s device and decrypted <em>only</em> on the recipient&apos;s device — the chat server merely relays and stores opaque ciphertext blobs it cannot decrypt.</p>

<p>Here are the four foundational building blocks every backend/system designer must understand before adding E2EE to a chat design (full mathematical proofs, AEAD constructions, and Double Ratchet details will be studied in depth in the <a href="/courses/applied-cryptography">Applied Cryptography</a> course):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Block 1 · Key Agreement</span><span class="lz-t">X25519 ECDH + HKDF-SHA256 + Pre-Key Bundles</span><span class="lz-d">Alice and Bob each hold an <strong>X25519</strong> keypair; combining Alice&apos;s private key with Bob&apos;s public key produces the exact same shared secret as Bob&apos;s private + Alice&apos;s public, without ever sending secrets over the wire. <strong>HKDF-SHA256</strong> stretches that secret into a 256-bit AES key. To message an <em>offline</em> Bob, Bob uploads signed public <strong>Pre-Key Bundles</strong> to the server in advance so Alice can establish a session immediately. (Note: static–static X25519 alone — as in Demo 3 below — has <strong>no Forward Secrecy</strong>; real E2EE mixes in ephemeral keys + a ratchet.)</span></div>
  <div class="lz-step"><span class="lz-k">Block 2 · AEAD Cipher</span><span class="lz-t">AES-256-GCM + Unique 96-bit IV + AAD</span><span class="lz-d">Encrypts plaintext with a fresh random <strong>12-byte IV (nonce)</strong> per message and produces a 16-byte <strong>authTag</strong>. Binding metadata (<code>conv|sender|seq</code>) into <strong>AAD (Associated Authenticated Data)</strong> ensures that if a rogue server flips 1 byte of ciphertext OR replays the blob into another room, decryption immediately throws an authentication error.</span></div>
  <div class="lz-step"><span class="lz-k">Block 3 · Ratcheting &amp; Trust</span><span class="lz-t">Forward Secrecy &amp; Safety Numbers</span><span class="lz-d">Production protocols (like the Signal Protocol) continuously rotate message keys via ephemeral keys and a <strong>ratchet</strong> so stealing today&apos;s key cannot decrypt past messages (<strong>Forward Secrecy</strong>) and future exchanges self-heal (<strong>Post-Compromise Security</strong>). Users compare a deterministic <strong>Safety Number</strong> (hash of both public identity keys) out-of-band to detect a server performing a Man-in-the-Middle (MITM) public-key swap.</span></div>
  <div class="lz-step"><span class="lz-k">Block 4 · Group E2EE</span><span class="lz-t">Sender Keys: <code>O(1)</code> Send, <code>O(M)</code> per Sender (<code>O(M × S)</code> / <code>O(M²)</code> Group-Wide)</span><span class="lz-d">Encrypting every group message pairwise costs <code>O(M)</code> ciphertexts per send. Instead, <strong>each member</strong> generates their own symmetric <strong>Sender Key</strong>, distributes it pairwise once to current members, and encrypts each message <strong>once</strong> (<code>O(1)</code>). Whenever <em>any</em> member leaves or is kicked, <strong>every remaining active sender</strong> must rotate their own Sender Key before their next message — costing <code>O(M)</code> <strong>per sender</strong>, and <strong><code>O(M × S)</code> across <code>S</code> active senders (up to <code>O(M²)</code> if the whole group chats!)</strong>. That quadratic group-wide churn cost is why E2EE groups enforce much tighter member caps (e.g., WhatsApp caps standard E2EE groups around ~1,024 members; larger E2EE groups require tree-based <code>O(log M)</code> key agreement such as MLS).</span></div>
</div>

<p><strong>The System Design Catch — What E2EE breaks on your backend:</strong> Choosing E2EE is not &quot;flip a boolean flag.&quot; Because the server can no longer read plaintext, five classic backend features break and must be redesigned:</p>

<table>
  <thead>
    <tr>
      <th>Backend Feature</th>
      <th>Plaintext / TLS-Only Chat</th>
      <th>End-to-End Encrypted (E2EE) Chat</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Full-Text Search</strong></td>
      <td>Server indexes messages in Elasticsearch / PostgreSQL <code>tsvector</code>.</td>
      <td><strong>Server cannot search content!</strong> Search must run locally on each device (e.g., encrypted SQLite FTS index on phone/laptop).</td>
    </tr>
    <tr>
      <td><strong>Link Previews (OpenGraph)</strong></td>
      <td>Backend fetches URL title/thumbnail and attaches to message.</td>
      <td>Server never sees the URL — the <em>sender&apos;s</em> device must fetch, encrypt, and attach the preview (or use an anonymous proxy so the link host doesn&apos;t see the receiver&apos;s IP).</td>
    </tr>
    <tr>
      <td><strong>Spam / Abuse Moderation</strong></td>
      <td>Server scans text/attachments automatically with classifiers.</td>
      <td>Server cannot read content; relies on <strong>user-submitted decrypted reports</strong> (message franking), rate limits, and metadata anomaly detection.</td>
    </tr>
    <tr>
      <td><strong>Multi-Device &amp; New-Phone Sync</strong></td>
      <td>New device simply calls <code>GET /messages</code> from Hot DB / Cold R2.</td>
      <td>New device lacks past session keys! Must either transfer decrypted history peer-to-peer from an existing device or restore a user-passphrase-encrypted backup.</td>
    </tr>
    <tr>
      <td><strong>What the Server STILL Sees (Metadata)</strong></td>
      <td>Everything (plaintext + metadata).</td>
      <td><strong>Still sees metadata:</strong> who messages whom, exact timestamps, group membership list, ciphertext byte length, IP address, and online/typing timing!</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Reusing a nonce/IV with AES-GCM, or promising &quot;zero server visibility&quot; under E2EE.</strong> First, AES-256-GCM requires a <strong>strictly unique IV/nonce</strong> for every single encryption under the same key — reusing the same 12-byte IV with the same key leaks the XOR of two plaintexts and completely destroys authentication tag security! Second, never tell stakeholders &quot;E2EE hides everything&quot;: your server (and anyone who subpoenas or breaches your metadata tables) still knows <em>who</em> talked to <em>whom</em>, <em>when</em>, <em>how often</em>, and <em>which groups</em> they belong to. Third, in real production products, <strong>never</strong> invent your own E2EE state machine from raw primitives — use battle-tested audited protocol implementations (like libsignal / audited MLS libraries); the Node.js demo below teaches the underlying cryptographic mechanics so you understand the system cost and security invariants.</p></div>

<p>Let&apos;s run real <strong>X25519 + HKDF-SHA256 + AES-256-GCM (AEAD)</strong> 1-on-1 encryption, tamper/replay attack tests, Safety Number MITM detection, and <strong>Pairwise <code>O(M)</code> vs. Sender Keys <code>O(1)</code> + Kick Rotation</strong> using Node.js&apos;s built-in <code>node:crypto</code> in Demo 3 (<code>chay/sysd-7-4-presence-nhom/03-e2ee-x25519-va-sender-keys.mjs</code>). <strong>Important caveat about Demo 3:</strong> Part A uses <strong>static–static X25519</strong> (deriving one fixed shared secret and AES key for every message), so <strong>this demo does NOT have Forward Secrecy</strong> — if either private key leaks later, past ciphertexts can be decrypted. Production E2EE requires ephemeral keys and a key ratchet (e.g., Signal Double Ratchet), so treat Demo 3 strictly as a teaching proof of the primitives, not a complete E2EE protocol.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-4-presence-nhom/03-e2ee-x25519-va-sender-keys.mjs (excerpt: static-static X25519 + HKDF + AES-256-GCM)</span>
<span class="tok-comment">// NOTE: Static-static X25519 reuses one shared secret -&gt; NO Forward Secrecy (prod needs ephemeral keys + ratchet)</span>
const sharedAn = crypto.diffieHellman({ privateKey: anKeys.privateKey, publicKey: cuongKeys.publicKey });
const keyAn = Buffer.from(
  crypto.hkdfSync('sha256', sharedAn, Buffer.from(salt), Buffer.from('labflow-chat-e2ee-v1'), 32)
);

const encryptAesGcm = (key32, plaintext, aadStr) =&gt; {
  const iv = crypto.randomBytes(12);                     <span class="tok-comment">// fresh 96-bit IV per message (never reuse!)</span>
  const cipher = crypto.createCipheriv('aes-256-gcm', key32, iv);
  cipher.setAAD(Buffer.from(aadStr, 'utf8'));            <span class="tok-comment">// binds conv|sender|seq against cross-room replay</span>
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return { iv, ciphertext, authTag: cipher.getAuthTag(), aad: aadStr };
};</code></pre>

<p>Real output of Demo 3 (measured on macOS arm64, Node v26.8.1 — single run; cryptographic keys, safety numbers, and millisecond timings vary across runs and machines):</p>

<div class="out">=== PHAN A: E2EE 1-1 THAT (X25519 + HKDF-SHA256 + AES-256-GCM AEAD) ===
  - Khoi tao X25519: shared secret hai ben khop? true
  - Server chi thay ciphertext (hex, 40 B): c7fd1285e275d0d918a520498082534875d384e8...
  - Server co thay chuoi &quot;LabFlow2026&quot; trong ciphertext? false
  - Cuong giai ma thanh cong? true (&quot;Mat khau Wi-Fi phong lab la LabFlow2026!&quot;)
  - Sua 1 byte ciphertext -&gt; bi AES-GCM tu choi? true
  - Replay sang phong khac (doi AAD) -&gt; bi tu choi? true
  - Safety Number that: d4b3-5f44-b19e-6b81-d2db-9c14
  - Safety Number MITM: 4770-03d6-c9f6-ff1c-b780-bcde (khop? false)

=== PHAN B: E2EE NHOM (200 thanh vien, 50 tin nhan) ===
  1) Pairwise O(M):     9,950 lan ma hoa | upload 787.1 KiB | 162.57 ms
  2) Sender Keys O(1): 199 lan phat khoa (17.9 KiB) + 50 lan gui tin (4.0 KiB) | 7.48 ms
  =&gt; Rieng chi phi gui 50 tin: giam 199x so lan ma hoa &amp; 199.0x upload | thanh vien giai ma OK? true
  3) Loai thanh vien #5: 1 sender xoay SenderKey v2 phai gui 198 goi khoa moi (O(M)/sender; S sender = O(M*S))
     - Thanh vien con lai (#0) giai ma tin moi? true | Thanh vien bi loai (#5) bi chan? true</div>

<p>Examine every line of that real run:</p>
<ul>
  <li><strong>Server blindness + AEAD integrity (Part A):</strong> The server sees only 40 opaque hex bytes (<code>LabFlow2026</code> never appears in the ciphertext). Flipping a single bit of ciphertext OR replaying the exact same ciphertext into another room (changing <code>aad</code>) is rejected instantly by <code>AES-256-GCM</code>. And if a compromised server swaps Cường&apos;s public key with Mallory&apos;s, the <strong>Safety Number</strong> diverges completely (<code>d4b3-...</code> vs. <code>4770-...</code>).</li>
  <li><strong>Why Group E2EE uses Sender Keys — and why it forces a tighter member cap (Part B):</strong> For <code>200</code> members sending <code>50</code> messages, pairwise encryption runs <code>9,950</code> AES-GCM operations and uploads <code>787.1 KiB</code> (<code>~162.6 ms</code>), whereas <strong>Sender Keys</strong> runs <code>199</code> one-time key wraps (<code>17.9 KiB</code>) plus only <code>50</code> message encryptions (<code>4.0 KiB</code>, total <code>~7.5 ms</code> — machine-dependent, focus on the ratio!) — a <strong><code>199×</code></strong> reduction on send! Yet note carefully that Demo 3 only models <strong>one sender</strong>: the moment member <code>#5</code> is kicked, <em>that single sender</em> must send <strong><code>198</code></strong> new wrapped keys (<code>O(M)</code> per sender) so <code>#5</code> is blocked from <code>v2</code> messages. Across <code>S</code> active senders in the group, total rekey traffic is <strong><code>O(M × S)</code> — up to <code>O(M²)</code> if all members speak</strong>! Multiply that by a high-churn community and you see why E2EE groups cap membership tightly (e.g., WhatsApp ~1,024 members).</li>
</ul>

<h3>6. Attacker mindset, &quot;What if…?&quot; scenarios, and lessons from real systems</h3>

<p>Presence, typing indicators, large groups, and E2EE open four subtle attack surfaces that attackers actively exploit in real chat platforms:</p>

<ol>
  <li><strong>Presence Stalking &amp; Sleep-Schedule Inference:</strong> An attacker opens a silent WebSocket script subscribing to a victim&apos;s <code>presence:update</code> events (or polling <code>last_seen</code> every 30 s) for 30 days to map exactly when the victim sleeps, works, or talks to another target simultaneously. <em>Defense:</em> Enforce strict authorization on presence subscriptions (only allowed contacts/shared groups, immediately revoke on block), provide privacy settings (<code>Everyone / Contacts / Nobody</code>), and coarsen <code>last_seen</code> into fuzzy buckets (&quot;last seen recently&quot;) when privacy is enabled.</li>
  <li><strong>Typing-Flood &amp; Large-Group <code>@everyone</code> Fan-out DoS:</strong> A malicious client ignores frontend debounce and blasts 100 <code>typing:start</code> packets/second into a 500-member room, or abuses <code>@everyone</code> in a 10,000-member campus server to trigger 10,000 push notifications per second. <em>Defense:</em> Enforce server-side Redis debounce gates (<code>SET ... NX PX</code>), hard-disable typing above <code>M &gt; 100</code>, restrict <code>@everyone</code>/<code>@here</code> strictly to admin roles with an atomic per-channel cooldown / token-bucket limiter in Redis (e.g., max 1 <code>@everyone</code> per 5 minutes — see <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Lesson 5.1</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>), and apply slow-consumer disconnects at the gateway (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a>).</li>
  <li><strong>E2EE Key-Substitution MITM &amp; Cross-Channel Replay:</strong> A compromised server serves Mallory&apos;s public key instead of Bob&apos;s when Alice fetches Bob&apos;s Pre-Key Bundle, or copies an encrypted ciphertext from a private DM into a public group. <em>Defense:</em> Bind <code>(channelId, senderId, seq/keyEpoch)</code> inside AEAD <code>AAD</code> to kill cross-channel replays, display a prominent UI warning whenever a peer&apos;s identity key changes, and expose verifiable <strong>Safety Numbers</strong> (plus Key Transparency logs at large scale).</li>
  <li><strong>Post-Kick Eavesdropping (Missing Sender Key Rotation):</strong> An admin kicks a leaked account from a confidential SWP391/company group, but clients keep encrypting with the old Sender Key <code>v1</code>; if the kicked user still has a cached network stream or compromised relay, they keep decrypting future messages. <em>Defense:</em> Server immediately revokes channel membership and stops routing frames to the kicked user, AND broadcasts a <code>MEMBERSHIP_CHANGED</code> epoch bump forcing every active sender to rotate to <code>SenderKey v2</code> before encrypting the next message (rejecting any message tagged with stale epoch <code>v1</code>).</li>
</ol>

<p>Now walk through four classic <strong>&quot;What if…?&quot;</strong> production edge cases:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if the Presence Redis cluster crashes or restarts completely empty?</div><div class="lz-nsub"><strong>Never let presence block chat!</strong> Presence is an ephemeral, sheddable tier (see Google SRE Book — <em>Handling Overload</em>). Configure gateways to <strong>fail open</strong>: temporarily hide green dots / return <code>unknown</code> status while messaging continues at 100%, and let clients&apos; normal jittered 30 s heartbeats (AWS Builders&apos; Library backoff + jitter) organically refill Redis within one heartbeat cycle — never trigger an immediate forced-reconnect storm!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if a user with 2,000 friends opens the app right after a regional outage?</div><div class="lz-nsub">With <strong>Lazy Viewport Subscriptions</strong>, the client queries presence ONLY for the ~15 contacts currently visible on screen via a single batched request, backed by an edge metadata cache (like Slack&apos;s <strong>Flannel</strong> edge cache architecture, 2017) — preventing the metadata scatter-query storms that crippled Slack during the 2-22-22 incident (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if an admin kicks 20 spam bots in 10 seconds inside a 500-member E2EE group?</div><div class="lz-nsub">Because every member has their own Sender Key, rotating eagerly on every kick would trigger <code>20 × 480 = 9,600</code> key wraps <strong>per sender</strong> in 10 seconds (if 50 members talk, <code>480,000</code> wraps across the group!). Production clients use <strong>lazy rotation on next send</strong>: mark the local Sender Key &quot;dirty&quot; whenever membership shrinks, and only generate + distribute a new key right before that member actually sends their next message — collapsing <strong>each active sender&apos;s</strong> cost from <code>9,600</code> down to <code>480</code> key wraps (<code>1</code> rotation per active sender, and <code>0</code> for silent members; group-wide cost is still <code>O(M × S)</code> across <code>S</code> active senders).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if a student buys a new laptop and logs into an E2EE LabFlow chat?</div><div class="lz-nsub">Because the server only holds old ciphertexts encrypted for the student&apos;s old device keys (and Forward Secrecy deletes past session keys), the server <em>cannot</em> serve readable history from R2. The app must either transfer decrypted history directly over a QR-authenticated local/E2EE channel from the student&apos;s existing phone, or decrypt an optional zero-knowledge cloud backup locked by a user passphrase / recovery key.</div></div></div>
</div>

<h3>7. How engineering teams do this in production</h3>

<p>Real engineering teams never deploy Slack&apos;s global Presence Server fleet or custom Rust NIFs on day one. They document explicit <strong>load-shedding priorities</strong> and <strong>member-cap tiers</strong> in a Design Doc / ADR, and graduate their architecture only when numbers justify the operational tax:</p>

<table>
  <thead>
    <tr>
      <th>Stage &amp; Example Scale</th>
      <th>Presence &amp; Typing Plane</th>
      <th>Group Fan-out &amp; Member Cap</th>
      <th>Encryption Model</th>
      <th>Why This Tier?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tier 1 · Startup / Single VPS</strong><br>(<code>cuongthai.com</code>, &lt;50k online)</td>
      <td>1 Redis instance: Hash + <code>HEXPIRE</code> (30 s/90 s), typing <code>SET PX</code> + debounce gate, viewport or scoped friends-only push.</td>
      <td>Scoped per-user fan-out (capped at ~100–200 members/group); typing OFF &gt;100 members.</td>
      <td>TLS 1.3 + encryption at rest (keeps server search, moderation &amp; simple multi-device sync).</td>
      <td>Zero extra microservice overhead; fits comfortably inside a 6 GB RAM VPS.</td>
    </tr>
    <tr>
      <td><strong>Tier 2 · Multi-Campus / Growth</strong><br>(<code>LabFlow 50 Universities</code>, ~200k–500k online)</td>
      <td>Dedicated Presence Redis shard(s) separate from Session/Cache Redis; Lazy Viewport subscriptions; shedding switch to drop typing/presence under overload.</td>
      <td><strong>Gateway-Coalesced Batching</strong> for groups up to 1,000 members; separate &quot;Announcement Channel&quot; type (admin-only post, pull-on-open) for 10,000+ students.</td>
      <td>TLS 1.3 default + optional E2EE (audited library, Sender Keys capped at &lt;=256 members) for sensitive 1-1 / private rooms.</td>
      <td>Isolates presence write load from core chat; caps fan-out frames at <code>G</code> gateways without needing custom C++/Elixir infrastructure.</td>
    </tr>
    <tr>
      <td><strong>Tier 3 · Global Hyperscale</strong><br>(<code>LabFlow Global / Slack / Discord</code>, 2M+ online)</td>
      <td>Dedicated stateful <strong>Presence Servers (PS)</strong> + edge metadata cache (Slack&apos;s <strong>Flannel</strong>, 2017; Slack <em>Real-time Messaging</em>, 2023) + sharded Redis CPU-sized for heartbeat QPS.</td>
      <td>Partitioned <strong>Channel Servers (CS)</strong> + batched cross-node fan-out (Discord&apos;s <strong>Manifold</strong>, 2017) + high-speed member list structures (Discord&apos;s <strong>Rustler <code>SortedSet</code></strong>, 2019) + active-viewer subscriptions for mega servers.</td>
      <td>Audited E2EE protocol (Signal / tree-based <code>O(log M)</code> for large encrypted groups) with Key Transparency &amp; client-side search index.</td>
      <td>Eliminates inter-gateway storms at millions of concurrent connections while bounding tail latency.</td>
    </tr>
  </tbody>
</table>

<p><strong>Explicit Load-Shedding Ladder (written directly into the Design Doc &amp; feature flags):</strong> During a traffic spike or Redis hiccup, on-call engineers flip shedding switches in strict priority order: <strong>Level 1</strong> disable Typing Indicators globally → <strong>Level 2</strong> pause real-time Presence pushes (keep snapshot polling / hide green dots) → <strong>Level 3</strong> defer Read Receipt broadcasts → <strong>Level 4</strong> protect Core Message Send &amp; Receive at 100% capacity.</p>

<p><strong>4 Golden Dashboard Metrics for Presence &amp; Group Fan-out on-call teams:</strong></p>
<ol>
  <li><strong>Presence Redis CPU &amp; Heartbeat Write QPS per shard:</strong> Remember Demo 1 — Redis Presence hits CPU ceilings long before RAM fills up!</li>
  <li><strong>Inter-Gateway Fan-out Amplification Ratio (<code>outbound_socket_writes / inter_gateway_frames</code>):</strong> Verifies Gateway-Coalesced Batching is actually collapsing large-group frames instead of falling back to per-user publishing.</li>
  <li><strong>Typing &amp; Presence Shedding Rate + Debounce Drop Ratio:</strong> Sudden jumps in rejected typing events expose buggy mobile builds or flood attacks instantly.</li>
  <li><strong>E2EE Decryption Failure Rate &amp; Rekey Queue Depth (client telemetry):</strong> A spike in client-side AEAD decryption errors signals a broken Sender Key rotation race or missing Pre-Key Bundles on the server.</li>
</ol>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Why shouldn&apos;t we rely only on WebSocket <code>disconnect</code> events to mark a chat user Offline, and why shouldn&apos;t we save &apos;user is typing&apos; to PostgreSQL?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Mobile clients frequently lose signal without sending a clean TCP close frame, and multi-device users stay online on their laptop even when their phone drops in an elevator — so we use periodic heartbeats (e.g., 30 s) with per-device TTLs (e.g., 90 s via Redis Hash <code>HEXPIRE</code>), marking the user Offline only when the last device TTL expires. Typing indicators are purely ephemeral (worthless after 5 seconds) and happen at high frequency; persisting them to PostgreSQL burns disk IOPS and WAL for zero value, so they belong strictly in RAM/Redis with a debounce gate and auto-expiring <code>PX</code> TTL.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;Why set TTL to 90 seconds instead of 35 seconds when heartbeat is 30 seconds?&quot; → A <code>3×</code> grace window absorbs 1–2 dropped mobile packets or brief Wi-Fi↔4G handoffs without causing green-dot flapping for every viewer.</li>
      <li><em>Common mistake:</em> Saying &quot;just use <code>socket.on(&apos;disconnect&apos;)</code> and run <code>UPDATE users SET online = false</code> in PostgreSQL&quot; (fails on silent disconnects, breaks multi-device, and hammers the DB on reconnect waves).</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 yr] &quot;At 2 million online users, our Presence Redis only uses ~1 GiB of RAM, yet it is timing out and our cloud egress bill spiked past $13,000/month. What are the two root causes?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> First, Presence Redis is <strong>CPU/QPS-bound, not RAM-bound</strong>: <code>2.8M</code> devices heartbeating every <code>30 s</code> generate <code>~93,333</code> heartbeats/s — really <code>~187k–280k</code> pipelined Redis commands/s (2–3 commands per beat: <code>HSET</code> + <code>HEXPIRE</code>, plus optional <code>last_seen</code>), which saturates a single Redis shard (<code>~40,000</code> heartbeats/s ≈ <code>~80k–120k</code> cmds/s safe headroom) even though data is under 1 GiB — you must shard Presence Redis by user key (<code>{uid}</code>, never a single global <code>presence:last_seen</code> hot key!) across ~3 CPU shards and avoid aggressive 5–10 s heartbeats. Second, the egress spike comes from <strong>pushing presence changes to all ~200 friends</strong> (<code>666,667</code> packets/s); switching to <strong>Lazy Viewport Subscriptions</strong> (only the ~15 contacts currently visible on screen) cuts presence egress by <code>13.3×</code> (saving <code>~$12,276/month</code> in our model).</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;How does a freshly opened tab know who is online if we only push changes?&quot; → It fetches a single batched initial snapshot for the ~15 visible peers on open, then subscribes to live delta updates for that viewport.</li>
      <li><em>Common mistake:</em> Recommending bigger RAM instances for Redis (doesn&apos;t add single-threaded CPU!) or compressing the JSON payload slightly instead of fixing the fan-out audience.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 yr] &quot;Product wants to raise group chat size from 100 to 10,000 members. What breaks first, and how do you redesign fan-out and feature limits?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Four things break immediately: (1) per-user Pub/Sub blasts <code>~2,500</code> inter-gateway frames per message (with 25% online), (2) typing indicators explode into tens of thousands of frames/s, (3) per-user &quot;Seen by&quot; receipts and push notifications flood DB/workers, and (4) full member presence lists bloat initial payloads. The redesign introduces <strong>Gateway-Coalesced Batching</strong> (Manifold-style: group recipients by target gateway, capping inter-gateway traffic at <code>&lt;= G</code> frames — a <code>100×</code> reduction in our Redis demo), switches mega groups to <strong>active-viewer channel subscriptions</strong>, turns OFF typing indicators and per-user read receipts above ~100 members, limits pushes to <code>@mentions</code>, and paginates member lists lazily.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;Why can&apos;t we keep per-user fan-out and just add more Redis Pub/Sub nodes?&quot; → Each extra message still duplicates work across gateways and wastes CPU serializing and routing thousands of tiny frames; batching per gateway eliminates redundant serialization and network frames at the source.</li>
      <li><em>Common mistake:</em> Answering only &quot;put Kafka in front&quot; without addressing inter-gateway amplification, typing storms, or product feature cutoffs.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ yr] &quot;We want to add End-to-End Encryption (E2EE) to both 1-on-1 and group chats. Explain the cryptographic architecture at a system level, why E2EE groups need tighter member caps, and what backend features break.&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> For 1-on-1, devices establish shared secrets via <strong>X25519</strong> (using server-hosted public Pre-Key Bundles for offline peers) + <strong>HKDF</strong>, encrypt messages with <strong>AES-256-GCM</strong> (unique IV + <code>AAD</code> binding channel/sender/seq to stop tampering and cross-room replay), ratchet keys with ephemeral exchanges for Forward Secrecy, and expose <strong>Safety Numbers</strong> against server MITM. For groups, pairwise encryption costs <code>O(M)</code> ciphertexts per message (unusable past small groups), so we use <strong>Sender Keys</strong>: <code>O(1)</code> encrypt on send, but because every member has their own Sender Key, any leave/kick forces <strong><code>O(M)</code> rekey per active sender — <code>O(M × S)</code> across <code>S</code> active senders (up to <code>O(M²)</code> if everyone chats)</strong>, optimized with lazy rotation on next send. That <code>O(M × S)</code> / <code>O(M²)</code> group-wide churn cost is why E2EE groups enforce tighter member caps (e.g., WhatsApp ~1,024 members; larger E2EE groups need tree-based <code>O(log M)</code> protocols like MLS). On the backend, E2EE breaks server-side full-text search (moves to client local index), server link previews, automated content scanning (moves to user-franked reports), and naive new-device history sync — while the server still sees <strong>metadata</strong> (social graph, timestamps, sizes).</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;If an admin kicks 15 spammers in 5 seconds in a 500-person E2EE group, how do you avoid 15 consecutive rekey storms?&quot; → Mark each client&apos;s local Sender Key dirty on membership removal and perform <strong>lazy rekey on the next actual message send</strong>, collapsing each active sender from <code>15 × 485 = 7,275</code> wraps down to <code>485</code> wraps (<code>1</code> rotation per active sender, and <code>0</code> for silent members).</li>
      <li><em>Common mistake:</em> Confusing HTTPS/TLS with E2EE, forgetting key rotation on member kick (allowing kicked users to keep reading), or claiming server-side Elasticsearch will keep working on E2EE messages.</li>
    </ul>
  </li>
</ol>

<h3>9. Run all 3 demos step by step on your machine</h3>

<p>Prerequisites: <strong>Node.js 22+</strong> (authoring machine runs Node v26.8.1). Demo 1 and Demo 3 use only built-in Node.js modules (<code>node:crypto</code>, <code>node:perf_hooks</code>) and run immediately anywhere. Demo 2 requires <code>redis-server</code> on your <code>PATH</code> (version 7.4+ or 8.x for <code>HEXPIRE</code>; authoring machine runs Redis 8.2.2) and uses <code>cong-cu/redis-tam.mjs</code> to automatically launch a temporary Redis on port <code>18745</code> and shut it down cleanly in <code>finally</code>. From the workspace root, run:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Sizing sheet: Presence Heartbeat QPS (CPU vs RAM), Typing storms, Group Fan-out &amp; E2EE math</span>
node chay/sysd-7-4-presence-nhom/01-uoc-luong-presence-typing-nhom.mjs

<span class="tok-comment"># 2. Live Redis 8.2.2 proof: multi-device HEXPIRE presence, debounced TTL typing &amp; Gateway-Coalesced batching</span>
node chay/sysd-7-4-presence-nhom/02-presence-heartbeat-va-fanout-redis.mjs

<span class="tok-comment"># 3. Real node:crypto E2EE: X25519 + HKDF-SHA256 + AES-256-GCM AEAD, Safety Numbers &amp; Group Sender Keys + Kick Rekey</span>
node chay/sysd-7-4-presence-nhom/03-e2ee-x25519-va-sender-keys.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Scale to 5 million online users and watch Redis become purely CPU-bound:</strong> Run <code>CONCURRENT_USERS=5000000 AVG_FRIENDS=300 VIEWPORT_PEERS=12 node chay/sysd-7-4-presence-nhom/01-uoc-luong-presence-typing-nhom.mjs</code>. Verify that <code>7,000,000</code> connections still need only <strong><code>1</code> shard for RAM</strong> (<code>2.28 GiB</code> provisioned), yet <code>233,333</code> heartbeats/s at <code>30 s</code> (<code>466k–700k</code> pipelined Redis cmds/s) forces <strong><code>6</code> CPU shards (<code>12</code> HA nodes = <code>$1,440/month</code>)</strong> — and Lazy Viewport (<code>12</code> peers vs. <code>300</code> friends) drops egress from <code>$19,907</code> to <code>$796/month</code> (a <strong><code>25.0×</code></strong> reduction saving <strong><code>$19,110/month</code></strong>!).</li>
  <li><strong>Double group size on live Redis 8.2.2:</strong> Run <code>GROUP_MEMBERS=1200 NUM_GATEWAYS=8 NUM_GROUP_MSGS=40 node chay/sysd-7-4-presence-nhom/02-presence-heartbeat-va-fanout-redis.mjs</code>. Confirm that Gateway-Coalesced Batching cuts inter-gateway Redis frames from <code>48,000</code> down to <strong><code>320</code></strong> (an exact <strong><code>150.0×</code></strong> reduction, delivering <code>48,000/48,000</code> member slots — timings such as ~<code>16.5 ms</code> vs. ~<code>138.3 ms</code> on the authoring machine are approximate and hardware-dependent; compare the ratio rather than raw milliseconds).</li>
  <li><strong>Stress Group E2EE at 500 members:</strong> Run <code>GROUP_SIZE=500 NUM_MSGS=40 node chay/sysd-7-4-presence-nhom/03-e2ee-x25519-va-sender-keys.mjs</code>. Observe Pairwise <code>O(M)</code> doing <code>19,960</code> encryptions (<code>1,578.9 KiB</code> upload, ~<code>313 ms</code> on the authoring machine) vs. Sender Keys doing <code>499</code> key wraps (<code>44.8 KiB</code>) + <code>40</code> message encryptions (<code>3.2 KiB</code>, ~<code>16 ms</code> — approximate and machine-dependent, compare the ratio: <strong><code>499×</code></strong> less upload on send and ~<code>10–20×</code> faster!), and confirm kicking member <code>#5</code> requires <code>498</code> new key packets <em>per active sender</em> while cleanly blocking <code>#5</code>.</li>
  <li><strong>Self-check design question (answer before reading the self-check below):</strong> Suppose LabFlow launches a 2,000-student &quot;FPTU SWP391 Announcements&quot; room. A student asks for three things: (a) live &quot;... is typing&quot; animation, (b) green online dots for all 2,000 classmates on room open, and (c) full E2EE with instant server-side keyword search. Which specific engineering ceiling does each request violate, and what concrete counter-proposal do you put in the Design Doc?</li>
</ol>
<p><strong>Self-check (Item 4 — reference answer):</strong> (a) <em>Typing in a 2,000-member room</em> risks tens of thousands of ephemeral frames/s whenever multiple users type at once → <strong>disable typing indicators above <code>M &gt; 100</code></strong> (and keep announcement channels admin-post-only). (b) <em>All 2,000 online dots on open</em> triggers massive presence fan-out and metadata bloat → show only the <strong>online count + Lazy Viewport</strong> presence for the ~15–30 members visible in the paginated sidebar. (c) <em>E2EE + server-side keyword search</em> are mutually exclusive because the server cannot read E2EE ciphertext → for a public 2,000-student campus announcement channel, drop E2EE (use TLS 1.3 + encryption at rest) so server-side search and cheap pull-on-open work; reserve E2EE (with local client-side search) for private 1-on-1 and small groups.</p>
<p><strong>Done when:</strong> All 3 scripts exit with code <code>0</code> under both default and override variables, Demo 2 prints <code>0 bao OFFLINE gia!</code>, <code>TTL tu don!</code>, and <code>Giam 150.0x so khung Redis lien-gateway | giao du 100% thanh vien? true</code>, Demo 3 prints <code>bi AES-GCM tu choi? true</code> and <code>Thanh vien bi loai (#5) bi chan? true</code>, and your Item 4 answer addresses all three trade-offs clearly.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Heartbeat + TTL (Lease)</span><span class="v">Periodic keep-alive signal renewing a time-limited key in Redis so silent network drops auto-expire to Offline without waiting for a clean TCP close.</span></div>
  <div class="kv"><span class="k"><code>HEXPIRE</code> (Per-Field Hash TTL)</span><span class="v">Redis 7.4+/8.x command attaching an independent expiration timer to each device field inside one user&apos;s presence Hash, preventing false Offline flaps across multiple devices.</span></div>
  <div class="kv"><span class="k">Lazy Viewport Subscription</span><span class="v">Subscribing to live presence updates ONLY for the ~15 contacts currently visible on screen (paired with a batched initial snapshot), slashing presence egress by over 10×.</span></div>
  <div class="kv"><span class="k">Typing Debounce Gate</span><span class="v">Server-side atomic Redis lock (<code>SET ... NX PX</code>) + auto-expiring typing TTL ensuring rapid keystrokes emit at most 1 broadcast per few seconds and never get stuck if a tab closes.</span></div>
  <div class="kv"><span class="k">Gateway-Coalesced Fan-out (Manifold-style)</span><span class="v">Grouping online group recipients by destination gateway before publishing so inter-gateway traffic is capped at <code>&lt;= G</code> frames regardless of group size <code>M</code>.</span></div>
  <div class="kv"><span class="k">Member Cap &amp; Feature Cutoffs</span><span class="v">Deliberate tiered limits separating small groups, large communities, and broadcast channels by disabling high-amplification features (typing, read receipts, presence lists, E2EE) past engineering thresholds.</span></div>
  <div class="kv"><span class="k">AEAD / AES-256-GCM + AAD</span><span class="v">Authenticated encryption producing both ciphertext and an integrity tag; binding channel/sender/seq in Associated Data (AAD) blocks byte tampering and cross-channel replays.</span></div>
  <div class="kv"><span class="k">Sender Keys (Group E2EE)</span><span class="v">Group E2EE pattern where each sender distributes one symmetric key pairwise once (<code>O(M)</code>) to encrypt messages in <code>O(1)</code>, requiring <code>O(M)</code> rekeying per active sender (<code>O(M × S)</code>, up to <code>O(M²)</code> group-wide) whenever a member leaves or is kicked.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Separate ephemeral signals from durable chat:</strong> Presence and typing belong strictly in RAM/Redis with TTLs (zero DB writes) and sit at the top of your load-shedding ladder so overload never takes down core message delivery.</li>
  <li><strong>Size Presence Redis by heartbeat CPU (not RAM), shard per user, and adopt Lazy Viewport:</strong> <code>2.8M</code> connections use under <code>1 GiB</code> of RAM yet generate <code>93,333</code> heartbeats/s (<code>~187k–280k</code> pipelined Redis cmds/s → 3 CPU shards at <code>40k</code> heartbeats/s/shard, using sharded <code>presence:ls:{uid}</code> instead of a global hot key), while Lazy Viewport cuts presence egress from <code>$13,271</code> to <code>$995/month</code> (<code>13.3×</code> savings).</li>
  <li><strong>Multi-device presence needs per-device TTLs (<code>HEXPIRE</code>), <code>HGETALL</code>/<code>HKEYS</code> reads, and an <code>OFFLINE</code> emitter:</strong> Expiring <code>phone_ios</code> independently leaves <code>laptop_mac</code> intact; check active fields with <code>HGETALL</code>/<code>HKEYS</code> (not <code>HLEN</code>), and emit debounced <code>OFFLINE</code> deltas via Redis 8 <code>hexpired</code> (+ sweep), sharded <code>ZSET</code> scanner, or gateway disconnect hooks.</li>
  <li><strong>Tame typing indicators with dual throttle + hard group cap:</strong> Pair client throttling with a server-side Redis debounce gate (<code>SET ... NX PX</code>), self-expiring <code>PX</code> TTLs (<code>83.3%</code> fewer frames in Demo 2), and disable typing entirely in groups above <code>~100</code> members.</li>
  <li><strong>Collapse large-group fan-out with Gateway-Coalesced Batching:</strong> Grouping recipients by target gateway cut live Redis Pub/Sub traffic by <strong><code>100.0×</code></strong> in Demo 2 (<code>30,000 → 300</code> frames, <code>~107.3 → 16.0 ms</code>) and caps inter-gateway frames at <code>&lt;= 68</code> even for a <code>100,000</code>-member room.</li>
  <li><strong>Treat E2EE as a system-wide trade-off, not a checkbox:</strong> X25519 + HKDF + AES-256-GCM (with unique IV, AAD, Safety Numbers, plus ephemeral ratcheting for Forward Secrecy) blinds the server to content, and Sender Keys cuts group send work by <code>O(M)</code> — but <code>O(M)</code> kick rekeying <em>per active sender</em> (<code>O(M × S)</code> / up to <code>O(M²)</code> group-wide) forces tight member caps (e.g., WhatsApp ~1,024), breaks server-side search/moderation, and still leaves metadata visible.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🔴</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation — HEXPIRE, SET NX PX &amp; Pub/Sub</span><span class="lc-sub">Reference manual for per-field Hash expiration (<code>HEXPIRE</code>), atomic debounce locks, and Pub/Sub patterns powering ephemeral presence, typing indicators, and gateway fan-out.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation — node:crypto</span><span class="lc-sub">Official reference for built-in X25519 Diffie-Hellman key agreement, <code>hkdfSync</code> key derivation, and authenticated <code>aes-256-gcm</code> encryption used in Demo 3.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library — Timeouts, Retries &amp; Backoff with Jitter</span><span class="lc-sub">Essential engineering guidance on adding jitter to periodic heartbeats and reconnect flows so millions of chat clients never synchronize into a thundering herd.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Handling Overload &amp; Graceful Degradation</span><span class="lc-sub">Free official handbook explaining how to shed low-priority ephemeral workloads (typing indicators, presence pushes) first so core messaging stays healthy under spikes.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Case study: chat và trạng thái online</span>
<h2>Trạng thái online, đang gõ, fan-out nhóm lớn, giới hạn thành viên và mã hoá đầu-cuối nhập môn</h2>
<p class="lead">Qua <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a>, bạn đã dựng xong xương sống cho <strong>LabFlow Chat</strong>: <code>2.800.000</code> kết nối WebSocket sống trên <code>68</code> gateway, thứ tự <code>seq</code> không lỗ hổng và đồng bộ đa thiết bị ở đỉnh <code>100.000 tin/giây</code>, cùng kho lưu trữ phân tầng nhiều năm trên NVMe + Cloudflare R2. Nhưng những chi tiết nhỏ người dùng ít để ý — chấm xanh &quot;Đang hoạt động&quot; (<strong>presence</strong> — trạng thái hiện diện), dòng &quot;An đang gõ…&quot; (<strong>typing indicator</strong> — chỉ báo đang gõ), một nhóm cộng đồng 10.000 người, và biểu tượng ổ khoá <strong>mã hoá đầu-cuối (E2EE — End-to-End Encryption)</strong> — có thể âm thầm tạo ra lượng lưu lượng <strong>gấp 10 lần</strong> tin nhắn thật và đánh sập cả cụm máy chủ nếu bạn xử lý chúng như lệnh ghi chat thông thường. Trong bài này, bạn sẽ tính QPS nhịp tim (heartbeat), bão đang gõ và fan-out nhóm lớn bằng con số; chạy thật trên <strong>Redis 8.2.2</strong> mô hình presence đa thiết bị bằng <code>HEXPIRE</code>, typing tự hết hạn và <strong>Gom lô theo Gateway (Gateway-Coalesced kiểu Manifold)</strong>; hiểu vật lý đằng sau <strong>giới hạn thành viên (member cap)</strong>; và tự tay chạy mã hoá thật <strong>X25519 + HKDF-SHA256 + AES-256-GCM</strong> cho chat 1-1 lẫn <strong>Sender Keys</strong> cho nhóm chat bằng <code>node:crypto</code>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Socket.IO — 4.1 Presence ngây thơ: io.emit và vì sao O(N²)</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">Socket.IO — 4.3 Nhiều tab: một user, nhiều socket</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-4-typing">Socket.IO — 4.4 Typing indicator: cost mỗi phím gõ</a> và <a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Redis — 5.4 HEXPIRE: TTL cho từng trường</a>: vì sao phát tán presence cho toàn bộ kết nối biến đợt nối lại thành cơn bão <code>O(N²)</code>, một người dùng mở nhiều tab tạo nhiều socket ra sao, vì sao bắn sự kiện theo từng phím gõ làm ngập mạng, và cú pháp cơ bản của <code>HEXPIRE</code>. Bài này <strong>không</strong> lặp lại các đoạn mã hay phép đo Socket.IO một máy đó — thay vào đó, ta đi thẳng vào <strong>thiết kế hệ thống phân tán ở quy mô lớn</strong>: ước lượng cụm Redis Presence (RAM vs. QPS CPU), chống nhấp nháy đa thiết bị không sai trạng thái, đăng ký lười theo khung nhìn (Lazy Viewport), gom lô fan-out nhóm lớn theo gateway, vật lý giới hạn thành viên theo tầng và các đánh đổi hệ thống của mã hoá đầu-cuối (E2EE).</p></div>

<p>Bài này hoàn thiện bốn mảnh ghép kiến trúc cốt lõi của Chương 7, nối tiếp <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">Bài 6.1 (Quyết định fan-out)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Bài 6.4 (Hệ thông báo)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1–7.3</a>. Ngay sau đây, bạn sẽ ghép cả bốn bài chat vào một bài thực hành tổng hợp ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-5-lab">Bài 7.5 (Lab Chương 7)</a>. Phần toán mật mã chuyên sâu, cơ chế bên trong của AEAD / AES-GCM và chi tiết thuật toán Double Ratchet của giao thức Signal sẽ được học kỹ ở khoá <a href="/courses/applied-cryptography">Mật mã ứng dụng (Applied Cryptography)</a>.</p>

<h3>1. Vì sao trạng thái online, đang gõ và nhóm cực lớn làm vỡ đường ống chat cốt lõi: tín hiệu phù du vs. tin nhắn bền vững</h3>

<p>Một lỗi kinh điển của người mới thiết kế chat là đẩy <em>mọi</em> sự kiện thời gian thực — tin nhắn chat, tín hiệu &quot;Đang online&quot;, dòng &quot;Đang gõ…&quot;, và phát tán nhóm 10.000 người — đi qua cùng một đường ống ghi bền vững. Thực tế, đặc tính kỹ thuật của chúng gần như trái ngược nhau hoàn toàn:</p>

<ul>
  <li><strong>Tin nhắn chat (Bền vững &amp; Có thứ tự — Durable &amp; Ordered):</strong> Tuyệt đối không được mất, phải giữ thứ tự <code>seq</code>, phải sống sót qua restart trên đĩa NVMe/R2, và chịu được gửi lại bằng idempotency key.</li>
  <li><strong>Presence &amp; Typing (Phù du &amp; Cắt bỏ được — Ephemeral &amp; Sheddable):</strong> Giá trị rơi về 0 chỉ sau vài giây. Chẳng ai cần biết &quot;45 giây trước An đang gõ&quot;. Lưu trạng thái đang gõ vào PostgreSQL hay đẩy nhịp tim online qua Kafka chỉ đốt IOPS đĩa và biến chi tiết trang trí giao diện thành điểm làm sập hệ thống. Khi hệ quá tải, presence và typing phải là hai thứ được <strong>xả bỏ (load shedding)</strong> đầu tiên để giữ việc gửi/nhận tin nhắn sống 100%.</li>
  <li><strong>Nhóm lớn (Khuếch đại fan-out — Fan-out Amplification):</strong> Một tin chat 1-1 tạo <code>1</code> lượt giao. Một tin nhắn — hoặc tệ hơn, một cú gõ phím — trong nhóm <code>10.000</code> thành viên nhân bản ra hàng nghìn socket, hàng chục gateway, hàng nghìn thông báo đẩy (push notification), và (nếu bật E2EE) hàng nghìn gói khoá mật mã.</li>
</ul>

<p><strong>Bốn liên tưởng đời thường để nắm chắc cơ chế ngay từ đầu:</strong></p>
<ul>
  <li><strong>Heartbeat + TTL (Nhịp tim + Thời gian sống) = Bảo vệ trực đêm quẹt thẻ NFC mỗi 30 giây:</strong> Bảo vệ ngất xỉu thì không viết đơn xin nghỉ được — mạng di động mất sóng trong thang máy cũng không gửi gói TCP <code>FIN</code> chào tạm biệt. Thay vì chờ tin báo rời đi, bảo vệ quẹt thẻ mỗi 30 giây; nếu phòng trực không thấy quẹt trong 90 giây (<code>TTL = 3× heartbeat</code>), hệ thống tự động đánh dấu vị trí đang trống.</li>
  <li><strong>Typing indicator (Chỉ báo đang gõ) = Đèn xi-nhan xe máy:</strong> Nháy lên vài giây lúc chuẩn bị rẽ rồi tự tắt, không ai chép lịch sử bật xi-nhan vào sổ kế toán.</li>
  <li><strong>Gateway-Coalesced Fan-out (Gom lô fan-out theo gateway) = Một xe tải chở 100 kiện hàng tới sảnh ký túc xá thay vì 100 xe máy chạy từ kho:</strong> Nếu 100 sinh viên trong cùng nhóm chat đang ở chung toà ký túc xá A (cùng nối vào <code>gw-3</code>), chạy 100 chuyến xe riêng từ kho trung tâm là lãng phí 99 chuyến. Đóng <strong>1</strong> thùng duy nhất chứa nội dung tin + danh sách 100 mã kết nối gửi tới <code>gw-3</code>, rồi sảnh tự phát cục bộ trong RAM.</li>
  <li><strong>Mã hoá đầu-cuối (E2EE) = Vali thép khoá mật mã gửi qua đơn vị vận chuyển:</strong> TLS bảo vệ chiếc xe tải chở thư trên cao tốc, nhưng bưu điện vẫn có thể mở phong bì đọc thư tại trung tâm phân loại. Với E2EE, An khoá thư trong vali thép mà chỉ Cường giữ chìa. Máy chủ chat (đơn vị vận chuyển) vẫn nhìn thấy nhãn địa chỉ dán ngoài vỏ (<strong>metadata</strong> — siêu dữ liệu: ai gửi ai, lúc mấy giờ, hộp nặng bao nhiêu byte), nhưng mù hoàn toàn với từng chữ bên trong.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Biên &amp; Gateway WebSocket (68 nút)</span><span class="lz-v">Giữ kết nối socket dài hạn, theo dõi <strong>danh sách bạn đang hiện trên màn hình (active viewport subscription)</strong> (~15 người), bung lô tin nhóm cục bộ trong RAM, và xả bỏ typing/presence đầu tiên khi quá tải.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Mặt phẳng Presence &amp; Typing phù du (Cụm Redis)</span><span class="lz-v">Trạng thái chỉ nằm trên RAM kèm TTL nghiêm ngặt: Hash đa thiết bị (<code>HEXPIRE</code>), mốc <code>last_seen</code> (lần cuối hoạt động), và khoá typing tự xoá kèm cổng chặn spam (<code>SET ... NX PX</code>). Tuyệt đối không ghi CSDL quan hệ trên đường nóng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Mặt phẳng Fan-out nhóm &amp; Thành viên</span><span class="lz-v">Nhóm nhỏ (<code>&lt;= 100</code>) phát từng người; nhóm vừa/lớn chuyển sang <strong>Gom lô theo Gateway (kiểu Manifold)</strong> và đăng ký kênh cho người đang mở phòng; áp trần giới hạn thành viên và tắt tính năng theo tầng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Lưu trữ bền vững &amp; Danh bạ khoá công khai E2EE</span><span class="lz-v">Lưu tin nhắn có thứ tự (hoặc gói bản mã E2EE mờ đục <code>{ iv, ciphertext, authTag, aad }</code>) trên NVMe + R2 cùng các gói khoá công khai Pre-Key Bundle; máy chủ không bao giờ giữ khoá bí mật giải mã.</span></div>
</div>

<div class="note-ct"><p><strong>Liên hệ dự án thật (<code>cuongthai.com</code> &amp; CT Work):</strong> Bạn đã có sẵn một cơ chế <strong>heartbeat + TTL</strong> chạy ngoài đời thật ngay trong chính <code>cuongthai.com</code>! Ở <strong>CT Work</strong> (công cụ quản lý dự án trong <code>cuongthai.com</code>), các agent AI tham gia dự án nhận việc bằng <strong>lease</strong> (thuê việc có thời hạn) và phải định kỳ gửi <strong>heartbeat</strong>; một bộ quét nền chạy mỗi <strong>60 giây</strong> — hễ lease hết hạn không thấy heartbeat là hệ thống tự gắn cờ <code>Blocked</code> và báo cho người phụ trách. Trạng thái online của chat dùng đúng nguyên lý lease đó, chỉ rút nhịp về đồng hồ TTL trên RAM Redis (vd heartbeat 30 s / TTL 90 s) thay vì quét bảng CSDL mỗi 60 giây, nhờ vậy chiếc VPS <strong>6 GB RAM</strong> duy nhất không bao giờ nghẽn vì chấm xanh online.</p></div>

<h3>2. Con số trước: QPS nhịp tim, bão đang gõ, vật lý fan-out nhóm và toán E2EE</h3>

<p>Đừng chọn chu kỳ heartbeat, ngưỡng tắt typing hay giới hạn thành viên nhóm bằng cảm tính. Demo 1 (<code>chay/sysd-7-4-presence-nhom/01-uoc-luong-presence-typing-nhom.mjs</code>) mô hình hoá <strong>LabFlow Chat</strong> ở đúng quy mô nối tiếp từ Bài 7.1–7.3 (<code>2.000.000</code> người đang online × <code>1,4</code> thiết bị = <code>2.800.000</code> kết nối sống trên <code>68</code> gateway), tính thẳng RAM vs. QPS CPU của Redis Presence, cước băng thông ra (egress), bão đang gõ, mức giảm khi gom lô theo gateway và dung lượng xoay khoá E2EE. Mọi giả định đều ghi đè được qua biến môi trường:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-4-presence-nhom/01-uoc-luong-presence-typing-nhom.mjs (trích: giả định &amp; chọn shard Redis theo CPU vs RAM)</span>
const CONCURRENT_USERS = Number(process.env.CONCURRENT_USERS ?? 2_000_000);
const DEVICES_PER_USER = Number(process.env.DEVICES_PER_USER ?? 1.4);
const NUM_GATEWAYS = Number(process.env.NUM_GATEWAYS ?? 68);
const AVG_FRIENDS = Number(process.env.AVG_FRIENDS ?? 200);
const VIEWPORT_PEERS = Number(process.env.VIEWPORT_PEERS ?? 15);
const PRESENCE_FLIPS_PER_MIN = Number(process.env.PRESENCE_FLIPS_PER_MIN ?? 200_000);
const REDIS_BYTES_PER_DEVICE = Number(process.env.REDIS_BYTES_PER_DEVICE ?? 140);
const TYPING_CAP_MEMBERS = Number(process.env.TYPING_CAP_MEMBERS ?? 100);

const totalConns = Math.round(CONCURRENT_USERS * DEVICES_PER_USER);
const rawPresenceGiB = (totalConns * REDIS_BYTES_PER_DEVICE) / 1024 ** 3;
const ramShards = Math.max(1, Math.ceil((rawPresenceGiB * 2.5) / 16));
const qpsShards = Math.max(1, Math.ceil((totalConns / 30) / 40_000)); <span class="tok-comment">// 40k heartbeat/s/shard (~80k-120k lệnh Redis/s/shard) vượt xa trần RAM!</span></code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — mọi tham số đầu vào ở Phần A–D là giả định ước lượng công khai để bạn tự thay số và chạy lại):</p>

<div class="out">=== PHAN A: PRESENCE HEARTBEAT QPS, RAM REDIS &amp; FAN-OUT ===
Gia dinh: 2,000,000 user online x 1.4 thiet bi = 2,800,000 ket noi | 68 gateway
  Flips/phut: 200,000 | Ban be TB: 200 | Hien tren man hinh (viewport): 15
Chu ky Heartbeat | TTL (grace 3x) | Heartbeat/s | Lenh Redis/s (2-3 lenh/HB) | Phat hien offline cham nhat
-----------------+----------------+-------------+----------------------------+----------------------------
10 s             | 30 s           |     280,000 |            560,000-840,000 | 30 s
30 s             | 90 s           |      93,333 |            186,667-280,000 | 90 s
60 s             | 150 s          |      46,667 |             93,333-140,000 | 150 s
  - RAM Presence Redis (140 B/thiet bi): 0.37 GiB tho -&gt; 0.91 GiB (he so 2.5x, can 1 shard RAM)
  - Tai ghi Heartbeat 30s (93,333 heartbeat/s = 186,667-280,000 lenh Redis/s | 40,000 heartbeat/s/shard ~80k-120k lenh/s): can 3 shard CPU -&gt; chon 3 shard = 6 node (co HA replica)
  - Push tat ca 200 ban:          666,667 goi/s (512.0 Mbps)
  - Lazy Viewport (15 nguoi):    50,000 goi/s (38.4 Mbps) -&gt; giam 13.3x!

=== PHAN B: BAO TYPING INDICATOR (MOI PHIM GO vs THROTTLE + CAT NGUONG) ===
Gia dinh: 5 phim/giay khong throttle | Client throttle 1 goi / 3 giay | Tat typing khi nhom &gt; 100 thanh vien
Co nhom (M) | Nguoi dang go | Khong throttle (goi/s) | Co throttle + cat nguong (goi/s) | Giam
------------+---------------+------------------------+----------------------------------+----------
          2 |             1 |                      5 |                              0.3 | 15.0x
         50 |             3 |                    735 |                             49.0 | 15.0x
        500 |            10 |                 24,950 |                              0.0 | TAT (100%)
      5,000 |            25 |                624,875 |                              0.0 | TAT (100%)

=== PHAN C: FAN-OUT NHOM LON &amp; VAT LY GIOI HAN THANH VIEN (68 GATEWAY) ===
Gia dinh: ti le online trong nhom = 25% | E2EE tin = 512 B | Goi boc Sender Key = 128 B
Co nhom (M) | Online | Pub/Sub tung user | Gom theo Gateway (Manifold) | Giam lien-GW | E2EE 1-1 upload | SenderKey rekey (1 sender)
------------+--------+-------------------+-----------------------------+--------------+-----------------+---------------------------
         10 |      3 |                 3 |                           3 |         1.0x |         4.5 KiB |         1.1 KiB (9 goi)
        100 |     25 |                25 |                          25 |         1.0x |        49.5 KiB |        12.4 KiB (99 goi)
      1,000 |    250 |               250 |                          68 |         3.7x |       499.5 KiB |       124.9 KiB (999 goi)
     10,000 |  2,500 |             2,500 |                          68 |        36.8x |     4,999.5 KiB |     1,249.9 KiB (9,999 goi)
    100,000 | 25,000 |            25,000 |                          68 |       367.6x |    49,999.5 KiB |    12,499.9 KiB (99,999 goi)
  (Luu y: cot SenderKey rekey la chi phi cho 1 sender; voi S sender hoat dong, tong la S x (M - 1), toi da O(M^2))

=== PHAN D: CHI PHI UOC LUONG HANG THANG RIENG TANG PRESENCE (30 NGAY) ===
  - Redis Presence Cluster (6 node x $120):        $720/thang
  - Egress Push tat ca ban (165,888 GB/thang):       $13,271/thang -&gt; TONG $13,991/thang
  - Egress Lazy Viewport (12,442 GB/thang):         $995/thang -&gt; TONG $1,715/thang
=&gt; Chuyen sang Lazy Viewport tiet kiem $12,276/thang (rieng egress Presence giam 13.3x)!</div>

<div class="callout warn"><p><strong>Đọc giả định một cách trung thực — bốn con số thay đổi hẳn cách bạn thiết kế:</strong> Mọi đơn giá và hệ số ở Demo 1 (<code>140 B</code>/thiết bị, ngưỡng an toàn <code>40.000</code> <strong>heartbeat/giây/shard Redis</strong> — tương đương <strong><code>~80.000–120.000</code> lệnh Redis pipeline/giây/shard</strong> vì mỗi heartbeat chạy 2–3 lệnh, <code>$120</code>/nút Redis 16 GiB, <code>$0,08/GB</code> egress, tỉ lệ online đồng thời <code>25%</code> trong nhóm) đều là giả định mô hình hoá minh bạch. Dù bảng giá nhà cung cấp của bạn có chênh lệch, bốn quy luật kiến trúc sau vẫn giữ nguyên:</p>
<ol>
  <li><strong>Redis Presence bị nghẽn bởi CPU, KHÔNG phải RAM (và chia shard chỉ có tác dụng nếu không tạo hot key chung!):</strong> Lưu <code>2,8 triệu</code> lease thiết bị chỉ tốn <code>0,37 GiB</code> thô (<code>0,91 GiB</code> có dự phòng <code>2,5×</code> — lọt gọn trong đúng <strong>1 shard</strong> RAM). Thế nhưng ở chu kỳ heartbeat <code>30 giây</code>, riêng việc gia hạn đẻ ra <strong><code>93.333</code> heartbeat/giây</strong> — thực tế là <strong><code>~187.000–280.000</code> lệnh Redis/giây</strong> (mỗi heartbeat là pipeline 2–3 lệnh: <code>HSET</code> + <code>HEXPIRE</code>, cộng tuỳ chọn cập nhật <code>last_seen</code>), buộc phải chia <strong>3 shard Redis (6 nút gồm replica dự phòng)</strong> hoàn toàn vì giới hạn CPU (ngưỡng <code>40.000</code> heartbeat/s ≈ <code>~80k–120k</code> lệnh/s mỗi shard)! Nếu rút heartbeat xuống <code>10 giây</code>, tải nhảy vọt gấp 3 lên <code>280.000</code> heartbeat/s (<code>560k–840k</code> lệnh/s) trong khi trải nghiệm người dùng gần như không khác gì.</li>
  <li><strong>Đẩy presence cho toàn bộ bạn bè âm thầm đốt <code>$13.271/tháng</code> tiền băng thông ra:</strong> Bắn mỗi lần đổi trạng thái tới cả <code>200</code> người bạn sinh ra <code>666.667</code> gói/giây (<code>512 Mbps</code>). Chỉ đăng ký nghe <strong><code>15</code> người đang hiện trên màn hình (Lazy Viewport)</strong> kéo tải xuống còn <code>50.000</code> gói/giây và tiết kiệm ngay <strong><code>$12.276/tháng</code></strong> (giảm <code>13,3×</code> cước egress)!</li>
  <li><strong>Typing indicator không chặn là đòn tự DDoS chính mình:</strong> Chỉ cần <code>25</code> sinh viên cùng gõ trong nhóm thông báo <code>5.000</code> người là đẻ ra <strong><code>624.875</code> khung/giây</strong> — gấp hơn 6 lần đỉnh tin nhắn chat thật của cả nền tảng!</li>
  <li><strong>Vật lý nhóm lớn ép buộc phải có giới hạn thành viên:</strong> Ở nhóm <code>100.000</code> người, Pub/Sub từng người bắn <code>25.000</code> khung liên-gateway chỉ cho 1 câu &quot;Chào cả lớp&quot; — Gom lô theo Gateway kẹp trần cứng ở đúng <code>68</code> khung (giảm <code>367,6×</code>!). Trong khi đó, E2EE từng cặp 1-1 sẽ ép điện thoại sinh viên tải lên <code>99.999 × 512 B = 49.999,5 KiB</code> (gần <strong><code>50 MB</code></strong>) chỉ để gửi 1 tin nhắn chữ 512 byte; còn ngay cả với Sender Keys, <em>mỗi người gửi đang hoạt động</em> cũng phải bắn <strong><code>99.999</code> gói đổi khoá</strong> mỗi khi có 1 người rời nhóm (với <code>S</code> người gửi cùng nhắn, tổng là <code>S × 99.999</code> gói — lên tới <code>O(M²)</code>)!</li>
</ol></div>

<h3>3. Trạng thái online và đang gõ ở quy mô lớn: Heartbeat + TTL, HEXPIRE đa thiết bị, Lazy Viewport và chặn spam phù du</h3>

<p>Vì sao không thể chỉ nghe sự kiện <code>connect</code> và <code>disconnect</code> của WebSocket để bật/tắt chấm xanh online? Bởi mạng di động chết trong im lặng. Khi sinh viên bước vào thang máy hoặc bật Chế độ máy bay, điện thoại không hề gửi gói TCP <code>FIN</code> — máy chủ cứ tưởng socket vẫn sống cho tới lúc hết giờ chờ (timeout). Ngược lại, nếu điện thoại chuyển từ Wi-Fi trường sang 4G mất 2 giây mà máy chủ lập tức bắn <code>OFFLINE → ONLINE</code>, chấm xanh của người đó sẽ nhấp nháy liên tục trên màn hình bạn bè (hiện tượng <strong>flapping</strong> — giật trạng thái). Và nếu sinh viên đó đang mở LabFlow song song trên cả MacBook lẫn iPhone, mất sóng iPhone tuyệt đối <strong>không</strong> được phép báo người đó Offline!</p>

<p>Các hệ thống chạy thật giải quyết trọn vẹn cả ba lỗi này bằng bộ ba <strong>Heartbeat theo Lease + TTL riêng từng thiết bị + Đăng ký lười theo Khung nhìn (Lazy Viewport)</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Heartbeat</span><span class="lz-t">Gia hạn định kỳ (30 s + Jitter)</span><span class="lz-d">Mỗi client đang mở gửi nhịp tim gọn nhẹ mỗi <code>30 s ± 5 s</code> (có rắc nhiễu <strong>jitter</strong> để tránh cả triệu máy gửi cùng giây — hoặc gộp luôn vào khung WebSocket Ping/Pong ở gateway để không tốn thêm khung ứng dụng).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · TTL từng thiết bị</span><span class="lz-t">Redis Hash chia đều + <code>HEXPIRE</code> (Grace 90 s)</span><span class="lz-d">Dịch vụ presence gửi pipeline <strong>2–3 lệnh Redis</strong> cho mỗi heartbeat: <code>HSET presence:u:{uid} {deviceId} {now}</code> và <code>HEXPIRE</code> (<strong>TTL 90 giây cho riêng trường thiết bị đó</strong>, <code>3×</code> nhịp tim = chịu được rớt 2 nhịp hoặc chuyển Wi-Fi↔4G mà không nhấp nháy). Đặt <code>last_seen</code> tách theo từng user <code>presence:ls:{uid}</code> (cùng hash tag <code>{uid}</code> để Redis Cluster băm đều trên cả 3 shard — <em>tuyệt đối không</em> dồn vào 1 hash chung!), và ở production chỉ ghi <code>last_seen</code> khi chuyển <code>OFFLINE</code> hoặc gộp/kìm vài phút 1 lần để rút mỗi heartbeat từ 3 lệnh xuống còn 2 lệnh.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Gộp đa thiết bị</span><span class="lz-t">Online khi <code>HKEYS</code> / <code>HGETALL</code> khác rỗng</span><span class="lz-d">Nếu <code>phone_ios</code> hết hạn TTL trong thang máy trong khi <code>laptop_mac</code> vẫn còn hạn, <code>HKEYS presence:u:{uid}</code> (hoặc <code>HGETALL</code>) vẫn trả về <code>[laptop_mac]</code> → trạng thái giữ nguyên <code>ONLINE</code> với 0 lần báo <code>OFFLINE</code> giả. <strong>Đừng dựa vào <code>HLEN &gt; 0</code>:</strong> vì Redis dọn trường Hash hết hạn theo cơ chế dọn lười (lazy expiration), <code>HLEN</code> có thể vẫn đếm cả trường đã hết hạn chưa kịp xoá! Chỉ khi thiết bị sống <em>cuối cùng</em> hết TTL mới chuyển sang <code>OFFLINE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Lazy Viewport</span><span class="lz-t">Ảnh chụp ban đầu + Nghe đúng màn hình</span><span class="lz-d">Vừa mở tab chat, client lấy 1 ảnh chụp trạng thái (snapshot) cho đúng <code>~15</code> người đang hiện trên màn hình (bằng pipeline <code>HKEYS</code>/<code>HGETALL</code> + <code>GET presence:ls:{uid}</code>, hoặc <code>HEXISTS</code>/<code>HTTL</code> cho từng thiết bị cụ thể), rồi chỉ đăng ký nhận thay đổi delta trực tiếp của đúng cửa sổ 15 người đó — cuộn đi chỗ khác hoặc ẩn tab thì huỷ đăng ký ngay.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Typing phù du</span><span class="lz-t">Cổng chặn spam + TTL tự dọn</span><span class="lz-d">Client tự kìm tối đa 1 gói đang gõ mỗi <code>3 s</code>; server chặn cứng thêm một vòng bằng khoá Redis nguyên tử (<code>SET typing:gate:{ch}:{u} 1 NX PX 3000</code>) và ghi <code>typing:{ch}:{u}</code> kèm <code>PX 5000</code>. Nếu người dùng tắt ngang tab mà không gửi <code>typing:stop</code>, chữ &quot;đang gõ…&quot; tự biến mất sau vài giây.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Mô hình phát Presence</th>
      <th>Băng thông ở 2M online (200k đổi/phút)</th>
      <th>Độ tươi</th>
      <th>Bẫy ẩn</th>
      <th>Khi nào nên chọn?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Push cho toàn bộ bạn bè</strong> (<code>~200</code> người)</td>
      <td><code>666.667</code> gói/s (<code>512 Mbps</code>, <code>$13.271/tháng</code>)</td>
      <td>Tức thì</td>
      <td>Lãng phí &gt;90% gói cho tab chạy nền và người đã cuộn khuất; bung mạnh với tài khoản có 5.000 bạn.</td>
      <td>Ứng dụng nhỏ (&lt;50k online) với danh sách bạn bè ít.</td>
    </tr>
    <tr>
      <td><strong>Client hỏi định kỳ (Polling)</strong> mỗi 30 s</td>
      <td>QPS đều đặn, không cần giữ bảng đăng ký</td>
      <td>Trễ tối đa 30 s</td>
      <td>Tốn request ngay cả khi không ai đổi trạng thái; vẫn bắt buộc gom lô (1 request hỏi 15 ID, không hỏi lẻ 15 lần).</td>
      <td>Giao diện không cần tức thì (trang hồ sơ &quot;Hoạt động 5 phút trước&quot;, bảng quản trị).</td>
    </tr>
    <tr>
      <td><strong>Lazy Viewport Subscription + Snapshot</strong> (kiểu Slack / Discord)</td>
      <td><code>50.000</code> gói/s (<code>38,4 Mbps</code>, <code>$995/tháng</code> — <strong>giảm 13,3×</strong>)</td>
      <td>Tức thì cho người đang nhìn thấy</td>
      <td>Gateway / Presence Server phải giữ bảng ngược <code>watchedUserId → Set&lt;subscriberConnId&gt;</code> và dọn sạch khi cuộn/đóng tab.</td>
      <td><strong>Chuẩn production</strong> cho nền tảng chat vừa và lớn.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ghi toàn bộ <code>last_seen</code> vào MỘT hash chung <code>presence:last_seen</code>, kiểm tra online bằng <code>HLEN</code>, HOẶC dùng chung 1 khoá đơn cho mọi thiết bị.</strong> Thứ nhất, nếu mỗi heartbeat đều ghi vào một hash chung <code>presence:last_seen</code>, trên Redis Cluster đó là <strong>hot key dồn toàn bộ 93.333 heartbeat/s vào đúng 1 shard</strong> (làm vô hiệu phép tính chia 3 shard!), đồng thời tạo ra một <strong>big key 2 triệu trường</strong> — luôn tách theo user (<code>presence:ls:{uid}</code>) và lý tưởng nhất là chỉ ghi <code>last_seen</code> lúc chuyển <code>OFFLINE</code> hoặc gộp lô mỗi vài phút. Thứ hai, lệnh <code>HLEN</code> chạy <code>O(1)</code> nên có thể đếm luôn các trường <code>HEXPIRE</code> đã hết hạn nhưng chưa được Redis dọn lười — hãy đọc thiết bị sống bằng <code>HGETALL</code>/<code>HKEYS</code> (hoặc <code>HEXISTS</code>/<code>HTTL</code> cho từng thiết bị). Thứ ba, đừng dùng một khoá đơn cho cả nhiều thiết bị (<code>DEL</code> khi điện thoại mất sóng sẽ báo Offline giả khi laptop vẫn mở) và đừng chỉ tin debounce ở frontend: luôn bọc cổng chặn Redis phía server (<code>SET ... NX PX</code>) và tắt cứng typing khi <code>M &gt; 100</code>.</p></div>

<p>Bây giờ hãy chạy kiểm chứng thật cả mô hình presence đa thiết bị bằng <code>HEXPIRE</code> (tách khoá theo từng user và đọc bằng <code>HGETALL</code>) lẫn typing tự hết hạn có cổng chặn spam trên máy chủ <strong>Redis 8.2.2 thật</strong> (cổng <code>18745</code> qua <code>cong-cu/redis-tam.mjs</code>) ở Demo 2 Phần A &amp; B (<code>chay/sysd-7-4-presence-nhom/02-presence-heartbeat-va-fanout-redis.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-4-presence-nhom/02-presence-heartbeat-va-fanout-redis.mjs (trích: Phần A &amp; B chạy trên Redis 8.2.2 thật)</span>
const sendHeartbeat = async (userId, deviceId, ttlSec) =&gt; {
  const key = 'presence:u:{' + userId + '}';                 <span class="tok-comment">// hash tag {uid} băm đều trên mọi slot Redis Cluster</span>
  const userLastSeenKey = 'presence:ls:{' + userId + '}';    <span class="tok-comment">// KHÔNG dùng 1 hash chung (tránh hot key &amp; big key 2M field!)</span>
  const now = String(Date.now());
  <span class="tok-comment">// 2-3 lệnh Redis/heartbeat (ở production có thể chỉ ghi last_seen khi OFFLINE hoặc vài phút 1 lần -&gt; còn 2 lệnh)</span>
  const pipe = redis.pipeline();
  pipe.hset(key, deviceId, now);
  pipe.call('HEXPIRE', key, String(ttlSec), 'FIELDS', '1', deviceId); <span class="tok-comment">// TTL riêng cho từng thiết bị (Redis 7.4+/8.x)</span>
  pipe.set(userLastSeenKey, now, 'EX', 86_400 * 30);
  await pipe.exec();
};

const getPresence = async (userId) =&gt; {
  <span class="tok-comment">// Dùng HGETALL / HKEYS (KHÔNG dùng HLEN vì HLEN có thể đếm cả field hết hạn chưa bị dọn lười!)</span>
  const devices = await redis.hgetall('presence:u:{' + userId + '}');
  const active = Object.keys(devices);
  const lastSeen = await redis.get('presence:ls:{' + userId + '}');
  return { status: active.length &gt; 0 ? 'ONLINE' : 'OFFLINE', activeDevices: active, lastSeen };
};

<span class="tok-comment">// Phần B: cổng chặn spam phía server + khoá typing tự hết hạn (0 ghi CSDL)</span>
await redis.set(typingKey, '1', 'PX', 900);                  <span class="tok-comment">// tự dọn nếu đóng ngang tab không gửi typing:stop</span>
const allowed = await redis.set(gateKey, '1', 'PX', 600, 'NX');
if (allowed === 'OK') {
  broadcastSent++;                                           <span class="tok-comment">// phát tối đa 1 lần trong cửa sổ 600 ms</span>
}</code></pre>

<p>Output chạy thật của Demo 2 Phần A &amp; B (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2 — một lần chạy; rút TTL xuống 1–3 giây để mô phỏng nhanh chu kỳ 30–90 giây ngoài production):</p>

<div class="out">=== PHAN A: MULTI-DEVICE PRESENCE VOI REDIS HASH + HEXPIRE (REDIS 8.2.2) ===
  [T=0.0s] 2 thiet bi gui heartbeat -&gt; status=ONLINE | devices=[phone_ios, laptop_mac]
  [T=1.2s] phone_ios het TTL (mat song) -&gt; status=ONLINE | devices=[laptop_mac] (0 bao OFFLINE gia!)
  [T=2.5s] laptop_mac cung het TTL -&gt; status=OFFLINE | devices=[] | co lastSeen? true

=== PHAN B: TYPING INDICATOR (DEBOUNCE GATE + TU HET HAN KHONG CAN STOP) ===
  - So phim go: 12 -&gt; so lan phat broadcast: 2 (cat giam 83.3% khung mang, 0 ghi DB)
  - Ngay sau phim cuoi: dang go? true | Sau 1.0s dong tab khong gui stop: dang go? false (TTL tu don!)</div>

<p>Nhìn kết quả chạy thật trên Redis 8.2.2: tại mốc <code>T=1.2s</code>, Redis tự động xoá <em>duy nhất</em> trường <code>phone_ios</code> bên trong Hash mà vẫn giữ nguyên <code>laptop_mac</code> — <code>0</code> lần báo <code>OFFLINE</code> giả! Chỉ tới <code>T=2.5s</code> khi thiết bị cuối cùng hết hạn, trạng thái của <code>u_cuong</code> mới chuyển sang <code>OFFLINE</code> kèm dấu thời gian <code>lastSeen</code>. Ở Phần B, <code>12</code> phím gõ liên tiếp chỉ tạo đúng <code>2</code> khung broadcast (cắt giảm <strong><code>83,3%</code></strong> khung mạng với <code>0</code> lệnh ghi CSDL), và ngay cả khi người dùng đóng đột ngột tab trình duyệt không gửi <code>typing:stop</code>, khoá Redis <code>PX</code> vẫn tự dọn sạch trạng thái đang gõ.</p>

<p><strong>Mảnh ghép cốt lõi hay bị bỏ quên — Khi TTL hết hạn âm thầm trong Redis thì AI báo <code>OFFLINE</code> cho người đang xem?</strong> Để ý rằng Demo 2 chỉ gọi <code>getPresence()</code> theo kiểu kéo (poll) để kiểm tra, trong khi <strong>Lazy Viewport</strong> lại đẩy sự kiện thay đổi (push delta) tới người đang mở màn hình! Vì Redis xoá khoá hết hạn trong im lặng, các hệ thống production dùng một trong ba cách sau để phát sự kiện <code>OFFLINE</code>:</p>
<ol>
  <li><strong>Redis Keyspace Notification (<code>hexpired</code> trên Redis 8):</strong> Bật <code>notify-keyspace-events</code> và cho Presence Worker đăng ký kênh <code>__keyevent@0__:hexpired</code>. Hễ trường thiết bị hết hạn, worker kiểm tra <code>HKEYS presence:u:{uid}</code>; nếu rỗng thì ghi <code>presence:ls:{uid}</code> và đẩy <code>OFFLINE</code> tới các subscriber trên khung nhìn. <em>Lưu ý quan trọng:</em> Keyspace notification chạy trên <strong>Redis Pub/Sub (bắn-và-quên)</strong> — nếu worker restart hoặc rớt kết nối giây lát sẽ bị <strong>sót sự kiện</strong>, nên <strong>bắt buộc</strong> phải kèm thêm cơ chế quét bù định kỳ hoặc làm mới snapshot phía client.</li>
  <li><strong><code>ZSET</code> lưu mốc <code>expireAt</code> + Worker quét mỗi vài giây:</strong> Lưu cặp <code>(uid:deviceId, expireAtMs)</code> vào các Sorted Set chia shard. Cứ mỗi 2–5 giây, worker quét <code>ZRANGEBYSCORE key -inf now LIMIT 0 1000</code>, xác nhận chưa có heartbeat mới gia hạn, rồi phát <code>OFFLINE</code> khi thiết bị sống cuối cùng rời đi. Cách này không mất sự kiện khi worker khởi động lại vì hàng đợi hết hạn nằm bền trong Redis.</li>
  <li><strong>Gateway tự phát hiện khi socket đóng:</strong> Vì WebSocket gateway vốn đang giữ kết nối TCP trực tiếp (và chạy Ping/Pong keepalive), ngay khi socket đóng sạch hoặc hết giờ chờ keepalive, gateway chủ động báo cho Presence Server — không cần chờ Redis bắn sự kiện hết hạn.</li>
</ol>
<p><strong>Độ trễ phát hiện <code>OFFLINE</code> tối đa và việc debounce <code>OFFLINE</code>:</strong> Với mô hình thuần Heartbeat + TTL, <strong>độ trễ phát hiện <code>OFFLINE</code> chậm nhất đúng bằng TTL</strong> (vd <code>90 s</code> với heartbeat <code>30 s</code> và hệ số dự phòng <code>3×</code> — cộng thêm tối đa 1 nhịp quét nếu dùng worker <code>ZSET</code>). Ngược lại, ngay cả khi gateway thấy socket đóng tức thì (Cách 3), <strong>đừng bắn <code>OFFLINE</code> ngay lập tức</strong>: hãy bật <strong>debounce <code>OFFLINE</code></strong> (trì hoãn một khoảng ân hạn <code>10–30 s</code>) để người dùng F5 tải lại trang hay chuyển mạng Wi-Fi↔4G nối lại êm ái mà không làm chấm xanh nhấp nháy.</p>

<h3>4. Fan-out cho nhóm lớn và giới hạn thành viên: từ phát từng người sang Gom lô theo Gateway (Manifold) và phân tầng giới hạn</h3>

<p>Giờ ta chuyển từ chat 1-1 sang nhóm chat. Nhớ lại <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a>: để giao tin cho một người dùng đang online, Chat API tra gateway đích trong bảng phiên <strong>Session Registry</strong> rồi publish vào kênh <code>gw:{gwId}</code>. Với nhóm đồ án SWP391 gồm 5 sinh viên, cách đó chạy cực êm — tra 4 người, bắn 4 khung. Nhưng chuyện gì xảy ra khi một CLB sinh viên phình lên <code>10.000</code> thành viên?</p>

<p>Nhìn lại bảng Demo 1 Phần C: với <code>2.500</code> thành viên đang online rải đều trên <code>68</code> gateway, kiểu <strong>Fan-out từng người (Per-User Publish)</strong> phải tra Session Registry <code>2.500</code> lần và bắn <strong><code>2.500</code> khung Pub/Sub liên-gateway riêng lẻ</strong> chỉ cho <em>một</em> tin nhắn &quot;Chào buổi sáng!&quot; — dù ~37 người trong số đó đang ngồi chung trên đúng một máy chủ <code>gw-4</code>! Nặng hơn nữa, nếu giảng viên đăng thông báo vào kênh <code>100.000</code> sinh viên (<code>25.000</code> người đang online), phát từng người sẽ dội <code>25.000</code> khung liên-gateway cho mỗi tin nhắn, làm bão hoà đường bus nội bộ và CPU ngay lập tức.</p>

<p>Các nền tảng chat lớn ngoài đời — điển hình là thư viện <strong>Manifold</strong> gom lô fan-out liên node của Discord (blog kỹ thuật chính thức tháng 7/2017) và kiến trúc tách <strong>Channel Servers (CS)</strong> phân vùng khỏi <strong>Gateway Servers (GS)</strong> của Slack (blog <em>Real-time Messaging</em> tháng 4/2023) — phá vỡ bức tường này bằng cách đổi chiến lược theo từng cỡ nhóm:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tầng 1 · Nhóm nhỏ (2–100)</span><span class="lz-t">Fan-out từng người + Đủ tính năng</span><span class="lz-d">Chat API đọc danh sách thành viên đã cache, tra gateway trong Session Registry, đẩy tin sống + thông báo đẩy (Push) cho người offline, bật đủ chỉ báo đang gõ và avatar &quot;Đã xem bởi&quot;.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 2 · Nhóm vừa (100–1.000)</span><span class="lz-t">Gom lô theo Gateway (kiểu Manifold)</span><span class="lz-d">Gom danh sách người nhận theo mã gateway đích trước khi gửi: thay vì bắn <code>N</code> khung, chỉ bắn <strong>tối đa 1 khung cho mỗi gateway</strong> (<code>&lt;= 68</code> khung tổng) mang theo <code>{ msg, targets: [connIds...] }</code>; mỗi gateway chỉ tuần tự hoá (serialize) 1 lần rồi bung cục bộ trong RAM. Tắt typing và &quot;Đã xem từng người&quot;.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 3 · Cộng đồng lớn (1.000–10.000)</span><span class="lz-t">Pub/Sub theo Kênh + Danh sách lười</span><span class="lz-d">Bỏ bước tra từng thành viên lúc ghi! Gateway chỉ đăng ký nghe <strong>kênh (channel topic)</strong> khi có ít nhất 1 người cục bộ đang mở phòng đó (active viewer). Danh sách thành viên phân trang lười theo phần nhìn thấy (như cấu trúc <code>SortedSet</code> viết bằng Rust qua <strong>Rustler</strong> của Discord năm 2019) và chỉ bắn Push khi có <code>@mention</code> trực tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 4 · Kênh phát thanh (100.000+)</span><span class="lz-t">Thiên đọc / Kéo khi mở + Gộp truy vấn</span><span class="lz-d">Chỉ quản trị viên được đăng; đẩy trực tiếp tới người đang mở kênh qua cây fan-out; người không mở thì kéo tin mới lúc mở app qua lớp đọc phân mảnh <code>(channel_id, bucket)</code> có Request Coalescing (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a>). Không danh sách online, không biên nhận đã xem, không E2EE.</span></div>
</div>

<p><strong>Vì sao mọi ứng dụng chat lớn đều đặt Giới hạn thành viên (Member Cap) rất chặt — và tách riêng &quot;Nhóm chat&quot; với &quot;Kênh / Cộng đồng&quot;?</strong> Quản lý sản phẩm rất hay hỏi: <em>&quot;Sao không nâng giới hạn nhóm từ 500 lên 50.000 người luôn cho tiện?&quot;</em> Vì tăng <code>M</code> lên 100 lần không chỉ là thêm 100 lần dòng dữ liệu — nó đâm xuyên <strong>năm bức tường vật lý</strong> cùng một lúc:</p>

<table>
  <thead>
    <tr>
      <th>Tính năng / Bức tường</th>
      <th>Nhóm nhỏ (<code>&lt;= 100</code>)</th>
      <th>Nhóm vừa (<code>100–1.000</code>)</th>
      <th>Cộng đồng lớn (<code>1.000–10.000</code>)</th>
      <th>Kênh phát thanh (<code>100.000+</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Định tuyến giao tin</strong></td>
      <td>Từng người qua Session Registry</td>
      <td>Gom lô theo Gateway (<code>&lt;= G</code> khung)</td>
      <td>Channel Pub/Sub cho người đang mở</td>
      <td>Cây fan-out + Kéo khi mở + Coalescing</td>
    </tr>
    <tr>
      <td><strong>Chỉ báo đang gõ (Typing)</strong></td>
      <td>BẬT (kìm 1 gói / 3 s)</td>
      <td><strong>TẮT</strong> (tránh bão 24k+ khung/s)</td>
      <td><strong>TẮT</strong></td>
      <td><strong>TẮT</strong></td>
    </tr>
    <tr>
      <td><strong>Biên nhận &quot;Đã xem bởi&quot;</strong></td>
      <td>Hiện avatar từng người</td>
      <td><strong>TẮT</strong> (chỉ giữ chấm chưa đọc)</td>
      <td><strong>TẮT</strong> (chỉ hiện badge/mention)</td>
      <td>Đếm lượt xem gần đúng (HyperLogLog / gom lô)</td>
    </tr>
    <tr>
      <td><strong>Danh sách người đang Online</strong></td>
      <td>Đầy đủ thành viên</td>
      <td>Tổng số online + Lazy Viewport</td>
      <td>Tổng số online + phân trang lát cắt hiển thị</td>
      <td>Chỉ hiện tổng số người theo dõi</td>
    </tr>
    <tr>
      <td><strong>Thông báo đẩy (Push)</strong></td>
      <td>Mọi người chưa tắt chuông</td>
      <td>Mention + gom lô theo tuỳ chọn</td>
      <td>Chỉ <code>@mention</code> trực tiếp (có rate limit)</td>
      <td>Hàng đợi gom lô chiến dịch (<a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Bài 6.4</a>)</td>
    </tr>
    <tr>
      <td><strong>Hỗ trợ E2EE</strong></td>
      <td>Sender Keys (xoay khoá nhanh)</td>
      <td>Cận trên của Sender Keys (~256–1.024; vd WhatsApp ~1.024 vì chi phí xoay khoá là <code>O(M × S)</code>, lên tới <code>O(M²)</code>)</td>
      <td>Bất khả thi với Sender Keys thô (cần giao thức cây <code>O(log M)</code> hoặc mã hoá phía server)</td>
      <td><strong>TẮT</strong> (kênh công khai / mã hoá phía server)</td>
    </tr>
  </tbody>
</table>

<p>Hãy chứng minh ngay hiệu quả của <strong>Gom lô theo Gateway (Gateway-Coalesced Batch)</strong> trên máy chủ <strong>Redis 8.2.2 thật</strong> ở Demo 2 Phần C (<code>chay/sysd-7-4-presence-nhom/02-presence-heartbeat-va-fanout-redis.mjs</code>): <code>600</code> thành viên online chia trên <code>6</code> gateway đang mở <code>SUBSCRIBE</code> thật, nhận <code>50</code> tin nhắn nhóm (tổng <code>30.000</code> lượt giao tới thành viên):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-4-presence-nhom/02-presence-heartbeat-va-fanout-redis.mjs (trích: Phần C Gom lô theo Gateway)</span>
<span class="tok-comment">// Chế độ 2: Gom danh sách người nhận theo gateway đích -&gt; chỉ bắn tối đa 1 khung Redis cho mỗi gateway!</span>
for (let m = 0; m &lt; NUM_GROUP_MSGS; m++) {
  const pipe = redis.pipeline();
  for (let g = 0; g &lt; NUM_GATEWAYS; g++) {
    const targets = gwToMembers[g];
    if (targets.length === 0) continue;
    pipe.publish(
      'gw:batch:' + g,
      JSON.stringify({ mid: m, targets, body: 'Chao ca lop LabFlow!' })
    );
  }
  await pipe.exec();
}</code></pre>

<p>Output chạy thật của Demo 2 Phần C (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2 — một lần chạy):</p>

<div class="out">=== PHAN C: FAN-OUT NHOM LON TREN REDIS PUB/SUB THAT (600 thanh vien online / 6 gateway / 50 tin) ===
  1) Per-User Publish:          30,000 khung Redis | giao 30,000 luot | 107.3 ms
  2) Gateway-Coalesced Batch:      300 khung Redis | giao 30,000 luot | 16.0 ms
  =&gt; Giam 100.0x so khung Redis lien-gateway | giao du 100% thanh vien? true</div>

<p>Nhìn con số chạy thật trên Redis 8.2.2: giao đủ nguyên <code>30.000</code> lượt tới thành viên (<code>100%</code> khớp), nhưng Gom lô theo Gateway cắt số khung Redis Pub/Sub từ <code>30.000</code> xuống còn đúng <strong><code>300</code></strong> (giảm đúng <strong><code>100,0×</code></strong> — bằng tỉ số <code>M / G = 600 / 6</code>!) và rút thời gian giao toàn bộ từ <code>107,3 ms</code> xuống còn <strong><code>16,0 ms</code></strong> (nhanh hơn <code>~6,7×</code> trên máy soạn; thời gian mili-giây phụ thuộc từng máy nên hãy so tỉ lệ!). Và nhớ lại Demo 1 Phần C: ở nhóm <code>100.000</code> người trên <code>68</code> gateway, đúng kỹ thuật gom lô đó giảm số khung liên-gateway tới <strong><code>367,6×</code></strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bắn đồng bộ <code>10.000</code> thông báo đẩy (Push) hoặc giữ nguyên danh sách &quot;Đã xem bởi&quot; trong nhóm lớn.</strong> Ngay cả khi bạn đã xử lý gọn fan-out WebSocket bằng Gom lô theo Gateway, hai sát thủ âm thầm khác vẫn chực chờ trong nhóm đông: (1) đẩy APNs/FCM tới 10.000 sinh viên đang tắt app cho mỗi câu trả lời bình thường vừa làm tắc hàng đợi worker thông báo vừa khiến người dùng tắt chuông/gỡ app (mặc định nhóm lớn chỉ bắn push khi bị <code>@mention</code>, còn thông báo toàn trường đi qua hàng đợi gom lô ưu tiên ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Bài 6.4</a>); (2) lưu và đẩy danh sách avatar &quot;Đã xem bởi&quot; trong nhóm 500 người biến mỗi tin nhắn thành 500 lượt cập nhật biên nhận và một mảng dữ liệu phình to trong mọi gói phản hồi.</p></div>

<h3>5. Mã hoá đầu-cuối (E2EE) nhập môn: X25519 + AES-256-GCM, Sender Keys và những thứ bị gãy trên máy chủ</h3>

<p>Rất nhiều lập trình viên nhầm tưởng &quot;hệ thống của mình chạy HTTPS / WSS (TLS 1.3) nên tin nhắn đã được mã hoá rồi.&quot; <strong>TLS chỉ là mã hoá đường truyền (transport encryption), KHÔNG phải Mã hoá đầu-cuối (E2EE — End-to-End Encryption).</strong> Với mỗi TLS, dữ liệu chỉ được mã hoá từ điện thoại tới nginx/Cloudflare, sau đó <strong>được giải mã về chữ rõ (plaintext) ngay trên backend</strong> rồi lưu đọc được trong PostgreSQL/ScyllaDB. Kẻ chiếm quyền máy chủ, đánh cắp bản sao lưu CSDL, hoặc quản trị viên tò mò đều đọc được toàn bộ tin nhắn. Với <strong>E2EE</strong>, tin nhắn được mã hoá ngay trên thiết bị người gửi và <em>chỉ</em> giải mã trên thiết bị người nhận — máy chủ chat chỉ chuyển tiếp và cất giữ các khối bản mã (ciphertext) mù tịt không thể giải mã.</p>

<p>Dưới đây là bốn khối kiến thức nền tảng mà mọi kỹ sư backend/thiết kế hệ thống cần nắm chắc trước khi đưa E2EE vào bản thiết kế (toán học chi tiết, AEAD và cơ chế Double Ratchet của giao thức Signal sẽ được học kỹ ở khoá <a href="/courses/applied-cryptography">Mật mã ứng dụng (Applied Cryptography)</a>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Khối 1 · Thoả thuận khoá</span><span class="lz-t">X25519 ECDH + HKDF-SHA256 + Pre-Key Bundle</span><span class="lz-d">An và Cường mỗi người có một cặp khoá <strong>X25519</strong> (công khai + bí mật); ghép khoá bí mật của An với khoá công khai của Cường ra đúng cùng một bí mật chung (shared secret) như ghép khoá bí mật của Cường với khoá công khai của An, mà không hề gửi bí mật lên mạng. Hàm dẫn xuất khoá <strong>HKDF-SHA256</strong> biến bí mật chung đó thành khoá AES 256 bit. Để An nhắn được lúc Cường đang <em>offline</em>, Cường tải trước lên máy chủ bộ khoá công khai đã ký (<strong>Pre-Key Bundle</strong>). (Lưu ý: X25519 tĩnh–tĩnh đơn thuần như Demo 3 bên dưới <strong>không có Forward Secrecy</strong>; E2EE thật phải kết hợp khoá ephemeral + ratchet.)</span></div>
  <div class="lz-step"><span class="lz-k">Khối 2 · Mã hoá xác thực</span><span class="lz-t">AES-256-GCM + IV 96 bit duy nhất + AAD</span><span class="lz-d">Mã hoá nội dung bằng một mã khởi tạo ngẫu nhiên <strong>IV (nonce) 12 byte</strong> hoàn toàn mới cho từng tin, kèm thẻ xác thực <strong>authTag</strong> 16 byte. Gắn siêu dữ liệu (<code>conv|sender|seq</code>) vào trường <strong>AAD (Associated Authenticated Data — dữ liệu xác thực đi kèm)</strong> để nếu máy chủ bị chiếm cố sửa 1 byte bản mã HOẶC chép bản mã phát lại (replay) sang phòng khác, hàm giải mã báo lỗi từ chối ngay lập tức.</span></div>
  <div class="lz-step"><span class="lz-k">Khối 3 · Xoay khoá &amp; Tin cậy</span><span class="lz-t">Bí mật chuyển tiếp &amp; Mã an toàn (Safety Number)</span><span class="lz-d">Các giao thức thật (như Signal) xoay khoá liên tục bằng khoá ephemeral và cơ chế <strong>ratchet</strong> (bánh cóc) để nếu lộ khoá hôm nay kẻ xấu vẫn không giải mã được tin quá khứ (<strong>Forward Secrecy</strong> — bí mật chuyển tiếp) và các phiên tương lai tự hồi phục (<strong>Post-Compromise Security</strong>). Hai người đối chiếu chuỗi <strong>Safety Number</strong> (mã băm hai khoá định danh công khai) ngoài kênh để phát hiện máy chủ đánh tráo khoá nghe lén (MITM).</span></div>
  <div class="lz-step"><span class="lz-k">Khối 4 · E2EE nhóm</span><span class="lz-t">Sender Keys: gửi <code>O(1)</code>, xoay khoá <code>O(M)</code>/sender (cả nhóm <code>O(M × S)</code> / <code>O(M²)</code>)</span><span class="lz-d">Mã hoá từng cặp 1-1 cho nhóm tốn <code>O(M)</code> bản mã mỗi lần gửi. Thay vào đó, <strong>mỗi thành viên</strong> đều sinh một khoá đối xứng <strong>Sender Key</strong> riêng, gửi bọc qua kênh 1-1 tới từng người hiện tại một lần lúc đầu, rồi sau đó mỗi tin nhóm chỉ mã hoá <strong>đúng 1 lần</strong> (<code>O(1)</code>). Nhưng hễ có <em>bất kỳ</em> ai rời nhóm hoặc bị loại, <strong>từng người gửi còn hoạt động</strong> đều phải xoay Sender Key riêng của mình trước tin kế tiếp — tốn <code>O(M)</code> <strong>cho mỗi sender</strong>, và tổng cộng <strong><code>O(M × S)</code> với <code>S</code> sender còn hoạt động (lên tới <code>O(M²)</code> nếu cả nhóm cùng nhắn!)</strong>. Chính chi phí bão xoay khoá theo số sender này là lý do trần nhóm E2EE chặt hơn rất nhiều (vd WhatsApp kẹp quanh ~1.024 thành viên; muốn lớn hơn phải dùng giao thức cây <code>O(log M)</code> như MLS).</span></div>
</div>

<p><strong>Cái giá ở tầm System Design — E2EE làm gãy những tính năng nào của backend?</strong> Bật E2EE không phải là gạt một công tắc. Khi máy chủ mù hoàn toàn nội dung tin nhắn, năm tính năng quen thuộc phía server sẽ gãy và phải thiết kế lại:</p>

<table>
  <thead>
    <tr>
      <th>Tính năng Backend</th>
      <th>Chat chữ rõ / chỉ bật TLS</th>
      <th>Chat có Mã hoá đầu-cuối (E2EE)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tìm kiếm toàn văn (Full-Text Search)</strong></td>
      <td>Server đánh chỉ mục trên Elasticsearch / PostgreSQL <code>tsvector</code>.</td>
      <td><strong>Server không thể tìm nội dung!</strong> Tìm kiếm buộc phải chạy cục bộ trên chính thiết bị người dùng (vd chỉ mục SQLite FTS mã hoá trong điện thoại/laptop).</td>
    </tr>
    <tr>
      <td><strong>Xem trước liên kết (Link Preview)</strong></td>
      <td>Backend tải tiêu đề/ảnh bìa URL rồi đính vào tin nhắn.</td>
      <td>Server không thấy URL — chính thiết bị <em>người gửi</em> phải tải, mã hoá và đính kèm bản xem trước (hoặc đi qua proxy ẩn danh để web đích không lộ IP người nhận).</td>
    </tr>
    <tr>
      <td><strong>Kiểm duyệt spam / nội dung xấu</strong></td>
      <td>Server tự động quét chữ/ảnh bằng bộ lọc.</td>
      <td>Server không đọc được tin; phải dựa vào <strong>báo cáo có bằng chứng do người dùng gửi kèm bản giải mã</strong> (message franking), rate limit và phân tích bất thường metadata.</td>
    </tr>
    <tr>
      <td><strong>Đồng bộ lịch sử sang máy mới</strong></td>
      <td>Máy mới gọi thẳng <code>GET /messages</code> lấy từ kho Nóng / Lạnh R2.</td>
      <td>Máy mới không có khoá phiên cũ! Phải chuyển lịch sử trực tiếp từ thiết bị cũ sang máy mới qua mã QR/E2EE, hoặc khôi phục từ bản sao lưu mã hoá khoá bằng mật khẩu riêng của người dùng.</td>
    </tr>
    <tr>
      <td><strong>Thứ máy chủ VẪN thấy (Metadata)</strong></td>
      <td>Thấy tất cả (nội dung + metadata).</td>
      <td><strong>Vẫn thấy sạch metadata:</strong> ai nhắn cho ai, mốc giờ chính xác, danh sách thành viên nhóm, kích thước byte bản mã, địa chỉ IP, và thời điểm online/đang gõ!</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng lại IV/nonce với AES-GCM, hoặc quảng cáo &quot;máy chủ không biết gì cả&quot; khi bật E2EE.</strong> Thứ nhất, AES-256-GCM bắt buộc một <strong>IV/nonce duy nhất tuyệt đối</strong> cho mỗi lần mã hoá dưới cùng một khoá — dùng trùng một IV 12 byte sẽ làm lộ phép XOR của hai bản rõ và phá sập hoàn toàn khả năng chống giả mạo của authTag! Thứ hai, đừng bao giờ nói sai rằng &quot;bật E2EE là vô hình 100%&quot;: máy chủ vẫn giữ trọn <em>metadata</em> (biểu đồ quan hệ ai nói chuyện với ai, lúc nào, nhóm nào). Thứ ba, trong sản phẩm chạy thật, <strong>tuyệt đối không tự viết</strong> máy trạng thái giao thức E2EE từ đầu — hãy dùng thư viện mã nguồn mở đã qua kiểm định bảo mật (như libsignal hay thư viện MLS chuẩn); demo Node.js dưới đây giúp bạn nhìn tận mắt cơ chế mật mã gốc và chi phí hệ thống của nó.</p></div>

<p>Hãy chạy thật mã hoá 1-1 <strong>X25519 + HKDF-SHA256 + AES-256-GCM (AEAD)</strong>, kiểm thử tấn công sửa byte / phát lại xuyên phòng, phát hiện MITM bằng Safety Number, và so trực tiếp <strong>Pairwise <code>O(M)</code> vs. Sender Keys <code>O(1)</code> + Xoay khoá khi loại thành viên</strong> bằng mô-đun <code>node:crypto</code> có sẵn trong Demo 3 (<code>chay/sysd-7-4-presence-nhom/03-e2ee-x25519-va-sender-keys.mjs</code>). <strong>Lưu ý thẳng về Demo 3:</strong> Phần A dùng <strong>X25519 tĩnh–tĩnh</strong> (dùng chung một shared secret và một khoá AES cho mọi tin), nên <strong>demo này KHÔNG có Forward Secrecy (bí mật chuyển tiếp)</strong> — nếu về sau lộ khoá bí mật của một bên, toàn bộ bản mã cũ đều bị giải mã. Muốn có Forward Secrecy thật sự phải dùng khoá ephemeral (dùng một lần) kết hợp ratchet (như Signal Double Ratchet), nên đừng hiểu nhầm demo này là giao thức E2EE hoàn chỉnh cho production.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-7-4-presence-nhom/03-e2ee-x25519-va-sender-keys.mjs (trích: X25519 tĩnh-tĩnh + HKDF + AES-256-GCM)</span>
<span class="tok-comment">// LƯU Ý: X25519 tĩnh-tĩnh dùng chung 1 shared secret -&gt; KHÔNG có Forward Secrecy (production cần ephemeral + ratchet)</span>
const sharedAn = crypto.diffieHellman({ privateKey: anKeys.privateKey, publicKey: cuongKeys.publicKey });
const keyAn = Buffer.from(
  crypto.hkdfSync('sha256', sharedAn, Buffer.from(salt), Buffer.from('labflow-chat-e2ee-v1'), 32)
);

const encryptAesGcm = (key32, plaintext, aadStr) =&gt; {
  const iv = crypto.randomBytes(12);                     <span class="tok-comment">// IV 96 bit mới cho từng tin (tuyệt đối không dùng lại!)</span>
  const cipher = crypto.createCipheriv('aes-256-gcm', key32, iv);
  cipher.setAAD(Buffer.from(aadStr, 'utf8'));            <span class="tok-comment">// khoá chặt conv|sender|seq chống phát lại xuyên phòng</span>
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return { iv, ciphertext, authTag: cipher.getAuthTag(), aad: aadStr };
};</code></pre>

<p>Output chạy thật của Demo 3 (đo trên máy soạn macOS arm64, Node v26.8.1 — một lần chạy; cặp khoá, Safety Number và thời gian mili-giây thay đổi theo từng lần chạy và từng máy):</p>

<div class="out">=== PHAN A: E2EE 1-1 THAT (X25519 + HKDF-SHA256 + AES-256-GCM AEAD) ===
  - Khoi tao X25519: shared secret hai ben khop? true
  - Server chi thay ciphertext (hex, 40 B): c7fd1285e275d0d918a520498082534875d384e8...
  - Server co thay chuoi &quot;LabFlow2026&quot; trong ciphertext? false
  - Cuong giai ma thanh cong? true (&quot;Mat khau Wi-Fi phong lab la LabFlow2026!&quot;)
  - Sua 1 byte ciphertext -&gt; bi AES-GCM tu choi? true
  - Replay sang phong khac (doi AAD) -&gt; bi tu choi? true
  - Safety Number that: d4b3-5f44-b19e-6b81-d2db-9c14
  - Safety Number MITM: 4770-03d6-c9f6-ff1c-b780-bcde (khop? false)

=== PHAN B: E2EE NHOM (200 thanh vien, 50 tin nhan) ===
  1) Pairwise O(M):     9,950 lan ma hoa | upload 787.1 KiB | 162.57 ms
  2) Sender Keys O(1): 199 lan phat khoa (17.9 KiB) + 50 lan gui tin (4.0 KiB) | 7.48 ms
  =&gt; Rieng chi phi gui 50 tin: giam 199x so lan ma hoa &amp; 199.0x upload | thanh vien giai ma OK? true
  3) Loai thanh vien #5: 1 sender xoay SenderKey v2 phai gui 198 goi khoa moi (O(M)/sender; S sender = O(M*S))
     - Thanh vien con lai (#0) giai ma tin moi? true | Thanh vien bi loai (#5) bi chan? true</div>

<p>Soi kỹ từng dòng kết quả chạy thật ở trên:</p>
<ul>
  <li><strong>Máy chủ mù nội dung + toàn vẹn AEAD (Phần A):</strong> Máy chủ chỉ nhìn thấy chuỗi 40 byte hex vô nghĩa (không hề thấy chữ <code>LabFlow2026</code>). Đảo đúng 1 bit bản mã HOẶC bưng nguyên bản mã thả sang phòng khác (đổi <code>aad</code>) đều bị <code>AES-256-GCM</code> chặn đứng ngay tức thì. Còn nếu máy chủ bị chiếm cố tráo khoá công khai của Cường thành khoá của kẻ nghe lén Mallory, chuỗi <strong>Safety Number</strong> lệch nhau hoàn toàn (<code>d4b3-...</code> vs. <code>4770-...</code>).</li>
  <li><strong>Vì sao E2EE nhóm dùng Sender Keys — và vì sao trần thành viên vẫn chặt (Phần B):</strong> Với nhóm <code>200</code> người gửi <code>50</code> tin, kiểu Pairwise 1-1 phải chạy <code>9.950</code> lần mã hoá AES-GCM và tải lên <code>787,1 KiB</code> (<code>~162,6 ms</code>), trong khi <strong>Sender Keys</strong> chỉ bọc khoá <code>199</code> lần lúc đầu (<code>17,9 KiB</code>) cộng đúng <code>50</code> lần mã hoá tin (<code>4,0 KiB</code>, tổng <code>~7,5 ms</code> — số mili-giây phụ thuộc máy, hãy so tỉ lệ!) — giảm <strong><code>199×</code></strong> công sức gửi tin! Tuy nhiên cần nhìn thật rõ là Demo 3 chỉ mô phỏng <strong>1 sender duy nhất</strong>: ngay khoảnh khắc loại thành viên <code>#5</code>, <em>riêng 1 sender đó</em> phải phát <strong><code>198</code></strong> gói khoá <code>v2</code> (<code>O(M)</code> cho mỗi sender) để chặn <code>#5</code>. Nếu cả <code>S</code> thành viên còn hoạt động cùng nhắn sau đó, tổng chi phí xoay khoá toàn nhóm là <strong><code>O(M × S)</code> — lên tới <code>O(M²)</code> nếu cả nhóm cùng nói</strong>! Chính chi phí bậc hai khi nhóm đông ra vào liên tục này buộc trần nhóm E2EE phải chặt hơn nhiều (vd WhatsApp ~1.024 thành viên).</li>
</ul>

<h3>6. Góc nhìn kẻ xấu, tình huống &quot;Nếu… thì sao?&quot; và bài học từ hệ thống thật</h3>

<p>Presence, typing indicator, nhóm lớn và E2EE mở ra bốn bề mặt tấn công tinh vi mà kẻ xấu thường xuyên khai thác trên các hệ thống chat thật:</p>

<ol>
  <li><strong>Theo dõi lịch sinh hoạt qua Presence (Presence Stalking):</strong> Kẻ xấu chạy script mở WebSocket đăng ký nghe <code>presence:update</code> (hoặc hỏi <code>last_seen</code> mỗi 30 s) của nạn nhân suốt 30 ngày để vẽ chính xác giờ đi ngủ, giờ làm việc, thậm chí suy ra hai người có đang nhắn tin cùng lúc hay không. <em>Cách phòng:</em> Kiểm quyền chặt khi đăng ký presence (chỉ bạn bè / nhóm chung hợp lệ, thu hồi lập tức khi bị chặn — block), cung cấp tuỳ chọn riêng tư (<code>Mọi người / Danh bạ / Không ai</code>), và làm mờ <code>last_seen</code> thành khoảng thô (&quot;hoạt động gần đây&quot;) khi bật ẩn.</li>
  <li><strong>Bom gõ phím &amp; Bom nhắc tên <code>@everyone</code> trong nhóm lớn (Amplification DoS):</strong> Client giả mạo bỏ qua debounce phía frontend rồi xả 100 gói <code>typing:start</code>/giây vào phòng 500 người, hoặc lạm dụng <code>@everyone</code> trong máy chủ 10.000 sinh viên để kích nổ 10.000 thông báo đẩy mỗi giây. <em>Cách phòng:</em> Chặn cứng bằng cổng Redis <code>SET ... NX PX</code> phía server, tắt hẳn typing khi <code>M &gt; 100</code>, khoá quyền <code>@everyone</code>/<code>@here</code> cho riêng vai trò quản trị kèm bộ giới hạn cooldown / token bucket nguyên tử theo từng kênh trong Redis (vd tối đa 1 lần <code>@everyone</code> mỗi 5 phút — xem <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Bài 5.1</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>), và cắt kết nối người nhận chậm tại gateway (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a>).</li>
  <li><strong>Tráo khoá MITM từ máy chủ bị chiếm &amp; Phát lại xuyên phòng:</strong> Máy chủ bị hack trả khoá công khai của kẻ tấn công thay cho khoá của Cường lúc An tải Pre-Key Bundle, hoặc chép một bản mã hợp lệ từ tin nhắn riêng 1-1 dán sang một nhóm công khai. <em>Cách phòng:</em> Khoá chặt <code>(channelId, senderId, seq/keyEpoch)</code> trong trường <code>AAD</code> của AEAD để triệt tiêu replay xuyên phòng, bật cảnh báo rõ trên giao diện mỗi khi khoá định danh của đối phương thay đổi, và hỗ trợ đối chiếu <strong>Safety Number</strong> (kèm nhật ký minh bạch khoá — Key Transparency — ở quy mô lớn).</li>
  <li><strong>Đọc lén sau khi bị đuổi khỏi nhóm (Quên xoay Sender Key):</strong> Quản trị viên đuổi một tài khoản bị lộ khỏi nhóm đồ án/công ty, nhưng các thành viên còn lại vẫn tiếp tục mã hoá bằng Sender Key <code>v1</code> cũ; nếu người bị loại chặn bắt được luồng mạng hoặc máy chủ relay bị lỗi, họ vẫn giải mã được tin mới. <em>Cách phòng:</em> Máy chủ lập tức thu hồi quyền thành viên và ngừng định tuyến khung cho tài khoản bị loại, ĐỒNG THỜI phát sự kiện nâng epoch <code>MEMBERSHIP_CHANGED</code> ép mọi người gửi xoay sang <code>SenderKey v2</code> trước khi mã hoá tin tiếp theo (và loại bỏ mọi tin mang epoch <code>v1</code> đã thu hồi).</li>
</ol>

<p>Tiếp theo là 4 tình huống <strong>&quot;Nếu… thì sao?&quot;</strong> cực hay gặp khi vận hành thực tế:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu cụm Redis Presence sập hoặc khởi động lại trắng trơn dữ liệu thì sao?</div><div class="lz-nsub"><strong>Tuyệt đối không để presence làm tê liệt tính năng chat!</strong> Presence là tầng phù du xả bỏ được (xem Google SRE Book — <em>Handling Overload</em>). Cấu hình gateway ở chế độ <strong>fail-open</strong>: tạm ẩn chấm xanh / trả trạng thái <code>unknown</code> trong khi gửi-nhận tin nhắn vẫn chạy 100%, và để nhịp tim 30 s có rắc nhiễu jitter tự nhiên của client (AWS Builders&apos; Library) tự lấp đầy lại Redis trong đúng một chu kỳ — tuyệt đối không ép hàng triệu client reconnect đồng loạt!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu người dùng có 2.000 bạn bè mở app ngay sau một sự cố mạng toàn vùng?</div><div class="lz-nsub">Nhờ <strong>Lazy Viewport Subscription</strong>, client chỉ hỏi ảnh chụp trạng thái của đúng ~15 người đang hiện trên màn hình trong 1 lượt gọi gom lô, đứng sau lớp cache biên metadata (như tầng <strong>Flannel</strong> của Slack năm 2017) — chặn đứng cơn bão truy vấn quét toàn shard từng đánh sập Slack trong sự cố 2-22-22 (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu quản trị viên đuổi 20 tài khoản spam trong 10 giây ở một nhóm E2EE 500 người?</div><div class="lz-nsub">Vì mỗi thành viên đều có Sender Key riêng, xoay khoá ngay sau mỗi lần đuổi sẽ đẻ ra <code>20 × 480 = 9.600</code> gói bọc khoá <strong>cho riêng mỗi sender</strong> trong 10 giây (nếu 50 người cùng nhắn, cả nhóm tốn <code>480.000</code> gói!). Ứng dụng chạy thật dùng chiến lược <strong>xoay khoá lười lúc sắp gửi (lazy rotation on next send)</strong>: chỉ đánh dấu Sender Key cục bộ là &quot;bẩn&quot; (dirty) mỗi khi có người rời nhóm, rồi chỉ sinh và phát khoá mới ngay trước khi thành viên đó thật sự gửi tin tiếp theo — rút chi phí của <strong>mỗi sender còn hoạt động</strong> từ <code>9.600</code> xuống còn <code>480</code> gói khoá (đúng <code>1</code> lượt xoay cho mỗi sender đang nhắn, và <code>0</code> gói với người chỉ đọc; tổng cả nhóm vẫn là <code>O(M × S)</code> theo số sender hoạt động <code>S</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu sinh viên mua laptop mới rồi đăng nhập vào nhóm chat E2EE trên LabFlow?</div><div class="lz-nsub">Vì máy chủ chỉ lưu bản mã cũ mã hoá cho khoá thiết bị cũ (và Bí mật chuyển tiếp đã huỷ khoá phiên quá khứ), máy chủ <em>không thể</em> trả lịch sử đọc được từ R2. Ứng dụng phải chuyển lịch sử đã giải mã trực tiếp từ điện thoại cũ sang laptop mới qua kênh E2EE xác thực bằng mã QR, hoặc giải mã bản sao lưu đám mây (zero-knowledge backup) khoá bằng mật khẩu/mã khôi phục riêng do người dùng giữ.</div></div></div>
</div>

<h3>7. Ở công ty làm thế nào?</h3>

<p>Ở các đội kỹ thuật thực chiến, không ai dựng ngay đội máy chủ Presence Server toàn cầu hay viết Rust NIF từ tuần đầu. Mọi quyết định đều được ghi rõ vào <strong>Design Doc + ADR</strong> kèm thang <strong>xả tải theo thứ tự ưu tiên (load-shedding ladder)</strong> và nâng cấp theo từng nấc quy mô:</p>

<table>
  <thead>
    <tr>
      <th>Giai đoạn &amp; Quy mô ví dụ</th>
      <th>Tầng Presence &amp; Typing</th>
      <th>Fan-out nhóm &amp; Giới hạn thành viên</th>
      <th>Mô hình mã hoá</th>
      <th>Vì sao chọn bậc này?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bậc 1 · Startup / 1 VPS</strong><br>(<code>cuongthai.com</code>, &lt;50k online)</td>
      <td>1 nút Redis: Hash + <code>HEXPIRE</code> (30 s/90 s), typing <code>SET PX</code> + cổng chặn spam, push theo bạn bè hoặc viewport.</td>
      <td>Fan-out theo từng người (trần ~100–200 người/nhóm); tắt typing khi &gt;100 người.</td>
      <td>TLS 1.3 + mã hoá ổ đĩa (giữ trọn tìm kiếm server, kiểm duyệt và đồng bộ máy mới đơn giản).</td>
      <td>Không gánh thêm microservice phụ; chạy gọn trong một VPS 6 GB RAM.</td>
    </tr>
    <tr>
      <td><strong>Bậc 2 · Nhiều trường / Tăng trưởng</strong><br>(<code>LabFlow 50 trường</code>, ~200k–500k online)</td>
      <td>Tách cụm Redis Presence riêng khỏi Redis phiên/cache; Lazy Viewport subscription; có công tắc xả bỏ typing/presence khi quá tải.</td>
      <td><strong>Gom lô theo Gateway</strong> cho nhóm tới 1.000 người; tách riêng loại &quot;Kênh thông báo&quot; (chỉ admin đăng, kéo khi mở) cho 10.000+ sinh viên.</td>
      <td>Mặc định TLS 1.3 + tuỳ chọn E2EE (dùng thư viện chuẩn, Sender Keys trần &lt;=256 người) cho phòng riêng nhạy cảm.</td>
      <td>Cách ly tải ghi heartbeat khỏi luồng chat chính; kẹp trần khung liên-gateway ở <code>G</code> mà chưa cần hạ tầng Elixir/C++.</td>
    </tr>
    <tr>
      <td><strong>Bậc 3 · Quy mô toàn cầu</strong><br>(<code>LabFlow Global / Slack / Discord</code>, 2M+ online)</td>
      <td>Tầng <strong>Presence Servers (PS)</strong> stateful riêng + cache biên metadata (<strong>Flannel</strong> của Slack, 2017; Slack <em>Real-time Messaging</em>, 2023) + Redis chia shard theo QPS CPU.</td>
      <td><strong>Channel Servers (CS)</strong> phân vùng + gom lô liên node (<strong>Manifold</strong> của Discord, 2017) + cấu trúc danh sách thành viên tốc độ cao (<strong>Rustler <code>SortedSet</code></strong> của Discord, 2019) + đăng ký theo người đang mở phòng.</td>
      <td>Giao thức E2EE đã kiểm định (Signal / giao thức cây <code>O(log M)</code> cho nhóm lớn) kèm Key Transparency &amp; tìm kiếm cục bộ trên thiết bị.</td>
      <td>Triệt tiêu bão liên-gateway ở hàng triệu kết nối đồng thời và giữ độ trễ đuôi ổn định.</td>
    </tr>
  </tbody>
</table>

<p><strong>Thang xả tải ưu tiên (Load-Shedding Ladder — viết thẳng vào Design Doc &amp; feature flag):</strong> Khi lưu lượng tăng đột biến hoặc cụm Redis chập chờn, kỹ sư trực sự cố bật công tắc xả tải theo đúng thứ tự: <strong>Mức 1</strong> tắt toàn bộ Typing Indicator → <strong>Mức 2</strong> dừng đẩy Presence thời gian thực (chuyển về ảnh chụp thưa hoặc tạm ẩn chấm xanh) → <strong>Mức 3</strong> giãn phát biên nhận Đã xem → <strong>Mức 4</strong> bảo vệ 100% tài nguyên cho gửi và nhận tin nhắn cốt lõi.</p>

<p><strong>4 chỉ số vàng trên bảng giám sát (dashboard) cho đội trực tầng Presence &amp; Nhóm chat:</strong></p>
<ol>
  <li><strong>% CPU và QPS ghi Heartbeat trên từng shard Redis Presence:</strong> Nhớ bài học Demo 1 — Redis Presence đụng trần CPU từ rất lâu trước khi đầy RAM!</li>
  <li><strong>Hệ số nén fan-out liên-gateway (<code>lượt ghi socket ra / khung liên-gateway</code>):</strong> Xác minh Gom lô theo Gateway đang thật sự gộp khung cho nhóm lớn thay vì âm thầm tụt về phát từng người.</li>
  <li><strong>Tỉ lệ xả tải Typing/Presence &amp; tỉ lệ bị cổng debounce chặn:</strong> Nếu tỉ lệ gói typing bị chặn vọt bất thường, bạn phát hiện ngay bản mobile bị lỗi vòng lặp hoặc tấn công xả phím.</li>
  <li><strong>Tỉ lệ lỗi giải mã E2EE &amp; độ sâu hàng đợi xoay khoá (đo phía client):</strong> Lỗi xác thực AEAD tăng đột biến báo hiệu lệch vòng xoay Sender Key hoặc cạn Pre-Key Bundle trên máy chủ.</li>
</ol>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Thực tập / Fresher] &quot;Vì sao không nên chỉ dựa vào sự kiện <code>disconnect</code> của WebSocket để báo người dùng Offline, và vì sao không lưu trạng thái &apos;đang gõ&apos; vào PostgreSQL?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Điện thoại rớt sóng trong thang máy không gửi gói đóng TCP sạch, còn người dùng đa thiết bị vẫn đang online trên laptop dù điện thoại mất mạng — nên ta dùng heartbeat định kỳ (vd 30 s) kết hợp TTL riêng cho từng thiết bị (vd 90 s bằng Redis Hash <code>HEXPIRE</code>), chỉ chuyển Offline khi thiết bị cuối cùng hết hạn. Còn chỉ báo đang gõ là dữ liệu phù du (hết giá trị sau 5 giây) với tần suất rất cao; ghi vào PostgreSQL chỉ đốt IOPS đĩa và WAL vô ích, nên chỉ giữ hoàn toàn trên Redis RAM kèm cổng debounce và TTL tự xoá.</li>
      <li><em>Hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Chu kỳ heartbeat là 30 giây thì sao lại đặt TTL tới 90 giây mà không phải 35 giây?&quot; → Khoảng dự phòng <code>3×</code> hấp thụ 1–2 nhịp rớt gói hoặc lúc chuyển Wi-Fi↔4G để chấm xanh không nhấp nháy liên tục (flapping).</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &quot;nghe <code>socket.on(&apos;disconnect&apos;)</code> rồi chạy <code>UPDATE users SET online = false</code> trong PostgreSQL&quot; (gãy khi rớt mạng im lặng, sai với đa thiết bị và đánh sập CSDL lúc có bão nối lại).</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 năm] &quot;Ở mức 2 triệu người online, cụm Redis Presence chỉ tốn chưa tới 1 GiB RAM nhưng liên tục timeout và hoá đơn băng thông ra (egress) nhảy vọt quá $13.000/tháng. Hai nguyên nhân gốc là gì?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Thứ nhất, Redis Presence bị <strong>nghẽn CPU/QPS chứ không nghẽn RAM</strong>: <code>2,8 triệu</code> thiết bị gửi heartbeat mỗi <code>30 s</code> sinh ra <code>~93.333</code> heartbeat/giây — thực tế là <code>~187k–280k</code> lệnh Redis pipeline/giây (2–3 lệnh mỗi nhịp: <code>HSET</code> + <code>HEXPIRE</code>, cộng tuỳ chọn <code>last_seen</code>), vượt trần một shard Redis (<code>~40.000</code> heartbeat/s ≈ <code>~80k–120k</code> lệnh/s an toàn) dù dữ liệu nhỏ hơn 1 GiB — phải chia shard theo khoá từng user (<code>{uid}</code>, tuyệt đối không dồn <code>presence:last_seen</code> vào 1 hash chung!) trên ~3 shard CPU và tránh đặt nhịp quá dày 5–10 s. Thứ hai, hoá đơn egress phình to vì đang <strong>push trạng thái cho cả ~200 bạn bè</strong> (<code>666.667</code> gói/giây); chuyển sang <strong>Lazy Viewport Subscription</strong> (chỉ ~15 người đang hiện trên màn hình) kéo cước egress giảm <code>13,3×</code> (tiết kiệm <code>~$12.276/tháng</code> trong mô hình).</li>
      <li><em>Hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Nếu chỉ đẩy khi có thay đổi thì người dùng vừa mở app làm sao thấy ai đang online?&quot; → Client gọi một lượt lấy ảnh chụp gom lô (batched snapshot) cho đúng ~15 người trên khung nhìn lúc mới mở, sau đó mới nghe sự kiện thay đổi trực tiếp cho cửa sổ đó.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất nâng máy chủ Redis lên nhiều RAM hơn (không giúp tăng CPU đơn luồng!) hoặc chỉ tìm cách rút gọn tên trường JSON thay vì thu gọn tập người nhận.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 năm] &quot;Đội sản phẩm muốn nâng giới hạn nhóm chat từ 100 lên 10.000 thành viên. Thứ gì gãy đầu tiên, và bạn thiết kế lại fan-out cùng giới hạn tính năng ra sao?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Bốn điểm gãy ngay lập tức: (1) Pub/Sub từng người bắn <code>~2.500</code> khung liên-gateway mỗi tin nhắn (giả sử 25% online), (2) typing indicator nổ thành hàng chục nghìn khung/giây, (3) biên nhận &quot;Đã xem bởi&quot; và thông báo đẩy Push làm ngập CSDL/worker, và (4) tải toàn bộ danh sách online 10.000 người làm phình gói mở phòng. Cách thiết kế lại: dùng <strong>Gom lô theo Gateway (kiểu Manifold)</strong> kẹp khung liên-gateway về tối đa <code>G</code> khung (giảm <code>100×</code> trong demo Redis thật), chuyển nhóm rất lớn sang <strong>Channel Pub/Sub cho người đang mở phòng</strong>, tắt hẳn typing và &quot;Đã xem từng người&quot; từ ngưỡng ~100 thành viên, giới hạn Push theo <code>@mention</code> và phân trang lười danh sách thành viên.</li>
      <li><em>Hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Sao không giữ nguyên fan-out từng người rồi mua thêm nút Redis Pub/Sub?&quot; → Mọi tin nhắn vẫn lặp lại việc tuần tự hoá và đẩy hàng nghìn khung thừa tới cùng một gateway; gom lô ngay theo gateway đích triệt tiêu khuếch đại ngay từ gốc.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ nói chung chung &quot;đặt Kafka ở giữa&quot; mà quên giải quyết khuếch đại liên-gateway, bão typing và ngưỡng cắt tính năng sản phẩm.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] &quot;Ta muốn thêm Mã hoá đầu-cuối (E2EE) cho cả chat 1-1 lẫn nhóm chat. Trình bày kiến trúc ở tầm hệ thống, vì sao nhóm E2EE phải đặt giới hạn thành viên chặt hơn, và những tính năng backend nào bị gãy?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Cho 1-1: các thiết bị thoả thuận bí mật chung qua <strong>X25519</strong> (dùng Pre-Key Bundle công khai lưu trên server để nhắn được khi đối phương offline) + <strong>HKDF</strong>, mã hoá bằng <strong>AES-256-GCM</strong> (IV duy nhất + gắn kênh/người gửi/seq vào <code>AAD</code> chống sửa byte và replay xuyên phòng), xoay khoá bằng khoá ephemeral + ratchet để có Bí mật chuyển tiếp, và hỗ trợ <strong>Safety Number</strong> chống máy chủ tráo khoá MITM. Cho nhóm: mã hoá từng cặp 1-1 tốn <code>O(M)</code> bản mã mỗi tin (không chịu nổi khi nhóm lớn), nên dùng <strong>Sender Keys</strong> gửi <code>O(1)</code> — nhưng vì mỗi thành viên giữ Sender Key riêng, hễ ai rời/bị đuổi thì <strong>mỗi sender còn hoạt động đều phải xoay <code>O(M)</code>, tổng cả nhóm là <code>O(M × S)</code> (lên tới <code>O(M²)</code> nếu cả nhóm cùng nhắn)</strong>, dù đã tối ưu bằng xoay lười lúc sắp gửi tin tiếp. Chi phí <code>O(M × S)</code> / <code>O(M²)</code> này là lý do trần nhóm E2EE luôn chặt hơn nhiều (vd WhatsApp ~1.024 thành viên; muốn lên nhóm cực lớn phải dùng giao thức cây <code>O(log M)</code> như MLS). Về phía backend, E2EE làm gãy tìm kiếm toàn văn trên server (chuyển sang chỉ mục cục bộ trên thiết bị), xem trước link phía server, quét kiểm duyệt tự động (chuyển sang báo cáo có chứng thực từ người dùng) và đồng bộ máy mới đơn giản — trong khi máy chủ <strong>vẫn nhìn thấy metadata</strong> (ai nhắn ai, giờ giấc, kích thước).</li>
      <li><em>Hỏi đào sâu &quot;vì sao&quot;:</em> &quot;Quản trị viên đuổi 15 nick spam trong 5 giây ở nhóm E2EE 500 người thì tránh bão xoay khoá 15 lần liên tiếp bằng cách nào?&quot; → Đánh dấu Sender Key cục bộ ở trạng thái bẩn khi danh sách thành viên giảm, và áp <strong>xoay khoá lười ngay trước lần gửi tin kế tiếp</strong> để rút chi phí của mỗi sender hoạt động từ <code>15 × 485 = 7.275</code> gói xuống còn <code>485</code> gói (<code>1</code> lượt xoay cho mỗi sender đang nhắn, và <code>0</code> gói với người im lặng).</li>
      <li><em>Lỗi hay gặp:</em> Nhầm HTTPS/TLS với E2EE, quên xoay khoá khi loại thành viên (để người bị đuổi tiếp tục giải mã), hoặc khẳng định Elasticsearch trên server vẫn tìm được nội dung tin nhắn E2EE.</li>
    </ul>
  </li>
</ol>

<h3>9. Chạy thử từng bước cả 3 demo trên máy của bạn</h3>

<p>Yêu cầu trước: <strong>Node.js 22+</strong> (máy soạn dùng Node v26.8.1). Demo 1 và Demo 3 chỉ dùng mô-đun có sẵn của Node.js (<code>node:crypto</code>, <code>node:perf_hooks</code>) nên chạy thẳng được trên mọi máy. Demo 2 cần <code>redis-server</code> có trên <code>PATH</code> (phiên bản 7.4+ hoặc 8.x để dùng <code>HEXPIRE</code>; máy soạn dùng Redis 8.2.2) và tự dùng <code>cong-cu/redis-tam.mjs</code> để bật một Redis tạm ở cổng <code>18745</code> rồi tự tắt gọn trong <code>finally</code>. Đứng ở thư mục gốc workspace và chạy:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Bảng ước lượng: QPS Heartbeat Presence (CPU vs RAM), bão Typing, Fan-out nhóm &amp; toán E2EE</span>
node chay/sysd-7-4-presence-nhom/01-uoc-luong-presence-typing-nhom.mjs

<span class="tok-comment"># 2. Chạy thật trên Redis 8.2.2: presence đa thiết bị HEXPIRE, typing tự hết hạn &amp; Gom lô theo Gateway</span>
node chay/sysd-7-4-presence-nhom/02-presence-heartbeat-va-fanout-redis.mjs

<span class="tok-comment"># 3. Mã hoá thật bằng node:crypto: X25519 + HKDF-SHA256 + AES-256-GCM AEAD, Safety Number &amp; Sender Keys nhóm</span>
node chay/sysd-7-4-presence-nhom/03-e2ee-x25519-va-sender-keys.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Đẩy quy mô lên 5 triệu người online để thấy Redis Presence nghẽn thuần CPU:</strong> Chạy <code>CONCURRENT_USERS=5000000 AVG_FRIENDS=300 VIEWPORT_PEERS=12 node chay/sysd-7-4-presence-nhom/01-uoc-luong-presence-typing-nhom.mjs</code>. Kiểm chứng rằng <code>7.000.000</code> kết nối vẫn chỉ cần đúng <strong><code>1</code> shard cho RAM</strong> (<code>2,28 GiB</code> dự phòng), nhưng <code>233.333</code> heartbeat/giây ở chu kỳ <code>30 s</code> (tương đương <code>466k–700k</code> lệnh Redis pipeline/giây) ép phải chạy tới <strong><code>6</code> shard CPU (<code>12</code> nút HA = <code>$1.440/tháng</code>)</strong> — còn Lazy Viewport (<code>12</code> người vs. <code>300</code> bạn) hạ cước egress từ <code>$19.907</code> xuống còn <code>$796/tháng</code> (giảm <strong><code>25,0×</code></strong>, tiết kiệm <strong><code>$19.110/tháng</code></strong>!).</li>
  <li><strong>Nhân đôi cỡ nhóm trên Redis 8.2.2 thật:</strong> Chạy <code>GROUP_MEMBERS=1200 NUM_GATEWAYS=8 NUM_GROUP_MSGS=40 node chay/sysd-7-4-presence-nhom/02-presence-heartbeat-va-fanout-redis.mjs</code>. Xác nhận Gom lô theo Gateway cắt số khung Redis liên-gateway từ <code>48.000</code> xuống còn đúng <strong><code>320</code></strong> (giảm chính xác <strong><code>150,0×</code></strong>, vẫn giao đủ <code>48.000/48.000</code> lượt — mốc thời gian như ~<code>16,5 ms</code> so với ~<code>138,3 ms</code> trên máy soạn chỉ là xấp xỉ, phụ thuộc máy; hãy so tỉ lệ chứ không so mili-giây).</li>
  <li><strong>Thử tải E2EE nhóm ở mức 500 thành viên:</strong> Chạy <code>GROUP_SIZE=500 NUM_MSGS=40 node chay/sysd-7-4-presence-nhom/03-e2ee-x25519-va-sender-keys.mjs</code>. Quan sát Pairwise <code>O(M)</code> phải mã hoá <code>19.960</code> lần (upload <code>1.578,9 KiB</code>, ~<code>313 ms</code> trên máy soạn) so với Sender Keys chỉ phát khoá <code>499</code> lần (<code>44,8 KiB</code>) + <code>40</code> lần mã hoá tin (<code>3,2 KiB</code>, ~<code>16 ms</code> — xấp xỉ, phụ thuộc máy; so tỉ lệ: giảm <strong><code>499×</code></strong> dung lượng tải lên khi gửi và nhanh hơn ~<code>10–20×</code> chứ không so mili-giây!), và xác nhận loại thành viên <code>#5</code> tốn <code>498</code> gói khoá mới <em>cho mỗi sender còn hoạt động</em> đồng thời chặn sạch <code>#5</code>.</li>
  <li><strong>Câu hỏi thiết kế tự kiểm (tự trả lời trước khi đọc phần Câu tự kiểm bên dưới):</strong> Giả sử LabFlow mở phòng &quot;Thông báo SWP391 toàn khoá FPTU&quot; gồm 2.000 sinh viên. Một sinh viên đề xuất thêm ba tính năng: (a) hiệu ứng &quot;… đang gõ&quot; thời gian thực, (b) hiện chấm xanh online của đủ 2.000 bạn ngay khi mở phòng, và (c) bật E2EE toàn phần nhưng vẫn tìm kiếm từ khoá tức thì bằng Elasticsearch trên server. Mỗi yêu cầu đâm vào bức tường kỹ thuật nào, và bạn đề xuất phương án thay thế cụ thể gì trong Design Doc?</li>
</ol>
<p><strong>Câu tự kiểm (Bài 4 — gợi ý đáp án):</strong> (a) <em>Typing trong phòng 2.000 người</em> dễ nổ thành hàng chục nghìn khung phù du/giây khi nhiều người cùng gõ → <strong>tắt hẳn typing khi <code>M &gt; 100</code></strong> (và đặt kênh thông báo ở chế độ chỉ quản trị viên được đăng). (b) <em>Đủ 2.000 chấm xanh khi mở phòng</em> tạo fan-out presence khổng lồ và gói khởi tạo phình to → chỉ hiển thị <strong>tổng số người đang online + Lazy Viewport</strong> cho đúng ~15–30 thành viên đang nằm trong khung cuộn thanh bên. (c) <em>E2EE + tìm kiếm từ khoá trên server</em> loại trừ lẫn nhau vì server không thể đọc bản mã E2EE → với kênh thông báo công khai 2.000 sinh viên, không bật E2EE (dùng TLS 1.3 + mã hoá ổ đĩa) để giữ tìm kiếm server và kéo-khi-mở cực rẻ; chỉ dành E2EE (kèm tìm kiếm cục bộ trên thiết bị) cho chat 1-1 và nhóm nhỏ riêng tư.</p>
<p><strong>Đạt khi:</strong> Cả 3 kịch bản thoát mã <code>0</code> ở cả tham số mặc định lẫn ghi đè, Demo 2 in <code>0 bao OFFLINE gia!</code>, <code>TTL tu don!</code> và <code>Giam 150.0x so khung Redis lien-gateway | giao du 100% thanh vien? true</code>, Demo 3 in <code>bi AES-GCM tu choi? true</code> và <code>Thanh vien bi loai (#5) bi chan? true</code>, và lời giải Bài 4 của bạn chỉ đúng cả ba đánh đổi.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Heartbeat + TTL (Nhịp tim &amp; Thời gian sống)</span><span class="v">Tín hiệu báo sống định kỳ gia hạn khoá có hạn trên Redis để kết nối rớt mạng im lặng tự chuyển Offline mà không cần chờ gói đóng TCP.</span></div>
  <div class="kv"><span class="k"><code>HEXPIRE</code> (TTL riêng từng trường Hash)</span><span class="v">Lệnh của Redis 7.4+/8.x gắn bộ đếm hết hạn độc lập cho từng thiết bị trong cùng Hash presence của một user, tránh báo Offline giả khi chỉ rớt 1 thiết bị.</span></div>
  <div class="kv"><span class="k">Lazy Viewport Subscription (Đăng ký lười theo khung nhìn)</span><span class="v">Chỉ đăng ký nghe cập nhật trạng thái online của ~15 người đang hiện trên màn hình (kèm ảnh chụp ban đầu gom lô), cắt cước băng thông presence hơn 10 lần.</span></div>
  <div class="kv"><span class="k">Typing Debounce Gate (Cổng chặn spam đang gõ)</span><span class="v">Khoá Redis nguyên tử phía server (<code>SET ... NX PX</code>) kết hợp TTL tự xoá để gõ nhanh vẫn chỉ phát tối đa 1 khung mỗi vài giây và không bị treo vĩnh viễn khi đóng tab.</span></div>
  <div class="kv"><span class="k">Gateway-Coalesced Fan-out (Gom lô theo Gateway kiểu Manifold)</span><span class="v">Gom danh sách thành viên nhóm đang online theo mã gateway đích trước khi phát để lưu lượng liên-gateway kẹp trần ở <code>&lt;= G</code> khung bất kể cỡ nhóm <code>M</code>.</span></div>
  <div class="kv"><span class="k">Member Cap &amp; Feature Cutoffs (Giới hạn thành viên &amp; Ngưỡng cắt tính năng)</span><span class="v">Phân tầng chủ đích giữa nhóm nhỏ, cộng đồng lớn và kênh phát thanh bằng cách tắt các tính năng khuếch đại mạnh (typing, đã xem từng người, danh sách online, E2EE) khi vượt ngưỡng.</span></div>
  <div class="kv"><span class="k">AEAD / AES-256-GCM + AAD (Mã hoá có xác thực)</span><span class="v">Chế độ mã hoá tạo đồng thời bản mã và thẻ xác thực toàn vẹn; gắn kênh/người gửi/seq vào AAD giúp chặn đứng sửa byte lẫn phát lại xuyên phòng.</span></div>
  <div class="kv"><span class="k">Sender Keys (Khoá người gửi cho E2EE nhóm)</span><span class="v">Cơ chế E2EE nhóm trong đó mỗi người gửi phát 1 khoá đối xứng qua kênh 1-1 một lần (<code>O(M)</code>) để gửi tin ở mức <code>O(1)</code>, nhưng buộc phải xoay khoá <code>O(M)</code> cho mỗi sender hoạt động (tổng <code>O(M × S)</code>, lên tới <code>O(M²)</code> cả nhóm) hễ có thành viên rời/bị loại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tách bạch tín hiệu phù du khỏi đường ống tin nhắn bền vững:</strong> Presence và typing chỉ nằm trên RAM Redis có TTL (0 ghi CSDL) và nằm trên đỉnh thang xả tải (load shedding) để quá tải không bao giờ kéo sập tính năng gửi/nhận tin nhắn.</li>
  <li><strong>Định cỡ Redis Presence theo CPU heartbeat (không phải RAM), tách khoá theo user và dùng Lazy Viewport:</strong> <code>2,8 triệu</code> kết nối tốn chưa tới <code>1 GiB</code> RAM nhưng đẻ ra <code>93.333</code> heartbeat/giây (<code>~187k–280k</code> lệnh Redis pipeline/s → 3 shard CPU ở ngưỡng <code>40k</code> heartbeat/s/shard, dùng khoá tách <code>presence:ls:{uid}</code> thay vì hot key chung), còn Lazy Viewport kéo cước egress presence từ <code>$13.271</code> xuống <code>$995/tháng</code> (tiết kiệm <code>13,3×</code>).</li>
  <li><strong>Presence đa thiết bị cần TTL riêng (<code>HEXPIRE</code>), đọc bằng <code>HGETALL</code>/<code>HKEYS</code> và có cơ chế đẩy <code>OFFLINE</code>:</strong> Để <code>phone_ios</code> hết hạn độc lập không đụng tới <code>laptop_mac</code>; kiểm tra bằng <code>HGETALL</code>/<code>HKEYS</code> (không dùng <code>HLEN</code>), và đẩy delta <code>OFFLINE</code> có debounce qua Redis 8 <code>hexpired</code> (+ quét bù), worker <code>ZSET</code>, hoặc móc ngắt kết nối tại gateway.</li>
  <li><strong>Thuần hoá typing indicator bằng chặn hai lớp + tắt theo ngưỡng nhóm:</strong> Kết hợp debounce phía client với cổng chặn Redis <code>SET ... NX PX</code> phía server, TTL tự dọn (giảm <code>83,3%</code> khung trong Demo 2), và tắt cứng typing ở nhóm trên <code>~100</code> thành viên.</li>
  <li><strong>Triệt tiêu bão fan-out nhóm lớn bằng Gom lô theo Gateway:</strong> Gom người nhận theo gateway đích cắt lượng khung Redis Pub/Sub thật giảm đúng <strong><code>100,0×</code></strong> ở Demo 2 (<code>30.000 → 300</code> khung, <code>~107,3 → 16,0 ms</code>) và kẹp trần liên-gateway ở <code>&lt;= 68</code> khung ngay cả với nhóm <code>100.000</code> người.</li>
  <li><strong>Nhìn E2EE như một đánh đổi toàn hệ thống chứ không phải nút bật/tắt:</strong> X25519 + HKDF + AES-256-GCM (IV duy nhất, AAD, Safety Number, kèm khoá ephemeral + ratchet cho Forward Secrecy) giúp máy chủ mù nội dung, còn Sender Keys cắt công sức gửi nhóm đi <code>O(M)</code> lần — nhưng chi phí xoay khoá <code>O(M)</code> <em>cho mỗi sender hoạt động</em> (tổng <code>O(M × S)</code> / lên tới <code>O(M²)</code>) buộc phải giữ trần nhóm E2EE chặt (vd WhatsApp ~1.024), làm gãy tìm kiếm/kiểm duyệt phía server và vẫn để lộ metadata.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🔴</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis — HEXPIRE, SET NX PX &amp; Pub/Sub</span><span class="lc-sub">Tài liệu gốc về lệnh đặt TTL riêng cho từng trường trong Hash (<code>HEXPIRE</code>), khoá nguyên tử chống spam và Pub/Sub làm nền cho tầng presence, typing và fan-out gateway.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — Mô-đun node:crypto</span><span class="lc-sub">Tài liệu gốc cho các hàm tích hợp sẵn X25519 Diffie-Hellman, <code>hkdfSync</code> và mã hoá xác thực <code>aes-256-gcm</code> dùng trực tiếp trong Demo 3.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library — Timeouts, Retries &amp; Backoff with Jitter</span><span class="lc-sub">Bài viết kỹ thuật nền tảng về việc rắc nhiễu (jitter) cho nhịp tim định kỳ và luồng nối lại để hàng triệu client chat không đồng bộ thành cơn bão đánh sập cụm.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Xử lý quá tải &amp; Suy giảm có chủ đích</span><span class="lc-sub">Sách SRE chính thức miễn phí giải thích nguyên tắc xả tải (load shedding) các tính năng phụ (typing, presence) trước tiên để giữ đường gửi/nhận tin nhắn sống sót khi quá tải.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — 🧪 Lab 7: Real-Time Chat & Presence Audit (GuildTalk) & 🛠 Milestone 7|||7.5 — 🧪 Lab 7: Kiểm toán Chat Thời gian thực & Presence (GuildTalk) & 🛠 Mốc dự án 7",
      slug: "sysd-7-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn vẹn Chương 7 qua bài lab kiểm toán hệ chat thời gian thực GuildTalk chạy thật trên Redis 8.2.2, TCP WebSocket RFC 6455, node:sqlite và node:crypto (Session Registry, Sharded Pub/Sub, Graceful Drain + Jitter, seq nguyên tử + Scoped Idempotency, Watermark, Holdback/Tombstone/Snapshot, phân mảnh bucket + Coalescing + Nóng–Lạnh R2 + GDPR, HEXPIRE, Typing Gate, Manifold Batching và E2EE Sender Keys) cùng Mốc dự án 7.",
      content: `
${G07_5}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · Real-Time Chat &amp; Presence Lab + Project Milestone 7</span>
<h2>Audit and rescue a 1.8M-connection chat platform across four live verification gates</h2>
<p class="lead">This lab integrates all four lessons of Chapter 7 (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">7.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">7.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">7.3</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">7.4</a>) into one end-to-end engineering audit for a brand-new sample system — <strong>GuildTalk</strong> — running for real on Redis 8.2.2, local RFC 6455 WebSockets, <code>node:sqlite</code>, <code>node:zlib</code>, and <code>node:crypto</code>, before applying the same discipline to <strong>Milestone 7</strong> of your portfolio project.</p>

<div class="callout ok"><p>↪ Already covered in earlier courses (we do not re-teach the basics here — we build directly on them): <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API Design 10.4</a> (polling/SSE/WebSocket contract), <a href="/courses/api-design/learn?lessonSlug=api-11-3-chat">API Design 11.5</a> (45-minute chat interview contract), <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a> (POST idempotency basics), <a href="/courses/api-design/learn?lessonSlug=api-9-3-sharding">API Design 9.4</a> (sharding basics), <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Socket.IO 5.1</a> (Redis adapter across workers), <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Socket.IO 4.1</a> (why naive presence is O(N²)), <a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Redis 5.4</a> (per-field HEXPIRE), and <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a> (Cloudflare R2 zero egress). In this lab, you assemble and stress-test the full production-grade chat architecture with real numbers, real Redis/SQLite/WebSocket/crypto runs, and cost/failure trade-offs.</p></div>

<h3>1. Real-world scenario &amp; Lab 7 brief: Rescuing GuildTalk's four chat blind spots before a regional Hackathon</h3>
<p><strong>GuildTalk (<code>guildtalk.vn</code>)</strong> is a Southeast Asian developer and student community chat platform preparing to open a regional Hackathon and internship recruiting event. Think of a large chat platform like an <strong>international airport running four connected terminals</strong>: Terminal 1 is the air-traffic tower and boarding gates (stateful WebSocket gateways, session routing, and graceful runway maintenance); Terminal 2 is the numbered baggage carousel and lost-and-found desk (per-conversation sequence numbers, idempotency keys, monotonic read cursors, and multi-device catch-up); Terminal 3 is the short-term terminal locker paired with a suburban container warehouse (sharded 10-day message buckets, hot-channel coalescing, Hot-to-Cold R2 archiving, and GDPR deletion overlays); and Terminal 4 is the gate status board, terminal-wide PA announcements, and tamper-evident locked briefcases (multi-device presence TTLs, typing rate gates, gateway-batched group fan-out, and end-to-end encrypted Sender Keys).</p>

<p>Your pre-launch traffic forecast (all parameters overrideable via environment variables so you can run stress scenarios) is:</p>
<ul>
  <li><strong>Concurrency &amp; gateways (7.1):</strong> <code>1,200,000</code> concurrent online users × <code>1.5</code> devices/user = <code>1,800,000</code> live WebSocket connections; <code>45,000</code> connections/gateway with <code>+20%</code> HA headroom = <code>48</code> gateways; <code>60,000 msg/s</code> peak, <code>18,000 msg/s</code> average, with the same <code>4</code> recipients/message assumption used in Gate 2 (at most <code>min(48, 4 × 1.5) = 6</code> distinct target gateways/message).</li>
  <li><strong>Ordering &amp; sync (7.2):</strong> A hot Hackathon announcement/Q&amp;A room spikes to <code>480 msg/s</code> against a SQL row-lock ceiling of <code>400 tx/s</code> (<code>2.5 ms</code> lock hold); average <code>4</code> recipients/message; <code>24,000</code> active readers/s with <code>2 s</code> receipt debounce; offline devices returning after 14 days (<code>25,000</code> missed messages).</li>
  <li><strong>5-year storage (7.3):</strong> <code>18,000 msg/s</code> × <code>340 B</code> average message × 5 years = <code>2.84 trillion</code> messages (<code>965.0 TB</code> raw); hot window <code>90 days</code> on NVMe (<code>RF=3</code>, <code>0.55×</code> compression, <code>1.4×</code> compaction headroom) vs. Cold archive on Cloudflare R2 (<code>$15/TB-mo</code>, <code>$0</code> egress) or S3 Standard (<code>$23/TB-mo</code> + <code>$90/TB</code> egress on <code>25 TB/mo</code> cold reads).</li>
  <li><strong>Presence, groups &amp; E2EE (7.4):</strong> <code>160</code> friends/user vs. <code>14</code> visible viewport peers, <code>150,000</code> presence flips/min, typing cap <code>100</code> members, mega-channels up to <code>60,000</code> members (<code>25%</code> online = <code>15,000</code>), and private E2EE team rooms of <code>150</code> members.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Gate 1 · Connection Layer (7.1)</span><span class="lz-v">Session Registry (<code>sess:{uid}</code> with sliding TTL) + gateway lease <code>gw:alive:{gwId}</code> (renewed via <code>SET ... EX 15</code> every ~5 s, queried via <code>Promise.all(GET)</code> + <code>enableAutoPipelining: true</code> or hash-tagged lease keys) + Lua conditional <code>HDEL</code> + Redis 7+ Sharded Pub/Sub (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code>) + Slow Consumer <code>4008</code> + Blue/Green RFC 6455 Graceful Drain (<code>1001</code>) with jitter.</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 2 · Ordering &amp; Sync (7.2)</span><span class="lz-v">Atomic <code>seq</code> inside <code>BEGIN IMMEDIATE</code> + scoped <code>UNIQUE(cid, sender_id, client_msg_id)</code> + SHA-256 <code>payload_hash</code> (<code>422</code>) + Transactional Outbox + clamped monotonic Watermark + Holdback Gap Detection + separate <code>event_seq</code> tombstones + <code>SNAPSHOT_REQUIRED</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 3 · Storage &amp; Tiering (7.3)</span><span class="lz-v">Composite <code>(channel_id, bucket)</code> sharding across 4 SQLite shards + cross-bucket keyset pagination + Tombstone compaction + Request Coalescing + Verify-before-Delete <code>.ndjson.gz</code> archiving + Cold LRU Cache + GDPR <code>cold_tombstones</code> overlay.</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 4 · Presence, Groups &amp; E2EE (7.4)</span><span class="lz-v">Per-user Redis 7.4+ <code>HEXPIRE</code> multi-device presence (verified live on 8.2.2) + Lazy Viewport + <code>SET ... NX PX</code> typing gate (hard-off &gt; 100 members) + Manifold Gateway-Coalesced Batching + X25519 + HKDF-SHA256 + AES-256-GCM + Safety Number + Sender Keys &amp; v2 rekeying on member removal.</span></div>
</div>

<p><strong>Quick concept map — where each term in this lab was taught:</strong> If the density of terms above looks intimidating, use this lookup table to jump straight back to the source lesson in Chapter 7 (plus two production upgrade terms explicitly marked as not yet taught):</p>
<table>
  <thead>
    <tr><th>Term / Pattern</th><th>Source lesson</th><th>1-line plain-language meaning</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Session Registry (<code>sess:{uid}</code>), <code>gw:alive</code> lease, Lua <code>HDEL</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a></td><td>Redis Hash mapping user devices to gateways, validated against a gateway liveness lease and lazily deleted only if <code>connId</code> + <code>expiresAt</code> match.</td></tr>
    <tr><td><strong><code>PSUBSCRIBE</code> vs. Targeted / Sharded Pub/Sub (<code>SPUBLISH</code>), <code>4008</code>, Drain <code>1001</code> + Jitter</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a></td><td>Routing frames only to gateways holding recipients, evicting stalled sockets (<code>4008</code>), and staggering RFC 6455 <code>1001</code> closes so Auth APIs do not collapse.</td></tr>
    <tr><td><strong>Atomic <code>seq</code> (<code>BEGIN IMMEDIATE</code>), Scoped Idempotency, Transactional Outbox</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a></td><td>Allocating gap-free per-room sequence numbers, deduplicating retries with <code>payload_hash</code>, and staging outbound events inside the same DB transaction.</td></tr>
    <tr><td><strong>Watermark, Holdback Gap Detection, <code>event_seq</code> Tombstones, <code>SNAPSHOT_REQUIRED</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a></td><td>One clamped <code>last_read_seq</code> per user, client-side missing-frame buffer, separate edit/delete event log, and snapshot fallback past <code>DELTA_CAP</code>.</td></tr>
    <tr><td><strong><code>(channel_id, bucket)</code> Sharding, Tombstone Compaction, Request Coalescing</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a></td><td>Partitioning by room + time bucket (&lt;100 MB), purging deleted markers, and merging concurrent identical hot-channel reads into 1 DB query.</td></tr>
    <tr><td><strong>Verify-before-Delete (<code>.ndjson.gz</code>), Cold LRU Cache, GDPR <code>cold_tombstones</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a></td><td>Checking archive SHA-256/row count before deleting hot rows, caching decompressed cold buckets, and masking GDPR deletes without rewriting archives.</td></tr>
    <tr><td><strong><code>HEXPIRE</code> Presence, Lazy Viewport, Typing Gate (<code>SET NX PX</code>), Manifold Batching</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Lesson 7.4</a></td><td>Per-device presence TTLs (Redis 7.4+), querying only visible peers, debouncing/capping typing at 100 members, and batching group frames per gateway.</td></tr>
    <tr><td><strong>X25519, HKDF-SHA256, AES-256-GCM, AAD, Safety Number, Sender Keys</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Lesson 7.4</a></td><td>Key exchange + key derivation + authenticated encryption binding room/seq context (AAD), out-of-band MITM verification, and O(1)-send group keys.</td></tr>
    <tr><td><strong>X3DH &amp; Double Ratchet</strong></td><td><em>Not yet taught (upgrade path)</em></td><td>Signal's production E2EE extensions: <strong>X3DH</strong> establishes keys asynchronously while the peer is offline; <strong>Double Ratchet</strong> rotates keys every message for Forward Secrecy.</td></tr>
  </tbody>
</table>

<p><strong>Your four numbered lab deliverables:</strong></p>
<ol>
  <li><strong>Gate 1 (Connection &amp; Routing):</strong> Replace GuildTalk's global <code>PSUBSCRIBE</code> (87.5% wasted frames under the shared 4-recipient × 1.5-device model), stale-gateway blind routing, unbounded slow-consumer RAM, and Hard-Kill deploys with a verified Session Registry (sliding TTL + <code>gw:alive</code> lease renewed every ~5 s), Redis 8.2.2 Targeted/Sharded Pub/Sub, <code>4008 SLOW_CONSUMER</code> eviction, and Blue/Green Graceful Drain + jitter keeping modeled Auth API <code>503</code> errors at <code>0</code>.</li>
  <li><strong>Gate 2 (Ordering, Receipts &amp; Multi-Device Sync):</strong> Eliminate sequence gaps caused by outside-transaction counters, enforce scoped idempotency + <code>payload_hash</code> inside SQLite transactions with Outbox, replace per-message receipt tables with clamped monotonic Watermarks, and prove Holdback gap recovery, <code>event_seq</code> edit/delete tombstones (matching SHA-256 across devices), and <code>SNAPSHOT_REQUIRED</code> for long-offline tablets.</li>
  <li><strong>Gate 3 (Billion-Message Storage &amp; Hot–Cold Tiering):</strong> Replace <code>message_id</code> scatter-gather sharding with <code>(channel_id, bucket)</code> across 4 SQLite shards, coalesce <code>400</code> concurrent hot-channel readers down to <code>1</code> DB hit, archive old buckets via SHA-256 Verify-before-Delete into <code>.ndjson.gz</code> with seamless Hot-to-Cold pagination, and prove GDPR deletion via <code>cold_tombstones</code> without rewriting immutable archive files.</li>
  <li><strong>Gate 4 (Presence, Typing, Large Groups &amp; E2EE):</strong> Prove multi-device presence with Redis 7.4+ <code>HEXPIRE</code> (run live on 8.2.2, 0 false <code>OFFLINE</code> on tab close), debounce typing with <code>SET ... NX PX</code> and hard-disable above <code>100</code> members, prove <code>100×</code> Redis frame reduction via Manifold Gateway-Coalesced Batching, and run real <code>node:crypto</code> X25519 + AES-256-GCM + Safety Number + Sender Keys with v2 rekeying blocking an evicted member.</li>
</ol>

<h3>2. Starter code (runnable) — watching all four Chapter 7 blind spots fail</h3>
<p>Before fixing anything, run the starter audit script <code>chay/sysd-7-5-lab/01-khung-bat-dau.mjs</code> on Node 22+ to expose all four red gates with exact numbers:</p>

<pre><code class="language-javascript">// chay/sysd-7-5-lab/01-khung-bat-dau.mjs (excerpt — full file in chay/sysd-7-5-lab/)
// Run: node chay/sysd-7-5-lab/01-khung-bat-dau.mjs
const cfg = {
  concurrentUsers: Number(process.env.CONCURRENT_USERS ?? 1_200_000),
  devicesPerUser: Number(process.env.DEVICES_PER_USER ?? 1.5),
  connsPerGw: Number(process.env.CONNS_PER_GW ?? 45_000),
  haHeadroom: Number(process.env.HA_HEADROOM ?? 1.2),
  peakMsgPerSec: Number(process.env.PEAK_MSG_PER_SEC ?? 60_000),
  avgMsgPerSec: Number(process.env.AVG_MSG_PER_SEC ?? 18_000),
  avgRecipients: Number(process.env.AVG_RECIPIENTS ?? 4),
  hotConvMsgPerSec: Number(process.env.HOT_CONV_MSG_PER_SEC ?? 480),
  dbTxLockMs: Number(process.env.DB_TX_LOCK_MS ?? 2.5),
  avgFriends: Number(process.env.AVG_FRIENDS ?? 160),
  presenceFlipsPerMin: Number(process.env.PRESENCE_FLIPS_PER_MIN ?? 150_000),
  megaGroupMembers: Number(process.env.MEGA_GROUP_MEMBERS ?? 60_000),
  e2eeGroupSize: Number(process.env.E2EE_GROUP_SIZE ?? 150),
};
// Four audit gates return status: 'FAIL' with quantified waste, cost, and bottlenecks.</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — your machine runs identically for this deterministic audit):</p>
<div class="out">{
  "system": "GuildTalk (guildtalk.vn) — Kiem toan truoc Hackathon",
  "gates": [
    {
      "gate": "CUA_1_GATEWAY_ROUTING_DRAIN",
      "status": "FAIL",
      "metrics": {
        "totalConns": 1800000,
        "totalGws": 48,
        "pubsubMode": "PSUBSCRIBE_GLOBAL",
        "psubDeliveriesPerSec": 2880000,
        "targetGwsPerMsg": 6,
        "targetedDeliveriesPerSec": 360000,
        "wastePct": 87.5,
        "staleSessionCleanup": "NONE_SEND_TO_DEAD_GW",
        "slowConsumerPolicy": "UNBOUNDED_RAM_BUFFER",
        "deployStrategy": "HARD_KILL_NO_JITTER",
        "oneGwReconnectPeakPerSecModel": 18750
      },
      "blindSpots": [
        "PSUBSCRIBE phat tan sang ca 48 gateway gay 87.5% khung rac (4 nguoi nhan x 1.5 thiet bi &lt;= 6 GW dich/tin)",
        "Khong kiem lease song gw:alive:{gwId} (gia han moi ~5s, EX 15), thieu TTL cho sess:{uid} va khong don luoi co dieu kien bang Lua",
        "Khong cat slow consumer (4008) va Hard Kill gay bao noi lai khong jitter (mo hinh 50% noi lai trong giay dau)"
      ]
    },
    {
      "gate": "CUA_2_ORDERING_RECEIPTS_SYNC",
      "status": "FAIL",
      "metrics": {
        "seqSource": "REDIS_INCR_OUTSIDE_TX",
        "idempotencyScope": "NONE_OR_24H_REDIS_ONLY",
        "idemp24hRawGiB": 185.4,
        "hotConvUtilPct": 120,
        "receiptStrategy": "ONE_ROW_PER_MSG_PER_USER",
        "receiptRowsPerDay": 6220800000,
        "readCursorClamp": false,
        "editDeleteEventSeq": false,
        "offlineLongFallback": "PAGINATE_ALL_DELTA"
      },
      "blindSpots": [
        "Cap seq ngoai transaction de lai lo hong vinh vien khi rollback; kenh nong vuot tran khoa dong SQL",
        "Giu idempotency 24h trong Redis ton ~185.4 GiB tho va khong kiem payload_hash",
        "Bang bien nhan tung tin no hang ti dong/ngay; thieu event_seq cho sua/xoa bia mo va thieu Snapshot Fallback"
      ]
    },
    {
      "gate": "CUA_3_STORAGE_SHARDING_TIERING",
      "status": "FAIL",
      "metrics": {
        "shardKey": "message_id_ONLY_SCATTER_GATHER",
        "bucketDays": "NONE",
        "hackathonChannel5yMB": 217175,
        "requestCoalescing": false,
        "storageTiering": "ALL_5_YEARS_ON_NVME",
        "allNvmeUsdPerMo": 334373,
        "gdprColdDelete": "REWRITE_FULL_ARCHIVE"
      },
      "blindSpots": [
        "Phan manh theo message_id bat moi lan mo phong quet toan bo 4/4 shard",
        "Khong chia bucket 10 ngay khien kenh hackathon phinh 217175 MB (vuot xa tran 100 MB)",
        "Luu 5 nam tren NVMe ton ~$334,373/thang va chua co cold_tombstones cho GDPR"
      ]
    },
    {
      "gate": "CUA_4_PRESENCE_GROUPS_E2EE",
      "status": "FAIL",
      "metrics": {
        "presenceStorage": "SINGLE_KEY_PER_USER_FLAPPING",
        "presenceDelivery": "PUSH_ALL_160_FRIENDS",
        "presencePushFramesPerSec": 400000,
        "typingThrottleAndCap": "NONE",
        "typing500MembersFramesPerSec": 24950,
        "groupFanoutMode": "PER_USER_PUBLISH",
        "megaGroupFramesPerMsg": 15000,
        "e2eeGroupMode": "PAIRWISE_O_M_PER_MSG",
        "pairwiseEncryptionsFor50Msgs": 7450
      },
      "blindSpots": [
        "Push Presence toi 160 ban tao 400,000 goi/s; dong 1 tab gay bao OFFLINE gia",
        "Khong debounce va khong tat typing > 100 nguoi gay 24,950 khung/s chi rieng 1 nhom 500 nguoi",
        "Fan-out Per-User ton 15,000 khung/tin thay vi 48 khung Manifold; E2EE Pairwise ton 7450 lan ma hoa cho 50 tin"
      ]
    }
  ]
}</div>

<div class="callout warn"><p><strong>Assumptions vs. measured outputs:</strong> All back-of-the-envelope parameters in this lab — including <code>60 KiB/conn</code>, <code>4 recipients/msg × 1.5 devices</code> (≤ 6 distinct target gateways/msg), <strong>50% of a killed gateway's connections reconnecting in the first second</strong> (2 s retry burst, 3 s Auth timeout), <code>$140/gateway</code>, <code>$120/Redis node</code>, <code>$150/TB-mo</code> NVMe, <code>$15/TB-mo</code> R2, <code>$23/TB-mo + $90/TB egress</code> S3, <code>2.5 ms</code> SQL row lock, and <code>40,000 heartbeat/s/shard</code> — are explicit model assumptions overrideable via environment variables. Accordingly, <code>HardKill 18,750/s</code>, <code>AuthStorm 22,500/s</code>, and <code>503=33,000 / 68,000</code> are <strong>model outputs</strong>, whereas the local TCP RFC 6455 run (<code>24/36</code> vs. <code>36/36</code>), Redis 8.2.2 benchmarks, SQLite runs, gzip ratios, and <code>node:crypto</code> timings are <strong>live measurements</strong>. Real cloud bills and timings depend on your hardware, TLS offload, and provider pricing.</p></div>

<h3>3. Three-tier hints (open the next tier only when stuck)</h3>
<p>Copy <code>01-khung-bat-dau.mjs</code> to your own working script and attempt one gate at a time. Read Tier 1 first; move to Tier 2 or Tier 3 only when you hit a wall.</p>

<div class="callout ok">
  <p><strong>Tier 1 — Direction of thought (which mechanism fixes each failure):</strong></p>
  <ul>
    <li><strong>Gate 1:</strong> Separate "who holds which user's socket" (<code>sess:{uid}</code> Hash + gateway heartbeat lease <code>gw:alive:{gwId}</code>) from message transport (<code>SUBSCRIBE gw:{id}</code> or Redis 7+ <code>SSUBSCRIBE</code>/<code>SPUBLISH</code>). Each live gateway renews <code>SET gw:alive:{gwId} 1 EX 15</code> every ~5 s (so 3 missed heartbeats expire the lease on crash), and <code>sess:{uid}</code> carries a sliding TTL (e.g., <code>EXPIRE sess:{uid} 86400</code> refreshed on connect/heartbeat, or a periodic sweep) so users who never come back do not leak keys in Redis forever. During deploys, stop routing new connections to the old gateway first, then send RFC 6455 Close <code>1001 Going Away</code> in staggered waves with jitter.</li>
    <li><strong>Gate 2:</strong> Never allocate <code>seq</code> outside the database transaction. Put idempotency lookup, <code>last_seq + 1</code>, message insert, outbox insert, and sender's own read-cursor bump inside one <code>BEGIN IMMEDIATE</code> transaction. Keep a separate monotonic <code>event_seq</code> for edits and tombstones, and switch long-offline clients to <code>SNAPSHOT_REQUIRED</code> past <code>DELTA_CAP</code>.</li>
    <li><strong>Gate 3:</strong> Shard by <code>(channel_id, bucket)</code> so Page 1 touches <code>1/S</code> shards instead of <code>S/S</code>. Deduplicate concurrent identical reads in an in-flight <code>Map</code> (Request Coalescing). Archive cold buckets to gzipped NDJSON with SHA-256 verification before deleting from hot storage, and mask GDPR deletes via a lightweight <code>cold_tombstones</code> overlay.</li>
    <li><strong>Gate 4:</strong> Store one Hash field per device in <code>presence:u:{uid}</code> with Redis 7.4+ <code>HEXPIRE</code> (verified live here on 8.2.2), keep <code>lastSeen</code> in a separate key, gate typing with <code>SET ... NX PX</code> and turn it off above <code>100</code> members, batch group fan-out by destination gateway (Manifold), and encrypt group chats once per message with a shared Sender Key rotated on removal.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>Tier 2 — Specific traps to guard against when coding:</strong></p>
  <ul>
    <li><strong>Gate 1 traps:</strong> Avoid <code>MGET</code> across multiple <code>gw:alive:{gwId}</code> keys because Redis Cluster throws <code>CROSSSLOT</code> — <strong>and watch out in <code>ioredis 5.11.1</code> <code>Cluster</code>:</strong> even a manual <code>redis.pipeline()</code> containing <code>GET</code> calls on keys in different slot allocation groups is rejected by <code>Pipeline.js</code> (<code>All keys in the pipeline should belong to the same slots allocation group</code>)! Instead, call <code>Promise.all(ids.map(id =&gt; redis.get('gw:alive:' + id)))</code> with <code>enableAutoPipelining: true</code> (so <code>ioredis</code> automatically groups pipelines per target node), or place a shared hash-tag on the small set of gateway lease keys (e.g., <code>gw:{lease}:gw-2</code>). Note that our single-node local Redis demo does <em>not</em> exercise this multi-node Cluster constraint. Remember to renew <code>SET gw:alive:{id} 1 EX 15</code> every ~5 s and set a sliding TTL (or periodic sweep) on <code>sess:{uid}</code>. Never blindly <code>HDEL</code> a stale device without a Lua compare-and-delete on <code>connId</code> and <code>expiresAt</code> (otherwise you wipe a freshly reconnected device). And remember: sending Close <code>1001</code> to all 45,000 sockets in the same millisecond creates the exact same Auth storm as <code>kill -9</code> unless you stagger batches with jitter!</li>
    <li><strong>Gate 2 traps:</strong> Always check <code>(conversation_id, sender_id, client_msg_id)</code> <em>before</em> incrementing <code>last_seq</code> (so retries never burn sequence numbers), verify <code>payload_hash</code> (return <code>422 IDEMPOTENCY_PAYLOAD_MISMATCH</code> if the body changed), clamp <code>PUT /read-cursor</code> to <code>&lt;= last_seq</code> so a forged <code>999999</code> cannot corrupt unread counters forever, and auto-advance the sender's own <code>last_read_seq</code>.</li>
    <li><strong>Gate 3 traps:</strong> Cross-bucket pagination must seamlessly spill from <code>bucket N</code> into <code>bucket N-1</code> when fewer than <code>limit</code> rows remain. On Node.js, verify the re-read archive's SHA-256 and line count from disk <em>before</em> deleting hot rows, and write the manifest first so readers always check the manifest before hot rows disappear.</li>
    <li><strong>Gate 4 traps:</strong> In Redis 7.4+ (run live here on 8.2.2), use <code>HGETALL</code> (not <code>HLEN</code>) when reading <code>HEXPIRE</code> hashes so lazily-expired fields are never miscounted. In Node.js <code>node:crypto</code>, X25519 uses <code>generateKeyPairSync('x25519')</code> + <code>diffieHellman()</code> — calling <code>createECDH('x25519')</code> throws <code>ERR_CRYPTO_INVALID_CURVE</code>! Also note clearly that static-static X25519 in a learning demo does <em>not</em> provide Forward Secrecy — production E2EE upgrades to <strong>X3DH</strong> (asynchronous initial key handshake using pre-keys when the recipient is offline) and <strong>Double Ratchet</strong> (deriving a fresh encryption key on every message) <em>(not yet taught in Chapter 7 — upgrade path only)</em>.</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>Tier 3 — Near-solution data structures and test invariants:</strong></p>
  <ul>
    <li><strong>Gate 1:</strong> Start Redis 8.2.2 via <code>batRedisTam(18746)</code>, run <code>psubscribe</code> vs. <code>subscribe</code> vs. <code>ssubscribe</code>/<code>spublish</code> (<code>smessage</code>) for <code>G=6, N=1200</code> (exact <code>6.0×</code> reduction), bind <code>gw-old:18747</code>, <code>gw-new:18748</code>, and <code>lb:18749</code> using minimal RFC 6455 frames, and compare <code>HardKill</code> vs. 4-wave <code>GracefulDrain</code>.</li>
    <li><strong>Gate 2:</strong> Create SQLite tables <code>conversations(id, last_seq, last_event_seq)</code>, <code>messages(conversation_id, seq, sender_id, client_msg_id, payload_hash, body, deleted, version)</code> with <code>UNIQUE(conversation_id, sender_id, client_msg_id)</code>, <code>outbox_events</code>, and <code>read_cursors</code>. Compare state SHA-256 across <code>iPhone</code> and <code>MacBook</code> after dropping <code>seq=5,6</code> and applying <code>MESSAGE_EDITED</code> + <code>MESSAGE_DELETED</code>.</li>
    <li><strong>Gate 3:</strong> Open <code>S=4</code> in-memory SQLite shards for <code>message_id</code> vs. <code>(channel_id, bucket)</code>, wrap <code>fakeDbRead</code> with a 20-slot semaphore to expose real queueing delay under <code>400</code> concurrent readers without coalescing, and write <code>bucket-0.ndjson.gz</code> / <code>bucket-1.ndjson.gz</code> in <code>fs.mkdtempSync()</code> (always removed in <code>finally</code>).</li>
    <li><strong>Gate 4:</strong> Use <code>redis.call('HEXPIRE', pKey, '1', 'FIELDS', '1', 'phone_ios')</code> and <code>2 s</code> for <code>laptop_mac</code>; run 12 keystrokes <code>60 ms</code> apart against <code>SET typKey 1 PX 400 NX</code>; benchmark <code>Per-User</code> (<code>600 × 40 = 24,000</code> frames) vs. <code>Manifold</code> (<code>6 × 40 = 240</code> frames); and prove AES-256-GCM rejects a 1-bit flip and AAD swap while Sender Key v2 blocks evicted member <code>#7</code>.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "my single-node Redis demo proved Cluster pipelining and Sharded Pub/Sub scaling" or "my static X25519 demo is production Signal".</strong> Both are classic over-claims in design reviews and interviews. First, running <code>Promise.all(GET)</code> + <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> on one local <code>redis-server 8.2.2</code> verifies the Redis 7+ API and the <code>G×</code> reduction over <code>PSUBSCRIBE</code>, but it does <em>not</em> exercise Redis Cluster's multi-node slot-group routing or measure the <code>1/M</code> inter-shard reduction of Sharded Pub/Sub (which requires at least 3 nodes started with <code>--cluster-enabled yes</code> and <code>ioredis.Cluster</code>). Second, static-static X25519 + AES-256-GCM proves server blindness and tamper detection, but lacks Forward Secrecy and Post-Compromise Security — production E2EE requires <strong>X3DH</strong> (offline pre-key handshake) and <strong>Double Ratchet</strong> (per-message key rotation) <em>(not yet taught in Chapter 7 — upgrade path only)</em>. Always state the exact boundary of what your prototype verified.</p></div>

<h3>4. Grading rubric for Lab 7 (10 points total)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>Pass condition (verifiable from code &amp; real output)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Gate 1 — Gateway, Routing &amp; Graceful Drain (7.1)</strong></td><td>2.5</td><td>Computes 48-gateway sizing/cost under the shared 4-recipient model; runs real Redis 8.2.2 <code>Promise.all(GET)</code> with <code>enableAutoPipelining: true</code> + <code>sess:{uid}</code> TTL + Lua conditional <code>HDEL</code> + <code>PSUBSCRIBE</code> vs. <code>SPUBLISH</code> (<code>6.0×</code> reduction); proves <code>4008 SLOW_CONSUMER</code>, Blue/Green RFC 6455 (<code>36/36</code> vs. <code>24/36</code>), and <code>0</code> modeled Auth <code>503</code> under Drain+Jitter.</td></tr>
    <tr><td><strong>Gate 2 — Ordering, Idempotency &amp; Sync (7.2)</strong></td><td>2.5</td><td>Proves outside-tx gaps vs. <code>BEGIN IMMEDIATE</code> (<code>0</code> gaps + rollback safety), scoped <code>UNIQUE</code> + <code>422</code> mismatch + Outbox, clamped Watermark (<code>9 → 9 → 11</code>) + sender auto-advance, Holdback + <code>event_seq</code> tombstones matching SHA-256, and <code>SNAPSHOT_REQUIRED</code>.</td></tr>
    <tr><td><strong>Gate 3 — Sharding, Coalescing &amp; Tiering (7.3)</strong></td><td>2.5</td><td>Computes 5-year All-NVMe vs. Hot+R2 savings (<code>94.0%</code>) and 100 MB bucket sizing; proves <code>1/4</code> shard read + cross-bucket 60-msg continuity, Coalescing (<code>400 → 1</code> DB hit), Verify-before-Delete <code>.ndjson.gz</code> + Cold LRU Cache, and GDPR <code>cold_tombstones</code> leaving archive SHA-256 intact.</td></tr>
    <tr><td><strong>Gate 4 — Presence, Groups &amp; E2EE (7.4)</strong></td><td>2.5</td><td>Separates Redis Presence CPU shards from RAM; runs real <code>HEXPIRE</code> (0 false offline), <code>SET NX PX</code> typing gate + hard-off &gt; 100, Manifold Batching (<code>100.0×</code> fewer Redis frames), and real <code>node:crypto</code> X25519 + AES-256-GCM + Safety Number + Sender Key v2 eviction.</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Audit blind spots</span><span class="lz-d">Run <code>01-khung-bat-dau.mjs</code> to capture all four failing metrics before writing a single fix.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pass Gates 1–4 live</span><span class="lz-d">Verify real Redis 8.2.2, RFC 6455 TCP, SQLite shards, gzip tiering, and X25519/AES-GCM invariants.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Stress-test assumptions</span><span class="lz-d">Push <code>3M</code> users, <code>650 msg/s</code> hot room, <code>30d</code> hot tier, <code>1,200</code> group, and <code>300</code> E2EE peers to observe threshold shifts.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Ship Milestone 7</span><span class="lz-d">Port the audit into your own project's <code>docs/07-chat-and-presence.md</code>, prototype, <code>ADR-008</code>, and <code>milestone-7</code> tag.</span></div>
</div>

<h3>✅ Reference solution (read only after trying)</h3>
<p>The complete runnable reference solution lives in <code>chay/sysd-7-5-lab/02-loi-giai-tham-khao.mjs</code>. It spins up a temporary local <code>redis-server 8.2.2</code> on port <code>18746</code> (via <code>cong-cu/redis-tam.mjs</code>), binds local RFC 6455 WebSocket gateways and a mini TCP load balancer on ports <code>18747–18749</code>, runs <code>node:sqlite</code> (in-memory and temporary disk DB), compresses cold buckets with <code>node:zlib</code>, executes real X25519 + HKDF-SHA256 + AES-256-GCM in <code>node:crypto</code>, and tears down every socket, Redis server, and temp folder cleanly inside <code>finally</code>. Below are the core excerpts across the four gates:</p>

<pre><code class="language-javascript">// chay/sysd-7-5-lab/02-loi-giai-tham-khao.mjs (core excerpts from all 4 gates)
// 1. Gate 1: Sliding TTL on sess:{uid} + Promise.all(GET) with enableAutoPipelining: true (cluster-safe; single-node demo does not prove multi-node Cluster) + Lua conditional HDEL + Sharded SPUBLISH
// Each live gateway renews SET gw:alive:{id} 1 EX 15 every ~5 s
await redis.expire(sessKey, 86_400);
const leaseVals = await Promise.all(entries.map((e) =&gt; redis.get('gw:alive:' + e.gwId)));
const luaCondHdel = [
  "local cur = redis.call('HGET', KEYS[1], ARGV[1])",
  "if not cur then return 0 end",
  "local obj = cjson.decode(cur)",
  "if obj.connId == ARGV[2] and obj.expiresAt == tonumber(ARGV[3]) then",
  "  return redis.call('HDEL', KEYS[1], ARGV[1])",
  "end",
  "return 0"
].join('&#92;n');
// Sharded Pub/Sub (Redis 7+): subs[i].on('smessage', ...) + ssubscribe('sgw:gw-1') + spublish('sgw:gw-1', ...)

// 2. Gate 2: Atomic seq + Scoped Idempotency + Outbox + Auto-advance sender cursor inside BEGIN IMMEDIATE
db.exec('BEGIN IMMEDIATE');
const existing = db.prepare(
  'SELECT seq, payload_hash FROM messages WHERE conversation_id = ? AND sender_id = ? AND client_msg_id = ?'
).get(cid, senderId, clientMsgId);
if (existing) {
  db.exec('COMMIT');
  if (existing.payload_hash !== pHash) return { status: 422, code: 'IDEMPOTENCY_PAYLOAD_MISMATCH' };
  return { status: 200, replayed: true, seq: existing.seq };
}
const row = db.prepare(
  'UPDATE conversations SET last_seq = last_seq + 1, last_event_seq = last_event_seq + 1 WHERE id = ? RETURNING last_seq, last_event_seq'
).get(cid);
// INSERT messages + INSERT outbox_events + UPDATE read_cursors (MAX) -&gt; COMMIT (ROLLBACK leaves 0 gaps)

// 3. Gate 3: Request Coalescing + Verify-before-Delete + GDPR cold_tombstones overlay
const inflight = new Map();
const coalescedRead = (key) =&gt; {
  if (inflight.has(key)) return inflight.get(key);
  const p = fakeDbRead('yes').finally(() =&gt; inflight.delete(key));
  inflight.set(key, p);
  return p;
};
// Cold archive: write .ndjson.gz -&gt; reread from disk -&gt; verify SHA-256 &amp; line count -&gt; INSERT manifest -&gt; DELETE hot rows

// 4. Gate 4: Redis 7.4+ HEXPIRE (run live on 8.2.2) multi-device + Typing NX PX + Manifold batch + X25519/AES-256-GCM
await redis.hset('presence:u:u_minh', 'phone_ios', 'gw-2', 'laptop_mac', 'gw-5');
await redis.call('HEXPIRE', 'presence:u:u_minh', '1', 'FIELDS', '1', 'phone_ios');
await redis.call('HEXPIRE', 'presence:u:u_minh', '2', 'FIELDS', '1', 'laptop_mac');
const alice = generateKeyPairSync('x25519');
const bob = generateKeyPairSync('x25519');
const shared = diffieHellman({ privateKey: alice.privateKey, publicKey: bob.publicKey });</code></pre>

<p><strong>Run 1 — Default GuildTalk pre-Hackathon scale</strong> (measured on the authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2 — millisecond timings vary slightly per machine and run; Node 22.13+ runs <code>node:sqlite</code> without flags, older 22.5–22.12 needs <code>--experimental-sqlite</code>):</p>
<pre><code class="language-bash">node chay/sysd-7-5-lab/02-loi-giai-tham-khao.mjs</code></pre>
<div class="out">=== CUA 1 (7.1): GATEWAY WEBSOCKET, DINH TUYEN, SHARDED PUB/SUB &amp; DRAIN ===
[1A Uoc luong] 1,200,000 online x 1.5 thiet bi = 1,800,000 ket noi | RAM socket tho: 103.0 GiB | 40 active -&gt; 48 gateway (+20% HA)
[1A Pub/Sub]   PSUBSCRIBE: 2,880,000/s (87.5% rac) vs Dich danh/Sharded (4 nguoi nhan x 1.5 TB &lt;= 6 GW/tin): 360,000/s (0.0% rac, giam 8.0x)
[1A Drain/Cost] 1 GW (37,500 conn): Mo hinh HardKill (50%/s) 18,750/s -&gt; Drain 90s 417/s | Chi phi rieng tang ket noi: $14,814/thang ($8.23/1k conn/mo)
[1B Registry]  Live=[phone_ios@gw-2, laptop_mac@gw-5] | Lua don luoi co dieu kien: 1 (tablet_old@gw-99) | Con lai trong sess:u_minh: 2 (TTL=86400s)
[1B RedisPub]  G=6, N=1200: PSUBSCRIBE=7200 khung (rac 83.3%, 10.7 ms) | Targeted=1200 (2.7 ms) | Sharded SPUBLISH=1200 (0.0% rac, 2.8 ms, giam 6.0x)
[1B Backpres]  sock_fast=OPEN (100/100, maxQ=1) | sock_elevator=4008 SLOW_CONSUMER tai khung #65 (maxQ=64, 16.0 KiB)
[1C BlueGreen] HardKill=24/36 (mat 12, 1001=0, dutNgang=12, dinhNoiLai=12) | GracefulDrain=36/36 (mat 0, 1001=12, dutNgang=0, dinhNoiLai=3)
[1C AuthStorm] (Mo hinh, 50%/s trong cua so 2s) 45,000 conn, tran Auth 4,000/s: HardKill/NoJitter dinh 22,500/s (562.5%, mo hinh 503=33,000) | Drain+Jitter 90s dinh 500/s (12.5%, mo hinh 503=0)

=== CUA 2 (7.2): THU TU SEQ, SCOPED IDEMPOTENCY, WATERMARK &amp; DONG BO DA THIET BI ===
[2A Lock/Rec]  Tran khoa dong SQL=400 tx/s | Kenh nong 480/s = 120.0% -&gt; CHUYEN ACTOR/SNOWFLAKE | Bien nhan: 72,000/s (6,220,800,000 dong/ngay) vs Watermark 12,000 UPDATE/s (giam 6.0x)
[2A Idem/Snap] Idempotency Redis 24h=185.39 GiB vs Tang nong 15p=1.93 GiB (giam 96.0x) | Offline 14d: Delta 7.15 MiB (500 req) vs Snapshot 23.2 KiB (1 req, giam 315x)
[2B SQLiteTx]  Ngoai tx lo hong=[3,7] | Trong BEGIN IMMEDIATE: created=11, replayed=5, rollback=2, loHong=0, outbox=11 | Doi noi dung=422 IDEMPOTENCY_PAYLOAD_MISMATCH | Khac sender=201 seq=11
[2B Watermark] u_linh: read(9)-&gt;9, goiTre(2)-&gt;9, giaMao(999999)-&gt;kepTran=11 | Tu day nguoi gui: u_an=10, u_minh=11
[2C MultiDev]  Rot WS seq=5,6: gapFetch=1, khop iPhone=true (hash=ed73ff5bf851) | Edit/Delete event_seq=12,13: khop=true (hash=8814c9e0f4d4)
[2C Offline]   iPad-Cu lo 133 su kien (&gt; DELTA_CAP=50) -&gt; SNAPSHOT_REQUIRED, chi tai 20 tin (seq 112..131)

=== CUA 3 (7.3): PHAN MANH BUCKET, COALESCING &amp; PHAN TANG NONG-LANH + GDPR ===
[3A 5y Cost]   2.84T tin (965.0 TB tho): All-NVMe=$334,373/mo vs Hot 90d+R2=$19,930/mo (tiet kiem 94.0%, 16.8x) | Hot+S3=$24,015/mo
[3A Partition] Nhom 50 nguoi (10d)=17.0 MB (OK) | Kenh Hackathon 350k/ngay: Khong bucket=217,175 MB -&gt; 10d=1,190 MB -&gt; 1d=119.0 MB
[3B Sharding]  message_id cham 4/4 manh (115 dong) vs (cid,bucket) Trang 1 cham 1/4 manh [b2@s1] (30 dong, khop=true) | Trang 2 [b2@s1(10)+b1@s0(20)], 60 tin giam dan=true
[3B Tomb/Coal] Tombstone scan: 30,000-&gt;10 song (0.75 ms) vs sau compact 10-&gt;10 (0.01 ms) | Coalescing (400 readers): 400 DB hits (277.2 ms) -&gt; 1 DB hit (13.4 ms, giam 400x, hopLe=true)
[3C Hot-&gt;Cold] hot 8,000 -&gt; 4,000 dong | b0: 164.9-&gt;11.2 KiB (14.8x, sha=6a0a5e274aec), b1: 164.9-&gt;11.2 KiB (14.7x, sha=4fcbdc8da610)
[3C Seamless]  Trang1 [HOT:14 + COLD:26] | Trang2 [COLD:40] | DiskRead=1, CacheHit=1, 80 tin lien mach=true | GDPR #1003995 body="[deleted]", fileLanhKhongDoi=true

=== CUA 4 (7.4): PRESENCE HEXPIRE, TYPING GATE, MANIFOLD BATCH &amp; E2EE ===
[4A Presence]  HB 30s=60,000/s -&gt; 2 shard CPU (4 nut HA) trong khi RAM chi 0.59 GiB (1 shard RAM) | Push 160 ban: 400,000/s ($7,963/mo) vs Lazy 14 nguoi: 35,000/s ($697/mo, giam 11.4x)
[4A NhomLon]   Mega 60,000 (15,000 online) tren 48 GW: Per-User=15,000 vs Manifold=48 khung/tin (giam 312.5x) | Typing cap &gt; 100 -&gt; TAT 100%
[4B HEXPIRE]   T=0s ONLINE [phone_ios,laptop_mac] -&gt; T=1.15s ONLINE [laptop_mac] (bao OFFLINE gia=false) -&gt; T=2.25s OFFLINE [] (co lastSeen=true)
[4B Typing]    12 phim go -&gt; 2 broadcast (giam 83.3%, 0 ghi DB) | Ngay sau=true -&gt; Sau TTL=false | Nhom 500 nguoi cho phep=false
[4B Manifold]  M=600, G=6, 40 tin: Per-User=24,000 khung (73.4 ms) vs Manifold=240 khung (2.0 ms, giam 100.0x, giaoDu=true)
[4C E2EE 1-1]  X25519 khop=true | ServerMu=true | GiaiMa=true | ChanSua1Byte=true | ChanReplayAAD=true | BatMITM=true
[4C SenderKey] M=150, 50 tin: Pairwise=7,450 lan (340.5 KiB, 181.3 ms) vs SenderKeys=50 lan gui (2.3 KiB + 8.7 KiB phat khoa, 1.2 ms, giam 149x gui) | Rekey v2 (148 goi/1 sender): #0 doc=true, chan #7=true

[TONG KET] TAT CA 4 CUA LAB 7 (GUILDTALK) DEU DAT!</div>

<p><strong>Run 2 — Stress scenario (2.5× users, tighter hot tier, heavier group &amp; E2EE load):</strong> Notice how changing environment variables immediately flips architectural thresholds — gateways jump <code>48 → 136</code> (PSUBSCRIBE waste under the 4-recipient × 1.5-device model climbs from <code>87.5%</code> to <code>95.6%</code>, cutting frames <code>8.0× → 22.7×</code>; in 1-on-1 DMs the multiplier is even higher, while mega-channels cap at <code>G</code> via Manifold in Gate 4), shrinking the hot window to <code>30 days</code> cuts storage cost to <code>$9,056/mo</code> (<code>97.3%</code> savings vs. All-NVMe, beating S3 by <code>$7,298/mo</code> under <code>60 TB/mo</code> cold reads), Presence CPU doubles to <code>4 shards / 8 nodes</code> while RAM stays at just <code>1.47 GiB</code>, Manifold jumps to <code>200.0×</code> fewer frames, and Sender Keys cuts encryption work by <code>299×</code> (<code>343.6 ms → 1.2 ms</code>):</p>
<pre><code class="language-bash">CONCURRENT_USERS=3000000 CONNS_PER_GW=40000 DRAIN_WINDOW_S=180 STORM_CONNS=80000 AUTH_CAP_PER_SEC=4000 HOT_CONV_MSG_PER_SEC=650 HOT_DAYS=30 COLD_READ_TB_MO=60 CONCURRENT_READERS=600 GROUP_MEMBERS=1200 E2EE_GROUP_SIZE=300 node chay/sysd-7-5-lab/02-loi-giai-tham-khao.mjs</code></pre>
<div class="out">=== CUA 1 (7.1): GATEWAY WEBSOCKET, DINH TUYEN, SHARDED PUB/SUB &amp; DRAIN ===
[1A Uoc luong] 3,000,000 online x 1.5 thiet bi = 4,500,000 ket noi | RAM socket tho: 257.5 GiB | 113 active -&gt; 136 gateway (+20% HA)
[1A Pub/Sub]   PSUBSCRIBE: 8,160,000/s (95.6% rac) vs Dich danh/Sharded (4 nguoi nhan x 1.5 TB &lt;= 6 GW/tin): 360,000/s (0.0% rac, giam 22.7x)
[1A Drain/Cost] 1 GW (33,088 conn): Mo hinh HardKill (50%/s) 16,544/s -&gt; Drain 180s 184/s | Chi phi rieng tang ket noi: $27,134/thang ($6.03/1k conn/mo)
...
[1C AuthStorm] (Mo hinh, 50%/s trong cua so 2s) 80,000 conn, tran Auth 4,000/s: HardKill/NoJitter dinh 40,000/s (1000.0%, mo hinh 503=68,000) | Drain+Jitter 180s dinh 445/s (11.1%, mo hinh 503=0)
...
[2A Lock/Rec]  Tran khoa dong SQL=400 tx/s | Kenh nong 650/s = 162.5% -&gt; CHUYEN ACTOR/SNOWFLAKE | Bien nhan: 72,000/s (6,220,800,000 dong/ngay) vs Watermark 12,000 UPDATE/s (giam 6.0x)
...
[3A 5y Cost]   2.84T tin (965.0 TB tho): All-NVMe=$334,373/mo vs Hot 30d+R2=$9,056/mo (tiet kiem 97.3%, 36.9x) | Hot+S3=$16,354/mo
...
[3B Tomb/Coal] Tombstone scan: 30,000-&gt;10 song (0.75 ms) vs sau compact 10-&gt;10 (0.04 ms) | Coalescing (600 readers): 600 DB hits (401.2 ms) -&gt; 1 DB hit (13.5 ms, giam 600x, hopLe=true)
...
[4A Presence]  HB 30s=150,000/s -&gt; 4 shard CPU (8 nut HA) trong khi RAM chi 1.47 GiB (1 shard RAM) | Push 160 ban: 400,000/s ($7,963/mo) vs Lazy 14 nguoi: 35,000/s ($697/mo, giam 11.4x)
[4A NhomLon]   Mega 60,000 (15,000 online) tren 136 GW: Per-User=15,000 vs Manifold=136 khung/tin (giam 110.3x) | Typing cap &gt; 100 -&gt; TAT 100%
...
[4B Manifold]  M=1200, G=6, 40 tin: Per-User=48,000 khung (131.8 ms) vs Manifold=240 khung (3.4 ms, giam 200.0x, giaoDu=true)
...
[4C SenderKey] M=300, 50 tin: Pairwise=14,950 lan (683.3 KiB, 343.6 ms) vs SenderKeys=50 lan gui (2.3 KiB + 17.5 KiB phat khoa, 1.2 ms, giam 299x gui) | Rekey v2 (298 goi/1 sender): #0 doc=true, chan #7=true

[TONG KET] TAT CA 4 CUA LAB 7 (GUILDTALK) DEU DAT!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating real production chat as "one big architecture" instead of separating hot, cold, and ephemeral failure domains.</strong> Look at Slack's 04/01/2021 outage (reconnecting clients after the holidays with cold caches overloaded AWS Transit Gateways) and Slack's 2-22-22 incident (a 25% Consul rollout flushed Memcached nodes and unleashed scatter queries across Vitess/MySQL until API boot throttling stabilized connected users). If Presence, Typing, Cold History, and Core Messaging share one Redis cluster or one database pool, a typing burst or cold-scroll spike takes down core message delivery. Always isolate ephemeral traffic (Presence/Typing, fail-open under overload) from durable message writes and cold-history reads.</p></div>

<h3>What if… &amp; Adversary view: Four failure and abuse checks</h3>
<p>Before signing off any chat design doc, run through both unexpected operational failures and deliberate abuse paths:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if Redis Presence dies during Hackathon peak?</div><div class="lz-nsub"><strong>Fail-open:</strong> Core message delivery continues through the DB + Gateway Pub/Sub cluster while the UI hides green dots cleanly — never let ephemeral presence take down message writes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Attacker spoofs <code>client_msg_id</code> or <code>read-cursor = 999999</code></div><div class="lz-nsub">Scope idempotency by <code>(conversation_id, sender_id, client_msg_id)</code> with SHA-256 <code>payload_hash</code> (<code>422</code> on mutation) and clamp read cursors to <code>&lt;= conversations.last_seq</code> on the server.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Attacker floods typing / <code>@everyone</code> or leaves slow sockets open</div><div class="lz-nsub">Enforce <code>SET ... NX PX</code> debounce + hard-disable typing above <code>100</code> members, rate-limit mentions, and evict slow consumers with Close <code>4008 SLOW_CONSUMER</code> at <code>maxOutboundQueue</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Compromised server tries to MITM or replay E2EE frames</div><div class="lz-nsub">Bind <code>room|seq|keyVersion</code> into AES-256-GCM AAD to block cross-channel replay, expose out-of-band Safety Numbers to detect MITM keys, and rotate Sender Keys immediately on member eviction.</div></div></div>
</div>

<h3>🚀 Stretch challenges (for going deeper)</h3>
<ul>
  <li><strong>Challenge 1 — Real 3-node Redis Cluster <code>SPUBLISH</code> benchmark:</strong> Spin up three local <code>redis-server 8.2.2</code> instances with <code>--cluster-enabled yes</code> (using <code>ioredis.Cluster</code>) and measure the real <code>1/M</code> inter-shard reduction of <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> compared to classic <code>PUBLISH</code>/<code>SUBSCRIBE</code>. <strong>Port trap:</strong> by default Redis Cluster opens a cluster bus port at <code>client_port + 10000</code> (so nodes on <code>18740–18742</code> would open <code>28740–28742</code>, outside the course's <code>18700–18749</code> demo range and failing cluster init if blocked). Pass <code>--cluster-port</code> explicitly so all six ports stay inside <code>18740–18745</code> (client ports <code>18740, 18741, 18742</code> paired with bus ports <code>--cluster-port 18743, 18744, 18745</code>) — or on your own machine ensure bus ports <code>28740–28742</code> are free.</li>
  <li><strong>Challenge 2 — Multi-channel packed cold archive with byte-range manifest:</strong> In <code>giaiCua3()</code>, instead of writing one <code>.ndjson.gz</code> per <code>(channel, bucket)</code> (which explodes R2 Class A <code>PUT</code> calls at global scale), pack 20 small channels into one sorted block file and store <code>(channel_id, bucket, byte_offset, byte_length)</code> in <code>archive_manifests</code> so reads seek only the exact slice.</li>
  <li><strong>Challenge 3 — Lazy Sender Key rekeying under mass-kick storms:</strong> Extend <code>giaiCua4()</code> so kicking 15 spammers within 5 seconds marks the room <code>dirty</code> instead of triggering 15 immediate rekeys, then rotates Sender Key v2 once on the next message send — cutting <code>15 × O(M)</code> down to <code>1 × O(M)</code>.</li>
</ul>

<h3>🛠 Milestone 7: Chat, Sync, Storage &amp; Presence Dossier + ADR-008 for your project</h3>
<p>Extend your Git repository <code>my-system-design-portfolio/</code> (tagged <code>milestone-6</code> in <a href="/courses/system-design/learn?lessonSlug=sysd-6-5-lab">Lab 6</a>) by designing the <strong>real-time messaging, multi-device sync, multi-year storage, and presence/group layer</strong> for the <strong>capstone topic you registered in <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · docs/07-chat-and-presence.md</span><span class="lz-v">Complete Chapter 7 design doc for your topic: WebSocket gateway sizing + graceful drain plan (or honest proof why 1 VPS + Socket.IO / HTTP suffices at Stage 1), ordering &amp; sync schema (<code>seq</code>, scoped idempotency, Watermark, <code>event_seq</code>, <code>DELTA_CAP</code>), 5-year storage + R2 cold-tier cost sheet + GDPR overlay, and Presence/Typing/Group caps (plus whether E2EE is in or out of scope and why).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · prototypes/07-chapter7-chat-presence.mjs</span><span class="lz-v">Runnable Node.js + Redis 7.4+ (verified on 8.2.2) + <code>node:sqlite</code> + <code>node:crypto</code> script verifying routing/drain, atomic <code>seq</code> + idempotency + Watermark + sync convergence, sharded/tiered storage + GDPR tombstone, and <code>HEXPIRE</code> presence + Manifold batching (or E2EE if required) using your project's own numbers.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · prototypes/07-chapter7-chat-presence.txt</span><span class="lz-v">Verbatim terminal output from running your prototype at default scale and at 2.5×–3× stress scale.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · docs/12-adrs/008-realtime-chat-storage-and-presence.md</span><span class="lz-v">One-page ADR documenting rejected options (global <code>PSUBSCRIBE</code>, Hard-Kill deploys, outside-tx <code>seq</code>, per-message receipt tables, All-NVMe 5-year storage, Push-to-all-friends presence, naive E2EE breaking search/moderation) and exact numeric thresholds to revisit each choice.</span></div>
</div>

<p><strong>What Milestone 7 means for each registered topic:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Gateways &amp; Sync (7.1–7.2)</th><th>Multi-year Storage (7.3)</th><th>Presence, Groups &amp; E2EE (7.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI at scale (Default)</strong></td><td>Student–TA lab support chat &amp; live IoT incident rooms across 50 universities: Session Registry + graceful drain with jitter; <code>BEGIN IMMEDIATE</code> atomic <code>seq</code> + scoped idempotency + Watermark + <code>SNAPSHOT_REQUIRED</code> for laptops reopened between semesters</td><td>PostgreSQL monthly <code>PARTITION BY RANGE</code> for hot 90 days + Verify-before-Delete R2 cold archive for 5-year lab audit logs; Request Coalescing on campus-wide announcement channels; <code>cold_tombstones</code> for student data deletion</td><td>Per-device <code>HEXPIRE</code> presence for TAs on duty (linking directly to CT Work's 60 s lease/heartbeat pattern on <code>cuongthai.com</code>); Lazy Viewport for lab rosters; hard-disable typing &gt; 100; E2EE explicitly <strong>out of scope</strong> for LabFlow audit/AI-assistant rooms (documented in ADR-008)</td></tr>
    <tr><td><strong>2. Online learning &amp; student community</strong></td><td>Course Q&amp;A channels &amp; study-group chat: Targeted/Sharded Pub/Sub + RFC 6455 <code>1001</code> drain; Holdback gap recovery &amp; <code>event_seq</code> for edited code snippets and moderated deletes</td><td><code>(channel_id, bucket)</code> 10-day sharding so popular intro-course channels stay under 100 MB; archive finished semesters to R2 (saving &gt;90% vs. All-NVMe)</td><td>Lazy Viewport online list inside large 500-student courses; Manifold gateway batching for lecture live-chat; typing cap at 100 members</td></tr>
    <tr><td><strong>3. Event ticketing &amp; clinic appointments</strong></td><td>Doctor–patient pre-visit chat &amp; organizer support desk: strict <code>seq</code> + scoped idempotency so medical/booking messages never duplicate on hospital Wi-Fi drops; monotonic read receipts</td><td>Hot 90-day SQL + encrypted R2 cold archive with strict SHA-256 manifest verification and <code>cold_tombstones</code> retention policy</td><td>Doctor online/away status via <code>HEXPIRE</code> + <code>lastSeen</code>; optional E2EE trade-off analysis for sensitive patient-doctor 1-on-1 messages (search &amp; moderation impact)</td></tr>
    <tr><td><strong>4. Multi-restaurant food delivery</strong></td><td>Customer–driver–restaurant 3-way order chat: short-lived rooms routed via Session Registry, fast reconnect with <code>?after=seq</code> when drivers pass through underground garages</td><td>Short hot window (30 days) on DB + compressed R2 archive for dispute resolution, auto-pruned by lifecycle rules after dispute window</td><td>Driver availability heartbeat + TTL (fail-open if presence Redis blinks); small 3-person rooms keep typing on with <code>SET NX PX</code> debounce</td></tr>
    <tr><td><strong>5. URL shortener &amp; multi-user file sharing</strong></td><td>Workspace team chat &amp; live link/file comment threads: WebSocket gateway with <code>4008 SLOW_CONSUMER</code> cap; multi-device read sync clearing red badges across web and mobile</td><td>Partitioned hot comment/chat tables + cold R2 archival alongside file lifecycle cleanup; Request Coalescing on viral shared collections</td><td>Workspace member presence via Lazy Viewport (only active workspace members); Manifold batching for large org workspaces</td></tr>
    <tr><td><strong>6. Self-chosen topic (e.g., SWP391)</strong></td><td>Define your real-time chat/support scope, prove connection sizing + graceful drain + atomic <code>seq</code>/idempotency/sync convergence</td><td>Compute 5-year storage + bucket sizing for your topic, verify Hot-to-Cold archive + GDPR overlay</td><td>Design multi-device presence, typing cap, group fan-out tier, and document E2EE in/out-of-scope decision in <code>ADR-008</code></td></tr>
  </tbody>
</table>

<p>Add the new Milestone 7 files alongside <code>milestone-0</code> through <code>milestone-6</code> in <code>my-system-design-portfolio/</code> <em>(illustrative directory tree — not executed by Node; populate with your own topic's numbers, not GuildTalk's)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                      # Update milestone table: check off Milestone 7
  docs/
    00-overview.md                                               # From Milestone 0
    01-capacity-cost-slo.md                                      # From Milestone 1
    02-scaling-evolution.md                                      # From Milestone 2
    03-building-blocks.md                                        # From Milestone 3
    04-url-shortener-and-links.md                                # From Milestone 4
    05-distributed-rate-limiter.md                               # From Milestone 5
    06-feed-and-notifications.md                                 # From Milestone 6
    07-chat-and-presence.md                                      # NEW: Gateways/Drain, seq/Idempotency/Sync, 5y Storage/R2 &amp; Presence/Manifold/E2EE
    12-adrs/
      001-stage1-single-vps-r2.md                                # From Milestone 0
      002-chapter1-slo-cost-budget.md                            # From Milestone 1
      003-scaling-stage-no-premature-sharding.md                 # From Milestone 2
      004-building-blocks-db-cache-queue-storage-id.md           # From Milestone 3
      005-shareable-links-redirect-analytics-anti-abuse.md       # From Milestone 4
      006-distributed-rate-limiting-and-edge-defense.md          # From Milestone 5
      007-feed-ranking-and-notification-bulkheads.md             # From Milestone 6
      008-realtime-chat-storage-and-presence.md                  # NEW: Rejected chat shortcuts + exact revisit thresholds
  prototypes/
    00-chapter0-audit.mjs                                        # From Milestone 0
    01-chapter1-audit.mjs                                        # From Milestone 1
    02-chapter2-evolution.mjs                                    # From Milestone 2
    03-chapter3-blocks.mjs                                       # From Milestone 3
    04-chapter4-shortener.mjs                                    # From Milestone 4
    05-chapter5-ratelimiter.mjs                                  # From Milestone 5
    06-chapter6-feed-notify.mjs                                  # From Milestone 6
    07-chapter7-chat-presence.mjs                                # NEW: Runnable Chapter 7 verification script for your topic
    07-chapter7-chat-presence.txt                                # NEW: Real output (default + stress)</code></pre>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 7):</strong></p>
<ul>
  <li>Your repository contains <code>docs/07-chat-and-presence.md</code>, <code>docs/12-adrs/008-realtime-chat-storage-and-presence.md</code>, and <code>prototypes/07-chapter7-chat-presence.mjs</code> + <code>.txt</code>.</li>
  <li>Your prototype runs cleanly on real Redis 7.4+ (8.2.2) + <code>node:sqlite</code> + <code>node:crypto</code> and prints real verification lines for all four gates (default + stress).</li>
  <li><code>ADR-008</code> explicitly documents rejected shortcuts (global <code>PSUBSCRIBE</code>, Hard-Kill deploys, outside-tx <code>seq</code>, per-message receipt tables, All-NVMe 5-year storage, Push-to-all-friends presence, and E2EE scope trade-offs) with numeric triggers to revisit, and you have created <code>git tag milestone-7</code>.</li>
</ul></div>

<h3>How companies actually do this</h3>
<p>Real engineering teams never jump straight to 136 WebSocket gateways, ScyllaDB, and Sender Keys on Day 1. On a single 6 GB RAM VPS like <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose with Next.js, Express, PostgreSQL, Redis, and R2), a clean Socket.IO server with sticky sessions, PostgreSQL <code>BEGIN</code> atomic <code>seq</code>, scoped <code>UNIQUE</code> idempotency, and monthly range partitions easily handles thousands of concurrent users — while keeping strict deploy discipline (after <code>cuongthai.com</code>'s real 06/07/2026 container race and 18/08/2026 7-minute 502 outage, every deploy runs one ordered script with smoke checks). As traffic climbs, companies evolve in measured steps documented by Slack Engineering (separating stateful Gateway Servers, Channel Servers, Presence Servers, and edge cache Flannel) and Discord Engineering (MongoDB → Cassandra with 10-day buckets → 72-node ScyllaDB + Rust Data Services with Request Coalescing, Elixir BEAM + Manifold gateway batching, Rustler <code>SortedSet</code>, and Gateway Opcode <code>7 RECONNECT</code> / <code>6 RESUME</code>). You will go deeper into cryptographic protocols, distributed consensus, incident drills, and load testing as the <em><a href="/courses/applied-cryptography">Applied Cryptography</a></em>, <em>Distributed Systems</em>, <em>Incident Response</em>, and <em>Performance &amp; Load Testing</em> courses open in full. Next step: lock in Chapter 7 with <a href="/courses/system-design/learn?lessonSlug=sysd-7-6-quiz">Lesson 7.6 — Chapter 7 Quiz</a>, then move to <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Chapter 8 — Payments and Wallets</a> (track your progress on the <a href="/roadmap/system-design">System Design Roadmap</a> or <a href="/roadmap/backend">Backend Roadmap</a>).</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why can't we just use Redis <code>INCR</code> for message sequence numbers and store one receipt row per user per message?"</strong> — <em>Sample answer:</em> Two concrete failures proved in our lab: (1) Allocating <code>seq</code> outside the DB transaction leaves permanent gaps (<code>3, 7</code>) whenever a DB write rolls back, making clients loop forever trying to fetch missing messages; putting <code>UPDATE conversations SET last_seq = last_seq + 1</code> inside the same transaction guarantees <code>0</code> gaps. (2) A per-message receipt table explodes to <code>6.22 billion</code> rows/day at <code>18,000 msg/s</code> × 4 recipients, whereas monotonic Watermarks (<code>last_read_seq</code>) + 2 s debounce add <code>0</code> new rows/day and cut write rate by <code>6.0×</code> (<code>72,000 → 12,000 UPDATE/s</code> in our lab). <em>Follow-up "why":</em> "Why must the server clamp <code>PUT /read-cursor</code> to <code>&lt;= last_seq</code>?" (Otherwise a buggy or malicious client sending <code>999999</code> permanently zeroes unread badges for future messages.) <em>Common mistake:</em> Suggesting client timestamps or UUIDv7 for gap-free ordering (neither detects dropped WebSocket frames in <code>O(1)</code>).</li>
  <li><strong>[Junior / 1–2 years] "We already send WebSocket Close <code>1001 Going Away</code> during deploys. Why did our Auth API still return <code>503</code>?"</strong> — <em>Sample answer:</em> Sending <code>1001</code> to all <code>45,000</code> sockets simultaneously triggers the exact same reconnect cliff as <code>kill -9</code> (in our model assuming 50% reconnect in the first second / 2 s burst with a 3 s Auth timeout, peak load hits <code>22,500 req/s</code> vs. a <code>4,000 req/s</code> Auth ceiling → <code>33,000</code> modeled <code>503</code> rejections). You must first flip readiness/LB routing to the new gateway, then drain existing sockets in staggered waves with client jitter over <code>90–180 s</code>, dropping modeled peak reconnect load to <code>500 req/s</code> (<code>12.5%</code> of Auth capacity, <code>0</code> modeled rejections). <em>Follow-up "why":</em> "Why must stale session cleanup in Redis use a Lua compare-and-delete instead of plain <code>HDEL</code>?" (Because the user may have already reconnected to a healthy gateway with a new <code>connId</code>; blind <code>HDEL</code> deletes the live session.) <em>Common mistake:</em> Confusing graceful TCP close with staggered rate-controlled draining.</li>
  <li><strong>[Mid / 2–3 years] "Why did Discord shard messages by <code>(channel_id, bucket)</code> and still need Request Coalescing, and how do you handle GDPR deletion on immutable R2 archives?"</strong> — <em>Sample answer:</em> Sharding by <code>message_id</code> forces scatter-gather across <code>4/4</code> shards on every room open, while sharding by <code>channel_id</code> alone lets a hot Hackathon channel balloon to <code>217,175 MB</code> over 5 years (far beyond Cassandra/ScyllaDB's ~100 MB partition comfort zone). Adding a 10-day (or 1-day for mega channels) bucket keeps reads on <code>1/S</code> shards, and Request Coalescing in front of the store collapses <code>400–600</code> simultaneous hot-channel reads into <code>1</code> DB hit (<code>277.2 ms → 13.4 ms</code>). For 5-year storage, archiving cold buckets to R2 cuts cost by <code>94%–97.3%</code> vs. All-NVMe, and recording GDPR deletes in a small <code>cold_tombstones</code> overlay masks deleted messages at read time without rewriting immutable <code>.ndjson.gz</code> blobs until scheduled compaction. <em>Follow-up "why":</em> "In what order must archiving execute so no user ever sees missing history?" (Upload → re-read &amp; verify SHA-256/row count → write manifest → readers always check manifest → delete hot rows last.) <em>Common mistake:</em> Deleting hot rows before verifying the cold archive or running <code>DELETE</code> row-by-row on PostgreSQL instead of <code>DETACH PARTITION CONCURRENTLY</code> + <code>DROP TABLE</code>.</li>
  <li><strong>[Senior / 3+ years] "At 3M concurrent users, why does Redis Presence run out of CPU before RAM, how does Manifold fix group fan-out, and what breaks when product asks for E2EE everywhere?"</strong> — <em>Sample answer:</em> At <code>4.5M</code> connections sending a 30 s heartbeat, Redis holds only <code>1.47 GiB</code> of presence data (fits easily in 1 shard of RAM) yet absorbs <code>150,000 heartbeats/s</code> (~300k–450k Redis commands/s), requiring <code>4 CPU shards / 8 HA nodes</code>; switching from Push-to-160-friends to Lazy Viewport (14 peers) cuts presence egress <code>11.4×</code> (<code>$7,963 → $697/mo</code>). For large groups (<code>60,000</code> members / <code>15,000</code> online), Manifold coalesces fan-out by destination gateway so Redis carries at most <code>G</code> frames per message (<code>48–136</code> instead of <code>15,000</code> — verified <code>100×–200×</code> reduction on Redis 8.2.2). Turning on E2EE (even with Sender Keys reducing send cost from <code>O(M)</code> to <code>O(1)</code> and rotating keys in <code>O(M × S)</code> on kicks) breaks server-side full-text search, link previews, server-side spam/abuse scanning, compliance archival, and instant new-device history sync — so E2EE must be a deliberate product trade-off, not a checkbox. <em>Follow-up "why":</em> "Why do large chat apps hard-disable typing indicators above ~100 members?" (Because typing fan-out grows quadratically with active typers × members — <code>24,950 frames/s</code> in a single 500-person room — starving core message delivery.) <em>Common mistake:</em> Sizing Presence clusters purely by RAM or promising server-side AI/search on top of E2EE rooms.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p><strong>Realistic pacing (full lab + Milestone 7 = 2–3 hours; split into 15–20 min passes, one gate per pass):</strong> Run Pass 1 right now (starter audit + Gate 1), then complete Gates 2, 3, 4 + stress and Milestone 7 in separate focused passes.</p><ol>
  <li><strong>Pass 1 (15–20 min) — Expose failures &amp; fix Gate 1:</strong> Run <code>node chay/sysd-7-5-lab/01-khung-bat-dau.mjs</code>, inspect all four <code>FAIL</code> blocks, copy to your own working script, and implement Gate 1 (sizing/cost, Redis 8.2.2 <code>Promise.all(GET)</code> with <code>enableAutoPipelining: true</code> + <code>sess:{uid}</code> TTL + Lua conditional <code>HDEL</code> + <code>SPUBLISH</code>, <code>4008 SLOW_CONSUMER</code>, and Blue/Green RFC 6455 Drain + Auth storm model).</li>
  <li><strong>Passes 2–4 (15–20 min each) — Complete Gates 2, 3 &amp; 4:</strong> Build and verify Gate 2 (SQLite <code>BEGIN IMMEDIATE</code> + scoped idempotency + Watermark + Holdback/Tombstone/Snapshot), Gate 3 (4-shard <code>(channel_id, bucket)</code> + Coalescing + gzip Verify-before-Delete + Cold LRU + GDPR <code>cold_tombstones</code>), and Gate 4 (<code>HEXPIRE</code> + <code>SET NX PX</code> typing + Manifold Batching + <code>node:crypto</code> X25519/AES-256-GCM/Sender Keys v2), comparing against <code>node chay/sysd-7-5-lab/02-loi-giai-tham-khao.mjs</code> (requires <code>redis-server</code> on PATH).</li>
  <li><strong>Stress verification (15 min):</strong> Run <code>CONCURRENT_USERS=3000000 CONNS_PER_GW=40000 DRAIN_WINDOW_S=180 STORM_CONNS=80000 AUTH_CAP_PER_SEC=4000 HOT_CONV_MSG_PER_SEC=650 HOT_DAYS=30 COLD_READ_TB_MO=60 CONCURRENT_READERS=600 GROUP_MEMBERS=1200 E2EE_GROUP_SIZE=300 node chay/sysd-7-5-lab/02-loi-giai-tham-khao.mjs</code> and verify all threshold shifts across all four gates.</li>
  <li><strong>Pass 5 (Milestone 7):</strong> Port the audit into <code>my-system-design-portfolio/prototypes/07-chapter7-chat-presence.mjs</code> for your registered topic, capture <code>07-chapter7-chat-presence.txt</code>, finish <code>docs/07-chat-and-presence.md</code> + <code>ADR-008</code>, and run <code>git tag milestone-7</code>.</li>
</ol><p><strong>Done when:</strong> <code>01-khung-bat-dau.mjs</code> exposes all four failing gates; <code>02-loi-giai-tham-khao.mjs</code> prints <code>[TONG KET] TAT CA 4 CUA LAB 7 (GUILDTALK) DEU DAT!</code> in both default and stress runs (<code>6.0×</code> Redis Pub/Sub reduction, <code>36/36</code> Graceful Drain with <code>0</code> Auth <code>503</code>, <code>0</code> SQLite <code>seq</code> gaps + matching device SHA-256, <code>400×–600×</code> Coalescing + intact GDPR archive SHA-256, <code>0</code> false offline + <code>100×–200×</code> Manifold + Sender Key v2 blocking <code>#7</code>); and your portfolio repo has <code>git tag milestone-7</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Session Registry + Conditional Lua HDEL</span><span class="v">A per-user Redis Hash (with sliding TTL) mapping devices to gateways, validated against <code>gw:alive</code> leases (renewed via <code>SET EX 15</code> every ~5 s, queried via <code>Promise.all</code> + <code>enableAutoPipelining</code> or hash-tagged keys) and lazily cleaned only when <code>connId</code> and <code>expiresAt</code> match.</span></div>
  <div class="kv"><span class="k">Graceful Drain + Jitter (RFC 6455 1001)</span><span class="v">Removing a gateway from LB routing first, then sending Close <code>1001 Going Away</code> in staggered waves with client jitter so Auth APIs never suffer reconnect storms.</span></div>
  <div class="kv"><span class="k">Scoped Idempotency + Event Seq</span><span class="v">Enforcing <code>UNIQUE(conversation_id, sender_id, client_msg_id)</code> + <code>payload_hash</code> inside the write transaction, while tracking edits and tombstones on a separate monotonic <code>event_seq</code>.</span></div>
  <div class="kv"><span class="k">Clamped Monotonic Watermark</span><span class="v">Replacing per-message receipt rows with one <code>last_read_seq</code> cursor per member that only moves forward (<code>MAX</code>) and is clamped to <code>&lt;= last_seq</code>.</span></div>
  <div class="kv"><span class="k">Composite Bucket Sharding + Request Coalescing</span><span class="v">Partitioning chat history by <code>(channel_id, bucket)</code> to avoid scatter-gather and 100 MB hotspots, while collapsing concurrent identical reads into 1 DB query.</span></div>
  <div class="kv"><span class="k">Verify-before-Delete + Cold Tombstones</span><span class="v">Confirming cold archive SHA-256 and row counts from storage before dropping hot data, and applying GDPR deletes via a small overlay table without rewriting compressed archives.</span></div>
  <div class="kv"><span class="k">HEXPIRE Presence + Lazy Viewport</span><span class="v">Per-device TTL fields inside a user's presence Hash (eliminating multi-tab false offline) paired with querying only visible peers instead of pushing to all friends.</span></div>
  <div class="kv"><span class="k">Manifold Batching + E2EE Sender Keys</span><span class="v">Coalescing large-group fan-out into at most 1 Redis frame per destination gateway, and encrypting E2EE group messages once per send with key rotation on member eviction.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Separate routing, ordering, storage, and ephemeral traffic:</strong> Chat breaks at scale when global Pub/Sub, row locks, 5-year history, and typing/presence storms share the same bottleneck.</li>
  <li><strong>Targeted/Sharded Pub/Sub + staggered Graceful Drain protect gateways:</strong> Cutting wasted frames (<code>8.0×–22.7×</code> under the shared 4-recipient model), evicting slow consumers (<code>4008</code>), and draining with jitter eliminates both dropped messages (<code>36/36</code>) and modeled Auth <code>503</code> storms.</li>
  <li><strong>Transactions + separate <code>event_seq</code> + Snapshot Fallback guarantee sync:</strong> Allocating <code>seq</code> and scoped idempotency inside <code>BEGIN IMMEDIATE</code> prevents gaps and duplicates, while clamped Watermarks and <code>SNAPSHOT_REQUIRED</code> tame multi-device catch-up.</li>
  <li><strong><code>(channel_id, bucket)</code> + Coalescing + R2 tiering tame 5-year cost:</strong> Hot 30–90d NVMe + Cold R2 saves <code>94.0%–97.3%</code> over All-NVMe, while <code>cold_tombstones</code> satisfies GDPR without rewriting immutable gzip archives.</li>
  <li><strong>Presence is CPU-bound and E2EE is a product trade-off:</strong> Size Presence clusters by heartbeat QPS (not RAM), use <code>HEXPIRE</code> + Lazy Viewport + Manifold batching, hard-disable typing above <code>100</code> members, and document E2EE's impact on search/moderation in <code>ADR-008</code>.</li>
  <li><strong>Milestone 7 turns theory into portfolio proof:</strong> Ship <code>docs/07-chat-and-presence.md</code>, your runnable prototype + <code>.txt</code> output, <code>ADR-008</code>, and <code>git tag milestone-7</code> for your own registered topic.</li>
</ul>

<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world production journey from Cassandra to ScyllaDB with 10-day buckets and Rust Data Services Request Coalescing.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Authoritative reference for Redis 7+ Sharded Pub/Sub (SPUBLISH/SSUBSCRIBE), Redis 7.4+ HEXPIRE (verified live on 8.2.2), Lua scripts, and Cluster hash slots.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Documentation</span><span class="lc-sub">Reference for zero-egress cold object storage, Class A/B operation costs, and lifecycle policies used in Hot–Cold chat archiving.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Production pattern for idempotency keys, atomic persistence, and safe client retries over unreliable networks.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Deep engineering essays on timeouts, retries, backoff with jitter, and load shedding under reconnect storms.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Lab Chat Thời gian thực &amp; Trạng thái online + Mốc dự án 7</span>
<h2>Kiểm toán và giải cứu hệ chat 1,8 triệu kết nối qua 4 cửa xác minh chạy thật</h2>
<p class="lead">Bài lab này hợp nhất trọn vẹn cả 4 bài dạy Chương 7 (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">7.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">7.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">7.3</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">7.4</a>) vào một đợt kiểm toán thực chiến cho hệ thống mẫu hoàn toàn mới — <strong>GuildTalk</strong> — chạy thật trên Redis 8.2.2, WebSocket RFC 6455 cục bộ, <code>node:sqlite</code>, <code>node:zlib</code> và <code>node:crypto</code>, rồi áp đúng kỷ luật đó vào <strong>Mốc dự án 7</strong> của dự án xuyên suốt bạn đã chọn.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá trước (bài này không giảng lại phần nền mà dựng thẳng ở quy mô production): <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API Design 10.4</a> (hợp đồng polling/SSE/WebSocket), <a href="/courses/api-design/learn?lessonSlug=api-11-3-chat">API Design 11.5</a> (hợp đồng chat phỏng vấn 45 phút), <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a> (idempotency cho POST), <a href="/courses/api-design/learn?lessonSlug=api-9-3-sharding">API Design 9.4</a> (nền tảng phân mảnh), <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Socket.IO 5.1</a> (Redis adapter xuyên worker), <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Socket.IO 4.1</a> (vì sao presence ngây thơ là O(N²)), <a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Redis 5.4</a> (HEXPIRE cho từng trường) và <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a> (miễn phí băng thông ra của Cloudflare R2). Ở lab này, bạn tự tay lắp ráp và kiểm tra tải toàn bộ hệ chat với số liệu thật, chi phí thật và đánh đổi thật.</p></div>

<h3>1. Bối cảnh thực tế &amp; Đề bài Lab 7: Giải cứu 4 điểm mù hệ chat của GuildTalk trước ngày mở cổng Hackathon</h3>
<p><strong>GuildTalk (<code>guildtalk.vn</code>)</strong> là nền tảng chat đội nhóm và cộng đồng lập trình viên/sinh viên Đông Nam Á chuẩn bị mở cổng giải Hackathon và tuyển thực tập toàn quốc. Hãy hình dung một hệ chat quy mô lớn giống như <strong>một sân bay quốc tế vận hành 4 nhà ga nối tiếp nhau</strong>: Nhà ga 1 là đài không lưu và cửa lên máy bay (các gateway WebSocket giữ trạng thái — stateful gateway, sổ định tuyến phiên — Session Registry, và xả êm chuyến bay khi bảo trì đường băng); Nhà ga 2 là băng chuyền hành lý đánh số thứ tự và quầy thất lạc (số thứ tự tin nhắn <code>seq</code>, khoá luỹ đẳng — idempotency key, con trỏ đã đọc đơn điệu — monotonic read cursor, và đồng bộ bù cho thiết bị tắt máy dài ngày); Nhà ga 3 là tủ gửi đồ ngắn ngày tại sảnh kết hợp kho container ngoại thành (phân mảnh theo phòng và khung thời gian 10 ngày — bucket, gộp yêu cầu trùng — Request Coalescing, phân tầng Nóng–Lạnh sang R2 và lớp phủ xoá theo luật bảo vệ dữ liệu GDPR); còn Nhà ga 4 là bảng đèn trạng thái cửa, loa phát theo từng sảnh thay vì gọi tên từng hành khách, và những chiếc vali khoá mật mã riêng (nhịp tim trạng thái online — heartbeat + TTL, cổng chặn spam đang gõ — typing indicator, gom lô theo gateway kiểu Manifold và khoá nhóm mã hoá đầu-cuối — E2EE Sender Keys).</p>

<p>Dự báo tải trước giờ mở cổng (mọi tham số đều cho phép ghi đè qua biến môi trường để bạn tự chạy kịch bản căng tải — stress test):</p>
<ul>
  <li><strong>Kết nối đồng thời &amp; tầng gateway (7.1):</strong> <code>1.200.000</code> người dùng online cùng lúc × <code>1,5</code> thiết bị/người = <code>1.800.000</code> kết nối WebSocket sống; mỗi gateway gánh <code>45.000</code> kết nối cộng <code>+20%</code> dự phòng sẵn sàng cao (HA — High Availability) = <code>48</code> gateway; đỉnh <code>60.000 tin/s</code>, trung bình <code>18.000 tin/s</code>, dùng chung giả định <code>4</code> người nhận/tin như Cửa 2 (tối đa <code>min(48, 4 × 1,5) = 6</code> gateway đích khác nhau/tin).</li>
  <li><strong>Thứ tự &amp; đồng bộ (7.2):</strong> Kênh hỏi-đáp Hackathon cực nóng chạm <code>480 tin/s</code> trong khi trần khoá dòng SQL (row lock) chỉ đạt <code>400 tx/s</code> (<code>2,5 ms</code>/giao dịch); trung bình <code>4</code> người nhận/tin; <code>24.000</code> người đọc hoạt động/s gom lô biên nhận mỗi <code>2 s</code>; thiết bị cũ offline 14 ngày quay lại lỡ <code>25.000</code> tin.</li>
  <li><strong>Lưu trữ 5 năm (7.3):</strong> <code>18.000 tin/s</code> × <code>340 B</code>/tin × 5 năm = <code>2,84 nghìn tỉ</code> tin (<code>965,0 TB</code> thô); cửa sổ nóng <code>90 ngày</code> trên ổ NVMe (hệ số nhân bản <code>RF=3</code>, nén <code>0,55×</code>, dự phòng gộp tệp <code>1,4×</code>) so với kho lạnh Cloudflare R2 (<code>$15/TB-tháng</code>, <code>$0</code> phí băng thông ra — egress) hoặc S3 Standard (<code>$23/TB-tháng</code> + <code>$90/TB</code> egress trên <code>25 TB/tháng</code> đọc lạnh).</li>
  <li><strong>Presence, nhóm lớn &amp; E2EE (7.4):</strong> <code>160</code> bạn bè/người so với <code>14</code> người hiện trong khung nhìn (viewport), <code>150.000</code> lần đổi trạng thái online/phút, ngưỡng cắt đang gõ <code>100</code> thành viên, kênh cộng đồng <code>60.000</code> thành viên (<code>25%</code> online = <code>15.000</code>), và phòng đội nhóm mã hoá đầu-cuối (E2EE — End-to-End Encryption) <code>150</code> người.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cửa 1 · Tầng kết nối (7.1)</span><span class="lz-v">Sổ phiên (Session Registry <code>sess:{uid}</code> có TTL trượt) + lease sống <code>gw:alive:{gwId}</code> (gia hạn <code>SET ... EX 15</code> mỗi ~5 s, tra bằng <code>Promise.all(GET)</code> kèm <code>enableAutoPipelining: true</code> hoặc hash-tag chung) + Lua <code>HDEL</code> có điều kiện + Redis 7+ Sharded Pub/Sub (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code>) + cắt máy khách chậm <code>4008</code> + xả kết nối êm Blue/Green RFC 6455 (<code>1001</code>) có jitter (nhiễu ngẫu nhiên).</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa 2 · Thứ tự &amp; Đồng bộ (7.2)</span><span class="lz-v">Cấp <code>seq</code> nguyên tử trong <code>BEGIN IMMEDIATE</code> + ràng buộc <code>UNIQUE(cid, sender_id, client_msg_id)</code> + kiểm SHA-256 <code>payload_hash</code> (<code>422</code>) + Transactional Outbox + con trỏ Watermark kẹp trần đơn điệu + bộ đệm giữ chờ phát hiện lỗ hổng (Holdback Gap Detection) + tách <code>event_seq</code> bia mộ (tombstone) + <code>SNAPSHOT_REQUIRED</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa 3 · Lưu trữ &amp; Phân tầng (7.3)</span><span class="lz-v">Phân mảnh kép <code>(channel_id, bucket)</code> trên 4 mảnh SQLite + phân trang con trỏ xuyên ranh giới bucket + gộp tệp (compaction) dọn tombstone + gộp truy vấn trùng (Request Coalescing) + đóng gói <code>.ndjson.gz</code> Kiểm-chứng-trước-khi-Xoá + Cold LRU Cache + lớp phủ xoá GDPR <code>cold_tombstones</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa 4 · Presence, Nhóm &amp; E2EE (7.4)</span><span class="lz-v">Trạng thái online đa thiết bị bằng <code>HEXPIRE</code> của Redis 7.4+ (chạy thật trên 8.2.2) trên khoá riêng từng user + khung nhìn lười (Lazy Viewport) + cổng chặn đang gõ <code>SET ... NX PX</code> (tắt hẳn &gt; 100 người) + gom lô theo gateway kiểu Manifold + X25519 + HKDF-SHA256 + AES-256-GCM + mã an toàn (Safety Number) + Sender Keys xoay khoá <code>v2</code> khi đuổi thành viên.</span></div>
</div>

<p><strong>Bảng tra nhanh thuật ngữ → bài gốc Chương 7:</strong> Nếu đoạn trên có nhiều thuật ngữ dày đặc, bạn hãy dùng bảng này để tra nhanh bài đã dạy từng khái niệm (cùng hai khái niệm nâng cấp lên production được ghi rõ là chưa học):</p>
<table>
  <thead>
    <tr><th>Thuật ngữ / Cơ chế</th><th>Bài gốc đã dạy</th><th>Giải nghĩa 1 dòng dễ hiểu</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Session Registry (<code>sess:{uid}</code>), lease <code>gw:alive</code>, Lua <code>HDEL</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a></td><td>Hash Redis ánh xạ thiết bị của user sang gateway, đối chiếu lease sống của gateway và chỉ xoá lười khi khớp đúng <code>connId</code> + <code>expiresAt</code>.</td></tr>
    <tr><td><strong><code>PSUBSCRIBE</code> vs Targeted / Sharded Pub/Sub (<code>SPUBLISH</code>), <code>4008</code>, Drain <code>1001</code> + Jitter</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a></td><td>Đẩy khung đúng gateway có người nhận, đuổi socket đọc chậm (<code>4008</code>) và xả kết nối RFC 6455 <code>1001</code> theo đợt để không đánh sập Auth API.</td></tr>
    <tr><td><strong><code>seq</code> nguyên tử (<code>BEGIN IMMEDIATE</code>), Scoped Idempotency, Transactional Outbox</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a></td><td>Cấp số thứ tự tin nhắn không lỗ hổng, chống gửi trùng kèm <code>payload_hash</code> và ghi bảng sự kiện phát ra trong cùng 1 giao dịch DB.</td></tr>
    <tr><td><strong>Watermark, Holdback Gap Detection, bia mộ <code>event_seq</code>, <code>SNAPSHOT_REQUIRED</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a></td><td>Một con trỏ <code>last_read_seq</code> kẹp trần mỗi user, bộ đệm phát hiện rớt khung phía client, nhật ký riêng cho sửa/xoá và tải ảnh chụp khi lỡ vượt <code>DELTA_CAP</code>.</td></tr>
    <tr><td><strong>Phân mảnh <code>(channel_id, bucket)</code>, Tombstone Compaction, Request Coalescing</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a></td><td>Chia mảnh theo phòng + khung thời gian (&lt;100 MB), dọn dấu xoá cũ và gộp hàng trăm lượt đọc trùng kênh nóng về đúng 1 truy vấn DB.</td></tr>
    <tr><td><strong>Kiểm-chứng-trước-khi-Xoá (<code>.ndjson.gz</code>), Cold LRU Cache, GDPR <code>cold_tombstones</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a></td><td>Đọc lại kiểm SHA-256/số dòng tệp lạnh trước khi xoá nóng, đệm bucket lạnh đã giải nén và che tin xoá GDPR mà không viết lại tệp nén.</td></tr>
    <tr><td><strong>Presence <code>HEXPIRE</code>, Lazy Viewport, Typing Gate (<code>SET NX PX</code>), Manifold Batching</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Bài 7.4</a></td><td>Gắn TTL từng thiết bị (Redis 7.4+), chỉ hỏi trạng thái người đang nhìn thấy, chặn spam đang gõ ở ngưỡng 100 người và gom khung nhóm theo từng gateway.</td></tr>
    <tr><td><strong>X25519, HKDF-SHA256, AES-256-GCM, AAD, Safety Number, Sender Keys</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Bài 7.4</a></td><td>Trao đổi khoá + dẫn xuất khoá + mã hoá xác thực trói ngữ cảnh phòng/seq (AAD), mã đối chiếu bắt MITM và khoá gửi nhóm <code>O(1)</code>.</td></tr>
    <tr><td><strong>X3DH &amp; Double Ratchet</strong></td><td><em>Chưa học (hướng nâng cấp)</em></td><td>Phần mở rộng E2EE production kiểu Signal: <strong>X3DH</strong> bắt tay tạo khoá bất đồng bộ khi người nhận đang offline; <strong>Double Ratchet</strong> đổi khoá sau từng tin nhắn để có Forward Secrecy.</td></tr>
  </tbody>
</table>

<p><strong>Bốn đầu việc bắt buộc đánh số của Lab 7:</strong></p>
<ol>
  <li><strong>Cửa 1 (Kết nối &amp; Định tuyến):</strong> Thay thế <code>PSUBSCRIBE</code> toàn cụm (87,5% khung rác dưới giả định chung 4 người nhận × 1,5 thiết bị), định tuyến mù vào gateway đã sập, bộ đệm không giới hạn cho kết nối chậm và deploy kiểu <code>kill -9</code> bằng Session Registry có TTL trượt + kiểm lease gia hạn mỗi ~5 s, Redis 8.2.2 Targeted/Sharded Pub/Sub, cắt <code>4008 SLOW_CONSUMER</code>, và Blue/Green Graceful Drain + jitter đưa số lỗi <code>503</code> (mô hình) ở Auth API về <code>0</code>.</li>
  <li><strong>Cửa 2 (Thứ tự, Biên nhận &amp; Đồng bộ đa thiết bị):</strong> Loại bỏ lỗ hổng <code>seq</code> do bộ đếm ngoài giao dịch, ép idempotency có phạm vi + <code>payload_hash</code> cùng Outbox trong giao dịch SQLite, thay bảng biên nhận từng tin bằng Watermark đơn điệu kẹp trần, và chứng minh phục hồi rớt khung WS, sửa/xoá bia mộ theo <code>event_seq</code> (khớp SHA-256 giữa iPhone &amp; MacBook) và <code>SNAPSHOT_REQUIRED</code> cho iPad tắt máy dài ngày.</li>
  <li><strong>Cửa 3 (Lưu trữ hàng tỉ tin &amp; Phân tầng Nóng–Lạnh):</strong> Thay phân mảnh theo <code>message_id</code> (quét 4/4 mảnh) bằng <code>(channel_id, bucket)</code> trên 4 mảnh SQLite, gộp <code>400</code> yêu cầu đọc đồng thời ở kênh nóng xuống còn <code>1</code> lượt DB, đóng gói bucket cũ thành <code>.ndjson.gz</code> kiểm SHA-256 trước khi xoá nóng kèm cuộn ngược xuyên suốt Hot↔Cold, và chứng minh xoá GDPR qua <code>cold_tombstones</code> mà tệp lạnh không bị ghi lại.</li>
  <li><strong>Cửa 4 (Presence, Typing, Nhóm lớn &amp; E2EE):</strong> Chứng minh trạng thái online đa thiết bị bằng <code>HEXPIRE</code> của Redis 7.4+ (chạy thật trên 8.2.2, 0 lần báo <code>OFFLINE</code> giả khi đóng 1 tab), khử dội đang gõ bằng <code>SET ... NX PX</code> và tắt hẳn &gt; <code>100</code> người, chứng minh giảm <code>100×</code> khung Redis bằng gom lô Manifold, và chạy thật <code>node:crypto</code> X25519 + AES-256-GCM + Safety Number + Sender Keys xoay khoá <code>v2</code> chặn thành viên bị đuổi.</li>
</ol>

<h3>2. Mã khởi đầu (chạy thật) — xem cả 4 điểm mù Chương 7 lộ diện bằng số liệu</h3>
<p>Trước khi sửa bất cứ dòng nào, hãy chạy kịch bản kiểm toán khởi đầu <code>chay/sysd-7-5-lab/01-khung-bat-dau.mjs</code> trên Node 22+ để thấy đủ 4 cửa đang đỏ rực với con số cụ thể:</p>

<pre><code class="language-javascript">// chay/sysd-7-5-lab/01-khung-bat-dau.mjs (trich doan — file day du o chay/sysd-7-5-lab/)
// Chay bang: node chay/sysd-7-5-lab/01-khung-bat-dau.mjs
const cfg = {
  concurrentUsers: Number(process.env.CONCURRENT_USERS ?? 1_200_000),
  devicesPerUser: Number(process.env.DEVICES_PER_USER ?? 1.5),
  connsPerGw: Number(process.env.CONNS_PER_GW ?? 45_000),
  haHeadroom: Number(process.env.HA_HEADROOM ?? 1.2),
  peakMsgPerSec: Number(process.env.PEAK_MSG_PER_SEC ?? 60_000),
  avgMsgPerSec: Number(process.env.AVG_MSG_PER_SEC ?? 18_000),
  avgRecipients: Number(process.env.AVG_RECIPIENTS ?? 4),
  hotConvMsgPerSec: Number(process.env.HOT_CONV_MSG_PER_SEC ?? 480),
  dbTxLockMs: Number(process.env.DB_TX_LOCK_MS ?? 2.5),
  avgFriends: Number(process.env.AVG_FRIENDS ?? 160),
  presenceFlipsPerMin: Number(process.env.PRESENCE_FLIPS_PER_MIN ?? 150_000),
  megaGroupMembers: Number(process.env.MEGA_GROUP_MEMBERS ?? 60_000),
  e2eeGroupSize: Number(process.env.E2EE_GROUP_SIZE ?? 150),
};
// Ca 4 cua kiem toan tra ve status: 'FAIL' kem so lieu lang phi, chi phi va nut that.</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — kịch bản tính toán tất định này cho kết quả giống hệt trên máy bạn):</p>
<div class="out">{
  "system": "GuildTalk (guildtalk.vn) — Kiem toan truoc Hackathon",
  "gates": [
    {
      "gate": "CUA_1_GATEWAY_ROUTING_DRAIN",
      "status": "FAIL",
      "metrics": {
        "totalConns": 1800000,
        "totalGws": 48,
        "pubsubMode": "PSUBSCRIBE_GLOBAL",
        "psubDeliveriesPerSec": 2880000,
        "targetGwsPerMsg": 6,
        "targetedDeliveriesPerSec": 360000,
        "wastePct": 87.5,
        "staleSessionCleanup": "NONE_SEND_TO_DEAD_GW",
        "slowConsumerPolicy": "UNBOUNDED_RAM_BUFFER",
        "deployStrategy": "HARD_KILL_NO_JITTER",
        "oneGwReconnectPeakPerSecModel": 18750
      },
      "blindSpots": [
        "PSUBSCRIBE phat tan sang ca 48 gateway gay 87.5% khung rac (4 nguoi nhan x 1.5 thiet bi &lt;= 6 GW dich/tin)",
        "Khong kiem lease song gw:alive:{gwId} (gia han moi ~5s, EX 15), thieu TTL cho sess:{uid} va khong don luoi co dieu kien bang Lua",
        "Khong cat slow consumer (4008) va Hard Kill gay bao noi lai khong jitter (mo hinh 50% noi lai trong giay dau)"
      ]
    },
    {
      "gate": "CUA_2_ORDERING_RECEIPTS_SYNC",
      "status": "FAIL",
      "metrics": {
        "seqSource": "REDIS_INCR_OUTSIDE_TX",
        "idempotencyScope": "NONE_OR_24H_REDIS_ONLY",
        "idemp24hRawGiB": 185.4,
        "hotConvUtilPct": 120,
        "receiptStrategy": "ONE_ROW_PER_MSG_PER_USER",
        "receiptRowsPerDay": 6220800000,
        "readCursorClamp": false,
        "editDeleteEventSeq": false,
        "offlineLongFallback": "PAGINATE_ALL_DELTA"
      },
      "blindSpots": [
        "Cap seq ngoai transaction de lai lo hong vinh vien khi rollback; kenh nong vuot tran khoa dong SQL",
        "Giu idempotency 24h trong Redis ton ~185.4 GiB tho va khong kiem payload_hash",
        "Bang bien nhan tung tin no hang ti dong/ngay; thieu event_seq cho sua/xoa bia mo va thieu Snapshot Fallback"
      ]
    },
    {
      "gate": "CUA_3_STORAGE_SHARDING_TIERING",
      "status": "FAIL",
      "metrics": {
        "shardKey": "message_id_ONLY_SCATTER_GATHER",
        "bucketDays": "NONE",
        "hackathonChannel5yMB": 217175,
        "requestCoalescing": false,
        "storageTiering": "ALL_5_YEARS_ON_NVME",
        "allNvmeUsdPerMo": 334373,
        "gdprColdDelete": "REWRITE_FULL_ARCHIVE"
      },
      "blindSpots": [
        "Phan manh theo message_id bat moi lan mo phong quet toan bo 4/4 shard",
        "Khong chia bucket 10 ngay khien kenh hackathon phinh 217175 MB (vuot xa tran 100 MB)",
        "Luu 5 nam tren NVMe ton ~$334,373/thang va chua co cold_tombstones cho GDPR"
      ]
    },
    {
      "gate": "CUA_4_PRESENCE_GROUPS_E2EE",
      "status": "FAIL",
      "metrics": {
        "presenceStorage": "SINGLE_KEY_PER_USER_FLAPPING",
        "presenceDelivery": "PUSH_ALL_160_FRIENDS",
        "presencePushFramesPerSec": 400000,
        "typingThrottleAndCap": "NONE",
        "typing500MembersFramesPerSec": 24950,
        "groupFanoutMode": "PER_USER_PUBLISH",
        "megaGroupFramesPerMsg": 15000,
        "e2eeGroupMode": "PAIRWISE_O_M_PER_MSG",
        "pairwiseEncryptionsFor50Msgs": 7450
      },
      "blindSpots": [
        "Push Presence toi 160 ban tao 400,000 goi/s; dong 1 tab gay bao OFFLINE gia",
        "Khong debounce va khong tat typing > 100 nguoi gay 24,950 khung/s chi rieng 1 nhom 500 nguoi",
        "Fan-out Per-User ton 15,000 khung/tin thay vi 48 khung Manifold; E2EE Pairwise ton 7450 lan ma hoa cho 50 tin"
      ]
    }
  ]
}</div>

<div class="callout warn"><p><strong>Tách rõ giả định đầu vào và số đo thật:</strong> Mọi đơn giá và định mức trong bài lab — gồm <code>60 KiB/kết nối</code>, <code>4 người nhận/tin × 1,5 thiết bị</code> (≤ 6 gateway đích/tin), <strong>50% kết nối của gateway chết nối lại trong giây đầu</strong> (cửa sổ bão 2 s, timeout Auth 3 s), <code>$140/gateway</code>, <code>$120/nút Redis</code>, <code>$150/TB-tháng</code> NVMe, <code>$15/TB-tháng</code> R2, <code>$23/TB-tháng + $90/TB egress</code> S3, <code>2,5 ms</code> giữ khoá dòng SQL và <code>40.000 heartbeat/s/shard</code> — đều là giả định mô hình hoá (back-of-the-envelope) công khai để bạn tự đổi qua biến môi trường. Vì vậy, các con số <code>HardKill 18.750/s</code>, <code>AuthStorm 22.500/s</code> và <code>503=33.000 / 68.000</code> là <strong>số liệu mô hình</strong>, còn lần chạy TCP RFC 6455 cục bộ (<code>24/36</code> vs <code>36/36</code>), benchmark Redis 8.2.2, SQLite, nén gzip và <code>node:crypto</code> là <strong>số đo chạy thật</strong>. Hoá đơn cloud và độ trễ thật còn phụ thuộc phần cứng, việc tách TLS ra LB và bảng giá từng nhà cung cấp.</p></div>

<h3>3. Gợi ý theo 3 bậc (bí mới mở bậc tiếp theo)</h3>
<p>Hãy sao chép <code>01-khung-bat-dau.mjs</code> sang một tệp làm việc riêng và xử lý từng cửa một. Chỉ đọc Bậc 1 trước; khi thật sự kẹt mới đọc sang Bậc 2 và Bậc 3.</p>

<div class="callout ok">
  <p><strong>Bậc 1 — Hướng tư duy (cơ chế nào chữa từng điểm gãy):</strong></p>
  <ul>
    <li><strong>Cửa 1:</strong> Tách "ai đang nối ở gateway nào" (Hash <code>sess:{uid}</code> + khoá thuê sống — lease <code>gw:alive:{gwId}</code>) khỏi đường truyền liên-gateway (<code>SUBSCRIBE gw:{id}</code> hoặc Redis 7+ <code>SSUBSCRIBE</code>/<code>SPUBLISH</code>). Mỗi gateway đang sống tự gia hạn <code>SET gw:alive:{gwId} 1 EX 15</code> mỗi ~5 s (bỏ lỡ 3 nhịp là lease hết hạn), đồng thời <code>sess:{uid}</code> phải có TTL trượt (ví dụ <code>EXPIRE sess:{uid} 86400</code> làm mới khi nối/heartbeat, hoặc chạy tác vụ quét định kỳ) để khoá của người dùng không bao giờ online lại không nằm mãi trong Redis. Lúc deploy, cắt lưu lượng mới khỏi gateway cũ trước rồi mới phát khung đóng RFC 6455 <code>1001 Going Away</code> theo từng đợt kèm jitter.</li>
    <li><strong>Cửa 2:</strong> Tuyệt đối không cấp <code>seq</code> ngoài giao dịch CSDL. Gom kiểm tra idempotency, <code>last_seq + 1</code>, chèn tin nhắn, chèn outbox và tự đẩy con trỏ đã đọc của người gửi vào chung một <code>BEGIN IMMEDIATE</code>. Tách riêng <code>event_seq</code> đơn điệu cho sửa/xoá bia mộ, và trả <code>SNAPSHOT_REQUIRED</code> khi máy khách offline lỡ vượt <code>DELTA_CAP</code>.</li>
    <li><strong>Cửa 3:</strong> Phân mảnh theo khoá kép <code>(channel_id, bucket)</code> để Trang 1 chỉ chạm <code>1/S</code> mảnh thay vì <code>S/S</code>. Gộp các truy vấn đọc giống nhau đang bay trong một <code>Map</code> (Request Coalescing). Đóng gói bucket lạnh ra <code>.ndjson.gz</code> kèm kiểm tra SHA-256 trước khi xoá khỏi kho nóng, và phủ xoá GDPR bằng bảng nhỏ <code>cold_tombstones</code>.</li>
    <li><strong>Cửa 4:</strong> Lưu mỗi thiết bị một trường trong Hash <code>presence:u:{uid}</code> kèm <code>HEXPIRE</code> của Redis 7.4+ (chạy thật trên 8.2.2), giữ <code>lastSeen</code> ở khoá riêng; chặn spam đang gõ bằng <code>SET ... NX PX</code> và tắt hẳn ở nhóm trên <code>100</code> thành viên; gom lô fan-out theo gateway đích (Manifold); và mã hoá nhóm E2EE 1 lần/tin bằng Sender Key rồi xoay khoá khi loại thành viên.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>Bậc 2 — Những cái bẫy cụ thể phải né khi viết mã:</strong></p>
  <ul>
    <li><strong>Bẫy Cửa 1:</strong> Không dùng <code>MGET</code> cho nhiều khoá <code>gw:alive:{gwId}</code> vì Redis Cluster ném lỗi <code>CROSSSLOT</code> — <strong>và cẩn thận với <code>ioredis 5.11.1</code> <code>Cluster</code>:</strong> ngay cả một <code>redis.pipeline()</code> thủ công chứa các lệnh <code>GET</code> trên nhiều khoá nằm ở các nhóm slot khác nhau cũng bị <code>Pipeline.js</code> từ chối (<code>All keys in the pipeline should belong to the same slots allocation group</code>)! Thay vào đó, hãy dùng <code>Promise.all(ids.map(id =&gt; redis.get('gw:alive:' + id)))</code> kèm <code>enableAutoPipelining: true</code> (để <code>ioredis</code> tự gom pipeline riêng cho từng node đích), hoặc đặt hash-tag chung cho tập nhỏ khoá lease gateway (vd <code>gw:{lease}:gw-2</code>). Lưu ý: demo Redis cục bộ 1 nút trong lab <em>chưa</em> chứng minh được ràng buộc đa nút Cluster này. Đừng quên gia hạn <code>SET gw:alive:{id} 1 EX 15</code> mỗi ~5 s và gắn TTL trượt (hoặc quét định kỳ) cho <code>sess:{uid}</code>. Không bao giờ <code>HDEL</code> mù thiết bị cũ mà không kiểm khớp <code>connId</code> và <code>expiresAt</code> trong Lua (kẻo xoá nhầm phiên vừa nối lại). Và nhớ: gửi Close <code>1001</code> cùng một mili-giây cho cả 45.000 socket cũng tạo bão Auth hệt <code>kill -9</code> nếu không chia đợt + jitter!</li>
    <li><strong>Bẫy Cửa 2:</strong> Luôn kiểm <code>(conversation_id, sender_id, client_msg_id)</code> <em>trước</em> khi tăng <code>last_seq</code> (tránh retry đốt mất số thứ tự), đối chiếu <code>payload_hash</code> (trả <code>422 IDEMPOTENCY_PAYLOAD_MISMATCH</code> nếu đổi nội dung), kẹp trần <code>PUT /read-cursor</code> ở <code>&lt;= last_seq</code> để gói giả <code>999999</code> không làm hỏng số chưa đọc vĩnh viễn, và nhớ tự đẩy <code>last_read_seq</code> cho chính người gửi.</li>
    <li><strong>Bẫy Cửa 3:</strong> Phân trang xuyên bucket phải tự động nối sang <code>bucket N-1</code> khi <code>bucket N</code> không đủ <code>limit</code> tin. Phải đọc lại tệp <code>.ndjson.gz</code> từ đĩa, kiểm khớp SHA-256 và số dòng <em>rồi mới</em> ghi manifest và xoá dòng nóng (thứ tự ghi manifest trước → trình đọc luôn tra manifest trước → xoá nóng sau).</li>
    <li><strong>Bẫy Cửa 4:</strong> Trên Redis 7.4+ (chạy thật trên 8.2.2), dùng <code>HGETALL</code> (không dùng <code>HLEN</code>) khi kiểm Hash có <code>HEXPIRE</code> để tránh đếm nhầm trường đã hết hạn chưa dọn lười. Trong <code>node:crypto</code>, X25519 dùng <code>generateKeyPairSync('x25519')</code> + <code>diffieHellman()</code> — gọi <code>createECDH('x25519')</code> sẽ ném lỗi <code>ERR_CRYPTO_INVALID_CURVE</code>! Và phải ghi thẳng demo X25519 tĩnh–tĩnh <em>chưa có</em> tính bí mật chuyển tiếp (Forward Secrecy) — bản E2EE production nâng cấp lên <strong>X3DH</strong> (giao thức bắt tay tạo khoá bất đồng bộ qua bộ khoá pre-key ngay cả khi người nhận đang offline) và <strong>Double Ratchet</strong> (xoay khoá mã hoá mới cho từng tin nhắn) <em>(chưa học ở Chương 7, chỉ là hướng nâng cấp)</em>.</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>Bậc 3 — Cấu trúc dữ liệu và bất biến kiểm chứng gần lời giải:</strong></p>
  <ul>
    <li><strong>Cửa 1:</strong> Bật Redis 8.2.2 qua <code>batRedisTam(18746)</code>, so sánh <code>psubscribe</code> vs <code>subscribe</code> vs <code>ssubscribe</code>/<code>spublish</code> (sự kiện <code>smessage</code>) cho <code>G=6, N=1200</code> (giảm đúng <code>6,0×</code>), mở <code>gw-old:18747</code>, <code>gw-new:18748</code> và <code>lb:18749</code> bằng khung RFC 6455 tối giản để so sánh <code>HardKill</code> với 4 đợt <code>GracefulDrain</code>.</li>
    <li><strong>Cửa 2:</strong> Dựng 4 bảng SQLite <code>conversations(id, last_seq, last_event_seq)</code>, <code>messages(conversation_id, seq, sender_id, client_msg_id, payload_hash, body, deleted, version)</code> kèm <code>UNIQUE(conversation_id, sender_id, client_msg_id)</code>, <code>outbox_events</code> và <code>read_cursors</code>. So SHA-256 trạng thái giữa <code>iPhone</code> và <code>MacBook</code> sau khi rớt <code>seq=5,6</code> và áp <code>MESSAGE_EDITED</code> + <code>MESSAGE_DELETED</code>.</li>
    <li><strong>Cửa 3:</strong> Mở <code>S=4</code> mảnh SQLite trong bộ nhớ cho <code>message_id</code> vs <code>(channel_id, bucket)</code>, bọc <code>fakeDbRead</code> bằng semaphore 20 khe để lộ rõ hàng chờ dưới <code>400</code> người đọc đồng thời khi không gộp, và ghi <code>bucket-0.ndjson.gz</code> / <code>bucket-1.ndjson.gz</code> trong <code>fs.mkdtempSync()</code> (luôn xoá trong <code>finally</code>).</li>
    <li><strong>Cửa 4:</strong> Gọi <code>redis.call('HEXPIRE', pKey, '1', 'FIELDS', '1', 'phone_ios')</code> và <code>2 s</code> cho <code>laptop_mac</code>; chạy 12 phím gõ cách nhau <code>60 ms</code> qua <code>SET typKey 1 PX 400 NX</code>; đo <code>Per-User</code> (<code>600 × 40 = 24.000</code> khung) vs <code>Manifold</code> (<code>6 × 40 = 240</code> khung); và kiểm chứng AES-256-GCM từ chối sửa 1 bit lẫn đổi AAD, còn Sender Key <code>v2</code> chặn cứng thành viên <code>#7</code> đã bị loại.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ngộ nhận "demo Redis 1 nút đã chứng minh xong pipeline đa nút và sức mạnh Cluster của Sharded Pub/Sub" hoặc "demo X25519 tĩnh là E2EE chuẩn Signal".</strong> Đây là hai lỗi phóng đại rất hay bị reviewer bóc trần. Thứ nhất, chạy <code>Promise.all(GET)</code> và <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> trên 1 tiến trình <code>redis-server 8.2.2</code> cục bộ xác nhận đúng API Redis 7+ và mức giảm <code>G×</code> so với <code>PSUBSCRIBE</code>, nhưng <em>không</em> kiểm chứng được cơ chế gom pipeline theo nhóm slot trên đa nút Cluster hay đo lợi thế giảm lưu lượng liên shard <code>1/M</code> của cụm Redis Cluster thật (muốn đo thật phải bật tối thiểu 3 nút với <code>--cluster-enabled yes</code> và dùng <code>ioredis.Cluster</code>). Thứ hai, X25519 tĩnh–tĩnh + AES-256-GCM chứng minh máy chủ mù nội dung và bắt sửa gói tin, nhưng thiếu Forward Secrecy (bí mật chuyển tiếp) và Post-Compromise Security — production cần <strong>X3DH</strong> (bắt tay khoá khi đối phương offline) và <strong>Double Ratchet</strong> (xoay khoá từng tin) <em>(chưa học ở Chương 7, chỉ là hướng nâng cấp)</em>. Hãy luôn nói rõ ranh giới điều mà prototype đã kiểm chứng.</p></div>

<h3>4. Thang chấm Lab 7 (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Điều kiện đạt (kiểm được từ mã và output thật)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cửa 1 — Gateway, Định tuyến &amp; Xả êm (7.1)</strong></td><td>2,5</td><td>Tính đúng quy mô 48 gateway/chi phí theo giả định chung 4 người nhận; chạy thật Redis 8.2.2 <code>Promise.all(GET)</code> kèm <code>enableAutoPipelining: true</code> + TTL cho <code>sess:{uid}</code> + Lua <code>HDEL</code> có điều kiện + <code>PSUBSCRIBE</code> vs <code>SPUBLISH</code> (giảm <code>6,0×</code>); chứng minh <code>4008 SLOW_CONSUMER</code>, Blue/Green RFC 6455 (<code>36/36</code> vs <code>24/36</code>) và <code>0</code> lỗi Auth <code>503</code> (mô hình) dưới Drain+Jitter.</td></tr>
    <tr><td><strong>Cửa 2 — Thứ tự, Idempotency &amp; Đồng bộ (7.2)</strong></td><td>2,5</td><td>Chứng minh lỗ hổng ngoài tx vs <code>BEGIN IMMEDIATE</code> (<code>0</code> lỗ hổng kể cả rollback), ràng buộc <code>UNIQUE</code> có phạm vi + <code>422</code> + Outbox, Watermark kẹp trần (<code>9 → 9 → 11</code>) + tự đẩy người gửi, Holdback + bia mộ <code>event_seq</code> khớp SHA-256 và <code>SNAPSHOT_REQUIRED</code>.</td></tr>
    <tr><td><strong>Cửa 3 — Phân mảnh, Coalescing &amp; Phân tầng (7.3)</strong></td><td>2,5</td><td>Tính đúng chi phí 5 năm All-NVMe vs Hot+R2 (tiết kiệm <code>94,0%</code>) và cỡ bucket trần 100 MB; chứng minh đọc <code>1/4</code> mảnh + nối 60 tin xuyên bucket, Coalescing (<code>400 → 1</code> DB hit), đóng gói <code>.ndjson.gz</code> Kiểm-chứng-trước-khi-Xoá + Cold LRU Cache, và GDPR <code>cold_tombstones</code> giữ nguyên SHA-256 tệp lạnh.</td></tr>
    <tr><td><strong>Cửa 4 — Presence, Nhóm lớn &amp; E2EE (7.4)</strong></td><td>2,5</td><td>Tách đúng shard CPU vs RAM cho Redis Presence; chạy thật <code>HEXPIRE</code> (0 báo offline giả), cổng typing <code>SET NX PX</code> + tắt hẳn &gt; 100, Manifold Batching (giảm <code>100,0×</code> khung Redis), và chạy thật <code>node:crypto</code> X25519 + AES-256-GCM + Safety Number + Sender Key <code>v2</code> chặn thành viên bị loại.</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phơi bày điểm mù</span><span class="lz-d">Chạy <code>01-khung-bat-dau.mjs</code> ghi lại đủ 4 khối <code>FAIL</code> trước khi sửa bất kỳ dòng mã nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vượt 4 cửa chạy thật</span><span class="lz-d">Kiểm chứng sống trên Redis 8.2.2, TCP RFC 6455, 4 mảnh SQLite, gzip Nóng–Lạnh và X25519/AES-GCM.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bơm tải kịch bản stress</span><span class="lz-d">Đẩy lên <code>3M</code> người online, phòng nóng <code>650 tin/s</code>, tầng nóng <code>30 ngày</code>, nhóm <code>1.200</code> và E2EE <code>300</code> để thấy các ngưỡng lật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chốt Mốc dự án 7</span><span class="lz-d">Chuyển thể thành <code>docs/07-chat-and-presence.md</code>, prototype + output thật, <code>ADR-008</code> và thẻ <code>milestone-7</code>.</span></div>
</div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Toàn bộ lời giải chạy thật nằm ở <code>chay/sysd-7-5-lab/02-loi-giai-tham-khao.mjs</code>. Kịch bản tự bật một <code>redis-server 8.2.2</code> cục bộ tạm ở cổng <code>18746</code> (qua <code>cong-cu/redis-tam.mjs</code>), mở hai gateway WebSocket RFC 6455 + một TCP Load Balancer mini trên dải cổng <code>18747–18749</code>, chạy <code>node:sqlite</code> (cả trong RAM lẫn trên tệp tạm), nén bucket lạnh bằng <code>node:zlib</code>, chạy mật mã thật bằng <code>node:crypto</code>, rồi dọn sạch mọi socket, tiến trình Redis và thư mục tạm trong <code>finally</code>. Dưới đây là phần lõi của cả 4 cửa:</p>

<pre><code class="language-javascript">// chay/sysd-7-5-lab/02-loi-giai-tham-khao.mjs (trich phan loi cua ca 4 cua)
// 1. Cua 1: TTL truot cho sess:{uid} + Promise.all(GET) kem enableAutoPipelining: true (an toan cho Cluster; demo 1 nut chua chung minh da node) + Lua HDEL co dieu kien + Sharded SPUBLISH
// Moi gateway song gia han SET gw:alive:{id} 1 EX 15 moi ~5 s
await redis.expire(sessKey, 86_400);
const leaseVals = await Promise.all(entries.map((e) =&gt; redis.get('gw:alive:' + e.gwId)));
const luaCondHdel = [
  "local cur = redis.call('HGET', KEYS[1], ARGV[1])",
  "if not cur then return 0 end",
  "local obj = cjson.decode(cur)",
  "if obj.connId == ARGV[2] and obj.expiresAt == tonumber(ARGV[3]) then",
  "  return redis.call('HDEL', KEYS[1], ARGV[1])",
  "end",
  "return 0"
].join('&#92;n');
// Sharded Pub/Sub (Redis 7+): subs[i].on('smessage', ...) + ssubscribe('sgw:gw-1') + spublish('sgw:gw-1', ...)

// 2. Cua 2: Cap seq nguyen tu + Scoped Idempotency + Outbox + Tu day read_cursor trong BEGIN IMMEDIATE
db.exec('BEGIN IMMEDIATE');
const existing = db.prepare(
  'SELECT seq, payload_hash FROM messages WHERE conversation_id = ? AND sender_id = ? AND client_msg_id = ?'
).get(cid, senderId, clientMsgId);
if (existing) {
  db.exec('COMMIT');
  if (existing.payload_hash !== pHash) return { status: 422, code: 'IDEMPOTENCY_PAYLOAD_MISMATCH' };
  return { status: 200, replayed: true, seq: existing.seq };
}
const row = db.prepare(
  'UPDATE conversations SET last_seq = last_seq + 1, last_event_seq = last_event_seq + 1 WHERE id = ? RETURNING last_seq, last_event_seq'
).get(cid);
// INSERT messages + INSERT outbox_events + UPDATE read_cursors (MAX) -&gt; COMMIT (ROLLBACK de lai 0 lo hong)

// 3. Cua 3: Request Coalescing + Kiem-chung-truoc-khi-Xoa + lop phu GDPR cold_tombstones
const inflight = new Map();
const coalescedRead = (key) =&gt; {
  if (inflight.has(key)) return inflight.get(key);
  const p = fakeDbRead('yes').finally(() =&gt; inflight.delete(key));
  inflight.set(key, p);
  return p;
};
// Kho lanh: ghi .ndjson.gz -&gt; doc lai tu dia -&gt; doi chieu SHA-256 &amp; so dong -&gt; ghi manifest -&gt; xoa dong nong

// 4. Cua 4: Redis 7.4+ HEXPIRE (chay that tren 8.2.2) da thiet bi + Typing NX PX + Manifold batch + X25519/AES-256-GCM
await redis.hset('presence:u:u_minh', 'phone_ios', 'gw-2', 'laptop_mac', 'gw-5');
await redis.call('HEXPIRE', 'presence:u:u_minh', '1', 'FIELDS', '1', 'phone_ios');
await redis.call('HEXPIRE', 'presence:u:u_minh', '2', 'FIELDS', '1', 'laptop_mac');
const alice = generateKeyPairSync('x25519');
const bob = generateKeyPairSync('x25519');
const shared = diffieHellman({ privateKey: alice.privateKey, publicKey: bob.publicKey });</code></pre>

<p><strong>Lần chạy 1 — Quy mô mặc định GuildTalk trước Hackathon</strong> (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2 — số mili-giây sẽ dao động nhẹ theo máy và một lần chạy; Node 22.13+ chạy <code>node:sqlite</code> không cần cờ, bản 22.5–22.12 cũ hơn thêm cờ <code>--experimental-sqlite</code>):</p>
<pre><code class="language-bash">node chay/sysd-7-5-lab/02-loi-giai-tham-khao.mjs</code></pre>
<div class="out">=== CUA 1 (7.1): GATEWAY WEBSOCKET, DINH TUYEN, SHARDED PUB/SUB &amp; DRAIN ===
[1A Uoc luong] 1,200,000 online x 1.5 thiet bi = 1,800,000 ket noi | RAM socket tho: 103.0 GiB | 40 active -&gt; 48 gateway (+20% HA)
[1A Pub/Sub]   PSUBSCRIBE: 2,880,000/s (87.5% rac) vs Dich danh/Sharded (4 nguoi nhan x 1.5 TB &lt;= 6 GW/tin): 360,000/s (0.0% rac, giam 8.0x)
[1A Drain/Cost] 1 GW (37,500 conn): Mo hinh HardKill (50%/s) 18,750/s -&gt; Drain 90s 417/s | Chi phi rieng tang ket noi: $14,814/thang ($8.23/1k conn/mo)
[1B Registry]  Live=[phone_ios@gw-2, laptop_mac@gw-5] | Lua don luoi co dieu kien: 1 (tablet_old@gw-99) | Con lai trong sess:u_minh: 2 (TTL=86400s)
[1B RedisPub]  G=6, N=1200: PSUBSCRIBE=7200 khung (rac 83.3%, 10.7 ms) | Targeted=1200 (2.7 ms) | Sharded SPUBLISH=1200 (0.0% rac, 2.8 ms, giam 6.0x)
[1B Backpres]  sock_fast=OPEN (100/100, maxQ=1) | sock_elevator=4008 SLOW_CONSUMER tai khung #65 (maxQ=64, 16.0 KiB)
[1C BlueGreen] HardKill=24/36 (mat 12, 1001=0, dutNgang=12, dinhNoiLai=12) | GracefulDrain=36/36 (mat 0, 1001=12, dutNgang=0, dinhNoiLai=3)
[1C AuthStorm] (Mo hinh, 50%/s trong cua so 2s) 45,000 conn, tran Auth 4,000/s: HardKill/NoJitter dinh 22,500/s (562.5%, mo hinh 503=33,000) | Drain+Jitter 90s dinh 500/s (12.5%, mo hinh 503=0)

=== CUA 2 (7.2): THU TU SEQ, SCOPED IDEMPOTENCY, WATERMARK &amp; DONG BO DA THIET BI ===
[2A Lock/Rec]  Tran khoa dong SQL=400 tx/s | Kenh nong 480/s = 120.0% -&gt; CHUYEN ACTOR/SNOWFLAKE | Bien nhan: 72,000/s (6,220,800,000 dong/ngay) vs Watermark 12,000 UPDATE/s (giam 6.0x)
[2A Idem/Snap] Idempotency Redis 24h=185.39 GiB vs Tang nong 15p=1.93 GiB (giam 96.0x) | Offline 14d: Delta 7.15 MiB (500 req) vs Snapshot 23.2 KiB (1 req, giam 315x)
[2B SQLiteTx]  Ngoai tx lo hong=[3,7] | Trong BEGIN IMMEDIATE: created=11, replayed=5, rollback=2, loHong=0, outbox=11 | Doi noi dung=422 IDEMPOTENCY_PAYLOAD_MISMATCH | Khac sender=201 seq=11
[2B Watermark] u_linh: read(9)-&gt;9, goiTre(2)-&gt;9, giaMao(999999)-&gt;kepTran=11 | Tu day nguoi gui: u_an=10, u_minh=11
[2C MultiDev]  Rot WS seq=5,6: gapFetch=1, khop iPhone=true (hash=ed73ff5bf851) | Edit/Delete event_seq=12,13: khop=true (hash=8814c9e0f4d4)
[2C Offline]   iPad-Cu lo 133 su kien (&gt; DELTA_CAP=50) -&gt; SNAPSHOT_REQUIRED, chi tai 20 tin (seq 112..131)

=== CUA 3 (7.3): PHAN MANH BUCKET, COALESCING &amp; PHAN TANG NONG-LANH + GDPR ===
[3A 5y Cost]   2.84T tin (965.0 TB tho): All-NVMe=$334,373/mo vs Hot 90d+R2=$19,930/mo (tiet kiem 94.0%, 16.8x) | Hot+S3=$24,015/mo
[3A Partition] Nhom 50 nguoi (10d)=17.0 MB (OK) | Kenh Hackathon 350k/ngay: Khong bucket=217,175 MB -&gt; 10d=1,190 MB -&gt; 1d=119.0 MB
[3B Sharding]  message_id cham 4/4 manh (115 dong) vs (cid,bucket) Trang 1 cham 1/4 manh [b2@s1] (30 dong, khop=true) | Trang 2 [b2@s1(10)+b1@s0(20)], 60 tin giam dan=true
[3B Tomb/Coal] Tombstone scan: 30,000-&gt;10 song (0.75 ms) vs sau compact 10-&gt;10 (0.01 ms) | Coalescing (400 readers): 400 DB hits (277.2 ms) -&gt; 1 DB hit (13.4 ms, giam 400x, hopLe=true)
[3C Hot-&gt;Cold] hot 8,000 -&gt; 4,000 dong | b0: 164.9-&gt;11.2 KiB (14.8x, sha=6a0a5e274aec), b1: 164.9-&gt;11.2 KiB (14.7x, sha=4fcbdc8da610)
[3C Seamless]  Trang1 [HOT:14 + COLD:26] | Trang2 [COLD:40] | DiskRead=1, CacheHit=1, 80 tin lien mach=true | GDPR #1003995 body="[deleted]", fileLanhKhongDoi=true

=== CUA 4 (7.4): PRESENCE HEXPIRE, TYPING GATE, MANIFOLD BATCH &amp; E2EE ===
[4A Presence]  HB 30s=60,000/s -&gt; 2 shard CPU (4 nut HA) trong khi RAM chi 0.59 GiB (1 shard RAM) | Push 160 ban: 400,000/s ($7,963/mo) vs Lazy 14 nguoi: 35,000/s ($697/mo, giam 11.4x)
[4A NhomLon]   Mega 60,000 (15,000 online) tren 48 GW: Per-User=15,000 vs Manifold=48 khung/tin (giam 312.5x) | Typing cap &gt; 100 -&gt; TAT 100%
[4B HEXPIRE]   T=0s ONLINE [phone_ios,laptop_mac] -&gt; T=1.15s ONLINE [laptop_mac] (bao OFFLINE gia=false) -&gt; T=2.25s OFFLINE [] (co lastSeen=true)
[4B Typing]    12 phim go -&gt; 2 broadcast (giam 83.3%, 0 ghi DB) | Ngay sau=true -&gt; Sau TTL=false | Nhom 500 nguoi cho phep=false
[4B Manifold]  M=600, G=6, 40 tin: Per-User=24,000 khung (73.4 ms) vs Manifold=240 khung (2.0 ms, giam 100.0x, giaoDu=true)
[4C E2EE 1-1]  X25519 khop=true | ServerMu=true | GiaiMa=true | ChanSua1Byte=true | ChanReplayAAD=true | BatMITM=true
[4C SenderKey] M=150, 50 tin: Pairwise=7,450 lan (340.5 KiB, 181.3 ms) vs SenderKeys=50 lan gui (2.3 KiB + 8.7 KiB phat khoa, 1.2 ms, giam 149x gui) | Rekey v2 (148 goi/1 sender): #0 doc=true, chan #7=true

[TONG KET] TAT CA 4 CUA LAB 7 (GUILDTALK) DEU DAT!</div>

<p><strong>Lần chạy 2 — Kịch bản stress (tăng 2,5× người dùng, siết cửa sổ nóng 30 ngày, tăng nhóm &amp; E2EE):</strong> Hãy nhìn các ngưỡng kiến trúc tự động dịch chuyển khi bạn đổi biến môi trường — số gateway nhảy từ <code>48 → 136</code> (tỉ lệ khung rác của <code>PSUBSCRIBE</code> dưới giả định chung 4 người nhận × 1,5 thiết bị vọt từ <code>87,5%</code> lên <code>95,6%</code>, định tuyến đích danh giảm <code>8,0× → 22,7×</code>; với tin nhắn 1-1 tỉ lệ giảm còn cao hơn, còn kênh 60.000 người bị kẹp trần ở <code>G</code> khung bằng Manifold ở Cửa 4), siết tầng nóng xuống <code>30 ngày</code> kéo chi phí lưu trữ còn <code>$9.056/tháng</code> (tiết kiệm <code>97,3%</code> so với All-NVMe, rẻ hơn S3 tới <code>$7.298/tháng</code> khi đọc lạnh <code>60 TB/tháng</code>), CPU Redis Presence nhân đôi lên <code>4 shard / 8 nút</code> trong khi RAM vẫn chỉ <code>1,47 GiB</code>, Manifold vọt lên mức giảm <code>200,0×</code>, và Sender Keys cắt <code>299×</code> số lần mã hoá (<code>343,6 ms → 1,2 ms</code>):</p>
<pre><code class="language-bash">CONCURRENT_USERS=3000000 CONNS_PER_GW=40000 DRAIN_WINDOW_S=180 STORM_CONNS=80000 AUTH_CAP_PER_SEC=4000 HOT_CONV_MSG_PER_SEC=650 HOT_DAYS=30 COLD_READ_TB_MO=60 CONCURRENT_READERS=600 GROUP_MEMBERS=1200 E2EE_GROUP_SIZE=300 node chay/sysd-7-5-lab/02-loi-giai-tham-khao.mjs</code></pre>
<div class="out">=== CUA 1 (7.1): GATEWAY WEBSOCKET, DINH TUYEN, SHARDED PUB/SUB &amp; DRAIN ===
[1A Uoc luong] 3,000,000 online x 1.5 thiet bi = 4,500,000 ket noi | RAM socket tho: 257.5 GiB | 113 active -&gt; 136 gateway (+20% HA)
[1A Pub/Sub]   PSUBSCRIBE: 8,160,000/s (95.6% rac) vs Dich danh/Sharded (4 nguoi nhan x 1.5 TB &lt;= 6 GW/tin): 360,000/s (0.0% rac, giam 22.7x)
[1A Drain/Cost] 1 GW (33,088 conn): Mo hinh HardKill (50%/s) 16,544/s -&gt; Drain 180s 184/s | Chi phi rieng tang ket noi: $27,134/thang ($6.03/1k conn/mo)
...
[1C AuthStorm] (Mo hinh, 50%/s trong cua so 2s) 80,000 conn, tran Auth 4,000/s: HardKill/NoJitter dinh 40,000/s (1000.0%, mo hinh 503=68,000) | Drain+Jitter 180s dinh 445/s (11.1%, mo hinh 503=0)
...
[2A Lock/Rec]  Tran khoa dong SQL=400 tx/s | Kenh nong 650/s = 162.5% -&gt; CHUYEN ACTOR/SNOWFLAKE | Bien nhan: 72,000/s (6,220,800,000 dong/ngay) vs Watermark 12,000 UPDATE/s (giam 6.0x)
...
[3A 5y Cost]   2.84T tin (965.0 TB tho): All-NVMe=$334,373/mo vs Hot 30d+R2=$9,056/mo (tiet kiem 97.3%, 36.9x) | Hot+S3=$16,354/mo
...
[3B Tomb/Coal] Tombstone scan: 30,000-&gt;10 song (0.75 ms) vs sau compact 10-&gt;10 (0.04 ms) | Coalescing (600 readers): 600 DB hits (401.2 ms) -&gt; 1 DB hit (13.5 ms, giam 600x, hopLe=true)
...
[4A Presence]  HB 30s=150,000/s -&gt; 4 shard CPU (8 nut HA) trong khi RAM chi 1.47 GiB (1 shard RAM) | Push 160 ban: 400,000/s ($7,963/mo) vs Lazy 14 nguoi: 35,000/s ($697/mo, giam 11.4x)
[4A NhomLon]   Mega 60,000 (15,000 online) tren 136 GW: Per-User=15,000 vs Manifold=136 khung/tin (giam 110.3x) | Typing cap &gt; 100 -&gt; TAT 100%
...
[4B Manifold]  M=1200, G=6, 40 tin: Per-User=48,000 khung (131.8 ms) vs Manifold=240 khung (3.4 ms, giam 200.0x, giaoDu=true)
...
[4C SenderKey] M=300, 50 tin: Pairwise=14,950 lan (683.3 KiB, 343.6 ms) vs SenderKeys=50 lan gui (2.3 KiB + 17.5 KiB phat khoa, 1.2 ms, giam 299x gui) | Rekey v2 (298 goi/1 sender): #0 doc=true, chan #7=true

[TONG KET] TAT CA 4 CUA LAB 7 (GUILDTALK) DEU DAT!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Xem hệ chat production là "một khối chung" thay vì cô lập miền lỗi Nóng, Lạnh và Phù du.</strong> Hãy nhớ hai sự cố thật đã công bố của Slack: ngày 04/01/2021 (lượng lớn người dùng mở app sau kỳ nghỉ với cache nguội làm quá tải AWS Transit Gateways) và sự cố 2-22-22 ngày 22/02/2022 (đợt nâng cấp Consul 25% làm xả cache Memcached, kéo bão truy vấn quét toàn shard dội vào cụm Vitess/MySQL tới khi phải bóp tốc độ client boot ở tầng API). Nếu Presence, Đang gõ, Lịch sử lạnh và Luồng tin nhắn lõi dùng chung một cụm Redis hay một pool DB, chỉ một cơn bão đang gõ hoặc đợt cuộn lịch sử cũ cũng kéo sập luôn việc gửi tin. Luôn cô lập lưu lượng phù du (fail-open — rớt êm khi quá tải) khỏi đường ghi tin nhắn bền vững và đường đọc kho lạnh.</p></div>

<h3>Nếu… thì sao? &amp; Góc nhìn kẻ xấu: 4 phép kiểm sự cố và lạm dụng</h3>
<p>Trước khi ký duyệt bất kỳ tài liệu thiết kế (design doc) chat nào, hãy kiểm chéo đủ cả 4 tình huống hỏng hóc bất ngờ và đòn phá hoại sau:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu cụm Redis Presence sập ngay đỉnh Hackathon?</div><div class="lz-nsub"><strong>Fail-open (mở bỏ qua lỗi):</strong> Luồng gửi/nhận tin nhắn cốt lõi vẫn sống qua DB + cụm Pub/Sub riêng, giao diện chỉ tạm ẩn chấm xanh — tuyệt đối không để tính năng phù du làm chết luồng tin nhắn chính.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu giả mạo <code>client_msg_id</code> hoặc gửi <code>read-cursor = 999999</code></div><div class="lz-nsub">Khoanh vùng idempotency theo bộ ba <code>(conversation_id, sender_id, client_msg_id)</code> kèm SHA-256 <code>payload_hash</code> (<code>422</code> khi đổi nội dung) và kẹp trần <code>&lt;= conversations.last_seq</code> ngay trên máy chủ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu xả bão đang gõ / <code>@everyone</code> hoặc treo hàng nghìn socket chậm</div><div class="lz-nsub">Chặn bằng <code>SET ... NX PX</code> + tắt hẳn đang gõ ở nhóm &gt; <code>100</code> người, giới hạn tần suất (rate-limit) lượt tag, và cắt thẳng các máy khách chậm bằng mã đóng <code>4008 SLOW_CONSUMER</code> tại trần <code>maxOutboundQueue</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Máy chủ bị chiếm quyền cố đánh tráo khoá (MITM) hoặc phát lại khung E2EE</div><div class="lz-nsub">Trói <code>room|seq|keyVersion</code> vào dữ liệu xác thực đi kèm (AAD) của AES-256-GCM để chặn phát lại sang phòng khác, hiển thị mã an toàn (Safety Number) đối chiếu ngoài băng để phát hiện MITM, và xoay Sender Key ngay khi đuổi thành viên.</div></div></div>
</div>

<h3>🚀 Thử thách thêm (cho người muốn đi sâu)</h3>
<ul>
  <li><strong>Thử thách 1 — Đo thật <code>SPUBLISH</code> trên cụm 3 nút Redis Cluster:</strong> Tự dựng 3 tiến trình <code>redis-server 8.2.2</code> cục bộ với cờ <code>--cluster-enabled yes</code> (dùng <code>ioredis.Cluster</code>) và đo mức giảm lưu lượng liên shard <code>1/M</code> thật giữa <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> và <code>PUBLISH</code>/<code>SUBSCRIBE</code> cổ điển. <strong>Lưu ý cổng bus:</strong> mặc định Redis Cluster mở thêm cổng bus = <code>cổng + 10000</code> (nên 3 nút ở <code>18740–18742</code> sẽ mở cổng bus <code>28740–28742</code>, nằm ngoài dải demo <code>18700–18749</code> của khoá và sẽ lỗi khởi tạo cụm nếu bị chặn). Hãy truyền tường minh <code>--cluster-port</code> để cả 6 cổng nằm gọn trong <code>18740–18745</code> (cổng client <code>18740, 18741, 18742</code> đi kèm cổng bus <code>--cluster-port 18743, 18744, 18745</code>) — hoặc trên máy cá nhân hãy đảm bảo dải cổng bus mặc định <code>28740–28742</code> đang trống.</li>
  <li><strong>Thử thách 2 — Đóng khối nhiều kênh vào 1 tệp lạnh có chỉ mục byte-range:</strong> Trong <code>giaiCua3()</code>, thay vì ghi 1 tệp <code>.ndjson.gz</code> cho mỗi <code>(channel, bucket)</code> (dễ nổ số lượt <code>PUT</code> Class A R2 ở quy mô toàn cầu), hãy gom 20 kênh nhỏ vào chung một tệp khối có sắp thứ tự và lưu <code>(channel_id, bucket, byte_offset, byte_length)</code> trong <code>archive_manifests</code> để đọc đúng lát cắt byte.</li>
  <li><strong>Thử thách 3 — Xoay Sender Key lười dưới bão đuổi spammer:</strong> Mở rộng <code>giaiCua4()</code> sao cho khi quản trị viên đuổi 15 tài khoản spam trong vòng 5 giây, nhóm chỉ gắn cờ <code>dirty</code> thay vì xoay khoá 15 lần liên tiếp, rồi xoay Sender Key <code>v2</code> đúng một lần ở tin nhắn kế tiếp — cắt từ <code>15 × O(M)</code> xuống còn <code>1 × O(M)</code>.</li>
</ul>

<h3>🛠 Mốc dự án 7: Hồ sơ Kiến trúc Chat, Đồng bộ, Lưu trữ &amp; Presence + ADR-008 cho dự án của bạn</h3>
<p>Mở rộng ngay kho Git <code>my-system-design-portfolio/</code> của bạn (đã gắn thẻ <code>milestone-6</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-5-lab">Lab 6</a>) bằng cách thiết kế trọn bộ <strong>tầng nhắn tin thời gian thực, đồng bộ đa thiết bị, lưu trữ nhiều năm và trạng thái online/nhóm</strong> cho <strong>đề tài xuyên suốt bạn đã đăng ký ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · docs/07-chat-and-presence.md</span><span class="lz-v">Tài liệu thiết kế Chương 7 đầy đủ cho đề tài của bạn: ước lượng số gateway WebSocket + kế hoạch xả êm khi deploy (hoặc chứng minh sòng phẳng vì sao 1 VPS + Socket.IO là đủ ở Giai đoạn 1), lược đồ thứ tự &amp; đồng bộ (<code>seq</code>, scoped idempotency, Watermark, <code>event_seq</code>, <code>DELTA_CAP</code>), bảng chi phí lưu trữ 5 năm + kho lạnh R2 + lớp phủ GDPR, và thiết kế Presence/Typing/Nhóm lớn (cùng quyết định rõ E2EE có nằm trong phạm vi hay không và vì sao).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · prototypes/07-chapter7-chat-presence.mjs</span><span class="lz-v">Chương trình Node.js + Redis 7.4+ (chạy thật trên 8.2.2) + <code>node:sqlite</code> + <code>node:crypto</code> chạy thật kiểm chứng định tuyến/xả êm, <code>seq</code> nguyên tử + idempotency + Watermark + hội tụ đa thiết bị, phân mảnh/phân tầng nóng–lạnh + GDPR tombstone, và <code>HEXPIRE</code> presence + Manifold (hoặc E2EE nếu đề tài cần) bằng chính số liệu đề tài của bạn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · prototypes/07-chapter7-chat-presence.txt</span><span class="lz-v">Output terminal chép nguyên văn từ hai lần chạy prototype ở quy mô mặc định và quy mô stress 2,5×–3×.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · docs/12-adrs/008-realtime-chat-storage-and-presence.md</span><span class="lz-v">ADR (Architecture Decision Record — bản ghi quyết định kiến trúc) một trang ghi rõ các lối tắt đã loại bỏ (<code>PSUBSCRIBE</code> toàn cụm, Hard-Kill, cấp <code>seq</code> ngoài tx, bảng biên nhận từng tin, lưu All-NVMe 5 năm, Push tới tất cả bạn bè, bật E2EE mù quáng làm gãy tìm kiếm/kiểm duyệt) kèm ngưỡng số cụ thể để xem xét lại.</span></div>
</div>

<p><strong>Mốc dự án 7 nghĩa là gì với từng đề tài đăng ký:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đã đăng ký (từ Bài 0.8)</th><th>Gateway &amp; Đồng bộ (7.1–7.2)</th><th>Lưu trữ nhiều năm (7.3)</th><th>Presence, Nhóm &amp; E2EE (7.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI ở quy mô lớn (Mặc định)</strong></td><td>Chat hỗ trợ sinh viên–trợ giảng phòng lab &amp; phòng xử lý sự cố IoT xuyên 50 trường: Session Registry + xả êm có jitter; <code>BEGIN IMMEDIATE</code> cấp <code>seq</code> + scoped idempotency + Watermark + <code>SNAPSHOT_REQUIRED</code> cho laptop sinh viên mở lại giữa hai học kỳ</td><td>PostgreSQL phân vùng theo tháng (<code>PARTITION BY RANGE</code>) cho 90 ngày nóng + lưu kho lạnh R2 Kiểm-chứng-trước-khi-Xoá cho nhật ký phòng lab 5 năm; Request Coalescing cho kênh thông báo toàn trường; <code>cold_tombstones</code> cho yêu cầu xoá dữ liệu sinh viên</td><td>Presence đa thiết bị bằng <code>HEXPIRE</code> cho trợ giảng trực ca (liên hệ trực tiếp cơ chế lease/heartbeat 60 s của CT Work trên <code>cuongthai.com</code>); Lazy Viewport cho danh sách lớp; tắt đang gõ &gt; 100 người; ghi rõ <strong>KHÔNG dùng E2EE</strong> cho phòng lab/trợ lý AI để giữ tìm kiếm &amp; kiểm toán (chốt trong ADR-008)</td></tr>
    <tr><td><strong>2. Học trực tuyến &amp; cộng đồng sinh viên</strong></td><td>Kênh hỏi-đáp môn học &amp; nhóm học tập: Targeted/Sharded Pub/Sub + xả êm RFC 6455 <code>1001</code>; Holdback bù rớt khung &amp; <code>event_seq</code> cho chỉnh sửa đoạn mã và xoá kiểm duyệt</td><td>Phân mảnh <code>(channel_id, bucket)</code> 10 ngày giữ kênh môn nhập môn đông sinh viên dưới 100 MB; đẩy học kỳ cũ lên R2 (tiết kiệm &gt;90% so với All-NVMe)</td><td>Danh sách đang online dạng Lazy Viewport trong lớp 500 sinh viên; gom lô Manifold cho phòng chat trực tiếp buổi giảng; cắt typing trên 100 người</td></tr>
    <tr><td><strong>3. Đặt vé sự kiện &amp; lịch phòng khám</strong></td><td>Chat tiền khám bác sĩ–bệnh nhân &amp; bàn hỗ trợ sự kiện: <code>seq</code> chặt + scoped idempotency để tin y tế/đặt vé không lặp khi Wi-Fi bệnh viện chập chờn; biên nhận đọc đơn điệu</td><td>90 ngày nóng trên SQL + kho lạnh R2 mã hoá phía máy chủ kèm kiểm chứng SHA-256 chặt và chính sách giữ/xoá qua <code>cold_tombstones</code></td><td>Trạng thái trực/vắng của bác sĩ qua <code>HEXPIRE</code> + <code>lastSeen</code>; phân tích rõ đánh đổi nếu bật E2EE cho tin 1-1 nhạy cảm bác sĩ–bệnh nhân (mất tìm kiếm/kiểm duyệt phía máy chủ)</td></tr>
    <tr><td><strong>4. Giao đồ ăn &amp; đặt bàn nhiều quán</strong></td><td>Chat 3 bên khách–tài xế–quán theo từng đơn hàng: phòng chat ngắn hạn định tuyến qua Session Registry, nối bù nhanh bằng <code>?after=seq</code> khi tài xế chui hầm gửi xe</td><td>Cửa sổ nóng ngắn (30 ngày) trong DB + nén đẩy R2 phục vụ đối soát khiếu nại, tự dọn theo luật vòng đời khi hết hạn khiếu nại</td><td>Heartbeat + TTL trạng thái sẵn sàng của tài xế (fail-open nếu Redis Presence chớp tắt); phòng 3 người giữ đang gõ có khử dội <code>SET NX PX</code></td></tr>
    <tr><td><strong>5. Rút gọn link &amp; chia sẻ file nhiều người dùng</strong></td><td>Chat nhóm không gian làm việc &amp; luồng bình luận trực tiếp trên link/file: gateway WebSocket có trần <code>4008 SLOW_CONSUMER</code>; đồng bộ đã đọc tắt chấm đỏ xuyên web và điện thoại</td><td>Phân vùng bảng bình luận/chat nóng + lưu lạnh R2 đồng bộ cùng vòng đời dọn file; Request Coalescing cho bộ sưu tập công khai đột biến lượt xem</td><td>Presence theo Lazy Viewport (chỉ thành viên trong workspace đang mở); gom lô Manifold cho không gian tổ chức đông người</td></tr>
    <tr><td><strong>6. Đề tài tự chọn (vd SWP391)</strong></td><td>Xác định phạm vi chat/hỗ trợ thời gian thực, chứng minh cỡ kết nối + xả êm + <code>seq</code> nguyên tử/idempotency/hội tụ đa thiết bị</td><td>Tính dung lượng 5 năm + cỡ bucket cho đề tài, kiểm chứng đóng gói Nóng–Lạnh + lớp phủ GDPR</td><td>Thiết kế presence đa thiết bị, trần typing, phân tầng fan-out nhóm và chốt quyết định E2EE trong <code>ADR-008</code></td></tr>
  </tbody>
</table>

<p>Thêm các tệp Mốc dự án 7 mới ngay bên cạnh <code>milestone-0</code> tới <code>milestone-6</code> trong kho <code>my-system-design-portfolio/</code> <em>(đoạn này là cây thư mục minh hoạ, không chạy bằng Node; hãy điền bằng số liệu đề tài của chính bạn, không chép số GuildTalk)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                      # Cap nhat bang moc: tick xong Moc 7
  docs/
    00-overview.md                                               # Tu Moc 0
    01-capacity-cost-slo.md                                      # Tu Moc 1
    02-scaling-evolution.md                                      # Tu Moc 2
    03-building-blocks.md                                        # Tu Moc 3
    04-url-shortener-and-links.md                                # Tu Moc 4
    05-distributed-rate-limiter.md                               # Tu Moc 5
    06-feed-and-notifications.md                                 # Tu Moc 6
    07-chat-and-presence.md                                      # MOI: Gateway/Drain, seq/Idempotency/Sync, Luu tru 5 nam/R2 &amp; Presence/Manifold/E2EE
    12-adrs/
      001-stage1-single-vps-r2.md                                # Tu Moc 0
      002-chapter1-slo-cost-budget.md                            # Tu Moc 1
      003-scaling-stage-no-premature-sharding.md                 # Tu Moc 2
      004-building-blocks-db-cache-queue-storage-id.md           # Tu Moc 3
      005-shareable-links-redirect-analytics-anti-abuse.md       # Tu Moc 4
      006-distributed-rate-limiting-and-edge-defense.md          # Tu Moc 5
      007-feed-ranking-and-notification-bulkheads.md             # Tu Moc 6
      008-realtime-chat-storage-and-presence.md                  # MOI: Cac loi tat da loai bo + nguong so xem xet lai
  prototypes/
    00-chapter0-audit.mjs                                        # Tu Moc 0
    01-chapter1-audit.mjs                                        # Tu Moc 1
    02-chapter2-evolution.mjs                                    # Tu Moc 2
    03-chapter3-blocks.mjs                                       # Tu Moc 3
    04-chapter4-shortener.mjs                                    # Tu Moc 4
    05-chapter5-ratelimiter.mjs                                  # Tu Moc 5
    06-chapter6-feed-notify.mjs                                  # Tu Moc 6
    07-chapter7-chat-presence.mjs                                # MOI: Script chay that kiem chung Chuong 7 cho de tai cua ban
    07-chapter7-chat-presence.txt                                # MOI: Output that (mac dinh + stress)</code></pre>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 7):</strong></p>
<ul>
  <li>Kho của bạn có đủ <code>docs/07-chat-and-presence.md</code>, <code>docs/12-adrs/008-realtime-chat-storage-and-presence.md</code> và <code>prototypes/07-chapter7-chat-presence.mjs</code> + <code>.txt</code>.</li>
  <li>Prototype chạy sạch trên Redis 7.4+ (8.2.2) thật + <code>node:sqlite</code> + <code>node:crypto</code> và in đủ số liệu xác minh cho cả 4 cửa (mặc định + stress).</li>
  <li><code>ADR-008</code> liệt kê đủ các phương án đã loại (<code>PSUBSCRIBE</code> toàn cụm, Hard-Kill, cấp <code>seq</code> ngoài tx, bảng biên nhận từng tin, All-NVMe 5 năm, Push mọi bạn bè, đánh đổi phạm vi E2EE) kèm ngưỡng số để xem xét lại, và đã gắn thẻ <code>git tag milestone-7</code>.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội kỹ thuật làm sản phẩm thật không bao giờ nhảy thẳng vào 136 gateway WebSocket, ScyllaDB và Sender Keys ngay Ngày 1. Trên một VPS 6 GB RAM như <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose chạy Next.js, Express, PostgreSQL, Redis và R2), một máy chủ Socket.IO có sticky session, cấp <code>seq</code> nguyên tử bằng giao dịch PostgreSQL, ràng buộc <code>UNIQUE</code> cho idempotency và phân vùng bảng theo tháng đã gánh gọn hàng nghìn người dùng đồng thời — đi kèm kỷ luật deploy chặt chẽ (sau sự cố thật ngày 06/07/2026 đua container và 18/08/2026 chết 502 khoảng 7 phút trên <code>cuongthai.com</code>, mọi đợt deploy đều đi qua một script tuần tự duy nhất có smoke-test). Khi lưu lượng lớn dần, các công ty tiến hoá từng nấc có số đo như Slack Engineering đã công bố (tách Gateway Servers, Channel Servers, Presence Servers và lớp cache biên Flannel) và Discord Engineering (MongoDB → Cassandra với bucket 10 ngày → 72 nút ScyllaDB + Rust Data Services có Request Coalescing, Elixir BEAM + gom lô Manifold, Rustler <code>SortedSet</code> và mã giao thức Gateway <code>Opcode 7 RECONNECT</code> / <code>Opcode 6 RESUME</code>). Bạn sẽ đào sâu hơn về giao thức mật mã, đồng thuận phân tán, diễn tập trực sự cố và thử tải khi các khoá <em><a href="/courses/applied-cryptography">Applied Cryptography</a></em>, <em>Distributed Systems</em>, <em>Incident Response</em> và <em>Performance &amp; Load Testing</em> mở đầy đủ. Bước kế tiếp: khoá chặt kiến thức Chương 7 qua <a href="/courses/system-design/learn?lessonSlug=sysd-7-6-quiz">Bài 7.6 — Kiểm tra Chương 7</a>, rồi sang <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Chương 8 — Case study: Thanh toán và Ví</a> (theo dõi tiến độ trên <a href="/roadmap/system-design">Lộ trình System Design</a> hoặc <a href="/roadmap/backend">Lộ trình Backend</a>).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập / Fresher] "Sao không dùng Redis <code>INCR</code> cấp số thứ tự tin nhắn cho nhanh và tạo bảng biên nhận lưu 1 dòng cho mỗi tin × mỗi người đọc?"</strong> — <em>Trả lời mẫu:</em> Hai lỗi đã chứng minh trực tiếp trong bài lab: (1) Cấp <code>seq</code> ngoài giao dịch CSDL sẽ để lại lỗ hổng vĩnh viễn (<code>3, 7</code>) mỗi khi giao dịch ghi bị rollback, khiến máy khách gọi API bù lỗ hổng vô tận; gộp <code>UPDATE conversations SET last_seq = last_seq + 1</code> vào chung một giao dịch đảm bảo <code>0</code> lỗ hổng. (2) Bảng biên nhận từng tin sẽ nổ lên <code>6,22 tỉ</code> dòng/ngày ở <code>18.000 tin/s</code> × 4 người nhận, trong khi con trỏ Watermark đơn điệu (<code>last_read_seq</code>) + gom lô 2 s sinh <code>0</code> dòng mới/ngày và giảm <code>6,0×</code> lưu lượng ghi (<code>72.000 → 12.000 UPDATE/s</code> trong bài lab). <em>Câu đào sâu "vì sao":</em> "Vì sao máy chủ bắt buộc phải kẹp trần <code>PUT /read-cursor</code> ở <code>&lt;= last_seq</code>?" (Nếu không, một client lỗi hoặc kẻ xấu gửi <code>999999</code> sẽ làm số tin chưa đọc bị đóng băng về 0 cho mọi tin tương lai.) <em>Lỗi hay gặp:</em> Đề xuất dùng đồng hồ máy khách hoặc UUIDv7 để sắp thứ tự không lỗ hổng (cả hai đều không phát hiện được khung WS bị rớt trong <code>O(1)</code>).</li>
  <li><strong>[Junior / 1–2 năm] "Bên anh đã gửi khung đóng WebSocket <code>1001 Going Away</code> khi deploy rồi, sao Auth API vẫn trả <code>503</code>?"</strong> — <em>Trả lời mẫu:</em> Gửi <code>1001</code> cùng một thời điểm cho cả <code>45.000</code> kết nối vẫn tạo đúng bức tường nối lại hệt <code>kill -9</code> (trong mô hình giả định 50% kết nối nối lại trong giây đầu / cửa sổ bão 2 s với timeout Auth 3 s, đỉnh tải chạm <code>22.500 req/s</code> đâm vào trần Auth <code>4.000 req/s</code> → <code>33.000</code> yêu cầu bị từ chối <code>503</code> theo mô hình). Quy trình đúng là chuyển readiness/LB sang gateway mới trước, rồi xả kết nối cũ theo nhiều đợt có jitter trải đều trên <code>90–180 s</code>, kéo đỉnh nối lại mô hình xuống <code>500 req/s</code> (<code>12,5%</code> trần Auth, <code>0</code> từ chối theo mô hình). <em>Câu đào sâu "vì sao":</em> "Vì sao dọn phiên cũ trong Redis phải dùng Lua so khớp thay vì <code>HDEL</code> thẳng?" (Vì người dùng có thể đã nối lại thành công vào gateway khoẻ với <code>connId</code> mới; <code>HDEL</code> mù sẽ xoá nhầm phiên sống.) <em>Lỗi hay gặp:</em> Nhầm giữa đóng TCP tử tế với xả kết nối có kiểm soát tốc độ.</li>
  <li><strong>[Mid / 2–3 năm] "Vì sao Discord phân mảnh tin nhắn theo <code>(channel_id, bucket)</code> mà vẫn cần Request Coalescing, và xử lý xoá GDPR trên tệp lạnh R2 bất biến thế nào?"</strong> — <em>Trả lời mẫu:</em> Phân mảnh theo <code>message_id</code> ép mọi lần mở phòng quét toàn bộ <code>4/4</code> mảnh (scatter-gather), còn phân mảnh chỉ theo <code>channel_id</code> khiến kênh Hackathon nóng phình tới <code>217.175 MB</code> trong 5 năm (vượt xa ngưỡng ~100 MB mỗi partition của Cassandra/ScyllaDB). Thêm bucket 10 ngày (hoặc 1 ngày với kênh cực nóng) đưa lượt đọc về đúng <code>1/S</code> mảnh, còn Request Coalescing chắn trước kho dữ liệu gom <code>400–600</code> lượt đọc đồng thời về đúng <code>1</code> truy vấn DB (<code>277,2 ms → 13,4 ms</code>). Về chi phí 5 năm, đẩy bucket lạnh sang R2 tiết kiệm <code>94,0%–97,3%</code> so với All-NVMe, và ghi yêu cầu xoá GDPR vào bảng phủ nhỏ <code>cold_tombstones</code> để che tin đã xoá lúc đọc mà không cần giải nén ghi lại các tệp <code>.ndjson.gz</code> bất biến trước kỳ gộp định kỳ. <em>Câu đào sâu "vì sao":</em> "Thứ tự 4 bước khi đẩy kho lạnh phải theo trình tự nào để người dùng không bao giờ thấy mất lịch sử?" (Tải lên → đọc lại kiểm SHA-256 &amp; số dòng → ghi manifest → trình đọc luôn tra manifest → xoá dữ liệu nóng sau cùng.) <em>Lỗi hay gặp:</em> Xoá dữ liệu nóng trước khi kiểm chứng tệp lạnh hoặc chạy <code>DELETE</code> từng dòng trên PostgreSQL thay vì <code>DETACH PARTITION CONCURRENTLY</code> + <code>DROP TABLE</code>.</li>
  <li><strong>[Senior / 3+ năm] "Ở mức 3 triệu người online, vì sao Redis Presence nghẽn CPU trước khi đầy RAM, Manifold giải quyết fan-out nhóm lớn thế nào, và điều gì bị gãy nếu sếp đòi bật E2EE cho mọi phòng?"</strong> — <em>Trả lời mẫu:</em> Với <code>4,5 triệu</code> kết nối gửi heartbeat mỗi 30 s, dữ liệu Presence chỉ tốn <code>1,47 GiB</code> RAM (lọt gọn 1 shard RAM) nhưng dội tới <code>150.000 heartbeat/s</code> (~300k–450k lệnh Redis/s) nên cần tới <code>4 shard CPU / 8 nút HA</code>; đổi từ Push 160 bạn sang Lazy Viewport (14 người) giảm <code>11,4×</code> chi phí băng thông ra (<code>$7.963 → $697/tháng</code>). Ở nhóm <code>60.000</code> thành viên (<code>15.000</code> online), gom lô Manifold theo gateway đích kẹp trần xuống tối đa <code>G</code> khung Redis mỗi tin (<code>48–136</code> thay vì <code>15.000</code> — đo thật trên Redis 8.2.2 giảm <code>100×–200×</code>). Bật E2EE (dù Sender Keys đã giảm gửi tin từ <code>O(M)</code> xuống <code>O(1)</code> và xoay khoá <code>O(M × S)</code> khi đuổi thành viên) sẽ làm gãy tìm kiếm toàn văn phía máy chủ, xem trước đường dẫn, quét spam/lạm dụng tự động, lưu trữ kiểm toán và đồng bộ lịch sử tức thì cho thiết bị mới — nên E2EE phải là quyết định đánh đổi sản phẩm có ý thức chứ không phải ô tick mặc định. <em>Câu đào sâu "vì sao":</em> "Vì sao các app chat lớn tắt cứng chỉ báo đang gõ trên ngưỡng ~100 thành viên?" (Vì số khung đang gõ tăng theo tích người đang gõ × số thành viên — riêng 1 phòng 500 người đã bắn <code>24.950 khung/s</code>, làm nghẹt luồng tin nhắn cốt lõi.) <em>Lỗi hay gặp:</em> Định cỡ cụm Redis Presence chỉ nhìn RAM hoặc hứa tích hợp AI/tìm kiếm phía máy chủ trên phòng E2EE.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p><strong>Nhịp làm thực tế (trọn lab + Mốc 7 = 2–3 giờ; chia mỗi lượt 15–20 phút xử lý dứt điểm đúng 1 cửa):</strong> Hãy làm ngay Lượt 1 (chạy mã khởi đầu + Cửa 1) trong 15–20 phút, rồi tách riêng từng lượt 15–20 phút cho Cửa 2, Cửa 3, Cửa 4 + stress và Mốc dự án 7.</p><ol>
  <li><strong>Lượt 1 (15–20 phút) — Lộ lỗi &amp; sửa Cửa 1:</strong> Chạy <code>node chay/sysd-7-5-lab/01-khung-bat-dau.mjs</code>, đọc kỹ đủ 4 khối <code>FAIL</code>, chép sang tệp làm việc riêng và hoàn thiện Cửa 1 (ước lượng 48 gateway/chi phí theo giả định 4 người nhận, Redis 8.2.2 <code>Promise.all(GET)</code> kèm <code>enableAutoPipelining: true</code> + TTL <code>sess:{uid}</code> + Lua <code>HDEL</code> có điều kiện + <code>SPUBLISH</code>, cắt <code>4008 SLOW_CONSUMER</code>, Blue/Green RFC 6455 Drain + mô hình bão Auth).</li>
  <li><strong>Lượt 2–4 (mỗi lượt 15–20 phút) — Hoàn thiện Cửa 2, Cửa 3 &amp; Cửa 4:</strong> Làm lần lượt Cửa 2 (SQLite <code>BEGIN IMMEDIATE</code> + scoped idempotency + Watermark + Holdback/Tombstone/Snapshot), Cửa 3 (4 mảnh <code>(channel_id, bucket)</code> + Coalescing + gzip Kiểm-chứng-trước-khi-Xoá + Cold LRU + GDPR <code>cold_tombstones</code>) và Cửa 4 (<code>HEXPIRE</code> + typing <code>SET NX PX</code> + Manifold Batching + <code>node:crypto</code> X25519/AES-256-GCM/Sender Keys <code>v2</code>), đối chiếu với <code>node chay/sysd-7-5-lab/02-loi-giai-tham-khao.mjs</code> (cần <code>redis-server</code> trên PATH).</li>
  <li><strong>Kiểm tra stress (15 phút):</strong> Chạy <code>CONCURRENT_USERS=3000000 CONNS_PER_GW=40000 DRAIN_WINDOW_S=180 STORM_CONNS=80000 AUTH_CAP_PER_SEC=4000 HOT_CONV_MSG_PER_SEC=650 HOT_DAYS=30 COLD_READ_TB_MO=60 CONCURRENT_READERS=600 GROUP_MEMBERS=1200 E2EE_GROUP_SIZE=300 node chay/sysd-7-5-lab/02-loi-giai-tham-khao.mjs</code> và đối chiếu đủ 4 cú lật ngưỡng.</li>
  <li><strong>Lượt 5 (Mốc dự án 7):</strong> Chuyển thể thành <code>my-system-design-portfolio/prototypes/07-chapter7-chat-presence.mjs</code> cho đề tài đã đăng ký của bạn, lưu <code>07-chapter7-chat-presence.txt</code>, hoàn thiện <code>docs/07-chat-and-presence.md</code> + <code>ADR-008</code> và chạy <code>git tag milestone-7</code>.</li>
</ol><p><strong>Đạt khi:</strong> <code>01-khung-bat-dau.mjs</code> phơi bày đủ 4 cửa đỏ; <code>02-loi-giai-tham-khao.mjs</code> in <code>[TONG KET] TAT CA 4 CUA LAB 7 (GUILDTALK) DEU DAT!</code> ở cả lần chạy mặc định lẫn stress (giảm <code>6,0×</code> Redis Pub/Sub, <code>36/36</code> Graceful Drain với <code>0</code> lỗi Auth <code>503</code>, <code>0</code> lỗ hổng <code>seq</code> SQLite + khớp SHA-256 đa thiết bị, giảm <code>400×–600×</code> Coalescing + giữ nguyên SHA-256 tệp lạnh sau GDPR, <code>0</code> báo offline giả + giảm <code>100×–200×</code> Manifold + Sender Key <code>v2</code> chặn <code>#7</code>); và kho dự án của bạn đã có thẻ <code>git tag milestone-7</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Session Registry + Conditional Lua HDEL (sổ phiên + xoá có điều kiện)</span><span class="v">Bảng Hash Redis (có TTL trượt) ánh xạ từng thiết bị tới gateway, đối chiếu lease <code>gw:alive</code> (gia hạn <code>SET EX 15</code> mỗi ~5 s, tra bằng <code>Promise.all</code> + <code>enableAutoPipelining</code> hoặc khoá chung hash-tag) và chỉ dọn bản ghi cũ khi khớp đúng <code>connId</code> và <code>expiresAt</code>.</span></div>
  <div class="kv"><span class="k">Graceful Drain + Jitter (xả kết nối êm + nhiễu ngẫu nhiên)</span><span class="v">Gỡ gateway khỏi định tuyến LB trước, rồi phát khung đóng RFC 6455 <code>1001 Going Away</code> theo từng đợt có jitter để Auth API không bị bão nối lại.</span></div>
  <div class="kv"><span class="k">Scoped Idempotency + Event Seq (luỹ đẳng có phạm vi + số thứ tự sự kiện)</span><span class="v">Ép <code>UNIQUE(conversation_id, sender_id, client_msg_id)</code> + <code>payload_hash</code> ngay trong giao dịch ghi, đồng thời tách <code>event_seq</code> đơn điệu để đồng bộ sửa/xoá bia mộ.</span></div>
  <div class="kv"><span class="k">Clamped Monotonic Watermark (con trỏ đã đọc đơn điệu kẹp trần)</span><span class="v">Thay bảng biên nhận từng tin bằng một con trỏ <code>last_read_seq</code> mỗi thành viên, chỉ tiến lên (<code>MAX</code>) và bị kẹp trần ở <code>&lt;= last_seq</code>.</span></div>
  <div class="kv"><span class="k">Composite Bucket Sharding + Request Coalescing (phân mảnh theo bucket + gộp truy vấn)</span><span class="v">Chia mảnh lịch sử chat theo <code>(channel_id, bucket)</code> để tránh quét toàn cụm và vượt trần 100 MB, kết hợp gộp nhiều lượt đọc trùng đang bay về 1 truy vấn DB.</span></div>
  <div class="kv"><span class="k">Verify-before-Delete + Cold Tombstones (kiểm chứng trước khi xoá + lớp phủ xoá lạnh)</span><span class="v">Đọc lại kiểm khớp SHA-256 và số dòng tệp lạnh trước khi xoá tầng nóng, và áp xoá GDPR bằng bảng phủ nhỏ mà không ghi lại tệp nén bất biến.</span></div>
  <div class="kv"><span class="k">HEXPIRE Presence + Lazy Viewport (trạng thái online theo thiết bị + khung nhìn lười)</span><span class="v">Gắn TTL riêng cho từng thiết bị trong Hash Redis (hết báo offline giả khi đóng 1 tab) và chỉ tải trạng thái người đang hiện trên màn hình thay vì đẩy tới mọi bạn bè.</span></div>
  <div class="kv"><span class="k">Manifold Batching + E2EE Sender Keys (gom lô theo gateway + khoá gửi nhóm)</span><span class="v">Gom fan-out nhóm lớn về tối đa 1 khung Redis cho mỗi gateway đích, và mã hoá tin nhóm E2EE 1 lần mỗi lượt gửi kèm xoay khoá khi đuổi thành viên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tách biệt 4 miền lỗi định tuyến, thứ tự, lưu trữ và phù du:</strong> Hệ chat sập ở quy mô lớn khi Pub/Sub toàn cụm, khoá dòng SQL, lịch sử 5 năm và bão presence/typing dồn chung vào một nút thắt.</li>
  <li><strong>Targeted/Sharded Pub/Sub + xả êm có jitter bảo vệ tầng kết nối:</strong> Cắt sạch khung rác (<code>8,0×–22,7×</code> dưới giả định chung 4 người nhận), đuổi máy khách chậm (<code>4008</code>) và xả kết nối theo đợt giữ trọn <code>36/36</code> tin nhắn với <code>0</code> lỗi Auth <code>503</code> (mô hình).</li>
  <li><strong>Giao dịch + <code>event_seq</code> riêng + Snapshot Fallback chốt chặt đồng bộ:</strong> Cấp <code>seq</code> và scoped idempotency trong <code>BEGIN IMMEDIATE</code> xoá sạch lỗ hổng và tin trùng, còn Watermark kẹp trần và <code>SNAPSHOT_REQUIRED</code> khoá gọn bài toán đa thiết bị.</li>
  <li><strong><code>(channel_id, bucket)</code> + Coalescing + R2 hạ 94%–97,3% chi phí 5 năm:</strong> Kết hợp tầng nóng 30–90 ngày với kho lạnh R2 kiểm SHA-256 và lớp phủ <code>cold_tombstones</code> đáp ứng GDPR mà không viết lại tệp nén.</li>
  <li><strong>Presence nghẽn CPU trước RAM và E2EE là đánh đổi sản phẩm:</strong> Định cỡ Redis Presence theo QPS nhịp tim, dùng <code>HEXPIRE</code> + Lazy Viewport + Manifold, tắt cứng đang gõ trên <code>100</code> người, và ghi rõ đánh đổi E2EE trong <code>ADR-008</code>.</li>
  <li><strong>Mốc dự án 7 biến kiến thức thành bằng chứng portfolio:</strong> Hoàn thiện <code>docs/07-chat-and-presence.md</code>, prototype chạy thật + tệp <code>.txt</code>, <code>ADR-008</code> và gắn thẻ <code>git tag milestone-7</code> cho đề tài của chính bạn.</li>
</ul>

<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Hành trình thật từ Cassandra sang ScyllaDB với bucket 10 ngày và tầng Rust Data Services có Request Coalescing.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tài liệu gốc cho Sharded Pub/Sub (SPUBLISH/SSUBSCRIBE) của Redis 7+, HEXPIRE của Redis 7.4+ (chạy thật trên 8.2.2), script Lua và 16.384 hash slot.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Cloudflare R2</span><span class="lc-sub">Tài liệu chính thức về kho đối tượng miễn phí băng thông ra (egress), phí Class A/B và luật vòng đời cho kho lịch sử chat lạnh.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Mẫu thiết kế idempotency key production, lưu trữ nguyên tử và thử lại an toàn trên mạng chập chờn.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library</span><span class="lc-sub">Loạt bài kỹ thuật chuyên sâu về timeout, retry, backoff kèm jitter và xả tải chống bão nối lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — Chapter 7 quiz|||7.6 — Kiểm tra Chương 7",
      slug: "sysd-7-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 7 (Chat và trạng thái online): bảng phiên đa thiết bị & Sharded Pub/Sub + bảo vệ slow consumer 4008, Blue/Green Graceful Draining + jitter chống bão tái kết nối Auth 503, cấp seq nguyên tử trong giao dịch & Scoped Idempotency 2 tầng + trần khoá dòng SQL, con trỏ Watermark đơn điệu kẹp trần & đồng bộ đa thiết bị qua event_seq + Snapshot Fallback, phân mảnh (channel_id, bucket) + hành trình Discord & Request Coalescing, phân tầng Nóng–Lạnh Cloudflare R2 + Verify-before-Delete & lớp phủ GDPR cold_tombstones, định cỡ Redis Presence theo CPU/QPS + HEXPIRE đa thiết bị + Lazy Viewport + Manifold batching, và E2EE nhập môn (X25519 + AES-256-GCM AAD, Sender Keys, xoay khoá khi loại thành viên và các tính năng server bị gãy).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · Chapter 7 Quiz</span>
<h2>Verify your Chapter 7 instincts: WebSocket gateways, ordering, billion-message storage, and presence</h2>
<p class="lead">Eight production-scenario questions testing how you connect every layer of Chapter 7 — stateful WebSocket gateways and zero-drop draining, gap-free per-conversation ordering and multi-device sync, bucketed billion-message storage with Hot&rarr;Cold R2 tiering, and CPU-bound Presence with <code>HEXPIRE</code>, Manifold batching, and introductory E2EE Sender Keys. You have 12 minutes; choose by failure modes, measured trade-offs, and system invariants rather than memorizing numbers.</p>

<div class="callout ok"><p><strong>Target: at least 7/8.</strong> The questions follow the exact order of Chapter 7 (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">7.1 WebSocket Gateways at Scale</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">7.2 Ordering, Receipts &amp; Multi-Device Sync</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">7.3 Storing Billions of Messages</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">7.4 Presence, Typing &amp; Group Chats</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-7-5-lab">7.5 Lab 7 &amp; Milestone 7</a>). Every explanation links back to the exact lesson to review before you move on to double-entry ledgers and payment state machines in <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Chapter 8</a>.</p></div>

<h3>Mental model: one chat message across Chapter 7 (7.1 &rarr; 7.4)</h3>
<p><strong>Everyday analogy — a busy campus mailroom and intercom:</strong> Imagine running communication for 2 million students on campus. The <em>front switchboard</em> (<strong>7.1 Gateways</strong>) tracks which dorm room each student is currently sitting in so operators never shout every message over the campus PA loudspeaker; when a switchboard desk shifts shifts, it moves callers in small staggered batches instead of hanging up on everyone at once. The <em>stamped logbook</em> (<strong>7.2 Ordering &amp; Sync</strong>) stamps every letter with a contiguous room number (<code>seq</code>) and keeps one bookmark (<code>Watermark</code>) per reader instead of signing a separate receipt card for every letter. The <em>filing archive</em> (<strong>7.3 Storage</strong>) keeps only the last 90 days in fast front-desk binders grouped by room + 10-day folder (<code>bucket</code>) and moves older years into cheap basement archive boxes (<strong>R2</strong>) with a tiny redaction sheet (<code>cold_tombstones</code>) for legal removals. Finally, the <em>green desk lamp and sealed envelopes</em> (<strong>7.4 Presence &amp; E2EE</strong>) show only the 15 classmates currently in your line of sight, turn off &quot;someone is writing&quot; in 500-seat lecture halls, and remind you that sealed envelopes (E2EE) mean the mailroom clerk cannot search inside your letters.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">7.1</span><div class="lz-nbody"><div class="lz-ntitle">Connection Layer &rarr; WebSocket Gateway &amp; Routing</div><div class="lz-nsub">Client holds a persistent WebSocket to one stateful gateway. Messages look up live devices in <code>sess:{userId}</code> + <code>gw:alive:{gwId}</code>, route via Redis 7+ Sharded <code>SPUBLISH</code>/<code>SSUBSCRIBE</code>, cap slow consumers with <code>4008</code>, and drain deploys via batched <code>Close 1001</code> + jitter.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.2</span><div class="lz-nbody"><div class="lz-ntitle">Ordering &amp; Sync &rarr; Atomic <code>seq</code>, Idempotency &amp; Watermarks</div><div class="lz-nsub">Chat API checks 2-tier Scoped Idempotency first, allocates gap-free <code>seq</code> inside the DB transaction (or Actor/Snowflake above the SQL row-lock ceiling), writes <code>messages</code> + <code>outbox_events</code> atomically, tracks reads with clamped Watermarks, and syncs edits/deletes via <code>?after_event_seq=</code> (vs message-only <code>?after_seq=</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.3</span><div class="lz-nbody"><div class="lz-ntitle">Durable History &rarr; Bucketed Shards &amp; Hot&rarr;Cold R2</div><div class="lz-nsub">History partitions by <code>((channel_id, bucket), message_id)</code> to avoid scatter-gather and multi-GB bloat, uses Request Coalescing on hot reads, and tiers &gt;90-day buckets into bundled Cloudflare R2 archives via Verify-before-Delete + <code>DETACH</code>/<code>DROP</code> with a <code>cold_tombstones</code> GDPR overlay.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.4</span><div class="lz-nbody"><div class="lz-ntitle">Ephemeral &amp; Privacy &rarr; Presence, Large Groups &amp; E2EE</div><div class="lz-nsub">Presence stays in CPU-sized Redis with per-user <code>HEXPIRE</code> Hashes + Lazy Viewport, typing debounces via <code>SET NX PX</code> (OFF &gt; 100 members), 100k-member fan-out coalesces per gateway (Manifold), and private E2EE groups use AEAD + Sender Keys under a strict size cap.</div></div></div>
</div>

<h3>How companies do it &amp; real-world connection (<code>cuongthai.com</code> / LabFlow)</h3>
<div class="note-ct">
  <p><strong>From one 6 GB VPS (<code>cuongthai.com</code>) to LabFlow, Slack, and Discord:</strong> On <code>cuongthai.com</code> today (Cloudflare &rarr; nginx &rarr; Express/TypeScript + PostgreSQL + Redis + Cloudflare R2 on a single 6 GB VPS), a chat feature starts small: one Socket.IO process handles connections (<strong>7.1</strong>), PostgreSQL allocates <code>seq</code> via <code>UPDATE ... RETURNING</code> in a normal transaction (<strong>7.2</strong>), PostgreSQL range partitions + R2 handle old attachments/history without triggering the <strong>18/08/2026</strong> disk-full incident (<strong>7.3</strong>), and timed leases + heartbeats mirror how <strong>CT Work</strong> tracks AI agents with a 60 s reaper (<strong>7.4</strong>). When a project grows to <strong>LabFlow</strong> multi-campus scale, or to global production like <strong>Slack</strong> (stateful Gateway Servers + Channel Servers + Flannel edge cache + client-boot throttling after the 2-22-22 incident) and <strong>Discord</strong> (Elixir/BEAM gateways with <strong>Manifold</strong> gateway batching, <code>Opcode 7/6</code> resume, and 177 Cassandra &rarr; 72 ScyllaDB nodes + Rust Data Services Request Coalescing), the exact same four hops survive — only each hop scales out behind clear invariants.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>7.1 Gateways &amp; Routing:</strong> I can size stateful WebSocket gateways by RAM, file descriptors, and L7 SNAT ephemeral-port ceilings, look up multi-device sessions via <code>sess:{userId}</code> + pipelined <code>GET</code> on <code>gw:alive:{gwId}</code> + conditional Lua <code>HDEL</code>, route via Redis 7+ Sharded <code>SPUBLISH</code>/<code>SSUBSCRIBE</code>, and protect RAM with bounded queues + <code>4008 SLOW_CONSUMER</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a>).</li>
  <li><strong>7.1 Zero-Drop Deploys &amp; Proxy Timeouts:</strong> I can run Blue/Green <strong>Graceful Draining</strong> (<code>/readyz</code> 503 &rarr; LB removal &rarr; batched RFC 6455 <code>Close 1001</code> + jitter over <code>60–180 s</code>) with rate-limited <code>?after_event_seq=</code> catch-up, and distinguish WebSocket ping/pong keepalives from Cloudflare&apos;s HTTP <code>524</code> (~100–125 s depending on plan/config when the origin fails to return an HTTP response in time — ping/pong does not fix 524) (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a>).</li>
  <li><strong>7.2 Atomic <code>seq</code> &amp; 2-Tier Idempotency:</strong> I can allocate gap-free <code>seq</code> inside a DB transaction (demo uses SQLite <code>BEGIN IMMEDIATE</code>; PostgreSQL uses <code>UPDATE ... RETURNING</code> in a normal transaction) while moving mega-channels past the single-row lock ceiling onto Actor/Snowflake, and check 15-min Redis + DB <code>UNIQUE(conversation_id, sender_id, client_msg_id)</code> + SHA-256 <code>payload_hash</code> (<code>422</code>) <em>before</em> incrementing <code>last_seq</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a>).</li>
  <li><strong>7.2 Watermarks &amp; Multi-Device Sync:</strong> I can replace per-message receipt tables with debounced monotonic <strong>Watermarks</strong> (clamped to <code>conversations.last_seq</code>, unindexed for PostgreSQL HOT updates), converge edits/deletes via a separate <code>event_seq</code> stream (<code>?after_event_seq=</code>) + Holdback gap fill, and avoid long-offline replay storms with <code>SNAPSHOT_REQUIRED</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Lesson 7.2</a>).</li>
  <li><strong>7.3 Bucketed Storage &amp; Hot&rarr;Cold R2:</strong> I can shard history by <code>PRIMARY KEY ((channel_id, bucket), message_id)</code>, prevent Cassandra/ScyllaDB Tombstone storms and hot-read stampedes (Discord&apos;s journey + Request Coalescing), bundle cold history onto Cloudflare R2 via 4-phase <strong>Verify-before-Delete</strong> (<code>DETACH</code>/<code>DROP</code>), and apply instant GDPR erasures via <code>cold_tombstones</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Lesson 7.3</a>).</li>
  <li><strong>7.4 Presence, Large Groups &amp; E2EE:</strong> I can size Redis Presence by <strong>CPU/heartbeat QPS</strong> (not just RAM), track multi-device status via per-user <code>HEXPIRE</code> Hashes + <code>HGETALL</code> (avoiding <code>HLEN</code>, which may still count expired fields not yet purged), apply Lazy Viewport, typing <code>SET NX PX</code> (OFF &gt; 100), Manifold batching, and reason about E2EE AEAD + Sender Keys rekey limits (<a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Lesson 7.4</a>).</li>
</ul>

<h3>Quick jargon decoder (1-line refreshers)</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">L7 SNAT ephemeral-port vs L4 DSR (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">7.1</a>)</span><span class="v">An L7 proxy opens a new backend TCP connection per client, capping ~60k sockets per proxy IP; L4 Direct Server Return (DSR) preserves client IP/port so gateways bypass that single-IP port limit.</span></div>
  <div class="kv"><span class="k">Snowflake / UUIDv7 (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">7.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">7.3</a>)</span><span class="v">Time-sortable distributed IDs (timestamp in top bits) that compute storage <code>bucket</code> in O(1) without DB locks, but are not contiguous per room so they cannot detect dropped frames in O(1).</span></div>
  <div class="kv"><span class="k">PostgreSQL HOT update (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">7.2</a>)</span><span class="v">Heap-Only Tuple update: skips rewriting B-tree indexes when updated columns (like <code>last_read_seq</code>) are unindexed and the heap page has free space (<code>fillfactor = 70–80</code>).</span></div>
  <div class="kv"><span class="k">Holdback Buffer (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">7.2</a>)</span><span class="v">A tiny client-side waiting queue that holds out-of-order incoming messages (e.g., <code>seq=7</code> arriving before <code>seq=5,6</code>) for a short window while one HTTP gap-fetch fills the missing range.</span></div>
  <div class="kv"><span class="k">Tombstone &amp; <code>gc_grace_seconds</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">7.3</a>)</span><span class="v">In LSM-tree stores (Cassandra/ScyllaDB), deletes write tombstone markers kept for <code>gc_grace_seconds</code> so down replicas learn of the deletion; lowering it without nightly repairs resurrects zombie data.</span></div>
  <div class="kv"><span class="k">Manifold batching (<a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">7.4</a>)</span><span class="v">Discord&apos;s 2017 pattern that groups all recipients sitting on the same gateway into ONE inter-gateway frame, capping 100k-member group fan-out to &le; G frames (number of gateways).</span></div>
  <div class="kv"><span class="k">X3DH &amp; Double Ratchet (<a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">7.4</a>)</span><span class="v">Signal&apos;s production E2EE handshake (ephemeral pre-keys) and per-message key-ratcheting protocol that provide Forward Secrecy and Post-Compromise Security, unlike static-static X25519.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Five Chapter 7 architecture reflexes that cost the most points.</strong> First, assuming RFC 6455 <code>Close 1001 Going Away</code> alone prevents a reconnect storm (closing 50,000 sockets simultaneously still hits Auth with a <code>500%</code> spike unless batched with jitter), running <code>MGET</code> across <code>gw:alive:{gwId}</code> keys on Redis Cluster (<code>CROSSSLOT</code>), running blind <code>HDEL</code> during lazy cleanup, or confusing WebSocket ping/pong keepalives with Cloudflare&apos;s HTTP <code>524</code> (~100–125 s depending on plan/config, when the origin fails to return an HTTP response in time — ping/pong does not fix 524). Second, incrementing <code>seq</code> outside the DB transaction via <code>Redis INCR</code> or <code>nextval()</code> (rollbacks leave permanent gaps), incrementing <code>last_seq</code> before checking idempotency, letting out-of-order or forged <code>PUT /read-cursor</code> payloads roll back or overshoot <code>last_seq</code>, or hard-deleting rows instead of emitting versioned tombstones on <code>event_seq</code>. Third, sharding chat by <code>message_id</code> (scatter-gather) or unbounded <code>channel_id</code> (multi-GB partitions), lowering <code>gc_grace_seconds</code> without nightly repairs (resurrecting zombie data), running <code>DELETE FROM messages_hot</code> instead of Verify-before-Delete + <code>DETACH</code>/<code>DROP</code>, or synchronously rewriting immutable cold <code>.ndjson.gz</code> archives on every GDPR deletion instead of using <code>cold_tombstones</code>. Fourth, sizing Redis Presence by RAM while ignoring heartbeat CPU QPS, storing multi-device status in one string key or relying on <code>HLEN</code> on an <code>HEXPIRE</code> Hash (which may still count expired fields not yet purged), pushing flips to all 200 friends instead of Lazy Viewport, or keeping typing on above <code>100</code> members. Fifth, equating TLS with E2EE, claiming static-static X25519 provides Forward Secrecy, omitting AAD in AES-256-GCM, expecting server-side search to survive E2EE, or kicking a member from an E2EE group without rotating Sender Keys (<code>v2</code>).</p></div>

<h3>Chapter 7 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">7.1 · Connections</span><span class="lz-t">WS Gateways &amp; Drain</span><span class="lz-d">Size RAM/FD, route via <code>sess:{uid}</code> + Lua <code>HDEL</code> + Sharded <code>SPUBLISH</code>, close slow consumers (<code>4008</code>), and Blue/Green drain with jitter.</span></div>
  <div class="lz-step"><span class="lz-k">7.2 · Ordering</span><span class="lz-t">Seq, Watermark &amp; Sync</span><span class="lz-d">Atomic in-tx <code>seq</code> (+ Actor ceiling), 2-tier Scoped Idempotency + <code>422</code>, monotonic clamped Watermarks, <code>event_seq</code> tombstones, and Snapshot Fallback.</span></div>
  <div class="lz-step"><span class="lz-k">7.3 · Storage</span><span class="lz-t">Buckets, Scylla &amp; R2</span><span class="lz-d">Partition by <code>(channel_id, bucket)</code>, tame Tombstone storms + Request Coalescing (Discord journey), and tier 95% cold history to R2 + <code>cold_tombstones</code>.</span></div>
  <div class="lz-step"><span class="lz-k">7.4 · Ephemeral</span><span class="lz-t">Presence, Groups &amp; E2EE</span><span class="lz-d">Size Presence by CPU QPS, <code>HEXPIRE</code> + Lazy Viewport, typing <code>SET NX PX</code> (off &gt; 100), Manifold batching, and X25519 + AES-GCM + Sender Keys.</span></div>
  <div class="lz-step"><span class="lz-k">7.5 &rarr; 8.1</span><span class="lz-t">Lab 7, Milestone 7 &amp; Ch. 8</span><span class="lz-d">Pass the 4-gate GuildTalk audit and tag <code>milestone-7</code>, pass this 8-question quiz, then move to Chapter 8 for double-entry ledgers and payment state machines.</span></div>
</div>

<h3>What an interviewer will ask (Chapter 7 synthesis)</h3>
<div class="callout warn">
  <p>After the 8 multiple-choice questions, practice answering these three open-ended synthesis prompts out loud (3–5 minutes each) — interviewers test how cleanly you connect gateway routing, ordering, multi-year storage, and ephemeral group features into one system:</p>
  <ol>
    <li><strong>&quot;Design a real-time chat system for 2M concurrent users (2.8M devices) that deploys with zero dropped messages and zero reconnect-storm outages.&quot;</strong>
      <br><em>Strong structure:</em> (1) Size stateful gateways first (<code>~60 KiB</code>/conn, <code>56 &rarr; 68</code> nodes at <code>+20%</code> HA, distinct from stateless HTTP); (2) route messages via multi-device <code>sess:{userId}</code> + <code>gw:alive:{gwId}</code> leases checked by pipelined <code>GET</code> + conditional Lua <code>HDEL</code> + Redis 7+ Sharded <code>SPUBLISH</code>/<code>SSUBSCRIBE</code>; (3) cap slow-consumer send queues with <code>4008 SLOW_CONSUMER</code>; (4) deploy Blue/Green with <code>/readyz</code> 503 &rarr; batched <code>Close 1001</code> + jitter over <code>60–180 s</code> &rarr; rate-limited event catch-up via <code>?after_event_seq=</code> (noting message-only pagination uses <code>?after_seq=</code>; Slack 2-22-22 / Discord Opcode 7 &amp; 6).</li>
    <li><strong>&quot;Users chat on iPhone, MacBook, and an old iPad that stays offline for 14 days. How do you guarantee strict ordering, no duplicate sends, synced read badges, edits/deletes, and fast 5-year scrollback without paying $500k+/month for NVMe?&quot;</strong>
      <br><em>Strong structure:</em> (1) Allocate gap-free <code>seq</code> inside the DB transaction (<code>UPDATE ... RETURNING</code> in PostgreSQL; moving mega-channels past the ~500 tx/s row-lock ceiling to Actor/Snowflake) + 15-min Redis hot idempotency + DB <code>UNIQUE(conversation_id, sender_id, client_msg_id)</code> + SHA-256 <code>payload_hash</code> + Outbox; (2) track read state with monotonic clamped Watermarks + <code>READ_SYNC</code>; (3) separate <code>event_seq</code> (<code>?after_event_seq=</code>) for versioned edit/delete tombstones + Holdback gap fill + <code>SNAPSHOT_REQUIRED</code> fallback after long offline gaps; (4) shard history by <code>(channel_id, bucket)</code> with Request Coalescing, tier &gt;90-day buckets to bundled Cloudflare R2 archives via Verify-before-Delete + <code>DETACH</code>/<code>DROP</code>, and serve instant GDPR deletes via <code>cold_tombstones</code>.</li>
    <li><strong>&quot;Product wants online dots, typing indicators, 100,000-member community channels, AND end-to-end encryption (E2EE) with server-side search. Push back with numbers and architecture.&quot;</strong>
      <br><em>Strong structure:</em> (1) Size Presence Redis by heartbeat CPU QPS (<code>93k</code> heartbeats/s &rarr; 3 shards / 6 HA nodes despite &lt;1 GiB RAM), use per-user <code>HEXPIRE</code> Hashes + <code>HGETALL</code> for multi-device accuracy, and switch from all-friends push to Lazy Viewport (saving ~13&times; egress); (2) debounce typing with <code>SET NX PX</code> and hard-disable typing/read-by lists above <code>100</code> members; (3) cap 100k-member fan-out to <code>&le; G</code> inter-gateway frames using Manifold gateway-coalesced batching (or pull-on-open); (4) explain clearly that E2EE breaks server-side search, AI moderation, and plaintext push previews, and that Sender Keys <code>O(M&times;S)</code> rekeying on member removal forces a strict E2EE group size cap (on the order of a thousand members, separate from 100k non-E2EE community channels).</li>
  </ol>
</div>

<h3>Missed a question? Jump straight to the lesson</h3>
<table>
  <thead>
    <tr><th>Quiz questions</th><th>Topic tested</th><th>Review lesson</th></tr>
  </thead>
  <tbody>
    <tr><td>Q1 &amp; Q2</td><td>WS gateway sizing, Session Registry, Lua <code>HDEL</code>, Sharded Pub/Sub, <code>4008</code> backpressure, Blue/Green Drain + jitter</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">7.1 WebSocket Gateways at Scale</a></td></tr>
    <tr><td>Q3 &amp; Q4</td><td>Atomic <code>seq</code> &amp; SQL lock ceiling, 2-tier Scoped Idempotency, clamped Watermarks, <code>event_seq</code> tombstones &amp; Snapshot</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">7.2 Ordering, Receipts &amp; Multi-Device Sync</a></td></tr>
    <tr><td>Q5 &amp; Q6</td><td><code>(channel_id, bucket)</code> sharding, Discord journey &amp; Request Coalescing, Hot&rarr;Cold R2, Verify-before-Delete &amp; GDPR</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">7.3 Storing Billions of Messages</a></td></tr>
    <tr><td>Q7 &amp; Q8</td><td>Presence CPU vs RAM, <code>HEXPIRE</code>, Lazy Viewport, Typing cap, Manifold batching, E2EE AEAD &amp; Sender Keys rekey</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">7.4 Presence, Typing &amp; Group Chats</a></td></tr>
    <tr><td>All (stress tests)</td><td>End-to-end 4-gate GuildTalk audit &amp; Milestone 7 (<code>ADR-008</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-5-lab">7.5 Lab 7 &amp; Milestone 7</a></td></tr>
  </tbody>
</table>

<h3>Review references</h3>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Official write-up of Discord&apos;s storage evolution from Cassandra to 72 ScyllaDB nodes and Rust Data Services with Request Coalescing.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference on Redis 7+ Sharded Pub/Sub (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code>), Redis 7.4+ per-field <code>HEXPIRE</code>, atomic Lua scripts, and Cluster hash-slot rules.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Reference on S3-compatible zero-egress object storage used to archive cold chat history buckets at a fraction of All-NVMe cost.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-11-3-chat">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">API Design 11.5 — Interview: Designing a Chat API</span><span class="lc-sub">Review the foundational chat API contract, client idempotency key, and basic sequence intuition extended into multi-device production sync in Chapter 7.</span></span>
</a>
<a class="link-card" href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Socket.IO 5.1 — Why a Redis adapter: broadcasting across workers</span><span class="lc-sub">Review the multi-worker Pub/Sub foundation before scaling up to targeted and Sharded Pub/Sub across dozens of gateways.</span></span>
</a>
<a class="link-card" href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Socket.IO 4.1 — Naive Presence: io.emit and why it is O(N&sup2;)</span><span class="lc-sub">Review why naive global presence broadcasts collapse, leading directly to <code>HEXPIRE</code> multi-device leases and Lazy Viewport subscriptions.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · Kiểm tra Chương 7</span>
<h2>Kiểm tra phản xạ Chương 7: gateway WebSocket, thứ tự tin nhắn, kho lưu hàng tỉ tin và trạng thái online</h2>
<p class="lead">Tám câu hỏi tình huống thực chiến kiểm tra cách bạn ghép trọn bốn tầng của Chương 7 — từ gateway WebSocket có trạng thái và xả kết nối êm không rớt tin, tới cấp <code>seq</code> không lỗ hổng và đồng bộ đa thiết bị, kho lưu hàng tỉ tin phân mảnh theo bucket kết hợp Nóng&rarr;Lạnh R2, và tầng Presence định cỡ theo CPU với <code>HEXPIRE</code>, gom lô Manifold cùng E2EE Sender Keys nhập môn. Bạn có 12 phút; hãy chọn theo cơ chế hỏng, đánh đổi có số đo và bất biến hệ thống thay vì học vẹt con số.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt ít nhất 7/8 câu.</strong> Tám câu đi đúng theo thứ tự mạch bài của Chương 7 (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">7.1 Tầng kết nối: gateway WebSocket ở quy mô lớn</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">7.2 Thứ tự tin nhắn, biên nhận và đồng bộ đa thiết bị</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">7.3 Lưu hàng tỉ tin nhắn</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">7.4 Trạng thái online, đang gõ và nhóm chat</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-7-5-lab">7.5 Lab 7 &amp; Mốc dự án 7</a>). Mỗi lời giải đều gắn sẵn liên kết tới đúng bài cần ôn lại trước khi bạn bước sang sổ cái bút toán kép và máy trạng thái thanh toán ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Chương 8</a>.</p></div>

<h3>Hình dung mạch Chương 7: một tin nhắn đi qua 4 chặng (7.1 &rarr; 7.4)</h3>
<p><strong>Liên tưởng đời thường — bưu cục ký túc xá và tổng đài nội bộ:</strong> Hãy tưởng tượng bạn vận hành hệ thống liên lạc cho 2 triệu sinh viên. <em>Bàn tổng đài</em> (<strong>7.1 Gateway</strong>) ghi sổ sinh viên đang ở phòng nào để gọi đích danh thay vì phát loa toàn trường; khi đổi ca, tổng đài chuyển cuộc gọi theo từng tốp nhỏ thay vì cắt máy đồng loạt. <em>Sổ đóng dấu thứ tự</em> (<strong>7.2 Thứ tự &amp; Đồng bộ</strong>) đóng số liên tục <code>seq</code> cho từng phòng và dùng một thẻ kẹp trang (<code>Watermark</code>) cho mỗi người thay vì bắt ký từng tờ biên nhận lẻ. <em>Kho hồ sơ</em> (<strong>7.3 Lưu trữ</strong>) chỉ giữ 90 ngày gần nhất trong cặp tài liệu bàn lễ tân chia theo phòng + tập 10 ngày (<code>bucket</code>), còn các năm cũ đóng thùng cất xuống kho tầng hầm giá rẻ (<strong>R2</strong>) kèm một tờ giấy gạch tên (<code>cold_tombstones</code>) khi có yêu cầu xoá pháp lý. Cuối cùng, <em>đèn xanh trước cửa và phong bì niêm phong</em> (<strong>7.4 Presence &amp; E2EE</strong>) chỉ báo đèn cho 15 người trong tầm mắt, tắt báo &quot;đang viết&quot; ở giảng đường 500 người, và nhắc bạn rằng phong bì niêm phong kín (E2EE) khiến nhân viên bưu cục không thể tìm kiếm chữ bên trong.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">7.1</span><div class="lz-nbody"><div class="lz-ntitle">Tầng kết nối &rarr; Gateway WebSocket &amp; Định tuyến</div><div class="lz-nsub">Client giữ WebSocket dài hạn tới 1 gateway có trạng thái. Tin nhắn tra thiết bị sống qua <code>sess:{userId}</code> + <code>gw:alive:{gwId}</code>, đi đích danh qua Redis 7+ Sharded <code>SPUBLISH</code>/<code>SSUBSCRIBE</code>, chặn slow consumer bằng mã <code>4008</code>, và deploy bằng xả từng đợt <code>Close 1001</code> + jitter.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.2</span><div class="lz-nbody"><div class="lz-ntitle">Thứ tự &amp; Đồng bộ &rarr; <code>seq</code> nguyên tử, Idempotency &amp; Watermark</div><div class="lz-nsub">Chat API kiểm Scoped Idempotency 2 tầng trước, cấp <code>seq</code> không lỗ hổng trong giao dịch DB (hoặc Actor/Snowflake khi vượt trần khoá dòng), ghi <code>messages</code> + <code>outbox_events</code> nguyên tử, lưu trạng thái đọc bằng Watermark kẹp trần, và đồng bộ sửa/xoá qua <code>?after_event_seq=</code> (phân biệt với đồng bộ tin <code>?after_seq=</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.3</span><div class="lz-nbody"><div class="lz-ntitle">Lưu trữ bền vững &rarr; Phân mảnh bucket &amp; Nóng&rarr;Lạnh R2</div><div class="lz-nsub">Lịch sử phân mảnh theo <code>((channel_id, bucket), message_id)</code> để tránh scatter-gather và phình nhiều GB, gộp truy vấn đọc nóng bằng Request Coalescing, và đẩy bucket &gt;90 ngày sang tệp gộp Cloudflare R2 theo Verify-before-Delete + <code>DETACH</code>/<code>DROP</code> kèm lớp phủ GDPR <code>cold_tombstones</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7.4</span><div class="lz-nbody"><div class="lz-ntitle">Tầng phù du &amp; Bảo mật &rarr; Presence, Nhóm lớn &amp; E2EE</div><div class="lz-nsub">Presence chạy trên Redis định cỡ theo CPU với Hash <code>HEXPIRE</code> theo từng user + Lazy Viewport, typing chặn bằng <code>SET NX PX</code> (tắt khi nhóm &gt; 100), fan-out nhóm 100k người gom lô theo Gateway (Manifold), còn nhóm riêng tư E2EE dùng AEAD + Sender Keys với trần thành viên chặt.</div></div></div>
</div>

<h3>Ở công ty làm thế nào &amp; Liên hệ thực tế (<code>cuongthai.com</code> / LabFlow)</h3>
<div class="note-ct">
  <p><strong>Từ 1 VPS 6 GB (<code>cuongthai.com</code>) tới LabFlow, Slack và Discord:</strong> Trên <code>cuongthai.com</code> hiện tại (Cloudflare &rarr; nginx &rarr; Express/TypeScript + PostgreSQL + Redis + Cloudflare R2 trên 1 VPS 6 GB), tính năng chat khởi đầu rất gọn: 1 tiến trình Socket.IO giữ kết nối (<strong>7.1</strong>), PostgreSQL cấp <code>seq</code> bằng <code>UPDATE ... RETURNING</code> trong giao dịch thường (<strong>7.2</strong>), phân vùng PostgreSQL theo thời gian + đẩy tệp cũ sang R2 để tránh lặp lại sự cố đầy đĩa ngày <strong>18/08/2026</strong> (<strong>7.3</strong>), và cơ chế lease có hạn + heartbeat giống hệt cách <strong>CT Work</strong> theo dõi agent AI bằng bộ quét mỗi 60 giây (<strong>7.4</strong>). Khi dự án lớn lên quy mô nhiều trường như <strong>LabFlow</strong>, hay quy mô toàn cầu như <strong>Slack</strong> (tách Gateway Servers, Channel Servers, cache biên Flannel và throttle client boot sau sự cố 2-22-22) và <strong>Discord</strong> (gateway Elixir/BEAM kèm gom lô <strong>Manifold</strong>, giao thức <code>Opcode 7/6</code>, và di trú 177 Cassandra &rarr; 72 ScyllaDB + Rust Data Services Request Coalescing), đúng bốn chặng đi của một tin nhắn vẫn giữ nguyên — chỉ khác ở chỗ từng chặng được mở rộng ngang dựa trên các bất biến đo đạc được.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>7.1 Gateway &amp; Định tuyến:</strong> Tôi định cỡ được gateway WebSocket theo RAM, file descriptor và trần cổng tạm L7 SNAT, tra phiên đa thiết bị qua <code>sess:{userId}</code> + pipeline <code>GET</code> trên <code>gw:alive:{gwId}</code> + Lua <code>HDEL</code> có điều kiện, định tuyến bằng Redis 7+ Sharded <code>SPUBLISH</code>/<code>SSUBSCRIBE</code> và bảo vệ RAM bằng hàng đợi có trần + mã <code>4008 SLOW_CONSUMER</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a>).</li>
  <li><strong>7.1 Deploy không rớt tin &amp; Proxy Timeout:</strong> Tôi vận hành được Blue/Green <strong>Graceful Draining</strong> (<code>/readyz</code> 503 &rarr; rút khỏi LB &rarr; xả từng đợt RFC 6455 <code>Close 1001</code> kèm jitter <code>60–180 s</code>) kèm kéo bù có rate-limit qua <code>?after_event_seq=</code>, và tách bạch ping/pong giữ sống socket với lỗi HTTP <code>524</code> của Cloudflare (~100–125 s tuỳ gói/cấu hình, origin không trả HTTP response kịp — ping/pong không sửa lỗi 524) (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a>).</li>
  <li><strong>7.2 Cấp <code>seq</code> nguyên tử &amp; Idempotency 2 tầng:</strong> Tôi cấp được <code>seq</code> không lỗ hổng trong giao dịch DB (demo dùng SQLite <code>BEGIN IMMEDIATE</code>; PostgreSQL dùng <code>UPDATE ... RETURNING</code> trong giao dịch thường) đồng thời đẩy kênh vượt trần khoá dòng sang Actor/Snowflake, và kiểm Redis nóng 15 phút + DB <code>UNIQUE(conversation_id, sender_id, client_msg_id)</code> + SHA-256 <code>payload_hash</code> (<code>422</code>) <em>trước</em> khi tăng <code>last_seq</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a>).</li>
  <li><strong>7.2 Watermark &amp; Đồng bộ đa thiết bị:</strong> Tôi thay được bảng biên nhận ghi nặng bằng <strong>con trỏ Watermark</strong> gom lô đơn điệu (kẹp trần theo <code>conversations.last_seq</code>, không đánh index để giữ PostgreSQL HOT update), hội tụ sửa/xoá qua dòng <code>event_seq</code> tách riêng (<code>?after_event_seq=</code>) + Holdback bù gap, và dùng <code>SNAPSHOT_REQUIRED</code> tránh bão phát lại sau khi offline dài ngày (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">Bài 7.2</a>).</li>
  <li><strong>7.3 Phân mảnh bucket &amp; Nóng&rarr;Lạnh R2:</strong> Tôi phân mảnh được lịch sử theo <code>PRIMARY KEY ((channel_id, bucket), message_id)</code>, xử lý bão Tombstone và bão đọc kênh nóng (hành trình Discord + Request Coalescing), đóng gói kho lạnh lên Cloudflare R2 theo 4 pha <strong>Verify-before-Delete</strong> (<code>DETACH</code>/<code>DROP</code>) và xoá GDPR tức thì bằng <code>cold_tombstones</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">Bài 7.3</a>).</li>
  <li><strong>7.4 Presence, Nhóm lớn &amp; E2EE:</strong> Tôi định cỡ được Redis Presence theo <strong>CPU/QPS nhịp tim</strong> (không chỉ nhìn RAM), theo dõi đa thiết bị bằng Hash <code>HEXPIRE</code> theo từng user + <code>HGETALL</code> (tránh <code>HLEN</code> vì có thể đếm cả field đã hết hạn nhưng chưa bị xoá), áp dụng Lazy Viewport, typing <code>SET NX PX</code> (tắt khi &gt; 100 người), gom lô Manifold và nắm rõ đánh đổi E2EE AEAD + xoay khoá Sender Keys (<a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">Bài 7.4</a>).</li>
</ul>

<h3>Giải nghĩa nhanh thuật ngữ dễ vấp (1 dòng / khái niệm)</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">L7 SNAT ephemeral-port vs L4 DSR (<a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">7.1</a>)</span><span class="v">Proxy L7 mở 1 kết nối TCP mới tới backend cho mỗi client nên bị trần ~60k cổng tạm trên mỗi IP proxy; L4 Direct Server Return (DSR) giữ nguyên IP/cổng nguồn để vượt trần này.</span></div>
  <div class="kv"><span class="k">Snowflake / UUIDv7 (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">7.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">7.3</a>)</span><span class="v">ID phân tán sắp được theo thời gian (nhúng timestamp ở bit đầu) giúp tính <code>bucket</code> trong O(1) không cần khoá DB, nhưng không liền số 1, 2, 3 theo phòng nên không phát hiện rớt khung trong O(1).</span></div>
  <div class="kv"><span class="k">PostgreSQL HOT update (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">7.2</a>)</span><span class="v">Cập nhật Heap-Only Tuple: bỏ qua việc ghi lại cây B-tree index khi cột bị sửa (như <code>last_read_seq</code>) không bị đánh index và trang đĩa còn chỗ trống (<code>fillfactor = 70–80</code>).</span></div>
  <div class="kv"><span class="k">Holdback Buffer (<a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">7.2</a>)</span><span class="v">Hàng đợi giữ tạm phía client cho các tin đến lệch thứ tự (vd nhận <code>seq=7</code> trước khi có <code>seq=5,6</code>) trong một khoảng ngắn để gọi 1 lần HTTP bù đúng đoạn thiếu.</span></div>
  <div class="kv"><span class="k">Tombstone &amp; <code>gc_grace_seconds</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">7.3</a>)</span><span class="v">Trong kho LSM-tree (Cassandra/ScyllaDB), lệnh xoá ghi bia mộ giữ suốt <code>gc_grace_seconds</code> để replica đang tắt kịp đồng bộ; hạ ngắn mà bỏ repair hằng đêm sẽ làm dữ liệu đã xoá sống lại (zombie).</span></div>
  <div class="kv"><span class="k">Gom lô Manifold (<a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">7.4</a>)</span><span class="v">Kỹ thuật năm 2017 của Discord gom mọi người nhận đang đậu trên cùng một gateway vào ĐÚNG 1 khung liên-gateway, kẹp trần fan-out nhóm 100k người xuống &le; G khung (số gateway).</span></div>
  <div class="kv"><span class="k">X3DH &amp; Double Ratchet (<a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">7.4</a>)</span><span class="v">Giao thức bắt tay khoá tạm và bánh cóc đổi khoá từng tin của Signal mang lại Forward Secrecy và Post-Compromise Security ở production, điều mà X25519 tĩnh–tĩnh không có.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Năm phản xạ thiết kế Chương 7 gây mất điểm nhiều nhất.</strong> Thứ nhất, tưởng cứ gửi RFC 6455 <code>Close 1001 Going Away</code> là hết bão tái kết nối (đóng đồng loạt 50.000 socket vẫn dội bão <code>500%</code> trần Auth nếu thiếu chia đợt kèm jitter), gọi <code>MGET</code> xuyên các khoá <code>gw:alive:{gwId}</code> trên Redis Cluster (lỗi <code>CROSSSLOT</code>), chạy <code>HDEL</code> mù khi dọn lười, hoặc nhầm ping/pong giữ sống socket với lỗi HTTP <code>524</code> của Cloudflare (~100–125 s tuỳ gói/cấu hình, origin không trả HTTP response kịp — ping/pong không sửa lỗi 524). Thứ hai, tăng <code>seq</code> ngoài giao dịch DB bằng <code>Redis INCR</code> hay <code>nextval()</code> (rollback tạo lỗ hổng vĩnh viễn), tăng <code>last_seq</code> trước khi kiểm idempotency, để gói <code>PUT /read-cursor</code> trễ hoặc giả mạo làm tụt hay vượt trần <code>last_seq</code>, hoặc xoá cứng thay vì phát bia mộ có <code>version</code> trên dòng <code>event_seq</code>. Thứ ba, phân mảnh chat theo <code>message_id</code> (scatter-gather) hoặc <code>channel_id</code> không bucket (phình nhiều GB), hạ <code>gc_grace_seconds</code> mà bỏ repair hằng đêm (làm sống dậy dữ liệu zombie), chạy <code>DELETE FROM messages_hot</code> thay vì Verify-before-Delete + <code>DETACH</code>/<code>DROP</code>, hoặc ghi đè đồng bộ tệp lạnh <code>.ndjson.gz</code> mỗi khi xoá GDPR thay vì dùng lớp phủ <code>cold_tombstones</code>. Thứ tư, định cỡ Redis Presence theo RAM mà quên CPU QPS nhịp tim, lưu đa thiết bị vào 1 khoá chuỗi đơn hoặc dựa vào <code>HLEN</code> trên Hash có <code>HEXPIRE</code> (có thể đếm cả field đã hết hạn nhưng chưa bị xoá), đẩy trạng thái tới đủ 200 bạn thay vì Lazy Viewport, hay giữ typing ở nhóm <code>&gt; 100</code> người. Thứ năm, đánh đồng TLS với E2EE, tưởng X25519 tĩnh–tĩnh có Forward Secrecy, bỏ trống AAD trong AES-256-GCM, tưởng tìm kiếm server vẫn chạy dưới E2EE, hoặc loại thành viên khỏi nhóm E2EE mà không xoay khoá Sender Keys (<code>v2</code>).</p></div>

<h3>Ôn nhanh mạch Chương 7</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">7.1 · Kết nối</span><span class="lz-t">Gateway WS &amp; Xả êm</span><span class="lz-d">Tính RAM/FD, định tuyến <code>sess:{uid}</code> + Lua <code>HDEL</code> + Sharded <code>SPUBLISH</code>, ngắt slow consumer (<code>4008</code>) và Blue/Green drain có jitter.</span></div>
  <div class="lz-step"><span class="lz-k">7.2 · Thứ tự</span><span class="lz-t">Seq, Watermark &amp; Sync</span><span class="lz-d"><code>seq</code> nguyên tử trong tx (+ trần Actor), Idempotency 2 tầng + <code>422</code>, Watermark đơn điệu kẹp trần, <code>event_seq</code> bia mộ và Snapshot Fallback.</span></div>
  <div class="lz-step"><span class="lz-k">7.3 · Lưu trữ</span><span class="lz-t">Bucket, Scylla &amp; R2</span><span class="lz-d">Phân mảnh <code>(channel_id, bucket)</code>, xử lý bão Tombstone + Request Coalescing (hành trình Discord), và phân tầng 95% lịch sử lạnh sang R2 + <code>cold_tombstones</code>.</span></div>
  <div class="lz-step"><span class="lz-k">7.4 · Phù du</span><span class="lz-t">Presence, Nhóm &amp; E2EE</span><span class="lz-d">Định cỡ Presence theo CPU QPS, <code>HEXPIRE</code> + Lazy Viewport, typing <code>SET NX PX</code> (tắt &gt; 100), gom lô Manifold và X25519 + AES-GCM + Sender Keys.</span></div>
  <div class="lz-step"><span class="lz-k">7.5 &rarr; 8.1</span><span class="lz-t">Lab 7, Mốc 7 &amp; Chương 8</span><span class="lz-d">Hoàn thành kiểm toán 4 cửa GuildTalk và gắn nhãn <code>milestone-7</code>, vượt qua bài kiểm tra 8 câu này, rồi sang Chương 8 thiết kế sổ cái bút toán kép và thanh toán.</span></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi (tổng hợp Chương 7)</h3>
<div class="callout warn">
  <p>Sau khi xong 8 câu trắc nghiệm, hãy tập nói thành lời 3 câu hỏi mở tổng hợp dưới đây (mỗi câu 3–5 phút) — phỏng vấn viên kiểm tra khả năng bạn ghép tầng kết nối, thứ tự, lưu trữ nhiều năm và tính năng phù du thành một kiến trúc thống nhất:</p>
  <ol>
    <li><strong>&quot;Thiết kế hệ chat thời gian thực cho 2 triệu người online cùng lúc (2,8 triệu thiết bị), deploy không mất tin nhắn và không sập vì bão tái kết nối.&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Định cỡ gateway có trạng thái trước (<code>~60 KiB</code>/kết nối, <code>56 &rarr; 68</code> nút với <code>+20%</code> HA, khác hẳn HTTP không trạng thái); (2) định tuyến qua bảng phiên đa thiết bị <code>sess:{userId}</code> + lease <code>gw:alive:{gwId}</code> kiểm bằng pipeline <code>GET</code> + Lua <code>HDEL</code> có điều kiện + Redis 7+ Sharded <code>SPUBLISH</code>/<code>SSUBSCRIBE</code>; (3) kẹp hàng đợi slow consumer bằng mã <code>4008 SLOW_CONSUMER</code>; (4) deploy Blue/Green: <code>/readyz</code> 503 &rarr; xả từng đợt <code>Close 1001</code> kèm jitter <code>60–180 s</code> &rarr; giới hạn tốc độ đồng bộ sự kiện qua <code>?after_event_seq=</code> (nói rõ đồng bộ tin riêng dùng <code>?after_seq=</code>; bài học Slack 2-22-22 / Discord Opcode 7 &amp; 6).</li>
    <li><strong>&quot;Người dùng chat cùng lúc trên iPhone, MacBook và một chiếc iPad cũ offline suốt 14 ngày. Làm sao đảm bảo đúng thứ tự, không gửi trùng, đồng bộ chấm đỏ, sửa/xoá khớp 100% và cuộn lịch sử 5 năm mà không tốn trên $500k/tháng tiền NVMe?&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Cấp <code>seq</code> không lỗ hổng ngay trong giao dịch DB (<code>UPDATE ... RETURNING</code> trên PostgreSQL; tách kênh siêu nóng vượt trần ~500 tx/s sang Actor/Snowflake) + Idempotency nóng 15 phút trên Redis + tuyến cuối DB <code>UNIQUE(conversation_id, sender_id, client_msg_id)</code> + SHA-256 <code>payload_hash</code> + Outbox; (2) lưu trạng thái đọc bằng Watermark đơn điệu kẹp trần + phát <code>READ_SYNC</code>; (3) tách dòng <code>event_seq</code> (<code>?after_event_seq=</code>) cho bia mộ sửa/xoá có <code>version</code> + Holdback bù gap + <code>SNAPSHOT_REQUIRED</code> khi offline dài ngày; (4) phân mảnh lịch sử theo <code>(channel_id, bucket)</code> kèm Request Coalescing, đẩy bucket &gt;90 ngày sang tệp gộp trên Cloudflare R2 theo Verify-before-Delete + <code>DETACH</code>/<code>DROP</code> và xoá GDPR tức thì bằng <code>cold_tombstones</code>.</li>
    <li><strong>&quot;Product đòi có chấm xanh online, chỉ báo đang gõ, kênh cộng đồng 100.000 người, VÀ mã hoá đầu-cuối (E2EE) nhưng vẫn giữ tìm kiếm toàn văn phía server. Bạn phản biện bằng con số và kiến trúc thế nào?&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Định cỡ Redis Presence theo CPU QPS nhịp tim (<code>93k</code> nhịp tim/s &rarr; 3 shard / 6 nút HA dù RAM &lt;1 GiB), dùng Hash tách riêng có <code>HEXPIRE</code> + <code>HGETALL</code> cho đa thiết bị và chuyển từ đẩy tất cả bạn sang Lazy Viewport (tiết kiệm ~13&times; egress); (2) gác cổng typing bằng <code>SET NX PX</code> và tắt cứng typing + danh sách &quot;Đã xem bởi&quot; khi nhóm <code>&gt; 100</code> người; (3) kẹp trần fan-out 100k người xuống <code>&le; G</code> khung liên-gateway nhờ gom lô theo Gateway kiểu Manifold (hoặc Pull-on-Open); (4) nói thẳng E2EE làm gãy tìm kiếm toàn văn server, kiểm duyệt AI server và nội dung xem trước push, đồng thời chi phí xoay khoá Sender Keys <code>O(M&times;S)</code> khi loại thành viên buộc phải đặt trần chặt cỡ nghìn thành viên cho nhóm E2EE (tách hẳn khỏi kênh cộng đồng 100k người không E2EE).</li>
  </ol>
</div>

<h3>Sai câu nào &rarr; ôn lại đúng bài đó</h3>
<table>
  <thead>
    <tr><th>Câu trong bài kiểm tra</th><th>Chủ đề kiểm tra</th><th>Bài cần ôn lại</th></tr>
  </thead>
  <tbody>
    <tr><td>Câu 1 &amp; Câu 2</td><td>Định cỡ gateway WS, Session Registry, Lua <code>HDEL</code>, Sharded Pub/Sub, <code>4008</code> backpressure, Blue/Green Drain + jitter</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">7.1 Tầng kết nối: gateway WebSocket ở quy mô lớn</a></td></tr>
    <tr><td>Câu 3 &amp; Câu 4</td><td>Cấp <code>seq</code> nguyên tử &amp; trần khoá dòng SQL, Idempotency 2 tầng, Watermark kẹp trần, <code>event_seq</code> bia mộ &amp; Snapshot</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu">7.2 Thứ tự tin nhắn, biên nhận và đồng bộ đa thiết bị</a></td></tr>
    <tr><td>Câu 5 &amp; Câu 6</td><td>Phân mảnh <code>(channel_id, bucket)</code>, hành trình Discord &amp; Request Coalescing, Nóng&rarr;Lạnh R2, Verify-before-Delete &amp; GDPR</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru">7.3 Lưu hàng tỉ tin nhắn</a></td></tr>
    <tr><td>Câu 7 &amp; Câu 8</td><td>Presence CPU vs RAM, <code>HEXPIRE</code>, Lazy Viewport, trần Typing, gom lô Manifold, E2EE AEAD &amp; xoay khoá Sender Keys</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom">7.4 Trạng thái online, đang gõ và nhóm chat</a></td></tr>
    <tr><td>Cả 8 câu (stress test)</td><td>Kiểm toán 4 cửa GuildTalk đầu-cuối &amp; Mốc dự án 7 (<code>ADR-008</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-7-5-lab">7.5 Lab 7 &amp; Mốc dự án 7</a></td></tr>
  </tbody>
</table>

<h3>Tài liệu ôn nhanh</h3>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Bài viết chính thức về hành trình tiến hoá lưu trữ của Discord từ Cassandra sang 72 nút ScyllaDB và tầng Rust Data Services có Request Coalescing.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Nguồn chuẩn về Redis 7+ Sharded Pub/Sub (<code>SPUBLISH</code>/<code>SSUBSCRIBE</code>), <code>HEXPIRE</code> theo từng field từ Redis 7.4+, script Lua nguyên tử và luật hash slot trên Cluster.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Nguồn chuẩn về lưu trữ đối tượng tương thích S3 không tính phí băng thông ra dùng để đẩy lịch sử chat lạnh, tiết kiệm mạnh so với All-NVMe.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-11-3-chat">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">API Design 11.5 — Phỏng vấn: thiết kế API cho chat</span><span class="lc-sub">Ôn lại nền tảng hợp đồng API chat, khoá idempotency phía client và trực giác số thứ tự trước khi mở rộng sang đồng bộ đa thiết bị ở Chương 7.</span></span>
</a>
<a class="link-card" href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Socket.IO 5.1 — Vì sao Redis adapter: broadcast qua worker</span><span class="lc-sub">Ôn lại nền tảng Pub/Sub nối nhiều worker trước khi nâng cấp sang định tuyến đích danh và Sharded Pub/Sub qua hàng chục gateway.</span></span>
</a>
<a class="link-card" href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Socket.IO 4.1 — Presence ngây thơ: io.emit và vì sao O(N&sup2;)</span><span class="lc-sub">Ôn lại vì sao phát tán trạng thái toàn cụm sập theo O(N&sup2;), làm bàn đạp trực tiếp cho lease đa thiết bị <code>HEXPIRE</code> và Lazy Viewport.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "LabFlow Chat serves 2.8M WebSocket devices across 68 gateways (100k msg/s). Two bugs hit the connection layer: (1) checking 'gw:alive:{gwId}' leases with a single 'MGET' on Redis Cluster fails, and cleaning dead devices in 'sess:{userId}' via blind 'HDEL' can delete freshly reconnected sockets; (2) global 'PSUBSCRIBE chat:user:*' floods every gateway with waste frames while stalled elevator sockets accumulate unbounded outbound buffers (review 7.1). Which fix resolves BOTH?|||LabFlow Chat phục vụ 2,8 triệu thiết bị WebSocket trên 68 gateway (100k tin/s). Hai lỗi xảy ra ở tầng kết nối: (1) kiểm lease 'gw:alive:{gwId}' bằng một lệnh 'MGET' trên Redis Cluster báo lỗi, còn dọn thiết bị cũ trong 'sess:{userId}' bằng 'HDEL' mù có thể xoá nhầm phiên vừa nối lại; (2) 'PSUBSCRIBE chat:user:*' toàn cụm đổ đầy khung rác sang mọi gateway trong khi socket kẹt trong thang máy tích tụ bộ đệm gửi ra không giới hạn (xem lại 7.1). Cách sửa nào giải quyết đúng CẢ hai?",
            "options": [
              "Keep 'MGET' on Redis Cluster by relying on the shared 'gw:alive:' prefix for slot co-location and keep blind 'HDEL'; keep global 'PSUBSCRIBE' with extra Node.js workers to discard waste frames and raise per-socket send buffers to 10 MiB.|||Giữ 'MGET' trên Redis Cluster dựa vào tiền tố chung 'gw:alive:' để rơi cùng slot và giữ 'HDEL' mù; giữ 'PSUBSCRIBE' toàn cụm kèm thêm worker Node.js để bỏ khung rác và nâng bộ đệm gửi ra của từng socket lên 10 MiB.",
              "Check 'gw:alive:{gwId}' via pipelined 'GET' (avoiding 'CROSSSLOT') and clean dead entries with conditional Lua 'HDEL' ('connId'/'expiresAt'); route via Redis 7+ Sharded 'SPUBLISH'/'SSUBSCRIBE sgw:{id}' and cap slow sockets with '4008 SLOW_CONSUMER'.|||Kiểm 'gw:alive:{gwId}' bằng pipeline 'GET' (tránh 'CROSSSLOT') và dọn lười bằng Lua 'HDEL' so 'connId'/'expiresAt'; định tuyến qua Redis 7+ Sharded 'SPUBLISH'/'SSUBSCRIBE sgw:{id}' và kẹp slow consumer bằng '4008 SLOW_CONSUMER'.",
              "Tag every 'gw:alive' and 'sess:{userId}' key with '{global}' so 'MGET' executes on a single Redis shard without slot errors; prove '1/M' inter-shard savings by benchmarking 'SPUBLISH' on one standalone 'redis-server' and lower Linux 'somaxconn' against slow consumers.|||Gắn hash tag '{global}' lên mọi khoá 'gw:alive' và 'sess:{userId}' để 'MGET' chạy trọn trên một shard Redis duy nhất; chứng minh tiết kiệm liên shard '1/M' bằng cách đo 'SPUBLISH' trên một tiến trình 'redis-server' đơn và hạ 'somaxconn' chống slow consumer.",
              "Skip 'gw:alive:{gwId}' leases entirely and rely on the 24-hour TTL on 'sess:{userId}' to expire crashed gateways automatically; overwrite 'sess:{userId}' with a single active device ID per user and keep unbounded buffers so slow clients never drop frames.|||Bỏ hẳn lease 'gw:alive:{gwId}' và dựa vào TTL 24 giờ trên 'sess:{userId}' để tự xoá gateway sập; ghi đè 'sess:{userId}' chỉ giữ tối đa một thiết bị sống cho mỗi người dùng và để bộ đệm gửi không giới hạn để client chậm không bao giờ rớt khung."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B fixes both stateful-gateway failure modes cleanly. (1) On Redis Cluster (16,384 hash slots via CRC16), keys 'gw:alive:gw-2', 'gw:alive:gw-5', and 'gw:alive:gw-99' have NO shared '{hash-tag}', so they land on different slots and 'MGET' fails with 'CROSSSLOT'. Using pipelined individual 'GET' commands (or 'Promise.all(GET)' with 'ioredis.Cluster' auto-pipelining) avoids 'CROSSSLOT' without forcing the whole registry onto one '{global}' hot shard. Likewise, if a gateway recovers from a network partition longer than the 15 s lease TTL and re-registers, a blind 'HDEL' from another worker can delete the fresh live connection; a conditional Lua 'HDEL' verifying that 'connId' and 'expiresAt' still match what was read prevents that race (verified on Redis 8.2.2 in Lesson 7.1 Demo 2 Part A & Lab 7 Gate 1: '3 -> 2' live devices, removing only 'tablet_old@gw-99'). (2) Across 68 gateways at 100k msg/s (avg 1.38 target gateways/user), global 'PSUBSCRIBE chat:user:*' fires 6,800,000 deliveries/s (98.0% waste, 13.60 Gbps) vs 138,000/s (0.0% waste, 276 Mbps, 49.3x reduction) for targeted routing; on real Redis 8.2.2 (G=6, 1,500 msgs), 'PSUBSCRIBE' sent 9,000 frames (83.3% waste, 37.0 ms) vs 1,500 frames (6.0x fewer) for Targeted ('11.6 ms') and Sharded 'SPUBLISH'/'SSUBSCRIBE sgw:{id}' ('11.4 ms'). On a multi-shard Redis Cluster, regular 'PUBLISH' still broadcasts across all M shards internally, while Redis 7+ 'SPUBLISH' stays on the 1/M shard owning that slot (note: a single-node Redis demo verifies the Gx reduction and API, NOT the 1/M inter-shard saving!). Capping slow-consumer outbound queues (e.g., 'MAX_OUTBOUND_QUEUE = 64' frames = 16.0 KiB) and closing with RFC 6455 '4008 SLOW_CONSUMER' at frame #65 keeps 'sock_fast' at '100/100' ('maxQueue: 1, 0.3 KiB') while the slow client reconnects and catches up via '?after_event_seq=' (or '?after_seq=' for messages only). The most tempting wrong option is A: Redis Cluster hashes the entire key when no '{...}' tag exists, so a shared prefix never guarantees one slot, and 10 MiB x 2,000 slow users = 20 GiB instant OOM. Source measurements: Lesson 7.1 Demos 1-2 & Lab 7 Gate 1 (chay/sysd-7-1-ket-noi/01-uoc-luong-gateway-va-chi-phi.txt, 02-dinh-tuyen-va-pubsub-redis-that.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt). Missed this question? -> Review Lesson 7.1 (/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi) and Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab).|||B sửa đúng cả hai nhóm lỗi cốt lõi của tầng gateway có trạng thái. (1) Trên Redis Cluster (16.384 hash slot theo CRC16), các khoá 'gw:alive:gw-2', 'gw:alive:gw-5' và 'gw:alive:gw-99' không có '{hash-tag}' chung nên rơi vào các slot khác nhau và lệnh 'MGET' sẽ báo lỗi 'CROSSSLOT'. Kiểm tra lease bằng pipeline nhiều lệnh 'GET' riêng lẻ (hoặc 'Promise.all(GET)' kèm auto-pipelining trên 'ioredis.Cluster') tránh 'CROSSSLOT' mà không dồn cả bảng phiên lên một shard nóng '{global}'. Hơn nữa, nếu gateway hồi phục sau chia cắt mạng quá TTL 15 s rồi đăng ký lại, lệnh 'HDEL' mù từ worker khác có thể xoá nhầm phiên sống mới; Lua 'HDEL' có điều kiện so khớp 'connId' và 'expiresAt' vừa đọc chặn triệt để race này (kiểm chứng trên Redis 8.2.2 ở Demo 2 Phần A Bài 7.1 & Lab 7 Cửa 1: '3 -> 2' thiết bị sống, chỉ dọn đúng 'tablet_old@gw-99'). (2) Với 68 gateway ở 100k tin/s (TB 1,38 gateway đích/người), 'PSUBSCRIBE chat:user:*' toàn cụm bắn 6.800.000 lượt giao/s (98,0% rác, 13,60 Gbps) so với 138.000 lượt/s (0,0% rác, 276 Mbps, giảm 49,3x) khi định tuyến đích danh; đo thật trên Redis 8.2.2 (G=6, 1.500 tin), 'PSUBSCRIBE' tạo 9.000 khung (83,3% rác, 37,0 ms) so với 1.500 khung (giảm 6,0x) ở Targeted ('11,6 ms') và Sharded 'SPUBLISH'/'SSUBSCRIBE sgw:{id}' ('11,4 ms'). Trên Redis Cluster M shard, 'PUBLISH' thường vẫn phát tán nội bộ qua cả M shard, còn Redis 7+ 'SPUBLISH' chỉ đi 1/M shard giữ slot (lưu ý: demo 1 Redis đơn chỉ kiểm chứng mức giảm Gx và API, KHÔNG đo được lợi thế liên shard 1/M!). Đặt trần hàng đợi gửi ra cho slow consumer (vd 'MAX_OUTBOUND_QUEUE = 64' khung = 16,0 KiB) và đóng mã RFC 6455 '4008 SLOW_CONSUMER' tại khung #65 giữ 'sock_fast' nhận đủ '100/100' ('maxQueue: 1, 0,3 KiB') trong khi client chậm tự nối lại và đồng bộ bù qua '?after_event_seq=' (hoặc '?after_seq=' nếu chỉ kéo tin). Phương án dễ chọn nhầm nhất là A: khi không có '{...}', Redis Cluster băm toàn bộ tên khoá nên chung tiền tố không đảm bảo cùng slot, còn 10 MiB × 2.000 slow user = 20 GiB gây OOM ngay lập tức. Nguồn số liệu: Bài 7.1 Demo 1-2 & Lab 7 Cửa 1 (chay/sysd-7-1-ket-noi/01-uoc-luong-gateway-va-chi-phi.txt, 02-dinh-tuyen-va-pubsub-redis-that.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt). Sai câu này -> ôn lại Bài 7.1 (/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi) và Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab)."
          },
          {
            "question": "A WebSocket gateway holding 50,000 connections (Auth+LB ceiling = 5,000 handshakes/s) must deploy without dropping messages or causing a '503' storm. An engineer proposes two changes: (1) send RFC 6455 'Close 1001 Going Away' to all 50,000 sockets simultaneously before shutdown so reconnects spread evenly; (2) force every WebSocket client to disconnect every 90 s because Cloudflare's HTTP 524 timeout kills long-lived WebSockets after two minutes (review 7.1). Which fix is RIGHT?|||Một gateway WebSocket giữ 50.000 kết nối (trần Auth+LB = 5.000 handshakes/s) cần deploy không mất tin và không gây bão '503'. Một kỹ sư đề xuất hai thay đổi: (1) gửi RFC 6455 'Close 1001 Going Away' tới cả 50.000 socket cùng một lúc trước khi tắt để client nối lại dàn đều; (2) ép mọi client WebSocket tự ngắt mỗi 90 s vì lỗi HTTP 524 của Cloudflare sẽ giết WebSocket sau hai phút (xem lại 7.1). Cách sửa nào ĐÚNG?",
            "options": [
              "Send 'Close 1001' to all 50,000 sockets simultaneously because browsers automatically inject 180 s of random jitter upon receiving code '1001'; keep the 90 s forced disconnect so long-lived WebSockets never hit Cloudflare's ~100-125 s HTTP 524 timeout (by plan/config).|||Gửi 'Close 1001' tới cả 50.000 socket cùng lúc vì trình duyệt tự động cộng 180 s jitter ngẫu nhiên khi nhận mã '1001'; giữ lệnh tự ngắt mỗi 90 s để WebSocket dài hạn không bao giờ chạm ngưỡng lỗi HTTP 524 (~100–125 s tuỳ gói/cấu hình).",
              "Keep unbatched 'Close 1001' and double 'terminationGracePeriodSeconds' to 360 s so Auth absorbs the 25,000 req/s reconnect spike cleanly; disable WebSocket ping/pong frames to save egress since Cloudflare HTTP 524 only terminates idle WebSocket streams.|||Giữ 'Close 1001' không chia đợt và tăng gấp đôi 'terminationGracePeriodSeconds' lên 360 s để Auth hấp thụ gọn đỉnh 25.000 req/s; tắt khung ping/pong WebSocket để tiết kiệm băng thông vì lỗi Cloudflare HTTP 524 chỉ cắt các luồng WebSocket đang rảnh.",
              "Run a 25% rolling restart with fixed 1 s client retries and skip '/readyz' updates so LB switches over on TCP reset; cache 7 days of chat history inside gateway RAM so reconnecting clients never call a rate-limited Chat API after deploy.|||Chạy nâng cấp cuốn chiếu 25% cụm kèm chu kỳ thử lại cố định 1 s và bỏ cập nhật '/readyz' để LB tự chuyển khi gặp TCP reset; đệm 7 ngày lịch sử chat trong RAM gateway để client nối lại không cần gọi Chat API có rate-limit sau khi deploy.",
              "Run Blue/Green Graceful Draining: flip '/readyz' to 503, drain sockets in batches with 'Close 1001' + jitter (60-180 s) and rate-limited '?after_event_seq=' catch-up; keep sockets alive via ping/pong (<100 s), distinct from HTTP 524.|||Chạy Blue/Green Graceful Draining: hạ '/readyz' 503, xả từng đợt 'Close 1001' + jitter (60–180 s) và kéo bù '?after_event_seq=' có rate-limit; giữ socket sống bằng ping/pong (<100 s), cơ chế khác hẳn lỗi HTTP 524."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D solves both the reconnect storm and the HTTP 524 vs WebSocket keepalive confusion. (1) Sending 'Close 1001 Going Away' to all 50,000 sockets at once WITHOUT batching/jitter produces the EXACT SAME 25,000 handshakes/s spike (500.0% of Auth capacity, 35,000 '503' rejections!) as Hard Kill (Lesson 7.1 Demo 3 Part B; Lab 7 Gate 1: 22,500 req/s -> 33,000 '503's; stress: 40,000 req/s -> 68,000 '503's). Browsers do NOT inject random jitter automatically! Blue/Green Graceful Draining flips '/readyz' to 503 so LB routes new handshakes to 'gw-new', waits for LB removal, then drains old sockets in staggered batches with RFC 6455 'Close 1001' + jitter over 60-180 s: Demo 3 Part A (real TCP RFC 6455 on 127.0.0.1) raised delivery from '24/36' (12 lost, peak 12 simultaneous reconnects) to '36/36' (0 lost, 12 clean '1001's, peak 3), and Part B dropped peak Auth load from 25,000 req/s to 835 req/s (60 s, 16.7%) or 279 req/s (180 s, 5.6%) with 0 '503' rejections. Gateways stay thin: reconnecting clients catch up via a rate-limited Chat API ('?after_event_seq=' for full event sync; '?after_seq=' for messages only — matching Slack's 2-22-22 client-boot throttling lesson and Discord's 'Opcode 7 RECONNECT' / 'Opcode 6 RESUME'). (2) Cloudflare HTTP 524 is an HTTP proxy read timeout (~100-125 s depending on plan/config, matching observations on cuongthai.com), triggered when the origin fails to return an HTTP response in time. WebSocket ping/pong frames (<100 s, e.g., every 25-30 s) are a completely different mechanism that keeps upgraded TCP/WebSocket streams alive across intermediate proxy/NAT idle timeouts (such as nginx's default 60 s 'proxy_read_timeout') — ping/pong does NOT fix HTTP 524, and healthy WebSockets never need forced 90 s disconnects. The most tempting wrong option is A: polite '1001' frames without server batching and client jitter still stampede Auth/LB (AWS Builders' Library, Marc Brooker 2019). Source measurements: Lesson 7.1 Demo 3 & Lab 7 Gate 1 (chay/sysd-7-1-ket-noi/03-deploy-khong-cat-ket-noi.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Missed this question? -> Review Lesson 7.1 (/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi) and Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab).|||D giải quyết trọn vẹn cả bão tái kết nối lẫn sự nhầm lẫn giữa HTTP 524 và ping/pong WebSocket. (1) Gửi 'Close 1001 Going Away' cho cả 50.000 socket cùng lúc KHÔNG chia đợt/jitter vẫn tạo ĐÚNG đỉnh bão 25.000 handshakes/s (500,0% trần Auth, 35.000 lỗi '503'!) hệt như Hard Kill (Bài 7.1 Demo 3 Phần B; Lab 7 Cửa 1: 22.500 req/s -> 33.000 lỗi '503'; stress: 40.000 req/s -> 68.000 lỗi '503'). Trình duyệt KHÔNG tự cộng jitter! Blue/Green Graceful Draining hạ '/readyz' trả 503 để LB đẩy kết nối mới sang 'gw-new', chờ LB rút node cũ, rồi xả từng đợt 'Close 1001' kèm jitter trong 60–180 s: Demo 3 Phần A (TCP RFC 6455 thật trên 127.0.0.1) nâng tỉ lệ nhận tin từ '24/36' (mất 12, đỉnh nối lại 12) lên '36/36' (mất 0, 12 khung '1001' êm, đỉnh 3), còn Phần B hạ đỉnh Auth từ 25.000 req/s xuống 835 req/s (60 s, 16,7%) hoặc 279 req/s (180 s, 5,6%) với 0 lỗi '503'. Gateway giữ mỏng: client nối lại đồng bộ bù qua Chat API có rate-limit ('?after_event_seq=' cho đồng bộ sự kiện đầy đủ; '?after_seq=' nếu chỉ kéo tin — khớp bài học throttle client boot từ sự cố Slack 2-22-22 và Discord 'Opcode 7 RECONNECT' / 'Opcode 6 RESUME'). (2) Cloudflare HTTP 524 là lỗi timeout chờ phản hồi HTTP (~100–125 s tuỳ gói/cấu hình, khớp quan sát trên cuongthai.com), xảy ra khi origin không trả HTTP response kịp. Khung ping/pong WebSocket (<100 s, vd mỗi 25–30 s) là cơ chế hoàn toàn khác giúp giữ luồng WebSocket đã nâng cấp sống qua idle timeout của proxy/NAT (như 'proxy_read_timeout 60s' mặc định của nginx) — ping/pong KHÔNG sửa lỗi 524, và cũng không bao giờ cần tự ngắt WebSocket khoẻ mỗi 90 s. Phương án dễ chọn nhầm nhất là A: gửi mã đóng lịch sự '1001' đồng loạt không chia đợt/jitter vẫn dội bão Auth/LB (AWS Builders' Library, Marc Brooker 2019). Nguồn số liệu: Bài 7.1 Demo 3 & Lab 7 Cửa 1 (chay/sysd-7-1-ket-noi/03-deploy-khong-cat-ket-noi.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Sai câu này -> ôn lại Bài 7.1 (/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi) và Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab)."
          },
          {
            "question": "LabFlow Chat runs 200k rooms (0.50 msg/s/room) plus one campus-wide hot room at 600 msg/s (DB row lock on 'conversations.last_seq' = 2.0 ms -> 500 tx/s ceiling). Two bugs occur: (1) allocating 'seq' outside the SQL transaction ('Redis INCR' / 'nextval()') leaves permanent gaps on rollback, while the 600 msg/s room stalls behind one row lock; (2) 24-hour Redis idempotency burns 309 GiB RAM, and scoping without 'sender_id' or 'payload_hash' allows cross-user collisions and payload tampering (review 7.2). Which design fixes BOTH?|||LabFlow Chat chạy 200k phòng (0,50 tin/s/phòng) cộng một phòng toàn trường nóng 600 tin/s (khoá dòng DB trên 'conversations.last_seq' = 2,0 ms -> trần 500 tx/s). Hai lỗi xảy ra: (1) cấp 'seq' ngoài giao dịch SQL ('Redis INCR' / 'nextval()') để lại lỗ hổng vĩnh viễn khi rollback, còn phòng 600 tin/s nghẽn sau một khoá dòng; (2) giữ khoá idempotency 24 giờ trên Redis ngốn 309 GiB RAM, và đặt phạm vi thiếu 'sender_id' hay 'payload_hash' gây đụng độ chéo user và sửa lậu nội dung (xem lại 7.2). Thiết kế nào sửa đúng CẢ hai?",
            "options": [
              "Allocate 'seq' inside the DB tx (demo: SQLite 'BEGIN IMMEDIATE'; PG: 'UPDATE ... RETURNING' in normal tx) and move the 600 msg/s room to Actor/Snowflake; pair 15-min Redis + DB 'UNIQUE(conv, sender, client_msg_id)' before 'last_seq' + SHA-256 ('422') + Outbox.|||Cấp 'seq' trong giao dịch DB (demo: SQLite 'BEGIN IMMEDIATE'; PG: 'UPDATE ... RETURNING' trong tx thường) và đưa phòng 600 tin/s sang Actor/Snowflake; ghép Redis 15 phút + DB 'UNIQUE(conv, sender, client_msg_id)' trước 'last_seq' + SHA-256 ('422') + Outbox.",
              "Keep 'Redis INCR' outside SQL and insert placeholder rows on rollback, while enlarging the PostgreSQL pool to 500 connections so the 600 msg/s room clears the row lock; keep 24-hour Redis idempotency without DB UNIQUE so retries skip disk.|||Giữ 'Redis INCR' ngoài SQL rồi chèn dòng giả khi rollback, đồng thời mở pool PostgreSQL lên 500 kết nối để phòng 600 tin/s vượt trần khoá dòng; giữ idempotency 24 giờ trên Redis bỏ DB UNIQUE để retry không chạm đĩa.",
              "Replace per-room 'seq' with server 'TIMESTAMP' or UUIDv7 so clients still detect dropped frames in O(1) without DB row locks across normal and hot rooms; increment 'last_seq' BEFORE checking 'client_msg_id' to avoid 'SQLSTATE 23505' races and drop 'sender_id'/'payload_hash'.|||Thay 'seq' theo phòng bằng 'TIMESTAMP' server hoặc UUIDv7 để client vẫn phát hiện rớt khung trong O(1) không cần khoá dòng cho cả phòng thường lẫn phòng nóng; tăng 'last_seq' TRƯỚC khi kiểm 'client_msg_id' để tránh race 'SQLSTATE 23505' và bỏ kiểm 'sender_id'/'payload_hash'.",
              "Keep SQL-transaction 'seq' for every room including 600 msg/s hot channels by raising 'lock_timeout' to remove row serialization; cache idempotency keys in Redis for 15 minutes with no DB UNIQUE fallback and wrap 'INSERT messages' + 'redis.publish()' in Node.js 'try/catch'.|||Giữ cấp 'seq' trong giao dịch SQL cho mọi phòng kể cả kênh 600 tin/s bằng cách tăng 'lock_timeout' để xoá tuần tự hoá dòng; lưu khoá idempotency 15 phút trên Redis bỏ DB UNIQUE dự phòng và bọc 'INSERT messages' cùng 'redis.publish()' trong 'try/catch' Node.js thay Outbox."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A preserves gap-free ordering, respects the SQL row-lock ceiling, cuts idempotency RAM 96x, and guarantees atomic event publishing. (1) Allocating 'seq' outside the DB transaction ('Redis INCR' or PostgreSQL 'nextval()', which never rolls back) created 2 permanent gaps ('[3, 7]') in Lesson 7.2 Demo 2 Part A (and Lab 7 Gate 2), triggering infinite client gap-sync loops. Allocating inside the DB transaction — note that the Lesson 7.2 demo uses SQLite ('BEGIN IMMEDIATE'), whereas PostgreSQL has no 'BEGIN IMMEDIATE' and instead runs 'UPDATE conversations SET last_seq = last_seq + 1 WHERE id = $1 RETURNING last_seq' inside a normal 'BEGIN ... COMMIT' transaction — produced '1..41' with 0 gaps across simulated rollbacks. Still, a 2.0 ms single-row lock caps throughput at '1000 / 2.0 = 500 tx/s' regardless of pool size (more connections only wait behind the same row lock!): normal rooms (0.50 msg/s) use 0.1%, while a 600 msg/s room hits 120.0% (Lab 7: 480/650 vs 400 tx/s = 120.0%/162.5%) and must move to an in-memory per-channel Actor or Snowflake/UUIDv7 (noting that timestamps and Snowflake/UUIDv7 cannot detect dropped frames in O(1) because IDs are not contiguous per room). (2) Holding 24h of idempotency keys at 30k avg msg/s (128 B/key) takes 309.0 GiB raw Redis RAM (Lab 7: 185.39 GiB), whereas a 15-minute hot Redis tier takes only 3.22 GiB raw (8.0 GiB with 2.5x headroom, 96.0x smaller — Lab 7: 1.93 GiB) backed by durable DB 'UNIQUE(conversation_id, sender_id, client_msg_id)' (catching late retries and isolating senders: Demo 2 verified HTTP 201 'seq=41' for a different 'sender_id'). Checking idempotency BEFORE incrementing 'last_seq' (plus handling PostgreSQL 'SQLSTATE 23505' races via re-read/pre-claim) avoids burning 'seq' on retries (20 '200 Replayed', 0 gaps), comparing SHA-256 'payload_hash' returns 'HTTP 422 IDEMPOTENCY_PAYLOAD_MISMATCH' on tampering, and writing 'messages' + 'outbox_events' in one tx guarantees 1-to-1 atomicity ('41 = 41'). The most tempting wrong option is C: UUIDv7/Snowflake cannot detect missing frames in O(1), and incrementing 'last_seq' before checking idempotency burns sequence numbers on every duplicate retry. Source measurements: Lesson 7.2 Demos 1-2 & Lab 7 Gate 2 (chay/sysd-7-2-thu-tu/01-uoc-luong-thu-tu-va-dong-bo.txt, 02-thu-tu-va-idempotency-sqlite.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt). Missed this question? -> Review Lesson 7.2 (/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu) and Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab).|||A giữ trọn dãy 'seq' không lỗ hổng, tôn trọng trần khoá dòng SQL, giảm 96x RAM idempotency và đảm bảo phát sự kiện nguyên tử. (1) Cấp 'seq' ngoài giao dịch DB ('Redis INCR' hoặc 'nextval()' của PostgreSQL — vốn không rollback) để lại 2 lỗ hổng vĩnh viễn ('[3, 7]') ở Demo 2 Phần A Bài 7.2 (và Lab 7 Cửa 2), khiến client rơi vào vòng lặp gọi gap-sync vô tận. Cấp bên trong giao dịch DB — lưu ý demo Bài 7.2 dùng SQLite ('BEGIN IMMEDIATE'), còn trên PostgreSQL không tồn tại 'BEGIN IMMEDIATE' mà dùng 'UPDATE conversations SET last_seq = last_seq + 1 WHERE id = $1 RETURNING last_seq' trong giao dịch thường ('BEGIN ... COMMIT') — giữ liền '1..41' với 0 lỗ hổng kể cả khi rollback. Tuy nhiên, khoá dòng 2,0 ms có trần cứng '1000 / 2,0 = 500 tx/s' bất kể mở pool lớn đến đâu (thêm kết nối chỉ đứng chờ cùng một khoá dòng!): phòng thường (0,50 tin/s) chiếm 0,1%, còn phòng 600 tin/s chạm 120,0% (Lab 7: 480/650 trên 400 tx/s = 120,0%/162,5%) nên phải chuyển sang Actor trên RAM hoặc Snowflake/UUIDv7 (lưu ý timestamp và Snowflake/UUIDv7 không phát hiện rớt khung trong O(1) vì ID không liền số theo phòng). (2) Giữ khoá idempotency 24 giờ ở 30k tin/s TB (128 B/khoá) ngốn 309,0 GiB RAM thô (Lab 7: 185,39 GiB), còn tầng nóng Redis 15 phút chỉ tốn 3,22 GiB thô (8,0 GiB có headroom 2,5x, giảm 96,0x — Lab 7: 1,93 GiB) bọc sau tuyến cuối DB 'UNIQUE(conversation_id, sender_id, client_msg_id)' (bắt retry muộn và cô lập theo người gửi: Demo 2 kiểm chứng khác 'sender_id' vẫn trả 'HTTP 201 seq=41'). Kiểm idempotency TRƯỚC khi tăng 'last_seq' (kèm xử lý race 'SQLSTATE 23505' trên PostgreSQL bằng đọc lại hoặc pre-claim) tránh đốt 'seq' khi retry (20 lần '200 Replayed', 0 lỗ hổng), so khớp SHA-256 'payload_hash' trả 'HTTP 422 IDEMPOTENCY_PAYLOAD_MISMATCH' khi sửa lậu nội dung, và ghi chung 'messages' + 'outbox_events' trong một giao dịch đảm bảo khớp 1-1 ('41 = 41'). Phương án dễ chọn nhầm nhất là C: UUIDv7/Snowflake không phát hiện rớt khung trong O(1), và tăng 'last_seq' trước khi kiểm idempotency đốt số thứ tự ở mọi lần retry. Nguồn số liệu: Bài 7.2 Demo 1-2 & Lab 7 Cửa 2 (chay/sysd-7-2-thu-tu/01-uoc-luong-thu-tu-va-dong-bo.txt, 02-thu-tu-va-idempotency-sqlite.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt). Sai câu này -> ôn lại Bài 7.2 (/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu) và Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab)."
          },
          {
            "question": "Two multi-device sync problems hit LabFlow Chat across iPhone, MacBook, and an old iPad: (1) a per-message 'message_receipts' table burns 400k peak INSERTs/s (10.37B rows/day average) while delayed or forged 'PUT /read-cursor' requests break unread counts; (2) polling only '?after_seq=' misses edits and deletes on MacBook, and an iPad offline for 14 days fires 700 sequential HTTP pages (10.01 MiB) on reconnect (review 7.2). Which architecture fixes BOTH?|||Hai sự cố đồng bộ đa thiết bị xảy ra trên LabFlow Chat giữa iPhone, MacBook và iPad cũ: (1) bảng 'message_receipts' theo từng tin đốt 400k INSERT/s ở giờ đỉnh (10,37 tỉ dòng/ngày trung bình) trong khi gói 'PUT /read-cursor' trễ hoặc giả mạo làm hỏng bộ đếm chưa đọc; (2) chỉ gọi '?after_seq=' làm MacBook bỏ lỡ thao tác sửa/xoá, còn iPad offline 14 ngày bắn tuần tự 700 trang HTTP (10,01 MiB) khi mở lại (xem lại 7.2). Kiến trúc nào sửa đúng CẢ hai?",
            "options": [
              "Partition 'message_receipts' by day to absorb 10.37B rows/day and run plain 'UPDATE conversation_members SET last_read_seq = $1' trusting client payloads; hard-delete unsent rows so clients detect missing 'seq' gaps and let the 14-day iPad replay all 700 HTTP pages from Redis.|||Phân vùng 'message_receipts' theo ngày để gánh 10,37 tỉ dòng/ngày và chạy 'UPDATE conversation_members SET last_read_seq = $1' tin tuyệt đối client; xoá cứng dòng khi thu hồi để client tự thấy lỗ hổng 'seq' và cho iPad 14 ngày tải lại tuần tự đủ 700 trang HTTP từ Redis.",
              "Have 'delivered_ack' advance BOTH 'last_delivered_seq' and 'last_read_seq' together and add a B-tree index on 'last_read_seq' to speed up PostgreSQL HOT updates; allocate a new 'seq' on every edit/delete so '?after_seq=' catches mutations and flush local outbox BEFORE Delta Sync.|||Cho 'delivered_ack' nâng CẢ 'last_delivered_seq' lẫn 'last_read_seq' cùng lúc và đánh chỉ mục B-tree lên 'last_read_seq' để tăng tốc HOT update PostgreSQL; cấp 'seq' mới mỗi lần sửa/xoá để '?after_seq=' bắt được thay đổi và xả outbox cục bộ TRƯỚC khi chạy Delta Sync.",
              "Use debounced monotonic Watermarks (clamped to 'last_seq', unindexed for HOT updates + autovacuum, auto-advancing sender + 'READ_SYNC'); separate 'event_seq' ('?after_event_seq=') for versioned tombstones (+ Holdback) and return 'SNAPSHOT_REQUIRED' past 'DELTA_CAP'.|||Dùng con trỏ Watermark gom lô đơn điệu (kẹp trần 'last_seq', không đánh index để giữ HOT update + autovacuum, tự đẩy người gửi + 'READ_SYNC'); tách 'event_seq' ('?after_event_seq=') cho bia mộ sửa/xoá có 'version' (+ Holdback) và trả 'SNAPSHOT_REQUIRED' khi vượt 'DELTA_CAP'.",
              "Keep 'message_receipts' strictly for 1-on-1 chats, disable unread badges in all group rooms, and clamp 'last_read_seq' purely inside frontend JavaScript; record edits in a non-synced server audit table and return 'SNAPSHOT_REQUIRED' whenever any client misses more than 2 messages.|||Chỉ giữ 'message_receipts' cho chat 1-1, tắt chấm đỏ ở mọi nhóm chat và kẹp trần 'last_read_seq' ngay trong JavaScript frontend; lưu sửa tin vào bảng kiểm toán không đồng bộ sang thiết bị khác và trả 'SNAPSHOT_REQUIRED' ngay khi client bỏ lỡ quá 2 tin nhắn."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C resolves both receipt write amplification and multi-device/long-offline convergence. (1) Under LabFlow's workload (100k peak msg/s x 4 recipients = 400,000 peak INSERT/s; 30k avg msg/s x 86,400 s x 4 recipients = 10.37B rows/day average, 0.75 TiB/day), a per-message 'message_receipts' table grows without bound. Replacing it with 2 s debounced Watermark cursors on 'conversation_members' (30,000 active readers/s / 2 s = 15,000 UPDATE/s, 26.7x fewer peak writes, 0 new rows/day) stops row explosion — while keeping 'last_read_seq'/'last_delivered_seq' UNINDEXED so PostgreSQL uses Heap-Only Tuple (HOT) updates with 'fillfactor = 70-80' and aggressive autovacuum. Separating 'delivered_ack' from 'PUT /read-cursor' ('GREATEST' + clamping 'LEAST(requested, conversations.last_seq)') blocks delayed rollbacks ('read(1)' keeps '3') and forged overshoots ('read(999999)' clamped to '3', Lab 7: '11'), auto-advances the sender ('u_an unread=0' vs 'u_cuong unread=2'), and emits 'READ_SYNC' to clear MacBook's unread badge ('3 -> 0', Lesson 7.2 Demo 3 Test 1). (2) Because 'seq' is a message's immutable display position, edits ('seq=2') and deletes ('seq=4') never change 'seq' or hard-delete rows (which would create permanent sequence gaps!). Instead, emit versioned 'MESSAGE_EDITED' / 'MESSAGE_DELETED' tombstones onto a separate 'event_seq' stream polled via '?after_event_seq=' (while '?after_seq=' stays for message-only pagination, and Holdback + 1 HTTP gap fetch heals dropped WS frames 'seq 5,6' -> SHA-256 'c851c3028235'): Demo 3 Test 3 converged iPhone and MacBook to identical SHA-256 '2ba0c99e8e7c' (Lab 7: '8814c9e0f4d4'), always running Delta Sync BEFORE flushing the local offline outbox. When 'iPad-Cuong-Cu' misses more than 'DELTA_CAP' events (Demo 3: 131 > 50; Lab 7: 133 > 50), returning 'SNAPSHOT_REQUIRED' sends 40 group summaries + 50 latest messages for the open room = 23.2 KiB in 1 request vs 10.01 MiB across 700 pages (441x lighter; Demo 3 loaded 20 latest messages 'seq 110..129'). The most tempting wrong option is B: indexing 'last_read_seq' BREAKS PostgreSQL HOT updates, advancing 'last_read_seq' on 'delivered_ack' falsely marks unread messages as read, and issuing a new 'seq' on edit breaks chat chronology. Source measurements: Lesson 7.2 Demos 1-3 & Lab 7 Gate 2 (chay/sysd-7-2-thu-tu/01-uoc-luong-thu-tu-va-dong-bo.txt, 02-thu-tu-va-idempotency-sqlite.txt, 03-dong-bo-da-thiet-bi-va-offline.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt). Missed this question? -> Review Lesson 7.2 (/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu) and Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab).|||C giải quyết đồng thời khuếch đại ghi biên nhận lẫn hội tụ đa thiết bị và offline dài ngày. (1) Với tải LabFlow (đỉnh 100k tin/s × 4 người nhận = 400.000 INSERT/s ở giờ đỉnh; trung bình 30k tin/s × 86.400 s × 4 người nhận = 10,37 tỉ dòng/ngày trung bình, 0,75 TiB/ngày), bảng 'message_receipts' theo từng tin phình không kiểm soát. Thay bằng con trỏ Watermark gom lô 2 s trên 'conversation_members' (30.000 người đọc/s / 2 s = 15.000 UPDATE/s, giảm 26,7x lệnh ghi đỉnh, 0 dòng mới/ngày) chặn đứng phình bảng — đồng thời KHÔNG đánh index lên 'last_read_seq'/'last_delivered_seq' để giữ PostgreSQL HOT update (Heap-Only Tuple) kèm 'fillfactor = 70-80' và autovacuum tích cực. Tách riêng 'delivered_ack' khỏi 'PUT /read-cursor' ('GREATEST' + kẹp trần 'LEAST(requested, conversations.last_seq)') chặn gói trễ ('read(1)' vẫn giữ '3') và gói giả mạo ('read(999999)' kẹp trần '3', Lab 7: '11'), tự đẩy con trỏ cho người gửi ('u_an unread=0' còn 'u_cuong unread=2') và phát 'READ_SYNC' tắt chấm đỏ trên MacBook ('3 -> 0', Bài 7.2 Demo 3 Test 1). (2) Vì 'seq' là vị trí hiển thị bất biến, sửa ('seq=2') và xoá ('seq=4') không đổi 'seq' và tuyệt đối không xoá cứng (kẻo đục lỗ hổng 'seq' vĩnh viễn!). Thay vào đó, phát bia mộ 'MESSAGE_EDITED' / 'MESSAGE_DELETED' có 'version' lên dòng 'event_seq' tách riêng đồng bộ qua '?after_event_seq=' (còn '?after_seq=' dành riêng cho đồng bộ/phân trang tin nhắn; Holdback + 1 lần HTTP bù gap chữa rớt WS 'seq 5,6' -> SHA-256 'c851c3028235'): Demo 3 Test 3 hội tụ iPhone và MacBook về cùng SHA-256 '2ba0c99e8e7c' (Lab 7: '8814c9e0f4d4'), và Delta Sync luôn chạy TRƯỚC khi xả outbox cục bộ. Khi 'iPad-Cuong-Cu' bỏ lỡ quá 'DELTA_CAP' sự kiện (Demo 3: 131 > 50; Lab 7: 133 > 50), server trả 'SNAPSHOT_REQUIRED' chỉ gửi tóm tắt 40 nhóm + 50 tin mới nhất phòng đang mở = 23,2 KiB trong 1 request thay vì 10,01 MiB qua 700 trang (giảm 441x; Demo 3 chỉ tải 20 tin mới nhất 'seq 110..129'). Phương án dễ chọn nhầm nhất là B: đánh B-tree index lên 'last_read_seq' PHÁ VỠ HOT update của PostgreSQL, nâng 'last_read_seq' ở 'delivered_ack' biến tin chưa đọc thành đã đọc, và cấp 'seq' mới khi sửa làm đảo lộn dòng thời gian chat. Nguồn số liệu: Bài 7.2 Demo 1-3 & Lab 7 Cửa 2 (chay/sysd-7-2-thu-tu/01-uoc-luong-thu-tu-va-dong-bo.txt, 02-thu-tu-va-idempotency-sqlite.txt, 03-dong-bo-da-thiet-bi-va-offline.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt). Sai câu này -> ôn lại Bài 7.2 (/courses/system-design/learn?lessonSlug=sysd-7-2-thu-tu) và Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab)."
          },
          {
            "question": "LabFlow Global stores 4.73 trillion messages over 5 years. Two severe storage failures hit production: (1) sharding by 'message_id' triggers scatter-gather across 4/4 shards, while sharding by unbounded 'channel_id' swells a 50-student group to 3.19 GB and a mega-channel to 319 GB; (2) bulk deletions cause a 5,000x Tombstone read storm, and 500 concurrent readers opening a hot channel stall behind DB queueing (337.6 ms) (review 7.3). Which architecture fixes BOTH?|||LabFlow Global lưu 4,73 nghìn tỉ tin nhắn trong 5 năm. Hai sự cố lưu trữ nặng xảy ra ở production: (1) phân mảnh theo 'message_id' buộc scatter-gather chạm 4/4 mảnh, còn phân mảnh theo 'channel_id' không bucket khiến nhóm 50 SV phình lên 3,19 GB và kênh Mega lên 319 GB; (2) xoá hàng loạt gây bão đọc Tombstone 5.000x, còn 500 người cùng mở một kênh nóng bị xếp hàng DB lên 337,6 ms (xem lại 7.3). Kiến trúc nào sửa đúng CẢ hai?",
            "options": [
              "Shard by 'user_id' so every member's group history stays on one shard with zero cross-shard reads; lower Cassandra 'gc_grace_seconds' from 10 days to 1 hour WITHOUT nightly repairs (compaction alone erases every replica) and raise DB slots from 25 to 500 so all hot readers run concurrently.|||Phân mảnh theo 'user_id' để toàn bộ lịch sử nhóm của từng người nằm gọn trên một mảnh không đọc chéo; hạ 'gc_grace_seconds' của Cassandra từ 10 ngày xuống 1 giờ KHÔNG cần repair hằng đêm (compaction tự xoá mọi bản sao) và nâng khe DB từ 25 lên 500 để mọi người đọc chạy song song.",
              "Partition by '((channel_id, bucket), message_id)' (10-day bucket for normal groups; smaller/sub-buckets for mega-channels); pair shorter 'gc_grace_seconds' with nightly repairs to prevent zombie data and add Request Coalescing (ScyllaDB + Rust Data Services: 500 -> 1 query).|||Phân mảnh theo '((channel_id, bucket), message_id)' (bucket 10 ngày cho nhóm thường; bucket nhỏ/sub-bucket cho kênh Mega); ghép hạ 'gc_grace_seconds' với repair hằng đêm tránh zombie và đặt Request Coalescing (ScyllaDB + Rust Data Services: 500 -> 1 truy vấn).",
              "Keep one MongoDB Replica Set and scale RAM past 4 TB so B-tree indexes fit in memory across 5 years of chat; use sequential per-channel 'seq' as the distributed clustering key with zero coordination and keep 10-day buckets for mega-channels.|||Giữ một cụm MongoDB Replica Set và nâng RAM quá 4 TB để chỉ mục B-tree nằm gọn trong RAM suốt 5 năm chat; dùng 'seq' tự tăng làm clustering key phân tán không cần điều phối và giữ nguyên bucket 10 ngày cho kênh Mega.",
              "Partition by '(channel_id, bucket)' with random UUIDv4 as the clustering key so writes distribute evenly across SSTables without hot spots; enable TWCS (TimeWindowCompactionStrategy) specifically for channels with heavy explicit deletes and bypass Request Coalescing for fresher reads.|||Phân mảnh theo '(channel_id, bucket)' dùng UUIDv4 ngẫu nhiên làm clustering key để ghi rải đều qua các SSTable tránh điểm nóng; bật TWCS (TimeWindowCompactionStrategy) riêng cho các kênh có mật độ xoá tường minh cao và bỏ Request Coalescing để từng người đọc lấy dữ liệu tươi hơn."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B matches both our multi-shard measurements in Lesson 7.3 and Discord's official engineering write-ups. (1) Sharding by 'message_id' forced scatter-gather across 4/4 SQLite shards (103 rows = 3.4x for 30 messages; Lab 7: 115 rows), whereas 'PRIMARY KEY ((channel_id, bucket), message_id)' touched 1/4 shards ('[b2@shard-3]', 30 rows, 100% match) on Page 1 and only crossed 2 shards ('[b2@shard-3 -> b1@shard-1]', 60 strictly descending messages) across the bucket boundary. Because Snowflake (2010) and UUIDv7 (RFC 9562) embed the timestamp in their top bits, 'bucket' is computed by one integer division with no lookup table. A 10-day bucket drops the 50-student group from 3,193.75 MB (31.9x over the 100 MB wide-column guideline) to 17.50 MB (SAFE), while a 500k msg/day mega-channel STILL hits 1,750 MB at 10 days and 175 MB at 1 day — proving mega-channels need smaller buckets or sub-bucketing. (2) Discord's official engineering blogs document this exact progression: in 'How Discord Stores Billions of Messages' (Jan 2017), Discord outgrew a single MongoDB replica set around ~100M messages (Nov 2015, indexes outgrew RAM -> disk latency spikes), moved to Cassandra (12 nodes, 10-day buckets), and mitigated a Tombstone storm by lowering 'gc_grace_seconds' from 10 days to 2 days paired with regular/nightly repairs (lowering 'gc_grace_seconds' without finishing repairs lets down replicas resurrect deleted 'zombie' messages!). Later, in 'How Discord Stores Trillions of Messages' (Mar 2023), Discord migrated from 177 Cassandra nodes to 72 C++ ScyllaDB nodes + Rust Data Services with Request Coalescing (cutting historical read p99 from ~40-125 ms to ~15 ms and stabilizing write p99 at ~5 ms). Lesson 7.3 Demo 2 Part C (500 concurrent readers on a 25-slot DB at 15 ms/query) measured Request Coalescing collapsing 500 -> 1 DB hit and cutting p100 latency 18.6x from 337.6 ms to 18.2 ms (Lab 7: 400 -> 1, 277.2 -> 13.4 ms; stress 600 -> 1, 401.2 -> 13.5 ms; Tombstone compaction cut 50,000 -> 10 scanned rows, 35.67 -> 0.04 ms). The most tempting wrong option is A: lowering 'gc_grace_seconds' without repairs resurrects deleted zombie data, and 500 DB slots still hammer storage with 500 duplicate reads of one hot partition. Source measurements: Lesson 7.3 Demos 1-2 & Lab 7 Gate 3 (chay/sysd-7-3-luu-tru/01-uoc-luong-luu-tru-5-nam.txt, 02-phan-manh-bucket-va-coalescing.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt). Missed this question? -> Review Lesson 7.3 (/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru) and Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab).|||B khớp cả phép đo đa mảnh thật ở Bài 7.3 lẫn hai bài viết kỹ thuật chính thức của Discord. (1) Phân mảnh theo 'message_id' buộc scatter-gather chạm 4/4 mảnh SQLite (103 dòng = 3,4x cho 30 tin; Lab 7: 115 dòng), còn 'PRIMARY KEY ((channel_id, bucket), message_id)' chỉ chạm 1/4 mảnh ('[b2@shard-3]', đúng 30 dòng, khớp 100%) ở Trang 1 và chỉ qua 2 lượt ('[b2@shard-3 -> b1@shard-1]', 60 tin giảm dần nghiêm ngặt) khi cuộn xuyên ranh giới bucket. Vì Snowflake (2010) và UUIDv7 (RFC 9562) nhúng mốc thời gian ở các bit đầu, 'bucket' tính ra bằng đúng 1 phép chia nguyên không cần bảng tra cứu. Bucket 10 ngày hạ nhóm 50 SV từ 3.193,75 MB (vượt 31,9x ngưỡng 100 MB Wide-Column) xuống 17,50 MB (AN TOÀN), nhưng kênh Mega 500k tin/ngày VẪN lên 1.750 MB ở 10 ngày và 175 MB ở 1 ngày — chứng tỏ kênh cực nóng cần bucket nhỏ hơn hoặc sub-bucket. (2) Hai bài blog kỹ thuật chính thức của Discord ghi lại đúng chuỗi tiến hoá này: trong 'How Discord Stores Billions of Messages' (01/2017), Discord tràn RAM trên 1 cụm MongoDB Replica Set ở mốc ~100 triệu tin (11/2015, chỉ mục vượt RAM gây vọt độ trễ đĩa), chuyển sang Cassandra (12 nút, bucket 10 ngày) và khắc phục bão Tombstone bằng hạ 'gc_grace_seconds' từ 10 ngày xuống 2 ngày kèm repair định kỳ/hằng đêm (hạ 'gc_grace_seconds' mà không chạy xong repair sẽ khiến replica ngủ dậy làm sống lại tin nhắn 'zombie' đã xoá!). Sau đó, trong 'How Discord Stores Trillions of Messages' (03/2023), Discord chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB C++ + Rust Data Services có Request Coalescing (đưa p99 đọc từ ~40–125 ms xuống ~15 ms và p99 ghi ổn định ~5 ms). Demo 2 Phần C Bài 7.3 (500 người đọc đồng thời trên DB 25 khe, 15 ms/truy vấn) đo được Request Coalescing gom 500 -> 1 truy vấn DB và hạ p100 18,6x từ 337,6 ms xuống 18,2 ms (Lab 7: 400 -> 1, 277,2 -> 13,4 ms; stress 600 -> 1, 401,2 -> 13,5 ms; compaction Tombstone hạ 50.000 -> 10 dòng quét, 35,67 -> 0,04 ms). Phương án dễ chọn nhầm nhất là A: hạ 'gc_grace_seconds' bỏ repair làm sống dậy dữ liệu zombie, còn tăng 500 khe DB vẫn dội 500 truy vấn trùng vào cùng một phân vùng nóng. Nguồn số liệu: Bài 7.3 Demo 1-2 & Lab 7 Cửa 3 (chay/sysd-7-3-luu-tru/01-uoc-luong-luu-tru-5-nam.txt, 02-phan-manh-bucket-va-coalescing.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt). Sai câu này -> ôn lại Bài 7.3 (/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru) và Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab)."
          },
          {
            "question": "In an illustrative 5-year LabFlow cost model (RF=3, NVMe $150/TB-mo vs Cloudflare R2 listed at $15/TB-mo, $0 egress as of 12/2026), tiering >90-day buckets to R2 cuts cost ~94%. Two implementation traps appear: (1) writing one tiny R2 object per '(channel, bucket)' multiplies Class A PUTs and running 'DELETE FROM messages_hot' right after async upload risks MVCC bloat and data loss; (2) rewriting immutable '.ndjson.gz' archives inline on every GDPR deletion causes write storms (review 7.3). Which pipeline fixes BOTH?|||Trong mô hình chi phí minh hoạ 5 năm của LabFlow (RF=3, NVMe $150/TB-tháng vs Cloudflare R2 niêm yết $15/TB-tháng, $0 egress tại 12/2026), đẩy bucket >90 ngày sang R2 cắt ~94% chi phí. Hai bẫy triển khai xuất hiện: (1) lưu một tệp R2 nhỏ cho từng '(channel, bucket)' làm nổ lượng Class A PUT và chạy 'DELETE FROM messages_hot' ngay sau upload bất đồng bộ gây phình MVCC lẫn nguy cơ mất dữ liệu; (2) ghi đè đồng bộ tệp lạnh '.ndjson.gz' mỗi khi có một yêu cầu xoá GDPR gây bão ghi (xem lại 7.3). Pipeline nào sửa đúng CẢ hai?",
            "options": [
              "Bundle channels into 64-256 MB archives with byte-range 'archive_manifests' and run 4-phase Verify-before-Delete (upload -> SHA-256/count -> commit manifest first -> 'DETACH'/'DROP'); mask GDPR deletes via 'cold_tombstones' until periodic compaction.|||Đóng gói nhiều kênh vào tệp 64–256 MB kèm byte-range trong 'archive_manifests' và chạy 4 pha Verify-before-Delete (tải -> SHA-256/số dòng -> ghi manifest trước -> 'DETACH'/'DROP'); che xoá GDPR tức thì bằng 'cold_tombstones' tới đợt compaction định kỳ.",
              "Store one tiny '.ndjson.gz' file per '(channel, bucket)' because Cloudflare R2 waives Class A PUT charges just like egress; run 'DELETE FROM messages_hot' immediately after calling 'putObject()' to free disk quickly and rewrite cold '.ndjson.gz' files inline on every GDPR request.|||Lưu một tệp '.ndjson.gz' riêng cho từng '(channel, bucket)' vì Cloudflare R2 miễn phí thao tác Class A PUT y như băng thông ra egress; chạy 'DELETE FROM messages_hot' ngay sau khi gọi 'putObject()' để giải phóng đĩa nhanh và viết lại tệp '.ndjson.gz' ngay trong luồng từng yêu cầu GDPR.",
              "Commit 'archive_manifests' only AFTER running 'DROP TABLE' on the hot partition so readers never observe duplicate buckets during cutover; disable Cold LRU Cache because every production R2 fetch finishes in ~3 ms and rely on synthetic 7.9x-14.8x compression ratios for sizing.|||Chỉ ghi 'archive_manifests' SAU khi đã chạy 'DROP TABLE' phân vùng nóng để trình đọc không thấy trùng bucket lúc cắt chuyển; tắt Cold LRU Cache vì mỗi lần đọc R2 ở production đã chỉ tốn ~3 ms và dùng luôn tỉ lệ nén 7,9x–14,8x của dữ liệu mẫu cho bài toán định cỡ.",
              "Keep 100% of 5-year history on All-NVMe because S3/R2 archives cannot keep descending pagination across Hot <-> Cold; handle GDPR via weekly 'VACUUM FULL' on the live hot cluster and ignore late edits targeting archived buckets.|||Giữ 100% lịch sử 5 năm trên All-NVMe vì kho lạnh S3/R2 không giữ được phân trang giảm dần xuyên Nóng <-> Lạnh; xử lý GDPR bằng 'VACUUM FULL' hằng tuần trên cụm nóng và bỏ qua sửa muộn ở bucket lạnh."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A enforces object-storage economics, zero-data-loss cutover, zero MVCC bloat, and instant GDPR compliance on immutable cold files. (1) Under Lesson 7.3 Demo 1's illustrative 5-year model (30k avg msg/s = 4.73T messages / 1,655.6 TB raw, RF=3, 0.55x NVMe compression, 1.4x compaction headroom, illustrative NVMe $150/TB-mo vs Cloudflare R2 listed pricing as of 12/2026 at $15/TB-mo + $0 egress, 0.25x cold compression, 40 TB/mo cold reads; illustrative S3 $23/TB-mo + $90/TB egress), All-NVMe models at $573,679/mo vs Hot 90d + R2 at $34,194/mo (-94.0%, 16.8x cheaper, beating S3+egress by $6,748/mo). However, R2 waives EGRESS, NOT Class A PUT operations (listed at $4.50/million after 1M free/mo as of 12/2026): writing one separate object per '(channel, bucket)' at global scale produces an illustrative ~155M Class A PUTs/mo (~$695/mo) and compresses tiny 500-row 1-on-1 buckets poorly. Bundling multiple channels into 64-256 MB sorted archives with '(byte_offset, byte_length)' indexes in 'archive_manifests' maximizes compression and cuts PUT count dramatically. (2) Running 'DELETE FROM messages_hot' creates heavy PostgreSQL MVCC dead-tuple bloat and risks silent data loss if done before verifying the upload (while dropping hot partitions before committing 'archive_manifests' creates a blind window). 4-phase Verify-before-Delete uploads -> verifies SHA-256 & row count -> commits 'archive_manifests' FIRST (readers stitch '[HOT:b2(14) + COLD:b1(26)]' then '[COLD:b1(40)]' seamlessly — Demo 3 verified 80 strictly descending messages, 1 cold read, 1 Cold Cache Hit; note 3.15 ms was local disk decompression, production adds HTTP RTT to R2, and real chat compresses ~3x-5x rather than synthetic 7.9x/14.8x!) -> only then executes 'DETACH PARTITION CONCURRENTLY' + 'DROP TABLE' to reclaim disk cleanly (preventing the 18/08/2026 cuongthai.com disk-full lesson). (3) Inserting GDPR deletions into a 'cold_tombstones' overlay immediately masks messages on read ('message_id=1002995 -> body=\"[deleted]\"', archive SHA-256 '3667a8b112af' untouched; Lab 7: '#1003995', 'fileLanhKhongDoi=true'), deferring physical file rewrite to scheduled background compaction. The most tempting wrong option is B: R2 waives egress ($0/GB), NOT Class A PUTs ($4.50/million listed 12/2026), and 'DELETE' before verifying risks MVCC bloat and data loss. Source measurements: Lesson 7.3 Demos 1 & 3, Lab 7 Gate 3 (chay/sysd-7-3-luu-tru/01-uoc-luong-luu-tru-5-nam.txt, 03-luu-tru-nong-lanh-va-tai-tao.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt). Missed this question? -> Review Lesson 7.3 (/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru) and Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab).|||A tuân thủ chặt kinh tế lưu trữ đối tượng, cắt chuyển không mất dữ liệu, không phình MVCC và tuân thủ xoá GDPR tức thì trên tệp lạnh bất biến. (1) Theo mô hình minh hoạ 5 năm ở Demo 1 Bài 7.3 (30k tin/s TB = 4,73 nghìn tỉ tin / 1.655,6 TB thô, RF=3, nén NVMe 0,55x, dự phòng compaction 1,4x, đơn giá NVMe minh hoạ $150/TB-tháng so với giá niêm yết Cloudflare R2 tại 12/2026 là $15/TB-tháng + $0 egress, nén lạnh 0,25x, đọc lạnh 40 TB/tháng; S3 minh hoạ $23/TB-tháng + $90/TB egress), All-NVMe ở mức minh hoạ $573.679/tháng so với Nóng 90 ngày + R2 là $34.194/tháng (-94,0%, rẻ 16,8x, rẻ hơn S3+egress $6.748/tháng). Tuy nhiên, R2 miễn phí EGRESS chứ KHÔNG miễn phí Class A PUT (giá niêm yết tại 12/2026 là $4,50/triệu sau 1 triệu miễn phí/tháng): tách 1 tệp riêng cho từng '(channel, bucket)' ở quy mô toàn cầu ước lượng minh hoạ ~155 triệu Class A PUT/tháng (~$695/tháng) và nén rất kém cho phòng 1-1 chỉ 500 dòng. Đóng gói nhiều kênh thành tệp sắp thứ tự 64–256 MB kèm chỉ mục '(byte_offset, byte_length)' trong 'archive_manifests' vừa nén tốt vừa giảm mạnh số PUT. (2) Chạy 'DELETE FROM messages_hot' gây phình MVCC dead tuple nặng trên PostgreSQL và có nguy cơ mất dữ liệu nếu xoá trước khi kiểm chứng tệp tải lên (còn 'DROP' trước khi ghi 'archive_manifests' tạo khoảng mù làm lịch sử biến mất). Quy trình 4 pha Verify-before-Delete tải lên -> kiểm SHA-256 & số dòng -> ghi 'archive_manifests' TRƯỚC (trình đọc nối mượt '[HOT:b2(14) + COLD:b1(26)]' rồi '[COLD:b1(40)]' — Demo 3 kiểm chứng 80 tin giảm dần liên mạch, 1 lần đọc lạnh, 1 Cold Cache Hit; lưu ý 3,15 ms là giải nén đĩa cục bộ, production cộng thêm HTTP RTT tới R2, và chat thật nén ~3x–5x thay vì 7,9x/14,8x mẫu sinh!) -> rồi mới chạy 'DETACH PARTITION CONCURRENTLY' + 'DROP TABLE' giải phóng đĩa gọn (tránh bài học đầy đĩa 18/08/2026 của cuongthai.com). (3) Chèn yêu cầu xoá GDPR vào lớp phủ 'cold_tombstones' lập tức che tin khi đọc ('message_id=1002995 -> body=\"[deleted]\"', SHA-256 tệp lạnh '3667a8b112af' không đổi; Lab 7: '#1003995', 'fileLanhKhongDoi=true'), rồi job compaction định kỳ mới viết lại tệp vật lý trong khung pháp lý. Phương án dễ chọn nhầm nhất là B: R2 miễn phí egress ($0/GB), KHÔNG miễn phí Class A PUT ($4,50/triệu niêm yết tại 12/2026), và 'DELETE' trước khi kiểm chứng vừa phình MVCC vừa rủi ro mất dữ liệu. Nguồn số liệu: Bài 7.3 Demo 1 & 3, Lab 7 Cửa 3 (chay/sysd-7-3-luu-tru/01-uoc-luong-luu-tru-5-nam.txt, 03-luu-tru-nong-lanh-va-tai-tao.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt). Sai câu này -> ôn lại Bài 7.3 (/courses/system-design/learn?lessonSlug=sysd-7-3-luu-tru) và Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab)."
          },
          {
            "question": "LabFlow's Presence & Group layer serves 2.8M devices across 68 gateways (avg 200 friends, 15 visible on screen). Two bottlenecks explode: (1) sizing Redis by RAM (0.91 GiB -> 1 shard) saturates CPU at 93,333 heartbeats/s (30 s interval), and a single string key causes false 'OFFLINE' when one device drops while another stays active; (2) pushing flips to all 200 friends and Per-User Publish in 100k-member channels flood egress and Redis (review 7.4). Which design fixes BOTH?|||Tầng Presence & Nhóm của LabFlow phục vụ 2,8 triệu thiết bị trên 68 gateway (TB 200 bạn, 15 người hiện trên màn hình). Hai nút thắt bùng nổ: (1) định cỡ Redis theo RAM (0,91 GiB -> 1 shard) làm nghẽn CPU ở 93.333 nhịp tim/s (chu kỳ 30 s), còn dùng 1 khoá chuỗi đơn gây báo 'OFFLINE' giả khi 1 thiết bị rớt dù thiết bị khác vẫn mở; (2) đẩy trạng thái tới đủ 200 bạn và Per-User Publish ở nhóm 100k người làm nổ egress lẫn Redis (xem lại 7.4). Thiết kế nào sửa đúng CẢ hai?",
            "options": [
              "Keep 1 Redis shard ('maxmemory=2gb') since 0.91 GiB fits comfortably and pack every user's devices into one shared Hash 'presence:all' checked via 'HLEN'; log typing indicators to PostgreSQL for durability and keep Per-User Publish since Redis handles 25,000 frames/msg cleanly.|||Giữ 1 shard Redis ('maxmemory=2gb') vì 0,91 GiB dư sức chứa và gom mọi thiết bị của tất cả user vào một Hash chung 'presence:all' đọc bằng 'HLEN'; ghi chỉ báo đang gõ vào PostgreSQL cho bền và giữ Per-User Publish vì Redis gánh gọn 25.000 khung/tin không tốn CPU.",
              "Drop the heartbeat interval from 30 s to 10 s for faster offline detection without adding Redis shards, and scan expired devices via 'KEYS presence:*' every 60 s; keep pushing flips to all 200 friends and keep typing enabled up to 5,000 members with a 3 s client throttle.|||Hạ chu kỳ heartbeat từ 30 s xuống 10 s để phát hiện offline nhanh hơn mà không cần thêm shard Redis, và quét thiết bị hết hạn bằng 'KEYS presence:*' mỗi 60 s; giữ đẩy trạng thái tới đủ 200 bạn và giữ bật typing tới 5.000 người chỉ bằng throttle 3 s phía client.",
              "Disable heartbeats/TTL completely and rely strictly on TCP 'disconnect' events to mark users offline (eliminating all 93,333 heartbeats/s); store per-device status in PostgreSQL, cap typing at 10,000 members, and broadcast group messages via global 'PSUBSCRIBE' across all 68 gateways.|||Tắt hẳn heartbeat/TTL và chỉ dựa vào sự kiện TCP 'disconnect' để đánh dấu offline (xoá sạch 93.333 nhịp tim/s); lưu trạng thái từng thiết bị trong PostgreSQL, chặn typing ở mốc 10.000 thành viên và phát tán tin nhóm qua 'PSUBSCRIBE' toàn cụm trên cả 68 gateway.",
              "Size Presence Redis by CPU QPS (3 shards / 6 HA nodes) using per-user 'presence:u:{uid}' + Redis 7.4+ 'HEXPIRE' + 'HGETALL' (avoid 'HLEN'); use Lazy Viewport (15 peers), 'SET NX PX' typing (OFF > 100), and Manifold gateway batching (<= 68 frames/msg).|||Định cỡ Redis Presence theo CPU QPS (3 shard / 6 nút HA) với 'presence:u:{uid}' + Redis 7.4+ 'HEXPIRE' + 'HGETALL' (tránh 'HLEN'); dùng Lazy Viewport (15 người), typing 'SET NX PX' (tắt > 100), và gom lô Manifold (<= 68 khung/tin)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D solves every ephemeral-layer bottleneck verified on Redis 8.2.2 in Lesson 7.4 and Lab 7 Gate 4. (1) Presence is CPU/QPS-bound long before RAM fills: 2.8M devices x 140 B = 0.37 GiB raw (0.91 GiB with 2.5x headroom -> 1 RAM shard), yet at a 30 s heartbeat they emit 93,333 heartbeats/s (= 186,667-280,000 Redis commands/s at 2-3 cmds/HB; cutting to 10 s triples CPU to 280k HB/s!). At an illustrative 40,000 HB/s/shard budget (~80k-120k cmds/s/shard), Presence needs 3 CPU shards = 6 HA nodes (illustrative $720/mo at $120/node; Lab 7: 60k/s -> 2 shards / 4 nodes, stress 150k/s -> 4 shards / 8 nodes despite 0.59-1.47 GiB RAM). Never drop heartbeats/TTL because Wi-Fi drops, dead batteries, or app kills send no TCP FIN (mirroring CT Work on cuongthai.com with timed leases + heartbeat + a 60 s reaper). Using per-user 'presence:u:{uid}' Hashes (avoiding a global hot key) with Redis 7.4+ per-field 'HEXPIRE' + separate 'presence:ls:{uid}' and reading live fields via 'HGETALL'/'HKEYS' — rather than 'HLEN', which under Redis 7.4+ lazy/active expiration may still count expired fields that have not yet been purged — passed on Redis 8.2.2 (Demo 2 Part A & Lab 7: at T=1.2 s after 'phone_ios' expired, status stayed 'ONLINE [laptop_mac]' with 0 false OFFLINE; only at T=2.5 s after 'laptop_mac' expired did it flip to 'OFFLINE []' with 'lastSeen=true'). (2) Pushing flips to all 200 friends sends 666,667 packets/s (512.0 Mbps, illustrative $13,271/mo at $0.08/GB egress) vs Lazy Viewport (15 visible peers = 50,000 packets/s, 38.4 Mbps, illustrative $995/mo -> saves $12,276/mo, 13.3x less; Lab 7: 11.4x). Server-side typing debounce via 'SET ... NX PX' cut 12 keystrokes -> 2 broadcasts (-83.3%, 0 DB writes) and auto-expired without 'typing:stop', while disabling typing above 100 members eliminates 24,950-624,875 frames/s storms in 500-5,000 member groups. Finally, Gateway-Coalesced Batching (Discord's 2017 Manifold pattern) caps a 100k-member channel (25k online) from 25,000 -> <= 68 inter-gateway frames/msg (-367.6x); real Redis 8.2.2 runs (600 online / 6 GWs / 50 msgs) cut 30,000 frames (107.3 ms) -> 300 frames (16.0 ms, 100.0x; Lab 7 stress 1,200 members: 200.0x). The most tempting wrong option is C: dropping heartbeats leaves dead-battery users stuck 'ONLINE' forever. Source measurements: Lesson 7.4 Demos 1-2 & Lab 7 Gate 4 (chay/sysd-7-4-presence-nhom/01-uoc-luong-presence-typing-nhom.txt, 02-presence-heartbeat-va-fanout-redis.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Missed this question? -> Review Lesson 7.4 (/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom) and Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab).|||D giải quyết trọn vẹn mọi nút thắt tầng phù du đã kiểm chứng trên Redis 8.2.2 ở Bài 7.4 và Lab 7 Cửa 4. (1) Redis Presence nghẽn CPU/QPS rất lâu trước khi đầy RAM: 2,8M thiết bị × 140 B = 0,37 GiB thô (0,91 GiB có headroom 2,5x -> 1 shard RAM), nhưng ở chu kỳ 30 s chúng bắn 93.333 nhịp tim/s (= 186.667–280.000 lệnh Redis/s ở 2–3 lệnh/HB; hạ về 10 s làm CPU vọt gấp ba lên 280k HB/s!). Với ngân sách minh hoạ 40.000 HB/s/shard (~80k–120k lệnh/s/shard), Presence cần 3 shard CPU = 6 nút HA (chi phí minh hoạ $720/tháng ở giả định $120/nút; Lab 7: 60k/s -> 2 shard / 4 nút, stress 150k/s -> 4 shard / 8 nút dù RAM chỉ 0,59–1,47 GiB). Tuyệt đối không bỏ heartbeat/TTL vì rớt Wi-Fi, hết pin hay tắt app ngang không gửi TCP FIN (tương tự CT Work trên cuongthai.com dùng lease có hạn + heartbeat + bộ quét 60 s). Dùng Hash tách riêng theo user 'presence:u:{uid}' (tránh hot key chung) kèm 'HEXPIRE' theo field (Redis 7.4+) + khoá 'presence:ls:{uid}' riêng và đọc bằng 'HGETALL'/'HKEYS' — thay vì 'HLEN', vốn theo cơ chế hết hạn lười/chủ động của Redis 7.4+ có thể đếm cả field đã hết hạn nhưng chưa bị xoá — đã kiểm chứng trên Redis 8.2.2 (Demo 2 Phần A & Lab 7: lúc T=1,2 s 'phone_ios' hết TTL vẫn giữ 'ONLINE [laptop_mac]' không báo OFFLINE giả; tới T=2,5 s 'laptop_mac' hết hạn mới chuyển 'OFFLINE []' kèm 'lastSeen=true'). (2) Đẩy trạng thái tới đủ 200 bạn bắn 666.667 gói/s (512,0 Mbps, minh hoạ $13.271/tháng ở giả định $0,08/GB egress) so với Lazy Viewport (15 người hiển thị = 50.000 gói/s, 38,4 Mbps, minh hoạ $995/tháng -> tiết kiệm $12.276/tháng, giảm 13,3x; Lab 7: 11,4x). Cổng typing 'SET ... NX PX' cắt 12 phím -> 2 broadcast (-83,3%, 0 ghi DB) và tự hết hạn không cần 'typing:stop', còn tắt typing khi nhóm > 100 người dập hoàn toàn bão 24.950–624.875 khung/s ở nhóm 500–5.000 người. Cuối cùng, gom lô theo Gateway kiểu Manifold (2017 của Discord) kẹp trần kênh 100k thành viên (25k online) từ 25.000 -> <= 68 khung liên-gateway/tin (giảm 367,6x); đo thật trên Redis 8.2.2 (600 online / 6 GW / 50 tin) giảm 30.000 khung (107,3 ms) -> 300 khung (16,0 ms, giảm 100,0x; Lab 7 stress 1.200 người: 200,0x). Phương án dễ chọn nhầm nhất là C: bỏ heartbeat khiến người dùng hết pin bị kẹt trạng thái 'ONLINE' vĩnh viễn. Nguồn số liệu: Bài 7.4 Demo 1-2 & Lab 7 Cửa 4 (chay/sysd-7-4-presence-nhom/01-uoc-luong-presence-typing-nhom.txt, 02-presence-heartbeat-va-fanout-redis.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Sai câu này -> ôn lại Bài 7.4 (/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom) và Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab)."
          },
          {
            "question": "Product wants end-to-end encryption (E2EE) on BOTH private groups and 100,000-member channels while keeping server-side full-text search and AI moderation. A junior engineer claims: (1) TLS 1.3 or static-static X25519 + AES-256-GCM without AAD already gives full E2EE with Forward Secrecy; (2) group E2EE can use Pairwise O(M) encryption and skip key rotation when kicking member #5 because the DB already blocks them (review 7.4). Which technical pushback is RIGHT?|||Product đòi bật mã hoá đầu-cuối (E2EE) cho CẢ nhóm riêng tư lẫn kênh 100.000 người nhưng vẫn giữ tìm kiếm toàn văn và kiểm duyệt AI phía server. Một kỹ sư mới cho rằng: (1) TLS 1.3 hoặc X25519 tĩnh–tĩnh + AES-256-GCM bỏ trống AAD đã đủ E2EE có Forward Secrecy; (2) nhóm E2EE có thể mã hoá từng cặp Pairwise O(M) và không cần xoay khoá khi đuổi thành viên #5 vì DB đã chặn họ (xem lại 7.4). Phản biện kỹ thuật nào ĐÚNG?",
            "options": [
              "TLS 1.3 already stops server admins from reading chat bodies, and AES-256-GCM binds ciphertexts to 'channel_id' automatically without passing AAD; PostgreSQL GIN indexes still run server-side full-text search over hex ciphertext, while Pairwise encryption scales better than Sender Keys to 100k channels.|||TLS 1.3 đã ngăn quản trị viên server đọc nội dung chat, còn AES-256-GCM tự gắn bản mã vào 'channel_id' mà không cần truyền AAD; chỉ mục GIN của PostgreSQL vẫn chạy tìm kiếm toàn văn trên bản mã hex, và mã hoá Pairwise mở rộng tốt hơn Sender Keys cho kênh 100k người.",
              "Pairwise O(M) beats Sender Keys at 200 members by skipping key distribution, and static-static X25519 grants Forward Secrecy so leaking a long-term key never decrypts old messages; removing member #5 from 'conversation_members' makes Sender Key rotation unnecessary even if #5 captures new ciphertexts.|||Pairwise O(M) nhanh hơn Sender Keys ở nhóm 200 người vì bỏ phát khoá ban đầu, còn X25519 tĩnh–tĩnh tự có Forward Secrecy nên lộ khoá dài hạn không đọc được tin cũ; xoá thành viên #5 khỏi 'conversation_members' khiến xoay Sender Key thừa thãi dù #5 bắt được bản mã mới.",
              "TLS only encrypts transport while E2EE blinds the server (breaking server search/AI); AES-GCM needs unique IV + AAD, Safety Numbers catch MITM, and Forward Secrecy needs X3DH + Double Ratchet; Sender Keys send O(1), but kicking #5 forces O(M*S) rekeying, capping E2EE groups below 100k channels.|||TLS chỉ bảo vệ đường truyền còn E2EE làm mù server (gãy tìm kiếm/AI); AES-GCM cần IV duy nhất + AAD, Safety Number bắt MITM, Forward Secrecy cần X3DH + Double Ratchet; Sender Keys gửi O(1), nhưng đuổi #5 buộc xoay khoá O(M*S), đòi trần nhóm E2EE tách khỏi kênh 100k.",
              "Sender Keys rotate in O(1) on member removal regardless of group size so 100k channels support full E2EE easily; Safety Numbers are cosmetic UI strings that cannot catch a server swapping keys, and plaintext push stays E2EE-safe over HTTPS APNs/FCM.|||Sender Keys xoay khoá trong O(1) khi loại thành viên bất kể cỡ nhóm nên kênh 100k người bật E2EE dễ dàng; Safety Number chỉ là chuỗi trang trí không bắt được server tráo khoá, và xem trước push plaintext vẫn an toàn E2EE miễn APNs/FCM dùng HTTPS."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C states every cryptographic invariant, server-feature trade-off, and group-scaling limit accurately. (1) TLS only encrypts packets in transit — the chat backend still decrypts and reads plaintext. True E2EE (verified in Lesson 7.4 Demo 3 & Lab 7 Gate 4 with 'node:crypto' X25519 + HKDF-SHA256 + AES-256-GCM) blinds the server ('ServerMu=true', string '\"LabFlow2026\"' absent from ciphertext). Therefore, server-side full-text search (GIN indexes cannot search randomized ciphertexts!), server-side AI moderation, link previews, and plaintext push previews ALL break and must move to on-device search, user reports/metadata moderation, and silent push triggers decrypted on the device. (2) AES-256-GCM rejects a 1-byte ciphertext tamper ('ChanSua1Byte=true'), but ONLY stops cross-channel replay when 'channel_id'/'sender_id' are passed as Additional Authenticated Data (AAD — 'ChanReplayAAD=true'); out-of-band Safety Numbers detect a server MITM key swap ('d4b3-5f44...' vs '4770-03d6...', 'BatMITM=true'). Static-static X25519 does NOT grant Forward Secrecy (leaking the static private key decrypts past traffic): production E2EE requires ephemeral pre-keys + ratcheting (Signal's X3DH + Double Ratchet). (3) For group E2EE, Pairwise O(M) explodes client CPU and upload: at M=200 (50 msgs), Pairwise ran 9,950 encryptions (787.1 KiB, 162.57 ms) vs Sender Keys' 199 key distributions (17.9 KiB) + 50 O(1) sends (4.0 KiB, 7.48 ms -> 199x fewer sends; Lab 7 M=150: 149x, stress M=300: 299x; at M=100,000 Pairwise uploads ~50 MB per single message!). However, when member #5 is kicked, blocking them in the DB is NOT enough under E2EE (the server is untrusted, and #5 still holds Sender Key 'v1'!): every active sender must rotate to 'v2' and distribute 'M - 2' encrypted key wraps ('198' wraps for 1 sender at M=200 -> 'O(M * S)', up to 'O(M^2)' across the group, ~12.5 MB/sender at 100k members!) so #0 still decrypts while #5 is locked out. That rekeying wall is why messaging apps enforce a tight E2EE group cap on the order of a thousand members (e.g., WhatsApp officially raised its group cap to 1,024 in November 2022) and keep 100k-member community channels non-E2EE. The most tempting wrong option is B: skipping Sender Key rotation when kicking #5 violates the E2EE threat model, and static X25519 has no Forward Secrecy. Source measurements: Lesson 7.4 Demos 1 & 3, Lab 7 Gate 4 (chay/sysd-7-4-presence-nhom/01-uoc-luong-presence-typing-nhom.txt, 03-e2ee-x25519-va-sender-keys.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Missed this question? -> Review Lesson 7.4 (/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom) and Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab).|||C nêu chính xác mọi bất biến mật mã, đánh đổi tính năng server và trần quy mô nhóm E2EE. (1) TLS chỉ bảo vệ gói tin trên đường truyền — backend chat vẫn giải mã và đọc rõ văn bản. E2EE thật sự (kiểm chứng ở Demo 3 Bài 7.4 & Lab 7 Cửa 4 bằng 'node:crypto' X25519 + HKDF-SHA256 + AES-256-GCM) làm server mù nội dung ('ServerMu=true', không thấy chuỗi '\"LabFlow2026\"'). Vì vậy, tìm kiếm toàn văn phía server (chỉ mục GIN không tìm được trên bản mã ngẫu nhiên!), kiểm duyệt AI phía server, link preview và xem trước push plaintext ĐỀU gãy — buộc đổi sang tìm kiếm cục bộ trên thiết bị, báo cáo người dùng/metadata và bắn push rỗng để app tự giải mã. (2) AES-256-GCM chặn sửa 1 byte bản mã ('ChanSua1Byte=true'), nhưng CHỈ chặn replay sang phòng khác khi truyền 'channel_id'/'sender_id' vào AAD ('ChanReplayAAD=true'); đối chiếu Safety Number ngoài băng bắt được server tráo khoá MITM ('d4b3-5f44...' vs '4770-03d6...', 'BatMITM=true'). X25519 tĩnh–tĩnh KHÔNG có Forward Secrecy (lộ khoá bí mật tĩnh là giải mã được tin cũ): E2EE production bắt buộc dùng khoá tạm + bánh cóc (X3DH + Double Ratchet của Signal). (3) Với nhóm E2EE, Pairwise O(M) làm nổ CPU và upload phía client: ở M=200 (50 tin), Pairwise cần 9.950 lần mã hoá (787,1 KiB, 162,57 ms) so với Sender Keys chỉ 199 gói phát khoá (17,9 KiB) + 50 lần gửi O(1) (4,0 KiB, 7,48 ms -> giảm 199x gửi; Lab 7 M=150: 149x, stress M=300: 299x; ở M=100.000 Pairwise ngốn ~50 MB upload cho MỘT tin!). Tuy nhiên, khi loại thành viên #5, chặn ở DB là KHÔNG đủ dưới mô hình đe doạ E2EE (server không được tin cậy và #5 vẫn cầm Sender Key 'v1'!): mỗi sender hoạt động phải xoay sang 'v2' và phát 'M - 2' gói khoá mới ('198' gói cho 1 sender ở M=200 -> 'O(M × S)', tối đa 'O(M^2)' cả nhóm, ~12,5 MB/sender ở 100k người!) để #0 vẫn đọc được còn #5 bị khoá chặt. Chính bức tường xoay khoá này buộc các ứng dụng đặt trần thành viên cỡ nghìn thành viên cho nhóm E2EE (vd WhatsApp chính thức nâng trần lên 1.024 từ tháng 11/2022) và tách hẳn kênh cộng đồng 100k người không bật E2EE. Phương án dễ chọn nhầm nhất là B: bỏ xoay khoá Sender Key khi đuổi #5 phá vỡ giả định cốt lõi của E2EE, và X25519 tĩnh–tĩnh không có Forward Secrecy. Nguồn số liệu: Bài 7.4 Demo 1 & 3, Lab 7 Cửa 4 (chay/sysd-7-4-presence-nhom/01-uoc-luong-presence-typing-nhom.txt, 03-e2ee-x25519-va-sender-keys.txt, chay/sysd-7-5-lab/02-loi-giai-tham-khao.txt, 02b-kich-ban-stress.txt). Sai câu này -> ôn lại Bài 7.4 (/courses/system-design/learn?lessonSlug=sysd-7-4-presence-nhom) và Lab 7.5 (/courses/system-design/learn?lessonSlug=sysd-7-5-lab)."
          }
        ]
      },
    },
  ],
};
