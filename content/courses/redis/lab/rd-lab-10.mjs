/**
 * redis — 🧪 Lab 10 — Harden LabFlow Redis: config, network, ACLs & connections / 🧪 Lab 10 — Vận hành và bảo mật Redis cho LabFlow: cấu hình, mạng, ACL và kết nối
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-lab-10.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-lab-10/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 10 — Harden LabFlow Redis: config, network, ACLs & connections|||🧪 Lab 10 — Vận hành và bảo mật Redis cho LabFlow: cấu hình, mạng, ACL và kết nối",
  slug: "rd-lab-10",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay xử lý 6 bài toán vận hành và bảo mật Redis Chương 10 trên Redis thật và ioredis cho LabFlow trên VPS 6 GB: chống trôi dạt cấu hình bằng CONFIG REWRITE và so với mặc định, chặn chiếm quyền mạng + đo tốc độ brute-force AUTH + gỡ TCP bằng Unix domain socket, thiết kế 4 vai trò ACL ít quyền nhất (kèm selector và %R~/%W~) + soi ACL LOG + cho default nghỉ hưu, thay rename-command bằng ACL + xoay vòng mật khẩu không downtime + khoá quyền 0750/0640 và kiểm toán Docker Compose, chẩn đoán rò kết nối 3 giờ sáng bằng CLIENT LIST/NO-TOUCH/KILL + tính cỡ gáo 3 giới hạn, rồi kiểm toán và vá 5 lỗ hổng ẩn trước khi go-live.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Hands-on Lab · Configuration, Security, ACLs &amp; Connections</span>
<h2>Harden LabFlow Redis for production: config drift, network exposure, least-privilege ACLs, and connection forensics</h2>
<p class="lead">Run six hands-on operations and security drills on real Redis and ioredis: stop silent config drift with <code>CONFIG REWRITE</code>, shut down network compromise vectors and remove TCP via Unix sockets, design four least-privilege ACL roles with selectors and <code>ACL LOG</code>, replace <code>rename-command</code> with zero-downtime password rotation and hardened Docker Compose, hunt 3 AM connection leaks with <code>CLIENT LIST</code> / <code>NO-TOUCH</code> / <code>KILL</code>, and fix five hidden vulnerabilities in a pre-launch audit.</p>

<h3>🎬 Scenario</h3>
<p>Continuing directly from <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a> through <a href="/courses/redis/learn?lessonSlug=rd-lab-9">Lab 9</a>, your team is days away from launching <strong>LabFlow</strong> (the SWP391 campus lab booking, IoT telemetry, background job worker, and analytics platform) on a single 6 GB RAM VPS behind Cloudflare and nginx via Docker Compose — the exact same VPS stack used by <code>cuongthai.com</code>. That production environment has already taught a similar hard lesson (not a Redis incident itself, but the exact same credential blast-radius problem): on 10/10/2026, running local dev/test scripts against real production credentials leaked test junk into a production R2 bucket (requiring manual cleanup of 98 files) and sent real automated emails to fake test addresses. Before LabFlow goes live, your tech lead runs a pre-launch Redis ops &amp; security review and opens six blocker tickets:</p>
<ul>
  <li><strong>Silent config drift &amp; overridden file:</strong> Someone added <code>--maxmemory 64mb</code> to the container command (silently overriding <code>256mb</code> in <code>redis.conf</code>) and hot-fixed <code>slowlog-log-slower-than</code> and <code>maxmemory-clients</code> via <code>CONFIG SET</code> without <code>CONFIG REWRITE</code> — so everything reverted after reboot (<a href="/courses/redis/learn?lessonSlug=rd-10-1-cau-hinh">Lesson 10.1</a>).</li>
  <li><strong>Exposed port &amp; weak password:</strong> A debug flag left Redis reachable without strong authentication; an automated scanner can wipe everything with <code>FLUSHALL</code>, abuse legacy <code>CONFIG SET dir</code> / <code>dbfilename</code>, or brute-force a human password at tens of thousands of <code>AUTH</code> guesses per second (<a href="/courses/redis/learn?lessonSlug=rd-10-2-phoi-ra-mang">Lesson 10.2</a>).</li>
  <li><strong>Shared superuser credentials:</strong> Every LabFlow service (Express API, job worker, BI dashboard) shares the <code>default</code> user with <code>+@all ~* &amp;*</code> — one leaked <code>.env</code> or SSRF bug compromises every namespace and lets an attacker run <code>FLUSHALL</code> or <code>CONFIG</code> (<a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Lesson 10.3</a>).</li>
  <li><strong>Obsolete hardening &amp; leaky container:</strong> The ops repo still uses global <code>rename-command</code> (breaking admin tools), leaves <code>redis.conf</code> world-readable (<code>0644</code>), and mounts <code>redis.conf</code> into Docker without passing it to <code>command:</code> while publishing <code>6379:6379</code> on <code>0.0.0.0</code> (<a href="/courses/redis/learn?lessonSlug=rd-10-4-lam-cung">Lesson 10.4</a>).</li>
  <li><strong>3 AM connection leak &amp; pool explosion:</strong> A buggy route creates a new <code>ioredis</code> client per request with blank <code>name=</code>, climbing monotonically toward <code>maxclients</code>, while a copy-pasted pool config plans <code>16,000</code> connections against a <code>10,000</code> server cap and a <code>1,024</code> OS file-descriptor cap (<a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">Lesson 10.5</a>).</li>
  <li><strong>Pre-launch rollout audit:</strong> Five subtle security and operations bugs are hiding inside LabFlow's deployment script — none throw syntax errors at boot, and all five fail silently until production load or an attacker hits.</li>
</ul>

<div class="note-ct">
  <p><strong>Everyday mental model for Chapter 10:</strong> Think of Redis as an <strong>internal vault room inside an office building</strong>. It was built assuming building security (your private network and firewall) stops strangers at the front gate — so if you accidentally leave a ground-floor window open to the street (<code>ports: ["6379:6379"]</code> on a public VPS), an intruder does not merely peek at ledgers: they can drop their own files inside (<code>CONFIG SET dir</code> + <code>SAVE</code> on unhardened hosts), swap the vault with theirs (<code>REPLICAOF</code>), or burn the room down (<code>FLUSHALL</code>). <strong>ACLs</strong> are <strong>role-based keycards</strong>: the web server only opens <code>labflow:cache:*</code> and <code>labflow:sess:*</code>; the worker opens <code>labflow:jobs:*</code> plus a glass display case for read-only config <code>(%R~labflow:config:*)</code>; the reporter only reads metrics (<code>%R~</code>) and appends audit logs (<code>%W~</code>); and the master keycard (<code>default</code>) gets locked away or destroyed. Finally, <strong>connection limits</strong> are a <strong>three-gate parking garage</strong>: <code>ulimit -n</code> is the physical lot size, <code>maxclients</code> is the tickets printed, and <code>tcp-backlog/somaxconn</code> is the entrance lane — printing 10,000 tickets does nothing if the building only fits 1,024 cars.</p>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Network &amp; Socket</span><span class="lz-v">Never expose 6379 publicly: bind <code>127.0.0.1</code> / private IP + firewall, Docker <code>127.0.0.1:6379:6379</code> (or internal Docker network), or eliminate TCP completely via Unix domain socket (<code>port 0</code>, <code>unixsocketperm 770</code>) / mutual TLS</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Auth &amp; Least-Privilege ACL</span><span class="lz-v">256-bit secrets from <code>ACL GENPASS 256</code>, separate identities (<code>admin</code>, <code>webapp</code>, <code>worker</code> + selector, <code>reporter</code> + <code>%R~</code>/<code>%W~</code>), retire <code>default off -@all</code>, audit via <code>ACL LOG</code>, persist hashed in <code>users.acl</code></span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Process, Files &amp; Container</span><span class="lz-v">Replace <code>rename-command</code> with ACLs; run non-root (<code>user: "999:1000"</code>), <code>read_only: true</code>, <code>cap_drop: ["ALL"]</code>, <code>no-new-privileges:true</code>, pass <code>redis.conf</code> explicitly in <code>command:</code>, lock perms <code>0750</code>/<code>0640</code></span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Config &amp; Connection Ops</span><span class="lz-v">Keep <code>redis.conf</code> in git + follow every <code>CONFIG SET</code> with <code>CONFIG REWRITE</code>; align <code>ulimit -n</code> / <code>maxclients</code> / <code>somaxconn</code>; set <code>timeout 0</code> + <code>tcp-keepalive 60</code>; name every client; revoke leaks with <code>ACL SETUSER off</code> + <code>CLIENT KILL USER</code></span></div>
</div>

<p><strong>Estimated time:</strong> 85–115 minutes. This lab drills all five lessons of Chapter 10: <a href="/courses/redis/learn?lessonSlug=rd-10-1-cau-hinh">10.1 Configuration file and the twelve directives that matter</a>, <a href="/courses/redis/learn?lessonSlug=rd-10-2-phoi-ra-mang">10.2 Network exposure and authentication</a>, <a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">10.3 ACLs: users, categories, key patterns, and selectors</a>, <a href="/courses/redis/learn?lessonSlug=rd-10-4-lam-cung">10.4 Hardening: dangerous commands, process, and containers</a>, and <a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">10.5 Connections: limits, timeouts, and CLIENT commands</a> (see also <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 Redis production ops</a>, <a href="/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan">Docker 6.4 running containers safely</a>, <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 publishing ports &amp; firewall traps</a>, <a href="/courses/docker/learn?lessonSlug=dk-10-2-tang-du-lieu">Docker 10.2 Postgres &amp; Redis data layer</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 zero-downtime secret rotation</a>; replication and Sentinel come in <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Chapter 11</a>, and full incident triage in <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Chapter 12</a>).</p>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li><strong>I can eliminate silent configuration drift:</strong> prove configuration precedence (file &rarr; CLI flag &rarr; <code>CONFIG SET</code> &rarr; <code>CONFIG REWRITE</code>), author a clean 17-directive production <code>redis.conf</code>, diff live <code>CONFIG GET '*'</code> against a clean default server, and monitor key settings for drift.</li>
  <li><strong>I can lock down network exposure and authentication:</strong> explain why an unauthenticated Redis is full compromise (<code>FLUSHALL</code>, legacy <code>CONFIG SET dir</code>, <code>REPLICAOF</code>), measure brute-force <code>AUTH</code> throughput, generate 256-bit secrets with <code>ACL GENPASS 256</code>, authenticate via <code>REDISCLI_AUTH</code> (never <code>-a</code>), and eliminate TCP completely with a <code>0770</code> Unix domain socket.</li>
  <li><strong>I can design and operate least-privilege ACLs:</strong> configure four distinct roles (<code>admin</code>, <code>webapp</code>, <code>worker</code> with a Redis 7.0 selector, <code>reporter</code> with <code>%R~</code>/<code>%W~</code>), obey left-to-right rule order, disable <code>default</code> safely without locking yourself out, diagnose rejections in <code>ACL LOG</code>, and persist SHA-256 hashes via <code>ACL SAVE</code> / <code>ACL LOAD</code>.</li>
  <li><strong>I can harden Redis beyond redis.conf:</strong> replace obsolete <code>rename-command</code> with ACLs, rotate credentials with zero downtime (<code>&gt;new</code> &rarr; cutover &rarr; <code>&lt;old</code>), enforce <code>0750</code>/<code>0640</code> filesystem permissions, and audit Docker Compose + systemd hardening controls.</li>
  <li><strong>I can diagnose and cap Redis connections at 3 AM:</strong> align <code>ulimit -n</code>, <code>maxclients</code>, and <code>tcp-backlog</code>/<code>somaxconn</code>; tune <code>timeout 0</code> + <code>tcp-keepalive 60</code>; protect admin reads with <code>CLIENT NO-EVICT on</code> and <code>CLIENT NO-TOUCH on</code>; isolate leaks via named <code>CLIENT LIST</code> grouping; and sever revoked sessions immediately with <code>CLIENT KILL USER</code>.</li>
</ul>

<div class="callout ok">
  <p><strong>Done when (whole lab):</strong></p>
  <ul>
    <li>All five buggy scripts reproduce their real failures (CLI override + lost <code>CONFIG SET</code> + no-config-file error; unauthenticated <code>FLUSHALL</code> + file drop + <code>~74k+</code> <code>AUTH</code> guesses/sec; <code>requirepass</code> superuser + reversed ACL order + anonymous <code>default</code> bypass; broken admin <code>rename-command</code> + <code>0644</code> perms + vulnerable Compose; monotonic nameless connection leak + <code>16,000</code> pool overflow) and starter Task 6 prints <code>AUDIT RESULT: 0/5 passed</code>.</li>
    <li>All six fixed scripts pass every invariant (<code>7/7</code> drift check after restart; <code>socket_perm=0770</code> + <code>tcp_refused=true</code>; complete 4-role ACL matrix + <code>ACL LOG</code> + hashed <code>users.acl</code>; zero-downtime rotation + <code>0750</code>/<code>0640</code> perms + <code>7/7</code> Compose audit; verified <code>NO-TOUCH</code> idle preservation + <code>killed=6</code> instant revocation; and <code>AUDIT RESULT: 5/5 passed</code>).</li>
  </ul>
</div>

<h3>🧰 Setup</h3>
<p><strong>Prerequisites:</strong> Node.js 22+ (runs <code>.mjs</code> natively), <code>ioredis</code> installed, and Redis 7.4+ (<code>redis-server</code> and <code>redis-cli</code> on your <code>PATH</code>). All real outputs in this lab were captured on the authoring machine (<strong>macOS arm64, Node v26.8.1, Redis 8.2.2, ioredis 5.11.1</strong>) — exact total config counts, <code>AUTH</code> guesses/sec, and millisecond timings on your machine will differ.</p>
<p><strong>Port &amp; isolation note:</strong> Every script in this lab spawns its own disposable temporary <code>redis-server</code> on <code>127.0.0.1</code> (using isolated temp ports <code>19131–19137</code> and temporary directories under <code>chay/rd-lab-10/.tmp-*</code> that are stopped and deleted automatically in <code>finally</code>), so you will <strong>never</strong> damage your main port-<code>6379</code> Redis or any data from Labs 1–9. When practising direct <code>redis-cli</code> commands against your own local Redis on default port <code>6379</code>, simply omit <code>-p &lt;port&gt;</code>.</p>

<pre><code class="language-bash"># Verify local Redis &amp; Node versions before starting
redis-server --version
redis-cli --version
node -v

# Optional: inspect your own host listening sockets &amp; open-file limit (run on your machine; varies by OS)
ulimit -n
# Linux: ss -lntp | grep 6379    |    macOS: lsof -nP -iTCP:6379 -sTCP:LISTEN</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) from any folder — it creates <code>lab-redis-ch10/</code>, moves into it, and every later command in this lab runs from there. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete rd-lab-10 starter kit (11 starter files + 1 shared helper)
mkdir -p lab-redis-ch10 &amp;&amp; cd lab-redis-ch10
mkdir -p chay/rd-lab-10/khoi-dau cong-cu

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-redis-ch10",
  "private": true,
  "type": "module",
  "dependencies": {
    "ioredis": "5.11.1"
  }
}
EOF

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

cat &gt; chay/rd-lab-10/khoi-dau/01-config-drift-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/01-config-drift-buggy.mjs
// Tai hien 3 bay cau hinh trong Bai 10.1:
// 1) Co dong lenh (--maxmemory) am tham ghi de redis.conf
// 2) CONFIG SET luc chay KHONG co CONFIG REWRITE se mat sach sau khi khoi dong lai
// 3) CONFIG REWRITE that bai khi Redis khoi dong khong co tep cau hinh
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19131);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t1-buggy');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

async function startWithConf(confPath, extra = []) {
  const p = spawn('redis-server', [confPath, '--port', String(PORT), ...extra], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    if (p.exitCode !== null) throw new Error('redis-server exited early: ' + log.slice(-300));
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(PORT, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) return p;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  p.kill('SIGKILL');
  throw new Error('redis-server start timeout: ' + log.slice(-300));
}

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

function pairsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
const confPath = path.join(WORK, 'redis.conf');
fs.writeFileSync(confPath, [
  'bind 127.0.0.1',
  'protected-mode yes',
  &#96;dir &#36;{WORK}&#96;,
  'save ""',
  'appendonly no',
  'maxmemory 256mb',
  'slowlog-log-slower-than 10000',
  'maxmemory-clients 0',
].join('&#92;n') + '&#92;n');

let proc = null;
let redis = null;
let noConfSrv = null;

try {
  // Bay 1: co dong lenh --maxmemory 64mb ghi de maxmemory 256mb trong redis.conf
  proc = await startWithConf(confPath, ['--maxmemory', '64mb']);
  redis = new Redis({ host: '127.0.0.1', port: PORT });
  const [, mmFlag] = await redis.config('GET', 'maxmemory');
  console.log('=== [BUGGY 1] CLI FLAG OVERRIDES redis.conf ===');
  console.log(&#96;redis.conf says: 256mb (268435456) | live maxmemory=&#36;{mmFlag} (64mb from CLI flag won!)&#96;);

  // Bay 2: CONFIG SET luc chay nhung quen CONFIG REWRITE
  await redis.config('SET', 'slowlog-log-slower-than', '5000');
  await redis.config('SET', 'maxmemory-clients', '5%');
  const beforeRestart = pairsToObj(await redis.config('GET', 'slowlog-log-slower-than', 'maxmemory-clients'));
  console.log('=== [BUGGY 2] CONFIG SET WITHOUT CONFIG REWRITE ===');
  console.log(&#96;Before restart (live): slowlog=&#36;{beforeRestart['slowlog-log-slower-than']} | maxmemory-clients=&#36;{beforeRestart['maxmemory-clients']}&#96;);

  await redis.quit();
  await stopProc(proc);
  proc = null;

  // Khoi dong lai tu cung tep redis.conf
  proc = await startWithConf(confPath);
  redis = new Redis({ host: '127.0.0.1', port: PORT });
  const afterRestart = pairsToObj(await redis.config('GET', 'slowlog-log-slower-than', 'maxmemory-clients'));
  console.log(&#96;After restart  (file): slowlog=&#36;{afterRestart['slowlog-log-slower-than']} | maxmemory-clients=&#36;{afterRestart['maxmemory-clients']}  &lt;-- DRIFT LOST!&#96;);

  await redis.quit();
  redis = null;
  await stopProc(proc);
  proc = null;

  // Bay 3: CONFIG REWRITE tren Redis chay khong co tep cau hinh (kieu Docker khong truyen conf)
  noConfSrv = await batRedisTam(PORT);
  redis = new Redis({ host: '127.0.0.1', port: PORT });
  console.log('=== [BUGGY 3] CONFIG REWRITE WITHOUT CONFIG FILE ===');
  try {
    await redis.config('REWRITE');
    console.log('REWRITE: OK');
  } catch (err) {
    console.log(&#96;REWRITE ERROR: &#36;{err.message}&#96;);
  }
} finally {
  if (redis) redis.disconnect();
  if (proc) await stopProc(proc);
  if (noConfSrv) await noConfSrv.tat();
  function pairsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/01-config-drift-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/01-config-drift-fixed.mjs
// Khung khoi dau Nhiệm vụ 1: cau hinh production 17 chi thi, so voi mac dinh,
// chong troi dat bang CONFIG REWRITE, va ham giam sat troi dat 10 dong.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19131);
const DEFAULT_PORT = PORT + 1;
const WORK = path.resolve('chay/rd-lab-10/.tmp-t1-fixed');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

function pairsToObj(arr) {
  const obj = {};
  for (let i = 0; i &lt; arr.length; i += 2) obj[arr[i]] = arr[i + 1];
  return obj;
}

async function startWithConf(confPath, port) {
  const p = spawn('redis-server', [confPath, '--port', String(port)], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    if (p.exitCode !== null) throw new Error('redis-server exited early: ' + log.slice(-300));
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(port, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) return p;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  p.kill('SIGKILL');
  throw new Error('redis-server start timeout: ' + log.slice(-300));
}

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

// TODO 1: Hoan thien ham so sanh cau hinh dang song voi may chu mac dinh.
// Chi bo qua 4 khoa phu thuoc moi truong chay tam trong ignoreKeys: port, dir, pidfile, logfile
// (giu lai appendonly va save trong diff vi batRedisTam dung may mac dinh voi save "" va appendonly no).
function diffAgainstDefault(liveObj, defaultObj, ignoreKeys = ['port', 'dir', 'pidfile', 'logfile']) {
  // TODO: tra ve mang cac { key, defVal, liveVal } da sap xep theo ten key
  return [];
}

// TODO 2: Hoan thien ham giam sat chong troi dat (expected = { key: expectedValue }).
// Doc CONFIG GET tung khoa (hoac mot lenh CONFIG GET ...keys) va tra ve { passed, total, mismatches }.
async function checkConfigDrift(redis, expected) {
  // TODO: kiem tra tung cap key/value so voi expected
  return { passed: 0, total: Object.keys(expected).length, mismatches: ['TODO'] };
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
const confPath = path.join(WORK, 'redis.conf');

// TODO 3: Viet tep redis.conf toi thieu cho LabFlow (dung 17 chi thi cot loi):
// bind 127.0.0.1, protected-mode yes, dir, loglevel notice,
// maxmemory 256mb, maxmemory-policy volatile-lfu, maxmemory-clients 5%,
// appendonly yes, appendfsync everysec, save 900 1 300 100 60 10000, stop-writes-on-bgsave-error yes,
// timeout 0, tcp-keepalive 60, maxclients 10000,
// slowlog-log-slower-than 5000, slowlog-max-len 512, latency-monitor-threshold 100
fs.writeFileSync(confPath, [
  'bind 127.0.0.1',
  'protected-mode yes',
  &#96;dir &#36;{WORK}&#96;,
  'save ""',
  'appendonly no',
].join('&#92;n') + '&#92;n');

let proc = null;
let redis = null;
let defSrv = null;
let defRedis = null;

try {
  proc = await startWithConf(confPath, PORT);
  redis = new Redis({ host: '127.0.0.1', port: PORT });

  const srvInfo = parseInfo(await redis.info('server'));
  console.log('=== [FIXED 1] INFO SERVER &amp; CONFIG FILE ===');
  console.log(&#96;redis_version=&#36;{srvInfo.redis_version} | config_file_basename=&#36;{path.basename(srvInfo.config_file || 'NONE')}&#96;);

  // So sanh voi may chu mac dinh sach (khong truyen redis.conf)
  defSrv = await batRedisTam(DEFAULT_PORT);
  defRedis = new Redis({ host: '127.0.0.1', port: DEFAULT_PORT });
  const liveAll = pairsToObj(await redis.config('GET', '*'));
  const defAll = pairsToObj(await defRedis.config('GET', '*'));
  const diffs = diffAgainstDefault(liveAll, defAll);
  console.log('=== [FIXED 2] LIVE vs CLEAN DEFAULT DIFF ===');
  console.log(&#96;total_config_keys=&#36;{Object.keys(liveAll).length} | changed_keys=&#36;{diffs.length}&#96;);
  for (const d of diffs) console.log(&#96;  &#36;{d.key}: &#36;{d.defVal} -&gt; &#36;{d.liveVal}&#96;);

  // TODO 4: Doi maxmemory thanh 512mb va slowlog-log-slower-than thanh 2000 bang CONFIG SET,
  // sau do goi CONFIG REWRITE va kiem tra ket qua === 'OK'.
  console.log('=== [FIXED 3] CONFIG SET + CONFIG REWRITE + RESTART ===');
  const rewriteRes = 'TODO';
  console.log(&#96;CONFIG REWRITE=&#36;{rewriteRes}&#96;);

  await redis.quit();
  redis = null;
  await stopProc(proc);
  proc = null;

  proc = await startWithConf(confPath, PORT);
  redis = new Redis({ host: '127.0.0.1', port: PORT });
  const check = await checkConfigDrift(redis, {
    'protected-mode': 'yes',
    appendonly: 'yes',
    maxmemory: '536870912',
    'maxmemory-policy': 'volatile-lfu',
    'maxmemory-clients': '5%',
    'slowlog-log-slower-than': '2000',
    'latency-monitor-threshold': '100',
  });
  console.log(&#96;After restart drift check: &#36;{check.passed}/&#36;{check.total} matched | mismatches=&#36;{check.mismatches.length}&#96;);
} finally {
  if (redis) redis.disconnect();
  if (defRedis) defRedis.disconnect();
  if (proc) await stopProc(proc);
  if (defSrv) await defSrv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/02-exposure-auth-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/02-exposure-auth-buggy.mjs
// Tai hien nguy co phoi ra mang va xac thuc yeu (Bai 10.2):
// 1) Redis 7+ mac dinh enable-protected-configs=no chan CONFIG SET dir, nhung khong auth van cho FLUSHALL/doc het du lieu;
//    va khi enable-protected-configs=yes (ban cu &lt;7.0 hoac cau hinh sai), CONFIG SET dir + dbfilename + SAVE ghi tep tuy y!
// 2) Do toc do do mat khau AUTH bang pipeline (Redis khong khoa tai khoan, khong tre dang nhap)
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19133);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t2-buggy');
const DROP_DIR = path.join(WORK, 'attacker-target');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function pairsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(DROP_DIR, { recursive: true });

// 1a) Redis 7+ mac dinh: khong auth -&gt; FLUSHALL chay ngay, nhung enable-protected-configs=no chan CONFIG SET dir
let srv = await batRedisTam(PORT, ['--dir', WORK]);
let redis = new Redis({ host: '127.0.0.1', port: PORT });

try {
  const cfg = pairsToObj(await redis.config('GET', 'bind', 'protected-mode', 'requirepass', 'enable-protected-configs'));
  console.log('=== [BUGGY 1] UNAUTHENTICATED EXPOSURE &amp; CONFIG SET dir VECTOR ===');
  console.log(&#96;bind=&#36;{cfg.bind} | protected-mode=&#36;{cfg['protected-mode']} | requirepass="&#36;{cfg.requirepass}" | enable-protected-configs=&#36;{cfg['enable-protected-configs']}&#96;);

  await redis.set('labflow:session:vip', 'user=admin');
  const stolen = await redis.get('labflow:session:vip');
  const wiped = await redis.flushall();
  let blockedDirMsg = '';
  try {
    await redis.config('SET', 'dir', DROP_DIR);
  } catch (err) {
    blockedDirMsg = err.message;
  }
  console.log(&#96;Unauth read="&#36;{stolen}" | FLUSHALL=&#36;{wiped} | Redis 7+ default CONFIG SET dir: &#36;{blockedDirMsg}&#96;);

  redis.disconnect();
  await srv.tat();

  // 1b) Gia lap cau hinh cu / enable-protected-configs=yes -&gt; ghi tep tuy y bang CONFIG SET dir + dbfilename + SAVE
  srv = await batRedisTam(PORT, ['--dir', WORK, '--enable-protected-configs', 'yes']);
  redis = new Redis({ host: '127.0.0.1', port: PORT });
  await redis.config('SET', 'dir', DROP_DIR);
  await redis.config('SET', 'dbfilename', 'dropped-payload.rdb');
  await redis.set('pwn', '&#92;n# simulated attacker cron/ssh payload&#92;n');
  await redis.save();
  const dropped = path.join(DROP_DIR, 'dropped-payload.rdb');
  const exists = fs.existsSync(dropped);
  const hasPayload = exists &amp;&amp; fs.readFileSync(dropped).includes(Buffer.from('simulated attacker'));
  console.log(&#96;Legacy/misconfigured (enable-protected-configs=yes) file drop: exists=&#36;{exists} | containsPayload=&#36;{hasPayload}&#96;);

  // 2) Dat mat khau yeu va do toc do do AUTH (khong co rate limit hay khoa tai khoan)
  await redis.config('SET', 'requirepass', 'labflow123');
  const anon = new Redis({ host: '127.0.0.1', port: PORT, maxRetriesPerRequest: 1 });
  anon.on('error', () =&gt; {});
  let noauthMsg = '';
  try {
    await anon.ping();
  } catch (err) {
    noauthMsg = err.message;
  }

  // Gui 8.000 lenh AUTH sai bang 8 ket noi TCP song song (1 lenh/vong moi ket noi, do Redis khong pipeline sau WRONGPASS)
  const WORKERS = 8;
  const PER_WORKER = 1000;
  const N = WORKERS * PER_WORKER;
  const t0 = performance.now();
  const runWorker = (wid) =&gt; new Promise((resolve, reject) =&gt; {
    const sock = net.connect(PORT, '127.0.0.1');
    let buf = '';
    let sent = 0;
    let wrong = 0;
    let firstErr = '';
    const sendOne = () =&gt; {
      const g = &#96;guess-&#36;{wid}-&#36;{sent}&#96;;
      sent++;
      sock.write(&#96;*2&#92;r&#92;n&#36;4&#92;r&#92;nAUTH&#92;r&#92;n&#36;&#36;{g.length}&#92;r&#92;n&#36;{g}&#92;r&#92;n&#96;);
    };
    sock.on('connect', sendOne);
    sock.on('data', (chunk) =&gt; {
      buf += chunk.toString('utf8');
      const parts = buf.split('&#92;r&#92;n');
      buf = parts.pop();
      for (const line of parts) {
        if (!line) continue;
        if (!firstErr) firstErr = line.replace(/^-/, '');
        if (line.startsWith('-WRONGPASS')) wrong++;
        if (wrong &gt;= PER_WORKER) {
          sock.destroy();
          resolve({ wrong, firstErr });
          return;
        }
        sendOne();
      }
    });
    sock.on('error', reject);
  });
  const workerRes = await Promise.all(Array.from({ length: WORKERS }, (_, i) =&gt; runWorker(i)));
  const ms = performance.now() - t0;
  const wrongCount = workerRes.reduce((s, r) =&gt; s + r.wrong, 0);
  const sampleErr = workerRes[0].firstErr;
  const rate = Math.round((N / ms) * 1000);
  anon.disconnect();

  console.log('=== [BUGGY 2] AUTH HAS NO LOCKOUT OR DELAY ===');
  console.log(&#96;Unauthenticated PING: &#36;{noauthMsg}&#96;);
  console.log(&#96;Sample AUTH reply: &#36;{sampleErr}&#96;);
  console.log(&#96;Sent &#36;{N} wrong AUTH guesses in &#36;{ms.toFixed(1)} ms -&gt; ~&#36;{rate.toLocaleString('en-US')} guesses/sec (wrongpass=&#36;{wrongCount}, lockouts=0)&#96;);
} finally {
  if (redis) redis.disconnect();
  if (srv) await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/02-exposure-auth-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/02-exposure-auth-fixed.mjs
// Khung khoi dau Nhiệm vụ 2: ACL GENPASS 256, xac thuc qua REDISCLI_AUTH (khong dung -a),
// go bo hoan toan mang TCP bang Unix domain socket (port 0, unixsocketperm 770), va ham kiem toan mang.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19133);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t2-fixed');
const SOCK = path.join(WORK, 'redis.sock');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

// TODO 1: Hoan thien ham danh gia tu the mang (Bai 10.2).
// Hinh dang cfg: { bind, protectedMode, hasStrongAuth, dockerPublish, tlsPort, tlsAuthClients, tlsReplication }
// Ten ma loi day vao mang issues PHAI KHOP CHINH XAC voi output mong doi:
// - 'wildcard_bind'                   neu bind chua '0.0.0.0' hoac ':: '
// - 'protected_mode_off'              neu !protectedMode
// - 'weak_or_missing_auth'            neu !hasStrongAuth
// - 'docker_publishes_all_interfaces' neu dockerPublish khac 'none' va khong bat dau bang '127.0.0.1:'
// - 'tls_missing_mutual_auth'         neu tlsPort &gt; 0 va !tlsAuthClients
// - 'tls_replication_plaintext'       neu tlsPort &gt; 0 va !tlsReplication
function auditNetworkPosture(cfg) {
  const issues = [];
  // TODO: kiem tra tung dieu kien va day dung ma loi vao issues
  return { safe: issues.length === 0, issues };
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

let tcpSrv = null;
let tcpRedis = null;
let sockProc = null;
let sockRedis = null;

try {
  // Phan A: Sinh mat khau 256-bit bang ACL GENPASS 256 va kiem thu qua REDISCLI_AUTH
  tcpSrv = await batRedisTam(PORT, ['--dir', WORK]);
  tcpRedis = new Redis({ host: '127.0.0.1', port: PORT });

  // TODO 2: Goi &#96;await tcpRedis.acl('GENPASS', 256)&#96; va dat vao requirepass bang CONFIG SET
  const strongPw = 'TODO';
  console.log('=== [FIXED 1] ACL GENPASS 256 &amp; REDISCLI_AUTH ===');
  console.log(&#96;password_hex_len=&#36;{strongPw.length} | entropy_bits=&#36;{strongPw.length * 4}&#96;);

  // TODO 3: Goi &#96;redis-cli -p &lt;PORT&gt; PING&#96; voi bien moi truong REDISCLI_AUTH (KHONG dung -a!)
  const cliPing = 'TODO';
  console.log(&#96;redis-cli (via REDISCLI_AUTH) PING: &#36;{cliPing}&#96;);

  tcpRedis.disconnect();
  tcpRedis = null;
  await tcpSrv.tat();
  tcpSrv = null;

  // Phan B: Go bo hoan toan TCP bang Unix domain socket (port 0, unixsocket, unixsocketperm 770)
  // TODO 4: Khoi dong redis-server voi --port 0 --unixsocket SOCK --unixsocketperm 770 --requirepass strongPw
  console.log('=== [FIXED 2] UNIX DOMAIN SOCKET (ZERO TCP EXPOSURE) ===');
  console.log(&#96;socket_exists=&#36;{fs.existsSync(SOCK)} | socket_perm=TODO | tcp_refused=TODO&#96;);

  // Phan C: Kiem thu ham auditNetworkPosture
  console.log('=== [FIXED 3] NETWORK POSTURE AUDIT ===');
  const badAudit = auditNetworkPosture({
    bind: '0.0.0.0',
    protectedMode: false,
    hasStrongAuth: false,
    dockerPublish: '6379:6379',
    tlsPort: 6380,
    tlsAuthClients: false,
    tlsReplication: false,
  });
  const goodAudit = auditNetworkPosture({
    bind: '127.0.0.1',
    protectedMode: true,
    hasStrongAuth: true,
    dockerPublish: '127.0.0.1:6379:6379',
    tlsPort: 6380,
    tlsAuthClients: true,
    tlsReplication: true,
  });
  console.log(&#96;bad_posture:  safe=&#36;{badAudit.safe} | issues=&#36;{badAudit.issues.join(',')}&#96;);
  console.log(&#96;good_posture: safe=&#36;{goodAudit.safe} | issues=&#36;{goodAudit.issues.length}&#96;);
} finally {
  if (tcpRedis) tcpRedis.disconnect();
  if (sockRedis) sockRedis.disconnect();
  if (tcpSrv) await tcpSrv.tat();
  if (sockProc) await stopProc(sockProc);
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/03-acl-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/03-acl-buggy.mjs
// Tai hien 3 loi ACL kinh dien (Bai 10.3):
// 1) Chi dat requirepass =&gt; default van co +@all ~* &amp;* (chay duoc CONFIG GET, FLUSHALL)
// 2) Sai thu tu luat trai-sang-phai: -@dangerous +@all cap lai FLUSHALL!
// 3) Tao user webapp chat che nhung de nguyen default on nopass =&gt; ket noi an danh qua mat ACL!
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19134);
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

const srv = await batRedisTam(PORT);
const admin = new Redis({ host: '127.0.0.1', port: PORT });

try {
  const who = await admin.acl('WHOAMI');
  const list0 = await admin.acl('LIST');
  console.log('=== [BUGGY 1] DEFAULT USER WITH REQUIREPASS ONLY ===');
  console.log(&#96;ACL WHOAMI=&#36;{who}&#96;);
  console.log(&#96;ACL LIST[0]=&#36;{list0[0]}&#96;);

  const pw = await admin.acl('GENPASS', 256);
  await admin.config('SET', 'requirepass', pw);
  const appWithRequirepass = new Redis({ host: '127.0.0.1', port: PORT, password: pw });
  await appWithRequirepass.set('labflow:secret:billing', 'sensitive');
  const cfgCheck = await appWithRequirepass.config('GET', 'protected-mode');
  const flushRes = await appWithRequirepass.flushall();
  console.log(&#96;requirepass user ran CONFIG GET=&#36;{cfgCheck.join(':')} | FLUSHALL=&#36;{flushRes}  &lt;-- FULL ADMIN!&#96;);
  appWithRequirepass.disconnect();

  // Reset default ve nopass de minh hoa bay 2 va bay 3
  await admin.acl('SETUSER', 'default', 'nopass');

  // Bay 2: Sai thu tu luat (-@dangerous truoc, +@all sau)
  await admin.acl('SETUSER', 'bad_order', 'on', '&gt;badpw123456', '~*', '-@dangerous', '+@all');
  const badClient = new Redis({ host: '127.0.0.1', port: PORT, username: 'bad_order', password: 'badpw123456' });
  const badFlush = await badClient.flushall();
  console.log('=== [BUGGY 2] WRONG LEFT-TO-RIGHT ORDER (-@dangerous +@all) ===');
  console.log(&#96;bad_order ran FLUSHALL=&#36;{badFlush}  &lt;-- +@all re-granted dangerous commands!&#96;);
  badClient.disconnect();

  // Bay 3: Tao user webapp han che, nhung quen tat default (on nopass)
  await admin.set('labflow:admin:token', 'top-secret-token');
  await admin.acl('SETUSER', 'webapp', 'on', '&gt;webpw123456', '~labflow:cache:*', '+@read', '+@write', '-@dangerous');
  const webClient = new Redis({ host: '127.0.0.1', port: PORT, username: 'webapp', password: 'webpw123456', enableReadyCheck: false, maxRetriesPerRequest: 1 });
  let webDenied = '';
  try {
    await webClient.get('labflow:admin:token');
  } catch (err) {
    webDenied = err.message;
  }
  webClient.disconnect();

  // Ke tan cong bo qua username/password -&gt; vao bang default on nopass!
  const anonBypass = new Redis({ host: '127.0.0.1', port: PORT });
  const stolen = await anonBypass.get('labflow:admin:token');
  anonBypass.disconnect();
  console.log('=== [BUGGY 3] FORGOT TO RETIRE DEFAULT USER ===');
  console.log(&#96;webapp GET labflow:admin:token -&gt; &#36;{webDenied}&#96;);
  console.log(&#96;anonymous (default) GET labflow:admin:token -&gt; "&#36;{stolen}"  &lt;-- BYPASSED ACL!&#96;);
} finally {
  admin.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/03-acl-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/03-acl-fixed.mjs
// Khung khoi dau Nhiệm vụ 3: thiet ke 4 vai tro ACL it quyen nhat cho LabFlow
// (admin, webapp, worker voi selector, reporter voi %R~/%W~), tat default,
// doc ACL LOG, va luu ra tep users.acl (ACL SAVE / ACL LOAD).
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19134);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t3-fixed');
const ACL_FILE = path.join(WORK, 'users.acl');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
fs.writeFileSync(ACL_FILE, 'user default on nopass ~* &amp;* +@all&#92;n');

const srv = await batRedisTam(PORT, ['--dir', WORK, '--aclfile', ACL_FILE]);
const bootstrap = new Redis({ host: '127.0.0.1', port: PORT });
let admin = null;

async function expectError(fn) {
  try {
    const val = await fn();
    return &#96;UNEXPECTED_OK:&#36;{val}&#96;;
  } catch (err) {
    return err.message;
  }
}

try {
  // 1) In danh sach nhom lenh dangerous (tham khao ACL CAT — Redis 7+ tach lenh con nhu config|set)
  const dangerous = await bootstrap.acl('CAT', 'dangerous');
  console.log('=== [FIXED 1] ACL CATEGORIES ===');
  console.log(&#96;dangerous_count=&#36;{dangerous.length} | includes_flushall=&#36;{dangerous.includes('flushall')} | includes_config_set=&#36;{dangerous.includes('config|set')}&#96;);

  // Nap du lieu mau de kiem thu phan quyen khoi tao
  await bootstrap.set('labflow:config:rate_limit', '120');
  await bootstrap.set('labflow:metrics:daily', '452');

  // 2) Sinh mat khau 256-bit cho 4 vai tro
  const adminPw = await bootstrap.acl('GENPASS', 256);
  const webPw = await bootstrap.acl('GENPASS', 256);
  const workerPw = await bootstrap.acl('GENPASS', 256);
  const reportPw = await bootstrap.acl('GENPASS', 256);

  // TODO 1: Tao 4 nguoi dung ACL:
  // - admin:    on &gt;adminPw ~* &amp;* +@all
  // - webapp:   on &gt;webPw ~labflow:cache:* ~labflow:sess:* &amp;labflow:events:* +@read +@write +@keyspace -@dangerous
  // - worker:   on &gt;workerPw ~labflow:jobs:* +@read +@write -@dangerous (%R~labflow:config:* +get +mget)
  // - reporter: on &gt;reportPw %R~labflow:metrics:* %W~labflow:audit:* +@read +set -@dangerous -@slow -@blocking
  //   (Chu y: SET nam trong @slow nen neu tru -@slow ma can ghi audit thi phai dat +set SAU -@slow!)
  // TODO 2: Tat nguoi dung default: ACL SETUSER default off -@all
  // (Chu y: tao admin TRUOC khi tat default!)

  bootstrap.disconnect();
  admin = new Redis({ host: '127.0.0.1', port: PORT, username: 'admin', password: adminPw, connectionName: 'labflow-admin' });

  console.log('=== [FIXED 2] ROLE VERIFICATION MATRIX ===');
  // Kiem thu an danh (default da tat) — enableReadyCheck: false de ioredis khong tu goi INFO
  const anon = new Redis({ host: '127.0.0.1', port: PORT, maxRetriesPerRequest: 1, enableReadyCheck: false, retryStrategy: () =&gt; null });
  anon.on('error', () =&gt; {});
  console.log(&#96;anon PING: &#36;{await expectError(() =&gt; anon.ping())}&#96;);
  anon.disconnect();

  // Kiem thu webapp
  const web = new Redis({ host: '127.0.0.1', port: PORT, username: 'webapp', password: webPw, connectionName: 'labflow-api', maxRetriesPerRequest: 1, enableReadyCheck: false });
  console.log(&#96;webapp SET cache: &#36;{await web.set('labflow:cache:rooms', 'A101,B202')}&#96;);
  console.log(&#96;webapp GET jobs (denied): &#36;{await expectError(() =&gt; web.get('labflow:jobs:1'))}&#96;);
  console.log(&#96;webapp FLUSHALL (denied): &#36;{await expectError(() =&gt; web.flushall())}&#96;);
  web.disconnect();

  // Kiem thu worker + selector (%R~labflow:config:*)
  const wrk = new Redis({ host: '127.0.0.1', port: PORT, username: 'worker', password: workerPw, connectionName: 'labflow-worker', maxRetriesPerRequest: 1, enableReadyCheck: false });
  console.log(&#96;worker SET jobs: &#36;{await wrk.set('labflow:jobs:42', 'running')}&#96;);
  console.log(&#96;worker GET config (selector OK): &#36;{await wrk.get('labflow:config:rate_limit')}&#96;);
  console.log(&#96;worker SET config (denied): &#36;{await expectError(() =&gt; wrk.set('labflow:config:rate_limit', '999'))}&#96;);
  wrk.disconnect();

  // Kiem thu reporter (%R~metrics, %W~audit)
  const rep = new Redis({ host: '127.0.0.1', port: PORT, username: 'reporter', password: reportPw, connectionName: 'labflow-bi', maxRetriesPerRequest: 1, enableReadyCheck: false });
  console.log(&#96;reporter GET metrics (%R~ OK): &#36;{await rep.get('labflow:metrics:daily')}&#96;);
  console.log(&#96;reporter SET metrics (denied): &#36;{await expectError(() =&gt; rep.set('labflow:metrics:daily', '0'))}&#96;);
  console.log(&#96;reporter SET audit (%W~ OK): &#36;{await rep.set('labflow:audit:run1', 'ok')}&#96;);
  console.log(&#96;reporter GET audit (denied): &#36;{await expectError(() =&gt; rep.get('labflow:audit:run1'))}&#96;);
  rep.disconnect();

  // TODO 3: Doc ACL LOG (toi da 5 muc), in reason/object/username, sau do ACL LOG RESET
  console.log('=== [FIXED 3] ACL LOG &amp; PERSISTENCE (ACL SAVE / LOAD) ===');
  console.log('TODO: implement ACL LOG, ACL LOG RESET, ACL SAVE, ACL LOAD');
} finally {
  bootstrap.disconnect();
  if (admin) admin.disconnect();
  await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/04-hardening-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/04-hardening-buggy.mjs
// Tai hien 3 sai lam lam cung pho bien (Bai 10.4):
// 1) rename-command toan cuc lam hong chinh admin va cong cu giam sat
// 2) Quyen tep redis.conf (0644) va thu muc du lieu (0755) de nguoi dung khac doc trom mat khau/RDB
// 3) Dich vu Docker Compose quen truyen redis.conf vao command, phoi 6379:6379 ra 0.0.0.0, chay root
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 19135);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t4-buggy');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true, mode: 0o755 });
fs.chmodSync(WORK, 0o755);

const confPath = path.join(WORK, 'redis.conf');
fs.writeFileSync(confPath, [
  'bind 127.0.0.1',
  'protected-mode yes',
  &#96;dir &#36;{WORK}&#96;,
  'save ""',
  'appendonly no',
  'rename-command FLUSHALL ""',
  'rename-command CONFIG "CONFIG_b8f2a91c"',
].join('&#92;n') + '&#92;n');
fs.chmodSync(confPath, 0o644);

let proc = null;
let redis = null;

try {
  proc = spawn('redis-server', [confPath, '--port', String(PORT)], { stdio: ['ignore', 'pipe', 'pipe'] });
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(PORT, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) break;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }

  redis = new Redis({ host: '127.0.0.1', port: PORT, maxRetriesPerRequest: 1, enableReadyCheck: false });
  console.log('=== [BUGGY 1] GLOBAL rename-command BREAKS ADMIN &amp; MONITORING ===');
  try {
    await redis.config('GET', 'maxmemory');
  } catch (err) {
    console.log(&#96;Admin CONFIG GET failed: &#36;{err.message}&#96;);
  }
  const hiddenCfg = await redis.call('CONFIG_b8f2a91c', 'GET', 'maxmemory');
  console.log(&#96;Hidden renamed command works if config leaked: &#36;{hiddenCfg.join('=')}&#96;);

  const dirMode = (fs.statSync(WORK).mode &amp; 0o777).toString(8).padStart(4, '0');
  const confMode = (fs.statSync(confPath).mode &amp; 0o777).toString(8).padStart(4, '0');
  console.log('=== [BUGGY 2] WORLD-READABLE FILE PERMISSIONS ===');
  console.log(&#96;data_dir_mode=&#36;{dirMode} (world readable!) | redis_conf_mode=&#36;{confMode} (world readable!)&#96;);

  const badCompose = &#96;services:
  redis:
    image: redis:latest
    ports: ["6379:6379"]
    volumes:
      - ./redis.conf:/usr/local/etc/redis/redis.conf
      - redisdata:/data&#96;;
  console.log('=== [BUGGY 3] VULNERABLE COMPOSE SNIPPET ===');
  console.log(&#96;uses_latest=&#36;{badCompose.includes(':latest')} | has_command=&#36;{badCompose.includes('command:')} | exposes_all_ifaces=&#36;{badCompose.includes('"6379:6379"')}&#96;);
} finally {
  if (redis) redis.disconnect();
  if (proc) await stopProc(proc);
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/04-hardening-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/04-hardening-fixed.mjs
// Khung khoi dau Nhiệm vụ 4: thay rename-command bang ACL, xoay vong mat khau khong downtime,
// khoa quyen tep 0750/0640, va viet bo kiem toan Docker Compose (Bai 10.4).
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19135);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t4-fixed');
const CONF = path.join(WORK, 'redis.conf');
const ACL_FILE = path.join(WORK, 'users.acl');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

// TODO 1: Hoan thien ham kiem toan 7 quy tac lam cung Docker Compose (Bai 10.4):
// 1. pinnedImage: co image: redis:&lt;phien-ban&gt;, KHONG dung :latest
// 2. passesConfigCommand: co command: chay redis-server voi duong dan redis.conf
// 3. nonRootUser: co chi thi user: khong phai root/0
// 4. readOnlyFs: co read_only: true
// 5. dropCapsNoNewPriv: co cap_drop (ALL) va no-new-privileges:true
// 6. safePorts: khong phoi "6379:6379" tran (phai 127.0.0.1:6379:6379 hoac khong co ports:)
// 7. resourceLimits: co mem_limit va ulimits/nofile
function auditComposeHardening(yamlText) {
  const checks = {
    pinnedImage: false,
    passesConfigCommand: false,
    nonRootUser: false,
    readOnlyFs: false,
    dropCapsNoNewPriv: false,
    safePorts: false,
    resourceLimits: false,
  };
  // TODO: danh gia 7 dieu kien tu yamlText
  const passed = Object.values(checks).filter(Boolean).length;
  return { passed, total: 7, checks };
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
fs.writeFileSync(CONF, 'bind 127.0.0.1&#92;nprotected-mode yes&#92;n');
fs.writeFileSync(ACL_FILE, 'user default on nopass ~* &amp;* +@all&#92;n');

const srv = await batRedisTam(PORT, ['--dir', WORK, '--aclfile', ACL_FILE]);
const bootstrap = new Redis({ host: '127.0.0.1', port: PORT });

function pairsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

try {
  // 1) Kiem tra mac dinh bao mat cua Redis 7+ (enable-debug-command, enable-module-command)
  const builtIn = pairsToObj(await bootstrap.config('GET', 'enable-debug-command', 'enable-module-command'));
  console.log('=== [FIXED 1] REDIS 7+ DEFAULTS &amp; PER-IDENTITY ACL ===');
  console.log(&#96;enable-debug-command=&#36;{builtIn['enable-debug-command']} | enable-module-command=&#36;{builtIn['enable-module-command']}&#96;);

  const adminPw = await bootstrap.acl('GENPASS', 256);
  const pwV1 = await bootstrap.acl('GENPASS', 256);
  const pwV2 = await bootstrap.acl('GENPASS', 256);

  // TODO 2: Tao user admin (+@all) va webapp (+@read +@write +ping -@dangerous ~labflow:*) voi pwV1, tat default
  // TODO 3: Thuc hien xoay vong mat khau khong downtime cho webapp:
  //   - Them pwV2 (&gt;pwV2), kiem chung CA pwV1 va pwV2 deu PING=PONG cung luc
  //   - Go pwV1 (&lt;pwV1) + ACL SAVE, kiem chung pwV1 bi tu choi (WRONGPASS) con pwV2 van PING=PONG
  console.log('=== [FIXED 2] ZERO-DOWNTIME PASSWORD ROTATION ===');
  console.log('TODO: implement dual-password rotation (&gt;pwV2, verify both, &lt;pwV1, ACL SAVE)');

  // TODO 4: Khoa quyen thu muc WORK=0o750 va CONF/ACL_FILE=0o640 bang fs.chmodSync
  console.log('=== [FIXED 3] FILESYSTEM PERMISSIONS (0750 / 0640) ===');
  const dirMode = (fs.statSync(WORK).mode &amp; 0o777).toString(8).padStart(4, '0');
  const confMode = (fs.statSync(CONF).mode &amp; 0o777).toString(8).padStart(4, '0');
  const aclMode = (fs.statSync(ACL_FILE).mode &amp; 0o777).toString(8).padStart(4, '0');
  console.log(&#96;dir=&#36;{dirMode} | redis.conf=&#36;{confMode} | users.acl=&#36;{aclMode}&#96;);

  const badCompose = &#96;services:
  redis:
    image: redis:latest
    ports: ["6379:6379"]
    volumes:
      - ./redis.conf:/usr/local/etc/redis/redis.conf&#96;;

  const goodCompose = &#96;services:
  redis:
    image: redis:7.4-alpine
    command: ["redis-server", "/usr/local/etc/redis/redis.conf"]
    user: "999:1000"
    read_only: true
    tmpfs: ["/tmp"]
    cap_drop: ["ALL"]
    security_opt: ["no-new-privileges:true"]
    ports: ["127.0.0.1:6379:6379"]
    volumes:
      - ./redis.conf:/usr/local/etc/redis/redis.conf:ro
      - redisdata:/data
    mem_limit: 1g
    ulimits:
      nofile: { soft: 65535, hard: 65535 }&#96;;

  console.log('=== [FIXED 4] DOCKER COMPOSE HARDENING AUDIT ===');
  const rBad = auditComposeHardening(badCompose);
  const rGood = auditComposeHardening(goodCompose);
  console.log(&#96;bad_compose:  &#36;{rBad.passed}/&#36;{rBad.total} passed&#96;);
  console.log(&#96;good_compose: &#36;{rGood.passed}/&#36;{rGood.total} passed&#96;);
} finally {
  bootstrap.disconnect();
  await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/05-connections-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/05-connections-buggy.mjs
// Tai hien su co ro ket noi (connection leak) va tinh co gao sai (Bai 10.5):
// 1) Moi request tao mot new Redis() moi ma khong dong, khong dat ten -&gt; connected_clients tang don dieu
// 2) CLIENT LIST toan name= trong rong -&gt; 3 gio sang khong biet dich vu nao dang ro
// 3) Phep nhan gao ket noi 50 x 8 x 40 = 16.000 vuot maxclients 10.000
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19136);
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

const srv = await batRedisTam(PORT);
const monitor = new Redis({ host: '127.0.0.1', port: PORT });
const leaked = [];

try {
  const before = parseInfo(await monitor.info('clients'));
  // Ham xu ly request bi loi: tao new Redis() moi cho moi luot goi ma quen dong!
  async function buggyRequestHandler(i) {
    const conn = new Redis({ host: '127.0.0.1', port: PORT });
    await conn.set(&#96;labflow:req:&#36;{i}&#96;, 'ok');
    leaked.push(conn); // quen conn.quit()!
  }

  for (let i = 0; i &lt; 12; i++) await buggyRequestHandler(i);
  const after = parseInfo(await monitor.info('clients'));
  const rawList = await monitor.client('LIST');
  const lines = rawList.trim().split('&#92;n');
  const namelessCount = lines.filter((l) =&gt; /&#92;bname=&#92;s/.test(l)).length;

  console.log('=== [BUGGY 1] CONNECTION LEAK &amp; NAMELESS CLIENTS ===');
  console.log(&#96;connected_clients: before=&#36;{before.connected_clients} -&gt; after_12_requests=&#36;{after.connected_clients} (monotonic growth!)&#96;);
  console.log(&#96;CLIENT LIST total=&#36;{lines.length} | nameless_clients=&#36;{namelessCount} (impossible to trace at 3 AM!)&#96;);

  const pool = 50, workers = 8, pods = 40, maxclients = 10000;
  const needed = pool * workers * pods;
  console.log('=== [BUGGY 2] UNCHECKED POOL SIZING MATH ===');
  console.log(&#96;pool(&#36;{pool}) x workers(&#36;{workers}) x pods(&#36;{pods}) = &#36;{needed} &gt; maxclients(&#36;{maxclients}) -&gt; ERR max number of clients reached!&#96;);
} finally {
  for (const c of leaked) c.disconnect();
  monitor.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/05-connections-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/05-connections-fixed.mjs
// Khung khoi dau Nhiệm vụ 5: kiem 3 gioi han ket noi, dat timeout/tcp-keepalive,
// CLIENT NO-EVICT &amp; CLIENT NO-TOUCH, gom nhom CLIENT LIST bat ro ket noi,
// ACL SETUSER off + CLIENT KILL USER cat dut ngay lap tuc, va ham tinh co gao an toan.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19136);
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

// TODO 1: Phan tich output CLIENT LIST thanh mang doi tuong { id, addr, name, user, age, idle, omem, cmd }
// va gom nhom dem so ket noi theo ten (name || '(unnamed)') + user.
function groupClientsByIdentity(rawClientList) {
  // TODO: tra ve Map hoac object dang { "name|user": count }
  return {};
}

// TODO 2: Hoan thien ham tinh ngan sach ket noi an toan (Bai 10.5):
// - totalNeeded = (poolPerWorker + extraBlockingPerWorker) * workersPerPod * pods
// - osOk = osNofile &gt;= maxclients + 32
// - capacityOk = totalNeeded &lt;= Math.floor(maxclients * 0.7)
// - alertAt = Math.floor(maxclients * 0.5)
// - safe = osOk &amp;&amp; capacityOk
function planConnectionBudget({ poolPerWorker, extraBlockingPerWorker = 0, workersPerPod, pods, maxclients, osNofile }) {
  return { totalNeeded: 0, osOk: false, capacityOk: false, alertAt: 0, safe: false };
}

const srv = await batRedisTam(PORT);
const admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-ops-admin' });
const opened = [];

function pairsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

try {
  // 1) Doc 3 gioi han &amp; thiet lap timeout=0, tcp-keepalive=60
  const limCfg = pairsToObj(await admin.config('GET', 'maxclients', 'tcp-backlog', 'timeout', 'tcp-keepalive'));
  console.log('=== [FIXED 1] LIMITS, TIMEOUT &amp; TCP-KEEPALIVE ===');
  console.log(&#96;initial: maxclients=&#36;{limCfg.maxclients} | tcp-backlog=&#36;{limCfg['tcp-backlog']} | timeout=&#36;{limCfg.timeout} | tcp-keepalive=&#36;{limCfg['tcp-keepalive']}&#96;);

  // TODO 3: Dat timeout=0, tcp-keepalive=60, bat CLIENT NO-EVICT on va CLIENT NO-TOUCH on tren ket noi admin.
  // Chung minh CLIENT NO-TOUCH on KHONG lam reset OBJECT IDLETIME khi admin doc khoa labflow:hot:room!
  console.log('=== [FIXED 2] CLIENT NO-EVICT &amp; CLIENT NO-TOUCH PROOF ===');
  console.log('TODO: set CLIENT NO-EVICT on, CLIENT NO-TOUCH on, verify OBJECT IDLETIME stays &gt;= 1 after admin GET');

  // 2) Mo ket noi dat ten (api, sub) + 6 ket noi ro tu user leaker
  const leakPw = await admin.acl('GENPASS', 256);
  await admin.acl('SETUSER', 'leaker', 'on', &#96;&gt;&#36;{leakPw}&#96;, '~labflow:*', '+@read', '+@write', '+ping', '+client|setname', '-@dangerous');
  await admin.set('labflow:check:alive', 'still-reading');

  const apiConn = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api' });
  const subConn = apiConn.duplicate({ connectionName: 'labflow-sub' });
  await apiConn.ping();
  await subConn.subscribe('labflow:events:rooms');
  opened.push(apiConn, subConn);

  const leakConns = [];
  for (let i = 0; i &lt; 6; i++) {
    const c = new Redis({
      host: '127.0.0.1',
      port: PORT,
      username: 'leaker',
      password: leakPw,
      connectionName: 'labflow-leaker',
      enableReadyCheck: false,
      retryStrategy: () =&gt; null,
    });
    c.on('error', () =&gt; {});
    await c.ping();
    leakConns.push(c);
    opened.push(c);
  }

  // TODO 4: Gom CLIENT LIST bang groupClientsByIdentity, sau do:
  //   a) Chay ACL SETUSER leaker off -&gt; kiem chung leakConns[0].get('labflow:check:alive') VAN CHAY DUOC!
  //   b) Chay CLIENT KILL USER leaker -&gt; in so ket noi bi ngat, kiem chung connected_clients giam dung 6!
  console.log('=== [FIXED 3] 3 AM CLIENT LIST FORENSICS &amp; INSTANT REVOCATION ===');
  console.log('TODO: group CLIENT LIST, ACL SETUSER leaker off, prove open socket lives, then CLIENT KILL USER leaker');

  // 3) Kiem thu ham planConnectionBudget
  console.log('=== [FIXED 4] POOL SIZING &amp; 3-LIMIT BUDGET ===');
  const badPlan = planConnectionBudget({ poolPerWorker: 50, workersPerPod: 8, pods: 40, maxclients: 10000, osNofile: 1024 });
  const goodPlan = planConnectionBudget({ poolPerWorker: 1, extraBlockingPerWorker: 2, workersPerPod: 4, pods: 6, maxclients: 10000, osNofile: 65535 });
  console.log(&#96;bad_plan:  total=&#36;{badPlan.totalNeeded} | osOk=&#36;{badPlan.osOk} | capacityOk=&#36;{badPlan.capacityOk} | safe=&#36;{badPlan.safe}&#96;);
  console.log(&#96;good_plan: total=&#36;{goodPlan.totalNeeded} | osOk=&#36;{goodPlan.osOk} | capacityOk=&#36;{goodPlan.capacityOk} | alertAt=&#36;{goodPlan.alertAt} | safe=&#36;{goodPlan.safe}&#96;);
} finally {
  for (const c of opened) c.disconnect();
  admin.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/06-security-audit.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/06-security-audit.mjs
// Nhiệm vụ 6 (Bat loi / Kiem toan truoc go-live):
// Script trien khai Redis cho LabFlow dang chua 5 lo hong an (phu ca 5 bai 10.1-10.5).
// Chay lan dau se in "AUDIT RESULT: 0/5 passed". Hay sua 5 cho TODO de dat 5/5!
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 19137);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t6-audit');
const CONF = path.join(WORK, 'redis.conf');
const ACL_FILE = path.join(WORK, 'users.acl');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

async function startWithConf(confPath) {
  const p = spawn('redis-server', [confPath, '--port', String(PORT)], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    if (p.exitCode !== null) throw new Error('redis-server exited: ' + log.slice(-300));
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(PORT, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) return p;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  p.kill('SIGKILL');
  throw new Error('redis-server start timeout: ' + log.slice(-300));
}

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true, mode: 0o755 });
fs.chmodSync(WORK, 0o755);

// Khu vuc cau hinh redis.conf va quyen tep (xem Check 1, Check 4, Check 5)
fs.writeFileSync(CONF, [
  'bind 127.0.0.1',
  'protected-mode yes',
  &#96;dir &#36;{WORK}&#96;,
  &#96;aclfile &#36;{ACL_FILE}&#96;,
  'save ""',
  'appendonly no',
  'maxmemory 256mb',
  'maxmemory-policy volatile-lfu',
  'maxmemory-clients 0',
  'slowlog-log-slower-than 10000',
  'timeout 0',
  'tcp-keepalive 0',
].join('&#92;n') + '&#92;n');
fs.chmodSync(CONF, 0o644);
fs.writeFileSync(ACL_FILE, 'user default on nopass ~* &amp;* +@all&#92;n');
fs.chmodSync(ACL_FILE, 0o644);

// Khu vuc cau hinh Docker Compose (xem Check 4 - Bai 10.4)
const composeYaml = &#96;services:
  redis:
    image: redis:latest
    ports: ["6379:6379"]
    volumes:
      - ./redis.conf:/usr/local/etc/redis/redis.conf&#96;;

let proc = null;
let admin = null;
let compConn = null;

try {
  proc = await startWithConf(CONF);
  const setup = new Redis({ host: '127.0.0.1', port: PORT });

  // Khu vuc cau hinh runtime (xem Check 1 - Bai 10.1)
  await setup.config('SET', 'slowlog-log-slower-than', '5000');

  // Khu vuc tao tai khoan ACL (xem Check 2 &amp; Check 3 - Bai 10.2, 10.3, 10.4)
  const adminPw = 'admin123';
  const webPw = 'web123';
  const compPw = 'comp123';
  await setup.acl('SETUSER', 'admin', 'on', &#96;&gt;&#36;{adminPw}&#96;, '~*', '&amp;*', '+@all');

  await setup.acl('SETUSER', 'webapp', 'on', &#96;&gt;&#36;{webPw}&#96;, '~*', '-@dangerous', '+@all');

  // Tao user se bi thu hoi (compromised_svc)
  await setup.acl('SETUSER', 'compromised_svc', 'on', &#96;&gt;&#36;{compPw}&#96;, '~labflow:*', '+@read', '+@write', '+ping', '+client|setname', '-@dangerous');
  await setup.acl('SAVE');
  setup.disconnect();

  // Khoi dong lai de kiem tra troi dat cau hinh (Check 1)
  await stopProc(proc);
  proc = await startWithConf(CONF);

  // Khu vuc ket noi quan tri (xem Check 5 - Bai 10.5)
  admin = new Redis({ host: '127.0.0.1', port: PORT, username: 'admin', password: adminPw });
  await admin.set('labflow:secret:jwt', 'top-secret');
  await admin.set('labflow:cache:ping', 'pong');

  // Mo san mot ket noi dang hoat dong cua compromised_svc truoc khi thu hoi
  compConn = new Redis({
    host: '127.0.0.1',
    port: PORT,
    username: 'compromised_svc',
    password: compPw,
    connectionName: 'labflow-compromised',
    enableReadyCheck: false,
    retryStrategy: () =&gt; null,
  });
  compConn.on('error', () =&gt; {});
  await compConn.ping();

  // Khu vuc thu hoi tai khoan bi lo (xem Check 5 - Bai 10.5)
  await admin.acl('SETUSER', 'compromised_svc', 'off');

  // ================== BO KIEM TOAN 5 MUC (KHONG SUA PHAN DUOI NAY) ==================
  let passed = 0;

  // Check 1 (10.1): maxmemory-clients=5% va slowlog=5000 song sot qua khoi dong lai
  const c1Raw = await admin.config('GET', 'maxmemory-clients', 'slowlog-log-slower-than');
  const c1Cfg = {};
  for (let i = 0; i &lt; c1Raw.length; i += 2) c1Cfg[c1Raw[i]] = c1Raw[i + 1];
  const ok1 = c1Cfg['maxmemory-clients'] === '5%' &amp;&amp; c1Cfg['slowlog-log-slower-than'] === '5000';
  if (ok1) passed++;
  console.log(&#96;[&#36;{ok1 ? 'PASS' : 'FAIL'}] Check 1 (10.1 Config drift): maxmemory-clients=&#36;{c1Cfg['maxmemory-clients']}, slowlog=&#36;{c1Cfg['slowlog-log-slower-than']}&#96;);

  // Check 2 (10.2 &amp; 10.3): default bi tat (an danh bi chan) + mat khau admin 64 hex (256-bit)
  const anon = new Redis({ host: '127.0.0.1', port: PORT, maxRetriesPerRequest: 1, enableReadyCheck: false, retryStrategy: () =&gt; null });
  anon.on('error', () =&gt; {});
  let anonBlocked = false;
  try { await anon.ping(); } catch { anonBlocked = true; }
  anon.disconnect();
  const strongAdminPw = /^[0-9a-f]{64}&#36;/.test(adminPw);
  const ok2 = anonBlocked &amp;&amp; strongAdminPw;
  if (ok2) passed++;
  console.log(&#96;[&#36;{ok2 ? 'PASS' : 'FAIL'}] Check 2 (10.2/10.3 Auth &amp; default): anonBlocked=&#36;{anonBlocked}, strongAdminPw=&#36;{strongAdminPw}&#96;);

  // Check 3 (10.3 &amp; 10.4): webapp doc duoc cache, BI CHAN FLUSHALL va BI CHAN labflow:secret:*
  const web = new Redis({ host: '127.0.0.1', port: PORT, username: 'webapp', password: webPw, maxRetriesPerRequest: 1, enableReadyCheck: false });
  const webCacheOk = (await web.get('labflow:cache:ping')) === 'pong';
  let webFlushBlocked = false;
  try { await web.flushall(); } catch (e) { webFlushBlocked = e.message.startsWith('NOPERM'); }
  let webSecretBlocked = false;
  try { await web.get('labflow:secret:jwt'); } catch (e) { webSecretBlocked = e.message.startsWith('NOPERM'); }
  web.disconnect();
  const ok3 = webCacheOk &amp;&amp; webFlushBlocked &amp;&amp; webSecretBlocked;
  if (ok3) passed++;
  console.log(&#96;[&#36;{ok3 ? 'PASS' : 'FAIL'}] Check 3 (10.3/10.4 Webapp ACL): cacheOk=&#36;{webCacheOk}, flushBlocked=&#36;{webFlushBlocked}, secretBlocked=&#36;{webSecretBlocked}&#96;);

  // Check 4 (10.4): quyen 0750/0640 va Compose lam cung day du
  const dirMode = (fs.statSync(WORK).mode &amp; 0o777).toString(8).padStart(4, '0');
  const confMode = (fs.statSync(CONF).mode &amp; 0o777).toString(8).padStart(4, '0');
  const composeOk = /command:.*redis&#92;.conf/.test(composeYaml)
    &amp;&amp; /127&#92;.0&#92;.0&#92;.1:6379:6379/.test(composeYaml)
    &amp;&amp; /read_only:&#92;s*true/.test(composeYaml)
    &amp;&amp; /cap_drop:.*ALL/s.test(composeYaml);
  const ok4 = dirMode === '0750' &amp;&amp; confMode === '0640' &amp;&amp; composeOk;
  if (ok4) passed++;
  console.log(&#96;[&#36;{ok4 ? 'PASS' : 'FAIL'}] Check 4 (10.4 Hardening): dir=&#36;{dirMode}, conf=&#36;{confMode}, composeOk=&#36;{composeOk}&#96;);

  // Check 5 (10.5): tcp-keepalive trong [30..300], admin co ten, va compromised_svc bi cat dut socket ngay
  const [, ka] = await admin.config('GET', 'tcp-keepalive');
  const adminName = await admin.client('GETNAME');
  let compSevered = false;
  try { await compConn.get('labflow:cache:ping'); } catch { compSevered = true; }
  const ok5 = Number(ka) &gt;= 30 &amp;&amp; Number(ka) &lt;= 300 &amp;&amp; adminName === 'labflow-audit-admin' &amp;&amp; compSevered;
  if (ok5) passed++;
  console.log(&#96;[&#36;{ok5 ? 'PASS' : 'FAIL'}] Check 5 (10.5 Connections): keepalive=&#36;{ka}, adminName=&#36;{adminName || '(empty)'}, compSevered=&#36;{compSevered}&#96;);

  console.log(&#96;AUDIT RESULT: &#36;{passed}/5 passed&#96;);
} finally {
  if (compConn) compConn.disconnect();
  if (admin) admin.disconnect();
  if (proc) await stopProc(proc);
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

npm install</code></pre>



<p><strong>Workspace tree</strong> (workspace root <code>lab-redis-ch10/</code>, containing <code>cong-cu/redis-tam.mjs</code> and <code>chay/rd-lab-10/</code>):</p>
<pre><code class="language-text">.
├── cong-cu/
│   └── redis-tam.mjs                     # Shared helper: batRedisTam(port, extraArgs) -&gt; { port, tat() }
└── chay/rd-lab-10/
    ├── khoi-dau/                         # Your working folder (buggy demos + TODO templates)
    │   ├── 01-config-drift-buggy.mjs     # Reproduces CLI override, lost CONFIG SET, no-file REWRITE error
    │   ├── 01-config-drift-fixed.mjs     # TODO: Task 1 production redis.conf, diff, REWRITE &amp; drift check
    │   ├── 02-exposure-auth-buggy.mjs    # Reproduces unauth FLUSHALL/file drop + raw RESP AUTH brute force
    │   ├── 02-exposure-auth-fixed.mjs    # TODO: Task 2 ACL GENPASS 256, REDISCLI_AUTH, Unix socket, audit
    │   ├── 03-acl-buggy.mjs              # Reproduces requirepass=all, wrong rule order, active default bypass
    │   ├── 03-acl-fixed.mjs              # TODO: Task 3 4-role ACL matrix, selector, ACL LOG, users.acl
    │   ├── 04-hardening-buggy.mjs        # Reproduces global rename-command break, 0644 perms, weak Compose
    │   ├── 04-hardening-fixed.mjs        # TODO: Task 4 ACL replacement, zero-downtime rotation, 0750/0640, Compose audit
    │   ├── 05-connections-buggy.mjs      # Reproduces nameless connection leak + 16,000 pool overflow
    │   ├── 05-connections-fixed.mjs      # TODO: Task 5 limits, NO-EVICT/NO-TOUCH, CLIENT LIST/KILL, pool math
    │   └── 06-security-audit.mjs         # TODO: Task 6 pre-launch audit (starts at 0/5 passed)
    └── giai/                             # Complete reference solutions + real captured .txt outputs</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Config &amp; drift</span><span class="lz-d">4-layer precedence, 17-directive prod redis.conf, live-vs-default diff, CONFIG REWRITE</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Exposure &amp; auth</span><span class="lz-d">Unauth attack + AUTH speed, ACL GENPASS 256, REDISCLI_AUTH, Unix socket (port 0)</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Least-privilege ACL</span><span class="lz-d">4 roles, left-to-right order, selector &amp; %R~/%W~, ACL LOG, retire default, users.acl</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Hardening &amp; Docker</span><span class="lz-d">ACL over rename-command, zero-downtime rotation, 0750/0640 perms, 7-point Compose audit</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Connections &amp; leaks</span><span class="lz-d">3 coupled limits, NO-TOUCH proof, CLIENT LIST grouping, ACL off + CLIENT KILL USER</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Pre-launch audit</span><span class="lz-d">Diagnose &amp; fix 5 hidden ops/security bugs until AUDIT RESULT hits 5/5 passed</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Configuration precedence, live-vs-default diff, and stopping config drift</h4>
<p><strong>Why this step:</strong> Redis configuration comes from four layers in strict precedence (<a href="/courses/redis/learn?lessonSlug=rd-10-1-cau-hinh">Lesson 10.1</a>): <code>redis.conf</code> &rarr; CLI flags (which silently override the file, a classic Docker pitfall) &rarr; runtime <code>CONFIG SET</code> (temporary, lost on reboot) &rarr; <code>CONFIG REWRITE</code> (which writes live changes back to the file, but fails if Redis booted without a config file). Out of ~200 directives, only about a dozen are real decisions — including <code>maxmemory-clients 5%</code> (added in Redis 7.0 to cap output-buffer memory of slow subscribers from <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Lesson 8.1</a>) and observability lines (<code>slowlog-log-slower-than</code>, <code>slowlog-max-len</code>, <code>latency-monitor-threshold</code> from <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Lesson 6.5</a>).</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-10/khoi-dau/01-config-drift-buggy.mjs</code> to see all three failure modes live.</li>
  <li>Open <code>chay/rd-lab-10/khoi-dau/01-config-drift-fixed.mjs</code> and complete <code>TODO 1–4</code>:
    <ul>
      <li>Implement <code>diffAgainstDefault(liveObj, defaultObj, ignoreKeys)</code> to compare <code>CONFIG GET '*'</code> on LabFlow's server against a clean default Redis instance. Note: the baseline server spawned by <code>batRedisTam</code> starts with <code>--save ""</code> and <code>--appendonly no</code>, so <code>save</code> and <code>appendonly</code> will always appear in the diff; <code>ignoreKeys</code> must only skip the 4 temporary-environment keys (<code>port</code>, <code>dir</code>, <code>pidfile</code>, <code>logfile</code>) — do not skip <code>save</code> or <code>appendonly</code>.</li>
      <li>Implement <code>checkConfigDrift(redis, expected)</code> (the 10-line monitoring check from Lesson 10.1) converting <code>CONFIG GET</code> pairs into an object before comparing.</li>
      <li>Write the minimal production <code>redis.conf</code> with exactly <strong>17 required directives</strong> (matching the <code>TODO 3</code> comment in the starter file): <code>bind 127.0.0.1</code>, <code>protected-mode yes</code>, <code>dir &lt;WORK&gt;</code>, <code>loglevel notice</code>, <code>maxmemory 256mb</code>, <code>maxmemory-policy volatile-lfu</code>, <code>maxmemory-clients 5%</code>, <code>appendonly yes</code>, <code>appendfsync everysec</code>, <code>save 900 1 300 100 60 10000</code>, <code>stop-writes-on-bgsave-error yes</code>, <code>timeout 0</code>, <code>tcp-keepalive 60</code> (matching Tasks 5 and 6 for VPS/load-balancer setups), <code>maxclients 10000</code>, <code>slowlog-log-slower-than 5000</code>, <code>slowlog-max-len 512</code>, and <code>latency-monitor-threshold 100</code>.</li>
      <li>Run <code>CONFIG SET maxmemory 512mb</code> and <code>CONFIG SET slowlog-log-slower-than 2000</code>, immediately call <code>CONFIG REWRITE</code>, verify <code>OK</code>, restart Redis, and confirm <code>7/7 matched</code>.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash"># 1. Reproduce CLI override, lost CONFIG SET, and no-config-file REWRITE error
node chay/rd-lab-10/khoi-dau/01-config-drift-buggy.mjs

# 2. Direct redis-cli commands to practise on your own Redis (omit -p for default 6379)
redis-cli INFO server | grep -E "config_file|redis_version|process_id"
redis-cli CONFIG GET 'maxmemory*'

# 3. Run your completed Task 1 script
node chay/rd-lab-10/khoi-dau/01-config-drift-fixed.mjs</code></pre>

<p>Expected output from <code>01-config-drift-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] CLI FLAG OVERRIDES redis.conf ===
redis.conf says: 256mb (268435456) | live maxmemory=67108864 (64mb from CLI flag won!)
=== [BUGGY 2] CONFIG SET WITHOUT CONFIG REWRITE ===
Before restart (live): slowlog=5000 | maxmemory-clients=5%
After restart  (file): slowlog=10000 | maxmemory-clients=0  &lt;-- DRIFT LOST!
=== [BUGGY 3] CONFIG REWRITE WITHOUT CONFIG FILE ===
REWRITE ERROR: ERR The server is running without a config file</div>

<p>Expected output from your fixed <code>01-config-drift-fixed.mjs</code> (note: <code>redis_version</code> and <code>total_config_keys</code> depend on your Redis version — <code>205</code> keys on Redis 8.2.2, slightly fewer on 7.4; <code>save</code> and <code>appendonly</code> always appear because <code>batRedisTam</code> boots the clean baseline with <code>save ""</code> and <code>appendonly no</code>, and <code>tcp-keepalive</code> appears because it tightens Redis's <code>300</code> default to <code>60</code>):</p>
<div class="out">=== [FIXED 1] INFO SERVER &amp; CONFIG FILE ===
redis_version=8.2.2 | config_file_basename=redis.conf
=== [FIXED 2] LIVE vs CLEAN DEFAULT DIFF ===
total_config_keys=205 | changed_keys=9
  appendonly: no -&gt; yes
  latency-monitor-threshold: 0 -&gt; 100
  maxmemory: 0 -&gt; 268435456
  maxmemory-clients: 0 -&gt; 5%
  maxmemory-policy: noeviction -&gt; volatile-lfu
  save:  -&gt; 900 1 300 100 60 10000
  slowlog-log-slower-than: 10000 -&gt; 5000
  slowlog-max-len: 128 -&gt; 512
  tcp-keepalive: 300 -&gt; 60
=== [FIXED 3] CONFIG SET + CONFIG REWRITE + RESTART ===
CONFIG REWRITE=OK
After restart drift check: 7/7 matched | mismatches=0</div>

<p><strong>Done when:</strong> Buggy script proves CLI flag wins (<code>67108864</code>), drift vanishes after restart, and no-file <code>REWRITE</code> errors; fixed script prints <code>config_file_basename=redis.conf</code>, lists only the intentional operational diffs, prints <code>CONFIG REWRITE=OK</code>, and achieves <code>7/7 matched | mismatches=0</code> after restart.</p>

<h4>Task 2 — Network exposure, AUTH brute-force reality, ACL GENPASS, and Unix domain sockets</h4>
<p><strong>Why this step:</strong> An exposed Redis without authentication is a full host compromise, not merely a data leak (<a href="/courses/redis/learn?lessonSlug=rd-10-2-phoi-ra-mang">Lesson 10.2</a>). While Redis 7+ defaults <code>enable-protected-configs</code> to <code>no</code> (blocking runtime <code>CONFIG SET dir</code>), an unauthenticated attacker can still read every session, run <code>FLUSHALL</code>, or point <code>REPLICAOF</code> at their own server — and on legacy Redis (&lt;7.0) or hosts with <code>enable-protected-configs yes</code>, <code>CONFIG SET dir</code> + <code>dbfilename</code> + <code>SAVE</code> writes attacker-controlled bytes anywhere the Redis OS user can write! Worse, Redis has zero login delay or lockout for <code>AUTH</code>, so human passwords fall in seconds. When your Express API and Redis live on the same VPS, switching to a <strong>Unix domain socket</strong> (<code>port 0</code>, <code>unixsocketperm 770</code>) removes TCP completely and cuts loopback latency.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-10/khoi-dau/02-exposure-auth-buggy.mjs</code> to observe unauthenticated <code>FLUSHALL</code>, Redis 7+ <code>enable-protected-configs=no</code> vs legacy file-drop behavior (safely inside a temp directory), and a real raw-RESP (<a href="/courses/redis/learn?lessonSlug=rd-1-3-resp">Lesson 1.3</a>) 8-socket <code>AUTH</code> brute-force benchmark.</li>
  <li>Open <code>chay/rd-lab-10/khoi-dau/02-exposure-auth-fixed.mjs</code> and complete <code>TODO 1–4</code>:
    <ul>
      <li>Generate a 256-bit (64 hex char) secret via <code>ACL GENPASS 256</code> and test <code>redis-cli PING</code> via the <code>REDISCLI_AUTH</code> environment variable (never <code>-a</code>, which leaks into <code>ps</code> and shell history).</li>
      <li>Launch Redis with <code>--port 0 --unixsocket &lt;SOCK&gt; --unixsocketperm 770 --requirepass &lt;pw&gt;</code>, verify TCP connection is refused (<code>ECONNREFUSED</code>), socket permission is <code>0770</code>, and both <code>ioredis</code> (<code>{ path: SOCK }</code>) and <code>redis-cli -s</code> succeed.</li>
      <li>Implement <code>auditNetworkPosture(cfg)</code> where <code>cfg</code> has shape <code>{ bind, protectedMode, hasStrongAuth, dockerPublish, tlsPort, tlsAuthClients, tlsReplication }</code> (both <code>bad_posture</code> and <code>good_posture</code> test objects are already pre-filled in the starter file). The error codes pushed into <code>issues</code> <strong>must match the expected output verbatim</strong>: <code>wildcard_bind</code> (when <code>bind</code> contains <code>0.0.0.0</code> or <code>:: </code>), <code>protected_mode_off</code> (<code>!protectedMode</code>), <code>weak_or_missing_auth</code> (<code>!hasStrongAuth</code>), <code>docker_publishes_all_interfaces</code> (when <code>dockerPublish</code> is set, not <code>'none'</code>, and does not start with <code>'127.0.0.1:'</code>), <code>tls_missing_mutual_auth</code> (<code>tlsPort &gt; 0 &amp;&amp; !tlsAuthClients</code>), and <code>tls_replication_plaintext</code> (<code>tlsPort &gt; 0 &amp;&amp; !tlsReplication</code>).</li>
    </ul>
  </li>
  <li><strong>Verify your own host's real listener (macOS/Linux):</strong> Inspect your local Redis on port <code>6379</code> (or boot a quick loopback test instance on port <code>19139</code> as shown below and shut it down afterwards) using <code>lsof</code> (macOS) or <code>ss -lntp</code> (Linux), plus <code>redis-cli CONFIG GET bind protected-mode</code>, to confirm Redis is listening only on loopback and never on <code>*</code> / <code>0.0.0.0</code>.</li>
</ol>

<pre><code class="language-bash"># 1. Reproduce unauth exposure, legacy file drop, and AUTH brute-force speed
node chay/rd-lab-10/khoi-dau/02-exposure-auth-buggy.mjs

# 2. Safe CLI authentication pattern (NEVER pass -a &lt;secret&gt; on command line!)
REDISCLI_AUTH="&lt;64-char-hex-from-ACL-GENPASS&gt;" redis-cli PING

# 3. Run your completed Task 2 script
node chay/rd-lab-10/khoi-dau/02-exposure-auth-fixed.mjs

# 4. Verify real listening socket &amp; bind setting on your own machine (replace 6379 with your port)
# macOS:
lsof -nP -iTCP:6379 -sTCP:LISTEN
# Linux:
ss -lntp | grep 6379
# Both OSes (pass REDISCLI_AUTH=... if your local Redis requires auth):
redis-cli -p 6379 CONFIG GET bind protected-mode</code></pre>

<p>Expected output from <code>02-exposure-auth-buggy.mjs</code> (measured on authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2 — your <code>guesses/sec</code> and milliseconds will differ):</p>
<div class="out">=== [BUGGY 1] UNAUTHENTICATED EXPOSURE &amp; CONFIG SET dir VECTOR ===
bind=127.0.0.1 | protected-mode=yes | requirepass="" | enable-protected-configs=no
Unauth read="user=admin" | FLUSHALL=OK | Redis 7+ default CONFIG SET dir: ERR CONFIG SET failed (possibly related to argument 'dir') - can't set protected config
Legacy/misconfigured (enable-protected-configs=yes) file drop: exists=true | containsPayload=true
=== [BUGGY 2] AUTH HAS NO LOCKOUT OR DELAY ===
Unauthenticated PING: NOAUTH Authentication required.
Sample AUTH reply: WRONGPASS invalid username-password pair or user is disabled.
Sent 8000 wrong AUTH guesses in 106.7 ms -&gt; ~74,945 guesses/sec (wrongpass=8000, lockouts=0)</div>

<p>Expected output from your fixed <code>02-exposure-auth-fixed.mjs</code>:</p>
<div class="out">=== [FIXED 1] ACL GENPASS 256 &amp; REDISCLI_AUTH ===
password_hex_len=64 | entropy_bits=256
unauthenticated PING: NOAUTH Authentication required.
redis-cli (via REDISCLI_AUTH) PING: PONG
=== [FIXED 2] UNIX DOMAIN SOCKET (ZERO TCP EXPOSURE) ===
socket_exists=true | socket_perm=0770 | tcp_refused=true
ioredis(unix) GET=ok-via-socket | redis-cli -s PING=PONG
=== [FIXED 3] NETWORK POSTURE AUDIT ===
bad_posture:  safe=false | issues=wildcard_bind,protected_mode_off,weak_or_missing_auth,docker_publishes_all_interfaces,tls_missing_mutual_auth,tls_replication_plaintext
good_posture: safe=true | issues=0</div>

<p><strong>Done when:</strong> Buggy script proves <code>wrongpass=8000, lockouts=0</code> at tens of thousands of guesses/sec; fixed script generates a 64-hex-char 256-bit secret, authenticates via <code>REDISCLI_AUTH</code> returning <code>PONG</code>, verifies <code>socket_perm=0770 | tcp_refused=true</code> on Unix socket, and <code>auditNetworkPosture</code> flags all 6 exact issue codes on <code>bad_posture</code> and <code>0</code> on <code>good_posture</code>; on your own machine, <code>lsof -nP -iTCP:&lt;port&gt; -sTCP:LISTEN</code> (macOS) or <code>ss -lntp | grep &lt;port&gt;</code> (Linux) shows <code>127.0.0.1</code> (never <code>*</code> or <code>0.0.0.0</code>) and <code>redis-cli CONFIG GET bind protected-mode</code> confirms loopback + <code>protected-mode</code> <code>yes</code>.</p>

<h4>Task 3 — Least-privilege ACLs: four roles, selectors, %R~/%W~, ACL LOG, and retiring default</h4>
<p><strong>Why this step:</strong> Setting <code>requirepass</code> only puts a password on <code>default</code>, which keeps <code>+@all ~* &amp;*</code> (<a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Lesson 10.3</a>). Real production Redis splits services into named ACL users starting from zero permissions, evaluated strictly left-to-right. Redis 7.0 adds directional key patterns (<code>%R~</code> read-only, <code>%W~</code> write-only) and <strong>selectors</strong> <code>(&hellip;)</code> so one user can read-write its own namespace while reading a shared config prefix read-only. And <code>ACL LOG</code> turns ACL rollout from guesswork into engineering — it even reveals hidden commands sent automatically by libraries like <code>ioredis</code> (<code>CLIENT SETINFO</code>, <code>CLIENT SETNAME</code>, and readyCheck <code>INFO</code>)!</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-10/khoi-dau/03-acl-buggy.mjs</code> to witness three classic ACL failures: <code>requirepass</code> running <code>FLUSHALL</code>, reversed rule order <code>-@dangerous +@all</code> re-granting <code>FLUSHALL</code>, and active <code>default on nopass</code> letting anonymous clients bypass <code>webapp</code> completely.</li>
  <li>Open <code>chay/rd-lab-10/khoi-dau/03-acl-fixed.mjs</code> and complete <code>TODO 1–3</code>:
    <ul>
      <li>Create four roles with 256-bit <code>ACL GENPASS 256</code> passwords:
        <code>admin</code> (<code>~* &amp;* +@all</code>),
        <code>webapp</code> (<code>~labflow:cache:* ~labflow:sess:* &amp;labflow:events:* +@read +@write +@keyspace -@dangerous</code>),
        <code>worker</code> (<code>~labflow:jobs:* +@read +@write -@dangerous (%R~labflow:config:* +get +mget)</code>), and
        <code>reporter</code> (<code>%R~labflow:metrics:* %W~labflow:audit:* +@read -@dangerous -@slow -@blocking +set</code> — notice <code>+set</code> MUST come <strong>after</strong> <code>-@slow</code> because Redis categorizes <code>SET</code> under <code>@slow</code>!).</li>
      <li>Retire <code>default</code> last: <code>ACL SETUSER default off -@all</code>.</li>
      <li>Read <code>ACL LOG 5</code> as <code>admin</code>, call <code>ACL LOG RESET</code>, persist with <code>ACL SAVE</code>, reload with <code>ACL LOAD</code>, and verify <code>users.acl</code> stores SHA-256 hashes (<code>#&hellip;</code>) with zero plaintext passwords.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash"># 1. Reproduce all 3 classic ACL traps
node chay/rd-lab-10/khoi-dau/03-acl-buggy.mjs

# 2. Run your completed Task 3 script
node chay/rd-lab-10/khoi-dau/03-acl-fixed.mjs</code></pre>

<p>Expected output from <code>03-acl-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] DEFAULT USER WITH REQUIREPASS ONLY ===
ACL WHOAMI=default
ACL LIST[0]=user default on nopass sanitize-payload ~* &amp;* +@all
requirepass user ran CONFIG GET=protected-mode:yes | FLUSHALL=OK  &lt;-- FULL ADMIN!
=== [BUGGY 2] WRONG LEFT-TO-RIGHT ORDER (-@dangerous +@all) ===
bad_order ran FLUSHALL=OK  &lt;-- +@all re-granted dangerous commands!
=== [BUGGY 3] FORGOT TO RETIRE DEFAULT USER ===
webapp GET labflow:admin:token -&gt; NOPERM No permissions to access a key
anonymous (default) GET labflow:admin:token -&gt; "top-secret-token"  &lt;-- BYPASSED ACL!</div>

<p>Expected output from your fixed <code>03-acl-fixed.mjs</code> (note: <code>dangerous_count</code> may vary slightly between Redis 7.4 and 8.2.2; in <code>ACL LOG 5</code>, the exact entry order, the presence of <code>client|setinfo</code> / <code>client|setname</code> lines, and each entry's <code>count</code> depend on your <code>ioredis</code> version, connection handshake options such as <code>enableReadyCheck</code> or <code>connectionName</code>, and the order of checks in the matrix):</p>
<div class="out">=== [FIXED 1] ACL CATEGORIES ===
dangerous_count=75 | includes_flushall=true | includes_config_set=true
=== [FIXED 2] ROLE VERIFICATION MATRIX ===
anon PING: NOAUTH Authentication required.
webapp SET cache: OK
webapp GET jobs (denied): NOPERM No permissions to access a key
webapp FLUSHALL (denied): NOPERM User webapp has no permissions to run the 'flushall' command
worker SET jobs: OK
worker GET config (selector OK): 120
worker SET config (denied): NOPERM No permissions to access a key
reporter GET metrics (%R~ OK): 452
reporter SET metrics (denied): NOPERM No permissions to access a key
reporter SET audit (%W~ OK): OK
reporter GET audit (denied): NOPERM No permissions to access a key
=== [FIXED 3] ACL LOG &amp; PERSISTENCE (ACL SAVE / LOAD) ===
acl_log_entries=5
  user=reporter | reason=key | object=labflow:audit:run1 | count=1
  user=reporter | reason=key | object=labflow:metrics:daily | count=1
  user=reporter | reason=command | object=client|setinfo | count=2
  user=reporter | reason=command | object=client|setname | count=1
  user=worker | reason=key | object=labflow:config:rate_limit | count=1
ACL LOG RESET=OK | ACL SAVE=OK | ACL LOAD=OK
users.acl: default_line="user default off nopass sanitize-payload ~* &amp;* -@all" | hasPlaintext=false | hasSha256Hash=true</div>

<p><strong>Done when:</strong> Anonymous <code>PING</code> returns <code>NOAUTH</code>, every allowed operation returns <code>OK</code>/value while every forbidden key or command returns <code>NOPERM</code>, <code>ACL LOG</code> records at least 1 <code>reason=key</code> entry and at least 1 <code>reason=command</code> entry (exact order and <code>client|setinfo</code>/<code>setname</code> counts may differ by <code>ioredis</code> version), <code>ACL SAVE</code> &amp; <code>ACL LOAD</code> return <code>OK</code>, and <code>users.acl</code> has <code>hasPlaintext=false | hasSha256Hash=true</code> with <code>default off</code>.</p>

<h4>Task 4 — Hardening: ACL vs rename-command, zero-downtime password rotation, file permissions, and Docker Compose audit</h4>
<p><strong>Why this step:</strong> Authentication controls who connects; hardening limits the blast radius after a connection or process is compromised (<a href="/courses/redis/learn?lessonSlug=rd-10-4-lam-cung">Lesson 10.4</a>). Global <code>rename-command</code> is deprecated because it breaks admin tools globally and hides the renamed string in the very config file an attacker reads. Instead, use per-identity ACLs, verify Redis 7+ defaults (<code>enable-debug-command=no</code>, <code>enable-module-command=no</code>), rotate secrets with zero downtime using Redis's multi-password ACL support (<code>&gt;new</code> &rarr; deploy &rarr; <code>&lt;old</code>, matching <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5</a>), lock filesystem permissions (<code>0750</code> data dir so other OS users cannot read plaintext RDB dumps, <code>0640</code> on <code>redis.conf</code>/<code>users.acl</code>), and harden Docker Compose (explicit <code>command:</code> so mounted <code>redis.conf</code> is not ignored, <code>127.0.0.1:6379:6379</code>, non-root <code>user</code>, <code>read_only: true</code>, <code>cap_drop: ["ALL"]</code>, <code>no-new-privileges:true</code>, <code>mem_limit</code> + <code>ulimits.nofile</code>).</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-10/khoi-dau/04-hardening-buggy.mjs</code> to see global <code>rename-command</code> break admin <code>CONFIG GET</code>, world-readable <code>0755</code>/<code>0644</code> modes, and a leaky Compose file.</li>
  <li>Open <code>chay/rd-lab-10/khoi-dau/04-hardening-fixed.mjs</code> and complete <code>TODO 1–4</code>:
    <ul>
      <li>Replace <code>rename-command</code> with per-identity ACLs (<code>admin</code> keeps <code>+@all</code>, <code>webapp</code> gets <code>+@read +@write +ping -@dangerous</code> — remember <code>+ping</code> so healthchecks pass!).</li>
      <li>Perform zero-downtime password rotation for <code>webapp</code>: add <code>&gt;pwV2</code>, verify both <code>pwV1</code> and <code>pwV2</code> return <code>PONG</code> simultaneously, remove <code>&lt;pwV1</code>, call <code>ACL SAVE</code>, and verify <code>pwV1</code> returns <code>WRONGPASS</code> while <code>pwV2</code> keeps returning <code>PONG</code>.</li>
      <li>Lock permissions with <code>fs.chmodSync</code>: <code>0750</code> on the data directory and <code>0640</code> on <code>redis.conf</code> and <code>users.acl</code>.</li>
      <li>Implement <code>auditComposeHardening(yamlText)</code> checking all 7 container hardening controls.</li>
    </ul>
  </li>
  <li><strong>Verify real OS process &amp; file hardening on your own machine (macOS/Linux):</strong> Check the running <code>redis-server</code> process owner with <code>ps</code> (must not be <code>root</code>), and verify real octal modes (<code>0750</code> / <code>0640</code>, no world-read bits) with <code>ls -ld</code> / <code>stat</code> on a local test config/directory. On a Linux VPS with <code>systemd</code> or Docker Compose, also run <code>systemd-analyze security redis-server | tail -3</code> and <code>docker compose config</code>.</li>
</ol>

<pre><code class="language-bash"># 1. Reproduce rename-command breakage and weak perms/Compose
node chay/rd-lab-10/khoi-dau/04-hardening-buggy.mjs

# 2. Run your completed Task 4 script
node chay/rd-lab-10/khoi-dau/04-hardening-fixed.mjs

# 3. Verify real process owner &amp; file permissions on your own host (macOS &amp; Linux)
ps -eo user,pid,args | grep '[r]edis-server'
# Quick permission check on a local test dir/file (confirm no world-read bits: drwxr-x--- / -rw-r-----)
mkdir -p /tmp/lab10-perm-check &amp;&amp; touch /tmp/lab10-perm-check/redis.conf
chmod 0750 /tmp/lab10-perm-check &amp;&amp; chmod 0640 /tmp/lab10-perm-check/redis.conf
ls -ld /tmp/lab10-perm-check /tmp/lab10-perm-check/redis.conf
rm -rf /tmp/lab10-perm-check

# 4. On a Linux VPS with systemd / Docker Compose, also inspect the live service (reference)
# systemd-analyze security redis-server | tail -3
# docker compose config | grep -E "image:|command:|ports:|user:|read_only:"</code></pre>

<p>Expected output from <code>04-hardening-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] GLOBAL rename-command BREAKS ADMIN &amp; MONITORING ===
Admin CONFIG GET failed: ERR unknown command 'config', with args beginning with: 'GET' 'maxmemory' 
Hidden renamed command works if config leaked: maxmemory=0
=== [BUGGY 2] WORLD-READABLE FILE PERMISSIONS ===
data_dir_mode=0755 (world readable!) | redis_conf_mode=0644 (world readable!)
=== [BUGGY 3] VULNERABLE COMPOSE SNIPPET ===
uses_latest=true | has_command=false | exposes_all_ifaces=true</div>

<p>Expected output from your fixed <code>04-hardening-fixed.mjs</code>:</p>
<div class="out">=== [FIXED 1] REDIS 7+ DEFAULTS &amp; PER-IDENTITY ACL ===
enable-debug-command=no | enable-module-command=no
admin CONFIG GET=maxmemory-policy:noeviction | webapp CONFIG GET=NOPERM User webapp has no permissions to run the 'config|get' command
=== [FIXED 2] ZERO-DOWNTIME PASSWORD ROTATION ===
During rollout: old_pw=PONG | new_pw=PONG
After cutover:  old_pw=WRONGPASS | new_pw=PONG | ACL SAVE=OK
=== [FIXED 3] FILESYSTEM PERMISSIONS (0750 / 0640) ===
dir=0750 | redis.conf=0640 | users.acl=0640
=== [FIXED 4] DOCKER COMPOSE HARDENING AUDIT ===
bad_compose:  0/7 passed
good_compose: 7/7 passed</div>

<p><strong>Done when:</strong> <code>admin</code> runs <code>CONFIG GET</code> while <code>webapp</code> gets <code>NOPERM</code>; zero-downtime rotation proves <code>old_pw=PONG | new_pw=PONG</code> during rollout then <code>old_pw=WRONGPASS | new_pw=PONG</code> after cutover; file permissions read <code>dir=0750 | redis.conf=0640 | users.acl=0640</code>; Compose audit scores <code>0/7</code> vs <code>7/7</code>; and on your own host, <code>ps</code> confirms <code>redis-server</code> is not running as <code>root</code> while <code>ls -ld</code> confirms <code>drwxr-x---</code> (<code>0750</code>) and <code>-rw-r-----</code> (<code>0640</code>) with zero world-read bits.</p>

<h4>Task 5 — Connections: three coupled limits, NO-TOUCH diagnostics, 3 AM leak kill, and pool math</h4>
<p><strong>Why this step:</strong> Connection limits live in three places that must agree (<a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">Lesson 10.5</a>): <code>maxclients</code>, the OS file-descriptor cap <code>ulimit -n</code> (which silently lowers <code>maxclients</code> if smaller!), and <code>tcp-backlog</code> / <code>net.core.somaxconn</code>. For pooled apps, set <code>timeout 0</code> (keep healthy idle pool sockets open) and <code>tcp-keepalive 60</code> (detect half-open sockets dropped by load balancers or NAT gateways). During a 3 AM incident, two commands save you: <code>CLIENT NO-EVICT on</code> + <code>CLIENT NO-TOUCH on</code> protect your admin session from eviction and stop your debugging reads from corrupting LRU/LFU eviction metadata; and when revoking a leaking or compromised user, <code>ACL SETUSER u off</code> alone does <strong>not</strong> drop already-open sockets — you must pair it with <code>CLIENT KILL USER u</code>.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-10/khoi-dau/05-connections-buggy.mjs</code> to watch 12 leaky requests push <code>connected_clients</code> from <code>1</code> to <code>13</code> with <code>13</code> nameless clients and see a <code>50 &times; 8 &times; 40 = 16,000</code> pool blow past <code>maxclients=10000</code>.</li>
  <li>Open <code>chay/rd-lab-10/khoi-dau/05-connections-fixed.mjs</code> and complete <code>TODO 1–4</code>:
    <ul>
      <li>Set <code>timeout 0</code> and <code>tcp-keepalive 60</code>, enable <code>CLIENT NO-EVICT ON</code> and <code>CLIENT NO-TOUCH ON</code> on <code>admin</code>, and prove experimentally that <code>OBJECT IDLETIME</code> stays <code>&gt;= 1s</code> after an admin <code>NO-TOUCH</code> read, then resets to <code>0s</code> after a normal <code>labflow-api</code> read.</li>
      <li>Implement <code>groupClientsByIdentity(rawClientList)</code> to group <code>CLIENT LIST</code> by <code>name|user</code> and spot <code>labflow-leaker</code> (6 sockets).</li>
      <li>Run <code>ACL SETUSER leaker off</code>, prove an already-open socket still reads <code>"still-reading"</code>, then run <code>CLIENT KILL USER leaker</code> to sever all 6 sockets immediately.</li>
      <li>Implement <code>planConnectionBudget({ poolPerWorker, extraBlockingPerWorker = 0, workersPerPod, pods, maxclients, osNofile })</code> enforcing all three rules (<code>totalNeeded = (poolPerWorker + extraBlockingPerWorker) * workersPerPod * pods</code> &lt;= <code>70% maxclients</code>, <code>osNofile &gt;= maxclients + 32</code>, alert threshold <code>alertAt = Math.floor(maxclients * 0.5)</code>) and returning the exact fields <code>{ totalNeeded, osOk, capacityOk, alertAt, safe }</code>. The starter script tests two plans: <code>bad_plan</code> (<code>poolPerWorker: 50, extraBlockingPerWorker: 0, workersPerPod: 8, pods: 40, maxclients: 10000, osNofile: 1024</code> &rarr; <code>16000</code>) and <code>good_plan</code> (<code>poolPerWorker: 1, extraBlockingPerWorker: 2, workersPerPod: 4, pods: 6, maxclients: 10000, osNofile: 65535</code> &rarr; <code>(1 + 2) &times; 4 &times; 6 = 72</code>). Remember from <a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Lesson 1.5</a>: Node.js normally needs only 1 shared connection per worker plus dedicated <code>.duplicate()</code> connections for <code>SUBSCRIBE</code> or blocking commands!</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash"># 1. Reproduce nameless connection leak and unchecked pool math
node chay/rd-lab-10/khoi-dau/05-connections-buggy.mjs

# 2. Run your completed Task 5 script
node chay/rd-lab-10/khoi-dau/05-connections-fixed.mjs</code></pre>

<p>Expected output from <code>05-connections-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] CONNECTION LEAK &amp; NAMELESS CLIENTS ===
connected_clients: before=1 -&gt; after_12_requests=13 (monotonic growth!)
CLIENT LIST total=13 | nameless_clients=13 (impossible to trace at 3 AM!)
=== [BUGGY 2] UNCHECKED POOL SIZING MATH ===
pool(50) x workers(8) x pods(40) = 16000 &gt; maxclients(10000) -&gt; ERR max number of clients reached!</div>

<p>Expected output from your fixed <code>05-connections-fixed.mjs</code> (note: <code>OBJECT IDLETIME</code> before/after <code>NO-TOUCH</code> may read <code>1s</code> or <code>2s</code> depending on timer jitter — the invariant is that it does <strong>not</strong> drop to <code>0s</code> until the normal read):</p>
<div class="out">=== [FIXED 1] LIMITS, TIMEOUT &amp; TCP-KEEPALIVE ===
maxclients=10000 | tcp-backlog=511 | timeout=0 | tcp-keepalive=60 | rejected_connections=0
=== [FIXED 2] CLIENT NO-EVICT &amp; CLIENT NO-TOUCH PROOF ===
NO-EVICT=OK | NO-TOUCH=OK
OBJECT IDLETIME: before=1s -&gt; after_admin_NO-TOUCH_GET=1s -&gt; after_normal_api_GET=0s
=== [FIXED 3] 3 AM CLIENT LIST FORENSICS &amp; INSTANT REVOCATION ===
clients_before_kill=9 | pubsub_clients=1
  group labflow-api|user=default: 1
  group labflow-leaker|user=leaker: 6
  group labflow-ops-admin|user=default: 1
  group labflow-sub|user=default: 1
After ACL SETUSER leaker off ONLY -&gt; open socket GET="still-reading" (STILL OPEN!)
After CLIENT KILL USER leaker -&gt; killed=6 | clients_after=3 | socket_error="Connection is closed."
=== [FIXED 4] POOL SIZING &amp; 3-LIMIT BUDGET ===
bad_plan:  total=16000 | osOk=false | capacityOk=false | safe=false
good_plan: total=72 | osOk=true | capacityOk=true | alertAt=5000 | safe=true</div>

<p><strong>Done when:</strong> <code>NO-EVICT=OK | NO-TOUCH=OK</code> with <code>OBJECT IDLETIME</code> unchanged after the admin read and reset to <code>0s</code> after the normal read; <code>CLIENT LIST</code> grouping pinpoints <code>labflow-leaker: 6</code>; <code>ACL SETUSER leaker off</code> alone leaves the socket open while <code>CLIENT KILL USER leaker</code> returns <code>killed=6</code> and drops <code>clients_after=3</code>; and <code>good_plan</code> returns <code>safe=true | alertAt=5000</code>.</p>

<h4>Task 6 (Bug-hunt) — Pre-launch security &amp; ops audit of LabFlow's rollout script</h4>
<p><strong>Why this step:</strong> In real engineering jobs, you rarely configure Redis from a blank slate — you inherit a deployment script or review a teammate's pull request at 2 AM before launch. This task combines all five lessons of Chapter 10 into a single realistic pre-launch audit containing <strong>five silent vulnerabilities</strong>.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Run <code>node chay/rd-lab-10/khoi-dau/06-security-audit.mjs</code> as-is and read all five <code>[FAIL]</code> lines in the starter output (<code>AUDIT RESULT: 0/5 passed</code>).</li>
  <li>Diagnose and fix all five hidden vulnerabilities in the upper half of <code>chay/rd-lab-10/khoi-dau/06-security-audit.mjs</code> (do <strong>not</strong> modify the audit checker at the bottom!). Use each failure's lesson scope as your starting clue — only open Hint 2 or Hint 3 if you get stuck:
    <ul>
      <li><strong>Check 1 &rarr; <a href="/courses/redis/learn?lessonSlug=rd-10-1-cau-hinh">Lesson 10.1</a>:</strong> Configuration persistence across restart and client output-buffer memory cap.</li>
      <li><strong>Check 2 &rarr; <a href="/courses/redis/learn?lessonSlug=rd-10-2-phoi-ra-mang">Lesson 10.2</a> &amp; <a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">10.3</a>:</strong> Authentication entropy strength and anonymous <code>default</code> user access.</li>
      <li><strong>Check 3 &rarr; <a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Lesson 10.3</a> &amp; <a href="/courses/redis/learn?lessonSlug=rd-10-4-lam-cung">10.4</a>:</strong> Least-privilege key patterns and command rule order for <code>webapp</code>.</li>
      <li><strong>Check 4 &rarr; <a href="/courses/redis/learn?lessonSlug=rd-10-4-lam-cung">Lesson 10.4</a>:</strong> Filesystem permissions on data/config files and Docker Compose container hardening.</li>
      <li><strong>Check 5 &rarr; <a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">Lesson 10.5</a>:</strong> Dead-socket detection, admin client naming, and instant revocation of an already-open session.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash"># 1. Run starter audit (starts at 0/5 passed)
node chay/rd-lab-10/khoi-dau/06-security-audit.mjs

# 2. Edit chay/rd-lab-10/khoi-dau/06-security-audit.mjs until all 5 checks pass
node chay/rd-lab-10/khoi-dau/06-security-audit.mjs</code></pre>

<p>Starter output (before your fixes):</p>
<div class="out">[FAIL] Check 1 (10.1 Config drift): maxmemory-clients=0, slowlog=10000
[FAIL] Check 2 (10.2/10.3 Auth &amp; default): anonBlocked=false, strongAdminPw=false
[FAIL] Check 3 (10.3/10.4 Webapp ACL): cacheOk=true, flushBlocked=false, secretBlocked=false
[FAIL] Check 4 (10.4 Hardening): dir=0755, conf=0644, composeOk=false
[FAIL] Check 5 (10.5 Connections): keepalive=0, adminName=(empty), compSevered=false
AUDIT RESULT: 0/5 passed</div>

<p>Target output (after fixing all 5 vulnerabilities):</p>
<div class="out">[PASS] Check 1 (10.1 Config drift): maxmemory-clients=5%, slowlog=5000
[PASS] Check 2 (10.2/10.3 Auth &amp; default): anonBlocked=true, strongAdminPw=true
[PASS] Check 3 (10.3/10.4 Webapp ACL): cacheOk=true, flushBlocked=true, secretBlocked=true
[PASS] Check 4 (10.4 Hardening): dir=0750, conf=0640, composeOk=true
[PASS] Check 5 (10.5 Connections): keepalive=60, adminName=labflow-audit-admin, compSevered=true
AUDIT RESULT: 5/5 passed</div>

<p><strong>Done when:</strong> <code>chay/rd-lab-10/khoi-dau/06-security-audit.mjs</code> prints <code>[PASS]</code> for all 5 checks and ends with <code>AUDIT RESULT: 5/5 passed</code> without editing the checker block.</p>

<h3>⚠️ Common mistakes</h3>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Assuming mounted <code>redis.conf</code> and <code>bind 127.0.0.1</code> protect a Docker container.</strong> Two independent bugs stack silently here: first, the official <code>redis</code> Docker image runs bare <code>redis-server</code> with no arguments, so a mounted <code>redis.conf</code> is completely ignored unless you explicitly add <code>command: ["redis-server", "/usr/local/etc/redis/redis.conf"]</code>; second, <code>ports: ["6379:6379"]</code> publishes port 6379 on <code>0.0.0.0</code> of your VPS host regardless of what <code>bind</code> says inside the container! Always verify what is truly listening on the host (<code>ss -lntp | grep 6379</code>), bind to <code>127.0.0.1:6379:6379</code> (or omit <code>ports:</code> and use an internal Docker network), and confirm <code>INFO server</code> shows your real <code>config_file</code>.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Locking yourself out while retiring <code>default</code>, or breaking <code>ioredis</code> / <code>SET</code> with strict ACLs.</strong> Three real-world ACL traps caught right in this lab: (1) If you are connected as <code>default</code> and run <code>ACL SETUSER default off -@all</code> <em>before</em> authenticating as <code>admin</code>, your very next <code>ACL SAVE</code> immediately fails with <code>NOPERM User default has no permissions to run the 'acl|save' command</code> — always create <code>admin</code>, switch via <code>AUTH admin &lt;pw&gt;</code>, and only then disable <code>default</code> and save! (2) In Redis, <code>SET</code> belongs to <code>@slow</code> and <code>PING</code> belongs to <code>@connection</code> — so subtracting <code>-@slow</code> revokes <code>SET</code> unless you put <code>+set</code> <em>after</em> <code>-@slow</code>, and healthchecks need <code>+ping</code>. (3) By default, <code>ioredis</code> runs <code>INFO</code> (readyCheck), <code>CLIENT SETINFO</code>, and <code>CLIENT SETNAME</code> automatically on connect — for least-privilege ACL users, pass <code>enableReadyCheck: false</code> in <code>new Redis(&hellip;)</code> (and grant <code>+client|setname</code> if you want named connections without noisy <code>ACL LOG</code> entries).</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Running <code>ACL SETUSER u off</code> and thinking a compromised or leaking client is kicked out.</strong> Disabling an ACL user only blocks <em>new</em> connections and re-authentication; any TCP socket that already authenticated keeps running commands until it disconnects or you explicitly sever it! In Task 5 we proved an open <code>leaker</code> socket still ran <code>GET</code> after <code>ACL SETUSER leaker off</code>. Always pair user disablement with <code>CLIENT KILL USER &lt;name&gt;</code> and verify the returned integer matches the count from <code>CLIENT LIST</code>. Also never index multi-key <code>CONFIG GET a b</code> replies by array offset (<code>arr[1]</code>, <code>arr[3]</code>): Redis returns keys in internal hash-table order, not argument order — always map pairs into an object first.</p>
</div>

<ul>
  <li><strong>Passing passwords via <code>redis-cli -a secret</code>:</strong> Symptom — secret appears in <code>ps aux</code> to every OS user and persists in <code>~/.zsh_history</code> / <code>~/.bash_history</code>. Fix — always pass secrets via <code>REDISCLI_AUTH</code> environment variable or a mode-<code>0600</code> file.</li>
  <li><strong>Raising <code>maxclients</code> without raising <code>ulimit -n</code>:</strong> Symptom — <code>redis.conf</code> says <code>maxclients 10000</code>, yet connections fail near ~990. Cause — OS file-descriptor limit (<code>1024</code>) silently caps <code>maxclients</code> at startup. Fix — raise <code>LimitNOFILE=65535</code> (systemd) or <code>ulimits.nofile</code> (Docker Compose) alongside <code>maxclients</code> and <code>net.core.somaxconn</code>.</li>
  <li><strong>Leaving <code>CONFIG SET</code> changes un-persisted:</strong> Symptom — a hotfix made during an incident vanishes months later after a routine VPS reboot. Fix — always follow <code>CONFIG SET</code> with <code>CONFIG REWRITE</code> (checking for <code>OK</code>), commit changes to git, and monitor critical keys via <code>CONFIG GET</code>.</li>
</ul>

<h3>💡 Hints</h3>
<details>
  <summary>Hint 1 — Mental direction for Tasks 1–6</summary>
  <ul>
    <li><strong>Task 1:</strong> Convert every <code>CONFIG GET</code> flat array <code>[k1, v1, k2, v2]</code> into a plain JS object <code>pairsToObj(arr)</code> before diffing or checking — never rely on array index order.</li>
    <li><strong>Task 2:</strong> To remove TCP completely, pass <code>--port 0 --unixsocket &lt;path&gt; --unixsocketperm 770</code>; in <code>ioredis</code>, connect with <code>new Redis({ path: SOCK, password })</code> instead of <code>host</code>/<code>port</code>.</li>
    <li><strong>Task 3:</strong> ACL rules apply left-to-right starting from nothing. Put broad categories first (<code>+@read +@write</code>), subtract dangerous ones (<code>-@dangerous</code>), and place specific overrides (<code>+set</code>, <code>+ping</code>) <em>last</em>. Always create and test <code>admin</code> before turning <code>default off</code>.</li>
    <li><strong>Task 4:</strong> Multi-password rotation takes 3 commands: <code>ACL SETUSER webapp &gt;pwV2</code> &rarr; verify both work &rarr; <code>ACL SETUSER webapp &lt;pwV1</code> + <code>ACL SAVE</code>.</li>
    <li><strong>Task 5 &amp; 6:</strong> Set <code>enableReadyCheck: false</code> on restricted ACL <code>ioredis</code> clients; remember that disabling an ACL user does not close existing sockets; and in Task 6 pay close attention to what happens when you disable <code>default</code> while still connected as <code>default</code>, and whether rewritten files keep their original permissions!</li>
  </ul>
</details>

<details>
  <summary>Hint 2 — Exact Redis commands and API signatures</summary>
  <ul>
    <li><strong>Diff &amp; rewrite (Task 1):</strong> <code>await redis.config('GET', '*')</code>, <code>await redis.config('SET', 'maxmemory', '512mb')</code>, <code>await redis.config('REWRITE')</code>.</li>
    <li><strong>Password &amp; Unix socket (Task 2):</strong> <code>const pw = await redis.acl('GENPASS', 256)</code>; <code>execFileSync('redis-cli', ['-s', SOCK, 'PING'], { env: { ...process.env, REDISCLI_AUTH: pw } })</code>; octal mode check: <code>(fs.statSync(SOCK).mode &amp; 0o777).toString(8).padStart(4, '0')</code>.</li>
    <li><strong>Selector &amp; directional keys (Task 3):</strong> <code>worker</code> gets <code>'(%R~labflow:config:* +get +mget)'</code> as a single string argument to <code>redis.acl('SETUSER', &hellip;)</code>; <code>reporter</code> gets <code>'%R~labflow:metrics:*'</code>, <code>'%W~labflow:audit:*'</code>, <code>'+@read'</code>, <code>'-@dangerous'</code>, <code>'-@slow'</code>, <code>'-@blocking'</code>, <code>'+set'</code>.</li>
    <li><strong>NO-TOUCH &amp; KILL (Task 5):</strong> <code>await admin.call('CLIENT', 'NO-EVICT', 'ON')</code>, <code>await admin.call('CLIENT', 'NO-TOUCH', 'ON')</code>, <code>await admin.object('IDLETIME', 'labflow:hot:room')</code>, <code>await admin.call('CLIENT', 'KILL', 'USER', 'leaker')</code>.</li>
    <li><strong>Task 6 — Exact fix directions for Checks 1–5:</strong>
      <ul>
        <li><em>Check 1:</em> Set <code>maxmemory-clients 5%</code> in <code>redis.conf</code> and call <code>await setup.config('REWRITE')</code> right after <code>CONFIG SET slowlog-log-slower-than 5000</code>.</li>
        <li><em>Check 2:</em> Replace hardcoded passwords with <code>await setup.acl('GENPASS', 256)</code>, switch the setup connection to <code>admin</code> via <code>await setup.auth('admin', adminPw)</code> <em>before</em> running <code>ACL SETUSER default off -@all</code>, then call <code>await setup.acl('SAVE')</code>.</li>
        <li><em>Check 3:</em> Scope <code>webapp</code> to <code>~labflow:cache:* ~labflow:sess:*</code> and place <code>-@dangerous</code> <strong>after</strong> <code>+@read +@write +@keyspace</code> (left-to-right rule order!).</li>
        <li><em>Check 4:</em> Lock permissions with <code>fs.chmodSync</code> to <code>0750</code> (data dir) and <code>0640</code> (<code>redis.conf</code>, <code>users.acl</code> — re-apply <code>0640</code> after <code>CONFIG REWRITE</code>/<code>ACL SAVE</code>), and harden <code>composeYaml</code> (<code>command: ["redis-server", "/usr/local/etc/redis/redis.conf"]</code>, <code>127.0.0.1:6379:6379</code>, <code>read_only: true</code>, <code>cap_drop: ["ALL"]</code>, non-root <code>user</code>).</li>
        <li><em>Check 5:</em> Set <code>tcp-keepalive 60</code> in <code>redis.conf</code>, add <code>connectionName: 'labflow-audit-admin'</code> to <code>admin</code>, and call <code>await admin.call('CLIENT', 'KILL', 'USER', 'compromised_svc')</code> right after <code>ACL SETUSER compromised_svc off</code>.</li>
      </ul>
    </li>
  </ul>
</details>

<details>
  <summary>Hint 3 — Key helper implementations (near-solution)</summary>
  <pre><code class="language-javascript">// Task 1: compare live CONFIG GET '*' against a clean default server
function diffAgainstDefault(liveObj, defaultObj, ignoreKeys = ['port', 'dir', 'pidfile', 'logfile']) {
  const skip = new Set(ignoreKeys);
  return Object.keys(liveObj).sort()
    .filter((k) =&gt; !skip.has(k) &amp;&amp; liveObj[k] !== defaultObj[k])
    .map((key) =&gt; ({ key, defVal: defaultObj[key] ?? '', liveVal: liveObj[key] }));
}

// Task 5: parse CLIENT LIST lines and group by name|user
function groupClientsByIdentity(rawClientList) {
  const counts = {};
  for (const line of rawClientList.trim().split('&#92;n')) {
    if (!line.trim()) continue;
    const f = {};
    for (const tok of line.split(' ')) {
      const i = tok.indexOf('=');
      if (i &gt; 0) f[tok.slice(0, i)] = tok.slice(i + 1);
    }
    const key = &#96;&#36;{f.name || '(unnamed)'}|user=&#36;{f.user || 'unknown'}&#96;;
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

// Task 5: 3-limit connection budget check
function planConnectionBudget({ poolPerWorker, extraBlockingPerWorker = 0, workersPerPod, pods, maxclients, osNofile }) {
  const totalNeeded = (poolPerWorker + extraBlockingPerWorker) * workersPerPod * pods;
  const osOk = osNofile &gt;= maxclients + 32;
  const capacityOk = totalNeeded &lt;= Math.floor(maxclients * 0.7);
  return { totalNeeded, osOk, capacityOk, alertAt: Math.floor(maxclients * 0.5), safe: osOk &amp;&amp; capacityOk };
}

// Task 6: key ordering fixes (avoid self-lockout, keep 0640 after rewrite/save, kill active sockets)
await setup.config('REWRITE');
await setup.acl('SETUSER', 'admin', 'on', &#96;&gt;&#36;{adminPw}&#96;, '~*', '&amp;*', '+@all');
await setup.auth('admin', adminPw);
await setup.acl('SETUSER', 'webapp', 'on', &#96;&gt;&#36;{webPw}&#96;, '~labflow:cache:*', '~labflow:sess:*', '+@read', '+@write', '+@keyspace', '-@dangerous');
await setup.acl('SETUSER', 'default', 'off', '-@all');
await setup.acl('SAVE');
fs.chmodSync(CONF, 0o640);
fs.chmodSync(ACL_FILE, 0o640);
// ... later after ACL SETUSER compromised_svc off:
await admin.call('CLIENT', 'KILL', 'USER', 'compromised_svc');</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-verify</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1 — Config precedence, minimal <code>redis.conf</code>, live diff, <code>CONFIG REWRITE</code> &amp; drift check</td><td>1.5</td><td><code>01-config-drift-fixed.mjs</code> prints <code>CONFIG REWRITE=OK</code> and <code>7/7 matched | mismatches=0</code> after restart.</td></tr>
    <tr><td>Task 2 — Exposure demo, <code>ACL GENPASS 256</code>, <code>REDISCLI_AUTH</code>, Unix socket (<code>port 0</code>, <code>0770</code>), network audit</td><td>1.5</td><td><code>02-exposure-auth-fixed.mjs</code> prints <code>entropy_bits=256</code>, <code>socket_perm=0770 | tcp_refused=true</code>, and <code>good_posture: safe=true</code>.</td></tr>
    <tr><td>Task 3 — 4 least-privilege ACL roles (with selector + <code>%R~</code>/<code>%W~</code>), retired <code>default</code>, <code>ACL LOG</code>, hashed <code>users.acl</code></td><td>2</td><td><code>03-acl-fixed.mjs</code> passes every allowed/denied check, logs denials in <code>ACL LOG</code>, and saves <code>hasPlaintext=false | hasSha256Hash=true</code>.</td></tr>
    <tr><td>Task 4 — ACL over <code>rename-command</code>, zero-downtime password rotation, <code>0750</code>/<code>0640</code> perms, 7-point Compose audit</td><td>1.5</td><td><code>04-hardening-fixed.mjs</code> proves dual-password overlap then cutover (<code>WRONGPASS</code>/<code>PONG</code>), <code>0750</code>/<code>0640</code> modes, and <code>7/7 passed</code>.</td></tr>
    <tr><td>Task 5 — Limits, <code>NO-EVICT</code>/<code>NO-TOUCH</code> proof, <code>CLIENT LIST</code> grouping, <code>CLIENT KILL USER</code>, pool sizing math</td><td>1.5</td><td><code>05-connections-fixed.mjs</code> keeps <code>OBJECT IDLETIME</code> intact on <code>NO-TOUCH</code>, kills <code>6</code> leaked sockets, and passes <code>good_plan: safe=true</code>.</td></tr>
    <tr><td>Task 6 — Pre-launch 5-bug security &amp; ops audit</td><td>2</td><td><code>06-security-audit.mjs</code> climbs from <code>0/5 passed</code> to <code>AUDIT RESULT: 5/5 passed</code> without modifying the checker.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 6 tasks verified on real Redis + Node.js with zero leftover processes or temporary files.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details>
  <summary>Open only after you finish</summary>
  <p>Full runnable solutions live in <code>chay/rd-lab-10/giai/01-config-drift-fixed.mjs</code> through <code>06-security-audit-fixed.mjs</code> (run all 12 starter + solution scripts at once via <code>node chay/rd-lab-10/giai/run-all.mjs</code>). Below are the key solution blocks for Tasks 3, 4, and 6 alongside their verified real outputs and design rationale.</p>

  <p><strong>1. Least-privilege ACLs + selector + <code>%R~</code>/<code>%W~</code> + <code>ACL LOG</code> (from <code>giai/03-acl-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// Always create admin BEFORE disabling default!
await bootstrap.acl('SETUSER', 'admin', 'on', &#96;&gt;&#36;{adminPw}&#96;, '~*', '&amp;*', '+@all');
await bootstrap.acl(
  'SETUSER', 'webapp', 'on', &#96;&gt;&#36;{webPw}&#96;,
  '~labflow:cache:*', '~labflow:sess:*', '&amp;labflow:events:*',
  '+@read', '+@write', '+@keyspace', '-@dangerous'
);
await bootstrap.acl(
  'SETUSER', 'worker', 'on', &#96;&gt;&#36;{workerPw}&#96;,
  '~labflow:jobs:*', '+@read', '+@write', '-@dangerous',
  '(%R~labflow:config:* +get +mget)'
);
// Left-to-right rule: SET is in @slow, so +set MUST appear after -@slow
await bootstrap.acl(
  'SETUSER', 'reporter', 'on', &#96;&gt;&#36;{reportPw}&#96;,
  '%R~labflow:metrics:*', '%W~labflow:audit:*',
  '+@read', '-@dangerous', '-@slow', '-@blocking', '+set'
);
await bootstrap.acl('SETUSER', 'default', 'off', '-@all');</code></pre>

  <p><strong>2. Zero-downtime rotation &amp; 7-point Docker Compose audit (from <code>giai/04-hardening-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// Step 1: add new password while old password stays valid (rolling deploy window)
await admin.acl('SETUSER', 'webapp', &#96;&gt;&#36;{pwV2}&#96;);
// ... deploy Express pods with pwV2; both old &amp; new pods connect cleanly ...
// Step 2: revoke old password and persist hashed users.acl
await admin.acl('SETUSER', 'webapp', &#96;&lt;&#36;{pwV1}&#96;);
await admin.acl('SAVE');

// Hardened Docker Compose check (Lesson 10.4)
function auditComposeHardening(yamlText) {
  const hasPorts = /ports&#92;s*:/i.test(yamlText);
  const hasWildcardPort = /["']&#92;s*6379:6379&#92;s*["']|-&#92;s*6379:6379/.test(yamlText);
  const checks = {
    pinnedImage: /image:&#92;s*redis:[0-9]+/.test(yamlText) &amp;&amp; !/image:&#92;s*redis:latest/.test(yamlText),
    passesConfigCommand: /command:&#92;s*&#92;[.*"redis-server".*redis&#92;.conf.*&#92;]/.test(yamlText),
    nonRootUser: /user:&#92;s*["']?(?!0&#92;b|root&#92;b)&#92;d+:&#92;d+/.test(yamlText),
    readOnlyFs: /read_only:&#92;s*true/.test(yamlText),
    dropCapsNoNewPriv: /cap_drop:.*ALL/s.test(yamlText) &amp;&amp; /no-new-privileges:true/.test(yamlText),
    safePorts: !hasPorts || (!hasWildcardPort &amp;&amp; /127&#92;.0&#92;.0&#92;.1:6379:6379/.test(yamlText)),
    resourceLimits: /mem_limit:&#92;s*&#92;S+/.test(yamlText) &amp;&amp; /nofile:/.test(yamlText),
  };
  return { passed: Object.values(checks).filter(Boolean).length, total: 7, checks };
}</code></pre>

  <p><strong>3. Complete pre-launch audit fix (from <code>giai/06-security-audit-fixed.mjs</code>):</strong></p>
  <table>
    <thead>
      <tr><th>Check</th><th>Lesson</th><th>Hidden vulnerability</th><th>Exact fix</th></tr>
    </thead>
    <tbody>
      <tr><td>Check 1</td><td>10.1</td><td><code>maxmemory-clients 0</code> and <code>CONFIG SET slowlog-log-slower-than 5000</code> lost after restart.</td><td>Set <code>maxmemory-clients 5%</code> in <code>redis.conf</code> and run <code>CONFIG REWRITE</code> right after <code>CONFIG SET</code>.</td></tr>
      <tr><td>Check 2</td><td>10.2 / 10.3</td><td>Weak hardcoded passwords and <code>default on nopass</code> still enabled.</td><td>Generate 256-bit secrets with <code>ACL GENPASS 256</code>, switch session via <code>await setup.auth('admin', adminPw)</code>, then disable <code>default off -@all</code> and run <code>ACL SAVE</code>.</td></tr>
      <tr><td>Check 3</td><td>10.3 / 10.4</td><td><code>webapp</code> had <code>~*</code> and reversed order <code>-@dangerous +@all</code>.</td><td>Scope to <code>~labflow:cache:* ~labflow:sess:*</code> and place <code>-@dangerous</code> after <code>+@read +@write +@keyspace</code>.</td></tr>
      <tr><td>Check 4</td><td>10.4</td><td>World-readable <code>0755</code>/<code>0644</code> perms and unhardened Compose snippet.</td><td><code>chmodSync</code> <code>0750</code>/<code>0640</code> (re-apply <code>0640</code> after rewrite/save) and add explicit <code>command:</code>, <code>127.0.0.1:6379:6379</code>, <code>read_only: true</code>, <code>cap_drop: ["ALL"]</code>, non-root <code>user</code>.</td></tr>
      <tr><td>Check 5</td><td>10.5</td><td><code>tcp-keepalive 0</code>, nameless admin client, and open <code>compromised_svc</code> socket still alive after <code>ACL off</code>.</td><td>Set <code>tcp-keepalive 60</code>, set <code>connectionName: 'labflow-audit-admin'</code>, and call <code>CLIENT KILL USER compromised_svc</code> right after <code>ACL SETUSER off</code>.</td></tr>
    </tbody>
  </table>
  <pre><code class="language-javascript">// Fix 1: persist slowlog change via CONFIG REWRITE (and put maxmemory-clients 5% + tcp-keepalive 60 in redis.conf)
await setup.config('SET', 'slowlog-log-slower-than', '5000');
await setup.config('REWRITE');

// Fix 2: generate 256-bit secrets &amp; authenticate as admin BEFORE disabling default!
const adminPw = await setup.acl('GENPASS', 256);
const webPw = await setup.acl('GENPASS', 256);
const compPw = await setup.acl('GENPASS', 256);
await setup.acl('SETUSER', 'admin', 'on', &#96;&gt;&#36;{adminPw}&#96;, '~*', '&amp;*', '+@all');
await setup.auth('admin', adminPw);

// Fix 3: least-privilege webapp with -@dangerous AFTER +@read +@write
await setup.acl(
  'SETUSER', 'webapp', 'on', &#96;&gt;&#36;{webPw}&#96;,
  '~labflow:cache:*', '~labflow:sess:*',
  '+@read', '+@write', '+@keyspace', '-@dangerous'
);
await setup.acl('SETUSER', 'compromised_svc', 'on', &#96;&gt;&#36;{compPw}&#96;, '~labflow:*', '+@read', '+@write', '+ping', '+client|setname', '-@dangerous');
await setup.acl('SETUSER', 'default', 'off', '-@all');
await setup.acl('SAVE');
// Fix 4: re-enforce 0640 after CONFIG REWRITE / ACL SAVE
fs.chmodSync(CONF, 0o640);
fs.chmodSync(ACL_FILE, 0o640);

// Fix 5: named admin client + instant revocation (ACL off + CLIENT KILL USER)
await admin.acl('SETUSER', 'compromised_svc', 'off');
await admin.call('CLIENT', 'KILL', 'USER', 'compromised_svc');</code></pre>

  <p>Verified output from <code>giai/06-security-audit-fixed.mjs</code>:</p>
  <div class="out">[PASS] Check 1 (10.1 Config drift): maxmemory-clients=5%, slowlog=5000
[PASS] Check 2 (10.2/10.3 Auth &amp; default): anonBlocked=true, strongAdminPw=true
[PASS] Check 3 (10.3/10.4 Webapp ACL): cacheOk=true, flushBlocked=true, secretBlocked=true
[PASS] Check 4 (10.4 Hardening): dir=0750, conf=0640, composeOk=true
[PASS] Check 5 (10.5 Connections): keepalive=60, adminName=labflow-audit-admin, compSevered=true
AUDIT RESULT: 5/5 passed</div>

  <p><strong>Why every decision matters:</strong> (1) Switching to <code>AUTH admin</code> before <code>ACL SETUSER default off -@all</code> prevents self-lockout on the subsequent <code>ACL SAVE</code>; (2) Re-applying <code>chmod 0640</code> guarantees rewritten files never fall back to world-readable umask defaults; (3) Keeping <code>enableReadyCheck: false</code> on restricted ACL clients avoids noisy <code>INFO</code> permission failures in <code>ACL LOG</code>; and (4) Combining <code>ACL SETUSER off</code> with <code>CLIENT KILL USER</code> closes the revocation window from "whenever the attacker disconnects" down to milliseconds.</p>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Mutual TLS (mTLS) on a separate port (Lesson 10.2):</strong> Generate a local self-signed CA plus server and client certificates with <code>openssl</code> (on your own machine), start Redis with <code>--port 0 --tls-port 6380 --tls-cert-file &hellip; --tls-key-file &hellip; --tls-ca-cert-file &hellip; --tls-auth-clients yes</code>, and verify that a client without a CA-signed certificate is rejected at the TLS handshake while a valid client cert gets <code>PONG</code>. <strong>Done when:</strong> <code>redis-cli --tls --cacert ca.crt -p 6380 PING</code> (no client cert) fails, while passing <code>--cert client.crt --key client.key</code> returns <code>PONG</code>.</li>
  <li><strong>Read-only monitoring user with subcommand-level ACLs (Lesson 10.3):</strong> Create a <code>prometheus_exporter</code> ACL user allowed to run <code>+ping</code>, <code>+info</code>, <code>+config|get</code>, <code>+slowlog|get</code>, and <code>+latency|latest</code> while blocked from <code>config|set</code>, <code>get</code>, and <code>keys</code>. <strong>Done when:</strong> <code>CONFIG GET maxmemory</code> succeeds, <code>CONFIG SET maxmemory 1gb</code> returns <code>NOPERM</code>, and <code>GET labflow:cache:rooms</code> returns <code>NOPERM</code>.</li>
  <li><strong>Automated 3 AM connection-leak watchdog (Lesson 10.5):</strong> Write a Node.js watchdog script that polls <code>INFO clients</code> and <code>CLIENT LIST</code> every 5 seconds on a test server; if <code>connected_clients &gt; 0.5 * maxclients</code> (or any non-pubsub client has <code>idle &gt; 60</code> and count &gt; 5), it prints the top offending <code>name|user|addr</code> group and optionally runs <code>CLIENT KILL MAXAGE 60 TYPE normal SKIPME yes</code> (Redis 7.4+). <strong>Done when:</strong> Spawning 10 idle test sockets triggers the alert and auto-kills only idle normal sockets while leaving the watchdog and Pub/Sub subscribers untouched.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where this maps on the job:</strong> Everything in this lab corresponds directly to production readiness checklists, SOC2/security audits, Docker Compose hardening PRs, secret-rotation runbooks, and on-call incident response for Express/Spring Boot backends talking to Redis on VPS or Kubernetes.</p>
<ol>
  <li><strong>Interview Q1: "We put <code>bind 127.0.0.1</code> in <code>redis.conf</code> and mounted it into our Redis Docker container with <code>-p 6379:6379</code>, plus set <code>requirepass</code>. Are we safe?"</strong><br><em>Model answer:</em> No — three separate gaps exist. First, the official Redis Docker image ignores a mounted <code>redis.conf</code> unless passed explicitly in <code>command: ["redis-server", "/path/redis.conf"]</code>. Second, <code>-p 6379:6379</code> publishes port 6379 on <code>0.0.0.0</code> of the host (it should be <code>127.0.0.1:6379:6379</code> or removed entirely in favor of an internal Docker network). Third, <code>requirepass</code> only puts a password on <code>default</code>, which keeps <code>+@all ~* &amp;*</code> — we should create least-privilege ACL users per service, retire <code>default</code>, and verify with <code>ss -lntp</code> and <code>INFO server</code>.</li>
  <li><strong>Interview Q2: "How do you rotate a leaked Redis password for our Node.js API without downtime, and make sure the attacker's open connection stops working immediately?"</strong><br><em>Model answer:</em> Redis ACLs allow multiple passwords per user. First, generate a 256-bit secret with <code>ACL GENPASS 256</code> and add it via <code>ACL SETUSER webapp &gt;newPw</code> so both old and new passwords work during rolling deploy. Once all app instances are on <code>newPw</code>, remove the leaked one with <code>ACL SETUSER webapp &lt;oldPw</code> and run <code>ACL SAVE</code>. To sever any socket that already authenticated with the leaked password, immediately follow with <code>CLIENT KILL USER webapp</code> (or <code>CLIENT KILL ID &lt;id&gt;</code> for the suspect IP from <code>CLIENT LIST</code>), since revoking an ACL password or turning a user <code>off</code> does not automatically disconnect already-open sockets.</li>
  <li><strong>Interview Q3: "<code>connected_clients</code> keeps climbing overnight even when traffic drops, and suddenly new requests fail with <code>max number of clients reached</code> even though <code>redis.conf</code> says <code>maxclients 10000</code>. How do you diagnose it?"</strong><br><em>Model answer:</em> Two separate checks. First, check <code>INFO clients</code> and the startup log against <code>ulimit -n</code> — if the OS file-descriptor cap is <code>1024</code>, Redis silently lowered <code>maxclients</code> to ~990. Second, a monotonic climb that never drops overnight is a client-side connection leak (for example calling <code>new Redis()</code> or <code>duplicate()</code> inside a request handler without closing it). Run <code>CLIENT LIST</code>, group by <code>name</code>, <code>user</code>, and <code>addr</code>, and look for thousands of sockets with high <code>age</code> and high <code>idle</code>; kill the offending batch with <code>CLIENT KILL</code>, enforce named shared clients (one connection per Node worker plus dedicated blocking/sub duplicates), and alert when <code>connected_clients</code> crosses 50% of <code>maxclients</code>.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Config drift</span><span class="v">Divergence between live runtime settings changed via <code>CONFIG SET</code> and the on-disk <code>redis.conf</code>; closed by <code>CONFIG REWRITE</code>.</span></div>
  <div class="kv"><span class="k">ACL GENPASS 256</span><span class="v">Generates a 64-character hex secret (256 bits of entropy) impervious to Redis's tens-of-thousands/sec unthrottled <code>AUTH</code> brute-forcing.</span></div>
  <div class="kv"><span class="k">Unix domain socket</span><span class="v">Local filesystem socket (<code>port 0</code>, <code>unixsocketperm 770</code>) that removes TCP exposure completely and lowers same-host latency.</span></div>
  <div class="kv"><span class="k">ACL Selector</span><span class="v">Redis 7.0 parenthesized rule group <code>(%R~prefix:* +get)</code> granting a second independent permission set on the same user.</span></div>
  <div class="kv"><span class="k">ACL LOG</span><span class="v">Ring buffer recording every denied command/key with username, reason, object, and client info — essential for rolling out strict ACLs.</span></div>
  <div class="kv"><span class="k">CLIENT NO-TOUCH / NO-EVICT</span><span class="v">Admin connection flags that prevent debugging reads from altering LRU/LFU metadata and protect the admin socket from buffer eviction.</span></div>
  <div class="kv"><span class="k">Three coupled limits</span><span class="v"><code>ulimit -n</code> (OS file descriptors), <code>maxclients</code>, and <code>tcp-backlog</code>/<code>somaxconn</code> — all three must rise together or the lowest wins silently.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Stop config drift at the source:</strong> track <code>redis.conf</code> in git, verify the live loaded file with <code>INFO server</code>, follow every emergency <code>CONFIG SET</code> with <code>CONFIG REWRITE</code>, and diff against a clean default server when auditing inherited hosts.</li>
  <li><strong>Defense in depth beats any single line:</strong> keep Redis unreachable from the public Internet (loopback, private network, or <code>port 0</code> Unix socket), authenticate with 256-bit <code>ACL GENPASS</code> secrets via <code>REDISCLI_AUTH</code>, and verify with <code>ss -lntp</code> rather than trusting config files.</li>
  <li><strong>Scope every identity and retire <code>default</code>:</strong> split services into least-privilege ACL users with left-to-right rules, directional key patterns (<code>%R~</code>/<code>%W~</code>), and selectors; use <code>ACL LOG</code> to verify; and switch to <code>admin</code> before disabling <code>default</code> and calling <code>ACL SAVE</code>.</li>
  <li><strong>Harden the process &amp; container, and rotate cheaply:</strong> replace global <code>rename-command</code> with ACLs, rotate credentials with zero downtime (<code>&gt;new</code> &rarr; <code>&lt;old</code>), lock perms to <code>0750</code>/<code>0640</code>, and pass <code>redis.conf</code> explicitly in hardened Docker Compose.</li>
  <li><strong>Treat connections as budgeted resources:</strong> align <code>ulimit -n</code>/<code>maxclients</code>/<code>somaxconn</code>, set <code>timeout 0</code> + <code>tcp-keepalive 60</code>, name every client, protect admin debugging with <code>NO-EVICT</code>/<code>NO-TOUCH</code>, and always pair <code>ACL SETUSER off</code> with <code>CLIENT KILL USER</code>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official Redis Commands Reference</span><span class="lc-sub">Full syntax and flags for CONFIG GET/SET/REWRITE, ACL SETUSER/LOG/SAVE/GENPASS, and CLIENT LIST/KILL/NO-TOUCH/NO-EVICT.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">ioredis Documentation</span><span class="lc-sub">Connection options for ACL username/password, Unix domain socket path, connectionName, duplicate(), and enableReadyCheck.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation</span><span class="lc-sub">Reference for node:fs permissions (chmodSync/statSync), node:net raw TCP sockets, and child_process environment passing.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Lab thực hành · Cấu hình, Bảo mật, ACL &amp; Kết nối</span>
<h2>Làm cứng Redis cho LabFlow trước giờ lên sóng: chống trôi cấu hình, khoá mạng, ACL ít quyền nhất và chẩn đoán kết nối</h2>
<p class="lead">Tự tay chạy sáu bài diễn tập vận hành và bảo mật trên Redis thật cùng <code>ioredis</code>: chặn trôi dạt cấu hình bằng <code>CONFIG REWRITE</code>, bịt kín đường chiếm quyền mạng và gỡ bỏ hẳn TCP bằng Unix domain socket, thiết kế bốn vai trò ACL ít quyền nhất kèm selector và <code>ACL LOG</code>, thay <code>rename-command</code> bằng xoay vòng mật khẩu không downtime cùng Docker Compose đã làm cứng, săn rò kết nối lúc 3 giờ sáng bằng <code>CLIENT LIST</code> / <code>NO-TOUCH</code> / <code>KILL</code>, rồi kiểm toán và vá năm lỗ hổng ẩn trước khi go-live.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp trực tiếp từ <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a> tới <a href="/courses/redis/learn?lessonSlug=rd-lab-9">Lab 9</a>, nhóm bạn chỉ còn vài ngày nữa là đưa <strong>LabFlow</strong> (nền tảng đặt phòng lab, thu dữ liệu IoT, chạy việc nền và bảng điều khiển phân tích của đồ án SWP391) lên sóng trên một VPS 6 GB RAM sau Cloudflare và nginx qua Docker Compose — đúng cùng hạ tầng đang vận hành <code>cuongthai.com</code>. Chính môi trường production đó từng cho một bài học tương tự (không phải sự cố Redis) về "bán kính thiệt hại" (blast radius) của khoá dùng chung: ngày 10/10/2026, chạy test ở máy cá nhân với khoá thật đã làm rác test lọt lên bucket R2 production (phải dọn tay 98 tệp) và gửi email báo cáo thật ra ngoài tới địa chỉ giả. Trước giờ LabFlow mở cửa, tech lead soát bảo mật và vận hành Redis rồi mở sáu ticket chặn phát hành (blocker):</p>
<ul>
  <li><strong>Trôi dạt cấu hình âm thầm &amp; tệp cấu hình bị ghi đè:</strong> Ai đó thêm cờ <code>--maxmemory 64mb</code> vào lệnh khởi chạy container (âm thầm ghi đè <code>256mb</code> trong <code>redis.conf</code>), rồi chữa cháy <code>slowlog-log-slower-than</code> và <code>maxmemory-clients</code> bằng <code>CONFIG SET</code> mà quên <code>CONFIG REWRITE</code> — khiến mọi thứ tụt về như cũ sau lần khởi động lại (<a href="/courses/redis/learn?lessonSlug=rd-10-1-cau-hinh">Bài 10.1</a>).</li>
  <li><strong>Phơi cổng ra mạng &amp; mật khẩu yếu:</strong> Một cờ gỡ lỗi để Redis mở không cần xác thực mạnh; máy quét tự động ngoài Internet có thể quét sạch dữ liệu bằng <code>FLUSHALL</code>, lợi dụng cấu hình cũ <code>CONFIG SET dir</code> / <code>dbfilename</code>, hoặc dò cạn (brute-force) mật khẩu tự nghĩ ra ở tốc độ hàng chục nghìn lượt <code>AUTH</code> mỗi giây (<a href="/courses/redis/learn?lessonSlug=rd-10-2-phoi-ra-mang">Bài 10.2</a>).</li>
  <li><strong>Dùng chung tài khoản toàn quyền:</strong> Mọi dịch vụ của LabFlow (API Express, worker xử lý việc nền, bảng báo cáo BI) đều dùng chung người dùng <code>default</code> với <code>+@all ~* &amp;*</code> — chỉ một tệp <code>.env</code> rò rỉ hay lỗi SSRF là mất sạch mọi không gian khoá và dính ngay <code>FLUSHALL</code> hoặc <code>CONFIG</code> (<a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Bài 10.3</a>).</li>
  <li><strong>Làm cứng kiểu cũ &amp; container hở:</strong> Repo vận hành vẫn dùng <code>rename-command</code> toàn cục (làm hỏng luôn công cụ của admin), để <code>redis.conf</code> quyền <code>0644</code> (ai trên máy cũng đọc được mật khẩu), gắn <code>redis.conf</code> vào Docker nhưng quên truyền vào <code>command:</code>, và công bố <code>6379:6379</code> ra toàn bộ <code>0.0.0.0</code> (<a href="/courses/redis/learn?lessonSlug=rd-10-4-lam-cung">Bài 10.4</a>).</li>
  <li><strong>Rò kết nối 3 giờ sáng &amp; tràn cỡ gáo:</strong> Một route bị lỗi tạo hẳn một client <code>ioredis</code> mới cho mỗi request mà không đóng và để trống <code>name=</code>, khiến <code>connected_clients</code> tăng đơn điệu tới trần <code>maxclients</code>; trong khi cấu hình bể kết nối (connection pool) chép về lại nhân ra tới <code>16.000</code> kết nối trên trần <code>10.000</code> của Redis và trần <code>1.024</code> mô tả tệp (file descriptor) của hệ điều hành (<a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">Bài 10.5</a>).</li>
  <li><strong>Kiểm toán script triển khai trước giờ lên sóng:</strong> Năm lỗi bảo mật và vận hành tinh vi đang ẩn trong script triển khai của LabFlow — không lỗi nào văng ngoại lệ lúc khởi động, cả năm đều chỉ cắn khi có tải hoặc có kẻ tấn công.</li>
</ul>

<div class="note-ct">
  <p><strong>Liên tưởng đời thường cho Chương 10:</strong> Hãy hình dung Redis như một <strong>phòng két dữ liệu nội bộ đặt trong toà nhà công ty</strong>. Nó được thiết kế với giả định bảo vệ đã chặn người lạ từ cổng ngoài (mạng riêng và tường lửa) — nên nếu bạn lỡ mở cửa sổ tầng trệt ra mặt phố (<code>ports: ["6379:6379"]</code> trên VPS có IP công cộng), kẻ trộm không chỉ nhìn trộm sổ sách: hắn có thể ném tệp của hắn vào phòng (<code>CONFIG SET dir</code> + <code>SAVE</code> trên máy chưa làm cứng), tráo cả phòng két bằng đồ của hắn (<code>REPLICAOF</code>), hoặc đốt sạch phòng (<code>FLUSHALL</code>). <strong>ACL (Access Control List — danh sách kiểm soát truy cập)</strong> giống như <strong>thẻ từ phân tầng</strong>: lễ tân web chỉ mở tủ <code>labflow:cache:*</code> và <code>labflow:sess:*</code>; nhân viên kho worker chỉ mở kho <code>labflow:jobs:*</code> kèm tủ kính chỉ-đọc bảng nội quy <code>(%R~labflow:config:*)</code>; kế toán chỉ xem báo cáo (<code>%R~</code>) và ghi sổ kiểm toán (<code>%W~</code>); còn chiếc chìa khoá tổng (<code>default</code>) phải khoá két hoặc huỷ bỏ. Cuối cùng, <strong>ba giới hạn kết nối</strong> giống như <strong>bãi giữ xe ba lớp cổng</strong>: <code>ulimit -n</code> là diện tích thật của bãi, <code>maxclients</code> là số vé phát ra, còn <code>tcp-backlog/somaxconn</code> là làn chờ trước thanh chắn — bãi chỉ chứa 1.024 xe thì in 10.000 vé cũng vô ích.</p>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Mạng &amp; Socket</span><span class="lz-v">Không bao giờ phơi 6379 ra Internet: gắn <code>127.0.0.1</code> / IP riêng + tường lửa, Docker <code>127.0.0.1:6379:6379</code> (hoặc mạng Docker nội bộ), hay gỡ hẳn TCP bằng Unix domain socket (<code>port 0</code>, <code>unixsocketperm 770</code>) / TLS hai chiều</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Xác thực &amp; ACL ít quyền nhất</span><span class="lz-v">Mật khẩu 256-bit từ <code>ACL GENPASS 256</code>, tách danh tính riêng (<code>admin</code>, <code>webapp</code>, <code>worker</code> + selector, <code>reporter</code> + <code>%R~</code>/<code>%W~</code>), cho <code>default off -@all</code> nghỉ hưu, soi lỗi bằng <code>ACL LOG</code>, lưu dạng băm trong <code>users.acl</code></span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Tiến trình, Tệp &amp; Container</span><span class="lz-v">Thay <code>rename-command</code> bằng ACL; chạy không phải root (<code>user: "999:1000"</code>), <code>read_only: true</code>, <code>cap_drop: ["ALL"]</code>, <code>no-new-privileges:true</code>, truyền rõ <code>redis.conf</code> trong <code>command:</code>, khoá quyền <code>0750</code>/<code>0640</code></span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Cấu hình &amp; Vận hành kết nối</span><span class="lz-v">Quản lý <code>redis.conf</code> trong git + luôn gọi <code>CONFIG REWRITE</code> sau <code>CONFIG SET</code>; khớp <code>ulimit -n</code> / <code>maxclients</code> / <code>somaxconn</code>; đặt <code>timeout 0</code> + <code>tcp-keepalive 60</code>; đặt tên mọi client; thu hồi ngay bằng <code>ACL SETUSER off</code> + <code>CLIENT KILL USER</code></span></div>
</div>

<p><strong>Thời lượng dự kiến:</strong> 85–115 phút. Lab này luyện trọn vẹn cả năm bài của Chương 10: <a href="/courses/redis/learn?lessonSlug=rd-10-1-cau-hinh">10.1 Tệp cấu hình và mười hai thiết lập quan trọng</a>, <a href="/courses/redis/learn?lessonSlug=rd-10-2-phoi-ra-mang">10.2 Phơi ra mạng và xác thực</a>, <a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">10.3 ACL: người dùng, nhóm lệnh, mẫu khoá và selector</a>, <a href="/courses/redis/learn?lessonSlug=rd-10-4-lam-cung">10.4 Làm cứng: lệnh nguy hiểm, tiến trình, container</a>, và <a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">10.5 Kết nối: giới hạn, hạn giờ và họ lệnh CLIENT</a> (xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-6-van-hanh-production">Node.js 12.6 Vận hành Redis production</a>, <a href="/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan">Docker 6.4 Chạy container an toàn</a>, <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 Công bố cổng và bẫy tường lửa</a>, <a href="/courses/docker/learn?lessonSlug=dk-10-2-tang-du-lieu">Docker 10.2 Tầng dữ liệu Postgres và Redis</a>, và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 Xoay vòng bí mật không downtime</a>; nhân bản và Sentinel sẽ học ở <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Chương 11</a>, còn chẩn đoán sự cố tổng hợp ở <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Chương 12</a>).</p>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li><strong>Tôi chặn được sự trôi dạt cấu hình (config drift):</strong> chứng minh thứ tự ưu tiên 4 lớp (tệp &rarr; cờ dòng lệnh &rarr; <code>CONFIG SET</code> &rarr; <code>CONFIG REWRITE</code>), viết tệp <code>redis.conf</code> production gọn 17 chỉ thị, so sánh <code>CONFIG GET '*'</code> đang chạy với máy chủ mặc định sạch, và giám sát các khoá cốt lõi.</li>
  <li><strong>Tôi khoá chặt phơi bày mạng và xác thực:</strong> hiểu vì sao Redis mở toang là chiếm quyền trọn vẹn (<code>FLUSHALL</code>, <code>CONFIG SET dir</code> kiểu cũ, <code>REPLICAOF</code>), đo tốc độ dò cạn <code>AUTH</code>, sinh mật khẩu 256-bit bằng <code>ACL GENPASS 256</code>, xác thực qua <code>REDISCLI_AUTH</code> (tuyệt đối không dùng <code>-a</code>), và gỡ bỏ hẳn TCP bằng Unix domain socket quyền <code>0770</code>.</li>
  <li><strong>Tôi thiết kế và vận hành được ACL ít quyền nhất (least privilege):</strong> dựng bốn vai trò riêng (<code>admin</code>, <code>webapp</code>, <code>worker</code> kèm selector của Redis 7.0, <code>reporter</code> kèm <code>%R~</code>/<code>%W~</code>), viết đúng thứ tự trái-sang-phải, cho <code>default</code> nghỉ hưu mà không tự khoá chính mình, đọc lỗi qua <code>ACL LOG</code>, và lưu mã băm SHA-256 bằng <code>ACL SAVE</code> / <code>ACL LOAD</code>.</li>
  <li><strong>Tôi làm cứng được Redis ngoài phạm vi <code>redis.conf</code>:</strong> thay <code>rename-command</code> lỗi thời bằng ACL, xoay vòng mật khẩu không thời gian chết (<code>&gt;mới</code> &rarr; chuyển đổi &rarr; <code>&lt;cũ</code>), khoá quyền tệp <code>0750</code>/<code>0640</code>, và kiểm toán chuẩn bảo mật Docker Compose + systemd.</li>
  <li><strong>Tôi chẩn đoán và khống chế được kết nối Redis lúc 3 giờ sáng:</strong> khớp <code>ulimit -n</code>, <code>maxclients</code> và <code>tcp-backlog</code>/<code>somaxconn</code>; chỉnh <code>timeout 0</code> + <code>tcp-keepalive 60</code>; bảo vệ phiên gỡ lỗi bằng <code>CLIENT NO-EVICT on</code> và <code>CLIENT NO-TOUCH on</code>; tóm chỗ rò qua gom nhóm <code>CLIENT LIST</code> có tên; và cắt đứt ngay phiên bị thu hồi bằng <code>CLIENT KILL USER</code>.</li>
</ul>

<div class="callout ok">
  <p><strong>Đạt khi (cả lab):</strong></p>
  <ul>
    <li>Cả năm script lỗi (<code>*-buggy.mjs</code>) tái hiện đúng sự cố thật (cờ dòng lệnh ghi đè + mất <code>CONFIG SET</code> + lỗi không có tệp cấu hình; <code>FLUSHALL</code> không cần auth + thả tệp kiểu cũ + tốc độ dò <code>AUTH</code> hàng chục nghìn lượt/giây; <code>requirepass</code> vẫn toàn quyền + sai thứ tự luật + <code>default</code> vượt rào; <code>rename-command</code> làm hỏng admin + quyền <code>0644</code> + Compose hở; rò kết nối vô danh tăng đơn điệu + tràn gáo <code>16.000</code>) và khung Nhiệm vụ 6 in <code>AUDIT RESULT: 0/5 passed</code>.</li>
    <li>Cả sáu script đã sửa đạt trọn mọi tiêu chí (<code>7/7</code> khớp sau khởi động lại; <code>socket_perm=0770</code> + <code>tcp_refused=true</code>; ma trận 4 vai trò ACL chuẩn + <code>ACL LOG</code> + <code>users.acl</code> chỉ có mã băm; xoay vòng không downtime + quyền <code>0750</code>/<code>0640</code> + kiểm toán Compose <code>7/7</code>; <code>NO-TOUCH</code> giữ nguyên idle + <code>killed=6</code>; và <code>AUDIT RESULT: 5/5 passed</code>).</li>
  </ul>
</div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu:</strong> Node.js 22+ (chạy thẳng <code>.mjs</code>), đã cài <code>ioredis</code>, và Redis 7.4+ (có sẵn <code>redis-server</code> và <code>redis-cli</code> trên <code>PATH</code>). Mọi output thật trong bài được đo trên máy soạn (<strong>macOS arm64, Node v26.8.1, Redis 8.2.2, ioredis 5.11.1</strong>) — tổng số khoá cấu hình, tốc độ đoán <code>AUTH/giây</code> và số mili-giây trên máy bạn sẽ khác.</p>
<p><strong>Ghi chú cổng và cách ly:</strong> Mọi script trong lab này đều tự bật một <code>redis-server</code> tạm riêng trên <code>127.0.0.1</code> (dùng dải cổng tạm <code>19131–19137</code> và thư mục tạm trong <code>chay/rd-lab-10/.tmp-*</code>, tự tắt và xoá sạch trong <code>finally</code>), nên bạn <strong>không bao giờ</strong> làm hỏng Redis cổng <code>6379</code> chính hay dữ liệu từ Lab 1–9. Khi tự gõ lệnh <code>redis-cli</code> trên Redis cục bộ cổng mặc định <code>6379</code> của bạn, cứ bỏ tuỳ chọn <code>-p &lt;cổng&gt;</code>.</p>

<pre><code class="language-bash"># Kiểm tra phiên bản Redis và Node trước khi bắt đầu
redis-server --version
redis-cli --version
node -v

# Tuỳ chọn: xem tiến trình nào thật sự đang nghe cổng 6379 và trần mô tả tệp trên máy bạn
ulimit -n
# Linux: ss -lntp | grep 6379    |    macOS: lsof -nP -iTCP:6379 -sTCP:LISTEN</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) từ bất kỳ thư mục nào — nó tạo <code>lab-redis-ch10/</code>, chuyển vào đó, và mọi lệnh sau của lab đều chạy từ thư mục này. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu rd-lab-10 (11 tệp khởi đầu + 1 tệp dùng chung)
mkdir -p lab-redis-ch10 &amp;&amp; cd lab-redis-ch10
mkdir -p chay/rd-lab-10/khoi-dau cong-cu

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "lab-redis-ch10",
  "private": true,
  "type": "module",
  "dependencies": {
    "ioredis": "5.11.1"
  }
}
EOF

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

cat &gt; chay/rd-lab-10/khoi-dau/01-config-drift-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/01-config-drift-buggy.mjs
// Tai hien 3 bay cau hinh trong Bai 10.1:
// 1) Co dong lenh (--maxmemory) am tham ghi de redis.conf
// 2) CONFIG SET luc chay KHONG co CONFIG REWRITE se mat sach sau khi khoi dong lai
// 3) CONFIG REWRITE that bai khi Redis khoi dong khong co tep cau hinh
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19131);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t1-buggy');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

async function startWithConf(confPath, extra = []) {
  const p = spawn('redis-server', [confPath, '--port', String(PORT), ...extra], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    if (p.exitCode !== null) throw new Error('redis-server exited early: ' + log.slice(-300));
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(PORT, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) return p;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  p.kill('SIGKILL');
  throw new Error('redis-server start timeout: ' + log.slice(-300));
}

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

function pairsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
const confPath = path.join(WORK, 'redis.conf');
fs.writeFileSync(confPath, [
  'bind 127.0.0.1',
  'protected-mode yes',
  &#96;dir &#36;{WORK}&#96;,
  'save ""',
  'appendonly no',
  'maxmemory 256mb',
  'slowlog-log-slower-than 10000',
  'maxmemory-clients 0',
].join('&#92;n') + '&#92;n');

let proc = null;
let redis = null;
let noConfSrv = null;

try {
  // Bay 1: co dong lenh --maxmemory 64mb ghi de maxmemory 256mb trong redis.conf
  proc = await startWithConf(confPath, ['--maxmemory', '64mb']);
  redis = new Redis({ host: '127.0.0.1', port: PORT });
  const [, mmFlag] = await redis.config('GET', 'maxmemory');
  console.log('=== [BUGGY 1] CLI FLAG OVERRIDES redis.conf ===');
  console.log(&#96;redis.conf says: 256mb (268435456) | live maxmemory=&#36;{mmFlag} (64mb from CLI flag won!)&#96;);

  // Bay 2: CONFIG SET luc chay nhung quen CONFIG REWRITE
  await redis.config('SET', 'slowlog-log-slower-than', '5000');
  await redis.config('SET', 'maxmemory-clients', '5%');
  const beforeRestart = pairsToObj(await redis.config('GET', 'slowlog-log-slower-than', 'maxmemory-clients'));
  console.log('=== [BUGGY 2] CONFIG SET WITHOUT CONFIG REWRITE ===');
  console.log(&#96;Before restart (live): slowlog=&#36;{beforeRestart['slowlog-log-slower-than']} | maxmemory-clients=&#36;{beforeRestart['maxmemory-clients']}&#96;);

  await redis.quit();
  await stopProc(proc);
  proc = null;

  // Khoi dong lai tu cung tep redis.conf
  proc = await startWithConf(confPath);
  redis = new Redis({ host: '127.0.0.1', port: PORT });
  const afterRestart = pairsToObj(await redis.config('GET', 'slowlog-log-slower-than', 'maxmemory-clients'));
  console.log(&#96;After restart  (file): slowlog=&#36;{afterRestart['slowlog-log-slower-than']} | maxmemory-clients=&#36;{afterRestart['maxmemory-clients']}  &lt;-- DRIFT LOST!&#96;);

  await redis.quit();
  redis = null;
  await stopProc(proc);
  proc = null;

  // Bay 3: CONFIG REWRITE tren Redis chay khong co tep cau hinh (kieu Docker khong truyen conf)
  noConfSrv = await batRedisTam(PORT);
  redis = new Redis({ host: '127.0.0.1', port: PORT });
  console.log('=== [BUGGY 3] CONFIG REWRITE WITHOUT CONFIG FILE ===');
  try {
    await redis.config('REWRITE');
    console.log('REWRITE: OK');
  } catch (err) {
    console.log(&#96;REWRITE ERROR: &#36;{err.message}&#96;);
  }
} finally {
  if (redis) redis.disconnect();
  if (proc) await stopProc(proc);
  if (noConfSrv) await noConfSrv.tat();
  function pairsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/01-config-drift-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/01-config-drift-fixed.mjs
// Khung khoi dau Nhiệm vụ 1: cau hinh production 17 chi thi, so voi mac dinh,
// chong troi dat bang CONFIG REWRITE, va ham giam sat troi dat 10 dong.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19131);
const DEFAULT_PORT = PORT + 1;
const WORK = path.resolve('chay/rd-lab-10/.tmp-t1-fixed');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

function pairsToObj(arr) {
  const obj = {};
  for (let i = 0; i &lt; arr.length; i += 2) obj[arr[i]] = arr[i + 1];
  return obj;
}

async function startWithConf(confPath, port) {
  const p = spawn('redis-server', [confPath, '--port', String(port)], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    if (p.exitCode !== null) throw new Error('redis-server exited early: ' + log.slice(-300));
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(port, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) return p;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  p.kill('SIGKILL');
  throw new Error('redis-server start timeout: ' + log.slice(-300));
}

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

// TODO 1: Hoan thien ham so sanh cau hinh dang song voi may chu mac dinh.
// Chi bo qua 4 khoa phu thuoc moi truong chay tam trong ignoreKeys: port, dir, pidfile, logfile
// (giu lai appendonly va save trong diff vi batRedisTam dung may mac dinh voi save "" va appendonly no).
function diffAgainstDefault(liveObj, defaultObj, ignoreKeys = ['port', 'dir', 'pidfile', 'logfile']) {
  // TODO: tra ve mang cac { key, defVal, liveVal } da sap xep theo ten key
  return [];
}

// TODO 2: Hoan thien ham giam sat chong troi dat (expected = { key: expectedValue }).
// Doc CONFIG GET tung khoa (hoac mot lenh CONFIG GET ...keys) va tra ve { passed, total, mismatches }.
async function checkConfigDrift(redis, expected) {
  // TODO: kiem tra tung cap key/value so voi expected
  return { passed: 0, total: Object.keys(expected).length, mismatches: ['TODO'] };
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
const confPath = path.join(WORK, 'redis.conf');

// TODO 3: Viet tep redis.conf toi thieu cho LabFlow (dung 17 chi thi cot loi):
// bind 127.0.0.1, protected-mode yes, dir, loglevel notice,
// maxmemory 256mb, maxmemory-policy volatile-lfu, maxmemory-clients 5%,
// appendonly yes, appendfsync everysec, save 900 1 300 100 60 10000, stop-writes-on-bgsave-error yes,
// timeout 0, tcp-keepalive 60, maxclients 10000,
// slowlog-log-slower-than 5000, slowlog-max-len 512, latency-monitor-threshold 100
fs.writeFileSync(confPath, [
  'bind 127.0.0.1',
  'protected-mode yes',
  &#96;dir &#36;{WORK}&#96;,
  'save ""',
  'appendonly no',
].join('&#92;n') + '&#92;n');

let proc = null;
let redis = null;
let defSrv = null;
let defRedis = null;

try {
  proc = await startWithConf(confPath, PORT);
  redis = new Redis({ host: '127.0.0.1', port: PORT });

  const srvInfo = parseInfo(await redis.info('server'));
  console.log('=== [FIXED 1] INFO SERVER &amp; CONFIG FILE ===');
  console.log(&#96;redis_version=&#36;{srvInfo.redis_version} | config_file_basename=&#36;{path.basename(srvInfo.config_file || 'NONE')}&#96;);

  // So sanh voi may chu mac dinh sach (khong truyen redis.conf)
  defSrv = await batRedisTam(DEFAULT_PORT);
  defRedis = new Redis({ host: '127.0.0.1', port: DEFAULT_PORT });
  const liveAll = pairsToObj(await redis.config('GET', '*'));
  const defAll = pairsToObj(await defRedis.config('GET', '*'));
  const diffs = diffAgainstDefault(liveAll, defAll);
  console.log('=== [FIXED 2] LIVE vs CLEAN DEFAULT DIFF ===');
  console.log(&#96;total_config_keys=&#36;{Object.keys(liveAll).length} | changed_keys=&#36;{diffs.length}&#96;);
  for (const d of diffs) console.log(&#96;  &#36;{d.key}: &#36;{d.defVal} -&gt; &#36;{d.liveVal}&#96;);

  // TODO 4: Doi maxmemory thanh 512mb va slowlog-log-slower-than thanh 2000 bang CONFIG SET,
  // sau do goi CONFIG REWRITE va kiem tra ket qua === 'OK'.
  console.log('=== [FIXED 3] CONFIG SET + CONFIG REWRITE + RESTART ===');
  const rewriteRes = 'TODO';
  console.log(&#96;CONFIG REWRITE=&#36;{rewriteRes}&#96;);

  await redis.quit();
  redis = null;
  await stopProc(proc);
  proc = null;

  proc = await startWithConf(confPath, PORT);
  redis = new Redis({ host: '127.0.0.1', port: PORT });
  const check = await checkConfigDrift(redis, {
    'protected-mode': 'yes',
    appendonly: 'yes',
    maxmemory: '536870912',
    'maxmemory-policy': 'volatile-lfu',
    'maxmemory-clients': '5%',
    'slowlog-log-slower-than': '2000',
    'latency-monitor-threshold': '100',
  });
  console.log(&#96;After restart drift check: &#36;{check.passed}/&#36;{check.total} matched | mismatches=&#36;{check.mismatches.length}&#96;);
} finally {
  if (redis) redis.disconnect();
  if (defRedis) defRedis.disconnect();
  if (proc) await stopProc(proc);
  if (defSrv) await defSrv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/02-exposure-auth-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/02-exposure-auth-buggy.mjs
// Tai hien nguy co phoi ra mang va xac thuc yeu (Bai 10.2):
// 1) Redis 7+ mac dinh enable-protected-configs=no chan CONFIG SET dir, nhung khong auth van cho FLUSHALL/doc het du lieu;
//    va khi enable-protected-configs=yes (ban cu &lt;7.0 hoac cau hinh sai), CONFIG SET dir + dbfilename + SAVE ghi tep tuy y!
// 2) Do toc do do mat khau AUTH bang pipeline (Redis khong khoa tai khoan, khong tre dang nhap)
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19133);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t2-buggy');
const DROP_DIR = path.join(WORK, 'attacker-target');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function pairsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(DROP_DIR, { recursive: true });

// 1a) Redis 7+ mac dinh: khong auth -&gt; FLUSHALL chay ngay, nhung enable-protected-configs=no chan CONFIG SET dir
let srv = await batRedisTam(PORT, ['--dir', WORK]);
let redis = new Redis({ host: '127.0.0.1', port: PORT });

try {
  const cfg = pairsToObj(await redis.config('GET', 'bind', 'protected-mode', 'requirepass', 'enable-protected-configs'));
  console.log('=== [BUGGY 1] UNAUTHENTICATED EXPOSURE &amp; CONFIG SET dir VECTOR ===');
  console.log(&#96;bind=&#36;{cfg.bind} | protected-mode=&#36;{cfg['protected-mode']} | requirepass="&#36;{cfg.requirepass}" | enable-protected-configs=&#36;{cfg['enable-protected-configs']}&#96;);

  await redis.set('labflow:session:vip', 'user=admin');
  const stolen = await redis.get('labflow:session:vip');
  const wiped = await redis.flushall();
  let blockedDirMsg = '';
  try {
    await redis.config('SET', 'dir', DROP_DIR);
  } catch (err) {
    blockedDirMsg = err.message;
  }
  console.log(&#96;Unauth read="&#36;{stolen}" | FLUSHALL=&#36;{wiped} | Redis 7+ default CONFIG SET dir: &#36;{blockedDirMsg}&#96;);

  redis.disconnect();
  await srv.tat();

  // 1b) Gia lap cau hinh cu / enable-protected-configs=yes -&gt; ghi tep tuy y bang CONFIG SET dir + dbfilename + SAVE
  srv = await batRedisTam(PORT, ['--dir', WORK, '--enable-protected-configs', 'yes']);
  redis = new Redis({ host: '127.0.0.1', port: PORT });
  await redis.config('SET', 'dir', DROP_DIR);
  await redis.config('SET', 'dbfilename', 'dropped-payload.rdb');
  await redis.set('pwn', '&#92;n# simulated attacker cron/ssh payload&#92;n');
  await redis.save();
  const dropped = path.join(DROP_DIR, 'dropped-payload.rdb');
  const exists = fs.existsSync(dropped);
  const hasPayload = exists &amp;&amp; fs.readFileSync(dropped).includes(Buffer.from('simulated attacker'));
  console.log(&#96;Legacy/misconfigured (enable-protected-configs=yes) file drop: exists=&#36;{exists} | containsPayload=&#36;{hasPayload}&#96;);

  // 2) Dat mat khau yeu va do toc do do AUTH (khong co rate limit hay khoa tai khoan)
  await redis.config('SET', 'requirepass', 'labflow123');
  const anon = new Redis({ host: '127.0.0.1', port: PORT, maxRetriesPerRequest: 1 });
  anon.on('error', () =&gt; {});
  let noauthMsg = '';
  try {
    await anon.ping();
  } catch (err) {
    noauthMsg = err.message;
  }

  // Gui 8.000 lenh AUTH sai bang 8 ket noi TCP song song (1 lenh/vong moi ket noi, do Redis khong pipeline sau WRONGPASS)
  const WORKERS = 8;
  const PER_WORKER = 1000;
  const N = WORKERS * PER_WORKER;
  const t0 = performance.now();
  const runWorker = (wid) =&gt; new Promise((resolve, reject) =&gt; {
    const sock = net.connect(PORT, '127.0.0.1');
    let buf = '';
    let sent = 0;
    let wrong = 0;
    let firstErr = '';
    const sendOne = () =&gt; {
      const g = &#96;guess-&#36;{wid}-&#36;{sent}&#96;;
      sent++;
      sock.write(&#96;*2&#92;r&#92;n&#36;4&#92;r&#92;nAUTH&#92;r&#92;n&#36;&#36;{g.length}&#92;r&#92;n&#36;{g}&#92;r&#92;n&#96;);
    };
    sock.on('connect', sendOne);
    sock.on('data', (chunk) =&gt; {
      buf += chunk.toString('utf8');
      const parts = buf.split('&#92;r&#92;n');
      buf = parts.pop();
      for (const line of parts) {
        if (!line) continue;
        if (!firstErr) firstErr = line.replace(/^-/, '');
        if (line.startsWith('-WRONGPASS')) wrong++;
        if (wrong &gt;= PER_WORKER) {
          sock.destroy();
          resolve({ wrong, firstErr });
          return;
        }
        sendOne();
      }
    });
    sock.on('error', reject);
  });
  const workerRes = await Promise.all(Array.from({ length: WORKERS }, (_, i) =&gt; runWorker(i)));
  const ms = performance.now() - t0;
  const wrongCount = workerRes.reduce((s, r) =&gt; s + r.wrong, 0);
  const sampleErr = workerRes[0].firstErr;
  const rate = Math.round((N / ms) * 1000);
  anon.disconnect();

  console.log('=== [BUGGY 2] AUTH HAS NO LOCKOUT OR DELAY ===');
  console.log(&#96;Unauthenticated PING: &#36;{noauthMsg}&#96;);
  console.log(&#96;Sample AUTH reply: &#36;{sampleErr}&#96;);
  console.log(&#96;Sent &#36;{N} wrong AUTH guesses in &#36;{ms.toFixed(1)} ms -&gt; ~&#36;{rate.toLocaleString('en-US')} guesses/sec (wrongpass=&#36;{wrongCount}, lockouts=0)&#96;);
} finally {
  if (redis) redis.disconnect();
  if (srv) await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/02-exposure-auth-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/02-exposure-auth-fixed.mjs
// Khung khoi dau Nhiệm vụ 2: ACL GENPASS 256, xac thuc qua REDISCLI_AUTH (khong dung -a),
// go bo hoan toan mang TCP bang Unix domain socket (port 0, unixsocketperm 770), va ham kiem toan mang.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19133);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t2-fixed');
const SOCK = path.join(WORK, 'redis.sock');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

// TODO 1: Hoan thien ham danh gia tu the mang (Bai 10.2).
// Hinh dang cfg: { bind, protectedMode, hasStrongAuth, dockerPublish, tlsPort, tlsAuthClients, tlsReplication }
// Ten ma loi day vao mang issues PHAI KHOP CHINH XAC voi output mong doi:
// - 'wildcard_bind'                   neu bind chua '0.0.0.0' hoac ':: '
// - 'protected_mode_off'              neu !protectedMode
// - 'weak_or_missing_auth'            neu !hasStrongAuth
// - 'docker_publishes_all_interfaces' neu dockerPublish khac 'none' va khong bat dau bang '127.0.0.1:'
// - 'tls_missing_mutual_auth'         neu tlsPort &gt; 0 va !tlsAuthClients
// - 'tls_replication_plaintext'       neu tlsPort &gt; 0 va !tlsReplication
function auditNetworkPosture(cfg) {
  const issues = [];
  // TODO: kiem tra tung dieu kien va day dung ma loi vao issues
  return { safe: issues.length === 0, issues };
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });

let tcpSrv = null;
let tcpRedis = null;
let sockProc = null;
let sockRedis = null;

try {
  // Phan A: Sinh mat khau 256-bit bang ACL GENPASS 256 va kiem thu qua REDISCLI_AUTH
  tcpSrv = await batRedisTam(PORT, ['--dir', WORK]);
  tcpRedis = new Redis({ host: '127.0.0.1', port: PORT });

  // TODO 2: Goi &#96;await tcpRedis.acl('GENPASS', 256)&#96; va dat vao requirepass bang CONFIG SET
  const strongPw = 'TODO';
  console.log('=== [FIXED 1] ACL GENPASS 256 &amp; REDISCLI_AUTH ===');
  console.log(&#96;password_hex_len=&#36;{strongPw.length} | entropy_bits=&#36;{strongPw.length * 4}&#96;);

  // TODO 3: Goi &#96;redis-cli -p &lt;PORT&gt; PING&#96; voi bien moi truong REDISCLI_AUTH (KHONG dung -a!)
  const cliPing = 'TODO';
  console.log(&#96;redis-cli (via REDISCLI_AUTH) PING: &#36;{cliPing}&#96;);

  tcpRedis.disconnect();
  tcpRedis = null;
  await tcpSrv.tat();
  tcpSrv = null;

  // Phan B: Go bo hoan toan TCP bang Unix domain socket (port 0, unixsocket, unixsocketperm 770)
  // TODO 4: Khoi dong redis-server voi --port 0 --unixsocket SOCK --unixsocketperm 770 --requirepass strongPw
  console.log('=== [FIXED 2] UNIX DOMAIN SOCKET (ZERO TCP EXPOSURE) ===');
  console.log(&#96;socket_exists=&#36;{fs.existsSync(SOCK)} | socket_perm=TODO | tcp_refused=TODO&#96;);

  // Phan C: Kiem thu ham auditNetworkPosture
  console.log('=== [FIXED 3] NETWORK POSTURE AUDIT ===');
  const badAudit = auditNetworkPosture({
    bind: '0.0.0.0',
    protectedMode: false,
    hasStrongAuth: false,
    dockerPublish: '6379:6379',
    tlsPort: 6380,
    tlsAuthClients: false,
    tlsReplication: false,
  });
  const goodAudit = auditNetworkPosture({
    bind: '127.0.0.1',
    protectedMode: true,
    hasStrongAuth: true,
    dockerPublish: '127.0.0.1:6379:6379',
    tlsPort: 6380,
    tlsAuthClients: true,
    tlsReplication: true,
  });
  console.log(&#96;bad_posture:  safe=&#36;{badAudit.safe} | issues=&#36;{badAudit.issues.join(',')}&#96;);
  console.log(&#96;good_posture: safe=&#36;{goodAudit.safe} | issues=&#36;{goodAudit.issues.length}&#96;);
} finally {
  if (tcpRedis) tcpRedis.disconnect();
  if (sockRedis) sockRedis.disconnect();
  if (tcpSrv) await tcpSrv.tat();
  if (sockProc) await stopProc(sockProc);
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/03-acl-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/03-acl-buggy.mjs
// Tai hien 3 loi ACL kinh dien (Bai 10.3):
// 1) Chi dat requirepass =&gt; default van co +@all ~* &amp;* (chay duoc CONFIG GET, FLUSHALL)
// 2) Sai thu tu luat trai-sang-phai: -@dangerous +@all cap lai FLUSHALL!
// 3) Tao user webapp chat che nhung de nguyen default on nopass =&gt; ket noi an danh qua mat ACL!
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19134);
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

const srv = await batRedisTam(PORT);
const admin = new Redis({ host: '127.0.0.1', port: PORT });

try {
  const who = await admin.acl('WHOAMI');
  const list0 = await admin.acl('LIST');
  console.log('=== [BUGGY 1] DEFAULT USER WITH REQUIREPASS ONLY ===');
  console.log(&#96;ACL WHOAMI=&#36;{who}&#96;);
  console.log(&#96;ACL LIST[0]=&#36;{list0[0]}&#96;);

  const pw = await admin.acl('GENPASS', 256);
  await admin.config('SET', 'requirepass', pw);
  const appWithRequirepass = new Redis({ host: '127.0.0.1', port: PORT, password: pw });
  await appWithRequirepass.set('labflow:secret:billing', 'sensitive');
  const cfgCheck = await appWithRequirepass.config('GET', 'protected-mode');
  const flushRes = await appWithRequirepass.flushall();
  console.log(&#96;requirepass user ran CONFIG GET=&#36;{cfgCheck.join(':')} | FLUSHALL=&#36;{flushRes}  &lt;-- FULL ADMIN!&#96;);
  appWithRequirepass.disconnect();

  // Reset default ve nopass de minh hoa bay 2 va bay 3
  await admin.acl('SETUSER', 'default', 'nopass');

  // Bay 2: Sai thu tu luat (-@dangerous truoc, +@all sau)
  await admin.acl('SETUSER', 'bad_order', 'on', '&gt;badpw123456', '~*', '-@dangerous', '+@all');
  const badClient = new Redis({ host: '127.0.0.1', port: PORT, username: 'bad_order', password: 'badpw123456' });
  const badFlush = await badClient.flushall();
  console.log('=== [BUGGY 2] WRONG LEFT-TO-RIGHT ORDER (-@dangerous +@all) ===');
  console.log(&#96;bad_order ran FLUSHALL=&#36;{badFlush}  &lt;-- +@all re-granted dangerous commands!&#96;);
  badClient.disconnect();

  // Bay 3: Tao user webapp han che, nhung quen tat default (on nopass)
  await admin.set('labflow:admin:token', 'top-secret-token');
  await admin.acl('SETUSER', 'webapp', 'on', '&gt;webpw123456', '~labflow:cache:*', '+@read', '+@write', '-@dangerous');
  const webClient = new Redis({ host: '127.0.0.1', port: PORT, username: 'webapp', password: 'webpw123456', enableReadyCheck: false, maxRetriesPerRequest: 1 });
  let webDenied = '';
  try {
    await webClient.get('labflow:admin:token');
  } catch (err) {
    webDenied = err.message;
  }
  webClient.disconnect();

  // Ke tan cong bo qua username/password -&gt; vao bang default on nopass!
  const anonBypass = new Redis({ host: '127.0.0.1', port: PORT });
  const stolen = await anonBypass.get('labflow:admin:token');
  anonBypass.disconnect();
  console.log('=== [BUGGY 3] FORGOT TO RETIRE DEFAULT USER ===');
  console.log(&#96;webapp GET labflow:admin:token -&gt; &#36;{webDenied}&#96;);
  console.log(&#96;anonymous (default) GET labflow:admin:token -&gt; "&#36;{stolen}"  &lt;-- BYPASSED ACL!&#96;);
} finally {
  admin.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/03-acl-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/03-acl-fixed.mjs
// Khung khoi dau Nhiệm vụ 3: thiet ke 4 vai tro ACL it quyen nhat cho LabFlow
// (admin, webapp, worker voi selector, reporter voi %R~/%W~), tat default,
// doc ACL LOG, va luu ra tep users.acl (ACL SAVE / ACL LOAD).
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19134);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t3-fixed');
const ACL_FILE = path.join(WORK, 'users.acl');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
fs.writeFileSync(ACL_FILE, 'user default on nopass ~* &amp;* +@all&#92;n');

const srv = await batRedisTam(PORT, ['--dir', WORK, '--aclfile', ACL_FILE]);
const bootstrap = new Redis({ host: '127.0.0.1', port: PORT });
let admin = null;

async function expectError(fn) {
  try {
    const val = await fn();
    return &#96;UNEXPECTED_OK:&#36;{val}&#96;;
  } catch (err) {
    return err.message;
  }
}

try {
  // 1) In danh sach nhom lenh dangerous (tham khao ACL CAT — Redis 7+ tach lenh con nhu config|set)
  const dangerous = await bootstrap.acl('CAT', 'dangerous');
  console.log('=== [FIXED 1] ACL CATEGORIES ===');
  console.log(&#96;dangerous_count=&#36;{dangerous.length} | includes_flushall=&#36;{dangerous.includes('flushall')} | includes_config_set=&#36;{dangerous.includes('config|set')}&#96;);

  // Nap du lieu mau de kiem thu phan quyen khoi tao
  await bootstrap.set('labflow:config:rate_limit', '120');
  await bootstrap.set('labflow:metrics:daily', '452');

  // 2) Sinh mat khau 256-bit cho 4 vai tro
  const adminPw = await bootstrap.acl('GENPASS', 256);
  const webPw = await bootstrap.acl('GENPASS', 256);
  const workerPw = await bootstrap.acl('GENPASS', 256);
  const reportPw = await bootstrap.acl('GENPASS', 256);

  // TODO 1: Tao 4 nguoi dung ACL:
  // - admin:    on &gt;adminPw ~* &amp;* +@all
  // - webapp:   on &gt;webPw ~labflow:cache:* ~labflow:sess:* &amp;labflow:events:* +@read +@write +@keyspace -@dangerous
  // - worker:   on &gt;workerPw ~labflow:jobs:* +@read +@write -@dangerous (%R~labflow:config:* +get +mget)
  // - reporter: on &gt;reportPw %R~labflow:metrics:* %W~labflow:audit:* +@read +set -@dangerous -@slow -@blocking
  //   (Chu y: SET nam trong @slow nen neu tru -@slow ma can ghi audit thi phai dat +set SAU -@slow!)
  // TODO 2: Tat nguoi dung default: ACL SETUSER default off -@all
  // (Chu y: tao admin TRUOC khi tat default!)

  bootstrap.disconnect();
  admin = new Redis({ host: '127.0.0.1', port: PORT, username: 'admin', password: adminPw, connectionName: 'labflow-admin' });

  console.log('=== [FIXED 2] ROLE VERIFICATION MATRIX ===');
  // Kiem thu an danh (default da tat) — enableReadyCheck: false de ioredis khong tu goi INFO
  const anon = new Redis({ host: '127.0.0.1', port: PORT, maxRetriesPerRequest: 1, enableReadyCheck: false, retryStrategy: () =&gt; null });
  anon.on('error', () =&gt; {});
  console.log(&#96;anon PING: &#36;{await expectError(() =&gt; anon.ping())}&#96;);
  anon.disconnect();

  // Kiem thu webapp
  const web = new Redis({ host: '127.0.0.1', port: PORT, username: 'webapp', password: webPw, connectionName: 'labflow-api', maxRetriesPerRequest: 1, enableReadyCheck: false });
  console.log(&#96;webapp SET cache: &#36;{await web.set('labflow:cache:rooms', 'A101,B202')}&#96;);
  console.log(&#96;webapp GET jobs (denied): &#36;{await expectError(() =&gt; web.get('labflow:jobs:1'))}&#96;);
  console.log(&#96;webapp FLUSHALL (denied): &#36;{await expectError(() =&gt; web.flushall())}&#96;);
  web.disconnect();

  // Kiem thu worker + selector (%R~labflow:config:*)
  const wrk = new Redis({ host: '127.0.0.1', port: PORT, username: 'worker', password: workerPw, connectionName: 'labflow-worker', maxRetriesPerRequest: 1, enableReadyCheck: false });
  console.log(&#96;worker SET jobs: &#36;{await wrk.set('labflow:jobs:42', 'running')}&#96;);
  console.log(&#96;worker GET config (selector OK): &#36;{await wrk.get('labflow:config:rate_limit')}&#96;);
  console.log(&#96;worker SET config (denied): &#36;{await expectError(() =&gt; wrk.set('labflow:config:rate_limit', '999'))}&#96;);
  wrk.disconnect();

  // Kiem thu reporter (%R~metrics, %W~audit)
  const rep = new Redis({ host: '127.0.0.1', port: PORT, username: 'reporter', password: reportPw, connectionName: 'labflow-bi', maxRetriesPerRequest: 1, enableReadyCheck: false });
  console.log(&#96;reporter GET metrics (%R~ OK): &#36;{await rep.get('labflow:metrics:daily')}&#96;);
  console.log(&#96;reporter SET metrics (denied): &#36;{await expectError(() =&gt; rep.set('labflow:metrics:daily', '0'))}&#96;);
  console.log(&#96;reporter SET audit (%W~ OK): &#36;{await rep.set('labflow:audit:run1', 'ok')}&#96;);
  console.log(&#96;reporter GET audit (denied): &#36;{await expectError(() =&gt; rep.get('labflow:audit:run1'))}&#96;);
  rep.disconnect();

  // TODO 3: Doc ACL LOG (toi da 5 muc), in reason/object/username, sau do ACL LOG RESET
  console.log('=== [FIXED 3] ACL LOG &amp; PERSISTENCE (ACL SAVE / LOAD) ===');
  console.log('TODO: implement ACL LOG, ACL LOG RESET, ACL SAVE, ACL LOAD');
} finally {
  bootstrap.disconnect();
  if (admin) admin.disconnect();
  await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/04-hardening-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/04-hardening-buggy.mjs
// Tai hien 3 sai lam lam cung pho bien (Bai 10.4):
// 1) rename-command toan cuc lam hong chinh admin va cong cu giam sat
// 2) Quyen tep redis.conf (0644) va thu muc du lieu (0755) de nguoi dung khac doc trom mat khau/RDB
// 3) Dich vu Docker Compose quen truyen redis.conf vao command, phoi 6379:6379 ra 0.0.0.0, chay root
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 19135);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t4-buggy');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true, mode: 0o755 });
fs.chmodSync(WORK, 0o755);

const confPath = path.join(WORK, 'redis.conf');
fs.writeFileSync(confPath, [
  'bind 127.0.0.1',
  'protected-mode yes',
  &#96;dir &#36;{WORK}&#96;,
  'save ""',
  'appendonly no',
  'rename-command FLUSHALL ""',
  'rename-command CONFIG "CONFIG_b8f2a91c"',
].join('&#92;n') + '&#92;n');
fs.chmodSync(confPath, 0o644);

let proc = null;
let redis = null;

try {
  proc = spawn('redis-server', [confPath, '--port', String(PORT)], { stdio: ['ignore', 'pipe', 'pipe'] });
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(PORT, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) break;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }

  redis = new Redis({ host: '127.0.0.1', port: PORT, maxRetriesPerRequest: 1, enableReadyCheck: false });
  console.log('=== [BUGGY 1] GLOBAL rename-command BREAKS ADMIN &amp; MONITORING ===');
  try {
    await redis.config('GET', 'maxmemory');
  } catch (err) {
    console.log(&#96;Admin CONFIG GET failed: &#36;{err.message}&#96;);
  }
  const hiddenCfg = await redis.call('CONFIG_b8f2a91c', 'GET', 'maxmemory');
  console.log(&#96;Hidden renamed command works if config leaked: &#36;{hiddenCfg.join('=')}&#96;);

  const dirMode = (fs.statSync(WORK).mode &amp; 0o777).toString(8).padStart(4, '0');
  const confMode = (fs.statSync(confPath).mode &amp; 0o777).toString(8).padStart(4, '0');
  console.log('=== [BUGGY 2] WORLD-READABLE FILE PERMISSIONS ===');
  console.log(&#96;data_dir_mode=&#36;{dirMode} (world readable!) | redis_conf_mode=&#36;{confMode} (world readable!)&#96;);

  const badCompose = &#96;services:
  redis:
    image: redis:latest
    ports: ["6379:6379"]
    volumes:
      - ./redis.conf:/usr/local/etc/redis/redis.conf
      - redisdata:/data&#96;;
  console.log('=== [BUGGY 3] VULNERABLE COMPOSE SNIPPET ===');
  console.log(&#96;uses_latest=&#36;{badCompose.includes(':latest')} | has_command=&#36;{badCompose.includes('command:')} | exposes_all_ifaces=&#36;{badCompose.includes('"6379:6379"')}&#96;);
} finally {
  if (redis) redis.disconnect();
  if (proc) await stopProc(proc);
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/04-hardening-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/04-hardening-fixed.mjs
// Khung khoi dau Nhiệm vụ 4: thay rename-command bang ACL, xoay vong mat khau khong downtime,
// khoa quyen tep 0750/0640, va viet bo kiem toan Docker Compose (Bai 10.4).
import fs from 'node:fs';
import path from 'node:path';
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19135);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t4-fixed');
const CONF = path.join(WORK, 'redis.conf');
const ACL_FILE = path.join(WORK, 'users.acl');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

// TODO 1: Hoan thien ham kiem toan 7 quy tac lam cung Docker Compose (Bai 10.4):
// 1. pinnedImage: co image: redis:&lt;phien-ban&gt;, KHONG dung :latest
// 2. passesConfigCommand: co command: chay redis-server voi duong dan redis.conf
// 3. nonRootUser: co chi thi user: khong phai root/0
// 4. readOnlyFs: co read_only: true
// 5. dropCapsNoNewPriv: co cap_drop (ALL) va no-new-privileges:true
// 6. safePorts: khong phoi "6379:6379" tran (phai 127.0.0.1:6379:6379 hoac khong co ports:)
// 7. resourceLimits: co mem_limit va ulimits/nofile
function auditComposeHardening(yamlText) {
  const checks = {
    pinnedImage: false,
    passesConfigCommand: false,
    nonRootUser: false,
    readOnlyFs: false,
    dropCapsNoNewPriv: false,
    safePorts: false,
    resourceLimits: false,
  };
  // TODO: danh gia 7 dieu kien tu yamlText
  const passed = Object.values(checks).filter(Boolean).length;
  return { passed, total: 7, checks };
}

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
fs.writeFileSync(CONF, 'bind 127.0.0.1&#92;nprotected-mode yes&#92;n');
fs.writeFileSync(ACL_FILE, 'user default on nopass ~* &amp;* +@all&#92;n');

const srv = await batRedisTam(PORT, ['--dir', WORK, '--aclfile', ACL_FILE]);
const bootstrap = new Redis({ host: '127.0.0.1', port: PORT });

function pairsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

try {
  // 1) Kiem tra mac dinh bao mat cua Redis 7+ (enable-debug-command, enable-module-command)
  const builtIn = pairsToObj(await bootstrap.config('GET', 'enable-debug-command', 'enable-module-command'));
  console.log('=== [FIXED 1] REDIS 7+ DEFAULTS &amp; PER-IDENTITY ACL ===');
  console.log(&#96;enable-debug-command=&#36;{builtIn['enable-debug-command']} | enable-module-command=&#36;{builtIn['enable-module-command']}&#96;);

  const adminPw = await bootstrap.acl('GENPASS', 256);
  const pwV1 = await bootstrap.acl('GENPASS', 256);
  const pwV2 = await bootstrap.acl('GENPASS', 256);

  // TODO 2: Tao user admin (+@all) va webapp (+@read +@write +ping -@dangerous ~labflow:*) voi pwV1, tat default
  // TODO 3: Thuc hien xoay vong mat khau khong downtime cho webapp:
  //   - Them pwV2 (&gt;pwV2), kiem chung CA pwV1 va pwV2 deu PING=PONG cung luc
  //   - Go pwV1 (&lt;pwV1) + ACL SAVE, kiem chung pwV1 bi tu choi (WRONGPASS) con pwV2 van PING=PONG
  console.log('=== [FIXED 2] ZERO-DOWNTIME PASSWORD ROTATION ===');
  console.log('TODO: implement dual-password rotation (&gt;pwV2, verify both, &lt;pwV1, ACL SAVE)');

  // TODO 4: Khoa quyen thu muc WORK=0o750 va CONF/ACL_FILE=0o640 bang fs.chmodSync
  console.log('=== [FIXED 3] FILESYSTEM PERMISSIONS (0750 / 0640) ===');
  const dirMode = (fs.statSync(WORK).mode &amp; 0o777).toString(8).padStart(4, '0');
  const confMode = (fs.statSync(CONF).mode &amp; 0o777).toString(8).padStart(4, '0');
  const aclMode = (fs.statSync(ACL_FILE).mode &amp; 0o777).toString(8).padStart(4, '0');
  console.log(&#96;dir=&#36;{dirMode} | redis.conf=&#36;{confMode} | users.acl=&#36;{aclMode}&#96;);

  const badCompose = &#96;services:
  redis:
    image: redis:latest
    ports: ["6379:6379"]
    volumes:
      - ./redis.conf:/usr/local/etc/redis/redis.conf&#96;;

  const goodCompose = &#96;services:
  redis:
    image: redis:7.4-alpine
    command: ["redis-server", "/usr/local/etc/redis/redis.conf"]
    user: "999:1000"
    read_only: true
    tmpfs: ["/tmp"]
    cap_drop: ["ALL"]
    security_opt: ["no-new-privileges:true"]
    ports: ["127.0.0.1:6379:6379"]
    volumes:
      - ./redis.conf:/usr/local/etc/redis/redis.conf:ro
      - redisdata:/data
    mem_limit: 1g
    ulimits:
      nofile: { soft: 65535, hard: 65535 }&#96;;

  console.log('=== [FIXED 4] DOCKER COMPOSE HARDENING AUDIT ===');
  const rBad = auditComposeHardening(badCompose);
  const rGood = auditComposeHardening(goodCompose);
  console.log(&#96;bad_compose:  &#36;{rBad.passed}/&#36;{rBad.total} passed&#96;);
  console.log(&#96;good_compose: &#36;{rGood.passed}/&#36;{rGood.total} passed&#96;);
} finally {
  bootstrap.disconnect();
  await srv.tat();
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/05-connections-buggy.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/05-connections-buggy.mjs
// Tai hien su co ro ket noi (connection leak) va tinh co gao sai (Bai 10.5):
// 1) Moi request tao mot new Redis() moi ma khong dong, khong dat ten -&gt; connected_clients tang don dieu
// 2) CLIENT LIST toan name= trong rong -&gt; 3 gio sang khong biet dich vu nao dang ro
// 3) Phep nhan gao ket noi 50 x 8 x 40 = 16.000 vuot maxclients 10.000
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19136);
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

const srv = await batRedisTam(PORT);
const monitor = new Redis({ host: '127.0.0.1', port: PORT });
const leaked = [];

try {
  const before = parseInfo(await monitor.info('clients'));
  // Ham xu ly request bi loi: tao new Redis() moi cho moi luot goi ma quen dong!
  async function buggyRequestHandler(i) {
    const conn = new Redis({ host: '127.0.0.1', port: PORT });
    await conn.set(&#96;labflow:req:&#36;{i}&#96;, 'ok');
    leaked.push(conn); // quen conn.quit()!
  }

  for (let i = 0; i &lt; 12; i++) await buggyRequestHandler(i);
  const after = parseInfo(await monitor.info('clients'));
  const rawList = await monitor.client('LIST');
  const lines = rawList.trim().split('&#92;n');
  const namelessCount = lines.filter((l) =&gt; /&#92;bname=&#92;s/.test(l)).length;

  console.log('=== [BUGGY 1] CONNECTION LEAK &amp; NAMELESS CLIENTS ===');
  console.log(&#96;connected_clients: before=&#36;{before.connected_clients} -&gt; after_12_requests=&#36;{after.connected_clients} (monotonic growth!)&#96;);
  console.log(&#96;CLIENT LIST total=&#36;{lines.length} | nameless_clients=&#36;{namelessCount} (impossible to trace at 3 AM!)&#96;);

  const pool = 50, workers = 8, pods = 40, maxclients = 10000;
  const needed = pool * workers * pods;
  console.log('=== [BUGGY 2] UNCHECKED POOL SIZING MATH ===');
  console.log(&#96;pool(&#36;{pool}) x workers(&#36;{workers}) x pods(&#36;{pods}) = &#36;{needed} &gt; maxclients(&#36;{maxclients}) -&gt; ERR max number of clients reached!&#96;);
} finally {
  for (const c of leaked) c.disconnect();
  monitor.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/05-connections-fixed.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/05-connections-fixed.mjs
// Khung khoi dau Nhiệm vụ 5: kiem 3 gioi han ket noi, dat timeout/tcp-keepalive,
// CLIENT NO-EVICT &amp; CLIENT NO-TOUCH, gom nhom CLIENT LIST bat ro ket noi,
// ACL SETUSER off + CLIENT KILL USER cat dut ngay lap tuc, va ham tinh co gao an toan.
import Redis from 'ioredis';
import { batRedisTam } from '../../../cong-cu/redis-tam.mjs';

const PORT = Number(process.env.REDIS_PORT || 19136);
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

function parseInfo(raw) {
  const m = {};
  for (const l of raw.split(/&#92;r?&#92;n/)) {
    if (!l || l.startsWith('#') || !l.includes(':')) continue;
    const i = l.indexOf(':');
    m[l.slice(0, i)] = l.slice(i + 1).trim();
  }
  return m;
}

// TODO 1: Phan tich output CLIENT LIST thanh mang doi tuong { id, addr, name, user, age, idle, omem, cmd }
// va gom nhom dem so ket noi theo ten (name || '(unnamed)') + user.
function groupClientsByIdentity(rawClientList) {
  // TODO: tra ve Map hoac object dang { "name|user": count }
  return {};
}

// TODO 2: Hoan thien ham tinh ngan sach ket noi an toan (Bai 10.5):
// - totalNeeded = (poolPerWorker + extraBlockingPerWorker) * workersPerPod * pods
// - osOk = osNofile &gt;= maxclients + 32
// - capacityOk = totalNeeded &lt;= Math.floor(maxclients * 0.7)
// - alertAt = Math.floor(maxclients * 0.5)
// - safe = osOk &amp;&amp; capacityOk
function planConnectionBudget({ poolPerWorker, extraBlockingPerWorker = 0, workersPerPod, pods, maxclients, osNofile }) {
  return { totalNeeded: 0, osOk: false, capacityOk: false, alertAt: 0, safe: false };
}

const srv = await batRedisTam(PORT);
const admin = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-ops-admin' });
const opened = [];

function pairsToObj(arr) {
  const o = {};
  for (let i = 0; i &lt; arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

try {
  // 1) Doc 3 gioi han &amp; thiet lap timeout=0, tcp-keepalive=60
  const limCfg = pairsToObj(await admin.config('GET', 'maxclients', 'tcp-backlog', 'timeout', 'tcp-keepalive'));
  console.log('=== [FIXED 1] LIMITS, TIMEOUT &amp; TCP-KEEPALIVE ===');
  console.log(&#96;initial: maxclients=&#36;{limCfg.maxclients} | tcp-backlog=&#36;{limCfg['tcp-backlog']} | timeout=&#36;{limCfg.timeout} | tcp-keepalive=&#36;{limCfg['tcp-keepalive']}&#96;);

  // TODO 3: Dat timeout=0, tcp-keepalive=60, bat CLIENT NO-EVICT on va CLIENT NO-TOUCH on tren ket noi admin.
  // Chung minh CLIENT NO-TOUCH on KHONG lam reset OBJECT IDLETIME khi admin doc khoa labflow:hot:room!
  console.log('=== [FIXED 2] CLIENT NO-EVICT &amp; CLIENT NO-TOUCH PROOF ===');
  console.log('TODO: set CLIENT NO-EVICT on, CLIENT NO-TOUCH on, verify OBJECT IDLETIME stays &gt;= 1 after admin GET');

  // 2) Mo ket noi dat ten (api, sub) + 6 ket noi ro tu user leaker
  const leakPw = await admin.acl('GENPASS', 256);
  await admin.acl('SETUSER', 'leaker', 'on', &#96;&gt;&#36;{leakPw}&#96;, '~labflow:*', '+@read', '+@write', '+ping', '+client|setname', '-@dangerous');
  await admin.set('labflow:check:alive', 'still-reading');

  const apiConn = new Redis({ host: '127.0.0.1', port: PORT, connectionName: 'labflow-api' });
  const subConn = apiConn.duplicate({ connectionName: 'labflow-sub' });
  await apiConn.ping();
  await subConn.subscribe('labflow:events:rooms');
  opened.push(apiConn, subConn);

  const leakConns = [];
  for (let i = 0; i &lt; 6; i++) {
    const c = new Redis({
      host: '127.0.0.1',
      port: PORT,
      username: 'leaker',
      password: leakPw,
      connectionName: 'labflow-leaker',
      enableReadyCheck: false,
      retryStrategy: () =&gt; null,
    });
    c.on('error', () =&gt; {});
    await c.ping();
    leakConns.push(c);
    opened.push(c);
  }

  // TODO 4: Gom CLIENT LIST bang groupClientsByIdentity, sau do:
  //   a) Chay ACL SETUSER leaker off -&gt; kiem chung leakConns[0].get('labflow:check:alive') VAN CHAY DUOC!
  //   b) Chay CLIENT KILL USER leaker -&gt; in so ket noi bi ngat, kiem chung connected_clients giam dung 6!
  console.log('=== [FIXED 3] 3 AM CLIENT LIST FORENSICS &amp; INSTANT REVOCATION ===');
  console.log('TODO: group CLIENT LIST, ACL SETUSER leaker off, prove open socket lives, then CLIENT KILL USER leaker');

  // 3) Kiem thu ham planConnectionBudget
  console.log('=== [FIXED 4] POOL SIZING &amp; 3-LIMIT BUDGET ===');
  const badPlan = planConnectionBudget({ poolPerWorker: 50, workersPerPod: 8, pods: 40, maxclients: 10000, osNofile: 1024 });
  const goodPlan = planConnectionBudget({ poolPerWorker: 1, extraBlockingPerWorker: 2, workersPerPod: 4, pods: 6, maxclients: 10000, osNofile: 65535 });
  console.log(&#96;bad_plan:  total=&#36;{badPlan.totalNeeded} | osOk=&#36;{badPlan.osOk} | capacityOk=&#36;{badPlan.capacityOk} | safe=&#36;{badPlan.safe}&#96;);
  console.log(&#96;good_plan: total=&#36;{goodPlan.totalNeeded} | osOk=&#36;{goodPlan.osOk} | capacityOk=&#36;{goodPlan.capacityOk} | alertAt=&#36;{goodPlan.alertAt} | safe=&#36;{goodPlan.safe}&#96;);
} finally {
  for (const c of opened) c.disconnect();
  admin.disconnect();
  await srv.tat();
}
EOF

cat &gt; chay/rd-lab-10/khoi-dau/06-security-audit.mjs &lt;&lt;'EOF'
// chay/rd-lab-10/khoi-dau/06-security-audit.mjs
// Nhiệm vụ 6 (Bat loi / Kiem toan truoc go-live):
// Script trien khai Redis cho LabFlow dang chua 5 lo hong an (phu ca 5 bai 10.1-10.5).
// Chay lan dau se in "AUDIT RESULT: 0/5 passed". Hay sua 5 cho TODO de dat 5/5!
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT || 19137);
const WORK = path.resolve('chay/rd-lab-10/.tmp-t6-audit');
const CONF = path.join(WORK, 'redis.conf');
const ACL_FILE = path.join(WORK, 'users.acl');
setTimeout(() =&gt; { console.error('TIMEOUT'); process.exit(2); }, 25000).unref();

async function startWithConf(confPath) {
  const p = spawn('redis-server', [confPath, '--port', String(PORT)], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  p.stdout.on('data', (d) =&gt; (log += d));
  p.stderr.on('data', (d) =&gt; (log += d));
  const deadline = Date.now() + 5000;
  while (Date.now() &lt; deadline) {
    if (p.exitCode !== null) throw new Error('redis-server exited: ' + log.slice(-300));
    const ok = await new Promise((res) =&gt; {
      const s = net.connect(PORT, '127.0.0.1', () =&gt; { s.destroy(); res(true); });
      s.on('error', () =&gt; res(false));
    });
    if (ok) return p;
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  p.kill('SIGKILL');
  throw new Error('redis-server start timeout: ' + log.slice(-300));
}

const stopProc = (p) =&gt; new Promise((res) =&gt; {
  if (!p || p.exitCode !== null) return res();
  p.once('exit', () =&gt; res());
  p.kill('SIGTERM');
});

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true, mode: 0o755 });
fs.chmodSync(WORK, 0o755);

// Khu vuc cau hinh redis.conf va quyen tep (xem Check 1, Check 4, Check 5)
fs.writeFileSync(CONF, [
  'bind 127.0.0.1',
  'protected-mode yes',
  &#96;dir &#36;{WORK}&#96;,
  &#96;aclfile &#36;{ACL_FILE}&#96;,
  'save ""',
  'appendonly no',
  'maxmemory 256mb',
  'maxmemory-policy volatile-lfu',
  'maxmemory-clients 0',
  'slowlog-log-slower-than 10000',
  'timeout 0',
  'tcp-keepalive 0',
].join('&#92;n') + '&#92;n');
fs.chmodSync(CONF, 0o644);
fs.writeFileSync(ACL_FILE, 'user default on nopass ~* &amp;* +@all&#92;n');
fs.chmodSync(ACL_FILE, 0o644);

// Khu vuc cau hinh Docker Compose (xem Check 4 - Bai 10.4)
const composeYaml = &#96;services:
  redis:
    image: redis:latest
    ports: ["6379:6379"]
    volumes:
      - ./redis.conf:/usr/local/etc/redis/redis.conf&#96;;

let proc = null;
let admin = null;
let compConn = null;

try {
  proc = await startWithConf(CONF);
  const setup = new Redis({ host: '127.0.0.1', port: PORT });

  // Khu vuc cau hinh runtime (xem Check 1 - Bai 10.1)
  await setup.config('SET', 'slowlog-log-slower-than', '5000');

  // Khu vuc tao tai khoan ACL (xem Check 2 &amp; Check 3 - Bai 10.2, 10.3, 10.4)
  const adminPw = 'admin123';
  const webPw = 'web123';
  const compPw = 'comp123';
  await setup.acl('SETUSER', 'admin', 'on', &#96;&gt;&#36;{adminPw}&#96;, '~*', '&amp;*', '+@all');

  await setup.acl('SETUSER', 'webapp', 'on', &#96;&gt;&#36;{webPw}&#96;, '~*', '-@dangerous', '+@all');

  // Tao user se bi thu hoi (compromised_svc)
  await setup.acl('SETUSER', 'compromised_svc', 'on', &#96;&gt;&#36;{compPw}&#96;, '~labflow:*', '+@read', '+@write', '+ping', '+client|setname', '-@dangerous');
  await setup.acl('SAVE');
  setup.disconnect();

  // Khoi dong lai de kiem tra troi dat cau hinh (Check 1)
  await stopProc(proc);
  proc = await startWithConf(CONF);

  // Khu vuc ket noi quan tri (xem Check 5 - Bai 10.5)
  admin = new Redis({ host: '127.0.0.1', port: PORT, username: 'admin', password: adminPw });
  await admin.set('labflow:secret:jwt', 'top-secret');
  await admin.set('labflow:cache:ping', 'pong');

  // Mo san mot ket noi dang hoat dong cua compromised_svc truoc khi thu hoi
  compConn = new Redis({
    host: '127.0.0.1',
    port: PORT,
    username: 'compromised_svc',
    password: compPw,
    connectionName: 'labflow-compromised',
    enableReadyCheck: false,
    retryStrategy: () =&gt; null,
  });
  compConn.on('error', () =&gt; {});
  await compConn.ping();

  // Khu vuc thu hoi tai khoan bi lo (xem Check 5 - Bai 10.5)
  await admin.acl('SETUSER', 'compromised_svc', 'off');

  // ================== BO KIEM TOAN 5 MUC (KHONG SUA PHAN DUOI NAY) ==================
  let passed = 0;

  // Check 1 (10.1): maxmemory-clients=5% va slowlog=5000 song sot qua khoi dong lai
  const c1Raw = await admin.config('GET', 'maxmemory-clients', 'slowlog-log-slower-than');
  const c1Cfg = {};
  for (let i = 0; i &lt; c1Raw.length; i += 2) c1Cfg[c1Raw[i]] = c1Raw[i + 1];
  const ok1 = c1Cfg['maxmemory-clients'] === '5%' &amp;&amp; c1Cfg['slowlog-log-slower-than'] === '5000';
  if (ok1) passed++;
  console.log(&#96;[&#36;{ok1 ? 'PASS' : 'FAIL'}] Check 1 (10.1 Config drift): maxmemory-clients=&#36;{c1Cfg['maxmemory-clients']}, slowlog=&#36;{c1Cfg['slowlog-log-slower-than']}&#96;);

  // Check 2 (10.2 &amp; 10.3): default bi tat (an danh bi chan) + mat khau admin 64 hex (256-bit)
  const anon = new Redis({ host: '127.0.0.1', port: PORT, maxRetriesPerRequest: 1, enableReadyCheck: false, retryStrategy: () =&gt; null });
  anon.on('error', () =&gt; {});
  let anonBlocked = false;
  try { await anon.ping(); } catch { anonBlocked = true; }
  anon.disconnect();
  const strongAdminPw = /^[0-9a-f]{64}&#36;/.test(adminPw);
  const ok2 = anonBlocked &amp;&amp; strongAdminPw;
  if (ok2) passed++;
  console.log(&#96;[&#36;{ok2 ? 'PASS' : 'FAIL'}] Check 2 (10.2/10.3 Auth &amp; default): anonBlocked=&#36;{anonBlocked}, strongAdminPw=&#36;{strongAdminPw}&#96;);

  // Check 3 (10.3 &amp; 10.4): webapp doc duoc cache, BI CHAN FLUSHALL va BI CHAN labflow:secret:*
  const web = new Redis({ host: '127.0.0.1', port: PORT, username: 'webapp', password: webPw, maxRetriesPerRequest: 1, enableReadyCheck: false });
  const webCacheOk = (await web.get('labflow:cache:ping')) === 'pong';
  let webFlushBlocked = false;
  try { await web.flushall(); } catch (e) { webFlushBlocked = e.message.startsWith('NOPERM'); }
  let webSecretBlocked = false;
  try { await web.get('labflow:secret:jwt'); } catch (e) { webSecretBlocked = e.message.startsWith('NOPERM'); }
  web.disconnect();
  const ok3 = webCacheOk &amp;&amp; webFlushBlocked &amp;&amp; webSecretBlocked;
  if (ok3) passed++;
  console.log(&#96;[&#36;{ok3 ? 'PASS' : 'FAIL'}] Check 3 (10.3/10.4 Webapp ACL): cacheOk=&#36;{webCacheOk}, flushBlocked=&#36;{webFlushBlocked}, secretBlocked=&#36;{webSecretBlocked}&#96;);

  // Check 4 (10.4): quyen 0750/0640 va Compose lam cung day du
  const dirMode = (fs.statSync(WORK).mode &amp; 0o777).toString(8).padStart(4, '0');
  const confMode = (fs.statSync(CONF).mode &amp; 0o777).toString(8).padStart(4, '0');
  const composeOk = /command:.*redis&#92;.conf/.test(composeYaml)
    &amp;&amp; /127&#92;.0&#92;.0&#92;.1:6379:6379/.test(composeYaml)
    &amp;&amp; /read_only:&#92;s*true/.test(composeYaml)
    &amp;&amp; /cap_drop:.*ALL/s.test(composeYaml);
  const ok4 = dirMode === '0750' &amp;&amp; confMode === '0640' &amp;&amp; composeOk;
  if (ok4) passed++;
  console.log(&#96;[&#36;{ok4 ? 'PASS' : 'FAIL'}] Check 4 (10.4 Hardening): dir=&#36;{dirMode}, conf=&#36;{confMode}, composeOk=&#36;{composeOk}&#96;);

  // Check 5 (10.5): tcp-keepalive trong [30..300], admin co ten, va compromised_svc bi cat dut socket ngay
  const [, ka] = await admin.config('GET', 'tcp-keepalive');
  const adminName = await admin.client('GETNAME');
  let compSevered = false;
  try { await compConn.get('labflow:cache:ping'); } catch { compSevered = true; }
  const ok5 = Number(ka) &gt;= 30 &amp;&amp; Number(ka) &lt;= 300 &amp;&amp; adminName === 'labflow-audit-admin' &amp;&amp; compSevered;
  if (ok5) passed++;
  console.log(&#96;[&#36;{ok5 ? 'PASS' : 'FAIL'}] Check 5 (10.5 Connections): keepalive=&#36;{ka}, adminName=&#36;{adminName || '(empty)'}, compSevered=&#36;{compSevered}&#96;);

  console.log(&#96;AUDIT RESULT: &#36;{passed}/5 passed&#96;);
} finally {
  if (compConn) compConn.disconnect();
  if (admin) admin.disconnect();
  if (proc) await stopProc(proc);
  fs.rmSync(WORK, { recursive: true, force: true });
}
EOF

npm install</code></pre>



<p><strong>Cây thư mục làm việc</strong> (thư mục gốc <code>lab-redis-ch10/</code>, chứa <code>cong-cu/redis-tam.mjs</code> và <code>chay/rd-lab-10/</code>):</p>
<pre><code class="language-text">.
├── cong-cu/
│   └── redis-tam.mjs                     # Công cụ dùng chung: batRedisTam(port, extraArgs) -&gt; { port, tat() }
└── chay/rd-lab-10/
    ├── khoi-dau/                         # Thư mục bạn làm bài (demo lỗi + khung TODO)
    │   ├── 01-config-drift-buggy.mjs     # Tái hiện cờ CLI ghi đè, mất CONFIG SET, lỗi REWRITE không tệp
    │   ├── 01-config-drift-fixed.mjs     # TODO: Nhiệm vụ 1 redis.conf chuẩn, diff mặc định, REWRITE &amp; giám sát
    │   ├── 02-exposure-auth-buggy.mjs    # Tái hiện FLUSHALL/ghi tệp không auth + benchmark dò AUTH bằng raw RESP
    │   ├── 02-exposure-auth-fixed.mjs    # TODO: Nhiệm vụ 2 ACL GENPASS 256, REDISCLI_AUTH, Unix socket, kiểm toán
    │   ├── 03-acl-buggy.mjs              # Tái hiện requirepass=toàn quyền, ngược thứ tự luật, lọt qua default
    │   ├── 03-acl-fixed.mjs              # TODO: Nhiệm vụ 3 ma trận 4 vai trò ACL, selector, ACL LOG, users.acl
    │   ├── 04-hardening-buggy.mjs        # Tái hiện rename-command hỏng admin, quyền 0644, Compose yếu
    │   ├── 04-hardening-fixed.mjs        # TODO: Nhiệm vụ 4 ACL thay rename, xoay mật khẩu, 0750/0640, kiểm Compose
    │   ├── 05-connections-buggy.mjs      # Tái hiện rò kết nối vô danh + tràn gáo 16.000
    │   ├── 05-connections-fixed.mjs      # TODO: Nhiệm vụ 5 giới hạn, NO-EVICT/NO-TOUCH, CLIENT LIST/KILL, tính gáo
    │   └── 06-security-audit.mjs         # TODO: Nhiệm vụ 6 kiểm toán trước go-live (khởi đầu 0/5 passed)
    └── giai/                             # Lời giải đầy đủ + output .txt đã chạy thật</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Cấu hình &amp; trôi dạt</span><span class="lz-d">4 tầng ưu tiên, redis.conf 17 chỉ thị, so với mặc định, CONFIG REWRITE</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Mạng &amp; xác thực</span><span class="lz-d">Chiếm quyền không auth + tốc độ AUTH, ACL GENPASS 256, REDISCLI_AUTH, Unix socket</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">ACL ít quyền nhất</span><span class="lz-d">4 vai trò, thứ tự trái-phải, selector &amp; %R~/%W~, ACL LOG, tắt default, users.acl</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Làm cứng &amp; Docker</span><span class="lz-d">ACL thay rename-command, xoay mật khẩu không downtime, 0750/0640, kiểm Compose 7 điểm</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Kết nối &amp; săn rò</span><span class="lz-d">3 giới hạn khớp nhau, chứng minh NO-TOUCH, gom CLIENT LIST, ACL off + CLIENT KILL</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Kiểm toán go-live</span><span class="lz-d">Chẩn đoán và vá 5 lỗ hổng ẩn tới khi AUDIT RESULT đạt 5/5 passed</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Thứ tự ưu tiên cấu hình, so sánh với mặc định và chặn trôi dạt cấu hình</h4>
<p><strong>Vì sao làm bước này:</strong> Cấu hình Redis đến từ bốn nguồn theo thứ tự ưu tiên cứng (<a href="/courses/redis/learn?lessonSlug=rd-10-1-cau-hinh">Bài 10.1</a>): tệp <code>redis.conf</code> &rarr; cờ dòng lệnh (âm thầm ghi đè tệp — bẫy rất hay gặp với Docker) &rarr; <code>CONFIG SET</code> lúc đang chạy (tạm thời, mất sạch sau khi khởi động lại) &rarr; <code>CONFIG REWRITE</code> (ghi ngược lại vào tệp, nhưng thất bại nếu Redis chạy không có tệp cấu hình). Trong ~200 chỉ thị, chỉ khoảng một tá là quyết định thật — nổi bật là <code>maxmemory-clients 5%</code> (từ Redis 7.0, chặn vài bên đăng ký Pub/Sub chậm ngốn hết RAM ở <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Bài 8.1</a>) và ba dòng quan sát (<code>slowlog-log-slower-than</code>, <code>slowlog-max-len</code>, <code>latency-monitor-threshold</code> từ <a href="/courses/redis/learn?lessonSlug=rd-6-5-do-bo-dem">Bài 6.5</a>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-10/khoi-dau/01-config-drift-buggy.mjs</code> để nhìn tận mắt cả ba kiểu hỏng.</li>
  <li>Mở <code>chay/rd-lab-10/khoi-dau/01-config-drift-fixed.mjs</code> và hoàn thiện <code>TODO 1–4</code>:
    <ul>
      <li>Viết <code>diffAgainstDefault(liveObj, defaultObj, ignoreKeys)</code> so sánh toàn bộ <code>CONFIG GET '*'</code> trên máy chủ LabFlow với một máy chủ mặc định sạch. Lưu ý: máy chủ mặc định sạch do <code>batRedisTam</code> dựng lên được khởi chạy với <code>--save ""</code> và <code>--appendonly no</code>, nên <code>save</code> và <code>appendonly</code> luôn hiện trong kết quả diff; vì vậy <code>ignoreKeys</code> chỉ bỏ đúng 4 khoá phụ thuộc môi trường tạm là <code>port</code>, <code>dir</code>, <code>pidfile</code>, <code>logfile</code> (không bỏ <code>save</code> hay <code>appendonly</code>).</li>
      <li>Viết <code>checkConfigDrift(redis, expected)</code> (phép kiểm 10 dòng chống trôi dạt của Bài 10.1), nhớ gom mảng cặp <code>CONFIG GET</code> vào object trước khi đối chiếu.</li>
      <li>Ghi tệp <code>redis.conf</code> production tối thiểu gồm đúng <strong>17 chỉ thị bắt buộc</strong> (khớp comment <code>TODO 3</code> trong khung): <code>bind 127.0.0.1</code>, <code>protected-mode yes</code>, <code>dir &lt;WORK&gt;</code>, <code>loglevel notice</code>, <code>maxmemory 256mb</code>, <code>maxmemory-policy volatile-lfu</code>, <code>maxmemory-clients 5%</code>, <code>appendonly yes</code>, <code>appendfsync everysec</code>, <code>save 900 1 300 100 60 10000</code>, <code>stop-writes-on-bgsave-error yes</code>, <code>timeout 0</code>, <code>tcp-keepalive 60</code> (thống nhất với Nhiệm vụ 5 và 6 cho môi trường sau bộ cân tải/VPS), <code>maxclients 10000</code>, <code>slowlog-log-slower-than 5000</code>, <code>slowlog-max-len 512</code>, và <code>latency-monitor-threshold 100</code>.</li>
      <li>Đổi <code>maxmemory</code> thành <code>512mb</code> và <code>slowlog-log-slower-than</code> thành <code>2000</code> bằng <code>CONFIG SET</code>, gọi ngay <code>CONFIG REWRITE</code> kiểm tra <code>OK</code>, khởi động lại Redis và xác nhận <code>7/7 matched</code>.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash"># 1. Tái hiện cờ CLI ghi đè, mất CONFIG SET sau restart, và lỗi REWRITE khi không có tệp
node chay/rd-lab-10/khoi-dau/01-config-drift-buggy.mjs

# 2. Lệnh redis-cli trực tiếp để quen tay trên Redis cục bộ của bạn (cổng 6379 thì bỏ -p)
redis-cli INFO server | grep -E "config_file|redis_version|process_id"
redis-cli CONFIG GET 'maxmemory*'

# 3. Chạy bản đã sửa Nhiệm vụ 1 của bạn
node chay/rd-lab-10/khoi-dau/01-config-drift-fixed.mjs</code></pre>

<p>Output mong đợi từ <code>01-config-drift-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] CLI FLAG OVERRIDES redis.conf ===
redis.conf says: 256mb (268435456) | live maxmemory=67108864 (64mb from CLI flag won!)
=== [BUGGY 2] CONFIG SET WITHOUT CONFIG REWRITE ===
Before restart (live): slowlog=5000 | maxmemory-clients=5%
After restart  (file): slowlog=10000 | maxmemory-clients=0  &lt;-- DRIFT LOST!
=== [BUGGY 3] CONFIG REWRITE WITHOUT CONFIG FILE ===
REWRITE ERROR: ERR The server is running without a config file</div>

<p>Output mong đợi từ bản đã sửa <code>01-config-drift-fixed.mjs</code> (lưu ý: <code>redis_version</code> và <code>total_config_keys</code> phụ thuộc phiên bản Redis trên máy bạn — <code>205</code> khoá trên Redis 8.2.2, ít hơn chút trên 7.4; <code>save</code> và <code>appendonly</code> luôn hiện vì <code>batRedisTam</code> dựng máy mặc định với <code>save ""</code> và <code>appendonly no</code>, còn <code>tcp-keepalive</code> hiện vì ta siết từ mặc định <code>300</code> xuống <code>60</code>):</p>
<div class="out">=== [FIXED 1] INFO SERVER &amp; CONFIG FILE ===
redis_version=8.2.2 | config_file_basename=redis.conf
=== [FIXED 2] LIVE vs CLEAN DEFAULT DIFF ===
total_config_keys=205 | changed_keys=9
  appendonly: no -&gt; yes
  latency-monitor-threshold: 0 -&gt; 100
  maxmemory: 0 -&gt; 268435456
  maxmemory-clients: 0 -&gt; 5%
  maxmemory-policy: noeviction -&gt; volatile-lfu
  save:  -&gt; 900 1 300 100 60 10000
  slowlog-log-slower-than: 10000 -&gt; 5000
  slowlog-max-len: 128 -&gt; 512
  tcp-keepalive: 300 -&gt; 60
=== [FIXED 3] CONFIG SET + CONFIG REWRITE + RESTART ===
CONFIG REWRITE=OK
After restart drift check: 7/7 matched | mismatches=0</div>

<p><strong>Đạt khi:</strong> Bản lỗi chứng minh được cờ CLI thắng (<code>67108864</code>), cấu hình trôi biến mất sau khởi động lại, và lỗi khi không có tệp cấu hình; bản sửa in <code>config_file_basename=redis.conf</code>, liệt kê đúng các khoá vận hành đã đổi, in <code>CONFIG REWRITE=OK</code>, và đạt <code>7/7 matched | mismatches=0</code> sau khởi động lại.</p>

<h4>Nhiệm vụ 2 — Phơi ra mạng, tốc độ dò cạn AUTH, ACL GENPASS và Unix domain socket</h4>
<p><strong>Vì sao làm bước này:</strong> Một Redis mở toang không có xác thực là cú chiếm quyền trọn vẹn chứ không chỉ rò dữ liệu (<a href="/courses/redis/learn?lessonSlug=rd-10-2-phoi-ra-mang">Bài 10.2</a>). Dù Redis 7+ mặc định đặt <code>enable-protected-configs=no</code> (chặn <code>CONFIG SET dir</code> lúc chạy), kẻ tấn công không cần mật khẩu vẫn đọc sạch phiên đăng nhập, quét trắng bằng <code>FLUSHALL</code> hoặc trỏ <code>REPLICAOF</code> về máy chủ của hắn — còn trên Redis cũ (&lt;7.0) hoặc máy bật <code>enable-protected-configs yes</code>, <code>CONFIG SET dir</code> + <code>dbfilename</code> + <code>SAVE</code> ghi thẳng dữ liệu do kẻ xấu kiểm soát ra bất kỳ đường dẫn nào tiến trình Redis ghi được! Chưa hết, Redis không có độ trễ hay khoá tài khoản cho <code>AUTH</code> nên mật khẩu người tự nghĩ bị dò cạn trong tích tắc. Khi Express và Redis nằm chung một VPS, chuyển sang <strong>Unix domain socket</strong> (socket cục bộ qua hệ tệp, <code>port 0</code>, <code>unixsocketperm 770</code>) gỡ bỏ hẳn tầng TCP và giảm độ trễ so với loopback.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-10/khoi-dau/02-exposure-auth-buggy.mjs</code> để tận mắt thấy <code>FLUSHALL</code> không cần xác thực, so sánh <code>enable-protected-configs=no</code> của Redis 7+ với kịch bản ghi tệp kiểu cũ (an toàn trong thư mục tạm), và chạy phép đo dò cạn <code>AUTH</code> thật bằng raw RESP (<a href="/courses/redis/learn?lessonSlug=rd-1-3-resp">Bài 1.3</a>) qua 8 kết nối TCP song song.</li>
  <li>Mở <code>chay/rd-lab-10/khoi-dau/02-exposure-auth-fixed.mjs</code> và hoàn thiện <code>TODO 1–4</code>:
    <ul>
      <li>Sinh mật khẩu 256-bit (64 ký tự hex) bằng <code>ACL GENPASS 256</code> và kiểm thử <code>redis-cli PING</code> qua biến môi trường <code>REDISCLI_AUTH</code> (tuyệt đối không truyền <code>-a</code> vì lộ ra <code>ps</code> và lịch sử shell).</li>
      <li>Khởi chạy Redis với <code>--port 0 --unixsocket &lt;SOCK&gt; --unixsocketperm 770 --requirepass &lt;pw&gt;</code>, xác nhận cổng TCP bị từ chối (<code>ECONNREFUSED</code>), quyền socket đúng <code>0770</code>, và cả <code>ioredis</code> (<code>{ path: SOCK }</code>) lẫn <code>redis-cli -s</code> đều hoạt động.</li>
      <li>Hoàn thiện <code>auditNetworkPosture(cfg)</code> với hình dạng <code>cfg</code> là <code>{ bind, protectedMode, hasStrongAuth, dockerPublish, tlsPort, tlsAuthClients, tlsReplication }</code> (hai object mẫu <code>bad_posture</code> và <code>good_posture</code> đã được dán sẵn trong khung). Tên mã lỗi đẩy vào mảng <code>issues</code> <strong>phải đúng nguyên văn như output mong đợi</strong>: <code>wildcard_bind</code> (khi <code>bind</code> chứa <code>0.0.0.0</code> hoặc <code>:: </code>), <code>protected_mode_off</code> (<code>!protectedMode</code>), <code>weak_or_missing_auth</code> (<code>!hasStrongAuth</code>), <code>docker_publishes_all_interfaces</code> (khi có <code>dockerPublish</code>, khác <code>'none'</code> và không bắt đầu bằng <code>'127.0.0.1:'</code>), <code>tls_missing_mutual_auth</code> (<code>tlsPort &gt; 0 &amp;&amp; !tlsAuthClients</code>), và <code>tls_replication_plaintext</code> (<code>tlsPort &gt; 0 &amp;&amp; !tlsReplication</code>).</li>
    </ul>
  </li>
  <li><strong>Kiểm tra cổng lắng nghe thật ngay trên máy bạn (macOS/Linux):</strong> Soi Redis cục bộ đang chạy trên máy bạn (cổng <code>6379</code>, hoặc cổng Redis bạn đang mở) bằng <code>lsof</code> (macOS) hay <code>ss -lntp</code> (Linux), kèm <code>redis-cli CONFIG GET bind protected-mode</code>, để tự mắt xác nhận tiến trình chỉ lắng nghe trên loopback chứ không phải <code>*</code> / <code>0.0.0.0</code>.</li>
</ol>

<pre><code class="language-bash"># 1. Tái hiện phơi bày không auth, thả tệp kiểu cũ và đo tốc độ brute-force AUTH
node chay/rd-lab-10/khoi-dau/02-exposure-auth-buggy.mjs

# 2. Cách xác thực CLI an toàn (KHÔNG BAO GIỜ truyền -a &lt;mật-khẩu&gt; trên dòng lệnh!)
REDISCLI_AUTH="&lt;chuỗi-64-hex-từ-ACL-GENPASS&gt;" redis-cli PING

# 3. Chạy bản đã sửa Nhiệm vụ 2 của bạn
node chay/rd-lab-10/khoi-dau/02-exposure-auth-fixed.mjs

# 4. Kiểm tra socket lắng nghe thật &amp; chỉ thị bind ngay trên máy bạn (đổi 6379 nếu dùng cổng khác)
# macOS:
lsof -nP -iTCP:6379 -sTCP:LISTEN
# Linux:
ss -lntp | grep 6379
# Cả hai hệ điều hành (thêm REDISCLI_AUTH=... nếu Redis cục bộ có đặt mật khẩu):
redis-cli -p 6379 CONFIG GET bind protected-mode</code></pre>

<p>Output mong đợi từ <code>02-exposure-auth-buggy.mjs</code> (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2 — con số <code>guesses/sec</code> và mili-giây trên máy bạn sẽ khác):</p>
<div class="out">=== [BUGGY 1] UNAUTHENTICATED EXPOSURE &amp; CONFIG SET dir VECTOR ===
bind=127.0.0.1 | protected-mode=yes | requirepass="" | enable-protected-configs=no
Unauth read="user=admin" | FLUSHALL=OK | Redis 7+ default CONFIG SET dir: ERR CONFIG SET failed (possibly related to argument 'dir') - can't set protected config
Legacy/misconfigured (enable-protected-configs=yes) file drop: exists=true | containsPayload=true
=== [BUGGY 2] AUTH HAS NO LOCKOUT OR DELAY ===
Unauthenticated PING: NOAUTH Authentication required.
Sample AUTH reply: WRONGPASS invalid username-password pair or user is disabled.
Sent 8000 wrong AUTH guesses in 106.7 ms -&gt; ~74,945 guesses/sec (wrongpass=8000, lockouts=0)</div>

<p>Output mong đợi từ bản đã sửa <code>02-exposure-auth-fixed.mjs</code>:</p>
<div class="out">=== [FIXED 1] ACL GENPASS 256 &amp; REDISCLI_AUTH ===
password_hex_len=64 | entropy_bits=256
unauthenticated PING: NOAUTH Authentication required.
redis-cli (via REDISCLI_AUTH) PING: PONG
=== [FIXED 2] UNIX DOMAIN SOCKET (ZERO TCP EXPOSURE) ===
socket_exists=true | socket_perm=0770 | tcp_refused=true
ioredis(unix) GET=ok-via-socket | redis-cli -s PING=PONG
=== [FIXED 3] NETWORK POSTURE AUDIT ===
bad_posture:  safe=false | issues=wildcard_bind,protected_mode_off,weak_or_missing_auth,docker_publishes_all_interfaces,tls_missing_mutual_auth,tls_replication_plaintext
good_posture: safe=true | issues=0</div>

<p><strong>Đạt khi:</strong> Bản lỗi chứng minh <code>wrongpass=8000, lockouts=0</code> ở tốc độ hàng chục nghìn lượt đoán/giây; bản sửa sinh được bí mật 64 ký tự hex (256-bit), xác thực qua <code>REDISCLI_AUTH</code> trả <code>PONG</code>, xác minh <code>socket_perm=0770 | tcp_refused=true</code> trên Unix socket, và <code>auditNetworkPosture</code> bắt đủ đúng 6 mã lỗi trên <code>bad_posture</code> còn <code>good_posture</code> có <code>0</code> lỗi; ngay trên máy bạn, <code>lsof -nP -iTCP:&lt;cổng&gt; -sTCP:LISTEN</code> (macOS) hoặc <code>ss -lntp | grep &lt;cổng&gt;</code> (Linux) hiện <code>127.0.0.1</code> (không phải <code>*</code> hay <code>0.0.0.0</code>) và <code>redis-cli CONFIG GET bind protected-mode</code> xác nhận chỉ gắn loopback kèm <code>protected-mode</code> <code>yes</code>.</p>

<h4>Nhiệm vụ 3 — ACL ít quyền nhất: bốn vai trò, selector, %R~/%W~, ACL LOG và cho default nghỉ hưu</h4>
<p><strong>Vì sao làm bước này:</strong> Đặt <code>requirepass</code> chỉ là gắn mật khẩu cho người dùng <code>default</code> vốn giữ nguyên toàn quyền <code>+@all ~* &amp;*</code> (<a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Bài 10.3</a>). Production chuẩn phải tách dịch vụ thành các người dùng ACL có tên, bắt đầu từ không quyền nào và áp luật chặt chẽ từ trái sang phải. Redis 7.0 bổ sung quyền khoá theo chiều (<code>%R~</code> chỉ đọc, <code>%W~</code> chỉ ghi) và <strong>selector</strong> <code>(&hellip;)</code> (tập quyền độc lập thứ hai trên cùng một người dùng) để worker vừa đọc-ghi khoá việc của mình vừa đọc khoá cấu hình dùng chung ở chế độ chỉ-đọc. Còn <code>ACL LOG</code> biến việc triển khai ACL khỏi trò đoán mò — nó thậm chí soi ra cả các lệnh ẩn mà thư viện <code>ioredis</code> tự gửi lúc kết nối (<code>CLIENT SETINFO</code>, <code>CLIENT SETNAME</code>, và <code>INFO</code> của readyCheck)!</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-10/khoi-dau/03-acl-buggy.mjs</code> để tái hiện ba bẫy ACL kinh điển: <code>requirepass</code> vẫn chạy được <code>FLUSHALL</code>, ngược thứ tự luật <code>-@dangerous +@all</code> cấp lại <code>FLUSHALL</code>, và quên tắt <code>default on nopass</code> khiến khách ẩn danh vượt mặt <code>webapp</code>.</li>
  <li>Mở <code>chay/rd-lab-10/khoi-dau/03-acl-fixed.mjs</code> và hoàn thiện <code>TODO 1–3</code>:
    <ul>
      <li>Tạo bốn vai trò với mật khẩu 256-bit từ <code>ACL GENPASS 256</code>:
        <code>admin</code> (<code>~* &amp;* +@all</code>),
        <code>webapp</code> (<code>~labflow:cache:* ~labflow:sess:* &amp;labflow:events:* +@read +@write +@keyspace -@dangerous</code>),
        <code>worker</code> (<code>~labflow:jobs:* +@read +@write -@dangerous (%R~labflow:config:* +get +mget)</code>), và
        <code>reporter</code> (<code>%R~labflow:metrics:* %W~labflow:audit:* +@read -@dangerous -@slow -@blocking +set</code> — chú ý <code>+set</code> PHẢI đứng <strong>sau</strong> <code>-@slow</code> vì Redis xếp <code>SET</code> vào nhóm <code>@slow</code>!).</li>
      <li>Cho <code>default</code> nghỉ hưu sau cùng: <code>ACL SETUSER default off -@all</code>.</li>
      <li>Đọc <code>ACL LOG 5</code> bằng tài khoản <code>admin</code>, xoá sạch bằng <code>ACL LOG RESET</code>, lưu ra tệp bằng <code>ACL SAVE</code>, nạp lại bằng <code>ACL LOAD</code>, và xác nhận <code>users.acl</code> chỉ lưu mã băm SHA-256 (<code>#&hellip;</code>), tuyệt đối không lưu mật khẩu rõ.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash"># 1. Tái hiện cả 3 bẫy ACL kinh điển
node chay/rd-lab-10/khoi-dau/03-acl-buggy.mjs

# 2. Chạy bản đã sửa Nhiệm vụ 3 của bạn
node chay/rd-lab-10/khoi-dau/03-acl-fixed.mjs</code></pre>

<p>Output mong đợi từ <code>03-acl-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] DEFAULT USER WITH REQUIREPASS ONLY ===
ACL WHOAMI=default
ACL LIST[0]=user default on nopass sanitize-payload ~* &amp;* +@all
requirepass user ran CONFIG GET=protected-mode:yes | FLUSHALL=OK  &lt;-- FULL ADMIN!
=== [BUGGY 2] WRONG LEFT-TO-RIGHT ORDER (-@dangerous +@all) ===
bad_order ran FLUSHALL=OK  &lt;-- +@all re-granted dangerous commands!
=== [BUGGY 3] FORGOT TO RETIRE DEFAULT USER ===
webapp GET labflow:admin:token -&gt; NOPERM No permissions to access a key
anonymous (default) GET labflow:admin:token -&gt; "top-secret-token"  &lt;-- BYPASSED ACL!</div>

<p>Output mong đợi từ bản đã sửa <code>03-acl-fixed.mjs</code> (lưu ý: <code>dangerous_count</code> có thể hơi khác giữa Redis 7.4 và 8.2.2; trong <code>ACL LOG 5</code>, thứ tự các mục, sự xuất hiện của dòng <code>client|setinfo</code> / <code>client|setname</code> và con số <code>count</code> phụ thuộc phiên bản <code>ioredis</code>, cách mở kết nối như <code>enableReadyCheck</code> hay <code>connectionName</code>, và thứ tự chạy các bước kiểm trong ma trận):</p>
<div class="out">=== [FIXED 1] ACL CATEGORIES ===
dangerous_count=75 | includes_flushall=true | includes_config_set=true
=== [FIXED 2] ROLE VERIFICATION MATRIX ===
anon PING: NOAUTH Authentication required.
webapp SET cache: OK
webapp GET jobs (denied): NOPERM No permissions to access a key
webapp FLUSHALL (denied): NOPERM User webapp has no permissions to run the 'flushall' command
worker SET jobs: OK
worker GET config (selector OK): 120
worker SET config (denied): NOPERM No permissions to access a key
reporter GET metrics (%R~ OK): 452
reporter SET metrics (denied): NOPERM No permissions to access a key
reporter SET audit (%W~ OK): OK
reporter GET audit (denied): NOPERM No permissions to access a key
=== [FIXED 3] ACL LOG &amp; PERSISTENCE (ACL SAVE / LOAD) ===
acl_log_entries=5
  user=reporter | reason=key | object=labflow:audit:run1 | count=1
  user=reporter | reason=key | object=labflow:metrics:daily | count=1
  user=reporter | reason=command | object=client|setinfo | count=2
  user=reporter | reason=command | object=client|setname | count=1
  user=worker | reason=key | object=labflow:config:rate_limit | count=1
ACL LOG RESET=OK | ACL SAVE=OK | ACL LOAD=OK
users.acl: default_line="user default off nopass sanitize-payload ~* &amp;* -@all" | hasPlaintext=false | hasSha256Hash=true</div>

<p><strong>Đạt khi:</strong> Khách ẩn danh gọi <code>PING</code> nhận <code>NOAUTH</code>; mọi thao tác hợp lệ trả <code>OK</code>/giá trị trong khi mọi khoá hay lệnh cấm trả <code>NOPERM</code>; <code>ACL LOG</code> ghi nhận ít nhất 1 mục <code>reason=key</code> và ít nhất 1 mục <code>reason=command</code> (thứ tự cụ thể và dòng <code>client|setinfo</code>/<code>setname</code> cùng <code>count</code> tuỳ phiên bản <code>ioredis</code>); <code>ACL SAVE</code> &amp; <code>ACL LOAD</code> trả <code>OK</code>; và tệp <code>users.acl</code> có <code>hasPlaintext=false | hasSha256Hash=true</code> kèm <code>default off</code>.</p>

<h4>Nhiệm vụ 4 — Làm cứng: ACL thay rename-command, xoay vòng mật khẩu không downtime, quyền tệp và kiểm toán Docker Compose</h4>
<p><strong>Vì sao làm bước này:</strong> Xác thực quyết định ai được kết nối; làm cứng (hardening) quyết định một kết nối hay tiến trình đã bị chiếm gây được bao nhiêu thiệt hại (<a href="/courses/redis/learn?lessonSlug=rd-10-4-lam-cung">Bài 10.4</a>). <code>rename-command</code> toàn cục đã lỗi thời vì nó phá luôn công cụ của admin và giấu tên lệnh mới ngay trong tệp cấu hình. Thay vào đó, hãy gỡ lệnh nguy hiểm bằng ACL theo từng danh tính, xác nhận mặc định Redis 7+ (<code>enable-debug-command=no</code>, <code>enable-module-command=no</code>), xoay vòng mật khẩu không thời gian chết nhờ ACL hỗ trợ nhiều mật khẩu cùng lúc (<code>&gt;mới</code> &rarr; deploy &rarr; <code>&lt;cũ</code>, tương ứng <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5</a>), khoá quyền hệ tệp (<code>0750</code> trên thư mục dữ liệu để người dùng khác không đọc trộm bản RDB văn bản thô, <code>0640</code> trên <code>redis.conf</code>/<code>users.acl</code>), và làm cứng Docker Compose (truyền rõ <code>command:</code> để ảnh không bỏ qua <code>redis.conf</code>, <code>127.0.0.1:6379:6379</code>, <code>user</code> không phải root, <code>read_only: true</code>, <code>cap_drop: ["ALL"]</code>, <code>no-new-privileges:true</code>, <code>mem_limit</code> + <code>ulimits.nofile</code>).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-10/khoi-dau/04-hardening-buggy.mjs</code> để thấy <code>rename-command</code> toàn cục làm hỏng <code>CONFIG GET</code> của admin, quyền tệp <code>0755</code>/<code>0644</code> hớ hênh và bản Compose dễ bị xâm nhập.</li>
  <li>Mở <code>chay/rd-lab-10/khoi-dau/04-hardening-fixed.mjs</code> và hoàn thiện <code>TODO 1–4</code>:
    <ul>
      <li>Thay <code>rename-command</code> bằng ACL theo danh tính (<code>admin</code> giữ <code>+@all</code>, <code>webapp</code> dùng <code>+@read +@write +ping -@dangerous</code> — nhớ <code>+ping</code> để kiểm tra sức khoẻ chạy được!).</li>
      <li>Thực hiện xoay vòng mật khẩu không downtime cho <code>webapp</code>: thêm <code>&gt;pwV2</code>, chứng minh cả <code>pwV1</code> và <code>pwV2</code> cùng trả <code>PONG</code> song song, gỡ <code>&lt;pwV1</code>, gọi <code>ACL SAVE</code>, rồi chứng minh <code>pwV1</code> báo <code>WRONGPASS</code> trong khi <code>pwV2</code> vẫn <code>PONG</code>.</li>
      <li>Khoá quyền bằng <code>fs.chmodSync</code>: <code>0750</code> cho thư mục dữ liệu và <code>0640</code> cho <code>redis.conf</code>, <code>users.acl</code>.</li>
      <li>Hoàn thiện <code>auditComposeHardening(yamlText)</code> chấm đủ 7 tiêu chí làm cứng container.</li>
    </ul>
  </li>
  <li><strong>Kiểm tra tiến trình và quyền tệp thật trên máy bạn (macOS/Linux):</strong> Soi chủ sở hữu tiến trình <code>redis-server</code> đang chạy bằng <code>ps</code> (không được chạy bằng <code>root</code>), và tự kiểm tra quyền bát phân thật (<code>0750</code> / <code>0640</code>, không còn bit đọc cho mọi người) bằng <code>ls -ld</code> / <code>stat</code> trên một thư mục và tệp cấu hình thử. Nếu thực hành trên VPS Linux có <code>systemd</code> hoặc Docker Compose, chạy thêm <code>systemd-analyze security redis-server | tail -3</code> và <code>docker compose config</code>.</li>
</ol>

<pre><code class="language-bash"># 1. Tái hiện lỗi của rename-command toàn cục, quyền tệp yếu và Compose hở
node chay/rd-lab-10/khoi-dau/04-hardening-buggy.mjs

# 2. Chạy bản đã sửa Nhiệm vụ 4 của bạn
node chay/rd-lab-10/khoi-dau/04-hardening-fixed.mjs

# 3. Kiểm tra chủ sở hữu tiến trình &amp; quyền tệp thật trên máy bạn (chạy được trên cả macOS &amp; Linux)
ps -eo user,pid,args | grep '[r]edis-server'
# Tự kiểm tra quyền 0750/0640 trên thư mục và tệp thử (xác nhận drwxr-x--- và -rw-r-----)
mkdir -p /tmp/lab10-perm-check &amp;&amp; touch /tmp/lab10-perm-check/redis.conf
chmod 0750 /tmp/lab10-perm-check &amp;&amp; chmod 0640 /tmp/lab10-perm-check/redis.conf
ls -ld /tmp/lab10-perm-check /tmp/lab10-perm-check/redis.conf
rm -rf /tmp/lab10-perm-check

# 4. Trên VPS Linux chạy systemd / Docker Compose, kiểm tra thêm dịch vụ thật (tham khảo)
# systemd-analyze security redis-server | tail -3
# docker compose config | grep -E "image:|command:|ports:|user:|read_only:"</code></pre>

<p>Output mong đợi từ <code>04-hardening-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] GLOBAL rename-command BREAKS ADMIN &amp; MONITORING ===
Admin CONFIG GET failed: ERR unknown command 'config', with args beginning with: 'GET' 'maxmemory' 
Hidden renamed command works if config leaked: maxmemory=0
=== [BUGGY 2] WORLD-READABLE FILE PERMISSIONS ===
data_dir_mode=0755 (world readable!) | redis_conf_mode=0644 (world readable!)
=== [BUGGY 3] VULNERABLE COMPOSE SNIPPET ===
uses_latest=true | has_command=false | exposes_all_ifaces=true</div>

<p>Output mong đợi từ bản đã sửa <code>04-hardening-fixed.mjs</code>:</p>
<div class="out">=== [FIXED 1] REDIS 7+ DEFAULTS &amp; PER-IDENTITY ACL ===
enable-debug-command=no | enable-module-command=no
admin CONFIG GET=maxmemory-policy:noeviction | webapp CONFIG GET=NOPERM User webapp has no permissions to run the 'config|get' command
=== [FIXED 2] ZERO-DOWNTIME PASSWORD ROTATION ===
During rollout: old_pw=PONG | new_pw=PONG
After cutover:  old_pw=WRONGPASS | new_pw=PONG | ACL SAVE=OK
=== [FIXED 3] FILESYSTEM PERMISSIONS (0750 / 0640) ===
dir=0750 | redis.conf=0640 | users.acl=0640
=== [FIXED 4] DOCKER COMPOSE HARDENING AUDIT ===
bad_compose:  0/7 passed
good_compose: 7/7 passed</div>

<p><strong>Đạt khi:</strong> <code>admin</code> chạy được <code>CONFIG GET</code> trong khi <code>webapp</code> nhận <code>NOPERM</code>; xoay vòng chứng minh được <code>old_pw=PONG | new_pw=PONG</code> lúc chuyển tiếp rồi <code>old_pw=WRONGPASS | new_pw=PONG</code> sau khi cắt; quyền tệp đúng <code>dir=0750 | redis.conf=0640 | users.acl=0640</code>; kiểm toán Compose đạt <code>0/7</code> so với <code>7/7</code>; và trên máy bạn, <code>ps</code> xác nhận <code>redis-server</code> không chạy dưới quyền <code>root</code> còn <code>ls -ld</code> cho thấy đúng <code>drwxr-x---</code> (<code>0750</code>) và <code>-rw-r-----</code> (<code>0640</code>), không có quyền đọc cho nhóm <code>other</code>.</p>

<h4>Nhiệm vụ 5 — Kết nối: ba giới hạn khớp nhau, chứng minh NO-TOUCH, săn rò 3 giờ sáng và tính cỡ gáo</h4>
<p><strong>Vì sao làm bước này:</strong> Giới hạn kết nối nằm ở ba tầng buộc phải khớp nhau (<a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">Bài 10.5</a>): <code>maxclients</code> của Redis, giới hạn mô tả tệp <code>ulimit -n</code> của hệ điều hành (nếu nhỏ hơn thì âm thầm hạ <code>maxclients</code> xuống!), và hàng đợi nhận kết nối <code>tcp-backlog</code> / <code>net.core.somaxconn</code>. Với ứng dụng dùng bể kết nối, đặt <code>timeout 0</code> (đừng đóng các kết nối rảnh lành mạnh) và <code>tcp-keepalive 60</code> (phát hiện socket chết bị bộ cân tải hay NAT âm thầm cắt). Lúc 3 giờ sáng, có hai chiêu cứu mạng: bật <code>CLIENT NO-EVICT on</code> + <code>CLIENT NO-TOUCH on</code> cho phiên quản trị để không bị đá ra và không làm sai lệch siêu dữ liệu LRU/LFU khi soi khoá; và khi thu hồi một tài khoản đang rò hoặc bị lộ, <code>ACL SETUSER u off</code> đơn lẻ <strong>không</strong> ngắt các socket đang mở sẵn — bắt buộc phải gọi thêm <code>CLIENT KILL USER u</code>.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy <code>node chay/rd-lab-10/khoi-dau/05-connections-buggy.mjs</code> để thấy 12 request bị lỗi đẩy <code>connected_clients</code> từ <code>1</code> lên <code>13</code> với <code>13</code> kết nối vô danh và phép nhân gáo <code>50 &times; 8 &times; 40 = 16.000</code> vượt trần <code>maxclients=10000</code>.</li>
  <li>Mở <code>chay/rd-lab-10/khoi-dau/05-connections-fixed.mjs</code> và hoàn thiện <code>TODO 1–4</code>:
    <ul>
      <li>Đặt <code>timeout 0</code> và <code>tcp-keepalive 60</code>, bật <code>CLIENT NO-EVICT ON</code> và <code>CLIENT NO-TOUCH ON</code> trên <code>admin</code>, rồi chứng minh thực nghiệm <code>OBJECT IDLETIME</code> giữ nguyên <code>&gt;= 1s</code> sau lượt <code>GET</code> của admin và chỉ về <code>0s</code> sau lượt <code>GET</code> từ kết nối thường <code>labflow-api</code>.</li>
      <li>Viết <code>groupClientsByIdentity(rawClientList)</code> gom nhóm <code>CLIENT LIST</code> theo <code>name|user</code> để tóm đúng thủ phạm <code>labflow-leaker</code> (6 socket).</li>
      <li>Chạy <code>ACL SETUSER leaker off</code>, chứng minh socket đang mở vẫn đọc được <code>"still-reading"</code>, rồi gọi <code>CLIENT KILL USER leaker</code> để cắt sạch cả 6 socket ngay lập tức.</li>
      <li>Hoàn thiện <code>planConnectionBudget({ poolPerWorker, extraBlockingPerWorker = 0, workersPerPod, pods, maxclients, osNofile })</code> kiểm đủ ba ràng buộc (<code>totalNeeded = (poolPerWorker + extraBlockingPerWorker) * workersPerPod * pods</code> &lt;= <code>70% maxclients</code>, <code>osNofile &gt;= maxclients + 32</code>, ngưỡng cảnh báo <code>alertAt = Math.floor(maxclients * 0.5)</code>) và trả về đúng các tên trường khớp output: <code>{ totalNeeded, osOk, capacityOk, alertAt, safe }</code>. Khung khởi đầu kiểm thử hai kế hoạch: <code>bad_plan</code> (<code>poolPerWorker: 50, extraBlockingPerWorker: 0, workersPerPod: 8, pods: 40, maxclients: 10000, osNofile: 1024</code> &rarr; <code>16000</code>) và <code>good_plan</code> (<code>poolPerWorker: 1, extraBlockingPerWorker: 2, workersPerPod: 4, pods: 6, maxclients: 10000, osNofile: 65535</code> &rarr; <code>(1 + 2) &times; 4 &times; 6 = 72</code>). Nhớ lại <a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Bài 1.5</a>: mỗi tiến trình Node thường chỉ cần 1 kết nối dùng chung cộng các bản <code>.duplicate()</code> riêng cho <code>SUBSCRIBE</code> hoặc lệnh chặn!</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash"># 1. Tái hiện rò kết nối vô danh và tính sai cỡ gáo
node chay/rd-lab-10/khoi-dau/05-connections-buggy.mjs

# 2. Chạy bản đã sửa Nhiệm vụ 5 của bạn
node chay/rd-lab-10/khoi-dau/05-connections-fixed.mjs</code></pre>

<p>Output mong đợi từ <code>05-connections-buggy.mjs</code>:</p>
<div class="out">=== [BUGGY 1] CONNECTION LEAK &amp; NAMELESS CLIENTS ===
connected_clients: before=1 -&gt; after_12_requests=13 (monotonic growth!)
CLIENT LIST total=13 | nameless_clients=13 (impossible to trace at 3 AM!)
=== [BUGGY 2] UNCHECKED POOL SIZING MATH ===
pool(50) x workers(8) x pods(40) = 16000 &gt; maxclients(10000) -&gt; ERR max number of clients reached!</div>

<p>Output mong đợi từ bản đã sửa <code>05-connections-fixed.mjs</code> (lưu ý: <code>OBJECT IDLETIME</code> trước/sau <code>NO-TOUCH</code> có thể là <code>1s</code> hoặc <code>2s</code> tuỳ nhịp hẹn giờ — điều kiện bất biến là nó <strong>không</strong> tụt về <code>0s</code> cho tới khi kết nối thường đọc):</p>
<div class="out">=== [FIXED 1] LIMITS, TIMEOUT &amp; TCP-KEEPALIVE ===
maxclients=10000 | tcp-backlog=511 | timeout=0 | tcp-keepalive=60 | rejected_connections=0
=== [FIXED 2] CLIENT NO-EVICT &amp; CLIENT NO-TOUCH PROOF ===
NO-EVICT=OK | NO-TOUCH=OK
OBJECT IDLETIME: before=1s -&gt; after_admin_NO-TOUCH_GET=1s -&gt; after_normal_api_GET=0s
=== [FIXED 3] 3 AM CLIENT LIST FORENSICS &amp; INSTANT REVOCATION ===
clients_before_kill=9 | pubsub_clients=1
  group labflow-api|user=default: 1
  group labflow-leaker|user=leaker: 6
  group labflow-ops-admin|user=default: 1
  group labflow-sub|user=default: 1
After ACL SETUSER leaker off ONLY -&gt; open socket GET="still-reading" (STILL OPEN!)
After CLIENT KILL USER leaker -&gt; killed=6 | clients_after=3 | socket_error="Connection is closed."
=== [FIXED 4] POOL SIZING &amp; 3-LIMIT BUDGET ===
bad_plan:  total=16000 | osOk=false | capacityOk=false | safe=false
good_plan: total=72 | osOk=true | capacityOk=true | alertAt=5000 | safe=true</div>

<p><strong>Đạt khi:</strong> <code>NO-EVICT=OK | NO-TOUCH=OK</code> với <code>OBJECT IDLETIME</code> giữ nguyên sau lượt đọc của admin và về <code>0s</code> sau lượt đọc thường; gom nhóm <code>CLIENT LIST</code> chỉ đúng <code>labflow-leaker: 6</code>; <code>ACL SETUSER leaker off</code> đơn lẻ vẫn để socket sống còn <code>CLIENT KILL USER leaker</code> trả <code>killed=6</code> và hạ <code>clients_after=3</code>; và <code>good_plan</code> trả <code>safe=true | alertAt=5000</code>.</p>

<h4>Nhiệm vụ 6 (Bắt lỗi) — Kiểm toán bảo mật và vận hành script triển khai LabFlow trước giờ lên sóng</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm thật hiếm khi bạn cấu hình Redis từ trang giấy trắng — bạn thường thừa kế một script triển khai hoặc review pull request của đồng đội lúc 2 giờ sáng trước ngày mở bán. Nhiệm vụ này ghép trọn cả năm bài Chương 10 vào một bài kiểm toán trước go-live chứa <strong>năm lỗ hổng ẩn</strong>.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Chạy nguyên văn <code>node chay/rd-lab-10/khoi-dau/06-security-audit.mjs</code> và đọc kỹ năm dòng chẩn đoán <code>[FAIL]</code> trong output khởi đầu (<code>AUDIT RESULT: 0/5 passed</code>).</li>
  <li>Tự chẩn đoán và vá sạch năm lỗ hổng ẩn ở nửa trên của <code>chay/rd-lab-10/khoi-dau/06-security-audit.mjs</code> (<strong>không</strong> sửa khối kiểm toán phía dưới!). Dựa vào phạm vi bài học tương ứng với từng dòng <code>[FAIL]</code> để truy vết — chỉ mở Gợi ý 2 hoặc Gợi ý 3 khi thật sự bị kẹt:
    <ul>
      <li><strong>Check 1 &rarr; <a href="/courses/redis/learn?lessonSlug=rd-10-1-cau-hinh">Bài 10.1</a>:</strong> Giữ bền thay đổi cấu hình qua khởi động lại và trần bộ đệm đầu ra của khách.</li>
      <li><strong>Check 2 &rarr; <a href="/courses/redis/learn?lessonSlug=rd-10-2-phoi-ra-mang">Bài 10.2</a> &amp; <a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">10.3</a>:</strong> Độ mạnh mật khẩu xác thực và quyền truy cập ẩn danh của <code>default</code>.</li>
      <li><strong>Check 3 &rarr; <a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Bài 10.3</a> &amp; <a href="/courses/redis/learn?lessonSlug=rd-10-4-lam-cung">10.4</a>:</strong> Phạm vi khoá ít quyền nhất và thứ tự luật lệnh của <code>webapp</code>.</li>
      <li><strong>Check 4 &rarr; <a href="/courses/redis/learn?lessonSlug=rd-10-4-lam-cung">Bài 10.4</a>:</strong> Quyền hệ tệp trên thư mục/tệp cấu hình và làm cứng Docker Compose.</li>
      <li><strong>Check 5 &rarr; <a href="/courses/redis/learn?lessonSlug=rd-10-5-ket-noi">Bài 10.5</a>:</strong> Dò socket chết, đặt tên kết nối quản trị và cắt đứt ngay phiên đang mở khi thu hồi tài khoản.</li>
    </ul>
  </li>
</ol>

<pre><code class="language-bash"># 1. Chạy bộ kiểm toán khởi đầu (bắt đầu ở 0/5 passed)
node chay/rd-lab-10/khoi-dau/06-security-audit.mjs

# 2. Sửa chay/rd-lab-10/khoi-dau/06-security-audit.mjs tới khi cả 5 mục đều [PASS]
node chay/rd-lab-10/khoi-dau/06-security-audit.mjs</code></pre>

<p>Output khởi đầu (khi chưa sửa):</p>
<div class="out">[FAIL] Check 1 (10.1 Config drift): maxmemory-clients=0, slowlog=10000
[FAIL] Check 2 (10.2/10.3 Auth &amp; default): anonBlocked=false, strongAdminPw=false
[FAIL] Check 3 (10.3/10.4 Webapp ACL): cacheOk=true, flushBlocked=false, secretBlocked=false
[FAIL] Check 4 (10.4 Hardening): dir=0755, conf=0644, composeOk=false
[FAIL] Check 5 (10.5 Connections): keepalive=0, adminName=(empty), compSevered=false
AUDIT RESULT: 0/5 passed</div>

<p>Output mục tiêu (sau khi vá đủ 5 lỗ hổng):</p>
<div class="out">[PASS] Check 1 (10.1 Config drift): maxmemory-clients=5%, slowlog=5000
[PASS] Check 2 (10.2/10.3 Auth &amp; default): anonBlocked=true, strongAdminPw=true
[PASS] Check 3 (10.3/10.4 Webapp ACL): cacheOk=true, flushBlocked=true, secretBlocked=true
[PASS] Check 4 (10.4 Hardening): dir=0750, conf=0640, composeOk=true
[PASS] Check 5 (10.5 Connections): keepalive=60, adminName=labflow-audit-admin, compSevered=true
AUDIT RESULT: 5/5 passed</div>

<p><strong>Đạt khi:</strong> <code>chay/rd-lab-10/khoi-dau/06-security-audit.mjs</code> in <code>[PASS]</code> cho cả 5 mục và kết thúc bằng <code>AUDIT RESULT: 5/5 passed</code> mà không sửa khối kiểm toán bên dưới.</p>

<h3>⚠️ Lỗi hay gặp</h3>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Tưởng gắn <code>redis.conf</code> có <code>bind 127.0.0.1</code> vào Docker là an toàn.</strong> Hai lỗi độc lập chồng lên nhau ở đây: thứ nhất, ảnh <code>redis</code> chính thức chạy lệnh mặc định <code>redis-server</code> không tham số nên tệp <code>redis.conf</code> bạn gắn vào bị phớt lờ hoàn toàn trừ khi thêm rõ <code>command: ["redis-server", "/usr/local/etc/redis/redis.conf"]</code>; thứ hai, <code>ports: ["6379:6379"]</code> công bố cổng 6379 ra mọi giao diện <code>0.0.0.0</code> của VPS bất kể <code>bind</code> bên trong container ghi gì! Luôn kiểm chứng bằng thực tế (<code>ss -lntp | grep 6379</code>), gắn vào <code>127.0.0.1:6379:6379</code> (hoặc bỏ hẳn <code>ports:</code> để container gọi nhau qua mạng Docker nội bộ), và soi <code>INFO server</code> xem đúng <code>config_file</code> chưa.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Tự khoá chính mình khi tắt <code>default</code>, hoặc làm gãy <code>ioredis</code> / <code>SET</code> vì ACL chặt.</strong> Ba bẫy thực tế bắt gặp ngay trong lab này: (1) Nếu bạn đang kết nối bằng <code>default</code> mà gọi <code>ACL SETUSER default off -@all</code> <em>trước</em> khi <code>AUTH admin &lt;pw&gt;</code>, lệnh <code>ACL SAVE</code> ngay sau đó chết cứng với <code>NOPERM User default has no permissions to run the 'acl|save' command</code> — luôn tạo <code>admin</code>, đổi phiên qua <code>AUTH admin</code> rồi mới tắt <code>default</code> và lưu! (2) Trong Redis, <code>SET</code> thuộc nhóm <code>@slow</code> còn <code>PING</code> thuộc nhóm <code>@connection</code> — nên trừ <code>-@slow</code> sẽ cắt luôn <code>SET</code> nếu bạn không đặt <code>+set</code> ở <em>sau</em> <code>-@slow</code>, và healthcheck cần thêm <code>+ping</code>. (3) Mặc định <code>ioredis</code> tự gửi <code>INFO</code> (readyCheck), <code>CLIENT SETINFO</code> và <code>CLIENT SETNAME</code> khi mở kết nối — với người dùng ACL ít quyền, hãy truyền <code>enableReadyCheck: false</code> vào <code>new Redis(&hellip;)</code> (và cấp <code>+client|setname</code> nếu cần đặt tên mà không làm đầy <code>ACL LOG</code>).</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Chạy <code>ACL SETUSER u off</code> rồi tưởng kẻ xấu hay kết nối bị rò đã bị đá văng.</strong> Tắt một người dùng ACL chỉ chặn các kết nối <em>mới</em> và lượt xác thực lại; bất kỳ socket TCP nào đã xác thực trước đó vẫn tiếp tục chạy lệnh bình thường cho tới khi tự ngắt hoặc bị bạn chủ động cắt! Ở Nhiệm vụ 5 ta đã chứng minh socket <code>leaker</code> đang mở vẫn chạy <code>GET</code> ngon lành sau <code>ACL SETUSER leaker off</code>. Luôn ghép tắt tài khoản với <code>CLIENT KILL USER &lt;tên&gt;</code> và kiểm con số trả về khớp với <code>CLIENT LIST</code>. Ngoài ra, đừng bao giờ đọc kết quả <code>CONFIG GET a b</code> theo chỉ số mảng (<code>arr[1]</code>, <code>arr[3]</code>): Redis trả khoá theo thứ tự bảng băm nội bộ chứ không theo thứ tự tham số — luôn chuyển cặp khoá/giá trị sang object trước.</p>
</div>

<ul>
  <li><strong>Truyền mật khẩu bằng <code>redis-cli -a secret</code>:</strong> Triệu chứng — mật khẩu hiện rành rành trong <code>ps aux</code> với mọi người dùng trên máy và nằm mãi trong <code>~/.zsh_history</code> / <code>~/.bash_history</code>. Cách sửa — luôn truyền qua biến môi trường <code>REDISCLI_AUTH</code> hoặc tệp quyền <code>0600</code>.</li>
  <li><strong>Tăng <code>maxclients</code> mà quên tăng <code>ulimit -n</code>:</strong> Triệu chứng — <code>redis.conf</code> ghi <code>maxclients 10000</code> nhưng tầm ~990 kết nối là bắt đầu lỗi. Nguyên nhân — giới hạn mô tả tệp của hệ điều hành (<code>1024</code>) âm thầm hạ <code>maxclients</code> lúc khởi động. Cách sửa — nâng đồng bộ <code>LimitNOFILE=65535</code> (systemd) hoặc <code>ulimits.nofile</code> (Docker Compose) cùng <code>maxclients</code> và <code>net.core.somaxconn</code>.</li>
  <li><strong>Quên lưu thay đổi <code>CONFIG SET</code>:</strong> Triệu chứng — chỉnh nóng lúc chữa sự cố xong xuôi, vài tháng sau khởi động lại VPS thì lỗi cũ quay lại y hệt. Cách sửa — luôn gọi <code>CONFIG REWRITE</code> (đọc kỹ chữ <code>OK</code>), đưa tệp <code>redis.conf</code> vào git, và đặt cảnh báo giám sát các khoá cốt lõi bằng <code>CONFIG GET</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<details>
  <summary>Gợi ý 1 — Hướng nghĩ cho Nhiệm vụ 1–6</summary>
  <ul>
    <li><strong>Nhiệm vụ 1:</strong> Đổi mọi mảng phẳng <code>[k1, v1, k2, v2]</code> trả về từ <code>CONFIG GET</code> thành object bằng <code>pairsToObj(arr)</code> trước khi so sánh — đừng dựa vào vị trí phần tử.</li>
    <li><strong>Nhiệm vụ 2:</strong> Để gỡ hoàn toàn TCP, truyền <code>--port 0 --unixsocket &lt;đường-dẫn&gt; --unixsocketperm 770</code>; bên <code>ioredis</code> truyền <code>new Redis({ path: SOCK, password })</code> thay cho <code>host</code>/<code>port</code>.</li>
    <li><strong>Nhiệm vụ 3:</strong> Luật ACL áp từ trái sang phải bắt đầu từ con số không. Đặt nhóm rộng trước (<code>+@read +@write</code>), trừ nhóm nguy hiểm (<code>-@dangerous</code>), rồi mới đặt ngoại lệ cụ thể (<code>+set</code>, <code>+ping</code>) ở <em>cuối cùng</em>. Luôn tạo và kiểm <code>admin</code> trước khi tắt <code>default</code>.</li>
    <li><strong>Nhiệm vụ 4:</strong> Xoay vòng không downtime gồm đúng 3 nhịp: <code>ACL SETUSER webapp &gt;pwV2</code> &rarr; kiểm cả hai mật khẩu đều chạy &rarr; <code>ACL SETUSER webapp &lt;pwV1</code> + <code>ACL SAVE</code>.</li>
    <li><strong>Nhiệm vụ 5 &amp; 6:</strong> Đặt <code>enableReadyCheck: false</code> cho client <code>ioredis</code> ít quyền; nhớ rằng tắt người dùng ACL không tự đóng các socket đang mở; và ở Nhiệm vụ 6 hãy để ý chuyện gì xảy ra nếu bạn tắt <code>default</code> trong lúc vẫn đang kết nối bằng <code>default</code>, cũng như quyền tệp sau khi <code>CONFIG REWRITE</code> / <code>ACL SAVE</code> ghi đè tệp!</li>
  </ul>
</details>

<details>
  <summary>Gợi ý 2 — Đúng lệnh Redis và cú pháp API cần dùng</summary>
  <ul>
    <li><strong>So sánh &amp; ghi lại (Nhiệm vụ 1):</strong> <code>await redis.config('GET', '*')</code>, <code>await redis.config('SET', 'maxmemory', '512mb')</code>, <code>await redis.config('REWRITE')</code>.</li>
    <li><strong>Mật khẩu &amp; Unix socket (Nhiệm vụ 2):</strong> <code>const pw = await redis.acl('GENPASS', 256)</code>; <code>execFileSync('redis-cli', ['-s', SOCK, 'PING'], { env: { ...process.env, REDISCLI_AUTH: pw } })</code>; đọc quyền bát phân: <code>(fs.statSync(SOCK).mode &amp; 0o777).toString(8).padStart(4, '0')</code>.</li>
    <li><strong>Selector &amp; khoá theo chiều (Nhiệm vụ 3):</strong> <code>worker</code> nhận chuỗi <code>'(%R~labflow:config:* +get +mget)'</code> làm một tham số của <code>redis.acl('SETUSER', &hellip;)</code>; <code>reporter</code> dùng <code>'%R~labflow:metrics:*'</code>, <code>'%W~labflow:audit:*'</code>, <code>'+@read'</code>, <code>'-@dangerous'</code>, <code>'-@slow'</code>, <code>'-@blocking'</code>, <code>'+set'</code>.</li>
    <li><strong>NO-TOUCH &amp; KILL (Nhiệm vụ 5):</strong> <code>await admin.call('CLIENT', 'NO-EVICT', 'ON')</code>, <code>await admin.call('CLIENT', 'NO-TOUCH', 'ON')</code>, <code>await admin.object('IDLETIME', 'labflow:hot:room')</code>, <code>await admin.call('CLIENT', 'KILL', 'USER', 'leaker')</code>.</li>
    <li><strong>Nhiệm vụ 6 — Hướng vá chi tiết cho Check 1–5:</strong>
      <ul>
        <li><em>Check 1:</em> Thêm <code>maxmemory-clients 5%</code> vào <code>redis.conf</code> và gọi <code>await setup.config('REWRITE')</code> ngay sau <code>CONFIG SET slowlog-log-slower-than 5000</code>.</li>
        <li><em>Check 2:</em> Thay mật khẩu gõ cứng bằng <code>await setup.acl('GENPASS', 256)</code>, chuyển phiên setup sang <code>admin</code> bằng <code>await setup.auth('admin', adminPw)</code> <em>trước</em> khi chạy <code>ACL SETUSER default off -@all</code>, rồi gọi <code>await setup.acl('SAVE')</code>.</li>
        <li><em>Check 3:</em> Khoanh phạm vi <code>webapp</code> vào <code>~labflow:cache:* ~labflow:sess:*</code> và đặt <code>-@dangerous</code> <strong>sau</strong> <code>+@read +@write +@keyspace</code> (luật chạy từ trái sang phải!).</li>
        <li><em>Check 4:</em> Khoá quyền bằng <code>fs.chmodSync</code> thành <code>0750</code> (thư mục dữ liệu) và <code>0640</code> (<code>redis.conf</code>, <code>users.acl</code> — nhớ áp lại <code>0640</code> sau khi <code>CONFIG REWRITE</code>/<code>ACL SAVE</code> ghi lại tệp), đồng thời làm cứng <code>composeYaml</code> (<code>command: ["redis-server", "/usr/local/etc/redis/redis.conf"]</code>, <code>127.0.0.1:6379:6379</code>, <code>read_only: true</code>, <code>cap_drop: ["ALL"]</code>, <code>user</code> không phải root).</li>
        <li><em>Check 5:</em> Đặt <code>tcp-keepalive 60</code> trong <code>redis.conf</code>, gán <code>connectionName: 'labflow-audit-admin'</code> cho <code>admin</code>, và gọi <code>await admin.call('CLIENT', 'KILL', 'USER', 'compromised_svc')</code> ngay sau <code>ACL SETUSER compromised_svc off</code>.</li>
      </ul>
    </li>
  </ul>
</details>

<details>
  <summary>Gợi ý 3 — Khung các hàm cốt lõi (gần lời giải)</summary>
  <pre><code class="language-javascript">// Nhiệm vụ 1: so sánh CONFIG GET '*' đang chạy với máy chủ mặc định sạch
function diffAgainstDefault(liveObj, defaultObj, ignoreKeys = ['port', 'dir', 'pidfile', 'logfile']) {
  const skip = new Set(ignoreKeys);
  return Object.keys(liveObj).sort()
    .filter((k) =&gt; !skip.has(k) &amp;&amp; liveObj[k] !== defaultObj[k])
    .map((key) =&gt; ({ key, defVal: defaultObj[key] ?? '', liveVal: liveObj[key] }));
}

// Nhiệm vụ 5: tách từng dòng CLIENT LIST rồi gom nhóm theo name|user
function groupClientsByIdentity(rawClientList) {
  const counts = {};
  for (const line of rawClientList.trim().split('&#92;n')) {
    if (!line.trim()) continue;
    const f = {};
    for (const tok of line.split(' ')) {
      const i = tok.indexOf('=');
      if (i &gt; 0) f[tok.slice(0, i)] = tok.slice(i + 1);
    }
    const key = &#96;&#36;{f.name || '(unnamed)'}|user=&#36;{f.user || 'unknown'}&#96;;
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

// Nhiệm vụ 5: kiểm ngân sách kết nối theo 3 giới hạn
function planConnectionBudget({ poolPerWorker, extraBlockingPerWorker = 0, workersPerPod, pods, maxclients, osNofile }) {
  const totalNeeded = (poolPerWorker + extraBlockingPerWorker) * workersPerPod * pods;
  const osOk = osNofile &gt;= maxclients + 32;
  const capacityOk = totalNeeded &lt;= Math.floor(maxclients * 0.7);
  return { totalNeeded, osOk, capacityOk, alertAt: Math.floor(maxclients * 0.5), safe: osOk &amp;&amp; capacityOk };
}

// Nhiệm vụ 6: các thứ tự vá dễ vướng (tránh tự khoá, giữ 0640 sau rewrite/save, cắt socket đang mở)
await setup.config('REWRITE');
await setup.acl('SETUSER', 'admin', 'on', &#96;&gt;&#36;{adminPw}&#96;, '~*', '&amp;*', '+@all');
await setup.auth('admin', adminPw);
await setup.acl('SETUSER', 'webapp', 'on', &#96;&gt;&#36;{webPw}&#96;, '~labflow:cache:*', '~labflow:sess:*', '+@read', '+@write', '+@keyspace', '-@dangerous');
await setup.acl('SETUSER', 'default', 'off', '-@all');
await setup.acl('SAVE');
fs.chmodSync(CONF, 0o640);
fs.chmodSync(ACL_FILE, 0o640);
// ... về sau, ngay sau ACL SETUSER compromised_svc off:
await admin.call('CLIENT', 'KILL', 'USER', 'compromised_svc');</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1 — Thứ tự cấu hình, <code>redis.conf</code> chuẩn, diff mặc định, <code>CONFIG REWRITE</code> &amp; kiểm trôi dạt</td><td>1.5</td><td><code>01-config-drift-fixed.mjs</code> in <code>CONFIG REWRITE=OK</code> và <code>7/7 matched | mismatches=0</code> sau khởi động lại.</td></tr>
    <tr><td>Nhiệm vụ 2 — Phơi mạng, <code>ACL GENPASS 256</code>, <code>REDISCLI_AUTH</code>, Unix socket (<code>port 0</code>, <code>0770</code>), kiểm toán mạng</td><td>1.5</td><td><code>02-exposure-auth-fixed.mjs</code> in <code>entropy_bits=256</code>, <code>socket_perm=0770 | tcp_refused=true</code> và <code>good_posture: safe=true</code>.</td></tr>
    <tr><td>Nhiệm vụ 3 — 4 vai trò ACL ít quyền nhất (kèm selector + <code>%R~</code>/<code>%W~</code>), tắt <code>default</code>, <code>ACL LOG</code>, <code>users.acl</code> băm</td><td>2</td><td><code>03-acl-fixed.mjs</code> đạt đủ ma trận cho/chặn, ghi nhận lỗi trong <code>ACL LOG</code> và lưu <code>hasPlaintext=false | hasSha256Hash=true</code>.</td></tr>
    <tr><td>Nhiệm vụ 4 — ACL thay <code>rename-command</code>, xoay mật khẩu không downtime, quyền <code>0750</code>/<code>0640</code>, kiểm Compose 7 điểm</td><td>1.5</td><td><code>04-hardening-fixed.mjs</code> chứng minh 2 mật khẩu song song rồi cắt (<code>WRONGPASS</code>/<code>PONG</code>), quyền <code>0750</code>/<code>0640</code> và <code>7/7 passed</code>.</td></tr>
    <tr><td>Nhiệm vụ 5 — 3 giới hạn, chứng minh <code>NO-EVICT</code>/<code>NO-TOUCH</code>, gom <code>CLIENT LIST</code>, <code>CLIENT KILL USER</code>, tính cỡ gáo</td><td>1.5</td><td><code>05-connections-fixed.mjs</code> giữ nguyên <code>OBJECT IDLETIME</code> với <code>NO-TOUCH</code>, cắt đủ <code>6</code> kết nối rò và đạt <code>good_plan: safe=true</code>.</td></tr>
    <tr><td>Nhiệm vụ 6 — Kiểm toán và vá 5 lỗ hổng trước giờ lên sóng</td><td>2</td><td><code>06-security-audit.mjs</code> đi từ <code>0/5 passed</code> lên <code>AUDIT RESULT: 5/5 passed</code> mà không sửa phần kiểm toán.</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 6 nhiệm vụ chạy xanh trên Redis + Node.js thật, không để sót tiến trình hay tệp tạm.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details>
  <summary>Chỉ mở sau khi làm xong</summary>
  <p>Lời giải chạy thật đầy đủ nằm trong <code>chay/rd-lab-10/giai/01-config-drift-fixed.mjs</code> tới <code>06-security-audit-fixed.mjs</code> (có thể chạy một lượt cả 12 script khởi đầu + lời giải bằng <code>node chay/rd-lab-10/giai/run-all.mjs</code>). Dưới đây là các đoạn lời giải cốt lõi của Nhiệm vụ 3, 4 và 6 kèm output đã chạy thật và lý do đằng sau từng quyết định.</p>

  <p><strong>1. ACL ít quyền nhất + selector + <code>%R~</code>/<code>%W~</code> + <code>ACL LOG</code> (từ <code>giai/03-acl-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// Luôn tạo admin TRƯỚC khi tắt default!
await bootstrap.acl('SETUSER', 'admin', 'on', &#96;&gt;&#36;{adminPw}&#96;, '~*', '&amp;*', '+@all');
await bootstrap.acl(
  'SETUSER', 'webapp', 'on', &#96;&gt;&#36;{webPw}&#96;,
  '~labflow:cache:*', '~labflow:sess:*', '&amp;labflow:events:*',
  '+@read', '+@write', '+@keyspace', '-@dangerous'
);
await bootstrap.acl(
  'SETUSER', 'worker', 'on', &#96;&gt;&#36;{workerPw}&#96;,
  '~labflow:jobs:*', '+@read', '+@write', '-@dangerous',
  '(%R~labflow:config:* +get +mget)'
);
// Thứ tự trái-sang-phải: SET nằm trong @slow nên +set PHẢI đặt sau -@slow
await bootstrap.acl(
  'SETUSER', 'reporter', 'on', &#96;&gt;&#36;{reportPw}&#96;,
  '%R~labflow:metrics:*', '%W~labflow:audit:*',
  '+@read', '-@dangerous', '-@slow', '-@blocking', '+set'
);
await bootstrap.acl('SETUSER', 'default', 'off', '-@all');</code></pre>

  <p><strong>2. Xoay vòng mật khẩu không downtime &amp; kiểm toán Docker Compose 7 tiêu chí (từ <code>giai/04-hardening-fixed.mjs</code>):</strong></p>
  <pre><code class="language-javascript">// Bước 1: thêm mật khẩu mới trong khi mật khẩu cũ vẫn hợp lệ (cửa sổ deploy cuốn chiếu)
await admin.acl('SETUSER', 'webapp', &#96;&gt;&#36;{pwV2}&#96;);
// ... triển khai các pod Express với pwV2; cả pod cũ và mới đều kết nối mượt ...
// Bước 2: gỡ mật khẩu cũ và lưu tệp users.acl dạng băm
await admin.acl('SETUSER', 'webapp', &#96;&lt;&#36;{pwV1}&#96;);
await admin.acl('SAVE');

// Kiểm toán Docker Compose đã làm cứng (Bài 10.4)
function auditComposeHardening(yamlText) {
  const hasPorts = /ports&#92;s*:/i.test(yamlText);
  const hasWildcardPort = /["']&#92;s*6379:6379&#92;s*["']|-&#92;s*6379:6379/.test(yamlText);
  const checks = {
    pinnedImage: /image:&#92;s*redis:[0-9]+/.test(yamlText) &amp;&amp; !/image:&#92;s*redis:latest/.test(yamlText),
    passesConfigCommand: /command:&#92;s*&#92;[.*"redis-server".*redis&#92;.conf.*&#92;]/.test(yamlText),
    nonRootUser: /user:&#92;s*["']?(?!0&#92;b|root&#92;b)&#92;d+:&#92;d+/.test(yamlText),
    readOnlyFs: /read_only:&#92;s*true/.test(yamlText),
    dropCapsNoNewPriv: /cap_drop:.*ALL/s.test(yamlText) &amp;&amp; /no-new-privileges:true/.test(yamlText),
    safePorts: !hasPorts || (!hasWildcardPort &amp;&amp; /127&#92;.0&#92;.0&#92;.1:6379:6379/.test(yamlText)),
    resourceLimits: /mem_limit:&#92;s*&#92;S+/.test(yamlText) &amp;&amp; /nofile:/.test(yamlText),
  };
  return { passed: Object.values(checks).filter(Boolean).length, total: 7, checks };
}</code></pre>

  <p><strong>3. Vá trọn 5 lỗ hổng trong kiểm toán trước go-live (từ <code>giai/06-security-audit-fixed.mjs</code>):</strong></p>
  <table>
    <thead>
      <tr><th>Mục kiểm</th><th>Bài học</th><th>Lỗ hổng ẩn</th><th>Cách vá chuẩn</th></tr>
    </thead>
    <tbody>
      <tr><td>Check 1</td><td>10.1</td><td><code>maxmemory-clients 0</code> và <code>CONFIG SET slowlog-log-slower-than 5000</code> bị mất sau khi khởi động lại.</td><td>Đặt <code>maxmemory-clients 5%</code> trong <code>redis.conf</code> và gọi <code>CONFIG REWRITE</code> ngay sau <code>CONFIG SET</code>.</td></tr>
      <tr><td>Check 2</td><td>10.2 / 10.3</td><td>Mật khẩu gõ cứng yếu và vẫn để mở <code>default on nopass</code>.</td><td>Sinh mật khẩu 256-bit bằng <code>ACL GENPASS 256</code>, đổi phiên sang <code>await setup.auth('admin', adminPw)</code> rồi mới tắt <code>default off -@all</code> và chạy <code>ACL SAVE</code>.</td></tr>
      <tr><td>Check 3</td><td>10.3 / 10.4</td><td><code>webapp</code> có <code>~*</code> và viết ngược thứ tự <code>-@dangerous +@all</code>.</td><td>Khoanh phạm vi <code>~labflow:cache:* ~labflow:sess:*</code> và đặt <code>-@dangerous</code> sau <code>+@read +@write +@keyspace</code>.</td></tr>
      <tr><td>Check 4</td><td>10.4</td><td>Quyền tệp <code>0755</code>/<code>0644</code> ai cũng đọc được và Compose chưa làm cứng.</td><td><code>chmodSync</code> <code>0750</code>/<code>0640</code> (áp lại <code>0640</code> sau rewrite/save) và thêm rõ <code>command:</code>, <code>127.0.0.1:6379:6379</code>, <code>read_only: true</code>, <code>cap_drop: ["ALL"]</code>, <code>user</code> không phải root.</td></tr>
      <tr><td>Check 5</td><td>10.5</td><td><code>tcp-keepalive 0</code>, kết nối admin vô danh và socket <code>compromised_svc</code> vẫn sống sau <code>ACL off</code>.</td><td>Đặt <code>tcp-keepalive 60</code>, thêm <code>connectionName: 'labflow-audit-admin'</code>, và gọi <code>CLIENT KILL USER compromised_svc</code> ngay sau <code>ACL SETUSER off</code>.</td></tr>
    </tbody>
  </table>
  <pre><code class="language-javascript">// Vá 1: lưu slowlog bằng CONFIG REWRITE (và đặt maxmemory-clients 5% + tcp-keepalive 60 trong redis.conf)
await setup.config('SET', 'slowlog-log-slower-than', '5000');
await setup.config('REWRITE');

// Vá 2: sinh mật khẩu 256-bit và chuyển sang AUTH admin TRƯỚC khi tắt default!
const adminPw = await setup.acl('GENPASS', 256);
const webPw = await setup.acl('GENPASS', 256);
const compPw = await setup.acl('GENPASS', 256);
await setup.acl('SETUSER', 'admin', 'on', &#96;&gt;&#36;{adminPw}&#96;, '~*', '&amp;*', '+@all');
await setup.auth('admin', adminPw);

// Vá 3: webapp ít quyền nhất với -@dangerous đặt SAU +@read +@write
await setup.acl(
  'SETUSER', 'webapp', 'on', &#96;&gt;&#36;{webPw}&#96;,
  '~labflow:cache:*', '~labflow:sess:*',
  '+@read', '+@write', '+@keyspace', '-@dangerous'
);
await setup.acl('SETUSER', 'compromised_svc', 'on', &#96;&gt;&#36;{compPw}&#96;, '~labflow:*', '+@read', '+@write', '+ping', '+client|setname', '-@dangerous');
await setup.acl('SETUSER', 'default', 'off', '-@all');
await setup.acl('SAVE');
// Vá 4: giữ chặt quyền 0640 sau khi CONFIG REWRITE / ACL SAVE ghi lại tệp
fs.chmodSync(CONF, 0o640);
fs.chmodSync(ACL_FILE, 0o640);

// Vá 5: đặt tên kết nối quản trị + cắt đứt ngay socket bị thu hồi (ACL off + CLIENT KILL USER)
await admin.acl('SETUSER', 'compromised_svc', 'off');
await admin.call('CLIENT', 'KILL', 'USER', 'compromised_svc');</code></pre>

  <p>Output đã xác minh từ <code>giai/06-security-audit-fixed.mjs</code>:</p>
  <div class="out">[PASS] Check 1 (10.1 Config drift): maxmemory-clients=5%, slowlog=5000
[PASS] Check 2 (10.2/10.3 Auth &amp; default): anonBlocked=true, strongAdminPw=true
[PASS] Check 3 (10.3/10.4 Webapp ACL): cacheOk=true, flushBlocked=true, secretBlocked=true
[PASS] Check 4 (10.4 Hardening): dir=0750, conf=0640, composeOk=true
[PASS] Check 5 (10.5 Connections): keepalive=60, adminName=labflow-audit-admin, compSevered=true
AUDIT RESULT: 5/5 passed</div>

  <p><strong>Vì sao từng quyết định đều quan trọng:</strong> (1) Đổi phiên sang <code>AUTH admin</code> trước khi gọi <code>ACL SETUSER default off -@all</code> giúp bạn không tự khoá mình ngay trước lệnh <code>ACL SAVE</code>; (2) Gọi lại <code>chmod 0640</code> bảo đảm các tệp vừa được ghi lại không rơi về quyền mặc định ai cũng đọc được; (3) Đặt <code>enableReadyCheck: false</code> cho client ACL hạn chế tránh cảnh báo thừa và rác <code>INFO</code> trong <code>ACL LOG</code>; và (4) Ghép <code>ACL SETUSER off</code> với <code>CLIENT KILL USER</code> thu hẹp cửa sổ thu hồi từ "đợi kẻ tấn công tự ngắt" xuống còn vài mili-giây.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Bật TLS hai chiều (mTLS) trên cổng riêng (Bài 10.2):</strong> Tạo một CA tự ký cùng cặp chứng chỉ máy chủ và khách bằng <code>openssl</code> (trên máy bạn), chạy Redis với <code>--port 0 --tls-port 6380 --tls-cert-file &hellip; --tls-key-file &hellip; --tls-ca-cert-file &hellip; --tls-auth-clients yes</code>, rồi xác minh khách không trình chứng chỉ do CA ký bị từ chối ngay ở bước bắt tay TLS còn khách có chứng chỉ hợp lệ nhận <code>PONG</code>. <strong>Đạt khi:</strong> <code>redis-cli --tls --cacert ca.crt -p 6380 PING</code> (thiếu chứng chỉ khách) thất bại, trong khi thêm <code>--cert client.crt --key client.key</code> trả về <code>PONG</code>.</li>
  <li><strong>Người dùng giám sát chỉ-đọc ở mức lệnh con (Bài 10.3):</strong> Tạo tài khoản <code>prometheus_exporter</code> chỉ được chạy <code>+ping</code>, <code>+info</code>, <code>+config|get</code>, <code>+slowlog|get</code> và <code>+latency|latest</code>, nhưng bị chặn <code>config|set</code>, <code>get</code> và <code>keys</code>. <strong>Đạt khi:</strong> <code>CONFIG GET maxmemory</code> thành công, còn <code>CONFIG SET maxmemory 1gb</code> và <code>GET labflow:cache:rooms</code> đều trả <code>NOPERM</code>.</li>
  <li><strong>Bộ canh chừng (watchdog) tự săn rò kết nối lúc 3 giờ sáng (Bài 10.5):</strong> Viết script Node.js cứ 5 giây đọc <code>INFO clients</code> và <code>CLIENT LIST</code> trên một máy chủ thử nghiệm; nếu <code>connected_clients &gt; 0.5 * maxclients</code> (hoặc có nhóm khách không phải Pub/Sub rảnh <code>idle &gt; 60</code> với số lượng &gt; 5), in ra nhóm <code>name|user|addr</code> đứng đầu và tuỳ chọn chạy <code>CLIENT KILL MAXAGE 60 TYPE normal SKIPME yes</code> (Redis 7.4+). <strong>Đạt khi:</strong> Mở 10 socket rảnh làm cảnh báo kích hoạt và chỉ cắt đúng các socket thường bị rảnh, giữ nguyên watchdog cùng các kết nối Pub/Sub.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Tương ứng việc gì ở công ty:</strong> Mọi nhiệm vụ trong lab này khớp trực tiếp với danh mục kiểm trước go-live (production readiness checklist), kiểm toán bảo mật, PR làm cứng Docker Compose, quy trình xoay vòng bí mật (secret rotation runbook), và trực sự cố on-call cho backend Express/Spring Boot gọi Redis trên VPS hoặc Kubernetes.</p>
<ol>
  <li><strong>Câu phỏng vấn 1: "Bên anh đã ghi <code>bind 127.0.0.1</code> trong <code>redis.conf</code>, mount vào container Redis chạy <code>-p 6379:6379</code>, và đặt thêm <code>requirepass</code>. Vậy đã an toàn chưa?"</strong><br><em>Trả lời mẫu:</em> Chưa — đang có ba lỗ hổng độc lập. Thứ nhất, ảnh Redis chính thức bỏ qua tệp <code>redis.conf</code> gắn vào trừ khi truyền rõ qua <code>command: ["redis-server", "/đường-dẫn/redis.conf"]</code>. Thứ hai, <code>-p 6379:6379</code> công bố cổng 6379 ra <code>0.0.0.0</code> của máy chủ vật lý (phải sửa thành <code>127.0.0.1:6379:6379</code> hoặc bỏ hẳn <code>ports:</code> để dùng mạng Docker nội bộ). Thứ ba, <code>requirepass</code> chỉ đặt mật khẩu cho <code>default</code> vốn giữ <code>+@all ~* &amp;*</code> — cần tạo người dùng ACL ít quyền nhất cho từng dịch vụ, tắt <code>default</code>, và kiểm chứng bằng <code>ss -lntp</code> cùng <code>INFO server</code>.</li>
  <li><strong>Câu phỏng vấn 2: "Làm sao xoay vòng một mật khẩu Redis bị lộ cho API Node.js mà không gây downtime, đồng thời cắt đứt ngay kết nối đang mở của kẻ xấu?"</strong><br><em>Trả lời mẫu:</em> ACL của Redis cho phép một người dùng giữ nhiều mật khẩu cùng lúc. Đầu tiên, sinh bí mật 256-bit bằng <code>ACL GENPASS 256</code> và thêm bằng <code>ACL SETUSER webapp &gt;newPw</code> để cả mật khẩu cũ lẫn mới cùng hoạt động trong lúc deploy cuốn chiếu. Khi mọi instance đã chuyển sang <code>newPw</code>, gỡ mật khẩu lộ bằng <code>ACL SETUSER webapp &lt;oldPw</code> và gọi <code>ACL SAVE</code>. Để cắt ngay socket đã xác thực từ trước bằng mật khẩu cũ, gọi tiếp <code>CLIENT KILL USER webapp</code> (hoặc <code>CLIENT KILL ID &lt;id&gt;</code> theo IP khả nghi từ <code>CLIENT LIST</code>), vì chỉ gỡ mật khẩu hay tắt ACL không tự ngắt các socket đang mở sẵn.</li>
  <li><strong>Câu phỏng vấn 3: "Biểu đồ <code>connected_clients</code> cứ tăng dần qua đêm dù lưu lượng giảm, rồi đột nhiên ứng dụng báo <code>max number of clients reached</code> trong khi <code>redis.conf</code> đặt <code>maxclients 10000</code>. Bạn chẩn đoán ra sao?"</strong><br><em>Trả lời mẫu:</em> Kiểm hai việc song song. Thứ nhất, đối chiếu <code>INFO clients</code> và log khởi động với <code>ulimit -n</code> — nếu trần mô tả tệp của hệ điều hành là <code>1024</code>, Redis đã âm thầm hạ <code>maxclients</code> xuống còn ~990. Thứ hai, đường <code>connected_clients</code> chỉ đi lên không tụt qua đêm là dấu hiệu rò kết nối từ phía ứng dụng (như tạo <code>new Redis()</code> hay gọi <code>duplicate()</code> trong route handler mà quên đóng). Chạy <code>CLIENT LIST</code>, gom nhóm theo <code>name</code>, <code>user</code> và <code>addr</code>, tìm các nhóm có <code>age</code> lớn và <code>idle</code> lớn; cắt bằng <code>CLIENT KILL</code>, chuẩn hoá lại client có tên dùng chung (1 kết nối mỗi worker Node + bản duplicate riêng cho blocking/PubSub), và đặt cảnh báo ở mức 50% <code>maxclients</code>.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Config drift (trôi dạt cấu hình)</span><span class="v">Tình trạng cấu hình đang chạy qua <code>CONFIG SET</code> lệch khỏi tệp <code>redis.conf</code> trên đĩa; khép vòng bằng <code>CONFIG REWRITE</code>.</span></div>
  <div class="kv"><span class="k">ACL GENPASS 256 (sinh mật khẩu ngẫu nhiên)</span><span class="v">Sinh bí mật 64 ký tự hex (256 bit entropy) chống lại tốc độ dò cạn <code>AUTH</code> hàng chục nghìn lượt/giây của Redis.</span></div>
  <div class="kv"><span class="k">Unix domain socket (socket cục bộ qua tệp)</span><span class="v">Kênh giao tiếp cục bộ (<code>port 0</code>, <code>unixsocketperm 770</code>) gỡ bỏ hoàn toàn phơi bày TCP và giảm độ trễ khi chung máy.</span></div>
  <div class="kv"><span class="k">ACL Selector (bộ chọn quyền bổ sung)</span><span class="v">Nhóm luật trong ngoặc của Redis 7.0 <code>(%R~tiền_tố:* +get)</code> cấp thêm một tập quyền độc lập thứ hai trên cùng người dùng.</span></div>
  <div class="kv"><span class="k">ACL LOG (nhật ký từ chối ACL)</span><span class="v">Bộ đệm vòng ghi lại mọi lệnh/khoá bị chặn kèm tên người dùng, lý do, đối tượng và thông tin khách — công cụ vàng khi đưa ACL vào chạy.</span></div>
  <div class="kv"><span class="k">CLIENT NO-TOUCH / NO-EVICT (cờ bảo vệ phiên quản trị)</span><span class="v">Giúp lượt đọc gỡ lỗi không làm lệch LRU/LFU và bảo vệ kết nối quản trị khỏi bị đẩy khi vượt <code>maxmemory-clients</code>.</span></div>
  <div class="kv"><span class="k">Ba giới hạn kết nối (three coupled limits)</span><span class="v"><code>ulimit -n</code> (mô tả tệp hệ điều hành), <code>maxclients</code> và <code>tcp-backlog</code>/<code>somaxconn</code> — phải nâng cả ba cùng lúc, không thì tầng thấp nhất âm thầm thắng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Chặn trôi cấu hình từ gốc:</strong> giữ <code>redis.conf</code> trong git, kiểm tệp thật sự đã nạp bằng <code>INFO server</code>, luôn gọi <code>CONFIG REWRITE</code> sau mọi <code>CONFIG SET</code> chữa cháy, và so với máy chủ mặc định sạch khi tiếp nhận máy cũ.</li>
  <li><strong>Phòng thủ nhiều lớp thắng mọi dòng cấu hình đơn lẻ:</strong> giữ Redis ngoài tầm với của Internet (loopback, mạng riêng, hoặc Unix socket <code>port 0</code>), xác thực bằng mật khẩu 256-bit từ <code>ACL GENPASS</code> qua <code>REDISCLI_AUTH</code>, và xác minh bằng <code>ss -lntp</code> thay vì tin tệp cấu hình.</li>
  <li><strong>Thu hẹp từng danh tính và cho <code>default</code> nghỉ hưu:</strong> tách dịch vụ thành người dùng ACL ít quyền nhất theo thứ tự trái-sang-phải, dùng <code>%R~</code>/<code>%W~</code> và selector; soi lỗi qua <code>ACL LOG</code>; và chuyển sang <code>AUTH admin</code> trước khi tắt <code>default</code> rồi <code>ACL SAVE</code>.</li>
  <li><strong>Làm cứng tiến trình &amp; container, xoay vòng bí mật nhẹ nhàng:</strong> thay <code>rename-command</code> toàn cục bằng ACL, xoay mật khẩu không downtime (<code>&gt;mới</code> &rarr; <code>&lt;cũ</code>), khoá quyền <code>0750</code>/<code>0640</code>, và truyền rõ <code>redis.conf</code> trong Docker Compose đã làm cứng.</li>
  <li><strong>Quản trị kết nối có ngân sách rõ ràng:</strong> khớp <code>ulimit -n</code>/<code>maxclients</code>/<code>somaxconn</code>, đặt <code>timeout 0</code> + <code>tcp-keepalive 60</code>, đặt tên mọi kết nối, bảo vệ phiên gỡ lỗi bằng <code>NO-EVICT</code>/<code>NO-TOUCH</code>, và luôn ghép <code>ACL SETUSER off</code> với <code>CLIENT KILL USER</code>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tra cứu lệnh Redis chính thức</span><span class="lc-sub">Cú pháp và cờ đầy đủ của CONFIG GET/SET/REWRITE, ACL SETUSER/LOG/SAVE/GENPASS và CLIENT LIST/KILL/NO-TOUCH/NO-EVICT.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu thư viện ioredis</span><span class="lc-sub">Tuỳ chọn kết nối cho tài khoản ACL, đường dẫn Unix domain socket, connectionName, duplicate() và enableReadyCheck.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js chính thức</span><span class="lc-sub">Tra cứu quyền tệp node:fs (chmodSync/statSync), socket TCP thô node:net và truyền biến môi trường trong child_process.</span></span>
</a>
</div>
`,
};
