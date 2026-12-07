/**
 * socket-io — 🧪 Lab 7 — WebRTC Signalling, Room Call Semantics, TURN & SFU (LabFlow Live Desk) / 🧪 Lab 7 — Báo hiệu WebRTC, phòng gọi, TURN & SFU (LabFlow Live Desk)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-socket-io/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/io-lab-7.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T16:21.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-socket-io/chay/io-lab-7/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 7 — WebRTC Signalling, Room Call Semantics, TURN & SFU (LabFlow Live Desk)|||🧪 Lab 7 — Báo hiệu WebRTC, phòng gọi, TURN & SFU (LabFlow Live Desk)",
  slug: "io-lab-7",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay đo hai tầng báo hiệu vs media trên Socket.IO 4.8.3, chẩn đoán và vá 5 nhóm sự cố Chương 7 cho tính năng gọi video LabFlow Live Desk: tách signalling khỏi media, relay nguyên vẹn SDP/ICE + hàng đợi Trickle ICE, phân quyền thread + trạng thái busy/offline/timeout + sửa lỗi nhiều tab và cuộc gọi ma, cấp khoá TURN ngắn hạn HMAC-SHA1 + đường đi NAT + tính chi phí relay, và mặt phẳng điều khiển SFU trên Socket.IO cùng toán học Mesh vs SFU.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Hands-on Lab · WebRTC Signalling, Room Call Semantics, TURN &amp; SFU</span>
<h2>Building and debugging WebRTC 1-on-1 and SFU signalling on Socket.IO for LabFlow Live Desk</h2>
<p class="lead">After shipping reliable chat and deposit checkout in Sprint 6, LabFlow Live Desk adds live audio/video support calls so FPTU lab TAs can inspect students' hardware kits remotely. During Sprint 7 QA rehearsal, five painful bugs hit at once: a teammate suggests streaming video chunks through Socket.IO and melts server egress, an "H.264 forcing" SDP munging middleware corrupts offers while early trickle ICE candidates get dropped, calling an offline student rings forever and closing a second tab hangs up an active call (while crashing Tab 1 leaves a ghost call), the TURN credential endpoint uses the broken <code>&#36;{userId}-&#36;{Date.now()}</code> format that coturn rejects with <code>401</code> and miscomputes relay cost, and the group-call prototype underestimates SFU outbound bandwidth while leaking transports on disconnect. In this lab, you measure and fix all five Chapter 7 incidents in pure Node.js + Socket.IO 4.8.3 — no browser or Docker required. Note: the SDP strings, ICE candidates, coturn verifier, and SFU transport/producer/consumer objects in this lab are deterministic in-memory simulations (real <code>mediasoup</code> and <code>coturn</code> daemons do not run here), while all real-world RTP/UDP, coturn, and mediasoup numbers cited in the guide come from the live measurements in Lessons 7.1–7.5.</p>

<h3>🎬 Scenario</h3>
<p>Continuing our shared course project from <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> through <a href="/courses/socket-io/learn?lessonSlug=io-lab-6">Lab 6</a>, your team enters <strong>LabFlow Live Desk (Sprint 7)</strong>. Students debugging STM32/ESP32 kits in the lab want a one-click call button inside their support thread, plus a 4–5 person capstone review call room. Your tech lead hands you five urgent staging tickets right before the demo:</p>
<ul>
<li><strong>Ticket 1 (Architecture split &amp; the Socket.IO video trap — Lesson 7.1):</strong> A junior dev wants to stream <code>MediaRecorder</code> binary chunks (100 KB every 100 ms) through <code>socket.emit('media:chunk', buf)</code> "because we already have Socket.IO." Before rejecting it in code review, you must measure exact server bytes on <code>io.engine</code> comparing 1-on-1 WebRTC signalling (28 frames) against streaming binary media to 1 viewer and 5 viewers.</li>
<li><strong>Ticket 2 (Corrupted SDP offers &amp; silent calls from dropped ICE — Lesson 7.2):</strong> Someone added a server middleware to "force H.264" by regex-rewriting <code>m=video</code> in <code>call:offer</code>, breaking SHA-256 integrity of the relayed SDP. Meanwhile, the client's ICE handler drops trickle ICE candidates that arrive before <code>setRemoteDescription()</code> finishes — reproducing the exact real-world bug where a call connects with zero audio.</li>
<li><strong>Ticket 3 (Offline ringing into the void, multi-tab misfires &amp; ghost calls — Lesson 7.3):</strong> <code>call:offer</code> skips the <code>socket.rooms.has('thread:' + threadId)</code> authorization check, skips <code>call:busy</code>, never checks whether the callee's <code>user:</code> room has any online socket, and has no server-side ring timeout. Worse, when Binh opens 2 tabs and answers on Tab 1, Tab 2 keeps ringing — closing Tab 2 fires <code>call:end</code> and kills Tab 1's active call; conversely, crashing Tab 1 while Tab 2 stays open leaves An stuck in a ghost call forever.</li>
<li><strong>Ticket 4 (<code>401 Unauthorized</code> from coturn &amp; wrong TURN budget — Lesson 7.4):</strong> The starter's <code>GET /api/ice-servers</code> formats TURN usernames as <code>&#36;{userId}-&#36;{nowMs}</code> (which coturn rejects with <code>401</code>) and — as a planted lab-starter security bug — falls back to a hardcoded password when <code>TURN_SECRET</code> is empty. On top of that, the capacity estimator ignores Symmetric NAT fallback, forgets TURN relays <em>both</em> directions, and reads coturn's <code>max-bps=128000</code> as <code>0.128 Mbps</code> instead of bytes/sec (<code>1.024 Mbps</code>).</li>
<li><strong>Ticket 5 (Group call math &amp; leaky SFU control plane — Lesson 7.5):</strong> For <code>N = 5</code> lab teammates, the planning helper double-counts Mesh connections as <code>N*(N-1)</code> and underestimates SFU server outbound as <code>N * stream</code> instead of <code>N * (N-1) * stream</code>. Meanwhile, the Socket.IO <code>/sfu</code> control plane forgets to send <code>existingProducers</code> on join, never notifies other peers on <code>sfu:produce</code>, and leaks transports and producers on <code>disconnect</code>.</li>
</ul>

<div class="note-ct"><strong>Real cuongthai.com incidents vs. planted lab bugs:</strong> Most scenarios here come directly from real code and measurements on <strong>cuongthai.com</strong> (Socket.IO 4.8.3 + coturn 4.6 + mediasoup 3.32.2): <code>src/socket/call.socket.ts</code> (281 lines, 5 events + <code>disconnect</code>, 28 signalling frames / ~30.6 KB vs 1.52 MB video + 89 KB audio over UDP); real git commits <code>0852eb4ed</code> (calling an offline user rang silently for 45 s) and <code>680cd2323</code> (caller discarded ICE candidates so neither side heard audio); Lesson 7.3's measured bugs <code>haitab.mjs</code> (closing ringing Tab 2 hung up Tab 1) and <code>sap.mjs</code> (Tab 1 crashing left a ghost call); and Lesson 7.4's live measurements of <code>GET /api/v1/messages/ice-servers</code> (<code>src/routes/messages.routes.ts:451-453</code>, which safely degrades to STUN-only when <code>TURN_SECRET</code> is missing), the broken <code>&#36;{userId}-&#36;{Date.now()}</code> web-snippet format tested against real coturn, and <code>coturn/turnserver.conf</code> (<code>max-bps=128000</code> bytes/sec &approx; 1.024 Mbps, <code>denied-peer-ip=172.16.0.0-172.31.255.255</code>). By contrast, the hardcoded <code>'static-dev-password'</code> fallback in Ticket 4 and the query-based <code>GET /api/ice-servers?userId=</code> shortcut are <strong>lab-only planted bugs/simplifications</strong> added in the starter kit for practice — they did <em>not</em> exist in cuongthai.com.</div>

<p><strong>Everyday mental model:</strong> Think of <strong>Signalling vs. Media</strong> like a front-desk receptionist versus a face-to-face meeting: Socket.IO is the receptionist passing sticky notes with phone numbers and room codes (a few KB), while WebRTC is the two people talking directly over UDP (1–2 Mbps) — if you force the receptionist to repeat every word spoken in 1,000 meetings, the front desk collapses. <strong>SDP</strong> is the menu card of audio/video codecs each peer speaks, and <strong>ICE candidates</strong> are the address book of ways to reach you (<code>host</code> = office room inside the same LAN, <code>srflx</code> = street address seen by STUN, <code>relay</code> = neutral courier hub when Symmetric NAT hides your buzzer code). Finally, <strong>Mesh vs. SFU</strong> is shouting separate copies to 4 teammates at once (Mesh upload explodes as <code>O(N)</code> per peer) versus speaking once into a conference-room microphone while the room amplifier forwards it to everyone else (SFU keeps each peer's upload <code>O(1)</code> and shifts <code>O(N&sup2;)</code> fanout onto the server).</p>

<p><strong>Security &amp; attacker angle:</strong> Skipping <code>socket.rooms.has('thread:' + threadId)</code> lets any authenticated user spoof a <code>threadId</code> and ring strangers across the platform. Even more dangerous is misconfiguring TURN: if you ship static credentials (or leak a hardcoded dev password when <code>TURN_SECRET</code> is unset, or accidentally pass <code>Date.now()</code> in milliseconds so coturn treats the expiry as year ~58,838), an attacker who scrapes your client bundle turns your VPS into an open media proxy, burning gigabytes of paid egress. That is why production coturn pairs short-lived 10-minute HMAC-SHA1 credentials (<code>use-auth-secret</code>) with <code>user-quota</code>, <code>max-bps</code>, and <code>denied-peer-ip</code> blocking internal ranges (<code>172.16.0.0-172.31.255.255</code>) to stop SSRF into your Docker/VPS network.</p>

<p><strong>Chapter 7 lessons practiced in this lab:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-7-1-signalling">7.1 Signalling: what Socket.IO does in a video call</a> · <a href="/courses/socket-io/learn?lessonSlug=io-7-2-sdp-ice">7.2 SDP and ICE: what is inside the relayed packets</a> · <a href="/courses/socket-io/learn?lessonSlug=io-7-3-room-call">7.3 Room semantics: incoming, ringing, busy</a> · <a href="/courses/socket-io/learn?lessonSlug=io-7-4-turn">7.4 TURN and NAT: when peer-to-peer fails</a> · <a href="/courses/socket-io/learn?lessonSlug=io-7-5-sfu">7.5 Group calls: SFU is a different beast</a>. <em>Related lessons:</em> <a href="/courses/socket-io/learn?lessonSlug=io-3-1-room">3.1 Rooms</a>, <a href="/courses/socket-io/learn?lessonSlug=io-3-5-event-name">3.5 Event naming</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">4.3 Multi-tab presence</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-5-1-udp">Networking 5.1 UDP</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-3-nat">Networking 2.3 NAT &amp; Docker networks</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-4-webrtc">Networking 9.4 WebRTC, STUN &amp; TURN</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3 Firewall &amp; UDP ports</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-4-chi-phi-doi-nha-cung-cap">Deploy VPS 14.4 Bandwidth &amp; server cost</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 Event loop blocking</a>, and <a href="/courses/react/learn?lessonSlug=rx-4-1-use-effect">React 4.1 useEffect &amp; cleanup</a>. <strong>Estimated time:</strong> 90–120 minutes.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Diagnose 5 Sprint 7 bugs</span><span class="lz-d">Run <code>kiem-thu.mjs diagnose</code> on untouched starter code, trace all 5 failures to Lessons 7.1–7.5, and record root causes.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Measure signalling vs media</span><span class="lz-d">Finish <code>do-bao-hieu-vs-media.mjs</code> on port <code>19170</code> to contrast 28 signalling frames (~3.3 KB) with 1-viewer and 5-viewer media traps.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Fix dumb SDP/ICE relay</span><span class="lz-d">Remove SDP munging (matching SHA-256), parse SDP &amp; ICE read-only, and queue early trickle ICE candidates.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Harden call room semantics</span><span class="lz-d">Enforce thread auth, busy/offline checks, server ring timeout, multi-tab <code>answered-elsewhere</code>, and ghost-call cleanup.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Sign TURN HMAC &amp; cost</span><span class="lz-d">Fix <code>GET /api/ice-servers</code> with coturn HMAC-SHA1 seconds expiry, NAT relay path selection, and TURN cost/<code>max-bps</code> math.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Build SFU control plane</span><span class="lz-d">Fix Mesh vs SFU O(N&sup2;) formulas and wire the Socket.IO <code>/sfu</code> join/produce/consume/disconnect lifecycle with zero leaks.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Control Plane — Socket.IO 4.8.3 (<code>call:*</code> &amp; <code>/sfu</code>)</span><span class="lz-v">Routes 1-on-1 call offers/answers/ICE via <code>user:</code> rooms, guards access via <code>thread:</code> rooms, manages ring timers &amp; disconnect cleanup, and coordinates SFU transports/producers/consumers.</span></div>
<div class="lz-layer"><span class="lz-k">Credential Edge — HTTP <code>GET /api/ice-servers</code></span><span class="lz-v">Mints short-lived (600 s) coturn <code>use-auth-secret</code> HMAC-SHA1 credentials on demand; degrades safely to STUN-only when <code>TURN_SECRET</code> is absent.</span></div>
<div class="lz-layer"><span class="lz-k">Data Plane (WebRTC P2P / TURN / SFU — outside Socket.IO)</span><span class="lz-v">Carries 1–2 Mbps RTP/UDP audio &amp; video directly peer-to-peer (~85%), via TURN relay behind Symmetric NAT (~15%), or through an SFU (mediasoup/LiveKit) for group calls (<code>N &ge; 4</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Node.js Lab Harness (<code>socket.io-client</code> 4.8.3, ports <code>19170–19174</code>)</span><span class="lz-v">Simulates multiple users, dual browser tabs, SDP/ICE wire payloads, coturn credential checks, and 4-peer SFU rooms deterministically with zero browser or Docker dependencies.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you will be able to:</p>
<ul>
<li>Measure exact <code>io.engine</code> packet counts and wire bytes to prove why WebRTC media must never be streamed over Socket.IO and why signalling stays tiny (~3–30 KB per call).</li>
<li>Keep a signalling server strictly dumb (byte-identical SDP SHA-256 with zero SDP munging), inspect SDP codecs and ICE candidate types (<code>host</code> / <code>srflx</code> / <code>relay</code>) read-only, and buffer early trickle ICE candidates before <code>setRemoteDescription()</code>.</li>
<li>Implement production-grade 1-on-1 call room state transitions: <code>thread:</code> authorization, <code>call:busy</code> (<code>self</code> vs <code>peer</code>), instant <code>offline</code> rejection, server-side ringing timeout, multi-tab <code>call:answered-elsewhere</code> protection, and owning-socket disconnect cleanup with zero ghost calls.</li>
<li>Serve short-lived coturn HMAC-SHA1 credentials over HTTP (<code>&lt;expirySec&gt;:&lt;userId&gt;</code>), diagnose all 6 credential failure modes including the milliseconds trap, classify NAT traversal paths, and budget TURN egress and <code>max-bps</code> (bytes/sec) accurately.</li>
<li>Calculate Mesh vs. SFU upload/outbound scaling accurately and implement a clean Socket.IO <code>/sfu</code> signalling control plane (join, transport, connect, produce, consume, resume, disconnect cleanup).</li>
</ul>
<div class="callout ok"><p><strong>Done when (entire lab):</strong></p>
<ul>
<li>Task 1: running <code>node chay/io-lab-7/khoi-dau/kiem-thu.mjs diagnose</code> on untouched starter code outputs <code>0/4 nhiem vu PASS</code>, and you map all 5 failures to their root causes before editing any file.</li>
<li>Task 2: running your edited <code>chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs</code> matches <code>chay/io-lab-7/giai/task2-do-bao-hieu-vs-media.txt</code> byte-for-byte (<code>diff -u</code> exits <code>0</code>).</li>
<li>Tasks 3–6: running <code>node chay/io-lab-7/khoi-dau/kiem-thu.mjs all</code> prints <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> and exits with code <code>0</code>.</li>
<li>All scripts use only ports <code>19170–19174</code> (within <code>19150–19199</code>), need no browser, Redis, or Docker, and exit cleanly without leftover background processes.</li>
</ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>System requirements:</strong> Only <strong>Node.js 22+</strong> on macOS, Windows, or Linux. No browser, no camera, no Redis, and no Docker are needed — every experiment runs with real <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3, <code>node:http</code>, and <code>node:crypto</code>. All expected outputs below were captured live on the authoring machine (macOS arm64, Node v26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3) and are 100% deterministic across runs.</p>



<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) from any folder — it creates <code>lab-io-7/</code>, moves into it, and every later command in this lab runs from there. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete io-lab-7 starter kit (3 starter files)
mkdir -p lab-io-7 &amp;&amp; cd lab-io-7
mkdir -p chay/io-lab-7/khoi-dau

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-io-7",
  "private": true,
  "type": "module",
  "dependencies": {
    "socket.io": "4.8.3",
    "socket.io-client": "4.8.3"
  }
}
EOF

cat &gt; chay/io-lab-7/khoi-dau/call-signaling.mjs &lt;&lt;'EOF'
// call-signaling.mjs — Broken STARTER code for LabFlow Live Desk (Sprint 7)
// Edit ONLY the TODO blocks in this file to pass Tasks 3, 4, 5, and 6.

import crypto from 'node:crypto';
import http from 'node:http';

// ============================================================================
// Shared realistic Unified Plan SDP fixtures (Audio + Video)
// ============================================================================

export const SAMPLE_VIDEO_SDP = [
  'v=0',
  'o=- 4611751892845391000 2 IN IP4 127.0.0.1',
  's=-',
  't=0 0',
  'a=group:BUNDLE 0 1',
  'm=audio 9 UDP/TLS/RTP/SAVPF 111 0',
  'c=IN IP4 0.0.0.0',
  'a=ice-ufrag:6DpA',
  'a=ice-pwd:labflowIcePwdSecretValue24Ch',
  'a=fingerprint:sha-256 01:E7:C3:F1:A9:71:44:22:99:AA:BB:CC:DD:EE:FF:00',
  'a=setup:actpass',
  'a=mid:0',
  'a=rtpmap:111 opus/48000/2',
  'a=rtpmap:0 PCMU/8000',
  'm=video 9 UDP/TLS/RTP/SAVPF 96 97 103 98',
  'c=IN IP4 0.0.0.0',
  'a=ice-ufrag:6DpA',
  'a=ice-pwd:labflowIcePwdSecretValue24Ch',
  'a=fingerprint:sha-256 01:E7:C3:F1:A9:71:44:22:99:AA:BB:CC:DD:EE:FF:00',
  'a=setup:actpass',
  'a=mid:1',
  'a=rtpmap:96 VP8/90000',
  'a=rtpmap:97 VP9/90000',
  'a=rtpmap:103 H264/90000',
  'a=rtpmap:98 AV1/90000',
].join('&#92;r&#92;n');

export const SAMPLE_ANSWER_SDP = [
  'v=0',
  'o=- 8822751892845391001 2 IN IP4 127.0.0.1',
  's=-',
  't=0 0',
  'a=group:BUNDLE 0 1',
  'm=audio 9 UDP/TLS/RTP/SAVPF 111',
  'c=IN IP4 0.0.0.0',
  'a=ice-ufrag:9KqZ',
  'a=ice-pwd:labflowAnswerPwdSecretValue24',
  'a=fingerprint:sha-256 AA:BB:CC:DD:11:22:33:44:55:66:77:88:99:00:AB:CD',
  'a=setup:active',
  'a=mid:0',
  'a=rtpmap:111 opus/48000/2',
  'm=video 9 UDP/TLS/RTP/SAVPF 96',
  'c=IN IP4 0.0.0.0',
  'a=ice-ufrag:9KqZ',
  'a=ice-pwd:labflowAnswerPwdSecretValue24',
  'a=fingerprint:sha-256 AA:BB:CC:DD:11:22:33:44:55:66:77:88:99:00:AB:CD',
  'a=setup:active',
  'a=mid:1',
  'a=rtpmap:96 VP8/90000',
].join('&#92;r&#92;n');

export function sha256Short(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex').slice(0, 12);
}

// ============================================================================
// TASK 3 (Lesson 7.2): Dumb SDP/ICE Relay, Read-Only Inspectors &amp; ICE Queue
// ============================================================================

export function createSdpRelayMiddleware() {
  // TODO (Task 3a): Server MUST NOT munge SDP! Remove the broken H.264 rewrite
  // and pass every packet through untouched via next().
  return (packet, next) =&gt; {
    const [ev, payload] = packet;
    if (ev === 'call:offer' &amp;&amp; payload?.sdp &amp;&amp; typeof payload.sdp === 'string') {
      // BUG: SDP munging strips codecs from m=video, breaking Unified Plan negotiation!
      payload.sdp = payload.sdp.replace(/(m=video &#92;d+ &#92;S+) [&#92;d ]+/, '&#36;1 103');
    }
    next();
  };
}

export function inspectSdp(sdpText) {
  // TODO (Task 3b): Parse SDP in read-only mode (never mutate caller data).
  // Return { media, audioCodecs, videoCodecs, hasIceUfrag, hasFingerprint, bytes, lines }.
  return {
    media: [],
    audioCodecs: [],
    videoCodecs: [],
    hasIceUfrag: false,
    hasFingerprint: false,
    bytes: 0,
    lines: 0,
  };
}

export function classifyIceCandidate(candidateLine) {
  // TODO (Task 3c): Parse a standard ICE candidate string like:
  // "candidate:3898807740 1 udp 1686052607 203.0.113.10 56685 typ srflx raddr 192.168.1.42 rport 51234"
  // Return { type, protocol, ip, port, priority }.
  return {
    type: 'unknown',
    protocol: 'unknown',
    ip: null,
    port: null,
    priority: null,
  };
}

export function createIceCandidateQueue(applyCandidateFn) {
  let ready = false;
  const pending = [];
  let appliedCount = 0;
  let droppedCount = 0;

  return {
    push(candidate) {
      if (!candidate) return 'end';
      // TODO (Task 3d): If !ready, buffer candidate in pending[] instead of dropping it!
      // Fixes cuongthai.com commit 680cd2323 (early trickle ICE candidates lost).
      if (!ready) {
        droppedCount++;
        return 'dropped';
      }
      applyCandidateFn(candidate);
      appliedCount++;
      return 'applied';
    },
    markRemoteDescriptionReady() {
      ready = true;
      // TODO (Task 3d): Flush all buffered candidates in FIFO order via applyCandidateFn
      // and return how many were flushed.
      return 0;
    },
    stats() {
      return {
        ready,
        bufferedCount: pending.length,
        appliedCount,
        droppedCount,
      };
    },
  };
}

// ============================================================================
// TASK 4 (Lesson 7.3): Call Room Semantics, Timeout, Multi-Tab &amp; Ghost Cleanup
// ============================================================================

export function createCallState() {
  return {
    calls: new Map(),      // callId -&gt; { callId, threadId, callerId, calleeId, callerSocketId, calleeSocketId, status, timer }
    userToCall: new Map(), // userId -&gt; callId
  };
}

export function registerCallSignaling(io, socket, user, state, opts = {}) {
  const { ringTimeoutMs = 45_000 } = opts;

  function endCall(call, reason) {
    if (call.timer) {
      clearTimeout(call.timer);
      call.timer = null;
    }
    state.calls.delete(call.callId);
    state.userToCall.delete(call.callerId);
    state.userToCall.delete(call.calleeId);
    io.to(&#96;user:&#36;{call.callerId}&#96;).emit('call:end', {
      callId: call.callId,
      threadId: call.threadId,
      reason,
    });
    io.to(&#96;user:&#36;{call.calleeId}&#96;).emit('call:end', {
      callId: call.callId,
      threadId: call.threadId,
      reason,
    });
  }

  // TODO (Task 4a, 4b, 4c, 4d-busy):
  // - 4a (thread auth): allow call:offer only if caller joined thread:&lt;threadId&gt;, else emit 'call:error' { code: 'FORBIDDEN_THREAD', threadId }.
  // - 4d-busy (busy guard): reject with 'call:busy' { threadId, who: 'self' | 'peer' } if either user is already in a call.
  // - 4b (offline guard): if callee has 0 sockets in user:&lt;toUserId&gt;, emit 'call:end' { callId: null, threadId, reason: 'offline' } immediately.
  // - 4c (ring timeout): start a server-side ringTimeoutMs timer that ends an unanswered ringing call with reason 'no-answer'.
  socket.on('call:offer', ({ threadId, toUserId, sdp, withVideo = true }) =&gt; {
    const callId = crypto.randomUUID();
    const call = {
      callId,
      threadId,
      callerId: user.id,
      calleeId: toUserId,
      callerSocketId: socket.id,
      calleeSocketId: null,
      status: 'ringing',
      timer: null,
    };
    state.calls.set(callId, call);
    state.userToCall.set(user.id, callId);
    state.userToCall.set(toUserId, callId);

    socket.emit('call:ringing', { callId, threadId, toUserId });
    io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:incoming', {
      callId,
      threadId,
      fromUserId: user.id,
      fromName: user.name,
      sdp,
      withVideo: Boolean(withVideo),
    });
  });

  // TODO (Task 4c-clear, 4d-multitab): On call:answer, clear the ringing timer,
  // record the answering tab as calleeSocketId, relay 'call:answered' to caller,
  // and notify callee's OTHER tabs via 'call:answered-elsewhere' { callId } so they stop ringing.
  socket.on('call:answer', ({ callId, sdp }) =&gt; {
    const call = state.calls.get(callId);
    if (!call || call.calleeId !== user.id || call.status !== 'ringing') return;
    call.status = 'active';
    call.calleeSocketId = socket.id;
    io.to(&#96;user:&#36;{call.callerId}&#96;).emit('call:answered', { callId, sdp });
  });

  socket.on('call:ice', ({ callId, candidate }) =&gt; {
    const call = state.calls.get(callId);
    if (!call) return;
    if (call.callerId !== user.id &amp;&amp; call.calleeId !== user.id) return;
    const otherUserId = call.callerId === user.id ? call.calleeId : call.callerId;
    io.to(&#96;user:&#36;{otherUserId}&#96;).emit('call:ice', {
      callId,
      fromUserId: user.id,
      candidate,
    });
  });

  socket.on('call:reject', ({ callId }) =&gt; {
    const call = state.calls.get(callId);
    if (!call || call.calleeId !== user.id || call.status !== 'ringing') return;
    endCall(call, 'rejected');
  });

  // TODO (Task 4d-stale-tab): Once a call is 'active', ignore stale 'call:end'
  // emitted by non-owning tabs (only callerSocketId or calleeSocketId may hang up).
  socket.on('call:end', ({ callId }) =&gt; {
    const call = state.calls.get(callId);
    if (!call) return;
    if (call.callerId !== user.id &amp;&amp; call.calleeId !== user.id) return;
    endCall(call, 'hangup');
  });

  // TODO (Task 4e): Fix ghost-call cleanup on disconnect!
  // - While 'active': end the call with 'peer-disconnected' whenever the CALL-OWNING tab disconnects
  //   (even if that user still has another idle tab open), and ignore idle-tab disconnects.
  // - While 'ringing': end if the caller tab drops, OR if the callee has no remaining tabs online.
  socket.on('disconnect', () =&gt; {
    const callId = state.userToCall.get(user.id);
    if (!callId) return;
    const call = state.calls.get(callId);
    if (!call) return;

    // BUG (mirrors sap.mjs in Lesson 7.3): checks only if user has ANY other socket left!
    const room = io.sockets.adapter.rooms.get(&#96;user:&#36;{user.id}&#96;);
    if (room &amp;&amp; room.size &gt; 0) return;
    endCall(call, 'peer-disconnected');
  });
}

// ============================================================================
// TASK 5 (Lesson 7.4): TURN Short-Lived HMAC-SHA1, NAT Path &amp; Cost Calculator
// ============================================================================

export function generateTurnCredentials({
  userId,
  secret,
  turnUrl = 'turn:turn.labflow.local:3478?transport=udp',
  stunUrl = 'stun:stun.l.google.com:19302',
  ttlSec = 600,
  nowMs = Date.now(),
}) {
  // TODO (Task 5a): Implement coturn use-auth-secret short-lived credentials.
  // - If secret is missing, degrade safely to STUN-only ({ iceServers: ..., turn: false }) — never leak a static password!
  // - Otherwise mint a Unix-seconds expiry username + base64 HMAC-SHA1 credential compatible with coturn.
  // Note: 'static-dev-password' below is a planted lab-starter bug (real cuongthai.com degrades to STUN-only).
  const username = &#96;&#36;{userId}-&#36;{nowMs}&#96;; // BUG: wrong format &amp; uses milliseconds!
  const credential = secret
    ? crypto.createHmac('sha1', secret).update(username).digest('base64')
    : 'static-dev-password'; // PLANTED LAB BUG: leaks static password when secret missing!
  return {
    iceServers: [
      ...(stunUrl ? [{ urls: stunUrl }] : []),
      { urls: turnUrl, username, credential },
    ],
    turn: true,
    expiresAtSec: nowMs,
  };
}

// Provided coturn-compatible verifier (used by Task 5 tests — do not break)
export function verifyTurnCredential({
  username,
  credential,
  secret,
  nowMs = Date.now(),
  maxTtlSec = 86_400,
}) {
  const m = String(username ?? '').match(/^(&#92;d+):([^:]+)&#36;/);
  if (!m) {
    return { ok: false, code: 401, reason: 'invalid-format' };
  }
  const expirySec = Number(m[1]);
  const userId = m[2];
  const nowSec = Math.floor(nowMs / 1000);

  if (expirySec &gt; nowSec + maxTtlSec) {
    return { ok: false, code: 400, reason: 'expiry-in-milliseconds-or-too-far' };
  }
  if (expirySec &lt;= nowSec) {
    return { ok: false, code: 401, reason: 'expired' };
  }

  const expected = crypto.createHmac('sha1', secret).update(username).digest('base64');
  const a = Buffer.from(String(credential ?? ''), 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, code: 401, reason: 'invalid-hmac' };
  }
  return { ok: true, code: 200, reason: 'ok', userId, expiresInSec: expirySec - nowSec };
}

// Lab-only HTTP shortcut: takes ?userId= from query string to keep the lab dependency-free.
// WARNING: In production (e.g., cuongthai.com GET /api/v1/messages/ice-servers), ALWAYS read userId
// from the authenticated JWT/session — NEVER trust a client-supplied query parameter!
export function createIceServersHttpApp({ secret, turnUrl, stunUrl, ttlSec = 600, getNowMs = () =&gt; Date.now() }) {
  return http.createServer((req, res) =&gt; {
    const u = new URL(req.url, 'http://127.0.0.1');
    if (req.method === 'GET' &amp;&amp; u.pathname === '/api/ice-servers') {
      const userId = u.searchParams.get('userId');
      if (!userId) {
        res.writeHead(400, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ ok: false, error: 'missing-userId' }));
      }
      const data = generateTurnCredentials({
        userId,
        secret,
        turnUrl,
        stunUrl,
        ttlSec,
        nowMs: getNowMs(),
      });
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, data }));
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: 'not-found' }));
  });
}

export function selectIcePath(callerNat, calleeNat, hasTurn) {
  // TODO (Task 5b): Simplified pairwise NAT model (extending Lesson 7.4's overview):
  // Symmetric NAT changes its external port per destination, so hole-punching fails when
  // paired with another 'symmetric' NAT or a 'port-restricted' NAT (return 'relay' if hasTurn, else 'failed').
  // Permissive peers ('full-cone', 'restricted') or non-symmetric pairs can use 'p2p-srflx'.
  return 'p2p-srflx';
}

export function estimateTurnCost({
  monthlyCallMinutes,
  turnFallbackRate = 0.15,
  videoKbpsPerDir = 1000,
  managedPricePerGb = 0.4,
  coturnMaxBpsBytesPerSec = 128_000,
}) {
  // TODO (Task 5c): Compute monthly TURN relay minutes, two-way egress kbps &amp; GB (rounded to 2 decimals),
  // managed monthly USD (rounded to 2 decimals), and coturn max-bps converted from bytes/sec to Mbps (3 decimals).
  return {
    turnMinutes: monthlyCallMinutes,
    totalEgressKbps: videoKbpsPerDir,
    totalEgressGb: 0,
    managedMonthlyUsd: 0,
    coturnMaxMbpsPerSessionDir: Number((coturnMaxBpsBytesPerSec / 1_000_000).toFixed(3)),
  };
}

// ============================================================================
// TASK 6 (Lesson 7.5): Group Call Mesh vs SFU Math &amp; Socket.IO SFU Control Plane
// ============================================================================

export function calculateGroupCallTopology(n, streamMbps = 1.5) {
  // TODO (Task 6a): Fix Mesh distinct connection count, SFU server outbound fanout,
  // and architecture recommendation ('mesh' for n&lt;=2, 'mesh-borderline' for n===3, 'sfu' for n&gt;=4).
  return {
    n,
    mesh: {
      peerConnectionsPerPeer: n - 1,
      totalRoomConnections: n * (n - 1), // BUG: double counts bidirectional connections
      totalUnidirectionalStreams: n * (n - 1),
      uploadMbpsPerPeer: Number(((n - 1) * streamMbps).toFixed(2)),
      downloadMbpsPerPeer: Number(((n - 1) * streamMbps).toFixed(2)),
    },
    sfu: {
      uploadMbpsPerPeer: Number(streamMbps.toFixed(2)),
      downloadMbpsPerPeer: Number(((n - 1) * streamMbps).toFixed(2)),
      serverInboundMbps: Number((n * streamMbps).toFixed(2)),
      serverOutboundMbps: Number((n * streamMbps).toFixed(2)), // BUG: forgot (n - 1) fanout!
    },
    recommendation: 'mesh',
  };
}

export function registerSfuControlPlane(nsp) {
  const transports = new Map(); // transportId -&gt; { id, direction, ownerSocketId, roomId, connected }
  const producers = new Map();  // producerId -&gt; { id, kind, ownerSocketId, ownerLabel, roomId }
  const consumers = new Map();  // consumerId -&gt; { id, producerId, kind, ownerSocketId, paused }
  let idSeq = 0;

  // TODO (Task 6b): Complete the Socket.IO SFU control plane:
  // 1) sfu:join: join roomId, save socket.data.sfu = { roomId, peerLabel },
  //    return existingProducers (other sockets in roomId) + routerRtpCapabilities.
  // 2) sfu:transport: create &amp; track transport, return params via ack.
  // 3) sfu:connect: mark transport connected = true, ack({ ok: true }).
  // 4) sfu:produce: create &amp; track producer, ack({ producerId }),
  //    emit 'sfu:new-producer' to socket.to(roomId) (NEVER to self!).
  // 5) sfu:consume: verify producer in same room &amp; transport owned by socket, create paused consumer, ack.
  // 6) sfu:resume: set consumer.paused = false, ack({ ok: true, consumerId, paused: false }).
  // 7) disconnect: delete all transports/consumers/producers owned by socket and emit
  //    'sfu:producer-closed' { producerId, ownerLabel } to socket.to(roomId).
  nsp.on('connection', (socket) =&gt; {
    socket.on('sfu:join', ({ roomId, peerLabel }, ack) =&gt; {
      socket.join(roomId);
      socket.data.sfu = { roomId, peerLabel };
      if (typeof ack === 'function') {
        ack({
          routerRtpCapabilities: { codecs: ['audio/opus', 'video/VP8'] },
          existingProducers: [], // BUG: forgot to return existing producers in roomId!
        });
      }
    });

    socket.on('sfu:transport', ({ direction }, ack) =&gt; {
      const id = &#96;tr-&#36;{++idSeq}&#96;;
      const roomId = socket.data.sfu?.roomId ?? null;
      transports.set(id, { id, direction, ownerSocketId: socket.id, roomId, connected: false });
      if (typeof ack === 'function') {
        ack({
          id,
          direction,
          iceParameters: { usernameFragment: &#96;ufrag-&#36;{id}&#96; },
          dtlsParameters: { role: 'auto' },
        });
      }
    });

    socket.on('sfu:connect', ({ transportId }, ack) =&gt; {
      const t = transports.get(transportId);
      if (!t || t.ownerSocketId !== socket.id) {
        if (typeof ack === 'function') ack({ ok: false, error: 'transport-not-found' });
        return;
      }
      t.connected = true;
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('sfu:produce', ({ transportId, kind }, ack) =&gt; {
      const t = transports.get(transportId);
      const meta = socket.data.sfu;
      if (!t || t.ownerSocketId !== socket.id || !meta) {
        if (typeof ack === 'function') ack({ ok: false, error: 'invalid-transport' });
        return;
      }
      const id = &#96;prod-&#36;{++idSeq}&#96;;
      producers.set(id, { id, kind, ownerSocketId: socket.id, ownerLabel: meta.peerLabel, roomId: meta.roomId });
      if (typeof ack === 'function') ack({ ok: true, producerId: id });
      // BUG: forgot socket.to(meta.roomId).emit('sfu:new-producer', ...)
    });

    socket.on('sfu:consume', ({ transportId, producerId }, ack) =&gt; {
      const t = transports.get(transportId);
      const p = producers.get(producerId);
      const meta = socket.data.sfu;
      if (!t || t.ownerSocketId !== socket.id || !p || !meta || p.roomId !== meta.roomId) {
        if (typeof ack === 'function') ack({ ok: false, error: 'cannot-consume' });
        return;
      }
      const id = &#96;cons-&#36;{++idSeq}&#96;;
      consumers.set(id, { id, producerId, kind: p.kind, ownerSocketId: socket.id, paused: true });
      if (typeof ack === 'function') {
        ack({ ok: true, consumerId: id, producerId, kind: p.kind, paused: true });
      }
    });

    socket.on('sfu:resume', ({ consumerId }, ack) =&gt; {
      const c = consumers.get(consumerId);
      if (!c || c.ownerSocketId !== socket.id) {
        if (typeof ack === 'function') ack({ ok: false, error: 'consumer-not-found' });
        return;
      }
      c.paused = false;
      if (typeof ack === 'function') ack({ ok: true, consumerId, paused: false });
    });

    socket.on('disconnect', () =&gt; {
      // BUG: leaks transports, consumers, and producers; never notifies room!
    });
  });

  return {
    getStats() {
      return {
        transports: transports.size,
        producers: producers.size,
        consumers: consumers.size,
      };
    },
  };
}
EOF

cat &gt; chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs &lt;&lt;'EOF'
// do-bao-hieu-vs-media.mjs — Starter Task 2 (Lesson 7.1)
// Run from workspace root: node chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs
// Uses ONLY port 19170 (inside 19150-19199) and exits cleanly.

import http from 'node:http';
import { Server } from 'socket.io';
import { io as ioc } from 'socket.io-client';
import { SAMPLE_VIDEO_SDP, SAMPLE_ANSWER_SDP } from './call-signaling.mjs';

const PORT = 19170;
const KILL_TIMER = setTimeout(() =&gt; {
  console.error('TIMEOUT: script exceeded 25s');
  process.exit(1);
}, 25_000);
KILL_TIMER.unref();

const SAMPLE_ICE_LINES = [
  'candidate:1467250027 1 udp 2122260223 192.168.1.42 51234 typ host generation 0',
  'candidate:1467250028 1 udp 2122194687 10.0.0.5 52111 typ host generation 0',
  'candidate:3898807740 1 udp 1686052607 203.0.113.10 56685 typ srflx raddr 192.168.1.42 rport 51234',
  'candidate:3898807741 1 udp 1685987071 203.0.113.10 55279 typ srflx raddr 10.0.0.5 rport 52111',
  'candidate:1855263000 1 udp 58597375 198.51.100.20 49167 typ relay raddr 203.0.113.10 rport 56685',
  'candidate:1855263001 1 udp 58662911 198.51.100.20 49168 typ relay raddr 203.0.113.10 rport 55279',
  'candidate:2100000001 1 tcp 1518280447 192.168.1.42 9 typ host tcptype active',
  'candidate:2100000002 1 tcp 1518214911 10.0.0.5 9 typ host tcptype active',
];

function connectClient(userId, name) {
  return new Promise((resolve, reject) =&gt; {
    const s = ioc(&#96;http://127.0.0.1:&#36;{PORT}&#96;, {
      transports: ['websocket'],
      auth: { userId, name },
      reconnection: false,
    });
    s.once('connect', () =&gt; resolve(s));
    s.once('connect_error', reject);
  });
}

function waitEvent(socket, event) {
  return new Promise((resolve) =&gt; socket.once(event, resolve));
}

function packetBytes(data) {
  if (typeof data === 'string') return Buffer.byteLength(data, 'utf8');
  if (Buffer.isBuffer(data)) return data.length;
  if (data instanceof ArrayBuffer) return data.byteLength;
  if (ArrayBuffer.isView(data)) return data.byteLength;
  return 0;
}

async function run() {
  const httpServer = http.createServer();
  const io = new Server(httpServer, { maxHttpBufferSize: 1e7 });

  // Wire byte counters on engine.io (same pattern as may.ts in Lesson 7.1)
  const wire = { inFrames: 0, outFrames: 0, inBytes: 0, outBytes: 0 };
  const resetWire = () =&gt; {
    wire.inFrames = 0;
    wire.outFrames = 0;
    wire.inBytes = 0;
    wire.outBytes = 0;
  };

  // TODO (Task 2a): attach io.engine.on('connection', (raw) =&gt; ...)
  // Count every incoming packet ('packet') and outgoing packet ('packetCreate')
  // when packet.type === 'message' into wire.inFrames/inBytes and wire.outFrames/outBytes.

  io.use((socket, next) =&gt; {
    const { userId, name } = socket.handshake.auth ?? {};
    if (!userId) return next(new Error('unauthorized'));
    socket.data.user = { id: Number(userId), name: String(name ?? userId) };
    next();
  });

  io.on('connection', (socket) =&gt; {
    const user = socket.data.user;
    socket.join(&#96;user:&#36;{user.id}&#96;);

    // Minimal 1-on-1 signaling relay for Scenario A
    socket.on('call:offer', ({ callId, toUserId, sdp }) =&gt; {
      socket.emit('call:ringing', { callId });
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:incoming', { callId, fromUserId: user.id, sdp });
    });
    socket.on('call:answer', ({ callId, toUserId, sdp }) =&gt; {
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:answered', { callId, sdp });
    });
    socket.on('call:ice', ({ callId, toUserId, candidate }) =&gt; {
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:ice', { callId, candidate });
    });
    socket.on('call:end', ({ callId, toUserId }) =&gt; {
      io.to(&#96;user:&#36;{user.id}&#96;).emit('call:end', { callId, reason: 'hangup' });
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:end', { callId, reason: 'hangup' });
    });

    // Anti-pattern relay for Scenario B (streaming media chunks over Socket.IO)
    socket.on('stream:join', (roomId, ack) =&gt; {
      socket.join(roomId);
      if (typeof ack === 'function') ack({ ok: true });
    });
    socket.on('media:chunk', ({ roomId, seq, buf }, ack) =&gt; {
      // TODO (Task 2b): broadcast 'media:chunk' with { seq, buf } to socket.to(roomId)
      // and call ack({ ok: true }) so the publisher waits deterministically.
      if (typeof ack === 'function') ack({ ok: true });
    });
  });

  await new Promise((r) =&gt; httpServer.listen(PORT, '127.0.0.1', r));

  // === Scenario A: 1-on-1 WebRTC signalling only (Lesson 7.1) ===
  const an = await connectClient(1, 'An');
  const binh = await connectClient(2, 'Binh');
  resetWire();

  const callId = 'call-demo-001';
  let anIceRecv = 0;
  let binhIceRecv = 0;
  const binhIceDone = new Promise((r) =&gt; {
    binh.on('call:ice', () =&gt; {
      binhIceRecv++;
      if (binhIceRecv === 8) r();
    });
  });
  const anIceDone = new Promise((r) =&gt; {
    an.on('call:ice', () =&gt; {
      anIceRecv++;
      if (anIceRecv === 2) r();
    });
  });

  const pRinging = waitEvent(an, 'call:ringing');
  const pIncoming = waitEvent(binh, 'call:incoming');
  an.emit('call:offer', { callId, toUserId: 2, sdp: SAMPLE_VIDEO_SDP });
  await Promise.all([pRinging, pIncoming]);

  // An sends 8 trickle ICE candidates (matches Lesson 7.1 measurement: An 8, Binh 2)
  for (const line of SAMPLE_ICE_LINES) {
    an.emit('call:ice', { callId, toUserId: 2, candidate: { candidate: line, sdpMid: '0', sdpMLineIndex: 0 } });
  }
  await binhIceDone;

  const pAnswered = waitEvent(an, 'call:answered');
  binh.emit('call:answer', { callId, toUserId: 1, sdp: SAMPLE_ANSWER_SDP });
  await pAnswered;

  // Binh sends 2 trickle ICE candidates
  for (const line of SAMPLE_ICE_LINES.slice(0, 2)) {
    binh.emit('call:ice', { callId, toUserId: 1, candidate: { candidate: line, sdpMid: '0', sdpMLineIndex: 0 } });
  }
  await anIceDone;

  const pEndA = waitEvent(an, 'call:end');
  const pEndB = waitEvent(binh, 'call:end');
  an.emit('call:end', { callId, toUserId: 2 });
  await Promise.all([pEndA, pEndB]);

  const sigSnap = { ...wire };
  const sigTotalBytes = sigSnap.inBytes + sigSnap.outBytes;
  console.log('=== DO THUC NGHIEM 7.1: BAO HIEU VS STREAM MEDIA QUA SOCKET.IO ===');
  console.log(
    &#96;[A] signaling-1on1: inFrames=&#36;{sigSnap.inFrames} outFrames=&#36;{sigSnap.outFrames} serverInKB=&#36;{(sigSnap.inBytes / 1024).toFixed(1)} serverOutKB=&#36;{(sigSnap.outBytes / 1024).toFixed(1)} anIceSent=8 binhIceSent=2&#96;
  );

  // === Scenario B: Media-over-Socket.IO anti-pattern (1 viewer vs 5 viewers) ===
  const CHUNK_COUNT = 20;
  const CHUNK_SIZE = 100_000; // 100 KB per 100 ms = ~8 Mbps (~2.0 MB for 20 chunks)
  const chunkBuf = Buffer.alloc(CHUNK_SIZE, 0xab);

  async function measureMediaTrap(viewerCount) {
    const roomId = &#96;live-&#36;{viewerCount}&#96;;
    const publisher = await connectClient(100 + viewerCount, &#96;Pub-&#36;{viewerCount}&#96;);
    await publisher.emitWithAck('stream:join', roomId);

    const viewers = [];
    const receivedPromises = [];
    for (let i = 1; i &lt;= viewerCount; i++) {
      const v = await connectClient(200 + viewerCount * 10 + i, &#96;Viewer-&#36;{i}&#96;);
      await v.emitWithAck('stream:join', roomId);
      let got = 0;
      const done = new Promise((resolve) =&gt; {
        v.on('media:chunk', () =&gt; {
          got++;
          if (got === CHUNK_COUNT) resolve(got);
        });
      });
      viewers.push(v);
      receivedPromises.push(done);
    }

    resetWire();
    for (let seq = 1; seq &lt;= CHUNK_COUNT; seq++) {
      await publisher.emitWithAck('media:chunk', { roomId, seq, buf: chunkBuf });
    }
    // Starter safety: wait briefly if viewers didn't receive chunks (broken starter TODO 2b)
    await Promise.race([
      Promise.all(receivedPromises),
      new Promise((r) =&gt; setTimeout(r, 300)),
    ]);

    const snap = { ...wire };
    const ratio = sigTotalBytes &gt; 0 ? Math.round((snap.inBytes + snap.outBytes) / sigTotalBytes) : 0;
    console.log(
      &#96;[B] media-trap-&#36;{viewerCount}viewer: chunks=&#36;{CHUNK_COUNT} chunkKB=&#36;{CHUNK_SIZE / 1000} serverInMB=&#36;{(snap.inBytes / 1e6).toFixed(2)} serverOutMB=&#36;{(snap.outBytes / 1e6).toFixed(2)} vsSignaling=&#36;{ratio}x&#96;
    );

    publisher.disconnect();
    for (const v of viewers) v.disconnect();
  }

  await measureMediaTrap(1);
  await measureMediaTrap(5);

  an.disconnect();
  binh.disconnect();
  await new Promise((r) =&gt; io.close(r));
  httpServer.close();
}

run().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-7/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// kiem-thu.mjs — Diagnostic &amp; acceptance harness for Lab 7 (LabFlow Live Desk — Sprint 7)
// Usage (run from workspace root):
//   node chay/io-lab-7/khoi-dau/kiem-thu.mjs diagnose   (Task 1: inspect all broken Sprint 7 behaviors)
//   node chay/io-lab-7/khoi-dau/kiem-thu.mjs 3          (Task 3: SDP/ICE dumb relay &amp; trickle ICE queue)
//   node chay/io-lab-7/khoi-dau/kiem-thu.mjs 4          (Task 4: Call room semantics, multi-tab &amp; ghost cleanup)
//   node chay/io-lab-7/khoi-dau/kiem-thu.mjs 5          (Task 5: TURN HMAC-SHA1 credentials, NAT path &amp; cost)
//   node chay/io-lab-7/khoi-dau/kiem-thu.mjs 6          (Task 6: Group call Mesh vs SFU math &amp; SFU control plane)
//   node chay/io-lab-7/khoi-dau/kiem-thu.mjs all        (Run Tasks 3-6 acceptance checks)
// Ports used: 19171-19174 (strictly inside 19150-19199). Do NOT edit this file.

import http from 'node:http';
import { Server } from 'socket.io';
import { io as ioc } from 'socket.io-client';
import {
  SAMPLE_VIDEO_SDP,
  SAMPLE_ANSWER_SDP,
  sha256Short,
  createSdpRelayMiddleware,
  inspectSdp,
  classifyIceCandidate,
  createIceCandidateQueue,
  createCallState,
  registerCallSignaling,
  generateTurnCredentials,
  verifyTurnCredential,
  createIceServersHttpApp,
  selectIcePath,
  estimateTurnCost,
  calculateGroupCallTopology,
  registerSfuControlPlane,
} from './call-signaling.mjs';

const KILL_TIMER = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu.mjs exceeded 25s');
  process.exit(1);
}, 25_000);
KILL_TIMER.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function connectClient(port, auth, nsp = '') {
  return new Promise((resolve, reject) =&gt; {
    const s = ioc(&#96;http://127.0.0.1:&#36;{port}&#36;{nsp}&#96;, {
      transports: ['websocket'],
      auth,
      reconnection: false,
    });
    s.once('connect', () =&gt; resolve(s));
    s.once('connect_error', reject);
  });
}

function waitEvent(socket, event, timeoutMs = 450) {
  return new Promise((resolve) =&gt; {
    let done = false;
    const timer = setTimeout(() =&gt; {
      if (!done) {
        done = true;
        socket.off(event, handler);
        resolve(null);
      }
    }, timeoutMs);
    function handler(payload) {
      if (!done) {
        done = true;
        clearTimeout(timer);
        resolve(payload);
      }
    }
    socket.once(event, handler);
  });
}

// ============================================================================
// TASK 3 (Lesson 7.2): SDP/ICE Dumb Relay, Inspectors &amp; Trickle ICE Buffer
// ============================================================================

async function testTask3() {
  console.log('--- NHIEM VU 3 (Bai 7.2): SDP/ICE Relay nguyen ven &amp; Trickle ICE ---');
  const PORT = 19171;
  const httpServer = http.createServer();
  const io = new Server(httpServer);
  const state = createCallState();

  io.use((s, next) =&gt; {
    const { userId, name } = s.handshake.auth ?? {};
    s.data.user = { id: Number(userId), name: String(name) };
    next();
  });
  io.on('connection', (socket) =&gt; {
    const u = socket.data.user;
    socket.join(&#96;user:&#36;{u.id}&#96;);
    socket.join('thread:1');
    socket.use(createSdpRelayMiddleware());
    registerCallSignaling(io, socket, u, state, { ringTimeoutMs: 5000 });
  });

  await new Promise((r) =&gt; httpServer.listen(PORT, '127.0.0.1', r));
  const an = await connectClient(PORT, { userId: 1, name: 'An' });
  const binh = await connectClient(PORT, { userId: 2, name: 'Binh' });

  const sentHash = sha256Short(SAMPLE_VIDEO_SDP);
  const pIncoming = waitEvent(binh, 'call:incoming');
  an.emit('call:offer', { threadId: 1, toUserId: 2, sdp: SAMPLE_VIDEO_SDP, withVideo: true });
  const incoming = await pIncoming;
  const recvHash = incoming ? sha256Short(incoming.sdp) : 'missing';
  const sdpUnchanged = sentHash === recvHash;
  console.log(&#96;3a sdp-relay: sentSha256=&#36;{sentHash} recvSha256=&#36;{recvHash} unchanged=&#36;{sdpUnchanged}&#96;);

  const parsedSdp = inspectSdp(SAMPLE_VIDEO_SDP);
  const sdpInfoOk =
    parsedSdp.media.join(',') === 'audio,video' &amp;&amp;
    parsedSdp.audioCodecs.join(',') === 'opus,PCMU' &amp;&amp;
    parsedSdp.videoCodecs.join(',') === 'VP8,VP9,H264,AV1' &amp;&amp;
    parsedSdp.hasIceUfrag === true &amp;&amp;
    parsedSdp.hasFingerprint === true &amp;&amp;
    parsedSdp.lines === 25;
  console.log(
    &#96;3b inspect-sdp: media=[&#36;{parsedSdp.media.join(',')}] audio=[&#36;{parsedSdp.audioCodecs.join(',')}] video=[&#36;{parsedSdp.videoCodecs.join(',')}] lines=&#36;{parsedSdp.lines}&#96;
  );

  const iceSamples = [
    'candidate:1467250027 1 udp 2122260223 192.168.1.42 51234 typ host generation 0',
    'candidate:3898807740 1 udp 1686052607 203.0.113.10 56685 typ srflx raddr 192.168.1.42 rport 51234',
    'candidate:1855263000 1 udp 58597375 198.51.100.20 49167 typ relay raddr 203.0.113.10 rport 56685',
  ];
  const classified = iceSamples.map((l) =&gt; classifyIceCandidate(l));
  const iceClassOk =
    classified[0].type === 'host' &amp;&amp;
    classified[0].ip === '192.168.1.42' &amp;&amp;
    classified[0].port === 51234 &amp;&amp;
    classified[1].type === 'srflx' &amp;&amp;
    classified[1].ip === '203.0.113.10' &amp;&amp;
    classified[2].type === 'relay' &amp;&amp;
    classified[2].port === 49167;
  console.log(
    &#96;3c inspect-ice: types=[&#36;{classified.map((c) =&gt; c.type).join(',')}] ips=[&#36;{classified.map((c) =&gt; c.ip ?? 'null').join(',')}]&#96;
  );

  const appliedOrder = [];
  const queue = createIceCandidateQueue((cand) =&gt; appliedOrder.push(cand.id));
  const r1 = queue.push({ id: 'ice-1-host' });
  const r2 = queue.push({ id: 'ice-2-srflx' });
  const r3 = queue.push({ id: 'ice-3-relay' });
  const flushed = queue.markRemoteDescriptionReady();
  const r4 = queue.push({ id: 'ice-4-late' });
  const rEnd = queue.push(null);
  const qStats = queue.stats();
  const queueOk =
    r1 === 'buffered' &amp;&amp;
    r2 === 'buffered' &amp;&amp;
    r3 === 'buffered' &amp;&amp;
    flushed === 3 &amp;&amp;
    r4 === 'applied' &amp;&amp;
    rEnd === 'end' &amp;&amp;
    qStats.droppedCount === 0 &amp;&amp;
    qStats.appliedCount === 4 &amp;&amp;
    appliedOrder.join(',') === 'ice-1-host,ice-2-srflx,ice-3-relay,ice-4-late';
  console.log(
    &#96;3d trickle-queue: earlyStatus=&#36;{r1} flushed=&#36;{flushed} applied=&#36;{qStats.appliedCount} dropped=&#36;{qStats.droppedCount} order=[&#36;{appliedOrder.join(',')}]&#96;
  );

  an.disconnect();
  binh.disconnect();
  await new Promise((r) =&gt; io.close(r));
  httpServer.close();

  const pass = sdpUnchanged &amp;&amp; sdpInfoOk &amp;&amp; iceClassOk &amp;&amp; queueOk;
  console.log(&#96;=&gt; KET QUA NHIEM VU 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

// ============================================================================
// TASK 4 (Lesson 7.3): Call Room Semantics, Timeout, Multi-Tab &amp; Ghost Cleanup
// ============================================================================

async function testTask4() {
  console.log('--- NHIEM VU 4 (Bai 7.3): Room Semantics, Busy, Timeout, Multi-tab &amp; Ghost Call ---');
  const PORT = 19172;
  const httpServer = http.createServer();
  const io = new Server(httpServer);
  const state = createCallState();

  const THREADS = { 1: [1, 2], 2: [1, 3] }; // Thread 1: An-Binh, Thread 2: An-Chi

  io.use((s, next) =&gt; {
    const { userId, name } = s.handshake.auth ?? {};
    s.data.user = { id: Number(userId), name: String(name) };
    next();
  });
  io.on('connection', (socket) =&gt; {
    const u = socket.data.user;
    socket.join(&#96;user:&#36;{u.id}&#96;);
    for (const [tid, members] of Object.entries(THREADS)) {
      if (members.includes(u.id)) socket.join(&#96;thread:&#36;{tid}&#96;);
    }
    registerCallSignaling(io, socket, u, state, { ringTimeoutMs: 220 });
  });

  await new Promise((r) =&gt; httpServer.listen(PORT, '127.0.0.1', r));

  const an = await connectClient(PORT, { userId: 1, name: 'An' });
  const binh1 = await connectClient(PORT, { userId: 2, name: 'Binh' });
  const binh2 = await connectClient(PORT, { userId: 2, name: 'Binh' });

  // 4a) Thread authorization check: Binh tries to call Chi on thread:2 (Binh is NOT in thread:2)
  const pForbidden = waitEvent(binh1, 'call:error', 200);
  binh1.emit('call:offer', { threadId: 2, toUserId: 3, sdp: SAMPLE_VIDEO_SDP });
  const forbidden = await pForbidden;
  const authOk = forbidden?.code === 'FORBIDDEN_THREAD';
  console.log(&#96;4a thread-auth: code=&#36;{forbidden?.code ?? 'NONE'}&#96;);

  // Clean up any leaked call from broken starter 4a
  state.calls.clear();
  state.userToCall.clear();

  // 4b) Offline user check (commit 0852eb4ed): An calls Chi (user 3 is offline)
  const pOfflineEnd = waitEvent(an, 'call:end', 200);
  an.emit('call:offer', { threadId: 2, toUserId: 3, sdp: SAMPLE_VIDEO_SDP });
  const offlineEnd = await pOfflineEnd;
  const offlineOk = offlineEnd?.reason === 'offline';
  console.log(&#96;4b offline-check: reason=&#36;{offlineEnd?.reason ?? 'NO_IMMEDIATE_END'}&#96;);

  state.calls.clear();
  state.userToCall.clear();

  // 4c) Ring timeout (no-answer): An calls Binh, Binh never answers -&gt; timeout 220 ms
  const pTimeoutA = waitEvent(an, 'call:end', 450);
  const pTimeoutB = waitEvent(binh1, 'call:end', 450);
  an.emit('call:offer', { threadId: 1, toUserId: 2, sdp: SAMPLE_VIDEO_SDP });
  const [timeoutA, timeoutB] = await Promise.all([pTimeoutA, pTimeoutB]);
  const timeoutOk =
    timeoutA?.reason === 'no-answer' &amp;&amp;
    timeoutB?.reason === 'no-answer' &amp;&amp;
    state.calls.size === 0;
  console.log(
    &#96;4c ring-timeout: anReason=&#36;{timeoutA?.reason ?? 'STUCK'} binhReason=&#36;{timeoutB?.reason ?? 'STUCK'} leakedCalls=&#36;{state.calls.size}&#96;
  );

  state.calls.clear();
  state.userToCall.clear();

  // 4d) Multi-tab ringing + answered-elsewhere + stale Tab 2 beforeunload MUST NOT kill Tab 1 + busy check
  const pRing = waitEvent(an, 'call:ringing');
  const pInc1 = waitEvent(binh1, 'call:incoming');
  const pInc2 = waitEvent(binh2, 'call:incoming');
  an.emit('call:offer', { threadId: 1, toUserId: 2, sdp: SAMPLE_VIDEO_SDP });
  const [ringEv, inc1, inc2] = await Promise.all([pRing, pInc1, pInc2]);
  const callId = ringEv?.callId;

  const pAnswered = waitEvent(an, 'call:answered');
  const pElsewhere = waitEvent(binh2, 'call:answered-elsewhere', 200);
  binh1.emit('call:answer', { callId, sdp: SAMPLE_ANSWER_SDP });
  const [ansEv, elsewhereEv] = await Promise.all([pAnswered, pElsewhere]);

  // Simulate Chi calling busy An (who: 'peer') and An calling Chi while active (who: 'self')
  const chi = await connectClient(PORT, { userId: 3, name: 'Chi' });
  const pBusyPeer = waitEvent(chi, 'call:busy', 200);
  chi.emit('call:offer', { threadId: 2, toUserId: 1, sdp: SAMPLE_VIDEO_SDP });
  const busyPeer = await pBusyPeer;

  const pBusySelf = waitEvent(an, 'call:busy', 200);
  an.emit('call:offer', { threadId: 2, toUserId: 3, sdp: SAMPLE_VIDEO_SDP });
  const busySelf = await pBusySelf;

  // Simulate Binh Tab 2 closing (stale beforeunload emitting call:end, then disconnecting)
  const pAccidentalEnd = waitEvent(an, 'call:end', 180);
  binh2.emit('call:end', { callId });
  const accidentalEnd = await pAccidentalEnd;
  const tab2DidNotKillActive = accidentalEnd === null &amp;&amp; state.calls.has(callId);

  const multiTabBusyOk =
    Boolean(inc1 &amp;&amp; inc2) &amp;&amp;
    Boolean(ansEv) &amp;&amp;
    elsewhereEv?.callId === callId &amp;&amp;
    busyPeer?.who === 'peer' &amp;&amp;
    busySelf?.who === 'self' &amp;&amp;
    tab2DidNotKillActive;
  console.log(
    &#96;4d multitab-busy: bothTabsRang=&#36;{Boolean(inc1 &amp;&amp; inc2)} tab2NotifiedElsewhere=&#36;{elsewhereEv?.callId === callId} busyPeer=&#36;{busyPeer?.who ?? 'NONE'} busySelf=&#36;{busySelf?.who ?? 'NONE'} tab2IgnoredOnEnd=&#36;{tab2DidNotKillActive}&#96;
  );

  // 4e) Ghost call fix (sap.mjs): Binh still has Tab 2 open, then call-owning Tab 1 crashes/disconnects!
  // Re-ensure active call if broken starter killed it in 4d
  let ghostCallId = callId;
  if (!state.calls.has(ghostCallId)) {
    state.calls.clear();
    state.userToCall.clear();
    const pR2 = waitEvent(an, 'call:ringing');
    const pI2 = waitEvent(binh1, 'call:incoming');
    an.emit('call:offer', { threadId: 1, toUserId: 2, sdp: SAMPLE_VIDEO_SDP });
    const [r2] = await Promise.all([pR2, pI2]);
    ghostCallId = r2?.callId;
    const pA2 = waitEvent(an, 'call:answered');
    binh1.emit('call:answer', { callId: ghostCallId, sdp: SAMPLE_ANSWER_SDP });
    await pA2;
  }

  const pGhostEnd = waitEvent(an, 'call:end', 250);
  binh1.disconnect(); // Tab 1 (call owner) crashes while Tab 2 stays connected!
  const ghostEnd = await pGhostEnd;
  await sleep(40);
  const ghostFixOk = ghostEnd?.reason === 'peer-disconnected' &amp;&amp; state.calls.size === 0;
  console.log(
    &#96;4e ghost-cleanup: anEndReason=&#36;{ghostEnd?.reason ?? 'GHOST_CALL_STUCK'} remainingCalls=&#36;{state.calls.size}&#96;
  );

  an.disconnect();
  binh2.disconnect();
  chi.disconnect();
  await new Promise((r) =&gt; io.close(r));
  httpServer.close();

  const pass = authOk &amp;&amp; offlineOk &amp;&amp; timeoutOk &amp;&amp; multiTabBusyOk &amp;&amp; ghostFixOk;
  console.log(&#96;=&gt; KET QUA NHIEM VU 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

// ============================================================================
// TASK 5 (Lesson 7.4): TURN HMAC-SHA1 Credentials, NAT Path &amp; Cost Calculator
// ============================================================================

async function testTask5() {
  console.log('--- NHIEM VU 5 (Bai 7.4): TURN HMAC-SHA1, NAT Path &amp; Chi phi Relay ---');
  const PORT = 19173;
  const SECRET = 'labflow-turn-shared-secret-2026';
  const FIXED_NOW_MS = 1_794_581_788_000; // fixed timestamp for deterministic output

  const app = createIceServersHttpApp({
    secret: SECRET,
    turnUrl: 'turn:turn.labflow.local:3478?transport=udp',
    stunUrl: 'stun:stun.l.google.com:19302',
    ttlSec: 600,
    getNowMs: () =&gt; FIXED_NOW_MS,
  });
  await new Promise((r) =&gt; app.listen(PORT, '127.0.0.1', r));

  // 5a) HTTP GET /api/ice-servers + verify 6 coturn credential cases (mirrors khoa.mjs)
  const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT}/api/ice-servers?userId=7&#96;);
  const body = await res.json();
  const turnEntry = body?.data?.iceServers?.find((s) =&gt; String(s.urls).startsWith('turn:'));
  const validCheck = verifyTurnCredential({
    username: turnEntry?.username,
    credential: turnEntry?.credential,
    secret: SECRET,
    nowMs: FIXED_NOW_MS,
  });

  const nowSec = Math.floor(FIXED_NOW_MS / 1000);
  const expiredUser = &#96;&#36;{nowSec - 60}:7&#96;;
  const expiredCheck = verifyTurnCredential({
    username: expiredUser,
    credential: generateTurnCredentials({ userId: 7, secret: SECRET, ttlSec: -60, nowMs: FIXED_NOW_MS }).iceServers.find((x) =&gt; String(x.urls).startsWith('turn:'))?.credential,
    secret: SECRET,
    nowMs: FIXED_NOW_MS,
  });
  const wrongSecretCheck = verifyTurnCredential({
    username: &#96;&#36;{nowSec + 600}:7&#96;,
    credential: 'wrong-hmac-base64',
    secret: SECRET,
    nowMs: FIXED_NOW_MS,
  });
  const webSnippetCheck = verifyTurnCredential({
    username: &#96;7-&#36;{FIXED_NOW_MS}&#96;,
    credential: 'any',
    secret: SECRET,
    nowMs: FIXED_NOW_MS,
  });
  const msBugCheck = verifyTurnCredential({
    username: &#96;&#36;{FIXED_NOW_MS + 600_000}:7&#96;,
    credential: 'any',
    secret: SECRET,
    nowMs: FIXED_NOW_MS,
  });

  const noSecret = generateTurnCredentials({ userId: 7, secret: '', nowMs: FIXED_NOW_MS });
  const noSecretSafe = noSecret.turn === false &amp;&amp; noSecret.iceServers.length === 1 &amp;&amp; !noSecret.iceServers[0].credential;

  const turnCredOk =
    validCheck.ok === true &amp;&amp;
    validCheck.expiresInSec === 600 &amp;&amp;
    expiredCheck.code === 401 &amp;&amp;
    wrongSecretCheck.code === 401 &amp;&amp;
    webSnippetCheck.reason === 'invalid-format' &amp;&amp;
    msBugCheck.reason === 'expiry-in-milliseconds-or-too-far' &amp;&amp;
    noSecretSafe;
  console.log(
    &#96;5a turn-hmac: httpValid=&#36;{validCheck.ok} ttlSec=&#36;{validCheck.expiresInSec ?? 'ERR'} expired=&#36;{expiredCheck.code} wrongSecret=&#36;{wrongSecretCheck.code} badFmt=&#36;{webSnippetCheck.reason} msTrap=&#36;{msBugCheck.reason} noSecretSafe=&#36;{noSecretSafe}&#96;
  );

  // 5b) NAT traversal path selection
  const pHome = selectIcePath('full-cone', 'restricted', true);
  const pSymWithTurn = selectIcePath('symmetric', 'port-restricted', true);
  const pSymBothNoTurn = selectIcePath('symmetric', 'symmetric', false);
  const pPortBoth = selectIcePath('port-restricted', 'port-restricted', false);
  const natOk =
    pHome === 'p2p-srflx' &amp;&amp;
    pSymWithTurn === 'relay' &amp;&amp;
    pSymBothNoTurn === 'failed' &amp;&amp;
    pPortBoth === 'p2p-srflx';
  console.log(
    &#96;5b nat-path: full+restr=&#36;{pHome} sym+port(turn)=&#36;{pSymWithTurn} sym+sym(noTurn)=&#36;{pSymBothNoTurn} port+port=&#36;{pPortBoth}&#96;
  );

  // 5c) TURN cost &amp; max-bps byte-vs-bit check (100,000 call min/mo, 15% TURN, 1 Mbps/dir -&gt; 2 Mbps egress = 15 MB/min -&gt; 225 GB -&gt; &#36;90)
  const cost = estimateTurnCost({
    monthlyCallMinutes: 100_000,
    turnFallbackRate: 0.15,
    videoKbpsPerDir: 1000,
    managedPricePerGb: 0.4,
    coturnMaxBpsBytesPerSec: 128_000,
  });
  const costOk =
    cost.turnMinutes === 15_000 &amp;&amp;
    cost.totalEgressKbps === 2000 &amp;&amp;
    cost.totalEgressGb === 225 &amp;&amp;
    cost.managedMonthlyUsd === 90 &amp;&amp;
    cost.coturnMaxMbpsPerSessionDir === 1.024;
  console.log(
    &#96;5c turn-cost: turnMin=&#36;{cost.turnMinutes} egressKbps=&#36;{cost.totalEgressKbps} egressGB=&#36;{cost.totalEgressGb} usd=&#36;{cost.managedMonthlyUsd} maxBpsMbps=&#36;{cost.coturnMaxMbpsPerSessionDir}&#96;
  );

  app.close();
  const pass = turnCredOk &amp;&amp; natOk &amp;&amp; costOk;
  console.log(&#96;=&gt; KET QUA NHIEM VU 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

// ============================================================================
// TASK 6 (Lesson 7.5): Group Call Mesh vs SFU Math &amp; Socket.IO SFU Control Plane
// ============================================================================

async function testTask6() {
  console.log('--- NHIEM VU 6 (Bai 7.5): Mesh vs SFU Math &amp; SFU Control Plane ---');
  const PORT = 19174;

  // 6a) Topology math for N=2, N=3, N=5 at 1.5 Mbps/stream
  const t2 = calculateGroupCallTopology(2, 1.5);
  const t3 = calculateGroupCallTopology(3, 1.5);
  const t5 = calculateGroupCallTopology(5, 1.5);
  const mathOk =
    t2.mesh.totalRoomConnections === 1 &amp;&amp;
    t2.recommendation === 'mesh' &amp;&amp;
    t3.mesh.totalRoomConnections === 3 &amp;&amp;
    t3.recommendation === 'mesh-borderline' &amp;&amp;
    t5.mesh.totalRoomConnections === 10 &amp;&amp;
    t5.mesh.uploadMbpsPerPeer === 6 &amp;&amp;
    t5.sfu.uploadMbpsPerPeer === 1.5 &amp;&amp;
    t5.sfu.serverInboundMbps === 7.5 &amp;&amp;
    t5.sfu.serverOutboundMbps === 30 &amp;&amp;
    t5.recommendation === 'sfu';
  console.log(
    &#96;6a topology-n5: meshConn=&#36;{t5.mesh.totalRoomConnections} meshUp=&#36;{t5.mesh.uploadMbpsPerPeer}Mbps sfuUp=&#36;{t5.sfu.uploadMbpsPerPeer}Mbps sfuSrvIn=&#36;{t5.sfu.serverInboundMbps}Mbps sfuSrvOut=&#36;{t5.sfu.serverOutboundMbps}Mbps rec=[&#36;{t2.recommendation},&#36;{t3.recommendation},&#36;{t5.recommendation}]&#96;
  );

  // 6b) Real Socket.IO /sfu control plane with 4 peers (A, B, C, D)
  const httpServer = http.createServer();
  const io = new Server(httpServer);
  const sfu = registerSfuControlPlane(io.of('/sfu'));
  await new Promise((r) =&gt; httpServer.listen(PORT, '127.0.0.1', r));

  const peers = [];
  for (const label of ['A', 'B', 'C', 'D']) {
    const s = await connectClient(PORT, { label }, '/sfu');
    peers.push({ label, socket: s, newProducers: [], closedProducers: [], ownProducerId: null });
  }

  for (const p of peers) {
    p.socket.on('sfu:new-producer', (ev) =&gt; p.newProducers.push(ev));
    p.socket.on('sfu:producer-closed', (ev) =&gt; p.closedProducers.push(ev));
  }

  // Sequential join -&gt; create send/recv transports -&gt; connect -&gt; produce -&gt; consume existing
  const joinExistingCounts = [];
  let consumeResumeOk = true;
  for (const p of peers) {
    const joined = await p.socket.emitWithAck('sfu:join', { roomId: 'lab-group-1', peerLabel: p.label });
    joinExistingCounts.push(joined.existingProducers.length);

    const sendTr = await p.socket.emitWithAck('sfu:transport', { direction: 'send' });
    const recvTr = await p.socket.emitWithAck('sfu:transport', { direction: 'recv' });
    await p.socket.emitWithAck('sfu:connect', { transportId: sendTr.id, dtlsParameters: { role: 'client' } });
    await p.socket.emitWithAck('sfu:connect', { transportId: recvTr.id, dtlsParameters: { role: 'client' } });

    const prod = await p.socket.emitWithAck('sfu:produce', { transportId: sendTr.id, kind: 'video' });
    p.ownProducerId = prod.producerId;

    // Consume every existing producer discovered at join time
    for (const ep of joined.existingProducers) {
      const cons = await p.socket.emitWithAck('sfu:consume', { transportId: recvTr.id, producerId: ep.producerId });
      const res = await p.socket.emitWithAck('sfu:resume', { consumerId: cons.consumerId });
      if (!cons.ok || cons.paused !== true || !res.ok || res.paused !== false) {
        consumeResumeOk = false;
      }
    }
  }
  await sleep(60);

  // Check notifications: A saw B,C,D (3); B saw C,D (2); C saw D (1); D saw 0; nobody saw themselves
  const newNotifCounts = peers.map((p) =&gt; p.newProducers.length);
  const selfNotified = peers.some((p) =&gt; p.newProducers.some((ev) =&gt; ev.producerId === p.ownProducerId));
  const statsBeforeDisconnect = sfu.getStats();

  // Peer C disconnects -&gt; A, B, D must receive sfu:producer-closed for C; stats drop
  const closedPromise = Promise.all([
    waitEvent(peers[0].socket, 'sfu:producer-closed', 200),
    waitEvent(peers[1].socket, 'sfu:producer-closed', 200),
    waitEvent(peers[3].socket, 'sfu:producer-closed', 200),
  ]);
  peers[2].socket.disconnect();
  const closedEvents = await closedPromise;
  const closedNotifiedCount = closedEvents.filter((e) =&gt; e?.ownerLabel === 'C').length;
  await sleep(40);
  const statsAfterC = sfu.getStats();

  // Disconnect remaining peers -&gt; zero leaks
  peers[0].socket.disconnect();
  peers[1].socket.disconnect();
  peers[3].socket.disconnect();
  await sleep(50);
  const statsFinal = sfu.getStats();

  const sfuControlOk =
    joinExistingCounts.join(',') === '0,1,2,3' &amp;&amp;
    newNotifCounts.join(',') === '3,2,1,0' &amp;&amp;
    selfNotified === false &amp;&amp;
    consumeResumeOk === true &amp;&amp;
    statsBeforeDisconnect.producers === 4 &amp;&amp;
    statsBeforeDisconnect.transports === 8 &amp;&amp;
    closedNotifiedCount === 3 &amp;&amp;
    statsAfterC.producers === 3 &amp;&amp;
    statsFinal.producers === 0 &amp;&amp;
    statsFinal.transports === 0 &amp;&amp;
    statsFinal.consumers === 0;
  console.log(
    &#96;6b sfu-control: joinExisting=[&#36;{joinExistingCounts.join(',')}] newNotifs=[&#36;{newNotifCounts.join(',')}] selfNotif=&#36;{selfNotified} closedC=&#36;{closedNotifiedCount}/3 afterCProducers=&#36;{statsAfterC.producers} finalLeaks=T&#36;{statsFinal.transports}/P&#36;{statsFinal.producers}/C&#36;{statsFinal.consumers}&#96;
  );

  await new Promise((r) =&gt; io.close(r));
  httpServer.close();

  const pass = mathOk &amp;&amp; sfuControlOk;
  console.log(&#96;=&gt; KET QUA NHIEM VU 6: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

// ============================================================================
// CLI Entry
// ============================================================================

const mode = process.argv[2] ?? 'all';
const runners = {
  '3': testTask3,
  '4': testTask4,
  '5': testTask5,
  '6': testTask6,
};

async function main() {
  if (mode === 'diagnose') {
    console.log('=== CHAN DOAN KHOI DAU LAB 7 (LabFlow Live Desk — Sprint 7) ===');
    let passed = 0;
    for (const k of ['3', '4', '5', '6']) {
      if (await runners[k]()) passed++;
    }
    console.log(&#96;=== TONG KET CHAN DOAN: &#36;{passed}/4 nhiem vu PASS ===&#96;);
    return;
  }

  if (mode === 'all') {
    console.log('=== NGHIEM THU LAB 7 (LabFlow Live Desk — Sprint 7) ===');
    let passed = 0;
    for (const k of ['3', '4', '5', '6']) {
      if (await runners[k]()) passed++;
    }
    console.log(&#96;=== TONG KET NGHIEM THU: &#36;{passed}/4 nhiem vu PASS ===&#96;);
    process.exit(passed === 4 ? 0 : 1);
  }

  if (!runners[mode]) {
    console.error(&#96;Che do khong hop le: &#36;{mode}. Dung: diagnose | 3 | 4 | 5 | 6 | all&#96;);
    process.exit(2);
  }
  const ok = await runners[mode]();
  process.exit(ok ? 0 : 1);
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

npm install</code></pre>

<p><strong>Step 1 — Check Node version and inspect the starter directory:</strong> Always run commands from the <strong>workspace root</strong> so Node resolves <code>node_modules/</code>. You only edit <code>chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs</code> (Task 2) and <code>chay/io-lab-7/khoi-dau/call-signaling.mjs</code> (Tasks 3–6) — never edit <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash">node -v
ls -la chay/io-lab-7/khoi-dau

# Starter layout (always run commands from workspace root):
# chay/io-lab-7/khoi-dau/
# ├── do-bao-hieu-vs-media.mjs   (Task 2 starter with TODOs — port 19170, EDIT IN TASK 2)
# ├── call-signaling.mjs         (broken Sprint 7 gateway with TODOs — EDIT IN TASKS 3-6)
# └── kiem-thu.mjs               (diagnostic &amp; acceptance harness — ports 19171-19174, do not edit)</code></pre>

<p><strong>Step 2 — Read the starter code in <code>chay/io-lab-7/khoi-dau/call-signaling.mjs</code></strong> before making changes so every planted bug is clear:</p>
<pre><code class="language-javascript">// call-signaling.mjs — Broken STARTER excerpts (Tasks 3-6)
// Open the full file at chay/io-lab-7/khoi-dau/call-signaling.mjs

export function createSdpRelayMiddleware() {
  // TODO (Task 3a): Server MUST NOT munge SDP! Pass packets untouched via next().
  return (packet, next) =&gt; {
    const [ev, payload] = packet;
    if (ev === 'call:offer' &amp;&amp; payload?.sdp &amp;&amp; typeof payload.sdp === 'string') {
      // BUG: SDP munging strips codecs from m=video, breaking Unified Plan negotiation!
      payload.sdp = payload.sdp.replace(/(m=video &#92;d+ &#92;S+) [&#92;d ]+/, '&#36;1 103');
    }
    next();
  };
}

export function createIceCandidateQueue(applyCandidateFn) {
  let ready = false;
  const pending = [];
  let appliedCount = 0;
  let droppedCount = 0;

  return {
    push(candidate) {
      if (!candidate) return 'end';
      // TODO (Task 3d): Buffer early candidates in pending[] instead of dropping them!
      if (!ready) {
        droppedCount++;
        return 'dropped';
      }
      applyCandidateFn(candidate);
      appliedCount++;
      return 'applied';
    },
    markRemoteDescriptionReady() {
      ready = true;
      // TODO (Task 3d): Flush pending[] in FIFO order and return count flushed.
      return 0;
    },
    stats() {
      return { ready, bufferedCount: pending.length, appliedCount, droppedCount };
    },
  };
}

// Task 4 (registerCallSignaling) planted bugs:
// - call:offer skips socket.rooms.has(&#96;thread:&#36;{threadId}&#96;), busy checks, offline check, ringTimeoutMs
// - call:answer forgets socket.to(&#96;user:&#36;{user.id}&#96;).emit('call:answered-elsewhere', { callId })
// - call:end lets a stale non-owning tab terminate an active call
// - disconnect checks only if user room still has &gt;0 sockets (causes sap.mjs ghost call!)

// Task 5 (generateTurnCredentials) planted bugs:
// - uses &#96;&#36;{userId}-&#36;{nowMs}&#96; (wrong format + milliseconds!) and leaks 'static-dev-password'
// - selectIcePath always returns 'p2p-srflx'; estimateTurnCost forgets 0.15 rate, 2x egress, and *8 bits

// Task 6 (calculateGroupCallTopology &amp; registerSfuControlPlane) planted bugs:
// - mesh.totalRoomConnections = n*(n-1) instead of n*(n-1)/2; sfu.serverOutboundMbps misses (n-1)
// - sfu:join returns empty existingProducers[]; sfu:produce skips socket.to(roomId).emit('sfu:new-producer')
// - disconnect leaks transports/producers/consumers and never emits 'sfu:producer-closed'</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Diagnose all 5 Sprint 7 failures before editing a single line</h4>
<p><strong>Why this step matters:</strong> Real production incidents arrive as symptoms ("audio is silent", "coturn returns 401", "ghost call stuck"), never as labeled textbook exercises. Running the diagnostic harness first mirrors how you triage tickets in Chapter 7 (<a href="/courses/socket-io/learn?lessonSlug=io-7-1-signalling">7.1</a>–<a href="/courses/socket-io/learn?lessonSlug=io-7-5-sfu">7.5</a>) before touching code.</p>
<p><strong>What to do:</strong> Run both diagnostic commands on the untouched starter directory. Do not edit any file yet. For each failing check (<code>3a–3d</code>, <code>4a–4e</code>, <code>5a–5c</code>, <code>6a–6b</code>), write down one sentence identifying the exact root cause in <code>call-signaling.mjs</code> and which Chapter 7 lesson explains it.</p>
<pre><code class="language-bash">node chay/io-lab-7/khoi-dau/kiem-thu.mjs diagnose
node chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs</code></pre>
<p><strong>Expected output (untouched starter — captured from <code>chay/io-lab-7/khoi-dau/task1-chandoan.txt</code>):</strong></p>
<div class="out">=== CHAN DOAN KHOI DAU LAB 7 (LabFlow Live Desk — Sprint 7) ===
--- NHIEM VU 3 (Bai 7.2): SDP/ICE Relay nguyen ven &amp; Trickle ICE ---
3a sdp-relay: sentSha256=7c9d7e2b341e recvSha256=b18bbb3e6491 unchanged=false
3b inspect-sdp: media=[] audio=[] video=[] lines=0
3c inspect-ice: types=[unknown,unknown,unknown] ips=[null,null,null]
3d trickle-queue: earlyStatus=dropped flushed=0 applied=1 dropped=3 order=[ice-4-late]
=&gt; KET QUA NHIEM VU 3: FAIL
--- NHIEM VU 4 (Bai 7.3): Room Semantics, Busy, Timeout, Multi-tab &amp; Ghost Call ---
4a thread-auth: code=NONE
4b offline-check: reason=NO_IMMEDIATE_END
4c ring-timeout: anReason=STUCK binhReason=STUCK leakedCalls=1
4d multitab-busy: bothTabsRang=true tab2NotifiedElsewhere=false busyPeer=NONE busySelf=NONE tab2IgnoredOnEnd=false
4e ghost-cleanup: anEndReason=GHOST_CALL_STUCK remainingCalls=1
=&gt; KET QUA NHIEM VU 4: FAIL
--- NHIEM VU 5 (Bai 7.4): TURN HMAC-SHA1, NAT Path &amp; Chi phi Relay ---
5a turn-hmac: httpValid=false ttlSec=ERR expired=401 wrongSecret=401 badFmt=invalid-format msTrap=expiry-in-milliseconds-or-too-far noSecretSafe=false
5b nat-path: full+restr=p2p-srflx sym+port(turn)=p2p-srflx sym+sym(noTurn)=p2p-srflx port+port=p2p-srflx
5c turn-cost: turnMin=100000 egressKbps=1000 egressGB=0 usd=0 maxBpsMbps=0.128
=&gt; KET QUA NHIEM VU 5: FAIL
--- NHIEM VU 6 (Bai 7.5): Mesh vs SFU Math &amp; SFU Control Plane ---
6a topology-n5: meshConn=20 meshUp=6Mbps sfuUp=1.5Mbps sfuSrvIn=7.5Mbps sfuSrvOut=7.5Mbps rec=[mesh,mesh,mesh]
6b sfu-control: joinExisting=[0,0,0,0] newNotifs=[0,0,0,0] selfNotif=false closedC=0/3 afterCProducers=4 finalLeaks=T8/P4/C0
=&gt; KET QUA NHIEM VU 6: FAIL
=== TONG KET CHAN DOAN: 0/4 nhiem vu PASS ===</div>
<p><strong>Expected output of untouched Task 2 starter (<code>chay/io-lab-7/khoi-dau/task2-khoi-dau.txt</code>):</strong></p>
<div class="out">=== DO THUC NGHIEM 7.1: BAO HIEU VS STREAM MEDIA QUA SOCKET.IO ===
[A] signaling-1on1: inFrames=0 outFrames=0 serverInKB=0.0 serverOutKB=0.0 anIceSent=8 binhIceSent=2
[B] media-trap-1viewer: chunks=20 chunkKB=100 serverInMB=0.00 serverOutMB=0.00 vsSignaling=0x
[B] media-trap-5viewer: chunks=20 chunkKB=100 serverInMB=0.00 serverOutMB=0.00 vsSignaling=0x</div>
<p><strong>Done when:</strong> You see <code>0/4 nhiem vu PASS</code> in Task 1 and all frame/byte counters (<code>inFrames</code>, <code>outFrames</code>, <code>serverInKB</code>, <code>serverOutKB</code>, <code>serverInMB</code>, <code>serverOutMB</code>) equal <code>0</code> in Task 2 starter (note that <code>anIceSent=8</code> and <code>binhIceSent=2</code> are fixed scenario counts, not wire counters), and you have written down one root-cause sentence per failing line plus answers to these three questions before editing code: (1) Why did <code>sentSha256</code> and <code>recvSha256</code> differ in <code>3a</code>? (2) Why did <code>4e</code> stay <code>GHOST_CALL_STUCK</code> even though <code>binh1.disconnect()</code> ran? (3) Why did <code>5c</code> print <code>maxBpsMbps=0.128</code> for <code>coturnMaxBpsBytesPerSec=128000</code>?</p>
<details><summary>Sample diagnosis answers (open only after writing your own)</summary>
<p><strong>Answers to the 3 diagnostic questions:</strong></p>
<ol>
<li><strong>3a SHA-256 mismatch:</strong> <code>createSdpRelayMiddleware()</code> intercepts <code>call:offer</code> and runs a regex replacing codec payload types on the <code>m=video</code> line with <code>103</code> (SDP munging), mutating the SDP in transit so its SHA-256 changes from <code>7c9d7e2b341e</code> to <code>b18bbb3e6491</code>.</li>
<li><strong>4e <code>GHOST_CALL_STUCK</code>:</strong> The starter <code>disconnect</code> handler only checks whether room <code>user:2</code> still has any socket (<code>room.size &gt; 0</code>). Because Binh's idle Tab 2 is still connected, the handler hits <code>return</code> and ignores Tab 1's crash.</li>
<li><strong>5c <code>maxBpsMbps=0.128</code>:</strong> Starter <code>estimateTurnCost()</code> divides <code>128000</code> directly by <code>1_000_000</code> without multiplying by <code>8</code>, forgetting that coturn's <code>max-bps</code> is in <em>bytes</em> per second (<code>128000 &times; 8 / 1e6 = 1.024 Mbps</code>).</li>
</ol>
<p><strong>One-line root cause per failing check:</strong></p>
<ul>
<li><strong>Task 2 starter (0 frames/bytes):</strong> <code>do-bao-hieu-vs-media.mjs</code> has not attached <code>io.engine</code> packet hooks (TODO 2a) and <code>media:chunk</code> does not broadcast to viewers (TODO 2b).</li>
<li><strong>3a / 3b / 3c / 3d (Lesson 7.2):</strong> <code>3a</code> munges <code>m=video</code> in <code>createSdpRelayMiddleware</code>; <code>3b</code> (<code>inspectSdp</code>) and <code>3c</code> (<code>classifyIceCandidate</code>) are empty stubs returning defaults; <code>3d</code> (<code>createIceCandidateQueue</code>) drops candidates arriving while <code>!ready</code> instead of buffering and flushing FIFO.</li>
<li><strong>4a / 4b / 4c / 4d / 4e (Lesson 7.3):</strong> <code>call:offer</code> omits thread room authorization (<code>4a</code>), offline room-size check (<code>4b</code>), ring timeout timer (<code>4c</code>), and busy guards (<code>4d</code>); <code>call:answer</code> forgets <code>call:answered-elsewhere</code> and <code>call:end</code> accepts stale non-owning tabs (<code>4d</code>); <code>disconnect</code> checks total user sockets instead of the call-owning socket (<code>4e</code>).</li>
<li><strong>5a / 5b / 5c (Lesson 7.4):</strong> <code>generateTurnCredentials</code> uses <code>&#36;{userId}-&#36;{nowMs}</code> in milliseconds and leaks <code>'static-dev-password'</code> when secret is empty (<code>5a</code>); <code>selectIcePath</code> always returns <code>'p2p-srflx'</code> (<code>5b</code>); <code>estimateTurnCost</code> omits fallback rate, 2-way egress, GB/USD math, and bytes-to-bits conversion (<code>5c</code>).</li>
<li><strong>6a / 6b (Lesson 7.5):</strong> <code>calculateGroupCallTopology</code> double-counts Mesh connections, misses <code>(n-1)</code> on SFU outbound, and hardcodes <code>'mesh'</code> (<code>6a</code>); <code>registerSfuControlPlane</code> returns empty <code>existingProducers</code> on join, omits <code>sfu:new-producer</code> on produce, and leaks all resources on disconnect (<code>6b</code>).</li>
</ul>
</details>

<h4>Task 2 — Measure the two layers: Signalling vs. the "stream video over Socket.IO" trap (Lesson 7.1)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-7-1-signalling">Lesson 7.1</a> makes one rule non-negotiable: Socket.IO carries <em>only</em> signalling (~28 frames, a few KB), never video/audio media. Seeing real <code>io.engine</code> byte counters jump by <code>588x</code>–<code>1764x</code> for just 20 chunks (2 seconds of 8 Mbps video) gives you hard proof to win architecture reviews.</p>
<p><strong>What to do:</strong> Open <code>chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs</code> and complete both TODOs:</p>
<ul>
<li><strong>TODO 2a:</strong> Attach <code>io.engine.on('connection', (raw) =&gt; ...)</code> (the exact same pattern used in <code>may.ts</code> in Lesson 7.1). On <code>raw.on('packet', (p) =&gt; ...)</code> when <code>p.type === 'message'</code>, increment <code>wire.inFrames</code> and add <code>packetBytes(p.data)</code> to <code>wire.inBytes</code>. Do the matching increment on <code>raw.on('packetCreate', (p) =&gt; ...)</code> into <code>wire.outFrames</code> and <code>wire.outBytes</code>.</li>
<li><strong>TODO 2b:</strong> Inside <code>socket.on('media:chunk', ({ roomId, seq, buf }, ack) =&gt; ...)</code>, broadcast <code>socket.to(roomId).emit('media:chunk', { seq, buf })</code> before calling <code>ack({ ok: true })</code> so the server relays every 100 KB binary chunk to all 1 or 5 viewers.</li>
</ul>
<pre><code class="language-bash">node chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs
node chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs | diff -u chay/io-lab-7/giai/task2-do-bao-hieu-vs-media.txt -</code></pre>
<p><strong>Expected output (measured on authoring machine: macOS arm64, Node v26.8.1 — deterministic byte counts from <code>chay/io-lab-7/giai/task2-do-bao-hieu-vs-media.txt</code>):</strong></p>
<div class="out">=== DO THUC NGHIEM 7.1: BAO HIEU VS STREAM MEDIA QUA SOCKET.IO ===
[A] signaling-1on1: inFrames=13 outFrames=15 serverInKB=3.3 serverOutKB=3.3 anIceSent=8 binhIceSent=2
[B] media-trap-1viewer: chunks=20 chunkKB=100 serverInMB=2.00 serverOutMB=2.00 vsSignaling=588x
[B] media-trap-5viewer: chunks=20 chunkKB=100 serverInMB=2.00 serverOutMB=10.01 vsSignaling=1764x</div>
<p>Notice the sharp contrast: an entire 1-on-1 call setup + teardown is <strong>28 frames total</strong> (13 in + 15 out, 3.3 KB each way — and then Socket.IO stays silent during the entire conversation). Streaming just 20 binary chunks through Socket.IO pushes <code>2.00 MB</code> out for 1 viewer (<code>588x</code>) and <code>10.01 MB</code> out for 5 viewers (<code>1764x</code>), multiplying linearly by viewer count over TCP.</p>
<p><strong>Done when:</strong> <code>diff -u</code> exits <code>0</code> with <code>inFrames=13 outFrames=15</code>, <code>serverOutMB=2.00</code> (1 viewer), and <code>serverOutMB=10.01</code> (5 viewers).</p>

<h4>Task 3 — Keep the signalling server dumb: byte-exact SDP/ICE relay &amp; Trickle ICE queue (Lesson 7.2)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-7-2-sdp-ice">Lesson 7.2</a> showed two real failure modes: (1) SDP munging on the server breaks Unified Plan codec parsing (<code>Failed to parse SessionDescription</code>), and (2) trickle ICE candidates arrive asynchronously — if a client drops candidates arriving before <code>setRemoteDescription()</code>, you reproduce cuongthai.com commit <code>680cd2323</code> ("connected, zero audio").</p>
<p><strong>What to do:</strong> Edit the Task 3 functions in <code>chay/io-lab-7/khoi-dau/call-signaling.mjs</code> to meet these contracts:</p>
<ol>
<li><strong><code>createSdpRelayMiddleware()</code> (TODO 3a):</strong> Unlike connection-level <code>io.use()</code> from <a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">Lesson 1.4</a> (which runs once before <code>connection</code>), <code>socket.use((packet, next) =&gt; ...)</code> is a per-socket <em>packet middleware</em> that intercepts every incoming event before <code>socket.on(...)</code> runs, where <code>packet</code> is <code>[eventName, payload, ...]</code> and calling <code>next()</code> passes it along. Make this middleware a pure pass-through so relayed SDP arrives byte-identical (same SHA-256). Codec preference in real apps belongs in client-side <code>RTCRtpTransceiver.setCodecPreferences()</code>, never on the server.</li>
<li><strong><code>inspectSdp(sdpText)</code> (TODO 3b):</strong> Implement a strictly read-only SDP inspector that returns <code>{ media, audioCodecs, videoCodecs, hasIceUfrag, hasFingerprint, bytes, lines }</code> — deduplicating media sections and codecs per section, detecting ICE ufrag and DTLS fingerprint lines, and measuring UTF-8 byte length and non-empty line count without mutating input.</li>
<li><strong><code>classifyIceCandidate(candidateLine)</code> (TODO 3c):</strong> Parse a standard ICE candidate line and return <code>{ type, protocol, ip, port, priority }</code> (lowercase <code>protocol</code> and <code>type</code>, numeric <code>port</code> and <code>priority</code>, or <code>'unknown'</code>/<code>null</code> fields if malformed).</li>
<li><strong><code>createIceCandidateQueue(applyCandidateFn)</code> (TODO 3d):</strong> Buffer non-null trickle ICE candidates arriving before remote SDP is ready (returning <code>'buffered'</code> with <code>droppedCount === 0</code>), then drain all buffered candidates in FIFO order when <code>markRemoteDescriptionReady()</code> is called (returning how many were flushed) while applying subsequent candidates immediately.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-7/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Expected output (from <code>chay/io-lab-7/giai/task3-sdp-ice.txt</code>):</strong></p>
<div class="out">--- NHIEM VU 3 (Bai 7.2): SDP/ICE Relay nguyen ven &amp; Trickle ICE ---
3a sdp-relay: sentSha256=7c9d7e2b341e recvSha256=7c9d7e2b341e unchanged=true
3b inspect-sdp: media=[audio,video] audio=[opus,PCMU] video=[VP8,VP9,H264,AV1] lines=25
3c inspect-ice: types=[host,srflx,relay] ips=[192.168.1.42,203.0.113.10,198.51.100.20]
3d trickle-queue: earlyStatus=buffered flushed=3 applied=4 dropped=0 order=[ice-1-host,ice-2-srflx,ice-3-relay,ice-4-late]
=&gt; KET QUA NHIEM VU 3: PASS</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 3</code> exits <code>0</code> with <code>unchanged=true</code> (SHA-256 <code>7c9d7e2b341e</code> identical on both ends), all 3 ICE types classified, and <code>flushed=3 applied=4 dropped=0</code> in exact FIFO order.</p>

<h4>Task 4 — Fix call room semantics, ring timeout, multi-tab races &amp; ghost calls (Lesson 7.3)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-7-3-room-call">Lesson 7.3</a> proved that 1-on-1 call routing gets subtle fast when users open multiple browser tabs or crash mid-call. Every edge case here comes directly from real bugs measured on <code>call.socket.ts</code> (<code>0852eb4ed</code>, <code>haitab.mjs</code>, and <code>sap.mjs</code>).</p>
<p><strong>What to do:</strong> Complete <code>registerCallSignaling()</code> in <code>chay/io-lab-7/khoi-dau/call-signaling.mjs</code>. Use the label map below to match every check printed by <code>kiem-thu.mjs 4</code> to its exact handler and <code>TODO</code> tag:</p>
<table>
<thead><tr><th>Check in <code>kiem-thu.mjs 4</code></th><th>Handler in <code>call-signaling.mjs</code></th><th><code>TODO</code> tag in starter</th><th>Expected behavior</th></tr></thead>
<tbody>
<tr><td><code>4a thread-auth</code></td><td><code>call:offer</code></td><td><code>TODO (Task 4a, 4b, 4c, 4d-busy)</code></td><td>Reject callers not in <code>thread:&lt;threadId&gt;</code> with <code>call:error</code> (<code>code: 'FORBIDDEN_THREAD'</code>).</td></tr>
<tr><td><code>4b offline-check</code></td><td><code>call:offer</code></td><td><code>TODO (Task 4a, 4b, 4c, 4d-busy)</code></td><td>If callee has no online socket in <code>user:&lt;toUserId&gt;</code>, immediately emit <code>call:end</code> (<code>callId: null, reason: 'offline'</code>) without creating a call record.</td></tr>
<tr><td><code>4c ring-timeout</code></td><td><code>call:offer</code> &amp; <code>call:answer</code></td><td><code>TODO (Task 4a, 4b, 4c, 4d-busy)</code> · <code>TODO (Task 4c-clear, 4d-multitab)</code></td><td>Auto-end unanswered ringing calls after <code>ringTimeoutMs</code> with <code>reason: 'no-answer'</code> (zero leaked entries in <code>state.calls</code>, timer unref'd and cleared on answer/end).</td></tr>
<tr><td><code>4d multitab-busy</code></td><td><code>call:offer</code>, <code>call:answer</code>, <code>call:end</code></td><td><code>TODO (Task 4a, 4b, 4c, 4d-busy)</code> · <code>TODO (Task 4c-clear, 4d-multitab)</code> · <code>TODO (Task 4d-stale-tab)</code></td><td>Emit <code>call:busy</code> (<code>who: 'self' | 'peer'</code>) when either user is busy; notify callee's other tabs with <code>call:answered-elsewhere</code> on answer; ignore <code>call:end</code> from non-owning tabs once active.</td></tr>
<tr><td><code>4e ghost-cleanup</code></td><td><code>disconnect</code></td><td><code>TODO (Task 4e)</code></td><td>End an active call with <code>peer-disconnected</code> whenever its owning tab disconnects (even if another idle tab stays connected), while ignoring idle-tab disconnects; for ringing calls, end if caller drops or callee reaches <code>0</code> tabs.</td></tr>
</tbody>
</table>
<p><em>Design hint:</em> Keep the guard order inside <code>call:offer</code> clean (authorization → busy checks → offline check → create call + ring timer), and separate the <code>'active'</code> vs <code>'ringing'</code> lifecycle inside <code>disconnect</code>. If you get stuck on exact room checks or event payloads, unfold Hints 2–3 below.</p>
<pre><code class="language-bash">node chay/io-lab-7/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Expected output (from <code>chay/io-lab-7/giai/task4-room-call.txt</code>):</strong></p>
<div class="out">--- NHIEM VU 4 (Bai 7.3): Room Semantics, Busy, Timeout, Multi-tab &amp; Ghost Call ---
4a thread-auth: code=FORBIDDEN_THREAD
4b offline-check: reason=offline
4c ring-timeout: anReason=no-answer binhReason=no-answer leakedCalls=0
4d multitab-busy: bothTabsRang=true tab2NotifiedElsewhere=true busyPeer=peer busySelf=self tab2IgnoredOnEnd=true
4e ghost-cleanup: anEndReason=peer-disconnected remainingCalls=0
=&gt; KET QUA NHIEM VU 4: PASS</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 4</code> exits <code>0</code> with <code>FORBIDDEN_THREAD</code>, immediate <code>offline</code>, clean <code>no-answer</code> with <code>leakedCalls=0</code>, Tab 2 notified &amp; ignored on stale <code>call:end</code>, and <code>anEndReason=peer-disconnected</code> with <code>remainingCalls=0</code> when Tab 1 crashes while Tab 2 stays connected.</p>

<h4>Task 5 — Fix TURN HMAC-SHA1 rotation, NAT routing &amp; TURN cost math (Lesson 7.4)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-7-4-turn">Lesson 7.4</a> tested 6 credential shapes against real <code>coturn</code> 4.6 and caught two subtle bugs: (1) using <code>&#36;{userId}-&#36;{Date.now()}</code> yields <code>401 Unauthorized</code>, and (2) using milliseconds instead of seconds makes coturn accept a credential that does not expire until year ~58,838! Meanwhile, misreading <code>max-bps=128000</code> as bits/sec instead of bytes/sec drops video to 0 fps for roughly the first 25 seconds before recovering to only ~16–21 fps at 320&times;180.</p>
<p><strong>What to do:</strong> Complete the Task 5 functions in <code>chay/io-lab-7/khoi-dau/call-signaling.mjs</code>:</p>
<ol>
<li><strong><code>generateTurnCredentials()</code> (TODO 5a):</strong> When <code>secret</code> is missing, degrade safely to STUN-only (<code>turn: false</code>, no credential field) — remove the planted <code>'static-dev-password'</code> bug. When <code>secret</code> is present, mint short-lived credentials compatible with coturn's <code>use-auth-secret</code> REST spec (expiry in Unix seconds, similar to the HMAC-SHA1 signing logic in cuongthai.com's <code>GET /api/v1/messages/ice-servers</code> at <code>src/routes/messages.routes.ts:451-453</code>) and return <code>{ iceServers, turn: true, expiresAtSec }</code>.</li>
<li><strong><code>selectIcePath(callerNat, calleeNat, hasTurn)</code> (TODO 5b):</strong> Lesson 7.4 summarizes Symmetric NAT at a high level as "P2P impossible." In this lab, we use a slightly more nuanced <em>simplified pairwise NAT model</em> (an extension beyond Lesson 7.4): because a Symmetric NAT allocates a new public port for every destination, UDP hole-punching can still succeed when the other peer sits behind a permissive NAT (<code>'full-cone'</code> or <code>'restricted'</code>) that accepts packets from an unknown source port once opened. However, pairing <code>'symmetric'</code> with <code>'symmetric'</code> or <code>'port-restricted'</code> (which strictly verifies the source port) blocks P2P — return <code>'relay'</code> if <code>hasTurn</code> is true, else <code>'failed'</code>; otherwise return <code>'p2p-srflx'</code>. Note that <code>kiem-thu.mjs 5</code> (<code>5b</code>) checks 4 representative pairs.</li>
<li><strong><code>estimateTurnCost()</code> (TODO 5c):</strong> Given monthly call minutes, TURN fallback share, per-direction bitrate, managed $/GB rate, and coturn's <code>max-bps</code> byte/sec cap, return <code>{ turnMinutes, totalEgressKbps, totalEgressGb, managedMonthlyUsd, coturnMaxMbpsPerSessionDir }</code> (GB and USD rounded to 2 decimals; <code>max-bps</code> in Mbps rounded to 3 decimals). Remember a TURN relay forwards media out to <em>both</em> peers and <code>max-bps</code> is in bytes/sec.</li>
</ol>
<div class="callout warn"><p><strong>Security note on <code>GET /api/ice-servers?userId=</code>:</strong> Real production apps (like cuongthai.com's <code>GET /api/v1/messages/ice-servers</code>) <strong>never</strong> read <code>userId</code> from a query string — anyone could spoof another user's ID. Always derive <code>userId</code> from your authenticated JWT/session middleware; <code>?userId=</code> here is strictly a lab shortcut to keep this exercise dependency-free.</p></div>
<p><strong>Assumptions passed by <code>kiem-thu.mjs 5</code> into <code>estimateTurnCost()</code> (substitute your own numbers for real planning):</strong></p>
<table>
<thead><tr><th>Parameter</th><th>Value in <code>kiem-thu.mjs 5</code></th><th>Meaning &amp; source</th></tr></thead>
<tbody>
<tr><td><code>monthlyCallMinutes</code></td><td><code>100,000</code> min/month</td><td>LabFlow Live Desk target monthly call volume.</td></tr>
<tr><td><code>turnFallbackRate</code></td><td><code>0.15</code> (15%)</td><td>Global Symmetric NAT relay share (~10–20% estimate in Lesson 7.4) &rarr; <code>15,000</code> relayed minutes.</td></tr>
<tr><td><code>videoKbpsPerDir</code></td><td><code>1000</code> kbps/dir</td><td>1 Mbps per direction &rarr; <code>2000 kbps</code> total two-way egress (~15 MB/min) &rarr; <code>225 GB</code>/month.</td></tr>
<tr><td><code>managedPricePerGb</code></td><td><code>&#36;0.40/GB</code></td><td><strong>Lower bound</strong> of Lesson 7.4's <code>&#36;0.4–1.5/GB</code> managed TURN range (&rarr; <code>&#36;90/mo</code>; at <code>&#36;1.5/GB</code> the same 225 GB costs <code>&#36;337.50/mo</code> — plug in your provider's price).</td></tr>
<tr><td><code>coturnMaxBpsBytesPerSec</code></td><td><code>128,000</code> bytes/s</td><td>Matches <code>max-bps=128000</code> in <code>coturn/turnserver.conf</code> (&rarr; <code>1.024 Mbps</code> per session per direction).</td></tr>
</tbody>
</table>
<pre><code class="language-bash">node chay/io-lab-7/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Expected output (from <code>chay/io-lab-7/giai/task5-turn-nat.txt</code>):</strong></p>
<div class="out">--- NHIEM VU 5 (Bai 7.4): TURN HMAC-SHA1, NAT Path &amp; Chi phi Relay ---
5a turn-hmac: httpValid=true ttlSec=600 expired=401 wrongSecret=401 badFmt=invalid-format msTrap=expiry-in-milliseconds-or-too-far noSecretSafe=true
5b nat-path: full+restr=p2p-srflx sym+port(turn)=relay sym+sym(noTurn)=failed port+port=p2p-srflx
5c turn-cost: turnMin=15000 egressKbps=2000 egressGB=225 usd=90 maxBpsMbps=1.024
=&gt; KET QUA NHIEM VU 5: PASS</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs 5</code> exits <code>0</code> with <code>httpValid=true ttlSec=600</code>, <code>noSecretSafe=true</code>, accurate NAT fallback decisions, <code>egressGB=225 usd=90</code>, and <code>maxBpsMbps=1.024</code>.</p>

<h4>Task 6 — Group call Mesh vs. SFU math &amp; Socket.IO <code>/sfu</code> control plane (Lesson 7.5)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-7-5-sfu">Lesson 7.5</a> proved on real <code>mediasoup</code> that moving from 1-on-1 to group calls changes the media plane from Mesh to SFU — keeping each peer's upload <code>O(1)</code> while shifting <code>N*(N-1)</code> outbound fanout to the SFU — yet <strong>Socket.IO stays unchanged as the control plane</strong> for room joins, transport negotiation, producer discovery, and disconnect cleanup.</p>
<div class="callout ok"><p><strong>SFU vocabulary &amp; simulation scope (first-time glossary):</strong></p>
<ul>
<li><strong>Router &amp; <code>routerRtpCapabilities</code>:</strong> The SFU's per-room routing engine and the list of audio/video codecs it supports so joining clients can negotiate compatible media tracks.</li>
<li><strong>Transport:</strong> A client&harr;SFU media pipe — each client typically opens one <code>send</code> transport (upload to SFU) and one <code>recv</code> transport (download from SFU).</li>
<li><strong>Producer / Consumer:</strong> A <code>producer</code> is a media stream uploaded into the SFU; a <code>consumer</code> is a forwarded copy sent down from the SFU to another viewer.</li>
<li><strong><code>paused: true</code> on <code>sfu:consume</code>:</strong> Consumers are created paused so the SFU waits until the viewer finishes attaching the track locally and calls <code>sfu:resume</code>, avoiding wasted/lost keyframes.</li>
<li><strong>Simulated media objects:</strong> In this pure-Node lab, <code>transports</code>, <code>producers</code>, and <code>consumers</code> are in-memory JavaScript <code>Map</code> objects running behind a <em>real</em> Socket.IO <code>/sfu</code> namespace — neither real <code>mediasoup</code> nor real <code>coturn</code> runs here; real RTP/SFU bandwidth numbers are drawn from Lessons 7.1–7.5.</li>
</ul>
</div>
<p><strong>What to do:</strong> Complete Task 6 in <code>chay/io-lab-7/khoi-dau/call-signaling.mjs</code>, then run Task 6 and the full acceptance suite:</p>
<ol>
<li><strong><code>calculateGroupCallTopology(n, streamMbps)</code> (TODO 6a):</strong> Fix the Mesh distinct bidirectional connection count (without changing unidirectional stream count), fix the SFU server outbound fanout across all other peers in the room, and return the right architecture recommendation (<code>'mesh'</code> for <code>n &lt;= 2</code>, <code>'mesh-borderline'</code> for <code>n === 3</code>, <code>'sfu'</code> for <code>n &gt;= 4</code>).</li>
<li><strong><code>registerSfuControlPlane(nsp)</code> (TODO 6b):</strong>
  <ul>
  <li>On <code>sfu:join</code>: return <code>routerRtpCapabilities</code> plus all already-active producers belonging to <em>other</em> sockets in the same room via <code>existingProducers</code>.</li>
  <li>On <code>sfu:produce</code>: store the new producer, acknowledge with <code>{ ok: true, producerId }</code>, and broadcast <code>sfu:new-producer</code> (<code>{ producerId, kind, ownerLabel }</code>) to every <em>other</em> peer in the room (never echoing back to the producer itself).</li>
  <li>On <code>disconnect</code>: delete every transport, consumer, and producer owned by the leaving socket so stats return to zero leaks, and notify remaining room peers with <code>sfu:producer-closed</code> (<code>{ producerId, ownerLabel }</code>) for each removed producer.</li>
  </ul>
</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-7/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-7/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Expected output for Task 6 (from <code>chay/io-lab-7/giai/task6-sfu-group.txt</code>):</strong></p>
<div class="out">--- NHIEM VU 6 (Bai 7.5): Mesh vs SFU Math &amp; SFU Control Plane ---
6a topology-n5: meshConn=10 meshUp=6Mbps sfuUp=1.5Mbps sfuSrvIn=7.5Mbps sfuSrvOut=30Mbps rec=[mesh,mesh-borderline,sfu]
6b sfu-control: joinExisting=[0,1,2,3] newNotifs=[3,2,1,0] selfNotif=false closedC=3/3 afterCProducers=3 finalLeaks=T0/P0/C0
=&gt; KET QUA NHIEM VU 6: PASS</div>
<p><strong>Expected full acceptance output (from <code>chay/io-lab-7/giai/task-all-nghiem-thu.txt</code>):</strong></p>
<div class="out">=== NGHIEM THU LAB 7 (LabFlow Live Desk — Sprint 7) ===
--- NHIEM VU 3 (Bai 7.2): SDP/ICE Relay nguyen ven &amp; Trickle ICE ---
3a sdp-relay: sentSha256=7c9d7e2b341e recvSha256=7c9d7e2b341e unchanged=true
3b inspect-sdp: media=[audio,video] audio=[opus,PCMU] video=[VP8,VP9,H264,AV1] lines=25
3c inspect-ice: types=[host,srflx,relay] ips=[192.168.1.42,203.0.113.10,198.51.100.20]
3d trickle-queue: earlyStatus=buffered flushed=3 applied=4 dropped=0 order=[ice-1-host,ice-2-srflx,ice-3-relay,ice-4-late]
=&gt; KET QUA NHIEM VU 3: PASS
--- NHIEM VU 4 (Bai 7.3): Room Semantics, Busy, Timeout, Multi-tab &amp; Ghost Call ---
4a thread-auth: code=FORBIDDEN_THREAD
4b offline-check: reason=offline
4c ring-timeout: anReason=no-answer binhReason=no-answer leakedCalls=0
4d multitab-busy: bothTabsRang=true tab2NotifiedElsewhere=true busyPeer=peer busySelf=self tab2IgnoredOnEnd=true
4e ghost-cleanup: anEndReason=peer-disconnected remainingCalls=0
=&gt; KET QUA NHIEM VU 4: PASS
--- NHIEM VU 5 (Bai 7.4): TURN HMAC-SHA1, NAT Path &amp; Chi phi Relay ---
5a turn-hmac: httpValid=true ttlSec=600 expired=401 wrongSecret=401 badFmt=invalid-format msTrap=expiry-in-milliseconds-or-too-far noSecretSafe=true
5b nat-path: full+restr=p2p-srflx sym+port(turn)=relay sym+sym(noTurn)=failed port+port=p2p-srflx
5c turn-cost: turnMin=15000 egressKbps=2000 egressGB=225 usd=90 maxBpsMbps=1.024
=&gt; KET QUA NHIEM VU 5: PASS
--- NHIEM VU 6 (Bai 7.5): Mesh vs SFU Math &amp; SFU Control Plane ---
6a topology-n5: meshConn=10 meshUp=6Mbps sfuUp=1.5Mbps sfuSrvIn=7.5Mbps sfuSrvOut=30Mbps rec=[mesh,mesh-borderline,sfu]
6b sfu-control: joinExisting=[0,1,2,3] newNotifs=[3,2,1,0] selfNotif=false closedC=3/3 afterCProducers=3 finalLeaks=T0/P0/C0
=&gt; KET QUA NHIEM VU 6: PASS
=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Done when:</strong> <code>kiem-thu.mjs all</code> prints <code>4/4 nhiem vu PASS</code> with exit code <code>0</code> and <code>finalLeaks=T0/P0/C0</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Munging SDP text on the signalling server to "force H.264".</strong> Cutting payload types out of <code>m=video</code> on the server looks quick, but breaks modern Unified Plan SDP parsing in browsers (measured in Lesson 7.2: <code>OperationError: Failed to parse SessionDescription</code>, and the user only sees "call rejected"). Keep the signalling server 100% dumb; if you must prefer a codec, call <code>RTCRtpTransceiver.setCodecPreferences()</code> on the client.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Passing <code>Date.now()</code> (milliseconds) or static credentials to TURN.</strong> Coturn's <code>use-auth-secret</code> expects <code>&lt;unixSeconds&gt;:&lt;userId&gt;</code>. Passing <code>&#36;{userId}-&#36;{Date.now()}</code> fails immediately with <code>401 Unauthorized</code>; worse, passing <code>Date.now() + 600_000</code> in milliseconds succeeds silently because coturn interprets the 13-digit number as <em>seconds</em> — minting a key valid until year ~58,838! Always use <code>Math.floor(nowMs / 1000) + 600</code> and return STUN-only when <code>TURN_SECRET</code> is missing.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating Socket.IO as a media server or building a custom SFU.</strong> Streaming <code>MediaRecorder</code> buffers over Socket.IO turns a 3.3 KB signalling channel into 10+ MB of TCP fanout every 2 seconds (1,764x at 5 viewers) with head-of-line blocking on packet loss. And writing your own SFU requires implementing RTP, RTCP, DTLS-SRTP, congestion control, and codec packetization (<code>mediasoup</code>'s C++ worker alone is 116,784 lines). Use Socket.IO strictly for signalling and adopt <code>mediasoup</code>, LiveKit, Janus, or a managed SFU for group media.</p></div>

<ul>
<li><strong>Tracking active calls only by "does the user still have any socket?":</strong> <em>Symptom:</em> Tab 1 crashes mid-call while Tab 2 is open, yet the other peer never gets <code>call:end</code> (ghost call, Task 4e). <em>Root cause:</em> <code>io.sockets.adapter.rooms.get('user:' + id).size</code> is still <code>1</code> because of Tab 2. <em>Fix:</em> Track calls by <code>callId</code> + both <code>userId</code>s <em>and</em> record the call-owning <code>callerSocketId</code> / <code>calleeSocketId</code>; terminate immediately when an owning socket disconnects, while ignoring disconnects from idle tabs.</li>
<li><strong>Forgetting to clear the ringing timeout on <code>call:answer</code> or <code>call:end</code>:</strong> <em>Symptom:</em> An active call suddenly drops 45 seconds after ringing started, or Node refuses to exit cleanly. <em>Root cause:</em> The <code>setTimeout</code> handle kept firing after state transitioned to <code>'active'</code>. <em>Fix:</em> Always call <code>clearTimeout(call.timer)</code> inside both <code>call:answer</code> and <code>endCall()</code>, and check <code>status === 'ringing'</code> inside the timeout callback.</li>
<li><strong>Broadcasting <code>sfu:new-producer</code> with <code>nsp.to(roomId).emit(...)</code> instead of <code>socket.to(roomId).emit(...)</code>:</strong> <em>Symptom:</em> Peers try to consume their own webcam stream (echo loop) and <code>selfNotif=true</code> fails Task 6b. <em>Root cause:</em> <code>nsp.to(roomId)</code> includes the sender. <em>Fix:</em> Always use <code>socket.to(meta.roomId).emit(...)</code> for <code>sfu:new-producer</code> and <code>sfu:producer-closed</code>.</li>
<li><strong>Confusing <code>coturn</code> <code>max-bps</code> bytes/sec with bits/sec:</strong> <em>Symptom:</em> Setting <code>max-bps=16000</code> thinking it means 128 kbps actually caps video at 128 kbps total — dropping received frame rate to 0 fps for roughly the first 25 seconds, after which it recovers to only ~16–21 fps at 320&times;180 (measured in Lesson 7.4). <em>Root cause:</em> In coturn, <code>max-bps</code> is <em>bytes per second</em> per session per direction (<code>128000</code> bytes/sec = <code>1.024 Mbps</code>). <em>Fix:</em> Always multiply bytes/sec by <code>8</code> when converting to Mbps.</li>
</ul>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Direction to think (Tasks 2–6)</summary>
<ul>
<li><strong>Task 2:</strong> Every Socket.IO payload (text JSON or binary <code>Buffer</code>) travels inside an Engine.IO <code>'message'</code> packet. Which two events on a raw Engine.IO socket fire for inbound vs. outbound packets?</li>
<li><strong>Task 3:</strong> Think of the signalling server as a sealed-envelope courier: whatever SDP goes in must come out byte-identical. For Trickle ICE, ask what happens when <code>call:ice</code> arrives before <code>setRemoteDescription()</code> finishes — how do you avoid losing early candidates?</li>
<li><strong>Task 4:</strong> Separate <em>who belongs to the call</em> (<code>userId</code> + <code>callId</code>) from <em>which browser tab is holding the active WebRTC peer connection</em> (<code>callerSocketId</code> / <code>calleeSocketId</code>).</li>
<li><strong>Task 5:</strong> Ask four questions: (a) what time unit does coturn expect for expiry (seconds or milliseconds)? (b) what should the API return when <code>TURN_SECRET</code> is absent? (c) how many directions does a TURN relay transmit outward per call? (d) is coturn's <code>max-bps</code> measured in bytes/sec or bits/sec?</li>
<li><strong>Task 6:</strong> Count the undirected edges of a complete graph on <code>N</code> vertices for Mesh connections. For an SFU, ask how many other participants receive each of the <code>N</code> incoming streams, and which Map entries belong to a disconnecting socket.</li>
</ul>
</details>

<details><summary>Hint 2 — Concrete formulas, patterns &amp; edge cases to check</summary>
<ul>
<li><strong>Task 3b/3c regex:</strong> Track <code>currentSection</code> whenever a line starts with <code>m=audio</code> or <code>m=video</code>, then extract codecs with <code>line.match(/^a=rtpmap:&#92;d+&#92;s+([^/&#92;s]+)/)</code>. For ICE candidates, match <code>/^candidate:&#92;S+&#92;s+&#92;d+&#92;s+(udp|tcp)&#92;s+(&#92;d+)&#92;s+(&#92;S+)&#92;s+(&#92;d+)&#92;s+typ&#92;s+(&#92;S+)/i</code>.</li>
<li><strong>Task 4 order of guards in <code>call:offer</code>:</strong> Check (1) <code>socket.rooms.has(&#96;thread:&#36;{threadId}&#96;)</code> &rarr; <code>call:error</code>, (2) <code>state.userToCall.has(user.id)</code> &rarr; <code>call:busy</code> (<code>self</code>), (3) <code>state.userToCall.has(toUserId)</code> &rarr; <code>call:busy</code> (<code>peer</code>), (4) <code>io.sockets.adapter.rooms.get(&#96;user:&#36;{toUserId}&#96;)?.size</code> &rarr; <code>call:end</code> (<code>offline</code>). Only after all 4 pass do you mint <code>callId</code> and start <code>setTimeout</code>.</li>
<li><strong>Task 4d/4e multi-tab rule:</strong> In <code>call:answer</code>, emit <code>socket.to(&#96;user:&#36;{user.id}&#96;).emit('call:answered-elsewhere', { callId })</code>. In <code>call:end</code>, ignore the event if <code>call.status === 'active'</code> and <code>socket.id</code> is neither <code>callerSocketId</code> nor <code>calleeSocketId</code>. In <code>disconnect</code>, handle <code>'active'</code> and <code>'ringing'</code> in separate branches!</li>
<li><strong>Task 5a/5b/5c formulas:</strong> Coturn REST auth uses <code>expirySec = Math.floor(nowMs / 1000) + ttlSec</code>, <code>username = "&#36;{expirySec}:&#36;{userId}"</code>, and <code>credential = base64(HMAC-SHA1(secret, username))</code>. Under our simplified pairwise NAT model (5b), the 3 ordered pairs that require relay are <code>('symmetric','symmetric')</code>, <code>('symmetric','port-restricted')</code>, and <code>('port-restricted','symmetric')</code> (all other pairs return <code>'p2p-srflx'</code>). For cost (5c): <code>totalEgressKbps = 2 &times; videoKbpsPerDir</code>, <code>totalEgressGb = (turnMinutes &times; ((totalEgressKbps &times; 1000) / 8) &times; 60) / 1e9</code>, and <code>coturnMaxMbpsPerSessionDir = (coturnMaxBpsBytesPerSec &times; 8) / 1_000_000</code>.</li>
<li><strong>Task 6a/6b formulas &amp; cleanup:</strong> Mesh distinct connections = <code>N*(N-1)/2</code>; SFU server outbound = <code>N*(N-1)*streamMbps</code>. On <code>disconnect</code> inside <code>/sfu</code>, loop over <code>transports</code>, <code>consumers</code>, and <code>producers</code>, delete every entry with <code>ownerSocketId === socket.id</code>, and for every deleted producer emit <code>socket.to(meta.roomId).emit('sfu:producer-closed', { producerId: id, ownerLabel: p.ownerLabel })</code>.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution snippets for the trickiest pieces</summary>
<p><strong>Task 4 disconnect handler (fixes both <code>haitab.mjs</code> and <code>sap.mjs</code>):</strong></p>
<pre><code class="language-javascript">socket.on('disconnect', () =&gt; {
  const callId = state.userToCall.get(user.id);
  if (!callId) return;
  const call = state.calls.get(callId);
  if (!call) return;

  if (call.status === 'active') {
    if (socket.id === call.callerSocketId || socket.id === call.calleeSocketId) {
      endCall(call, 'peer-disconnected');
    }
    return;
  }
  if (socket.id === call.callerSocketId) {
    endCall(call, 'peer-disconnected');
    return;
  }
  if (user.id === call.calleeId) {
    const remaining = io.sockets.adapter.rooms.get(&#96;user:&#36;{call.calleeId}&#96;);
    if (!remaining || remaining.size === 0) endCall(call, 'peer-disconnected');
  }
});</code></pre>
<p><strong>Task 5a TURN credential generator (coturn <code>use-auth-secret</code>):</strong></p>
<pre><code class="language-javascript">const iceServers = [];
if (stunUrl) iceServers.push({ urls: stunUrl });
if (!secret) return { iceServers, turn: false };
const expirySec = Math.floor(nowMs / 1000) + ttlSec;
const username = &#96;&#36;{expirySec}:&#36;{userId}&#96;;
const credential = crypto.createHmac('sha1', secret).update(username).digest('base64');
iceServers.push({ urls: turnUrl, username, credential });
return { iceServers, turn: true, expiresAtSec: expirySec };</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Starter diagnosis &amp; root-cause analysis</td><td>1</td><td>Ran <code>kiem-thu.mjs diagnose</code> (<code>0/4 PASS</code>) and correctly answered all 3 diagnostic questions before editing.</td></tr>
<tr><td>Task 2 — Signalling vs. media-over-Socket.IO measurement</td><td>1.5</td><td><code>do-bao-hieu-vs-media.mjs</code> matches <code>giai/task2-do-bao-hieu-vs-media.txt</code> with <code>diff -u</code> exit code <code>0</code> (28 frames vs 588x/1764x).</td></tr>
<tr><td>Task 3 — Dumb SDP/ICE relay, inspectors &amp; Trickle ICE queue</td><td>2</td><td><code>kiem-thu.mjs 3</code> prints <code>PASS</code>: identical SHA-256, 25 SDP lines parsed, 3 ICE types classified, 3 early candidates buffered &amp; flushed FIFO (<code>dropped=0</code>).</td></tr>
<tr><td>Task 4 — Call room semantics, timeout, multi-tab &amp; ghost cleanup</td><td>2</td><td><code>kiem-thu.mjs 4</code> prints <code>PASS</code>: <code>FORBIDDEN_THREAD</code>, instant <code>offline</code>, <code>no-answer</code> with <code>0</code> leaks, Tab 2 ignored on <code>call:end</code>, Tab 1 crash sends <code>peer-disconnected</code>.</td></tr>
<tr><td>Task 5 — TURN HMAC-SHA1 rotation, NAT path &amp; cost math</td><td>1.5</td><td><code>kiem-thu.mjs 5</code> prints <code>PASS</code>: HTTP <code>/api/ice-servers</code> valid 600 s HMAC, STUN-only without secret, Symmetric NAT relay/fail, <code>225 GB / &#36;90 / 1.024 Mbps</code>.</td></tr>
<tr><td>Task 6 — Group call Mesh vs. SFU math &amp; <code>/sfu</code> control plane</td><td>2</td><td><code>kiem-thu.mjs 6</code> and <code>kiem-thu.mjs all</code> print <code>4/4 nhiem vu PASS</code> with <code>sfuSrvOut=30Mbps</code>, <code>selfNotif=false</code>, <code>closedC=3/3</code>, and <code>finalLeaks=T0/P0/C0</code>.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All scripts use ports <code>19170–19174</code> only and shut down cleanly without browser, Redis, or Docker.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Complete tested files live in <code>chay/io-lab-7/giai/do-bao-hieu-vs-media.mjs</code> and <code>chay/io-lab-7/giai/call-signaling.mjs</code>. Key completed sections are shown below:</p>
<p><strong>1. Task 2 completed engine.io byte counter &amp; media relay (<code>chay/io-lab-7/giai/do-bao-hieu-vs-media.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Solution 2a: count every engine.io message frame (text and binary) on the server
io.engine.on('connection', (raw) =&gt; {
  raw.on('packet', (p) =&gt; {
    if (p.type === 'message') {
      wire.inFrames++;
      wire.inBytes += packetBytes(p.data);
    }
  });
  raw.on('packetCreate', (p) =&gt; {
    if (p.type === 'message') {
      wire.outFrames++;
      wire.outBytes += packetBytes(p.data);
    }
  });
});

// Solution 2b: relay media chunk to every viewer in roomId (anti-pattern measurement)
socket.on('media:chunk', ({ roomId, seq, buf }, ack) =&gt; {
  socket.to(roomId).emit('media:chunk', { seq, buf });
  if (typeof ack === 'function') ack({ ok: true });
});</code></pre>
<p><strong>2. Tasks 3–6 completed signalling module (<code>chay/io-lab-7/giai/call-signaling.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 3 (Lesson 7.2)
export function createSdpRelayMiddleware() {
  return (_packet, next) =&gt; { next(); };
}

export function inspectSdp(sdpText) {
  const raw = String(sdpText ?? '');
  const lines = raw.split(/&#92;r?&#92;n/).filter((l) =&gt; l.length &gt; 0);
  const media = [], audioCodecs = [], videoCodecs = [];
  let currentSection = null, hasIceUfrag = false, hasFingerprint = false;
  for (const line of lines) {
    if (line.startsWith('m=')) {
      const kind = line.slice(2).split(' ')[0];
      currentSection = kind;
      if (!media.includes(kind)) media.push(kind);
    } else if (line.startsWith('a=rtpmap:')) {
      const m = line.match(/^a=rtpmap:&#92;d+&#92;s+([^/&#92;s]+)/);
      if (m) {
        if (currentSection === 'audio' &amp;&amp; !audioCodecs.includes(m[1])) audioCodecs.push(m[1]);
        if (currentSection === 'video' &amp;&amp; !videoCodecs.includes(m[1])) videoCodecs.push(m[1]);
      }
    } else if (line.startsWith('a=ice-ufrag:')) hasIceUfrag = true;
    else if (line.startsWith('a=fingerprint:')) hasFingerprint = true;
  }
  return { media, audioCodecs, videoCodecs, hasIceUfrag, hasFingerprint, bytes: Buffer.byteLength(raw, 'utf8'), lines: lines.length };
}

export function classifyIceCandidate(candidateLine) {
  const m = String(candidateLine ?? '').match(/^candidate:&#92;S+&#92;s+&#92;d+&#92;s+(udp|tcp)&#92;s+(&#92;d+)&#92;s+(&#92;S+)&#92;s+(&#92;d+)&#92;s+typ&#92;s+(&#92;S+)/i);
  if (!m) return { type: 'unknown', protocol: 'unknown', ip: null, port: null, priority: null };
  return { protocol: m[1].toLowerCase(), priority: Number(m[2]), ip: m[3], port: Number(m[4]), type: m[5].toLowerCase() };
}

export function createIceCandidateQueue(applyCandidateFn) {
  let ready = false, appliedCount = 0;
  const pending = [], droppedCount = 0;
  return {
    push(candidate) {
      if (!candidate) return 'end';
      if (!ready) { pending.push(candidate); return 'buffered'; }
      applyCandidateFn(candidate); appliedCount++; return 'applied';
    },
    markRemoteDescriptionReady() {
      ready = true;
      let flushed = 0;
      while (pending.length &gt; 0) { applyCandidateFn(pending.shift()); appliedCount++; flushed++; }
      return flushed;
    },
    stats() { return { ready, bufferedCount: pending.length, appliedCount, droppedCount }; },
  };
}

// Task 4 (Lesson 7.3) — core handlers inside registerCallSignaling
socket.on('call:offer', ({ threadId, toUserId, sdp, withVideo = true }) =&gt; {
  if (!socket.rooms.has(&#96;thread:&#36;{threadId}&#96;)) { socket.emit('call:error', { code: 'FORBIDDEN_THREAD', threadId }); return; }
  if (state.userToCall.has(user.id)) { socket.emit('call:busy', { threadId, who: 'self' }); return; }
  if (state.userToCall.has(toUserId)) { socket.emit('call:busy', { threadId, who: 'peer' }); return; }
  const targetRoom = io.sockets.adapter.rooms.get(&#96;user:&#36;{toUserId}&#96;);
  if (!targetRoom || targetRoom.size === 0) { socket.emit('call:end', { callId: null, threadId, reason: 'offline' }); return; }
  const callId = crypto.randomUUID();
  const call = { callId, threadId, callerId: user.id, calleeId: toUserId, callerSocketId: socket.id, calleeSocketId: null, status: 'ringing', timer: null };
  call.timer = setTimeout(() =&gt; { if (state.calls.get(callId)?.status === 'ringing') endCall(call, 'no-answer'); }, ringTimeoutMs);
  if (typeof call.timer.unref === 'function') call.timer.unref();
  state.calls.set(callId, call); state.userToCall.set(user.id, callId); state.userToCall.set(toUserId, callId);
  socket.emit('call:ringing', { callId, threadId, toUserId });
  io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:incoming', { callId, threadId, fromUserId: user.id, fromName: user.name, sdp, withVideo: Boolean(withVideo) });
});

socket.on('call:answer', ({ callId, sdp }) =&gt; {
  const call = state.calls.get(callId);
  if (!call || call.calleeId !== user.id || call.status !== 'ringing') return;
  if (call.timer) { clearTimeout(call.timer); call.timer = null; }
  call.status = 'active'; call.calleeSocketId = socket.id;
  io.to(&#96;user:&#36;{call.callerId}&#96;).emit('call:answered', { callId, sdp });
  socket.to(&#96;user:&#36;{user.id}&#96;).emit('call:answered-elsewhere', { callId });
});

socket.on('call:end', ({ callId }) =&gt; {
  const call = state.calls.get(callId);
  if (!call || (call.callerId !== user.id &amp;&amp; call.calleeId !== user.id)) return;
  if (call.status === 'active' &amp;&amp; socket.id !== call.callerSocketId &amp;&amp; socket.id !== call.calleeSocketId) return;
  endCall(call, 'hangup');
});

socket.on('disconnect', () =&gt; {
  const callId = state.userToCall.get(user.id);
  if (!callId) return;
  const call = state.calls.get(callId);
  if (!call) return;
  if (call.status === 'active') {
    if (socket.id === call.callerSocketId || socket.id === call.calleeSocketId) endCall(call, 'peer-disconnected');
    return;
  }
  if (socket.id === call.callerSocketId) { endCall(call, 'peer-disconnected'); return; }
  if (user.id === call.calleeId) {
    const remaining = io.sockets.adapter.rooms.get(&#96;user:&#36;{call.calleeId}&#96;);
    if (!remaining || remaining.size === 0) endCall(call, 'peer-disconnected');
  }
});

// Task 5 (Lesson 7.4)
export function generateTurnCredentials({ userId, secret, turnUrl = 'turn:turn.labflow.local:3478?transport=udp', stunUrl = 'stun:stun.l.google.com:19302', ttlSec = 600, nowMs = Date.now() }) {
  const iceServers = [];
  if (stunUrl) iceServers.push({ urls: stunUrl });
  if (!secret) return { iceServers, turn: false };
  const expirySec = Math.floor(nowMs / 1000) + ttlSec;
  const username = &#96;&#36;{expirySec}:&#36;{userId}&#96;;
  const credential = crypto.createHmac('sha1', secret).update(username).digest('base64');
  iceServers.push({ urls: turnUrl, username, credential });
  return { iceServers, turn: true, expiresAtSec: expirySec };
}

export function selectIcePath(callerNat, calleeNat, hasTurn) {
  const needsRelay = (callerNat === 'symmetric' &amp;&amp; calleeNat === 'symmetric')
    || (callerNat === 'symmetric' &amp;&amp; calleeNat === 'port-restricted')
    || (callerNat === 'port-restricted' &amp;&amp; calleeNat === 'symmetric');
  if (!needsRelay) return 'p2p-srflx';
  return hasTurn ? 'relay' : 'failed';
}

export function estimateTurnCost({ monthlyCallMinutes, turnFallbackRate = 0.15, videoKbpsPerDir = 1000, managedPricePerGb = 0.4, coturnMaxBpsBytesPerSec = 128_000 }) {
  const turnMinutes = Number((monthlyCallMinutes * turnFallbackRate).toFixed(2));
  const totalEgressKbps = videoKbpsPerDir * 2;
  const bytesPerMinute = ((totalEgressKbps * 1000) / 8) * 60;
  const totalEgressGb = Number(((turnMinutes * bytesPerMinute) / 1e9).toFixed(2));
  const managedMonthlyUsd = Number((totalEgressGb * managedPricePerGb).toFixed(2));
  const coturnMaxMbpsPerSessionDir = Number(((coturnMaxBpsBytesPerSec * 8) / 1_000_000).toFixed(3));
  return { turnMinutes, totalEgressKbps, totalEgressGb, managedMonthlyUsd, coturnMaxMbpsPerSessionDir };
}

// Task 6 (Lesson 7.5)
export function calculateGroupCallTopology(n, streamMbps = 1.5) {
  const round2 = (x) =&gt; Number(x.toFixed(2));
  return {
    n,
    mesh: {
      peerConnectionsPerPeer: n - 1,
      totalRoomConnections: (n * (n - 1)) / 2,
      totalUnidirectionalStreams: n * (n - 1),
      uploadMbpsPerPeer: round2((n - 1) * streamMbps),
      downloadMbpsPerPeer: round2((n - 1) * streamMbps),
    },
    sfu: {
      uploadMbpsPerPeer: round2(streamMbps),
      downloadMbpsPerPeer: round2((n - 1) * streamMbps),
      serverInboundMbps: round2(n * streamMbps),
      serverOutboundMbps: round2(n * (n - 1) * streamMbps),
    },
    recommendation: n &lt;= 2 ? 'mesh' : n === 3 ? 'mesh-borderline' : 'sfu',
  };
}

export function registerSfuControlPlane(nsp) {
  const transports = new Map(), producers = new Map(), consumers = new Map();
  let idSeq = 0;
  nsp.on('connection', (socket) =&gt; {
    socket.on('sfu:join', ({ roomId, peerLabel }, ack) =&gt; {
      socket.join(roomId);
      socket.data.sfu = { roomId, peerLabel };
      const existingProducers = [];
      for (const p of producers.values()) {
        if (p.roomId === roomId &amp;&amp; p.ownerSocketId !== socket.id) {
          existingProducers.push({ producerId: p.id, kind: p.kind, ownerLabel: p.ownerLabel });
        }
      }
      if (typeof ack === 'function') ack({ routerRtpCapabilities: { codecs: ['audio/opus', 'video/VP8'] }, existingProducers });
    });
    socket.on('sfu:produce', ({ transportId, kind }, ack) =&gt; {
      const t = transports.get(transportId), meta = socket.data.sfu;
      if (!t || t.ownerSocketId !== socket.id || !meta) { if (typeof ack === 'function') ack({ ok: false, error: 'invalid-transport' }); return; }
      const id = &#96;prod-&#36;{++idSeq}&#96;;
      producers.set(id, { id, kind, ownerSocketId: socket.id, ownerLabel: meta.peerLabel, roomId: meta.roomId });
      if (typeof ack === 'function') ack({ ok: true, producerId: id });
      socket.to(meta.roomId).emit('sfu:new-producer', { producerId: id, kind, ownerLabel: meta.peerLabel });
    });
    socket.on('disconnect', () =&gt; {
      const meta = socket.data.sfu;
      for (const [id, t] of transports) if (t.ownerSocketId === socket.id) transports.delete(id);
      for (const [id, c] of consumers) if (c.ownerSocketId === socket.id) consumers.delete(id);
      for (const [id, p] of producers) {
        if (p.ownerSocketId === socket.id) {
          producers.delete(id);
          if (meta?.roomId) socket.to(meta.roomId).emit('sfu:producer-closed', { producerId: id, ownerLabel: p.ownerLabel });
        }
      }
    });
  });
  return { getStats: () =&gt; ({ transports: transports.size, producers: producers.size, consumers: consumers.size }) };
}</code></pre>
<p><strong>Verified acceptance output (from <code>chay/io-lab-7/giai/task-all-nghiem-thu.txt</code>):</strong></p>
<div class="out">=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Why every design choice matters:</strong> (1) Keeping Socket.IO strictly for signalling keeps server traffic at a few KB per call instead of gigabits of TCP media fanout; (2) passing SDP and ICE untouched prevents Unified Plan parser failures while client-side ICE queuing eliminates the pre-answer silent-call race; (3) tracking calls by <code>callId</code> + both <code>userId</code>s + owning <code>socket.id</code> fixes both multi-tab hang-up accidents (<code>haitab.mjs</code>) and ghost calls when an active tab crashes (<code>sap.mjs</code>); (4) signing coturn credentials in Unix seconds with HMAC-SHA1 and zero static fallbacks prevents both <code>401</code> outages and open-relay abuse; and (5) keeping Socket.IO as the SFU control plane lets you migrate from 1-on-1 P2P to group calls without throwing away your auth, rooms, or presence stack.</p>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Scale the media-over-Socket.IO trap to 10 viewers &amp; hit <code>maxHttpBufferSize</code>:</strong> Extend <code>do-bao-hieu-vs-media.mjs</code> to measure <code>10</code> viewers (still 20 chunks &times; 100 KB), then lower <code>maxHttpBufferSize</code> to <code>50_000</code> (50 KB) and observe what happens to the publisher's connection when it emits a 100 KB chunk. <strong>Done when:</strong> you log the 10-viewer total-bytes multiplier (~<code>3,200x</code>, computed as <code>(serverIn + serverOut) / (Scenario A serverIn + serverOut)</code>) and confirm Socket.IO drops the oversized socket immediately.</li>
<li><strong>Debug the Lesson 7.4 "stuck in calling" incident &amp; late <code>call:ice</code> races:</strong> Remember cuongthai.com's real bug in <code>cuocGoi.ts:98-104</code> (Lesson 7.4): under strict NAT with no TURN, <code>iceConnectionState</code> stops at <code>'disconnected'</code> while <code>connectionState</code> flips to <code>'failed'</code> after ~15.6 s, leaving the caller stuck in <code>'dang-goi'</code> for 68.5 s+ because the handler only watched <code>iceConnectionState === 'failed'</code>. Build a mock <code>RTCPeerConnection</code> emitter in Node that fires <code>iceConnectionState = 'disconnected'</code> followed by <code>connectionState = 'failed'</code>, write a watcher bridge that listens to <em>both</em> events (plus a fallback timer if stuck in <code>'disconnected'</code>) and triggers <code>call:end</code> cleanly, and also verify that late <code>call:ice</code> frames arriving after <code>call:end</code> (or delivered to an idle second tab) are silently ignored. <strong>Done when:</strong> the mock call exits with a failure reason within your timeout window instead of hanging, and late/idle-tab <code>call:ice</code> packets produce zero errors and zero stray relays.</li>
<li><strong>Test two more multi-tab call edge cases in Task 4:</strong> Add a small script testing (a) Binh rejects on Tab 1 (<code>call:reject</code>) and verify both An and Binh's Tab 2 receive <code>call:end</code> with <code>reason: 'rejected'</code>, and (b) while ringing, Binh closes Tab 2 (leaving Tab 1 alive) — verify the call keeps ringing until Tab 1 answers, whereas closing <em>both</em> tabs terminates the ringing call with <code>peer-disconnected</code>. <strong>Done when:</strong> both cases pass with <code>state.calls.size === 0</code> at the end.</li>
<li><strong>Measure Socket.IO signalling bytes for Mesh vs. SFU as <code>N = 2..6</code>:</strong> Write a pure-Node script on port <code>19175</code> comparing total <code>io.engine</code> signalling bytes when <code>N</code> peers establish a full Mesh (each pair exchanges offer + answer + 4 ICE candidates = <code>N*(N-1)/2</code> pairs) versus joining your <code>/sfu</code> control plane (each peer creates 2 transports, 1 producer, and <code>N-1</code> consumers). <strong>Done when:</strong> your table confirms Mesh signalling grows quadratically with pairs while SFU control traffic remains tiny (tens of KB) compared to tens of Mbps of media.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In real Node.js / Socket.IO products (telehealth apps, customer-support call widgets, FPT Software outsourcing projects, and cuongthai.com's own messenger), WebRTC signalling is one of the highest-signal system-design topics for backend candidates because it exposes whether you understand the separation between <em>control plane</em> and <em>data plane</em>, NAT traversal economics, and multi-tab state machines.</p>
<ul>
<li><strong>Question 1: "We already have Socket.IO connected for chat — why not just emit video chunks through Socket.IO instead of adding WebRTC?"</strong><br /><em>Sample answer:</em> Socket.IO runs over TCP and routes every byte through the Node.js server. Even a single 1 Mbps video call becomes 2 Mbps through your server, and 5 viewers multiply egress 5&times; — plus TCP retransmits lost frames and causes multi-second head-of-line stalls. WebRTC sends RTP over UDP directly peer-to-peer so the server handles only ~28 tiny signalling frames (~3–30 KB) per call.</li>
<li><strong>Question 2: "A user says their video call connects on home Wi-Fi, works on one office network, but stays stuck on 'connecting' on 4G or corporate Wi-Fi. How do you diagnose it?"</strong><br /><em>Sample answer:</em> Classic Symmetric NAT symptom (~10–20% of users). STUN (<code>srflx</code>) cannot predict the external port mapping behind Symmetric NAT, so direct P2P fails and you need a TURN relay (<code>coturn</code> or managed TURN). I would check whether <code>GET /api/ice-servers</code> returned valid short-lived HMAC-SHA1 TURN entries (<code>&lt;expirySec&gt;:&lt;userId&gt;</code>, not <code>401</code>), whether UDP port 3478 and the relay port range are open on the TURN host, and whether the client handles <code>onconnectionstatechange === 'failed'</code> rather than only <code>iceConnectionState</code>.</li>
<li><strong>Question 3: "How would you extend a 1-on-1 WebRTC call feature on Socket.IO to support 6-person group video calls?"</strong><br /><em>Sample answer:</em> Do not scale P2P Mesh past 2–3 users because each peer's upload grows as <code>(N-1) &times; stream</code> (7.5 Mbps at <code>N=6</code> for 1.5 Mbps streams). Keep Socket.IO as the control plane for room membership, transport params, producer notifications, and cleanup, and introduce a battle-tested SFU (like <code>mediasoup</code> or LiveKit) for the media plane so every peer uploads only 1 stream (<code>O(1)</code>) while the SFU handles <code>N*(N-1)</code> outbound forwarding.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Signalling (Control Plane)</span><span class="v">Exchanging SDP offers/answers, ICE candidates, and call state over Socket.IO (~few KB) so peers can establish a direct media session.</span></div>
<div class="kv"><span class="k">SDP (Session Description Protocol)</span><span class="v">Plain-text payload listing media tracks, codecs (<code>a=rtpmap</code>), ICE credentials, and DTLS fingerprints; signalling servers must relay it untouched.</span></div>
<div class="kv"><span class="k">Trickle ICE (<code>host</code> / <code>srflx</code> / <code>relay</code>)</span><span class="v">Sending network candidates asynchronously as they are discovered (local LAN, STUN public IP, TURN relay) and buffering early ones until remote SDP is set.</span></div>
<div class="kv"><span class="k">SDP Munging</span><span class="v">Manually rewriting SDP strings with regex on the server or client — an anti-pattern that breaks modern Unified Plan codec negotiation.</span></div>
<div class="kv"><span class="k">Ghost Call</span><span class="v">A stuck call left behind when a peer crashes or disconnects without server-side cleanup (especially subtle when a user has multiple tabs open).</span></div>
<div class="kv"><span class="k">Symmetric NAT &amp; TURN (<code>coturn</code>)</span><span class="v">Strict NAT (~15% of users) that assigns a different public port per destination, breaking P2P hole-punching and requiring a paid TURN media relay.</span></div>
<div class="kv"><span class="k">HMAC-SHA1 Short-Lived TURN Auth</span><span class="v">Coturn <code>use-auth-secret</code> scheme using <code>username = &lt;unixSec&gt;:&lt;userId&gt;</code> and <code>base64(HMAC-SHA1(secret, username))</code> expiring in ~10 minutes.</span></div>
<div class="kv"><span class="k">Mesh vs. SFU (Selective Forwarding Unit)</span><span class="v">Mesh connects every peer to every peer (<code>O(N)</code> peer upload, breaks at <code>N &ge; 4</code>); SFU receives 1 stream per peer (<code>O(1)</code> upload) and forwards <code>N*(N-1)</code> streams from the server.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Video calls split cleanly into two layers: Socket.IO carries a few KB of signalling (28 frames in Task 2), while WebRTC carries megabits/sec of RTP/UDP media — streaming binary media through Socket.IO multiplies server load by hundreds to thousands of times.</li>
<li>Keep your signalling server strictly dumb (SHA-256 byte-identical SDP and ICE relay), never munge SDP on the server, and always buffer early trickle ICE candidates on the client until <code>setRemoteDescription()</code> succeeds.</li>
<li>Production call rooms require <code>thread:</code> authorization, <code>call:busy</code> vs. instant <code>offline</code> rejection, server-side ringing timeouts, <code>call:answered-elsewhere</code> for extra tabs, and owning-socket disconnect cleanup to prevent ghost calls.</li>
<li>Mint short-lived TURN credentials over HTTP in Unix <em>seconds</em> (<code>&lt;expirySec&gt;:&lt;userId&gt;</code> + HMAC-SHA1), degrade safely to STUN-only when <code>TURN_SECRET</code> is missing, and remember coturn's <code>max-bps</code> is in bytes/sec (<code>128000</code> = <code>1.024 Mbps</code>).</li>
<li>Mesh breaks past 2–3 participants; group calls use an SFU (mediasoup/LiveKit/Janus) for the media plane (shifting <code>O(N&sup2;)</code> outbound fanout to the server) while keeping Socket.IO as the control plane.</li>
</ul>

<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 Official Documentation</span><span class="lc-sub">Reference guide for rooms, namespaces, middleware, acknowledgements, and disconnect handling used by both 1-on-1 and SFU signalling servers.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Server API</span><span class="lc-sub">Full signatures for <code>io.engine</code> packet hooks, <code>socket.use()</code>, <code>socket.rooms</code>, <code>io.to()</code>, <code>socket.to()</code>, and custom namespaces like <code>io.of('/sfu')</code>.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Client API</span><span class="lc-sub">Client options for <code>auth</code>, WebSocket transport, <code>emitWithAck()</code>, and event listeners used to drive deterministic Node.js signalling peers.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Lab thực hành · Báo hiệu WebRTC, Phòng gọi, TURN &amp; SFU</span>
<h2>Dựng và gỡ lỗi tầng báo hiệu WebRTC 1–1 và SFU trên Socket.IO cho LabFlow Live Desk</h2>
<p class="lead">Sau khi hoàn thiện chat bền vững và đặt cọc thiết bị ở Sprint 6, nhóm LabFlow Live Desk mở thêm tính năng gọi thoại/video hỗ trợ để trợ giảng (TA) ở FPTU soi mạch phần cứng từ xa cho sinh viên. Ngay buổi chạy thử QA của Sprint 7, năm sự cố nổ đồng loạt: một thành viên đề xuất stream từng mẩu video thẳng qua Socket.IO làm vọt băng thông máy chủ, một middleware tự chế "ép H.264" bằng SDP munging (chỉnh sửa thô chuỗi SDP) làm vỡ offer còn các ứng viên Trickle ICE (gửi dần ứng viên kết nối) đến sớm bị vứt sạch, gọi sinh viên đang offline vẫn đổ chuông vào hư không và đóng tab thứ hai lại cúp nhầm cuộc gọi đang nói (còn tab 1 sập thì để lại cuộc gọi ma — ghost call), endpoint cấp khoá TURN dùng nhầm định dạng <code>&#36;{userId}-&#36;{Date.now()}</code> khiến coturn trả <code>401</code> và tính sai ngân sách relay, cuối cùng bản thử nghiệm gọi nhóm tính thiếu chiều tải ra của SFU và rò rỉ transport khi ngắt kết nối. Trong bài lab này, bạn tự tay đo và vá trọn bộ năm sự cố Chương 7 bằng thuần Node.js + Socket.IO 4.8.3 — không cần trình duyệt hay Docker. Lưu ý: các chuỗi SDP, ứng viên ICE, bộ kiểm coturn và các đối tượng transport/producer/consumer của SFU trong lab đều là mẫu/giả lập xác định nằm trong bộ nhớ (không chạy tiến trình <code>mediasoup</code> hay <code>coturn</code> thật); mọi số đo RTP/UDP, coturn và mediasoup thực tế trích dẫn trong bài đều lấy từ kết quả đo thật ở Bài 7.1–7.5.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp dự án xuyên suốt từ <a href="/courses/socket-io/learn?lessonSlug=io-lab-1">Lab 1</a> tới <a href="/courses/socket-io/learn?lessonSlug=io-lab-6">Lab 6</a>, nhóm bạn bước vào <strong>LabFlow Live Desk (Sprint 7)</strong>. Sinh viên đang gỡ lỗi mạch STM32/ESP32 trong phòng lab cần nút gọi video ngay trong hội thoại hỗ trợ, kèm phòng gọi nhóm 4–5 người cho buổi chấm tiến độ đồ án SWP391. Trước giờ demo, tech lead giao cho bạn năm ticket khẩn từ môi trường staging:</p>
<ul>
<li><strong>Ticket 1 (Tách hai tầng &amp; cái bẫy stream video qua Socket.IO — Bài 7.1):</strong> Một bạn mới vào nhóm đề xuất dùng <code>MediaRecorder</code> cắt mẩu nhị phân 100 KB mỗi 100 ms rồi đẩy qua <code>socket.emit('media:chunk', buf)</code> "vì sẵn có Socket.IO rồi". Trước khi chặn trong code review, bạn phải đo chính xác số byte đi qua <code>io.engine</code> giữa báo hiệu (signalling) một cuộc gọi WebRTC 1–1 (28 khung) so với việc đẩy mẩu media nhị phân tới 1 người xem và 5 người xem.</li>
<li><strong>Ticket 2 (Offer SDP bị hỏng &amp; gọi nối được nhưng mất tiếng — Bài 7.2):</strong> Có người gắn middleware phía server "ép codec H.264" bằng cách sửa dòng <code>m=video</code> trong <code>call:offer</code>, làm lệch hoàn toàn mã băm SHA-256 của SDP chuyển tiếp. Đồng thời phía client lại vứt bỏ mọi ứng viên Trickle ICE đến trước khi <code>setRemoteDescription()</code> xong — tái hiện đúng lỗi ngoài đời khiến cuộc gọi kết nối được mà không nghe thấy gì.</li>
<li><strong>Ticket 3 (Gọi người offline đổ chuông vô ích, lỗi nhiều tab &amp; cuộc gọi ma — Bài 7.3):</strong> <code>call:offer</code> quên kiểm quyền <code>socket.rooms.has('thread:' + threadId)</code>, quên kiểm <code>call:busy</code>, không kiểm tra phòng <code>user:</code> của người nhận có ai online không, và không có hẹn giờ đổ chuông phía server. Nặng hơn: khi Bình mở 2 tab và bắt máy ở Tab 1, Tab 2 vẫn reo mãi — đóng Tab 2 lại bắn <code>call:end</code> cúp luôn cuộc gọi ở Tab 1; ngược lại, nếu Tab 1 sập trong lúc Tab 2 còn mở thì An treo trong cuộc gọi ma (ghost call) vĩnh viễn.</li>
<li><strong>Ticket 4 (<code>401 Unauthorized</code> từ coturn &amp; tính sai chi phí TURN — Bài 7.4):</strong> Tuyến <code>GET /api/ice-servers</code> của khung khởi đầu tạo username TURN kiểu <code>&#36;{userId}-&#36;{nowMs}</code> (coturn từ chối <code>401</code> ngay lập tức) và — như một lỗi bảo mật cài sẵn riêng cho lab — lùi về mật khẩu cứng khi thiếu <code>TURN_SECRET</code>. Ngoài ra, công cụ ước lượng băng thông bỏ qua Symmetric NAT (NAT đối xứng), quên TURN chuyển tiếp <em>cả hai</em> chiều, và đọc nhầm <code>max-bps=128000</code> của coturn thành <code>0.128 Mbps</code> thay vì đơn vị byte/giây (<code>1.024 Mbps</code>).</li>
<li><strong>Ticket 5 (Toán học gọi nhóm sai &amp; mặt phẳng điều khiển SFU rò rỉ — Bài 7.5):</strong> Với nhóm <code>N = 5</code> sinh viên, hàm ước lượng đếm gấp đôi số kết nối Mesh (mạng lưới ngang hàng toàn phần) thành <code>N*(N-1)</code> và tính thiếu băng thông ra của SFU (Selective Forwarding Unit — máy chủ chuyển tiếp chọn lọc) thành <code>N * stream</code> thay vì <code>N * (N-1) * stream</code>. Trong khi đó namespace <code>/sfu</code> trên Socket.IO quên trả danh sách <code>existingProducers</code> lúc vào phòng, quên báo người khác khi <code>sfu:produce</code>, và làm rò rỉ transport cùng producer khi <code>disconnect</code>.</li>
</ul>

<div class="note-ct"><strong>Phân biệt sự cố thật của kho cuongthai.com và lỗi cài sẵn của lab:</strong> Phần lớn tình huống trong bài bám sát mã thật và số đo thật của <strong>cuongthai.com</strong> (Socket.IO 4.8.3 + coturn 4.6 + mediasoup 3.32.2): <code>src/socket/call.socket.ts</code> (281 dòng, 5 event + <code>disconnect</code>, 28 khung báo hiệu / ~30,6 KB so với 1,52 MB video + 89 KB âm thanh đi UDP); hai commit git thật <code>0852eb4ed</code> (gọi người offline đổ chuông 45 s vào hư không) và <code>680cd2323</code> (người gọi vứt sạch ứng viên ICE nên không nghe thấy gì); hai lỗi đa tab đo thật ở Bài 7.3 là <code>haitab.mjs</code> (đóng Tab 2 đang reo cúp nhầm Tab 1) và <code>sap.mjs</code> (Tab 1 sập khi còn Tab 2 gây cuộc gọi ma); cùng phép đo Bài 7.4 về <code>GET /api/v1/messages/ice-servers</code> (<code>src/routes/messages.routes.ts:451-453</code> — thực tế lùi an toàn về không-TURN khi thiếu <code>TURN_SECRET</code>), định dạng lỗi <code>&#36;{userId}-&#36;{Date.now()}</code> đem thử trực tiếp với coturn thật, và <code>coturn/turnserver.conf</code> (<code>max-bps=128000</code> byte/giây &approx; 1,024 Mbps, <code>denied-peer-ip=172.16.0.0-172.31.255.255</code>). Ngược lại, mật khẩu tĩnh <code>'static-dev-password'</code> ở Ticket 4 và route rút gọn <code>GET /api/ice-servers?userId=</code> là <strong>lỗi cài sẵn/giản lược riêng của khung khởi đầu lab</strong> để luyện tập — <em>không phải</em> lỗi có trong kho cuongthai.com.</div>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung <strong>Signalling (báo hiệu) so với Media (âm thanh/hình ảnh)</strong> như cô lễ tân toà nhà so với cuộc nói chuyện trực tiếp: Socket.IO là cô lễ tân trao giúp mẩu giấy ghi số điện thoại và số phòng (vài KB), còn WebRTC là hai người nói thẳng mặt nhau qua UDP (1–2 Mbps) — nếu bắt cô lễ tân nghe từng câu rồi nhắc lại cho 1.000 cặp đang họp thì quầy lễ tân sập ngay. <strong>SDP (Session Description Protocol — giao thức mô tả phiên)</strong> là thực đơn liệt kê bộ giải mã (codec) hai bên hiểu được, còn <strong>ICE candidate (ứng viên kết nối)</strong> là danh sách địa chỉ để tìm tới bạn (<code>host</code> = số phòng cùng toà LAN, <code>srflx</code> = địa chỉ mặt đường do STUN soi thấy, <code>relay</code> = trạm trung chuyển TURN khi Symmetric NAT đổi mã chuông cửa theo từng người tới). Cuối cùng, <strong>Mesh so với SFU</strong> giống việc một người phải hét 4 bản riêng cho 4 bạn trong phòng (upload phình theo <code>O(N)</code> mỗi người) so với việc nói một lần vào micro phòng họp để dàn âm ly phát ra cho mọi người còn lại (SFU giữ upload mỗi người <code>O(1)</code> và dồn phần phân phối <code>O(N&sup2;)</code> lên máy chủ).</p>

<p><strong>Góc nhìn kẻ xấu / bảo mật:</strong> Nếu bỏ qua bước kiểm <code>socket.rooms.has('thread:' + threadId)</code>, bất kỳ tài khoản nào đã đăng nhập cũng có thể giả mạo <code>threadId</code> để đổ chuông quấy rối người lạ không chung hội thoại. Nguy hiểm hơn là cấu hình sai TURN (Traversal Using Relays around NAT — máy chủ chuyển tiếp media qua NAT): nếu dùng mật khẩu tĩnh (hoặc lộ mật khẩu dev cố định khi thiếu <code>TURN_SECRET</code>, hay nhầm <code>Date.now()</code> mili giây khiến coturn hiểu hạn dùng tới năm ~58.838), kẻ xấu móc thông tin từ gói frontend sẽ biến VPS của bạn thành trạm trung chuyển miễn phí, đốt hàng trăm GB băng thông ra ngoài. Vì vậy coturn ngoài production luôn kết hợp khoá ngắn hạn 10 phút ký HMAC-SHA1 (<code>use-auth-secret</code>) với <code>user-quota</code>, <code>max-bps</code> và <code>denied-peer-ip</code> chặn dải nội bộ (<code>172.16.0.0-172.31.255.255</code>) để ngăn kẻ xấu lợi dụng TURN dò mạng Docker/VPS nội bộ (SSRF).</p>

<p><strong>Các bài Chương 7 được luyện trong lab này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-7-1-signalling">7.1 Signalling: socket.io làm gì trong video call</a> · <a href="/courses/socket-io/learn?lessonSlug=io-7-2-sdp-ice">7.2 SDP và ICE: cái trong packet bạn relay</a> · <a href="/courses/socket-io/learn?lessonSlug=io-7-3-room-call">7.3 Room semantics: incoming, ringing, busy</a> · <a href="/courses/socket-io/learn?lessonSlug=io-7-4-turn">7.4 TURN và NAT: khi peer-to-peer thất bại</a> · <a href="/courses/socket-io/learn?lessonSlug=io-7-5-sfu">7.5 Group call: SFU là con thú khác</a>. <em>Đọc nối thêm ở bài/khoá liên quan:</em> <a href="/courses/socket-io/learn?lessonSlug=io-3-1-room">3.1 Room</a>, <a href="/courses/socket-io/learn?lessonSlug=io-3-5-event-name">3.5 Tên event</a>, <a href="/courses/socket-io/learn?lessonSlug=io-4-3-multi-tab">4.3 Nhiều tab</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-5-1-udp">Networking 5.1 UDP</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-3-nat">Networking 2.3 NAT và mạng Docker</a>, <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-4-webrtc">Networking 9.4 WebRTC, STUN và TURN</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3 Mở cổng tường lửa</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-4-chi-phi-doi-nha-cung-cap">Deploy VPS 14.4 Chi phí băng thông</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 Chặn event loop</a> và <a href="/courses/react/learn?lessonSlug=rx-4-1-use-effect">React 4.1 useEffect và cleanup</a>. <strong>Thời lượng dự kiến:</strong> 90–120 phút.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Chẩn đoán 5 lỗi Sprint 7</span><span class="lz-d">Chạy <code>kiem-thu.mjs diagnose</code> trên mã khởi đầu nguyên trạng, lần ra 5 nguyên nhân gốc ứng với Bài 7.1–7.5.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Đo báo hiệu vs đẩy media</span><span class="lz-d">Hoàn thiện <code>do-bao-hieu-vs-media.mjs</code> trên cổng <code>19170</code> để đối chiếu 28 khung báo hiệu (~3,3 KB) với bẫy 1 và 5 người xem.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Vá relay SDP/ICE &amp; hàng đợi</span><span class="lz-d">Gỡ SDP munging (khớp SHA-256), đọc chỉ-xem SDP &amp; ICE, và đệm ứng viên Trickle ICE đến sớm.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Cứng hoá phòng gọi đa tab</span><span class="lz-d">Kiểm quyền <code>thread:</code>, phân biệt busy/offline, hẹn giờ chuông server, báo tab khác ngừng reo và dọn cuộc gọi ma.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Ký khoá TURN &amp; tính chi phí</span><span class="lz-d">Sửa <code>GET /api/ice-servers</code> chuẩn coturn HMAC-SHA1 theo giây, chọn đường đi NAT và tính đúng chi phí/<code>max-bps</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Dựng mặt phẳng điều khiển SFU</span><span class="lz-d">Sửa công thức Mesh vs SFU <code>O(N&sup2;)</code> và hoàn thiện vòng đời <code>/sfu</code> trên Socket.IO với 0 rò rỉ.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mặt phẳng điều khiển — Socket.IO 4.8.3 (<code>call:*</code> &amp; <code>/sfu</code>)</span><span class="lz-v">Định tuyến offer/answer/ICE 1–1 qua phòng <code>user:</code>, kiểm quyền qua <code>thread:</code>, giữ hẹn giờ đổ chuông &amp; dọn ngắt kết nối, đồng thời điều phối transport/producer/consumer của SFU.</span></div>
<div class="lz-layer"><span class="lz-k">Cổng cấp khoá — HTTP <code>GET /api/ice-servers</code></span><span class="lz-v">Sinh khoá TURN ngắn hạn (600 s) chuẩn <code>use-auth-secret</code> HMAC-SHA1 theo yêu cầu; tự lùi an toàn về chỉ-STUN khi thiếu <code>TURN_SECRET</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Mặt phẳng dữ liệu (WebRTC P2P / TURN / SFU — ngoài Socket.IO)</span><span class="lz-v">Chở luồng RTP/UDP 1–2 Mbps trực tiếp ngang hàng (~85%), qua trạm TURN khi vướng Symmetric NAT (~15%), hoặc qua SFU (mediasoup/LiveKit) cho gọi nhóm (<code>N &ge; 4</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Bộ giả lập thuần Node (<code>socket.io-client</code> 4.8.3, cổng <code>19170–19174</code>)</span><span class="lz-v">Mô phỏng nhiều user, hai tab song song, gói SDP/ICE thật trên dây, bộ kiểm khoá coturn và phòng SFU 4 người với output xác định tuyệt đối, không cần trình duyệt hay Docker.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành bài lab này, bạn làm được các việc sau:</p>
<ul>
<li>Đo trực tiếp số khung và byte trên <code>io.engine</code> để chứng minh bằng số vì sao media WebRTC không bao giờ đi qua Socket.IO còn báo hiệu chỉ tốn vài KB mỗi cuộc gọi.</li>
<li>Giữ server báo hiệu hoàn toàn "ngốc" (dumb relay — SHA-256 của SDP trước và sau relay khớp nguyên vẹn, không SDP munging), viết bộ đọc chỉ-xem cho codec SDP và loại ứng viên ICE (<code>host</code> / <code>srflx</code> / <code>relay</code>), đồng thời đệm ứng viên Trickle ICE đến trước <code>setRemoteDescription()</code>.</li>
<li>Cài đặt đầy đủ máy trạng thái phòng gọi 1–1 đạt chuẩn đi làm: kiểm quyền <code>thread:</code>, <code>call:busy</code> (<code>self</code> vs <code>peer</code>), từ chối <code>offline</code> tức thì, hẹn giờ đổ chuông phía server, báo <code>call:answered-elsewhere</code> cho các tab còn lại và dọn cuộc gọi theo socket sở hữu để triệt tiêu cuộc gọi ma.</li>
<li>Cấp khoá TURN ngắn hạn HMAC-SHA1 qua HTTP đúng chuẩn coturn (<code>&lt;giâyHếtHạn&gt;:&lt;userId&gt;</code>), nhận diện đủ 6 ca lỗi khoá kể cả bẫy mili giây, xác định đúng đường đi qua 4 loại NAT và ước lượng chính xác chi phí băng thông cùng đơn vị <code>max-bps</code> (byte/giây).</li>
<li>Tính đúng chi phí upload/outbound giữa Mesh và SFU, và dựng trọn mặt phẳng điều khiển Socket.IO <code>/sfu</code> (join, transport, connect, produce, consume, resume, cleanup khi disconnect).</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bộ bài lab):</strong></p>
<ul>
<li>Nhiệm vụ 1: chạy <code>node chay/io-lab-7/khoi-dau/kiem-thu.mjs diagnose</code> trên mã khởi đầu chưa sửa ra <code>0/4 nhiem vu PASS</code>, và bạn điền xong nguyên nhân gốc của cả 5 sự cố trước khi sửa mã.</li>
<li>Nhiệm vụ 2: chạy <code>chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs</code> sau khi hoàn thiện cho kết quả khớp từng dòng với <code>chay/io-lab-7/giai/task2-do-bao-hieu-vs-media.txt</code> (<code>diff -u</code> thoát mã <code>0</code>).</li>
<li>Nhiệm vụ 3–6: chạy <code>node chay/io-lab-7/khoi-dau/kiem-thu.mjs all</code> in <code>=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</code> và thoát mã <code>0</code>.</li>
<li>Mọi script chỉ mở cổng <code>19170–19174</code> (trong dải <code>19150–19199</code>), không cần trình duyệt, Redis hay Docker và tự đóng sạch khi kết thúc.</li>
</ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Chỉ cần <strong>Node.js 22+</strong> trên macOS, Windows hoặc Linux. Không cần trình duyệt, camera, Redis hay Docker — toàn bộ thí nghiệm chạy thật bằng <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3, <code>node:http</code> và <code>node:crypto</code>. Mọi output mong đợi bên dưới đều được đo thật trên máy soạn (macOS arm64, Node v26.8.1, <code>socket.io</code> 4.8.3, <code>socket.io-client</code> 4.8.3) và hoàn toàn xác định giữa các lần chạy (máy bạn sẽ ra đúng từng dòng y hệt).</p>



<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) từ bất kỳ thư mục nào — nó tạo <code>lab-io-7/</code>, chuyển vào đó, và mọi lệnh sau của lab đều chạy từ thư mục này. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu io-lab-7 (3 tệp khởi đầu)
mkdir -p lab-io-7 &amp;&amp; cd lab-io-7
mkdir -p chay/io-lab-7/khoi-dau

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-io-7",
  "private": true,
  "type": "module",
  "dependencies": {
    "socket.io": "4.8.3",
    "socket.io-client": "4.8.3"
  }
}
EOF

cat &gt; chay/io-lab-7/khoi-dau/call-signaling.mjs &lt;&lt;'EOF'
// call-signaling.mjs — Broken STARTER code for LabFlow Live Desk (Sprint 7)
// Edit ONLY the TODO blocks in this file to pass Tasks 3, 4, 5, and 6.

import crypto from 'node:crypto';
import http from 'node:http';

// ============================================================================
// Shared realistic Unified Plan SDP fixtures (Audio + Video)
// ============================================================================

export const SAMPLE_VIDEO_SDP = [
  'v=0',
  'o=- 4611751892845391000 2 IN IP4 127.0.0.1',
  's=-',
  't=0 0',
  'a=group:BUNDLE 0 1',
  'm=audio 9 UDP/TLS/RTP/SAVPF 111 0',
  'c=IN IP4 0.0.0.0',
  'a=ice-ufrag:6DpA',
  'a=ice-pwd:labflowIcePwdSecretValue24Ch',
  'a=fingerprint:sha-256 01:E7:C3:F1:A9:71:44:22:99:AA:BB:CC:DD:EE:FF:00',
  'a=setup:actpass',
  'a=mid:0',
  'a=rtpmap:111 opus/48000/2',
  'a=rtpmap:0 PCMU/8000',
  'm=video 9 UDP/TLS/RTP/SAVPF 96 97 103 98',
  'c=IN IP4 0.0.0.0',
  'a=ice-ufrag:6DpA',
  'a=ice-pwd:labflowIcePwdSecretValue24Ch',
  'a=fingerprint:sha-256 01:E7:C3:F1:A9:71:44:22:99:AA:BB:CC:DD:EE:FF:00',
  'a=setup:actpass',
  'a=mid:1',
  'a=rtpmap:96 VP8/90000',
  'a=rtpmap:97 VP9/90000',
  'a=rtpmap:103 H264/90000',
  'a=rtpmap:98 AV1/90000',
].join('&#92;r&#92;n');

export const SAMPLE_ANSWER_SDP = [
  'v=0',
  'o=- 8822751892845391001 2 IN IP4 127.0.0.1',
  's=-',
  't=0 0',
  'a=group:BUNDLE 0 1',
  'm=audio 9 UDP/TLS/RTP/SAVPF 111',
  'c=IN IP4 0.0.0.0',
  'a=ice-ufrag:9KqZ',
  'a=ice-pwd:labflowAnswerPwdSecretValue24',
  'a=fingerprint:sha-256 AA:BB:CC:DD:11:22:33:44:55:66:77:88:99:00:AB:CD',
  'a=setup:active',
  'a=mid:0',
  'a=rtpmap:111 opus/48000/2',
  'm=video 9 UDP/TLS/RTP/SAVPF 96',
  'c=IN IP4 0.0.0.0',
  'a=ice-ufrag:9KqZ',
  'a=ice-pwd:labflowAnswerPwdSecretValue24',
  'a=fingerprint:sha-256 AA:BB:CC:DD:11:22:33:44:55:66:77:88:99:00:AB:CD',
  'a=setup:active',
  'a=mid:1',
  'a=rtpmap:96 VP8/90000',
].join('&#92;r&#92;n');

export function sha256Short(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex').slice(0, 12);
}

// ============================================================================
// TASK 3 (Lesson 7.2): Dumb SDP/ICE Relay, Read-Only Inspectors &amp; ICE Queue
// ============================================================================

export function createSdpRelayMiddleware() {
  // TODO (Task 3a): Server MUST NOT munge SDP! Remove the broken H.264 rewrite
  // and pass every packet through untouched via next().
  return (packet, next) =&gt; {
    const [ev, payload] = packet;
    if (ev === 'call:offer' &amp;&amp; payload?.sdp &amp;&amp; typeof payload.sdp === 'string') {
      // BUG: SDP munging strips codecs from m=video, breaking Unified Plan negotiation!
      payload.sdp = payload.sdp.replace(/(m=video &#92;d+ &#92;S+) [&#92;d ]+/, '&#36;1 103');
    }
    next();
  };
}

export function inspectSdp(sdpText) {
  // TODO (Task 3b): Parse SDP in read-only mode (never mutate caller data).
  // Return { media, audioCodecs, videoCodecs, hasIceUfrag, hasFingerprint, bytes, lines }.
  return {
    media: [],
    audioCodecs: [],
    videoCodecs: [],
    hasIceUfrag: false,
    hasFingerprint: false,
    bytes: 0,
    lines: 0,
  };
}

export function classifyIceCandidate(candidateLine) {
  // TODO (Task 3c): Parse a standard ICE candidate string like:
  // "candidate:3898807740 1 udp 1686052607 203.0.113.10 56685 typ srflx raddr 192.168.1.42 rport 51234"
  // Return { type, protocol, ip, port, priority }.
  return {
    type: 'unknown',
    protocol: 'unknown',
    ip: null,
    port: null,
    priority: null,
  };
}

export function createIceCandidateQueue(applyCandidateFn) {
  let ready = false;
  const pending = [];
  let appliedCount = 0;
  let droppedCount = 0;

  return {
    push(candidate) {
      if (!candidate) return 'end';
      // TODO (Task 3d): If !ready, buffer candidate in pending[] instead of dropping it!
      // Fixes cuongthai.com commit 680cd2323 (early trickle ICE candidates lost).
      if (!ready) {
        droppedCount++;
        return 'dropped';
      }
      applyCandidateFn(candidate);
      appliedCount++;
      return 'applied';
    },
    markRemoteDescriptionReady() {
      ready = true;
      // TODO (Task 3d): Flush all buffered candidates in FIFO order via applyCandidateFn
      // and return how many were flushed.
      return 0;
    },
    stats() {
      return {
        ready,
        bufferedCount: pending.length,
        appliedCount,
        droppedCount,
      };
    },
  };
}

// ============================================================================
// TASK 4 (Lesson 7.3): Call Room Semantics, Timeout, Multi-Tab &amp; Ghost Cleanup
// ============================================================================

export function createCallState() {
  return {
    calls: new Map(),      // callId -&gt; { callId, threadId, callerId, calleeId, callerSocketId, calleeSocketId, status, timer }
    userToCall: new Map(), // userId -&gt; callId
  };
}

export function registerCallSignaling(io, socket, user, state, opts = {}) {
  const { ringTimeoutMs = 45_000 } = opts;

  function endCall(call, reason) {
    if (call.timer) {
      clearTimeout(call.timer);
      call.timer = null;
    }
    state.calls.delete(call.callId);
    state.userToCall.delete(call.callerId);
    state.userToCall.delete(call.calleeId);
    io.to(&#96;user:&#36;{call.callerId}&#96;).emit('call:end', {
      callId: call.callId,
      threadId: call.threadId,
      reason,
    });
    io.to(&#96;user:&#36;{call.calleeId}&#96;).emit('call:end', {
      callId: call.callId,
      threadId: call.threadId,
      reason,
    });
  }

  // TODO (Task 4a, 4b, 4c, 4d-busy):
  // - 4a (thread auth): allow call:offer only if caller joined thread:&lt;threadId&gt;, else emit 'call:error' { code: 'FORBIDDEN_THREAD', threadId }.
  // - 4d-busy (busy guard): reject with 'call:busy' { threadId, who: 'self' | 'peer' } if either user is already in a call.
  // - 4b (offline guard): if callee has 0 sockets in user:&lt;toUserId&gt;, emit 'call:end' { callId: null, threadId, reason: 'offline' } immediately.
  // - 4c (ring timeout): start a server-side ringTimeoutMs timer that ends an unanswered ringing call with reason 'no-answer'.
  socket.on('call:offer', ({ threadId, toUserId, sdp, withVideo = true }) =&gt; {
    const callId = crypto.randomUUID();
    const call = {
      callId,
      threadId,
      callerId: user.id,
      calleeId: toUserId,
      callerSocketId: socket.id,
      calleeSocketId: null,
      status: 'ringing',
      timer: null,
    };
    state.calls.set(callId, call);
    state.userToCall.set(user.id, callId);
    state.userToCall.set(toUserId, callId);

    socket.emit('call:ringing', { callId, threadId, toUserId });
    io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:incoming', {
      callId,
      threadId,
      fromUserId: user.id,
      fromName: user.name,
      sdp,
      withVideo: Boolean(withVideo),
    });
  });

  // TODO (Task 4c-clear, 4d-multitab): On call:answer, clear the ringing timer,
  // record the answering tab as calleeSocketId, relay 'call:answered' to caller,
  // and notify callee's OTHER tabs via 'call:answered-elsewhere' { callId } so they stop ringing.
  socket.on('call:answer', ({ callId, sdp }) =&gt; {
    const call = state.calls.get(callId);
    if (!call || call.calleeId !== user.id || call.status !== 'ringing') return;
    call.status = 'active';
    call.calleeSocketId = socket.id;
    io.to(&#96;user:&#36;{call.callerId}&#96;).emit('call:answered', { callId, sdp });
  });

  socket.on('call:ice', ({ callId, candidate }) =&gt; {
    const call = state.calls.get(callId);
    if (!call) return;
    if (call.callerId !== user.id &amp;&amp; call.calleeId !== user.id) return;
    const otherUserId = call.callerId === user.id ? call.calleeId : call.callerId;
    io.to(&#96;user:&#36;{otherUserId}&#96;).emit('call:ice', {
      callId,
      fromUserId: user.id,
      candidate,
    });
  });

  socket.on('call:reject', ({ callId }) =&gt; {
    const call = state.calls.get(callId);
    if (!call || call.calleeId !== user.id || call.status !== 'ringing') return;
    endCall(call, 'rejected');
  });

  // TODO (Task 4d-stale-tab): Once a call is 'active', ignore stale 'call:end'
  // emitted by non-owning tabs (only callerSocketId or calleeSocketId may hang up).
  socket.on('call:end', ({ callId }) =&gt; {
    const call = state.calls.get(callId);
    if (!call) return;
    if (call.callerId !== user.id &amp;&amp; call.calleeId !== user.id) return;
    endCall(call, 'hangup');
  });

  // TODO (Task 4e): Fix ghost-call cleanup on disconnect!
  // - While 'active': end the call with 'peer-disconnected' whenever the CALL-OWNING tab disconnects
  //   (even if that user still has another idle tab open), and ignore idle-tab disconnects.
  // - While 'ringing': end if the caller tab drops, OR if the callee has no remaining tabs online.
  socket.on('disconnect', () =&gt; {
    const callId = state.userToCall.get(user.id);
    if (!callId) return;
    const call = state.calls.get(callId);
    if (!call) return;

    // BUG (mirrors sap.mjs in Lesson 7.3): checks only if user has ANY other socket left!
    const room = io.sockets.adapter.rooms.get(&#96;user:&#36;{user.id}&#96;);
    if (room &amp;&amp; room.size &gt; 0) return;
    endCall(call, 'peer-disconnected');
  });
}

// ============================================================================
// TASK 5 (Lesson 7.4): TURN Short-Lived HMAC-SHA1, NAT Path &amp; Cost Calculator
// ============================================================================

export function generateTurnCredentials({
  userId,
  secret,
  turnUrl = 'turn:turn.labflow.local:3478?transport=udp',
  stunUrl = 'stun:stun.l.google.com:19302',
  ttlSec = 600,
  nowMs = Date.now(),
}) {
  // TODO (Task 5a): Implement coturn use-auth-secret short-lived credentials.
  // - If secret is missing, degrade safely to STUN-only ({ iceServers: ..., turn: false }) — never leak a static password!
  // - Otherwise mint a Unix-seconds expiry username + base64 HMAC-SHA1 credential compatible with coturn.
  // Note: 'static-dev-password' below is a planted lab-starter bug (real cuongthai.com degrades to STUN-only).
  const username = &#96;&#36;{userId}-&#36;{nowMs}&#96;; // BUG: wrong format &amp; uses milliseconds!
  const credential = secret
    ? crypto.createHmac('sha1', secret).update(username).digest('base64')
    : 'static-dev-password'; // PLANTED LAB BUG: leaks static password when secret missing!
  return {
    iceServers: [
      ...(stunUrl ? [{ urls: stunUrl }] : []),
      { urls: turnUrl, username, credential },
    ],
    turn: true,
    expiresAtSec: nowMs,
  };
}

// Provided coturn-compatible verifier (used by Task 5 tests — do not break)
export function verifyTurnCredential({
  username,
  credential,
  secret,
  nowMs = Date.now(),
  maxTtlSec = 86_400,
}) {
  const m = String(username ?? '').match(/^(&#92;d+):([^:]+)&#36;/);
  if (!m) {
    return { ok: false, code: 401, reason: 'invalid-format' };
  }
  const expirySec = Number(m[1]);
  const userId = m[2];
  const nowSec = Math.floor(nowMs / 1000);

  if (expirySec &gt; nowSec + maxTtlSec) {
    return { ok: false, code: 400, reason: 'expiry-in-milliseconds-or-too-far' };
  }
  if (expirySec &lt;= nowSec) {
    return { ok: false, code: 401, reason: 'expired' };
  }

  const expected = crypto.createHmac('sha1', secret).update(username).digest('base64');
  const a = Buffer.from(String(credential ?? ''), 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, code: 401, reason: 'invalid-hmac' };
  }
  return { ok: true, code: 200, reason: 'ok', userId, expiresInSec: expirySec - nowSec };
}

// Lab-only HTTP shortcut: takes ?userId= from query string to keep the lab dependency-free.
// WARNING: In production (e.g., cuongthai.com GET /api/v1/messages/ice-servers), ALWAYS read userId
// from the authenticated JWT/session — NEVER trust a client-supplied query parameter!
export function createIceServersHttpApp({ secret, turnUrl, stunUrl, ttlSec = 600, getNowMs = () =&gt; Date.now() }) {
  return http.createServer((req, res) =&gt; {
    const u = new URL(req.url, 'http://127.0.0.1');
    if (req.method === 'GET' &amp;&amp; u.pathname === '/api/ice-servers') {
      const userId = u.searchParams.get('userId');
      if (!userId) {
        res.writeHead(400, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ ok: false, error: 'missing-userId' }));
      }
      const data = generateTurnCredentials({
        userId,
        secret,
        turnUrl,
        stunUrl,
        ttlSec,
        nowMs: getNowMs(),
      });
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, data }));
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: 'not-found' }));
  });
}

export function selectIcePath(callerNat, calleeNat, hasTurn) {
  // TODO (Task 5b): Simplified pairwise NAT model (extending Lesson 7.4's overview):
  // Symmetric NAT changes its external port per destination, so hole-punching fails when
  // paired with another 'symmetric' NAT or a 'port-restricted' NAT (return 'relay' if hasTurn, else 'failed').
  // Permissive peers ('full-cone', 'restricted') or non-symmetric pairs can use 'p2p-srflx'.
  return 'p2p-srflx';
}

export function estimateTurnCost({
  monthlyCallMinutes,
  turnFallbackRate = 0.15,
  videoKbpsPerDir = 1000,
  managedPricePerGb = 0.4,
  coturnMaxBpsBytesPerSec = 128_000,
}) {
  // TODO (Task 5c): Compute monthly TURN relay minutes, two-way egress kbps &amp; GB (rounded to 2 decimals),
  // managed monthly USD (rounded to 2 decimals), and coturn max-bps converted from bytes/sec to Mbps (3 decimals).
  return {
    turnMinutes: monthlyCallMinutes,
    totalEgressKbps: videoKbpsPerDir,
    totalEgressGb: 0,
    managedMonthlyUsd: 0,
    coturnMaxMbpsPerSessionDir: Number((coturnMaxBpsBytesPerSec / 1_000_000).toFixed(3)),
  };
}

// ============================================================================
// TASK 6 (Lesson 7.5): Group Call Mesh vs SFU Math &amp; Socket.IO SFU Control Plane
// ============================================================================

export function calculateGroupCallTopology(n, streamMbps = 1.5) {
  // TODO (Task 6a): Fix Mesh distinct connection count, SFU server outbound fanout,
  // and architecture recommendation ('mesh' for n&lt;=2, 'mesh-borderline' for n===3, 'sfu' for n&gt;=4).
  return {
    n,
    mesh: {
      peerConnectionsPerPeer: n - 1,
      totalRoomConnections: n * (n - 1), // BUG: double counts bidirectional connections
      totalUnidirectionalStreams: n * (n - 1),
      uploadMbpsPerPeer: Number(((n - 1) * streamMbps).toFixed(2)),
      downloadMbpsPerPeer: Number(((n - 1) * streamMbps).toFixed(2)),
    },
    sfu: {
      uploadMbpsPerPeer: Number(streamMbps.toFixed(2)),
      downloadMbpsPerPeer: Number(((n - 1) * streamMbps).toFixed(2)),
      serverInboundMbps: Number((n * streamMbps).toFixed(2)),
      serverOutboundMbps: Number((n * streamMbps).toFixed(2)), // BUG: forgot (n - 1) fanout!
    },
    recommendation: 'mesh',
  };
}

export function registerSfuControlPlane(nsp) {
  const transports = new Map(); // transportId -&gt; { id, direction, ownerSocketId, roomId, connected }
  const producers = new Map();  // producerId -&gt; { id, kind, ownerSocketId, ownerLabel, roomId }
  const consumers = new Map();  // consumerId -&gt; { id, producerId, kind, ownerSocketId, paused }
  let idSeq = 0;

  // TODO (Task 6b): Complete the Socket.IO SFU control plane:
  // 1) sfu:join: join roomId, save socket.data.sfu = { roomId, peerLabel },
  //    return existingProducers (other sockets in roomId) + routerRtpCapabilities.
  // 2) sfu:transport: create &amp; track transport, return params via ack.
  // 3) sfu:connect: mark transport connected = true, ack({ ok: true }).
  // 4) sfu:produce: create &amp; track producer, ack({ producerId }),
  //    emit 'sfu:new-producer' to socket.to(roomId) (NEVER to self!).
  // 5) sfu:consume: verify producer in same room &amp; transport owned by socket, create paused consumer, ack.
  // 6) sfu:resume: set consumer.paused = false, ack({ ok: true, consumerId, paused: false }).
  // 7) disconnect: delete all transports/consumers/producers owned by socket and emit
  //    'sfu:producer-closed' { producerId, ownerLabel } to socket.to(roomId).
  nsp.on('connection', (socket) =&gt; {
    socket.on('sfu:join', ({ roomId, peerLabel }, ack) =&gt; {
      socket.join(roomId);
      socket.data.sfu = { roomId, peerLabel };
      if (typeof ack === 'function') {
        ack({
          routerRtpCapabilities: { codecs: ['audio/opus', 'video/VP8'] },
          existingProducers: [], // BUG: forgot to return existing producers in roomId!
        });
      }
    });

    socket.on('sfu:transport', ({ direction }, ack) =&gt; {
      const id = &#96;tr-&#36;{++idSeq}&#96;;
      const roomId = socket.data.sfu?.roomId ?? null;
      transports.set(id, { id, direction, ownerSocketId: socket.id, roomId, connected: false });
      if (typeof ack === 'function') {
        ack({
          id,
          direction,
          iceParameters: { usernameFragment: &#96;ufrag-&#36;{id}&#96; },
          dtlsParameters: { role: 'auto' },
        });
      }
    });

    socket.on('sfu:connect', ({ transportId }, ack) =&gt; {
      const t = transports.get(transportId);
      if (!t || t.ownerSocketId !== socket.id) {
        if (typeof ack === 'function') ack({ ok: false, error: 'transport-not-found' });
        return;
      }
      t.connected = true;
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('sfu:produce', ({ transportId, kind }, ack) =&gt; {
      const t = transports.get(transportId);
      const meta = socket.data.sfu;
      if (!t || t.ownerSocketId !== socket.id || !meta) {
        if (typeof ack === 'function') ack({ ok: false, error: 'invalid-transport' });
        return;
      }
      const id = &#96;prod-&#36;{++idSeq}&#96;;
      producers.set(id, { id, kind, ownerSocketId: socket.id, ownerLabel: meta.peerLabel, roomId: meta.roomId });
      if (typeof ack === 'function') ack({ ok: true, producerId: id });
      // BUG: forgot socket.to(meta.roomId).emit('sfu:new-producer', ...)
    });

    socket.on('sfu:consume', ({ transportId, producerId }, ack) =&gt; {
      const t = transports.get(transportId);
      const p = producers.get(producerId);
      const meta = socket.data.sfu;
      if (!t || t.ownerSocketId !== socket.id || !p || !meta || p.roomId !== meta.roomId) {
        if (typeof ack === 'function') ack({ ok: false, error: 'cannot-consume' });
        return;
      }
      const id = &#96;cons-&#36;{++idSeq}&#96;;
      consumers.set(id, { id, producerId, kind: p.kind, ownerSocketId: socket.id, paused: true });
      if (typeof ack === 'function') {
        ack({ ok: true, consumerId: id, producerId, kind: p.kind, paused: true });
      }
    });

    socket.on('sfu:resume', ({ consumerId }, ack) =&gt; {
      const c = consumers.get(consumerId);
      if (!c || c.ownerSocketId !== socket.id) {
        if (typeof ack === 'function') ack({ ok: false, error: 'consumer-not-found' });
        return;
      }
      c.paused = false;
      if (typeof ack === 'function') ack({ ok: true, consumerId, paused: false });
    });

    socket.on('disconnect', () =&gt; {
      // BUG: leaks transports, consumers, and producers; never notifies room!
    });
  });

  return {
    getStats() {
      return {
        transports: transports.size,
        producers: producers.size,
        consumers: consumers.size,
      };
    },
  };
}
EOF

cat &gt; chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs &lt;&lt;'EOF'
// do-bao-hieu-vs-media.mjs — Starter Task 2 (Lesson 7.1)
// Run from workspace root: node chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs
// Uses ONLY port 19170 (inside 19150-19199) and exits cleanly.

import http from 'node:http';
import { Server } from 'socket.io';
import { io as ioc } from 'socket.io-client';
import { SAMPLE_VIDEO_SDP, SAMPLE_ANSWER_SDP } from './call-signaling.mjs';

const PORT = 19170;
const KILL_TIMER = setTimeout(() =&gt; {
  console.error('TIMEOUT: script exceeded 25s');
  process.exit(1);
}, 25_000);
KILL_TIMER.unref();

const SAMPLE_ICE_LINES = [
  'candidate:1467250027 1 udp 2122260223 192.168.1.42 51234 typ host generation 0',
  'candidate:1467250028 1 udp 2122194687 10.0.0.5 52111 typ host generation 0',
  'candidate:3898807740 1 udp 1686052607 203.0.113.10 56685 typ srflx raddr 192.168.1.42 rport 51234',
  'candidate:3898807741 1 udp 1685987071 203.0.113.10 55279 typ srflx raddr 10.0.0.5 rport 52111',
  'candidate:1855263000 1 udp 58597375 198.51.100.20 49167 typ relay raddr 203.0.113.10 rport 56685',
  'candidate:1855263001 1 udp 58662911 198.51.100.20 49168 typ relay raddr 203.0.113.10 rport 55279',
  'candidate:2100000001 1 tcp 1518280447 192.168.1.42 9 typ host tcptype active',
  'candidate:2100000002 1 tcp 1518214911 10.0.0.5 9 typ host tcptype active',
];

function connectClient(userId, name) {
  return new Promise((resolve, reject) =&gt; {
    const s = ioc(&#96;http://127.0.0.1:&#36;{PORT}&#96;, {
      transports: ['websocket'],
      auth: { userId, name },
      reconnection: false,
    });
    s.once('connect', () =&gt; resolve(s));
    s.once('connect_error', reject);
  });
}

function waitEvent(socket, event) {
  return new Promise((resolve) =&gt; socket.once(event, resolve));
}

function packetBytes(data) {
  if (typeof data === 'string') return Buffer.byteLength(data, 'utf8');
  if (Buffer.isBuffer(data)) return data.length;
  if (data instanceof ArrayBuffer) return data.byteLength;
  if (ArrayBuffer.isView(data)) return data.byteLength;
  return 0;
}

async function run() {
  const httpServer = http.createServer();
  const io = new Server(httpServer, { maxHttpBufferSize: 1e7 });

  // Wire byte counters on engine.io (same pattern as may.ts in Lesson 7.1)
  const wire = { inFrames: 0, outFrames: 0, inBytes: 0, outBytes: 0 };
  const resetWire = () =&gt; {
    wire.inFrames = 0;
    wire.outFrames = 0;
    wire.inBytes = 0;
    wire.outBytes = 0;
  };

  // TODO (Task 2a): attach io.engine.on('connection', (raw) =&gt; ...)
  // Count every incoming packet ('packet') and outgoing packet ('packetCreate')
  // when packet.type === 'message' into wire.inFrames/inBytes and wire.outFrames/outBytes.

  io.use((socket, next) =&gt; {
    const { userId, name } = socket.handshake.auth ?? {};
    if (!userId) return next(new Error('unauthorized'));
    socket.data.user = { id: Number(userId), name: String(name ?? userId) };
    next();
  });

  io.on('connection', (socket) =&gt; {
    const user = socket.data.user;
    socket.join(&#96;user:&#36;{user.id}&#96;);

    // Minimal 1-on-1 signaling relay for Scenario A
    socket.on('call:offer', ({ callId, toUserId, sdp }) =&gt; {
      socket.emit('call:ringing', { callId });
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:incoming', { callId, fromUserId: user.id, sdp });
    });
    socket.on('call:answer', ({ callId, toUserId, sdp }) =&gt; {
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:answered', { callId, sdp });
    });
    socket.on('call:ice', ({ callId, toUserId, candidate }) =&gt; {
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:ice', { callId, candidate });
    });
    socket.on('call:end', ({ callId, toUserId }) =&gt; {
      io.to(&#96;user:&#36;{user.id}&#96;).emit('call:end', { callId, reason: 'hangup' });
      io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:end', { callId, reason: 'hangup' });
    });

    // Anti-pattern relay for Scenario B (streaming media chunks over Socket.IO)
    socket.on('stream:join', (roomId, ack) =&gt; {
      socket.join(roomId);
      if (typeof ack === 'function') ack({ ok: true });
    });
    socket.on('media:chunk', ({ roomId, seq, buf }, ack) =&gt; {
      // TODO (Task 2b): broadcast 'media:chunk' with { seq, buf } to socket.to(roomId)
      // and call ack({ ok: true }) so the publisher waits deterministically.
      if (typeof ack === 'function') ack({ ok: true });
    });
  });

  await new Promise((r) =&gt; httpServer.listen(PORT, '127.0.0.1', r));

  // === Scenario A: 1-on-1 WebRTC signalling only (Lesson 7.1) ===
  const an = await connectClient(1, 'An');
  const binh = await connectClient(2, 'Binh');
  resetWire();

  const callId = 'call-demo-001';
  let anIceRecv = 0;
  let binhIceRecv = 0;
  const binhIceDone = new Promise((r) =&gt; {
    binh.on('call:ice', () =&gt; {
      binhIceRecv++;
      if (binhIceRecv === 8) r();
    });
  });
  const anIceDone = new Promise((r) =&gt; {
    an.on('call:ice', () =&gt; {
      anIceRecv++;
      if (anIceRecv === 2) r();
    });
  });

  const pRinging = waitEvent(an, 'call:ringing');
  const pIncoming = waitEvent(binh, 'call:incoming');
  an.emit('call:offer', { callId, toUserId: 2, sdp: SAMPLE_VIDEO_SDP });
  await Promise.all([pRinging, pIncoming]);

  // An sends 8 trickle ICE candidates (matches Lesson 7.1 measurement: An 8, Binh 2)
  for (const line of SAMPLE_ICE_LINES) {
    an.emit('call:ice', { callId, toUserId: 2, candidate: { candidate: line, sdpMid: '0', sdpMLineIndex: 0 } });
  }
  await binhIceDone;

  const pAnswered = waitEvent(an, 'call:answered');
  binh.emit('call:answer', { callId, toUserId: 1, sdp: SAMPLE_ANSWER_SDP });
  await pAnswered;

  // Binh sends 2 trickle ICE candidates
  for (const line of SAMPLE_ICE_LINES.slice(0, 2)) {
    binh.emit('call:ice', { callId, toUserId: 1, candidate: { candidate: line, sdpMid: '0', sdpMLineIndex: 0 } });
  }
  await anIceDone;

  const pEndA = waitEvent(an, 'call:end');
  const pEndB = waitEvent(binh, 'call:end');
  an.emit('call:end', { callId, toUserId: 2 });
  await Promise.all([pEndA, pEndB]);

  const sigSnap = { ...wire };
  const sigTotalBytes = sigSnap.inBytes + sigSnap.outBytes;
  console.log('=== DO THUC NGHIEM 7.1: BAO HIEU VS STREAM MEDIA QUA SOCKET.IO ===');
  console.log(
    &#96;[A] signaling-1on1: inFrames=&#36;{sigSnap.inFrames} outFrames=&#36;{sigSnap.outFrames} serverInKB=&#36;{(sigSnap.inBytes / 1024).toFixed(1)} serverOutKB=&#36;{(sigSnap.outBytes / 1024).toFixed(1)} anIceSent=8 binhIceSent=2&#96;
  );

  // === Scenario B: Media-over-Socket.IO anti-pattern (1 viewer vs 5 viewers) ===
  const CHUNK_COUNT = 20;
  const CHUNK_SIZE = 100_000; // 100 KB per 100 ms = ~8 Mbps (~2.0 MB for 20 chunks)
  const chunkBuf = Buffer.alloc(CHUNK_SIZE, 0xab);

  async function measureMediaTrap(viewerCount) {
    const roomId = &#96;live-&#36;{viewerCount}&#96;;
    const publisher = await connectClient(100 + viewerCount, &#96;Pub-&#36;{viewerCount}&#96;);
    await publisher.emitWithAck('stream:join', roomId);

    const viewers = [];
    const receivedPromises = [];
    for (let i = 1; i &lt;= viewerCount; i++) {
      const v = await connectClient(200 + viewerCount * 10 + i, &#96;Viewer-&#36;{i}&#96;);
      await v.emitWithAck('stream:join', roomId);
      let got = 0;
      const done = new Promise((resolve) =&gt; {
        v.on('media:chunk', () =&gt; {
          got++;
          if (got === CHUNK_COUNT) resolve(got);
        });
      });
      viewers.push(v);
      receivedPromises.push(done);
    }

    resetWire();
    for (let seq = 1; seq &lt;= CHUNK_COUNT; seq++) {
      await publisher.emitWithAck('media:chunk', { roomId, seq, buf: chunkBuf });
    }
    // Starter safety: wait briefly if viewers didn't receive chunks (broken starter TODO 2b)
    await Promise.race([
      Promise.all(receivedPromises),
      new Promise((r) =&gt; setTimeout(r, 300)),
    ]);

    const snap = { ...wire };
    const ratio = sigTotalBytes &gt; 0 ? Math.round((snap.inBytes + snap.outBytes) / sigTotalBytes) : 0;
    console.log(
      &#96;[B] media-trap-&#36;{viewerCount}viewer: chunks=&#36;{CHUNK_COUNT} chunkKB=&#36;{CHUNK_SIZE / 1000} serverInMB=&#36;{(snap.inBytes / 1e6).toFixed(2)} serverOutMB=&#36;{(snap.outBytes / 1e6).toFixed(2)} vsSignaling=&#36;{ratio}x&#96;
    );

    publisher.disconnect();
    for (const v of viewers) v.disconnect();
  }

  await measureMediaTrap(1);
  await measureMediaTrap(5);

  an.disconnect();
  binh.disconnect();
  await new Promise((r) =&gt; io.close(r));
  httpServer.close();
}

run().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; chay/io-lab-7/khoi-dau/kiem-thu.mjs &lt;&lt;'EOF'
// kiem-thu.mjs — Diagnostic &amp; acceptance harness for Lab 7 (LabFlow Live Desk — Sprint 7)
// Usage (run from workspace root):
//   node chay/io-lab-7/khoi-dau/kiem-thu.mjs diagnose   (Task 1: inspect all broken Sprint 7 behaviors)
//   node chay/io-lab-7/khoi-dau/kiem-thu.mjs 3          (Task 3: SDP/ICE dumb relay &amp; trickle ICE queue)
//   node chay/io-lab-7/khoi-dau/kiem-thu.mjs 4          (Task 4: Call room semantics, multi-tab &amp; ghost cleanup)
//   node chay/io-lab-7/khoi-dau/kiem-thu.mjs 5          (Task 5: TURN HMAC-SHA1 credentials, NAT path &amp; cost)
//   node chay/io-lab-7/khoi-dau/kiem-thu.mjs 6          (Task 6: Group call Mesh vs SFU math &amp; SFU control plane)
//   node chay/io-lab-7/khoi-dau/kiem-thu.mjs all        (Run Tasks 3-6 acceptance checks)
// Ports used: 19171-19174 (strictly inside 19150-19199). Do NOT edit this file.

import http from 'node:http';
import { Server } from 'socket.io';
import { io as ioc } from 'socket.io-client';
import {
  SAMPLE_VIDEO_SDP,
  SAMPLE_ANSWER_SDP,
  sha256Short,
  createSdpRelayMiddleware,
  inspectSdp,
  classifyIceCandidate,
  createIceCandidateQueue,
  createCallState,
  registerCallSignaling,
  generateTurnCredentials,
  verifyTurnCredential,
  createIceServersHttpApp,
  selectIcePath,
  estimateTurnCost,
  calculateGroupCallTopology,
  registerSfuControlPlane,
} from './call-signaling.mjs';

const KILL_TIMER = setTimeout(() =&gt; {
  console.error('TIMEOUT: kiem-thu.mjs exceeded 25s');
  process.exit(1);
}, 25_000);
KILL_TIMER.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function connectClient(port, auth, nsp = '') {
  return new Promise((resolve, reject) =&gt; {
    const s = ioc(&#96;http://127.0.0.1:&#36;{port}&#36;{nsp}&#96;, {
      transports: ['websocket'],
      auth,
      reconnection: false,
    });
    s.once('connect', () =&gt; resolve(s));
    s.once('connect_error', reject);
  });
}

function waitEvent(socket, event, timeoutMs = 450) {
  return new Promise((resolve) =&gt; {
    let done = false;
    const timer = setTimeout(() =&gt; {
      if (!done) {
        done = true;
        socket.off(event, handler);
        resolve(null);
      }
    }, timeoutMs);
    function handler(payload) {
      if (!done) {
        done = true;
        clearTimeout(timer);
        resolve(payload);
      }
    }
    socket.once(event, handler);
  });
}

// ============================================================================
// TASK 3 (Lesson 7.2): SDP/ICE Dumb Relay, Inspectors &amp; Trickle ICE Buffer
// ============================================================================

async function testTask3() {
  console.log('--- NHIEM VU 3 (Bai 7.2): SDP/ICE Relay nguyen ven &amp; Trickle ICE ---');
  const PORT = 19171;
  const httpServer = http.createServer();
  const io = new Server(httpServer);
  const state = createCallState();

  io.use((s, next) =&gt; {
    const { userId, name } = s.handshake.auth ?? {};
    s.data.user = { id: Number(userId), name: String(name) };
    next();
  });
  io.on('connection', (socket) =&gt; {
    const u = socket.data.user;
    socket.join(&#96;user:&#36;{u.id}&#96;);
    socket.join('thread:1');
    socket.use(createSdpRelayMiddleware());
    registerCallSignaling(io, socket, u, state, { ringTimeoutMs: 5000 });
  });

  await new Promise((r) =&gt; httpServer.listen(PORT, '127.0.0.1', r));
  const an = await connectClient(PORT, { userId: 1, name: 'An' });
  const binh = await connectClient(PORT, { userId: 2, name: 'Binh' });

  const sentHash = sha256Short(SAMPLE_VIDEO_SDP);
  const pIncoming = waitEvent(binh, 'call:incoming');
  an.emit('call:offer', { threadId: 1, toUserId: 2, sdp: SAMPLE_VIDEO_SDP, withVideo: true });
  const incoming = await pIncoming;
  const recvHash = incoming ? sha256Short(incoming.sdp) : 'missing';
  const sdpUnchanged = sentHash === recvHash;
  console.log(&#96;3a sdp-relay: sentSha256=&#36;{sentHash} recvSha256=&#36;{recvHash} unchanged=&#36;{sdpUnchanged}&#96;);

  const parsedSdp = inspectSdp(SAMPLE_VIDEO_SDP);
  const sdpInfoOk =
    parsedSdp.media.join(',') === 'audio,video' &amp;&amp;
    parsedSdp.audioCodecs.join(',') === 'opus,PCMU' &amp;&amp;
    parsedSdp.videoCodecs.join(',') === 'VP8,VP9,H264,AV1' &amp;&amp;
    parsedSdp.hasIceUfrag === true &amp;&amp;
    parsedSdp.hasFingerprint === true &amp;&amp;
    parsedSdp.lines === 25;
  console.log(
    &#96;3b inspect-sdp: media=[&#36;{parsedSdp.media.join(',')}] audio=[&#36;{parsedSdp.audioCodecs.join(',')}] video=[&#36;{parsedSdp.videoCodecs.join(',')}] lines=&#36;{parsedSdp.lines}&#96;
  );

  const iceSamples = [
    'candidate:1467250027 1 udp 2122260223 192.168.1.42 51234 typ host generation 0',
    'candidate:3898807740 1 udp 1686052607 203.0.113.10 56685 typ srflx raddr 192.168.1.42 rport 51234',
    'candidate:1855263000 1 udp 58597375 198.51.100.20 49167 typ relay raddr 203.0.113.10 rport 56685',
  ];
  const classified = iceSamples.map((l) =&gt; classifyIceCandidate(l));
  const iceClassOk =
    classified[0].type === 'host' &amp;&amp;
    classified[0].ip === '192.168.1.42' &amp;&amp;
    classified[0].port === 51234 &amp;&amp;
    classified[1].type === 'srflx' &amp;&amp;
    classified[1].ip === '203.0.113.10' &amp;&amp;
    classified[2].type === 'relay' &amp;&amp;
    classified[2].port === 49167;
  console.log(
    &#96;3c inspect-ice: types=[&#36;{classified.map((c) =&gt; c.type).join(',')}] ips=[&#36;{classified.map((c) =&gt; c.ip ?? 'null').join(',')}]&#96;
  );

  const appliedOrder = [];
  const queue = createIceCandidateQueue((cand) =&gt; appliedOrder.push(cand.id));
  const r1 = queue.push({ id: 'ice-1-host' });
  const r2 = queue.push({ id: 'ice-2-srflx' });
  const r3 = queue.push({ id: 'ice-3-relay' });
  const flushed = queue.markRemoteDescriptionReady();
  const r4 = queue.push({ id: 'ice-4-late' });
  const rEnd = queue.push(null);
  const qStats = queue.stats();
  const queueOk =
    r1 === 'buffered' &amp;&amp;
    r2 === 'buffered' &amp;&amp;
    r3 === 'buffered' &amp;&amp;
    flushed === 3 &amp;&amp;
    r4 === 'applied' &amp;&amp;
    rEnd === 'end' &amp;&amp;
    qStats.droppedCount === 0 &amp;&amp;
    qStats.appliedCount === 4 &amp;&amp;
    appliedOrder.join(',') === 'ice-1-host,ice-2-srflx,ice-3-relay,ice-4-late';
  console.log(
    &#96;3d trickle-queue: earlyStatus=&#36;{r1} flushed=&#36;{flushed} applied=&#36;{qStats.appliedCount} dropped=&#36;{qStats.droppedCount} order=[&#36;{appliedOrder.join(',')}]&#96;
  );

  an.disconnect();
  binh.disconnect();
  await new Promise((r) =&gt; io.close(r));
  httpServer.close();

  const pass = sdpUnchanged &amp;&amp; sdpInfoOk &amp;&amp; iceClassOk &amp;&amp; queueOk;
  console.log(&#96;=&gt; KET QUA NHIEM VU 3: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

// ============================================================================
// TASK 4 (Lesson 7.3): Call Room Semantics, Timeout, Multi-Tab &amp; Ghost Cleanup
// ============================================================================

async function testTask4() {
  console.log('--- NHIEM VU 4 (Bai 7.3): Room Semantics, Busy, Timeout, Multi-tab &amp; Ghost Call ---');
  const PORT = 19172;
  const httpServer = http.createServer();
  const io = new Server(httpServer);
  const state = createCallState();

  const THREADS = { 1: [1, 2], 2: [1, 3] }; // Thread 1: An-Binh, Thread 2: An-Chi

  io.use((s, next) =&gt; {
    const { userId, name } = s.handshake.auth ?? {};
    s.data.user = { id: Number(userId), name: String(name) };
    next();
  });
  io.on('connection', (socket) =&gt; {
    const u = socket.data.user;
    socket.join(&#96;user:&#36;{u.id}&#96;);
    for (const [tid, members] of Object.entries(THREADS)) {
      if (members.includes(u.id)) socket.join(&#96;thread:&#36;{tid}&#96;);
    }
    registerCallSignaling(io, socket, u, state, { ringTimeoutMs: 220 });
  });

  await new Promise((r) =&gt; httpServer.listen(PORT, '127.0.0.1', r));

  const an = await connectClient(PORT, { userId: 1, name: 'An' });
  const binh1 = await connectClient(PORT, { userId: 2, name: 'Binh' });
  const binh2 = await connectClient(PORT, { userId: 2, name: 'Binh' });

  // 4a) Thread authorization check: Binh tries to call Chi on thread:2 (Binh is NOT in thread:2)
  const pForbidden = waitEvent(binh1, 'call:error', 200);
  binh1.emit('call:offer', { threadId: 2, toUserId: 3, sdp: SAMPLE_VIDEO_SDP });
  const forbidden = await pForbidden;
  const authOk = forbidden?.code === 'FORBIDDEN_THREAD';
  console.log(&#96;4a thread-auth: code=&#36;{forbidden?.code ?? 'NONE'}&#96;);

  // Clean up any leaked call from broken starter 4a
  state.calls.clear();
  state.userToCall.clear();

  // 4b) Offline user check (commit 0852eb4ed): An calls Chi (user 3 is offline)
  const pOfflineEnd = waitEvent(an, 'call:end', 200);
  an.emit('call:offer', { threadId: 2, toUserId: 3, sdp: SAMPLE_VIDEO_SDP });
  const offlineEnd = await pOfflineEnd;
  const offlineOk = offlineEnd?.reason === 'offline';
  console.log(&#96;4b offline-check: reason=&#36;{offlineEnd?.reason ?? 'NO_IMMEDIATE_END'}&#96;);

  state.calls.clear();
  state.userToCall.clear();

  // 4c) Ring timeout (no-answer): An calls Binh, Binh never answers -&gt; timeout 220 ms
  const pTimeoutA = waitEvent(an, 'call:end', 450);
  const pTimeoutB = waitEvent(binh1, 'call:end', 450);
  an.emit('call:offer', { threadId: 1, toUserId: 2, sdp: SAMPLE_VIDEO_SDP });
  const [timeoutA, timeoutB] = await Promise.all([pTimeoutA, pTimeoutB]);
  const timeoutOk =
    timeoutA?.reason === 'no-answer' &amp;&amp;
    timeoutB?.reason === 'no-answer' &amp;&amp;
    state.calls.size === 0;
  console.log(
    &#96;4c ring-timeout: anReason=&#36;{timeoutA?.reason ?? 'STUCK'} binhReason=&#36;{timeoutB?.reason ?? 'STUCK'} leakedCalls=&#36;{state.calls.size}&#96;
  );

  state.calls.clear();
  state.userToCall.clear();

  // 4d) Multi-tab ringing + answered-elsewhere + stale Tab 2 beforeunload MUST NOT kill Tab 1 + busy check
  const pRing = waitEvent(an, 'call:ringing');
  const pInc1 = waitEvent(binh1, 'call:incoming');
  const pInc2 = waitEvent(binh2, 'call:incoming');
  an.emit('call:offer', { threadId: 1, toUserId: 2, sdp: SAMPLE_VIDEO_SDP });
  const [ringEv, inc1, inc2] = await Promise.all([pRing, pInc1, pInc2]);
  const callId = ringEv?.callId;

  const pAnswered = waitEvent(an, 'call:answered');
  const pElsewhere = waitEvent(binh2, 'call:answered-elsewhere', 200);
  binh1.emit('call:answer', { callId, sdp: SAMPLE_ANSWER_SDP });
  const [ansEv, elsewhereEv] = await Promise.all([pAnswered, pElsewhere]);

  // Simulate Chi calling busy An (who: 'peer') and An calling Chi while active (who: 'self')
  const chi = await connectClient(PORT, { userId: 3, name: 'Chi' });
  const pBusyPeer = waitEvent(chi, 'call:busy', 200);
  chi.emit('call:offer', { threadId: 2, toUserId: 1, sdp: SAMPLE_VIDEO_SDP });
  const busyPeer = await pBusyPeer;

  const pBusySelf = waitEvent(an, 'call:busy', 200);
  an.emit('call:offer', { threadId: 2, toUserId: 3, sdp: SAMPLE_VIDEO_SDP });
  const busySelf = await pBusySelf;

  // Simulate Binh Tab 2 closing (stale beforeunload emitting call:end, then disconnecting)
  const pAccidentalEnd = waitEvent(an, 'call:end', 180);
  binh2.emit('call:end', { callId });
  const accidentalEnd = await pAccidentalEnd;
  const tab2DidNotKillActive = accidentalEnd === null &amp;&amp; state.calls.has(callId);

  const multiTabBusyOk =
    Boolean(inc1 &amp;&amp; inc2) &amp;&amp;
    Boolean(ansEv) &amp;&amp;
    elsewhereEv?.callId === callId &amp;&amp;
    busyPeer?.who === 'peer' &amp;&amp;
    busySelf?.who === 'self' &amp;&amp;
    tab2DidNotKillActive;
  console.log(
    &#96;4d multitab-busy: bothTabsRang=&#36;{Boolean(inc1 &amp;&amp; inc2)} tab2NotifiedElsewhere=&#36;{elsewhereEv?.callId === callId} busyPeer=&#36;{busyPeer?.who ?? 'NONE'} busySelf=&#36;{busySelf?.who ?? 'NONE'} tab2IgnoredOnEnd=&#36;{tab2DidNotKillActive}&#96;
  );

  // 4e) Ghost call fix (sap.mjs): Binh still has Tab 2 open, then call-owning Tab 1 crashes/disconnects!
  // Re-ensure active call if broken starter killed it in 4d
  let ghostCallId = callId;
  if (!state.calls.has(ghostCallId)) {
    state.calls.clear();
    state.userToCall.clear();
    const pR2 = waitEvent(an, 'call:ringing');
    const pI2 = waitEvent(binh1, 'call:incoming');
    an.emit('call:offer', { threadId: 1, toUserId: 2, sdp: SAMPLE_VIDEO_SDP });
    const [r2] = await Promise.all([pR2, pI2]);
    ghostCallId = r2?.callId;
    const pA2 = waitEvent(an, 'call:answered');
    binh1.emit('call:answer', { callId: ghostCallId, sdp: SAMPLE_ANSWER_SDP });
    await pA2;
  }

  const pGhostEnd = waitEvent(an, 'call:end', 250);
  binh1.disconnect(); // Tab 1 (call owner) crashes while Tab 2 stays connected!
  const ghostEnd = await pGhostEnd;
  await sleep(40);
  const ghostFixOk = ghostEnd?.reason === 'peer-disconnected' &amp;&amp; state.calls.size === 0;
  console.log(
    &#96;4e ghost-cleanup: anEndReason=&#36;{ghostEnd?.reason ?? 'GHOST_CALL_STUCK'} remainingCalls=&#36;{state.calls.size}&#96;
  );

  an.disconnect();
  binh2.disconnect();
  chi.disconnect();
  await new Promise((r) =&gt; io.close(r));
  httpServer.close();

  const pass = authOk &amp;&amp; offlineOk &amp;&amp; timeoutOk &amp;&amp; multiTabBusyOk &amp;&amp; ghostFixOk;
  console.log(&#96;=&gt; KET QUA NHIEM VU 4: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

// ============================================================================
// TASK 5 (Lesson 7.4): TURN HMAC-SHA1 Credentials, NAT Path &amp; Cost Calculator
// ============================================================================

async function testTask5() {
  console.log('--- NHIEM VU 5 (Bai 7.4): TURN HMAC-SHA1, NAT Path &amp; Chi phi Relay ---');
  const PORT = 19173;
  const SECRET = 'labflow-turn-shared-secret-2026';
  const FIXED_NOW_MS = 1_794_581_788_000; // fixed timestamp for deterministic output

  const app = createIceServersHttpApp({
    secret: SECRET,
    turnUrl: 'turn:turn.labflow.local:3478?transport=udp',
    stunUrl: 'stun:stun.l.google.com:19302',
    ttlSec: 600,
    getNowMs: () =&gt; FIXED_NOW_MS,
  });
  await new Promise((r) =&gt; app.listen(PORT, '127.0.0.1', r));

  // 5a) HTTP GET /api/ice-servers + verify 6 coturn credential cases (mirrors khoa.mjs)
  const res = await fetch(&#96;http://127.0.0.1:&#36;{PORT}/api/ice-servers?userId=7&#96;);
  const body = await res.json();
  const turnEntry = body?.data?.iceServers?.find((s) =&gt; String(s.urls).startsWith('turn:'));
  const validCheck = verifyTurnCredential({
    username: turnEntry?.username,
    credential: turnEntry?.credential,
    secret: SECRET,
    nowMs: FIXED_NOW_MS,
  });

  const nowSec = Math.floor(FIXED_NOW_MS / 1000);
  const expiredUser = &#96;&#36;{nowSec - 60}:7&#96;;
  const expiredCheck = verifyTurnCredential({
    username: expiredUser,
    credential: generateTurnCredentials({ userId: 7, secret: SECRET, ttlSec: -60, nowMs: FIXED_NOW_MS }).iceServers.find((x) =&gt; String(x.urls).startsWith('turn:'))?.credential,
    secret: SECRET,
    nowMs: FIXED_NOW_MS,
  });
  const wrongSecretCheck = verifyTurnCredential({
    username: &#96;&#36;{nowSec + 600}:7&#96;,
    credential: 'wrong-hmac-base64',
    secret: SECRET,
    nowMs: FIXED_NOW_MS,
  });
  const webSnippetCheck = verifyTurnCredential({
    username: &#96;7-&#36;{FIXED_NOW_MS}&#96;,
    credential: 'any',
    secret: SECRET,
    nowMs: FIXED_NOW_MS,
  });
  const msBugCheck = verifyTurnCredential({
    username: &#96;&#36;{FIXED_NOW_MS + 600_000}:7&#96;,
    credential: 'any',
    secret: SECRET,
    nowMs: FIXED_NOW_MS,
  });

  const noSecret = generateTurnCredentials({ userId: 7, secret: '', nowMs: FIXED_NOW_MS });
  const noSecretSafe = noSecret.turn === false &amp;&amp; noSecret.iceServers.length === 1 &amp;&amp; !noSecret.iceServers[0].credential;

  const turnCredOk =
    validCheck.ok === true &amp;&amp;
    validCheck.expiresInSec === 600 &amp;&amp;
    expiredCheck.code === 401 &amp;&amp;
    wrongSecretCheck.code === 401 &amp;&amp;
    webSnippetCheck.reason === 'invalid-format' &amp;&amp;
    msBugCheck.reason === 'expiry-in-milliseconds-or-too-far' &amp;&amp;
    noSecretSafe;
  console.log(
    &#96;5a turn-hmac: httpValid=&#36;{validCheck.ok} ttlSec=&#36;{validCheck.expiresInSec ?? 'ERR'} expired=&#36;{expiredCheck.code} wrongSecret=&#36;{wrongSecretCheck.code} badFmt=&#36;{webSnippetCheck.reason} msTrap=&#36;{msBugCheck.reason} noSecretSafe=&#36;{noSecretSafe}&#96;
  );

  // 5b) NAT traversal path selection
  const pHome = selectIcePath('full-cone', 'restricted', true);
  const pSymWithTurn = selectIcePath('symmetric', 'port-restricted', true);
  const pSymBothNoTurn = selectIcePath('symmetric', 'symmetric', false);
  const pPortBoth = selectIcePath('port-restricted', 'port-restricted', false);
  const natOk =
    pHome === 'p2p-srflx' &amp;&amp;
    pSymWithTurn === 'relay' &amp;&amp;
    pSymBothNoTurn === 'failed' &amp;&amp;
    pPortBoth === 'p2p-srflx';
  console.log(
    &#96;5b nat-path: full+restr=&#36;{pHome} sym+port(turn)=&#36;{pSymWithTurn} sym+sym(noTurn)=&#36;{pSymBothNoTurn} port+port=&#36;{pPortBoth}&#96;
  );

  // 5c) TURN cost &amp; max-bps byte-vs-bit check (100,000 call min/mo, 15% TURN, 1 Mbps/dir -&gt; 2 Mbps egress = 15 MB/min -&gt; 225 GB -&gt; &#36;90)
  const cost = estimateTurnCost({
    monthlyCallMinutes: 100_000,
    turnFallbackRate: 0.15,
    videoKbpsPerDir: 1000,
    managedPricePerGb: 0.4,
    coturnMaxBpsBytesPerSec: 128_000,
  });
  const costOk =
    cost.turnMinutes === 15_000 &amp;&amp;
    cost.totalEgressKbps === 2000 &amp;&amp;
    cost.totalEgressGb === 225 &amp;&amp;
    cost.managedMonthlyUsd === 90 &amp;&amp;
    cost.coturnMaxMbpsPerSessionDir === 1.024;
  console.log(
    &#96;5c turn-cost: turnMin=&#36;{cost.turnMinutes} egressKbps=&#36;{cost.totalEgressKbps} egressGB=&#36;{cost.totalEgressGb} usd=&#36;{cost.managedMonthlyUsd} maxBpsMbps=&#36;{cost.coturnMaxMbpsPerSessionDir}&#96;
  );

  app.close();
  const pass = turnCredOk &amp;&amp; natOk &amp;&amp; costOk;
  console.log(&#96;=&gt; KET QUA NHIEM VU 5: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

// ============================================================================
// TASK 6 (Lesson 7.5): Group Call Mesh vs SFU Math &amp; Socket.IO SFU Control Plane
// ============================================================================

async function testTask6() {
  console.log('--- NHIEM VU 6 (Bai 7.5): Mesh vs SFU Math &amp; SFU Control Plane ---');
  const PORT = 19174;

  // 6a) Topology math for N=2, N=3, N=5 at 1.5 Mbps/stream
  const t2 = calculateGroupCallTopology(2, 1.5);
  const t3 = calculateGroupCallTopology(3, 1.5);
  const t5 = calculateGroupCallTopology(5, 1.5);
  const mathOk =
    t2.mesh.totalRoomConnections === 1 &amp;&amp;
    t2.recommendation === 'mesh' &amp;&amp;
    t3.mesh.totalRoomConnections === 3 &amp;&amp;
    t3.recommendation === 'mesh-borderline' &amp;&amp;
    t5.mesh.totalRoomConnections === 10 &amp;&amp;
    t5.mesh.uploadMbpsPerPeer === 6 &amp;&amp;
    t5.sfu.uploadMbpsPerPeer === 1.5 &amp;&amp;
    t5.sfu.serverInboundMbps === 7.5 &amp;&amp;
    t5.sfu.serverOutboundMbps === 30 &amp;&amp;
    t5.recommendation === 'sfu';
  console.log(
    &#96;6a topology-n5: meshConn=&#36;{t5.mesh.totalRoomConnections} meshUp=&#36;{t5.mesh.uploadMbpsPerPeer}Mbps sfuUp=&#36;{t5.sfu.uploadMbpsPerPeer}Mbps sfuSrvIn=&#36;{t5.sfu.serverInboundMbps}Mbps sfuSrvOut=&#36;{t5.sfu.serverOutboundMbps}Mbps rec=[&#36;{t2.recommendation},&#36;{t3.recommendation},&#36;{t5.recommendation}]&#96;
  );

  // 6b) Real Socket.IO /sfu control plane with 4 peers (A, B, C, D)
  const httpServer = http.createServer();
  const io = new Server(httpServer);
  const sfu = registerSfuControlPlane(io.of('/sfu'));
  await new Promise((r) =&gt; httpServer.listen(PORT, '127.0.0.1', r));

  const peers = [];
  for (const label of ['A', 'B', 'C', 'D']) {
    const s = await connectClient(PORT, { label }, '/sfu');
    peers.push({ label, socket: s, newProducers: [], closedProducers: [], ownProducerId: null });
  }

  for (const p of peers) {
    p.socket.on('sfu:new-producer', (ev) =&gt; p.newProducers.push(ev));
    p.socket.on('sfu:producer-closed', (ev) =&gt; p.closedProducers.push(ev));
  }

  // Sequential join -&gt; create send/recv transports -&gt; connect -&gt; produce -&gt; consume existing
  const joinExistingCounts = [];
  let consumeResumeOk = true;
  for (const p of peers) {
    const joined = await p.socket.emitWithAck('sfu:join', { roomId: 'lab-group-1', peerLabel: p.label });
    joinExistingCounts.push(joined.existingProducers.length);

    const sendTr = await p.socket.emitWithAck('sfu:transport', { direction: 'send' });
    const recvTr = await p.socket.emitWithAck('sfu:transport', { direction: 'recv' });
    await p.socket.emitWithAck('sfu:connect', { transportId: sendTr.id, dtlsParameters: { role: 'client' } });
    await p.socket.emitWithAck('sfu:connect', { transportId: recvTr.id, dtlsParameters: { role: 'client' } });

    const prod = await p.socket.emitWithAck('sfu:produce', { transportId: sendTr.id, kind: 'video' });
    p.ownProducerId = prod.producerId;

    // Consume every existing producer discovered at join time
    for (const ep of joined.existingProducers) {
      const cons = await p.socket.emitWithAck('sfu:consume', { transportId: recvTr.id, producerId: ep.producerId });
      const res = await p.socket.emitWithAck('sfu:resume', { consumerId: cons.consumerId });
      if (!cons.ok || cons.paused !== true || !res.ok || res.paused !== false) {
        consumeResumeOk = false;
      }
    }
  }
  await sleep(60);

  // Check notifications: A saw B,C,D (3); B saw C,D (2); C saw D (1); D saw 0; nobody saw themselves
  const newNotifCounts = peers.map((p) =&gt; p.newProducers.length);
  const selfNotified = peers.some((p) =&gt; p.newProducers.some((ev) =&gt; ev.producerId === p.ownProducerId));
  const statsBeforeDisconnect = sfu.getStats();

  // Peer C disconnects -&gt; A, B, D must receive sfu:producer-closed for C; stats drop
  const closedPromise = Promise.all([
    waitEvent(peers[0].socket, 'sfu:producer-closed', 200),
    waitEvent(peers[1].socket, 'sfu:producer-closed', 200),
    waitEvent(peers[3].socket, 'sfu:producer-closed', 200),
  ]);
  peers[2].socket.disconnect();
  const closedEvents = await closedPromise;
  const closedNotifiedCount = closedEvents.filter((e) =&gt; e?.ownerLabel === 'C').length;
  await sleep(40);
  const statsAfterC = sfu.getStats();

  // Disconnect remaining peers -&gt; zero leaks
  peers[0].socket.disconnect();
  peers[1].socket.disconnect();
  peers[3].socket.disconnect();
  await sleep(50);
  const statsFinal = sfu.getStats();

  const sfuControlOk =
    joinExistingCounts.join(',') === '0,1,2,3' &amp;&amp;
    newNotifCounts.join(',') === '3,2,1,0' &amp;&amp;
    selfNotified === false &amp;&amp;
    consumeResumeOk === true &amp;&amp;
    statsBeforeDisconnect.producers === 4 &amp;&amp;
    statsBeforeDisconnect.transports === 8 &amp;&amp;
    closedNotifiedCount === 3 &amp;&amp;
    statsAfterC.producers === 3 &amp;&amp;
    statsFinal.producers === 0 &amp;&amp;
    statsFinal.transports === 0 &amp;&amp;
    statsFinal.consumers === 0;
  console.log(
    &#96;6b sfu-control: joinExisting=[&#36;{joinExistingCounts.join(',')}] newNotifs=[&#36;{newNotifCounts.join(',')}] selfNotif=&#36;{selfNotified} closedC=&#36;{closedNotifiedCount}/3 afterCProducers=&#36;{statsAfterC.producers} finalLeaks=T&#36;{statsFinal.transports}/P&#36;{statsFinal.producers}/C&#36;{statsFinal.consumers}&#96;
  );

  await new Promise((r) =&gt; io.close(r));
  httpServer.close();

  const pass = mathOk &amp;&amp; sfuControlOk;
  console.log(&#96;=&gt; KET QUA NHIEM VU 6: &#36;{pass ? 'PASS' : 'FAIL'}&#96;);
  return pass;
}

// ============================================================================
// CLI Entry
// ============================================================================

const mode = process.argv[2] ?? 'all';
const runners = {
  '3': testTask3,
  '4': testTask4,
  '5': testTask5,
  '6': testTask6,
};

async function main() {
  if (mode === 'diagnose') {
    console.log('=== CHAN DOAN KHOI DAU LAB 7 (LabFlow Live Desk — Sprint 7) ===');
    let passed = 0;
    for (const k of ['3', '4', '5', '6']) {
      if (await runners[k]()) passed++;
    }
    console.log(&#96;=== TONG KET CHAN DOAN: &#36;{passed}/4 nhiem vu PASS ===&#96;);
    return;
  }

  if (mode === 'all') {
    console.log('=== NGHIEM THU LAB 7 (LabFlow Live Desk — Sprint 7) ===');
    let passed = 0;
    for (const k of ['3', '4', '5', '6']) {
      if (await runners[k]()) passed++;
    }
    console.log(&#96;=== TONG KET NGHIEM THU: &#36;{passed}/4 nhiem vu PASS ===&#96;);
    process.exit(passed === 4 ? 0 : 1);
  }

  if (!runners[mode]) {
    console.error(&#96;Che do khong hop le: &#36;{mode}. Dung: diagnose | 3 | 4 | 5 | 6 | all&#96;);
    process.exit(2);
  }
  const ok = await runners[mode]();
  process.exit(ok ? 0 : 1);
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

npm install</code></pre>

<p><strong>Bước 1 — Kiểm phiên bản Node và xem cây thư mục khởi đầu:</strong> Luôn chạy lệnh từ <strong>thư mục gốc của workspace</strong> để Node tìm đúng <code>node_modules/</code>. Bạn chỉ sửa <code>chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs</code> (Nhiệm vụ 2) và <code>chay/io-lab-7/khoi-dau/call-signaling.mjs</code> (Nhiệm vụ 3–6) — tuyệt đối không sửa <code>kiem-thu.mjs</code>.</p>
<pre><code class="language-bash">node -v
ls -la chay/io-lab-7/khoi-dau

# Cấu trúc thư mục khởi đầu (luôn chạy từ thư mục gốc workspace):
# chay/io-lab-7/khoi-dau/
# ├── do-bao-hieu-vs-media.mjs   (Khung Nhiệm vụ 2 có TODO — cổng 19170, SỬA Ở NHIỆM VỤ 2)
# ├── call-signaling.mjs         (Gateway Sprint 7 cố ý hỏng có TODO — SỬA Ở NHIỆM VỤ 3-6)
# └── kiem-thu.mjs               (Bộ chẩn đoán &amp; nghiệm thu — cổng 19171-19174, không sửa)</code></pre>

<p><strong>Bước 2 — Đọc kỹ các đoạn mã hỏng trong <code>chay/io-lab-7/khoi-dau/call-signaling.mjs</code></strong> trước khi động tay sửa:</p>
<pre><code class="language-javascript">// call-signaling.mjs — Trích các chỗ cố ý hỏng ở mã KHỞI ĐẦU (Nhiệm vụ 3-6)
// Mở xem đầy đủ tại chay/io-lab-7/khoi-dau/call-signaling.mjs

export function createSdpRelayMiddleware() {
  // TODO (Nhiệm vụ 3a): Server KHÔNG được sửa SDP! Cho mọi packet đi nguyên vẹn qua next().
  return (packet, next) =&gt; {
    const [ev, payload] = packet;
    if (ev === 'call:offer' &amp;&amp; payload?.sdp &amp;&amp; typeof payload.sdp === 'string') {
      // LỖI: SDP munging cắt bỏ codec khỏi m=video, làm vỡ thương lượng Unified Plan!
      payload.sdp = payload.sdp.replace(/(m=video &#92;d+ &#92;S+) [&#92;d ]+/, '&#36;1 103');
    }
    next();
  };
}

export function createIceCandidateQueue(applyCandidateFn) {
  let ready = false;
  const pending = [];
  let appliedCount = 0;
  let droppedCount = 0;

  return {
    push(candidate) {
      if (!candidate) return 'end';
      // TODO (Nhiệm vụ 3d): Đệm các ứng viên đến sớm vào pending[] thay vì vứt bỏ!
      if (!ready) {
        droppedCount++;
        return 'dropped';
      }
      applyCandidateFn(candidate);
      appliedCount++;
      return 'applied';
    },
    markRemoteDescriptionReady() {
      ready = true;
      // TODO (Nhiệm vụ 3d): Xả toàn bộ pending[] theo đúng thứ tự FIFO và trả số lượng đã xả.
      return 0;
    },
    stats() {
      return { ready, bufferedCount: pending.length, appliedCount, droppedCount };
    },
  };
}

// Các lỗi cài sẵn ở Nhiệm vụ 4 (registerCallSignaling):
// - call:offer bỏ qua socket.rooms.has(&#96;thread:&#36;{threadId}&#96;), kiểm busy, kiểm offline và ringTimeoutMs
// - call:answer quên gửi socket.to(&#96;user:&#36;{user.id}&#96;).emit('call:answered-elsewhere', { callId })
// - call:end cho phép tab cũ không giữ cuộc gọi cúp nhầm cuộc gọi đang nói
// - disconnect chỉ kiểm phòng user còn &gt;0 socket hay không (gây cuộc gọi ma như sap.mjs!)

// Các lỗi cài sẵn ở Nhiệm vụ 5 (generateTurnCredentials):
// - dùng &#96;&#36;{userId}-&#36;{nowMs}&#96; (sai định dạng + mili giây!) và lộ 'static-dev-password'
// - selectIcePath luôn trả 'p2p-srflx'; estimateTurnCost quên tỷ lệ 0.15, hệ số 2 chiều và nhân 8 đổi sang bit

// Các lỗi cài sẵn ở Nhiệm vụ 6 (calculateGroupCallTopology &amp; registerSfuControlPlane):
// - mesh.totalRoomConnections = n*(n-1) thay vì n*(n-1)/2; sfu.serverOutboundMbps thiếu (n-1)
// - sfu:join trả existingProducers rỗng []; sfu:produce quên socket.to(roomId).emit('sfu:new-producer')
// - disconnect làm rò rỉ transport/producer/consumer và quên bắn 'sfu:producer-closed'</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chẩn đoán trọn 5 sự cố Sprint 7 trước khi sửa bất kỳ dòng mã nào</h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm, bug không bao giờ tới kèm nhãn "bài 7.2 câu 3". Nó tới dưới dạng triệu chứng ("gọi nối được mà im re", "coturn báo 401", "đóng tab phụ bị cúp máy"). Chạy bộ chẩn đoán trước giúp bạn tập phản xạ đọc bằng chứng và khoanh đúng nguyên nhân theo <a href="/courses/socket-io/learn?lessonSlug=io-7-1-signalling">Bài 7.1</a>–<a href="/courses/socket-io/learn?lessonSlug=io-7-5-sfu">7.5</a> trước khi đụng code.</p>
<p><strong>Việc phải làm:</strong> Chạy hai lệnh dưới đây trên thư mục <code>khoi-dau/</code> nguyên trạng (chưa sửa gì). Với mỗi dòng thất bại (<code>3a–3d</code>, <code>4a–4e</code>, <code>5a–5c</code>, <code>6a–6b</code>), ghi ra 1 câu giải thích nguyên nhân gốc nằm ở hàm nào trong <code>call-signaling.mjs</code> và tương ứng bài nào của Chương 7.</p>
<pre><code class="language-bash">node chay/io-lab-7/khoi-dau/kiem-thu.mjs diagnose
node chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs</code></pre>
<p><strong>Output mong đợi (chạy trên mã khởi đầu chưa sửa — chép từ <code>chay/io-lab-7/khoi-dau/task1-chandoan.txt</code>):</strong></p>
<div class="out">=== CHAN DOAN KHOI DAU LAB 7 (LabFlow Live Desk — Sprint 7) ===
--- NHIEM VU 3 (Bai 7.2): SDP/ICE Relay nguyen ven &amp; Trickle ICE ---
3a sdp-relay: sentSha256=7c9d7e2b341e recvSha256=b18bbb3e6491 unchanged=false
3b inspect-sdp: media=[] audio=[] video=[] lines=0
3c inspect-ice: types=[unknown,unknown,unknown] ips=[null,null,null]
3d trickle-queue: earlyStatus=dropped flushed=0 applied=1 dropped=3 order=[ice-4-late]
=&gt; KET QUA NHIEM VU 3: FAIL
--- NHIEM VU 4 (Bai 7.3): Room Semantics, Busy, Timeout, Multi-tab &amp; Ghost Call ---
4a thread-auth: code=NONE
4b offline-check: reason=NO_IMMEDIATE_END
4c ring-timeout: anReason=STUCK binhReason=STUCK leakedCalls=1
4d multitab-busy: bothTabsRang=true tab2NotifiedElsewhere=false busyPeer=NONE busySelf=NONE tab2IgnoredOnEnd=false
4e ghost-cleanup: anEndReason=GHOST_CALL_STUCK remainingCalls=1
=&gt; KET QUA NHIEM VU 4: FAIL
--- NHIEM VU 5 (Bai 7.4): TURN HMAC-SHA1, NAT Path &amp; Chi phi Relay ---
5a turn-hmac: httpValid=false ttlSec=ERR expired=401 wrongSecret=401 badFmt=invalid-format msTrap=expiry-in-milliseconds-or-too-far noSecretSafe=false
5b nat-path: full+restr=p2p-srflx sym+port(turn)=p2p-srflx sym+sym(noTurn)=p2p-srflx port+port=p2p-srflx
5c turn-cost: turnMin=100000 egressKbps=1000 egressGB=0 usd=0 maxBpsMbps=0.128
=&gt; KET QUA NHIEM VU 5: FAIL
--- NHIEM VU 6 (Bai 7.5): Mesh vs SFU Math &amp; SFU Control Plane ---
6a topology-n5: meshConn=20 meshUp=6Mbps sfuUp=1.5Mbps sfuSrvIn=7.5Mbps sfuSrvOut=7.5Mbps rec=[mesh,mesh,mesh]
6b sfu-control: joinExisting=[0,0,0,0] newNotifs=[0,0,0,0] selfNotif=false closedC=0/3 afterCProducers=4 finalLeaks=T8/P4/C0
=&gt; KET QUA NHIEM VU 6: FAIL
=== TONG KET CHAN DOAN: 0/4 nhiem vu PASS ===</div>
<p><strong>Output mong đợi của khung Nhiệm vụ 2 chưa sửa (<code>chay/io-lab-7/khoi-dau/task2-khoi-dau.txt</code>):</strong></p>
<div class="out">=== DO THUC NGHIEM 7.1: BAO HIEU VS STREAM MEDIA QUA SOCKET.IO ===
[A] signaling-1on1: inFrames=0 outFrames=0 serverInKB=0.0 serverOutKB=0.0 anIceSent=8 binhIceSent=2
[B] media-trap-1viewer: chunks=20 chunkKB=100 serverInMB=0.00 serverOutMB=0.00 vsSignaling=0x
[B] media-trap-5viewer: chunks=20 chunkKB=100 serverInMB=0.00 serverOutMB=0.00 vsSignaling=0x</div>
<p><strong>Đạt khi:</strong> Bạn thấy đủ <code>0/4 nhiem vu PASS</code> ở Nhiệm vụ 1 và mọi bộ đếm khung/byte (<code>inFrames</code>, <code>outFrames</code>, <code>serverInKB</code>, <code>serverOutKB</code>, <code>serverInMB</code>, <code>serverOutMB</code>) đều bằng <code>0</code> ở khung Nhiệm vụ 2 (lưu ý <code>anIceSent=8</code> và <code>binhIceSent=2</code> là số ứng viên kịch bản gửi cố định, không phải bộ đếm trên dây), đồng thời tự ghi xong 1 câu nguyên nhân gốc cho mỗi dòng FAIL và trả lời rõ ba câu hỏi chẩn đoán trước khi sửa mã: (1) Vì sao <code>sentSha256</code> và <code>recvSha256</code> ở <code>3a</code> khác nhau? (2) Vì sao <code>4e</code> bị <code>GHOST_CALL_STUCK</code> dù <code>binh1.disconnect()</code> đã chạy? (3) Vì sao <code>5c</code> ra <code>maxBpsMbps=0.128</code> khi <code>coturnMaxBpsBytesPerSec=128000</code>?</p>
<details><summary>Đáp án mẫu phần chẩn đoán (chỉ mở sau khi bạn tự viết xong)</summary>
<p><strong>Trả lời 3 câu hỏi chẩn đoán:</strong></p>
<ol>
<li><strong>Lệch SHA-256 ở <code>3a</code>:</strong> Middleware <code>createSdpRelayMiddleware()</code> chặn event <code>call:offer</code> rồi dùng regex sửa dòng <code>m=video</code> chỉ giữ lại payload <code>103</code> (SDP munging), làm chuỗi SDP thay đổi trên đường truyền nên SHA-256 lệch từ <code>7c9d7e2b341e</code> sang <code>b18bbb3e6491</code>.</li>
<li><strong><code>GHOST_CALL_STUCK</code> ở <code>4e</code>:</strong> Handler <code>disconnect</code> ở mã khởi đầu chỉ kiểm phòng <code>user:2</code> còn socket nào không (<code>room.size &gt; 0</code>). Vì Tab 2 nhàn rỗi của Bình vẫn đang mở nên nó <code>return</code> sớm và bỏ mặc cú sập của Tab 1.</li>
<li><strong><code>maxBpsMbps=0.128</code> ở <code>5c</code>:</strong> Hàm <code>estimateTurnCost()</code> khởi đầu chia thẳng <code>128000</code> cho <code>1_000_000</code> mà quên nhân <code>8</code> vì đơn vị <code>max-bps</code> của coturn là <em>byte/giây</em> (đúng ra là <code>128000 &times; 8 / 1e6 = 1.024 Mbps</code>).</li>
</ol>
<p><strong>Nguyên nhân gốc 1 câu cho từng dòng FAIL:</strong></p>
<ul>
<li><strong>Khung Nhiệm vụ 2 (bộ đếm khung/byte = 0):</strong> <code>do-bao-hieu-vs-media.mjs</code> chưa gắn móc đếm packet trên <code>io.engine</code> (TODO 2a) và nhánh <code>media:chunk</code> chưa chuyển tiếp mẩu media sang người xem (TODO 2b).</li>
<li><strong>3a / 3b / 3c / 3d (Bài 7.2):</strong> <code>3a</code> sửa dòng <code>m=video</code> trong <code>createSdpRelayMiddleware</code>; <code>3b</code> (<code>inspectSdp</code>) và <code>3c</code> (<code>classifyIceCandidate</code>) mới là khung rỗng trả giá trị mặc định; <code>3d</code> (<code>createIceCandidateQueue</code>) vứt bỏ ứng viên khi <code>!ready</code> thay vì đệm và xả FIFO.</li>
<li><strong>4a / 4b / 4c / 4d / 4e (Bài 7.3):</strong> <code>call:offer</code> thiếu kiểm phòng <code>thread:</code> (<code>4a</code>), thiếu kiểm người nhận offline (<code>4b</code>), thiếu hẹn giờ đổ chuông (<code>4c</code>) và thiếu kiểm bận <code>self</code>/<code>peer</code> (<code>4d</code>); <code>call:answer</code> quên bắn <code>call:answered-elsewhere</code> còn <code>call:end</code> không chặn tab cũ không sở hữu cuộc gọi (<code>4d</code>); <code>disconnect</code> chỉ kiểm phòng user còn socket thay vì kiểm socket sở hữu cuộc gọi (<code>4e</code>).</li>
<li><strong>5a / 5b / 5c (Bài 7.4):</strong> <code>generateTurnCredentials</code> dùng <code>&#36;{userId}-&#36;{nowMs}</code> theo mili giây và trả mật khẩu cứng <code>'static-dev-password'</code> khi thiếu secret (<code>5a</code>); <code>selectIcePath</code> luôn trả <code>'p2p-srflx'</code> (<code>5b</code>); <code>estimateTurnCost</code> bỏ sót tỉ lệ relay 15%, hệ số 2 chiều, phép đổi GB/USD và nhân 8 bit/byte (<code>5c</code>).</li>
<li><strong>6a / 6b (Bài 7.5):</strong> <code>calculateGroupCallTopology</code> đếm gấp đôi kết nối Mesh, thiếu hệ số <code>(n-1)</code> ở băng thông ra SFU và trả cứng <code>'mesh'</code> (<code>6a</code>); <code>registerSfuControlPlane</code> trả <code>existingProducers</code> rỗng lúc vào phòng, quên bắn <code>sfu:new-producer</code> lúc phát và không dọn tài nguyên khi ngắt kết nối (<code>6b</code>).</li>
</ul>
</details>

<h4>Nhiệm vụ 2 — Đo thật hai tầng: Báo hiệu so với cái bẫy "stream video qua Socket.IO" (Bài 7.1)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-7-1-signalling">Bài 7.1</a> nhấn mạnh nguyên tắc kiến trúc sống còn: Socket.IO <em>chỉ</em> chở báo hiệu (~28 khung, vài KB), tuyệt đối không chở luồng video/âm thanh. Khi tự tay đo thấy bộ đếm <code>io.engine</code> nhảy vọt <code>588x</code>–<code>1764x</code> chỉ với 20 mẩu nhị phân (tương đương 2 giây video 8 Mbps), bạn sẽ có bằng chứng cứng để bảo vệ thiết kế trước cả team.</p>
<p><strong>Việc phải làm:</strong> Mở <code>chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs</code> và hoàn thiện hai chỗ <code>TODO</code>:</p>
<ul>
<li><strong>TODO 2a:</strong> Gắn <code>io.engine.on('connection', (raw) =&gt; ...)</code> (y hệt mẫu <code>may.ts</code> của Bài 7.1). Với mỗi <code>raw.on('packet', (p) =&gt; ...)</code> có <code>p.type === 'message'</code>, cộng <code>1</code> vào <code>wire.inFrames</code> và cộng <code>packetBytes(p.data)</code> vào <code>wire.inBytes</code>. Làm tương tự trên <code>raw.on('packetCreate', (p) =&gt; ...)</code> cho <code>wire.outFrames</code> và <code>wire.outBytes</code>.</li>
<li><strong>TODO 2b:</strong> Trong <code>socket.on('media:chunk', ({ roomId, seq, buf }, ack) =&gt; ...)</code>, phát <code>socket.to(roomId).emit('media:chunk', { seq, buf })</code> trước khi gọi <code>ack({ ok: true })</code> để server gánh toàn bộ mẩu nhị phân 100 KB cho 1 rồi 5 người xem.</li>
</ul>
<pre><code class="language-bash">node chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs
node chay/io-lab-7/khoi-dau/do-bao-hieu-vs-media.mjs | diff -u chay/io-lab-7/giai/task2-do-bao-hieu-vs-media.txt -</code></pre>
<p><strong>Output mong đợi (đo trên máy soạn: macOS arm64, Node v26.8.1 — số byte cố định chép từ <code>chay/io-lab-7/giai/task2-do-bao-hieu-vs-media.txt</code>):</strong></p>
<div class="out">=== DO THUC NGHIEM 7.1: BAO HIEU VS STREAM MEDIA QUA SOCKET.IO ===
[A] signaling-1on1: inFrames=13 outFrames=15 serverInKB=3.3 serverOutKB=3.3 anIceSent=8 binhIceSent=2
[B] media-trap-1viewer: chunks=20 chunkKB=100 serverInMB=2.00 serverOutMB=2.00 vsSignaling=588x
[B] media-trap-5viewer: chunks=20 chunkKB=100 serverInMB=2.00 serverOutMB=10.01 vsSignaling=1764x</div>
<p>Nhìn sự chênh lệch: trọn vòng đời báo hiệu 1–1 từ lúc đổ chuông tới cúp máy chỉ mất <strong>28 khung</strong> (13 vào + 15 ra, mỗi chiều 3,3 KB — rồi im bặt suốt cả cuộc trò chuyện). Trong khi đó đẩy chỉ 20 mẩu media qua Socket.IO đã ngốn <code>2.00 MB</code> chiều ra cho 1 người xem (gấp <code>588x</code>) và <code>10.01 MB</code> cho 5 người xem (gấp <code>1764x</code>), tăng tuyến tính theo số người xem trên nền TCP.</p>
<p><strong>Đạt khi:</strong> Lệnh <code>diff -u</code> trả mã thoát <code>0</code> với <code>inFrames=13 outFrames=15</code>, <code>serverOutMB=2.00</code> (1 người xem) và <code>serverOutMB=10.01</code> (5 người xem).</p>

<h4>Nhiệm vụ 3 — Giữ server báo hiệu "ngốc": relay SDP/ICE nguyên vẹn &amp; hàng đợi Trickle ICE (Bài 7.2)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-7-2-sdp-ice">Bài 7.2</a> chỉ ra hai lỗi kinh điển: (1) sửa chuỗi SDP phía server (SDP munging) làm trình duyệt nổ lỗi <code>Failed to parse SessionDescription</code> với Unified Plan hiện đại, và (2) ứng viên Trickle ICE bắn tới bất đồng bộ — nếu phía nhận vứt ứng viên đến trước lúc <code>setRemoteDescription()</code> hoàn tất thì sẽ tái hiện đúng commit <code>680cd2323</code> của cuongthai.com ("gọi được nhưng không nghe thấy gì").</p>
<p><strong>Việc phải làm:</strong> Sửa các hàm Nhiệm vụ 3 trong <code>chay/io-lab-7/khoi-dau/call-signaling.mjs</code> theo đúng đặc tả hành vi sau:</p>
<ol>
<li><strong><code>createSdpRelayMiddleware()</code> (TODO 3a):</strong> Khác với <code>io.use()</code> ở tầng kết nối đã học tại <a href="/courses/socket-io/learn?lessonSlug=io-1-4-auth">Bài 1.4</a> (chạy một lần trước sự kiện <code>connection</code>), <code>socket.use((packet, next) =&gt; ...)</code> là <em>middleware mức gói tin</em> trên từng socket — chạy chặn trước mọi handler <code>socket.on(...)</code>, trong đó <code>packet</code> là mảng <code>[tênEvent, dữLiệu, ...]</code> và gọi <code>next()</code> để cho gói đi tiếp. Hãy biến middleware này thành cổng cho qua thuần tuý sao cho chuỗi SDP tới nơi khớp từng byte (cùng SHA-256). Khi cần ưu tiên codec trong app thật, làm phía trình duyệt bằng <code>RTCRtpTransceiver.setCodecPreferences()</code>, tuyệt đối không sửa SDP ở server.</li>
<li><strong><code>inspectSdp(sdpText)</code> (TODO 3b):</strong> Viết hàm đọc chỉ-xem (không làm biến đổi chuỗi đầu vào) trả về <code>{ media, audioCodecs, videoCodecs, hasIceUfrag, hasFingerprint, bytes, lines }</code> — tách các phần media và codec không trùng lặp theo từng phần <code>audio</code>/<code>video</code>, kiểm sự có mặt của <code>a=ice-ufrag:</code> và <code>a=fingerprint:</code>, cùng số byte UTF-8 và số dòng khác rỗng.</li>
<li><strong><code>classifyIceCandidate(candidateLine)</code> (TODO 3c):</strong> Phân tích một dòng ứng viên ICE chuẩn và trả về <code>{ type, protocol, ip, port, priority }</code> (<code>protocol</code> và <code>type</code> chữ thường, <code>port</code> và <code>priority</code> dạng số, hoặc <code>'unknown'</code>/<code>null</code> nếu chuỗi không hợp lệ).</li>
<li><strong><code>createIceCandidateQueue(applyCandidateFn)</code> (TODO 3d):</strong> Đệm mọi ứng viên Trickle ICE khác <code>null</code> đến trước khi remote SDP sẵn sàng (trả <code>'buffered'</code>, giữ <code>droppedCount === 0</code>), rồi khi <code>markRemoteDescriptionReady()</code> được gọi thì xả hết hàng đợi theo đúng thứ tự vào-trước-ra-trước (FIFO) và trả số ứng viên đã xả; mọi ứng viên đến sau đó được áp dụng ngay.</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-7/khoi-dau/kiem-thu.mjs 3</code></pre>
<p><strong>Output mong đợi (chép từ <code>chay/io-lab-7/giai/task3-sdp-ice.txt</code>):</strong></p>
<div class="out">--- NHIEM VU 3 (Bai 7.2): SDP/ICE Relay nguyen ven &amp; Trickle ICE ---
3a sdp-relay: sentSha256=7c9d7e2b341e recvSha256=7c9d7e2b341e unchanged=true
3b inspect-sdp: media=[audio,video] audio=[opus,PCMU] video=[VP8,VP9,H264,AV1] lines=25
3c inspect-ice: types=[host,srflx,relay] ips=[192.168.1.42,203.0.113.10,198.51.100.20]
3d trickle-queue: earlyStatus=buffered flushed=3 applied=4 dropped=0 order=[ice-1-host,ice-2-srflx,ice-3-relay,ice-4-late]
=&gt; KET QUA NHIEM VU 3: PASS</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 3</code> thoát mã <code>0</code> với <code>unchanged=true</code> (SHA-256 <code>7c9d7e2b341e</code> khớp hai đầu), phân loại đủ 3 kiểu ICE, và <code>flushed=3 applied=4 dropped=0</code> đúng thứ tự FIFO.</p>

<h4>Nhiệm vụ 4 — Vá ngữ nghĩa phòng gọi, hẹn giờ chuông, đua nhiều tab &amp; cuộc gọi ma (Bài 7.3)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-7-3-room-call">Bài 7.3</a> chứng minh định tuyến cuộc gọi 1–1 tưởng đơn giản nhưng rất dễ lỗi khi người dùng mở 2 tab trình duyệt hoặc sập tab giữa cuộc gọi. Mọi nhánh kiểm ở nhiệm vụ này đều lấy từ sự cố thật đã đo trên <code>call.socket.ts</code> (<code>0852eb4ed</code>, <code>haitab.mjs</code> và <code>sap.mjs</code>).</p>
<p><strong>Việc phải làm:</strong> Hoàn thiện <code>registerCallSignaling()</code> trong <code>chay/io-lab-7/khoi-dau/call-signaling.mjs</code>. Dùng bảng ánh xạ nhãn dưới đây để tra thẳng từ từng dòng kiểm của <code>kiem-thu.mjs 4</code> sang đúng handler và nhãn <code>TODO</code> trong mã khởi đầu:</p>
<table>
<thead><tr><th>Mục kiểm trong <code>kiem-thu.mjs 4</code></th><th>Handler trong <code>call-signaling.mjs</code></th><th>Nhãn <code>TODO</code> ở mã khởi đầu</th><th>Hành vi mong đợi</th></tr></thead>
<tbody>
<tr><td><code>4a thread-auth</code></td><td><code>call:offer</code></td><td><code>TODO (Task 4a, 4b, 4c, 4d-busy)</code></td><td>Từ chối người gọi không ở trong phòng <code>thread:&lt;threadId&gt;</code> bằng <code>call:error</code> (<code>code: 'FORBIDDEN_THREAD'</code>).</td></tr>
<tr><td><code>4b offline-check</code></td><td><code>call:offer</code></td><td><code>TODO (Task 4a, 4b, 4c, 4d-busy)</code></td><td>Nếu phòng <code>user:&lt;toUserId&gt;</code> không còn socket nào online, trả ngay <code>call:end</code> (<code>callId: null, reason: 'offline'</code>) và không tạo bản ghi cuộc gọi.</td></tr>
<tr><td><code>4c ring-timeout</code></td><td><code>call:offer</code> &amp; <code>call:answer</code></td><td><code>TODO (Task 4a, 4b, 4c, 4d-busy)</code> · <code>TODO (Task 4c-clear, 4d-multitab)</code></td><td>Tự kết thúc cuộc gọi đổ chuông quá <code>ringTimeoutMs</code> với lý do <code>'no-answer'</code> cho cả hai phía (không rò rỉ <code>state.calls</code>; gọi <code>.unref()</code> và huỷ hẹn giờ khi bắt máy/kết thúc).</td></tr>
<tr><td><code>4d multitab-busy</code></td><td><code>call:offer</code>, <code>call:answer</code>, <code>call:end</code></td><td><code>TODO (Task 4a, 4b, 4c, 4d-busy)</code> · <code>TODO (Task 4c-clear, 4d-multitab)</code> · <code>TODO (Task 4d-stale-tab)</code></td><td>Phát <code>call:busy</code> (<code>who: 'self' | 'peer'</code>) khi một trong hai người đang bận; khi bắt máy thì báo các tab còn lại của người nhận bằng <code>call:answered-elsewhere</code>; khi đã <code>'active'</code> thì bỏ qua <code>call:end</code> từ tab không sở hữu cuộc gọi.</td></tr>
<tr><td><code>4e ghost-cleanup</code></td><td><code>disconnect</code></td><td><code>TODO (Task 4e)</code></td><td>Khi cuộc gọi đang <code>'active'</code>, kết thúc với <code>peer-disconnected</code> ngay khi tab sở hữu ngắt kết nối (dù user còn tab nhàn rỗi khác) và bỏ qua khi tab nhàn rỗi đóng; khi đang <code>'ringing'</code>, kết thúc nếu người gọi rớt hoặc người nhận còn <code>0</code> tab.</td></tr>
</tbody>
</table>
<p><em>Lưu ý thiết kế:</em> Đặt thứ tự chốt chặn trong <code>call:offer</code> gọn gàng (quyền phòng &rarr; kiểm bận &rarr; kiểm offline &rarr; tạo cuộc gọi + hẹn giờ), và tách riêng hai trạng thái <code>'active'</code> với <code>'ringing'</code> trong <code>disconnect</code>. Nếu cần kiểm lại chi tiết nhánh hoặc payload, mở Gợi ý 2–3 ở cuối bài.</p>
<pre><code class="language-bash">node chay/io-lab-7/khoi-dau/kiem-thu.mjs 4</code></pre>
<p><strong>Output mong đợi (chép từ <code>chay/io-lab-7/giai/task4-room-call.txt</code>):</strong></p>
<div class="out">--- NHIEM VU 4 (Bai 7.3): Room Semantics, Busy, Timeout, Multi-tab &amp; Ghost Call ---
4a thread-auth: code=FORBIDDEN_THREAD
4b offline-check: reason=offline
4c ring-timeout: anReason=no-answer binhReason=no-answer leakedCalls=0
4d multitab-busy: bothTabsRang=true tab2NotifiedElsewhere=true busyPeer=peer busySelf=self tab2IgnoredOnEnd=true
4e ghost-cleanup: anEndReason=peer-disconnected remainingCalls=0
=&gt; KET QUA NHIEM VU 4: PASS</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 4</code> thoát mã <code>0</code> với <code>FORBIDDEN_THREAD</code>, <code>offline</code> tức thì, <code>no-answer</code> với <code>leakedCalls=0</code>, Tab 2 được báo <code>answered-elsewhere</code> và bị phớt lờ khi gửi <code>call:end</code> cũ, còn khi Tab 1 sập giữa cuộc gọi thì An nhận <code>peer-disconnected</code> với <code>remainingCalls=0</code>.</p>

<h4>Nhiệm vụ 5 — Vá xoay khoá TURN HMAC-SHA1, đường đi NAT &amp; toán chi phí relay (Bài 7.4)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-7-4-turn">Bài 7.4</a> thử trực tiếp 6 kiểu khoá trên <code>coturn</code> 4.6 thật và vạch trần hai bẫy tinh vi: (1) dùng <code>&#36;{userId}-&#36;{Date.now()}</code> ăn ngay <code>401 Unauthorized</code>, còn (2) dùng mili giây thay vì giây lại qua mặt coturn âm thầm để cấp khoá sống tới năm ~58.838! Chưa kể hiểu nhầm <code>max-bps=128000</code> là bit/giây thay vì byte/giây khiến khung hình rớt về 0 khung/giây trong khoảng 25 giây đầu, sau đó chỉ còn ~16–21 khung/s ở 320&times;180.</p>
<p><strong>Việc phải làm:</strong> Hoàn thiện các hàm Nhiệm vụ 5 trong <code>chay/io-lab-7/khoi-dau/call-signaling.mjs</code>:</p>
<ol>
<li><strong><code>generateTurnCredentials()</code> (TODO 5a):</strong> Khi thiếu <code>secret</code>, lùi an toàn về chỉ-STUN (<code>turn: false</code>, không kèm <code>credential</code>) — xoá bỏ lỗi <code>'static-dev-password'</code> cài sẵn trong khung khởi đầu. Khi có <code>secret</code>, sinh khoá ngắn hạn đúng chuẩn <code>use-auth-secret</code> của coturn (hạn tính theo giây Unix, tương tự cách ký HMAC-SHA1 của <code>GET /api/v1/messages/ice-servers</code> tại <code>src/routes/messages.routes.ts:451-453</code> trên cuongthai.com) và trả về <code>{ iceServers, turn: true, expiresAtSec }</code>.</li>
<li><strong><code>selectIcePath(callerNat, calleeNat, hasTurn)</code> (TODO 5b):</strong> Bài 7.4 tóm lược nhanh Symmetric NAT ở mức tổng quan là "P2P impossible". Trong bài lab này, ta dùng thêm một <em>mô hình đơn giản hoá theo từng cặp NAT</em> (mở rộng ngoài Bài 7.4): vì Symmetric NAT đổi cổng công cộng theo từng đích đến, hai đầu vẫn có thể đục lỗ P2P nếu phía còn lại đứng sau NAT thoáng (<code>'full-cone'</code> hoặc <code>'restricted'</code> — chấp nhận gói từ cổng nguồn chưa biết sau khi đã mở chiều ra). Ngược lại, khi <code>'symmetric'</code> gặp <code>'symmetric'</code> hoặc <code>'port-restricted'</code> (kiểm chặt cả cổng nguồn), đục lỗ P2P thất bại và bắt buộc đi relay: trả <code>'relay'</code> nếu <code>hasTurn</code> đúng, ngược lại <code>'failed'</code>; các cặp còn lại trả <code>'p2p-srflx'</code>. Lưu ý <code>kiem-thu.mjs 5</code> (<code>5b</code>) kiểm 4 cặp đại diện.</li>
<li><strong><code>estimateTurnCost()</code> (TODO 5c):</strong> Từ số phút gọi hàng tháng, tỉ lệ phải đi TURN, băng thông mỗi chiều, đơn giá $/GB dịch vụ managed và trần <code>max-bps</code> của coturn, tính trả <code>{ turnMinutes, totalEgressKbps, totalEgressGb, managedMonthlyUsd, coturnMaxMbpsPerSessionDir }</code> (GB và USD làm tròn 2 chữ số; <code>max-bps</code> đổi sang Mbps làm tròn 3 chữ số). Nhớ TURN chuyển tiếp ra cho <em>cả hai</em> chiều và <code>max-bps</code> tính bằng byte/giây.</li>
</ol>
<div class="callout warn"><p><strong>Cảnh báo bảo mật về <code>GET /api/ice-servers?userId=</code>:</strong> Trong ứng dụng thật (như <code>GET /api/v1/messages/ice-servers</code> của cuongthai.com), server <strong>tuyệt đối không</strong> lấy <code>userId</code> từ query string vì bất kỳ ai cũng giả mạo được ID người khác. <code>userId</code> thật bắt buộc phải lấy từ phiên đăng nhập / JWT đã xác thực; tham số <code>?userId=</code> ở đây chỉ là cách viết gọn riêng cho bài lab.</p></div>
<p><strong>Bảng giả định đầu vào mà <code>kiem-thu.mjs 5</code> truyền vào <code>estimateTurnCost()</code> (khi dự toán ngoài đời hãy thay bằng số đo của bạn):</strong></p>
<table>
<thead><tr><th>Tham số</th><th>Giá trị trong <code>kiem-thu.mjs 5</code></th><th>Ý nghĩa &amp; nguồn gốc</th></tr></thead>
<tbody>
<tr><td><code>monthlyCallMinutes</code></td><td><code>100.000</code> phút/tháng</td><td>Sản lượng phút gọi mục tiêu mỗi tháng của LabFlow Live Desk.</td></tr>
<tr><td><code>turnFallbackRate</code></td><td><code>0.15</code> (15%)</td><td>Tỉ lệ cuộc gọi vướng Symmetric NAT (~10–20% ước lượng ở Bài 7.4) &rarr; <code>15.000</code> phút đi relay.</td></tr>
<tr><td><code>videoKbpsPerDir</code></td><td><code>1000</code> kbps/chiều</td><td>1 Mbps mỗi chiều &rarr; <code>2000 kbps</code> tổng egress hai chiều (~15 MB/phút) &rarr; <code>225 GB</code>/tháng.</td></tr>
<tr><td><code>managedPricePerGb</code></td><td><code>&#36;0,4/GB</code></td><td><strong>Cận thấp</strong> của khoảng <code>&#36;0,4–1,5/GB</code> (Bài 7.4) &rarr; ra <code>&#36;90/tháng</code>; ở cận cao <code>&#36;1,5/GB</code>, cùng 225 GB sẽ tốn <code>&#36;337,50/tháng</code> — hãy thay bằng đơn giá nhà cung cấp của bạn.</td></tr>
<tr><td><code>coturnMaxBpsBytesPerSec</code></td><td><code>128.000</code> byte/giây</td><td>Khớp cấu hình <code>max-bps=128000</code> của <code>coturn/turnserver.conf</code> (&rarr; <code>1.024 Mbps</code> mỗi phiên mỗi chiều).</td></tr>
</tbody>
</table>
<pre><code class="language-bash">node chay/io-lab-7/khoi-dau/kiem-thu.mjs 5</code></pre>
<p><strong>Output mong đợi (chép từ <code>chay/io-lab-7/giai/task5-turn-nat.txt</code>):</strong></p>
<div class="out">--- NHIEM VU 5 (Bai 7.4): TURN HMAC-SHA1, NAT Path &amp; Chi phi Relay ---
5a turn-hmac: httpValid=true ttlSec=600 expired=401 wrongSecret=401 badFmt=invalid-format msTrap=expiry-in-milliseconds-or-too-far noSecretSafe=true
5b nat-path: full+restr=p2p-srflx sym+port(turn)=relay sym+sym(noTurn)=failed port+port=p2p-srflx
5c turn-cost: turnMin=15000 egressKbps=2000 egressGB=225 usd=90 maxBpsMbps=1.024
=&gt; KET QUA NHIEM VU 5: PASS</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs 5</code> thoát mã <code>0</code> với <code>httpValid=true ttlSec=600</code>, <code>noSecretSafe=true</code>, đường đi NAT chuẩn xác, <code>egressGB=225 usd=90</code> và <code>maxBpsMbps=1.024</code>.</p>

<h4>Nhiệm vụ 6 — Toán học Mesh vs SFU &amp; mặt phẳng điều khiển <code>/sfu</code> trên Socket.IO (Bài 7.5)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/socket-io/learn?lessonSlug=io-7-5-sfu">Bài 7.5</a> đo thật trên <code>mediasoup</code> rằng khi lên gọi nhóm, tầng media phải chuyển từ Mesh sang SFU để giữ upload mỗi người ở mức <code>O(1)</code> và đẩy phần nhân bản <code>N*(N-1)</code> chiều ra lên máy chủ — nhưng <strong>Socket.IO vẫn giữ nguyên vai trò mặt phẳng điều khiển (control plane)</strong> để vào phòng, trao đổi thông số transport, báo luồng mới và dọn tài nguyên khi rời phòng.</p>
<div class="callout ok"><p><strong>Giải nghĩa nhanh thuật ngữ SFU &amp; phạm vi giả lập (đọc trước khi viết):</strong></p>
<ul>
<li><strong>Router &amp; <code>routerRtpCapabilities</code>:</strong> Bộ định tuyến media theo từng phòng của SFU và danh sách codec âm thanh/hình ảnh mà router hỗ trợ để client thương lượng tương thích lúc mới vào phòng.</li>
<li><strong>Transport:</strong> Đường nối media hai chiều giữa client&harr;SFU — mỗi người dùng thường mở 1 transport <code>send</code> (gửi lên SFU) và 1 transport <code>recv</code> (nhận từ SFU về).</li>
<li><strong>Producer / Consumer:</strong> <code>producer</code> là luồng media client gửi lên SFU; <code>consumer</code> là bản sao luồng mà SFU chuyển tiếp xuống một người xem khác.</li>
<li><strong><code>paused: true</code> khi <code>sfu:consume</code>:</strong> Consumer luôn được tạo ở trạng thái tạm dừng để SFU không xả gói RTP trước khi trình duyệt người xem gắn xong luồng và gọi <code>sfu:resume</code>.</li>
<li><strong>Phạm vi giả lập trong lab:</strong> Trong bài thuần Node này, các <code>transport</code>, <code>producer</code>, <code>consumer</code> là đối tượng giả lập lưu trong <code>Map</code> bộ nhớ phía sau namespace Socket.IO <code>/sfu</code> thật (không chạy <code>mediasoup</code> C++ thật hay <code>coturn</code> thật); mọi số đo RTP/SFU thực tế trích trong bài đều lấy từ Bài 7.1–7.5.</li>
</ul>
</div>
<p><strong>Việc phải làm:</strong> Hoàn thiện Nhiệm vụ 6 trong <code>chay/io-lab-7/khoi-dau/call-signaling.mjs</code>, sau đó chạy riêng Nhiệm vụ 6 và chạy nghiệm thu toàn bộ bài lab:</p>
<ol>
<li><strong><code>calculateGroupCallTopology(n, streamMbps)</code> (TODO 6a):</strong> Sửa số kết nối song công riêng biệt của Mesh (giữ nguyên số luồng một chiều), sửa tổng băng thông chiều ra của máy chủ SFU tới tất cả các peer còn lại trong phòng, và trả khuyến nghị kiến trúc tương ứng theo <code>N</code> (<code>'mesh'</code> khi <code>n &lt;= 2</code>, <code>'mesh-borderline'</code> khi <code>n === 3</code>, <code>'sfu'</code> khi <code>n &gt;= 4</code>).</li>
<li><strong><code>registerSfuControlPlane(nsp)</code> (TODO 6b):</strong>
  <ul>
  <li>Ở <code>sfu:join</code>: trả về <code>routerRtpCapabilities</code> cùng danh sách toàn bộ producer đang hoạt động của các socket <em>khác</em> trong cùng phòng qua <code>existingProducers</code>.</li>
  <li>Ở <code>sfu:produce</code>: lưu producer mới, trả ack <code>{ ok: true, producerId }</code> và thông báo <code>sfu:new-producer</code> (<code>{ producerId, kind, ownerLabel }</code>) tới mọi người <em>khác</em> trong phòng (tuyệt đối không dội ngược về chính người phát).</li>
  <li>Ở <code>disconnect</code>: xoá sạch mọi transport, consumer và producer thuộc socket rời phòng để thống kê về 0 rò rỉ, đồng thời phát <code>sfu:producer-closed</code> (<code>{ producerId, ownerLabel }</code>) cho các peer còn lại ứng với từng producer bị đóng.</li>
  </ul>
</li>
</ol>
<pre><code class="language-bash">node chay/io-lab-7/khoi-dau/kiem-thu.mjs 6
node chay/io-lab-7/khoi-dau/kiem-thu.mjs all</code></pre>
<p><strong>Output mong đợi cho Nhiệm vụ 6 (chép từ <code>chay/io-lab-7/giai/task6-sfu-group.txt</code>):</strong></p>
<div class="out">--- NHIEM VU 6 (Bai 7.5): Mesh vs SFU Math &amp; SFU Control Plane ---
6a topology-n5: meshConn=10 meshUp=6Mbps sfuUp=1.5Mbps sfuSrvIn=7.5Mbps sfuSrvOut=30Mbps rec=[mesh,mesh-borderline,sfu]
6b sfu-control: joinExisting=[0,1,2,3] newNotifs=[3,2,1,0] selfNotif=false closedC=3/3 afterCProducers=3 finalLeaks=T0/P0/C0
=&gt; KET QUA NHIEM VU 6: PASS</div>
<p><strong>Output nghiệm thu toàn bộ bài lab (chép từ <code>chay/io-lab-7/giai/task-all-nghiem-thu.txt</code>):</strong></p>
<div class="out">=== NGHIEM THU LAB 7 (LabFlow Live Desk — Sprint 7) ===
--- NHIEM VU 3 (Bai 7.2): SDP/ICE Relay nguyen ven &amp; Trickle ICE ---
3a sdp-relay: sentSha256=7c9d7e2b341e recvSha256=7c9d7e2b341e unchanged=true
3b inspect-sdp: media=[audio,video] audio=[opus,PCMU] video=[VP8,VP9,H264,AV1] lines=25
3c inspect-ice: types=[host,srflx,relay] ips=[192.168.1.42,203.0.113.10,198.51.100.20]
3d trickle-queue: earlyStatus=buffered flushed=3 applied=4 dropped=0 order=[ice-1-host,ice-2-srflx,ice-3-relay,ice-4-late]
=&gt; KET QUA NHIEM VU 3: PASS
--- NHIEM VU 4 (Bai 7.3): Room Semantics, Busy, Timeout, Multi-tab &amp; Ghost Call ---
4a thread-auth: code=FORBIDDEN_THREAD
4b offline-check: reason=offline
4c ring-timeout: anReason=no-answer binhReason=no-answer leakedCalls=0
4d multitab-busy: bothTabsRang=true tab2NotifiedElsewhere=true busyPeer=peer busySelf=self tab2IgnoredOnEnd=true
4e ghost-cleanup: anEndReason=peer-disconnected remainingCalls=0
=&gt; KET QUA NHIEM VU 4: PASS
--- NHIEM VU 5 (Bai 7.4): TURN HMAC-SHA1, NAT Path &amp; Chi phi Relay ---
5a turn-hmac: httpValid=true ttlSec=600 expired=401 wrongSecret=401 badFmt=invalid-format msTrap=expiry-in-milliseconds-or-too-far noSecretSafe=true
5b nat-path: full+restr=p2p-srflx sym+port(turn)=relay sym+sym(noTurn)=failed port+port=p2p-srflx
5c turn-cost: turnMin=15000 egressKbps=2000 egressGB=225 usd=90 maxBpsMbps=1.024
=&gt; KET QUA NHIEM VU 5: PASS
--- NHIEM VU 6 (Bai 7.5): Mesh vs SFU Math &amp; SFU Control Plane ---
6a topology-n5: meshConn=10 meshUp=6Mbps sfuUp=1.5Mbps sfuSrvIn=7.5Mbps sfuSrvOut=30Mbps rec=[mesh,mesh-borderline,sfu]
6b sfu-control: joinExisting=[0,1,2,3] newNotifs=[3,2,1,0] selfNotif=false closedC=3/3 afterCProducers=3 finalLeaks=T0/P0/C0
=&gt; KET QUA NHIEM VU 6: PASS
=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Đạt khi:</strong> <code>kiem-thu.mjs all</code> in <code>4/4 nhiem vu PASS</code> với mã thoát <code>0</code> và <code>finalLeaks=T0/P0/C0</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa chuỗi SDP ở server (SDP munging) để "ép H.264".</strong> Cắt bớt mã payload trên dòng <code>m=video</code> nghe có vẻ nhanh gọn nhưng làm vỡ bộ đọc SDP Unified Plan ở trình duyệt hiện đại (đo thật ở Bài 7.2: nổ <code>OperationError: Failed to parse SessionDescription</code>, còn người dùng chỉ thấy "cuộc gọi bị từ chối"). Giữ server báo hiệu ngốc hoàn toàn; nếu thật sự cần ưu tiên codec, gọi <code>RTCRtpTransceiver.setCodecPreferences()</code> phía trình duyệt.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Truyền <code>Date.now()</code> (mili giây) hoặc mật khẩu tĩnh cho TURN.</strong> Cơ chế <code>use-auth-secret</code> của coturn đòi <code>&lt;giâyUnix&gt;:&lt;userId&gt;</code>. Truyền <code>&#36;{userId}-&#36;{Date.now()}</code> ăn ngay lỗi <code>401 Unauthorized</code>; tệ hơn, truyền <code>Date.now() + 600_000</code> (mili giây) lại được coturn chấp nhận âm thầm vì nó đọc con số 13 chữ số kia là <em>giây</em> — cấp ra một khoá sống tận năm ~58.838! Luôn dùng <code>Math.floor(nowMs / 1000) + 600</code> và lùi về chỉ-STUN khi thiếu <code>TURN_SECRET</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng Socket.IO làm máy chủ media hoặc tự viết SFU từ đầu.</strong> Đẩy mẩu <code>MediaRecorder</code> qua Socket.IO biến kênh báo hiệu 3,3 KB thành hơn 10 MB băng thông TCP nhân bản mỗi 2 giây (gấp 1.764 lần ở 5 người xem) kèm nghẽn đầu hàng (head-of-line blocking) khi rớt gói. Còn tự viết SFU đòi hỏi cài RTP, RTCP, DTLS-SRTP, điều khiển nghẽn và đóng gói từng codec (riêng worker C++ của <code>mediasoup</code> đã 116.784 dòng). Giữ Socket.IO thuần cho báo hiệu và dùng <code>mediasoup</code>, LiveKit, Janus hoặc dịch vụ quản lý cho media nhóm.</p></div>

<ul>
<li><strong>Chỉ kiểm "user còn socket nào không" lúc <code>disconnect</code>:</strong> <em>Triệu chứng:</em> Tab 1 đang gọi thì sập trong khi Tab 2 vẫn mở, nhưng người bên kia không bao giờ nhận <code>call:end</code> (cuộc gọi ma, Nhiệm vụ 4e). <em>Nguyên nhân:</em> <code>io.sockets.adapter.rooms.get('user:' + id).size</code> vẫn bằng <code>1</code> vì còn Tab 2. <em>Cách sửa:</em> Theo dõi cuộc gọi bằng <code>callId</code> + hai <code>userId</code> <em>kèm</em> <code>callerSocketId</code> / <code>calleeSocketId</code> đang giữ kết nối WebRTC; kết thúc ngay khi socket sở hữu ngắt kết nối, và bỏ qua khi tab nhàn rỗi đóng.</li>
<li><strong>Quên huỷ bộ hẹn giờ đổ chuông khi <code>call:answer</code> hoặc <code>call:end</code>:</strong> <em>Triệu chứng:</em> Cuộc gọi đã bắt máy vẫn tự rớt đúng giây thứ 45, hoặc tiến trình Node treo không chịu thoát. <em>Nguyên nhân:</em> <code>setTimeout</code> vẫn tiếp tục chạy sau khi cuộc gọi chuyển sang <code>'active'</code>. <em>Cách sửa:</em> Luôn gọi <code>clearTimeout(call.timer)</code> trong cả <code>call:answer</code> lẫn <code>endCall()</code>, và kiểm lại <code>status === 'ringing'</code> bên trong callback hẹn giờ.</li>
<li><strong>Phát <code>sfu:new-producer</code> bằng <code>nsp.to(roomId).emit(...)</code> thay vì <code>socket.to(roomId).emit(...)</code>:</strong> <em>Triệu chứng:</em> Peer tự nhận thông báo về chính luồng webcam của mình (tạo vòng dội) và <code>selfNotif=true</code> làm trượt Nhiệm vụ 6b. <em>Nguyên nhân:</em> <code>nsp.to(roomId)</code> phát luôn cho chính người gửi. <em>Cách sửa:</em> Luôn dùng <code>socket.to(meta.roomId).emit(...)</code> cho <code>sfu:new-producer</code> và <code>sfu:producer-closed</code>.</li>
<li><strong>Nhầm đơn vị <code>max-bps</code> của coturn giữa byte/giây và bit/giây:</strong> <em>Triệu chứng:</em> Đặt <code>max-bps=16000</code> vì tưởng là 128 kbps sẽ bóp nghẹt luồng video làm khung hình rớt về 0 khung/giây trong khoảng 25 giây đầu, sau đó chỉ còn ~16–21 khung/s ở 320&times;180 (đã đo ở Bài 7.4). <em>Nguyên nhân:</em> Trong coturn, <code>max-bps</code> tính bằng <em>byte mỗi giây</em>, mỗi phiên, mỗi chiều (<code>128000</code> byte/giây = <code>1.024 Mbps</code>). <em>Cách sửa:</em> Luôn nhân <code>8</code> trước khi chia <code>1_000_000</code> để đổi ra Mbps.</li>
</ul>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Hướng nghĩ (Nhiệm vụ 2–6)</summary>
<ul>
<li><strong>Nhiệm vụ 2:</strong> Mọi gói Socket.IO (cả chuỗi JSON lẫn <code>Buffer</code> nhị phân) đều đi bên trong packet kiểu <code>'message'</code> của Engine.IO. Hai sự kiện nào trên kết nối Engine.IO thô tương ứng với gói đi vào và gói tạo ra đi ra?</li>
<li><strong>Nhiệm vụ 3:</strong> Xem server báo hiệu như người đưa thư niêm phong: chuỗi SDP gửi đi phải trùng khít từng byte khi tới nơi. Với Trickle ICE, tự hỏi điều gì xảy ra nếu <code>call:ice</code> tới trước khi <code>setRemoteDescription()</code> chạy xong — cần cấu trúc gì để không đánh rơi ứng viên sớm?</li>
<li><strong>Nhiệm vụ 4:</strong> Tách bạch <em>ai tham gia cuộc gọi</em> (<code>userId</code> + <code>callId</code>) với <em>tab trình duyệt nào đang nắm kết nối WebRTC</em> (<code>callerSocketId</code> / <code>calleeSocketId</code>).</li>
<li><strong>Nhiệm vụ 5:</strong> Tự kiểm bốn câu hỏi: (a) coturn đọc mốc hết hạn theo đơn vị giây hay mili giây? (b) API nên trả gì khi thiếu <code>TURN_SECRET</code>? (c) một cuộc gọi đi qua TURN đẩy băng thông ra theo mấy chiều? (d) <code>max-bps</code> của coturn tính bằng byte/giây hay bit/giây?</li>
<li><strong>Nhiệm vụ 6:</strong> Đếm số cạnh vô hướng của đồ thị đủ <code>N</code> đỉnh cho số kết nối Mesh. Với SFU, tự hỏi mỗi luồng trong <code>N</code> luồng gửi lên sẽ được chuyển tiếp tới bao nhiêu người còn lại, và những mục nào trong <code>Map</code> thuộc về socket vừa rời phòng.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Công thức, mẫu mã cụ thể &amp; các ca biên dễ sót</summary>
<ul>
<li><strong>Regex Nhiệm vụ 3b/3c:</strong> Đánh dấu <code>currentSection</code> mỗi khi gặp dòng bắt đầu bằng <code>m=audio</code> hoặc <code>m=video</code>, rồi rút codec bằng <code>line.match(/^a=rtpmap:&#92;d+&#92;s+([^/&#92;s]+)/)</code>. Với ứng viên ICE, dùng <code>/^candidate:&#92;S+&#92;s+&#92;d+&#92;s+(udp|tcp)&#92;s+(&#92;d+)&#92;s+(&#92;S+)&#92;s+(&#92;d+)&#92;s+typ&#92;s+(&#92;S+)/i</code>.</li>
<li><strong>Thứ tự chốt chặn trong <code>call:offer</code> (Nhiệm vụ 4):</strong> Kiểm lần lượt (1) <code>socket.rooms.has(&#96;thread:&#36;{threadId}&#96;)</code> &rarr; <code>call:error</code>, (2) <code>state.userToCall.has(user.id)</code> &rarr; <code>call:busy</code> (<code>self</code>), (3) <code>state.userToCall.has(toUserId)</code> &rarr; <code>call:busy</code> (<code>peer</code>), (4) <code>io.sockets.adapter.rooms.get(&#96;user:&#36;{toUserId}&#96;)?.size</code> &rarr; <code>call:end</code> (<code>offline</code>). Qua đủ 4 chốt mới sinh <code>callId</code> và bật <code>setTimeout</code>.</li>
<li><strong>Luật đa tab Nhiệm vụ 4d/4e:</strong> Trong <code>call:answer</code>, bắn <code>socket.to(&#96;user:&#36;{user.id}&#96;).emit('call:answered-elsewhere', { callId })</code>. Trong <code>call:end</code>, phớt lờ nếu <code>call.status === 'active'</code> mà <code>socket.id</code> không khớp <code>callerSocketId</code> lẫn <code>calleeSocketId</code>. Trong <code>disconnect</code>, tách riêng nhánh <code>'active'</code> và <code>'ringing'</code>!</li>
<li><strong>Công thức Nhiệm vụ 5a/5b/5c:</strong> Chuẩn REST auth của coturn dùng <code>expirySec = Math.floor(nowMs / 1000) + ttlSec</code>, <code>username = "&#36;{expirySec}:&#36;{userId}"</code> và <code>credential = base64(HMAC-SHA1(secret, username))</code>. Theo mô hình cặp NAT đơn giản hoá của lab (5b), 3 cặp có thứ tự bắt buộc đi relay là <code>('symmetric','symmetric')</code>, <code>('symmetric','port-restricted')</code> và <code>('port-restricted','symmetric')</code> (các cặp còn lại trả <code>'p2p-srflx'</code>). Về chi phí (5c): <code>totalEgressKbps = 2 &times; videoKbpsPerDir</code>, <code>totalEgressGb = (turnMinutes &times; ((totalEgressKbps &times; 1000) / 8) &times; 60) / 1e9</code> và <code>coturnMaxMbpsPerSessionDir = (coturnMaxBpsBytesPerSec &times; 8) / 1_000_000</code>.</li>
<li><strong>Công thức &amp; dọn tài nguyên Nhiệm vụ 6a/6b:</strong> Số kết nối Mesh riêng biệt = <code>N*(N-1)/2</code>; băng thông chiều ra SFU = <code>N*(N-1)*streamMbps</code>. Khi <code>disconnect</code> trong <code>/sfu</code>, duyệt <code>transports</code>, <code>consumers</code>, <code>producers</code>, xoá mọi mục có <code>ownerSocketId === socket.id</code>, và với mỗi producer bị xoá hãy bắn <code>socket.to(meta.roomId).emit('sfu:producer-closed', { producerId: id, ownerLabel: p.ownerLabel })</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Đoạn mã gần lời giải cho hai chỗ dễ nhầm nhất</summary>
<p><strong>Handler <code>disconnect</code> của Nhiệm vụ 4 (vá cả <code>haitab.mjs</code> lẫn <code>sap.mjs</code>):</strong></p>
<pre><code class="language-javascript">socket.on('disconnect', () =&gt; {
  const callId = state.userToCall.get(user.id);
  if (!callId) return;
  const call = state.calls.get(callId);
  if (!call) return;

  if (call.status === 'active') {
    if (socket.id === call.callerSocketId || socket.id === call.calleeSocketId) {
      endCall(call, 'peer-disconnected');
    }
    return;
  }
  if (socket.id === call.callerSocketId) {
    endCall(call, 'peer-disconnected');
    return;
  }
  if (user.id === call.calleeId) {
    const remaining = io.sockets.adapter.rooms.get(&#96;user:&#36;{call.calleeId}&#96;);
    if (!remaining || remaining.size === 0) endCall(call, 'peer-disconnected');
  }
});</code></pre>
<p><strong>Hàm ký khoá TURN của Nhiệm vụ 5a (chuẩn coturn <code>use-auth-secret</code>):</strong></p>
<pre><code class="language-javascript">const iceServers = [];
if (stunUrl) iceServers.push({ urls: stunUrl });
if (!secret) return { iceServers, turn: false };
const expirySec = Math.floor(nowMs / 1000) + ttlSec;
const username = &#96;&#36;{expirySec}:&#36;{userId}&#96;;
const credential = crypto.createHmac('sha1', secret).update(username).digest('base64');
iceServers.push({ urls: turnUrl, username, credential });
return { iceServers, turn: true, expiresAtSec: expirySec };</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Chẩn đoán mã khởi đầu &amp; xác định nguyên nhân gốc</td><td>1</td><td>Chạy <code>kiem-thu.mjs diagnose</code> (<code>0/4 PASS</code>) và trả lời đúng cả 3 câu hỏi chẩn đoán trước khi sửa mã.</td></tr>
<tr><td>Nhiệm vụ 2 — Đo thật báo hiệu vs bẫy stream media qua Socket.IO</td><td>1.5</td><td><code>do-bao-hieu-vs-media.mjs</code> khớp nguyên văn <code>giai/task2-do-bao-hieu-vs-media.txt</code> với <code>diff -u</code> thoát mã <code>0</code> (28 khung vs 588x/1764x).</td></tr>
<tr><td>Nhiệm vụ 3 — Relay SDP/ICE nguyên vẹn, đọc chỉ-xem &amp; hàng đợi Trickle ICE</td><td>2</td><td><code>kiem-thu.mjs 3</code> báo <code>PASS</code>: khớp SHA-256, đọc đủ 25 dòng SDP, phân loại đủ 3 kiểu ICE, đệm &amp; xả FIFO 3 ứng viên sớm (<code>dropped=0</code>).</td></tr>
<tr><td>Nhiệm vụ 4 — Ngữ nghĩa phòng gọi, hẹn giờ chuông, đa tab &amp; dọn cuộc gọi ma</td><td>2</td><td><code>kiem-thu.mjs 4</code> báo <code>PASS</code>: <code>FORBIDDEN_THREAD</code>, <code>offline</code> tức thì, <code>no-answer</code> với <code>0</code> rò rỉ, bỏ qua <code>call:end</code> của Tab 2, Tab 1 sập bắn <code>peer-disconnected</code>.</td></tr>
<tr><td>Nhiệm vụ 5 — Xoay khoá TURN HMAC-SHA1, đường đi NAT &amp; tính chi phí</td><td>1.5</td><td><code>kiem-thu.mjs 5</code> báo <code>PASS</code>: HTTP <code>/api/ice-servers</code> hợp lệ 600 s, lùi chỉ-STUN khi thiếu secret, Symmetric NAT đúng relay/fail, <code>225 GB / &#36;90 / 1.024 Mbps</code>.</td></tr>
<tr><td>Nhiệm vụ 6 — Toán học Mesh vs SFU &amp; mặt phẳng điều khiển <code>/sfu</code></td><td>2</td><td><code>kiem-thu.mjs 6</code> và <code>kiem-thu.mjs all</code> in <code>4/4 nhiem vu PASS</code> với <code>sfuSrvOut=30Mbps</code>, <code>selfNotif=false</code>, <code>closedC=3/3</code> và <code>finalLeaks=T0/P0/C0</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mọi script chỉ dùng cổng <code>19170–19174</code> và tự đóng sạch, không cần trình duyệt, Redis hay Docker.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Tệp lời giải đầy đủ đã chạy kiểm thử nằm tại <code>chay/io-lab-7/giai/do-bao-hieu-vs-media.mjs</code> và <code>chay/io-lab-7/giai/call-signaling.mjs</code>. Dưới đây là các phần cốt lõi đã hoàn thiện:</p>
<p><strong>1. Bộ đếm byte engine.io và nhánh relay media của Nhiệm vụ 2 (<code>chay/io-lab-7/giai/do-bao-hieu-vs-media.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Lời giải 2a: đếm mọi khung message (chữ và nhị phân) đi qua engine.io trên server
io.engine.on('connection', (raw) =&gt; {
  raw.on('packet', (p) =&gt; {
    if (p.type === 'message') {
      wire.inFrames++;
      wire.inBytes += packetBytes(p.data);
    }
  });
  raw.on('packetCreate', (p) =&gt; {
    if (p.type === 'message') {
      wire.outFrames++;
      wire.outBytes += packetBytes(p.data);
    }
  });
});

// Lời giải 2b: chuyển tiếp mẩu media tới mọi người xem trong roomId (đo cái bẫy)
socket.on('media:chunk', ({ roomId, seq, buf }, ack) =&gt; {
  socket.to(roomId).emit('media:chunk', { seq, buf });
  if (typeof ack === 'function') ack({ ok: true });
});</code></pre>
<p><strong>2. Module báo hiệu hoàn chỉnh cho Nhiệm vụ 3–6 (<code>chay/io-lab-7/giai/call-signaling.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Nhiệm vụ 3 (Bài 7.2)
export function createSdpRelayMiddleware() {
  return (_packet, next) =&gt; { next(); };
}

export function inspectSdp(sdpText) {
  const raw = String(sdpText ?? '');
  const lines = raw.split(/&#92;r?&#92;n/).filter((l) =&gt; l.length &gt; 0);
  const media = [], audioCodecs = [], videoCodecs = [];
  let currentSection = null, hasIceUfrag = false, hasFingerprint = false;
  for (const line of lines) {
    if (line.startsWith('m=')) {
      const kind = line.slice(2).split(' ')[0];
      currentSection = kind;
      if (!media.includes(kind)) media.push(kind);
    } else if (line.startsWith('a=rtpmap:')) {
      const m = line.match(/^a=rtpmap:&#92;d+&#92;s+([^/&#92;s]+)/);
      if (m) {
        if (currentSection === 'audio' &amp;&amp; !audioCodecs.includes(m[1])) audioCodecs.push(m[1]);
        if (currentSection === 'video' &amp;&amp; !videoCodecs.includes(m[1])) videoCodecs.push(m[1]);
      }
    } else if (line.startsWith('a=ice-ufrag:')) hasIceUfrag = true;
    else if (line.startsWith('a=fingerprint:')) hasFingerprint = true;
  }
  return { media, audioCodecs, videoCodecs, hasIceUfrag, hasFingerprint, bytes: Buffer.byteLength(raw, 'utf8'), lines: lines.length };
}

export function classifyIceCandidate(candidateLine) {
  const m = String(candidateLine ?? '').match(/^candidate:&#92;S+&#92;s+&#92;d+&#92;s+(udp|tcp)&#92;s+(&#92;d+)&#92;s+(&#92;S+)&#92;s+(&#92;d+)&#92;s+typ&#92;s+(&#92;S+)/i);
  if (!m) return { type: 'unknown', protocol: 'unknown', ip: null, port: null, priority: null };
  return { protocol: m[1].toLowerCase(), priority: Number(m[2]), ip: m[3], port: Number(m[4]), type: m[5].toLowerCase() };
}

export function createIceCandidateQueue(applyCandidateFn) {
  let ready = false, appliedCount = 0;
  const pending = [], droppedCount = 0;
  return {
    push(candidate) {
      if (!candidate) return 'end';
      if (!ready) { pending.push(candidate); return 'buffered'; }
      applyCandidateFn(candidate); appliedCount++; return 'applied';
    },
    markRemoteDescriptionReady() {
      ready = true;
      let flushed = 0;
      while (pending.length &gt; 0) { applyCandidateFn(pending.shift()); appliedCount++; flushed++; }
      return flushed;
    },
    stats() { return { ready, bufferedCount: pending.length, appliedCount, droppedCount }; },
  };
}

// Nhiệm vụ 4 (Bài 7.3) — các handler cốt lõi trong registerCallSignaling
socket.on('call:offer', ({ threadId, toUserId, sdp, withVideo = true }) =&gt; {
  if (!socket.rooms.has(&#96;thread:&#36;{threadId}&#96;)) { socket.emit('call:error', { code: 'FORBIDDEN_THREAD', threadId }); return; }
  if (state.userToCall.has(user.id)) { socket.emit('call:busy', { threadId, who: 'self' }); return; }
  if (state.userToCall.has(toUserId)) { socket.emit('call:busy', { threadId, who: 'peer' }); return; }
  const targetRoom = io.sockets.adapter.rooms.get(&#96;user:&#36;{toUserId}&#96;);
  if (!targetRoom || targetRoom.size === 0) { socket.emit('call:end', { callId: null, threadId, reason: 'offline' }); return; }
  const callId = crypto.randomUUID();
  const call = { callId, threadId, callerId: user.id, calleeId: toUserId, callerSocketId: socket.id, calleeSocketId: null, status: 'ringing', timer: null };
  call.timer = setTimeout(() =&gt; { if (state.calls.get(callId)?.status === 'ringing') endCall(call, 'no-answer'); }, ringTimeoutMs);
  if (typeof call.timer.unref === 'function') call.timer.unref();
  state.calls.set(callId, call); state.userToCall.set(user.id, callId); state.userToCall.set(toUserId, callId);
  socket.emit('call:ringing', { callId, threadId, toUserId });
  io.to(&#96;user:&#36;{toUserId}&#96;).emit('call:incoming', { callId, threadId, fromUserId: user.id, fromName: user.name, sdp, withVideo: Boolean(withVideo) });
});

socket.on('call:answer', ({ callId, sdp }) =&gt; {
  const call = state.calls.get(callId);
  if (!call || call.calleeId !== user.id || call.status !== 'ringing') return;
  if (call.timer) { clearTimeout(call.timer); call.timer = null; }
  call.status = 'active'; call.calleeSocketId = socket.id;
  io.to(&#96;user:&#36;{call.callerId}&#96;).emit('call:answered', { callId, sdp });
  socket.to(&#96;user:&#36;{user.id}&#96;).emit('call:answered-elsewhere', { callId });
});

socket.on('call:end', ({ callId }) =&gt; {
  const call = state.calls.get(callId);
  if (!call || (call.callerId !== user.id &amp;&amp; call.calleeId !== user.id)) return;
  if (call.status === 'active' &amp;&amp; socket.id !== call.callerSocketId &amp;&amp; socket.id !== call.calleeSocketId) return;
  endCall(call, 'hangup');
});

socket.on('disconnect', () =&gt; {
  const callId = state.userToCall.get(user.id);
  if (!callId) return;
  const call = state.calls.get(callId);
  if (!call) return;
  if (call.status === 'active') {
    if (socket.id === call.callerSocketId || socket.id === call.calleeSocketId) endCall(call, 'peer-disconnected');
    return;
  }
  if (socket.id === call.callerSocketId) { endCall(call, 'peer-disconnected'); return; }
  if (user.id === call.calleeId) {
    const remaining = io.sockets.adapter.rooms.get(&#96;user:&#36;{call.calleeId}&#96;);
    if (!remaining || remaining.size === 0) endCall(call, 'peer-disconnected');
  }
});

// Nhiệm vụ 5 (Bài 7.4)
export function generateTurnCredentials({ userId, secret, turnUrl = 'turn:turn.labflow.local:3478?transport=udp', stunUrl = 'stun:stun.l.google.com:19302', ttlSec = 600, nowMs = Date.now() }) {
  const iceServers = [];
  if (stunUrl) iceServers.push({ urls: stunUrl });
  if (!secret) return { iceServers, turn: false };
  const expirySec = Math.floor(nowMs / 1000) + ttlSec;
  const username = &#96;&#36;{expirySec}:&#36;{userId}&#96;;
  const credential = crypto.createHmac('sha1', secret).update(username).digest('base64');
  iceServers.push({ urls: turnUrl, username, credential });
  return { iceServers, turn: true, expiresAtSec: expirySec };
}

export function selectIcePath(callerNat, calleeNat, hasTurn) {
  const needsRelay = (callerNat === 'symmetric' &amp;&amp; calleeNat === 'symmetric')
    || (callerNat === 'symmetric' &amp;&amp; calleeNat === 'port-restricted')
    || (callerNat === 'port-restricted' &amp;&amp; calleeNat === 'symmetric');
  if (!needsRelay) return 'p2p-srflx';
  return hasTurn ? 'relay' : 'failed';
}

export function estimateTurnCost({ monthlyCallMinutes, turnFallbackRate = 0.15, videoKbpsPerDir = 1000, managedPricePerGb = 0.4, coturnMaxBpsBytesPerSec = 128_000 }) {
  const turnMinutes = Number((monthlyCallMinutes * turnFallbackRate).toFixed(2));
  const totalEgressKbps = videoKbpsPerDir * 2;
  const bytesPerMinute = ((totalEgressKbps * 1000) / 8) * 60;
  const totalEgressGb = Number(((turnMinutes * bytesPerMinute) / 1e9).toFixed(2));
  const managedMonthlyUsd = Number((totalEgressGb * managedPricePerGb).toFixed(2));
  const coturnMaxMbpsPerSessionDir = Number(((coturnMaxBpsBytesPerSec * 8) / 1_000_000).toFixed(3));
  return { turnMinutes, totalEgressKbps, totalEgressGb, managedMonthlyUsd, coturnMaxMbpsPerSessionDir };
}

// Nhiệm vụ 6 (Bài 7.5)
export function calculateGroupCallTopology(n, streamMbps = 1.5) {
  const round2 = (x) =&gt; Number(x.toFixed(2));
  return {
    n,
    mesh: {
      peerConnectionsPerPeer: n - 1,
      totalRoomConnections: (n * (n - 1)) / 2,
      totalUnidirectionalStreams: n * (n - 1),
      uploadMbpsPerPeer: round2((n - 1) * streamMbps),
      downloadMbpsPerPeer: round2((n - 1) * streamMbps),
    },
    sfu: {
      uploadMbpsPerPeer: round2(streamMbps),
      downloadMbpsPerPeer: round2((n - 1) * streamMbps),
      serverInboundMbps: round2(n * streamMbps),
      serverOutboundMbps: round2(n * (n - 1) * streamMbps),
    },
    recommendation: n &lt;= 2 ? 'mesh' : n === 3 ? 'mesh-borderline' : 'sfu',
  };
}

export function registerSfuControlPlane(nsp) {
  const transports = new Map(), producers = new Map(), consumers = new Map();
  let idSeq = 0;
  nsp.on('connection', (socket) =&gt; {
    socket.on('sfu:join', ({ roomId, peerLabel }, ack) =&gt; {
      socket.join(roomId);
      socket.data.sfu = { roomId, peerLabel };
      const existingProducers = [];
      for (const p of producers.values()) {
        if (p.roomId === roomId &amp;&amp; p.ownerSocketId !== socket.id) {
          existingProducers.push({ producerId: p.id, kind: p.kind, ownerLabel: p.ownerLabel });
        }
      }
      if (typeof ack === 'function') ack({ routerRtpCapabilities: { codecs: ['audio/opus', 'video/VP8'] }, existingProducers });
    });
    socket.on('sfu:produce', ({ transportId, kind }, ack) =&gt; {
      const t = transports.get(transportId), meta = socket.data.sfu;
      if (!t || t.ownerSocketId !== socket.id || !meta) { if (typeof ack === 'function') ack({ ok: false, error: 'invalid-transport' }); return; }
      const id = &#96;prod-&#36;{++idSeq}&#96;;
      producers.set(id, { id, kind, ownerSocketId: socket.id, ownerLabel: meta.peerLabel, roomId: meta.roomId });
      if (typeof ack === 'function') ack({ ok: true, producerId: id });
      socket.to(meta.roomId).emit('sfu:new-producer', { producerId: id, kind, ownerLabel: meta.peerLabel });
    });
    socket.on('disconnect', () =&gt; {
      const meta = socket.data.sfu;
      for (const [id, t] of transports) if (t.ownerSocketId === socket.id) transports.delete(id);
      for (const [id, c] of consumers) if (c.ownerSocketId === socket.id) consumers.delete(id);
      for (const [id, p] of producers) {
        if (p.ownerSocketId === socket.id) {
          producers.delete(id);
          if (meta?.roomId) socket.to(meta.roomId).emit('sfu:producer-closed', { producerId: id, ownerLabel: p.ownerLabel });
        }
      }
    });
  });
  return { getStats: () =&gt; ({ transports: transports.size, producers: producers.size, consumers: consumers.size }) };
}</code></pre>
<p><strong>Kết quả nghiệm thu đã chạy thật (chép từ <code>chay/io-lab-7/giai/task-all-nghiem-thu.txt</code>):</strong></p>
<div class="out">=== TONG KET NGHIEM THU: 4/4 nhiem vu PASS ===</div>
<p><strong>Vì sao từng quyết định thiết kế đều cần thiết:</strong> (1) Giữ Socket.IO thuần cho báo hiệu giúp tải máy chủ chỉ còn vài KB mỗi cuộc gọi thay vì hàng gigabit media TCP nhân bản; (2) chuyển tiếp SDP và ICE nguyên văn tránh vỡ bộ phân tích Unified Plan, còn hàng đợi ICE phía client triệt tiêu lỗi mất tiếng khi ứng viên đến trước <code>setRemoteDescription()</code>; (3) quản lý cuộc gọi theo bộ ba <code>callId</code> + hai <code>userId</code> + <code>socket.id</code> sở hữu vá gọn cả hai lỗi đa tab thật (<code>haitab.mjs</code> và <code>sap.mjs</code>); (4) ký khoá coturn theo giây Unix bằng HMAC-SHA1 và không lộ mật khẩu tĩnh chặn đồng thời lỗi <code>401</code> lẫn nguy cơ bị lợi dụng làm trạm trung chuyển chùa; và (5) dùng chính Socket.IO làm mặt phẳng điều khiển cho SFU giúp bạn nâng cấp từ gọi 1–1 lên gọi nhóm mà giữ trọn hệ thống xác thực, phòng và presence sẵn có.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Mở rộng bẫy stream media qua Socket.IO lên 10 người xem &amp; chạm trần <code>maxHttpBufferSize</code>:</strong> Nối tiếp <code>do-bao-hieu-vs-media.mjs</code> để đo thêm ca <code>10</code> người xem (vẫn 20 mẩu &times; 100 KB), rồi hạ <code>maxHttpBufferSize</code> xuống <code>50_000</code> (50 KB) và quan sát điều gì xảy ra với kết nối của người phát khi bắn mẩu 100 KB. <strong>Đạt khi:</strong> bạn in được hệ số nhân tổng lưu lượng ở 10 người xem (~<code>3.200x</code>, tự tính bằng <code>(serverIn + serverOut) / (serverIn + serverOut của kịch bản A)</code>) và thấy Socket.IO tự ngắt kết nối vượt trần ngay lập tức.</li>
<li><strong>Bắt lỗi sự cố "treo trạng thái <code>dang-goi</code>" từ Bài 7.4 &amp; gói <code>call:ice</code> đến trễ:</strong> Nhớ lại sự cố đo thật ở <code>cuocGoi.ts:98-104</code> của cuongthai.com (Bài 7.4): khi NAT chặt và thiếu TURN, <code>iceConnectionState</code> chỉ dừng ở <code>'disconnected'</code> trong khi <code>connectionState</code> chuyển sang <code>'failed'</code> sau ~15,6 s, khiến người gọi treo ở <code>'dang-goi'</code> hơn 68,5 s vì mã chỉ nghe <code>iceConnectionState === 'failed'</code>. Hãy tạo một đối tượng <code>RTCPeerConnection</code> giả lập trong Node bắn <code>iceConnectionState = 'disconnected'</code> rồi <code>connectionState = 'failed'</code>, viết hàm cầu nối nghe <em>cả hai</em> sự kiện (kèm bộ hẹn giờ dự phòng nếu kẹt ở <code>'disconnected'</code>) để phát <code>call:end</code> và báo lỗi sạch sẽ; đồng thời kiểm chứng gói <code>call:ice</code> đến sau <code>call:end</code> hoặc rơi vào tab nhàn rỗi thứ hai đều bị bỏ qua an toàn. <strong>Đạt khi:</strong> cuộc gọi giả lập thoát với lý do thất bại trong ngưỡng thời gian thay vì treo vĩnh viễn, còn gói <code>call:ice</code> trễ/sai tab không gây lỗi hay relay thừa.</li>
<li><strong>Kiểm thêm hai ca biên đa tab ở Nhiệm vụ 4:</strong> Viết một script nhỏ thử (a) Bình bấm từ chối trên Tab 1 (<code>call:reject</code>) và kiểm chứng cả An lẫn Tab 2 của Bình đều nhận <code>call:end</code> với <code>reason: 'rejected'</code>; và (b) khi đang đổ chuông, Bình đóng Tab 2 (vẫn giữ Tab 1) — kiểm chứng cuộc gọi tiếp tục đổ chuông cho tới khi Tab 1 bắt máy, còn đóng <em>cả hai</em> tab mới kết thúc cuộc gọi với <code>peer-disconnected</code>. <strong>Đạt khi:</strong> cả hai ca chạy xanh và kết thúc với <code>state.calls.size === 0</code>.</li>
<li><strong>Đo byte báo hiệu Socket.IO giữa Mesh và SFU khi <code>N = 2..6</code>:</strong> Viết script thuần Node chạy trên cổng <code>19175</code> so tổng byte <code>io.engine</code> khi <code>N</code> peer dựng Mesh toàn phần (mỗi cặp trao đổi offer + answer + 4 ứng viên ICE = <code>N*(N-1)/2</code> cặp) so với vào namespace <code>/sfu</code> của bạn (mỗi peer mở 2 transport, 1 producer và <code>N-1</code> consumer). <strong>Đạt khi:</strong> bảng đo của bạn xác nhận báo hiệu Mesh tăng bậc hai theo số cặp, còn tổng lưu lượng điều khiển của SFU vẫn nhỏ bé (vài chục KB) so với hàng chục Mbps luồng media.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Trong các dự án Node.js / Socket.IO ngoài thực tế (ứng dụng khám bệnh từ xa, tổng đài chăm sóc khách hàng, dự án outsourcing ở FPT Software, và chính messenger của cuongthai.com), báo hiệu WebRTC là chủ đề phỏng vấn thiết kế hệ thống (system design) rất "đắt giá" vì nó lọc ngay ứng viên hiểu rạch ròi <em>mặt phẳng điều khiển</em> (control plane) với <em>mặt phẳng dữ liệu</em> (data plane), kinh tế học xuyên NAT và máy trạng thái nhiều tab.</p>
<ul>
<li><strong>Câu 1: "Hệ thống đã có sẵn kết nối Socket.IO cho chat rồi — sao không gửi luôn các mẩu video qua Socket.IO cho đỡ phải thêm WebRTC?"</strong><br /><em>Gợi ý trả lời:</em> Socket.IO chạy trên TCP và mọi byte đều đi xuyên qua máy chủ Node.js. Chỉ 1 cuộc gọi 1 Mbps đã thành 2 Mbps qua server, lên 5 người xem thì băng thông ra nhân 5 lần — cộng thêm TCP gửi lại gói mất gây đứng hình hàng giây (head-of-line blocking). WebRTC chở RTP trên UDP đi thẳng giữa hai trình duyệt để server chỉ gánh ~28 khung báo hiệu (~3–30 KB) rồi im lặng suốt cuộc gọi.</li>
<li><strong>Câu 2: "Khách phản ánh gọi video ở Wi-Fi nhà bình thường nhưng ra mạng 4G hoặc Wi-Fi công ty thì kẹt mãi ở 'Đang kết nối'. Bạn chẩn đoán sao?"</strong><br /><em>Gợi ý trả lời:</em> Đây là dấu hiệu điển hình của Symmetric NAT (~10–20% người dùng). STUN (<code>srflx</code>) không đoán được cổng ánh xạ ra ngoài của Symmetric NAT nên đục lỗ P2P thất bại và bắt buộc phải có trạm TURN (<code>coturn</code> hoặc dịch vụ managed). Tôi sẽ kiểm xem <code>GET /api/ice-servers</code> có trả khoá TURN HMAC-SHA1 ngắn hạn đúng chuẩn (<code>&lt;giâyHếtHạn&gt;:&lt;userId&gt;</code>, không lỗi <code>401</code>) không, cổng UDP 3478 cùng dải cổng relay trên máy chủ TURN có mở tường lửa không, và phía trình duyệt có bắt <code>onconnectionstatechange === 'failed'</code> thay vì chỉ nghe <code>iceConnectionState</code> không.</li>
<li><strong>Câu 3: "Nếu phải nâng cấp tính năng gọi 1–1 hiện tại trên Socket.IO lên gọi video nhóm 6 người, bạn thiết kế thế nào?"</strong><br /><em>Gợi ý trả lời:</em> Không mở rộng Mesh P2P quá 2–3 người vì băng thông upload của mỗi máy tăng theo <code>(N-1) &times; stream</code> (ở <code>N=6</code> với 1,5 Mbps/luồng mỗi người phải upload 7,5 Mbps). Ta giữ nguyên Socket.IO làm mặt phẳng điều khiển (phòng, thông số transport, báo producer mới, dọn khi ngắt kết nối) và bổ sung một SFU đã kiểm chứng ngoài thực tế như <code>mediasoup</code> hoặc LiveKit cho mặt phẳng media để mỗi peer chỉ upload đúng 1 luồng (<code>O(1)</code>), còn SFU lo chuyển tiếp <code>N*(N-1)</code> chiều ra.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Signalling / Control Plane (Báo hiệu / Mặt phẳng điều khiển)</span><span class="v">Tầng trao đổi SDP offer/answer, ứng viên ICE và trạng thái cuộc gọi qua Socket.IO (vài KB) để hai peer tự nối media trực tiếp.</span></div>
<div class="kv"><span class="k">SDP — Session Description Protocol (Giao thức mô tả phiên)</span><span class="v">Văn bản thuần liệt kê luồng âm thanh/hình ảnh, bộ mã hoá (<code>a=rtpmap</code>), khoá ICE và dấu vân tay DTLS; server chỉ chuyển tiếp nguyên văn.</span></div>
<div class="kv"><span class="k">Trickle ICE — <code>host</code> / <code>srflx</code> / <code>relay</code> (Gửi dần ứng viên ICE)</span><span class="v">Gửi từng địa chỉ kết nối ngay khi tìm thấy (mạng nội bộ LAN, IP công cộng từ STUN, trạm TURN) và đệm ứng viên đến sớm tới khi có remote SDP.</span></div>
<div class="kv"><span class="k">SDP Munging (Chỉnh sửa thô chuỗi SDP)</span><span class="v">Dùng regex cắt sửa chuỗi SDP trên server hoặc client — phản mẫu (anti-pattern) làm vỡ thương lượng codec Unified Plan.</span></div>
<div class="kv"><span class="k">Ghost Call (Cuộc gọi ma)</span><span class="v">Cuộc gọi bị treo vô hạn khi một đầu sập hoặc mất kết nối mà server không dọn sạch (rất dễ dính khi user mở nhiều tab).</span></div>
<div class="kv"><span class="k">Symmetric NAT &amp; TURN — <code>coturn</code> (NAT đối xứng &amp; Trạm trung chuyển)</span><span class="v">Loại NAT chặt (~15% người dùng) cấp cổng ra khác nhau cho mỗi đích đến, làm hỏng P2P và buộc phải đi qua máy chủ TURN tốn băng thông.</span></div>
<div class="kv"><span class="k">HMAC-SHA1 Short-Lived TURN Auth (Khoá TURN ngắn hạn)</span><span class="v">Cơ chế <code>use-auth-secret</code> của coturn dùng <code>username = &lt;giâyUnix&gt;:&lt;userId&gt;</code> và <code>base64(HMAC-SHA1(secret, username))</code> hết hạn sau ~10 phút.</span></div>
<div class="kv"><span class="k">Mesh vs SFU — Selective Forwarding Unit (Lưới ngang hàng vs Chuyển tiếp chọn lọc)</span><span class="v">Mesh nối mọi cặp với nhau (upload mỗi peer <code>O(N)</code>, vỡ từ <code>N &ge; 4</code>); SFU nhận 1 luồng mỗi người (upload <code>O(1)</code>) và chuyển tiếp <code>N*(N-1)</code> luồng từ máy chủ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cuộc gọi video tách rạch ròi hai tầng: Socket.IO chỉ chở vài KB báo hiệu (28 khung ở Nhiệm vụ 2), còn WebRTC chở hàng Mbps media RTP/UDP — đẩy media nhị phân qua Socket.IO làm tải server phình gấp hàng trăm tới hàng nghìn lần.</li>
<li>Giữ server báo hiệu ngốc hoàn toàn (relay SDP và ICE khớp từng byte SHA-256), không bao giờ SDP munging ở server, và luôn đệm ứng viên Trickle ICE đến sớm phía client cho tới khi <code>setRemoteDescription()</code> xong.</li>
<li>Phòng gọi ngoài thực tế bắt buộc có kiểm quyền <code>thread:</code>, phân biệt <code>call:busy</code> với <code>offline</code> tức thì, hẹn giờ đổ chuông phía server, bắn <code>call:answered-elsewhere</code> cho các tab phụ và dọn theo socket sở hữu để triệt tiêu cuộc gọi ma.</li>
<li>Sinh khoá TURN ngắn hạn qua HTTP theo <em>giây</em> Unix (<code>&lt;giâyHếtHạn&gt;:&lt;userId&gt;</code> + HMAC-SHA1), lùi an toàn về chỉ-STUN khi thiếu <code>TURN_SECRET</code>, và luôn nhớ <code>max-bps</code> của coturn tính bằng byte/giây (<code>128000</code> = <code>1.024 Mbps</code>).</li>
<li>Mesh chỉ ổn tới 2–3 người; gọi nhóm dùng SFU (mediasoup/LiveKit/Janus) cho tầng media (chuyển tải phân phối <code>O(N&sup2;)</code> sang máy chủ) trong khi vẫn giữ Socket.IO làm mặt phẳng điều khiển.</li>
</ul>

<a class="link-card" href="https://socket.io/docs/v4/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Socket.IO v4</span><span class="lc-sub">Tài liệu gốc về room, namespace, middleware, acknowledgement và vòng đời disconnect dùng cho cả báo hiệu 1–1 lẫn mặt phẳng điều khiển SFU.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/server-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Server API</span><span class="lc-sub">Chữ ký đầy đủ cho móc đếm gói <code>io.engine</code>, <code>socket.use()</code>, <code>socket.rooms</code>, <code>io.to()</code>, <code>socket.to()</code> và namespace riêng như <code>io.of('/sfu')</code>.</span></span>
</a>
<a class="link-card" href="https://socket.io/docs/v4/client-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Socket.IO v4 — Client API</span><span class="lc-sub">Tuỳ chọn phía client cho <code>auth</code>, transport WebSocket, <code>emitWithAck()</code> và lắng nghe event để chạy các peer mô phỏng thuần Node.js.</span></span>
</a>
</div>
`,
};
