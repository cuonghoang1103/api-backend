/**
 * redis — 🧪 Lab 5 — LabFlow hashes, bucketing, modeling, HEXPIRE & production patterns / 🧪 Lab 5 — Hash, chia gáo tiết kiệm RAM, mô hình hoá, HEXPIRE và 4 khuôn thực tế cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-redis/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/rd-lab-5.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T20:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-redis/chay/rd-lab-5/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 5 — LabFlow hashes, bucketing, modeling, HEXPIRE & production patterns|||🧪 Lab 5 — Hash, chia gáo tiết kiệm RAM, mô hình hoá, HEXPIRE và 4 khuôn thực tế cho LabFlow",
  slug: "rd-lab-5",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Tự tay xử lý 6 bài toán thực chiến chương 5 trên Redis thật và ioredis: diệt lỗi lost update chuỗi JSON bằng HSET/HINCRBY và thay HGETALL bằng HMGET/HSCAN NOVALUES, cắt 2,8 lần RAM cho 50.000 cảm biến IoT bằng mẹo chia gáo listpack và kiểm toán MEMORY USAGE SAMPLES 0, đo 3 mô hình đối tượng cùng kỹ thuật làm phẳng, làm chủ 5 mã trả về HEXPIRE và sự kiện hexpired trên Redis 7.4+, dựng 4 khuôn Hash thực tế (phiên thu hồi được, giỏ mượn không âm, thống kê có trần, cấu hình nạp nóng), rồi bắt 4 lỗi âm thầm trong PR sự cố.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lab 5 · Hashes, Bucketing, Object Modeling &amp; HEXPIRE</span>
<h2>Model LabFlow objects with Redis Hashes, cut IoT RAM by bucketing, and master HEXPIRE</h2>
<p class="lead">One week before LabFlow's staging demo, your object-caching and session layer breaks in six quiet ways: two concurrent JSON string updates erase student check-ins while <code>HGETALL</code> stalls Redis for ~101 ms; 50,000 flat IoT sensor keys chew 2.8&times; more RAM than bucketed <code>listpack</code> hashes; one 80-byte value permanently promotes a hash to <code>hashtable</code>; a teammate passes <code>HEXPIRE 0</code> trying to remove a TTL and deletes active session tokens; a borrow cart underflows to <code>-4</code>; and an unbounded URL dimension blows up the daily analytics hash. In this hands-on lab you reproduce every failure on real Redis and build the production fixes.</p>

<h3>🎬 Scenario</h3>
<p>Continuing directly from <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-3">Lab 3</a>, and <a href="/courses/redis/learn?lessonSlug=rd-lab-4">Lab 4</a>, your team runs <strong>LabFlow</strong> (the SWP391 campus lab-room booking, IoT equipment lending, and AI assistant platform) on a shared 6 GB RAM VPS alongside Next.js, Express, and PostgreSQL. Staging load tests open six urgent tickets:</p>
<ul>
  <li><strong>Lost updates, <code>HGETALL</code> freezes, and truthy <code>"false"</code> flags:</strong> Updating a student's profile bio in Node while the check-in worker increments <code>checkins</code> on the same JSON string silently erases the check-in; an admin page calls <code>HGETALL</code> on a 150,000-field audit hash (~101 ms single-thread stall); and storing <code>"false"</code> in a config hash makes <code>if (raw.autoApprove)</code> evaluate to <code>true</code> (<a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Lesson 5.1</a>).</li>
  <li><strong>Bloated IoT sensor RAM &amp; silent <code>hashtable</code> promotion:</strong> Storing 50,000 IoT sensor readings as 50,000 top-level string keys pays per-key metadata overhead 50,000 times (~4.8 MB vs ~1.7 MB when bucketed 100-per-hash); meanwhile, adding one 80-byte note or exceeding <code>hash-max-listpack-entries</code> permanently promotes a bucket to <code>hashtable</code>, and running <code>--bigkeys</code> points at the wrong culprit (<a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Lesson 5.2</a>).</li>
  <li><strong>Ad-hoc object schemas &amp; un-scannable keys:</strong> Teammates argue over JSON string vs Hash vs split keys without measuring RAM, invent messy nested keys like <code>tags.0</code>, and mix naming styles so <code>SCAN MATCH</code> fails during 2 AM cleanups (<a href="/courses/redis/learn?lessonSlug=rd-5-3-mo-hinh-doi-tuong">Lesson 5.3</a>).</li>
  <li><strong>Broken per-field TTLs with <code>HEXPIRE</code>:</strong> A developer omits <code>FIELDS</code>, passes <code>HEXPIRE 0</code> expecting "no expiry" (instantly deleting the token with return code <code>2</code>), lumps <code>HTTL</code> <code>-1</code> (persistent) and <code>-2</code> (missing) together, and deploys without a Redis &ge; 7.4 version check (<a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Lesson 5.4</a>).</li>
  <li><strong>Production Hash patterns failing under edge cases:</strong> Sessions lack a reverse index so "log out all devices" cannot work; the equipment borrow cart lets <code>HINCRBY -5</code> drop stock to <code>-4</code>; daily stats accept arbitrary user URLs and explode past <code>listpack</code>; and hot-reloadable config breaks on an empty Redis or missed Pub/Sub events (<a href="/courses/redis/learn?lessonSlug=rd-5-5-hash-thuc-te">Lesson 5.5</a>).</li>
  <li><strong>2 AM mystery PR audit:</strong> A teammate submits an unannotated PR combining four silent Chapter 5 bugs that pass small unit tests. You must diagnose each with live Redis inspection and ship the fix.</li>
</ul>
<p><strong>Estimated time:</strong> 75–100 minutes. This lab drills every lesson of Chapter 5: <a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">5.1 Hashes &amp; per-field atomicity</a>, <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">5.2 Encoding &amp; memory bucketing</a>, <a href="/courses/redis/learn?lessonSlug=rd-5-3-mo-hinh-doi-tuong">5.3 Object modeling</a>, <a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">5.4 HEXPIRE per-field TTL</a>, and <a href="/courses/redis/learn?lessonSlug=rd-5-5-hash-thuc-te">5.5 Four production Hash patterns</a>.</p>

<div class="callout ok"><p><strong>Everyday analogy — a labeled filing binder versus photocopying a whole book.</strong> Storing an object as a <strong>JSON string</strong> is like gluing every page into one bound book: to fix one phone number, you must photocopy the entire book, edit one line, and put it back — if a colleague edited page 2 at the same time, whoever puts their book back last silently wipes the other's edit. A Redis <strong>Hash</strong> is a ring binder with labeled tabs: you swap one tab (<code>HSET</code>) or tally one counter (<code>HINCRBY</code>) without touching any other tab. <strong><code>listpack</code></strong> is a slim stapled booklet (zero folders, almost zero overhead), while <strong><code>hashtable</code></strong> is a steel filing cabinet giving every sheet its own metal drawer (fast <code>O(1)</code> lookup, heavy per-sheet overhead — and once Redis moves a binder into a steel cabinet, it never staples it back automatically). Finally, <strong><code>HEXPIRE</code></strong> is sticking an individual expiry date on just the temporary visitor pass inside the binder instead of shredding the entire employee folder.</p></div>

<div class="note-ct"><p><strong>Real production parallel on cuongthai.com:</strong> cuongthai.com runs Next.js, Express, PostgreSQL, and Redis together on a single 6 GB RAM VPS — where memory exhaustion once killed containers with <code>Exited (137)</code>. Applying Hash bucketing and staying under <code>listpack</code> limits keeps small objects compact instead of wasting gigabytes on top-level key overhead. Likewise, cuongthai.com's AI gateway maps "task &rarr; model" via runtime configuration without redeploying code, and after the <code>10/10/2026</code> staging-leak incident the team strictly isolates runtime behavior config from secrets/credentials: feature flags belong in Redis hashes, while API keys and tokens stay strictly in environment variables.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Hash Core (5.1)</span><span class="lz-v">Per-field atomic <code>HSET</code>/<code>HINCRBY</code>/<code>HSETNX</code> (no JSON lost updates) + <code>HMGET</code>/<code>HSCAN NOVALUES</code>/<code>HRANDFIELD</code> + single typed parser</span></div>
  <div class="lz-layer"><span class="lz-k">Memory (5.2)</span><span class="lz-v"><code>listpack</code> vs one-way <code>hashtable</code> limits (<code>CONFIG GET</code>) + 100-per-hash bucketing (2.8&times; less RAM) + <code>MEMORY USAGE SAMPLES 0</code></span></div>
  <div class="lz-layer"><span class="lz-k">Modeling (5.3)</span><span class="lz-v">Live JSON vs Hash vs Split measurement + 3-question selector + dotted flattening vs JSON sub-field + <code>type:id:aspect</code> &amp; <code>v2:</code> schema</span></div>
  <div class="lz-layer"><span class="lz-k">HEXPIRE (5.4)</span><span class="lz-v">Startup &ge; 7.4 guard + all 5 codes (<code>-2/-1/0/1/2</code>) + single-flag <code>NX|GT</code> + <code>HPERSIST</code> + <code>listpackex</code> + <code>hexpired</code>/<code>del</code> events</span></div>
  <div class="lz-layer"><span class="lz-k">4 Patterns (5.5)</span><span class="lz-v">Revocable sessions (sliding TTL + reverse index) + non-negative borrow cart + allowlisted daily stats + hot-reload config + fallback</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you can say:</p>
<ul>
  <li>I can eliminate concurrent JSON lost updates using per-field atomic <code>HSET</code>, <code>HINCRBY</code>, and <code>HSETNX</code>, replace dangerous <code>HGETALL</code> calls with <code>HMGET</code>, <code>HSCAN ... NOVALUES</code> (Redis 7.4+), and <code>HRANDFIELD</code>, and centralize string-to-type coercion (<code>=== '1'</code>, distinguishing empty <code>""</code> from unset via <code>HEXISTS</code>).</li>
  <li>I can inspect <code>hash-max-listpack-entries</code> and <code>hash-max-listpack-value</code>, prove one-way promotion to <code>hashtable</code>, rebuild a promoted hash back to <code>listpack</code>, slash RAM on 50,000 small records using 100-per-hash bucketing, and find true RAM culprits with <code>MEMORY USAGE ... SAMPLES 0</code> and <code>--memkeys</code>.</li>
  <li>I can benchmark JSON string, Hash, and split keys on real data, choose the right object model using the three decision questions, flatten nested attributes cleanly (dotted fields vs JSON sub-field, arrays in separate Sets), and enforce a <code>type:id:aspect</code> + versioned key schema.</li>
  <li>I can guard against deploying <code>HEXPIRE</code> to Redis &lt; 7.4, interpret all five return codes (<code>-2</code>, <code>-1</code>, <code>0</code>, <code>1</code>, <code>2</code>), use single condition flags (<code>NX</code>/<code>XX</code>/<code>GT</code>/<code>LT</code>) and <code>HPERSIST</code> safely, capture <code>hexpired</code> + <code>del</code> events on last-field expiry, and build bucketed caches, self-cleaning rate-limit buckets, and scheduled feature flags.</li>
  <li>I can ship all four production Hash patterns safely (revocable sessions, non-negative carts, bounded daily analytics, and hot-reloadable config with code defaults, dedicated subscriber, and periodic fallback) and audit a broken PR at 2 AM.</li>
</ul>
<div class="callout ok"><p><strong>Lab-wide done-when:</strong> All four incident scripts (<code>01-hash-basics-buggy.mjs</code>, <code>02-encoding-bucketing-buggy.mjs</code>, <code>04-hexpire-field-ttl-buggy.mjs</code>, <code>05-hash-patterns-buggy.mjs</code>) reproduce their documented failures; all six solution/audit scripts exit with code <code>0</code> against local Redis 7.4+; Task 1 shows zero lost updates (<code>checkins=11</code>), scans 5,000 fields with <code>HSCAN NOVALUES</code>, and parses <code>autoApprove=false</code> with <code>note=""</code> vs <code>missingNote=null</code>; Task 2 cuts 50,000 sensor RAM by &ge; 2&times; at <code>DBSIZE=500</code> (<code>listpack</code>), rebuilds a promoted hash back to <code>listpack</code>, and ranks <code>few_huge</code> #1 by exact memory; Task 3 prints real encodings/bytes for all 3 models, passes <code>allMatched=true</code>, verifies dotted <code>HSCAN MATCH "specs.*" NOVALUES</code>, and scans <code>labflow:user:1042*</code>; Task 4 verifies <code>redis_version &ge; 7.4</code>, observes <code>listpackex</code>, demonstrates all 5 return codes, captures <code>hexpired</code> + <code>del</code> when <code>labflow:ephemeral</code> disappears, and builds all 3 unlocked patterns; Task 5 revokes 2 sessions cleanly, deletes underflowing cart item instead of <code>-4</code>, rejects unbounded <code>path:*</code> keeping <code>listpack</code>, and reloads config via both keyspace events and periodic fallback; and Task 6 turns <code>0/4 passed</code> into <code>4/4 passed</code>.</p></div>

<h3>🧰 Setup</h3>
<p><strong>Required tools:</strong> Node.js 22+, <code>redis-cli</code>, and Redis 7.4+ or 8.x (required for <code>HSCAN ... NOVALUES</code> and <code>HEXPIRE</code>). The Docker command below starts <code>redis:7.4-alpine</code> (Linux jemalloc), while the authoring <code>.out</code> snapshots in this lab were captured on macOS arm64, Node v26.8.1, Redis 8.2.2 — so <strong>never compare exact byte totals, millisecond timings, fragmentation ratios, or the <code>redis_version=8.2.2</code> string</strong>; always judge your results by <strong>encodings</strong> (<code>listpack</code>/<code>listpackex</code>/<code>hashtable</code>), <strong>rankings</strong> (e.g. <code>few_huge</code> #1; <code>Hash</code> &lt; <code>JSON</code> &lt; <code>split</code>), and <strong>ratios</strong> (&ge; 2&times; RAM reduction).</p>
<pre><code class="language-bash"># 1. Start a local Redis 7.4+ container bound strictly to 127.0.0.1
docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7.4-alpine

# Verify version (&gt;= 7.4) and connectivity
redis-cli INFO server | grep redis_version
redis-cli PING

# 2. Create the lab workspace and install ioredis
mkdir -p lab-redis-ch5 &amp;&amp; cd lab-redis-ch5
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Note on ports &amp; outputs:</em> Every script connects to <code>127.0.0.1:6379</code> by default (override with <code>REDIS_PORT</code>). All <code>.out</code> blocks below were captured verbatim from live runs against isolated temporary Redis 8.2.2 instances; on your machine, omit <code>-p</code> when running <code>redis-cli</code> against default port <code>6379</code>.</p>
<pre><code class="language-bash"># Useful redis-cli inspection commands during this lab (omit -p for port 6379)
redis-cli CONFIG GET hash-max-listpack-entries
redis-cli CONFIG GET hash-max-listpack-value
redis-cli OBJECT ENCODING labflow:iot:b:0
redis-cli MEMORY USAGE labflow:iot:b:0 SAMPLES 0
redis-cli --memkeys
redis-cli HTTL labflow:sess:s1 FIELDS 3 token csrf user</code></pre>

<p><strong>Workspace layout:</strong></p>
<pre><code class="language-text">lab-redis-ch5/
├── package.json                       ("type": "module", dependency: "ioredis")
├── 01-hash-basics-buggy.mjs           (Task 1 incident — JSON lost update, HGETALL stall, "false" truthy)
├── 01-hash-basics-fixed.mjs           (Task 1 starter skeleton — TODOs 1–4)
├── 02-encoding-bucketing-buggy.mjs    (Task 2 incident — 50k flat keys, 1-way hashtable, --bigkeys trap)
├── 02-encoding-bucketing-fixed.mjs    (Task 2 starter skeleton — TODOs 1–4)
├── 03-modeling-objects.mjs            (Task 3 starter skeleton — 3 models, selector, flattening, naming)
├── 04-hexpire-field-ttl-buggy.mjs     (Task 4 incident — missing FIELDS, HEXPIRE -1/0, HTTL -1/-2 mixup)
├── 04-hexpire-field-ttl-fixed.mjs     (Task 4 starter skeleton — TODOs 1–4)
├── 05-hash-patterns-buggy.mjs         (Task 5 incident — unrevocable session, -4 cart, unbounded stats, config bug)
├── 05-hash-patterns-fixed.mjs         (Task 5 starter skeleton — TODOs 1–4)
└── 06-incident-pr-audit.mjs           (Task 6 2 AM PR audit — diagnose &amp; fix 4 silent Chapter 5 bugs)</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>lab-redis-ch5/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete rd-lab-5 starter kit (10 starter files)
# Run this inside the lab-redis-ch5/ folder you created above

cat &gt; 01-hash-basics-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 1: 01-hash-basics-buggy.mjs
// Tái hiện 3 lỗi kinh điển khi dùng JSON string và Hash ở LabFlow:
//   (1) Đọc-sửa-ghi trên chuỗi JSON gây mất lần ghi (lost update) khi 2 yêu cầu chạy song song
//   (2) HGETALL trên hash lớn 150.000 trường làm đứng máy chủ đơn luồng so với HMGET
//   (3) Quên mọi giá trị Hash là chuỗi: "false" là truthy trong JS, chuỗi rỗng "" vẫn HEXISTS=1,
//       và HINCRBY trên "true" ném lỗi ERR hash value is not an integer
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: JSON string read-modify-write lost update ===');
    const key = 'labflow:user:1042:json';
    await redis.set(key, JSON.stringify({ name: 'Cuong', bio: 'Initial bio', checkins: 10 }));

    // Hai tiến trình cùng đọc snapshot cũ trước khi một trong hai kịp ghi lại
    async function updateBio() {
      const user = JSON.parse(await redis.get(key));
      await new Promise((r) =&gt; setTimeout(r, 25)); // giả lập độ trễ mạng / xử lý
      user.bio = 'SWP391 Node.js team';
      await redis.set(key, JSON.stringify(user));
    }
    async function bumpCheckins() {
      const user = JSON.parse(await redis.get(key));
      await new Promise((r) =&gt; setTimeout(r, 10));
      user.checkins += 1;
      await redis.set(key, JSON.stringify(user));
    }
    await Promise.all([updateBio(), bumpCheckins()]);
    const after = JSON.parse(await redis.get(key));
    console.log(&#96;After concurrent JSON writes: bio="&#36;{after.bio}", checkins=&#36;{after.checkins} (expected 11!)&#96;);

    console.log('&#92;n=== Bug 2: HGETALL on a 150,000-field hash vs HMGET ===');
    const bigKey = 'labflow:legacy:audit_hash';
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; 150_000; i += 1000) {
      const args = [];
      for (let j = i; j &lt; i + 1000; j++) {
        args.push(&#96;f:&#36;{j}&#96;, &#96;val:&#36;{j}&#96;);
      }
      pipe.hset(bigKey, ...args);
    }
    await pipe.exec();
    console.log(&#96;HLEN &#36;{bigKey}: &#36;{await redis.hlen(bigKey)}&#96;);

    const t0 = performance.now();
    const allFields = await redis.hgetall(bigKey);
    const msAll = (performance.now() - t0).toFixed(2);

    const t1 = performance.now();
    const picked = await redis.hmget(bigKey, 'f:1', 'f:2', 'f:3');
    const msPick = (performance.now() - t1).toFixed(2);
    console.log(&#96;HGETALL returned &#36;{Object.keys(allFields).length} fields in &#36;{msAll} ms&#96;);
    console.log(&#96;HMGET (3 fields) returned [&#36;{picked.join(', ')}] in &#36;{msPick} ms&#96;);

    console.log('&#92;n=== Bug 3: Every Hash value is a string ===');
    const cfgKey = 'labflow:room:A101:cfg';
    await redis.hset(cfgKey, 'autoApprove', 'false', 'maxSeats', '30', 'note', '');
    const raw = await redis.hgetall(cfgKey);
    const buggyEnabled = Boolean(raw.autoApprove);
    const noteExists = await redis.hexists(cfgKey, 'note');
    console.log(&#96;raw.autoApprove = "&#36;{raw.autoApprove}" -&gt; if (raw.autoApprove) is &#36;{buggyEnabled} (WRONG!)&#96;);
    console.log(&#96;raw.note = "&#36;{raw.note}" (falsy in JS: &#36;{!raw.note}), yet HEXISTS = &#36;{noteExists}&#96;);
    try {
      await redis.hincrby(cfgKey, 'autoApprove', 1);
    } catch (err) {
      console.log(&#96;HINCRBY on "false" threw: &#36;{err.message}&#96;);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 01-hash-basics-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 1: 01-hash-basics-fixed.mjs
// Hoàn thành TODO 1–4 để sửa trọn 3 sự cố Bài 5.1 trên LabFlow.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function parseRoomConfig(raw) {
  // TODO 4: Ép kiểu tập trung ở MỘT chỗ:
  //   - autoApprove: raw.autoApprove === '1'
  //   - maxSeats: Number(raw.maxSeats ?? 20)
  //   - note: raw.note !== undefined ? raw.note : null (phân biệt chưa đặt vs chuỗi rỗng "")
  //   - missingNote: raw.missingNote !== undefined ? raw.missingNote : null (trường không tồn tại -&gt; null)
  // (Gọi HEXISTS trên cả 'note' lẫn 'missingNote' ở TODO 3 để so sánh.)
  return raw;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Dùng Hash cho labflow:user:1042 (HSET khởi tạo name/bio/checkins),
    // chạy song song HSET bio và HINCRBY checkins 1 → chứng minh không mất lần ghi nào.
    // Thêm HSETNX cho trường 'tier' hai lần (lần 1 trả 1, lần 2 trả 0), HDEL trường tạm,
    // kiểm HLEN và HSTRLEN trên bio.

    // TODO 2: Tạo hash labflow:legacy:audit_hash 5.000 trường; đọc 3 trường bằng HMGET
    // (không dùng HGETALL), duyệt đếm toàn bộ bằng HSCAN ... NOVALUES (Redis 7.4+),
    // và lấy mẫu 3 trường khác nhau (HRANDFIELD +3) vs 4 trường có lặp (HRANDFIELD -4 WITHVALUES).

    // TODO 3: Lưu cấu hình phòng labflow:room:A101:cfg với autoApprove='0', maxSeats='30',
    // note='' (chuỗi rỗng); KHÔNG HSET trường missingNote.
    // Dùng parseRoomConfig(raw) và gọi HEXISTS trên cả 'note' lẫn 'missingNote' để chứng minh:
    //   autoApprove === false, maxSeats === 30, note === '' (HEXISTS=1) và missingNote === null (HEXISTS=0).

    console.log('TODO: complete Tasks 1.1–1.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-encoding-bucketing-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 2: 02-encoding-bucketing-buggy.mjs
// Tái hiện 3 bẫy bộ nhớ &amp; mã hoá Hash ở Bài 5.2:
//   (1) 50.000 cảm biến IoT lưu thành 50.000 khoá cấp cao nhất (trả chi phí khoá 50.000 lần)
//   (2) Vượt 1 trong 2 ngưỡng (128 trường HOẶC 64 byte) lật listpack -&gt; hashtable vĩnh viễn (một chiều)
//   (3) Nhìn số trường (--bigkeys) nhầm thủ phạm so với bộ nhớ thật (MEMORY USAGE SAMPLES 0 / --memkeys)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function extractMetric(infoText, field) {
  const line = infoText.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith(&#96;&#36;{field}:&#96;));
  return line ? line.split(':')[1].trim() : 'N/A';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: 50,000 flat top-level string keys ===');
    const N = 50_000;
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; N; i++) {
      pipe.set(&#96;labflow:iot:&#36;{i}&#96;, &#96;t:24.&#36;{i % 10}|ok&#96;);
    }
    await pipe.exec();
    const infoFlat = await redis.info('memory');
    console.log(&#96;DBSIZE: &#36;{await redis.dbsize()}&#96;);
    console.log(&#96;used_memory_human: &#36;{extractMetric(infoFlat, 'used_memory_human')}&#96;);
    console.log(&#96;used_memory_bytes: &#36;{extractMetric(infoFlat, 'used_memory')}&#96;);

    console.log('&#92;n=== Bug 2: Two silent thresholds &amp; one-way promotion to hashtable ===');
    await redis.flushdb();
    const [, maxEntriesStr] = await redis.config('GET', 'hash-max-listpack-entries');
    const maxEntries = Number(maxEntriesStr);
    // Ngưỡng 1: vượt quá hash-max-listpack-entries (mặc định 512 -&gt; nạp 513 trường)
    const entriesArgs = [];
    for (let i = 0; i &lt; maxEntries + 1; i++) entriesArgs.push(&#96;s:&#36;{i}&#96;, &#96;&#36;{i}&#96;);
    await redis.hset('labflow:bucket:over_entries', ...entriesArgs);
    // Ngưỡng 2: chỉ 1 trường nhưng giá trị dài 80 byte (&gt; 64 byte)
    await redis.hset('labflow:bucket:over_value', 'url', 'x'.repeat(80));

    const enc1 = await redis.object('ENCODING', 'labflow:bucket:over_entries');
    const mem1 = await redis.memory('USAGE', 'labflow:bucket:over_entries', 'SAMPLES', 0);
    const enc2 = await redis.object('ENCODING', 'labflow:bucket:over_value');
    const mem2 = await redis.memory('USAGE', 'labflow:bucket:over_value', 'SAMPLES', 0);
    console.log(&#96;over_entries (&#36;{maxEntries + 1} fields, limit=&#36;{maxEntries}): encoding=&#36;{enc1}, memory=&#36;{mem1} bytes&#96;);
    console.log(&#96;over_value   (1 field, 80B, limit=64): encoding=&#36;{enc2}, memory=&#36;{mem2} bytes&#96;);

    // Thử xoá bớt về chỉ còn 9 trường — hashtable KHÔNG BAO GIỜ tự quay về listpack!
    const delFields = [];
    for (let i = 9; i &lt; maxEntries + 1; i++) delFields.push(&#96;s:&#36;{i}&#96;);
    await redis.hdel('labflow:bucket:over_entries', ...delFields);
    const encAfterDel = await redis.object('ENCODING', 'labflow:bucket:over_entries');
    console.log(&#96;After HDEL down to &#36;{await redis.hlen('labflow:bucket:over_entries')} fields: encoding=&#36;{encAfterDel} (STILL hashtable!)&#96;);

    console.log('&#92;n=== Bug 3: Field count (--bigkeys) vs real RAM (--memkeys / MEMORY USAGE) ===');
    const manySmall = [];
    for (let i = 0; i &lt; 500; i++) manySmall.push(&#96;c:&#36;{i}&#96;, String(i));
    await redis.hset('labflow:hash:many_tiny', ...manySmall);
    const fewHuge = [];
    for (let i = 0; i &lt; 10; i++) fewHuge.push(&#96;blob:&#36;{i}&#96;, 'A'.repeat(20_000));
    await redis.hset('labflow:hash:few_huge', ...fewHuge);

    console.log(&#96;many_tiny: HLEN=&#36;{await redis.hlen('labflow:hash:many_tiny')}, MEMORY=&#36;{await redis.memory('USAGE', 'labflow:hash:many_tiny', 'SAMPLES', 0)} bytes&#96;);
    console.log(&#96;few_huge : HLEN=&#36;{await redis.hlen('labflow:hash:few_huge')}, MEMORY=&#36;{await redis.memory('USAGE', 'labflow:hash:few_huge', 'SAMPLES', 0)} bytes&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-encoding-bucketing-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 2: 02-encoding-bucketing-fixed.mjs
// Hoàn thành TODO 1–4 để cắt mạnh RAM cho 50.000 cảm biến IoT bằng mẹo chia gáo (bucketing)
// và kiểm toán bộ nhớ bằng MEMORY USAGE SAMPLES 0 + MEMORY DOCTOR.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const BUCKET_SIZE = 100; // TODO: giữ luôn &lt; hash-max-listpack-entries (cả 128 lẫn mặc định 512)

function bucketKey(id) {
  // TODO 2: trả về &#96;labflow:iot:b:&#36;{Math.floor(id / BUCKET_SIZE)}&#96;
  return &#96;labflow:iot:&#36;{id}&#96;;
}

function bucketField(id) {
  // TODO 2: trả về String(id % BUCKET_SIZE)
  return 'v';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Đọc ngưỡng hiện tại bằng CONFIG GET hash-max-listpack-entries và hash-max-listpack-value.

    // TODO 2: Nạp 50.000 cảm biến (giá trị &#96;t:24.&#36;{i % 10}|ok&#96;) bằng hai cách:
    //   (a) 50.000 khoá SET phẳng &#96;labflow:iot:&#36;{i}&#96;
    //   (b) chia gáo 100 cảm biến/hash dùng bucketKey(i) / bucketField(i)
    // Đo used_memory, DBSIZE, OBJECT ENCODING labflow:iot:b:0 và tính tỉ lệ tiết kiệm RAM (x lần).
    // Đọc thử 1 cảm biến (id = 42317) để xác nhận tra cứu ngược trả về "t:24.7|ok".

    // TODO 3: Trước hết tạo hash bị lật sang hashtable:
    //   HSET labflow:bucket:promoted s:1 ok s:2 ok s:bad &lt;chuỗi 100 byte, vd 'x'.repeat(100)&gt;
    // Đo OBJECT ENCODING và MEMORY USAGE SAMPLES 0 trước khi sửa; sau đó lọc các trường gọn
    // (Buffer.byteLength(v) &lt;= 64), ghi sang khoá tạm &#96;labflow:bucket:promoted:rebuild&#96; rồi RENAME đè khoá cũ,
    // và đo lại để xác nhận đã quay về listpack (còn 2 trường sạch).

    // TODO 4: Tạo thêm hai hash mẫu để đối chiếu HLEN với RAM thật:
    //   - labflow:hash:many_tiny: 500 trường (c:0..c:499, giá trị '0'..'499')
    //   - labflow:hash:few_huge : 10 trường (blob:0..blob:9, mỗi giá trị 'A'.repeat(20_000))
    // Xếp hạng ['labflow:iot:b:0', 'labflow:hash:many_tiny', 'labflow:hash:few_huge'] theo
    // MEMORY USAGE ... SAMPLES 0 (giống --memkeys -&gt; few_huge đứng #1), rồi gọi MEMORY DOCTOR
    // và đọc used_memory_overhead + mem_fragmentation_ratio từ INFO memory.

    console.log('TODO: complete Tasks 2.1–2.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 03-modeling-objects.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 3: 03-modeling-objects.mjs
// Luyện Bài 5.3: đo 3 cách lưu cùng một đối tượng (JSON / Hash / khoá rời),
// áp 3 câu hỏi quyết định, làm phẳng đối tượng lồng nhau và chuẩn hoá tên khoá.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// Dữ liệu mẫu Step 1 (6 trường -&gt; JSON ~111 byte):
const PROFILE = {
  id: '1042',
  name: 'Cuong',
  email: 'c@example.com',
  plan: 'pro',
  bio: 'Backend student at FPTU',
  logins: '37',
};

// 5 thực thể thật của LabFlow và kết quả mong đợi cho Step 2:
// Các trường của workload: { partialRead, partialWrite, perFieldTtl, deepNested, isArray, redisVersion }
const CASES = [
  { name: 'User session (token expires separately, Redis 7.4)', input: { partialRead: true, partialWrite: true, perFieldTtl: true, deepNested: false, isArray: false, redisVersion: 7.4 }, expected: 'hash_with_hexpire' },
  { name: 'User session on legacy Redis 7.0', input: { partialRead: true, partialWrite: true, perFieldTtl: true, deepNested: false, isArray: false, redisVersion: 7.0 }, expected: 'split_keys' },
  { name: 'Immutable 3-level nested syllabus cache (whole GET)', input: { partialRead: false, partialWrite: false, perFieldTtl: false, deepNested: true, isArray: false, redisVersion: 7.4 }, expected: 'json_string' },
  { name: 'Lab room status (worker updates temp, admin updates status)', input: { partialRead: true, partialWrite: true, perFieldTtl: false, deepNested: false, isArray: false, redisVersion: 7.4 }, expected: 'hash' },
  { name: 'Room equipment tag list', input: { partialRead: false, partialWrite: true, perFieldTtl: false, deepNested: false, isArray: true, redisVersion: 7.4 }, expected: 'separate_set_or_list' },
];

// Dữ liệu phòng A101 cho Step 3:
const ROOM_SPECS = { cpu: 'i7-13700', ramGb: 32, gpu: 'RTX4060' };
const ROOM_TAGS = ['iot', 'soldering', 'oscilloscope'];

function chooseObjectModel(workload) {
  // TODO 2: Cài đặt bảng quyết định dùng 6 trường của workload:
  //   { partialRead, partialWrite, perFieldTtl, deepNested, isArray, redisVersion }
  //   - Nếu isArray: 'separate_set_or_list'
  //   - Nếu perFieldTtl: redisVersion &gt;= 7.4 -&gt; 'hash_with_hexpire', ngược lại -&gt; 'split_keys'
  //   - Nếu deepNested &amp;&amp; !partialWrite: 'json_string'
  //   - Nếu partialWrite || partialRead: 'hash'
  //   - Mặc định (đọc nguyên khối, ghi nguyên khối): 'json_string'
  return 'TODO';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Lưu PROFILE theo 3 cách:
    //   A) JSON string: labflow:u:json:1042 (JSON.stringify(PROFILE))
    //   B) Hash:        labflow:u:hash:1042
    //   C) Split keys:  labflow:u:split:1042:{id,name,email,plan,bio,logins}
    // Đo OBJECT ENCODING và tổng MEMORY USAGE ... SAMPLES 0 của từng cách.
    // Sau đó HSET bio thành 'B'.repeat(90) trên bản Hash để thấy nó lật sang hashtable.

    // TODO 2: Chạy chooseObjectModel(c.input) trên cả 5 ca trong CASES,
    // so sánh với c.expected và in allMatched=true.

    // TODO 3: Trên labflow:room:A101, lưu name='IoT Lab A101' cùng ROOM_SPECS theo hai cách:
    //   Cách 1: tên trường dấu chấm (specs.cpu, specs.ramGb, specs.gpu) -&gt; cập nhật nguyên tử
    //           specs.ramGb từ '32' lên '64', quét tên trường bằng HSCAN MATCH "specs.*" NOVALUES và đọc HMGET.
    //   Cách 2: trường specs_json lưu JSON.stringify(ROOM_SPECS) (giữ nguyên ramGb=32 để đối chiếu).
    //   Và lưu mảng ROOM_TAGS vào Set riêng labflow:room:A101:tags (kiểm SISMEMBER 'iot' và SCARD).

    // TODO 4: Tạo bộ khoá theo chuẩn type:id:aspect + di trú v2 + khoá tạm:
    //   - Hash labflow:user:1042 (name='Cuong')
    //   - Hash labflow:user:1042:prefs (theme='dark')
    //   - Set  labflow:user:1042:roles ('student', 'lab_monitor')
    //   - Hash labflow:user:v2:1042 (fullName='Thai Cuong', schema='2')
    //   - String tmp:export:99 ('in-progress', EX 300)
    // Quét bằng SCAN 0 MATCH "labflow:user:1042*" và kiểm EXISTS v2 + TTL tmp:export:99.

    console.log('TODO: complete Tasks 3.1–3.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-hexpire-field-ttl-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 4: 04-hexpire-field-ttl-buggy.mjs
// Tái hiện 3 lỗi hay gặp nhất với HEXPIRE (Redis 7.4+, Bài 5.4):
//   (1) Quên mệnh đề bắt buộc FIELDS &lt;numfields&gt;
//   (2) Dùng HEXPIRE -1 (lỗi cú pháp) hoặc HEXPIRE 0 để "gỡ TTL" -&gt; XOÁ NGAY trường (mã trả về 2!)
//   (3) Gộp mã trả về HTTL -1 (tồn tại, sống mãi) và -2 (không có trường) làm một
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const key = 'labflow:sess:buggy';
    await redis.hset(key, 'user', '1042', 'token', 'tok_abc', 'csrf', 'csrf_xyz');
    await redis.hexpire(key, 600, 'FIELDS', 1, 'token');

    console.log('=== Bug 1: Missing mandatory FIELDS clause ===');
    try {
      await redis.call('HEXPIRE', key, 300, 'csrf');
    } catch (err) {
      console.log(&#96;HEXPIRE without FIELDS threw: &#36;{err.message}&#96;);
    }

    console.log('&#92;n=== Bug 2: Trying -1 or 0 to "disable TTL" instead of HPERSIST ===');
    try {
      await redis.hexpire(key, -1, 'FIELDS', 1, 'token');
    } catch (err) {
      console.log(&#96;HEXPIRE -1 threw: &#36;{err.message}&#96;);
    }
    const delCode = await redis.hexpire(key, 0, 'FIELDS', 1, 'token');
    const stillThere = await redis.hexists(key, 'token');
    console.log(&#96;HEXPIRE 0 returned: [&#36;{delCode.join(', ')}] (2 = deleted immediately!)&#96;);
    console.log(&#96;HEXISTS token after HEXPIRE 0: &#36;{stillThere} (LOST!)&#96;);

    console.log('&#92;n=== Bug 3: Conflating HTTL -1 (no TTL) and -2 (missing field) ===');
    const ttls = await redis.httl(key, 'FIELDS', 2, 'user', 'nosuch');
    console.log(&#96;HTTL [user, nosuch] = [&#36;{ttls.join(', ')}]&#96;);
    for (const [name, val] of [['user', ttls[0]], ['nosuch', ttls[1]]]) {
      // Lỗi: coi mọi số &lt; 0 là "thiếu trường"
      const status = val &lt; 0 ? 'MISSING_OR_EXPIRED' : &#96;expires in &#36;{val}s&#96;;
      console.log(&#96;  buggy check(&#36;{name}) =&gt; &#36;{status}&#96;);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-hexpire-field-ttl-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 4: 04-hexpire-field-ttl-fixed.mjs
// Hoàn thành TODO 1–4 để làm chủ HEXPIRE (Redis 7.4+): kiểm phiên bản, đọc đủ 5 mã trả về,
// đón sự kiện hexpired khi trường cuối biến mất, và áp dụng 3 khuôn thực tế.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function assertRedisSupportsHexpire(redis) {
  // TODO 1: Đọc INFO server, tách dòng redis_version (major.minor),
  // ném lỗi ngay khi khởi động nếu &lt; 7.4 để tránh lỗi fail-open lúc chạy thật.
  return '0.0.0';
}

function classifyHttl(code) {
  // TODO 2: Tách rõ -2 ('missing'), -1 ('persistent'), &gt;= 0 ('expiring')
  return 'unknown';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Gọi assertRedisSupportsHexpire(redis)

    // TODO 2: Trên labflow:sess:s1 (user, token, csrf, temp):
    //   - HEXPIRE token 1800s, csrf 600s -&gt; kiểm OBJECT ENCODING (listpackex)
    //   - Thử điều kiện (chỉ 1 cờ mỗi lệnh): HEXPIRE NX trên token (mã 0),
    //     HEXPIRE GT 3600s (mã 1), HEXPIRE GT 100s (mã 0), HEXPIRE GT trên user không TTL (mã 0)
    //   - Thử HEXPIRE trên trường không tồn tại (mã -2), khoá không tồn tại (mã -2) và khoá sai kiểu (WRONGTYPE)
    //   - Thử HEXPIRE 0 trên temp (mã 2 -&gt; xoá ngay, HEXISTS=0)
    //   - Dùng HPERSIST trên csrf (mã 1) rồi kiểm HTTL trả -1; phân loại đủ bằng classifyHttl().

    // TODO 3: Bật notify-keyspace-events KEAg, lắng nghe __keyevent@0__:* trên kết nối riêng,
    // đặt HPEXPIRE 200ms cho trường duy nhất của labflow:ephemeral, đợi 450ms -&gt;
    // xác nhận bắt được CẢ 'hexpired' (tên trường) LẪN 'del' (tên khoá) và EXISTS=0, TYPE=none.

    // TODO 4: Dựng 3 khuôn mới mở khoá bởi 7.4:
    //   (a) Bộ đệm chia gáo labflow:cache:b:0 có 2 mục với TTL độc lập (300s và 60s)
    //   (b) Gáo rate-limit tự dọn: HINCRBY + HEXPIRE 120 NX
    //   (c) Cờ tính năng có hạn tuyệt đối: HEXPIREAT + HEXPIRETIME.

    console.log('TODO: complete Tasks 4.1–4.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 05-hash-patterns-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 5: 05-hash-patterns-buggy.mjs
// Tái hiện 4 lỗi ẩn trong 4 khuôn Hash thực tế (Bài 5.5) trên LabFlow:
//   (1) Kho phiên thiếu chỉ mục ngược -&gt; không thu hồi được toàn bộ thiết bị khi đổi mật khẩu
//   (2) Giỏ mượn thiết bị dùng HINCRBY trừ quá tay -&gt; số lượng xuống âm (-4)!
//   (3) Hash thống kê theo ngày nhận chiều URL do người dùng sinh -&gt; phình quá 128 thành hashtable
//   (4) Bộ nạp cấu hình đọc raw.signupsOpen trực tiếp ("false" là truthy!) và hỏng khi Redis rỗng
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Session without reverse index cannot revokeAll ===');
    await redis.hset('labflow:sess:s-laptop', 'user', '1042', 'ip', '10.0.0.1');
    await redis.hset('labflow:sess:s-phone', 'user', '1042', 'ip', '10.0.0.2');
    const reverseIndexExists = await redis.exists('labflow:user:1042:sessions');
    console.log(&#96;Reverse index labflow:user:1042:sessions exists? &#36;{reverseIndexExists} (must SCAN whole DB to logout all!)&#96;);

    console.log('&#92;n=== Bug 2: Borrow cart HINCRBY goes negative ===');
    await redis.hincrby('labflow:cart:1042', 'kit:arduino', 2);
    await redis.hincrby('labflow:cart:1042', 'kit:oscilloscope', 1);
    await redis.hincrby('labflow:cart:1042', 'kit:oscilloscope', -5);
    console.log('Buggy cart state:', JSON.stringify(await redis.hgetall('labflow:cart:1042')));

    console.log('&#92;n=== Bug 3: Unbounded user-supplied dimension blows up daily stats hash ===');
    const statsKey = 'labflow:stats:2026-12-06';
    const pipe = redis.pipeline();
    pipe.hincrby(statsKey, 'bookings', 10);
    for (let i = 0; i &lt; 600; i++) {
      // Lỗi: ghép đường dẫn/query tuỳ ý của người dùng làm tên trường Hash (&gt; 512 trường!)
      pipe.hincrby(statsKey, &#96;path:/rooms?search=user_q_&#36;{i}&#96;, 1);
    }
    await pipe.exec();
    console.log(&#96;Daily stats HLEN=&#36;{await redis.hlen(statsKey)}, encoding=&#36;{await redis.object('ENCODING', statsKey)} (exploded out of listpack!)&#96;);

    console.log('&#92;n=== Bug 4: Config hash reads "false" as truthy &amp; fails on empty Redis ===');
    await redis.hset('labflow:config:app', 'signupsOpen', 'false', 'maxUploadMb', '25');
    const raw = await redis.hgetall('labflow:config:app');
    console.log(&#96;if (raw.signupsOpen) on "false" =&gt; &#36;{Boolean(raw.signupsOpen)} (WRONG: signups appear OPEN!)&#96;);
    await redis.del('labflow:config:app');
    const emptyRaw = await redis.hgetall('labflow:config:app');
    console.log(&#96;On empty Redis: Number(emptyRaw.maxUploadMb) =&gt; &#36;{Number(emptyRaw.maxUploadMb)} (NaN breaks upload guard!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 05-hash-patterns-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 5: 05-hash-patterns-fixed.mjs
// Hoàn thành TODO 1–4 để dựng 4 khuôn Hash chuẩn production cho LabFlow (Bài 5.5).
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// Script Lua ngắn (chép nguyên dùng cho TODO 2; cơ chế Lua sẽ học kỹ ở Chương 7):
// Cộng/trừ nguyên tử bằng HINCRBY; nếu kết quả &lt;= 0 thì HDEL ngay và trả về 0.
const CART_ADJUST_LUA = &#96;
local q = redis.call('HINCRBY', KEYS[1], ARGV[1], tonumber(ARGV[2]))
if q &lt;= 0 then
  redis.call('HDEL', KEYS[1], ARGV[1])
  return 0
end
return q
&#96;;

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1 (Kho phiên thu hồi được):
    //   - createSession(userId, ip): MULTI HSET + EXPIRE 1800 + SADD user:&lt;id&gt;:sessions sid + EXPIRE 86400
    //     và đặt HEXPIRE 900s cho trường csrf bên trong phiên.
    //   - readSession(sid): MULTI HMGET (user, ip) + EXPIRE 1800 (hạn trượt - sliding expiry).
    //   - revokeAll(userId): SMEMBERS -&gt; DEL mọi khoá sess:&lt;sid&gt; + DEL chỉ mục ngược.

    // TODO 2 (Giỏ mượn thiết bị an toàn hai tab, không bao giờ xuống âm):
    //   - Chạy song song redis.eval(CART_ADJUST_LUA, 1, cartKey, ...) cho 2 kit khác nhau
    //     (kit:arduino +2, kit:oscilloscope +1) -&gt; cả 2 cùng sống.
    //   - Dùng tiếp CART_ADJUST_LUA ở trên (chép nguyên, học kỹ Lua ở Chương 7) để trừ -5 khỏi
    //     kit:oscilloscope (đang là 1) -&gt; trả về 0 và tự HDEL thay vì thành -4; đặt EXPIRE 7 ngày (604800s).

    // TODO 3 (Hash bộ đếm phân tích theo ngày có trần):
    //   - Chỉ cho phép danh sách chiều cố định (bookings, checkins, type:iot, type:ai, deposit_vnd).
    //   - Dùng HINCRBY / HINCRBYFLOAT + EXPIRE ... NX 90 ngày; từ chối chiều lạ path:*;
    //     xác nhận OBJECT ENCODING là listpack và HGETALL an toàn.

    // TODO 4 (Cấu hình nạp nóng không cần deploy):
    //   - loadConfig(): mặc định nằm trong mã (maxUploadMb: 25, signupsOpen: false),
    //     ép boolean bằng === '1', chạy tốt kể cả khi Redis rỗng.
    //   - Bật notify-keyspace-events Kh, lắng nghe __keyspace@0__:labflow:config:app trên kết nối riêng
    //     redis.duplicate() -&gt; khi HSET đổi cấu hình, bộ nhớ đệm tự cập nhật;
    //     kèm hàm nạp lại định kỳ (fallback) xử lý trường hợp lỡ sự kiện Pub/Sub.

    console.log('TODO: complete Tasks 5.1–5.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 06-incident-pr-audit.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 6 (2 giờ sáng): 06-incident-pr-audit.mjs
// Một đồng đội vừa mở PR cho dịch vụ "Cấu hình &amp; cờ thiết bị LabFlow".
// Test đơn vị nhỏ đều xanh, nhưng lên staging lộ ra 4 lỗi âm thầm thuộc Chương 5.
// Hãy chạy tệp này để xem 4 kiểm chứng đỏ, chẩn đoán bằng Redis, rồi sửa cho xanh cả 4!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function runStagingPR(redis) {
  // --- Nhóm A (Bài 5.1): đọc cờ bảo trì từ Hash ---
  await redis.hset('labflow:pr:cfg', 'maintenanceMode', 'false');
  const rawCfg = await redis.hgetall('labflow:pr:cfg');
  const maintenanceOn = Boolean(rawCfg.maintenanceMode); // LỖI 1

  // --- Nhóm B (Bài 5.2): chia gáo 128 mục + lưu ghi chú 90 ký tự ---
  const BUCKET = 128; // LỖI 2a: sát ngưỡng, lố 1 mục hoặc giá trị &gt; 64B là lật hashtable
  const bKey = &#96;labflow:pr:dev:b:&#36;{Math.floor(10 / BUCKET)}&#96;;
  await redis.hset(bKey, '10', 'note:' + 'z'.repeat(85)); // LỖI 2b: &gt; 64 byte
  const bEnc = await redis.object('ENCODING', bKey);

  // --- Nhóm C (Bài 5.4): gỡ TTL bằng HEXPIRE 0 (nghĩ 0 = không giới hạn) và gộp HTTL -1/-2 ---
  const sessKey = 'labflow:pr:sess:99';
  await redis.hset(sessKey, 'user', '1042', 'pin', '9999');
  await redis.hexpire(sessKey, 600, 'FIELDS', 1, 'pin');
  await redis.hexpire(sessKey, 0, 'FIELDS', 1, 'pin'); // LỖI 3a: 0 giây XOÁ NGAY trường (mã 2)!
  const pinExists = await redis.hexists(sessKey, 'pin');
  const [userTtl] = await redis.httl(sessKey, 'FIELDS', 1, 'user');
  const userState = userTtl &lt; 0 ? 'missing' : 'active'; // LỖI 3b: -1 là sống mãi, không phải missing!

  // --- Nhóm D (Bài 5.5): hash thống kê nhận chiều tuỳ ý (&gt; 512 trường) + phiên không có chỉ mục ngược ---
  const statsKey = 'labflow:pr:stats:2026-12-06';
  const pipe = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) pipe.hincrby(statsKey, &#96;ref:https://site.test/p/&#36;{i}&#96;, 1); // LỖI 4a
  await pipe.exec();
  const statsEnc = await redis.object('ENCODING', statsKey);
  const reverseIdxTtl = await redis.ttl('labflow:pr:user:1042:sessions'); // LỖI 4b: chưa tạo &amp; chưa đặt TTL

  return { maintenanceOn, bEnc, pinExists, userState, statsEnc, reverseIdxTtl };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const res = await runStagingPR(redis);
    const checks = [
      ['Check 1 (5.1 boolean string)', res.maintenanceOn === false, &#96;maintenanceOn=&#36;{res.maintenanceOn}&#96;],
      ['Check 2 (5.2 bucket listpack)', res.bEnc === 'listpack', &#96;encoding=&#36;{res.bEnc}&#96;],
      ['Check 3 (5.4 HPERSIST &amp; HTTL)', res.pinExists === 1 &amp;&amp; res.userState === 'persistent', &#96;pinExists=&#36;{res.pinExists}, userState=&#36;{res.userState}&#96;],
      ['Check 4 (5.5 bounded stats + rev index TTL)', res.statsEnc === 'listpack' &amp;&amp; res.reverseIdxTtl &gt; 0, &#96;statsEnc=&#36;{res.statsEnc}, reverseIdxTtl=&#36;{res.reverseIdxTtl}&#96;],
    ];
    let passed = 0;
    for (const [label, ok, detail] of checks) {
      if (ok) passed++;
      console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label} -&gt; &#36;{detail}&#96;);
    }
    console.log(&#96;Audit result: &#36;{passed}/&#36;{checks.length} passed&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Hash basics &amp; safety</span><span class="lz-d">Kill JSON lost updates, replace <code>HGETALL</code> with <code>HMGET</code>/<code>HSCAN NOVALUES</code>, centralize type parsing.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Encoding &amp; bucketing</span><span class="lz-d">Cut 50k sensor RAM ~2.8&times; with 100-per-hash <code>listpack</code>, rebuild <code>hashtable</code>, rank with <code>MEMORY USAGE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Object modeling</span><span class="lz-d">Benchmark JSON/Hash/Split, apply 3-question rule, flatten nested specs, enforce key schema.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">HEXPIRE (7.4+)</span><span class="lz-d">Guard version, master 5 return codes &amp; <code>HPERSIST</code>, catch <code>hexpired</code>+<code>del</code>, build 3 unlocked patterns.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">4 real Hash patterns</span><span class="lz-d">Ship revocable sessions, non-negative cart, allowlisted daily stats, and hot-reload config.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">2 AM PR audit</span><span class="lz-d">Inspect an unannotated staging PR, prove 4 silent Chapter 5 bugs in Redis, and verify <code>4/4 passed</code>.</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Eliminate JSON lost updates, replace <code>HGETALL</code>, and centralize Hash string parsing</h4>
<p><strong>Why this step:</strong> A Hash is the only core Redis type where two writers can update two different fields of the same object concurrently without overwriting each other (<a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Lesson 5.1</a>). Conversely, calling <code>HGETALL</code> on an unbounded hash blocks Redis's single event loop (<a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Lesson 1.1</a>), and forgetting that every Hash field comes back as a JavaScript string causes silent logic bugs like <code>if ("false")</code> evaluating to <code>true</code>.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>01-hash-basics-buggy.mjs</code> to observe all three failures live: concurrent JSON updates lose a check-in (<code>10</code> instead of <code>11</code>); <code>HGETALL</code> on 150,000 fields stalls for ~101 ms versus ~0.37 ms for <code>HMGET</code>; and <code>"false"</code> evaluates truthy while <code>HINCRBY</code> rejects non-integers.</li>
  <li>Save <code>01-hash-basics-fixed.mjs</code> and complete <code>TODO 1–4</code>: switch <code>labflow:user:1042</code> to atomic <code>HSET</code>/<code>HINCRBY</code>/<code>HSETNX</code>/<code>HDEL</code>/<code>HLEN</code>/<code>HSTRLEN</code>; replace <code>HGETALL</code> on 5,000 fields with <code>HMGET</code>, cursor-based <code>HSCAN ... COUNT 500 NOVALUES</code> (Redis 7.4+), and <code>HRANDFIELD</code> (positive distinct vs negative with replacement <code>WITHVALUES</code>); and implement <code>parseRoomConfig(raw)</code> using <code>=== '1'</code> plus <code>HEXISTS</code> to tell empty string <code>""</code> apart from an unset field.</li>
</ol>
<pre><code class="language-javascript">// Task 1 Incident: 01-hash-basics-buggy.mjs
// Reproduces 3 classic JSON-string &amp; Hash bugs in LabFlow:
//   (1) Read-modify-write on a JSON string causes a lost update under 2 concurrent requests
//   (2) HGETALL on a 150,000-field hash stalls the single-threaded server vs HMGET
//   (3) Forgetting every Hash value is a string: "false" is truthy in JS, "" still has HEXISTS=1,
//       and HINCRBY on non-integers throws ERR hash value is not an integer
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: JSON string read-modify-write lost update ===');
    const key = 'labflow:user:1042:json';
    await redis.set(key, JSON.stringify({ name: 'Cuong', bio: 'Initial bio', checkins: 10 }));

    // Both workers read the old snapshot before either writes back
    async function updateBio() {
      const user = JSON.parse(await redis.get(key));
      await new Promise((r) =&gt; setTimeout(r, 25)); // simulate network / processing delay
      user.bio = 'SWP391 Node.js team';
      await redis.set(key, JSON.stringify(user));
    }
    async function bumpCheckins() {
      const user = JSON.parse(await redis.get(key));
      await new Promise((r) =&gt; setTimeout(r, 10));
      user.checkins += 1;
      await redis.set(key, JSON.stringify(user));
    }
    await Promise.all([updateBio(), bumpCheckins()]);
    const after = JSON.parse(await redis.get(key));
    console.log(&#96;After concurrent JSON writes: bio="&#36;{after.bio}", checkins=&#36;{after.checkins} (expected 11!)&#96;);

    console.log('&#92;n=== Bug 2: HGETALL on a 150,000-field hash vs HMGET ===');
    const bigKey = 'labflow:legacy:audit_hash';
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; 150_000; i += 1000) {
      const args = [];
      for (let j = i; j &lt; i + 1000; j++) {
        args.push(&#96;f:&#36;{j}&#96;, &#96;val:&#36;{j}&#96;);
      }
      pipe.hset(bigKey, ...args);
    }
    await pipe.exec();
    console.log(&#96;HLEN &#36;{bigKey}: &#36;{await redis.hlen(bigKey)}&#96;);

    const t0 = performance.now();
    const allFields = await redis.hgetall(bigKey);
    const msAll = (performance.now() - t0).toFixed(2);

    const t1 = performance.now();
    const picked = await redis.hmget(bigKey, 'f:1', 'f:2', 'f:3');
    const msPick = (performance.now() - t1).toFixed(2);
    console.log(&#96;HGETALL returned &#36;{Object.keys(allFields).length} fields in &#36;{msAll} ms&#96;);
    console.log(&#96;HMGET (3 fields) returned [&#36;{picked.join(', ')}] in &#36;{msPick} ms&#96;);

    console.log('&#92;n=== Bug 3: Every Hash value is a string ===');
    const cfgKey = 'labflow:room:A101:cfg';
    await redis.hset(cfgKey, 'autoApprove', 'false', 'maxSeats', '30', 'note', '');
    const raw = await redis.hgetall(cfgKey);
    const buggyEnabled = Boolean(raw.autoApprove);
    const noteExists = await redis.hexists(cfgKey, 'note');
    console.log(&#96;raw.autoApprove = "&#36;{raw.autoApprove}" -&gt; if (raw.autoApprove) is &#36;{buggyEnabled} (WRONG!)&#96;);
    console.log(&#96;raw.note = "&#36;{raw.note}" (falsy in JS: &#36;{!raw.note}), yet HEXISTS = &#36;{noteExists}&#96;);
    try {
      await redis.hincrby(cfgKey, 'autoApprove', 1);
    } catch (err) {
      console.log(&#96;HINCRBY on "false" threw: &#36;{err.message}&#96;);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of the incident script (<code>node 01-hash-basics-buggy.mjs</code>)</strong> (timings measured on authoring machine macOS arm64, Node v26.8.1, Redis 8.2.2 — your ms timings will differ):</p>
<div class="out">=== Bug 1: JSON string read-modify-write lost update ===
After concurrent JSON writes: bio="SWP391 Node.js team", checkins=10 (expected 11!)

=== Bug 2: HGETALL on a 150,000-field hash vs HMGET ===
HLEN labflow:legacy:audit_hash: 150000
HGETALL returned 150000 fields in 101.22 ms
HMGET (3 fields) returned [val:1, val:2, val:3] in 0.37 ms

=== Bug 3: Every Hash value is a string ===
raw.autoApprove = "false" -&gt; if (raw.autoApprove) is true (WRONG!)
raw.note = "" (falsy in JS: true), yet HEXISTS = 1
HINCRBY on "false" threw: ERR hash value is not an integer</div>
<p><strong>Starter skeleton (<code>01-hash-basics-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 1 Starter: 01-hash-basics-fixed.mjs
// Complete TODO 1–4 to fix all 3 Lesson 5.1 incidents in LabFlow.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function parseRoomConfig(raw) {
  // TODO 4: Centralize type coercion in ONE place:
  //   - autoApprove: raw.autoApprove === '1'
  //   - maxSeats: Number(raw.maxSeats ?? 20)
  //   - note: raw.note !== undefined ? raw.note : null (distinguish unset vs empty string "")
  //   - missingNote: raw.missingNote !== undefined ? raw.missingNote : null (non-existent field -&gt; null)
  // (Call HEXISTS on both 'note' and 'missingNote' in TODO 3 to compare.)
  return raw;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Use a Hash for labflow:user:1042 (HSET initial name/bio/checkins),
    // run HSET bio and HINCRBY checkins 1 concurrently -&gt; prove zero lost updates.
    // Add HSETNX on 'tier' twice (1 then 0), HDEL temp field,
    // check HLEN and HSTRLEN on bio.

    // TODO 2: Seed 5,000 fields in labflow:legacy:audit_hash; fetch 3 via HMGET
    // (never HGETALL), count all fields via HSCAN ... NOVALUES (Redis 7.4+),
    // and sample 3 distinct fields (HRANDFIELD +3) vs 4 with replacement (-4 WITHVALUES).

    // TODO 3: Store labflow:room:A101:cfg with autoApprove='0', maxSeats='30',
    // note='' (empty string); do NOT HSET missingNote.
    // Use parseRoomConfig(raw) and call HEXISTS on both 'note' and 'missingNote' to prove:
    //   autoApprove === false, maxSeats === 30, note === '' (HEXISTS=1) and missingNote === null (HEXISTS=0).

    console.log('TODO: complete Tasks 1.1–1.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output once fixed (<code>node 01-hash-basics-fixed.mjs</code>)</strong> (your ms timing and <code>HSCAN</code> batch count may vary):</p>
<div class="out">=== Fix 1: Per-field atomic HSET / HINCRBY / HSETNX (zero lost updates) ===
After concurrent Hash writes: bio="SWP391 Node.js team", checkins=11, tier=student, tempTag=null
HSETNX tier -&gt; first=1, second=0; HDEL tempTag=1; HLEN=4; HSTRLEN(bio)=19

=== Fix 2: HMGET + HSCAN NOVALUES (7.4+) + HRANDFIELD ===
HMGET (3 fields): [val:1, val:2500, val:4999] in 0.26 ms
HSCAN NOVALUES finished: totalFields=5000, batches=10
HRANDFIELD +3 distinct count=3 (requested 3)
HRANDFIELD -4 WITHVALUES flat array length=8 (4 pairs = 8 items)

=== Fix 3: Centralized typed parser &amp; empty string vs unset ===
Parsed config: autoApprove=false (boolean), maxSeats=30 (number)
Empty vs unset: note="" (HEXISTS=1), missingNote=null (HEXISTS=0)</div>
<p><strong>Done when:</strong> Concurrent writes preserve both <code>bio="SWP391 Node.js team"</code> and <code>checkins=11</code>; <code>HSETNX</code> returns <code>1</code> then <code>0</code>; <code>HSCAN ... NOVALUES</code> counts all <code>5000</code> fields; <code>HRANDFIELD +3</code> returns 3 distinct fields and <code>-4 WITHVALUES</code> returns an 8-element flat array; and <code>parseRoomConfig</code> yields <code>autoApprove=false</code> (boolean), <code>maxSeats=30</code> (number), <code>note=""</code> (<code>HEXISTS=1</code>), and <code>missingNote=null</code> (<code>HEXISTS=0</code>).</p>

<h4>Task 2 — Cut 50,000-sensor RAM with <code>listpack</code> bucketing, recover <code>hashtable</code>, and audit with <code>MEMORY USAGE SAMPLES 0</code></h4>
<p><strong>Why this step:</strong> Every top-level Redis key pays ~90 bytes of global keyspace dict, <code>robj</code>, SDS, and allocator overhead before storing a single byte of payload (<a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Lesson 5.2</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3</a>). Packing 100 small objects per Hash keeps every bucket in contiguous <code>listpack</code> encoding and slashes memory — as long as neither threshold (<code>hash-max-listpack-entries</code>, default <code>512</code> on stock Redis 7.4/8.2 or <code>128</code> on stricter configs; and <code>hash-max-listpack-value = 64</code> bytes) is crossed, because promotion to <code>hashtable</code> is one-way.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>02-encoding-bucketing-buggy.mjs</code>: observe 50,000 flat <code>SET</code> keys using ~4.8 MB (<code>4.79M</code> on the authoring run), watch BOTH thresholds flip to <code>hashtable</code> (513 fields &gt; 512, or 1 field with an 80-byte value &gt; 64 bytes), confirm <code>HDEL</code> down to 9 fields stays permanently <code>hashtable</code>, and see why field count (<code>HLEN=500</code> on <code>many_tiny</code>) misleads compared to real RAM (<code>few_huge</code> takes ~40&times; more RAM than <code>many_tiny</code> despite 50&times; fewer fields).</li>
  <li>Save <code>02-encoding-bucketing-fixed.mjs</code> and complete <code>TODO 1–4</code>: read active limits via <code>CONFIG GET</code>; implement <code>bucketKey(id)</code> and <code>bucketField(id)</code> with safe <code>BUCKET_SIZE = 100</code> (below both 128 and 512) and measure real RAM savings; seed <code>labflow:bucket:promoted</code> (<code>s:1='ok'</code>, <code>s:2='ok'</code>, <code>s:bad</code> 100 bytes) and rebuild it back to <code>listpack</code> via filtering + temp key + atomic <code>RENAME</code>; and seed <code>labflow:hash:many_tiny</code> (500 fields) and <code>labflow:hash:few_huge</code> (10 &times; 20,000 B) before ranking candidates by <code>MEMORY USAGE ... SAMPLES 0</code> plus inspecting <code>INFO memory</code> and <code>MEMORY DOCTOR</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 2 Incident: 02-encoding-bucketing-buggy.mjs
// Reproduces 3 Hash encoding &amp; memory traps from Lesson 5.2:
//   (1) 50,000 IoT sensors stored as 50,000 top-level keys (paying key overhead 50,000 times)
//   (2) Exceeding either threshold (max entries OR 64 bytes) flips listpack -&gt; hashtable permanently (one-way)
//   (3) Field count (--bigkeys) misidentifies the real RAM culprit vs MEMORY USAGE SAMPLES 0 (--memkeys)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function extractMetric(infoText, field) {
  const line = infoText.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith(&#96;&#36;{field}:&#96;));
  return line ? line.split(':')[1].trim() : 'N/A';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: 50,000 flat top-level string keys ===');
    const N = 50_000;
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; N; i++) {
      pipe.set(&#96;labflow:iot:&#36;{i}&#96;, &#96;t:24.&#36;{i % 10}|ok&#96;);
    }
    await pipe.exec();
    const infoFlat = await redis.info('memory');
    console.log(&#96;DBSIZE: &#36;{await redis.dbsize()}&#96;);
    console.log(&#96;used_memory_human: &#36;{extractMetric(infoFlat, 'used_memory_human')}&#96;);
    console.log(&#96;used_memory_bytes: &#36;{extractMetric(infoFlat, 'used_memory')}&#96;);

    console.log('&#92;n=== Bug 2: Two silent thresholds &amp; one-way promotion to hashtable ===');
    await redis.flushdb();
    const [, maxEntriesStr] = await redis.config('GET', 'hash-max-listpack-entries');
    const maxEntries = Number(maxEntriesStr);
    // Threshold 1: exceed hash-max-listpack-entries (default 512 -&gt; insert 513 fields)
    const entriesArgs = [];
    for (let i = 0; i &lt; maxEntries + 1; i++) entriesArgs.push(&#96;s:&#36;{i}&#96;, &#96;&#36;{i}&#96;);
    await redis.hset('labflow:bucket:over_entries', ...entriesArgs);
    // Threshold 2: just 1 field, but its value is 80 bytes (&gt; 64 bytes)
    await redis.hset('labflow:bucket:over_value', 'url', 'x'.repeat(80));

    const enc1 = await redis.object('ENCODING', 'labflow:bucket:over_entries');
    const mem1 = await redis.memory('USAGE', 'labflow:bucket:over_entries', 'SAMPLES', 0);
    const enc2 = await redis.object('ENCODING', 'labflow:bucket:over_value');
    const mem2 = await redis.memory('USAGE', 'labflow:bucket:over_value', 'SAMPLES', 0);
    console.log(&#96;over_entries (&#36;{maxEntries + 1} fields, limit=&#36;{maxEntries}): encoding=&#36;{enc1}, memory=&#36;{mem1} bytes&#96;);
    console.log(&#96;over_value   (1 field, 80B, limit=64): encoding=&#36;{enc2}, memory=&#36;{mem2} bytes&#96;);

    // Delete down to just 9 fields — hashtable NEVER demotes back to listpack!
    const delFields = [];
    for (let i = 9; i &lt; maxEntries + 1; i++) delFields.push(&#96;s:&#36;{i}&#96;);
    await redis.hdel('labflow:bucket:over_entries', ...delFields);
    const encAfterDel = await redis.object('ENCODING', 'labflow:bucket:over_entries');
    console.log(&#96;After HDEL down to &#36;{await redis.hlen('labflow:bucket:over_entries')} fields: encoding=&#36;{encAfterDel} (STILL hashtable!)&#96;);

    console.log('&#92;n=== Bug 3: Field count (--bigkeys) vs real RAM (--memkeys / MEMORY USAGE) ===');
    const manySmall = [];
    for (let i = 0; i &lt; 500; i++) manySmall.push(&#96;c:&#36;{i}&#96;, String(i));
    await redis.hset('labflow:hash:many_tiny', ...manySmall);
    const fewHuge = [];
    for (let i = 0; i &lt; 10; i++) fewHuge.push(&#96;blob:&#36;{i}&#96;, 'A'.repeat(20_000));
    await redis.hset('labflow:hash:few_huge', ...fewHuge);

    console.log(&#96;many_tiny: HLEN=&#36;{await redis.hlen('labflow:hash:many_tiny')}, MEMORY=&#36;{await redis.memory('USAGE', 'labflow:hash:many_tiny', 'SAMPLES', 0)} bytes&#96;);
    console.log(&#96;few_huge : HLEN=&#36;{await redis.hlen('labflow:hash:few_huge')}, MEMORY=&#36;{await redis.memory('USAGE', 'labflow:hash:few_huge', 'SAMPLES', 0)} bytes&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of the incident script (<code>node 02-encoding-bucketing-buggy.mjs</code>)</strong> (exact byte totals depend on OS/allocator):</p>
<div class="out">=== Bug 1: 50,000 flat top-level string keys ===
DBSIZE: 50000
used_memory_human: 4.79M
used_memory_bytes: 5025200

=== Bug 2: Two silent thresholds &amp; one-way promotion to hashtable ===
over_entries (513 fields, limit=512): encoding=hashtable, memory=37024 bytes
over_value   (1 field, 80B, limit=64): encoding=hashtable, memory=272 bytes
After HDEL down to 9 fields: encoding=hashtable (STILL hashtable!)

=== Bug 3: Field count (--bigkeys) vs real RAM (--memkeys / MEMORY USAGE) ===
many_tiny: HLEN=500, MEMORY=5168 bytes
few_huge : HLEN=10, MEMORY=205496 bytes</div>
<p><strong>Starter skeleton (<code>02-encoding-bucketing-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 2 Starter: 02-encoding-bucketing-fixed.mjs
// Complete TODO 1–4 to slash RAM for 50,000 IoT sensors using hash bucketing
// and audit memory with MEMORY USAGE SAMPLES 0 + MEMORY DOCTOR.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const BUCKET_SIZE = 100; // TODO: keep strictly below hash-max-listpack-entries (128/512)

function bucketKey(id) {
  // TODO 2: return &#96;labflow:iot:b:&#36;{Math.floor(id / BUCKET_SIZE)}&#96;
  return &#96;labflow:iot:&#36;{id}&#96;;
}

function bucketField(id) {
  // TODO 2: return String(id % BUCKET_SIZE)
  return 'v';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Read active limits with CONFIG GET hash-max-listpack-entries and hash-max-listpack-value.

    // TODO 2: Seed 50,000 sensors (value &#96;t:24.&#36;{i % 10}|ok&#96;) two ways:
    //   (a) 50,000 flat SET keys &#96;labflow:iot:&#36;{i}&#96;
    //   (b) 100-per-hash buckets using bucketKey(i) / bucketField(i)
    // Measure used_memory, DBSIZE, OBJECT ENCODING labflow:iot:b:0, and RAM savings ratio.
    // Look up sensor id = 42317 to verify reverse bucket lookup returns "t:24.7|ok".

    // TODO 3: First create a promoted hashtable:
    //   HSET labflow:bucket:promoted s:1 ok s:2 ok s:bad &lt;100-byte string, e.g. 'x'.repeat(100)&gt;
    // Check OBJECT ENCODING &amp; MEMORY USAGE SAMPLES 0 before rebuilding; then filter clean fields
    // (Buffer.byteLength(v) &lt;= 64), write to &#96;labflow:bucket:promoted:rebuild&#96;, atomic RENAME back,
    // and re-check to confirm it returns to listpack (2 clean fields kept).

    // TODO 4: First seed two sample hashes to contrast HLEN vs actual RAM:
    //   - labflow:hash:many_tiny: 500 fields (c:0..c:499, values '0'..'499')
    //   - labflow:hash:few_huge : 10 fields (blob:0..blob:9, each value 'A'.repeat(20_000))
    // Rank ['labflow:iot:b:0', 'labflow:hash:many_tiny', 'labflow:hash:few_huge'] by
    // MEMORY USAGE ... SAMPLES 0 (like --memkeys -&gt; few_huge ranks #1), then call MEMORY DOCTOR
    // and read used_memory_overhead + mem_fragmentation_ratio from INFO memory.

    console.log('TODO: complete Tasks 2.1–2.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output once fixed (<code>node 02-encoding-bucketing-fixed.mjs</code>)</strong> (exact bytes, fragmentation ratio, and <code>MEMORY DOCTOR</code> message vary by platform and total RAM used — note <code>MEMORY DOCTOR</code> skips deep checks when total usage is only a few MB):</p>
<div class="out">=== Step 1: Inspect default listpack thresholds ===
hash-max-listpack-entries=512, hash-max-listpack-value=64

=== Step 2: 50,000 sensors — flat SET vs 100-per-hash bucketing ===
Flat SET   : DBSIZE=50000, used_memory=4.81M (5048720 bytes)
Bucket Hash: DBSIZE=500, used_memory=1.72M (1802112 bytes), encoding=listpack, bucket0=1584 bytes
Memory savings ratio: 2.80x less RAM
Lookup sensor 42317 -&gt; key=labflow:iot:b:423, field=17, value="t:24.7|ok"

=== Step 3: Recover a promoted hashtable back to listpack ===
Before rebuild: encoding=hashtable, memory=400 bytes
After rebuild : encoding=listpack, memory=80 bytes (kept 2 clean fields)

=== Step 4: Rank culprits by MEMORY USAGE SAMPLES 0 + MEMORY DOCTOR ===
  labflow:hash:few_huge     HLEN=  10  MEMORY=205496 bytes
  labflow:hash:many_tiny    HLEN= 500  MEMORY=5168 bytes
  labflow:iot:b:0           HLEN= 100  MEMORY=1584 bytes
Top RAM culprit (what --memkeys finds): labflow:hash:few_huge
INFO memory: used_memory_overhead=915864 bytes, mem_fragmentation_ratio=12.18
MEMORY DOCTOR: Hi Sam, this instance is empty or is using very little memory, my issues detector can't be used in these conditions. Please, leave for your mission on Earth and fill it with some data. The new Sam and I will be back to our programming as soon as I finished rebooting.</div>
<p><strong>Done when:</strong> <code>DBSIZE</code> drops from <code>50000</code> to <code>500</code> with <code>encoding=listpack</code> and at least <code>2.0x</code> RAM reduction; reverse lookup of sensor <code>42317</code> returns <code>"t:24.7|ok"</code> from <code>labflow:iot:b:423</code> field <code>17</code>; rebuilding <code>labflow:bucket:promoted</code> restores <code>encoding=listpack</code>; and <code>MEMORY USAGE SAMPLES 0</code> ranks <code>labflow:hash:few_huge</code> first. <em>Compare only the &ge; 2.0&times; ratio, encodings, and #1 ranking — do not match exact byte totals (e.g., 1,584 B or 4.81M), which vary between Docker <code>redis:7.4-alpine</code> and macOS Redis 8.2.2.</em></p>

<h4>Task 3 — Benchmark three object models, apply the three decision questions, flatten nested specs, and standardize keys</h4>
<p><strong>Why this step:</strong> "Put a user in Redis" has three native answers (JSON string, Hash, split keys) plus an external module (RedisJSON, unavailable on many managed hosts). Measuring your actual payload and answering three questions — whole vs partial read, any partial write, and per-field TTL — eliminates guesswork (<a href="/courses/redis/learn?lessonSlug=rd-5-3-mo-hinh-doi-tuong">Lesson 5.3</a>). And a consistent colon-separated key schema (<a href="/courses/redis/learn?lessonSlug=rd-2-1-dat-ten-khoa">Lesson 2.1</a>) makes <code>SCAN MATCH</code>, zero-downtime <code>v2:</code> migrations, and 2 AM <code>tmp:</code> cleanups possible.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save <code>03-modeling-objects.mjs</code> and complete <code>TODO 1–4</code>:
    <ul>
      <li><code>TODO 1</code>: Store the provided 6-field <code>PROFILE</code> (<code>id</code>, <code>name</code>, <code>email</code>, <code>plan</code>, <code>bio</code>, <code>logins</code>; ~111-byte JSON) as JSON string (<code>labflow:u:json:1042</code>), Hash (<code>labflow:u:hash:1042</code>), and 6 split keys (<code>labflow:u:split:1042:*</code>), printing <code>OBJECT ENCODING</code> and total <code>MEMORY USAGE SAMPLES 0</code>. Then update <code>bio</code> to 90 bytes (<code>'B'.repeat(90)</code>) on the Hash to witness the <code>listpack</code> &rarr; <code>hashtable</code> flip.</li>
      <li><code>TODO 2</code>: Implement <code>chooseObjectModel(workload)</code> using the 6 fields <code>{ partialRead, partialWrite, perFieldTtl, deepNested, isArray, redisVersion }</code> and verify all 5 LabFlow entities in <code>CASES</code> pass (<code>allMatched=true</code>).</li>
      <li><code>TODO 3</code>: Store nested <code>ROOM_SPECS</code> (<code>cpu: 'i7-13700'</code>, <code>ramGb: 32</code>, <code>gpu: 'RTX4060'</code>) on <code>labflow:room:A101</code> using both Approach 1 (dotted fields <code>specs.cpu</code>, <code>specs.ramGb</code>, <code>specs.gpu</code> — then atomically upgrade <code>specs.ramGb</code> from <code>32</code> to <code>64</code> and query with <code>HSCAN ... MATCH "specs.*" NOVALUES</code>) and Approach 2 (<code>specs_json</code> sub-object string, left untouched at <code>32</code>), and keep <code>ROOM_TAGS</code> (<code>iot</code>, <code>soldering</code>, <code>oscilloscope</code>) in a dedicated Set <code>labflow:room:A101:tags</code> (never <code>tags.0</code>, <code>tags.1</code>).</li>
      <li><code>TODO 4</code>: Write <code>type:id:aspect</code> keys (<code>labflow:user:1042</code>, <code>labflow:user:1042:prefs</code>, <code>labflow:user:1042:roles</code>) plus a versioned <code>labflow:user:v2:1042</code> migration key and a <code>tmp:export:99</code> key with 300s TTL, then prove clean discovery with <code>SCAN 0 MATCH "labflow:user:1042*"</code>.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Task 3 Starter: 03-modeling-objects.mjs
// Lesson 5.3 practice: measure 3 storage models (JSON / Hash / split keys),
// apply the 3-question decision rule, flatten nested objects, and standardize key naming.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// Step 1 fixture (6 fields -&gt; ~111-byte JSON):
const PROFILE = {
  id: '1042',
  name: 'Cuong',
  email: 'c@example.com',
  plan: 'pro',
  bio: 'Backend student at FPTU',
  logins: '37',
};

// Step 2 fixtures (5 real LabFlow entities &amp; expected answers):
// workload shape: { partialRead, partialWrite, perFieldTtl, deepNested, isArray, redisVersion }
const CASES = [
  { name: 'User session (token expires separately, Redis 7.4)', input: { partialRead: true, partialWrite: true, perFieldTtl: true, deepNested: false, isArray: false, redisVersion: 7.4 }, expected: 'hash_with_hexpire' },
  { name: 'User session on legacy Redis 7.0', input: { partialRead: true, partialWrite: true, perFieldTtl: true, deepNested: false, isArray: false, redisVersion: 7.0 }, expected: 'split_keys' },
  { name: 'Immutable 3-level nested syllabus cache (whole GET)', input: { partialRead: false, partialWrite: false, perFieldTtl: false, deepNested: true, isArray: false, redisVersion: 7.4 }, expected: 'json_string' },
  { name: 'Lab room status (worker updates temp, admin updates status)', input: { partialRead: true, partialWrite: true, perFieldTtl: false, deepNested: false, isArray: false, redisVersion: 7.4 }, expected: 'hash' },
  { name: 'Room equipment tag list', input: { partialRead: false, partialWrite: true, perFieldTtl: false, deepNested: false, isArray: true, redisVersion: 7.4 }, expected: 'separate_set_or_list' },
];

// Step 3 room A101 fixtures:
const ROOM_SPECS = { cpu: 'i7-13700', ramGb: 32, gpu: 'RTX4060' };
const ROOM_TAGS = ['iot', 'soldering', 'oscilloscope'];

function chooseObjectModel(workload) {
  // TODO 2: Implement the 3-question decision matrix using workload's 6 fields:
  //   { partialRead, partialWrite, perFieldTtl, deepNested, isArray, redisVersion }
  //   - If isArray: 'separate_set_or_list'
  //   - If perFieldTtl: redisVersion &gt;= 7.4 -&gt; 'hash_with_hexpire', else -&gt; 'split_keys'
  //   - If deepNested &amp;&amp; !partialWrite: 'json_string'
  //   - If partialWrite || partialRead: 'hash'
  //   - Default (whole read, whole write): 'json_string'
  return 'TODO';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Store PROFILE in 3 models:
    //   A) JSON string: labflow:u:json:1042 (JSON.stringify(PROFILE))
    //   B) Hash:        labflow:u:hash:1042
    //   C) Split keys:  labflow:u:split:1042:{id,name,email,plan,bio,logins}
    // Measure OBJECT ENCODING and total MEMORY USAGE ... SAMPLES 0 for each.
    // Then HSET bio to 'B'.repeat(90) on Hash to observe promotion to hashtable.

    // TODO 2: Run chooseObjectModel(c.input) across all 5 entries in CASES,
    // compare against c.expected, and print allMatched=true.

    // TODO 3: On labflow:room:A101, store name='IoT Lab A101' + ROOM_SPECS two ways:
    //   Approach 1: dotted fields (specs.cpu, specs.ramGb, specs.gpu) -&gt; atomically update
    //               specs.ramGb from '32' to '64', scan with HSCAN MATCH "specs.*" NOVALUES, and HMGET.
    //   Approach 2: specs_json field holding JSON.stringify(ROOM_SPECS) (left at ramGb=32).
    //   And store ROOM_TAGS in a separate Set labflow:room:A101:tags (check SISMEMBER 'iot' and SCARD).

    // TODO 4: Create consistent type:id:aspect + v2 migration + tmp keys:
    //   - Hash labflow:user:1042 (name='Cuong')
    //   - Hash labflow:user:1042:prefs (theme='dark')
    //   - Set  labflow:user:1042:roles ('student', 'lab_monitor')
    //   - Hash labflow:user:v2:1042 (fullName='Thai Cuong', schema='2')
    //   - String tmp:export:99 ('in-progress', EX 300)
    // Scan with SCAN 0 MATCH "labflow:user:1042*" and verify EXISTS v2 + TTL tmp:export:99.

    console.log('TODO: complete Tasks 3.1–3.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output once completed (<code>node 03-modeling-objects.mjs</code>)</strong> (exact bytes vary slightly by Redis version/allocator; notice how on Redis 8.2.2 a 111-byte JSON string exceeds the 44-byte <code>embstr</code> limit into <code>raw</code>, making the 6-field <code>listpack</code> Hash slightly smaller until a field exceeds 64 bytes!):</p>
<div class="out">=== Step 1: Same student profile in 3 native models (measured) ===
A) JSON string : encoding=raw        memory=176 bytes (1 key)
B) Hash        : encoding=listpack   memory=160 bytes (1 key)
C) Split keys  : encodings=[int,embstr] memory=368 bytes (6 keys)
B') Hash with 90B bio: encoding=hashtable, memory=584 bytes

=== Step 2: Decision matrix on 5 real LabFlow entities ===
  [OK] User session (token expires separately, Redis 7.4) -&gt; hash_with_hexpire
  [OK] User session on legacy Redis 7.0 -&gt; split_keys
  [OK] Immutable 3-level nested syllabus cache (whole GET) -&gt; json_string
  [OK] Lab room status (worker updates temp, admin updates status) -&gt; hash
  [OK] Room equipment tag list -&gt; separate_set_or_list
allMatched=true

=== Step 3: Flattening nested specs (dotted fields vs JSON field) + Set for tags ===
Dotted fields via HSCAN MATCH "specs.*" NOVALUES: [specs.cpu, specs.gpu, specs.ramGb]
HMGET specs.* after atomic RAM upgrade: [i7-13700, 64, RTX4060]
JSON sub-field specs_json.ramGb (untouched): 32
Separate Set labflow:room:A101:tags SISMEMBER iot=1, SCARD=3

=== Step 4: Consistent key schema (type:id:aspect + v2 migration + tmp:) ===
SCAN MATCH "labflow:user:1042*" -&gt; [labflow:user:1042, labflow:user:1042:prefs, labflow:user:1042:roles]
Versioned key v2 exists=1, tmp: key TTL=300s</div>
<p><strong>Done when:</strong> All 3 models print their real encodings and preserve the relative ranking (<code>Hash</code> &lt; <code>JSON</code> &lt; <code>split</code> — or at minimum both single-key models far cheaper than 6 split keys — compare only ranking and encodings, NOT exact byte totals like 160/176/368 B which differ between Docker <code>redis:7.4-alpine</code> and macOS Redis 8.2.2) and the 90-byte <code>bio</code> flips Hash to <code>hashtable</code>; <code>allMatched=true</code>; <code>HSCAN MATCH "specs.*" NOVALUES</code> returns all 3 dotted fields and <code>HMGET</code> reflects the atomic <code>64</code> GB update; <code>labflow:room:A101:tags</code> reports <code>SCARD=3</code>; and <code>SCAN</code> finds all 3 <code>labflow:user:1042*</code> keys cleanly.</p>

<h4>Task 4 — Master <code>HEXPIRE</code> (Redis 7.4+): version guard, 5 return codes, <code>hexpired</code> events, and 3 unlocked patterns</h4>
<p><strong>Why this step:</strong> Redis 7.4 finally added field-level TTLs via <code>HEXPIRE</code> and seven sibling commands (<a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Lesson 5.4</a>). Because the return codes ARE the API contract — and deploying <code>HEXPIRE</code> onto Redis 7.2 fails open after <code>HSET</code> succeeds — you must test every return code, single-flag condition (<code>NX | XX | GT | LT</code>), <code>HPERSIST</code>, and keyspace notification on real Redis.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>04-hexpire-field-ttl-buggy.mjs</code>: see why omitting <code>FIELDS</code> throws an argument error, why passing <code>-1</code> throws <code>ERR invalid expire time, must be &gt;= 0</code> while passing <code>0</code> returns <code>[2]</code> and <strong>deletes</strong> <code>token</code> immediately, and why <code>ttl &lt; 0</code> falsely marks persistent <code>user</code> (<code>-1</code>) as missing (<code>-2</code>).</li>
  <li>Save <code>04-hexpire-field-ttl-fixed.mjs</code> and complete <code>TODO 1–4</code>: add a startup version check (&ge; 7.4); exercise all 5 return codes (<code>1</code>, <code>0</code> with single-flag <code>NX</code> and <code>GT</code> — note that Lesson 5.4 illustrates <code>XX GT</code> together, but we tested that against real Redis and Redis rejected it with <code>ERR Mandatory argument FIELDS is missing or not at the right position</code>: pass only ONE condition flag, and <code>GT</code> alone already leaves persistent fields untouched because no-TTL = infinity!, <code>-2</code> on missing field &amp; missing key vs <code>WRONGTYPE</code> on a String key, <code>2</code> on <code>HEXPIRE 0</code>, and <code>-1</code> via <code>HPERSIST</code>/<code>HTTL</code>) and observe <code>OBJECT ENCODING = listpackex</code>; enable <code>notify-keyspace-events KEAg</code> and watch last-field expiry delete <code>labflow:ephemeral</code> while firing both <code>hexpired</code> and <code>del</code>; and build all 3 unlocked patterns (bucketed cache with independent TTLs, self-cleaning rate-limit bucket, and <code>HEXPIREAT</code> feature flag).</li>
</ol>
<pre><code class="language-javascript">// Task 4 Incident: 04-hexpire-field-ttl-buggy.mjs
// Reproduces 3 common HEXPIRE mistakes (Redis 7.4+, Lesson 5.4):
//   (1) Omitting the mandatory FIELDS &lt;numfields&gt; clause
//   (2) Passing -1 (error) or 0 to "disable TTL" -&gt; DELETES the field immediately (code 2!)
//   (3) Conflating HTTL -1 (exists, no TTL) and -2 (missing field)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const key = 'labflow:sess:buggy';
    await redis.hset(key, 'user', '1042', 'token', 'tok_abc', 'csrf', 'csrf_xyz');
    await redis.hexpire(key, 600, 'FIELDS', 1, 'token');

    console.log('=== Bug 1: Missing mandatory FIELDS clause ===');
    try {
      await redis.call('HEXPIRE', key, 300, 'csrf');
    } catch (err) {
      console.log(&#96;HEXPIRE without FIELDS threw: &#36;{err.message}&#96;);
    }

    console.log('&#92;n=== Bug 2: Trying -1 or 0 to "disable TTL" instead of HPERSIST ===');
    try {
      await redis.hexpire(key, -1, 'FIELDS', 1, 'token');
    } catch (err) {
      console.log(&#96;HEXPIRE -1 threw: &#36;{err.message}&#96;);
    }
    const delCode = await redis.hexpire(key, 0, 'FIELDS', 1, 'token');
    const stillThere = await redis.hexists(key, 'token');
    console.log(&#96;HEXPIRE 0 returned: [&#36;{delCode.join(', ')}] (2 = deleted immediately!)&#96;);
    console.log(&#96;HEXISTS token after HEXPIRE 0: &#36;{stillThere} (LOST!)&#96;);

    console.log('&#92;n=== Bug 3: Conflating HTTL -1 (no TTL) and -2 (missing field) ===');
    const ttls = await redis.httl(key, 'FIELDS', 2, 'user', 'nosuch');
    console.log(&#96;HTTL [user, nosuch] = [&#36;{ttls.join(', ')}]&#96;);
    for (const [name, val] of [['user', ttls[0]], ['nosuch', ttls[1]]]) {
      // Bug: treats every negative code as "missing"
      const status = val &lt; 0 ? 'MISSING_OR_EXPIRED' : &#96;expires in &#36;{val}s&#96;;
      console.log(&#96;  buggy check(&#36;{name}) =&gt; &#36;{status}&#96;);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of the incident script (<code>node 04-hexpire-field-ttl-buggy.mjs</code>):</strong></p>
<div class="out">=== Bug 1: Missing mandatory FIELDS clause ===
HEXPIRE without FIELDS threw: ERR wrong number of arguments for 'hexpire' command

=== Bug 2: Trying -1 or 0 to "disable TTL" instead of HPERSIST ===
HEXPIRE -1 threw: ERR invalid expire time, must be &gt;= 0
HEXPIRE 0 returned: [2] (2 = deleted immediately!)
HEXISTS token after HEXPIRE 0: 0 (LOST!)

=== Bug 3: Conflating HTTL -1 (no TTL) and -2 (missing field) ===
HTTL [user, nosuch] = [-1, -2]
  buggy check(user) =&gt; MISSING_OR_EXPIRED
  buggy check(nosuch) =&gt; MISSING_OR_EXPIRED</div>
<p><strong>Starter skeleton (<code>04-hexpire-field-ttl-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 4 Starter: 04-hexpire-field-ttl-fixed.mjs
// Complete TODO 1–4 to master HEXPIRE (Redis 7.4+): version guard, all 5 return codes,
// hexpired keyspace events on last-field expiry, and 3 unlocked patterns.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function assertRedisSupportsHexpire(redis) {
  // TODO 1: Read INFO server, parse redis_version (major.minor),
  // fail fast on startup if &lt; 7.4 to prevent fail-open runtime bugs.
  return '0.0.0';
}

function classifyHttl(code) {
  // TODO 2: Distinguish -2 ('missing'), -1 ('persistent'), &gt;= 0 ('expiring')
  return 'unknown';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Call assertRedisSupportsHexpire(redis)

    // TODO 2: On labflow:sess:s1 (user, token, csrf, temp):
    //   - HEXPIRE token 1800s, csrf 600s -&gt; check OBJECT ENCODING (listpackex)
    //   - Test single condition flags: HEXPIRE NX on token (0),
    //     HEXPIRE GT 3600s (1), HEXPIRE GT 100s (0), HEXPIRE GT on no-TTL user (0)
    //   - Test missing field (-2), missing key (-2), and wrong key type (WRONGTYPE)
    //   - Test HEXPIRE 0 on temp (code 2 -&gt; immediate delete, HEXISTS=0)
    //   - Use HPERSIST on csrf (1) -&gt; HTTL returns -1; classify all via classifyHttl().

    // TODO 3: Enable notify-keyspace-events KEAg, subscribe __keyevent@0__:* on a dedicated connection,
    // set HPEXPIRE 200ms on labflow:ephemeral's sole field, wait 450ms -&gt;
    // verify BOTH 'hexpired' AND 'del' notifications arrive and EXISTS=0, TYPE=none.

    // TODO 4: Build 3 patterns unlocked by Redis 7.4:
    //   (a) Bucketed cache labflow:cache:b:0 with 2 items having independent TTLs (300s, 60s)
    //   (b) Self-cleaning rate-limit bucket: HINCRBY + HEXPIRE 120 NX
    //   (c) Scheduled feature flag: HEXPIREAT + HEXPIRETIME.

    console.log('TODO: complete Tasks 4.1–4.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output once fixed (<code>node 04-hexpire-field-ttl-fixed.mjs</code>)</strong> (on Docker <code>redis:7.4-alpine</code> you will see <code>redis_version=7.4.x</code> instead of <code>8.2.2</code> — everything else, including <code>listpackex</code>, all 5 return codes, and <code>hexpired</code>/<code>del</code> events, behaves identically; exact remaining TTL seconds may be 1s lower if a second ticks over):</p>
<div class="out">=== Step 1: Fail-fast server version guard (&gt;= 7.4) ===
Verified redis_version=8.2.2 (&gt;= 7.4, HEXPIRE supported)

=== Step 2: All 5 return codes + NX/XX/GT/LT + HPERSIST + listpackex ===
HEXPIRE set token=[1], csrf=[1], encoding=listpackex
Conditions: NX(has TTL)=[0], GT 3600=[1], GT 100=[0], GT on no-TTL user=[0]
Missing field=[-2], missing key=[-2], wrong type="WRONGTYPE Operation against a key holding the wrong kind of value"
HEXPIRE 0 temp=[2] (HEXISTS=0); HPERSIST csrf=[1]
  HTTL token       -&gt; 3600 (expiring)
  HTTL csrf        -&gt;   -1 (persistent)
  HTTL user        -&gt;   -1 (persistent)
  HTTL nosuchfield -&gt;   -2 (missing)

=== Step 3: Last-field expiry deletes key + fires hexpired &amp; del events ===
Before expiry: EXISTS=1; After 450ms: EXISTS=0, TYPE=none
Captured keyevent notifications: [hexpired:labflow:ephemeral, del:labflow:ephemeral]

=== Step 4: Three patterns unlocked by HEXPIRE ===
(a) Bucketed cache per-item HTTL: item:1=300s, item:2=60s
(b) Rate-limit bucket: count=1-&gt;2, HEXPIRE NX=[1]-&gt;[0]
(c) Scheduled flag: HEXPIREAT=[1], HEXPIRETIME matches target=true</div>
<p><strong>Done when:</strong> Version guard passes on &ge; 7.4; <code>OBJECT ENCODING</code> reports <code>listpackex</code>; all 5 return codes (<code>1</code>, <code>0</code>, <code>-2</code>, <code>2</code>, <code>-1</code>) and <code>WRONGTYPE</code> match; <code>labflow:ephemeral</code> vanishes after 450 ms (<code>EXISTS=0</code>, <code>TYPE=none</code>) with both <code>hexpired</code> and <code>del</code> captured; and all 3 patterns report expected independent <code>HTTL</code>s, <code>HEXPIRE NX [1]-&gt;[0]</code>, and <code>HEXPIRETIME matches target=true</code>.</p>

<h4>Task 5 — Build all four production Hash patterns: revocable sessions, non-negative cart, bounded stats, and hot-reload config</h4>
<p><strong>Why this step:</strong> Nearly every real Node.js backend needs sessions, carts, daily counters, and live feature config — and every one of them has one subtle detail separating a toy demo from production (<a href="/courses/redis/learn?lessonSlug=rd-5-5-hash-thuc-te">Lesson 5.5</a>). Every pattern here stays safe ONLY because something concrete bounds its size or lifetime.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>05-hash-patterns-buggy.mjs</code>: reproduce an un-revocable session store (no reverse index), a borrow cart dropping to <code>-4</code> via <code>HINCRBY -5</code>, a daily stats hash exploding to 601 fields (<code>hashtable</code>) from arbitrary user URLs, and a config loader broken by <code>"false"</code> and empty Redis (<code>NaN</code>).</li>
  <li>Save <code>05-hash-patterns-fixed.mjs</code> and complete <code>TODO 1–4</code>:
    <ul>
      <li><strong>Pattern 1:</strong> <code>createSession</code> (<code>MULTI</code>: <code>HSET</code> + <code>EXPIRE 1800</code> + <code>SADD user:&lt;id&gt;:sessions</code> + <code>EXPIRE 86400</code> on the reverse index, plus <code>HEXPIRE 900</code> on <code>csrf</code>), <code>readSession</code> (sliding expiry via <code>MULTI</code> <code>HMGET</code> + <code>EXPIRE</code>), and <code>revokeAll</code>.</li>
      <li><strong>Pattern 2:</strong> Concurrent two-tab cart updates plus the short atomic Lua clamp provided in the starter/Hint 3 (copy it verbatim for now — you will study Lua scripting in depth in <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chapter 7</a>) that runs <code>HINCRBY</code> and immediately <code>HDEL</code>s the field if the result is <code>&lt;= 0</code>, plus a 7-day <code>EXPIRE</code>.</li>
      <li><strong>Pattern 3:</strong> Daily stats hash guarded by an explicit allowlist of dimensions, <code>EXPIRE ... NX</code> 90 days, staying <code>listpack</code> so <code>HGETALL</code> is genuinely safe.</li>
      <li><strong>Pattern 4:</strong> Hot-reloadable config with code-owned defaults (boots cleanly on empty Redis), strict <code>=== '1'</code> parsing, <code>notify-keyspace-events Kh</code> on a dedicated <code>redis.duplicate()</code> subscriber (<a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Lesson 1.5</a>), and a periodic fallback reload recovering missed fire-and-forget Pub/Sub updates (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Chapter 8</a>).</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Task 5 Incident: 05-hash-patterns-buggy.mjs
// Reproduces 4 hidden bugs across the 4 production Hash patterns (Lesson 5.5) in LabFlow:
//   (1) Session store lacks reverse index -&gt; cannot revoke all devices on password reset
//   (2) Borrow cart HINCRBY underflows to negative (-4)!
//   (3) Daily stats hash accepts unbounded user URLs -&gt; explodes into hashtable
//   (4) Config loader trusts raw.signupsOpen ("false" is truthy!) and breaks on empty Redis
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Session without reverse index cannot revokeAll ===');
    await redis.hset('labflow:sess:s-laptop', 'user', '1042', 'ip', '10.0.0.1');
    await redis.hset('labflow:sess:s-phone', 'user', '1042', 'ip', '10.0.0.2');
    const reverseIndexExists = await redis.exists('labflow:user:1042:sessions');
    console.log(&#96;Reverse index labflow:user:1042:sessions exists? &#36;{reverseIndexExists} (must SCAN whole DB to logout all!)&#96;);

    console.log('&#92;n=== Bug 2: Borrow cart HINCRBY goes negative ===');
    await redis.hincrby('labflow:cart:1042', 'kit:arduino', 2);
    await redis.hincrby('labflow:cart:1042', 'kit:oscilloscope', 1);
    await redis.hincrby('labflow:cart:1042', 'kit:oscilloscope', -5);
    console.log('Buggy cart state:', JSON.stringify(await redis.hgetall('labflow:cart:1042')));

    console.log('&#92;n=== Bug 3: Unbounded user-supplied dimension blows up daily stats hash ===');
    const statsKey = 'labflow:stats:2026-12-06';
    const pipe = redis.pipeline();
    pipe.hincrby(statsKey, 'bookings', 10);
    for (let i = 0; i &lt; 600; i++) {
      // Bug: appends arbitrary user URLs/queries as Hash fields (&gt; 512 fields!)
      pipe.hincrby(statsKey, &#96;path:/rooms?search=user_q_&#36;{i}&#96;, 1);
    }
    await pipe.exec();
    console.log(&#96;Daily stats HLEN=&#36;{await redis.hlen(statsKey)}, encoding=&#36;{await redis.object('ENCODING', statsKey)} (exploded out of listpack!)&#96;);

    console.log('&#92;n=== Bug 4: Config hash reads "false" as truthy &amp; fails on empty Redis ===');
    await redis.hset('labflow:config:app', 'signupsOpen', 'false', 'maxUploadMb', '25');
    const raw = await redis.hgetall('labflow:config:app');
    console.log(&#96;if (raw.signupsOpen) on "false" =&gt; &#36;{Boolean(raw.signupsOpen)} (WRONG: signups appear OPEN!)&#96;);
    await redis.del('labflow:config:app');
    const emptyRaw = await redis.hgetall('labflow:config:app');
    console.log(&#96;On empty Redis: Number(emptyRaw.maxUploadMb) =&gt; &#36;{Number(emptyRaw.maxUploadMb)} (NaN breaks upload guard!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output of the incident script (<code>node 05-hash-patterns-buggy.mjs</code>):</strong></p>
<div class="out">=== Bug 1: Session without reverse index cannot revokeAll ===
Reverse index labflow:user:1042:sessions exists? 0 (must SCAN whole DB to logout all!)

=== Bug 2: Borrow cart HINCRBY goes negative ===
Buggy cart state: {"kit:arduino":"2","kit:oscilloscope":"-4"}

=== Bug 3: Unbounded user-supplied dimension blows up daily stats hash ===
Daily stats HLEN=601, encoding=hashtable (exploded out of listpack!)

=== Bug 4: Config hash reads "false" as truthy &amp; fails on empty Redis ===
if (raw.signupsOpen) on "false" =&gt; true (WRONG: signups appear OPEN!)
On empty Redis: Number(emptyRaw.maxUploadMb) =&gt; NaN (NaN breaks upload guard!)</div>
<p><strong>Starter skeleton (<code>05-hash-patterns-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Task 5 Starter: 05-hash-patterns-fixed.mjs
// Complete TODO 1–4 to build all 4 production Hash patterns for LabFlow (Lesson 5.5).
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// Short atomic Lua script (copy/use verbatim for TODO 2; you will study Lua in depth in Chapter 7):
// Runs HINCRBY atomically; if the new quantity is &lt;= 0, deletes the field with HDEL and returns 0.
const CART_ADJUST_LUA = &#96;
local q = redis.call('HINCRBY', KEYS[1], ARGV[1], tonumber(ARGV[2]))
if q &lt;= 0 then
  redis.call('HDEL', KEYS[1], ARGV[1])
  return 0
end
return q
&#96;;

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1 (Revocable session store):
    //   - createSession(userId, ip): MULTI HSET + EXPIRE 1800 + SADD user:&lt;id&gt;:sessions sid + EXPIRE 86400
    //     plus HEXPIRE 900s on the csrf field inside the session.
    //   - readSession(sid): MULTI HMGET (user, ip) + EXPIRE 1800 (sliding expiry).
    //   - revokeAll(userId): SMEMBERS -&gt; DEL every sess:&lt;sid&gt; + DEL reverse index.

    // TODO 2 (Two-tab safe borrow cart that never goes negative):
    //   - Run concurrent updates via redis.eval(CART_ADJUST_LUA, 1, cartKey, ...) on 2 kits
    //     (kit:arduino +2, kit:oscilloscope +1) -&gt; both survive.
    //   - Reuse CART_ADJUST_LUA above (copy verbatim — Lua is covered in depth in Chapter 7) to
    //     decrement kit:oscilloscope (1) by -5 -&gt; returns 0 &amp; auto-HDEL instead of -4; set 7-day EXPIRE (604800s).

    // TODO 3 (Bounded daily analytics counter hash):
    //   - Allow only a fixed dimension allowlist (bookings, checkins, type:iot, type:ai, deposit_vnd).
    //   - Use HINCRBY / HINCRBYFLOAT + EXPIRE ... NX 90d; reject arbitrary path:*;
    //     confirm OBJECT ENCODING is listpack and HGETALL is safe.

    // TODO 4 (Hot-reloadable config without deploy):
    //   - loadConfig(): defaults live in code (maxUploadMb: 25, signupsOpen: false),
    //     coerce booleans with === '1', boot cleanly on empty Redis.
    //   - Enable notify-keyspace-events Kh, subscribe __keyspace@0__:labflow:config:app on a dedicated
    //     redis.duplicate() connection -&gt; HSET triggers live reload;
    //     plus a periodic fallback reload recovering missed Pub/Sub events.

    console.log('TODO: complete Tasks 5.1–5.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output once fixed (<code>node 05-hash-patterns-fixed.mjs</code>):</strong></p>
<div class="out">=== Pattern 1: Revocable Session Store + sliding expiry + HEXPIRE csrf ===
Created 2 sessions; readSession(sid1)={"userId":1042,"ip":"10.0.0.1"}, csrf HTTL=900s, reverseIndex TTL=86400s
revokeAll(1042) removed 2 sessions; readSession(sid1)=null, indexExists=0

=== Pattern 2: Concurrent Borrow Cart (never goes negative) ===
Adjust kit:oscilloscope by -5 returned=0 (auto-HDEL instead of -4!)
Cart contents={"kit:arduino":"2"}, TTL=604800s

=== Pattern 3: Bounded Daily Analytics Hash (safe HGETALL) ===
Rejected unbounded dimension path:*? true
Daily stats (listpack, TTL=7776000s): {"bookings":"12","checkins":"10","type:iot":"7","type:ai":"5","deposit_vnd":"150.5"}

=== Pattern 4: Hot-Reloadable Config (code defaults + duplicate sub + fallback) ===
Boot on empty Redis (code defaults): {"maxUploadMb":25,"signupsOpen":false,"bannerText":""}
After live HSET (via keyspace notification, hits=1): {"maxUploadMb":50,"signupsOpen":true,"bannerText":"LabFlow maintenance Sunday"}
After missed Pub/Sub event + periodic fallback loadConfig(): {"maxUploadMb":50,"signupsOpen":false,"bannerText":"LabFlow maintenance Sunday"}</div>
<p><strong>Done when:</strong> <code>revokeAll(1042)</code> deletes both sessions and the reverse index; decrementing <code>kit:oscilloscope</code> by <code>-5</code> returns <code>0</code> and removes the field; daily stats reject <code>path:*</code> and stay <code>listpack</code> with <code>TTL &gt; 0</code>; and config boots on empty Redis with defaults, updates live via keyspace notification (<code>hits=1</code>), and recovers a missed write via fallback <code>loadConfig()</code>.</p>

<h4>Task 6 — 2 AM incident audit: diagnose and fix four silent Chapter 5 bugs in a staging PR</h4>
<p><strong>Why this step:</strong> On the job, you rarely write Redis features from a blank page — far more often you review a teammate's PR or wake up at 2 AM to an incident whose unit tests all passed. This audit bundles four realistic silent bugs across Lessons 5.1, 5.2, 5.4, and 5.5.</p>
<p><strong>What to do:</strong></p>
<ol>
  <li>Save and run <code>06-incident-pr-audit.mjs</code> to see all 4 checks fail (<code>0/4 passed</code>).</li>
  <li>Without changing any of the 4 assertions in <code>checks</code>, inspect what the PR wrote to Redis and fix all 4 bug groups directly in a copy (or <code>06-incident-pr-audit-fixed.mjs</code>) until you get <code>4/4 passed</code>.</li>
</ol>
<pre><code class="language-javascript">// Task 6 (2 AM Incident): 06-incident-pr-audit.mjs
// A teammate opened a PR for LabFlow's "Config &amp; Device Flags" service.
// Small unit tests pass, but staging exposes 4 silent Chapter 5 bugs.
// Run this to see all 4 checks fail, diagnose with Redis, then fix all 4!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function runStagingPR(redis) {
  // --- Group A (Lesson 5.1): reading maintenance flag from Hash ---
  await redis.hset('labflow:pr:cfg', 'maintenanceMode', 'false');
  const rawCfg = await redis.hgetall('labflow:pr:cfg');
  const maintenanceOn = Boolean(rawCfg.maintenanceMode); // BUG 1

  // --- Group B (Lesson 5.2): bucket size 128 + 90-byte note ---
  const BUCKET = 128; // BUG 2a: right on threshold, 1 extra field or &gt;64B value flips to hashtable
  const bKey = &#96;labflow:pr:dev:b:&#36;{Math.floor(10 / BUCKET)}&#96;;
  await redis.hset(bKey, '10', 'note:' + 'z'.repeat(85)); // BUG 2b: &gt; 64 bytes
  const bEnc = await redis.object('ENCODING', bKey);

  // --- Group C (Lesson 5.4): HEXPIRE 0 to "disable TTL" and conflating HTTL -1/-2 ---
  const sessKey = 'labflow:pr:sess:99';
  await redis.hset(sessKey, 'user', '1042', 'pin', '9999');
  await redis.hexpire(sessKey, 600, 'FIELDS', 1, 'pin');
  await redis.hexpire(sessKey, 0, 'FIELDS', 1, 'pin'); // BUG 3a: 0 seconds DELETES field immediately (code 2)!
  const pinExists = await redis.hexists(sessKey, 'pin');
  const [userTtl] = await redis.httl(sessKey, 'FIELDS', 1, 'user');
  const userState = userTtl &lt; 0 ? 'missing' : 'active'; // BUG 3b: -1 means persistent, NOT missing!

  // --- Group D (Lesson 5.5): unbounded stats dimension (&gt;512 fields) + missing reverse index ---
  const statsKey = 'labflow:pr:stats:2026-12-06';
  const pipe = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) pipe.hincrby(statsKey, &#96;ref:https://site.test/p/&#36;{i}&#96;, 1); // BUG 4a
  await pipe.exec();
  const statsEnc = await redis.object('ENCODING', statsKey);
  const reverseIdxTtl = await redis.ttl('labflow:pr:user:1042:sessions'); // BUG 4b: never created &amp; no TTL

  return { maintenanceOn, bEnc, pinExists, userState, statsEnc, reverseIdxTtl };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const res = await runStagingPR(redis);
    const checks = [
      ['Check 1 (5.1 boolean string)', res.maintenanceOn === false, &#96;maintenanceOn=&#36;{res.maintenanceOn}&#96;],
      ['Check 2 (5.2 bucket listpack)', res.bEnc === 'listpack', &#96;encoding=&#36;{res.bEnc}&#96;],
      ['Check 3 (5.4 HPERSIST &amp; HTTL)', res.pinExists === 1 &amp;&amp; res.userState === 'persistent', &#96;pinExists=&#36;{res.pinExists}, userState=&#36;{res.userState}&#96;],
      ['Check 4 (5.5 bounded stats + rev index TTL)', res.statsEnc === 'listpack' &amp;&amp; res.reverseIdxTtl &gt; 0, &#96;statsEnc=&#36;{res.statsEnc}, reverseIdxTtl=&#36;{res.reverseIdxTtl}&#96;],
    ];
    let passed = 0;
    for (const [label, ok, detail] of checks) {
      if (ok) passed++;
      console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label} -&gt; &#36;{detail}&#96;);
    }
    console.log(&#96;Audit result: &#36;{passed}/&#36;{checks.length} passed&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Expected output before fixing (<code>node 06-incident-pr-audit.mjs</code>):</strong></p>
<div class="out">[FAIL] Check 1 (5.1 boolean string) -&gt; maintenanceOn=true
[FAIL] Check 2 (5.2 bucket listpack) -&gt; encoding=hashtable
[FAIL] Check 3 (5.4 HPERSIST &amp; HTTL) -&gt; pinExists=0, userState=missing
[FAIL] Check 4 (5.5 bounded stats + rev index TTL) -&gt; statsEnc=hashtable, reverseIdxTtl=-2
Audit result: 0/4 passed</div>
<p><strong>Expected output after fixing (<code>node 06-incident-pr-audit-fixed.mjs</code>):</strong></p>
<div class="out">[PASS] Check 1 (5.1 boolean string) -&gt; maintenanceOn=false
[PASS] Check 2 (5.2 bucket listpack) -&gt; encoding=listpack
[PASS] Check 3 (5.4 HPERSIST &amp; HTTL) -&gt; pinExists=1, userState=persistent
[PASS] Check 4 (5.5 bounded stats + rev index TTL) -&gt; statsEnc=listpack, reverseIdxTtl=86400
Audit result: 4/4 passed</div>
<p><strong>Done when:</strong> All four assertions print <code>[PASS]</code> (<code>Audit result: 4/4 passed</code>) without loosening any check condition.</p>

<h3>⚠️ Common mistakes</h3>
<ol>
  <li><strong>Symptom:</strong> Feature flag is set to <code>"false"</code> in Redis, yet the feature (or maintenance lockout) stays enabled in Express. <strong>Cause:</strong> Redis Hash values are always strings, and <code>Boolean("false") === true</code> in JavaScript. <strong>Fix:</strong> Store <code>"1"</code>/<code>"0"</code> and coerce through one centralized parser using <code>raw.flag === '1'</code>.</li>
  <li><strong>Symptom:</strong> A bucketed cache uses 5&times; more RAM than projected even though every bucket has &lt; 100 entries. <strong>Cause:</strong> A single field name or value exceeded <code>hash-max-listpack-value</code> (64 bytes), permanently promoting the entire bucket to <code>hashtable</code> — and deleting the long field later never demotes it. <strong>Fix:</strong> Enforce payload &le; 64 bytes before writing into buckets, verify with <code>OBJECT ENCODING</code>, and rebuild promoted keys via a clean temp key + <code>RENAME</code>.</li>
  <li><strong>Symptom:</strong> Calling <code>HEXPIRE key 3600 XX GT FIELDS 1 token</code> fails with <code>ERR Mandatory argument FIELDS is missing or not at the right position</code>, or <code>HEXPIRE key 0</code> wipes an active field. <strong>Cause:</strong> Lesson 5.4 illustrates <code>XX GT</code> together; we tested it against real Redis and Redis rejected it with <code>ERR Mandatory argument FIELDS...</code> — each <code>HEXPIRE</code> call accepts at most ONE condition flag (<code>NX | XX | GT | LT</code>). Fortunately <code>GT</code> alone already skips fields with no TTL (infinity); and <code>0</code> deletes immediately (return code <code>2</code>) instead of persisting. <strong>Fix:</strong> Pass a single flag, use <code>HPERSIST</code> to remove TTLs, and always separate <code>HTTL</code> <code>-1</code> (persistent) from <code>-2</code> (missing).</li>
  <li><strong>Symptom:</strong> Trying to tune away RAM spikes by raising <code>hash-max-listpack-entries</code> to <code>10000</code> makes p99 API latency jump. <strong>Cause:</strong> A <code>listpack</code> lookup is a linear scan; scanning 10,000 entries inside Redis's single thread turns every <code>HGET</code> into an <code>O(10000)</code> stall (<a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Lesson 5.2</a>). <strong>Fix:</strong> Keep the threshold conservative (default <code>512</code> or <code>128</code>) and bucket your keys to <code>100</code> entries instead.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — attacker-driven unbounded Hash dimensions (DoS &amp; OOM).</strong> Suppose your daily analytics Hash records <code>path:&lt;req.originalUrl&gt;</code> or <code>ref:&lt;Referer&gt;</code> while an admin dashboard runs <code>HGETALL</code> every 10 seconds. Every unique URL variant adds a brand-new field so the Hash grows forever: even 100,000–150,000 random query strings (<code>?x=1</code>, <code>?x=2</code>…) push it past <code>hash-max-listpack-entries</code> into <code>hashtable</code>, add tens of megabytes of RAM, and turn every dashboard <code>HGETALL</code> into a ~100 ms single-thread stall (as measured in Task 1) that freezes every other request each poll cycle; left unchecked, an attacker flooding tens of millions of URL variants eventually exhausts your 6 GB VPS RAM until OOM. <strong>Defense:</strong> Only allow a fixed allowlist of dimensions in analytics Hashes; for top-N dynamic URLs, use a bounded Sorted Set trimmed with <code>ZREMRANGEBYRANK</code> (<a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Lesson 4.4</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — storing secrets in a Redis config Hash &amp; failing open on Redis &lt; 7.4.</strong> Putting database passwords or LLM API keys inside <code>config:app</code> exposes them to any client on the Redis instance, dumps them into RDB snapshots, and prints them in plaintext inside <code>MONITOR</code> (<a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Chapter 10</a>). Keep only non-secret behavior flags in Redis and secrets in environment variables. Likewise, deploying <code>HEXPIRE</code> onto a managed Redis 7.2 host makes <code>HSET</code> succeed and <code>HEXPIRE</code> throw <code>ERR unknown command</code> — leaving session tokens immortal unless you check <code>redis_version &ge; 7.4</code> on startup.</p></div>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Thinking direction (which Redis feature solves each ticket)</summary>
<ul>
  <li><strong>Task 1:</strong> Never read-parse-write a whole JSON string when two endpoints touch different fields; let Redis mutate each field atomically. For big hashes, fetch only named fields or iterate with a cursor.</li>
  <li><strong>Task 2:</strong> Check live limits with <code>CONFIG GET</code> first (stock Redis defaults to <code>512</code> entries and <code>64</code> bytes). Bucketing wins by paying top-level key overhead <code>N / 100</code> times instead of <code>N</code> times.</li>
  <li><strong>Task 3:</strong> Ask the 3 questions in order: partial write? partial read? different field TTLs? Arrays never belong inside a flat Hash.</li>
  <li><strong>Task 4:</strong> Read the integer array returned by <code>HEXPIRE</code>/<code>HTTL</code> explicitly: <code>-2</code>, <code>-1</code>, <code>0</code>, <code>1</code>, and <code>2</code> each mean something completely different.</li>
  <li><strong>Task 5 &amp; 6:</strong> Every safe Hash pattern has an explicit ceiling (TTL, reverse-index TTL, allowlisted dimensions, or atomic Lua floor at 0).</li>
</ul>
</details>

<details><summary>Hint 2 — Exact Redis commands &amp; ioredis signatures</summary>
<ul>
  <li><strong>Task 1:</strong> <code>redis.hset(k, f, v)</code>, <code>redis.hincrby(k, f, 1)</code>, <code>redis.hsetnx(k, f, v)</code>, <code>redis.hmget(k, f1, f2)</code>, <code>redis.call('HSCAN', k, cursor, 'COUNT', 500, 'NOVALUES')</code>, <code>redis.hrandfield(k, 3)</code>, <code>redis.hrandfield(k, -4, 'WITHVALUES')</code>.</li>
  <li><strong>Task 2:</strong> <code>Math.floor(id / 100)</code> and <code>String(id % 100)</code>; <code>redis.object('ENCODING', k)</code>; <code>redis.memory('USAGE', k, 'SAMPLES', 0)</code>; rebuild via clean <code>HSET tmp ...</code> + <code>redis.rename(tmp, badKey)</code>.</li>
  <li><strong>Task 3:</strong> <code>redis.call('HSCAN', roomKey, '0', 'MATCH', 'specs.*', 'NOVALUES')</code>; <code>redis.sadd('labflow:room:A101:tags', ...)</code>; <code>redis.scan(cursor, 'MATCH', 'labflow:user:1042*', 'COUNT', 100)</code>.</li>
  <li><strong>Task 4:</strong> <code>redis.hexpire(k, 1800, 'FIELDS', 1, 'token')</code>, <code>redis.hexpire(k, 3600, 'GT', 'FIELDS', 1, 'token')</code> (only 1 condition flag!), <code>redis.hpersist(k, 'FIELDS', 1, 'csrf')</code>, <code>redis.hpexpire(k, 200, 'FIELDS', 1, 'only')</code>, <code>redis.config('SET', 'notify-keyspace-events', 'KEAg')</code>.</li>
  <li><strong>Task 5:</strong> Wrap session create &amp; read in <code>redis.multi()...exec()</code>; use <code>redis.eval(lua, 1, cartKey, item, delta)</code> to clamp &le; 0 with <code>HDEL</code>; subscribe to <code>__keyspace@0__:labflow:config:app</code> on <code>redis.duplicate()</code> after <code>CONFIG SET notify-keyspace-events Kh</code>.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution checklist for the tricky edge cases</summary>
<ul>
  <li><strong>HEXPIRE conditions:</strong> Do NOT pass <code>'XX', 'GT'</code> together — Redis rejects two flags. <code>'GT'</code> alone already returns <code>[0]</code> on a field with no TTL (because no expiry = <code>+infinity</code>) and <code>[0]</code> when the new TTL is smaller than the current TTL.</li>
  <li><strong>HEXPIRE missing key vs wrong type:</strong> On Redis 7.4+/8.x, <code>HEXPIRE</code> on a non-existent key returns <code>[-2]</code> (same as a missing field), while calling it on a String key throws <code>WRONGTYPE</code>.</li>
  <li><strong>Keyspace events for last-field expiry:</strong> Subscribe on a <em>separate</em> <code>const sub = redis.duplicate()</code> connection to <code>__keyevent@0__:*</code>; when the sole field expires, Redis emits both <code>__keyevent@0__:hexpired</code> (payload = key name) and <code>__keyevent@0__:del</code> (payload = key name).</li>
  <li><strong>Task 5 cart Lua clamp (copy verbatim — Lua is covered in depth in Chapter 7):</strong> Pass this short script to <code>redis.eval(CART_ADJUST_LUA, 1, cartKey, item, delta)</code>:
<pre><code class="language-javascript">const CART_ADJUST_LUA = &#96;
local q = redis.call('HINCRBY', KEYS[1], ARGV[1], tonumber(ARGV[2]))
if q &lt;= 0 then
  redis.call('HDEL', KEYS[1], ARGV[1])
  return 0
end
return q
&#96;;</code></pre>
  </li>
  <li><strong>PR Audit (Task 6):</strong> Check 1: store <code>'0'</code> and check <code>=== '1'</code>. Check 2: use <code>BUCKET = 100</code> and value &le; 64 bytes. Check 3: replace <code>HEXPIRE 0</code> with <code>HPERSIST</code> and separate <code>-1</code> (<code>'persistent'</code>) from <code>-2</code> (<code>'missing'</code>). Check 4: map referrers to a bounded allowlist (<code>ref:direct</code>, <code>ref:search</code>, <code>ref:other</code>) and add <code>SADD</code> + <code>EXPIRE</code> on the session reverse index.</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1 — Per-field atomicity, <code>HMGET</code>/<code>HSCAN NOVALUES</code>/<code>HRANDFIELD</code> &amp; centralized parser</td><td>1.5</td><td><code>01-hash-basics-fixed.mjs</code> exits 0; <code>checkins=11</code>, 5,000 fields scanned via <code>HSCAN NOVALUES</code>, <code>autoApprove=false</code>, <code>note=""</code> (<code>HEXISTS=1</code>) vs <code>missingNote=null</code> (<code>HEXISTS=0</code>)</td></tr>
    <tr><td>Task 2 — 100-per-hash bucketing, <code>hashtable</code> rebuild &amp; <code>MEMORY USAGE SAMPLES 0</code> audit</td><td>2</td><td><code>DBSIZE=500</code>, <code>encoding=listpack</code>, RAM reduced &ge; 2&times;, sensor <code>42317</code> matches, rebuilt key returns to <code>listpack</code>, <code>few_huge</code> ranked #1</td></tr>
    <tr><td>Task 3 — 3-model measurement, decision matrix, flattening &amp; key schema</td><td>1.5</td><td>All 3 models measured + 90B bio flips Hash to <code>hashtable</code>; <code>allMatched=true</code>; dotted <code>HSCAN</code> returns 3 fields; Set holds <code>tags</code>; <code>SCAN</code> finds <code>labflow:user:1042*</code></td></tr>
    <tr><td>Task 4 — <code>HEXPIRE</code> &ge; 7.4 guard, 5 return codes, <code>hexpired</code> events &amp; 3 patterns</td><td>2</td><td>Version &ge; 7.4 verified, <code>listpackex</code> observed, all 5 codes &amp; <code>HPERSIST</code> verified, <code>hexpired</code> + <code>del</code> captured, bucketed cache / rate-limit / <code>HEXPIREAT</code> pass</td></tr>
    <tr><td>Task 5 — All 4 production Hash patterns</td><td>1.5</td><td><code>revokeAll</code> clears 2 sessions + index; cart clamps <code>-5</code> to <code>0</code> with auto-<code>HDEL</code>; daily stats reject <code>path:*</code> (<code>listpack</code>); config boots on empty Redis, live-reloads &amp; recovers via fallback</td></tr>
    <tr><td>Task 6 — 2 AM PR incident audit</td><td>1.5</td><td><code>06-incident-pr-audit-fixed.mjs</code> outputs <code>Audit result: 4/4 passed</code> with untouched assertions</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All incident scripts reproduce their bugs; all 6 fixed scripts exit 0 cleanly with no leftover processes</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>Design rationale across all six solutions:</strong></p>
<ul>
  <li><strong>Task 1:</strong> Splitting profile mutations into <code>HSET</code> and <code>HINCRBY</code> eliminates the JSON read-modify-write window without locks. <code>HSCAN ... NOVALUES</code> (7.4+) halves wire payload when you only need field names, and funneling every raw Hash through <code>parseRoomConfig()</code> keeps boolean/number/empty-string bugs out of business logic.</li>
  <li><strong>Task 2:</strong> Choosing <code>BUCKET_SIZE = 100</code> guarantees headroom below BOTH <code>128</code> (strict configs) and <code>512</code> (default Redis), cutting 50,000 sensor keys from <code>~4.8 MB</code> (<code>4.81M</code> measured) to <code>~1.7 MB</code> (<code>1.72M</code> measured — <code>2.80&times;</code> less RAM). Rebuilding into a temp key and calling <code>RENAME</code> atomically shrinks a promoted <code>hashtable</code> back to <code>listpack</code> with zero downtime.</li>
  <li><strong>Task 3:</strong> Measuring before choosing proves how encoding thresholds shift the winner (on Redis 8.2.2, 6 short fields in a <code>listpack</code> Hash take <code>160 B</code> vs <code>176 B</code> for a <code>raw</code> JSON string, until a 90-byte <code>bio</code> flips the Hash to <code>584 B</code> — compare rankings rather than exact byte counts across Redis 7.4/8.x). Dotted fields preserve per-field atomicity; arrays move to a dedicated Set.</li>
  <li><strong>Task 4:</strong> Checking <code>redis_version &ge; 7.4</code> at boot converts silent fail-open leaks into an immediate startup error. Passing single condition flags (<code>NX</code>, <code>GT</code>), using <code>HPERSIST</code> instead of <code>HEXPIRE 0</code>, and classifying <code>-2</code> / <code>-1</code> / <code>&ge; 0</code> explicitly makes field TTLs safe for sessions and bucketed caches.</li>
  <li><strong>Task 5:</strong> Pairing session hashes with an expiring reverse-index Set enables instant <code>revokeAll</code>; a short atomic Lua clamp closes the cart negative-quantity race atomically; allowlisting daily stats fields keeps <code>HGETALL</code> permanently <code>O(5)</code>; and combining keyspace notifications on <code>redis.duplicate()</code> with a periodic <code>loadConfig()</code> fallback handles Pub/Sub's at-most-once delivery cleanly.</li>
</ul>

<h4>Solution 1 — <code>01-hash-basics-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Task 1 Solution: 01-hash-basics-fixed.mjs
// Fixes all 3 Lesson 5.1 incidents: per-field atomic writes with zero lost updates,
// HMGET + HSCAN NOVALUES + HRANDFIELD instead of HGETALL, and centralized type parsing.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function parseRoomConfig(raw) {
  return {
    autoApprove: raw.autoApprove === '1',
    maxSeats: Number(raw.maxSeats ?? 20),
    note: raw.note !== undefined ? raw.note : null,
    missingNote: raw.missingNote !== undefined ? raw.missingNote : null,
  };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Fix 1: Per-field atomic HSET / HINCRBY / HSETNX (zero lost updates) ===');
    const userKey = 'labflow:user:1042';
    await redis.hset(userKey, 'name', 'Cuong', 'bio', 'Initial bio', 'checkins', '10', 'tempTag', 'drop-me');

    // Two concurrent requests update different fields -&gt; both survive
    await Promise.all([
      (async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 25));
        await redis.hset(userKey, 'bio', 'SWP391 Node.js team');
      })(),
      (async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 10));
        await redis.hincrby(userKey, 'checkins', 1);
      })(),
    ]);

    const tierFirst = await redis.hsetnx(userKey, 'tier', 'student');
    const tierSecond = await redis.hsetnx(userKey, 'tier', 'admin');
    const deleted = await redis.hdel(userKey, 'tempTag');
    const [bio, checkins, tier, missing] = await redis.hmget(userKey, 'bio', 'checkins', 'tier', 'tempTag');
    const len = await redis.hlen(userKey);
    const bioBytes = await redis.hstrlen(userKey, 'bio');

    console.log(&#96;After concurrent Hash writes: bio="&#36;{bio}", checkins=&#36;{checkins}, tier=&#36;{tier}, tempTag=&#36;{missing}&#96;);
    console.log(&#96;HSETNX tier -&gt; first=&#36;{tierFirst}, second=&#36;{tierSecond}; HDEL tempTag=&#36;{deleted}; HLEN=&#36;{len}; HSTRLEN(bio)=&#36;{bioBytes}&#96;);

    console.log('&#92;n=== Fix 2: HMGET + HSCAN NOVALUES (7.4+) + HRANDFIELD ===');
    const bigKey = 'labflow:legacy:audit_hash';
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; 5000; i += 500) {
      const args = [];
      for (let j = i; j &lt; i + 500; j++) args.push(&#96;f:&#36;{j}&#96;, &#96;val:&#36;{j}&#96;);
      pipe.hset(bigKey, ...args);
    }
    await pipe.exec();

    const t0 = performance.now();
    const picked = await redis.hmget(bigKey, 'f:1', 'f:2500', 'f:4999');
    const msPick = (performance.now() - t0).toFixed(2);
    console.log(&#96;HMGET (3 fields): [&#36;{picked.join(', ')}] in &#36;{msPick} ms&#96;);

    // Scan all field names without blocking via HSCAN ... NOVALUES (Redis 7.4+)
    let cursor = '0';
    let scannedFields = 0;
    let batches = 0;
    do {
      const [next, fields] = await redis.call('HSCAN', bigKey, cursor, 'COUNT', 500, 'NOVALUES');
      cursor = next;
      scannedFields += fields.length;
      batches++;
    } while (cursor !== '0');
    console.log(&#96;HSCAN NOVALUES finished: totalFields=&#36;{scannedFields}, batches=&#36;{batches}&#96;);

    const sampleDistinct = await redis.hrandfield(bigKey, 3);
    const sampleWithValues = await redis.hrandfield(bigKey, -4, 'WITHVALUES');
    console.log(&#96;HRANDFIELD +3 distinct count=&#36;{new Set(sampleDistinct).size} (requested 3)&#96;);
    console.log(&#96;HRANDFIELD -4 WITHVALUES flat array length=&#36;{sampleWithValues.length} (4 pairs = 8 items)&#96;);

    console.log('&#92;n=== Fix 3: Centralized typed parser &amp; empty string vs unset ===');
    const cfgKey = 'labflow:room:A101:cfg';
    await redis.hset(cfgKey, 'autoApprove', '0', 'maxSeats', '30', 'note', '');
    const raw = await redis.hgetall(cfgKey);
    const parsed = parseRoomConfig(raw);
    const noteExists = await redis.hexists(cfgKey, 'note');
    const missingExists = await redis.hexists(cfgKey, 'missingNote');
    console.log(&#96;Parsed config: autoApprove=&#36;{parsed.autoApprove} (&#36;{typeof parsed.autoApprove}), maxSeats=&#36;{parsed.maxSeats} (&#36;{typeof parsed.maxSeats})&#96;);
    console.log(&#96;Empty vs unset: note=&#36;{JSON.stringify(parsed.note)} (HEXISTS=&#36;{noteExists}), missingNote=&#36;{JSON.stringify(parsed.missingNote)} (HEXISTS=&#36;{missingExists})&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Fix 1: Per-field atomic HSET / HINCRBY / HSETNX (zero lost updates) ===
After concurrent Hash writes: bio="SWP391 Node.js team", checkins=11, tier=student, tempTag=null
HSETNX tier -&gt; first=1, second=0; HDEL tempTag=1; HLEN=4; HSTRLEN(bio)=19

=== Fix 2: HMGET + HSCAN NOVALUES (7.4+) + HRANDFIELD ===
HMGET (3 fields): [val:1, val:2500, val:4999] in 0.26 ms
HSCAN NOVALUES finished: totalFields=5000, batches=10
HRANDFIELD +3 distinct count=3 (requested 3)
HRANDFIELD -4 WITHVALUES flat array length=8 (4 pairs = 8 items)

=== Fix 3: Centralized typed parser &amp; empty string vs unset ===
Parsed config: autoApprove=false (boolean), maxSeats=30 (number)
Empty vs unset: note="" (HEXISTS=1), missingNote=null (HEXISTS=0)</div>

<h4>Solution 2 — <code>02-encoding-bucketing-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Task 2 Solution: 02-encoding-bucketing-fixed.mjs
// Applies Instagram-style bucketing to cut RAM for 50,000 IoT sensors,
// rebuilds a promoted hashtable back to listpack, and audits RAM via MEMORY USAGE SAMPLES 0 + MEMORY DOCTOR.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const BUCKET_SIZE = 100; // Always below hash-max-listpack-entries (both 128 and default 512) for safety margin

function bucketKey(id) {
  return &#96;labflow:iot:b:&#36;{Math.floor(id / BUCKET_SIZE)}&#96;;
}

function bucketField(id) {
  return String(id % BUCKET_SIZE);
}

function extractMetric(infoText, field) {
  const line = infoText.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith(&#96;&#36;{field}:&#96;));
  return line ? line.split(':')[1].trim() : 'N/A';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Inspect default listpack thresholds ===');
    const maxEntries = await redis.config('GET', 'hash-max-listpack-entries');
    const maxValue = await redis.config('GET', 'hash-max-listpack-value');
    console.log(&#96;&#36;{maxEntries[0]}=&#36;{maxEntries[1]}, &#36;{maxValue[0]}=&#36;{maxValue[1]}&#96;);

    console.log('&#92;n=== Step 2: 50,000 sensors — flat SET vs 100-per-hash bucketing ===');
    const N = 50_000;
    const pipeFlat = redis.pipeline();
    for (let i = 0; i &lt; N; i++) {
      pipeFlat.set(&#96;labflow:iot:&#36;{i}&#96;, &#96;t:24.&#36;{i % 10}|ok&#96;);
    }
    await pipeFlat.exec();
    const infoFlat = await redis.info('memory');
    const flatBytes = Number(extractMetric(infoFlat, 'used_memory'));
    const flatHuman = extractMetric(infoFlat, 'used_memory_human');
    const flatKeys = await redis.dbsize();

    await redis.flushdb();
    const pipeBucket = redis.pipeline();
    for (let i = 0; i &lt; N; i++) {
      pipeBucket.hset(bucketKey(i), bucketField(i), &#96;t:24.&#36;{i % 10}|ok&#96;);
    }
    await pipeBucket.exec();
    const infoBucket = await redis.info('memory');
    const bucketBytes = Number(extractMetric(infoBucket, 'used_memory'));
    const bucketHuman = extractMetric(infoBucket, 'used_memory_human');
    const bucketKeys = await redis.dbsize();
    const sampleEnc = await redis.object('ENCODING', bucketKey(0));
    const sampleMem = await redis.memory('USAGE', bucketKey(0), 'SAMPLES', 0);
    const readBack = await redis.hget(bucketKey(42317), bucketField(42317));

    console.log(&#96;Flat SET   : DBSIZE=&#36;{flatKeys}, used_memory=&#36;{flatHuman} (&#36;{flatBytes} bytes)&#96;);
    console.log(&#96;Bucket Hash: DBSIZE=&#36;{bucketKeys}, used_memory=&#36;{bucketHuman} (&#36;{bucketBytes} bytes), encoding=&#36;{sampleEnc}, bucket0=&#36;{sampleMem} bytes&#96;);
    console.log(&#96;Memory savings ratio: &#36;{(flatBytes / bucketBytes).toFixed(2)}x less RAM&#96;);
    console.log(&#96;Lookup sensor 42317 -&gt; key=&#36;{bucketKey(42317)}, field=&#36;{bucketField(42317)}, value="&#36;{readBack}"&#96;);

    console.log('&#92;n=== Step 3: Recover a promoted hashtable back to listpack ===');
    const badKey = 'labflow:bucket:promoted';
    await redis.hset(badKey, 's:1', 'ok', 's:2', 'ok', 's:bad', 'x'.repeat(100));
    const encBefore = await redis.object('ENCODING', badKey);
    const memBefore = await redis.memory('USAGE', badKey, 'SAMPLES', 0);

    // Filter out values &gt; 64 bytes, rebuild into temp key, and RENAME atomically
    const raw = await redis.hgetall(badKey);
    const tmpKey = &#96;&#36;{badKey}:rebuild&#96;;
    const cleanEntries = Object.entries(raw).filter(([, v]) =&gt; Buffer.byteLength(v) &lt;= 64);
    await redis.hset(tmpKey, ...cleanEntries.flat());
    await redis.rename(tmpKey, badKey);
    const encAfter = await redis.object('ENCODING', badKey);
    const memAfter = await redis.memory('USAGE', badKey, 'SAMPLES', 0);
    console.log(&#96;Before rebuild: encoding=&#36;{encBefore}, memory=&#36;{memBefore} bytes&#96;);
    console.log(&#96;After rebuild : encoding=&#36;{encAfter}, memory=&#36;{memAfter} bytes (kept &#36;{cleanEntries.length} clean fields)&#96;);

    console.log('&#92;n=== Step 4: Rank culprits by MEMORY USAGE SAMPLES 0 + MEMORY DOCTOR ===');
    const manySmall = [];
    for (let i = 0; i &lt; 500; i++) manySmall.push(&#96;c:&#36;{i}&#96;, String(i));
    await redis.hset('labflow:hash:many_tiny', ...manySmall);
    const fewHuge = [];
    for (let i = 0; i &lt; 10; i++) fewHuge.push(&#96;blob:&#36;{i}&#96;, 'A'.repeat(20_000));
    await redis.hset('labflow:hash:few_huge', ...fewHuge);

    const candidates = ['labflow:iot:b:0', 'labflow:hash:many_tiny', 'labflow:hash:few_huge'];
    const ranked = [];
    for (const k of candidates) {
      const hlen = await redis.hlen(k);
      const mem = await redis.memory('USAGE', k, 'SAMPLES', 0);
      ranked.push({ key: k, hlen, mem });
    }
    ranked.sort((a, b) =&gt; b.mem - a.mem);
    for (const item of ranked) {
      console.log(&#96;  &#36;{item.key.padEnd(25)} HLEN=&#36;{String(item.hlen).padStart(4)}  MEMORY=&#36;{item.mem} bytes&#96;);
    }
    console.log(&#96;Top RAM culprit (what --memkeys finds): &#36;{ranked[0].key}&#96;);

    const infoFinal = await redis.info('memory');
    const fragRatio = extractMetric(infoFinal, 'mem_fragmentation_ratio');
    const overhead = extractMetric(infoFinal, 'used_memory_overhead');
    const doctorFirstLine = (await redis.memory('DOCTOR')).split('&#92;n')[0].trim();
    console.log(&#96;INFO memory: used_memory_overhead=&#36;{overhead} bytes, mem_fragmentation_ratio=&#36;{fragRatio}&#96;);
    console.log(&#96;MEMORY DOCTOR: &#36;{doctorFirstLine}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Inspect default listpack thresholds ===
hash-max-listpack-entries=512, hash-max-listpack-value=64

=== Step 2: 50,000 sensors — flat SET vs 100-per-hash bucketing ===
Flat SET   : DBSIZE=50000, used_memory=4.81M (5048720 bytes)
Bucket Hash: DBSIZE=500, used_memory=1.72M (1802112 bytes), encoding=listpack, bucket0=1584 bytes
Memory savings ratio: 2.80x less RAM
Lookup sensor 42317 -&gt; key=labflow:iot:b:423, field=17, value="t:24.7|ok"

=== Step 3: Recover a promoted hashtable back to listpack ===
Before rebuild: encoding=hashtable, memory=400 bytes
After rebuild : encoding=listpack, memory=80 bytes (kept 2 clean fields)

=== Step 4: Rank culprits by MEMORY USAGE SAMPLES 0 + MEMORY DOCTOR ===
  labflow:hash:few_huge     HLEN=  10  MEMORY=205496 bytes
  labflow:hash:many_tiny    HLEN= 500  MEMORY=5168 bytes
  labflow:iot:b:0           HLEN= 100  MEMORY=1584 bytes
Top RAM culprit (what --memkeys finds): labflow:hash:few_huge
INFO memory: used_memory_overhead=915864 bytes, mem_fragmentation_ratio=12.18
MEMORY DOCTOR: Hi Sam, this instance is empty or is using very little memory, my issues detector can't be used in these conditions. Please, leave for your mission on Earth and fill it with some data. The new Sam and I will be back to our programming as soon as I finished rebooting.</div>

<h4>Solution 3 — <code>03-modeling-objects.mjs</code></h4>
<pre><code class="language-javascript">// Task 3 Solution: 03-modeling-objects.mjs
// Lesson 5.3: measure 3 object models (JSON / Hash / split keys),
// apply the 3-question decision rule, flatten nested objects, and standardize key names.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function chooseObjectModel(w) {
  if (w.isArray) return 'separate_set_or_list';
  if (w.perFieldTtl) return w.redisVersion &gt;= 7.4 ? 'hash_with_hexpire' : 'split_keys';
  if (w.deepNested &amp;&amp; !w.partialWrite) return 'json_string';
  if (w.partialWrite || w.partialRead) return 'hash';
  return 'json_string';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Same student profile in 3 native models (measured) ===');
    const profile = {
      id: '1042',
      name: 'Cuong',
      email: 'c@example.com',
      plan: 'pro',
      bio: 'Backend student at FPTU',
      logins: '37',
    };

    // A: JSON string
    await redis.set('labflow:u:json:1042', JSON.stringify(profile));
    const jsonEnc = await redis.object('ENCODING', 'labflow:u:json:1042');
    const jsonMem = await redis.memory('USAGE', 'labflow:u:json:1042', 'SAMPLES', 0);

    // B: Hash
    await redis.hset('labflow:u:hash:1042', profile);
    const hashEnc = await redis.object('ENCODING', 'labflow:u:hash:1042');
    const hashMem = await redis.memory('USAGE', 'labflow:u:hash:1042', 'SAMPLES', 0);

    // C: Split keys (one key per field)
    let splitTotal = 0;
    const splitEncs = new Set();
    for (const [k, v] of Object.entries(profile)) {
      const sk = &#96;labflow:u:split:1042:&#36;{k}&#96;;
      await redis.set(sk, v);
      splitEncs.add(await redis.object('ENCODING', sk));
      splitTotal += await redis.memory('USAGE', sk, 'SAMPLES', 0);
    }

    console.log(&#96;A) JSON string : encoding=&#36;{jsonEnc.padEnd(10)} memory=&#36;{jsonMem} bytes (1 key)&#96;);
    console.log(&#96;B) Hash        : encoding=&#36;{hashEnc.padEnd(10)} memory=&#36;{hashMem} bytes (1 key)&#96;);
    console.log(&#96;C) Split keys  : encodings=[&#36;{[...splitEncs].join(',')}] memory=&#36;{splitTotal} bytes (&#36;{Object.keys(profile).length} keys)&#96;);

    // When 1 field exceeds 64 bytes -&gt; Hash flips to hashtable
    await redis.hset('labflow:u:hash:1042', 'bio', 'B'.repeat(90));
    const hashBigEnc = await redis.object('ENCODING', 'labflow:u:hash:1042');
    const hashBigMem = await redis.memory('USAGE', 'labflow:u:hash:1042', 'SAMPLES', 0);
    console.log(&#96;B') Hash with 90B bio: encoding=&#36;{hashBigEnc}, memory=&#36;{hashBigMem} bytes&#96;);

    console.log('&#92;n=== Step 2: Decision matrix on 5 real LabFlow entities ===');
    const cases = [
      { name: 'User session (token expires separately, Redis 7.4)', input: { partialRead: true, partialWrite: true, perFieldTtl: true, deepNested: false, isArray: false, redisVersion: 7.4 }, expected: 'hash_with_hexpire' },
      { name: 'User session on legacy Redis 7.0', input: { partialRead: true, partialWrite: true, perFieldTtl: true, deepNested: false, isArray: false, redisVersion: 7.0 }, expected: 'split_keys' },
      { name: 'Immutable 3-level nested syllabus cache (whole GET)', input: { partialRead: false, partialWrite: false, perFieldTtl: false, deepNested: true, isArray: false, redisVersion: 7.4 }, expected: 'json_string' },
      { name: 'Lab room status (worker updates temp, admin updates status)', input: { partialRead: true, partialWrite: true, perFieldTtl: false, deepNested: false, isArray: false, redisVersion: 7.4 }, expected: 'hash' },
      { name: 'Room equipment tag list', input: { partialRead: false, partialWrite: true, perFieldTtl: false, deepNested: false, isArray: true, redisVersion: 7.4 }, expected: 'separate_set_or_list' },
    ];
    let allMatched = true;
    for (const c of cases) {
      const got = chooseObjectModel(c.input);
      const ok = got === c.expected;
      if (!ok) allMatched = false;
      console.log(&#96;  [&#36;{ok ? 'OK' : 'DIFF'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;allMatched=&#36;{allMatched}&#96;);

    console.log('&#92;n=== Step 3: Flattening nested specs (dotted fields vs JSON field) + Set for tags ===');
    const roomKey = 'labflow:room:A101';
    await redis.hset(
      roomKey,
      'name', 'IoT Lab A101',
      'specs.cpu', 'i7-13700',
      'specs.ramGb', '32',
      'specs.gpu', 'RTX4060',
      'specs_json', JSON.stringify({ cpu: 'i7-13700', ramGb: 32, gpu: 'RTX4060' }),
    );
    // Atomic single sub-attribute update on Approach 1 (dotted fields)
    await redis.hset(roomKey, 'specs.ramGb', '64');
    const [, matchedSpecFields] = await redis.call('HSCAN', roomKey, '0', 'MATCH', 'specs.*', 'NOVALUES');
    const specVals = await redis.hmget(roomKey, 'specs.cpu', 'specs.ramGb', 'specs.gpu');
    const jsonSub = JSON.parse(await redis.hget(roomKey, 'specs_json'));

    // Keep tags array in a dedicated Set (never tags.0, tags.1)
    await redis.sadd('labflow:room:A101:tags', 'iot', 'soldering', 'oscilloscope');
    const hasIot = await redis.sismember('labflow:room:A101:tags', 'iot');
    console.log(&#96;Dotted fields via HSCAN MATCH "specs.*" NOVALUES: [&#36;{matchedSpecFields.sort().join(', ')}]&#96;);
    console.log(&#96;HMGET specs.* after atomic RAM upgrade: [&#36;{specVals.join(', ')}]&#96;);
    console.log(&#96;JSON sub-field specs_json.ramGb (untouched): &#36;{jsonSub.ramGb}&#96;);
    console.log(&#96;Separate Set labflow:room:A101:tags SISMEMBER iot=&#36;{hasIot}, SCARD=&#36;{await redis.scard('labflow:room:A101:tags')}&#96;);

    console.log('&#92;n=== Step 4: Consistent key schema (type:id:aspect + v2 migration + tmp:) ===');
    await redis.hset('labflow:user:1042', 'name', 'Cuong');
    await redis.hset('labflow:user:1042:prefs', 'theme', 'dark');
    await redis.sadd('labflow:user:1042:roles', 'student', 'lab_monitor');
    await redis.hset('labflow:user:v2:1042', 'fullName', 'Thai Cuong', 'schema', '2');
    await redis.set('tmp:export:99', 'in-progress', 'EX', 300);

    const foundUser1042 = [];
    let cursor = '0';
    do {
      const [next, keys] = await redis.scan(cursor, 'MATCH', 'labflow:user:1042*', 'COUNT', 100);
      cursor = next;
      foundUser1042.push(...keys);
    } while (cursor !== '0');
    foundUser1042.sort();
    console.log(&#96;SCAN MATCH "labflow:user:1042*" -&gt; [&#36;{foundUser1042.join(', ')}]&#96;);
    console.log(&#96;Versioned key v2 exists=&#36;{await redis.exists('labflow:user:v2:1042')}, tmp: key TTL=&#36;{await redis.ttl('tmp:export:99')}s&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Same student profile in 3 native models (measured) ===
A) JSON string : encoding=raw        memory=176 bytes (1 key)
B) Hash        : encoding=listpack   memory=160 bytes (1 key)
C) Split keys  : encodings=[int,embstr] memory=368 bytes (6 keys)
B') Hash with 90B bio: encoding=hashtable, memory=584 bytes

=== Step 2: Decision matrix on 5 real LabFlow entities ===
  [OK] User session (token expires separately, Redis 7.4) -&gt; hash_with_hexpire
  [OK] User session on legacy Redis 7.0 -&gt; split_keys
  [OK] Immutable 3-level nested syllabus cache (whole GET) -&gt; json_string
  [OK] Lab room status (worker updates temp, admin updates status) -&gt; hash
  [OK] Room equipment tag list -&gt; separate_set_or_list
allMatched=true

=== Step 3: Flattening nested specs (dotted fields vs JSON field) + Set for tags ===
Dotted fields via HSCAN MATCH "specs.*" NOVALUES: [specs.cpu, specs.gpu, specs.ramGb]
HMGET specs.* after atomic RAM upgrade: [i7-13700, 64, RTX4060]
JSON sub-field specs_json.ramGb (untouched): 32
Separate Set labflow:room:A101:tags SISMEMBER iot=1, SCARD=3

=== Step 4: Consistent key schema (type:id:aspect + v2 migration + tmp:) ===
SCAN MATCH "labflow:user:1042*" -&gt; [labflow:user:1042, labflow:user:1042:prefs, labflow:user:1042:roles]
Versioned key v2 exists=1, tmp: key TTL=300s</div>

<h4>Solution 4 — <code>04-hexpire-field-ttl-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Task 4 Solution: 04-hexpire-field-ttl-fixed.mjs
// Lesson 5.4: &gt;= 7.4 version guard, all 5 HEXPIRE/HTTL/HPERSIST return codes,
// hexpired + del keyevent capture on last-field expiry, and 3 unlocked patterns.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function assertRedisSupportsHexpire(redis) {
  const info = await redis.info('server');
  const line = info.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith('redis_version:'));
  const version = line ? line.split(':')[1].trim() : '0.0.0';
  const [major, minor] = version.split('.').map(Number);
  if (major &lt; 7 || (major === 7 &amp;&amp; minor &lt; 4)) {
    throw new Error(&#96;Redis &#36;{version} does not support HEXPIRE (requires &gt;= 7.4)&#96;);
  }
  return version;
}

function classifyHttl(code) {
  if (code === -2) return 'missing';
  if (code === -1) return 'persistent';
  return 'expiring';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const sub = redis.duplicate();
  try {
    await redis.flushdb();

    console.log('=== Step 1: Fail-fast server version guard (&gt;= 7.4) ===');
    const ver = await assertRedisSupportsHexpire(redis);
    console.log(&#96;Verified redis_version=&#36;{ver} (&gt;= 7.4, HEXPIRE supported)&#96;);

    console.log('&#92;n=== Step 2: All 5 return codes + NX/XX/GT/LT + HPERSIST + listpackex ===');
    const sKey = 'labflow:sess:s1';
    await redis.hset(sKey, 'user', '1042', 'token', 't_9f2a', 'csrf', 'c_11b8', 'temp', 'drop');
    const rSetToken = await redis.hexpire(sKey, 1800, 'FIELDS', 1, 'token');
    const rSetCsrf = await redis.hexpire(sKey, 600, 'FIELDS', 1, 'csrf');
    const encWithTtl = await redis.object('ENCODING', sKey);

    // Conditions (at most ONE flag per command: NX | XX | GT | LT)
    const rNx = await redis.hexpire(sKey, 300, 'NX', 'FIELDS', 1, 'token'); // 0: already has TTL
    const rGtUp = await redis.hexpire(sKey, 3600, 'GT', 'FIELDS', 1, 'token'); // 1: 3600 &gt; 1800 -&gt; extended
    const rGtDown = await redis.hexpire(sKey, 100, 'GT', 'FIELDS', 1, 'token'); // 0: 100 &lt; 3600 -&gt; rejected
    const rGtImmortal = await redis.hexpire(sKey, 3600, 'GT', 'FIELDS', 1, 'user'); // 0: no TTL = infinity -&gt; GT leaves it untouched

    // Missing field (-2), missing key (-2), and wrong key type (WRONGTYPE)
    const rMissingField = await redis.hexpire(sKey, 60, 'FIELDS', 1, 'nosuchfield');
    const rMissingKey = await redis.hexpire('labflow:sess:nosuchkey', 60, 'FIELDS', 1, 'token');
    await redis.set('labflow:str:wrong', 'hello');
    let wrongTypeErr = '';
    try {
      await redis.hexpire('labflow:str:wrong', 60, 'FIELDS', 1, 'token');
    } catch (err) {
      wrongTypeErr = err.message;
    }

    // 0s -&gt; immediate delete (code 2); HPERSIST -&gt; safely remove TTL (HTTL becomes -1)
    const rImmediateDel = await redis.hexpire(sKey, 0, 'FIELDS', 1, 'temp');
    const tempExists = await redis.hexists(sKey, 'temp');
    const rPersist = await redis.hpersist(sKey, 'FIELDS', 1, 'csrf');
    const ttls = await redis.httl(sKey, 'FIELDS', 4, 'token', 'csrf', 'user', 'nosuchfield');

    console.log(&#96;HEXPIRE set token=[&#36;{rSetToken}], csrf=[&#36;{rSetCsrf}], encoding=&#36;{encWithTtl}&#96;);
    console.log(&#96;Conditions: NX(has TTL)=[&#36;{rNx}], GT 3600=[&#36;{rGtUp}], GT 100=[&#36;{rGtDown}], GT on no-TTL user=[&#36;{rGtImmortal}]&#96;);
    console.log(&#96;Missing field=[&#36;{rMissingField}], missing key=[&#36;{rMissingKey}], wrong type="&#36;{wrongTypeErr}"&#96;);
    console.log(&#96;HEXPIRE 0 temp=[&#36;{rImmediateDel}] (HEXISTS=&#36;{tempExists}); HPERSIST csrf=[&#36;{rPersist}]&#96;);
    const names = ['token', 'csrf', 'user', 'nosuchfield'];
    for (let i = 0; i &lt; names.length; i++) {
      console.log(&#96;  HTTL &#36;{names[i].padEnd(11)} -&gt; &#36;{String(ttls[i]).padStart(4)} (&#36;{classifyHttl(ttls[i])})&#96;);
    }

    console.log('&#92;n=== Step 3: Last-field expiry deletes key + fires hexpired &amp; del events ===');
    await redis.config('SET', 'notify-keyspace-events', 'KEAg');
    const events = [];
    await sub.psubscribe('__keyevent@0__:*');
    sub.on('pmessage', (_pattern, channel, message) =&gt; {
      const ev = channel.split(':')[1];
      if (ev === 'hexpired' || ev === 'del' || ev === 'expired') {
        events.push(&#96;&#36;{ev}:&#36;{message}&#96;);
      }
    });

    await redis.hset('labflow:ephemeral', 'only', 'val');
    await redis.hpexpire('labflow:ephemeral', 200, 'FIELDS', 1, 'only');
    const existsBefore = await redis.exists('labflow:ephemeral');
    await new Promise((r) =&gt; setTimeout(r, 450));
    const existsAfter = await redis.exists('labflow:ephemeral');
    const typeAfter = await redis.type('labflow:ephemeral');
    console.log(&#96;Before expiry: EXISTS=&#36;{existsBefore}; After 450ms: EXISTS=&#36;{existsAfter}, TYPE=&#36;{typeAfter}&#96;);
    console.log(&#96;Captured keyevent notifications: [&#36;{events.join(', ')}]&#96;);

    console.log('&#92;n=== Step 4: Three patterns unlocked by HEXPIRE ===');
    // (a) Bucketed cache with independent per-item TTL
    await redis.hset('labflow:cache:b:0', 'item:1', '{"v":1}', 'item:2', '{"v":2}');
    await redis.hexpire('labflow:cache:b:0', 300, 'FIELDS', 1, 'item:1');
    await redis.hexpire('labflow:cache:b:0', 60, 'FIELDS', 1, 'item:2');
    const cacheTtls = await redis.httl('labflow:cache:b:0', 'FIELDS', 2, 'item:1', 'item:2');
    console.log(&#96;(a) Bucketed cache per-item HTTL: item:1=&#36;{cacheTtls[0]}s, item:2=&#36;{cacheTtls[1]}s&#96;);

    // (b) Self-cleaning rate-limit bucket via HINCRBY + HEXPIRE NX
    const rlKey = 'labflow:rl:user:1042';
    const minBucket = 'min:202612061900';
    const c1 = await redis.hincrby(rlKey, minBucket, 1);
    const rlNx1 = await redis.hexpire(rlKey, 120, 'NX', 'FIELDS', 1, minBucket);
    const c2 = await redis.hincrby(rlKey, minBucket, 1);
    const rlNx2 = await redis.hexpire(rlKey, 120, 'NX', 'FIELDS', 1, minBucket);
    console.log(&#96;(b) Rate-limit bucket: count=&#36;{c1}-&gt;&#36;{c2}, HEXPIRE NX=[&#36;{rlNx1}]-&gt;[&#36;{rlNx2}]&#96;);

    // (c) Feature flag with absolute expiry via HEXPIREAT + HEXPIRETIME
    const expireAt = Math.floor(Date.now() / 1000) + 3600;
    await redis.hset('labflow:flags', 'ai-assistant-beta', '1');
    const rAt = await redis.hexpireat('labflow:flags', expireAt, 'FIELDS', 1, 'ai-assistant-beta');
    const [storedAt] = await redis.hexpiretime('labflow:flags', 'FIELDS', 1, 'ai-assistant-beta');
    console.log(&#96;(c) Scheduled flag: HEXPIREAT=[&#36;{rAt}], HEXPIRETIME matches target=&#36;{storedAt === expireAt}&#96;);
  } finally {
    await sub.quit();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Fail-fast server version guard (&gt;= 7.4) ===
Verified redis_version=8.2.2 (&gt;= 7.4, HEXPIRE supported)

=== Step 2: All 5 return codes + NX/XX/GT/LT + HPERSIST + listpackex ===
HEXPIRE set token=[1], csrf=[1], encoding=listpackex
Conditions: NX(has TTL)=[0], GT 3600=[1], GT 100=[0], GT on no-TTL user=[0]
Missing field=[-2], missing key=[-2], wrong type="WRONGTYPE Operation against a key holding the wrong kind of value"
HEXPIRE 0 temp=[2] (HEXISTS=0); HPERSIST csrf=[1]
  HTTL token       -&gt; 3600 (expiring)
  HTTL csrf        -&gt;   -1 (persistent)
  HTTL user        -&gt;   -1 (persistent)
  HTTL nosuchfield -&gt;   -2 (missing)

=== Step 3: Last-field expiry deletes key + fires hexpired &amp; del events ===
Before expiry: EXISTS=1; After 450ms: EXISTS=0, TYPE=none
Captured keyevent notifications: [hexpired:labflow:ephemeral, del:labflow:ephemeral]

=== Step 4: Three patterns unlocked by HEXPIRE ===
(a) Bucketed cache per-item HTTL: item:1=300s, item:2=60s
(b) Rate-limit bucket: count=1-&gt;2, HEXPIRE NX=[1]-&gt;[0]
(c) Scheduled flag: HEXPIREAT=[1], HEXPIRETIME matches target=true</div>

<h4>Solution 5 — <code>05-hash-patterns-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Task 5 Solution: 05-hash-patterns-fixed.mjs
// Lesson 5.5: 4 production Hash patterns for LabFlow:
//   (1) Session store with sliding expiry + TTL reverse index + HEXPIRE csrf + revokeAll
//   (2) Two-tab safe borrow cart + non-negative clamp (short Lua script, see Ch.7)
//   (3) Bounded daily analytics hash + EXPIRE NX 90d + listpack
//   (4) Hot-reloadable config without deploy (code defaults + === '1' + duplicate() + fallback)
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const SESSION_TTL = 1800;
const REV_INDEX_TTL = 86400;
const CART_TTL = 604800;
const STATS_TTL = 7776000;

// Short atomic Lua clamp (a few lines) for cart quantity (Lua covered deeply in Chapter 7)
const CART_ADJUST_LUA = &#96;
local q = redis.call('HINCRBY', KEYS[1], ARGV[1], tonumber(ARGV[2]))
if q &lt;= 0 then
  redis.call('HDEL', KEYS[1], ARGV[1])
  return 0
end
return q
&#96;;

const ALLOWED_STATS_DIMS = new Set(['bookings', 'checkins', 'type:iot', 'type:ai', 'deposit_vnd']);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const sub = redis.duplicate();
  try {
    await redis.flushdb();

    console.log('=== Pattern 1: Revocable Session Store + sliding expiry + HEXPIRE csrf ===');
    async function createSession(userId, ip) {
      const sid = crypto.randomUUID().slice(0, 8);
      const sKey = &#96;labflow:sess:&#36;{sid}&#96;;
      const idxKey = &#96;labflow:user:&#36;{userId}:sessions&#96;;
      await redis.multi()
        .hset(sKey, 'user', String(userId), 'ip', ip, 'csrf', &#96;c_&#36;{sid}&#96;)
        .expire(sKey, SESSION_TTL)
        .sadd(idxKey, sid)
        .expire(idxKey, REV_INDEX_TTL)
        .exec();
      await redis.hexpire(sKey, 900, 'FIELDS', 1, 'csrf');
      return sid;
    }

    async function readSession(sid) {
      const sKey = &#96;labflow:sess:&#36;{sid}&#96;;
      const res = await redis.multi()
        .hmget(sKey, 'user', 'ip')
        .expire(sKey, SESSION_TTL)
        .exec();
      const fields = res[0][1];
      if (!fields || !fields[0]) return null;
      return { userId: Number(fields[0]), ip: fields[1] };
    }

    async function revokeAll(userId) {
      const idxKey = &#96;labflow:user:&#36;{userId}:sessions&#96;;
      const sids = await redis.smembers(idxKey);
      if (sids.length) await redis.del(...sids.map((s) =&gt; &#96;labflow:sess:&#36;{s}&#96;));
      await redis.del(idxKey);
      return sids.length;
    }

    const sid1 = await createSession(1042, '10.0.0.1');
    const sid2 = await createSession(1042, '10.0.0.2');
    const sessInfo = await readSession(sid1);
    const [csrfTtl] = await redis.httl(&#96;labflow:sess:&#36;{sid1}&#96;, 'FIELDS', 1, 'csrf');
    const idxTtl = await redis.ttl('labflow:user:1042:sessions');
    console.log(&#96;Created 2 sessions; readSession(sid1)=&#36;{JSON.stringify(sessInfo)}, csrf HTTL=&#36;{csrfTtl}s, reverseIndex TTL=&#36;{idxTtl}s&#96;);
    const revokedCount = await revokeAll(1042);
    const afterRevoke = await readSession(sid1);
    console.log(&#96;revokeAll(1042) removed &#36;{revokedCount} sessions; readSession(sid1)=&#36;{afterRevoke}, indexExists=&#36;{await redis.exists('labflow:user:1042:sessions')}&#96;);

    console.log('&#92;n=== Pattern 2: Concurrent Borrow Cart (never goes negative) ===');
    const cartKey = 'labflow:cart:1042';
    // Two browser tabs add different kits concurrently
    await Promise.all([
      redis.eval(CART_ADJUST_LUA, 1, cartKey, 'kit:arduino', 2),
      redis.eval(CART_ADJUST_LUA, 1, cartKey, 'kit:oscilloscope', 1),
    ]);
    await redis.expire(cartKey, CART_TTL);
    const qtyAfterDec = await redis.eval(CART_ADJUST_LUA, 1, cartKey, 'kit:oscilloscope', -5);
    console.log(&#96;Adjust kit:oscilloscope by -5 returned=&#36;{qtyAfterDec} (auto-HDEL instead of -4!)&#96;);
    console.log(&#96;Cart contents=&#36;{JSON.stringify(await redis.hgetall(cartKey))}, TTL=&#36;{await redis.ttl(cartKey)}s&#96;);

    console.log('&#92;n=== Pattern 3: Bounded Daily Analytics Hash (safe HGETALL) ===');
    const statsKey = 'labflow:stats:2026-12-06';
    async function recordMetric(dim, delta, isFloat = false) {
      if (!ALLOWED_STATS_DIMS.has(dim)) return false;
      if (isFloat) await redis.hincrbyfloat(statsKey, dim, delta);
      else await redis.hincrby(statsKey, dim, delta);
      await redis.expire(statsKey, STATS_TTL, 'NX');
      return true;
    }

    await recordMetric('bookings', 12);
    await recordMetric('checkins', 10);
    await recordMetric('type:iot', 7);
    await recordMetric('type:ai', 5);
    await recordMetric('deposit_vnd', 150.5, true);
    const rejectedUserUrl = await recordMetric('path:/rooms?q=arbitrary', 1);
    const statsAll = await redis.hgetall(statsKey);
    const statsEnc = await redis.object('ENCODING', statsKey);
    const statsTtl = await redis.ttl(statsKey);
    console.log(&#96;Rejected unbounded dimension path:*? &#36;{!rejectedUserUrl}&#96;);
    console.log(&#96;Daily stats (&#36;{statsEnc}, TTL=&#36;{statsTtl}s): &#36;{JSON.stringify(statsAll)}&#96;);

    console.log('&#92;n=== Pattern 4: Hot-Reloadable Config (code defaults + duplicate sub + fallback) ===');
    const cfgKey = 'labflow:config:app';
    let appConfig = {};

    async function loadConfig() {
      const raw = await redis.hgetall(cfgKey);
      appConfig = {
        maxUploadMb: Number(raw.maxUploadMb ?? 25),
        signupsOpen: raw.signupsOpen === '1',
        bannerText: raw.bannerText ?? '',
      };
      return appConfig;
    }

    // 4a. Boot on empty Redis -&gt; code-owned defaults
    await loadConfig();
    console.log(&#96;Boot on empty Redis (code defaults): &#36;{JSON.stringify(appConfig)}&#96;);

    // 4b. Enable keyspace events Kh and listen on dedicated redis.duplicate()
    await redis.config('SET', 'notify-keyspace-events', 'Kh');
    let reloadHits = 0;
    const reloaded = new Promise((resolve) =&gt; {
      sub.on('pmessage', async () =&gt; {
        await loadConfig();
        reloadHits++;
        if (reloadHits === 1) resolve();
      });
    });
    await sub.psubscribe(&#96;__keyspace@0__:&#36;{cfgKey}&#96;);

    await redis.hset(cfgKey, 'maxUploadMb', '50', 'signupsOpen', '1', 'bannerText', 'LabFlow maintenance Sunday');
    await reloaded;
    console.log(&#96;After live HSET (via keyspace notification, hits=&#36;{reloadHits}): &#36;{JSON.stringify(appConfig)}&#96;);

    // 4c. Simulate missed Pub/Sub event during disconnect -&gt; periodic fallback recovers
    await sub.punsubscribe(&#96;__keyspace@0__:&#36;{cfgKey}&#96;);
    await redis.hset(cfgKey, 'signupsOpen', '0'); // Pub/Sub misses this write
    await loadConfig(); // Periodic fallback timer invokes loadConfig()
    console.log(&#96;After missed Pub/Sub event + periodic fallback loadConfig(): &#36;{JSON.stringify(appConfig)}&#96;);
  } finally {
    await sub.quit();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Pattern 1: Revocable Session Store + sliding expiry + HEXPIRE csrf ===
Created 2 sessions; readSession(sid1)={"userId":1042,"ip":"10.0.0.1"}, csrf HTTL=900s, reverseIndex TTL=86400s
revokeAll(1042) removed 2 sessions; readSession(sid1)=null, indexExists=0

=== Pattern 2: Concurrent Borrow Cart (never goes negative) ===
Adjust kit:oscilloscope by -5 returned=0 (auto-HDEL instead of -4!)
Cart contents={"kit:arduino":"2"}, TTL=604800s

=== Pattern 3: Bounded Daily Analytics Hash (safe HGETALL) ===
Rejected unbounded dimension path:*? true
Daily stats (listpack, TTL=7776000s): {"bookings":"12","checkins":"10","type:iot":"7","type:ai":"5","deposit_vnd":"150.5"}

=== Pattern 4: Hot-Reloadable Config (code defaults + duplicate sub + fallback) ===
Boot on empty Redis (code defaults): {"maxUploadMb":25,"signupsOpen":false,"bannerText":""}
After live HSET (via keyspace notification, hits=1): {"maxUploadMb":50,"signupsOpen":true,"bannerText":"LabFlow maintenance Sunday"}
After missed Pub/Sub event + periodic fallback loadConfig(): {"maxUploadMb":50,"signupsOpen":false,"bannerText":"LabFlow maintenance Sunday"}</div>

<h4>Solution 6 — <code>06-incident-pr-audit-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Task 6 Solution: 06-incident-pr-audit-fixed.mjs
// Fixes all 4 silent Chapter 5 bugs in LabFlow's staging PR.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function runFixedPR(redis) {
  // --- Fix Group A (Lesson 5.1): store '0'/'1' and parse strictly with === '1' ---
  await redis.hset('labflow:pr:cfg', 'maintenanceMode', '0');
  const rawCfg = await redis.hgetall('labflow:pr:cfg');
  const maintenanceOn = rawCfg.maintenanceMode === '1';

  // --- Fix Group B (Lesson 5.2): BUCKET = 100 (&lt; 128) and compact value &lt;= 64 bytes ---
  const BUCKET = 100;
  const bKey = &#96;labflow:pr:dev:b:&#36;{Math.floor(10 / BUCKET)}&#96;;
  await redis.hset(bKey, '10', 'ok|fw:2.1');
  const bEnc = await redis.object('ENCODING', bKey);

  // --- Fix Group C (Lesson 5.4): remove TTL with HPERSIST and separate HTTL -1 vs -2 ---
  const sessKey = 'labflow:pr:sess:99';
  await redis.hset(sessKey, 'user', '1042', 'pin', '9999');
  await redis.hexpire(sessKey, 600, 'FIELDS', 1, 'pin');
  await redis.hpersist(sessKey, 'FIELDS', 1, 'pin');
  const pinExists = await redis.hexists(sessKey, 'pin');
  const [userTtl] = await redis.httl(sessKey, 'FIELDS', 1, 'user');
  const userState = userTtl === -2 ? 'missing' : userTtl === -1 ? 'persistent' : 'expiring';

  // --- Fix Group D (Lesson 5.5): allowlist dimensions + create reverse index with TTL ---
  const statsKey = 'labflow:pr:stats:2026-12-06';
  const ALLOWED = new Set(['visits', 'bookings', 'ref:direct', 'ref:search', 'ref:other']);
  const pipe = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) {
    const dim = i % 3 === 0 ? 'ref:direct' : i % 3 === 1 ? 'ref:search' : 'ref:other';
    if (ALLOWED.has(dim)) pipe.hincrby(statsKey, dim, 1);
  }
  pipe.expire(statsKey, 7776000, 'NX');
  pipe.sadd('labflow:pr:user:1042:sessions', '99');
  pipe.expire('labflow:pr:user:1042:sessions', 86400);
  await pipe.exec();

  const statsEnc = await redis.object('ENCODING', statsKey);
  const reverseIdxTtl = await redis.ttl('labflow:pr:user:1042:sessions');

  return { maintenanceOn, bEnc, pinExists, userState, statsEnc, reverseIdxTtl };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const res = await runFixedPR(redis);
    const checks = [
      ['Check 1 (5.1 boolean string)', res.maintenanceOn === false, &#96;maintenanceOn=&#36;{res.maintenanceOn}&#96;],
      ['Check 2 (5.2 bucket listpack)', res.bEnc === 'listpack', &#96;encoding=&#36;{res.bEnc}&#96;],
      ['Check 3 (5.4 HPERSIST &amp; HTTL)', res.pinExists === 1 &amp;&amp; res.userState === 'persistent', &#96;pinExists=&#36;{res.pinExists}, userState=&#36;{res.userState}&#96;],
      ['Check 4 (5.5 bounded stats + rev index TTL)', res.statsEnc === 'listpack' &amp;&amp; res.reverseIdxTtl &gt; 0, &#96;statsEnc=&#36;{res.statsEnc}, reverseIdxTtl=&#36;{res.reverseIdxTtl}&#96;],
    ];
    let passed = 0;
    for (const [label, ok, detail] of checks) {
      if (ok) passed++;
      console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label} -&gt; &#36;{detail}&#96;);
    }
    console.log(&#96;Audit result: &#36;{passed}/&#36;{checks.length} passed&#96;);
    if (passed !== checks.length) process.exit(1);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">[PASS] Check 1 (5.1 boolean string) -&gt; maintenanceOn=false
[PASS] Check 2 (5.2 bucket listpack) -&gt; encoding=listpack
[PASS] Check 3 (5.4 HPERSIST &amp; HTTL) -&gt; pinExists=1, userState=persistent
[PASS] Check 4 (5.5 bounded stats + rev index TTL) -&gt; statsEnc=listpack, reverseIdxTtl=86400
Audit result: 4/4 passed</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Bucketed cache with independent per-item TTLs (combining 5.2 + 5.4):</strong> Extend Task 2's 50,000 IoT sensors so every even sensor ID expires in 300s and every odd sensor ID expires in 60s via pipelined <code>HEXPIRE</code>. Measure <code>OBJECT ENCODING</code> (<code>listpackex</code>) and the real RAM ratio compared to 50,000 flat <code>SET ... EX</code> keys — note that <code>listpackex</code> adds per-field TTL metadata compared to plain <code>listpack</code>, while flat keys also pay per-key expire-table overhead. <strong>Done when:</strong> Every bucket stays <code>listpackex</code>, <code>HTTL</code> reports ~300s vs ~60s on adjacent fields in the same bucket, and you measure and report the real RAM savings ratio (verified at ~2.67&times; on Redis 8.2.2: <code>2.23M</code> vs <code>5.94M</code>, with each 100-field <code>listpackex</code> bucket at <code>2,640 B</code> vs <code>1,584 B</code> without TTLs).</li>
  <li><strong>Zero-downtime v1 &rarr; v2 Hash migration script (5.3 + 2.3):</strong> Write a cursor-driven migrator using <code>SCAN ... MATCH "labflow:user:[0-9]*"</code> that copies each v1 Hash into <code>labflow:user:v2:&lt;id&gt;</code> with renamed fields, preserves remaining TTL (<code>PTTL</code> + <code>PEXPIRE</code>), and leaves v1 keys intact until verified. <strong>Done when:</strong> Re-running the migrator twice is idempotent and preserves every key's TTL within 1 second.</li>
  <li><strong>Redis 8.0+ atomic read-and-expire / read-and-delete (<code>HGETEX</code> &amp; <code>HGETDEL</code>):</strong> If you are on Redis 8.0+ (check <code>INFO server</code> — note these two commands do NOT exist in Redis 7.4!), add your own one-time OTP verification helper (store a code with <code>HSET otp:&lt;uid&gt; code ...</code> + <code>HEXPIRE</code>, then read and consume it atomically in one <code>HGETDEL</code> call) and upgrade Task 5's sliding session read with <code>HGETEX</code>. <strong>Done when:</strong> Two concurrent <code>Promise.all</code> calls to <code>HGETDEL</code> on the same OTP field deliver the code to exactly one caller and <code>null</code> to the other.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where this maps to real backend work:</strong> In Express/NestJS/Spring Boot systems, Redis Hashes power session stores behind load balancers, shopping/booking carts, per-tenant feature flags, IoT telemetry caches, and high-write daily counter buffers in front of PostgreSQL. Knowing how <code>listpack</code> thresholds work is one of the fastest ways to cut cloud Redis bills by 2–4&times; without adding servers.</p>
<ul>
  <li><strong>Interview Q1: "Why store a user session or shopping cart in a Redis Hash instead of a JSON string?"</strong><br><em>Sample answer:</em> A JSON string forces read-modify-write (<code>GET</code> &rarr; <code>JSON.parse</code> &rarr; edit &rarr; <code>SET</code>), which causes lost updates when two concurrent requests or browser tabs modify different fields, and transfers the full blob on every small change. A Hash gives per-field atomic updates (<code>HSET</code>, <code>HINCRBY</code>) and lets callers fetch only needed fields via <code>HMGET</code>. JSON only wins when the object is deeply nested and always read/written as a whole.</li>
  <li><strong>Interview Q2: "How did Instagram fit millions of small objects into a fraction of Redis RAM, and what are the trade-offs?"</strong><br><em>Sample answer:</em> By bucketing ~100 small objects into each Hash (<code>key = id / 100</code>, <code>field = id % 100</code>) while keeping both field count under <code>hash-max-listpack-entries</code> and every value under <code>hash-max-listpack-value</code> (64 bytes). That keeps each Hash in contiguous <code>listpack</code> encoding and pays top-level key overhead 100&times; fewer times. The trade-offs are <code>O(bucket size)</code> linear scan instead of <code>O(1)</code> hash lookup, harder per-object debugging (<code>MEMORY USAGE</code>/<code>SCAN</code> work per bucket), and previously no per-item TTL (now solved by <code>HEXPIRE</code> in Redis 7.4+).</li>
  <li><strong>Interview Q3: "How do you implement 'Log out all devices' with Redis sessions, and why not pure stateless JWTs?"</strong><br><em>Sample answer:</em> Pure stateless JWTs cannot be revoked before expiry; adding a revocation list reintroduces server-side state anyway. With Redis Hashes, each session is <code>sess:&lt;sid&gt;</code> with sliding <code>EXPIRE</code> on read, paired with a reverse-index Set <code>user:&lt;id&gt;:sessions</code> (also given a TTL so it cannot leak forever). Revoking all devices simply reads <code>SMEMBERS</code> and deletes all session keys plus the index — no full-database <code>SCAN</code> needed.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Lost update</span><span class="v">Two concurrent read-modify-write cycles on a JSON string where the later write silently erases the earlier field change.</span></div>
  <div class="kv"><span class="k">listpack / listpackex</span><span class="v">Compact contiguous Hash encoding (and its 7.4+ field-TTL variant) with minimal memory overhead below configured entry/value limits.</span></div>
  <div class="kv"><span class="k">hashtable (one-way)</span><span class="v">Full dict encoding (~60–100 B overhead per field) triggered permanently once a Hash crosses either listpack threshold.</span></div>
  <div class="kv"><span class="k">Hash bucketing</span><span class="v">Grouping ~100 small objects into one Hash to pay top-level key overhead once per bucket instead of once per object.</span></div>
  <div class="kv"><span class="k">HSCAN … NOVALUES</span><span class="v">Redis 7.4+ cursor scan returning only Hash field names, avoiding single-thread HGETALL stalls and halving reply size.</span></div>
  <div class="kv"><span class="k">HEXPIRE / HPERSIST</span><span class="v">Redis 7.4+ commands to set or remove per-field TTLs (always requiring FIELDS numfields; HPERSIST removes TTL safely without deleting).</span></div>
  <div class="kv"><span class="k">Sliding expiry</span><span class="v">Refreshing a session Hash's TTL inside the same MULTI transaction as reading it so active users stay logged in.</span></div>
  <div class="kv"><span class="k">Reverse index</span><span class="v">A Set (<code>user:&lt;id&gt;:sessions</code>) mapping a user to their active session IDs so "log out everywhere" works without scanning the keyspace.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Use Hash per-field atomic commands (<code>HSET</code>, <code>HINCRBY</code>, <code>HSETNX</code>) to avoid JSON lost updates, replace <code>HGETALL</code> with <code>HMGET</code> / <code>HSCAN ... NOVALUES</code> on large hashes, and coerce every string value in one centralized parser (<code>=== '1'</code>).</li>
  <li>Keep Hashes in <code>listpack</code> (under <code>hash-max-listpack-entries</code> and <code>64</code> bytes) and bucket small records (~100 per Hash) to cut RAM 2.8&times;+; audit real RAM with <code>MEMORY USAGE ... SAMPLES 0</code> and <code>--memkeys</code>, never field counts alone.</li>
  <li>Choose between JSON string, Hash, and split keys using the 3 questions (partial read, partial write, per-field TTL), flatten nested sub-objects with dotted fields or JSON sub-fields, move arrays to dedicated Sets, and lock in a <code>type:id:aspect</code> schema early.</li>
  <li>On Redis 7.4+, verify server version on startup before using <code>HEXPIRE</code>, pass at most one condition flag (<code>NX | XX | GT | LT</code>), remove TTLs with <code>HPERSIST</code> (never <code>HEXPIRE 0</code>), and always distinguish <code>HTTL</code> <code>-1</code> (persistent) from <code>-2</code> (missing).</li>
  <li>Every production Hash pattern (sessions, carts, daily counters, hot config) stays safe only when bounded by TTLs, allowlists, atomic clamps, and fallback reloads — never let untrusted user input create unbounded Hash fields or put secrets in Redis config.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Redis Data Types — Hashes &amp; Memory Optimization</span><span class="lc-sub">Official reference on Hash internals, listpack thresholds, and modeling objects in Redis.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Command Reference (HSET, HSCAN, HEXPIRE, MEMORY USAGE)</span><span class="lc-sub">Exact syntax, mandatory FIELDS clause, all 5 HEXPIRE return codes, and complexity contracts.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">ioredis Official Documentation</span><span class="lc-sub">Node.js client API for pipelines, MULTI transactions, duplicate() subscribers, and Redis 7.4+ commands.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for crypto.randomUUID(), performance.now(), and Buffer.byteLength() used throughout this lab.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Lab 5 · Hash, chia gáo bộ nhớ, mô hình hoá &amp; HEXPIRE</span>
<h2>Mô hình hoá đối tượng LabFlow bằng Hash, cắt RAM IoT bằng chia gáo và làm chủ HEXPIRE</h2>
<p class="lead">Một tuần trước buổi demo staging của LabFlow, tầng lưu đối tượng và phiên trên Redis vỡ theo sáu cách âm thầm: hai lượt ghi chuỗi JSON song song xoá mất lượt check-in của sinh viên còn <code>HGETALL</code> treo máy chủ ~101 ms; 50.000 khoá cảm biến IoT phẳng ngốn gấp 2,8 lần RAM so với hash chia gáo <code>listpack</code>; một giá trị 80 byte âm thầm đẩy cả hash sang <code>hashtable</code> vĩnh viễn; đồng đội gọi <code>HEXPIRE 0</code> để "gỡ hạn" lại xoá sạch mã phiên; giỏ mượn thiết bị tụt xuống <code>-4</code>; và một chiều URL không trần làm nổ tung hash thống kê theo ngày. Trong bài lab này bạn tự tay tái hiện trọn sáu sự cố trên Redis thật và viết bản vá chạy chuẩn production.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp trực tiếp từ <a href="/courses/redis/learn?lessonSlug=rd-lab-1">Lab 1</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-2">Lab 2</a>, <a href="/courses/redis/learn?lessonSlug=rd-lab-3">Lab 3</a> và <a href="/courses/redis/learn?lessonSlug=rd-lab-4">Lab 4</a>, nhóm của bạn chạy <strong>LabFlow</strong> (đồ án SWP391: đặt phòng lab, mượn thiết bị IoT và trợ lý AI) trên một VPS dùng chung 6 GB RAM cùng Next.js, Express và PostgreSQL. Đợt chạy thử tải trên staging mở ra sáu ticket khẩn:</p>
<ul>
  <li><strong>Mất lần ghi (lost update), treo máy vì <code>HGETALL</code> và cờ <code>"false"</code> vẫn đúng:</strong> Sinh viên sửa <code>bio</code> đúng lúc worker check-in tăng <code>checkins</code> trên cùng chuỗi JSON làm mất lượt check-in; trang quản trị gọi <code>HGETALL</code> lên hash kiểm toán 150.000 trường (~101 ms đứng máy đơn luồng); và lưu chuỗi <code>"false"</code> khiến <code>if (raw.autoApprove)</code> vẫn trả về <code>true</code> (<a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Bài 5.1</a>).</li>
  <li><strong>Phình RAM cảm biến IoT &amp; lật mã hoá <code>hashtable</code> một chiều:</strong> Lưu 50.000 bản ghi cảm biến thành 50.000 khoá chuỗi phẳng bắt Redis trả chi phí phụ khoá cấp cao nhất 50.000 lần (~4,8 MB so với ~1,7 MB khi chia gáo 100 cái/hash); thêm một ghi chú 80 byte hoặc vượt <code>hash-max-listpack-entries</code> lật cả gáo sang <code>hashtable</code> vĩnh viễn; còn chạy <code>--bigkeys</code> lại chỉ nhầm thủ phạm (<a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Bài 5.2</a>).</li>
  <li><strong>Mô hình hoá đối tượng tuỳ hứng &amp; tên khoá lộn xộn:</strong> Trong nhóm tranh cãi JSON hay Hash hay khoá rời mà không đo RAM, lưu mảng kiểu <code>tags.0</code>, và đặt tên khoá mỗi người một kiểu khiến <code>SCAN MATCH</code> bó tay lúc 2 giờ sáng (<a href="/courses/redis/learn?lessonSlug=rd-5-3-mo-hinh-doi-tuong">Bài 5.3</a>).</li>
  <li><strong>Dùng sai <code>HEXPIRE</code> (TTL theo từng trường):</strong> Lập trình viên quên mệnh đề <code>FIELDS</code>, truyền <code>HEXPIRE 0</code> tưởng "không giới hạn" nên xoá luôn token (mã <code>2</code>), gộp <code>HTTL</code> <code>-1</code> (sống mãi) với <code>-2</code> (không tồn tại) làm một, và quên chốt kiểm phiên bản Redis &ge; 7.4 (<a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Bài 5.4</a>).</li>
  <li><strong>Bốn khuôn Hash thực tế vỡ ở ca biên:</strong> Kho phiên thiếu chỉ mục ngược nên không làm được "đăng xuất mọi thiết bị"; giỏ mượn thiết bị bị <code>HINCRBY -5</code> kéo xuống <code>-4</code>; hash thống kê theo ngày nhận URL người dùng sinh nên bung khỏi <code>listpack</code>; còn bộ nạp cấu hình hỏng trên Redis rỗng hoặc khi lỡ tin Pub/Sub (<a href="/courses/redis/learn?lessonSlug=rd-5-5-hash-thuc-te">Bài 5.5</a>).</li>
  <li><strong>Kiểm toán PR sự cố lúc 2 giờ sáng:</strong> Đồng đội mở một PR gom bốn lỗi âm thầm Chương 5 — test đơn vị nhỏ đều xanh nhưng staging nổ. Bạn phải chẩn đoán bằng Redis thật và vá xanh cả 4 kiểm chứng.</li>
</ul>
<p><strong>Thời lượng dự kiến:</strong> 75–100 phút. Lab này luyện trọn 5 bài của Chương 5: <a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">5.1 Hash &amp; tính nguyên tử từng trường</a>, <a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">5.2 Mã hoá &amp; chia gáo tiết kiệm RAM</a>, <a href="/courses/redis/learn?lessonSlug=rd-5-3-mo-hinh-doi-tuong">5.3 Mô hình hoá đối tượng</a>, <a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">5.4 HEXPIRE — TTL từng trường</a> và <a href="/courses/redis/learn?lessonSlug=rd-5-5-hash-thuc-te">5.5 Bốn khuôn Hash thực tế</a>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường — kẹp hồ sơ có nhãn ngăn so với photo lại cả cuốn sách.</strong> Lưu đối tượng thành <strong>chuỗi JSON</strong> giống như đóng keo mọi trang thành một cuốn sách: muốn sửa một số điện thoại, bạn phải photo cả cuốn, sửa một dòng rồi đặt lại lên kệ — nếu đồng nghiệp cũng vừa photo ra sửa trang 2, ai đặt lại sau sẽ âm thầm xoá mất công người kia. Một <strong>Hash</strong> trong Redis là kẹp hồ sơ còng có từng thẻ ngăn gắn nhãn: bạn rút đúng tờ đó thay (<code>HSET</code>) hoặc gạch thêm một vạch đếm (<code>HINCRBY</code>) mà không chạm vào tờ khác. <strong><code>listpack</code></strong> là quyển sổ mỏng đóng ghim liền tờ (hầu như không tốn vỏ bọc), còn <strong><code>hashtable</code></strong> là tủ hồ sơ sắt mỗi tờ giấy có một ngăn kéo riêng (tra <code>O(1)</code> rất nhanh nhưng vỏ tủ nặng — và một khi Redis đã chuyển sang tủ sắt, nó không tự đóng ghim lại cho bạn). Còn <strong><code>HEXPIRE</code></strong> giống như dán tem hết hạn riêng lên chiếc thẻ ra vào tạm nằm trong kẹp hồ sơ, thay vì đem huỷ cả bộ hồ sơ sinh viên.</p></div>

<div class="note-ct"><p><strong>Liên hệ thật trên cuongthai.com:</strong> cuongthai.com chạy chung Next.js, Express, PostgreSQL và Redis trên đúng một VPS 6 GB RAM — nơi tràn bộ nhớ từng khiến hệ điều hành giết container với mã <code>Exited (137)</code>. Áp dụng chia gáo Hash và giữ dưới ngưỡng <code>listpack</code> giúp tiết kiệm 2–3 lần RAM thay vì đốt vào chi phí khoá cấp cao nhất. Tương tự, cổng AI của cuongthai.com đổi bảng ánh xạ "việc &rarr; model" lúc chạy mà không sửa mã, và sau sự cố <code>10/10/2026</code> (rác test/khoá thật), nguyên tắc sống còn là tách biệt cấu hình hành vi khỏi thông tin xác thực: cờ tính năng đặt trong Hash Redis, còn khoá API và mật khẩu luôn nằm trong biến môi trường.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lõi Hash (5.1)</span><span class="lz-v">Ghi nguyên tử từng trường <code>HSET</code>/<code>HINCRBY</code>/<code>HSETNX</code> (diệt lost update JSON) + <code>HMGET</code>/<code>HSCAN NOVALUES</code>/<code>HRANDFIELD</code> + một hàm ép kiểu duy nhất</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ nhớ (5.2)</span><span class="lz-v">Ngưỡng <code>listpack</code> vs lật một chiều sang <code>hashtable</code> (<code>CONFIG GET</code>) + chia gáo 100 mục/hash (giảm 2,8&times; RAM) + <code>MEMORY USAGE SAMPLES 0</code></span></div>
  <div class="lz-layer"><span class="lz-k">Mô hình (5.3)</span><span class="lz-v">Đo thật JSON / Hash / khoá rời + bảng quyết định 3 câu hỏi + làm phẳng dấu chấm vs trường JSON + lược đồ <code>type:id:aspect</code> &amp; <code>v2:</code></span></div>
  <div class="lz-layer"><span class="lz-k">HEXPIRE (5.4)</span><span class="lz-v">Chốt phiên bản &ge; 7.4 + đủ 5 mã trả về (<code>-2/-1/0/1/2</code>) + cờ đơn <code>NX|GT</code> + <code>HPERSIST</code> + <code>listpackex</code> + sự kiện <code>hexpired</code>/<code>del</code></span></div>
  <div class="lz-layer"><span class="lz-k">4 khuôn (5.5)</span><span class="lz-v">Kho phiên thu hồi được (hạn trượt + chỉ mục ngược) + giỏ mượn không âm + thống kê có trần allowlist + cấu hình nạp nóng có fallback</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong bài lab này, bạn tự tin nói được:</p>
<ul>
  <li>Tôi diệt được lỗi mất lần ghi (lost update) của chuỗi JSON bằng <code>HSET</code>, <code>HINCRBY</code> và <code>HSETNX</code>, thay <code>HGETALL</code> nguy hiểm bằng <code>HMGET</code>, <code>HSCAN ... NOVALUES</code> (Redis 7.4+) và <code>HRANDFIELD</code>, đồng thời gom việc ép kiểu chuỗi (<code>=== '1'</code>, phân biệt <code>""</code> với chưa đặt qua <code>HEXISTS</code>) vào một hàm duy nhất.</li>
  <li>Tôi đọc được ngưỡng <code>hash-max-listpack-entries</code> và <code>hash-max-listpack-value</code>, chứng minh được quá trình lật mã hoá một chiều sang <code>hashtable</code>, dựng lại hash về <code>listpack</code>, cắt mạnh RAM cho 50.000 bản ghi nhỏ bằng chia gáo 100 mục/hash, và chỉ đúng thủ phạm tốn RAM bằng <code>MEMORY USAGE ... SAMPLES 0</code> / <code>--memkeys</code>.</li>
  <li>Tôi đo được RAM thật giữa chuỗi JSON, Hash và khoá rời, chọn đúng mô hình bằng ba câu hỏi, làm phẳng đối tượng lồng nhau (dấu chấm vs trường JSON, tách mảng sang Set riêng) và áp được lược đồ đặt tên <code>type:id:aspect</code> kèm tiền tố phiên bản <code>v2:</code>.</li>
  <li>Tôi viết được chốt chặn phiên bản Redis &ge; 7.4 cho <code>HEXPIRE</code>, đọc chuẩn đủ 5 mã trả về (<code>-2</code>, <code>-1</code>, <code>0</code>, <code>1</code>, <code>2</code>), dùng đúng cờ điều kiện đơn (<code>NX</code>/<code>XX</code>/<code>GT</code>/<code>LT</code>) và <code>HPERSIST</code>, đón được sự kiện <code>hexpired</code> + <code>del</code> khi trường cuối hết hạn, và dựng được bộ đệm chia gáo có TTL riêng, gáo rate-limit tự dọn cùng cờ tính năng hẹn giờ.</li>
  <li>Tôi triển khai được trọn bốn khuôn Hash thực tế (phiên thu hồi được, giỏ không xuống âm, thống kê ngày có trần và cấu hình nạp nóng kèm mặc định trong mã + fallback định kỳ) và tự kiểm toán sửa lỗi PR lúc 2 giờ sáng.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (cả bài lab):</strong> Cả bốn tệp tái hiện sự cố (<code>01-hash-basics-buggy.mjs</code>, <code>02-encoding-bucketing-buggy.mjs</code>, <code>04-hexpire-field-ttl-buggy.mjs</code>, <code>05-hash-patterns-buggy.mjs</code>) đều hiện đúng lỗi đã mô tả; cả sáu tệp lời giải/kiểm toán thoát mã <code>0</code> trên Redis 7.4+ cục bộ; Nhiệm vụ 1 giữ trọn <code>checkins=11</code>, duyệt đủ <code>5000</code> trường bằng <code>HSCAN NOVALUES</code>, ép <code>autoApprove=false</code> và tách <code>note=""</code> (<code>HEXISTS=1</code>) khỏi <code>missingNote=null</code> (<code>HEXISTS=0</code>); Nhiệm vụ 2 giảm RAM 50.000 cảm biến &ge; 2 lần tại <code>DBSIZE=500</code> (<code>listpack</code>), phục hồi được <code>hashtable</code> về <code>listpack</code> và xếp <code>few_huge</code> hạng 1 theo RAM thật; Nhiệm vụ 3 đo đủ 3 mô hình, đạt <code>allMatched=true</code>, quét đúng 3 trường <code>specs.*</code> và 3 khoá <code>labflow:user:1042*</code>; Nhiệm vụ 4 kiểm <code>redis_version &ge; 7.4</code>, thấy <code>listpackex</code>, kiểm đủ 5 mã trả về, bắt được <code>hexpired</code> + <code>del</code> khi <code>labflow:ephemeral</code> biến mất và dựng đủ 3 khuôn mới; Nhiệm vụ 5 thu hồi sạch 2 phiên, xoá trường giỏ hàng thay vì ra <code>-4</code>, chặn chiều <code>path:*</code> giữ <code>listpack</code> và nạp lại cấu hình bằng cả sự kiện lẫn fallback; Nhiệm vụ 6 đổi từ <code>0/4 passed</code> thành <code>4/4 passed</code>.</p></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Công cụ cần có:</strong> Node.js 22+, <code>redis-cli</code> và Redis 7.4+ hoặc 8.x (bắt buộc cho <code>HSCAN ... NOVALUES</code> và <code>HEXPIRE</code>). Lệnh Docker bên dưới chạy <code>redis:7.4-alpine</code> (jemalloc trên Linux), còn các khối <code>.out</code> mẫu trong bài đo thật trên macOS arm64, Node v26.8.1, Redis 8.2.2 — vì vậy <strong>không so từng byte cụ thể, số mili giây, tỉ lệ phân mảnh hay chuỗi <code>redis_version=8.2.2</code></strong>; chỉ đối chiếu <strong>tên mã hoá</strong> (<code>listpack</code>/<code>listpackex</code>/<code>hashtable</code>), <strong>thứ hạng</strong> (vd <code>few_huge</code> hạng 1; <code>Hash</code> &lt; <code>JSON</code> &lt; <code>khoá rời</code>) và <strong>tỉ lệ</strong> (giảm &ge; 2&times; RAM).</p>
<pre><code class="language-bash"># 1. Bật một container Redis 7.4+ chỉ nghe trên 127.0.0.1
docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7.4-alpine

# Kiểm tra phiên bản (&gt;= 7.4) và kết nối
redis-cli INFO server | grep redis_version
redis-cli PING

# 2. Tạo thư mục lab và cài ioredis
mkdir -p lab-redis-ch5 &amp;&amp; cd lab-redis-ch5
npm init -y &amp;&amp; npm pkg set type=module
npm install ioredis</code></pre>
<p><em>Lưu ý về cổng và output:</em> Mọi script mặc định nối tới <code>127.0.0.1:6379</code> (đổi được qua biến môi trường <code>REDIS_PORT</code>). Mọi khối <code>.out</code> bên dưới được chép nguyên văn từ lần chạy thật trên máy chủ Redis 8.2.2 tạm; trên máy bạn, khi gõ <code>redis-cli</code> với cổng mặc định <code>6379</code> thì bỏ cờ <code>-p</code>.</p>
<pre><code class="language-bash"># Các lệnh redis-cli dùng soi trạng thái trong bài lab (trên máy bạn bỏ -p với cổng 6379)
redis-cli CONFIG GET hash-max-listpack-entries
redis-cli CONFIG GET hash-max-listpack-value
redis-cli OBJECT ENCODING labflow:iot:b:0
redis-cli MEMORY USAGE labflow:iot:b:0 SAMPLES 0
redis-cli --memkeys
redis-cli HTTL labflow:sess:s1 FIELDS 3 token csrf user</code></pre>

<p><strong>Cây thư mục khởi đầu:</strong></p>
<pre><code class="language-text">lab-redis-ch5/
├── package.json                       ("type": "module", dependency: "ioredis")
├── 01-hash-basics-buggy.mjs           (Sự cố NV1 — lost update JSON, treo HGETALL, "false" là truthy)
├── 01-hash-basics-fixed.mjs           (Khung khởi đầu NV1 — TODO 1–4)
├── 02-encoding-bucketing-buggy.mjs    (Sự cố NV2 — 50k khoá phẳng, lật hashtable một chiều, bẫy --bigkeys)
├── 02-encoding-bucketing-fixed.mjs    (Khung khởi đầu NV2 — TODO 1–4)
├── 03-modeling-objects.mjs            (Khung khởi đầu NV3 — đo 3 mô hình, bảng chọn, làm phẳng, đặt tên)
├── 04-hexpire-field-ttl-buggy.mjs     (Sự cố NV4 — thiếu FIELDS, HEXPIRE -1/0, gộp HTTL -1/-2)
├── 04-hexpire-field-ttl-fixed.mjs     (Khung khởi đầu NV4 — TODO 1–4)
├── 05-hash-patterns-buggy.mjs         (Sự cố NV5 — phiên không thu hồi, giỏ -4, thống kê phình, lỗi config)
├── 05-hash-patterns-fixed.mjs         (Khung khởi đầu NV5 — TODO 1–4)
└── 06-incident-pr-audit.mjs           (Kiểm toán PR 2h sáng NV6 — bắt &amp; sửa 4 lỗi âm thầm Chương 5)</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>lab-redis-ch5/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu rd-lab-5 (10 tệp khởi đầu)
# Chạy bên trong thư mục lab-redis-ch5/ vừa tạo ở trên

cat &gt; 01-hash-basics-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 1: 01-hash-basics-buggy.mjs
// Tái hiện 3 lỗi kinh điển khi dùng JSON string và Hash ở LabFlow:
//   (1) Đọc-sửa-ghi trên chuỗi JSON gây mất lần ghi (lost update) khi 2 yêu cầu chạy song song
//   (2) HGETALL trên hash lớn 150.000 trường làm đứng máy chủ đơn luồng so với HMGET
//   (3) Quên mọi giá trị Hash là chuỗi: "false" là truthy trong JS, chuỗi rỗng "" vẫn HEXISTS=1,
//       và HINCRBY trên "true" ném lỗi ERR hash value is not an integer
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: JSON string read-modify-write lost update ===');
    const key = 'labflow:user:1042:json';
    await redis.set(key, JSON.stringify({ name: 'Cuong', bio: 'Initial bio', checkins: 10 }));

    // Hai tiến trình cùng đọc snapshot cũ trước khi một trong hai kịp ghi lại
    async function updateBio() {
      const user = JSON.parse(await redis.get(key));
      await new Promise((r) =&gt; setTimeout(r, 25)); // giả lập độ trễ mạng / xử lý
      user.bio = 'SWP391 Node.js team';
      await redis.set(key, JSON.stringify(user));
    }
    async function bumpCheckins() {
      const user = JSON.parse(await redis.get(key));
      await new Promise((r) =&gt; setTimeout(r, 10));
      user.checkins += 1;
      await redis.set(key, JSON.stringify(user));
    }
    await Promise.all([updateBio(), bumpCheckins()]);
    const after = JSON.parse(await redis.get(key));
    console.log(&#96;After concurrent JSON writes: bio="&#36;{after.bio}", checkins=&#36;{after.checkins} (expected 11!)&#96;);

    console.log('&#92;n=== Bug 2: HGETALL on a 150,000-field hash vs HMGET ===');
    const bigKey = 'labflow:legacy:audit_hash';
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; 150_000; i += 1000) {
      const args = [];
      for (let j = i; j &lt; i + 1000; j++) {
        args.push(&#96;f:&#36;{j}&#96;, &#96;val:&#36;{j}&#96;);
      }
      pipe.hset(bigKey, ...args);
    }
    await pipe.exec();
    console.log(&#96;HLEN &#36;{bigKey}: &#36;{await redis.hlen(bigKey)}&#96;);

    const t0 = performance.now();
    const allFields = await redis.hgetall(bigKey);
    const msAll = (performance.now() - t0).toFixed(2);

    const t1 = performance.now();
    const picked = await redis.hmget(bigKey, 'f:1', 'f:2', 'f:3');
    const msPick = (performance.now() - t1).toFixed(2);
    console.log(&#96;HGETALL returned &#36;{Object.keys(allFields).length} fields in &#36;{msAll} ms&#96;);
    console.log(&#96;HMGET (3 fields) returned [&#36;{picked.join(', ')}] in &#36;{msPick} ms&#96;);

    console.log('&#92;n=== Bug 3: Every Hash value is a string ===');
    const cfgKey = 'labflow:room:A101:cfg';
    await redis.hset(cfgKey, 'autoApprove', 'false', 'maxSeats', '30', 'note', '');
    const raw = await redis.hgetall(cfgKey);
    const buggyEnabled = Boolean(raw.autoApprove);
    const noteExists = await redis.hexists(cfgKey, 'note');
    console.log(&#96;raw.autoApprove = "&#36;{raw.autoApprove}" -&gt; if (raw.autoApprove) is &#36;{buggyEnabled} (WRONG!)&#96;);
    console.log(&#96;raw.note = "&#36;{raw.note}" (falsy in JS: &#36;{!raw.note}), yet HEXISTS = &#36;{noteExists}&#96;);
    try {
      await redis.hincrby(cfgKey, 'autoApprove', 1);
    } catch (err) {
      console.log(&#96;HINCRBY on "false" threw: &#36;{err.message}&#96;);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 01-hash-basics-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 1: 01-hash-basics-fixed.mjs
// Hoàn thành TODO 1–4 để sửa trọn 3 sự cố Bài 5.1 trên LabFlow.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function parseRoomConfig(raw) {
  // TODO 4: Ép kiểu tập trung ở MỘT chỗ:
  //   - autoApprove: raw.autoApprove === '1'
  //   - maxSeats: Number(raw.maxSeats ?? 20)
  //   - note: raw.note !== undefined ? raw.note : null (phân biệt chưa đặt vs chuỗi rỗng "")
  //   - missingNote: raw.missingNote !== undefined ? raw.missingNote : null (trường không tồn tại -&gt; null)
  // (Gọi HEXISTS trên cả 'note' lẫn 'missingNote' ở TODO 3 để so sánh.)
  return raw;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Dùng Hash cho labflow:user:1042 (HSET khởi tạo name/bio/checkins),
    // chạy song song HSET bio và HINCRBY checkins 1 → chứng minh không mất lần ghi nào.
    // Thêm HSETNX cho trường 'tier' hai lần (lần 1 trả 1, lần 2 trả 0), HDEL trường tạm,
    // kiểm HLEN và HSTRLEN trên bio.

    // TODO 2: Tạo hash labflow:legacy:audit_hash 5.000 trường; đọc 3 trường bằng HMGET
    // (không dùng HGETALL), duyệt đếm toàn bộ bằng HSCAN ... NOVALUES (Redis 7.4+),
    // và lấy mẫu 3 trường khác nhau (HRANDFIELD +3) vs 4 trường có lặp (HRANDFIELD -4 WITHVALUES).

    // TODO 3: Lưu cấu hình phòng labflow:room:A101:cfg với autoApprove='0', maxSeats='30',
    // note='' (chuỗi rỗng); KHÔNG HSET trường missingNote.
    // Dùng parseRoomConfig(raw) và gọi HEXISTS trên cả 'note' lẫn 'missingNote' để chứng minh:
    //   autoApprove === false, maxSeats === 30, note === '' (HEXISTS=1) và missingNote === null (HEXISTS=0).

    console.log('TODO: complete Tasks 1.1–1.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-encoding-bucketing-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 2: 02-encoding-bucketing-buggy.mjs
// Tái hiện 3 bẫy bộ nhớ &amp; mã hoá Hash ở Bài 5.2:
//   (1) 50.000 cảm biến IoT lưu thành 50.000 khoá cấp cao nhất (trả chi phí khoá 50.000 lần)
//   (2) Vượt 1 trong 2 ngưỡng (128 trường HOẶC 64 byte) lật listpack -&gt; hashtable vĩnh viễn (một chiều)
//   (3) Nhìn số trường (--bigkeys) nhầm thủ phạm so với bộ nhớ thật (MEMORY USAGE SAMPLES 0 / --memkeys)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function extractMetric(infoText, field) {
  const line = infoText.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith(&#96;&#36;{field}:&#96;));
  return line ? line.split(':')[1].trim() : 'N/A';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: 50,000 flat top-level string keys ===');
    const N = 50_000;
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; N; i++) {
      pipe.set(&#96;labflow:iot:&#36;{i}&#96;, &#96;t:24.&#36;{i % 10}|ok&#96;);
    }
    await pipe.exec();
    const infoFlat = await redis.info('memory');
    console.log(&#96;DBSIZE: &#36;{await redis.dbsize()}&#96;);
    console.log(&#96;used_memory_human: &#36;{extractMetric(infoFlat, 'used_memory_human')}&#96;);
    console.log(&#96;used_memory_bytes: &#36;{extractMetric(infoFlat, 'used_memory')}&#96;);

    console.log('&#92;n=== Bug 2: Two silent thresholds &amp; one-way promotion to hashtable ===');
    await redis.flushdb();
    const [, maxEntriesStr] = await redis.config('GET', 'hash-max-listpack-entries');
    const maxEntries = Number(maxEntriesStr);
    // Ngưỡng 1: vượt quá hash-max-listpack-entries (mặc định 512 -&gt; nạp 513 trường)
    const entriesArgs = [];
    for (let i = 0; i &lt; maxEntries + 1; i++) entriesArgs.push(&#96;s:&#36;{i}&#96;, &#96;&#36;{i}&#96;);
    await redis.hset('labflow:bucket:over_entries', ...entriesArgs);
    // Ngưỡng 2: chỉ 1 trường nhưng giá trị dài 80 byte (&gt; 64 byte)
    await redis.hset('labflow:bucket:over_value', 'url', 'x'.repeat(80));

    const enc1 = await redis.object('ENCODING', 'labflow:bucket:over_entries');
    const mem1 = await redis.memory('USAGE', 'labflow:bucket:over_entries', 'SAMPLES', 0);
    const enc2 = await redis.object('ENCODING', 'labflow:bucket:over_value');
    const mem2 = await redis.memory('USAGE', 'labflow:bucket:over_value', 'SAMPLES', 0);
    console.log(&#96;over_entries (&#36;{maxEntries + 1} fields, limit=&#36;{maxEntries}): encoding=&#36;{enc1}, memory=&#36;{mem1} bytes&#96;);
    console.log(&#96;over_value   (1 field, 80B, limit=64): encoding=&#36;{enc2}, memory=&#36;{mem2} bytes&#96;);

    // Thử xoá bớt về chỉ còn 9 trường — hashtable KHÔNG BAO GIỜ tự quay về listpack!
    const delFields = [];
    for (let i = 9; i &lt; maxEntries + 1; i++) delFields.push(&#96;s:&#36;{i}&#96;);
    await redis.hdel('labflow:bucket:over_entries', ...delFields);
    const encAfterDel = await redis.object('ENCODING', 'labflow:bucket:over_entries');
    console.log(&#96;After HDEL down to &#36;{await redis.hlen('labflow:bucket:over_entries')} fields: encoding=&#36;{encAfterDel} (STILL hashtable!)&#96;);

    console.log('&#92;n=== Bug 3: Field count (--bigkeys) vs real RAM (--memkeys / MEMORY USAGE) ===');
    const manySmall = [];
    for (let i = 0; i &lt; 500; i++) manySmall.push(&#96;c:&#36;{i}&#96;, String(i));
    await redis.hset('labflow:hash:many_tiny', ...manySmall);
    const fewHuge = [];
    for (let i = 0; i &lt; 10; i++) fewHuge.push(&#96;blob:&#36;{i}&#96;, 'A'.repeat(20_000));
    await redis.hset('labflow:hash:few_huge', ...fewHuge);

    console.log(&#96;many_tiny: HLEN=&#36;{await redis.hlen('labflow:hash:many_tiny')}, MEMORY=&#36;{await redis.memory('USAGE', 'labflow:hash:many_tiny', 'SAMPLES', 0)} bytes&#96;);
    console.log(&#96;few_huge : HLEN=&#36;{await redis.hlen('labflow:hash:few_huge')}, MEMORY=&#36;{await redis.memory('USAGE', 'labflow:hash:few_huge', 'SAMPLES', 0)} bytes&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 02-encoding-bucketing-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 2: 02-encoding-bucketing-fixed.mjs
// Hoàn thành TODO 1–4 để cắt mạnh RAM cho 50.000 cảm biến IoT bằng mẹo chia gáo (bucketing)
// và kiểm toán bộ nhớ bằng MEMORY USAGE SAMPLES 0 + MEMORY DOCTOR.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const BUCKET_SIZE = 100; // TODO: giữ luôn &lt; hash-max-listpack-entries (cả 128 lẫn mặc định 512)

function bucketKey(id) {
  // TODO 2: trả về &#96;labflow:iot:b:&#36;{Math.floor(id / BUCKET_SIZE)}&#96;
  return &#96;labflow:iot:&#36;{id}&#96;;
}

function bucketField(id) {
  // TODO 2: trả về String(id % BUCKET_SIZE)
  return 'v';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Đọc ngưỡng hiện tại bằng CONFIG GET hash-max-listpack-entries và hash-max-listpack-value.

    // TODO 2: Nạp 50.000 cảm biến (giá trị &#96;t:24.&#36;{i % 10}|ok&#96;) bằng hai cách:
    //   (a) 50.000 khoá SET phẳng &#96;labflow:iot:&#36;{i}&#96;
    //   (b) chia gáo 100 cảm biến/hash dùng bucketKey(i) / bucketField(i)
    // Đo used_memory, DBSIZE, OBJECT ENCODING labflow:iot:b:0 và tính tỉ lệ tiết kiệm RAM (x lần).
    // Đọc thử 1 cảm biến (id = 42317) để xác nhận tra cứu ngược trả về "t:24.7|ok".

    // TODO 3: Trước hết tạo hash bị lật sang hashtable:
    //   HSET labflow:bucket:promoted s:1 ok s:2 ok s:bad &lt;chuỗi 100 byte, vd 'x'.repeat(100)&gt;
    // Đo OBJECT ENCODING và MEMORY USAGE SAMPLES 0 trước khi sửa; sau đó lọc các trường gọn
    // (Buffer.byteLength(v) &lt;= 64), ghi sang khoá tạm &#96;labflow:bucket:promoted:rebuild&#96; rồi RENAME đè khoá cũ,
    // và đo lại để xác nhận đã quay về listpack (còn 2 trường sạch).

    // TODO 4: Tạo thêm hai hash mẫu để đối chiếu HLEN với RAM thật:
    //   - labflow:hash:many_tiny: 500 trường (c:0..c:499, giá trị '0'..'499')
    //   - labflow:hash:few_huge : 10 trường (blob:0..blob:9, mỗi giá trị 'A'.repeat(20_000))
    // Xếp hạng ['labflow:iot:b:0', 'labflow:hash:many_tiny', 'labflow:hash:few_huge'] theo
    // MEMORY USAGE ... SAMPLES 0 (giống --memkeys -&gt; few_huge đứng #1), rồi gọi MEMORY DOCTOR
    // và đọc used_memory_overhead + mem_fragmentation_ratio từ INFO memory.

    console.log('TODO: complete Tasks 2.1–2.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 03-modeling-objects.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 3: 03-modeling-objects.mjs
// Luyện Bài 5.3: đo 3 cách lưu cùng một đối tượng (JSON / Hash / khoá rời),
// áp 3 câu hỏi quyết định, làm phẳng đối tượng lồng nhau và chuẩn hoá tên khoá.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// Dữ liệu mẫu Step 1 (6 trường -&gt; JSON ~111 byte):
const PROFILE = {
  id: '1042',
  name: 'Cuong',
  email: 'c@example.com',
  plan: 'pro',
  bio: 'Backend student at FPTU',
  logins: '37',
};

// 5 thực thể thật của LabFlow và kết quả mong đợi cho Step 2:
// Các trường của workload: { partialRead, partialWrite, perFieldTtl, deepNested, isArray, redisVersion }
const CASES = [
  { name: 'User session (token expires separately, Redis 7.4)', input: { partialRead: true, partialWrite: true, perFieldTtl: true, deepNested: false, isArray: false, redisVersion: 7.4 }, expected: 'hash_with_hexpire' },
  { name: 'User session on legacy Redis 7.0', input: { partialRead: true, partialWrite: true, perFieldTtl: true, deepNested: false, isArray: false, redisVersion: 7.0 }, expected: 'split_keys' },
  { name: 'Immutable 3-level nested syllabus cache (whole GET)', input: { partialRead: false, partialWrite: false, perFieldTtl: false, deepNested: true, isArray: false, redisVersion: 7.4 }, expected: 'json_string' },
  { name: 'Lab room status (worker updates temp, admin updates status)', input: { partialRead: true, partialWrite: true, perFieldTtl: false, deepNested: false, isArray: false, redisVersion: 7.4 }, expected: 'hash' },
  { name: 'Room equipment tag list', input: { partialRead: false, partialWrite: true, perFieldTtl: false, deepNested: false, isArray: true, redisVersion: 7.4 }, expected: 'separate_set_or_list' },
];

// Dữ liệu phòng A101 cho Step 3:
const ROOM_SPECS = { cpu: 'i7-13700', ramGb: 32, gpu: 'RTX4060' };
const ROOM_TAGS = ['iot', 'soldering', 'oscilloscope'];

function chooseObjectModel(workload) {
  // TODO 2: Cài đặt bảng quyết định dùng 6 trường của workload:
  //   { partialRead, partialWrite, perFieldTtl, deepNested, isArray, redisVersion }
  //   - Nếu isArray: 'separate_set_or_list'
  //   - Nếu perFieldTtl: redisVersion &gt;= 7.4 -&gt; 'hash_with_hexpire', ngược lại -&gt; 'split_keys'
  //   - Nếu deepNested &amp;&amp; !partialWrite: 'json_string'
  //   - Nếu partialWrite || partialRead: 'hash'
  //   - Mặc định (đọc nguyên khối, ghi nguyên khối): 'json_string'
  return 'TODO';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Lưu PROFILE theo 3 cách:
    //   A) JSON string: labflow:u:json:1042 (JSON.stringify(PROFILE))
    //   B) Hash:        labflow:u:hash:1042
    //   C) Split keys:  labflow:u:split:1042:{id,name,email,plan,bio,logins}
    // Đo OBJECT ENCODING và tổng MEMORY USAGE ... SAMPLES 0 của từng cách.
    // Sau đó HSET bio thành 'B'.repeat(90) trên bản Hash để thấy nó lật sang hashtable.

    // TODO 2: Chạy chooseObjectModel(c.input) trên cả 5 ca trong CASES,
    // so sánh với c.expected và in allMatched=true.

    // TODO 3: Trên labflow:room:A101, lưu name='IoT Lab A101' cùng ROOM_SPECS theo hai cách:
    //   Cách 1: tên trường dấu chấm (specs.cpu, specs.ramGb, specs.gpu) -&gt; cập nhật nguyên tử
    //           specs.ramGb từ '32' lên '64', quét tên trường bằng HSCAN MATCH "specs.*" NOVALUES và đọc HMGET.
    //   Cách 2: trường specs_json lưu JSON.stringify(ROOM_SPECS) (giữ nguyên ramGb=32 để đối chiếu).
    //   Và lưu mảng ROOM_TAGS vào Set riêng labflow:room:A101:tags (kiểm SISMEMBER 'iot' và SCARD).

    // TODO 4: Tạo bộ khoá theo chuẩn type:id:aspect + di trú v2 + khoá tạm:
    //   - Hash labflow:user:1042 (name='Cuong')
    //   - Hash labflow:user:1042:prefs (theme='dark')
    //   - Set  labflow:user:1042:roles ('student', 'lab_monitor')
    //   - Hash labflow:user:v2:1042 (fullName='Thai Cuong', schema='2')
    //   - String tmp:export:99 ('in-progress', EX 300)
    // Quét bằng SCAN 0 MATCH "labflow:user:1042*" và kiểm EXISTS v2 + TTL tmp:export:99.

    console.log('TODO: complete Tasks 3.1–3.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-hexpire-field-ttl-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 4: 04-hexpire-field-ttl-buggy.mjs
// Tái hiện 3 lỗi hay gặp nhất với HEXPIRE (Redis 7.4+, Bài 5.4):
//   (1) Quên mệnh đề bắt buộc FIELDS &lt;numfields&gt;
//   (2) Dùng HEXPIRE -1 (lỗi cú pháp) hoặc HEXPIRE 0 để "gỡ TTL" -&gt; XOÁ NGAY trường (mã trả về 2!)
//   (3) Gộp mã trả về HTTL -1 (tồn tại, sống mãi) và -2 (không có trường) làm một
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const key = 'labflow:sess:buggy';
    await redis.hset(key, 'user', '1042', 'token', 'tok_abc', 'csrf', 'csrf_xyz');
    await redis.hexpire(key, 600, 'FIELDS', 1, 'token');

    console.log('=== Bug 1: Missing mandatory FIELDS clause ===');
    try {
      await redis.call('HEXPIRE', key, 300, 'csrf');
    } catch (err) {
      console.log(&#96;HEXPIRE without FIELDS threw: &#36;{err.message}&#96;);
    }

    console.log('&#92;n=== Bug 2: Trying -1 or 0 to "disable TTL" instead of HPERSIST ===');
    try {
      await redis.hexpire(key, -1, 'FIELDS', 1, 'token');
    } catch (err) {
      console.log(&#96;HEXPIRE -1 threw: &#36;{err.message}&#96;);
    }
    const delCode = await redis.hexpire(key, 0, 'FIELDS', 1, 'token');
    const stillThere = await redis.hexists(key, 'token');
    console.log(&#96;HEXPIRE 0 returned: [&#36;{delCode.join(', ')}] (2 = deleted immediately!)&#96;);
    console.log(&#96;HEXISTS token after HEXPIRE 0: &#36;{stillThere} (LOST!)&#96;);

    console.log('&#92;n=== Bug 3: Conflating HTTL -1 (no TTL) and -2 (missing field) ===');
    const ttls = await redis.httl(key, 'FIELDS', 2, 'user', 'nosuch');
    console.log(&#96;HTTL [user, nosuch] = [&#36;{ttls.join(', ')}]&#96;);
    for (const [name, val] of [['user', ttls[0]], ['nosuch', ttls[1]]]) {
      // Lỗi: coi mọi số &lt; 0 là "thiếu trường"
      const status = val &lt; 0 ? 'MISSING_OR_EXPIRED' : &#96;expires in &#36;{val}s&#96;;
      console.log(&#96;  buggy check(&#36;{name}) =&gt; &#36;{status}&#96;);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 04-hexpire-field-ttl-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 4: 04-hexpire-field-ttl-fixed.mjs
// Hoàn thành TODO 1–4 để làm chủ HEXPIRE (Redis 7.4+): kiểm phiên bản, đọc đủ 5 mã trả về,
// đón sự kiện hexpired khi trường cuối biến mất, và áp dụng 3 khuôn thực tế.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function assertRedisSupportsHexpire(redis) {
  // TODO 1: Đọc INFO server, tách dòng redis_version (major.minor),
  // ném lỗi ngay khi khởi động nếu &lt; 7.4 để tránh lỗi fail-open lúc chạy thật.
  return '0.0.0';
}

function classifyHttl(code) {
  // TODO 2: Tách rõ -2 ('missing'), -1 ('persistent'), &gt;= 0 ('expiring')
  return 'unknown';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Gọi assertRedisSupportsHexpire(redis)

    // TODO 2: Trên labflow:sess:s1 (user, token, csrf, temp):
    //   - HEXPIRE token 1800s, csrf 600s -&gt; kiểm OBJECT ENCODING (listpackex)
    //   - Thử điều kiện (chỉ 1 cờ mỗi lệnh): HEXPIRE NX trên token (mã 0),
    //     HEXPIRE GT 3600s (mã 1), HEXPIRE GT 100s (mã 0), HEXPIRE GT trên user không TTL (mã 0)
    //   - Thử HEXPIRE trên trường không tồn tại (mã -2), khoá không tồn tại (mã -2) và khoá sai kiểu (WRONGTYPE)
    //   - Thử HEXPIRE 0 trên temp (mã 2 -&gt; xoá ngay, HEXISTS=0)
    //   - Dùng HPERSIST trên csrf (mã 1) rồi kiểm HTTL trả -1; phân loại đủ bằng classifyHttl().

    // TODO 3: Bật notify-keyspace-events KEAg, lắng nghe __keyevent@0__:* trên kết nối riêng,
    // đặt HPEXPIRE 200ms cho trường duy nhất của labflow:ephemeral, đợi 450ms -&gt;
    // xác nhận bắt được CẢ 'hexpired' (tên trường) LẪN 'del' (tên khoá) và EXISTS=0, TYPE=none.

    // TODO 4: Dựng 3 khuôn mới mở khoá bởi 7.4:
    //   (a) Bộ đệm chia gáo labflow:cache:b:0 có 2 mục với TTL độc lập (300s và 60s)
    //   (b) Gáo rate-limit tự dọn: HINCRBY + HEXPIRE 120 NX
    //   (c) Cờ tính năng có hạn tuyệt đối: HEXPIREAT + HEXPIRETIME.

    console.log('TODO: complete Tasks 4.1–4.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 05-hash-patterns-buggy.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 5: 05-hash-patterns-buggy.mjs
// Tái hiện 4 lỗi ẩn trong 4 khuôn Hash thực tế (Bài 5.5) trên LabFlow:
//   (1) Kho phiên thiếu chỉ mục ngược -&gt; không thu hồi được toàn bộ thiết bị khi đổi mật khẩu
//   (2) Giỏ mượn thiết bị dùng HINCRBY trừ quá tay -&gt; số lượng xuống âm (-4)!
//   (3) Hash thống kê theo ngày nhận chiều URL do người dùng sinh -&gt; phình quá 128 thành hashtable
//   (4) Bộ nạp cấu hình đọc raw.signupsOpen trực tiếp ("false" là truthy!) và hỏng khi Redis rỗng
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Session without reverse index cannot revokeAll ===');
    await redis.hset('labflow:sess:s-laptop', 'user', '1042', 'ip', '10.0.0.1');
    await redis.hset('labflow:sess:s-phone', 'user', '1042', 'ip', '10.0.0.2');
    const reverseIndexExists = await redis.exists('labflow:user:1042:sessions');
    console.log(&#96;Reverse index labflow:user:1042:sessions exists? &#36;{reverseIndexExists} (must SCAN whole DB to logout all!)&#96;);

    console.log('&#92;n=== Bug 2: Borrow cart HINCRBY goes negative ===');
    await redis.hincrby('labflow:cart:1042', 'kit:arduino', 2);
    await redis.hincrby('labflow:cart:1042', 'kit:oscilloscope', 1);
    await redis.hincrby('labflow:cart:1042', 'kit:oscilloscope', -5);
    console.log('Buggy cart state:', JSON.stringify(await redis.hgetall('labflow:cart:1042')));

    console.log('&#92;n=== Bug 3: Unbounded user-supplied dimension blows up daily stats hash ===');
    const statsKey = 'labflow:stats:2026-12-06';
    const pipe = redis.pipeline();
    pipe.hincrby(statsKey, 'bookings', 10);
    for (let i = 0; i &lt; 600; i++) {
      // Lỗi: ghép đường dẫn/query tuỳ ý của người dùng làm tên trường Hash (&gt; 512 trường!)
      pipe.hincrby(statsKey, &#96;path:/rooms?search=user_q_&#36;{i}&#96;, 1);
    }
    await pipe.exec();
    console.log(&#96;Daily stats HLEN=&#36;{await redis.hlen(statsKey)}, encoding=&#36;{await redis.object('ENCODING', statsKey)} (exploded out of listpack!)&#96;);

    console.log('&#92;n=== Bug 4: Config hash reads "false" as truthy &amp; fails on empty Redis ===');
    await redis.hset('labflow:config:app', 'signupsOpen', 'false', 'maxUploadMb', '25');
    const raw = await redis.hgetall('labflow:config:app');
    console.log(&#96;if (raw.signupsOpen) on "false" =&gt; &#36;{Boolean(raw.signupsOpen)} (WRONG: signups appear OPEN!)&#96;);
    await redis.del('labflow:config:app');
    const emptyRaw = await redis.hgetall('labflow:config:app');
    console.log(&#96;On empty Redis: Number(emptyRaw.maxUploadMb) =&gt; &#36;{Number(emptyRaw.maxUploadMb)} (NaN breaks upload guard!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 05-hash-patterns-fixed.mjs &lt;&lt;'EOF'
// Khung khởi đầu Nhiệm vụ 5: 05-hash-patterns-fixed.mjs
// Hoàn thành TODO 1–4 để dựng 4 khuôn Hash chuẩn production cho LabFlow (Bài 5.5).
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// Script Lua ngắn (chép nguyên dùng cho TODO 2; cơ chế Lua sẽ học kỹ ở Chương 7):
// Cộng/trừ nguyên tử bằng HINCRBY; nếu kết quả &lt;= 0 thì HDEL ngay và trả về 0.
const CART_ADJUST_LUA = &#96;
local q = redis.call('HINCRBY', KEYS[1], ARGV[1], tonumber(ARGV[2]))
if q &lt;= 0 then
  redis.call('HDEL', KEYS[1], ARGV[1])
  return 0
end
return q
&#96;;

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1 (Kho phiên thu hồi được):
    //   - createSession(userId, ip): MULTI HSET + EXPIRE 1800 + SADD user:&lt;id&gt;:sessions sid + EXPIRE 86400
    //     và đặt HEXPIRE 900s cho trường csrf bên trong phiên.
    //   - readSession(sid): MULTI HMGET (user, ip) + EXPIRE 1800 (hạn trượt - sliding expiry).
    //   - revokeAll(userId): SMEMBERS -&gt; DEL mọi khoá sess:&lt;sid&gt; + DEL chỉ mục ngược.

    // TODO 2 (Giỏ mượn thiết bị an toàn hai tab, không bao giờ xuống âm):
    //   - Chạy song song redis.eval(CART_ADJUST_LUA, 1, cartKey, ...) cho 2 kit khác nhau
    //     (kit:arduino +2, kit:oscilloscope +1) -&gt; cả 2 cùng sống.
    //   - Dùng tiếp CART_ADJUST_LUA ở trên (chép nguyên, học kỹ Lua ở Chương 7) để trừ -5 khỏi
    //     kit:oscilloscope (đang là 1) -&gt; trả về 0 và tự HDEL thay vì thành -4; đặt EXPIRE 7 ngày (604800s).

    // TODO 3 (Hash bộ đếm phân tích theo ngày có trần):
    //   - Chỉ cho phép danh sách chiều cố định (bookings, checkins, type:iot, type:ai, deposit_vnd).
    //   - Dùng HINCRBY / HINCRBYFLOAT + EXPIRE ... NX 90 ngày; từ chối chiều lạ path:*;
    //     xác nhận OBJECT ENCODING là listpack và HGETALL an toàn.

    // TODO 4 (Cấu hình nạp nóng không cần deploy):
    //   - loadConfig(): mặc định nằm trong mã (maxUploadMb: 25, signupsOpen: false),
    //     ép boolean bằng === '1', chạy tốt kể cả khi Redis rỗng.
    //   - Bật notify-keyspace-events Kh, lắng nghe __keyspace@0__:labflow:config:app trên kết nối riêng
    //     redis.duplicate() -&gt; khi HSET đổi cấu hình, bộ nhớ đệm tự cập nhật;
    //     kèm hàm nạp lại định kỳ (fallback) xử lý trường hợp lỡ sự kiện Pub/Sub.

    console.log('TODO: complete Tasks 5.1–5.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF

cat &gt; 06-incident-pr-audit.mjs &lt;&lt;'EOF'
// Sự cố Nhiệm vụ 6 (2 giờ sáng): 06-incident-pr-audit.mjs
// Một đồng đội vừa mở PR cho dịch vụ "Cấu hình &amp; cờ thiết bị LabFlow".
// Test đơn vị nhỏ đều xanh, nhưng lên staging lộ ra 4 lỗi âm thầm thuộc Chương 5.
// Hãy chạy tệp này để xem 4 kiểm chứng đỏ, chẩn đoán bằng Redis, rồi sửa cho xanh cả 4!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function runStagingPR(redis) {
  // --- Nhóm A (Bài 5.1): đọc cờ bảo trì từ Hash ---
  await redis.hset('labflow:pr:cfg', 'maintenanceMode', 'false');
  const rawCfg = await redis.hgetall('labflow:pr:cfg');
  const maintenanceOn = Boolean(rawCfg.maintenanceMode); // LỖI 1

  // --- Nhóm B (Bài 5.2): chia gáo 128 mục + lưu ghi chú 90 ký tự ---
  const BUCKET = 128; // LỖI 2a: sát ngưỡng, lố 1 mục hoặc giá trị &gt; 64B là lật hashtable
  const bKey = &#96;labflow:pr:dev:b:&#36;{Math.floor(10 / BUCKET)}&#96;;
  await redis.hset(bKey, '10', 'note:' + 'z'.repeat(85)); // LỖI 2b: &gt; 64 byte
  const bEnc = await redis.object('ENCODING', bKey);

  // --- Nhóm C (Bài 5.4): gỡ TTL bằng HEXPIRE 0 (nghĩ 0 = không giới hạn) và gộp HTTL -1/-2 ---
  const sessKey = 'labflow:pr:sess:99';
  await redis.hset(sessKey, 'user', '1042', 'pin', '9999');
  await redis.hexpire(sessKey, 600, 'FIELDS', 1, 'pin');
  await redis.hexpire(sessKey, 0, 'FIELDS', 1, 'pin'); // LỖI 3a: 0 giây XOÁ NGAY trường (mã 2)!
  const pinExists = await redis.hexists(sessKey, 'pin');
  const [userTtl] = await redis.httl(sessKey, 'FIELDS', 1, 'user');
  const userState = userTtl &lt; 0 ? 'missing' : 'active'; // LỖI 3b: -1 là sống mãi, không phải missing!

  // --- Nhóm D (Bài 5.5): hash thống kê nhận chiều tuỳ ý (&gt; 512 trường) + phiên không có chỉ mục ngược ---
  const statsKey = 'labflow:pr:stats:2026-12-06';
  const pipe = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) pipe.hincrby(statsKey, &#96;ref:https://site.test/p/&#36;{i}&#96;, 1); // LỖI 4a
  await pipe.exec();
  const statsEnc = await redis.object('ENCODING', statsKey);
  const reverseIdxTtl = await redis.ttl('labflow:pr:user:1042:sessions'); // LỖI 4b: chưa tạo &amp; chưa đặt TTL

  return { maintenanceOn, bEnc, pinExists, userState, statsEnc, reverseIdxTtl };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const res = await runStagingPR(redis);
    const checks = [
      ['Check 1 (5.1 boolean string)', res.maintenanceOn === false, &#96;maintenanceOn=&#36;{res.maintenanceOn}&#96;],
      ['Check 2 (5.2 bucket listpack)', res.bEnc === 'listpack', &#96;encoding=&#36;{res.bEnc}&#96;],
      ['Check 3 (5.4 HPERSIST &amp; HTTL)', res.pinExists === 1 &amp;&amp; res.userState === 'persistent', &#96;pinExists=&#36;{res.pinExists}, userState=&#36;{res.userState}&#96;],
      ['Check 4 (5.5 bounded stats + rev index TTL)', res.statsEnc === 'listpack' &amp;&amp; res.reverseIdxTtl &gt; 0, &#96;statsEnc=&#36;{res.statsEnc}, reverseIdxTtl=&#36;{res.reverseIdxTtl}&#96;],
    ];
    let passed = 0;
    for (const [label, ok, detail] of checks) {
      if (ok) passed++;
      console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label} -&gt; &#36;{detail}&#96;);
    }
    console.log(&#96;Audit result: &#36;{passed}/&#36;{checks.length} passed&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});
EOF</code></pre>



<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Lõi Hash &amp; an toàn</span><span class="lz-d">Diệt lost update JSON, thay <code>HGETALL</code> bằng <code>HMGET</code>/<code>HSCAN NOVALUES</code>, ép kiểu tập trung.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Mã hoá &amp; chia gáo</span><span class="lz-d">Cắt ~2,8&times; RAM 50k cảm biến bằng <code>listpack</code>, dựng lại <code>hashtable</code>, soi <code>MEMORY USAGE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Mô hình hoá đối tượng</span><span class="lz-d">Đo JSON/Hash/khoá rời, áp 3 câu hỏi, làm phẳng trường lồng, chuẩn hoá tên khoá.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">HEXPIRE (7.4+)</span><span class="lz-d">Chốt phiên bản, nắm 5 mã trả về &amp; <code>HPERSIST</code>, đón <code>hexpired</code>+<code>del</code>, dựng 3 khuôn mới.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">4 khuôn thực tế</span><span class="lz-d">Dựng phiên thu hồi được, giỏ không âm, thống kê có trần allowlist, cấu hình nạp nóng.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Kiểm toán PR 2h sáng</span><span class="lz-d">Soi PR staging không chú thích, chứng minh 4 lỗi Chương 5 trên Redis và vá đạt <code>4/4 passed</code>.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Diệt lỗi lost update của JSON, thay <code>HGETALL</code> và ép kiểu chuỗi Hash tập trung</h4>
<p><strong>Vì sao làm bước này:</strong> Hash là kiểu dữ liệu lõi duy nhất của Redis cho phép hai yêu cầu song song cập nhật hai trường khác nhau của cùng một đối tượng mà không đè mất công nhau (<a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Bài 5.1</a>). Ngược lại, gọi <code>HGETALL</code> trên một hash không chặn trần sẽ làm đứng vòng sự kiện đơn luồng (<a href="/courses/redis/learn?lessonSlug=rd-1-1-mot-luong">Bài 1.1</a>), và quên rằng mọi giá trị Hash đều là chuỗi sẽ khiến câu lệnh <code>if ("false")</code> chạy vào nhánh đúng một cách âm thầm.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>01-hash-basics-buggy.mjs</code> để tận mắt thấy ba lỗi thật: hai lượt ghi JSON song song làm mất lượt check-in (<code>10</code> thay vì <code>11</code>); <code>HGETALL</code> trên 150.000 trường tốn ~101 ms so với ~0,37 ms của <code>HMGET</code>; còn <code>"false"</code> thành truthy trong khi <code>HINCRBY</code> ném lỗi khi gặp chuỗi không phải số nguyên.</li>
  <li>Lưu khung <code>01-hash-basics-fixed.mjs</code> và điền <code>TODO 1–4</code>: chuyển <code>labflow:user:1042</code> sang cập nhật nguyên tử bằng <code>HSET</code>/<code>HINCRBY</code>/<code>HSETNX</code>/<code>HDEL</code>/<code>HLEN</code>/<code>HSTRLEN</code>; thay <code>HGETALL</code> trên 5.000 trường bằng <code>HMGET</code>, <code>HSCAN ... COUNT 500 NOVALUES</code> (Redis 7.4+) và <code>HRANDFIELD</code> (số dương khác nhau so với số âm có lặp <code>WITHVALUES</code>); rồi viết <code>parseRoomConfig(raw)</code> dùng <code>=== '1'</code> và <code>HEXISTS</code> để tách biệt chuỗi rỗng <code>""</code> với trường chưa đặt.</li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 1: 01-hash-basics-buggy.mjs
// Tái hiện 3 lỗi kinh điển khi dùng JSON string và Hash ở LabFlow:
//   (1) Đọc-sửa-ghi trên chuỗi JSON gây mất lần ghi (lost update) khi 2 yêu cầu chạy song song
//   (2) HGETALL trên hash lớn 150.000 trường làm đứng máy chủ đơn luồng so với HMGET
//   (3) Quên mọi giá trị Hash là chuỗi: "false" là truthy trong JS, chuỗi rỗng "" vẫn HEXISTS=1,
//       và HINCRBY trên "false" ném lỗi ERR hash value is not an integer
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: JSON string read-modify-write lost update ===');
    const key = 'labflow:user:1042:json';
    await redis.set(key, JSON.stringify({ name: 'Cuong', bio: 'Initial bio', checkins: 10 }));

    // Hai tiến trình cùng đọc snapshot cũ trước khi một trong hai kịp ghi lại
    async function updateBio() {
      const user = JSON.parse(await redis.get(key));
      await new Promise((r) =&gt; setTimeout(r, 25)); // giả lập độ trễ mạng / xử lý
      user.bio = 'SWP391 Node.js team';
      await redis.set(key, JSON.stringify(user));
    }
    async function bumpCheckins() {
      const user = JSON.parse(await redis.get(key));
      await new Promise((r) =&gt; setTimeout(r, 10));
      user.checkins += 1;
      await redis.set(key, JSON.stringify(user));
    }
    await Promise.all([updateBio(), bumpCheckins()]);
    const after = JSON.parse(await redis.get(key));
    console.log(&#96;After concurrent JSON writes: bio="&#36;{after.bio}", checkins=&#36;{after.checkins} (expected 11!)&#96;);

    console.log('&#92;n=== Bug 2: HGETALL on a 150,000-field hash vs HMGET ===');
    const bigKey = 'labflow:legacy:audit_hash';
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; 150_000; i += 1000) {
      const args = [];
      for (let j = i; j &lt; i + 1000; j++) {
        args.push(&#96;f:&#36;{j}&#96;, &#96;val:&#36;{j}&#96;);
      }
      pipe.hset(bigKey, ...args);
    }
    await pipe.exec();
    console.log(&#96;HLEN &#36;{bigKey}: &#36;{await redis.hlen(bigKey)}&#96;);

    const t0 = performance.now();
    const allFields = await redis.hgetall(bigKey);
    const msAll = (performance.now() - t0).toFixed(2);

    const t1 = performance.now();
    const picked = await redis.hmget(bigKey, 'f:1', 'f:2', 'f:3');
    const msPick = (performance.now() - t1).toFixed(2);
    console.log(&#96;HGETALL returned &#36;{Object.keys(allFields).length} fields in &#36;{msAll} ms&#96;);
    console.log(&#96;HMGET (3 fields) returned [&#36;{picked.join(', ')}] in &#36;{msPick} ms&#96;);

    console.log('&#92;n=== Bug 3: Every Hash value is a string ===');
    const cfgKey = 'labflow:room:A101:cfg';
    await redis.hset(cfgKey, 'autoApprove', 'false', 'maxSeats', '30', 'note', '');
    const raw = await redis.hgetall(cfgKey);
    const buggyEnabled = Boolean(raw.autoApprove);
    const noteExists = await redis.hexists(cfgKey, 'note');
    console.log(&#96;raw.autoApprove = "&#36;{raw.autoApprove}" -&gt; if (raw.autoApprove) is &#36;{buggyEnabled} (WRONG!)&#96;);
    console.log(&#96;raw.note = "&#36;{raw.note}" (falsy in JS: &#36;{!raw.note}), yet HEXISTS = &#36;{noteExists}&#96;);
    try {
      await redis.hincrby(cfgKey, 'autoApprove', 1);
    } catch (err) {
      console.log(&#96;HINCRBY on "false" threw: &#36;{err.message}&#96;);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của bản lỗi (<code>node 01-hash-basics-buggy.mjs</code>)</strong> (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2 — máy bạn sẽ khác ở số mili giây):</p>
<div class="out">=== Bug 1: JSON string read-modify-write lost update ===
After concurrent JSON writes: bio="SWP391 Node.js team", checkins=10 (expected 11!)

=== Bug 2: HGETALL on a 150,000-field hash vs HMGET ===
HLEN labflow:legacy:audit_hash: 150000
HGETALL returned 150000 fields in 101.22 ms
HMGET (3 fields) returned [val:1, val:2, val:3] in 0.37 ms

=== Bug 3: Every Hash value is a string ===
raw.autoApprove = "false" -&gt; if (raw.autoApprove) is true (WRONG!)
raw.note = "" (falsy in JS: true), yet HEXISTS = 1
HINCRBY on "false" threw: ERR hash value is not an integer</div>
<p><strong>Khung khởi đầu (<code>01-hash-basics-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 1: 01-hash-basics-fixed.mjs
// Hoàn thành TODO 1–4 để sửa trọn 3 sự cố Bài 5.1 trên LabFlow.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function parseRoomConfig(raw) {
  // TODO 4: Ép kiểu tập trung ở MỘT chỗ:
  //   - autoApprove: raw.autoApprove === '1'
  //   - maxSeats: Number(raw.maxSeats ?? 20)
  //   - note: raw.note !== undefined ? raw.note : null (phân biệt chưa đặt vs chuỗi rỗng "")
  //   - missingNote: raw.missingNote !== undefined ? raw.missingNote : null (trường không tồn tại -&gt; null)
  // (Gọi HEXISTS trên cả 'note' lẫn 'missingNote' ở TODO 3 để so sánh.)
  return raw;
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Dùng Hash cho labflow:user:1042 (HSET khởi tạo name/bio/checkins),
    // chạy song song HSET bio và HINCRBY checkins 1 → chứng minh không mất lần ghi nào.
    // Thêm HSETNX cho trường 'tier' hai lần (lần 1 trả 1, lần 2 trả 0), HDEL trường tạm,
    // kiểm HLEN và HSTRLEN trên bio.

    // TODO 2: Tạo hash labflow:legacy:audit_hash 5.000 trường; đọc 3 trường bằng HMGET
    // (không dùng HGETALL), duyệt đếm toàn bộ bằng HSCAN ... NOVALUES (Redis 7.4+),
    // và lấy mẫu 3 trường khác nhau (HRANDFIELD +3) vs 4 trường có lặp (HRANDFIELD -4 WITHVALUES).

    // TODO 3: Lưu cấu hình phòng labflow:room:A101:cfg với autoApprove='0', maxSeats='30',
    // note='' (chuỗi rỗng); KHÔNG HSET trường missingNote.
    // Dùng parseRoomConfig(raw) và gọi HEXISTS trên cả 'note' lẫn 'missingNote' để chứng minh:
    //   autoApprove === false, maxSeats === 30, note === '' (HEXISTS=1) và missingNote === null (HEXISTS=0).

    console.log('TODO: complete Tasks 1.1–1.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi sửa (<code>node 01-hash-basics-fixed.mjs</code>)</strong> (số mili giây và số lô <code>HSCAN</code> trên máy bạn có thể khác):</p>
<div class="out">=== Fix 1: Per-field atomic HSET / HINCRBY / HSETNX (zero lost updates) ===
After concurrent Hash writes: bio="SWP391 Node.js team", checkins=11, tier=student, tempTag=null
HSETNX tier -&gt; first=1, second=0; HDEL tempTag=1; HLEN=4; HSTRLEN(bio)=19

=== Fix 2: HMGET + HSCAN NOVALUES (7.4+) + HRANDFIELD ===
HMGET (3 fields): [val:1, val:2500, val:4999] in 0.26 ms
HSCAN NOVALUES finished: totalFields=5000, batches=10
HRANDFIELD +3 distinct count=3 (requested 3)
HRANDFIELD -4 WITHVALUES flat array length=8 (4 pairs = 8 items)

=== Fix 3: Centralized typed parser &amp; empty string vs unset ===
Parsed config: autoApprove=false (boolean), maxSeats=30 (number)
Empty vs unset: note="" (HEXISTS=1), missingNote=null (HEXISTS=0)</div>
<p><strong>Đạt khi:</strong> Hai lượt ghi song song giữ nguyên cả <code>bio="SWP391 Node.js team"</code> lẫn <code>checkins=11</code>; <code>HSETNX</code> trả <code>1</code> rồi <code>0</code>; <code>HSCAN ... NOVALUES</code> đếm đủ <code>5000</code> trường; <code>HRANDFIELD +3</code> trả 3 trường khác nhau và <code>-4 WITHVALUES</code> trả mảng phẳng dài 8 phần tử; còn <code>parseRoomConfig</code> ra <code>autoApprove=false</code> (boolean), <code>maxSeats=30</code> (number), <code>note=""</code> (<code>HEXISTS=1</code>) và <code>missingNote=null</code> (<code>HEXISTS=0</code>).</p>

<h4>Nhiệm vụ 2 — Cắt RAM 50.000 cảm biến bằng chia gáo <code>listpack</code>, phục hồi <code>hashtable</code> và kiểm toán bằng <code>MEMORY USAGE SAMPLES 0</code></h4>
<p><strong>Vì sao làm bước này:</strong> Mỗi khoá cấp cao nhất của Redis tốn khoảng 90 byte sổ sách (một mục trong dict không gian khoá, một <code>robj</code>, phần đầu SDS và phần làm tròn cấp phát) trước khi tính dữ liệu (<a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Bài 5.2</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-3-cau-truc-du-lieu">Node.js 12.3</a>). Gom 100 cảm biến nhỏ vào một Hash giữ gọn từng gáo ở mã hoá <code>listpack</code> liền mạch và cắt mạnh RAM — miễn là bạn không vượt một trong hai ngưỡng (<code>hash-max-listpack-entries</code> mặc định <code>512</code> trên Redis 7.4/8.2 gốc hoặc <code>128</code> trên bản cấu hình chặt; và <code>hash-max-listpack-value = 64</code> byte), bởi vì việc chuyển sang <code>hashtable</code> là một chiều vĩnh viễn.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>02-encoding-bucketing-buggy.mjs</code>: thấy 50.000 khoá <code>SET</code> phẳng tốn ~4,8 MB (<code>4.79M</code> ở lần chạy mẫu); chứng kiến CẢ HAI ngưỡng lật sang <code>hashtable</code> (vượt <code>limit + 1</code> = 513 trường, hoặc chỉ 1 trường có giá trị 80 byte &gt; 64 byte); xác nhận <code>HDEL</code> xuống còn 9 trường vẫn kẹt ở <code>hashtable</code>; và thấy số trường (<code>HLEN=500</code> trên <code>many_tiny</code>) đánh lừa so với RAM thật (<code>few_huge</code> tốn RAM gấp ~40 lần <code>many_tiny</code> dù ít hơn 50 lần số trường).</li>
  <li>Lưu khung <code>02-encoding-bucketing-fixed.mjs</code> và hoàn thành <code>TODO 1–4</code>: đọc ngưỡng thật bằng <code>CONFIG GET</code>; cài <code>bucketKey(id)</code> và <code>bucketField(id)</code> với <code>BUCKET_SIZE = 100</code> (an toàn dưới cả 128 lẫn 512) rồi đo tỉ lệ tiết kiệm RAM thật; tạo <code>labflow:bucket:promoted</code> (<code>s:1='ok'</code>, <code>s:2='ok'</code>, <code>s:bad</code> 100 byte) rồi phục hồi về lại <code>listpack</code> bằng cách lọc trường gọn &le; 64 byte, ghi sang khoá tạm và <code>RENAME</code> nguyên tử; tạo thêm <code>labflow:hash:many_tiny</code> (500 trường) và <code>labflow:hash:few_huge</code> (10 &times; 20.000 B) trước khi xếp hạng theo <code>MEMORY USAGE ... SAMPLES 0</code> kèm đọc <code>INFO memory</code> và <code>MEMORY DOCTOR</code>.</li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 2: 02-encoding-bucketing-buggy.mjs
// Tái hiện 3 bẫy bộ nhớ &amp; mã hoá Hash ở Bài 5.2:
//   (1) 50.000 cảm biến IoT lưu thành 50.000 khoá cấp cao nhất (trả chi phí khoá 50.000 lần)
//   (2) Vượt 1 trong 2 ngưỡng (128 trường HOẶC 64 byte) lật listpack -&gt; hashtable vĩnh viễn (một chiều)
//   (3) Nhìn số trường (--bigkeys) nhầm thủ phạm so với bộ nhớ thật (MEMORY USAGE SAMPLES 0 / --memkeys)
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function extractMetric(infoText, field) {
  const line = infoText.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith(&#96;&#36;{field}:&#96;));
  return line ? line.split(':')[1].trim() : 'N/A';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: 50,000 flat top-level string keys ===');
    const N = 50_000;
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; N; i++) {
      pipe.set(&#96;labflow:iot:&#36;{i}&#96;, &#96;t:24.&#36;{i % 10}|ok&#96;);
    }
    await pipe.exec();
    const infoFlat = await redis.info('memory');
    console.log(&#96;DBSIZE: &#36;{await redis.dbsize()}&#96;);
    console.log(&#96;used_memory_human: &#36;{extractMetric(infoFlat, 'used_memory_human')}&#96;);
    console.log(&#96;used_memory_bytes: &#36;{extractMetric(infoFlat, 'used_memory')}&#96;);

    console.log('&#92;n=== Bug 2: Two silent thresholds &amp; one-way promotion to hashtable ===');
    await redis.flushdb();
    const [, maxEntriesStr] = await redis.config('GET', 'hash-max-listpack-entries');
    const maxEntries = Number(maxEntriesStr);
    // Ngưỡng 1: vượt quá hash-max-listpack-entries (mặc định 512 -&gt; nạp 513 trường)
    const entriesArgs = [];
    for (let i = 0; i &lt; maxEntries + 1; i++) entriesArgs.push(&#96;s:&#36;{i}&#96;, &#96;&#36;{i}&#96;);
    await redis.hset('labflow:bucket:over_entries', ...entriesArgs);
    // Ngưỡng 2: chỉ 1 trường nhưng giá trị dài 80 byte (&gt; 64 byte)
    await redis.hset('labflow:bucket:over_value', 'url', 'x'.repeat(80));

    const enc1 = await redis.object('ENCODING', 'labflow:bucket:over_entries');
    const mem1 = await redis.memory('USAGE', 'labflow:bucket:over_entries', 'SAMPLES', 0);
    const enc2 = await redis.object('ENCODING', 'labflow:bucket:over_value');
    const mem2 = await redis.memory('USAGE', 'labflow:bucket:over_value', 'SAMPLES', 0);
    console.log(&#96;over_entries (&#36;{maxEntries + 1} fields, limit=&#36;{maxEntries}): encoding=&#36;{enc1}, memory=&#36;{mem1} bytes&#96;);
    console.log(&#96;over_value   (1 field, 80B, limit=64): encoding=&#36;{enc2}, memory=&#36;{mem2} bytes&#96;);

    // Thử xoá bớt về chỉ còn 9 trường — hashtable KHÔNG BAO GIỜ tự quay về listpack!
    const delFields = [];
    for (let i = 9; i &lt; maxEntries + 1; i++) delFields.push(&#96;s:&#36;{i}&#96;);
    await redis.hdel('labflow:bucket:over_entries', ...delFields);
    const encAfterDel = await redis.object('ENCODING', 'labflow:bucket:over_entries');
    console.log(&#96;After HDEL down to &#36;{await redis.hlen('labflow:bucket:over_entries')} fields: encoding=&#36;{encAfterDel} (STILL hashtable!)&#96;);

    console.log('&#92;n=== Bug 3: Field count (--bigkeys) vs real RAM (--memkeys / MEMORY USAGE) ===');
    const manySmall = [];
    for (let i = 0; i &lt; 500; i++) manySmall.push(&#96;c:&#36;{i}&#96;, String(i));
    await redis.hset('labflow:hash:many_tiny', ...manySmall);
    const fewHuge = [];
    for (let i = 0; i &lt; 10; i++) fewHuge.push(&#96;blob:&#36;{i}&#96;, 'A'.repeat(20_000));
    await redis.hset('labflow:hash:few_huge', ...fewHuge);

    console.log(&#96;many_tiny: HLEN=&#36;{await redis.hlen('labflow:hash:many_tiny')}, MEMORY=&#36;{await redis.memory('USAGE', 'labflow:hash:many_tiny', 'SAMPLES', 0)} bytes&#96;);
    console.log(&#96;few_huge : HLEN=&#36;{await redis.hlen('labflow:hash:few_huge')}, MEMORY=&#36;{await redis.memory('USAGE', 'labflow:hash:few_huge', 'SAMPLES', 0)} bytes&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của bản lỗi (<code>node 02-encoding-bucketing-buggy.mjs</code>)</strong> (số byte cụ thể sẽ chênh nhẹ tuỳ hệ điều hành và bộ cấp phát RAM):</p>
<div class="out">=== Bug 1: 50,000 flat top-level string keys ===
DBSIZE: 50000
used_memory_human: 4.79M
used_memory_bytes: 5025200

=== Bug 2: Two silent thresholds &amp; one-way promotion to hashtable ===
over_entries (513 fields, limit=512): encoding=hashtable, memory=37024 bytes
over_value   (1 field, 80B, limit=64): encoding=hashtable, memory=272 bytes
After HDEL down to 9 fields: encoding=hashtable (STILL hashtable!)

=== Bug 3: Field count (--bigkeys) vs real RAM (--memkeys / MEMORY USAGE) ===
many_tiny: HLEN=500, MEMORY=5168 bytes
few_huge : HLEN=10, MEMORY=205496 bytes</div>
<p><strong>Khung khởi đầu (<code>02-encoding-bucketing-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 2: 02-encoding-bucketing-fixed.mjs
// Hoàn thành TODO 1–4 để cắt mạnh RAM cho 50.000 cảm biến IoT bằng mẹo chia gáo (bucketing)
// và kiểm toán bộ nhớ bằng MEMORY USAGE SAMPLES 0 + MEMORY DOCTOR.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const BUCKET_SIZE = 100; // TODO: giữ luôn &lt; hash-max-listpack-entries (cả 128 lẫn mặc định 512)

function bucketKey(id) {
  // TODO 2: trả về &#96;labflow:iot:b:&#36;{Math.floor(id / BUCKET_SIZE)}&#96;
  return &#96;labflow:iot:&#36;{id}&#96;;
}

function bucketField(id) {
  // TODO 2: trả về String(id % BUCKET_SIZE)
  return 'v';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Đọc ngưỡng hiện tại bằng CONFIG GET hash-max-listpack-entries và hash-max-listpack-value.

    // TODO 2: Nạp 50.000 cảm biến (giá trị &#96;t:24.&#36;{i % 10}|ok&#96;) bằng hai cách:
    //   (a) 50.000 khoá SET phẳng &#96;labflow:iot:&#36;{i}&#96;
    //   (b) chia gáo 100 cảm biến/hash dùng bucketKey(i) / bucketField(i)
    // Đo used_memory, DBSIZE, OBJECT ENCODING labflow:iot:b:0 và tính tỉ lệ tiết kiệm RAM (x lần).
    // Đọc thử 1 cảm biến (id = 42317) để xác nhận tra cứu ngược trả về "t:24.7|ok".

    // TODO 3: Trước hết tạo hash bị lật sang hashtable:
    //   HSET labflow:bucket:promoted s:1 ok s:2 ok s:bad &lt;chuỗi 100 byte, vd 'x'.repeat(100)&gt;
    // Đo OBJECT ENCODING và MEMORY USAGE SAMPLES 0 trước khi sửa; sau đó lọc các trường gọn
    // (Buffer.byteLength(v) &lt;= 64), ghi sang khoá tạm &#96;labflow:bucket:promoted:rebuild&#96; rồi RENAME đè khoá cũ,
    // và đo lại để xác nhận đã quay về listpack (còn 2 trường sạch).

    // TODO 4: Tạo thêm hai hash mẫu để đối chiếu HLEN với RAM thật:
    //   - labflow:hash:many_tiny: 500 trường (c:0..c:499, giá trị '0'..'499')
    //   - labflow:hash:few_huge : 10 trường (blob:0..blob:9, mỗi giá trị 'A'.repeat(20_000))
    // Xếp hạng ['labflow:iot:b:0', 'labflow:hash:many_tiny', 'labflow:hash:few_huge'] theo
    // MEMORY USAGE ... SAMPLES 0 (giống --memkeys -&gt; few_huge đứng #1), rồi gọi MEMORY DOCTOR
    // và đọc used_memory_overhead + mem_fragmentation_ratio từ INFO memory.

    console.log('TODO: complete Tasks 2.1–2.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi sửa (<code>node 02-encoding-bucketing-fixed.mjs</code>)</strong> (số byte, tỉ lệ phân mảnh và câu trả lời của <code>MEMORY DOCTOR</code> thay đổi theo máy và tổng RAM dùng — lưu ý <code>MEMORY DOCTOR</code> bỏ qua kiểm tra sâu khi máy mới dùng vài MB):</p>
<div class="out">=== Step 1: Inspect default listpack thresholds ===
hash-max-listpack-entries=512, hash-max-listpack-value=64

=== Step 2: 50,000 sensors — flat SET vs 100-per-hash bucketing ===
Flat SET   : DBSIZE=50000, used_memory=4.81M (5048720 bytes)
Bucket Hash: DBSIZE=500, used_memory=1.72M (1802112 bytes), encoding=listpack, bucket0=1584 bytes
Memory savings ratio: 2.80x less RAM
Lookup sensor 42317 -&gt; key=labflow:iot:b:423, field=17, value="t:24.7|ok"

=== Step 3: Recover a promoted hashtable back to listpack ===
Before rebuild: encoding=hashtable, memory=400 bytes
After rebuild : encoding=listpack, memory=80 bytes (kept 2 clean fields)

=== Step 4: Rank culprits by MEMORY USAGE SAMPLES 0 + MEMORY DOCTOR ===
  labflow:hash:few_huge     HLEN=  10  MEMORY=205496 bytes
  labflow:hash:many_tiny    HLEN= 500  MEMORY=5168 bytes
  labflow:iot:b:0           HLEN= 100  MEMORY=1584 bytes
Top RAM culprit (what --memkeys finds): labflow:hash:few_huge
INFO memory: used_memory_overhead=915864 bytes, mem_fragmentation_ratio=12.18
MEMORY DOCTOR: Hi Sam, this instance is empty or is using very little memory, my issues detector can't be used in these conditions. Please, leave for your mission on Earth and fill it with some data. The new Sam and I will be back to our programming as soon as I finished rebooting.</div>
<p><strong>Đạt khi:</strong> <code>DBSIZE</code> giảm từ <code>50000</code> xuống <code>500</code>, <code>encoding=listpack</code> và tiết kiệm ít nhất <code>2.0x</code> RAM; tra ngược cảm biến <code>42317</code> từ <code>labflow:iot:b:423</code> trường <code>17</code> ra đúng <code>"t:24.7|ok"</code>; dựng lại <code>labflow:bucket:promoted</code> trở về <code>encoding=listpack</code>; và <code>MEMORY USAGE SAMPLES 0</code> xếp <code>labflow:hash:few_huge</code> đứng đầu. <em>Chỉ so tỉ lệ &ge; 2,0&times;, tên mã hoá và thứ hạng #1 — không so từng byte tuyệt đối (như 1.584 B hay 4.81M) vì Docker <code>redis:7.4-alpine</code> và Redis 8.2.2 trên macOS có khác biệt bộ cấp phát.</em></p>

<h4>Nhiệm vụ 3 — Đo ba mô hình đối tượng, áp ba câu hỏi quyết định, làm phẳng dữ liệu lồng và chuẩn hoá tên khoá</h4>
<p><strong>Vì sao làm bước này:</strong> "Lưu một người dùng vào Redis" có ba cách gốc (chuỗi JSON, Hash, khoá rời) cộng thêm module ngoài (RedisJSON — thường không có trên dịch vụ có quản lý). Đo trên dữ liệu thật của bạn và trả lời ba câu hỏi — đọc nguyên hay một phần, có ghi từng phần không, và các phần có TTL khác nhau không — giúp chọn trúng ngay từ đầu (<a href="/courses/redis/learn?lessonSlug=rd-5-3-mo-hinh-doi-tuong">Bài 5.3</a>). Còn lược đồ tên khoá ngăn bằng dấu hai chấm (<a href="/courses/redis/learn?lessonSlug=rd-2-1-dat-ten-khoa">Bài 2.1</a>) giúp <code>SCAN MATCH</code>, di trú không gián đoạn bằng tiền tố <code>v2:</code> và dọn <code>tmp:</code> lúc 2 giờ sáng chạy trơn tru.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu <code>03-modeling-objects.mjs</code> và hoàn thành <code>TODO 1–4</code>:
    <ul>
      <li><code>TODO 1</code>: Lưu đối tượng mẫu <code>PROFILE</code> gồm 6 trường (<code>id</code>, <code>name</code>, <code>email</code>, <code>plan</code>, <code>bio</code>, <code>logins</code>; JSON ~111 byte) theo 3 cách: chuỗi JSON (<code>labflow:u:json:1042</code>), Hash (<code>labflow:u:hash:1042</code>) và 6 khoá rời (<code>labflow:u:split:1042:*</code>), in <code>OBJECT ENCODING</code> và tổng <code>MEMORY USAGE SAMPLES 0</code>. Sau đó cập nhật <code>bio</code> thành 90 byte (<code>'B'.repeat(90)</code>) trên bản Hash để chứng kiến cú lật <code>listpack</code> &rarr; <code>hashtable</code>.</li>
      <li><code>TODO 2</code>: Viết hàm <code>chooseObjectModel(workload)</code> dùng đủ 6 trường <code>{ partialRead, partialWrite, perFieldTtl, deepNested, isArray, redisVersion }</code> và kiểm chứng trên cả 5 thực thể thật của LabFlow trong mảng <code>CASES</code> (<code>allMatched=true</code>).</li>
      <li><code>TODO 3</code>: Lưu <code>ROOM_SPECS</code> (<code>cpu: 'i7-13700'</code>, <code>ramGb: 32</code>, <code>gpu: 'RTX4060'</code>) trên <code>labflow:room:A101</code> theo cả hai cách: tên trường dấu chấm (<code>specs.cpu</code>, <code>specs.ramGb</code>, <code>specs.gpu</code> — rồi nâng nguyên tử <code>specs.ramGb</code> từ <code>32</code> lên <code>64</code> và quét bằng <code>HSCAN ... MATCH "specs.*" NOVALUES</code>) so với trường chuỗi JSON (<code>specs_json</code> giữ nguyên <code>32</code>), đồng thời tách mảng <code>ROOM_TAGS</code> (<code>iot</code>, <code>soldering</code>, <code>oscilloscope</code>) sang Set riêng <code>labflow:room:A101:tags</code> (tuyệt đối không dùng <code>tags.0</code>, <code>tags.1</code>).</li>
      <li><code>TODO 4</code>: Ghi các khoá theo chuẩn <code>type:id:aspect</code> (<code>labflow:user:1042</code>, <code>labflow:user:1042:prefs</code>, <code>labflow:user:1042:roles</code>), thêm khoá di trú <code>labflow:user:v2:1042</code> và khoá tạm <code>tmp:export:99</code> có TTL 300s, rồi chứng minh quét gọn bằng <code>SCAN 0 MATCH "labflow:user:1042*"</code>.</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 3: 03-modeling-objects.mjs
// Luyện Bài 5.3: đo 3 cách lưu cùng một đối tượng (JSON / Hash / khoá rời),
// áp 3 câu hỏi quyết định, làm phẳng đối tượng lồng nhau và chuẩn hoá tên khoá.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// Dữ liệu mẫu Step 1 (6 trường -&gt; JSON ~111 byte):
const PROFILE = {
  id: '1042',
  name: 'Cuong',
  email: 'c@example.com',
  plan: 'pro',
  bio: 'Backend student at FPTU',
  logins: '37',
};

// 5 thực thể thật của LabFlow và kết quả mong đợi cho Step 2:
// Các trường của workload: { partialRead, partialWrite, perFieldTtl, deepNested, isArray, redisVersion }
const CASES = [
  { name: 'User session (token expires separately, Redis 7.4)', input: { partialRead: true, partialWrite: true, perFieldTtl: true, deepNested: false, isArray: false, redisVersion: 7.4 }, expected: 'hash_with_hexpire' },
  { name: 'User session on legacy Redis 7.0', input: { partialRead: true, partialWrite: true, perFieldTtl: true, deepNested: false, isArray: false, redisVersion: 7.0 }, expected: 'split_keys' },
  { name: 'Immutable 3-level nested syllabus cache (whole GET)', input: { partialRead: false, partialWrite: false, perFieldTtl: false, deepNested: true, isArray: false, redisVersion: 7.4 }, expected: 'json_string' },
  { name: 'Lab room status (worker updates temp, admin updates status)', input: { partialRead: true, partialWrite: true, perFieldTtl: false, deepNested: false, isArray: false, redisVersion: 7.4 }, expected: 'hash' },
  { name: 'Room equipment tag list', input: { partialRead: false, partialWrite: true, perFieldTtl: false, deepNested: false, isArray: true, redisVersion: 7.4 }, expected: 'separate_set_or_list' },
];

// Dữ liệu phòng A101 cho Step 3:
const ROOM_SPECS = { cpu: 'i7-13700', ramGb: 32, gpu: 'RTX4060' };
const ROOM_TAGS = ['iot', 'soldering', 'oscilloscope'];

function chooseObjectModel(workload) {
  // TODO 2: Cài đặt bảng quyết định dùng 6 trường của workload:
  //   { partialRead, partialWrite, perFieldTtl, deepNested, isArray, redisVersion }
  //   - Nếu isArray: 'separate_set_or_list'
  //   - Nếu perFieldTtl: redisVersion &gt;= 7.4 -&gt; 'hash_with_hexpire', ngược lại -&gt; 'split_keys'
  //   - Nếu deepNested &amp;&amp; !partialWrite: 'json_string'
  //   - Nếu partialWrite || partialRead: 'hash'
  //   - Mặc định (đọc nguyên khối, ghi nguyên khối): 'json_string'
  return 'TODO';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Lưu PROFILE theo 3 cách:
    //   A) JSON string: labflow:u:json:1042 (JSON.stringify(PROFILE))
    //   B) Hash:        labflow:u:hash:1042
    //   C) Split keys:  labflow:u:split:1042:{id,name,email,plan,bio,logins}
    // Đo OBJECT ENCODING và tổng MEMORY USAGE ... SAMPLES 0 của từng cách.
    // Sau đó HSET bio thành 'B'.repeat(90) trên bản Hash để thấy nó lật sang hashtable.

    // TODO 2: Chạy chooseObjectModel(c.input) trên cả 5 ca trong CASES,
    // so sánh với c.expected và in allMatched=true.

    // TODO 3: Trên labflow:room:A101, lưu name='IoT Lab A101' cùng ROOM_SPECS theo hai cách:
    //   Cách 1: tên trường dấu chấm (specs.cpu, specs.ramGb, specs.gpu) -&gt; cập nhật nguyên tử
    //           specs.ramGb từ '32' lên '64', quét tên trường bằng HSCAN MATCH "specs.*" NOVALUES và đọc HMGET.
    //   Cách 2: trường specs_json lưu JSON.stringify(ROOM_SPECS) (giữ nguyên ramGb=32 để đối chiếu).
    //   Và lưu mảng ROOM_TAGS vào Set riêng labflow:room:A101:tags (kiểm SISMEMBER 'iot' và SCARD).

    // TODO 4: Tạo bộ khoá theo chuẩn type:id:aspect + di trú v2 + khoá tạm:
    //   - Hash labflow:user:1042 (name='Cuong')
    //   - Hash labflow:user:1042:prefs (theme='dark')
    //   - Set  labflow:user:1042:roles ('student', 'lab_monitor')
    //   - Hash labflow:user:v2:1042 (fullName='Thai Cuong', schema='2')
    //   - String tmp:export:99 ('in-progress', EX 300)
    // Quét bằng SCAN 0 MATCH "labflow:user:1042*" và kiểm EXISTS v2 + TTL tmp:export:99.

    console.log('TODO: complete Tasks 3.1–3.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi hoàn thành (<code>node 03-modeling-objects.mjs</code>)</strong> (số byte cụ thể sẽ chênh nhẹ giữa các bản Redis/bộ cấp phát; để ý trên Redis 8.2.2 chuỗi JSON 111 byte đã vượt ngưỡng 44 byte của <code>embstr</code> nên thành <code>raw</code>, khiến Hash <code>listpack</code> 6 trường ngắn còn nhỏ hơn cả JSON cho tới khi một trường vượt 64 byte!):</p>
<div class="out">=== Step 1: Same student profile in 3 native models (measured) ===
A) JSON string : encoding=raw        memory=176 bytes (1 key)
B) Hash        : encoding=listpack   memory=160 bytes (1 key)
C) Split keys  : encodings=[int,embstr] memory=368 bytes (6 keys)
B') Hash with 90B bio: encoding=hashtable, memory=584 bytes

=== Step 2: Decision matrix on 5 real LabFlow entities ===
  [OK] User session (token expires separately, Redis 7.4) -&gt; hash_with_hexpire
  [OK] User session on legacy Redis 7.0 -&gt; split_keys
  [OK] Immutable 3-level nested syllabus cache (whole GET) -&gt; json_string
  [OK] Lab room status (worker updates temp, admin updates status) -&gt; hash
  [OK] Room equipment tag list -&gt; separate_set_or_list
allMatched=true

=== Step 3: Flattening nested specs (dotted fields vs JSON field) + Set for tags ===
Dotted fields via HSCAN MATCH "specs.*" NOVALUES: [specs.cpu, specs.gpu, specs.ramGb]
HMGET specs.* after atomic RAM upgrade: [i7-13700, 64, RTX4060]
JSON sub-field specs_json.ramGb (untouched): 32
Separate Set labflow:room:A101:tags SISMEMBER iot=1, SCARD=3

=== Step 4: Consistent key schema (type:id:aspect + v2 migration + tmp:) ===
SCAN MATCH "labflow:user:1042*" -&gt; [labflow:user:1042, labflow:user:1042:prefs, labflow:user:1042:roles]
Versioned key v2 exists=1, tmp: key TTL=300s</div>
<p><strong>Đạt khi:</strong> Cả 3 mô hình in đúng tên mã hoá và giữ đúng thứ hạng tương đối (<code>Hash</code> &lt; <code>JSON</code> &lt; <code>khoá rời</code> — hoặc tối thiểu cả hai mô hình 1 khoá đều gọn hơn hẳn 6 khoá rời; <em>chỉ so thứ hạng và tên mã hoá, KHÔNG so từng byte như 160/176/368 B vì Docker <code>redis:7.4-alpine</code> và Redis 8.2.2 trên macOS khác bộ cấp phát</em>) cùng <code>bio</code> 90 byte đẩy Hash sang <code>hashtable</code>; <code>allMatched=true</code>; <code>HSCAN MATCH "specs.*" NOVALUES</code> trả đủ 3 trường dấu chấm và <code>HMGET</code> phản ánh <code>64</code> GB; <code>labflow:room:A101:tags</code> có <code>SCARD=3</code>; và <code>SCAN</code> tìm đủ 3 khoá <code>labflow:user:1042*</code>.</p>

<h4>Nhiệm vụ 4 — Làm chủ <code>HEXPIRE</code> (Redis 7.4+): chốt phiên bản, 5 mã trả về, sự kiện <code>hexpired</code> và 3 khuôn mới</h4>
<p><strong>Vì sao làm bước này:</strong> Redis 7.4 lần đầu cho phép đặt TTL cho từng trường trong Hash bằng <code>HEXPIRE</code> cùng bảy lệnh anh em (<a href="/courses/redis/learn?lessonSlug=rd-5-4-hexpire">Bài 5.4</a>). Vì mảng mã trả về chính là giao diện API — và đẩy <code>HEXPIRE</code> lên Redis 7.2 sẽ hỏng kiểu mở toang sau khi <code>HSET</code> đã ghi xong — bạn cần tự tay kiểm chứng từng mã trả về, cờ điều kiện đơn (<code>NX | XX | GT | LT</code>), <code>HPERSIST</code> và thông báo không gian khoá trên Redis thật.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>04-hexpire-field-ttl-buggy.mjs</code>: thấy lệnh thiếu <code>FIELDS</code> ném lỗi tham số; thấy <code>HEXPIRE -1</code> bị từ chối bằng <code>ERR invalid expire time, must be &gt;= 0</code> còn <code>HEXPIRE 0</code> trả về <code>[2]</code> và <strong>xoá ngay lập tức</strong> trường <code>token</code>; và thấy phép kiểm <code>ttl &lt; 0</code> gộp nhầm trường sống mãi <code>user</code> (<code>-1</code>) thành thiếu trường (<code>-2</code>).</li>
  <li>Lưu khung <code>04-hexpire-field-ttl-fixed.mjs</code> và hoàn thành <code>TODO 1–4</code>: viết chốt kiểm phiên bản &ge; 7.4 khi khởi động; kiểm đủ 5 mã trả về (<code>1</code>, <code>0</code> với cờ đơn <code>NX</code> và <code>GT</code> — lưu ý Bài 5.4 minh hoạ <code>XX GT</code> cùng lúc; ta đã chạy thật và Redis báo <code>ERR Mandatory argument FIELDS is missing or not at the right position</code>, chỉ dùng một cờ duy nhất, và riêng <code>GT</code> đã tự bỏ qua trường không TTL vì Redis coi không hạn là vô cực!, <code>-2</code> trên trường thiếu &amp; khoá thiếu so với <code>WRONGTYPE</code> trên khoá String, <code>2</code> khi truyền <code>0s</code>, và <code>-1</code> qua <code>HPERSIST</code>/<code>HTTL</code>) kèm quan sát mã hoá <code>listpackex</code>; bật <code>notify-keyspace-events KEAg</code> để thấy trường cuối hết hạn tự xoá khoá <code>labflow:ephemeral</code> và bắn đủ hai sự kiện <code>hexpired</code> lẫn <code>del</code>; cuối cùng dựng đủ 3 khuôn mới (bộ đệm chia gáo có TTL độc lập từng mục, gáo rate-limit tự dọn, cờ tính năng hẹn ngày <code>HEXPIREAT</code>).</li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 4: 04-hexpire-field-ttl-buggy.mjs
// Tái hiện 3 lỗi hay gặp nhất với HEXPIRE (Redis 7.4+, Bài 5.4):
//   (1) Quên mệnh đề bắt buộc FIELDS &lt;numfields&gt;
//   (2) Dùng HEXPIRE -1 (lỗi cú pháp) hoặc HEXPIRE 0 để "gỡ TTL" -&gt; XOÁ NGAY trường (mã trả về 2!)
//   (3) Gộp mã trả về HTTL -1 (tồn tại, sống mãi) và -2 (không có trường) làm một
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const key = 'labflow:sess:buggy';
    await redis.hset(key, 'user', '1042', 'token', 'tok_abc', 'csrf', 'csrf_xyz');
    await redis.hexpire(key, 600, 'FIELDS', 1, 'token');

    console.log('=== Bug 1: Missing mandatory FIELDS clause ===');
    try {
      await redis.call('HEXPIRE', key, 300, 'csrf');
    } catch (err) {
      console.log(&#96;HEXPIRE without FIELDS threw: &#36;{err.message}&#96;);
    }

    console.log('&#92;n=== Bug 2: Trying -1 or 0 to "disable TTL" instead of HPERSIST ===');
    try {
      await redis.hexpire(key, -1, 'FIELDS', 1, 'token');
    } catch (err) {
      console.log(&#96;HEXPIRE -1 threw: &#36;{err.message}&#96;);
    }
    const delCode = await redis.hexpire(key, 0, 'FIELDS', 1, 'token');
    const stillThere = await redis.hexists(key, 'token');
    console.log(&#96;HEXPIRE 0 returned: [&#36;{delCode.join(', ')}] (2 = deleted immediately!)&#96;);
    console.log(&#96;HEXISTS token after HEXPIRE 0: &#36;{stillThere} (LOST!)&#96;);

    console.log('&#92;n=== Bug 3: Conflating HTTL -1 (no TTL) and -2 (missing field) ===');
    const ttls = await redis.httl(key, 'FIELDS', 2, 'user', 'nosuch');
    console.log(&#96;HTTL [user, nosuch] = [&#36;{ttls.join(', ')}]&#96;);
    for (const [name, val] of [['user', ttls[0]], ['nosuch', ttls[1]]]) {
      // Lỗi: coi mọi số &lt; 0 là "thiếu trường"
      const status = val &lt; 0 ? 'MISSING_OR_EXPIRED' : &#96;expires in &#36;{val}s&#96;;
      console.log(&#96;  buggy check(&#36;{name}) =&gt; &#36;{status}&#96;);
    }
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của bản lỗi (<code>node 04-hexpire-field-ttl-buggy.mjs</code>):</strong></p>
<div class="out">=== Bug 1: Missing mandatory FIELDS clause ===
HEXPIRE without FIELDS threw: ERR wrong number of arguments for 'hexpire' command

=== Bug 2: Trying -1 or 0 to "disable TTL" instead of HPERSIST ===
HEXPIRE -1 threw: ERR invalid expire time, must be &gt;= 0
HEXPIRE 0 returned: [2] (2 = deleted immediately!)
HEXISTS token after HEXPIRE 0: 0 (LOST!)

=== Bug 3: Conflating HTTL -1 (no TTL) and -2 (missing field) ===
HTTL [user, nosuch] = [-1, -2]
  buggy check(user) =&gt; MISSING_OR_EXPIRED
  buggy check(nosuch) =&gt; MISSING_OR_EXPIRED</div>
<p><strong>Khung khởi đầu (<code>04-hexpire-field-ttl-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 4: 04-hexpire-field-ttl-fixed.mjs
// Hoàn thành TODO 1–4 để làm chủ HEXPIRE (Redis 7.4+): kiểm phiên bản, đọc đủ 5 mã trả về,
// đón sự kiện hexpired khi trường cuối biến mất, và áp dụng 3 khuôn thực tế.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function assertRedisSupportsHexpire(redis) {
  // TODO 1: Đọc INFO server, tách dòng redis_version (major.minor),
  // ném lỗi ngay khi khởi động nếu &lt; 7.4 để tránh lỗi fail-open lúc chạy thật.
  return '0.0.0';
}

function classifyHttl(code) {
  // TODO 2: Tách rõ -2 ('missing'), -1 ('persistent'), &gt;= 0 ('expiring')
  return 'unknown';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1: Gọi assertRedisSupportsHexpire(redis)

    // TODO 2: Trên labflow:sess:s1 (user, token, csrf, temp):
    //   - HEXPIRE token 1800s, csrf 600s -&gt; kiểm OBJECT ENCODING (listpackex)
    //   - Thử điều kiện (chỉ 1 cờ mỗi lệnh): HEXPIRE NX trên token (mã 0),
    //     HEXPIRE GT 3600s (mã 1), HEXPIRE GT 100s (mã 0), HEXPIRE GT trên user không TTL (mã 0)
    //   - Thử HEXPIRE trên trường không tồn tại (mã -2), khoá không tồn tại (mã -2) và khoá sai kiểu (WRONGTYPE)
    //   - Thử HEXPIRE 0 trên temp (mã 2 -&gt; xoá ngay, HEXISTS=0)
    //   - Dùng HPERSIST trên csrf (mã 1) rồi kiểm HTTL trả -1; phân loại đủ bằng classifyHttl().

    // TODO 3: Bật notify-keyspace-events KEAg, lắng nghe __keyevent@0__:* trên kết nối riêng,
    // đặt HPEXPIRE 200ms cho trường duy nhất của labflow:ephemeral, đợi 450ms -&gt;
    // xác nhận bắt được CẢ 'hexpired' (tên trường) LẪN 'del' (tên khoá) và EXISTS=0, TYPE=none.

    // TODO 4: Dựng 3 khuôn mới mở khoá bởi 7.4:
    //   (a) Bộ đệm chia gáo labflow:cache:b:0 có 2 mục với TTL độc lập (300s và 60s)
    //   (b) Gáo rate-limit tự dọn: HINCRBY + HEXPIRE 120 NX
    //   (c) Cờ tính năng có hạn tuyệt đối: HEXPIREAT + HEXPIRETIME.

    console.log('TODO: complete Tasks 4.1–4.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi sửa (<code>node 04-hexpire-field-ttl-fixed.mjs</code>)</strong> (trên Docker <code>redis:7.4-alpine</code> bạn sẽ thấy <code>redis_version=7.4.x</code> thay vì <code>8.2.2</code> — mọi hành vi còn lại gồm <code>listpackex</code>, đủ 5 mã trả về và sự kiện <code>hexpired</code>/<code>del</code> đều y hệt; số giây TTL còn lại có thể lệch 1 giây nếu qua ranh giới giây):</p>
<div class="out">=== Step 1: Fail-fast server version guard (&gt;= 7.4) ===
Verified redis_version=8.2.2 (&gt;= 7.4, HEXPIRE supported)

=== Step 2: All 5 return codes + NX/XX/GT/LT + HPERSIST + listpackex ===
HEXPIRE set token=[1], csrf=[1], encoding=listpackex
Conditions: NX(has TTL)=[0], GT 3600=[1], GT 100=[0], GT on no-TTL user=[0]
Missing field=[-2], missing key=[-2], wrong type="WRONGTYPE Operation against a key holding the wrong kind of value"
HEXPIRE 0 temp=[2] (HEXISTS=0); HPERSIST csrf=[1]
  HTTL token       -&gt; 3600 (expiring)
  HTTL csrf        -&gt;   -1 (persistent)
  HTTL user        -&gt;   -1 (persistent)
  HTTL nosuchfield -&gt;   -2 (missing)

=== Step 3: Last-field expiry deletes key + fires hexpired &amp; del events ===
Before expiry: EXISTS=1; After 450ms: EXISTS=0, TYPE=none
Captured keyevent notifications: [hexpired:labflow:ephemeral, del:labflow:ephemeral]

=== Step 4: Three patterns unlocked by HEXPIRE ===
(a) Bucketed cache per-item HTTL: item:1=300s, item:2=60s
(b) Rate-limit bucket: count=1-&gt;2, HEXPIRE NX=[1]-&gt;[0]
(c) Scheduled flag: HEXPIREAT=[1], HEXPIRETIME matches target=true</div>
<p><strong>Đạt khi:</strong> Chốt phiên bản vượt qua trên &ge; 7.4; <code>OBJECT ENCODING</code> báo <code>listpackex</code>; đủ 5 mã trả về (<code>1</code>, <code>0</code>, <code>-2</code>, <code>2</code>, <code>-1</code>) và lỗi <code>WRONGTYPE</code> đều khớp; sau 450 ms <code>labflow:ephemeral</code> biến mất (<code>EXISTS=0</code>, <code>TYPE=none</code>) với cả <code>hexpired</code> và <code>del</code> được ghi nhận; và 3 khuôn mới đều trả đúng <code>HTTL</code> độc lập, <code>HEXPIRE NX [1]-&gt;[0]</code> cùng <code>HEXPIRETIME matches target=true</code>.</p>

<h4>Nhiệm vụ 5 — Dựng đủ bốn khuôn Hash thực tế: phiên thu hồi được, giỏ không âm, thống kê có trần và cấu hình nạp nóng</h4>
<p><strong>Vì sao làm bước này:</strong> Gần như mọi backend Node.js đều cần kho phiên, giỏ hàng/giỏ mượn, bộ đếm theo ngày và cấu hình đổi nóng — và cả bốn đều có đúng một chi tiết tách bản demo khỏi bản chạy bền ngoài production (<a href="/courses/redis/learn?lessonSlug=rd-5-5-hash-thuc-te">Bài 5.5</a>). Điểm chung của cả bốn: chúng chỉ an toàn khi có một cơ chế thật chặn kích thước hoặc tuổi thọ lại.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>05-hash-patterns-buggy.mjs</code>: tái hiện kho phiên thiếu chỉ mục ngược (không thu hồi hàng loạt được), giỏ mượn tụt xuống <code>-4</code> vì <code>HINCRBY -5</code>, hash thống kê theo ngày bung thành 601 trường (<code>hashtable</code>) do nhận URL người dùng sinh, và bộ nạp cấu hình bị đánh lừa bởi <code>"false"</code> và ra <code>NaN</code> trên Redis rỗng.</li>
  <li>Lưu khung <code>05-hash-patterns-fixed.mjs</code> và hoàn thành <code>TODO 1–4</code>:
    <ul>
      <li><strong>Khuôn 1:</strong> <code>createSession</code> (<code>MULTI</code>: <code>HSET</code> + <code>EXPIRE 1800</code> + <code>SADD user:&lt;id&gt;:sessions</code> + <code>EXPIRE 86400</code> cho chính chỉ mục ngược, kèm <code>HEXPIRE 900</code> riêng cho <code>csrf</code>), <code>readSession</code> (hạn trượt qua <code>MULTI</code> <code>HMGET</code> + <code>EXPIRE</code>), và <code>revokeAll</code>.</li>
      <li><strong>Khuôn 2:</strong> Cập nhật hai kit song song từ hai tab và kẹp không xuống âm bằng đoạn script Lua nguyên tử ngắn vài dòng đã dán sẵn trong khung/Gợi ý 3 (chép nguyên dùng trước, cơ chế Lua sẽ học kỹ ở <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Chương 7</a>) vừa <code>HINCRBY</code> vừa tự <code>HDEL</code> nếu <code>&lt;= 0</code>, kèm <code>EXPIRE</code> 7 ngày.</li>
      <li><strong>Khuôn 3:</strong> Hash thống kê ngày kiểm duyệt qua danh sách chiều cố định (allowlist), đặt <code>EXPIRE ... NX</code> 90 ngày, giữ chắc ở <code>listpack</code> để <code>HGETALL</code> thực sự an toàn.</li>
      <li><strong>Khuôn 4:</strong> Cấu hình nạp nóng với mặc định nằm ngay trong mã (khởi động tốt trên Redis rỗng), ép boolean bằng <code>=== '1'</code>, nghe <code>notify-keyspace-events Kh</code> trên kết nối riêng <code>redis.duplicate()</code> (<a href="/courses/redis/learn?lessonSlug=rd-1-5-client-pool">Bài 1.5</a>), và thêm hàm nạp lại định kỳ (fallback) cứu trường hợp lỡ tin Pub/Sub bắn-rồi-quên (<a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Chương 8</a>).</li>
    </ul>
  </li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 5: 05-hash-patterns-buggy.mjs
// Tái hiện 4 lỗi ẩn trong 4 khuôn Hash thực tế (Bài 5.5) trên LabFlow:
//   (1) Kho phiên thiếu chỉ mục ngược -&gt; không thu hồi được toàn bộ thiết bị khi đổi mật khẩu
//   (2) Giỏ mượn thiết bị dùng HINCRBY trừ quá tay -&gt; số lượng xuống âm (-4)!
//   (3) Hash thống kê theo ngày nhận chiều URL do người dùng sinh -&gt; phình quá 128 thành hashtable
//   (4) Bộ nạp cấu hình đọc raw.signupsOpen trực tiếp ("false" là truthy!) và hỏng khi Redis rỗng
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Bug 1: Session without reverse index cannot revokeAll ===');
    await redis.hset('labflow:sess:s-laptop', 'user', '1042', 'ip', '10.0.0.1');
    await redis.hset('labflow:sess:s-phone', 'user', '1042', 'ip', '10.0.0.2');
    const reverseIndexExists = await redis.exists('labflow:user:1042:sessions');
    console.log(&#96;Reverse index labflow:user:1042:sessions exists? &#36;{reverseIndexExists} (must SCAN whole DB to logout all!)&#96;);

    console.log('&#92;n=== Bug 2: Borrow cart HINCRBY goes negative ===');
    await redis.hincrby('labflow:cart:1042', 'kit:arduino', 2);
    await redis.hincrby('labflow:cart:1042', 'kit:oscilloscope', 1);
    await redis.hincrby('labflow:cart:1042', 'kit:oscilloscope', -5);
    console.log('Buggy cart state:', JSON.stringify(await redis.hgetall('labflow:cart:1042')));

    console.log('&#92;n=== Bug 3: Unbounded user-supplied dimension blows up daily stats hash ===');
    const statsKey = 'labflow:stats:2026-12-06';
    const pipe = redis.pipeline();
    pipe.hincrby(statsKey, 'bookings', 10);
    for (let i = 0; i &lt; 600; i++) {
      // Lỗi: ghép đường dẫn/query tuỳ ý của người dùng làm tên trường Hash (&gt; 512 trường!)
      pipe.hincrby(statsKey, &#96;path:/rooms?search=user_q_&#36;{i}&#96;, 1);
    }
    await pipe.exec();
    console.log(&#96;Daily stats HLEN=&#36;{await redis.hlen(statsKey)}, encoding=&#36;{await redis.object('ENCODING', statsKey)} (exploded out of listpack!)&#96;);

    console.log('&#92;n=== Bug 4: Config hash reads "false" as truthy &amp; fails on empty Redis ===');
    await redis.hset('labflow:config:app', 'signupsOpen', 'false', 'maxUploadMb', '25');
    const raw = await redis.hgetall('labflow:config:app');
    console.log(&#96;if (raw.signupsOpen) on "false" =&gt; &#36;{Boolean(raw.signupsOpen)} (WRONG: signups appear OPEN!)&#96;);
    await redis.del('labflow:config:app');
    const emptyRaw = await redis.hgetall('labflow:config:app');
    console.log(&#96;On empty Redis: Number(emptyRaw.maxUploadMb) =&gt; &#36;{Number(emptyRaw.maxUploadMb)} (NaN breaks upload guard!)&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi của bản lỗi (<code>node 05-hash-patterns-buggy.mjs</code>):</strong></p>
<div class="out">=== Bug 1: Session without reverse index cannot revokeAll ===
Reverse index labflow:user:1042:sessions exists? 0 (must SCAN whole DB to logout all!)

=== Bug 2: Borrow cart HINCRBY goes negative ===
Buggy cart state: {"kit:arduino":"2","kit:oscilloscope":"-4"}

=== Bug 3: Unbounded user-supplied dimension blows up daily stats hash ===
Daily stats HLEN=601, encoding=hashtable (exploded out of listpack!)

=== Bug 4: Config hash reads "false" as truthy &amp; fails on empty Redis ===
if (raw.signupsOpen) on "false" =&gt; true (WRONG: signups appear OPEN!)
On empty Redis: Number(emptyRaw.maxUploadMb) =&gt; NaN (NaN breaks upload guard!)</div>
<p><strong>Khung khởi đầu (<code>05-hash-patterns-fixed.mjs</code>):</strong></p>
<pre><code class="language-javascript">// Khung khởi đầu Nhiệm vụ 5: 05-hash-patterns-fixed.mjs
// Hoàn thành TODO 1–4 để dựng 4 khuôn Hash chuẩn production cho LabFlow (Bài 5.5).
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

// Script Lua ngắn (chép nguyên dùng cho TODO 2; cơ chế Lua sẽ học kỹ ở Chương 7):
// Cộng/trừ nguyên tử bằng HINCRBY; nếu kết quả &lt;= 0 thì HDEL ngay và trả về 0.
const CART_ADJUST_LUA = &#96;
local q = redis.call('HINCRBY', KEYS[1], ARGV[1], tonumber(ARGV[2]))
if q &lt;= 0 then
  redis.call('HDEL', KEYS[1], ARGV[1])
  return 0
end
return q
&#96;;

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    // TODO 1 (Kho phiên thu hồi được):
    //   - createSession(userId, ip): MULTI HSET + EXPIRE 1800 + SADD user:&lt;id&gt;:sessions sid + EXPIRE 86400
    //     và đặt HEXPIRE 900s cho trường csrf bên trong phiên.
    //   - readSession(sid): MULTI HMGET (user, ip) + EXPIRE 1800 (hạn trượt - sliding expiry).
    //   - revokeAll(userId): SMEMBERS -&gt; DEL mọi khoá sess:&lt;sid&gt; + DEL chỉ mục ngược.

    // TODO 2 (Giỏ mượn thiết bị an toàn hai tab, không bao giờ xuống âm):
    //   - Chạy song song redis.eval(CART_ADJUST_LUA, 1, cartKey, ...) cho 2 kit khác nhau
    //     (kit:arduino +2, kit:oscilloscope +1) -&gt; cả 2 cùng sống.
    //   - Dùng tiếp CART_ADJUST_LUA ở trên (chép nguyên, học kỹ Lua ở Chương 7) để trừ -5 khỏi
    //     kit:oscilloscope (đang là 1) -&gt; trả về 0 và tự HDEL thay vì thành -4; đặt EXPIRE 7 ngày (604800s).

    // TODO 3 (Hash bộ đếm phân tích theo ngày có trần):
    //   - Chỉ cho phép danh sách chiều cố định (bookings, checkins, type:iot, type:ai, deposit_vnd).
    //   - Dùng HINCRBY / HINCRBYFLOAT + EXPIRE ... NX 90 ngày; từ chối chiều lạ path:*;
    //     xác nhận OBJECT ENCODING là listpack và HGETALL an toàn.

    // TODO 4 (Cấu hình nạp nóng không cần deploy):
    //   - loadConfig(): mặc định nằm trong mã (maxUploadMb: 25, signupsOpen: false),
    //     ép boolean bằng === '1', chạy tốt kể cả khi Redis rỗng.
    //   - Bật notify-keyspace-events Kh, lắng nghe __keyspace@0__:labflow:config:app trên kết nối riêng
    //     redis.duplicate() -&gt; khi HSET đổi cấu hình, bộ nhớ đệm tự cập nhật;
    //     kèm hàm nạp lại định kỳ (fallback) xử lý trường hợp lỡ sự kiện Pub/Sub.

    console.log('TODO: complete Tasks 5.1–5.4');
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi sau khi sửa (<code>node 05-hash-patterns-fixed.mjs</code>):</strong></p>
<div class="out">=== Pattern 1: Revocable Session Store + sliding expiry + HEXPIRE csrf ===
Created 2 sessions; readSession(sid1)={"userId":1042,"ip":"10.0.0.1"}, csrf HTTL=900s, reverseIndex TTL=86400s
revokeAll(1042) removed 2 sessions; readSession(sid1)=null, indexExists=0

=== Pattern 2: Concurrent Borrow Cart (never goes negative) ===
Adjust kit:oscilloscope by -5 returned=0 (auto-HDEL instead of -4!)
Cart contents={"kit:arduino":"2"}, TTL=604800s

=== Pattern 3: Bounded Daily Analytics Hash (safe HGETALL) ===
Rejected unbounded dimension path:*? true
Daily stats (listpack, TTL=7776000s): {"bookings":"12","checkins":"10","type:iot":"7","type:ai":"5","deposit_vnd":"150.5"}

=== Pattern 4: Hot-Reloadable Config (code defaults + duplicate sub + fallback) ===
Boot on empty Redis (code defaults): {"maxUploadMb":25,"signupsOpen":false,"bannerText":""}
After live HSET (via keyspace notification, hits=1): {"maxUploadMb":50,"signupsOpen":true,"bannerText":"LabFlow maintenance Sunday"}
After missed Pub/Sub event + periodic fallback loadConfig(): {"maxUploadMb":50,"signupsOpen":false,"bannerText":"LabFlow maintenance Sunday"}</div>
<p><strong>Đạt khi:</strong> <code>revokeAll(1042)</code> xoá sạch 2 phiên và chỉ mục ngược; giảm <code>kit:oscilloscope</code> đi <code>-5</code> trả về <code>0</code> và xoá luôn trường khỏi giỏ; thống kê ngày từ chối <code>path:*</code> và giữ <code>listpack</code> với <code>TTL &gt; 0</code>; còn cấu hình chạy tốt trên Redis rỗng, tự nạp nóng qua thông báo không gian khoá (<code>hits=1</code>) và cứu được thay đổi bị lỡ nhờ fallback <code>loadConfig()</code>.</p>

<h4>Nhiệm vụ 6 — Kiểm toán sự cố lúc 2 giờ sáng: bắt và vá bốn lỗi Chương 5 ẩn trong PR staging</h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm, phần lớn thời gian bạn không viết Redis từ giấy trắng — mà duyệt PR đồng đội hoặc gỡ sự cố 2 giờ sáng khi mọi unit test nhỏ đều đã xanh. Bài kiểm toán này gom bốn lỗi âm thầm thật từ Bài 5.1, 5.2, 5.4 và 5.5.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
  <li>Lưu và chạy <code>06-incident-pr-audit.mjs</code> để thấy cả 4 kiểm chứng đều đỏ (<code>0/4 passed</code>).</li>
  <li>Giữ nguyên tuyệt đối 4 điều kiện kiểm tra trong mảng <code>checks</code>; chẩn đoán bằng lệnh Redis và sửa trọn 4 nhóm lỗi trong bản sao (hoặc <code>06-incident-pr-audit-fixed.mjs</code>) cho tới khi đạt <code>4/4 passed</code>.</li>
</ol>
<pre><code class="language-javascript">// Sự cố Nhiệm vụ 6 (2 giờ sáng): 06-incident-pr-audit.mjs
// Một đồng đội vừa mở PR cho dịch vụ "Cấu hình &amp; cờ thiết bị LabFlow".
// Test đơn vị nhỏ đều xanh, nhưng lên staging lộ ra 4 lỗi âm thầm thuộc Chương 5.
// Hãy chạy tệp này để xem 4 kiểm chứng đỏ, chẩn đoán bằng Redis, rồi sửa cho xanh cả 4!
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function runStagingPR(redis) {
  // --- Nhóm A (Bài 5.1): đọc cờ bảo trì từ Hash ---
  await redis.hset('labflow:pr:cfg', 'maintenanceMode', 'false');
  const rawCfg = await redis.hgetall('labflow:pr:cfg');
  const maintenanceOn = Boolean(rawCfg.maintenanceMode); // LỖI 1

  // --- Nhóm B (Bài 5.2): chia gáo 128 mục + lưu ghi chú 90 ký tự ---
  const BUCKET = 128; // LỖI 2a: sát ngưỡng, lố 1 mục hoặc giá trị &gt; 64B là lật hashtable
  const bKey = &#96;labflow:pr:dev:b:&#36;{Math.floor(10 / BUCKET)}&#96;;
  await redis.hset(bKey, '10', 'note:' + 'z'.repeat(85)); // LỖI 2b: &gt; 64 byte
  const bEnc = await redis.object('ENCODING', bKey);

  // --- Nhóm C (Bài 5.4): gỡ TTL bằng HEXPIRE 0 (nghĩ 0 = không giới hạn) và gộp HTTL -1/-2 ---
  const sessKey = 'labflow:pr:sess:99';
  await redis.hset(sessKey, 'user', '1042', 'pin', '9999');
  await redis.hexpire(sessKey, 600, 'FIELDS', 1, 'pin');
  await redis.hexpire(sessKey, 0, 'FIELDS', 1, 'pin'); // LỖI 3a: 0 giây XOÁ NGAY trường (mã 2)!
  const pinExists = await redis.hexists(sessKey, 'pin');
  const [userTtl] = await redis.httl(sessKey, 'FIELDS', 1, 'user');
  const userState = userTtl &lt; 0 ? 'missing' : 'active'; // LỖI 3b: -1 là sống mãi, không phải missing!

  // --- Nhóm D (Bài 5.5): hash thống kê nhận chiều tuỳ ý (&gt; 512 trường) + phiên không có chỉ mục ngược ---
  const statsKey = 'labflow:pr:stats:2026-12-06';
  const pipe = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) pipe.hincrby(statsKey, &#96;ref:https://site.test/p/&#36;{i}&#96;, 1); // LỖI 4a
  await pipe.exec();
  const statsEnc = await redis.object('ENCODING', statsKey);
  const reverseIdxTtl = await redis.ttl('labflow:pr:user:1042:sessions'); // LỖI 4b: chưa tạo &amp; chưa đặt TTL

  return { maintenanceOn, bEnc, pinExists, userState, statsEnc, reverseIdxTtl };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const res = await runStagingPR(redis);
    const checks = [
      ['Check 1 (5.1 boolean string)', res.maintenanceOn === false, &#96;maintenanceOn=&#36;{res.maintenanceOn}&#96;],
      ['Check 2 (5.2 bucket listpack)', res.bEnc === 'listpack', &#96;encoding=&#36;{res.bEnc}&#96;],
      ['Check 3 (5.4 HPERSIST &amp; HTTL)', res.pinExists === 1 &amp;&amp; res.userState === 'persistent', &#96;pinExists=&#36;{res.pinExists}, userState=&#36;{res.userState}&#96;],
      ['Check 4 (5.5 bounded stats + rev index TTL)', res.statsEnc === 'listpack' &amp;&amp; res.reverseIdxTtl &gt; 0, &#96;statsEnc=&#36;{res.statsEnc}, reverseIdxTtl=&#36;{res.reverseIdxTtl}&#96;],
    ];
    let passed = 0;
    for (const [label, ok, detail] of checks) {
      if (ok) passed++;
      console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label} -&gt; &#36;{detail}&#96;);
    }
    console.log(&#96;Audit result: &#36;{passed}/&#36;{checks.length} passed&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><strong>Output mong đợi trước khi sửa (<code>node 06-incident-pr-audit.mjs</code>):</strong></p>
<div class="out">[FAIL] Check 1 (5.1 boolean string) -&gt; maintenanceOn=true
[FAIL] Check 2 (5.2 bucket listpack) -&gt; encoding=hashtable
[FAIL] Check 3 (5.4 HPERSIST &amp; HTTL) -&gt; pinExists=0, userState=missing
[FAIL] Check 4 (5.5 bounded stats + rev index TTL) -&gt; statsEnc=hashtable, reverseIdxTtl=-2
Audit result: 0/4 passed</div>
<p><strong>Output mong đợi sau khi sửa (<code>node 06-incident-pr-audit-fixed.mjs</code>):</strong></p>
<div class="out">[PASS] Check 1 (5.1 boolean string) -&gt; maintenanceOn=false
[PASS] Check 2 (5.2 bucket listpack) -&gt; encoding=listpack
[PASS] Check 3 (5.4 HPERSIST &amp; HTTL) -&gt; pinExists=1, userState=persistent
[PASS] Check 4 (5.5 bounded stats + rev index TTL) -&gt; statsEnc=listpack, reverseIdxTtl=86400
Audit result: 4/4 passed</div>
<p><strong>Đạt khi:</strong> Cả bốn dòng in <code>[PASS]</code> (<code>Audit result: 4/4 passed</code>) mà không nới lỏng bất kỳ điều kiện nào trong <code>checks</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<ol>
  <li><strong>Triệu chứng:</strong> Đã đặt cờ <code>"false"</code> trong Redis nhưng tính năng (hoặc chế độ khoá bảo trì) trên Express vẫn bật. <strong>Nguyên nhân:</strong> Mọi giá trị Hash trả ra đều là chuỗi, mà <code>Boolean("false") === true</code> trong JavaScript. <strong>Cách sửa:</strong> Chỉ lưu <code>"1"</code>/<code>"0"</code> và ép kiểu qua đúng một hàm tập trung dùng <code>raw.flag === '1'</code>.</li>
  <li><strong>Triệu chứng:</strong> Bộ đệm chia gáo ăn RAM gấp 5 lần dự toán dù mỗi gáo chưa tới 100 mục. <strong>Nguyên nhân:</strong> Có đúng một tên trường hoặc giá trị vượt ngưỡng <code>hash-max-listpack-value</code> (64 byte), đẩy cả gáo sang <code>hashtable</code> vĩnh viễn — xoá trường dài đó sau này cũng không làm nó quay lại <code>listpack</code>. <strong>Cách sửa:</strong> Chặn độ dài &le; 64 byte trước khi ghi vào gáo, kiểm bằng <code>OBJECT ENCODING</code>, và dựng lại khoá đã lật qua khoá tạm + <code>RENAME</code>.</li>
  <li><strong>Triệu chứng:</strong> Gọi <code>HEXPIRE key 3600 XX GT FIELDS 1 token</code> báo lỗi <code>ERR Mandatory argument FIELDS is missing or not at the right position</code>, hoặc <code>HEXPIRE key 0</code> làm bay mất dữ liệu. <strong>Nguyên nhân:</strong> Bài 5.4 minh hoạ <code>XX GT</code> cùng lúc; ta đã chạy thật và Redis báo <code>ERR Mandatory argument FIELDS...</code> — mỗi lệnh <code>HEXPIRE</code> chỉ nhận TỐI ĐA MỘT cờ điều kiện (<code>NX | XX | GT | LT</code>). Bản thân <code>GT</code> đứng một mình đã tự bỏ qua trường không TTL (vô cực); còn truyền <code>0</code> là xoá ngay (mã <code>2</code>) chứ không phải gỡ hạn. <strong>Cách sửa:</strong> Chỉ truyền một cờ, dùng <code>HPERSIST</code> để gỡ TTL, và luôn tách <code>HTTL</code> <code>-1</code> (sống mãi) khỏi <code>-2</code> (không tồn tại).</li>
  <li><strong>Triệu chứng:</strong> Thử "chữa cháy" RAM bằng cách nâng <code>hash-max-listpack-entries</code> lên <code>10000</code> khiến độ trễ p99 của API vọt cao. <strong>Nguyên nhân:</strong> Tra cứu trên <code>listpack</code> là quét tuyến tính; quét 10.000 mục ngay trên luồng duy nhất của Redis biến mỗi lệnh <code>HGET</code> thành phép chặn <code>O(10000)</code> (<a href="/courses/redis/learn?lessonSlug=rd-5-2-ma-hoa-bo-nho">Bài 5.2</a>). <strong>Cách sửa:</strong> Giữ ngưỡng gọn (mặc định <code>512</code> hoặc <code>128</code>) và dùng kỹ thuật chia gáo <code>100</code> mục/hash.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — kẻ xấu lợi dụng chiều Hash không trần để đánh sập (DoS &amp; tràn RAM).</strong> Giả sử hash thống kê theo ngày của bạn ghi <code>path:&lt;req.originalUrl&gt;</code> hoặc <code>ref:&lt;Referer&gt;</code>, trong khi trang quản trị gọi <code>HGETALL</code> mỗi 10 giây. Mỗi biến thể URL lạ lại đẻ thêm một trường mới khiến Hash phình mãi không ngừng: chỉ 100.000–150.000 chuỗi truy vấn ngẫu nhiên (<code>?x=1</code>, <code>?x=2</code>…) đã đẩy Hash vượt <code>hash-max-listpack-entries</code> sang <code>hashtable</code>, tốn thêm vài chục MB RAM và biến mỗi lượt <code>HGETALL</code> thành cú chặn đơn luồng cỡ ~100 ms (như đã đo ở Nhiệm vụ 1) làm đứng mọi request khác mỗi chu kỳ bảng quản trị làm mới; nếu để kẻ xấu bơm tới hàng chục triệu biến thể URL thì Hash sẽ phình dần tới lúc ăn cạn 6 GB RAM của VPS (OOM). <strong>Cách phòng:</strong> Chỉ chấp nhận danh sách chiều cố định (allowlist) trong Hash thống kê; với bài toán top URL động, hãy dùng Sorted Set cắt trần bằng <code>ZREMRANGEBYRANK</code> (<a href="/courses/redis/learn?lessonSlug=rd-4-4-zset-thuc-te">Bài 4.4</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cất bí mật vào Hash cấu hình Redis &amp; lỗi mở toang trên Redis &lt; 7.4.</strong> Đặt mật khẩu CSDL hay API key LLM vào <code>config:app</code> khiến bất kỳ client nào kết nối được đều đọc thấy, bị đổ thẳng vào tệp RDB, và hiện trần trụi trong <code>MONITOR</code> (<a href="/courses/redis/learn?lessonSlug=rd-10-3-acl">Chương 10</a>). Chỉ lưu cờ hành vi trong Redis, còn bí mật giữ trong biến môi trường. Tương tự, đưa <code>HEXPIRE</code> lên máy chủ Redis 7.2 khiến <code>HSET</code> ghi xong rồi <code>HEXPIRE</code> mới ném <code>ERR unknown command</code> — tạo ra những mã phiên bất tử nếu bạn không kiểm <code>redis_version &ge; 7.4</code> lúc khởi động.</p></div>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Hướng nghĩ (kỹ thuật Redis nào giải từng ticket)</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Đừng đọc-phân tích-ghi đè cả chuỗi JSON khi hai luồng chạm vào hai trường khác nhau; để Redis sửa nguyên tử từng trường. Với hash lớn, chỉ lấy đúng trường cần hoặc duyệt theo con trỏ.</li>
  <li><strong>Nhiệm vụ 2:</strong> Luôn đọc giới hạn thật bằng <code>CONFIG GET</code> trước (Redis mặc định là <code>512</code> mục và <code>64</code> byte). Chia gáo thắng nhờ chỉ trả chi phí khoá cấp cao nhất <code>N / 100</code> lần thay vì <code>N</code> lần.</li>
  <li><strong>Nhiệm vụ 3:</strong> Hỏi đúng 3 câu theo thứ tự: có ghi từng phần không? đọc một phần hay cả khối? các trường có TTL riêng không? Mảng không bao giờ hợp để nhồi vào Hash phẳng.</li>
  <li><strong>Nhiệm vụ 4:</strong> Đọc rõ mảng số nguyên trả về từ <code>HEXPIRE</code>/<code>HTTL</code>: từng con số <code>-2</code>, <code>-1</code>, <code>0</code>, <code>1</code> và <code>2</code> mang một ý nghĩa hoàn toàn riêng.</li>
  <li><strong>Nhiệm vụ 5 &amp; 6:</strong> Mọi khuôn Hash an toàn đều có một thứ chặn trần thật sự (TTL khoá, TTL chỉ mục ngược, danh sách chiều allowlist hoặc kẹp Lua về 0).</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Tên lệnh Redis &amp; hàm ioredis cụ thể</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> <code>redis.hset(k, f, v)</code>, <code>redis.hincrby(k, f, 1)</code>, <code>redis.hsetnx(k, f, v)</code>, <code>redis.hmget(k, f1, f2)</code>, <code>redis.call('HSCAN', k, cursor, 'COUNT', 500, 'NOVALUES')</code>, <code>redis.hrandfield(k, 3)</code>, <code>redis.hrandfield(k, -4, 'WITHVALUES')</code>.</li>
  <li><strong>Nhiệm vụ 2:</strong> <code>Math.floor(id / 100)</code> và <code>String(id % 100)</code>; <code>redis.object('ENCODING', k)</code>; <code>redis.memory('USAGE', k, 'SAMPLES', 0)</code>; dựng lại bằng <code>HSET tmp ...</code> + <code>redis.rename(tmp, badKey)</code>.</li>
  <li><strong>Nhiệm vụ 3:</strong> <code>redis.call('HSCAN', roomKey, '0', 'MATCH', 'specs.*', 'NOVALUES')</code>; <code>redis.sadd('labflow:room:A101:tags', ...)</code>; <code>redis.scan(cursor, 'MATCH', 'labflow:user:1042*', 'COUNT', 100)</code>.</li>
  <li><strong>Nhiệm vụ 4:</strong> <code>redis.hexpire(k, 1800, 'FIELDS', 1, 'token')</code>, <code>redis.hexpire(k, 3600, 'GT', 'FIELDS', 1, 'token')</code> (chỉ 1 cờ điều kiện!), <code>redis.hpersist(k, 'FIELDS', 1, 'csrf')</code>, <code>redis.hpexpire(k, 200, 'FIELDS', 1, 'only')</code>, <code>redis.config('SET', 'notify-keyspace-events', 'KEAg')</code>.</li>
  <li><strong>Nhiệm vụ 5:</strong> Bọc tạo/đọc phiên trong <code>redis.multi()...exec()</code>; dùng <code>redis.eval(lua, 1, cartKey, item, delta)</code> kẹp &le; 0 rồi <code>HDEL</code>; lắng nghe <code>__keyspace@0__:labflow:config:app</code> trên <code>redis.duplicate()</code> sau khi đặt <code>CONFIG SET notify-keyspace-events Kh</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Chốt các ca biên dễ vấp (gần lời giải)</summary>
<ul>
  <li><strong>Cờ điều kiện của HEXPIRE:</strong> KHÔNG truyền đồng thời <code>'XX', 'GT'</code> — Redis từ chối lệnh có 2 cờ. Riêng <code>'GT'</code> đã trả <code>[0]</code> với trường chưa có TTL (vì không hạn = <code>+vô cực</code>) và trả <code>[0]</code> khi hạn mới nhỏ hơn hạn hiện tại.</li>
  <li><strong>HEXPIRE trên khoá thiếu vs sai kiểu:</strong> Trên Redis 7.4+/8.x, gọi <code>HEXPIRE</code> lên khoá không tồn tại trả về <code>[-2]</code> (giống trường không tồn tại), còn gọi lên khoá kiểu String thì ném lỗi <code>WRONGTYPE</code>.</li>
  <li><strong>Thông báo khi trường cuối hết hạn:</strong> Đăng ký <code>__keyevent@0__:*</code> trên kết nối riêng <code>const sub = redis.duplicate()</code>; khi trường duy nhất hết hạn, Redis bắn cả <code>__keyevent@0__:hexpired</code> (nội dung là tên khoá) và <code>__keyevent@0__:del</code> (nội dung là tên khoá).</li>
  <li><strong>Script Lua kẹp giỏ hàng Nhiệm vụ 5 (chép nguyên dùng trước — học kỹ Lua ở Chương 7):</strong> Truyền đoạn script ngắn này vào <code>redis.eval(CART_ADJUST_LUA, 1, cartKey, item, delta)</code>:
<pre><code class="language-javascript">const CART_ADJUST_LUA = &#96;
local q = redis.call('HINCRBY', KEYS[1], ARGV[1], tonumber(ARGV[2]))
if q &lt;= 0 then
  redis.call('HDEL', KEYS[1], ARGV[1])
  return 0
end
return q
&#96;;</code></pre>
  </li>
  <li><strong>Kiểm toán PR (Nhiệm vụ 6):</strong> Check 1: lưu <code>'0'</code> và kiểm <code>=== '1'</code>. Check 2: dùng <code>BUCKET = 100</code> và giá trị gọn &le; 64 byte. Check 3: thay <code>HEXPIRE 0</code> bằng <code>HPERSIST</code> và tách <code>-1</code> (<code>'persistent'</code>) khỏi <code>-2</code> (<code>'missing'</code>). Check 4: gom nguồn giới thiệu về tập chiều cố định (<code>ref:direct</code>, <code>ref:search</code>, <code>ref:other</code>) và thêm <code>SADD</code> + <code>EXPIRE</code> cho chỉ mục ngược phiên.</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1 — Tính nguyên tử từng trường, <code>HMGET</code>/<code>HSCAN NOVALUES</code>/<code>HRANDFIELD</code> &amp; ép kiểu tập trung</td><td>1.5</td><td><code>01-hash-basics-fixed.mjs</code> thoát 0; <code>checkins=11</code>, quét đủ 5.000 trường qua <code>HSCAN NOVALUES</code>, <code>autoApprove=false</code>, <code>note=""</code> (<code>HEXISTS=1</code>) vs <code>missingNote=null</code> (<code>HEXISTS=0</code>)</td></tr>
    <tr><td>Nhiệm vụ 2 — Chia gáo 100 mục/hash, phục hồi <code>hashtable</code> &amp; kiểm toán <code>MEMORY USAGE SAMPLES 0</code></td><td>2</td><td><code>DBSIZE=500</code>, <code>encoding=listpack</code>, giảm RAM &ge; 2 lần, tra ngược cảm biến <code>42317</code> đúng, khoá dựng lại về <code>listpack</code>, <code>few_huge</code> hạng 1</td></tr>
    <tr><td>Nhiệm vụ 3 — Đo 3 mô hình, bảng chọn, làm phẳng &amp; lược đồ tên khoá</td><td>1.5</td><td>Đo đủ 3 mô hình + <code>bio</code> 90 byte lật Hash sang <code>hashtable</code>; <code>allMatched=true</code>; <code>HSCAN</code> dấu chấm trả 3 trường; Set giữ <code>tags</code>; <code>SCAN</code> tìm đủ <code>labflow:user:1042*</code></td></tr>
    <tr><td>Nhiệm vụ 4 — Chốt <code>HEXPIRE</code> &ge; 7.4, đủ 5 mã trả về, sự kiện <code>hexpired</code> &amp; 3 khuôn mới</td><td>2</td><td>Kiểm phiên bản &ge; 7.4, thấy <code>listpackex</code>, kiểm đủ 5 mã &amp; <code>HPERSIST</code>, bắt được <code>hexpired</code> + <code>del</code>, bộ đệm gáo / rate-limit / <code>HEXPIREAT</code> đạt</td></tr>
    <tr><td>Nhiệm vụ 5 — Bốn khuôn Hash thực tế</td><td>1.5</td><td><code>revokeAll</code> xoá sạch 2 phiên + chỉ mục; giỏ kẹp <code>-5</code> thành <code>0</code> kèm <code>HDEL</code>; thống kê từ chối <code>path:*</code> (<code>listpack</code>); cấu hình sống trên Redis rỗng, nạp nóng &amp; cứu được bằng fallback</td></tr>
    <tr><td>Nhiệm vụ 6 — Kiểm toán PR sự cố lúc 2 giờ sáng</td><td>1.5</td><td><code>06-incident-pr-audit-fixed.mjs</code> in <code>Audit result: 4/4 passed</code> mà không sửa các điều kiện kiểm tra</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mọi tệp lỗi tái hiện đúng sự cố; cả 6 tệp lời giải thoát mã 0 sạch sẽ, không bỏ tiến trình chạy nền</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>Giải thích vì sao chọn từng quyết định thiết kế:</strong></p>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Tách ghi hồ sơ thành <code>HSET</code> và <code>HINCRBY</code> triệt tiêu hoàn toàn cửa sổ đua đọc-sửa-ghi của JSON mà không cần khoá. <code>HSCAN ... NOVALUES</code> (7.4+) cắt đôi lượng dữ liệu truyền về khi chỉ cần tên trường, còn hàm <code>parseRoomConfig()</code> chặn sạch lỗi boolean/số/chuỗi rỗng ngay cửa vào.</li>
  <li><strong>Nhiệm vụ 2:</strong> Chọn <code>BUCKET_SIZE = 100</code> luôn chừa biên an toàn dưới CẢ <code>128</code> (cấu hình siết chặt) lẫn <code>512</code> (mặc định Redis), hạ 50.000 cảm biến từ <code>~4,8 MB</code> (đo thật <code>4.81M</code>) xuống <code>~1,7 MB</code> (đo thật <code>1.72M</code> — tiết kiệm <code>2,80&times;</code> RAM). Ghi trường sạch vào khoá tạm rồi <code>RENAME</code> nguyên tử đưa một <code>hashtable</code> đã lật trở về <code>listpack</code> mà không gây gián đoạn đọc.</li>
  <li><strong>Nhiệm vụ 3:</strong> Đo thật cho thấy điểm đảo chiều phụ thuộc kích thước dữ liệu (trên Redis 8.2.2, với 6 trường ngắn, Hash <code>listpack</code> tốn <code>160 B</code> so với <code>176 B</code> của chuỗi JSON <code>raw</code>, nhưng một trường 90 byte đủ đẩy Hash vọt lên <code>584 B</code> — khi chạy trên Redis 7.4/8.x chỉ cần so thứ hạng chứ không so từng byte). Tên trường dấu chấm giữ được tính nguyên tử từng thuộc tính con; mảng tách sang Set riêng để tránh bảo trì kiểu <code>tags.0</code>.</li>
  <li><strong>Nhiệm vụ 4:</strong> Chặn phiên bản <code>&ge; 7.4</code> ngay lúc khởi động biến lỗi mở toang trên production thành lỗi báo sớm rõ ràng. Dùng một cờ điều kiện duy nhất (<code>NX</code>, <code>GT</code>), gỡ TTL bằng <code>HPERSIST</code> thay cho <code>HEXPIRE 0</code> và phân loại rõ <code>-2</code> / <code>-1</code> / <code>&ge; 0</code> giúp TTL theo trường an toàn cho phiên và bộ đệm chia gáo.</li>
  <li><strong>Nhiệm vụ 5:</strong> Ghép Hash phiên với Set chỉ mục ngược có TTL giúp <code>revokeAll</code> chạy tức thì; đoạn script Lua ngắn vài dòng kẹp giỏ hàng không bao giờ âm; allowlist chiều thống kê giữ <code>HGETALL</code> vĩnh viễn ở <code>O(5)</code>; còn ghép thông báo không gian khoá trên <code>redis.duplicate()</code> với lịch nạp lại định kỳ <code>loadConfig()</code> khắc phục hoàn hảo bản chất giao nhiều nhất một lần của Pub/Sub.</li>
</ul>

<h4>Lời giải 1 — <code>01-hash-basics-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 1: 01-hash-basics-fixed.mjs
// Sửa trọn 3 sự cố Bài 5.1: ghi nguyên tử từng trường không lost update,
// HMGET + HSCAN NOVALUES + HRANDFIELD thay cho HGETALL, và ép kiểu tập trung ở một chỗ.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function parseRoomConfig(raw) {
  return {
    autoApprove: raw.autoApprove === '1',
    maxSeats: Number(raw.maxSeats ?? 20),
    note: raw.note !== undefined ? raw.note : null,
    missingNote: raw.missingNote !== undefined ? raw.missingNote : null,
  };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Fix 1: Per-field atomic HSET / HINCRBY / HSETNX (zero lost updates) ===');
    const userKey = 'labflow:user:1042';
    await redis.hset(userKey, 'name', 'Cuong', 'bio', 'Initial bio', 'checkins', '10', 'tempTag', 'drop-me');

    // Hai yêu cầu song song chạm vào hai trường khác nhau -&gt; cả hai đều sống
    await Promise.all([
      (async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 25));
        await redis.hset(userKey, 'bio', 'SWP391 Node.js team');
      })(),
      (async () =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 10));
        await redis.hincrby(userKey, 'checkins', 1);
      })(),
    ]);

    const tierFirst = await redis.hsetnx(userKey, 'tier', 'student');
    const tierSecond = await redis.hsetnx(userKey, 'tier', 'admin');
    const deleted = await redis.hdel(userKey, 'tempTag');
    const [bio, checkins, tier, missing] = await redis.hmget(userKey, 'bio', 'checkins', 'tier', 'tempTag');
    const len = await redis.hlen(userKey);
    const bioBytes = await redis.hstrlen(userKey, 'bio');

    console.log(&#96;After concurrent Hash writes: bio="&#36;{bio}", checkins=&#36;{checkins}, tier=&#36;{tier}, tempTag=&#36;{missing}&#96;);
    console.log(&#96;HSETNX tier -&gt; first=&#36;{tierFirst}, second=&#36;{tierSecond}; HDEL tempTag=&#36;{deleted}; HLEN=&#36;{len}; HSTRLEN(bio)=&#36;{bioBytes}&#96;);

    console.log('&#92;n=== Fix 2: HMGET + HSCAN NOVALUES (7.4+) + HRANDFIELD ===');
    const bigKey = 'labflow:legacy:audit_hash';
    const pipe = redis.pipeline();
    for (let i = 0; i &lt; 5000; i += 500) {
      const args = [];
      for (let j = i; j &lt; i + 500; j++) args.push(&#96;f:&#36;{j}&#96;, &#96;val:&#36;{j}&#96;);
      pipe.hset(bigKey, ...args);
    }
    await pipe.exec();

    const t0 = performance.now();
    const picked = await redis.hmget(bigKey, 'f:1', 'f:2500', 'f:4999');
    const msPick = (performance.now() - t0).toFixed(2);
    console.log(&#96;HMGET (3 fields): [&#36;{picked.join(', ')}] in &#36;{msPick} ms&#96;);

    // Duyệt toàn bộ tên trường không chặn máy chủ bằng HSCAN ... NOVALUES (Redis 7.4+)
    let cursor = '0';
    let scannedFields = 0;
    let batches = 0;
    do {
      const [next, fields] = await redis.call('HSCAN', bigKey, cursor, 'COUNT', 500, 'NOVALUES');
      cursor = next;
      scannedFields += fields.length;
      batches++;
    } while (cursor !== '0');
    console.log(&#96;HSCAN NOVALUES finished: totalFields=&#36;{scannedFields}, batches=&#36;{batches}&#96;);

    const sampleDistinct = await redis.hrandfield(bigKey, 3);
    const sampleWithValues = await redis.hrandfield(bigKey, -4, 'WITHVALUES');
    console.log(&#96;HRANDFIELD +3 distinct count=&#36;{new Set(sampleDistinct).size} (requested 3)&#96;);
    console.log(&#96;HRANDFIELD -4 WITHVALUES flat array length=&#36;{sampleWithValues.length} (4 pairs = 8 items)&#96;);

    console.log('&#92;n=== Fix 3: Centralized typed parser &amp; empty string vs unset ===');
    const cfgKey = 'labflow:room:A101:cfg';
    await redis.hset(cfgKey, 'autoApprove', '0', 'maxSeats', '30', 'note', '');
    const raw = await redis.hgetall(cfgKey);
    const parsed = parseRoomConfig(raw);
    const noteExists = await redis.hexists(cfgKey, 'note');
    const missingExists = await redis.hexists(cfgKey, 'missingNote');
    console.log(&#96;Parsed config: autoApprove=&#36;{parsed.autoApprove} (&#36;{typeof parsed.autoApprove}), maxSeats=&#36;{parsed.maxSeats} (&#36;{typeof parsed.maxSeats})&#96;);
    console.log(&#96;Empty vs unset: note=&#36;{JSON.stringify(parsed.note)} (HEXISTS=&#36;{noteExists}), missingNote=&#36;{JSON.stringify(parsed.missingNote)} (HEXISTS=&#36;{missingExists})&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Fix 1: Per-field atomic HSET / HINCRBY / HSETNX (zero lost updates) ===
After concurrent Hash writes: bio="SWP391 Node.js team", checkins=11, tier=student, tempTag=null
HSETNX tier -&gt; first=1, second=0; HDEL tempTag=1; HLEN=4; HSTRLEN(bio)=19

=== Fix 2: HMGET + HSCAN NOVALUES (7.4+) + HRANDFIELD ===
HMGET (3 fields): [val:1, val:2500, val:4999] in 0.26 ms
HSCAN NOVALUES finished: totalFields=5000, batches=10
HRANDFIELD +3 distinct count=3 (requested 3)
HRANDFIELD -4 WITHVALUES flat array length=8 (4 pairs = 8 items)

=== Fix 3: Centralized typed parser &amp; empty string vs unset ===
Parsed config: autoApprove=false (boolean), maxSeats=30 (number)
Empty vs unset: note="" (HEXISTS=1), missingNote=null (HEXISTS=0)</div>

<h4>Lời giải 2 — <code>02-encoding-bucketing-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 2: 02-encoding-bucketing-fixed.mjs
// Áp mẹo chia gáo (Instagram bucketing) cắt mạnh RAM cho 50.000 cảm biến IoT,
// khôi phục hash bị lật sang hashtable về lại listpack, và kiểm toán bằng MEMORY USAGE SAMPLES 0 + MEMORY DOCTOR.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const BUCKET_SIZE = 100; // Luôn nhỏ hơn hash-max-listpack-entries (128) để chừa biên an toàn

function bucketKey(id) {
  return &#96;labflow:iot:b:&#36;{Math.floor(id / BUCKET_SIZE)}&#96;;
}

function bucketField(id) {
  return String(id % BUCKET_SIZE);
}

function extractMetric(infoText, field) {
  const line = infoText.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith(&#96;&#36;{field}:&#96;));
  return line ? line.split(':')[1].trim() : 'N/A';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Inspect default listpack thresholds ===');
    const maxEntries = await redis.config('GET', 'hash-max-listpack-entries');
    const maxValue = await redis.config('GET', 'hash-max-listpack-value');
    console.log(&#96;&#36;{maxEntries[0]}=&#36;{maxEntries[1]}, &#36;{maxValue[0]}=&#36;{maxValue[1]}&#96;);

    console.log('&#92;n=== Step 2: 50,000 sensors — flat SET vs 100-per-hash bucketing ===');
    const N = 50_000;
    const pipeFlat = redis.pipeline();
    for (let i = 0; i &lt; N; i++) {
      pipeFlat.set(&#96;labflow:iot:&#36;{i}&#96;, &#96;t:24.&#36;{i % 10}|ok&#96;);
    }
    await pipeFlat.exec();
    const infoFlat = await redis.info('memory');
    const flatBytes = Number(extractMetric(infoFlat, 'used_memory'));
    const flatHuman = extractMetric(infoFlat, 'used_memory_human');
    const flatKeys = await redis.dbsize();

    await redis.flushdb();
    const pipeBucket = redis.pipeline();
    for (let i = 0; i &lt; N; i++) {
      pipeBucket.hset(bucketKey(i), bucketField(i), &#96;t:24.&#36;{i % 10}|ok&#96;);
    }
    await pipeBucket.exec();
    const infoBucket = await redis.info('memory');
    const bucketBytes = Number(extractMetric(infoBucket, 'used_memory'));
    const bucketHuman = extractMetric(infoBucket, 'used_memory_human');
    const bucketKeys = await redis.dbsize();
    const sampleEnc = await redis.object('ENCODING', bucketKey(0));
    const sampleMem = await redis.memory('USAGE', bucketKey(0), 'SAMPLES', 0);
    const readBack = await redis.hget(bucketKey(42317), bucketField(42317));

    console.log(&#96;Flat SET   : DBSIZE=&#36;{flatKeys}, used_memory=&#36;{flatHuman} (&#36;{flatBytes} bytes)&#96;);
    console.log(&#96;Bucket Hash: DBSIZE=&#36;{bucketKeys}, used_memory=&#36;{bucketHuman} (&#36;{bucketBytes} bytes), encoding=&#36;{sampleEnc}, bucket0=&#36;{sampleMem} bytes&#96;);
    console.log(&#96;Memory savings ratio: &#36;{(flatBytes / bucketBytes).toFixed(2)}x less RAM&#96;);
    console.log(&#96;Lookup sensor 42317 -&gt; key=&#36;{bucketKey(42317)}, field=&#36;{bucketField(42317)}, value="&#36;{readBack}"&#96;);

    console.log('&#92;n=== Step 3: Recover a promoted hashtable back to listpack ===');
    const badKey = 'labflow:bucket:promoted';
    await redis.hset(badKey, 's:1', 'ok', 's:2', 'ok', 's:bad', 'x'.repeat(100));
    const encBefore = await redis.object('ENCODING', badKey);
    const memBefore = await redis.memory('USAGE', badKey, 'SAMPLES', 0);

    // Lọc bỏ giá trị &gt; 64 byte, dựng lại vào khoá tạm rồi RENAME nguyên tử
    const raw = await redis.hgetall(badKey);
    const tmpKey = &#96;&#36;{badKey}:rebuild&#96;;
    const cleanEntries = Object.entries(raw).filter(([, v]) =&gt; Buffer.byteLength(v) &lt;= 64);
    await redis.hset(tmpKey, ...cleanEntries.flat());
    await redis.rename(tmpKey, badKey);
    const encAfter = await redis.object('ENCODING', badKey);
    const memAfter = await redis.memory('USAGE', badKey, 'SAMPLES', 0);
    console.log(&#96;Before rebuild: encoding=&#36;{encBefore}, memory=&#36;{memBefore} bytes&#96;);
    console.log(&#96;After rebuild : encoding=&#36;{encAfter}, memory=&#36;{memAfter} bytes (kept &#36;{cleanEntries.length} clean fields)&#96;);

    console.log('&#92;n=== Step 4: Rank culprits by MEMORY USAGE SAMPLES 0 + MEMORY DOCTOR ===');
    const manySmall = [];
    for (let i = 0; i &lt; 500; i++) manySmall.push(&#96;c:&#36;{i}&#96;, String(i));
    await redis.hset('labflow:hash:many_tiny', ...manySmall);
    const fewHuge = [];
    for (let i = 0; i &lt; 10; i++) fewHuge.push(&#96;blob:&#36;{i}&#96;, 'A'.repeat(20_000));
    await redis.hset('labflow:hash:few_huge', ...fewHuge);

    const candidates = ['labflow:iot:b:0', 'labflow:hash:many_tiny', 'labflow:hash:few_huge'];
    const ranked = [];
    for (const k of candidates) {
      const hlen = await redis.hlen(k);
      const mem = await redis.memory('USAGE', k, 'SAMPLES', 0);
      ranked.push({ key: k, hlen, mem });
    }
    ranked.sort((a, b) =&gt; b.mem - a.mem);
    for (const item of ranked) {
      console.log(&#96;  &#36;{item.key.padEnd(25)} HLEN=&#36;{String(item.hlen).padStart(4)}  MEMORY=&#36;{item.mem} bytes&#96;);
    }
    console.log(&#96;Top RAM culprit (what --memkeys finds): &#36;{ranked[0].key}&#96;);

    const infoFinal = await redis.info('memory');
    const fragRatio = extractMetric(infoFinal, 'mem_fragmentation_ratio');
    const overhead = extractMetric(infoFinal, 'used_memory_overhead');
    const doctorFirstLine = (await redis.memory('DOCTOR')).split('&#92;n')[0].trim();
    console.log(&#96;INFO memory: used_memory_overhead=&#36;{overhead} bytes, mem_fragmentation_ratio=&#36;{fragRatio}&#96;);
    console.log(&#96;MEMORY DOCTOR: &#36;{doctorFirstLine}&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Inspect default listpack thresholds ===
hash-max-listpack-entries=512, hash-max-listpack-value=64

=== Step 2: 50,000 sensors — flat SET vs 100-per-hash bucketing ===
Flat SET   : DBSIZE=50000, used_memory=4.81M (5048720 bytes)
Bucket Hash: DBSIZE=500, used_memory=1.72M (1802112 bytes), encoding=listpack, bucket0=1584 bytes
Memory savings ratio: 2.80x less RAM
Lookup sensor 42317 -&gt; key=labflow:iot:b:423, field=17, value="t:24.7|ok"

=== Step 3: Recover a promoted hashtable back to listpack ===
Before rebuild: encoding=hashtable, memory=400 bytes
After rebuild : encoding=listpack, memory=80 bytes (kept 2 clean fields)

=== Step 4: Rank culprits by MEMORY USAGE SAMPLES 0 + MEMORY DOCTOR ===
  labflow:hash:few_huge     HLEN=  10  MEMORY=205496 bytes
  labflow:hash:many_tiny    HLEN= 500  MEMORY=5168 bytes
  labflow:iot:b:0           HLEN= 100  MEMORY=1584 bytes
Top RAM culprit (what --memkeys finds): labflow:hash:few_huge
INFO memory: used_memory_overhead=915864 bytes, mem_fragmentation_ratio=12.18
MEMORY DOCTOR: Hi Sam, this instance is empty or is using very little memory, my issues detector can't be used in these conditions. Please, leave for your mission on Earth and fill it with some data. The new Sam and I will be back to our programming as soon as I finished rebooting.</div>

<h4>Lời giải 3 — <code>03-modeling-objects.mjs</code></h4>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 3: 03-modeling-objects.mjs
// Bài 5.3: đo 3 mô hình lưu đối tượng (JSON / Hash / khoá rời),
// áp bảng quyết định 3 câu hỏi, làm phẳng đối tượng lồng nhau và chuẩn hoá đặt tên khoá.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

function chooseObjectModel(w) {
  if (w.isArray) return 'separate_set_or_list';
  if (w.perFieldTtl) return w.redisVersion &gt;= 7.4 ? 'hash_with_hexpire' : 'split_keys';
  if (w.deepNested &amp;&amp; !w.partialWrite) return 'json_string';
  if (w.partialWrite || w.partialRead) return 'hash';
  return 'json_string';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();

    console.log('=== Step 1: Same student profile in 3 native models (measured) ===');
    const profile = {
      id: '1042',
      name: 'Cuong',
      email: 'c@example.com',
      plan: 'pro',
      bio: 'Backend student at FPTU',
      logins: '37',
    };

    // A: JSON string
    await redis.set('labflow:u:json:1042', JSON.stringify(profile));
    const jsonEnc = await redis.object('ENCODING', 'labflow:u:json:1042');
    const jsonMem = await redis.memory('USAGE', 'labflow:u:json:1042', 'SAMPLES', 0);

    // B: Hash
    await redis.hset('labflow:u:hash:1042', profile);
    const hashEnc = await redis.object('ENCODING', 'labflow:u:hash:1042');
    const hashMem = await redis.memory('USAGE', 'labflow:u:hash:1042', 'SAMPLES', 0);

    // C: Split keys (mỗi trường 1 khoá)
    let splitTotal = 0;
    const splitEncs = new Set();
    for (const [k, v] of Object.entries(profile)) {
      const sk = &#96;labflow:u:split:1042:&#36;{k}&#96;;
      await redis.set(sk, v);
      splitEncs.add(await redis.object('ENCODING', sk));
      splitTotal += await redis.memory('USAGE', sk, 'SAMPLES', 0);
    }

    console.log(&#96;A) JSON string : encoding=&#36;{jsonEnc.padEnd(10)} memory=&#36;{jsonMem} bytes (1 key)&#96;);
    console.log(&#96;B) Hash        : encoding=&#36;{hashEnc.padEnd(10)} memory=&#36;{hashMem} bytes (1 key)&#96;);
    console.log(&#96;C) Split keys  : encodings=[&#36;{[...splitEncs].join(',')}] memory=&#36;{splitTotal} bytes (&#36;{Object.keys(profile).length} keys)&#96;);

    // Khi 1 trường vượt 64 byte -&gt; Hash lật sang hashtable
    await redis.hset('labflow:u:hash:1042', 'bio', 'B'.repeat(90));
    const hashBigEnc = await redis.object('ENCODING', 'labflow:u:hash:1042');
    const hashBigMem = await redis.memory('USAGE', 'labflow:u:hash:1042', 'SAMPLES', 0);
    console.log(&#96;B') Hash with 90B bio: encoding=&#36;{hashBigEnc}, memory=&#36;{hashBigMem} bytes&#96;);

    console.log('&#92;n=== Step 2: Decision matrix on 5 real LabFlow entities ===');
    const cases = [
      { name: 'User session (token expires separately, Redis 7.4)', input: { partialRead: true, partialWrite: true, perFieldTtl: true, deepNested: false, isArray: false, redisVersion: 7.4 }, expected: 'hash_with_hexpire' },
      { name: 'User session on legacy Redis 7.0', input: { partialRead: true, partialWrite: true, perFieldTtl: true, deepNested: false, isArray: false, redisVersion: 7.0 }, expected: 'split_keys' },
      { name: 'Immutable 3-level nested syllabus cache (whole GET)', input: { partialRead: false, partialWrite: false, perFieldTtl: false, deepNested: true, isArray: false, redisVersion: 7.4 }, expected: 'json_string' },
      { name: 'Lab room status (worker updates temp, admin updates status)', input: { partialRead: true, partialWrite: true, perFieldTtl: false, deepNested: false, isArray: false, redisVersion: 7.4 }, expected: 'hash' },
      { name: 'Room equipment tag list', input: { partialRead: false, partialWrite: true, perFieldTtl: false, deepNested: false, isArray: true, redisVersion: 7.4 }, expected: 'separate_set_or_list' },
    ];
    let allMatched = true;
    for (const c of cases) {
      const got = chooseObjectModel(c.input);
      const ok = got === c.expected;
      if (!ok) allMatched = false;
      console.log(&#96;  [&#36;{ok ? 'OK' : 'DIFF'}] &#36;{c.name} -&gt; &#36;{got}&#96;);
    }
    console.log(&#96;allMatched=&#36;{allMatched}&#96;);

    console.log('&#92;n=== Step 3: Flattening nested specs (dotted fields vs JSON field) + Set for tags ===');
    const roomKey = 'labflow:room:A101';
    await redis.hset(
      roomKey,
      'name', 'IoT Lab A101',
      'specs.cpu', 'i7-13700',
      'specs.ramGb', '32',
      'specs.gpu', 'RTX4060',
      'specs_json', JSON.stringify({ cpu: 'i7-13700', ramGb: 32, gpu: 'RTX4060' }),
    );
    // Cập nhật 1 thuộc tính con nguyên tử trên cách 1 (dấu chấm)
    await redis.hset(roomKey, 'specs.ramGb', '64');
    const [, matchedSpecFields] = await redis.call('HSCAN', roomKey, '0', 'MATCH', 'specs.*', 'NOVALUES');
    const specVals = await redis.hmget(roomKey, 'specs.cpu', 'specs.ramGb', 'specs.gpu');
    const jsonSub = JSON.parse(await redis.hget(roomKey, 'specs_json'));

    // Mảng tags tách sang Set riêng (không dùng tags.0, tags.1)
    await redis.sadd('labflow:room:A101:tags', 'iot', 'soldering', 'oscilloscope');
    const hasIot = await redis.sismember('labflow:room:A101:tags', 'iot');
    console.log(&#96;Dotted fields via HSCAN MATCH "specs.*" NOVALUES: [&#36;{matchedSpecFields.sort().join(', ')}]&#96;);
    console.log(&#96;HMGET specs.* after atomic RAM upgrade: [&#36;{specVals.join(', ')}]&#96;);
    console.log(&#96;JSON sub-field specs_json.ramGb (untouched): &#36;{jsonSub.ramGb}&#96;);
    console.log(&#96;Separate Set labflow:room:A101:tags SISMEMBER iot=&#36;{hasIot}, SCARD=&#36;{await redis.scard('labflow:room:A101:tags')}&#96;);

    console.log('&#92;n=== Step 4: Consistent key schema (type:id:aspect + v2 migration + tmp:) ===');
    await redis.hset('labflow:user:1042', 'name', 'Cuong');
    await redis.hset('labflow:user:1042:prefs', 'theme', 'dark');
    await redis.sadd('labflow:user:1042:roles', 'student', 'lab_monitor');
    await redis.hset('labflow:user:v2:1042', 'fullName', 'Thai Cuong', 'schema', '2');
    await redis.set('tmp:export:99', 'in-progress', 'EX', 300);

    const foundUser1042 = [];
    let cursor = '0';
    do {
      const [next, keys] = await redis.scan(cursor, 'MATCH', 'labflow:user:1042*', 'COUNT', 100);
      cursor = next;
      foundUser1042.push(...keys);
    } while (cursor !== '0');
    foundUser1042.sort();
    console.log(&#96;SCAN MATCH "labflow:user:1042*" -&gt; [&#36;{foundUser1042.join(', ')}]&#96;);
    console.log(&#96;Versioned key v2 exists=&#36;{await redis.exists('labflow:user:v2:1042')}, tmp: key TTL=&#36;{await redis.ttl('tmp:export:99')}s&#96;);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Same student profile in 3 native models (measured) ===
A) JSON string : encoding=raw        memory=176 bytes (1 key)
B) Hash        : encoding=listpack   memory=160 bytes (1 key)
C) Split keys  : encodings=[int,embstr] memory=368 bytes (6 keys)
B') Hash with 90B bio: encoding=hashtable, memory=584 bytes

=== Step 2: Decision matrix on 5 real LabFlow entities ===
  [OK] User session (token expires separately, Redis 7.4) -&gt; hash_with_hexpire
  [OK] User session on legacy Redis 7.0 -&gt; split_keys
  [OK] Immutable 3-level nested syllabus cache (whole GET) -&gt; json_string
  [OK] Lab room status (worker updates temp, admin updates status) -&gt; hash
  [OK] Room equipment tag list -&gt; separate_set_or_list
allMatched=true

=== Step 3: Flattening nested specs (dotted fields vs JSON field) + Set for tags ===
Dotted fields via HSCAN MATCH "specs.*" NOVALUES: [specs.cpu, specs.gpu, specs.ramGb]
HMGET specs.* after atomic RAM upgrade: [i7-13700, 64, RTX4060]
JSON sub-field specs_json.ramGb (untouched): 32
Separate Set labflow:room:A101:tags SISMEMBER iot=1, SCARD=3

=== Step 4: Consistent key schema (type:id:aspect + v2 migration + tmp:) ===
SCAN MATCH "labflow:user:1042*" -&gt; [labflow:user:1042, labflow:user:1042:prefs, labflow:user:1042:roles]
Versioned key v2 exists=1, tmp: key TTL=300s</div>

<h4>Lời giải 4 — <code>04-hexpire-field-ttl-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 4: 04-hexpire-field-ttl-fixed.mjs
// Bài 5.4: kiểm phiên bản &gt;= 7.4 chống fail-open, đọc đủ 5 mã trả về HEXPIRE/HTTL/HPERSIST,
// bắt sự kiện hexpired + del khi trường cuối hết hạn, và dựng 3 khuôn mở khoá bởi 7.4.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function assertRedisSupportsHexpire(redis) {
  const info = await redis.info('server');
  const line = info.split(/&#92;r?&#92;n/).find((l) =&gt; l.startsWith('redis_version:'));
  const version = line ? line.split(':')[1].trim() : '0.0.0';
  const [major, minor] = version.split('.').map(Number);
  if (major &lt; 7 || (major === 7 &amp;&amp; minor &lt; 4)) {
    throw new Error(&#96;Redis &#36;{version} does not support HEXPIRE (requires &gt;= 7.4)&#96;);
  }
  return version;
}

function classifyHttl(code) {
  if (code === -2) return 'missing';
  if (code === -1) return 'persistent';
  return 'expiring';
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const sub = redis.duplicate();
  try {
    await redis.flushdb();

    console.log('=== Step 1: Fail-fast server version guard (&gt;= 7.4) ===');
    const ver = await assertRedisSupportsHexpire(redis);
    console.log(&#96;Verified redis_version=&#36;{ver} (&gt;= 7.4, HEXPIRE supported)&#96;);

    console.log('&#92;n=== Step 2: All 5 return codes + NX/XX/GT/LT + HPERSIST + listpackex ===');
    const sKey = 'labflow:sess:s1';
    await redis.hset(sKey, 'user', '1042', 'token', 't_9f2a', 'csrf', 'c_11b8', 'temp', 'drop');
    const rSetToken = await redis.hexpire(sKey, 1800, 'FIELDS', 1, 'token');
    const rSetCsrf = await redis.hexpire(sKey, 600, 'FIELDS', 1, 'csrf');
    const encWithTtl = await redis.object('ENCODING', sKey);

    // Điều kiện (mỗi lệnh chỉ nhận MỘT cờ: NX | XX | GT | LT)
    const rNx = await redis.hexpire(sKey, 300, 'NX', 'FIELDS', 1, 'token'); // 0: đã có TTL
    const rGtUp = await redis.hexpire(sKey, 3600, 'GT', 'FIELDS', 1, 'token'); // 1: 3600 &gt; 1800 -&gt; kéo dài
    const rGtDown = await redis.hexpire(sKey, 100, 'GT', 'FIELDS', 1, 'token'); // 0: 100 &lt; 3600 -&gt; từ chối
    const rGtImmortal = await redis.hexpire(sKey, 3600, 'GT', 'FIELDS', 1, 'user'); // 0: không TTL = vô cực -&gt; GT không đụng

    // Trường thiếu (-2), khoá thiếu (-2), và khoá sai kiểu (WRONGTYPE)
    const rMissingField = await redis.hexpire(sKey, 60, 'FIELDS', 1, 'nosuchfield');
    const rMissingKey = await redis.hexpire('labflow:sess:nosuchkey', 60, 'FIELDS', 1, 'token');
    await redis.set('labflow:str:wrong', 'hello');
    let wrongTypeErr = '';
    try {
      await redis.hexpire('labflow:str:wrong', 60, 'FIELDS', 1, 'token');
    } catch (err) {
      wrongTypeErr = err.message;
    }

    // 0 giây -&gt; xoá ngay (mã 2); HPERSIST -&gt; gỡ hạn an toàn (HTTL thành -1)
    const rImmediateDel = await redis.hexpire(sKey, 0, 'FIELDS', 1, 'temp');
    const tempExists = await redis.hexists(sKey, 'temp');
    const rPersist = await redis.hpersist(sKey, 'FIELDS', 1, 'csrf');
    const ttls = await redis.httl(sKey, 'FIELDS', 4, 'token', 'csrf', 'user', 'nosuchfield');

    console.log(&#96;HEXPIRE set token=[&#36;{rSetToken}], csrf=[&#36;{rSetCsrf}], encoding=&#36;{encWithTtl}&#96;);
    console.log(&#96;Conditions: NX(has TTL)=[&#36;{rNx}], GT 3600=[&#36;{rGtUp}], GT 100=[&#36;{rGtDown}], GT on no-TTL user=[&#36;{rGtImmortal}]&#96;);
    console.log(&#96;Missing field=[&#36;{rMissingField}], missing key=[&#36;{rMissingKey}], wrong type="&#36;{wrongTypeErr}"&#96;);
    console.log(&#96;HEXPIRE 0 temp=[&#36;{rImmediateDel}] (HEXISTS=&#36;{tempExists}); HPERSIST csrf=[&#36;{rPersist}]&#96;);
    const names = ['token', 'csrf', 'user', 'nosuchfield'];
    for (let i = 0; i &lt; names.length; i++) {
      console.log(&#96;  HTTL &#36;{names[i].padEnd(11)} -&gt; &#36;{String(ttls[i]).padStart(4)} (&#36;{classifyHttl(ttls[i])})&#96;);
    }

    console.log('&#92;n=== Step 3: Last-field expiry deletes key + fires hexpired &amp; del events ===');
    await redis.config('SET', 'notify-keyspace-events', 'KEAg');
    const events = [];
    await sub.psubscribe('__keyevent@0__:*');
    sub.on('pmessage', (_pattern, channel, message) =&gt; {
      const ev = channel.split(':')[1];
      if (ev === 'hexpired' || ev === 'del' || ev === 'expired') {
        events.push(&#96;&#36;{ev}:&#36;{message}&#96;);
      }
    });

    await redis.hset('labflow:ephemeral', 'only', 'val');
    await redis.hpexpire('labflow:ephemeral', 200, 'FIELDS', 1, 'only');
    const existsBefore = await redis.exists('labflow:ephemeral');
    await new Promise((r) =&gt; setTimeout(r, 450));
    const existsAfter = await redis.exists('labflow:ephemeral');
    const typeAfter = await redis.type('labflow:ephemeral');
    console.log(&#96;Before expiry: EXISTS=&#36;{existsBefore}; After 450ms: EXISTS=&#36;{existsAfter}, TYPE=&#36;{typeAfter}&#96;);
    console.log(&#96;Captured keyevent notifications: [&#36;{events.join(', ')}]&#96;);

    console.log('&#92;n=== Step 4: Three patterns unlocked by HEXPIRE ===');
    // (a) Bộ đệm chia gáo có TTL độc lập từng mục
    await redis.hset('labflow:cache:b:0', 'item:1', '{"v":1}', 'item:2', '{"v":2}');
    await redis.hexpire('labflow:cache:b:0', 300, 'FIELDS', 1, 'item:1');
    await redis.hexpire('labflow:cache:b:0', 60, 'FIELDS', 1, 'item:2');
    const cacheTtls = await redis.httl('labflow:cache:b:0', 'FIELDS', 2, 'item:1', 'item:2');
    console.log(&#96;(a) Bucketed cache per-item HTTL: item:1=&#36;{cacheTtls[0]}s, item:2=&#36;{cacheTtls[1]}s&#96;);

    // (b) Gáo rate-limit tự dọn bằng HINCRBY + HEXPIRE NX
    const rlKey = 'labflow:rl:user:1042';
    const minBucket = 'min:202612061900';
    const c1 = await redis.hincrby(rlKey, minBucket, 1);
    const rlNx1 = await redis.hexpire(rlKey, 120, 'NX', 'FIELDS', 1, minBucket);
    const c2 = await redis.hincrby(rlKey, minBucket, 1);
    const rlNx2 = await redis.hexpire(rlKey, 120, 'NX', 'FIELDS', 1, minBucket);
    console.log(&#96;(b) Rate-limit bucket: count=&#36;{c1}-&gt;&#36;{c2}, HEXPIRE NX=[&#36;{rlNx1}]-&gt;[&#36;{rlNx2}]&#96;);

    // (c) Cờ tính năng hẹn ngày hết hạn tuyệt đối bằng HEXPIREAT + HEXPIRETIME
    const expireAt = Math.floor(Date.now() / 1000) + 3600;
    await redis.hset('labflow:flags', 'ai-assistant-beta', '1');
    const rAt = await redis.hexpireat('labflow:flags', expireAt, 'FIELDS', 1, 'ai-assistant-beta');
    const [storedAt] = await redis.hexpiretime('labflow:flags', 'FIELDS', 1, 'ai-assistant-beta');
    console.log(&#96;(c) Scheduled flag: HEXPIREAT=[&#36;{rAt}], HEXPIRETIME matches target=&#36;{storedAt === expireAt}&#96;);
  } finally {
    await sub.quit();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Step 1: Fail-fast server version guard (&gt;= 7.4) ===
Verified redis_version=8.2.2 (&gt;= 7.4, HEXPIRE supported)

=== Step 2: All 5 return codes + NX/XX/GT/LT + HPERSIST + listpackex ===
HEXPIRE set token=[1], csrf=[1], encoding=listpackex
Conditions: NX(has TTL)=[0], GT 3600=[1], GT 100=[0], GT on no-TTL user=[0]
Missing field=[-2], missing key=[-2], wrong type="WRONGTYPE Operation against a key holding the wrong kind of value"
HEXPIRE 0 temp=[2] (HEXISTS=0); HPERSIST csrf=[1]
  HTTL token       -&gt; 3600 (expiring)
  HTTL csrf        -&gt;   -1 (persistent)
  HTTL user        -&gt;   -1 (persistent)
  HTTL nosuchfield -&gt;   -2 (missing)

=== Step 3: Last-field expiry deletes key + fires hexpired &amp; del events ===
Before expiry: EXISTS=1; After 450ms: EXISTS=0, TYPE=none
Captured keyevent notifications: [hexpired:labflow:ephemeral, del:labflow:ephemeral]

=== Step 4: Three patterns unlocked by HEXPIRE ===
(a) Bucketed cache per-item HTTL: item:1=300s, item:2=60s
(b) Rate-limit bucket: count=1-&gt;2, HEXPIRE NX=[1]-&gt;[0]
(c) Scheduled flag: HEXPIREAT=[1], HEXPIRETIME matches target=true</div>

<h4>Lời giải 5 — <code>05-hash-patterns-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 5: 05-hash-patterns-fixed.mjs
// Bài 5.5: 4 khuôn Hash chuẩn production cho LabFlow:
//   (1) Kho phiên có hạn trượt + chỉ mục ngược có TTL + HEXPIRE cho CSRF + revokeAll
//   (2) Giỏ mượn thiết bị an toàn hai tab + kẹp số lượng không xuống âm (script Lua ngắn, dẫn sang Ch.7)
//   (3) Hash bộ đếm theo ngày có danh sách chiều bị chặn trên + EXPIRE NX 90 ngày + listpack
//   (4) Cấu hình nạp nóng không deploy (mặc định trong mã + === '1' + duplicate() + fallback)
import crypto from 'node:crypto';
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);
const SESSION_TTL = 1800;
const REV_INDEX_TTL = 86400;
const CART_TTL = 604800;
const STATS_TTL = 7776000;

// Script Lua ngắn (vài dòng) kẹp số lượng giỏ hàng nguyên tử (chi tiết Lua học ở Chương 7)
const CART_ADJUST_LUA = &#96;
local q = redis.call('HINCRBY', KEYS[1], ARGV[1], tonumber(ARGV[2]))
if q &lt;= 0 then
  redis.call('HDEL', KEYS[1], ARGV[1])
  return 0
end
return q
&#96;;

const ALLOWED_STATS_DIMS = new Set(['bookings', 'checkins', 'type:iot', 'type:ai', 'deposit_vnd']);

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  const sub = redis.duplicate();
  try {
    await redis.flushdb();

    console.log('=== Pattern 1: Revocable Session Store + sliding expiry + HEXPIRE csrf ===');
    async function createSession(userId, ip) {
      const sid = crypto.randomUUID().slice(0, 8);
      const sKey = &#96;labflow:sess:&#36;{sid}&#96;;
      const idxKey = &#96;labflow:user:&#36;{userId}:sessions&#96;;
      await redis.multi()
        .hset(sKey, 'user', String(userId), 'ip', ip, 'csrf', &#96;c_&#36;{sid}&#96;)
        .expire(sKey, SESSION_TTL)
        .sadd(idxKey, sid)
        .expire(idxKey, REV_INDEX_TTL)
        .exec();
      await redis.hexpire(sKey, 900, 'FIELDS', 1, 'csrf');
      return sid;
    }

    async function readSession(sid) {
      const sKey = &#96;labflow:sess:&#36;{sid}&#96;;
      const res = await redis.multi()
        .hmget(sKey, 'user', 'ip')
        .expire(sKey, SESSION_TTL)
        .exec();
      const fields = res[0][1];
      if (!fields || !fields[0]) return null;
      return { userId: Number(fields[0]), ip: fields[1] };
    }

    async function revokeAll(userId) {
      const idxKey = &#96;labflow:user:&#36;{userId}:sessions&#96;;
      const sids = await redis.smembers(idxKey);
      if (sids.length) await redis.del(...sids.map((s) =&gt; &#96;labflow:sess:&#36;{s}&#96;));
      await redis.del(idxKey);
      return sids.length;
    }

    const sid1 = await createSession(1042, '10.0.0.1');
    const sid2 = await createSession(1042, '10.0.0.2');
    const sessInfo = await readSession(sid1);
    const [csrfTtl] = await redis.httl(&#96;labflow:sess:&#36;{sid1}&#96;, 'FIELDS', 1, 'csrf');
    const idxTtl = await redis.ttl('labflow:user:1042:sessions');
    console.log(&#96;Created 2 sessions; readSession(sid1)=&#36;{JSON.stringify(sessInfo)}, csrf HTTL=&#36;{csrfTtl}s, reverseIndex TTL=&#36;{idxTtl}s&#96;);
    const revokedCount = await revokeAll(1042);
    const afterRevoke = await readSession(sid1);
    console.log(&#96;revokeAll(1042) removed &#36;{revokedCount} sessions; readSession(sid1)=&#36;{afterRevoke}, indexExists=&#36;{await redis.exists('labflow:user:1042:sessions')}&#96;);

    console.log('&#92;n=== Pattern 2: Concurrent Borrow Cart (never goes negative) ===');
    const cartKey = 'labflow:cart:1042';
    // Hai tab thêm hai kit khác nhau cùng lúc
    await Promise.all([
      redis.eval(CART_ADJUST_LUA, 1, cartKey, 'kit:arduino', 2),
      redis.eval(CART_ADJUST_LUA, 1, cartKey, 'kit:oscilloscope', 1),
    ]);
    await redis.expire(cartKey, CART_TTL);
    const qtyAfterDec = await redis.eval(CART_ADJUST_LUA, 1, cartKey, 'kit:oscilloscope', -5);
    console.log(&#96;Adjust kit:oscilloscope by -5 returned=&#36;{qtyAfterDec} (auto-HDEL instead of -4!)&#96;);
    console.log(&#96;Cart contents=&#36;{JSON.stringify(await redis.hgetall(cartKey))}, TTL=&#36;{await redis.ttl(cartKey)}s&#96;);

    console.log('&#92;n=== Pattern 3: Bounded Daily Analytics Hash (safe HGETALL) ===');
    const statsKey = 'labflow:stats:2026-12-06';
    async function recordMetric(dim, delta, isFloat = false) {
      if (!ALLOWED_STATS_DIMS.has(dim)) return false;
      if (isFloat) await redis.hincrbyfloat(statsKey, dim, delta);
      else await redis.hincrby(statsKey, dim, delta);
      await redis.expire(statsKey, STATS_TTL, 'NX');
      return true;
    }

    await recordMetric('bookings', 12);
    await recordMetric('checkins', 10);
    await recordMetric('type:iot', 7);
    await recordMetric('type:ai', 5);
    await recordMetric('deposit_vnd', 150.5, true);
    const rejectedUserUrl = await recordMetric('path:/rooms?q=arbitrary', 1);
    const statsAll = await redis.hgetall(statsKey);
    const statsEnc = await redis.object('ENCODING', statsKey);
    const statsTtl = await redis.ttl(statsKey);
    console.log(&#96;Rejected unbounded dimension path:*? &#36;{!rejectedUserUrl}&#96;);
    console.log(&#96;Daily stats (&#36;{statsEnc}, TTL=&#36;{statsTtl}s): &#36;{JSON.stringify(statsAll)}&#96;);

    console.log('&#92;n=== Pattern 4: Hot-Reloadable Config (code defaults + duplicate sub + fallback) ===');
    const cfgKey = 'labflow:config:app';
    let appConfig = {};

    async function loadConfig() {
      const raw = await redis.hgetall(cfgKey);
      appConfig = {
        maxUploadMb: Number(raw.maxUploadMb ?? 25),
        signupsOpen: raw.signupsOpen === '1',
        bannerText: raw.bannerText ?? '',
      };
      return appConfig;
    }

    // 4a. Khởi động trên Redis rỗng -&gt; dùng giá trị mặc định trong mã
    await loadConfig();
    console.log(&#96;Boot on empty Redis (code defaults): &#36;{JSON.stringify(appConfig)}&#96;);

    // 4b. Bật thông báo không gian khoá Kh và nghe trên kết nối riêng redis.duplicate()
    await redis.config('SET', 'notify-keyspace-events', 'Kh');
    let reloadHits = 0;
    const reloaded = new Promise((resolve) =&gt; {
      sub.on('pmessage', async () =&gt; {
        await loadConfig();
        reloadHits++;
        if (reloadHits === 1) resolve();
      });
    });
    await sub.psubscribe(&#96;__keyspace@0__:&#36;{cfgKey}&#96;);

    await redis.hset(cfgKey, 'maxUploadMb', '50', 'signupsOpen', '1', 'bannerText', 'LabFlow maintenance Sunday');
    await reloaded;
    console.log(&#96;After live HSET (via keyspace notification, hits=&#36;{reloadHits}): &#36;{JSON.stringify(appConfig)}&#96;);

    // 4c. Giả lập lỡ tin Pub/Sub khi mất kết nối -&gt; bộ nạp định kỳ (fallback) vẫn kéo lại đúng
    await sub.punsubscribe(&#96;__keyspace@0__:&#36;{cfgKey}&#96;);
    await redis.hset(cfgKey, 'signupsOpen', '0'); // Pub/Sub bỏ lỡ sự kiện này
    await loadConfig(); // Periodic fallback timer gọi lại loadConfig()
    console.log(&#96;After missed Pub/Sub event + periodic fallback loadConfig(): &#36;{JSON.stringify(appConfig)}&#96;);
  } finally {
    await sub.quit();
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">=== Pattern 1: Revocable Session Store + sliding expiry + HEXPIRE csrf ===
Created 2 sessions; readSession(sid1)={"userId":1042,"ip":"10.0.0.1"}, csrf HTTL=900s, reverseIndex TTL=86400s
revokeAll(1042) removed 2 sessions; readSession(sid1)=null, indexExists=0

=== Pattern 2: Concurrent Borrow Cart (never goes negative) ===
Adjust kit:oscilloscope by -5 returned=0 (auto-HDEL instead of -4!)
Cart contents={"kit:arduino":"2"}, TTL=604800s

=== Pattern 3: Bounded Daily Analytics Hash (safe HGETALL) ===
Rejected unbounded dimension path:*? true
Daily stats (listpack, TTL=7776000s): {"bookings":"12","checkins":"10","type:iot":"7","type:ai":"5","deposit_vnd":"150.5"}

=== Pattern 4: Hot-Reloadable Config (code defaults + duplicate sub + fallback) ===
Boot on empty Redis (code defaults): {"maxUploadMb":25,"signupsOpen":false,"bannerText":""}
After live HSET (via keyspace notification, hits=1): {"maxUploadMb":50,"signupsOpen":true,"bannerText":"LabFlow maintenance Sunday"}
After missed Pub/Sub event + periodic fallback loadConfig(): {"maxUploadMb":50,"signupsOpen":false,"bannerText":"LabFlow maintenance Sunday"}</div>

<h4>Lời giải 6 — <code>06-incident-pr-audit-fixed.mjs</code></h4>
<pre><code class="language-javascript">// Lời giải Nhiệm vụ 6: 06-incident-pr-audit-fixed.mjs
// Vá trọn 4 lỗi âm thầm Chương 5 trong PR staging của LabFlow.
import Redis from 'ioredis';

const PORT = Number(process.env.REDIS_PORT ?? 6379);

async function runFixedPR(redis) {
  // --- Vá nhóm A (Bài 5.1): lưu '0'/'1' và ép kiểu tập trung bằng === '1' ---
  await redis.hset('labflow:pr:cfg', 'maintenanceMode', '0');
  const rawCfg = await redis.hgetall('labflow:pr:cfg');
  const maintenanceOn = rawCfg.maintenanceMode === '1';

  // --- Vá nhóm B (Bài 5.2): BUCKET = 100 (&lt; 128) và giá trị gọn &lt;= 64 byte ---
  const BUCKET = 100;
  const bKey = &#96;labflow:pr:dev:b:&#36;{Math.floor(10 / BUCKET)}&#96;;
  await redis.hset(bKey, '10', 'ok|fw:2.1');
  const bEnc = await redis.object('ENCODING', bKey);

  // --- Vá nhóm C (Bài 5.4): gỡ TTL bằng HPERSIST và tách rõ HTTL -1 vs -2 ---
  const sessKey = 'labflow:pr:sess:99';
  await redis.hset(sessKey, 'user', '1042', 'pin', '9999');
  await redis.hexpire(sessKey, 600, 'FIELDS', 1, 'pin');
  await redis.hpersist(sessKey, 'FIELDS', 1, 'pin');
  const pinExists = await redis.hexists(sessKey, 'pin');
  const [userTtl] = await redis.httl(sessKey, 'FIELDS', 1, 'user');
  const userState = userTtl === -2 ? 'missing' : userTtl === -1 ? 'persistent' : 'expiring';

  // --- Vá nhóm D (Bài 5.5): chỉ ghi chiều cố định + tạo chỉ mục ngược có TTL ---
  const statsKey = 'labflow:pr:stats:2026-12-06';
  const ALLOWED = new Set(['visits', 'bookings', 'ref:direct', 'ref:search', 'ref:other']);
  const pipe = redis.pipeline();
  for (let i = 0; i &lt; 600; i++) {
    const dim = i % 3 === 0 ? 'ref:direct' : i % 3 === 1 ? 'ref:search' : 'ref:other';
    if (ALLOWED.has(dim)) pipe.hincrby(statsKey, dim, 1);
  }
  pipe.expire(statsKey, 7776000, 'NX');
  pipe.sadd('labflow:pr:user:1042:sessions', '99');
  pipe.expire('labflow:pr:user:1042:sessions', 86400);
  await pipe.exec();

  const statsEnc = await redis.object('ENCODING', statsKey);
  const reverseIdxTtl = await redis.ttl('labflow:pr:user:1042:sessions');

  return { maintenanceOn, bEnc, pinExists, userState, statsEnc, reverseIdxTtl };
}

async function main() {
  const redis = new Redis({ host: '127.0.0.1', port: PORT });
  try {
    await redis.flushdb();
    const res = await runFixedPR(redis);
    const checks = [
      ['Check 1 (5.1 boolean string)', res.maintenanceOn === false, &#96;maintenanceOn=&#36;{res.maintenanceOn}&#96;],
      ['Check 2 (5.2 bucket listpack)', res.bEnc === 'listpack', &#96;encoding=&#36;{res.bEnc}&#96;],
      ['Check 3 (5.4 HPERSIST &amp; HTTL)', res.pinExists === 1 &amp;&amp; res.userState === 'persistent', &#96;pinExists=&#36;{res.pinExists}, userState=&#36;{res.userState}&#96;],
      ['Check 4 (5.5 bounded stats + rev index TTL)', res.statsEnc === 'listpack' &amp;&amp; res.reverseIdxTtl &gt; 0, &#96;statsEnc=&#36;{res.statsEnc}, reverseIdxTtl=&#36;{res.reverseIdxTtl}&#96;],
    ];
    let passed = 0;
    for (const [label, ok, detail] of checks) {
      if (ok) passed++;
      console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label} -&gt; &#36;{detail}&#96;);
    }
    console.log(&#96;Audit result: &#36;{passed}/&#36;{checks.length} passed&#96;);
    if (passed !== checks.length) process.exit(1);
  } finally {
    await redis.quit();
  }
}

main().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<div class="out">[PASS] Check 1 (5.1 boolean string) -&gt; maintenanceOn=false
[PASS] Check 2 (5.2 bucket listpack) -&gt; encoding=listpack
[PASS] Check 3 (5.4 HPERSIST &amp; HTTL) -&gt; pinExists=1, userState=persistent
[PASS] Check 4 (5.5 bounded stats + rev index TTL) -&gt; statsEnc=listpack, reverseIdxTtl=86400
Audit result: 4/4 passed</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Bộ đệm chia gáo có TTL độc lập từng mục (ghép 5.2 + 5.4):</strong> Mở rộng 50.000 cảm biến ở Nhiệm vụ 2 sao cho cảm biến ID chẵn hết hạn sau 300s còn ID lẻ hết hạn sau 60s bằng pipeline <code>HEXPIRE</code>. Đo <code>OBJECT ENCODING</code> (<code>listpackex</code>) và tỉ lệ RAM thật so với 50.000 khoá <code>SET ... EX</code> phẳng — lưu ý <code>listpackex</code> có thêm metadata TTL từng trường so với <code>listpack</code> thường, trong khi bản khoá phẳng cũng gánh thêm bảng expire cho 50.000 khoá. <strong>Đạt khi:</strong> Mọi gáo giữ mã hoá <code>listpackex</code>, <code>HTTL</code> trả ~300s và ~60s cho hai trường kề nhau trong cùng một gáo, và bạn đo, báo cáo tỉ lệ tiết kiệm RAM thật (đã chạy kiểm chứng trên Redis 8.2.2 đạt ~2,67&times;: <code>2.23M</code> so với <code>5.94M</code>, mỗi gáo 100 trường <code>listpackex</code> tốn <code>2.640 B</code> so với <code>1.584 B</code> khi không đặt TTL).</li>
  <li><strong>Script di trú không gián đoạn từ v1 sang v2 (5.3 + 2.3):</strong> Viết bộ di trú chạy theo con trỏ <code>SCAN ... MATCH "labflow:user:[0-9]*"</code> chép từng Hash v1 sang <code>labflow:user:v2:&lt;id&gt;</code> với tên trường mới, giữ nguyên TTL còn lại (<code>PTTL</code> + <code>PEXPIRE</code>), không xoá v1 trước khi kiểm chứng xong. <strong>Đạt khi:</strong> Chạy lại bộ di trú hai lần cho kết quả luỹ đẳng (idempotent) và giữ TTL sai lệch dưới 1 giây.</li>
  <li><strong>Đọc-rồi-đặt-hạn &amp; đọc-rồi-xoá nguyên tử của Redis 8.0+ (<code>HGETEX</code> &amp; <code>HGETDEL</code>):</strong> Nếu máy bạn chạy Redis 8.0+ (kiểm bằng <code>INFO server</code> — lưu ý hai lệnh này CHƯA có trên Redis 7.4!), tự thêm một hàm xác thực mã OTP dùng một lần (lưu mã bằng <code>HSET otp:&lt;uid&gt; code ...</code> kèm <code>HEXPIRE</code>, rồi đọc và tiêu huỷ ngay trong một lệnh nguyên tử bằng <code>HGETDEL</code>) và nâng cấp bước đọc phiên hạn trượt ở Nhiệm vụ 5 bằng <code>HGETEX</code>. <strong>Đạt khi:</strong> Hai lệnh <code>HGETDEL</code> bắn song song bằng <code>Promise.all</code> lên cùng một trường OTP chỉ giao mã cho đúng một bên và trả <code>null</code> cho bên còn lại.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Ứng với việc gì ở công ty:</strong> Trong hệ thống Express/NestJS/Spring Boot thực tế, Redis Hash gánh kho phiên đăng nhập sau load balancer, giỏ hàng/giỏ đặt lịch, bảng cờ tính năng đổi nóng theo từng tenant, bộ đệm dữ liệu IoT và bộ đệm bộ đếm ghi cao đứng trước PostgreSQL. Hiểu rõ ngưỡng <code>listpack</code> là một trong những kỹ năng cắt hoá đơn Redis cloud 2–4 lần nhanh nhất mà không phải nâng cấu hình máy chủ.</p>
<ul>
  <li><strong>Câu hỏi 1: "Vì sao nên lưu phiên đăng nhập hoặc giỏ hàng bằng Redis Hash thay vì một chuỗi JSON?"</strong><br><em>Trả lời mẫu:</em> Chuỗi JSON bắt ứng dụng đọc-sửa-ghi cả khối (<code>GET</code> &rarr; <code>JSON.parse</code> &rarr; sửa &rarr; <code>SET</code>), dễ gây mất lần ghi (lost update) khi hai request hoặc hai tab sửa hai trường khác nhau cùng lúc, đồng thời tốn băng thông truyền nguyên cục JSON mỗi lần đổi nhỏ. Hash cho phép cập nhật nguyên tử từng trường (<code>HSET</code>, <code>HINCRBY</code>) và chỉ đọc đúng trường cần bằng <code>HMGET</code>. JSON chỉ hợp khi đối tượng lồng sâu và luôn đọc/ghi trọn vẹn.</li>
  <li><strong>Câu hỏi 2: "Instagram từng nén hàng triệu đối tượng nhỏ xuống còn một phần RAM trong Redis bằng cách nào, và đánh đổi điều gì?"</strong><br><em>Trả lời mẫu:</em> Họ chia gáo khoảng 100 đối tượng vào một Hash (<code>key = id / 100</code>, <code>field = id % 100</code>) đồng thời giữ số trường dưới <code>hash-max-listpack-entries</code> và mọi giá trị dưới <code>hash-max-listpack-value</code> (64 byte). Khi đó mỗi Hash nằm gọn trong mã hoá <code>listpack</code> liền mạch, giảm 100 lần chi phí khoá cấp cao nhất. Đánh đổi: tra cứu thành quét tuyến tính <code>O(cỡ gáo)</code> thay vì <code>O(1)</code>, khó soi/gỡ lỗi từng đối tượng (<code>MEMORY USAGE</code>/<code>SCAN</code> chỉ tới mức gáo), và trước Redis 7.4 thì mất TTL riêng từng đối tượng (nay đã giải được bằng <code>HEXPIRE</code>).</li>
  <li><strong>Câu hỏi 3: "Làm sao dựng tính năng 'Đăng xuất mọi thiết bị' với phiên trên Redis, và vì sao không dùng JWT thuần không trạng thái?"</strong><br><em>Trả lời mẫu:</em> JWT thuần không trạng thái không thể bị thu hồi trước khi hết hạn; nếu thêm danh sách thu hồi thì hệ thống lại có trạng thái phía máy chủ. Dùng Hash Redis, mỗi phiên là <code>sess:&lt;sid&gt;</code> tự đẩy TTL lúc đọc (hạn trượt), đi kèm một Set chỉ mục ngược <code>user:&lt;id&gt;:sessions</code> (nhớ đặt TTL cho chính Set này để tránh rò RAM). Lúc cần đăng xuất mọi nơi chỉ việc gọi <code>SMEMBERS</code> rồi xoá hết các khoá phiên và chỉ mục ngược — không bao giờ phải <code>SCAN</code> cả cơ sở dữ liệu.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Lost update (Mất lần ghi)</span><span class="v">Hai luồng đọc-sửa-ghi chuỗi JSON song song khiến bên ghi sau âm thầm đè mất thay đổi trường của bên ghi trước.</span></div>
  <div class="kv"><span class="k">listpack / listpackex (Mã hoá gói phẳng)</span><span class="v">Khối bộ nhớ liền mạch cực gọn cho Hash nhỏ (và biến thể 7.4+ kèm TTL từng trường) khi còn dưới cả hai ngưỡng cấu hình.</span></div>
  <div class="kv"><span class="k">hashtable (Bảng băm một chiều)</span><span class="v">Mã hoá tổng quát tốn ~60–100 byte chi phí phụ mỗi trường; một khi Hash đã lật sang đây sẽ không tự quay lại listpack.</span></div>
  <div class="kv"><span class="k">Hash bucketing (Chia gáo)</span><span class="v">Gom khoảng 100 đối tượng nhỏ vào chung một Hash để trả chi phí khoá cấp cao nhất một lần mỗi gáo thay vì mỗi đối tượng.</span></div>
  <div class="kv"><span class="k">HSCAN … NOVALUES (Quét chỉ tên trường)</span><span class="v">Tuỳ chọn Redis 7.4+ duyệt Hash theo con trỏ không chặn máy chủ và chỉ trả về tên trường, giảm một nửa tải mạng.</span></div>
  <div class="kv"><span class="k">HEXPIRE / HPERSIST (Hạn từng trường)</span><span class="v">Bộ lệnh Redis 7.4+ đặt hoặc gỡ TTL cho từng trường Hash (luôn bắt buộc FIELDS numfields; HPERSIST gỡ hạn an toàn không xoá trường).</span></div>
  <div class="kv"><span class="k">Sliding expiry (Hạn trượt)</span><span class="v">Gọi lại EXPIRE trong cùng khối MULTI với lượt đọc phiên để người đang thao tác không bị đăng xuất giữa chừng.</span></div>
  <div class="kv"><span class="k">Reverse index (Chỉ mục ngược)</span><span class="v">Tập Set <code>user:&lt;id&gt;:sessions</code> ánh xạ người dùng sang các mã phiên đang mở để thu hồi hàng loạt mà không quét cả DB.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Dùng lệnh nguyên tử từng trường của Hash (<code>HSET</code>, <code>HINCRBY</code>, <code>HSETNX</code>) để diệt lỗi mất lần ghi của JSON, thay <code>HGETALL</code> bằng <code>HMGET</code> / <code>HSCAN ... NOVALUES</code> trên hash lớn, và gom mọi phép ép kiểu chuỗi vào đúng một hàm (<code>=== '1'</code>).</li>
  <li>Giữ Hash ở mã hoá <code>listpack</code> (dưới <code>hash-max-listpack-entries</code> và <code>64</code> byte) rồi chia gáo ~100 đối tượng nhỏ/hash để cắt RAM từ 2,8 lần trở lên; luôn đo thủ phạm RAM thật bằng <code>MEMORY USAGE ... SAMPLES 0</code> và <code>--memkeys</code> chứ không chỉ nhìn số trường.</li>
  <li>Quyết định giữa chuỗi JSON, Hash và khoá rời bằng 3 câu hỏi (đọc một phần, ghi một phần, TTL từng trường); làm phẳng đối tượng lồng bằng tên dấu chấm hoặc trường JSON con, tách mảng sang Set riêng và chốt lược đồ <code>type:id:aspect</code> ngay ngày đầu.</li>
  <li>Trên Redis 7.4+, kiểm <code>redis_version &ge; 7.4</code> lúc khởi động trước khi dùng <code>HEXPIRE</code>, chỉ truyền tối đa một cờ điều kiện (<code>NX | XX | GT | LT</code>), gỡ TTL bằng <code>HPERSIST</code> (tuyệt đối không dùng <code>HEXPIRE 0</code>), và phân biệt rạch ròi <code>HTTL</code> <code>-1</code> (sống mãi) với <code>-2</code> (không tồn tại).</li>
  <li>Mọi khuôn Hash production (phiên, giỏ hàng, bộ đếm ngày, cấu hình nóng) chỉ an toàn khi có trần chặn (TTL, allowlist chiều, kẹp Lua về 0 và nạp lại định kỳ fallback) — không bao giờ để dữ liệu người dùng tạo chiều Hash vô hạn hay cất bí mật vào Redis cấu hình.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Redis Data Types — Hashes &amp; tối ưu bộ nhớ</span><span class="lc-sub">Tài liệu chính thức về cấu trúc bên trong của Hash, ngưỡng listpack và cách mô hình hoá đối tượng.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/commands/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tra cứu lệnh Redis (HSET, HSCAN, HEXPIRE, MEMORY USAGE)</span><span class="lc-sub">Cú pháp chuẩn, mệnh đề bắt buộc FIELDS, đủ 5 mã trả về của HEXPIRE và độ phức tạp từng lệnh.</span></span>
</a>
<a class="link-card" href="https://github.com/redis/ioredis" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ioredis</span><span class="lc-sub">Thư viện Redis cho Node.js: pipeline, giao dịch MULTI, kết nối riêng duplicate() và các lệnh Redis 7.4+.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu crypto.randomUUID(), performance.now() và Buffer.byteLength() dùng xuyên suốt bài lab.</span></span>
</a>
</div>
`,
};
