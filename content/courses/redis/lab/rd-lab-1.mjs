/**
 * redis — 🧪 Lab 1 — Debugging LabFlow's Redis execution model / 🧪 Lab 1 — Gỡ lỗi mô hình thực thi Redis cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-lab-1.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-lab-1/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 1 — Debugging LabFlow's Redis execution model|||🧪 Lab 1 — Gỡ lỗi mô hình thực thi Redis cho LabFlow",
  slug: "rd-lab-1",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay gỡ 5 sự cố thực chiến chương 1 trên Redis thật và ioredis: giao thức RESP2/RESP3, cú chặn một luồng, tối ưu N+1 bằng MGET và pipeline, tách kết nối bị SUBSCRIBE/BLPOP bắt cóc, và bọc cache fail-fast.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lab 1 · Execution model, RESP, pipelining &amp; client lifecycle</span>
<h2>Rescue LabFlow's Redis layer before demo day</h2>
<p class="lead">Your team wired Redis into LabFlow's Express + TypeScript backend and immediately hit slow dashboards, broken reads after adding Pub/Sub, leaking connections, and full-page crashes when Redis stalls. In this lab you reproduce every failure on a real local Redis server, diagnose it with raw RESP and <code>CLIENT LIST</code>, and fix the Node.js client layer end to end.</p>

<h3>🎬 Scenario</h3>
<p>Tomorrow is the SWP391 milestone review for <strong>LabFlow</strong> (the lab-room booking and IoT equipment lending platform). Your backend caches the live status of 200 lab rooms in Redis and listens to a real-time channel <code>labflow:room-events</code> whenever a student books a room. During tonight's load test, three alerts fired within five minutes:</p>
<ul>
  <li><strong>Slow dashboard:</strong> <code>GET /api/rooms/dashboard</code> fetches 200 rooms from Redis in a <code>for</code> loop with <code>await</code> — spending almost all its time waiting on network round trips instead of Redis work (<a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Lesson 1.4</a>).</li>
  <li><strong>Broken reads &amp; connection leak:</strong> The moment the room-event listener calls <code>SUBSCRIBE</code> on the shared client, every <code>GET</code> fails. A teammate hot-fixed it by calling <code>new Redis()</code> inside each request handler, leaking open sockets in <code>CLIENT LIST</code> (<a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Lesson 1.5</a> and <a href="/courses/redis/learn?lessonSlug=rd-1-2-vong-doi-lenh">Lesson 1.2</a>).</li>
  <li><strong>Total freeze &amp; white screen:</strong> One blocking command stalls every other client including healthchecks (<a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Lesson 1.1</a>), and when Redis stops, the entire room page crashes with 500 instead of falling back to PostgreSQL (<a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Lesson 1.5</a>).</li>
</ul>
<p><strong>Estimated time:</strong> 60–90 minutes. This lab drills all five lessons of Chapter 1: <a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">1.1 Single-threaded model</a>, <a href="/courses/redis/learn?lessonSlug=rd-1-2-vong-doi-lenh">1.2 Command lifecycle</a>, <a href="/courses/redis/learn?lessonSlug=rd-1-3-resp">1.3 RESP protocol</a>, <a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">1.4 Pipelining</a>, and <a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">1.5 Clients, pools &amp; timeouts</a>.</p>

<div class="callout ok"><p><strong>Everyday analogy — the hyper-fast campus canteen cashier.</strong> Picture Redis as a single cashier at the FPTU canteen who scans each item in one millisecond. Because only one person touches the cash drawer, nobody ever double-counts money or waits for a lock. The catch: if one student dumps 500 loose coins on the counter to count one by one (an <code>O(N)</code> command or <code>DEBUG SLEEP</code>), <em>everybody behind them</em> — even someone buying one bottle of water (<code>PING</code>) — freezes. Sending 200 commands without a pipeline is walking back to your table after each item instead of carrying one tray (100 items at once). And calling <code>SUBSCRIBE</code> on your team's only order card hijacks that card for announcements so nobody else can order lunch until you grab a separate card (<code>duplicate()</code>).</p></div>

<div class="note-ct"><p><strong>Real production parallel on cuongthai.com:</strong> cuongthai.com runs Cloudflare &rarr; nginx &rarr; Docker Compose on a single 6 GB RAM VPS (Next.js + Express + PostgreSQL + Redis). Cloudflare cuts any upstream request that hangs past ~100–125 seconds with a <code>524</code> error. If a Redis cache client has no timeout or blocks behind a slow command on that VPS, a cache problem turns into a site-wide outage.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Next.js UI</span><span class="lz-v">LabFlow room dashboard &amp; live booking feed</span></div>
  <div class="lz-layer"><span class="lz-k">Express + ioredis</span><span class="lz-v">1 shared command client (<code>labflow-api</code>) + dedicated <code>duplicate()</code> sockets for <code>SUBSCRIBE</code> &amp; <code>BLPOP</code> + fail-fast <code>cached()</code> wrapper</span></div>
  <div class="lz-layer"><span class="lz-k">Redis (1 thread)</span><span class="lz-v">Event loop (<code>epoll</code>/<code>kqueue</code>) &rarr; RESP parser &rarr; in-memory execution &rarr; AOF/replica buffer &rarr; output buffer (<code>omem</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">PostgreSQL</span><span class="lz-v">Source of truth when cache misses, times out, or Redis is unreachable</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab, you can say:</p>
<ul>
  <li>I can speak raw <strong>RESP2</strong> and <strong>RESP3</strong> over a plain TCP socket, explain why Vietnamese UTF-8 strings have a larger byte length than <code>.length</code>, and match Redis errors by their stable first-token code.</li>
  <li>I can prove how one blocking command stalls unrelated clients on Redis's single execution thread and read <code>CLIENT LIST</code> (<code>qbuf</code>, <code>omem</code>, <code>cmd</code>, <code>sub</code>, <code>resp</code>) to spot the culprit.</li>
  <li>I can replace N+1 Redis loops with multi-key commands (<code>MGET</code>) or chunked <code>pipeline()</code> batches, verify that a pipeline is not a transaction, and bulk-seed thousands of keys with <code>redis-cli --pipe</code>.</li>
  <li>I can diagnose and fix connection hijacking (<code>SUBSCRIBE</code>, <code>BLPOP</code>) and per-request connection leaks using a shared client plus <code>duplicate()</code>.</li>
  <li>I can build a fail-fast <code>cached()</code> wrapper with client timeouts so a stalled or dead Redis degrades gracefully to the database instead of taking the API down.</li>
</ul>
<div class="callout ok"><p><strong>Lab-wide done-when:</strong> All five scripts in your workspace run cleanly against your local Redis with exit code 0; your buggy-vs-fixed comparison in Task 4 shows connection count dropping from 18 (3 fixed clients: <code>labflow-api-buggy</code>, <code>labflow-shared-worker</code>, <code>labflow-inspector</code> + 15 leaked connections) to 3 (<code>labflow-api</code>, <code>labflow-sub</code>, <code>labflow-worker</code>) and <code>PING</code> latency during <code>BLPOP</code> dropping from ~1000 ms to under 10 ms; Task 2 captures <code>omem &gt; 0</code> followed by eviction of the slow subscriber; and Task 5's fail-fast cache wrapper returns room data from the fallback DB both while Redis is sleeping and when Redis is stopped.</p></div>

<h3>🧰 Setup</h3>
<p><strong>Required tools:</strong> Node.js 22+ (the authoring measurements below ran on macOS arm64, Node v26.8.1, Redis 8.2.2; your millisecond numbers will differ), <code>redis-cli</code>, and a local Redis 7.4+ or 8.x server.</p>
<p>Start a disposable local Redis container bound strictly to loopback <code>127.0.0.1</code> (never expose <code>0.0.0.0:6379</code> without a password — attackers scan the Internet continuously for open Redis ports, as warned in <a href="/courses/redis/learn?lessonSlug=rd-0-2-cai-dat">Lesson 0.2</a>). Notice <code>--enable-debug-command yes</code> on the Docker command: Redis 7+ disables <code>DEBUG</code> by default for security, and connections coming through Docker port forwarding arrive inside the container from Docker's bridge IP rather than container loopback (so <code>local</code> would fail with <code>ERR DEBUG command not allowed</code>). Using <code>yes</code> is safe <em>only</em> for this temporary lab container bound to <code>127.0.0.1</code> — never enable <code>DEBUG</code> on a production Redis server.</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Start local Redis 7.4+ in Docker (skip if you run redis-server natively)</span>
docker run -d --name lab-redis -p 127.0.0.1:6379:6379 &#92;
  redis:7.4-alpine redis-server --enable-debug-command yes

<span class="tok-comment"># Verify it answers PONG</span>
redis-cli PING

<span class="tok-comment"># 2. Create the lab workspace and install ioredis</span>
mkdir -p lab-redis-ch1 &amp;&amp; cd lab-redis-ch1
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Note on ports &amp; native Homebrew install:</em> Every script defaults to <code>127.0.0.1:6379</code> (override with <code>REDIS_PORT=…</code> if you run Redis on another port). If you installed Redis directly with Homebrew on macOS (or natively on Linux) instead of Docker, connections truly arrive from loopback, so start a temporary instance with <code>redis-server --port 6379 --bind 127.0.0.1 --enable-debug-command local</code>. All expected <code>.out</code> outputs below were captured from real runs against Redis 8.2.2 on the authoring machine (using an isolated local port); on your machine, run commands without <code>-p</code> against your default port 6379.</p>

<p><strong>Starter folder layout:</strong></p>
<pre><code class="language-text">lab-redis-ch1/
├── package.json              ("type": "module", dependency: "ioredis")
├── 01-resp-client.mjs        (Task 1 starter — TODOs for RESP2/RESP3 &amp; error codes)
├── 02-single-thread-and-lifecycle.mjs  (Task 2 starter — blocking &amp; CLIENT LIST)
├── 03-pipeline-bench.mjs     (Task 3 starter — slow N+1 loop ready to benchmark &amp; fix)
├── 04-buggy-client.mjs       (Task 4 incident code — reproduces all 3 real bugs!)
└── 05-resilient-cache.mjs    (Task 5 starter — TODOs for fail-fast cache wrapper)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab-redis-ch1/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete rd-lab-1 starter kit (5 starter files)
# Run this inside the lab-redis-ch1/ folder you created above

cat &gt; 01-resp-client.mjs &lt;&lt;'EOF'
// chay/rd-lab-1/khoi-dau/01-resp-client.mjs
// Nhiệm vụ 1: Nói chuyện trực tiếp với Redis bằng giao thức RESP2 &amp; RESP3 qua TCP (không dùng thư viện Redis).
import net from 'node:net';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết hàm mã hoá mảng tham số thành khung mảng RESP2 (*N&#92;r&#92;n&#36;&lt;so_byte&gt;&#92;r&#92;n&lt;gia_tri&gt;&#92;r&#92;n...)
// Gợi ý: dùng Buffer.byteLength(s, 'utf8'), KHÔNG dùng s.length vì tiếng Việt có ký tự nhiều byte.
export function encodeRespCommand(args) {
  throw new Error('TODO 1: Hãy hoàn thiện encodeRespCommand(args)');
}

// TODO 2: Viết hàm rút mã lỗi máy đọc được (từ đầu tiên sau dấu '-') từ dòng lỗi RESP.
// Ví dụ: "-WRONGTYPE Operation against a key..." -&gt; "WRONGTYPE"
export function getRedisErrorCode(rawErrorLine) {
  throw new Error('TODO 2: Hãy hoàn thiện getRedisErrorCode(rawErrorLine)');
}

// Hàm trợ giúp gửi một danh sách lệnh RESP tuần tự trên cùng một kết nối TCP và gom kết quả thô.
function sendRaw(commands) {
  return new Promise((resolve, reject) =&gt; {
    const socket = net.createConnection({ host: '127.0.0.1', port: PORT });
    let data = '';
    socket.on('connect', () =&gt; {
      for (const args of commands) {
        socket.write(encodeRespCommand(args));
      }
      // Đóng chiều ghi sau khi gửi lệnh QUIT để server trả hết rồi tự ngắt kết nối gọn gàng.
      socket.write(encodeRespCommand(['QUIT']));
    });
    socket.on('data', (chunk) =&gt; {
      data += chunk.toString('utf8');
    });
    socket.on('end', () =&gt; resolve(data));
    socket.on('error', reject);
  });
}

async function main() {
  const roomName = 'Phòng Lab A101';
  console.log(&#96;Chuỗi gốc: "&#36;{roomName}" | JS .length = &#36;{roomName.length} | UTF-8 bytes = &#36;{Buffer.byteLength(roomName, 'utf8')}&#96;);

  // TODO 3: Gửi chuỗi lệnh RESP2 để thấy đủ 5 kiểu trả lời (+, &#36;, :, -, *)
  // 1) PING
  // 2) SET labflow:room:A101:name "Phòng Lab A101"
  // 3) GET labflow:room:A101:name
  // 4) STRLEN labflow:room:A101:name
  // 5) LPUSH labflow:room:A101:name x   (cố tình gây lỗi WRONGTYPE)
  // 6) HSET labflow:room:A101:meta status available seats 40
  // 7) HGETALL labflow:room:A101:meta
  const resp2Raw = await sendRaw([
    ['PING'],
    // TODO: điền tiếp các lệnh trên
  ]);
  console.log('&#92;n--- RESP2 raw frames ---');
  console.log(JSON.stringify(resp2Raw));

  // TODO 4: Chuyển sang RESP3 bằng HELLO 3 rồi chạy lại HGETALL labflow:room:A101:meta
  // Quan sát dấu '%' (map) thay cho '*' (mảng phẳng).
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 02-single-thread-and-lifecycle.mjs &lt;&lt;'EOF'
// chay/rd-lab-1/khoi-dau/02-single-thread-and-lifecycle.mjs
// Nhiệm vụ 2: Đo cú chặn của mô hình 1 luồng và đọc thông tin vòng đời lệnh qua INFO / CLIENT LIST / CONFIG GET.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const blocker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-blocker' });
  const health = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-health' });

  try {
    // TODO 1: Đọc INFO server (lọc multiplexing_api, io_threads_active)
    // và CONFIG GET cho client-output-buffer-limit, appendfsync.

    // TODO 2: Đo độ trễ lệnh PING bình thường của client &#96;health&#96; khi Redis rảnh.

    // TODO 3: Cho &#96;blocker&#96; chạy DEBUG SLEEP 1 (1 giây), sau 50ms gọi &#96;health.ping()&#96;
    // và đo thời gian &#96;health.ping()&#96; phải chờ.
    // Chú ý: Redis 7+ cần &#96;--enable-debug-command yes&#96; (Docker, gắn 127.0.0.1) hoặc &#96;--enable-debug-command local&#96; (redis-server trực tiếp).

    // TODO 4: Gọi &#96;CLIENT LIST&#96;, lọc hai dòng có &#96;name=labflow-blocker&#96; và &#96;name=labflow-health&#96;
    // để xem các trường qbuf, omem, cmd, resp; sau đó SET 1 khoá và đọc &#96;INFO persistence&#96;.

    // TODO 5: Hạ tạm &#96;client-output-buffer-limit&#96; cho lớp &#96;pubsub&#96; (vd &#96;pubsub 262144 131072 5&#96;),
    // mở một socket chậm (&#96;net.createConnection&#96; + &#96;socket.pause()&#96;) đang SUBSCRIBE &#96;labflow:firehose&#96;,
    // PUBLISH dữ liệu lớn để thấy &#96;omem &gt; 0&#96; trong &#96;CLIENT LIST&#96; rồi bị Redis tự ngắt, và khôi phục cấu hình cũ.

    console.log('TODO: Hoàn thiện 4 bước trong 02-single-thread-and-lifecycle.mjs');
  } finally {
    await Promise.allSettled([blocker.quit(), health.quit()]);
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 03-pipeline-bench.mjs &lt;&lt;'EOF'
// chay/rd-lab-1/khoi-dau/03-pipeline-bench.mjs
// Nhiệm vụ 3: So sánh vòng lặp N+1 tuần tự với MGET và pipeline chia mẻ cho dashboard 200 phòng LabFlow.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const ROOM_COUNT = 200;

async function seedRooms(redis) {
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    pipe.set(&#96;labflow:room:&#36;{i}:status&#96;, i % 3 === 0 ? 'booked' : 'available', 'EX', 300);
    pipe.hset(&#96;labflow:room:&#36;{i}:info&#96;, {
      name: &#96;Room-&#36;{i}&#96;,
      building: i &lt;= 100 ? 'Alpha' : 'Beta',
      seats: String(30 + (i % 20)),
    });
  }
  await pipe.exec();
}

// Cách chậm (N+1) hiện đang chạy trên backend LabFlow:
async function loadStatusesSequential(redis) {
  const result = [];
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    result.push(await redis.get(&#96;labflow:room:&#36;{i}:status&#96;));
  }
  return result;
}

// TODO 1: Viết loadStatusesMget(redis) dùng ĐÚNG MỘT lệnh MGET cho 200 khoá.
async function loadStatusesMget(redis) {
  throw new Error('TODO 1: Hoàn thiện loadStatusesMget');
}

// Cách chậm cho màn hình chi tiết (trộn 2 lệnh khác nhau: HGETALL + TTL cho mỗi phòng = 400 vòng mạng)
async function loadDashboardSequential(redis) {
  const rooms = [];
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    const info = await redis.hgetall(&#96;labflow:room:&#36;{i}:info&#96;);
    const ttl = await redis.ttl(&#96;labflow:room:&#36;{i}:status&#96;);
    rooms.push({ id: i, info, ttl });
  }
  return rooms;
}

// TODO 2: Viết loadDashboardPipelined(redis, chunkSize = 100) dùng redis.pipeline() chia mẻ.
async function loadDashboardPipelined(redis, chunkSize = 100) {
  throw new Error('TODO 2: Hoàn thiện loadDashboardPipelined');
}

// TODO 3: Viết testPipelineErrorIsolation(redis) chứng minh pipeline KHÔNG phải giao dịch:
// gửi 3 lệnh trong 1 pipeline: SET labflow:pipe:a 1, LPUSH labflow:pipe:a bad (gây WRONGTYPE trên chính khoá đó),
// và SET labflow:pipe:b 2; kiểm chứng lệnh thứ 3 vẫn chạy thành công và labflow:pipe:b == "2".
async function testPipelineErrorIsolation(redis) {
  throw new Error('TODO 3: Hoàn thiện testPipelineErrorIsolation');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-bench' });
  try {
    await seedRooms(redis);

    const t0 = performance.now();
    const s1 = await loadStatusesSequential(redis);
    const seqMs = performance.now() - t0;
    console.log(&#96;1) Sequential GET x&#36;{ROOM_COUNT}: &#36;{seqMs.toFixed(2)} ms (sample=&#36;{s1[0]})&#96;);

    // TODO: Gọi và đo loadStatusesMget, loadDashboardSequential, loadDashboardPipelined, testPipelineErrorIsolation
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 04-buggy-client.mjs &lt;&lt;'EOF'
// chay/rd-lab-1/khoi-dau/04-buggy-client.mjs
// Nhiệm vụ 4 (BẮT LỖI): Đoạn mã HỎNG của nhóm LabFlow — tái hiện 3 lỗi kết nối thật:
//   Lỗi A: Gọi SUBSCRIBE trên chính client dùng chung để GET/SET.
//   Lỗi B: Chạy BLPOP trên cùng client dùng chung, làm kẹt các lệnh thường phía sau.
//   Lỗi C: Tạo &#96;new Redis()&#96; mới cho mỗi request mà không đóng (rò rỉ kết nối).
// Hãy chạy tệp này trước để nhìn tận mắt cả 3 lỗi, rồi sửa chúng trong bản của bạn!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const api = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api-buggy' });
  const sharedWorker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-shared-worker' });
  const inspector = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-inspector' });
  const leakedClients = [];

  try {
    await api.set('labflow:room:A101:status', 'available');

    // --- LỖI A: Bắt cóc kết nối bằng SUBSCRIBE trên client dùng chung ---
    console.log('=== Bug A: SUBSCRIBE on shared client ===');
    await api.subscribe('labflow:room-events');
    try {
      const status = await api.get('labflow:room:A101:status');
      console.log('GET result:', status);
    } catch (err) {
      console.log('GET failed:', err.message);
    }

    // --- LỖI B: Chặn kết nối dùng chung bằng BLPOP ---
    console.log('&#92;n=== Bug B: BLPOP blocking shared client ===');
    const t0 = performance.now();
    const blpopPromise = sharedWorker.blpop('labflow:empty-queue', 1);
    const pingPromise = sharedWorker.ping().then((res) =&gt; ({
      res,
      ms: (performance.now() - t0).toFixed(1),
    }));
    const [, pingOut] = await Promise.all([blpopPromise, pingPromise]);
    console.log(&#96;PING on same client waited: &#36;{pingOut.ms} ms (reply=&#36;{pingOut.res})&#96;);

    // --- LỖI C: Rò rỉ kết nối — tạo new Redis() cho mỗi request ---
    console.log('&#92;n=== Bug C: Connection leak (new Redis per request) ===');
    for (let i = 1; i &lt;= 15; i++) {
      const reqClient = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-leaky-req' });
      await reqClient.get('labflow:room:A101:status');
      leakedClients.push(reqClient); // Quên gọi quit() sau khi xong request!
    }

    const list = await inspector.client('LIST');
    const lines = list.trim().split('&#92;n');
    const subLines = lines.filter((l) =&gt; /&#92;bsub=[1-9]/.test(l));
    const leakyLines = lines.filter((l) =&gt; l.includes('name=labflow-leaky-req'));
    console.log(&#96;CLIENT LIST summary: total=&#36;{lines.length}, subscriber_clients(sub&gt;=1)=&#36;{subLines.length}, leaked_clients=&#36;{leakyLines.length}&#96;);
    if (subLines[0]) {
      const fields = subLines[0].split(' ').filter((f) =&gt; /^(name|sub|cmd|resp)=/.test(f)).join(' ');
      console.log('Hijacked client:', fields);
    }
    const infoClients = await inspector.info('clients');
    const clientStats = infoClients
      .split('&#92;r&#92;n')
      .filter((l) =&gt; /^(connected_clients|blocked_clients|maxclients):/.test(l))
      .join(' | ');
    console.log('INFO clients:', clientStats);
  } finally {
    // Dọn dẹp toàn bộ kết nối để tiến trình thoát sạch sau khi tái hiện lỗi.
    await Promise.allSettled([
      api.disconnect(),
      sharedWorker.quit(),
      inspector.quit(),
      ...leakedClients.map((c) =&gt; c.quit()),
    ]);
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 05-resilient-cache.mjs &lt;&lt;'EOF'
// chay/rd-lab-1/khoi-dau/05-resilient-cache.mjs
// Nhiệm vụ 5: Viết lớp bọc cache chịu lỗi (fail-fast) để API LabFlow không chết khi Redis bị chặn hoặc sập hẳn.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const DEAD_PORT = Number(process.env.DEAD_REDIS_PORT ?? 19149);

let dbCalls = 0;
async function fetchRoomsFromPostgres() {
  dbCalls++;
  await new Promise((r) =&gt; setTimeout(r, 15)); // Giả lập truy vấn PostgreSQL tốn 15ms
  return [
    { id: 'A101', status: 'available', seats: 40 },
    { id: 'A102', status: 'booked', seats: 35 },
  ];
}

// TODO 1: Tạo hàm makeCacheClient(port, name) trả về ioredis client cấu hình fail-fast:
// - lazyConnect: true (để chủ động gọi await client.connect() trước khi dùng khi bật enableOfflineQueue: false)
// - connectTimeout: 500
// - commandTimeout: 150
// - maxRetriesPerRequest: 1
// - enableOfflineQueue: false
// - retryStrategy: () =&gt; null  (trong lab để thấy rõ fail-fast, production dùng backoff)
// - gắn listener 'error' để Node không ném Unhandled 'error' event!
export function makeCacheClient(port, name) {
  throw new Error('TODO 1: Hoàn thiện makeCacheClient(port, name)');
}

// TODO 2: Viết hàm cached(redis, key, ttlSec, compute) chịu lỗi:
// - Thử đọc redis.get(key) trong try/catch; nếu hit != null thì JSON.parse và trả về { source: 'redis', data }.
// - Nếu đọc lỗi/timeout: log cảnh báo rồi rơi xuống gọi compute().
// - Sau khi có dữ liệu từ compute(): gọi redis.set(key, JSON.stringify(data), 'EX', ttlSec)
//   NHƯNG không await và không để lỗi ghi làm sập request (dùng .catch(...) ghi log cảnh báo).
// - Trả về { source: 'db', data }.
export async function cached(redis, key, ttlSec, compute) {
  throw new Error('TODO 2: Hoàn thiện cached(redis, key, ttlSec, compute)');
}

async function main() {
  const liveCache = makeCacheClient(PORT, 'labflow-cache');
  const blocker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-blocker' });
  const deadCache = makeCacheClient(DEAD_PORT, 'labflow-cache-dead');

  try {
    await liveCache.connect();
    await liveCache.del('labflow:dashboard:rooms');

    // Kịch bản 1: Cache MISS khi Redis khoẻ
    const t1 = performance.now();
    const r1 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;1) MISS (Redis healthy) : source=&#36;{r1.source}, rooms=&#36;{r1.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t1).toFixed(1)} ms&#96;);

    await new Promise((r) =&gt; setTimeout(r, 20));

    // Kịch bản 2: Cache HIT khi Redis khoẻ
    const t2 = performance.now();
    const r2 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;2) HIT  (Redis healthy) : source=&#36;{r2.source}, rooms=&#36;{r2.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t2).toFixed(1)} ms&#96;);

    // Kịch bản 3: Redis bị chặn 1 giây (client thứ hai gọi DEBUG SLEEP 1 KHÔNG await)
    const sleepPromise = blocker.call('DEBUG', 'SLEEP', '1');
    await new Promise((r) =&gt; setTimeout(r, 30));
    const t3 = performance.now();
    const r3 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;3) BLOCKED (1s sleep)   : source=&#36;{r3.source}, rooms=&#36;{r3.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t3).toFixed(1)} ms&#96;);
    await sleepPromise;

    // Kịch bản 4: Redis tắt hẳn (cổng đóng DEAD_PORT=19149) — bắt lỗi connect() trước khi gọi cached()
    await deadCache.connect().catch(() =&gt; {});
    const t4 = performance.now();
    const r4 = await cached(deadCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;4) DOWN (Redis stopped) : source=&#36;{r4.source}, rooms=&#36;{r4.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t4).toFixed(1)} ms&#96;);

    await new Promise((r) =&gt; setTimeout(r, 30));

    // Đọc lại CLIENT LIST sau sự cố để kiểm chứng không rò rỉ socket
    const list = await blocker.client('LIST');
    const labflowClients = list.trim().split('&#92;n').filter((l) =&gt; l.includes('name=labflow-'));
    console.log(&#96;&#92;nPost-incident CLIENT LIST (&#36;{labflowClients.length} LabFlow clients):&#96;);
    for (const l of labflowClients) {
      console.log(' ', l.split(' ').filter((f) =&gt; /^(name|cmd|omem|idle)=/.test(f)).join(' '));
    }
  } finally {
    deadCache.disconnect();
    await Promise.allSettled([liveCache.quit(), blocker.quit()]);
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Raw RESP2 &amp; RESP3</span><span class="lz-d">Talk TCP directly with <code>node:net</code>, verify UTF-8 byte length &amp; error codes.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Single-thread stall</span><span class="lz-d">Measure <code>PING</code> blocked by <code>DEBUG SLEEP</code> and read <code>CLIENT LIST</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Kill N+1 loops</span><span class="lz-d">Benchmark <code>MGET</code>, chunked <code>pipeline()</code>, error isolation &amp; <code>--pipe</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Fix hijacked clients</span><span class="lz-d">Reproduce 3 bugs (<code>SUBSCRIBE</code>, <code>BLPOP</code>, leak) and fix with <code>duplicate()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Survive Redis outage</span><span class="lz-d">Build fail-fast <code>cached()</code> that falls back to DB when blocked or down.</span></div>
</div>

<p>Save the starter file for Task 4 (<code>04-buggy-client.mjs</code>) right now — it is the broken code your team pushed before demo day, and you will run it as-is in Task 4 before fixing it. The starter files with helper functions for Tasks 1, 2, 3, and 5 are provided right inside each task below so you can copy and complete them step by step:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04-buggy-client.mjs — Broken LabFlow code reproducing 3 real client bugs</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const api = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api-buggy' });
  const sharedWorker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-shared-worker' });
  const inspector = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-inspector' });
  const leakedClients = [];

  try {
    await api.set('labflow:room:A101:status', 'available');

    <span class="tok-comment">// BUG A: Calling SUBSCRIBE on the shared client used for GET/SET</span>
    console.log('=== Bug A: SUBSCRIBE on shared client ===');
    await api.subscribe('labflow:room-events');
    try {
      const status = await api.get('labflow:room:A101:status');
      console.log('GET result:', status);
    } catch (err) {
      console.log('GET failed:', err.message);
    }

    <span class="tok-comment">// BUG B: Running BLPOP on a shared client stalls PING behind it</span>
    console.log('&#92;n=== Bug B: BLPOP blocking shared client ===');
    const t0 = performance.now();
    const blpopPromise = sharedWorker.blpop('labflow:empty-queue', 1);
    const pingPromise = sharedWorker.ping().then((res) =&gt; ({
      res,
      ms: (performance.now() - t0).toFixed(1),
    }));
    const [, pingOut] = await Promise.all([blpopPromise, pingPromise]);
    console.log(&#96;PING on same client waited: &#36;{pingOut.ms} ms (reply=&#36;{pingOut.res})&#96;);

    <span class="tok-comment">// BUG C: Creating new Redis() per request and forgetting to close it</span>
    console.log('&#92;n=== Bug C: Connection leak (new Redis per request) ===');
    for (let i = 1; i &lt;= 15; i++) {
      const reqClient = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-leaky-req' });
      await reqClient.get('labflow:room:A101:status');
      leakedClients.push(reqClient);
    }

    const list = await inspector.client('LIST');
    const lines = list.trim().split('&#92;n');
    const subLines = lines.filter((l) =&gt; /&#92;bsub=[1-9]/.test(l));
    const leakyLines = lines.filter((l) =&gt; l.includes('name=labflow-leaky-req'));
    console.log(&#96;CLIENT LIST summary: total=&#36;{lines.length}, subscriber_clients(sub&gt;=1)=&#36;{subLines.length}, leaked_clients=&#36;{leakyLines.length}&#96;);
    if (subLines[0]) {
      const fields = subLines[0].split(' ').filter((f) =&gt; /^(name|sub|cmd|resp)=/.test(f)).join(' ');
      console.log('Hijacked client:', fields);
    }
    const infoClients = await inspector.info('clients');
    const clientStats = infoClients
      .split('&#92;r&#92;n')
      .filter((l) =&gt; /^(connected_clients|blocked_clients|maxclients):/.test(l))
      .join(' | ');
    console.log('INFO clients:', clientStats);
  } finally {
    await Promise.allSettled([
      api.disconnect(), sharedWorker.quit(), inspector.quit(),
      ...leakedClients.map((c) =&gt; c.quit()),
    ]);
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Speak raw RESP2 and RESP3 over TCP without a Redis library</h4>
<p><strong>Why this step:</strong> Every Redis client library — <code>ioredis</code>, <code>node-redis</code>, or Jedis in Java — is just a thin encoder/decoder over a plain text-framed TCP protocol (<a href="/courses/redis/learn?lessonSlug=rd-1-3-resp">Lesson 1.3</a>). Building a 15-line encoder yourself removes all mystery about why <code>STRLEN</code> counts UTF-8 bytes, why <code>HGETALL</code> returns a flat array in RESP2 versus a map in RESP3, and why error handlers must match the first word only.</p>
<p><strong>What to do:</strong> Create <code>01-resp-client.mjs</code> using only Node's built-in <code>node:net</code> module (zero Redis libraries):</p>
<ol>
  <li>Implement <code>encodeRespCommand(args)</code> returning <code>*N&#92;r&#92;n&#36;&lt;byteLen&gt;&#92;r&#92;n&lt;arg&gt;&#92;r&#92;n…</code> using <code>Buffer.byteLength(str, 'utf8')</code> (not <code>str.length</code>!).</li>
  <li>Implement <code>getRedisErrorCode(rawErrorLine)</code> to return only the stable first token after <code>-</code> (e.g. <code>WRONGTYPE</code>, <code>ERR</code>, <code>LOADING</code>, <code>READONLY</code>).</li>
  <li>Send seven RESP2 commands over one TCP connection: <code>PING</code>, <code>SET labflow:room:A101:name "Phòng Lab A101"</code>, <code>GET</code>, <code>STRLEN</code>, <code>LPUSH labflow:room:A101:name x</code> (intentional <code>WRONGTYPE</code>), <code>HSET labflow:room:A101:meta status available seats 40</code>, and <code>HGETALL labflow:room:A101:meta</code>. Observe all five RESP2 type prefixes (<code>+</code>, <code>&#36;</code>, <code>:</code>, <code>-</code>, <code>*</code>).</li>
  <li>Open a second connection, send <code>HELLO 3</code> then <code>HGETALL labflow:room:A101:meta</code>, and inspect the RESP3 map prefix <code>%2</code>.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Starter file: 01-resp-client.mjs (includes sendRaw helper &amp; QUIT framing)</span>
import net from 'node:net';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export function encodeRespCommand(args) {
  <span class="tok-comment">// TODO 1: return "*N&#92;r&#92;n" + each arg prefixed with "$&lt;utf8_bytes&gt;&#92;r&#92;n&lt;arg&gt;&#92;r&#92;n"</span>
  throw new Error('TODO 1');
}

export function getRedisErrorCode(rawErrorLine) {
  <span class="tok-comment">// TODO 2: strip leading "-" and return only the first token</span>
  throw new Error('TODO 2');
}

function sendRaw(commands) {
  return new Promise((resolve, reject) =&gt; {
    const socket = net.createConnection({ host: '127.0.0.1', port: PORT });
    let data = '';
    socket.on('connect', () =&gt; {
      for (const args of commands) socket.write(encodeRespCommand(args));
      <span class="tok-comment">// Append QUIT so Redis flushes all replies and closes the socket cleanly</span>
      socket.write(encodeRespCommand(['QUIT']));
    });
    socket.on('data', (chunk) =&gt; { data += chunk.toString('utf8'); });
    socket.on('end', () =&gt; resolve(data));
    socket.on('error', reject);
  });
}

async function main() {
  const roomName = 'Phòng Lab A101';
  console.log(&#96;Original string: "&#36;{roomName}" | JS .length = &#36;{roomName.length} | UTF-8 bytes = &#36;{Buffer.byteLength(roomName, 'utf8')}&#96;);
  <span class="tok-comment">// TODO 3: Pass all 7 RESP2 commands to sendRaw([...]), print lines &amp; parse the "-" error code</span>
  <span class="tok-comment">// TODO 4: Call sendRaw([['HELLO', '3'], ['HGETALL', 'labflow:room:A101:meta']]) and print the %2 Map</span>
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output</strong> (run <code>node 01-resp-client.mjs</code>; exact bytes on Redis 7.4+ and 8.2.2):</p>
<div class="out">Original string: "Phòng Lab A101" | JS .length = 14 | UTF-8 bytes = 15

--- RESP2 raw replies ---
+PONG
+OK
$15
Phòng Lab A101
:15
-WRONGTYPE Operation against a key holding the wrong kind of value
:2
*4
$6
status
$9
available
$5
seats
$2
40
+OK

Parsed error code (first token): WRONGTYPE

--- RESP3 HGETALL reply (starts with %2 Map) ---
%2
$6
status
$9
available
$5
seats
$2
40</div>
<p>Note that the trailing <code>+OK</code> at the end of the RESP2 replies is Redis's reply to the <code>QUIT</code> command automatically sent by <code>sendRaw()</code> so Redis flushes all buffered replies and closes the connection cleanly.</p>
<p><em>Check also with <code>redis-cli</code>:</em> Run <code>redis-cli STRLEN labflow:room:A101:name</code> (prints <code>15</code>) and compare <code>redis-cli HGETALL labflow:room:A101:meta</code> against <code>redis-cli -3 HGETALL labflow:room:A101:meta</code> to see RESP2 vs RESP3 formatting in the CLI.</p>
<p><strong>Done when:</strong> <code>01-resp-client.mjs</code> prints all five RESP2 prefixes (<code>+</code>, <code>&#36;</code>, <code>:</code>, <code>-</code>, <code>*</code>), shows <code>JS .length = 14 | UTF-8 bytes = 15</code> matching <code>:15</code> from <code>STRLEN</code>, extracts <code>WRONGTYPE</code> via <code>getRedisErrorCode</code>, and prints <code>%2</code> for RESP3 <code>HGETALL</code>.</p>

<h4>Task 2 — Measure the single-thread stall, lifecycle buffers, and slow-subscriber eviction</h4>
<p><strong>Why this step:</strong> Because Redis executes every command on ONE thread (<a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Lesson 1.1</a>), a single slow command blocks every other client on the server — adding more CPU cores will not help. Meanwhile, <a href="/courses/redis/learn?lessonSlug=rd-1-2-vong-doi-lenh">Lesson 1.2</a> showed that <code>CLIENT LIST</code> exposes each client's input buffer (<code>qbuf</code>), output buffer (<code>obl</code>, <code>oll</code>, <code>omem</code>), and last command (<code>cmd</code>), that <code>client-output-buffer-limit</code> silently disconnects slow Pub/Sub subscribers when <code>omem</code> overflows, and that <code>SET</code> returns <code>OK</code> before any disk write happens.</p>
<p><strong>What to do:</strong> Save and complete <code>02-single-thread-and-lifecycle.mjs</code>:</p>
<ol>
  <li>Print <code>redis_version</code>, <code>multiplexing_api</code>, and <code>io_threads_active</code> from <code>INFO server</code>, plus <code>CONFIG GET client-output-buffer-limit</code> and <code>CONFIG GET appendfsync</code>.</li>
  <li>Measure <code>health.ping()</code> latency while Redis is idle.</li>
  <li>Fire <code>blocker.call('DEBUG', 'SLEEP', '1')</code> without awaiting it, wait 50 ms, then fire <code>health.ping()</code> on the separate <code>health</code> connection and measure how long that <code>O(1)</code> <code>PING</code> waits.</li>
  <li>Call <code>health.client('LIST')</code> and print <code>name</code>, <code>qbuf</code>, <code>qbuf-free</code>, <code>obl</code>, <code>oll</code>, <code>omem</code>, <code>cmd</code>, and <code>resp</code> for both connections, then run <code>SET labflow:audit:last ok</code> and inspect <code>INFO persistence</code>.</li>
  <li>Prove output-buffer eviction in action: temporarily lower the Pub/Sub limit with <code>CONFIG SET client-output-buffer-limit "pubsub 1mb 1mb 5"</code>, open a raw <code>node:net</code> socket named <code>labflow-slow-sub</code> that sends <code>SUBSCRIBE labflow:firehose</code> and immediately calls <code>socket.pause()</code> (so it stops reading), publish 64 KB messages from <code>health</code> until <code>CLIENT LIST</code> shows <code>omem &gt; 0</code> and then shows <code>labflow-slow-sub</code> evicted (<code>0</code> matching lines), and restore the original <code>client-output-buffer-limit</code> in <code>finally</code>.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Starter file: 02-single-thread-and-lifecycle.mjs</span>
import net from 'node:net';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const blocker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-blocker' });
  const health = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-health' });
  try {
    <span class="tok-comment">// TODO 1: INFO server + CONFIG GET client-output-buffer-limit &amp; appendfsync</span>
    <span class="tok-comment">// TODO 2: Time idle health.ping()</span>
    <span class="tok-comment">// TODO 3: Fire blocker.call('DEBUG', 'SLEEP', '1') without awaiting, wait 50 ms, time health.ping()</span>
    <span class="tok-comment">// TODO 4: Print CLIENT LIST fields (name, qbuf, qbuf-free, obl, oll, omem, cmd, resp) + SET &amp; INFO persistence</span>
    <span class="tok-comment">// TODO 5: Set pubsub limit to "pubsub 1mb 1mb 5", pause a net subscriber, publish 64 KB bursts to observe omem &gt; 0 then eviction, restore limit in finally</span>
  } finally {
    await Promise.allSettled([blocker.quit(), health.quit()]);
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output</strong> (measured on the authoring machine: macOS arm64, Node 26.8.1, Redis 8.2.2 — your <code>redis_version</code>, <code>multiplexing_api</code> [Linux/Docker shows <code>epoll</code>, macOS shows <code>kqueue</code>], millisecond timings, publish count before eviction, and <code>qbuf-free</code>/<code>aof_enabled</code> values will differ):</p>
<div class="out">=== INFO server ===
redis_version:8.2.2
multiplexing_api:kqueue
io_threads_active:0

=== Lifecycle configs ===
client-output-buffer-limit: normal 0 0 0 slave 268435456 67108864 60 pubsub 33554432 8388608 60
appendfsync: everysec

=== Single-thread blocking test ===
PING when idle: PONG in 0.14 ms
PING during DEBUG SLEEP 1: PONG in 949.46 ms

=== CLIENT LIST (key lifecycle fields) ===
name=labflow-blocker qbuf=0 qbuf-free=0 obl=0 oll=0 omem=0 cmd=debug resp=2
name=labflow-health qbuf=26 qbuf-free=20448 obl=0 oll=0 omem=0 cmd=client|list resp=2

=== Write vs durability ===
SET labflow:audit:last ok -&gt; OK
rdb_changes_since_last_save:1
aof_enabled:0

=== Slow Pub/Sub subscriber &amp; omem eviction ===
Mid-burst (omem &gt; 0): name=labflow-slow-sub qbuf=0 qbuf-free=0 obl=0 oll=1 omem=65560 cmd=subscribe resp=2
After 28 x 64KB publishes: labflow-slow-sub evicted by Redis (in CLIENT LIST = 0)</div>
<p>Look closely at three lessons hidden in that output:</p>
<ul>
  <li><strong>Single-thread blocking:</strong> <code>labflow-health</code> is a completely separate TCP connection running an <code>O(1)</code> <code>PING</code>, yet it stalled for ~950 ms because <code>labflow-blocker</code> held Redis's single execution thread.</li>
  <li><strong>Write vs durability (RDB/AOF):</strong> In our temporary test instance AOF is turned off (<code>aof_enabled:0</code>), so only <code>rdb_changes_since_last_save:1</code> increments: Redis returned <code>OK</code> immediately after updating RAM, before any disk write happened. Only when AOF is enabled (<code>appendonly yes</code>) does <code>appendfsync: everysec</code> take effect — and even then, writes are appended to an in-memory AOF buffer and flushed to disk by a background thread at most once per second, so <code>OK</code> still returns before data hits disk (<a href="/courses/redis/learn?lessonSlug=rd-1-2-vong-doi-lenh">Lesson 1.2</a> and <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Chapter 9</a>).</li>
  <li><strong>Output buffer limits:</strong> Under the default <code>normal 0 0 0</code>, regular clients have no output cap, whereas <code>pubsub</code> has a hard/soft cap (default 32 MB / 8 MB for 60 s). When we paused <code>labflow-slow-sub</code> under a 1 MB cap, its reply list grew (<code>oll=1 omem=65560</code>) and then Redis silently evicted it so one slow subscriber could not exhaust server RAM (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Chapter 8</a>).</li>
</ul>
<p><strong>Done when:</strong> Your <code>PING</code> latency during <code>DEBUG SLEEP 1</code> is at least 900 ms (vs under 5 ms when idle), <code>CLIENT LIST</code> clearly identifies <code>name=labflow-blocker</code> (<code>cmd=debug</code>) and <code>name=labflow-health</code>, and the slow subscriber shows <code>omem &gt; 0</code> mid-burst before disappearing from <code>CLIENT LIST</code> (with the original <code>client-output-buffer-limit</code> restored).</p>

<h4>Task 3 — Eliminate LabFlow's N+1 loop with MGET, chunked pipeline, and --pipe</h4>
<p><strong>Why this step:</strong> On LabFlow's room dashboard, looping 200 times with <code>await redis.get(...)</code> pays 200 network round trips (RTT) (<a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Lesson 1.4</a>; see also <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-1-redis-co-ban">Node.js 12.1</a>). In this task you apply all three rules from Lesson 1.4: prefer a multi-key command (<code>MGET</code>) when one exists, use a chunked <code>pipeline()</code> (100–1000 commands per chunk so you do not balloon server <code>omem</code> or monopolize the single thread) when mixing different commands, and never mistake a pipeline for an atomic transaction.</p>
<p><strong>What to do:</strong> Save the starter <code>03-pipeline-bench.mjs</code> below (which already provides <code>seedRooms</code>, <code>loadStatusesSequential</code>, and <code>loadDashboardSequential</code>) and complete the three TODOs plus the bulk-load script:</p>
<ol>
  <li>Write <code>loadStatusesMget(redis)</code> to fetch all 200 <code>labflow:room:1..200:status</code> keys in ONE <code>MGET</code> command, and compare against <code>loadStatusesSequential</code>.</li>
  <li>Write <code>loadDashboardPipelined(redis, chunkSize = 100)</code> to fetch both <code>HGETALL labflow:room:i:info</code> and <code>TTL labflow:room:i:status</code> for all 200 rooms (400 commands total) in chunks of at most 100 commands per pipeline, and compare against <code>loadDashboardSequential</code>.</li>
  <li>Write <code>testPipelineErrorIsolation(redis)</code> sending exactly 3 commands in one pipeline: (1) <code>SET labflow:pipe:a 1</code>, (2) <code>LPUSH labflow:pipe:a bad</code> (intentional <code>WRONGTYPE</code> on that same string key), and (3) <code>SET labflow:pipe:b 2</code>. Verify command #2 returns <code>WRONGTYPE</code> while command #3 STILL executes and writes <code>labflow:pipe:b = "2"</code>.</li>
  <li>Run a bulk-load script (<code>03b-bulk-pipe.mjs</code>) piping 2,000 raw RESP2 <code>SET</code> commands directly into <code>redis-cli --pipe</code> and check <code>DBSIZE</code>.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Starter file: 03-pipeline-bench.mjs (includes seedRooms &amp; slow sequential baselines)</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const ROOM_COUNT = 200;

async function seedRooms(redis) {
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    pipe.set(&#96;labflow:room:&#36;{i}:status&#96;, i % 3 === 0 ? 'booked' : 'available', 'EX', 300);
    pipe.hset(&#96;labflow:room:&#36;{i}:info&#96;, {
      name: &#96;Room-&#36;{i}&#96;,
      building: i &lt;= 100 ? 'Alpha' : 'Beta',
      seats: String(30 + (i % 20)),
    });
  }
  await pipe.exec();
}

async function loadStatusesSequential(redis) {
  const result = [];
  for (let i = 1; i &lt;= ROOM_COUNT; i++) result.push(await redis.get(&#96;labflow:room:&#36;{i}:status&#96;));
  return result;
}

async function loadStatusesMget(redis) {
  <span class="tok-comment">// TODO 1: fetch all 200 :status keys in ONE MGET</span>
  throw new Error('TODO 1');
}

async function loadDashboardSequential(redis) {
  const rooms = [];
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    const info = await redis.hgetall(&#96;labflow:room:&#36;{i}:info&#96;);
    const ttl = await redis.ttl(&#96;labflow:room:&#36;{i}:status&#96;);
    rooms.push({ id: i, info, ttl });
  }
  return rooms;
}

async function loadDashboardPipelined(redis, chunkSize = 100) {
  <span class="tok-comment">// TODO 2: fetch HGETALL + TTL for all 200 rooms in pipeline chunks of at most chunkSize commands</span>
  throw new Error('TODO 2');
}

async function testPipelineErrorIsolation(redis) {
  <span class="tok-comment">// TODO 3: pipeline SET labflow:pipe:a 1, LPUSH labflow:pipe:a bad (WRONGTYPE), SET labflow:pipe:b 2</span>
  throw new Error('TODO 3');
}</code></pre>
<p><strong>Expected output</strong> (measured on the authoring machine over loopback <code>127.0.0.1</code> — on a real VPS/container network with higher RTT the speedup is even larger; your millisecond timings and speedup ratios will differ; in section 3, <code>cmd 1</code> = <code>SET labflow:pipe:a 1</code>, <code>cmd 2</code> = <code>LPUSH labflow:pipe:a bad</code>, and <code>cmd 3</code> = <code>SET labflow:pipe:b 2</code>):</p>
<div class="out">=== Benchmark 1: Read 200 room statuses ===
Sequential GET x200 : 18.50 ms (count=200, room1=available)
Single MGET (200)   : 0.41 ms (count=200, room1=available)
Speedup (MGET vs seq): 44.9x

=== Benchmark 2: Read 200 rooms (HGETALL + TTL = 400 commands) ===
Sequential x400          : 22.37 ms (count=200, sample=Room-1)
Chunked pipeline (100/ch): 1.58 ms (count=200, sample=Room-1)
Speedup (pipe vs seq)    : 14.2x

=== Pipeline != Transaction (error isolation) ===
cmd 1: OK -&gt; OK
cmd 2: ERR WRONGTYPE
cmd 3: OK -&gt; OK
GET labflow:pipe:b after mid-pipeline WRONGTYPE = "2"</div>
<p>And the bulk-load output from <code>03b-bulk-pipe.mjs</code> (piping 2,000 RESP commands into <code>redis-cli --pipe</code>):</p>
<div class="out">All data transferred. Waiting for the last reply...
Last reply received from server.
errors: 0, replies: 2000
DBSIZE: 2000 (elapsed 10.1 ms)</div>
<p><strong>Done when:</strong> Both <code>MGET</code> and chunked <code>pipeline()</code> return the exact same data as the sequential versions (200 rooms, <code>room1=available</code>, <code>sample=Room-1</code>) and both run faster than their sequential loops (<code>speedup &gt; 1</code>; commonly <code>&gt; 5x</code> even on localhost), <code>cmd 2</code> reports <code>WRONGTYPE</code> while <code>labflow:pipe:b</code> equals <code>"2"</code>, and <code>redis-cli --pipe</code> reports <code>errors: 0, replies: 2000</code>.</p>

<h4>Task 4 — Incident fix: diagnose and repair hijacked and leaking connections</h4>
<p><strong>Why this step:</strong> Connection misuse is the #1 source of Node.js Redis bugs in production (<a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Lesson 1.5</a>). A single shared client handles concurrent regular commands via automatic pipelining, but <code>SUBSCRIBE</code> puts a RESP2 socket into subscriber mode and <code>BLPOP</code> parks the socket until data arrives or timeout expires. Meanwhile, calling <code>new Redis()</code> per request leaks sockets until Redis hits <code>maxclients</code> (default 10,000; covered deeper in <a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">Chapter 10</a>).</p>
<p><strong>Step 1 — Reproduce the incident first:</strong> Run the broken starter file <code>node 04-buggy-client.mjs</code> without changing a line. Confirm you see all three failures and inspect <code>INFO clients</code> (you can also run <code>redis-cli INFO clients | grep -E 'connected_clients|maxclients'</code> in a second terminal while the buggy script is open — expect ~19 including <code>redis-cli</code> itself — versus ~4 after the fix):</p>
<div class="out">=== Bug A: SUBSCRIBE on shared client ===
GET failed: Connection in subscriber mode, only subscriber commands may be used

=== Bug B: BLPOP blocking shared client ===
PING on same client waited: 1095.6 ms (reply=PONG)

=== Bug C: Connection leak (new Redis per request) ===
CLIENT LIST summary: total=18, subscriber_clients(sub&gt;=1)=1, leaked_clients=15
Hijacked client: name=labflow-api-buggy sub=1 cmd=subscribe resp=2
INFO clients: connected_clients:18 | maxclients:10000 | blocked_clients:0</div>
<p>Look at those last two lines: <code>sub=1 cmd=subscribe resp=2</code> is the exact fingerprint of a hijacked client, <code>leaked_clients=15</code> shows every request opening a zombie socket, and <code>INFO clients</code> reports <code>connected_clients:18</code> eating into <code>maxclients:10000</code>.</p>
<p><strong>Step 2 — Fix the code in <code>04-fixed-client.mjs</code>:</strong></p>
<ol>
  <li>Keep ONE shared client <code>api</code> (<code>connectionName: 'labflow-api'</code>) for all normal commands (<code>GET</code>, <code>SET</code>, <code>PUBLISH</code>, <code>PING</code>).</li>
  <li>Create a dedicated subscriber with <code>const sub = api.duplicate({ connectionName: 'labflow-sub' })</code> and subscribe to <code>labflow:room-events</code>; publish a test event from <code>api</code> and verify both <code>api.get(...)</code> and the subscriber callback succeed.</li>
  <li>Create a dedicated blocking worker with <code>const worker = api.duplicate({ connectionName: 'labflow-worker' })</code> for <code>BLPOP labflow:empty-queue 1</code>; measure <code>api.ping()</code> while <code>worker</code> is blocked in <code>BLPOP</code>.</li>
  <li>Reuse <code>api</code> across all 15 requests (that is what actually fixes the leak — never call <code>new Redis()</code> inside loops), then print both <code>CLIENT LIST</code> and <code>INFO clients</code> (<code>connected_clients</code>, <code>blocked_clients</code>, <code>maxclients</code>). As an <em>additional server-side safety net</em> (not a replacement for fixing the leak), test <code>CONFIG SET timeout 300</code> and check <code>tcp-keepalive</code>, then restore the original <code>timeout</code> (<code>0</code>) in <code>finally</code> so you do not mutate your shared local Redis instance.</li>
</ol>
<p><strong>Expected output</strong> (run <code>node 04-fixed-client.mjs</code>; exact <code>PING</code> ms varies on your machine, and <code>total</code>/<code>connected_clients</code> equals 3 if no other <code>redis-cli</code> is attached):</p>
<div class="out">=== Fix A: Dedicated subscriber via duplicate() ===
GET on shared api succeeded: available
Subscriber received event: labflow:room-events -&gt; room:A101:booked

=== Fix B: Dedicated blocking worker via duplicate() ===
PING on shared api while worker waits in BLPOP: PONG in 0.26 ms

=== Fix C: Reuse shared client across 15 requests ===
CLIENT LIST summary: total=3, labflow_clients=3
  name=labflow-api sub=0 cmd=client|list resp=2
  name=labflow-sub sub=1 cmd=subscribe resp=2
  name=labflow-worker sub=0 cmd=blpop resp=2
INFO clients: connected_clients:3 | maxclients:10000 | blocked_clients:1

Server safety net (restored to 0s on exit): timeout=300s, tcp-keepalive=300s</div>
<p><em>Also verify from the shell:</em> Run <code>redis-cli INFO clients | grep -E 'connected_clients|maxclients'</code> (and <code>redis-cli CONFIG GET maxclients</code>) to confirm your server's idle connection count is back down near 1–2 and <code>timeout</code> was cleanly restored to <code>0</code>.</p>
<p><strong>Done when:</strong> <code>GET</code> succeeds while <code>sub</code> receives the published event, <code>PING</code> finishes in under 10 ms while <code>worker</code> is blocked in <code>BLPOP</code> (down from ~1000 ms), <code>INFO clients</code> drops from <code>connected_clients:18</code> to <code>3</code> (with <code>blocked_clients:1</code>), and <code>CLIENT LIST</code> shows exactly 3 LabFlow connections (<code>labflow-api</code>, <code>labflow-sub</code> with <code>sub=1</code>, and <code>labflow-worker</code> with <code>cmd=blpop</code>) with zero leaked connections.</p>

<h4>Task 5 — Build a fail-fast cache wrapper that survives a stalled or dead Redis</h4>
<p><strong>Why this step:</strong> A cache is a speed optimization, never a single point of failure (<a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Lesson 1.5</a>; caching patterns continue in <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Chapter 6</a>). If Redis freezes behind a slow command or crashes during a VPS restart, waiting 30 seconds or letting an uncaught Redis exception bubble up kills the whole page. Remember also: a client-side timeout protects <em>your API's latency</em> — it does NOT cancel the command already running on the Redis server.</p>
<p><strong>What to do:</strong> Save the starter <code>05-resilient-cache.mjs</code> below (which already includes the 15 ms PostgreSQL simulator <code>fetchRoomsFromPostgres</code>, <code>dbCalls</code>, <code>DEAD_PORT = 19149</code>, and the four-scenario test driver) and complete <code>makeCacheClient</code> and <code>cached</code>:</p>
<ol>
  <li>Implement <code>makeCacheClient(port, name)</code> using <code>ioredis</code> with <code>lazyConnect: true</code>, <code>connectTimeout: 500</code>, <code>commandTimeout: 150</code>, <code>maxRetriesPerRequest: 1</code>, <code>enableOfflineQueue: false</code>, <code>retryStrategy: () =&gt; null</code> (for fast demo feedback; production uses bounded backoff), and an <code>'error'</code> listener so Node never crashes with an unhandled error event.</li>
  <li>Implement <code>cached(redis, key, ttlSec, compute)</code>: try <code>redis.get(key)</code> inside <code>try/catch</code>; on hit return <code>{ source: 'redis', data: JSON.parse(hit) }</code>; on error log a warning and fall through to <code>await compute()</code>; write the fresh value back with <code>redis.set(key, JSON.stringify(data), 'EX', ttlSec).catch(…)</code> without awaiting or failing the request, and return <code>{ source: 'db', data }</code>.</li>
  <li>Run all four scenarios plus a post-incident <code>CLIENT LIST</code> check: (1) healthy cache MISS (calls DB once), (2) healthy cache HIT (<code>dbCalls</code> unchanged), (3) BLOCKED — a second client <code>blocker</code> fires <code>blocker.call('DEBUG', 'SLEEP', '1')</code> without awaiting it, waits 30 ms, calls <code>cached(...)</code> (timing out near ~150 ms instead of waiting 1000 ms), then awaits <code>sleepPromise</code>, and (4) DOWN — connect to an unused closed port <code>19149</code> (override via <code>DEAD_REDIS_PORT</code> if occupied on your machine) by wrapping <code>await deadCache.connect().catch(() =&gt; {})</code> so startup failure does not abort the script, then call <code>cached(deadCache, …)</code> and confirm it fails fast and returns DB data.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Starter file: 05-resilient-cache.mjs (includes 15 ms DB mock &amp; 4-scenario harness)</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const DEAD_PORT = Number(process.env.DEAD_REDIS_PORT ?? 19149);

let dbCalls = 0;
async function fetchRoomsFromPostgres() {
  dbCalls++;
  await new Promise((r) =&gt; setTimeout(r, 15)); <span class="tok-comment">// Simulated 15 ms PostgreSQL query</span>
  return [
    { id: 'A101', status: 'available', seats: 40 },
    { id: 'A102', status: 'booked', seats: 35 },
  ];
}

export function makeCacheClient(port, name) {
  <span class="tok-comment">// TODO 1: return fail-fast ioredis client + attach client.on('error', () =&gt; {})</span>
  throw new Error('TODO 1');
}

export async function cached(redis, key, ttlSec, compute) {
  <span class="tok-comment">// TODO 2: try redis.get, fallback to compute(), fire-and-forget redis.set(...).catch(...)</span>
  throw new Error('TODO 2');
}

async function main() {
  const liveCache = makeCacheClient(PORT, 'labflow-cache');
  const blocker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-blocker' });
  const deadCache = makeCacheClient(DEAD_PORT, 'labflow-cache-dead');
  try {
    await liveCache.connect();
    await liveCache.del('labflow:dashboard:rooms');

    <span class="tok-comment">// 1) MISS &amp; 2) HIT</span>
    const t1 = performance.now();
    const r1 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;1) MISS (Redis healthy) : source=&#36;{r1.source}, rooms=&#36;{r1.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t1).toFixed(1)} ms&#96;);
    await new Promise((r) =&gt; setTimeout(r, 20));

    const t2 = performance.now();
    const r2 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;2) HIT  (Redis healthy) : source=&#36;{r2.source}, rooms=&#36;{r2.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t2).toFixed(1)} ms&#96;);

    <span class="tok-comment">// 3) BLOCKED: second client runs DEBUG SLEEP 1 without awaiting</span>
    const sleepPromise = blocker.call('DEBUG', 'SLEEP', '1');
    await new Promise((r) =&gt; setTimeout(r, 30));
    const t3 = performance.now();
    const r3 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;3) BLOCKED (1s sleep)   : source=&#36;{r3.source}, rooms=&#36;{r3.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t3).toFixed(1)} ms&#96;);
    await sleepPromise;

    <span class="tok-comment">// 4) DOWN: catch connect() error on closed port 19149, then call cached()</span>
    await deadCache.connect().catch(() =&gt; {});
    const t4 = performance.now();
    const r4 = await cached(deadCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;4) DOWN (Redis stopped) : source=&#36;{r4.source}, rooms=&#36;{r4.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t4).toFixed(1)} ms&#96;);
    await new Promise((r) =&gt; setTimeout(r, 30));

    <span class="tok-comment">// Post-incident CLIENT LIST check</span>
    const list = await blocker.client('LIST');
    const labflowClients = list.trim().split('&#92;n').filter((l) =&gt; l.includes('name=labflow-'));
    console.log(&#96;&#92;nPost-incident CLIENT LIST (&#36;{labflowClients.length} LabFlow clients):&#96;);
    for (const l of labflowClients) {
      console.log(' ', l.split(' ').filter((f) =&gt; /^(name|cmd|omem|idle)=/.test(f)).join(' '));
    }
  } finally {
    deadCache.disconnect();
    await Promise.allSettled([liveCache.quit(), blocker.quit()]);
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Expected output</strong> (run <code>node 05-resilient-cache.mjs</code>; exact millisecond values vary slightly by machine):</p>
<div class="out">1) MISS (Redis healthy) : source=db, rooms=2, dbCalls=1, 16.4 ms
2) HIT  (Redis healthy) : source=redis, rooms=2, dbCalls=1, 0.3 ms
[cache-warn] read failed (Command timed out), falling back to DB
3) BLOCKED (1s sleep)   : source=db, rooms=2, dbCalls=2, 168.4 ms
[cache-warn] write failed (Command timed out)
[cache-warn] read failed (Connection is closed.), falling back to DB
[cache-warn] write failed (Connection is closed.)
4) DOWN (Redis stopped) : source=db, rooms=2, dbCalls=3, 15.3 ms

Post-incident CLIENT LIST (2 LabFlow clients):
  name=labflow-blocker idle=0 omem=0 cmd=client|list
  name=labflow-cache idle=0 omem=0 cmd=set</div>
<p>Notice two subtle details in that output: first, the <code>[cache-warn] write failed</code> lines arrive asynchronously after line <code>3)</code> (or before line <code>4)</code>) because <code>redis.set(...)</code> is fire-and-forget (not <code>await</code>ed) — their exact order may shift slightly on your machine, as long as each scenario prints the right <code>source</code> and <code>dbCalls</code>. Second, the post-incident <code>CLIENT LIST</code> still shows <code>name=labflow-cache ... cmd=set</code> with zero leaked sockets — proving Redis still ran the command after <code>DEBUG SLEEP 1</code> ended even though our client timed out at 150 ms!</p>
<p><em>Optional extra test:</em> Run <code>docker stop lab-redis</code> and point <code>liveCache</code> at port 6379 to verify your wrapper handles a real stopped container identically, then bring it back with <code>docker start lab-redis</code>.</p>
<p><strong>Done when:</strong> Scenario 1 hits DB (<code>dbCalls=1</code>), Scenario 2 hits Redis (<code>dbCalls</code> stays <code>1</code>), Scenario 3 falls back to DB in under 300 ms even though Redis slept for 1000 ms, Scenario 4 returns valid room data from DB with zero unhandled rejections or uncaught exceptions, and the post-incident <code>CLIENT LIST</code> shows only your 2 expected LabFlow clients (no leaked sockets).</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>lazyConnect: true</code> + <code>await connect()</code> when setting <code>enableOfflineQueue: false</code>.</strong> By default <code>ioredis</code> queues commands issued during the first few milliseconds while the TCP handshake is still finishing. The moment you disable the offline queue (<code>enableOfflineQueue: false</code>) so a dead Redis fails fast, calling <code>await redis.get(...)</code> immediately after <code>new Redis(...)</code> fails with <code>Stream isn't writeable and enableOfflineQueue options is false</code> even when Redis is healthy! Always pair <code>enableOfflineQueue: false</code> with <code>lazyConnect: true</code> and <code>await redis.connect()</code> during server startup (or wait for the <code>'ready'</code> event).</p></div>
<ul>
  <li><strong>Symptom:</strong> <code>ERR DEBUG command not allowed</code> in Task 2 or Task 5. &rarr; <strong>Cause:</strong> Redis 7+ disables <code>DEBUG</code> commands by default, and Docker port forwarding reaches the container via the Docker bridge IP (not loopback), so <code>--enable-debug-command local</code> rejects commands sent from your host. &rarr; <strong>Fix:</strong> Start the temporary Docker container bound to <code>127.0.0.1:6379:6379</code> with <code>redis-server --enable-debug-command yes</code> (use <code>--enable-debug-command local</code> only when running <code>redis-server</code> natively on your host — never enable <code>DEBUG</code> in production!).</li>
  <li><strong>Symptom:</strong> Task 1 hangs forever or Redis returns <code>ERR Protocol error</code> when sending Vietnamese room names like <code>"Phòng Lab A101"</code>. &rarr; <strong>Cause:</strong> Using JavaScript <code>str.length</code> (14 UTF-16 code units) instead of <code>Buffer.byteLength(str, 'utf8')</code> (15 bytes) in the <code>&#36;&lt;len&gt;</code> bulk-string header, so Redis stops reading one byte early and misreads the next byte as a protocol frame. &rarr; <strong>Fix:</strong> Always compute RESP bulk lengths with <code>Buffer.byteLength(str, 'utf8')</code>.</li>
  <li><strong>Symptom:</strong> Node crashes with <code>[ioredis] Unhandled error event: Error: connect ECONNREFUSED</code> in Task 5 when testing the dead Redis port. &rarr; <strong>Cause:</strong> <code>ioredis</code> extends Node's <code>EventEmitter</code>; emitting <code>'error'</code> with zero listeners terminates the Node process. &rarr; <strong>Fix:</strong> Always attach <code>client.on('error', (err) =&gt; { /* log safely */ })</code> right after constructing the client.</li>
  <li><strong>Symptom:</strong> Sending all 100,000 keys in ONE giant <code>redis.pipeline()</code> causes latency spikes for other clients and a large <code>omem</code> on the server; the connection is not cut under the default <code>normal 0 0 0</code> limit (so RAM keeps growing). &rarr; <strong>Cause:</strong> Redis buffers all 100,000 replies in server RAM (<code>omem</code>) and executes the queued burst without yielding on its single thread. &rarr; <strong>Fix:</strong> Chunk pipelines into 100–1000 commands per batch as in Task 3.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open one hint layer at a time only when stuck.</p>
