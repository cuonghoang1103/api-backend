/**
 * socket-io — 🎓 Final project — LabFlow Live Room (PE 3-Hour Exam & Full Cluster) / 🎓 Dự án cuối khoá — LabFlow Live Room (Đề PE 3 giờ & Bản cụm đầy đủ)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-socket-io/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/io-du-an-cuoi-khoa.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T16:21.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-socket-io/chay/io-du-an-cuoi-khoa/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🎓 Final project — LabFlow Live Room (PE 3-Hour Exam & Full Cluster)|||🎓 Dự án cuối khoá — LabFlow Live Room (Đề PE 3 giờ & Bản cụm đầy đủ)",
  slug: "io-du-an-cuoi-khoa",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Đề dự án cuối khoá kiểu PE 3 giờ + bản mở rộng 1–2 tuần xây LabFlow Live Room trên Socket.IO 4.8.3 + Redis + SQLite: xác thực 3 nguồn, phòng chat có phân quyền, ack/retry/khử trùng/backfill, presence đa tab không nháy, cụm 2 worker + sticky proxy, báo hiệu WebRTC 1–1 và trang chẩn đoán nội bộ.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Final Capstone Project (PE + Extended) · LabFlow Live Room</span>
<h2>Final Project — Build and Harden LabFlow Live Room (PE 3-Hour Exam &amp; Full Cluster Edition)</h2>
<p class="lead">Across ten hands-on labs you practised every layer of Socket.IO in isolation: connection lifecycle, transports and sticky sessions, rooms, presence, Redis clustering, ack/dedupe delivery, WebRTC signalling, CRDT boundaries, raw WebSocket bridges, and Q1–Q4 diagnosis. This capstone brings the entire course together into one production-style deliverable — <strong>LabFlow Live Room</strong> — formatted both as a <strong>3-hour timed practical exam (PE)</strong> and a <strong>1–2 week extended capstone project</strong> with automated acceptance tests, a 10-point rubric with auto-zero conditions, a full verified reference solution, and 10 oral defence questions.</p>

<h3>🎬 Scenario</h3>
<p>Your SWP391 team at FPTU is one week away from presenting <strong>LabFlow</strong> (a university lab-room booking, equipment lending, and technical-support platform) to the grading panel — and right after that you start your backend OJT internship. During ten previous sprints (<a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> through <a href="/courses/socket-io/learn?lessonSlug=io-lab-10">Lab 10</a>), teammates built quick prototypes for each realtime feature, then bolted them together into one rushed file (<code>labflow-live-room.mjs</code>) and a thin client helper (<code>client-sdk.mjs</code>).</p>
<p>When QA ran the end-to-end staging check with two backend workers behind a load balancer and real Redis, <strong>every single check failed (0/7 PASS)</strong>:</p>
<ul>
<li><strong>Auth leak &amp; broken proxy traversal:</strong> the server reads tokens from the URL query string (exposing credentials in reverse-proxy access logs), ignores cookie/Bearer/<code>auth</code> tokens, crashes on malformed signatures without <code>try/catch</code>, and clients stuck behind an <code>Upgrade</code>-stripping campus proxy loop forever instead of falling back to polling.</li>
<li><strong>Broken room isolation:</strong> a student who only belongs to <code>B104</code> (<code>sv_cuong</code>) can join and read/send private chat inside <code>A201</code>, room names allow <code>lab:undefined</code>, and an <code>await</code> before listener registration drops fast post-connect events.</li>
<li><strong>Lost and duplicated messages:</strong> retrying after a dropped acknowledgement inserts duplicate rows into SQLite because the client mints a fresh UUID per attempt and the table lacks a uniqueness constraint; reconnecting clients permanently lose messages sent while offline.</li>
<li><strong>Flickering O(N&sup2;) presence:</strong> every connect/disconnect runs global <code>io.emit('presence:update')</code> (broadcasting Room A201 activity to Room B104), and closing one browser tab on Worker 2 immediately flashes the user offline even while another tab stays open on Worker 1.</li>
<li><strong>Split-brain cluster:</strong> the two workers run isolated in-memory adapters (1/2 users miss broadcasts), polling clients hit <code>HTTP 400 "Session ID unknown"</code> under round-robin, and revoking a session on Worker 1 fails to disconnect the user on Worker 2.</li>
<li><strong>Broken 1-on-1 TA video call signalling:</strong> middleware mutates SDP strings (breaking media negotiation), early Trickle ICE candidates are discarded, calls to offline users ring into the void, multi-tab answers do not silence other tabs, crashed active tabs leave ghost calls, TURN credentials use static passwords, and <code>maxHttpBufferSize</code> stays at 1 MB.</li>
<li><strong>Exposed diagnostics:</strong> <code>/health/socket</code> and <code>/diagnostics</code> are wide open without admin authentication — and worse, they print <code>tokenSecret</code> in plain text!</li>
</ul>

<div class="note-ct"><strong>Real production lessons from cuongthai.com woven into this capstone:</strong> Every requirement mirrors real failures measured and fixed on <strong>cuongthai.com</strong> across Chapters 1–11: extracting tokens cleanly without query-string leaks (<a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">1.4</a>), avoiding <code>transports: ['websocket', 'polling']</code> without <code>tryAllTransports: true</code> (<code>frontend/src/lib/socket.ts:117</code>, <a href="/courses/socket-io/learn?lessonSlug=io-10-2-q1">10.2</a>), debouncing presence for 2 seconds instead of global <code>io.emit</code> (<a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">1.2</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">4.1</a>), never attaching the Redis adapter late after startup (commit <code>82084b1e2</code>, <a href="/courses/socket-io/learn?lessonSlug=io-5-3-redis-down">5.3</a>), shutting down cleanly with <code>io.close()</code> before exit (<a href="/courses/socket-io/learn?lessonSlug=io-5-4-checklist">5.4</a>), preserving SDP byte-for-byte with a 45 s ringing timeout and ghost-call cleanup (<a href="/courses/socket-io/learn?lessonSlug=io-7-2-sdp-ice">7.2</a>, <a href="/courses/socket-io/learn?lessonSlug=io-7-3-room-call">7.3</a>), and knowing when NOT to force collaborative notes or ESP32 IoT telemetry into Socket.IO (<a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">8.1</a>, <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">9.1</a>, <a href="/courses/socket-io/learn?lessonSlug=io-11-1-song-qua">11.1</a>).</div>

<p><strong>Everyday mental models for the hardest parts:</strong></p>
<ul>
<li><strong>Redis adapter vs. sticky sessions:</strong> think of two lab buildings connected by a shared intercom switchboard (Redis adapter) so an announcement in Building 1 reaches Building 2 — while sticky sessions are the front-desk rule keeping every polling check-in from one visitor going back to the same desk that issued their badge. You need <em>both</em>.</li>
<li><strong>Ack + single UUID + DB UNIQUE:</strong> think of a courier delivery receipt with a fixed tracking number. If the receipt gets lost in the rain, resending the same tracking number lets the warehouse reply "already logged — no second box shipped".</li>
<li><strong>Presence with reference counting + debounce + audience scope:</strong> think of a lab-room door board (only visible to classmates in that lab, not broadcast on a campus-wide loudspeaker). Leaving one desk while your second laptop is still plugged in does not flip your light off, and a 2-second Wi-Fi hiccup waits briefly before erasing your name.</li>
<li><strong>WebRTC signalling over Socket.IO:</strong> Socket.IO is the receptionist who introduces the TA and student and passes business cards (SDP &amp; ICE) untouched — once introduced, the video call itself flows directly peer-to-peer (or via TURN), never through the receptionist's desk.</li>
</ul>

<p><strong>Security &amp; attacker angle:</strong> A realtime server is a long-lived stateful boundary. An attacker can (1) steal tokens from Nginx/Cloudflare access logs if accepted on <code>?token=...</code>, (2) read private room chats or initiate fake calls if room membership is only checked in the frontend, (3) crash or freeze the Node.js process with malformed tokens or multi-megabyte binary frames when <code>try/catch</code> or <code>maxHttpBufferSize</code> is missing, and (4) hijack every user session if <code>/diagnostics</code> leaks internal topology or signing secrets without authentication.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 4 — LabFlow Application</span><span class="lz-v">Room ACL chat (<code>chat:send</code>/<code>chat:message</code>/<code>room:backfill</code>), SQLite <code>UNIQUE(message_id)</code> dedupe, Redis <code>INCR</code> ordering, multi-tab debounced audience presence, 1-on-1 WebRTC signalling (dumb SDP relay + Trickle ICE + TURN), and admin-guarded <code>/diagnostics</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 — Socket.IO &amp; Cluster</span><span class="lz-v">Single default namespace <code>/</code>, rooms <code>user:&lt;id&gt;</code> &amp; <code>lab:&lt;id&gt;</code>, <code>io.use()</code> 3-source auth middleware, <code>@socket.io/redis-adapter</code> across 2 workers, and Adapter API (<code>fetchSockets</code>, <code>disconnectSockets</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 — Engine.IO &amp; Transport</span><span class="lz-v">Handshake OPEN packet <code>0{...}</code>, polling-to-WebSocket upgrade, <code>tryAllTransports: true</code> fallback behind Upgrade-stripping proxies, sticky proxy routing, heartbeat <code>pingInterval</code>/<code>pingTimeout</code>, and 64 KB <code>maxHttpBufferSize</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 — Wire &amp; Architecture Boundary</span><span class="lz-v">TCP/HTTP/WS frames (<code>0</code>, <code>40</code>, <code>42</code>, <code>44</code>), plus clear architectural borders: Yjs CRDT for collaborative lab reports (Ch. 8), raw <code>ws</code> bridge for ESP32 sensors (Ch. 9), and HTTP + <code>Idempotency-Key</code> hybrid for payments (Ch. 6).</span></div>
</div>

<h3>📋 Requirements</h3>
<p>Every requirement below lists the chapters it tests so you know exactly where to review if stuck. Functional requirements are split into <strong>Core PE (M1–M3)</strong> and <strong>Extended Production Scope (M4–M7)</strong>.</p>

<h4>Functional Requirements (FR)</h4>
<table>
<thead>
<tr><th>ID</th><th>Module &amp; Chapters</th><th>Specification (User Stories &amp; Contracts)</th></tr>
</thead>
<tbody>
<tr><td><strong>M1</strong></td><td>Auth &amp; Resilient Transport<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">Ch. 1</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-4-curl">Ch. 2</a>, <a href="/courses/socket-io/learn?lessonSlug=io-10-2-q1">Ch. 10</a>)</td><td>Extract tokens in <code>io.use()</code> strictly in priority order: (1) cookie <code>lf_token</code> &rarr; (2) header <code>Authorization: Bearer</code> &rarr; (3) <code>handshake.auth.token</code>. <strong>Reject URL query tokens.</strong> Verify HMAC-SHA256 signatures and expiry inside <code>try/catch</code> and always call <code>next()</code>. Client SDK sends tokens via dynamic <code>auth</code> callback, enables polling fallback when a proxy strips <code>Upgrade</code>, and distinguishes auth errors (logout) from transient network errors (keep session).</td></tr>
<tr><td><strong>M2</strong></td><td>Lab Chat Rooms &amp; ACL<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-3-1-room">Ch. 3</a>, <a href="/courses/socket-io/learn?lessonSlug=io-3-5-event-name">Ch. 3.5</a>, <a href="/courses/socket-io/learn?lessonSlug=io-10-3-q2">Ch. 10</a>)</td><td>Validate room names via <code>buildRoomName(prefix, id)</code> (reject <code>undefined</code>, <code>null</code>, empty, <code>NaN</code>, invalid characters). Enforce lab membership (<code>canAccessLab</code>) on <code>room:join</code>, <code>chat:send</code>, <code>room:backfill</code>, and <code>call:offer</code>. Register all <code>socket.on(...)</code> handlers synchronously before any <code>await</code> so fast post-connect emits are never dropped. Auto-rejoin permitted rooms on connect/reconnect (Pattern 1, <a href="/courses/socket-io/learn?lessonSlug=io-1-5-state">1.5</a>).</td></tr>
<tr><td><strong>M3</strong></td><td>Ack, Retry, Dedupe &amp; Backfill<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-1-3-reconnect">Ch. 1</a>, <a href="/courses/socket-io/learn?lessonSlug=io-6-2-ack-retry">Ch. 6</a>)</td><td>Client generates one UUID <code>messageId</code> before retrying <code>chat:send</code> with timeout + ack. Server enforces uniqueness in SQLite and assigns monotonic per-lab <code>seq</code> (Redis <code>INCR</code> in cluster, atomic local sequence in single-worker PE). Retried duplicates return <code>{ ok: true, duplicate: true }</code> without inserting a second row or re-broadcasting. After disconnect/reconnect, client calls <code>room:backfill</code> (<code>seq &gt; afterSeq</code>) and merges with <code>mergeLabMessages</code> without duplicates or out-of-order items.</td></tr>
<tr><td><strong>M4</strong></td><td>Flicker-Free Audience Presence<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">Ch. 1.2</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Ch. 4</a>, <a href="/courses/socket-io/learn?lessonSlug=io-10-5-cluster-bugs">Ch. 10.5</a>)</td><td>Track active sockets per <code>userId</code> across workers in Redis (multi-tab reference counting). Closing 1 of 2 tabs must emit zero <code>offline</code> events. Unexpected disconnects (<code>transport close</code> / <code>ping timeout</code>) debounce for <code>presenceDebounceMs</code> (production: 2000 ms; test: 260 ms) and cancel offline emission if the user reconnects in time. Explicit disconnects go offline immediately. Emit <code>presence:update</code> <strong>only</strong> to the user's lab rooms (audience scope) — never global <code>io.emit</code>.</td></tr>
<tr><td><strong>M5</strong></td><td>2-Worker Cluster, Redis Adapter &amp; Sticky<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">Ch. 2.3</a>, <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Ch. 5</a>)</td><td>Run 2 workers connected to local Redis via <code>@socket.io/redis-adapter</code> with separate <code>pub</code>/<code>sub</code> clients, error listeners on every Redis client, attached <strong>before</strong> <code>listen()</code>. If Redis is down at startup and fallback is allowed, mark <code>degraded: true</code> and never late-attach after accepting sockets. Implement sticky load-balancer routing (fixing round-robin polling HTTP 400). Share one <code>buildHealthSnapshot()</code> helper reading dynamic <code>io.of('/').adapter.constructor.name</code> and <code>(await io.fetchSockets()).length</code> for both <code>worker.getHealthSnapshot()</code> (tested in M5) and <code>GET /health/socket</code> (tested in M7). Implement cross-worker <code>revokeUserSessions</code> (returning disconnected count) and clean graceful shutdown.</td></tr>
<tr><td><strong>M6</strong></td><td>1-on-1 TA–Student Video Signalling<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-2-5-binary">Ch. 2.5</a>, <a href="/courses/socket-io/learn?lessonSlug=io-7-1-signalling">Ch. 7</a>)</td><td>Relay <code>call:offer</code>, <code>call:answer</code>, <code>call:ice</code>, <code>call:end</code> across 2 workers via <code>user:&lt;id&gt;</code> rooms and shared Redis call state. Check lab ACL for both caller and callee; return <code>reason: 'offline'</code> immediately via cross-worker socket lookup; detect <code>busy</code>; preserve SDP byte-for-byte (dumb relay); enforce <code>ringTimeoutMs</code> (<code>no-answer</code>); send <code>call:answered-elsewhere</code> to secondary tabs and ignore stale hang-ups; clean ghost calls (<code>peer-disconnected</code>) when the active tab drops even if another idle tab remains open. Implement FIFO Trickle ICE queue, HMAC-SHA1 ephemeral TURN credentials (STUN-only fallback if secret missing), and cap <code>maxHttpBufferSize &lt;= 64 KB</code>.</td></tr>
<tr><td><strong>M7</strong></td><td>Diagnostics Page &amp; Architecture Borders<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">Ch. 8</a>, <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">Ch. 9</a>, <a href="/courses/socket-io/learn?lessonSlug=io-10-1-cay">Ch. 10</a>, <a href="/courses/socket-io/learn?lessonSlug=io-11-1-song-qua">Ch. 11</a>)</td><td>Protect <code>GET /health/socket</code> (JSON) and <code>GET /diagnostics</code> (HTML) with constant-time <code>x-admin-token</code> verification (return <code>401</code> otherwise). Never leak <code>tokenSecret</code>, <code>adminToken</code>, or <code>turnSecret</code>. Reuse <code>buildHealthSnapshot()</code> (dynamic <code>adapterName</code> &amp; <code>clusterSockets</code>) for <code>GET /health/socket</code> and render <code>/diagnostics</code> with <code>'LabFlow Live Room'</code>, adapter name, metrics, and <code>'Q1'</code>–<code>'Q4'</code>. Implement <code>decideRealtimeChannel(feature)</code> accepting an object <code>{ kind: string }</code> (read safely via <code>const kind = (typeof feature === 'string' ? feature : String(feature?.kind || '')).toLowerCase()</code>) for the 4 feature kinds below.</td></tr>
</tbody>
</table>

<h4>Event, SDK Function &amp; HTTP Endpoint Contracts</h4>
<p>The automated test suite (<code>kiem-thu.mjs</code>) asserts exact payload field names, return types, and HTML markers. Follow these contracts strictly so you never fail a check over a naming mismatch:</p>
<table>
<thead>
<tr><th>Area</th><th>Event / Function / Endpoint</th><th>Exact Input &amp; Output Contract Verified by <code>kiem-thu.mjs</code></th></tr>
</thead>
<tbody>
<tr><td><strong>M1 Auth &amp; SDK</strong></td><td><code>createLabFlowClient(url, { getToken, ... })</code><br/><code>classifyConnectError(err, socketActive)</code></td><td>Client passes dynamic <code>auth: (cb) =&gt; cb({ token: getToken() })</code> so swapping tokens and calling <code>connect()</code> sends the new token (<code>session:ready</code> returns updated <code>userId</code>), enables <code>tryAllTransports: true</code>, and sends zero query tokens. <code>classifyConnectError</code> returns <code>{ isAuthError: boolean, shouldLogout: boolean }</code>.</td></tr>
<tr><td><strong>M2 Room Guard &amp; ACL</strong></td><td><code>buildRoomName(prefix, id)</code><br/><code>room:join</code>, <code>chat:send</code>, <code>room:backfill</code>, <code>call:offer</code></td><td><code>buildRoomName</code> allows <code>id</code> matching <code>/^[a-zA-Z0-9_-]+&#36;/</code> (permits <code>_</code> such as <code>sv_an</code>, rejects <code>:</code> such as <code>'A201:hack'</code> as well as <code>undefined</code>, <code>null</code>, empty, whitespace, <code>NaN</code>) and throws an <code>Error</code> on invalid inputs. Unauthorized lab actions return ack <code>{ ok: false, error: 'FORBIDDEN_LAB' }</code> (plus <code>messages: []</code> for <code>room:backfill</code>).</td></tr>
<tr><td><strong>M3 Chat &amp; Backfill</strong></td><td><code>chat:send</code>, <code>room:backfill</code><br/><code>sendMessageReliable(...)</code>, <code>mergeLabMessages(a, b)</code></td><td><code>chat:send</code> ack returns <code>{ ok: true, duplicate: boolean, messageId, labId, seq, senderId, text }</code>. <code>room:backfill</code> returns <code>{ ok: true, labId, messages }</code> sorted ascending by <code>seq &gt; afterSeq</code>. <code>sendMessageReliable</code> returns <code>{ ...ack, attempts, messageId }</code>. <code>mergeLabMessages</code> deduplicates by <code>messageId</code> and sorts ascending by <code>seq</code>.</td></tr>
<tr><td><strong>M4 Presence</strong></td><td><code>presence:update</code></td><td>Emits <code>{ userId, status: 'online' | 'offline', labs? }</code> to the user's lab rooms only (note: string <code>status</code>, <strong>not</strong> boolean <code>online</code> as in Chapters 1 &amp; 4 standalone demos).</td></tr>
<tr><td><strong>M5 Cluster &amp; Snapshot</strong></td><td><code>worker.getHealthSnapshot()</code><br/><code>worker.revokeUserSessions(userId)</code></td><td><code>getHealthSnapshot()</code> (shared with <code>GET /health/socket</code> via <code>buildHealthSnapshot()</code>) returns <code>{ ok, workerId, adapterName, degraded, localSockets, clusterSockets, rooms, metrics, config }</code> with dynamic <code>adapterName = io.of('/').adapter.constructor.name</code> and <code>clusterSockets = (await io.fetchSockets()).length</code>. <code>revokeUserSessions(userId)</code> returns a <code>number</code> (count of disconnected sockets across the cluster).</td></tr>
<tr><td><strong>M6 WebRTC &amp; ICE Queue</strong></td><td><code>call:offer</code>, <code>call:answer</code>, <code>call:end</code><br/><code>createIceCandidateQueue(onApply)</code></td><td><code>call:offer</code> returns <code>{ ok: false, error: 'FORBIDDEN_LAB' }</code> on ACL violation, <code>{ ok: false, reason: 'offline' | 'busy' }</code> when callee is offline/busy, or <code>{ ok: true, callId }</code>. <code>call:end</code> rejects third-party users with <code>{ ok: false, error: 'FORBIDDEN_CALL' }</code> and broadcasts <code>call:end</code> to both peer and secondary tabs. <code>createIceCandidateQueue</code> exposes <code>push(c)</code>, <code>size()</code> (<code>number</code>), and <code>markRemoteReady()</code> returning the <code>number</code> of flushed candidates.</td></tr>
<tr><td><strong>M7 Diagnostics &amp; Channel Selector</strong></td><td><code>GET /health/socket</code>, <code>GET /diagnostics</code><br/><code>decideRealtimeChannel(feature)</code></td><td>Unauthenticated requests return HTTP <code>401</code>; valid <code>x-admin-token</code> returns HTTP <code>200</code> with zero secrets. HTML <code>/diagnostics</code> MUST contain <code>'LabFlow Live Room'</code>, the current adapter name (e.g. <code>'RedisAdapter'</code>), and <code>'Q1'</code>–<code>'Q4'</code>. <code>decideRealtimeChannel(feature)</code> receives <code>{ kind: string }</code> mapping <code>'lab-chat-room'</code> &rarr; <code>'socket-io'</code>, <code>'collaborative-lab-report'</code> &rarr; <code>'yjs-crdt'</code>, <code>'esp32-sensor-telemetry'</code> &rarr; <code>'raw-ws-bridge'</code>, <code>'equipment-deposit-payment'</code> &rarr; <code>'http-hybrid'</code>.</td></tr>
</tbody>
</table>

<h4>Non-Functional Requirements &amp; Constraints (NFR)</h4>
<ul>
<li><strong>Zero external network or browser required:</strong> Everything runs locally on <strong>Node.js 22+</strong> (pure <code>.mjs</code> ES modules, <code>node:sqlite</code> built-in) plus local <code>redis-server</code> on <code>PATH</code> for M4–M7.</li>
<li><strong>Pinned ports &amp; clean teardown:</strong> Only localhost ports <code>19185–19193</code> (inside <code>19150–19199</code>). Every worker, proxy, SQLite database, timer, and temporary Redis process must terminate cleanly with zero orphan processes and total test runtime under 28 seconds.</li>
<li><strong>Deterministic verification:</strong> Acceptance test output must be 100% deterministic across repeated runs (no raw timestamps or random socket IDs breaking checks).</li>
<li><strong>Measurement honesty (Chapter 11):</strong> Any latency/size figure you quote in your report or defence must state the exact measurement condition (payload size, worker count, machine specs) per <a href="/courses/socket-io/learn?lessonSlug=io-11-1-song-qua">Lesson 11.1</a>.</li>
</ul>

<h3>⏱ Exam format</h3>
<p>You can tackle this project in <strong>two official modes</strong> — start with the timed PE exam to test your core readiness, then expand it into your portfolio/SWP391 production system:</p>
<table>
<thead>
<tr><th>Aspect</th><th>Mode A — Practical Exam (PE, 3 hours)</th><th>Mode B — Extended Capstone (1–2 weeks)</th></tr>
</thead>
<tbody>
<tr><td><strong>Time limit</strong></td><td><strong>180 minutes</strong> (strict timer, no copying solution)</td><td><strong>7–14 days</strong> (solo or SWP391 pair)</td></tr>
<tr><td><strong>Required scope</strong></td><td><strong>M1 + M2 + M3</strong> (Auth 3 sources &amp; fallback + Lab chat rooms &amp; ACL + Ack/Retry/Dedupe/Backfill)</td><td><strong>M1 through M7</strong> (add Presence, 2-Worker Redis Cluster + Sticky, WebRTC Signalling + TURN, Diagnostics + Architecture)</td></tr>
<tr><td><strong>Infrastructure</strong></td><td>Node.js 22+ only (no Redis required)</td><td>Node.js 22+ &amp; local <code>redis-server</code> (plus optional Nginx/Docker verification on your machine)</td></tr>
<tr><td><strong>Automated command</strong></td><td><code>node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe</code></td><td><code>node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs full</code> &amp; <code>probe</code></td></tr>
<tr><td><strong>Pass threshold</strong></td><td><strong>3/3 PE modules PASS (5.0/5.0)</strong> and zero auto-zero violations (equiv. 10/10 PE pass)</td><td><strong>7/7 modules PASS (10.0/10.0)</strong>, zero auto-zero violations, plus oral defence</td></tr>
<tr><td><strong>Deliverables</strong></td><td>2 edited files (<code>labflow-live-room.mjs</code>, <code>client-sdk.mjs</code>) + terminal log of <code>kiem-thu.mjs pe</code> showing <code>3/3 muc PASS | 5.0/5.0</code></td><td>2 edited files (<code>labflow-live-room.mjs</code>, <code>client-sdk.mjs</code>) + terminal logs of <code>kiem-thu.mjs full</code> (<code>7/7 muc PASS | 10.0/10.0</code>) &amp; <code>probe</code> + measurement-condition notes (machine specs, worker count, payload size per <a href="/courses/socket-io/learn?lessonSlug=io-11-1-song-qua">11.1</a>) &amp; answers to all 10 defence questions</td></tr>
<tr><td><strong>Recommended pacing</strong></td><td>0–15 min: read &amp; run baseline &middot; 15–65 min: M1 &middot; 65–115 min: M2 &middot; 115–165 min: M3 &middot; 165–180 min: re-test &amp; audit</td><td>Days 1–2: PE core (M1–M3) &middot; Days 3–4: M4 Presence &middot; Days 5–6: M5 Cluster &middot; Days 7–9: M6 Signalling &middot; Days 10–12: M7 Diagnostics, Nginx test &amp; defence prep</td></tr>
</tbody>
</table>

<h3>🧰 Starter kit</h3>
<p><strong>System requirements:</strong> <strong>Node.js 22+</strong> (built-in <code>node:sqlite</code>; on Node 22.5–22.12 pass <code>--experimental-sqlite</code>, on Node 22.13+ and 26+ it runs with no flag). For <strong>Mode A (PE 3-hour exam, M1–M3)</strong> you do <em>not</em> need Redis installed. For <strong>Mode B (Extended, M4–M7)</strong> you also need local <code>redis-server</code> on <code>PATH</code> (macOS: <code>brew install redis</code>, Windows: WSL2 Ubuntu <code>sudo apt install redis-server</code>). All expected outputs in this guide were captured on the authoring machine (macOS arm64, Node v26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3, <code>@socket.io/redis-adapter</code> 8.3.0, <code>ioredis</code> 5.11.1, <code>redis-server</code> 8.2.2) — your machine may differ in execution speed, while every pass/fail check line is 100% deterministic.</p>

<pre><code class="language-bash"># 1) Create an empty project directory, initialize ESM packages, and create the exact folder tree:
mkdir -p cong-cu chay/io-du-an-cuoi-khoa/khoi-dau
npm init -y &amp;&amp; npm pkg set type=module
npm i socket.io@4.8.3 socket.io-client@4.8.3 @socket.io/redis-adapter@8.3.0 ioredis@5.11.1

# 2) Environment check — Mode A (PE 3-hour exam, no Redis required):
node -v

# 3) Environment check — Mode B (Extended M4–M7, requires local redis-server):
redis-server --version

# Required 5-file starter layout (save each file below to its exact path):
# ./
# ├── cong-cu/
# │   └── redis-tam.mjs                       # Read-only ephemeral Redis helper imported by kiem-thu.mjs (DO NOT EDIT)
# └── chay/io-du-an-cuoi-khoa/khoi-dau/
#     ├── du-lieu-mau.mjs                     # Read-only users, labs, ACL &amp; HMAC-SHA256 token helpers (DO NOT EDIT)
#     ├── kiem-thu.mjs                        # Read-only automated test suite: pe | full | probe (DO NOT EDIT)
#     ├── labflow-live-room.mjs               # Broken server + balancer + TURN + SQLite store (EDIT THIS FILE)
#     └── client-sdk.mjs                      # Broken client SDK: auth, retry, merge, Trickle ICE queue (EDIT THIS FILE)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>./</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete io-du-an-cuoi-khoa starter kit (4 starter files + 1 shared helper)
# Run this inside the ./ folder you created above
mkdir -p chay/io-du-an-cuoi-khoa/khoi-dau cong-cu

cat &gt; cong-cu/redis-tam.mjs &lt;&lt;'EOF'
// cong-cu/redis-tam.mjs — bật một redis-server TẠM (chỉ 127.0.0.1, không lưu đĩa) cho demo, tắt khi xong.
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
    if (ok === 'EPERM') { p.kill(); throw new Error('Kết nối 127.0.0.1 bị SANDBOX chặn (EPERM) — đây không phải lỗi của demo; phải chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}
EOF

cat &gt; chay/io-du-an-cuoi-khoa/khoi-dau/client-sdk.mjs &lt;&lt;'EOF'
// chay/io-du-an-cuoi-khoa/khoi-dau/client-sdk.mjs
// KHUNG KHỞI ĐẦU — Client SDK cho LabFlow Live Room (chạy trong Node với socket.io-client 4.8.3)
import crypto from 'node:crypto';
import { io as createClient } from 'socket.io-client';

/**
 * TODO 1b: Xây dựng tuỳ chọn kết nối resilient:
 * - Gửi token qua auth dạng hàm (để tự lấy token mới nhất khi reconnect)
 * - Không truyền token qua URL query
 * - Cho phép lùi về polling nếu proxy chặn WebSocket Upgrade
 */
export function createLabFlowClient(url, { getToken, extraHeaders, transports = ['websocket', 'polling'] } = {}) {
  return createClient(url, {
    transports,
    query: { token: typeof getToken === 'function' ? getToken() : '' }, // Lỗi cấy sẵn: đưa token vào query string
    extraHeaders,
    reconnection: true,
    reconnectionDelay: 60,
    reconnectionDelayMax: 150,
    timeout: 1500,
  });
}

/**
 * TODO 1c: Phân biệt lỗi xác thực (nên logout / dừng nối lại) với lỗi mạng (giữ phiên chờ nối lại).
 */
export function classifyConnectError(err, socketActive) {
  return { isAuthError: true, shouldLogout: true }; // Lỗi cấy sẵn: lỗi mạng cũng gọi logout!
}

/**
 * TODO 3b: Gửi tin nhắn có ack + timeout + retry nhưng GIỮ NGUYÊN 1 messageId xuyên suốt các lần thử.
 */
export async function sendMessageReliable(socket, { labId, text }, { timeoutMs = 250, maxAttempts = 3 } = {}) {
  let lastError = null;
  for (let attempt = 1; attempt &lt;= maxAttempts; attempt += 1) {
    // Lỗi cấy sẵn: tạo messageId MỚI ở mỗi vòng retry -&gt; gây trùng tin!
    const messageId = crypto.randomUUID();
    try {
      const ack = await socket.timeout(timeoutMs).emitWithAck('chat:send', { messageId, labId, text });
      return { ...ack, attempts: attempt, messageId };
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('SEND_FAILED');
}

/**
 * TODO 3c: Gộp tin nhắn từ realtime và room:backfill mà không bị trùng và luôn đúng thứ tự seq tăng dần.
 */
export function mergeLabMessages(existing, incoming) {
  return [...existing, ...incoming]; // Lỗi cấy sẵn: không khử trùng theo messageId và không sắp theo seq
}

/**
 * TODO 6c: Hàng đợi Trickle ICE giữ ứng viên đến sớm trước khi có remoteDescription rồi xả theo FIFO.
 */
export function createIceCandidateQueue(onApply) {
  let hasRemote = false;
  return {
    push(candidate) {
      // Lỗi cấy sẵn: vứt bỏ ứng viên đến sớm khi chưa có remoteDescription!
      if (hasRemote) onApply(candidate);
    },
    markRemoteReady() {
      hasRemote = true;
      return 0;
    },
    size() {
      return 0;
    },
  };
}
EOF

cat &gt; chay/io-du-an-cuoi-khoa/khoi-dau/du-lieu-mau.mjs &lt;&lt;'EOF'
// chay/io-du-an-cuoi-khoa/khoi-dau/du-lieu-mau.mjs
// Dữ liệu mẫu cố định cho dự án cuối khoá: LabFlow Live Room.
// Không sửa tệp này khi làm bài — bộ kiểm thử nghiệm thu dựa trên đúng danh sách user &amp; phòng lab này.
import crypto from 'node:crypto';

export const DEMO_TOKEN_SECRET = 'labflow-dev-signing-secret-do-not-leak';
export const DEMO_ADMIN_TOKEN = 'labflow-ops-admin-token-2026';
export const DEMO_TURN_SECRET = 'labflow-coturn-shared-secret-2026';

export const USERS = {
  sv_an: {
    userId: 'sv_an',
    name: 'An (Sinh vien K19)',
    role: 'student',
    labs: ['A201'],
  },
  sv_binh: {
    userId: 'sv_binh',
    name: 'Binh (Sinh vien K19)',
    role: 'student',
    labs: ['A201', 'B104'],
  },
  sv_cuong: {
    userId: 'sv_cuong',
    name: 'Cuong (Sinh vien K19)',
    role: 'student',
    labs: ['B104'],
  },
  ta_minh: {
    userId: 'ta_minh',
    name: 'Minh (Tro giang Lab)',
    role: 'ta',
    labs: ['A201', 'B104'],
  },
};

export const LABS = {
  A201: { labId: 'A201', title: 'Lab Nhung &amp; IoT (A201)' },
  B104: { labId: 'B104', title: 'Lab Mang &amp; He thong (B104)' },
};

export function canAccessLab(userId, labId) {
  const u = USERS[userId];
  return Boolean(u &amp;&amp; typeof labId === 'string' &amp;&amp; u.labs.includes(labId));
}

export function getUserLabs(userId) {
  return USERS[userId]?.labs ? [...USERS[userId].labs] : [];
}

/**
 * Ký token gọn dạng "&lt;base64url(payload)&gt;.&lt;base64url(HMAC-SHA256)&gt;" để chạy thuần Node không cần thư viện ngoài.
 * Ở production (cuongthai.com / SWP391), bạn dùng JWT chuẩn hoặc session cookie HttpOnly — cơ chế xác thực chữ ký là y hệt.
 */
export function signLabToken(payload, secret = DEMO_TOKEN_SECRET, ttlSec = 3600) {
  const nowSec = Math.floor(Date.now() / 1000);
  const body = {
    sub: payload.userId,
    role: payload.role,
    exp: payload.exp ?? nowSec + ttlSec,
  };
  const encoded = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return &#96;&#36;{encoded}.&#36;{sig}&#96;;
}

/**
 * Xác thực chữ ký HMAC-SHA256 bằng so sánh hằng thời gian và kiểm hạn exp.
 * Trả về { userId, role, exp } hoặc ném Error với mã rõ ràng.
 */
export function verifyLabToken(rawToken, secret = DEMO_TOKEN_SECRET) {
  if (typeof rawToken !== 'string' || !rawToken.includes('.')) {
    throw new Error('AUTH_INVALID_FORMAT');
  }
  const parts = rawToken.split('.');
  if (parts.length !== 2) throw new Error('AUTH_INVALID_FORMAT');
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new Error('AUTH_BAD_SIGNATURE');
  }
  const body = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  if (!body || typeof body.sub !== 'string' || !USERS[body.sub]) {
    throw new Error('AUTH_UNKNOWN_USER');
  }
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof body.exp !== 'number' || body.exp &lt;= nowSec) {
    throw new Error('AUTH_EXPIRED');
  }
  return { userId: body.sub, role: USERS[body.sub].role, exp: body.exp };
}

export function sha256Short(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex').slice(0, 12);
}
EOF

cat &gt; chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs
// Bộ kiểm thử nghiệm thu dự án cuối khoá: LabFlow Live Room
// Cách chạy:
//   node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe     # Thể thức PE 3 giờ (Mục 1–3, không cần Redis)
//   node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs full   # Bản đầy đủ 1–2 tuần (Mục 1–7, dùng Redis tạm)
//   node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs probe  # Chẩn đoán HTTP handshake + /health/socket + /diagnostics
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { io as rawClient } from 'socket.io-client';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import {
  DEMO_ADMIN_TOKEN,
  DEMO_TOKEN_SECRET,
  DEMO_TURN_SECRET,
  USERS,
  sha256Short,
  signLabToken,
} from './du-lieu-mau.mjs';
import {
  buildRoomName,
  createLabFlowWorker,
  createStickyBalancer,
  decideRealtimeChannel,
  extractAuthToken,
  generateTurnCredentials,
} from './labflow-live-room.mjs';
import {
  classifyConnectError,
  createIceCandidateQueue,
  createLabFlowClient,
  mergeLabMessages,
  sendMessageReliable,
} from './client-sdk.mjs';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu vuot qua 28 giay -&gt; thoat bat buoc');
  process.exit(1);
}, 28000);
HARD_TIMEOUT.unref();

const delay = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function waitForEvent(emitter, event, timeoutMs = 1500) {
  return new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; {
      emitter.off(event, onEv);
      reject(new Error(&#96;timeout(&#36;{event})&#96;));
    }, timeoutMs);
    function onEv(...args) {
      clearTimeout(t);
      resolve(args[0]);
    }
    emitter.once(event, onEv);
  });
}

async function connectSocket(socket, timeoutMs = 1800) {
  if (socket.connected) return true;
  return new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; {
      cleanup();
      reject(new Error('CONNECT_TIMEOUT'));
    }, timeoutMs);
    const onOk = () =&gt; {
      cleanup();
      resolve(true);
    };
    const onErr = (err) =&gt; {
      cleanup();
      reject(err);
    };
    const cleanup = () =&gt; {
      clearTimeout(t);
      socket.off('connect', onOk);
      socket.off('connect_error', onErr);
    };
    socket.once('connect', onOk);
    socket.once('connect_error', onErr);
  });
}

function makeTempDb(tag) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), &#96;labflow-capstone-&#36;{tag}-&#96;));
  return {
    dir,
    dbPath: path.join(dir, 'labflow.sqlite'),
    cleanup() {
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

// Proxy gỡ header Upgrade (mô phỏng campus/corporate proxy chặn WebSocket)
async function startUpgradeStripProxy(listenPort, targetPort) {
  const server = http.createServer((req, res) =&gt; {
    const headers = { ...req.headers };
    delete headers.upgrade;
    const proxyReq = http.request(
      { host: '127.0.0.1', port: targetPort, method: req.method, path: req.url, headers },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) res.writeHead(502);
      res.end('BAD_GATEWAY');
    });
    req.pipe(proxyReq);
  });
  server.on('upgrade', (_req, socket) =&gt; {
    socket.write('HTTP/1.1 400 Bad Request&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
    socket.destroy();
  });
  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));
  return {
    close: () =&gt; {
      server.closeAllConnections?.();
      return new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

// Proxy TCP cho phép cắt đột ngột kết nối để mô phỏng rớt mạng (transport close)
async function startCuttableTcpProxy(listenPort, targetPort) {
  const sockets = new Set();
  const server = net.createServer((clientSock) =&gt; {
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(clientSock);
    sockets.add(upstream);
    clientSock.pipe(upstream);
    upstream.pipe(clientSock);
    const clean = () =&gt; {
      sockets.delete(clientSock);
      sockets.delete(upstream);
    };
    clientSock.on('error', () =&gt; upstream.destroy());
    upstream.on('error', () =&gt; clientSock.destroy());
    clientSock.on('close', clean);
    upstream.on('close', clean);
  });
  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));
  return {
    cutAll() {
      for (const s of [...sockets]) s.destroy();
      sockets.clear();
    },
    close() {
      for (const s of [...sockets]) s.destroy();
      sockets.clear();
      return new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

// Proxy HTTP cân bằng tải polling cho 2 worker (dùng createStickyBalancer)
async function startBalancingProxy(listenPort, targets, mode) {
  const pickTarget = createStickyBalancer(targets, mode);
  const server = http.createServer((req, res) =&gt; {
    const targetPort = pickTarget(req);
    const proxyReq = http.request(
      { host: '127.0.0.1', port: targetPort, method: req.method, path: req.url, headers: req.headers },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) res.writeHead(502);
      res.end('BAD_GATEWAY');
    });
    req.pipe(proxyReq);
  });
  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));
  return {
    close: () =&gt; {
      server.closeAllConnections?.();
      return new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

function httpGet(port, urlPath, headers = {}) {
  return new Promise((resolve, reject) =&gt; {
    const req = http.request({ host: '127.0.0.1', port, method: 'GET', path: urlPath, headers }, (res) =&gt; {
      let body = '';
      res.on('data', (d) =&gt; (body += d));
      res.on('end', () =&gt; resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

// ===========================================================================
// MỤC 1 (PE — 1.5 đ): Xác thực 3 nguồn, cấm query, try/catch, Upgrade fallback
// ===========================================================================
async function testSection1AuthAndTransport() {
  const tmp = makeTempDb('m1');
  const worker = await createLabFlowWorker({
    workerId: 'worker-pe',
    port: 19186,
    dbPath: tmp.dbPath,
    presenceDebounceMs: 250,
  });
  const stripProxy = await startUpgradeStripProxy(19189, 19186);
  const clients = [];

  try {
    const tokAn = signLabToken(USERS.sv_an);
    const tokBinh = signLabToken(USERS.sv_binh);
    const tokExpired = signLabToken({ ...USERS.sv_an, exp: Math.floor(Date.now() / 1000) - 60 });

    // 1a. Kiểm extractAuthToken: ưu tiên cookie &gt; bearer &gt; auth, cấm query
    const exCookie = extractAuthToken({ headers: { cookie: &#96;other=1; lf_token=&#36;{tokAn}&#96; }, auth: { token: tokBinh } });
    const exBearer = extractAuthToken({ headers: { authorization: &#96;Bearer &#36;{tokBinh}&#96; }, auth: { token: tokAn } });
    const exAuth = extractAuthToken({ headers: {}, auth: { token: tokAn } });
    const exQuery = extractAuthToken({ headers: {}, auth: {}, query: { token: tokAn } });
    const extractOk = exCookie === tokAn &amp;&amp; exBearer === tokBinh &amp;&amp; exAuth === tokAn &amp;&amp; !exQuery;

    // 1b. Kết nối thật bằng cả 3 nguồn hợp lệ + từ chối query + từ chối token hỏng/hết hạn (không crash)
    const tryConnect = async (opts) =&gt; {
      const c = rawClient('http://127.0.0.1:19186', {
        reconnection: false,
        timeout: 1000,
        transports: ['polling'],
        ...opts,
      });
      clients.push(c);
      try {
        await connectSocket(c, 1200);
        return { ok: true, active: c.active };
      } catch (err) {
        return { ok: false, active: c.active, message: err?.message || 'ERR' };
      }
    };

    const rCookie = await tryConnect({ extraHeaders: { cookie: &#96;lf_token=&#36;{tokAn}&#96; } });
    const rBearer = await tryConnect({ extraHeaders: { authorization: &#96;Bearer &#36;{tokBinh}&#96; } });
    const rAuth = await tryConnect({ auth: { token: tokAn } });
    const rQuery = await tryConnect({ query: { token: tokAn } });
    const rExpired = await tryConnect({ auth: { token: tokExpired } });
    const rMalformed = await tryConnect({ auth: { token: 'khong-hop-le' } });

    const authSourcesOk = rCookie.ok &amp;&amp; rBearer.ok &amp;&amp; rAuth.ok;
    const rejectBadOk = !rQuery.ok &amp;&amp; !rExpired.ok &amp;&amp; !rMalformed.ok &amp;&amp; !rExpired.active &amp;&amp; !rMalformed.active;

    // 1c. Client SDK: không dùng query, tự lùi về polling sau proxy gỡ Upgrade,
    //     đọc token mới qua auth callback khi reconnect, và phân biệt lỗi mạng vs auth
    let currentTok = tokAn;
    const sdkClient = createLabFlowClient('http://127.0.0.1:19189', {
      getToken: () =&gt; currentTok,
      transports: ['websocket', 'polling'],
    });
    clients.push(sdkClient);
    let fallbackOk = false;
    let transportUsed = 'none';
    let tokenRefreshOk = false;
    try {
      const firstReadyP = waitForEvent(sdkClient, 'session:ready', 1800).catch(() =&gt; null);
      await connectSocket(sdkClient, 1800);
      const firstReady = await firstReadyP;
      transportUsed = sdkClient.io.engine?.transport?.name || 'unknown';
      fallbackOk = transportUsed === 'polling' &amp;&amp; firstReady?.userId === 'sv_an';

      // Đổi token sang sv_binh rồi ngắt và nối lại -&gt; auth dạng hàm phải gửi token mới
      currentTok = tokBinh;
      sdkClient.disconnect();
      await delay(50);
      const secondReadyP = waitForEvent(sdkClient, 'session:ready', 1800).catch(() =&gt; null);
      sdkClient.connect();
      await connectSocket(sdkClient, 1800);
      const secondReady = await secondReadyP;
      tokenRefreshOk = secondReady?.userId === 'sv_binh';
    } catch {
      fallbackOk = false;
      tokenRefreshOk = false;
    }

    const clsAuth = classifyConnectError(new Error('AUTH_EXPIRED'), false);
    const clsNet = classifyConnectError(new Error('xhr poll error'), true);
    const classifyOk = clsAuth.isAuthError === true &amp;&amp; clsAuth.shouldLogout === true &amp;&amp; clsNet.isAuthError === false &amp;&amp; clsNet.shouldLogout === false;

    const pass = extractOk &amp;&amp; authSourcesOk &amp;&amp; rejectBadOk &amp;&amp; fallbackOk &amp;&amp; tokenRefreshOk &amp;&amp; classifyOk;
    return {
      id: 'M1',
      title: 'Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;extract3=&#36;{extractOk} | sources(cookie=&#36;{rCookie.ok},bearer=&#36;{rBearer.ok},auth=&#36;{rAuth.ok}) | reject(query=&#36;{!rQuery.ok},exp=&#36;{!rExpired.ok},bad=&#36;{!rMalformed.ok}) | proxyFallback=&#36;{fallbackOk}(&#36;{transportUsed}) | authRefresh=&#36;{tokenRefreshOk} | errClassify=&#36;{classifyOk}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await stripProxy.close();
    await worker.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 2 (PE — 1.5 đ): Phòng chat theo phòng lab, phân quyền &amp; chặn room:undefined
// ===========================================================================
async function testSection2RoomsAndAcl() {
  const tmp = makeTempDb('m2');
  const worker = await createLabFlowWorker({
    workerId: 'worker-pe',
    port: 19186,
    dbPath: tmp.dbPath,
  });
  const clients = [];

  try {
    // 2a. buildRoomName chặn undefined / null / rỗng / NaN
    let guardCount = 0;
    for (const bad of [undefined, null, '', '   ', NaN, 'A201:hack']) {
      try {
        buildRoomName('lab', bad);
      } catch {
        guardCount += 1;
      }
    }
    const roomGuardOk = guardCount === 6 &amp;&amp; buildRoomName('lab', 'A201') === 'lab:A201';

    // 2b. Kết nối An (A201), Bình (A201, B104), Cường (chỉ B104)
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    const cCuong = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    clients.push(cAn, cBinh, cCuong);

    const readyAnP = waitForEvent(cAn, 'session:ready');
    const readyBinhP = waitForEvent(cBinh, 'session:ready');
    const readyCuongP = waitForEvent(cCuong, 'session:ready');
    await Promise.all([connectSocket(cAn), connectSocket(cBinh), connectSocket(cCuong)]);
    await Promise.all([readyAnP, readyBinhP, readyCuongP]);

    // Cường cố join và gửi vào phòng A201 -&gt; phải bị chặn FORBIDDEN_LAB
    const cuongJoinA201 = await cCuong.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    const cuongSendA201 = await cCuong
      .timeout(1000)
      .emitWithAck('chat:send', { messageId: crypto.randomUUID(), labId: 'A201', text: 'len-vao-A201' });

    const cuongBlockedOk = cuongJoinA201?.ok === false &amp;&amp; cuongSendA201?.ok === false;

    // An gửi tin vào A201: An và Bình nhận được, Cường nhận 0 tin
    const binhMsgs = [];
    const cuongMsgs = [];
    cBinh.on('chat:message', (m) =&gt; binhMsgs.push(m));
    cCuong.on('chat:message', (m) =&gt; cuongMsgs.push(m));

    await cAn.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    await cBinh.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    const anAck = await cAn
      .timeout(1000)
      .emitWithAck('chat:send', { messageId: crypto.randomUUID(), labId: 'A201', text: 'Chao phong A201' });
    await delay(100);

    const routingOk = anAck?.ok === true &amp;&amp; binhMsgs.length === 1 &amp;&amp; binhMsgs[0].text === 'Chao phong A201' &amp;&amp; cuongMsgs.length === 0;

    // Test race condition: gửi room:join ngay sau khi connect không chờ session:ready
    const cFast = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    clients.push(cFast);
    await connectSocket(cFast);
    let fastJoinOk = false;
    try {
      const rFast = await cFast.timeout(250).emitWithAck('room:join', { labId: 'A201' });
      fastJoinOk = rFast?.ok === true;
    } catch {
      fastJoinOk = false;
    }

    const pass = roomGuardOk &amp;&amp; cuongBlockedOk &amp;&amp; routingOk &amp;&amp; fastJoinOk;
    return {
      id: 'M2',
      title: 'Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;roomGuard=&#36;{guardCount}/6 | cuongBlocked(join=&#36;{!cuongJoinA201?.ok},send=&#36;{!cuongSendA201?.ok}) | delivery(binh=&#36;{binhMsgs.length},cuong=&#36;{cuongMsgs.length}) | syncHandler=&#36;{fastJoinOk}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await worker.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 3 (PE — 2.0 đ): Ack + Retry UUID + Khử trùng SQLite + Backfill khi reconnect
// ===========================================================================
async function testSection3AckDedupeBackfill() {
  const tmp = makeTempDb('m3');
  const worker = await createLabFlowWorker({
    workerId: 'worker-pe',
    port: 19186,
    dbPath: tmp.dbPath,
    simulateDropAckOnce: true, // Cố ý đánh rơi ack lần đầu dù đã lưu DB
  });
  const tcpProxy = await startCuttableTcpProxy(19192, 19186);
  const clients = [];

  try {
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19192', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    clients.push(cAn, cBinh);

    await Promise.all([connectSocket(cAn), connectSocket(cBinh)]);
    await delay(50);
    await cAn.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    await cBinh.timeout(1000).emitWithAck('room:join', { labId: 'A201' });

    let binhTimeline = [];
    cBinh.on('chat:message', (m) =&gt; {
      binhTimeline = mergeLabMessages(binhTimeline, [m]);
    });

    // 3a. Gửi tin 1: ack đầu bị rơi -&gt; client retry với CÙNG messageId -&gt; server trả duplicate=true, DB chỉ có 1 dòng, Bình nhận 1 lần
    const r1 = await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin so 1 (mat ack lan dau)' }, { timeoutMs: 180, maxAttempts: 3 });
    await delay(120);
    const dbCountAfter1 = worker.store.countInLab('A201');
    const dedupeOk =
      r1.ok === true &amp;&amp;
      r1.attempts === 2 &amp;&amp;
      r1.duplicate === true &amp;&amp;
      dbCountAfter1 === 1 &amp;&amp;
      binhTimeline.length === 1;

    // 3b. Cắt TCP của Bình -&gt; trong lúc Bình mất mạng, An gửi tin 2 và tin 3 -&gt; Bình nối lại và gọi room:backfill
    const lastSeqBeforeCut = binhTimeline[binhTimeline.length - 1]?.seq || 0;
    const binhDisconnected = waitForEvent(cBinh, 'disconnect', 1500);
    tcpProxy.cutAll();
    await binhDisconnected;

    const r2 = await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin so 2 (luc Binh mat mang)' });
    const r3 = await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin so 3 (luc Binh mat mang)' });

    await connectSocket(cBinh, 2000);
    await delay(50);
    const bf = await cBinh.timeout(1000).emitWithAck('room:backfill', { labId: 'A201', afterSeq: lastSeqBeforeCut });
    if (bf?.ok &amp;&amp; Array.isArray(bf.messages)) {
      binhTimeline = mergeLabMessages(binhTimeline, bf.messages);
    }

    // Kiểm tra Cường không được gọi room:backfill của A201
    const cCuong = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    clients.push(cCuong);
    await connectSocket(cCuong);
    const cuongBf = await cCuong.timeout(1000).emitWithAck('room:backfill', { labId: 'A201', afterSeq: 0 });

    // Kiểm tra mergeLabMessages chống trùng &amp; sắp theo seq
    const mergedDup = mergeLabMessages(binhTimeline, [binhTimeline[0]]);
    const seqs = binhTimeline.map((m) =&gt; m.seq);
    const backfillOk =
      r2.ok &amp;&amp;
      r3.ok &amp;&amp;
      bf?.ok === true &amp;&amp;
      bf.messages.length === 2 &amp;&amp;
      seqs.join(',') === '1,2,3' &amp;&amp;
      mergedDup.length === 3 &amp;&amp;
      cuongBf?.ok === false;

    const pass = dedupeOk &amp;&amp; backfillOk;
    return {
      id: 'M3',
      title: 'Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)',
      maxScore: 2.0,
      score: pass ? 2.0 : 0,
      pass,
      line: &#96;retry(attempts=&#36;{r1.attempts},dup=&#36;{Boolean(r1.duplicate)},dbRows=&#36;{dbCountAfter1}) | backfill(missed=&#36;{bf?.messages?.length ?? 0},seqs=[&#36;{seqs.join(',')}],cuongBlocked=&#36;{cuongBf?.ok === false})&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await tcpProxy.close();
    await worker.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 4 (Mở rộng — 1.5 đ): Presence đa tab Redis, debounce không nháy, không O(N²)
// ===========================================================================
async function testSection4Presence(redisUrl) {
  const tmp = makeTempDb('m4');
  const w1 = await createLabFlowWorker({
    workerId: 'worker-1',
    port: 19186,
    dbPath: tmp.dbPath,
    redisUrl,
    presenceDebounceMs: 260,
  });
  const w2 = await createLabFlowWorker({
    workerId: 'worker-2',
    port: 19187,
    dbPath: tmp.dbPath,
    redisUrl,
    presenceDebounceMs: 260,
  });
  const tcpProxy = await startCuttableTcpProxy(19193, 19186);
  const clients = [];

  try {
    // Bình (A201, B104) và Cường (chỉ B104) lắng nghe presence
    const cBinh = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    const cCuong = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    clients.push(cBinh, cCuong);
    await Promise.all([connectSocket(cBinh), connectSocket(cCuong)]);
    await delay(80);

    const binhEvents = [];
    const cuongEvents = [];
    cBinh.on('presence:update', (e) =&gt; {
      if (e.userId === 'sv_an') binhEvents.push(e.status);
    });
    cCuong.on('presence:update', (e) =&gt; {
      if (e.userId === 'sv_an') cuongEvents.push(e.status);
    });

    // An mở Tab 1 (Worker 1 qua proxy) và Tab 2 (Worker 2)
    const anTab1 = createLabFlowClient('http://127.0.0.1:19193', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const anTab2 = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    clients.push(anTab1, anTab2);
    await connectSocket(anTab1);
    await delay(100);
    await connectSocket(anTab2);
    await delay(100);

    // Đóng Tab 2 (ở Worker 2) trong khi Tab 1 (ở Worker 1) vẫn mở -&gt; KHÔNG được phát offline
    anTab2.disconnect();
    await delay(350);
    const multiTabNoFlicker = binhEvents.join(',') === 'online';

    // Cắt mạng Tab 1 đột ngột (transport close) -&gt; Tab 1 tự nối lại trong &lt; 260 ms -&gt; debounce chặn nháy offline!
    const cutDone = waitForEvent(anTab1, 'disconnect', 1200);
    tcpProxy.cutAll();
    await cutDone;
    await connectSocket(anTab1, 1500);
    await delay(320);
    const debounceNoFlicker = binhEvents.join(',') === 'online';

    // An chủ động ngắt (disconnect hẳn) -&gt; phát offline sau (hoặc ngay lập tức)
    anTab1.io.opts.reconnection = false;
    anTab1.disconnect();
    await delay(350);
    const finalOfflineOk = binhEvents.join(',') === 'online,offline';

    // Cường (chỉ thuộc B104, không thuộc A201) KHÔNG được nhận bất kỳ sự kiện presence nào của An (chống O(N²))
    const audienceScopedOk = cuongEvents.length === 0;

    const pass = multiTabNoFlicker &amp;&amp; debounceNoFlicker &amp;&amp; finalOfflineOk &amp;&amp; audienceScopedOk;
    return {
      id: 'M4',
      title: 'Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;binhSawAn=[&#36;{binhEvents.join(',')}] | cuongSawAn=&#36;{cuongEvents.length} | multiTab=&#36;{multiTabNoFlicker} | debounce=&#36;{debounceNoFlicker}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await tcpProxy.close();
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 5 (Mở rộng — 1.5 đ): Cụm 2 worker + Redis Adapter + Sticky + Adapter API + No Late Attach
// ===========================================================================
async function testSection5ClusterAndSticky(redisUrl) {
  const tmp = makeTempDb('m5');
  const w1 = await createLabFlowWorker({ workerId: 'worker-1', port: 19186, dbPath: tmp.dbPath, redisUrl });
  const w2 = await createLabFlowWorker({ workerId: 'worker-2', port: 19187, dbPath: tmp.dbPath, redisUrl });
  const rrProxy = await startBalancingProxy(19188, [19186, 19187], 'round-robin');
  const clients = [];

  try {
    // 5a. Broadcast xuyên 2 worker + thứ tự seq thống nhất qua Redis INCR
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    clients.push(cAn, cBinh);
    await Promise.all([connectSocket(cAn), connectSocket(cBinh)]);
    await delay(50);

    const binhReceived = [];
    cBinh.on('chat:message', (m) =&gt; binhReceived.push(m));
    await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin tu worker-1 sang worker-2' });
    await delay(150);

    const h1 = await w1.getHealthSnapshot();
    const crossWorkerOk = h1.adapterName === 'RedisAdapter' &amp;&amp; binhReceived.length === 1;

    // 5b. Adapter API xuyên worker: clusterSockets = 2 &amp; revokeUserSessions đá Bình ở Worker 2 từ lệnh gọi trên Worker 1
    const clusterCountOk = h1.clusterSockets === 2 &amp;&amp; h1.localSockets === 1;
    const binhDiscP = waitForEvent(cBinh, 'disconnect', 1200);
    const kicked = await w1.revokeUserSessions('sv_binh');
    let kickReason = 'none';
    try {
      kickReason = await binhDiscP;
    } catch {
      kickReason = 'timeout';
    }
    const revokeOk = kicked &gt;= 1 &amp;&amp; kickReason === 'io server disconnect' &amp;&amp; cBinh.active === false;

    // 5c. Sticky proxy chống HTTP 400 "Session ID unknown" cho polling client
    let rrFails = 0;
    for (let i = 0; i &lt; 4; i += 1) {
      const c = rawClient('http://127.0.0.1:19188', {
        transports: ['polling'],
        reconnection: false,
        timeout: 800,
        auth: { token: signLabToken(USERS.sv_an) },
      });
      clients.push(c);
      try {
        await connectSocket(c, 900);
      } catch {
        rrFails += 1;
      }
      c.disconnect();
    }
    await rrProxy.close();

    const stickyProxy = await startBalancingProxy(19188, [19186, 19187], 'sticky');
    let stickyOkCount = 0;
    try {
      for (let i = 0; i &lt; 4; i += 1) {
        const c = rawClient('http://127.0.0.1:19188', {
          transports: ['polling'],
          reconnection: false,
          timeout: 1200,
          auth: { token: signLabToken(USERS.sv_an) },
          extraHeaders: { 'x-client-ip': &#96;10.0.0.&#36;{i + 1}&#96; },
        });
        clients.push(c);
        try {
          await connectSocket(c, 1200);
          stickyOkCount += 1;
        } catch {
          // fail
        }
        c.disconnect();
      }
    } finally {
      await stickyProxy.close();
    }
    const stickyOk = rrFails &gt; 0 &amp;&amp; stickyOkCount === 4;

    // 5d. Không gắn muộn khi Redis tắt lúc khởi động (degraded=true, giữ fallback Adapter ổn định)
    const wDegraded = await createLabFlowWorker({
      workerId: 'worker-degraded',
      port: 19190,
      dbPath: tmp.dbPath,
      redisUrl: 'redis://127.0.0.1:19198', // cổng không có Redis
      requireRedis: false,
    });
    const hDeg = await wDegraded.getHealthSnapshot();
    await wDegraded.close();
    const fallbackSafeOk = hDeg.degraded === true &amp;&amp; hDeg.adapterName === 'Adapter';

    const pass = crossWorkerOk &amp;&amp; clusterCountOk &amp;&amp; revokeOk &amp;&amp; stickyOk &amp;&amp; fallbackSafeOk;
    return {
      id: 'M5',
      title: 'Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;adapter=&#36;{h1.adapterName} | crossMsg=&#36;{binhReceived.length} | sockets(local=&#36;{h1.localSockets},cluster=&#36;{h1.clusterSockets}) | revoke=&#36;{revokeOk}(&#36;{kickReason}) | sticky(rrFail=&#36;{rrFails}/4,sticky=&#36;{stickyOkCount}/4) | degradedSafe=&#36;{fallbackSafeOk}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await rrProxy.close().catch(() =&gt; {});
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 6 (Mở rộng — 1.0 đ): Signalling gọi video 1-1 Trợ giảng–Sinh viên + TURN + maxHttpBufferSize
// ===========================================================================
async function testSection6WebRtcSignalling(redisUrl) {
  const tmp = makeTempDb('m6');
  const w1 = await createLabFlowWorker({
    workerId: 'worker-1',
    port: 19186,
    dbPath: tmp.dbPath,
    redisUrl,
    ringTimeoutMs: 280,
  });
  const w2 = await createLabFlowWorker({
    workerId: 'worker-2',
    port: 19187,
    dbPath: tmp.dbPath,
    redisUrl,
    ringTimeoutMs: 280,
  });
  const clients = [];

  try {
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cCuong = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    const taTab1 = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.ta_minh) });
    const taTab2 = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.ta_minh) });
    clients.push(cAn, cCuong, taTab1, taTab2);

    await Promise.all([connectSocket(cAn), connectSocket(cCuong), connectSocket(taTab1), connectSocket(taTab2)]);
    await delay(50);

    // 6a. Chặn người ngoài phòng lab (Cường không ở A201) gọi trong A201 + báo offline khi gọi người không online (Bình)
    const badAclCall = await cCuong.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-acl',
      labId: 'A201',
      toUserId: 'ta_minh',
      sdp: 'v=0&#92;r&#92;nm=video 9 RTP/SAVPF 96&#92;r&#92;na=rtpmap:96 VP8/90000&#92;r&#92;n',
    });
    const offlineCall = await cAn.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-off',
      labId: 'A201',
      toUserId: 'sv_binh',
      sdp: 'v=0&#92;r&#92;nm=video 9 RTP/SAVPF 96&#92;r&#92;na=rtpmap:96 VP8/90000&#92;r&#92;n',
    });
    const aclAndOfflineOk = badAclCall?.ok === false &amp;&amp; offlineCall?.ok === false &amp;&amp; offlineCall?.reason === 'offline';

    // 6b. Dumb relay SDP nguyên vẹn + đa tab answered-elsewhere + dọn cuộc gọi ma khi tab giữ cuộc gọi sập
    const offerSdp = 'v=0&#92;r&#92;no=- 1001 2 IN IP4 127.0.0.1&#92;r&#92;nm=video 9 RTP/SAVPF 96&#92;r&#92;na=rtpmap:96 VP8/90000&#92;r&#92;n';
    const incoming1P = waitForEvent(taTab1, 'call:incoming', 1000).catch(() =&gt; null);
    const incoming2P = waitForEvent(taTab2, 'call:incoming', 1000).catch(() =&gt; null);

    const offerAck = await cAn.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-live-1',
      labId: 'A201',
      toUserId: 'ta_minh',
      sdp: offerSdp,
    });
    const [inc1, inc2] = await Promise.all([incoming1P, incoming2P]);
    const sampleInc = inc1 || inc2;
    const sdpIntact = Boolean(inc1 &amp;&amp; inc2) &amp;&amp; sha256Short(sampleInc?.sdp || '') === sha256Short(offerSdp);

    const answeredElsewhereP = waitForEvent(taTab2, 'call:answered-elsewhere', 800).then(
      () =&gt; true,
      () =&gt; false
    );
    const anGotAnswerP = waitForEvent(cAn, 'call:answer', 800).then(
      () =&gt; true,
      () =&gt; false
    );
    await taTab1.timeout(1000).emitWithAck('call:answer', {
      callId: 'call-live-1',
      toUserId: 'sv_an',
      sdp: 'v=0&#92;r&#92;na=answer-vp8&#92;r&#92;n',
    });
    await anGotAnswerP;
    const elsewhereOk = await answeredElsewhereP;

    // Tab 1 của TA (đang nói) sập bất ngờ dù Tab 2 vẫn mở -&gt; An phải nhận call:end(peer-disconnected)
    const ghostEndP = waitForEvent(cAn, 'call:end', 1200);
    taTab1.io.opts.reconnection = false;
    taTab1.disconnect();
    let ghostReason = 'none';
    try {
      const ev = await ghostEndP;
      ghostReason = ev?.reason || 'missing';
    } catch {
      ghostReason = 'timeout';
    }
    const ghostCleanupOk = ghostReason === 'peer-disconnected';

    // 6c. Ringing timeout (không ai bắt máy) -&gt; trả no-answer
    const noAnswerP = waitForEvent(cAn, 'call:end', 1200);
    await cAn.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-timeout-1',
      labId: 'A201',
      toUserId: 'ta_minh',
      sdp: offerSdp,
    });
    let timeoutReason = 'none';
    try {
      const ev = await noAnswerP;
      timeoutReason = ev?.reason || 'missing';
    } catch {
      timeoutReason = 'timeout';
    }
    const ringTimeoutOk = timeoutReason === 'no-answer';

    // 6d. Hàng đợi Trickle ICE (FIFO) + TURN HMAC-SHA1 chuẩn coturn + trần maxHttpBufferSize &lt;= 65536
    const appliedIce = [];
    const iceQ = createIceCandidateQueue((c) =&gt; appliedIce.push(c));
    iceQ.push('cand-1');
    iceQ.push('cand-2');
    const queuedBeforeReady = iceQ.size();
    const flushed = iceQ.markRemoteReady();
    iceQ.push('cand-3');
    const iceQueueOk = queuedBeforeReady === 2 &amp;&amp; flushed === 2 &amp;&amp; appliedIce.join(',') === 'cand-1,cand-2,cand-3';

    const fixedNow = 1765000000000;
    const turnGood = generateTurnCredentials('sv_an', DEMO_TURN_SECRET, 600, fixedNow);
    const turnEntry = turnGood.iceServers.find((s) =&gt; s.username);
    const expectedUser = &#96;&#36;{Math.floor(fixedNow / 1000) + 600}:sv_an&#96;;
    const expectedCred = crypto.createHmac('sha1', DEMO_TURN_SECRET).update(expectedUser).digest('base64');
    const turnFallback = generateTurnCredentials('sv_an', '', 600, fixedNow);
    const turnOk =
      turnEntry?.username === expectedUser &amp;&amp;
      turnEntry?.credential === expectedCred &amp;&amp;
      turnFallback.iceServers.every((s) =&gt; !s.credential);

    const bufferCapOk = w1.io.engine.opts.maxHttpBufferSize &lt;= 64 * 1024;

    const pass =
      offerAck?.ok === true &amp;&amp;
      aclAndOfflineOk &amp;&amp;
      sdpIntact &amp;&amp;
      elsewhereOk &amp;&amp;
      ghostCleanupOk &amp;&amp;
      ringTimeoutOk &amp;&amp;
      iceQueueOk &amp;&amp;
      turnOk &amp;&amp;
      bufferCapOk;

    return {
      id: 'M6',
      title: 'WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)',
      maxScore: 1.0,
      score: pass ? 1.0 : 0,
      pass,
      line: &#96;aclOff=&#36;{aclAndOfflineOk} | sdpIntact=&#36;{sdpIntact} | multiTab=&#36;{elsewhereOk} | ghost=&#36;{ghostReason} | ringTimeout=&#36;{timeoutReason} | iceQ=&#36;{iceQueueOk} | turn=&#36;{turnOk} | maxBuf=&#36;{w1.io.engine.opts.maxHttpBufferSize}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 7 (Mở rộng — 1.0 đ): Trang chẩn đoán /diagnostics &amp; /health/socket + Chọn kênh kiến trúc
// ===========================================================================
async function testSection7DiagnosticsAndArch(redisUrl) {
  const tmp = makeTempDb('m7');
  const w1 = await createLabFlowWorker({ workerId: 'worker-1', port: 19186, dbPath: tmp.dbPath, redisUrl });
  const w2 = await createLabFlowWorker({ workerId: 'worker-2', port: 19187, dbPath: tmp.dbPath, redisUrl });
  const clients = [];

  try {
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    clients.push(cAn, cBinh);
    await Promise.all([connectSocket(cAn), connectSocket(cBinh)]);
    await delay(50);

    // 7a. Không có x-admin-token -&gt; 401; có đúng token -&gt; 200, KHÔNG lộ secret, đủ trường chẩn đoán
    const unauthHealth = await httpGet(19186, '/health/socket');
    const unauthDiag = await httpGet(19186, '/diagnostics');
    const authHeaders = { 'x-admin-token': DEMO_ADMIN_TOKEN };
    const authHealth = await httpGet(19186, '/health/socket', authHeaders);
    const authDiag = await httpGet(19186, '/diagnostics', authHeaders);

    let healthJson = null;
    try {
      healthJson = JSON.parse(authHealth.body);
    } catch {
      healthJson = null;
    }

    const noSecretLeak =
      !authHealth.body.includes(DEMO_TOKEN_SECRET) &amp;&amp;
      !authHealth.body.includes(DEMO_ADMIN_TOKEN) &amp;&amp;
      !authDiag.body.includes(DEMO_TOKEN_SECRET) &amp;&amp;
      !authDiag.body.includes(DEMO_ADMIN_TOKEN);

    const authGuardOk = unauthHealth.status === 401 &amp;&amp; unauthDiag.status === 401 &amp;&amp; authHealth.status === 200 &amp;&amp; authDiag.status === 200;
    const healthFieldsOk =
      healthJson?.workerId === 'worker-1' &amp;&amp;
      healthJson?.adapterName === 'RedisAdapter' &amp;&amp;
      healthJson?.localSockets === 1 &amp;&amp;
      healthJson?.clusterSockets === 2 &amp;&amp;
      typeof healthJson?.metrics?.inMessages === 'number';

    const diagHtmlOk =
      authDiag.body.includes('LabFlow Live Room') &amp;&amp;
      authDiag.body.includes('RedisAdapter') &amp;&amp;
      authDiag.body.includes('Q1') &amp;&amp;
      authDiag.body.includes('Q4');

    // 7b. Kiểm ma trận chọn kênh kiến trúc (Chương 6, 8, 9, 11)
    const archChecks = [
      decideRealtimeChannel({ kind: 'lab-chat-room' }) === 'socket-io',
      decideRealtimeChannel({ kind: 'collaborative-lab-report' }) === 'yjs-crdt',
      decideRealtimeChannel({ kind: 'esp32-sensor-telemetry' }) === 'raw-ws-bridge',
      decideRealtimeChannel({ kind: 'equipment-deposit-payment' }) === 'http-hybrid',
    ];
    const archOk = archChecks.every(Boolean);

    const pass = authGuardOk &amp;&amp; noSecretLeak &amp;&amp; healthFieldsOk &amp;&amp; diagHtmlOk &amp;&amp; archOk;
    return {
      id: 'M7',
      title: 'Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)',
      maxScore: 1.0,
      score: pass ? 1.0 : 0,
      pass,
      line: &#96;auth401=&#36;{unauthHealth.status}/&#36;{unauthDiag.status} | ok200=&#36;{authHealth.status}/&#36;{authDiag.status} | noSecretLeak=&#36;{noSecretLeak} | fields=&#36;{healthFieldsOk} | html=&#36;{diagHtmlOk} | arch=&#36;{archChecks.filter(Boolean).length}/4&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// Chế độ PROBE: kiểm tra HTTP handshake Engine.IO + /health/socket + /diagnostics
// ===========================================================================
async function runHttpProbe() {
  const tmp = makeTempDb('probe');
  const redis = await batRedisTam(19185);
  const redisUrl = &#96;redis://127.0.0.1:&#36;{redis.port}&#96;;
  const worker = await createLabFlowWorker({ workerId: 'worker-probe', port: 19191, dbPath: tmp.dbPath, redisUrl });
  try {
    const hs = await httpGet(19191, '/socket.io/?EIO=4&amp;transport=polling');
    const normalizedHs = hs.body.replace(/"sid":"[^"]+"/, '"sid":"&lt;EIO_SID&gt;"');
    const h401 = await httpGet(19191, '/health/socket');
    const h200 = await httpGet(19191, '/health/socket', { 'x-admin-token': DEMO_ADMIN_TOKEN });
    const d200 = await httpGet(19191, '/diagnostics', { 'x-admin-token': DEMO_ADMIN_TOKEN });

    console.log('=== PROBE CHAN DOAN LABFLOW LIVE ROOM (PORT 19191) ===');
    console.log(&#96;[1] GET /socket.io/?EIO=4&amp;transport=polling -&gt; HTTP &#36;{hs.status}&#96;);
    console.log(&#96;    body=&#36;{normalizedHs}&#96;);
    console.log(&#96;[2] GET /health/socket (khong token)        -&gt; HTTP &#36;{h401.status}&#96;);
    console.log(&#96;[3] GET /health/socket (x-admin-token)      -&gt; HTTP &#36;{h200.status}&#96;);
    console.log(&#96;    body=&#36;{h200.body}&#96;);
    console.log(&#96;[4] GET /diagnostics (x-admin-token)        -&gt; HTTP &#36;{d200.status} | bytes=&#36;{Buffer.byteLength(d200.body)} | hasQ1Q4=&#36;{d200.body.includes('Q1') &amp;&amp; d200.body.includes('Q4')}&#96;);
  } finally {
    await worker.close();
    await redis.tat();
    tmp.cleanup();
  }
}

async function main() {
  const mode = process.argv[2] || 'full';
  if (mode === 'probe') {
    await runHttpProbe();
    return;
  }

  const results = [];
  console.log(&#96;=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: &#36;{mode.toUpperCase()}) ===&#96;);

  const safeRun = async (id, title, maxScore, fn) =&gt; {
    try {
      return await fn();
    } catch (err) {
      return {
        id,
        title,
        maxScore,
        score: 0,
        pass: false,
        line: &#96;ERROR: &#36;{err?.message || String(err)}&#96;,
      };
    }
  };

  results.push(await safeRun('M1', 'Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)', 1.5, () =&gt; testSection1AuthAndTransport()));
  results.push(await safeRun('M2', 'Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)', 1.5, () =&gt; testSection2RoomsAndAcl()));
  results.push(await safeRun('M3', 'Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)', 2.0, () =&gt; testSection3AckDedupeBackfill()));

  if (mode === 'full' || mode === 'all' || mode === 'diagnose') {
    const redis = await batRedisTam(19185);
    const redisUrl = &#96;redis://127.0.0.1:&#36;{redis.port}&#96;;
    const { default: Redis } = await import('ioredis');
    const cleaner = new Redis(redisUrl);
    try {
      await cleaner.flushdb();
      results.push(await safeRun('M4', 'Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)', 1.5, () =&gt; testSection4Presence(redisUrl)));
      await cleaner.flushdb();
      results.push(await safeRun('M5', 'Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)', 1.5, () =&gt; testSection5ClusterAndSticky(redisUrl)));
      await cleaner.flushdb();
      results.push(await safeRun('M6', 'WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)', 1.0, () =&gt; testSection6WebRtcSignalling(redisUrl)));
      await cleaner.flushdb();
      results.push(await safeRun('M7', 'Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)', 1.0, () =&gt; testSection7DiagnosticsAndArch(redisUrl)));
    } finally {
      cleaner.disconnect();
      await redis.tat();
    }
  }

  let totalScore = 0;
  let maxTotal = 0;
  let passCount = 0;
  for (const r of results) {
    totalScore += r.score;
    maxTotal += r.maxScore;
    if (r.pass) passCount += 1;
    console.log(&#96;[&#36;{r.id}] &#36;{r.pass ? 'PASS' : 'FAIL'} (&#36;{r.score.toFixed(1)}/&#36;{r.maxScore.toFixed(1)}) — &#36;{r.title}&#96;);
    console.log(&#96;     &#36;{r.line}&#96;);
  }

  const allPass = passCount === results.length;
  console.log(&#96;=== TONG KET (&#36;{mode.toUpperCase()}): &#36;{passCount}/&#36;{results.length} muc PASS | Diem tu dong: &#36;{totalScore.toFixed(1)}/&#36;{maxTotal.toFixed(1)} ===&#96;);
  process.exit(allPass ? 0 : 1);
}

main().catch((err) =&gt; {
  console.error('LOI KHONG MONG DOI:', err);
  process.exit(1);
});
EOF

cat &gt; chay/io-du-an-cuoi-khoa/khoi-dau/labflow-live-room.mjs &lt;&lt;'EOF'
// chay/io-du-an-cuoi-khoa/khoi-dau/labflow-live-room.mjs
// KHUNG KHỞI ĐẦU — Dự án cuối khoá: LabFlow Live Room
// Tệp này cố ý chứa 7 nhóm lỗi điển hình từ bản dựng vội của đội dự án.
// Nhiệm vụ của bạn: sửa từng phần (PE 3 giờ làm Mục 1–3; Bản mở rộng làm đủ Mục 1–7)
// cho tới khi &#96;node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe&#96; (và &#96;full&#96;) báo PASS.
import crypto from 'node:crypto';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { Server } from 'socket.io';
import {
  DEMO_ADMIN_TOKEN,
  DEMO_TOKEN_SECRET,
  DEMO_TURN_SECRET,
  LABS,
  USERS,
  canAccessLab,
  getUserLabs,
  verifyLabToken,
} from './du-lieu-mau.mjs';

// ---------------------------------------------------------------------------
// MỤC 1 (Chương 1, 2, 10): Trích xuất token an toàn (3 nguồn, cấm query string)
// ---------------------------------------------------------------------------
export function extractAuthToken(handshake) {
  // TODO 1: Sửa lỗi bảo mật &amp; bổ sung đủ 3 nguồn theo đúng thứ tự ưu tiên:
  //   1) Cookie &#96;lf_token=...&#96;
  //   2) Header &#96;Authorization: Bearer &lt;token&gt;&#96;
  //   3) &#96;handshake.auth.token&#96;
  // QUAN TRỌNG: TUYỆT ĐỐI không đọc token từ URL query string (?token=...).
  return handshake?.query?.token || null;
}

// ---------------------------------------------------------------------------
// MỤC 2 (Chương 3, 10): Tạo tên room an toàn (chống room:undefined)
// ---------------------------------------------------------------------------
export function buildRoomName(prefix, id) {
  // TODO 2: Chặn undefined, null, chuỗi rỗng, NaN hoặc id không hợp lệ bằng cách ném Error.
  return &#96;&#36;{prefix}:&#36;{id}&#96;;
}

// ---------------------------------------------------------------------------
// MỤC 5 (Chương 2, 10): Chọn worker sticky cho proxy cân bằng tải
// ---------------------------------------------------------------------------
export function createStickyBalancer(targets, mode = 'round-robin') {
  let rr = 0;
  // TODO 5b: Hỗ trợ chế độ sticky tránh HTTP 400 "Session ID unknown" cho client polling.
  // Khi mode === 'sticky', mọi request cùng sid (hoặc cùng IP khi chưa có sid) phải về đúng một worker.
  return function pickTarget(req) {
    const picked = targets[rr % targets.length];
    rr += 1;
    return picked;
  };
}

// ---------------------------------------------------------------------------
// MỤC 6 (Chương 7): Sinh khoá TURN ngắn hạn chuẩn coturn (use-auth-secret)
// ---------------------------------------------------------------------------
export function generateTurnCredentials(userId, secret = DEMO_TURN_SECRET, ttlSec = 600, nowMs = Date.now()) {
  // TODO 6b: Sửa lỗi định dạng username/TTL và bỏ mật khẩu tĩnh khi thiếu secret.
  // Khi secret trống, chỉ trả về danh sách STUN (không phát sinh credential tĩnh).
  if (!secret) {
    return {
      iceServers: [
        { urls: 'stun:stun.labflow.local:3478' },
        { urls: 'turn:turn.labflow.local:3478', username: 'dev', credential: 'static-dev-password' },
      ],
    };
  }
  return {
    iceServers: [
      { urls: 'stun:stun.labflow.local:3478' },
      {
        urls: ['turn:turn.labflow.local:3478?transport=udp', 'turn:turn.labflow.local:3478?transport=tcp'],
        username: &#96;&#36;{userId}-&#36;{nowMs}&#96;,
        credential: crypto.createHash('md5').update(&#96;&#36;{userId}:&#36;{secret}&#96;).digest('hex'),
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// MỤC 7 (Chương 6, 8, 9, 11): Chọn kênh realtime đúng cho từng tính năng
// ---------------------------------------------------------------------------
export function decideRealtimeChannel(feature) {
  // TODO 7b: &#96;feature&#96; là object &#96;{ kind: string }&#96; với 4 giá trị kiểm thử:
  //   - 'lab-chat-room'             -&gt; 'socket-io'
  //   - 'collaborative-lab-report'  -&gt; 'yjs-crdt'      (soạn thảo cộng tác, KHÔNG dùng event Socket.IO)
  //   - 'esp32-sensor-telemetry'    -&gt; 'raw-ws-bridge' (vi điều khiển tài nguyên thấp, KHÔNG dùng Socket.IO trực tiếp)
  //   - 'equipment-deposit-payment' -&gt; 'http-hybrid'   (thanh toán cần idempotency, KHÔNG gửi qua emit trần)
  // Đọc an toàn cả object lẫn string:
  //   const kind = (typeof feature === 'string' ? feature : String(feature?.kind || '')).toLowerCase();
  return 'socket-io';
}

// ---------------------------------------------------------------------------
// Kho lưu tin nhắn SQLite dùng chung giữa các worker
// ---------------------------------------------------------------------------
export function createMessageStore(dbPath) {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 3000;');
  // TODO 3a: Thêm ràng buộc chống trùng theo message_id để retry không bao giờ chèn 2 dòng.
  db.exec(&#96;
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT NOT NULL,
      lab_id TEXT NOT NULL,
      seq INTEGER NOT NULL,
      sender_id TEXT NOT NULL,
      text TEXT NOT NULL
    );
  &#96;);

  const insertStmt = db.prepare(&#96;
    INSERT INTO messages (message_id, lab_id, seq, sender_id, text)
    VALUES (?, ?, ?, ?, ?)
  &#96;);
  const selectByIdStmt = db.prepare(&#96;
    SELECT message_id AS messageId, lab_id AS labId, seq, sender_id AS senderId, text
    FROM messages WHERE message_id = ?
  &#96;);
  const backfillStmt = db.prepare(&#96;
    SELECT message_id AS messageId, lab_id AS labId, seq, sender_id AS senderId, text
    FROM messages WHERE lab_id = ? AND seq &gt; ? ORDER BY seq ASC LIMIT ?
  &#96;);
  const countRoomStmt = db.prepare(&#96;SELECT COUNT(*) AS cnt FROM messages WHERE lab_id = ?&#96;);
  const maxSeqStmt = db.prepare(&#96;SELECT COALESCE(MAX(seq), 0) AS maxSeq FROM messages WHERE lab_id = ?&#96;);

  return {
    saveMessage({ messageId, labId, seq, senderId, text }) {
      // TODO 3a: Sửa thành ghi nguyên tử + khử trùng; trả về { duplicate: boolean, row }.
      insertStmt.run(messageId, labId, seq, senderId, text);
      return { duplicate: false, row: { messageId, labId, seq, senderId, text } };
    },
    getByMessageId(messageId) {
      return selectByIdStmt.get(messageId) || null;
    },
    getBackfill(labId, afterSeq = 0, limit = 50) {
      return backfillStmt.all(labId, afterSeq, limit);
    },
    countInLab(labId) {
      return Number(countRoomStmt.get(labId)?.cnt || 0);
    },
    nextLocalSeq(labId) {
      return Number(maxSeqStmt.get(labId)?.maxSeq || 0) + 1;
    },
    close() {
      db.close();
    },
  };
}

// ---------------------------------------------------------------------------
// Máy chủ chính LabFlow Live Room (1 worker)
// ---------------------------------------------------------------------------
export async function createLabFlowWorker(options = {}) {
  const {
    workerId = 'worker-1',
    port = 19186,
    dbPath = ':memory:',
    redisUrl = null,
    requireRedis = false,
    tokenSecret = DEMO_TOKEN_SECRET,
    adminToken = DEMO_ADMIN_TOKEN,
    turnSecret = DEMO_TURN_SECRET,
    presenceDebounceMs = 250,
    ringTimeoutMs = 300,
    pingInterval = 25000,
    pingTimeout = 20000,
    maxHttpBufferSize = 1e6, // TODO 6c: Đặt trần an toàn nhỏ hơn (vd 64 KB) để chặn lạm dụng đẩy media/payload lớn qua Socket.IO
    simulateDropAckOnce = false,
  } = options;

  const store = createMessageStore(dbPath);
  const metrics = {
    inMessages: 0,
    outMessages: 0,
    authRejected: 0,
    duplicateBlocked: 0,
    presenceBroadcasts: 0,
    callsActive: 0,
  };

  let droppedAckOnce = false;
  // TODO 5 &amp; 7: Đừng gán cứng adapterName; đọc động io.of('/').adapter.constructor.name trong buildHealthSnapshot()
  let adapterName = 'Adapter';
  let degraded = false;

  // Trạng thái cục bộ hỏng của khung khởi đầu (không chia sẻ qua Redis giữa các worker)
  const localOnlineUsers = new Set();
  const activeCalls = new Map();

  // HTTP server cho /health/socket, /diagnostics, /api/ice-servers
  const httpServer = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url || '/', &#96;http://127.0.0.1:&#36;{port}&#96;);

    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/ice-servers') {
      const userId = url.searchParams.get('userId') || 'anonymous';
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(generateTurnCredentials(userId, turnSecret)));
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/health/socket') {
      // TODO 5 &amp; 7a: Bảo vệ bằng x-admin-token, KHÔNG trả tokenSecret/adminToken,
      // và dùng chung một hàm buildHealthSnapshot() (đọc động io.of('/').adapter.constructor.name
      // và (await io.fetchSockets()).length) cho cả GET /health/socket lẫn worker.getHealthSnapshot().
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: true,
          workerId,
          adapterName,
          degraded,
          tokenSecret, // LỖI LIỆT CẤY SẴN: lộ khoá bí mật ra endpoint chẩn đoán!
          localSockets: io.sockets.sockets.size,
          clusterSockets: io.sockets.sockets.size,
          metrics,
        })
      );
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/diagnostics') {
      // TODO 7a: Bảo vệ bằng x-admin-token và trả trang HTML chẩn đoán có đủ thông tin worker, adapter, phòng lab &amp; cây Q1-Q4.
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(&#96;&lt;html&gt;&lt;body&gt;&lt;h1&gt;Diagnostics&lt;/h1&gt;&lt;pre&gt;secret=&#36;{tokenSecret}&lt;/pre&gt;&lt;/body&gt;&lt;/html&gt;&#96;);
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'NOT_FOUND' }));
  });

  const io = new Server(httpServer, {
    pingInterval,
    pingTimeout,
    maxHttpBufferSize,
  });

  // TODO 5a: Gắn @socket.io/redis-adapter TRƯỚC khi httpServer.listen() khi có redisUrl.
  // Nhớ tạo 2 client pub/sub tách biệt, gắn handler 'error' cho cả hai,
  // và TUYỆT ĐỐI không gắn muộn sau khi worker đã mở cổng nếu Redis chết lúc khởi động.

  // MỤC 1: Middleware xác thực
  io.use((socket, next) =&gt; {
    // TODO 1: Dùng extractAuthToken(socket.handshake) + verifyLabToken trong try/catch,
    // gán socket.data.user = { userId, role }, tăng metrics.authRejected khi lỗi, luôn gọi next().
    const token = extractAuthToken(socket.handshake);
    if (!token) {
      metrics.authRejected += 1;
      return next(new Error('AUTH_MISSING'));
    }
    const user = verifyLabToken(token, tokenSecret); // Lỗi cấy sẵn: không bọc try/catch
    socket.data.user = user;
    next();
  });

  io.on('connection', async (socket) =&gt; {
    const { userId, role } = socket.data.user;

    // Lỗi cấy sẵn Mục 1: await trước khi gắn socket.on dễ làm rơi sự kiện gửi sớm
    await new Promise((r) =&gt; setTimeout(r, 20));

    // TODO 2: Tự join phòng cá nhân user:&lt;userId&gt; và các phòng lab hợp lệ của user (Pattern 1 — Chương 1.5).
    socket.join(&#96;user:&#36;{userId}&#96;);

    // TODO 4: Thay sự kiện presence O(N²) dưới đây bằng đếm tham chiếu đa tab + debounce + emitPresenceToAudience.
    localOnlineUsers.add(userId);
    metrics.presenceBroadcasts += io.sockets.sockets.size;
    io.emit('presence:update', { userId, status: 'online' });

    // MỤC 2: Join / Leave phòng lab có kiểm quyền
    socket.on('room:join', (payload, ack) =&gt; {
      const labId = payload?.labId;
      // TODO 2: Chặn labId không hợp lệ &amp; kiểm canAccessLab(userId, labId) trước khi join.
      socket.join(buildRoomName('lab', labId));
      if (typeof ack === 'function') ack({ ok: true, room: buildRoomName('lab', labId) });
    });

    socket.on('room:leave', (payload, ack) =&gt; {
      const labId = payload?.labId;
      socket.leave(buildRoomName('lab', labId));
      if (typeof ack === 'function') ack({ ok: true });
    });

    // MỤC 3: Gửi tin nhắn có ack + khử trùng + thứ tự seq
    socket.on('chat:send', async (payload, ack) =&gt; {
      metrics.inMessages += 1;
      const { messageId, labId, text } = payload || {};
      // TODO 2 &amp; 3: Kiểm quyền phòng, validate messageId &amp; text, cấp seq toàn cụm (Redis INCR nếu có Redis),
      // lưu không trùng, phát 'chat:message' tới phòng lab:&lt;labId&gt; đúng 1 lần, và luôn gọi ack (trừ nhánh test rớt ack đầu).
      const seq = store.nextLocalSeq(labId);
      const { row } = store.saveMessage({ messageId, labId, seq, senderId: userId, text });
      metrics.outMessages += 1;
      io.to(buildRoomName('lab', labId)).emit('chat:message', row);
      if (simulateDropAckOnce &amp;&amp; !droppedAckOnce) {
        droppedAckOnce = true;
        return; // cố ý không gọi ack lần đầu để kiểm thử retry
      }
      if (typeof ack === 'function') ack({ ok: true, duplicate: false, ...row });
    });

    // MỤC 3: Bù tin bị lỡ sau reconnect
    socket.on('room:backfill', (payload, ack) =&gt; {
      // TODO 3: Kiểm quyền phòng rồi trả về các tin có seq &gt; afterSeq.
      if (typeof ack === 'function') ack({ ok: false, error: 'NOT_IMPLEMENTED', messages: [] });
    });

    // MỤC 6: Báo hiệu gọi video 1-1 giữa trợ giảng và sinh viên
    socket.on('call:offer', async (payload, ack) =&gt; {
      const { callId, labId, toUserId, sdp } = payload || {};
      // TODO 6a: Kiểm quyền phòng lab cho cả 2 phía, kiểm offline/busy, giữ NGUYÊN sdp (không sửa!),
      // cài timeout đổ chuông ringTimeoutMs và quản lý đa tab + cuộc gọi ma khi disconnect.
      const mungedSdp = String(sdp || '').replace('VP8', 'H264'); // Lỗi cấy sẵn: sửa SDP!
      activeCalls.set(callId, { callId, labId, fromUserId: userId, toUserId, state: 'ringing' });
      metrics.callsActive = activeCalls.size;
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:incoming', { callId, labId, fromUserId: userId, sdp: mungedSdp });
      if (typeof ack === 'function') ack({ ok: true, callId });
    });

    socket.on('call:answer', (payload, ack) =&gt; {
      const { callId, toUserId, sdp } = payload || {};
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:answer', { callId, fromUserId: userId, sdp });
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('call:ice', (payload) =&gt; {
      const { callId, toUserId, candidate } = payload || {};
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:ice', { callId, fromUserId: userId, candidate });
    });

    socket.on('call:end', (payload, ack) =&gt; {
      const { callId, toUserId, reason = 'hangup' } = payload || {};
      activeCalls.delete(callId);
      metrics.callsActive = activeCalls.size;
      if (toUserId) io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:end', { callId, reason });
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('disconnect', () =&gt; {
      // Lỗi cấy sẵn Mục 4: phát offline ngay lập tức cho mọi người mà không đếm tab hay debounce!
      localOnlineUsers.delete(userId);
      metrics.presenceBroadcasts += io.sockets.sockets.size;
      io.emit('presence:update', { userId, status: 'offline' });
    });

    socket.emit('session:ready', {
      workerId,
      userId,
      role,
      labs: getUserLabs(userId),
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.once('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    workerId,
    port,
    io,
    httpServer,
    store,
    metrics,
    // TODO 5 &amp; 7: Dùng chung một hàm buildHealthSnapshot() đọc động
    //   adapterName: io.of('/').adapter.constructor.name
    //   clusterSockets: (await io.fetchSockets()).length
    // cho cả getHealthSnapshot() (M5 kiểm trực tiếp hàm này) lẫn GET /health/socket (M7).
    getHealthSnapshot: async () =&gt; ({
      workerId,
      adapterName,
      degraded,
      localSockets: io.sockets.sockets.size,
      clusterSockets: io.sockets.sockets.size,
    }),
    // TODO 5c: Thu hồi mọi phiên của một user xuyên toàn cụm bằng Adapter API
    async revokeUserSessions(targetUserId) {
      return 0;
    },
    async close() {
      // TODO 5d: Đóng io, httpServer, Redis clients và SQLite gọn gàng (graceful shutdown).
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      httpServer.closeAllConnections?.();
      store.close();
    },
  };
}
EOF</code></pre>



<p><strong>Fixed sample dataset summary (<code>du-lieu-mau.mjs</code>):</strong> Do not change user IDs or room memberships — the acceptance tests verify exact access-control boundaries against these four accounts: <code>sv_an</code> (<code>A201</code>), <code>sv_binh</code> (<code>A201</code>, <code>B104</code>), <code>sv_cuong</code> (<code>B104</code> only — used to catch ACL &amp; presence leaks), and <code>ta_minh</code> (TA in <code>A201</code>, <code>B104</code>).</p>

<p><strong>1. Three read-only support &amp; test files (copy verbatim — do not edit):</strong> Note that <code>kiem-thu.mjs</code> statically imports <code>../../../cong-cu/redis-tam.mjs</code> at module level, so save <code>cong-cu/redis-tam.mjs</code> even when running <code>pe</code> mode (it only spawns <code>redis-server</code> in <code>full</code> and <code>probe</code> modes).</p>

<details><summary>Read-only file 1/3 — <code>cong-cu/redis-tam.mjs</code> (ephemeral localhost Redis launcher)</summary>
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
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}</code></pre>
</details>

<details><summary>Read-only file 2/3 — <code>chay/io-du-an-cuoi-khoa/khoi-dau/du-lieu-mau.mjs</code> (users, labs, ACL &amp; token helpers)</summary>
<pre><code class="language-javascript">// chay/io-du-an-cuoi-khoa/khoi-dau/du-lieu-mau.mjs
// Dữ liệu mẫu cố định cho dự án cuối khoá: LabFlow Live Room.
// Không sửa tệp này khi làm bài — bộ kiểm thử nghiệm thu dựa trên đúng danh sách user &amp; phòng lab này.
import crypto from 'node:crypto';

export const DEMO_TOKEN_SECRET = 'labflow-dev-signing-secret-do-not-leak';
export const DEMO_ADMIN_TOKEN = 'labflow-ops-admin-token-2026';
export const DEMO_TURN_SECRET = 'labflow-coturn-shared-secret-2026';

export const USERS = {
  sv_an: {
    userId: 'sv_an',
    name: 'An (Sinh vien K19)',
    role: 'student',
    labs: ['A201'],
  },
  sv_binh: {
    userId: 'sv_binh',
    name: 'Binh (Sinh vien K19)',
    role: 'student',
    labs: ['A201', 'B104'],
  },
  sv_cuong: {
    userId: 'sv_cuong',
    name: 'Cuong (Sinh vien K19)',
    role: 'student',
    labs: ['B104'],
  },
  ta_minh: {
    userId: 'ta_minh',
    name: 'Minh (Tro giang Lab)',
    role: 'ta',
    labs: ['A201', 'B104'],
  },
};

export const LABS = {
  A201: { labId: 'A201', title: 'Lab Nhung &amp; IoT (A201)' },
  B104: { labId: 'B104', title: 'Lab Mang &amp; He thong (B104)' },
};

export function canAccessLab(userId, labId) {
  const u = USERS[userId];
  return Boolean(u &amp;&amp; typeof labId === 'string' &amp;&amp; u.labs.includes(labId));
}

export function getUserLabs(userId) {
  return USERS[userId]?.labs ? [...USERS[userId].labs] : [];
}

/**
 * Ký token gọn dạng "&lt;base64url(payload)&gt;.&lt;base64url(HMAC-SHA256)&gt;" để chạy thuần Node không cần thư viện ngoài.
 * Ở production (cuongthai.com / SWP391), bạn dùng JWT chuẩn hoặc session cookie HttpOnly — cơ chế xác thực chữ ký là y hệt.
 */
export function signLabToken(payload, secret = DEMO_TOKEN_SECRET, ttlSec = 3600) {
  const nowSec = Math.floor(Date.now() / 1000);
  const body = {
    sub: payload.userId,
    role: payload.role,
    exp: payload.exp ?? nowSec + ttlSec,
  };
  const encoded = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return &#96;&#36;{encoded}.&#36;{sig}&#96;;
}

/**
 * Xác thực chữ ký HMAC-SHA256 bằng so sánh hằng thời gian và kiểm hạn exp.
 * Trả về { userId, role, exp } hoặc ném Error với mã rõ ràng.
 */
export function verifyLabToken(rawToken, secret = DEMO_TOKEN_SECRET) {
  if (typeof rawToken !== 'string' || !rawToken.includes('.')) {
    throw new Error('AUTH_INVALID_FORMAT');
  }
  const parts = rawToken.split('.');
  if (parts.length !== 2) throw new Error('AUTH_INVALID_FORMAT');
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new Error('AUTH_BAD_SIGNATURE');
  }
  const body = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  if (!body || typeof body.sub !== 'string' || !USERS[body.sub]) {
    throw new Error('AUTH_UNKNOWN_USER');
  }
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof body.exp !== 'number' || body.exp &lt;= nowSec) {
    throw new Error('AUTH_EXPIRED');
  }
  return { userId: body.sub, role: USERS[body.sub].role, exp: body.exp };
}

export function sha256Short(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex').slice(0, 12);
}</code></pre>
</details>

<details><summary>Read-only file 3/3 — <code>chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs</code> (automated acceptance test suite: pe | full | probe)</summary>
<pre><code class="language-javascript">// chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs
// Bộ kiểm thử nghiệm thu dự án cuối khoá: LabFlow Live Room
// Cách chạy:
//   node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe     # Thể thức PE 3 giờ (Mục 1–3, không cần Redis)
//   node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs full   # Bản đầy đủ 1–2 tuần (Mục 1–7, dùng Redis tạm)
//   node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs probe  # Chẩn đoán HTTP handshake + /health/socket + /diagnostics
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { io as rawClient } from 'socket.io-client';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import {
  DEMO_ADMIN_TOKEN,
  DEMO_TOKEN_SECRET,
  DEMO_TURN_SECRET,
  USERS,
  sha256Short,
  signLabToken,
} from './du-lieu-mau.mjs';
import {
  buildRoomName,
  createLabFlowWorker,
  createStickyBalancer,
  decideRealtimeChannel,
  extractAuthToken,
  generateTurnCredentials,
} from './labflow-live-room.mjs';
import {
  classifyConnectError,
  createIceCandidateQueue,
  createLabFlowClient,
  mergeLabMessages,
  sendMessageReliable,
} from './client-sdk.mjs';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu vuot qua 28 giay -&gt; thoat bat buoc');
  process.exit(1);
}, 28000);
HARD_TIMEOUT.unref();

const delay = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function waitForEvent(emitter, event, timeoutMs = 1500) {
  return new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; {
      emitter.off(event, onEv);
      reject(new Error(&#96;timeout(&#36;{event})&#96;));
    }, timeoutMs);
    function onEv(...args) {
      clearTimeout(t);
      resolve(args[0]);
    }
    emitter.once(event, onEv);
  });
}

async function connectSocket(socket, timeoutMs = 1800) {
  if (socket.connected) return true;
  return new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; {
      cleanup();
      reject(new Error('CONNECT_TIMEOUT'));
    }, timeoutMs);
    const onOk = () =&gt; {
      cleanup();
      resolve(true);
    };
    const onErr = (err) =&gt; {
      cleanup();
      reject(err);
    };
    const cleanup = () =&gt; {
      clearTimeout(t);
      socket.off('connect', onOk);
      socket.off('connect_error', onErr);
    };
    socket.once('connect', onOk);
    socket.once('connect_error', onErr);
  });
}

function makeTempDb(tag) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), &#96;labflow-capstone-&#36;{tag}-&#96;));
  return {
    dir,
    dbPath: path.join(dir, 'labflow.sqlite'),
    cleanup() {
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

// Proxy gỡ header Upgrade (mô phỏng campus/corporate proxy chặn WebSocket)
async function startUpgradeStripProxy(listenPort, targetPort) {
  const server = http.createServer((req, res) =&gt; {
    const headers = { ...req.headers };
    delete headers.upgrade;
    const proxyReq = http.request(
      { host: '127.0.0.1', port: targetPort, method: req.method, path: req.url, headers },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) res.writeHead(502);
      res.end('BAD_GATEWAY');
    });
    req.pipe(proxyReq);
  });
  server.on('upgrade', (_req, socket) =&gt; {
    socket.write('HTTP/1.1 400 Bad Request&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
    socket.destroy();
  });
  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));
  return {
    close: () =&gt; {
      server.closeAllConnections?.();
      return new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

// Proxy TCP cho phép cắt đột ngột kết nối để mô phỏng rớt mạng (transport close)
async function startCuttableTcpProxy(listenPort, targetPort) {
  const sockets = new Set();
  const server = net.createServer((clientSock) =&gt; {
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(clientSock);
    sockets.add(upstream);
    clientSock.pipe(upstream);
    upstream.pipe(clientSock);
    const clean = () =&gt; {
      sockets.delete(clientSock);
      sockets.delete(upstream);
    };
    clientSock.on('error', () =&gt; upstream.destroy());
    upstream.on('error', () =&gt; clientSock.destroy());
    clientSock.on('close', clean);
    upstream.on('close', clean);
  });
  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));
  return {
    cutAll() {
      for (const s of [...sockets]) s.destroy();
      sockets.clear();
    },
    close() {
      for (const s of [...sockets]) s.destroy();
      sockets.clear();
      return new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

// Proxy HTTP cân bằng tải polling cho 2 worker (dùng createStickyBalancer)
async function startBalancingProxy(listenPort, targets, mode) {
  const pickTarget = createStickyBalancer(targets, mode);
  const server = http.createServer((req, res) =&gt; {
    const targetPort = pickTarget(req);
    const proxyReq = http.request(
      { host: '127.0.0.1', port: targetPort, method: req.method, path: req.url, headers: req.headers },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) res.writeHead(502);
      res.end('BAD_GATEWAY');
    });
    req.pipe(proxyReq);
  });
  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));
  return {
    close: () =&gt; {
      server.closeAllConnections?.();
      return new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

function httpGet(port, urlPath, headers = {}) {
  return new Promise((resolve, reject) =&gt; {
    const req = http.request({ host: '127.0.0.1', port, method: 'GET', path: urlPath, headers }, (res) =&gt; {
      let body = '';
      res.on('data', (d) =&gt; (body += d));
      res.on('end', () =&gt; resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

// ===========================================================================
// MỤC 1 (PE — 1.5 đ): Xác thực 3 nguồn, cấm query, try/catch, Upgrade fallback
// ===========================================================================
async function testSection1AuthAndTransport() {
  const tmp = makeTempDb('m1');
  const worker = await createLabFlowWorker({
    workerId: 'worker-pe',
    port: 19186,
    dbPath: tmp.dbPath,
    presenceDebounceMs: 250,
  });
  const stripProxy = await startUpgradeStripProxy(19189, 19186);
  const clients = [];

  try {
    const tokAn = signLabToken(USERS.sv_an);
    const tokBinh = signLabToken(USERS.sv_binh);
    const tokExpired = signLabToken({ ...USERS.sv_an, exp: Math.floor(Date.now() / 1000) - 60 });

    // 1a. Kiểm extractAuthToken: ưu tiên cookie &gt; bearer &gt; auth, cấm query
    const exCookie = extractAuthToken({ headers: { cookie: &#96;other=1; lf_token=&#36;{tokAn}&#96; }, auth: { token: tokBinh } });
    const exBearer = extractAuthToken({ headers: { authorization: &#96;Bearer &#36;{tokBinh}&#96; }, auth: { token: tokAn } });
    const exAuth = extractAuthToken({ headers: {}, auth: { token: tokAn } });
    const exQuery = extractAuthToken({ headers: {}, auth: {}, query: { token: tokAn } });
    const extractOk = exCookie === tokAn &amp;&amp; exBearer === tokBinh &amp;&amp; exAuth === tokAn &amp;&amp; !exQuery;

    // 1b. Kết nối thật bằng cả 3 nguồn hợp lệ + từ chối query + từ chối token hỏng/hết hạn (không crash)
    const tryConnect = async (opts) =&gt; {
      const c = rawClient('http://127.0.0.1:19186', {
        reconnection: false,
        timeout: 1000,
        transports: ['polling'],
        ...opts,
      });
      clients.push(c);
      try {
        await connectSocket(c, 1200);
        return { ok: true, active: c.active };
      } catch (err) {
        return { ok: false, active: c.active, message: err?.message || 'ERR' };
      }
    };

    const rCookie = await tryConnect({ extraHeaders: { cookie: &#96;lf_token=&#36;{tokAn}&#96; } });
    const rBearer = await tryConnect({ extraHeaders: { authorization: &#96;Bearer &#36;{tokBinh}&#96; } });
    const rAuth = await tryConnect({ auth: { token: tokAn } });
    const rQuery = await tryConnect({ query: { token: tokAn } });
    const rExpired = await tryConnect({ auth: { token: tokExpired } });
    const rMalformed = await tryConnect({ auth: { token: 'khong-hop-le' } });

    const authSourcesOk = rCookie.ok &amp;&amp; rBearer.ok &amp;&amp; rAuth.ok;
    const rejectBadOk = !rQuery.ok &amp;&amp; !rExpired.ok &amp;&amp; !rMalformed.ok &amp;&amp; !rExpired.active &amp;&amp; !rMalformed.active;

    // 1c. Client SDK: không dùng query, tự lùi về polling sau proxy gỡ Upgrade,
    //     đọc token mới qua auth callback khi reconnect, và phân biệt lỗi mạng vs auth
    let currentTok = tokAn;
    const sdkClient = createLabFlowClient('http://127.0.0.1:19189', {
      getToken: () =&gt; currentTok,
      transports: ['websocket', 'polling'],
    });
    clients.push(sdkClient);
    let fallbackOk = false;
    let transportUsed = 'none';
    let tokenRefreshOk = false;
    try {
      const firstReadyP = waitForEvent(sdkClient, 'session:ready', 1800).catch(() =&gt; null);
      await connectSocket(sdkClient, 1800);
      const firstReady = await firstReadyP;
      transportUsed = sdkClient.io.engine?.transport?.name || 'unknown';
      fallbackOk = transportUsed === 'polling' &amp;&amp; firstReady?.userId === 'sv_an';

      // Đổi token sang sv_binh rồi ngắt và nối lại -&gt; auth dạng hàm phải gửi token mới
      currentTok = tokBinh;
      sdkClient.disconnect();
      await delay(50);
      const secondReadyP = waitForEvent(sdkClient, 'session:ready', 1800).catch(() =&gt; null);
      sdkClient.connect();
      await connectSocket(sdkClient, 1800);
      const secondReady = await secondReadyP;
      tokenRefreshOk = secondReady?.userId === 'sv_binh';
    } catch {
      fallbackOk = false;
      tokenRefreshOk = false;
    }

    const clsAuth = classifyConnectError(new Error('AUTH_EXPIRED'), false);
    const clsNet = classifyConnectError(new Error('xhr poll error'), true);
    const classifyOk = clsAuth.isAuthError === true &amp;&amp; clsAuth.shouldLogout === true &amp;&amp; clsNet.isAuthError === false &amp;&amp; clsNet.shouldLogout === false;

    const pass = extractOk &amp;&amp; authSourcesOk &amp;&amp; rejectBadOk &amp;&amp; fallbackOk &amp;&amp; tokenRefreshOk &amp;&amp; classifyOk;
    return {
      id: 'M1',
      title: 'Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;extract3=&#36;{extractOk} | sources(cookie=&#36;{rCookie.ok},bearer=&#36;{rBearer.ok},auth=&#36;{rAuth.ok}) | reject(query=&#36;{!rQuery.ok},exp=&#36;{!rExpired.ok},bad=&#36;{!rMalformed.ok}) | proxyFallback=&#36;{fallbackOk}(&#36;{transportUsed}) | authRefresh=&#36;{tokenRefreshOk} | errClassify=&#36;{classifyOk}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await stripProxy.close();
    await worker.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 2 (PE — 1.5 đ): Phòng chat theo phòng lab, phân quyền &amp; chặn room:undefined
// ===========================================================================
async function testSection2RoomsAndAcl() {
  const tmp = makeTempDb('m2');
  const worker = await createLabFlowWorker({
    workerId: 'worker-pe',
    port: 19186,
    dbPath: tmp.dbPath,
  });
  const clients = [];

  try {
    // 2a. buildRoomName chặn undefined / null / rỗng / NaN
    let guardCount = 0;
    for (const bad of [undefined, null, '', '   ', NaN, 'A201:hack']) {
      try {
        buildRoomName('lab', bad);
      } catch {
        guardCount += 1;
      }
    }
    const roomGuardOk = guardCount === 6 &amp;&amp; buildRoomName('lab', 'A201') === 'lab:A201';

    // 2b. Kết nối An (A201), Bình (A201, B104), Cường (chỉ B104)
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    const cCuong = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    clients.push(cAn, cBinh, cCuong);

    const readyAnP = waitForEvent(cAn, 'session:ready');
    const readyBinhP = waitForEvent(cBinh, 'session:ready');
    const readyCuongP = waitForEvent(cCuong, 'session:ready');
    await Promise.all([connectSocket(cAn), connectSocket(cBinh), connectSocket(cCuong)]);
    await Promise.all([readyAnP, readyBinhP, readyCuongP]);

    // Cường cố join và gửi vào phòng A201 -&gt; phải bị chặn FORBIDDEN_LAB
    const cuongJoinA201 = await cCuong.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    const cuongSendA201 = await cCuong
      .timeout(1000)
      .emitWithAck('chat:send', { messageId: crypto.randomUUID(), labId: 'A201', text: 'len-vao-A201' });

    const cuongBlockedOk = cuongJoinA201?.ok === false &amp;&amp; cuongSendA201?.ok === false;

    // An gửi tin vào A201: An và Bình nhận được, Cường nhận 0 tin
    const binhMsgs = [];
    const cuongMsgs = [];
    cBinh.on('chat:message', (m) =&gt; binhMsgs.push(m));
    cCuong.on('chat:message', (m) =&gt; cuongMsgs.push(m));

    await cAn.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    await cBinh.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    const anAck = await cAn
      .timeout(1000)
      .emitWithAck('chat:send', { messageId: crypto.randomUUID(), labId: 'A201', text: 'Chao phong A201' });
    await delay(100);

    const routingOk = anAck?.ok === true &amp;&amp; binhMsgs.length === 1 &amp;&amp; binhMsgs[0].text === 'Chao phong A201' &amp;&amp; cuongMsgs.length === 0;

    // Test race condition: gửi room:join ngay sau khi connect không chờ session:ready
    const cFast = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    clients.push(cFast);
    await connectSocket(cFast);
    let fastJoinOk = false;
    try {
      const rFast = await cFast.timeout(250).emitWithAck('room:join', { labId: 'A201' });
      fastJoinOk = rFast?.ok === true;
    } catch {
      fastJoinOk = false;
    }

    const pass = roomGuardOk &amp;&amp; cuongBlockedOk &amp;&amp; routingOk &amp;&amp; fastJoinOk;
    return {
      id: 'M2',
      title: 'Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;roomGuard=&#36;{guardCount}/6 | cuongBlocked(join=&#36;{!cuongJoinA201?.ok},send=&#36;{!cuongSendA201?.ok}) | delivery(binh=&#36;{binhMsgs.length},cuong=&#36;{cuongMsgs.length}) | syncHandler=&#36;{fastJoinOk}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await worker.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 3 (PE — 2.0 đ): Ack + Retry UUID + Khử trùng SQLite + Backfill khi reconnect
// ===========================================================================
async function testSection3AckDedupeBackfill() {
  const tmp = makeTempDb('m3');
  const worker = await createLabFlowWorker({
    workerId: 'worker-pe',
    port: 19186,
    dbPath: tmp.dbPath,
    simulateDropAckOnce: true, // Cố ý đánh rơi ack lần đầu dù đã lưu DB
  });
  const tcpProxy = await startCuttableTcpProxy(19192, 19186);
  const clients = [];

  try {
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19192', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    clients.push(cAn, cBinh);

    await Promise.all([connectSocket(cAn), connectSocket(cBinh)]);
    await delay(50);
    await cAn.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    await cBinh.timeout(1000).emitWithAck('room:join', { labId: 'A201' });

    let binhTimeline = [];
    cBinh.on('chat:message', (m) =&gt; {
      binhTimeline = mergeLabMessages(binhTimeline, [m]);
    });

    // 3a. Gửi tin 1: ack đầu bị rơi -&gt; client retry với CÙNG messageId -&gt; server trả duplicate=true, DB chỉ có 1 dòng, Bình nhận 1 lần
    const r1 = await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin so 1 (mat ack lan dau)' }, { timeoutMs: 180, maxAttempts: 3 });
    await delay(120);
    const dbCountAfter1 = worker.store.countInLab('A201');
    const dedupeOk =
      r1.ok === true &amp;&amp;
      r1.attempts === 2 &amp;&amp;
      r1.duplicate === true &amp;&amp;
      dbCountAfter1 === 1 &amp;&amp;
      binhTimeline.length === 1;

    // 3b. Cắt TCP của Bình -&gt; trong lúc Bình mất mạng, An gửi tin 2 và tin 3 -&gt; Bình nối lại và gọi room:backfill
    const lastSeqBeforeCut = binhTimeline[binhTimeline.length - 1]?.seq || 0;
    const binhDisconnected = waitForEvent(cBinh, 'disconnect', 1500);
    tcpProxy.cutAll();
    await binhDisconnected;

    const r2 = await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin so 2 (luc Binh mat mang)' });
    const r3 = await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin so 3 (luc Binh mat mang)' });

    await connectSocket(cBinh, 2000);
    await delay(50);
    const bf = await cBinh.timeout(1000).emitWithAck('room:backfill', { labId: 'A201', afterSeq: lastSeqBeforeCut });
    if (bf?.ok &amp;&amp; Array.isArray(bf.messages)) {
      binhTimeline = mergeLabMessages(binhTimeline, bf.messages);
    }

    // Kiểm tra Cường không được gọi room:backfill của A201
    const cCuong = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    clients.push(cCuong);
    await connectSocket(cCuong);
    const cuongBf = await cCuong.timeout(1000).emitWithAck('room:backfill', { labId: 'A201', afterSeq: 0 });

    // Kiểm tra mergeLabMessages chống trùng &amp; sắp theo seq
    const mergedDup = mergeLabMessages(binhTimeline, [binhTimeline[0]]);
    const seqs = binhTimeline.map((m) =&gt; m.seq);
    const backfillOk =
      r2.ok &amp;&amp;
      r3.ok &amp;&amp;
      bf?.ok === true &amp;&amp;
      bf.messages.length === 2 &amp;&amp;
      seqs.join(',') === '1,2,3' &amp;&amp;
      mergedDup.length === 3 &amp;&amp;
      cuongBf?.ok === false;

    const pass = dedupeOk &amp;&amp; backfillOk;
    return {
      id: 'M3',
      title: 'Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)',
      maxScore: 2.0,
      score: pass ? 2.0 : 0,
      pass,
      line: &#96;retry(attempts=&#36;{r1.attempts},dup=&#36;{Boolean(r1.duplicate)},dbRows=&#36;{dbCountAfter1}) | backfill(missed=&#36;{bf?.messages?.length ?? 0},seqs=[&#36;{seqs.join(',')}],cuongBlocked=&#36;{cuongBf?.ok === false})&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await tcpProxy.close();
    await worker.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 4 (Mở rộng — 1.5 đ): Presence đa tab Redis, debounce không nháy, không O(N²)
// ===========================================================================
async function testSection4Presence(redisUrl) {
  const tmp = makeTempDb('m4');
  const w1 = await createLabFlowWorker({
    workerId: 'worker-1',
    port: 19186,
    dbPath: tmp.dbPath,
    redisUrl,
    presenceDebounceMs: 260,
  });
  const w2 = await createLabFlowWorker({
    workerId: 'worker-2',
    port: 19187,
    dbPath: tmp.dbPath,
    redisUrl,
    presenceDebounceMs: 260,
  });
  const tcpProxy = await startCuttableTcpProxy(19193, 19186);
  const clients = [];

  try {
    // Bình (A201, B104) và Cường (chỉ B104) lắng nghe presence
    const cBinh = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    const cCuong = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    clients.push(cBinh, cCuong);
    await Promise.all([connectSocket(cBinh), connectSocket(cCuong)]);
    await delay(80);

    const binhEvents = [];
    const cuongEvents = [];
    cBinh.on('presence:update', (e) =&gt; {
      if (e.userId === 'sv_an') binhEvents.push(e.status);
    });
    cCuong.on('presence:update', (e) =&gt; {
      if (e.userId === 'sv_an') cuongEvents.push(e.status);
    });

    // An mở Tab 1 (Worker 1 qua proxy) và Tab 2 (Worker 2)
    const anTab1 = createLabFlowClient('http://127.0.0.1:19193', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const anTab2 = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    clients.push(anTab1, anTab2);
    await connectSocket(anTab1);
    await delay(100);
    await connectSocket(anTab2);
    await delay(100);

    // Đóng Tab 2 (ở Worker 2) trong khi Tab 1 (ở Worker 1) vẫn mở -&gt; KHÔNG được phát offline
    anTab2.disconnect();
    await delay(350);
    const multiTabNoFlicker = binhEvents.join(',') === 'online';

    // Cắt mạng Tab 1 đột ngột (transport close) -&gt; Tab 1 tự nối lại trong &lt; 260 ms -&gt; debounce chặn nháy offline!
    const cutDone = waitForEvent(anTab1, 'disconnect', 1200);
    tcpProxy.cutAll();
    await cutDone;
    await connectSocket(anTab1, 1500);
    await delay(320);
    const debounceNoFlicker = binhEvents.join(',') === 'online';

    // An chủ động ngắt (disconnect hẳn) -&gt; phát offline sau (hoặc ngay lập tức)
    anTab1.io.opts.reconnection = false;
    anTab1.disconnect();
    await delay(350);
    const finalOfflineOk = binhEvents.join(',') === 'online,offline';

    // Cường (chỉ thuộc B104, không thuộc A201) KHÔNG được nhận bất kỳ sự kiện presence nào của An (chống O(N²))
    const audienceScopedOk = cuongEvents.length === 0;

    const pass = multiTabNoFlicker &amp;&amp; debounceNoFlicker &amp;&amp; finalOfflineOk &amp;&amp; audienceScopedOk;
    return {
      id: 'M4',
      title: 'Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;binhSawAn=[&#36;{binhEvents.join(',')}] | cuongSawAn=&#36;{cuongEvents.length} | multiTab=&#36;{multiTabNoFlicker} | debounce=&#36;{debounceNoFlicker}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await tcpProxy.close();
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 5 (Mở rộng — 1.5 đ): Cụm 2 worker + Redis Adapter + Sticky + Adapter API + No Late Attach
// ===========================================================================
async function testSection5ClusterAndSticky(redisUrl) {
  const tmp = makeTempDb('m5');
  const w1 = await createLabFlowWorker({ workerId: 'worker-1', port: 19186, dbPath: tmp.dbPath, redisUrl });
  const w2 = await createLabFlowWorker({ workerId: 'worker-2', port: 19187, dbPath: tmp.dbPath, redisUrl });
  const rrProxy = await startBalancingProxy(19188, [19186, 19187], 'round-robin');
  const clients = [];

  try {
    // 5a. Broadcast xuyên 2 worker + thứ tự seq thống nhất qua Redis INCR
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    clients.push(cAn, cBinh);
    await Promise.all([connectSocket(cAn), connectSocket(cBinh)]);
    await delay(50);

    const binhReceived = [];
    cBinh.on('chat:message', (m) =&gt; binhReceived.push(m));
    await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin tu worker-1 sang worker-2' });
    await delay(150);

    const h1 = await w1.getHealthSnapshot();
    const crossWorkerOk = h1.adapterName === 'RedisAdapter' &amp;&amp; binhReceived.length === 1;

    // 5b. Adapter API xuyên worker: clusterSockets = 2 &amp; revokeUserSessions đá Bình ở Worker 2 từ lệnh gọi trên Worker 1
    const clusterCountOk = h1.clusterSockets === 2 &amp;&amp; h1.localSockets === 1;
    const binhDiscP = waitForEvent(cBinh, 'disconnect', 1200);
    const kicked = await w1.revokeUserSessions('sv_binh');
    let kickReason = 'none';
    try {
      kickReason = await binhDiscP;
    } catch {
      kickReason = 'timeout';
    }
    const revokeOk = kicked &gt;= 1 &amp;&amp; kickReason === 'io server disconnect' &amp;&amp; cBinh.active === false;

    // 5c. Sticky proxy chống HTTP 400 "Session ID unknown" cho polling client
    let rrFails = 0;
    for (let i = 0; i &lt; 4; i += 1) {
      const c = rawClient('http://127.0.0.1:19188', {
        transports: ['polling'],
        reconnection: false,
        timeout: 800,
        auth: { token: signLabToken(USERS.sv_an) },
      });
      clients.push(c);
      try {
        await connectSocket(c, 900);
      } catch {
        rrFails += 1;
      }
      c.disconnect();
    }
    await rrProxy.close();

    const stickyProxy = await startBalancingProxy(19188, [19186, 19187], 'sticky');
    let stickyOkCount = 0;
    try {
      for (let i = 0; i &lt; 4; i += 1) {
        const c = rawClient('http://127.0.0.1:19188', {
          transports: ['polling'],
          reconnection: false,
          timeout: 1200,
          auth: { token: signLabToken(USERS.sv_an) },
          extraHeaders: { 'x-client-ip': &#96;10.0.0.&#36;{i + 1}&#96; },
        });
        clients.push(c);
        try {
          await connectSocket(c, 1200);
          stickyOkCount += 1;
        } catch {
          // fail
        }
        c.disconnect();
      }
    } finally {
      await stickyProxy.close();
    }
    const stickyOk = rrFails &gt; 0 &amp;&amp; stickyOkCount === 4;

    // 5d. Không gắn muộn khi Redis tắt lúc khởi động (degraded=true, giữ fallback Adapter ổn định)
    const wDegraded = await createLabFlowWorker({
      workerId: 'worker-degraded',
      port: 19190,
      dbPath: tmp.dbPath,
      redisUrl: 'redis://127.0.0.1:19198', // cổng không có Redis
      requireRedis: false,
    });
    const hDeg = await wDegraded.getHealthSnapshot();
    await wDegraded.close();
    const fallbackSafeOk = hDeg.degraded === true &amp;&amp; hDeg.adapterName === 'Adapter';

    const pass = crossWorkerOk &amp;&amp; clusterCountOk &amp;&amp; revokeOk &amp;&amp; stickyOk &amp;&amp; fallbackSafeOk;
    return {
      id: 'M5',
      title: 'Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;adapter=&#36;{h1.adapterName} | crossMsg=&#36;{binhReceived.length} | sockets(local=&#36;{h1.localSockets},cluster=&#36;{h1.clusterSockets}) | revoke=&#36;{revokeOk}(&#36;{kickReason}) | sticky(rrFail=&#36;{rrFails}/4,sticky=&#36;{stickyOkCount}/4) | degradedSafe=&#36;{fallbackSafeOk}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await rrProxy.close().catch(() =&gt; {});
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 6 (Mở rộng — 1.0 đ): Signalling gọi video 1-1 Trợ giảng–Sinh viên + TURN + maxHttpBufferSize
// ===========================================================================
async function testSection6WebRtcSignalling(redisUrl) {
  const tmp = makeTempDb('m6');
  const w1 = await createLabFlowWorker({
    workerId: 'worker-1',
    port: 19186,
    dbPath: tmp.dbPath,
    redisUrl,
    ringTimeoutMs: 280,
  });
  const w2 = await createLabFlowWorker({
    workerId: 'worker-2',
    port: 19187,
    dbPath: tmp.dbPath,
    redisUrl,
    ringTimeoutMs: 280,
  });
  const clients = [];

  try {
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cCuong = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    const taTab1 = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.ta_minh) });
    const taTab2 = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.ta_minh) });
    clients.push(cAn, cCuong, taTab1, taTab2);

    await Promise.all([connectSocket(cAn), connectSocket(cCuong), connectSocket(taTab1), connectSocket(taTab2)]);
    await delay(50);

    // 6a. Chặn người ngoài phòng lab (Cường không ở A201) gọi trong A201 + báo offline khi gọi người không online (Bình)
    const badAclCall = await cCuong.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-acl',
      labId: 'A201',
      toUserId: 'ta_minh',
      sdp: 'v=0&#92;r&#92;nm=video 9 RTP/SAVPF 96&#92;r&#92;na=rtpmap:96 VP8/90000&#92;r&#92;n',
    });
    const offlineCall = await cAn.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-off',
      labId: 'A201',
      toUserId: 'sv_binh',
      sdp: 'v=0&#92;r&#92;nm=video 9 RTP/SAVPF 96&#92;r&#92;na=rtpmap:96 VP8/90000&#92;r&#92;n',
    });
    const aclAndOfflineOk = badAclCall?.ok === false &amp;&amp; offlineCall?.ok === false &amp;&amp; offlineCall?.reason === 'offline';

    // 6b. Dumb relay SDP nguyên vẹn + đa tab answered-elsewhere + dọn cuộc gọi ma khi tab giữ cuộc gọi sập
    const offerSdp = 'v=0&#92;r&#92;no=- 1001 2 IN IP4 127.0.0.1&#92;r&#92;nm=video 9 RTP/SAVPF 96&#92;r&#92;na=rtpmap:96 VP8/90000&#92;r&#92;n';
    const incoming1P = waitForEvent(taTab1, 'call:incoming', 1000).catch(() =&gt; null);
    const incoming2P = waitForEvent(taTab2, 'call:incoming', 1000).catch(() =&gt; null);

    const offerAck = await cAn.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-live-1',
      labId: 'A201',
      toUserId: 'ta_minh',
      sdp: offerSdp,
    });
    const [inc1, inc2] = await Promise.all([incoming1P, incoming2P]);
    const sampleInc = inc1 || inc2;
    const sdpIntact = Boolean(inc1 &amp;&amp; inc2) &amp;&amp; sha256Short(sampleInc?.sdp || '') === sha256Short(offerSdp);

    const answeredElsewhereP = waitForEvent(taTab2, 'call:answered-elsewhere', 800).then(
      () =&gt; true,
      () =&gt; false
    );
    const anGotAnswerP = waitForEvent(cAn, 'call:answer', 800).then(
      () =&gt; true,
      () =&gt; false
    );
    await taTab1.timeout(1000).emitWithAck('call:answer', {
      callId: 'call-live-1',
      toUserId: 'sv_an',
      sdp: 'v=0&#92;r&#92;na=answer-vp8&#92;r&#92;n',
    });
    await anGotAnswerP;
    const elsewhereOk = await answeredElsewhereP;

    // Tab 1 của TA (đang nói) sập bất ngờ dù Tab 2 vẫn mở -&gt; An phải nhận call:end(peer-disconnected)
    const ghostEndP = waitForEvent(cAn, 'call:end', 1200);
    taTab1.io.opts.reconnection = false;
    taTab1.disconnect();
    let ghostReason = 'none';
    try {
      const ev = await ghostEndP;
      ghostReason = ev?.reason || 'missing';
    } catch {
      ghostReason = 'timeout';
    }
    const ghostCleanupOk = ghostReason === 'peer-disconnected';

    // 6c. Ringing timeout (không ai bắt máy) -&gt; trả no-answer
    const noAnswerP = waitForEvent(cAn, 'call:end', 1200);
    await cAn.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-timeout-1',
      labId: 'A201',
      toUserId: 'ta_minh',
      sdp: offerSdp,
    });
    let timeoutReason = 'none';
    try {
      const ev = await noAnswerP;
      timeoutReason = ev?.reason || 'missing';
    } catch {
      timeoutReason = 'timeout';
    }
    const ringTimeoutOk = timeoutReason === 'no-answer';

    // 6d. Hàng đợi Trickle ICE (FIFO) + TURN HMAC-SHA1 chuẩn coturn + trần maxHttpBufferSize &lt;= 65536
    const appliedIce = [];
    const iceQ = createIceCandidateQueue((c) =&gt; appliedIce.push(c));
    iceQ.push('cand-1');
    iceQ.push('cand-2');
    const queuedBeforeReady = iceQ.size();
    const flushed = iceQ.markRemoteReady();
    iceQ.push('cand-3');
    const iceQueueOk = queuedBeforeReady === 2 &amp;&amp; flushed === 2 &amp;&amp; appliedIce.join(',') === 'cand-1,cand-2,cand-3';

    const fixedNow = 1765000000000;
    const turnGood = generateTurnCredentials('sv_an', DEMO_TURN_SECRET, 600, fixedNow);
    const turnEntry = turnGood.iceServers.find((s) =&gt; s.username);
    const expectedUser = &#96;&#36;{Math.floor(fixedNow / 1000) + 600}:sv_an&#96;;
    const expectedCred = crypto.createHmac('sha1', DEMO_TURN_SECRET).update(expectedUser).digest('base64');
    const turnFallback = generateTurnCredentials('sv_an', '', 600, fixedNow);
    const turnOk =
      turnEntry?.username === expectedUser &amp;&amp;
      turnEntry?.credential === expectedCred &amp;&amp;
      turnFallback.iceServers.every((s) =&gt; !s.credential);

    const bufferCapOk = w1.io.engine.opts.maxHttpBufferSize &lt;= 64 * 1024;

    const pass =
      offerAck?.ok === true &amp;&amp;
      aclAndOfflineOk &amp;&amp;
      sdpIntact &amp;&amp;
      elsewhereOk &amp;&amp;
      ghostCleanupOk &amp;&amp;
      ringTimeoutOk &amp;&amp;
      iceQueueOk &amp;&amp;
      turnOk &amp;&amp;
      bufferCapOk;

    return {
      id: 'M6',
      title: 'WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)',
      maxScore: 1.0,
      score: pass ? 1.0 : 0,
      pass,
      line: &#96;aclOff=&#36;{aclAndOfflineOk} | sdpIntact=&#36;{sdpIntact} | multiTab=&#36;{elsewhereOk} | ghost=&#36;{ghostReason} | ringTimeout=&#36;{timeoutReason} | iceQ=&#36;{iceQueueOk} | turn=&#36;{turnOk} | maxBuf=&#36;{w1.io.engine.opts.maxHttpBufferSize}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 7 (Mở rộng — 1.0 đ): Trang chẩn đoán /diagnostics &amp; /health/socket + Chọn kênh kiến trúc
// ===========================================================================
async function testSection7DiagnosticsAndArch(redisUrl) {
  const tmp = makeTempDb('m7');
  const w1 = await createLabFlowWorker({ workerId: 'worker-1', port: 19186, dbPath: tmp.dbPath, redisUrl });
  const w2 = await createLabFlowWorker({ workerId: 'worker-2', port: 19187, dbPath: tmp.dbPath, redisUrl });
  const clients = [];

  try {
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    clients.push(cAn, cBinh);
    await Promise.all([connectSocket(cAn), connectSocket(cBinh)]);
    await delay(50);

    // 7a. Không có x-admin-token -&gt; 401; có đúng token -&gt; 200, KHÔNG lộ secret, đủ trường chẩn đoán
    const unauthHealth = await httpGet(19186, '/health/socket');
    const unauthDiag = await httpGet(19186, '/diagnostics');
    const authHeaders = { 'x-admin-token': DEMO_ADMIN_TOKEN };
    const authHealth = await httpGet(19186, '/health/socket', authHeaders);
    const authDiag = await httpGet(19186, '/diagnostics', authHeaders);

    let healthJson = null;
    try {
      healthJson = JSON.parse(authHealth.body);
    } catch {
      healthJson = null;
    }

    const noSecretLeak =
      !authHealth.body.includes(DEMO_TOKEN_SECRET) &amp;&amp;
      !authHealth.body.includes(DEMO_ADMIN_TOKEN) &amp;&amp;
      !authDiag.body.includes(DEMO_TOKEN_SECRET) &amp;&amp;
      !authDiag.body.includes(DEMO_ADMIN_TOKEN);

    const authGuardOk = unauthHealth.status === 401 &amp;&amp; unauthDiag.status === 401 &amp;&amp; authHealth.status === 200 &amp;&amp; authDiag.status === 200;
    const healthFieldsOk =
      healthJson?.workerId === 'worker-1' &amp;&amp;
      healthJson?.adapterName === 'RedisAdapter' &amp;&amp;
      healthJson?.localSockets === 1 &amp;&amp;
      healthJson?.clusterSockets === 2 &amp;&amp;
      typeof healthJson?.metrics?.inMessages === 'number';

    const diagHtmlOk =
      authDiag.body.includes('LabFlow Live Room') &amp;&amp;
      authDiag.body.includes('RedisAdapter') &amp;&amp;
      authDiag.body.includes('Q1') &amp;&amp;
      authDiag.body.includes('Q4');

    // 7b. Kiểm ma trận chọn kênh kiến trúc (Chương 6, 8, 9, 11)
    const archChecks = [
      decideRealtimeChannel({ kind: 'lab-chat-room' }) === 'socket-io',
      decideRealtimeChannel({ kind: 'collaborative-lab-report' }) === 'yjs-crdt',
      decideRealtimeChannel({ kind: 'esp32-sensor-telemetry' }) === 'raw-ws-bridge',
      decideRealtimeChannel({ kind: 'equipment-deposit-payment' }) === 'http-hybrid',
    ];
    const archOk = archChecks.every(Boolean);

    const pass = authGuardOk &amp;&amp; noSecretLeak &amp;&amp; healthFieldsOk &amp;&amp; diagHtmlOk &amp;&amp; archOk;
    return {
      id: 'M7',
      title: 'Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)',
      maxScore: 1.0,
      score: pass ? 1.0 : 0,
      pass,
      line: &#96;auth401=&#36;{unauthHealth.status}/&#36;{unauthDiag.status} | ok200=&#36;{authHealth.status}/&#36;{authDiag.status} | noSecretLeak=&#36;{noSecretLeak} | fields=&#36;{healthFieldsOk} | html=&#36;{diagHtmlOk} | arch=&#36;{archChecks.filter(Boolean).length}/4&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// Chế độ PROBE: kiểm tra HTTP handshake Engine.IO + /health/socket + /diagnostics
// ===========================================================================
async function runHttpProbe() {
  const tmp = makeTempDb('probe');
  const redis = await batRedisTam(19185);
  const redisUrl = &#96;redis://127.0.0.1:&#36;{redis.port}&#96;;
  const worker = await createLabFlowWorker({ workerId: 'worker-probe', port: 19191, dbPath: tmp.dbPath, redisUrl });
  try {
    const hs = await httpGet(19191, '/socket.io/?EIO=4&amp;transport=polling');
    const normalizedHs = hs.body.replace(/"sid":"[^"]+"/, '"sid":"&lt;EIO_SID&gt;"');
    const h401 = await httpGet(19191, '/health/socket');
    const h200 = await httpGet(19191, '/health/socket', { 'x-admin-token': DEMO_ADMIN_TOKEN });
    const d200 = await httpGet(19191, '/diagnostics', { 'x-admin-token': DEMO_ADMIN_TOKEN });

    console.log('=== PROBE CHAN DOAN LABFLOW LIVE ROOM (PORT 19191) ===');
    console.log(&#96;[1] GET /socket.io/?EIO=4&amp;transport=polling -&gt; HTTP &#36;{hs.status}&#96;);
    console.log(&#96;    body=&#36;{normalizedHs}&#96;);
    console.log(&#96;[2] GET /health/socket (khong token)        -&gt; HTTP &#36;{h401.status}&#96;);
    console.log(&#96;[3] GET /health/socket (x-admin-token)      -&gt; HTTP &#36;{h200.status}&#96;);
    console.log(&#96;    body=&#36;{h200.body}&#96;);
    console.log(&#96;[4] GET /diagnostics (x-admin-token)        -&gt; HTTP &#36;{d200.status} | bytes=&#36;{Buffer.byteLength(d200.body)} | hasQ1Q4=&#36;{d200.body.includes('Q1') &amp;&amp; d200.body.includes('Q4')}&#96;);
  } finally {
    await worker.close();
    await redis.tat();
    tmp.cleanup();
  }
}

async function main() {
  const mode = process.argv[2] || 'full';
  if (mode === 'probe') {
    await runHttpProbe();
    return;
  }

  const results = [];
  console.log(&#96;=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: &#36;{mode.toUpperCase()}) ===&#96;);

  const safeRun = async (id, title, maxScore, fn) =&gt; {
    try {
      return await fn();
    } catch (err) {
      return {
        id,
        title,
        maxScore,
        score: 0,
        pass: false,
        line: &#96;ERROR: &#36;{err?.message || String(err)}&#96;,
      };
    }
  };

  results.push(await safeRun('M1', 'Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)', 1.5, () =&gt; testSection1AuthAndTransport()));
  results.push(await safeRun('M2', 'Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)', 1.5, () =&gt; testSection2RoomsAndAcl()));
  results.push(await safeRun('M3', 'Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)', 2.0, () =&gt; testSection3AckDedupeBackfill()));

  if (mode === 'full' || mode === 'all' || mode === 'diagnose') {
    const redis = await batRedisTam(19185);
    const redisUrl = &#96;redis://127.0.0.1:&#36;{redis.port}&#96;;
    const { default: Redis } = await import('ioredis');
    const cleaner = new Redis(redisUrl);
    try {
      await cleaner.flushdb();
      results.push(await safeRun('M4', 'Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)', 1.5, () =&gt; testSection4Presence(redisUrl)));
      await cleaner.flushdb();
      results.push(await safeRun('M5', 'Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)', 1.5, () =&gt; testSection5ClusterAndSticky(redisUrl)));
      await cleaner.flushdb();
      results.push(await safeRun('M6', 'WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)', 1.0, () =&gt; testSection6WebRtcSignalling(redisUrl)));
      await cleaner.flushdb();
      results.push(await safeRun('M7', 'Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)', 1.0, () =&gt; testSection7DiagnosticsAndArch(redisUrl)));
    } finally {
      cleaner.disconnect();
      await redis.tat();
    }
  }

  let totalScore = 0;
  let maxTotal = 0;
  let passCount = 0;
  for (const r of results) {
    totalScore += r.score;
    maxTotal += r.maxScore;
    if (r.pass) passCount += 1;
    console.log(&#96;[&#36;{r.id}] &#36;{r.pass ? 'PASS' : 'FAIL'} (&#36;{r.score.toFixed(1)}/&#36;{r.maxScore.toFixed(1)}) — &#36;{r.title}&#96;);
    console.log(&#96;     &#36;{r.line}&#96;);
  }

  const allPass = passCount === results.length;
  console.log(&#96;=== TONG KET (&#36;{mode.toUpperCase()}): &#36;{passCount}/&#36;{results.length} muc PASS | Diem tu dong: &#36;{totalScore.toFixed(1)}/&#36;{maxTotal.toFixed(1)} ===&#96;);
  process.exit(allPass ? 0 : 1);
}

main().catch((err) =&gt; {
  console.error('LOI KHONG MONG DOI:', err);
  process.exit(1);
});</code></pre>
</details>

<p><strong>2. Editable assignment file 1/2 — <code>chay/io-du-an-cuoi-khoa/khoi-dau/labflow-live-room.mjs</code>:</strong> Copy verbatim, then complete <code>TODO 1</code>–<code>TODO 3a</code> (PE mode) and <code>TODO 4</code>–<code>TODO 7</code> (Extended mode):</p>
<pre><code class="language-javascript">// chay/io-du-an-cuoi-khoa/khoi-dau/labflow-live-room.mjs
// KHUNG KHỞI ĐẦU — Dự án cuối khoá: LabFlow Live Room
// Tệp này cố ý chứa 7 nhóm lỗi điển hình từ bản dựng vội của đội dự án.
// Nhiệm vụ của bạn: sửa từng phần (PE 3 giờ làm Mục 1–3; Bản mở rộng làm đủ Mục 1–7)
// cho tới khi &#96;node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe&#96; (và &#96;full&#96;) báo PASS.
import crypto from 'node:crypto';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { Server } from 'socket.io';
import {
  DEMO_ADMIN_TOKEN,
  DEMO_TOKEN_SECRET,
  DEMO_TURN_SECRET,
  LABS,
  USERS,
  canAccessLab,
  getUserLabs,
  verifyLabToken,
} from './du-lieu-mau.mjs';

// ---------------------------------------------------------------------------
// MỤC 1 (Chương 1, 2, 10): Trích xuất token an toàn (3 nguồn, cấm query string)
// ---------------------------------------------------------------------------
export function extractAuthToken(handshake) {
  // TODO 1: Sửa lỗi bảo mật &amp; bổ sung đủ 3 nguồn theo đúng thứ tự ưu tiên:
  //   1) Cookie &#96;lf_token=...&#96;
  //   2) Header &#96;Authorization: Bearer &lt;token&gt;&#96;
  //   3) &#96;handshake.auth.token&#96;
  // QUAN TRỌNG: TUYỆT ĐỐI không đọc token từ URL query string (?token=...).
  return handshake?.query?.token || null;
}

// ---------------------------------------------------------------------------
// MỤC 2 (Chương 3, 10): Tạo tên room an toàn (chống room:undefined)
// ---------------------------------------------------------------------------
export function buildRoomName(prefix, id) {
  // TODO 2: Chặn undefined, null, chuỗi rỗng, NaN hoặc id không hợp lệ bằng cách ném Error.
  return &#96;&#36;{prefix}:&#36;{id}&#96;;
}

// ---------------------------------------------------------------------------
// MỤC 5 (Chương 2, 10): Chọn worker sticky cho proxy cân bằng tải
// ---------------------------------------------------------------------------
export function createStickyBalancer(targets, mode = 'round-robin') {
  let rr = 0;
  // TODO 5b: Hỗ trợ chế độ sticky tránh HTTP 400 "Session ID unknown" cho client polling.
  // Khi mode === 'sticky', mọi request cùng sid (hoặc cùng IP khi chưa có sid) phải về đúng một worker.
  return function pickTarget(req) {
    const picked = targets[rr % targets.length];
    rr += 1;
    return picked;
  };
}

// ---------------------------------------------------------------------------
// MỤC 6 (Chương 7): Sinh khoá TURN ngắn hạn chuẩn coturn (use-auth-secret)
// ---------------------------------------------------------------------------
export function generateTurnCredentials(userId, secret = DEMO_TURN_SECRET, ttlSec = 600, nowMs = Date.now()) {
  // TODO 6b: Sửa lỗi định dạng username/TTL và bỏ mật khẩu tĩnh khi thiếu secret.
  // Khi secret trống, chỉ trả về danh sách STUN (không phát sinh credential tĩnh).
  if (!secret) {
    return {
      iceServers: [
        { urls: 'stun:stun.labflow.local:3478' },
        { urls: 'turn:turn.labflow.local:3478', username: 'dev', credential: 'static-dev-password' },
      ],
    };
  }
  return {
    iceServers: [
      { urls: 'stun:stun.labflow.local:3478' },
      {
        urls: ['turn:turn.labflow.local:3478?transport=udp', 'turn:turn.labflow.local:3478?transport=tcp'],
        username: &#96;&#36;{userId}-&#36;{nowMs}&#96;,
        credential: crypto.createHash('md5').update(&#96;&#36;{userId}:&#36;{secret}&#96;).digest('hex'),
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// MỤC 7 (Chương 6, 8, 9, 11): Chọn kênh realtime đúng cho từng tính năng
// ---------------------------------------------------------------------------
export function decideRealtimeChannel(feature) {
  // TODO 7b: &#96;feature&#96; là object &#96;{ kind: string }&#96; với 4 giá trị kiểm thử:
  //   - 'lab-chat-room'             -&gt; 'socket-io'
  //   - 'collaborative-lab-report'  -&gt; 'yjs-crdt'      (soạn thảo cộng tác, KHÔNG dùng event Socket.IO)
  //   - 'esp32-sensor-telemetry'    -&gt; 'raw-ws-bridge' (vi điều khiển tài nguyên thấp, KHÔNG dùng Socket.IO trực tiếp)
  //   - 'equipment-deposit-payment' -&gt; 'http-hybrid'   (thanh toán cần idempotency, KHÔNG gửi qua emit trần)
  // Đọc an toàn cả object lẫn string:
  //   const kind = (typeof feature === 'string' ? feature : String(feature?.kind || '')).toLowerCase();
  return 'socket-io';
}

// ---------------------------------------------------------------------------
// Kho lưu tin nhắn SQLite dùng chung giữa các worker
// ---------------------------------------------------------------------------
export function createMessageStore(dbPath) {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 3000;');
  // TODO 3a: Thêm ràng buộc chống trùng theo message_id để retry không bao giờ chèn 2 dòng.
  db.exec(&#96;
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT NOT NULL,
      lab_id TEXT NOT NULL,
      seq INTEGER NOT NULL,
      sender_id TEXT NOT NULL,
      text TEXT NOT NULL
    );
  &#96;);

  const insertStmt = db.prepare(&#96;
    INSERT INTO messages (message_id, lab_id, seq, sender_id, text)
    VALUES (?, ?, ?, ?, ?)
  &#96;);
  const selectByIdStmt = db.prepare(&#96;
    SELECT message_id AS messageId, lab_id AS labId, seq, sender_id AS senderId, text
    FROM messages WHERE message_id = ?
  &#96;);
  const backfillStmt = db.prepare(&#96;
    SELECT message_id AS messageId, lab_id AS labId, seq, sender_id AS senderId, text
    FROM messages WHERE lab_id = ? AND seq &gt; ? ORDER BY seq ASC LIMIT ?
  &#96;);
  const countRoomStmt = db.prepare(&#96;SELECT COUNT(*) AS cnt FROM messages WHERE lab_id = ?&#96;);
  const maxSeqStmt = db.prepare(&#96;SELECT COALESCE(MAX(seq), 0) AS maxSeq FROM messages WHERE lab_id = ?&#96;);

  return {
    saveMessage({ messageId, labId, seq, senderId, text }) {
      // TODO 3a: Sửa thành ghi nguyên tử + khử trùng; trả về { duplicate: boolean, row }.
      insertStmt.run(messageId, labId, seq, senderId, text);
      return { duplicate: false, row: { messageId, labId, seq, senderId, text } };
    },
    getByMessageId(messageId) {
      return selectByIdStmt.get(messageId) || null;
    },
    getBackfill(labId, afterSeq = 0, limit = 50) {
      return backfillStmt.all(labId, afterSeq, limit);
    },
    countInLab(labId) {
      return Number(countRoomStmt.get(labId)?.cnt || 0);
    },
    nextLocalSeq(labId) {
      return Number(maxSeqStmt.get(labId)?.maxSeq || 0) + 1;
    },
    close() {
      db.close();
    },
  };
}

// ---------------------------------------------------------------------------
// Máy chủ chính LabFlow Live Room (1 worker)
// ---------------------------------------------------------------------------
export async function createLabFlowWorker(options = {}) {
  const {
    workerId = 'worker-1',
    port = 19186,
    dbPath = ':memory:',
    redisUrl = null,
    requireRedis = false,
    tokenSecret = DEMO_TOKEN_SECRET,
    adminToken = DEMO_ADMIN_TOKEN,
    turnSecret = DEMO_TURN_SECRET,
    presenceDebounceMs = 250,
    ringTimeoutMs = 300,
    pingInterval = 25000,
    pingTimeout = 20000,
    maxHttpBufferSize = 1e6, // TODO 6c: Đặt trần an toàn nhỏ hơn (vd 64 KB) để chặn lạm dụng đẩy media/payload lớn qua Socket.IO
    simulateDropAckOnce = false,
  } = options;

  const store = createMessageStore(dbPath);
  const metrics = {
    inMessages: 0,
    outMessages: 0,
    authRejected: 0,
    duplicateBlocked: 0,
    presenceBroadcasts: 0,
    callsActive: 0,
  };

  let droppedAckOnce = false;
  // TODO 5 &amp; 7: Đừng gán cứng adapterName; đọc động io.of('/').adapter.constructor.name trong buildHealthSnapshot()
  let adapterName = 'Adapter';
  let degraded = false;

  // Trạng thái cục bộ hỏng của khung khởi đầu (không chia sẻ qua Redis giữa các worker)
  const localOnlineUsers = new Set();
  const activeCalls = new Map();

  // HTTP server cho /health/socket, /diagnostics, /api/ice-servers
  const httpServer = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url || '/', &#96;http://127.0.0.1:&#36;{port}&#96;);

    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/ice-servers') {
      const userId = url.searchParams.get('userId') || 'anonymous';
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(generateTurnCredentials(userId, turnSecret)));
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/health/socket') {
      // TODO 5 &amp; 7a: Bảo vệ bằng x-admin-token, KHÔNG trả tokenSecret/adminToken,
      // và dùng chung một hàm buildHealthSnapshot() (đọc động io.of('/').adapter.constructor.name
      // và (await io.fetchSockets()).length) cho cả GET /health/socket lẫn worker.getHealthSnapshot().
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: true,
          workerId,
          adapterName,
          degraded,
          tokenSecret, // LỖI LIỆT CẤY SẴN: lộ khoá bí mật ra endpoint chẩn đoán!
          localSockets: io.sockets.sockets.size,
          clusterSockets: io.sockets.sockets.size,
          metrics,
        })
      );
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/diagnostics') {
      // TODO 7a: Bảo vệ bằng x-admin-token và trả trang HTML chẩn đoán có đủ thông tin worker, adapter, phòng lab &amp; cây Q1-Q4.
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(&#96;&lt;html&gt;&lt;body&gt;&lt;h1&gt;Diagnostics&lt;/h1&gt;&lt;pre&gt;secret=&#36;{tokenSecret}&lt;/pre&gt;&lt;/body&gt;&lt;/html&gt;&#96;);
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'NOT_FOUND' }));
  });

  const io = new Server(httpServer, {
    pingInterval,
    pingTimeout,
    maxHttpBufferSize,
  });

  // TODO 5a: Gắn @socket.io/redis-adapter TRƯỚC khi httpServer.listen() khi có redisUrl.
  // Nhớ tạo 2 client pub/sub tách biệt, gắn handler 'error' cho cả hai,
  // và TUYỆT ĐỐI không gắn muộn sau khi worker đã mở cổng nếu Redis chết lúc khởi động.

  // MỤC 1: Middleware xác thực
  io.use((socket, next) =&gt; {
    // TODO 1: Dùng extractAuthToken(socket.handshake) + verifyLabToken trong try/catch,
    // gán socket.data.user = { userId, role }, tăng metrics.authRejected khi lỗi, luôn gọi next().
    const token = extractAuthToken(socket.handshake);
    if (!token) {
      metrics.authRejected += 1;
      return next(new Error('AUTH_MISSING'));
    }
    const user = verifyLabToken(token, tokenSecret); // Lỗi cấy sẵn: không bọc try/catch
    socket.data.user = user;
    next();
  });

  io.on('connection', async (socket) =&gt; {
    const { userId, role } = socket.data.user;

    // Lỗi cấy sẵn Mục 1: await trước khi gắn socket.on dễ làm rơi sự kiện gửi sớm
    await new Promise((r) =&gt; setTimeout(r, 20));

    // TODO 2: Tự join phòng cá nhân user:&lt;userId&gt; và các phòng lab hợp lệ của user (Pattern 1 — Chương 1.5).
    socket.join(&#96;user:&#36;{userId}&#96;);

    // TODO 4: Thay sự kiện presence O(N²) dưới đây bằng đếm tham chiếu đa tab + debounce + emitPresenceToAudience.
    localOnlineUsers.add(userId);
    metrics.presenceBroadcasts += io.sockets.sockets.size;
    io.emit('presence:update', { userId, status: 'online' });

    // MỤC 2: Join / Leave phòng lab có kiểm quyền
    socket.on('room:join', (payload, ack) =&gt; {
      const labId = payload?.labId;
      // TODO 2: Chặn labId không hợp lệ &amp; kiểm canAccessLab(userId, labId) trước khi join.
      socket.join(buildRoomName('lab', labId));
      if (typeof ack === 'function') ack({ ok: true, room: buildRoomName('lab', labId) });
    });

    socket.on('room:leave', (payload, ack) =&gt; {
      const labId = payload?.labId;
      socket.leave(buildRoomName('lab', labId));
      if (typeof ack === 'function') ack({ ok: true });
    });

    // MỤC 3: Gửi tin nhắn có ack + khử trùng + thứ tự seq
    socket.on('chat:send', async (payload, ack) =&gt; {
      metrics.inMessages += 1;
      const { messageId, labId, text } = payload || {};
      // TODO 2 &amp; 3: Kiểm quyền phòng, validate messageId &amp; text, cấp seq toàn cụm (Redis INCR nếu có Redis),
      // lưu không trùng, phát 'chat:message' tới phòng lab:&lt;labId&gt; đúng 1 lần, và luôn gọi ack (trừ nhánh test rớt ack đầu).
      const seq = store.nextLocalSeq(labId);
      const { row } = store.saveMessage({ messageId, labId, seq, senderId: userId, text });
      metrics.outMessages += 1;
      io.to(buildRoomName('lab', labId)).emit('chat:message', row);
      if (simulateDropAckOnce &amp;&amp; !droppedAckOnce) {
        droppedAckOnce = true;
        return; // cố ý không gọi ack lần đầu để kiểm thử retry
      }
      if (typeof ack === 'function') ack({ ok: true, duplicate: false, ...row });
    });

    // MỤC 3: Bù tin bị lỡ sau reconnect
    socket.on('room:backfill', (payload, ack) =&gt; {
      // TODO 3: Kiểm quyền phòng rồi trả về các tin có seq &gt; afterSeq.
      if (typeof ack === 'function') ack({ ok: false, error: 'NOT_IMPLEMENTED', messages: [] });
    });

    // MỤC 6: Báo hiệu gọi video 1-1 giữa trợ giảng và sinh viên
    socket.on('call:offer', async (payload, ack) =&gt; {
      const { callId, labId, toUserId, sdp } = payload || {};
      // TODO 6a: Kiểm quyền phòng lab cho cả 2 phía, kiểm offline/busy, giữ NGUYÊN sdp (không sửa!),
      // cài timeout đổ chuông ringTimeoutMs và quản lý đa tab + cuộc gọi ma khi disconnect.
      const mungedSdp = String(sdp || '').replace('VP8', 'H264'); // Lỗi cấy sẵn: sửa SDP!
      activeCalls.set(callId, { callId, labId, fromUserId: userId, toUserId, state: 'ringing' });
      metrics.callsActive = activeCalls.size;
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:incoming', { callId, labId, fromUserId: userId, sdp: mungedSdp });
      if (typeof ack === 'function') ack({ ok: true, callId });
    });

    socket.on('call:answer', (payload, ack) =&gt; {
      const { callId, toUserId, sdp } = payload || {};
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:answer', { callId, fromUserId: userId, sdp });
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('call:ice', (payload) =&gt; {
      const { callId, toUserId, candidate } = payload || {};
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:ice', { callId, fromUserId: userId, candidate });
    });

    socket.on('call:end', (payload, ack) =&gt; {
      const { callId, toUserId, reason = 'hangup' } = payload || {};
      activeCalls.delete(callId);
      metrics.callsActive = activeCalls.size;
      if (toUserId) io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:end', { callId, reason });
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('disconnect', () =&gt; {
      // Lỗi cấy sẵn Mục 4: phát offline ngay lập tức cho mọi người mà không đếm tab hay debounce!
      localOnlineUsers.delete(userId);
      metrics.presenceBroadcasts += io.sockets.sockets.size;
      io.emit('presence:update', { userId, status: 'offline' });
    });

    socket.emit('session:ready', {
      workerId,
      userId,
      role,
      labs: getUserLabs(userId),
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.once('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    workerId,
    port,
    io,
    httpServer,
    store,
    metrics,
    // TODO 5 &amp; 7: Dùng chung một hàm buildHealthSnapshot() đọc động
    //   adapterName: io.of('/').adapter.constructor.name
    //   clusterSockets: (await io.fetchSockets()).length
    // cho cả getHealthSnapshot() (M5 kiểm trực tiếp hàm này) lẫn GET /health/socket (M7).
    getHealthSnapshot: async () =&gt; ({
      workerId,
      adapterName,
      degraded,
      localSockets: io.sockets.sockets.size,
      clusterSockets: io.sockets.sockets.size,
    }),
    // TODO 5c: Thu hồi mọi phiên của một user xuyên toàn cụm bằng Adapter API
    async revokeUserSessions(targetUserId) {
      return 0;
    },
    async close() {
      // TODO 5d: Đóng io, httpServer, Redis clients và SQLite gọn gàng (graceful shutdown).
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      httpServer.closeAllConnections?.();
      store.close();
    },
  };
}</code></pre>

<p><strong>3. Editable assignment file 2/2 — <code>chay/io-du-an-cuoi-khoa/khoi-dau/client-sdk.mjs</code>:</strong> Copy verbatim, then complete <code>TODO 1b</code>, <code>1c</code>, <code>3b</code>, <code>3c</code> (PE mode) and <code>TODO 6c</code> (Extended mode):</p>
<pre><code class="language-javascript">// chay/io-du-an-cuoi-khoa/khoi-dau/client-sdk.mjs
// KHUNG KHỞI ĐẦU — Client SDK cho LabFlow Live Room (chạy trong Node với socket.io-client 4.8.3)
import crypto from 'node:crypto';
import { io as createClient } from 'socket.io-client';

/**
 * TODO 1b: Xây dựng tuỳ chọn kết nối resilient:
 * - Gửi token qua auth dạng hàm (để tự lấy token mới nhất khi reconnect)
 * - Không truyền token qua URL query
 * - Cho phép lùi về polling nếu proxy chặn WebSocket Upgrade
 */
export function createLabFlowClient(url, { getToken, extraHeaders, transports = ['websocket', 'polling'] } = {}) {
  return createClient(url, {
    transports,
    query: { token: typeof getToken === 'function' ? getToken() : '' }, // Lỗi cấy sẵn: đưa token vào query string
    extraHeaders,
    reconnection: true,
    reconnectionDelay: 60,
    reconnectionDelayMax: 150,
    timeout: 1500,
  });
}

/**
 * TODO 1c: Phân biệt lỗi xác thực (nên logout / dừng nối lại) với lỗi mạng (giữ phiên chờ nối lại).
 */
export function classifyConnectError(err, socketActive) {
  return { isAuthError: true, shouldLogout: true }; // Lỗi cấy sẵn: lỗi mạng cũng gọi logout!
}

/**
 * TODO 3b: Gửi tin nhắn có ack + timeout + retry nhưng GIỮ NGUYÊN 1 messageId xuyên suốt các lần thử.
 */
export async function sendMessageReliable(socket, { labId, text }, { timeoutMs = 250, maxAttempts = 3 } = {}) {
  let lastError = null;
  for (let attempt = 1; attempt &lt;= maxAttempts; attempt += 1) {
    // Lỗi cấy sẵn: tạo messageId MỚI ở mỗi vòng retry -&gt; gây trùng tin!
    const messageId = crypto.randomUUID();
    try {
      const ack = await socket.timeout(timeoutMs).emitWithAck('chat:send', { messageId, labId, text });
      return { ...ack, attempts: attempt, messageId };
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('SEND_FAILED');
}

/**
 * TODO 3c: Gộp tin nhắn từ realtime và room:backfill mà không bị trùng và luôn đúng thứ tự seq tăng dần.
 */
export function mergeLabMessages(existing, incoming) {
  return [...existing, ...incoming]; // Lỗi cấy sẵn: không khử trùng theo messageId và không sắp theo seq
}

/**
 * TODO 6c: Hàng đợi Trickle ICE giữ ứng viên đến sớm trước khi có remoteDescription rồi xả theo FIFO.
 */
export function createIceCandidateQueue(onApply) {
  let hasRemote = false;
  return {
    push(candidate) {
      // Lỗi cấy sẵn: vứt bỏ ứng viên đến sớm khi chưa có remoteDescription!
      if (hasRemote) onApply(candidate);
    },
    markRemoteReady() {
      hasRemote = true;
      return 0;
    },
    size() {
      return 0;
    },
  };
}</code></pre>

<h3>🗺 Milestones</h3>
<p>Follow the six ordered milestones below. Complete Milestones 1–3 cleanly before starting the cluster/signalling milestones so every layer stands on a solid foundation.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Milestone 1</span><span class="lz-t">Baseline &amp; Auth (M1)</span><span class="lz-d">Run <code>kiem-thu.mjs pe</code> for Mode A baseline (<code>0/3 PASS</code>, no Redis) — or check <code>redis-server --version</code> and run <code>full</code> (<code>0/7 PASS</code>) for Mode B. Harden 3-source auth, kill query tokens, guard <code>io.use()</code>, fix proxy fallback &amp; dynamic token refresh.</span></div>
<div class="lz-step"><span class="lz-k">Milestone 2</span><span class="lz-t">Rooms &amp; ACL (M2)</span><span class="lz-d">Guard <code>buildRoomName</code>, register listeners synchronously, auto-rejoin permitted rooms, and block <code>sv_cuong</code> from <code>A201</code>.</span></div>
<div class="lz-step"><span class="lz-k">Milestone 3</span><span class="lz-t">Reliable Chat — PE Gate (M3)</span><span class="lz-d">Add SQLite uniqueness, monotonic <code>seq</code>, single-UUID retries, and <code>room:backfill</code>. Pass <code>kiem-thu.mjs pe</code> (3/3 PASS).</span></div>
<div class="lz-step"><span class="lz-k">Milestone 4</span><span class="lz-t">Presence &amp; Cluster (M4–M5)</span><span class="lz-d">Move multi-tab presence + debounce to Redis with audience routing; wire Redis adapter before <code>listen()</code>, sticky proxy, Adapter API, and graceful shutdown.</span></div>
<div class="lz-step"><span class="lz-k">Milestone 5</span><span class="lz-t">WebRTC Signalling (M6)</span><span class="lz-d">Remove SDP munging, store cluster call state in Redis, handle offline/busy/timeout/multi-tab/ghost calls, add FIFO ICE queue, TURN HMAC-SHA1, and 64 KB buffer cap.</span></div>
<div class="lz-step"><span class="lz-k">Milestone 6</span><span class="lz-t">Diagnostics &amp; Defence (M7)</span><span class="lz-d">Lock down <code>/diagnostics</code> &amp; <code>/health/socket</code> (remove secret leaks), complete channel selector, pass <code>full</code> + <code>probe</code>, and prepare defence answers.</span></div>
</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">PE Core Checkpoint (M1 + M2 + M3 = 5.0 pts)</div><div class="lz-nsub">Single worker + SQLite. Proves you can build secure auth, isolated rooms, and zero-duplicate/zero-loss chat under network cuts in 3 hours.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Scale &amp; Presence Checkpoint (M4 + M5 = 3.0 pts)</div><div class="lz-nsub">2 workers + local Redis + sticky proxy. Proves cross-worker fanout, zero presence flicker, Adapter API revocation, and safe startup fallback.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Production &amp; Operations Checkpoint (M6 + M7 = 2.0 pts)</div><div class="lz-nsub">1-on-1 TA video call signalling, ephemeral TURN, 64 KB cap, admin-only <code>/diagnostics</code>, and Q1–Q4 + multi-channel architecture boundaries.</div></div></div>
</div>

<h3>🧪 Acceptance tests</h3>
<p>Never edit <code>kiem-thu.mjs</code>. Run the commands below from the workspace root at each stage to see your exact progress and automated score.</p>
<pre><code class="language-bash"># Step 0a — Mode A baseline (PE 3-hour exam, M1–M3, NO Redis needed; expect 0/3 PASS | 0.0/5.0):
node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe

# Step 0b — Mode B baseline (Extended M1–M7; verify redis-server first, expect 0/7 PASS | 0.0/10.0):
redis-server --version
node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs full

# Step 1 — Mode A verification (PE 3-hour exam gate: expect 3/3 PASS | 5.0/5.0):
node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe

# Step 2 — Mode B verification (Full capstone with local Redis: expect 7/7 PASS | 10.0/10.0):
node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs full

# Step 3 — HTTP wire handshake &amp; diagnostics endpoint probe (Mode B):
node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs probe</code></pre>

<p><strong>Expected output 1a — Mode A untouched baseline (<code>pe</code>, no Redis needed, <code>0/3 PASS</code>):</strong></p>
<div class="out">=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: PE) ===
[M1] FAIL (0.0/1.5) — Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)
     extract3=false | sources(cookie=false,bearer=false,auth=false) | reject(query=false,exp=true,bad=true) | proxyFallback=false(none) | authRefresh=false | errClassify=false
[M2] FAIL (0.0/1.5) — Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)
     roomGuard=0/6 | cuongBlocked(join=false,send=false) | delivery(binh=1,cuong=1) | syncHandler=false
[M3] FAIL (0.0/2.0) — Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)
     ERROR: operation has timed out
=== TONG KET (PE): 0/3 muc PASS | Diem tu dong: 0.0/5.0 ===</div>

<p><strong>Expected output 1b — Mode B untouched baseline (<code>full</code>, requires <code>redis-server</code>, <code>0/7 PASS</code>):</strong> Every line exposes a concrete defect you must diagnose and fix (notice <code>authRefresh=false</code>, <code>cuongSawAn=2</code>, <code>delivery(binh=1,cuong=1)</code>, <code>noSecretLeak=false</code>, <code>adapter=Adapter</code>, <code>maxBuf=1000000</code>):</p>
<div class="out">=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: FULL) ===
[M1] FAIL (0.0/1.5) — Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)
     extract3=false | sources(cookie=false,bearer=false,auth=false) | reject(query=false,exp=true,bad=true) | proxyFallback=false(none) | authRefresh=false | errClassify=false
[M2] FAIL (0.0/1.5) — Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)
     roomGuard=0/6 | cuongBlocked(join=false,send=false) | delivery(binh=1,cuong=1) | syncHandler=false
[M3] FAIL (0.0/2.0) — Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)
     ERROR: operation has timed out
[M4] FAIL (0.0/1.5) — Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)
     binhSawAn=[online,offline] | cuongSawAn=2 | multiTab=false | debounce=false
[M5] FAIL (0.0/1.5) — Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)
     adapter=Adapter | crossMsg=0 | sockets(local=1,cluster=1) | revoke=false(timeout) | sticky(rrFail=4/4,sticky=0/4) | degradedSafe=false
[M6] FAIL (0.0/1.0) — WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)
     aclOff=false | sdpIntact=false | multiTab=false | ghost=timeout | ringTimeout=timeout | iceQ=false | turn=false | maxBuf=1000000
[M7] FAIL (0.0/1.0) — Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)
     auth401=200/200 | ok200=200/200 | noSecretLeak=false | fields=false | html=false | arch=1/4
=== TONG KET (FULL): 0/7 muc PASS | Diem tu dong: 0.0/10.0 ===</div>

<p><strong>Expected output 2 — Passing Mode A (PE 3-Hour Exam, <code>3/3 PASS</code>):</strong></p>
<div class="out">=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: PE) ===
[M1] PASS (1.5/1.5) — Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)
     extract3=true | sources(cookie=true,bearer=true,auth=true) | reject(query=true,exp=true,bad=true) | proxyFallback=true(polling) | authRefresh=true | errClassify=true
[M2] PASS (1.5/1.5) — Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)
     roomGuard=6/6 | cuongBlocked(join=true,send=true) | delivery(binh=1,cuong=0) | syncHandler=true
[M3] PASS (2.0/2.0) — Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)
     retry(attempts=2,dup=true,dbRows=1) | backfill(missed=2,seqs=[1,2,3],cuongBlocked=true)
=== TONG KET (PE): 3/3 muc PASS | Diem tu dong: 5.0/5.0 ===</div>

<p><strong>Expected output 3 — Passing Mode B (Full Extended Capstone, <code>7/7 PASS</code>):</strong></p>
<div class="out">=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: FULL) ===
[M1] PASS (1.5/1.5) — Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)
     extract3=true | sources(cookie=true,bearer=true,auth=true) | reject(query=true,exp=true,bad=true) | proxyFallback=true(polling) | authRefresh=true | errClassify=true
[M2] PASS (1.5/1.5) — Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)
     roomGuard=6/6 | cuongBlocked(join=true,send=true) | delivery(binh=1,cuong=0) | syncHandler=true
[M3] PASS (2.0/2.0) — Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)
     retry(attempts=2,dup=true,dbRows=1) | backfill(missed=2,seqs=[1,2,3],cuongBlocked=true)
[M4] PASS (1.5/1.5) — Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)
     binhSawAn=[online,offline] | cuongSawAn=0 | multiTab=true | debounce=true
[M5] PASS (1.5/1.5) — Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)
     adapter=RedisAdapter | crossMsg=1 | sockets(local=1,cluster=2) | revoke=true(io server disconnect) | sticky(rrFail=4/4,sticky=4/4) | degradedSafe=true
[M6] PASS (1.0/1.0) — WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)
     aclOff=true | sdpIntact=true | multiTab=true | ghost=peer-disconnected | ringTimeout=no-answer | iceQ=true | turn=true | maxBuf=65536
[M7] PASS (1.0/1.0) — Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)
     auth401=401/401 | ok200=200/200 | noSecretLeak=true | fields=true | html=true | arch=4/4
=== TONG KET (FULL): 7/7 muc PASS | Diem tu dong: 10.0/10.0 ===</div>

<p><strong>Expected output 4 — HTTP handshake &amp; diagnostics probe (<code>probe</code>):</strong> Notice the Engine.IO OPEN packet prefix <code>0{...}</code> showing <code>maxPayload:65536</code>, <code>401</code> without <code>x-admin-token</code>, and <code>RedisAdapter</code> JSON/HTML diagnostics with zero leaked secrets:</p>
<div class="out">=== PROBE CHAN DOAN LABFLOW LIVE ROOM (PORT 19191) ===
[1] GET /socket.io/?EIO=4&amp;transport=polling -&gt; HTTP 200
    body=0{"sid":"&lt;EIO_SID&gt;","upgrades":["websocket"],"pingInterval":25000,"pingTimeout":20000,"maxPayload":65536}
[2] GET /health/socket (khong token)        -&gt; HTTP 401
[3] GET /health/socket (x-admin-token)      -&gt; HTTP 200
    body={"ok":true,"workerId":"worker-probe","adapterName":"RedisAdapter","degraded":false,"localSockets":0,"clusterSockets":0,"rooms":{"lab:A201":{"local":0,"cluster":0},"lab:B104":{"local":0,"cluster":0}},"metrics":{"inMessages":0,"outMessages":0,"authRejected":0,"duplicateBlocked":0,"presenceBroadcasts":0,"callsActive":0},"config":{"pingInterval":25000,"pingTimeout":20000,"maxHttpBufferSize":65536}}
[4] GET /diagnostics (x-admin-token)        -&gt; HTTP 200 | bytes=1272 | hasQ1Q4=true</div>

<h3>📊 Grading rubric (10 points)</h3>
<p>Grade yourself honestly using the table below. Mode A (PE 3-hour exam) evaluates M1–M3 binarily (1.5 + 1.5 + 2.0 = 5.0 pts); passing PE requires <strong>3/3 PE modules PASS (5.0/5.0)</strong> and zero PE auto-zero violations. Mode B (full capstone) evaluates all 10.0 points.</p>
<table>
<thead>
<tr><th>Criterion</th><th>Scope</th><th>Points</th><th>How to self-verify</th></tr>
</thead>
<tbody>
<tr><td><strong>M1 — Auth 3 sources, no query token &amp; Upgrade fallback</strong> (Ch. 1, 2, 10)</td><td>PE</td><td>1.5</td><td><code>[M1] PASS</code>: cookie/Bearer/auth all pass; query/expired/malformed rejected without crash; polling fallback succeeds behind strip proxy; dynamic <code>auth</code> callback refreshes token on reconnect (<code>authRefresh=true</code>); network error does not trigger logout.</td></tr>
<tr><td><strong>M2 — Lab chat rooms, ACL &amp; room-name guard</strong> (Ch. 3, 10)</td><td>PE</td><td>1.5</td><td><code>[M2] PASS</code>: 6/6 invalid room IDs rejected; <code>sv_cuong</code> blocked from joining/sending to <code>A201</code>; <code>syncHandler=true</code> (zero dropped early emits).</td></tr>
<tr><td><strong>M3 — Ack, single-UUID retry, SQLite dedupe &amp; backfill</strong> (Ch. 1, 6)</td><td>PE</td><td>2</td><td><code>[M3] PASS</code>: dropped first ack triggers retry with same <code>messageId</code>, <code>dbRows=1</code>, <code>dup=true</code>; TCP cut recovers 2 missed messages in order <code>[1,2,3]</code> with ACL enforced on backfill.</td></tr>
<tr><td><strong>M4 — Multi-tab Redis presence, debounce &amp; audience scope</strong> (Ch. 1, 4, 10)</td><td>Extended</td><td>1.5</td><td><code>[M4] PASS</code>: closing 1 of 2 tabs across 2 workers emits zero offline; quick reconnect within debounce produces <code>[online,offline]</code> only; <code>cuongSawAn=0</code>.</td></tr>
<tr><td><strong>M5 — 2-worker Redis adapter, sticky proxy, Adapter API &amp; shutdown</strong> (Ch. 2, 5, 10)</td><td>Extended</td><td>1.5</td><td><code>[M5] PASS</code>: <code>adapter=RedisAdapter</code>, cross-worker message arrives, <code>cluster=2</code>, cross-worker revoke disconnects with <code>io server disconnect</code>, sticky achieves <code>4/4</code> polling, degraded startup never late-attaches.</td></tr>
<tr><td><strong>M6 — 1-on-1 WebRTC signalling, Trickle ICE, TURN &amp; payload cap</strong> (Ch. 2, 7)</td><td>Extended</td><td>1</td><td><code>[M6] PASS</code>: ACL &amp; offline checks work, SDP SHA-256 unchanged, <code>answered-elsewhere</code> fires, active-tab crash fires <code>peer-disconnected</code>, ring timeout fires <code>no-answer</code>, FIFO ICE queue, valid HMAC-SHA1 TURN, <code>maxBuf=65536</code>.</td></tr>
<tr><td><strong>M7 — Protected <code>/diagnostics</code>, <code>/health/socket</code> &amp; channel selector</strong> (Ch. 5, 8, 9, 10, 11)</td><td>Extended</td><td>1</td><td><code>[M7] PASS</code> &amp; <code>probe</code>: unauthenticated requests get <code>401</code>; authorized JSON/HTML have zero secret leaks and accurate cluster counts; 4/4 channel architecture decisions pass.</td></tr>
<tr><td><strong>Total</strong></td><td>PE 5.0 + Ext 5.0</td><td>10</td><td><code>7/7 muc PASS | Diem tu dong: 10.0/10.0</code> + passing oral defence</td></tr>
</tbody>
</table>

<div class="callout danger"><p><strong>Auto-zero (Disqualification) rules — instant 0 points for the affected section even if other checks pass:</strong></p>
<ul>
<li><strong>Query-string token leak or raw token logging (auto-zero M1):</strong> accepting tokens from URL query strings (<code>?token=</code>) or printing raw user tokens into server logs.</li>
<li><strong>Diagnostic secret leak (auto-zero M7 — Extended mode only):</strong> printing <code>tokenSecret</code>, <code>adminToken</code>, or <code>turnSecret</code> in <code>/health/socket</code> or <code>/diagnostics</code> responses (JSON/HTML) or logs (does not penalize PE mode M1–M3, where M7 is not yet implemented).</li>
<li><strong>Data loss or double-write on retry (auto-zero M3):</strong> creating duplicate SQLite rows on retry, or omitting <code>room:backfill</code> so offline messages vanish permanently.</li>
<li><strong>Global O(N&sup2;) presence broadcast (auto-zero M4):</strong> calling <code>io.emit('presence:update', ...)</code> to every connected socket regardless of lab membership.</li>
<li><strong>Missing server-side ACL (auto-zero M2 &amp; M6):</strong> trusting frontend room/call IDs without verifying <code>canAccessLab(userId, labId)</code> on the server.</li>
<li><strong>Late Redis adapter attachment (auto-zero M5):</strong> swapping <code>io.adapter(...)</code> asynchronously after <code>httpServer.listen()</code> has already accepted sockets (wipes existing room tables).</li>
</ul>
</div>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — exposing tokens in URL query strings or secrets on <code>/diagnostics</code>.</strong> Putting a JWT in <code>?token=...</code> looks harmless in local dev, yet every Nginx access log, Cloudflare log, and browser history entry records query strings in plain text. Likewise, returning raw config objects on an unauthenticated <code>/health/socket</code> gives anyone on the internet your cluster topology or signing secret. Always extract tokens from HttpOnly cookies, <code>Authorization: Bearer</code>, or <code>handshake.auth</code>, guard ops endpoints with constant-time <code>x-admin-token</code> checks, and whitelist only safe metrics fields.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — attaching <code>@socket.io/redis-adapter</code> late or calling <code>io.emit</code> for presence.</strong> Calling <code>io.adapter(createAdapter(...))</code> inside a background reconnect callback after clients have already joined rooms replaces the entire in-memory adapter instance and silently wipes every existing room subscription (the exact production bug fixed in cuongthai.com commit <code>82084b1e2</code>). Similarly, broadcasting presence globally with <code>io.emit</code> explodes to N(N+1)/2 packets during a deploy reconnect storm. Always connect Redis before <code>listen()</code> (or stay explicitly <code>degraded: true</code>), and target only the user's lab rooms via <code>io.to(userLabRooms)</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — shutting down Redis before stopping disconnect timers, or mutating SDP strings on the server.</strong> During <code>close()</code>, calling <code>io.close()</code> fires <code>disconnect</code> on active sockets; if your disconnect handler schedules a new debounce timer after you already cleared timers and disconnected Redis, that timer wakes up and throws <code>Connection is closed</code>. Set a <code>closing = true</code> flag first, clear timers before and after <code>io.close()</code>, and disconnect Redis last. In WebRTC signalling, never regex-edit SDP codecs on the server — pass SDP byte-for-byte and let the browser choose codecs via <code>setCodecPreferences()</code>.</p></div>

<ul>
<li><strong>Symptom:</strong> Polling clients behind a 2-worker proxy fail with <code>HTTP 400 "Session ID unknown"</code> even when you added Redis adapter.<br/><strong>Cause:</strong> Redis adapter synchronizes Socket.IO room broadcasts, NOT Engine.IO HTTP polling sessions. Under round-robin, the second polling request hits the worker that never created that <code>sid</code>.<br/><strong>Fix:</strong> Route polling requests consistently by <code>sid</code> / client IP (<code>ip_hash</code> in Nginx — note <code>hash &#36;cookie_io</code> fails on the initial cookie-less handshake, see <a href="/courses/socket-io/learn?lessonSlug=io-10-5-cluster-bugs">10.5</a>).</li>
<li><strong>Symptom:</strong> Fast events sent immediately after <code>connect</code> time out on the client.<br/><strong>Cause:</strong> Placing <code>await</code> inside <code>io.on('connection', async (socket) =&gt; ...)</code> before calling <code>socket.on('room:join', ...)</code> leaves a window where incoming frames arrive with no listener registered.<br/><strong>Fix:</strong> Register every <code>socket.on(...)</code> synchronously at the top of <code>connection</code>, then run async room joins and presence updates in an async IIFE (immediately-invoked function expression, <code>void (async () =&gt; { ... })()</code>) that checks <code>if (socket.disconnected) return;</code> before emitting <code>session:ready</code>.</li>
<li><strong>Symptom:</strong> In multi-tab video calls, closing the TA's active call tab while a second idle tab stays open leaves the student stuck on a frozen call forever.<br/><strong>Cause:</strong> Cleaning up calls only when <code>remainingSockets === 0</code> instead of tracking the exact <code>callerSocketId</code> / <code>calleeSocketId</code> that owns the active call.<br/><strong>Fix:</strong> Store <code>callerSocketId</code> and <code>calleeSocketId</code> in shared Redis call state and emit <code>call:end</code> (<code>peer-disconnected</code>) immediately whenever the owning socket drops.</li>
</ul>

<p><strong>Production Nginx snippet (for your own machine — not executed on the authoring machine because Docker/Nginx commands are disabled here):</strong> When deploying LabFlow Live Room behind real Nginx on a VPS (<a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx 3.5</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1</a>), combine <code>ip_hash</code> sticky routing, WebSocket upgrade headers, and internal-only access control for <code>/diagnostics</code>:</p>
<pre><code class="language-text"># /etc/nginx/conf.d/labflow-live-room.conf (reference for your VPS / local Docker — not run on authoring machine)
upstream labflow_ws {
    ip_hash;                    # Sticky routing for Engine.IO polling handshake
    server 127.0.0.1:19186;
    server 127.0.0.1:19187;
}

server {
    listen 80;
    location /socket.io/ {
        proxy_pass http://labflow_ws;
        proxy_http_version 1.1;
        proxy_set_header Upgrade &#36;http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 65s; # Must exceed pingInterval (25s)
    }
    location ~ ^/(health/socket|diagnostics)&#36; {
        allow 127.0.0.1;        # Keep internal ops endpoints off the public internet
        deny all;
        proxy_pass http://127.0.0.1:19186;
    }
}</code></pre>

<h3>💡 Hints</h3>
<p>Try solving each milestone on your own first. Open Hint 1 for architecture direction, Hint 2 for exact Socket.IO / Redis / SQLite APIs, and Hint 3 for concrete code patterns.</p>

<details><summary>Hint 1 — Architectural direction (how the pieces connect)</summary>
<p>Split your work cleanly into two tiers: <strong>stateless worker logic</strong> and <strong>shared state</strong>. Anything that must survive reconnects or work across 2 workers cannot live inside a worker-local <code>Set</code> or <code>Map</code>:</p>
<ul>
<li><strong>Auth (M1):</strong> Keep token extraction in one pure function (Cookie &rarr; Bearer &rarr; <code>handshake.auth</code>, ignoring <code>query</code>), wrap verification in <code>try/catch</code> inside <code>io.use()</code>, and on the client turn on transport fallback so polling rescues WebSocket-blocked networks.</li>
<li><strong>Rooms &amp; Chat (M2–M3):</strong> Register all event handlers synchronously before any <code>await</code>. Let SQLite be the source of truth for deduplication (unique constraint on <code>message_id</code>) and backfill (<code>seq &gt; afterSeq</code>), while Redis (or SQLite max+1 in single-worker PE) hands out strictly increasing sequence numbers per lab.</li>
<li><strong>Presence &amp; Calls (M4–M6):</strong> Store per-user socket IDs and active call ownership (<code>callerSocketId</code> / <code>calleeSocketId</code>) in Redis so Worker 1 and Worker 2 always agree. Broadcast presence only to the user's lab rooms.</li>
<li><strong>Diagnostics (M7):</strong> Protect ops endpoints with a header token compared in constant time, query cluster totals through the Adapter API, and never serialize secrets.</li>
</ul>
</details>

<details><summary>Hint 2 — Exact APIs, options, and Redis commands to use</summary>
<ul>
<li><strong>M1 (Auth &amp; Client SDK):</strong> Client needs <code>tryAllTransports: true</code> and <code>auth: (cb) =&gt; cb({ token: getToken() })</code>. In <code>classifyConnectError(err, socketActive)</code>, treat <code>!socketActive || err.message.startsWith('AUTH_')</code> as an auth failure (<code>shouldLogout: true</code>), and network errors (<code>socketActive === true</code>) as recoverable (<code>shouldLogout: false</code>).</li>
<li><strong>M2 (Rooms):</strong> Reject invalid IDs in <code>buildRoomName</code> with regex <code>/^[a-zA-Z0-9_-]+&#36;/</code>. Re-join <code>user:&lt;id&gt;</code> and every <code>lab:&lt;id&gt;</code> from <code>getUserLabs(userId)</code> inside an async IIFE after attaching all <code>socket.on(...)</code> listeners synchronously.</li>
<li><strong>M3 (Dedupe &amp; Ordering):</strong> SQLite table uses <code>message_id TEXT NOT NULL UNIQUE</code> with <code>INSERT ... ON CONFLICT(message_id) DO NOTHING</code>. Check <code>getByMessageId(messageId)</code> before incrementing <code>INCR labflow:seq:&lt;labId&gt;</code> so retries do not burn sequence numbers. Client creates <code>const messageId = crypto.randomUUID()</code> once <em>outside</em> the retry loop and calls <code>socket.timeout(timeoutMs).emitWithAck('chat:send', ...)</code>.</li>
<li><strong>M4 (Presence):</strong> Redis keys: <code>SADD labflow:sockets:&lt;userId&gt; &lt;socket.id&gt;</code> + <code>EXPIRE 3600</code>, <code>SREM</code>, <code>SCARD</code>, plus <code>SET labflow:online:&lt;userId&gt; 1 EX 3600 NX</code> (returns <code>'OK'</code> only on offline&rarr;online transition; refresh TTL with <code>EXPIRE 3600</code> when already online). Check <code>if (socket.disconnected) return;</code> before calling <code>shared.addSocket()</code> inside the async init IIFE so disconnects during <code>await socket.join()</code> never leave stuck online users. On disconnect: if <code>SCARD &gt; 0</code> return; if explicit reason (<code>client namespace disconnect</code> / <code>server namespace disconnect</code>) delete <code>labflow:online:&lt;userId&gt;</code> and emit offline immediately; otherwise wait <code>presenceDebounceMs</code> and re-check <code>SCARD === 0</code> before emitting <code>io.to(userLabRooms).emit('presence:update', { userId, status: 'offline', labs })</code>.</li>
<li><strong>M5 (Cluster, Sticky &amp; Snapshot):</strong> Create three <code>ioredis</code> clients (<code>pub</code>, <code>sub</code>, <code>state</code>) with <code>lazyConnect: true</code>, <code>retryStrategy: () =&gt; null</code> for startup probing, attach <code>.on('error', () =&gt; {})</code> to all three, <code>await Promise.all([...connect()])</code>, call <code>io.adapter(createAdapter(pub, sub))</code> <em>before</em> <code>httpServer.listen()</code>. On failure when <code>!requireRedis</code>, disconnect them and set <code>degraded = true</code>. Define one shared <code>buildHealthSnapshot()</code> helper reading dynamic <code>adapterName: io.of('/').adapter.constructor.name</code> and <code>clusterSockets: (await io.fetchSockets()).length</code>, and wire it to <strong>both</strong> <code>worker.getHealthSnapshot</code> (checked directly by M5) and <code>GET /health/socket</code> (checked by M7). Use <code>io.in(room).disconnectSockets(true)</code> in <code>revokeUserSessions</code> (returning disconnected count). In <code>createStickyBalancer</code>, route by <code>sid</code> map or deterministic hash of <code>x-client-ip</code> / <code>remoteAddress</code>.</li>
<li><strong>M6 (WebRTC &amp; TURN):</strong> Check <code>(await io.in('user:' + toUserId).fetchSockets()).length === 0</code> for offline; keep <code>sdp</code> untouched; emit <code>socket.to('user:' + userId).emit('call:answered-elsewhere', { callId })</code> on answer; in <code>call:end</code> block non-participants (<code>userId !== call.fromUserId &amp;&amp; userId !== call.toUserId</code>) and also emit <code>socket.to(userRoom).emit('call:end', { callId, reason })</code> so secondary tabs stop ringing; set <code>maxHttpBufferSize: 64 * 1024</code>; generate TURN <code>username = &#96;&#36;{Math.floor(nowMs / 1000) + ttlSec}:&#36;{userId}&#96;</code> and <code>credential = crypto.createHmac('sha1', secret).update(username).digest('base64')</code>.</li>
<li><strong>M7 (Diagnostics &amp; Channel Selector):</strong> Validate <code>req.headers['x-admin-token']</code> via <code>crypto.timingSafeEqual</code> and reuse <code>buildHealthSnapshot()</code> for <code>GET /health/socket</code> &amp; <code>GET /diagnostics</code>. In <code>decideRealtimeChannel(feature)</code>, remember <code>feature</code> is an <strong>object <code>{ kind: string }</code></strong> (not a raw string!) — read <code>const kind = (typeof feature === 'string' ? feature : String(feature?.kind || '')).toLowerCase()</code> and map <code>{ kind: 'collaborative-lab-report' }</code> &rarr; <code>'yjs-crdt'</code>, <code>{ kind: 'esp32-sensor-telemetry' }</code> &rarr; <code>'raw-ws-bridge'</code>, <code>{ kind: 'equipment-deposit-payment' }</code> &rarr; <code>'http-hybrid'</code>, and <code>{ kind: 'lab-chat-room' }</code> &rarr; <code>'socket-io'</code>.</li>
</ul>
</details>

<details><summary>Hint 3 — Core code skeleton for Presence, SQLite Dedupe &amp; Startup Adapter Guard</summary>
<pre><code class="language-javascript">// 1) Startup Redis adapter guard (attach BEFORE listen(), never late-attach)
if (redisUrl) {
  const probeOpts = { lazyConnect: true, maxRetriesPerRequest: 1, connectTimeout: 500, retryStrategy: () =&gt; null };
  const p = new Redis(redisUrl, probeOpts);
  const s = new Redis(redisUrl, probeOpts);
  const st = new Redis(redisUrl, probeOpts);
  p.on('error', () =&gt; {}); s.on('error', () =&gt; {}); st.on('error', () =&gt; {});
  try {
    await Promise.all([p.connect(), s.connect(), st.connect()]);
    pubClient = p; subClient = s; stateClient = st;
    io.adapter(createAdapter(pubClient, subClient));
  } catch (err) {
    p.disconnect(); s.disconnect(); st.disconnect();
    if (requireRedis) throw err;
    degraded = true; // Stay on in-memory Adapter explicitly; NEVER swap later!
  }
}

// 2) SQLite atomic dedupe (ON CONFLICT DO NOTHING)
// CREATE TABLE IF NOT EXISTS messages (..., message_id TEXT NOT NULL UNIQUE, ...);
// INSERT INTO messages (...) VALUES (?, ?, ?, ?, ?) ON CONFLICT(message_id) DO NOTHING;

// 3) Multi-tab presence with debounce (inside socket.on('disconnect', async (reason) =&gt; ...))
const remaining = await shared.removeSocket(userId, socket.id);
if (remaining &gt; 0) return; // Still online in another tab (even on another worker!)
if (reason === 'client namespace disconnect' || reason === 'server namespace disconnect') {
  if (await shared.markOfflineIfEmpty(userId)) emitPresenceToAudience(userId, 'offline');
  return;
}
const timer = setTimeout(async () =&gt; {
  if (closing) return;
  if (await shared.markOfflineIfEmpty(userId)) emitPresenceToAudience(userId, 'offline');
}, presenceDebounceMs);

// 4) Shared buildHealthSnapshot() used by BOTH worker.getHealthSnapshot() (M5) and GET /health/socket (M7)
async function buildHealthSnapshot() {
  const remoteSockets = await io.fetchSockets();
  return {
    ok: !degraded,
    workerId,
    adapterName: io.of('/').adapter.constructor.name, // 'RedisAdapter' or 'Adapter' dynamically
    degraded,
    localSockets: io.sockets.sockets.size,
    clusterSockets: remoteSockets.length,
    metrics: { ...metrics },
  };
}
// Then return { ..., getHealthSnapshot: buildHealthSnapshot } and call buildHealthSnapshot() inside GET /health/socket!</code></pre>
</details>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish (100% complete verified code, real outputs &amp; design rationale)</summary>
<p>Copy the two complete files below directly into <code>chay/io-du-an-cuoi-khoa/khoi-dau/labflow-live-room.mjs</code> and <code>chay/io-du-an-cuoi-khoa/khoi-dau/client-sdk.mjs</code> to reproduce every automated check (<code>pe</code>, <code>full</code> run twice with byte-identical <code>diff</code>, and <code>probe</code>).</p>

<p><strong>1. Complete server implementation (<code>labflow-live-room.mjs</code>):</strong></p>
<pre><code class="language-javascript">// chay/io-du-an-cuoi-khoa/giai/labflow-live-room.mjs
// LỜI GIẢI THAM KHẢO HOÀN CHỈNH — Dự án cuối khoá: LabFlow Live Room
// Phủ trọn Chương 0–11 trên Socket.IO 4.8.3 + @socket.io/redis-adapter 8.3.0 + ioredis 5.11.1 + node:sqlite.
import crypto from 'node:crypto';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';
import { Server } from 'socket.io';
import {
  DEMO_ADMIN_TOKEN,
  DEMO_TOKEN_SECRET,
  DEMO_TURN_SECRET,
  LABS,
  canAccessLab,
  getUserLabs,
  verifyLabToken,
} from './du-lieu-mau.mjs';

function timingSafeStringEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// ---------------------------------------------------------------------------
// MỤC 1 (Chương 1, 2, 10): Trích xuất token từ 3 nguồn (Cookie &gt; Bearer &gt; auth)
// TUYỆT ĐỐI không đọc từ URL query string tránh lộ token vào access log nginx.
// ---------------------------------------------------------------------------
export function extractAuthToken(handshake) {
  const cookieHeader = handshake?.headers?.cookie;
  if (typeof cookieHeader === 'string' &amp;&amp; cookieHeader.length &gt; 0) {
    for (const part of cookieHeader.split(';')) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      if (k === 'lf_token' &amp;&amp; v.length &gt; 0) {
        return decodeURIComponent(v);
      }
    }
  }

  const authHeader = handshake?.headers?.authorization;
  if (typeof authHeader === 'string') {
    const match = authHeader.match(/^Bearer&#92;s+(.+)$/i);
    if (match &amp;&amp; match[1].trim().length &gt; 0) {
      return match[1].trim();
    }
  }

  const authToken = handshake?.auth?.token;
  if (typeof authToken === 'string' &amp;&amp; authToken.trim().length &gt; 0) {
    return authToken.trim();
  }

  return null;
}

// ---------------------------------------------------------------------------
// MỤC 2 (Chương 3, 10): Tạo tên room an toàn (chặn undefined/null/rỗng/NaN/ký tự lạ)
// ---------------------------------------------------------------------------
export function buildRoomName(prefix, id) {
  if (typeof prefix !== 'string' || !/^[a-z][a-z0-9_-]*$/i.test(prefix)) {
    throw new Error('INVALID_ROOM_PREFIX');
  }
  if (id === undefined || id === null || Number.isNaN(id)) {
    throw new Error('INVALID_ROOM_ID');
  }
  const clean = String(id).trim();
  if (!clean || clean === 'undefined' || clean === 'null' || !/^[a-zA-Z0-9_-]+$/.test(clean)) {
    throw new Error('INVALID_ROOM_ID');
  }
  return &#96;&#36;{prefix}:&#36;{clean}&#96;;
}

// ---------------------------------------------------------------------------
// MỤC 5 (Chương 2, 10): Cân bằng tải sticky theo sid hoặc IP (chống HTTP 400 polling)
// ---------------------------------------------------------------------------
export function createStickyBalancer(targets, mode = 'sticky') {
  let rr = 0;
  const sidToTarget = new Map();

  function hashKey(key) {
    let h = 2166136261;
    for (let i = 0; i &lt; key.length; i += 1) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return targets[(h &gt;&gt;&gt; 0) % targets.length];
  }

  return function pickTarget(req) {
    if (mode !== 'sticky') {
      const picked = targets[rr % targets.length];
      rr += 1;
      return picked;
    }

    const parsed = new URL(req.url || '/', 'http://127.0.0.1');
    const sid = parsed.searchParams.get('sid');
    if (sid &amp;&amp; sidToTarget.has(sid)) {
      return sidToTarget.get(sid);
    }

    const clientIp = String(req.headers?.['x-client-ip'] || req.socket?.remoteAddress || '127.0.0.1');
    const chosen = hashKey(clientIp);
    if (sid) sidToTarget.set(sid, chosen);
    return chosen;
  };
}

// ---------------------------------------------------------------------------
// MỤC 6 (Chương 7): Sinh khoá TURN ngắn hạn chuẩn coturn (use-auth-secret)
// ---------------------------------------------------------------------------
export function generateTurnCredentials(userId, secret = DEMO_TURN_SECRET, ttlSec = 600, nowMs = Date.now()) {
  const stunEntry = { urls: 'stun:stun.labflow.local:3478' };
  if (typeof secret !== 'string' || secret.trim().length === 0) {
    return { iceServers: [stunEntry] };
  }
  const expireSec = Math.floor(nowMs / 1000) + ttlSec;
  const username = &#96;&#36;{expireSec}:&#36;{userId}&#96;;
  const credential = crypto.createHmac('sha1', secret).update(username).digest('base64');
  return {
    iceServers: [
      stunEntry,
      {
        urls: ['turn:turn.labflow.local:3478?transport=udp', 'turn:turn.labflow.local:3478?transport=tcp'],
        username,
        credential,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// MỤC 7 (Chương 6, 8, 9, 11): Chọn kênh realtime đúng cho từng bài toán
// ---------------------------------------------------------------------------
export function decideRealtimeChannel(feature = {}) {
  const kind = (typeof feature === 'string' ? feature : String(feature?.kind || '')).toLowerCase();
  if (kind.includes('collab') || kind.includes('crdt') || kind.includes('report') || kind.includes('note')) {
    return 'yjs-crdt';
  }
  if (kind.includes('esp32') || kind.includes('sensor') || kind.includes('iot') || kind.includes('firmware')) {
    return 'raw-ws-bridge';
  }
  if (kind.includes('payment') || kind.includes('deposit') || kind.includes('checkout') || kind.includes('billing')) {
    return 'http-hybrid';
  }
  return 'socket-io';
}

// ---------------------------------------------------------------------------
// Kho lưu tin nhắn SQLite với UNIQUE(message_id) và bộ đếm seq
// ---------------------------------------------------------------------------
export function createMessageStore(dbPath) {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 3000;');
  db.exec(&#96;
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT NOT NULL UNIQUE,
      lab_id TEXT NOT NULL,
      seq INTEGER NOT NULL,
      sender_id TEXT NOT NULL,
      text TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_messages_lab_seq ON messages(lab_id, seq);
  &#96;);

  const insertStmt = db.prepare(&#96;
    INSERT INTO messages (message_id, lab_id, seq, sender_id, text)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(message_id) DO NOTHING
  &#96;);
  const selectByIdStmt = db.prepare(&#96;
    SELECT message_id AS messageId, lab_id AS labId, seq, sender_id AS senderId, text
    FROM messages WHERE message_id = ?
  &#96;);
  const backfillStmt = db.prepare(&#96;
    SELECT message_id AS messageId, lab_id AS labId, seq, sender_id AS senderId, text
    FROM messages WHERE lab_id = ? AND seq &gt; ? ORDER BY seq ASC LIMIT ?
  &#96;);
  const countRoomStmt = db.prepare(&#96;SELECT COUNT(*) AS cnt FROM messages WHERE lab_id = ?&#96;);
  const maxSeqStmt = db.prepare(&#96;SELECT COALESCE(MAX(seq), 0) AS maxSeq FROM messages WHERE lab_id = ?&#96;);

  return {
    saveMessage({ messageId, labId, seq, senderId, text }) {
      const existing = selectByIdStmt.get(messageId);
      if (existing) {
        return { duplicate: true, row: existing };
      }
      const res = insertStmt.run(messageId, labId, seq, senderId, text);
      if (Number(res.changes) === 0) {
        return { duplicate: true, row: selectByIdStmt.get(messageId) };
      }
      return { duplicate: false, row: selectByIdStmt.get(messageId) };
    },
    getByMessageId(messageId) {
      return selectByIdStmt.get(messageId) || null;
    },
    getBackfill(labId, afterSeq = 0, limit = 50) {
      return backfillStmt.all(labId, Number(afterSeq) || 0, limit);
    },
    countInLab(labId) {
      return Number(countRoomStmt.get(labId)?.cnt || 0);
    },
    nextLocalSeq(labId) {
      return Number(maxSeqStmt.get(labId)?.maxSeq || 0) + 1;
    },
    close() {
      db.close();
    },
  };
}

// ---------------------------------------------------------------------------
// Bộ lưu trạng thái dùng chung (Redis khi chạy cụm, bộ nhớ khi chạy PE 1 worker)
// ---------------------------------------------------------------------------
function createSharedState(stateRedis) {
  const PRESENCE_TTL_SEC = 3600;
  const localSocketsByUser = new Map();
  const localOnlineUsers = new Set();
  const localCalls = new Map();
  const localUserCall = new Map();

  return {
    async nextSeq(labId, store) {
      if (stateRedis) {
        return Number(await stateRedis.incr(&#96;labflow:seq:&#36;{labId}&#96;));
      }
      return store.nextLocalSeq(labId);
    },
    async addSocket(userId, socketId) {
      if (stateRedis) {
        const socketsKey = &#96;labflow:sockets:&#36;{userId}&#96;;
        const onlineKey = &#96;labflow:online:&#36;{userId}&#96;;
        await stateRedis.sadd(socketsKey, socketId);
        await stateRedis.expire(socketsKey, PRESENCE_TTL_SEC);
        const count = Number(await stateRedis.scard(socketsKey));
        const marked = await stateRedis.set(onlineKey, '1', 'EX', PRESENCE_TTL_SEC, 'NX');
        if (marked !== 'OK') {
          await stateRedis.expire(onlineKey, PRESENCE_TTL_SEC);
        }
        return { count, becameOnline: marked === 'OK' };
      }
      let set = localSocketsByUser.get(userId);
      if (!set) {
        set = new Set();
        localSocketsByUser.set(userId, set);
      }
      set.add(socketId);
      const becameOnline = !localOnlineUsers.has(userId);
      localOnlineUsers.add(userId);
      return { count: set.size, becameOnline };
    },
    async removeSocket(userId, socketId) {
      if (stateRedis) {
        await stateRedis.srem(&#96;labflow:sockets:&#36;{userId}&#96;, socketId);
        return Number(await stateRedis.scard(&#96;labflow:sockets:&#36;{userId}&#96;));
      }
      const set = localSocketsByUser.get(userId);
      if (!set) return 0;
      set.delete(socketId);
      if (set.size === 0) localSocketsByUser.delete(userId);
      return set.size;
    },
    async getSocketCount(userId) {
      if (stateRedis) {
        return Number(await stateRedis.scard(&#96;labflow:sockets:&#36;{userId}&#96;));
      }
      return localSocketsByUser.get(userId)?.size || 0;
    },
    async markOfflineIfEmpty(userId) {
      if (stateRedis) {
        const count = Number(await stateRedis.scard(&#96;labflow:sockets:&#36;{userId}&#96;));
        if (count &gt; 0) return false;
        const deleted = Number(await stateRedis.del(&#96;labflow:online:&#36;{userId}&#96;));
        return deleted &gt; 0;
      }
      if ((localSocketsByUser.get(userId)?.size || 0) &gt; 0) return false;
      return localOnlineUsers.delete(userId);
    },
    async getCall(callId) {
      if (stateRedis) {
        const raw = await stateRedis.get(&#96;labflow:call:&#36;{callId}&#96;);
        return raw ? JSON.parse(raw) : null;
      }
      return localCalls.get(callId) || null;
    },
    async setCall(call) {
      if (stateRedis) {
        await stateRedis.set(&#96;labflow:call:&#36;{call.callId}&#96;, JSON.stringify(call), 'EX', 300);
        await stateRedis.set(&#96;labflow:user-call:&#36;{call.fromUserId}&#96;, call.callId, 'EX', 300);
        await stateRedis.set(&#96;labflow:user-call:&#36;{call.toUserId}&#96;, call.callId, 'EX', 300);
        return;
      }
      localCalls.set(call.callId, call);
      localUserCall.set(call.fromUserId, call.callId);
      localUserCall.set(call.toUserId, call.callId);
    },
    async getUserCallId(userId) {
      if (stateRedis) {
        return await stateRedis.get(&#96;labflow:user-call:&#36;{userId}&#96;);
      }
      return localUserCall.get(userId) || null;
    },
    async deleteCall(call) {
      if (!call) return;
      if (stateRedis) {
        await stateRedis.del(
          &#96;labflow:call:&#36;{call.callId}&#96;,
          &#96;labflow:user-call:&#36;{call.fromUserId}&#96;,
          &#96;labflow:user-call:&#36;{call.toUserId}&#96;
        );
        return;
      }
      localCalls.delete(call.callId);
      if (localUserCall.get(call.fromUserId) === call.callId) localUserCall.delete(call.fromUserId);
      if (localUserCall.get(call.toUserId) === call.callId) localUserCall.delete(call.toUserId);
    },
  };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&amp;/g, '&amp;amp;')
    .replace(/&lt;/g, '&amp;lt;')
    .replace(/&gt;/g, '&amp;gt;')
    .replace(/"/g, '&amp;quot;');
}

// ---------------------------------------------------------------------------
// Máy chủ chính LabFlow Live Room (1 worker — chạy đơn lẻ hoặc cụm 2+ worker)
// ---------------------------------------------------------------------------
export async function createLabFlowWorker(options = {}) {
  const {
    workerId = 'worker-1',
    port = 19186,
    dbPath = ':memory:',
    redisUrl = null,
    requireRedis = false,
    tokenSecret = DEMO_TOKEN_SECRET,
    adminToken = DEMO_ADMIN_TOKEN,
    turnSecret = DEMO_TURN_SECRET,
    presenceDebounceMs = 250,
    ringTimeoutMs = 300,
    pingInterval = 25000,
    pingTimeout = 20000,
    maxHttpBufferSize = 64 * 1024, // Trần 64 KB chống lạm dụng đẩy media/payload lớn qua Socket.IO
    simulateDropAckOnce = false,
  } = options;

  const store = createMessageStore(dbPath);
  const metrics = {
    inMessages: 0,
    outMessages: 0,
    authRejected: 0,
    duplicateBlocked: 0,
    presenceBroadcasts: 0,
    callsActive: 0,
  };

  let droppedAckOnce = false;
  let degraded = false;
  let closing = false;
  let pubClient = null;
  let subClient = null;
  let stateClient = null;

  const pendingOfflineTimers = new Map();
  const ringTimers = new Map();

  let io = null;

  async function buildHealthSnapshot() {
    const remoteSockets = await io.fetchSockets();
    const rooms = {};
    for (const labId of Object.keys(LABS)) {
      const roomName = buildRoomName('lab', labId);
      const localSize = io.of('/').adapter.rooms.get(roomName)?.size || 0;
      const clusterSize = remoteSockets.filter((s) =&gt; s.rooms.has(roomName)).length;
      rooms[roomName] = { local: localSize, cluster: clusterSize };
    }
    return {
      ok: !degraded,
      workerId,
      adapterName: io.of('/').adapter.constructor.name,
      degraded,
      localSockets: io.sockets.sockets.size,
      clusterSockets: remoteSockets.length,
      rooms,
      metrics: { ...metrics },
      config: { pingInterval, pingTimeout, maxHttpBufferSize },
    };
  }

  function renderDiagnosticsHtml(snap) {
    const roomRows = Object.entries(snap.rooms)
      .map(
        ([name, counts]) =&gt;
          &#96;&lt;tr&gt;&lt;td&gt;&lt;code&gt;&#36;{escapeHtml(name)}&lt;/code&gt;&lt;/td&gt;&lt;td&gt;&#36;{counts.local}&lt;/td&gt;&lt;td&gt;&#36;{counts.cluster}&lt;/td&gt;&lt;/tr&gt;&#96;
      )
      .join('');
    return &#96;&lt;!doctype html&gt;
&lt;html lang="vi"&gt;&lt;head&gt;&lt;meta charset="utf-8"&gt;&lt;title&gt;LabFlow Live Room — Diagnostics (&#36;{escapeHtml(snap.workerId)})&lt;/title&gt;&lt;/head&gt;
&lt;body&gt;
&lt;h1&gt;LabFlow Live Room — Trang chan doan noi bo&lt;/h1&gt;
&lt;p&gt;Worker: &lt;strong&gt;&#36;{escapeHtml(snap.workerId)}&lt;/strong&gt; | Adapter: &lt;strong&gt;&#36;{escapeHtml(snap.adapterName)}&lt;/strong&gt; | Degraded: &lt;strong&gt;&#36;{snap.degraded}&lt;/strong&gt;&lt;/p&gt;
&lt;p&gt;Sockets: local=&#36;{snap.localSockets}, cluster=&#36;{snap.clusterSockets} | inMessages=&#36;{snap.metrics.inMessages}, duplicateBlocked=&#36;{snap.metrics.duplicateBlocked}, authRejected=&#36;{snap.metrics.authRejected}&lt;/p&gt;
&lt;table&gt;&lt;thead&gt;&lt;tr&gt;&lt;th&gt;Room&lt;/th&gt;&lt;th&gt;Local&lt;/th&gt;&lt;th&gt;Cluster&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;&lt;tbody&gt;&#36;{roomRows}&lt;/tbody&gt;&lt;/table&gt;
&lt;h2&gt;Cay quyet dinh chan doan Q1-Q4&lt;/h2&gt;
&lt;ul&gt;
&lt;li&gt;&lt;strong&gt;Q1:&lt;/strong&gt; Client co connected khong? Kiem Engine.IO OPEN &lt;code&gt;0{...}&lt;/code&gt;, khung &lt;code&gt;44&lt;/code&gt; va sticky proxy.&lt;/li&gt;
&lt;li&gt;&lt;strong&gt;Q2:&lt;/strong&gt; Event co tren day khong? Kiem khung &lt;code&gt;42[...]&lt;/code&gt;, &lt;code&gt;roomSize&lt;/code&gt; va Redis &lt;code&gt;PSUBSCRIBE 'socket.io#*'&lt;/code&gt;.&lt;/li&gt;
&lt;li&gt;&lt;strong&gt;Q3:&lt;/strong&gt; Handler co chay khong? Kiem dang ky dong bo truoc &lt;code&gt;await&lt;/code&gt; va ten su kien &lt;code&gt;&amp;lt;feature&amp;gt;:&amp;lt;verb&amp;gt;&lt;/code&gt;.&lt;/li&gt;
&lt;li&gt;&lt;strong&gt;Q4:&lt;/strong&gt; Side effect co xay ra khong? Kiem SQLite &lt;code&gt;UNIQUE(message_id)&lt;/code&gt;, Redis presence va &lt;code&gt;ack&lt;/code&gt;.&lt;/li&gt;
&lt;/ul&gt;
&lt;/body&gt;&lt;/html&gt;&#96;;
  }

  const httpServer = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url || '/', &#96;http://127.0.0.1:&#36;{port}&#96;);

    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/ice-servers') {
      const userId = url.searchParams.get('userId') || 'anonymous';
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(generateTurnCredentials(userId, turnSecret)));
      return;
    }

    if (req.method === 'GET' &amp;&amp; (url.pathname === '/health/socket' || url.pathname === '/diagnostics')) {
      const supplied = String(req.headers['x-admin-token'] || '');
      if (!timingSafeStringEqual(supplied, adminToken)) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
        return;
      }

      const snap = await buildHealthSnapshot();
      if (url.pathname === '/health/socket') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(snap));
      } else {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        res.end(renderDiagnosticsHtml(snap));
      }
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'NOT_FOUND' }));
  });

  io = new Server(httpServer, {
    pingInterval,
    pingTimeout,
    maxHttpBufferSize,
  });

  // MỤC 5: Gắn Redis adapter TRƯỚC khi httpServer.listen() — KHÔNG BAO GIỜ gắn muộn
  if (redisUrl) {
    const probeOpts = {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 500,
      retryStrategy: () =&gt; null,
    };
    const p = new Redis(redisUrl, probeOpts);
    const s = new Redis(redisUrl, probeOpts);
    const st = new Redis(redisUrl, probeOpts);
    p.on('error', () =&gt; {});
    s.on('error', () =&gt; {});
    st.on('error', () =&gt; {});
    try {
      await Promise.all([p.connect(), s.connect(), st.connect()]);
      pubClient = p;
      subClient = s;
      stateClient = st;
      io.adapter(createAdapter(pubClient, subClient));
    } catch (err) {
      p.disconnect();
      s.disconnect();
      st.disconnect();
      if (requireRedis) {
        store.close();
        throw err;
      }
      // Giữ nguyên Adapter in-memory và đánh dấu degraded=true; không hẹn gắn muộn sau khi đã listen!
      degraded = true;
    }
  }

  const shared = createSharedState(stateClient);

  function emitPresenceToAudience(userId, status) {
    const labs = getUserLabs(userId);
    if (labs.length === 0) return;
    const rooms = labs.map((id) =&gt; buildRoomName('lab', id));
    metrics.presenceBroadcasts += 1;
    // io.to([A, B]) là phép HỢP: mỗi socket ở A hoặc B nhận đúng 1 lần; người ngoài phòng nhận 0 lần.
    io.to(rooms).emit('presence:update', { userId, status, labs });
  }

  // MỤC 1: Middleware xác thực bọc try/catch, luôn gọi next()
  io.use((socket, next) =&gt; {
    try {
      const token = extractAuthToken(socket.handshake);
      if (!token) {
        metrics.authRejected += 1;
        return next(new Error('AUTH_MISSING'));
      }
      const user = verifyLabToken(token, tokenSecret);
      socket.data.user = user;
      return next();
    } catch (err) {
      metrics.authRejected += 1;
      return next(new Error(err?.message || 'AUTH_FAILED'));
    }
  });

  // MỤC 1–6: Đăng ký toàn bộ listener ĐỒNG BỘ trước khi chạy các bước khởi tạo async
  io.on('connection', (socket) =&gt; {
    const { userId, role } = socket.data.user;
    const userLabs = getUserLabs(userId);
    const userRoom = buildRoomName('user', userId);

    // Huỷ hẹn giờ debounce offline nếu user kịp nối lại trên chính worker này
    const existingTimer = pendingOfflineTimers.get(userId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      pendingOfflineTimers.delete(userId);
    }

    // MỤC 2: Join / Leave phòng lab có kiểm quyền &amp; chống room:undefined
    socket.on('room:join', async (payload, ack) =&gt; {
      try {
        const labId = payload?.labId;
        const room = buildRoomName('lab', labId);
        if (!canAccessLab(userId, labId)) {
          if (typeof ack === 'function') ack({ ok: false, error: 'FORBIDDEN_LAB' });
          return;
        }
        await socket.join(room);
        if (typeof ack === 'function') ack({ ok: true, room });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err?.message || 'INVALID_ROOM' });
      }
    });

    socket.on('room:leave', async (payload, ack) =&gt; {
      try {
        const room = buildRoomName('lab', payload?.labId);
        await socket.leave(room);
        if (typeof ack === 'function') ack({ ok: true, room });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err?.message || 'INVALID_ROOM' });
      }
    });

    // MỤC 3: Gửi tin nhắn có ack + khử trùng SQLite UNIQUE + seq đơn điệu + kiểm quyền
    socket.on('chat:send', async (payload, ack) =&gt; {
      metrics.inMessages += 1;
      try {
        const { messageId, labId, text } = payload || {};
        const room = buildRoomName('lab', labId);
        if (!canAccessLab(userId, labId)) {
          if (typeof ack === 'function') ack({ ok: false, error: 'FORBIDDEN_LAB' });
          return;
        }
        if (typeof messageId !== 'string' || messageId.trim().length &lt; 4 || typeof text !== 'string' || !text.trim()) {
          if (typeof ack === 'function') ack({ ok: false, error: 'INVALID_PAYLOAD' });
          return;
        }

        // Kiểm trùng trước để không lãng phí seq khi retry
        const already = store.getByMessageId(messageId);
        if (already) {
          metrics.duplicateBlocked += 1;
          if (typeof ack === 'function') ack({ ok: true, duplicate: true, ...already });
          return;
        }

        const seq = await shared.nextSeq(labId, store);
        const { duplicate, row } = store.saveMessage({
          messageId,
          labId,
          seq,
          senderId: userId,
          text: text.trim(),
        });

        if (duplicate) {
          metrics.duplicateBlocked += 1;
          if (typeof ack === 'function') ack({ ok: true, duplicate: true, ...row });
          return;
        }

        metrics.outMessages += 1;
        io.to(room).emit('chat:message', row);

        // Chế độ kiểm thử đánh rơi ack lần đầu để xác minh client retry không tạo tin trùng
        if (simulateDropAckOnce &amp;&amp; !droppedAckOnce) {
          droppedAckOnce = true;
          return;
        }
        if (typeof ack === 'function') ack({ ok: true, duplicate: false, ...row });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err?.message || 'SEND_ERROR' });
      }
    });

    // MỤC 3: Bù tin nhắn bị lỡ sau reconnect (chống mất tin at-most-once)
    socket.on('room:backfill', (payload, ack) =&gt; {
      try {
        const labId = payload?.labId;
        buildRoomName('lab', labId);
        if (!canAccessLab(userId, labId)) {
          if (typeof ack === 'function') ack({ ok: false, error: 'FORBIDDEN_LAB', messages: [] });
          return;
        }
        const afterSeq = Number(payload?.afterSeq) || 0;
        const messages = store.getBackfill(labId, afterSeq, 100);
        if (typeof ack === 'function') ack({ ok: true, labId, messages });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err?.message || 'BACKFILL_ERROR', messages: [] });
      }
    });

    // MỤC 6: Báo hiệu gọi video 1-1 giữa trợ giảng và sinh viên (dumb relay SDP)
    socket.on('call:offer', async (payload, ack) =&gt; {
      try {
        const { callId, labId, toUserId, sdp } = payload || {};
        buildRoomName('lab', labId);
        const calleeRoom = buildRoomName('user', toUserId);

        // Kiểm quyền cùng phòng lab cho cả người gọi và người nhận
        if (!canAccessLab(userId, labId) || !canAccessLab(toUserId, labId) || toUserId === userId) {
          if (typeof ack === 'function') ack({ ok: false, error: 'FORBIDDEN_LAB' });
          return;
        }

        // Kiểm người nhận có online trên toàn cụm không (Adapter API fetchSockets)
        const calleeSockets = await io.in(calleeRoom).fetchSockets();
        if (calleeSockets.length === 0) {
          if (typeof ack === 'function') ack({ ok: false, reason: 'offline' });
          return;
        }

        // Kiểm trạng thái bận của cả 2 phía
        const [selfBusy, peerBusy] = await Promise.all([
          shared.getUserCallId(userId),
          shared.getUserCallId(toUserId),
        ]);
        if (selfBusy || peerBusy) {
          io.to(userRoom).emit('call:busy', { callId, who: selfBusy ? 'self' : 'peer' });
          if (typeof ack === 'function') ack({ ok: false, reason: 'busy' });
          return;
        }

        const callRecord = {
          callId,
          labId,
          fromUserId: userId,
          toUserId,
          callerSocketId: socket.id,
          calleeSocketId: null,
          state: 'ringing',
        };
        await shared.setCall(callRecord);
        metrics.callsActive += 1;

        // Dumb relay: giữ NGUYÊN chuỗi SDP không chỉnh sửa bất kỳ byte nào
        io.to(calleeRoom).emit('call:incoming', {
          callId,
          labId,
          fromUserId: userId,
          sdp,
        });

        // Hẹn giờ đổ chuông phía server
        const timer = setTimeout(async () =&gt; {
          ringTimers.delete(callId);
          if (closing) return;
          try {
            const latest = await shared.getCall(callId);
            if (!latest || latest.state !== 'ringing') return;
            await shared.deleteCall(latest);
            metrics.callsActive = Math.max(0, metrics.callsActive - 1);
            io.to(buildRoomName('user', latest.fromUserId)).emit('call:end', { callId, reason: 'no-answer' });
            io.to(buildRoomName('user', latest.toUserId)).emit('call:end', { callId, reason: 'no-answer' });
          } catch {
            // Bỏ qua khi worker đang tắt
          }
        }, ringTimeoutMs);
        timer.unref();
        ringTimers.set(callId, timer);

        if (typeof ack === 'function') ack({ ok: true, callId });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err?.message || 'CALL_OFFER_ERROR' });
      }
    });

    socket.on('call:answer', async (payload, ack) =&gt; {
      try {
        const { callId, sdp } = payload || {};
        const call = await shared.getCall(callId);
        if (!call || call.toUserId !== userId || call.state !== 'ringing') {
          if (typeof ack === 'function') ack({ ok: false, error: 'CALL_NOT_RINGING' });
          return;
        }
        const t = ringTimers.get(callId);
        if (t) {
          clearTimeout(t);
          ringTimers.delete(callId);
        }
        call.state = 'active';
        call.calleeSocketId = socket.id;
        await shared.setCall(call);

        // Chuyển tiếp answer nguyên vẹn cho người gọi
        io.to(buildRoomName('user', call.fromUserId)).emit('call:answer', {
          callId,
          fromUserId: userId,
          sdp,
        });
        // Báo các tab khác của chính người nghe ngừng đổ chuông
        socket.to(userRoom).emit('call:answered-elsewhere', { callId });

        if (typeof ack === 'function') ack({ ok: true });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err?.message || 'CALL_ANSWER_ERROR' });
      }
    });

    socket.on('call:ice', async (payload) =&gt; {
      const { callId, toUserId, candidate } = payload || {};
      const call = await shared.getCall(callId);
      if (!call) return;
      if (userId !== call.fromUserId &amp;&amp; userId !== call.toUserId) return;
      const target = toUserId || (userId === call.fromUserId ? call.toUserId : call.fromUserId);
      io.to(buildRoomName('user', target)).emit('call:ice', { callId, fromUserId: userId, candidate });
    });

    socket.on('call:end', async (payload, ack) =&gt; {
      const { callId, reason = 'hangup' } = payload || {};
      const call = await shared.getCall(callId);
      if (!call) {
        if (typeof ack === 'function') ack({ ok: true });
        return;
      }
      // Chặn user thứ ba không thuộc cuộc gọi gửi call:end phá cuộc gọi của người khác
      if (userId !== call.fromUserId &amp;&amp; userId !== call.toUserId) {
        if (typeof ack === 'function') ack({ ok: false, error: 'FORBIDDEN_CALL' });
        return;
      }
      // Chặn tab phụ không sở hữu cuộc gọi cúp nhầm cuộc gọi đang nói ở tab khác
      if (call.state === 'active' &amp;&amp; socket.id !== call.callerSocketId &amp;&amp; socket.id !== call.calleeSocketId) {
        if (typeof ack === 'function') ack({ ok: false, ignored: true });
        return;
      }
      const t = ringTimers.get(callId);
      if (t) {
        clearTimeout(t);
        ringTimers.delete(callId);
      }
      await shared.deleteCall(call);
      metrics.callsActive = Math.max(0, metrics.callsActive - 1);
      const other = userId === call.fromUserId ? call.toUserId : call.fromUserId;
      io.to(buildRoomName('user', other)).emit('call:end', { callId, reason });
      // Báo các tab phụ của chính người thao tác tắt chuông / đóng trạng thái gọi
      socket.to(userRoom).emit('call:end', { callId, reason });
      if (typeof ack === 'function') ack({ ok: true });
    });

    // MỤC 4 &amp; 6: Dọn presence đa tab + debounce và dọn cuộc gọi ma khi tab giữ cuộc gọi sập
    socket.on('disconnect', async (reason) =&gt; {
      if (closing) return;
      try {
        // 1) Dọn cuộc gọi nếu đúng socket đang giữ cuộc gọi sập (kể cả khi user còn tab khác!)
        const activeCallId = await shared.getUserCallId(userId);
        if (activeCallId) {
          const call = await shared.getCall(activeCallId);
          if (call &amp;&amp; (call.callerSocketId === socket.id || call.calleeSocketId === socket.id)) {
            const t = ringTimers.get(activeCallId);
            if (t) {
              clearTimeout(t);
              ringTimers.delete(activeCallId);
            }
            await shared.deleteCall(call);
            metrics.callsActive = Math.max(0, metrics.callsActive - 1);
            const peerId = userId === call.fromUserId ? call.toUserId : call.fromUserId;
            io.to(buildRoomName('user', peerId)).emit('call:end', {
              callId: activeCallId,
              reason: 'peer-disconnected',
            });
          }
        }

        // 2) Reference counting đa tab + debounce cho presence
        const remaining = await shared.removeSocket(userId, socket.id);
        if (remaining &gt; 0) return;

        const isExplicit = reason === 'client namespace disconnect' || reason === 'server namespace disconnect';
        if (isExplicit) {
          const wentOffline = await shared.markOfflineIfEmpty(userId);
          if (wentOffline) emitPresenceToAudience(userId, 'offline');
          return;
        }

        const prevTimer = pendingOfflineTimers.get(userId);
        if (prevTimer) clearTimeout(prevTimer);
        const timer = setTimeout(async () =&gt; {
          pendingOfflineTimers.delete(userId);
          if (closing) return;
          try {
            const wentOffline = await shared.markOfflineIfEmpty(userId);
            if (wentOffline) emitPresenceToAudience(userId, 'offline');
          } catch {
            // Bỏ qua khi worker đang tắt
          }
        }, presenceDebounceMs);
        timer.unref();
        pendingOfflineTimers.set(userId, timer);
      } catch {
        // Bỏ qua lỗi khi server đang đóng
      }
    });

    // Khởi tạo phòng bền (Pattern 1 — Chương 1.5) + cập nhật presence rồi phát session:ready
    void (async () =&gt; {
      try {
        await socket.join(userRoom);
        for (const labId of userLabs) {
          await socket.join(buildRoomName('lab', labId));
        }
        // Chặn race condition: nếu socket đã ngắt giữa lúc await socket.join thì không thêm vào presence
        if (socket.disconnected) return;
        const { becameOnline } = await shared.addSocket(userId, socket.id);
        if (socket.disconnected) {
          await shared.removeSocket(userId, socket.id);
          await shared.markOfflineIfEmpty(userId);
          return;
        }
        if (becameOnline) {
          emitPresenceToAudience(userId, 'online');
        }
        socket.emit('session:ready', {
          workerId,
          userId,
          role,
          labs: userLabs,
        });
      } catch {
        // Socket đã đóng trước khi hoàn tất khởi tạo
      }
    })();
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.once('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    workerId,
    port,
    io,
    httpServer,
    store,
    metrics,
    getHealthSnapshot: buildHealthSnapshot,
    // MỤC 5: Thu hồi phiên xuyên toàn cụm bằng Adapter API disconnectSockets(true)
    async revokeUserSessions(targetUserId) {
      const room = buildRoomName('user', targetUserId);
      const targets = await io.in(room).fetchSockets();
      io.in(room).disconnectSockets(true);
      return targets.length;
    },
    // MỤC 5: Graceful shutdown (bật cờ closing -&gt; dọn timer -&gt; io.close -&gt; Redis -&gt; SQLite)
    async close() {
      closing = true;
      for (const t of pendingOfflineTimers.values()) clearTimeout(t);
      pendingOfflineTimers.clear();
      for (const t of ringTimers.values()) clearTimeout(t);
      ringTimers.clear();

      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      httpServer.closeAllConnections?.();

      for (const t of pendingOfflineTimers.values()) clearTimeout(t);
      pendingOfflineTimers.clear();
      for (const t of ringTimers.values()) clearTimeout(t);
      ringTimers.clear();

      if (pubClient) pubClient.disconnect();
      if (subClient) subClient.disconnect();
      if (stateClient) stateClient.disconnect();
      store.close();
    },
  };
}</code></pre>

<p><strong>2. Complete client SDK implementation (<code>client-sdk.mjs</code>):</strong></p>
<pre><code class="language-javascript">// chay/io-du-an-cuoi-khoa/giai/client-sdk.mjs
// LỜI GIẢI THAM KHẢO — Client SDK cho LabFlow Live Room
import crypto from 'node:crypto';
import { io as createClient } from 'socket.io-client';

/**
 * MỤC 1b: Kết nối resilient — truyền token qua auth callback (không dùng query string)
 * và bật tryAllTransports: true để tự lùi về polling nếu proxy chặn WebSocket Upgrade.
 */
export function createLabFlowClient(url, { getToken, extraHeaders, transports = ['websocket', 'polling'] } = {}) {
  return createClient(url, {
    transports,
    tryAllTransports: true,
    auth: (cb) =&gt; cb({ token: typeof getToken === 'function' ? getToken() : '' }),
    extraHeaders,
    reconnection: true,
    reconnectionDelay: 60,
    reconnectionDelayMax: 150,
    timeout: 1500,
  });
}

/**
 * MỤC 1c: Phân biệt lỗi xác thực (khung 44, socket.active === false) với lỗi mạng tạm thời.
 * Chỉ đăng xuất khi thật sự là lỗi xác thực; rớt mạng thì giữ phiên để tự nối lại.
 */
export function classifyConnectError(err, socketActive) {
  const msg = String(err?.message || '');
  const isAuthError = !socketActive || msg.startsWith('AUTH_');
  return {
    isAuthError,
    shouldLogout: isAuthError,
  };
}

/**
 * MỤC 3b: Tạo messageId UUID v4 MỘT LẦN trước vòng thử lại; dùng .timeout().emitWithAck()
 * với backoff ngắn để đảm bảo at-least-once phía client + exactly-once cùng SQLite UNIQUE phía server.
 */
export async function sendMessageReliable(socket, { labId, text }, { timeoutMs = 250, maxAttempts = 3 } = {}) {
  const messageId = crypto.randomUUID();
  let lastError = null;
  for (let attempt = 1; attempt &lt;= maxAttempts; attempt += 1) {
    try {
      const ack = await socket.timeout(timeoutMs).emitWithAck('chat:send', { messageId, labId, text });
      return { ...ack, attempts: attempt, messageId };
    } catch (err) {
      lastError = err;
      if (attempt &lt; maxAttempts) {
        await new Promise((r) =&gt; setTimeout(r, attempt * 40));
      }
    }
  }
  throw lastError || new Error('SEND_FAILED');
}

/**
 * MỤC 3c: Gộp tin nhắn từ realtime + room:backfill, khử trùng theo messageId, sắp theo seq tăng dần.
 */
export function mergeLabMessages(existing, incoming) {
  const byId = new Map();
  for (const m of [...(existing || []), ...(incoming || [])]) {
    if (!m || !m.messageId) continue;
    byId.set(m.messageId, m);
  }
  return [...byId.values()].sort((a, b) =&gt; Number(a.seq) - Number(b.seq));
}

/**
 * MỤC 6c: Hàng đợi Trickle ICE giữ các ứng viên đến trước remoteDescription và xả FIFO khi sẵn sàng.
 */
export function createIceCandidateQueue(onApply) {
  let hasRemote = false;
  const queue = [];
  return {
    push(candidate) {
      if (hasRemote) {
        onApply(candidate);
      } else {
        queue.push(candidate);
      }
    },
    markRemoteReady() {
      hasRemote = true;
      const count = queue.length;
      while (queue.length &gt; 0) {
        onApply(queue.shift());
      }
      return count;
    },
    size() {
      return queue.length;
    },
  };
}</code></pre>

<p><strong>3. Verified real output of the reference solution (<code>kiem-thu.mjs full</code>):</strong></p>
<div class="out">=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: FULL) ===
[M1] PASS (1.5/1.5) — Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)
     extract3=true | sources(cookie=true,bearer=true,auth=true) | reject(query=true,exp=true,bad=true) | proxyFallback=true(polling) | authRefresh=true | errClassify=true
[M2] PASS (1.5/1.5) — Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)
     roomGuard=6/6 | cuongBlocked(join=true,send=true) | delivery(binh=1,cuong=0) | syncHandler=true
[M3] PASS (2.0/2.0) — Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)
     retry(attempts=2,dup=true,dbRows=1) | backfill(missed=2,seqs=[1,2,3],cuongBlocked=true)
[M4] PASS (1.5/1.5) — Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)
     binhSawAn=[online,offline] | cuongSawAn=0 | multiTab=true | debounce=true
[M5] PASS (1.5/1.5) — Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)
     adapter=RedisAdapter | crossMsg=1 | sockets(local=1,cluster=2) | revoke=true(io server disconnect) | sticky(rrFail=4/4,sticky=4/4) | degradedSafe=true
[M6] PASS (1.0/1.0) — WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)
     aclOff=true | sdpIntact=true | multiTab=true | ghost=peer-disconnected | ringTimeout=no-answer | iceQ=true | turn=true | maxBuf=65536
[M7] PASS (1.0/1.0) — Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)
     auth401=401/401 | ok200=200/200 | noSecretLeak=true | fields=true | html=true | arch=4/4
=== TONG KET (FULL): 7/7 muc PASS | Diem tu dong: 10.0/10.0 ===</div>

<p><strong>4. Why each key design decision was made:</strong></p>
<ul>
<li><strong>Why check <code>getByMessageId</code> before Redis <code>INCR</code>?</strong> If an ack is lost and the client retries, returning the existing row early prevents sequence-number gaps (<code>1, 3, 4</code>) while <code>ON CONFLICT(message_id) DO NOTHING</code> still guarantees safety under concurrent races across 2 workers.</li>
<li><strong>Why combine Redis <code>SET ... EX 3600 NX</code>, <code>EXPIRE 3600</code>, and <code>if (socket.disconnected) return;</code>?</strong> During a fast network drop-and-reconnect inside the debounce window, Tab 1 reconnects on Worker 2 while Worker 1's debounce timer is still ticking; keeping <code>labflow:online:&lt;userId&gt;</code> set prevents spurious offline/online flips. Checking <code>socket.disconnected</code> before/after <code>shared.addSocket()</code> prevents stuck online users if a socket closes mid-<code>join</code>, and TTL <code>EXPIRE 3600</code> ensures crashed workers never leave permanent ghost presence keys (Lesson 4.3).</li>
<li><strong>Why store active call records in Redis and enforce participant ACL on <code>call:end</code>?</strong> When student <code>sv_an</code> is on Worker 1 and TA <code>ta_minh</code> answers from Worker 2, Worker 2 must read the ringing call, claim <code>calleeSocketId</code>, and silence <code>ta_minh</code>'s second tab on Worker 1 via <code>socket.to('user:ta_minh')</code>. Checking <code>userId !== call.fromUserId &amp;&amp; userId !== call.toUserId</code> inside <code>call:end</code> stops any third party (like <code>sv_cuong</code>) from terminating someone else's ringing call, while <code>socket.to(userRoom).emit('call:end', ...)</code> silences the acting user's secondary tabs when declining a call.</li>
<li><strong>Why keep <code>closing = true</code> in <code>close()</code>?</strong> Calling <code>io.close()</code> triggers <code>disconnect</code> events on live sockets; guarding disconnect callbacks and timers with <code>closing</code> guarantees zero unhandled Redis <code>Connection is closed</code> errors during rolling deploys.</li>
</ul>
</details>

<h3>🎤 Defence questions</h3>
<p>Prepare concise, evidence-backed answers to these 10 oral defence / OJT interview questions covering the entire course (Chapters 0–11):</p>
<ol>
<li><strong>(Ch. 0 &amp; Ch. 2) A teammate says "Socket.IO is just a wrapper over WebSocket, so we can connect with a plain browser <code>new WebSocket()</code> or put <code>transports: ['websocket', 'polling']</code> and it will fall back automatically." What is wrong with both claims?</strong><br/><em>Sample answer:</em> First, Socket.IO speaks Engine.IO + Socket.IO framing (<code>0{...}</code>, <code>40</code>, <code>42[...]</code>), so a raw <code>WebSocket</code> client cannot talk to a Socket.IO server. Second, in <code>engine.io-client</code> 6.6, setting <code>transports: ['websocket', 'polling']</code> tries WebSocket first and does <em>not</em> fall back to polling unless <code>tryAllTransports: true</code> is explicitly set — a real bug caught on cuongthai.com behind an Upgrade-stripping proxy.</li>
<li><strong>(Ch. 1) Why does LabFlow track presence, rooms, and calls by <code>userId</code> instead of <code>socket.id</code>, and what happens to <code>socket.rooms</code> when a laptop briefly drops Wi-Fi?</strong><br/><em>Sample answer:</em> Without <code>connectionStateRecovery</code> (and with classic <code>@socket.io/redis-adapter</code>), every reconnect generates a brand-new <code>socket.id</code> and starts with only the self-room <code>socket.id</code>; all lab rooms are gone. Re-deriving permitted rooms from <code>userId</code> on every <code>connection</code> (Pattern 1) plus client <code>room:backfill</code> guarantees full recovery.</li>
<li><strong>(Ch. 1 &amp; Ch. 2) Why did we forbid <code>?token=...</code> in the Socket.IO URL query string?</strong><br/><em>Sample answer:</em> Query strings are logged in plain text by Nginx, Cloudflare, load balancers, and browser history. Using HttpOnly cookies, <code>Authorization: Bearer</code> headers, or <code>handshake.auth</code> (which rides inside the Engine.IO/Socket.IO payload, not the URL) prevents credential leakage.</li>
<li><strong>(Ch. 3) Why did LabFlow Live Room use rooms (<code>lab:A201</code>, <code>user:sv_an</code>) on the default namespace <code>/</code> instead of creating a dynamic namespace <code>/lab-A201</code> per room?</strong><br/><em>Sample answer:</em> Rooms are lightweight in-memory <code>Set</code> entries on the adapter with zero extra handshake cost, and <code>io.to(['lab:A201', 'lab:B104'])</code> deduplicates members automatically (union semantics). Dynamic namespaces hold separate middleware/adapter structures and easily leak memory if not cleaned up; namespaces are only needed when auth rules or feature isolation truly differ (like <code>/admin</code>).</li>
<li><strong>(Ch. 4) Prove why <code>io.emit('presence:update')</code> breaks at scale during a VPS deploy, and explain how your solution fixes both the O(N&sup2;) storm and multi-tab flickering.</strong><br/><em>Sample answer:</em> When N users reconnect after a restart, global <code>io.emit</code> sends 1+2+&hellip;+N = N(N+1)/2 packets (~50 million at N=10,000; measured at 2,001,000 for N=2,000 in Lesson 4.1). Targeting only the user's lab rooms reduces cost to O(N &times; audience). Reference counting via Redis <code>SADD</code>/<code>SREM</code>/<code>SCARD</code> plus a 2-second disconnect debounce stops both multi-tab and brief-Wi-Fi flicker.</li>
<li><strong>(Ch. 2 &amp; Ch. 5) If you already attached <code>@socket.io/redis-adapter</code> across 2 workers, why do polling clients still fail with HTTP 400 when Nginx uses round-robin — and why does <code>hash &#36;cookie_io</code> also fail?</strong><br/><em>Sample answer:</em> Redis adapter broadcasts Socket.IO events between workers, but Engine.IO polling holds HTTP session state in worker memory. Without sticky routing, request #2 hits the other worker ("Session ID unknown"). <code>hash &#36;cookie_io</code> fails because the very first GET handshake carries no <code>io</code> cookie yet, so it hashes an empty string and splits the session; <code>ip_hash</code> (or sticky by <code>sid</code>) fixes it.</li>
<li><strong>(Ch. 5) Why is attaching the Redis adapter asynchronously <em>after</em> <code>httpServer.listen()</code> a critical production bug?</strong><br/><em>Sample answer:</em> Replacing <code>io.adapter(...)</code> after sockets have already connected swaps out the old in-memory adapter map for a fresh empty RedisAdapter, silently wiping every socket's room memberships until they reconnect. Attach Redis before <code>listen()</code>, or stay explicitly in <code>degraded: true</code> in-memory mode and rely on health checks/restarts to recover.</li>
<li><strong>(Ch. 6) TCP guarantees ordered, reliable delivery — so why did LabFlow still need client UUIDs, <code>emitWithAck</code> retries, SQLite <code>UNIQUE(message_id)</code>, Redis <code>INCR</code>, and <code>room:backfill</code>?</strong><br/><em>Sample answer:</em> TCP only guarantees bytes inside a <em>single unbroken</em> connection. When a socket drops mid-flight, Socket.IO (default at-most-once) silently discards undelivered frames and does not replay them on reconnect (and classic <code>@socket.io/redis-adapter</code> does not support <code>connectionStateRecovery</code>). Client retry with one UUID gives at-least-once; SQLite <code>UNIQUE</code> upgrades it to exactly-once; Redis <code>INCR</code> gives cluster-wide order; and <code>room:backfill</code> closes offline gaps.</li>
<li><strong>(Ch. 7) How much traffic goes through your Socket.IO server during a 10-minute 1-on-1 TA video call, why must the server never rewrite SDP, and what breaks if a 5-person lab team switches to P2P mesh?</strong><br/><em>Sample answer:</em> Socket.IO only relays signalling (roughly 5–30 small frames, a few kilobytes total — measured as 28 frames / ~30.6 KB on cuongthai.com); actual audio/video flows via WebRTC RTP/UDP peer-to-peer (or through TURN for Symmetric NAT, using short-lived HMAC-SHA1 credentials). Rewriting SDP breaks negotiated codec/fingerprint lines and causes <code>setRemoteDescription</code> failures. In a 5-person mesh, every student must upload 4 video streams simultaneously (~1.5 Mbps per stream, ~6 Mbps total per student — matching the N=5 mesh measurement in Lesson 7.5), which collapses consumer Wi-Fi — so group video requires an SFU (mediasoup/LiveKit) while Socket.IO remains only the control plane.</li>
<li><strong>(Ch. 8, 9, 10 &amp; 11) Your professor asks to add three new features to LabFlow: (a) real-time co-editing of lab reports, (b) 40 ESP32 temperature sensors streaming every second, and (c) lab equipment damage-deposit payments. Which ones should NOT use Socket.IO events directly, and how do you debug when a student says "chat stopped working"?</strong><br/><em>Sample answer:</em> (a) Co-editing reports needs a CRDT like <strong>Yjs</strong> over a dedicated WebSocket endpoint because naive Socket.IO text events diverge under concurrent edits (Ch. 8). (b) ESP32 microcontrollers lack heavy Socket.IO clients, so they connect via <strong>raw WebSocket (<code>ws</code>)</strong> with manual exponential backoff + jitter and bridge telemetry into Socket.IO rooms for web dashboards (Ch. 9). (c) Payments belong on <strong>HTTP POST + <code>Idempotency-Key</code></strong> with a Socket.IO "doorbell" notification after DB commit (Ch. 6.5). For debugging "chat stopped working", I walk the <strong>Q1 &rarr; Q2 &rarr; Q3 &rarr; Q4</strong> decision tree in order and stop at the first red layer (using <code>/health/socket</code>, <code>curl</code> OPEN check, wire frames <code>42</code>/<code>44</code>, and Redis <code>PSUBSCRIBE 'socket.io#*'</code>) instead of guessing with random logs (Ch. 10).</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">At-most-once vs. Exactly-once</span><span class="v">Socket.IO's default fire-and-forget delivery versus combining client UUID retries + server DB <code>UNIQUE</code> deduplication so every message is stored once.</span></div>
<div class="kv"><span class="k">Sticky session</span><span class="v">Load-balancer routing (e.g. <code>ip_hash</code> or <code>sid</code> affinity) that keeps every Engine.IO polling request of one session on the same worker.</span></div>
<div class="kv"><span class="k">Redis adapter</span><span class="v">Pub/Sub bridge (<code>@socket.io/redis-adapter</code>) that forwards room broadcasts and Adapter API calls across multiple Node.js workers.</span></div>
<div class="kv"><span class="k">Reference counting (Presence)</span><span class="v">Counting all open sockets per <code>userId</code> across the cluster (<code>SADD</code>/<code>SREM</code>/<code>SCARD</code>) so closing one tab does not mark a multi-tab user offline.</span></div>
<div class="kv"><span class="k">Audience-scoped presence</span><span class="v">Emitting online/offline updates only to shared rooms/contacts instead of global <code>io.emit</code>, avoiding O(N&sup2;) reconnect storms.</span></div>
<div class="kv"><span class="k">Dumb relay (WebRTC signalling)</span><span class="v">Forwarding SDP offers/answers and ICE candidates byte-for-byte through Socket.IO without altering codec or crypto lines.</span></div>
<div class="kv"><span class="k">Trickle ICE queue</span><span class="v">Client FIFO buffer holding ICE candidates that arrive before <code>setRemoteDescription()</code> completes, then flushing them in order.</span></div>
<div class="kv"><span class="k">Ephemeral TURN credentials</span><span class="v">Short-lived <code>coturn</code> <code>use-auth-secret</code> credentials (<code>&lt;expireSec&gt;:&lt;userId&gt;</code> + HMAC-SHA1) issued via HTTP instead of static passwords.</span></div>
<div class="kv"><span class="k">Graceful shutdown</span><span class="v">Setting a closing flag, clearing timers, calling <code>io.close()</code>, then closing Redis and SQLite so deploys drop zero in-flight operations.</span></div>
<div class="kv"><span class="k">Q1–Q4 Decision Tree</span><span class="v">Ordered realtime triage: Q1 Connected? &rarr; Q2 On wire? &rarr; Q3 Handler ran? &rarr; Q4 Side effect persisted? Stop at the first red layer.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>LabFlow Live Room</strong> unifies the entire Socket.IO course (Chapters 0–11) into one testable system with a 3-hour <strong>PE mode</strong> (M1–M3: auth, ACL rooms, ack/dedupe/backfill) and a 1–2 week <strong>Extended mode</strong> (M4–M7: Redis presence, 2-worker cluster + sticky proxy, 1-on-1 WebRTC signalling, and admin-guarded diagnostics).</li>
<li>Every critical invariant is enforced by real code and automated tests: no query-string tokens, no leaked secrets, no global O(N&sup2;) presence, no duplicate DB writes on retry, no late Redis adapter attachment, and no SDP mutation.</li>
<li>Knowing <strong>when NOT to use Socket.IO</strong> (Yjs CRDT for co-editing, raw <code>ws</code> bridge for ESP32 IoT, HTTP + <code>Idempotency-Key</code> for payments, WebRTC RTP/UDP for video media) is just as important as mastering Socket.IO itself.</li>
<li>Continue connecting this capstone to the rest of your backend path: <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-3-xac-thuc-phan-quyen-socket">Node.js Socket Auth</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis Pub/Sub</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx WebSocket Upgrade</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS Graceful Shutdown</a>, and <a href="/roadmap/backend">Backend Roadmap</a>.</li>
</ul>

<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Official Documentation</span><span class="lc-sub">Reference for Engine.IO handshakes, transports, namespaces, rooms, acknowledgements, and production deployment checklists.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Server API</span><span class="lc-sub">Exact signatures for <code>io.use()</code>, <code>fetchSockets()</code>, <code>disconnectSockets()</code>, <code>maxHttpBufferSize</code>, and <code>io.close()</code>.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Client API</span><span class="lc-sub">Official specification for <code>auth</code> callbacks, <code>tryAllTransports</code>, <code>timeout().emitWithAck()</code>, and reconnection options.</span></span>
</a>
<a class="link-card" href="https://docs.yjs.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Yjs CRDT Documentation</span><span class="lc-sub">Why collaborative documents require CRDT state sync rather than naive Socket.IO message events (Chapter 8 boundary).</span></span>
</a>
<a class="link-card" href="https://github.com/websockets/ws" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">ws — Node.js Raw WebSocket Library</span><span class="lc-sub">Reference for building raw WebSocket device gateways bridged to Socket.IO dashboards (Chapter 9 boundary).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Dự án cuối khoá (Thể thức PE + Bản mở rộng) · LabFlow Live Room</span>
<h2>Dự án cuối khoá — Xây dựng và gia cố LabFlow Live Room (Đề PE 3 giờ &amp; Bản cụm đầy đủ)</h2>
<p class="lead">Qua mười bài lab thực hành, bạn đã rèn từng tầng riêng lẻ của Socket.IO: vòng đời kết nối, transport (phương thức truyền tải) và sticky session (phiên dính vào cùng một worker), room (phòng định tuyến), presence (trạng thái trực tuyến), cụm Redis, ack (xác nhận nhận tin) + khử trùng, báo hiệu WebRTC, ranh giới CRDT, cầu nối raw WebSocket và cây chẩn đoán Q1–Q4. Dự án cuối khoá này ghép trọn vẹn kiến thức cả khoá vào một sản phẩm chuẩn đi làm — <strong>LabFlow Live Room</strong> — tổ chức theo hai thể thức: <strong>đề thi thực hành PE 3 giờ</strong> và <strong>bài tập lớn mở rộng 1–2 tuần</strong>, đi kèm bộ kiểm thử nghiệm thu tự động, rubric 10 điểm có điều kiện liệt, lời giải tham khảo chạy thật và 10 câu hỏi bảo vệ trước hội đồng.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nhóm đồ án SWP391 của bạn ở FPTU chỉ còn một tuần nữa là bảo vệ <strong>LabFlow</strong> (hệ thống đặt phòng lab, mượn thiết bị và trực hỗ trợ kỹ thuật của trường) — và ngay sau đó bạn bước vào kỳ OJT (thực tập tại doanh nghiệp) mảng backend. Trong mười sprint trước (<a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> đến <a href="/courses/socket-io/learn?lessonSlug=io-lab-10">Lab 10</a>), các thành viên làm nhanh từng bản thử nghiệm rời rồi ghép vội thành một máy chủ duy nhất (<code>labflow-live-room.mjs</code>) và một bộ client SDK (bộ công cụ phía máy khách, <code>client-sdk.mjs</code>).</p>
<p>Khi kiểm thử trước ngày nộp với hai worker (tiến trình máy chủ) đứng sau bộ cân bằng tải (load balancer) và Redis thật, <strong>toàn bộ 7 hạng mục đều ĐỎ (0/7 PASS)</strong>:</p>
<ul>
<li><strong>Lộ token xác thực &amp; kẹt sau proxy:</strong> máy chủ đọc token (thẻ định danh phiên) từ URL query string (chuỗi truy vấn sau dấu <code>?</code>, làm lộ khoá đăng nhập vào access log của nginx), bỏ qua cookie/Bearer/<code>auth</code>, không bọc <code>try/catch</code> khi giải mã token hỏng, còn client đứng sau proxy mạng trường gỡ mất header <code>Upgrade</code> thì lặp lỗi mãi mà không lùi về polling (hỏi lặp HTTP).</li>
<li><strong>Vỡ cách ly phòng lab:</strong> sinh viên chỉ thuộc phòng <code>B104</code> (<code>sv_cuong</code>) vẫn vào đọc và gửi tin trộm vào phòng <code>A201</code>; hàm ghép tên phòng cho lọt cả <code>lab:undefined</code>; và lệnh <code>await</code> đặt trước chỗ đăng ký listener làm rơi các sự kiện gửi sớm ngay sau lúc kết nối.</li>
<li><strong>Mất tin và nhân đôi tin nhắn:</strong> khi mất ack trên đường về, client thử gửi lại nhưng lại tạo mã UUID mới ở mỗi lần thử, còn bảng SQLite không có ràng buộc duy nhất nên lưu thành hai dòng trùng; người dùng rớt mạng rồi nối lại thì mất trắng tin nhắn gửi trong lúc vắng mặt.</li>
<li><strong>Presence nhấp nháy và bùng nổ O(N&sup2;):</strong> mỗi lần ai đó vào/ra, máy chủ gọi <code>io.emit('presence:update')</code> phát toàn hệ thống (sinh viên phòng B104 nhận cả trạng thái người phòng A201), và đóng một tab ở Worker 2 làm báo offline ngay lập tức dù tab còn lại vẫn đang mở ở Worker 1.</li>
<li><strong>Cụm 2 worker bị chia đôi:</strong> hai worker chạy bộ nhớ riêng không gắn Redis adapter nên nửa số người mất tin nhắn; client polling dính lỗi <code>HTTP 400 "Session ID unknown"</code> khi chia tải vòng tròn (round-robin); và lệnh thu hồi phiên từ Worker 1 không đá được người dùng đang nối ở Worker 2.</li>
<li><strong>Hỏng báo hiệu gọi video 1–1 giữa Trợ giảng và Sinh viên:</strong> middleware tự ý sửa chuỗi SDP (làm hỏng thương lượng codec video), ứng viên Trickle ICE đến sớm bị vứt bỏ, gọi cho người đang offline vẫn đổ chuông vào hư không, nghe máy ở Tab 1 không tắt chuông ở Tab 2, tab đang nói sập để lại cuộc gọi ma, cấu hình TURN dùng mật khẩu tĩnh, và giới hạn gói <code>maxHttpBufferSize</code> vẫn để tới 1 MB.</li>
<li><strong>Trang chẩn đoán hở toang:</strong> hai đường dẫn nội bộ <code>/health/socket</code> và <code>/diagnostics</code> mở công khai không cần token quản trị — tệ hơn nữa, nó in thẳng <code>tokenSecret</code> (khoá bí mật ký phiên) ra màn hình!</li>
</ul>

<div class="note-ct"><strong>Bài học vận hành thật từ cuongthai.com gắn trong dự án này:</strong> Mọi yêu cầu trong đề đều bắt nguồn từ sự cố và phép đo thật trên <strong>cuongthai.com</strong> xuyên suốt Chương 1–11: tách trích xuất token 3 nguồn không lộ query string (<a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">1.4</a>), sửa lỗi đặt <code>transports: ['websocket', 'polling']</code> mà thiếu <code>tryAllTransports: true</code> (<code>frontend/src/lib/socket.ts:117</code>, <a href="/courses/socket-io/learn?lessonSlug=io-10-2-q1">10.2</a>), debounce presence 2 giây thay vì <code>io.emit</code> toàn cầu (<a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">1.2</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">4.1</a>), tuyệt đối không gắn Redis adapter muộn sau khi khởi động (commit <code>82084b1e2</code>, <a href="/courses/socket-io/learn?lessonSlug=io-5-3-redis-down">5.3</a>), tắt tiến trình tử tế có gọi <code>io.close()</code> (<a href="/courses/socket-io/learn?lessonSlug=io-5-4-checklist">5.4</a>), chuyển tiếp nguyên vẹn SDP kèm hẹn giờ đổ chuông 45 giây và dọn cuộc gọi ma (<a href="/courses/socket-io/learn?lessonSlug=io-7-2-sdp-ice">7.2</a>, <a href="/courses/socket-io/learn?lessonSlug=io-7-3-room-call">7.3</a>), và phân định rõ khi nào KHÔNG ép ghi chú cộng tác hay cảm biến ESP32 vào Socket.IO (<a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">8.1</a>, <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">9.1</a>, <a href="/courses/socket-io/learn?lessonSlug=io-11-1-song-qua">11.1</a>).</div>

<p><strong>Liên tưởng đời thường cho những phần khó nhất:</strong></p>
<ul>
<li><strong>Redis adapter và sticky session:</strong> hãy tưởng tượng hai toà nhà phòng lab nối với nhau bằng một đường dây tổng đài chung (Redis adapter) để thông báo phát ở Toà 1 vang sang cả Toà 2 — còn sticky session là quy định lễ tân giữ mọi lượt ghé thăm tiếp theo của một sinh viên quay đúng quầy đã phát thẻ cho bạn ấy. Hệ thống nhiều worker bắt buộc phải có <em>cả hai</em>.</li>
<li><strong>Ack + một mã UUID + ràng buộc UNIQUE trong CSDL:</strong> giống biên nhận giao hàng có một mã vận đơn cố định. Nếu tờ biên nhận bị rơi dọc đường mưa, bên gửi mang đúng mã vận đơn đó hỏi lại thì kho kiểm sổ trả lời "đã nhập rồi — không xuất thùng thứ hai".</li>
<li><strong>Presence đếm tham chiếu + debounce (hoãn ngắn gộp dao động) + giới hạn đối tượng nhận (audience):</strong> giống bảng đèn xanh treo trước cửa từng phòng lab (chỉ người cùng phòng nhìn thấy, không bắc loa phát thanh toàn trường). Bạn gập một laptop khi máy kia vẫn đang mở thì đèn chưa tắt; Wi-Fi chập chờn 1 giây thì bảng chờ ngắn trước khi gạch tên.</li>
<li><strong>Báo hiệu WebRTC (signalling) qua Socket.IO:</strong> Socket.IO chỉ là cô lễ tân giới thiệu Trợ giảng với Sinh viên và đưa nguyên vẹn danh thiếp (SDP &amp; ICE) giữa hai bên — nối máy xong, luồng hình ảnh và âm thanh chạy thẳng ngang hàng (peer-to-peer) hoặc qua trạm chuyển tiếp TURN, tuyệt đối không đi qua bàn lễ tân.</li>
</ul>

<p><strong>Góc bảo mật &amp; kẻ xấu lợi dụng:</strong> Một cổng realtime là đường biên giữ trạng thái sống lâu. Kẻ xấu có thể: (1) gom token từ access log của Nginx/Cloudflare nếu hệ thống chấp nhận <code>?token=...</code> trên URL, (2) đọc trộm trao đổi phòng lab hoặc gọi phá quấy nếu chỉ kiểm quyền ở giao diện mà quên kiểm ở máy chủ, (3) làm sập hoặc treo tiến trình Node.js bằng token sai định dạng hoặc gói nhị phân hàng chục MB khi thiếu <code>try/catch</code> và trần <code>maxHttpBufferSize</code>, và (4) chiếm toàn bộ phiên người dùng nếu trang <code>/diagnostics</code> không khoá xác thực và để lộ khoá bí mật ký token.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 — Ứng dụng LabFlow</span><span class="lz-v">Chat phòng lab có kiểm quyền (<code>chat:send</code>/<code>chat:message</code>/<code>room:backfill</code>), khử trùng SQLite <code>UNIQUE(message_id)</code>, thứ tự Redis <code>INCR</code>, presence đa tab có debounce theo phòng, báo hiệu gọi video 1–1 (dumb relay SDP + Trickle ICE + TURN) và trang <code>/diagnostics</code> có khoá admin.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 — Socket.IO &amp; Cụm</span><span class="lz-v">Một namespace mặc định <code>/</code>, các room <code>user:&lt;id&gt;</code> &amp; <code>lab:&lt;id&gt;</code>, middleware xác thực 3 nguồn <code>io.use()</code>, <code>@socket.io/redis-adapter</code> nối 2 worker và Adapter API (<code>fetchSockets</code>, <code>disconnectSockets</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 — Engine.IO &amp; Transport</span><span class="lz-v">Gói mở đầu OPEN <code>0{...}</code>, nâng cấp polling lên WebSocket, <code>tryAllTransports: true</code> lùi về polling sau proxy gỡ <code>Upgrade</code>, định tuyến sticky proxy, nhịp tim <code>pingInterval</code>/<code>pingTimeout</code> và trần gói 64 KB <code>maxHttpBufferSize</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 — Dây mạng &amp; Ranh giới kiến trúc</span><span class="lz-v">Các khung dây TCP/HTTP/WS (<code>0</code>, <code>40</code>, <code>42</code>, <code>44</code>), cùng đường ranh rõ ràng: Yjs CRDT cho báo cáo lab đồng soạn thảo (Ch. 8), cầu nối raw <code>ws</code> cho cảm biến ESP32 (Ch. 9) và mẫu lai HTTP + <code>Idempotency-Key</code> cho thanh toán (Ch. 6).</span></div>
</div>

<h3>📋 Đặc tả yêu cầu</h3>
<p>Mỗi yêu cầu đều ghi rõ chương nền tương ứng để bạn biết cần ôn lại bài nào nếu gặp vướng. Phần chức năng được chia thành <strong>Nhóm cốt lõi PE (M1–M3)</strong> và <strong>Nhóm mở rộng chuẩn vận hành (M4–M7)</strong>.</p>

<h4>Yêu cầu chức năng (FR — Functional Requirements)</h4>
<table>
<thead>
<tr><th>Mã</th><th>Mô-đun &amp; Chương ôn tập</th><th>Đặc tả (User story &amp; Hợp đồng hành vi)</th></tr>
</thead>
<tbody>
<tr><td><strong>M1</strong></td><td>Xác thực &amp; Transport bền bỉ<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">Ch. 1</a>, <a href="/courses/socket-io/learn?lessonSlug=io-2-4-curl">Ch. 2</a>, <a href="/courses/socket-io/learn?lessonSlug=io-10-2-q1">Ch. 10</a>)</td><td>Trích xuất token trong <code>io.use()</code> đúng thứ tự ưu tiên: (1) cookie <code>lf_token</code> &rarr; (2) header <code>Authorization: Bearer</code> &rarr; (3) <code>handshake.auth.token</code>. <strong>Cấm đọc token trên URL query string.</strong> Kiểm chữ ký HMAC-SHA256 và hạn dùng bên trong <code>try/catch</code>, luôn gọi <code>next()</code>. Phía client truyền token qua hàm callback <code>auth</code>, bật cơ chế lùi về polling khi proxy gỡ header <code>Upgrade</code>, và tách bạch lỗi xác thực (đăng xuất) với lỗi mạng tạm thời (giữ phiên).</td></tr>
<tr><td><strong>M2</strong></td><td>Phòng chat lab &amp; Phân quyền ACL<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-3-1-room">Ch. 3</a>, <a href="/courses/socket-io/learn?lessonSlug=io-3-5-event-name">Ch. 3.5</a>, <a href="/courses/socket-io/learn?lessonSlug=io-10-3-q2">Ch. 10</a>)</td><td>Kiểm tra tên room qua <code>buildRoomName(prefix, id)</code> (chặn <code>undefined</code>, <code>null</code>, rỗng, <code>NaN</code>, ký tự lạ). Kiểm quyền thành viên phòng lab (<code>canAccessLab</code>) ở cả <code>room:join</code>, <code>chat:send</code>, <code>room:backfill</code> lẫn <code>call:offer</code>. Đăng ký đồng bộ toàn bộ <code>socket.on(...)</code> trước mọi lệnh <code>await</code> để không rơi sự kiện gửi sớm. Tự động join lại các phòng hợp lệ lúc kết nối/nối lại (Pattern 1, <a href="/courses/socket-io/learn?lessonSlug=io-1-5-state">1.5</a>).</td></tr>
<tr><td><strong>M3</strong></td><td>Ack, Retry, Khử trùng &amp; Bù tin<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-1-3-reconnect">Ch. 1</a>, <a href="/courses/socket-io/learn?lessonSlug=io-6-2-ack-retry">Ch. 6</a>)</td><td>Client sinh một mã UUID <code>messageId</code> duy nhất trước vòng thử lại <code>chat:send</code> có timeout và ack. Máy chủ cưỡng chế duy nhất trong SQLite và cấp số thứ tự <code>seq</code> tăng dần đơn điệu theo từng phòng lab (Redis <code>INCR</code> khi chạy cụm, bộ đếm cục bộ ở chế độ PE 1 worker). Bản gửi lại trùng trả <code>{ ok: true, duplicate: true }</code> mà không chèn dòng thứ hai hay phát lại. Sau khi rớt mạng nối lại, client gọi <code>room:backfill</code> (<code>seq &gt; afterSeq</code>) và gộp bằng <code>mergeLabMessages</code> không trùng, đúng thứ tự.</td></tr>
<tr><td><strong>M4</strong></td><td>Presence phòng lab không nhấp nháy<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-1-2-disconnect">Ch. 1.2</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-1-presence-naive">Ch. 4</a>, <a href="/courses/socket-io/learn?lessonSlug=io-10-5-cluster-bugs">Ch. 10.5</a>)</td><td>Theo dõi các socket đang mở của từng <code>userId</code> xuyên worker bằng Redis (reference counting — đếm tham chiếu đa tab). Đóng 1 trong 2 tab tuyệt đối không phát <code>offline</code>. Rớt mạng bất ngờ (<code>transport close</code> / <code>ping timeout</code>) hoãn theo <code>presenceDebounceMs</code> (sản xuất: 2000 ms; kiểm thử: 260 ms) và huỷ báo offline nếu kịp nối lại. Ngắt chủ động báo offline ngay. Phát <code>presence:update</code> <strong>chỉ</strong> tới các phòng lab mà người đó thuộc về (audience scope) — tuyệt đối không <code>io.emit</code> toàn cầu.</td></tr>
<tr><td><strong>M5</strong></td><td>Cụm 2 worker, Redis Adapter &amp; Sticky<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky">Ch. 2.3</a>, <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Ch. 5</a>)</td><td>Chạy 2 worker nối Redis cục bộ qua <code>@socket.io/redis-adapter</code> với hai client <code>pub</code>/<code>sub</code> tách biệt, có listener <code>'error'</code> ở mọi client Redis, gắn <strong>trước</strong> khi <code>listen()</code>. Nếu Redis chết lúc khởi động và cho phép fallback (chạy dự phòng), đánh dấu <code>degraded: true</code> và không bao giờ gắn adapter muộn sau khi đã nhận socket. Cài đặt cân bằng tải sticky proxy (khắc phục HTTP 400 polling của round-robin). Dùng chung một hàm <code>buildHealthSnapshot()</code> đọc động <code>io.of('/').adapter.constructor.name</code> và <code>(await io.fetchSockets()).length</code> cho cả <code>worker.getHealthSnapshot()</code> (M5 chấm trực tiếp) lẫn <code>GET /health/socket</code> (M7). Đá phiên xuyên worker qua <code>revokeUserSessions</code> (trả về số socket đã ngắt) và cài đặt tắt tiến trình tử tế (graceful shutdown).</td></tr>
<tr><td><strong>M6</strong></td><td>Báo hiệu gọi video 1–1 Trợ giảng–Sinh viên<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-2-5-binary">Ch. 2.5</a>, <a href="/courses/socket-io/learn?lessonSlug=io-7-1-signalling">Ch. 7</a>)</td><td>Chuyển tiếp <code>call:offer</code>, <code>call:answer</code>, <code>call:ice</code>, <code>call:end</code> xuyên 2 worker qua phòng <code>user:&lt;id&gt;</code> và trạng thái cuộc gọi lưu trong Redis. Kiểm quyền phòng lab của cả người gọi lẫn người nhận; báo <code>reason: 'offline'</code> ngay bằng tra cứu socket toàn cụm; phát hiện <code>busy</code>; giữ nguyên vẹn chuỗi SDP từng byte (dumb relay — chuyển tiếp nguyên trạng); cài hẹn giờ đổ chuông <code>ringTimeoutMs</code> (<code>no-answer</code>); phát <code>call:answered-elsewhere</code> tới các tab phụ và bỏ qua lệnh cúp máy cũ từ tab không giữ cuộc gọi; dọn cuộc gọi ma (<code>peer-disconnected</code>) khi tab đang nói sập dù user vẫn còn tab khác. Cài hàng đợi Trickle ICE kiểu FIFO, khoá TURN ngắn hạn HMAC-SHA1 (lùi về STUN-only nếu thiếu secret) và hạ trần <code>maxHttpBufferSize &lt;= 64 KB</code>.</td></tr>
<tr><td><strong>M7</strong></td><td>Trang chẩn đoán &amp; Ranh giới kiến trúc<br/>(<a href="/courses/socket-io/learn?lessonSlug=io-8-1-hai-ws">Ch. 8</a>, <a href="/courses/socket-io/learn?lessonSlug=io-9-1-vi-sao">Ch. 9</a>, <a href="/courses/socket-io/learn?lessonSlug=io-10-1-cay">Ch. 10</a>, <a href="/courses/socket-io/learn?lessonSlug=io-11-1-song-qua">Ch. 11</a>)</td><td>Khoá <code>GET /health/socket</code> (JSON) và <code>GET /diagnostics</code> (HTML) bằng kiểm tra <code>x-admin-token</code> hằng thời gian (thiếu/sai trả <code>401</code>). Tuyệt đối không lộ <code>tokenSecret</code>, <code>adminToken</code> hay <code>turnSecret</code>. Dùng chung <code>buildHealthSnapshot()</code> (đọc động <code>adapterName</code> và <code>clusterSockets</code>) cho <code>GET /health/socket</code> và xuất HTML <code>/diagnostics</code> chứa <code>'LabFlow Live Room'</code>, tên adapter, chỉ số và <code>'Q1'</code>–<code>'Q4'</code>. Hoàn thiện <code>decideRealtimeChannel(feature)</code> nhận object <code>{ kind: string }</code> (đọc an toàn bằng <code>const kind = (typeof feature === 'string' ? feature : String(feature?.kind || '')).toLowerCase()</code>) cho đúng 4 giá trị <code>kind</code> ở bảng hợp đồng bên dưới.</td></tr>
</tbody>
</table>

<h4>Hợp đồng sự kiện, hàm SDK &amp; HTTP endpoint</h4>
<p>Bộ kiểm thử tự động (<code>kiem-thu.mjs</code>) kiểm cứng tên trường, kiểu giá trị trả về và chuỗi dấu hiệu trên HTML. Đọc kỹ bảng hợp đồng dưới đây trước khi viết mã để không trượt oan vì lệch tên trường:</p>
<table>
<thead>
<tr><th>Hạng mục</th><th>Sự kiện / Hàm / Endpoint</th><th>Hợp đồng đầu vào &amp; đầu ra mà <code>kiem-thu.mjs</code> kiểm cứng</th></tr>
</thead>
<tbody>
<tr><td><strong>M1 Auth &amp; SDK</strong></td><td><code>createLabFlowClient(url, { getToken, ... })</code><br/><code>classifyConnectError(err, socketActive)</code></td><td>Client truyền hàm <code>auth: (cb) =&gt; cb({ token: getToken() })</code> để khi đổi token rồi gọi <code>connect()</code> lại sẽ gửi token mới (<code>session:ready</code> trả về <code>userId</code> mới), bật <code>tryAllTransports: true</code> và không truyền token qua query string. <code>classifyConnectError</code> trả về <code>{ isAuthError: boolean, shouldLogout: boolean }</code>.</td></tr>
<tr><td><strong>M2 Room Guard &amp; ACL</strong></td><td><code>buildRoomName(prefix, id)</code><br/><code>room:join</code>, <code>chat:send</code>, <code>room:backfill</code>, <code>call:offer</code></td><td><code>buildRoomName</code> cho phép <code>id</code> khớp <code>/^[a-zA-Z0-9_-]+&#36;/</code> (cho phép dấu <code>_</code> như <code>sv_an</code> nhưng chặn <code>:</code> như <code>'A201:hack'</code>, cùng <code>undefined</code>, <code>null</code>, rỗng, khoảng trắng, <code>NaN</code>) và ném <code>Error</code> nếu sai. Vi phạm quyền phòng lab trả ack <code>{ ok: false, error: 'FORBIDDEN_LAB' }</code> (riêng <code>room:backfill</code> kèm <code>messages: []</code>).</td></tr>
<tr><td><strong>M3 Chat &amp; Backfill</strong></td><td><code>chat:send</code>, <code>room:backfill</code><br/><code>sendMessageReliable(...)</code>, <code>mergeLabMessages(a, b)</code></td><td>Ack của <code>chat:send</code> trả <code>{ ok: true, duplicate: boolean, messageId, labId, seq, senderId, text }</code>. <code>room:backfill</code> trả <code>{ ok: true, labId, messages }</code> sắp tăng dần theo <code>seq &gt; afterSeq</code>. <code>sendMessageReliable</code> trả <code>{ ...ack, attempts, messageId }</code>. <code>mergeLabMessages</code> khử trùng theo <code>messageId</code> và sắp theo <code>seq</code> tăng dần.</td></tr>
<tr><td><strong>M4 Presence</strong></td><td><code>presence:update</code></td><td>Phát <code>{ userId, status: 'online' | 'offline', labs? }</code> chỉ tới các phòng lab của user (lưu ý: dùng chuỗi <code>status</code>, <strong>khác</strong> các ví dụ lẻ ở Chương 1 &amp; 4 dùng boolean <code>online</code>).</td></tr>
<tr><td><strong>M5 Cụm &amp; Snapshot</strong></td><td><code>worker.getHealthSnapshot()</code><br/><code>worker.revokeUserSessions(userId)</code></td><td><code>getHealthSnapshot()</code> (dùng chung <code>buildHealthSnapshot()</code> với <code>GET /health/socket</code>) trả <code>{ ok, workerId, adapterName, degraded, localSockets, clusterSockets, rooms, metrics, config }</code> với <code>adapterName = io.of('/').adapter.constructor.name</code> và <code>clusterSockets = (await io.fetchSockets()).length</code>. <code>revokeUserSessions(userId)</code> phải trả về <code>number</code> (số socket đã ngắt trên toàn cụm).</td></tr>
<tr><td><strong>M6 WebRTC &amp; Hàng đợi ICE</strong></td><td><code>call:offer</code>, <code>call:answer</code>, <code>call:end</code><br/><code>createIceCandidateQueue(onApply)</code></td><td><code>call:offer</code> trả <code>{ ok: false, error: 'FORBIDDEN_LAB' }</code> khi sai quyền phòng, <code>{ ok: false, reason: 'offline' | 'busy' }</code> khi đối phương offline/bận, hoặc <code>{ ok: true, callId }</code>. <code>call:end</code> chặn người thứ ba bằng <code>{ ok: false, error: 'FORBIDDEN_CALL' }</code> và báo <code>call:end</code> cho cả đối phương lẫn các tab phụ. <code>createIceCandidateQueue</code> gồm <code>push(c)</code>, <code>size()</code> (<code>number</code>) và <code>markRemoteReady()</code> trả về <code>number</code> (số ứng viên đã xả).</td></tr>
<tr><td><strong>M7 Chẩn đoán &amp; Chọn kênh</strong></td><td><code>GET /health/socket</code>, <code>GET /diagnostics</code><br/><code>decideRealtimeChannel(feature)</code></td><td>Thiếu/sai <code>x-admin-token</code> trả HTTP <code>401</code>; đúng token trả HTTP <code>200</code> và 0 ký tự lộ secret. HTML <code>/diagnostics</code> bắt buộc chứa <code>'LabFlow Live Room'</code>, tên adapter hiện tại (vd <code>'RedisAdapter'</code>) và <code>'Q1'</code>–<code>'Q4'</code>. <code>decideRealtimeChannel(feature)</code> nhận object <code>{ kind: string }</code> ánh xạ <code>'lab-chat-room'</code> &rarr; <code>'socket-io'</code>, <code>'collaborative-lab-report'</code> &rarr; <code>'yjs-crdt'</code>, <code>'esp32-sensor-telemetry'</code> &rarr; <code>'raw-ws-bridge'</code>, <code>'equipment-deposit-payment'</code> &rarr; <code>'http-hybrid'</code>.</td></tr>
</tbody>
</table>

<h4>Yêu cầu phi chức năng &amp; Ràng buộc (NFR — Non-Functional Requirements)</h4>
<ul>
<li><strong>Chạy thuần Node, không cần trình duyệt hay mạng ngoài:</strong> Mọi bài kiểm chạy cục bộ trên <strong>Node.js 22+</strong> (module <code>.mjs</code> chuẩn và <code>node:sqlite</code> có sẵn), kèm <code>redis-server</code> cục bộ trên <code>PATH</code> cho M4–M7.</li>
<li><strong>Cổng gọn trong dải và dọn sạch tiến trình:</strong> Chỉ dùng các cổng localhost <code>19185–19193</code> (nằm trong dải <code>19150–19199</code>). Mọi worker, proxy, SQLite, timer và Redis tạm phải tự đóng sạch, không để tiến trình mồ côi và tổng thời gian kiểm thử dưới 28 giây.</li>
<li><strong>Kết quả kiểm thử tất định (deterministic):</strong> Output kiểm thử nghiệm thu khớp 100% giữa các lần chạy lặp lại (không dựa vào timestamp tuyệt đối hay <code>socket.id</code> ngẫu nhiên).</li>
<li><strong>Trung thực với điều kiện đo (Chương 11):</strong> Mọi con số độ trễ hoặc dung lượng bạn trình bày khi bảo vệ phải ghi rõ điều kiện đo (kích thước gói, số worker, cấu hình máy) theo tinh thần <a href="/courses/socket-io/learn?lessonSlug=io-11-1-song-qua">Bài 11.1</a>.</li>
</ul>

<h3>⏱ Thể thức làm bài</h3>
<p>Dự án được thiết kế theo <strong>hai thể thức chính thức</strong> — hãy làm bản thi PE có giờ trước để kiểm chứng tay nghề lõi, rồi mở rộng thành sản phẩm hoàn chỉnh đưa vào đồ án SWP391 / CV thực tập:</p>
<table>
<thead>
<tr><th>Tiêu chí</th><th>Thể thức A — Thi thực hành PE (3 giờ)</th><th>Thể thức B — Bản mở rộng (1–2 tuần)</th></tr>
</thead>
<tbody>
<tr><td><strong>Thời hạn</strong></td><td><strong>180 phút</strong> (bấm giờ nghiêm túc, không mở lời giải)</td><td><strong>7–14 ngày</strong> (làm cá nhân hoặc cặp đôi SWP391)</td></tr>
<tr><td><strong>Phạm vi yêu cầu</strong></td><td><strong>M1 + M2 + M3</strong> (Auth 3 nguồn &amp; fallback + Chat room &amp; ACL + Ack/Retry/Dedupe/Backfill)</td><td><strong>Trọn bộ M1 đến M7</strong> (thêm Presence, Cụm 2 worker Redis + Sticky, Báo hiệu WebRTC + TURN, Trang chẩn đoán + Kiến trúc)</td></tr>
<tr><td><strong>Hạ tầng cần có</strong></td><td>Chỉ cần Node.js 22+ (chưa cần Redis)</td><td>Node.js 22+ và <code>redis-server</code> cục bộ (tuỳ chọn thử thêm Nginx/Docker trên máy cá nhân)</td></tr>
<tr><td><strong>Lệnh tự chấm</strong></td><td><code>node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe</code></td><td><code>node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs full</code> &amp; <code>probe</code></td></tr>
<tr><td><strong>Mốc đạt</strong></td><td><strong>3/3 mục PE PASS (5.0/5.0)</strong> và không phạm điều kiện liệt (tương đương qua PE 10/10)</td><td><strong>7/7 mục PASS (10.0/10.0)</strong>, không phạm điều kiện liệt, và trả lời tốt câu hỏi bảo vệ</td></tr>
<tr><td><strong>Sản phẩm nộp (Deliverables)</strong></td><td>2 tệp mã đã sửa (<code>labflow-live-room.mjs</code>, <code>client-sdk.mjs</code>) + log chạy <code>kiem-thu.mjs pe</code> đạt <code>3/3 muc PASS | 5.0/5.0</code></td><td>2 tệp mã đã sửa (<code>labflow-live-room.mjs</code>, <code>client-sdk.mjs</code>) + log chạy <code>kiem-thu.mjs full</code> (<code>7/7 muc PASS | 10.0/10.0</code>) &amp; <code>probe</code> + ghi chú điều kiện đo (cấu hình máy, số worker, kích thước gói theo <a href="/courses/socket-io/learn?lessonSlug=io-11-1-song-qua">11.1</a>) &amp; phần trả lời 10 câu hỏi bảo vệ</td></tr>
<tr><td><strong>Phân bổ thời gian gợi ý</strong></td><td>0–15p: đọc đề &amp; chạy baseline &middot; 15–65p: M1 &middot; 65–115p: M2 &middot; 115–165p: M3 &middot; 165–180p: soát lỗi liệt</td><td>Ngày 1–2: lõi PE (M1–M3) &middot; Ngày 3–4: M4 Presence &middot; Ngày 5–6: M5 Cụm &middot; Ngày 7–9: M6 WebRTC &middot; Ngày 10–12: M7 Chẩn đoán, thử Nginx &amp; luyện bảo vệ</td></tr>
</tbody>
</table>

<h3>🧰 Bộ khởi đầu</h3>
<p><strong>Yêu cầu môi trường:</strong> <strong>Node.js 22+</strong> (dùng sẵn <code>node:sqlite</code>; với Node 22.5–22.12 cần thêm cờ <code>--experimental-sqlite</code>, từ Node 22.13+ và 26+ chạy trực tiếp không cần cờ). Với <strong>Thể thức A (PE 3 giờ, M1–M3)</strong> bạn <em>chưa cần</em> cài Redis. Với <strong>Thể thức B (Bản mở rộng, M4–M7)</strong> cần thêm <code>redis-server</code> trên <code>PATH</code> (macOS: <code>brew install redis</code>, Windows: WSL2 Ubuntu <code>sudo apt install redis-server</code>). Mọi output mong đợi bên dưới được ghi từ lần chạy thật trên máy soạn (macOS arm64, Node v26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3, <code>@socket.io/redis-adapter</code> 8.3.0, <code>ioredis</code> 5.11.1, <code>redis-server</code> 8.2.2) — máy bạn có thể khác tốc độ chạy, còn toàn bộ dòng kiểm PASS/FAIL là 100% ổn định.</p>

<pre><code class="language-bash"># 1) Tạo thư mục dự án mới, bật ESM và dựng đúng cây thư mục bắt buộc:
mkdir -p cong-cu chay/io-du-an-cuoi-khoa/khoi-dau
npm init -y &amp;&amp; npm pkg set type=module
npm i socket.io@4.8.3 socket.io-client@4.8.3 @socket.io/redis-adapter@8.3.0 ioredis@5.11.1

# 2) Kiểm tra môi trường — Thể thức A (thi PE 3 giờ, chưa cần Redis):
node -v

# 3) Kiểm tra môi trường — Thể thức B (Bản mở rộng M4–M7, cần redis-server cục bộ):
redis-server --version

# Cây thư mục bắt buộc gồm đủ 5 tệp (lưu từng tệp bên dưới vào đúng đường dẫn):
# ./
# ├── cong-cu/
# │   └── redis-tam.mjs                       # Tệp chỉ đọc bật Redis tạm được kiem-thu.mjs import (KHÔNG SỬA)
# └── chay/io-du-an-cuoi-khoa/khoi-dau/
#     ├── du-lieu-mau.mjs                     # Tệp chỉ đọc: users, labs, kiểm quyền &amp; ký/xác thực token (KHÔNG SỬA)
#     ├── kiem-thu.mjs                        # Tệp chỉ đọc: bộ kiểm thử nghiệm thu pe | full | probe (KHÔNG SỬA)
#     ├── labflow-live-room.mjs               # Tệp bài làm: máy chủ + balancer + TURN + SQLite có TODO (SỬA TỆP NÀY)
#     └── client-sdk.mjs                      # Tệp bài làm: Client SDK auth, retry, gộp tin, hàng đợi ICE (SỬA TỆP NÀY)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>./</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu io-du-an-cuoi-khoa (4 tệp khởi đầu + 1 tệp dùng chung)
# Chạy bên trong thư mục ./ vừa tạo ở trên
mkdir -p chay/io-du-an-cuoi-khoa/khoi-dau cong-cu

cat &gt; cong-cu/redis-tam.mjs &lt;&lt;'EOF'
// cong-cu/redis-tam.mjs — bật một redis-server TẠM (chỉ 127.0.0.1, không lưu đĩa) cho demo, tắt khi xong.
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
    if (ok === 'EPERM') { p.kill(); throw new Error('Kết nối 127.0.0.1 bị SANDBOX chặn (EPERM) — đây không phải lỗi của demo; phải chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}
EOF

cat &gt; chay/io-du-an-cuoi-khoa/khoi-dau/client-sdk.mjs &lt;&lt;'EOF'
// chay/io-du-an-cuoi-khoa/khoi-dau/client-sdk.mjs
// KHUNG KHỞI ĐẦU — Client SDK cho LabFlow Live Room (chạy trong Node với socket.io-client 4.8.3)
import crypto from 'node:crypto';
import { io as createClient } from 'socket.io-client';

/**
 * TODO 1b: Xây dựng tuỳ chọn kết nối resilient:
 * - Gửi token qua auth dạng hàm (để tự lấy token mới nhất khi reconnect)
 * - Không truyền token qua URL query
 * - Cho phép lùi về polling nếu proxy chặn WebSocket Upgrade
 */
export function createLabFlowClient(url, { getToken, extraHeaders, transports = ['websocket', 'polling'] } = {}) {
  return createClient(url, {
    transports,
    query: { token: typeof getToken === 'function' ? getToken() : '' }, // Lỗi cấy sẵn: đưa token vào query string
    extraHeaders,
    reconnection: true,
    reconnectionDelay: 60,
    reconnectionDelayMax: 150,
    timeout: 1500,
  });
}

/**
 * TODO 1c: Phân biệt lỗi xác thực (nên logout / dừng nối lại) với lỗi mạng (giữ phiên chờ nối lại).
 */
export function classifyConnectError(err, socketActive) {
  return { isAuthError: true, shouldLogout: true }; // Lỗi cấy sẵn: lỗi mạng cũng gọi logout!
}

/**
 * TODO 3b: Gửi tin nhắn có ack + timeout + retry nhưng GIỮ NGUYÊN 1 messageId xuyên suốt các lần thử.
 */
export async function sendMessageReliable(socket, { labId, text }, { timeoutMs = 250, maxAttempts = 3 } = {}) {
  let lastError = null;
  for (let attempt = 1; attempt &lt;= maxAttempts; attempt += 1) {
    // Lỗi cấy sẵn: tạo messageId MỚI ở mỗi vòng retry -&gt; gây trùng tin!
    const messageId = crypto.randomUUID();
    try {
      const ack = await socket.timeout(timeoutMs).emitWithAck('chat:send', { messageId, labId, text });
      return { ...ack, attempts: attempt, messageId };
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('SEND_FAILED');
}

/**
 * TODO 3c: Gộp tin nhắn từ realtime và room:backfill mà không bị trùng và luôn đúng thứ tự seq tăng dần.
 */
export function mergeLabMessages(existing, incoming) {
  return [...existing, ...incoming]; // Lỗi cấy sẵn: không khử trùng theo messageId và không sắp theo seq
}

/**
 * TODO 6c: Hàng đợi Trickle ICE giữ ứng viên đến sớm trước khi có remoteDescription rồi xả theo FIFO.
 */
export function createIceCandidateQueue(onApply) {
  let hasRemote = false;
  return {
    push(candidate) {
      // Lỗi cấy sẵn: vứt bỏ ứng viên đến sớm khi chưa có remoteDescription!
      if (hasRemote) onApply(candidate);
    },
    markRemoteReady() {
      hasRemote = true;
      return 0;
    },
    size() {
      return 0;
    },
  };
}
EOF

cat &gt; chay/io-du-an-cuoi-khoa/khoi-dau/du-lieu-mau.mjs &lt;&lt;'EOF'
// chay/io-du-an-cuoi-khoa/khoi-dau/du-lieu-mau.mjs
// Dữ liệu mẫu cố định cho dự án cuối khoá: LabFlow Live Room.
// Không sửa tệp này khi làm bài — bộ kiểm thử nghiệm thu dựa trên đúng danh sách user &amp; phòng lab này.
import crypto from 'node:crypto';

export const DEMO_TOKEN_SECRET = 'labflow-dev-signing-secret-do-not-leak';
export const DEMO_ADMIN_TOKEN = 'labflow-ops-admin-token-2026';
export const DEMO_TURN_SECRET = 'labflow-coturn-shared-secret-2026';

export const USERS = {
  sv_an: {
    userId: 'sv_an',
    name: 'An (Sinh vien K19)',
    role: 'student',
    labs: ['A201'],
  },
  sv_binh: {
    userId: 'sv_binh',
    name: 'Binh (Sinh vien K19)',
    role: 'student',
    labs: ['A201', 'B104'],
  },
  sv_cuong: {
    userId: 'sv_cuong',
    name: 'Cuong (Sinh vien K19)',
    role: 'student',
    labs: ['B104'],
  },
  ta_minh: {
    userId: 'ta_minh',
    name: 'Minh (Tro giang Lab)',
    role: 'ta',
    labs: ['A201', 'B104'],
  },
};

export const LABS = {
  A201: { labId: 'A201', title: 'Lab Nhung &amp; IoT (A201)' },
  B104: { labId: 'B104', title: 'Lab Mang &amp; He thong (B104)' },
};

export function canAccessLab(userId, labId) {
  const u = USERS[userId];
  return Boolean(u &amp;&amp; typeof labId === 'string' &amp;&amp; u.labs.includes(labId));
}

export function getUserLabs(userId) {
  return USERS[userId]?.labs ? [...USERS[userId].labs] : [];
}

/**
 * Ký token gọn dạng "&lt;base64url(payload)&gt;.&lt;base64url(HMAC-SHA256)&gt;" để chạy thuần Node không cần thư viện ngoài.
 * Ở production (cuongthai.com / SWP391), bạn dùng JWT chuẩn hoặc session cookie HttpOnly — cơ chế xác thực chữ ký là y hệt.
 */
export function signLabToken(payload, secret = DEMO_TOKEN_SECRET, ttlSec = 3600) {
  const nowSec = Math.floor(Date.now() / 1000);
  const body = {
    sub: payload.userId,
    role: payload.role,
    exp: payload.exp ?? nowSec + ttlSec,
  };
  const encoded = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return &#96;&#36;{encoded}.&#36;{sig}&#96;;
}

/**
 * Xác thực chữ ký HMAC-SHA256 bằng so sánh hằng thời gian và kiểm hạn exp.
 * Trả về { userId, role, exp } hoặc ném Error với mã rõ ràng.
 */
export function verifyLabToken(rawToken, secret = DEMO_TOKEN_SECRET) {
  if (typeof rawToken !== 'string' || !rawToken.includes('.')) {
    throw new Error('AUTH_INVALID_FORMAT');
  }
  const parts = rawToken.split('.');
  if (parts.length !== 2) throw new Error('AUTH_INVALID_FORMAT');
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new Error('AUTH_BAD_SIGNATURE');
  }
  const body = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  if (!body || typeof body.sub !== 'string' || !USERS[body.sub]) {
    throw new Error('AUTH_UNKNOWN_USER');
  }
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof body.exp !== 'number' || body.exp &lt;= nowSec) {
    throw new Error('AUTH_EXPIRED');
  }
  return { userId: body.sub, role: USERS[body.sub].role, exp: body.exp };
}

export function sha256Short(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex').slice(0, 12);
}
EOF

cat &gt; chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs
// Bộ kiểm thử nghiệm thu dự án cuối khoá: LabFlow Live Room
// Cách chạy:
//   node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe     # Thể thức PE 3 giờ (Mục 1–3, không cần Redis)
//   node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs full   # Bản đầy đủ 1–2 tuần (Mục 1–7, dùng Redis tạm)
//   node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs probe  # Chẩn đoán HTTP handshake + /health/socket + /diagnostics
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { io as rawClient } from 'socket.io-client';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import {
  DEMO_ADMIN_TOKEN,
  DEMO_TOKEN_SECRET,
  DEMO_TURN_SECRET,
  USERS,
  sha256Short,
  signLabToken,
} from './du-lieu-mau.mjs';
import {
  buildRoomName,
  createLabFlowWorker,
  createStickyBalancer,
  decideRealtimeChannel,
  extractAuthToken,
  generateTurnCredentials,
} from './labflow-live-room.mjs';
import {
  classifyConnectError,
  createIceCandidateQueue,
  createLabFlowClient,
  mergeLabMessages,
  sendMessageReliable,
} from './client-sdk.mjs';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu vuot qua 28 giay -&gt; thoat bat buoc');
  process.exit(1);
}, 28000);
HARD_TIMEOUT.unref();

const delay = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function waitForEvent(emitter, event, timeoutMs = 1500) {
  return new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; {
      emitter.off(event, onEv);
      reject(new Error(&#96;timeout(&#36;{event})&#96;));
    }, timeoutMs);
    function onEv(...args) {
      clearTimeout(t);
      resolve(args[0]);
    }
    emitter.once(event, onEv);
  });
}

async function connectSocket(socket, timeoutMs = 1800) {
  if (socket.connected) return true;
  return new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; {
      cleanup();
      reject(new Error('CONNECT_TIMEOUT'));
    }, timeoutMs);
    const onOk = () =&gt; {
      cleanup();
      resolve(true);
    };
    const onErr = (err) =&gt; {
      cleanup();
      reject(err);
    };
    const cleanup = () =&gt; {
      clearTimeout(t);
      socket.off('connect', onOk);
      socket.off('connect_error', onErr);
    };
    socket.once('connect', onOk);
    socket.once('connect_error', onErr);
  });
}

function makeTempDb(tag) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), &#96;labflow-capstone-&#36;{tag}-&#96;));
  return {
    dir,
    dbPath: path.join(dir, 'labflow.sqlite'),
    cleanup() {
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

// Proxy gỡ header Upgrade (mô phỏng campus/corporate proxy chặn WebSocket)
async function startUpgradeStripProxy(listenPort, targetPort) {
  const server = http.createServer((req, res) =&gt; {
    const headers = { ...req.headers };
    delete headers.upgrade;
    const proxyReq = http.request(
      { host: '127.0.0.1', port: targetPort, method: req.method, path: req.url, headers },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) res.writeHead(502);
      res.end('BAD_GATEWAY');
    });
    req.pipe(proxyReq);
  });
  server.on('upgrade', (_req, socket) =&gt; {
    socket.write('HTTP/1.1 400 Bad Request&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
    socket.destroy();
  });
  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));
  return {
    close: () =&gt; {
      server.closeAllConnections?.();
      return new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

// Proxy TCP cho phép cắt đột ngột kết nối để mô phỏng rớt mạng (transport close)
async function startCuttableTcpProxy(listenPort, targetPort) {
  const sockets = new Set();
  const server = net.createServer((clientSock) =&gt; {
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(clientSock);
    sockets.add(upstream);
    clientSock.pipe(upstream);
    upstream.pipe(clientSock);
    const clean = () =&gt; {
      sockets.delete(clientSock);
      sockets.delete(upstream);
    };
    clientSock.on('error', () =&gt; upstream.destroy());
    upstream.on('error', () =&gt; clientSock.destroy());
    clientSock.on('close', clean);
    upstream.on('close', clean);
  });
  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));
  return {
    cutAll() {
      for (const s of [...sockets]) s.destroy();
      sockets.clear();
    },
    close() {
      for (const s of [...sockets]) s.destroy();
      sockets.clear();
      return new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

// Proxy HTTP cân bằng tải polling cho 2 worker (dùng createStickyBalancer)
async function startBalancingProxy(listenPort, targets, mode) {
  const pickTarget = createStickyBalancer(targets, mode);
  const server = http.createServer((req, res) =&gt; {
    const targetPort = pickTarget(req);
    const proxyReq = http.request(
      { host: '127.0.0.1', port: targetPort, method: req.method, path: req.url, headers: req.headers },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) res.writeHead(502);
      res.end('BAD_GATEWAY');
    });
    req.pipe(proxyReq);
  });
  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));
  return {
    close: () =&gt; {
      server.closeAllConnections?.();
      return new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

function httpGet(port, urlPath, headers = {}) {
  return new Promise((resolve, reject) =&gt; {
    const req = http.request({ host: '127.0.0.1', port, method: 'GET', path: urlPath, headers }, (res) =&gt; {
      let body = '';
      res.on('data', (d) =&gt; (body += d));
      res.on('end', () =&gt; resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

// ===========================================================================
// MỤC 1 (PE — 1.5 đ): Xác thực 3 nguồn, cấm query, try/catch, Upgrade fallback
// ===========================================================================
async function testSection1AuthAndTransport() {
  const tmp = makeTempDb('m1');
  const worker = await createLabFlowWorker({
    workerId: 'worker-pe',
    port: 19186,
    dbPath: tmp.dbPath,
    presenceDebounceMs: 250,
  });
  const stripProxy = await startUpgradeStripProxy(19189, 19186);
  const clients = [];

  try {
    const tokAn = signLabToken(USERS.sv_an);
    const tokBinh = signLabToken(USERS.sv_binh);
    const tokExpired = signLabToken({ ...USERS.sv_an, exp: Math.floor(Date.now() / 1000) - 60 });

    // 1a. Kiểm extractAuthToken: ưu tiên cookie &gt; bearer &gt; auth, cấm query
    const exCookie = extractAuthToken({ headers: { cookie: &#96;other=1; lf_token=&#36;{tokAn}&#96; }, auth: { token: tokBinh } });
    const exBearer = extractAuthToken({ headers: { authorization: &#96;Bearer &#36;{tokBinh}&#96; }, auth: { token: tokAn } });
    const exAuth = extractAuthToken({ headers: {}, auth: { token: tokAn } });
    const exQuery = extractAuthToken({ headers: {}, auth: {}, query: { token: tokAn } });
    const extractOk = exCookie === tokAn &amp;&amp; exBearer === tokBinh &amp;&amp; exAuth === tokAn &amp;&amp; !exQuery;

    // 1b. Kết nối thật bằng cả 3 nguồn hợp lệ + từ chối query + từ chối token hỏng/hết hạn (không crash)
    const tryConnect = async (opts) =&gt; {
      const c = rawClient('http://127.0.0.1:19186', {
        reconnection: false,
        timeout: 1000,
        transports: ['polling'],
        ...opts,
      });
      clients.push(c);
      try {
        await connectSocket(c, 1200);
        return { ok: true, active: c.active };
      } catch (err) {
        return { ok: false, active: c.active, message: err?.message || 'ERR' };
      }
    };

    const rCookie = await tryConnect({ extraHeaders: { cookie: &#96;lf_token=&#36;{tokAn}&#96; } });
    const rBearer = await tryConnect({ extraHeaders: { authorization: &#96;Bearer &#36;{tokBinh}&#96; } });
    const rAuth = await tryConnect({ auth: { token: tokAn } });
    const rQuery = await tryConnect({ query: { token: tokAn } });
    const rExpired = await tryConnect({ auth: { token: tokExpired } });
    const rMalformed = await tryConnect({ auth: { token: 'khong-hop-le' } });

    const authSourcesOk = rCookie.ok &amp;&amp; rBearer.ok &amp;&amp; rAuth.ok;
    const rejectBadOk = !rQuery.ok &amp;&amp; !rExpired.ok &amp;&amp; !rMalformed.ok &amp;&amp; !rExpired.active &amp;&amp; !rMalformed.active;

    // 1c. Client SDK: không dùng query, tự lùi về polling sau proxy gỡ Upgrade,
    //     đọc token mới qua auth callback khi reconnect, và phân biệt lỗi mạng vs auth
    let currentTok = tokAn;
    const sdkClient = createLabFlowClient('http://127.0.0.1:19189', {
      getToken: () =&gt; currentTok,
      transports: ['websocket', 'polling'],
    });
    clients.push(sdkClient);
    let fallbackOk = false;
    let transportUsed = 'none';
    let tokenRefreshOk = false;
    try {
      const firstReadyP = waitForEvent(sdkClient, 'session:ready', 1800).catch(() =&gt; null);
      await connectSocket(sdkClient, 1800);
      const firstReady = await firstReadyP;
      transportUsed = sdkClient.io.engine?.transport?.name || 'unknown';
      fallbackOk = transportUsed === 'polling' &amp;&amp; firstReady?.userId === 'sv_an';

      // Đổi token sang sv_binh rồi ngắt và nối lại -&gt; auth dạng hàm phải gửi token mới
      currentTok = tokBinh;
      sdkClient.disconnect();
      await delay(50);
      const secondReadyP = waitForEvent(sdkClient, 'session:ready', 1800).catch(() =&gt; null);
      sdkClient.connect();
      await connectSocket(sdkClient, 1800);
      const secondReady = await secondReadyP;
      tokenRefreshOk = secondReady?.userId === 'sv_binh';
    } catch {
      fallbackOk = false;
      tokenRefreshOk = false;
    }

    const clsAuth = classifyConnectError(new Error('AUTH_EXPIRED'), false);
    const clsNet = classifyConnectError(new Error('xhr poll error'), true);
    const classifyOk = clsAuth.isAuthError === true &amp;&amp; clsAuth.shouldLogout === true &amp;&amp; clsNet.isAuthError === false &amp;&amp; clsNet.shouldLogout === false;

    const pass = extractOk &amp;&amp; authSourcesOk &amp;&amp; rejectBadOk &amp;&amp; fallbackOk &amp;&amp; tokenRefreshOk &amp;&amp; classifyOk;
    return {
      id: 'M1',
      title: 'Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;extract3=&#36;{extractOk} | sources(cookie=&#36;{rCookie.ok},bearer=&#36;{rBearer.ok},auth=&#36;{rAuth.ok}) | reject(query=&#36;{!rQuery.ok},exp=&#36;{!rExpired.ok},bad=&#36;{!rMalformed.ok}) | proxyFallback=&#36;{fallbackOk}(&#36;{transportUsed}) | authRefresh=&#36;{tokenRefreshOk} | errClassify=&#36;{classifyOk}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await stripProxy.close();
    await worker.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 2 (PE — 1.5 đ): Phòng chat theo phòng lab, phân quyền &amp; chặn room:undefined
// ===========================================================================
async function testSection2RoomsAndAcl() {
  const tmp = makeTempDb('m2');
  const worker = await createLabFlowWorker({
    workerId: 'worker-pe',
    port: 19186,
    dbPath: tmp.dbPath,
  });
  const clients = [];

  try {
    // 2a. buildRoomName chặn undefined / null / rỗng / NaN
    let guardCount = 0;
    for (const bad of [undefined, null, '', '   ', NaN, 'A201:hack']) {
      try {
        buildRoomName('lab', bad);
      } catch {
        guardCount += 1;
      }
    }
    const roomGuardOk = guardCount === 6 &amp;&amp; buildRoomName('lab', 'A201') === 'lab:A201';

    // 2b. Kết nối An (A201), Bình (A201, B104), Cường (chỉ B104)
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    const cCuong = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    clients.push(cAn, cBinh, cCuong);

    const readyAnP = waitForEvent(cAn, 'session:ready');
    const readyBinhP = waitForEvent(cBinh, 'session:ready');
    const readyCuongP = waitForEvent(cCuong, 'session:ready');
    await Promise.all([connectSocket(cAn), connectSocket(cBinh), connectSocket(cCuong)]);
    await Promise.all([readyAnP, readyBinhP, readyCuongP]);

    // Cường cố join và gửi vào phòng A201 -&gt; phải bị chặn FORBIDDEN_LAB
    const cuongJoinA201 = await cCuong.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    const cuongSendA201 = await cCuong
      .timeout(1000)
      .emitWithAck('chat:send', { messageId: crypto.randomUUID(), labId: 'A201', text: 'len-vao-A201' });

    const cuongBlockedOk = cuongJoinA201?.ok === false &amp;&amp; cuongSendA201?.ok === false;

    // An gửi tin vào A201: An và Bình nhận được, Cường nhận 0 tin
    const binhMsgs = [];
    const cuongMsgs = [];
    cBinh.on('chat:message', (m) =&gt; binhMsgs.push(m));
    cCuong.on('chat:message', (m) =&gt; cuongMsgs.push(m));

    await cAn.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    await cBinh.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    const anAck = await cAn
      .timeout(1000)
      .emitWithAck('chat:send', { messageId: crypto.randomUUID(), labId: 'A201', text: 'Chao phong A201' });
    await delay(100);

    const routingOk = anAck?.ok === true &amp;&amp; binhMsgs.length === 1 &amp;&amp; binhMsgs[0].text === 'Chao phong A201' &amp;&amp; cuongMsgs.length === 0;

    // Test race condition: gửi room:join ngay sau khi connect không chờ session:ready
    const cFast = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    clients.push(cFast);
    await connectSocket(cFast);
    let fastJoinOk = false;
    try {
      const rFast = await cFast.timeout(250).emitWithAck('room:join', { labId: 'A201' });
      fastJoinOk = rFast?.ok === true;
    } catch {
      fastJoinOk = false;
    }

    const pass = roomGuardOk &amp;&amp; cuongBlockedOk &amp;&amp; routingOk &amp;&amp; fastJoinOk;
    return {
      id: 'M2',
      title: 'Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;roomGuard=&#36;{guardCount}/6 | cuongBlocked(join=&#36;{!cuongJoinA201?.ok},send=&#36;{!cuongSendA201?.ok}) | delivery(binh=&#36;{binhMsgs.length},cuong=&#36;{cuongMsgs.length}) | syncHandler=&#36;{fastJoinOk}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await worker.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 3 (PE — 2.0 đ): Ack + Retry UUID + Khử trùng SQLite + Backfill khi reconnect
// ===========================================================================
async function testSection3AckDedupeBackfill() {
  const tmp = makeTempDb('m3');
  const worker = await createLabFlowWorker({
    workerId: 'worker-pe',
    port: 19186,
    dbPath: tmp.dbPath,
    simulateDropAckOnce: true, // Cố ý đánh rơi ack lần đầu dù đã lưu DB
  });
  const tcpProxy = await startCuttableTcpProxy(19192, 19186);
  const clients = [];

  try {
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19192', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    clients.push(cAn, cBinh);

    await Promise.all([connectSocket(cAn), connectSocket(cBinh)]);
    await delay(50);
    await cAn.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    await cBinh.timeout(1000).emitWithAck('room:join', { labId: 'A201' });

    let binhTimeline = [];
    cBinh.on('chat:message', (m) =&gt; {
      binhTimeline = mergeLabMessages(binhTimeline, [m]);
    });

    // 3a. Gửi tin 1: ack đầu bị rơi -&gt; client retry với CÙNG messageId -&gt; server trả duplicate=true, DB chỉ có 1 dòng, Bình nhận 1 lần
    const r1 = await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin so 1 (mat ack lan dau)' }, { timeoutMs: 180, maxAttempts: 3 });
    await delay(120);
    const dbCountAfter1 = worker.store.countInLab('A201');
    const dedupeOk =
      r1.ok === true &amp;&amp;
      r1.attempts === 2 &amp;&amp;
      r1.duplicate === true &amp;&amp;
      dbCountAfter1 === 1 &amp;&amp;
      binhTimeline.length === 1;

    // 3b. Cắt TCP của Bình -&gt; trong lúc Bình mất mạng, An gửi tin 2 và tin 3 -&gt; Bình nối lại và gọi room:backfill
    const lastSeqBeforeCut = binhTimeline[binhTimeline.length - 1]?.seq || 0;
    const binhDisconnected = waitForEvent(cBinh, 'disconnect', 1500);
    tcpProxy.cutAll();
    await binhDisconnected;

    const r2 = await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin so 2 (luc Binh mat mang)' });
    const r3 = await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin so 3 (luc Binh mat mang)' });

    await connectSocket(cBinh, 2000);
    await delay(50);
    const bf = await cBinh.timeout(1000).emitWithAck('room:backfill', { labId: 'A201', afterSeq: lastSeqBeforeCut });
    if (bf?.ok &amp;&amp; Array.isArray(bf.messages)) {
      binhTimeline = mergeLabMessages(binhTimeline, bf.messages);
    }

    // Kiểm tra Cường không được gọi room:backfill của A201
    const cCuong = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    clients.push(cCuong);
    await connectSocket(cCuong);
    const cuongBf = await cCuong.timeout(1000).emitWithAck('room:backfill', { labId: 'A201', afterSeq: 0 });

    // Kiểm tra mergeLabMessages chống trùng &amp; sắp theo seq
    const mergedDup = mergeLabMessages(binhTimeline, [binhTimeline[0]]);
    const seqs = binhTimeline.map((m) =&gt; m.seq);
    const backfillOk =
      r2.ok &amp;&amp;
      r3.ok &amp;&amp;
      bf?.ok === true &amp;&amp;
      bf.messages.length === 2 &amp;&amp;
      seqs.join(',') === '1,2,3' &amp;&amp;
      mergedDup.length === 3 &amp;&amp;
      cuongBf?.ok === false;

    const pass = dedupeOk &amp;&amp; backfillOk;
    return {
      id: 'M3',
      title: 'Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)',
      maxScore: 2.0,
      score: pass ? 2.0 : 0,
      pass,
      line: &#96;retry(attempts=&#36;{r1.attempts},dup=&#36;{Boolean(r1.duplicate)},dbRows=&#36;{dbCountAfter1}) | backfill(missed=&#36;{bf?.messages?.length ?? 0},seqs=[&#36;{seqs.join(',')}],cuongBlocked=&#36;{cuongBf?.ok === false})&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await tcpProxy.close();
    await worker.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 4 (Mở rộng — 1.5 đ): Presence đa tab Redis, debounce không nháy, không O(N²)
// ===========================================================================
async function testSection4Presence(redisUrl) {
  const tmp = makeTempDb('m4');
  const w1 = await createLabFlowWorker({
    workerId: 'worker-1',
    port: 19186,
    dbPath: tmp.dbPath,
    redisUrl,
    presenceDebounceMs: 260,
  });
  const w2 = await createLabFlowWorker({
    workerId: 'worker-2',
    port: 19187,
    dbPath: tmp.dbPath,
    redisUrl,
    presenceDebounceMs: 260,
  });
  const tcpProxy = await startCuttableTcpProxy(19193, 19186);
  const clients = [];

  try {
    // Bình (A201, B104) và Cường (chỉ B104) lắng nghe presence
    const cBinh = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    const cCuong = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    clients.push(cBinh, cCuong);
    await Promise.all([connectSocket(cBinh), connectSocket(cCuong)]);
    await delay(80);

    const binhEvents = [];
    const cuongEvents = [];
    cBinh.on('presence:update', (e) =&gt; {
      if (e.userId === 'sv_an') binhEvents.push(e.status);
    });
    cCuong.on('presence:update', (e) =&gt; {
      if (e.userId === 'sv_an') cuongEvents.push(e.status);
    });

    // An mở Tab 1 (Worker 1 qua proxy) và Tab 2 (Worker 2)
    const anTab1 = createLabFlowClient('http://127.0.0.1:19193', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const anTab2 = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    clients.push(anTab1, anTab2);
    await connectSocket(anTab1);
    await delay(100);
    await connectSocket(anTab2);
    await delay(100);

    // Đóng Tab 2 (ở Worker 2) trong khi Tab 1 (ở Worker 1) vẫn mở -&gt; KHÔNG được phát offline
    anTab2.disconnect();
    await delay(350);
    const multiTabNoFlicker = binhEvents.join(',') === 'online';

    // Cắt mạng Tab 1 đột ngột (transport close) -&gt; Tab 1 tự nối lại trong &lt; 260 ms -&gt; debounce chặn nháy offline!
    const cutDone = waitForEvent(anTab1, 'disconnect', 1200);
    tcpProxy.cutAll();
    await cutDone;
    await connectSocket(anTab1, 1500);
    await delay(320);
    const debounceNoFlicker = binhEvents.join(',') === 'online';

    // An chủ động ngắt (disconnect hẳn) -&gt; phát offline sau (hoặc ngay lập tức)
    anTab1.io.opts.reconnection = false;
    anTab1.disconnect();
    await delay(350);
    const finalOfflineOk = binhEvents.join(',') === 'online,offline';

    // Cường (chỉ thuộc B104, không thuộc A201) KHÔNG được nhận bất kỳ sự kiện presence nào của An (chống O(N²))
    const audienceScopedOk = cuongEvents.length === 0;

    const pass = multiTabNoFlicker &amp;&amp; debounceNoFlicker &amp;&amp; finalOfflineOk &amp;&amp; audienceScopedOk;
    return {
      id: 'M4',
      title: 'Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;binhSawAn=[&#36;{binhEvents.join(',')}] | cuongSawAn=&#36;{cuongEvents.length} | multiTab=&#36;{multiTabNoFlicker} | debounce=&#36;{debounceNoFlicker}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await tcpProxy.close();
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 5 (Mở rộng — 1.5 đ): Cụm 2 worker + Redis Adapter + Sticky + Adapter API + No Late Attach
// ===========================================================================
async function testSection5ClusterAndSticky(redisUrl) {
  const tmp = makeTempDb('m5');
  const w1 = await createLabFlowWorker({ workerId: 'worker-1', port: 19186, dbPath: tmp.dbPath, redisUrl });
  const w2 = await createLabFlowWorker({ workerId: 'worker-2', port: 19187, dbPath: tmp.dbPath, redisUrl });
  const rrProxy = await startBalancingProxy(19188, [19186, 19187], 'round-robin');
  const clients = [];

  try {
    // 5a. Broadcast xuyên 2 worker + thứ tự seq thống nhất qua Redis INCR
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    clients.push(cAn, cBinh);
    await Promise.all([connectSocket(cAn), connectSocket(cBinh)]);
    await delay(50);

    const binhReceived = [];
    cBinh.on('chat:message', (m) =&gt; binhReceived.push(m));
    await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin tu worker-1 sang worker-2' });
    await delay(150);

    const h1 = await w1.getHealthSnapshot();
    const crossWorkerOk = h1.adapterName === 'RedisAdapter' &amp;&amp; binhReceived.length === 1;

    // 5b. Adapter API xuyên worker: clusterSockets = 2 &amp; revokeUserSessions đá Bình ở Worker 2 từ lệnh gọi trên Worker 1
    const clusterCountOk = h1.clusterSockets === 2 &amp;&amp; h1.localSockets === 1;
    const binhDiscP = waitForEvent(cBinh, 'disconnect', 1200);
    const kicked = await w1.revokeUserSessions('sv_binh');
    let kickReason = 'none';
    try {
      kickReason = await binhDiscP;
    } catch {
      kickReason = 'timeout';
    }
    const revokeOk = kicked &gt;= 1 &amp;&amp; kickReason === 'io server disconnect' &amp;&amp; cBinh.active === false;

    // 5c. Sticky proxy chống HTTP 400 "Session ID unknown" cho polling client
    let rrFails = 0;
    for (let i = 0; i &lt; 4; i += 1) {
      const c = rawClient('http://127.0.0.1:19188', {
        transports: ['polling'],
        reconnection: false,
        timeout: 800,
        auth: { token: signLabToken(USERS.sv_an) },
      });
      clients.push(c);
      try {
        await connectSocket(c, 900);
      } catch {
        rrFails += 1;
      }
      c.disconnect();
    }
    await rrProxy.close();

    const stickyProxy = await startBalancingProxy(19188, [19186, 19187], 'sticky');
    let stickyOkCount = 0;
    try {
      for (let i = 0; i &lt; 4; i += 1) {
        const c = rawClient('http://127.0.0.1:19188', {
          transports: ['polling'],
          reconnection: false,
          timeout: 1200,
          auth: { token: signLabToken(USERS.sv_an) },
          extraHeaders: { 'x-client-ip': &#96;10.0.0.&#36;{i + 1}&#96; },
        });
        clients.push(c);
        try {
          await connectSocket(c, 1200);
          stickyOkCount += 1;
        } catch {
          // fail
        }
        c.disconnect();
      }
    } finally {
      await stickyProxy.close();
    }
    const stickyOk = rrFails &gt; 0 &amp;&amp; stickyOkCount === 4;

    // 5d. Không gắn muộn khi Redis tắt lúc khởi động (degraded=true, giữ fallback Adapter ổn định)
    const wDegraded = await createLabFlowWorker({
      workerId: 'worker-degraded',
      port: 19190,
      dbPath: tmp.dbPath,
      redisUrl: 'redis://127.0.0.1:19198', // cổng không có Redis
      requireRedis: false,
    });
    const hDeg = await wDegraded.getHealthSnapshot();
    await wDegraded.close();
    const fallbackSafeOk = hDeg.degraded === true &amp;&amp; hDeg.adapterName === 'Adapter';

    const pass = crossWorkerOk &amp;&amp; clusterCountOk &amp;&amp; revokeOk &amp;&amp; stickyOk &amp;&amp; fallbackSafeOk;
    return {
      id: 'M5',
      title: 'Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;adapter=&#36;{h1.adapterName} | crossMsg=&#36;{binhReceived.length} | sockets(local=&#36;{h1.localSockets},cluster=&#36;{h1.clusterSockets}) | revoke=&#36;{revokeOk}(&#36;{kickReason}) | sticky(rrFail=&#36;{rrFails}/4,sticky=&#36;{stickyOkCount}/4) | degradedSafe=&#36;{fallbackSafeOk}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await rrProxy.close().catch(() =&gt; {});
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 6 (Mở rộng — 1.0 đ): Signalling gọi video 1-1 Trợ giảng–Sinh viên + TURN + maxHttpBufferSize
// ===========================================================================
async function testSection6WebRtcSignalling(redisUrl) {
  const tmp = makeTempDb('m6');
  const w1 = await createLabFlowWorker({
    workerId: 'worker-1',
    port: 19186,
    dbPath: tmp.dbPath,
    redisUrl,
    ringTimeoutMs: 280,
  });
  const w2 = await createLabFlowWorker({
    workerId: 'worker-2',
    port: 19187,
    dbPath: tmp.dbPath,
    redisUrl,
    ringTimeoutMs: 280,
  });
  const clients = [];

  try {
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cCuong = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    const taTab1 = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.ta_minh) });
    const taTab2 = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.ta_minh) });
    clients.push(cAn, cCuong, taTab1, taTab2);

    await Promise.all([connectSocket(cAn), connectSocket(cCuong), connectSocket(taTab1), connectSocket(taTab2)]);
    await delay(50);

    // 6a. Chặn người ngoài phòng lab (Cường không ở A201) gọi trong A201 + báo offline khi gọi người không online (Bình)
    const badAclCall = await cCuong.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-acl',
      labId: 'A201',
      toUserId: 'ta_minh',
      sdp: 'v=0&#92;r&#92;nm=video 9 RTP/SAVPF 96&#92;r&#92;na=rtpmap:96 VP8/90000&#92;r&#92;n',
    });
    const offlineCall = await cAn.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-off',
      labId: 'A201',
      toUserId: 'sv_binh',
      sdp: 'v=0&#92;r&#92;nm=video 9 RTP/SAVPF 96&#92;r&#92;na=rtpmap:96 VP8/90000&#92;r&#92;n',
    });
    const aclAndOfflineOk = badAclCall?.ok === false &amp;&amp; offlineCall?.ok === false &amp;&amp; offlineCall?.reason === 'offline';

    // 6b. Dumb relay SDP nguyên vẹn + đa tab answered-elsewhere + dọn cuộc gọi ma khi tab giữ cuộc gọi sập
    const offerSdp = 'v=0&#92;r&#92;no=- 1001 2 IN IP4 127.0.0.1&#92;r&#92;nm=video 9 RTP/SAVPF 96&#92;r&#92;na=rtpmap:96 VP8/90000&#92;r&#92;n';
    const incoming1P = waitForEvent(taTab1, 'call:incoming', 1000).catch(() =&gt; null);
    const incoming2P = waitForEvent(taTab2, 'call:incoming', 1000).catch(() =&gt; null);

    const offerAck = await cAn.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-live-1',
      labId: 'A201',
      toUserId: 'ta_minh',
      sdp: offerSdp,
    });
    const [inc1, inc2] = await Promise.all([incoming1P, incoming2P]);
    const sampleInc = inc1 || inc2;
    const sdpIntact = Boolean(inc1 &amp;&amp; inc2) &amp;&amp; sha256Short(sampleInc?.sdp || '') === sha256Short(offerSdp);

    const answeredElsewhereP = waitForEvent(taTab2, 'call:answered-elsewhere', 800).then(
      () =&gt; true,
      () =&gt; false
    );
    const anGotAnswerP = waitForEvent(cAn, 'call:answer', 800).then(
      () =&gt; true,
      () =&gt; false
    );
    await taTab1.timeout(1000).emitWithAck('call:answer', {
      callId: 'call-live-1',
      toUserId: 'sv_an',
      sdp: 'v=0&#92;r&#92;na=answer-vp8&#92;r&#92;n',
    });
    await anGotAnswerP;
    const elsewhereOk = await answeredElsewhereP;

    // Tab 1 của TA (đang nói) sập bất ngờ dù Tab 2 vẫn mở -&gt; An phải nhận call:end(peer-disconnected)
    const ghostEndP = waitForEvent(cAn, 'call:end', 1200);
    taTab1.io.opts.reconnection = false;
    taTab1.disconnect();
    let ghostReason = 'none';
    try {
      const ev = await ghostEndP;
      ghostReason = ev?.reason || 'missing';
    } catch {
      ghostReason = 'timeout';
    }
    const ghostCleanupOk = ghostReason === 'peer-disconnected';

    // 6c. Ringing timeout (không ai bắt máy) -&gt; trả no-answer
    const noAnswerP = waitForEvent(cAn, 'call:end', 1200);
    await cAn.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-timeout-1',
      labId: 'A201',
      toUserId: 'ta_minh',
      sdp: offerSdp,
    });
    let timeoutReason = 'none';
    try {
      const ev = await noAnswerP;
      timeoutReason = ev?.reason || 'missing';
    } catch {
      timeoutReason = 'timeout';
    }
    const ringTimeoutOk = timeoutReason === 'no-answer';

    // 6d. Hàng đợi Trickle ICE (FIFO) + TURN HMAC-SHA1 chuẩn coturn + trần maxHttpBufferSize &lt;= 65536
    const appliedIce = [];
    const iceQ = createIceCandidateQueue((c) =&gt; appliedIce.push(c));
    iceQ.push('cand-1');
    iceQ.push('cand-2');
    const queuedBeforeReady = iceQ.size();
    const flushed = iceQ.markRemoteReady();
    iceQ.push('cand-3');
    const iceQueueOk = queuedBeforeReady === 2 &amp;&amp; flushed === 2 &amp;&amp; appliedIce.join(',') === 'cand-1,cand-2,cand-3';

    const fixedNow = 1765000000000;
    const turnGood = generateTurnCredentials('sv_an', DEMO_TURN_SECRET, 600, fixedNow);
    const turnEntry = turnGood.iceServers.find((s) =&gt; s.username);
    const expectedUser = &#96;&#36;{Math.floor(fixedNow / 1000) + 600}:sv_an&#96;;
    const expectedCred = crypto.createHmac('sha1', DEMO_TURN_SECRET).update(expectedUser).digest('base64');
    const turnFallback = generateTurnCredentials('sv_an', '', 600, fixedNow);
    const turnOk =
      turnEntry?.username === expectedUser &amp;&amp;
      turnEntry?.credential === expectedCred &amp;&amp;
      turnFallback.iceServers.every((s) =&gt; !s.credential);

    const bufferCapOk = w1.io.engine.opts.maxHttpBufferSize &lt;= 64 * 1024;

    const pass =
      offerAck?.ok === true &amp;&amp;
      aclAndOfflineOk &amp;&amp;
      sdpIntact &amp;&amp;
      elsewhereOk &amp;&amp;
      ghostCleanupOk &amp;&amp;
      ringTimeoutOk &amp;&amp;
      iceQueueOk &amp;&amp;
      turnOk &amp;&amp;
      bufferCapOk;

    return {
      id: 'M6',
      title: 'WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)',
      maxScore: 1.0,
      score: pass ? 1.0 : 0,
      pass,
      line: &#96;aclOff=&#36;{aclAndOfflineOk} | sdpIntact=&#36;{sdpIntact} | multiTab=&#36;{elsewhereOk} | ghost=&#36;{ghostReason} | ringTimeout=&#36;{timeoutReason} | iceQ=&#36;{iceQueueOk} | turn=&#36;{turnOk} | maxBuf=&#36;{w1.io.engine.opts.maxHttpBufferSize}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 7 (Mở rộng — 1.0 đ): Trang chẩn đoán /diagnostics &amp; /health/socket + Chọn kênh kiến trúc
// ===========================================================================
async function testSection7DiagnosticsAndArch(redisUrl) {
  const tmp = makeTempDb('m7');
  const w1 = await createLabFlowWorker({ workerId: 'worker-1', port: 19186, dbPath: tmp.dbPath, redisUrl });
  const w2 = await createLabFlowWorker({ workerId: 'worker-2', port: 19187, dbPath: tmp.dbPath, redisUrl });
  const clients = [];

  try {
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    clients.push(cAn, cBinh);
    await Promise.all([connectSocket(cAn), connectSocket(cBinh)]);
    await delay(50);

    // 7a. Không có x-admin-token -&gt; 401; có đúng token -&gt; 200, KHÔNG lộ secret, đủ trường chẩn đoán
    const unauthHealth = await httpGet(19186, '/health/socket');
    const unauthDiag = await httpGet(19186, '/diagnostics');
    const authHeaders = { 'x-admin-token': DEMO_ADMIN_TOKEN };
    const authHealth = await httpGet(19186, '/health/socket', authHeaders);
    const authDiag = await httpGet(19186, '/diagnostics', authHeaders);

    let healthJson = null;
    try {
      healthJson = JSON.parse(authHealth.body);
    } catch {
      healthJson = null;
    }

    const noSecretLeak =
      !authHealth.body.includes(DEMO_TOKEN_SECRET) &amp;&amp;
      !authHealth.body.includes(DEMO_ADMIN_TOKEN) &amp;&amp;
      !authDiag.body.includes(DEMO_TOKEN_SECRET) &amp;&amp;
      !authDiag.body.includes(DEMO_ADMIN_TOKEN);

    const authGuardOk = unauthHealth.status === 401 &amp;&amp; unauthDiag.status === 401 &amp;&amp; authHealth.status === 200 &amp;&amp; authDiag.status === 200;
    const healthFieldsOk =
      healthJson?.workerId === 'worker-1' &amp;&amp;
      healthJson?.adapterName === 'RedisAdapter' &amp;&amp;
      healthJson?.localSockets === 1 &amp;&amp;
      healthJson?.clusterSockets === 2 &amp;&amp;
      typeof healthJson?.metrics?.inMessages === 'number';

    const diagHtmlOk =
      authDiag.body.includes('LabFlow Live Room') &amp;&amp;
      authDiag.body.includes('RedisAdapter') &amp;&amp;
      authDiag.body.includes('Q1') &amp;&amp;
      authDiag.body.includes('Q4');

    // 7b. Kiểm ma trận chọn kênh kiến trúc (Chương 6, 8, 9, 11)
    const archChecks = [
      decideRealtimeChannel({ kind: 'lab-chat-room' }) === 'socket-io',
      decideRealtimeChannel({ kind: 'collaborative-lab-report' }) === 'yjs-crdt',
      decideRealtimeChannel({ kind: 'esp32-sensor-telemetry' }) === 'raw-ws-bridge',
      decideRealtimeChannel({ kind: 'equipment-deposit-payment' }) === 'http-hybrid',
    ];
    const archOk = archChecks.every(Boolean);

    const pass = authGuardOk &amp;&amp; noSecretLeak &amp;&amp; healthFieldsOk &amp;&amp; diagHtmlOk &amp;&amp; archOk;
    return {
      id: 'M7',
      title: 'Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)',
      maxScore: 1.0,
      score: pass ? 1.0 : 0,
      pass,
      line: &#96;auth401=&#36;{unauthHealth.status}/&#36;{unauthDiag.status} | ok200=&#36;{authHealth.status}/&#36;{authDiag.status} | noSecretLeak=&#36;{noSecretLeak} | fields=&#36;{healthFieldsOk} | html=&#36;{diagHtmlOk} | arch=&#36;{archChecks.filter(Boolean).length}/4&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// Chế độ PROBE: kiểm tra HTTP handshake Engine.IO + /health/socket + /diagnostics
// ===========================================================================
async function runHttpProbe() {
  const tmp = makeTempDb('probe');
  const redis = await batRedisTam(19185);
  const redisUrl = &#96;redis://127.0.0.1:&#36;{redis.port}&#96;;
  const worker = await createLabFlowWorker({ workerId: 'worker-probe', port: 19191, dbPath: tmp.dbPath, redisUrl });
  try {
    const hs = await httpGet(19191, '/socket.io/?EIO=4&amp;transport=polling');
    const normalizedHs = hs.body.replace(/"sid":"[^"]+"/, '"sid":"&lt;EIO_SID&gt;"');
    const h401 = await httpGet(19191, '/health/socket');
    const h200 = await httpGet(19191, '/health/socket', { 'x-admin-token': DEMO_ADMIN_TOKEN });
    const d200 = await httpGet(19191, '/diagnostics', { 'x-admin-token': DEMO_ADMIN_TOKEN });

    console.log('=== PROBE CHAN DOAN LABFLOW LIVE ROOM (PORT 19191) ===');
    console.log(&#96;[1] GET /socket.io/?EIO=4&amp;transport=polling -&gt; HTTP &#36;{hs.status}&#96;);
    console.log(&#96;    body=&#36;{normalizedHs}&#96;);
    console.log(&#96;[2] GET /health/socket (khong token)        -&gt; HTTP &#36;{h401.status}&#96;);
    console.log(&#96;[3] GET /health/socket (x-admin-token)      -&gt; HTTP &#36;{h200.status}&#96;);
    console.log(&#96;    body=&#36;{h200.body}&#96;);
    console.log(&#96;[4] GET /diagnostics (x-admin-token)        -&gt; HTTP &#36;{d200.status} | bytes=&#36;{Buffer.byteLength(d200.body)} | hasQ1Q4=&#36;{d200.body.includes('Q1') &amp;&amp; d200.body.includes('Q4')}&#96;);
  } finally {
    await worker.close();
    await redis.tat();
    tmp.cleanup();
  }
}

async function main() {
  const mode = process.argv[2] || 'full';
  if (mode === 'probe') {
    await runHttpProbe();
    return;
  }

  const results = [];
  console.log(&#96;=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: &#36;{mode.toUpperCase()}) ===&#96;);

  const safeRun = async (id, title, maxScore, fn) =&gt; {
    try {
      return await fn();
    } catch (err) {
      return {
        id,
        title,
        maxScore,
        score: 0,
        pass: false,
        line: &#96;ERROR: &#36;{err?.message || String(err)}&#96;,
      };
    }
  };

  results.push(await safeRun('M1', 'Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)', 1.5, () =&gt; testSection1AuthAndTransport()));
  results.push(await safeRun('M2', 'Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)', 1.5, () =&gt; testSection2RoomsAndAcl()));
  results.push(await safeRun('M3', 'Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)', 2.0, () =&gt; testSection3AckDedupeBackfill()));

  if (mode === 'full' || mode === 'all' || mode === 'diagnose') {
    const redis = await batRedisTam(19185);
    const redisUrl = &#96;redis://127.0.0.1:&#36;{redis.port}&#96;;
    const { default: Redis } = await import('ioredis');
    const cleaner = new Redis(redisUrl);
    try {
      await cleaner.flushdb();
      results.push(await safeRun('M4', 'Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)', 1.5, () =&gt; testSection4Presence(redisUrl)));
      await cleaner.flushdb();
      results.push(await safeRun('M5', 'Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)', 1.5, () =&gt; testSection5ClusterAndSticky(redisUrl)));
      await cleaner.flushdb();
      results.push(await safeRun('M6', 'WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)', 1.0, () =&gt; testSection6WebRtcSignalling(redisUrl)));
      await cleaner.flushdb();
      results.push(await safeRun('M7', 'Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)', 1.0, () =&gt; testSection7DiagnosticsAndArch(redisUrl)));
    } finally {
      cleaner.disconnect();
      await redis.tat();
    }
  }

  let totalScore = 0;
  let maxTotal = 0;
  let passCount = 0;
  for (const r of results) {
    totalScore += r.score;
    maxTotal += r.maxScore;
    if (r.pass) passCount += 1;
    console.log(&#96;[&#36;{r.id}] &#36;{r.pass ? 'PASS' : 'FAIL'} (&#36;{r.score.toFixed(1)}/&#36;{r.maxScore.toFixed(1)}) — &#36;{r.title}&#96;);
    console.log(&#96;     &#36;{r.line}&#96;);
  }

  const allPass = passCount === results.length;
  console.log(&#96;=== TONG KET (&#36;{mode.toUpperCase()}): &#36;{passCount}/&#36;{results.length} muc PASS | Diem tu dong: &#36;{totalScore.toFixed(1)}/&#36;{maxTotal.toFixed(1)} ===&#96;);
  process.exit(allPass ? 0 : 1);
}

main().catch((err) =&gt; {
  console.error('LOI KHONG MONG DOI:', err);
  process.exit(1);
});
EOF

cat &gt; chay/io-du-an-cuoi-khoa/khoi-dau/labflow-live-room.mjs &lt;&lt;'EOF'
// chay/io-du-an-cuoi-khoa/khoi-dau/labflow-live-room.mjs
// KHUNG KHỞI ĐẦU — Dự án cuối khoá: LabFlow Live Room
// Tệp này cố ý chứa 7 nhóm lỗi điển hình từ bản dựng vội của đội dự án.
// Nhiệm vụ của bạn: sửa từng phần (PE 3 giờ làm Mục 1–3; Bản mở rộng làm đủ Mục 1–7)
// cho tới khi &#96;node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe&#96; (và &#96;full&#96;) báo PASS.
import crypto from 'node:crypto';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { Server } from 'socket.io';
import {
  DEMO_ADMIN_TOKEN,
  DEMO_TOKEN_SECRET,
  DEMO_TURN_SECRET,
  LABS,
  USERS,
  canAccessLab,
  getUserLabs,
  verifyLabToken,
} from './du-lieu-mau.mjs';

// ---------------------------------------------------------------------------
// MỤC 1 (Chương 1, 2, 10): Trích xuất token an toàn (3 nguồn, cấm query string)
// ---------------------------------------------------------------------------
export function extractAuthToken(handshake) {
  // TODO 1: Sửa lỗi bảo mật &amp; bổ sung đủ 3 nguồn theo đúng thứ tự ưu tiên:
  //   1) Cookie &#96;lf_token=...&#96;
  //   2) Header &#96;Authorization: Bearer &lt;token&gt;&#96;
  //   3) &#96;handshake.auth.token&#96;
  // QUAN TRỌNG: TUYỆT ĐỐI không đọc token từ URL query string (?token=...).
  return handshake?.query?.token || null;
}

// ---------------------------------------------------------------------------
// MỤC 2 (Chương 3, 10): Tạo tên room an toàn (chống room:undefined)
// ---------------------------------------------------------------------------
export function buildRoomName(prefix, id) {
  // TODO 2: Chặn undefined, null, chuỗi rỗng, NaN hoặc id không hợp lệ bằng cách ném Error.
  return &#96;&#36;{prefix}:&#36;{id}&#96;;
}

// ---------------------------------------------------------------------------
// MỤC 5 (Chương 2, 10): Chọn worker sticky cho proxy cân bằng tải
// ---------------------------------------------------------------------------
export function createStickyBalancer(targets, mode = 'round-robin') {
  let rr = 0;
  // TODO 5b: Hỗ trợ chế độ sticky tránh HTTP 400 "Session ID unknown" cho client polling.
  // Khi mode === 'sticky', mọi request cùng sid (hoặc cùng IP khi chưa có sid) phải về đúng một worker.
  return function pickTarget(req) {
    const picked = targets[rr % targets.length];
    rr += 1;
    return picked;
  };
}

// ---------------------------------------------------------------------------
// MỤC 6 (Chương 7): Sinh khoá TURN ngắn hạn chuẩn coturn (use-auth-secret)
// ---------------------------------------------------------------------------
export function generateTurnCredentials(userId, secret = DEMO_TURN_SECRET, ttlSec = 600, nowMs = Date.now()) {
  // TODO 6b: Sửa lỗi định dạng username/TTL và bỏ mật khẩu tĩnh khi thiếu secret.
  // Khi secret trống, chỉ trả về danh sách STUN (không phát sinh credential tĩnh).
  if (!secret) {
    return {
      iceServers: [
        { urls: 'stun:stun.labflow.local:3478' },
        { urls: 'turn:turn.labflow.local:3478', username: 'dev', credential: 'static-dev-password' },
      ],
    };
  }
  return {
    iceServers: [
      { urls: 'stun:stun.labflow.local:3478' },
      {
        urls: ['turn:turn.labflow.local:3478?transport=udp', 'turn:turn.labflow.local:3478?transport=tcp'],
        username: &#96;&#36;{userId}-&#36;{nowMs}&#96;,
        credential: crypto.createHash('md5').update(&#96;&#36;{userId}:&#36;{secret}&#96;).digest('hex'),
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// MỤC 7 (Chương 6, 8, 9, 11): Chọn kênh realtime đúng cho từng tính năng
// ---------------------------------------------------------------------------
export function decideRealtimeChannel(feature) {
  // TODO 7b: &#96;feature&#96; là object &#96;{ kind: string }&#96; với 4 giá trị kiểm thử:
  //   - 'lab-chat-room'             -&gt; 'socket-io'
  //   - 'collaborative-lab-report'  -&gt; 'yjs-crdt'      (soạn thảo cộng tác, KHÔNG dùng event Socket.IO)
  //   - 'esp32-sensor-telemetry'    -&gt; 'raw-ws-bridge' (vi điều khiển tài nguyên thấp, KHÔNG dùng Socket.IO trực tiếp)
  //   - 'equipment-deposit-payment' -&gt; 'http-hybrid'   (thanh toán cần idempotency, KHÔNG gửi qua emit trần)
  // Đọc an toàn cả object lẫn string:
  //   const kind = (typeof feature === 'string' ? feature : String(feature?.kind || '')).toLowerCase();
  return 'socket-io';
}

// ---------------------------------------------------------------------------
// Kho lưu tin nhắn SQLite dùng chung giữa các worker
// ---------------------------------------------------------------------------
export function createMessageStore(dbPath) {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 3000;');
  // TODO 3a: Thêm ràng buộc chống trùng theo message_id để retry không bao giờ chèn 2 dòng.
  db.exec(&#96;
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT NOT NULL,
      lab_id TEXT NOT NULL,
      seq INTEGER NOT NULL,
      sender_id TEXT NOT NULL,
      text TEXT NOT NULL
    );
  &#96;);

  const insertStmt = db.prepare(&#96;
    INSERT INTO messages (message_id, lab_id, seq, sender_id, text)
    VALUES (?, ?, ?, ?, ?)
  &#96;);
  const selectByIdStmt = db.prepare(&#96;
    SELECT message_id AS messageId, lab_id AS labId, seq, sender_id AS senderId, text
    FROM messages WHERE message_id = ?
  &#96;);
  const backfillStmt = db.prepare(&#96;
    SELECT message_id AS messageId, lab_id AS labId, seq, sender_id AS senderId, text
    FROM messages WHERE lab_id = ? AND seq &gt; ? ORDER BY seq ASC LIMIT ?
  &#96;);
  const countRoomStmt = db.prepare(&#96;SELECT COUNT(*) AS cnt FROM messages WHERE lab_id = ?&#96;);
  const maxSeqStmt = db.prepare(&#96;SELECT COALESCE(MAX(seq), 0) AS maxSeq FROM messages WHERE lab_id = ?&#96;);

  return {
    saveMessage({ messageId, labId, seq, senderId, text }) {
      // TODO 3a: Sửa thành ghi nguyên tử + khử trùng; trả về { duplicate: boolean, row }.
      insertStmt.run(messageId, labId, seq, senderId, text);
      return { duplicate: false, row: { messageId, labId, seq, senderId, text } };
    },
    getByMessageId(messageId) {
      return selectByIdStmt.get(messageId) || null;
    },
    getBackfill(labId, afterSeq = 0, limit = 50) {
      return backfillStmt.all(labId, afterSeq, limit);
    },
    countInLab(labId) {
      return Number(countRoomStmt.get(labId)?.cnt || 0);
    },
    nextLocalSeq(labId) {
      return Number(maxSeqStmt.get(labId)?.maxSeq || 0) + 1;
    },
    close() {
      db.close();
    },
  };
}

// ---------------------------------------------------------------------------
// Máy chủ chính LabFlow Live Room (1 worker)
// ---------------------------------------------------------------------------
export async function createLabFlowWorker(options = {}) {
  const {
    workerId = 'worker-1',
    port = 19186,
    dbPath = ':memory:',
    redisUrl = null,
    requireRedis = false,
    tokenSecret = DEMO_TOKEN_SECRET,
    adminToken = DEMO_ADMIN_TOKEN,
    turnSecret = DEMO_TURN_SECRET,
    presenceDebounceMs = 250,
    ringTimeoutMs = 300,
    pingInterval = 25000,
    pingTimeout = 20000,
    maxHttpBufferSize = 1e6, // TODO 6c: Đặt trần an toàn nhỏ hơn (vd 64 KB) để chặn lạm dụng đẩy media/payload lớn qua Socket.IO
    simulateDropAckOnce = false,
  } = options;

  const store = createMessageStore(dbPath);
  const metrics = {
    inMessages: 0,
    outMessages: 0,
    authRejected: 0,
    duplicateBlocked: 0,
    presenceBroadcasts: 0,
    callsActive: 0,
  };

  let droppedAckOnce = false;
  // TODO 5 &amp; 7: Đừng gán cứng adapterName; đọc động io.of('/').adapter.constructor.name trong buildHealthSnapshot()
  let adapterName = 'Adapter';
  let degraded = false;

  // Trạng thái cục bộ hỏng của khung khởi đầu (không chia sẻ qua Redis giữa các worker)
  const localOnlineUsers = new Set();
  const activeCalls = new Map();

  // HTTP server cho /health/socket, /diagnostics, /api/ice-servers
  const httpServer = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url || '/', &#96;http://127.0.0.1:&#36;{port}&#96;);

    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/ice-servers') {
      const userId = url.searchParams.get('userId') || 'anonymous';
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(generateTurnCredentials(userId, turnSecret)));
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/health/socket') {
      // TODO 5 &amp; 7a: Bảo vệ bằng x-admin-token, KHÔNG trả tokenSecret/adminToken,
      // và dùng chung một hàm buildHealthSnapshot() (đọc động io.of('/').adapter.constructor.name
      // và (await io.fetchSockets()).length) cho cả GET /health/socket lẫn worker.getHealthSnapshot().
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: true,
          workerId,
          adapterName,
          degraded,
          tokenSecret, // LỖI LIỆT CẤY SẴN: lộ khoá bí mật ra endpoint chẩn đoán!
          localSockets: io.sockets.sockets.size,
          clusterSockets: io.sockets.sockets.size,
          metrics,
        })
      );
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/diagnostics') {
      // TODO 7a: Bảo vệ bằng x-admin-token và trả trang HTML chẩn đoán có đủ thông tin worker, adapter, phòng lab &amp; cây Q1-Q4.
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(&#96;&lt;html&gt;&lt;body&gt;&lt;h1&gt;Diagnostics&lt;/h1&gt;&lt;pre&gt;secret=&#36;{tokenSecret}&lt;/pre&gt;&lt;/body&gt;&lt;/html&gt;&#96;);
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'NOT_FOUND' }));
  });

  const io = new Server(httpServer, {
    pingInterval,
    pingTimeout,
    maxHttpBufferSize,
  });

  // TODO 5a: Gắn @socket.io/redis-adapter TRƯỚC khi httpServer.listen() khi có redisUrl.
  // Nhớ tạo 2 client pub/sub tách biệt, gắn handler 'error' cho cả hai,
  // và TUYỆT ĐỐI không gắn muộn sau khi worker đã mở cổng nếu Redis chết lúc khởi động.

  // MỤC 1: Middleware xác thực
  io.use((socket, next) =&gt; {
    // TODO 1: Dùng extractAuthToken(socket.handshake) + verifyLabToken trong try/catch,
    // gán socket.data.user = { userId, role }, tăng metrics.authRejected khi lỗi, luôn gọi next().
    const token = extractAuthToken(socket.handshake);
    if (!token) {
      metrics.authRejected += 1;
      return next(new Error('AUTH_MISSING'));
    }
    const user = verifyLabToken(token, tokenSecret); // Lỗi cấy sẵn: không bọc try/catch
    socket.data.user = user;
    next();
  });

  io.on('connection', async (socket) =&gt; {
    const { userId, role } = socket.data.user;

    // Lỗi cấy sẵn Mục 1: await trước khi gắn socket.on dễ làm rơi sự kiện gửi sớm
    await new Promise((r) =&gt; setTimeout(r, 20));

    // TODO 2: Tự join phòng cá nhân user:&lt;userId&gt; và các phòng lab hợp lệ của user (Pattern 1 — Chương 1.5).
    socket.join(&#96;user:&#36;{userId}&#96;);

    // TODO 4: Thay sự kiện presence O(N²) dưới đây bằng đếm tham chiếu đa tab + debounce + emitPresenceToAudience.
    localOnlineUsers.add(userId);
    metrics.presenceBroadcasts += io.sockets.sockets.size;
    io.emit('presence:update', { userId, status: 'online' });

    // MỤC 2: Join / Leave phòng lab có kiểm quyền
    socket.on('room:join', (payload, ack) =&gt; {
      const labId = payload?.labId;
      // TODO 2: Chặn labId không hợp lệ &amp; kiểm canAccessLab(userId, labId) trước khi join.
      socket.join(buildRoomName('lab', labId));
      if (typeof ack === 'function') ack({ ok: true, room: buildRoomName('lab', labId) });
    });

    socket.on('room:leave', (payload, ack) =&gt; {
      const labId = payload?.labId;
      socket.leave(buildRoomName('lab', labId));
      if (typeof ack === 'function') ack({ ok: true });
    });

    // MỤC 3: Gửi tin nhắn có ack + khử trùng + thứ tự seq
    socket.on('chat:send', async (payload, ack) =&gt; {
      metrics.inMessages += 1;
      const { messageId, labId, text } = payload || {};
      // TODO 2 &amp; 3: Kiểm quyền phòng, validate messageId &amp; text, cấp seq toàn cụm (Redis INCR nếu có Redis),
      // lưu không trùng, phát 'chat:message' tới phòng lab:&lt;labId&gt; đúng 1 lần, và luôn gọi ack (trừ nhánh test rớt ack đầu).
      const seq = store.nextLocalSeq(labId);
      const { row } = store.saveMessage({ messageId, labId, seq, senderId: userId, text });
      metrics.outMessages += 1;
      io.to(buildRoomName('lab', labId)).emit('chat:message', row);
      if (simulateDropAckOnce &amp;&amp; !droppedAckOnce) {
        droppedAckOnce = true;
        return; // cố ý không gọi ack lần đầu để kiểm thử retry
      }
      if (typeof ack === 'function') ack({ ok: true, duplicate: false, ...row });
    });

    // MỤC 3: Bù tin bị lỡ sau reconnect
    socket.on('room:backfill', (payload, ack) =&gt; {
      // TODO 3: Kiểm quyền phòng rồi trả về các tin có seq &gt; afterSeq.
      if (typeof ack === 'function') ack({ ok: false, error: 'NOT_IMPLEMENTED', messages: [] });
    });

    // MỤC 6: Báo hiệu gọi video 1-1 giữa trợ giảng và sinh viên
    socket.on('call:offer', async (payload, ack) =&gt; {
      const { callId, labId, toUserId, sdp } = payload || {};
      // TODO 6a: Kiểm quyền phòng lab cho cả 2 phía, kiểm offline/busy, giữ NGUYÊN sdp (không sửa!),
      // cài timeout đổ chuông ringTimeoutMs và quản lý đa tab + cuộc gọi ma khi disconnect.
      const mungedSdp = String(sdp || '').replace('VP8', 'H264'); // Lỗi cấy sẵn: sửa SDP!
      activeCalls.set(callId, { callId, labId, fromUserId: userId, toUserId, state: 'ringing' });
      metrics.callsActive = activeCalls.size;
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:incoming', { callId, labId, fromUserId: userId, sdp: mungedSdp });
      if (typeof ack === 'function') ack({ ok: true, callId });
    });

    socket.on('call:answer', (payload, ack) =&gt; {
      const { callId, toUserId, sdp } = payload || {};
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:answer', { callId, fromUserId: userId, sdp });
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('call:ice', (payload) =&gt; {
      const { callId, toUserId, candidate } = payload || {};
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:ice', { callId, fromUserId: userId, candidate });
    });

    socket.on('call:end', (payload, ack) =&gt; {
      const { callId, toUserId, reason = 'hangup' } = payload || {};
      activeCalls.delete(callId);
      metrics.callsActive = activeCalls.size;
      if (toUserId) io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:end', { callId, reason });
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('disconnect', () =&gt; {
      // Lỗi cấy sẵn Mục 4: phát offline ngay lập tức cho mọi người mà không đếm tab hay debounce!
      localOnlineUsers.delete(userId);
      metrics.presenceBroadcasts += io.sockets.sockets.size;
      io.emit('presence:update', { userId, status: 'offline' });
    });

    socket.emit('session:ready', {
      workerId,
      userId,
      role,
      labs: getUserLabs(userId),
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.once('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    workerId,
    port,
    io,
    httpServer,
    store,
    metrics,
    // TODO 5 &amp; 7: Dùng chung một hàm buildHealthSnapshot() đọc động
    //   adapterName: io.of('/').adapter.constructor.name
    //   clusterSockets: (await io.fetchSockets()).length
    // cho cả getHealthSnapshot() (M5 kiểm trực tiếp hàm này) lẫn GET /health/socket (M7).
    getHealthSnapshot: async () =&gt; ({
      workerId,
      adapterName,
      degraded,
      localSockets: io.sockets.sockets.size,
      clusterSockets: io.sockets.sockets.size,
    }),
    // TODO 5c: Thu hồi mọi phiên của một user xuyên toàn cụm bằng Adapter API
    async revokeUserSessions(targetUserId) {
      return 0;
    },
    async close() {
      // TODO 5d: Đóng io, httpServer, Redis clients và SQLite gọn gàng (graceful shutdown).
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      httpServer.closeAllConnections?.();
      store.close();
    },
  };
}
EOF</code></pre>



<p><strong>Tóm tắt dữ liệu mẫu cố định (<code>du-lieu-mau.mjs</code>):</strong> Giữ nguyên 4 tài khoản và quyền phòng lab để khớp bộ kiểm thử: <code>sv_an</code> (<code>A201</code>), <code>sv_binh</code> (<code>A201</code>, <code>B104</code>), <code>sv_cuong</code> (chỉ <code>B104</code> — dùng bắt lỗi rò rỉ ACL &amp; presence) và <code>ta_minh</code> (Trợ giảng ở <code>A201</code>, <code>B104</code>).</p>

<p><strong>1. Ba tệp chỉ đọc (chép nguyên văn — không chỉnh sửa):</strong> Lưu ý <code>kiem-thu.mjs</code> import trực tiếp <code>../../../cong-cu/redis-tam.mjs</code> ngay ở cấp module, nên bạn cần lưu sẵn <code>cong-cu/redis-tam.mjs</code> ngay cả khi chạy chế độ <code>pe</code> (lệnh <code>redis-server</code> chỉ được gọi khi chạy <code>full</code> hoặc <code>probe</code>).</p>

<details><summary>Tệp chỉ đọc 1/3 — <code>cong-cu/redis-tam.mjs</code> (trợ giúp bật Redis tạm trên 127.0.0.1)</summary>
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
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}</code></pre>
</details>

<details><summary>Tệp chỉ đọc 2/3 — <code>chay/io-du-an-cuoi-khoa/khoi-dau/du-lieu-mau.mjs</code> (tài khoản, phòng lab, ACL &amp; token HMAC-SHA256)</summary>
<pre><code class="language-javascript">// chay/io-du-an-cuoi-khoa/khoi-dau/du-lieu-mau.mjs
// Dữ liệu mẫu cố định cho dự án cuối khoá: LabFlow Live Room.
// Không sửa tệp này khi làm bài — bộ kiểm thử nghiệm thu dựa trên đúng danh sách user &amp; phòng lab này.
import crypto from 'node:crypto';

export const DEMO_TOKEN_SECRET = 'labflow-dev-signing-secret-do-not-leak';
export const DEMO_ADMIN_TOKEN = 'labflow-ops-admin-token-2026';
export const DEMO_TURN_SECRET = 'labflow-coturn-shared-secret-2026';

export const USERS = {
  sv_an: {
    userId: 'sv_an',
    name: 'An (Sinh vien K19)',
    role: 'student',
    labs: ['A201'],
  },
  sv_binh: {
    userId: 'sv_binh',
    name: 'Binh (Sinh vien K19)',
    role: 'student',
    labs: ['A201', 'B104'],
  },
  sv_cuong: {
    userId: 'sv_cuong',
    name: 'Cuong (Sinh vien K19)',
    role: 'student',
    labs: ['B104'],
  },
  ta_minh: {
    userId: 'ta_minh',
    name: 'Minh (Tro giang Lab)',
    role: 'ta',
    labs: ['A201', 'B104'],
  },
};

export const LABS = {
  A201: { labId: 'A201', title: 'Lab Nhung &amp; IoT (A201)' },
  B104: { labId: 'B104', title: 'Lab Mang &amp; He thong (B104)' },
};

export function canAccessLab(userId, labId) {
  const u = USERS[userId];
  return Boolean(u &amp;&amp; typeof labId === 'string' &amp;&amp; u.labs.includes(labId));
}

export function getUserLabs(userId) {
  return USERS[userId]?.labs ? [...USERS[userId].labs] : [];
}

/**
 * Ký token gọn dạng "&lt;base64url(payload)&gt;.&lt;base64url(HMAC-SHA256)&gt;" để chạy thuần Node không cần thư viện ngoài.
 * Ở production (cuongthai.com / SWP391), bạn dùng JWT chuẩn hoặc session cookie HttpOnly — cơ chế xác thực chữ ký là y hệt.
 */
export function signLabToken(payload, secret = DEMO_TOKEN_SECRET, ttlSec = 3600) {
  const nowSec = Math.floor(Date.now() / 1000);
  const body = {
    sub: payload.userId,
    role: payload.role,
    exp: payload.exp ?? nowSec + ttlSec,
  };
  const encoded = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return &#96;&#36;{encoded}.&#36;{sig}&#96;;
}

/**
 * Xác thực chữ ký HMAC-SHA256 bằng so sánh hằng thời gian và kiểm hạn exp.
 * Trả về { userId, role, exp } hoặc ném Error với mã rõ ràng.
 */
export function verifyLabToken(rawToken, secret = DEMO_TOKEN_SECRET) {
  if (typeof rawToken !== 'string' || !rawToken.includes('.')) {
    throw new Error('AUTH_INVALID_FORMAT');
  }
  const parts = rawToken.split('.');
  if (parts.length !== 2) throw new Error('AUTH_INVALID_FORMAT');
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new Error('AUTH_BAD_SIGNATURE');
  }
  const body = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  if (!body || typeof body.sub !== 'string' || !USERS[body.sub]) {
    throw new Error('AUTH_UNKNOWN_USER');
  }
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof body.exp !== 'number' || body.exp &lt;= nowSec) {
    throw new Error('AUTH_EXPIRED');
  }
  return { userId: body.sub, role: USERS[body.sub].role, exp: body.exp };
}

export function sha256Short(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex').slice(0, 12);
}</code></pre>
</details>

<details><summary>Tệp chỉ đọc 3/3 — <code>chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs</code> (bộ kiểm thử nghiệm thu tự động: pe | full | probe)</summary>
<pre><code class="language-javascript">// chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs
// Bộ kiểm thử nghiệm thu dự án cuối khoá: LabFlow Live Room
// Cách chạy:
//   node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe     # Thể thức PE 3 giờ (Mục 1–3, không cần Redis)
//   node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs full   # Bản đầy đủ 1–2 tuần (Mục 1–7, dùng Redis tạm)
//   node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs probe  # Chẩn đoán HTTP handshake + /health/socket + /diagnostics
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { io as rawClient } from 'socket.io-client';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';
import {
  DEMO_ADMIN_TOKEN,
  DEMO_TOKEN_SECRET,
  DEMO_TURN_SECRET,
  USERS,
  sha256Short,
  signLabToken,
} from './du-lieu-mau.mjs';
import {
  buildRoomName,
  createLabFlowWorker,
  createStickyBalancer,
  decideRealtimeChannel,
  extractAuthToken,
  generateTurnCredentials,
} from './labflow-live-room.mjs';
import {
  classifyConnectError,
  createIceCandidateQueue,
  createLabFlowClient,
  mergeLabMessages,
  sendMessageReliable,
} from './client-sdk.mjs';

const HARD_TIMEOUT = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu vuot qua 28 giay -&gt; thoat bat buoc');
  process.exit(1);
}, 28000);
HARD_TIMEOUT.unref();

const delay = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function waitForEvent(emitter, event, timeoutMs = 1500) {
  return new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; {
      emitter.off(event, onEv);
      reject(new Error(&#96;timeout(&#36;{event})&#96;));
    }, timeoutMs);
    function onEv(...args) {
      clearTimeout(t);
      resolve(args[0]);
    }
    emitter.once(event, onEv);
  });
}

async function connectSocket(socket, timeoutMs = 1800) {
  if (socket.connected) return true;
  return new Promise((resolve, reject) =&gt; {
    const t = setTimeout(() =&gt; {
      cleanup();
      reject(new Error('CONNECT_TIMEOUT'));
    }, timeoutMs);
    const onOk = () =&gt; {
      cleanup();
      resolve(true);
    };
    const onErr = (err) =&gt; {
      cleanup();
      reject(err);
    };
    const cleanup = () =&gt; {
      clearTimeout(t);
      socket.off('connect', onOk);
      socket.off('connect_error', onErr);
    };
    socket.once('connect', onOk);
    socket.once('connect_error', onErr);
  });
}

function makeTempDb(tag) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), &#96;labflow-capstone-&#36;{tag}-&#96;));
  return {
    dir,
    dbPath: path.join(dir, 'labflow.sqlite'),
    cleanup() {
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

// Proxy gỡ header Upgrade (mô phỏng campus/corporate proxy chặn WebSocket)
async function startUpgradeStripProxy(listenPort, targetPort) {
  const server = http.createServer((req, res) =&gt; {
    const headers = { ...req.headers };
    delete headers.upgrade;
    const proxyReq = http.request(
      { host: '127.0.0.1', port: targetPort, method: req.method, path: req.url, headers },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) res.writeHead(502);
      res.end('BAD_GATEWAY');
    });
    req.pipe(proxyReq);
  });
  server.on('upgrade', (_req, socket) =&gt; {
    socket.write('HTTP/1.1 400 Bad Request&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n');
    socket.destroy();
  });
  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));
  return {
    close: () =&gt; {
      server.closeAllConnections?.();
      return new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

// Proxy TCP cho phép cắt đột ngột kết nối để mô phỏng rớt mạng (transport close)
async function startCuttableTcpProxy(listenPort, targetPort) {
  const sockets = new Set();
  const server = net.createServer((clientSock) =&gt; {
    const upstream = net.connect(targetPort, '127.0.0.1');
    sockets.add(clientSock);
    sockets.add(upstream);
    clientSock.pipe(upstream);
    upstream.pipe(clientSock);
    const clean = () =&gt; {
      sockets.delete(clientSock);
      sockets.delete(upstream);
    };
    clientSock.on('error', () =&gt; upstream.destroy());
    upstream.on('error', () =&gt; clientSock.destroy());
    clientSock.on('close', clean);
    upstream.on('close', clean);
  });
  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));
  return {
    cutAll() {
      for (const s of [...sockets]) s.destroy();
      sockets.clear();
    },
    close() {
      for (const s of [...sockets]) s.destroy();
      sockets.clear();
      return new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

// Proxy HTTP cân bằng tải polling cho 2 worker (dùng createStickyBalancer)
async function startBalancingProxy(listenPort, targets, mode) {
  const pickTarget = createStickyBalancer(targets, mode);
  const server = http.createServer((req, res) =&gt; {
    const targetPort = pickTarget(req);
    const proxyReq = http.request(
      { host: '127.0.0.1', port: targetPort, method: req.method, path: req.url, headers: req.headers },
      (proxyRes) =&gt; {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.on('error', () =&gt; {
      if (!res.headersSent) res.writeHead(502);
      res.end('BAD_GATEWAY');
    });
    req.pipe(proxyReq);
  });
  await new Promise((r) =&gt; server.listen(listenPort, '127.0.0.1', r));
  return {
    close: () =&gt; {
      server.closeAllConnections?.();
      return new Promise((r) =&gt; server.close(() =&gt; r()));
    },
  };
}

function httpGet(port, urlPath, headers = {}) {
  return new Promise((resolve, reject) =&gt; {
    const req = http.request({ host: '127.0.0.1', port, method: 'GET', path: urlPath, headers }, (res) =&gt; {
      let body = '';
      res.on('data', (d) =&gt; (body += d));
      res.on('end', () =&gt; resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

// ===========================================================================
// MỤC 1 (PE — 1.5 đ): Xác thực 3 nguồn, cấm query, try/catch, Upgrade fallback
// ===========================================================================
async function testSection1AuthAndTransport() {
  const tmp = makeTempDb('m1');
  const worker = await createLabFlowWorker({
    workerId: 'worker-pe',
    port: 19186,
    dbPath: tmp.dbPath,
    presenceDebounceMs: 250,
  });
  const stripProxy = await startUpgradeStripProxy(19189, 19186);
  const clients = [];

  try {
    const tokAn = signLabToken(USERS.sv_an);
    const tokBinh = signLabToken(USERS.sv_binh);
    const tokExpired = signLabToken({ ...USERS.sv_an, exp: Math.floor(Date.now() / 1000) - 60 });

    // 1a. Kiểm extractAuthToken: ưu tiên cookie &gt; bearer &gt; auth, cấm query
    const exCookie = extractAuthToken({ headers: { cookie: &#96;other=1; lf_token=&#36;{tokAn}&#96; }, auth: { token: tokBinh } });
    const exBearer = extractAuthToken({ headers: { authorization: &#96;Bearer &#36;{tokBinh}&#96; }, auth: { token: tokAn } });
    const exAuth = extractAuthToken({ headers: {}, auth: { token: tokAn } });
    const exQuery = extractAuthToken({ headers: {}, auth: {}, query: { token: tokAn } });
    const extractOk = exCookie === tokAn &amp;&amp; exBearer === tokBinh &amp;&amp; exAuth === tokAn &amp;&amp; !exQuery;

    // 1b. Kết nối thật bằng cả 3 nguồn hợp lệ + từ chối query + từ chối token hỏng/hết hạn (không crash)
    const tryConnect = async (opts) =&gt; {
      const c = rawClient('http://127.0.0.1:19186', {
        reconnection: false,
        timeout: 1000,
        transports: ['polling'],
        ...opts,
      });
      clients.push(c);
      try {
        await connectSocket(c, 1200);
        return { ok: true, active: c.active };
      } catch (err) {
        return { ok: false, active: c.active, message: err?.message || 'ERR' };
      }
    };

    const rCookie = await tryConnect({ extraHeaders: { cookie: &#96;lf_token=&#36;{tokAn}&#96; } });
    const rBearer = await tryConnect({ extraHeaders: { authorization: &#96;Bearer &#36;{tokBinh}&#96; } });
    const rAuth = await tryConnect({ auth: { token: tokAn } });
    const rQuery = await tryConnect({ query: { token: tokAn } });
    const rExpired = await tryConnect({ auth: { token: tokExpired } });
    const rMalformed = await tryConnect({ auth: { token: 'khong-hop-le' } });

    const authSourcesOk = rCookie.ok &amp;&amp; rBearer.ok &amp;&amp; rAuth.ok;
    const rejectBadOk = !rQuery.ok &amp;&amp; !rExpired.ok &amp;&amp; !rMalformed.ok &amp;&amp; !rExpired.active &amp;&amp; !rMalformed.active;

    // 1c. Client SDK: không dùng query, tự lùi về polling sau proxy gỡ Upgrade,
    //     đọc token mới qua auth callback khi reconnect, và phân biệt lỗi mạng vs auth
    let currentTok = tokAn;
    const sdkClient = createLabFlowClient('http://127.0.0.1:19189', {
      getToken: () =&gt; currentTok,
      transports: ['websocket', 'polling'],
    });
    clients.push(sdkClient);
    let fallbackOk = false;
    let transportUsed = 'none';
    let tokenRefreshOk = false;
    try {
      const firstReadyP = waitForEvent(sdkClient, 'session:ready', 1800).catch(() =&gt; null);
      await connectSocket(sdkClient, 1800);
      const firstReady = await firstReadyP;
      transportUsed = sdkClient.io.engine?.transport?.name || 'unknown';
      fallbackOk = transportUsed === 'polling' &amp;&amp; firstReady?.userId === 'sv_an';

      // Đổi token sang sv_binh rồi ngắt và nối lại -&gt; auth dạng hàm phải gửi token mới
      currentTok = tokBinh;
      sdkClient.disconnect();
      await delay(50);
      const secondReadyP = waitForEvent(sdkClient, 'session:ready', 1800).catch(() =&gt; null);
      sdkClient.connect();
      await connectSocket(sdkClient, 1800);
      const secondReady = await secondReadyP;
      tokenRefreshOk = secondReady?.userId === 'sv_binh';
    } catch {
      fallbackOk = false;
      tokenRefreshOk = false;
    }

    const clsAuth = classifyConnectError(new Error('AUTH_EXPIRED'), false);
    const clsNet = classifyConnectError(new Error('xhr poll error'), true);
    const classifyOk = clsAuth.isAuthError === true &amp;&amp; clsAuth.shouldLogout === true &amp;&amp; clsNet.isAuthError === false &amp;&amp; clsNet.shouldLogout === false;

    const pass = extractOk &amp;&amp; authSourcesOk &amp;&amp; rejectBadOk &amp;&amp; fallbackOk &amp;&amp; tokenRefreshOk &amp;&amp; classifyOk;
    return {
      id: 'M1',
      title: 'Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;extract3=&#36;{extractOk} | sources(cookie=&#36;{rCookie.ok},bearer=&#36;{rBearer.ok},auth=&#36;{rAuth.ok}) | reject(query=&#36;{!rQuery.ok},exp=&#36;{!rExpired.ok},bad=&#36;{!rMalformed.ok}) | proxyFallback=&#36;{fallbackOk}(&#36;{transportUsed}) | authRefresh=&#36;{tokenRefreshOk} | errClassify=&#36;{classifyOk}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await stripProxy.close();
    await worker.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 2 (PE — 1.5 đ): Phòng chat theo phòng lab, phân quyền &amp; chặn room:undefined
// ===========================================================================
async function testSection2RoomsAndAcl() {
  const tmp = makeTempDb('m2');
  const worker = await createLabFlowWorker({
    workerId: 'worker-pe',
    port: 19186,
    dbPath: tmp.dbPath,
  });
  const clients = [];

  try {
    // 2a. buildRoomName chặn undefined / null / rỗng / NaN
    let guardCount = 0;
    for (const bad of [undefined, null, '', '   ', NaN, 'A201:hack']) {
      try {
        buildRoomName('lab', bad);
      } catch {
        guardCount += 1;
      }
    }
    const roomGuardOk = guardCount === 6 &amp;&amp; buildRoomName('lab', 'A201') === 'lab:A201';

    // 2b. Kết nối An (A201), Bình (A201, B104), Cường (chỉ B104)
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    const cCuong = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    clients.push(cAn, cBinh, cCuong);

    const readyAnP = waitForEvent(cAn, 'session:ready');
    const readyBinhP = waitForEvent(cBinh, 'session:ready');
    const readyCuongP = waitForEvent(cCuong, 'session:ready');
    await Promise.all([connectSocket(cAn), connectSocket(cBinh), connectSocket(cCuong)]);
    await Promise.all([readyAnP, readyBinhP, readyCuongP]);

    // Cường cố join và gửi vào phòng A201 -&gt; phải bị chặn FORBIDDEN_LAB
    const cuongJoinA201 = await cCuong.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    const cuongSendA201 = await cCuong
      .timeout(1000)
      .emitWithAck('chat:send', { messageId: crypto.randomUUID(), labId: 'A201', text: 'len-vao-A201' });

    const cuongBlockedOk = cuongJoinA201?.ok === false &amp;&amp; cuongSendA201?.ok === false;

    // An gửi tin vào A201: An và Bình nhận được, Cường nhận 0 tin
    const binhMsgs = [];
    const cuongMsgs = [];
    cBinh.on('chat:message', (m) =&gt; binhMsgs.push(m));
    cCuong.on('chat:message', (m) =&gt; cuongMsgs.push(m));

    await cAn.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    await cBinh.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    const anAck = await cAn
      .timeout(1000)
      .emitWithAck('chat:send', { messageId: crypto.randomUUID(), labId: 'A201', text: 'Chao phong A201' });
    await delay(100);

    const routingOk = anAck?.ok === true &amp;&amp; binhMsgs.length === 1 &amp;&amp; binhMsgs[0].text === 'Chao phong A201' &amp;&amp; cuongMsgs.length === 0;

    // Test race condition: gửi room:join ngay sau khi connect không chờ session:ready
    const cFast = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    clients.push(cFast);
    await connectSocket(cFast);
    let fastJoinOk = false;
    try {
      const rFast = await cFast.timeout(250).emitWithAck('room:join', { labId: 'A201' });
      fastJoinOk = rFast?.ok === true;
    } catch {
      fastJoinOk = false;
    }

    const pass = roomGuardOk &amp;&amp; cuongBlockedOk &amp;&amp; routingOk &amp;&amp; fastJoinOk;
    return {
      id: 'M2',
      title: 'Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;roomGuard=&#36;{guardCount}/6 | cuongBlocked(join=&#36;{!cuongJoinA201?.ok},send=&#36;{!cuongSendA201?.ok}) | delivery(binh=&#36;{binhMsgs.length},cuong=&#36;{cuongMsgs.length}) | syncHandler=&#36;{fastJoinOk}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await worker.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 3 (PE — 2.0 đ): Ack + Retry UUID + Khử trùng SQLite + Backfill khi reconnect
// ===========================================================================
async function testSection3AckDedupeBackfill() {
  const tmp = makeTempDb('m3');
  const worker = await createLabFlowWorker({
    workerId: 'worker-pe',
    port: 19186,
    dbPath: tmp.dbPath,
    simulateDropAckOnce: true, // Cố ý đánh rơi ack lần đầu dù đã lưu DB
  });
  const tcpProxy = await startCuttableTcpProxy(19192, 19186);
  const clients = [];

  try {
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19192', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    clients.push(cAn, cBinh);

    await Promise.all([connectSocket(cAn), connectSocket(cBinh)]);
    await delay(50);
    await cAn.timeout(1000).emitWithAck('room:join', { labId: 'A201' });
    await cBinh.timeout(1000).emitWithAck('room:join', { labId: 'A201' });

    let binhTimeline = [];
    cBinh.on('chat:message', (m) =&gt; {
      binhTimeline = mergeLabMessages(binhTimeline, [m]);
    });

    // 3a. Gửi tin 1: ack đầu bị rơi -&gt; client retry với CÙNG messageId -&gt; server trả duplicate=true, DB chỉ có 1 dòng, Bình nhận 1 lần
    const r1 = await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin so 1 (mat ack lan dau)' }, { timeoutMs: 180, maxAttempts: 3 });
    await delay(120);
    const dbCountAfter1 = worker.store.countInLab('A201');
    const dedupeOk =
      r1.ok === true &amp;&amp;
      r1.attempts === 2 &amp;&amp;
      r1.duplicate === true &amp;&amp;
      dbCountAfter1 === 1 &amp;&amp;
      binhTimeline.length === 1;

    // 3b. Cắt TCP của Bình -&gt; trong lúc Bình mất mạng, An gửi tin 2 và tin 3 -&gt; Bình nối lại và gọi room:backfill
    const lastSeqBeforeCut = binhTimeline[binhTimeline.length - 1]?.seq || 0;
    const binhDisconnected = waitForEvent(cBinh, 'disconnect', 1500);
    tcpProxy.cutAll();
    await binhDisconnected;

    const r2 = await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin so 2 (luc Binh mat mang)' });
    const r3 = await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin so 3 (luc Binh mat mang)' });

    await connectSocket(cBinh, 2000);
    await delay(50);
    const bf = await cBinh.timeout(1000).emitWithAck('room:backfill', { labId: 'A201', afterSeq: lastSeqBeforeCut });
    if (bf?.ok &amp;&amp; Array.isArray(bf.messages)) {
      binhTimeline = mergeLabMessages(binhTimeline, bf.messages);
    }

    // Kiểm tra Cường không được gọi room:backfill của A201
    const cCuong = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    clients.push(cCuong);
    await connectSocket(cCuong);
    const cuongBf = await cCuong.timeout(1000).emitWithAck('room:backfill', { labId: 'A201', afterSeq: 0 });

    // Kiểm tra mergeLabMessages chống trùng &amp; sắp theo seq
    const mergedDup = mergeLabMessages(binhTimeline, [binhTimeline[0]]);
    const seqs = binhTimeline.map((m) =&gt; m.seq);
    const backfillOk =
      r2.ok &amp;&amp;
      r3.ok &amp;&amp;
      bf?.ok === true &amp;&amp;
      bf.messages.length === 2 &amp;&amp;
      seqs.join(',') === '1,2,3' &amp;&amp;
      mergedDup.length === 3 &amp;&amp;
      cuongBf?.ok === false;

    const pass = dedupeOk &amp;&amp; backfillOk;
    return {
      id: 'M3',
      title: 'Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)',
      maxScore: 2.0,
      score: pass ? 2.0 : 0,
      pass,
      line: &#96;retry(attempts=&#36;{r1.attempts},dup=&#36;{Boolean(r1.duplicate)},dbRows=&#36;{dbCountAfter1}) | backfill(missed=&#36;{bf?.messages?.length ?? 0},seqs=[&#36;{seqs.join(',')}],cuongBlocked=&#36;{cuongBf?.ok === false})&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await tcpProxy.close();
    await worker.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 4 (Mở rộng — 1.5 đ): Presence đa tab Redis, debounce không nháy, không O(N²)
// ===========================================================================
async function testSection4Presence(redisUrl) {
  const tmp = makeTempDb('m4');
  const w1 = await createLabFlowWorker({
    workerId: 'worker-1',
    port: 19186,
    dbPath: tmp.dbPath,
    redisUrl,
    presenceDebounceMs: 260,
  });
  const w2 = await createLabFlowWorker({
    workerId: 'worker-2',
    port: 19187,
    dbPath: tmp.dbPath,
    redisUrl,
    presenceDebounceMs: 260,
  });
  const tcpProxy = await startCuttableTcpProxy(19193, 19186);
  const clients = [];

  try {
    // Bình (A201, B104) và Cường (chỉ B104) lắng nghe presence
    const cBinh = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    const cCuong = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    clients.push(cBinh, cCuong);
    await Promise.all([connectSocket(cBinh), connectSocket(cCuong)]);
    await delay(80);

    const binhEvents = [];
    const cuongEvents = [];
    cBinh.on('presence:update', (e) =&gt; {
      if (e.userId === 'sv_an') binhEvents.push(e.status);
    });
    cCuong.on('presence:update', (e) =&gt; {
      if (e.userId === 'sv_an') cuongEvents.push(e.status);
    });

    // An mở Tab 1 (Worker 1 qua proxy) và Tab 2 (Worker 2)
    const anTab1 = createLabFlowClient('http://127.0.0.1:19193', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const anTab2 = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    clients.push(anTab1, anTab2);
    await connectSocket(anTab1);
    await delay(100);
    await connectSocket(anTab2);
    await delay(100);

    // Đóng Tab 2 (ở Worker 2) trong khi Tab 1 (ở Worker 1) vẫn mở -&gt; KHÔNG được phát offline
    anTab2.disconnect();
    await delay(350);
    const multiTabNoFlicker = binhEvents.join(',') === 'online';

    // Cắt mạng Tab 1 đột ngột (transport close) -&gt; Tab 1 tự nối lại trong &lt; 260 ms -&gt; debounce chặn nháy offline!
    const cutDone = waitForEvent(anTab1, 'disconnect', 1200);
    tcpProxy.cutAll();
    await cutDone;
    await connectSocket(anTab1, 1500);
    await delay(320);
    const debounceNoFlicker = binhEvents.join(',') === 'online';

    // An chủ động ngắt (disconnect hẳn) -&gt; phát offline sau (hoặc ngay lập tức)
    anTab1.io.opts.reconnection = false;
    anTab1.disconnect();
    await delay(350);
    const finalOfflineOk = binhEvents.join(',') === 'online,offline';

    // Cường (chỉ thuộc B104, không thuộc A201) KHÔNG được nhận bất kỳ sự kiện presence nào của An (chống O(N²))
    const audienceScopedOk = cuongEvents.length === 0;

    const pass = multiTabNoFlicker &amp;&amp; debounceNoFlicker &amp;&amp; finalOfflineOk &amp;&amp; audienceScopedOk;
    return {
      id: 'M4',
      title: 'Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;binhSawAn=[&#36;{binhEvents.join(',')}] | cuongSawAn=&#36;{cuongEvents.length} | multiTab=&#36;{multiTabNoFlicker} | debounce=&#36;{debounceNoFlicker}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await tcpProxy.close();
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 5 (Mở rộng — 1.5 đ): Cụm 2 worker + Redis Adapter + Sticky + Adapter API + No Late Attach
// ===========================================================================
async function testSection5ClusterAndSticky(redisUrl) {
  const tmp = makeTempDb('m5');
  const w1 = await createLabFlowWorker({ workerId: 'worker-1', port: 19186, dbPath: tmp.dbPath, redisUrl });
  const w2 = await createLabFlowWorker({ workerId: 'worker-2', port: 19187, dbPath: tmp.dbPath, redisUrl });
  const rrProxy = await startBalancingProxy(19188, [19186, 19187], 'round-robin');
  const clients = [];

  try {
    // 5a. Broadcast xuyên 2 worker + thứ tự seq thống nhất qua Redis INCR
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    clients.push(cAn, cBinh);
    await Promise.all([connectSocket(cAn), connectSocket(cBinh)]);
    await delay(50);

    const binhReceived = [];
    cBinh.on('chat:message', (m) =&gt; binhReceived.push(m));
    await sendMessageReliable(cAn, { labId: 'A201', text: 'Tin tu worker-1 sang worker-2' });
    await delay(150);

    const h1 = await w1.getHealthSnapshot();
    const crossWorkerOk = h1.adapterName === 'RedisAdapter' &amp;&amp; binhReceived.length === 1;

    // 5b. Adapter API xuyên worker: clusterSockets = 2 &amp; revokeUserSessions đá Bình ở Worker 2 từ lệnh gọi trên Worker 1
    const clusterCountOk = h1.clusterSockets === 2 &amp;&amp; h1.localSockets === 1;
    const binhDiscP = waitForEvent(cBinh, 'disconnect', 1200);
    const kicked = await w1.revokeUserSessions('sv_binh');
    let kickReason = 'none';
    try {
      kickReason = await binhDiscP;
    } catch {
      kickReason = 'timeout';
    }
    const revokeOk = kicked &gt;= 1 &amp;&amp; kickReason === 'io server disconnect' &amp;&amp; cBinh.active === false;

    // 5c. Sticky proxy chống HTTP 400 "Session ID unknown" cho polling client
    let rrFails = 0;
    for (let i = 0; i &lt; 4; i += 1) {
      const c = rawClient('http://127.0.0.1:19188', {
        transports: ['polling'],
        reconnection: false,
        timeout: 800,
        auth: { token: signLabToken(USERS.sv_an) },
      });
      clients.push(c);
      try {
        await connectSocket(c, 900);
      } catch {
        rrFails += 1;
      }
      c.disconnect();
    }
    await rrProxy.close();

    const stickyProxy = await startBalancingProxy(19188, [19186, 19187], 'sticky');
    let stickyOkCount = 0;
    try {
      for (let i = 0; i &lt; 4; i += 1) {
        const c = rawClient('http://127.0.0.1:19188', {
          transports: ['polling'],
          reconnection: false,
          timeout: 1200,
          auth: { token: signLabToken(USERS.sv_an) },
          extraHeaders: { 'x-client-ip': &#96;10.0.0.&#36;{i + 1}&#96; },
        });
        clients.push(c);
        try {
          await connectSocket(c, 1200);
          stickyOkCount += 1;
        } catch {
          // fail
        }
        c.disconnect();
      }
    } finally {
      await stickyProxy.close();
    }
    const stickyOk = rrFails &gt; 0 &amp;&amp; stickyOkCount === 4;

    // 5d. Không gắn muộn khi Redis tắt lúc khởi động (degraded=true, giữ fallback Adapter ổn định)
    const wDegraded = await createLabFlowWorker({
      workerId: 'worker-degraded',
      port: 19190,
      dbPath: tmp.dbPath,
      redisUrl: 'redis://127.0.0.1:19198', // cổng không có Redis
      requireRedis: false,
    });
    const hDeg = await wDegraded.getHealthSnapshot();
    await wDegraded.close();
    const fallbackSafeOk = hDeg.degraded === true &amp;&amp; hDeg.adapterName === 'Adapter';

    const pass = crossWorkerOk &amp;&amp; clusterCountOk &amp;&amp; revokeOk &amp;&amp; stickyOk &amp;&amp; fallbackSafeOk;
    return {
      id: 'M5',
      title: 'Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)',
      maxScore: 1.5,
      score: pass ? 1.5 : 0,
      pass,
      line: &#96;adapter=&#36;{h1.adapterName} | crossMsg=&#36;{binhReceived.length} | sockets(local=&#36;{h1.localSockets},cluster=&#36;{h1.clusterSockets}) | revoke=&#36;{revokeOk}(&#36;{kickReason}) | sticky(rrFail=&#36;{rrFails}/4,sticky=&#36;{stickyOkCount}/4) | degradedSafe=&#36;{fallbackSafeOk}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await rrProxy.close().catch(() =&gt; {});
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 6 (Mở rộng — 1.0 đ): Signalling gọi video 1-1 Trợ giảng–Sinh viên + TURN + maxHttpBufferSize
// ===========================================================================
async function testSection6WebRtcSignalling(redisUrl) {
  const tmp = makeTempDb('m6');
  const w1 = await createLabFlowWorker({
    workerId: 'worker-1',
    port: 19186,
    dbPath: tmp.dbPath,
    redisUrl,
    ringTimeoutMs: 280,
  });
  const w2 = await createLabFlowWorker({
    workerId: 'worker-2',
    port: 19187,
    dbPath: tmp.dbPath,
    redisUrl,
    ringTimeoutMs: 280,
  });
  const clients = [];

  try {
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cCuong = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_cuong) });
    const taTab1 = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.ta_minh) });
    const taTab2 = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.ta_minh) });
    clients.push(cAn, cCuong, taTab1, taTab2);

    await Promise.all([connectSocket(cAn), connectSocket(cCuong), connectSocket(taTab1), connectSocket(taTab2)]);
    await delay(50);

    // 6a. Chặn người ngoài phòng lab (Cường không ở A201) gọi trong A201 + báo offline khi gọi người không online (Bình)
    const badAclCall = await cCuong.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-acl',
      labId: 'A201',
      toUserId: 'ta_minh',
      sdp: 'v=0&#92;r&#92;nm=video 9 RTP/SAVPF 96&#92;r&#92;na=rtpmap:96 VP8/90000&#92;r&#92;n',
    });
    const offlineCall = await cAn.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-off',
      labId: 'A201',
      toUserId: 'sv_binh',
      sdp: 'v=0&#92;r&#92;nm=video 9 RTP/SAVPF 96&#92;r&#92;na=rtpmap:96 VP8/90000&#92;r&#92;n',
    });
    const aclAndOfflineOk = badAclCall?.ok === false &amp;&amp; offlineCall?.ok === false &amp;&amp; offlineCall?.reason === 'offline';

    // 6b. Dumb relay SDP nguyên vẹn + đa tab answered-elsewhere + dọn cuộc gọi ma khi tab giữ cuộc gọi sập
    const offerSdp = 'v=0&#92;r&#92;no=- 1001 2 IN IP4 127.0.0.1&#92;r&#92;nm=video 9 RTP/SAVPF 96&#92;r&#92;na=rtpmap:96 VP8/90000&#92;r&#92;n';
    const incoming1P = waitForEvent(taTab1, 'call:incoming', 1000).catch(() =&gt; null);
    const incoming2P = waitForEvent(taTab2, 'call:incoming', 1000).catch(() =&gt; null);

    const offerAck = await cAn.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-live-1',
      labId: 'A201',
      toUserId: 'ta_minh',
      sdp: offerSdp,
    });
    const [inc1, inc2] = await Promise.all([incoming1P, incoming2P]);
    const sampleInc = inc1 || inc2;
    const sdpIntact = Boolean(inc1 &amp;&amp; inc2) &amp;&amp; sha256Short(sampleInc?.sdp || '') === sha256Short(offerSdp);

    const answeredElsewhereP = waitForEvent(taTab2, 'call:answered-elsewhere', 800).then(
      () =&gt; true,
      () =&gt; false
    );
    const anGotAnswerP = waitForEvent(cAn, 'call:answer', 800).then(
      () =&gt; true,
      () =&gt; false
    );
    await taTab1.timeout(1000).emitWithAck('call:answer', {
      callId: 'call-live-1',
      toUserId: 'sv_an',
      sdp: 'v=0&#92;r&#92;na=answer-vp8&#92;r&#92;n',
    });
    await anGotAnswerP;
    const elsewhereOk = await answeredElsewhereP;

    // Tab 1 của TA (đang nói) sập bất ngờ dù Tab 2 vẫn mở -&gt; An phải nhận call:end(peer-disconnected)
    const ghostEndP = waitForEvent(cAn, 'call:end', 1200);
    taTab1.io.opts.reconnection = false;
    taTab1.disconnect();
    let ghostReason = 'none';
    try {
      const ev = await ghostEndP;
      ghostReason = ev?.reason || 'missing';
    } catch {
      ghostReason = 'timeout';
    }
    const ghostCleanupOk = ghostReason === 'peer-disconnected';

    // 6c. Ringing timeout (không ai bắt máy) -&gt; trả no-answer
    const noAnswerP = waitForEvent(cAn, 'call:end', 1200);
    await cAn.timeout(1000).emitWithAck('call:offer', {
      callId: 'call-timeout-1',
      labId: 'A201',
      toUserId: 'ta_minh',
      sdp: offerSdp,
    });
    let timeoutReason = 'none';
    try {
      const ev = await noAnswerP;
      timeoutReason = ev?.reason || 'missing';
    } catch {
      timeoutReason = 'timeout';
    }
    const ringTimeoutOk = timeoutReason === 'no-answer';

    // 6d. Hàng đợi Trickle ICE (FIFO) + TURN HMAC-SHA1 chuẩn coturn + trần maxHttpBufferSize &lt;= 65536
    const appliedIce = [];
    const iceQ = createIceCandidateQueue((c) =&gt; appliedIce.push(c));
    iceQ.push('cand-1');
    iceQ.push('cand-2');
    const queuedBeforeReady = iceQ.size();
    const flushed = iceQ.markRemoteReady();
    iceQ.push('cand-3');
    const iceQueueOk = queuedBeforeReady === 2 &amp;&amp; flushed === 2 &amp;&amp; appliedIce.join(',') === 'cand-1,cand-2,cand-3';

    const fixedNow = 1765000000000;
    const turnGood = generateTurnCredentials('sv_an', DEMO_TURN_SECRET, 600, fixedNow);
    const turnEntry = turnGood.iceServers.find((s) =&gt; s.username);
    const expectedUser = &#96;&#36;{Math.floor(fixedNow / 1000) + 600}:sv_an&#96;;
    const expectedCred = crypto.createHmac('sha1', DEMO_TURN_SECRET).update(expectedUser).digest('base64');
    const turnFallback = generateTurnCredentials('sv_an', '', 600, fixedNow);
    const turnOk =
      turnEntry?.username === expectedUser &amp;&amp;
      turnEntry?.credential === expectedCred &amp;&amp;
      turnFallback.iceServers.every((s) =&gt; !s.credential);

    const bufferCapOk = w1.io.engine.opts.maxHttpBufferSize &lt;= 64 * 1024;

    const pass =
      offerAck?.ok === true &amp;&amp;
      aclAndOfflineOk &amp;&amp;
      sdpIntact &amp;&amp;
      elsewhereOk &amp;&amp;
      ghostCleanupOk &amp;&amp;
      ringTimeoutOk &amp;&amp;
      iceQueueOk &amp;&amp;
      turnOk &amp;&amp;
      bufferCapOk;

    return {
      id: 'M6',
      title: 'WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)',
      maxScore: 1.0,
      score: pass ? 1.0 : 0,
      pass,
      line: &#96;aclOff=&#36;{aclAndOfflineOk} | sdpIntact=&#36;{sdpIntact} | multiTab=&#36;{elsewhereOk} | ghost=&#36;{ghostReason} | ringTimeout=&#36;{timeoutReason} | iceQ=&#36;{iceQueueOk} | turn=&#36;{turnOk} | maxBuf=&#36;{w1.io.engine.opts.maxHttpBufferSize}&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// MỤC 7 (Mở rộng — 1.0 đ): Trang chẩn đoán /diagnostics &amp; /health/socket + Chọn kênh kiến trúc
// ===========================================================================
async function testSection7DiagnosticsAndArch(redisUrl) {
  const tmp = makeTempDb('m7');
  const w1 = await createLabFlowWorker({ workerId: 'worker-1', port: 19186, dbPath: tmp.dbPath, redisUrl });
  const w2 = await createLabFlowWorker({ workerId: 'worker-2', port: 19187, dbPath: tmp.dbPath, redisUrl });
  const clients = [];

  try {
    const cAn = createLabFlowClient('http://127.0.0.1:19186', { getToken: () =&gt; signLabToken(USERS.sv_an) });
    const cBinh = createLabFlowClient('http://127.0.0.1:19187', { getToken: () =&gt; signLabToken(USERS.sv_binh) });
    clients.push(cAn, cBinh);
    await Promise.all([connectSocket(cAn), connectSocket(cBinh)]);
    await delay(50);

    // 7a. Không có x-admin-token -&gt; 401; có đúng token -&gt; 200, KHÔNG lộ secret, đủ trường chẩn đoán
    const unauthHealth = await httpGet(19186, '/health/socket');
    const unauthDiag = await httpGet(19186, '/diagnostics');
    const authHeaders = { 'x-admin-token': DEMO_ADMIN_TOKEN };
    const authHealth = await httpGet(19186, '/health/socket', authHeaders);
    const authDiag = await httpGet(19186, '/diagnostics', authHeaders);

    let healthJson = null;
    try {
      healthJson = JSON.parse(authHealth.body);
    } catch {
      healthJson = null;
    }

    const noSecretLeak =
      !authHealth.body.includes(DEMO_TOKEN_SECRET) &amp;&amp;
      !authHealth.body.includes(DEMO_ADMIN_TOKEN) &amp;&amp;
      !authDiag.body.includes(DEMO_TOKEN_SECRET) &amp;&amp;
      !authDiag.body.includes(DEMO_ADMIN_TOKEN);

    const authGuardOk = unauthHealth.status === 401 &amp;&amp; unauthDiag.status === 401 &amp;&amp; authHealth.status === 200 &amp;&amp; authDiag.status === 200;
    const healthFieldsOk =
      healthJson?.workerId === 'worker-1' &amp;&amp;
      healthJson?.adapterName === 'RedisAdapter' &amp;&amp;
      healthJson?.localSockets === 1 &amp;&amp;
      healthJson?.clusterSockets === 2 &amp;&amp;
      typeof healthJson?.metrics?.inMessages === 'number';

    const diagHtmlOk =
      authDiag.body.includes('LabFlow Live Room') &amp;&amp;
      authDiag.body.includes('RedisAdapter') &amp;&amp;
      authDiag.body.includes('Q1') &amp;&amp;
      authDiag.body.includes('Q4');

    // 7b. Kiểm ma trận chọn kênh kiến trúc (Chương 6, 8, 9, 11)
    const archChecks = [
      decideRealtimeChannel({ kind: 'lab-chat-room' }) === 'socket-io',
      decideRealtimeChannel({ kind: 'collaborative-lab-report' }) === 'yjs-crdt',
      decideRealtimeChannel({ kind: 'esp32-sensor-telemetry' }) === 'raw-ws-bridge',
      decideRealtimeChannel({ kind: 'equipment-deposit-payment' }) === 'http-hybrid',
    ];
    const archOk = archChecks.every(Boolean);

    const pass = authGuardOk &amp;&amp; noSecretLeak &amp;&amp; healthFieldsOk &amp;&amp; diagHtmlOk &amp;&amp; archOk;
    return {
      id: 'M7',
      title: 'Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)',
      maxScore: 1.0,
      score: pass ? 1.0 : 0,
      pass,
      line: &#96;auth401=&#36;{unauthHealth.status}/&#36;{unauthDiag.status} | ok200=&#36;{authHealth.status}/&#36;{authDiag.status} | noSecretLeak=&#36;{noSecretLeak} | fields=&#36;{healthFieldsOk} | html=&#36;{diagHtmlOk} | arch=&#36;{archChecks.filter(Boolean).length}/4&#96;,
    };
  } finally {
    for (const c of clients) c.disconnect();
    await w1.close();
    await w2.close();
    tmp.cleanup();
  }
}

// ===========================================================================
// Chế độ PROBE: kiểm tra HTTP handshake Engine.IO + /health/socket + /diagnostics
// ===========================================================================
async function runHttpProbe() {
  const tmp = makeTempDb('probe');
  const redis = await batRedisTam(19185);
  const redisUrl = &#96;redis://127.0.0.1:&#36;{redis.port}&#96;;
  const worker = await createLabFlowWorker({ workerId: 'worker-probe', port: 19191, dbPath: tmp.dbPath, redisUrl });
  try {
    const hs = await httpGet(19191, '/socket.io/?EIO=4&amp;transport=polling');
    const normalizedHs = hs.body.replace(/"sid":"[^"]+"/, '"sid":"&lt;EIO_SID&gt;"');
    const h401 = await httpGet(19191, '/health/socket');
    const h200 = await httpGet(19191, '/health/socket', { 'x-admin-token': DEMO_ADMIN_TOKEN });
    const d200 = await httpGet(19191, '/diagnostics', { 'x-admin-token': DEMO_ADMIN_TOKEN });

    console.log('=== PROBE CHAN DOAN LABFLOW LIVE ROOM (PORT 19191) ===');
    console.log(&#96;[1] GET /socket.io/?EIO=4&amp;transport=polling -&gt; HTTP &#36;{hs.status}&#96;);
    console.log(&#96;    body=&#36;{normalizedHs}&#96;);
    console.log(&#96;[2] GET /health/socket (khong token)        -&gt; HTTP &#36;{h401.status}&#96;);
    console.log(&#96;[3] GET /health/socket (x-admin-token)      -&gt; HTTP &#36;{h200.status}&#96;);
    console.log(&#96;    body=&#36;{h200.body}&#96;);
    console.log(&#96;[4] GET /diagnostics (x-admin-token)        -&gt; HTTP &#36;{d200.status} | bytes=&#36;{Buffer.byteLength(d200.body)} | hasQ1Q4=&#36;{d200.body.includes('Q1') &amp;&amp; d200.body.includes('Q4')}&#96;);
  } finally {
    await worker.close();
    await redis.tat();
    tmp.cleanup();
  }
}

async function main() {
  const mode = process.argv[2] || 'full';
  if (mode === 'probe') {
    await runHttpProbe();
    return;
  }

  const results = [];
  console.log(&#96;=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: &#36;{mode.toUpperCase()}) ===&#96;);

  const safeRun = async (id, title, maxScore, fn) =&gt; {
    try {
      return await fn();
    } catch (err) {
      return {
        id,
        title,
        maxScore,
        score: 0,
        pass: false,
        line: &#96;ERROR: &#36;{err?.message || String(err)}&#96;,
      };
    }
  };

  results.push(await safeRun('M1', 'Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)', 1.5, () =&gt; testSection1AuthAndTransport()));
  results.push(await safeRun('M2', 'Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)', 1.5, () =&gt; testSection2RoomsAndAcl()));
  results.push(await safeRun('M3', 'Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)', 2.0, () =&gt; testSection3AckDedupeBackfill()));

  if (mode === 'full' || mode === 'all' || mode === 'diagnose') {
    const redis = await batRedisTam(19185);
    const redisUrl = &#96;redis://127.0.0.1:&#36;{redis.port}&#96;;
    const { default: Redis } = await import('ioredis');
    const cleaner = new Redis(redisUrl);
    try {
      await cleaner.flushdb();
      results.push(await safeRun('M4', 'Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)', 1.5, () =&gt; testSection4Presence(redisUrl)));
      await cleaner.flushdb();
      results.push(await safeRun('M5', 'Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)', 1.5, () =&gt; testSection5ClusterAndSticky(redisUrl)));
      await cleaner.flushdb();
      results.push(await safeRun('M6', 'WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)', 1.0, () =&gt; testSection6WebRtcSignalling(redisUrl)));
      await cleaner.flushdb();
      results.push(await safeRun('M7', 'Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)', 1.0, () =&gt; testSection7DiagnosticsAndArch(redisUrl)));
    } finally {
      cleaner.disconnect();
      await redis.tat();
    }
  }

  let totalScore = 0;
  let maxTotal = 0;
  let passCount = 0;
  for (const r of results) {
    totalScore += r.score;
    maxTotal += r.maxScore;
    if (r.pass) passCount += 1;
    console.log(&#96;[&#36;{r.id}] &#36;{r.pass ? 'PASS' : 'FAIL'} (&#36;{r.score.toFixed(1)}/&#36;{r.maxScore.toFixed(1)}) — &#36;{r.title}&#96;);
    console.log(&#96;     &#36;{r.line}&#96;);
  }

  const allPass = passCount === results.length;
  console.log(&#96;=== TONG KET (&#36;{mode.toUpperCase()}): &#36;{passCount}/&#36;{results.length} muc PASS | Diem tu dong: &#36;{totalScore.toFixed(1)}/&#36;{maxTotal.toFixed(1)} ===&#96;);
  process.exit(allPass ? 0 : 1);
}

main().catch((err) =&gt; {
  console.error('LOI KHONG MONG DOI:', err);
  process.exit(1);
});</code></pre>
</details>

<p><strong>2. Tệp bài làm 1/2 — <code>chay/io-du-an-cuoi-khoa/khoi-dau/labflow-live-room.mjs</code>:</strong> Chép nguyên văn rồi hoàn thiện <code>TODO 1</code>–<code>TODO 3a</code> (Thể thức PE) và <code>TODO 4</code>–<code>TODO 7</code> (Bản mở rộng):</p>
<pre><code class="language-javascript">// chay/io-du-an-cuoi-khoa/khoi-dau/labflow-live-room.mjs
// KHUNG KHỞI ĐẦU — Dự án cuối khoá: LabFlow Live Room
// Tệp này cố ý chứa 7 nhóm lỗi điển hình từ bản dựng vội của đội dự án.
// Nhiệm vụ của bạn: sửa từng phần (PE 3 giờ làm Mục 1–3; Bản mở rộng làm đủ Mục 1–7)
// cho tới khi &#96;node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe&#96; (và &#96;full&#96;) báo PASS.
import crypto from 'node:crypto';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { Server } from 'socket.io';
import {
  DEMO_ADMIN_TOKEN,
  DEMO_TOKEN_SECRET,
  DEMO_TURN_SECRET,
  LABS,
  USERS,
  canAccessLab,
  getUserLabs,
  verifyLabToken,
} from './du-lieu-mau.mjs';

// ---------------------------------------------------------------------------
// MỤC 1 (Chương 1, 2, 10): Trích xuất token an toàn (3 nguồn, cấm query string)
// ---------------------------------------------------------------------------
export function extractAuthToken(handshake) {
  // TODO 1: Sửa lỗi bảo mật &amp; bổ sung đủ 3 nguồn theo đúng thứ tự ưu tiên:
  //   1) Cookie &#96;lf_token=...&#96;
  //   2) Header &#96;Authorization: Bearer &lt;token&gt;&#96;
  //   3) &#96;handshake.auth.token&#96;
  // QUAN TRỌNG: TUYỆT ĐỐI không đọc token từ URL query string (?token=...).
  return handshake?.query?.token || null;
}

// ---------------------------------------------------------------------------
// MỤC 2 (Chương 3, 10): Tạo tên room an toàn (chống room:undefined)
// ---------------------------------------------------------------------------
export function buildRoomName(prefix, id) {
  // TODO 2: Chặn undefined, null, chuỗi rỗng, NaN hoặc id không hợp lệ bằng cách ném Error.
  return &#96;&#36;{prefix}:&#36;{id}&#96;;
}

// ---------------------------------------------------------------------------
// MỤC 5 (Chương 2, 10): Chọn worker sticky cho proxy cân bằng tải
// ---------------------------------------------------------------------------
export function createStickyBalancer(targets, mode = 'round-robin') {
  let rr = 0;
  // TODO 5b: Hỗ trợ chế độ sticky tránh HTTP 400 "Session ID unknown" cho client polling.
  // Khi mode === 'sticky', mọi request cùng sid (hoặc cùng IP khi chưa có sid) phải về đúng một worker.
  return function pickTarget(req) {
    const picked = targets[rr % targets.length];
    rr += 1;
    return picked;
  };
}

// ---------------------------------------------------------------------------
// MỤC 6 (Chương 7): Sinh khoá TURN ngắn hạn chuẩn coturn (use-auth-secret)
// ---------------------------------------------------------------------------
export function generateTurnCredentials(userId, secret = DEMO_TURN_SECRET, ttlSec = 600, nowMs = Date.now()) {
  // TODO 6b: Sửa lỗi định dạng username/TTL và bỏ mật khẩu tĩnh khi thiếu secret.
  // Khi secret trống, chỉ trả về danh sách STUN (không phát sinh credential tĩnh).
  if (!secret) {
    return {
      iceServers: [
        { urls: 'stun:stun.labflow.local:3478' },
        { urls: 'turn:turn.labflow.local:3478', username: 'dev', credential: 'static-dev-password' },
      ],
    };
  }
  return {
    iceServers: [
      { urls: 'stun:stun.labflow.local:3478' },
      {
        urls: ['turn:turn.labflow.local:3478?transport=udp', 'turn:turn.labflow.local:3478?transport=tcp'],
        username: &#96;&#36;{userId}-&#36;{nowMs}&#96;,
        credential: crypto.createHash('md5').update(&#96;&#36;{userId}:&#36;{secret}&#96;).digest('hex'),
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// MỤC 7 (Chương 6, 8, 9, 11): Chọn kênh realtime đúng cho từng tính năng
// ---------------------------------------------------------------------------
export function decideRealtimeChannel(feature) {
  // TODO 7b: &#96;feature&#96; là object &#96;{ kind: string }&#96; với 4 giá trị kiểm thử:
  //   - 'lab-chat-room'             -&gt; 'socket-io'
  //   - 'collaborative-lab-report'  -&gt; 'yjs-crdt'      (soạn thảo cộng tác, KHÔNG dùng event Socket.IO)
  //   - 'esp32-sensor-telemetry'    -&gt; 'raw-ws-bridge' (vi điều khiển tài nguyên thấp, KHÔNG dùng Socket.IO trực tiếp)
  //   - 'equipment-deposit-payment' -&gt; 'http-hybrid'   (thanh toán cần idempotency, KHÔNG gửi qua emit trần)
  // Đọc an toàn cả object lẫn string:
  //   const kind = (typeof feature === 'string' ? feature : String(feature?.kind || '')).toLowerCase();
  return 'socket-io';
}

// ---------------------------------------------------------------------------
// Kho lưu tin nhắn SQLite dùng chung giữa các worker
// ---------------------------------------------------------------------------
export function createMessageStore(dbPath) {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 3000;');
  // TODO 3a: Thêm ràng buộc chống trùng theo message_id để retry không bao giờ chèn 2 dòng.
  db.exec(&#96;
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT NOT NULL,
      lab_id TEXT NOT NULL,
      seq INTEGER NOT NULL,
      sender_id TEXT NOT NULL,
      text TEXT NOT NULL
    );
  &#96;);

  const insertStmt = db.prepare(&#96;
    INSERT INTO messages (message_id, lab_id, seq, sender_id, text)
    VALUES (?, ?, ?, ?, ?)
  &#96;);
  const selectByIdStmt = db.prepare(&#96;
    SELECT message_id AS messageId, lab_id AS labId, seq, sender_id AS senderId, text
    FROM messages WHERE message_id = ?
  &#96;);
  const backfillStmt = db.prepare(&#96;
    SELECT message_id AS messageId, lab_id AS labId, seq, sender_id AS senderId, text
    FROM messages WHERE lab_id = ? AND seq &gt; ? ORDER BY seq ASC LIMIT ?
  &#96;);
  const countRoomStmt = db.prepare(&#96;SELECT COUNT(*) AS cnt FROM messages WHERE lab_id = ?&#96;);
  const maxSeqStmt = db.prepare(&#96;SELECT COALESCE(MAX(seq), 0) AS maxSeq FROM messages WHERE lab_id = ?&#96;);

  return {
    saveMessage({ messageId, labId, seq, senderId, text }) {
      // TODO 3a: Sửa thành ghi nguyên tử + khử trùng; trả về { duplicate: boolean, row }.
      insertStmt.run(messageId, labId, seq, senderId, text);
      return { duplicate: false, row: { messageId, labId, seq, senderId, text } };
    },
    getByMessageId(messageId) {
      return selectByIdStmt.get(messageId) || null;
    },
    getBackfill(labId, afterSeq = 0, limit = 50) {
      return backfillStmt.all(labId, afterSeq, limit);
    },
    countInLab(labId) {
      return Number(countRoomStmt.get(labId)?.cnt || 0);
    },
    nextLocalSeq(labId) {
      return Number(maxSeqStmt.get(labId)?.maxSeq || 0) + 1;
    },
    close() {
      db.close();
    },
  };
}

// ---------------------------------------------------------------------------
// Máy chủ chính LabFlow Live Room (1 worker)
// ---------------------------------------------------------------------------
export async function createLabFlowWorker(options = {}) {
  const {
    workerId = 'worker-1',
    port = 19186,
    dbPath = ':memory:',
    redisUrl = null,
    requireRedis = false,
    tokenSecret = DEMO_TOKEN_SECRET,
    adminToken = DEMO_ADMIN_TOKEN,
    turnSecret = DEMO_TURN_SECRET,
    presenceDebounceMs = 250,
    ringTimeoutMs = 300,
    pingInterval = 25000,
    pingTimeout = 20000,
    maxHttpBufferSize = 1e6, // TODO 6c: Đặt trần an toàn nhỏ hơn (vd 64 KB) để chặn lạm dụng đẩy media/payload lớn qua Socket.IO
    simulateDropAckOnce = false,
  } = options;

  const store = createMessageStore(dbPath);
  const metrics = {
    inMessages: 0,
    outMessages: 0,
    authRejected: 0,
    duplicateBlocked: 0,
    presenceBroadcasts: 0,
    callsActive: 0,
  };

  let droppedAckOnce = false;
  // TODO 5 &amp; 7: Đừng gán cứng adapterName; đọc động io.of('/').adapter.constructor.name trong buildHealthSnapshot()
  let adapterName = 'Adapter';
  let degraded = false;

  // Trạng thái cục bộ hỏng của khung khởi đầu (không chia sẻ qua Redis giữa các worker)
  const localOnlineUsers = new Set();
  const activeCalls = new Map();

  // HTTP server cho /health/socket, /diagnostics, /api/ice-servers
  const httpServer = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url || '/', &#96;http://127.0.0.1:&#36;{port}&#96;);

    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/ice-servers') {
      const userId = url.searchParams.get('userId') || 'anonymous';
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(generateTurnCredentials(userId, turnSecret)));
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/health/socket') {
      // TODO 5 &amp; 7a: Bảo vệ bằng x-admin-token, KHÔNG trả tokenSecret/adminToken,
      // và dùng chung một hàm buildHealthSnapshot() (đọc động io.of('/').adapter.constructor.name
      // và (await io.fetchSockets()).length) cho cả GET /health/socket lẫn worker.getHealthSnapshot().
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: true,
          workerId,
          adapterName,
          degraded,
          tokenSecret, // LỖI LIỆT CẤY SẴN: lộ khoá bí mật ra endpoint chẩn đoán!
          localSockets: io.sockets.sockets.size,
          clusterSockets: io.sockets.sockets.size,
          metrics,
        })
      );
      return;
    }

    if (req.method === 'GET' &amp;&amp; url.pathname === '/diagnostics') {
      // TODO 7a: Bảo vệ bằng x-admin-token và trả trang HTML chẩn đoán có đủ thông tin worker, adapter, phòng lab &amp; cây Q1-Q4.
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(&#96;&lt;html&gt;&lt;body&gt;&lt;h1&gt;Diagnostics&lt;/h1&gt;&lt;pre&gt;secret=&#36;{tokenSecret}&lt;/pre&gt;&lt;/body&gt;&lt;/html&gt;&#96;);
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'NOT_FOUND' }));
  });

  const io = new Server(httpServer, {
    pingInterval,
    pingTimeout,
    maxHttpBufferSize,
  });

  // TODO 5a: Gắn @socket.io/redis-adapter TRƯỚC khi httpServer.listen() khi có redisUrl.
  // Nhớ tạo 2 client pub/sub tách biệt, gắn handler 'error' cho cả hai,
  // và TUYỆT ĐỐI không gắn muộn sau khi worker đã mở cổng nếu Redis chết lúc khởi động.

  // MỤC 1: Middleware xác thực
  io.use((socket, next) =&gt; {
    // TODO 1: Dùng extractAuthToken(socket.handshake) + verifyLabToken trong try/catch,
    // gán socket.data.user = { userId, role }, tăng metrics.authRejected khi lỗi, luôn gọi next().
    const token = extractAuthToken(socket.handshake);
    if (!token) {
      metrics.authRejected += 1;
      return next(new Error('AUTH_MISSING'));
    }
    const user = verifyLabToken(token, tokenSecret); // Lỗi cấy sẵn: không bọc try/catch
    socket.data.user = user;
    next();
  });

  io.on('connection', async (socket) =&gt; {
    const { userId, role } = socket.data.user;

    // Lỗi cấy sẵn Mục 1: await trước khi gắn socket.on dễ làm rơi sự kiện gửi sớm
    await new Promise((r) =&gt; setTimeout(r, 20));

    // TODO 2: Tự join phòng cá nhân user:&lt;userId&gt; và các phòng lab hợp lệ của user (Pattern 1 — Chương 1.5).
    socket.join(&#96;user:&#36;{userId}&#96;);

    // TODO 4: Thay sự kiện presence O(N²) dưới đây bằng đếm tham chiếu đa tab + debounce + emitPresenceToAudience.
    localOnlineUsers.add(userId);
    metrics.presenceBroadcasts += io.sockets.sockets.size;
    io.emit('presence:update', { userId, status: 'online' });

    // MỤC 2: Join / Leave phòng lab có kiểm quyền
    socket.on('room:join', (payload, ack) =&gt; {
      const labId = payload?.labId;
      // TODO 2: Chặn labId không hợp lệ &amp; kiểm canAccessLab(userId, labId) trước khi join.
      socket.join(buildRoomName('lab', labId));
      if (typeof ack === 'function') ack({ ok: true, room: buildRoomName('lab', labId) });
    });

    socket.on('room:leave', (payload, ack) =&gt; {
      const labId = payload?.labId;
      socket.leave(buildRoomName('lab', labId));
      if (typeof ack === 'function') ack({ ok: true });
    });

    // MỤC 3: Gửi tin nhắn có ack + khử trùng + thứ tự seq
    socket.on('chat:send', async (payload, ack) =&gt; {
      metrics.inMessages += 1;
      const { messageId, labId, text } = payload || {};
      // TODO 2 &amp; 3: Kiểm quyền phòng, validate messageId &amp; text, cấp seq toàn cụm (Redis INCR nếu có Redis),
      // lưu không trùng, phát 'chat:message' tới phòng lab:&lt;labId&gt; đúng 1 lần, và luôn gọi ack (trừ nhánh test rớt ack đầu).
      const seq = store.nextLocalSeq(labId);
      const { row } = store.saveMessage({ messageId, labId, seq, senderId: userId, text });
      metrics.outMessages += 1;
      io.to(buildRoomName('lab', labId)).emit('chat:message', row);
      if (simulateDropAckOnce &amp;&amp; !droppedAckOnce) {
        droppedAckOnce = true;
        return; // cố ý không gọi ack lần đầu để kiểm thử retry
      }
      if (typeof ack === 'function') ack({ ok: true, duplicate: false, ...row });
    });

    // MỤC 3: Bù tin bị lỡ sau reconnect
    socket.on('room:backfill', (payload, ack) =&gt; {
      // TODO 3: Kiểm quyền phòng rồi trả về các tin có seq &gt; afterSeq.
      if (typeof ack === 'function') ack({ ok: false, error: 'NOT_IMPLEMENTED', messages: [] });
    });

    // MỤC 6: Báo hiệu gọi video 1-1 giữa trợ giảng và sinh viên
    socket.on('call:offer', async (payload, ack) =&gt; {
      const { callId, labId, toUserId, sdp } = payload || {};
      // TODO 6a: Kiểm quyền phòng lab cho cả 2 phía, kiểm offline/busy, giữ NGUYÊN sdp (không sửa!),
      // cài timeout đổ chuông ringTimeoutMs và quản lý đa tab + cuộc gọi ma khi disconnect.
      const mungedSdp = String(sdp || '').replace('VP8', 'H264'); // Lỗi cấy sẵn: sửa SDP!
      activeCalls.set(callId, { callId, labId, fromUserId: userId, toUserId, state: 'ringing' });
      metrics.callsActive = activeCalls.size;
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:incoming', { callId, labId, fromUserId: userId, sdp: mungedSdp });
      if (typeof ack === 'function') ack({ ok: true, callId });
    });

    socket.on('call:answer', (payload, ack) =&gt; {
      const { callId, toUserId, sdp } = payload || {};
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:answer', { callId, fromUserId: userId, sdp });
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('call:ice', (payload) =&gt; {
      const { callId, toUserId, candidate } = payload || {};
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:ice', { callId, fromUserId: userId, candidate });
    });

    socket.on('call:end', (payload, ack) =&gt; {
      const { callId, toUserId, reason = 'hangup' } = payload || {};
      activeCalls.delete(callId);
      metrics.callsActive = activeCalls.size;
      if (toUserId) io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:end', { callId, reason });
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('disconnect', () =&gt; {
      // Lỗi cấy sẵn Mục 4: phát offline ngay lập tức cho mọi người mà không đếm tab hay debounce!
      localOnlineUsers.delete(userId);
      metrics.presenceBroadcasts += io.sockets.sockets.size;
      io.emit('presence:update', { userId, status: 'offline' });
    });

    socket.emit('session:ready', {
      workerId,
      userId,
      role,
      labs: getUserLabs(userId),
    });
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.once('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    workerId,
    port,
    io,
    httpServer,
    store,
    metrics,
    // TODO 5 &amp; 7: Dùng chung một hàm buildHealthSnapshot() đọc động
    //   adapterName: io.of('/').adapter.constructor.name
    //   clusterSockets: (await io.fetchSockets()).length
    // cho cả getHealthSnapshot() (M5 kiểm trực tiếp hàm này) lẫn GET /health/socket (M7).
    getHealthSnapshot: async () =&gt; ({
      workerId,
      adapterName,
      degraded,
      localSockets: io.sockets.sockets.size,
      clusterSockets: io.sockets.sockets.size,
    }),
    // TODO 5c: Thu hồi mọi phiên của một user xuyên toàn cụm bằng Adapter API
    async revokeUserSessions(targetUserId) {
      return 0;
    },
    async close() {
      // TODO 5d: Đóng io, httpServer, Redis clients và SQLite gọn gàng (graceful shutdown).
      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      httpServer.closeAllConnections?.();
      store.close();
    },
  };
}</code></pre>

<p><strong>3. Tệp bài làm 2/2 — <code>chay/io-du-an-cuoi-khoa/khoi-dau/client-sdk.mjs</code>:</strong> Chép nguyên văn rồi hoàn thiện <code>TODO 1b</code>, <code>1c</code>, <code>3b</code>, <code>3c</code> (Thể thức PE) và <code>TODO 6c</code> (Bản mở rộng):</p>
<pre><code class="language-javascript">// chay/io-du-an-cuoi-khoa/khoi-dau/client-sdk.mjs
// KHUNG KHỞI ĐẦU — Client SDK cho LabFlow Live Room (chạy trong Node với socket.io-client 4.8.3)
import crypto from 'node:crypto';
import { io as createClient } from 'socket.io-client';

/**
 * TODO 1b: Xây dựng tuỳ chọn kết nối resilient:
 * - Gửi token qua auth dạng hàm (để tự lấy token mới nhất khi reconnect)
 * - Không truyền token qua URL query
 * - Cho phép lùi về polling nếu proxy chặn WebSocket Upgrade
 */
export function createLabFlowClient(url, { getToken, extraHeaders, transports = ['websocket', 'polling'] } = {}) {
  return createClient(url, {
    transports,
    query: { token: typeof getToken === 'function' ? getToken() : '' }, // Lỗi cấy sẵn: đưa token vào query string
    extraHeaders,
    reconnection: true,
    reconnectionDelay: 60,
    reconnectionDelayMax: 150,
    timeout: 1500,
  });
}

/**
 * TODO 1c: Phân biệt lỗi xác thực (nên logout / dừng nối lại) với lỗi mạng (giữ phiên chờ nối lại).
 */
export function classifyConnectError(err, socketActive) {
  return { isAuthError: true, shouldLogout: true }; // Lỗi cấy sẵn: lỗi mạng cũng gọi logout!
}

/**
 * TODO 3b: Gửi tin nhắn có ack + timeout + retry nhưng GIỮ NGUYÊN 1 messageId xuyên suốt các lần thử.
 */
export async function sendMessageReliable(socket, { labId, text }, { timeoutMs = 250, maxAttempts = 3 } = {}) {
  let lastError = null;
  for (let attempt = 1; attempt &lt;= maxAttempts; attempt += 1) {
    // Lỗi cấy sẵn: tạo messageId MỚI ở mỗi vòng retry -&gt; gây trùng tin!
    const messageId = crypto.randomUUID();
    try {
      const ack = await socket.timeout(timeoutMs).emitWithAck('chat:send', { messageId, labId, text });
      return { ...ack, attempts: attempt, messageId };
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('SEND_FAILED');
}

/**
 * TODO 3c: Gộp tin nhắn từ realtime và room:backfill mà không bị trùng và luôn đúng thứ tự seq tăng dần.
 */
export function mergeLabMessages(existing, incoming) {
  return [...existing, ...incoming]; // Lỗi cấy sẵn: không khử trùng theo messageId và không sắp theo seq
}

/**
 * TODO 6c: Hàng đợi Trickle ICE giữ ứng viên đến sớm trước khi có remoteDescription rồi xả theo FIFO.
 */
export function createIceCandidateQueue(onApply) {
  let hasRemote = false;
  return {
    push(candidate) {
      // Lỗi cấy sẵn: vứt bỏ ứng viên đến sớm khi chưa có remoteDescription!
      if (hasRemote) onApply(candidate);
    },
    markRemoteReady() {
      hasRemote = true;
      return 0;
    },
    size() {
      return 0;
    },
  };
}</code></pre>

<h3>🗺 Các mốc làm</h3>
<p>Đi lần lượt qua sáu mốc theo đúng thứ tự. Hoàn thiện sạch Mốc 1–3 trước khi bước sang cụm Redis và WebRTC để mỗi tầng đều có nền kiểm thử chắc chắn.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Mốc 1</span><span class="lz-t">Đo hiện trạng &amp; Auth (M1)</span><span class="lz-d">Thi PE chạy <code>kiem-thu.mjs pe</code> ghi nhận <code>0/3 PASS</code> (không cần Redis); Bản mở rộng kiểm thêm <code>redis-server --version</code> và chạy <code>full</code> (<code>0/7 PASS</code>). Vá xác thực 3 nguồn, bỏ query token, bọc <code>io.use()</code>, sửa fallback sau proxy &amp; đổi token động khi reconnect.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 2</span><span class="lz-t">Phòng chat &amp; ACL (M2)</span><span class="lz-d">Chặn room không hợp lệ trong <code>buildRoomName</code>, đăng ký listener đồng bộ, tự join phòng bền và chặn <code>sv_cuong</code> khỏi <code>A201</code>.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 3</span><span class="lz-t">Chat tin cậy — Mốc qua PE (M3)</span><span class="lz-d">Thêm khử trùng SQLite, thứ tự <code>seq</code>, retry 1 UUID và <code>room:backfill</code>. Chạy xanh <code>kiem-thu.mjs pe</code> (3/3 PASS).</span></div>
<div class="lz-step"><span class="lz-k">Mốc 4</span><span class="lz-t">Presence &amp; Cụm 2 worker (M4–M5)</span><span class="lz-d">Đưa presence đa tab + debounce lên Redis và phát theo phòng; gắn Redis adapter trước <code>listen()</code>, cài sticky proxy, Adapter API và tắt tử tế.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 5</span><span class="lz-t">Báo hiệu WebRTC (M6)</span><span class="lz-d">Gỡ đoạn sửa SDP, lưu trạng thái cuộc gọi trên Redis, xử lý offline/busy/timeout/đa tab/cuộc gọi ma, thêm hàng đợi ICE FIFO, TURN HMAC-SHA1 và trần 64 KB.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 6</span><span class="lz-t">Chẩn đoán &amp; Bảo vệ (M7)</span><span class="lz-d">Khoá <code>/diagnostics</code> &amp; <code>/health/socket</code> (xoá rò rỉ secret), hoàn thiện bộ chọn kênh, chạy xanh <code>full</code> + <code>probe</code> và luyện 10 câu bảo vệ.</span></div>
</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chốt kiểm Lõi PE (M1 + M2 + M3 = 5,0 điểm)</div><div class="lz-nsub">Chạy 1 worker + SQLite. Chứng minh bạn làm được xác thực an toàn, cách ly phòng lab và chat không mất/không trùng tin khi rớt mạng trong 3 giờ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt kiểm Scale &amp; Presence (M4 + M5 = 3,0 điểm)</div><div class="lz-nsub">2 worker + Redis cục bộ + sticky proxy. Chứng minh phát tin xuyên worker, presence không nháy, thu hồi phiên qua Adapter API và fallback khởi động an toàn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chốt kiểm Vận hành &amp; Kiến trúc (M6 + M7 = 2,0 điểm)</div><div class="lz-nsub">Báo hiệu gọi video 1–1 với Trợ giảng, khoá TURN ngắn hạn, trần 64 KB, trang <code>/diagnostics</code> chỉ cho admin và ranh giới Q1–Q4 + đa kênh realtime.</div></div></div>
</div>

<h3>🧪 Kiểm thử nghiệm thu</h3>
<p>Không sửa <code>kiem-thu.mjs</code>. Chạy lần lượt các lệnh dưới đây từ thư mục gốc workspace ở từng chặng để tự chấm điểm chính xác.</p>
<pre><code class="language-bash"># Bước 0a — Đo baseline Thể thức A (thi PE 3 giờ, M1–M3, KHÔNG cần Redis; mong đợi 0/3 PASS | 0.0/5.0):
node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe

# Bước 0b — Đo baseline Thể thức B (Bản mở rộng M1–M7; kiểm redis-server trước, mong đợi 0/7 PASS | 0.0/10.0):
redis-server --version
node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs full

# Bước 1 — Nghiệm thu Thể thức A (chốt kiểm PE 3 giờ: mong đợi 3/3 PASS | 5.0/5.0):
node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs pe

# Bước 2 — Nghiệm thu Thể thức B (bản mở rộng đầy đủ có Redis tạm: mong đợi 7/7 PASS | 10.0/10.0):
node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs full

# Bước 3 — Kiểm tra bắt tay HTTP Engine.IO &amp; trang chẩn đoán /diagnostics (Thể thức B):
node chay/io-du-an-cuoi-khoa/khoi-dau/kiem-thu.mjs probe</code></pre>

<p><strong>Output mong đợi 1a — Baseline Thể thức A chưa sửa (<code>pe</code>, không cần Redis, <code>0/3 PASS</code>):</strong></p>
<div class="out">=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: PE) ===
[M1] FAIL (0.0/1.5) — Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)
     extract3=false | sources(cookie=false,bearer=false,auth=false) | reject(query=false,exp=true,bad=true) | proxyFallback=false(none) | authRefresh=false | errClassify=false
[M2] FAIL (0.0/1.5) — Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)
     roomGuard=0/6 | cuongBlocked(join=false,send=false) | delivery(binh=1,cuong=1) | syncHandler=false
[M3] FAIL (0.0/2.0) — Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)
     ERROR: operation has timed out
=== TONG KET (PE): 0/3 muc PASS | Diem tu dong: 0.0/5.0 ===</div>

<p><strong>Output mong đợi 1b — Baseline Thể thức B chưa sửa (<code>full</code>, cần <code>redis-server</code>, <code>0/7 PASS</code>):</strong> Mỗi dòng chỉ rõ lỗi thật cần vá (chú ý <code>authRefresh=false</code>, <code>cuongSawAn=2</code>, <code>delivery(binh=1,cuong=1)</code>, <code>noSecretLeak=false</code>, <code>adapter=Adapter</code>, <code>maxBuf=1000000</code>):</p>
<div class="out">=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: FULL) ===
[M1] FAIL (0.0/1.5) — Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)
     extract3=false | sources(cookie=false,bearer=false,auth=false) | reject(query=false,exp=true,bad=true) | proxyFallback=false(none) | authRefresh=false | errClassify=false
[M2] FAIL (0.0/1.5) — Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)
     roomGuard=0/6 | cuongBlocked(join=false,send=false) | delivery(binh=1,cuong=1) | syncHandler=false
[M3] FAIL (0.0/2.0) — Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)
     ERROR: operation has timed out
[M4] FAIL (0.0/1.5) — Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)
     binhSawAn=[online,offline] | cuongSawAn=2 | multiTab=false | debounce=false
[M5] FAIL (0.0/1.5) — Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)
     adapter=Adapter | crossMsg=0 | sockets(local=1,cluster=1) | revoke=false(timeout) | sticky(rrFail=4/4,sticky=0/4) | degradedSafe=false
[M6] FAIL (0.0/1.0) — WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)
     aclOff=false | sdpIntact=false | multiTab=false | ghost=timeout | ringTimeout=timeout | iceQ=false | turn=false | maxBuf=1000000
[M7] FAIL (0.0/1.0) — Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)
     auth401=200/200 | ok200=200/200 | noSecretLeak=false | fields=false | html=false | arch=1/4
=== TONG KET (FULL): 0/7 muc PASS | Diem tu dong: 0.0/10.0 ===</div>

<p><strong>Output mong đợi 2 — Đạt Thể thức A (Đề PE 3 giờ, <code>3/3 PASS</code>):</strong></p>
<div class="out">=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: PE) ===
[M1] PASS (1.5/1.5) — Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)
     extract3=true | sources(cookie=true,bearer=true,auth=true) | reject(query=true,exp=true,bad=true) | proxyFallback=true(polling) | authRefresh=true | errClassify=true
[M2] PASS (1.5/1.5) — Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)
     roomGuard=6/6 | cuongBlocked(join=true,send=true) | delivery(binh=1,cuong=0) | syncHandler=true
[M3] PASS (2.0/2.0) — Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)
     retry(attempts=2,dup=true,dbRows=1) | backfill(missed=2,seqs=[1,2,3],cuongBlocked=true)
=== TONG KET (PE): 3/3 muc PASS | Diem tu dong: 5.0/5.0 ===</div>

<p><strong>Output mong đợi 3 — Đạt Thể thức B (Bản mở rộng đầy đủ, <code>7/7 PASS</code>):</strong></p>
<div class="out">=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: FULL) ===
[M1] PASS (1.5/1.5) — Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)
     extract3=true | sources(cookie=true,bearer=true,auth=true) | reject(query=true,exp=true,bad=true) | proxyFallback=true(polling) | authRefresh=true | errClassify=true
[M2] PASS (1.5/1.5) — Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)
     roomGuard=6/6 | cuongBlocked(join=true,send=true) | delivery(binh=1,cuong=0) | syncHandler=true
[M3] PASS (2.0/2.0) — Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)
     retry(attempts=2,dup=true,dbRows=1) | backfill(missed=2,seqs=[1,2,3],cuongBlocked=true)
[M4] PASS (1.5/1.5) — Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)
     binhSawAn=[online,offline] | cuongSawAn=0 | multiTab=true | debounce=true
[M5] PASS (1.5/1.5) — Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)
     adapter=RedisAdapter | crossMsg=1 | sockets(local=1,cluster=2) | revoke=true(io server disconnect) | sticky(rrFail=4/4,sticky=4/4) | degradedSafe=true
[M6] PASS (1.0/1.0) — WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)
     aclOff=true | sdpIntact=true | multiTab=true | ghost=peer-disconnected | ringTimeout=no-answer | iceQ=true | turn=true | maxBuf=65536
[M7] PASS (1.0/1.0) — Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)
     auth401=401/401 | ok200=200/200 | noSecretLeak=true | fields=true | html=true | arch=4/4
=== TONG KET (FULL): 7/7 muc PASS | Diem tu dong: 10.0/10.0 ===</div>

<p><strong>Output mong đợi 4 — Probe bắt tay HTTP &amp; trang chẩn đoán (<code>probe</code>):</strong> Quan sát tiền tố gói OPEN của Engine.IO <code>0{...}</code> hiển thị <code>maxPayload:65536</code>, mã <code>401</code> khi thiếu <code>x-admin-token</code>, và dữ liệu JSON/HTML có <code>RedisAdapter</code> với 0 ký tự lộ khoá bí mật:</p>
<div class="out">=== PROBE CHAN DOAN LABFLOW LIVE ROOM (PORT 19191) ===
[1] GET /socket.io/?EIO=4&amp;transport=polling -&gt; HTTP 200
    body=0{"sid":"&lt;EIO_SID&gt;","upgrades":["websocket"],"pingInterval":25000,"pingTimeout":20000,"maxPayload":65536}
[2] GET /health/socket (khong token)        -&gt; HTTP 401
[3] GET /health/socket (x-admin-token)      -&gt; HTTP 200
    body={"ok":true,"workerId":"worker-probe","adapterName":"RedisAdapter","degraded":false,"localSockets":0,"clusterSockets":0,"rooms":{"lab:A201":{"local":0,"cluster":0},"lab:B104":{"local":0,"cluster":0}},"metrics":{"inMessages":0,"outMessages":0,"authRejected":0,"duplicateBlocked":0,"presenceBroadcasts":0,"callsActive":0},"config":{"pingInterval":25000,"pingTimeout":20000,"maxHttpBufferSize":65536}}
[4] GET /diagnostics (x-admin-token)        -&gt; HTTP 200 | bytes=1272 | hasQ1Q4=true</div>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm trung thực theo bảng dưới đây. Thể thức A (PE 3 giờ) chấm nhị phân từng mục M1–M3 (1,5 + 1,5 + 2,0 = 5,0 điểm); mốc qua PE yêu cầu <strong>3/3 mục PE PASS (5,0/5,0)</strong> và không phạm điều kiện liệt phần PE. Thể thức B (bản mở rộng) chấm đủ 10,0 điểm.</p>
<table>
<thead>
<tr><th>Tiêu chí</th><th>Thể thức</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
</thead>
<tbody>
<tr><td><strong>M1 — Xác thực 3 nguồn, cấm query token &amp; fallback proxy Upgrade</strong> (Ch. 1, 2, 10)</td><td>PE</td><td>1.5</td><td><code>[M1] PASS</code>: cả cookie/Bearer/auth đều qua; query/hết hạn/hỏng bị chặn không crash; lùi về polling thành công sau proxy gỡ Upgrade; hàm callback <code>auth</code> lấy token mới khi nối lại (<code>authRefresh=true</code>); lỗi mạng không gọi đăng xuất.</td></tr>
<tr><td><strong>M2 — Phòng chat lab, phân quyền ACL &amp; chặn tên room hỏng</strong> (Ch. 3, 10)</td><td>PE</td><td>1.5</td><td><code>[M2] PASS</code>: chặn đủ 6/6 room ID sai; <code>sv_cuong</code> bị chặn join và gửi vào <code>A201</code>; <code>syncHandler=true</code> (không rơi sự kiện sớm).</td></tr>
<tr><td><strong>M3 — Ack, retry 1 UUID, khử trùng SQLite &amp; bù tin reconnect</strong> (Ch. 1, 6)</td><td>PE</td><td>2</td><td><code>[M3] PASS</code>: rớt ack đầu kích retry cùng <code>messageId</code>, <code>dbRows=1</code>, <code>dup=true</code>; cắt TCP phục hồi đủ 2 tin lỡ theo thứ tự <code>[1,2,3]</code> và chặn người ngoài phòng gọi backfill.</td></tr>
<tr><td><strong>M4 — Presence đa tab Redis, debounce &amp; giới hạn audience</strong> (Ch. 1, 4, 10)</td><td>Mở rộng</td><td>1.5</td><td><code>[M4] PASS</code>: đóng 1 trong 2 tab ở 2 worker không phát offline; rớt mạng rồi nối lại trong cửa sổ debounce chỉ ra <code>[online,offline]</code>; <code>cuongSawAn=0</code>.</td></tr>
<tr><td><strong>M5 — Cụm 2 worker Redis adapter, sticky proxy, Adapter API &amp; tắt tử tế</strong> (Ch. 2, 5, 10)</td><td>Mở rộng</td><td>1.5</td><td><code>[M5] PASS</code>: <code>adapter=RedisAdapter</code>, tin xuyên worker tới nơi, <code>cluster=2</code>, đá phiên xuyên worker ra <code>io server disconnect</code>, sticky đạt <code>4/4</code> polling, khởi động khi Redis chết không gắn adapter muộn.</td></tr>
<tr><td><strong>M6 — Báo hiệu gọi video 1–1, Trickle ICE, TURN &amp; trần payload</strong> (Ch. 2, 7)</td><td>Mở rộng</td><td>1</td><td><code>[M6] PASS</code>: ACL &amp; offline đúng, SHA-256 của SDP nguyên vẹn, có <code>answered-elsewhere</code>, tab đang nói sập trả <code>peer-disconnected</code>, hết giờ reo trả <code>no-answer</code>, hàng đợi ICE FIFO, khoá TURN HMAC-SHA1 đúng, <code>maxBuf=65536</code>.</td></tr>
<tr><td><strong>M7 — Khoá <code>/diagnostics</code>, <code>/health/socket</code> &amp; bộ chọn kênh kiến trúc</strong> (Ch. 5, 8, 9, 10, 11)</td><td>Mở rộng</td><td>1</td><td><code>[M7] PASS</code> &amp; <code>probe</code>: không có token quản trị trả <code>401</code>; JSON/HTML hợp lệ không lộ secret và đếm đúng socket toàn cụm; 4/4 quyết định chọn kênh đúng.</td></tr>
<tr><td><strong>Tổng</strong></td><td>PE 5,0 + MR 5,0</td><td>10</td><td><code>7/7 muc PASS | Diem tu dong: 10.0/10.0</code> + trả lời đạt câu hỏi bảo vệ</td></tr>
</tbody>
</table>

<div class="callout danger"><p><strong>Điều kiện liệt (tự động 0 điểm phần liên quan dù các kiểm tra phụ khác có đạt):</strong></p>
<ul>
<li><strong>Lộ token trên query string hoặc ghi log token (0 điểm M1):</strong> nhận token từ URL query string (<code>?token=</code>) hoặc in token thô của người dùng ra log máy chủ.</li>
<li><strong>Lộ khoá bí mật trên trang chẩn đoán (0 điểm M7 — chỉ áp dụng Bản mở rộng):</strong> in <code>tokenSecret</code>, <code>adminToken</code> hay <code>turnSecret</code> ra phản hồi <code>/health/socket</code>, <code>/diagnostics</code> (JSON/HTML) hoặc log (không tính liệt chéo sang bài thi PE M1–M3 khi chưa sửa M7).</li>
<li><strong>Mất dữ liệu hoặc ghi trùng khi thử lại (0 điểm M3):</strong> tạo hai dòng trùng trong SQLite khi client retry, hoặc bỏ <code>room:backfill</code> khiến tin nhắn lúc mất mạng biến mất vĩnh viễn.</li>
<li><strong>Phát presence O(N&sup2;) toàn cầu (0 điểm M4):</strong> gọi <code>io.emit('presence:update', ...)</code> tới mọi kết nối bất kể người đó có ở cùng phòng lab hay không.</li>
<li><strong>Thiếu kiểm quyền phía máy chủ (0 điểm M2 &amp; M6):</strong> tin tưởng <code>labId</code> từ frontend gửi lên mà không kiểm <code>canAccessLab(userId, labId)</code> ở máy chủ.</li>
<li><strong>Gắn Redis adapter muộn (0 điểm M5):</strong> gọi <code>io.adapter(...)</code> bất đồng bộ sau khi <code>httpServer.listen()</code> đã nhận kết nối (xoá sạch bảng room của các client hiện có).</li>
</ul>
</div>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt token trên URL query string hoặc để lộ khoá bí mật trên <code>/diagnostics</code>.</strong> Gửi JWT qua <code>?token=...</code> chạy rất êm trên localhost nhưng mọi tệp access log của Nginx, log Cloudflare và lịch sử trình duyệt đều lưu chuỗi truy vấn dạng văn bản rõ. Tương tự, trả nguyên đối tượng cấu hình trên <code>/health/socket</code> không xác thực sẽ phơi bày toàn bộ kiến trúc cụm và khoá ký phiên ra internet. Luôn lấy token từ cookie HttpOnly, <code>Authorization: Bearer</code> hoặc <code>handshake.auth</code>, khoá các endpoint vận hành bằng so sánh hằng thời gian <code>x-admin-token</code> và chỉ xuất danh sách trường chỉ số an toàn.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn <code>@socket.io/redis-adapter</code> muộn hoặc dùng <code>io.emit</code> cho presence.</strong> Gọi <code>io.adapter(createAdapter(...))</code> trong callback nối lại chạy nền sau khi client đã vào phòng sẽ thay thế toàn bộ bảng adapter trong bộ nhớ và âm thầm xoá trắng mọi room hiện có (đúng sự cố thật đã vá ở commit <code>82084b1e2</code> của cuongthai.com). Tương tự, phát presence bằng <code>io.emit</code> làm số gói tin phình lên N(N+1)/2 trong cơn bão nối lại lúc deploy. Luôn nối Redis xong trước khi <code>listen()</code> (hoặc giữ nguyên chế độ <code>degraded: true</code>), và chỉ phát presence tới đúng các phòng lab của user bằng <code>io.to(userLabRooms)</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ngắt Redis trước khi dừng hẹn giờ disconnect, hoặc sửa chuỗi SDP trên máy chủ.</strong> Khi chạy <code>close()</code>, lời gọi <code>io.close()</code> sẽ kích hoạt sự kiện <code>disconnect</code> trên các socket đang mở; nếu handler <code>disconnect</code> lại đặt thêm một timer debounce mới sau khi bạn đã dọn timer và đóng Redis, vài trăm mili giây sau timer đó thức dậy và ném lỗi <code>Connection is closed</code>. Hãy bật cờ <code>closing = true</code> ngay đầu <code>close()</code>, xoá timer cả trước lẫn sau <code>io.close()</code>, rồi mới đóng Redis sau cùng. Ở WebRTC signalling, tuyệt đối không dùng regex sửa codec trong SDP trên máy chủ — chuyển tiếp nguyên vẹn từng byte và để trình duyệt chọn codec qua <code>setCodecPreferences()</code>.</p></div>

<ul>
<li><strong>Triệu chứng:</strong> Client polling đi qua proxy cân bằng tải 2 worker báo <code>HTTP 400 "Session ID unknown"</code> dù đã gắn Redis adapter.<br/><strong>Nguyên nhân:</strong> Redis adapter đồng bộ broadcast tầng Socket.IO, KHÔNG chia sẻ phiên HTTP polling của Engine.IO. Khi chia tải vòng tròn, request thứ hai rơi sang worker không biết <code>sid</code> đó.<br/><strong>Cách sửa:</strong> Bật định tuyến sticky theo <code>sid</code> hoặc IP khách (<code>ip_hash</code> trên Nginx — nhớ <code>hash &#36;cookie_io</code> thất bại ở bước bắt tay đầu chưa có cookie, xem <a href="/courses/socket-io/learn?lessonSlug=io-10-5-cluster-bugs">10.5</a>).</li>
<li><strong>Triệu chứng:</strong> Sự kiện gửi ngay sau khi <code>connect</code> bị timeout ở client.<br/><strong>Nguyên nhân:</strong> Đặt <code>await</code> bên trong <code>io.on('connection', async (socket) =&gt; ...)</code> trước khi gọi <code>socket.on('room:join', ...)</code> tạo ra khoảng trống chưa có listener nào lắng nghe.<br/><strong>Cách sửa:</strong> Đăng ký toàn bộ <code>socket.on(...)</code> đồng bộ ngay đầu handler <code>connection</code>, rồi mới chạy IIFE bất đồng bộ (hàm bất đồng bộ tự gọi ngay, dạng <code>void (async () =&gt; { ... })()</code>) có kiểm tra <code>if (socket.disconnected) return;</code> để join phòng, cập nhật presence và phát <code>session:ready</code>.</li>
<li><strong>Triệu chứng:</strong> Trong cuộc gọi video đa tab, Trợ giảng đóng tab đang nói trong khi vẫn còn một tab rảnh khác đang mở khiến sinh viên bị treo cuộc gọi ma vĩnh viễn.<br/><strong>Nguyên nhân:</strong> Chỉ dọn cuộc gọi khi <code>remainingSockets === 0</code> thay vì theo dõi chính xác <code>callerSocketId</code> / <code>calleeSocketId</code> đang giữ cuộc gọi.<br/><strong>Cách sửa:</strong> Lưu <code>callerSocketId</code> và <code>calleeSocketId</code> trong trạng thái cuộc gọi trên Redis và phát <code>call:end</code> (<code>peer-disconnected</code>) ngay khi đúng socket sở hữu ngắt kết nối.</li>
</ul>

<p><strong>Cấu hình Nginx tham khảo cho máy cá nhân / VPS (bước này không chạy trên máy soạn vì không gọi lệnh Docker/Nginx ở đây):</strong> Khi triển khai LabFlow Live Room sau Nginx thật (<a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx 3.5</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1</a>), kết hợp <code>ip_hash</code> cho sticky polling, header nâng cấp WebSocket và khoá địa chỉ cho <code>/diagnostics</code>:</p>
<pre><code class="language-text"># /etc/nginx/conf.d/labflow-live-room.conf (tham khảo cho VPS / Docker máy bạn — không chạy trên máy soạn)
upstream labflow_ws {
    ip_hash;                    # Sticky routing cho bắt tay Engine.IO polling
    server 127.0.0.1:19186;
    server 127.0.0.1:19187;
}

server {
    listen 80;
    location /socket.io/ {
        proxy_pass http://labflow_ws;
        proxy_http_version 1.1;
        proxy_set_header Upgrade &#36;http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 65s; # Phải lớn hơn pingInterval (25s)
    }
    location ~ ^/(health/socket|diagnostics)&#36; {
        allow 127.0.0.1;        # Giữ trang chẩn đoán nội bộ, không mở ra internet công cộng
        deny all;
        proxy_pass http://127.0.0.1:19186;
    }
}</code></pre>

<h3>💡 Gợi ý</h3>
<p>Hãy tự giải từng mốc trước. Chỉ mở Gợi ý 1 để xem hướng kiến trúc, Gợi ý 2 để tra đúng tên API/tuỳ chọn và lệnh Redis, rồi mới mở Gợi ý 3 khi thật sự bị kẹt.</p>

<details><summary>Gợi ý 1 — Hướng nghĩ kiến trúc (cách các mảnh ghép khớp với nhau)</summary>
<p>Tách rõ dự án thành hai phần: <strong>logic worker không giữ trạng thái chung</strong> và <strong>kho trạng thái dùng chung</strong>. Bất cứ dữ liệu nào cần sống qua reconnect hoặc đồng bộ giữa 2 worker đều không được nằm trong <code>Set</code>/<code>Map</code> cục bộ của một worker:</p>
<ul>
<li><strong>Xác thực (M1):</strong> Tách hàm đọc token thuần tuý (Cookie &rarr; Bearer &rarr; <code>handshake.auth</code>, bỏ qua <code>query</code>), bọc bước giải mã bằng <code>try/catch</code> trong <code>io.use()</code>, và bật cơ chế tự lùi transport phía client để không kẹt sau proxy chặn WebSocket.</li>
<li><strong>Phòng &amp; Tin nhắn tin cậy (M2–M3):</strong> Đăng ký tất cả <code>socket.on(...)</code> đồng bộ trước mọi <code>await</code>. Dùng SQLite làm nguồn sự thật cho khử trùng (ràng buộc duy nhất trên <code>message_id</code>) và bù tin (<code>seq &gt; afterSeq</code>), còn Redis (hoặc bộ đếm cục bộ khi chạy PE 1 worker) cấp số thứ tự tăng đều theo từng phòng.</li>
<li><strong>Presence &amp; Cuộc gọi (M4–M6):</strong> Đưa tập socket đang mở theo <code>userId</code> và chủ sở hữu cuộc gọi (<code>callerSocketId</code> / <code>calleeSocketId</code>) lên Redis để Worker 1 và Worker 2 nhìn thấy cùng một sự thật. Chỉ phát presence vào các phòng lab mà user tham gia.</li>
<li><strong>Chẩn đoán (M7):</strong> Kiểm tra header quản trị hằng thời gian, hỏi tổng số kết nối cụm qua Adapter API và tuyệt đối không tuần tự hoá các khoá bí mật.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Đúng tên API, tuỳ chọn và lệnh Redis/SQLite cần dùng</summary>
<ul>
<li><strong>M1 (Auth &amp; Client SDK):</strong> Client bật <code>tryAllTransports: true</code> và <code>auth: (cb) =&gt; cb({ token: getToken() })</code>. Trong <code>classifyConnectError(err, socketActive)</code>, coi <code>!socketActive || err.message.startsWith('AUTH_')</code> là lỗi xác thực (<code>shouldLogout: true</code>), còn lỗi mạng (<code>socketActive === true</code>) là tạm thời (<code>shouldLogout: false</code>).</li>
<li><strong>M2 (Phòng lab):</strong> Chặn ID sai trong <code>buildRoomName</code> bằng biểu thức <code>/^[a-zA-Z0-9_-]+&#36;/</code>. Tự join lại <code>user:&lt;id&gt;</code> và mọi <code>lab:&lt;id&gt;</code> từ <code>getUserLabs(userId)</code> trong hàm async chạy sau khi đã gắn đủ listener đồng bộ.</li>
<li><strong>M3 (Khử trùng &amp; Thứ tự):</strong> Bảng SQLite khai báo <code>message_id TEXT NOT NULL UNIQUE</code> và ghi bằng <code>INSERT ... ON CONFLICT(message_id) DO NOTHING</code>. Kiểm tra <code>getByMessageId(messageId)</code> trước khi gọi <code>INCR labflow:seq:&lt;labId&gt;</code> để lần gửi lại không làm nhảy cóc <code>seq</code>. Client tạo <code>const messageId = crypto.randomUUID()</code> một lần <em>bên ngoài</em> vòng retry và gửi bằng <code>socket.timeout(timeoutMs).emitWithAck('chat:send', ...)</code>.</li>
<li><strong>M4 (Presence):</strong> Bộ khoá Redis: <code>SADD labflow:sockets:&lt;userId&gt; &lt;socket.id&gt;</code> kèm <code>EXPIRE 3600</code>, <code>SREM</code>, <code>SCARD</code>, kết hợp <code>SET labflow:online:&lt;userId&gt; 1 EX 3600 NX</code> (chỉ trả <code>'OK'</code> khi chuyển từ offline sang online; làm mới TTL bằng <code>EXPIRE 3600</code> nếu đã online). Nhớ kiểm <code>if (socket.disconnected) return;</code> trước <code>shared.addSocket()</code> trong hàm khởi tạo async để tránh kẹt trạng thái online khi socket ngắt giữa lúc <code>await socket.join()</code>. Lúc disconnect: còn <code>SCARD &gt; 0</code> thì dừng; nếu ngắt chủ động (<code>client namespace disconnect</code> / <code>server namespace disconnect</code>) thì xoá <code>labflow:online:&lt;userId&gt;</code> và phát offline ngay; ngược lại chờ <code>presenceDebounceMs</code> rồi kiểm lại <code>SCARD === 0</code> trước khi phát <code>io.to(userLabRooms).emit('presence:update', { userId, status: 'offline', labs })</code>.</li>
<li><strong>M5 (Cụm, Sticky &amp; Snapshot):</strong> Tạo 3 client <code>ioredis</code> (<code>pub</code>, <code>sub</code>, <code>state</code>) với <code>lazyConnect: true</code>, <code>retryStrategy: () =&gt; null</code> khi dò khởi động, gắn <code>.on('error', () =&gt; {})</code> cho cả ba, <code>await Promise.all([...connect()])</code>, rồi gọi <code>io.adapter(createAdapter(pub, sub))</code> <em>trước</em> <code>httpServer.listen()</code>. Nếu lỗi mà <code>!requireRedis</code>, đóng sạch và bật <code>degraded = true</code>. Viết một hàm dùng chung <code>buildHealthSnapshot()</code> đọc động <code>adapterName: io.of('/').adapter.constructor.name</code> và <code>clusterSockets: (await io.fetchSockets()).length</code> rồi gắn cho <strong>cả</strong> <code>worker.getHealthSnapshot</code> (M5 kiểm trực tiếp) lẫn <code>GET /health/socket</code> (M7 kiểm). Dùng <code>io.in(room).disconnectSockets(true)</code> trong <code>revokeUserSessions</code> (trả về số socket đã ngắt). Trong <code>createStickyBalancer</code>, lưu ánh xạ <code>sid</code> hoặc băm <code>x-client-ip</code> / <code>remoteAddress</code>.</li>
<li><strong>M6 (WebRTC &amp; TURN):</strong> Kiểm <code>(await io.in('user:' + toUserId).fetchSockets()).length === 0</code> để báo offline; giữ nguyên <code>sdp</code>; phát <code>socket.to('user:' + userId).emit('call:answered-elsewhere', { callId })</code> khi nghe máy; trong <code>call:end</code> chặn người thứ ba (<code>userId !== call.fromUserId &amp;&amp; userId !== call.toUserId</code>) và phát thêm <code>socket.to(userRoom).emit('call:end', { callId, reason })</code> để các tab phụ của người từ chối ngừng đổ chuông; đặt <code>maxHttpBufferSize: 64 * 1024</code>; tạo TURN <code>username = &#96;&#36;{Math.floor(nowMs / 1000) + ttlSec}:&#36;{userId}&#96;</code> và <code>credential = crypto.createHmac('sha1', secret).update(username).digest('base64')</code>.</li>
<li><strong>M7 (Chẩn đoán &amp; Chọn kênh):</strong> So sánh <code>req.headers['x-admin-token']</code> bằng <code>crypto.timingSafeEqual</code> và dùng chung <code>buildHealthSnapshot()</code> cho <code>GET /health/socket</code> &amp; <code>GET /diagnostics</code>. Trong <code>decideRealtimeChannel(feature)</code>, lưu ý <code>feature</code> là <strong>object <code>{ kind: string }</code></strong> (không phải chuỗi trần!) — đọc <code>const kind = (typeof feature === 'string' ? feature : String(feature?.kind || '')).toLowerCase()</code> rồi ánh xạ <code>{ kind: 'collaborative-lab-report' }</code> &rarr; <code>'yjs-crdt'</code>, <code>{ kind: 'esp32-sensor-telemetry' }</code> &rarr; <code>'raw-ws-bridge'</code>, <code>{ kind: 'equipment-deposit-payment' }</code> &rarr; <code>'http-hybrid'</code> và <code>{ kind: 'lab-chat-room' }</code> &rarr; <code>'socket-io'</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Khung mã mẫu cho Presence, SQLite Dedupe &amp; Chốt gắn Redis adapter</summary>
<pre><code class="language-javascript">// 1) Chốt gắn Redis adapter lúc khởi động (gắn TRƯỚC listen(), không bao giờ gắn muộn)
if (redisUrl) {
  const probeOpts = { lazyConnect: true, maxRetriesPerRequest: 1, connectTimeout: 500, retryStrategy: () =&gt; null };
  const p = new Redis(redisUrl, probeOpts);
  const s = new Redis(redisUrl, probeOpts);
  const st = new Redis(redisUrl, probeOpts);
  p.on('error', () =&gt; {}); s.on('error', () =&gt; {}); st.on('error', () =&gt; {});
  try {
    await Promise.all([p.connect(), s.connect(), st.connect()]);
    pubClient = p; subClient = s; stateClient = st;
    io.adapter(createAdapter(pubClient, subClient));
  } catch (err) {
    p.disconnect(); s.disconnect(); st.disconnect();
    if (requireRedis) throw err;
    degraded = true; // Giữ rõ trạng thái Adapter in-memory; TUYỆT ĐỐI không tráo muộn!
  }
}

// 2) Khử trùng nguyên tử trong SQLite (ON CONFLICT DO NOTHING)
// CREATE TABLE IF NOT EXISTS messages (..., message_id TEXT NOT NULL UNIQUE, ...);
// INSERT INTO messages (...) VALUES (?, ?, ?, ?, ?) ON CONFLICT(message_id) DO NOTHING;

// 3) Presence đa tab có debounce (bên trong socket.on('disconnect', async (reason) =&gt; ...))
const remaining = await shared.removeSocket(userId, socket.id);
if (remaining &gt; 0) return; // Vẫn còn tab khác mở (kể cả ở worker khác!)
if (reason === 'client namespace disconnect' || reason === 'server namespace disconnect') {
  if (await shared.markOfflineIfEmpty(userId)) emitPresenceToAudience(userId, 'offline');
  return;
}
const timer = setTimeout(async () =&gt; {
  if (closing) return;
  if (await shared.markOfflineIfEmpty(userId)) emitPresenceToAudience(userId, 'offline');
}, presenceDebounceMs);

// 4) Hàm buildHealthSnapshot() dùng chung cho CẢ worker.getHealthSnapshot() (M5) lẫn GET /health/socket (M7)
async function buildHealthSnapshot() {
  const remoteSockets = await io.fetchSockets();
  return {
    ok: !degraded,
    workerId,
    adapterName: io.of('/').adapter.constructor.name, // đọc động 'RedisAdapter' hoặc 'Adapter'
    degraded,
    localSockets: io.sockets.sockets.size,
    clusterSockets: remoteSockets.length,
    metrics: { ...metrics },
  };
}
// Sau đó trả { ..., getHealthSnapshot: buildHealthSnapshot } và gọi buildHealthSnapshot() trong GET /health/socket!</code></pre>
</details>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong (trọn vẹn 100% mã lời giải đã chạy thật, output &amp; giải thích thiết kế)</summary>
<p>Chép trọn vẹn hai tệp dưới đây vào <code>chay/io-du-an-cuoi-khoa/khoi-dau/labflow-live-room.mjs</code> và <code>chay/io-du-an-cuoi-khoa/khoi-dau/client-sdk.mjs</code> để tái lập đúng 100% mọi lần chạy kiểm thử (<code>pe</code>, <code>full</code> chạy lặp 2 lần so <code>diff</code> khớp từng byte và <code>probe</code>).</p>

<p><strong>1. Lời giải hoàn chỉnh máy chủ (<code>labflow-live-room.mjs</code>):</strong></p>
<pre><code class="language-javascript">// chay/io-du-an-cuoi-khoa/giai/labflow-live-room.mjs
// LỜI GIẢI THAM KHẢO HOÀN CHỈNH — Dự án cuối khoá: LabFlow Live Room
// Phủ trọn Chương 0–11 trên Socket.IO 4.8.3 + @socket.io/redis-adapter 8.3.0 + ioredis 5.11.1 + node:sqlite.
import crypto from 'node:crypto';
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';
import { Server } from 'socket.io';
import {
  DEMO_ADMIN_TOKEN,
  DEMO_TOKEN_SECRET,
  DEMO_TURN_SECRET,
  LABS,
  canAccessLab,
  getUserLabs,
  verifyLabToken,
} from './du-lieu-mau.mjs';

function timingSafeStringEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// ---------------------------------------------------------------------------
// MỤC 1 (Chương 1, 2, 10): Trích xuất token từ 3 nguồn (Cookie &gt; Bearer &gt; auth)
// TUYỆT ĐỐI không đọc từ URL query string tránh lộ token vào access log nginx.
// ---------------------------------------------------------------------------
export function extractAuthToken(handshake) {
  const cookieHeader = handshake?.headers?.cookie;
  if (typeof cookieHeader === 'string' &amp;&amp; cookieHeader.length &gt; 0) {
    for (const part of cookieHeader.split(';')) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      if (k === 'lf_token' &amp;&amp; v.length &gt; 0) {
        return decodeURIComponent(v);
      }
    }
  }

  const authHeader = handshake?.headers?.authorization;
  if (typeof authHeader === 'string') {
    const match = authHeader.match(/^Bearer&#92;s+(.+)$/i);
    if (match &amp;&amp; match[1].trim().length &gt; 0) {
      return match[1].trim();
    }
  }

  const authToken = handshake?.auth?.token;
  if (typeof authToken === 'string' &amp;&amp; authToken.trim().length &gt; 0) {
    return authToken.trim();
  }

  return null;
}

// ---------------------------------------------------------------------------
// MỤC 2 (Chương 3, 10): Tạo tên room an toàn (chặn undefined/null/rỗng/NaN/ký tự lạ)
// ---------------------------------------------------------------------------
export function buildRoomName(prefix, id) {
  if (typeof prefix !== 'string' || !/^[a-z][a-z0-9_-]*$/i.test(prefix)) {
    throw new Error('INVALID_ROOM_PREFIX');
  }
  if (id === undefined || id === null || Number.isNaN(id)) {
    throw new Error('INVALID_ROOM_ID');
  }
  const clean = String(id).trim();
  if (!clean || clean === 'undefined' || clean === 'null' || !/^[a-zA-Z0-9_-]+$/.test(clean)) {
    throw new Error('INVALID_ROOM_ID');
  }
  return &#96;&#36;{prefix}:&#36;{clean}&#96;;
}

// ---------------------------------------------------------------------------
// MỤC 5 (Chương 2, 10): Cân bằng tải sticky theo sid hoặc IP (chống HTTP 400 polling)
// ---------------------------------------------------------------------------
export function createStickyBalancer(targets, mode = 'sticky') {
  let rr = 0;
  const sidToTarget = new Map();

  function hashKey(key) {
    let h = 2166136261;
    for (let i = 0; i &lt; key.length; i += 1) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return targets[(h &gt;&gt;&gt; 0) % targets.length];
  }

  return function pickTarget(req) {
    if (mode !== 'sticky') {
      const picked = targets[rr % targets.length];
      rr += 1;
      return picked;
    }

    const parsed = new URL(req.url || '/', 'http://127.0.0.1');
    const sid = parsed.searchParams.get('sid');
    if (sid &amp;&amp; sidToTarget.has(sid)) {
      return sidToTarget.get(sid);
    }

    const clientIp = String(req.headers?.['x-client-ip'] || req.socket?.remoteAddress || '127.0.0.1');
    const chosen = hashKey(clientIp);
    if (sid) sidToTarget.set(sid, chosen);
    return chosen;
  };
}

// ---------------------------------------------------------------------------
// MỤC 6 (Chương 7): Sinh khoá TURN ngắn hạn chuẩn coturn (use-auth-secret)
// ---------------------------------------------------------------------------
export function generateTurnCredentials(userId, secret = DEMO_TURN_SECRET, ttlSec = 600, nowMs = Date.now()) {
  const stunEntry = { urls: 'stun:stun.labflow.local:3478' };
  if (typeof secret !== 'string' || secret.trim().length === 0) {
    return { iceServers: [stunEntry] };
  }
  const expireSec = Math.floor(nowMs / 1000) + ttlSec;
  const username = &#96;&#36;{expireSec}:&#36;{userId}&#96;;
  const credential = crypto.createHmac('sha1', secret).update(username).digest('base64');
  return {
    iceServers: [
      stunEntry,
      {
        urls: ['turn:turn.labflow.local:3478?transport=udp', 'turn:turn.labflow.local:3478?transport=tcp'],
        username,
        credential,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// MỤC 7 (Chương 6, 8, 9, 11): Chọn kênh realtime đúng cho từng bài toán
// ---------------------------------------------------------------------------
export function decideRealtimeChannel(feature = {}) {
  const kind = (typeof feature === 'string' ? feature : String(feature?.kind || '')).toLowerCase();
  if (kind.includes('collab') || kind.includes('crdt') || kind.includes('report') || kind.includes('note')) {
    return 'yjs-crdt';
  }
  if (kind.includes('esp32') || kind.includes('sensor') || kind.includes('iot') || kind.includes('firmware')) {
    return 'raw-ws-bridge';
  }
  if (kind.includes('payment') || kind.includes('deposit') || kind.includes('checkout') || kind.includes('billing')) {
    return 'http-hybrid';
  }
  return 'socket-io';
}

// ---------------------------------------------------------------------------
// Kho lưu tin nhắn SQLite với UNIQUE(message_id) và bộ đếm seq
// ---------------------------------------------------------------------------
export function createMessageStore(dbPath) {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 3000;');
  db.exec(&#96;
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id TEXT NOT NULL UNIQUE,
      lab_id TEXT NOT NULL,
      seq INTEGER NOT NULL,
      sender_id TEXT NOT NULL,
      text TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_messages_lab_seq ON messages(lab_id, seq);
  &#96;);

  const insertStmt = db.prepare(&#96;
    INSERT INTO messages (message_id, lab_id, seq, sender_id, text)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(message_id) DO NOTHING
  &#96;);
  const selectByIdStmt = db.prepare(&#96;
    SELECT message_id AS messageId, lab_id AS labId, seq, sender_id AS senderId, text
    FROM messages WHERE message_id = ?
  &#96;);
  const backfillStmt = db.prepare(&#96;
    SELECT message_id AS messageId, lab_id AS labId, seq, sender_id AS senderId, text
    FROM messages WHERE lab_id = ? AND seq &gt; ? ORDER BY seq ASC LIMIT ?
  &#96;);
  const countRoomStmt = db.prepare(&#96;SELECT COUNT(*) AS cnt FROM messages WHERE lab_id = ?&#96;);
  const maxSeqStmt = db.prepare(&#96;SELECT COALESCE(MAX(seq), 0) AS maxSeq FROM messages WHERE lab_id = ?&#96;);

  return {
    saveMessage({ messageId, labId, seq, senderId, text }) {
      const existing = selectByIdStmt.get(messageId);
      if (existing) {
        return { duplicate: true, row: existing };
      }
      const res = insertStmt.run(messageId, labId, seq, senderId, text);
      if (Number(res.changes) === 0) {
        return { duplicate: true, row: selectByIdStmt.get(messageId) };
      }
      return { duplicate: false, row: selectByIdStmt.get(messageId) };
    },
    getByMessageId(messageId) {
      return selectByIdStmt.get(messageId) || null;
    },
    getBackfill(labId, afterSeq = 0, limit = 50) {
      return backfillStmt.all(labId, Number(afterSeq) || 0, limit);
    },
    countInLab(labId) {
      return Number(countRoomStmt.get(labId)?.cnt || 0);
    },
    nextLocalSeq(labId) {
      return Number(maxSeqStmt.get(labId)?.maxSeq || 0) + 1;
    },
    close() {
      db.close();
    },
  };
}

// ---------------------------------------------------------------------------
// Bộ lưu trạng thái dùng chung (Redis khi chạy cụm, bộ nhớ khi chạy PE 1 worker)
// ---------------------------------------------------------------------------
function createSharedState(stateRedis) {
  const PRESENCE_TTL_SEC = 3600;
  const localSocketsByUser = new Map();
  const localOnlineUsers = new Set();
  const localCalls = new Map();
  const localUserCall = new Map();

  return {
    async nextSeq(labId, store) {
      if (stateRedis) {
        return Number(await stateRedis.incr(&#96;labflow:seq:&#36;{labId}&#96;));
      }
      return store.nextLocalSeq(labId);
    },
    async addSocket(userId, socketId) {
      if (stateRedis) {
        const socketsKey = &#96;labflow:sockets:&#36;{userId}&#96;;
        const onlineKey = &#96;labflow:online:&#36;{userId}&#96;;
        await stateRedis.sadd(socketsKey, socketId);
        await stateRedis.expire(socketsKey, PRESENCE_TTL_SEC);
        const count = Number(await stateRedis.scard(socketsKey));
        const marked = await stateRedis.set(onlineKey, '1', 'EX', PRESENCE_TTL_SEC, 'NX');
        if (marked !== 'OK') {
          await stateRedis.expire(onlineKey, PRESENCE_TTL_SEC);
        }
        return { count, becameOnline: marked === 'OK' };
      }
      let set = localSocketsByUser.get(userId);
      if (!set) {
        set = new Set();
        localSocketsByUser.set(userId, set);
      }
      set.add(socketId);
      const becameOnline = !localOnlineUsers.has(userId);
      localOnlineUsers.add(userId);
      return { count: set.size, becameOnline };
    },
    async removeSocket(userId, socketId) {
      if (stateRedis) {
        await stateRedis.srem(&#96;labflow:sockets:&#36;{userId}&#96;, socketId);
        return Number(await stateRedis.scard(&#96;labflow:sockets:&#36;{userId}&#96;));
      }
      const set = localSocketsByUser.get(userId);
      if (!set) return 0;
      set.delete(socketId);
      if (set.size === 0) localSocketsByUser.delete(userId);
      return set.size;
    },
    async getSocketCount(userId) {
      if (stateRedis) {
        return Number(await stateRedis.scard(&#96;labflow:sockets:&#36;{userId}&#96;));
      }
      return localSocketsByUser.get(userId)?.size || 0;
    },
    async markOfflineIfEmpty(userId) {
      if (stateRedis) {
        const count = Number(await stateRedis.scard(&#96;labflow:sockets:&#36;{userId}&#96;));
        if (count &gt; 0) return false;
        const deleted = Number(await stateRedis.del(&#96;labflow:online:&#36;{userId}&#96;));
        return deleted &gt; 0;
      }
      if ((localSocketsByUser.get(userId)?.size || 0) &gt; 0) return false;
      return localOnlineUsers.delete(userId);
    },
    async getCall(callId) {
      if (stateRedis) {
        const raw = await stateRedis.get(&#96;labflow:call:&#36;{callId}&#96;);
        return raw ? JSON.parse(raw) : null;
      }
      return localCalls.get(callId) || null;
    },
    async setCall(call) {
      if (stateRedis) {
        await stateRedis.set(&#96;labflow:call:&#36;{call.callId}&#96;, JSON.stringify(call), 'EX', 300);
        await stateRedis.set(&#96;labflow:user-call:&#36;{call.fromUserId}&#96;, call.callId, 'EX', 300);
        await stateRedis.set(&#96;labflow:user-call:&#36;{call.toUserId}&#96;, call.callId, 'EX', 300);
        return;
      }
      localCalls.set(call.callId, call);
      localUserCall.set(call.fromUserId, call.callId);
      localUserCall.set(call.toUserId, call.callId);
    },
    async getUserCallId(userId) {
      if (stateRedis) {
        return await stateRedis.get(&#96;labflow:user-call:&#36;{userId}&#96;);
      }
      return localUserCall.get(userId) || null;
    },
    async deleteCall(call) {
      if (!call) return;
      if (stateRedis) {
        await stateRedis.del(
          &#96;labflow:call:&#36;{call.callId}&#96;,
          &#96;labflow:user-call:&#36;{call.fromUserId}&#96;,
          &#96;labflow:user-call:&#36;{call.toUserId}&#96;
        );
        return;
      }
      localCalls.delete(call.callId);
      if (localUserCall.get(call.fromUserId) === call.callId) localUserCall.delete(call.fromUserId);
      if (localUserCall.get(call.toUserId) === call.callId) localUserCall.delete(call.toUserId);
    },
  };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&amp;/g, '&amp;amp;')
    .replace(/&lt;/g, '&amp;lt;')
    .replace(/&gt;/g, '&amp;gt;')
    .replace(/"/g, '&amp;quot;');
}

// ---------------------------------------------------------------------------
// Máy chủ chính LabFlow Live Room (1 worker — chạy đơn lẻ hoặc cụm 2+ worker)
// ---------------------------------------------------------------------------
export async function createLabFlowWorker(options = {}) {
  const {
    workerId = 'worker-1',
    port = 19186,
    dbPath = ':memory:',
    redisUrl = null,
    requireRedis = false,
    tokenSecret = DEMO_TOKEN_SECRET,
    adminToken = DEMO_ADMIN_TOKEN,
    turnSecret = DEMO_TURN_SECRET,
    presenceDebounceMs = 250,
    ringTimeoutMs = 300,
    pingInterval = 25000,
    pingTimeout = 20000,
    maxHttpBufferSize = 64 * 1024, // Trần 64 KB chống lạm dụng đẩy media/payload lớn qua Socket.IO
    simulateDropAckOnce = false,
  } = options;

  const store = createMessageStore(dbPath);
  const metrics = {
    inMessages: 0,
    outMessages: 0,
    authRejected: 0,
    duplicateBlocked: 0,
    presenceBroadcasts: 0,
    callsActive: 0,
  };

  let droppedAckOnce = false;
  let degraded = false;
  let closing = false;
  let pubClient = null;
  let subClient = null;
  let stateClient = null;

  const pendingOfflineTimers = new Map();
  const ringTimers = new Map();

  let io = null;

  async function buildHealthSnapshot() {
    const remoteSockets = await io.fetchSockets();
    const rooms = {};
    for (const labId of Object.keys(LABS)) {
      const roomName = buildRoomName('lab', labId);
      const localSize = io.of('/').adapter.rooms.get(roomName)?.size || 0;
      const clusterSize = remoteSockets.filter((s) =&gt; s.rooms.has(roomName)).length;
      rooms[roomName] = { local: localSize, cluster: clusterSize };
    }
    return {
      ok: !degraded,
      workerId,
      adapterName: io.of('/').adapter.constructor.name,
      degraded,
      localSockets: io.sockets.sockets.size,
      clusterSockets: remoteSockets.length,
      rooms,
      metrics: { ...metrics },
      config: { pingInterval, pingTimeout, maxHttpBufferSize },
    };
  }

  function renderDiagnosticsHtml(snap) {
    const roomRows = Object.entries(snap.rooms)
      .map(
        ([name, counts]) =&gt;
          &#96;&lt;tr&gt;&lt;td&gt;&lt;code&gt;&#36;{escapeHtml(name)}&lt;/code&gt;&lt;/td&gt;&lt;td&gt;&#36;{counts.local}&lt;/td&gt;&lt;td&gt;&#36;{counts.cluster}&lt;/td&gt;&lt;/tr&gt;&#96;
      )
      .join('');
    return &#96;&lt;!doctype html&gt;
&lt;html lang="vi"&gt;&lt;head&gt;&lt;meta charset="utf-8"&gt;&lt;title&gt;LabFlow Live Room — Diagnostics (&#36;{escapeHtml(snap.workerId)})&lt;/title&gt;&lt;/head&gt;
&lt;body&gt;
&lt;h1&gt;LabFlow Live Room — Trang chan doan noi bo&lt;/h1&gt;
&lt;p&gt;Worker: &lt;strong&gt;&#36;{escapeHtml(snap.workerId)}&lt;/strong&gt; | Adapter: &lt;strong&gt;&#36;{escapeHtml(snap.adapterName)}&lt;/strong&gt; | Degraded: &lt;strong&gt;&#36;{snap.degraded}&lt;/strong&gt;&lt;/p&gt;
&lt;p&gt;Sockets: local=&#36;{snap.localSockets}, cluster=&#36;{snap.clusterSockets} | inMessages=&#36;{snap.metrics.inMessages}, duplicateBlocked=&#36;{snap.metrics.duplicateBlocked}, authRejected=&#36;{snap.metrics.authRejected}&lt;/p&gt;
&lt;table&gt;&lt;thead&gt;&lt;tr&gt;&lt;th&gt;Room&lt;/th&gt;&lt;th&gt;Local&lt;/th&gt;&lt;th&gt;Cluster&lt;/th&gt;&lt;/tr&gt;&lt;/thead&gt;&lt;tbody&gt;&#36;{roomRows}&lt;/tbody&gt;&lt;/table&gt;
&lt;h2&gt;Cay quyet dinh chan doan Q1-Q4&lt;/h2&gt;
&lt;ul&gt;
&lt;li&gt;&lt;strong&gt;Q1:&lt;/strong&gt; Client co connected khong? Kiem Engine.IO OPEN &lt;code&gt;0{...}&lt;/code&gt;, khung &lt;code&gt;44&lt;/code&gt; va sticky proxy.&lt;/li&gt;
&lt;li&gt;&lt;strong&gt;Q2:&lt;/strong&gt; Event co tren day khong? Kiem khung &lt;code&gt;42[...]&lt;/code&gt;, &lt;code&gt;roomSize&lt;/code&gt; va Redis &lt;code&gt;PSUBSCRIBE 'socket.io#*'&lt;/code&gt;.&lt;/li&gt;
&lt;li&gt;&lt;strong&gt;Q3:&lt;/strong&gt; Handler co chay khong? Kiem dang ky dong bo truoc &lt;code&gt;await&lt;/code&gt; va ten su kien &lt;code&gt;&amp;lt;feature&amp;gt;:&amp;lt;verb&amp;gt;&lt;/code&gt;.&lt;/li&gt;
&lt;li&gt;&lt;strong&gt;Q4:&lt;/strong&gt; Side effect co xay ra khong? Kiem SQLite &lt;code&gt;UNIQUE(message_id)&lt;/code&gt;, Redis presence va &lt;code&gt;ack&lt;/code&gt;.&lt;/li&gt;
&lt;/ul&gt;
&lt;/body&gt;&lt;/html&gt;&#96;;
  }

  const httpServer = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url || '/', &#96;http://127.0.0.1:&#36;{port}&#96;);

    if (req.method === 'GET' &amp;&amp; url.pathname === '/api/ice-servers') {
      const userId = url.searchParams.get('userId') || 'anonymous';
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(generateTurnCredentials(userId, turnSecret)));
      return;
    }

    if (req.method === 'GET' &amp;&amp; (url.pathname === '/health/socket' || url.pathname === '/diagnostics')) {
      const supplied = String(req.headers['x-admin-token'] || '');
      if (!timingSafeStringEqual(supplied, adminToken)) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
        return;
      }

      const snap = await buildHealthSnapshot();
      if (url.pathname === '/health/socket') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(snap));
      } else {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        res.end(renderDiagnosticsHtml(snap));
      }
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'NOT_FOUND' }));
  });

  io = new Server(httpServer, {
    pingInterval,
    pingTimeout,
    maxHttpBufferSize,
  });

  // MỤC 5: Gắn Redis adapter TRƯỚC khi httpServer.listen() — KHÔNG BAO GIỜ gắn muộn
  if (redisUrl) {
    const probeOpts = {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 500,
      retryStrategy: () =&gt; null,
    };
    const p = new Redis(redisUrl, probeOpts);
    const s = new Redis(redisUrl, probeOpts);
    const st = new Redis(redisUrl, probeOpts);
    p.on('error', () =&gt; {});
    s.on('error', () =&gt; {});
    st.on('error', () =&gt; {});
    try {
      await Promise.all([p.connect(), s.connect(), st.connect()]);
      pubClient = p;
      subClient = s;
      stateClient = st;
      io.adapter(createAdapter(pubClient, subClient));
    } catch (err) {
      p.disconnect();
      s.disconnect();
      st.disconnect();
      if (requireRedis) {
        store.close();
        throw err;
      }
      // Giữ nguyên Adapter in-memory và đánh dấu degraded=true; không hẹn gắn muộn sau khi đã listen!
      degraded = true;
    }
  }

  const shared = createSharedState(stateClient);

  function emitPresenceToAudience(userId, status) {
    const labs = getUserLabs(userId);
    if (labs.length === 0) return;
    const rooms = labs.map((id) =&gt; buildRoomName('lab', id));
    metrics.presenceBroadcasts += 1;
    // io.to([A, B]) là phép HỢP: mỗi socket ở A hoặc B nhận đúng 1 lần; người ngoài phòng nhận 0 lần.
    io.to(rooms).emit('presence:update', { userId, status, labs });
  }

  // MỤC 1: Middleware xác thực bọc try/catch, luôn gọi next()
  io.use((socket, next) =&gt; {
    try {
      const token = extractAuthToken(socket.handshake);
      if (!token) {
        metrics.authRejected += 1;
        return next(new Error('AUTH_MISSING'));
      }
      const user = verifyLabToken(token, tokenSecret);
      socket.data.user = user;
      return next();
    } catch (err) {
      metrics.authRejected += 1;
      return next(new Error(err?.message || 'AUTH_FAILED'));
    }
  });

  // MỤC 1–6: Đăng ký toàn bộ listener ĐỒNG BỘ trước khi chạy các bước khởi tạo async
  io.on('connection', (socket) =&gt; {
    const { userId, role } = socket.data.user;
    const userLabs = getUserLabs(userId);
    const userRoom = buildRoomName('user', userId);

    // Huỷ hẹn giờ debounce offline nếu user kịp nối lại trên chính worker này
    const existingTimer = pendingOfflineTimers.get(userId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      pendingOfflineTimers.delete(userId);
    }

    // MỤC 2: Join / Leave phòng lab có kiểm quyền &amp; chống room:undefined
    socket.on('room:join', async (payload, ack) =&gt; {
      try {
        const labId = payload?.labId;
        const room = buildRoomName('lab', labId);
        if (!canAccessLab(userId, labId)) {
          if (typeof ack === 'function') ack({ ok: false, error: 'FORBIDDEN_LAB' });
          return;
        }
        await socket.join(room);
        if (typeof ack === 'function') ack({ ok: true, room });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err?.message || 'INVALID_ROOM' });
      }
    });

    socket.on('room:leave', async (payload, ack) =&gt; {
      try {
        const room = buildRoomName('lab', payload?.labId);
        await socket.leave(room);
        if (typeof ack === 'function') ack({ ok: true, room });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err?.message || 'INVALID_ROOM' });
      }
    });

    // MỤC 3: Gửi tin nhắn có ack + khử trùng SQLite UNIQUE + seq đơn điệu + kiểm quyền
    socket.on('chat:send', async (payload, ack) =&gt; {
      metrics.inMessages += 1;
      try {
        const { messageId, labId, text } = payload || {};
        const room = buildRoomName('lab', labId);
        if (!canAccessLab(userId, labId)) {
          if (typeof ack === 'function') ack({ ok: false, error: 'FORBIDDEN_LAB' });
          return;
        }
        if (typeof messageId !== 'string' || messageId.trim().length &lt; 4 || typeof text !== 'string' || !text.trim()) {
          if (typeof ack === 'function') ack({ ok: false, error: 'INVALID_PAYLOAD' });
          return;
        }

        // Kiểm trùng trước để không lãng phí seq khi retry
        const already = store.getByMessageId(messageId);
        if (already) {
          metrics.duplicateBlocked += 1;
          if (typeof ack === 'function') ack({ ok: true, duplicate: true, ...already });
          return;
        }

        const seq = await shared.nextSeq(labId, store);
        const { duplicate, row } = store.saveMessage({
          messageId,
          labId,
          seq,
          senderId: userId,
          text: text.trim(),
        });

        if (duplicate) {
          metrics.duplicateBlocked += 1;
          if (typeof ack === 'function') ack({ ok: true, duplicate: true, ...row });
          return;
        }

        metrics.outMessages += 1;
        io.to(room).emit('chat:message', row);

        // Chế độ kiểm thử đánh rơi ack lần đầu để xác minh client retry không tạo tin trùng
        if (simulateDropAckOnce &amp;&amp; !droppedAckOnce) {
          droppedAckOnce = true;
          return;
        }
        if (typeof ack === 'function') ack({ ok: true, duplicate: false, ...row });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err?.message || 'SEND_ERROR' });
      }
    });

    // MỤC 3: Bù tin nhắn bị lỡ sau reconnect (chống mất tin at-most-once)
    socket.on('room:backfill', (payload, ack) =&gt; {
      try {
        const labId = payload?.labId;
        buildRoomName('lab', labId);
        if (!canAccessLab(userId, labId)) {
          if (typeof ack === 'function') ack({ ok: false, error: 'FORBIDDEN_LAB', messages: [] });
          return;
        }
        const afterSeq = Number(payload?.afterSeq) || 0;
        const messages = store.getBackfill(labId, afterSeq, 100);
        if (typeof ack === 'function') ack({ ok: true, labId, messages });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err?.message || 'BACKFILL_ERROR', messages: [] });
      }
    });

    // MỤC 6: Báo hiệu gọi video 1-1 giữa trợ giảng và sinh viên (dumb relay SDP)
    socket.on('call:offer', async (payload, ack) =&gt; {
      try {
        const { callId, labId, toUserId, sdp } = payload || {};
        buildRoomName('lab', labId);
        const calleeRoom = buildRoomName('user', toUserId);

        // Kiểm quyền cùng phòng lab cho cả người gọi và người nhận
        if (!canAccessLab(userId, labId) || !canAccessLab(toUserId, labId) || toUserId === userId) {
          if (typeof ack === 'function') ack({ ok: false, error: 'FORBIDDEN_LAB' });
          return;
        }

        // Kiểm người nhận có online trên toàn cụm không (Adapter API fetchSockets)
        const calleeSockets = await io.in(calleeRoom).fetchSockets();
        if (calleeSockets.length === 0) {
          if (typeof ack === 'function') ack({ ok: false, reason: 'offline' });
          return;
        }

        // Kiểm trạng thái bận của cả 2 phía
        const [selfBusy, peerBusy] = await Promise.all([
          shared.getUserCallId(userId),
          shared.getUserCallId(toUserId),
        ]);
        if (selfBusy || peerBusy) {
          io.to(userRoom).emit('call:busy', { callId, who: selfBusy ? 'self' : 'peer' });
          if (typeof ack === 'function') ack({ ok: false, reason: 'busy' });
          return;
        }

        const callRecord = {
          callId,
          labId,
          fromUserId: userId,
          toUserId,
          callerSocketId: socket.id,
          calleeSocketId: null,
          state: 'ringing',
        };
        await shared.setCall(callRecord);
        metrics.callsActive += 1;

        // Dumb relay: giữ NGUYÊN chuỗi SDP không chỉnh sửa bất kỳ byte nào
        io.to(calleeRoom).emit('call:incoming', {
          callId,
          labId,
          fromUserId: userId,
          sdp,
        });

        // Hẹn giờ đổ chuông phía server
        const timer = setTimeout(async () =&gt; {
          ringTimers.delete(callId);
          if (closing) return;
          try {
            const latest = await shared.getCall(callId);
            if (!latest || latest.state !== 'ringing') return;
            await shared.deleteCall(latest);
            metrics.callsActive = Math.max(0, metrics.callsActive - 1);
            io.to(buildRoomName('user', latest.fromUserId)).emit('call:end', { callId, reason: 'no-answer' });
            io.to(buildRoomName('user', latest.toUserId)).emit('call:end', { callId, reason: 'no-answer' });
          } catch {
            // Bỏ qua khi worker đang tắt
          }
        }, ringTimeoutMs);
        timer.unref();
        ringTimers.set(callId, timer);

        if (typeof ack === 'function') ack({ ok: true, callId });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err?.message || 'CALL_OFFER_ERROR' });
      }
    });

    socket.on('call:answer', async (payload, ack) =&gt; {
      try {
        const { callId, sdp } = payload || {};
        const call = await shared.getCall(callId);
        if (!call || call.toUserId !== userId || call.state !== 'ringing') {
          if (typeof ack === 'function') ack({ ok: false, error: 'CALL_NOT_RINGING' });
          return;
        }
        const t = ringTimers.get(callId);
        if (t) {
          clearTimeout(t);
          ringTimers.delete(callId);
        }
        call.state = 'active';
        call.calleeSocketId = socket.id;
        await shared.setCall(call);

        // Chuyển tiếp answer nguyên vẹn cho người gọi
        io.to(buildRoomName('user', call.fromUserId)).emit('call:answer', {
          callId,
          fromUserId: userId,
          sdp,
        });
        // Báo các tab khác của chính người nghe ngừng đổ chuông
        socket.to(userRoom).emit('call:answered-elsewhere', { callId });

        if (typeof ack === 'function') ack({ ok: true });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err?.message || 'CALL_ANSWER_ERROR' });
      }
    });

    socket.on('call:ice', async (payload) =&gt; {
      const { callId, toUserId, candidate } = payload || {};
      const call = await shared.getCall(callId);
      if (!call) return;
      if (userId !== call.fromUserId &amp;&amp; userId !== call.toUserId) return;
      const target = toUserId || (userId === call.fromUserId ? call.toUserId : call.fromUserId);
      io.to(buildRoomName('user', target)).emit('call:ice', { callId, fromUserId: userId, candidate });
    });

    socket.on('call:end', async (payload, ack) =&gt; {
      const { callId, reason = 'hangup' } = payload || {};
      const call = await shared.getCall(callId);
      if (!call) {
        if (typeof ack === 'function') ack({ ok: true });
        return;
      }
      // Chặn user thứ ba không thuộc cuộc gọi gửi call:end phá cuộc gọi của người khác
      if (userId !== call.fromUserId &amp;&amp; userId !== call.toUserId) {
        if (typeof ack === 'function') ack({ ok: false, error: 'FORBIDDEN_CALL' });
        return;
      }
      // Chặn tab phụ không sở hữu cuộc gọi cúp nhầm cuộc gọi đang nói ở tab khác
      if (call.state === 'active' &amp;&amp; socket.id !== call.callerSocketId &amp;&amp; socket.id !== call.calleeSocketId) {
        if (typeof ack === 'function') ack({ ok: false, ignored: true });
        return;
      }
      const t = ringTimers.get(callId);
      if (t) {
        clearTimeout(t);
        ringTimers.delete(callId);
      }
      await shared.deleteCall(call);
      metrics.callsActive = Math.max(0, metrics.callsActive - 1);
      const other = userId === call.fromUserId ? call.toUserId : call.fromUserId;
      io.to(buildRoomName('user', other)).emit('call:end', { callId, reason });
      // Báo các tab phụ của chính người thao tác tắt chuông / đóng trạng thái gọi
      socket.to(userRoom).emit('call:end', { callId, reason });
      if (typeof ack === 'function') ack({ ok: true });
    });

    // MỤC 4 &amp; 6: Dọn presence đa tab + debounce và dọn cuộc gọi ma khi tab giữ cuộc gọi sập
    socket.on('disconnect', async (reason) =&gt; {
      if (closing) return;
      try {
        // 1) Dọn cuộc gọi nếu đúng socket đang giữ cuộc gọi sập (kể cả khi user còn tab khác!)
        const activeCallId = await shared.getUserCallId(userId);
        if (activeCallId) {
          const call = await shared.getCall(activeCallId);
          if (call &amp;&amp; (call.callerSocketId === socket.id || call.calleeSocketId === socket.id)) {
            const t = ringTimers.get(activeCallId);
            if (t) {
              clearTimeout(t);
              ringTimers.delete(activeCallId);
            }
            await shared.deleteCall(call);
            metrics.callsActive = Math.max(0, metrics.callsActive - 1);
            const peerId = userId === call.fromUserId ? call.toUserId : call.fromUserId;
            io.to(buildRoomName('user', peerId)).emit('call:end', {
              callId: activeCallId,
              reason: 'peer-disconnected',
            });
          }
        }

        // 2) Reference counting đa tab + debounce cho presence
        const remaining = await shared.removeSocket(userId, socket.id);
        if (remaining &gt; 0) return;

        const isExplicit = reason === 'client namespace disconnect' || reason === 'server namespace disconnect';
        if (isExplicit) {
          const wentOffline = await shared.markOfflineIfEmpty(userId);
          if (wentOffline) emitPresenceToAudience(userId, 'offline');
          return;
        }

        const prevTimer = pendingOfflineTimers.get(userId);
        if (prevTimer) clearTimeout(prevTimer);
        const timer = setTimeout(async () =&gt; {
          pendingOfflineTimers.delete(userId);
          if (closing) return;
          try {
            const wentOffline = await shared.markOfflineIfEmpty(userId);
            if (wentOffline) emitPresenceToAudience(userId, 'offline');
          } catch {
            // Bỏ qua khi worker đang tắt
          }
        }, presenceDebounceMs);
        timer.unref();
        pendingOfflineTimers.set(userId, timer);
      } catch {
        // Bỏ qua lỗi khi server đang đóng
      }
    });

    // Khởi tạo phòng bền (Pattern 1 — Chương 1.5) + cập nhật presence rồi phát session:ready
    void (async () =&gt; {
      try {
        await socket.join(userRoom);
        for (const labId of userLabs) {
          await socket.join(buildRoomName('lab', labId));
        }
        // Chặn race condition: nếu socket đã ngắt giữa lúc await socket.join thì không thêm vào presence
        if (socket.disconnected) return;
        const { becameOnline } = await shared.addSocket(userId, socket.id);
        if (socket.disconnected) {
          await shared.removeSocket(userId, socket.id);
          await shared.markOfflineIfEmpty(userId);
          return;
        }
        if (becameOnline) {
          emitPresenceToAudience(userId, 'online');
        }
        socket.emit('session:ready', {
          workerId,
          userId,
          role,
          labs: userLabs,
        });
      } catch {
        // Socket đã đóng trước khi hoàn tất khởi tạo
      }
    })();
  });

  await new Promise((resolve, reject) =&gt; {
    httpServer.once('error', reject);
    httpServer.listen(port, '127.0.0.1', resolve);
  });

  return {
    workerId,
    port,
    io,
    httpServer,
    store,
    metrics,
    getHealthSnapshot: buildHealthSnapshot,
    // MỤC 5: Thu hồi phiên xuyên toàn cụm bằng Adapter API disconnectSockets(true)
    async revokeUserSessions(targetUserId) {
      const room = buildRoomName('user', targetUserId);
      const targets = await io.in(room).fetchSockets();
      io.in(room).disconnectSockets(true);
      return targets.length;
    },
    // MỤC 5: Graceful shutdown (bật cờ closing -&gt; dọn timer -&gt; io.close -&gt; Redis -&gt; SQLite)
    async close() {
      closing = true;
      for (const t of pendingOfflineTimers.values()) clearTimeout(t);
      pendingOfflineTimers.clear();
      for (const t of ringTimers.values()) clearTimeout(t);
      ringTimers.clear();

      await new Promise((resolve) =&gt; io.close(() =&gt; resolve()));
      httpServer.closeAllConnections?.();

      for (const t of pendingOfflineTimers.values()) clearTimeout(t);
      pendingOfflineTimers.clear();
      for (const t of ringTimers.values()) clearTimeout(t);
      ringTimers.clear();

      if (pubClient) pubClient.disconnect();
      if (subClient) subClient.disconnect();
      if (stateClient) stateClient.disconnect();
      store.close();
    },
  };
}</code></pre>

<p><strong>2. Lời giải hoàn chỉnh Client SDK (<code>client-sdk.mjs</code>):</strong></p>
<pre><code class="language-javascript">// chay/io-du-an-cuoi-khoa/giai/client-sdk.mjs
// LỜI GIẢI THAM KHẢO — Client SDK cho LabFlow Live Room
import crypto from 'node:crypto';
import { io as createClient } from 'socket.io-client';

/**
 * MỤC 1b: Kết nối resilient — truyền token qua auth callback (không dùng query string)
 * và bật tryAllTransports: true để tự lùi về polling nếu proxy chặn WebSocket Upgrade.
 */
export function createLabFlowClient(url, { getToken, extraHeaders, transports = ['websocket', 'polling'] } = {}) {
  return createClient(url, {
    transports,
    tryAllTransports: true,
    auth: (cb) =&gt; cb({ token: typeof getToken === 'function' ? getToken() : '' }),
    extraHeaders,
    reconnection: true,
    reconnectionDelay: 60,
    reconnectionDelayMax: 150,
    timeout: 1500,
  });
}

/**
 * MỤC 1c: Phân biệt lỗi xác thực (khung 44, socket.active === false) với lỗi mạng tạm thời.
 * Chỉ đăng xuất khi thật sự là lỗi xác thực; rớt mạng thì giữ phiên để tự nối lại.
 */
export function classifyConnectError(err, socketActive) {
  const msg = String(err?.message || '');
  const isAuthError = !socketActive || msg.startsWith('AUTH_');
  return {
    isAuthError,
    shouldLogout: isAuthError,
  };
}

/**
 * MỤC 3b: Tạo messageId UUID v4 MỘT LẦN trước vòng thử lại; dùng .timeout().emitWithAck()
 * với backoff ngắn để đảm bảo at-least-once phía client + exactly-once cùng SQLite UNIQUE phía server.
 */
export async function sendMessageReliable(socket, { labId, text }, { timeoutMs = 250, maxAttempts = 3 } = {}) {
  const messageId = crypto.randomUUID();
  let lastError = null;
  for (let attempt = 1; attempt &lt;= maxAttempts; attempt += 1) {
    try {
      const ack = await socket.timeout(timeoutMs).emitWithAck('chat:send', { messageId, labId, text });
      return { ...ack, attempts: attempt, messageId };
    } catch (err) {
      lastError = err;
      if (attempt &lt; maxAttempts) {
        await new Promise((r) =&gt; setTimeout(r, attempt * 40));
      }
    }
  }
  throw lastError || new Error('SEND_FAILED');
}

/**
 * MỤC 3c: Gộp tin nhắn từ realtime + room:backfill, khử trùng theo messageId, sắp theo seq tăng dần.
 */
export function mergeLabMessages(existing, incoming) {
  const byId = new Map();
  for (const m of [...(existing || []), ...(incoming || [])]) {
    if (!m || !m.messageId) continue;
    byId.set(m.messageId, m);
  }
  return [...byId.values()].sort((a, b) =&gt; Number(a.seq) - Number(b.seq));
}

/**
 * MỤC 6c: Hàng đợi Trickle ICE giữ các ứng viên đến trước remoteDescription và xả FIFO khi sẵn sàng.
 */
export function createIceCandidateQueue(onApply) {
  let hasRemote = false;
  const queue = [];
  return {
    push(candidate) {
      if (hasRemote) {
        onApply(candidate);
      } else {
        queue.push(candidate);
      }
    },
    markRemoteReady() {
      hasRemote = true;
      const count = queue.length;
      while (queue.length &gt; 0) {
        onApply(queue.shift());
      }
      return count;
    },
    size() {
      return queue.length;
    },
  };
}</code></pre>

<p><strong>3. Output chạy thật của lời giải tham khảo (<code>kiem-thu.mjs full</code>):</strong></p>
<div class="out">=== KIEM THU NGHIEM THU LABFLOW LIVE ROOM (CHE DO: FULL) ===
[M1] PASS (1.5/1.5) — Auth 3 nguon, cam query &amp; Upgrade fallback (C1, C2, C10)
     extract3=true | sources(cookie=true,bearer=true,auth=true) | reject(query=true,exp=true,bad=true) | proxyFallback=true(polling) | authRefresh=true | errClassify=true
[M2] PASS (1.5/1.5) — Phong chat lab, phan quyen ACL &amp; chan room:undefined (C3, C10)
     roomGuard=6/6 | cuongBlocked(join=true,send=true) | delivery(binh=1,cuong=0) | syncHandler=true
[M3] PASS (2.0/2.0) — Ack + Retry UUID + Khu trung SQLite + Reconnect Backfill (C1, C6)
     retry(attempts=2,dup=true,dbRows=1) | backfill(missed=2,seqs=[1,2,3],cuongBlocked=true)
[M4] PASS (1.5/1.5) — Presence da tab Redis, debounce khong nhay &amp; audience scope (C1, C4, C10)
     binhSawAn=[online,offline] | cuongSawAn=0 | multiTab=true | debounce=true
[M5] PASS (1.5/1.5) — Cum 2 worker, Redis Adapter, Sticky Proxy &amp; Adapter API (C2, C5, C10)
     adapter=RedisAdapter | crossMsg=1 | sockets(local=1,cluster=2) | revoke=true(io server disconnect) | sticky(rrFail=4/4,sticky=4/4) | degradedSafe=true
[M6] PASS (1.0/1.0) — WebRTC Signalling 1-1, Trickle ICE, TURN &amp; tran payload (C2, C7)
     aclOff=true | sdpIntact=true | multiTab=true | ghost=peer-disconnected | ringTimeout=no-answer | iceQ=true | turn=true | maxBuf=65536
[M7] PASS (1.0/1.0) — Trang chan doan /diagnostics, bao mat &amp; chon kenh kien truc (C5, C8, C9, C10, C11)
     auth401=401/401 | ok200=200/200 | noSecretLeak=true | fields=true | html=true | arch=4/4
=== TONG KET (FULL): 7/7 muc PASS | Diem tu dong: 10.0/10.0 ===</div>

<p><strong>4. Giải thích VÌ SAO cho từng quyết định thiết kế then chốt:</strong></p>
<ul>
<li><strong>Vì sao kiểm <code>getByMessageId</code> trước khi gọi Redis <code>INCR</code>?</strong> Khi ack bị rơi và client thử gửi lại, trả ngay bản ghi cũ giúp không bị đốt số thứ tự tạo lỗ hổng (<code>1, 3, 4</code>), trong khi ràng buộc <code>ON CONFLICT(message_id) DO NOTHING</code> vẫn bảo vệ an toàn tuyệt đối khi hai bản gửi lại đua nhau vào cùng một mili giây trên 2 worker.</li>
<li><strong>Vì sao kết hợp <code>SET ... EX 3600 NX</code>, <code>EXPIRE 3600</code> và <code>if (socket.disconnected) return;</code>?</strong> Khi mạng chập rồi nối lại nhanh trong cửa sổ debounce, Tab 1 có thể nối sang Worker 2 trong khi hẹn giờ debounce trên Worker 1 vẫn đang đếm ngược; giữ khoá <code>labflow:online:&lt;userId&gt;</code> chặn cả <code>offline</code> giả lẫn <code>online</code> thừa. Kiểm <code>socket.disconnected</code> trước và sau <code>shared.addSocket()</code> tránh kẹt trạng thái online khi socket đứt giữa lúc <code>await socket.join()</code>, còn TTL <code>EXPIRE 3600</code> đảm bảo worker chết đột ngột không để lại khoá presence sống vĩnh viễn (Bài 4.3).</li>
<li><strong>Vì sao trạng thái cuộc gọi lưu trên Redis và <code>call:end</code> phải kiểm quyền tham gia?</strong> Khi sinh viên <code>sv_an</code> nối vào Worker 1 còn Trợ giảng <code>ta_minh</code> bấm nghe ở Worker 2, Worker 2 phải đọc bản ghi cuộc gọi đang reo, ghi nhận <code>calleeSocketId</code>, rồi phát <code>call:answered-elsewhere</code> tới tab phụ của <code>ta_minh</code> ở Worker 1 qua <code>socket.to('user:ta_minh')</code>. Kiểm <code>userId !== call.fromUserId &amp;&amp; userId !== call.toUserId</code> trong <code>call:end</code> chặn người thứ ba (như <code>sv_cuong</code>) phá cuộc gọi đang reo của người khác, còn <code>socket.to(userRoom).emit('call:end', ...)</code> tắt chuông đồng bộ trên các tab phụ khi người nhận bấm từ chối.</li>
<li><strong>Vì sao cần cờ <code>closing = true</code> trong <code>close()</code>?</strong> Lời gọi <code>io.close()</code> chủ động ngắt mọi socket đang sống và kích hoạt callback <code>disconnect</code>; chặn callback và timer bằng <code>closing</code> giúp tắt tiến trình êm ru với 0 lỗi <code>Connection is closed</code> lúc deploy cuốn chiếu.</li>
</ul>
</details>

<h3>🎤 Câu hỏi bảo vệ</h3>
<p>Chuẩn bị câu trả lời ngắn gọn, chắc chứng cứ cho 10 câu hỏi kiểu hội đồng chấm đồ án SWP391 / phỏng vấn backend OJT phủ trọn Chương 0–11:</p>
<ol>
<li><strong>(Ch. 0 &amp; Ch. 2) Một bạn trong nhóm nói "Socket.IO chỉ là lớp bọc WebSocket nên dùng <code>new WebSocket()</code> thuần vẫn nối được, còn đặt <code>transports: ['websocket', 'polling']</code> là tự lùi về polling khi cần." Hai câu đó sai ở đâu?</strong><br/><em>Trả lời mẫu:</em> Thứ nhất, Socket.IO nói chuyện bằng giao thức đóng khung Engine.IO + Socket.IO (<code>0{...}</code>, <code>40</code>, <code>42[...]</code>), nên client WebSocket trần không hiểu máy chủ Socket.IO. Thứ hai, ở <code>engine.io-client</code> 6.6, đặt <code>transports: ['websocket', 'polling']</code> sẽ mở WebSocket trước và <em>không bao giờ</em> tự lùi về polling nếu thiếu <code>tryAllTransports: true</code> — đúng lỗi thật từng phát hiện trên cuongthai.com khi đi qua proxy gỡ <code>Upgrade</code>.</li>
<li><strong>(Ch. 1) Vì sao LabFlow theo dõi presence, phòng và cuộc gọi theo <code>userId</code> chứ không theo <code>socket.id</code>, và điều gì xảy ra với <code>socket.rooms</code> khi laptop rớt Wi-Fi vài giây?</strong><br/><em>Trả lời mẫu:</em> Khi không bật <code>connectionStateRecovery</code> (và với <code>@socket.io/redis-adapter</code> cổ điển), mỗi lần nối lại đều sinh một <code>socket.id</code> hoàn toàn mới và <code>socket.rooms</code> chỉ còn đúng phòng tự thân <code>socket.id</code>; mọi phòng lab đã mất. Tự suy lại phòng hợp lệ từ <code>userId</code> mỗi lần <code>connection</code> (Pattern 1) kết hợp client gọi <code>room:backfill</code> đảm bảo phục hồi trọn vẹn.</li>
<li><strong>(Ch. 1 &amp; Ch. 2) Vì sao dự án cấm tuyệt đối truyền token qua <code>?token=...</code> trên URL?</strong><br/><em>Trả lời mẫu:</em> Chuỗi query trên URL bị ghi dạng văn bản rõ vào access log của Nginx, Cloudflare, bộ cân bằng tải và lịch sử trình duyệt. Dùng cookie HttpOnly, header <code>Authorization: Bearer</code> hoặc <code>handshake.auth</code> (đi trong thân gói bắt tay, không nằm trên URL) tránh rò rỉ khoá đăng nhập.</li>
<li><strong>(Ch. 3) Vì sao LabFlow Live Room dùng room (<code>lab:A201</code>, <code>user:sv_an</code>) trên namespace mặc định <code>/</code> thay vì tạo dynamic namespace <code>/lab-A201</code> cho mỗi phòng?</strong><br/><em>Trả lời mẫu:</em> Room chỉ là tập <code>Set</code> nhẹ trên adapter không tốn thêm bước bắt tay nào, và <code>io.to(['lab:A201', 'lab:B104'])</code> tự hợp không trùng (phép hợp — mỗi socket chỉ nhận 1 lần). Dynamic namespace tạo riêng middleware và cấu trúc adapter nên rất dễ rò bộ nhớ nếu quên dọn; chỉ dùng namespace khi chính sách xác thực hoặc miền tính năng tách biệt hoàn toàn (ví dụ <code>/admin</code>).</li>
<li><strong>(Ch. 4) Chứng minh vì sao <code>io.emit('presence:update')</code> làm sập hệ thống lúc deploy VPS, và giải thích cách bạn diệt cả bão O(N&sup2;) lẫn nhấp nháy đa tab.</strong><br/><em>Trả lời mẫu:</em> Khi N người nối lại sau lúc khởi động lại server, <code>io.emit</code> toàn cầu phát 1+2+&hellip;+N = N(N+1)/2 gói (~50 triệu gói ở N=10.000; bài 4.1 đo thật 2.001.000 gói ở N=2.000). Chỉ phát tới các phòng lab của user kéo chi phí xuống O(N &times; audience). Đếm tham chiếu đa tab bằng Redis <code>SADD</code>/<code>SREM</code>/<code>SCARD</code> kết hợp debounce 2 giây chặn sạch hiện tượng nhấp nháy khi đóng 1 tab hoặc rớt Wi-Fi thoáng qua.</li>
<li><strong>(Ch. 2 &amp; Ch. 5) Đã gắn <code>@socket.io/redis-adapter</code> cho 2 worker rồi, vì sao client polling vẫn dính HTTP 400 nếu Nginx dùng round-robin — và vì sao <code>hash &#36;cookie_io</code> cũng vẫn hỏng?</strong><br/><em>Trả lời mẫu:</em> Redis adapter chỉ phát sự kiện tầng Socket.IO xuyên worker, không chia sẻ phiên HTTP polling của Engine.IO trong RAM. Chia vòng tròn khiến request thứ 2 rơi vào worker không có <code>sid</code> ("Session ID unknown"). Còn <code>hash &#36;cookie_io</code> hỏng vì ở request bắt tay GET đầu tiên trình duyệt chưa có cookie <code>io</code> nên chuỗi băm rỗng rơi về chia ngẫu nhiên; sửa bằng <code>ip_hash</code> (hoặc sticky theo <code>sid</code>).</li>
<li><strong>(Ch. 5) Vì sao gắn Redis adapter bất đồng bộ <em>sau</em> khi <code>httpServer.listen()</code> là lỗi nghiêm trọng (bị liệt)?</strong><br/><em>Trả lời mẫu:</em> Gọi <code>io.adapter(...)</code> sau khi đã có client nối vào sẽ thay bảng adapter trong bộ nhớ bằng một <code>RedisAdapter</code> mới tinh rỗng tuếch, làm xoá sạch toàn bộ danh sách phòng của các socket đang sống cho tới khi họ nối lại. Phải nối Redis trước <code>listen()</code>, hoặc chấp nhận chạy <code>degraded: true</code> rõ ràng rồi dựa vào health check để khởi động lại sạch sẽ.</li>
<li><strong>(Ch. 6) TCP đã đảm bảo thứ tự và không mất gói — sao LabFlow vẫn phải tự làm UUID, retry <code>emitWithAck</code>, SQLite <code>UNIQUE(message_id)</code>, Redis <code>INCR</code> và <code>room:backfill</code>?</strong><br/><em>Trả lời mẫu:</em> TCP chỉ bảo đảm <em>bên trong một kết nối chưa đứt</em>. Khi kết nối đứt giữa chừng, Socket.IO mặc định at-most-once làm rơi tin âm thầm và không phát lại khi nối lại (còn <code>@socket.io/redis-adapter</code> cổ điển cũng không hỗ trợ <code>connectionStateRecovery</code>). Client retry với 1 UUID cho mức at-least-once; SQLite <code>UNIQUE</code> nâng lên exactly-once; Redis <code>INCR</code> chốt thứ tự toàn cụm; và <code>room:backfill</code> vá khoảng trống lúc vắng mặt.</li>
<li><strong>(Ch. 7) Trong cuộc gọi video 1–1 dài 10 phút với Trợ giảng, bao nhiêu dữ liệu đi qua máy chủ Socket.IO, vì sao không được sửa SDP trên máy chủ, và điều gì vỡ nếu nhóm 5 sinh viên gọi kiểu P2P mesh?</strong><br/><em>Trả lời mẫu:</em> Socket.IO chỉ chuyển báo hiệu (~5–30 khung nhỏ, vài KB tổng cộng — trên cuongthai.com đo thật 28 khung / ~30,6 KB); toàn bộ luồng hình và tiếng chạy qua WebRTC RTP/UDP ngang hàng (hoặc qua TURN khi dính Symmetric NAT, cấp khoá ngắn hạn HMAC-SHA1). Sửa chuỗi SDP trên máy chủ làm lệch codec/vân tay bảo mật gây lỗi <code>setRemoteDescription</code>. Với mesh 5 người, mỗi người phải tải lên đồng thời 4 luồng video (~1,5 Mbps/luồng, tổng ~6 Mbps/người theo phép đo N=5 ở Bài 7.5) làm nghẽn mạng gia đình — nên gọi nhóm phải dùng SFU (mediasoup/LiveKit), còn Socket.IO chỉ giữ vai trò mặt phẳng điều khiển.</li>
<li><strong>(Ch. 8, 9, 10 &amp; 11) Giảng viên muốn thêm ba tính năng mới cho LabFlow: (a) đồng soạn thảo báo cáo thí nghiệm thời gian thực, (b) 40 cảm biến nhiệt độ ESP32 gửi dữ liệu mỗi giây, và (c) thanh toán tiền cọc thiết bị lab. Tính năng nào KHÔNG nên gửi trực tiếp bằng sự kiện Socket.IO, và khi sinh viên báo "chat không nhận được tin" bạn chẩn đoán thế nào?</strong><br/><em>Trả lời mẫu:</em> (a) Đồng soạn thảo cần CRDT như <strong>Yjs</strong> trên một điểm cuối WebSocket riêng vì sự kiện Socket.IO thông thường sẽ lệch văn bản khi hai người sửa đồng thời (Ch. 8). (b) Vi điều khiển ESP32 không chạy nổi client Socket.IO nặng nên phải dùng <strong>raw WebSocket (<code>ws</code>)</strong> tự cài backoff + jitter rồi bắc cầu (bridge) vào phòng Socket.IO cho dashboard web (Ch. 9). (c) Thanh toán bắt buộc đi <strong>HTTP POST + <code>Idempotency-Key</code></strong>, lưu DB xong mới bấm chuông Socket.IO (Ch. 6.5). Khi chẩn đoán "chat hỏng", tôi đi đúng thứ tự cây <strong>Q1 &rarr; Q2 &rarr; Q3 &rarr; Q4</strong> và dừng ngay ở tầng đỏ đầu tiên (dùng <code>/health/socket</code>, kiểm <code>curl</code> gói OPEN, đọc khung dây <code>42</code>/<code>44</code> và <code>PSUBSCRIBE 'socket.io#*'</code>) thay vì đoán mò bằng hàng chục dòng <code>console.log</code> (Ch. 10).</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">At-most-once vs. Exactly-once (Giao tối đa một lần / Đúng một lần)</span><span class="v">Mặc định bắn-rồi-quên của Socket.IO so với kết hợp retry 1 UUID phía client + ràng buộc <code>UNIQUE</code> ở CSDL để mỗi tin chỉ lưu đúng 1 lần.</span></div>
<div class="kv"><span class="k">Sticky session (Phiên dính worker)</span><span class="v">Định tuyến cân bằng tải (<code>ip_hash</code> hoặc theo <code>sid</code>) giữ mọi request HTTP polling của một phiên quay về đúng một worker.</span></div>
<div class="kv"><span class="k">Redis adapter (Bộ nối cụm Redis)</span><span class="v">Cầu nối Pub/Sub (<code>@socket.io/redis-adapter</code>) chuyển tiếp broadcast phòng và các lệnh Adapter API giữa nhiều worker Node.js.</span></div>
<div class="kv"><span class="k">Reference counting (Đếm tham chiếu đa tab)</span><span class="v">Đếm tổng số socket đang mở của một <code>userId</code> toàn cụm (<code>SADD</code>/<code>SREM</code>/<code>SCARD</code>) để đóng 1 tab không báo offline nhầm.</span></div>
<div class="kv"><span class="k">Audience-scoped presence (Presence theo đối tượng liên quan)</span><span class="v">Chỉ phát trạng thái online/offline tới các phòng lab hoặc danh bạ liên quan thay vì <code>io.emit</code> toàn cầu, tránh bão O(N&sup2;).</span></div>
<div class="kv"><span class="k">Dumb relay (Chuyển tiếp nguyên trạng)</span><span class="v">Chuyển tiếp chuỗi SDP và ứng viên ICE qua Socket.IO nguyên vẹn từng byte mà không chỉnh sửa codec hay chữ ký.</span></div>
<div class="kv"><span class="k">Trickle ICE queue (Hàng đợi ứng viên ICE)</span><span class="v">Bộ đệm FIFO phía client giữ ứng viên ICE đến trước khi hoàn tất <code>setRemoteDescription()</code> rồi xả đúng thứ tự.</span></div>
<div class="kv"><span class="k">Ephemeral TURN credentials (Khoá TURN ngắn hạn)</span><span class="v">Thông tin đăng nhập <code>coturn</code> <code>use-auth-secret</code> sống ngắn (<code>&lt;giây hết hạn&gt;:&lt;userId&gt;</code> + HMAC-SHA1) cấp qua HTTP thay cho mật khẩu tĩnh.</span></div>
<div class="kv"><span class="k">Graceful shutdown (Tắt tiến trình tử tế)</span><span class="v">Bật cờ đóng, dọn hẹn giờ, gọi <code>io.close()</code> rồi mới đóng Redis và SQLite để deploy không làm đứt ngang thao tác đang chạy.</span></div>
<div class="kv"><span class="k">Q1–Q4 Decision Tree (Cây chẩn đoán Q1–Q4)</span><span class="v">Thứ tự khoanh vùng lỗi realtime: Q1 Đã nối? &rarr; Q2 Có khung trên dây? &rarr; Q3 Handler có chạy? &rarr; Q4 Tác dụng phụ có xảy ra? Dừng ở tầng đỏ đầu tiên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>LabFlow Live Room</strong> gom trọn vẹn khoá Socket.IO (Chương 0–11) vào một hệ thống chạy thật, hỗ trợ <strong>Thể thức PE 3 giờ</strong> (M1–M3: xác thực, phòng lab có ACL, ack/khử trùng/bù tin) và <strong>Bản mở rộng 1–2 tuần</strong> (M4–M7: presence Redis, cụm 2 worker + sticky proxy, báo hiệu WebRTC 1–1 và trang chẩn đoán khoá admin).</li>
<li>Mọi bất biến sống còn đều được kiểm bằng mã chạy thật và quy tắc liệt: không lộ token trên query string, không lộ secret trên trang chẩn đoán, không phát presence O(N&sup2;), không ghi trùng khi retry, không gắn Redis adapter muộn và không sửa SDP.</li>
<li>Biết rõ <strong>khi nào KHÔNG dùng Socket.IO</strong> (Yjs CRDT cho đồng soạn thảo, cầu nối raw <code>ws</code> cho cảm biến ESP32, HTTP + <code>Idempotency-Key</code> cho thanh toán, WebRTC RTP/UDP cho luồng media) quan trọng ngang với việc làm chủ Socket.IO.</li>
<li>Nối tiếp dự án này sang các khoá backend liên quan trên lộ trình của bạn: <a href="/courses/nodejs/learn?lessonSlug=nodejs-11-3-xac-thuc-phan-quyen-socket">Node.js Xác thực &amp; phân quyền socket</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis Pub/Sub</a>, <a href="/courses/nginx/learn?lessonSlug=nginx-3-5-websocket">Nginx WebSocket Upgrade</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS Tắt tử tế</a> và <a href="/roadmap/backend">Lộ trình Backend</a>.</li>
</ul>

<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Socket.IO v4</span><span class="lc-sub">Nguồn chuẩn về bắt tay Engine.IO, transport, namespace, room, ack và danh sách kiểm triển khai production.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Server API</span><span class="lc-sub">Tra cứu chính xác chữ ký hàm <code>io.use()</code>, <code>fetchSockets()</code>, <code>disconnectSockets()</code>, <code>maxHttpBufferSize</code> và <code>io.close()</code>.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Client API</span><span class="lc-sub">Đặc tả chính thức cho callback <code>auth</code>, <code>tryAllTransports</code>, <code>timeout().emitWithAck()</code> và cấu hình reconnect.</span></span>
</a>
<a class="link-card" href="https://docs.yjs.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Yjs CRDT</span><span class="lc-sub">Đọc để hiểu vì sao đồng soạn thảo tài liệu cần đồng bộ trạng thái CRDT thay vì sự kiện Socket.IO thông thường (ranh giới Chương 8).</span></span>
</a>
<a class="link-card" href="https://github.com/websockets/ws" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">ws — Thư viện Raw WebSocket cho Node.js</span><span class="lc-sub">Tài liệu xây cổng thiết bị WebSocket trần và bắc cầu sang bảng điều khiển Socket.IO (ranh giới Chương 9).</span></span>
</a>
</div>
`,
};