<details><summary>Hint 1 — Mental model &amp; direction</summary>
<ul>
  <li><strong>Task 1:</strong> Every command sent to Redis is a RESP2 Array of Bulk Strings. Count bytes with UTF-8, terminate every line with <code>&#92;r&#92;n</code>, and remember that RESP3 is switched on per connection via <code>HELLO 3</code>.</li>
  <li><strong>Task 2:</strong> Launch <code>blocker.call('DEBUG', 'SLEEP', '1')</code> WITHOUT awaiting it immediately, wait 50 ms so Redis starts sleeping, then time <code>await health.ping()</code> on the second connection before awaiting the sleep promise.</li>
  <li><strong>Task 3:</strong> Same command on many keys &rarr; <code>MGET</code>. Different commands per item (<code>HGETALL</code> + <code>TTL</code>) &rarr; slice the loop into batches of 50 rooms (= 100 commands) per <code>redis.pipeline()</code>.</li>
  <li><strong>Task 4:</strong> Separate roles by socket: 1 shared client for all regular commands, <code>duplicate()</code> for Pub/Sub, <code>duplicate()</code> for blocking list commands. Never instantiate <code>new Redis()</code> inside a request loop.</li>
  <li><strong>Task 5:</strong> Wrap only the cache <code>get</code> in <code>try/catch</code>; fire the cache <code>set</code> with <code>.catch(...)</code> so a write error never rejects the caller's promise.</li>
</ul>
</details>
<details><summary>Hint 2 — Key APIs &amp; Redis commands to use</summary>
<ul>
  <li><strong>Task 1:</strong> <code>Buffer.byteLength(String(arg), 'utf8')</code>; <code>rawErrorLine.replace(/^-/, '').trim().split(/&#92;s+/)[0]</code>.</li>
  <li><strong>Task 2:</strong> <code>await health.info('server')</code>, <code>await health.config('GET', 'client-output-buffer-limit')</code>, <code>await health.config('GET', 'appendfsync')</code>, <code>await health.client('LIST')</code>, plus <code>await health.config('SET', 'client-output-buffer-limit', 'pubsub 1mb 1mb 5')</code> and <code>slowSocket.pause()</code> (restoring the original limit in <code>finally</code>).</li>
  <li><strong>Task 3:</strong> <code>await redis.mget(...keys)</code>; <code>const replies = await pipe.exec()</code> returns <code>[[err, value], ...]</code> where each element corresponds to one queued command in order.</li>
  <li><strong>Task 4:</strong> <code>const sub = api.duplicate({ connectionName: 'labflow-sub' })</code>; <code>sub.on('message', (ch, msg) =&gt; ...)</code>; <code>await api.publish('labflow:room-events', 'room:A101:booked')</code>; <code>await api.info('clients')</code>; and as a safety-net check, save original <code>timeout</code>, set <code>300</code>, then restore it in <code>finally</code>.</li>
  <li><strong>Task 5:</strong> <code>new Redis({ lazyConnect: true, connectTimeout: 500, commandTimeout: 150, maxRetriesPerRequest: 1, enableOfflineQueue: false, retryStrategy: () =&gt; null })</code>.</li>
</ul>
</details>
<details><summary>Hint 3 — Near-solution snippets for the trickiest parts</summary>
<pre><code class="language-javascript"><span class="tok-comment">// Task 1: RESP2 command encoder</span>
export function encodeRespCommand(args) {
  let out = &#96;*&#36;{args.length}&#92;r&#92;n&#96;;
  for (const arg of args) {
    const str = String(arg);
    out += &#96;&#36;&#36;{Buffer.byteLength(str, 'utf8')}&#92;r&#92;n&#36;{str}&#92;r&#92;n&#96;;
  }
  return out;
}

<span class="tok-comment">// Task 3: Chunked pipeline loop (2 commands per room -&gt; roomsPerChunk = chunkSize / 2)</span>
const roomsPerChunk = Math.max(1, Math.floor(chunkSize / 2));
for (let start = 1; start &lt;= ROOM_COUNT; start += roomsPerChunk) {
  const end = Math.min(ROOM_COUNT, start + roomsPerChunk - 1);
  const pipe = redis.pipeline();
  for (let i = start; i &lt;= end; i++) {
    pipe.hgetall(&#96;labflow:room:&#36;{i}:info&#96;);
    pipe.ttl(&#96;labflow:room:&#36;{i}:status&#96;);
  }
  const replies = await pipe.exec(); <span class="tok-comment">// pair replies[idx] and replies[idx + 1]</span>
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1: Raw RESP2/RESP3 encoder, UTF-8 byte length &amp; error-code parser</td><td>2</td><td><code>01-resp-client.mjs</code> uses only <code>node:net</code>, prints all 5 RESP2 prefixes, shows <code>14</code> chars vs <code>15</code> bytes matching <code>STRLEN</code>, parses <code>WRONGTYPE</code>, and prints <code>%2</code> under <code>HELLO 3</code>.</td></tr>
    <tr><td>Task 2: Single-thread stall measurement, <code>CLIENT LIST</code> audit &amp; <code>omem</code> eviction</td><td>2</td><td>Idle <code>PING</code> &lt; 5 ms vs blocked <code>PING</code> &gt; 900 ms during <code>DEBUG SLEEP 1</code>; script prints <code>multiplexing_api</code>, <code>client-output-buffer-limit</code>, <code>appendfsync</code>, both named clients in <code>CLIENT LIST</code>, and proves <code>omem &gt; 0</code> followed by eviction of <code>labflow-slow-sub</code> (restoring the original limit).</td></tr>
    <tr><td>Task 3: <code>MGET</code>, chunked <code>pipeline()</code>, error isolation &amp; <code>--pipe</code> bulk load</td><td>2</td><td>Both optimized readers match sequential results (200 rooms, <code>room1=available</code>, <code>sample=Room-1</code>) with <code>speedup &gt; 1</code>; mid-pipeline <code>WRONGTYPE</code> on <code>labflow:pipe:a</code> does not stop command #3 (<code>labflow:pipe:b == "2"</code>); <code>redis-cli --pipe</code> loads 2,000 keys with <code>errors: 0</code>.</td></tr>
    <tr><td>Task 4: Reproduce &amp; fix <code>SUBSCRIBE</code> hijack, <code>BLPOP</code> block &amp; socket leak</td><td>2</td><td>Buggy script reproduces all 3 errors and shows <code>connected_clients:18</code>; fixed script runs <code>GET</code> + <code>PUBLISH</code> + <code>PING</code> (&lt; 10 ms) cleanly while <code>BLPOP</code> waits, with exactly 3 LabFlow sockets in <code>CLIENT LIST</code> / <code>INFO clients</code> and restored <code>timeout</code>.</td></tr>
    <tr><td>Task 5: Fail-fast <code>cached()</code> wrapper surviving blocked &amp; dead Redis</td><td>2</td><td>MISS calls DB once, HIT skips DB, blocked Redis times out near 150 ms and falls back to DB, dead port fails fast (&lt; 50 ms) with zero unhandled errors, and post-incident <code>CLIENT LIST</code> confirms no leaked sockets.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Pass threshold: &ge; 8/10 with zero leaked sockets or unhandled error crashes.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below are the complete reference implementations for all five tasks plus the rationale behind every design decision. All scripts were executed against Redis 8.2.2 on macOS arm64 (Node 26.8.1) to produce the outputs shown in the tasks above.</p>

<h4>1. Reference solution — <code>01-resp-client.mjs</code></h4>
<pre><code class="language-javascript">import net from 'node:net';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export function encodeRespCommand(args) {
  let out = &#96;*&#36;{args.length}&#92;r&#92;n&#96;;
  for (const arg of args) {
    const str = String(arg);
    const bytes = Buffer.byteLength(str, 'utf8');
    out += &#96;&#36;&#36;{bytes}&#92;r&#92;n&#36;{str}&#92;r&#92;n&#96;;
  }
  return out;
}

export function getRedisErrorCode(rawErrorLine) {
  const trimmed = rawErrorLine.replace(/^-/, '').trim();
  return trimmed.split(/&#92;s+/)[0] ?? '';
}

function sendRaw(commands) {
  return new Promise((resolve, reject) =&gt; {
    const socket = net.createConnection({ host: '127.0.0.1', port: PORT });
    let data = '';
    socket.on('connect', () =&gt; {
      for (const args of commands) socket.write(encodeRespCommand(args));
      socket.write(encodeRespCommand(['QUIT']));
    });
    socket.on('data', (chunk) =&gt; { data += chunk.toString('utf8'); });
    socket.on('end', () =&gt; resolve(data));
    socket.on('error', reject);
  });
}

async function main() {
  const roomName = 'Phòng Lab A101';
  console.log(&#96;Original string: "&#36;{roomName}" | JS .length = &#36;{roomName.length} | UTF-8 bytes = &#36;{Buffer.byteLength(roomName, 'utf8')}&#96;);
  const resp2Raw = await sendRaw([
    ['PING'],
    ['SET', 'labflow:room:A101:name', roomName],
    ['GET', 'labflow:room:A101:name'],
    ['STRLEN', 'labflow:room:A101:name'],
    ['LPUSH', 'labflow:room:A101:name', 'x'],
    ['HSET', 'labflow:room:A101:meta', 'status', 'available', 'seats', '40'],
    ['HGETALL', 'labflow:room:A101:meta'],
  ]);
  console.log('&#92;n--- RESP2 raw replies ---');
  for (const line of resp2Raw.split('&#92;r&#92;n').filter(Boolean)) console.log(line);

  const errLine = resp2Raw.split('&#92;r&#92;n').find((l) =&gt; l.startsWith('-')) ?? '';
  console.log(&#96;&#92;nParsed error code (first token): &#36;{getRedisErrorCode(errLine)}&#96;);

  const resp3Raw = await sendRaw([['HELLO', '3'], ['HGETALL', 'labflow:room:A101:meta']]);
  const resp3Lines = resp3Raw.split('&#92;r&#92;n').filter(Boolean);
  const mapStart = resp3Lines.findIndex((l) =&gt; l.startsWith('%2'));
  console.log('&#92;n--- RESP3 HGETALL reply (starts with %2 Map) ---');
  console.log(resp3Lines.slice(mapStart, mapStart + 9).join('&#92;n'));
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Why:</strong> Using <code>Buffer.byteLength</code> makes RESP binary-safe for UTF-8 Vietnamese text or images. Sending <code>QUIT</code> at the end tells Redis to flush all buffered replies and close the socket cleanly so the <code>'end'</code> event fires reliably.</p>

<h4>2. Reference solution — <code>02-single-thread-and-lifecycle.mjs</code></h4>
<pre><code class="language-javascript">import net from 'node:net';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function parseClientList(raw, filterFn) {
  return raw
    .trim()
    .split('&#92;n')
    .filter(filterFn)
    .map((l) =&gt;
      l
        .split(' ')
        .filter((f) =&gt; /^(name|qbuf|qbuf-free|obl|oll|omem|cmd|resp)=/.test(f))
        .join(' '),
    );
}

async function main() {
  const blocker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-blocker' });
  const health = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-health' });
  let origOutBufLimit = null;
  let slowSocket = null;

  try {
    const infoServer = await health.info('server');
    const serverLines = infoServer
      .split('&#92;r&#92;n')
      .filter((l) =&gt; /^(redis_version|multiplexing_api|io_threads_active):/.test(l));
    console.log('=== INFO server ===');
    console.log(serverLines.join('&#92;n'));

    const [, outBufLimit] = await health.config('GET', 'client-output-buffer-limit');
    origOutBufLimit = outBufLimit;
    const [, appendfsync] = await health.config('GET', 'appendfsync');
    console.log('&#92;n=== Lifecycle configs ===');
    console.log('client-output-buffer-limit:', outBufLimit);
    console.log('appendfsync:', appendfsync);

    const tIdle = performance.now();
    const pongIdle = await health.ping();
    console.log('&#92;n=== Single-thread blocking test ===');
    console.log(&#96;PING when idle: &#36;{pongIdle} in &#36;{(performance.now() - tIdle).toFixed(2)} ms&#96;);

    const sleepPromise = blocker.call('DEBUG', 'SLEEP', '1');
    await new Promise((r) =&gt; setTimeout(r, 50));
    const tBlocked = performance.now();
    const pongBlocked = await health.ping();
    const blockedMs = performance.now() - tBlocked;
    await sleepPromise;
    console.log(&#96;PING during DEBUG SLEEP 1: &#36;{pongBlocked} in &#36;{blockedMs.toFixed(2)} ms&#96;);

    const rawList = await health.client('LIST');
    console.log('&#92;n=== CLIENT LIST (key lifecycle fields) ===');
    for (const line of parseClientList(rawList, (l) =&gt; l.includes('name=labflow-'))) console.log(line);

    const setRes = await health.set('labflow:audit:last', 'ok');
    const persistInfo = await health.info('persistence');
    const persistLines = persistInfo
      .split('&#92;r&#92;n')
      .filter((l) =&gt; /^(aof_enabled|rdb_changes_since_last_save):/.test(l));
    console.log('&#92;n=== Write vs durability ===');
    console.log('SET labflow:audit:last ok -&gt;', setRes);
    console.log(persistLines.join('&#92;n'));

    console.log('&#92;n=== Slow Pub/Sub subscriber &amp; omem eviction ===');
    await health.config('SET', 'client-output-buffer-limit', 'pubsub 1mb 1mb 5');
    slowSocket = net.createConnection({ host: '127.0.0.1', port: PORT });
    slowSocket.on('error', () =&gt; {});
    await new Promise((resolve) =&gt; {
      slowSocket.once('connect', () =&gt; {
        slowSocket.write(
          '*3&#92;r&#92;n&#36;6&#92;r&#92;nCLIENT&#92;r&#92;n&#36;7&#92;r&#92;nSETNAME&#92;r&#92;n&#36;16&#92;r&#92;nlabflow-slow-sub&#92;r&#92;n' +
            '*2&#92;r&#92;n&#36;9&#92;r&#92;nSUBSCRIBE&#92;r&#92;n&#36;16&#92;r&#92;nlabflow:firehose&#92;r&#92;n',
        );
        setTimeout(resolve, 40);
      });
    });
    slowSocket.pause(); <span class="tok-comment">// Stop reading to force server omem growth</span>

    const chunk = 'x'.repeat(64 * 1024);
    let sawOmem = null;
    for (let i = 1; i &lt;= 40; i++) {
      await health.publish('labflow:firehose', chunk);
      const snap = parseClientList(await health.client('LIST'), (l) =&gt; l.includes('name=labflow-slow-sub'));
      if (snap.length === 1) {
        const m = snap[0].match(/omem=(&#92;d+)/);
        if (m &amp;&amp; Number(m[1]) &gt; 0 &amp;&amp; !sawOmem) sawOmem = snap[0];
      } else if (snap.length === 0) {
        console.log('Mid-burst (omem &gt; 0):', sawOmem ?? '(evicted immediately on burst)');
        console.log(&#96;After &#36;{i} x 64KB publishes: labflow-slow-sub evicted by Redis (in CLIENT LIST = 0)&#96;);
        break;
      }
    }
  } finally {
    if (slowSocket) slowSocket.destroy();
    if (origOutBufLimit) await health.config('SET', 'client-output-buffer-limit', origOutBufLimit).catch(() =&gt; {});
    await Promise.allSettled([blocker.quit(), health.quit()]);
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Why:</strong> Launching <code>DEBUG SLEEP 1</code> without awaiting it immediately lets <code>health.ping()</code> arrive mid-sleep on a separate TCP socket, proving that blocking happens on Redis's single execution thread. Pausing a raw TCP subscriber proves how <code>omem</code> climbs and triggers silent eviction under <code>client-output-buffer-limit</code>, while restoring the original config in <code>finally</code> keeps your local Redis clean.</p>

<h4>3. Reference solution — <code>03-pipeline-bench.mjs</code> &amp; <code>03b-bulk-pipe.mjs</code></h4>
<pre><code class="language-javascript"><span class="tok-comment">// 03-pipeline-bench.mjs — complete reference solution</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const ROOM_COUNT = 200;

async function seedRooms(redis) {
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    pipe.set(&#96;labflow:room:&#36;{i}:status&#96;, i % 3 === 0 ? 'booked' : 'available', 'EX', 300);
    pipe.hset(&#96;labflow:room:&#36;{i}:info&#96;, {
      name: &#96;Room-&#36;{i}&#96;,
      building: i &lt;= 100 ? 'Alpha' : 'Beta',
      seats: String(30 + (i % 20)),
    });
  }
  await pipe.exec();
}

async function loadStatusesSequential(redis) {
  const result = [];
  for (let i = 1; i &lt;= ROOM_COUNT; i++) result.push(await redis.get(&#96;labflow:room:&#36;{i}:status&#96;));
  return result;
}

async function loadStatusesMget(redis) {
  const keys = Array.from({ length: ROOM_COUNT }, (_, idx) =&gt; &#96;labflow:room:&#36;{idx + 1}:status&#96;);
  return redis.mget(...keys);
}

async function loadDashboardSequential(redis) {
  const rooms = [];
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    const info = await redis.hgetall(&#96;labflow:room:&#36;{i}:info&#96;);
    const ttl = await redis.ttl(&#96;labflow:room:&#36;{i}:status&#96;);
    rooms.push({ id: i, info, ttl });
  }
  return rooms;
}

async function loadDashboardPipelined(redis, chunkSize = 100) {
  const rooms = [];
  const roomsPerChunk = Math.max(1, Math.floor(chunkSize / 2));
  for (let start = 1; start &lt;= ROOM_COUNT; start += roomsPerChunk) {
    const end = Math.min(ROOM_COUNT, start + roomsPerChunk - 1);
    const pipe = redis.pipeline();
    for (let i = start; i &lt;= end; i++) {
      pipe.hgetall(&#96;labflow:room:&#36;{i}:info&#96;);
      pipe.ttl(&#96;labflow:room:&#36;{i}:status&#96;);
    }
    const replies = await pipe.exec();
    for (let idx = 0; idx &lt; replies.length; idx += 2) {
      const [errInfo, info] = replies[idx];
      const [errTtl, ttl] = replies[idx + 1];
      if (errInfo) throw errInfo;
      if (errTtl) throw errTtl;
      rooms.push({ id: start + idx / 2, info, ttl });
    }
  }
  return rooms;
}

async function testPipelineErrorIsolation(redis) {
  await redis.del('labflow:pipe:a', 'labflow:pipe:b');
  const pipe = redis.pipeline();
  pipe.set('labflow:pipe:a', '1');
  pipe.lpush('labflow:pipe:a', 'bad'); <span class="tok-comment">// Wrong type on labflow:pipe:a -&gt; WRONGTYPE</span>
  pipe.set('labflow:pipe:b', '2');
  const results = await pipe.exec();
  const afterB = await redis.get('labflow:pipe:b');
  return { results, afterB };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-bench' });
  try {
    await seedRooms(redis);

    console.log('=== Benchmark 1: Read 200 room statuses ===');
    const t0 = performance.now();
    const s1 = await loadStatusesSequential(redis);
    const seqStatusMs = performance.now() - t0;
    const t1 = performance.now();
    const s2 = await loadStatusesMget(redis);
    const mgetMs = performance.now() - t1;
    console.log(&#96;Sequential GET x200 : &#36;{seqStatusMs.toFixed(2)} ms (count=&#36;{s1.length}, room1=&#36;{s1[0]})&#96;);
    console.log(&#96;Single MGET (200)   : &#36;{mgetMs.toFixed(2)} ms (count=&#36;{s2.length}, room1=&#36;{s2[0]})&#96;);
    console.log(&#96;Speedup (MGET vs seq): &#36;{(seqStatusMs / mgetMs).toFixed(1)}x&#96;);

    console.log('&#92;n=== Benchmark 2: Read 200 rooms (HGETALL + TTL = 400 commands) ===');
    const t2 = performance.now();
    const d1 = await loadDashboardSequential(redis);
    const seqDashMs = performance.now() - t2;
    const t3 = performance.now();
    const d2 = await loadDashboardPipelined(redis, 100);
    const pipeDashMs = performance.now() - t3;
    console.log(&#96;Sequential x400          : &#36;{seqDashMs.toFixed(2)} ms (count=&#36;{d1.length}, sample=&#36;{d1[0].info.name})&#96;);
    console.log(&#96;Chunked pipeline (100/ch): &#36;{pipeDashMs.toFixed(2)} ms (count=&#36;{d2.length}, sample=&#36;{d2[0].info.name})&#96;);
    console.log(&#96;Speedup (pipe vs seq)    : &#36;{(seqDashMs / pipeDashMs).toFixed(1)}x&#96;);

    console.log('&#92;n=== Pipeline != Transaction (error isolation) ===');
    const { results, afterB } = await testPipelineErrorIsolation(redis);
    results.forEach(([err, val], i) =&gt; {
      console.log(&#96;cmd &#36;{i + 1}: &#36;{err ? 'ERR ' + err.message.split(' ')[0] : 'OK -&gt; ' + val}&#96;);
    });
    console.log(&#96;GET labflow:pipe:b after mid-pipeline WRONGTYPE = "&#36;{afterB}"&#96;);
  } finally {
    await redis.quit();
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// 03b-bulk-pipe.mjs — Bulk-seed 2,000 keys via redis-cli --pipe</span>
import { spawnSync } from 'node:child_process';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const TOTAL = 2000;

let payload = '';
for (let i = 1; i &lt;= TOTAL; i++) {
  const k = &#96;labflow:bulk:&#36;{i}&#96;;
  const v = &#96;ready-&#36;{i}&#96;;
  payload += &#96;*3&#92;r&#92;n&#36;3&#92;r&#92;nSET&#92;r&#92;n&#36;&#36;{Buffer.byteLength(k)}&#92;r&#92;n&#36;{k}&#92;r&#92;n&#36;&#36;{Buffer.byteLength(v)}&#92;r&#92;n&#36;{v}&#92;r&#92;n&#96;;
}

const t0 = performance.now();
const res = spawnSync('redis-cli', ['-p', String(PORT), '--pipe'], {
  input: payload,
  encoding: 'utf8',
});
const elapsedMs = performance.now() - t0;

console.log(res.stdout.trim());
if (res.stderr.trim()) console.log(res.stderr.trim());

const dbsize = spawnSync('redis-cli', ['-p', String(PORT), 'DBSIZE'], { encoding: 'utf8' });
console.log(&#96;DBSIZE: &#36;{dbsize.stdout.trim()} (elapsed &#36;{elapsedMs.toFixed(1)} ms)&#96;);</code></pre>
<p><strong>Why:</strong> <code>MGET</code> sends one command and receives one reply, beating even a pipeline when all keys use the same operation. When mixing <code>HGETALL</code> and <code>TTL</code>, chunking at 100 commands bounds both server output buffer memory (<code>omem</code>) and the time spent holding Redis's single thread. For one-off bulk imports, streaming raw RESP frames into <code>redis-cli --pipe</code> saturates the socket without per-command round trips.</p>

<h4>4. Reference solution — <code>04-fixed-client.mjs</code></h4>
<pre><code class="language-javascript">import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  <span class="tok-comment">// One shared client for all normal commands + dedicated duplicate() sockets for SUBSCRIBE &amp; BLPOP</span>
  const api = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api' });
  const sub = api.duplicate({ connectionName: 'labflow-sub' });
  const worker = api.duplicate({ connectionName: 'labflow-worker' });
  let origTimeout = null;

  try {
    await api.set('labflow:room:A101:status', 'available');

    console.log('=== Fix A: Dedicated subscriber via duplicate() ===');
    const received = [];
    sub.on('message', (channel, message) =&gt; {
      received.push(&#96;&#36;{channel} -&gt; &#36;{message}&#96;);
    });
    await sub.subscribe('labflow:room-events');

    const status = await api.get('labflow:room:A101:status');
    await api.publish('labflow:room-events', 'room:A101:booked');
    await new Promise((r) =&gt; setTimeout(r, 30));
    console.log(&#96;GET on shared api succeeded: &#36;{status}&#96;);
    console.log(&#96;Subscriber received event: &#36;{received[0]}&#96;);

    console.log('&#92;n=== Fix B: Dedicated blocking worker via duplicate() ===');
    const blpopPromise = worker.blpop('labflow:empty-queue', 1);
    await new Promise((r) =&gt; setTimeout(r, 20));
    const t0 = performance.now();
    const pingRes = await api.ping();
    console.log(&#96;PING on shared api while worker waits in BLPOP: &#36;{pingRes} in &#36;{(performance.now() - t0).toFixed(2)} ms&#96;);

    console.log('&#92;n=== Fix C: Reuse shared client across 15 requests ===');
    for (let i = 1; i &lt;= 15; i++) await api.get('labflow:room:A101:status');

    const list = await api.client('LIST');
    const lines = list.trim().split('&#92;n');
    const labflowLines = lines.filter((l) =&gt; l.includes('name=labflow-'));
    console.log(&#96;CLIENT LIST summary: total=&#36;{lines.length}, labflow_clients=&#36;{labflowLines.length}&#96;);
    for (const l of labflowLines) {
      const fields = l.split(' ').filter((f) =&gt; /^(name|sub|cmd|resp)=/.test(f)).join(' ');
      console.log(' ', fields);
    }
    const infoClients = await api.info('clients');
    const clientStats = infoClients
      .split('&#92;r&#92;n')
      .filter((l) =&gt; /^(connected_clients|blocked_clients|maxclients):/.test(l))
      .join(' | ');
    console.log('INFO clients:', clientStats);

    <span class="tok-comment">// Additional server-side safety net (NOT a substitute for fixing the leak) — restored in finally</span>
    [, origTimeout] = await api.config('GET', 'timeout');
    await api.config('SET', 'timeout', '300');
    const [, serverTimeout] = await api.config('GET', 'timeout');
    const [, tcpKeepalive] = await api.config('GET', 'tcp-keepalive');
    console.log(&#96;&#92;nServer safety net (restored to &#36;{origTimeout}s on exit): timeout=&#36;{serverTimeout}s, tcp-keepalive=&#36;{tcpKeepalive}s&#96;);

    await blpopPromise;
  } finally {
    if (origTimeout !== null) await api.config('SET', 'timeout', origTimeout).catch(() =&gt; {});
    await Promise.allSettled([sub.disconnect(), worker.quit(), api.quit()]);
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Why:</strong> Naming every connection with <code>connectionName</code> turns <code>CLIENT LIST</code> into an instant X-ray during incidents, reusing <code>api</code> eliminates the connection leak, and restoring <code>CONFIG SET timeout</code> in <code>finally</code> leaves your shared local Redis untouched.</p>

<h4>5. Reference solution — <code>05-resilient-cache.mjs</code></h4>
<pre><code class="language-javascript">import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const DEAD_PORT = Number(process.env.DEAD_REDIS_PORT ?? 19149);

let dbCalls = 0;
async function fetchRoomsFromPostgres() {
  dbCalls++;
  await new Promise((r) =&gt; setTimeout(r, 15));
  return [
    { id: 'A101', status: 'available', seats: 40 },
    { id: 'A102', status: 'booked', seats: 35 },
  ];
}

export function makeCacheClient(port, name) {
  const client = new Redis({
    host: '127.0.0.1',
    port,
    connectionName: name,
    lazyConnect: true,
    connectTimeout: 500,
    commandTimeout: 150,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    retryStrategy: () =&gt; null,
  });
  client.on('error', () =&gt; {});
  return client;
}

export async function cached(redis, key, ttlSec, compute) {
  try {
    const hit = await redis.get(key);
    if (hit !== null) return { source: 'redis', data: JSON.parse(hit) };
  } catch (err) {
    console.log(&#96;[cache-warn] read failed (&#36;{err.message}), falling back to DB&#96;);
  }
  const data = await compute();
  redis
    .set(key, JSON.stringify(data), 'EX', ttlSec)
    .catch((err) =&gt; console.log(&#96;[cache-warn] write failed (&#36;{err.message})&#96;));
  return { source: 'db', data };
}

async function main() {
  const liveCache = makeCacheClient(PORT, 'labflow-cache');
  const blocker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-blocker' });
  const deadCache = makeCacheClient(DEAD_PORT, 'labflow-cache-dead');
  try {
    await liveCache.connect();
    await liveCache.del('labflow:dashboard:rooms');

    const t1 = performance.now();
    const r1 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;1) MISS (Redis healthy) : source=&#36;{r1.source}, rooms=&#36;{r1.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t1).toFixed(1)} ms&#96;);
    await new Promise((r) =&gt; setTimeout(r, 20));

    const t2 = performance.now();
    const r2 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;2) HIT  (Redis healthy) : source=&#36;{r2.source}, rooms=&#36;{r2.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t2).toFixed(1)} ms&#96;);

    const sleepPromise = blocker.call('DEBUG', 'SLEEP', '1');
    await new Promise((r) =&gt; setTimeout(r, 30));
    const t3 = performance.now();
    const r3 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;3) BLOCKED (1s sleep)   : source=&#36;{r3.source}, rooms=&#36;{r3.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t3).toFixed(1)} ms&#96;);
    await sleepPromise;

    await deadCache.connect().catch(() =&gt; {});
    const t4 = performance.now();
    const r4 = await cached(deadCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;4) DOWN (Redis stopped) : source=&#36;{r4.source}, rooms=&#36;{r4.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t4).toFixed(1)} ms&#96;);
    await new Promise((r) =&gt; setTimeout(r, 30));

    const list = await blocker.client('LIST');
    const labflowClients = list.trim().split('&#92;n').filter((l) =&gt; l.includes('name=labflow-'));
    console.log(&#96;&#92;nPost-incident CLIENT LIST (&#36;{labflowClients.length} LabFlow clients):&#96;);
    for (const l of labflowClients) {
      console.log(' ', l.split(' ').filter((f) =&gt; /^(name|cmd|omem|idle)=/.test(f)).join(' '));
    }
  } finally {
    deadCache.disconnect();
    await Promise.allSettled([liveCache.quit(), blocker.quit()]);
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<div class="out">1) MISS (Redis healthy) : source=db, rooms=2, dbCalls=1, 16.4 ms
2) HIT  (Redis healthy) : source=redis, rooms=2, dbCalls=1, 0.3 ms
[cache-warn] read failed (Command timed out), falling back to DB
3) BLOCKED (1s sleep)   : source=db, rooms=2, dbCalls=2, 168.4 ms
[cache-warn] write failed (Command timed out)
[cache-warn] read failed (Connection is closed.), falling back to DB
[cache-warn] write failed (Connection is closed.)
4) DOWN (Redis stopped) : source=db, rooms=2, dbCalls=3, 15.3 ms

Post-incident CLIENT LIST (2 LabFlow clients):
  name=labflow-blocker idle=0 omem=0 cmd=client|list
  name=labflow-cache idle=0 omem=0 cmd=set</div>
<p><strong>Why:</strong> A cache failure must NEVER turn into an HTTP 500. <code>commandTimeout: 150</code> caps read latency when Redis is stalled, <code>enableOfflineQueue: false</code> avoids piling up commands while disconnected, catching <code>deadCache.connect().catch(() =&gt; {})</code> keeps startup resilient, and fire-and-forget <code>set(...).catch(...)</code> keeps the response fast even when cache writes fail.</p>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Measure real network RTT impact:</strong> Add an artificial 2 ms latency on a proxy or compare localhost vs a Docker bridge network, then re-run Task 3's 200-room benchmark. Notice how sequential 200 <code>GET</code>s jump past 400 ms while <code>MGET</code> stays near 2–3 ms. <strong>Done when:</strong> You record both latency tables and compute the exact RTT share of total time.</li>
  <li><strong>Compare <code>pipeline()</code> vs <code>multi()</code> in <code>ioredis</code>:</strong> Modify Task 3's error-isolation test to run the same 3 commands inside <code>redis.multi()</code> instead of <code>redis.pipeline()</code>, and check whether <code>labflow:pipe:b</code> is still written when a <em>runtime</em> error (<code>WRONGTYPE</code>) happens versus a <em>syntax</em> error (wrong number of arguments). (You will study this deeply in <a href="/courses/redis/learn?lessonSlug=rd-7-1-multi">Chapter 7</a>.) <strong>Done when:</strong> You can explain the difference between queue-time errors and execution-time errors in <code>MULTI/EXEC</code>.</li>
  <li><strong>Test RESP3 client-side push on one socket:</strong> Extend Task 1's raw <code>node:net</code> script to send <code>HELLO 3</code>, <code>SUBSCRIBE labflow:room-events</code>, and then <code>PING</code> on the <em>same</em> RESP3 connection — confirming why RESP3 removes the RESP2 subscriber-mode lock! <strong>Done when:</strong> You observe both a push frame (starting with <code>&gt;</code>) and a normal reply on one socket.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In real Node.js backend teams (like FPT Software OJT projects or running a VPS stack like cuongthai.com), Chapter 1 skills show up during <strong>code review</strong> (catching <code>await redis.get()</code> inside loops and missing <code>duplicate()</code> calls) and <strong>on-call incident triage</strong> (reading <code>CLIENT LIST</code> and <code>INFO</code> before blaming hardware; see <a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Chapter 12</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6</a>). Three interview questions you are very likely to get:</p>
<ul>
  <li><strong>Q1: "Our Redis latency spiked to 2 seconds. Should we upgrade the server from 4 vCPUs to 16 vCPUs?"</strong><br><em>Model answer:</em> No. Redis executes commands on a single thread, so 15 of those 16 cores will sit idle while one slow <code>O(N)</code> command (like <code>KEYS *</code>, <code>SMEMBERS</code>, or <code>HGETALL</code> on a huge key) blocks everyone. First inspect <code>SLOWLOG</code> and <code>CLIENT LIST</code> to remove blocking commands; only shard across multiple instances if one core is genuinely saturated by fast <code>O(1)</code> traffic.</li>
  <li><strong>Q2: "When <code>redis.set('order:1', data)</code> returns <code>OK</code>, is that write guaranteed to survive a power cut?"</strong><br><em>Model answer:</em> Not by default. Redis replies <code>OK</code> as soon as RAM is updated, before the background thread flushes AOF (<code>appendfsync everysec</code> can lose up to ~1 second) and before asynchronous replicas acknowledge it. Critical records belong in PostgreSQL (or require intentional <code>appendfsync always</code> / <code>WAIT</code> tradeoffs).</li>
  <li><strong>Q3: "Why did our Node.js service start throwing errors on every <code>GET</code> right after we added Redis Pub/Sub?"</strong><br><em>Model answer:</em> Over RESP2, calling <code>SUBSCRIBE</code> switches that TCP socket into subscriber mode where normal commands are rejected. Fix it by creating a dedicated subscriber connection with <code>redis.duplicate()</code> (or using RESP3 if your client library supports it — note that <code>ioredis</code> 5.x does not support RESP3, so <code>duplicate()</code> is the real-world fix in <code>ioredis</code>).</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Single-threaded event loop</span><span class="v">One thread uses <code>epoll</code>/<code>kqueue</code> to execute all commands sequentially — free atomicity, but one slow command blocks everyone.</span></div>
  <div class="kv"><span class="k">RESP2 / RESP3</span><span class="v">Redis Serialization Protocol: length-prefixed, binary-safe text framing (<code>+</code>, <code>-</code>, <code>:</code>, <code>&#36;</code>, <code>*</code>); RESP3 adds maps (<code>%</code>) and push frames (<code>&gt;</code>).</span></div>
  <div class="kv"><span class="k">Query / Output buffer (qbuf / omem)</span><span class="v">Per-client server RAM holding unread commands (<code>qbuf</code>) and pending replies (<code>omem</code>); slow subscribers/replicas (or normal clients with a configured limit) inflate <code>omem</code> until disconnected by <code>client-output-buffer-limit</code>.</span></div>
  <div class="kv"><span class="k">Pipeline</span><span class="v">Client-side batching that sends 100–1000 commands in one network round trip without waiting for each reply; NOT an atomic transaction.</span></div>
  <div class="kv"><span class="k">Connection hijacking</span><span class="v">Commands like <code>SUBSCRIBE</code> (RESP2) or <code>BLPOP</code> lock a socket so it cannot serve normal requests; isolate them with <code>duplicate()</code>.</span></div>
  <div class="kv"><span class="k">Fail-fast cache wrapper</span><span class="v">Bounded <code>commandTimeout</code> + <code>enableOfflineQueue: false</code> + <code>try/catch</code> read fallback so a Redis outage never takes down the API.</span></div>
  <div class="kv"><span class="k">appendfsync everysec</span><span class="v">Default AOF flush policy (active when <code>appendonly yes</code>): <code>OK</code> returns after updating RAM while disk sync runs asynchronously up to once per second.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>RESP counts UTF-8 <strong>bytes</strong>, not JavaScript characters, and Redis error handling must match the stable <strong>first token</strong> (<code>WRONGTYPE</code>, <code>LOADING</code>, <code>READONLY</code>), never the human sentence.</li>
  <li>One slow command blocks Redis's single execution thread for every client — diagnose with <code>CLIENT LIST</code> (<code>qbuf</code>, <code>omem</code>, <code>cmd</code>, <code>sub</code>) rather than blindly adding CPU cores.</li>
  <li>Eliminate N+1 Redis loops in priority order: multi-key commands (<code>MGET</code>/<code>MSET</code>) first, chunked <code>pipeline()</code> (100–1000 commands) second, and <code>redis-cli --pipe</code> for bulk seeding.</li>
  <li>Share ONE Redis client across normal Express requests, isolate <code>SUBSCRIBE</code> and <code>BLPOP</code> onto dedicated sockets via <code>duplicate()</code>, check <code>INFO clients</code> against <code>maxclients</code>, and treat server <code>timeout</code> as an extra safety net for idle sockets.</li>
  <li>Always wrap cache access in a fail-fast fallback: catch read timeouts/errors, fall back to PostgreSQL, and never let a failed cache write crash an API response.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Commands Reference</span><span class="lc-sub">Check the exact O(1) vs O(N) time complexity of every command before calling it in production.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">ioredis Official Documentation</span><span class="lc-sub">Full reference for pipeline(), duplicate(), connectionName, commandTimeout, and enableOfflineQueue in Node.js.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation</span><span class="lc-sub">Reference for node:net TCP sockets and Buffer.byteLength used to build the raw RESP client in Task 1.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Lab 1 · Mô hình thực thi, RESP, pipeline &amp; vòng đời client</span>
<h2>Giải cứu tầng Redis của LabFlow trước giờ demo đồ án</h2>
<p class="lead">Đội làm đồ án vừa gắn Redis vào backend Express + TypeScript của LabFlow thì lập tức đụng một chuỗi sự cố thật: trang dashboard chậm rì dù dữ liệu nằm trong RAM, mọi lệnh <code>GET</code> lăn ra lỗi ngay sau khi bật Pub/Sub, kết nối rò rỉ trong <code>CLIENT LIST</code>, và cả trang web chết trắng khi Redis đứng hình. Trong bài lab này, bạn tự tay tái hiện từng sự cố trên Redis thật, chẩn đoán bằng khung RESP thô và <code>CLIENT LIST</code>, rồi sửa sạch tầng client Node.js từ đầu tới cuối.</p>

<h3>🎬 Bối cảnh</h3>
<p>Ngày mai là buổi review mốc SWP391 của dự án <strong>LabFlow</strong> (hệ thống đặt phòng lab và mượn thiết bị IoT cho sinh viên FPTU). Backend của nhóm dùng Redis để cache trạng thái trực tiếp của 200 phòng lab và lắng nghe kênh thời gian thực <code>labflow:room-events</code> mỗi khi có sinh viên đặt phòng mới. Chạy kiểm thử tải (load test) tối nay thì ba sự cố nổ ra trong vòng năm phút:</p>
<ul>
  <li><strong>Trang dashboard chậm bất thường:</strong> Endpoint <code>GET /api/rooms/dashboard</code> đọc 200 phòng từ Redis bằng vòng <code>for</code> có <code>await</code> bên trong — gần như toàn bộ thời gian trôi đi để chờ vòng mạng (RTT — thời gian khứ hồi mạng) thay vì công việc thật của Redis (<a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Bài 1.4</a>).</li>
  <li><strong>Lỗi đọc hàng loạt &amp; rò rỉ kết nối:</strong> Ngay khoảnh khắc bộ lắng nghe sự kiện phòng gọi <code>SUBSCRIBE</code> trên client dùng chung, toàn bộ lệnh <code>GET</code> báo lỗi. Một thành viên vội "chữa cháy" bằng cách gọi <code>new Redis()</code> bên trong từng request handler ⇒ hàng loạt socket bị bỏ quên trong <code>CLIENT LIST</code> (<a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Bài 1.5</a> và <a href="/courses/redis/learn?lessonSlug=rd-1-2-vong-doi-lenh">Bài 1.2</a>).</li>
  <li><strong>Đứng hình toàn hệ thống &amp; chết trắng trang web:</strong> Một câu lệnh chặn giữ kín luồng thực thi làm mọi client khác — kể cả healthcheck <code>PING</code> — đứng chờ theo (<a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Bài 1.1</a>); còn khi Redis tắt thử, trang danh sách phòng nổ lỗi 500 thay vì rơi về lấy dữ liệu gốc từ PostgreSQL (<a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Bài 1.5</a>).</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 60–90 phút. Bài lab này luyện trọn bộ năm bài học của Chương 1: <a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">1.1 Một luồng, và vì sao thế là nhanh</a>, <a href="/courses/redis/learn?lessonSlug=rd-1-2-vong-doi-lenh">1.2 Vòng đời của một câu lệnh</a>, <a href="/courses/redis/learn?lessonSlug=rd-1-3-resp">1.3 RESP, giao thức bạn đọc được</a>, <a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">1.4 Pipeline: 100 vòng mạng thành một</a>, và <a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">1.5 Client, bể kết nối và thời gian chờ</a>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường — quầy thu ngân siêu tốc ở căn-tin FPTU.</strong> Hãy hình dung Redis là một nhân viên thu ngân duy nhất nhưng quét mỗi món chỉ mất 1 mili giây. Vì chỉ có một người chạm vào ngăn kéo tiền, chẳng ai phải khoá két hay sợ đếm nhầm. Nhưng cái giá là: nếu một bạn đổ cả bao 500 đồng xu lẻ ra đếm từng đồng (một lệnh <code>O(N)</code> nặng hoặc <code>DEBUG SLEEP</code>), <em>cả hàng đứng sau</em> — kể cả người chỉ mua một chai nước (<code>PING</code>) — đều đứng hình chờ. Gửi 200 lệnh không pipeline giống như mua 200 món nhưng đưa từng món một, chờ đọc giá, đi về bàn rồi quay lại đưa món tiếp theo thay vì bê cả khay 100 món một lượt. Còn gọi <code>SUBSCRIBE</code> trên chiếc thẻ gọi món duy nhất của cả nhóm giống như lấy thẻ đó cắm cố định ở loa thông báo — chẳng ai trong nhóm dùng thẻ đó để gọi món thường được nữa cho tới khi lấy thêm một thẻ riêng (<code>duplicate()</code>).</p></div>

<div class="note-ct"><p><strong>Liên hệ thực tế với cuongthai.com:</strong> Hệ thống cuongthai.com chạy Cloudflare &rarr; nginx &rarr; Docker Compose trên MỘT VPS 6 GB RAM (Next.js + Express + PostgreSQL + Redis). Cloudflare sẽ tự cắt bất kỳ request nào treo quá ~100–125 giây bằng lỗi <code>524</code>. Nếu client cache Redis trên VPS đó không đặt thời gian chờ (timeout) hoặc kẹt sau một lệnh chặn, một sự cố ở tầng cache sẽ kéo sập cả trang web.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Next.js UI</span><span class="lz-v">Trang dashboard trạng thái 200 phòng LabFlow &amp; luồng sự kiện đặt phòng</span></div>
  <div class="lz-layer"><span class="lz-k">Express + ioredis</span><span class="lz-v">1 client dùng chung (<code>labflow-api</code>) + kết nối tách riêng qua <code>duplicate()</code> cho <code>SUBSCRIBE</code> &amp; <code>BLPOP</code> + lớp bọc <code>cached()</code> hỏng nhanh (fail-fast)</span></div>
  <div class="lz-layer"><span class="lz-k">Redis (1 luồng)</span><span class="lz-v">Vòng lặp sự kiện (<code>epoll</code>/<code>kqueue</code>) &rarr; phân tích RESP &rarr; thực thi trong RAM &rarr; bộ đệm AOF/bản sao &rarr; bộ đệm ra (<code>omem</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">PostgreSQL</span><span class="lz-v">Nguồn dữ liệu gốc (source of truth) khi trượt cache, quá giờ, hoặc Redis sập</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong bài lab này, bạn làm được năm việc cụ thể:</p>
<ul>
  <li>Tự tay nói chuyện bằng giao thức <strong>RESP2</strong> và <strong>RESP3</strong> qua kết nối TCP thuần, giải thích được vì sao chuỗi tiếng Việt UTF-8 có số byte lớn hơn <code>.length</code>, và bắt lỗi Redis theo mã ổn định ở từ đầu tiên.</li>
  <li>Chứng minh bằng số thật cách một lệnh chặn làm đứng hình mọi client khác trên luồng duy nhất của Redis, và đọc được <code>CLIENT LIST</code> (<code>qbuf</code>, <code>omem</code>, <code>cmd</code>, <code>sub</code>, <code>resp</code>) để chỉ đúng thủ phạm.</li>
  <li>Thay được vòng lặp N+1 bằng lệnh nhiều tham số (<code>MGET</code>) hoặc <code>pipeline()</code> chia mẻ, kiểm chứng pipeline không phải giao dịch, và nạp hàng loạt 2.000 khoá bằng <code>redis-cli --pipe</code>.</li>
  <li>Chẩn đoán và sửa trọn vẹn sự cố kết nối bị bắt cóc (<code>SUBSCRIBE</code>, <code>BLPOP</code>) cùng lỗi rò rỉ kết nối bằng một client dùng chung kết hợp <code>duplicate()</code>.</li>
  <li>Viết được lớp bọc cache <code>cached()</code> hỏng nhanh (fail-fast) có thời gian chờ để API vẫn trả dữ liệu phòng từ PostgreSQL ngay cả khi Redis bị treo hoặc tắt hẳn.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bài lab):</strong> Cả 5 script của bạn chạy sạch với mã thoát 0 trên Redis cục bộ; bảng so sánh trước/sau ở Nhiệm vụ 4 cho thấy số kết nối giảm từ 18 (3 client cố định: <code>labflow-api-buggy</code>, <code>labflow-shared-worker</code>, <code>labflow-inspector</code> + 15 kết nối rò rỉ) xuống còn 3 (<code>labflow-api</code>, <code>labflow-sub</code>, <code>labflow-worker</code>) và độ trễ <code>PING</code> trong lúc <code>BLPOP</code> chờ giảm từ ~1000 ms xuống dưới 10 ms; Nhiệm vụ 2 ghi nhận được <code>omem &gt; 0</code> rồi bên đăng ký chậm bị Redis ngắt; và lớp bọc cache ở Nhiệm vụ 5 vẫn trả đủ dữ liệu phòng từ DB gốc cả khi Redis đang bị chặn lẫn khi Redis tắt hẳn.</p></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Công cụ cần có:</strong> Node.js 22 trở lên (các con số đo bên dưới chạy trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2 — máy bạn sẽ ra con số mili giây khác), <code>redis-cli</code>, và một máy chủ Redis 7.4+ hoặc 8.x chạy cục bộ.</p>
<p>Bật một container Redis cục bộ chỉ gắn vào địa chỉ vòng lặp <code>127.0.0.1</code> (tuyệt đối không mở <code>0.0.0.0:6379</code> khi chưa có mật khẩu — kẻ xấu liên tục quét Internet tìm cổng Redis mở toang để chiếm quyền hoặc chạy lệnh gây từ chối dịch vụ, như <a href="/courses/redis/learn?lessonSlug=rd-0-2-cai-dat">Bài 0.2</a> đã cảnh báo). Chú ý cờ <code>--enable-debug-command yes</code> trong lệnh Docker: từ Redis 7 trở đi, họ lệnh <code>DEBUG</code> bị tắt mặc định vì lý do bảo mật, và kết nối đi qua cổng ánh xạ của Docker tới container bằng IP cầu nối chứ không phải loopback (nếu dùng <code>local</code> thì Nhiệm vụ 2 và 5 sẽ báo <code>ERR DEBUG command not allowed</code>). Cờ <code>yes</code> chỉ an toàn cho container lab tạm thời đã khoá chặt vào <code>127.0.0.1</code> — tuyệt đối không bật trên production.</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Bật Redis 7.4+ cục bộ bằng Docker (bỏ qua nếu bạn chạy redis-server trực tiếp)</span>
docker run -d --name lab-redis -p 127.0.0.1:6379:6379 &#92;
  redis:7.4-alpine redis-server --enable-debug-command yes

<span class="tok-comment"># Kiểm tra Redis đã trả lời PONG</span>
redis-cli PING

<span class="tok-comment"># 2. Tạo thư mục lab và cài ioredis</span>
mkdir -p lab-redis-ch1 &amp;&amp; cd lab-redis-ch1
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Lưu ý về cổng &amp; cách cài trực tiếp bằng Homebrew:</em> Mọi script đều mặc định nối tới <code>127.0.0.1:6379</code> (nếu Redis của bạn chạy cổng khác, truyền biến môi trường <code>REDIS_PORT=…</code>). Nếu bạn cài Redis trực tiếp bằng Homebrew trên macOS (hoặc chạy gốc trên Linux) thay vì Docker, kết nối tới thẳng qua loopback nên hãy bật nhanh tiến trình tạm bằng <code>redis-server --port 6379 --bind 127.0.0.1 --enable-debug-command local</code>. Toàn bộ khối output <code>.out</code> bên dưới được chép nguyên văn từ lần chạy thật trên máy soạn (chạy trên một cổng tạm tách biệt); trên máy bạn hãy gõ lệnh <code>redis-cli</code> không cần <code>-p</code> vì bạn đang dùng cổng mặc định 6379.</p>

<p><strong>Cây thư mục khởi đầu:</strong></p>
<pre><code class="language-text">lab-redis-ch1/
├── package.json              ("type": "module", phụ thuộc: "ioredis")
├── 01-resp-client.mjs        (Khung Nhiệm vụ 1 — các TODO cho RESP2/RESP3 và mã lỗi)
├── 02-single-thread-and-lifecycle.mjs  (Khung Nhiệm vụ 2 — đo cú chặn &amp; CLIENT LIST)
├── 03-pipeline-bench.mjs     (Khung Nhiệm vụ 3 — có sẵn vòng lặp N+1 chậm để bạn đo &amp; sửa)
├── 04-buggy-client.mjs       (Mã sự cố Nhiệm vụ 4 — tái hiện đủ 3 lỗi thật!)
└── 05-resilient-cache.mjs    (Khung Nhiệm vụ 5 — các TODO cho lớp bọc cache fail-fast)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab-redis-ch1/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu rd-lab-1 (5 tệp khởi đầu)
# Chạy bên trong thư mục lab-redis-ch1/ vừa tạo ở trên

cat &gt; 01-resp-client.mjs &lt;&lt;'EOF'
// chay/rd-lab-1/khoi-dau/01-resp-client.mjs
// Nhiệm vụ 1: Nói chuyện trực tiếp với Redis bằng giao thức RESP2 &amp; RESP3 qua TCP (không dùng thư viện Redis).
import net from 'node:net';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// TODO 1: Viết hàm mã hoá mảng tham số thành khung mảng RESP2 (*N&#92;r&#92;n&#36;&lt;so_byte&gt;&#92;r&#92;n&lt;gia_tri&gt;&#92;r&#92;n...)
// Gợi ý: dùng Buffer.byteLength(s, 'utf8'), KHÔNG dùng s.length vì tiếng Việt có ký tự nhiều byte.
export function encodeRespCommand(args) {
  throw new Error('TODO 1: Hãy hoàn thiện encodeRespCommand(args)');
}

// TODO 2: Viết hàm rút mã lỗi máy đọc được (từ đầu tiên sau dấu '-') từ dòng lỗi RESP.
// Ví dụ: "-WRONGTYPE Operation against a key..." -&gt; "WRONGTYPE"
export function getRedisErrorCode(rawErrorLine) {
  throw new Error('TODO 2: Hãy hoàn thiện getRedisErrorCode(rawErrorLine)');
}

// Hàm trợ giúp gửi một danh sách lệnh RESP tuần tự trên cùng một kết nối TCP và gom kết quả thô.
function sendRaw(commands) {
  return new Promise((resolve, reject) =&gt; {
    const socket = net.createConnection({ host: '127.0.0.1', port: PORT });
    let data = '';
    socket.on('connect', () =&gt; {
      for (const args of commands) {
        socket.write(encodeRespCommand(args));
      }
      // Đóng chiều ghi sau khi gửi lệnh QUIT để server trả hết rồi tự ngắt kết nối gọn gàng.
      socket.write(encodeRespCommand(['QUIT']));
    });
    socket.on('data', (chunk) =&gt; {
      data += chunk.toString('utf8');
    });
    socket.on('end', () =&gt; resolve(data));
    socket.on('error', reject);
  });
}

async function main() {
  const roomName = 'Phòng Lab A101';
  console.log(&#96;Chuỗi gốc: "&#36;{roomName}" | JS .length = &#36;{roomName.length} | UTF-8 bytes = &#36;{Buffer.byteLength(roomName, 'utf8')}&#96;);

  // TODO 3: Gửi chuỗi lệnh RESP2 để thấy đủ 5 kiểu trả lời (+, &#36;, :, -, *)
  // 1) PING
  // 2) SET labflow:room:A101:name "Phòng Lab A101"
  // 3) GET labflow:room:A101:name
  // 4) STRLEN labflow:room:A101:name
  // 5) LPUSH labflow:room:A101:name x   (cố tình gây lỗi WRONGTYPE)
  // 6) HSET labflow:room:A101:meta status available seats 40
  // 7) HGETALL labflow:room:A101:meta
  const resp2Raw = await sendRaw([
    ['PING'],
    // TODO: điền tiếp các lệnh trên
  ]);
  console.log('&#92;n--- RESP2 raw frames ---');
  console.log(JSON.stringify(resp2Raw));

  // TODO 4: Chuyển sang RESP3 bằng HELLO 3 rồi chạy lại HGETALL labflow:room:A101:meta
  // Quan sát dấu '%' (map) thay cho '*' (mảng phẳng).
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 02-single-thread-and-lifecycle.mjs &lt;&lt;'EOF'
// chay/rd-lab-1/khoi-dau/02-single-thread-and-lifecycle.mjs
// Nhiệm vụ 2: Đo cú chặn của mô hình 1 luồng và đọc thông tin vòng đời lệnh qua INFO / CLIENT LIST / CONFIG GET.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const blocker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-blocker' });
  const health = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-health' });

  try {
    // TODO 1: Đọc INFO server (lọc multiplexing_api, io_threads_active)
    // và CONFIG GET cho client-output-buffer-limit, appendfsync.

    // TODO 2: Đo độ trễ lệnh PING bình thường của client &#96;health&#96; khi Redis rảnh.

    // TODO 3: Cho &#96;blocker&#96; chạy DEBUG SLEEP 1 (1 giây), sau 50ms gọi &#96;health.ping()&#96;
    // và đo thời gian &#96;health.ping()&#96; phải chờ.
    // Chú ý: Redis 7+ cần &#96;--enable-debug-command yes&#96; (Docker, gắn 127.0.0.1) hoặc &#96;--enable-debug-command local&#96; (redis-server trực tiếp).

    // TODO 4: Gọi &#96;CLIENT LIST&#96;, lọc hai dòng có &#96;name=labflow-blocker&#96; và &#96;name=labflow-health&#96;
    // để xem các trường qbuf, omem, cmd, resp; sau đó SET 1 khoá và đọc &#96;INFO persistence&#96;.

    // TODO 5: Hạ tạm &#96;client-output-buffer-limit&#96; cho lớp &#96;pubsub&#96; (vd &#96;pubsub 262144 131072 5&#96;),
    // mở một socket chậm (&#96;net.createConnection&#96; + &#96;socket.pause()&#96;) đang SUBSCRIBE &#96;labflow:firehose&#96;,
    // PUBLISH dữ liệu lớn để thấy &#96;omem &gt; 0&#96; trong &#96;CLIENT LIST&#96; rồi bị Redis tự ngắt, và khôi phục cấu hình cũ.

    console.log('TODO: Hoàn thiện 4 bước trong 02-single-thread-and-lifecycle.mjs');
  } finally {
    await Promise.allSettled([blocker.quit(), health.quit()]);
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 03-pipeline-bench.mjs &lt;&lt;'EOF'
// chay/rd-lab-1/khoi-dau/03-pipeline-bench.mjs
// Nhiệm vụ 3: So sánh vòng lặp N+1 tuần tự với MGET và pipeline chia mẻ cho dashboard 200 phòng LabFlow.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const ROOM_COUNT = 200;

async function seedRooms(redis) {
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    pipe.set(&#96;labflow:room:&#36;{i}:status&#96;, i % 3 === 0 ? 'booked' : 'available', 'EX', 300);
    pipe.hset(&#96;labflow:room:&#36;{i}:info&#96;, {
      name: &#96;Room-&#36;{i}&#96;,
      building: i &lt;= 100 ? 'Alpha' : 'Beta',
      seats: String(30 + (i % 20)),
    });
  }
  await pipe.exec();
}

// Cách chậm (N+1) hiện đang chạy trên backend LabFlow:
async function loadStatusesSequential(redis) {
  const result = [];
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    result.push(await redis.get(&#96;labflow:room:&#36;{i}:status&#96;));
  }
  return result;
}

// TODO 1: Viết loadStatusesMget(redis) dùng ĐÚNG MỘT lệnh MGET cho 200 khoá.
async function loadStatusesMget(redis) {
  throw new Error('TODO 1: Hoàn thiện loadStatusesMget');
}

// Cách chậm cho màn hình chi tiết (trộn 2 lệnh khác nhau: HGETALL + TTL cho mỗi phòng = 400 vòng mạng)
async function loadDashboardSequential(redis) {
  const rooms = [];
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    const info = await redis.hgetall(&#96;labflow:room:&#36;{i}:info&#96;);
    const ttl = await redis.ttl(&#96;labflow:room:&#36;{i}:status&#96;);
    rooms.push({ id: i, info, ttl });
  }
  return rooms;
}

// TODO 2: Viết loadDashboardPipelined(redis, chunkSize = 100) dùng redis.pipeline() chia mẻ.
async function loadDashboardPipelined(redis, chunkSize = 100) {
  throw new Error('TODO 2: Hoàn thiện loadDashboardPipelined');
}

// TODO 3: Viết testPipelineErrorIsolation(redis) chứng minh pipeline KHÔNG phải giao dịch:
// gửi 3 lệnh trong 1 pipeline: SET labflow:pipe:a 1, LPUSH labflow:pipe:a bad (gây WRONGTYPE trên chính khoá đó),
// và SET labflow:pipe:b 2; kiểm chứng lệnh thứ 3 vẫn chạy thành công và labflow:pipe:b == "2".
async function testPipelineErrorIsolation(redis) {
  throw new Error('TODO 3: Hoàn thiện testPipelineErrorIsolation');
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-bench' });
  try {
    await seedRooms(redis);

    const t0 = performance.now();
    const s1 = await loadStatusesSequential(redis);
    const seqMs = performance.now() - t0;
    console.log(&#96;1) Sequential GET x&#36;{ROOM_COUNT}: &#36;{seqMs.toFixed(2)} ms (sample=&#36;{s1[0]})&#96;);

    // TODO: Gọi và đo loadStatusesMget, loadDashboardSequential, loadDashboardPipelined, testPipelineErrorIsolation
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 04-buggy-client.mjs &lt;&lt;'EOF'
// chay/rd-lab-1/khoi-dau/04-buggy-client.mjs
// Nhiệm vụ 4 (BẮT LỖI): Đoạn mã HỎNG của nhóm LabFlow — tái hiện 3 lỗi kết nối thật:
//   Lỗi A: Gọi SUBSCRIBE trên chính client dùng chung để GET/SET.
//   Lỗi B: Chạy BLPOP trên cùng client dùng chung, làm kẹt các lệnh thường phía sau.
//   Lỗi C: Tạo &#96;new Redis()&#96; mới cho mỗi request mà không đóng (rò rỉ kết nối).
// Hãy chạy tệp này trước để nhìn tận mắt cả 3 lỗi, rồi sửa chúng trong bản của bạn!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const api = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api-buggy' });
  const sharedWorker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-shared-worker' });
  const inspector = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-inspector' });
  const leakedClients = [];

  try {
    await api.set('labflow:room:A101:status', 'available');

    // --- LỖI A: Bắt cóc kết nối bằng SUBSCRIBE trên client dùng chung ---
    console.log('=== Bug A: SUBSCRIBE on shared client ===');
    await api.subscribe('labflow:room-events');
    try {
      const status = await api.get('labflow:room:A101:status');
      console.log('GET result:', status);
    } catch (err) {
      console.log('GET failed:', err.message);
    }

    // --- LỖI B: Chặn kết nối dùng chung bằng BLPOP ---
    console.log('&#92;n=== Bug B: BLPOP blocking shared client ===');
    const t0 = performance.now();
    const blpopPromise = sharedWorker.blpop('labflow:empty-queue', 1);
    const pingPromise = sharedWorker.ping().then((res) =&gt; ({
      res,
      ms: (performance.now() - t0).toFixed(1),
    }));
    const [, pingOut] = await Promise.all([blpopPromise, pingPromise]);
    console.log(&#96;PING on same client waited: &#36;{pingOut.ms} ms (reply=&#36;{pingOut.res})&#96;);

    // --- LỖI C: Rò rỉ kết nối — tạo new Redis() cho mỗi request ---
    console.log('&#92;n=== Bug C: Connection leak (new Redis per request) ===');
    for (let i = 1; i &lt;= 15; i++) {
      const reqClient = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-leaky-req' });
      await reqClient.get('labflow:room:A101:status');
      leakedClients.push(reqClient); // Quên gọi quit() sau khi xong request!
    }

    const list = await inspector.client('LIST');
    const lines = list.trim().split('&#92;n');
    const subLines = lines.filter((l) =&gt; /&#92;bsub=[1-9]/.test(l));
    const leakyLines = lines.filter((l) =&gt; l.includes('name=labflow-leaky-req'));
    console.log(&#96;CLIENT LIST summary: total=&#36;{lines.length}, subscriber_clients(sub&gt;=1)=&#36;{subLines.length}, leaked_clients=&#36;{leakyLines.length}&#96;);
    if (subLines[0]) {
      const fields = subLines[0].split(' ').filter((f) =&gt; /^(name|sub|cmd|resp)=/.test(f)).join(' ');
      console.log('Hijacked client:', fields);
    }
    const infoClients = await inspector.info('clients');
    const clientStats = infoClients
      .split('&#92;r&#92;n')
      .filter((l) =&gt; /^(connected_clients|blocked_clients|maxclients):/.test(l))
      .join(' | ');
    console.log('INFO clients:', clientStats);
  } finally {
    // Dọn dẹp toàn bộ kết nối để tiến trình thoát sạch sau khi tái hiện lỗi.
    await Promise.allSettled([
      api.disconnect(),
      sharedWorker.quit(),
      inspector.quit(),
      ...leakedClients.map((c) =&gt; c.quit()),
    ]);
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF

cat &gt; 05-resilient-cache.mjs &lt;&lt;'EOF'
// chay/rd-lab-1/khoi-dau/05-resilient-cache.mjs
// Nhiệm vụ 5: Viết lớp bọc cache chịu lỗi (fail-fast) để API LabFlow không chết khi Redis bị chặn hoặc sập hẳn.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const DEAD_PORT = Number(process.env.DEAD_REDIS_PORT ?? 19149);

let dbCalls = 0;
async function fetchRoomsFromPostgres() {
  dbCalls++;
  await new Promise((r) =&gt; setTimeout(r, 15)); // Giả lập truy vấn PostgreSQL tốn 15ms
  return [
    { id: 'A101', status: 'available', seats: 40 },
    { id: 'A102', status: 'booked', seats: 35 },
  ];
}

// TODO 1: Tạo hàm makeCacheClient(port, name) trả về ioredis client cấu hình fail-fast:
// - lazyConnect: true (để chủ động gọi await client.connect() trước khi dùng khi bật enableOfflineQueue: false)
// - connectTimeout: 500
// - commandTimeout: 150
// - maxRetriesPerRequest: 1
// - enableOfflineQueue: false
// - retryStrategy: () =&gt; null  (trong lab để thấy rõ fail-fast, production dùng backoff)
// - gắn listener 'error' để Node không ném Unhandled 'error' event!
export function makeCacheClient(port, name) {
  throw new Error('TODO 1: Hoàn thiện makeCacheClient(port, name)');
}

// TODO 2: Viết hàm cached(redis, key, ttlSec, compute) chịu lỗi:
// - Thử đọc redis.get(key) trong try/catch; nếu hit != null thì JSON.parse và trả về { source: 'redis', data }.
// - Nếu đọc lỗi/timeout: log cảnh báo rồi rơi xuống gọi compute().
// - Sau khi có dữ liệu từ compute(): gọi redis.set(key, JSON.stringify(data), 'EX', ttlSec)
//   NHƯNG không await và không để lỗi ghi làm sập request (dùng .catch(...) ghi log cảnh báo).
// - Trả về { source: 'db', data }.
export async function cached(redis, key, ttlSec, compute) {
  throw new Error('TODO 2: Hoàn thiện cached(redis, key, ttlSec, compute)');
}

async function main() {
  const liveCache = makeCacheClient(PORT, 'labflow-cache');
  const blocker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-blocker' });
  const deadCache = makeCacheClient(DEAD_PORT, 'labflow-cache-dead');

  try {
    await liveCache.connect();
    await liveCache.del('labflow:dashboard:rooms');

    // Kịch bản 1: Cache MISS khi Redis khoẻ
    const t1 = performance.now();
    const r1 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;1) MISS (Redis healthy) : source=&#36;{r1.source}, rooms=&#36;{r1.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t1).toFixed(1)} ms&#96;);

    await new Promise((r) =&gt; setTimeout(r, 20));

    // Kịch bản 2: Cache HIT khi Redis khoẻ
    const t2 = performance.now();
    const r2 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;2) HIT  (Redis healthy) : source=&#36;{r2.source}, rooms=&#36;{r2.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t2).toFixed(1)} ms&#96;);

    // Kịch bản 3: Redis bị chặn 1 giây (client thứ hai gọi DEBUG SLEEP 1 KHÔNG await)
    const sleepPromise = blocker.call('DEBUG', 'SLEEP', '1');
    await new Promise((r) =&gt; setTimeout(r, 30));
    const t3 = performance.now();
    const r3 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;3) BLOCKED (1s sleep)   : source=&#36;{r3.source}, rooms=&#36;{r3.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t3).toFixed(1)} ms&#96;);
    await sleepPromise;

    // Kịch bản 4: Redis tắt hẳn (cổng đóng DEAD_PORT=19149) — bắt lỗi connect() trước khi gọi cached()
    await deadCache.connect().catch(() =&gt; {});
    const t4 = performance.now();
    const r4 = await cached(deadCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;4) DOWN (Redis stopped) : source=&#36;{r4.source}, rooms=&#36;{r4.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t4).toFixed(1)} ms&#96;);

    await new Promise((r) =&gt; setTimeout(r, 30));

    // Đọc lại CLIENT LIST sau sự cố để kiểm chứng không rò rỉ socket
    const list = await blocker.client('LIST');
    const labflowClients = list.trim().split('&#92;n').filter((l) =&gt; l.includes('name=labflow-'));
    console.log(&#96;&#92;nPost-incident CLIENT LIST (&#36;{labflowClients.length} LabFlow clients):&#96;);
    for (const l of labflowClients) {
      console.log(' ', l.split(' ').filter((f) =&gt; /^(name|cmd|omem|idle)=/.test(f)).join(' '));
    }
  } finally {
    deadCache.disconnect();
    await Promise.allSettled([liveCache.quit(), blocker.quit()]);
  }
}

main().catch((err) =&gt; {
  console.error(err.message);
  process.exit(1);
});
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Tự nói RESP2 &amp; RESP3</span><span class="lz-d">Gửi khung TCP thuần bằng <code>node:net</code>, kiểm byte UTF-8 &amp; mã lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Đo cú chặn 1 luồng</span><span class="lz-d">Đo <code>PING</code> bị <code>DEBUG SLEEP</code> chặn và soi <code>CLIENT LIST</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Diệt vòng lặp N+1</span><span class="lz-d">So tốc độ <code>MGET</code>, <code>pipeline()</code> chia mẻ, cô lập lỗi &amp; <code>--pipe</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Sửa kết nối bị bắt cóc</span><span class="lz-d">Tái hiện 3 lỗi (<code>SUBSCRIBE</code>, <code>BLPOP</code>, rò rỉ) rồi sửa bằng <code>duplicate()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Sống sót khi Redis sập</span><span class="lz-d">Viết <code>cached()</code> hỏng nhanh (fail-fast), tự rơi về DB khi kẹt hoặc tắt.</span></div>
</div>

<p>Lưu ngay tệp khởi đầu của Nhiệm vụ 4 (<code>04-buggy-client.mjs</code>) — đây chính là đoạn mã hỏng nhóm LabFlow đẩy lên trước ngày demo; bạn sẽ chạy nguyên bản nó ở Nhiệm vụ 4 trước khi bắt tay sửa. Khung khởi đầu đầy đủ (kèm các hàm trợ giúp) cho các Nhiệm vụ 1, 2, 3 và 5 được dán ngay trong từng nhiệm vụ bên dưới để bạn chép và hoàn thiện từng bước:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04-buggy-client.mjs — Đoạn mã hỏng của LabFlow tái hiện 3 lỗi kết nối thật</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const api = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api-buggy' });
  const sharedWorker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-shared-worker' });
  const inspector = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-inspector' });
  const leakedClients = [];

  try {
    await api.set('labflow:room:A101:status', 'available');

    <span class="tok-comment">// LỖI A: Gọi SUBSCRIBE trên chính client dùng chung để GET/SET</span>
    console.log('=== Bug A: SUBSCRIBE on shared client ===');
    await api.subscribe('labflow:room-events');
    try {
      const status = await api.get('labflow:room:A101:status');
      console.log('GET result:', status);
    } catch (err) {
      console.log('GET failed:', err.message);
    }

    <span class="tok-comment">// LỖI B: Chạy BLPOP trên client dùng chung làm kẹt lệnh PING phía sau</span>
    console.log('&#92;n=== Bug B: BLPOP blocking shared client ===');
    const t0 = performance.now();
    const blpopPromise = sharedWorker.blpop('labflow:empty-queue', 1);
    const pingPromise = sharedWorker.ping().then((res) =&gt; ({
      res,
      ms: (performance.now() - t0).toFixed(1),
    }));
    const [, pingOut] = await Promise.all([blpopPromise, pingPromise]);
    console.log(&#96;PING on same client waited: &#36;{pingOut.ms} ms (reply=&#36;{pingOut.res})&#96;);

    <span class="tok-comment">// LỖI C: Tạo new Redis() mới trong từng request và quên đóng</span>
    console.log('&#92;n=== Bug C: Connection leak (new Redis per request) ===');
    for (let i = 1; i &lt;= 15; i++) {
      const reqClient = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-leaky-req' });
      await reqClient.get('labflow:room:A101:status');
      leakedClients.push(reqClient);
    }

    const list = await inspector.client('LIST');
    const lines = list.trim().split('&#92;n');
    const subLines = lines.filter((l) =&gt; /&#92;bsub=[1-9]/.test(l));
    const leakyLines = lines.filter((l) =&gt; l.includes('name=labflow-leaky-req'));
    console.log(&#96;CLIENT LIST summary: total=&#36;{lines.length}, subscriber_clients(sub&gt;=1)=&#36;{subLines.length}, leaked_clients=&#36;{leakyLines.length}&#96;);
    if (subLines[0]) {
      const fields = subLines[0].split(' ').filter((f) =&gt; /^(name|sub|cmd|resp)=/.test(f)).join(' ');
      console.log('Hijacked client:', fields);
    }
    const infoClients = await inspector.info('clients');
    const clientStats = infoClients
      .split('&#92;r&#92;n')
      .filter((l) =&gt; /^(connected_clients|blocked_clients|maxclients):/.test(l))
      .join(' | ');
    console.log('INFO clients:', clientStats);
  } finally {
    await Promise.allSettled([
      api.disconnect(), sharedWorker.quit(), inspector.quit(),
      ...leakedClients.map((c) =&gt; c.quit()),
    ]);
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Tự tay nói giao thức RESP2 và RESP3 qua TCP không cần thư viện</h4>
<p><strong>Vì sao làm bước này:</strong> Mọi thư viện Redis — dù là <code>ioredis</code>, <code>node-redis</code> hay Jedis bên Java — thực chất chỉ là bộ đóng gói và giải mã một giao thức văn bản chạy trên TCP (<a href="/courses/redis/learn?lessonSlug=rd-1-3-resp">Bài 1.3</a>). Tự viết bộ mã hoá 15 dòng giúp bạn hiểu tận gốc vì sao <code>STRLEN</code> đếm byte UTF-8 chứ không đếm ký tự, vì sao <code>HGETALL</code> trả mảng phẳng ở RESP2 nhưng trả map có kiểu ở RESP3, và vì sao mã bắt lỗi chỉ được so khớp từ đầu tiên.</p>
<p><strong>Việc phải làm:</strong> Tạo tệp <code>01-resp-client.mjs</code> chỉ dùng module có sẵn <code>node:net</code> (không import <code>ioredis</code>):</p>
<ol>
  <li>Hoàn thiện <code>encodeRespCommand(args)</code> trả về chuỗi khung mảng RESP2 <code>*N&#92;r&#92;n&#36;&lt;số_byte&gt;&#92;r&#92;n&lt;tham_số&gt;&#92;r&#92;n…</code>, tính độ dài bằng <code>Buffer.byteLength(str, 'utf8')</code> (tuyệt đối không dùng <code>str.length</code>).</li>
  <li>Hoàn thiện <code>getRedisErrorCode(rawErrorLine)</code> để rút ra đúng từ đầu tiên ổn định sau dấu <code>-</code> (ví dụ <code>WRONGTYPE</code>, <code>ERR</code>, <code>LOADING</code>, <code>READONLY</code>).</li>
  <li>Gửi bảy câu lệnh RESP2 trên cùng một kết nối TCP: <code>PING</code>, <code>SET labflow:room:A101:name "Phòng Lab A101"</code>, <code>GET</code>, <code>STRLEN</code>, <code>LPUSH labflow:room:A101:name x</code> (cố tình gây lỗi <code>WRONGTYPE</code>), <code>HSET labflow:room:A101:meta status available seats 40</code>, và <code>HGETALL labflow:room:A101:meta</code>. Quan sát đủ 5 ký hiệu kiểu RESP2 (<code>+</code>, <code>&#36;</code>, <code>:</code>, <code>-</code>, <code>*</code>).</li>
  <li>Mở kết nối thứ hai, gửi <code>HELLO 3</code> rồi <code>HGETALL labflow:room:A101:meta</code> và quan sát ký hiệu map <code>%2</code> của RESP3.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Tệp khởi đầu: 01-resp-client.mjs (có sẵn hàm sendRaw và phần gửi QUIT)</span>
import net from 'node:net';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export function encodeRespCommand(args) {
  <span class="tok-comment">// TODO 1: trả về "*N&#92;r&#92;n" + từng tham số kèm tiền tố "$&lt;số_byte_utf8&gt;&#92;r&#92;n&lt;tham_số&gt;&#92;r&#92;n"</span>
  throw new Error('TODO 1');
}

export function getRedisErrorCode(rawErrorLine) {
  <span class="tok-comment">// TODO 2: bỏ dấu "-" ở đầu và trả về đúng từ đầu tiên</span>
  throw new Error('TODO 2');
}

function sendRaw(commands) {
  return new Promise((resolve, reject) =&gt; {
    const socket = net.createConnection({ host: '127.0.0.1', port: PORT });
    let data = '';
    socket.on('connect', () =&gt; {
      for (const args of commands) socket.write(encodeRespCommand(args));
      <span class="tok-comment">// Tự gửi thêm QUIT để Redis đẩy hết câu trả lời rồi đóng kết nối sạch</span>
      socket.write(encodeRespCommand(['QUIT']));
    });
    socket.on('data', (chunk) =&gt; { data += chunk.toString('utf8'); });
    socket.on('end', () =&gt; resolve(data));
    socket.on('error', reject);
  });
}

async function main() {
  const roomName = 'Phòng Lab A101';
  console.log(&#96;Original string: "&#36;{roomName}" | JS .length = &#36;{roomName.length} | UTF-8 bytes = &#36;{Buffer.byteLength(roomName, 'utf8')}&#96;);
  <span class="tok-comment">// TODO 3: Gửi đủ 7 lệnh RESP2 qua sendRaw([...]), in từng dòng trả lời &amp; rút mã lỗi từ dòng "-"</span>
  <span class="tok-comment">// TODO 4: Gọi sendRaw([['HELLO', '3'], ['HGETALL', 'labflow:room:A101:meta']]) và in phần %2 Map</span>
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi</strong> (chạy <code>node 01-resp-client.mjs</code>; khớp từng byte trên Redis 7.4+ và 8.2.2):</p>
<div class="out">Original string: "Phòng Lab A101" | JS .length = 14 | UTF-8 bytes = 15

--- RESP2 raw replies ---
+PONG
+OK
$15
Phòng Lab A101
:15
-WRONGTYPE Operation against a key holding the wrong kind of value
:2
*4
$6
status
$9
available
$5
seats
$2
40
+OK

Parsed error code (first token): WRONGTYPE

--- RESP3 HGETALL reply (starts with %2 Map) ---
%2
$6
status
$9
available
$5
seats
$2
40</div>
<p>Lưu ý dòng <code>+OK</code> cuối cùng trong phần RESP2 là câu trả lời cho lệnh <code>QUIT</code> do <code>sendRaw()</code> tự gửi thêm ở cuối để Redis đẩy hết kết quả trong bộ đệm rồi đóng kết nối sạch.</p>
<p><em>Đối chiếu thêm bằng <code>redis-cli</code>:</em> Gõ <code>redis-cli STRLEN labflow:room:A101:name</code> (trả <code>15</code>) rồi so sánh <code>redis-cli HGETALL labflow:room:A101:meta</code> với <code>redis-cli -3 HGETALL labflow:room:A101:meta</code> để thấy khác biệt hiển thị giữa RESP2 và RESP3 ngay trên CLI.</p>
<p><strong>Đạt khi:</strong> <code>01-resp-client.mjs</code> in đủ năm ký hiệu RESP2 (<code>+</code>, <code>&#36;</code>, <code>:</code>, <code>-</code>, <code>*</code>), hiện <code>JS .length = 14 | UTF-8 bytes = 15</code> khớp con số <code>:15</code> của <code>STRLEN</code>, hàm <code>getRedisErrorCode</code> rút ra đúng <code>WRONGTYPE</code>, và phần RESP3 bắt đầu bằng <code>%2</code>.</p>

<h4>Nhiệm vụ 2 — Đo cú chặn một luồng, soi bộ đệm vòng đời lệnh và ép ngắt subscriber chậm</h4>
<p><strong>Vì sao làm bước này:</strong> Vì Redis chạy mọi câu lệnh trên MỘT luồng duy nhất (<a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Bài 1.1</a>), một lệnh chậm sẽ chặn tất cả các client khác — nâng cấp máy chủ lên 16 nhân cũng không chữa được. Cùng lúc đó, <a href="/courses/redis/learn?lessonSlug=rd-1-2-vong-doi-lenh">Bài 1.2</a> chỉ ra rằng <code>CLIENT LIST</code> phơi bày bộ đệm truy vấn (<code>qbuf</code>), bộ đệm ra (<code>obl</code>, <code>oll</code>, <code>omem</code>) và lệnh vừa chạy (<code>cmd</code>), giới hạn <code>client-output-buffer-limit</code> lặng lẽ ngắt bên đăng ký Pub/Sub đọc chậm khi <code>omem</code> vượt trần, và <code>SET</code> trả về <code>OK</code> trước mọi lần ghi đĩa.</p>
<p><strong>Việc phải làm:</strong> Lưu và hoàn thiện <code>02-single-thread-and-lifecycle.mjs</code>:</p>
<ol>
  <li>In <code>redis_version</code>, <code>multiplexing_api</code>, và <code>io_threads_active</code> từ <code>INFO server</code>, kèm <code>CONFIG GET client-output-buffer-limit</code> và <code>CONFIG GET appendfsync</code>.</li>
  <li>Đo thời gian lệnh <code>health.ping()</code> khi máy chủ đang rảnh.</li>
  <li>Gửi <code>blocker.call('DEBUG', 'SLEEP', '1')</code> (không <code>await</code> ngay), đợi 50 ms, rồi gửi <code>health.ping()</code> trên kết nối <code>health</code> tách biệt và đo xem lệnh <code>PING</code> vốn <code>O(1)</code> đó phải đứng chờ bao lâu.</li>
  <li>Gọi <code>health.client('LIST')</code> để in các trường <code>name</code>, <code>qbuf</code>, <code>qbuf-free</code>, <code>obl</code>, <code>oll</code>, <code>omem</code>, <code>cmd</code>, <code>resp</code> của hai kết nối; sau đó chạy <code>SET labflow:audit:last ok</code> và đọc <code>INFO persistence</code>.</li>
  <li>Chứng minh cơ chế ngắt bộ đệm ra: hạ tạm giới hạn Pub/Sub bằng <code>CONFIG SET client-output-buffer-limit "pubsub 1mb 1mb 5"</code>, mở một kết nối <code>node:net</code> đặt tên <code>labflow-slow-sub</code> chạy <code>SUBSCRIBE labflow:firehose</code> rồi gọi ngay <code>socket.pause()</code> (ngừng đọc để giả lập bên đăng ký chậm), liên tiếp <code>PUBLISH</code> các gói 64 KB từ <code>health</code> để thấy <code>CLIENT LIST</code> hiện <code>omem &gt; 0</code> rồi <code>labflow-slow-sub</code> biến mất hẳn khỏi <code>CLIENT LIST</code>, và khôi phục lại <code>client-output-buffer-limit</code> gốc trong <code>finally</code>.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Tệp khởi đầu: 02-single-thread-and-lifecycle.mjs</span>
import net from 'node:net';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const blocker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-blocker' });
  const health = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-health' });
  try {
    <span class="tok-comment">// TODO 1: INFO server + CONFIG GET client-output-buffer-limit &amp; appendfsync</span>
    <span class="tok-comment">// TODO 2: Đo độ trễ health.ping() khi rảnh</span>
    <span class="tok-comment">// TODO 3: Gửi blocker.call('DEBUG', 'SLEEP', '1') không await, đợi 50 ms, đo health.ping()</span>
    <span class="tok-comment">// TODO 4: In CLIENT LIST (name, qbuf, qbuf-free, obl, oll, omem, cmd, resp) + SET &amp; INFO persistence</span>
    <span class="tok-comment">// TODO 5: Đặt "pubsub 1mb 1mb 5", pause một socket net đang SUBSCRIBE, PUBLISH các gói 64 KB để thấy omem &gt; 0 rồi bị ngắt, hoàn lại cấu hình trong finally</span>
  } finally {
    await Promise.allSettled([blocker.quit(), health.quit()]);
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn macOS arm64, Node 26.8.1, Redis 8.2.2 — máy bạn sẽ khác ở cột <code>redis_version</code>, <code>multiplexing_api</code> [Linux/Docker là <code>epoll</code>, macOS chạy gốc là <code>kqueue</code>], số mili giây, số gói <code>PUBLISH</code> trước khi bị ngắt, và <code>qbuf-free</code>/<code>aof_enabled</code>):</p>
<div class="out">=== INFO server ===
redis_version:8.2.2
multiplexing_api:kqueue
io_threads_active:0

=== Lifecycle configs ===
client-output-buffer-limit: normal 0 0 0 slave 268435456 67108864 60 pubsub 33554432 8388608 60
appendfsync: everysec

=== Single-thread blocking test ===
PING when idle: PONG in 0.14 ms
PING during DEBUG SLEEP 1: PONG in 949.46 ms

=== CLIENT LIST (key lifecycle fields) ===
name=labflow-blocker qbuf=0 qbuf-free=0 obl=0 oll=0 omem=0 cmd=debug resp=2
name=labflow-health qbuf=26 qbuf-free=20448 obl=0 oll=0 omem=0 cmd=client|list resp=2

=== Write vs durability ===
SET labflow:audit:last ok -&gt; OK
rdb_changes_since_last_save:1
aof_enabled:0

=== Slow Pub/Sub subscriber &amp; omem eviction ===
Mid-burst (omem &gt; 0): name=labflow-slow-sub qbuf=0 qbuf-free=0 obl=0 oll=1 omem=65560 cmd=subscribe resp=2
After 28 x 64KB publishes: labflow-slow-sub evicted by Redis (in CLIENT LIST = 0)</div>
<p>Ba bài học cốt lõi rút ra ngay từ bảng output trên:</p>
<ul>
  <li><strong>Chặn trên một luồng:</strong> <code>labflow-health</code> là một kết nối TCP hoàn toàn khác chỉ gửi lệnh <code>PING</code> có độ phức tạp <code>O(1)</code>, vậy mà vẫn đứng chờ ~950 ms vì <code>labflow-blocker</code> đang giữ luồng thực thi duy nhất.</li>
  <li><strong>Ghi vào RAM vs độ bền đĩa (RDB/AOF):</strong> Trong Redis tạm mặc định này, AOF đang tắt (<code>aof_enabled:0</code>) nên chỉ <code>rdb_changes_since_last_save:1</code> tăng lên: chữ <code>OK</code> về ngay sau khi cập nhật RAM, trước mọi lần ghi đĩa. Khi bật <code>appendonly yes</code> thì chính sách <code>appendfsync: everysec</code> mới có tác dụng — và ngay cả lúc đó, lệnh ghi vẫn chỉ được nối vào bộ đệm AOF trong RAM rồi luồng nền đẩy xuống đĩa muộn nhất mỗi giây một lần, nên chữ <code>OK</code> vẫn về trước khi dữ liệu nằm trên đĩa (<a href="/courses/redis/learn?lessonSlug=rd-1-2-vong-doi-lenh">Bài 1.2</a> và <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Chương 9</a>).</li>
  <li><strong>Trần bộ đệm ra:</strong> Mặc định <code>normal 0 0 0</code> không chặn trần bộ đệm ra của client thường, còn <code>pubsub</code> có trần cứng/mềm (mặc định 32 MB / 8 MB trong 60 giây). Khi cho <code>labflow-slow-sub</code> ngừng đọc dưới trần 1 MB, danh sách câu trả lời chờ của nó phình lên (<code>oll=1 omem=65560</code>) rồi bị Redis lặng lẽ ngắt bỏ để một subscriber chậm không làm cạn RAM máy chủ (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Chương 8</a>).</li>
</ul>
<p><strong>Đạt khi:</strong> Độ trễ <code>PING</code> trong lúc chạy <code>DEBUG SLEEP 1</code> vọt lên từ 900 ms trở lên (so với dưới 5 ms khi rảnh), <code>CLIENT LIST</code> chỉ ra rõ hai dòng <code>name=labflow-blocker</code> (<code>cmd=debug</code>) và <code>name=labflow-health</code>, và <code>labflow-slow-sub</code> hiện <code>omem &gt; 0</code> giữa đợt bắn rồi biến mất khỏi <code>CLIENT LIST</code> (kèm khôi phục lại <code>client-output-buffer-limit</code> gốc).</p>

<h4>Nhiệm vụ 3 — Diệt vòng lặp N+1 của LabFlow bằng MGET, pipeline chia mẻ và --pipe</h4>
<p><strong>Vì sao làm bước này:</strong> Trên trang dashboard 200 phòng của LabFlow, viết vòng lặp <code>for</code> gọi <code>await redis.get(...)</code> 200 lần đồng nghĩa trả 200 vòng mạng (RTT) (<a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Bài 1.4</a>; xem thêm đo đạc trong <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-1-redis-co-ban">Node.js 12.1</a>). Ở nhiệm vụ này bạn áp dụng đủ ba nguyên tắc của Bài 1.4: ưu tiên lệnh nhiều tham số (<code>MGET</code>) khi có sẵn, dùng <code>pipeline()</code> chia mẻ (100–1000 lệnh mỗi mẻ để không làm phình <code>omem</code> và không giữ luồng quá lâu) khi cần trộn nhiều lệnh khác nhau, và kiểm chứng pipeline không phải là giao dịch.</p>
<p><strong>Việc phải làm:</strong> Lưu tệp khởi đầu <code>03-pipeline-bench.mjs</code> bên dưới (đã có sẵn <code>seedRooms</code>, <code>loadStatusesSequential</code> và <code>loadDashboardSequential</code>) rồi hoàn thiện ba TODO và script nạp hàng loạt:</p>
<ol>
  <li>Viết <code>loadStatusesMget(redis)</code> lấy toàn bộ 200 khoá <code>labflow:room:1..200:status</code> bằng ĐÚNG MỘT lệnh <code>MGET</code> rồi đo tốc độ so với <code>loadStatusesSequential</code>.</li>
  <li>Viết <code>loadDashboardPipelined(redis, chunkSize = 100)</code> lấy đồng thời <code>HGETALL labflow:room:i:info</code> và <code>TTL labflow:room:i:status</code> cho 200 phòng (tổng 400 lệnh) bằng cách chia từng mẻ tối đa 100 lệnh qua <code>redis.pipeline()</code>, rồi đo so với <code>loadDashboardSequential</code>.</li>
  <li>Viết <code>testPipelineErrorIsolation(redis)</code> gửi đúng 3 lệnh trong cùng 1 pipeline: (1) <code>SET labflow:pipe:a 1</code>, (2) <code>LPUSH labflow:pipe:a bad</code> (cố tình gây lỗi <code>WRONGTYPE</code> trên chính khoá chuỗi <code>labflow:pipe:a</code>), và (3) <code>SET labflow:pipe:b 2</code>. Kiểm chứng lệnh số 2 báo <code>WRONGTYPE</code> trong khi lệnh số 3 VẪN chạy và ghi được <code>labflow:pipe:b = "2"</code>.</li>
  <li>Chạy thêm script nạp hàng loạt (<code>03b-bulk-pipe.mjs</code>) sinh 2.000 lệnh <code>SET</code> dạng RESP2 thô rồi đẩy vào <code>redis-cli --pipe</code>, kiểm tra lại bằng <code>DBSIZE</code>.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Tệp khởi đầu: 03-pipeline-bench.mjs (có sẵn seedRooms và hai hàm tuần tự chậm)</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const ROOM_COUNT = 200;

async function seedRooms(redis) {
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    pipe.set(&#96;labflow:room:&#36;{i}:status&#96;, i % 3 === 0 ? 'booked' : 'available', 'EX', 300);
    pipe.hset(&#96;labflow:room:&#36;{i}:info&#96;, {
      name: &#96;Room-&#36;{i}&#96;,
      building: i &lt;= 100 ? 'Alpha' : 'Beta',
      seats: String(30 + (i % 20)),
    });
  }
  await pipe.exec();
}

async function loadStatusesSequential(redis) {
  const result = [];
  for (let i = 1; i &lt;= ROOM_COUNT; i++) result.push(await redis.get(&#96;labflow:room:&#36;{i}:status&#96;));
  return result;
}

async function loadStatusesMget(redis) {
  <span class="tok-comment">// TODO 1: lấy đủ 200 khoá :status trong MỘT lệnh MGET</span>
  throw new Error('TODO 1');
}

async function loadDashboardSequential(redis) {
  const rooms = [];
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    const info = await redis.hgetall(&#96;labflow:room:&#36;{i}:info&#96;);
    const ttl = await redis.ttl(&#96;labflow:room:&#36;{i}:status&#96;);
    rooms.push({ id: i, info, ttl });
  }
  return rooms;
}

async function loadDashboardPipelined(redis, chunkSize = 100) {
  <span class="tok-comment">// TODO 2: lấy HGETALL + TTL cho đủ 200 phòng theo từng mẻ tối đa chunkSize lệnh</span>
  throw new Error('TODO 2');
}

async function testPipelineErrorIsolation(redis) {
  <span class="tok-comment">// TODO 3: pipeline gồm SET labflow:pipe:a 1, LPUSH labflow:pipe:a bad (WRONGTYPE), SET labflow:pipe:b 2</span>
  throw new Error('TODO 3');
}</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn macOS arm64, Node 26.8.1, Redis 8.2.2 trên mạng nội bộ <code>127.0.0.1</code> — trên mạng thật giữa các container/VPS có RTT lớn hơn, mức tăng tốc còn cao hơn nữa; số mili giây và hệ số nhanh hơn trên máy bạn sẽ khác; ở mục 3, <code>cmd 1</code> = <code>SET labflow:pipe:a 1</code>, <code>cmd 2</code> = <code>LPUSH labflow:pipe:a bad</code>, và <code>cmd 3</code> = <code>SET labflow:pipe:b 2</code>):</p>
<div class="out">=== Benchmark 1: Read 200 room statuses ===
Sequential GET x200 : 18.50 ms (count=200, room1=available)
Single MGET (200)   : 0.41 ms (count=200, room1=available)
Speedup (MGET vs seq): 44.9x

=== Benchmark 2: Read 200 rooms (HGETALL + TTL = 400 commands) ===
Sequential x400          : 22.37 ms (count=200, sample=Room-1)
Chunked pipeline (100/ch): 1.58 ms (count=200, sample=Room-1)
Speedup (pipe vs seq)    : 14.2x

=== Pipeline != Transaction (error isolation) ===
cmd 1: OK -&gt; OK
cmd 2: ERR WRONGTYPE
cmd 3: OK -&gt; OK
GET labflow:pipe:b after mid-pipeline WRONGTYPE = "2"</div>
<p>Và output thật của bước nạp hàng loạt <code>03b-bulk-pipe.mjs</code> (đẩy 2.000 lệnh RESP vào <code>redis-cli --pipe</code>):</p>
<div class="out">All data transferred. Waiting for the last reply...
Last reply received from server.
errors: 0, replies: 2000
DBSIZE: 2000 (elapsed 10.1 ms)</div>
<p><strong>Đạt khi:</strong> Cả <code>MGET</code> lẫn <code>pipeline()</code> chia mẻ trả kết quả bằng nhau và y hệt bản tuần tự (đủ 200 phòng, <code>room1=available</code>, <code>sample=Room-1</code>) và đều nhanh hơn vòng tuần tự (<code>speedup &gt; 1</code>; trên localhost thường thấy <code>&gt; 5x</code>), <code>cmd 2</code> trả mã <code>WRONGTYPE</code> trong khi <code>labflow:pipe:b</code> vẫn có giá trị <code>"2"</code>, và <code>redis-cli --pipe</code> báo <code>errors: 0, replies: 2000</code>.</p>

<h4>Nhiệm vụ 4 — Bắt lỗi và sửa sự cố: kết nối bị bắt cóc và rò rỉ socket</h4>
<p><strong>Vì sao làm bước này:</strong> Quản lý kết nối sai là nguồn gây lỗi số 1 khi dùng Redis trong Node.js (<a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Bài 1.5</a>). Một client dùng chung đủ sức phục vụ đồng thời nhiều lệnh thường nhờ cơ chế tự đóng pipeline, nhưng <code>SUBSCRIBE</code> trên RESP2 sẽ khoá socket sang chế độ đăng ký còn <code>BLPOP</code> giữ chặt socket chờ dữ liệu. Tạo <code>new Redis()</code> mới trong từng request thì làm rò rỉ socket tới khi đụng trần <code>maxclients</code> (mặc định 10.000; sẽ học sâu hơn ở <a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">Chương 10</a>).</p>
<p><strong>Bước 1 — Tái hiện sự cố trước khi sửa:</strong> Chạy nguyên bản tệp khởi đầu <code>node 04-buggy-client.mjs</code> (chưa sửa gì cả) để nhìn tận mắt cả 3 lỗi cùng số liệu <code>INFO clients</code> (bạn cũng có thể chạy <code>redis-cli INFO clients | grep -E 'connected_clients|maxclients'</code> ở một terminal khác khi bản lỗi đang giữ kết nối — sẽ thấy <code>connected_clients</code> quanh 19 tính cả <code>redis-cli</code>, rồi giảm mạnh xuống ~4 sau khi sửa):</p>
<div class="out">=== Bug A: SUBSCRIBE on shared client ===
GET failed: Connection in subscriber mode, only subscriber commands may be used

=== Bug B: BLPOP blocking shared client ===
PING on same client waited: 1095.6 ms (reply=PONG)

=== Bug C: Connection leak (new Redis per request) ===
CLIENT LIST summary: total=18, subscriber_clients(sub&gt;=1)=1, leaked_clients=15
Hijacked client: name=labflow-api-buggy sub=1 cmd=subscribe resp=2
INFO clients: connected_clients:18 | maxclients:10000 | blocked_clients:0</div>
<p>Nhìn hai dòng cuối: <code>sub=1 cmd=subscribe resp=2</code> là dấu vân tay của kết nối đã bị <code>SUBSCRIBE</code> bắt cóc, <code>leaked_clients=15</code> là 15 kết nối rò rỉ từ vòng lặp request, và <code>INFO clients</code> báo <code>connected_clients:18</code> đang ăn dần vào trần <code>maxclients:10000</code>.</p>
<p><strong>Bước 2 — Sửa triệt để trong <code>04-fixed-client.mjs</code>:</strong></p>
<ol>
  <li>Giữ ĐÚNG MỘT client dùng chung <code>api</code> (<code>connectionName: 'labflow-api'</code>) cho toàn bộ lệnh thường (<code>GET</code>, <code>SET</code>, <code>PUBLISH</code>, <code>PING</code>).</li>
  <li>Tách kết nối riêng cho bên đăng ký bằng <code>const sub = api.duplicate({ connectionName: 'labflow-sub' })</code> để chạy <code>SUBSCRIBE labflow:room-events</code>; gửi thử một tin qua <code>api.publish(...)</code> và kiểm chứng cả <code>api.get(...)</code> lẫn callback của <code>sub</code> đều chạy mượt.</li>
  <li>Tách kết nối riêng cho worker chặn bằng <code>const worker = api.duplicate({ connectionName: 'labflow-worker' })</code> chạy <code>BLPOP labflow:empty-queue 1</code>; đo <code>api.ping()</code> ngay trong lúc <code>worker</code> đang chờ.</li>
  <li>Dùng lại chính <code>api</code> cho cả 15 request (đây mới là bản sửa thực sự cho lỗi rò rỉ — tuyệt đối không tạo <code>new Redis()</code> trong vòng lặp), rồi in cả <code>CLIENT LIST</code> lẫn <code>INFO clients</code> (<code>connected_clients</code>, <code>blocked_clients</code>, <code>maxclients</code>). Như một <em>lưới an toàn bổ sung phía máy chủ</em> (không phải bản sửa rò rỉ), thử đặt <code>CONFIG SET timeout 300</code> cùng kiểm tra <code>tcp-keepalive</code>, sau đó hoàn lại <code>CONFIG SET timeout 0</code> (giá trị gốc) trong khối <code>finally</code> để không làm đổi cấu hình Redis dùng chung.</li>
</ol>
<p><strong>Output mong đợi</strong> (chạy <code>node 04-fixed-client.mjs</code>; số mili giây của <code>PING</code> thay đổi nhẹ tuỳ máy, và <code>total</code>/<code>connected_clients</code> bằng 3 nếu không có cửa sổ <code>redis-cli</code> nào khác đang mở):</p>
<div class="out">=== Fix A: Dedicated subscriber via duplicate() ===
GET on shared api succeeded: available
Subscriber received event: labflow:room-events -&gt; room:A101:booked

=== Fix B: Dedicated blocking worker via duplicate() ===
PING on shared api while worker waits in BLPOP: PONG in 0.26 ms

=== Fix C: Reuse shared client across 15 requests ===
CLIENT LIST summary: total=3, labflow_clients=3
  name=labflow-api sub=0 cmd=client|list resp=2
  name=labflow-sub sub=1 cmd=subscribe resp=2
  name=labflow-worker sub=0 cmd=blpop resp=2
INFO clients: connected_clients:3 | maxclients:10000 | blocked_clients:1

Server safety net (restored to 0s on exit): timeout=300s, tcp-keepalive=300s</div>
<p><em>Kiểm tra thêm ngoài terminal:</em> Gõ <code>redis-cli INFO clients | grep -E 'connected_clients|maxclients'</code> (và <code>redis-cli CONFIG GET maxclients</code>) để xác nhận số kết nối nhàn rỗi đã tụt về mức tối thiểu (1–2) và <code>timeout</code> đã được trả sạch về <code>0</code>.</p>
<p><strong>Đạt khi:</strong> Lệnh <code>GET</code> chạy thành công song song với <code>sub</code> nhận đúng tin nhắn, lệnh <code>PING</code> xong trong dưới 10 ms dù <code>worker</code> đang kẹt trong <code>BLPOP</code> (giảm từ ~1000 ms), <code>INFO clients</code> giảm từ <code>connected_clients:18</code> xuống còn <code>3</code> (kèm <code>blocked_clients:1</code>), và <code>CLIENT LIST</code> chỉ còn đúng 3 kết nối LabFlow (<code>labflow-api</code>, <code>labflow-sub</code> có <code>sub=1</code>, <code>labflow-worker</code> có <code>cmd=blpop</code>), không có kết nối rò rỉ.</p>

<h4>Nhiệm vụ 5 — Viết lớp bọc cache hỏng nhanh (fail-fast) sống sót khi Redis đứng hoặc sập</h4>
<p><strong>Vì sao làm bước này:</strong> Cache là lớp tăng tốc, không bao giờ được phép trở thành điểm hỏng đơn lẻ kéo sập cả ứng dụng (<a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Bài 1.5</a>; các khuôn cache chuyên sâu sẽ học ở <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Chương 6</a>). Nếu Redis bị treo sau một lệnh chậm hoặc khởi động lại trên VPS, để request chờ 30 giây hoặc văng lỗi chưa bắt sẽ làm chết trắng trang web. Cũng nhớ kỹ một quy luật: thời gian chờ phía client bảo vệ <em>độ trễ của API bạn</em> — nó KHÔNG huỷ được câu lệnh đang chạy dở trên máy chủ Redis.</p>
<p><strong>Việc phải làm:</strong> Lưu tệp khởi đầu <code>05-resilient-cache.mjs</code> bên dưới (đã có sẵn hàm giả lập PostgreSQL tốn 15 ms <code>fetchRoomsFromPostgres</code>, biến đếm <code>dbCalls</code>, <code>DEAD_PORT = 19149</code> và khung chạy 4 kịch bản) rồi hoàn thiện <code>makeCacheClient</code> và <code>cached</code>:</p>
<ol>
  <li>Viết <code>makeCacheClient(port, name)</code> bằng <code>ioredis</code> với các tuỳ chọn: <code>lazyConnect: true</code>, <code>connectTimeout: 500</code>, <code>commandTimeout: 150</code>, <code>maxRetriesPerRequest: 1</code>, <code>enableOfflineQueue: false</code>, <code>retryStrategy: () =&gt; null</code> (để thấy rõ fail-fast trong lab; production dùng chiến lược tăng dần thời gian thử lại — backoff), và gắn bộ lắng nghe <code>'error'</code> để tiến trình Node không sập.</li>
  <li>Viết <code>cached(redis, key, ttlSec, compute)</code>: bọc <code>redis.get(key)</code> trong <code>try/catch</code>; trúng cache thì trả <code>{ source: 'redis', data: JSON.parse(hit) }</code>; lỗi hoặc hết giờ thì in cảnh báo rồi rơi xuống gọi <code>await compute()</code> (truy vấn DB gốc); khi ghi lại cache thì gọi <code>redis.set(key, JSON.stringify(data), 'EX', ttlSec).catch(…)</code> không <code>await</code> để lỗi ghi cache không đánh sập request, và trả về <code>{ source: 'db', data }</code>.</li>
  <li>Chạy đủ 4 kịch bản kèm bước đọc lại <code>CLIENT LIST</code> sau sự cố: (1) MISS khi Redis khoẻ (gọi DB lần 1), (2) HIT khi Redis khoẻ (<code>dbCalls</code> giữ nguyên), (3) BLOCKED — client thứ hai <code>blocker</code> gọi <code>blocker.call('DEBUG', 'SLEEP', '1')</code> không <code>await</code>, đợi 30 ms, gọi <code>cached(...)</code> (cắt sau ~150 ms thay vì chờ 1000 ms), rồi mới <code>await sleepPromise</code>, và (4) DOWN — dùng cổng đóng <code>19149</code> vốn thường không ai nghe (nếu máy bạn đang dùng cổng này, đổi qua biến môi trường <code>DEAD_REDIS_PORT</code>), bọc <code>await deadCache.connect().catch(() =&gt; {})</code> trước khi gọi <code>cached(deadCache, …)</code> để lỗi lúc kết nối không làm thoát script, rồi kiểm chứng hỏng nhanh và trả dữ liệu từ DB.</li>
</ol>
<pre><code class="language-javascript"><span class="tok-comment">// Tệp khởi đầu: 05-resilient-cache.mjs (có sẵn giả lập DB 15 ms &amp; khung chạy 4 kịch bản)</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const DEAD_PORT = Number(process.env.DEAD_REDIS_PORT ?? 19149);

let dbCalls = 0;
async function fetchRoomsFromPostgres() {
  dbCalls++;
  await new Promise((r) =&gt; setTimeout(r, 15)); <span class="tok-comment">// Giả lập truy vấn PostgreSQL tốn 15 ms</span>
  return [
    { id: 'A101', status: 'available', seats: 40 },
    { id: 'A102', status: 'booked', seats: 35 },
  ];
}

export function makeCacheClient(port, name) {
  <span class="tok-comment">// TODO 1: trả về ioredis client cấu hình fail-fast + gắn client.on('error', () =&gt; {})</span>
  throw new Error('TODO 1');
}

export async function cached(redis, key, ttlSec, compute) {
  <span class="tok-comment">// TODO 2: try redis.get, rơi về compute(), gọi redis.set(...).catch(...) không await</span>
  throw new Error('TODO 2');
}

async function main() {
  const liveCache = makeCacheClient(PORT, 'labflow-cache');
  const blocker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-blocker' });
  const deadCache = makeCacheClient(DEAD_PORT, 'labflow-cache-dead');
  try {
    await liveCache.connect();
    await liveCache.del('labflow:dashboard:rooms');

    <span class="tok-comment">// 1) MISS &amp; 2) HIT</span>
    const t1 = performance.now();
    const r1 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;1) MISS (Redis healthy) : source=&#36;{r1.source}, rooms=&#36;{r1.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t1).toFixed(1)} ms&#96;);
    await new Promise((r) =&gt; setTimeout(r, 20));

    const t2 = performance.now();
    const r2 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;2) HIT  (Redis healthy) : source=&#36;{r2.source}, rooms=&#36;{r2.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t2).toFixed(1)} ms&#96;);

    <span class="tok-comment">// 3) BLOCKED: client thứ hai chạy DEBUG SLEEP 1 không await</span>
    const sleepPromise = blocker.call('DEBUG', 'SLEEP', '1');
    await new Promise((r) =&gt; setTimeout(r, 30));
    const t3 = performance.now();
    const r3 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;3) BLOCKED (1s sleep)   : source=&#36;{r3.source}, rooms=&#36;{r3.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t3).toFixed(1)} ms&#96;);
    await sleepPromise;

    <span class="tok-comment">// 4) DOWN: bắt lỗi connect() trên cổng đóng 19149 rồi mới gọi cached()</span>
    await deadCache.connect().catch(() =&gt; {});
    const t4 = performance.now();
    const r4 = await cached(deadCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;4) DOWN (Redis stopped) : source=&#36;{r4.source}, rooms=&#36;{r4.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t4).toFixed(1)} ms&#96;);
    await new Promise((r) =&gt; setTimeout(r, 30));

    <span class="tok-comment">// Đọc lại CLIENT LIST sau sự cố</span>
    const list = await blocker.client('LIST');
    const labflowClients = list.trim().split('&#92;n').filter((l) =&gt; l.includes('name=labflow-'));
    console.log(&#96;&#92;nPost-incident CLIENT LIST (&#36;{labflowClients.length} LabFlow clients):&#96;);
    for (const l of labflowClients) {
      console.log(' ', l.split(' ').filter((f) =&gt; /^(name|cmd|omem|idle)=/.test(f)).join(' '));
    }
  } finally {
    deadCache.disconnect();
    await Promise.allSettled([liveCache.quit(), blocker.quit()]);
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Output mong đợi</strong> (chạy <code>node 05-resilient-cache.mjs</code>; số mili giây trên máy bạn sẽ chênh lệch nhẹ):</p>
<div class="out">1) MISS (Redis healthy) : source=db, rooms=2, dbCalls=1, 16.4 ms
2) HIT  (Redis healthy) : source=redis, rooms=2, dbCalls=1, 0.3 ms
[cache-warn] read failed (Command timed out), falling back to DB
3) BLOCKED (1s sleep)   : source=db, rooms=2, dbCalls=2, 168.4 ms
[cache-warn] write failed (Command timed out)
[cache-warn] read failed (Connection is closed.), falling back to DB
[cache-warn] write failed (Connection is closed.)
4) DOWN (Redis stopped) : source=db, rooms=2, dbCalls=3, 15.3 ms

Post-incident CLIENT LIST (2 LabFlow clients):
  name=labflow-blocker idle=0 omem=0 cmd=client|list
  name=labflow-cache idle=0 omem=0 cmd=set</div>
<p>Để ý hai chi tiết quan trọng trong bảng output: thứ nhất, các dòng <code>[cache-warn] write failed</code> đến sau dòng <code>3)</code> (hoặc xen trước dòng <code>4)</code>) vì lệnh <code>redis.set(...)</code> chạy nền không <code>await</code> — thứ tự in log có thể lệch một chút trên máy bạn, chỉ cần mỗi kịch bản ra đúng <code>source</code> và <code>dbCalls</code>. Thứ hai, bảng <code>CLIENT LIST</code> sau sự cố vẫn hiện <code>name=labflow-cache ... cmd=set</code> với đúng 2 kết nối (không rò rỉ socket) — chứng minh Redis vẫn thực thi lệnh sau khi hết <code>DEBUG SLEEP 1</code> dù phía client đã cắt timeout lúc 150 ms!</p>
<p><em>Thử nghiệm thêm (tuỳ chọn):</em> Bạn có thể gõ <code>docker stop lab-redis</code> rồi trỏ <code>liveCache</code> vào cổng 6379 để thấy tận mắt lớp bọc chịu lỗi y hệt với container bị dừng thật, sau đó bật lại bằng <code>docker start lab-redis</code>.</p>
<p><strong>Đạt khi:</strong> Kịch bản 1 gọi DB (<code>dbCalls=1</code>), Kịch bản 2 đọc từ Redis (<code>dbCalls</code> vẫn là <code>1</code>), Kịch bản 3 rơi về DB trong dưới 300 ms dù Redis bị ngủ 1000 ms, Kịch bản 4 trả đủ danh sách phòng từ DB mà không ném ngoại lệ hay cảnh báo <code>UnhandledPromiseRejection</code> nào, và <code>CLIENT LIST</code> sau sự cố chỉ còn đúng 2 kết nối LabFlow (không rò rỉ socket).</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên <code>lazyConnect: true</code> + <code>await connect()</code> khi tắt hàng đợi ngoại tuyến (<code>enableOfflineQueue: false</code>).</strong> Mặc định <code>ioredis</code> sẽ xếp hàng tạm các câu lệnh bạn gọi trong vài mili giây đầu lúc bắt tay TCP chưa xong. Ngay khi bạn đặt <code>enableOfflineQueue: false</code> để Redis chết là hỏng nhanh, nếu bạn gọi ngay <code>await redis.get(...)</code> liền sau <code>new Redis(...)</code> thì lệnh sẽ văng lỗi <code>Stream isn't writeable and enableOfflineQueue options is false</code> ngay cả khi Redis hoàn toàn khoẻ mạnh! Cách đúng: luôn đi kèm <code>lazyConnect: true</code> và gọi <code>await redis.connect()</code> lúc khởi động server (hoặc đợi sự kiện <code>'ready'</code>).</p></div>
<ul>
  <li><strong>Triệu chứng:</strong> Báo lỗi <code>ERR DEBUG command not allowed</code> ở Nhiệm vụ 2 hoặc 5. &rarr; <strong>Nguyên nhân:</strong> Redis 7+ mặc định khoá lệnh <code>DEBUG</code>, và kết nối qua cổng ánh xạ của Docker tới container bằng IP cầu nối chứ không phải loopback, nên cờ <code>--enable-debug-command local</code> sẽ chặn lệnh gửi từ máy host. &rarr; <strong>Cách sửa:</strong> Chạy container Docker tạm (gắn <code>127.0.0.1:6379:6379</code>) với <code>redis-server --enable-debug-command yes</code> (chỉ dùng <code>--enable-debug-command local</code> khi chạy <code>redis-server</code> trực tiếp trên máy; tuyệt đối không bật <code>DEBUG</code> trên production).</li>
  <li><strong>Triệu chứng:</strong> Nhiệm vụ 1 bị treo hoặc Redis trả <code>ERR Protocol error</code> khi gửi tên phòng tiếng Việt <code>"Phòng Lab A101"</code>. &rarr; <strong>Nguyên nhân:</strong> Dùng <code>str.length</code> của JavaScript (14 đơn vị UTF-16) thay vì <code>Buffer.byteLength(str, 'utf8')</code> (15 byte) trong tiền tố độ dài <code>&#36;&lt;len&gt;</code>, khiến Redis đọc thiếu 1 byte và hiểu nhầm byte kế tiếp thành khung lệnh mới. &rarr; <strong>Cách sửa:</strong> Luôn đo độ dài chuỗi khối RESP bằng <code>Buffer.byteLength(str, 'utf8')</code>.</li>
  <li><strong>Triệu chứng:</strong> Node chết đột ngột với <code>[ioredis] Unhandled error event: Error: connect ECONNREFUSED</code> ở Nhiệm vụ 5 khi thử cổng đóng. &rarr; <strong>Nguyên nhân:</strong> <code>ioredis</code> kế thừa <code>EventEmitter</code> của Node; phát sự kiện <code>'error'</code> mà không có listener nào sẽ làm tiến trình Node thoát ngay lập tức. &rarr; <strong>Cách sửa:</strong> Luôn gắn <code>client.on('error', (err) =&gt; { /* ghi log an toàn */ })</code> ngay sau khi khởi tạo client.</li>
  <li><strong>Triệu chứng:</strong> Nhét 100.000 lệnh vào MỘT <code>redis.pipeline()</code> khổng lồ gây tăng vọt độ trễ cho mọi client khác và làm phình lớn <code>omem</code> trên máy chủ; với mặc định <code>normal 0 0 0</code>, kết nối thường không bị ngắt (nên RAM cứ tiếp tục phình). &rarr; <strong>Nguyên nhân:</strong> Toàn bộ 100.000 câu trả lời bị giữ trong RAM bộ đệm ra (<code>omem</code>) ở máy chủ và cả lô chạy một mạch trên luồng duy nhất. &rarr; <strong>Cách sửa:</strong> Chia mẻ 100–1000 lệnh mỗi lô như ở Nhiệm vụ 3.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Kẹt ở đâu mới mở từng tầng gợi ý từ 1 tới 3.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho từng nhiệm vụ</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Mọi câu lệnh gửi lên Redis đều là một mảng RESP2 chứa các chuỗi khối. Đếm byte theo UTF-8, kết thúc mỗi dòng bằng <code>&#92;r&#92;n</code>, và nhớ RESP3 được bật cho từng kết nối bằng lệnh <code>HELLO 3</code>.</li>
  <li><strong>Nhiệm vụ 2:</strong> Bắn <code>blocker.call('DEBUG', 'SLEEP', '1')</code> nhưng KHÔNG <code>await</code> ngay; chờ 50 ms cho Redis kịp ngủ rồi đo <code>await health.ping()</code> trên kết nối thứ hai, xong mới <code>await</code> promise ngủ kia.</li>
  <li><strong>Nhiệm vụ 3:</strong> Cùng một lệnh trên nhiều khoá &rarr; dùng <code>MGET</code>. Trộn lệnh khác nhau cho mỗi phòng (<code>HGETALL</code> + <code>TTL</code>) &rarr; cắt vòng lặp thành từng mẻ 50 phòng (= 100 lệnh) cho mỗi <code>redis.pipeline()</code>.</li>
  <li><strong>Nhiệm vụ 4:</strong> Phân vai theo socket: 1 client dùng chung cho mọi lệnh thường, <code>duplicate()</code> riêng cho Pub/Sub, <code>duplicate()</code> riêng cho worker chặn. Tuyệt đối không tạo <code>new Redis()</code> trong vòng lặp request.</li>
  <li><strong>Nhiệm vụ 5:</strong> Chỉ bọc lệnh đọc <code>get</code> trong <code>try/catch</code>; lệnh ghi <code>set</code> để chạy nền kèm <code>.catch(...)</code> để lỗi ghi không làm reject hàm <code>cached()</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Tên hàm và lệnh Redis trọng tâm</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> <code>Buffer.byteLength(String(arg), 'utf8')</code>; <code>rawErrorLine.replace(/^-/, '').trim().split(/&#92;s+/)[0]</code>.</li>
  <li><strong>Nhiệm vụ 2:</strong> <code>await health.info('server')</code>, <code>await health.config('GET', 'client-output-buffer-limit')</code>, <code>await health.config('GET', 'appendfsync')</code>, <code>await health.client('LIST')</code>, kèm <code>await health.config('SET', 'client-output-buffer-limit', 'pubsub 1mb 1mb 5')</code> và <code>slowSocket.pause()</code> (nhớ khôi phục lại giới hạn gốc trong <code>finally</code>).</li>
  <li><strong>Nhiệm vụ 3:</strong> <code>await redis.mget(...keys)</code>; <code>const replies = await pipe.exec()</code> trả mảng <code>[[err, value], ...]</code> đúng thứ tự lệnh đã xếp.</li>
  <li><strong>Nhiệm vụ 4:</strong> <code>const sub = api.duplicate({ connectionName: 'labflow-sub' })</code>; <code>sub.on('message', (ch, msg) =&gt; ...)</code>; <code>await api.publish('labflow:room-events', 'room:A101:booked')</code>; <code>await api.info('clients')</code>; và khi thử lưới an toàn phía máy chủ, lưu <code>timeout</code> gốc, đặt <code>300</code> rồi hoàn lại trong <code>finally</code>.</li>
  <li><strong>Nhiệm vụ 5:</strong> <code>new Redis({ lazyConnect: true, connectTimeout: 500, commandTimeout: 150, maxRetriesPerRequest: 1, enableOfflineQueue: false, retryStrategy: () =&gt; null })</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Đoạn mã khung gần lời giải cho hai chỗ dễ vướng nhất</summary>
<pre><code class="language-javascript"><span class="tok-comment">// Nhiệm vụ 1: Hàm mã hoá lệnh sang RESP2</span>
export function encodeRespCommand(args) {
  let out = &#96;*&#36;{args.length}&#92;r&#92;n&#96;;
  for (const arg of args) {
    const str = String(arg);
    out += &#96;&#36;&#36;{Buffer.byteLength(str, 'utf8')}&#92;r&#92;n&#36;{str}&#92;r&#92;n&#96;;
  }
  return out;
}

<span class="tok-comment">// Nhiệm vụ 3: Vòng lặp chia mẻ pipeline (2 lệnh/phòng -&gt; roomsPerChunk = chunkSize / 2)</span>
const roomsPerChunk = Math.max(1, Math.floor(chunkSize / 2));
for (let start = 1; start &lt;= ROOM_COUNT; start += roomsPerChunk) {
  const end = Math.min(ROOM_COUNT, start + roomsPerChunk - 1);
  const pipe = redis.pipeline();
  for (let i = start; i &lt;= end; i++) {
    pipe.hgetall(&#96;labflow:room:&#36;{i}:info&#96;);
    pipe.ttl(&#96;labflow:room:&#36;{i}:status&#96;);
  }
  const replies = await pipe.exec(); <span class="tok-comment">// ghép cặp replies[idx] và replies[idx + 1]</span>
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1: Bộ mã hoá RESP2/RESP3 thuần, đếm byte UTF-8 &amp; rút mã lỗi</td><td>2</td><td><code>01-resp-client.mjs</code> chỉ dùng <code>node:net</code>, in đủ 5 ký hiệu RESP2, hiện <code>14</code> ký tự so với <code>15</code> byte khớp <code>STRLEN</code>, rút đúng <code>WRONGTYPE</code>, và in <code>%2</code> khi chạy <code>HELLO 3</code>.</td></tr>
    <tr><td>Nhiệm vụ 2: Đo cú chặn một luồng, soi <code>CLIENT LIST</code> &amp; kiểm chứng ngắt vì <code>omem</code></td><td>2</td><td><code>PING</code> lúc rảnh &lt; 5 ms so với lúc chạy <code>DEBUG SLEEP 1</code> &gt; 900 ms; in được <code>multiplexing_api</code>, <code>client-output-buffer-limit</code>, <code>appendfsync</code>, hai client có tên trong <code>CLIENT LIST</code>, và chứng minh <code>labflow-slow-sub</code> có <code>omem &gt; 0</code> rồi bị Redis ngắt (khôi phục giới hạn gốc).</td></tr>
    <tr><td>Nhiệm vụ 3: <code>MGET</code>, <code>pipeline()</code> chia mẻ, cô lập lỗi &amp; nạp hàng loạt <code>--pipe</code></td><td>2</td><td>Hai cách tối ưu trả kết quả y hệt bản tuần tự (200 phòng, <code>room1=available</code>, <code>sample=Room-1</code>) với <code>speedup &gt; 1</code>; lỗi <code>WRONGTYPE</code> trên <code>labflow:pipe:a</code> ở lệnh 2 không chặn lệnh 3 (<code>labflow:pipe:b == "2"</code>); <code>redis-cli --pipe</code> nạp 2.000 khoá với <code>errors: 0</code>.</td></tr>
    <tr><td>Nhiệm vụ 4: Tái hiện và sửa lỗi bắt cóc <code>SUBSCRIBE</code>/<code>BLPOP</code> cùng rò rỉ kết nối</td><td>2</td><td>Bản hỏng tái hiện đủ 3 lỗi và hiện <code>connected_clients:18</code>; bản sửa chạy <code>GET</code> + <code>PUBLISH</code> + <code>PING</code> (&lt; 10 ms) mượt trong lúc <code>BLPOP</code> chờ, <code>CLIENT LIST</code>/<code>INFO clients</code> chỉ còn đúng 3 kết nối LabFlow và hoàn lại <code>timeout</code>.</td></tr>
    <tr><td>Nhiệm vụ 5: Lớp bọc <code>cached()</code> hỏng nhanh (fail-fast) khi Redis treo hoặc sập</td><td>2</td><td>MISS gọi DB 1 lần, HIT không gọi DB, Redis bị chặn cắt gần 150 ms và rơi về DB, cổng đóng hỏng nhanh (&lt; 50 ms) không văng lỗi chưa bắt, và <code>CLIENT LIST</code> sau sự cố xác nhận không rò rỉ socket.</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mức đạt: &ge; 8/10 và không để rò rỉ socket hay crash vì <code>Unhandled error</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là mã lời giải hoàn chỉnh cho cả năm nhiệm vụ kèm giải thích lý do từng quyết định thiết kế. Toàn bộ đã chạy thật trên Redis 8.2.2 (macOS arm64, Node 26.8.1) để sinh ra các bảng output ở trên.</p>

<h4>1. Lời giải — <code>01-resp-client.mjs</code></h4>
<pre><code class="language-javascript">import net from 'node:net';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

export function encodeRespCommand(args) {
  let out = &#96;*&#36;{args.length}&#92;r&#92;n&#96;;
  for (const arg of args) {
    const str = String(arg);
    const bytes = Buffer.byteLength(str, 'utf8');
    out += &#96;&#36;&#36;{bytes}&#92;r&#92;n&#36;{str}&#92;r&#92;n&#96;;
  }
  return out;
}

export function getRedisErrorCode(rawErrorLine) {
  const trimmed = rawErrorLine.replace(/^-/, '').trim();
  return trimmed.split(/&#92;s+/)[0] ?? '';
}

function sendRaw(commands) {
  return new Promise((resolve, reject) =&gt; {
    const socket = net.createConnection({ host: '127.0.0.1', port: PORT });
    let data = '';
    socket.on('connect', () =&gt; {
      for (const args of commands) socket.write(encodeRespCommand(args));
      socket.write(encodeRespCommand(['QUIT']));
    });
    socket.on('data', (chunk) =&gt; { data += chunk.toString('utf8'); });
    socket.on('end', () =&gt; resolve(data));
    socket.on('error', reject);
  });
}

async function main() {
  const roomName = 'Phòng Lab A101';
  console.log(&#96;Original string: "&#36;{roomName}" | JS .length = &#36;{roomName.length} | UTF-8 bytes = &#36;{Buffer.byteLength(roomName, 'utf8')}&#96;);
  const resp2Raw = await sendRaw([
    ['PING'],
    ['SET', 'labflow:room:A101:name', roomName],
    ['GET', 'labflow:room:A101:name'],
    ['STRLEN', 'labflow:room:A101:name'],
    ['LPUSH', 'labflow:room:A101:name', 'x'],
    ['HSET', 'labflow:room:A101:meta', 'status', 'available', 'seats', '40'],
    ['HGETALL', 'labflow:room:A101:meta'],
  ]);
  console.log('&#92;n--- RESP2 raw replies ---');
  for (const line of resp2Raw.split('&#92;r&#92;n').filter(Boolean)) console.log(line);

  const errLine = resp2Raw.split('&#92;r&#92;n').find((l) =&gt; l.startsWith('-')) ?? '';
  console.log(&#96;&#92;nParsed error code (first token): &#36;{getRedisErrorCode(errLine)}&#96;);

  const resp3Raw = await sendRaw([['HELLO', '3'], ['HGETALL', 'labflow:room:A101:meta']]);
  const resp3Lines = resp3Raw.split('&#92;r&#92;n').filter(Boolean);
  const mapStart = resp3Lines.findIndex((l) =&gt; l.startsWith('%2'));
  console.log('&#92;n--- RESP3 HGETALL reply (starts with %2 Map) ---');
  console.log(resp3Lines.slice(mapStart, mapStart + 9).join('&#92;n'));
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Vì sao:</strong> Dùng <code>Buffer.byteLength</code> bảo đảm giao thức an toàn nhị phân với cả tiếng Việt UTF-8 lẫn ảnh/dữ liệu nhị phân. Gửi <code>QUIT</code> ở cuối giúp Redis trả hết toàn bộ câu trả lời trong bộ đệm rồi tự đóng socket gọn gàng để sự kiện <code>'end'</code> kích hoạt chắc chắn.</p>

<h4>2. Lời giải — <code>02-single-thread-and-lifecycle.mjs</code></h4>
<pre><code class="language-javascript">import net from 'node:net';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function parseClientList(raw, filterFn) {
  return raw
    .trim()
    .split('&#92;n')
    .filter(filterFn)
    .map((l) =&gt;
      l
        .split(' ')
        .filter((f) =&gt; /^(name|qbuf|qbuf-free|obl|oll|omem|cmd|resp)=/.test(f))
        .join(' '),
    );
}

async function main() {
  const blocker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-blocker' });
  const health = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-health' });
  let origOutBufLimit = null;
  let slowSocket = null;

  try {
    const infoServer = await health.info('server');
    const serverLines = infoServer
      .split('&#92;r&#92;n')
      .filter((l) =&gt; /^(redis_version|multiplexing_api|io_threads_active):/.test(l));
    console.log('=== INFO server ===');
    console.log(serverLines.join('&#92;n'));

    const [, outBufLimit] = await health.config('GET', 'client-output-buffer-limit');
    origOutBufLimit = outBufLimit;
    const [, appendfsync] = await health.config('GET', 'appendfsync');
    console.log('&#92;n=== Lifecycle configs ===');
    console.log('client-output-buffer-limit:', outBufLimit);
    console.log('appendfsync:', appendfsync);

    const tIdle = performance.now();
    const pongIdle = await health.ping();
    console.log('&#92;n=== Single-thread blocking test ===');
    console.log(&#96;PING when idle: &#36;{pongIdle} in &#36;{(performance.now() - tIdle).toFixed(2)} ms&#96;);

    const sleepPromise = blocker.call('DEBUG', 'SLEEP', '1');
    await new Promise((r) =&gt; setTimeout(r, 50));
    const tBlocked = performance.now();
    const pongBlocked = await health.ping();
    const blockedMs = performance.now() - tBlocked;
    await sleepPromise;
    console.log(&#96;PING during DEBUG SLEEP 1: &#36;{pongBlocked} in &#36;{blockedMs.toFixed(2)} ms&#96;);

    const rawList = await health.client('LIST');
    console.log('&#92;n=== CLIENT LIST (key lifecycle fields) ===');
    for (const line of parseClientList(rawList, (l) =&gt; l.includes('name=labflow-'))) console.log(line);

    const setRes = await health.set('labflow:audit:last', 'ok');
    const persistInfo = await health.info('persistence');
    const persistLines = persistInfo
      .split('&#92;r&#92;n')
      .filter((l) =&gt; /^(aof_enabled|rdb_changes_since_last_save):/.test(l));
    console.log('&#92;n=== Write vs durability ===');
    console.log('SET labflow:audit:last ok -&gt;', setRes);
    console.log(persistLines.join('&#92;n'));

    console.log('&#92;n=== Slow Pub/Sub subscriber &amp; omem eviction ===');
    await health.config('SET', 'client-output-buffer-limit', 'pubsub 1mb 1mb 5');
    slowSocket = net.createConnection({ host: '127.0.0.1', port: PORT });
    slowSocket.on('error', () =&gt; {});
    await new Promise((resolve) =&gt; {
      slowSocket.once('connect', () =&gt; {
        slowSocket.write(
          '*3&#92;r&#92;n&#36;6&#92;r&#92;nCLIENT&#92;r&#92;n&#36;7&#92;r&#92;nSETNAME&#92;r&#92;n&#36;16&#92;r&#92;nlabflow-slow-sub&#92;r&#92;n' +
            '*2&#92;r&#92;n&#36;9&#92;r&#92;nSUBSCRIBE&#92;r&#92;n&#36;16&#92;r&#92;nlabflow:firehose&#92;r&#92;n',
        );
        setTimeout(resolve, 40);
      });
    });
    slowSocket.pause(); <span class="tok-comment">// Ngừng đọc trên socket để ép bộ đệm ra omem phình trên Redis</span>

    const chunk = 'x'.repeat(64 * 1024);
    let sawOmem = null;
    for (let i = 1; i &lt;= 40; i++) {
      await health.publish('labflow:firehose', chunk);
      const snap = parseClientList(await health.client('LIST'), (l) =&gt; l.includes('name=labflow-slow-sub'));
      if (snap.length === 1) {
        const m = snap[0].match(/omem=(&#92;d+)/);
        if (m &amp;&amp; Number(m[1]) &gt; 0 &amp;&amp; !sawOmem) sawOmem = snap[0];
      } else if (snap.length === 0) {
        console.log('Mid-burst (omem &gt; 0):', sawOmem ?? '(evicted immediately on burst)');
        console.log(&#96;After &#36;{i} x 64KB publishes: labflow-slow-sub evicted by Redis (in CLIENT LIST = 0)&#96;);
        break;
      }
    }
  } finally {
    if (slowSocket) slowSocket.destroy();
    if (origOutBufLimit) await health.config('SET', 'client-output-buffer-limit', origOutBufLimit).catch(() =&gt; {});
    await Promise.allSettled([blocker.quit(), health.quit()]);
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Vì sao:</strong> Gửi <code>DEBUG SLEEP 1</code> mà không <code>await</code> ngay giúp lệnh <code>health.ping()</code> trên một kết nối TCP hoàn toàn khác chạy tới đúng lúc Redis đang ngủ, chứng minh cú chặn nằm ở luồng thực thi duy nhất của máy chủ. Tạm dừng đọc trên socket TCP của bên đăng ký cho thấy tận mắt <code>omem</code> tăng rồi bị ngắt theo <code>client-output-buffer-limit</code>, và khối <code>finally</code> trả lại cấu hình gốc cho Redis cục bộ.</p>

<h4>3. Lời giải — <code>03-pipeline-bench.mjs</code> &amp; <code>03b-bulk-pipe.mjs</code></h4>
<pre><code class="language-javascript"><span class="tok-comment">// 03-pipeline-bench.mjs — lời giải đầy đủ</span>
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const ROOM_COUNT = 200;

async function seedRooms(redis) {
  const pipe = redis.pipeline();
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    pipe.set(&#96;labflow:room:&#36;{i}:status&#96;, i % 3 === 0 ? 'booked' : 'available', 'EX', 300);
    pipe.hset(&#96;labflow:room:&#36;{i}:info&#96;, {
      name: &#96;Room-&#36;{i}&#96;,
      building: i &lt;= 100 ? 'Alpha' : 'Beta',
      seats: String(30 + (i % 20)),
    });
  }
  await pipe.exec();
}

async function loadStatusesSequential(redis) {
  const result = [];
  for (let i = 1; i &lt;= ROOM_COUNT; i++) result.push(await redis.get(&#96;labflow:room:&#36;{i}:status&#96;));
  return result;
}

async function loadStatusesMget(redis) {
  const keys = Array.from({ length: ROOM_COUNT }, (_, idx) =&gt; &#96;labflow:room:&#36;{idx + 1}:status&#96;);
  return redis.mget(...keys);
}

async function loadDashboardSequential(redis) {
  const rooms = [];
  for (let i = 1; i &lt;= ROOM_COUNT; i++) {
    const info = await redis.hgetall(&#96;labflow:room:&#36;{i}:info&#96;);
    const ttl = await redis.ttl(&#96;labflow:room:&#36;{i}:status&#96;);
    rooms.push({ id: i, info, ttl });
  }
  return rooms;
}

async function loadDashboardPipelined(redis, chunkSize = 100) {
  const rooms = [];
  const roomsPerChunk = Math.max(1, Math.floor(chunkSize / 2));
  for (let start = 1; start &lt;= ROOM_COUNT; start += roomsPerChunk) {
    const end = Math.min(ROOM_COUNT, start + roomsPerChunk - 1);
    const pipe = redis.pipeline();
    for (let i = start; i &lt;= end; i++) {
      pipe.hgetall(&#96;labflow:room:&#36;{i}:info&#96;);
      pipe.ttl(&#96;labflow:room:&#36;{i}:status&#96;);
    }
    const replies = await pipe.exec();
    for (let idx = 0; idx &lt; replies.length; idx += 2) {
      const [errInfo, info] = replies[idx];
      const [errTtl, ttl] = replies[idx + 1];
      if (errInfo) throw errInfo;
      if (errTtl) throw errTtl;
      rooms.push({ id: start + idx / 2, info, ttl });
    }
  }
  return rooms;
}

async function testPipelineErrorIsolation(redis) {
  await redis.del('labflow:pipe:a', 'labflow:pipe:b');
  const pipe = redis.pipeline();
  pipe.set('labflow:pipe:a', '1');
  pipe.lpush('labflow:pipe:a', 'bad'); <span class="tok-comment">// Sai kiểu trên chính labflow:pipe:a -&gt; WRONGTYPE</span>
  pipe.set('labflow:pipe:b', '2');
  const results = await pipe.exec();
  const afterB = await redis.get('labflow:pipe:b');
  return { results, afterB };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-bench' });
  try {
    await seedRooms(redis);

    console.log('=== Benchmark 1: Read 200 room statuses ===');
    const t0 = performance.now();
    const s1 = await loadStatusesSequential(redis);
    const seqStatusMs = performance.now() - t0;
    const t1 = performance.now();
    const s2 = await loadStatusesMget(redis);
    const mgetMs = performance.now() - t1;
    console.log(&#96;Sequential GET x200 : &#36;{seqStatusMs.toFixed(2)} ms (count=&#36;{s1.length}, room1=&#36;{s1[0]})&#96;);
    console.log(&#96;Single MGET (200)   : &#36;{mgetMs.toFixed(2)} ms (count=&#36;{s2.length}, room1=&#36;{s2[0]})&#96;);
    console.log(&#96;Speedup (MGET vs seq): &#36;{(seqStatusMs / mgetMs).toFixed(1)}x&#96;);

    console.log('&#92;n=== Benchmark 2: Read 200 rooms (HGETALL + TTL = 400 commands) ===');
    const t2 = performance.now();
    const d1 = await loadDashboardSequential(redis);
    const seqDashMs = performance.now() - t2;
    const t3 = performance.now();
    const d2 = await loadDashboardPipelined(redis, 100);
    const pipeDashMs = performance.now() - t3;
    console.log(&#96;Sequential x400          : &#36;{seqDashMs.toFixed(2)} ms (count=&#36;{d1.length}, sample=&#36;{d1[0].info.name})&#96;);
    console.log(&#96;Chunked pipeline (100/ch): &#36;{pipeDashMs.toFixed(2)} ms (count=&#36;{d2.length}, sample=&#36;{d2[0].info.name})&#96;);
    console.log(&#96;Speedup (pipe vs seq)    : &#36;{(seqDashMs / pipeDashMs).toFixed(1)}x&#96;);

    console.log('&#92;n=== Pipeline != Transaction (error isolation) ===');
    const { results, afterB } = await testPipelineErrorIsolation(redis);
    results.forEach(([err, val], i) =&gt; {
      console.log(&#96;cmd &#36;{i + 1}: &#36;{err ? 'ERR ' + err.message.split(' ')[0] : 'OK -&gt; ' + val}&#96;);
    });
    console.log(&#96;GET labflow:pipe:b after mid-pipeline WRONGTYPE = "&#36;{afterB}"&#96;);
  } finally {
    await redis.quit();
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// 03b-bulk-pipe.mjs — Nạp hàng loạt 2.000 khoá qua redis-cli --pipe</span>
import { spawnSync } from 'node:child_process';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const TOTAL = 2000;

let payload = '';
for (let i = 1; i &lt;= TOTAL; i++) {
  const k = &#96;labflow:bulk:&#36;{i}&#96;;
  const v = &#96;ready-&#36;{i}&#96;;
  payload += &#96;*3&#92;r&#92;n&#36;3&#92;r&#92;nSET&#92;r&#92;n&#36;&#36;{Buffer.byteLength(k)}&#92;r&#92;n&#36;{k}&#92;r&#92;n&#36;&#36;{Buffer.byteLength(v)}&#92;r&#92;n&#36;{v}&#92;r&#92;n&#96;;
}

const t0 = performance.now();
const res = spawnSync('redis-cli', ['-p', String(PORT), '--pipe'], {
  input: payload,
  encoding: 'utf8',
});
const elapsedMs = performance.now() - t0;

console.log(res.stdout.trim());
if (res.stderr.trim()) console.log(res.stderr.trim());

const dbsize = spawnSync('redis-cli', ['-p', String(PORT), 'DBSIZE'], { encoding: 'utf8' });
console.log(&#96;DBSIZE: &#36;{dbsize.stdout.trim()} (elapsed &#36;{elapsedMs.toFixed(1)} ms)&#96;);</code></pre>
<p><strong>Vì sao:</strong> <code>MGET</code> là một lệnh duy nhất với một câu trả lời nên thắng cả pipeline khi mọi khoá chạy cùng thao tác. Khi trộn <code>HGETALL</code> và <code>TTL</code>, chia mẻ 100 lệnh giữ cho bộ đệm ra (<code>omem</code>) ở máy chủ nhỏ gọn và không chiếm luồng duy nhất quá lâu. Còn khi cần nạp dữ liệu lớn một lần, đổ thẳng khung RESP thô vào <code>redis-cli --pipe</code> tận dụng tối đa băng thông socket mà không tốn vòng mạng cho từng lệnh.</p>

<h4>4. Lời giải — <code>04-fixed-client.mjs</code></h4>
<pre><code class="language-javascript">import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  <span class="tok-comment">// 1 client dùng chung cho mọi lệnh thường + kết nối riêng qua duplicate() cho SUBSCRIBE &amp; BLPOP</span>
  const api = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api' });
  const sub = api.duplicate({ connectionName: 'labflow-sub' });
  const worker = api.duplicate({ connectionName: 'labflow-worker' });
  let origTimeout = null;

  try {
    await api.set('labflow:room:A101:status', 'available');

    console.log('=== Fix A: Dedicated subscriber via duplicate() ===');
    const received = [];
    sub.on('message', (channel, message) =&gt; {
      received.push(&#96;&#36;{channel} -&gt; &#36;{message}&#96;);
    });
    await sub.subscribe('labflow:room-events');

    const status = await api.get('labflow:room:A101:status');
    await api.publish('labflow:room-events', 'room:A101:booked');
    await new Promise((r) =&gt; setTimeout(r, 30));
    console.log(&#96;GET on shared api succeeded: &#36;{status}&#96;);
    console.log(&#96;Subscriber received event: &#36;{received[0]}&#96;);

    console.log('&#92;n=== Fix B: Dedicated blocking worker via duplicate() ===');
    const blpopPromise = worker.blpop('labflow:empty-queue', 1);
    await new Promise((r) =&gt; setTimeout(r, 20));
    const t0 = performance.now();
    const pingRes = await api.ping();
    console.log(&#96;PING on shared api while worker waits in BLPOP: &#36;{pingRes} in &#36;{(performance.now() - t0).toFixed(2)} ms&#96;);

    console.log('&#92;n=== Fix C: Reuse shared client across 15 requests ===');
    for (let i = 1; i &lt;= 15; i++) await api.get('labflow:room:A101:status');

    const list = await api.client('LIST');
    const lines = list.trim().split('&#92;n');
    const labflowLines = lines.filter((l) =&gt; l.includes('name=labflow-'));
    console.log(&#96;CLIENT LIST summary: total=&#36;{lines.length}, labflow_clients=&#36;{labflowLines.length}&#96;);
    for (const l of labflowLines) {
      const fields = l.split(' ').filter((f) =&gt; /^(name|sub|cmd|resp)=/.test(f)).join(' ');
      console.log(' ', fields);
    }
    const infoClients = await api.info('clients');
    const clientStats = infoClients
      .split('&#92;r&#92;n')
      .filter((l) =&gt; /^(connected_clients|blocked_clients|maxclients):/.test(l))
      .join(' | ');
    console.log('INFO clients:', clientStats);

    <span class="tok-comment">// Lưới an toàn bổ sung phía máy chủ (KHÔNG thay cho bản sửa rò rỉ) — khôi phục trong finally</span>
    [, origTimeout] = await api.config('GET', 'timeout');
    await api.config('SET', 'timeout', '300');
    const [, serverTimeout] = await api.config('GET', 'timeout');
    const [, tcpKeepalive] = await api.config('GET', 'tcp-keepalive');
    console.log(&#96;&#92;nServer safety net (restored to &#36;{origTimeout}s on exit): timeout=&#36;{serverTimeout}s, tcp-keepalive=&#36;{tcpKeepalive}s&#96;);

    await blpopPromise;
  } finally {
    if (origTimeout !== null) await api.config('SET', 'timeout', origTimeout).catch(() =&gt; {});
    await Promise.allSettled([sub.disconnect(), worker.quit(), api.quit()]);
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<p><strong>Vì sao:</strong> Đặt tên kết nối qua <code>connectionName</code> biến <code>CLIENT LIST</code> thành tấm phim X-quang tìm thủ phạm trong vài giây, dùng lại <code>api</code> triệt tiêu tận gốc lỗi rò rỉ kết nối, và hoàn lại <code>CONFIG SET timeout</code> trong <code>finally</code> giúp Redis dùng chung không bị thay đổi cấu hình sau buổi lab.</p>

<h4>5. Lời giải — <code>05-resilient-cache.mjs</code></h4>
<pre><code class="language-javascript">import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const DEAD_PORT = Number(process.env.DEAD_REDIS_PORT ?? 19149);

let dbCalls = 0;
async function fetchRoomsFromPostgres() {
  dbCalls++;
  await new Promise((r) =&gt; setTimeout(r, 15));
  return [
    { id: 'A101', status: 'available', seats: 40 },
    { id: 'A102', status: 'booked', seats: 35 },
  ];
}

export function makeCacheClient(port, name) {
  const client = new Redis({
    host: '127.0.0.1',
    port,
    connectionName: name,
    lazyConnect: true,
    connectTimeout: 500,
    commandTimeout: 150,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    retryStrategy: () =&gt; null,
  });
  client.on('error', () =&gt; {});
  return client;
}

export async function cached(redis, key, ttlSec, compute) {
  try {
    const hit = await redis.get(key);
    if (hit !== null) return { source: 'redis', data: JSON.parse(hit) };
  } catch (err) {
    console.log(&#96;[cache-warn] read failed (&#36;{err.message}), falling back to DB&#96;);
  }
  const data = await compute();
  redis
    .set(key, JSON.stringify(data), 'EX', ttlSec)
    .catch((err) =&gt; console.log(&#96;[cache-warn] write failed (&#36;{err.message})&#96;));
  return { source: 'db', data };
}

async function main() {
  const liveCache = makeCacheClient(PORT, 'labflow-cache');
  const blocker = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-blocker' });
  const deadCache = makeCacheClient(DEAD_PORT, 'labflow-cache-dead');
  try {
    await liveCache.connect();
    await liveCache.del('labflow:dashboard:rooms');

    const t1 = performance.now();
    const r1 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;1) MISS (Redis healthy) : source=&#36;{r1.source}, rooms=&#36;{r1.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t1).toFixed(1)} ms&#96;);
    await new Promise((r) =&gt; setTimeout(r, 20));

    const t2 = performance.now();
    const r2 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;2) HIT  (Redis healthy) : source=&#36;{r2.source}, rooms=&#36;{r2.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t2).toFixed(1)} ms&#96;);

    const sleepPromise = blocker.call('DEBUG', 'SLEEP', '1');
    await new Promise((r) =&gt; setTimeout(r, 30));
    const t3 = performance.now();
    const r3 = await cached(liveCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;3) BLOCKED (1s sleep)   : source=&#36;{r3.source}, rooms=&#36;{r3.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t3).toFixed(1)} ms&#96;);
    await sleepPromise;

    await deadCache.connect().catch(() =&gt; {});
    const t4 = performance.now();
    const r4 = await cached(deadCache, 'labflow:dashboard:rooms', 60, fetchRoomsFromPostgres);
    console.log(&#96;4) DOWN (Redis stopped) : source=&#36;{r4.source}, rooms=&#36;{r4.data.length}, dbCalls=&#36;{dbCalls}, &#36;{(performance.now() - t4).toFixed(1)} ms&#96;);
    await new Promise((r) =&gt; setTimeout(r, 30));

    const list = await blocker.client('LIST');
    const labflowClients = list.trim().split('&#92;n').filter((l) =&gt; l.includes('name=labflow-'));
    console.log(&#96;&#92;nPost-incident CLIENT LIST (&#36;{labflowClients.length} LabFlow clients):&#96;);
    for (const l of labflowClients) {
      console.log(' ', l.split(' ').filter((f) =&gt; /^(name|cmd|omem|idle)=/.test(f)).join(' '));
    }
  } finally {
    deadCache.disconnect();
    await Promise.allSettled([liveCache.quit(), blocker.quit()]);
  }
}
main().catch((err) =&gt; { console.error(err.message); process.exit(1); });</code></pre>
<div class="out">1) MISS (Redis healthy) : source=db, rooms=2, dbCalls=1, 16.4 ms
2) HIT  (Redis healthy) : source=redis, rooms=2, dbCalls=1, 0.3 ms
[cache-warn] read failed (Command timed out), falling back to DB
3) BLOCKED (1s sleep)   : source=db, rooms=2, dbCalls=2, 168.4 ms
[cache-warn] write failed (Command timed out)
[cache-warn] read failed (Connection is closed.), falling back to DB
[cache-warn] write failed (Connection is closed.)
4) DOWN (Redis stopped) : source=db, rooms=2, dbCalls=3, 15.3 ms

Post-incident CLIENT LIST (2 LabFlow clients):
  name=labflow-blocker idle=0 omem=0 cmd=client|list
  name=labflow-cache idle=0 omem=0 cmd=set</div>
<p><strong>Vì sao:</strong> Lỗi ở lớp cache KHÔNG BAO GIỜ được phép biến thành lỗi HTTP 500. <code>commandTimeout: 150</code> chặn trần độ trễ khi Redis bị treo, <code>enableOfflineQueue: false</code> tránh dồn hàng đợi lệnh khi mất kết nối, bọc <code>deadCache.connect().catch(() =&gt; {})</code> giúp ứng dụng khởi động an toàn khi Redis chết, và gọi <code>set(...).catch(...)</code> không chặn giúp câu trả lời về ngay lập tức ngay cả khi ghi cache thất bại.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Đo ảnh hưởng của RTT mạng thật:</strong> Chạy lại bài đo 200 phòng của Nhiệm vụ 3 qua một mạng cầu Docker hoặc thêm độ trễ giả lập 2 ms giữa client và Redis. Bạn sẽ thấy 200 lệnh <code>GET</code> tuần tự nhảy vọt qua 400 ms trong khi <code>MGET</code> vẫn giữ quanh 2–3 ms. <strong>Đạt khi:</strong> Bạn ghi lại hai bảng thời gian và tính được phần trăm thời gian chết vì chờ mạng.</li>
  <li><strong>So sánh <code>pipeline()</code> với <code>multi()</code> trong <code>ioredis</code>:</strong> Đổi phép thử cô lập lỗi ở Nhiệm vụ 3 sang chạy cùng 3 lệnh đó bên trong <code>redis.multi()</code> thay cho <code>redis.pipeline()</code>, rồi kiểm xem <code>labflow:pipe:b</code> có còn được ghi không khi gặp lỗi <em>lúc chạy</em> (<code>WRONGTYPE</code>) so với lỗi <em>cú pháp lúc xếp hàng</em> (sai số tham số). (Kiến thức này sẽ học sâu ở <a href="/courses/redis/learn?lessonSlug=rd-7-1-multi">Chương 7</a>.) <strong>Đạt khi:</strong> Bạn giải thích được sự khác nhau giữa lỗi lúc xếp hàng và lỗi lúc thực thi trong <code>MULTI/EXEC</code>.</li>
  <li><strong>Thử tin đẩy RESP3 trên cùng một kết nối:</strong> Mở rộng script <code>node:net</code> ở Nhiệm vụ 1 để gửi <code>HELLO 3</code>, <code>SUBSCRIBE labflow:room-events</code>, rồi gửi tiếp <code>PING</code> trên <em>cùng</em> kết nối đó — chứng minh RESP3 gỡ bỏ giới hạn khoá kết nối đăng ký của RESP2! <strong>Đạt khi:</strong> Bạn thấy cả khung tin đẩy (bắt đầu bằng dấu <code>&gt;</code>) lẫn câu trả lời lệnh thường đi chung trên một socket.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Đi làm thực tế ở các dự án Node.js (như kỳ OJT tại FPT Software hay tự vận hành VPS như cuongthai.com), kỹ năng của Chương 1 xuất hiện hằng ngày lúc <strong>review code</strong> (bắt vòng lặp <code>await redis.get()</code> và thiếu <code>duplicate()</code>) và lúc <strong>xử lý sự cố trực ca</strong> (soi <code>CLIENT LIST</code>, <code>INFO</code> trước khi đòi nâng cấu hình máy; xem thêm <a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Chương 12</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6</a>). Ba câu phỏng vấn backend rất hay gặp:</p>
<ul>
  <li><strong>Câu 1: "Redis production đang bị độ trễ vọt lên 2 giây. Ta nâng VPS từ 4 vCPU lên 16 vCPU có hết không?"</strong><br><em>Trả lời mẫu:</em> Không. Redis thực thi câu lệnh trên một luồng duy nhất, nên 15 nhân còn lại vẫn ngồi chơi trong khi một lệnh <code>O(N)</code> chậm (như <code>KEYS *</code>, <code>SMEMBERS</code>, <code>HGETALL</code> trên khoá lớn) chặn tất cả mọi người. Phải kiểm <code>SLOWLOG</code> và <code>CLIENT LIST</code> để dẹp lệnh chặn trước; chỉ chia mảnh sang nhiều instance khi một nhân thật sự bão hoà bởi các lệnh <code>O(1)</code>.</li>
  <li><strong>Câu 2: "Lệnh <code>redis.set('order:1', data)</code> vừa trả <code>OK</code>. Nếu máy chủ mất điện ngay sau đó, dữ liệu có chắc chắn còn không?"</strong><br><em>Trả lời mẫu:</em> Mặc định là không. Redis trả <code>OK</code> ngay khi cập nhật xong trong RAM, trước khi luồng nền ghi AOF xuống đĩa (<code>appendfsync everysec</code> có thể mất tới ~1 giây) và trước khi bản sao kịp xác nhận. Dữ liệu không được phép mất phải lưu ở PostgreSQL (hoặc cố ý đánh đổi hiệu năng với <code>appendfsync always</code> / <code>WAIT</code>).</li>
  <li><strong>Câu 3: "Vì sao service Node.js của team tự nhiên báo lỗi mọi lệnh <code>GET</code> ngay sau khi thêm tính năng Redis Pub/Sub?"</strong><br><em>Trả lời mẫu:</em> Trên giao thức mặc định RESP2, lệnh <code>SUBSCRIBE</code> chuyển kết nối TCP đó sang chế độ đăng ký và từ chối mọi lệnh thường. Cách sửa thực tế là tách kết nối riêng cho bên lắng nghe bằng <code>redis.duplicate()</code> (hoặc chuyển sang RESP3 nếu thư viện client hỗ trợ — lưu ý <code>ioredis</code> 5.x không hỗ trợ RESP3 nên <code>duplicate()</code> mới là cách chữa trực tiếp khi dùng <code>ioredis</code>).</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Single-threaded event loop (vòng lặp sự kiện một luồng)</span><span class="v">Một luồng dùng <code>epoll</code>/<code>kqueue</code> chạy tuần tự từng lệnh — nguyên tử miễn phí, nhưng một lệnh chậm chặn mọi client khác.</span></div>
  <div class="kv"><span class="k">RESP2 / RESP3 (giao thức tuần tự hoá Redis)</span><span class="v">Giao thức văn bản có tiền tố độ dài và an toàn nhị phân (<code>+</code>, <code>-</code>, <code>:</code>, <code>&#36;</code>, <code>*</code>); RESP3 thêm map (<code>%</code>) và tin đẩy (<code>&gt;</code>).</span></div>
  <div class="kv"><span class="k">Query / Output buffer — qbuf / omem (bộ đệm truy vấn / bộ đệm ra)</span><span class="v">RAM phía máy chủ giữ lệnh chưa chạy (<code>qbuf</code>) và câu trả lời chờ gửi (<code>omem</code>); subscriber/bản sao đọc chậm (hoặc client thường có cấu hình trần) làm phình <code>omem</code> tới khi bị ngắt bởi <code>client-output-buffer-limit</code>.</span></div>
  <div class="kv"><span class="k">Pipeline (đường ống gom lô)</span><span class="v">Kỹ thuật phía client gửi 100–1000 lệnh trong một vòng mạng mà không chờ từng câu trả lời; KHÔNG phải giao dịch nguyên tử.</span></div>
  <div class="kv"><span class="k">Connection hijacking (bắt cóc kết nối)</span><span class="v">Các lệnh như <code>SUBSCRIBE</code> (RESP2) hay <code>BLPOP</code> chiếm giữ socket khiến lệnh thường hỏng hoặc chờ; tách riêng bằng <code>duplicate()</code>.</span></div>
  <div class="kv"><span class="k">Fail-fast cache wrapper (lớp bọc cache hỏng nhanh)</span><span class="v">Đặt <code>commandTimeout</code> ngắn + <code>enableOfflineQueue: false</code> + <code>try/catch</code> rơi về DB để Redis sập không kéo sập API.</span></div>
  <div class="kv"><span class="k">appendfsync everysec (đẩy nhật ký AOF mỗi giây)</span><span class="v">Chính sách mặc định khi bật <code>appendonly yes</code>: trả <code>OK</code> ngay khi ghi RAM xong, còn việc đẩy xuống đĩa chạy nền tối đa mỗi giây một lần.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>RESP đếm <strong>byte UTF-8</strong> chứ không đếm ký tự JavaScript, và mã xử lý lỗi luôn so khớp theo <strong>từ đầu tiên</strong> ổn định (<code>WRONGTYPE</code>, <code>LOADING</code>, <code>READONLY</code>) thay vì câu chữ mô tả.</li>
  <li>Một lệnh chậm làm đứng luồng thực thi duy nhất của Redis với mọi client — chẩn đoán bằng <code>CLIENT LIST</code> (<code>qbuf</code>, <code>omem</code>, <code>cmd</code>, <code>sub</code>) thay vì nâng thêm nhân CPU.</li>
  <li>Khử vòng lặp N+1 theo thứ tự ưu tiên: lệnh nhiều tham số (<code>MGET</code>/<code>MSET</code>) trước, <code>pipeline()</code> chia mẻ (100–1000 lệnh) sau, và <code>redis-cli --pipe</code> cho nạp hàng loạt.</li>
  <li>Dùng chung MỘT client cho mọi request Express bình thường, tách <code>SUBSCRIBE</code> và <code>BLPOP</code> sang kết nối riêng qua <code>duplicate()</code>, đối chiếu <code>INFO clients</code> với <code>maxclients</code>, và xem <code>timeout</code> phía máy chủ là lưới an toàn bổ sung cho kết nối nhàn rỗi.</li>
  <li>Luôn bọc truy cập cache bằng cơ chế hỏng nhanh (fail-fast): bắt lỗi/quá giờ khi đọc để rơi về PostgreSQL, và không bao giờ để lỗi ghi cache làm sập phản hồi API.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tra cứu toàn bộ câu lệnh Redis (chính thức)</span><span class="lc-sub">Kiểm tra độ phức tạp O(1) hay O(N) của bất kỳ câu lệnh nào trước khi đưa lên production.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ioredis</span><span class="lc-sub">Tra cứu chi tiết pipeline(), duplicate(), connectionName, commandTimeout và enableOfflineQueue cho Node.js.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js</span><span class="lc-sub">Tra cứu module node:net và Buffer.byteLength dùng để tự viết client RESP thuần ở Nhiệm vụ 1.</span></span>
</a>
</div>
`,
};
